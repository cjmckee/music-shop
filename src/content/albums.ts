// Albums: where old songs are kept. Everything about one follows from the five songs on it and its place in the row.

/** Shows a song has to be played at before it can go on one. Without any, writing alone would fill them. */
export const ALBUM_SHOWS = 1;
/** Songs on an album, and what each of its stars adds to the fame of every show. */
export const ALBUM_SONGS = 5, ALBUM_FAME = .01;

/** In this order: the name, and the picture and colors of its cover. After the last one come the leftovers, with the same covers again. */
export const ALBUMS: { name: string; art: string; cover: string }[] = [
  { name: 'Songs from the Garage', art: 'ukulele', cover: 'repeating-linear-gradient(45deg,#4fd8c0 0 9px,#38b8a4 9px 18px)' },
  { name: 'Please Stop Clapping on One', art: 'tambourine', cover: 'radial-gradient(#ffe08a 0 30%,#ff8a3c 31% 55%,#d63d3f 56%)' },
  { name: 'Recorded Near a Fridge', art: 'electric', cover: 'linear-gradient(#d0ebff 0 34%,#a5d8ff 34% 38%,#d0ebff 38%)' },
  { name: 'The Difficult Third One', art: 'trombone', cover: 'repeating-linear-gradient(90deg,#a06bf0 0 8px,#7a3fd0 8px 16px)' },
  { name: 'Now with Tuba', art: 'tuba', cover: 'radial-gradient(#fff 0 40%,#ff8fb8 41%)' },
  { name: 'Live, Mostly', art: 'drums', cover: 'linear-gradient(135deg,#3d3160 50%,#ff6a5a 50%)' },
  { name: 'Unplugged by Accident', art: 'synth', cover: 'repeating-linear-gradient(#ffc53d 0 10px,#e08a1e 10px 20px)' },
  { name: 'The Beige Album', art: 'recorder', cover: '#e6d3b3' },
  { name: 'Greatest Hit, Singular', art: 'grand', cover: 'repeating-conic-gradient(#ffc53d 0 15deg,#fff0a8 15deg 30deg)' },
  { name: 'Two Good Ones and Some Others', art: 'bongos', cover: 'linear-gradient(90deg,#58b75a 40%,#a9e2ab 40%)' },
  { name: 'Banned from the Library', art: 'bagpipes', cover: 'repeating-linear-gradient(-45deg,#d63d3f 0 12px,#fff 12px 24px)' },
  { name: 'We Found the Bridge', art: 'banjo', cover: 'linear-gradient(#7dd3f8 60%,#3a9455 60%)' },
];
export const LEFTOVERS = (n: number) => `Leftovers, Volume ${n}`;

/** What somebody says about an album with 1 to 5 stars. */
export const ALBUM_LINES = ['It is round. That is a start.', 'It makes an excellent coaster.', 'Side B is better. There is no side B.', 'My aunt bought two. She has one ear.', 'I play it to my plants. They have applied for a visa.'];
