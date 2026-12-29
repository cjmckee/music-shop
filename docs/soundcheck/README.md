# Sound check: the band's Sound as a small puzzle

**Status: proposal from December 29, 2026, with a version to try. Nothing here is in the game.** Every name, text and number can still change.

**Decided by the owner:**

- [Passes](../ideas/fame.md#backstage-passes) are the currency: **one for every fame level from 6 on, never more.** Each brings one box.
- Moving boxes around is the game, and Sound and the venues are worked out anew around it.
- Boxes may be about 40% of the Sound, to start with.
- **The board never changes by itself.** Another genre or instrument changes what the boxes add, and putting that right is part of the puzzle.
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

22 of them. They turn up from fame level 6 on, simple ones first. Two of the same join into the next level, which adds more.

| What matters | Boxes |
|---|---|
| **The instrument's shop** | One for each of the eight shops, such as *Cowbell* and *Plunger*: +1, or +3 for its own |
| **The person** | *Toy amp*: +3 on a shop's cheapest instrument, or +1. *Speaker tower*: the same for the dearest. *Spotlight*: as much as their charm. *Jukebox*: +3 for somebody in the genre, or nothing |
| **The place** | *Big plug*: +3 in the first place, or +1. *Big finish*: +2 for every box before it. *Long cable*: +2 for every empty place in its row. *Goose*: +7, or nothing when something touches it |
| **The boxes around it** | *Echo*: again what the box before it added. *Mirror*: the same as the box above. *Power strip*: +1 for every box that touches it. *Splitter*: half of the row so far, for the row below. *Fuzz*: +4, and -1 for the rows above and below. *Choir*: +1 for every different shop box on the board |

- It works the way people read: along the row, then on to the next one.
- **A copy cannot be copied.** Before that rule, walls of echoes and mirrors beat everything, up to +478.
- Cheap instruments, charm and genres matter for Sound now. Genres only pay a bonus today.
- Three spare boxes can be traded for a new pass, so a bad draw is never wasted.

## The venues

**Measured** with simulated players who fill a board one pass at a time, the middle of 27 runs in three groups. What the band brings and when comes from the robots in `tools/bots.ts`, on the rules of v0.5.1. The first two columns with stars are the Sound for 4 stars, the others what each player gets.

| Venue | Passes by then | 4 stars today | 4 stars proposed | No boxes | Never moves a box | Moves them around |
|---|---|---|---|---|---|---|
| Backyard party | 3 | 16 | 24 | 2 | 4 | 4 |
| Coffee shop | 7 | 31 | 50 | 1 | 4 | 4 |
| Corner bar | 10 | 50 | 79 | 1 | 4 | 4 |
| Music club | 14 | 76 | 124 | 1 | 4 | 4 |
| Town hall | 17 | 89 | 146 | 1 | 4 | 4 |
| County fair | 20 | 107 | 177 | 1 | 4 | 4 |
| Concert hall | 27 | 127 | 207 | 1 | 3 to 4 | 4 |
| Stadium | 29 | 141 | 218 | 1 | 2 to 4 | 4 to 5 |
| Radio session | 33 | 157 | 236 | 1 | 2 to 4 | 5 |
| Festival | 38 | 172 | 255 | 1 | 1 to 3 | 4 |

- **Up to the county fair, putting every box in its best place is enough.** After that, moving older boxes starts to pay.
- **Arranging matters.** The same boxes shuffled add well under half of what they add in good places.
- **Boxes are about 40% of the Sound** from the coffee shop on.
- **The draw decides little.** Everybody who arranged got 4 stars up to the concert hall, and 23 of 27 at the festival.
- **The biggest number is often wrong.** In 6 of 10 draws, the best of three boxes was not the one with the biggest number on it.
- **The board fills up slowly.** 16 to 18 of the 18 places are taken at the festival, and most boxes are level 1 or 2, so there is a lot left to join.
- In 24 random starts of *Big band*, moving boxes alone got 4 stars 15 times, and with the four passes every time.

## Not solved yet

- **Changing how many are on stage.** Rows belong to places on the stage. Suggested: with fewer people, the lowest rows go quiet and keep their boxes.
- **Players from before** would get all their passes at once and find venues that ask for more. Suggested: they start with a board already filled, and keep every venue they have opened.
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
