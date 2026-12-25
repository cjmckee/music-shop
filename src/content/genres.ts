// Genres: instruments that are worth more together. A show played with all of them on stage brings more cash and fame,
// and nothing else changes. In the order they become possible. tests/genres.test.ts checks the rules for a new one:
// never two products from one shop, never only favorites, and every product is in at least one.

export interface Genre {
  id: string; name: string;
  /** Products that must all be on stage. Never two from one shop, because each musician only plays what their own shop sells. */
  plays: string[];
}
export const GENRES: Genre[] = [
  { id: 'picnic', name: 'Picnic Punk', plays: ['ukulele', 'tambourine'] },
  { id: 'campfire', name: 'Campfire Pop', plays: ['acoustic', 'bongos'] },
  { id: 'garage', name: 'Garage Rock', plays: ['electric', 'drums'] },
  { id: 'elevator', name: 'Elevator Samba', plays: ['acoustic', 'bongos', 'trumpet'] },
  { id: 'parade', name: 'Lost Parade', plays: ['ukulele', 'drums', 'tuba'] },
  { id: 'school', name: 'School Metal', plays: ['electric', 'drums', 'recorder'] },
  { id: 'goat', name: 'Goat Polka', plays: ['trombone', 'clarinet', 'accordion'] },
  { id: 'lounge', name: 'Lounge Fever', plays: ['bongos', 'sax', 'grand'] },
  { id: 'robot', name: 'Robot Disco', plays: ['tambourine', 'melodica', 'drummachine'] },
  { id: 'swamp', name: 'Swamp Rave', plays: ['tuba', 'synth', 'banjo'] },
  { id: 'noise', name: 'Noise Complaint', plays: ['tambourine', 'trombone', 'decks', 'bagpipes'] },
  { id: 'train', name: 'Sad Train', plays: ['acoustic', 'recorder', 'harmonica', 'violin'] },
  { id: 'tuxedo', name: 'Tuxedo Punk', plays: ['electric', 'clarinet', 'grand', 'cello'] },
  { id: 'harp', name: 'Heavy Harp', plays: ['electric', 'drums', 'synth', 'harp'] },
];
export const GENRE: Record<string, Genre> = Object.fromEntries(GENRES.map(g => [g.id, g]));

/** Share added to the cash and fame of a show, by how many instruments the genre takes. */
export const GENRE_PAY: Record<number, number> = { 2: .1, 3: .2, 4: .3 };
export const genrePay = (g: Genre) => GENRE_PAY[g.plays.length]!;
