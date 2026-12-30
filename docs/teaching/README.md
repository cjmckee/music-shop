# Does the game teach itself?

**Status: all of it is built, in v0.4.0. The first half is the audit of v0.2.1 that led to it, and [What is built](#what-is-built) has the differences.**

How: every rule and screen was read, about 40 moments were played in a browser at 390 x 760, and robots measured when each mechanic first shows up. Robots are never confused, so what a person understands is a judgment here and not a measurement.

## In short

- **The shop teaches itself. The band does not.** The shop's goals arrive in the same order as its mechanics. The band's numbers feed each other (skill, songs, Sound, stars, fame), and no screen shows the links.
- **All 95 goals have a hint already, but it is hidden.** It appears for 3 seconds after a tap on the goal bar, and nothing about the bar says it can be tapped.
- **Fix the screen first, then let the cat fill the gaps.** [The interface rules](../PLAN.md#interface-rules-from-the-mockup) ask for a number, picture or state before a sentence, but allow words where a character is talking. So: ten screen fixes, one opening and short cat tips.

![Three seconds in](start.png) ![Three venues, one star each, and no reason why](shows.png) ![Where does The Fridge Hum go?](song.png) ![Why not?](forgotten.png) ![The only page of the Book at first](albums.png) ![What does Charm do?](member.png)

## The five that need work

**1. The start.** There is no title and no premise, and nothing says there is more than a shop. The first word about a band is the goal *Find out what that noise is*, after 21 to 25 minutes of play. Somebody who looks in three times a day is 13 hours in by then.

**2. Stars for a show.** They only depend on Sound, and each venue has fixed steps: the backyard party gives 2 stars at 11, 3 at 13 and 4 at 16. The game never shows a step, so *Sound 5* means nothing, and three venues in a row can say one star. Nothing lists what Sound is made of either.

**3. Stars for a song.** Three things are missing on screen:
- The average skill of whoever is on stage sets the odds. A player only sees *The band* and some stars.
- Every star in the setlist adds 5% Sound. That is the whole point of a good song.
- A song loses a star every 6 shows. The star turns white without a reason.

**4. Albums.** An old song slides towards a grey square with no words. The Book then shows *Songs from the Garage, 1 of 5*, which cannot be tapped, does not list the song and does not say what an album is for. The one sentence that explains it is the hint of *Finish an album*, the 19th band goal, two places after *Find all 14 genres*.

| Measured, middle of 5 robot runs | Plays constantly | 3 minutes every 45 |
|---|---|---|
| First song goes on an album | 42 minutes | 25 minutes |
| First album is finished | 1.8 hours | 43 minutes |
| The goal that explains albums | Not yet when all shops are complete, after 9 hours | Not yet when all shops are complete, after 2.9 hours of play |

Robots do not go looking for genres, so a person gets there sooner. Not much sooner: the last genres need the last shop. A song that is not good enough is a riddle too. The button says *Never play it again*, and nothing says which song it had to beat.

**5. Stage spots.** The third musician lands on the sofa, because both spots are taken. No goal, dot or sign says that the boxes are the way to fix that.

## Everything else

| Mechanic | Clear by itself? | Introduced? | What to do |
|---|---|---|---|
| Helping customers | Yes | First goal | Nothing |
| Ordering and unpacking | Yes | Goals 2 and 3 | Nothing |
| New instruments, new shops | Yes, the lot shows price and level | Goals | Nothing |
| Quality | **Half.** It shows $18 to $36 a piece, but not that a restock goes from $100 to $200 | Goal 7 | Show both prices |
| Van, deliveries, window | Mostly. The window says *+10% speed* | Goal 6 | *+10% sales* |
| Signed instruments | **No.** A Custom favorite says *Maxed* until its musician has skill 5. Then *Sign* appears | Goal 43, after it is possible | A shadow of the signed one, with the skill it takes |
| Repairs | Yes for seven of the eight. In Keys, the player has to find the stuck key and then pull it up | Goal 10 | Watch Keys in a playtest |
| Special visitors | Yes once tapped | Goal 17, and they come from minute 2 | Nothing |
| Fame levels | **Half.** Level up says *Sales +5%*. That levels open the garage, shops and stage spots is only seen at each lock | Goals 11 and 16 | Tap the fame bar to see what comes next |
| Kiosk | Yes | Goal 21 | Nothing |
| Staff | Yes, they snore | Goal 28, right when it starts | Nothing |
| Time away | Yes. *The cat closed up after 4 hours* does it well | The report | Nothing |
| Instruments for the band | Yes, green is the best | Band goal 3 | Nothing |
| Skill | Half. Bars fill up after shows. [Fixed in v0.5.1](../ideas/README.md#what-the-game-does-not-explain) | No | Comes with 2 and 3 above |
| Charm | **No.** Each point is 2% more fame, and nothing says so | No | *+4% fame* beside the bars |
| Setlist slots | Yes, a lock with a price | No | Nothing |
| The songwriting game | Mostly. A wrong tap costs half a note, and leaving gives the lowest score | No | A cat tip |
| Genres | Yes. Shadows make a good puzzle | Band goal 6 | Nothing |
| Sales rush | Half. *x1.5* beside a coin. [Fixed in v0.5.1](../ideas/README.md#what-the-game-does-not-explain) | No | Watch |
| Next venue | Yes, four stars and a name | Band goals | Nothing |
| Tours, postcards | Yes | Band goal 13 | Nothing |
| Flea market | Yes, the flyer leads there | Book goal 1 | Nothing |
| Digging | **Maybe not.** Dust says how close it is. [Already on the list to watch](../finds/README.md#digging) | No | A cat tip |
| Finds: band or window | Yes, both show what they give | Book goal 2 | Nothing |
| Side goals | Yes | The page just appears | A cat tip |
| Requests | Yes, *Pin it up* | They walk up | Nothing |

## Screen fixes

In order of how much they help.

| | Fix | Where |
|---|---|---|
| 1 | Each open venue gets a small meter to the next star, *5 of 11*, with the Sound the band has for that crowd | `ShowsSheet` in `src/ui/band.tsx` |
| 2 | *Sound 5* can be tapped. It lists each musician, the setlist and the amps, with what each adds | New sheet, from the parts of `sound` in `src/sim/band.ts` |
| 3 | A new song shows what it does: *Sound 5 to 6*. So does a review when songs lost a star | `NewSongSheet`, `ReviewSheet` |
| 4 | *The band* gets skill bars on the new song screen | `NewSongSheet` |
| 5 | The row for an old song reads *On an album*. A song that was not good enough shows the one it had to beat | `NewSongSheet` |
| 6 | The album that is filling up can be tapped. It shows its songs, the empty places and the fame it will add | `Albums` in `src/ui/albums.tsx` |
| 7 | *Finish an album* moves up to ninth place, right behind the coffee shop. It pays $150,000 today, which would buy the third shop six times over, so it has to pay about $2,000 there | `BAND_GOALS` |
| 8 | New goal: *Make a stage spot*, after the third member | `BAND_GOALS` |
| 9 | A small cat face on the goal bar, so it looks like something to tap | `GoalBar` in `src/ui/App.tsx` |
| 10 | Quality with both prices, the signed shadow, what Charm adds, and what the next fame levels open | `Upgrades`, `MemberSheet`, `Hud` |

## The cat

It is there already: it sits on the first counter, closes up at night, turns up in postcards and is not for sale. Its picture is in the game too.

**When it talks.** Once per tip, at the moment the question comes up and never before. One or two short sentences and one button. Nine tips after the opening, spread over the first hours. Everything it says has to be true on the screen behind it.

**When it does not.** Never for something a goal already teaches. Never two in a row.

**Asking again.** Tapping the cat on the counter gives the hint for the current goal. Before, that tap opened the shop.

| When | What it says |
|---|---|
| First opening, 1 of 2 | Welcome to Music Alley. You run the shop. I run you. |
| First opening, 2 of 2 | Sell instruments and get famous. Fame opens more shops, and one day the garage. I hear music in there at night. |
| Back from the first show, nearly always 1 star. With more, it skips the first two sentences | One star. Fair. A louder band gets more: better instruments, better songs, more practice. |
| Before the first songwriting game | Tap a color when it reaches the line. Tapping wildly makes it worse. I have paws. I know. |
| First song on an album | The oldest song makes room and goes on an album. Five make one, and every album makes every show more famous. |
| First time the setlist is full with more than one song. Lights up the dashed one | The dashed song is next to go. Oldest first, even a hit. I am older than all of them, and yet I stay. |
| First star a song loses | Songs get tired after a few shows. So do I. Write a new one. |
| First musician on the sofa | Somebody is on my sofa. Move a box and they fit on the stage. |
| First time somebody could play something that is sold out | Everybody plays what their own shop sells. Out of stock there? Then they cannot have one. No stock, no solo. |
| First dig | Less dust means you are close. Do not try this at home. You would never stop. |
| First find, until one has a place | A rare find! There is only one. Let the band play it to get louder, or show it in the window to sell more. |
| The goals page opens | People pin favors here. Do the ones you like. They pay. |

Least sure of: the second one. It has to promise more than a shop without spoiling *Caught jamming!*

## Mock screens

Made in the real game with prepared saves, and checked at 390 x 760 and 360 x 600. The owner approved them.

![The opening](mock/1-opening.png)
![The cat about the band](mock/2-cat-band.png)
![The cat about the rest](mock/3-cat-more.png)
![Shows and Sound](mock/4-sound.png)
![Songs and albums](mock/5-songs.png)
![Goals, quality, fame and Charm](mock/6-rest.png)

What changed while drawing them:
- The cat lights up what it is talking about, and its panel moves to the top when that is low on the screen.
- *Opens later* names only the next shop, like the street does. The garage is *Something in the garage*.
- An album that is not finished stays a grey cover, but lists its songs and empty places.
- The row for an old song says *Goes on an album*.

## What is built

- **The cat** is in `src/content/cat.ts` (what it says), `tipNow` in `src/game.ts` (when) and `src/ui/cat.tsx` (how it looks). To add a tip: a line in `TIPS`, a moment in `tipNow` and a test in `e2e/cat.spec.ts`.
- **A tip is told once its button is tapped,** and stays told. The ids are in the save, which is version 21. Players from before start with the opening and everything they have seen already marked as told. Only the tip about the dashed song is new to everybody who has the band, because [the queue](../songs/README.md#the-queue) is.
- **No *To beat* row.** Since the setlist is a queue, every new song gets a slot, so the mock of a song that was not good enough no longer happens.
- **Two tips never follow each other** within 20 seconds, unless something opens that needs one. The songwriting game and the street wait while the cat talks.
- **The first customer** walks up when the opening closes, as fast as before.
- **Two goals:** *Make a stage spot* is the eighth and *Finish an album* the tenth, both for $2,000 and 80 fame. Whoever was at the old *Finish an album* goes on to *Finish 5 albums*, with the old $150,000 and 10,000 fame if they had finished one.
- **Asking again:** the cat on the counter does the same as the goal bar. With no goals left it says so.
- **Fame** in the bar at the top can be tapped, and shows what every level brings and what opens later.
- **The robots** finish the shops within 1% of the time they took before. They do not read, so they say nothing about whether this helps. Watching somebody new play would.
- **Playtest:** *Cat tips* in Settings makes the cat say everything again except the opening. *Start over* brings that back.

Left as it was: the list of venues scrolls late in the game. Below 5 stars the meter makes each open venue 16 pixels taller, so it scrolls a little further.
