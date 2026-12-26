import { useRef, useState } from 'preact/hooks';
import { game } from '../game.ts';
import { update } from '../offline/update.ts';
import { fromCode, toCode } from '../sim/save.ts';
import { open, state, toast } from '../store.ts';
import { Title } from './bits.tsx';
import { money } from './format.ts';

export function UpdateButton() {
  const [busy, setBusy] = useState(false);
  return <button class="btn wide" disabled={busy} onClick={async () => { setBusy(true); await update(); setBusy(false); }}>Update</button>;
}

export function CopyCode() {
  const [mine, setMine] = useState(''), box = useRef<HTMLTextAreaElement>(null);
  const copy = async () => { const c = toCode(state); setMine(c); try { await navigator.clipboard.writeText(c); toast('Save code copied.'); } catch { setTimeout(() => box.current?.select()); toast('Select the code and copy it.'); } };
  return <><button class="btn wide" onClick={copy}>Copy save code</button>{mine && <textarea ref={box} readOnly rows={3} value={mine} aria-label="Your save code" />}</>;
}

/** sure: asks before it replaces a shop. */
export function PasteCode({ sure: ask }: { sure: boolean }) {
  const [code, setCode] = useState(''), [sure, setSure] = useState(false), loaded = code.trim() ? fromCode(code) : null;
  return <><textarea id="code" rows={3} value={code} placeholder="Paste a save code" aria-label="Paste a save code" onInput={e => { setCode(e.currentTarget.value); setSure(false); }} />
    {code.trim() && (loaded == 'newer' ? <><p class="warn">That code is from a newer version.</p><UpdateButton /></> : !loaded ? <p class="warn">That code is not complete.</p>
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
