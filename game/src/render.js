// The painter for Syllable Siege: turns game state into DOM. One root, #stage,
// fixed at 1280x720 and scaled to the window, so a screenshot always shows the
// same layout. Every screen is built from the state, so the title, the play
// board and the end screen are all just views of the same game.
import { MIN_WORD_LETTERS, ROUND_SECONDS, ROUNDS } from './config.js';
import { SCREEN_BREAK, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, currentWord } from './game.js';

function tideBadge(game) {
  return game.board.tideSyllables.map((syllable) => syllable.toUpperCase()).join('  ·  ');
}

function tileHtml(game, tile) {
  const tide = game.board.tideSyllables.includes(tile.text);
  const classes = ['tile'];
  if (tide) classes.push('tide');
  if (tile.used) classes.push('used');
  return `<button class="${classes.join(' ')}" data-tile="${tile.id}" aria-label="syllable ${tile.text}">`
    + `<span class="tile-text">${tile.text.toUpperCase()}</span>`
    + (tide ? '<span class="tile-tide">TIDE x2</span>' : '')
    + '</button>';
}

function foundListHtml(game) {
  if (game.found.length === 0) return '<p class="found-empty">No words yet — build your first!</p>';
  return '<ul class="found-list">' + game.found.slice(-8).map((entry) =>
    `<li>${entry.word.toUpperCase()} <b>+${entry.points}</b>${entry.bounty ? ' <span class="bounty-tag">BOUNTY</span>' : ''}</li>`,
  ).join('') + '</ul>';
}

function titleScreen(game) {
  return `
  <div class="screen title-screen">
    <p class="kicker">A WORD GAME WITH A TWIST</p>
    <h1>SYLLABLE<br>SIEGE</h1>
    <p class="tagline">Capture syllables. Build real words. Ride the tide.</p>
    <div class="rules-panel">
      <h2>HOW TO PLAY</h2>
      <ol>
        <li><b>Click syllable tiles</b> to spell a word — ${MIN_WORD_LETTERS}+ letters, and it must be a real word.</li>
        <li><b>SUBMIT</b> to score it. Each syllable is worth 3 pts; long words earn a bonus.</li>
        <li><b>The TIDE doubles two syllables</b> every round — gold tiles pay double. The tide changes each round!</li>
        <li><b>Bounty words</b> pay +15 pts. Find all three before the round ends.</li>
        <li><b>${ROUNDS} rounds, ${ROUND_SECONDS} seconds each.</b> The clock ends the round, not you.</li>
      </ol>
      <p class="controls"><b>Controls:</b> mouse click tiles &amp; buttons &nbsp;·&nbsp; keyboard: type to pick tiles, <b>Enter</b> submits, <b>Backspace</b> undoes, <b>Space</b> shuffles</p>
      <p class="twist">THE TWIST: you never get letters — you get <b>syllables</b>, and the tide decides which ones are gold. A word is only as good as the tide it rides.</p>
    </div>
    <button class="big-button" data-action="start">▶ &nbsp;START SIEGE</button>
    ${game.best > 0 ? `<p class="best-line">Best score so far: <b>${game.best}</b></p>` : '<p class="best-line">No score yet — be the first to besiege the board!</p>'}
  </div>`;
}

function playScreen(game) {
  const word = currentWord(game);
  const minutes = Math.floor(game.timeLeft / 60);
  const seconds = Math.floor(game.timeLeft % 60);
  const clock = `${minutes}:${String(seconds).padStart(2, '0')}`;
  const lowTime = game.timeLeft <= 10;
  return `
  <div class="screen play-screen">
    <header class="hud">
      <div class="hud-box"><span class="hud-label">ROUND</span><span class="hud-value">${game.round} / ${ROUNDS}</span></div>
      <div class="hud-box${lowTime ? ' urgent' : ''}"><span class="hud-label">TIME</span><span class="hud-value">${clock}</span></div>
      <div class="hud-box"><span class="hud-label">SCORE</span><span class="hud-value">${game.score}</span></div>
      <div class="hud-box"><span class="hud-label">WORDS</span><span class="hud-value">${game.found.length}</span></div>
    </header>
    <div class="tide-banner">🌊 TIDE IS IN: <b>${tideBadge(game)}</b> pay DOUBLE this round</div>
    <div class="bounty-bar">🏆 BOUNTY WORDS (+15): <b>${game.board.bountyWords.map((w) => w.toUpperCase()).join(' &nbsp;·&nbsp; ')}</b></div>
    <main class="board-area">
      <section class="tiles-wrap">
        <div class="word-bar${word === '' ? ' empty' : ''}">${word === '' ? 'Click tiles to build a word…' : word.toUpperCase()}</div>
        <div class="tile-grid">${game.board.tiles.map((tile) => tileHtml(game, tile)).join('')}</div>
        <div class="action-row">
          <button class="action submit" data-action="submit">✔ SUBMIT (Enter)</button>
          <button class="action" data-action="clear">✕ CLEAR</button>
          <button class="action" data-action="shuffle">⇄ SHUFFLE (Space)</button>
        </div>
        <p class="feedback ${game.feedback.kind}">${game.feedback.text}</p>
      </section>
      <aside class="side-panel">
        <h2>WORDS FOUND</h2>
        ${foundListHtml(game)}
        ${game.bestWord ? `<p class="best-word">Best word: <b>${game.bestWord.word.toUpperCase()}</b> (+${game.bestWord.points})</p>` : ''}
        <p class="hint">Tip: gold TIDE tiles pay double — build around them. Bounty words pay +15.</p>
      </aside>
    </main>
  </div>`;
}

function breakScreen(game) {
  return `
  <div class="screen break-screen">
    <p class="kicker">ROUND ${game.round - 1} DONE</p>
    <h1>Round ${game.round - 1}: +${game.lastRoundScore} pts</h1>
    <p class="tagline">Total score so far: <b>${game.score}</b> &nbsp;·&nbsp; words found: <b>${game.found.length}</b></p>
    <div class="rules-panel">
      <h2>THE TIDE TURNS</h2>
      <p class="tide-preview">Next round's gold syllables: <b>${tideBadge(game)}</b> — they pay DOUBLE.</p>
      <p class="tide-preview">Bounty words: <b>${game.board.bountyWords.map((w) => w.toUpperCase()).join(' · ')}</b> (+15 each)</p>
      <p>Fresh tiles are on the board. ${ROUND_SECONDS} seconds on the clock.</p>
    </div>
    <button class="big-button" data-action="continue">▶ &nbsp;ROUND ${game.round}</button>
  </div>`;
}

function overScreen(game) {
  const rows = game.roundScores.map((points, index) =>
    `<li>Round ${index + 1}: <b>+${points} pts</b></li>`).join('');
  const topWords = [...game.found].sort((a, b) => b.points - a.points).slice(0, 8);
  const extra = game.found.length - topWords.length;
  const words = game.found.length === 0
    ? '<p class="found-empty">No words found this game — the tide was cruel.</p>'
    : `<ul class="found-list">${topWords.map((entry) =>
      `<li>${entry.word.toUpperCase()} <b>+${entry.points}</b>${entry.bounty ? ' <span class="bounty-tag">BOUNTY</span>' : ''}</li>`).join('')}</ul>`
      + (extra > 0 ? `<p class="more-words">…and ${extra} more word${extra === 1 ? '' : 's'} this game</p>` : '');
  return `
  <div class="screen over-screen">
    <p class="kicker">THE SIEGE IS OVER</p>
    <h1>FINAL SCORE ${game.score}</h1>
    <p class="tagline">${game.found.length} word${game.found.length === 1 ? '' : 's'} found
      ${game.bestWord ? `· best word <b>${game.bestWord.word.toUpperCase()}</b> (+${game.bestWord.points})` : ''}</p>
    <div class="rules-panel">
      <div class="over-columns">
        <div>
          <h2>ROUND BY ROUND</h2>
          <ul class="round-list">${rows}</ul>
        </div>
        <div>
          <h2>TOP WORDS</h2>
          ${words}
        </div>
      </div>
    </div>
    <button class="big-button" data-action="start">↻ &nbsp;PLAY AGAIN</button>
    ${game.best > 0 ? `<p class="best-line">Best score so far: <b>${game.best}</b></p>` : ''}
  </div>`;
}

/** Paint the whole stage for the game's current screen. */
export function renderGame(stage, game) {
  if (game.screen === SCREEN_TITLE) stage.innerHTML = titleScreen(game);
  else if (game.screen === SCREEN_PLAY) stage.innerHTML = playScreen(game);
  else if (game.screen === SCREEN_BREAK) stage.innerHTML = breakScreen(game);
  else if (game.screen === SCREEN_OVER) stage.innerHTML = overScreen(game);
}
