import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import { game } from '../game.ts';
import { able, backup, look, stay, take, told, type Copy } from '../offline/backup.ts';
import { showCode } from '../offline/code.ts';
import { deptDef, type State } from '../sim/state.ts';
import { open, state, toast, type Sheet } from '../store.ts';
import { Act, Pic, Title, Words } from './bits.tsx';
import { ago, money } from './format.ts';
import { UpdateButton } from './home.tsx';

// The recovery code, and the shops it finds. See src/offline/backup.ts.

async function copy() { try { await navigator.clipboard.writeText(showCode(backup!.code)); toast('Recovery code copied.'); return true; } catch { toast('Write the code down.'); return false; } }

/** In Settings, once there is something on the server. */
export const Backup = () => able && backup?.at ? <><h3>Backup</h3>
  <div class="row code"><div><h3 id="code-here">{showCode(backup.code)}</h3><small>{ago(Date.now() - backup.at)}</small></div><Act aria-label="Copy recovery code" onClick={copy}>Copy</Act></div>
  <button class="btn alt wide" onClick={() => look(backup!.code, 'older')}>Older copies</button></> : null;

/** Asks the player to keep the code. Once they have it, never again. */
export function CodeSheet() {
  const [copied, setCopied] = useState(false), done = () => { told(); open(null); };
  return <><Title>Your shop has a backup</Title><div class="big-code">{showCode(backup!.code)}</div><p>If this phone ever loses your shop, this code brings it back.</p>
    <button class={`btn ${copied ? 'alt' : 'gold'} wide`} onClick={async () => { if (await copy()) setCopied(true); }}>Copy code</button><button class={`btn ${copied ? 'gold' : 'alt'} wide`} onClick={done}>I have it</button></>;
}

/** What tells two shops apart: the band, how many shops, the cash, and when. */
const Shop = ({ s, when, children }: { s: State; when: string; children: ComponentChildren }) => <div class="row"><Pic id={deptDef(s.depts.at(-1)!).products[0]!.id} /><div><h3>{s.band?.name ?? <Words t={deptDef(s.depts.at(-1)!).name} />}</h3><small>{s.depts.length} shop{s.depts.length > 1 ? 's' : ''}, {money(s.cash)}<br />{when}</small></div>{children}</div>;

export function ShopsSheet({ s }: { s: Extract<Sheet, { kind: 'shops' }> }) {
  const [busy, setBusy] = useState(false), [sure, setSure] = useState<Copy | null>(null), all = s.copies;
  if (!all) return <><Title>Looking for your shop</Title><p>One moment.</p></>;
  // only the new version can read it, and this one must not replace it
  if (!all[0]!.state) return <><Title>A new version is here</Title><p>Your backup needs it.</p><UpdateButton /></>;
  const go = async (c: Copy) => { if ((s.why == 'code' || s.why == 'older') && sure != c) return setSure(c); setBusy(true); await take(s, c, x => { game.replace(x, true); toast('Welcome back!'); }); setBusy(false); };
  return <><Title>{s.why == 'lost' ? 'Your shop is safe' : s.why == 'older' ? 'Older copies' : s.why == 'code' ? 'Your shops' : 'Which shop is yours?'}</Title>
    {s.why == 'both' && <Shop s={state} when="On this device"><Act kind="gold" disabled={busy} aria-label="Keep the shop on this device" onClick={() => stay(s)}>Keep</Act></Shop>}
    {(s.why == 'older' ? all.slice(1) : all).map(c => c.state && <Shop key={c.rev} s={c.state} when={ago(Date.now() - c.at)}><Act kind={sure == c ? 'hot' : 'gold'} disabled={busy} onClick={() => go(c)}>{sure == c ? 'Replace?' : 'Open'}</Act></Shop>)}
    {s.why == 'older' && all.length < 2 && <p>None yet. There is one for each day you play.</p>}
    {s.why == 'lost' && <button class="btn alt wide" disabled={busy} onClick={() => stay(s)}>Start a new shop</button>}</>;
}
