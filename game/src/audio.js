// All sound is synthesised with WebAudio: bell chimes, clock ticks, footsteps,
// pickup blips and a gentle music loop. No audio files, no network. The context
// is created on the first user gesture; before that every call is a safe no-op.

const MUSIC_NOTES = [220.0, 261.63, 329.63, 392.0, 329.63, 261.63, 196.0, 246.94];
const MUSIC_STEP = 0.42;

/** Create the sound engine. Call unlock() from a user gesture. */
export function createAudio() {
  let ctx = null;
  let musicTimer = null;
  let musicStep = 0;
  let muted = false;
  let tickOn = false;

  function ensureContext() {
    if (ctx) return ctx;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      ctx = new AudioContext();
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function tone(freq, duration, type, volume, when = 0, slideTo = 0) {
    if (!ctx || muted) return;
    try {
      const t0 = ctx.currentTime + when;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo > 0) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + duration);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + duration + 0.05);
    } catch {
      // Sound is garnish: never let it break the game.
    }
  }

  /** A bell: a strike partial plus two inharmonic overtones that ring out. */
  function chime() {
    if (!ctx || muted) return;
    tone(523.25, 2.4, 'sine', 0.22);
    tone(784.0, 1.8, 'sine', 0.12);
    tone(1046.5, 1.2, 'sine', 0.07);
    tone(1318.5, 0.9, 'sine', 0.04);
  }

  function startMusic() {
    if (!ctx || musicTimer !== null) return;
    musicTimer = window.setInterval(() => {
      if (muted) return;
      const note = MUSIC_NOTES[musicStep % MUSIC_NOTES.length];
      tone(note, MUSIC_STEP * 1.8, 'triangle', 0.05);
      tone(note / 2, MUSIC_STEP * 2.2, 'sine', 0.035);
      musicStep += 1;
    }, MUSIC_STEP * 1000);
  }

  function stopMusic() {
    if (musicTimer !== null) {
      window.clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  return {
    /** Create (or resume) the context from a user gesture and start the music. */
    unlock() {
      const context = ensureContext();
      if (!context) return;
      if (context.state === 'suspended') context.resume().catch(() => {});
      startMusic();
    },
    isMuted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      if (muted) stopMusic();
      else startMusic();
      return muted;
    },
    click() {
      tone(660, 0.08, 'square', 0.04);
    },
    pickup() {
      tone(523.25, 0.12, 'sine', 0.09);
      tone(784.0, 0.18, 'sine', 0.09, 0.08);
    },
    unlockClick() {
      tone(392.0, 0.1, 'triangle', 0.08);
      tone(587.33, 0.22, 'triangle', 0.08, 0.09);
    },
    gearGrind() {
      tone(180, 0.5, 'sawtooth', 0.05, 0, 90);
      tone(120, 0.6, 'sawtooth', 0.04, 0.15, 240);
    },
    step() {
      tone(140, 0.06, 'sine', 0.03);
    },
    tick() {
      if (!tickOn) return;
      tone(1200, 0.03, 'square', 0.02);
    },
    setTicking(on) {
      tickOn = on;
    },
    chime,
    fanfare() {
      chime();
      tone(523.25, 0.5, 'triangle', 0.08, 0.4);
      tone(659.25, 0.5, 'triangle', 0.08, 0.55);
      tone(783.99, 0.9, 'triangle', 0.08, 0.7);
    },
  };
}
