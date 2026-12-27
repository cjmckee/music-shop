# City venues and tours

**Status: built, waiting for the owner to try it before it goes live.** The rules are in `src/sim/tours.ts`, every route and postcard in `src/content/tours.ts`, the venues in `src/content/venues.ts`, and the pictures in `src/art/cards.ts` and `src/art/tours.ts`.

![Tours](tours.png) ![On the way](away.png) ![A postcard](card.png) ![The Book](cards.png) ![Several levels at once](levels.png)

## Fame levels never end

The list stopped at level 26, and after that fame did nothing. Now the steps go on at 40% more each time, further than anybody will get.

- Each level keeps its use: everything sells 5% faster and 4% more customers come.
- The number of people walking on the street stops growing at level 26, for slow phones.
- Somebody who jumps several levels at once sees them as one celebration. A single level stays a short message.
- Fame from a million on is written short: 27.7M.

## Three venues

| Venue | Crowd | Time | Sound for 1 to 5 stars | Fame, 1 star | Cash, 1 star |
|---|---|---|---|---|---|
| Stadium | 40,000 | 75 min | 0, 128, 134, 141, 148 | 450,000 | $1.1 million |
| Radio session | 500,000 | 90 min | 0, 142, 149, 157, 166 | 1.4 million | $3.3 million |
| Festival | 1,000,000 | 2 h | 0, 160, 165, 172, 178 | 4.5 million | $11 million |

The tour bus and Gus make these shorter, as they do today. The first was going to be a theater, but the concert hall already holds 10,000 people.

**Changed on December 27,** because [songs wear out](../songs/README.md) now. A finished player who writes one song between shows has about 22 stars left in the setlist, and 25 only by writing several. **Measured** with everything else money can buy, and the loudest stage:

| Finds | Sound at 22 stars | Stadium | Radio | Festival | Sound at 25 stars | Festival |
|---|---|---|---|---|---|---|
| None | 154 | 5 stars | 3 | 1 | 165 | 3 |
| All common and rare ones | 159 | 5 | 4 | 1 | 169 | 3 |
| And two legendary ones | 167 | 5 | 5 | 3 | 178 | 5 |
| All 24 | 180 | 5 | 5 | 5 | 192 | 5 |

**The list of shows** has the five newest venues. Older ones follow below them while a goal asks for them, or while only they bring a flea market table that still holds something.

The stadium opens with 4 stars at the concert hall. Somebody who had those before version 17 has to get them once more, because the save does not know.

So hits and finds both lead to the festival, and nobody needs a perfect setlist.

## Three tours

| Route | Time | Opens with 4 stars at | Fame of | Running joke |
|---|---|---|---|---|
| Around the lake | 2 h | Music club | 1.5 shows | A duck |
| Coast to coast | 8 h | County fair | 4 shows | They keep forgetting Moe |
| The long way home | 24 h | Stadium | 10 shows | A cat that looks just like yours |

- **They open early, on purpose.** At first they opened with the three biggest venues, but then players who only look in got their first tour after buying everything. Those stars open the next venue too, so existing players get the tours they have earned at once.
- **It pays by the player's best show,** whatever that is at the time, so an early route never gets worthless. That is always more than one show left waiting and less than playing all the time: with the bus and Gus, about 1.8, 7 and 21 festival shows fit in the same hours.
- The cash is that of one show, because the shops earn the money.
- A tour always takes the time on the button. The bus and Gus do not shorten it, so "back in the morning" can be relied on.
- Everybody goes along. Until they are back there are no shows, no changes to the stage and no flyers. Everybody learns as much as from one show, and a new genre counts. The shops, songwriting and gear carry on.
- **Two postcards a trip,** in order: one half way, in the mailbox beside the garage, and one with the band when it returns. So each route takes three trips to tell its story. After that it still pays.
- The Book gets a fourth page, Postcards, after *Albums*. *Collection* becomes *Finds*, so the four names fit.
- **A tour wears songs out like one show,** however long it is. Otherwise a day away would cost most of the setlist.

## Goals

*Go on a tour* comes right after 4 stars at the music club. At the end of the band's list: 4 stars at each of the four biggest venues, and all 18 postcards.

## The pace

**Measured** with the robot players, three runs each. The first two play all the time, so they have no use for tours.

| Robot | Around the lake | Coast to coast | The long way home | Everything bought | All postcards |
|---|---|---|---|---|---|
| Plays constantly, helps customers | 4 h | 6 h | 7 h | 9.5 h | - |
| Plays constantly, never helps | 5 h | 8 to 9 h | 10 to 12 h | 14.5 h | - |
| 3 minutes every 45 minutes | day 2 | day 2 | day 3 to 4 | day 3 | day 7 to 8 |
| 8 minutes, three times a day | day 6 to 7 | day 9 to 10 | day 17 to 23 | day 14 to 16 | day 20 to 26 |

- Buying everything takes about as long as before.
- For the short visits, a night on *Coast to coast* brings 4 times the fame of one show. For the constant players no tour is ever worth it.
