export const COLORS = ['#f05359','#35bd89','#f7be40','#5689f7','#a879ee','#f58a45'];
export const COLOR_NAMES = ['Red','Green','Gold','Blue','Violet','Orange'];
export const MODES = {
 classic:{name:'Classic',desc:'Bring all four tokens home.',target:4,open:6},
 arrow:{name:'Arrow',desc:'Land on an arrow to advance four extra squares.',target:4,open:6,arrow:true},
 blitz:{name:'Blitz',desc:'Two tokens start outside. First token home wins.',target:1,open:6,quick:true,arrow:true},
 master:{name:'Master',desc:'Capture a rival before entering your home lane.',target:4,open:6,capture:true,block:true}
};
export const clone = x=>JSON.parse(JSON.stringify(x));
export const trackLength = g=>g.count===6?72:52;
export const finish = g=>trackLength(g)+5;
export const offset = (g,i)=>g.count===6?i*12:g.count===2?i*26:i*13;
export const absPos = (g,i,p)=> (offset(g,i)+p)%trackLength(g);
export const isSafe = (g,a)=>g.count===6?a%12===0||a%12===6:a%13===0||a%13===8;
export function newGame({count=4,team='solo',mode='classic',names=[],bots=[],controlled=false,theme='royal'}={}){
 if(![2,4,6].includes(count)||!MODES[mode]||!['solo','pairs','trios'].includes(team)||team==='pairs'&&count===2||team==='trios'&&count!==6)throw Error('Invalid configuration');
 return {id:Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join(''),count,team,mode,theme,controlled,players:Array.from({length:count},(_,i)=>({name:String(names[i]||`Player ${i+1}`).slice(0,24),bot:!!bots[i],color:count===2?i*2:i,team:team==='solo'?i:team==='pairs'?i%(count/2):i%2,tokens:MODES[mode].quick?[0,3,-1,-1]:[-1,-1,-1,-1],captures:0,rolls:0})),turn:0,phase:'roll',dice:null,sixes:0,seq:0,winner:null,last:'Roll to begin.',history:[]};
}
export function occupants(g,a){return g.players.flatMap((p,i)=>p.tokens.flatMap((v,j)=>v>=0&&v<trackLength(g)&&absPos(g,i,v)===a?[{i,j}]:[]));}
export function destination(g,j,d=g.dice){const p=g.players[g.turn],v=p.tokens[j];if(!Number.isInteger(d)||d<1||d>6||v===finish(g))return null;if(v===-1)return d===6?0:null;let next=v+d;if(next>finish(g))return null;if(MODES[g.mode].capture&&!p.captures&&next>=trackLength(g))return null;
 if(MODES[g.mode].arrow&&next<trackLength(g)&&next% (g.count===6?12:13)===5&&next+4<trackLength(g))next+=4;
 if(MODES[g.mode].block){for(let k=v+1;k<=Math.min(next,trackLength(g)-1);k++){let os=occupants(g,absPos(g,g.turn,k));if(os.some(o=>g.players[o.i].team!==p.team&&os.filter(z=>z.i===o.i).length>=2))return null;}}
 return next;}
export const legal = g=>g.players[g.turn].tokens.flatMap((_,j)=>destination(g,j)!==null?[j]:[]);
export function endTurn(g,extra=false){if(!extra){do{g.turn=(g.turn+1)%g.count;}while(g.players[g.turn].tokens.every(x=>x===finish(g)));g.sixes=0;}g.phase='roll';return g;}
export function roll(g,d,source='random'){if(g.phase!=='roll'||!Number.isInteger(d)||d<1||d>6||g.winner!==null)throw Error('Invalid roll');g=clone(g);g.dice=d;g.seq++;g.players[g.turn].rolls++;g.sixes=d===6?g.sixes+1:0;g.history=[{player:g.players[g.turn].name,dice:d,source},...g.history].slice(0,40);g.last=`${g.players[g.turn].name} rolled ${d}${source==='facilitator'?' (controlled)':''}.`;if(g.sixes===3){g.last+=' Three sixes: turn forfeited.';return endTurn(g);}g.phase='move';if(!legal(g).length){g.last+=' No legal move.';return endTurn(g,d===6);}return g;}
export function move(g,j){if(g.phase!=='move'||g.winner!==null||!legal(g).includes(j))throw Error('Invalid move');g=clone(g);const p=g.players[g.turn],next=destination(g,j);p.tokens[j]=next;let cap=0;if(next<trackLength(g)){const a=absPos(g,g.turn,next);if(!isSafe(g,a))for(const o of occupants(g,a))if(g.players[o.i].team!==p.team){g.players[o.i].tokens[o.j]=-1;cap++;}}p.captures+=cap;const reached=next===finish(g);const members=g.players.filter(x=>x.team===p.team);const won=members.every(x=>x.tokens.filter(v=>v===finish(g)).length>=MODES[g.mode].target);g.last=cap?`${p.name} captured ${cap} token${cap===1?'':'s'}!`:reached?`${p.name} reached home!`:`${p.name} moved token ${j+1}.`;if(won){g.winner=p.team;g.phase='over';return g;}return endTurn(g,(g.dice===6||cap>0||reached)&&!p.tokens.every(x=>x===finish(g)));}
export function chooseBot(g,level='medium'){const choices=legal(g);if(level==='easy')return choices[Math.floor(Math.random()*choices.length)];return choices.sort((a,b)=>score(b)-score(a))[0];function score(j){const next=destination(g,j),a=absPos(g,g.turn,next),p=g.players[g.turn];return (next===finish(g)?100:0)+(next<trackLength(g)&&!isSafe(g,a)?occupants(g,a).filter(o=>g.players[o.i].team!==p.team).length*(level==='hard'?65:35):0)+(p.tokens[j]===-1?12:0)+next/10+(isSafe(g,a)?5:0);}}
export function randomDice(){const b=new Uint32Array(1);do{crypto.getRandomValues(b);}while(b[0]>=4294967292);return b[0]%6+1;}
