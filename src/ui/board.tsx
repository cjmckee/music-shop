import type { Actor } from '../scene/crowd.ts';
import { REQUESTS } from '../content/asks.ts';
import { game, guides } from '../game.ts';
import { askOf, boardOpen, noteAt, notePays, ready, requestNow, takes, type Pinned } from '../sim/board.ts';
import { onStage } from '../sim/band.ts';
import { bookGoal } from '../sim/goals.ts';
import { marketKnown } from '../sim/finds.ts';
import type { Note } from '../sim/state.ts';
import { notify, pages, state, ui, type Page } from '../store.ts';
import { sfx } from '../audio/sound.ts';
import { Face, Gets, Pic, Title, Words } from './bits.tsx';
import { Albums } from './albums.tsx';
import { Collection } from './finds.tsx';
import { duration } from './format.ts';
import { Postcards } from './tours.tsx';

// The Book tab: the goals page, and beside it the finds, the albums and the postcards once there is something in them.

/** Something on the goals page can be claimed that no other tab shows. */
export const bookCalls = () => ready(state) > 0 || (marketKnown(state) && !!bookGoal(state)?.done);

const PAGES: Record<Page, string> = { goals: 'Goals', finds: 'Finds', albums: 'Albums', cards: 'Postcards' };
const Pages = () => <div class={'tabs pages' + ['', '', '', ' three', ' four'][pages().length]} role="tablist">{pages().map(id => <button key={id} role="tab" aria-selected={ui.page == id} onClick={() => { sfx.tap(); ui.page = id; notify(); }}>{PAGES[id]}{id == 'goals' && ui.page != id && bookCalls() && <i role="img" aria-label=" is ready" />}</button>)}</div>;

export function BookPanel() {
  const all = pages(), page = all.includes(ui.page) ? ui.page : all[0]!, goals = page == 'goals';
  return <section class={goals ? 'book cork' : 'book'} aria-label={PAGES[page]}>{all.length > 1 ? <Pages /> : <div class="top"><h2>{PAGES[page]}</h2></div>}{goals ? <Goals /> : page == 'finds' ? <Collection /> : page == 'albums' ? <Albums /> : <Postcards />}</section>;
}

const PLACE = { shop: 'crate', band: 'note', book: 'album', noise: 'note' };
function Goals() {
  const all = guides(), request = requestNow(state);
  return <>{all.length > 0 && <div class="guides">{all.map(v => <button key={v.of} class={'guide' + (v.done ? ' done' : '')} data-guide={v.of} onClick={() => game.tapGoal(v.of)}><Pic id={PLACE[v.of]} size={28} /><span><b><Words t={v.goal.text} /></b><Gets {...v.goal} {...v} /></span>{v.done && <u>Claim</u>}</button>)}</div>}
    {request && <NoteCard {...request} />}
    {boardOpen(state) && state.board.notes.map((_, i) => { const n = noteAt(state, i); return 'left' in n ? <div key={i} class="wait" role="img" aria-label={`Next goal in ${duration(n.left)}`}><svg viewBox="0 0 9 9" width="18" height="18" aria-hidden="true"><path d="M3 0h3v1h2v2h1v3H8v2H6v1H3V8H1V6H0V3h1V1h2zM3 1v1H2v1H1v3h1v1h1v1h3V7h1V6h1V3H7V2H6V1zM4 2h1v2h2v1H4z" fill="currentColor" fill-rule="evenodd" /></svg>{duration(n.left)}</div> : <NoteCard key={i} {...n} />; })}</>;
}

/** A piece of paper on the board. A request is yellow. */
const NoteCard = ({ note, ask, done }: Pinned) => <button class={'pinned' + (note.kind == null ? ' request' : '') + (done ? ' done' : '')} onClick={() => game.tapNote(note)}><Pic id={ask.pic} /><span><h3><Words t={ask.text} /></h3><Gets {...notePays(state, note)} have={note.have} need={ask.need} done={done} /></span>{done ? <u>Claim</u> : <i class="to" />}</button>;

/** Who asks, in their own words, and what it takes. */
function Details({ note }: { note: Note }) {
  const ask = askOf(note)!, on = state.band ? onStage(state.band).map(m => m.product) : [], need = takes(ask);
  return <><Title>{ask.who}</Title><div class="ask"><Face look={ask.look} alt="" /><div class="say"><Words t={ask.line} /></div></div>
    <div class="row wants"><Pic id={ask.pic} /><div><h3><Words t={ask.text} /></h3><Gets {...notePays(state, note)} have={note.have} need={ask.need} done={note.have >= ask.need} /></div></div>
    {need.length > 0 && <div class="takes">{need.map(id => <span key={id} class={on.includes(id) ? 'on' : ''} role="img" aria-label={`${id}${on.includes(id) ? ', on stage' : ''}`}><Pic id={id} /></span>)}</div>}</>;
}
export function NoteSheet({ note }: { note: Note }) {
  const { on } = askOf(note)!.test;
  return <><Details note={note} /><div class="two"><button class="btn alt" onClick={() => game.dropNote(note)}>No thanks</button><button class="btn" onClick={() => game.followNote(note)}>{on == 'show' || on == 'song' ? 'To the band' : 'To the shop'}</button></div></>;
}
export const AskedSheet = ({ actor, id }: { actor: Actor; id: string }) => REQUESTS[id] ? <><Details note={{ kind: null, of: id, have: 0 }} /><div class="two"><button class="btn alt" onClick={() => game.answerCaller(actor, false)}>No thanks</button><button class="btn" onClick={() => game.answerCaller(actor, true)}>Pin it up</button></div></> : null;
