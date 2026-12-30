import type { BandState } from '../src/sim/state.ts';
import * as actions from '../src/sim/actions.ts';
import type { State } from '../src/sim/state.ts';

/** Opens the next shop whatever the Fame Level, for tests that are about something else. */
export function openDepartment(s: State): boolean { const { fame } = s; s.fame = 1e9; const done = actions.openDepartment(s); s.fame = fame; return done; }

/** A board somebody has worked on: the same three boxes in every row, which take 36 passes. Without amps the last one has no place. */
export const plugIn = (b: BandState) => { b.gear.amps = 6; b.check.cells = b.check.cells.map(() => [{ k: 'plug', level: 3 }, { k: 'echo', level: 1 }, { k: 'finale', level: 1 }]); };
