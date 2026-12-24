import type { Shop } from '../shops.ts';

export const woodwind: Shop = {
  department: {
    id: 'woodwind', name: 'Woodwind', cost: 90000, upgradeBase: 6000,
    colors: { wall: '#b5e8b0', stripe: '#9fdc9c', trim: '#3a9455' },
    products: [
      {
        id: 'recorder', name: 'Recorder', buy: 110, sell: 200, batch: 15, delivery: 90, interval: 15, unlock: 0, gradeCost: 2400,
        blurb: 'Hot Cross Buns is factory-installed.',
        clues: [
          'I teach thirty children. They will all play it at once. Pray for me.',
          'I want the first thing anyone ever learns, and the last thing anyone wants to hear.',
          'A plain tube with holes. No metal, no buttons, no dignity.',
          'I have one song in me and it is Hot Cross Buns.',
        ],
      },
      {
        id: 'clarinet', name: 'Clarinet', buy: 480, sell: 850, batch: 12, delivery: 720, interval: 45, unlock: 50000, gradeCost: 10000,
        blurb: 'Squeaks are a feature.',
        clues: [
          'Something long, black and elegant that squeaks. Like my cat.',
          'I need a straight black stick with silver bits. I own a cape.',
          'I want to charm a snake, but in an orchestra.',
          'Black, thin and very serious. I would also like the instrument to match me.',
        ],
      },
      {
        id: 'sax', name: 'Saxophone', buy: 1900, sell: 3300, batch: 10, delivery: 1200, interval: 135, unlock: 130000, gradeCost: 36000,
        blurb: 'Fog not included.',
        clues: [
          'I stand under streetlights a lot. I need something curvy and jazzy.',
          'I want to walk out of the fog and be smooth at people.',
          'It is golden, it is bent, and it winks at you. You know the one.',
          'I am a detective. It is always raining. What do I play by the window?',
        ],
      },
    ],
  },
  repair: {
    title: 'It squeaks', job: 'squeak',
    cases: [
      { only: 'recorder', ask: 'My daughter plays it at breakfast. Stop the squeak, or stop breakfast.', good: 'No squeak! Now it is just very loud.' },
      { only: 'clarinet', ask: 'Every mouse in the building comes when I play.', good: 'No more mice. One stayed for the music.' },
      { only: 'sax', ask: 'I was being so smooth. Then it went eek.', good: 'Smooth again. Did you see me wink?' },
      { ask: 'It leaks. When I play, my hat blows off.', good: 'The hat stays on! I look terrible in this hat.' },
      { ask: 'It whistles back at me. I think it is flirting.', good: 'Quiet at last. I miss it already.' },
    ],
    bad: ['That was a good hole. It is a bit offended.', 'It squeaks in tune now. I will take it.'],
  },
  members: [
  { id: 'pip', name: 'Pip', plays: 'sax', skill: 3, max: 5, charm: 5, level: 11, line: 'Winks mid-solo. Has walked off a stage.', quirk: { fame: .15 }, quirkText: '+15% fame', look: { skin: '#6b3f2a', hair: '#f2b33d', style: 6, top: '#ff8fb8', legs: '#7a5a3a' } },
  { id: 'opal', name: 'Opal', plays: 'clarinet', skill: 4, max: 5, charm: 2, level: 11, line: 'Taught by a snake. The snake was stricter.', quirk: { coach: 2 }, quirkText: 'Everyone learns x2', look: { skin: '#ffd3ae', hair: '#3b2a3f', style: 1, top: '#4a4468', legs: '#3f4a80' } },
  { id: 'wim', name: 'Wim', plays: 'recorder', skill: 1, max: 5, charm: 4, level: 11, line: 'Only plays Hot Cross Buns. It is devastating.', quirk: { fan: 'strings' }, quirkText: '+1 Sound per string player', look: { skin: '#f0b083', hair: '#f2b33d', style: 0, top: '#38c7c0', legs: '#5b3a4a' } },
  ],
  goals: [
  { text: 'Help 100 customers', hint: 'Tap a customer with a speech bubble, then pick what they are describing.', test: { kind: 'count', stat: 'helped', n: 100 }, cash: 10000, fame: 200 },
  { text: 'Buy 45 upgrades', hint: 'Tap a shelf, then open Upgrades.', test: { kind: 'upgrades', n: 45 }, cash: 15000, fame: 250 },
  { text: 'Open the Woodwind shop', hint: 'Swipe left to the empty lot next door.', test: { kind: 'department', id: 'woodwind' }, cash: 15000, fame: 300 },
  { text: 'Repair something in 4 shops', hint: 'Look for customers holding something broken.', test: { kind: 'repairs', n: 4 }, cash: 15000, fame: 300 },
  { text: 'Start selling clarinets', hint: 'Tap a shelf in Woodwind, then unlock the clarinet.', test: { kind: 'product', id: 'clarinet' }, cash: 20000, fame: 400 },
  { text: 'Start selling saxophones', hint: 'Tap a shelf in Woodwind, then unlock the saxophone.', test: { kind: 'product', id: 'sax' }, cash: 30000, fame: 500 },
  { text: 'Raise 12 instruments to Custom', hint: 'Tap a shelf, open Upgrades, then look under Quality.', test: { kind: 'grade', grade: 3, n: 12 }, cash: 50000, fame: 800 },
  ],
};
