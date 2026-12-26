# Goals page

**Status: proposal, waiting for the owner. Nothing here is in the game.** The screens are in [screens.ts](screens.ts), and every text is in [goals.ts](goals.ts). Run `npm run dev` and open `/docs/goals/screens.html`.

Decided by the owner: the guided goals stay as they are, side goals refill when done, requests wait for the player, both pay cash and fame, and the page lives in the Book tab. A new side goal takes three hours, and the texts stay.

![Before a find](early.png) ![The goals page](full.png) ![The collection](finds.png) ![A request](request.png)

## Three sorts of goals

| | Guided goals | Side goals | Requests |
|---|---|---|---|
| What for | Show the way forward | A reason to look after one shop, or try another stage | A small story with one exact setup |
| How many at once | One each for shop, band and Book | Three | One |
| New one | Straight away | 3 hours after the last one in that place | Somebody walks up about once a day, when none is open |
| Pays | As today | Half of the goal for opening the newest shop | Three times a side goal |
| Can be turned down | No | Yes, and the place stays empty for 3 hours | Yes |

- The Book tab appears when the third shop opens, with the goals in it, so the first goals stay simple.
- With the first find, a switcher joins at the top: **Goals** and **Collection**. The Book always opens on Goals, except from *Into the Book* after a dig, which goes to the collection. Later pages can join the switcher.
- The bar above the tabs is not shown in the Book, because the page already lists every goal.
- Nothing runs out. A count such as *Sell 30 tubas* starts when the note goes up, and goes on while the player is away.
- Side goals only ask for what this player can do now: shops, venues, musicians and instruments they have. Never the same kind twice at once.
- The bar above the tabs keeps showing the guided goal. A dot on the Book tab, and on Goals in the switcher, says when something can be claimed.

## Pay

| Shops open | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|
| Side goal | $1,500 | $7,500 | $20,000 | $40,000 | $100,000 | $250,000 |
| Request | $4,500 | $22,500 | $60,000 | $120,000 | $300,000 | $750,000 |

Fame is a tenth of a show with 4 stars at the best venue that is open, and three times that for a request.

**Measured** with one robot of each kind that finishes every side goal at once, which is more than a person can do. Requests were not part of it.

| | Orchestra opens, today | With side goals | All shops complete, today | With side goals |
|---|---|---|---|---|
| Plays constantly | 6.4 h | 6.6 h | 9.8 h | 9.7 h |
| 3 minutes every 45 | Day 1.6 | Day 1.6 | Day 2.6 | Day 2.5 |
| 8 minutes, three times a day | Day 10 | Day 8.5 | Day 15 | Day 14 |

The last player gains the most, because goals fill the board between visits. Check this again with several robots when the rules are real.

Tried first and dropped: paying for minutes of sales. Ten minutes brought the last player to the end on day 6.

**Weak spot:** somebody who has bought everything has no use for the pay until step 3 of [the plan](../next/README.md) gives fame a purpose again.
