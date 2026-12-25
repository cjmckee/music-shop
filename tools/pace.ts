import { showsBy, typical, BOTS } from './bots.ts';
import { DEPARTMENTS } from '../src/content/departments.ts';
// One player as a compact line per shop: when the level was reached, and when it opened. `vite-node tools/pace.ts 0`
const i = Number(process.argv[2] ?? 0), m = typical(BOTS[i]!, 1500, Number(process.argv[3] ?? 3)), at = (k: string) => m[k] ? Math.round(m[k].played) : '-';
console.log(`${BOTS[i]!.name}\n  ` + DEPARTMENTS.slice(1).map(d => `${d.name} ${at(d.name + ' level')}/${at(d.name)}(L${m[d.name]?.level})`).join('  ') + `\n  all ${at('Shops complete')}(L${m['Shops complete']?.level})  ` + ['Backyard party', 'Coffee shop', 'Corner bar', 'Music club', 'Town hall', 'County fair', 'Concert hall'].map(v => `${v} ${at(v)}`).join('  ') + `  longest wait ${at('Longest wait')}  restock taps a minute ${m['Restock taps']!.played.toFixed(1)}`);
const shows = Object.values(showsBy).reduce((n, x) => n + x, 0); console.log('  ' + Object.entries(showsBy).sort((a, b) => b[1] - a[1]).map(([name, n]) => `${name} ${Math.round(n / shows * 100)}%`).join(', '));
