import { randomLook, type Look } from '../art/people.ts';
import { REQUESTS } from '../content/asks.ts';
import { FOUNDERS, MEMBERS, REGULARS_LEVEL } from '../content/band.ts';
import { DEPARTMENTS, NEXT_LOT } from '../content/departments.ts';
import { fameStrollers } from '../content/fame.ts';
import { KIOSK_SHOPS } from '../content/extras.ts';
import { FIRST_VISITOR, VISITOR_EVERY, VISITORS, type VisitorId } from '../content/visitors.ts';
import { bandWaiting } from '../sim/band.ts';
import { FIRST_REQUESTS, gradeOfProduct, inStock, patience, pickBroken, REPAIR_CHANCE, REQUEST_EVERY, requestSpeed, type Request } from '../sim/requests.ts';
import { deptDef, fameLevel, type State } from '../sim/state.ts';
import { visitorsFor } from '../sim/visitors.ts';

/** Width of one shop's piece of the street. */
export const LOT = 170;
/** Where people wait for help in front of a shop, evenly spaced in the gaps beside the shelves, and where a special visitor stands. */
export const SPOT_X = [82, 49, 115], VISITOR_X = 14;
/** The shop where somebody with a request stands: the second, near the garage. */
export const ASKER_SHOP = 1;
/** Where people browse: at a shelf or the counter, between the waiting spots so they never seem to take one. */
export const BROWSE_X = [32, 65, 98, 134];

/** Someone on the street. x is measured along the whole street, and shop 0 starts at 0. */
export interface Actor {
  look: Look; x: number; dir: 1 | -1; speed: number; lane: number; step: number;
  /** walk: passing by. in: heading for a place at a shop. look, ask: standing there. out: walking on. */
  mode: 'walk' | 'in' | 'look' | 'ask' | 'out';
  kind: 'browse' | 'help' | 'fix' | 'visitor'; visitor: VisitorId | null;
  dept: number; to: number; wait: number;
  /** How long they stay before giving up. */
  limit: number;
  bought: string | null; grade: number;
  /** Leaving without what they came for. */
  grumpy: boolean;
  /** What they brought in to be repaired. */
  broken: string | null;
  /** What they want, once asked. Kept so closing the panel does not change it. */
  request: Request | null;
  /** Brings this request, and waits for as long as it takes. */
  asker: string | null;
  /** Dot or Moe, before the band exists. They only care about their favorite. */
  regular: string | null;
}

/** The founders turn up among the customers until they are caught in the garage. */
export const regulars = (s: State): string[] => s.band ? [] : fameLevel(s.fame) >= REGULARS_LEVEL && !bandWaiting(s) ? FOUNDERS : [];

const BROWSERS = 3;
/** Shortest and longest time for looking around, and for staring at empty shelves. */
const BROWSE = [6, 20] as const, STARE = 5;
const between = (lo: number, hi: number) => lo + Math.random() * (hi - lo);

/** The two ends of the street, just out of sight: past the garage and the kiosk, and past the empty lot, or the last tree when there is no lot left. */
export const ends = (shops: number): [number, number] => [shops < KIOSK_SHOPS ? -136 : -236, shops < DEPARTMENTS.length || NEXT_LOT ? (shops + 1) * LOT + 24 : shops * LOT + 34];
/** Chance that the next person to walk in is one of the regulars, if none is around. */
const REGULAR = .12;
/** How fast the very first customer walks. */
const FIRST_PACE = 25;
/** How many people are strolling by at any time. */
const strollers = (shops: number, level: number) => 3 + shops * 2 + (shops < KIOSK_SHOPS ? 0 : 1) + fameStrollers(level);

/**
 * Everyone walks in from one end of the street and out at the other. When a place at a shop is free,
 * someone already walking towards it takes it. They illustrate the sales made by the simulation:
 * only those who ask for help, and special visitors, do anything themselves.
 */
export class Crowd {
  actors: Actor[] = [];
  private askIn: number; private asked = 0; private lastDept = -1;
  private visitorIn = FIRST_VISITOR * between(.7, 1.3); private lastVisitor: VisitorId | null = null; private invited: VisitorId | null = null;

  constructor(newPlayer: boolean, shops = 1, level = 1) {
    // a new player sees somebody walk straight to the counter
    this.askIn = newPlayer ? 0 : 4; if (!newPlayer) this.asked = FIRST_REQUESTS.length;
    // the street is already busy when the game opens, with someone close to the first shop
    const [lo, hi] = ends(shops);
    for (let i = 0; i < strollers(shops, level); i++) this.stroll(shops, i ? between(lo, hi) : newPlayer ? SPOT_X[0]! - FIRST_PACE * FIRST_REQUESTS[0]! : -20, i ? undefined : 1);
    if (newPlayer) this.actors[0]!.speed = FIRST_PACE;
  }

  private stroll(shops: number, x?: number, dir: 1 | -1 = Math.random() < .5 ? 1 : -1, regular: string | null = null) {
    const [lo, hi] = ends(shops);
    this.actors.push({
      look: regular ? MEMBERS[regular]!.look : randomLook(), x: x ?? (dir > 0 ? lo : hi), dir, speed: between(19, 32), lane: Math.floor(Math.random() * 4), step: Math.random() * 9,
      mode: 'walk', kind: 'browse', visitor: null, dept: -1, to: 0, wait: 0, limit: 0, bought: null, grade: 0, grumpy: false, request: null, broken: null, asker: null, regular,
    });
  }
  /** For a new player, once the opening is over: somebody walks straight to the counter, as if the game had only just begun. */
  firstCustomer() { this.askIn = this.asked = 0; this.stroll(1, SPOT_X[0]! - FIRST_PACE * FIRST_REQUESTS[0]!, 1); this.actors.at(-1)!.speed = FIRST_PACE; }
  private leave(a: Actor, grumpy = false) { a.mode = 'out'; a.grumpy = grumpy; if (Math.random() < .25) a.dir = a.dir > 0 ? -1 : 1; }

  /** The nearest passer-by walking towards x, if there is one within reach. */
  private passing(x: number, reach: number, fits: (a: Actor) => boolean = () => true): Actor | undefined {
    const ahead = (a: Actor) => (x - a.x) * a.dir;
    return this.actors.filter(a => a.mode == 'walk' && fits(a) && ahead(a) > 6 && ahead(a) < reach).sort((a, b) => ahead(a) - ahead(b))[0];
  }
  private send(a: Actor, dept: number, x: number, kind: Actor['kind'], limit: number) { a.mode = 'in'; a.dept = dept; a.to = dept * LOT + x; a.kind = kind; a.limit = limit; a.wait = 0; }

  /** Spots with nobody standing on them. Someone may already be on their way to one. */
  openMats(dept: number): number[] { return SPOT_X.filter(x => !this.actors.some(a => a.mode == 'ask' && a.kind != 'visitor' && a.to == dept * LOT + x)); }

  /** Waiting spots at a shop that nobody has or is heading for, best first. */
  freeSpots(dept: number): number[] {
    const taken = this.actors.filter(a => a.dept == dept && (a.kind == 'help' || a.kind == 'fix') && a.mode != 'out').map(a => a.to - dept * LOT);
    return SPOT_X.filter(x => !taken.includes(x));
  }

  /** Playtest only: the next customer brings something to this shop to be repaired. */
  private brokenAt: number | null = null;
  bringRepair(dept: number) { this.brokenAt = dept; this.askIn = 0; }

  /** Playtest only: this visitor comes next. */
  invite(id: VisitorId) { this.invited = id; }

  private fillSpots(dt: number, s: State) {
    const free = s.depts.map((_, i) => this.freeSpots(i)), empty = free.reduce((n, f) => n + f.length, 0);
    if ((this.askIn -= dt * requestSpeed(s.depts.length, empty, fameLevel(s.fame))) > 0 || !empty) return;
    const forced = this.brokenAt, wantsRepair = forced != null || fameLevel(s.fame) > 1 && this.asked >= FIRST_REQUESTS.length && !this.actors.some(a => a.kind == 'fix' && a.mode != 'out') && Math.random() < REPAIR_CHANCE;
    const open = free.map((_, i) => i).filter(i => free[i]!.length && (wantsRepair || inStock(s, i).length)), other = open.filter(i => i != this.lastDept), from = other.length ? other : open;
    const dept = forced ?? from[Math.floor(Math.random() * from.length)];
    if (dept == null || !free[dept]?.length) return;
    const x = free[dept]![0]!, near = (fits: (a: Actor) => boolean) => this.passing(dept * LOT + x, 200, fits), asks = (a: Actor) => !wantsRepair && inStock(s, dept).includes(MEMBERS[a.regular!]!.plays);
    // a regular goes first, or they would hardly ever be seen at the counter
    const a = near(a => !!a.regular && asks(a)) ?? near(a => !a.regular);
    if (!a) return; // nobody is close enough yet, so look again next moment
    this.send(a, dept, x, wantsRepair ? 'fix' : 'help', patience(s)); if (wantsRepair) { a.broken = pickBroken(s, dept, Math.random); a.grade = gradeOfProduct(s, a.broken); this.brokenAt = null; }
    this.lastDept = dept; this.asked++; this.askIn = FIRST_REQUESTS[this.asked] ?? REQUEST_EVERY * between(.6, 1.4);
  }

  /** Whoever has a request comes back until there is an answer, also after the game was closed. */
  private bringAsker(s: State) {
    const id = s.board.caller, here = this.actors.find(a => a.asker && a.mode != 'out'); if (here && here.asker != id) this.leave(here);
    if (!id || here?.asker == id) return;
    this.stroll(s.depts.length, ASKER_SHOP * LOT - 150, 1); const a = this.actors.at(-1)!;
    a.look = REQUESTS[id]!.look; a.asker = id; a.speed = 34; this.send(a, ASKER_SHOP, VISITOR_X, 'visitor', Infinity);
  }

  private bringVisitor(dt: number, s: State) {
    if (this.actors.some(a => a.visitor) || ((this.visitorIn -= dt) > 0 && !this.invited)) return;
    const likely = visitorsFor(s), fresh = likely.filter(v => v != this.lastVisitor), from = fresh.length ? fresh : likely;
    const id = this.invited ?? from[Math.floor(Math.random() * from.length)];
    if (!id || (fameLevel(s.fame) < 2 && !this.invited)) return;
    const free = s.depts.map((_, i) => i).filter(i => !s.board.caller || i != ASKER_SHOP), dept = free[Math.floor(Math.random() * free.length)]!, [lo] = ends(s.depts.length);
    // visitors make an entrance from the left end rather than being picked from the crowd
    this.stroll(s.depts.length, dept ? Math.max(lo, dept * LOT - 150) : lo, 1);
    const a = this.actors.at(-1)!;
    a.look = VISITORS[id].look; a.visitor = id; a.speed = 34; this.send(a, dept, VISITOR_X, 'visitor', patience(s));
    this.lastVisitor = id; this.invited = null; this.visitorIn = VISITOR_EVERY * between(.7, 1.3);
  }

  private bringBrowsers(dt: number, s: State) {
    s.depts.forEach((_, i) => {
      const stocked = inStock(s, i).length > 0, here = this.actors.filter(a => a.dept == i && a.mode != 'out');
      // a few still stop when the shelves are empty, and leave to say so
      if (here.filter(a => a.kind == 'browse').length >= (stocked ? BROWSERS : 1) || Math.random() >= dt * (stocked ? .9 : .12)) return;
      const room = (x: number) => Math.min(99, ...here.map(a => Math.abs(a.to - i * LOT - x)));
      const free = BROWSE_X.filter(x => room(x) > 9), x = free[Math.floor(Math.random() * free.length)];
      if (x == null) return;
      const at = x + between(-1, 1), a = this.passing(i * LOT + at, 110);
      if (a) this.send(a, i, at, 'browse', between(...BROWSE));
    });
  }

  /** paused: a panel is open, so nobody new asks and nobody runs out of patience. */
  update(dt: number, s: State, paused: boolean) {
    const shops = s.depts.length, [lo, hi] = ends(shops);
    if (this.actors.filter(a => a.mode == 'walk').length < strollers(shops, fameLevel(s.fame)) && Math.random() < dt * (.5 + shops * .3)) {
      const known = regulars(s).filter(id => !this.actors.some(a => a.regular == id));
      this.stroll(shops, undefined, undefined, known.length && Math.random() < REGULAR ? known[Math.floor(Math.random() * known.length)] : null);
    }
    if (!paused) { this.fillSpots(dt, s); this.bringVisitor(dt, s); }
    this.bringAsker(s);
    this.bringBrowsers(dt, s);
    for (const a of this.actors) {
      a.step += dt * a.speed * .27;
      if (a.mode == 'look') { const empty = !inStock(s, a.dept).length; if ((a.wait += dt) > (empty ? Math.min(a.limit, STARE) : a.limit)) this.leave(a, empty); }
      else if (a.mode == 'ask') { if (!paused && (a.wait += dt) > a.limit) this.leave(a, true); }
      else {
        a.x += a.dir * a.speed * dt;
        if (a.mode == 'in' && (a.to - a.x) * a.dir <= 0) { a.x = a.to; a.mode = a.kind == 'browse' ? 'look' : 'ask'; }
      }
    }
    this.actors = this.actors.filter(a => a.x >= lo && a.x <= hi);
  }

  /** The simulation sold something: whoever is at that shop carries it out. Null if nobody is around to see it. */
  sold(s: State, dept: number, shelf: number): Actor | null {
    const id = deptDef(s.depts[dept]!).products[shelf]!.id;
    const here = this.actors.filter(a => a.kind == 'browse' && (!a.regular || MEMBERS[a.regular]!.plays == id) && !a.bought && !a.grumpy && a.x > dept * LOT + 12 && a.x < dept * LOT + 158);
    const a = here.find(a => a.mode == 'look') ?? here.find(a => a.mode == 'in') ?? here.find(a => a.mode == 'walk');
    if (!a) return null;
    a.bought = id; a.grade = s.depts[dept]!.shelves[shelf]!.grade; a.mode = 'out';
    return a;
  }
  /** Helped, or given the wrong thing. */
  done(a: Actor, bought: string | null, grade = 0, grumpy = false) { a.bought = bought; a.grade = grade; this.leave(a, grumpy); }
}
