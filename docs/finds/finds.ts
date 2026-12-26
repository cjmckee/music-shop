import type { Pen } from '../../src/art/draw.ts';

// The 24 finds as proposed: one for each instrument in the game, in street order. This becomes src/content/finds.ts, and the
// colors and odd details become part of src/art. Names and lines wait for the owner's yes.

export type Rarity = 'common' | 'rare' | 'legendary';
export const RARITY: Record<Rarity, { name: string; color: string; sound: number; window: number; price: number }> = {
  common: { name: 'Common', color: '#5f5578', sound: 4, window: 5, price: 25_000 },
  rare: { name: 'Rare', color: '#2a78c8', sound: 5, window: 10, price: 500_000 },
  legendary: { name: 'Legendary', color: '#d63d3f', sound: 6, window: 15, price: 10_000_000 },
};
/** paint: colors that take the place of the instrument's own, in the order of its finish. detail: something odd, drawn on top, for the legendary ones. */
export interface Find { product: string; rarity: Rarity; name: string; line: string; paint: string[]; detail?: (p: Pen) => void }

const INK = '#2b2140', GOLD = '#ffc53d';
export const FINDS: Find[] = [
  { product: 'ukulele', rarity: 'legendary', name: 'The Sad Ukulele', line: 'The only one ever made. The factory has apologized.', paint: ['#6f8fd0', '#4a66a8', '#c3d4f7', '#8d88a5'],
    detail: p => { p.r(10, 17, 1, 1, INK); p.r(13, 17, 1, 1, INK); p.r(17, 17, 2, 3, '#7dd3f8'); p.r(18, 16, 1, 1, '#7dd3f8'); } },
  { product: 'acoustic', rarity: 'common', name: 'The Campfire Guitar', line: 'Slightly toasted. So was the singer.', paint: ['#a8683a', '#5f3a2a', '#3b2a2a'] },
  { product: 'electric', rarity: 'rare', name: 'Exhibit B', line: 'Used as evidence eleven times. It won once.', paint: ['#ff8a3c', '#c95a1e', '#ffd0a0', '#fff6b0'] },
  { product: 'tambourine', rarity: 'common', name: 'The Backup Tambourine', line: 'It is in every photo. Nobody knows whose it was.', paint: ['#a06bf0', '#ffd0f0'] },
  { product: 'bongos', rarity: 'legendary', name: 'The Moon Bongos', line: 'Left on the moon by mistake. Somebody went back for them.', paint: ['#c6cde2', '#8d95b0', '#dfe4f2', '#a4abc4'],
    detail: p => { for (const [x, y] of [[5, 13], [8, 16], [15, 15], [18, 19]] as const) { p.r(x, y, 2, 2, '#8d95b0'); p.r(x, y, 1, 1, '#6d7590'); } p.r(17, 3, 1, 7, '#8d88a5'); p.r(18, 3, 4, 3, '#ff6a5a'); } },
  { product: 'drums', rarity: 'rare', name: 'The Quiet Drum Kit', line: 'Never played. The neighbors took turns guarding it.', paint: ['#b8a58a', '#8a7558', '#fff1d0'] },
  { product: 'trumpet', rarity: 'common', name: 'The 5 AM Trumpet', line: 'Thrown out of a window. Then out of a better window.', paint: ['#ff9a5c', '#c9603a', '#ffd0a8'] },
  { product: 'trombone', rarity: 'rare', name: 'The Elevator Trombone', line: 'Got stuck on the fourth floor. So did everyone else.', paint: ['#58b7a5', '#2f8073', '#b8f0e0'] },
  { product: 'tuba', rarity: 'legendary', name: 'The Apology Tuba', line: 'Comes with a note. The note is not enough.', paint: ['#e88aa8', '#b8567a', '#ffd0dc'],
    detail: p => { p.r(13, 15, 9, 7, '#fff'); p.r(14, 17, 6, 1, '#8d88a5'); p.r(14, 19, 4, 1, '#8d88a5'); p.r(16, 13, 2, 3, '#d63d3f'); } },
  { product: 'recorder', rarity: 'legendary', name: 'The First Recorder', line: 'Nine thousand years old. It already knew Hot Cross Buns.', paint: ['#d9d2bd', '#a89f85', '#8a8068', '#ebe5d2'],
    detail: p => { p.r(10, 13, 1, 2, '#6b6350'); p.r(11, 14, 1, 1, '#6b6350'); p.r(8, 20, 3, 2, '#58b75a'); p.r(13, 5, 3, 1, '#58b75a'); p.r(15, 6, 1, 3, '#3a9455'); p.r(14, 16, 2, 1, '#58b75a'); } },
  { product: 'clarinet', rarity: 'common', name: 'The Polite Clarinet', line: 'Squeaks, and then says sorry.', paint: ['#2f6f8a', '#5fa8c4', '#24566c', '#fff1d0'] },
  { product: 'sax', rarity: 'rare', name: 'The Midnight Sax', line: 'Only plays in the rain. It brings its own rain.', paint: ['#4a5fc0', '#2f3d8a', '#a8b8ff'] },
  { product: 'melodica', rarity: 'common', name: 'The Soup Melodica', line: 'Somebody used it as a straw. The soup was tomato.', paint: ['#e8544e', '#ffb0a0', '#a82f2f', '#fff1d0'] },
  { product: 'accordion', rarity: 'common', name: 'The Sleepy Accordion', line: 'It snores in G. Please do not wake it before ten.', paint: ['#5a6fc0', '#a8b8f0', '#33407a', '#fff1d0'] },
  { product: 'grand', rarity: 'rare', name: 'The Haunted Grand', line: 'Plays by itself at night. It needs lessons.', paint: ['#b9b4d6', '#dcd8f0', '#fff', '#7fe8d8'] },
  { product: 'drummachine', rarity: 'common', name: 'The Late Drum Machine', line: 'Always half a beat behind. It blames the traffic.', paint: ['#c9b48a', '#ebdcb8', '#8a7550'] },
  { product: 'synth', rarity: 'legendary', name: 'The One-Button Synth', line: 'Nobody is allowed to press it. Somebody will.', paint: ['#d8d4e8', '#fff', '#8d88a5'],
    detail: p => { p.r(3, 8, 18, 9, '#eceaf6'); p.r(3, 16, 18, 1, '#b8b2cc'); p.r(7, 9, 10, 7, GOLD); p.e(12, 12.5, 4.2, 3, '#a82f2f'); p.e(12, 11.8, 4.2, 2.6, '#e8344e'); p.r(10, 10, 2, 1, '#ff9aa8'); } },
  { product: 'decks', rarity: 'rare', name: 'The Wedding Decks', line: 'Forty weddings. Asked to turn it down at thirty-nine.', paint: ['#ffd0e0', '#fff', '#d98aa8'] },
  { product: 'harmonica', rarity: 'common', name: 'The Pocket Harmonica', line: 'Went through the wash six times. Too clean for the blues.', paint: ['#a5d8ff', '#5a9fd8', '#fff', '#fff1d0'] },
  { product: 'banjo', rarity: 'common', name: 'The Goat Banjo', line: 'One careful owner. He was a goat.', paint: ['#7fae4a', '#d8d4e8', '#a8683a', '#6b4030'] },
  { product: 'bagpipes', rarity: 'rare', name: 'The Lake Bagpipes', line: 'Found at the bottom of a lake, where somebody had put them.', paint: ['#2f8a8a', '#1d5560', '#8fe0c0', '#4a4a3a', '#d8f0e0'] },
  { product: 'violin', rarity: 'common', name: 'The Second Violin', line: 'It is fine. It has always been fine. Do not ask about the first.', paint: ['#a5c46a', '#6f8f3e', '#5b4a2a'] },
  { product: 'cello', rarity: 'rare', name: 'The First Class Cello', line: 'Four times around the world. It always gets the window.', paint: ['#4a7fd0', '#2f5aa0', '#c9803f'] },
  { product: 'harp', rarity: 'legendary', name: 'The Getaway Harp', line: 'Stolen in 1911, very slowly.', paint: ['#3b3350', '#2b2140', '#8d88a5'],
    detail: p => { for (const x of [3.5, 11.5]) { p.e(x, 21, 3, 2.8, '#2b2140'); p.e(x, 21, 1.4, 1.4, '#d8d4e8'); } p.r(1, 12, 3, 1, '#fff'); p.r(0, 15, 3, 1, '#fff'); p.r(1, 18, 3, 1, '#fff'); } },
];

export interface Table { id: string; name: string; price: number; /** How often each rarity turns up, in percent: when the player finds the treasure, and otherwise. */ found: Record<Rarity, number>; grabbed: Record<Rarity, number>; /** Where a show with 4 or 5 stars brings a flyer for this table. */ venues: string[] }
export const TABLES: Table[] = [
  { id: 'shoebox', name: 'Shoebox', price: 50_000, found: { common: 80, rare: 20, legendary: 0 }, grabbed: { common: 95, rare: 5, legendary: 0 }, venues: ['coffee', 'bar'] },
  { id: 'clearance', name: 'Garage clearance', price: 1_000_000, found: { common: 20, rare: 80, legendary: 0 }, grabbed: { common: 50, rare: 50, legendary: 0 }, venues: ['club', 'hall', 'fair'] },
  { id: 'estate', name: 'Estate sale', price: 20_000_000, found: { common: 0, rare: 40, legendary: 60 }, grabbed: { common: 0, rare: 75, legendary: 25 }, venues: ['concert'] },
];
/** Stars that bring a flyer. Taps on a table, and its size. */
export const FLYER_STARS = 4, TAPS = 5, SIZE = 5;
/** The Collector pays this many times the price tag. */
export const COLLECTOR_PAYS = 3;
export const COLLECTOR = { name: 'The Collector', look: { skin: '#f0b083', hair: '#f4f1ff', style: 3, top: '#7a1f35', legs: '#3b3350' }, lines: ['I do not play. I own.', 'I have a room for this. The room has a guard.', 'Do not touch it. Now touch it, so I can see how much I mind.'], thanks: ['Magnificent. Nobody will ever hear it again.', 'It goes between the other two I never look at.'] };
