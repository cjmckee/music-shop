import type { Shop } from '../shops.ts';

export const keys: Shop = {
  department: {
    id: 'keys', name: 'Keys', cost: 220000, upgradeBase: 14000,
    colors: { wall: '#ffc4dd', stripe: '#ffb0d0', trim: '#c94a86' },
    products: [
      {
        id: 'melodica', name: 'Melodica', buy: 230, sell: 420, batch: 15, delivery: 120, interval: 16, unlock: 0, gradeCost: 5000,
        blurb: 'Half piano, half drinking straw.',
        clues: [
          'I want to blow into a piano. People keep stopping me.',
          'A tiny keyboard with a straw in it. I am thirsty and musical.',
          'Half of me wants a flute and half of me wants a piano. We share one backpack.',
          'My piano teacher says I should breathe. I would like to breathe into the keys.',
        ],
      },
      {
        id: 'accordion', name: 'Accordion', buy: 1050, sell: 1840, batch: 12, delivery: 840, interval: 50, unlock: 120000, gradeCost: 22000,
        blurb: 'It is breathing. That is normal.',
        clues: [
          'I own a striped shirt and a thin moustache. What do I squeeze outside a cafe?',
          'It has piano keys on one side and it folds up like a paper fan.',
          'I hug everything. I want something that plays a polka when I do.',
          'I want to pull it apart, push it together, and have a waltz fall out.',
        ],
      },
      {
        id: 'grand', name: 'Grand piano', buy: 4100, sell: 7100, batch: 10, delivery: 1320, interval: 150, unlock: 320000, gradeCost: 80000,
        blurb: 'Measure your door. Then measure it again.',
        clues: [
          'I want eighty-eight keys, and I want the movers to hate me.',
          'My house came with a ballroom. What has keys, a lid and its own three legs?',
          'I need something to lie across in a long dress while somebody else plays.',
          'I own a tailcoat. I flick it, I sit down, I wait for silence. What am I sitting at?',
        ],
      },
    ],
  },
  repair: {
    title: 'A key is stuck', job: 'pull',
    cases: [
      { stuck: 'sandwich', ask: 'I like to eat while I play. My sandwich went in somewhere.', good: 'My sandwich! Would you like the half with the F sharp?' },
      { stuck: 'music', ask: 'I lost my sheet music, so I play from memory. I have no memory.', good: 'My music! Oh. It was meant to be a happy song.' },
      { stuck: 'cat', ask: 'My cat walked along the keys. She only got halfway.', good: 'There she is! She was waiting for the chorus.' },
      { only: 'melodica', stuck: 'snail', ask: 'One note has become very slow. I do practise in the garden.', good: 'A snail! He says he was in a hurry.' },
      { only: 'accordion', stuck: 'teeth', ask: 'Grandpa sneezed during the polka. Now he only eats soup.', good: 'His teeth! He says thank you. You can hear the T again.' },
      { only: 'grand', stuck: 'bird', ask: 'One key goes tweet. I paid for plonk.', good: 'A bird! It knows the whole piece. It plays it better.' },
    ],
    bad: ['I never used that note anyway.', 'Now there is a gap. It smiles like my uncle.'],
  },
  members: [
  { id: 'cosima', name: 'Cosima', plays: 'grand', skill: 3, max: 5, charm: 5, level: 13, line: 'Bows for ten minutes. Plays for four.', quirk: { cash: .2 }, quirkText: '+20% cash', look: { skin: '#6b3f2a', hair: '#d8d4e8', style: 1, top: '#e8344e', legs: '#4a4468' } },
  { id: 'olaf', name: 'Olaf', plays: 'accordion', skill: 4, max: 5, charm: 2, level: 13, line: 'Trained by nuns. Feared by nuns.', quirk: { fan: 'percussion' }, quirkText: '+1 Sound per percussion player', look: { skin: '#ffd3ae', hair: '#e2603b', style: 4, top: '#4a4468', legs: '#7a5a3a' } },
  { id: 'tilly', name: 'Tilly', plays: 'melodica', skill: 1, max: 5, charm: 4, level: 13, line: 'Always breathes in when she should breathe out.', quirk: { songs: 1 }, quirkText: '+1 star for songs', look: { skin: '#c98253', hair: '#a06bf0', style: 2, top: '#ffc53d', legs: '#3f4a80' } },
  ],
  goals: [
  { text: 'Open the Keys shop', hint: 'Swipe left to the empty lot next door.', test: { kind: 'department', id: 'keys' }, cash: 40000, fame: 700 },
  { text: 'Repair something in 5 shops', hint: 'Look for customers holding something broken.', test: { kind: 'repairs', n: 5 }, cash: 40000, fame: 800 },
  { text: 'Start selling accordions', hint: 'Tap a shelf in Keys, then unlock the accordion.', test: { kind: 'product', id: 'accordion' }, cash: 50000, fame: 900 },
  { text: 'Raise the melodica to Custom', hint: 'Tap a shelf in Keys, open Upgrades, then look under Quality.', test: { kind: 'quality', id: 'melodica', grade: 3 }, cash: 60000, fame: 1000 },
  { text: 'Start selling grand pianos', hint: 'Tap a shelf in Keys, then unlock the grand piano.', test: { kind: 'product', id: 'grand' }, cash: 80000, fame: 1200 },
  { text: 'Raise the grand piano to Pro', hint: 'Tap a shelf in Keys, open Upgrades, then look under Quality.', test: { kind: 'quality', id: 'grand', grade: 2 }, cash: 100000, fame: 1500 },
  ],
};
