# Songs: hits, wear and albums

**Status: built, not released.** [The minigame changes first](#next-the-minigame-decides-more). The rest of this page is what is built now. The rules are in `src/sim/band.ts`, the odds and names in `src/content/band.ts`, the albums in `src/content/albums.ts`, and the screens in `src/ui/band.tsx`, `src/ui/song.tsx` and `src/ui/albums.tsx`.

Decided by the owner: song stars involve luck, songs wear out per show and not over time, a worn song lowers Sound, writing stays unlimited, the minigame improves the odds without promising a star, and old songs are kept on albums from the first version on. A great band takes long to build, so it writes a hit about every third time, and weak bands hardly ever.

![The setlist](band.png) ![Writing](jam.png) ![A hit](hit.png) ![A finished album](album.png) ![Albums in the Book](albums.png) ![After a show](review.png)

## Next: the minigame decides more

**Status: planned.** Decided by the owner: the minigame gives a chance of one more star instead of another try, it can't be skipped, leaving it counts as the lowest score, and there are three scores. Wim keeps his extra try.

1. The band rolls once, and Wim once more if he is on stage. The best roll counts, as now.
2. The minigame then gives a chance of **one star on top**, up to 5. It is never certain.
3. *Let the band do it* goes away. A song that is ready waits until it is played.
4. The cross ends the game with the lowest score. A tap beside the panel does nothing, so nobody leaves by accident.

| Score | Notes hit, proposed | Chance of one more star, proposed |
|---|---|---|
| Low | under half, or left early | 10% |
| Middle | half or more | 30% |
| High | 85% or more, about 20 of 23 | 50% |

A wrong tap takes away half a note. Without that, tapping everything as fast as possible would get the high score.

Chance of a hit, by the average skill on stage:

| Skill | Wim | Low | Middle | High |
|---|---|---|---|---|
| 1 | no | 0% | 1% | 1% |
| 3 | no | 5% | 8% | 10% |
| 5 | no | 16% | 20% | 26% |
| 1 | yes | 0% | 1% | 2% |
| 3 | yes | 10% | 14% | 19% |
| 5 | yes | 28% | 35% | 43% |

**On screen:** the meter gets two marks, for the middle and the high score. Afterwards the list shows *The band* and *Wim* as now. The row *You* shows the score, and the extra star drops in at the end if it comes.

**An album takes songs after 4 shows instead of 6.** With these odds a constant player's setlist fills with hits, and songs were replaced before they had 6 shows: in the middle of 11 runs, that player had no album when everything was bought. With 4 shows it is two, and the other robots have 2 to 5. Everything bought takes as long as with the version that is built, within 3%. The robots got the low score 1 time in 5, the middle 9 in 20 and the high 7 in 20, or always the low one if they never help.

## Why

**Measured:** today the last song that makes the setlist better is about the 12th to 22nd, of the 40 to 108 a player writes before everything is bought. Stars have no luck in them, and a song stays good forever.

## The rules

1. **Writing is a try with luck in it.** The band's skill sets the odds. A good minigame gives another try, and so does Wim on stage. The best try counts.
2. **A song with 5 stars is a hit.**
3. **A song loses a star every 6 shows it is played at,** two at most, and never the last one.
4. **A new song takes the place of the weakest one** when it has as many stars or more.
5. **A replaced song goes on an album** if it was played at 6 shows or more. Otherwise it waits behind the setlist while it is one of the best five, and is then forgotten.
6. **Five songs make an album,** which adds fame to every show for good: 1% for each of its stars. An album has the average stars of its songs, counted as when they were new.

Nothing changes while the player is away: only shows wear songs out. A venue that is open stays open.

### Odds

Chance of each result for one try, by the average skill on stage:

| Skill | 1 star | 2 | 3 | 4 | 5, a hit |
|---|---|---|---|---|---|
| 1 | 55% | 33% | 10% | 2% | 0% |
| 2 | 36% | 37% | 20% | 6% | 1% |
| 3 | 21% | 34% | 29% | 12% | 4% |
| 4 | 11% | 27% | 35% | 19% | 8% |
| 5 | 6% | 20% | 36% | 25% | 13% |

Chance of a hit with more tries:

| Skill | The band alone | Minigame or Wim | Both |
|---|---|---|---|
| 1 | 0% | 0% | 0% |
| 2 | 1% | 2% | 3% |
| 3 | 4% | 8% | 12% |
| 4 | 8% | 15% | 22% |
| 5 | 13% | 24% | 34% |

Wim's quirk is *An extra try for songs*.

### What a lost star costs

Every star in the setlist is still 5% Sound. For the strongest band that is about 3 Sound, and the stars of the concert hall are 8 to 11 apart. So it takes about three lost stars to lose one at a venue. *Play a show* already shows the stars the band would get now, so nobody is surprised.

## On screen

- **Setlist:** a lost star turns white, so a tired 5 looks different from a fresh 4. A hit is gold.
- **Writing:** one box for each try. The last one fills when the minigame goes well.
- **A new song:** a list of who had a try and the stars it got, *The band*, *Wim* and *You*, with the best one in gold. Below it, which song goes on an album. Tries always show, so anything that adds one later gets its own row.
- **After a show:** the songs that lost a star.
- **The Book:** a third page, *Albums*, with the next one filling up. The Book tab also appears with the first song on an album, if it is not there yet.

## What the robots say

The middle of five runs for players who play constantly, nine for the others. Hours played for the first two, hours on the clock for the last two.

| Player | Last useful song, before | After | Concert hall | Everything bought | Albums by then |
|---|---|---|---|---|---|
| Plays constantly, helps | 14th of 72 | 47th of 72 | 6.1 → 5.9 | 10.1 → 10.0 | 1 |
| Plays constantly, never helps | 22nd of 108 | 106th of 109 | 8.3 → 8.7 | 15.2 → 15.4 | 1 |
| 10 minutes, then 3 every 45 | 12th of 56 | 58th of 62 | 36 → 38 | 61 → 73 | 4 |
| 10 minutes, then 8 three times a day | 12th of 40 | 40th of 42 | 181 → 198 | 336 → 349 | 3 |

- **Constant players lose almost no time.** The two who visit briefly finish up to a night later. Their times jump by whole nights, which is all of 61 → 73.
- **The first album comes after 20 to 29 shows,** and the next ones faster.
- **Setlists settle at 4.3 to 4.9 stars a song,** where all of them had 5 before.
- Tried first: a star every 8 shows, with a sure star from the minigame. The constant player who helps finished everything without a single album. A star every 4 shows made more albums, but weaker setlists. With a hit in 1 of 4 songs, the best bands had to wait too long for one.

## Watch out

- **City venues must be easier.** [Step 3](../next/README.md#step-3-city-venues-and-tours) counts on five songs with 5 stars. With a usual setlist, a band with all six legendary finds has about 178 to 190 Sound instead of 192, and four stars at the festival needs 184. The radio session has the same problem. Set those numbers again before building it.
- **Album fame needs more Fame Levels too.** The last one is reached before most albums are finished. Step 3 adds more.
- **The jukebox guy** asks for a song with 4 stars. He only comes when the average skill on stage is 3 or more.

## Later

Upgrades for songwriting: another try, better odds, or songs that wear out more slowly.

## In the code

- A song remembers its stars when new and its shows. `starsNow` is what is left, and everything about Sound asks that.
- `songTries` rolls with `rnd`, like everything with luck. The screen shows every try.
- Wear goes to the songs the band left with, which `show.songs` remembers, not to one written while they were away.
- `band.kept` is every old song, in order. Albums, their names, covers and fame all follow from that list.
- Save version 16: songs people already had start as new. Hits among them count for the goal.
- `tests/band.test.ts` has the odds, wear and albums, `tests/save.test.ts` old and broken saves, and `e2e/songs.spec.ts` the screens and that every name fits.

## Texts

### Song names

44 new ones, after the 17 there were. When all are used they come back with a 2 behind them, like films do.

| | | |
|---|---|---|
| The Plumber Never Called | Slow Dance with a Trolley | Nine Percent Rain |
| Left on the Roof Rack | Who Ate the Setlist? | Goodnight, Photocopier |
| Allergic to June | One Glove | Terms and Conditions |
| The Duck Knows | Middle Seat | Lukewarm |
| My Other Van Also Broke | Password Needs a Number | Please Hold |
| Beige Alert | A Bee in the Tuba | Sorry About the Fence |
| Half a Sandwich | Waltz for a Lost Remote | Best Before Tuesday |
| Unexpected Item | Gary Has the Keys | Third Floor, No Lift |
| Laminated | You Again | Polite Applause |
| Crumbs | Drive Slowly, There Is Cake | Mostly Harmony |
| Everyone Forgot the Bridge | Ballad of the Spare Chair | It Was Like That Already |
| Mild Panic | No Socks, No Service | The Goose Is Back |
| Four Chords and a Fine | Dad Found the Drums | Umbrella for One |
| Tuesday Again | Out of Office | Small Boat, Big Piano |
| The Cat Counted Us In | Ask Me After Soup | |

### Album names

In this order, and then *Leftovers, Volume 1*, 2, 3 and so on.

1. Songs from the Garage
2. Please Stop Clapping on One
3. Recorded Near a Fridge
4. The Difficult Third One
5. Now with Tuba
6. Live, Mostly
7. Unplugged by Accident
8. The Beige Album
9. Greatest Hit, Singular
10. Two Good Ones and Some Others
11. Banned from the Library
12. We Found the Bridge

### What people say about an album

| Stars | |
|---|---|
| 1 | It is round. That is a start. |
| 2 | It makes an excellent coaster. |
| 3 | Side B is better. There is no side B. |
| 4 | My aunt bought two. She has one ear. |
| 5 | I play it to my plants. They have applied for a visa. |

### Goals for the band, at the end of the list

| Goal | Cash | Fame |
|---|---|---|
| Write a hit | $150,000 | 10,000 |
| Finish an album | $150,000 | 10,000 |
| Finish 5 albums | $1,000,000 | 60,000 |
