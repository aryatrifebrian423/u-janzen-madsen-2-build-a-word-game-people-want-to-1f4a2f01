// The state of one game of Syllable Siege: the round, the board, the word
// being built, the score and the feedback. No DOM here: the renderer reads
// this state and paints it, and the input layer calls these methods.
import { ROUNDS, ROUND_SECONDS } from './config.js';
import { buildRound, refillSyllable } from './round.js';
import { checkWord, feedbackFor, scoreWord } from './scoring.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_BREAK = 'break';
export const SCREEN_OVER = 'over';

/**
 * A fresh game: round 1's board is built at once so the title screen can show
 * the tiles drifting behind the rules.
 */
export function createGame(random) {
  const game = {
    random,
    screen: SCREEN_TITLE,
    round: 1,
    score: 0,
    roundScore: 0,
    timeLeft: ROUND_SECONDS,
    board: buildRound(random),
    picked: [],
    found: [],
    feedback: { kind: 'info', text: 'Click syllables to build a word, then SUBMIT.' },
    bestWord: null,
    roundScores: [],
    lastRoundScore: 0,
    best: 0,
  };
  return game;
}

/** The word the picked tiles spell right now. */
export function currentWord(game) {
  return game.picked.map((tile) => tile.text).join('');
}

/** Click a tile: add it to the word being built, or take it back off. */
export function toggleTile(game, tileId) {
  const tile = game.board.tiles.find((candidate) => candidate.id === tileId);
  if (!tile || tile.gone) return;
  const pickedIndex = game.picked.indexOf(tile);
  if (pickedIndex !== -1) {
    game.picked.splice(pickedIndex, 1);
    tile.used = false;
    return;
  }
  if (game.picked.length >= 5) return;
  game.picked.push(tile);
  tile.used = true;
}

/** Give the picked tiles back and clear the word being built. */
export function clearPicked(game) {
  for (const tile of game.picked) tile.used = false;
  game.picked = [];
}

/**
 * Submit the word being built. A valid word scores, its tiles leave the board
 * and are refilled with fresh syllables; an invalid word stays refused, the
 * tiles come back, and the feedback says why.
 */
export function submitWord(game) {
  if (game.picked.length === 0) {
    game.feedback = { kind: 'info', text: 'Pick some syllables first — click the tiles.' };
    return null;
  }
  const result = checkWord(game.picked);
  if (!result.ok) {
    game.feedback = feedbackFor(result, null);
    clearPicked(game);
    return result;
  }
  const isBounty = game.board.bountyWords.includes(result.text);
  const score = scoreWord(game.picked, game.board.tideSyllables, isBounty);
  game.score += score.points;
  game.roundScore += score.points;
  game.found.push({ word: result.text, points: score.points, bounty: isBounty });
  if (!game.bestWord || score.points > game.bestWord.points) {
    game.bestWord = { word: result.text, points: score.points };
  }
  game.feedback = feedbackFor(result, score);
  for (const tile of game.picked) {
    tile.gone = true;
    tile.used = false;
    tile.text = refillSyllable(game.random);
    tile.gone = false;
  }
  game.picked = [];
  return result;
}

/** Shuffle the board's live tiles into a new order. */
export function shuffleBoard(game) {
  const live = game.board.tiles.filter((tile) => !tile.gone);
  for (let i = live.length - 1; i > 0; i -= 1) {
    const j = Math.floor(game.random() * (i + 1));
    const held = live[i].text;
    live[i].text = live[j].text;
    live[j].text = held;
  }
  clearPicked(game);
  game.feedback = { kind: 'info', text: 'Tiles shuffled — find a new word.' };
}

/** Start a fresh game from the title or the end screen. */
export function startGame(game) {
  game.screen = SCREEN_PLAY;
  game.round = 1;
  game.score = 0;
  game.roundScore = 0;
  game.timeLeft = ROUND_SECONDS;
  game.board = buildRound(game.random);
  game.picked = [];
  game.found = [];
  game.bestWord = null;
  game.roundScores = [];
  game.feedback = { kind: 'info', text: 'Round 1 — build words from the tiles!' };
}

/** End the round: bank its score and either open the next round or end the game. */
export function endRound(game) {
  game.roundScores.push(game.roundScore);
  game.lastRoundScore = game.roundScore;
  game.roundScore = 0;
  if (game.round >= ROUNDS) {
    game.screen = SCREEN_OVER;
    return;
  }
  game.round += 1;
  game.timeLeft = ROUND_SECONDS;
  game.board = buildRound(game.random);
  game.picked = [];
  game.screen = SCREEN_BREAK;
  game.feedback = { kind: 'info', text: `Round ${game.round} — a new tide is coming in!` };
}

/** Open the next round after the break screen. */
export function continueRound(game) {
  game.screen = SCREEN_PLAY;
  game.feedback = { kind: 'info', text: `Round ${game.round} — build words from the tiles!` };
}

/** Tick the round clock down by `seconds`; the round ends at zero. */
export function tickClock(game, seconds) {
  if (game.screen !== SCREEN_PLAY) return false;
  game.timeLeft -= seconds;
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    endRound(game);
    return true;
  }
  return false;
}
