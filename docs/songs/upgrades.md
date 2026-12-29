# Songwriting upgrades

**Status: live since December 27, 2026, in v0.2.0.** The rules for songs are in [Songs](README.md). The numbers are from before the setlist became a [queue](README.md#the-queue), which forgets no songs.

![In the garage](upgrades-gear.png) ![Writing, on the smallest phone](upgrades-jam.png) ![A new song, on the smallest phone](upgrades-song.png)

## The two upgrades

Both are bought in the garage, below the bus, the amps and the posters, under a heading of their own: *Stars for every song*.

| | What it does | Levels | Prices |
|---|---|---|---|
| **Rhyme book** | 5% more chance of one more star, for every score of the minigame | 5 | $12,000, $38,000, $120,000, $390,000, $1.3 million |
| **Tape recorder** | One more try for the band at every song. *Take two* and *Take three* get their own rows | 2 | $60,000, $600,000 |

**Dropped: songs that wear out more slowly.** Fewer songs are replaced then, so players finish fewer albums and get nothing for it. **Also tried:** 10% more chance after every forgotten song. It changed nothing.

## Decided by the owner

- With everything bought, a great band writes a hit two times in three. The tape recorder keeps both levels.
- The names stay: *Rhyme book*, *Tape recorder*, *Take two* and *Take three*.

Chance of a hit with a *Good* score, checked by a test:

| Skill | Wim | Without | Both at the top |
|---|---|---|---|
| 1 | no | 1% | 3% |
| 3 | no | 8% | 28% |
| 5 | no | 21% | 57% |
| 5 | yes | 35% | 66% |

## What the robots say

**Measured** on version 0.1.1 and on this one: the middle of 40 runs for the first two, 24 for the third, 9 before and 10 after for the last. Hours played for the first two, hours on the clock for the last two.

Until everything is bought:

| Player | Hits | Songs forgotten | Albums | Everything bought |
|---|---|---|---|---|
| Plays constantly, helps | 19 → 33 | 48% → 35% | 6 → 8 | 9.6 → 9.9 h |
| Plays constantly, never helps | 24 → 43 | 57% → 44% | 8 → 10 | 14.2 → 14.5 h |
| 10 minutes, then 3 every 45 | 17 → 25 | 26% → 19% | 8 → 8 | 62 → 63 h |
| 10 minutes, then 8 three times a day | 13 → 19 | 22% → 20% | 5 → 6 | 342 → 349 h |

When each venue opens, and the first 4 stars at the last one:

| Player | Concert hall | Stadium | Radio session | Festival | 4 stars there |
|---|---|---|---|---|---|
| Plays constantly, helps | 5.9 → 6.1 | 6.5 → 6.7 | 7.4 → 7.6 | 9.0 → 9.4 | 24 → 24 |
| Plays constantly, never helps | 8.3 → 8.5 | 9.0 → 9.4 | 10.2 → 10.3 | 13.4 → 13.7 | 29 → 30 |
| 10 minutes, then 3 every 45 | 38 → 38 | 53 → 53 | 73 → 62 | 97 → 98 | 110 → 110 |
| 10 minutes, then 8 three times a day | 192 → 198 | 246 → 243 | 312 → 303 | never | never |

- **No venue needs new numbers.** Players had a setlist full of hits by then anyway, and five hits are the most there can be. The loudest stage is as loud as before, or 6 Sound louder for the third player when everything is bought.
- **What players do get is albums.** Fewer songs are for nothing. By the first 4 stars at the festival, constant players have 22 or 23 albums instead of 14, and those add 105 to 108% fame instead of 60%.
- **The last robot stays away from the festival,** with or without the upgrades: 1 of 9 runs opened it before, none of 10 after, in 1,000 hours. Once tours pay best it plays no more shows, so no flea market comes and its instruments stay as they are. A person would notice, so this says more about the robot than about the venue.

## In the code

- What they do and cost is in `SONG_GEAR` in `src/content/extras.ts`. The tape recorder has a `growth` of its own, because its prices go up ten times.
- `goes` in `src/sim/band.ts` lists every try at a song, and `starChance` is the percent on the star. The rules and both screens ask those.
- Saves are version 19. Everybody from before starts both at level 0.
- **Four boxes beside the meter** left only 62 pixels of it at 360 wide. They are a little smaller there now, which leaves over 100. A browser test holds it above 80.
- The garage shows all five rows at once on both phone sizes, without scrolling.
- [prototype.diff](prototype.diff) is where the art and the first pictures came from. It still holds what was dropped, so do not copy from it.
