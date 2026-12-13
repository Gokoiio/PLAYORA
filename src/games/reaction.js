import { startScreen, make } from "./shared.js";

export default function reaction(mount,api){
  let stop=null;
  startScreen(mount,api,{
    title:"Reaction Time",
    description:"Wait until the red field turns green, then tap it as quickly as you can. A jump-start is a false start.",
    mark:"⚡",
    note:"ONE SHOT · NO PRACTICE COUNTDOWN",
    onStart:()=>{
      const wrap=make("div","play-area"),field=make("button","reaction-field"),status=make("div","game-status");
      field.type="button";wrap.append(field,status);mount.append(wrap);
      let phase="wait",timeout=null,ended=false,readyAt=0;
      function label(text){field.innerHTML=`<p>${text}</p>`;}
      function scheduleSignal(){
        clearTimeout(timeout);
        phase="wait";field.classList.remove("ready");field.classList.add("waiting");label("Hold… don’t tap yet.");
        timeout=setTimeout(()=>{if(ended||document.hidden)return;phase="ready";readyAt=performance.now();field.classList.remove("waiting");field.classList.add("ready");label("NOW! TAP!");api.sound(880,.09);},1200+Math.random()*2400);
      }
      function tap(){
        if(ended)return;
        if(phase==="wait"){clearTimeout(timeout);ended=true;field.classList.remove("waiting");label("Too soon! Wait for green next time.");status.textContent="False start";api.finish({score:0});}
        else if(phase==="ready"){ended=true;const ms=Math.round(performance.now()-readyAt),score=Math.max(1,1000-ms);field.classList.remove("ready");label(`${ms} ms — ${ms<220?"Lightning fast.":"Nice reflexes."}`);status.textContent="Reaction recorded";api.setScore(score);api.sound(700,.08);api.finish({score,won:true});}
      }
      field.addEventListener("click",tap);
      function visibility(){if(document.hidden){clearTimeout(timeout);phase="wait";field.classList.remove("ready");field.classList.add("waiting");label("Paused — come back when you’re ready.");}else if(!ended)scheduleSignal();}
      document.addEventListener("visibilitychange",visibility);
      scheduleSignal();
      stop=()=>{ended=true;clearTimeout(timeout);document.removeEventListener("visibilitychange",visibility);};
    }
  });
  return()=>stop?.();
}
