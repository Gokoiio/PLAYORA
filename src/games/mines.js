import { startScreen, make, touchButton, randomInt } from "./shared.js";

export default function mines(mount, api) {
  let stop = null;
  startScreen(mount, api, {
    title: "Minefield",
    description: "Reveal every safe square without hitting a mine. Numbers show how many mines touch that square.",
    mark: "✹",
    note: "8 × 8 FIELD · 10 MINES · TAP FLAG MODE TO MARK",
    onStart: () => {
      const wrap=make("div","play-area"),board=make("div","game-grid-board"),controls=make("div","game-controls"),status=make("div","game-status");
      board.style.gridTemplateColumns="repeat(8, min(9vw, 38px))";
      const flag=touchButton("⚑ Flag mode: off",()=>{flagMode=!flagMode;flag.textContent=`⚑ Flag mode: ${flagMode?"on":"off"}`;},"wide");
      controls.append(flag);wrap.append(board,controls,status);mount.append(wrap);
      const size=8,mineCount=10;
      let cells=Array.from({length:size*size},()=>({mine:false,open:false,flag:false,count:0})),started=false,ended=false,flagMode=false,opened=0,firstCell=-1;
      function neighbors(i){const x=i%size,y=Math.floor(i/size),out=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=x+dx,ny=y+dy;if((dx||dy)&&nx>=0&&nx<size&&ny>=0&&ny<size)out.push(ny*size+nx);}return out;}
      function seed(safe){let placed=0;while(placed<mineCount){const i=randomInt(size*size);if(i===safe||cells[i].mine)continue;cells[i].mine=true;placed++;}cells.forEach((c,i)=>c.count=neighbors(i).filter(n=>cells[n].mine).length);started=true;}
      function reveal(i){if(ended||cells[i].open||cells[i].flag)return;if(!started)seed(i);const c=cells[i];c.open=true;opened++;if(c.mine){ended=true;cells.forEach(c=>{if(c.mine)c.open=true;});api.finish({score:opened});status.textContent="A mine. Try another field.";paint();return;}if(!c.count)neighbors(i).forEach(reveal);api.setScore(opened);if(opened===size*size-mineCount){ended=true;api.finish({score:opened,won:true});status.textContent="All clear. Beautifully done.";}api.sound(420,.035);paint();}
      function toggle(i){if(ended||cells[i].open)return;if(flagMode){cells[i].flag=!cells[i].flag;api.sound(260,.025);paint();}else reveal(i);}
      function paint(){board.innerHTML="";cells.forEach((c,i)=>{const b=touchButton(c.flag?"⚑":c.open?(c.mine?"✹":c.count||""):"",()=>toggle(i),"tile");b.style.width="min(9vw,38px)";b.style.height="min(9vw,38px)";b.style.fontSize="13px";if(c.open){b.style.background=c.mine?"#743e46":"#292431";b.style.color=["","#8db9ff","#91e2ba","#ff9a67","#c19aff","#e987c5","#8ce0d4","#fff","#d5c6e7"][c.count]||"#fff";}else if(c.flag){b.style.color="#ff9a67";}board.append(b);});status.textContent=`${mineCount} mines · ${opened} safe squares found`;}
      board.addEventListener("contextmenu",e=>{e.preventDefault();const button=e.target.closest("button");if(button){const i=[...board.children].indexOf(button);if(i>=0&&!cells[i].open){cells[i].flag=!cells[i].flag;paint();}}});
      paint();stop=()=>{ended=true;};
    }
  });
  return () => stop?.();
}
