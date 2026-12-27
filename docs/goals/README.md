# Goals page

**Status: live since December 26, 2026.** The texts are in `src/content/asks.ts`, the rules in `src/sim/board.ts` and the screens in `src/ui/board.tsx`.

Decided by the owner: the guided goals stay as they are, side goals refill when done, requests wait for the player, both pay cash and fame, and the page lives in the Book tab. A new side goal takes three hours, and the texts stay. Every goal shows what it pays and how far along it is in one format.

![Before a find](early.png) ![The goals page](full.png) ![The collection](finds.png) ![Somebody with a request](street.png) ![A request](request.png)

## Three sorts of goals

| | Guided goals | Side goals | Requests |
|---|---|---|---|
| What for | Show the way forward | A reason to look after one shop, or try another stage | A small story with one exact setup |
| How many at once | One each for shop, band and Book | Three | One |
| New one | Straight away | 3 hours after the last one in that place | Somebody walks up about once a day, when none is open |
| Pays | As today | Half of the goal for opening the newest shop | Three times a side goal |
| Can be turned down | No | Yes, and the place stays empty for 3 hours | Yes |

- The goals come to the Book when the third shop opens, so the first goals stay simple. The tab itself can be there earlier, with [albums](../songs/README.md) in it.
- With the first find, a switcher joins at the top: **Goals** and **Collection**. The Book always opens on Goals, except from *Into the Book* after a dig, which goes to the collection. Later pages can join the switcher.
- The bar above the tabs is not shown in the Book, because the page already lists every goal.
- Nothing runs out. A count such as *Sell 30 tubas* starts when the note goes up, and goes on while the player is away.
- Side goals only ask for what this player can do now: shops, venues, musicians and instruments they have. Never the same kind twice at once.
- The bar above the tabs keeps showing the guided goal. A dot on the Book tab, and on Goals in the switcher, says when something can be claimed.

- **One format for every goal,** on the page and in the bar above the tabs: its name, then cash and fame, then a bar with *2 of 14* when there is something to count. When it is done, *Claim* takes the place of the bar.
- Kinds take turns: never the one that was just there, and always at least one for the shops and one for the band.
- Nothing is asked for twice at once, also not by a side goal and a request.
- Whoever has a request stands in front of the Percussion shop until there is an answer, also after the game was closed. The first comes half an hour after the page opens, and the next 20 hours after a request is done or turned down. Everybody comes once before anybody comes again.

## Pay

| Shops open | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|
| Side goal | $1,500 | $7,500 | $20,000 | $40,000 | $100,000 | $250,000 |
| Request | $4,500 | $22,500 | $60,000 | $120,000 | $300,000 | $750,000 |

Fame is a tenth of a show with 4 stars at the best venue that is open, and three times that for a request.

**Measured** with one robot of each kind playing the real rules. It takes on every request, and picks the show that finishes a goal.

| | Orchestra opens, before | With the goals page | All shops complete, before | With the goals page | Goals paid |
|---|---|---|---|---|---|
| Plays constantly | 6.4 h | 6.5 h | 9.8 h | 9.7 h | 10 |
| 3 minutes every 45 | Day 1.6 | Day 1.6 | Day 2.6 | Day 2.5 | 23 |
| 8 minutes, three times a day | Day 10 | Day 8.5 | Day 15 | Day 14 | 34 |

The last player gains the most, because goals fill the board between visits.

Tried first and dropped: paying for minutes of sales. Ten minutes brought the last player to the end on day 6.

**Weak spot:** somebody who has bought everything has no use for the pay until step 3 of [the plan](../next/README.md) gives fame a purpose again.
