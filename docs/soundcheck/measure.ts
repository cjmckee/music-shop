// Lets three simulated players fill a board, one pass at a time. `npx vite-node docs/soundcheck/measure.ts [seeds] [first seed]`
import { joins, KINDS, LADDER, passesAt, starsFor, work, type Box, type Cell, type Person } from './rules.ts';

const STAGES = LADDER.map(v => [v.name, v.passes, v.rows, v.cols, v] as const);
const START = 50; // high enough that no row can go below 0, and taken off again
const CAST: Person[] = ([['dot', 'strings', 0, 2, 0], ['moe', 'percussion', 1, 1, 1], ['gus', 'brass', 2, 3, 0], ['wim', 'woodwind', 2, 4, 1], ['cosima', 'keys', 2, 5, 1], ['vee', 'electronic', 1, 1, 0]] as const).map(([id, shop, tier, charm, g]) => ({ id, shop, tier, charm, genre: !!g, start: START }));
const levelAt = (passes: number) => { let l = 6; while (passesAt(l) < passes) l++; return l; };

function run(seed: number, how: 'random' | 'quick' | 'puzzler') {
  let x = seed * 7919 + 13; const rnd = () => (x = x * 16807 % 2147483647) / 2147483647, any = (n: number) => Math.floor(rnd() * n);
  let people = CAST.slice(0, 2), cells: Cell[][] = [[null, null], [null, null]], spare: Box[] = [], n = 0, bigger = 0, choices = 0;
  const value = (c = cells) => work(people, c).total - START * people.length;
  /** Moves boxes about, also to and from the spares, for as long as it helps. */
  const climb = (tries: number, own: Cell[][], rest: Box[]) => {
    const rows = own.length, cols = own[0]!.length, slots: Cell[] = [...own.flat(), ...rest], grid = () => Array.from({ length: rows }, (_, i) => slots.slice(i * cols, (i + 1) * cols)); let now = value(grid());
    for (let t = 0; t < tries; t++) { const a = any(rows * cols), b = any(slots.length); if (a == b || !slots[a] && !slots[b]) continue; [slots[a], slots[b]] = [slots[b]!, slots[a]!]; const v = value(grid()); if (v >= now) now = v; else [slots[a], slots[b]] = [slots[b]!, slots[a]!]; }
    return { v: now, cells: grid(), spare: slots.slice(rows * cols).filter(b => b != null) };
  };
  const best = (tries: number, starts: number, own = cells, rest = spare) => { let top = climb(tries, own, rest); for (let i = 1; i < starts; i++) { const all = [...own.flat(), ...rest]; for (let j = all.length - 1; j > 0; j--) { const k = any(j + 1); [all[j], all[k]] = [all[k]!, all[j]!]; } const c = own[0]!.length, t = climb(tries, own.map((_, r) => all.slice(r * c, (r + 1) * c)), all.slice(own.length * c).filter(b => b != null)); if (t.v > top.v) top = t; } return top; };
  const offer = () => { const pool = Object.entries(KINDS).filter(([, k]) => k.from <= levelAt(n)).map(([id]) => id), out: Box[] = []; while (out.length < 3) { const k = pool[any(pool.length)]!; if (!out.some(o => o.k == k)) out.push({ k, level: 1 }); } return out; };
  const take = () => {
    const three = offer();
    if (how == 'random') { const b = three[any(3)]!, free = cells.flatMap((r, i) => r.flatMap((c, j) => c ? [] : [[i, j]])); if (free.length) { const [i, j] = free[any(free.length)]!; cells[i!]![j!] = b; } else { const same = cells.flat().find(c => c && joins(c, b)); if (same) same.level++; } return; }
    if (how == 'quick') { // the best place for one of the three right now, or on top of the same one. Nothing is moved
      let top = { v: value(), go: () => {} };
      for (const b of three) for (let i = 0; i < cells.length; i++) for (let j = 0; j < cells[0]!.length; j++) { const was = cells[i]![j]!, next = was && joins(was, b) ? { k: b.k, level: b.level + 1 } : b; cells[i]![j] = next; const v = value(); cells[i]![j] = was; if (v > top.v) top = { v, go: () => { cells[i]![j] = next; } }; }
      top.go(); return;
    }
    // tries all three, with a little moving about, and joins two when that is no loss
    const tried = three.map(b => ({ b, ...best(260, 1, cells, [...spare, b]) })).sort((a, b) => b.v - a.v), t = tried[0]!; cells = t.cells; spare = t.spare;
    const plain = (b: Box) => +(KINDS[b.k]!.says.match(/\d/)?.[0] ?? 0); choices++; if (plain(t.b) < Math.max(...three.map(plain))) bigger++;
    for (let again = true; again;) { again = false; const all = [...cells.flat(), ...spare].filter(b => b != null);
      outer: for (let i = 0; i < all.length; i++) for (let j = 0; j < i; j++) if (joins(all[i]!, all[j]!)) { const gone = (b: Cell) => b == all[i] ? null : b == all[j] ? { k: b!.k, level: b!.level + 1 } : b, c = best(260, 1, cells.map(r => r.map(gone)), spare.map(gone).filter(b => b != null)); if (c.v >= value()) { cells = c.cells; spare = c.spare; again = true; break outer; } } }
    if (spare.length > 5) { spare.sort((a, b) => a.level - b.level); spare.splice(0, 3); take(); }
  };
  return STAGES.map(([name, passes, rows, cols]) => {
    people = CAST.slice(0, rows); cells = Array.from({ length: rows }, (_, i) => Array.from({ length: cols }, (_, j) => cells[i]?.[j] ?? null));
    while (n < passes) { n++; take(); }
    if (how == 'puzzler') { const t = best(1500, 4); cells = t.cells; spare = t.spare; }
    const v = value(), all = cells.flat().filter(b => b != null), shuffled = how == 'puzzler' ? Array.from({ length: 30 }, () => { const s: Cell[] = cells.flat(); for (let j = s.length - 1; j > 0; j--) { const k = any(j + 1); [s[j], s[k]] = [s[k]!, s[j]!]; } return value(cells.map((_, r) => s.slice(r * cols, (r + 1) * cols))); }).reduce((a, b) => a + b, 0) / 30 : 0;
    const lost = how == 'puzzler' ? cells.flatMap((r, i) => r.flatMap((b, j) => { if (!b) return []; r[j] = null; const d = v - value(); r[j] = b; return [[b.k, d / b.level] as const]; })) : [];
    return { name, v, shuffled, boxes: all.length, level: all.reduce((a, b) => a + b.level, 0) / Math.max(1, all.length), lost, odd: bigger / Math.max(1, choices) };
  });
}

const seeds = Number(process.argv[2] ?? 12), first = Number(process.argv[3] ?? 1), mid = (a: number[]) => a.sort((x, y) => x - y)[a.length >> 1]!, list = Array.from({ length: seeds }, (_, i) => first + i);
const got = { random: list.map(s => run(s, 'random')), quick: list.map(s => run(s, 'quick')), puzzler: list.map(s => run(s, 'puzzler')) };
console.log(`the middle of ${seeds} runs. boxes add, and stars: none | never moves anything | arranges (lowest-highest) | same boxes, shuffled | places filled, level`);
STAGES.forEach(([name, passes, , , v], i) => { const p = got.puzzler.map(r => r[i]!), stars = (n: number) => starsFor(v, v.people + n) + '*', q = mid(got.quick.map(r => r[i]!.v)), z = mid(p.map(r => r.v)), of = (n: number) => Math.round(n / (n + v.people) * 100) + '%';
  console.log(name.padEnd(15), `${passes} passes`.padEnd(11), 'none', stars(0), `| ${q} ${stars(q)} ${of(q)} | ${z} ${stars(z)} ${of(z)} (${Math.min(...p.map(r => r.v))}-${Math.max(...p.map(r => r.v))}) 4 stars in ${p.filter(r => starsFor(v, v.people + r.v) > 3).length} | ${Math.round(mid(p.map(r => r.shuffled)))} | ${mid(p.map(r => r.boxes))} ${mid(p.map(r => r.level)).toFixed(1)}`); });
console.log('the box with the biggest number was not the best of three:', Math.round(mid(got.puzzler.map(r => r.at(-1)!.odd)) * 100) + '%');
const worth: Record<string, number[]> = {}; got.puzzler.forEach(r => r.slice(3).forEach(s => s.lost.forEach(([k, d]) => (worth[k] ??= []).push(d))));
console.log('on the board from the town hall on: share of boards, and what the board loses without it, for each level\n' + Object.keys(KINDS).map(k => { const w = worth[k] ?? []; return `${k} ${(w.length / seeds / 7).toFixed(2)}x ${(w.reduce((a, b) => a + b, 0) / Math.max(1, w.length)).toFixed(1)}`; }).join(', '));
