import { useRef, useState } from 'preact/hooks';
import { game } from '../game.ts';
import { able, look } from '../offline/backup.ts';
import { readCode } from '../offline/code.ts';
import { check, update } from '../offline/update.ts';
import { fromCode, toCode } from '../sim/save.ts';
import { notify, open, state, toast, ui } from '../store.ts';
import { Title } from './bits.tsx';
import { money } from './format.ts';

export function UpdateButton() {
  const [busy, setBusy] = useState(false);
  return <button class="btn wide" disabled={busy} onClick={async () => { setBusy(true); await update(); setBusy(false); }}>Update</button>;
}

/** Over the street, the band and the Book. Closing it is only for this visit: the next time the game opens, it is the new version anyway. */
export function UpdateBanner() {
  const [busy, setBusy] = useState(false);
  return <div id="update" role="status"><b>A new version is ready</b><button class="btn gold" disabled={busy} onClick={async () => { setBusy(true); await update(); setBusy(false); }}>Update</button>
    <button class="not-now" aria-label="Not now" onClick={() => { ui.later = true; notify(); }}><svg viewBox="0 0 7 7" width="21" height="21" aria-hidden="true"><path d="M0 0h2v1h1v1h1V1h1V0h2v2H6v1H5v1h1v1h1v2H5V6H4V5H3v1H2v1H0V5h1V4h1V3H1V2H0z" fill="currentColor" /></svg></button></div>;
}

/** In Settings. */
export function CheckButton() {
  const [busy, setBusy] = useState(false);
  return <button class={`btn ${ui.fresh ? 'gold' : 'alt'} wide`} disabled={busy} onClick={async () => { setBusy(true); await check(); setBusy(false); }}>{busy ? 'Checking...' : ui.fresh ? 'Update to the new version' : 'Check for updates'}</button>;
}

export function CopyCode() {
  const [mine, setMine] = useState(''), box = useRef<HTMLTextAreaElement>(null);
  const copy = async () => { const c = toCode(state); setMine(c); try { await navigator.clipboard.writeText(c); toast('Save code copied.'); } catch { setTimeout(() => box.current?.select()); toast('Select the code and copy it.'); } };
  return <><button class="btn wide" onClick={copy}>Copy save code</button>{mine && <textarea ref={box} readOnly rows={3} value={mine} aria-label="Your save code" />}</>;
}

/** sure: asks before it replaces a shop. */
export function PasteCode({ sure: ask }: { sure: boolean }) {
  const [code, setCode] = useState(''), [sure, setSure] = useState(false), loaded = code.trim() ? fromCode(code) : null, short = able ? readCode(code) : null;
  return <><textarea id="code" rows={3} value={code} placeholder="Paste a save code" aria-label="Paste a save code" onInput={e => { setCode(e.currentTarget.value); setSure(false); }} />
    {code.trim() && (short ? <button class="btn gold wide" onClick={() => look(short, ask ? 'code' : 'lost')}>Find my shop</button> : loaded == 'newer' ? <><p class="warn">That code is from a newer version.</p><UpdateButton /></> : !loaded ? <p class="warn">That code is not complete.</p>
      : sure ? <button class="btn hot wide" onClick={() => { game.replace(loaded); toast('Welcome back!'); }}>Yes, replace this shop</button>
      : <button class="btn gold wide" onClick={() => { if (ask) return setSure(true); game.replace(loaded); toast('Welcome back!'); }}>Load shop with {money(loaded.cash)}</button>)}</>;
}

const Share = () => <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="#0a7aff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 9H6v12h12V9h-2.5M12 15V2.5M8.5 6 12 2.5 15.5 6" /></svg>;
const Plus = () => <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4" /><path d="M12 8v8M8 12h8" /></svg>;

/** For iPhones, which do not ask. The save code comes first, because the icon starts without a shop. */
export const HomeSheet = () => <><Title>Add to home screen</Title>
  <CopyCode />
  <ol class="steps"><li class="row"><Share /><div><h3>Share</h3><small>Sometimes inside ···</small></div></li><li class="row"><Plus /><h3>Add to Home Screen</h3></li><li class="row"><img src={`${import.meta.env.BASE_URL}icon-180.png`} width={40} height={40} alt="" /><h3>Open it and paste the code</h3></li></ol></>;

/** The first time the icon is opened. */
export const BringSheet = () => <><Title>Already have a shop?</Title><PasteCode sure={false} /><button class="btn alt wide" onClick={() => open(null)}>Start a new shop</button></>;
