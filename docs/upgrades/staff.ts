import type { Look } from '../../src/art/people.ts';

// Who works where. They were in the band's first cast, until every shop got one musician.
export interface Staff { shop: string; name: string; line: string; look: Look }

export const STAFF: Staff[] = [
  { shop: 'strings', name: 'Theo', line: 'Knows one song. Now you do too.', look: { skin: '#8f5636', hair: '#3b2a3f', style: 3, top: '#38c7c0', legs: '#7a5a3a' } },
  { shop: 'percussion', name: 'Nan', line: "Somebody's nan. Nobody knows whose.", look: { skin: '#f0b083', hair: '#d8d4e8', style: 2, top: '#ff8fb8', legs: '#5b3a4a' } },
  { shop: 'brass', name: 'Juno', line: 'Announces own arrival. With the trumpet.', look: { skin: '#c98253', hair: '#58b75a', style: 0, top: '#f4f1ff', legs: '#5b3a4a' } },
  { shop: 'woodwind', name: 'Opal', line: 'Taught by a snake. The snake was stricter.', look: { skin: '#ffd3ae', hair: '#3b2a3f', style: 1, top: '#4a4468', legs: '#3f4a80' } },
  { shop: 'keys', name: 'Olaf', line: 'Trained by nuns. Feared by nuns.', look: { skin: '#ffd3ae', hair: '#e2603b', style: 4, top: '#4a4468', legs: '#7a5a3a' } },
  { shop: 'electronic', name: 'Mags', line: 'In bed by nine. In the morning.', look: { skin: '#f0b083', hair: '#d8d4e8', style: 6, top: '#a06bf0', legs: '#5b3a4a' } },
  { shop: 'folk', name: 'Hettie', line: 'Falls asleep with it in. Snores in tune.', look: { skin: '#f0b083', hair: '#f2b33d', style: 1, top: '#a06bf0', legs: '#7a5a3a' } },
  { shop: 'orchestra', name: 'Barnaby', line: 'Hugs the cello for an hour. Then the concert is over.', look: { skin: '#6b3f2a', hair: '#d8d4e8', style: 4, top: '#2f8f83', legs: '#5b3a4a' } },
];
