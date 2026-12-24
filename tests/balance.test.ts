import { expect, it } from 'vitest';
import { BOTS, typical } from '../tools/bots.ts';

// The pacing promised in docs/PLAN.md, for every kind of player.
it.each(BOTS)('$name', bot => {
  const m = typical(bot, 120, 9, 'Drum kit');
  expect(m['First sale']!.played).toBeLessThan(.5);
  // short visits move in steps of three minutes, so this floor is a little below the 20 minutes the plan aims for
  expect(m['Percussion']!.played).toBeGreaterThan(18); expect(m['Percussion']!.played).toBeLessThan(50);
  expect(m['Band arrives']!.played).toBeGreaterThan(25); expect(m['Band arrives']!.played).toBeLessThan(60);
}, 30_000);

// The tables in docs/brass/README.md and docs/SHOPS.md, in minutes played.
const MARKS = ['Fame level 6', 'Fame level 8', 'Backyard party', 'Coffee shop', 'Brass', 'Corner bar', 'Music club', 'Woodwind', 'Saxophone', 'Keys'];
it.each([
  ['Plays constantly, helps customers', 36, 59, 39, 59, 69, 95, 163, 124, 154, 184],
  ['Plays constantly, never helps', 68, 98, 68, 98, 113, 142, 242, 194, 229, 277],
  ['10 min, then 3 min every 45 min', 31, 46, 34, 43, 46, 58, 82, 73, 91, 104],
] as [string, ...number[]][])('%s: matches the plan within 20%%', (name, ...plan) => {
  const m = typical(BOTS.find(b => b.name == name)!, 120, 9, 'Keys');
  plan.forEach((minutes, i) => { const mark = MARKS[i]!; expect(m[mark]!.played / minutes, mark).toBeGreaterThan(.8); expect(m[mark]!.played / minutes, mark).toBeLessThan(1.2); });
}, 30_000);
