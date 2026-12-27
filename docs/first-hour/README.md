# The first hour: what to fix

**Status: all six are built on a branch, and not live yet.** Looked at on December 27, 2026, as the first part of *Balance and polish* in [the plan](../PLAN.md).

How: the first seconds played in a browser, screens from ten moments of one hour at 390 x 760 and 360 x 600, and 40 to 60 simulated first hours for each kind of player. Unlike the robots in `tools/bots.ts`, these players use the real street, do one thing at a time, and need time for every tap. One spends on whatever is affordable. The careful one saves up when a shelf is empty that only money could fill.

Before: ![Minute 60: $9,113 and a restock for $18,720](restock.png) ![Minute 18: saving for Percussion, and the bar says something else](goal.png)

Now: ![The same cash buys 17](restock-now.png) ![Three seconds after opening](first-customer.png)

## Fixed

| | What happened | Now | Measured, before and after |
|---|---|---|---|
| 1 | **Electric guitars were sold out for most of the hour.** *Bigger deliveries* and *Quality* multiply the price of a restock: $1,560 at first, about $8,000 by minute 20, $14,000 by minute 45. The player has $1,400 to $6,600 then | The button offers what the player can pay for, never less than the original order. A smaller order arrives sooner | Shelf empty 81% of the time, now 6%, for a spender. 30%, now 6%, for a careful player |
| 2 | **The goal bar hid what the player is saving for.** From about minute 10 to 23 it asked to help 10 customers and then to welcome a visitor | *Open the Percussion shop* comes right after *Buy 3 upgrades*, then the bongos | Percussion opens after 21 minutes, now 19, for a spender. 23, now 13, for a careful player |
| 3 | **Work already done did not count.** The first special visitor comes after 2 minutes, but the goal at minute 17 wanted a new one | Visitors count from the start | 5 to 6 minutes, now done as soon as it appears |
| 4 | **Two goals dragged** | *Help 5 customers* and *Help 15 customers*, instead of 10 and 25 | 7 and 15 minutes, now 3 and 9 |
| 5 | **The first customer was late,** because somebody had to walk by first | Somebody already on screen walks straight to the counter | 6.3 seconds, now 2.5. The slowest in 1,000 took over 15, now 3 |
| 6 | **The jokes repeated.** Four clues for each instrument | Eight for each of the six instruments at Strings and Percussion | 7 different ones in ten minutes, now 11. The most repeated one came 14 times an hour, now 7 |

Fame levels and the band arrive when they did before, within a minute or so.

**Why a smaller order arrives sooner.** This was not in the list. Without it, a small order of electric guitars kept the only van away for the full six minutes, the ukuleles ran out, and Fame Level 8 came up to 12 minutes later. In proportion to its size was too fast: the third shop opened 23% early for somebody who never helps. The square root keeps the pace. A third of an order takes a little over half the time.

## The new clues

| | |
|---|---|
| Ukulele | I am going to Hawaii with hand luggage only. What can I strum there?<br>My guitar shrank in the wash and I liked it better. Do you sell them that size?<br>I have a flower shirt and a hammock. What tiny thing do I strum?<br>I want to strum a sad song and have it come out happy. Four strings, very small. |
| Acoustic guitar | The power went out and I still want to show off. Six strings, please.<br>I am moving to a cabin with no electricity. I need a big guitar and a beard.<br>I want the big wooden guitar with a hole in it. That is where I keep my picks.<br>I will be singing at my cousin's wedding. Nobody asked. A full-size guitar, no cable. |
| Electric guitar | I want a guitar solo so long that people go home. It needs a cable.<br>Six strings and a volume knob, please. My mother is about to be disappointed.<br>I want to slide across a stage on my knees. What guitar do I hold, and where do I plug it in?<br>My guitar only wakes up one street. Do you have one with a plug? |
| Tambourine | They let me join the choir if I promise not to sing. What can I shake instead?<br>I have one free hand and no talent. Something with tiny cymbals around the edge.<br>I want to sound like a bag of coins that is dancing. It should be round.<br>Everyone in the band has a job except me. I would like to jingle. |
| Bongos | I want two drums that fit on my lap. I already have the goatee.<br>I lost my sticks and I am not going to look. What little drums can I play by hand?<br>One drum is lonely. I want a small one and a slightly smaller one, stuck together.<br>My fingers tap on every table. The cafe has asked me to bring my own little drums. |
| Drum kit | I want to sit behind everyone else and be louder than all of them. With sticks.<br>I have two arms, two feet and a grudge. I want a drum for each of them.<br>My neighbour bought a leaf blower. I need cymbals, a big drum and a stool.<br>It should fill the whole van and have a pedal that goes boom. |

## Good as it is

- Nothing overlaps or is cut off on either phone size, and there were no errors.
- First customer helped, first order, first crate and the first new instrument all happen within 3 minutes, in an order that explains itself.
- The electric guitar is no longer the longest early wait. It is unlocked after about 5 minutes.

## Watch

- **Nearly half of the first ten minutes there is nothing to tap:** nobody waiting, no crate, nothing affordable. It never lasts longer than about 22 seconds at a time, and it drops to between a quarter and 37% after the band arrives. That may be just right for a game like this, and only a person can say.
- 1 player in 10 needs until about minute 53 for 4 stars at the shop floor. The middle is 38. The reason is not clear yet.
- Simulated players are never bored or confused, and hear nothing. Somebody new has to play it.

## In the code

- `quote` and `isBroke` in `src/sim/rules.ts` have to agree on the smallest order, or a player can get stuck. A test tries every amount of cash.
- The order of `GOALS` changed, so saves are version 18. Whoever was between *Help 10 customers* and *Reach fame level 5* goes to the first goal they have not done, and may be paid for a small one a second time.
