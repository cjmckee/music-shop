import { CAST, MEMBERS } from '../content/band.ts';
import type { BandMember, State } from './state.ts';

// Every shop comes with one musician. This file knows nothing about the rest of the band, so opening a shop can use it.

export const arrive = (id: string, stage: boolean): BandMember => ({ id, skill: MEMBERS[id]!.skill, practice: 0, product: MEMBERS[id]!.plays, grade: 0, stage });

/** Whoever belongs to an open shop joins the band. They take a free stage spot, or the sofa. Nobody walks on while they are away. */
export function welcome(s: State): void {
  const b = s.band; if (!b) return;
  for (const { id } of CAST.slice(0, s.depts.length)) if (!b.members.some(m => m.id == id)) b.members.push(arrive(id, !b.show && !b.tour && b.members.filter(m => m.stage).length < b.spots));
}
