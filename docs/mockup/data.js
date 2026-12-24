// Sample content. In the real game this is the layer we add to when new stages arrive.
const FAME = [0, 40, 120, 260, 480, 800, 1250, 1900, 2800, 4000, 5600, 7600, 10000];
const DEPTS = [
  { id: 'strings', n: 'Strings', cost: 0, wall: '#ffb59c', wall2: '#ffa588', trim: '#d9553f', items: ['ukulele', 'acoustic', 'electric'] },
  { id: 'percussion', n: 'Percussion', cost: 3000, wall: '#ffe08a', wall2: '#ffd669', trim: '#d98a1e', items: ['tambourine', 'bongos', 'drums'] },
  { id: 'brass', n: 'Brass', cost: 15000, wall: '#a5d8ff', wall2: '#8fcbfb', trim: '#2a78c8', items: ['bugle', 'trumpet', 'tuba'] },
  { id: 'woodwind', n: 'Woodwind', cost: 60000, wall: '#b5e8b0', wall2: '#9fdc9c', trim: '#3a9455', items: ['recorder', 'clarinet', 'sax'] },
  { id: 'keys', n: 'Keys', cost: 200000, wall: '#ffc4dd', wall2: '#ffb0d0', trim: '#c94a86', items: ['melodica', 'accordion', 'grand'] },
  { id: 'electronic', n: 'Electronic', cost: 600000, wall: '#c9b8ff', wall2: '#b9a4fb', trim: '#6a46c8', items: ['drummachine', 'synth', 'theremin'] }
];
// name, buy, sell, batch, seconds in the mockup, unlock price, real delivery time, clues, item joke
const ITEMS = {
  ukulele: ['Ukulele', 10, 18, 10, 4, 0, '15 s', ['Something small and stringy for the beach. My parrot is the judge.', 'My hands are tiny, my budget is tinier, and I want to strum.'], 'Legally, it cannot sound sad.'],
  acoustic: ['Acoustic guitar', 40, 70, 12, 6, 250, '90 s', ['I know one song and I have six strings to play it on. Where is the campfire?'], 'Comes with one free campfire standoff.'],
  electric: ['Electric guitar', 130, 225, 12, 8, 700, '6 min', ['My neighbours are too happy. What has strings and plugs into a huge amp?'], 'Goes to eleven. Neighbours go to court.'],
  tambourine: ['Tambourine', 14, 26, 15, 4, 0, '30 s', ['I want to be in a band but I refuse to practise. Can I just shake something?'], 'Ninety percent jingle, ten percent attitude.'],
  bongos: ['Bongos', 70, 125, 15, 6, 1800, '3 min', ['I just bought a beret. What goes with a beret?'], 'Poetry sold separately.'],
  drums: ['Drum kit', 300, 520, 12, 9, 5000, '15 min', ["A gift for my sister's kids. We are in a feud. It needs cymbals."], 'Some assembly. Much regret.'],
  bugle: ['Bugle', 50, 92, 15, 5, 0, '60 s', ['I need my roommates awake at 5 am, army style.'], 'No valves, no excuses.'],
  trumpet: ['Trumpet', 220, 390, 15, 7, 9000, '8 min', ['I make dramatic entrances. Something shiny, three buttons, easy to carry.'], 'Three buttons, infinite confidence.'],
  tuba: ['Tuba', 900, 1560, 12, 10, 25000, '40 min', ['I have huge lungs and a very strong back.'], 'Technically a vehicle in two states.'],
  recorder: ['Recorder', 35, 64, 20, 5, 0, '60 s', ['I teach thirty children. I need thirty. Pray for me.'], 'Hot Cross Buns is factory-installed.'],
  clarinet: ['Clarinet', 480, 850, 12, 8, 30000, '20 min', ['Elegant, black and a bit squeaky. Like my cat.'], 'Squeaks are a feature.'],
  sax: ['Saxophone', 1400, 2450, 12, 10, 70000, '1 h', ['I stand under streetlights a lot. I need something curvy and jazzy.'], 'Fog not included.'],
  melodica: ['Melodica', 120, 215, 15, 5, 0, '2 min', ['I want a piano, but I also want to blow into it.'], 'A piano that needed a hug.'],
  accordion: ['Accordion', 1600, 2800, 10, 8, 90000, '1 h', ['I want an instrument I can squeeze. It has been a long week.'], 'Folds up. Your social life may too.'],
  grand: ['Grand piano', 9000, 15800, 6, 12, 250000, '4 h', ['Your biggest, heaviest thing. I live on the ninth floor. There is no lift.'], 'Delivery is your problem now.'],
  drummachine: ['Drum machine', 600, 1060, 12, 6, 0, '10 min', ['I need a drummer who never eats my leftovers.'], 'Always on time. Suspicious.'],
  synth: ['Synthesizer', 3200, 5600, 10, 9, 180000, '1.5 h', ['I want keys that sound like a spaceship with feelings.'], '512 presets. You will use two.'],
  theremin: ['Theremin', 7000, 12400, 6, 11, 400000, '3 h', ['I want to play music without touching anything. Germs.'], 'Wave at it. It gets upset.']
};
const JOKES = { cat: 'The shop cat', sandwich: 'Your lunch' };
const GOODS = ['"It is perfect. I have told no one why I need it."', '"Yes! My enemies will weep."', '"I feel seen. And soon, heard."', '"Take my money before I practise."'];
const BADS = ['"Were you even listening? I will ask the internet."', '"No. But I admire the confidence."', '"That is not it. My parrot is disappointed."'];
const JOKEBAD = { cat: '"The cat has declined your offer."', sandwich: '"I ate it. It was fine. I still want the instrument."' };

const GENRES = [
  ['Swamp Rave', ['tuba', 'synth', 'banjo'], 'Wet boots, hot lasers.'],
  ['Elevator Disco', ['synth', 'sax'], 'Smooth. Going up.'],
  ['Polka Metal', ['accordion', 'electric'], 'Oom-pah of doom.'],
  ['Space Mariachi', ['trumpet', 'synth'], 'In orbit, nobody hears the encore.'],
  ['Garage Racket', ['electric', 'drums'], 'Police-adjacent.'],
  ['Coconut Folk', ['ukulele', 'bongos'], 'Sand in every verse.']
];
const MEMBERS = {
  dot: { n: 'Dot', o: { s: SK[2], h: HR[6], k: 1, t: TP[2], l: LG[0] }, inst: 'ukulele', skill: 2, charm: 4, trait: 'Always late. The entrance is incredible.' },
  moe: { n: 'Moe', o: { s: SK[0], h: HR[1], k: 4, t: TP[3], l: LG[1] }, inst: 'bongos', skill: 3, charm: 2, trait: 'Refuses to look at the audience. They love it.' },
  gus: { n: 'Gus', o: { s: SK[3], h: HR[0], k: 2, t: TP[1], l: LG[2] }, inst: 'tuba', skill: 4, charm: 3, trait: 'Names every tuba. This one is Karen.' },
  vee: { n: 'Vee', o: { s: SK[1], h: HR[5], k: 3, t: TP[4], l: LG[0] }, inst: 'synth', skill: 5, charm: 2, trait: 'May be a robot. Nobody has asked.' },
  pip: { n: 'Pip', o: { s: SK[4], h: HR[2], k: 6, t: TP[5], l: LG[3] }, inst: 'sax', skill: 3, charm: 5, trait: 'Winks mid-solo. Has walked off a stage.' }
};
const RECRUITS = [
  { n: 'Bex', o: { s: SK[1], h: HR[3], k: 2, t: TP[0], l: LG[0] }, inst: 'electric', skill: 4, charm: 3, trait: 'Only solos. Even in conversation.' },
  { n: 'Olaf', o: { s: SK[0], h: HR[4], k: 4, t: TP[6], l: LG[2] }, inst: 'accordion', skill: 5, charm: 2, trait: 'Trained by nuns. Feared by nuns.' },
  { n: 'Juno', o: { s: SK[3], h: HR[7], k: 0, t: TP[7], l: LG[1] }, inst: 'trumpet', skill: 2, charm: 5, trait: 'Announces own arrival. With the trumpet.' }
];
const VENUES = [
  { n: 'Shop floor', lv: 5, cost: 0, dur: '5 min', cash: 40, fame: 15, diff: 6, bg: 0 },
  { n: 'Coffee shop', lv: 5, cost: 100, dur: '10 min', cash: 180, fame: 35, diff: 9, bg: 1 },
  { n: 'Backyard party', lv: 6, cost: 400, dur: '20 min', cash: 600, fame: 80, diff: 13, bg: 2 },
  { n: 'The Sticky Floor (bar)', lv: 7, cost: 1500, dur: '45 min', cash: 2400, fame: 160, diff: 22, bg: 3 },
  { n: 'School gym', lv: 8, cost: 4000, dur: '2 h', cash: 6500, fame: 300, diff: 34, bg: 4 },
  { n: 'Grand Theater', lv: 11, cost: 20000, dur: '4 h', cash: 38000, fame: 700, diff: 50, bg: 5 }
];
const REVIEWS = [
  [2, '"I have heard worse. I live near a goose farm."'], [3, '"They played songs. I clapped. We all did our jobs."'],
  [4, '"My coffee went cold and I did not care."'], [5, '"I have quit my job to follow them. Please send food."']
];
const SONGS = ['Parking Ticket Ballad', 'Moist Handshake', 'My Cat Has a Lawyer', 'Two Left Sandals', 'Ode to a Broken Lift', 'Kevin (Give It Back)', 'Soup Weather', 'I Tuned It Yesterday'];
const BANDS = ['The Loose Strings', 'Dad and the Discounts', 'Final Clearance', 'The Refund Policy', 'Ask for a Manager', 'Slightly Flat'];
// mins = real length, secs = length in the mockup
const TOURS = [
  { n: 'Puddle County', len: '30 min', mins: 30, secs: 30, lv: 9, cost: 2000, cash: 14500, fame: 290, cards: [['Lower Puddle', 'Hotel lost our booking. Slept in a barn. A goat joined for the encore.'], ['Big Toast', 'Saw the world\'s largest toaster. Wrote a chorus about it.'], ['Port Regret', 'Won a play-off against The Tax Returns. Their kazoo was not legal.']] },
  { n: 'The Soggy Coast', len: '2 h', mins: 120, secs: 45, lv: 10, cost: 9000, cash: 52000, fame: 700, cards: [['Dampford', 'It rained indoors.'], ['Gull Bay', 'A gull has the setlist now.'], ['Moist Point', 'They asked for one more song. We only had one more song.']] },
  { n: 'The Long Way Round', len: '8 h', mins: 480, secs: 60, lv: 12, cost: 30000, cash: 210000, fame: 1600, cards: [['Nowhere', 'Nobody came. Great acoustics.'], ['Somewhere', 'Somebody came!'], ['Elsewhere', 'They were expecting a different band. We did not correct them.']] }
];
const PHASES = [
  { id: 'opening-day', tab: 'Opening day', title: 'Opening day', when: 'First few minutes', sky: ['#5cc4f5', '#7dd3f8', '#a2e2fa', '#c8f0fb', '#e6f9f2'], page: '#2f9fd8',
    text: 'One room, five ukuleles and a cat. The player learns the whole loop by doing it once: help, order, shelve, sell.',
    tryit: ['Tap the customer with a speech bubble', 'Tap the shop floor to order stock', 'Tap the crate when it lands'],
    cash: 100, fame: 0, floors: [[5, null, null]], tabs: ['shop'],
    goals: [['Help your first customer', 'help', 1, 80, 5], ['Order more stock', 'order', 1, 60, 5], ['Unpack a delivery', 'shelve', 1, 150, 10], ['Unlock the acoustic guitar', 'unlock', 1, 100, 20], ['Help 3 more customers', 'help', 3, 150, 20]], next: 'growing-shop' },
  { id: 'growing-shop', tab: 'Growing', title: 'The shop grows', when: 'About 30 minutes in', sky: ['#4aa8ec', '#74c0ee', '#a6d8ea', '#d8ecd8', '#ffeebc'], page: '#2a82c4',
    text: 'More floors mean more to juggle. Asks get more varied, and helpful visitors start dropping in.',
    tryit: ['Build the Percussion floor on the roof', 'Help someone tune a guitar', 'Watch for the visitor with a star'],
    cash: 3240, fame: 392, floors: [[8, 5, 2]], tabs: ['shop'], away: ['1 h 40 min', 31, 1120],
    goals: [['Build the Percussion floor', 'build', 1, 400, 15], ['Tune a guitar for a customer', 'tune', 1, 150, 15], ['Unpack 2 deliveries', 'shelve', 2, 300, 20], ['Help 3 customers', 'help', 3, 300, 45]], next: 'the-band' },
  { id: 'the-band', tab: 'The band', title: 'The band moves in', when: 'About 45 minutes in', sky: ['#5a4fb0', '#8a62b8', '#c878a8', '#f59a8a', '#ffc98a'], page: '#5a4aa6',
    text: 'Someone is making noise in the basement. The Band tab appears only now, so the game never shows more than the player needs.',
    tryit: ['Tap the basement to find the noise', 'Write a song by tapping notes', 'Play the coffee shop and tap to cheer'],
    cash: 6400, fame: 520, floors: [[8, 6, 4], [10, 7, null]], tabs: ['shop'], basement: 'noise', songs: [],
    goals: [['Find out what that noise is', 'meet', 1, 200, 10], ['Write your first song', 'song', 1, 300, 20], ['Play a show', 'show', 1, 500, 30], ['Swap in an instrument from the shop', 'swap', 1, 500, 30]], next: 'on-tour' },
  { id: 'on-tour', tab: 'On tour', title: 'Shop and band, together', when: 'A few weeks in', sky: ['#1b1a4b', '#272463', '#3a3080', '#573f98', '#7f56a8'], page: '#252058',
    text: 'Send the band off for half an hour and get on with the shop. They write postcards, and come home with cash and fans.',
    tryit: ['Find a treasure: Book, then Flea market', 'Give it to the band and discover a genre', 'Send the band on tour, then keep running the shop', 'Tap the bus when it comes home'],
    cash: 84200, fame: 3120, floors: [[9, 7, 5], [12, 8, 6], [11, 9, 4], [14, 7, 5], [9, 5, 2], [8, 4, 3]], tabs: ['shop', 'band', 'book'], basement: 'open', band: ['dot', 'gus', 'vee', 'pip'],
    songs: [['Parking Ticket Ballad', 4], ['Soup Weather', 3], ['My Cat Has a Lawyer', 5]],
    goals: [['Find a treasure at the flea market', 'dig', 1, 4000, 60], ['Give an instrument to the band', 'swap', 1, 5000, 80], ['Send the band on tour', 'send', 1, 2000, 40], ['Help 2 customers while they are away', 'help', 2, 2000, 20], ['Welcome the band home', 'tour', 1, 10000, 150], ['Audition a new member', 'audition', 1, 5000, 80]], next: null }
];
const TREASURE = { k: 'banjo', n: 'Haunted Banjo', tag: 'Rare', story: 'Plays itself at 3 am. Mostly wedding songs.', worth: 14500 };
