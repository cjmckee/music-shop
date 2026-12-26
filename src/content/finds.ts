// Rare finds: one particular instrument with a name and a story, for each of the 24 in the game, in street order. Their looks are in src/art/finds.ts.
// To change a name or a story, only this file has to change.

export type Rarity = 'common' | 'rare' | 'legendary';
export const RARITY: Record<Rarity, { name: string; color: string; /** In a musician's hands, in place of its quality. */ sound: number; /** How much faster a shop sells with one in its window, in percent. */ window: number }> = {
  common: { name: 'Common', color: '#5f5578', sound: 4, window: 5 },
  rare: { name: 'Rare', color: '#2a78c8', sound: 5, window: 10 },
  legendary: { name: 'Legendary', color: '#d63d3f', sound: 6, window: 15 },
};
export const RARITIES = Object.keys(RARITY) as Rarity[];

/** Known by the product it is, so there is never more than one for each. */
export interface Find { product: string; rarity: Rarity; name: string; line: string }

// Rules: the legendary ones are favorites, because the venues that come later count on it. Any other favorite has to be
// rare, because a common one would be no better than a signed one.
export const FINDS: Find[] = [
  { product: 'ukulele', rarity: 'legendary', name: 'The Sad Ukulele', line: 'The only one ever made. The factory has apologized.' },
  { product: 'acoustic', rarity: 'common', name: 'The Campfire Guitar', line: 'Slightly toasted. So was the singer.' },
  { product: 'electric', rarity: 'rare', name: 'Exhibit B', line: 'Used as evidence eleven times. It won once.' },
  { product: 'tambourine', rarity: 'common', name: 'The Backup Tambourine', line: 'It is in every photo. Nobody knows whose it was.' },
  { product: 'bongos', rarity: 'legendary', name: 'The Moon Bongos', line: 'Left on the moon by mistake. Somebody went back for them.' },
  { product: 'drums', rarity: 'rare', name: 'The Quiet Drum Kit', line: 'Never played. The neighbors took turns guarding it.' },
  { product: 'trumpet', rarity: 'common', name: 'The 5 AM Trumpet', line: 'Thrown out of a window. Then out of a better window.' },
  { product: 'trombone', rarity: 'rare', name: 'The Elevator Trombone', line: 'Got stuck on the fourth floor. So did everyone else.' },
  { product: 'tuba', rarity: 'legendary', name: 'The Apology Tuba', line: 'Comes with a note. The note is not enough.' },
  { product: 'recorder', rarity: 'legendary', name: 'The First Recorder', line: 'Nine thousand years old. It already knew Hot Cross Buns.' },
  { product: 'clarinet', rarity: 'common', name: 'The Polite Clarinet', line: 'Squeaks, and then says sorry.' },
  { product: 'sax', rarity: 'rare', name: 'The Midnight Sax', line: 'Only plays in the rain. It brings its own rain.' },
  { product: 'melodica', rarity: 'common', name: 'The Soup Melodica', line: 'Somebody used it as a straw. The soup was tomato.' },
  { product: 'accordion', rarity: 'common', name: 'The Sleepy Accordion', line: 'It snores in G. Please do not wake it before ten.' },
  { product: 'grand', rarity: 'rare', name: 'The Haunted Grand', line: 'Plays by itself at night. It needs lessons.' },
  { product: 'drummachine', rarity: 'common', name: 'The Late Drum Machine', line: 'Always half a beat behind. It blames the traffic.' },
  { product: 'synth', rarity: 'legendary', name: 'The One-Button Synth', line: 'Nobody is allowed to press it. Somebody will.' },
  { product: 'decks', rarity: 'rare', name: 'The Wedding Decks', line: 'Forty weddings. Asked to turn it down at thirty-nine.' },
  { product: 'harmonica', rarity: 'common', name: 'The Pocket Harmonica', line: 'Went through the wash six times. Too clean for the blues.' },
  { product: 'banjo', rarity: 'common', name: 'The Goat Banjo', line: 'One careful owner. He was a goat.' },
  { product: 'bagpipes', rarity: 'rare', name: 'The Lake Bagpipes', line: 'Found at the bottom of a lake, where somebody had put them.' },
  { product: 'violin', rarity: 'common', name: 'The Second Violin', line: 'It is fine. It has always been fine. Do not ask about the first.' },
  { product: 'cello', rarity: 'rare', name: 'The First Class Cello', line: 'Four times around the world. It always gets the window.' },
  { product: 'harp', rarity: 'legendary', name: 'The Getaway Harp', line: 'Stolen in 1911, very slowly.' },
];
export const FIND: Record<string, Find> = Object.fromEntries(FINDS.map(f => [f.product, f]));

/** The grade of an instrument that is a find, after SIGNED. Musicians can hold one, but it is never on a shelf. */
export const FOUND = 5;

/** What comes to town. Each has a picture in src/art/finds.ts. */
export interface Table { id: string; name: string; rarity: Rarity; price: number; /** Good shows here bring a flyer for it. */ venues: string[] }
export const TABLES: Table[] = [
  { id: 'shoebox', name: 'Shoebox', rarity: 'common', price: 50_000, venues: ['coffee', 'bar'] },
  { id: 'clearance', name: 'Garage clearance', rarity: 'rare', price: 1_000_000, venues: ['club', 'hall', 'fair'] },
  { id: 'estate', name: 'Estate sale', rarity: 'legendary', price: 20_000_000, venues: ['concert'] },
];
/** Stars that bring a flyer. */
export const FLYER_STARS = 4;
/** Digging: this many taps on a table this many things wide and deep. */
export const TAPS = 5, SIZE = 5;
/** What somebody pays who found it themselves, because the seller did not know it was there. */
export const FOUND_PRICE = .5;
