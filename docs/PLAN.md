# Music Alley: game plan

*Status: Milestones 1 and 2, the shop and the band, are done. The mockup in `docs/mockup/` is throwaway code: use it as the reference for look and feel only.*

You run a small instrument shop. You stock it, help customers and build more shops along the street. Once the shop has a name for itself, a couple of regulars start a band in your garage. From then on the shop pays for the band, and the band's fame brings people to the shop.

**The band has its own plan:** [docs/band/README.md](band/README.md), with the numbers, the screens and what was built. Where the two differ, that one wins.

## Decisions already made

| Topic | Decision |
|---|---|
| Feel | Tiny Tower: simple, tactile, light-hearted. Kairosoft is a secondary reference, mainly for discoverable combos and stats popping during shows |
| Session | 1–3 minute check-ins, with optional active play for extra money |
| Pacing | First sale within 30 seconds, band after 30–60 minutes of play, weeks of content eventually |
| Offline | Progress continues while closed, capped at 4 hours (upgradable). Timers always finish |
| Minigames | Always optional. They improve a result and never block one |
| Failure | None. Bad outcomes pay less and are funny |
| Shop view | Instrument Street: each department is a building shaped like a giant instrument, and you swipe sideways |
| Band | One band, player-named, any mix of instruments |
| Prestige | Not in the first version, but the save format leaves room |
| Money | No ads, no purchases |
| Art and audio | Original pixel art and chiptune sound effects, both made in code. Background songs are by Tim Kulig (CC BY 4.0, credited in Settings). Custom song playback comes later |
| Platform | Mobile-first web game in portrait, saved on the device, with export/import codes |

## The core loop

```
order stock -> wait -> shelve it -> it sells -> cash -> more products, shops, upgrades
                                      |                          |
                                      v                          v
                              fame (more customers) <--- band: members, songs, shows
```

There are only two main numbers:

- **Cash** is spent on everything.
- **Fame** is never spent. It adds up into Fame Levels. Each level makes stock sell 5% faster, and levels unlock suppliers, members and venues.

## Part 1: the shop

### The street

- Each building is a **department** with three product slots.
- Eight shops in the first version: Strings, Percussion, Brass, Woodwind, Keys, Electronic, Folk, Orchestra. [docs/SHOPS.md](SHOPS.md) has the building, items and repair for each. All eight are built.
- The garage at the left end becomes the band's rehearsal room. Repairs happen at each shop, not in a workshop of their own.
- The player swipes along the street and taps a shop to manage it. A bubble at the edge of the screen points to customers and crates off screen. It shows the first item of the shop to go to, and how much else is waiting on that side. Whoever gives up first goes first, and the bubble turns yellow, then red, with them. Tapping it goes there.
- The next lot shows the outline and price of the shop to come. Venues can open on the same street later.

### Stock

- Each department handles one delivery at a time, or two with a second van, so *what to order next* is the main decision.
- When a delivery arrives the player taps to shelve it. Stock then sells by itself at a steady rate.
- Cheap items arrive and sell out quickly, which suits active play. Expensive ones take longer and last longer, which suits checking in twice a day.
- Once Brass is open, each shop's shopkeeper can be hired. They shelve deliveries and reorder by themselves, and training lets them carry on a little while the player is away.

### Helping customers (the active mechanic)

This is our version of Tiny Tower's elevator.

1. A customer raises a speech bubble with a request, such as a silhouette or a clue: *"Something my neighbours will hate."*
2. Tapping the customer slides up a tray with three choices. The player taps the one that fits. (A tray, not the shelves themselves, so nobody has to swipe along the street to find an item.)
3. **Right:** they pay 20% more than the normal price and give 3 fame. **Wrong:** no sale, a funny line, and the right answer is shown. Nothing leaves the shelf, and they leave frustrated.

Snacks from the kiosk raise the bonus. Because a wrong pick costs the sale, **each clue must point clearly at one item**.

A request takes about three seconds, and a new one appears roughly every 18 seconds at a single shop with every spot free. 

**Everyone leaves eventually.** Nobody can stand in the shop for good:

- Someone who wants help waits 60 seconds, or longer with benches from the kiosk. Their bubble turns yellow, then red. After that they leave with an angry face.
- Browsers buy something or wander off after 6 to 20 seconds. If every shelf in the shop is empty they stare for about 5 seconds, then leave with an empty-shelf icon. The angry face is only for customers who were not helped.
- An angry customer costs nothing. It is a hint to restock or help sooner.
- Everyone walks in from one end of the street and out at the other. Some only stroll past. When a place at a shop is free, someone already walking towards it takes it.
- Each shop has three waiting spots, marked with mats that match the building: a guitar pick, a drum skin, a tuba bell. New buildings need their own. A mat disappears only while someone who wants help is standing on it. Browsers stand at the shelves or the counter and never use a spot. **Free spots bring customers faster**, so helping people quickly roughly doubles how many ask. Each extra shop adds about a third more, not double, so a long street stays playable.
- The item a customer is asking for is held for them while their panel is open.
- Automatic sales come at uneven moments that average out to the listed time.
- Waiting pauses while any panel is open, and closing a panel without answering puts the customer back in line.

Some customers bring something to repair instead. Every shop has a job of its own, and a good repair pays the same as selling one: **tuning** at Strings, **tightening** at Percussion **blowing out whatever is stuck** at Brass and **finding the squeak** at Woodwind. Other ideas to explore: haggling, gift wrapping, noise complaints, finding a lost child in the drum section.

Special visitors walk in with a gold star about every six minutes, from Fame Level 2. They come only when they can help, and wait 60 seconds like anyone else.

| Visitor | Effect | Status |
|---|---|---|
| Roadie | Finishes one delivery immediately | Built |
| Music teacher | Buys a whole shelf of one item at the normal price | Built |
| Critic | Doubles sales speed for 3 minutes | Built |

**Proposal for later: street characters.** Funny, recognisable people who walk through without buying, purely for flavor and a fuller street, such as someone chased by their own tuba. Interesting characters could also come as ordinary customers. Add them if the street feels empty or samey.

### Quality and rarity

- **Bulk stock** has a quality grade per product: Student, Standard, Pro, Custom, and Signed for the favorite of each shop's musician. *Built.* Each grade looks different on the shelf: a new color, then pearl and gold, then midnight purple with gold stars. Band members will play better with better grades.
- **Rare finds** (M4) are single items with a rarity (Common to Legendary), and a silly backstory. The player can put one in a shop window for a shop bonus, or give it to a band member. [Rare finds](finds/README.md) has all of them.
- Supply grows in stages: supplier orders, then repairing junk finds, then crafting custom instruments.
- A **collection book** records every instrument found.

## Part 2: the band

### How it starts

At **Fame Level 5 with two departments open**, two regulars, Dot and Moe, are caught jamming in the garage. The player names the band and they stay. Both have been turning up as customers since Fame Level 3.

### Members

Each has a name, an instrument, two stats and one quirk. Everyone is hand-written. **Each shop has one musician,** who joins when it opens and only plays what that shop sells, so there are eight in all. Up to six are on stage and the rest wait on the sofa.

- **Skill** adds to the band's Sound, and grows with every show, up to 5 for everyone.
- **Charm** adds fame to every show.
- **Quirk** example: *"Always late. The entrance is incredible."* +5% fame.

Members improve by playing shows and by using better instruments from the shop.

### Songs

Writing a song takes 8 minutes, and how good it gets is luck. Better bands have better odds, and playing the minigame well gives a chance of one more star. New songs fill a setlist, which starts at one slot and grows to five. When it is full, the oldest one makes room. Songs wear out as they are played, and old ones go on albums that add fame to every show: [docs/songs/README.md](songs/README.md).

### Shows

`Sound = (members + their instruments) x setlist + boxes`

Every fame level from 6 on brings a backstage pass, and a pass buys a box to plug into somebody's row. Where it goes decides what it adds: [docs/soundcheck/README.md](soundcheck/README.md).

Every venue lists the Sound it needs for each star. Stars set the cash, the fame and a joke review, and there is no luck involved. A show with 3 stars or more also makes the shop sell what the band played 50% faster for 10 minutes.

**Lineup bonuses** (M3) make strange bands worthwhile. Any mix works, and certain mixes unlock a named genre with a small bonus: tuba + synth + banjo is *Swamp Rave*. Finding genres is its own collection, and each has a [boost of its own](genres/README.md#the-boosts) at the sound check.

### Venue ladder

| Stage | Venues | Time per show |
|---|---|---|
| 1. Local | Shop floor, backyard party, coffee shop, corner bar, music club | 5–30 min |
| 2. Town | Town hall, county fair, concert hall | 30 min–2 h |
| 3. City | Stadium, radio session, festival | 75 min–2 h |
| 4. Tours | [Three routes](tours/README.md) with postcards, sent off as a background job | 2 h, 8 h, 24 h |
| 5. Later | National and world tours, albums, awards night | To be designed |

Every venue starts at 1 star. Four stars opens the next one, and venues themselves do not grow.

### Tours run in the background

1. The player picks a route and sends the band. Longer routes pay more and unlock with fame.
2. The band is away, so shows and instrument swaps wait. The shop and songwriting carry on.
3. A small timer stays on the shop screen. Funny postcards arrive along the way and never need an answer.
4. The bus parks outside when they return. Tap it to collect the cash and fame.

The same rule applies to every band activity: **it runs by itself, and watching or joining in is optional.** Regular shows already work this way.

Shows are free and pay mostly in fame, so the shop earns the money and the band speeds it up.

## Part 3: minigames

Each takes 20–45 seconds, can be played once per timer, and must work with the sound off.

| Order | Minigame | How it plays | Reward |
|---|---|---|---|
| 1 | **Songwriting** (built) | Tap falling notes in three lanes on the beat, with forgiving timing | Three scores, each with a better chance of one more star. Every song is played |
| 2 | **Flea market** | Dig through a junk table, using clues to spot the treasure | A rare find |

Songs are stored as note data from the start, so custom song playback can be added later without redoing them.

## Opening economy

| Shop | Its name on the street |
|---|---|
| Strings | Highly Strung |
| Percussion | Bang for Your Buck |
| Brass | Tuba or Not Tuba |
| Woodwind | Reed It and Weep |
| Keys | The Lost Keys |
| Electronic | Plug and Pray |
| Folk | Strange Folk |
| Orchestra | Fiddlesticks |

These docs keep the plain names, which are shorter. The live numbers are in `src/content/`. Run `npm run balance` after changing any.

| Department (cost) | Product | Buy | Sell | Batch | Delivery | One sells every | Unlock |
|---|---|---|---|---|---|---|---|
| Strings (free) | Ukulele | $10 | $18 | 10 | 15 s | 8 s | Free |
| | Acoustic guitar | $40 | $70 | 12 | 90 s | 20 s | $250 |
| | Electric guitar | $130 | $225 | 12 | 6 min | 45 s | $700 |
| Percussion ($3,200) | Tambourine | $14 | $26 | 15 | 30 s | 9 s | Free |
| | Bongos | $70 | $125 | 15 | 3 min | 25 s | $1,800 |
| | Drum kit | $300 | $520 | 12 | 15 min | 70 s | $5,000 |
| Brass ($25,000) | Trumpet | $50 | $92 | 15 | 60 s | 14 s | Free |
| | Trombone | $220 | $390 | 15 | 8 min | 40 s | $15,000 |
| | Tuba | $900 | $1,560 | 12 | 20 min | 2 min | $40,000 |
| Woodwind ($90,000) | Recorder | $110 | $200 | 15 | 90 s | 15 s | Free |
| | Clarinet | $480 | $850 | 12 | 12 min | 45 s | $50,000 |
| | Saxophone | $1,900 | $3,300 | 10 | 20 min | 2:15 | $130,000 |

**Pricing policy:**

- Each department sells three items: cheap and quick, middling, and expensive and slow.
- Items sell for about 75–85% more than they cost. The cheapest item has the best markup.
- Cheap items earn the most for the van's time, which suits active play. Expensive ones earn the most per minute on the shelf, which suits checking in.
- **Cheaper items are in higher demand.** On their own, about 6 in 10 sales are the cheapest item, 3 the middle one and 1 the most expensive. People asking for help follow the same order, more gently: about 5, 3 and 2 in 10.
- Each department has one van, so what to restock next is the main decision.
- Prices are fixed. Players raise them by improving quality.

**Quality** multiplies both cost and price: Student 1x, Standard 2x, Pro 3x, Custom 4x. The item sets the base and nothing else changes: markup, delivery and sales speed stay the same. Stock already bought improves too.

- A high grade of a cheap item may match or beat a low grade of a better one. That is a real choice, not a mistake: all three items sell at once, so a new item always adds income.
- The first improvement costs $120, $450 and $1,200 for the three Strings items and $300, $1,500 and $5,000 for Percussion, which pays off after 12 to 27 sales. Each further one costs three times more.

- A normal sale gives 1 fame and helping a customer gives 3. Fame Levels 2–5 need 40, 130, 340 and 740 total fame.
- Each department has three upgrades with five levels: a faster van, bigger deliveries and a better window.
- **An order is a full restock, or as much of one as there is cash for.** The button says how many. It is never less than the first order of that instrument, and only below that is it greyed out. A smaller order arrives sooner. If the shop has no stock, no deliveries and not enough cash for even the smallest order, the supplier sends a full order of the first product for free. **The player can never get stuck.**

Robot players using the real rules, goals and upgrades reach:

| Player | Electric guitar | Percussion | **Band ready** |
|---|---|---|---|
| Plays constantly, helps customers | 6 min | 16 min | **25 min** |
| Plays constantly, never helps | 12 min | 28 min | **46 min** |
| 10 minutes, then 3 minutes every 45 | 6 min | 13 min | **21 min** |

Every newly unlocked product comes with one full order for free. That makes the first hour faster than it was, on purpose: a new shelf that sold out within minutes felt like it started at 0.

Times are minutes of actual play unless noted. The robots never wait more than about 4 to 7 minutes to buy something new. `tests/balance.test.ts` fails if a change breaks these targets: Percussion in 13–50 minutes and the band in 20–60.

**Watch this:** the wait for the electric guitar is the longest early gap. Check in playtests whether it drags.

## How it gets built

- **TypeScript, Vite and Preact.** Preact runs the menus and a canvas draws the street.
- **The simulation is separate from the display.** It is plain TypeScript with no browser code: `advance(state, seconds)`. Live play, offline progress, tests and the balance simulator all use that same function. Customers on screen illustrate sales and don't cause them, apart from help requests.
- **Content lives in data files.** Adding a product, venue, member or upgrade means adding an entry.
- **Saves have a version number** with migrations, so updates never wipe progress. Turning the device clock back gives zero progress.
- **Sprites are drawn at a small fixed size** and scaled by whole numbers to stay crisp. Characters combine body, hair, outfit and instrument layers.
- **Installable** to the home screen and playable offline. Built, as step 1 in [docs/next/README.md](next/README.md).
- **Checks:** unit tests for the simulation, a balance script that reports unlock times, and a browser test at phone size.

```
src/
  sim/      game rules, offline progress, saves (no browser code)
  content/  departments, products, venues, members, songs, text
  scene/    canvas street, customers, camera
  ui/       menus, panels, minigame screens
  art/      sprites and palette
  audio/    chiptune sounds
tools/      balance simulator
tests/      rules, saves and pacing
e2e/        browser tests at phone size
```

### Hosting

- GitHub Pages, starting with the first real version. Until then, builds are shared as private playable artifacts.
- itch.io is a good second home for a wider release, because people browse for games there.
- **Choose the permanent address before sharing widely.** Saves belong to the web address, so moving later means every player has to use an export code.

## Milestones

Each one ends with something playable and a check-in before the next.

### M1: a shop worth tapping (done)

- Street view with Strings and Percussion, using the table above
- Ordering, shelving, automatic sales and offline progress with a "while you were away" summary
- Customer requests, guitar tuning and three special visitors
- 22 goals that start as the tutorial, three upgrades per shop, and quality grades
- First-pass art, basic sounds, saving, export/import
- Playtest buttons in Settings, included only when built with `VITE_PLAYTEST=1`

**Done when** a new player makes a sale within 30 seconds without instructions, a save survives closing the browser, and the balance script unlocks Percussion within 13–50 minutes of play.

### M2: the band moves in (done)

- Regulars, the noise in the garage, naming, Dot and Moe
- The Band tab: songs, a setlist, all five local venues, reviews and a sales rush
- Members: skill, instruments from the shop, the sofa and stage spots
- Songwriting minigame, ten band goals, and playtest buttons to skip waits

**Done when** a player can go from a new game to a first show, and band fame visibly speeds up the shop.

### M3: room to grow (done)

- Brass, a repair job for every shop, and the shop earning the money while the band earns the fame: [docs/brass/README.md](brass/README.md). *Built*
- Woodwind, with a squeak to fix and three more musicians. *Built*
- Staff, second vans, signed instruments, garage gear and a kiosk: [docs/upgrades/README.md](upgrades/README.md). *Built*
- Stage 2 venues, one musician with each shop. *Built*
- Lineup bonuses: 14 genres, see [genres](genres/README.md). *Built*
- The audition minigame is dropped: there are no candidates to choose between any more
- Come soon after the music club: cash piles up from there

### M4: treasures and tours

- Keys, Electronic, Folk and Orchestra. *Built*
- Pacing review: cash and a Fame Level for every shop, more customers with fame, three more venues. See [docs/SHOPS.md](SHOPS.md)
- What is left, in order: home screen and offline, rare finds, then city venues and tours. The plan for all three is [docs/next/README.md](next/README.md)
- Balance and polish for a public release

### Later

Crafting, awards night, world tours, custom song playback, seasonal events, and prestige as either a new city or a record label. Ideas that are written out but not decided: [the later hours](ideas/README.md) and [something to do with fame](ideas/fame.md).

## Shop look: Instrument Street

Chosen from four looks, still playable side by side in `docs/mockup/looks.html`. The record could return as a minigame or a jukebox for the band's songs.

| Look | Idea | Strength | Risk |
|---|---|---|---|
| Tower | Departments are floors, scroll up | Clear and polished | Very close to Tiny Tower |
| Instrument Street | Each department is a building shaped like a giant instrument, swipe sideways | Its own identity, room for venues on the same street | One shop visible at a time, needs off-screen pointers |
| Open floor | One room seen from above, knock through walls | Whole shop visible at once | Limited space, close to Kairosoft |
| Record | Shop rides a spinning record, stock plays notes | Most original, fun to touch | Hardest to read and tap |

## Interface rules (from the mockup)

- **The interface grows with the game.** There are no tabs on opening day. The Band tab appears with the band, and the Book tab after that.
- **One goal at a time on each tab**, visible above the tabs: the shop and the band each have their own, and the goals page in the Book lists them all with the [side goals and requests](goals/README.md). It doubles as the tutorial, and tapping it gives a hint. With no goal left the bar disappears, and comes back when there is a new one. One-off goals and other news can use the same place.
- **Everything about the shop starts with a tap on the street.** Details slide up from the bottom, within thumb reach.
- **If it needs explaining, fix the design first.** Show a number, picture or state, not a sentence about it. Never repeat in words what the screen already shows. Jokes are welcome where a character is talking. When a screen cannot answer a question by itself, [the cat does](teaching/README.md), once and in two sentences at most.
- **One button size, one format.** Buttons in a row are all the same size: a verb on top, then cost, then time (`$480`, a clock, `1:30`). Rewards show cash, then fame with its own small star. Cash is green and fame is purple everywhere, so gold stars always mean a rating or something to tap. Every goal shows its reward first and then how far along it is, never one in the place of the other. Use `Gets`. A button you cannot use is greyed out and still shows only that. Use `Act` in `src/ui/bits.tsx`.
- **Bonuses flash, then go.** The 20% for helping appears for a second above the money and is not written anywhere else.
- **Every minigame has a skip button** that still gives a decent result.
- **Pixel font for headings and numbers only**, and it must have clear digits. The first one we tried made 5 look like 8.
- **The opening must always leave the player able to restock.** Starting cash was raised from $60 to $100, the price of the first ukulele order.
- **Nothing may block a crate.** Customers wait in the gaps between shelves, and a crate wins any overlapping tap.

- **Shops have silly names, and those names have a color of their own:** blue, or light blue on a dark background. They are in `src/content/names.ts`, and `Words` in `src/ui/bits.tsx` colors them in any text. Use it for every text that can name a shop.

## Settled questions

- Customers are matched to instruments by clue, with more kinds of request to follow.
- Songwriting uses falling notes for now. A note grid can come with custom songs.
- The tone is gentle, silly and cartoonish, with nerd jokes in item descriptions.
- The game is portrait only, centered on desktop.
