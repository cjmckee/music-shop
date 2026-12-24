import { BOTS, play } from './bots.ts';

for (const b of BOTS) {
  console.log('\n' + b.name);
  for (const [n, m] of Object.entries(play(b, 120))) console.log(`  ${n.padEnd(18)} ${m.played.toFixed(1).padStart(6)} min played` + (m.level ? `   ${m.clock.toFixed(1).padStart(5)} h on the clock   fame level ${m.level}` : ''));
}
