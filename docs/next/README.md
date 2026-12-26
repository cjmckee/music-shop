# What comes next: offline, rare finds, tours

**Status: step 1 is live since December 26, 2026, and works on a real Android phone, and still has to be tried on a real iPhone. Steps 2 and 3 are a plan.** Written for whoever builds it, starting from `main` at `0f22332`. This is the rest of M4 in [the plan](../PLAN.md). Where the two differ, this one wins.

Three steps, in this order. **Each one is finished, checked by the owner and released before the next one starts.**

| Step | What the player gets | Size | Waiting on the owner |
|---|---|---|---|
| [1. Home screen and offline](#step-1-home-screen-and-offline) | An icon on the phone, and a game that opens without a connection | Small | A try on a real iPhone |
| [2. Rare finds](#step-2-rare-finds) | A flea market, 24 odd instruments, a Book tab, the Collector | Medium | A yes to the [screens and texts](../finds/README.md) |
| [3. City venues and tours](#step-3-city-venues-and-tours) | Three bigger venues, three tours with postcards, more Fame Levels | Large | Approval of screens and texts |

The order matters: step 3 needs the extra Sound that rare finds bring.

Numbers marked **measured** come from the real rules or the robot players. Everything else marked **proposed** is a starting point: run the robots, then change it.

## How to work on this

- **Every push to `main` puts the game live for everybody.** Work on a branch. Push to `main` only when the owner has said yes to that step.
- The repository is public. Keep private links and personal details out of it.
- For steps 2 and 3, show the owner mock screens and the full list of names and texts **before** building. `docs/genres/` shows the form: a short README, `screens.ts` that draws with the game's own art, and a table of every name. Say which ones you are least sure of.
- Rules for the interface are at the end of [the plan](../PLAN.md#interface-rules-from-the-mockup). The ones that get broken most: no sentences explaining things, one button size (`Act` in `src/ui/bits.tsx`), cash green and fame purple, everything fits 360 x 600.
- **The shop earns the money and the band earns the fame.** Nothing pays cash or fame just for time passing.
- Every upgrade must say what it changes and whether that is one shop, every shop or the band.
- Changing the save: raise `SAVE_VERSION`, add a step in `src/sim/save.ts`, never edit an old one, and add a save of the old version to `tests/save.test.ts`. Goals are remembered by position, so add at the end or shift old saves.
- Luck is passed in as `rnd`, as in `collectSong`, so tests can repeat it.
- Before asking for a release: `npm run typecheck`, `npm test`, `npm run e2e` on both phone sizes, and `npx vite-node tools/pace.ts 0`. After it: open the live game with a save from the version before.

## Step 1: home screen and offline

**Built.** The owner decided: the name is **Music Alley**, the address stays `cjmckee.github.io/music-shop`, and music needs a connection. What differs from the text below:

- A save with more shops than this copy knows counts as newer too. Five shops were once added without raising `SAVE_VERSION`. A test now fails when shops, products, musicians, venues, genres or extras are added without raising it.
- The fix only protects from the release that has it. Copies from before still wipe newer saves, so step 1 had to be live before anything raises `SAVE_VERSION`.
- A new version takes over at the next opening, before anything is drawn, also when another tab is still open.
- The save is asked to be kept from the second visit on, and once a week at most, because Firefox puts the question to the player.
- Shared links show a picture and the name, without any text: the owner wants none, so `index.html` has no description either. `npm run icons` draws the picture and the icons.
- **Still to do:** try it on a real iPhone. A real Android phone works.

### Fix this first: an old copy can wipe a newer save

**Measured, in the game as it is now.** When a copy of the game opens on a save from a *newer* version, it cannot read it, starts a new shop and saves that over the old one. A save with 8 shops became 1 shop with $118. A copy stays under `music-shop-save-unreadable`, but no player would find it.

Today it takes a tab left open during an update. Keeping the game on the phone makes old copies normal, so this comes first:

- A save with a higher version than `SAVE_VERSION` is **never written over**. That covers all three ways in: opening the game, coming back to a tab (`takeNewerSave`), and the regular save.
- The game stops there and offers one button, *Update*, which gets the new version and reloads.
- Pasting a save code from a newer version says the same, instead of failing.
- Test it in a browser, with two tabs as well.

### Decide with the owner before release

**1. The address.** Saves and home screen icons belong to the web address. Changing it later strands both.

| Option | Good | Bad |
|---|---|---|
| **Own domain** (suggested if the game will be shared widely) | Permanent, can move to any host | A yearly fee, and the owner has to buy it and set up DNS |
| Stay at `cjmckee.github.io/music-shop` | Free, nothing to do | Tied to the GitHub account and repository name |

itch.io can be a second home later, not the main one: the game runs inside their page, with separate saves.

If the address changes, **the move button goes out first**: a release at the old address with one button that opens the new one with the save inside the link, after the `#`, so it is never sent to a server. The new address asks before it replaces a shop. Leave that up for a while before switching. GitHub's documentation does not say whether the old address keeps working once a domain is set, so assume it does not: the old page may never open again, and the saves with it.

**2. The name.** "Music Shop" is still a working title, and it goes under the icon. About 12 letters fit.

### What to build

- **A manifest** (`public/manifest.webmanifest`): name, `standalone`, portrait, theme color `#2f9fd8`, and relative `start_url` and `scope`, because the game lives in a subfolder.
- **Icons** drawn from the game's own art by a script: 192, 512, a 512 with a safe margin for Android, and 180 for iPhone.
- **A service worker** that keeps the page, script, styles and the three `woff2` fonts, about 300 KB. A small handwritten one is enough. The build has to give it the file names, since they change with every version.
- **Updates:** look for a new version when the game opens. It takes over the next time the game is opened, never in the middle of play.
- **Ask to keep the save** with `navigator.storage.persist()`. Browsers may otherwise clear it, and Safari does so when somebody uses it for 7 days without visiting the game.
- **Full screen:** add `viewport-fit=cover` and keep the top bar and tabs clear of the notch and the home bar. No style does this yet.
- **Settings** gets one row, *Add to home screen*, only where it can work. On Android it opens the browser's own question. On iPhone there is no such question, so it shows the Share icon and the steps in pictures.

**Music stays online.** The five songs are 12 MB, 40 times the rest of the game. Without a connection the game plays sound effects only, which `src/audio/music.ts` already copes with. The service worker must leave `/music/` alone: browsers ask for songs in pieces, and answering that wrongly breaks them even online.

### Traps

- **iPhone keeps a separate save for the icon.** Someone who plays in Safari and then adds the icon probably starts from nothing. So the iPhone steps begin with *Copy save code*, and a new game opened from the icon offers *Paste save code* once. Reports on this are old, so check it on a real iPhone.
- **Not in the playtest build.** `VITE_PLAYTEST=1` builds run inside another page and must not install a service worker. The browser tests use that build too, so the offline tests need a normal build on their own port.
- A broken service worker is hard to take back. Keep a version ready that removes itself and its files.

### Done when

- Opened once, the game starts in airplane mode with the save intact, and the shops have earned as usual.
- An update arrives without losing anything, from any earlier version.
- An old copy can never write over a newer save.
- It has been tried on a real Android phone and a real iPhone. A browser test cannot stand in for the iPhone.

## Step 2: rare finds

### Why

**Measured:** players run out of things to buy. When everything is bought they hold $24 to $199 million, with nothing to spend it on. The strongest possible band has 165 Sound, and the concert hall needs 138 for five stars, so better instruments no longer matter either.

Rare finds fix both: something to spend on, and a reason to change the band again.

### In short

1. A **flea market** stall opens on the street.
2. The player pays for a table and digs through it, or skips the digging. **There is always a find.**
3. The find goes into the **Book**, and then to one of three places: a musician, a shop window or the Collector.

### What a find is

One particular instrument with a name and one line of backstory, such as *"The Apology Tuba. Comes with a note. The note is not enough."* It is always one of the 24 instruments in the game, so its shop, its musician and its genres already work.

**24 finds, one for each instrument.** That keeps the writing small: 24 names and 24 lines.

| Rarity | How many | Sound in a musician's hands | In a shop window | Price tag |
|---|---|---|---|---|
| Common | 10 | 4, the same as Signed | That shop sells 5% faster | $25,000 |
| Rare | 8 | 5 | 10% faster | $500,000 |
| Legendary | 6 | 6 | 15% faster | $10 million |

All proposed. A common one is still useful: only a musician's favorite can be Signed, and other instruments stop at Custom, which is 3. That makes a genre cost less Sound.

**The six legendary ones must be the favorites of Dot, Moe, Gus, Wim, Vee and Seraphina.** Together they make one of the strongest stages, and step 3 counts on it. **Measured,** with everything else at its best:

| Legendary finds on stage | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|
| Most Sound possible | 165 | 169 | 174 | 178 | 183 | 187 | 192 |

**Changes from the plan:** rarity belongs to the find, and there is no condition and no repairing of finds. They would double the numbers on screen without adding a choice.

### What to do with one

A find is in **one place at a time**, and can be moved whenever the band is home.

| Place | What it changes | For |
|---|---|---|
| A musician | More Sound at every show | The band |
| A shop window, one for each shop | That shop sells faster | One shop |
| The Collector | Cash, once. It leaves, and the Book remembers it | |

The **Collector** is a fourth special visitor, who comes only when there is a find that is not in use, and pays three times the price tag. Anything the player is using is never offered.

### The flea market

**Changed with the owner:** it is not always open. Every show with 4 or 5 stars brings a flyer, the venue decides which table comes, and it leaves after one dig. [Rare finds](../finds/README.md#getting-the-market-to-town) has the rules, and they replace the *Opens with* column and the 2 hours below.

Past the kiosk, at the left end. It opens with the fourth shop, Woodwind.

| Table | Price | Can hold | Opens with |
|---|---|---|---|
| Shoebox | $50,000 | Common, sometimes rare | Woodwind |
| Garage clearance | $1 million | Mostly rare | Electronic |
| Estate sale | $20 million | Rare, often legendary | Orchestra |

- One dig, then the stall needs 2 hours to restock. That is a timer like any other and runs while the player is away.
- **Never the same find twice** while the player still has it. One that was sold can turn up again.
- A table with nothing left to find is greyed out.
- Profit comes only through the Collector. Check that nobody can earn more by digging than by running the shops.

**The minigame:** a table covered in junk, and a few taps to lift things. What lies near the treasure gives it away, for example dust that gets thinner. About 20 to 30 seconds, one thumb, playable with sound off, with a keyboard and with reduced motion. Finding it makes the better rarity of that table more likely. Running out of taps, or skipping, still gives a find.

### The Book

A third tab, which appears with the first find. One shelf for each shop, with three places on it. A find not yet seen is a shadow of its instrument, as in the list of genres, which works well. Tapping one shows its story and where it is.

### In the code

- `src/content/finds.ts`: the finds, rarities, tables and Collector's price. `src/sim/finds.ts`: digging, placing, selling.
- **Save:** which finds have been seen, which are owned and where each one is, and the stall's timer. Someone holding a find must hand back the shop instrument first and get one back after. `give` in `src/sim/band.ts` puts the old instrument on the shelf, and **a find must never become shelf stock**.
- `memberSound` adds `grade`, and `parseSave` limits it to Signed. Keep the find separate from the grade, and work out the Sound from it.
- `lineup` and `partFor`, which set up a genre with one tap, must know about finds.
- **Art:** the instrument's own sprite in new colors, the way `SIGNED_PAINT` does it, plus one odd detail for the legendary ones.
- `bounds` in `src/scene/street.ts` sets how far left the street goes.
- **Goals** for the shop, at the end of the list: find something, put one in a window, find 12, find all 24.
- **Robots** in `tools/bots.ts` must dig, place finds and sell to the Collector, or the pace tests say nothing about this.

### Done when

- The robots reach Orchestra and the concert hall within 20% of the times in `tests/pace.test.ts`. Finds are for afterwards and should not rush the middle of the game.
- A player who digs whenever they can needs more than a few days for all 24.
- Digging is still fun the tenth time. Only the owner can judge that, so ask.

## Step 3: city venues and tours

### Fame Levels first

**Measured:** the last Fame Level, 26, needs 1.1 million fame. Robots get there at about the time Orchestra opens and finish with 9 to 29 million. From there **fame does nothing**, and new venues that pay fame would be pointless.

- Carry the list on in the same steps, 40% more each time. That puts level 30 at 4.2 million, 36 at 32 million and 40 at 122 million.
- Some players will jump up to ten levels at once when this goes live. Show that as one celebration, not ten.
- Each level makes everything sell 5% faster and adds 4% more customers. It also adds a stroller every two levels, so put a limit on how many people walk the street, for slow phones.
- Run the robots right after this change, before adding anything else.

### Three venues

Added to `src/content/venues.ts` under the rules written at the top of that file: 2 stars need more Sound than 4 stars at the venue before, and fame per minute is 2.5 times higher.

| Venue | Time | Sound for 1 to 5 stars | Fame, 1 star | Cash, 1 star |
|---|---|---|---|---|
| Concert hall, today | 60 min | 0, 110, 118, 127, 138 | 145,000 | $350,000 |
| Theater | 75 min | 0, 130, 138, 147, 157 | 450,000 | $1.1 million |
| Radio session | 90 min | 0, 150, 158, 167, 177 | 1.4 million | $3.3 million |
| Festival | 2 h | 0, 170, 177, 184, 190 | 4.5 million | $11 million |

Proposed, but the Sound is checked against the **measured** table in step 2. The theater is possible without any finds. The radio session needs one legendary find for four stars. The festival needs five for four stars and all six for five. Robots who have bought everything have 138 to 151 today.

The times are shorter than the 2 to 6 hours in the old plan, because tours are the long ones.

Each venue needs a picture, a sign for the garage door and five reviews with a name: 15 new jokes.

**Watch out:** the theater opens with four stars at the concert hall. Players who already have those need to play it once more, because the save does not know.

### Tours

A tour is a long trip the player sends off and forgets. Each new venue opens a route, with four stars.

| Route | Time | Opens with 4 stars at | Meant for |
|---|---|---|---|
| Around the lake | 2 h | Theater | Between two visits |
| Coast to coast | 8 h | Radio session | Overnight |
| The long way home | 24 h | Festival | A weekend |

Proposed. The old plan had 30 minutes for the shortest, but that is now shorter than one show.

- **It pays once, on return, mostly in fame.** Less per minute than playing shows one after another, but more than a single show left waiting. So playing actively always pays best, and a tour is best when leaving.
- Stars work as at a venue, from the Sound when they leave. A genre and the tour bus count too. Decide whether the bus and Gus shorten a tour, and show the real time on the button either way.
- Tours are free, like shows.
- The band is away, so no shows, no changes to the stage and no sales rush. The shops, songwriting and buying gear carry on.
- **Postcards** arrive along the way, one for about every sixth of the trip. They are kept in the Book and never ask for anything. Six for each route makes 18 short texts. Each route needs its own running joke, so they are worth collecting.
- When they return, the bus stands outside the garage. Tap it for the cash, the fame and the last postcard.

### In the code

- A tour and a show can never run together. `canChange` asks `b.show`, and so do several places on screen, so give "the band is away" one shared function first.
- Timers that finish while the game is closed already work: `runBand` in `src/sim/advance.ts`. The *while you were away* report must mention postcards.
- **Save:** the running route with its time and stars, and the postcards received.
- Band goals go after "Find all 14 genres", at the end, so nobody's place moves.
- The robots need to choose between a show and a tour, the short-visit ones above all.

### Done when

- Every venue can get five stars with what the player can own, checked by a test.
- Leaving for the night with a tour pays better than leaving with a show, for the two robots who visit briefly.
- No tour pays more per minute than the best show, for the two robots who play constantly.
- The street still runs smoothly on a cheap phone at the highest level.

## Questions for the owner

| Question | Before | Suggested |
|---|---|---|
| 24 finds, without conditions or repairs? | Step 2 screens | Yes |
| Tours of 2, 8 and 24 hours? | Step 3 screens | Yes |

## After this

Balance and polish for a public release, then the list under *Later* in the plan. A unique result for each genre is parked there too: a good idea, but a lot to write.

## Sources

- iPhone icons and separate saves: [WebKit bug 181849](https://bugs.webkit.org/show_bug.cgi?id=181849), from 2018
- Clearing after 7 days: [The Register, 2020](https://www.theregister.com/2020/03/26/apple_relax_were_not_totally/)
- Keeping storage: [WebKit, 2023](https://webkit.org/blog/14403/updates-to-storage-policy/)
- Songs and service workers: [Chrome's guide](https://developer.chrome.com/docs/workbox/serving-cached-audio-and-video)
- Domains: [GitHub Pages](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/about-custom-domains-and-github-pages)
