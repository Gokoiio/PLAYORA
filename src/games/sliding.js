import { startScreen, make, touchButton, randomInt } from "./shared.js";

export default function sliding(mount, api) {
  let stop=null;
  startScreen(mount,api,{
    title:"Slide By",
    description:"Tap any tile beside the empty space to move it. Put the numbers back in order, from 1 to 15.",
    mark:"▦",
    note:"A FRESH PUZZLE EVERY TIME",
    onStart:()=>{
      const wrap=make("div","play-area"),board=make("div","game-grid-board"),status=make("div","game-status");
      board.style.gridTemplateColumns="repeat(4, min(18vw, 68px))";wrap.append(board,status);mount.append(wrap);
      let cells=Array.from({length:16},(_,i)=>(i+1)%16),moves=0,ended=false;
      const adjacent=(a,b)=>Math.abs(a%4-b%4)+Math.abs(Math.floor(a/4)-Math.floor(b/4))===1;
      for(let n=0;n<100;n++){const empty=cells.indexOf(0),options=cells.map((_,i)=>i).filter(i=>adjacent(i,empty));const next=options[randomInt(options.length)];[cells[empty],cells[next]]=[cells[next],cells[empty]];}
      function paint(){board.innerHTML="";cells.forEach((v,i)=>{const b=touchButton(v?String(v):"",()=>slide(i),"tile");b.style.width="min(18vw,68px)";b.style.height="min(18vw,68px)";b.style.background=v?"#272230":"#0e0c13";b.style.color="#d5c6ff";board.append(b);});status.textContent=`${moves} moves · Tap a tile next to the gap`;api.setScore(Math.max(0,1000-moves));}
      function slide(i){if(ended||!cells[i]||!adjacent(i,cells.indexOf(0)))return;const empty=cells.indexOf(0);[cells[empty],cells[i]]=[cells[i],cells[empty]];moves++;api.sound(360,.035);if(cells.every((v,n)=>v===(n+1)%16)){ended=true;api.finish({score:Math.max(1,1000-moves),won:true});status.textContent=`Solved in ${moves} moves!`;}paint();}
      function key(e){const empty=cells.indexOf(0),movesMap={ArrowUp:empty+4,ArrowDown:empty-4,ArrowLeft:empty%4?empty+1:-1,ArrowRight:empty%4<3?empty-1:-1};const from=movesMap[e.key];if(from!==undefined){e.preventDefault();slide(from);}}
      window.addEventListener("keydown",key);paint();stop=()=>{ended=true;window.removeEventListener("keydown",key);};
    }
  });
  return()=>stop?.();
}
