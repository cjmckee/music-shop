// Every shop repairs what it sells, with a job of its own. Each needs an entry here with the department's id,
// and the job itself in src/ui/jobs.tsx.

import { SHOPS } from './shops.ts';

/**
 * tune: stop the needle in the green. tighten: hold, and let go in the green. blow: tap until it flies out.
 * squeak: tap the hole that leaks. pull: play along the keys, and pull up the one that sticks. turn: turn the knob
 * until the hum is gone. rub: rub off the mud. restring: drag a new string into place.
 */
export type JobId = 'tune' | 'tighten' | 'blow' | 'squeak' | 'pull' | 'turn' | 'rub' | 'restring';

/** One reason to come in. What they say, what is shown and how they thank you always belong together. */
export interface Case {
  ask: string; good: string;
  /** Only for this product. */
  only?: string;
  /** What is stuck, by sprite. Every case of a 'blow' job needs one. */
  stuck?: string;
}
export interface Repair {
  title: string;
  job: JobId;
  cases: Case[]; bad: string[];
}

export const REPAIRS: Record<string, Repair> = {
  strings: {
    title: 'Tune it up', job: 'tune',
    cases: [
      { ask: 'It sounds like a bag of geese. Help.', good: 'Not one goose! I am crying.' },
      { ask: 'I tuned it myself. That was the mistake.', good: 'So that is what it is meant to sound like.' },
      { ask: 'It fell down the stairs in B flat.', good: 'It has never sounded like that. Even before the stairs.' },
    ],
    bad: ['Fewer geese now. Thank you.', 'It is wrong in a new way. I like it.'],
  },
  percussion: {
    title: 'Tighten it up', job: 'tighten',
    cases: [
      { only: 'tambourine', ask: 'It used to go jingle. Now it just goes jing.', good: 'There is the "le"! I missed the "le".' },
      { only: 'bongos', ask: 'My soup poem needs a crisp bongo. This one is soup.', good: 'Crisp! The soup can wait.' },
      { only: 'drums', ask: 'It used to go boom. Now it goes blup.', good: 'Boom! There it is. The dog has left.' },
      { ask: 'My toddler jumped on it. Twice. He had a run-up.', good: 'So tight, he will bounce right off.' },
    ],
    bad: ['It is a bit less floppy. So am I.', 'I will just play it more quietly. No, I will not.'],
  },
  brass: {
    title: 'Something is stuck', job: 'blow',
    cases: [
      { stuck: 'sock', ask: 'It sounds muffled, and my left foot is cold.', good: 'My sock! It smells of jazz now.' },
      { stuck: 'sandwich', ask: 'I lost my lunch on Tuesday. I have a theory.', good: 'Tuesday lunch! Still good. Probably.' },
      { stuck: 'cat', ask: 'It plays fine. It just meows on the low notes.', good: 'There she is! She says it was warm in there.' },
    ],
    bad: ['It is still in there. I have given it a name.', 'It moved a bit. I heard it move.'],
  },
  ...Object.fromEntries(SHOPS.map(s => [s.department.id, s.repair])),
};

export const casesFor = (dept: string, product: string) => REPAIRS[dept]!.cases.filter(c => !c.only || c.only == product);
