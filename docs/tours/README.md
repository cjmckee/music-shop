# City venues and tours

**Status: proposal, waiting for the owner. Nothing here is in the game.** The screens are in [screens.tsx](screens.tsx), every text and number in [tours.ts](tours.ts), and the pictures in [cards.ts](cards.ts) and [art.ts](art.ts). Run `npm run dev` and open `/docs/tours/screens.html`.

![Tours](tours.png) ![On the way](away.png) ![A postcard](card.png) ![The Book](cards.png)

## Fame levels never end

The list stops at level 26 today. One show with 5 stars at the festival pays about 28 million fame, so stopping at level 40 (110 million) would last four shows. The steps go on at 40% more each time, without a last one.

- Each level keeps its use: everything sells 5% faster and 4% more customers come.
- The number of people walking on the street needs a limit, for slow phones.
- Somebody who jumps several levels at once sees them as one celebration. A single level stays a short message, as today.
- Fame from a million on is written short: 27.7M.

## Three venues

| Venue | Crowd | Time | Sound for 1 to 5 stars | Fame, 1 star | Cash, 1 star |
|---|---|---|---|---|---|
| Stadium | 40,000 | 75 min | 0, 130, 138, 147, 157 | 450,000 | $1.1 million |
| Radio session | 500,000 | 90 min | 0, 150, 158, 167, 177 | 1.4 million | $3.3 million |
| Festival | 1,000,000 | 2 h | 0, 170, 177, 184, 190 | 4.5 million | $11 million |

The tour bus and Gus make these shorter, as they do today. The first was going to be a theater, but the concert hall already holds 10,000 people.

**Measured** with everything money can buy, five songs with 5 stars and the loudest stage:

| Finds | Sound | Stadium | Radio | Festival |
|---|---|---|---|---|
| None | 165 | 5 stars | 3 | 1 |
| All common and rare ones | 169 | 5 | 4 | 1 |
| And two legendary ones | 178 | 5 | 5 | 3 |
| All 24 | 192 | 5 | 5 | 5 |

## Three tours

| Route | Time | Opens with 4 stars at | Fame of | Running joke |
|---|---|---|---|---|
| Around the lake | 2 h | Stadium | 1.5 shows | A duck |
| Coast to coast | 8 h | Radio session | 4 shows | They keep forgetting Moe |
| The long way home | 24 h | Festival | 10 shows | A cat that looks just like yours |

- **It pays by the player's best show,** whatever that is at the time, so an early route never gets worthless. That is always more than one show left waiting and less than playing all the time: with the bus and Gus, about 1.8, 7 and 21 festival shows fit in the same hours.
- The cash is that of one show, because the shops earn the money.
- A tour always takes the time on the button. The bus and Gus do not shorten it, so "back in the morning" can be relied on.
- Everybody goes along. Until they are back there are no shows, no changes to the stage and no flyers. The shops, songwriting and gear carry on.
- **Two postcards a trip,** in order: one half way, in the mailbox beside the garage, and one with the band when it returns. So each route takes three trips to tell its story. After that it still pays.
- The Book gets a third page, Postcards. *Collection* becomes *Finds*, so the three names fit.

## Still to do

Measure the pace with the robots, and check that the short-visit ones earn more with a tour than with a show.
