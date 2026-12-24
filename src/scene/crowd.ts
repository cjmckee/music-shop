import { randomLook, type Look } from '../art/people.ts';
import { FIRST_REQUESTS, inStock, MAX_WAITING, PATIENCE, REQUEST_EVERY } from '../sim/requests.ts';
import { deptDef, fameLevel, type State } from '../sim/state.ts';

/** Someone on the pavement. x is measured from the left edge of their department's lot. */
export interface Actor {
  look: Look; dept: number; x: number; to: number; dir: 1 | -1;
  mode: 'in' | 'look' | 'ask' | 'busy' | 'out'; kind: 'browse' | 'help' | 'tune';
  wait: number; bought: string | null; grade: number; fade: number; step: number;
}

const LEFT = 4, RIGHT = 166, BROWSERS = 2;

/** Customers illustrate the sales made by the simulation. Only the ones who ask for help do anything themselves. */
export class Crowd {
  actors: Actor[] = [];
  private askIn: number; private asked = 0; private lastDept = -1;
  constructor(newPlayer: boolean) { this.askIn = newPlayer ? FIRST_REQUESTS[0]! : 4; if (!newPlayer) this.asked = FIRST_REQUESTS.length; }

  private add(dept: number, kind: Actor['kind'], to: number, extra: Partial<Actor> = {}) {
    const fromLeft = Math.random() < .5;
    const a: Actor = { look: randomLook(), dept, x: fromLeft ? LEFT : RIGHT, to, dir: fromLeft ? 1 : -1, mode: 'in', kind, wait: 0, bought: null, grade: 0, fade: 0, step: Math.random() * 9, ...extra };
    this.actors.push(a); return a;
  }
  private leave(a: Actor) { a.mode = 'out'; a.dir = Math.random() < .5 ? 1 : -1; }

  /** paused: a customer is being served, so nobody new asks and nobody runs out of patience. */
  update(dt: number, s: State, paused: boolean) {
    const waiting = this.actors.filter(a => a.kind != 'browse' && a.mode != 'out').length;
    if (!paused && waiting < MAX_WAITING && (this.askIn -= dt) <= 0) {
      this.asked++; this.askIn = FIRST_REQUESTS[this.asked] ?? REQUEST_EVERY * (.8 + Math.random() * .4);
      const wantsTuning = fameLevel(s.fame) > 1 && this.asked > FIRST_REQUESTS.length && !this.actors.some(a => a.kind == 'tune') && Math.random() < .2;
      const stocked = s.depts.map((_, i) => i).filter(i => inStock(s, i).length), options = stocked.length > 1 ? stocked.filter(i => i != this.lastDept) : stocked;
      const dept = wantsTuning ? 0 : options[Math.floor(Math.random() * options.length)];
      if (dept != null) { this.lastDept = dept; const taken = this.actors.filter(a => a.dept == dept && a.kind != 'browse').map(a => a.to); this.add(dept, wantsTuning ? 'tune' : 'help', [82, 49, 126].find(x => !taken.some(t => Math.abs(t - x) < 20)) ?? 82); }
    }
    s.depts.forEach((d, i) => { if (d.shelves.some(x => x.open && x.stock > 0) && this.actors.filter(a => a.dept == i && a.kind == 'browse' && a.mode != 'out').length < BROWSERS && Math.random() < dt * .5) {
      // keep clear of whoever is asking for help, and of each other
      const x = 16 + Math.random() * 130;
      if (!this.actors.some(a => a.dept == i && a.mode != 'out' && Math.abs(a.to - x) < 17)) this.add(i, 'browse', x);
    } });
    for (const a of this.actors) {
      a.step += dt * 7; a.fade = Math.min(1, a.fade + dt * 4);
      if (a.mode == 'in') { a.x += a.dir * dt * 26; if ((a.to - a.x) * a.dir <= 0) { a.mode = a.kind == 'browse' ? 'look' : 'ask'; a.wait = 0; if (a.kind != 'browse') a.dir = 1; } }
      else if (a.mode == 'look') { if ((a.wait += dt) > 14) this.leave(a); }
      else if (a.mode == 'ask') { if (!paused && (a.wait += dt) > PATIENCE) this.leave(a); }
      else if (a.mode == 'out') a.x += a.dir * dt * 30;
    }
    this.actors = this.actors.filter(a => a.x >= LEFT - 1 && a.x <= RIGHT + 1);
  }

  /** The simulation sold something: let someone carry it out. Returns where it happened. */
  sold(s: State, dept: number, shelf: number): Actor {
    const a = this.actors.find(a => a.dept == dept && a.mode == 'look') ?? this.add(dept, 'browse', 0, { x: 32 + shelf * 33, fade: .2 });
    a.bought = deptDef(s.depts[dept]!).products[shelf]!.id; a.grade = s.depts[dept]!.shelves[shelf]!.grade; this.leave(a); return a;
  }
  serve(a: Actor) { a.mode = 'busy'; }
  done(a: Actor, bought: string | null, grade = 0) { a.bought = bought; a.grade = grade; this.leave(a); }
  /** Closed the request without answering: they keep waiting. */
  back(a: Actor) { if (a.mode == 'busy') a.mode = 'ask'; }
}
