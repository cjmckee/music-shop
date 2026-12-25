// Upgrades belong to a department. Each has five levels.

export type UpgradeId = 'van' | 'shelves' | 'window';

export interface Upgrade {
  id: UpgradeId;
  name: string;
  /** What it does at a level, and to what. */
  gain: (level: number) => string;
  of: string;
  /** First level costs this many times the department's upgradeBase. */
  cost: number;
}

/** A second van for each shop, in street order. It takes the place of the faster van in the list, once that is as fast as it gets. */
export const SECOND_VAN = [12000, 30000, 90000, 250000, 600000, 1300000, 2600000, 5200000], MAX_VANS = 2;
export const MAX_UPGRADE = 5;
export const COST_GROWTH = 2.2;

export const UPGRADES: Upgrade[] = [
  { id: 'van', name: 'Faster van', gain: l => l ? `-${l * 10}%` : '0%', of: 'time', cost: 1 },
  { id: 'shelves', name: 'Bigger deliveries', gain: l => l ? `+${l * 40}%` : '0%', of: 'stock', cost: 1.5 },
  { id: 'window', name: 'Better window', gain: l => l ? `+${l * 10}%` : '0%', of: 'speed', cost: 2 },
];
