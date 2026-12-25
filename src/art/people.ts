import { INK, sprite } from './draw.ts';

// Customers and staff are mixed from parts: skin, hair colour, hair style, top and legs.
const SKIN = ['#ffd3ae', '#f0b083', '#c98253', '#8f5636', '#6b3f2a'];
const HAIR = ['#3b2a3f', '#8a4b2a', '#f2b33d', '#e2603b', '#d8d4e8', '#3aa7f0', '#ff6f91', '#58b75a'];
const TOP = ['#ff6a5a', '#3aa7f0', '#ffc53d', '#58b75a', '#a06bf0', '#ff8fb8', '#38c7c0', '#f4f1ff'];
const LEGS = ['#3f4a80', '#5b3a4a', '#4a4468', '#7a5a3a'];

export interface Look { skin: string; hair: string; style: number; top: string; legs: string; apron?: string }

const pick = <T>(a: T[]) => a[Math.floor(Math.random() * a.length)]!;
export const randomLook = (): Look => ({ skin: pick(SKIN), hair: pick(HAIR), style: Math.floor(Math.random() * 7), top: pick(TOP), legs: pick(LEGS) });

const cache = new Map<string, HTMLCanvasElement>();
export const ASLEEP = 3;
/** 18 x 26, facing right. Frame 0 stands, 1 and 2 walk, and ASLEEP stands with the eyes shut. */
export function person(o: Look, frame = 0): HTMLCanvasElement {
  const key = [o.skin, o.hair, o.style, o.top, o.legs, o.apron, frame].join();
  let c = cache.get(key);
  if (c) return c;
  c = sprite(18, 26, p => {
    const a = frame == 1 ? 1 : 0, b = frame == 2 ? 1 : 0, h = o.hair;
    p.r(6, 20, 2, 4 - a, o.legs); p.r(10, 20, 2, 4 - b, o.legs); p.r(6, 23 - a, 3, 1, INK); p.r(10, 23 - b, 3, 1, INK);
    p.r(5, 14, 8, 7, o.top); p.r(4, 15, 1, 4, o.top); p.r(13, 15, 1, 4, o.top); p.r(4, 19, 1, 1, o.skin); p.r(13, 19, 1, 1, o.skin);
    if (o.apron) { p.r(6, 15, 6, 6, o.apron); p.r(7, 17, 4, 1, '#fff'); }
    p.r(5, 5, 8, 9, o.skin); p.r(4, 6, 10, 7, o.skin); if (frame == ASLEEP) { p.r(7, 10, 2, 1, INK); p.r(11, 10, 2, 1, INK); } else { p.r(8, 9, 1, 2, INK); p.r(12, 9, 1, 2, INK); } p.r(6, 11, 2, 1, '#ff8f8a'); p.r(9, 12, 3, 1, '#a8402e');
    if (o.style == 0) { p.r(4, 4, 10, 3, h); p.r(4, 6, 2, 4, h); }
    if (o.style == 1) { p.r(4, 3, 10, 4, h); p.r(3, 5, 3, 12, h); }
    if (o.style == 2) { p.e(9, 5, 7, 4.5, h); p.r(3, 6, 3, 4, h); }
    if (o.style == 3) { p.r(8, 1, 3, 6, h); p.r(6, 3, 6, 3, h); }
    if (o.style == 4) { p.r(4, 11, 10, 3, h); p.r(5, 14, 8, 2, h); p.r(9, 12, 3, 1, '#fff'); }
    if (o.style == 5) { p.r(4, 3, 10, 4, o.top); p.r(11, 6, 5, 1, o.top); p.r(4, 7, 1, 3, h); }
    if (o.style == 6) { p.e(8, 4, 7, 2.6, '#e8344e'); p.r(8, 1, 1, 1, '#e8344e'); p.r(4, 6, 2, 5, h); }
  });
  cache.set(key, c);
  return c;
}
