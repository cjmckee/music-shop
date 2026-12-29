# Sound check: the band's Sound as a small puzzle

**Status: proposal from December 29, 2026, with a version to try. Nothing here is in the game.** Every name, text and number can still change.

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

<img src="7-play.png" width="240" alt="A box in hand, with every empty place in green and Join on its twin">

**To try it:** `npx vite`, then open `/docs/soundcheck/play.html`. *New band* starts at the backyard party with three passes. *Big band* is six people at the county fair with 16 sensible boxes that all fell off and were put back at random, and four passes. Tap somebody to change their instrument, and the genre with it.

## How Sound is worked out

**The board is the whole sum.** Every row starts with what that person brings and ends with a number, and those numbers together are the Sound.

| | Today | Proposed |
|---|---|---|
| Skill and instrument | Added up | The number a row starts with |
| Setlist | 5% of everything for each star | 5% for each star too, but already in that first number |
| Boxes | - | Added after it, so +3 on a box is always 3 Sound |
| Amps | +2 Sound for each level | **More places in every row,** from two to three |

- Boxes stand outside the setlist's percentage on purpose. Inside it, a box was worth more than twice what it said, and that is why the [first pictures](#the-first-pictures) were far too strong. It also means that *3 more for the next star* can be worked out in the head.
- Three parts of the game each have their share: cash buys instruments and amps, time and luck bring songs, fame brings boxes.

## The boxes

22 of them. They turn up from fame level 6 on, simple ones first. What happens with two of the same is under [joining](#joining-and-running-out-of-space).

| What matters | Boxes |
|---|---|
| **The instrument's shop** | One for each of the eight shops, such as *Cowbell* and *Plunger*: +1, or +3 for its own |
| **The person** | *Toy amp*: +3 on a shop's cheapest instrument, or +1. *Speaker tower*: the same for the dearest. *Spotlight*: as much as their charm. *Jukebox*: +3 for somebody in the genre, or nothing |
| **The place** | *Big plug*: +3 in the first place, or +1. *Big finish*: +2 for every box before it. *Long cable*: +2 for every empty place in its row. *Goose*: +7, or nothing when something touches it |
| **The boxes around it** | *Echo*: repeats the box before it. *Mirror*: repeats the box above it. *Power strip*: +1 for every box that touches it. *Splitter*: half of the row so far, for the row below. *Fuzz*: +4, and -1 for the rows above and below. *Choir*: +1 for every different shop box on the board |

- It works the way people read: along the row, then on to the next one.
- **A copy cannot be copied.** Before that rule, walls of echoes and mirrors added up to +478.
- Cheap instruments, charm and genres matter for Sound now. Genres only pay a bonus today.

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

<img src="10-trade.png" width="240" alt="Three of six spares picked to trade for a pass">

## What the cat says

In the form the game has already (`src/content/cat.ts`): a card, one button and a light on what it is about, once.

| When | The cat | The player | Lit up |
|---|---|---|---|
| The first pass | A fan sent a pass. It buys a box, and boxes make the band louder. I prefer them empty. | One box, please | The button |
| Two boxes can be joined for the first time | You have two of these! Put one on the other and it gets better. Level 3 is the best there is, not counting me. | Join them | The match |
| Two boxes are plugged in | Nothing is glued down. Move a box and watch its number. I do this with glasses. | Let me try | The board |

<img src="8-cat-pass.png" width="240" alt="The cat about the first pass"> <img src="9-cat-move.png" width="240" alt="The cat about moving boxes"> <img src="11-cat-join.png" width="240" alt="The cat about joining">

The shelf and trades have no tip. They come up days later, and the button says it: *Shelf full, trade 3 for a pass*.

In the game the first one belongs on the Band tab, with the light on the Sound button.

## The venues

**Measured** with simulated players who fill a board one pass at a time, the middle of 27 runs in three groups. What the band brings and when comes from the robots in `tools/bots.ts`, on the rules of v0.5.1. The first two columns with stars are the Sound for 4 stars, the others what each player gets.

| Venue | Passes by then | 4 stars today | 4 stars proposed | No boxes | Never moves a box | Moves them around |
|---|---|---|---|---|---|---|
| Backyard party | 3 | 16 | 24 | 2 | 4 | 4 |
| Coffee shop | 7 | 31 | 50 | 1 | 4 | 4 |
| Corner bar | 10 | 50 | 79 | 1 | 4 | 4 |
| Music club | 14 | 76 | 126 | 1 | 4 | 4 |
| Town hall | 17 | 89 | 148 | 1 | 4 | 4 |
| County fair | 20 | 107 | 178 | 1 | 4 | 4 |
| Concert hall | 27 | 127 | 212 | 1 | 4 | 4 to 5 |
| Stadium | 29 | 141 | 226 | 1 | 3 to 4 | 4 to 5 |
| Radio session | 33 | 157 | 250 | 1 | 3 | 4 to 5 |
| Festival | 38 | 172 | 270 | 1 | 1 to 2 | 4 to 5 |

- **Up to the concert hall, putting every box in its best place is enough.** After that, moving older boxes starts to pay.
- **Arranging matters.** The same boxes shuffled add well under half of what they add in good places.
- **Boxes are 40 to 49% of the Sound** from the coffee shop on.
- **The draw decides little.** Everybody who arranged got 4 stars up to the concert hall, and 25 of 27 at the festival.
- **The biggest number is often wrong.** In almost 6 of 10 draws, the best of three boxes was not the one with the biggest number on it.
- **The board fills up slowly.** 16 to 18 of the 18 places are taken at the festival, and most boxes are single or joined once, so there is a lot left to join.
- In 24 random starts of *Big band*, moving boxes alone got 4 stars 9 times, and with the four passes every time.

## Not solved yet

- **Changing how many are on stage.** Rows belong to places on the stage. Suggested: with fewer people, the lowest rows go quiet and keep their boxes.
- **Players from before** would open their passes one after the other, up to 40 or more, with their Sound low until they have. Suggested: a button that opens them one by one without leaving the board.
- **After the festival,** more Sound does nothing. Venues would have to go on without an end, as fame levels do.
- **The whole game's pace.** The robots have not played with boxes, only filled boards with the band they have today.
- On a 360 x 600 phone the version to try has to scroll by about 100 pixels, mostly for the tabs and the venue, which would not be on this screen in the game.

## The first pictures

Drawn before the rules above. The look and the way in still hold, the numbers do not: *Cowbell* was +2 and rows had four places.

<img src="1-band.png" width="240" alt="The Band tab, with a pass on the Sound button"> <img src="2-choose.png" width="240" alt="Three boxes to choose from"> <img src="3-board.png" width="240" alt="A row for Dot and one for Moe, with a cowbell"> <img src="4-show.png" width="240" alt="Two stars at the shop floor"> <img src="5-week.png" width="240" alt="Six rows with thirteen boxes"> <img src="6-close.png" width="240" alt="What the tuba's row adds up to">

## In this folder

| File | What it is |
|---|---|
| `rules.ts` | Every box, the sum and the venues, without any browser code |
| `measure.ts` | The simulated players: `npx vite-node docs/soundcheck/measure.ts 9` |
| `play.html`, `play.ts` | The version to try |
| `boxes.ts` | The drawings |
| `screens.ts`, `shoot.mjs` | The first pictures |
