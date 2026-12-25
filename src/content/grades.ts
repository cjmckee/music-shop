// Each product has a quality grade. A better grade costs more to stock and sells for more,
// at the same markup and speed: twice, three times and four times the item's own price, or six times when it is signed. Every product needs a finish per grade in src/art/sprites.ts.

export interface Grade { name: string; value: number; blurb: string; color: string }

export const GRADES: Grade[] = [
  { name: 'Student', value: 1, blurb: 'Slightly sticky.', color: '#fff1d0' },
  { name: 'Standard', value: 2, blurb: 'All the important parts are attached.', color: '#8ecbf5' },
  { name: 'Pro', value: 3, blurb: 'Comes with a case and an opinion.', color: '#cbb8ff' },
  { name: 'Custom', value: 4, blurb: 'Made by hand by a man called Klaus.', color: '#ffc53d' },
  { name: 'Signed', value: 6, blurb: 'Signed twice, to be sure.', color: '#ff8fb8' },
];
/** The best that money alone can buy, for every product. */
export const MAX_GRADE = 3;
/** One step further, for the favorite of each shop's own musician only, once they are as good as they get. */
export const SIGNED = 4;
/** Each grade costs this many times the one before. */
export const GRADE_GROWTH = 3;
