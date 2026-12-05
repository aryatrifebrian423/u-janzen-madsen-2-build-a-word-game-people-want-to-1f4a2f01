// Boot and the one loop for Syllable Siege: the round clock ticks once a
// second, input is read on every action, and the renderer paints what is
// there. The game moves between four screens: title, play, round break and
// game over.
//
// ?seed=N fixes the boards and the tides. ?shot=start|play|end (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY } from './config.js';
import { createGame, tickClock } from './game.js';
import { createInput } from './input.js';
import { createRandom } from './random.js';
import { renderGame } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const stage = document.getElementById('stage');
const status = document.getElementById('status');
const game = createGame(createRandom(seed));

// A handle for automated tests (and nothing else): the live game object.
window.__syllableSiege = game;

// The stage is a fixed 1280x720 board, scaled to fit the window so the layout
// a screenshot shows is the layout every player sees.
function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
window.addEventListener('resize', fitStage);
fitStage();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

game.best = readBest();

// Screen readers (and anyone watching the page's text) hear the screen
// changes and each submitted word.
function announce(message) {
  status.textContent = message;
}

let lastFeedback = game.feedback.text;
function watchFeedback() {
  if (game.feedback.text !== lastFeedback) {
    lastFeedback = game.feedback.text;
    announce(game.feedback.text);
  }
}

function repaint() {
  renderGame(stage, game);
  if (game.screen === 'over' && game.score > game.best) {
    game.best = game.score;
    saveBest(game.best);
  }
  watchFeedback();
}

function runShot(name) {
  const scene = stageShot(name, game);
  game.screen = scene.screen;
  game.best = Math.max(game.best, scene.best);
  let painted = 0;
  function paint() {
    repaint();
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  createInput(stage, game, repaint);

  setInterval(() => {
    if (game.screen === 'play') {
      const ended = tickClock(game, 1);
      if (ended) announce(`Round over. Score ${game.score}.`);
      repaint();
    }
  }, 1000);

  announce('Syllable Siege. Press Enter or click Start to play.');
  repaint();
}

if (shot) runShot(shot);
else runGame();
