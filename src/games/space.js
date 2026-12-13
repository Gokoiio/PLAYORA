import { startScreen, make, touchButton } from "./shared.js";

export default function space(mount, api) {
  let stop = null;
  startScreen(mount, api, {
    title: "Starfall",
    description: "Pilot your ship and shoot down the falling drones. Move with touch or arrows; tap the screen to fire.",
    mark: "🚀",
    note: "MOVE AND FIRE · SURVIVE THE WAVE",
    onStart: () => {
      const wrap = make("div", "play-area");
      const canvas = make("canvas", "canvas-game");
      const fire = touchButton("FIRE", () => { firing = true; setTimeout(() => firing=false, 120); }, "wide");
      wrap.append(canvas, fire); mount.append(wrap);
      const ctx=canvas.getContext("2d");
      let w=500,h=310, player={x:250,y:270}, shots=[], enemies=[], score=0, lives=3, ended=false, frame=0, last=0, spawn=0, firing=false, pointerDown=false;
      const resize=()=>{const s=Math.min(1,(mount.clientWidth-8)/w);canvas.style.width=`${w*s}px`;canvas.style.height=`${h*s}px`;canvas.width=w*2;canvas.height=h*2;ctx.setTransform(2,0,0,2,0,0);};
      function point(e){const r=canvas.getBoundingClientRect();player.x=Math.max(15,Math.min(w-15,(e.clientX-r.left)/r.width*w));}
      function pointerDownHandler(e){pointerDown=true;point(e);firing=true;}
      function pointerMoveHandler(e){if(pointerDown)point(e);}
      function pointerUpHandler(){pointerDown=false;firing=false;}
      canvas.addEventListener("pointerdown",pointerDownHandler); canvas.addEventListener("pointermove",pointerMoveHandler);
      window.addEventListener("pointerup",pointerUpHandler);
      function keydown(e){if(["ArrowLeft","ArrowRight"," "].includes(e.key))e.preventDefault();if(e.key==="ArrowLeft")left=true;if(e.key==="ArrowRight")right=true;if(e.key===" ")firing=true;}
      function keyup(e){if(e.key==="ArrowLeft")left=false;if(e.key==="ArrowRight")right=false;if(e.key===" ")firing=false;}
      let left=false,right=false,shotTimer=0;
      window.addEventListener("keydown",keydown);window.addEventListener("keyup",keyup);
      function draw(){
        ctx.fillStyle="#0e0c13";ctx.fillRect(0,0,w,h);
        for(let i=0;i<38;i++){const x=(i*83+score*2)%w,y=(i*47+score*.4)%h;ctx.fillStyle=i%5?"#514963":"#b89aff";ctx.fillRect(x,y,1.5,1.5);}
        ctx.fillStyle="#9f88df";ctx.beginPath();ctx.moveTo(player.x,player.y-15);ctx.lineTo(player.x-12,player.y+13);ctx.lineTo(player.x,player.y+7);ctx.lineTo(player.x+12,player.y+13);ctx.closePath();ctx.fill();
        ctx.fillStyle="#8edfff";shots.forEach(s=>ctx.fillRect(s.x-2,s.y-6,4,10));
        enemies.forEach(e=>{ctx.fillStyle="#ff8b79";ctx.beginPath();ctx.arc(e.x,e.y,e.r,0,Math.PI*2);ctx.fill();ctx.fillStyle="#ffd0aa";ctx.fillRect(e.x-3,e.y-2,2,2);ctx.fillRect(e.x+2,e.y-2,2,2);});
        ctx.fillStyle="#a9a2b0";ctx.font="11px monospace";ctx.fillText(`HULL ${lives}`,12,19);ctx.fillText(`WAVE ${Math.floor(score/100)+1}`,w-82,19);
      }
      function loop(t){
        if(ended)return;frame=requestAnimationFrame(loop);if(api.hidden)return;
        const dt=last?Math.min((t-last)/16.7,2):1;last=t;
        if(left)player.x=Math.max(15,player.x-4*dt);if(right)player.x=Math.min(w-15,player.x+4*dt);
        shotTimer-=dt;if(firing&&shotTimer<=0){shots.push({x:player.x,y:player.y-15});shotTimer=10;api.sound(520,.035);}
        shots.forEach(s=>s.y-=7*dt);shots=shots.filter(s=>s.y>0);
        spawn-=dt;if(spawn<=0){enemies.push({x:25+Math.random()*(w-50),y:-15,r:10+Math.random()*5,speed:1.1+Math.random()*1.1+score/700});spawn=Math.max(24,62-score/35);}
        enemies.forEach(e=>e.y+=e.speed*dt);
        for(const e of enemies){const hit=shots.findIndex(s=>Math.hypot(s.x-e.x,s.y-e.y)<e.r+3);if(hit>=0){shots.splice(hit,1);e.dead=true;score+=10;api.setScore(score);api.sound(760,.05);}}
        enemies=enemies.filter(e=>{if(e.dead)return false;if(e.y>h+10||Math.hypot(e.x-player.x,e.y-player.y)<e.r+10){if(!e.dead){lives--;e.dead=true;}return false;}return true;});
        if(lives<=0){ended=true;api.finish({score});}draw();
      }
      const observer=new ResizeObserver(resize);observer.observe(mount);resize();frame=requestAnimationFrame(loop);
      stop=()=>{ended=true;cancelAnimationFrame(frame);observer.disconnect();canvas.removeEventListener("pointerdown",pointerDownHandler);canvas.removeEventListener("pointermove",pointerMoveHandler);window.removeEventListener("pointerup",pointerUpHandler);window.removeEventListener("keydown",keydown);window.removeEventListener("keyup",keyup);};
    }
  });
  return () => stop?.();
}
