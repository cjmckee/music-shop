# Staff and upgrades

**Status: built.** [What is built](#what-is-built) says where everything is and what was done differently. The pictures are the mockups it was built from, and the game is the real version. This is the staff part of milestone M3 in [the main plan](../PLAN.md), plus more things worth buying. The numbers come from a prototype played by the balance robots. The prototype is in `prototype.diff`, for reference only: see [the rules](#the-rules-and-the-prototype).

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
| Staff, hired | A crate lands, or the van is free | Unpacks it, or orders what is running out at the normal price, quick trips first | Brass restocks itself while you play |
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
| Amps (now they [open places for boxes](../soundcheck/README.md) instead) | You send them to a show | +2 Sound per level, up to +10. More Sound means more stars, and stars pay more cash and fame | At the corner bar, Sound 43 gets 3 stars. With 4 levels it is 51, which gets 4 |
| Posters | You collect a show | +10% of that show's fame per level, up to +50% | 3 stars at the corner bar gives 3,600 fame, not 2,400, before charm |

### Where fame comes from

| | Today | With this plan |
|---|---|---|
| A sale | 1 | 1 |
| Helping a customer, or a good repair | 3 | 3 |
| A show | 20 to 145,000 at 1 star, more with stars and charm | The same, plus up to 50% from posters |
| Just waiting | 0 | 0 |

**Posters are the only new thing that adds fame directly.** The tour bus and amps bring more of it by making shows shorter and better. Staff and vans bring a little, because more is sold. This keeps to the rule that the shop earns the money and the band earns the fame.

Already in the game: *Faster van*, *Bigger deliveries* and *Better window* work on one shop, and quality on one instrument. Each Fame Level makes every shop sell 5% faster and brings 4% more customers who want help.

## Staff

There has always been somebody at the counter who does nothing. That becomes the joke: **once Brass is open, they are asleep.** Pay them and they wake up.

- **Hired:** they unpack every crate, and restock whenever the van is free: the quick trips first, then the emptiest shelf. See [what they restock first](#what-they-restock-first).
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

**Goals:** *Wake somebody up*, *Hire somebody in every shop*, *Buy a second van*, *Get something signed*, plus one each for the kiosk and the garage. Shop goals run in order, so one at the end of the list would only show after everything at Orchestra. Put *Wake somebody up* soon after *Open the Brass shop*, and shift older saves in the migration, as versions 2 and 3 did. Goals look at work already done, so none can become impossible.

**Saves:** version 8 adds staff and a second order to each shop, gear to the band and the kiosk to the street. Everyone starts with none.

**Easy to get wrong:**

- A customer standing in front of the counter wins the tap, as with crates.
- An instrument held for a customer must still be held when staff unpack or restock.
- The free restock for broke players must work for staff too.
- Crates should still land and be seen for a moment before they are shelved.
- Goals that count orders and unpacking must count what staff do.
- Shops before Brass show the person awake, as today, until there is somebody to hire.

**Say where it applies.** The panels are headed *This shop*, *Every shop* and *Every show*, and each row shows today's number and the next one, never only "+10%".

## Settled with the owner

- **Staff may spend all of the player's cash on restocks.** Savings can dip for a while.
- **The staff are the old band members** in the table above.
- **The audition minigame is dropped.** There are no candidates to choose between any more.
- **Fame stays mainly the band's job.** Posters are the only new thing that adds it directly, and no upgrade makes fame or cash over time.
- **The game keeps its length,** and every upgrade must say clearly what it does and whether it works on one shop, every shop or the band.

## What is built

All five steps.
**Staff:** who they are is in `src/content/staff.ts`, the rules are in `src/sim/staff.ts`, and the panel is `Staff` in `src/ui/sheets.tsx`.

| Planned | Built | Why |
|---|---|---|
| Rows called *Juno* and *On their own* | *While you play* and *While away* | It says when each one works |
| Nothing in the away report | Everybody who restocked is shown with the number of crates | So training can be seen to work |
| A second order next to the first | A list of orders, one for each van | Nothing can forget to look at the second one |
| The garage opens by tapping the amps or posters | Also with a gold *Upgrades* button beside the name of the band | Nobody would guess that a wall can be tapped |
| Lamps and benches at the kiosk | Also along the street: each level puts them at one more shop | Every shop, so it shows at every shop |
| People stroll past the garage | They walk on past the kiosk too, with one more on the street | Otherwise they vanish in front of it |
| Version 8 for everything | A new save version with every step, 8 to 12 | A playtest save made between two steps must carry over too |

**Garage gear:** what it does and costs is in `src/content/extras.ts`, the rules are in `src/sim/band.ts`, and the drawing is in `src/scene/garage.ts`. Each level adds an amp, a poster, or a stretch of bus outside the window. The bus also drives on the street.

**The kiosk:** also in `src/content/extras.ts`, and drawn in `src/scene/street.ts`. Tapping its goal takes the player there.

**Signed instruments:** a fifth grade in `src/content/grades.ts`, the rules are `signer` and `signCost` in `src/sim/rules.ts`, and the finishes are `SIGNED_PAINT` in `src/art/sprites.ts`. Each is painted in the colors of whoever signed it.

Every row in a shop's upgrades now shows today's number and the next one, not only what a level adds.

**The robots, in minutes played,** the middle of five runs with everything built. Every time is within 5% of the table above, and `tests/pace.test.ts` holds all four players to it within 20%.

| Player | Woodwind | Orchestra | Concert hall | Everything bought | Restock taps a minute |
|---|---|---|---|---|---|
| Plays constantly, helps | 147 | 449 | 384 | 625 | 0.5 |
| Plays constantly, never helps | 222 | 662 | 552 | 936 | 0.4 |
| 10 minutes, then 3 every 45 | 64 | 145 | 136 | 202 | 1.8 |
| 10 minutes, then 8 three times a day | 98 | 258 | 234 | 370 | 1.1 |

**Watch these in playtests:**

- Do benches feel worth buying? The robots cannot tell, because they never keep anyone waiting.
- Is it clear that a musician signs their favorite only at skill 5? The row simply appears once they can.
- Players who were already past Brass do not get the goal to wake somebody up, only the snoring.

## The rules and the prototype

For whoever changes this. Read "House rules", "Keep it wordless", "Checks" and "Easy to get wrong" in [the band's plan](../band/README.md) first. They apply here too.

### The exact rules

These are what the numbers above were measured with. `tidy` rounds to two digits, as in `src/sim/rules.ts`.

| | Rule |
|---|---|
| Hire | Offered once 3 shops are open, for any open shop. $2,500, $6,000, $25,000, $70,000, $160,000, $320,000, $650,000, $1,300,000 in street order |
| Training, level n of 5 | `tidy(hire x 0.8 x 1.6^(n-1))` |
| Unpacking | Every step, also while away, right after deliveries land |
| Restocking, while playing | See [what they restock first](#what-they-restock-first) |
| Restocking, while away | When the van is free: of the open shelves at 35% of a full order or less, with nothing on its way or in a crate, and affordable with all the cash, the one with the smallest share of a full shelf. On a tie, the dearer product. It goes through `order` |
| Restocks while away | One for each training, counted per shop and filled up at the start of every `catchUp`. Untrained staff only unpack |
| Second van | Offered once *Faster van* is at 5. $12,000, $30,000, $90,000, $250,000, $600,000, $1,300,000, $2,600,000, $5,200,000. Never two deliveries for one shelf |
| Tour bus, amps, posters | `tidy(base x 3.2^level)` with base $8,000, $12,000 and $10,000, once there is a band |
| Tour bus | `showTime` x (1 - 0.06 x level), together with Gus. The very first show stays at 60 seconds |
| Amps | 2 x level, added to `sound` after the setlist |
| Posters | The fame in `reward` x (1 + 0.1 x level). The cash stays the same |
| Snacks, benches, street lamps | `tidy(base x 3.5^level)` with base $5,000, $8,000 and $15,000, once 2 shops are open |
| Snacks | `HELP_PRICE` + 0.1 x level, in `help` only |
| Benches | `PATIENCE` + 10 x level |
| Street lamps | `OFFLINE_CAP` + 2 hours x level |
| Signed instrument | A fifth grade worth 6, for the shop's musician's favorite only, once it is Custom and they have skill 5. `tidy(gradeCost x 27)`. On stage it counts as grade 4, so 1 more Sound |

### What they restock first

At first they always took the emptiest shelf, and the dearest on a tie. With everything sold out, that sent the only van away for the electric guitars, and ukuleles that are 15 seconds away waited 6 minutes for it. The rule now, while the game is open:

1. **What needs a restock:** a shelf at 35% of a full order or less, or one with less than a full order that would be empty before its own delivery lands.
2. **Of those, the emptiest.** On a tie, the quickest trip.
3. **Before the van leaves, the quick ones go first:** anything that takes a quarter of that trip or less and would run out meanwhile. If the van brings them twice as fast as they sell, they stock up to two full orders. If not, they wait until they are at 35%, or a slow van would never get to the long trip.

The numbers are `RESTOCK_AT`, `QUICK_TRIP`, `STOCK_UP` and `KEEPS_UP` in `src/content/staff.ts`. Measured with one shop at a time for 8 hours, the average of all eight. The first column is the share of the profit it would make if nothing ever ran out:

| Upgrades in the shop | Before | Now | Cheapest shelf empty, before | Now |
|---|---|---|---|---|
| None | 28% | 30% | 90% | 75% |
| All at 2 | 46% | 52% | 78% | 51% |
| All at 5 | 68% | 79% | 54% | 10% |
| All at 5, two vans | 87% | 94% | 10% | 1% |

**While the player is away the old rule stays.** Then they are short of restocks and not of vans, and the new rule would spend them on ukuleles: up to a third less income in 4 hours.

The robots buy everything 4% to 7% sooner than with the old rule.

### The pictures and the prototype

- `screens.ts` draws the pictures, and is a good starting point: move the little pictures into `src/art/sprites.ts`.
- `prototype.diff` is a rough version of the rules and robots, never meant to ship. It exists so the numbers can be repeated. In a **copy** of the project from commit a1765d3:

```
git apply docs/upgrades/prototype.diff
MAXL=0 npx vite-node tools/var.ts 0 "" plan    # plays constantly, helps
MAXL=0 npx vite-node tools/var.ts 1 "" plan    # plays constantly, never helps
npx vite-node tools/var.ts 4 "" plan           # 10 minutes, then 3 every 45
npx vite-node tools/var.ts 5 "" plan           # 10 minutes, then 8 three times a day
npx vite-node tools/var.ts 0 on today          # the same player without any of it
npx vite-node tools/prices.ts                  # every price
```

`MAXL=0` stops constant players from buying training, which does nothing for them. The real robots, in `tools/bots.ts`, follow the same rule.
