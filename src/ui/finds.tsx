import { boardUrl } from '../art/finds.ts';
import { deptDef } from '../sim/state.ts';
import { FINDS, FOUND, RARITIES, RARITY, TABLES, type Find, type Rarity } from '../content/finds.ts';
import { DEPARTMENTS } from '../content/departments.ts';
import { game } from '../game.ts';
import { memberSound } from '../sim/band.ts';
import { canPlace, clue, inTown, inWindow, leftOn, playerOf, whereIs } from '../sim/finds.ts';
import { open, show, state, toast, type Sheet } from '../store.ts';
import { Portrait } from './band.tsx';
import { Act, Pic, Step, Title } from './bits.tsx';
import { money } from './format.ts';

const Tag = ({ rarity }: { rarity: Rarity }) => <span class="rarity" style={{ '--of': RARITY[rarity].color }}>{RARITY[rarity].name}</span>;

export function MarketSheet() {
  const t = inTown(state); if (!t) return null;
  const { paid } = state.finds;
  return <><Title>Flea market</Title><div class="row"><Pic id={t.id} /><div><h3>{t.name}</h3><Tag rarity={t.rarity} /></div>
    <Act kind="gold" cost={paid ? undefined : money(t.price)} disabled={!leftOn(state, t).length || (!paid && state.cash < t.price)} onClick={() => game.dig()}>Dig</Act></div></>;
}

const FAR = ['', 'Polished', 'A little dusty', 'Very dusty'];
/** Lift things until the treasure turns up. How clean the table is tells how close it is. */
export function DigSheet({ sheet: { table, dig, junk, found } }: { sheet: Sheet & { kind: 'dig' } }) {
  return <><Title>{table.name}</Title><div class="junk">{junk.map((id, i) => {
    const lifted = dig.open.includes(i), near = clue(dig, i), hit = lifted && !near;
    return <button key={i} class={hit ? 'hit' : ''} data-cell={i} disabled={lifted || !!found} style={lifted && !hit ? { backgroundImage: `url(${boardUrl(near)})` } : {}} aria-label={hit ? found?.name : lifted ? FAR[near] : `Lift, row ${Math.floor(i / 5) + 1}, ${i % 5 + 1}`} onClick={() => game.lift(i)}>
      {hit && found ? <Pic id={found.product} grade={FOUND} /> : !lifted && <Pic id={id} />}{lifted && !hit && <span class="lift"><Pic id={id} /></span>}</button>;
  })}</div></>;
}

/** One find: its picture and story, and the two places it can be. */
export function FindSheet({ find: f, fresh = false }: { find: Find; fresh?: boolean }) {
  const r = RARITY[f.rarity], at = whereIs(state, f.product), who = playerOf(f.product), m = state.band?.members.find(m => m.id == who.id), dept = DEPARTMENTS.findIndex(d => d.products.some(p => p.id == f.product)), other = inWindow(state, dept), sound = m && memberSound({ ...m, product: f.product, grade: FOUND });
  return <>{fresh ? <h2 id="sheet-title">Found it!</h2> : <Title>In the Book</Title>}
    <div class={'prize ' + f.rarity}><Pic id={f.product} grade={FOUND} size={fresh ? 120 : 96} /><h3>{f.name}</h3><Tag rarity={f.rarity} /></div><div class="say small">{f.line}</div>
    <div class="homes">{m && <button class={'pick' + (at == 'band' ? ' now' : '')} data-place="band" aria-pressed={at == 'band'} disabled={at != 'band' && !canPlace(state, f.product, 'band')} onClick={() => game.place(f, 'band')}><Portrait id={who.id} size={56} product={f.product} grade={FOUND} /><b>{who.name}</b><Step now={`Sound ${at == 'band' ? sound : memberSound(m)}`} next={at == 'band' ? null : sound} /></button>}
      <button class={'pick' + (at == 'window' ? ' now' : '')} data-place="window" aria-pressed={at == 'window'} disabled={at != 'window' && !canPlace(state, f.product, 'window')} onClick={() => game.place(f, 'window')}><span class="glass"><Pic id={f.product} grade={FOUND} /></span><b>{deptDef(state.depts[dept]!).name} window</b><Step now={`Sales +${at != 'window' && other ? RARITY[other.rarity].window : r.window}%`} next={at != 'window' && other ? `+${r.window}%` : null} /></button></div>
    {fresh && <button class="btn wide" onClick={() => { open(null); show('book'); }}>Into the Book</button>}</>;
}

/** Every find there is. The ones nobody has found yet are shadows. */
export function BookPanel() {
  const { owned } = state.finds;
  return <section class="book" aria-label="The Book"><div class="top"><h2>The Book</h2><span>{owned.length} / {FINDS.length}</span></div>{RARITIES.map(r => { const all = FINDS.filter(f => f.rarity == r);
    return <div class="shelf" key={r} data-rarity={r} style={{ '--of': RARITY[r].color }}><div class="top"><h3>{RARITY[r].name}</h3><span>{all.filter(f => owned.includes(f.product)).length} / {all.length}</span></div><div>{all.map(f => {
      const at = whereIs(state, f.product);
      return owned.includes(f.product) ? <button key={f.product} data-find={f.product} aria-label={f.name + (at == 'band' ? `, with ${playerOf(f.product).name}` : at == 'window' ? ', in a window' : '')} onClick={() => open({ kind: 'find', find: f })}><Pic id={f.product} grade={FOUND} />{at && <i><Pic id={at == 'band' ? 'note' : 'window'} size={16} /></i>}</button>
        : <button key={f.product} aria-label="Not found yet" onClick={() => toast(`Not found yet. Look through the ${TABLES.find(t => t.rarity == r)!.name}.`)}><Pic id={f.product} locked /></button>;
    })}</div></div>; })}</section>;
}
