import { startScreen, make } from "./shared.js";

export default function aim(mount,api){
  let stop=null;
  startScreen(mount,api,{
    title:"Target Practice",
    description:"Tap the target before it jumps to a new spot. You have 30 seconds to land as many hits as you can.",
    mark:"◎",
    note:"TOUCH OR CLICK THE TARGET",
    onStart:()=>{
      const wrap=make("div","play-area"),strip=make("div","score-strip"),field=make("div","target-field"),status=make("div","game-status");
      wrap.append(strip,field,status);mount.append(wrap);
      let score=0,remaining=30,ended=false,timer=null,target;
      function moveTarget(){
        target?.remove();target=make("button","target-dot");target.type="button";target.setAttribute("aria-label","Hit target");
        const x=8+Math.random()*Math.max(1,field.clientWidth-58),y=8+Math.random()*Math.max(1,field.clientHeight-58);
        target.style.left=`${x}px`;target.style.top=`${y}px`;target.addEventListener("pointerdown",e=>{e.stopPropagation();if(ended)return;score++;api.setScore(score);api.sound(550+score*8,.035);moveTarget();});field.append(target);
      }
      strip.textContent=`${remaining} seconds · ${score} hits`;
      moveTarget();
      timer=setInterval(()=>{if(ended)return;if(!api.hidden){remaining--;strip.textContent=`${remaining} seconds · ${score} hits`;if(remaining<=0){ended=true;status.textContent=`${score} targets hit`;api.finish({score,won:score>=15});clearInterval(timer);target.remove();}}},1000);
      stop=()=>{ended=true;clearInterval(timer);};
    }
  });
  return()=>stop?.();
}
