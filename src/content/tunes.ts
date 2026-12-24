// The tunes of the songwriting game, as notes, so that songs of the player's own can come later.

/** When it is played, counted in beats, which of the three lanes, and the note itself as a MIDI number. */
export type Note = [beat: number, lane: 0 | 1 | 2, midi: number];

/** Seconds per beat, and before the first note reaches the line. */
export const BEAT = 60 / 104, LEAD = 3;
/** How far off a tap may be, in seconds. */
export const NEARLY = .22, PERFECT = .09;

export const TUNES: Note[][] = [
  [[0, 0, 60], [1, 1, 64], [2, 2, 67], [3, 1, 64], [4, 0, 62], [5, 1, 65], [6, 2, 69], [6.5, 2, 69], [7, 1, 65], [8, 0, 64], [9, 2, 67], [10, 1, 72], [11, 2, 71], [12, 0, 69], [12.5, 1, 67], [13, 2, 65], [14, 1, 64], [15, 0, 62], [16, 0, 60], [17, 1, 64], [18, 2, 67], [18.5, 1, 69], [19, 2, 72], [20, 0, 72]],
  [[0, 2, 69], [1, 1, 67], [2, 0, 64], [3, 0, 64], [4, 1, 67], [5, 2, 69], [6, 0, 60], [7, 1, 62], [7.5, 1, 62], [8, 2, 64], [9, 1, 67], [10, 0, 64], [11, 2, 69], [12, 2, 72], [13, 1, 69], [13.5, 0, 67], [14, 1, 69], [15, 0, 64], [16, 2, 72], [17, 1, 71], [18, 0, 67], [19, 1, 69], [20, 2, 69]],
  [[0, 0, 57], [1, 0, 60], [2, 1, 64], [3, 2, 69], [4, 1, 64], [5, 0, 60], [6, 1, 65], [6.5, 2, 67], [7, 1, 65], [8, 2, 64], [9, 0, 59], [10, 1, 62], [11, 2, 64], [12, 0, 57], [12.5, 0, 57], [13, 1, 60], [14, 2, 64], [15, 1, 62], [16, 0, 60], [17, 2, 64], [18, 1, 69], [19, 0, 68], [20, 2, 69]],
];
