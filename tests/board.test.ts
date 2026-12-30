import { describe, expect, it } from 'vitest';
import { hasArt } from '../src/art/sprites.ts';
import { KINDS, NEXT_REQUEST, NOTES, REFILL, REQUESTS, type Ask, type Kind } from '../src/content/asks.ts';
import { DEPARTMENTS, PRODUCTS } from '../src/content/departments.ts';
import { GENRE, GENRES } from '../src/content/genres.ts';
import { MEMBERS } from '../src/content/band.ts';
import { VENUES } from '../src/content/venues.ts';
import { help, repair } from '../src/sim/actions.ts';
import { advance, catchUp } from '../src/sim/advance.ts';
import { arrange, collectShow, formBand, lineup, play } from '../src/sim/band.ts';
import { answerCaller, askOf, boardOpen, claimNote, isGap, notePays, possible, ready, requestNow, takeDown, tell } from '../src/sim/board.ts';
import { plugIn } from './help.ts';
import { newDept, newGame, type Note, type State } from '../src/sim/state.ts';

/** Some shops with everything on the shelves, and a band that has been around. */
function open(shops: number, skill = 4, venues = shops): State {
  const s = newGame(0); s.fame = 1e6; s.cash = 1e6; s.depts.push(...DEPARTMENTS.slice(1, shops).map(d => newDept(d.id, 8))); s.depts.forEach(d => d.shelves.forEach(x => { x.open = true; x.stock = 200; x.grade = 3; }));
  formBand(s, 'Test'); const b = s.band!; b.venues = Math.min(8, venues); b.spots = Math.min(6, shops); b.slots = 5; plugIn(b); b.songs = ['A', 'B', 'C', 'D', 'E'].map(name => ({ name, stars: skill, plays: 0 })); b.members.forEach(m => { m.skill = skill; }); arrange(s, lineup(s, null)); return s;
}
const kinds = (s: State) => s.board.notes.map(n => isGap(n) ? null : n.kind), put = (s: State, kind: Kind, of = '') => { const n: Note = { kind, of, have: 0 }; s.board.notes[0] = n; return n; };
const show = { on: 'show' as const, venue: 'bar', stars: 4, genre: null, stage: [] };

describe('the goals page', () => {
  it('opens with the third shop, and fills up at once', () => {
    const two = open(2); advance(two, 60); expect(boardOpen(two)).toBe(false); expect(kinds(two)).toEqual([null, null, null]);
    const s = open(3); advance(s, 1); expect(boardOpen(s)).toBe(true); expect(kinds(s).every(Boolean)).toBe(true);
  });
  it('never repeats a kind, and has something for the shops and something for the band', () => {
    const forShop = ['sell', 'help', 'repair'], seen = new Set<string>();
    for (const shops of [3, 5, 8]) for (let i = 0; i < 80; i++) {
      const s = open(shops); s.stats.seconds = i * 97.3; s.band!.genres = GENRES.slice(0, i % 5).map(g => g.id); if (i % 2) s.finds.owned = ['tuba']; advance(s, 1); const now = kinds(s) as string[]; now.forEach(k => seen.add(k));
      expect(new Set(now).size).toBe(NOTES); expect(now.some(k => forShop.includes(k))).toBe(true); expect(now.some(k => !forShop.includes(k))).toBe(true);
      for (const n of s.board.notes as Note[]) expect(possible(s, askOf(n)!)).toBe(true);
    }
    expect([...seen].sort()).toEqual(Object.keys(KINDS).sort());
  });
  it('asks only for what the player can do', () => {
    const s = open(3), can = (a: Ask) => possible(s, a);
    expect([can(KINDS.sell('tuba')), can(KINDS.sell('recorder')), can(KINDS.venue('coffee')), can(KINDS.venue('concert')), can(KINDS.find('')), can(REQUESTS.harp!)]).toEqual([true, false, true, false, false, false]);
    s.finds.owned = ['tuba']; expect(can(KINDS.find(''))).toBe(true); s.depts[2]!.shelves[2]!.open = false; expect(can(KINDS.sell(DEPARTMENTS[2]!.products[2]!.id))).toBe(false);
    s.band!.spots = 2; expect(can(KINDS.few(''))).toBe(false); expect(Object.values(REQUESTS).every(a => possible(open(8, 5), a))).toBe(true);
  });
  it('refills an empty place after three hours, also while the shops are shut', () => {
    const s = open(3); advance(s, 1); const note = s.board.notes[1] as Note, { kind } = note; takeDown(s, note); expect(s.board.notes[1]).toEqual({ left: REFILL, was: kind });
    advance(s, REFILL - 10); expect(kinds(s)[1]).toBeNull(); advance(s, 11); expect(kinds(s)[1]).toBeTruthy(); expect(kinds(s)[1]).not.toBe(kind);
    takeDown(s, s.board.notes[0] as Note); s.board.next = NEXT_REQUEST; s.seen = 0; catchUp(s, 24 * 3600 * 1000); expect(kinds(s)[0]).toBeTruthy(); expect(s.board.caller).toBeTruthy();
  });
  it('counts sales, help and repairs at the right place', () => {
    const s = open(3), sold = put(s, 'sell', 'tuba'); sold.have = 0; advance(s, 600); expect(sold.have).toBeGreaterThan(0); expect(sold.have).toBeLessThanOrEqual(askOf(sold)!.need);
    const helped = put(s, 'help', 'strings'), first = DEPARTMENTS[0]!.products[0]!.id; help(s, first, first); help(s, DEPARTMENTS[1]!.products[0]!.id, DEPARTMENTS[1]!.products[0]!.id); expect(helped.have).toBe(1);
    const fixed = put(s, 'repair', 'brass'); repair(s, 2, DEPARTMENTS[2]!.products[0]!.id, true); repair(s, 0, first, true); expect(fixed.have).toBe(1);
  });
  it('counts a show only when everything about it is right', () => {
    const s = open(8), on = (...ids: string[]) => ids.map(product => ({ ...s.band!.members[0]!, product, grade: 0 })), counted = (kind: Kind, of: string, change: object) => { const n = put(s, kind, of); tell(s, { ...show, ...change }); return n.have; };
    expect([counted('few', '', { stage: on('tuba', 'harp') }), counted('few', '', { stage: on('tuba', 'harp', 'drums') }), counted('few', '', { stage: on('tuba'), stars: 2 })]).toEqual([1, 0, 0]);
    expect([counted('without', '', { stage: on('tuba') }), counted('without', '', { stage: on('drums') }), counted('with', 'banjo', { stage: on('banjo') }), counted('with', 'banjo', { stage: on('tuba') })]).toEqual([1, 0, 1, 0]);
    expect([counted('genre', 'goat', { genre: 'goat', stars: 1 }), counted('genre', 'goat', { genre: 'swamp' }), counted('venue', 'bar', {}), counted('venue', 'yard', {}), counted('find', '', { stage: on('tuba') }), counted('find', '', { stage: on('tuba').map(m => ({ ...m, grade: 5 })) })]).toEqual([1, 0, 1, 0, 0, 1]);
    const n = put(s, 'song'); tell(s, { on: 'song', stars: 3 }); expect(n.have).toBe(0); tell(s, { on: 'song', stars: 5 }); expect(n.have).toBe(1);
  });
  it('hears about a real show', () => { const s = open(3), n = put(s, 'venue', 'coffee'); expect(play(s, 'coffee')).toBe(true); s.band!.show!.left = 0; collectShow(s); expect(n.have).toBe(1); });
  it('pays once, and only when it is done', () => {
    const s = open(3), n = put(s, 'sell', 'tuba'), { cash } = s; expect(claimNote(s, n)).toBeNull(); n.have = askOf(n)!.need; expect(ready(s)).toBe(1); const pay = claimNote(s, n)!; expect(pay.cash).toBe(1500); expect(pay.fame).toBeGreaterThan(0); expect(s.cash).toBe(cash + 1500); expect(claimNote(s, n)).toBeNull(); expect(ready(s)).toBe(0);
  });
  it('sends one person at a time with a request, who waits for an answer and is not back before the others', () => {
    const s = open(8, 5), came: string[] = []; for (let i = 0; i < Object.keys(REQUESTS).length; i++) { s.board.next = 0; s.stats.seconds += 77; advance(s, 1); const id = s.board.caller!; came.push(id); advance(s, 50); expect(s.board.caller).toBe(id); expect(answerCaller(s, false)).toBe(true); expect(s.board.next).toBe(NEXT_REQUEST); }
    expect(new Set(came).size).toBe(came.length); s.board.next = 0; advance(s, 1); expect(s.board.caller).not.toBe(came.at(-1));
    expect(answerCaller(s, true)).toBe(true); expect(answerCaller(s, true)).toBe(false); s.board.next = 0; advance(s, 1); expect(s.board.caller).toBeNull();
    const it = requestNow(s)!; it.note.have = it.ask.need; expect(notePays(s, it.note).cash).toBe(750_000); expect(claimNote(s, it.note)!.cash).toBe(750_000); expect(s.board).toMatchObject({ request: null, next: NEXT_REQUEST });
  });
  it('never asks for the same thing twice at once', () => {
    const s = open(3); s.board.request = { kind: null, of: 'foghorn', have: 0 }; for (let i = 0; i < 60; i++) { s.stats.seconds = i * 31.7; s.board.notes = s.board.notes.map(() => ({ left: 0, was: null })); advance(s, 1); expect(s.board.notes.some(n => !isGap(n) && n.kind == 'repair' && n.of == 'brass')).toBe(false); }
    s.board = { ...s.board, request: null, next: 0, met: [], notes: [{ kind: 'repair', of: 'brass', have: 0 }, { left: 99, was: null }, { left: 99, was: null }] }; advance(s, 1); expect(s.board.caller).not.toBe('foghorn');
  });
  it('has a picture, a face and words for everything it can ask', () => {
    const all = [...Object.keys(PRODUCTS).flatMap(p => [KINDS.sell(p), KINDS.with(p)]), ...DEPARTMENTS.flatMap(d => [KINDS.help(d.id), KINDS.repair(d.id)]), ...GENRES.map(g => KINDS.genre(g.id)), ...Object.keys(MEMBERS).map(KINDS.member), ...VENUES.map(v => KINDS.venue(v.id)), KINDS.few(''), KINDS.without(''), KINDS.song(''), KINDS.find(''), ...Object.values(REQUESTS)];
    for (const a of all) { expect(hasArt(a.pic), a.pic).toBe(true); expect(a.text + a.line + a.who).not.toMatch(/undefined|NaN/); expect(a.text.length).toBeLessThan(56); expect(a.need).toBeGreaterThan(0); if (a.test.on == 'show' && a.test.genre) expect(GENRE[a.test.genre]).toBeTruthy(); }
    expect(Object.keys(PRODUCTS).map(p => KINDS.sell(p).text).join()).toMatchInlineSnapshot(`"Sell 30 ukuleles,Sell 30 acoustic guitars,Sell 30 electric guitars,Sell 40 tambourines,Sell 40 bongos,Sell 30 drum kits,Sell 40 trumpets,Sell 40 trombones,Sell 30 tubas,Sell 40 recorders,Sell 30 clarinets,Sell 30 saxophones,Sell 40 melodicas,Sell 30 accordions,Sell 30 grand pianos,Sell 40 drum machines,Sell 30 synthesizers,Sell 30 DJ decks,Sell 40 harmonicas,Sell 30 banjos,Sell 30 bagpipes,Sell 40 violins,Sell 30 cellos,Sell 30 concert harps"`);
  });
});
