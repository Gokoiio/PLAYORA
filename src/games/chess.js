import { startScreen, make, touchButton } from "./shared.js";

export default function chess(mount,api){
  let stop=null;
  startScreen(mount,api,{
    title:"Knight's Gambit",
    description:"A tiny chess tactic: find the safe queen capture. Select your queen, then tap the black queen on c1.",
    mark:"♞",
    note:"WHITE TO MOVE · FIND THE WINNING CAPTURE",
    onStart:()=>{
      const wrap=make("div","play-area"),boardNode=make("div","chess-board"),status=make("div","game-status");
      wrap.append(boardNode,status);mount.append(wrap);
      const board=Array(16).fill("");
      board[12]="♕";board[9]="♔";board[14]="♛";board[7]="♚";
      let selected=-1,ended=false,attempts=0;
      function isQueenMove(from,to){const dr=Math.abs(Math.floor(from/4)-Math.floor(to/4)),dc=Math.abs(from%4-to%4);if(!dr&&!dc)return false;if(dr!==dc&&dr!==0&&dc!==0)return false;const sr=Math.sign(Math.floor(to/4)-Math.floor(from/4)),sc=Math.sign(to%4-from%4);let r=Math.floor(from/4)+sr,c=from%4+sc;while(r!==Math.floor(to/4)||c!==to%4){if(board[r*4+c])return false;r+=sr;c+=sc;}return true;}
      function choose(i){if(ended)return;if(i===12){selected=i;paint();status.textContent="Queen selected — choose a square";return;}if(selected===12&&isQueenMove(12,i)){attempts++;if(i===14){board[i]="♕";board[12]="";selected=-1;ended=true;paint();status.textContent="Qxc1! The king protects your queen.";api.setScore(1);api.finish({score:1,won:true});}else{ended=true;status.textContent="That’s not the safe capture. The tactic was Qxc1.";api.finish({score:0});}}else if(i===14){status.textContent="Select your white queen first.";}}
      function paint(){boardNode.innerHTML="";board.forEach((piece,i)=>{const b=touchButton(piece,()=>choose(i),"chess-cell");b.classList.add((Math.floor(i/4)+i%4)%2?"dark":"light");if(i===selected)b.classList.add("selected");if(i===14&&!ended)b.classList.add("hint");b.setAttribute("aria-label",piece?`${piece} on ${String.fromCharCode(97+i%4)}${4-Math.floor(i/4)}`:`Empty square ${String.fromCharCode(97+i%4)}${4-Math.floor(i/4)}`);b.disabled=ended;boardNode.append(b);});}
      paint();status.textContent="White to move — select your queen";stop=()=>{ended=true;};
    }
  });
  return()=>stop?.();
}
