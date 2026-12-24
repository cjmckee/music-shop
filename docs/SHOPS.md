# The eight shops

**The first version has eight shops, and all eight are built.** The garage is extra and does not count. Prices and Fame Levels are set together in the pacing review below. To add another shop, see [ADDING_A_SHOP.md](ADDING_A_SHOP.md).

| | Shop | The building | Items, cheap to dear | The repair |
|---|---|---|---|---|
| 1 | Strings | A giant acoustic guitar | Ukulele, acoustic guitar, electric guitar | **Tune it up.** Stop the needle in the green |
| 2 | Percussion | A giant drum with crossed sticks | Tambourine, bongos, drum kit | **Tighten it up.** Hold, and let go in the green |
| 3 | Brass | A giant tuba | Trumpet, trombone, tuba | **Something is stuck.** Tap to blow it out |
| 4 | Woodwind | Giant pan pipes tied with vines, birds nesting in the top | Recorder, clarinet, saxophone | **It squeaks.** One hole leaks little puffs of air. Tap the right one |
| 5 | Keys | A grand piano on its end, with the lid open as a roof and keys for a front step | Melodica, accordion, grand piano | **A key is stuck.** Play along the keys and pull up the one that does not bounce back |
| 6 | Electronic | A giant synthesizer with glowing sliders and lights that dance at night | Drum machine, synthesizer, DJ decks | **It hums.** Turn the knob until the wobbly line goes flat |
| 7 | Folk | Giant tartan bagpipes that slowly breathe in and out | Harmonica, banjo, bagpipes | **It has been to a festival.** Rub off the mud |
| 8 | Orchestra | A giant golden harp with a red carpet, the grandest place on the street | Violin, cello, concert harp | **A string snapped.** Drag a new one from the peg to the bottom |

- **Every repair uses the hand differently:** stop, hold, tap fast, tap once, pull, turn, rub and drag. So a longer street stays fresh instead of repeating itself.
- **What the customer says always matches what is shown,** as at Brass. Birds, sheet music and a sandwich can all turn up inside a piano.
- **Each shop brings about three musicians,** and the sofa has room for all of them.
- **Folk and Orchestra are new.** The other three were already in [the plan](PLAN.md).

## Woodwind, as built

| Product | Buy | Sell | Batch | Delivery | One sells every | Unlock | First quality step |
|---|---|---|---|---|---|---|---|
| Recorder | $110 | $200 | 15 | 90 s | 15 s | Free | $2,400 |
| Clarinet | $480 | $850 | 12 | 12 min | 45 s | $50,000 | $10,000 |
| Saxophone | $1,900 | $3,300 | 10 | 20 min | 2:15 | $130,000 | $36,000 |

The shop costs $90,000 and its upgrades start at $6,000. Good holes sing a note and the leaky one hisses out a puff.

| Musician | Favorite | Skill | Limit | Charm | Joke | Quirk |
|---|---|---|---|---|---|---|
| Pip | Saxophone | 3 | 5 | 5 | Winks mid-solo. Has walked off a stage. | +15% fame |
| Opal | Clarinet | 4 | 5 | 2 | Taught by a snake. The snake was stricter. | Everyone learns x2 |
| Wim | Recorder | 1 | 5 | 4 | Only plays Hot Cross Buns. It is devastating. | +1 Sound per string player |

They answer posters from Fame Level 11. Seven goals follow the Brass ones.

**When the robots get there, in minutes played.** `tests/balance.test.ts` holds them to this within 20%.

| Player | Brass | Woodwind | Saxophone | Everything bought |
|---|---|---|---|---|
| Plays constantly, helps | 77 | 145 | 178 | 266 |
| Plays constantly, never helps | 124 | 222 | 258 | 378 |
| 10 minutes, then 3 every 45 | 52 | 88 | 100 | 132 |

## Keys, Electronic, Folk and Orchestra, as built

Products, clues, repairs, musicians and goals are in `src/content/shops/`. Prices follow Woodwind's pattern, each shop earning about 1.9 times the one before. There are 26 musicians in all, and with many shops open a musician's card shows the best instrument from each shop.

| Shop | Cost | Opens, constant player who helps | Never helps | Checks in |
|---|---|---|---|---|
| Keys | $220,000 | 210 min | 307 | 112 |
| Electronic | $500,000 | 288 | 420 | 140 |
| Folk | $1,100,000 | 381 | 559 | 175 |
| Orchestra | $2,500,000 | 492 | 723 | 211 |
| Everything bought | | 733 | 1,084 | 283 |

These are before the pacing review. `tests/balance.test.ts` checks up to Keys.

## To decide: the band does not pay for itself

The plan is that the shop earns the money and the band's fame speeds up the shop. Right now it does not: a constant player who ignores the band opens Woodwind at 131 minutes, and one who runs it opens it at 145. Posters and stage spots cost more than the extra Fame Levels bring in.

| Tried | Woodwind, with the band | Without it | Behind by |
|---|---|---|---|
| Today: 5% faster per level | 145 | 131 | 14 min |
| Cheaper posters, up to $8,000 | 144 | 131 | 13 min |
| 10% per level | 131 | 120 | 11 min |
| 10% per level and cheaper posters | 125 | 120 | 5 min |

Speeding up every Fame Level helps players without a band almost as much, because the shop earns fame too. A stronger fix would tie the speed to the band itself, such as a longer or bigger sales rush after a good show.

### Decided for the review

1. **Every new shop needs both: the cash and a Fame Level.** The shop earns the cash and the band is the fast way to the fame, so players have to progress in both. The empty lot shows the price and the level, and greys out until both are met. Brass at 8 and Woodwind at 12 are starting points: with a band, level 13 comes at about 145 minutes, and without one at about 256.
2. **More fame brings more people.** Today fame only makes stock sell faster by itself. More customers should come to the door, and the street should visibly fill up.

3. **Three more venues, eight in all to match the eight shops:** town hall, county fair and concert hall. Each follows the two rules for venues: 2 stars need more Sound than 4 stars at the one before, and its fame per minute is about 2.5 times higher.
4. **New ways to raise Sound, or nobody could earn stars there.** The best possible band reaches 89 today and the music club already asks 88 for 5 stars. Candidates: a fourth and fifth song in the setlist, and a sixth stage spot. Work out the best possible Sound with all eight shops first, and check that 4 stars can be reached at every venue.

On hold: fame that pays actively, such as better tips, bigger orders, or a band member pulling a crowd to the shop that sells their instrument.
