import { startScreen, make, randomInt } from "./shared.js";

const configs = [
  ["orbit-weaver", "Orbit Weaver", "Arcade", "Link the glowing node that completes the orbit chain.", "☀", ["◇", "○", "✦", "◆"]],
  ["prism-shift", "Prism Shift", "Puzzle", "Mix the two colored shards to reach the shown prism.", "◆", ["RED", "BLUE", "GOLD", "VOID"]],
  ["pattern-pulse", "Pattern Pulse", "Reflex", "Choose the tile that breaks the repeating pulse.", "◉", ["●", "○", "●", "○"]],
  ["ghost-garden", "Ghost Garden", "Puzzle", "Find the plant that differs from the spirits around it.", "♧", ["🌱", "🍄", "🌿", "🌸"]],
  ["gravity-tap", "Gravity Tap", "Arcade", "Tap the objects that are drifting toward the bright core.", "◎", ["←", "→", "↑", "↓"]],
  ["color-compass", "Color Compass", "Reflex", "Follow the compass direction, ignoring the ink color.", "✣", ["N", "E", "S", "W"]],
  ["signal-chain", "Signal Chain", "Strategy", "Relay the signal to the next matching terminal.", "⌁", ["A", "B", "C", "D"]],
  ["crystal-vault", "Crystal Vault", "Puzzle", "Open the vault by selecting the crystal with the odd shape.", "♦", ["◆", "◆", "◆", "◇"]],
  ["tempo-tile", "Tempo Tile", "Reflex", "Catch the one tile moving on the opposite beat.", "♫", ["1", "2", "3", "4"]],
  ["rune-relay", "Rune Relay", "Strategy", "Choose the rune that continues the ancient sequence.", "ᛉ", ["Ⅰ", "Ⅱ", "Ⅲ", "Ⅳ"]],
  ["petal-path", "Petal Path", "Puzzle", "Trace only the petals that point toward the sun.", "❀", ["↖", "↗", "←", "→"]],
  ["shadow-sort", "Shadow Sort", "Puzzle", "Match each light shape with its correct shadow.", "◐", ["◻", "◯", "△", "◇"]],
  ["magnet-maze", "Magnet Maze", "Arcade", "Pull toward the matching charge and avoid the rest.", "+", ["+", "-", "+", "-"]],
  ["echo-orchard", "Echo Orchard", "Reflex", "Remember which fruit is newest in the orchard.", "●", ["APPLE", "PEAR", "PLUM", "FIG"]],
  ["star-cartographer", "Star Cartographer", "Strategy", "Chart the star that makes a perfectly balanced constellation.", "✦", ["A1", "B2", "C3", "D4"]],
  ["pocket-alchemy", "Pocket Alchemy", "Puzzle", "Combine the ingredients to reveal the missing element.", "⚗", ["AIR", "FIRE", "WATER", "EARTH"]],
  ["cloud-courier", "Cloud Courier", "Arcade", "Deliver to the cloud with the strongest matching wind.", "☁", ["N", "E", "S", "W"]],
  ["circuit-bloom", "Circuit Bloom", "Strategy", "Complete the circuit with the node opposite the spark.", "⌘", ["○", "○", "□", "□"]],
  ["time-crystal", "Time Crystal", "Puzzle", "Freeze the crystal showing the next hour in sequence.", "⌛", ["3", "6", "9", "12"]],
  ["meteor-math", "Meteor Math", "Arcade", "Intercept the meteor whose number completes the sum.", "☄", ["7", "8", "9", "10"]]
];

function createInnovativeGame(config) {
  const [id, title, category, instruction, mark, baseItems] = config;
  return function innovativeGame(mount, api) {
    let stop = null;
    startScreen(mount, api, {
      title,
      description: `${instruction} Clear 8 short rounds without a miss.`,
      mark,
      note: "ORIGINAL QUICK-PLAY CHALLENGE",
      onStart: () => {
        const wrap = make("div", "innovative-game");
        const prompt = make("div", "innovative-prompt");
        const board = make("div", "innovative-grid");
        const status = make("div", "game-status");
        wrap.append(prompt, board, status);
        mount.append(wrap);

        let round = 0;
        let answer = 0;
        let ended = false;

        function nextRound() {
          if (ended) return;
          board.innerHTML = "";
          answer = randomInt(baseItems.length);
          prompt.textContent = round === 0
            ? instruction
            : `${instruction}  Round ${round + 1} of 8`;
          status.textContent = `${round} / 8 aligned`;

          baseItems.forEach((item, index) => {
            const button = make("button", "innovative-tile", item);
            button.type = "button";
            button.setAttribute("aria-label", `${title} option ${index + 1}`);
            button.style.setProperty("--tile-delay", `${index * 45}ms`);
            if (round > 2 && index === answer) button.classList.add("moving-target");
            button.addEventListener("click", () => choose(index));
            board.append(button);
          });
        }

        function choose(index) {
          if (ended) return;
          if (index !== answer) {
            ended = true;
            status.textContent = `The pattern shifted · ${round} rounds aligned`;
            api.setScore(round);
            api.sound(160, 0.12, "triangle");
            api.finish({ score: round });
            return;
          }

          round++;
          api.setScore(round);
          api.sound(440 + round * 38, 0.05);
          if (round >= 8) {
            ended = true;
            status.textContent = "Pattern mastered!";
            api.finish({ score: round, won: true });
            return;
          }
          nextRound();
        }

        nextRound();
        stop = () => { ended = true; };
      }
    });

    return () => stop?.();
  };
}

export const innovativeGames = configs.map((config) => ({
  id: config[0],
  title: config[1],
  category: config[2],
  description: config[3],
  art: config[4],
  color: ["mint", "violet", "orange", "blue"][configs.indexOf(config) % 4],
  rating: "New",
  module: createInnovativeGame(config)
}));
