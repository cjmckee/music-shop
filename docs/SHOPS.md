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

Its musician is Wim. Seven goals follow the Brass ones.

**When the robots got there, in minutes played, when it was built.** The newest times are in the last section.

| Player | Brass | Woodwind | Saxophone | All eight shops bought |
|---|---|---|---|---|
| Plays constantly, helps | 69 | 124 | 154 | 710 |
| Plays constantly, never helps | 113 | 194 | 229 | 1,041 |
| 10 minutes, then 3 every 45 | 46 | 73 | 91 | 274 |

## Keys, Electronic, Folk and Orchestra, as built

Products, clues, repairs, musicians and goals are in `src/content/shops/`. Each shop has one musician, eight in all: see `docs/band/README.md`.

## The pace of the whole street

**Every shop needs both cash and a Fame Level.** The shops earn the cash, and the band is the fast way to the fame. The sign on the empty lot shows both, and turns green once both are met. In minutes played, from `npm run balance`:

| Shop | Cost | Fame Level | Plays constantly, helps | Never helps | 10 minutes, then 3 every 45 | Helps, but ignores the band |
|---|---|---|---|---|---|---|
| Percussion | $3,200 | 4 | 15 | 25 | 14 | 15 |
| Brass | $25,000 | 8 | 65 | 105 | 45 | 69 |
| Woodwind | $90,000 | 12 | 127 | 194 | 58 | 167 |
| Keys | $220,000 | 15 | 196 | 289 | 76 | 320 |
| Electronic | $450,000 | 18 | 255 | 378 | 100 | 728 |
| Folk | $900,000 | 21 | 340 | 517 | 124 | 1,606 |
| Orchestra | $1,900,000 | 24 | 405 | 602 | 136 | 3,672 |
| Everything bought | | | 604 | 917 | 190 | 3,673 |

With a band, the level comes up to about 25 minutes before the cash, so neither is a long wait by itself. Without one, fame is a wall from Keys on. This includes everything in [docs/upgrades/README.md](upgrades/README.md). `tests/balance.test.ts` and `tests/pace.test.ts` hold the game to it within 20%. `npx vite-node tools/pace.ts 0` prints when each level is reached and when each shop opens, for one kind of player.

**More fame brings more people.** Each Fame Level brings 4% more customers who want help, and every two levels put one more person on the street, on top of the 5% faster sales.

**Eight venues for eight shops.** The town hall, county fair and concert hall follow the music club, at 235, 288 and 384 minutes for a constant player. Setlist slots four and five cost $150,000 and $600,000, and a sixth stage spot costs $800,000 at Fame Level 18. The best possible band reaches Sound 141, or more with amps and signed instruments, and the concert hall asks 138 for 5 stars.

**Fame Level 4 now takes 250 fame, not 340,** because the first fame goal was the slowest stretch of the first half hour.

On hold: fame that pays actively, such as better tips, bigger orders, or a band member pulling a crowd to the shop that sells their instrument.

### Decided after the review

- **The band is essential.** Players push forward on both cash and fame, so the fame levels stay as they are, even though ignoring the band becomes a wall from Keys on.
- **Players who check in now and then are held back by cash only.** Their shows run while they are away, so the fame is always there first. That is fine.
- **The length stays, and there is no ending yet.** Add more over time if it is needed.
