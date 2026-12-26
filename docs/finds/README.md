# Rare finds: screens and texts

**Status: waiting for the owner's yes. Nothing here is in the game.** This is step 2 of [what comes next](../next/README.md#step-2-rare-finds). The screens are drawn by `screens.ts` with the game's own art, and every name, line and number is in `finds.ts`.

Digging really works: run `npm run dev` and open `/docs/finds/screens.html`. The buttons on top go from screen to screen.

## In short

- A **flea market** opens past the kiosk. The player pays for a table, digs through the junk, and always gets something.
- There are **24 finds, one for each instrument**, each with a name and a story.
- A find goes to **its shop's musician** for more Sound, or into **its shop's window** for more sales.
- The **Book** is a third tab with a place for all 24.
- The **Collector** visits for finds nobody is using, and pays cash.

## The screens

| The stall | The tables | Digging | Found |
|---|---|---|---|
| ![The flea market stall](street.png) | ![Three tables](market.png) | ![Digging through junk](dig.png) | ![A find](found.png) |

| The Book | One find | In a shop window | A musician's choices | The Collector |
|---|---|---|---|---|
| ![The Book](book.png) | ![The Apology Tuba](find.png) | ![A trombone over the shelves](window.png) | ![Gus choosing](member.png) | ![The Collector](collector.png) |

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

| Table | Price | Opens with | When found | Otherwise |
|---|---|---|---|---|
| Shoebox | $50,000 | Woodwind | 80% common, 20% rare | 95% common, 5% rare |
| Garage clearance | $1 million | Electronic | 20% common, 80% rare | 50% common, 50% rare |
| Estate sale | $20 million | Orchestra | 40% rare, 60% legendary | 75% rare, 25% legendary |

After a dig, all three tables rest for 2 hours.

## Suggested change to the plan

**The Collector only starts visiting once Orchestra is open.** The plan does not say when he comes. One lucky Shoebox for $50,000 would sell for $1.5 million, which pays for Electronic and Folk together. Finds are meant for afterwards and should not rush the middle of the game.

## Questions for the owner

1. Which names or stories should change?
2. Is it fine that the Collector waits for Orchestra?
3. Is digging fun, and is it clear what the dust means?
