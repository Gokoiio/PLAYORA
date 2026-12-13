import { startScreen, make, touchButton, randomInt } from "./shared.js";

const colors=[["RED","#ff6868"],["BLUE","#6e9eff"],["GREEN","#6ed49d"],["YELLOW","#f3ce63"],["PURPLE","#c493ff"],["ORANGE","#ff995f"]];
export default function colorMatch(mount,api){
  let stop=null;
  startScreen(mount,api,{
    title:"Color Call",
    description:"Read the word on the screen, then tap the color it spells — ignore the ink color. Get 10 right in a row.",
    mark:"◉",
    note:"THE WORD IS THE ANSWER, NOT ITS INK",
    onStart:()=>{
      const wrap=make("div","play-area"),label=make("div","reaction-field"),buttons=make("div","game-controls"),status=make("div","game-status");
      label.style.minHeight="120px";wrap.append(label,buttons,status);mount.append(wrap);
      let round=0,answer=0,ended=false;
      function next(){
        answer=randomInt(colors.length);let ink=randomInt(colors.length);if(ink===answer)ink=(ink+1+randomInt(colors.length-1))%colors.length;
        label.innerHTML=`<p style="font-size:${round>5?30:37}px;color:${colors[ink][1]};letter-spacing:.08em">${colors[answer][0]}</p>`;
        status.textContent=`${round} / 10 correct`;
      }
      colors.forEach(([name,hex],i)=>{const b=touchButton(name,()=>{},"wide");b.style.color=hex;b.addEventListener("click",()=>{if(ended)return;if(i!==answer){ended=true;status.textContent=`Not quite — ${round} correct.`;api.finish({score:round});api.sound(180,.1,"triangle");return;}round++;api.setScore(round);api.sound(440+round*35,.045);if(round===10){ended=true;status.textContent="Ten in a row!";api.finish({score:round,won:true});}else next();});buttons.append(b);});
      next();stop=()=>{ended=true;};
    }
  });
  return()=>stop?.();
}
