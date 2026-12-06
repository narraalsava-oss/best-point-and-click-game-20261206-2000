// Boot and the one loop: clicks are read every frame, the world advances in
// fixed 1/60 s steps, and the renderer paints what is there. The game moves
// between four screens: title, play, paused and win.
//
// ?seed=N fixes the scenery's random source. ?shot=cover|key|bram|finale (with
// &seed=N) stages that scene instead of running the loop, paints it twice and
// sets window.__shotReady for a screenshot.

import { FIELD, STEP } from './config.js';
import { createRandom } from './random.js';
import { createAudio } from './audio.js';
import { ACTION_ADVANCE, ACTION_HINT, ACTION_MUTE, ACTION_PAUSE, createInput } from './input.js';
import { createWorld, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './world.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

/** The title screen's Begin button, in logical coordinates. */
const BEGIN_BUTTON = { x: 490, y: 560, w: 300, h: 64 };
/** The win screen's Play Again button, in logical coordinates. */
const AGAIN_BUTTON = { x: 510, y: 470, w: 260, h: 58 };
/** The Hint button in the dialogue bar, in logical coordinates. */
const HINT_BUTTON = { x: 1050, y: 748, w: 190, h: 34 };
/** The inventory strip, in logical coordinates. */
const INVENTORY_STRIP = { x: 300, y: 824, slotW: 84, slotH: 64 };

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();
const input = createInput(canvas, FIELD.width, FIELD.height);

function inRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

function runShot(name) {
  const scene = stageShot(name, world, null);
  const state = world.state;
  // The staged mouse position is where the hand cursor and tooltip show.
  const mouse = state.mouse || { x: -100, y: -100, inside: false };
  const hotspots = world.hotspots();
  const hovered = world.hotspotAtPoint(mouse.x, mouse.y);
  let painted = 0;
  function paint() {
    renderer.draw(state, hotspots, hovered, mouse);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  renderer.resize();
  requestAnimationFrame(paint);
}

function runGame() {
  let screen = SCREEN_TITLE;
  let last = performance.now();
  let accumulator = 0;

  /** Keep the local screen and the world's screen in step (the renderer reads the world's). */
  function setScreen(next) {
    screen = next;
    world.state.screen = next;
  }

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    world.startGame();
    screen = SCREEN_PLAY;
    announce('Playing. The Great Clock stopped at 11:47. Find the brass key.');
  }

  function handleClicks() {
    for (const click of input.takeClicks()) {
      audio.unlock();
      const state = world.state;
      if (screen === SCREEN_TITLE) {
        if (inRect(click.x, click.y, BEGIN_BUTTON)) {
          audio.click();
          startGame();
        }
        continue;
      }
      if (screen === SCREEN_WIN) {
        if (inRect(click.x, click.y, AGAIN_BUTTON)) {
          audio.click();
          startGame();
        }
        continue;
      }
      if (screen === SCREEN_PAUSED) {
        setScreen(SCREEN_PLAY);
        announce('Playing.');
        continue;
      }
      if (inRect(click.x, click.y, HINT_BUTTON)) {
        world.askHint();
        audio.click();
        continue;
      }
      if (click.y >= 812 && click.y <= 900) {
        // Inventory strip: slot index from the click's x.
        const index = Math.floor((click.x - INVENTORY_STRIP.x) / INVENTORY_STRIP.slotW);
        if (index >= 0 && index < 5) world.clickInventorySlot(index, audio);
        continue;
      }
      if (click.y >= 740 && click.y <= 812) {
        // Dialogue bar: click advances the line.
        if (!world.advanceDialogue()) audio.click();
        continue;
      }
      const spot = world.hotspotAtPoint(click.x, click.y);
      if (spot) world.clickHotspot(spot);
      else if (click.y < 740) world.clickFloor(click.x);
    }
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) {
      const muted = audio.toggleMute();
      announce(muted ? 'Muted.' : 'Sound on.');
    }
    if (actions & ACTION_HINT && screen === SCREEN_PLAY) world.askHint();
    if (actions & ACTION_PAUSE) {
      if (screen === SCREEN_PLAY) {
        setScreen(SCREEN_PAUSED);
        announce('Paused.');
      } else if (screen === SCREEN_PAUSED) {
        setScreen(SCREEN_PLAY);
        announce('Playing.');
      }
    }
    if (actions & ACTION_ADVANCE && screen === SCREEN_PLAY) world.advanceDialogue();
    if (actions & ACTION_ADVANCE && screen === SCREEN_TITLE) startGame();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const delta = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    accumulator += delta;
    handleActions();
    handleClicks();
    const state = world.state;
    if (screen === SCREEN_PLAY || screen === SCREEN_WIN) {
      while (accumulator >= STEP) {
        world.step(STEP, audio);
        accumulator -= STEP;
        if (world.state.screen === SCREEN_WIN && screen !== SCREEN_WIN) {
          screen = SCREEN_WIN;
          announce('The Great Chime rings! The Festival of Lights begins!');
        }
        if (screen !== SCREEN_PLAY && screen !== SCREEN_WIN) break;
      }
    } else {
      accumulator = 0;
      // The title screen still breathes: the dust and lamp glow move.
      world.state.time += delta;
    }
    const mouse = input.mouse;
    const hovered = screen === SCREEN_PLAY && mouse.inside ? world.hotspotAtPoint(mouse.x, mouse.y) : null;
    renderer.draw(world.state, world.hotspots(), hovered, mouse);
    // The native cursor is hidden; the canvas draws its own.
    canvas.style.cursor = 'none';
  }

  // Leaving the tab pauses a running game rather than letting time run unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      setScreen(SCREEN_PAUSED);
      announce('Paused.');
    }
  });

  window.addEventListener('resize', () => renderer.resize());
  renderer.resize();
  announce("The Clockmaker's Last Chime. Click Begin the Night to start.");
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
