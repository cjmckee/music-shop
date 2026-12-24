# Music Shop

A pixel-art idle game about a street of shops shaped like giant instruments. Working title. The plan is in [docs/PLAN.md](docs/PLAN.md), and the band's in [docs/band/README.md](docs/band/README.md).

| Command | What it does |
|---|---|
| `npm install` | Set up |
| `npm run dev` | Play locally, reloading as you edit |
| `npm test` | Rule, save and pacing tests |
| `npm run e2e` | Play the built game in a browser at two phone sizes |
| `npm run balance` | Robot players report when each milestone is reached |
| `npm run build` | Type-check and build into `dist/` |

Set `VITE_PLAYTEST=1` when building to add playtest buttons to Settings: speed, special visitors, skipping waits, cash and fame.

Every push to `main` is tested, built without those buttons and put on GitHub Pages by `.github/workflows/pages.yml`, once Settings > Pages > Source is set to GitHub Actions.

## Where things are

- `src/content/`: products, prices, clues, goals, upgrades, band members, venues, tunes. Most additions start here.
- `src/sim/`: the rules. No browser code, so tests and the balance tool run the real game.
- `src/art/`: sprites, drawn in code. Every product and department id needs one.
- `src/scene/`: the street, customers, camera and the inside of the garage.
- `src/ui/`: menus. `src/game.ts` connects taps to the rules, and `src/store.ts` holds the running game.
- `docs/ADDING_A_SHOP.md`: how to add the next building.
- `docs/mockup/`: the early prototype. Reference only.

Changing the save format? Read the note at the top of `src/sim/save.ts` first.
