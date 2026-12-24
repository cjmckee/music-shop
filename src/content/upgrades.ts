// Upgrades belong to a department. Each has five levels.

export type UpgradeId = 'van' | 'shelves' | 'window';

export interface Upgrade {
  id: UpgradeId;
  name: string;
  blurb: string;
  /** First level costs this many times the department's upgradeBase. */
  cost: number;
  effect: (level: number) => string;
}

export const MAX_UPGRADE = 5;
export const COST_GROWTH = 2.2;

export const UPGRADES: Upgrade[] = [
  { id: 'van', name: 'Faster van', blurb: 'Now with a second gear.', cost: 1, effect: l => `Deliveries take ${l * 10}% less time` },
  { id: 'shelves', name: 'Deeper shelves', blurb: 'Bigger orders, fewer trips.', cost: 1.5, effect: l => `Orders are ${l * 40}% bigger` },
  { id: 'window', name: 'Better window', blurb: 'The cat keeps falling asleep in it.', cost: 2, effect: l => `Stock sells ${l * 10}% faster` },
];
