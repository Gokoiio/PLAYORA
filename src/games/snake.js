import { startScreen, make, touchButton } from "./shared.js";

export default function snake(mount, api) {
  let stop = null;
  startScreen(mount, api, {
    title: "Neon Snake",
    description: "Eat the glowing dots, grow your tail, and keep moving. Use the arrow keys or the touch pad.",
    mark: "🐍",
    onStart: () => {
      const wrap = make("div", "play-area");
      const canvas = make("canvas", "canvas-game");
      canvas.width = canvas.height = 360;
      canvas.setAttribute("aria-label", "Snake game board");
      wrap.append(canvas);
      const pad = make("div", "touch-pad");
      pad.append(make("span"), touchButton("↑", () => turn(0, -1)), make("span"));
      pad.append(touchButton("←", () => turn(-1, 0)), touchButton("↓", () => turn(0, 1)), touchButton("→", () => turn(1, 0)));
      wrap.append(pad);
      mount.append(wrap);
      const ctx = canvas.getContext("2d");
      let snake = [{ x: 8, y: 9 }, { x: 7, y: 9 }, { x: 6, y: 9 }];
      let direction = { x: 1, y: 0 }, queued = direction, food = { x: 12, y: 9 }, score = 0, ended = false, moves = 0;
      function turn(x, y) {
        if (x + queued.x === 0 && y + queued.y === 0) return;
        queued = { x, y };
      }
      function placeFood() {
        do { food = { x: Math.floor(Math.random() * 18), y: Math.floor(Math.random() * 18) }; }
        while (snake.some(part => part.x === food.x && part.y === food.y));
      }
      function draw() {
        ctx.fillStyle = "#0e0c13"; ctx.fillRect(0, 0, 360, 360);
        ctx.strokeStyle = "#1a1720"; ctx.lineWidth = 1;
        for (let i = 0; i <= 360; i += 20) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 360); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(360, i); ctx.stroke(); }
        ctx.fillStyle = "#ff9a67"; ctx.shadowColor = "#ff9a67"; ctx.shadowBlur = 12; ctx.beginPath(); ctx.arc(food.x * 20 + 10, food.y * 20 + 10, 7, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
        snake.forEach((part, i) => { ctx.fillStyle = i ? "#6abf92" : "#b3f0cb"; ctx.fillRect(part.x * 20 + 2, part.y * 20 + 2, 16, 16); });
      }
      function tick() {
        if (ended || api.hidden) return;
        moves++;
        if (moves % Math.max(3, 7 - Math.floor(score / 50)) !== 0) return;
        direction = queued;
        const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };
        if (head.x < 0 || head.x >= 18 || head.y < 0 || head.y >= 18 || snake.some(part => part.x === head.x && part.y === head.y)) {
          ended = true; api.finish({ score }); return;
        }
        snake.unshift(head);
        if (head.x === food.x && head.y === food.y) { score += 10; api.setScore(score); api.sound(640); placeFood(); }
        else snake.pop();
        draw();
      }
      function key(event) {
        const map = { ArrowUp: [0,-1], ArrowDown: [0,1], ArrowLeft: [-1,0], ArrowRight: [1,0], w: [0,-1], s: [0,1], a: [-1,0], d: [1,0] };
        if (map[event.key]) { event.preventDefault(); turn(...map[event.key]); }
      }
      window.addEventListener("keydown", key);
      draw();
      const interval = setInterval(tick, 50);
      stop = () => { ended = true; clearInterval(interval); window.removeEventListener("keydown", key); };
    }
  });
  return () => stop?.();
}
