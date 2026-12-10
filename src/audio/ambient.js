/**
 * Calm, soothing ambient instrumental soundscape for Ruby's Organic.
 * Combines a warm low-passed felt-piano / harp arpeggio with a soft
 * breathing pad in Fmaj7 -> Dm9 -> Bbmaj7 -> C6sus2.
 */
export function createAmbientPlayer() {
  let ctx = null;
  let master = null;
  let timer = null;
  let playing = false;
  let step = 0;

  // Gentle luxury spa / atelier chord progression (frequencies in Hz)
  const chords = [
    // Fmaj7: F3, A3, C4, E4, G4
    [174.61, 220.0, 261.63, 329.63, 392.0],
    // Dm9: D3, A3, C4, E4, F4
    [146.83, 220.0, 261.63, 329.63, 349.23],
    // Bbmaj7: Bb2, F3, A3, D4, F4
    [116.54, 174.61, 220.0, 293.66, 349.23],
    // C6sus2: C3, G3, A3, D4, E4
    [130.81, 196.0, 220.0, 293.66, 329.63],
  ];

  const melodyPattern = [0, 2, 3, 4, 2, 3, 1, 4];

  const ensureContext = () => {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;

    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0;

    // Master warmth filter (softens any high frequencies)
    const warmth = ctx.createBiquadFilter();
    warmth.type = 'lowpass';
    warmth.frequency.value = 1350;
    warmth.Q.value = 0.6;

    // Gentle stereo-feel echo tail for lush room ambience
    const delay = ctx.createDelay(1.0);
    delay.delayTime.value = 0.42;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.32;
    const delayFilter = ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.value = 900;

    delay.connect(delayFilter);
    delayFilter.connect(feedback);
    feedback.connect(delay);

    const wet = ctx.createGain();
    wet.gain.value = 0.45;

    warmth.connect(master);
    warmth.connect(delay);
    delay.connect(wet);
    wet.connect(master);
    master.connect(ctx.destination);

    // Store output node for voices
    master._input = warmth;
    return true;
  };

  const playFeltNote = (freq, duration = 3.2, peak = 0.09) => {
    if (!ctx || !master) return;
    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const env = ctx.createGain();

    // Soft sine + gentle triangle harmonic for warm felt-piano / harp timbre
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, now);

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.value = 0.12;

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + 0.06);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc1.connect(env);
    osc2.connect(osc2Gain).connect(env);
    env.connect(master._input);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.05);
    osc2.stop(now + duration + 0.05);
  };

  const playPadChord = (freqs) => {
    if (!ctx || !master) return;
    const now = ctx.currentTime;
    const dur = 5.4;

    freqs.slice(0, 3).forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      osc.detune.setValueAtTime((idx - 1) * 4, now);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.032, now + 1.4);
      env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      osc.connect(env).connect(master._input);
      osc.start(now);
      osc.stop(now + dur + 0.1);
    });
  };

  const tick = () => {
    if (!playing || !ctx) return;
    const chordIdx = Math.floor(step / 8) % chords.length;
    const chord = chords[chordIdx];

    if (step % 8 === 0) {
      playPadChord(chord);
    }

    const noteIdx = melodyPattern[step % melodyPattern.length];
    const freq = chord[noteIdx];
    playFeltNote(freq, 3.4, 0.085);

    step += 1;
  };

  const start = () => {
    if (!ensureContext()) return false;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    playing = true;
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(0.55, now + 0.85);

    if (!timer) {
      tick();
      timer = window.setInterval(tick, 680);
    }
    return true;
  };

  const stop = () => {
    playing = false;
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
    if (ctx && master) {
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(0.0001, now + 0.55);
    }
  };

  const toggle = () => {
    if (playing) {
      stop();
      return false;
    }
    return start();
  };

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && playing) {
      stop();
    }
  });

  return {
    toggle,
    stop,
    isPlaying: () => playing,
  };
}
