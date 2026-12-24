import type { Shop } from '../shops.ts';

export const electronic: Shop = {
  department: {
    id: 'electronic', name: 'Electronic', cost: 500000, upgradeBase: 32000,
    colors: { wall: '#cfc0ff', stripe: '#bfacfa', trim: '#6238c4' },
    products: [
      {
        id: 'drummachine', name: 'Drum machine', buy: 480, sell: 865, batch: 15, delivery: 150, interval: 17, unlock: 0, gradeCost: 10500,
        blurb: 'Never late. Never eats your crisps.',
        clues: [
          'My drummer is always late. I want a box that can do his job.',
          'I want a beat, but no sticks, no sweat and no arms. Just buttons.',
          'Boom, tss, boom, tss, until Sunday. I would like to press one button and lie down.',
          'What keeps perfect time, sits on a table and never asks for a lift home?',
        ],
      },
      {
        id: 'synth', name: 'Synthesizer', buy: 2200, sell: 3850, batch: 12, delivery: 960, interval: 55, unlock: 280000, gradeCost: 46000,
        blurb: 'Eight hundred sounds. You will use one.',
        clues: [
          'I want to sound like 1985. I already have the shoulder pads.',
          'It needs a keyboard, forty knobs and a plug. I am building a spaceship.',
          'I want to play laser noises on black and white keys. Pew, but in C.',
          'One key should sound like a choir of robots. The next one, like soup.',
        ],
      },
      {
        id: 'decks', name: 'DJ decks', buy: 8500, sell: 14800, batch: 10, delivery: 1500, interval: 165, unlock: 730000, gradeCost: 165000,
        blurb: 'One hand on the record, one in the air.',
        clues: [
          'I want to play records by other people and point at the ceiling.',
          'I like to scratch things that spin. The cat has asked me to stop.',
          'I own two records and I want to hear both at once.',
          'My stage name is DJ Soft Cheese. I have the sunglasses. What else do I need?',
        ],
      },
    ],
  },
  repair: {
    title: 'It hums', job: 'turn',
    cases: [
      { only: 'drummachine', ask: 'It hums between the beats. It wants to be a singer.', good: 'Just beats! It can sing on its day off.' },
      { only: 'synth', ask: 'It hums when nobody is touching it. I have moved out.', good: 'Not a peep! I can move back in.' },
      { only: 'decks', ask: 'They hum so loudly that some bees moved in.', good: 'Quiet! The bees have packed their little bags.' },
      { ask: 'It hums all night. It does not even know the words.', good: 'Silence! I never liked that song anyway.' },
      { ask: 'It hums so low that my teeth join in.', good: 'My teeth have stopped. Now they are just teeth.' },
    ],
    bad: ['It went pop, and now it smells of toast. I like toast.', 'Well, it did stop humming.'],
  },
  members: [
  { id: 'vee', name: 'Vee', plays: 'synth', skill: 4, max: 5, charm: 1, level: 15, line: 'May be a robot. Nobody has asked.', quirk: { fan: 'electronic' }, quirkText: '+1 Sound per electronic player', look: { skin: '#c3cfe0', hair: '#3aa7f0', style: 3, top: '#f4f1ff', legs: '#4a4468' } },
  { id: 'tick', name: 'Tick', plays: 'drummachine', skill: 1, max: 5, charm: 4, level: 15, line: 'Pressed play in March. Has not stopped it since.', quirk: { rush: 2 }, quirkText: 'Sales rush lasts x2', look: { skin: '#c98253', hair: '#f2b33d', style: 5, top: '#ff8fb8', legs: '#3f4a80' } },
  { id: 'mags', name: 'Mags', plays: 'decks', skill: 3, max: 5, charm: 5, level: 15, line: 'In bed by nine. In the morning.', quirk: { crowd: 3 }, quirkText: '+3 Sound for crowds over 50', look: { skin: '#f0b083', hair: '#d8d4e8', style: 6, top: '#a06bf0', legs: '#5b3a4a' } },
  ],
  goals: [
  { text: 'Open the Electronic shop', hint: 'Swipe left to the empty lot next door.', test: { kind: 'department', id: 'electronic' }, cash: 80000, fame: 1500 },
  { text: 'Repair something in 6 shops', hint: 'Look for customers holding something broken.', test: { kind: 'repairs', n: 6 }, cash: 80000, fame: 1500 },
  { text: 'Offer a Custom drum machine', hint: 'Tap a shelf in Electronic, open Upgrades, then look under Quality.', test: { kind: 'quality', id: 'drummachine', grade: 3 }, cash: 100000, fame: 1800 },
  { text: 'Start selling synthesizers', hint: 'Tap a shelf in Electronic, then unlock the synthesizer.', test: { kind: 'product', id: 'synth' }, cash: 140000, fame: 2000 },
  { text: 'Start selling DJ decks', hint: 'Tap a shelf in Electronic, then unlock the DJ decks.', test: { kind: 'product', id: 'decks' }, cash: 200000, fame: 2500 },
  { text: 'Raise the DJ decks to Pro', hint: 'Tap a shelf in Electronic, open Upgrades, then look under Quality.', test: { kind: 'quality', id: 'decks', grade: 2 }, cash: 250000, fame: 3000 },
  ],
};
