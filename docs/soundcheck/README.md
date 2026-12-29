# Sound check: something to spend backstage passes on

**Status: rough screens from December 29, 2026. Not decided, and nothing here is in the game.** Every name, text and number is a first guess.

Decided by the owner: [passes](../ideas/fame.md#backstage-passes) are the currency, and what they buy has to last. Still open: whether they come with every level from early on, which the owner leans towards, and how many.

<img src="1-band.png" width="240" alt="The Band tab, with a pass on the Sound button"> <img src="2-choose.png" width="240" alt="Three boxes to choose from"> <img src="3-board.png" width="240" alt="A row for Dot and one for Moe, with a cowbell"> <img src="4-show.png" width="240" alt="Two stars at the shop floor"> <img src="5-week.png" width="240" alt="Six rows with thirteen boxes"> <img src="6-close.png" width="240" alt="What the tuba's row adds up to">

## How it works

- **It takes the place of the Sound screen,** which already lists everybody on stage and what they add. Now everybody's row has places for boxes.
- One pass shows three boxes, and you keep one. Three passes buy one more place in every row.
- Sound runs from left to right. Boxes can be moved for free, and two that are the same can be joined into one of the next level, which adds twice as much.
- Rows belong to the place on stage, not to the person.

| Box | Adds |
|---|---|
| One for each shop, such as Cowbell, Plunger, Spare reed | 1, or 2 for that shop's instruments |
| Echo | The box before it once more |
| Fuzz | 3, but the rows above and below lose 1 |
| Splitter | Half of what came before it, to the row below |

The *Booster* from the first description is gone. The shops' own boxes do the same, and better.

## What the pictures already show

- **One box is enough to notice.** A new band has Sound 4 and 1 star at the shop floor. A cowbell makes it 6, and 2 stars.
- **It is too strong later.** The band in picture 5 has Sound 79 without boxes and 145 with them. Either boxes add less, or the venues ask for more.
- **The full board does not fit 360 x 600.** It is 94 pixels too high there, and has to scroll or lose something.
- Not tried yet: whether moving boxes is fun, and how it feels to change who is on stage.

## In this folder

`screens.ts` draws the screens over the running game and works out the numbers, with the game's own rules for the setlist and the amps. `shoot.mjs` takes the pictures.
