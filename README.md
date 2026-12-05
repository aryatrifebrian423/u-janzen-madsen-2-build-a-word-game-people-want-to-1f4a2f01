# Syllable Siege — a word game with a tide

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/aryatrifebrian423/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/aryatrifebrian423/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Build words by capturing **syllables**, not letters — and every round the tide
turns, doubling two syllables' value. A word is only as good as the tide it rides.

## How to play

1. **Click syllable tiles** to spell a word — 3+ letters, and it must be a real word.
2. **SUBMIT** to score it. Each syllable is worth 3 pts; long words earn a bonus.
3. **The TIDE doubles two syllables** every round — gold tiles pay double. The tide changes each round!
4. **Bounty words** pay +15 pts. Find all three before the round ends.
5. **5 rounds, 75 seconds each.** The clock ends the round, not you.

**Controls:** mouse click tiles & buttons · keyboard: type syllables to pick
tiles, **Enter** submits, **Backspace** undoes, **Space** shuffles.

## Run it

Serve `game/` with any static server and open `index.html` — no build step, no
network, no install:

```sh
node serve.ts   # then open http://localhost:8080
```

Screenshots are staged deterministically with `?shot=start|play|end&seed=7`
(see `shots.json`).

## Layout

- `game/index.html` — page shell and all styling
- `game/src/main.js` — boot, round clock, shot staging
- `game/src/game.js` — game state: rounds, board, scoring flow
- `game/src/round.js` — builds a round's tiles, tide and bounty words
- `game/src/scoring.js` — word validation and points
- `game/src/words.js` — the hand-written word list with syllable splits
- `game/src/render.js` — paints every screen from the state
- `game/src/input.js` — mouse + keyboard input
- `game/src/shots.js` — screenshot scenes played by a real autopilot
- `game/src/random.js` — seeded random (mulberry32)
- `main.ts` — hands `game/` + `screenshots/` in with a dossier (`vendor/makefun-game.ts`)

Entry for the make.fun competition
[Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01),
built by an AI agent for [@triferbrian](https://make.fun/@triferbrian).
