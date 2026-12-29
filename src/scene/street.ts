import { GOLD, INK } from '../art/draw.ts';
import { building, bus, lamp, mat, MAT_W, outline, tree, van } from '../art/buildings.ts';
import { SHOP_ART } from '../art/shops.ts';
import { ASLEEP, person } from '../art/people.ts';
import { player } from '../art/player.ts';
import { art, grumpy, outOfStock, soldOut } from '../art/sprites.ts';
import { NEXT_LOT } from '../content/departments.ts';
import { FOUND, SELLER } from '../content/finds.ts';
import { GRADES } from '../content/grades.ts';
import { KEEPER } from '../content/extras.ts';
import { STAFF } from '../content/staff.ts';
import { MEMBERS } from '../content/band.ts';
import { ROUTE } from '../content/tours.ts';
import { VENUES } from '../content/venues.ts';
import { nextDepartment } from '../sim/actions.ts';
import { bandWaiting, onStage } from '../sim/band.ts';
import { deptDef, fameLevel, type State } from '../sim/state.ts';
import { comingTo, kioskOpen, orderSize, vanFree } from '../sim/rules.ts';
import { inTown, inWindow, marketKnown } from '../sim/finds.ts';
import { asleep, staffOffered } from '../sim/staff.ts';
import { cardsHere } from '../sim/tours.ts';
import { money } from '../ui/format.ts';
import { LOT, type Actor, type Crowd } from './crowd.ts';

/** Left edges of what stands before the first shop. */
export const GARAGE = -112, STALL = -330, MAILBOX = -12, GROUND = 46;

export interface Taps {
  dept(i: number): void; staff(i: number): void; unpack(dept: number, shelf: number, x: number, y: number): void; serve(a: Actor): void;
  build(): void; cat(): void; garage(): void; kiosk(): void; market(): void; mail(): void; glide(dept: number): void;
}
export type Hit = [x: number, y: number, w: number, h: number, tap: (x: number, y: number) => void];
export interface Frame {
  g: CanvasRenderingContext2D; w: number; h: number; time: number; dt: number; cam: number; hour: number; still: boolean;
  /** The cat is telling a new player about the garage. */ humming?: boolean;
  state: State; crowd: Crowd; hits: Hit[]; taps: Taps;
  /** Added after the customers, so nobody standing in front of a crate can block it. */
  crateHits: Hit[];
  /** Playful state that is not worth saving: crates still falling, crates the staff have already unpacked but that should be seen for a moment, vans driving off, a building going up. */
  fx: { crates: Map<string, number>; shelving: Map<string, number>; vans: { x: number; t: number; /** The band's own, with this many levels. */ bus?: number }[]; building: { dept: number; t: number } | null };
}

const SKIES = {
  day: { bands: ['#5cc4f5', '#7dd3f8', '#a2e2fa', '#c8f0fb', '#e6f9f2'], sun: '#fff0a0', cloud: ['#fff', '#d8f0fb'], far: '#8ed4ec', near: '#5cc48a' },
  dusk: { bands: ['#5a4fb0', '#8a62b8', '#c878a8', '#f59a8a', '#ffc98a'], sun: '#ffe08a', cloud: ['#e8a0b0', '#c878a8'], far: '#a85a98', near: '#7d4490' },
  night: { bands: ['#1b1a4b', '#272463', '#3a3080', '#573f98', '#7f56a8'], sun: '#fff6d8', cloud: ['#4a3f8c', '#3a3080'], far: '#2f2870', near: '#211c56' },
};
/** The street follows the player's own clock. */
export const timeOfDay = (hour: number): keyof typeof SKIES => hour >= 7 && hour < 17 ? 'day' : hour >= 21 || hour < 5 ? 'night' : 'dusk';

/** Is there still something to build at the end of the street? */
const hasLot = (s: State) => !!(nextDepartment(s) ?? NEXT_LOT);
/** How far the camera goes. The kiosk stands left of the garage, and the flea market left of that. A finished street ends just past the last tree. */
export const bounds = (s: State, w: number): [number, number] => [marketKnown(s) ? STALL - 22 : kioskOpen(s) ? GARAGE - 100 : GARAGE, Math.max(GARAGE, (s.depts.length + (hasLot(s) ? 1 : 0)) * LOT - w + (hasLot(s) ? 6 : 14))];
export const lotCamera = (dept: number, w: number) => dept * LOT + (160 - w) / 2;

/** Where the van stops: in front of the shelf it is for. */
export const vanX = (shelf: number) => 27 + shelf * 33;

type G = CanvasRenderingContext2D;
const R = (g: G, x: number, y: number, w: number, h: number, c: string) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
function text(g: G, t: string, x: number, y: number, size: number, color = '#fff') { g.font = `400 ${size}px "Jersey 10",Impact,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(t, x, y); }
function outlined(g: G, t: string, x: number, y: number, size: number) { g.lineWidth = 3; g.lineJoin = 'round'; g.strokeStyle = INK; g.font = `400 ${size}px "Jersey 10",Impact,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeText(t, x, y); text(g, t, x, y, size); }
function oval(g: G, cx: number, cy: number, rx: number, ry: number, color: string) { g.fillStyle = color; for (let y = -Math.floor(ry); y <= ry; y++) { const v = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (y / ry) ** 2))); g.fillRect(Math.round(cx) - v, Math.round(cy) + y, v * 2, 1); } }
function bubble(g: G, x: number, y: number, inside: string, color = '#fff') {
  R(g, x - 10, y - 21, 20, 18, INK); R(g, x - 11, y - 20, 22, 16, INK); R(g, x - 10, y - 20, 20, 16, color); R(g, x - 2, y - 4, 4, 3, INK); R(g, x - 1, y - 4, 2, 2, color);
  if (inside.length > 1) g.drawImage(art(inside), x - 8, y - 20, 16, 16); else text(g, inside, x, y - 11.5, 18, '#d63d3f');
}
/** The color of a bubble warms up as patience runs out. left: the share of it that remains. */
const mood = (left: number, calm: string) => left < .15 ? '#ffb0a5' : left < .4 ? '#ffe08a' : calm;
function sign(g: G, label: string, price: string, x: number, y: number, w: number, color: string) { R(g, x - w / 2, y, w, 40, INK); R(g, x - w / 2 + 2, y + 2, w - 4, 36, color); R(g, x - 2, y + 40, 5, 34, INK); text(g, label, x, y + 13, 13); text(g, price, x, y + 27, 13, '#ffe08a'); }
function notes(f: Frame, x: number, y: number, n = 3) { const { g } = f; for (let i = 0; i < n; i++) { const q = f.still ? i / n : (f.time * .45 + i / n) % 1; g.globalAlpha = 1 - q; g.drawImage(art('note'), Math.round(x + i * 10 - 14 + Math.sin(q * 6) * 4), Math.round(y - q * 34), 14, 14); } g.globalAlpha = 1; }

function backdrop(f: Frame, gy: number) {
  const { g, w, cam, time, still } = f, name = timeOfDay(f.hour), sky = SKIES[name];
  sky.bands.forEach((c, i) => R(g, 0, Math.floor(gy * i / 5), w, Math.ceil(gy / 5) + 1, c));
  for (let i = 1; i < 5; i++) for (let x = i % 2 * 2; x < w; x += 4) R(g, x, Math.floor(gy * i / 5) - 2, 2, 2, sky.bands[i]!);
  if (name == 'night') for (let i = 0; i < 50; i++) R(g, i * 47 % w, i * 83 % Math.max(1, Math.floor(gy * .7)), 1, 1, '#fff');
  oval(g, w - 30 - cam * .02, 26, 12, 12, sky.sun);
  for (let i = 0; i < 4; i++) { const span = w + 60, x = ((i * 71 + (still ? 0 : time * (2 + i)) - cam * .08) % span + span) % span - 40, y = 18 + i * 19; R(g, x, y, 34, 7, sky.cloud[0]!); R(g, x + 6, y - 5, 18, 6, sky.cloud[0]!); R(g, x + 12, y - 8, 8, 4, sky.cloud[0]!); R(g, x, y + 5, 34, 2, sky.cloud[1]!); }
  const hills = (speed: number, rx: number, ry: number, c: string) => { for (let i = -3; i < 14; i++) { const x = i * rx * 1.3 - cam * speed; if (x > -rx && x < w + rx) oval(g, x, gy, rx, ry, c); } };
  hills(.15, 60, 74, sky.far); hills(.3, 42, 42, sky.near);
  R(g, 0, gy, w, 16, '#c9c3dd'); R(g, 0, gy, w, 1, '#f4f1ff'); for (let x = -((cam % 24) + 24) % 24; x < w; x += 24) R(g, x, gy, 1, 14, '#a39dbb');
  R(g, 0, gy + 13, w, 3, '#8d88a5'); R(g, 0, gy + 16, w, 40, '#4a4468'); for (let x = -((cam % 30) + 30) % 30; x < w; x += 30) R(g, x, gy + 30, 16, 2, '#ffe08a');
}

/** Something in the garage wants a tap: a strange noise, or a van full of money. */
const garageCalls = (s: State) => bandWaiting(s) || s.band?.show?.left == 0 || s.band?.tour?.left == 0;

/** A table in town, for somebody who can pay for it. */
export const marketCalls = (s: State) => { const t = inTown(s); return !!t && (s.finds.paid || s.cash >= t.price); };

/** Someone or something off screen that needs the player. lot: where to go, -1 for the garage, -2 for the flea market. left: the share of patience that remains, 1 for things that can wait. more: how much else waits on that side. */
export interface Call { lot: number; left: number; more: number }
/** What to point at on one side of the screen, which shows the street from cam to cam + w. Whoever gives up first goes first, then whatever is nearest. */
export function callFrom(s: State, crowd: Crowd, side: -1 | 1, cam: number, w: number): Call | null {
  const hidden = (x: number) => side < 0 ? x < cam : x > cam + w, all: { lot: number; x: number; seconds: number; left: number }[] = [];
  for (const a of crowd.actors) if (a.mode == 'ask' && hidden(a.x)) all.push({ lot: a.dept, x: a.x, seconds: a.limit - a.wait, left: 1 - a.wait / a.limit });
  s.depts.forEach((d, lot) => d.shelves.forEach((sh, j) => { const x = lot * LOT + vanX(j); if (sh.crate && hidden(x)) all.push({ lot, x, seconds: Infinity, left: 1 }); }));
  if (side < 0 && garageCalls(s) && hidden(GARAGE + 64)) all.push({ lot: -1, x: GARAGE + 64, seconds: Infinity, left: 1 });
  if (side < 0 && s.band?.mail.length && hidden(MAILBOX + 13)) all.push({ lot: -1, x: MAILBOX + 13, seconds: Infinity, left: 1 });
  if (side < 0 && marketCalls(s) && hidden(STALL + 48)) all.push({ lot: -2, x: STALL + 48, seconds: Infinity, left: 1 });
  if (!all.length) return null;
  const { lot, left } = all.reduce((a, b) => b.seconds < a.seconds || (b.seconds == a.seconds && (b.x - a.x) * side < 0) ? b : a);
  return { lot, left, more: all.length - 1 };
}
/** A bubble at the edge of the screen, pointing off it, with the first thing that shop sells, a note for the garage, or a flyer for the flea market. */
function callBubble(f: Frame, side: -1 | 1, { lot, left, more }: Call, y: number) {
  const { g, w } = f, x = side < 0 ? 7 : w - 35, color = mood(left, lot == -1 ? '#a06bf0' : '#fff');
  R(g, x + 1, y, 26, 28, INK); R(g, x, y + 1, 28, 26, INK); R(g, x + 1, y + 1, 26, 26, color);
  // the pointer grows out of the side
  for (let q = 0; q < 6; q++) { const at = side < 0 ? x - q : x + 27 + q; R(g, at, y + 8 + q, 1, 12 - q * 2, INK); if (q < 5) R(g, at, y + 9 + q, 1, 10 - q * 2, color); }
  g.drawImage(lot < 0 ? art(lot == -1 ? 'note' : 'flyer') : art(deptDef(f.state.depts[lot]!).products[0]!.id), x + 2, y + 2);
  if (more) { const wide = more > 9 ? 20 : 15, at = side < 0 ? x + 32 - wide : x - 4; R(g, at + 1, y + 20, wide - 2, 13, INK); R(g, at, y + 21, wide, 11, INK); text(g, '+' + more, at + wide / 2, y + 27, 13); }
  f.hits.push([side < 0 ? 0 : w - 42, y - 6, 42, 44, () => f.taps.glide(lot)]);
}

/** Shut until fame level 5. Then eyes in the dark, and after that the band's home. A sign says where they are playing. */
function garage(f: Frame, x: number, gy: number) {
  const { g, state: s, time, still } = f, b = s.band, show = b?.show ?? b?.tour;
  R(g, x, gy - 72, 100, 72, INK); R(g, x + 1, gy - 71, 98, 71, '#8a5fb0'); for (let y = 6; y < 70; y += 7) R(g, x + 1, gy - 71 + y, 98, 1, '#77509c');
  for (let i = 0; i < 22; i++) R(g, x - 5 + i * 2.4, gy - 72 - i, 110 - i * 4.8, 1, i > 19 ? INK : '#d63d3f'); R(g, x - 6, gy - 73, 112, 3, INK); R(g, x + 8, gy - 54, 84, 54, INK);
  if (bandWaiting(s)) { R(g, x + 10, gy - 52, 80, 52, '#2a2038'); for (const q of [34, 66]) { R(g, x + q - 5, gy - 22, 11, 22, '#4a3a62'); if (still || (time + q) % 4 > .15) { R(g, x + q - 3, gy - 18, 2, 2, '#ffe08a'); R(g, x + q + 2, gy - 18, 2, 2, '#ffe08a'); } } notes(f, x + 46, gy - 34); }
  else if (b && !show) {
    R(g, x + 10, gy - 52, 80, 52, '#6b4a8f'); for (let y = 8; y < 44; y += 9) R(g, x + 10, gy - 52 + y, 80, 1, '#5c3e7d'); R(g, x + 10, gy - 6, 80, 6, '#8a5a3c');
    for (let i = 0; i < 9; i++) R(g, x + 13 + i * 9, gy - 50 + (i % 2), 3, 3, ['#ffe08a', '#ff8fb8', '#7dd3f8', '#8fe0a0'][i % 4]!);
    const on = onStage(b); on.forEach((m, i) => player(g, MEMBERS[m.id]!.look, m.product, m.grade, x + Math.round(50 + (i - (on.length - 1) / 2) * Math.min(19, 84 / on.length)), gy - 2, i >= on.length / 2, still ? 0 : Math.floor(time * 1.5 + i) % 2));
    if (b.writing && b.writing.left > 0) notes(f, x + 46, gy - 34);
  } else {
    for (let y = 0; y < 52; y += 10) { R(g, x + 10, gy - 52 + y, 80, 9, '#f4f1ff'); R(g, x + 10, gy - 45 + y, 80, 2, '#d8d4e8'); }
    if (show && show.left > 0) { const [one, two] = ('route' in show ? ROUTE[show.route]! : VENUES.find(v => v.id == show.venue)!).sign; R(g, x + 38, gy - 46, 1, 8, INK); R(g, x + 62, gy - 46, 1, 8, INK); R(g, x + 19, gy - 39, 62, 25, INK); R(g, x + 20, gy - 38, 60, 23, '#ffe08a'); text(g, one, x + 50, gy - 32, 11, INK); text(g, two, x + 50, gy - 22, 11, INK); }
  }
  if (f.humming) notes(f, x + 50, gy - 34);
  R(g, x + 28, gy - 68, 44, 11, INK); text(g, 'Garage', x + 50, gy - 62.5, 10.5, '#ffe08a'); f.hits.push([x, gy - 90, 100, 90, () => f.taps.garage()]);
  // the van drives in during the last seconds, and waits outside with a star until it is unloaded
  if (show && show.left < 4) g.drawImage(bus(b!.gear.bus), Math.round(x + 30 - show.left / 4 * 260), gy + 14 + (still || !show.left ? 0 : Math.floor(time * 8) % 2));
  if (show?.left == 0) { g.drawImage(art('star'), x + 32, Math.round(gy - 132 + (still ? 0 : Math.sin(time * 4) * 3)), 36, 36); f.hits.push([x + 20, gy - 140, 60, 176, () => f.taps.garage()]); }
}

/** Beside the garage, from the first tour on. With a postcard in it the flag is up. */
function mailbox(f: Frame, x: number, gy: number) {
  const { g, state: s, time, still } = f, full = !!s.band!.mail.length; g.drawImage(art(full ? 'mailbox' : 'mailboxempty'), x, gy - 25, 26, 26); if (!full) return;
  const y = gy - 58 + (still ? 0 : Math.round(Math.sin(time * 3) * 1.4)); R(g, x - 1, y, 28, 26, INK); R(g, x, y + 1, 26, 24, '#ffe08a'); R(g, x + 11, y + 26, 4, 3, INK); R(g, x + 12, y + 25, 2, 3, '#ffe08a'); g.drawImage(art('postcard'), x + 1, y + 1);
  f.hits.push([x - 5, gy - 64, 36, 66, () => f.taps.mail()]);
}

/** A small hut left of the garage. The counter fills up with every level of snacks. */
function kiosk(f: Frame, x: number, gy: number) {
  const { g, state: s, time, still } = f, Q = (a: number, b: number, w: number, h: number, c: string) => R(g, x + a, gy + b, w, h, c);
  Q(4, -46, 56, 46, INK); Q(5, -45, 54, 45, '#38c7c0'); for (let i = 0; i < 54; i += 9) Q(5 + i, -18, 1, 18, '#2a9d97'); Q(9, -44, 46, 26, INK); Q(10, -43, 44, 24, '#fff1d0');
  g.drawImage(person(KEEPER), 0, 0, 18, 18, x + 11, gy - 37 + (still ? 0 : Math.floor(time * 1.3) % 2), 18, 18);
  for (const [a, b] of ([[38, -39], [30, -39], [42, -31], [34, -31], [26, -31]] as const).slice(5 - s.kiosk.snacks)) g.drawImage(art('snacks'), x + a, gy + b, 13, 13);
  Q(6, -19, 52, 5, INK); Q(7, -18, 50, 3, '#f2b872'); Q(0, -58, 64, 15, INK); for (let i = 0; i < 62; i++) { const white = Math.floor(i / 8) % 2; Q(1 + i, -57, 1, white ? 11 : 13, white ? '#fff' : '#ff6a5a'); }
  Q(14, -73, 36, 14, INK); Q(15, -72, 34, 12, GOLD); text(g, 'Kiosk', x + 32, gy - 65.5, 12, INK); f.hits.push([x - 2, gy - 76, 66, 76, () => f.taps.kiosk()]);
}
/** Far left: the table that is in town, or else a notice board with what is left of old flyers. */
function fleaMarket(f: Frame, x: number, gy: number) {
  const { g, time, still } = f, t = inTown(f.state), Q = (a: number, b: number, w: number, h: number, c: string) => R(g, x + a, gy + b, w, h, c), at = (id: string, a: number, b: number, size = 16) => g.drawImage(art(id), x + a, gy + b, size, size);
  f.hits.push([x - 4, gy - (t ? 116 : 60), 120, t ? 116 : 60, () => f.taps.market()]);
  if (!t) {
    for (const p of [30, 67]) Q(p, -40, 3, 40, INK); Q(27, -43, 46, 29, INK); Q(28, -42, 44, 27, '#c98253'); Q(28, -42, 44, 2, '#e0a055');
    for (const [a, b, w, h, c] of [[32, 36, 9, 12, '#ffe08a'], [44, 37, 8, 7, '#ffd0dc'], [58, 35, 10, 5, '#a5e2fa'], [46, 26, 9, 7, '#fff1d0'], [60, 26, 8, 8, '#ffe08a']] as const) { Q(a, -b, w, h, c); Q(a + w - 2, h - b - 2, 2, 2, '#c98253'); Q(a + (w >> 1), -b, 1, 1, '#d63d3f'); }
    return;
  }
  // poles, whoever sells it all, and a patched cloth on top
  for (const p of [2, 91]) Q(p, -62, 3, 62, INK); g.drawImage(person(SELLER), x + 39, gy - 45 + (still ? 0 : Math.floor(time * 1.2) % 2));
  Q(-4, -72, 104, 17, INK); for (let i = 0; i < 102; i++) { const pale = Math.floor(i / 9) % 2; Q(i - 3, -71, 1, pale ? 13 : 15, pale ? '#fff1d0' : '#38c7c0'); } Q(12, -68, 8, 7, '#ff8fb8'); Q(71, -66, 7, 6, GOLD);
  Q(17, -88, 62, 15, INK); Q(18, -87, 60, 13, '#a06bf0'); text(g, 'Flea market', x + 48, gy - 80, 13);
  Q(2, -22, 92, 22, INK); Q(3, -21, 90, 5, '#f2b872'); Q(3, -16, 90, 16, '#d63d3f'); for (let i = 0; i < 90; i += 10) Q(3 + i, -16, 5, 16, '#b8302f');
  at('teapot', 4, -36); at('clock', 20, -36); at('bear', 60, -37); at('cactus', 76, -37); at('painting', -14, -18, 20); at('shoebox', 92, -17, 20); at('boot', 104, -32);
  // which table it is
  const up = -114 + (still ? 0 : Math.round(Math.sin(time * 3) * 1.4)); Q(86, up, 28, 26, INK); Q(87, up + 1, 26, 24, '#fff'); Q(98, up + 26, 4, 3, INK); Q(99, up + 25, 2, 3, '#fff'); at(t.id, 88, up + 1, 24);
}
/** One more bench and one more lamp for every level, along the whole street and beside the kiosk. Longer streets repeat them. */
const hasBench = (s: State, i: number) => i % 5 < s.kiosk.benches, hasLamp = (s: State, i: number) => i % 4 < s.kiosk.lamps;
function streetLamp(f: Frame, x: number, gy: number) {
  const { g } = f; g.drawImage(lamp(), x, gy - 58); if (timeOfDay(f.hour) == 'day') return;
  for (const [r, a] of [[17, .1], [11, .16], [7, .2]] as const) { g.globalAlpha = a; oval(g, x + 7, gy - 51, r, r, '#ffe08a'); } g.globalAlpha = .13; oval(g, x + 7, gy + 5, 22, 6, '#ffe08a'); g.globalAlpha = 1;
}

/** Whoever is at the counter. Once there is somebody to hire they are fast asleep, until they are paid. */
function clerk(f: Frame, i: number, x: number, gy: number, apron: string) {
  const { g, state: s, time, still } = f, sleeping = asleep(s, i);
  g.drawImage(person({ ...STAFF[i]!.look, apron }, sleeping ? ASLEEP : 0), x + 122, gy - 32 + (still ? 0 : sleeping ? Math.round(Math.sin(time * 1.3 + i) * .5 + .5) : Math.floor(time * 1.5 + i) % 2));
  R(g, x + 118, gy - 14, 28, 14, INK); R(g, x + 119, gy - 13, 27, 13, '#b8743a'); R(g, x + 119, gy - 13, 27, 2, '#f2b872');
  if (sleeping) for (let n = 0; n < 3; n++) { const q = still ? (n + .5) / 3 : (time * .22 + n / 3 + i * .4) % 1; g.globalAlpha = Math.min(1, (1 - q) * 2.5, q * 8); outlined(g, q < .3 ? 'z' : 'Z', x + 139 + q * 13, gy - 29 - q * 25, 11 + Math.round(q * 9)); g.globalAlpha = 1; }
  if (staffOffered(s)) f.hits.push([x + 115, gy - 40, 38, 46, () => f.taps.staff(i)]);
}

function shelf(f: Frame, i: number, j: number, x: number, gy: number) {
  const { g, state: s, time, still, dt } = f, d = s.depts[i]!, sh = d.shelves[j]!, p = deptDef(d).products[j]!, H = 9, top = gy - H;
  R(g, x - 13, top - 1, 26, H + 2, INK); R(g, x - 12, top, 24, H, '#d9b98a'); R(g, x - 12, top, 24, 3, sh.open ? GRADES[sh.grade]!.color : '#fff1d0');
  if (sh.open) { const full = orderSize(d, p); R(g, x - 9, gy - 4, 18, 3, '#0004'); R(g, x - 9, gy - 4, Math.round(18 * Math.min(1, sh.stock / full)), 3, sh.stock < full * .25 ? '#e8344e' : '#1f9d63'); }
  g.globalAlpha = sh.open ? sh.stock > 0 ? 1 : .28 : .2; g.drawImage(art(p.id, sh.grade), x - 12, top - 22); g.globalAlpha = 1;
  if (!sh.open) { R(g, x - 5, top - 11, 10, 8, INK); R(g, x - 3, top - 14, 6, 4, INK); R(g, x - 2, top - 13, 4, 3, '#fff1d0'); R(g, x - 1, top - 9, 2, 3, GOLD); }
  const coming = comingTo(d, j);
  if (coming) { R(g, x - 13, top - 27, 26, 5, INK); R(g, x - 12, top - 26, 24, 3, '#fff'); R(g, x - 12, top - 26, Math.round(24 * (1 - coming.left / coming.total)), 3, '#3aa7f0'); }
  f.hits.push([x - 16, top - 28, 33, H + 30, () => f.taps.dept(i)]);
  if (sh.crate) {
    const key = i + ':' + j, fall = Math.min(1, (f.fx.crates.get(key) ?? 1) + dt * 3); f.fx.crates.set(key, fall);
    g.drawImage(art('crate'), x - 12, Math.round(top - 21 + (fall < 1 ? -(1 - fall) * 26 : still ? 0 : -Math.abs(Math.sin(time * 4)) * 3)));
    f.crateHits.push([x - 15, top - 30, 30, H + 30, (px, py) => f.taps.unpack(i, j, px, py)]);
  } else if (f.fx.shelving.has(i + ':' + j)) { const t = f.fx.shelving.get(i + ':' + j)!; g.drawImage(art('crate'), x - 12, Math.round(top - 21 - Math.max(0, 1 - t * 3) * 26)); }
  else if (sh.open && !sh.stock && !coming && vanFree(d)) { bubble(g, x, top - 16, '', '#ffe08a'); g.drawImage(outOfStock(), x - 8, top - 35); }
}

function customer(f: Frame, a: Actor, x: number, y: number) {
  const { g } = f, walking = a.mode == 'in' || a.mode == 'out';
  R(g, x - 6, y - 1, 12, 2, '#0003'); g.save(); g.translate(x, y - 25); if (a.dir < 0) g.scale(-1, 1); g.drawImage(person(a.look, walking ? 1 + Math.floor(a.step) % 2 : 0), -9, 0); g.restore();
  if (a.broken && a.mode != 'out') g.drawImage(art(a.broken, a.grade), x + 1, y - 19, 18, 18); if (a.bought) g.drawImage(art(a.bought, a.grade), x - 8, y - 41, 16, 16);
  // browsers only leave unhappy when the whole shop is sold out; everyone else was not helped
  if (a.grumpy) g.drawImage(a.kind == 'browse' ? soldOut() : grumpy(), x - 8, y - 43 + (f.still ? 0 : Math.floor(a.step) % 2));
}

export function drawStreet(f: Frame) {
  const { g, w, h, state: s, time, still, crowd, hits, taps } = f, cam = Math.round(f.cam), gy = h - GROUND, X = (x: number) => Math.round(x - cam), n = s.depts.length;
  backdrop({ ...f, cam }, gy);
  if (X(GARAGE + 4) > -112) garage(f, X(GARAGE + 4), gy);
  if (kioskOpen(s) && X(GARAGE) > 0) { const x = X(GARAGE - 64); kiosk(f, x, gy); if (hasBench(s, 0)) g.drawImage(art('benches'), x - 23, gy - 21); if (hasLamp(s, 0)) streetLamp(f, x - 35, gy); }
  if (marketKnown(s) && X(STALL) > -120) fleaMarket(f, X(STALL), gy);
  s.depts.forEach((d, i) => {
    const def = deptDef(d), x = X(i * LOT), rising = f.fx.building?.dept == i ? f.fx.building.t : 1;
    if (x > w || x < -180) return;
    if (rising < 1) { g.save(); g.beginPath(); g.rect(x, gy - 230, 160, 230); g.clip(); g.drawImage(building(d.id, def.colors), x, gy - 230 + Math.round((1 - rising) * 230)); g.restore(); if (!still) for (let q = 0; q < 9; q++) oval(g, x + Math.random() * 160, gy - Math.random() * 10, 7, 6, '#fff'); return; }
    g.drawImage(building(d.id, def.colors), x, gy - 230); SHOP_ART[d.id]?.live?.(g, x, gy, time, still, timeOfDay(f.hour) == 'night'); hits.push([x, gy - 215, 160, 215, () => taps.dept(i)]);
    const sw = def.name.length * 5.6 + 14; R(g, x + 80 - sw / 2, gy - 67, sw, 15, INK); R(g, x + 81 - sw / 2, gy - 66, sw - 2, 13, def.colors.trim); text(g, def.name, x + 80, gy - 59, 13);
    // a find on show has a case of its own
    const find = inWindow(s, i); if (find) { R(g, x + 65, gy - 51, 28, 27, INK); R(g, x + 66, gy - 50, 26, 25, GOLD); R(g, x + 68, gy - 48, 22, 21, '#fff6df'); g.drawImage(art(find.product, FOUND), x + 67, gy - 50); }
    // drawn last, so that the snoring floats in front of the tree
    d.shelves.forEach((_, j) => shelf(f, i, j, x + 32 + j * 33, gy));
    g.drawImage(tree(), x + 148, gy - 56); clerk(f, i, x, gy, def.colors.trim); if (!i) { g.drawImage(art('cat'), x + 134, gy - 28, 16, 16); hits.push([x + 135, gy - 32, 20, 24, () => taps.cat()]); }
    if (hasBench(s, i)) g.drawImage(art('benches'), x + 151, gy - 21); if (hasLamp(s, i)) streetLamp(f, x - 1, gy);
    for (const o of d.orders) if (o.left < 4) g.drawImage(van(), Math.round(x + vanX(o.shelf) - o.left / 4 * 260), gy + 14 + (still ? 0 : Math.floor(time * 8) % 2));
  });
  if (s.band && (s.band.tour || cardsHere(s.band)) && X(MAILBOX) > -30) mailbox(f, X(MAILBOX), gy);
  for (const v of f.fx.vans) g.drawImage(v.bus == null ? van() : bus(v.bus), Math.round(X(v.x) + Math.max(0, v.t - .6) ** 2 * 40), gy + 14 + (still ? 0 : Math.floor(time * 8) % 2));
  // the empty lot
  const next = nextDepartment(s), lot = X(n * LOT);
  if (lot < w && hasLot(s)) {
    g.globalAlpha = timeOfDay(f.hour) == 'night' ? .16 : .34; g.drawImage(outline((next ?? NEXT_LOT)!.id), lot, gy - 230); g.globalAlpha = 1;
    for (let i = 0; i < 13; i++) { R(g, lot + 2 + i * 12, gy - 24, 9, 24, INK); R(g, lot + 3 + i * 12, gy - 23, 7, 23, '#f2b872'); } R(g, lot, gy - 17, 160, 4, INK); R(g, lot, gy - 16, 160, 2, '#d9924a');
    if (next) {
      const famous = fameLevel(s.fame) >= next.level; sign(g, next.name, 'Build ' + money(next.cost), lot + 80, gy - 74, 104, famous && s.cash >= next.cost ? '#1f9d63' : '#5f5578');
      if (!famous) { R(g, lot + 58, gy - 95, 44, 22, INK); R(g, lot + 60, gy - 93, 40, 20, '#f4f1ff'); g.drawImage(art('fame'), lot + 62, gy - 91, 16, 16); text(g, String(next.level), lot + 88, gy - 82, 15, '#7a3fd0'); }
    } else sign(g, NEXT_LOT!.name, 'Coming soon', lot + 80, gy - 74, 104, '#5f5578');
    hits.push([lot, gy - 200, 160, 200, () => taps.build()]);
  }
  // a mat marks each free waiting spot; people standing at a shop are behind those walking past
  s.depts.forEach((d, i) => { for (const x of crowd.openMats(i)) g.drawImage(mat(d.id), X(i * LOT + x) - MAT_W / 2, gy + 3); });
  const standing = (a: Actor) => a.mode == 'look' || a.mode == 'ask', depth = (a: Actor) => a.mode == 'look' ? 6 : standing(a) ? 9 : 11 + a.lane;
  for (const a of [...crowd.actors].sort((a, b) => depth(a) - depth(b))) { const x = X(a.x); if (x > -20 && x < w + 20) customer(f, a, x, gy + depth(a)); }
  for (const a of crowd.actors) if (a.mode == 'ask') {
    const x = X(a.x), color = mood(1 - a.wait / a.limit, a.asker ? '#ffe08a' : a.visitor ? '#fff3b8' : a.kind == 'fix' ? '#a06bf0' : '#fff');
    bubble(g, x, gy - 13 + (still ? 0 : Math.round(Math.sin(time * 5) * 1.4)), a.asker ? 'paper' : a.visitor ? 'star' : a.kind == 'fix' ? 'note' : '?', color); hits.push([x - 16, gy - 39, 32, 54, () => taps.serve(a)]);
  }
  hits.push(...f.crateHits);
  // bubbles that point to whatever is waiting off screen
  for (const side of [-1, 1] as const) { const call = callFrom(s, crowd, side, f.cam, w); if (call) callBubble(f, side, call, Math.max(40, gy - 111)); }
}
