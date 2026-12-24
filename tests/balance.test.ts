import { expect, it } from 'vitest';
import { BOTS, play } from '../tools/bots.ts';

// The pacing promised in docs/PLAN.md, for every kind of player.
it.each(BOTS)('$name', bot => {
  const m = play(bot, 120);
  expect(m['First sale']!.played).toBeLessThan(.5);
  expect(m['Percussion']!.played).toBeGreaterThan(20); expect(m['Percussion']!.played).toBeLessThan(50);
  expect(m['Band arrives']!.played).toBeGreaterThan(25); expect(m['Band arrives']!.played).toBeLessThan(60);
});
