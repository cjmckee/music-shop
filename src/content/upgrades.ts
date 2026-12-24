// Upgrades belong to a department. Each has five levels.

export type UpgradeId = 'van' | 'shelves' | 'window';

export interface Upgrade {
  id: UpgradeId;
  name: string;
  /** What every level adds. */
  gain: string;
  /** First level costs this many times the department's upgradeBase. */
  cost: number;
}

export const MAX_UPGRADE = 5;
export const COST_GROWTH = 2.2;

export const UPGRADES: Upgrade[] = [
  { id: 'van', name: 'Faster van', gain: '-10% delivery time', cost: 1 },
  { id: 'shelves', name: 'Deeper shelves', gain: '+40% per order', cost: 1.5 },
  { id: 'window', name: 'Better window', gain: '+10% sales speed', cost: 2 },
];
