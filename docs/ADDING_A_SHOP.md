# Adding a shop

Each later shop lives in its own files. Copy Woodwind.

| File | What goes in it |
|---|---|
| `src/content/shops/<id>.ts` | The department, with its cost and Fame Level, and its three products with four clues each, the repair, its one musician, the goals |
| `src/art/shops/<id>.ts` | The building, what moves on it, the waiting mat, a sprite and a finish for each product |
| `src/ui/jobs/<job>.tsx`, with a `.css` beside it | The repair job |
| `e2e/shops/<id>.spec.ts` | The job done well and done badly, at both phone sizes |

Its name goes in `src/content/names.ts`, at most 18 letters so it fits on the sign. `kind` says plainly what it is, for the robots and the playtest buttons.

Then add one line each in `src/content/shops.ts`, `src/art/shops.ts` and `src/ui/jobs.tsx`, and point `NEXT_LOT` in `departments.ts` at the shop after it, or `null`. Add whoever stands at the counter to `src/content/staff.ts`, in street order, a price for its second van to `SECOND_VAN` in `src/content/upgrades.ts`, and colors for its musician's signed favorite to `SIGNED_PAINT` in `src/art/sprites.ts`. Shops, goals and musicians are remembered by position or id, so only add at the end. Raise `SAVE_VERSION` too, with a step that changes nothing: it stops old copies of the game from touching a save with the new shop in it.

## What makes it fit

- **Wordless.** If the job needs explaining, change the job. Title, picture, one thing to do. No instructions on screen.
- **Tone:** gentle, silly, cartoonish. Jokes only where someone is talking. Plain words, no exclamation pile-ups.
- **What they say matches what is shown.** A complaint about a sock shows a sock, and the thank-you line is about the same thing.
- **Each clue points at one product only**, out of every product in every shop, not just its own.
- **Jobs** take about 5 seconds with one thumb, work by touch, by keyboard, with sound off and with reduced motion, and can always end. Going wrong still pays a quarter. Targets are at least 44 px.
- **The building** is 160 x 230 with the ground at the bottom, a giant version of the instrument, readable at a glance. The shop window covers the lowest 54 rows and the name sign the 15 above it.
- **Sprites** are 24 x 24 and must read at 24 px on a shelf. Facing right, no outline: `sprite` adds it. A finish repaints exact colors, so use few of them and never share one between the body and a detail that should stay.
- **Movement** in `live` is small and rare, and holds still when `still` is true.
- Quirks use the kinds in `Quirk` in `src/content/band.ts`.
- Fits 360 x 600 without scrolling.

## Checks

`npm run typecheck`, `npm test`, and `npx playwright test e2e/shops/<id>.spec.ts --trace off`. Set `PORT` to run two copies at once. A new shop moves the times in `tests/pace.test.ts`: rerun `npm run balance` and update them.
