// A round of Syllable Siege: which syllables are on the board, which two the
// tide doubles, and which words pay a bounty bonus. A round is built from a
// handful of seed words — their syllables are the board — so every bounty word
// is always buildable from the tiles in front of the player.
import {
  BOUNTY_WORDS_PER_ROUND,
  SEED_WORDS_PER_ROUND,
  TILE_COUNT,
} from './config.js';
import { pickOne, shuffled } from './random.js';
import { DECOY_SYLLABLES, WORDS } from './words.js';

/**
 * Build one round from `random`: pick SEED_WORDS_PER_ROUND seed words, lay out
 * their syllables as tiles, pad the board to TILE_COUNT with decoy syllables,
 * pick two tide syllables from the board, and pick bounty words among the
 * seed words that the board can still spell.
 */
export function buildRound(random) {
  const seedWords = shuffled(WORDS, random).slice(0, SEED_WORDS_PER_ROUND);
  const seedSyllables = seedWords.flatMap((entry) => entry.parts);
  const boardSyllables = [...new Set(seedSyllables)];
  const decoys = shuffled(DECOY_SYLLABLES, random);
  let decoyIndex = 0;
  while (boardSyllables.length < TILE_COUNT && decoyIndex < decoys.length) {
    const decoy = decoys[decoyIndex];
    decoyIndex += 1;
    if (!boardSyllables.includes(decoy)) boardSyllables.push(decoy);
  }
  const tiles = shuffled(boardSyllables, random).map((text, index) => ({
    id: index,
    text,
    used: false,
    gone: false,
  }));
  const tideSyllables = shuffled(tiles.map((tile) => tile.text), random).slice(0, 2);
  const bountyWords = seedWords
    .filter((entry) => entry.parts.every((part) => boardSyllables.includes(part)))
    .slice(0, BOUNTY_WORDS_PER_ROUND)
    .map((entry) => entry.word);
  return { tiles, tideSyllables, bountyWords, seedWords: seedWords.map((entry) => entry.word) };
}

/**
 * The syllables a refilled tile may carry: any syllable from the word list,
 * plus the decoys, so a spent tile comes back as something a new word can use.
 */
export function refillSyllable(random) {
  const pool = shuffled([...new Set(WORDS.flatMap((entry) => entry.parts))], random);
  const decoys = shuffled(DECOY_SYLLABLES, random);
  return pickOne(random() < 0.8 ? pool : decoys, random);
}
