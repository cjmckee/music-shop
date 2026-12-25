# Lineup bonuses: genres

**Status: the rules are approved, the names and lineups are not yet. Not built.** This is the last piece of M3 in [the plan](../PLAN.md). The screens are drawn by `screens.ts` with the game's own art, and the list of genres is in `genres.ts`.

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
| Beach Nap | ukulele, tambourine | +10% | Percussion |
| Campfire Pop | acoustic guitar, bongos | +10% | Percussion |
| Garage Rock | electric guitar, drum kit | +10% | Percussion |
| Elevator Samba | acoustic guitar, bongos, trumpet | +20% | Brass |
| Lost Parade | ukulele, drum kit, tuba | +20% | Brass |
| School Metal | electric guitar, drum kit, recorder | +20% | Woodwind |
| Goat Polka | trombone, clarinet, accordion | +20% | Keys |
| Lounge Fever | bongos, sax, grand piano | +20% | Keys |
| Robot Disco | trumpet, melodica, drum machine | +20% | Electronic |
| Swamp Rave | tuba, synth, banjo | +20% | Folk |
| Haggis House | tambourine, trombone, decks, bagpipes | +30% | Folk |
| Sad Train | acoustic guitar, recorder, harmonica, violin | +30% | Orchestra |
| Very Serious Music | trumpet, clarinet, grand piano, cello | +30% | Orchestra |
| Heavy Harp | electric guitar, drum kit, synth, harp | +30% | Orchestra |

Some grow into others: add a trumpet to *Campfire Pop* and it becomes *Elevator Samba*.

## Finding them

1. A new button in the band's panel opens the list. It shows every genre whose shops are all open, newest first.
2. A genre that has not been played yet has no name. The instrument from the newest shop is in color, and the others are shadows.
3. With the right instruments on stage, the button lights up with **?** and the bonus, before anyone leaves.
4. The name is revealed when the band comes back.
5. From then on **Set up** puts that lineup on stage with one tap, takes the instruments from the shelves, and fills the other spots with whoever adds the most Sound. It is greyed out while the band is away, when something is out of stock, or when the stage is too small.

## What the robots say

Minutes played, the middle of five runs. Today is before the arrow and genres after it. The robots pick whatever pays the most fame a minute, but take a chance to open a new venue first.

| Player | Orchestra | Concert hall | Everything bought |
|---|---|---|---|
| Plays constantly, helps | 448 → 438 | 384 → 383 | 628 → 643 |
| Plays constantly, never helps | 657 → 661 | 539 → 558 | 926 → 973 |
| 10 minutes, then 3 every 45 | 148 → 151 | 136 → 136 | 202 → 201 |
| 10 minutes, then 8 three times a day | 258 → 250 | 234 → 234 | 376 → 370 |

- **The game keeps its length,** within about 5%. That is roughly how much the robots vary anyway.
- **Genres are used, but not always.** After the first few shows, the constant player that helps has one on stage in 70 to 90% of shows.
- **No genre may use only favorites.** In a first version *Beach Nap* was ukulele and bongos, which the founders hold anyway. It was on in half of all shows, so it was a default and not a choice.
- *Beach Nap* is still the most played, in 28% of shows for the constant player and 39% for the one who checks in. The robots only use what is in stock and never go looking for something new. People will. Watch this in a playtest.

## Building it

| Step | What | Done when |
|---|---|---|
| 1 | The rules, the save, and robots that choose a genre | Tests are green and the pace is within 20% of the tables |
| 2 | The button, the list, and the review | A genre can be found and seen on a 360 x 600 screen |
| 3 | *Set up*, and the goals | One tap puts a genre on stage |

- **Rules:** `genreOf` takes the products on stage. `reward` in `src/sim/band.ts` multiplies by its bonus, so the list of venues shows the higher pay by itself. The lineup cannot change during a show, so nothing extra is saved with it.
- **Save version 13:** the band gets a list of the genres it has played, empty at first. Unknown names are dropped.
- **Goals for the band:** *Play a genre* after the backyard party, *Find 5 genres* after the corner bar, *Find every genre* at the end. The first two move older saves along, as version 10 did.
- **Tests to add:** never two instruments from one shop, never only favorites, every product is in at least one genre, and only the biggest one counts.
- **Small screens:** the button takes a row in the band's panel. Check it at 360 x 600 with a setlist of five songs.

`prototype.diff` is a rough version for repeating the numbers, never meant to ship. In a **copy** of the project from commit 0600789:

```
git apply docs/genres/prototype.diff
npx vite-node tools/try.ts 0 genres v            # players 0, 1, 4 and 5 are in the table
NOGENRE=1 npx vite-node tools/try.ts 0 today
```

## Settled with the owner

- **A genre pays more cash and fame,** not Sound.
- **The list gives hints:** one instrument in color and the rest as shadows.
- **Parked:** a result of its own for every genre. It is a lot of content to write, so not in this version.

## Waiting for the owner

- **The names and lineups.**
