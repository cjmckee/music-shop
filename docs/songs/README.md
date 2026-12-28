# Songs: hits, wear and albums

**Status: live.** The rules are in `src/sim/band.ts`, the odds and names in `src/content/band.ts`, the albums in `src/content/albums.ts`, and the screens in `src/ui/band.tsx`, `src/ui/song.tsx` and `src/ui/albums.tsx`.

Decided by the owner: song stars involve luck, songs wear out per show and not over time, a worn song lowers Sound, writing stays unlimited, and old songs are kept on albums from the first version on. The band rolls once, and Wim once more. Everybody plays the minigame, which has three scores and gives a chance of one more star, never a sure one. A great band takes long to build, so it writes a hit about every third time, and weak bands hardly ever. With both [songwriting upgrades](upgrades.md) bought it is two times in three. Since v0.3.0 the setlist is a [queue](#the-queue): the oldest song goes, not the weakest.

![The setlist](band.png) ![Writing](jam.png) ![A great score and its star](great.png) ![A hit](hit.png) ![A finished album](album.png) ![The first song on an album](early.png) ![Albums in the Book](albums.png) ![After a show](review.png)

## Why

**Measured:** today the last song that makes the setlist better is about the 12th to 22nd, of the 40 to 108 a player writes before everything is bought. Stars have no luck in them, and a song stays good forever.

## The rules

1. **Writing is a try with luck in it.** The band's skill sets the odds. Wim gives another try when he is on stage, and so does every level of the [tape recorder](upgrades.md). The best one counts.
2. **The minigame gives a chance of one more star,** up to 5. The [rhyme book](upgrades.md) adds to that chance. A song that is ready waits until it is played.
3. **A song with 5 stars is a hit.**
4. **A song loses a star every 6 shows it is played at,** two at most, and never the last one.
5. **A new song takes the place of the oldest one,** however good either of them is. There is no way to turn a new song down.
6. **A replaced song goes on an album,** always. No song is forgotten. Nothing waits behind the setlist, so a new slot stays free until the next song.
7. **Five songs make an album,** which adds fame to every show for good: 1% for each of its stars. An album has the average stars of its songs, counted as when they were new.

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

### The minigame

| Score | Notes hit | Chance of one more star |
|---|---|---|
| Shaky | under half, or left early | 10% |
| Good | half or more | 30% |
| Great | 85% or more, about 20 of 23 | 50% |

- **A wrong tap takes away half a note.** Tapping everything as fast as possible used to win, and now it is the lowest score.
- **The cross ends it with the lowest score.** A tap beside the panel does nothing, so nobody leaves by accident. When the page goes away in the middle, as phones like to do, the song waits and the player starts over.
- **Eight tunes** of 16 seconds, and never the same one twice in a row.

Chance of a hit, by the average skill on stage:

| Skill | Wim | Shaky | Good | Great |
|---|---|---|---|---|
| 1 | no | 0% | 1% | 1% |
| 3 | no | 5% | 8% | 10% |
| 5 | no | 16% | 20% | 26% |
| 1 | yes | 0% | 1% | 2% |
| 3 | yes | 10% | 14% | 19% |
| 5 | yes | 28% | 35% | 43% |

Wim's quirk is *An extra try for songs*. With the rhyme book and the tape recorder at the top, the last row becomes 58%, 66% and 75%.

### What a lost star costs

Every star in the setlist is still 5% Sound. For the strongest band that is about 3 Sound, and the stars of the concert hall are 8 to 11 apart. So it takes about three lost stars to lose one at a venue. *Play a show* already shows the stars the band would get now, so nobody is surprised.

## On screen

- **Setlist:** the newest song is on top. The one at the bottom is next to go, with the dashed line of a free slot around it, unless there still is a free slot. A lost star turns white, so a tired 5 looks different from a fresh 4. A hit is gold.
- **Writing:** a box for the band, one for each extra take, one for Wim, and a meter with a mark for each score. The box at its end has the chance of one more star.
- **A new song:** a list of who had a try and the stars it got, *The band*, *Take two*, *Take three* and *Wim*, with the best one in gold. *You* has the score, the chance and whether the star came. Below it, which song goes on an album. Tries always show, so anything that adds one later gets its own row.
- **After a show:** the songs that lost a star.
- **The Book:** a third page, *Albums*, with the next one filling up. The Book tab appears with the first song on an album, long before there are goals or a collection in it. *Albums* is its only page then.

## The queue

**Why:** the weakest song used to go, and a new one that was weaker still was forgotten. Writing is much faster than playing, so hits were replaced by newer hits before they wore out, and every setlist ended up as nothing but hits.

**Measured** with the four robots that have a band, the middle of 7 runs each. *Late* is after everything is bought.

| | Weakest goes | Oldest goes |
|---|---|---|
| Late shows with nothing but fresh hits | 93 to 100% | 4 to 13% |
| Average song in a late setlist | 5.0 stars | 4.5 to 4.6 |
| Songs forgotten before everything is bought | 14 to 45% | none |
| Albums when everything is bought | 5 to 9 | 6 to 18 |
| Everything bought, plays constantly and helps | 9.4 h | 9.7 h |

- **Turning down a bad song** brought the setlists full of hits back, so nobody can.
- **Not writing** is the way around a queue. A constant player who waited for a hit to wear out wrote a third as many songs late in the game, for 4.7 stars instead of 4.5 and half the albums. If players do that, wear is the thing to change. A star every 2 shows was too much: short visits reached the concert hall after 50 hours instead of 38.
- **Names go faster,** because every song is kept. Constant players needed up to 99 before everything was bought, so there are 120 now.

## What the robots say

From before the songwriting upgrades and the queue.


The middle of 7 runs for the first and third player, 5 for the others. The first gets *Shaky* 1 time in 5, *Good* 9 in 20 and *Great* 7 in 20, like the last two. The one who never helps always gets *Shaky*. Hours played for the first two, hours on the clock for the last two.

| Player | Last useful song, before | After | Concert hall | Everything bought | Albums by then |
|---|---|---|---|---|---|
| Plays constantly, helps | 14th of 72 | 40th of 71 | 6.1 → 6.0 | 10.1 → 9.9 | 5 |
| Plays constantly, never helps | 22nd of 108 | 73rd of 108 | 8.3 → 8.5 | 15.2 → 15.3 | 7 |
| 10 minutes, then 3 every 45 | 12th of 56 | 60th of 60 | 36 → 38 | 61 → 64 | 7 |
| 10 minutes, then 8 three times a day | 12th of 40 | 42nd of 44 | 181 → 205 | 336 → 366 | 6 |

- **Constant players lose no time.** The two who visit briefly take 5 to 9% longer. Their times jump by whole visits and nights, so they vary from run to run.
- **The first album comes after 7 to 10 shows,** when 8 or 9 songs are written. It usually has 2 stars. The second takes 12 to 19 shows, the third 16 to 29.
- **All albums together** add 19 to 30% fame by the time everything is bought.
- **Setlists settle at 4.4 to 5 stars a song.** Constant players can hold five fresh hits near the end, which is why their last useful song comes earlier.
- Tried first: a star every 8 shows, with a sure star from the minigame. The constant player who helps finished everything without a single album. A star every 4 shows made more albums, but weaker setlists. With a hit in 1 of 4 songs, the best bands had to wait too long for one. Albums only took songs of 4 shows or more, and the first one came after 18 to 22 shows, because early songs are replaced much sooner.

## Watch out

- **City venues** ask for less Sound than first planned, because a setlist is rarely all hits. See [docs/tours](../tours/README.md#three-venues).
- **The jukebox guy** asks for a song with 4 stars. He only comes when the average skill on stage is 3 or more.

## In the code

- A song remembers its stars when new and its shows. `starsNow` is what is left, and everything about Sound asks that.
- `goes` lists every try there is, for the boxes and for the rolls. `songTries` rolls with `rnd`, like everything with luck. The screen shows every try. `jamShare` and `jamScore` rate the minigame, `SCORES` has the numbers, and `starChance` adds the rhyme book.
- Wear goes to the songs the band left with, which `show.songs` remembers, not to one written while they were away.
- `band.songs` is in the order the songs were written, so the first is the oldest. `nextOut` is the one that goes next.
- `band.kept` is every old song, in order. Albums, their names, covers and fame all follow from that list.
- Save version 16: songs people already had start as new. The band used to remember five songs, however short the setlist was. Those behind it, up to four, are the first on an album. Hits among them count for the goal.
- Save version 20: the setlist used to be saved best first. For those the most played song counts as the oldest, and of two with as many shows the one that was further down.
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

60 more came with the queue:

| | | |
|---|---|---|
| Wrong Key, Right Door | Cold Toast Serenade | Borrowed Tent |
| Nobody Saw the Swan | Seven Left Gloves | The Kettle Knows |
| Half Price Moon | Do Not Bend | Sit Down, Gerald |
| Rain Check, Again | Two Chairs, One Cushion | The Neighbors Voted |
| Cheese Before Midnight | Load-Bearing Tambourine | My Dentist Can Dance |
| A Very Long Receipt | The Pigeon Was First | Microwave Sunrise |
| Forty Minutes to Dave | No Ball Games | Batteries Not Included |
| The Other Umbrella | Wipe Your Feet | Slightly Used Heart |
| Press Nine for Love | The Sofa Wins | Keep Refrigerated |
| Banjo in the Bath | I Waved at a Stranger | Shake Well Before Use |
| Grandma Plays Bass | Not My Casserole | The Map Was Upside Down |
| Late Fee Lullaby | Who Fed the Drummer? | Wrong Birthday Cake |
| The Moth Got In | Mind the Accordion | Thursday Took My Hat |
| One More Biscuit | The Printer Is Crying | Assembly Required |
| Who Moved the Ladder? | Pickle Jar Promise | Squeaky Shopping Cart |
| Hello, Traffic Cone | Everything Is Damp | Do Not Feed the Tenor |
| Spare Key, Wrong Frog | Bring Your Own Spoon | The Clock Is Wrong |
| Asleep in Aisle Four | Twelve Unread Messages | The Goldfish Remembers |
| Hold My Triangle | Knock Twice, Then Leave | Emergency Karaoke |
| Caution: Wet Floor | Elbow Room | The Van Smells of Onions |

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
| Finish 5 albums | $1,000,000 | 60,000 |

*Finish an album* was between these two. Since v0.4.0 it comes much earlier and pays $2,000: see [Does the game teach itself?](../teaching/README.md)
