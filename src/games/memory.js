import { startScreen, make, touchButton } from "./shared.js";

const colors=["#bc86ed","#55a7e8","#69cb91","#f0a75e"];
export default function memory(mount,api){
  let stop=null;
  startScreen(mount,api,{
    title:"Echo Sequence",
    description:"Watch the glowing sequence and repeat it in the same order. Each round adds one more beat.",
    mark:"◉",
    note:"8 BEATS TO MASTER · WATCH CLOSELY",
    onStart:()=>{
      const wrap=make("div","play-area"),pad=make("div","sequence-pad"),status=make("div","game-status");
      wrap.append(pad,status);mount.append(wrap);
      const buttons=colors.map((color,i)=>{const b=touchButton("",()=>tap(i));b.style.background=color;b.setAttribute("aria-label",`Sequence pad ${i+1}`);pad.append(b);return b;});
      let sequence=[],at=0,round=0,locked=true,ended=false,timers=[];
      function light(i,duration=320){buttons[i].classList.add("lit");const t=setTimeout(()=>buttons[i].classList.remove("lit"),duration);timers.push(t);}
      function play(addBeat=true){locked=true;at=0;status.textContent=`Watch · ${round+1} beat${round?"s":""}`;if(addBeat)sequence.push(Math.floor(Math.random()*4));sequence.forEach((v,i)=>{const t=setTimeout(()=>light(v,340),550+i*620);timers.push(t);});const unlock=setTimeout(()=>{locked=false;status.textContent="Your turn";},550+sequence.length*620);timers.push(unlock);}
      function tap(i){if(locked||ended)return;light(i,180);if(sequence[at]!==i){ended=true;status.textContent=`Sequence broken · ${round} rounds`;api.finish({score:round});api.sound(160,.11,"triangle");return;}at++;api.sound(350+i*110,.04);if(at===sequence.length){round++;api.setScore(round);if(round>=8){ended=true;status.textContent="Perfect memory!";api.finish({score:round,won:true});}else{locked=true;status.textContent="Perfect — next round";const t=setTimeout(play,650);timers.push(t);}}}
      function visibility(){if(document.hidden){locked=true;timers.forEach(clearTimeout);buttons.forEach(b=>b.classList.remove("lit"));}else if(!ended)play(sequence.length===0);}
      document.addEventListener("visibilitychange",visibility);
      const first=setTimeout(play,450);timers.push(first);
      stop=()=>{ended=true;timers.forEach(clearTimeout);document.removeEventListener("visibilitychange",visibility);};
    }
  });
  return()=>stop?.();
}
