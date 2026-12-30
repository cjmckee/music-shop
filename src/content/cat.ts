// The cat on the first counter runs the place. It explains something once, at the moment the question comes up, and never what a
// goal already teaches. One or two short sentences and one button. Everything it says has to be true on the screen behind it.

export interface Tip {
  text: string;
  /** What the player says back, on the button. */
  reply: string;
  /** What it is about, lit up on the screen: a CSS selector, or the first crates in the garage. */
  at?: string;
}

/** Told once to somebody who has never played, one card after the other. On the second, music comes from the garage. */
export const OPENING: Tip[] = [
  { text: 'Welcome to Music Alley. You run the shop. I run you.', reply: 'Yes, boss' },
  { text: 'Sell instruments and get famous. Fame opens more shops, and one day the garage. I hear music in there at night.', reply: 'Open the shop' },
];

export const CRATES = 'crates';
/** Saves remember these ids. When each one is told is in tipNow in src/game.ts. */
export const TIPS = {
  /** On the Band tab, after the first show. */
  stars: { text: 'A louder band gets more stars: better instruments, better songs, more practice.', reply: 'Louder. Got it', at: '.band .loud' },
  /** Before the first songwriting game, which waits. */
  jam: { text: 'Tap a color when it reaches the line. Tapping wildly makes it worse. I have paws. I know.', reply: 'I am ready', at: '.pads' },
  /** The first song to leave the setlist. */
  album: { text: 'The oldest song makes room and goes on an album. Five make one, and every album makes every show more famous.', reply: 'Goodbye, old song', at: '.kept' },
  /** The first time a full setlist has more than one song, and one of them is marked. */
  queue: { text: 'The dashed song is next to go. Oldest first, even a hit. I am older than all of them, and yet I stay.', reply: 'Of course you do', at: '.set .out' },
  /** The first star a song loses. */
  tired: { text: 'Songs get tired after a few shows. So do I. Write a new one.', reply: 'Sleep well', at: '.tired' },
  /** The first pass, on the Band tab. */
  pass: { text: 'A fan sent a pass. It buys a box, and boxes make the band louder. I prefer them empty.', reply: 'One box, please', at: '.band .loud' },
  /** The first time two boxes at the sound check can be joined, most often with the second one in hand. */
  join: { text: 'You have two of these! Put one on the other and it gets better. Level 3 is the best there is, not counting me.', reply: 'Join them', at: '#sheet .pair' },
  /** With two boxes on the board and nothing in hand. */
  move: { text: 'Nothing is glued down. Move a box and watch its number. I do this with glasses.', reply: 'Let me try', at: '#sheet .rack' },
  /** The first musician the stage has no room for. */
  sofa: { text: 'Somebody is on my sofa. Move a crate and they fit on the stage.', reply: 'Sorry about your sofa', at: CRATES },
  /** The first time somebody could play something their shop has run out of. */
  stock: { text: 'Everybody plays what their own shop sells. Out of stock there? Then they cannot have one. No stock, no solo.', reply: 'I will order more', at: '#sheet .sold-out' },
  /** At the flea market, once the first thing has been lifted. */
  dig: { text: 'Less dust means you are close. Do not try this at home. You would never stop.', reply: 'Keep digging', at: '.junk button:disabled' },
  /** The first find, until one has a place. The player has to pick one of the two. */
  find: { text: 'A rare find! There is only one. Let the band play it to get louder, or show it in the window to sell more.', reply: 'Let me pick', at: '.homes' },
  /** The first song that is ready while somebody better is resting. */
  finish: { text: 'Whoever is on stage finishes the song. Send up your best.', reply: 'Best ones up', at: '.two .gold' },
  /** The first show that makes people want what the band played. */
  rush: { text: 'They want what the band just played. Fill those shelves, quickly.', reply: 'On my way', at: '.rush' },
  /** The first notes on the goals page. */
  board: { text: 'People pin favors here. Do the ones you like. They pay.', reply: 'Let me see', at: '.pinned' },
} satisfies Record<string, Tip>;
export type TipId = keyof typeof TIPS;
/** The first show nearly always gets one star. Then the cat has an opinion about that as well. */
export const ONE_STAR = 'One star. Fair. A louder band gets more: better instruments, better songs, more practice.';

/** The opening is remembered next to the tips. */
export const OPENED = 'opening';
export const TOLD: Record<string, true> = Object.fromEntries([OPENED, ...Object.keys(TIPS)].map(id => [id, true]));
/** For somebody who taps the cat when there is no goal left to help with. */
export const NOTHING_LEFT = 'You have done everything I asked. I will think of something.';
