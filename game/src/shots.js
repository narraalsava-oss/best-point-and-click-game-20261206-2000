// The screenshot scenes behind ?shot=cover|key|bram|finale. Each one plays the
// real rules forward from a fresh world — the same walk-then-use actions a
// player clicks — so every frame is what a short game really looks like, and
// the same seed always gives the same frame.

import { STEP } from './config.js';
import { SCREEN_PLAY } from './world.js';

/** Seconds of simulated walking before a staged frame is taken. */
const WALK_SECONDS = 12;

/** Walk Wren to the hotspot and run its action, stepping the world in fixed steps. */
function playAction(world, audio, hotspotId, item = null) {
  const spot = world.hotspots().find((entry) => entry.id === hotspotId);
  if (!spot) return false;
  if (item) world.state.inventory.selected = item;
  world.clickHotspot(spot);
  const maxSteps = Math.ceil(WALK_SECONDS / STEP);
  for (let i = 0; i < maxSteps; i += 1) {
    world.step(STEP, audio);
    if (!world.state.wren.walking && !world.state.pendingAction) break;
  }
  return true;
}

/** Let the world idle so the dialogue settles and the scene breathes. */
function idle(world, audio, seconds) {
  const steps = Math.ceil(seconds / STEP);
  for (let i = 0; i < steps; i += 1) world.step(STEP, audio);
}

/** Set `world` to the named scene and return the screen to draw over it. */
export function stageShot(name, world, audio) {
  world.reset();
  world.startGame();
  world.state.dialogue = [];

  if (name === 'key') {
    // Wren has the key; she walks to the cabinet and unlocks it.
    playAction(world, audio, 'drawer');
    idle(world, audio, 0.5);
    playAction(world, audio, 'cabinet', 'brass-key');
    idle(world, audio, 0.5);
    world.state.wren.x = 560;
    world.state.wren.facing = 1;
    world.state.mouse = { x: 595, y: 560, inside: true };
  } else if (name === 'bram') {
    // The gear is oiled and the clock ticks; Wren talks to Bram, who remembers.
    playAction(world, audio, 'drawer');
    playAction(world, audio, 'oilcan');
    playAction(world, audio, 'cabinet', 'brass-key');
    playAction(world, audio, 'gear', 'oil-can');
    idle(world, audio, 1.0);
    playAction(world, audio, 'bram');
    idle(world, audio, 0.5);
    world.state.wren.x = 900;
    world.state.wren.facing = 1;
    world.state.mouse = { x: 1010, y: 600, inside: true };
  } else if (name === 'finale') {
    // The full chain, then up the belfry stairs to pull the chime cord.
    playAction(world, audio, 'drawer');
    playAction(world, audio, 'oilcan');
    playAction(world, audio, 'cabinet', 'brass-key');
    playAction(world, audio, 'hammer');
    playAction(world, audio, 'gear', 'oil-can');
    playAction(world, audio, 'door');
    idle(world, audio, 0.5);
    playAction(world, audio, 'cord', 'chime-hammer');
    idle(world, audio, 1.2);
    world.state.wren.x = 600;
    world.state.wren.facing = 1;
    world.state.mouse = { x: 640, y: 500, inside: true };
  } else {
    // Cover: Wren has the brass key and the oil can; Bram greets her with his
    // after-the-key line; the cabinet waits, locked, under the Great Clock.
    playAction(world, audio, 'drawer');
    playAction(world, audio, 'oilcan');
    idle(world, audio, 0.5);
    world.talkToBram();
    world.state.wren.x = 340;
    world.state.wren.facing = 1;
    world.state.mouse = { x: 595, y: 560, inside: true };
  }

  return { screen: SCREEN_PLAY };
}
