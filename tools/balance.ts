import { BOTS, typical } from './bots.ts';

for (const b of BOTS) {
  console.log('\n' + b.name);
  for (const [n, m] of Object.entries(typical(b, 120))) console.log(`  ${n.padEnd(18)} ${m.played.toFixed(1).padStart(6)} min played` + (m.level ? `   ${m.clock.toFixed(1).padStart(5)} h on the clock   fame level ${String(m.level).padEnd(3)} cash $${Math.round(m.cash).toLocaleString('en-US')}` : ''));
}
