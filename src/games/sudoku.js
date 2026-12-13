import { startScreen, make, touchButton } from "./shared.js";

const solution=[
  "534678912","672195348","198342567","859761423","426853791","713924856","961537284","287419635","345286179"
].join("").split("").map(Number);
const puzzle=[
  "530070000","600195000","098000060","800060003","400803001","700020006","060000280","000419005","000080079"
].join("").split("").map(Number);

export default function sudoku(mount,api){
  let stop=null;
  startScreen(mount,api,{
    title:"Daily Sudoku",
    description:"Fill every row, column, and 3×3 box with the digits 1 to 9. Select an empty square, then enter a number.",
    mark:"▦",
    note:"THE STARTING CLUES ARE FIXED",
    onStart:()=>{
      const wrap=make("div","play-area"),board=make("div","sudoku-board"),pad=make("div","number-pad"),status=make("div","game-status");
      wrap.append(board,pad,status);mount.append(wrap);
      let cells=puzzle.slice(),selected=-1,ended=false;
      function paint(){board.innerHTML="";cells.forEach((v,i)=>{const b=touchButton(v?String(v):"",()=>{if(!given(i)){selected=i;paint();}},"sudoku-cell");if(puzzle[i])b.classList.add("given");if(i===selected)b.classList.add("selected");board.append(b);});status.textContent=selected<0?"Select an empty square":`Square ${Math.floor(selected/9)+1}, ${selected%9+1}`;api.setScore(cells.filter(Boolean).length-30);}
      function given(i){return puzzle[i]!==0;}
      function enter(value){if(ended||selected<0||given(selected))return;cells[selected]=value;api.sound(340,.025);if(cells.every((v,i)=>v===solution[i])){ended=true;api.finish({score:51,won:true});status.textContent="Every row, column, and box is right!";}paint();}
      for(let n=1;n<=9;n++)pad.append(touchButton(String(n),()=>enter(n)));
      pad.append(touchButton("⌫",()=>enter(0),"wide"));
      function key(e){if(e.key>="1"&&e.key<="9")enter(Number(e.key));if(e.key==="Backspace"||e.key==="Delete")enter(0);if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.key)){e.preventDefault();const i=selected<0?0:selected,step=e.key==="ArrowLeft"?-1:e.key==="ArrowRight"?1:e.key==="ArrowUp"?-9:9;selected=Math.max(0,Math.min(80,i+step));paint();}}
      window.addEventListener("keydown",key);paint();stop=()=>{ended=true;window.removeEventListener("keydown",key);};
    }
  });
  return()=>stop?.();
}
