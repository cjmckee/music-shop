// The genres in the plan, in the order they become possible. Ready to move to src/content/. See README.md.
export interface Genre {
  id: string; name: string;
  /** Products that must all be on stage. Never two from one shop, because each musician only plays what their own shop sells. */
  plays: string[];
}
export const GENRES: Genre[] = [
  { id: 'nap', name: 'Beach Nap', plays: ['ukulele', 'tambourine'] },
  { id: 'campfire', name: 'Campfire Pop', plays: ['acoustic', 'bongos'] },
  { id: 'garage', name: 'Garage Rock', plays: ['electric', 'drums'] },
  { id: 'elevator', name: 'Elevator Samba', plays: ['acoustic', 'bongos', 'trumpet'] },
  { id: 'parade', name: 'Lost Parade', plays: ['ukulele', 'drums', 'tuba'] },
  { id: 'school', name: 'School Metal', plays: ['electric', 'drums', 'recorder'] },
  { id: 'goat', name: 'Goat Polka', plays: ['trombone', 'clarinet', 'accordion'] },
  { id: 'lounge', name: 'Lounge Fever', plays: ['bongos', 'sax', 'grand'] },
  { id: 'robot', name: 'Robot Disco', plays: ['trumpet', 'melodica', 'drummachine'] },
  { id: 'swamp', name: 'Swamp Rave', plays: ['tuba', 'synth', 'banjo'] },
  { id: 'haggis', name: 'Haggis House', plays: ['tambourine', 'trombone', 'decks', 'bagpipes'] },
  { id: 'train', name: 'Sad Train', plays: ['acoustic', 'recorder', 'harmonica', 'violin'] },
  { id: 'serious', name: 'Very Serious Music', plays: ['trumpet', 'clarinet', 'grand', 'cello'] },
  { id: 'harp', name: 'Heavy Harp', plays: ['electric', 'drums', 'synth', 'harp'] },
];
