/** Total fame needed for each Fame Level, starting at level 1. */
export const FAME_LEVELS = [0, 40, 130, 250, 740, 1300, 2000, 3000, 4300, 6000, 8200, 11000, 15000,
  // from here each level needs about 40% more than the last
  21000, 29000, 41000, 57000, 80000, 110000, 150000, 210000, 290000, 410000, 570000, 800000, 1100000];
/** Each level makes all stock sell this much faster. */
export const FAME_SPEED = 0.05;
/** Each level also brings this much more customers who want help, and one more person on the street for every two levels. */
export const FAME_CROWD = 0.04;
export const fameStrollers = (level: number) => Math.floor(level / 2);
/** Helping a customer yourself: they pay this much of the normal price, and earn you this much fame. A normal sale gives 1. */
export const HELP_PRICE = 1.2, HELP_FAME = 3;
/** Seconds before someone who wants help gives up, and hours the shops stay open while the player is away. */
export const PATIENCE = 60, OPEN_HOURS = 4;
/** A repair pays the price of the thing, or this share of it when it went badly. */
export const BAD_REPAIR = .25;
/** The band arrives at this level, with two departments open. */
export const BAND_LEVEL = 5;
