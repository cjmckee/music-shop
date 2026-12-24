import type { Look } from '../art/people.ts';

// Special visitors stop by now and then. Each does one helpful thing when tapped.

export type VisitorId = 'roadie' | 'teacher' | 'critic';
export interface Visitor { name: string; look: Look; lines: string[]; thanks: string[] }

export const VISITORS: Record<VisitorId, Visitor> = {
  roadie: {
    name: 'The roadie',
    look: { skin: '#c98253', hair: '#3b2a3f', style: 4, top: '#3b3350', legs: '#3f4a80' },
    lines: ['I can carry anything. It is a gift and a back problem.', 'Got anything heavy? I miss heavy.', 'I once moved a piano by staring at it. What do you need?'],
    thanks: ['Done. I lifted with my beard.', 'There. The van is crying, but there.'],
  },
  teacher: {
    name: 'The music teacher',
    look: { skin: '#f0b083', hair: '#8a4b2a', style: 3, top: '#58b75a', legs: '#7a5a3a' },
    lines: ['Thirty children. One hour. I need all of them.', 'The school has a budget now. I am not asking questions.', 'I promised the parents peace and quiet. I lied. Give me everything.'],
    thanks: ['Wonderful. Pray for the caretaker.', 'The parents will be hearing from you. Constantly.'],
  },
  critic: {
    name: 'The critic',
    look: { skin: '#ffd3ae', hair: '#3b2a3f', style: 6, top: '#a06bf0', legs: '#4a4468' },
    lines: ['I have been disappointed by eleven shops today. Proceed.', 'I gave a sunset two stars. Impress me.', 'I smelled ambition from the corner. Or was it the cat?'],
    thanks: ['Finally, a shop with a pulse. I shall tell everyone.', 'Four stars. The cat gets five.'],
  },
};

/** Average seconds between visitors, and how long until the first one after opening the game. */
export const VISITOR_EVERY = 360, FIRST_VISITOR = 80;
/** The critic doubles sales speed for this many seconds. */
export const BOOST_SECONDS = 180, BOOST_SPEED = 2;
/** A visitor with nothing to do still enjoys a coffee. */
export const COFFEE_FAME = 5;
/** The roadie only comes for a delivery at least this many seconds away, the teacher for at least this many units. */
export const ROADIE_MIN = 45, TEACHER_MIN = 6;
