// Every tuning number and colour for Syllable Siege, in one place. The game is
// a DOM page at a fixed 1280x720 logical size; the layout scales to the window,
// so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720 };

export const ROUNDS = 5;
export const ROUND_SECONDS = 75;
export const TILE_COUNT = 16;
export const MIN_WORD_LETTERS = 3;
export const BOUNTY_WORDS_PER_ROUND = 3;

// Points: each syllable a player spends is worth this many, doubled when the
// syllable is one of the round's tide syllables. Long words earn a bonus on top.
export const POINTS_PER_SYLLABLE = 3;
export const TIDE_MULTIPLIER = 2;
export const LONG_WORD_LETTERS = 7;
export const LONG_WORD_BONUS = 10;
export const VERY_LONG_WORD_LETTERS = 10;
export const VERY_LONG_WORD_BONUS = 20;
export const BOUNTY_BONUS = 15;

// How many words a round draws its tiles from (their syllables become the
// board), and how many decoy syllables pad the board out to TILE_COUNT.
export const SEED_WORDS_PER_ROUND = 8;

export const PALETTE = {
  backdrop: '#0e1a2b',
  panel: '#16283f',
  panelEdge: '#2b4a6b',
  tile: '#f4ead5',
  tileText: '#1c2b3a',
  tideTile: '#f2c94c',
  tideText: '#3a2a00',
  usedTile: '#33465e',
  accent: '#4fc3f7',
  good: '#7ddc8a',
  bad: '#ff7a6e',
  text: '#eef3f8',
  muted: '#9db4c8',
  gold: '#f2c94c',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'syllable-siege.best';
