// Input for Syllable Siege: mouse clicks on tiles and buttons, and the
// keyboard (type a tile's letters to pick it, Enter submits, Backspace undoes
// one tile, Space shuffles). One click handler on the stage, one key handler
// on the document; both hand plain actions to the game.
import { SCREEN_BREAK, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, clearPicked, continueRound, shuffleBoard, startGame, submitWord, toggleTile } from './game.js';

/**
 * Wire the stage and the keyboard to `game`; `onChange` runs after every
 * action that changes state, so the caller can repaint.
 */
export function createInput(stage, game, onChange) {
  // Letters typed at the keyboard accumulate until they spell a whole tile
  // ("dra" picks the DRA tile), so a player can type syllables instead of
  // clicking. A buffer that matches no tile's start is dropped.
  let typeBuffer = '';

  function typeLetter(letter) {
    typeBuffer += letter.toLowerCase();
    const live = game.board.tiles.filter((tile) => !tile.gone && !tile.used);
    const exact = live.find((tile) => tile.text.toLowerCase() === typeBuffer);
    if (exact) {
      toggleTile(game, exact.id);
      typeBuffer = '';
      return true;
    }
    const stillPossible = live.some((tile) => tile.text.toLowerCase().startsWith(typeBuffer));
    if (!stillPossible) typeBuffer = letter.toLowerCase();
    return false;
  }

  stage.addEventListener('click', (event) => {
    const tileButton = event.target.closest('[data-tile]');
    if (tileButton && game.screen === SCREEN_PLAY) {
      toggleTile(game, Number(tileButton.dataset.tile));
      onChange();
      return;
    }
    const actionButton = event.target.closest('[data-action]');
    if (!actionButton) return;
    const action = actionButton.dataset.action;
    if (action === 'start' && (game.screen === SCREEN_TITLE || game.screen === SCREEN_OVER)) {
      startGame(game);
      onChange();
    } else if (action === 'continue' && game.screen === SCREEN_BREAK) {
      continueRound(game);
      onChange();
    } else if (game.screen === SCREEN_PLAY) {
      if (action === 'submit') submitWord(game);
      else if (action === 'clear') clearPicked(game);
      else if (action === 'shuffle') shuffleBoard(game);
      onChange();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (game.screen === SCREEN_PLAY) {
      if (event.key === 'Enter') {
        submitWord(game);
        onChange();
      } else if (event.key === 'Backspace') {
        const last = game.picked[game.picked.length - 1];
        if (last) toggleTile(game, last.id);
        onChange();
      } else if (event.key === ' ') {
        event.preventDefault();
        shuffleBoard(game);
        onChange();
      } else if (/^[a-zA-Z]$/.test(event.key)) {
        // Typing letters picks tiles syllable by syllable: type "dra" and the
        // DRA tile joins the word.
        if (typeLetter(event.key)) onChange();
      }
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      if (game.screen === SCREEN_TITLE || game.screen === SCREEN_OVER) {
        event.preventDefault();
        startGame(game);
        onChange();
      } else if (game.screen === SCREEN_BREAK) {
        event.preventDefault();
        continueRound(game);
        onChange();
      }
    }
  });
}
