import { startScreen, make, touchButton } from "./shared.js";

export default function runner(mount, api) {
  let stop = null;
  startScreen(mount, api, {
    title: "Pocket Runner",
    description: "Jump over the incoming blocks and keep your streak alive. Tap the field, press Space, or use the jump button.",
    mark: "🏃",
    note: "TAP TO JUMP · THE PACE PICKS UP",
    onStart: () => {
      const wrap = make("div", "play-area");
      const canvas = make("canvas", "canvas-game");
      const jump = touchButton("JUMP", () => doJump(), "wide");
      wrap.append(canvas, jump); mount.append(wrap);
      const ctx = canvas.getContext("2d");
      let w = 520, h = 245, y = 0, vy = 0, obstacles = [], score = 0, speed = 3.2, ended = false, frame = 0, last = 0, spawn = 0;
      const resize = () => { const s = Math.min(1, (mount.clientWidth - 8) / w); canvas.style.width = `${w*s}px`; canvas.style.height = `${h*s}px`; canvas.width = w*2; canvas.height = h*2; ctx.setTransform(2,0,0,2,0,0); };
      function doJump() { if (ended) return; if (y === 0) { vy = 9; api.sound(390); } }
      function input(e) { if (e.code === "Space" || e.key === "ArrowUp") { e.preventDefault(); doJump(); } }
      canvas.addEventListener("pointerdown", doJump); window.addEventListener("keydown", input);
      function draw() {
        ctx.fillStyle = "#0e0c13"; ctx.fillRect(0,0,w,h);
        ctx.strokeStyle = "#302a36"; ctx.beginPath(); ctx.moveTo(0,208); ctx.lineTo(w,208); ctx.stroke();
        ctx.fillStyle = "#b89aff"; ctx.fillRect(72, 179-y, 25, 29);
        ctx.fillStyle = "#ff9a67"; obstacles.forEach(o => ctx.fillRect(o.x, 208-o.h, o.w, o.h));
        ctx.fillStyle = "#a9a2b0"; ctx.font = "11px monospace"; ctx.fillText(`DISTANCE ${score}`, 12, 19);
        ctx.fillStyle = "#8b8199"; for (let i=0;i<5;i++) { const x=(i*130-(score*1.5)%130); ctx.fillRect(x,42+i%2*28,22,1); }
      }
      function loop(t) {
        if (ended) return;
        frame = requestAnimationFrame(loop);
        if (api.hidden) return;
        const dt = last ? Math.min((t-last)/16.7,2) : 1; last=t;
        if (y > 0 || vy > 0) { y += vy*dt; vy -= .56*dt; if(y<0){y=0;vy=0;} }
        spawn -= dt;
        if (spawn <= 0) { obstacles.push({x:w+8,w:18+Math.random()*15,h:24+Math.random()*30}); spawn = Math.max(45, 80 - speed*5) + Math.random()*35; }
        obstacles.forEach(o => o.x -= speed*dt); obstacles = obstacles.filter(o => o.x > -40);
        const hit = obstacles.some(o => o.x < 97 && o.x+o.w > 72 && y < o.h-3);
        if (hit) { ended=true; api.finish({score}); draw(); return; }
        score += Math.max(1, Math.floor(dt)); speed = Math.min(7.5, 3.2 + score/380); api.setScore(score);
        draw();
      }
      const observer = new ResizeObserver(resize); observer.observe(mount); resize(); frame=requestAnimationFrame(loop);
      stop=()=>{ended=true;cancelAnimationFrame(frame);observer.disconnect();canvas.removeEventListener("pointerdown",doJump);window.removeEventListener("keydown",input);};
    }
  });
  return () => stop?.();
}
