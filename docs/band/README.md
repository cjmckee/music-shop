# The band: plan and handoff

**Status: built.** This is milestone M2 of [the main plan](../PLAN.md). [What was built differently](#what-was-built-differently) is at the end. Content is in `src/content/band.ts` and `venues.ts`, the rules are in `src/sim/band.ts`, and the screens are in `src/ui/band.tsx`, `src/ui/song.tsx` and `src/scene/garage.ts`.

The pictures are the mockups it was built from. The game is the real version. To open them, run `npm run dev` and visit `/docs/band/screens.html#home`. The names are `noise`, `meet`, `home`, `member`, `show`, `away`, `review`, `poster`, `swap` and `later`.

## Changed since: one musician for each shop

The rest of this page describes the first design, with posters and a long list of people. Now there are eight, one for each shop. This replaces every part about posters, limits and picking newcomers.

- **They join when their shop opens,** on a free stage spot or else the sofa. No posters.
- **They only play what their shop sells,** so there are three instruments to choose from, one of them their favorite.
- **Everyone can reach skill 5.** With nobody to replace Dot and Moe, a limit would only be a dead end.
- **The choice left is which five of the eight go on stage.** Every quirk is a different kind.
- **A stage spot can only be bought when somebody is waiting for one.**

| Shop | Musician | Favorite | Skill | Charm | Quirk |
|---|---|---|---|---|---|
| Strings | Dot | Ukulele | 1 | 2 | +5% fame |
| Percussion | Moe | Bongos | 1 | 1 | +5% cash |
| Brass | Gus | Tuba | 2 | 3 | Shows take 20% less time |
| Woodwind | Wim | Recorder | 2 | 4 | An extra try for songs |
| Keys | Cosima | Grand piano | 3 | 5 | Sales rush lasts x2 |
| Electronic | Vee | Synthesizer | 3 | 1 | +3 Sound for crowds over 50 |
| Folk | Fergus | Bagpipes | 4 | 5 | Everyone on stage learns x2 |
| Orchestra | Seraphina | Concert harp | 4 | 5 | +1 Sound for everyone on stage |

**Songs changed too:** their stars are luck now, they wear out, and old ones go on albums. See [songs](../songs/README.md).

Save version 7 hands the best skill and instrument quality of everyone who left to the musician who stays.

## In short

- Two regulars are caught jamming in your garage. You name the band, and a **Band tab** appears.
- The band looks after itself. You make four kinds of choice: **where to play, what to write, who is on stage and what they play**.
- Shows run in the background, like deliveries. You send the band off, get on with the shop, and collect the result when the van is back.
- Members get better by playing shows and by using **better instruments from your shop**.
- Every venue starts at 1 star, and better bands get more. **Four stars opens the next venue**, and the climb starts again for bigger rewards.
- After a good show, the crowd wants to buy **what the band was playing**. The shop feeds the band, and the band feeds the shop.
- Nothing can go badly wrong. Nobody quits, needs paying or gets unhappy. A bad show pays less and gets a funnier review.

## How the band is introduced

<p><img src="noise.png" width="240" alt="The garage at dusk with notes floating out"> <img src="meet.png" width="240" alt="Caught jamming: Dot and Moe, and a box to name the band"></p>

1. **Before they arrive (Fame Level 3).** Dot and Moe start turning up among the customers, always looking the same. Dot only asks for ukuleles and Moe only asks for bongos. No explanation.
2. **The noise (Fame Level 5 and Percussion open).** The garage door rolls up. It is dark, there are eyes, and notes float out. The goal bar switches to *Find out what that noise is*.
3. **Caught jamming.** Tap the garage and meet Dot and Moe. Name the band, or tap Random for ideas. One button, no tutorial text.
4. **The Band tab appears**, and the goal bar suggests a first show. The band already knows one bad song, *The Fridge Hum*, so they can play at once. The very first show takes **one minute** instead of five, so the player sees the whole loop straight away.

Dot and Moe are fixed, so everyone gets the same first scene. They are also **the weakest members in the game**. Their first show gets 1 star, and they are meant to be replaced.

## Managing the band

<p><img src="home.png" width="240" alt="The Band tab: the garage, two main buttons and the setlist"> <img src="later.png" width="240" alt="The same screen later, with three members on stage and Dot and Moe on the sofa"></p>

The Band tab is the inside of the garage. **Tap a person to manage them.** There is no separate list of members.

- **Sound** is the one number that matters. More Sound means more stars at every venue.
- **Four buttons, most used first.** *Play a show* and *Write a song* are on top, and both can run at the same time. *Sound* and the genre come below. *Upgrades* sits beside the name. Simulated players who look in every 45 minutes write 22 songs and leave for 12 shows or tours a day, change genre 3 times and buy 1 or 2 upgrades.
- **Buttons never change places.** While the band is on tour, the way there hangs in the empty garage, and the show button counts down as it does for a show.
- **What can be tapped in the picture looks like a button.** Everybody has a raised plate with the Sound they bring before songs and boxes, as in their list of instruments, so people on stage and on the sofa compare. A free spot has a gold plus.
- **Crates on the rug** are stage spots you have not opened yet. The next ones have a sign with the price, or the fame level they need. It turns gold and moves once you can buy the spot, and there is none while nobody is waiting for a place.
- **Every instrument of their shop is in the list,** also when there is none to have. Those are gray and say *Out of stock* or *Not sold yet*. The first time, the cat explains it.
- **The setlist shows every slot:** songs in the filled ones, a dashed *Free slot* where a new song can go, the next one with a lock and its price, and a small lock for each one after that. (The pictures are older.)
- **The sofa** has room for everybody who is resting.
- **A red dot on the tab** means something is ready.

A normal visit takes under 20 seconds: collect the show, send the next one, start a song, back to the shop.

## Members and how they improve

<p><img src="member.png" width="240" alt="Dot's card, with skill, charm and a choice of instruments"></p>

| | What it does | How it goes up |
|---|---|---|
| **Skill** | Adds to the band's Sound | By playing shows, **up to that person's own limit**. The number of bars shows the limit: three for Dot and Moe, five for the best |
| **Charm** | Each point adds 2% fame to every show | Never. It is who they are, and a reason to choose one person over another |
| **Instrument** | Adds 0 for Student, 1 for Standard, 2 for Pro, 3 for Custom | You give them a better one from the shop |
| **Favorite** | Adds 1 when they play their favorite instrument | Fixed. Anyone can play anything else without a penalty |
| **Quirk** | One small bonus, with a joke | Fixed |

**Giving an instrument** takes one from the shelf, and the old one goes back in its place. The card shows the Sound each choice would give. Dark is what they play now, and green is the best choice. Improving a product in the shop does not change what the band already holds, so there is always a reason to visit them after an upgrade.

### The first eight

| Name | Favorite | Skill | Limit | Charm | Joke | Quirk | From |
|---|---|---|---|---|---|---|---|
| Dot | Ukulele | 1 | 3 | 2 | Always late. The entrance is incredible. | +5% fame | Start |
| Moe | Bongos | 1 | 3 | 1 | Refuses to look at the audience. They love it. | +5% cash | Start |
| Theo | Acoustic guitar | 2 | 4 | 4 | Knows one song. Now you do too. | +1 star for songs | Level 6 |
| Harold | Drum kit | 3 | 4 | 1 | Retired accountant. Has counted everyone in since 1974. | +15% cash | Level 6 |
| Nan | Tambourine | 1 | 4 | 5 | Somebody's nan. Nobody knows whose. | Sales rush lasts x2 | Level 6 |
| Olive | Bongos | 2 | 4 | 3 | Practices at 4 am. Sorry. | Learns x2 | Level 6 |
| Bex | Electric guitar | 3 | 5 | 3 | Only solos. Even in conversation. | +2 Sound if the only strings | Level 8 |
| Vic | Electric guitar | 4 | 5 | 1 | Asked to leave three villages. One was next door. | +2 Sound for crowds over 50 | Level 8 |

A quirk only counts while that member is on stage. Everyone is hand-written, not random, so each one is worth meeting. **Each new shop brings its own people:** Brass brings Gus, who names every tuba. Their looks are in `docs/band/cast.ts`.

## Finding and swapping members

<p><img src="poster.png" width="240" alt="Three candidates who answered the poster"> <img src="swap.png" width="240" alt="Choosing who leaves: three people on stage and two on the sofa"></p>

1. **Make room.** The third stage spot opens at Fame Level 6 for $6,000, and the fourth at Fame Level 7 for $30,000.
2. **Put up a poster.** It costs $1,000, then four times more each time, up to $16,000. It takes 10 minutes.
3. **Pick one of three.** Better people answer as your Fame Level rises. They arrive with their own instrument at Student quality. Anyone you turn down may answer a later poster. You can also pick nobody. If fewer than three people are left, show those, and hide the poster button once there is nobody new.
4. **Swap whenever you like.** Tap someone and choose *Rest on the sofa*, or tap someone on the sofa and choose *Go on stage*. Resting costs nothing and they keep their skill. Somebody always stays on stage.
5. **A newcomer takes a free stage spot, or else joins the others on the sofa.** Nobody ever leaves, so the player collects the whole roster.

**Why swap at all?** The stage only has room for four, and everyone has a limit, so Dot and Moe will hold the band back in the end. A newcomer often starts out worse and ends up better. Quirks also suit different jobs: Vic for big crowds, Harold when you need cash, Olive or Nan when you can afford to train someone. Odd lineups will also unlock joke genres in M3.

## Shows and songs

<p><img src="show.png" width="240" alt="Choosing a venue, with the stars to expect"> <img src="away.png" width="240" alt="The garage is shut, with a sign saying where the band is"> <img src="review.png" width="240" alt="The result: stars, a review, cash, fame and a sales rush"></p>

**Before:** every open venue shows the stars you will get and what it pays. There is no luck involved, so sending the band is never a gamble. The next venue is greyed out and shows what opens it.

**During:** the garage is shut with a sign on the door, and a small purple timer sits on the street. The band cannot be changed until they are back. Everything else carries on, including when the game is closed.

**After:** the van returns and a gold star floats over the garage. Tap it for the stars, a review, the pay, anyone who improved and any venue that just opened. The result waits as long as it needs to.

**Songs** take 8 minutes to write. When one is ready, the player can play the note-tapping minigame from the first mockup for one extra star, or skip it. A song has 1 to 5 stars, as many as the average skill on stage, and the best ones fill the setlist by themselves. The setlist starts with one song. The second costs $4,000 and the third $15,000.

## How stars and rewards work

**Every venue is a climb from 1 star to 5.** Stars depend on the band's Sound. A bigger venue needs more Sound for each star, so the same band gets fewer stars there, but earns more:

| Same band, Sound 16 | Stars | Cash | Fame | Time |
|---|---|---|---|---|
| Shop floor | 5 | $600 | 60 | 5 min |
| Backyard party | 4 | $2,500 | 250 | 10 min |
| Coffee shop | 1 | $4,000 | 375 | 15 min |

**What grows, and what it does:**

| What grows | How | What it changes |
|---|---|---|
| Members | Shows, up to their limit. Then replace them | Sound |
| Instruments | Better quality from your shop | Sound |
| Songs | Write more, and open more setlist slots. Every star in the setlist adds 5% | Sound |
| Stage spots | Cash and Fame Level | Sound |
| Venue | 4 stars opens the next one | The size of the reward |

So the band, instruments and songs all raise **Sound**. Sound earns **stars**, and each extra star adds half as much again to the reward. The venue sets **how big that reward is**.

**Venues do not grow. You move up to better ones.** The band you need for 4 stars at one venue is the band that gets 1 star at the next. Moving up never costs you: 1 star at the new place earns as much a minute as 4 stars at the old one. Old venues stay open for quick shows.

**The five venues get bigger every time**, and the list shows it with a picture and a crowd size. The ones still to come are shown as shadows, so the whole ladder is visible from the first day:

| | Venue | Crowd |
|---|---|---|
| 1 | Shop floor | 5 |
| 2 | Backyard party | 20 |
| 3 | Coffee shop | 40 |
| 4 | Corner bar | 100 |
| 5 | Music club | 300 |

After these come the town hall, a county fair and a concert hall, then theaters, festivals and tours.

## How the band helps the shop

- **Fame.** The band is the fastest way to earn it, and every Fame Level makes the whole shop sell 5% faster.
- **The crowd wants what they heard.** After a show with 3 stars or more, the products the band played sell 50% faster for 10 minutes. This makes lineup a shop decision too: a tuba in the band sells tubas.
- **Something to save for.** In simulated play, cash starts to pile up after about 70 minutes with nothing to buy. Stage spots, posters and songs use it.

## The numbers

These come from a rough simulation on top of the real shop rules, except the sales rush, which is not simulated. Treat them as a starting point.

`Sound = (skill + quality + favorite, for everyone on stage, plus quirks) x (1 + 5% for each star in the setlist)`

Sound is rounded down. An empty setlist slot adds nothing. The table shows the Sound needed for each star:

| Venue | 1 star | 2 | 3 | 4 | 5 | Opens with |
|---|---|---|---|---|---|---|
| Shop floor | Any | 5 | 7 | 9 | 11 | The band |
| Backyard party | Any | 11 | 13 | 16 | 19 | 4 stars at the shop floor |
| Coffee shop | Any | 21 | 26 | 31 | 37 | 4 stars at the backyard party |
| Corner bar | Any | 37 | 43 | 50 | 58 | 4 stars at the coffee shop |
| Music club | Any | 58 | 66 | 76 | 88 | 4 stars at the corner bar |

| Venue | Time | Costs | Cash at 1 star | Fame at 1 star |
|---|---|---|---|---|
| Shop floor | 5 min | Free | $200 | 20 |
| Backyard party | 10 min | $300 | $1,000 | 100 |
| Coffee shop | 15 min | $1,000 | $4,000 | 375 |
| Corner bar | 20 min | $3,000 | $12,000 | 1,200 |
| Music club | 30 min | $10,000 | $40,000 | 4,500 |

`Reward = the amount at 1 star x (1 + half for each extra star)`

Charm (fame only) and quirks are added on top. So 5 stars pays three times what 1 star does.

**Two rules for every new venue:** 2 stars must need more Sound than 4 stars at the venue before, and its fame per minute must be about 2.5 times higher.

- Practice: each member on stage gets 1 point per 5 minutes of show. The next skill level needs 2, then 3, then 7, then 13 points.
- Song stars: the average skill on stage, rounded down. The minigame adds one, and so does Theo. Never above 5, and no luck involved.

**What the simulation shows**, in minutes played:

| Player | Level 6 | Level 7 | Level 8 | Backyard party | Coffee shop | Corner bar | Music club |
|---|---|---|---|---|---|---|---|
| Helps customers, shop only | 39 | 55 | 79 | | | | |
| Helps customers, with the band | 36 | 49 | 64 | 39 | 69 | 99 | 134 |
| Never helps, shop only | 78 | 99 | 129 | | | | |
| Never helps, with the band | 74 | 88 | 106 | 68 | 98 | 153 | |

- **Two traps we already hit.** If a small venue pays too well, nobody moves on. That also happened when venues could grow: a big backyard party beat the coffee shop forever.
- The simulation leaves out quirks and assumes members always get the best instruments in the shop.
- Players who only check in rise quickly, and cash still piles up after about 100 minutes. Fame Levels above 7 and later costs need another look once more venues arrive.

## What changed from the main plan

- Two fixed first members instead of a choice of two.
- Finding members by poster moves up from M3, because swapping people is half the fun. The audition minigame stays in M3.
- Shows run in the background from the start. Watching one live and tapping along can come later.
- The sales rush after a show is new.
- Venues open with stars instead of Fame Level, and the corner bar and music club move up from M3.

## Settled with the owner

- Dot and Moe always come first. They are weak, with basic quirks, and are meant to be replaced.
- Venues do not grow. There is a clear step from each one to the next, and every one starts at 1 star. They grow in prestige, shown by the picture and the crowd.
- The sofa has no limit, and nobody is ever sent home (changed after building). The picture of the swap and the goodbye screen are out of date.
- A good show boosts sales of what the band played.

---

# Building it

For whoever implements this. Read [the project README](../../README.md) and the "How it gets built" and "Interface rules" sections of [the main plan](../PLAN.md) first.

## House rules

- The simulation in `src/sim/` is pure: no screen, no clock, no `Math.random`. Pass randomness in, as `makeRequest` does.
- Everything timed goes through `advance`. It runs live play, time away, the tests and the balance robots.
- Content goes in `src/content/`, so adding a member or venue is adding an entry.
- Every action returns whether it happened, and changes nothing when it did not.
- Things on the street are drawn on the canvas, and every one of them needs a keyboard button in `.keys` in `App.tsx`.
- Everything must fit a 360 x 600 screen and work with sound off and with reduced motion.
- Do not use the old mockup code in `docs/mockup/`. Only copy the note-tapping idea and the reviews.

## Keep it wordless

The owner's clearest note so far: **if you have to explain it, the design needs work.** Before adding a line of text, try a picture, a number or a state.

- Buttons use `Act` and `Time` from `src/ui/bits.tsx`: one size, a verb on top, then cost, then time. Never a sentence.
- **Fame gets a small icon, like time does.** Rewards read cash, then fame: `$525`, a small star, `56`. Never write the word. Fame is always purple and cash green, so neither is mistaken for the gold rating stars. Add it next to `Time` in `src/ui/bits.tsx` (the drawing is `fame` in `screens.ts`) and use it for the shop's rewards too.
- A button that cannot be used is greyed out and still shows its cost. Do not add "needs", "short by" or "to go". The next venue shows the four stars and the place that open it, and later ones are shadows with only a name and a crowd.
- While something is under way, its button shows a small picture and a countdown, like the van in the Stock tab.
- Small bonuses flash above the money and disappear, like the 20% for helping. Do not list them.
- Jokes belong to characters and reviews. They are not explanations, so they can stay.

## New state

Raise `SAVE_VERSION` to 4 and add a migration that sets `band: null`. Add `band` to `State`, and check every field in `parseSave`.

```ts
interface BandState {
  name: string;                     // 1 to 24 characters, shown as text and never as HTML
  members: { id: string; skill: number; practice: number; product: string; grade: number; stage: boolean }[];
  spots: number;                    // stage spots opened, 2 to 4
  songs: { name: string; stars: number }[];
  slots: number;                    // setlist size, 1 to 3
  venues: number;                   // how many venues are open, starting at 1
  show: { venue: string; stars: number; total: number; left: number } | null;   // stars are fixed when they leave
  writing: { total: number; left: number } | null;   // at 0 it waits to be collected
  poster: { left: number; answers: string[] } | null;
  posters: number;                  // how many so far, sets the price
  rush: { products: string[]; left: number } | null;
  goal: { index: number; base: BandStats };
  stats: BandStats;                 // shows, songs, gifts, recruits, best stars
}
```

- `show`, `writing` and `poster` finish even past the 4-hour limit on time away, like deliveries. Sales during a `rush` obey the limit.
- A finished show keeps `left: 0` until the player collects it. Pay, fame, practice, the rush and a newly opened venue are all given on collecting, so nothing is missed while away.
- `rush` is separate from the critic's `boost`. They multiply.

## Goals

Shop goals run in order and new ones go at the end, so band goals cannot simply be added: a player would have to finish every shop goal first. **Give the band its own list.** The goal bar shows the shop's goal on the Shop tab and the band's on the Band tab. Once the shop's goals run out, the band's show there too. The noise goal is the one exception: it takes over the bar on the Shop tab until the band is named.

| Goal | Cash | Fame |
|---|---|---|
| Find out what that noise is | $500 | 20 |
| Play your first show | $500 | 20 |
| Write a song | $600 | 25 |
| Give someone a better instrument | $600 | 25 |
| Get 4 stars at the shop floor | $800 | 40 |
| Get 4 stars at the backyard party | $1,500 | 60 |
| Find a third member | $1,500 | 60 |
| Get 4 stars at the coffee shop | $2,000 | 80 |
| Replace Dot or Moe | $3,000 | 80 |
| Get 4 stars at the corner bar | $5,000 | 120 |

## Tasks

Do them in order. The game must be playable and all tests green after each one.

| Task | Main files | Done when |
|---|---|---|
| **1. Rules.** Content, state, save version 4, shows, songs, posters, rush | `src/content/band.ts`, `src/content/venues.ts`, `src/sim/band.ts`, `state.ts`, `save.ts`, `advance.ts`, `rules.ts` | Unit tests cover the formulas, saves of versions 1 to 4 load, and one long step equals many short ones |
| **2. Robots.** Teach the balance robots to run the band | `tools/bots.ts`, `tests/balance.test.ts` | The table above is matched within about 20%, now with the rush included |
| **3. Arrival.** Regulars on the street, the noise, naming, tabs | `crowd.ts`, `street.ts`, `game.ts`, `store.ts`, `App.tsx`, new `src/ui/band.tsx` | A browser test goes from the noise to an open Band tab |
| **4. The garage and shows.** Garage scene, venues, away, van back, review | new `src/scene/garage.ts`, `band.tsx`, `street.ts` | A first show can be sent and collected, also with the game closed in between |
| **5. Members.** Cards, instruments, skill, sofa | `band.tsx`, `src/sim/band.ts` | Giving an instrument changes Sound and the shelf, and is refused during a show |
| **6. Songs.** Writing, minigame, setlist | new `src/ui/song.tsx`, `band.tsx` | The minigame works by touch and keyboard, and can always be skipped |
| **7. Finding members.** Spots, posters, picking, goodbye | `band.tsx`, `src/sim/band.ts` | Stage and sofa can never overflow, and a newcomer takes the spot of whoever leaves. Closing the choice changes nothing, and the newcomer waits |
| **8. Finish.** Goals, sounds, playtest controls, balance, plan | All of the above | Every goal can be finished, and `docs/PLAN.md` matches what was built |

The garage drawing in `docs/band/screens.ts`, the styles in `screens.css`, the people in `cast.ts` and the venue pictures in `venues.ts` are good starting points. Use them, then keep the game as the real version.

## Checks

```
npm run typecheck
npm test
npm run balance
npm run e2e -- --trace off
```

- Run `npm run e2e` on its own. Vite allows only one preview server for this project at a time.
- Use saves with short timers in browser tests, never real waiting. `e2e/game.spec.ts` shows how to start from a prepared save.
- Random behaviour in `crowd.ts` makes strict counts unreliable. Repeat a new crowd test about 15 times before trusting it.
- Look at every new screen at 390 x 760 and 360 x 600.

## Easy to get wrong

- **A tapped person must never freeze.** Closing a panel puts everyone back to what they were doing.
- **The tap that opens a panel** is followed by a click, which must not press or close that panel. The same goes for a job that ends as the finger lifts, with a new button underneath. `SheetFrame` in `App.tsx` only lets a click through on the button where the finger went down.
- **Taking the last instrument** from a shelf must respect one being held for a customer.
- **The shop must always be affordable.** Venue fees and posters are optional spending, and the free restock for broke players must still work.
- **Dot and Moe as customers** must follow every normal customer rule, including the 60-second wait.
- **The Shop tab keeps the scene running.** Switching tabs must not reset the street or pause sales.
- Ask the owner before turning on GitHub Pages or opening a pull request.

---

# What was built differently

**Changed again with [Brass](../brass/README.md):** shows are free and pay a quarter of the cash in the tables above, three brass players and a fifth stage spot were added, and Fame Levels go up to 26. The robot times below are from before that.

| Planned | Built | Why |
|---|---|---|
| Two places on the sofa, and a goodbye when it is full | No limit, and nobody leaves | The owner's choice: the full roster stays, however many shops add to it. Six sit, the rest stand behind them, and with more than six a tap opens a list |
| Rest or go on stage | The same, and the two trade places when there is no room | With a full stage, someone has to make room |
| `goal: { index, base }` | `goal: number`, and every band goal counts work already done | Otherwise finding everyone early would make *Find a third member* impossible |
| `stats.best` | Left out | Nothing used it. Open venues already show where 4 stars were reached |
| *Replace Dot or Moe* | Done when at least two people are on stage and they are not both among them | It can always be reached, and resting one counts |
| Songs roll 2 to 4 stars | A song is as good as the average skill on stage | The owner's note: songs should start poor and improve with the band |
| Poster button from the start | Appears at Fame Level 6 | Nobody would answer before that |
| The new setlist slot below the songs | Next to the heading at first, and below the songs again since | A price without a label was bought by accident |

**The robots, in minutes played,** with quirks and the sales rush included. Every number the plan had is within 20% of it, at the time. The robots play their first show before touching any instruments, as the goals suggest.

| Player | Level 6 | Level 7 | Level 8 | Backyard party | Coffee shop | Corner bar | Music club |
|---|---|---|---|---|---|---|---|
| Helps customers, with the band | 37 | 46 | 63 | 35 | 65 | 109 | 136 |
| Never helps, with the band | 68 | 83 | 97 | 63 | 103 | 148 | 248 |
| 10 minutes, then 3 every 45 | 31 | 37 | 40 | 31 | 37 | 52 | 64 |

**Watch these in playtests:**

- The backyard party takes about 30 minutes, and the coffee shop about 45, to reach 4 stars.
- Cash runs out of uses around the music club, with $100,000 or more in hand. Brass and the next venues need to come soon after.
- *Reach fame level 4* stays up for about 13 to 17 minutes, the longest of the early goals.
- Tapping every pad as fast as possible used to win the songwriting game. Wrong taps cost points now.
