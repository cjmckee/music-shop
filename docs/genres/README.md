# Lineup bonuses: genres

**Status: built.** This is the last piece of M3 in [the plan](../PLAN.md). The screens are drawn by `screens.ts` with the game's own art, and the genres are in `src/content/genres.ts`.

## In short

- Certain instruments on stage together make a **genre**, like tuba + synth + banjo for *Swamp Rave*.
- While that lineup is on stage, **the show pays more cash and fame.** Nothing else changes, and nothing is paid over time.
- There are 14 to find. Together they use all 24 instruments in the game.
- They are free. A genre costs Sound, because most of them ask somebody to put down their favorite.

![The band playing Swamp Rave](band.png) ![The list of genres](genres.png) ![A new genre in the review](review.png)

## What a genre does

| | |
|---|---|
| **When it works** | For a show played with all of its instruments on stage. Others may be on stage too |
| **What it changes** | The cash and fame of that show, paid when it is collected |
| **What it never changes** | Sales in the shops, Sound, stars, how long a show takes |
| **How much** | 2 instruments +10%, 3 instruments +20%, 4 instruments +30% |
| **With two at once** | Only the bigger one counts |

**Example:** 3 stars at the town hall pays $70,000. With *Swamp Rave* it pays $84,000.

**Why cash and fame, not Sound?** More Sound would be the same thing as better instruments, amps and songs, and by the concert hall there is already plenty. More pay makes a choice: the strongest band gets more stars and opens the next venue, and a genre earns more at a venue the band can already play. Losing a star costs about as much as a genre brings.

## The 14 genres

Never two instruments from one shop, because each musician only plays what their own shop sells.

| Genre | On stage | Bonus | Possible from |
|---|---|---|---|
| Picnic Punk | ukulele, tambourine | +10% | Percussion |
| Campfire Pop | acoustic guitar, bongos | +10% | Percussion |
| Garage Rock | electric guitar, drum kit | +10% | Percussion |
| Elevator Samba | acoustic guitar, bongos, trumpet | +20% | Brass |
| Lost Parade | ukulele, drum kit, tuba | +20% | Brass |
| School Metal | electric guitar, drum kit, recorder | +20% | Woodwind |
| Goat Polka | trombone, clarinet, accordion | +20% | Keys |
| Lounge Fever | bongos, sax, grand piano | +20% | Keys |
| Robot Disco | tambourine, melodica, drum machine | +20% | Electronic |
| Swamp Rave | tuba, synth, banjo | +20% | Folk |
| Noise Complaint | tambourine, trombone, decks, bagpipes | +30% | Folk |
| Sad Train | acoustic guitar, recorder, harmonica, violin | +30% | Orchestra |
| Tuxedo Punk | electric guitar, clarinet, grand piano, cello | +30% | Orchestra |
| Heavy Harp | electric guitar, drum kit, synth, harp | +30% | Orchestra |

Some grow into others: add a trumpet to *Campfire Pop* and it becomes *Elevator Samba*.

## Finding them

1. A new button in the band's panel opens the list. It shows every genre whose shops are all open, newest first.
2. A genre that has not been played yet has no name. The instrument from the newest shop is in color, and the others are shadows.
3. With the right instruments on stage, the button lights up with **?** and the bonus, before anyone leaves.
4. The name is revealed when the band comes back.
5. From then on **Set up** puts that lineup on stage with one tap, takes the instruments from the shelves, and fills the other spots with whoever adds the most Sound, but never with somebody who would turn it into another genre. It is greyed out while the band is away, when something is out of stock, or when the stage is too small.

## What the robots say

Minutes played, the middle of five runs: before genres, and with them built. The robots open the next venue whenever they can, and otherwise play whatever pays the most fame a minute. `npx vite-node tools/pace.ts 0 5` prints this for player 0, with the share of every genre.

| Player | Orchestra | Concert hall | Everything bought |
|---|---|---|---|
| Plays constantly, helps | 448 → 435 | 384 → 381 | 628 → 640 |
| Plays constantly, never helps | 657 → 637 | 539 → 528 | 926 → 971 |
| 10 minutes, then 3 every 45 | 148 → 151 | 136 → 136 | 202 → 208 |
| 10 minutes, then 8 three times a day | 258 → 258 | 234 → 226 | 376 → 378 |

- **The game keeps its length,** within about 5%.
- **No genre may use only favorites.** In a first version ukulele and bongos were one, which the founders hold anyway. It was on in half of all shows, so it was a default and not a choice.
- **Watch *Picnic Punk* in a playtest.** It is about a fifth of the shows for three of the robots, and half for the one that plays three times a day. Robots never go looking for something new. People will.

## What is built

| | Where |
|---|---|
| The genres and what they pay | `src/content/genres.ts` |
| Which one is on stage, and *Set up* | `playing`, `lineup` and `setUp` in `src/sim/band.ts` |
| The record in the band's panel, and the list | `BandPanel` and `GenresSheet` in `src/ui/band.tsx` |
| The tests | `tests/genres.test.ts` and `e2e/genres.spec.ts` |

- **Two genres as big as each other:** the one that has not been played yet counts, so it can be found.
- **An instrument that is out of stock** is faded in the list, so it is clear why *Set up* is grey.
- **Goals for the band:** *Find a genre* after the backyard party, *Find 5 genres* after the music club, and *Find all 14 genres* at the end. The second was planned after the corner bar, but with three shops there are only five to find.
- **Save version 13** has the genres played so far, and moves the band's goal along for the new ones.
- **On phones under 620 pixels tall** the band's panel is tighter, and the *Setlist* heading goes away once three slots are open, so all of them still fit.

**Adding a genre** is adding an entry to the list. The tests check it: one instrument from a shop, never only favorites, and the newest shop's instrument last, because that is the hint.

## Settled with the owner

- **A genre pays more cash and fame,** not Sound.
- **The list gives hints:** one instrument in color and the rest as shadows.
- **Parked:** a result of its own for every genre. It is a lot of content to write, so not in this version.
- **The names and lineups** in the table above.
