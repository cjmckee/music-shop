// Things that are bought once and work everywhere: gear for the garage, which works on every show, and the kiosk, which
// works on every shop. Like everything money buys, they only change something that already happens. Nothing makes cash or fame over time.

export interface Extra<Id extends string> {
  /** Also the name of its picture. */
  id: Id;
  name: string;
  /** The first level. Each one after it costs growth times more. */
  cost: number;
  levels: number;
  /** What it does at a level, and to what. */
  gain: (level: number) => string;
  of: string;
}

export type GearId = 'bus' | 'amps' | 'posters';
/** Shows take this share less time, get this much more Sound, and bring this share more fame, for each level. */
export const BUS_TIME = .06, AMP_SOUND = 2, POSTER_FAME = .1;
export const GEAR_GROWTH = 3.2;
const percent = (share: number) => Math.round(share * 100) + '%', plus = (n: string) => n.startsWith('0') ? n : '+' + n;
export const GEAR: Extra<GearId>[] = [
  { id: 'bus', name: 'Tour bus', cost: 8000, levels: 5, gain: l => percent(BUS_TIME * l), of: 'shorter' },
  { id: 'amps', name: 'Amps', cost: 12000, levels: 5, gain: l => plus(`${AMP_SOUND * l}`), of: 'Sound' },
  { id: 'posters', name: 'Posters', cost: 10000, levels: 5, gain: l => plus(percent(POSTER_FAME * l)), of: 'fame' },
];
export const NO_GEAR: Record<GearId, number> = { bus: 0, amps: 0, posters: 0 };
