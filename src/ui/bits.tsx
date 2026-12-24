import type { ComponentChildren } from 'preact';
import { artUrl } from '../art/sprites.ts';
import { person, type Look } from '../art/people.ts';
import { open } from '../store.ts';
import { clock } from './format.ts';

export const Pic = ({ id, size = 48, alt = '', locked = false, grade = 0 }: { id: string; grade?: number; size?: number; alt?: string; locked?: boolean }) => <img class={locked ? 'px locked' : 'px'} src={artUrl(id, grade)} width={size} height={size} alt={alt} draggable={false} />;
export const Face = ({ look }: { look: Look }) => <img class="px" src={person(look).toDataURL()} width={72} height={104} alt="Customer" />;
export const Title = ({ children }: { children: ComponentChildren }) => <div class="top"><h2 id="sheet-title">{children}</h2><button class="x" aria-label="Close" onClick={() => open(null)}>x</button></div>;

export const Time = ({ s }: { s: number }) => <span class="time"><svg viewBox="0 0 9 9" width="11" height="11" aria-hidden="true"><path d="M3 0h3v1h2v2h1v3H8v2H6v1H3V8H1V6H0V3h1V1h2zM3 1v1H2v1H1v3h1v1h1v1h3V7h1V6h1V3H7V2H6V1zM4 2h1v2h2v1H4z" fill="currentColor" fill-rule="evenodd" /></svg>{clock(s)}</span>;
export const Fame = ({ n }: { n: number }) => <em>+{n}<Pic id="star" size={24} alt=" fame" /></em>;

/** The button at the end of a row: always the same size, with a verb on top and what it takes below. */
export const Act = ({ children, cost, time, kind = '', ...rest }: { children: ComponentChildren; cost?: string; time?: number; kind?: string; disabled?: boolean; onClick?: () => void; 'aria-label'?: string }) =>
  <button class={`btn act ${kind}`} {...rest}>{children}{(cost || time != null) && <small>{cost && <span>{cost}</span>}{time != null && <Time s={time} />}</small>}</button>;
