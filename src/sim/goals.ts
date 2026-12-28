import { ALBUM_SONGS } from '../content/albums.ts';
import { FIRST_SPOTS } from '../content/band.ts';
import { BAND_GOALS, BOOK_GOALS, GOALS, type BandGoal, type Goal } from '../content/goals.ts';
import { VENUES } from '../content/venues.ts';
import { albums } from './band.ts';
import { upgradesOwned } from './rules.ts';
import { cardsHere } from './tours.ts';
import { deptDef, fameLevel, type State } from './state.ts';

export interface GoalView { goal: Goal; have: number; need: number; done: boolean }

export const currentGoal = (s: State) => look(s, GOALS[s.goal.index]);
export const bookGoal = (s: State) => look(s, BOOK_GOALS[s.finds.goal]);
function look(s: State, goal: Goal | undefined): GoalView | null {
  if (!goal) return null;
  const t = goal.test, view = (have: number, need: number) => ({ goal, have: Math.min(have, need), need, done: have >= need });
  switch (t.kind) {
    case 'count': return view(s.stats[t.stat] - (t.ever ? 0 : s.goal.base[t.stat]), t.n);
    case 'product': return view(s.depts.some(d => d.shelves.some((sh, i) => sh.open && deptDef(d).products[i]!.id == t.id)) ? 1 : 0, 1);
    case 'department': return view(s.depts.some(d => d.id == t.id) ? 1 : 0, 1);
    case 'upgrades': return view(upgradesOwned(s), t.n);
    case 'grade': return view(s.depts.reduce((n, d) => n + d.shelves.filter(sh => sh.open && sh.grade >= t.grade).length, 0), t.n);
    case 'quality': return view(s.depts.some(d => d.shelves.some((sh, i) => sh.open && deptDef(d).products[i]!.id == t.id && sh.grade >= t.grade)) ? 1 : 0, 1);
    case 'repairs': return view(s.depts.filter(d => d.fixed > 0).length, t.n);
    case 'staff': return view(s.depts.filter(d => d.staff != null).length, t.n);
    case 'vans': return view(s.depts.filter(d => d.vans > 1).length, t.n);
    case 'kiosk': return view(Object.values(s.kiosk).some(n => n > 0) ? 1 : 0, 1);
    case 'finds': return view(s.finds.owned.length, t.n);
    case 'onShow': return view(s.finds.windows.length, 1);
    case 'fame': return view(fameLevel(s.fame), t.level);
  }
}

export function claimGoal(s: State): Goal | null {
  const v = currentGoal(s);
  if (!v?.done) return null;
  s.cash += v.goal.cash; s.fame += v.goal.fame; s.goal = { index: s.goal.index + 1, base: { ...s.stats } };
  return v.goal;
}

export function claimBookGoal(s: State): Goal | null {
  const v = bookGoal(s);
  if (!v?.done) return null;
  s.cash += v.goal.cash; s.fame += v.goal.fame; s.finds.goal++;
  return v.goal;
}

export function bandGoal(s: State): { goal: BandGoal; have: number; need: number; done: boolean } | null {
  const b = s.band, goal = b && BAND_GOALS[b.goal];
  if (!b || !goal) return null;
  const t = goal.test, view = (have: number, need = 1) => ({ goal, have: Math.min(have, need), need, done: have >= need });
  switch (t.kind) {
    case 'count': return view(b.stats[t.stat]);
    case 'venue': return view(b.venues > VENUES.findIndex(v => v.id == t.id) + 1 || t.id == VENUES.at(-1)!.id && b.stats.finale ? 1 : 0);
    case 'tour': return view(b.stats.tours);
    case 'cards': return view(cardsHere(b), t.n);
    case 'gear': return view(Object.values(b.gear).some(n => n > 0) ? 1 : 0);
    case 'genres': return view(b.genres.length, t.n);
    case 'hit': return view(b.stats.hits);
    case 'album': return view(b.kept.length, ALBUM_SONGS);
    case 'spot': return view(b.spots - FIRST_SPOTS);
    case 'albums': return view(albums(b).length, t.n);
    case 'members': return view(b.members.length, t.n);
  }
}

export function claimBandGoal(s: State): BandGoal | null {
  const v = bandGoal(s);
  if (!v?.done) return null;
  s.cash += v.goal.cash; s.fame += v.goal.fame; s.band!.goal++;
  return v.goal;
}
