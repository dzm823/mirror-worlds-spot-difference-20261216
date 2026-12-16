// audio.js — all sound effects are synthesised with WebAudio; the game
// ships no audio files and makes no network requests.

'use strict';

const Sound = (() => {
  let ctx = null;
  let master = null;

  // Browsers only allow audio after a user gesture, so the context is
  // created lazily on the first interaction.
  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return true;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    return true;
  }

  // One enveloped oscillator note.
  function tone(freq, { at = 0, dur = 0.18, type = 'sine', gain = 0.22, slideTo = null } = {}) {
    if (!ensure()) return;
    const t0 = ctx.currentTime + at;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    env.gain.setValueAtTime(0, t0);
    env.gain.linearRampToValueAtTime(gain, t0 + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(env).connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  return {
    unlock() { ensure(); },

    // Bright two-note chime; pitch climbs with the combo streak.
    found(combo) {
      const base = 660 * Math.pow(2, Math.min(combo, 8) / 12);
      tone(base, { dur: 0.16, type: 'triangle', gain: 0.26 });
      tone(base * 1.5, { at: 0.07, dur: 0.24, type: 'triangle', gain: 0.24 });
      tone(base * 2, { at: 0.14, dur: 0.3, gain: 0.12 });
    },

    // Low buzz for a wrong click.
    miss() {
      tone(150, { dur: 0.22, type: 'sawtooth', gain: 0.12, slideTo: 90 });
      tone(75, { dur: 0.22, type: 'square', gain: 0.06 });
    },

    // Soft sonar ping when a hint is spent.
    hint() {
      tone(1180, { dur: 0.5, gain: 0.14 });
      tone(1180, { at: 0.28, dur: 0.5, gain: 0.09 });
    },

    // Little fanfare for finishing a level.
    complete() {
      [523, 659, 784, 1047].forEach((f, i) =>
        tone(f, { at: i * 0.11, dur: 0.34, type: 'triangle', gain: 0.24 }));
      tone(1319, { at: 0.46, dur: 0.55, gain: 0.16 });
    },

    // Descending line when the clock runs out.
    timeUp() {
      [392, 330, 262, 196].forEach((f, i) =>
        tone(f, { at: i * 0.16, dur: 0.3, type: 'triangle', gain: 0.2 }));
    },

    // Tick in the final seconds.
    tick() { tone(980, { dur: 0.06, type: 'square', gain: 0.05 }); },

    // UI click.
    click() { tone(740, { dur: 0.07, type: 'triangle', gain: 0.12 }); },
  };
})();
