# Rare finds

**Status: live since December 26, 2026.** This is step 2 of [what comes next](../next/README.md#step-2-rare-finds). Names, stories, prices and rarities are in `src/content/finds.ts`, the looks in `src/art/finds.ts` and the rules in `src/sim/finds.ts`.

## In short

- **A show with 4 or 5 stars, at the Coffee shop or anywhere bigger, brings home a flyer,** and the **flea market** comes to town, past the kiosk. The player pays for the table and digs until they find something. Then the market leaves.
- **Where the band played decides which table comes,** and each table holds one rarity.
- There are **24 finds, one for each instrument**, each with a name, a story and a look of its own.
- A find goes to **its shop's musician** for more Sound, or into **its shop's window** for more sales. Both can be done from the Book, and the window also from the shop itself.
- **The first find has to go somewhere** before its panel closes, and the cat says what it is. After that nobody has to choose.
- The **Book** is a third tab. Everything not found yet is a shadow.
- Finds can never be sold.

## The screens

| Which show brings what | A flyer | In town | The table |
|---|---|---|---|
| ![The table's picture on each venue](shows.png) | ![The review with a flyer](review.png) | ![The flea market stall](market.png) | ![The Estate sale and its price](table.png) |

| Digging | Found | The Book | A musician's choices |
|---|---|---|---|
| ![Digging through junk](dig.png) | ![A find](found.png) | ![The Book](book.png) | ![Gus choosing](gus.png) |

## Getting the market to town

| A show with 4 or 5 stars at | Brings | Holds | Price |
|---|---|---|---|
| Coffee shop, Corner bar | Shoebox | Common | $50,000 |
| Music club, Town hall, County fair | Garage clearance | Rare | $1 million |
| Concert hall | Estate sale | Legendary | $20 million |

- **Every such show brings a flyer.** There is no luck in it, and no timer. The venues before the Coffee shop bring nothing.
- **One dig, then it packs up.** Until then it waits, so nobody misses it by being away.
- **A newer flyer brings its own table in place of the one that is there,** unless that one is paid for. Otherwise a player saving up for an Estate sale could not dig anywhere else. The review says *Instead of the estate sale*.
- A table only holds finds for shops that are open, and never the same thing twice. No flyer comes when nothing is left for that table.
- The list of shows has a small picture of the table on each venue where the band would get the 4 stars it takes.
- The first flyer opens the spot on the street and the Book. When the market is away, the spot has a notice board.

## Digging

- 25 things on a table, with as many taps as it takes. Something good is under one of them.
- Each tap shows the bare table. **Cobwebs:** far away. **A little dust:** two steps away. **Polished, with a sparkle:** right next to it. Diagonal counts as one step. Following the dust takes 7 taps at most.
- **The table is paid for first,** because the staff order stock by themselves and could spend the money in the meantime. A table that is paid for waits, even when the game is closed.
- Nothing on screen explains the dust, as the interface rules ask. Watch in a playtest whether people see it.

## In the shop

![The Window tab of the Brass shop](window.png)

A shop with a find of its own has a fourth tab, **Window**. It lists those finds with what each does for sales, and *Display* puts one in the window. When its musician is playing it, the row shows the Sound that costs.

Whoever hands over a find plays a regular one of the same instrument from the shelf, so the genre on stage stays. With none in stock, they pick up what they had before the find.

## The 24 finds

![All 24](all.png)

| Shop | Name | Rarity | Story |
|---|---|---|---|
| Strings | **The Sad Ukulele** | Legendary | The only one ever made. The factory closed to think about it. |
| Strings | **The Campfire Guitar** | Common | Slightly burnt. So were the marshmallows. |
| Strings | **The Exhibit B Guitar** | Rare | Used as evidence eleven times. It won once. |
| Percussion | **The Backup Tambourine** | Common | For when the first tambourine is tired. |
| Percussion | **The Moon Bongos** | Legendary | Left on the moon by mistake. Somebody went back for them. |
| Percussion | **The Quiet Drum Kit** | Rare | Never played. The neighbors took turns guarding it. |
| Brass | **The 5 AM Trumpet** | Common | Thrown out of a window. Then out of a better window. |
| Brass | **The Elevator Trombone** | Rare | Got stuck on the fourth floor. So did everyone else. |
| Brass | **The Apology Tuba** | Legendary | Comes with a note. The note is not enough. |
| Woodwind | **The First Recorder** | Legendary | Nine thousand years old. It already knew Hot Cross Buns. |
| Woodwind | **The Polite Clarinet** | Common | Waits until you have finished, and then squeaks. |
| Woodwind | **The Midnight Sax** | Rare | Only plays in the rain. It brings its own rain. |
| Keys | **The Soup Melodica** | Common | Somebody used it as a straw. The soup was tomato. |
| Keys | **The Sleepy Accordion** | Common | It snores in G. Please do not wake it before ten. |
| Keys | **The Haunted Grand** | Rare | Plays by itself at night. It needs lessons. |
| Electronic | **The Late Drum Machine** | Common | Half a beat behind. It says it is nearly there. |
| Electronic | **The One-Button Synth** | Legendary | Nobody is allowed to press it. Somebody will. |
| Electronic | **The Wedding Decks** | Rare | Forty weddings. Asked to turn it down at thirty-nine. |
| Folk | **The Pocket Harmonica** | Common | Went through the wash six times. Too clean for the blues. |
| Folk | **The Goat Banjo** | Common | One careful owner. He was a goat. |
| Folk | **The Lake Bagpipes** | Rare | Found at the bottom of a lake, where somebody had put them. |
| Orchestra | **The Second Violin** | Common | It is fine. It has always been fine. Do not ask about the first. |
| Orchestra | **The First Class Cello** | Rare | It has its own seat on the plane. It always gets the window. |
| Orchestra | **The Getaway Harp** | Legendary | Stolen in 1911, very slowly. |

**How the rarities are spread:** 10 common, 8 rare, 6 legendary. The legendary ones are the favorites of Dot, Moe, Gus, Wim, Vee and Seraphina, because step 3 counts on it. Cosima's grand piano and Fergus's bagpipes are rare, because a common one would be no better than a Signed one.

| Rarity | Sound, in place of quality | In a window |
|---|---|---|
| Common | 4 | +5% sales in that shop |
| Rare | 5 | +10% sales in that shop |
| Legendary | 6 | +15% sales in that shop |

A find is in one place at a time. It moves whenever the band is home, and a musician picks up their old instrument again. Setting up a stage with one tap uses finds, except those in a window.

## Goals

The finds have a goal of their own, on the [goals page](../goals/README.md) in the Book. So there are up to three goals at a time: shop, band and Book. A dot on the tab says when one is ready.

| Goal | Pays |
|---|---|
| Find something at the flea market | $25,000 |
| Put a find in a shop window | $25,000 |
| Find 12 things for the Book | $500,000 |
| Find all 24 things for the Book | $10 million |

**The rule: about half of one dig at the table it takes to get there.** Finds start around the time the Woodwind shop opens, hours before the shop's list of goals ends, so they cannot wait at the end of that list or pay like it.

**Since then:** the Book has a [goals page](../goals/README.md) beside the collection.

## Measured

With the robot players, counted from a new game. They dig when it costs less than a third of the next thing they want to buy.

| Player | First legendary | All six | All 24 |
|---|---|---|---|
| 10 minutes, then 8 three times a day | Day 14 to 15 | Day 17 | Day 27 to 28 |
| 10 minutes, then 3 every 45 | Day 2 to 3 | Day 3 | Day 4 to 5 |
| Plays constantly, helps | 10.6 hours | 13 hours | 26 hours |

- All six legendary finds cost $120 million. Money decides when they start, at about the time everything in the shops is bought.
- The times to every shop and venue stay within what `tests/pace.test.ts` allows.
- **If it turns out too quick,** one flyer for every two good shows is the next thing to try.
