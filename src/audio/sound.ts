// Chiptune sounds made with Web Audio. Browsers only allow sound after the first tap.
let ac: AudioContext | undefined, out: GainNode | undefined, on = true, loud = 1;
/** Where both sliders start. Everything is as loud as its own numbers say there, so there is room to go up. */
export const START_VOLUME = .7;
/** How much louder or softer a slider makes things. Squared, because ears hear it that way: halfway sounds like half. */
export const loudness = (slider: number) => (slider / START_VOLUME) ** 2;
/** slider: 0, which is off, to 1. */
export const setSound = (slider: number) => { on = slider > 0; loud = loudness(slider); if (ac && out) out.gain.setTargetAtTime(loud, ac.currentTime, .02); };
/** Where every effect goes, so the slider reaches them all. */
function speaker(audio: AudioContext): GainNode { if (!out) { out = audio.createGain(); out.gain.value = loud; out.connect(audio.destination); } return out; }
/** iPhones have a third state, interrupted, after a call or another app. */
export function wake() { try { ac ??= new AudioContext(); if (ac.state != 'running') ac.resume().catch(() => {}); } catch { /* no audio here */ } return ac; }

export function tone(midi: number, length = .12, type: OscillatorType = 'square', volume = .05, delay = 0) {
  if (!on || !ac) return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + delay;
  o.type = type; o.frequency.value = 440 * 2 ** ((midi - 69) / 12); g.gain.setValueAtTime(volume, t); g.gain.exponentialRampToValueAtTime(.0001, t + length);
  o.connect(g).connect(speaker(ac)); o.start(t); o.stop(t + length);
}
/** A low hum that goes on until it is stopped. set: how loud and wobbly, 0 to 1. It fades by itself when nobody sets it for a moment, so a hidden page is quiet. */
export function hum() {
  if (!on || !ac) return { set(_: number) {}, stop() {} };
  const audio = ac, g = audio.createGain(), a = audio.createOscillator(), b = audio.createOscillator(); a.type = b.type = 'triangle'; a.frequency.value = b.frequency.value = 110; g.gain.value = 0;
  a.connect(g); b.connect(g); g.connect(speaker(audio)); a.start(); b.start(); let off = false;
  return {
    set(amount: number) { if (off) return; const t = audio.currentTime; b.frequency.setTargetAtTime(110 + amount * 9, t, .05); g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(amount * .05, t, .04); g.gain.setTargetAtTime(0, t + .3, .08); },
    stop() { if (off) return; off = true; const t = audio.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .03); a.stop(t + .2); b.stop(t + .2); },
  };
}
/** A crowd: many short claps made of noise, more of them for more stars. */
function clap(stars: number) {
  if (!on || !ac) return;
  const n = Math.floor(ac.sampleRate * .03), burst = ac.createBuffer(1, n, ac.sampleRate), d = burst.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  for (let i = 0; i < stars * 14; i++) {
    const o = ac.createBufferSource(), g = ac.createGain(), at = Math.random() * (.3 + stars * .25); o.buffer = burst; o.playbackRate.value = .7 + Math.random() * .8; g.gain.value = .05 * (1 - at / 2.2);
    o.connect(g).connect(speaker(ac)); o.start(ac.currentTime + .25 + at);
  }
}
const run = (notes: number[], gap: number, length: number) => notes.forEach((n, i) => tone(n, i == notes.length - 1 ? length * 2 : length, 'square', .05, i * gap));
export const sfx = {
  tap: () => tone(76, .05), coin: () => run([83, 88], .06, .07), sale: () => run([83, 88], .06, .05),
  good: () => run([72, 76, 79, 84], .07, .12), bad: () => run([64, 60], .12, .12),
  thud: () => tone(38, .15, 'triangle', .2), strum: () => [55, 62, 67, 71, 74].forEach((n, i) => tone(n, .4, 'triangle', .09, i * .03)),
  /** Something lifted off a table at the flea market: higher the closer it is to the treasure. */
  lift: (near: number) => tone([0, 81, 72, 62][near]!, .09, 'triangle', .12),
  /** The van leaves, and comes home. */
  honk: () => { for (const at of [0, .16]) { tone(65, .1, 'square', .04, at); tone(69, .1, 'square', .04, at); } },
  show: (stars: number) => { run(stars > 2 ? [67, 72, 76, 79] : [64, 62, 60], .1, .14); clap(stars); },
  fanfare: () => run([72, 72, 72, 76, 79, 84], .11, .14),
};
