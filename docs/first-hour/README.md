# The first hour: what to fix

**Status: a list for the owner to choose from. Nothing here is built.** Looked at on December 27, 2026, as the first part of *Balance and polish* in [the plan](../PLAN.md).

How: the first seconds played in a browser, screens from ten moments of one hour at 390 x 760 and 360 x 600, and 40 to 60 simulated first hours for each kind of player. Unlike the robots in `tools/bots.ts`, these players use the real street, do one thing at a time, and need time for every tap. One spends on whatever is affordable. The careful one saves up when a shelf is empty that only money could fill.

![Minute 60: $9,113 and a restock for $18,720](restock.png) ![Minute 18: saving for Percussion, and the bar says something else](goal.png)

## To fix, most important first

| | What happens | Suggested | Measured with the fix |
|---|---|---|---|
| 1 | **Electric guitars are sold out for most of the hour.** *Bigger deliveries* and *Quality* multiply the price of a restock: $1,560 at first, about $8,000 by minute 20, $14,000 by minute 45. The player has $1,400 to $6,600 then. The shelf is empty 80% of the time for a spender and 31% for a careful player | The button offers what the player can pay for, never less than the original order | Empty 13 to 16% of the time. Fame levels 7 and 8 come 2 to 4 minutes later, because money sits in stock |
| 2 | **The goal bar hides what the player is saving for.** From about minute 10 to 23 it asks to help 10 customers and then to welcome a visitor. *Open the Percussion shop* only appears when it is already open, or nearly | *Open the Percussion shop* right after *Buy 3 upgrades* | Percussion opens after 17 minutes instead of 21, or 13 instead of 24 for a careful player. The band arrives at the same time as before |
| 3 | **Work already done does not count.** The first special visitor comes after 2 minutes. The goal to welcome one appears at 17, wants a new one, and takes 5 to 6 minutes, sometimes 10 | Count visitors from the start | Done as soon as it appears |
| 4 | **Two goals drag.** *Help 10 customers* takes 7 minutes, and *Help 25 customers* 15, with nothing else in the bar | 5 and 15 | 3 and 9 minutes |
| 5 | **The first customer is late.** Meant to ask after 2.5 seconds. It usually takes 6, and 12 or more for 1 player in 10, because somebody has to walk by first. Until then nothing answers a tap except the shelf | The person already on screen walks straight to a spot | Not measured |
| 6 | **The jokes repeat.** Four clues for each instrument. In ten minutes a player reads 16 clues, 7 of them different, and one of them 14 times in the hour | Four more for each of the six instruments at Strings and Percussion: 24 new lines | Not measured |

## Good as it is

- Nothing overlaps or is cut off on either phone size, and there were no errors.
- First customer helped, first order, first crate and the first new instrument all happen within 3 minutes, in an order that explains itself.
- The electric guitar is no longer the longest early wait. It is unlocked after about 5 minutes.

## Watch

- **Nearly half of the first ten minutes there is nothing to tap:** nobody waiting, no crate, nothing affordable. It never lasts longer than about 22 seconds at a time, and it drops to between a quarter and 37% after the band arrives. That may be just right for a game like this, and only a person can say.
- 1 player in 10 needs until about minute 53 for 4 stars at the shop floor. The middle is 38. The reason is not clear yet.
- Simulated players are never bored or confused, and hear nothing. Somebody new has to play it.

## In the code

- Number 1 partly takes back *every order is a full restock*. `quote` and `isBroke` in `src/sim/rules.ts` have to agree on the smallest order, or a player can get stuck.
- Numbers 2 to 4 change the order of `GOALS`, so old saves need a step in `src/sim/save.ts`.
