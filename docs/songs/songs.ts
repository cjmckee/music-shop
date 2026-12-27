// Every rule and text of the proposal for songs. Not in the game yet: README.md says where each one would go.

/** Chance in percent of 1 to 5 stars for one try, by the average skill on stage from 1 to 5. In between it is a mix of the two. */
export const ODDS = [[55, 33, 10, 2, 0], [38, 37, 19, 5, 1], [24, 36, 27, 10, 3], [14, 30, 34, 16, 6], [8, 24, 37, 22, 9]];
/** A song loses a star every this many shows, and this many at most. One that was played as often goes on an album when it is replaced. */
export const WEAR_SHOWS = 6, MAX_WEAR = 2;
/** Songs on an album, and what each star of the album adds to the fame of every show. */
export const ALBUM_SONGS = 5, ALBUM_FAME = .01;

/** After the 17 there are now. When all have been used they come back as "Part 2", then "Part 3". */
export const NEW_SONGS = [
  'The Plumber Never Called', 'Slow Dance with a Trolley', 'Nine Percent Rain', 'Left on the Roof Rack', 'Who Ate the Setlist?', 'Goodnight, Photocopier', 'Allergic to June', 'One Glove',
  'Terms and Conditions', 'The Duck Knows', 'Middle Seat', 'Lukewarm', 'My Other Van Is Also Broken', 'Password Must Contain a Number', 'Please Hold', 'Beige Alert',
  'A Bee in the Tuba', 'Sorry About the Fence', 'Half a Sandwich', 'Waltz for a Lost Remote', 'Best Before Tuesday', 'Unexpected Item', 'Gary Has the Keys', 'Third Floor, No Lift',
  'Laminated', 'You Again', 'The Neighbors Clapped (Sarcastically)', 'Crumbs', 'Drive Slowly, There Is Cake', 'Mostly Harmony', 'Everyone Forgot the Bridge', 'Ballad of the Spare Chair',
  'It Was Like That When I Got Here', 'Mild Panic', 'No Socks, No Service', 'The Goose Is Back', 'Four Chords and a Parking Fine', 'Dad Found the Drums', 'Umbrella for One', 'Tuesday Again',
  'Out of Office', 'Small Boat, Big Piano', 'The Cat Counted Us In', 'Ask Me After Soup',
];
/** In this order. After the last one: "Leftovers, Volume 1", 2, 3 and so on. */
export const ALBUMS = [
  'Songs from the Garage', 'Please Stop Clapping on One', 'Recorded Near a Fridge', 'The Difficult Third One', 'Now with Tuba', 'Live, Mostly', 'Unplugged by Accident', 'The Beige Album',
  'Greatest Hits and Also Kevin', 'Two Good Ones and Some Others', 'Banned from the Library', 'We Found the Bridge',
];
/** What somebody says about a finished album, by its stars. */
export const ALBUM_LINES = ['It is round. That is a start.', 'It makes an excellent coaster.', 'Side B is better. There is no side B.', 'My aunt bought two. She has one ear.', 'I play it to my plants. They have applied for a visa.'];
/** Added at the end of the band's goals. */
export const GOALS = [
  { text: 'Write a hit', hint: 'Tap Write a song. A hit has 5 stars.', cash: 150000, fame: 10000 },
  { text: 'Finish an album', hint: 'Old songs go on an album when a new one takes their place.', cash: 150000, fame: 10000 },
  { text: 'Finish 5 albums', hint: 'Old songs go on an album when a new one takes their place.', cash: 1000000, fame: 60000 },
];
