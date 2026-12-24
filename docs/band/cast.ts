import type { Look } from '../../src/art/people.ts';

// The first eight members. `plays` is their favorite, which they arrive with. `max` is as good as they will ever get.
export interface Member { name: string; plays: string; playsName: string; skill: number; max: number; charm: number; line: string; effect: string; look: Look }

const cast = {
  dot: { name: 'Dot', plays: 'ukulele', playsName: 'Ukulele', skill: 1, max: 3, charm: 2, line: 'Always late. The entrance is incredible.', effect: '+5% fame.', look: { skin: '#c98253', hair: '#ff6f91', style: 1, top: '#ffc53d', legs: '#3f4a80' } },
  moe: { name: 'Moe', plays: 'bongos', playsName: 'Bongos', skill: 1, max: 3, charm: 1, line: 'Refuses to look at the audience. They love it.', effect: '+5% cash.', look: { skin: '#ffd3ae', hair: '#8a4b2a', style: 4, top: '#58b75a', legs: '#5b3a4a' } },
  bex: { name: 'Bex', plays: 'electric', playsName: 'Electric guitar', skill: 3, max: 5, charm: 3, line: 'Only solos. Even in conversation.', effect: '+2 Sound if the only strings.', look: { skin: '#f0b083', hair: '#e2603b', style: 2, top: '#3b3350', legs: '#3f4a80' } },
  harold: { name: 'Harold', plays: 'drums', playsName: 'Drum kit', skill: 3, max: 4, charm: 1, line: 'Retired accountant. Has counted everyone in since 1974.', effect: '+15% cash.', look: { skin: '#ffd3ae', hair: '#d8d4e8', style: 0, top: '#3aa7f0', legs: '#4a4468' } },
  nan: { name: 'Nan', plays: 'tambourine', playsName: 'Tambourine', skill: 1, max: 4, charm: 5, line: "Somebody's nan. Nobody knows whose.", effect: 'Sales rush lasts x2.', look: { skin: '#f0b083', hair: '#d8d4e8', style: 2, top: '#ff8fb8', legs: '#5b3a4a' } },
  theo: { name: 'Theo', plays: 'acoustic', playsName: 'Acoustic guitar', skill: 2, max: 4, charm: 4, line: 'Knows one song. Now you do too.', effect: 'Songs start at 3 stars.', look: { skin: '#8f5636', hair: '#3b2a3f', style: 3, top: '#38c7c0', legs: '#7a5a3a' } },
  vic: { name: 'Vic', plays: 'electric', playsName: 'Electric guitar', skill: 4, max: 5, charm: 1, line: 'Asked to leave three villages. One was next door.', effect: '+2 Sound for crowds over 50.', look: { skin: '#6b3f2a', hair: '#58b75a', style: 3, top: '#ff6a5a', legs: '#4a4468' } },
  olive: { name: 'Olive', plays: 'bongos', playsName: 'Bongos', skill: 2, max: 4, charm: 3, line: 'Practices at 4 am. Sorry.', effect: 'Learns x2.', look: { skin: '#8f5636', hair: '#3aa7f0', style: 5, top: '#a06bf0', legs: '#3f4a80' } },
} satisfies Record<string, Member>;
export const CAST: Record<keyof typeof cast, Member> = cast;
