// The world: the whole game state and its update step. Wren walks to a clicked
// hotspot and only then uses it — one click answers with walking and using at
// once. Dialogue, hints, scene changes and the win all live here.

import { FIELD, STEP, WREN } from './config.js';
import { bramGreeting, bramHint, OPENING_LINES } from './dialogue.js';
import { createInventory, toggleSelect } from './inventory.js';
import { createFlags, useOnHotspot } from './puzzles.js';
import { belfryHotspots, hotspotAt, workshopHotspots } from './scenes.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_WIN = 'win';

/** Create a fresh world. `random` seeds the painted scenery. */
export function createWorld(random) {
  const state = {
    random,
    screen: SCREEN_TITLE,
    scene: 'workshop',
    time: 0,
    flags: createFlags(),
    inventory: createInventory(),
    wren: { x: WREN.startX, y: WREN.startY, walking: false, facing: 1, walkPhase: 0 },
    bram: { x: 1010, y: 692 },
    dialogue: [],
    dialogueTimer: 0,
    pendingAction: null,
    walkTarget: null,
    hovered: null,
    winAt: 0,
    startedAt: 0,
    playSeconds: 0,
    titleSeen: false,
  };
  return {
    state,

    reset() {
      const fresh = createWorld(random).state;
      Object.assign(state, fresh);
    },

    /** Hotspots of the current scene. */
    hotspots() {
      return state.scene === 'workshop' ? workshopHotspots(state.flags) : belfryHotspots();
    },

    /** Queue dialogue lines (replacing the current queue). */
    say(lines) {
      state.dialogue = [...lines];
      state.dialogueTimer = 0;
    },

    /** Advance the dialogue queue by one line; returns true when a line was shown. */
    advanceDialogue() {
      if (state.dialogue.length === 0) return false;
      state.dialogue.shift();
      state.dialogueTimer = 0;
      return true;
    },

    startGame() {
      state.screen = SCREEN_PLAY;
      state.startedAt = state.time;
      state.dialogue = [...OPENING_LINES];
      state.dialogueTimer = 0;
    },

    /** Wren walks to `spot`, then uses it (with the selected item, if any). */
    clickHotspot(spot) {
      if (state.screen !== SCREEN_PLAY) return;
      state.walkTarget = Math.max(60, Math.min(FIELD.width - 60, spot.anchorX));
      state.pendingAction = { id: spot.id, item: state.inventory.selected };
      state.wren.walking = true;
    },

    /** Walk to an open-floor point with no action at the end. */
    clickFloor(x) {
      if (state.screen !== SCREEN_PLAY) return;
      state.walkTarget = Math.max(60, Math.min(FIELD.width - 60, x));
      state.pendingAction = null;
      state.wren.walking = true;
    },

    /** Bram's hint for the current step (H key / Hint button). */
    askHint() {
      if (state.screen !== SCREEN_PLAY) return;
      this.say([bramHint(state.flags)]);
    },

    /** Talk to Bram: his greeting remembers what Wren has done. */
    talkToBram() {
      this.say([bramGreeting(state.flags)]);
    },

    /** Apply a click inside the inventory strip; returns true when consumed. */
    clickInventorySlot(index, audio) {
      const item = state.inventory.items[index];
      if (!item) return false;
      toggleSelect(state.inventory, item);
      if (audio) audio.click();
      return true;
    },

    /** One fixed step of the world. `audio` may be null (shot mode). */
    step(dt, audio) {
      state.time += dt;
      if (state.screen === SCREEN_PLAY) state.playSeconds += dt;

      // Dialogue auto-advance: a line may linger, but never leaves you waiting.
      if (state.dialogue.length > 0) {
        state.dialogueTimer += dt;
        if (state.dialogueTimer > 7) this.advanceDialogue();
      }

      // Walking: move toward the target, then run the pending action.
      if (state.wren.walking && state.walkTarget !== null) {
        const dx = state.walkTarget - state.wren.x;
        const stepSize = WREN.walkSpeed * dt;
        if (Math.abs(dx) <= Math.max(stepSize, 8)) {
          state.wren.x = state.walkTarget;
          state.wren.walking = false;
          state.walkTarget = null;
          const action = state.pendingAction;
          state.pendingAction = null;
          if (action) this.performAction(action.id, action.item, audio);
        } else {
          state.wren.facing = dx > 0 ? 1 : -1;
          state.wren.x += Math.sign(dx) * stepSize;
          state.wren.walkPhase += dt * 11;
          if (audio && Math.floor(state.wren.walkPhase) % 2 === 0 && Math.abs(state.wren.walkPhase % 1) < dt * 11) audio.step();
        }
      }

      // The clock ticks once the gear is oiled.
      if (audio) audio.setTicking(state.flags.gearOiled && state.screen === SCREEN_PLAY);

      // Win overlay a beat after the chime.
      if (state.flags.won && state.screen === SCREEN_PLAY && state.winAt === 0) {
        state.winAt = state.time + 2.2;
      }
      if (state.winAt !== 0 && state.time >= state.winAt) {
        state.screen = SCREEN_WIN;
      }
    },

    /** Run the action Wren arrived to do. */
    performAction(id, item, audio) {
      if (id === 'bram') {
        this.talkToBram();
        if (audio) audio.click();
        return;
      }
      const result = useOnHotspot(id, item, state.flags, state.inventory);
      if (result.talk) {
        this.talkToBram();
        return;
      }
      if (result.lines.length > 0) this.say(result.lines);
      if (result.scene) {
        state.scene = result.scene;
        state.wren.x = result.scene === 'belfry' ? 1120 : 1160;
        state.wren.y = WREN.startY;
        state.pendingAction = null;
      }
      if (audio && result.sound) {
        if (result.sound === 'pickup') audio.pickup();
        else if (result.sound === 'unlock') audio.unlockClick();
        else if (result.sound === 'gear') audio.gearGrind();
        else if (result.sound === 'fanfare') audio.fanfare();
        else if (result.sound === 'click') audio.click();
      }
      if (state.inventory.selected) state.inventory.selected = null;
    },

    /** The hotspot under (x, y), or null. */
    hotspotAtPoint(x, y) {
      return hotspotAt(this.hotspots(), x, y);
    },
  };
}
