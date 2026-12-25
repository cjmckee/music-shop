import { expect, it } from 'vitest';
import { formBand } from '../src/sim/band.ts';
import { newDept, newGame, type State } from '../src/sim/state.ts';
import { Crowd, LOT, SPOT_X, type Actor } from '../src/scene/crowd.ts';
import { callFrom, lotCamera } from '../src/scene/street.ts';

// The bubbles at the edges of the screen. Four shops, and the camera rests on the second.
const W = 195, CAM = lotCamera(1, W);
const setup = () => { const s = newGame(0), c = new Crowd(false, 4); s.depts.push(newDept('percussion', 5), newDept('brass', 5), newDept('woodwind', 5)); c.actors = []; return { s, c }; };
const waits = (c: Crowd, dept: number, wait: number, spot = 0) => { const a = { ...new Crowd(false).actors[0]!, mode: 'ask', kind: 'help', dept, x: dept * LOT + SPOT_X[spot]!, wait, limit: 60 } as Actor; c.actors.push(a); return a; };
const both = (s: State, c: Crowd, cam = CAM) => [callFrom(s, c, -1, cam, W), callFrom(s, c, 1, cam, W)];

it('say nothing while everything that waits is on screen', () => {
  const { s, c } = setup(); expect(both(s, c)).toEqual([null, null]);
  waits(c, 1, 5); waits(c, 1, 5, 1); waits(c, 1, 5, 2); s.depts[1]!.shelves[0]!.crate = 5; expect(both(s, c)).toEqual([null, null]);
  waits(c, 2, 5).mode = 'in'; expect(both(s, c)).toEqual([null, null]);
});
it('point to whoever gives up first, however far away, and count the rest on that side', () => {
  const { s, c } = setup(); waits(c, 2, 10); waits(c, 3, 45); waits(c, 3, 20, 1); s.depts[2]!.shelves[0]!.crate = 5; waits(c, 0, 55);
  expect(both(s, c)).toEqual([{ lot: 0, left: expect.closeTo(1 / 12), more: 0 }, { lot: 3, left: .25, more: 3 }]);
});
it('go to the nearest shop when only crates wait, and to a customer before any crate', () => {
  const { s, c } = setup(); s.depts[3]!.shelves[0]!.crate = 5; s.depts[2]!.shelves[1]!.crate = 5; s.depts[0]!.shelves[0]!.crate = 5;
  expect(both(s, c)).toEqual([{ lot: 0, left: 1, more: 0 }, { lot: 2, left: 1, more: 1 }]);
  expect(callFrom(s, c, -1, lotCamera(3, W), W)).toEqual({ lot: 2, left: 1, more: 1 });
  waits(c, 3, 0); expect(both(s, c)[1]).toEqual({ lot: 3, left: 1, more: 2 });
});
it('point to the garage when it calls, after any shop on the way', () => {
  const { s, c } = setup(); s.fame = 800; formBand(s, 'x'); expect(both(s, c)[0]).toBeNull(); s.band!.show = { left: 0 } as never;
  expect(both(s, c)[0]).toEqual({ lot: -1, left: 1, more: 0 }); s.depts[0]!.shelves[0]!.crate = 5; expect(both(s, c)[0]).toEqual({ lot: 0, left: 1, more: 1 });
});
it('notice someone at the hidden end of a shop that is half on screen', () => {
  const { s, c } = setup(), cam = 2 * LOT + 100 - W; waits(c, 2, 5, 1); expect(both(s, c, cam)).toEqual([null, null]);
  waits(c, 2, 5, 2); expect(both(s, c, cam)[1]).toMatchObject({ lot: 2, more: 0 });
});
