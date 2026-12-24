import { randomLook, type Look } from '../art/people.ts';
import { FIRST_REQUESTS, inStock, MAX_WAITING, PATIENCE, REQUEST_EVERY, type Request } from '../sim/requests.ts';
import { deptDef, fameLevel, type State } from '../sim/state.ts';

/** Someone on the pavement. x is measured from the left edge of their department's lot. */
export interface Actor {
  look: Look; dept: number; x: number; to: number; dir: 1 | -1;
  mode: 'in' | 'look' | 'ask' | 'out'; kind: 'browse' | 'help' | 'tune';
  wait: number; bought: string | null; grade: number; fade: number; step: number;
  /** How long this person stays before giving up. Everyone is different. */
  limit: number;
  /** Leaving without what they came for. */
  grumpy: boolean;
  /** What they want, once asked. Kept so closing the panel does not change it. */
  request: Request | null;
}

const LEFT = 4, RIGHT = 166, BROWSERS = 3;
/** Shortest and longest time for looking around, and for staring at empty shelves. */
const BROWSE = [6, 20] as const, STARE = 5;
const between = ([lo, hi]: readonly [number, number]) => lo + Math.random() * (hi - lo);

/** Customers illustrate the sales made by the simulation. Only the ones who ask for help do anything themselves. */
export class Crowd {
  actors: Actor[] = [];
  private askIn: number; private asked = 0; private lastDept = -1;
  constructor(newPlayer: boolean) { this.askIn = newPlayer ? FIRST_REQUESTS[0]! : 4; if (!newPlayer) this.asked = FIRST_REQUESTS.length; }

  private add(dept: number, kind: Actor['kind'], to: number, extra: Partial<Actor> = {}) {
    const fromLeft = Math.random() < .5;
    const a: Actor = { look: randomLook(), dept, x: fromLeft ? LEFT : RIGHT, to, dir: fromLeft ? 1 : -1, mode: 'in', kind, wait: 0, bought: null, grade: 0, fade: 0, step: Math.random() * 9, grumpy: false, request: null, limit: between(kind == 'browse' ? BROWSE : PATIENCE), ...extra };
    this.actors.push(a); return a;
  }
  private leave(a: Actor, grumpy = false) { a.mode = 'out'; a.grumpy = grumpy; a.dir = Math.random() < .5 ? 1 : -1; }

  /** paused: a panel is open, so nobody new asks and nobody runs out of patience. Nobody can stay for good otherwise. */
  update(dt: number, s: State, paused: boolean) {
    const waiting = this.actors.filter(a => a.kind != 'browse' && a.mode != 'out').length;
    // the next customer keeps coming while the spots are full, and steps in as soon as one is free
    if (!paused && (this.askIn -= dt) <= 0 && waiting < MAX_WAITING) {
      this.asked++; this.askIn = FIRST_REQUESTS[this.asked] ?? REQUEST_EVERY * (.6 + Math.random() * .8);
      const wantsTuning = fameLevel(s.fame) > 1 && this.asked > FIRST_REQUESTS.length && !this.actors.some(a => a.kind == 'tune') && Math.random() < .2;
      const stocked = s.depts.map((_, i) => i).filter(i => inStock(s, i).length), options = stocked.length > 1 ? stocked.filter(i => i != this.lastDept) : stocked;
      const dept = wantsTuning ? 0 : options[Math.floor(Math.random() * options.length)];
      if (dept != null) { this.lastDept = dept; const taken = this.actors.filter(a => a.dept == dept && a.kind != 'browse').map(a => a.to); this.add(dept, wantsTuning ? 'tune' : 'help', [82, 49, 126].find(x => !taken.some(t => Math.abs(t - x) < 20)) ?? 82); }
    }
    s.depts.forEach((_, i) => {
      const stocked = inStock(s, i).length > 0;
      // a few still wander in when the shelves are empty, and leave to say so
      if (this.actors.filter(a => a.dept == i && a.kind == 'browse' && a.mode != 'out').length >= (stocked ? BROWSERS : 1) || Math.random() >= dt * (stocked ? .7 : .12)) return;
      // keep clear of whoever is asking for help, and of each other, but squeeze in when it is busy
      const taken = this.actors.filter(a => a.dept == i && a.mode != 'out').map(a => a.to);
      const room = (x: number) => Math.min(99, ...taken.map(t => Math.abs(t - x)));
      const x = Array.from({ length: 6 }, () => 16 + Math.random() * 130).sort((a, b) => room(b) - room(a))[0]!;
      if (room(x) > 9) this.add(i, 'browse', x);
    });
    for (const a of this.actors) {
      a.step += dt * 7; a.fade = Math.min(1, a.fade + dt * 4);
      if (a.mode == 'in') { a.x += a.dir * dt * 26; if ((a.to - a.x) * a.dir <= 0) { a.mode = a.kind == 'browse' ? 'look' : 'ask'; a.wait = 0; if (a.kind != 'browse') a.dir = 1; } }
      else if (a.mode == 'look') { const empty = !inStock(s, a.dept).length; if ((a.wait += dt) > (empty ? Math.min(a.limit, STARE) : a.limit)) this.leave(a, empty); }
      else if (a.mode == 'ask') { if (!paused && (a.wait += dt) > a.limit) this.leave(a, true); }
      else if (a.mode == 'out') a.x += a.dir * dt * 30;
    }
    this.actors = this.actors.filter(a => a.x >= LEFT - 1 && a.x <= RIGHT + 1);
  }

  /** The simulation sold something: let someone carry it out. Returns where it happened. */
  sold(s: State, dept: number, shelf: number): Actor {
    // whoever has looked longest, else someone just arriving, and only then a new face at the shelf
    const here = this.actors.filter(a => a.dept == dept && a.kind == 'browse' && a.mode != 'out' && a.x > 12 && a.x < 158);
    const a = here.find(a => a.mode == 'look') ?? here[0] ?? this.add(dept, 'browse', 0, { x: 32 + shelf * 33, fade: .2 });
    a.bought = deptDef(s.depts[dept]!).products[shelf]!.id; a.grade = s.depts[dept]!.shelves[shelf]!.grade; this.leave(a); return a;
  }
  /** Helped, or given the wrong thing. */
  done(a: Actor, bought: string | null, grade = 0, grumpy = false) { a.bought = bought; a.grade = grade; this.leave(a, grumpy); }
}
