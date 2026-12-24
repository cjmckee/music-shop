import type { Shop } from '../shops.ts';

export const folk: Shop = {
  department: {
    id: 'folk', name: 'Folk', cost: 1100000, upgradeBase: 70000,
    colors: { wall: '#ecd3a8', stripe: '#e2c491', trim: '#a8323e' },
    products: [
      {
        id: 'harmonica', name: 'Harmonica', buy: 950, sell: 1730, batch: 15, delivery: 180, interval: 18, unlock: 0, gradeCost: 21000,
        blurb: 'Small enough to lose. Loud enough to find.',
        clues: [
          'I need something that sounds like a lonely train and fits in my jeans.',
          'I breathe in, it plays. I breathe out, it plays. And it lives in my pocket.',
          'I am a cowboy. The horse said no. What do I keep in my shirt pocket?',
          'I am going to prison for a very small crime. I need something very small for the blues.',
        ],
      },
      {
        id: 'banjo', name: 'Banjo', buy: 4600, sell: 8050, batch: 12, delivery: 1080, interval: 60, unlock: 600000, gradeCost: 97000,
        blurb: 'Comes pre-twanged.',
        clues: [
          'I have a porch, a rocking chair and a piece of straw. What goes twang?',
          'I cannot choose between a drum and a guitar. Is there a round one with a neck?',
          'Five strings, one round belly, and the whole barn has to dance.',
          'I bought dungarees. Now I need to pluck something much too fast.',
        ],
      },
      {
        id: 'bagpipes', name: 'Bagpipes', buy: 17500, sell: 30500, batch: 10, delivery: 1680, interval: 180, unlock: 1600000, gradeCost: 360000,
        blurb: 'There is no quiet setting. We checked.',
        clues: [
          'I own a kilt and a windy hill. What do I play up there?',
          'I want to hold a bag under my arm and have the whole valley know about it.',
          'It looks like an octopus in a blanket. It sounds like a goose with a dream.',
          'My castle is too peaceful. I want tartan, and I want the guests to leave.',
        ],
      },
    ],
  },
  repair: {
    title: 'It has been to a festival', job: 'rub',
    cases: [
      { stuck: 'wristband', ask: 'I lost my festival wristband. They will not let me leave without it.', good: 'My wristband! I can finally go home.' },
      { stuck: 'peg', ask: 'My tent flew away on Friday. I blame one missing peg.', good: 'The peg! Now I only need the tent.' },
      { stuck: 'sausage', ask: 'I put my sausage down to clap. That was Saturday.', good: 'My sausage! Saturday was a good day.' },
      { only: 'harmonica', ask: 'It was in my back pocket. I went down the hill on my back pocket.', good: 'So shiny! I can see my teeth in it. Oh no.' },
      { only: 'banjo', ask: 'The field flooded. This was our paddle.', good: 'It is a banjo again! It was a very good paddle.' },
      { only: 'bagpipes', ask: 'It was the driest pillow in the field. At first.', good: 'So clean, I could sleep on it. I will.' },
    ],
    bad: ['A bald spot! My uncle has one too. They will get along.', 'You rubbed a note off. I never liked that one.'],
  },
  members: [
  { id: 'hettie', name: 'Hettie', plays: 'harmonica', skill: 1, max: 5, charm: 3, level: 17, line: 'Falls asleep with it in. Snores in tune.', quirk: { learn: 3 }, quirkText: 'Learns x3', look: { skin: '#f0b083', hair: '#f2b33d', style: 1, top: '#a06bf0', legs: '#7a5a3a' } },
  { id: 'clem', name: 'Clem', plays: 'banjo', skill: 4, max: 5, charm: 2, level: 17, line: 'Plays faster than anyone asked for.', quirk: { cash: .25 }, quirkText: '+25% cash', look: { skin: '#6b3f2a', hair: '#d8d4e8', style: 5, top: '#ff6a5a', legs: '#3f4a80' } },
  { id: 'fergus', name: 'Fergus', plays: 'bagpipes', skill: 3, max: 5, charm: 5, level: 17, line: 'Was told to practice outside. Outside complained.', quirk: { fan: 'woodwind' }, quirkText: '+1 Sound per woodwind player', look: { skin: '#ffd3ae', hair: '#e2603b', style: 4, top: '#3a9455', legs: '#a8323e' } },
  ],
  goals: [
  { text: 'Open the Folk shop', hint: 'Swipe left to the empty lot next door.', test: { kind: 'department', id: 'folk' }, cash: 200000, fame: 3000 },
  { text: 'Repair something in 7 shops', hint: 'Look for customers holding something broken.', test: { kind: 'repairs', n: 7 }, cash: 200000, fame: 3000 },
  { text: 'Start selling banjos', hint: 'Tap a shelf in Folk, then unlock the banjo.', test: { kind: 'product', id: 'banjo' }, cash: 300000, fame: 4000 },
  { text: 'Start selling bagpipes', hint: 'Tap a shelf in Folk, then unlock the bagpipes.', test: { kind: 'product', id: 'bagpipes' }, cash: 400000, fame: 5000 },
  { text: 'Raise the harmonica to Custom', hint: 'Tap a shelf in Folk, open Upgrades, then look under Quality.', test: { kind: 'quality', id: 'harmonica', grade: 3 }, cash: 500000, fame: 6000 },
  ],
};
