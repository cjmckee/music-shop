// Chiptune sounds made with Web Audio. Browsers only allow sound after the first tap.
let ac: AudioContext | undefined, on = true;
export const setSound = (v: boolean) => { on = v; };
export function wake() { try { ac ??= new AudioContext(); if (ac.state == 'suspended') void ac.resume(); } catch { /* no audio here */ } }

export function tone(midi: number, length = .12, type: OscillatorType = 'square', volume = .05, delay = 0) {
  if (!on || !ac) return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + delay;
  o.type = type; o.frequency.value = 440 * 2 ** ((midi - 69) / 12); g.gain.setValueAtTime(volume, t); g.gain.exponentialRampToValueAtTime(.0001, t + length);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + length);
}
/** A crowd: many short claps made of noise, more of them for more stars. */
function clap(stars: number) {
  if (!on || !ac) return;
  const n = Math.floor(ac.sampleRate * .03), burst = ac.createBuffer(1, n, ac.sampleRate), d = burst.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  for (let i = 0; i < stars * 14; i++) {
    const o = ac.createBufferSource(), g = ac.createGain(), at = Math.random() * (.3 + stars * .25); o.buffer = burst; o.playbackRate.value = .7 + Math.random() * .8; g.gain.value = .05 * (1 - at / 2.2);
    o.connect(g).connect(ac.destination); o.start(ac.currentTime + .25 + at);
  }
}
const run = (notes: number[], gap: number, length: number) => notes.forEach((n, i) => tone(n, i == notes.length - 1 ? length * 2 : length, 'square', .05, i * gap));
export const sfx = {
  tap: () => tone(76, .05), coin: () => run([83, 88], .06, .07), sale: () => run([83, 88], .06, .05),
  good: () => run([72, 76, 79, 84], .07, .12), bad: () => run([64, 60], .12, .12),
  thud: () => tone(38, .15, 'triangle', .2), strum: () => [55, 62, 67, 71, 74].forEach((n, i) => tone(n, .4, 'triangle', .09, i * .03)),
  /** The van leaves, and comes home. */
  honk: () => { for (const at of [0, .16]) { tone(65, .1, 'square', .04, at); tone(69, .1, 'square', .04, at); } },
  show: (stars: number) => { run(stars > 2 ? [67, 72, 76, 79] : [64, 62, 60], .1, .14); clap(stars); },
  fanfare: () => run([72, 72, 72, 76, 79, 84], .11, .14),
};
