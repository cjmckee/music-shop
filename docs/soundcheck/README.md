# Sound check: the band's Sound as a small puzzle

**Status: built in v0.6.0.** Boxes are in `src/content/boxes.ts`, the rules in `src/sim/soundcheck.ts` and the screen in `src/ui/soundcheck.tsx`. The version to try that came before it is in the git history.

**Decided by the owner:**

- [Passes](../ideas/fame.md#backstage-passes) are the currency: **one for every fame level from 6 on, never more.** Each brings one box.
- Moving boxes around is the game, and Sound and the venues are worked out anew around it.
- Boxes may be about 40% of the Sound, to start with.
- **The board never changes by itself.** Another genre or instrument changes what the boxes add, and putting that right is part of the puzzle.
- **Two boxes of level 1 join into level 2, and two of level 2 into level 3,** which is the top. The second step costs twice as much as the first, and every box has its own steps.
- Three spares for a pass is a fair trade.
- The cat explains it, joining too.
- Players from before get a pass for every level they have reached, and keep every venue they have opened.
- Venues after the festival can wait for a later update.
- Places are nearly square, a little larger than a box, and turn green when something in hand can go there.

<img src="pass.png" width="240" alt="The Band tab, with a pass on the Sound button"> <img src="offer.png" width="240" alt="Three boxes to choose from"> <img src="board.png" width="240" alt="Six rows with sixteen boxes, and a full shelf"> <img src="hand.png" width="240" alt="A box in hand, with every empty place in green and Join on its twin">

## How Sound is worked out

**The board is the whole sum.** Every row starts with what that person brings and ends with a number, and those numbers together are the Sound.

| | Before | Now |
|---|---|---|
| Skill and instrument | Added up | The number a row starts with |
| Setlist | 5% of everything for each star | 5% for each star too, but already in that first number |
| Boxes | - | Added after it, so +3 on a box is always 3 Sound |
| Amps | +2 Sound for each level | **A third place in one more row for each level.** There are six levels now, one for each row, and the sixth costs $4M |

- Boxes stand outside the setlist's percentage on purpose. Inside it, a box was worth more than twice what it said. It also means that *3 more for the next star* can be worked out in the head.
- Three parts of the game each have their share: cash buys instruments and amps, time and luck bring songs, fame brings boxes.

## The boxes

22 of them. They turn up from fame level 6 on, simple ones first. What happens with two of the same is under [joining](#joining-and-running-out-of-space).

| What matters | Boxes |
|---|---|
| **The instrument's shop** | One for each of the eight shops, such as *Cowbell* and *Plunger*: +1, or +3 for its own |
| **The person** | *Toy amp*: +3 on a shop's cheapest instrument, or +1. *Speaker tower*: the same for the most expensive one. *Spotlight*: as much as their charm. *Jukebox*: +3 for somebody in the genre, or nothing |
| **The place** | *Big plug*: +3 in the first place, or +1. *Big finish*: +2 for every box before it. *Long cable*: +2 for every empty place in its row. *Goose*: +7, or nothing when something touches it |
| **The boxes around it** | *Echo*: repeats the box before it. *Mirror*: repeats the box above it. *Power strip*: +1 for every box that touches it. *Splitter*: half of the row so far, for the row below. *Fuzz*: +4, and -1 for the rows above and below. *Choir*: +1 for every different shop box on the board |

- It works the way people read: along the row, then on to the next one.
- **A copy cannot be copied.** Before that rule, walls of echoes and mirrors added up to +478.
- Cheap instruments, charm and genres matter for Sound now, too.

## Joining, and running out of space

- **The same box and the same level join.** Level 2 takes two boxes, level 3 takes four, and then it stops. It frees a place and cannot be undone.
- **What it will do is on the screen first:** with a box in hand that has a match, the line below the shelf shows the next level.
- **Every box has its own steps:**

| Boxes | Level 1 | Level 2 | Level 3 |
|---|---|---|---|
| The eight shop boxes, *Big plug*, *Toy amp*, *Speaker tower* | +3, or +1 | +6, or +2 | +10, or +3 |
| *Jukebox* | +3, or nothing | +6 | +10 |
| *Goose* | +7, or nothing | +12 | +18 |
| *Fuzz*, always with -1 for both neighbors | +4 | +7 | +11 |
| *Big finish*, for every box before it | +2 | +3 | +5 |
| *Long cable*, for every empty place | +2 | +4 | +6 |
| *Power strip*, for every box that touches it | +1 | +2 | +3 |
| *Spotlight* and *Choir* | Charm, or shop boxes | and 3 more | and 6 more |
| *Echo* and *Mirror* | Repeat | 1.5 times | Twice |
| *Splitter* | Half | Three quarters | All |

- The slow ones are slow on purpose. When every box simply doubled, a copy of a doubled box doubled again, and some boards reached +511. Now the most is +163.
- Also tried: every extra box is a level, so three make level 3. Boxes became more than half of the Sound, and somebody who never moves a box did nearly as well as somebody who does.
- **Six spares fit on the shelf.** They add nothing there, and trade places with the board at any time.
- **A new box goes straight into the hand,** so everything it can do is green at once, with *Join* on its twin. Tapping anything else leaves it on the shelf.
- **With a full shelf** the button says so and offers the trade: pick any three spares, get one pass. Nobody can get stuck, because a full shelf always has three, and passes wait for as long as it takes.

<img src="trade.png" width="240" alt="Three of six spares picked to trade for a pass">

## What the cat says

In the form the game has already (`src/content/cat.ts`): a card, one button and a light on what it is about, once.

| When | The cat | The player | Lit up |
|---|---|---|---|
| The first pass | A fan sent a pass. It buys a box, and boxes make the band louder. I prefer them empty. | One box, please | The Sound button on the Band tab |
| Two boxes can be joined for the first time | You have two of these! Put one on the other and it gets better. Level 3 is the best there is, not counting me. | Join them | The match |
| Two boxes are plugged in | Nothing is glued down. Move a box and watch its number. I do this with glasses. | Let me try | The board |

<img src="join.png" width="240" alt="The cat about joining">

The shelf and trades have no tip. They come up days later, and the button says it: *Shelf full, trade 3 for a pass*.

The first one waits while the band is at the door or a song is finished.

## On the screen

- **The board is the sheet behind the Sound button.** It replaces the list of what Sound is made of. Before fame level 6 it shows only the people.
- **The board stays as it is when people change.** Rows are places on the stage. Whoever comes in takes the row of whoever left, and rows without anybody go quiet and keep their boxes.
- People can trade rows, by dragging or with two taps. The button below somebody leads to their instruments and back.
- **It can be changed while the band is away.** The stars of a show are settled when the band leaves.
- **A closed place says what opens it.** The next one is gold with an amp on it. A tap on any of them says which Amps level it takes, with a button to the upgrades, and closing those leads back to the board.
- People and boxes sit on raised tiles, so they look like something to pick up.
- The three boxes of a pass stay the same until one is kept, so closing the panel is no way to draw again.
- The boxes on the spots of the stage that are not open yet are called *crates* now.

## The venues

The Sound for 4 stars. The first targets were too low for a new band, so the owner asked for 20 to 25% more.

| Venue | Before boxes | First targets | Built in v0.6.0 | More than the first |
|---|---|---|---|---|
| Backyard party | 16 | 24 | 29 | 21% |
| Coffee shop | 31 | 50 | 61 | 22% |
| Corner bar | 50 | 79 | 96 | 22% |
| Music club | 76 | 126 | 148 | 17% |
| Town hall | 89 | 148 | 181 | 22% |
| County fair | 107 | 178 | 217 | 22% |
| Concert hall | 127 | 212 | 248 | 17% |
| Stadium | 141 | 226 | 267 | 18% |
| Radio session | 157 | 250 | 286 | 14% |
| Festival | 172 | 270 | 304 | 13% |

**Why it eases off at the end.** With 22% more everywhere, the festival was out of reach for a long time. Nearly every place on the board is taken by then, so a new box adds less.

### Since the genre boosts

The [boosts of the genres](../genres/README.md#the-boosts) make the band louder, and with the targets above the festival opened on day 18 instead of day 25.5. So they went up a little. The Sound for 4 stars:

| Bar | Club | Town hall | Fair | Concert hall | Stadium | Radio | Festival |
|---|---|---|---|---|---|---|---|
| 98 | 152 | 187 | 225 | 257 | 278 | 298 | 307 |

**Measured again,** the middle of six runs, in days for somebody who looks in three times a day:

| | Town hall | Concert hall | Stadium | Festival | 4 stars there | Shops complete |
|---|---|---|---|---|---|---|
| Before the boosts | 8.0 | 11.4 | 16.2 | 25.5 | 28.0 | 15.0 |
| With them | 8.0 | 11.1 | 16.1 | 23.5 | 28.5 | 15.0 |

## The pace

**Measured** with the robots in `tools/bots.ts`, which now spend their passes, join, trade and move boxes. Days until a venue opens, for somebody who looks in three times a day. The last column places every box where it helps most and never touches it again, and is a single run.

| Venue | Before boxes | Now | Never moves a box |
|---|---|---|---|
| Coffee shop | 2.0 | 2.3 | 2.3 |
| Corner bar | 3.3 | 4.3 | 4.0 |
| Music club | 4.3 | 5.3 | 5.3 |
| Town hall | 5.5 | 7.5 | 8.3 |
| County fair | 7.3 | 9.3 | 10.0 |
| Concert hall | 8.0 | 11.3 | 12.0 |
| Stadium | 11.5 | 15.3 | 16.3 |
| Radio session | - | 19.3 | 20.5 |
| Festival | - | 24 | 28 |

- **The shops keep their pace.** All of them are complete on day 15.0, and it was 14.3.
- 4 stars at the festival take until day 26. 5 stars need finds and a better board than the robots build.

In minutes played, as the tests in `tests/balance.test.ts` and `tests/pace.test.ts` hold them, within 20%:

| Player | Woodwind | Orchestra | Concert hall | Shops complete |
|---|---|---|---|---|
| Plays constantly, helps | 127 | 429 | 512 | 639 |
| Plays constantly, never helps | 185 | 611 | 738 | 930 |
| Every 45 minutes | 64 | 139 | 178 | 202 |
| Three times a day | 90 | 226 | 274 | 362 |

## Still open

- **After the festival,** more Sound does nothing. Venues without an end are for a later update.
- **Is it still fun after two weeks?** Robots cannot say.
