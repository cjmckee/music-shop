import { describe, expect, it } from 'vitest';
import { Crowd, ends, LOT, SPOT_X, type Actor } from '../src/scene/crowd.ts';
import { FOUNDERS, MEMBERS } from '../src/content/band.ts';
import { PATIENCE } from '../src/content/fame.ts';
import { formBand } from '../src/sim/band.ts';
import { makeRequest, requestSpeed, SPOTS } from '../src/sim/requests.ts';
import { fameLevel, newDept, newGame, type State } from '../src/sim/state.ts';

const DT = .1;
const shop = (stock: number, shops = 2) => {
  const s = newGame(0); s.fame = 500;
  if (shops > 1) s.depts.push(newDept('percussion', 0));
  s.depts.forEach(d => { d.shelves[0]!.stock = stock; });
  return s;
};
const run = (c: Crowd, s: State, seconds: number, each?: () => void) => { for (let t = 0; t < seconds; t += DT) { c.update(DT, s, false); each?.(); } };
const waitFor = (c: Crowd, s: State, test: (a: Actor) => boolean) => { for (let i = 0; i < 6000; i++) { c.update(DT, s, false); const a = c.actors.find(test); if (a) return a; } throw new Error('nobody came'); };
const asks = (a: Actor) => a.kind != 'browse';

it('never keeps anyone for good, whatever happens to the stock or the panels', () => {
  const c = new Crowd(true), s = shop(5), stood = new Map<Actor, number>(); let oldest = 0;
  for (let t = 0; t < 7200; t += DT) {
    if (Math.random() < .004) s.depts.forEach(d => { d.shelves[0]!.stock = Math.random() < .5 ? 0 : 5; });
    const paused = t % 40 < 6; c.update(DT, s, paused);
    for (const a of c.actors) if (a.mode == 'ask' || a.mode == 'look') { const now = (stood.get(a) ?? 0) + (paused ? 0 : DT); stood.set(a, now); oldest = Math.max(oldest, now); }
  }
  expect(oldest).toBeLessThan(PATIENCE + 1); expect([...stood.keys()].filter(asks).length).toBeGreaterThan(100);
});

it('brings the first customer to the counter of a new shop within seconds', () => {
  for (let i = 0; i < 300; i++) { const c = new Crowd(true), s = newGame(0); let t = 0; while (!c.actors.some(a => a.mode == 'ask') && t < 20) { c.update(DT, s, false); t += DT; } expect(t).toBeLessThan(4); }
});

it('brings everyone in from the ends of the street, and nobody jumps', () => {
  const c = new Crowd(false, 2), s = shop(5), [lo, hi] = ends(2), known = new Map(c.actors.map(a => [a, a.x]));
  run(c, s, 1800, () => {
    for (const a of c.actors) {
      const before = known.get(a);
      if (before == null) { if (!a.visitor) expect(Math.min(a.x - lo, hi - a.x)).toBeLessThan(5); } else expect(Math.abs(a.x - before)).toBeLessThan(5);
      known.set(a, a.x);
    }
    if (Math.random() < .01) c.sold(s, Math.floor(Math.random() * 2), 0);
  });
});

it('gives each shop its own spots, one person each', () => {
  const c = new Crowd(false, 2), s = shop(5); let most = 0;
  run(c, s, 3600, () => {
    for (let i = 0; i < 2; i++) { const here = c.actors.filter(a => a.dept == i && (a.kind == 'help' || a.kind == 'fix') && a.mode != 'out'); most = Math.max(most, here.length); expect(new Set(here.map(a => a.to)).size).toBe(here.length); expect(c.freeSpots(i).length).toBe(SPOTS - here.length); }
  });
  expect(most).toBeGreaterThan(1); expect(most).toBeLessThanOrEqual(SPOTS); expect(SPOT_X).toHaveLength(SPOTS);
  const [l, m, r] = [...SPOT_X].sort((a, b) => a - b); expect(m! - l!).toBe(r! - m!);
});

it('keeps a mat until its customer is standing there', () => {
  const c = new Crowd(false, 1), s = shop(5, 1), a = waitFor(c, s, a => a.mode == 'in' && a.kind == 'help');
  expect(c.openMats(0)).toContain(a.to); while (a.mode == 'in') { expect(c.openMats(0)).toContain(a.to); c.update(DT, s, false); }
  expect(a.mode).toBe('ask'); expect(c.openMats(0)).not.toContain(a.to); c.done(a, 'ukulele'); expect(c.openMats(0)).toContain(a.to);
});

it('has browsers stand clear of the waiting spots and of each other', () => {
  const c = new Crowd(false, 2), s = shop(5); let looked = 0;
  run(c, s, 1800, () => {
    const at = c.actors.filter(a => a.mode == 'look').map(a => a.x); looked = Math.max(looked, at.length);
    for (const x of at) { for (const spot of SPOT_X) expect(Math.abs(x % LOT - spot)).toBeGreaterThan(14); expect(at.filter(y => Math.abs(y - x) < 9)).toHaveLength(1); }
  });
  expect(looked).toBeGreaterThan(1);
});

it('sends people away grumpy after exactly a minute without help, even if the shop was restocked', () => {
  const c = new Crowd(true), s = shop(5, 1), a = waitFor(c, s, a => a.mode == 'ask');
  s.depts[0]!.shelves[0]!.stock = 0; run(c, s, 30); s.depts[0]!.shelves[0]!.stock = 5; run(c, s, 29);
  expect(a.mode).toBe('ask'); run(c, s, 1.5); expect([a.mode, a.grumpy]).toEqual(['out', true]);
  run(c, s, 40); expect(c.actors).not.toContain(a);
});

it('keeps everybody 10 seconds longer for each bench', () => {
  const c = new Crowd(true), s = shop(5, 1); s.kiosk.benches = 5; const a = waitFor(c, s, a => a.mode == 'ask'); run(c, s, 109); expect(a.mode).toBe('ask'); run(c, s, 2); expect([a.mode, a.grumpy]).toEqual(['out', true]);
});

it('sends browsers away grumpy only when the shelves are empty', () => {
  const s = shop(5), happy = waitFor(new Crowd(false), s, a => a.kind == 'browse' && a.mode == 'out'); expect(happy.grumpy).toBe(false);
  const none = shop(0), sad = waitFor(new Crowd(false), none, a => a.mode == 'out'); expect(sad.grumpy).toBe(true);
});

const customers = (shops: number, help: boolean) => {
  const c = new Crowd(false, shops), s = shop(5, shops), seen = new Set<Actor>();
  run(c, s, 7200, () => c.actors.forEach(a => { if (a.mode != 'ask' || a.visitor) return; seen.add(a); if (help && a.wait > 4) c.done(a, 'ukulele'); }));
  return seen.size;
};
it('brings customers faster to free spots and to a longer street', () => {
  const one = customers(1, true), ignored = customers(1, false), two = customers(2, true);
  expect(one).toBeGreaterThan(ignored * 1.4); expect(two).toBeGreaterThan(one * 1.15); expect(two).toBeLessThan(one * 1.6);
});

it('fills up as the shop gets famous', () => {
  const people = (fame: number) => { const s = shop(5); s.fame = fame; const c = new Crowd(false, 2, fameLevel(fame)); let n = 0; run(c, s, 1200, () => { n += c.actors.length; }); return n; };
  expect(people(1e6)).toBeGreaterThan(people(0) * 1.4); expect(requestSpeed(3, 9, 11)).toBeCloseTo(requestSpeed(3, 9, 1) * 1.4);
});

it('lets whoever is at the shop carry the sale out', () => {
  const c = new Crowd(false), s = shop(5, 1), a = waitFor(c, s, a => a.mode == 'look'), buyer = c.sold(s, 0, 0)!;
  expect(buyer.x).toBeGreaterThan(0); expect(buyer.x).toBeLessThan(LOT); expect([buyer.bought, buyer.grumpy, buyer.mode]).toEqual(['ukulele', false, 'out']); expect(a).toBeDefined();
  c.actors = []; expect(c.sold(s, 0, 0)).toBeNull();
});

it('brings special visitors now and then, one at a time', () => {
  const c = new Crowd(false, 1), s = shop(20, 1), seen = new Set<Actor>();
  run(c, s, 3600, () => { const v = c.actors.filter(a => a.visitor); expect(v.length).toBeLessThan(2); v.forEach(a => seen.add(a)); });
  expect(seen.size).toBeGreaterThan(5); expect(seen.size).toBeLessThan(16);
});

describe('Dot and Moe', () => {
  const visit = (change: (s: State) => void, hours = 2) => {
    const c = new Crowd(false, 2), s = shop(5), all = new Set<Actor>(), asked = new Set<Actor>(); s.depts[1]!.shelves[1]!.open = true; s.depts[1]!.shelves[1]!.stock = 5; change(s);
    run(c, s, hours * 3600, () => { for (const id of FOUNDERS) expect(c.actors.filter(a => a.regular == id).length).toBeLessThan(2); c.actors.forEach(a => { if (!a.regular) return; all.add(a); if (a.mode == 'ask') asked.add(a); }); c.actors.forEach(a => { if (a.mode == 'ask' && a.wait > 4) c.done(a, null); }); });
    return { s, all: [...all], asked: [...asked] };
  };
  it('turn up from fame level 3, looking the same and wanting one thing', () => {
    const { s, all, asked } = visit(() => {});
    for (const id of FOUNDERS) { expect(asked.filter(a => a.regular == id).length, id).toBeGreaterThan(2); expect(new Set(all.filter(a => a.regular == id).map(a => a.look)).size).toBe(1); }
    for (const a of asked) { expect(a.kind).toBe('help'); const want = MEMBERS[a.regular!]!.plays; expect(makeRequest(s, a.dept, Math.random, '', want)!.wanted).toBe(want); expect(a.dept).toBe(want == 'ukulele' ? 0 : 1); }
    s.depts[0]!.shelves[0]!.stock = 0; expect(makeRequest(s, 0, Math.random, '', 'ukulele')).toBeNull();
  });
  it('stay away before that, while they are in the garage, and once they are in the band', () => {
    expect(visit(s => { s.fame = 100; }, 1).all).toHaveLength(0); expect(visit(s => { s.fame = 800; }, 1).all).toHaveLength(0); expect(visit(s => { s.fame = 800; formBand(s, 'x'); }, 1).all).toHaveLength(0);
  });
});
