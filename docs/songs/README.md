# Songs: hits, wear and albums

**Status: proposal, waiting for the owner. Nothing here is in the game.** The screens are in [screens.ts](screens.ts), and every number and text is in [songs.ts](songs.ts). Run `npm run dev` and open `/docs/songs/screens.html`.

Decided by the owner: song stars involve luck, songs wear out per show and not over time, a worn song lowers Sound, writing stays unlimited, the minigame improves the odds without promising a star, and old songs are kept on albums from the first version on.

![The setlist](band.png) ![Writing](jam.png) ![A hit](hit.png) ![A weak song](weak.png) ![A finished album](album.png) ![Albums in the Book](albums.png) ![After a show](review.png)

## Why

**Measured:** today the last song that makes the setlist better is about the 12th to 22nd, of the 40 to 108 a player writes before everything is bought. Stars have no luck in them, and a song stays good forever.

## The rules

1. **Writing is a try with luck in it.** The band's skill sets the odds. A good minigame gives another try, and so does Wim on stage. The best try counts.
2. **A song with 5 stars is a hit.**
3. **A song loses a star every 6 shows it is played at,** two at most, and never the last one.
4. **A new song takes the place of the weakest one** when it has as many stars or more.
5. **A replaced song goes on an album** if it was played at 6 shows or more. Otherwise it is forgotten.
6. **Five songs make an album,** which adds fame to every show for good: 1% for each of its stars. An album has the average stars of its songs, counted as when they were new.

Nothing changes while the player is away: only shows wear songs out. A venue that is open stays open.

### Odds

Chance of each result for one try, by the average skill on stage:

| Skill | 1 star | 2 | 3 | 4 | 5, a hit |
|---|---|---|---|---|---|
| 1 | 55% | 33% | 10% | 2% | 0% |
| 2 | 38% | 37% | 19% | 5% | 1% |
| 3 | 24% | 36% | 27% | 10% | 3% |
| 4 | 14% | 30% | 34% | 16% | 6% |
| 5 | 8% | 24% | 37% | 22% | 9% |

With the extra tries, for a band where everyone has skill 5:

| | Average stars | Hit |
|---|---|---|
| The band alone | 3.0 | 1 in 11 |
| Minigame or Wim | 3.6 | 1 in 6 |
| Both | 3.9 | 1 in 4 |

Wim's quirk becomes *An extra try for songs*.

### What a lost star costs

Every star in the setlist is still 5% Sound. For the strongest band that is about 3 Sound, and the stars of the concert hall are 8 to 11 apart. So it takes about three lost stars to lose one at a venue. *Play a show* already shows the stars the band would get now, so nobody is surprised.

## On screen

- **Setlist:** a lost star turns white, so a tired 5 looks different from a fresh 4. A hit is gold.
- **Writing:** one box for each try. The last one fills when the minigame goes well.
- **A new song:** every try with its stars, the best one in gold, and which song goes on an album.
- **After a show:** the songs that lost a star.
- **The Book:** a third page, *Albums*, with the next one filling up. The Book tab also appears with the first song on an album, if it is not there yet.

## What the robots say

The middle of five runs for players who play constantly, nine for the others. Hours played for the first two, hours on the clock for the last two.

| Player | Last useful song, before | After | Concert hall | Everything bought | Albums by then |
|---|---|---|---|---|---|
| Plays constantly, helps | 14th of 72 | 56th of 72 | 6.1 → 5.9 | 10.1 → 10.0 | 1 |
| Plays constantly, never helps | 22nd of 108 | 104th of 109 | 8.3 → 8.6 | 15.2 → 15.4 | 2 |
| 10 minutes, then 3 every 45 | 12th of 56 | 59th of 60 | 36 → 48 | 61 → 64 | 4 |
| 10 minutes, then 8 three times a day | 12th of 40 | 43rd of 44 | 181 → 198 | 336 → 366 | 3 |

- **Constant players lose almost no time.** The two who visit briefly finish 5 to 9% later. Their times jump by whole nights, so 36 → 48 at the concert hall looks worse than it is: five runs gave 39.
- **The first album comes after 25 to 29 shows,** and the next ones faster.
- **Setlists settle at 4 to 4.8 stars a song,** where all of them had 5 before.
- Tried first: a star every 8 shows, with a sure star from the minigame. The constant player who helps finished everything without a single album. A star every 4 shows made more albums, but weaker setlists.

## Watch out

- **City venues must be easier.** [Step 3](../next/README.md#step-3-city-venues-and-tours) counts on five songs with 5 stars. With a usual setlist, a band with all six legendary finds has about 174 to 182 Sound instead of 192, and four stars at the festival needs 184. The radio session has the same problem. Build songs first, then set those numbers.
- **Album fame needs more Fame Levels too.** The last one is reached before most albums are finished. Step 3 adds more.
- **The jukebox guy** asks for a song with 4 stars. He should only come when the average skill on stage is 3 or more.

## In the code

- `songStars` and `collectSong` in `src/sim/band.ts`: roll the tries with `rnd`, and return all of them for the screen.
- A song gets `plays`. Wear goes to the songs the band left with, not to one written while they were away.
- `BandState` gets the songs on albums, in order. Everything else about albums follows from that list.
- `reward` multiplies fame by the albums. `ShowResult` says which songs lost a star.
- Save version 16: songs people already have start as new.
- Names: an unused one, also not one that is on an album. That is why there are more of them.
- Tests for the odds, wear, albums and old saves, and that skipping the minigame can still give a hit.

## Texts for approval

### Song names

44 new ones, after the 17 there are. When all are used they come back as *Part 2*.

| | | |
|---|---|---|
| The Plumber Never Called | Slow Dance with a Trolley | Nine Percent Rain |
| Left on the Roof Rack | Who Ate the Setlist? | Goodnight, Photocopier |
| Allergic to June | One Glove | Terms and Conditions |
| The Duck Knows | Middle Seat | Lukewarm |
| My Other Van Is Also Broken | Password Must Contain a Number | Please Hold |
| Beige Alert | A Bee in the Tuba | Sorry About the Fence |
| Half a Sandwich | Waltz for a Lost Remote | Best Before Tuesday |
| Unexpected Item | Gary Has the Keys | Third Floor, No Lift |
| Laminated | You Again | The Neighbors Clapped (Sarcastically) |
| Crumbs | Drive Slowly, There Is Cake | Mostly Harmony |
| Everyone Forgot the Bridge | Ballad of the Spare Chair | It Was Like That When I Got Here |
| Mild Panic | No Socks, No Service | The Goose Is Back |
| Four Chords and a Parking Fine | Dad Found the Drums | Umbrella for One |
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
9. Greatest Hits and Also Kevin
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

**Least sure of:** *The Neighbors Clapped (Sarcastically)* is long for a small phone, and *Greatest Hits and Also Kevin* only works for somebody who has seen *Kevin (Give It Back)*.

## Questions for the owner

| Question | Suggested |
|---|---|
| Is a hit in 1 of 4 songs right for the best band? | Yes. It is 1 in 11 without Wim and the minigame |
| Build this before city venues and tours? | Yes, because their numbers depend on it |
| Any names to change? | |
