# PLAYORA

Playora is a free browser arcade of 36 quick, touch-friendly mini-games. It uses vanilla JavaScript modules and CSS, with no build step, account, or external game service.

## Run locally

Serve this directory with any static HTTP server. For example:

```sh
python3 -m http.server 4173
```

Then open `http://localhost:4173`. The app uses ES modules, so open it through a local web server rather than directly as a `file://` URL.

## Games

- **Arcade:** Neon Snake, Brick Breaker, Pocket Runner, Starfall
- **Puzzle:** Twenty Forty Eight, Minefield, Daily Sudoku, Slide By
- **Reflex:** Reaction Time, Target Practice, Color Call, Echo Sequence
- **Strategy:** Tic Tac Toe, Four in a Row, Knight's Gambit, Keep the Crossing (tower defense)
- **New:** Orbit Weaver, Prism Shift, Pattern Pulse, Ghost Garden, Gravity Tap, Color Compass, Signal Chain, Crystal Vault, Tempo Tile, Rune Relay, Petal Path, Shadow Sort, Magnet Maze, Echo Orchard, Star Cartographer, Pocket Alchemy, Cloud Courier, Circuit Bloom, Time Crystal, Meteor Math

Each game is an independent module in `src/games/`. The central registry, shared game shell, local progress storage, and reusable UI live in `src/`.

## Controls and progress

Games support touch input; keyboard controls are available where useful. Sound can be muted from the in-game toolbar. Best scores, play counts, favorites, recently played games, playtime, and achievements are stored locally in the browser with `localStorage`.
