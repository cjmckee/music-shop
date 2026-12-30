import { describe, expect, it } from 'vitest';
import { hasArt } from '../src/art/sprites.ts';
import { CAST, MAX_SKILL, MAX_SLOTS, MAX_SPOTS, MEMBERS } from '../src/content/band.ts';
import { DEPARTMENTS } from '../src/content/departments.ts';
import { FAME_LEVELS } from '../src/content/fame.ts';
import { FINDS, FOUND } from '../src/content/finds.ts';
import { ROUTE, ROUTES } from '../src/content/tours.ts';
import { VENUES } from '../src/content/venues.ts';
import { advance, catchUp } from '../src/sim/advance.ts';
import { collectShow, collectSong, formBand, lineup, memberSound, move, onStage, play, reward, sound, starsAt, starsNow, trade, write } from '../src/sim/band.ts';
import { place, playerOf } from '../src/sim/finds.ts';
import { welcome } from '../src/sim/roster.ts';
import { fameLevel, newDept, newGame, type State } from '../src/sim/state.ts';
import { plugIn } from './help.ts';
import { bestShow, cardsAhead, cardsHere, collectTour, isOpen, leave, read, tourPays } from '../src/sim/tours.ts';

const HOUR = 3600;
type Playing = State & { band: NonNullable<State['band']> };
/** Everything is bought, and these finds have been dug up. */
const late = (finds: string[] = [], stars = [5, 5, 5, 5, 5]): Playing => {
  const s = newGame(0); s.fame = FAME_LEVELS[4]!; s.cash = 1e9; s.depts = DEPARTMENTS.map(d => newDept(d.id, 500)); expect(formBand(s, 'Test')).toBe(true); welcome(s); const b = s.band!;
  b.spots = MAX_SPOTS; b.slots = MAX_SLOTS; b.venues = VENUES.length; b.gear = { bus: 5, amps: 6, posters: 5, rhymes: 0, tape: 0 }; plugIn(b); b.stats.shows = 1; b.songs = Array.from({ length: MAX_SLOTS }, (_, i) => ({ name: `Song ${i}`, stars: stars[i]!, plays: 0 }));
  b.members.forEach((m, i) => { m.skill = MAX_SKILL; m.product = CAST[i]!.plays; m.grade = 4; m.stage = i < MAX_SPOTS; }); s.depts.forEach(d => d.shelves.forEach(x => { x.grade = 4; }));
  s.finds.owned = [...finds]; for (const f of finds) place(s, f, 'window');
  return s as Playing;
};
/** The loudest stage there can be with these finds, which all hang in the shop windows but can be played as well. */
const loudest = (finds: string[], stars?: number[]) => {
  const s = late(finds, stars), b = s.band; for (const m of b.members) { for (const f of finds) if (playerOf(f).id == m.id && memberSound({ ...m, product: f, grade: FOUND }) > memberSound(m)) { m.product = f; m.grade = FOUND; } }
  let top = 0; const pick = (from: number, left: number) => { if (!left) { top = Math.max(top, sound(b, 1e6)); return; } for (let i = from; i <= b.members.length - left; i++) { b.members[i]!.stage = true; pick(i + 1, left - 1); b.members[i]!.stage = false; } };
  b.members.forEach(m => { m.stage = false; }); pick(0, MAX_SPOTS); return top;
};
const all = FINDS.map(f => f.product), starsWith = (sound: number, id: string) => VENUES.find(v => v.id == id)!.sound.filter(n => sound >= n).length;

describe('the biggest venues', () => {
  it('want everything at once: with a good board the finds make the last star possible, and at the festival the board has to be better still', () => {
    const none = loudest([]), every = loudest(all); expect([starsWith(none, 'stadium'), starsWith(every, 'radio'), starsWith(every, 'festival')]).toEqual([5, 5, 4]); expect(starsWith(none, 'festival')).toBeLessThan(4);
    // 42 passes instead of 36
    expect(starsWith(every + 5 * MAX_SPOTS, 'festival')).toBe(5); const b = late().band, plain = sound(b); b.check.cells.forEach(r => { r[1]!.level = 2; }); expect(sound(b) - plain).toBe(5 * MAX_SPOTS);
  });
  it('do not need five hits: two of them are enough once every find is here', () => expect(starsWith(loudest(all, [5, 5, 4, 4, 4]), 'festival')).toBe(4));
});

describe('tours', () => {
  it('open with 4 stars at the music club, the county fair and the stadium, together with the next venue', () => {
    const s = late(), b = s.band; for (const r of ROUTES) {
      const at = VENUES.findIndex(v => v.id == r.opens); b.venues = at + 1; expect([isOpen(b, r), leave(s, r.id)]).toEqual([false, false]);
      for (const [stars, route] of [[3, null], [4, r.id], [5, null]] as const) { expect(play(s, r.opens)).toBe(true); b.show!.stars = stars; advance(s, 2 * HOUR); const done = collectShow(s)!; expect([done.opened?.id ?? null, done.route?.id ?? null]).toEqual(route ? [VENUES[at + 1]!.id, route] : [null, null]); }
      expect(isOpen(b, r)).toBe(true);
    } expect(ROUTES.map(r => r.opens)).toEqual(['club', 'fair', 'stadium']);
  });
  it('the last venue has nothing to open, so 4 stars there are counted', () => { const s = late(), b = s.band; for (const stars of [3, 4]) { play(s, 'festival'); b.show!.stars = stars; advance(s, 2 * HOUR); expect(collectShow(s)!.opened).toBeNull(); expect(b.stats.finale).toBe(stars - 3); } });
  it('pay the fame of several best shows but the cash of one, settled when they leave', () => {
    const s = late(), b = s.band, best = bestShow(b); for (const v of VENUES) expect(reward(b, v, starsAt(b, v)).fame).toBeLessThanOrEqual(best.fame);
    for (const r of ROUTES) { const p = tourPays(b, r); expect(p.fame / (best.fame * r.shows)).toBeCloseTo(1, 1); expect(p.cash / best.cash).toBeCloseTo(1, 1); }
    const p = tourPays(b, ROUTE.coast!), { cash, fame } = s; leave(s, 'coast'); b.gear.posters = 0; advance(s, 8 * HOUR); const { cash: sold } = s; expect(collectTour(s)).toMatchObject(p); expect(s.cash - sold).toBe(p.cash); expect(s.fame - fame).toBeGreaterThanOrEqual(p.fame); expect(cash).toBeLessThan(s.cash);
  });
  it('are better than one show overnight, and never better than playing all the time', () => {
    const s = late(), b = s.band, best = bestShow(b); play(s, best.venue.id); const time = b.show!.total; b.show = null;
    for (const r of ROUTES) { expect(tourPays(b, r).fame).toBeGreaterThan(best.fame); expect(tourPays(b, r).fame / (r.hours * HOUR), r.id).toBeLessThan(best.fame / time); }
  });
  it('take the time on the button, whatever the bus', () => { const s = late(); leave(s, 'lake'); expect(s.band.tour!.total).toBe(2 * HOUR); });
  it('keep the band away: no show, no other tour and nobody changes places, but songs can be written', () => {
    const s = late(), b = s.band; expect(leave(s, 'moon')).toBe(false); expect(leave(s, 'lake')).toBe(true); expect([leave(s, 'coast'), play(s, 'floor'), trade(s, onStage(b)[0]!.id, b.members[7]!.id), move(s, onStage(b)[0]!.id), collectTour(s)]).toEqual([false, false, false, false, null]);
    expect(lineup(s, null)).toBeDefined(); expect(write(s)).toBe(true); advance(s, 480); expect(collectSong(s, () => 0, 0)).toBeTruthy(); b.tour = null; play(s, 'floor'); expect(leave(s, 'lake')).toBe(false);
  });
  it('wear the setlist out like one show, however long they are', () => {
    const s = late(), b = s.band; b.songs.forEach(x => { x.plays = 5; }); leave(s, 'long'); b.songs[0] = { name: 'Written since', stars: 3, plays: 0 }; advance(s, 24 * HOUR); const r = collectTour(s)!;
    expect(b.songs.map(x => x.plays).sort()).toEqual([0, 6, 6, 6, 6]); expect(r.tired).toHaveLength(4); expect(b.songs.filter(x => x.plays).map(starsNow)).toEqual([4, 4, 4, 4]); expect(b.stats).toMatchObject({ tours: 1, shows: 1 });
  });
  it('go on while the game is closed', () => { const s = late(); leave(s, 'lake'); const report = catchUp(s, 3 * HOUR * 1000); expect([report.mail, s.band.tour!.left, s.band.mail]).toEqual([true, 0, [{ route: 'lake', card: 0 }]]); });
});

describe('postcards', () => {
  it('come half way and with the band, two for each trip, until the story is told', () => {
    const s = late(), b = s.band;
    for (let trip = 0; trip < 3; trip++) {
      leave(s, 'coast'); expect(cardsAhead(b)).toBe(2); advance(s, 4 * HOUR - 1); expect(b.mail).toEqual([]); expect(advance(s, 1).map(e => e.type)).toContain('mail'); expect(b.mail).toEqual([{ route: 'coast', card: trip * 2 }]); expect(cardsAhead(b)).toBe(1); read(b, { route: 'coast', card: trip * 2 }); expect(b.mail).toEqual([]);
      expect(advance(s, 4 * HOUR).map(e => e.type)).not.toContain('mail'); expect(collectTour(s)!.card).toEqual({ route: 'coast', card: trip * 2 + 1 });
    }
    expect([cardsHere(b), b.cards]).toEqual([6, { lake: 0, coast: 6, long: 0 }]); leave(s, 'coast'); expect(cardsAhead(b)).toBe(0); expect(advance(s, 8 * HOUR).filter(e => e.type == 'mail')).toEqual([]); const last = collectTour(s)!; expect(last.card).toBeNull(); expect(last.fame).toBeGreaterThan(0);
  });
  it('have a signature, and a picture for their route', () => {
    expect(ROUTES.map(r => r.cards.length)).toEqual([6, 6, 6]); const texts = ROUTES.flatMap(r => r.cards.map(c => c.text)); expect(new Set(texts).size).toBe(18);
    for (const r of ROUTES) { expect(hasArt(r.id)).toBe(true); expect(VENUES.some(v => v.id == r.opens)).toBe(true); for (const c of r.cards) { expect(MEMBERS[c.from], c.from).toBeDefined(); expect(c.text.length, c.text).toBeLessThan(80); } }
  });
});

it('lets fame levels go on: the last shop is long open and they still come', () => expect(fameLevel(1e8)).toBeGreaterThan(38));
