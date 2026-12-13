import { startScreen, make, touchButton } from "./shared.js";

const ROWS=6,COLS=7;
function four(board,token){
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){
    if(board[r][c]!==token)continue;
    for(const [dr,dc] of [[0,1],[1,0],[1,1],[1,-1]]){let count=1;for(let n=1;n<4;n++){const y=r+dr*n,x=c+dc*n;if(y<0||y>=ROWS||x<0||x>=COLS||board[y][x]!==token)break;count++;}if(count===4)return true;}
  }
  return false;
}
function drop(board,col,token){for(let r=ROWS-1;r>=0;r--)if(!board[r][col]){board[r][col]=token;return r;}return -1;}
function evaluate(board){
  let score=0;
  for(let c=0;c<COLS;c++)if(board[0][c]==="Y")score+=3;
  const dirs=[[0,1],[1,0],[1,1],[1,-1]];
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)for(const [dr,dc] of dirs){let y=r+dr*3,x=c+dc*3;if(y<0||y>=ROWS||x<0||x>=COLS)continue;const line=Array.from({length:4},(_,i)=>board[r+dr*i][c+dc*i]);const ai=line.filter(v=>v==="Y").length,user=line.filter(v=>v==="R").length;if(user&&ai)continue;if(ai)score+=[0,2,12,100][ai];if(user)score-=[0,3,18,120][user];}
  return score;
}
function search(board,depth,alpha,beta,aiTurn){
  if(four(board,"Y"))return 10000+depth;if(four(board,"R"))return -10000-depth;
  const valid=Array.from({length:COLS},(_,i)=>i).filter(c=>board[0][c]==="");
  if(depth===0||!valid.length)return evaluate(board);
  if(aiTurn){let best=-Infinity;for(const col of valid){const row=drop(board,col,"Y"),value=search(board,depth-1,alpha,beta,false);board[row][col]="";best=Math.max(best,value);alpha=Math.max(alpha,best);if(beta<=alpha)break;}return best;}
  let best=Infinity;for(const col of valid){const row=drop(board,col,"R"),value=search(board,depth-1,alpha,beta,true);board[row][col]="";best=Math.min(best,value);beta=Math.min(beta,best);if(beta<=alpha)break;}return best;
}

export default function connect(mount,api){
  let stop=null;
  startScreen(mount,api,{
    title:"Four in a Row",
    description:"You drop red. The computer drops gold. Connect four in a row horizontally, vertically, or diagonally.",
    mark:"●",
    note:"TAP A COLUMN TO DROP YOUR PIECE",
    onStart:()=>{
      const wrap=make("div","play-area"),boardNode=make("div","connect-board"),status=make("div","game-status");
      wrap.append(boardNode,status);mount.append(wrap);
      let board=Array.from({length:ROWS},()=>Array(COLS).fill("")),ended=false,timeout=null;
      function paint(){boardNode.innerHTML="";for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const b=touchButton("",()=>player(c),"connect-cell");if(board[r][c])b.classList.add(board[r][c]==="R"?"red":"yellow");b.setAttribute("aria-label",`Row ${r+1}, column ${c+1}${board[r][c]?`, ${board[r][c]==="R"?"red":"gold"} piece`:""}`);b.disabled=ended||board[0][c]!=="";boardNode.append(b);}}
      function finish(who){ended=true;paint();if(who==="R"){status.textContent="Four connected — you win!";api.setScore(4);api.finish({score:4,won:true});}else if(who==="draw"){status.textContent="Full board, no winner.";api.finish({score:1,won:true});}else{status.textContent="The computer connected four.";api.finish({score:0});}}
      function computer(){if(ended)return;let choice=-1,best=-Infinity;for(const c of [3,2,4,1,5,0,6])if(board[0][c]===""){const row=drop(board,c,"Y"),value=search(board,3,-Infinity,Infinity,false);board[row][c]="";if(value>best){best=value;choice=c;}}if(choice>=0)drop(board,choice,"Y");paint();if(four(board,"Y"))finish("Y");else if(board[0].every(Boolean))finish("draw");else status.textContent="Your turn — red";}
      function player(col){if(ended||board[0][col]!=="")return;drop(board,col,"R");api.sound(340,.04);paint();if(four(board,"R")){finish("R");return;}if(board[0].every(Boolean)){finish("draw");return;}status.textContent="Computer’s turn…";timeout=setTimeout(computer,300);}
      status.textContent="Your turn — red";paint();stop=()=>{ended=true;clearTimeout(timeout);};
    }
  });
  return()=>stop?.();
}
