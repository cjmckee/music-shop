import { expect, it } from 'vitest';
import { Crowd, type Actor } from '../src/scene/crowd.ts';
import { PATIENCE } from '../src/sim/requests.ts';
import { newDept, newGame } from '../src/sim/state.ts';

const DT = .1;
const shop = (stock: number) => { const s = newGame(0); s.fame = 500; s.depts.push(newDept('percussion', 0)); s.depts.forEach(d => { d.shelves[0]!.stock = stock; }); return s; };
const run = (c: Crowd, s: ReturnType<typeof shop>, seconds: number, each?: () => void) => { for (let t = 0; t < seconds; t += DT) { c.update(DT, s, false); each?.(); } };
const waitFor = (c: Crowd, s: ReturnType<typeof shop>, test: (a: Actor) => boolean) => { for (let i = 0; i < 3000; i++) { c.update(DT, s, false); const a = c.actors.find(test); if (a) return a; } throw new Error('nobody came'); };

it('never keeps anyone for good, whatever happens to the stock or the panels', () => {
  const c = new Crowd(true), s = shop(5), age = new Map<Actor, number>(); let asked = 0, oldest = 0;
  for (let t = 0; t < 7200; t += DT) {
    if (Math.random() < .004) s.depts.forEach(d => { d.shelves[0]!.stock = Math.random() < .5 ? 0 : 5; });
    const paused = t % 40 < 6; c.update(DT, s, paused);
    for (const a of c.actors) { if (!age.has(a) && a.kind != 'browse') asked++; const now = (age.get(a) ?? 0) + (paused ? 0 : DT); age.set(a, now); oldest = Math.max(oldest, now); }
  }
  expect(oldest).toBeLessThan(PATIENCE[1] + 15); expect(asked).toBeGreaterThan(100);
});

it('sends people away grumpy when nobody helps in time, even if the shop was restocked', () => {
  const c = new Crowd(true), s = shop(5), a = waitFor(c, s, a => a.mode == 'ask');
  s.depts.forEach(d => { d.shelves[0]!.stock = 0; }); run(c, s, 20); s.depts.forEach(d => { d.shelves[0]!.stock = 5; });
  expect(a.mode).toBe('ask'); run(c, s, PATIENCE[1] - 19); expect([a.mode, a.grumpy]).toEqual(['out', true]);
  run(c, s, 8); expect(c.actors).not.toContain(a);
});

it('gives everyone their own patience', () => {
  const c = new Crowd(true), s = shop(5), limits = new Map<Actor, number>(); run(c, s, 1200, () => c.actors.forEach(a => limits.set(a, a.limit)));
  const asks = [...limits].filter(([a]) => a.kind != 'browse').map(([, l]) => l); expect(Math.max(...asks) - Math.min(...asks)).toBeGreaterThan(15);
});

it('lets in more customers when the waiting ones are helped', () => {
  const count = (help: boolean) => { const c = new Crowd(false), s = shop(5), seen = new Set<Actor>(); run(c, s, 7200, () => c.actors.forEach(a => { if (a.kind == 'browse') return; seen.add(a); if (help && a.mode == 'ask' && a.wait > 4) c.done(a, 'ukulele'); })); return seen.size; };
  expect(count(true)).toBeGreaterThan(count(false) * 1.15);
});

it('sends browsers away grumpy only when the shelves are empty', () => {
  const full = new Crowd(false), s = shop(5), happy = waitFor(full, s, a => a.kind == 'browse' && a.mode == 'out'); expect(happy.grumpy).toBe(false);
  const empty = new Crowd(false), none = shop(0), sad = waitFor(empty, none, a => a.mode == 'out'); expect(sad.grumpy).toBe(true);
});

it('shows who bought something as happy, and who got the wrong thing as grumpy', () => {
  const c = new Crowd(true), s = shop(5), buyer = c.sold(s, 0, 0); expect([buyer.bought, buyer.grumpy]).toEqual(['ukulele', false]);
  const a = waitFor(c, s, a => a.mode == 'ask'); c.done(a, null, 0, true); expect([a.mode, a.grumpy]).toEqual(['out', true]);
});
