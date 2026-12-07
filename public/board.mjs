import {COLORS,trackLength,finish,offset,absPos,isSafe,legal} from './engine.mjs';
const h=React.createElement;
// Standard cross track, clockwise from red's entry square.
const cross=[[1,6],[2,6],[3,6],[4,6],[5,6],[6,5],[6,4],[6,3],[6,2],[6,1],[6,0],[7,0],[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[9,6],[10,6],[11,6],[12,6],[13,6],[14,6],[14,7],[14,8],[13,8],[12,8],[11,8],[10,8],[9,8],[8,9],[8,10],[8,11],[8,12],[8,13],[8,14],[7,14],[6,14],[6,13],[6,12],[6,11],[6,10],[6,9],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8],[0,7],[0,6]];
const polar=(r,a)=>[300+r*Math.cos(a),300+r*Math.sin(a)];
const cell=([x,y])=>[x*40+20,y*40+20];
const lanes=[[ [1,7],[2,7],[3,7],[4,7],[5,7],[6,7] ],[[7,1],[7,2],[7,3],[7,4],[7,5],[7,6]],[[13,7],[12,7],[11,7],[10,7],[9,7],[8,7]],[[7,13],[7,12],[7,11],[7,10],[7,9],[7,8]]];
const yards=[[0,0],[9,0],[9,9],[0,9]];
const angle=(i)=>-Math.PI/2+i*Math.PI/3;
const SHADES=['#a92b27','#08857a','#ce8324','#096bb5','#7142aa','#c65326'];
const DARK=['#8c2525','#076e51','#b17607','#075b91','#573481','#9e4019'];
const star=(x,y,r)=>Array.from({length:10},(_,i)=>{const a=i*Math.PI/5-Math.PI/2,q=i%2?r*.45:r;return (x+Math.cos(a)*q)+','+(y+Math.sin(a)*q);}).join(' ');
const arrow=(x,y,dx,dy,r=11)=>{const a=Math.atan2(dy,dx)*180/Math.PI;return h('path',{d:'M -'+r+' -3 H 2 V -8 L '+r+' 0 L 2 8 V 3 H -'+r+' Z',transform:'translate('+x+' '+y+') rotate('+a+')',fill:'currentColor'});};
export function Board({g,onMove,busy}){const six=g.count===6,active=g.phase==='move'&&!busy&&!g.players[g.turn].bot?legal(g):[],nodes=[];const track=a=>six?polar(205,a*2*Math.PI/72-Math.PI/2):cell(cross[a]);const home=(i,j)=>six?polar(176-j*24,angle(i)-Math.PI/36):cell(lanes[g.count===2?i*2:i][j]);const yard=(i,j)=>{if(six){const [x,y]=polar(258,angle(i)+Math.PI/6);return [x+(j%2?13:-13),y+(j>1?13:-13)];}const [x,y]=yards[g.count===2?i*2:i];return [(x+1.8+(j%2)*2.4)*40,(y+1.8+(j>1)*2.4)*40];};
 function add(tag,attrs,...children){nodes.push(h(tag,{key:nodes.length,...attrs},...children));}
 add('defs',{},
 h('linearGradient',{id:'track-paper',x1:'0',y1:'0',x2:'0',y2:'1'},h('stop',{offset:'0%',stopColor:'#fffdf9'}),h('stop',{offset:'100%',stopColor:'#f6f1e9'})),
 ...COLORS.flatMap((c,i)=>[
 h('linearGradient',{key:'yard'+i,id:'yard-tone-'+i,x1:'0',y1:'0',x2:'0',y2:'1'},h('stop',{offset:'0%',stopColor:c}),h('stop',{offset:'100%',stopColor:c})),
 h('radialGradient',{key:'token'+i,id:'token-shade-'+i,cx:'35%',cy:'20%',r:'80%'},h('stop',{offset:'0%',stopColor:'#ffffff'}),h('stop',{offset:'14%',stopColor:c}),h('stop',{offset:'72%',stopColor:c}),h('stop',{offset:'100%',stopColor:DARK[i]})),
 h('linearGradient',{key:'edge'+i,id:'token-edge-'+i,x1:'0',y1:'0',x2:'0',y2:'1'},h('stop',{offset:'0%',stopColor:'#fff3b1'}),h('stop',{offset:'38%',stopColor:'#ffe268'}),h('stop',{offset:'100%',stopColor:'#c18426'}))
 ]));
 add('rect',{x:0,y:0,width:600,height:600,fill:'#f9f4e9'});
 if(!six){
 for(let k=0;k<4;k++){
 const [gx,gy]=yards[k],p=g.players.find((_,i)=>(g.count===2?i*2:i)===k),c=p?COLORS[p.color]:'#9b9a9c',deep=p?SHADES[p.color]:'#747177',x=gx*40,y=gy*40;
 add('rect',{x,y,width:240,height:240,fill:c});
 add('rect',{x:x+1.5,y:y+1.5,width:237,height:237,rx:14,fill:p?'url(#yard-tone-'+p.color+')':c,stroke:'#ffffff36',strokeWidth:3});
 add('rect',{x:x+27,y:y+27,width:186,height:186,rx:20,fill:deep});
 add('path',{d:'M '+(x+45)+' '+(y+29)+' H '+(x+194),stroke:'#ffffff20',strokeWidth:2,strokeLinecap:'round'});
 for(let j=0;j<4;j++){const cx=(gx+1.8+(j%2)*2.4)*40,cy=(gy+1.8+(j>1)*2.4)*40;add('circle',{cx,cy,r:25,fill:'#000',opacity:.18});add('circle',{cx,cy:cy+1,r:24,fill:'none',stroke:'#fff',strokeOpacity:.08,strokeWidth:1});}
 }
 }else{
 add('circle',{cx:300,cy:300,r:221,fill:'#f8eee1',stroke:'#9e6372',strokeWidth:2});
 add('circle',{cx:300,cy:300,r:187,fill:'#fdf7ef',stroke:'#8f687b',strokeWidth:1});
 for(let i=0;i<6;i++){const [x,y]=polar(258,angle(i)+Math.PI/6);add('rect',{x:x-30,y:y-30,width:60,height:60,rx:13,fill:COLORS[i],stroke:DARK[i],strokeWidth:2});for(let j=0;j<4;j++){const q=yard(i,j);add('circle',{cx:q[0],cy:q[1],r:11,fill:DARK[i],opacity:.65});}}
 add('circle',{cx:300,cy:300,r:45,fill:'#68406d',stroke:'#e4ad56',strokeWidth:3});
 }
 const trackCell=(x,y,fill)=>add('rect',{x:x-20,y:y-20,width:40,height:40,fill,stroke:'#805867',strokeWidth:1.05});
 for(let a=0;a<trackLength(g);a++){
 const [x,y]=track(a),p=g.players.find((_,i)=>offset(g,i)===a),safe=isSafe(g,a),fill=p?COLORS[p.color]:safe?'#e6cad5':'url(#track-paper)';
 if(six)add('circle',{cx:x,cy:y,r:8.7,fill:p?COLORS[p.color]:safe?'#e6cad5':'#fffdf9',stroke:'#9a7581',strokeWidth:.8});else trackCell(x,y,fill);
 if(p){const q=track((a+1)%trackLength(g));add('g',{color:DARK[p.color],pointerEvents:'none'},arrow(x,y,q[0]-x,q[1]-y,six?5:13));}
 else if(safe)add('polygon',{points:star(x,y,six?6:12),fill:'#94677e',opacity:.84,pointerEvents:'none'});
 else if((g.mode==='arrow'||g.mode==='blitz')&&a%(six?12:13)===5){const q=track((a+1)%trackLength(g));add('g',{color:'#a06a82',pointerEvents:'none'},arrow(x,y,q[0]-x,q[1]-y,six?5:10));}
 }
 if(!six){
 for(let k=0;k<4;k++){const p=g.players.find((_,i)=>(g.count===2?i*2:i)===k);for(let j=0;j<5;j++){const [x,y]=cell(lanes[k][j]);trackCell(x,y,p?COLORS[p.color]:'#dfd9d9');}}
 const triangles=['240,240 300,300 240,360','240,240 300,300 360,240','360,240 300,300 360,360','240,360 300,300 360,360'];
 triangles.forEach((points,k)=>{const p=g.players.find((_,i)=>(g.count===2?i*2:i)===k);add('polygon',{points,fill:p?COLORS[p.color]:'#a8a2a5'});});
 }else{g.players.forEach((p,i)=>{for(let j=0;j<6;j++){const [x,y]=home(i,j);add('circle',{cx:x,cy:y,r:10,fill:COLORS[p.color],stroke:DARK[p.color],strokeWidth:1});}});}
 const positions=new Map();g.players.forEach((p,i)=>p.tokens.forEach((v,j)=>{const xy=v<0?yard(i,j):v>=trackLength(g)?home(i,v-trackLength(g)):track(absPos(g,i,v));const key=xy.join(',');const arr=positions.get(key)||[];arr.push({i,j,xy});positions.set(key,arr);}));
 positions.forEach(arr=>arr.forEach(({i,j,xy},k)=>{const p=g.players[i],sel=i===g.turn&&active.includes(j),n=arr.length,r=six?10:21;const x=xy[0]+(n>1?Math.cos(k*2*Math.PI/n)*r*.6:0),y=xy[1]+(n>1?Math.sin(k*2*Math.PI/n)*r*.6:0);nodes.push(h('g',{key:`token-${i}-${j}`,className:`token ${sel?'selectable':''}`,role:'button',tabIndex:sel?0:-1,'aria-label':`${p.name} token ${j+1}`,onClick:()=>sel&&onMove(j),onKeyDown:e=>sel&&(e.key==='Enter'||e.key===' ')&&onMove(j),style:{transform:'translate('+x+'px,'+y+'px)'}},h('circle',{r:r+6,fill:sel?'#fff3a2':'transparent',stroke:sel?'#ffca42':'transparent',strokeWidth:2.5}),h('ellipse',{cy:r*.47,rx:r*.96,ry:r*.72,fill:'#211122',opacity:.30}),h('circle',{cy:r*.20,r:r*.98,fill:DARK[p.color],stroke:'#0002',strokeWidth:1}),h('circle',{r:r*.97,fill:'url(#token-shade-'+p.color+')',stroke:DARK[p.color],strokeWidth:1}),h('circle',{cy:-r*.045,r:r*.79,fill:'url(#token-edge-'+p.color+')'}),h('circle',{cy:-r*.06,r:r*.65,fill:COLORS[p.color],stroke:DARK[p.color],strokeWidth:.8}),h('circle',{cy:-r*.07,r:r*.55,fill:'#fffdf4'}),h('path',{d:'M '+(-r*.35)+' '+(-r*.27)+' L '+(-r*.19)+' '+(-r*.10)+' L 0 '+(-r*.34)+' L '+(r*.19)+' '+(-r*.10)+' L '+(r*.35)+' '+(-r*.27)+' L '+(r*.25)+' '+(r*.15)+' L '+(-r*.25)+' '+(r*.15)+' Z',fill:COLORS[p.color]}),h('rect',{x:-r*.24,y:r*.20,width:r*.48,height:r*.065,rx:1,fill:COLORS[p.color]}),h('path',{d:'M '+(-r*.60)+' '+(-r*.48)+' Q '+(-r*.2)+' '+(-r*.95)+' '+(r*.40)+' '+(-r*.65),stroke:'#fff8',strokeWidth:r*.08,strokeLinecap:'round',fill:'none'} )));}));
 return h('svg',{viewBox:'0 0 600 600',className:'board',role:'group','aria-label':`${g.count} player Ludo board`},nodes);}
