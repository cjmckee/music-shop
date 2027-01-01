# Music Alley

A pixel-art idle game about a street of shops shaped like giant instruments. It was called Music Shop until step 1 of what comes next, and the repository, the address and the saves keep that name. The plan is in [docs/PLAN.md](docs/PLAN.md), and the band's in [docs/band/README.md](docs/band/README.md).

| Command | What it does |
|---|---|
| `npm install` | Set up |
| `npm run dev` | Play locally, reloading as you edit |
| `npm test` | Rule, save and pacing tests |
| `npm run e2e` | Play the built game in a browser at two phone sizes |
| `npm run balance` | Robot players report when each milestone is reached |
| `npm run build` | Type-check and build into `dist/` |
| `npm run icons` | Draw the home screen icons and the link picture again, after changing their art |
| `npm run version-check` | Check that the version was raised, compared with `origin/main` |

Set `VITE_PLAYTEST=1` when building to add playtest buttons to Settings: speed, special visitors, skipping waits, cash and fame.

Every push to `main` is tested, built without those buttons and put on GitHub Pages at https://cjmckee.github.io/music-shop/ by `.github/workflows/pages.yml`.

### Versions

The bottom of Settings shows the version, which comes from `package.json`. Every push to `main` that changes the game raises it, in the same push:

- `npm version patch --no-git-tag-version` for fixes and small changes: v0.1.0 becomes v0.1.1.
- `npm version minor --no-git-tag-version` for new features: v0.1.1 becomes v0.2.0.

Pushes that only touch docs, tests or tools leave it alone. The deploy checks this against the last version that went live, and stops if the game or its packages changed and the version did not go up. `npm run version-check` says the same before you push, once everything is committed. It stays at v0.X.Y until the owner decides on 1.0.

### How players get a new version

The game looks for one when it opens, when the player comes back to it, and every half hour while it stays open. Once it has been fetched, a banner offers *Update*. Without a tap, the new version starts the next time the game opens. *Check for updates* in Settings does the same at once.

Never tell players to clear cookies or site data: their shop is kept there and would be deleted. With a recovery code (Settings, Backup) they can get it back.

## Where things are

- `src/content/`: products, prices, clues, goals, upgrades, staff, band members, venues, tunes. Most additions start here.
- `src/sim/`: the rules. No browser code, so tests and the balance tool run the real game.
- `src/art/`: sprites, drawn in code. Every product and department id needs one.
- `src/scene/`: the street, customers, camera and the inside of the garage.
- `src/ui/`: menus. `src/game.ts` connects taps to the rules, and `src/store.ts` holds the running game.
- `src/offline/`: keeping the game on the phone, updates and the home screen icon. `vite.config.ts` turns `worker.js` into `sw.js`. If that ever breaks the game, release a build made with `REMOVE_WORKER=1`: it removes itself and everything it kept. `songs.ts` keeps the songs there too, in a cache that updates leave alone, unless the phone saves data or the player turns off *Keep music offline*.
- `server/`: the backup server, which keeps a copy of every shop under its recovery code. See [its README](server/README.md). `src/offline/backup.ts` is the game's side.
- `src/content/music.ts`: the background songs and their credit. The files are in `public/music/`, and `src/audio/music.ts` plays them.
- `docs/ADDING_A_SHOP.md`: how to add the next building.
- `docs/mockup/`: the early prototype. Reference only.

Changing the save format? Read the note at the top of `src/sim/save.ts` first.
