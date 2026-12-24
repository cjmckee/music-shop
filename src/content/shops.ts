import type { Member } from './band.ts';
import type { Department } from './departments.ts';
import type { Goal } from './goals.ts';
import type { Repair } from './repairs.ts';
import { electronic } from './shops/electronic.ts';
import { folk } from './shops/folk.ts';
import { keys } from './shops/keys.ts';
import { orchestra } from './shops/orchestra.ts';
import { woodwind } from './shops/woodwind.ts';

/**
 * Everything a later shop brings, in a file of its own. The first three are spread over departments.ts, repairs.ts,
 * band.ts and goals.ts. A shop also needs its drawings in src/art/shops, and its job in src/ui/jobs.
 */
export interface Shop { department: Department; repair: Repair; members: Member[]; goals: Goal[] }

/** In street order. Saves remember shops and goals by position, so new ones go at the end. */
export const SHOPS: Shop[] = [woodwind, keys, electronic, folk, orchestra];
