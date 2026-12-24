import type { Pen } from './draw.ts';
import { electronic } from './shops/electronic.ts';
import { folk } from './shops/folk.ts';
import { keys } from './shops/keys.ts';
import { orchestra } from './shops/orchestra.ts';
import { woodwind } from './shops/woodwind.ts';

/** How a product is repainted for Standard, Pro and Custom. from: the original colors. stars: where Custom gets its gold ones. */
export interface Finish { from: string[]; to: [string[], string[], string[]]; stars: [number, number][] }

/** What moves on a building, drawn over it on every frame. x is its left edge and gy the ground. Must hold still when still is true. */
export type Live = (g: CanvasRenderingContext2D, x: number, gy: number, time: number, still: boolean, night: boolean) => void;

/** The drawings of a later shop. */
export interface ShopArt {
  /** 160 x 230, with the ground at the bottom. The shop window covers the lower 54 rows. */
  building: (p: Pen) => void;
  live?: Live;
  /** 26 x 10, lying flat on the pavement: a waiting spot. */
  mat: (p: Pen) => void;
  /** 24 x 24, one for each product by id, and anything else the shop needs. */
  sprites: Record<string, (p: Pen) => void>;
  /** One for each product. */
  finishes: Record<string, Finish>;
}
export const SHOP_ART: Record<string, ShopArt> = { woodwind, keys, electronic, folk, orchestra };
