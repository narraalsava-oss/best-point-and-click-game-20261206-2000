// The puzzle state machine: the flags behind the story chain and the one
// function that answers "what happens when Wren uses X on Y". Every action
// returns dialogue lines and, when it changes the world, a sound to play.
// No dead ends: every use either advances the chain or answers with a line.

import { FALLBACK_LINES } from './dialogue.js';
import { ITEM_HAMMER, ITEM_KEY, ITEM_OIL, addItem, hasItem, removeItem } from './inventory.js';

/** The flags behind the story chain, all false at the start. */
export function createFlags() {
  return {
    keyFound: false,
    cabinetOpen: false,
    hammerTaken: false,
    oilTaken: false,
    gearOiled: false,
    doorUnlocked: false,
    chimeRung: false,
    won: false,
  };
}

/**
 * Use `item` (an inventory id, or null for bare hands) on hotspot `id`.
 * Returns { lines, sound, scene } — lines to say, a sound name, and a scene
 * to switch to, if any. The caller applies the returned flags itself: this
 * function mutates `flags` and `inventory` in place.
 */
export function useOnHotspot(id, item, flags, inventory) {
  switch (id) {
    case 'drawer': {
      if (!flags.keyFound) {
        flags.keyFound = true;
        addItem(inventory, ITEM_KEY);
        return {
          lines: [
            { speaker: 'Wren', text: 'There — under the spare gears! The brass key Master Bram hides in his drawer.' },
            { speaker: 'Wren', text: 'It should open the clock cabinet, under the Great Clock.' },
          ],
          sound: 'pickup',
        };
      }
      return { lines: [FALLBACK_LINES.drawerEmpty], sound: null };
    }
    case 'oilcan': {
      if (!flags.oilTaken) {
        flags.oilTaken = true;
        addItem(inventory, ITEM_OIL);
        return {
          lines: [{ speaker: 'Wren', text: 'The oil can — still half full. This will free a stuck gear.' }],
          sound: 'pickup',
        };
      }
      return { lines: [{ speaker: 'Wren', text: 'The shelf holds only dust now.' }], sound: null };
    }
    case 'cabinet': {
      if (flags.cabinetOpen) {
        return { lines: [{ speaker: 'Wren', text: 'The cabinet stands open. The gear inside is the trouble — and the hammer hangs on its hook.' }], sound: null };
      }
      if (item === ITEM_KEY || flags.keyFound) {
        flags.cabinetOpen = true;
        return {
          lines: [
            { speaker: 'Wren', text: 'The brass key turns with a satisfying click — the cabinet swings open!' },
            { speaker: 'Wren', text: 'There is the chime hammer, hanging on its hook. And the gear beside it, jammed solid with old grease.' },
          ],
          sound: 'unlock',
        };
      }
      return { lines: [FALLBACK_LINES.cabinetNoKey], sound: null };
    }
    case 'hammer': {
      if (!flags.cabinetOpen) return { lines: [FALLBACK_LINES.cabinetNoKey], sound: null };
      if (!flags.hammerTaken) {
        flags.hammerTaken = true;
        addItem(inventory, ITEM_HAMMER);
        return {
          lines: [{ speaker: 'Wren', text: 'The chime hammer — heavy brass, cold in my hand. The bell will sing again.' }],
          sound: 'pickup',
        };
      }
      return { lines: [{ speaker: 'Wren', text: 'The hook is empty. The hammer is with me now.' }], sound: null };
    }
    case 'gear': {
      if (!flags.cabinetOpen) return { lines: [FALLBACK_LINES.cabinetNoKey], sound: null };
      if (flags.gearOiled) return { lines: [{ speaker: 'Wren', text: 'The gear turns smoothly now, ticking the clock toward midnight.' }], sound: null };
      if (item === ITEM_OIL || (flags.oilTaken && hasItem(inventory, ITEM_OIL))) {
        flags.gearOiled = true;
        flags.doorUnlocked = true;
        removeItem(inventory, ITEM_OIL);
        return {
          lines: [
            { speaker: 'Wren', text: 'A careful pour of oil… and the gear shudders, then turns! The Great Clock ticks again!' },
            { speaker: 'Master Bram', text: 'Music to my ears, Wren! The belfry door is open — take the hammer up and ring the chime!' },
          ],
          sound: 'gear',
        };
      }
      return { lines: [FALLBACK_LINES.gearNoOil], sound: null };
    }
    case 'clock': {
      if (flags.gearOiled) return { lines: [FALLBACK_LINES.clockRunning], sound: null };
      if (flags.cabinetOpen) return { lines: [FALLBACK_LINES.gearStuck], sound: null };
      return { lines: [FALLBACK_LINES.clockStopped], sound: null };
    }
    case 'door': {
      if (flags.doorUnlocked) return { lines: [], sound: 'click', scene: 'belfry' };
      return { lines: [FALLBACK_LINES.doorLocked], sound: null };
    }
    case 'cord': {
      if (!flags.hammerTaken) return { lines: [FALLBACK_LINES.cordNoHammer], sound: null };
      if (flags.chimeRung) return { lines: [{ speaker: 'Wren', text: 'The chime still rings in my ears. The festival has begun!' }], sound: null };
      flags.chimeRung = true;
      flags.won = true;
      return {
        lines: [{ speaker: 'Wren', text: 'The Great Chime rings out over the town — and window by window, the Festival of Lights begins!' }],
        sound: 'fanfare',
      };
    }
    case 'bell': {
      return { lines: [flags.chimeRung ? FALLBACK_LINES.windowLit : FALLBACK_LINES.bellLook], sound: null };
    }
    case 'belfry-window': {
      return { lines: [flags.chimeRung ? FALLBACK_LINES.windowLit : FALLBACK_LINES.windowLook], sound: null };
    }
    case 'stairs': {
      return { lines: [], sound: 'click', scene: 'workshop' };
    }
    case 'bram': {
      return { lines: [], sound: null, talk: true };
    }
    case 'window': {
      return { lines: [flags.chimeRung ? FALLBACK_LINES.windowLit : FALLBACK_LINES.windowLook], sound: null };
    }
    default: {
      if (item) return { lines: [FALLBACK_LINES.wrongItem], sound: null };
      return { lines: [], sound: null };
    }
  }
}
