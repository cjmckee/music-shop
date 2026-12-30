import { expect, it } from 'vitest';
import { BOTS, typical } from '../tools/bots.ts';

// The table in docs/soundcheck/README.md, in minutes played: what the whole street should take, within 20%.
it.concurrent.each([
  ['Plays constantly, helps customers', 127, 429, 512, 639, .5],
  ['Plays constantly, never helps', 185, 611, 738, 930, .4],
  ['10 min, then 3 min every 45 min', 64, 139, 178, 202, 1.7],
  ['10 min, then 8 min three times a day', 90, 226, 274, 362, 1.0],
] as [string, number, number, number, number, number][])('%s: keeps the length of the game', (name, woodwind, orchestra, concert, all, taps) => {
  const m = typical(BOTS.find(b => b.name == name)!, 1500, 5);
  for (const [mark, minutes] of [['Woodwind', woodwind], ['Orchestra', orchestra], ['Concert hall', concert], ['Shops complete', all]] as const) { expect(m[mark]!.played / minutes, mark).toBeGreaterThan(.8); expect(m[mark]!.played / minutes, mark).toBeLessThan(1.2); }
  expect(m['Restock taps']!.played).toBeLessThan(taps * 1.3);
}, 60_000);
