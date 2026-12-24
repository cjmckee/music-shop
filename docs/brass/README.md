# Brass, repairs and the money: plan

**Status: proposed, nothing built yet.** This covers the first part of milestone M3 in [the main plan](../PLAN.md). The pictures are mockups made with the game's own screens.

## In short

- **Brass is the third shop.** It sells bugles, trumpets and tubas, and opens after about 75 to 85 minutes of constant play, before cash runs out of uses.
- **Every shop fixes things.** Each has its own quick job, like tuning at Strings. There is no separate workshop.
- **The shop earns the money and the band earns the fame.** Shows pay a quarter of the cash they do now and cost nothing to play. Their fame stays the same.
- **Three brass players** can join the band, and a **fifth stage spot** makes room for them.

<p><img src="street.png" width="240" alt="A shop shaped like a giant tuba"> <img src="stock.png" width="240" alt="The Brass shop's shelves"> <img src="five.png" width="240" alt="Five people on stage and six on the sofa"></p>

## The Brass shop: $25,000

| Product | Buy | Sell | Batch | Delivery | One sells every | Unlock | First quality step |
|---|---|---|---|---|---|---|---|
| Bugle | $50 | $92 | 15 | 1 min | 14 s | Free | $1,100 |
| Trumpet | $220 | $390 | 15 | 8 min | 40 s | $15,000 | $4,500 |
| Tuba | $900 | $1,560 | 12 | 20 min | 2 min | $40,000 | $16,000 |

- It works exactly like the other two shops: one van, three upgrades with five levels, four grades.
- With everything open it earns nearly twice what Percussion does at the same quality. Its upgrades start at $2,000, $3,000 and $4,000.
- The tuba's delivery drops from the 40 minutes in the old sketch to 20. A full shelf sells out in 24, so at 40 it would mostly stand empty.
- The building, its mat and the outline on the empty lot are already drawn. The instruments are drawn in `docs/mockup/art.js` and need their finishes, plus at least three clues each.

## Repairs, one job per shop

Some customers bring something broken. This is what tuning does today, now for every shop.

<p><img src="drum.png" width="240" alt="A loose drum, with a bar to stop in the green"> <img src="blow.png" width="240" alt="A cat stuck in a tuba, with a Blow button"></p>

| Shop | Job | How it plays |
|---|---|---|
| Strings | Tune it up | Stop the needle in the green. *Built* |
| Percussion | Tighten it up | Hold to tighten, let go in the green. Too far and it pops |
| Brass | Something is stuck | Tap to blow until it flies out: a sock, a sandwich, the shop cat |
| Later: Woodwind | Find the squeak | Tap the hole that leaks |
| Later: Keys | A key is stuck | Tap the one that does not bounce back |
| Later: Electronic | It hums | Turn the knob until it is quiet |

- **They carry something you sell, and a good repair pays the same as selling one.** A bad one pays a quarter. It is one rule to learn, and it grows with your quality and with every new shop. Nothing leaves the shelf.
- A good repair gives 3 fame, like helping does.
- About 1 in 5 people who ask for help want a repair, as now.
- Every job takes about 5 seconds and one thumb.
- This replaces today's tip, which only grows with Fame Level. Early on, repairs pay a little less than now, and the band arrives about 3 minutes later.

## Who earns what

The band's share of the cash, measured with the robots once the later venues are open:

| Player | Today | With this plan |
|---|---|---|
| Plays constantly | 17% | 4% to 8% |
| Checks in every 45 minutes | About half | 20% to 26% |

The band already gives most of the fame: about three quarters for a constant player, and nearly all of it for someone who checks in.

**Cash at 1 star** becomes $50, $250, $1,000, $3,000 and $10,000, and every show is free to play. Fame, stars and times stay as they are. In the robot runs, cutting the cash hardly moved any milestone, because the shop was paying for them anyway.

**Fame Levels go on.** Today they stop at 13, and after that fame does nothing. Each level after that needs about 40% more fame than the last: 21,000, 29,000, 41,000 and so on, up to level 26. Every one still makes the whole shop sell 5% faster. That is how the band speeds up the shop.

## New for the band

| Name | Favorite | Skill | Limit | Charm | Joke | Quirk |
|---|---|---|---|---|---|---|
| Gus | Tuba | 4 | 5 | 3 | Names every tuba. This one is Karen. | +1 Sound for each brass player |
| Juno | Trumpet | 2 | 5 | 5 | Announces own arrival. With the trumpet. | +10% fame |
| Bea | Bugle | 3 | 4 | 2 | Ex-army. Sleeps standing up. Wakes everyone else. | Shows are 20% shorter |

They answer posters from Fame Level 9, once Brass is open.

**The fifth stage spot costs $60,000 at Fame Level 10.** It fixes a real problem: with four on stage, the best possible band today reaches Sound 66, and the music club needs 76 for 4 stars. No venue after it could ever open. Five players can reach about 80.

That makes 11 people and exactly 11 places, so still nobody has to leave. Woodwind would bring the first goodbye.

## Goals

These go after the last shop goal, so the bar comes back when there is something new.

| Goal | Cash | Fame |
|---|---|---|
| Open the Brass shop | $3,000 | 60 |
| Fix something in every shop | $3,000 | 60 |
| Start selling trumpets | $4,000 | 80 |
| Start selling tubas | $5,000 | 80 |
| Raise 6 instruments to Custom | $6,000 | 100 |
| Buy 30 upgrades | $8,000 | 100 |
| Raise a tuba to Pro | $10,000 | 150 |

The first one would show from about 45 minutes, when the current goals run out, so there is always something to save for.

## What the robots say

Minutes played, the middle of three runs. The new quirks and goals are not included.

| Player | Brass opens | Trumpet | Tuba | Everything bought | Everything bought today |
|---|---|---|---|---|---|
| Plays constantly, helps | 84 | 88 | 117 | 189 | 101 |
| Plays constantly, never helps | 121 | 128 | 161 | Over 240 | 157 |
| 10 minutes, then 3 every 45 | 55 | 60 | 77 | 109 | 63 |

- **Brass adds about 90 minutes of things to buy** for a constant player. Cash still piles up after that, so Woodwind should follow. Prices alone cannot fix it.
- At $15,000 Brass would open at about 63 minutes, right on top of the coffee shop. At $40,000 it would open at about 90.
- The music club opens at about 148 minutes for a constant player instead of 115, which is one or two more corner bar shows. The likely reason is that saving for Brass delays better instruments. Check it when balancing.
- These runs were made before songs started to depend on skill, so the later venues will open somewhat later than shown.
- The robots cannot say whether any of this is fun.

## Building it

1. **Money first.** Venue cash, free shows, longer Fame Levels, repair pay. Rerun the robots.
2. **Brass.** Content, clues, finishes, and a browser test with three shops.
3. **Repairs.** One shared panel, then the Percussion and Brass jobs. Each works by touch, by keyboard and with sound off.
4. **Band.** Gus, Juno, Bea and the fifth spot. The rug needs to be a little wider.
5. **Goals and balance.** Update the targets in `tests/balance.test.ts` and the main plan.

Shops, members and goals are all added at the end of their lists, so existing saves carry over. A player who already has a lot of cash can buy Brass and most of what is in it at once.
