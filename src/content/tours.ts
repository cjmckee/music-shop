// Long trips the player sends the band on and forgets about. To change a postcard, change it here and its picture in src/art/cards.ts.

export interface Card { from: string; text: string }
export interface Route {
  id: string; name: string; hours: number;
  /** 4 stars at this venue open it, together with the next venue. */
  opens: string;
  /** The fame of this many of the player's best shows. The cash is always that of one. */
  shows: number;
  /** On the garage door while they are away. */
  sign: [string, string]; cards: Card[];
}
/** Each route has a running joke, told in order. Every trip brings two postcards, one half way and one when they are back, until there are none left. */
export const ROUTES: Route[] = [
  { id: 'lake', name: 'Around the lake', hours: 2, opens: 'club', shows: 1.5, sign: ['Round the', 'lake'], cards: [
    { from: 'dot', text: 'The lake is very round. A duck is looking at us.' },
    { from: 'gus', text: 'I named the duck Karen. My tuba is also Karen. It is tense.' },
    { from: 'vee', text: 'The duck came to the show. It had a ticket. I checked.' },
    { from: 'moe', text: 'The duck is on the poster now. Above us.' },
    { from: 'cosima', text: 'The duck bowed for eleven minutes. I only do ten.' },
    { from: 'gus', text: 'The duck is driving. It is going fine.' }] },
  { id: 'coast', name: 'Coast to coast', hours: 8, opens: 'fair', shows: 4, sign: ['Gone', 'far'], cards: [
    { from: 'dot', text: 'We forgot Moe at the gas station. He did not notice either.' },
    { from: 'vee', text: 'Moe was at the motel before us. He has the good room.' },
    { from: 'gus', text: 'Forgot Moe again. We went back. He sold us a cactus.' },
    { from: 'fergus', text: 'Moe missed the show. We used a cardboard one. It got flowers.' },
    { from: 'dot', text: 'Everybody is on the bus. We counted twice. Moe is driving behind us.' },
    { from: 'moe', text: 'I am at the sea. Has anybody seen the band?' }] },
  { id: 'long', name: 'The long way home', hours: 24, opens: 'stadium', shows: 10, sign: ['Back', 'one day'], cards: [
    { from: 'wim', text: 'We met a cat that looks just like yours.' },
    { from: 'dot', text: 'Same cat, other country. It has a hat now.' },
    { from: 'vee', text: 'The cat has a name tag now. It says NOT YOUR CAT. That settles it.' },
    { from: 'gus', text: 'We called the shop to ask about your cat. The cat answered.' },
    { from: 'cosima', text: 'We asked the cat for the way home. It knows. It will not say.' },
    { from: 'seraphina', text: 'The cat got home before us. Please act surprised.' }] },
];
export const ROUTE: Record<string, Route> = Object.fromEntries(ROUTES.map(r => [r.id, r]));
export const ALL_CARDS = ROUTES.reduce((n, r) => n + r.cards.length, 0);
