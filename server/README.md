# The backup server

Keeps a copy of every shop, so that a player whose browser loses the save gets it back with a recovery code. `worker.ts` says what it answers. The game's side is `src/offline/backup.ts` and `src/ui/backup.tsx`.

- **Where:** one Cloudflare Worker with a D1 database. The free plan is enough to start with, and when it runs out for the day it refuses requests instead of charging. The game then plays on and tries again later.
- **When the game saves there:** from the fourth goal on, every 5 minutes, and when the player leaves.
- **What is kept:** the newest copy, the last copy of each of the last 5 days played, and the last 5 shops that were replaced by another one.
- **Nobody is replaced by accident:** a device that has not seen the newest copy is refused, and its player picks a shop.
- **Who can read a shop:** whoever has its code. The database only has a hash of it. Saves hold no personal details, apart from whatever somebody calls their band.
- **The cookie** holds the code as well, for browsers that clear the save and leave cookies. GitHub Pages gets it with every request for the game, as browsers send cookies along.

## Setting it up

Once, with a Cloudflare account. In this folder:

```
npx wrangler@4 login
npx wrangler@4 d1 create music-alley-backup      # put the database_id it prints in wrangler.jsonc
npx wrangler@4 d1 migrations apply music-alley-backup --remote
npx wrangler@4 deploy                            # prints the address
```

Then put the address in `LIVE` in `src/offline/backup.ts`, without a slash at the end, and release the game. **While `LIVE` is empty, the game has no backups and shows nothing about them.**

If the game moves to another address, add that to `ORIGINS` in `wrangler.jsonc` and deploy again.

## Changing it

- `npm test` and `npm run e2e` in the main folder run `worker.ts` on SQLite, through `local.ts`. They never touch the real server.
- To try it on Cloudflare's own runtime: `npx wrangler@4 d1 migrations apply music-alley-backup --local`, then `npx wrangler@4 dev`.
- Change the database by adding a file to `migrations/`, never by editing an old one. Old copies of the game stay around, so keep answering them.
- To play against a local server, set `VITE_BACKUP` to its address when building the game, and add the game's address to `ORIGINS`.
