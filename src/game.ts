import { sfx } from './audio/sound.ts';
import { NEXT_LOT } from './content/departments.ts';
import { FAME_LEVELS } from './content/fame.ts';
import { GRADES, SIGNED } from './content/grades.ts';
import type { UpgradeId } from './content/upgrades.ts';
import type { VisitorId } from './content/visitors.ts';
import { STAFF } from './content/staff.ts';
import { CAST, FOUNDERS, MEMBERS } from './content/band.ts';
import type { GearId, KioskId } from './content/extras.ts';
import { JUNK } from './art/finds.ts';
import { SIZE, type Find } from './content/finds.ts';
import { NOISE_GOAL, type BandGoal, type Goal } from './content/goals.ts';
import { LOT, type Actor } from './scene/crowd.ts';
import type { Garage } from './scene/garage.ts';
import type { Scene } from './scene/scene.ts';
import * as act from './sim/actions.ts';
import { advance, catchUp, type SimEvent } from './sim/advance.ts';
import * as band from './sim/band.ts';
import * as finds from './sim/finds.ts';
import { bandGoal, bookGoal, claimBandGoal, claimBookGoal, claimGoal, currentGoal } from './sim/goals.ts';
import { gradeOfProduct, inStock, makeRequest, type Request } from './sim/requests.ts';
import { deptDef, fameLevel, type State } from './sim/state.ts';
import { hire, train } from './sim/staff.ts';
import { coffee, rave, rushDelivery, sellShelf, teacherOffers, type Offer } from './sim/visitors.ts';
import { hasBook, notify, onBand, onBook, onStreet, open, pop, replaceState, save, show, state, takeNewerSave, toast, ui } from './store.ts';
import { money } from './ui/format.ts';

// Connects the rules to the screen: runs the clock, applies taps and plays the reactions.

/** A longer gap than this is time away, not a slow frame. */
const AWAY_AFTER = 5, REPORT_AFTER = 60, SAVE_EVERY = 5;
let scene: Scene, garage: Garage, level = fameLevel(state.fame), lastClue = '', sinceSave = 0, sinceDraw = 0, wasDone = false, newcomer = '';
const NOBODY = 'Nobody is free. The next shop will bring someone.';

/** Run after anything that changes the game. */
function changed() {
  const now = fameLevel(state.fame);
  if (now > level) { sfx.fanfare(); toast(`Fame level ${now}! Sales +5%`); } level = now;
  const done = !!currentGoal(state)?.done; if (done && !wasDone) sfx.tap(); wasDone = done;
  save(); notify();
}

function react(events: SimEvent[]) {
  for (const e of events) {
    if (e.type == 'delivered') {
      // with staff there is nothing to do about it, so it is only heard where it is seen
      const done = state.depts[e.dept]!.staff != null; scene.delivered(e.dept, e.shelf, done);
      if (!done || (onStreet() && scene.where(e.dept * LOT + 32 + e.shelf * 33))) sfx.thud(); continue;
    }
    if (e.type != 'sale') { e.type == 'show' ? sfx.honk() : sfx.good(); continue; }
    const a = scene.crowd.sold(state, e.dept, e.shelf), at = onStreet() && scene.where(a?.x ?? e.dept * LOT + 32 + e.shelf * 33);
    if (at && !ui.sheet) { pop('+' + money(e.cash), ...at); sfx.sale(); }
  }
  if (events.length) changed();
}

/** The product the open customer is asking for, until they are answered. */
const held = () => {
  const s = ui.sheet;
  if (s?.kind == 'request' && s.actor.mode == 'ask') return s.request.wanted;
  if (s?.kind == 'visitor' && s.offer && s.actor.mode == 'ask') return deptDef(state.depts[s.offer.dept]!).products[s.offer.shelf]!.id;
  return null;
};

function comeBack() {
  const r = catchUp(state, Date.now(), held()); changed();
  if (r.seconds >= REPORT_AFTER && (r.units || r.crates || r.restocked.some(n => n))) open({ kind: 'away', report: r });
}

/** Something about the stage changed: shows what that does to Sound, and cheers when it makes a genre. */
function retune(change: () => boolean, sound = sfx.strum, show = true): boolean {
  const b = state.band!, before = band.sound(b), was = band.playing(b); if (!change()) return false;
  const more = band.sound(b) - before, now = band.playing(b); now && now != was ? sfx.good() : sound();
  if (more && show) pop(`Sound ${more > 0 ? '+' : '-'}${Math.abs(more)}`, innerWidth / 2, innerHeight * .35);
  changed(); return true;
}

function earned({ cash, fame }: { cash: number; fame: number }) { sfx.good(); pop('+' + money(cash), innerWidth / 2, innerHeight - 110); setTimeout(() => pop(String(fame), innerWidth / 2, innerHeight - 90, true), 180); changed(); }

export interface Aim { of: 'noise' | 'shop' | 'band' | 'book'; goal: Pick<Goal | BandGoal, 'text' | 'cash'>; done: boolean; have: number; need: number }
/** The one goal to show. The band and the Book have their own on their tabs. The street shows the noise in the garage until someone looks, then the shop's, and when those run out whatever the others have. */
export function goalHere(): Aim | null {
  const shop = currentGoal(state), own = bandGoal(state), found = hasBook() ? bookGoal(state) : null, ofBand: Aim | null = own && { of: 'band', ...own, have: 0, need: 1 }, ofBook: Aim | null = found && { of: 'book', ...found };
  if (onBand()) return ofBand; if (onBook()) return ofBook;
  if (band.bandWaiting(state)) return { of: 'noise', goal: NOISE_GOAL, done: false, have: 0, need: 1 };
  return shop ? { of: 'shop', ...shop } : ofBand ?? ofBook;
}

export const game = {
  start(s: Scene, inside: Garage) {
    scene = s; garage = inside; comeBack(); let last = performance.now();
    document.addEventListener('visibilitychange', () => { if (document.hidden) { state.seen = Date.now(); save(); } else { takeNewerSave(); if (ui.outdated) return; level = fameLevel(state.fame); comeBack(); } });
    addEventListener('pagehide', () => { if (!document.hidden) { state.seen = Date.now(); save(); } });
    const frame = (now: number) => {
      if (ui.outdated) return;
      const dt = Math.min(.1, (now - last) / 1000); last = now;
      const real = Math.max(0, (Date.now() - state.seen) / 1000);
      if (real > AWAY_AFTER) comeBack(); else { state.seen = Date.now(); react(advance(state, real * ui.speed, held())); }
      // customers wait while the player is busy elsewhere, but the street itself never stops
      if (scene.update(dt, state, !!ui.sheet || !onStreet())) { sfx.fanfare(); toast(`${deptDef(state.depts.at(-1)!).name} is open for business!`); const { id } = CAST[state.depts.length - 1]!; if (state.band && !FOUNDERS.includes(id)) newcomer = id; }
      if (newcomer && !ui.sheet) { open({ kind: 'joined', id: newcomer }); newcomer = ''; }
      if (onBand()) garage.draw(state); else if (onStreet()) scene.draw(dt, state);
      if ((sinceDraw += dt) > .25) { sinceDraw = 0; notify(); }
      if ((sinceSave += dt) > SAVE_EVERY) { sinceSave = 0; save(); }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  },

  order(dept: number, shelf: number) { if (!act.order(state, dept, shelf)) return; sfx.coin(); changed(); },
  unpack(dept: number, shelf: number, x = innerWidth / 2, y = innerHeight * .4) { const n = act.unpack(state, dept, shelf); if (!n) return; sfx.thud(); setTimeout(sfx.tap, 90); pop('+' + n, x, y - 20); changed(); },
  unlock(dept: number, shelf: number) { if (!act.unlock(state, dept, shelf)) return; sfx.fanfare(); changed(); toast(deptDef(state.depts[dept]!).products[shelf]!.blurb); },
  upgrade(dept: number, id: UpgradeId) { if (act.upgrade(state, dept, id)) { sfx.good(); changed(); } },
  buyVan(dept: number) { if (!act.buyVan(state, dept)) return; sfx.honk(); changed(); },
  improve(dept: number, shelf: number) { if (!act.improve(state, dept, shelf)) return; sfx.fanfare(); changed(); const d = state.depts[dept]!, g = GRADES[d.shelves[shelf]!.grade]!; toast(`${g.name} quality! ${g.blurb}`); },
  hire(dept: number) { if (!hire(state, dept)) return; sfx.fanfare(); changed(); toast(`${STAFF[dept]!.name} is awake.`); },
  train(dept: number) { if (train(state, dept)) { sfx.good(); changed(); } },
  buyKiosk(id: KioskId) { if (act.buyKiosk(state, id)) { sfx.good(); changed(); } },
  sign(dept: number, shelf: number) { if (!act.sign(state, dept, shelf)) return; sfx.show(5); changed(); toast(GRADES[SIGNED]!.blurb); },
  build() { if (!act.openDepartment(state)) return; open(null); sfx.thud(); scene.startBuilding(state.depts.length - 1); changed(); },

  serve(actor: Actor) {
    if (actor.mode != 'ask' || ui.sheet) return; sfx.tap();
    if (actor.kind == 'fix') return open({ kind: 'fix', actor });
    if (actor.visitor) { const o = actor.visitor == 'teacher' ? teacherOffers(state) : []; return open({ kind: 'visitor', actor, id: actor.visitor, offer: o[Math.floor(Math.random() * o.length)] ?? null }); }
    // coming back to someone finds them wanting the same thing, unless it has sold out
    if (!actor.request || !inStock(state).includes(actor.request.wanted)) actor.request = makeRequest(state, actor.dept, Math.random, lastClue, actor.regular && MEMBERS[actor.regular]!.plays);
    if (!actor.request) return open({ kind: 'empty', actor });
    lastClue = actor.request.clue; open({ kind: 'request', actor, request: actor.request });
  },
  answer(actor: Actor, r: Request, picked: string) { const paid = act.help(state, r.wanted, picked); paid ? sfx.good() : sfx.bad(); scene.crowd.done(actor, paid ? r.wanted : null, gradeOfProduct(state, r.wanted), !paid); changed(); return paid; },
  repair(actor: Actor, good: boolean) { const paid = act.repair(state, actor.dept, actor.broken!, good); scene.crowd.done(actor, actor.broken, actor.grade); changed(); return paid; },
  /** A special visitor does their thing. Each returns what to show. */
  rush(actor: Actor, dept: number, shelf: number) { if (!rushDelivery(state, dept, shelf)) return; sfx.fanfare(); scene.crowd.done(actor, null); changed(); },
  sellAll(actor: Actor, o: Offer) { const d = state.depts[o.dept]!, cash = sellShelf(state, o); sfx.fanfare(); scene.crowd.done(actor, deptDef(d).products[o.shelf]!.id, d.shelves[o.shelf]!.grade); changed(); return cash; },
  rave(actor: Actor) { rave(state); sfx.fanfare(); scene.crowd.done(actor, null); changed(); },
  coffee(actor: Actor) { coffee(state); sfx.good(); scene.crowd.done(actor, null); changed(); },
  invite(id: VisitorId) { scene.crowd.invite(id); open(null); scene.goHome(); toast('Someone is on their way.'); },
  /** Playtest only. */
  cheat: {
    timers() { state.depts.forEach(d => d.orders.forEach(o => { o.left = 0; })); const b = state.band; for (const t of [b?.show, b?.writing]) if (t && t.left > .1) t.left = .1; open(null); changed(); },
    cash(n: number) { state.cash += n; changed(); },
    /** As if the game had been closed all this time. */
    away(hours: number) { state.seen -= hours * 3600_000; open(null); comeBack(); },
    fame() { state.fame = Math.max(state.fame, FAME_LEVELS[fameLevel(state.fame)] ?? 0); changed(); },
  },
  bringRepair(dept: number) { scene.crowd.bringRepair(dept); open(null); show('shop'); scene.glide(dept); toast('Something just broke.'); },
  /** For the keyboard and screen readers: help whoever has waited longest. */
  serveNext() { const a = scene.crowd.actors.find(a => a.mode == 'ask'); if (a) this.serve(a); else toast('Nobody needs help right now.'); },

  tapGoal() {
    const at = goalHere()?.of; if (!at) return;
    if (at == 'noise') return scene.glide(-1);
    if (at == 'band') { const v = bandGoal(state)!; if (!v.done) return onBand() ? toast(v.goal.hint) : show('band'); claimBandGoal(state); return earned(v.goal); }
    const v = (at == 'book' ? bookGoal : currentGoal)(state)!, { kind } = v.goal.test;
    if (v.done) { (at == 'book' ? claimBookGoal : claimGoal)(state); return earned(v.goal); }
    const go = kind == 'department' ? state.depts.length : kind == 'kiosk' ? -1 : kind == 'finds' && finds.inTown(state) ? -2 : null;
    if (go != null) { show('shop'); scene.glide(go); }
    toast(v.goal.hint);
  },
  tapGarage() {
    sfx.tap();
    if (band.bandWaiting(state)) return open({ kind: 'meet' });
    if (!state.band) return toast('Locked. It smells faintly of drum wax.');
    if (state.band.show?.left == 0) return this.collectShow();
    show('band');
  },
  nameBand(name: string) { if (!band.formBand(state, name)) return; sfx.fanfare(); open(null); show('band'); changed(); earned(NOISE_GOAL); },
  play(venue: string) { if (!band.play(state, venue)) return; sfx.honk(); open(null); scene.leave(state.band!.gear.bus); changed(); },
  // the panel opens first, so news of a new fame level shows on top of it
  collectShow() { const result = band.collectShow(state); if (!result) return; sfx.show(result.stars); open({ kind: 'review', result }); changed(); },
  /** An instrument from the shelf. The panel stays open, so the new numbers can be seen. */
  give(id: string, product: string, grade: number) { retune(() => band.give(state, id, product, grade, held())); },
  tapMarket() { sfx.tap(); if (finds.inTown(state)) open({ kind: 'market' }); else toast('The flea market has moved on. A good show brings it back.'); },
  dig() {
    const table = finds.inTown(state); if (!table || !(state.finds.paid || finds.payTable(state))) return;
    // no two alike next to each other
    let last = ''; const junk = Array.from({ length: SIZE * SIZE }, () => { const all = JUNK.filter(j => j != last); return last = all[Math.floor(Math.random() * all.length)]!; });
    sfx.coin(); open({ kind: 'dig', table, dig: finds.newDig(Math.random), junk }); changed();
  },
  lift(i: number) {
    const s = ui.sheet; if (s?.kind != 'dig' || s.found || s.dig.open.includes(i)) return;
    s.dig.open.push(i); if (i != s.dig.at) { sfx.lift(finds.clue(s.dig, i)); return notify(); }
    const find = finds.dig(state, Math.random); if (!find) return open(null);
    s.found = find; sfx.fanfare(); changed(); setTimeout(() => { if (ui.sheet == s) open({ kind: 'find', find, fresh: true }); }, 1100);
  },
  place(find: Find, to: 'band' | 'window') { if (to == 'band') retune(() => finds.place(state, find.product, to)); else if (finds.place(state, find.product, to)) { sfx.good(); changed(); } },
  /** Everyone a genre needs, with the right instruments. */
  setUp(id: string) { if (retune(() => band.setUp(state, id, held()))) open(null); },
  /** To the sofa or the stage, asking who makes room when there is none. */
  move(id: string) { if (band.canMove(state.band!, id)) { if (retune(() => band.move(state, id), sfx.thud, false)) open(null); } else open({ kind: 'swap', id }); },
  swap(id: string | null, other: string) { if (retune(() => id ? band.trade(state, id, other) : band.move(state, other), sfx.thud, false)) open(null); },
  tapSpot() { sfx.tap(); if (band.onSofa(state.band!).length) open({ kind: 'swap', id: null }); else toast(NOBODY); },
  openSpot() { if (!band.openSpot(state)) return; sfx.fanfare(); open(null); changed(); },
  tapBox() { sfx.tap(); if (band.wantsSpot(state.band!)) open({ kind: 'spot' }); else toast(NOBODY); },
  openSlot() { if (band.openSlot(state)) { sfx.fanfare(); changed(); } },
  buyGear(id: GearId) { if (!band.buyGear(state, id)) return; id == 'bus' ? sfx.honk() : id == 'amps' ? sfx.strum() : sfx.good(); changed(); },
  write() { if (band.write(state)) { sfx.good(); changed(); } },
  finishSong(played: boolean) { const song = band.collectSong(state, Math.random, played); if (!song) return; sfx.fanfare(); open({ kind: 'song', song }); changed(); },
  tapLot() { sfx.tap(); if (act.nextDepartment(state)) open({ kind: 'build' }); else if (NEXT_LOT) toast(`The ${NEXT_LOT.name} shop is still being tuned. Coming soon.`); },
  replace(s: State) { const now = { ...s, seen: Date.now() }; ui.tab = 'shop'; replaceState(now); level = fameLevel(now.fame); scene.goHome(); open(null); },
};
