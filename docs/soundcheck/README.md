# Sound check: the band's Sound as a small puzzle

**Status: proposal from December 29, 2026, with a version to try. Nothing here is in the game.** Every name, text and number can still change.

Decided by the owner: [passes](../ideas/fame.md#backstage-passes) are the currency, what they buy has to last, and Sound and the venues may be worked out anew around this board. The owner leans towards passes from early on, on every fame level.

<img src="7-play.png" width="240" alt="Six people, with a box in most places">

**To try it:** `npx vite`, then open `/docs/soundcheck/play.html`. *New band* starts at the backyard party with three passes. *Big band* is six people at the county fair with 26 boxes put down at random.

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

**Measured** with simulated players who fill a board one pass at a time, the middle of 27 runs in three groups. What the band brings and when comes from the robots in `tools/bots.ts`, on the rules of v0.5.1. Passes: one for each level from 6 to 15, two from 16 to 25, three from 26 to 35, and so on. The columns with stars are the Sound for 4 stars, and what each player gets.

| Venue | Passes by then | 4 stars today | 4 stars proposed | No boxes | Never moves a box | Moves them around |
|---|---|---|---|---|---|---|
| Backyard party | 3 | 16 | 24 | 2 | 4 | 4 |
| Coffee shop | 7 | 31 | 50 | 1 | 4 | 4 |
| Corner bar | 10 | 50 | 79 | 1 | 4 | 4 |
| Music club | 18 | 76 | 131 | 1 | 4 | 4 |
| Town hall | 23 | 89 | 152 | 1 | 4 | 4 to 5 |
| County fair | 31 | 107 | 188 | 1 | 4 | 5 |
| Concert hall | 48 | 127 | 216 | 1 | 4 | 5 |
| Stadium | 57 | 141 | 245 | 1 | 2 to 3 | 5 |
| Radio session | 72 | 157 | 270 | 1 | 1 to 2 | 4 to 5 |
| Festival | 105 | 172 | 300 | 1 | 1 | 4 to 5 |

- **Up to the concert hall, putting boxes down anywhere sensible is enough.** The last three venues want a board that somebody has thought about.
- **Arranging matters.** The same boxes shuffled add about a third of what they add in good places.
- **Boxes are 40 to 50% of the Sound** from the coffee shop on.
- **The draw decides little.** From the coffee shop to the county fair, everybody who arranged got 4 stars.
- **The biggest number is often wrong.** A bit more than half of the time, the best of three boxes was not the one with the biggest number on it.
- In 12 random starts of *Big band*, moving boxes took it from 1 star to 4 or more eleven times, without a new box. The twelfth ended 3 Sound short.

## Not solved yet

- **Changing who is on stage.** The board fits one lineup. Suggested: it remembers itself for each lineup, so a genre comes back with the board it had.
- **Players from before** would open dozens of envelopes and find venues that ask for more. Suggested: they start with a board already filled, and keep every venue they have opened.
- **After the festival,** more Sound does nothing. Venues would have to go on without an end, as fame levels do.
- **The whole game's pace.** The robots have not played with boxes, only filled boards with the band they have today.
- On a 360 x 600 phone the version to try has to scroll by about 100 pixels.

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
