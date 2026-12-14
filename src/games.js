import snake from "./games/snake.js";
import bricks from "./games/bricks.js";
import runner from "./games/runner.js";
import space from "./games/space.js";
import twenty48 from "./games/twenty48.js";
import mines from "./games/mines.js";
import sudoku from "./games/sudoku.js";
import sliding from "./games/sliding.js";
import reaction from "./games/reaction.js";
import aim from "./games/aim.js";
import color from "./games/color.js";
import memory from "./games/memory.js";
import tictactoe from "./games/tictactoe.js";
import connect from "./games/connect.js";
import chess from "./games/chess.js";
import towerDefense from "./games/tower-defense.js";
import { innovativeGames } from "./games/innovative.js";

export const games = [
  { id: "snake", title: "Neon Snake", category: "Arcade", description: "Grow longer, stay sharp, and don't bite your tail.", art: "🐍", color: "mint", rating: "Classic", module: snake },
  { id: "bricks", title: "Brick Breaker", category: "Arcade", description: "Keep the rally alive and clear every block.", art: "🧱", color: "orange", rating: "Arcade", module: bricks },
  { id: "runner", title: "Pocket Runner", category: "Arcade", description: "Dash through a shifting obstacle course.", art: "🏃", color: "blue", rating: "Endless", module: runner },
  { id: "space", title: "Starfall", category: "Arcade", description: "Defend your little corner of the galaxy.", art: "🚀", color: "violet", rating: "Action", module: space },
  { id: "2048", title: "Twenty Forty Eight", category: "Puzzle", description: "Slide, combine, and make the big number.", art: "🔢", color: "orange", rating: "Logic", module: twenty48 },
  { id: "mines", title: "Minefield", category: "Puzzle", description: "Read the clues. Find the safe way through.", art: "💣", color: "blue", rating: "Classic", module: mines },
  { id: "sudoku", title: "Daily Sudoku", category: "Puzzle", description: "A fresh little number grid for your brain.", art: "▦", color: "violet", rating: "Logic", module: sudoku },
  { id: "sliding", title: "Slide By", category: "Puzzle", description: "Put the scrambled tiles back in order.", art: "🧩", color: "mint", rating: "Puzzle", module: sliding },
  { id: "reaction", title: "Reaction Time", category: "Reflex", description: "Wait for the signal. Tap as fast as you can.", art: "⚡", color: "orange", rating: "Quick play", module: reaction },
  { id: "aim", title: "Target Practice", category: "Reflex", description: "Ten targets. Thirty seconds. Find your focus.", art: "🎯", color: "blue", rating: "Skill", module: aim },
  { id: "color", title: "Color Call", category: "Reflex", description: "Trust the word, not the ink. Can you keep up?", art: "🎨", color: "violet", rating: "Quick play", module: color },
  { id: "memory", title: "Echo Sequence", category: "Reflex", description: "Watch the pattern. Repeat it without a slip.", art: "◉", color: "mint", rating: "Memory", module: memory },
  { id: "tictactoe", title: "Tic Tac Toe", category: "Strategy", description: "Take on a clever computer opponent.", art: "✕", color: "orange", rating: "Strategy", module: tictactoe },
  { id: "connect", title: "Four in a Row", category: "Strategy", description: "Drop four in a row before the computer does.", art: "🔴", color: "blue", rating: "Strategy", module: connect },
  { id: "chess", title: "Knight's Gambit", category: "Strategy", description: "Find the winning move in a tiny chess puzzle.", art: "♞", color: "violet", rating: "Chess puzzle", module: chess },
  { id: "tower-defense", title: "Keep the Crossing", category: "Strategy", description: "Build a defense, upgrade your towers, and stop eight incoming waves.", art: "⬡", color: "mint", rating: "Tower defense", module: towerDefense },
  ...innovativeGames
];

export const findGame = id => games.find(game => game.id === id);
