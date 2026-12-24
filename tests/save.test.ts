import { describe, expect, it } from 'vitest';
import { GOALS } from '../src/content/goals.ts';
import { openDepartment, order } from '../src/sim/actions.ts';
import { fromCode, parseSave, toCode } from '../src/sim/save.ts';
import { newGame } from '../src/sim/state.ts';

// A real save from every released version. Never edit these: add one when SAVE_VERSION goes up.
const V1 = { v: 1, cash: 742, fame: 151, depts: [{ id: 'strings', order: { shelf: 1, units: 12, total: 90, left: 31.5 }, upgrades: { van: 1, shelves: 0, window: 2 }, shelves: [{ open: true, stock: 4, crate: 0, progress: .3 }, { open: true, stock: 0, crate: 0, progress: 0 }, { open: false, stock: 0, crate: 0, progress: 0 }] }], goal: { index: 5, base: { helped: 4, missed: 1, ordered: 6, unpacked: 5, sold: 61, tuned: 0, earned: 1500, seconds: 700 } }, stats: { helped: 6, missed: 1, ordered: 7, unpacked: 6, sold: 70, tuned: 0, earned: 1700, seconds: 801 }, seen: 1798000000000 };
const V2 = { ...structuredClone(V1), v: 2, depts: V1.depts.map(d => ({ ...d, shelves: d.shelves.map((s, i) => ({ ...s, grade: [2, 1, 0][i] })) })), goal: { ...V1.goal, index: 7 } };

const played = () => { const s = newGame(1000); s.cash = 5000; openDepartment(s); order(s, 1, 0); return s; };

describe('saves', () => {
  it('loads version 2 exactly', () => expect(parseSave(structuredClone(V2))).toEqual(V2));
  it('upgrades version 1: everything is kept and starts at Student quality', () => {
    expect(parseSave(structuredClone(V1))).toEqual({ ...V1, v: 2, depts: V1.depts.map(d => ({ ...d, shelves: d.shelves.map(s => ({ ...s, grade: 0 })) })) });
  });
  it('keeps version 1 players on the same goal, although one was added before it', () => {
    const at = (index: number) => GOALS[parseSave({ ...structuredClone(V1), goal: { ...V1.goal, index } })!.goal.index]?.text;
    expect([at(5), at(6), at(17)]).toEqual(['Upgrade the Strings shop', 'Sell 25 instruments', 'Buy 12 upgrades']);
    expect(at(18)).toBe('Raise 3 instruments to Pro');
  });
  it('survives being stored and read back', () => { const s = played(); expect(parseSave(JSON.parse(JSON.stringify(s)))).toEqual(s); });
  it('moves between devices as a code, even with line breaks', () => { const s = played(), c = toCode(s); expect(fromCode(c)).toEqual(s); expect(fromCode(' ' + c.replace(/(.{40})/g, '$1\n'))).toEqual(s); });
  it('refuses codes that are cut short, changed or not ours', () => { const c = toCode(played()); for (const bad of [c.slice(0, -5), c.replace(/.$/, 'x'), '', 'hello', 'MUSICSHOP.1.abc']) expect(fromCode(bad)).toBeNull(); });
  it('refuses data it cannot understand', () => { for (const bad of [null, 5, {}, [], { v: 99, depts: [{}] }, { ...V1, depts: [] }, { ...V1, depts: [{ id: 'kazoo', shelves: [] }] }]) expect(parseSave(bad)).toBeNull(); });
  it('repairs broken numbers instead of losing the save', () => { const s = parseSave({ ...structuredClone(V1), cash: NaN, fame: -5 })!; expect([s.cash, s.fame, s.depts[0]!.shelves[0]!.stock]).toEqual([0, 0, 4]); });
});
