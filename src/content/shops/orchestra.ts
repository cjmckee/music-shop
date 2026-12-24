import type { Shop } from '../shops.ts';

export const orchestra: Shop = {
  department: {
    id: 'orchestra', name: 'Orchestra', cost: 2500000, upgradeBase: 160000,
    colors: { wall: '#e2d0f7', stripe: '#d5bef0', trim: '#b3223f' },
    products: [
      {
        id: 'violin', name: 'Violin', buy: 2050, sell: 3700, batch: 15, delivery: 210, interval: 20, unlock: 0, gradeCost: 44000,
        blurb: 'Goes under the chin. Any chin.',
        clues: [
          'Something small to tuck under my chin. My chin gets lonely.',
          'I want to stand by a restaurant table and make the soup cry. Small, with a bow.',
          'I have a bow and a very strong chin. What goes in between?',
          'The smallest thing in the orchestra that comes with a bow. I live in a cupboard.',
        ],
      },
      {
        id: 'cello', name: 'Cello', buy: 9400, sell: 16400, batch: 12, delivery: 1200, interval: 65, unlock: 1400000, gradeCost: 200000,
        blurb: 'Needs its own seat on the plane.',
        clues: [
          'Like a violin, but I want to sit down and hold it with my knees.',
          'It has a bow, and a spike at the bottom. I have already said sorry to my floor.',
          'Too big for my chin, too small to live in. I will bring a bow and a chair.',
          'I want to sit and hug something wooden while I saw at it with a bow.',
        ],
      },
      {
        id: 'harp', name: 'Concert harp', buy: 35500, sell: 62000, batch: 10, delivery: 1800, interval: 195, unlock: 3600000, gradeCost: 740000,
        blurb: 'Measure your door. Then measure it again.',
        clues: [
          'I am training to be an angel. I have the cloud. What do I pluck?',
          'Forty-seven strings, please. I am not good at choosing.',
          'I want the swooshy sound from films, when someone starts to dream. Taller than me, please.',
          'Something golden and enormous to stroke with all my fingers. It must not fit in the lift.',
        ],
      },
    ],
  },
  repair: {
    title: 'A string snapped', job: 'restring',
    cases: [
      { only: 'violin', ask: 'It went ping in the middle of a wedding. The bride ducked.', good: 'All four strings! The bride can get up now.' },
      { only: 'cello', ask: 'A string flew off and hit the conductor. He took it personally.', good: 'A new string! The conductor has moved back two rows.' },
      { only: 'harp', ask: 'Forty-seven strings, and my favorite went twang.', good: 'Forty-seven again. This one can be my favorite.' },
      { ask: 'I played one very long note. It was too long for the string.', good: 'What a lovely string. Short notes from now on.' },
      { ask: 'My cat found out what strings are for.', good: 'Good as new. The cat is looking at it already.' },
    ],
    bad: ['It is a bit diagonal. So is my playing.', 'Two strings on one pin. They look cosy.'],
  },
  members: [
  { id: 'florian', name: 'Florian', plays: 'violin', skill: 4, max: 5, charm: 2, level: 19, line: 'Passes a hat round after every note. It is your hat.', quirk: { cash: .3 }, quirkText: '+30% cash', look: { skin: '#ffd3ae', hair: '#8a4b2a', style: 3, top: '#b3223f', legs: '#2f2a45' } },
  { id: 'barnaby', name: 'Barnaby', plays: 'cello', skill: 1, max: 5, charm: 4, level: 19, line: 'Hugs the cello for an hour. Then the concert is over.', quirk: { fan: 'orchestra' }, quirkText: '+1 Sound per orchestra player', look: { skin: '#6b3f2a', hair: '#d8d4e8', style: 4, top: '#2f8f83', legs: '#5b3a4a' } },
  { id: 'seraphina', name: 'Seraphina', plays: 'harp', skill: 4, max: 5, charm: 5, level: 19, line: 'Carried the harp up nine floors. Wrong building.', quirk: { fame: .25 }, quirkText: '+25% fame', look: { skin: '#c98253', hair: '#f4f1ff', style: 1, top: '#7a3fd0', legs: '#4a4468' } },
  ],
  goals: [
  { text: 'Open the Orchestra shop', hint: 'Swipe left to the last lot on the street.', test: { kind: 'department', id: 'orchestra' }, cash: 500000, fame: 6000 },
  { text: 'Repair something in 8 shops', hint: 'Look for customers holding something broken.', test: { kind: 'repairs', n: 8 }, cash: 600000, fame: 7000 },
  { text: 'Start selling cellos', hint: 'Tap a shelf in Orchestra, then unlock the cello.', test: { kind: 'product', id: 'cello' }, cash: 800000, fame: 8000 },
  { text: 'Start selling concert harps', hint: 'Tap a shelf in Orchestra, then unlock the concert harp.', test: { kind: 'product', id: 'harp' }, cash: 1200000, fame: 10000 },
  { text: 'Raise the concert harp to Custom', hint: 'Tap a shelf in Orchestra, open Upgrades, then look under Quality.', test: { kind: 'quality', id: 'harp', grade: 3 }, cash: 2000000, fame: 15000 },
  ],
};
