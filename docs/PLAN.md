# Music Shop: game plan

*Working title. Status: plan and mockup agreed. No production code exists yet. The mockup in `docs/mockup/` is throwaway code: use it as the reference for look and feel, not as a starting codebase.*

You run a small instrument shop. You stock it, help customers and add floors. Once the shop has a name for itself, a couple of regulars start a band in your basement. From then on the shop pays for the band, and the band's fame brings people to the shop.

## Decisions already made

| Topic | Decision |
|---|---|
| Feel | Tiny Tower: simple, tactile, light-hearted. Kairosoft is a secondary reference, mainly for discoverable combos and stats popping during shows |
| Session | 1–3 minute check-ins, with optional active play for extra money |
| Pacing | First sale within 30 seconds, band after 30–60 minutes of play, weeks of content eventually |
| Offline | Progress continues while closed, capped at 4 hours (upgradable). Timers always finish |
| Minigames | Always optional. They improve a result and never block one |
| Failure | None. Bad outcomes pay less and are funny |
| Shop view | Side-on building that grows by floors |
| Band | One band, player-named, any mix of instruments |
| Prestige | Not in the first version, but the save format leaves room |
| Money | No ads, no purchases |
| Art and audio | Original pixel art and chiptune, both made in code. Custom song playback comes later |
| Platform | Mobile-first web game in portrait, saved on the device, with export/import codes |

## The core loop

```
order stock -> wait -> shelve it -> it sells -> cash -> more products, floors, upgrades
                                      |                          |
                                      v                          v
                              fame (more customers) <--- band: members, songs, shows
```

There are only two main numbers:

- **Cash** is spent on everything.
- **Fame** is never spent. It adds up into Fame Levels. Each level makes stock sell 5% faster, and levels unlock suppliers, members and venues.

## Part 1: the shop

### The building

- Each floor is a **department** with three product slots.
- Order: Strings, Percussion, Brass, Woodwind, Keys, Electronic.
- The basement becomes the band's rehearsal room. A workshop floor comes later for repairs and crafting.
- The player scrolls the building vertically and taps a floor to manage it.

### Stock

- Each department handles one delivery at a time at first, so *what to order next* is the main decision.
- When a delivery arrives the player taps to shelve it. Stock then sells by itself at a steady rate.
- Cheap items arrive and sell out quickly, which suits active play. Expensive ones take longer and last longer, which suits checking in twice a day.
- Hired staff later shelve deliveries and reorder automatically.

### Helping customers (the active mechanic)

This is our version of Tiny Tower's elevator.

1. A customer raises a speech bubble with a request, such as a silhouette or a clue: *"Something my neighbours will hate."*
2. Tapping the customer slides up a tray with three choices. The player taps the one that fits. (A tray, not the shelves themselves, so nobody has to scroll a tall building to find an item.)
3. **Right:** the item sells at its normal price and gives a little extra fame. **Wrong:** no sale, a funny line, and the right answer is shown. Nothing leaves the shelf.

This is the baseline. Upgrades can later add tips or bonus pay. Because a wrong pick costs the sale, **each clue must point clearly at one item**.

A request takes about three seconds, and a new one appears roughly every 25 seconds. If ignored, the customer just browses.

Customers will ask for other things over time. The first is **tuning a guitar** by stopping a needle in the green. Other ideas to explore: haggling, gift wrapping, noise complaints, finding a lost child in the drum section.

Occasional special visitors use the same tap:

| Visitor | Effect |
|---|---|
| Roadie | Finishes one delivery immediately |
| Music teacher | Buys a whole shelf of one item |
| Critic | Doubles sales speed for a few minutes |
| Collector | Pays triple for a rare find |

### Quality and rarity

- **Bulk stock** has a quality grade per product: Student, Standard, Pro, Custom. Upgrading the grade raises its price.
- **Rare finds** are single items with a rarity (Common to Legendary), a condition and a silly backstory. The player can sell one, display it for a shop bonus, or give it to a band member.
- Supply grows in stages: supplier orders, then repairing junk finds, then crafting custom instruments.
- A **collection book** records every instrument found.

## Part 2: the band

### How it starts

At **Fame Level 5 with two departments open**, two regulars are caught jamming after closing time. The player clears out the basement, names the band and picks the first two members.

### Members

Each has a name, an instrument, two stats and one trait.

- **Skill** affects how good the show sounds.
- **Charm** affects how many fans it wins.
- **Trait** example: *"Always late: shows start 10% later, but the entrance is incredible."*

Members improve by playing shows and by using better instruments from the shop.

### Songs

Writing a song takes time and gives a rating of 1–5 stars. Songs fill a setlist, which starts at one slot and grows.

### Shows

`show score = (members + their instruments) x setlist x lineup bonus`

The score is compared with the venue's difficulty to set the cash, the fame and a joke review.

**Lineup bonuses** make strange bands worthwhile. Any mix works, and certain mixes unlock a named genre with a small bonus: tuba + synth + banjo is *Swamp Rave*. Finding genres is its own collection.

### Venue ladder

| Stage | Venues | Time per show |
|---|---|---|
| 1. Local | Shop floor, coffee shop, backyard party | 5–20 min |
| 2. Town | Bar, school gym, small club | 30 min–2 h |
| 3. City | Theater, radio session, festival side stage | 2–6 h |
| 4. Tours | Routes of several towns, sent off as a background job | 30 min, 2 h, 8 h and up |
| 5. Later | National and world tours, albums, awards night | To be designed |

### Tours run in the background

1. The player picks a route and sends the band. Longer routes pay more and unlock with fame.
2. The band is away, so shows and instrument swaps wait. The shop, songwriting and auditions carry on.
3. A small timer stays on the shop screen. Funny postcards arrive along the way and never need an answer.
4. The bus parks outside when they return. Tap it to collect the cash and fame.

The same rule applies to every band activity: **it runs by itself, and watching or joining in is optional.** Regular shows should work this way too, with tapping along as a bonus.

Shows cost cash and pay mostly in fame, so the shop stays important throughout.

## Part 3: minigames

Each takes 20–45 seconds, can be played once per timer, and must work with the sound off.

| Order | Minigame | How it plays | Reward |
|---|---|---|---|
| 1 | **Songwriting** | Tap falling notes in three lanes on the beat, with forgiving timing | Shorter writing time and a chance of an extra star |
| 2 | **Audition** | Repeat a candidate's short riff from memory | More candidates and better stats |
| 3 | **Flea market** | Dig through a junk table with limited taps, using clues to spot the treasure | Better chance of a rare find |

Songs are stored as note data from the start, so custom song playback can be added later without redoing them.

## Opening economy

Starting values, with $100 and five ukuleles already on the shelf:

| Department (cost) | Product | Buy | Sell | Batch | Delivery | One sells every | Unlock |
|---|---|---|---|---|---|---|---|
| Strings (free) | Ukulele | $10 | $18 | 10 | 15 s | 8 s | Free |
| | Acoustic guitar | $40 | $70 | 12 | 90 s | 20 s | $250 |
| | Electric guitar | $130 | $225 | 12 | 6 min | 45 s | $700 |
| Percussion ($3,000) | Tambourine | $14 | $26 | 15 | 30 s | 9 s | Free |
| | Bongos | $70 | $125 | 15 | 3 min | 25 s | $1,800 |
| | Drum kit | $300 | $520 | 12 | 15 min | 70 s | $5,000 |
| Brass ($15,000) | Bugle | $50 | $92 | 15 | 60 s | 14 s | Free |
| | Trumpet | $220 | $390 | 15 | 8 min | 40 s | $9,000 |
| | Tuba | $900 | $1,560 | 12 | 40 min | 2 min | $25,000 |

A normal sale gives 1 fame and helping a customer gives 2. Fame Levels 2–7 need 40, 120, 260, 480, 800 and 1,250 total fame.

A throwaway simulation of these values gave:

| Player | Second product | Percussion | **Band unlock** | Brass |
|---|---|---|---|---|
| Plays constantly, helps customers | 3 min | 40 min | **47 min** | 2.0 h |
| Plays constantly, never helps | 4 min | 47 min | **58 min** | 2.1 h |
| 3 minutes every 45 minutes, helps | 3 min | 28 min | **35 min** (6.8 h by the clock) | 75 min |

Times are minutes of actual play unless noted. Helping customers made up 19–33% of profit.

The simulation assumes every match is good. It leaves out goal rewards, small upgrades, special visitors and band costs. It also shows a **slow stretch between about 13 and 40 minutes**, which goals and cheap upgrades need to fill.

**Watch this:** helping customers brings the band 11 minutes sooner, but Brass only 8 minutes sooner over two hours. At normal price, helping mostly sells stock faster and doesn't add much money. Upgrades that reward it should arrive by the time Percussion opens.

## How it gets built

- **TypeScript, Vite and Preact.** Preact runs the menus and a canvas draws the building.
- **The simulation is separate from the display.** It is plain TypeScript with no browser code: `advance(state, seconds)`. Live play, offline progress, tests and the balance simulator all use that same function. Customers on screen illustrate sales and don't cause them, apart from help requests.
- **Content lives in data files.** Adding a product, venue, member or upgrade means adding an entry.
- **Saves have a version number** with migrations, so updates never wipe progress. Turning the device clock back gives zero progress.
- **Sprites are drawn at a small fixed size** and scaled by whole numbers to stay crisp. Characters combine body, hair, outfit and instrument layers.
- **Installable** to the home screen and playable offline.
- **Checks:** unit tests for the simulation, a balance script that reports unlock times, and a browser test at phone size.

```
src/
  sim/      game rules, offline progress, saves (no browser code)
  content/  departments, products, venues, members, songs, text
  scene/    canvas building, characters, animation
  ui/       menus, panels, minigame screens
  art/      sprites and palette
  audio/    chiptune sounds
tools/      balance simulator
```

### Hosting

- GitHub Pages, starting with the first real version. Until then, builds are shared as private playable artifacts.
- itch.io is a good second home for a wider release, because people browse for games there.
- **Choose the permanent address before sharing widely.** Saves belong to the web address, so moving later means every player has to use an export code.

## Milestones

Each one ends with something playable and a check-in before the next.

### M1: a shop worth tapping

- Building view with Strings and Percussion, using the table above
- Ordering, shelving, automatic sales and offline progress with a "while you were away" summary
- Customer requests
- Short list of goals that doubles as the tutorial
- First-pass art, basic sounds, saving, export/import

**Done when** a new player makes a sale within 30 seconds without instructions, a save survives closing the browser, and the balance script unlocks Percussion within 20–50 minutes of play.

### M2: the band moves in

- Fame Level 5 story moment, basement, naming, first two members
- Songs, setlist, Stage 1 venues, reviews
- Giving shop instruments to members
- Songwriting minigame

**Done when** a player can go from a new game to a first show, and band fame visibly speeds up the shop.

### M3: room to grow

- Brass and Woodwind, special visitors, staff automation, quality grades
- Stage 2 venues, more members, audition minigame, lineup bonuses

### M4: treasures and tours

- Keys and Electronic, rare finds, repairs, collection book, flea market minigame
- Stage 3 venues and first tours
- Balance and polish for a public release

### Later

Crafting, albums, awards night, world tours, custom song playback, seasonal events, and prestige as either a new city or a record label.

## Shop look: being decided

Four looks are playable side by side in `docs/mockup/looks.html`. All four run the same game, so the choice affects only the scene and its navigation.

| Look | Idea | Strength | Risk |
|---|---|---|---|
| Tower | Departments are floors, scroll up | Clear and polished | Very close to Tiny Tower |
| Instrument Street | Each department is a building shaped like a giant instrument, swipe sideways | Its own identity, room for venues on the same street | One shop visible at a time, needs off-screen pointers |
| Open floor | One room seen from above, knock through walls | Whole shop visible at once | Limited space, close to Kairosoft |
| Record | Shop rides a spinning record, stock plays notes | Most original, fun to touch | Hardest to read and tap |

## Interface rules (from the mockup)

- **The interface grows with the game.** There are no tabs on opening day. The Band tab appears with the band, and the Book tab after that.
- **One goal at a time**, always visible above the tabs. It doubles as the tutorial, and tapping it gives a hint.
- **Everything about the shop starts with a tap in the building.** Details slide up from the bottom, within thumb reach.
- **Every minigame has a skip button** that still gives a decent result.
- **Pixel font for headings and numbers only**, and it must have clear digits. The first one we tried made 5 look like 8.
- **The opening must always leave the player able to restock.** Starting cash was raised from $60 to $100, the price of the first ukulele order.

## Settled questions

- Customers are matched to instruments by clue, with more kinds of request to follow.
- Songwriting uses falling notes for now. A note grid can come with custom songs.
- The tone is gentle, silly and cartoonish, with nerd jokes in item descriptions.
- The game is portrait only, centered on desktop.
