import { sfx } from './audio/sound.ts';
import { NEXT_LOT } from './content/departments.ts';
import { FAME_LEVELS } from './content/fame.ts';
import { GRADES, SIGNED } from './content/grades.ts';
import type { UpgradeId } from './content/upgrades.ts';
import type { VisitorId } from './content/visitors.ts';
import { NOTHING_LEFT, ONE_STAR, OPENED, OPENING, TIPS, type Tip, type TipId } from './content/cat.ts';
import { FIRST_PASS, TRADE } from './content/boxes.ts';
import { STAFF } from './content/staff.ts';
import { CAST, FOUNDERS, HIT, MEMBERS } from './content/band.ts';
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
import * as board from './sim/board.ts';
import * as finds from './sim/finds.ts';
import { bandGoal, bookGoal, claimBandGoal, claimBookGoal, claimGoal, currentGoal } from './sim/goals.ts';
import { gradeOfProduct, inStock, makeRequest, type Request } from './sim/requests.ts';
import { deptDef, fameLevel, type Note, type State } from './sim/state.ts';
import * as check from './sim/soundcheck.ts';
import { hire, train } from './sim/staff.ts';
import * as tours from './sim/tours.ts';
import { coffee, rave, rushDelivery, sellShelf, teacherOffers, type Offer } from './sim/visitors.ts';
import { notify, onBand, onBook, onStreet, open, placeOf, pop, replaceState, save, show, state, takeNewerSave, toast, ui, type Sheet } from './store.ts';
import { replaced } from './offline/backup.ts';
import { money } from './ui/format.ts';

// Connects the rules to the screen: runs the clock, applies taps and plays the reactions.

/** A longer gap than this is time away, not a slow frame. */
const AWAY_AFTER = 5, REPORT_AFTER = 60, SAVE_EVERY = 5;
let scene: Scene, garage: Garage, lastClue = '', sinceSave = 0, sinceDraw = 0, wasDone = 0, newcomer = '';
const NOBODY = 'Nobody is free. The next shop will bring someone.';

/** Run after anything that changes the game. */
function changed() {
  // several at once get a panel of their own, as soon as nothing else is open
  const now = fameLevel(state.fame); if (now == state.level + 1) { sfx.fanfare(); toast(`Fame level ${now}! Sales +5%${state.band && now >= FIRST_PASS ? ', and a pass' : ''}`); state.level = now; }
  const done = (currentGoal(state)?.done ? 1 : 0) + board.ready(state); if (done > wasDone) sfx.tap(); wasDone = done;
  save(); notify();
}

function react(events: SimEvent[]) {
  for (const e of events) {
    if (e.type == 'delivered') {
      // with staff there is nothing to do about it, so it is only heard where it is seen
      const done = state.depts[e.dept]!.staff != null; scene.delivered(e.dept, e.shelf, done);
      if (!done || (onStreet() && scene.where(e.dept * LOT + 32 + e.shelf * 33))) sfx.thud(); continue;
    }
    if (e.type != 'sale') { e.type == 'song' || e.type == 'mail' ? sfx.good() : sfx.honk(); if (e.type == 'mail') toast('A postcard has come.'); continue; }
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
  if (r.seconds >= REPORT_AFTER && (r.units || r.crates || r.mail || r.restocked.some(n => n))) open({ kind: 'away', report: r });
}

/** Something about the stage changed: shows what that does to Sound, and cheers when it makes a genre. */
function retune(change: () => boolean, sound = sfx.strum, show = true): boolean {
  const b = state.band!, before = band.sound(b), was = band.playing(b); if (!change()) return false;
  const more = band.sound(b) - before, now = band.playing(b); now && now != was ? sfx.good() : sound();
  // at the sound check it belongs by the total, and out of the way of the boxes
  const total = ui.sheet?.kind == 'sound' ? document.querySelector('#sheet .top>.tag')?.getBoundingClientRect() : null, by = `${more > 0 ? '+' : '-'}${Math.abs(more)}`;
  if (more && show) total ? pop(by, total.left - 26, total.top + 8) : pop('Sound ' + by, innerWidth / 2, innerHeight * .35);
  changed(); return true;
}

function earned({ cash, fame }: { cash: number; fame: number }) { sfx.good(); pop('+' + money(cash), innerWidth / 2, innerHeight - 110); setTimeout(() => pop(String(fame), innerWidth / 2, innerHeight - 90, true), 180); changed(); }

export interface Aim { of: 'noise' | 'shop' | 'band' | 'book'; goal: Pick<Goal | BandGoal, 'text' | 'cash' | 'fame'>; done: boolean; have: number; need: number }
/** The guided goals: one each for the shop, the band and the finds. */
export function guides(): Aim[] {
  const shop = currentGoal(state), own = bandGoal(state), found = finds.marketKnown(state) ? bookGoal(state) : null;
  return [...(shop ? [{ of: 'shop' as const, ...shop }] : []), ...(own ? [{ of: 'band' as const, ...own }] : []), ...(found ? [{ of: 'book' as const, ...found }] : [])];
}
/** The one to show in the bar: the noise in the garage until someone looks, then the shop's, and when those run out whatever the others have. The band has its own on its tab, and the Book lists them all. */
export function goalHere(): Aim | null {
  if (onBook()) return null; if (onBand()) return guides().find(a => a.of == 'band') ?? null;
  return band.bandWaiting(state) ? { of: 'noise', goal: NOISE_GOAL, done: false, have: 0, need: 1 } : guides()[0] ?? null;
}

/** Seconds of peace between two tips, unless something opens that needs one. */
const REST = 20;
let quietUntil = 0, firstStars = 0;
/** What was open when the cat last spoke. One tip is enough for it. */
let saidOn: Sheet | null = null;
export type Said = Tip & { id: TipId | typeof OPENED };
const heard = (id: string) => state.tips.includes(id);
/** What the cat has to say about what is on the screen now, if it has not said it before. */
export function tipNow(): Said | null {
  const s = ui.sheet, b = state.band;
  if (!heard(OPENED)) return s ? null : { id: OPENED, ...OPENING[ui.card]! };
  const id = ((): TipId | false | null => {
    if (s && s == saidOn) return null;
    if (s?.kind == 'sound') {
      if (!b || ui.dragging || ui.giving) return null;
      const held = ui.hold && ui.hold[0] != 'p' ? check.boxAt(b, placeOf(ui.hold)) : null, all = check.allBoxes(b);
      if (!heard('join') && (held ? check.hasTwin(b, held) : !ui.hold && all.some(x => check.hasTwin(b, x.box)))) return 'join';
      return !ui.hold && all.filter(x => x.at.row != null).length > 1 && 'move';
    }
    if (s) return s.kind == 'jam' ? 'jam' : s.kind == 'member' ? band.missing(state, s.id).some(c => c.known) && 'stock' : s.kind == 'song' ? !!s.song.kept.length && 'album' : s.kind == 'review' && s.result.rush && !heard('rush') ? 'rush' : s.kind == 'review' || s.kind == 'tour' ? !!s.result.tired.length && 'tired' : s.kind == 'dig' ? !s.found && !!s.dig.open.length && 'dig' : s.kind == 'find' && !finds.anyPlaced(state) && 'find';
    if (!b || performance.now() < quietUntil) return null;
    if (onBook()) return ui.page == 'goals' && board.boardOpen(state) && (!!state.board.request || state.board.notes.some(n => !board.isGap(n))) && 'board';
    if (!onBand()) return null;
    if (b.stats.shows && !heard('stars')) return 'stars';
    if (check.passes(state) > 0 && !b.check.drawn && !heard('pass') && ![b.show, b.writing, b.tour].some(t => t?.left == 0)) return 'pass';
    if (b.writing?.left == 0 && band.betterResting(b) && !heard('finish')) return 'finish';
    if (b.slots > 1 && band.nextOut(b) && !heard('queue')) return 'queue';
    const spot = band.nextSpot(b); return !b.tour && !!spot && fameLevel(state.fame) >= spot.level && band.wantsSpot(b) && band.onSofa(b).length > 0 && 'sofa';
  })();
  return !id || heard(id) ? null : { id, ...TIPS[id], ...(id == 'stars' && firstStars == 1 ? { text: ONE_STAR } : {}) };
}
/** The very first find has to go somewhere before its panel closes, so nobody misses what finds are for. */
export const mustPlace = (s: Sheet | null) => s?.kind == 'find' && !!s.fresh && state.finds.owned.length == 1 && !finds.anyPlaced(state);
/** Tapping the goal bar gets the hint, and does not lead to another place or a panel. */
export const catHelps = (a: Aim) => !a.done && a.of != 'noise' && (a.of != 'band' || onBand());

export const game = {
  start(s: Scene, inside: Garage) {
    scene = s; garage = inside; comeBack(); let last = performance.now();
    document.addEventListener('visibilitychange', () => { if (document.hidden) { state.seen = Date.now(); save(); } else { takeNewerSave(); if (ui.outdated) return; comeBack(); } });
    addEventListener('pagehide', () => { if (!document.hidden) { state.seen = Date.now(); save(); } });
    const frame = (now: number) => {
      if (ui.outdated) return;
      const dt = Math.min(.1, (now - last) / 1000); last = now;
      const real = Math.max(0, (Date.now() - state.seen) / 1000);
      if (real > AWAY_AFTER) comeBack(); else { state.seen = Date.now(); react(advance(state, real * ui.speed, held())); }
      // customers wait while the player is busy elsewhere, but the street itself never stops
      const tip = tipNow(); if (scene.update(dt, state, !!ui.sheet || !!tip || !onStreet())) { sfx.fanfare(); toast(`${deptDef(state.depts.at(-1)!).name} is open for business!`); const { id } = CAST[state.depts.length - 1]!; if (state.band && !FOUNDERS.includes(id)) newcomer = id; }
      if (newcomer && !ui.sheet && !tip) { open({ kind: 'joined', id: newcomer }); newcomer = ''; }
      if (!ui.sheet && !tip && fameLevel(state.fame) > state.level) { const from = state.level, to = state.level = fameLevel(state.fame); sfx.fanfare(); open({ kind: 'levels', from, to }); save(); }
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
    if (actor.asker) return open({ kind: 'asked', actor, id: actor.asker });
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
    timers() { state.depts.forEach(d => d.orders.forEach(o => { o.left = 0; })); const b = state.band; for (const t of [b?.show, b?.writing]) if (t && t.left > .1) t.left = .1; if (b?.tour) b.tour.left = Math.min(b.tour.left, b.tour.mailed ? .1 : b.tour.total / 2 + .1); for (const n of state.board.notes) if (board.isGap(n)) n.left = Math.min(n.left, .1); state.board.next = Math.min(state.board.next, .1); open(null); changed(); },
    cash(n: number) { state.cash += n; changed(); },
    /** As if the game had been closed all this time. */
    away(hours: number) { state.seen -= hours * 3600_000; open(null); comeBack(); },
    tips() { state.tips = [OPENED]; quietUntil = 0; saidOn = null; open(null); changed(); toast('The cat will say it all again.', true); },
    fame() { state.fame = Math.max(state.fame, FAME_LEVELS[fameLevel(state.fame)] ?? 0); changed(); },
  },
  bringRepair(dept: number) { scene.crowd.bringRepair(dept); open(null); show('shop'); scene.glide(dept); toast('Something just broke.'); },
  /** For the keyboard and screen readers: help whoever has waited longest. */
  serveNext() { const a = scene.crowd.actors.find(a => a.mode == 'ask'); if (a) this.serve(a); else toast('Nobody needs help right now.'); },

  tapGoal(at = goalHere()?.of) {
    if (!at) return; if (at == 'noise') return scene.glide(-1);
    if (at == 'band') { const v = bandGoal(state)!; if (v.done) { claimBandGoal(state); return earned(v.goal); } return onBand() ? toast(v.goal.hint, true) : show('band'); }
    const v = (at == 'book' ? bookGoal : currentGoal)(state)!, { kind } = v.goal.test;
    if (v.done) { (at == 'book' ? claimBookGoal : claimGoal)(state); return earned(v.goal); }
    const go = kind == 'department' ? state.depts.length : kind == 'kiosk' ? -1 : kind == 'finds' && finds.inTown(state) ? -2 : null;
    if (kind == 'onShow') show('book', 'finds'); else if (at == 'shop' || go != null) show('shop'); if (go != null) scene.glide(go);
    toast(v.goal.hint, true);
  },
  /** On the counter. The cat helps with the goal in the bar. */
  tapCat() { if (goalHere()) return this.tapGoal(); sfx.tap(); toast(NOTHING_LEFT, true); },
  /** The button below what the cat said. */
  heard({ id }: Said) {
    sfx.tap();
    if (id == OPENED && ++ui.card < OPENING.length) { scene.humming = true; scene.glide(-1); return notify(); }
    state.tips.push(id); saidOn = ui.sheet; quietUntil = performance.now() + REST * 1000;
    if (id == OPENED) { ui.card = 0; scene.humming = false; scene.glide(0); scene.crowd.firstCustomer(); }
    changed();
  },
  /** Where the crates are that can be moved. */
  firstCrate: () => garage?.firstCrate() ?? null,
  /** A note on the goals page: the reward if it is done, or else who asked. */
  tapNote(note: Note) { const paid = board.claimNote(state, note); if (paid) return earned(paid); sfx.tap(); open({ kind: 'note', note }); },
  /** To where it can be done. */
  followNote(note: Note) {
    const t = board.askOf(note)!.test; open(null); if (t.on == 'show' || t.on == 'song') return show('band');
    show('shop'); scene.glide(state.depts.findIndex(d => t.on == 'sold' ? deptDef(d).products.some(p => p.id == t.product) : d.id == t.shop));
  },
  dropNote(note: Note) { if (!board.takeDown(state, note)) return; sfx.lift(3); open(null); changed(); },
  answerCaller(actor: Actor, yes: boolean) { if (!board.answerCaller(state, yes)) return open(null); yes ? sfx.good() : sfx.tap(); scene.crowd.done(actor, null); open(null); changed(); if (yes) toast('It is on the goals page.'); },
  tapGarage() {
    sfx.tap();
    if (band.bandWaiting(state)) return open({ kind: 'meet' });
    if (!state.band) return toast('Locked. It smells faintly of drum wax.');
    if (state.band.show?.left == 0) return this.collectShow(); if (state.band.tour?.left == 0) return this.collectTour();
    show('band');
  },
  nameBand(name: string) { if (!band.formBand(state, name)) return; sfx.fanfare(); open(null); show('band'); changed(); earned(NOISE_GOAL); },
  play(venue: string) { if (!band.play(state, venue)) return; sfx.honk(); open(null); scene.leave(state.band!.gear.bus); changed(); },
  leave(route: string) { if (!tours.leave(state, route)) return; sfx.honk(); open(null); scene.leave(state.band!.gear.bus); changed(); },
  collectTour() { const result = tours.collectTour(state); if (!result) return; sfx.show(5); open({ kind: 'tour', result }); changed(); },
  /** The oldest postcard in the mailbox. */
  openMail() { const at = state.band?.mail[0]; if (!at) return; tours.read(state.band!, at); sfx.lift(1); open({ kind: 'card', at, fresh: true }); changed(); },
  /** One from the Book. */
  readCard(at: tours.NewCard) { tours.read(state.band!, at); sfx.tap(); open({ kind: 'card', at }); changed(); },
  // the panel opens first, so news of a new fame level shows on top of it
  collectShow() { const result = band.collectShow(state); if (!result) return; if (state.band!.stats.shows == 1) firstStars = result.stars; sfx.show(result.stars); open({ kind: 'review', result }); changed(); },
  /** An instrument from the shelf. The panel stays open, so the new numbers can be seen. */
  give(id: string, product: string, grade: number) { retune(() => band.give(state, id, product, grade, held())); },
  tapMarket() { sfx.tap(); if (finds.inTown(state)) open({ kind: 'market' }); else toast('The flea market has moved on. 4 stars at the coffee shop or anywhere bigger bring it back.'); },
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
  /** Taking it from a musician costs Sound, so that is shown too. */
  place(find: Find, to: 'band' | 'window') { retune(() => finds.place(state, find.product, to), to == 'band' ? sfx.strum : sfx.good); },
  /** Everyone a genre needs, with the right instruments. */
  setUp(id: string) { if (retune(() => band.setUp(state, id, held()))) open(null); },
  /** To the sofa or the stage, asking who makes room when there is none. */
  move(id: string) { if (band.canMove(state.band!, id)) { if (retune(() => band.move(state, id), sfx.thud, false)) open(null); } else open({ kind: 'swap', id }); },
  swap(id: string | null, other: string) { if (retune(() => id ? band.trade(state, id, other) : band.move(state, other), sfx.thud, false)) open(null); },
  tapSpot() { sfx.tap(); if (band.onSofa(state.band!).length) open({ kind: 'swap', id: null }); else toast(NOBODY); },
  openSpot() { if (!band.openSpot(state)) return; sfx.fanfare(); open(null); changed(); },
  tapCrates() { sfx.tap(); if (band.wantsSpot(state.band!)) open({ kind: 'spot' }); else toast(NOBODY); },
  openSlot() { if (band.openSlot(state)) { sfx.fanfare(); changed(); } },
  buyGear(id: GearId) { if (!band.buyGear(state, id)) return; id == 'bus' ? sfx.honk() : id == 'amps' ? sfx.strum() : sfx.good(); changed(); },
  /** What a pass brings. */
  newBox() { if (!check.look(state, Math.random)) return; sfx.lift(2); open({ kind: 'offer' }); changed(); },
  /** It goes straight into the hand, so the board shows where it can go. */
  keepBox(k: string) { if (!check.take(state, k)) return; sfx.good(); open({ kind: 'sound' }); ui.hold = `s,${state.band!.check.spare.length - 1}`; changed(); },
  /** Something is there to pick up. */
  canHold: (at: string) => at[0] == 'p' ? +at.slice(2) < band.onStage(state.band!).length : !!check.boxAt(state.band!, placeOf(at)),
  letGo() { ui.hold = ui.giving = null; notify(); },
  /** A tap picks something up, and the next one says where it goes. */
  tapPlace(at: string) {
    const { giving, hold } = ui;
    if (giving) { const i = +at.slice(2); if (at[0] != 's' || !this.canHold(at) || !giving.includes(i) && giving.length >= TRADE) return; sfx.tap(); ui.giving = giving.includes(i) ? giving.filter(x => x != i) : [...giving, i]; return notify(); }
    // somebody else can always be looked at instead of putting a box down
    if (hold && (hold[0] == 'p') == (at[0] == 'p')) return this.drop(hold, at);
    if (this.canHold(at)) { sfx.tap(); ui.hold = at; } else ui.hold = null; notify();
  },
  /** Lets go of something here. In the same place, nothing happens. */
  drop(from: string, to: string) {
    ui.hold = null; ui.dragging = false; const b = state.band!; let how: ReturnType<typeof check.shift> = null;
    if (from == to || !retune(() => from[0] == 'p' ? check.swapRows(b, +from.slice(2), +to.slice(2)) : !!(how = check.shift(b, placeOf(from), placeOf(to))), () => how == 'joined' ? sfx.good() : sfx.thud())) notify();
  },
  giveBoxes(yes: boolean) { sfx.tap(); ui.giving = yes ? [] : null; notify(); },
  tradeBoxes() { if (!ui.giving || !check.tradeIn(state.band!, ui.giving)) return; sfx.fanfare(); ui.giving = null; changed(); },
  write() { if (band.write(state)) { sfx.good(); changed(); } },
  finishSong(score: band.Score) { const song = band.collectSong(state, Math.random, score); if (!song) return; song.stars >= HIT ? sfx.show(song.stars) : sfx.fanfare(); open({ kind: 'song', song }); changed(); },
  /** The song has been looked at. If an old one finished an album to make room, that comes next. */
  keepSong(song: band.NewSong) { if (song.album) sfx.fanfare(); open(song.album ? { kind: 'album', album: song.album, fresh: true } : null); },
  tapLot() { sfx.tap(); if (act.nextDepartment(state)) open({ kind: 'build' }); else if (NEXT_LOT) toast(`${NEXT_LOT.name} is still being tuned. Coming soon.`); },
  /** backed: the shop that was here is on the server already. */
  replace(s: State, backed = false) { if (!backed) replaced(); const now = { ...s, seen: Date.now() }; ui.tab = 'shop'; replaceState(now); scene.goHome(); open(null); },
};
