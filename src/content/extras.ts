// Things that are bought once and work everywhere: gear for the garage, which works on every show or every song, and the kiosk, which
// works on every shop. Like everything money buys, they only change something that already happens. Nothing makes cash or fame over time.

import type { Look } from '../art/people.ts';
import { HELP_PRICE, OPEN_HOURS, PATIENCE } from './fame.ts';

export interface Extra<Id extends string> {
  /** Also the name of its picture. */
  id: Id;
  name: string;
  /** The first level. Each one after it costs growth times more, which is the same for everything sold in one place unless it says so here. */
  cost: number; growth?: number;
  levels: number;
  /** What it does at a level, and to what. */
  gain: (level: number) => string;
  of: string;
}

export type GearId = 'bus' | 'amps' | 'posters' | 'rhymes' | 'tape';
/** Shows take this share less time and bring this share more fame for each level. Every amp opens one more place in the sound check. */
export const BUS_TIME = .06, POSTER_FAME = .1;
/** Added to the percent chance of one more star for each level, whatever the score of the songwriting game. Every level of the tape recorder is one more try. */
export const RHYME_CHANCE = 5;
export const GEAR_GROWTH = 3.2;
const percent = (share: number) => Math.round(share * 100) + '%', plus = (n: string) => n.startsWith('0') ? n : '+' + n;
export const SHOW_GEAR: Extra<GearId>[] = [
  { id: 'bus', name: 'Tour bus', cost: 8000, levels: 5, gain: l => percent(BUS_TIME * l), of: 'shorter' },
  { id: 'amps', name: 'Amps', cost: 12000, levels: 6, gain: l => plus(`${l}`), of: 'room for boxes' },
  { id: 'posters', name: 'Posters', cost: 10000, levels: 5, gain: l => plus(percent(POSTER_FAME * l)), of: 'fame' },
];
export const SONG_GEAR: Extra<GearId>[] = [
  { id: 'rhymes', name: 'Rhyme book', cost: 12000, levels: 5, gain: l => plus(`${RHYME_CHANCE * l}%`), of: 'chance' },
  { id: 'tape', name: 'Tape recorder', cost: 60000, growth: 10, levels: 2, gain: l => `${1 + l}`, of: 'tries' },
];
export const GEAR = [...SHOW_GEAR, ...SONG_GEAR];
export const NO_GEAR: Record<GearId, number> = { bus: 0, amps: 0, posters: 0, rhymes: 0, tape: 0 };

export type KioskId = 'snacks' | 'benches' | 'lamps';
/** For each level: this much more of the price as a tip when the player helps, this many seconds more patience, and this many more hours open while the player is away. */
export const SNACK_TIP = .1, BENCH_WAIT = 10, LAMP_HOURS = 2;
export const KIOSK_GROWTH = 3.5;
/** The kiosk arrives with this many shops. */
export const KIOSK_SHOPS = 2;
export const KIOSK: Extra<KioskId>[] = [
  { id: 'snacks', name: 'Snacks', cost: 5000, levels: 5, gain: l => plus(percent(HELP_PRICE - 1 + SNACK_TIP * l)), of: 'tip for helping' },
  { id: 'benches', name: 'Benches', cost: 8000, levels: 5, gain: l => `${PATIENCE + BENCH_WAIT * l} s`, of: 'waiting' },
  { id: 'lamps', name: 'Street lamps', cost: 15000, levels: 4, gain: l => `${OPEN_HOURS + LAMP_HOURS * l} h`, of: 'open while away' },
];
export const NO_KIOSK: Record<KioskId, number> = { snacks: 0, benches: 0, lamps: 0 };
/** Whoever runs it: a retired accountant, who has counted everyone in since 1974. */
export const KEEPER: Look = { skin: '#ffd3ae', hair: '#d8d4e8', style: 0, top: '#3aa7f0', legs: '#4a4468', apron: '#fff' };
