/** A background song. The file is in public/music/. */
export interface Track { id: string; title: string; file: string }

// Any number of songs works. The order here is only how Settings lists them: they play shuffled.
export const TRACKS: Track[] = [
  { id: 'queueing-up', title: 'Queueing Up', file: 'queueing-up.mp3' },
  { id: 'marimba-marinade', title: 'Marimba Marinade', file: 'marimba-marinade.mp3' },
  { id: 'hound-dog-jazz', title: 'Hound Dog Jazz', file: 'hound-dog-jazz.mp3' },
  { id: 'macleods-tiki-bar', title: "MacLeod's Tiki Bar", file: 'macleods-tiki-bar.mp3' },
  { id: 'hopeful-with-felt', title: 'Hopeful with Felt', file: 'hopeful-with-felt.mp3' },
];

/** The license asks for this credit, and for saying what was changed. Settings always shows it. */
export const CREDIT = {
  artist: 'Tim Kulig', site: 'timkulig.com', siteUrl: 'https://timkulig.com/',
  license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/', changes: 'Volume evened out and trimmed.',
};
