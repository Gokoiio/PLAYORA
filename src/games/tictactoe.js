import { startScreen, make, touchButton } from "./shared.js";

export default function tictactoe(mount,api){
  let stop=null;
  startScreen(mount,api,{
    title:"Tic Tac Toe",
    description:"You play X. Make a line of three before the computer does. The computer looks ahead, so choose carefully.",
    mark:"✕",
    note:"A DRAW COUNTS AS A GOOD DEFENSE",
    onStart:()=>{
      const wrap=make("div","play-area"),board=make("div","game-grid-board"),status=make("div","game-status");
      board.style.gridTemplateColumns="repeat(3, min(22vw, 82px))";wrap.append(board,status);mount.append(wrap);
      let cells=Array(9).fill(""),ended=false,timeout=null;
      const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
      function winner(b){for(const [a,c,d] of lines)if(b[a]&&b[a]===b[c]&&b[a]===b[d])return b[a];return b.every(Boolean)?"draw":"";}
      function minimax(b,turn,depth){const result=winner(b);if(result==="O")return 10-depth;if(result==="X")return depth-10;if(result==="draw")return 0;let best=turn==="O"?-Infinity:Infinity;for(let i=0;i<9;i++)if(!b[i]){b[i]=turn;const value=minimax(b,turn==="O"?"X":"O",depth+1);b[i]="";best=turn==="O"?Math.max(best,value):Math.min(best,value);}return best;}
      function paint(){board.innerHTML="";cells.forEach((v,i)=>{const b=touchButton(v,()=>play(i),"tile");b.style.width="min(22vw,82px)";b.style.height="min(22vw,82px)";b.style.fontSize="36px";b.style.color=v==="X"?"#b89aff":"#ff9a67";b.disabled=!!v||ended;board.append(b);});}
      function finish(result){ended=true;paint();if(result==="X"){status.textContent="You found the line!";api.setScore(3);api.finish({score:3,won:true});}else if(result==="draw"){status.textContent="A clean draw.";api.setScore(1);api.finish({score:1,won:true});}else{status.textContent="The computer got there first.";api.finish({score:0});}}
      function computer(){if(ended)return;let best=-Infinity,choice=-1;for(let i=0;i<9;i++)if(!cells[i]){cells[i]="O";const value=minimax(cells,"X",0);cells[i]="";if(value>best){best=value;choice=i;}}if(choice>=0)cells[choice]="O";const result=winner(cells);paint();if(result)finish(result);else status.textContent="Your move — X";}
      function play(i){if(ended||cells[i])return;cells[i]="X";api.sound(380,.035);const result=winner(cells);paint();if(result){finish(result);return;}status.textContent="Thinking…";timeout=setTimeout(computer,240);}
      status.textContent="Your move — X";paint();stop=()=>{ended=true;clearTimeout(timeout);};
    }
  });
  return()=>stop?.();
}
