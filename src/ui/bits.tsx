import type { ComponentChildren } from 'preact';
import { artUrl } from '../art/sprites.ts';
import { person, type Look } from '../art/people.ts';
import { open } from '../store.ts';

export const Pic = ({ id, size = 48, alt = '', locked = false, grade = 0 }: { id: string; grade?: number; size?: number; alt?: string; locked?: boolean }) => <img class={locked ? 'px locked' : 'px'} src={artUrl(id, grade)} width={size} height={size} alt={alt} draggable={false} />;
export const Face = ({ look }: { look: Look }) => <img class="px" src={person(look).toDataURL()} width={72} height={104} alt="Customer" />;
export const Title = ({ children }: { children: ComponentChildren }) => <div class="top"><h2 id="sheet-title">{children}</h2><button class="x" aria-label="Close" onClick={() => open(null)}>x</button></div>;
