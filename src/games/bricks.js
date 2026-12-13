import { startScreen, make } from "./shared.js";

export default function bricks(mount, api) {
  let stop = null;
  startScreen(mount, api, {
    title: "Brick Breaker",
    description: "Move your paddle to keep the ball in play. Clear every block before your three lives run out.",
    mark: "▥",
    note: "DRAG OR MOVE YOUR FINGER TO STEER",
    onStart: () => {
      const wrap = make("div", "play-area");
      const canvas = make("canvas", "canvas-game");
      wrap.append(canvas); mount.append(wrap);
      const ctx = canvas.getContext("2d");
      let w = 500, h = 300, paddle = { x: 220, y: 274, w: 70, h: 9 }, ball = { x: 250, y: 252, dx: 2.4, dy: -3 }, score = 0, lives = 3, ended = false;
      const bricks = [];
      for (let row = 0; row < 5; row++) for (let col = 0; col < 9; col++) bricks.push({ x: 17 + col * 52, y: 30 + row * 25, alive: true, color: ["#b89aff", "#84baff", "#ff9a67", "#8ce0b1", "#e987c5"][row] });
      const resize = () => {
        const scale = Math.min(1, (mount.clientWidth - 8) / 500);
        canvas.style.width = `${500 * scale}px`; canvas.style.height = `${300 * scale}px`;
        canvas.width = 1000; canvas.height = 600; ctx.setTransform(2, 0, 0, 2, 0, 0);
      };
      function move(event) {
        const rect = canvas.getBoundingClientRect();
        paddle.x = Math.max(0, Math.min(500 - paddle.w, (event.clientX - rect.left) / rect.width * 500 - paddle.w / 2));
      }
      canvas.addEventListener("pointermove", move);
      canvas.addEventListener("pointerdown", move);
      let left = false, right = false;
      function keydown(event) { if (["ArrowLeft","ArrowRight"].includes(event.key)) event.preventDefault(); if (event.key === "ArrowLeft" || event.key === "a") left = true; if (event.key === "ArrowRight" || event.key === "d") right = true; }
      function keyup(event) { if (event.key === "ArrowLeft" || event.key === "a") left = false; if (event.key === "ArrowRight" || event.key === "d") right = false; }
      window.addEventListener("keydown", keydown); window.addEventListener("keyup", keyup);
      function draw() {
        ctx.fillStyle = "#0e0c13"; ctx.fillRect(0, 0, w, h);
        bricks.forEach(brick => { if (!brick.alive) return; ctx.fillStyle = brick.color; ctx.fillRect(brick.x, brick.y, 43, 14); });
        ctx.fillStyle = "#b89aff"; ctx.fillRect(paddle.x, paddle.y, paddle.w, paddle.h);
        ctx.fillStyle = "#f4eaff"; ctx.shadowColor = "#b89aff"; ctx.shadowBlur = 12; ctx.beginPath(); ctx.arc(ball.x, ball.y, 6, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
        ctx.fillStyle = "#b7afbf"; ctx.font = "12px monospace"; ctx.fillText(`LIVES ${lives}`, 420, 20);
      }
      let frame = 0;
      function loop() {
        if (ended || api.hidden) { if (!ended) frame = requestAnimationFrame(loop); return; }
        if (left) paddle.x = Math.max(0, paddle.x - 5);
        if (right) paddle.x = Math.min(w - paddle.w, paddle.x + 5);
        ball.x += ball.dx; ball.y += ball.dy;
        if (ball.x < 7 || ball.x > w - 7) ball.dx *= -1;
        if (ball.y < 8) ball.dy = Math.abs(ball.dy);
        if (ball.dy > 0 && ball.y + 6 >= paddle.y && ball.y < paddle.y + paddle.h && ball.x > paddle.x - 5 && ball.x < paddle.x + paddle.w + 5) {
          ball.dy = -Math.abs(ball.dy); ball.dx = ((ball.x - (paddle.x + paddle.w / 2)) / (paddle.w / 2)) * 3.8; api.sound(480);
        }
        const hit = bricks.find(brick => brick.alive && ball.x > brick.x - 6 && ball.x < brick.x + 49 && ball.y > brick.y - 6 && ball.y < brick.y + 20);
        if (hit) { hit.alive = false; ball.dy *= -1; score += 10; api.setScore(score); api.sound(720); if (!bricks.some(item => item.alive)) { ended = true; api.finish({ score, won: true }); } }
        if (ball.y > h + 8) {
          lives--; if (lives <= 0) { ended = true; api.finish({ score }); }
          else { ball = { x: 250, y: 252, dx: 2.4 * (Math.random() > .5 ? 1 : -1), dy: -3 }; }
        }
        draw(); frame = requestAnimationFrame(loop);
      }
      const observer = new ResizeObserver(resize); observer.observe(mount); resize(); draw(); frame = requestAnimationFrame(loop);
      stop = () => { ended = true; cancelAnimationFrame(frame); observer.disconnect(); canvas.removeEventListener("pointermove", move); canvas.removeEventListener("pointerdown", move); window.removeEventListener("keydown", keydown); window.removeEventListener("keyup", keyup); };
    }
  });
  return () => stop?.();
}
