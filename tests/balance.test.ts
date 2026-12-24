import { expect, it } from 'vitest';
import { BOTS, typical } from '../tools/bots.ts';

// The pacing promised in docs/PLAN.md, for every kind of player.
it.each(BOTS)('$name', bot => {
  const m = typical(bot, 120);
  expect(m['First sale']!.played).toBeLessThan(.5);
  // short visits move in steps of three minutes, so this floor is a little below the 20 minutes the plan aims for
  expect(m['Percussion']!.played).toBeGreaterThan(18); expect(m['Percussion']!.played).toBeLessThan(50);
  expect(m['Band arrives']!.played).toBeGreaterThan(25); expect(m['Band arrives']!.played).toBeLessThan(60);
});

// The table in docs/band/README.md, in minutes played: Fame Levels 6, 7 and 8, then when each venue opens.
it.each([
  ['Helps customers, shop only', 39, 55, 79],
  ['Plays constantly, helps customers', 36, 49, 64, 39, 69, 99, 134],
  ['Never helps, shop only', 78, 99, 129],
  ['Plays constantly, never helps', 74, 88, 106, 68, 98, 153],
] as [string, ...number[]][])('%s: matches the band plan within 20%%', (name, ...plan) => {
  const m = typical(BOTS.find(b => b.name == name)!, 120);
  plan.forEach((minutes, i) => { const mark = ['Fame level 6', 'Fame level 7', 'Fame level 8', 'Backyard party', 'Coffee shop', 'Corner bar', 'Music club'][i]!; expect(m[mark]!.played / minutes, mark).toBeGreaterThan(.8); expect(m[mark]!.played / minutes, mark).toBeLessThan(1.2); });
});
