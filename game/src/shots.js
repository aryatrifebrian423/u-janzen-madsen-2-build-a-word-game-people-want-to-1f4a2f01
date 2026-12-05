// The screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh game with a fixed seed, steered by a simple
// autopilot that builds real words from the tiles on the board, so every frame
// is what a short game really looks like and the same seed always gives the
// same frame.
import { SCREEN_BREAK, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, continueRound, endRound, startGame, submitWord, toggleTile } from './game.js';
import { WORDS } from './words.js';

/** Find a word the board can still spell from its unused tiles. */
export function findBuildableWord(game) {
  const live = game.board.tiles.filter((tile) => !tile.gone && !tile.used);
  const counts = new Map();
  for (const tile of live) counts.set(tile.text, (counts.get(tile.text) ?? 0) + 1);
  for (const entry of WORDS) {
    const needed = new Map();
    for (const part of entry.parts) needed.set(part, (needed.get(part) ?? 0) + 1);
    let buildable = true;
    for (const [part, count] of needed) {
      if ((counts.get(part) ?? 0) < count) { buildable = false; break; }
    }
    if (buildable) return entry;
  }
  return null;
}

/** Click the tiles of `entry` in order, then submit the word. */
function playWord(game, entry) {
  for (const part of entry.parts) {
    const tile = game.board.tiles.find((candidate) =>
      !candidate.gone && !candidate.used && candidate.text === part);
    if (!tile) return false;
    toggleTile(game, tile.id);
  }
  submitWord(game);
  return true;
}

/** Pick tiles for `entry` and leave the word half-built on the board. */
function stageWord(game, entry) {
  for (const part of entry.parts) {
    const tile = game.board.tiles.find((candidate) =>
      !candidate.gone && !candidate.used && candidate.text === part);
    if (!tile) return false;
    toggleTile(game, tile.id);
  }
  return true;
}

/**
 * Set `game` to the named scene (start, play or end; any other name is start)
 * and return the screen to draw and the best score to show.
 */
export function stageShot(name, game) {
  if (name !== 'play' && name !== 'end') {
    game.screen = SCREEN_TITLE;
    return { screen: SCREEN_TITLE, best: 0 };
  }
  startGame(game);
  // Play scene: score two real words, then leave a third half-built so the
  // frame shows found words, feedback and a word in progress.
  const first = findBuildableWord(game);
  if (first) playWord(game, first);
  const second = findBuildableWord(game);
  if (second) playWord(game, second);
  const third = findBuildableWord(game);
  if (third) stageWord(game, third);
  game.timeLeft = 47;
  if (name === 'play') return { screen: SCREEN_PLAY, best: game.score };
  // End scene: finish all five rounds the same way, then the game is over.
  // Four words a round is plenty for the frame; the clock then runs out.
  while (game.screen === SCREEN_PLAY) {
    let played = 0;
    while (played < 4) {
      const word = findBuildableWord(game);
      if (!word) break;
      playWord(game, word);
      played += 1;
    }
    game.timeLeft = 0;
    endRound(game);
    if (game.screen === SCREEN_BREAK) continueRound(game);
  }
  return { screen: SCREEN_OVER, best: game.score };
}
