# Songwriting upgrades

**Status: a proposal with mock screens. Nothing is built.** The rules for songs are in [Songs](README.md).

![In the garage](upgrades-gear.png) ![Writing](upgrades-jam.png) ![A new song](upgrades-song.png)

## The two upgrades

Both are bought in the garage, below the bus, the amps and the posters, under a heading of their own: *Every song*.

| | What it does | Levels | Prices |
|---|---|---|---|
| **Rhyme book** | 5% more chance of one more star, for every score of the minigame | 5 | $12,000, $38,000, $120,000, $390,000, $1.3 million |
| **Tape recorder** | One more try for the band at every song. *Take two* and *Take three* get their own rows | 2 | $60,000, $600,000 |

**Dropped: songs that wear out more slowly.** Fewer songs are replaced then, so players finish fewer albums and get nothing for it. **Also tried:** 10% more chance after every forgotten song. It changed nothing.

## What the robots say

The middle of 9, 5 and 3 runs, until everything is bought.

| Player | Hits | Songs forgotten | Albums | Everything bought |
|---|---|---|---|---|
| Plays constantly, helps | 19 → 35 | 47% → 33% | 6 → 8 | 9.6 → 9.8 h |
| 10 minutes, then 3 every 45 | 19 → 25 | 29% → 19% | 7 → 8 | 63 → 63 h |
| 10 minutes, then 8 three times a day | 10 → 19 | 31% → 21% | 5 → 5 | 360 → 349 h |

The concert hall opens at about the same time for all of them, and Sound at the end stays within 6 of what it was, so venues need no new numbers. Not checked: the stadium, the radio session and the festival.

Chance of a hit with a *Good* score:

| Skill | Wim | Today | Both at the top |
|---|---|---|---|
| 1 | no | 1% | 3% |
| 3 | no | 8% | 28% |
| 5 | no | 21% | 57% |
| 5 | yes | 35% | 66% |

## Questions for the owner

| Question | Suggested |
|---|---|
| A great band writes a hit about every third time, which was a choice. With everything bought it would be two in three. Fine? | Yes, at $2.5 million for both. If not, the tape recorder gets one level, and it is a little over half |
| The names *Rhyme book*, *Tape recorder*, *Take two* and *Take three*? | As they are. Least sure of *Rhyme book* |

## Before building

- [prototype.diff](prototype.diff) is the version the pictures and the numbers come from. It still holds the ideas that were dropped (`tea`, `PITY`) and helpers for measuring (`LOG`, `last`), and leaves out the save step and tests. Take the art and the screens from it, and write the rest properly.
- The numbers above are from before the first-hour fixes. Run the robots again, before and after.
- Writing a song with Wim and both takes puts four boxes beside the meter. Check that on the small phone.
- Raise `SAVE_VERSION`. Saves without the two start at level 0.
- Teach the robots nothing new: they already buy whatever is in `GEAR`.
