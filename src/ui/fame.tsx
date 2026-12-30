import { crowdUrl } from '../art/sprites.ts';
import { FIRST_SPOTS, SPOTS_FOR_SALE } from '../content/band.ts';
import { DEPARTMENTS } from '../content/departments.ts';
import { BAND_LEVEL, FAME_CROWD, FAME_LEVELS, FAME_SPEED } from '../content/fame.ts';
import { fameLevel } from '../sim/state.ts';
import { state } from '../store.ts';
import { Pic, Title, Words } from './bits.tsx';
import { big } from './format.ts';

const ROWS = 4;
/** What a higher level opens, soonest first. As on the street, only the next shop has a name, and nobody knows about the band yet. */
function opensLater(level: number) {
  const b = state.band, shops = DEPARTMENTS.slice(state.depts.length).map((d, i) => ({ level: d.level, pic: d.products[0]!.id, name: i ? 'Another shop' : d.name, known: !i }));
  const garage = b ? SPOTS_FOR_SALE.slice(b.spots - FIRST_SPOTS).map(x => ({ level: x.level, pic: 'crate', name: 'A stage spot', known: true })) : [{ level: BAND_LEVEL, pic: 'note', name: 'Something in the garage', known: true }];
  return [...shops, ...garage].filter(x => x.level > level).sort((x, y) => x.level - y.level).slice(0, ROWS);
}
export function FameSheet() {
  const level = fameLevel(state.fame), from = FAME_LEVELS[level - 1]!, to = FAME_LEVELS[level], later = opensLater(level);
  return <><Title>Fame level {level}</Title>{to && <span class="meter renown"><span><i style={{ width: (state.fame - from) / (to - from) * 100 + '%' }} /></span><b>{big(Math.floor(state.fame))} of {big(to)}</b></span>}
    <h3>Every level</h3><div class="two"><div class="row perk"><Pic id="coin" size={36} /><h3>Sales</h3><b>+{Math.round(FAME_SPEED * 100)}%</b></div><div class="row perk"><img class="px" src={crowdUrl()} width={30} height={30} alt="" /><h3>Customers</h3><b>+{Math.round(FAME_CROWD * 100)}%</b></div>{state.band && <div class="row perk"><Pic id="pass" size={36} /><h3>Backstage pass</h3><b>+1</b></div>}</div>
    {later.length > 0 && <><h3>Opens later</h3><div class="ladder">{later.map(x => <div class="row opens" key={x.level + x.name}><Pic id={x.pic} size={40} locked={!x.known} /><h3><Words t={x.name} /></h3><b aria-label={`Fame level ${x.level}`} role="img">{x.level}</b></div>)}</div></>}</>;
}
