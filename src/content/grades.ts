// Each product has a quality grade. A better grade costs more to stock and sells for more,
// at the same markup and speed: twice, three times and four times the item's own price. Every product needs a finish per grade in src/art/sprites.ts.

export interface Grade { name: string; value: number; blurb: string; color: string }

export const GRADES: Grade[] = [
  { name: 'Student', value: 1, blurb: 'Slightly sticky.', color: '#fff1d0' },
  { name: 'Standard', value: 2, blurb: 'All the important parts are attached.', color: '#8ecbf5' },
  { name: 'Pro', value: 3, blurb: 'Comes with a case and an opinion.', color: '#cbb8ff' },
  { name: 'Custom', value: 4, blurb: 'Made by hand by a man called Klaus.', color: '#ffc53d' },
];
export const MAX_GRADE = GRADES.length - 1;
/** Each grade costs this many times the one before. */
export const GRADE_GROWTH = 3;
