# What comes next: offline, rare finds, tours

**Status: step 1 is live since December 26, 2026, and works on a real Android phone, and still has to be tried on a real iPhone. Step 2 is live since December 26, 2026. Step 3 is live since December 27, 2026.** Written for whoever builds it, starting from `main` at `0f22332`. This is the rest of M4 in [the plan](../PLAN.md). Where the two differ, this one wins.

Three steps, in this order. **Each one is finished, checked by the owner and released before the next one starts.**

| Step | What the player gets | Size | Waiting on the owner |
|---|---|---|---|
| [1. Home screen and offline](#step-1-home-screen-and-offline) | An icon on the phone, and a game that opens without a connection | Small | A try on a real iPhone |
| [2. Rare finds](#step-2-rare-finds) | A flea market, 24 odd instruments, a Book tab | Medium | Whether [digging](../finds/README.md) stays fun |
| [3. City venues and tours](#step-3-city-venues-and-tours) | Three bigger venues, three tours with postcards, more Fame Levels | Large | Nothing |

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

**Built.** [Rare finds](../finds/README.md) has the rules, every text and the numbers. What the owner changed from the first plan:

- The flea market is not always open. Every show with 4 or 5 stars brings it, and the venue decides which table comes.
- Each table holds one rarity.
- Players dig until they find it. There is no limit on taps and no way to skip it.
- Finds cannot be sold, so there is no Collector.
- The Book is sorted by rarity, not by shop, and has goals of its own instead of a place at the end of the shop's list.

### What step 3 counts on

The six legendary finds are the favorites of Dot, Moe, Gus, Wim, Vee and Seraphina. Together they make one of the strongest stages. **Measured,** with everything else at its best:

| Legendary finds on stage | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|
| Most Sound possible | 165 | 169 | 174 | 178 | 183 | 187 | 192 |

### Still to do

- Look again at goals: done, and live since December 26, 2026. See [docs/goals](../goals/README.md).
- The owner plays it for a while. Only they can judge whether digging is still fun the tenth time.

## Step 3: city venues and tours

**Built.** [Tours](../tours/README.md) has the rules and the numbers. Where the two differ, that page is right: fame levels without an end, tours that open much earlier and pay by the best show, two postcards a trip, and a stadium in the place of the theater.

### Fame Levels first

**Measured:** the last Fame Level, 26, needs 1.1 million fame. Robots get there at about the time Orchestra opens and finish with 9 to 29 million. From there **fame does nothing**, and new venues that pay fame would be pointless.

- Carry the list on in the same steps, 40% more each time. That puts level 30 at 4.2 million, 36 at 32 million and 40 at 122 million.
- Some players will jump up to ten levels at once when this goes live. Show that as one celebration, not ten.
- Each level makes everything sell 5% faster and adds 4% more customers. It also adds a stroller every two levels, so put a limit on how many people walk the street, for slow phones.
- Run the robots right after this change, before adding anything else.

### Three venues

**Changed since:** songs wear out now, so the Sound below is too high. The new numbers are in [docs/tours](../tours/README.md#three-venues).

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
| Does the street run smoothly on a cheap phone? | Nothing | A look at a high fame level |

## After this

Balance and polish for a public release. [The first hour](../first-hour/README.md) is live since December 27, 2026. [Songwriting upgrades](../songs/upgrades.md) are live since the same day. Then the list under *Later* in the plan. The unique result for each genre that was parked there is built: [the boosts](../genres/README.md#the-boosts).

## Sources

- iPhone icons and separate saves: [WebKit bug 181849](https://bugs.webkit.org/show_bug.cgi?id=181849), from 2018
- Clearing after 7 days: [The Register, 2020](https://www.theregister.com/2020/03/26/apple_relax_were_not_totally/)
- Keeping storage: [WebKit, 2023](https://webkit.org/blog/14403/updates-to-storage-policy/)
- Songs and service workers: [Chrome's guide](https://developer.chrome.com/docs/workbox/serving-cached-audio-and-video)
- Domains: [GitHub Pages](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/about-custom-domains-and-github-pages)
