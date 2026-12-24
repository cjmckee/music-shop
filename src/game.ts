import { sfx } from './audio/sound.ts';
import { GRADES } from './content/grades.ts';
import type { UpgradeId } from './content/upgrades.ts';
import type { VisitorId } from './content/visitors.ts';
import { LOT, type Actor } from './scene/crowd.ts';
import type { Scene } from './scene/scene.ts';
import * as act from './sim/actions.ts';
import { advance, catchUp, type SimEvent } from './sim/advance.ts';
import { claimGoal, currentGoal } from './sim/goals.ts';
import { gradeOfProduct, inStock, makeRequest, type Request } from './sim/requests.ts';
import { deptDef, fameLevel, type State } from './sim/state.ts';
import { coffee, rave, rushDelivery, sellShelf, teacherOffers, type Offer } from './sim/visitors.ts';
import { notify, open, pop, replaceState, save, state, takeNewerSave, toast, ui } from './store.ts';
import { money } from './ui/format.ts';

// Connects the rules to the screen: runs the clock, applies taps and plays the reactions.

/** A longer gap than this is time away, not a slow frame. */
const AWAY_AFTER = 5, REPORT_AFTER = 60, SAVE_EVERY = 5;
let scene: Scene, level = fameLevel(state.fame), lastClue = '', sinceSave = 0, sinceDraw = 0, wasDone = false;

/** Run after anything that changes the game. */
function changed() {
  const now = fameLevel(state.fame);
  if (now > level) { sfx.fanfare(); toast(`Fame level ${now}! Everything sells 5% faster.`); } level = now;
  const done = !!currentGoal(state)?.done; if (done && !wasDone) sfx.tap(); wasDone = done;
  save(); notify();
}

function show(events: SimEvent[]) {
  for (const e of events) {
    if (e.type == 'delivered') { scene.delivered(e.dept, e.shelf); sfx.thud(); continue; }
    const a = scene.crowd.sold(state, e.dept, e.shelf), at = scene.where(a?.x ?? e.dept * LOT + 32 + e.shelf * 33);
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
  if (r.seconds >= REPORT_AFTER && (r.units || r.crates)) open({ kind: 'away', report: r });
}

export const game = {
  start(s: Scene) {
    scene = s; comeBack(); let last = performance.now();
    document.addEventListener('visibilitychange', () => { if (document.hidden) { state.seen = Date.now(); save(); } else { takeNewerSave(); level = fameLevel(state.fame); comeBack(); } });
    addEventListener('pagehide', () => { if (!document.hidden) { state.seen = Date.now(); save(); } });
    const frame = (now: number) => {
      const dt = Math.min(.1, (now - last) / 1000); last = now;
      const real = Math.max(0, (Date.now() - state.seen) / 1000);
      if (real > AWAY_AFTER) comeBack(); else { state.seen = Date.now(); show(advance(state, real * ui.speed, held())); }
      const serving = !!ui.sheet;
      if (scene.draw(dt, state, serving)) { sfx.fanfare(); toast(`${deptDef(state.depts.at(-1)!).name} is open for business!`); }
      if ((sinceDraw += dt) > .25) { sinceDraw = 0; notify(); }
      if ((sinceSave += dt) > SAVE_EVERY) { sinceSave = 0; save(); }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  },

  order(dept: number, shelf: number) { if (!act.order(state, dept, shelf)) return; sfx.coin(); const o = state.depts[dept]!.order!; changed(); toast(`${o.units} x ${deptDef(state.depts[dept]!).products[shelf]!.name} on the way.`); },
  unpack(dept: number, shelf: number, x = innerWidth / 2, y = innerHeight * .4) { const n = act.unpack(state, dept, shelf); if (!n) return; sfx.thud(); setTimeout(sfx.tap, 90); pop('+' + n, x, y - 20); changed(); },
  unlock(dept: number, shelf: number) { if (!act.unlock(state, dept, shelf)) return; sfx.fanfare(); changed(); toast(`New on the shelf: ${deptDef(state.depts[dept]!).products[shelf]!.name}. Three to get you started.`); },
  upgrade(dept: number, id: UpgradeId) { if (act.upgrade(state, dept, id)) { sfx.good(); changed(); } },
  improve(dept: number, shelf: number) { if (!act.improve(state, dept, shelf)) return; sfx.fanfare(); changed(); const d = state.depts[dept]!, g = GRADES[d.shelves[shelf]!.grade]!; toast(`${deptDef(d).products[shelf]!.name}: now ${g.name} quality. ${g.blurb}`); },
  build() { if (!act.openDepartment(state)) return; open(null); sfx.thud(); scene.startBuilding(state.depts.length - 1); changed(); },

  serve(actor: Actor) {
    if (actor.mode != 'ask' || ui.sheet) return; sfx.tap();
    if (actor.kind == 'tune') return open({ kind: 'tune', actor });
    if (actor.visitor) { const o = actor.visitor == 'teacher' ? teacherOffers(state) : []; return open({ kind: 'visitor', actor, id: actor.visitor, offer: o[Math.floor(Math.random() * o.length)] ?? null }); }
    // coming back to someone finds them wanting the same thing, unless it has sold out
    if (!actor.request || !inStock(state).includes(actor.request.wanted)) actor.request = makeRequest(state, actor.dept, Math.random, lastClue);
    if (!actor.request) return open({ kind: 'empty', actor });
    lastClue = actor.request.clue; open({ kind: 'request', actor, request: actor.request });
  },
  answer(actor: Actor, r: Request, picked: string) { const paid = act.help(state, r.wanted, picked); paid ? sfx.good() : sfx.bad(); scene.crowd.done(actor, paid ? r.wanted : null, gradeOfProduct(state, r.wanted), !paid); changed(); return paid; },
  tune(actor: Actor, good: boolean) { const tip = act.tune(state, good); scene.crowd.done(actor, null); changed(); return tip; },
  /** A special visitor does their thing. Each returns what to show. */
  rush(actor: Actor, dept: number) { if (!rushDelivery(state, dept)) return; sfx.fanfare(); scene.crowd.done(actor, null); changed(); },
  sellAll(actor: Actor, o: Offer) { const d = state.depts[o.dept]!, cash = sellShelf(state, o); sfx.fanfare(); scene.crowd.done(actor, deptDef(d).products[o.shelf]!.id, d.shelves[o.shelf]!.grade); changed(); return cash; },
  rave(actor: Actor) { rave(state); sfx.fanfare(); scene.crowd.done(actor, null); changed(); },
  coffee(actor: Actor) { coffee(state); sfx.good(); scene.crowd.done(actor, null); changed(); },
  invite(id: VisitorId) { scene.crowd.invite(id); open(null); scene.goHome(); toast('Someone is on their way.'); },
  /** For the keyboard and screen readers: help whoever has waited longest. */
  serveNext() { const a = scene.crowd.actors.find(a => a.mode == 'ask'); if (a) this.serve(a); else toast('Nobody needs help right now.'); },

  tapGoal() {
    const v = currentGoal(state); if (!v) return;
    if (!v.done) { toast(v.goal.hint); if (v.goal.test.kind == 'department') scene.glide(state.depts.length); return; }
    claimGoal(state); sfx.good(); pop('+' + money(v.goal.cash), innerWidth / 2, innerHeight - 110); setTimeout(() => pop(`+${v.goal.fame} fame`, innerWidth / 2, innerHeight - 90, true), 180); changed();
  },
  tapGarage() { sfx.tap(); toast(state.depts.length > 1 && level >= 5 ? 'Someone is jamming in there! The band moves in with the next update.' : 'Locked. It smells faintly of drum wax.'); },
  tapLot() { sfx.tap(); if (act.nextDepartment(state)) open({ kind: 'build' }); else toast('The Brass shop is still being polished. Coming soon.'); },
  replace(s: State) { const now = { ...s, seen: Date.now() }; replaceState(now); level = fameLevel(now.fame); scene.goHome(); open(null); },
};
