import { expect, it } from 'vitest';
import { BOTS, typical } from '../tools/bots.ts';

// The pacing promised in docs/PLAN.md, for every kind of player.
it.each(BOTS)('$name', bot => {
  const m = typical(bot, 120, 9, 'Brass');
  expect(m['First sale']!.played).toBeLessThan(.5);
  // short visits move in steps of three minutes, so this floor is a little below the 14 minutes in the plan
  expect(m['Percussion']!.played).toBeGreaterThanOrEqual(13); expect(m['Percussion']!.played).toBeLessThan(50);
  expect(m['Band arrives']!.played).toBeGreaterThan(20); expect(m['Band arrives']!.played).toBeLessThan(60);
}, 30_000);

// The pace in docs/soundcheck/README.md, in minutes played.
const MARKS = ['Fame level 6', 'Fame level 8', 'Backyard party', 'Coffee shop', 'Brass', 'Corner bar', 'Music club', 'Woodwind', 'Saxophone', 'Keys'];
it.each([
  ['Plays constantly, helps customers', 33, 59, 36, 79, 67, 141, 188, 127, 157, 198],
  ['Plays constantly, never helps', 58, 94, 67, 114, 102, 177, 261, 185, 220, 282],
  ['10 min, then 3 min every 45 min', 25, 43, 28, 49, 46, 70, 88, 64, 70, 82],
] as [string, ...number[]][])('%s: matches the plan within 20%%', (name, ...plan) => {
  const m = typical(BOTS.find(b => b.name == name)!, 120, 9, 'Keys');
  plan.forEach((minutes, i) => { const mark = MARKS[i]!; expect(m[mark]!.played / minutes, mark).toBeGreaterThan(.8); expect(m[mark]!.played / minutes, mark).toBeLessThan(1.2); });
}, 30_000);
