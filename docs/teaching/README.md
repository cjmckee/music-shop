# Does the game teach itself?

**Status: audit of v0.2.1 and a proposal. Nothing here is built, and every text is a draft for the owner.**

How: every rule and screen was read, about 40 moments were played in a browser at 390 x 760, and robots measured when each mechanic first shows up. Robots are never confused, so what a person understands is a judgment here and not a measurement.

## In short

- **The shop teaches itself. The band does not.** The shop's goals arrive in the same order as its mechanics. The band's numbers feed each other (skill, songs, Sound, stars, fame), and no screen shows the links.
- **All 95 goals have a hint already, but it is hidden.** It appears for 3 seconds after a tap on the goal bar, and nothing about the bar says it can be tapped.
- **Fix the screen first, then let the cat fill the gaps.** [The interface rules](../PLAN.md#interface-rules-from-the-mockup) ask for a number, picture or state before a sentence, but allow words where a character is talking. So: ten screen fixes, one opening and seven short cat tips.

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
| Skill | Half. Bars fill up after shows | No | Comes with 2 and 3 above |
| Charm | **No.** Each point is 2% more fame, and nothing says so | No | *+4% fame* beside the bars |
| Setlist slots | Yes, a lock with a price | No | Nothing |
| The songwriting game | Mostly. A wrong tap costs half a note, and leaving gives the lowest score | No | A cat tip |
| Genres | Yes. Shadows make a good puzzle | Band goal 6 | Nothing |
| Sales rush | Half. *x1.5* beside a coin | No | Watch |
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

**When it talks.** Once per tip, at the moment the question comes up and never before. One or two short sentences and one button. Seven tips after the opening, spread over the first hours. Everything it says has to be true on the screen behind it.

**When it does not.** Never for something a goal already teaches. Never two in a row.

**Asking again.** Tapping the cat on the counter gives the hint for the current goal. Today that tap opens the shop.

| When | Draft |
|---|---|
| First opening, 1 of 2 | Welcome to Music Alley. You run the shop. I run you. |
| First opening, 2 of 2 | Sell instruments and get famous. Fame opens more shops, and one day the garage. I hear music in there at night. |
| Back from the first show, nearly always 1 star. With more, it skips the first two sentences | One star. Fair. A louder band gets more: better instruments, better songs, more practice. |
| Before the first songwriting game | Tap a color when it reaches the line. Tapping wildly makes it worse. I have paws. I know. |
| First song on an album | Old songs go on an album. Five make one, and every album makes every show more famous. |
| First star a song loses | Songs get tired after a few shows. So do I. Write a new one. |
| First musician on the sofa | Somebody is on my sofa. Move a box and they fit on the stage. |
| First dig | Less dust means you are close. Do not try this at home. You would never stop. |
| The goals page opens | People pin favors here. Do the ones you like. They pay. |

Least sure of: the second one. It has to promise more than a shop without spoiling *Caught jamming!*

## Mock screens

Made in the real game with prepared saves, and checked at 390 x 760 and 360 x 600. The owner liked the direction, and has not approved these screens yet.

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

`prototype.diff` holds the code behind the pictures, on top of commit 34c51e8. It is rough: tips are not saved and most are not set off by the game, the opening shows up for every new save, *Make a stage spot* can never be finished, goals have no save step, every message at the top gets the cat's face, and nothing was tested. *10% sales* for the window is in it, but not in a picture.

## For whoever builds it

- **What was told goes in the save,** as a list of ids, so that is save version 20. Somebody who is past a moment already has to start with that tip marked, or an update greets them with seven cats.
- **The opening must not cost the first customer.** Nobody walks up while a panel is open, and the one meant for a new player would stroll past. Make the street's crowd when the opening closes. That first customer comes after 2.5 seconds today, and [that was worked on](../first-hour/README.md).
- **Goals are saved by position.** Moving one and adding one needs a step in `src/sim/save.ts`, like versions 13 and 18.
- **`npm run balance` before and after the goals change,** because they pay out earlier.
- `start` in `e2e/play.ts` should mark every tip as told, or each browser test meets the cat.
- On the street, the cat's own tap has to come after the one for the staff, which covers it from the third shop on.
