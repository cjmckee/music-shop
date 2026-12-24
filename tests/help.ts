import * as actions from '../src/sim/actions.ts';
import type { State } from '../src/sim/state.ts';

/** Opens the next shop whatever the Fame Level, for tests that are about something else. */
export function openDepartment(s: State): boolean { const { fame } = s; s.fame = 1e9; const done = actions.openDepartment(s); s.fame = fame; return done; }
