// Dialogue: every spoken line in the game, including Master Bram's four
// memory states (he remembers what Wren has done) and his contextual hints.
// A dialogue line is { speaker, text }; the world shows one at a time.

export const SPEAKER_WREN = 'Wren';
export const SPEAKER_BRAM = 'Master Bram';
export const SPEAKER_NARRATOR = '';

export const OPENING_LINES = [
  { speaker: SPEAKER_NARRATOR, text: '11:47 PM. The Great Clock has stopped, the chime hammer is missing, and the Festival of Lights cannot begin until the chime rings at midnight.' },
  { speaker: SPEAKER_BRAM, text: 'Thirteen minutes, Wren. Find the hammer, wake the clock, and ring the chime — or the town stays dark tonight.' },
];

/** Bram's memory: his greeting changes with what Wren has already done. */
export function bramGreeting(flags) {
  if (flags.chimeRung) {
    return { speaker: SPEAKER_BRAM, text: 'You did it, Wren! The chime sang and the lights are waking all over town. I knew those hands of yours could do it.' };
  }
  if (flags.gearOiled) {
    return { speaker: SPEAKER_BRAM, text: 'Listen — the clock ticks again! You oiled the old gear yourself. Now take the hammer up to the belfry and pull the cord, quick, before midnight.' };
  }
  if (flags.keyFound) {
    return { speaker: SPEAKER_BRAM, text: 'The brass key! I hid it in the workbench drawer years ago and forgot it myself. It opens the clock cabinet — the hammer and the stuck gear are inside.' };
  }
  return { speaker: SPEAKER_BRAM, text: 'The clock stopped at 11:47 and the chime hammer is gone. Start at my workbench, Wren — I keep a brass key in the drawer. Hurry, child.' };
}

/** Bram's hint, matched to the exact step Wren is stuck on. */
export function bramHint(flags) {
  if (flags.chimeRung) return { speaker: SPEAKER_BRAM, text: 'The chime has rung, Wren. Go and watch the lights from the belfry window.' };
  if (flags.gearOiled) {
    return flags.hammerTaken
      ? { speaker: SPEAKER_BRAM, text: 'The clock ticks and you hold the hammer. Climb the belfry stairs and pull the chime cord!' }
      : { speaker: SPEAKER_BRAM, text: 'The gear turns, but the hammer is still in the cabinet. Take it before you climb.' };
  }
  if (flags.cabinetOpen) {
    return flags.oilTaken
      ? { speaker: SPEAKER_BRAM, text: 'The gear inside the cabinet is stuck fast. Pour the oil on it, and the clock will wake.' }
      : { speaker: SPEAKER_BRAM, text: 'The cabinet is open — the gear is stuck. The oil can sits on the shelf by the window. Fetch it.' };
  }
  if (flags.keyFound) return { speaker: SPEAKER_BRAM, text: 'The brass key opens the clock cabinet, under the Great Clock. The hammer is inside.' };
  return { speaker: SPEAKER_BRAM, text: 'Search the workbench drawer, Wren. I keep a brass key there — it opens the clock cabinet.' };
}

/** Fallback lines for clicks that cannot do anything yet — half the charm. */
export const FALLBACK_LINES = {
  drawerEmpty: { speaker: SPEAKER_WREN, text: 'Just sawdust and spare screws now. The key is already in my pocket.' },
  cabinetLocked: { speaker: SPEAKER_WREN, text: 'Locked tight. The brass key from the workbench drawer should fit this.' },
  cabinetNoKey: { speaker: SPEAKER_WREN, text: 'The cabinet is locked. I need the brass key first.' },
  gearStuck: { speaker: SPEAKER_WREN, text: 'The gear is jammed with old grease. It needs oil before it will turn.' },
  gearNoOil: { speaker: SPEAKER_WREN, text: 'The gear is stuck fast. The oil can on the shelf should free it.' },
  doorLocked: { speaker: SPEAKER_WREN, text: 'The belfry door will not budge — the clock must be running before it opens.' },
  cordNoHammer: { speaker: SPEAKER_WREN, text: 'The cord is here, but the bell has no hammer. I must bring the hammer from the cabinet first.' },
  wrongItem: { speaker: SPEAKER_WREN, text: 'That will not help here. Let me think about what this really needs.' },
  clockStopped: { speaker: SPEAKER_WREN, text: 'The Great Clock stopped at 11:47. Its gear is stuck — the cabinet below hides the trouble.' },
  clockRunning: { speaker: SPEAKER_WREN, text: 'The clock ticks again! The hands are creeping toward midnight. To the belfry!' },
  windowLook: { speaker: SPEAKER_WREN, text: 'The town waits in the dark. Every window is watching for the Festival of Lights.' },
  windowLit: { speaker: SPEAKER_WREN, text: 'Look — the lights are coming on, window by window, all down the street!' },
  bellLook: { speaker: SPEAKER_WREN, text: 'The great bell hangs silent above the town. One good pull of the cord will wake it.' },
};
