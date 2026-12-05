// Scoring and validation for Syllable Siege: what a built word is worth, and
// why a built word is refused. Kept apart from the board so the rules can be
// read (and tested) without the screen.
import {
  BOUNTY_BONUS,
  LONG_WORD_BONUS,
  LONG_WORD_LETTERS,
  MIN_WORD_LETTERS,
  POINTS_PER_SYLLABLE,
  TIDE_MULTIPLIER,
  VERY_LONG_WORD_BONUS,
  VERY_LONG_WORD_LETTERS,
} from './config.js';
import { WORD_BY_TEXT } from './words.js';

export const REJECT_TOO_SHORT = 'too-short';
export const REJECT_NOT_A_WORD = 'not-a-word';

/**
 * The word a player's chosen tiles spell, and whether it counts. A word counts
 * when it is at least MIN_WORD_LETTERS letters long and is in the word list.
 * `tiles` are the tile objects the player picked, in order.
 */
export function checkWord(tiles) {
  const text = tiles.map((tile) => tile.text).join('').toLowerCase();
  if (text.length < MIN_WORD_LETTERS) return { ok: false, reason: REJECT_TOO_SHORT, text };
  if (!WORD_BY_TEXT.has(text)) return { ok: false, reason: REJECT_NOT_A_WORD, text };
  return { ok: true, reason: null, text };
}

/**
 * The points a valid word earns, with the breakdown the feedback line shows.
 * Each syllable is worth POINTS_PER_SYLLABLE, doubled when it is one of the
 * round's tide syllables; long words earn a bonus; a bounty word earns one too.
 */
export function scoreWord(tiles, tideSyllables, isBounty) {
  let syllablePoints = 0;
  let tideHits = 0;
  for (const tile of tiles) {
    const tide = tideSyllables.includes(tile.text);
    if (tide) tideHits += 1;
    syllablePoints += POINTS_PER_SYLLABLE * (tide ? TIDE_MULTIPLIER : 1);
  }
  const text = tiles.map((tile) => tile.text).join('');
  let lengthBonus = 0;
  if (text.length >= VERY_LONG_WORD_LETTERS) lengthBonus = VERY_LONG_WORD_BONUS;
  else if (text.length >= LONG_WORD_LETTERS) lengthBonus = LONG_WORD_BONUS;
  const bountyBonus = isBounty ? BOUNTY_BONUS : 0;
  return {
    points: syllablePoints + lengthBonus + bountyBonus,
    syllablePoints,
    tideHits,
    lengthBonus,
    bountyBonus,
  };
}

/** The one-line verdict the feedback bar shows after a submitted word. */
export function feedbackFor(result, score) {
  if (!result.ok) {
    if (result.reason === REJECT_TOO_SHORT) {
      return { kind: 'bad', text: `"${result.text.toUpperCase()}" is too short — words need ${MIN_WORD_LETTERS}+ letters.` };
    }
    return { kind: 'bad', text: `"${result.text.toUpperCase()}" is not a word in this game — try another build.` };
  }
  const parts = [`${result.text.toUpperCase()}! +${score.points} pts`];
  if (score.tideHits > 0) parts.push(`tide x${TIDE_MULTIPLIER} on ${score.tideHits} syllable${score.tideHits > 1 ? 's' : ''}`);
  if (score.lengthBonus > 0) parts.push(`long-word +${score.lengthBonus}`);
  if (score.bountyBonus > 0) parts.push(`BOUNTY +${score.bountyBonus}`);
  return { kind: 'good', text: parts.join(' · ') };
}
