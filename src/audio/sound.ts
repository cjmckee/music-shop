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
const run = (notes: number[], gap: number, length: number) => notes.forEach((n, i) => tone(n, i == notes.length - 1 ? length * 2 : length, 'square', .05, i * gap));
export const sfx = {
  tap: () => tone(76, .05), coin: () => run([83, 88], .06, .07), sale: () => run([83, 88], .06, .05),
  good: () => run([72, 76, 79, 84], .07, .12), bad: () => run([64, 60], .12, .12),
  thud: () => tone(38, .15, 'triangle', .2), fanfare: () => run([72, 72, 72, 76, 79, 84], .11, .14),
};
