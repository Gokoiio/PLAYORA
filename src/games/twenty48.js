import { startScreen, make, touchButton, randomInt } from "./shared.js";

export default function twenty48(mount, api) {
  let stop = null;
  startScreen(mount, api, {
    title: "Twenty Forty Eight",
    description: "Use the arrow keys or swipe to slide the tiles. Equal numbers merge into one. Reach 2048 to win.",
    mark: "2048",
    note: "SWIPE OR USE THE ARROW BUTTONS",
    onStart: () => {
      const wrap = make("div", "play-area");
      const board = make("div", "game-grid-board");
      board.style.gridTemplateColumns = "repeat(4, min(18vw, 72px))";
      board.style.gap = "7px";
      const controls = make("div", "game-controls");
      wrap.append(board, controls); mount.append(wrap);
      let cells = Array(16).fill(0), score = 0, ended = false;
      function spawn() { const open = cells.map((v,i)=>v===0?i:-1).filter(i=>i>=0); if (open.length) cells[open[randomInt(open.length)]] = Math.random()<.9?2:4; }
      function paint() {
        board.innerHTML = "";
        cells.forEach(value => {
          const tile = make("div", "tile", value ? String(value) : "");
          tile.style.width = "min(18vw, 72px)"; tile.style.height = "min(18vw, 72px)";
          tile.style.background = value ? ({2:"#322d3b",4:"#46384a",8:"#71463f",16:"#92523c",32:"#bd6842",64:"#db8053",128:"#9d864e",256:"#b49a54",512:"#c2a75a",1024:"#b79bdc",2048:"#d5beff"}[value] || "#d5beff") : "#1a1720";
          tile.style.color = value >= 128 ? "#19151f" : "#f5f2f8";
          tile.style.fontSize = value >= 1024 ? "14px" : value >= 128 ? "17px" : "21px";
          board.append(tile);
        });
        api.setScore(score);
      }
      function move(dir) {
        if (ended) return;
        const before = cells.join(",");
        for (let line=0;line<4;line++) {
          const indexes = Array.from({length:4},(_,i) => dir==="left" ? line*4+i : dir==="right" ? line*4+3-i : dir==="up" ? i*4+line : (3-i)*4+line);
          let values = indexes.map(i=>cells[i]).filter(Boolean);
          for(let i=0;i<values.length-1;i++) if(values[i]===values[i+1]) { values[i]*=2;score+=values[i];values.splice(i+1,1); }
          values=[...values,...Array(4-values.length).fill(0)];
          indexes.forEach((index,i)=>cells[index]=values[i]);
        }
        if (cells.join(",")===before) return;
        spawn(); paint(); api.sound(350+Math.min(score,600),.045);
        if(cells.includes(2048)){ended=true;api.finish({score,won:true});}
        else if(!cells.includes(0)&&!["left","right","up","down"].some(d=>hasMove(d))){ended=true;api.finish({score});}
      }
      function hasMove(dir){const saved=cells.slice();for(let line=0;line<4;line++){const ix=Array.from({length:4},(_,i)=>dir==="left"?line*4+i:dir==="right"?line*4+3-i:dir==="up"?i*4+line:(3-i)*4+line);for(let i=0;i<3;i++)if(saved[ix[i]]===saved[ix[i+1]])return true;}return false;}
      const keys={ArrowLeft:"left",ArrowRight:"right",ArrowUp:"up",ArrowDown:"down"};
      function key(e){if(keys[e.key]){e.preventDefault();move(keys[e.key]);}}
      window.addEventListener("keydown",key);
      [["←","left"],["↑","up"],["↓","down"],["→","right"]].forEach(([label,dir])=>controls.append(touchButton(label,()=>move(dir))));
      let start=null;
      board.addEventListener("pointerdown",e=>{start=[e.clientX,e.clientY];});
      board.addEventListener("pointerup",e=>{if(!start)return;const dx=e.clientX-start[0],dy=e.clientY-start[1];if(Math.max(Math.abs(dx),Math.abs(dy))>25)move(Math.abs(dx)>Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up"));start=null;});
      spawn();spawn();paint();
      stop=()=>{ended=true;window.removeEventListener("keydown",key);};
    }
  });
  return () => stop?.();
}
