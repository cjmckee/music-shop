/** A background song. The file is in public/music/. */
export interface Track { id: string; title: string; file: string }

// Any number of songs works. The order here is only how Settings lists them: they play shuffled.
export const TRACKS: Track[] = [
  { id: 'marimba-marinade', title: 'Marimba Marinade', file: 'marimba-marinade.mp3' },
  { id: 'hound-dog-jazz', title: 'Hound Dog Jazz', file: 'hound-dog-jazz.mp3' },
  { id: 'hopeful-with-felt', title: 'Hopeful with Felt', file: 'hopeful-with-felt.mp3' },
  { id: 'hoppy-jazzy-modern-nonsense', title: 'Hoppy Jazzy Modern Nonsense', file: 'hoppy-jazzy-modern-nonsense.mp3' },
  { id: 'boardwalk-in-rio', title: 'Boardwalk in Rio', file: 'boardwalk-in-rio.mp3' },
];

/** The license asks for this credit, and for saying what was changed. Settings always shows it. */
export const CREDIT = {
  artist: 'Tim Kulig', site: 'timkulig.com', siteUrl: 'https://timkulig.com/',
  license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/', changes: 'Volume evened out and trimmed.',
};
