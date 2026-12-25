# Staff and upgrades: plan

**Status: a plan, not built.** This is the staff part of milestone M3 in [the main plan](../PLAN.md), plus more things worth buying. The numbers come from a prototype played by the balance robots. The prototype is not in the repository.

To open the pictures, run `npm run dev` and visit `/docs/upgrades/screens.html#asleep`. The names are `asleep`, `hire`, `train`, `shop`, `garage`, `kiosk` and `snacks`.

## In short

- **Every shop gets a real shopkeeper.** They unpack and restock, so eight shops stop being a chore.
- **Four more things to buy:** a second van for each shop, instruments signed by the band, gear for the garage and a kiosk for the street.
- **The game stays about as long as it is now,** and somebody tapping through it restocks by hand about eight times less.

<p><img src="asleep.png" width="200" alt="The Brass shop with somebody asleep at the counter"> <img src="hire.png" width="200" alt="Hiring Juno for $25,000"> <img src="train.png" width="200" alt="Training Juno"> <img src="shop.png" width="200" alt="A second van, and a tuba signed by Gus"></p>
<p><img src="garage.png" width="200" alt="A tour bus, amps and posters for the band"> <img src="kiosk.png" width="200" alt="A kiosk left of the garage"> <img src="snacks.png" width="200" alt="Snacks, benches and street lamps"></p>

## What was missing

Measured with the robots on today's game:

- **Vans are the bottleneck.** With eight shops, more than half of all shelves are empty at any moment, even for a robot that never misses a restock.
- **Restocking grows with the street:** from about 2 taps a minute with one shop to about 5 with eight, for a robot that plays constantly, and over 7 for one that checks in.
- **Nothing makes helping better.** The 20% bonus never grows, and neither do the 4 hours of sales while away.
- **Nothing but stage spots and songs improves the band with cash.**

## What each one does, and where

**Nothing here makes fame or cash over time.** An upgrade only changes something that already happens: a sale, a delivery, a customer you help, or a show.

### One shop

Bought in a shop, for that shop alone. Buying it at Brass does nothing for Strings.

| Upgrade | When it works | What it does | Example |
|---|---|---|---|
| Staff, hired | A crate lands, or the van is free | Unpacks it, or orders for the emptiest shelf at the normal price | Brass restocks itself while you play |
| Staff, trained | While you are away | One more restock on their own per level, up to 5 | Level 3: 3 restocks, then they stop until you open the game |
| Second van | Whenever you or the staff order | Two deliveries at once, for different shelves | Trumpets no longer wait 20 minutes behind the tubas |
| Signed instrument | Every sale of that one instrument | Its value goes from 4 to 6 times the base, to buy and to sell. On stage it gives 1 more Sound | A tuba earns $3,960 profit, not $2,640. Trumpets do not change |

### Every shop

Bought once at the kiosk. It works on the whole street, also in shops opened later.

| Upgrade | When it works | What it does | From | To, at the top level |
|---|---|---|---|---|
| Snacks | You help a customer and pick the right instrument | They pay a bigger tip on top of the price. Not for sales by themselves, and not for repairs | +20% | +70% |
| Benches | Somebody is waiting for help | They wait 10 seconds longer per level before they leave | 60 s | 110 s |
| Street lamps | While you are away | The shops keep selling 2 hours longer per level | 4 h | 12 h |

### The band

Bought once in the garage. It works on every show, at every venue, and never on sales in the shops.

| Upgrade | When it works | What it does | Example |
|---|---|---|---|
| Tour bus | You send them to a show | 6% less time per level, up to 30% | The music club takes 21 minutes, not 30, so more shows fit in a day |
| Amps | You send them to a show | +2 Sound per level, up to +10. More Sound means more stars, and stars pay more cash and fame | At the corner bar, Sound 43 gets 3 stars. With 4 levels it is 51, which gets 4 |
| Posters | You collect a show | +10% of that show's fame per level, up to +50% | 3 stars at the corner bar gives 3,600 fame, not 2,400, before charm |

### Where fame comes from

| | Today | With this plan |
|---|---|---|
| A sale | 1 | 1 |
| Helping a customer, or a good repair | 3 | 3 |
| A show | 20 to 145,000 at 1 star, more with stars and charm | The same, plus up to 50% from posters |
| Just waiting | 0 | 0 |

**Posters are the only new thing that adds fame directly.** The tour bus and amps bring more of it by making shows shorter and better. Staff and vans bring a little, because more is sold. This keeps to the rule that the shop earns the money and the band earns the fame.

Already in the game: *Faster van*, *Deeper shelves* and *Better window* work on one shop, and quality on one instrument. Each Fame Level makes every shop sell 5% faster and brings 4% more customers who want help.

## Staff

There has always been somebody at the counter who does nothing. That becomes the joke: **once Brass is open, they are asleep.** Pay them and they wake up.

- **Hired:** they unpack every crate, and restock the emptiest shelf whenever the van is free.
- **While the player is away** they unpack, but only restock a set number of times per shop. **Each training adds one, up to five.** The number fills up again as soon as the game is opened.
- **They use the normal prices, van and cash.** The player can still order first, and nobody is ever paid wages.
- **They never help customers.** That stays the player's job, because it is the fun part.

Without that limit, players who check in finished everything in about 60% of the time in an early test. With it they still notice staff most, but the game keeps its length.

The eight people are from the band's first cast, who left when every shop got one musician:

| Shop | Who | Joke | Hire | Training, 1 to 5 |
|---|---|---|---|---|
| Strings | Theo | Knows one song. Now you do too. | $2,500 | $2,000 to $13,000 |
| Percussion | Nan | Somebody's nan. Nobody knows whose. | $6,000 | $4,800 to $31,000 |
| Brass | Juno | Announces own arrival. With the trumpet. | $25,000 | $20,000 to $130,000 |
| Woodwind | Opal | Taught by a snake. The snake was stricter. | $70,000 | $56,000 to $370,000 |
| Keys | Olaf | Trained by nuns. Feared by nuns. | $160,000 | $130,000 to $840,000 |
| Electronic | Mags | In bed by nine. In the morning. | $320,000 | $260,000 to $1.7M |
| Folk | Hettie | Falls asleep with it in. Snores in tune. | $650,000 | $520,000 to $3.4M |
| Orchestra | Barnaby | Hugs the cello for an hour. Then the concert is over. | $1.3M | $1M to $6.8M |

Each training costs 1.6 times the one before, starting at 80% of the hiring price.

## Second van and signed instruments

**The second van** appears where *Faster van* was, once that is at five. Two deliveries run at once, for different shelves. On its own it cuts empty shelves from 56% to 31%.

**A signed instrument** is one step above Custom, for the favorite of that shop's musician only. It appears once the musician has skill 5. So the band makes the shop better, and the shop makes the band better.

| Shop | Second van | Signed by | Instrument | Cost | Sells for |
|---|---|---|---|---|---|
| Strings | $12,000 | Dot | Ukulele | $3,200 | $108 |
| Percussion | $30,000 | Moe | Bongos | $41,000 | $750 |
| Brass | $90,000 | Gus | Tuba | $430,000 | $9,360 |
| Woodwind | $250,000 | Wim | Recorder | $65,000 | $1,200 |
| Keys | $600,000 | Cosima | Grand piano | $2.2M | $42,600 |
| Electronic | $1.3M | Vee | Synthesizer | $1.2M | $23,100 |
| Folk | $2.6M | Fergus | Bagpipes | $7.6M | $183,000 |
| Orchestra | $5.2M | Seraphina | Concert harp | $14M | $372,000 |

## Prices at the garage and the kiosk

| | Levels | Costs |
|---|---|---|
| **Tour bus** | 5 | $8,000 to $840,000 |
| **Amps** | 5 | $12,000 to $1.3M |
| **Posters** | 5 | $10,000 to $1M |
| **Snacks** | 5 | $5,000 to $750,000 |
| **Benches** | 5 | $8,000 to $1.2M |
| **Street lamps** | 4 | $15,000 to $640,000 |

- Garage gear can be bought as soon as there is a band, and the kiosk arrives with Percussion.
- Each level changes the picture: bigger amps, more posters, more lamps along the street.
- **Street lamps need staff to be worth much.** Without them the shelves are empty long before 4 hours are up.
- Amps and signed instruments raise the best possible Sound from 141 to 165. The concert hall asks 138 for 5 stars, so that leaves room for the theater and other city venues.

## What the robots say

Minutes played, the middle of five runs, today and with everything here. "Everything bought" includes all the new things, which cost $78M on top of today's $74M.

| Player | Woodwind | Orchestra | Concert hall | Everything bought | Restock taps a minute |
|---|---|---|---|---|---|
| Plays constantly, helps | 128 to 146 | 461 to 442 | 435 to 380 | 612 to 620 | 4.1 to 0.5 |
| Plays constantly, never helps | 192 to 220 | 656 to 667 | 608 to 572 | 908 to 956 | 3.9 to 0.4 |
| 10 minutes, then 3 every 45 | 74 to 64 | 181 to 145 | 160 to 133 | 229 to 202 (3.3 days to 2.7) | 5.2 to 1.7 |
| 10 minutes, then 8 three times a day | 98 to 98 | 287 to 258 | 258 to 234 | 381 to 378 (15.5 days both) | 4.3 to 1.0 |

- **The upgrades pay for themselves,** so the length barely moves. With all eight shops open, constant players earn 20 to 30% more and players who check in about twice as much.
- **Woodwind comes a little later** for constant players, because there is more to spend on before it.
- **What the robots leave out:** they never keep anyone waiting, so benches cost them money and do nothing. Constant players do not buy training. They cannot say whether any of this is fun.
- **Garage gear hardly changed the pace** once everything else was there. If it feels weak in a playtest, make each level stronger rather than cheaper.

## Building it

In this order. The game must be playable and all tests green after each step.

| Step | Main files | Done when |
|---|---|---|
| **1. Staff** | New `src/content/staff.ts`, `src/sim/advance.ts`, `state.ts`, `save.ts`, `street.ts`, `sheets.tsx` | A hired shop never waits for a tap, and stops at its number of restocks while away. One long step equals many short ones |
| **2. Second van** | `actions.ts`, `advance.ts`, `sheets.tsx` | Two deliveries never go to the same shelf, and the roadie can finish either |
| **3. Garage gear** | `src/sim/band.ts`, `garage.ts`, `band.tsx` | Each level can be seen in the garage |
| **4. Kiosk** | `street.ts`, `advance.ts`, `requests.ts`, `crowd.ts` | The camera reaches it, and the away report counts the longer hours |
| **5. Signed instruments** | `grades.ts`, `sprites.ts`, `rules.ts` | Eight new finishes, and a signed instrument can be played on stage |
| **Every step** | `tools/bots.ts`, `tests/balance.test.ts`, goals, playtest buttons | The robots buy it, and the pace stays within 20% of the table above |

New goals go at the end of the shop's list, and band goals at the end of the band's: *Wake somebody up*, *Hire somebody in every shop*, *Buy a second van*, *Get something signed*.

**Saves:** version 8 adds staff and a second order to each shop, gear to the band and the kiosk to the street. Everyone starts with none.

**Easy to get wrong:**

- A customer standing in front of the counter wins the tap, as with crates.
- An instrument held for a customer must still be held when staff unpack or restock.
- The free restock for broke players must work for staff too.
- Crates should still land and be seen for a moment before they are shelved.
- Goals that count orders and unpacking must count what staff do.
- Shops before Brass show the person awake, as today, until there is somebody to hire.

**Say where it applies.** The panels are headed *This shop*, *Every shop* and *Every show*, and each row shows today's number and the next one, never only "+10%".

## Still to decide

1. **Whose cash?** Staff may spend all of it on a restock, so savings for a new shop can dip. Leaving half alone is calmer, but costs constant players about 8% more time. *Suggested: all of it.*
2. **The old band members as staff,** or eight new people? *Suggested: the old ones.*
3. **What happens to the audition minigame** in M3? It was for choosing between candidates, and there are none now. *Suggested: drop it.*
