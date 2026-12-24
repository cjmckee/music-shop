import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { sfx, tone, wake } from '../audio/sound.ts';
import { HELP_FAME } from '../content/fame.ts';
import { PRODUCTS } from '../content/departments.ts';
import { AWAY, HAPPY, NOT_FOR_SALE, TUNE_ASK, TUNE_BAD, TUNE_GOOD, WRONG } from '../content/text.ts';
import { GRADES } from '../content/grades.ts';
import { BOOST_SECONDS, COFFEE_FAME, VISITORS, type VisitorId } from '../content/visitors.ts';
import { MAX_UPGRADE, UPGRADES, type UpgradeId } from '../content/upgrades.ts';
import { game } from '../game.ts';
import type { Actor } from '../scene/crowd.ts';
import { nextDepartment } from '../sim/actions.ts';
import type { Offer } from '../sim/visitors.ts';
import type { AwayReport } from '../sim/advance.ts';
import { gradeOfProduct, type Request } from '../sim/requests.ts';
import { deliveryTime, gradeCost, orderSize, quote, unitCost, unitPrice, upgradeCost } from '../sim/rules.ts';
import { fromCode, toCode } from '../sim/save.ts';
import { deptDef, newGame } from '../sim/state.ts';
import { open, saveSettings, state, toast, ui } from '../store.ts';
import { Face, Pic, Title } from './bits.tsx';
import { duration, money } from './format.ts';

const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)]!;

export function DeptSheet({ dept }: { dept: number }) {
  const d = state.depts[dept]!, def = deptDef(d), [tab, setTab] = useState<'stock' | 'upgrades'>('stock');
  return <>
    <Title>{def.name}</Title>
    <div class="tabs" role="tablist">{(['stock', 'upgrades'] as const).map(t => <button key={t} role="tab" aria-selected={t == tab} onClick={() => { sfx.tap(); setTab(t); }}>{t == 'stock' ? 'Stock' : 'Upgrades'}</button>)}</div>
    {tab == 'stock' ? <Stock dept={dept} /> : <Upgrades dept={dept} />}
  </>;
}

function Stock({ dept }: { dept: number }) {
  const d = state.depts[dept]!, def = deptDef(d);
  return <>
    {def.products.map((p, i) => {
      const sh = d.shelves[i]!;
      if (!sh.open) {
        const ready = d.shelves[i - 1]!.open;
        return <div class="row" key={p.id}><Pic id={p.id} size={56} locked /><div><h3>{p.name}</h3><small>{ready ? p.blurb : `Unlock the ${def.products[i - 1]!.name.toLowerCase()} first`}</small></div>
          <button class="btn gold" disabled={!ready || state.cash < p.unlock} onClick={() => game.unlock(dept, i)}>Unlock<small>{money(p.unlock)}</small></button></div>;
      }
      const q = quote(state, d, p), coming = d.order?.shelf == i, short = q.cost > state.cash;
      return <div class="row" key={p.id}><Pic id={p.id} grade={sh.grade} size={56} /><div><h3>{p.name}</h3><small>{sh.stock} left, {money(unitPrice(p, sh.grade))} each</small><span class="meter"><i style={{ width: Math.min(100, sh.stock / q.units * 100) + '%' }} /></span></div>
        {sh.crate ? <button class="btn gold" onClick={() => game.unpack(dept, i)}>Unpack<small>{sh.crate} waiting</small></button>
          : coming ? <button class="btn" disabled>On its way<small>{duration(d.order!.left)}</small></button>
            : d.order ? <button class="btn" disabled>Van is busy<small>{duration(d.order.left)}</small></button>
              : q.free ? <button class="btn" onClick={() => game.order(dept, i)}>Beg for {q.units}<small>Free, {duration(deliveryTime(d, p))}</small></button>
                : <button class="btn" disabled={short} onClick={() => game.order(dept, i)}>Order {q.units}<small>{short ? `Needs ${money(q.cost)}` : `${money(q.cost)}, ${duration(deliveryTime(d, p))}`}</small></button>}
      </div>;
    })}
  </>;
}

const Pips = ({ level, of }: { level: number; of: number }) => <span class="pips" role="img" aria-label={`Level ${level} of ${of}`}>{Array.from({ length: of }, (_, n) => <u key={n} class={n < level ? 'on' : ''} />)}</span>;

function Upgrades({ dept }: { dept: number }) {
  const d = state.depts[dept]!, def = deptDef(d);
  return <>
    <h3>Quality</h3>
    {def.products.map((p, i) => {
      const { open, grade } = d.shelves[i]!, cost = gradeCost(d, i), next = GRADES[grade + 1];
      if (!open) return null;
      return <div class="row" key={p.id}><Pic id={p.id} grade={grade} size={56} /><div><h3>{p.name}</h3><small>{next ? <>Next: {next.name}<br />Sells for {money(unitPrice(p, grade + 1))}<br />Restock for {money(orderSize(d, p) * unitCost(p, grade + 1))}</> : <>{GRADES[grade]!.name}<br />Sells for {money(unitPrice(p, grade))}</>}</small><Pips level={grade} of={3} /></div>
        {cost == null || !next ? <button class="btn" disabled>Maxed</button> : <button class="btn gold" disabled={state.cash < cost} aria-label={`Make ${p.name} ${next.name}, ${money(cost)}`} onClick={() => game.improve(dept, i)}>Improve<small>{money(cost)}</small></button>}</div>;
    })}
    <h3>The shop</h3>
    {UPGRADES.map(u => {
      const level = d.upgrades[u.id], cost = upgradeCost(d, u.id);
      return <div class="row" key={u.id}><Pic id={u.id} size={48} /><div><h3>{u.name}</h3><small>{level ? u.effect(level) : u.blurb}</small><Pips level={level} of={MAX_UPGRADE} /></div>
        {cost == null ? <button class="btn" disabled>Maxed</button> : <button class="btn gold" disabled={state.cash < cost} aria-label={`Upgrade: ${u.name}, ${money(cost)}`} onClick={() => game.upgrade(dept, u.id as UpgradeId)}>Upgrade<small>{money(cost)}</small></button>}</div>;
    })}
  </>;
}

export function BuildSheet() {
  const d = nextDepartment(state);
  if (!d) return null;
  return <><Title>Build: {d.name}</Title><div class="picks">{d.products.map(p => <div class="pick still" key={p.id} style={{ background: d.colors.wall }}><Pic id={p.id} size={60} />{p.name}</div>)}</div>
    <p>A new shop next door, with its own crowd and its own delivery van.</p>
    <button class="btn wide" disabled={state.cash < d.cost} onClick={() => game.build()}>Build it<small>{money(d.cost)}{state.cash < d.cost ? `, ${money(d.cost - state.cash)} to go` : ''}</small></button></>;
}

export function RequestSheet({ actor, request }: { actor: Actor; request: Request }) {
  const [picked, setPicked] = useState<string | null>(null), [paid, setPaid] = useState(0), right = picked == request.wanted && paid > 0;
  const reply = useMemo(() => right ? pick(HAPPY) : NOT_FOR_SALE.find(j => j.id == picked)?.reply ?? (picked == request.wanted ? 'Someone just bought the last one. I saw it happen.' : pick(WRONG)), [picked, right]);
  const next = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (picked) next.current?.focus(); }, [picked]);
  return <>
    <h2 class="hidden" id="sheet-title">Help a customer</h2>
    <div class="ask"><Face look={actor.look} /><div class="say">{request.clue}</div></div>
    <div class="picks">{request.choices.map(id => {
      const joke = NOT_FOR_SALE.find(j => j.id == id), mood = !picked ? '' : id == picked ? right ? 'good' : 'bad' : id == request.wanted ? 'was' : 'off';
      return <button key={id} data-item={id} class={'pick ' + mood} disabled={!!picked} onClick={() => { setPaid(game.answer(actor, request, id)); setPicked(id); }}><Pic id={id} grade={gradeOfProduct(state, id)} size={72} />{joke?.name ?? PRODUCTS[id]!.name}<small>{joke ? 'Not for sale' : money(unitPrice(PRODUCTS[id]!, gradeOfProduct(state, id)))}</small></button>;
    })}</div>
    {picked && <div class="ask end" role="status"><div><div class={right ? 'pay' : 'pay no'}>{right ? <>+{money(paid)} <em>+{HELP_FAME} fame</em></> : 'No sale'}</div>{reply}{right && <small>Includes 20% extra for your help</small>}</div><button ref={next} class="btn" onClick={() => open(null)}>{right ? 'Next!' : 'Oh well'}</button></div>}
  </>;
}

export function TuneSheet({ actor }: { actor: Actor }) {
  const needle = useRef<HTMLElement>(null), at = useRef(4), [result, setResult] = useState<{ good: boolean; tip: number } | null>(null), ask = useMemo(() => pick(TUNE_ASK), []), reply = useMemo(() => pick(result?.good ? TUNE_GOOD : TUNE_BAD), [result]);
  useEffect(() => {
    if (result) return; let id = 0; const t0 = performance.now();
    const f = () => { at.current = 50 - 46 * Math.cos((performance.now() - t0) / 620); if (needle.current) needle.current.style.left = at.current + '%'; id = requestAnimationFrame(f); }; f(); return () => cancelAnimationFrame(id);
  }, [result]);
  const stop = () => { const off = at.current - 50, good = Math.abs(off) < 7; tone(69 + off / 12, .6, 'triangle', .15); setTimeout(good ? sfx.good : sfx.bad, 450); setResult({ good, tip: game.tune(actor, good) }); };
  return <><Title>Tune it up</Title><div class="ask"><Face look={actor.look} /><div class="say">{ask}</div></div><div class="gauge"><i ref={needle} /></div>
    {result ? <div class="ask end" role="status"><div><div class="pay">+{money(result.tip)} tip {result.good && <em>+{HELP_FAME} fame</em>}</div>{reply}</div><button class="btn" onClick={() => open(null)}>Done</button></div> : <button class="btn wide" onClick={stop}>Stop in the green</button>}</>;
}

export function VisitorSheet({ actor, id, offer }: { actor: Actor; id: VisitorId; offer: Offer | null }) {
  const v = VISITORS[id], [result, setResult] = useState<string | null>(null), line = useMemo(() => pick(v.lines), []), thanks = useMemo(() => pick(v.thanks), []);
  const orders = state.depts.flatMap((d, dept) => d.order && d.order.left > 0 ? [{ dept, order: d.order, p: deptDef(d).products[d.order.shelf]! }] : []);
  const shelf = offer && state.depts[offer.dept]!.shelves[offer.shelf]!, product = offer && deptDef(state.depts[offer.dept]!).products[offer.shelf]!;
  const act = () => {
    if (id == 'roadie' && orders.length) return orders.map(o => <button key={o.dept} class="btn gold wide" onClick={() => { game.rush(actor, o.dept); setResult(`${o.order.units} x ${o.p.name} delivered`); }}>Fetch the {o.p.name.toLowerCase()} order<small>{duration(o.order.left)} away</small></button>);
    if (id == 'teacher' && offer && shelf && product && shelf.stock) return <button class="btn gold wide" onClick={() => { const n = shelf.stock; setResult(`+${money(game.sellAll(actor, offer))} for ${n}`); }}>Sell all {shelf.stock}: {product.name}<small>{money(shelf.stock * unitPrice(product, shelf.grade))}</small></button>;
    if (id == 'critic') return <button class="btn gold wide" onClick={() => { game.rave(actor); setResult(`Sales x2 for ${duration(BOOST_SECONDS)}`); }}>Give them the tour<small>Everything sells twice as fast for {duration(BOOST_SECONDS)}</small></button>;
    return <button class="btn wide" onClick={() => { game.coffee(actor); setResult(`+${COFFEE_FAME} fame`); }}>Nothing to do. Offer a coffee<small>+{COFFEE_FAME} fame</small></button>;
  };
  return <><Title>{v.name}</Title><div class="ask"><Face look={v.look} /><div class="say">{result ? thanks : line}</div></div>
    {result ? <div class="ask end" role="status"><div class="pay">{result}</div><button class="btn" onClick={() => open(null)}>Lovely</button></div> : act()}</>;
}

export const EmptySheet = ({ actor }: { actor: Actor }) => <><Title>Awkward</Title><div class="ask"><Face look={actor.look} /><div class="say">Your shelves are empty. Is this an art gallery?</div></div><button class="btn wide" onClick={() => open({ kind: 'dept', dept: actor.dept })}>Order something</button></>;

export function AwaySheet({ report: r }: { report: AwayReport }) {
  const line = useMemo(() => pick(AWAY), []);
  return <><Title>While you were away</Title><div class="ask"><Pic id="coin" size={72} /><div class="say">{duration(r.seconds)} passed. {r.units ? `${r.units} instrument${r.units > 1 ? 's' : ''} found a new home.` : 'The shelves were empty, so nothing sold.'}{r.cash > 0 && <div class="pay">+{money(r.cash)}</div>}</div></div>
    <p>{r.crates ? `${r.crates} crate${r.crates > 1 ? 's are' : ' is'} waiting to be unpacked. ` : ''}{line}{r.capped ? ' The shop closes itself after 4 hours without you.' : ''}</p><button class="btn wide" onClick={() => open(null)}>Open the shop</button></>;
}

export function SettingsSheet() {
  const [code, setCode] = useState(''), [mine, setMine] = useState(''), [sure, setSure] = useState<'load' | 'reset' | null>(null), box = useRef<HTMLTextAreaElement>(null);
  const copy = async () => { const c = toCode(state); setMine(c); try { await navigator.clipboard.writeText(c); toast('Save code copied.'); } catch { setTimeout(() => box.current?.select()); toast('Select the code and copy it.'); } };
  const loaded = code.trim() ? fromCode(code) : null;
  return <><Title>Settings</Title>
    <button class="btn alt wide" aria-pressed={ui.sound} onClick={() => { ui.sound = !ui.sound; saveSettings(); wake(); sfx.coin(); open(ui.sheet); }}>Sound is {ui.sound ? 'on' : 'off'}</button>
    {!ui.saving && <p class="warn">This browser is not letting the game save. Copy a save code before you leave.</p>}
    <h3>Move your shop</h3><p>Your shop is saved in this browser. To play on another device, copy a code here and paste it there.</p>
    <button class="btn wide" onClick={copy}>Copy save code</button>{mine && <textarea ref={box} readOnly rows={3} value={mine} aria-label="Your save code" />}
    <textarea id="code" rows={3} value={code} placeholder="Paste a save code" aria-label="Paste a save code" onInput={e => { setCode(e.currentTarget.value); setSure(null); }} />
    {code.trim() && (loaded ? sure == 'load' ? <button class="btn hot wide" onClick={() => { game.replace(loaded); toast('Welcome back!'); }}>Yes, replace this shop</button> : <button class="btn gold wide" onClick={() => setSure('load')}>Load shop with {money(loaded.cash)}</button> : <p class="warn">That code is not complete. Copy the whole thing and try again.</p>)}
    {import.meta.env.VITE_PLAYTEST && <><h3>Playtest</h3><p>Runs the clock faster so you can try later parts. This will not be in the real release.</p><div class="picks">{[1, 10, 60].map(n => <button key={n} class={'btn ' + (ui.speed == n ? 'gold' : 'alt')} aria-pressed={ui.speed == n} onClick={() => { ui.speed = n; open(ui.sheet); }}>{n}x</button>)}</div>
      <p>Bring a special visitor now:</p><div class="picks">{(Object.keys(VISITORS) as VisitorId[]).map(id => <button key={id} class="btn alt" onClick={() => game.invite(id)}>{id[0]!.toUpperCase() + id.slice(1)}</button>)}</div></>}
    <h3>Start over</h3>{sure == 'reset' ? <button class="btn hot wide" onClick={() => { game.replace(newGame(Date.now())); toast('A fresh start. The cat remembers nothing.'); }}>Yes, delete my shop</button> : <button class="btn alt wide" onClick={() => setSure('reset')}>Delete my shop</button>}
  </>;
}
