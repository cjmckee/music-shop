# Rare finds: screens and texts

**Status: waiting for the owner's yes. Nothing here is in the game.** This is step 2 of [what comes next](../next/README.md#step-2-rare-finds). The screens are drawn by `screens.ts` with the game's own art, and every name, line and number is in `finds.ts`.

Digging really works: run `npm run dev` and open `/docs/finds/screens.html`. The buttons on top go from screen to screen.

## In short

- **A show with 4 or 5 stars brings home a flyer,** and the **flea market** comes to town, past the kiosk. The player pays, digs through the junk once, and always gets something. Then the market leaves.
- **Where the band played decides which table comes.** Only the concert hall brings the one with legendary finds.
- There are **24 finds, one for each instrument**, each with a name and a story.
- A find goes to **its shop's musician** for more Sound, or into **its shop's window** for more sales.
- The **Book** is a third tab with a place for all 24.
- The **Collector** visits for finds nobody is using, and pays cash.

## The screens

| Not in town | Which show brings what | A flyer | In town |
|---|---|---|---|
| ![A notice board where the stall will be](empty.png) | ![The table's picture on each venue](shows.png) | ![The review with a flyer](review.png) | ![The flea market stall](street.png) |

| The table | Digging | Found |
|---|---|---|
| ![The Estate sale and its price](market.png) | ![Digging through junk](dig.png) | ![A find](found.png) |

| The Book | One find | In a shop window | A musician's choices | The Collector |
|---|---|---|---|---|
| ![The Book](book.png) | ![The Apology Tuba](find.png) | ![A trombone over the shelves](window.png) | ![Gus choosing](member.png) | ![The Collector](collector.png) |

## Getting the market to town

| A show with 4 or 5 stars at | Brings | A dig costs |
|---|---|---|
| Coffee shop, Corner bar | Shoebox | $50,000 |
| Music club, Town hall, County fair | Garage clearance | $1 million |
| Concert hall | Estate sale | $20 million |

- **Every such show brings a flyer.** There is no luck in it, and no timer.
- **One dig, then it packs up.** Until then it waits, so nobody misses it by being away.
- **A newer flyer brings its own table in place of the one that is there.** Otherwise a player saving up for a $20 million Estate sale could not dig anywhere else. Flyers never add up.
- The venues before the Coffee shop bring nothing. In the list of shows, a small picture on each venue shows the table, as a shadow when the band would get fewer than 4 stars.
- A table only holds finds for shops that are open.

**Measured** with the robot players, counted from a new game. They find the treasure 90% of the time, keep every find, and get no extra Sound or sales from them. A flyer had to be used before the next one came.

| Player | First legendary | All six | All 24 |
|---|---|---|---|
| 10 minutes, then 8 three times a day | Day 14 to 15 | Day 19 | Day 22 |
| 10 minutes, then 3 every 45 | Day 2 to 3 | Day 3 to 4 | Day 3 to 4 |
| Plays constantly, helps | 10.6 hours | 15 hours | 17.5 hours |

- **Money decides when legendary finds start,** at about the time everything in the shops is bought. All six take about 10 digs, or $200 million.
- One flyer in four shows of any kind, and always by the fifth, was the other rule tried: 23 hours for all six and 31 for all 24 when playing constantly.
- **If it turns out too quick,** one flyer for every two good shows is the next thing to try.

## Digging

- 25 things on a table, and **5 taps**. Something good is under one of them.
- Each tap shows the bare table. **Cobwebs:** far away. **A little dust:** two steps away. **Polished, with a sparkle:** right next to it. Diagonal counts as one step.
- Finding it makes a better rarity more likely. Running out of taps, or *Grab something*, still gives a find.
- **Measured** with a simulation: following the dust perfectly finds it 97% of the time, and tapping at random 20%.
- Nothing on screen explains the dust, as the interface rules ask. Watch in a playtest whether people see it.

## The 24 finds

![All 24](all.png)

| Shop | Name | Rarity | Story |
|---|---|---|---|
| Strings | **The Sad Ukulele** | Legendary | The only one ever made. The factory has apologized. |
| Strings | **The Campfire Guitar** | Common | Slightly toasted. So was the singer. |
| Strings | **Exhibit B** | Rare | Used as evidence eleven times. It won once. |
| Percussion | **The Backup Tambourine** | Common | It is in every photo. Nobody knows whose it was. |
| Percussion | **The Moon Bongos** | Legendary | Left on the moon by mistake. Somebody went back for them. |
| Percussion | **The Quiet Drum Kit** | Rare | Never played. The neighbors took turns guarding it. |
| Brass | **The 5 AM Trumpet** | Common | Thrown out of a window. Then out of a better window. |
| Brass | **The Elevator Trombone** | Rare | Got stuck on the fourth floor. So did everyone else. |
| Brass | **The Apology Tuba** | Legendary | Comes with a note. The note is not enough. |
| Woodwind | **The First Recorder** | Legendary | Nine thousand years old. It already knew Hot Cross Buns. |
| Woodwind | **The Polite Clarinet** | Common | Squeaks, and then says sorry. |
| Woodwind | **The Midnight Sax** | Rare | Only plays in the rain. It brings its own rain. |
| Keys | **The Soup Melodica** | Common | Somebody used it as a straw. The soup was tomato. |
| Keys | **The Sleepy Accordion** | Common | It snores in G. Please do not wake it before ten. |
| Keys | **The Haunted Grand** | Rare | Plays by itself at night. It needs lessons. |
| Electronic | **The Late Drum Machine** | Common | Always half a beat behind. It blames the traffic. |
| Electronic | **The One-Button Synth** | Legendary | Nobody is allowed to press it. Somebody will. |
| Electronic | **The Wedding Decks** | Rare | Forty weddings. Asked to turn it down at thirty-nine. |
| Folk | **The Pocket Harmonica** | Common | Went through the wash six times. Too clean for the blues. |
| Folk | **The Goat Banjo** | Common | One careful owner. He was a goat. |
| Folk | **The Lake Bagpipes** | Rare | Found at the bottom of a lake, where somebody had put them. |
| Orchestra | **The Second Violin** | Common | It is fine. It has always been fine. Do not ask about the first. |
| Orchestra | **The First Class Cello** | Rare | Four times around the world. It always gets the window. |
| Orchestra | **The Getaway Harp** | Legendary | Stolen in 1911, very slowly. |

**Least sure of:** the Backup Tambourine, the Polite Clarinet and the Late Drum Machine have the weakest jokes. *Exhibit B* is the only one that does not name its instrument.

**How the rarities are spread:** 10 common, 8 rare, 6 legendary. The legendary ones are the favorites of Dot, Moe, Gus, Wim, Vee and Seraphina, because step 3 counts on it. Cosima's grand piano and Fergus's bagpipes are rare, because a common one would be no better than a Signed one.

## Other texts

| Where | Text |
|---|---|
| The review after a show | Flea market, *(name of the table)*, In town! |
| The stall and its sheet | Flea market |
| Tables | Shoebox, Garage clearance, Estate sale |
| Digging | Dig, Grab something |
| After digging | Found it! / Something, anyway / Into the Book |
| The tab and its heading | Book / The Book |
| Places | *(name of the musician)*, *(name of the shop)* window |
| The Collector arrives | "I do not play. I own." / "I have a room for this. The room has a guard." / "Do not touch it. Now touch it, so I can see how much I mind." |
| The Collector's buttons | Sell it, Keep it, Lovely |
| The Collector leaves | "Magnificent. Nobody will ever hear it again." / "It goes between the other two I never look at." |
| Goals | Find something at the flea market. Put a find in a window. Find 12 things for the Book. Find all 24 things for the Book |

## Numbers

All proposed, to be tuned with the robots.

| Rarity | Sound | In a window | The Collector pays |
|---|---|---|---|
| Common | 4 | +5% sales in that shop | $75,000 |
| Rare | 5 | +10% | $1.5 million |
| Legendary | 6 | +15% | $30 million |

| Table | Price | When found | Otherwise |
|---|---|---|---|
| Shoebox | $50,000 | 80% common, 20% rare | 95% common, 5% rare |
| Garage clearance | $1 million | 20% common, 80% rare | 50% common, 50% rare |
| Estate sale | $20 million | 40% rare, 60% legendary | 75% rare, 25% legendary |

## Changes to the plan

**Settled with the owner:** flyers bring the market. The plan had it always open, with 2 hours between digs, so only money stood between a player and the legendary finds.

**Suggested: the Collector only starts visiting once Orchestra is open.** The plan does not say when he comes. One lucky Shoebox for $50,000 would sell for $1.5 million, which pays for Electronic and Folk together. Finds are meant for afterwards and should not rush the middle of the game.

## Questions for the owner

1. Which names or stories should change?
2. Is it fine that the Collector waits for Orchestra?
3. Is digging fun, and is it clear what the dust means?
