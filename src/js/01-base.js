(function(){
'use strict';
if(!Array.prototype.flatMap)Object.defineProperty(Array.prototype,'flatMap',{value:function(f,t){return [].concat.apply([],this.map(f,t));}});
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const RES=['wood','brick','sheep','wheat','ore'];
const RI={
 wood:{n:'Madera',e:'🌲',c1:'#3e8e4a',c2:'#25622f'},
 brick:{n:'Ladrillo',e:'🧱',c1:'#d46a3d',c2:'#9d4524'},
 sheep:{n:'Lana',e:'🐑',c1:'#a8dc6a',c2:'#6fae3c'},
 wheat:{n:'Trigo',e:'🌾',c1:'#f2d24b',c2:'#c9a21f'},
 ore:{n:'Mineral',e:'⛰️',c1:'#9aa5b8',c2:'#66718a'},
 desert:{n:'Desierto',e:'🏜️',c1:'#eddaa0',c2:'#cdb77c'}
};
const COST={road:{wood:1,brick:1},settlement:{wood:1,brick:1,sheep:1,wheat:1},city:{wheat:2,ore:3},dev:{sheep:1,wheat:1,ore:1}};
const DEVN={
 knight:{n:'Caballero',e:'🗡️',d:'Mueve el ladrón y roba una carta.',l:'Mueves el ladrón 🦹 a la casilla que quieras (deja de producir) y robas una carta al azar a un jugador que tenga poblado o ciudad junto a ella. Se puede jugar antes de tirar los dados. Quien juegue 3 o más caballeros y más que nadie gana el Ejército más grande (+2 ⭐).'},
 road:{n:'Constructor de caminos',e:'🛣️',d:'Coloca 2 carreteras gratis.',l:'Colocas 2 carreteras sin pagar, siguiendo las reglas normales (pegadas a tus carreteras o edificios). Muy útil para llegar antes a un buen sitio o para quedarte la Carretera más larga.'},
 plenty:{n:'Año de abundancia',e:'🎁',d:'Toma 2 recursos del banco.',l:'Coges 2 recursos del banco, los que quieras (pueden ser iguales). Ideal para completar lo que te falta para una ciudad o un poblado.'},
 monopoly:{n:'Monopolio',e:'💰',d:'Elige un recurso: todos te lo dan.',l:'Eliges un recurso y todos los demás jugadores te dan TODAS las cartas que tengan de ese recurso. Funciona mejor cuando sabes que otros acumulan mucho de algo.'}
};
const DEVVP={n:'Punto oculto',e:'🏆',l:'Vale 1 punto de victoria ⭐ desde que la compras. No se juega ni te la pueden robar, y los demás no la ven: en la tele solo cuentan tus puntos públicos. Si con tus puntos ocultos llegas al objetivo en tu turno, ganas por sorpresa.'};
const DEVRULE='Se compran con 🐑 + 🌾 + ⛰️. Solo puedes jugar una carta por turno, y no la del mismo turno en que la compras.';
function devInfoHTML(cls){return `<div class="${cls||'devinfo'}">`+Object.keys(DEVN).map(k=>DEVN[k]).concat([DEVVP]).map(c=>`<div class="dvrow"><span class="dvi">${c.e}</span><span><b>${c.n}</b><br><small>${c.l}</small></span></div>`).join('')+`<p class="dvnote">${DEVRULE}</p></div>`;}
const COLORS=['#e11d48','#2f7bff','#8f9aa6','#b05cff'];
const KEY='colonos-save-v1';
const S=48,SQ3=Math.sqrt(3);
let G=null;
const UI={mode:null,rolling:false,peek:false,keep:false,snd:true,modal:'menu',menu:{n:4,names:['Jugador 1','Jugador 2','Jugador 3','Jugador 4']},fxq:[],glow:[],pop:null,disc:null,discFor:-1,trade:null,bank:null,plenty:[]};

function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const zero=()=>({wood:0,brick:0,sheep:0,wheat:0,ore:0});
const sumRes=o=>RES.reduce((s,r)=>s+o[r],0);
const r6=()=>1+Math.floor(Math.random()*6);

/* ---------- sonido ---------- */
let AC=null;
function beep(f,d,t,v){if(!UI.snd)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.type=t||'sine';o.frequency.value=f;g.gain.value=v||.05;o.connect(g);g.connect(AC.destination);o.start();g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d);o.stop(AC.currentTime+d);}catch(e){}}

/* ---------- tablero ---------- */
function genBoard(){
  const hexes=[];
  for(let q=-2;q<=2;q++)for(let r=-2;r<=2;r++){if(Math.abs(q+r)>2)continue;hexes.push({id:hexes.length,q,r,x:S*SQ3*(q+r/2),y:S*1.5*r,terrain:'desert',num:0,v:[]});}
  const terr=shuffle(['wood','wood','wood','wood','sheep','sheep','sheep','sheep','wheat','wheat','wheat','wheat','brick','brick','brick','ore','ore','ore','desert']);
  const nums=[2,3,3,4,4,5,5,6,6,8,8,9,9,10,10,11,11,12];
  let assign,ok=false,tries=0;
  while(!ok&&tries<800){tries++;const ns=shuffle(nums);let k=0;assign=terr.map(t=>t==='desert'?0:ns[k++]);ok=true;
    for(let i=0;i<19&&ok;i++)for(let j=i+1;j<19&&ok;j++){
      if(!(assign[i]===6||assign[i]===8)||!(assign[j]===6||assign[j]===8))continue;
      const dq=hexes[i].q-hexes[j].q,dr=hexes[i].r-hexes[j].r;
      if((Math.abs(dq)+Math.abs(dr)+Math.abs(dq+dr))/2===1)ok=false;}}
  hexes.forEach((h,i)=>{h.terrain=terr[i];h.num=assign[i];});
  const verts=[],vmap=new Map(),edges=[],emap=new Map();
  hexes.forEach(h=>{
    for(let i=0;i<6;i++){
      const a=(60*i-30)*Math.PI/180,x=h.x+S*Math.cos(a),y=h.y+S*Math.sin(a);
      const k=Math.round(x*10)+','+Math.round(y*10);
      let id=vmap.get(k);
      if(id===undefined){id=verts.length;vmap.set(k,id);verts.push({id,x,y,hexes:[],adj:[],edges:[],owner:null,type:null,port:null});}
      h.v.push(id);verts[id].hexes.push(h.id);
    }
    for(let i=0;i<6;i++){
      const a=h.v[i],b=h.v[(i+1)%6],k=Math.min(a,b)+'-'+Math.max(a,b);
      let eid=emap.get(k);
      if(eid===undefined){eid=edges.length;emap.set(k,eid);edges.push({id:eid,a,b,hexes:[h.id],owner:null});verts[a].adj.push(b);verts[b].adj.push(a);verts[a].edges.push(eid);verts[b].edges.push(eid);}
      else edges[eid].hexes.push(h.id);
    }
  });
  const per=edges.filter(e=>e.hexes.length===1);
  per.forEach(e=>{e.mx=(verts[e.a].x+verts[e.b].x)/2;e.my=(verts[e.a].y+verts[e.b].y)/2;e.ang=Math.atan2(e.my,e.mx);});
  per.sort((a,b)=>a.ang-b.ang);
  const ptypes=shuffle(['any','any','any','any','wood','brick','sheep','wheat','ore']);
  const ports=[];
  for(let i=0;i<9;i++){
    const e=per[Math.round(i*per.length/9)%per.length],h=hexes[e.hexes[0]];
    let dx=e.mx-h.x,dy=e.my-h.y;const L=Math.hypot(dx,dy);dx/=L;dy/=L;
    const t=ptypes[i];
    ports.push({edge:e.id,type:t,a:e.a,b:e.b,x:e.mx+dx*40,y:e.my+dy*40});
    verts[e.a].port=t;verts[e.b].port=t;
  }
  const desert=hexes.find(h=>h.terrain==='desert').id;
  return {hexes,verts,edges,ports,robber:desert};
}

function newGame(names){
  const b=genBoard2(mapTypeFor());
  const deck=[];
  for(let i=0;i<14;i++)deck.push('knight');for(let i=0;i<5;i++)deck.push('vp');
  for(let i=0;i<2;i++){deck.push('road');deck.push('plenty');deck.push('monopoly');}if(mapTypeFor()==='large'){for(let i=0;i<6;i++)deck.push('knight');deck.push('road','plenty','monopoly');}
  if(b.mapT==='random'){const m=b.hexes.length/19;for(let i=0;i<Math.round(14*(m-1));i++)deck.push('knight');for(let i=0;i<Math.round(2*(m-1));i++)deck.push('road','plenty','monopoly');for(let i=0;i<Math.max(0,Math.round((wantTarget()-10)/2));i++)deck.push('vp');}
  G=Object.assign(b,{
    players:names.map((n,i)=>({name:n,color:COLORS[i],res:zero(),dev:[],newDev:[],knights:0,vpCards:0,roadLen:0,pieces:{road:15,settlement:5,city:4,ship:15}})),
    current:0,order:null,phase:'setup',setupIdx:0,setupStep:'settlement',lastSettlement:null,dice:[0,0],rolled:false,
    devDeck:shuffle(deck),devPlayed:false,longestHolder:null,armyHolder:null,log:[],returnPhase:null,freeRoads:0,
    discardQueue:[],victims:[],winner:null});
  UI.mode=null;UI.modal=null;UI.trade=null;UI.bank=null;UI.sig=null;R3.sig=null;
  G.bankN=Math.max(G.bankN||19,19+4*Math.max(0,G.players.length-4));G.st=null;G.hist=null;G.ach=null;G.round=0;G.weather='clear';ensureExtras();setupRules();fitBoard();R3.hc=null;log('¡Nueva partida! Primero se sortea el orden de turno y después cada jugador coloca 2 poblados y 2 carreteras.');
}
function log(m){if(window.__onLog)try{window.__onLog(m);}catch(e){}G.log.push(m);if(G.log.length>120)G.log.shift();narr(m);if(G){(G.tl=G.tl||[]).push({r:G.round||0,p:G.current,m,s:G.phase==='setup'});if(G.tl.length>300)G.tl.shift();}}
const cur=()=>G.players[G.current];
const ORD=()=>G&&G.order&&G.order.length===G.players.length?G.order:G.players.map((_,i)=>i);
/* ---- sorteo del orden de turno: cada jugador tira sus dados ---- */
const RO_WAIT=6000,RO_BOT=1100;
function rollOff(){
  G.ro={groups:[G.players.map((_,i)=>i)],rounds:[],order:null};G.phase='order';roNextRound();
}
function roCurRound(){const R=G.ro;return R&&R.rounds.length?R.rounds[R.rounds.length-1]:null;}
function roWho(){const r=roCurRound();if(!r||G.ro.order)return -1;const e=r.e.find(x=>!x.d);return e?e.p:-1;}
function roNextRound(){
  const R=G.ro,gi=R.groups.findIndex(g=>g.length>1);
  if(gi<0){const fin=R.groups.map(g=>g[0]),n=G.players.length;R.order=G.teams?G.players.map((_,k)=>(fin[0]+k)%n):fin;R.doneAt=Date.now();G.order=R.order;G.current=R.order[0];
    try{voz(['orden',R.order[0]],`Empieza ${G.players[R.order[0]].name}`,3);if(suer(.6))setTimeout(()=>{if(G&&G.phase==='setup')voz('colocar',null,1);},4200);}catch(e){}sfx('win');renderAll();return;}
  R.rounds.push({tie:R.rounds.length>0,gi,e:R.groups[gi].map(p=>({p,d:null}))});
  const w=roWho();G.current=w;UI.roAt=Date.now();renderAll();
}
function roRoll(pi){
  if(!G||G.phase!=='order'||UI.rolling||roWho()!==pi)return;
  const a=1+Math.floor(Math.random()*6),b=1+Math.floor(Math.random()*6),r=roCurRound(),e=r.e.find(x=>x.p===pi);
  UI.rolling=true;UI.roRoll={p:pi,t:Date.now()};renderRight();
  const done=()=>{e.d=[a,b];UI.rolling=false;UI.roRoll=null;UI.roAt=Date.now();toast(`🎲 ${G.players[pi].name} saca ${a+b}`);
    if(r.e.every(x=>x.d)){const by={};r.e.forEach(x=>{const t=x.d[0]+x.d[1];(by[t]=by[t]||[]).push(x.p);});
      G.ro.groups.splice(r.gi,1,...Object.keys(by).map(Number).sort((x,y)=>y-x).map(t=>by[t]));
      const tie=Object.values(by).some(g=>g.length>1);renderAll();
      setTimeout(()=>{if(G&&G.phase==='order')roNextRound();},window.__fast?0:(tie?1600:1100));}
    else{G.current=roWho();renderAll();}};
  if(window.__fast){done();return;}
  if(R3.on&&R3.ok)roll3D(a,b,done);else cssRoll(a,b,done);
}
function roDone(){if(!G||G.phase!=='order'||!G.ro||!G.ro.order)return;G.phase='setup';G.setupIdx=0;G.setupStep='settlement';G.current=ORD()[0];UI.roAt=0;
  const p=cur();log(`🎲 Orden de turno: ${ORD().map(i=>G.players[i].name).join(', ')}. Empieza ${p.name}.`);renderAll();}
let RO_T=null;
function offHTML(){
  const O=UI.off,on=navigator.onLine!==false;let h='';
  if(!on)h+='<span class="offw">📴 Sin internet: se juega con la copia guardada. Los móviles no pueden conectarse.</span>';
  if(O&&O.ready)h+=`<span class="offok">📴 Listo para jugar sin conexión</span>`;
  else if(O&&O.fail)h+=`<span class="offw">⚠️ No se pudo guardar todo para jugar sin conexión (faltan ${O.fail} archivos). Se reintentará.</span>`;
  else if(O&&O.tot)h+=`<span class="offp">📦 Guardando el juego para jugar sin conexión… ${Math.floor(100*O.n/O.tot)}%</span>`;
  if(UI.instEv)h+=`<button class="btn" data-act="install">⬇️ Instalar como aplicación</button>`;
  return h;
}
function padOf(i){try{return typeof PADS!=='undefined'&&PADS.some(p=>p&&p.presence&&p.presence.seat===i);}catch(e){return false;}}
function roPips(v){const P={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]}[v]||[];let h='';for(let k=0;k<9;k++)h+=`<i${P.includes(k)?' class="on"':''}></i>`;return h;}
function roDie(v){return `<span class="rdie">${roPips(v)}</span>`;}
function orderPanelHTML(){
  const R=G.ro,who=roWho(),md=['🥇','🥈','🥉'];let h=`<div class="ropanel"><h3>🎲 Sorteo del turno</h3>`;
  if(!R.order){const p=G.players[who];
    h+=`<p class="rosub">Cada jugador tira sus dos dados: quien saque más empieza y los demás siguen de mayor a menor.</p>`;
    const r=roCurRound();if(r&&r.tie)h+=`<div class="rot">⚖️ ¡Empate! Desempatan ${r.e.map(x=>esc(G.players[x.p].name)).join(' y ')}</div>`;
    if(p){h+=`<div class="rowho" style="--pc:${p.color}">Tira <b>${esc(p.name)}</b></div>`;
      if(UI.rolling)h+=`<div class="roing">🎲 Rodando…</div>`;
      else if(isAI(who))h+=`<div class="roing">🤖 Va a tirar…</div>`;
      else h+=`<button class="btn pri big" data-act="roroll">🎲 Tirar dados</button>${padOf(who)?`<p class="rosub">También puede tirar desde su móvil.</p>`:''}`;}
  }else{h+=`<div class="rowin" style="--pc:${G.players[R.order[0]].color}">🎉 Empieza <b>${esc(G.players[R.order[0]].name)}</b></div><button class="btn pri big" data-act="rogo">🏝️ ¡A colocar poblados! <span class="rocd"></span></button><div class="rolist">${R.order.map((i,k)=>`<span style="--pc:${G.players[i].color}">${md[k]||(k+1)+'º'} ${esc(G.players[i].name)}</span>`).join('')}</div>${G.teams?'<p class="rotm">Con equipos se sigue el orden de la mesa desde quien gana el sorteo.</p>':''}`;}
  R.rounds.forEach((r,ri)=>{h+=`<div class="ror">${ri?`<div class="rorh">${r.tie?'Desempate':'Tirada'}</div>`:''}`;
    r.e.forEach(x=>{const p=G.players[x.p],now=UI.roRoll&&UI.roRoll.p===x.p;
      h+=`<div class="rorow${now||(!x.d&&x.p===who)?' act':''}" style="--pc:${p.color}"><i class="dot"></i><b>${esc(p.name)}</b><span class="rods">${x.d?roDie(x.d[0])+roDie(x.d[1]):now?'<span class="rowait">🎲</span>':'<span class="rowait">…</span>'}</span><span class="rosum">${x.d?x.d[0]+x.d[1]:''}</span></div>`;});
    h+='</div>';});
  return h+'</div>';
}
/* franja superior para el modo de pantalla completa (con móviles conectados) */
function roBand(){
  let el=document.getElementById('roband');const on=G&&G.phase==='order'&&G.ro;
  if(!on){if(el)el.remove();return;}
  if(!el){el=document.createElement('div');el.id='roband';document.body.appendChild(el);}
  const R=G.ro,who=roWho(),md=['🥇','🥈','🥉'],sums=[];R.rounds.forEach(r=>r.e.forEach(x=>{if(x.d)sums[x.p]=x.d[0]+x.d[1];}));
  let h='';
  if(R.order)h=`<div class="rbt">🎉 Empieza <b style="color:${G.players[R.order[0]].color}">${esc(G.players[R.order[0]].name)}</b></div><div class="rbl">${R.order.map((i,k)=>`<span style="--pc:${G.players[i].color}">${md[k]||(k+1)+'º'} ${esc(G.players[i].name)}</span>`).join('')}</div><button class="btn pri" data-act="rogo">🏝️ ¡A colocar poblados! <span class="rocd"></span></button>`;
  else{const p=G.players[who],r=roCurRound();
    h=`<div class="rbt">${r&&r.tie?'⚖️ Desempate · ':'🎲 Sorteo del turno · '}${p?`tira <b style="color:${p.color}">${esc(p.name)}</b>`:''}${UI.rolling?' 🎲':''}</div><div class="rbl">${G.players.map((q,i)=>`<span style="--pc:${q.color}" class="${i===who?'on':''}">${esc(q.name)} ${sums[i]!=null?'<b>'+sums[i]+'</b>':'…'}</span>`).join('')}</div>${p&&!UI.rolling&&!isAI(who)&&!padOf(who)?'<button class="btn pri" data-act="roroll">🎲 Tirar dados</button>':''}`;}
  el.innerHTML=h;
}
function roTick(){
  if(!G||G.phase!=='order'||!G.ro){if(RO_T){clearInterval(RO_T);RO_T=null;}return;}
  if(G.paused)return;const R=G.ro;
  if(R.order){const left=Math.ceil((R.doneAt+RO_WAIT-Date.now())/1000);if(left<=0||window.__fast){roDone();return;}document.querySelectorAll('.rocd').forEach(c=>{if(c.textContent!=='('+left+')')c.textContent='('+left+')';});return;}
  const w=roWho();if(w>=0&&(isAI(w)||window.__fast)&&!UI.rolling&&Date.now()-(UI.roAt||0)>(window.__fast?0:RO_BOT))roRoll(w);
  if(!R.order&&w<0&&!UI.rolling&&roCurRound()&&roCurRound().e.every(x=>x.d)&&Date.now()-(UI.roAt||0)>2500)roNextRound();
}
function roSync(){if(G&&G.phase==='order'&&!RO_T)RO_T=setInterval(roTick,window.__fast?5:200);}
const cardCount=p=>sumRes(p.res);
const bankHas=r=>(G.bankN||19)-G.players.reduce((s,p)=>s+p.res[r],0);
const canAfford=(p,c)=>Object.keys(c).every(k=>p.res[k]>=c[k]);
const pay=(p,c)=>Object.keys(c).forEach(k=>{p.res[k]-=c[k];});
function pubVP(i){let n=0;G.verts.forEach(v=>{if(v.owner===i)n+=v.type==='c'?2:1;});if(G.longestHolder===i)n+=2;if(G.armyHolder===i)n+=2;n+=G.players[i].hvp||0;n+=xpVP(i);return n;}
const totalVP=i=>pubVP(i)+G.players[i].vpCards;

/* ---------- reglas de colocación ---------- */
const vertexFree=v=>v.owner===null&&v.adj.every(a=>G.verts[a].owner===null);
const vertexConnected=(vid,pi)=>G.verts[vid].edges.some(e=>G.edges[e].owner===pi);
function settlementSpots(pi){
  return G.verts.filter(v=>vertexFree(v)&&v.hexes.some(h=>isLand(G.hexes[h]))&&(G.phase==='setup'||vertexConnected(v.id,pi))).map(v=>v.id);
}
function citySpots(pi){return G.verts.filter(v=>v.owner===pi&&v.type==='s').map(v=>v.id);}
function edgeConnectable(eid,pi){
  const e=G.edges[eid];if(e.owner!==null)return false;
  return [e.a,e.b].some(vid=>{const v=G.verts[vid];if(v.owner===pi)return true;if(v.owner!==null)return false;return v.edges.some(x=>x!==eid&&G.edges[x].owner===pi);});
}
function roadSpots(pi){
  if(G.phase==='setup')return G.verts[G.lastSettlement].edges.filter(e=>G.edges[e].owner===null&&landEdge(G.edges[e]));
  return G.edges.filter(e=>landEdge(e)&&edgeConnectable(e.id,pi)).map(e=>e.id);
}
function ratio(pi,res){
  let r=4;
  G.verts.forEach(v=>{if(v.owner===pi&&v.port){if(v.port==='any')r=Math.min(r,3);else if(v.port===res)r=Math.min(r,2);}});
  if(G.weather==='storm')r=4;
  return r;
}
function longestRoadFor(pi){
  const mine=G.edges.filter(e=>e.owner===pi);if(!mine.length)return 0;
  const adj={};mine.forEach(e=>{(adj[e.a]=adj[e.a]||[]).push(e);(adj[e.b]=adj[e.b]||[]).push(e);});
  let best=0;
  function dfs(v,used,len){
    if(len>best)best=len;
    const vv=G.verts[v];
    if(len>0&&vv.owner!==null&&vv.owner!==pi)return;
    for(const e of adj[v]||[]){if(used.has(e.id))continue;used.add(e.id);dfs(e.a===v?e.b:e.a,used,len+(e.camel?2:1));used.delete(e.id);}
  }
  for(const v in adj)dfs(+v,new Set(),0);
  return best;
}
function updateAwards(){
  G.players.forEach((p,i)=>{p.roadLen=longestRoadFor(i);});
  const M=Math.max(...G.players.map(p=>p.roadLen));
  let h=G.longestHolder;
  if(M<5)h=null;
  else{const c=G.players.map((p,i)=>i).filter(i=>G.players[i].roadLen===M);
    if(h!==null&&c.includes(h)){}else if(c.length===1)h=c[0];else h=null;}
  if(h!==G.longestHolder){
    G.longestHolder=h;
    if(h!==null){log(`🛣️ ${G.players[h].name} tiene el camino más largo (${G.players[h].roadLen})`);toast(`🛣️ ${G.players[h].name} consigue el camino más largo (+2 ⭐)`);beep(660,.25);}
  }
}
function updateArmy(){
  let best=G.armyHolder;
  G.players.forEach((p,i)=>{if(p.knights>=3&&(best===null||p.knights>G.players[best].knights))best=i;});
  if(best!==G.armyHolder){G.armyHolder=best;log(`⚔️ ${G.players[best].name} tiene el ejército más grande`);toast(`⚔️ ${G.players[best].name} consigue el ejército más grande (+2 ⭐)`);beep(660,.25);}
}
function checkWin(){
  const t=totalVP(G.current);
  if(t>=(G.target||10)){G.phase='over';G.winner=G.current;log(`🏆 ${cur().name} gana con ${t} puntos`);sfx('win');}
}

/* ---------- acciones ---------- */
function placeSettlement(vid,pi){const v=G.verts[vid];v.owner=pi;v.type='s';rec('v',vid,pi);G.players[pi].pieces.settlement--;UI.pop={k:'v',id:vid};}
function clickVertex(id){
  if(needPrev(id))return;
  const p=cur(),v=G.verts[id];
  if(G.phase==='setup'&&G.setupStep==='settlement'){
    if(!settlementSpots(G.current).includes(id)||p.pieces.settlement<=0)return;
    placeSettlement(id,G.current);G.lastSettlement=id;G.setupStep='road';
    if(G.setupIdx>=G.players.length){
      const got=[];
      v.hexes.forEach(hid=>{const h=G.hexes[hid];if(h.num&&RES.includes(h.terrain)){p.res[h.terrain]++;got.push(RI[h.terrain].e);UI.fxq.push({x:v.x,y:v.y,t:'+1'+RI[h.terrain].e});(UI.fly=UI.fly||[]).push({x:h.x,y:h.y,e:RI[h.terrain].e,p:G.current,n:1});}});
      log(`${p.name} recibe ${got.join(' ')||'nada'}`);
    }
    sfx('build');beep(520,.12);renderAll();return;
  }
  if(G.phase==='main'&&UI.mode==='settlement'){
    if(!settlementSpots(G.current).includes(id)||!canAfford(p,CST('settlement'))||p.pieces.settlement<=0)return;
    pay(p,CST('settlement'));placeSettlement(id,G.current);UI.mode=null;
    log(`🏠 ${p.name} construye un poblado`);sfx('build');updateAwards();checkWin();beep(520,.15);renderAll();return;
  }
  if(G.phase==='main'&&UI.mode==='city'){
    if(!citySpots(G.current).includes(id)||!canAfford(p,CST('city'))||p.pieces.city<=0)return;
    pay(p,CST('city'));v.type='c';rec('c',id);sfx('city');p.pieces.city--;p.pieces.settlement++;UI.pop={k:'v',id};UI.mode=null;
    log(`🏙️ ${p.name} mejora un poblado a ciudad`);checkWin();beep(440,.2);renderAll();return;
  }
}
function setupAdvance(){
  const n=G.players.length;
  G.setupIdx++;G.setupStep='settlement';G.lastSettlement=null;
  if(G.setupIdx>=2*n){G.phase='roll';G.current=ORD()[0];G.rolled=false;log('¡Empieza la partida!');toast('¡Empieza la partida! Tira los dados');}
  else G.current=ORD()[G.setupIdx<n?G.setupIdx:2*n-1-G.setupIdx];
}
function clickEdge(id){
  const p=cur();
  if(G.phase==='setup'&&G.setupStep==='road'){
    if(!roadSpots(G.current).includes(id)||p.pieces.road<=0)return;
    G.edges[id].owner=G.current;rec('e',id);sfx('road');p.pieces.road--;UI.pop={k:'e',id};
    beep(400,.12);setupAdvance();updateAwards();renderAll();return;
  }
  if(G.phase==='main'&&UI.mode==='road'){
    if(!roadSpots(G.current).includes(id)||!canAfford(p,CST('road'))||p.pieces.road<=0)return;
    pay(p,CST('road'));G.edges[id].owner=G.current;rec('e',id);sfx('road');p.pieces.road--;UI.pop={k:'e',id};UI.mode=null;
    log(`🛣️ ${p.name} construye una carretera`);updateAwards();checkWin();beep(400,.12);renderAll();return;
  }
  if(G.phase==='main'&&UI.mode==='ship'){
    if(!shipSpots(G.current).includes(id)||!canAfford(p,CST('ship'))||!(p.pieces.ship>0))return;
    pay(p,CST('ship'));G.edges[id].kind='ship';G.edges[id].owner=G.current;p.pieces.ship--;UI.pop={k:'e',id};UI.mode=null;rec('e',id);sfx('road');
    log(`⛵ ${p.name} construye un barco`);updateAwards();checkWin();renderAll();return;
  }
  if(G.phase==='roadbuilding'){
    if(!roadSpots(G.current).includes(id)||p.pieces.road<=0)return;
    G.edges[id].owner=G.current;rec('e',id);sfx('road');p.pieces.road--;UI.pop={k:'e',id};G.freeRoads--;
    log(`🛣️ ${p.name} coloca una carretera gratis`);updateAwards();
    if(G.freeRoads<=0||p.pieces.road<=0||!roadSpots(G.current).length){G.phase=G.returnPhase||'main';G.returnPhase=null;}
    checkWin();beep(400,.12);renderAll();return;
  }
}
function robOK0(id){const h=G.hexes[id];if(!h||id===G.robber||!isLand(h))return false;if(!G.opts||G.opts.friendly===false)return true;return !h.v.some(v=>{const o=G.verts[v].owner;return o!==null&&o!==G.current&&pubVP(o)<=2;});}
function robOK(id){if(!robOK0(id)){const h=G.hexes[id];if(!h||id===G.robber||!isLand(h))return false;return !G.hexes.some(x=>robOK0(x.id));}return true;}
function clickHex(id){
  if(G.phase!=='robber'||id===G.robber||!isLand(G.hexes[id]))return;
  if(!robOK(id)){toast('🤝 Ladrón amable: no puedes ponerlo junto a quien tiene 2 puntos o menos');return;}
  G.robber=id;UI.pop={k:'r'};focusCam(G.hexes[id].x,G.hexes[id].y,1800,.8);
  const h=G.hexes[id],set=new Set();
  h.v.forEach(vid=>{const o=G.verts[vid].owner;if(o!==null&&o!==G.current&&cardCount(G.players[o])>0)set.add(o);});
  G.victims=[...set];
  beep(150,.3,'sawtooth',.06);
  if(G.victims.length===0){log(`${cur().name} mueve el ladrón`);finishRobber();}
  else if(G.victims.length===1)steal(G.victims[0]);
  else G.phase='steal';
  renderAll();
}
function steal(vi){
  const v=G.players[vi],p=cur(),pool=[];
  RES.forEach(r=>{for(let i=0;i<v.res[r];i++)pool.push(r);});
  if(pool.length){const r=pool[Math.floor(Math.random()*pool.length)];v.res[r]--;p.res[r]++;ensureExtras();G.st.stole[G.current]++;G.st.robbed[vi]++;sinceRob(vi,p.name);}sfx('robber');
  if(p.hero==='spy'){const p2=[];RES.forEach(r=>{for(let i=0;i<v.res[r];i++)p2.push(r);});if(p2.length){const r=p2[Math.floor(Math.random()*p2.length)];v.res[r]--;p.res[r]++;}}
  log(`🥷 ${p.name} roba ${p.hero==='spy'?'dos cartas':'una carta'} a ${v.name}`);toast(`🥷 ${p.name} roba una carta a ${v.name}`);
  finishRobber();
}
function finishRobber(){G.phase=G.returnPhase||'main';G.returnPhase=null;G.victims=[];}

function doRoll(){
  if(UI.rolling||G.phase!=='roll')return;
  if(window.__fast||(isAI(G.current)&&+(G.opts&&G.opts.ritmo)===2)){const a=r6(),b=r6();G.dice=[a,b];resolveRoll(a+b);return;}
  if(R3.on&&R3.ok){UI.rolling=true;const a=r6(),b=r6();renderRight();roll3D(a,b,()=>{G.dice=[a,b];UI.rolling=false;resolveRoll(a+b);});return;}
  UI.rolling=true;const a=r6(),b=r6();renderRight();
  cssRoll(a,b,()=>{G.dice=[a,b];UI.rolling=false;$('#dice').innerHTML=diceHTML();resolveRoll(a+b);});
}
function resolveRoll(sum){
  G.rolled=true;ensureExtras();G.st.dice[sum]++;if(sum===7)G.st.sevens[G.current]++;log(`🎲 ${cur().name} saca ${sum}`);
  if(sum===7){
    G.returnPhase='main';
    G.discardQueue=G.players.map((p,i)=>i).filter(i=>cardCount(G.players[i])>handLimit(i));
    G.phase=G.discardQueue.length?'discard':'robber';
    toast('🎲 ¡Un 7! Se activa el ladrón');sfx('seven');beep(120,.4,'sawtooth',.06);
  }else{
    distribute(sum);G.phase='main';beep(600,.15);
  }
  renderAll();
}
function distribute(n){
  const demand={},who={},fxs=[],hexIds=[],why=[];
  RES.forEach(r=>{demand[r]=0;who[r]={};});
  G.hexes.forEach(h=>{
    if(h.num!==n||h.volc||!RI[h.terrain])return;
    const bl=h.id===G.robber?`🦹 el ladrón bloquea ${RI[h.terrain].e}`:h.flood?`🌊 ${RI[h.terrain].e} inundada`:h.id===G.meteor?`☄️ meteorito en ${RI[h.terrain].e}`:(h.barb||0)>=3?`⚔️ bárbaros en ${RI[h.terrain].e}`:(G.ev==='fire'&&h.terrain==='wood')?'🔥 incendio: los bosques no dan madera':(G.weather==='snow'&&h.terrain==='sheep'&&!xpOn('xmas'))?'❄️ nieve: los prados no dan lana':null;
    if(bl){if(h.v.some(v=>G.verts[v].owner!==null)&&!why.includes(bl))why.push(bl);return;}const mul=((G.ev==='harvest'&&h.terrain==='wheat')||(G.ev==='gold'&&h.terrain==='ore')?2:1)+(G.weather==='rain'&&h.terrain==='wheat'?1:0);let any=false;
    h.v.forEach(vid=>{const v=G.verts[vid];if(v.owner===null)return;const a=(v.type==='c'?2:1)*mul;demand[h.terrain]+=a;who[h.terrain][v.owner]=(who[h.terrain][v.owner]||0)+a;fxs.push({x:v.x,y:v.y,r:h.terrain,a});any=true;});
    if(any)hexIds.push(h.id);
  });
  const gain=G.players.map(()=>[]);
  RES.forEach(r=>{
    if(!demand[r])return;const avail=bankHas(r),owners=Object.keys(who[r]).map(Number);
    if(demand[r]<=avail)owners.forEach(o=>{G.players[o].res[r]+=who[r][o];for(let i=0;i<who[r][o];i++)gain[o].push(RI[r].e);});
    else{
      /* el banco no llega para todos: se reparte lo que queda por turnos, empezando por quien tira */
      let left=Math.max(0,avail);const need=Object.assign({},who[r]),o=ORD(),st=o.indexOf(G.current),seq=o.slice(st).concat(o.slice(0,st)).filter(i=>need[i]);
      while(left>0&&seq.some(i=>need[i]>0))for(const i of seq){if(left<=0)break;if(need[i]>0){need[i]--;left--;G.players[i].res[r]++;gain[i].push(RI[r].e);}}
      why.push(avail>0?`🏦 el banco solo tenía ${avail} ${RI[r].e} y se han repartido por turnos`:`🏦 el banco se ha quedado sin ${RI[r].e}: nadie cobra ${RI[r].n.toLowerCase()}`);
    }
  });
  G.players.forEach((p,i)=>{if(p.hero==='farmer'&&gain[i].includes(RI.wheat.e)&&bankHas('wheat')>0){p.res.wheat++;gain[i].push(RI.wheat.e);}if(p.hero==='miner'&&gain[i].includes(RI.ore.e)&&bankHas('ore')>0){p.res.ore++;gain[i].push(RI.ore.e);}});
  const parts=[];
  gain.forEach((g,i)=>{if(g.length)parts.push(`${G.players[i].name} ${g.join('')}`);});
  fxs.forEach(f=>{if(f)UI.fxq.push({x:f.x,y:f.y,t:'+'+f.a+RI[f.r].e});});
  ensureExtras();gain.forEach((g,i)=>{g.forEach(e=>{const r=RES.find(x=>RI[x].e===e);if(r){G.st.prod[i][r]++;sinceAdd(i,r);}});if(g.length)G.st.dry[i]=0;else{G.st.dry[i]++;G.st.maxDry[i]=Math.max(G.st.maxDry[i],G.st.dry[i]);}});
  UI.fly=UI.fly||[];G.hexes.forEach(h=>{if(!hexIds.includes(h.id))return;h.v.forEach(vid=>{const v=G.verts[vid];if(v.owner!==null&&gain[v.owner].length)UI.fly.push({x:h.x,y:h.y,e:RI[h.terrain].e,p:v.owner,n:v.type==='c'?2:1});});});
  if(hexIds.length){let cx=0,cz=0;hexIds.forEach(id=>{cx+=G.hexes[id].x;cz+=G.hexes[id].y;});focusCam(cx/hexIds.length,cz/hexIds.length,2600,hexIds.length>1?.85:.7);}
  UI.glow=hexIds;
  const msg=(parts.length?parts.join(' · '):'Nadie recibe recursos')+(why.length?' · '+why.join(' · '):'');
  log(`🎲 ${n}: ${msg}`);toast(`🎲 ${n}  ${msg}`);
  try{xpProd(n);}catch(e){softFail&&softFail(e,'xpProd');}
}
function endTurn(){
  if(G.phase!=='main')return;UI.offers=[];diceClear();
  const p=cur();p.dev=p.dev.concat(p.newDev);p.newDev=[];
  G.devPlayed=false;UI.mode=null;G.rolled=false;
  {const o=ORD();G.current=o[(o.indexOf(G.current)+1)%o.length];}G.phase='roll';G.turnN=(G.turnN||0)+1;if(G.current===ORD()[0]){newRound();drawEvent();dragonTick();}
  log(`Turno de ${cur().name}`);UI.sel=null;hidePrev();showSince();sfx('turn');beep(330,.12);renderAll();try{cinta();}catch(e){}
}
function buyDev(){
  const p=cur();if(G.phase!=='main'||!canAfford(p,CST('dev'))||!G.devDeck.length)return;
  pay(p,CST('dev'));const c=G.devDeck.pop();
  if(c==='vp')p.vpCards++;else p.newDev.push(c);
  log(`🃏 ${p.name} compra una carta de desarrollo`);toast(`🃏 ${p.name} compra una carta de desarrollo`);
  checkWin();beep(500,.15);renderAll();
}
function playDev(t){
  const p=cur(),i=p.dev.indexOf(t);
  if(i<0){toast('No tienes esa carta lista');return;}
  if(G.devPlayed||(G.phase!=='roll'&&G.phase!=='main'))return;
  p.dev.splice(i,1);G.devPlayed=true;UI.modal=null;UI.mode=null;
  log(`✨ ${p.name} juega ${DEVN[t].n}`);toast(`${DEVN[t].e} ${p.name} juega ${DEVN[t].n}`);
  const back=G.rolled?'main':'roll';
  if(t==='knight'){p.knights++;updateArmy();G.returnPhase=back;G.phase='robber';}
  else if(t==='road'){G.returnPhase=back;G.freeRoads=2;if(p.pieces.road>0&&roadSpots(G.current).length)G.phase='roadbuilding';else toast('No hay sitio para carreteras');}
  else if(t==='plenty'){UI.plenty=[];UI.modal='plenty';}
  else if(t==='monopoly'){UI.modal='monopoly';}
  checkWin();renderAll();
}

/* ---------- interfaz ---------- */
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),3200);}
const PIPS={0:[],1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
function die(n){let s='';for(let i=0;i<9;i++)s+=`<i class="${PIPS[n].includes(i)?'p':''}"></i>`;return `<div class="die ${UI.rolling?'roll':''}">${s}</div>`;}
function diceHTML(){const d=G.dice;return die(d[0])+die(d[1])+(G.rolled&&!UI.rolling?`<span class="sum">${d[0]+d[1]}</span>`:'');}
const costStr=c=>RES.map(r=>RI[r].e.repeat(c[r]||0)).join('');

function renderHdr(){
  const p=cur();
  const ph={order:'🎲 Sorteo de turno',setup:'Preparación',roll:'Tira los dados',main:'Tu turno',discard:'Descartar cartas',robber:'Mueve el ladrón',steal:'Elige a quién robar',roadbuilding:'Carreteras gratis',over:'Fin de la partida'}[G.phase];
  $('#hdr').innerHTML=`<div class="logo">COLONOS</div><div id="turn" style="--pc:${p.color}"><i class="dot" style="--pc:${p.color}"></i><b>${esc(p.name)}</b><span>${ph}</span><span id="ttime" class="ttime"></span></div><div id="dice">${diceHTML()}</div><button class="ib" data-act="qr">📱${PADS.length?`<small>${PADS.length}</small>`:''}</button>${G.phase!=='over'?`<button class="ib" data-act="pausa" title="Pausa">${G.paused?'▶':'⏸️'}</button>`:''}<button class="ib" data-act="log">📜</button><span class="wxi" title="Hora y clima">${todIcon(hourOf())}${WX[G.weather||'clear'].e}${G.ev&&EVENTS.find(e=>e.id===G.ev)?EVENTS.find(e=>e.id===G.ev).e:''}${G.opts&&G.opts.dragon?`<small> 🐉${G.dragonT||0}/7${xpChip()}</small>`:''}</span><span id="tmr"></span><button class="ib ${UI.snd?'':'off'}" data-act="snd" title="Sonido: ${UI.snd?'activado':'apagado'}">${UI.snd?'🔊':'🔇'}</button><button class="ib ${UI.mus&&UI.snd?'':'off'}" data-act="mus" title="Música: ${UI.mus?'activada':'desactivada'}">🎵</button><button class="ib ${UI.voz&&UI.snd?'':'off'}" data-act="voz" title="Narrador: ${UI.voz?'activado':'desactivado'}">🗣️</button><button class="ib" data-act="fs">⛶</button><button class="ib" data-act="rules">❓</button><button class="ib" data-act="newq">⚙️</button>`;
}
function renderLeft(){
  $('#left').classList.toggle('many',G.players.length>4);
  $('#left').innerHTML=ORD().map(i=>{const p=G.players[i];
    const bd=(G.longestHolder===i?'<span class="bd">🛣️ +2</span>':'')+(G.armyHolder===i?'<span class="bd">⚔️ +2</span>':'');
    return `<div class="pc ${i===G.current?'cur':''}" style="--pc:${p.color}"><div class="pr1"><i class="dot"></i><b class="nm ${p.name.length>9?'ln':''}">${esc(p.name)}</b><span class="vp">${padHas(i)?'<small>📱</small>':''}⭐${pubVP(i)}</span></div><div class="pr2"><span>🎴 ${cardCount(p)}</span><span>🃏 ${p.dev.length+p.newDev.length}</span><span>🗡️ ${p.knights}</span><span>🛣️ ${p.roadLen}</span>${xpTokHTML(p)}</div><div class="pr3">${p.hero&&HEROES[p.hero]?`<span class="bd hb">${HEROES[p.hero].e} ${HEROES[p.hero].n}</span>`:''}${p.ai?'<span class="bd">🤖</span>':''}${p.hvp?`<span class="bd">🐉 +${p.hvp}</span>`:''}${bd}</div></div>`;
  }).join('');
}
function hexPts(h,k){return h.v.map(id=>{const v=G.verts[id];return (h.x+(v.x-h.x)*k).toFixed(1)+','+(h.y+(v.y-h.y)*k).toFixed(1);}).join(' ');}
function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};}
function shade(hex,p){const n=parseInt(hex.slice(1),16);let r=n>>16,g=(n>>8)&255,b=n&255;const f=p<0?0:255,t=Math.abs(p);r=Math.round((f-r)*t+r);g=Math.round((f-g)*t+g);b=Math.round((f-b)*t+b);return '#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1);}
const TC={wood:['#4a9a52','#1d4f27'],brick:['#dc7a4a','#8a3a1b'],sheep:['#a9dc6c','#5e9b34'],wheat:['#f3da62','#c09820'],ore:['#a5aebf','#576177'],desert:['#f0dca6','#c6aa68']};
const HA=SQ3/2*S;
const inHex=(x,y,m)=>Math.abs(x)<=HA-m&&Math.abs(y)<=S-Math.abs(x)/SQ3-m;
function scatter(rnd,n,minD,m,avoidCenter){const pts=[];let t=0;while(pts.length<n&&t++<600){const x=(rnd()*2-1)*HA,y=(rnd()*2-1)*S;if(!inHex(x,y,m))continue;if(avoidCenter&&Math.abs(x)<19&&y>-8&&y<26)continue;if(pts.some(p=>Math.hypot(p.x-x,p.y-y)<minD))continue;pts.push({x,y});}return pts;}
const f1=v=>v.toFixed(1);
function tree(x,y,k){return `<g transform="translate(${f1(x)},${f1(y)}) scale(${k.toFixed(2)})"><ellipse cx="3" cy="6.5" rx="8.5" ry="2.8" fill="rgba(0,0,0,.32)"/><rect x="-1.4" y="2.5" width="2.8" height="4.6" fill="#5a3a1f"/><path d="M0,-15 L6,-6 L-6,-6Z" fill="url(#pine)"/><path d="M0,-10 L7.6,-0.5 L-7.6,-0.5Z" fill="url(#pine)"/><path d="M0,-4.5 L9.2,4.6 L-9.2,4.6Z" fill="url(#pine)"/></g>`;}
function sheepSVG(x,y,k){return `<g transform="translate(${f1(x)},${f1(y)}) scale(${k.toFixed(2)})"><ellipse cx="1" cy="6" rx="8" ry="2.2" fill="rgba(0,0,0,.28)"/><rect x="-4.2" y="3" width="1.5" height="3.6" fill="#2a2a2a"/><rect x="3" y="3" width="1.5" height="3.6" fill="#2a2a2a"/><ellipse cx="0" cy="0" rx="7.5" ry="5" fill="#f1f1ea"/><circle cx="-4" cy="-2" r="3.4" fill="#fff"/><circle cx="2.6" cy="-2.6" r="3.7" fill="#fff"/><circle cx="0.5" cy="1.4" r="3.6" fill="#e6e6dc"/><ellipse cx="8" cy="-0.6" rx="3.1" ry="2.6" fill="#2b2b2b"/></g>`;}
function cactus(x,y,k){return `<g transform="translate(${f1(x)},${f1(y)}) scale(${k.toFixed(2)})"><ellipse cx="2" cy="8" rx="7" ry="2.4" fill="rgba(0,0,0,.25)"/><rect x="-2.6" y="-13" width="5.2" height="21" rx="2.6" fill="url(#cac)"/><path d="M-2.6,-2 H-6 a2.2,2.2 0 0 1 -2.2,-2.2 V-8" fill="none" stroke="#3d8a3a" stroke-width="3.4" stroke-linecap="round"/><path d="M2.6,1 H6 a2.2,2.2 0 0 0 2.2,-2.2 V-6" fill="none" stroke="#3d8a3a" stroke-width="3.4" stroke-linecap="round"/></g>`;}
function peak(x,y,w,h){
  return `<g><ellipse cx="${x+4}" cy="${y+1}" rx="${w*1.05}" ry="4" fill="rgba(0,0,0,.25)"/><polygon points="${x-w},${y} ${x},${y-h} ${x+w},${y}" fill="#8c95a8"/><polygon points="${x-w},${y} ${x},${y-h} ${x+w*.12},${y}" fill="#b4bccb"/><polygon points="${x},${y-h} ${x+w},${y} ${x+w*.12},${y}" fill="#5a6479"/><polygon points="${x},${y-h} ${x-w*.34},${y-h*.64} ${x-w*.12},${y-h*.7} ${x+w*.04},${y-h*.56} ${x+w*.34},${y-h*.66}" fill="#fff" opacity=".92"/></g>`;
}
function scenery(t,rnd){
  let s='';
  if(t==='wood'){
    scatter(rnd,14,10.5,7).sort((a,b)=>a.y-b.y).forEach(p=>{s+=tree(p.x,p.y,.8+rnd()*.35);});
  }else if(t==='sheep'){
    for(let i=0;i<6;i++){const p=scatter(rnd,1,0,2)[0];if(p)s+=`<ellipse cx="${f1(p.x)}" cy="${f1(p.y)}" rx="${f1(9+rnd()*8)}" ry="${f1(4+rnd()*5)}" fill="rgba(255,255,255,${i%2?.12:.08})"/>`;}
    for(let i=0;i<5;i++){const p=scatter(rnd,1,0,2)[0];if(p)s+=`<ellipse cx="${f1(p.x)}" cy="${f1(p.y)}" rx="${f1(8+rnd()*8)}" ry="${f1(4+rnd()*4)}" fill="rgba(30,90,20,.13)"/>`;}
    let d='';scatter(rnd,26,6,5).forEach(p=>{d+=`M${f1(p.x)} ${f1(p.y)}l-1.6 -3.2M${f1(p.x)} ${f1(p.y)}l0 -3.8M${f1(p.x)} ${f1(p.y)}l1.6 -3.2`;});
    s+=`<path d="${d}" stroke="#4d8a2a" stroke-width="1.1" stroke-linecap="round" fill="none"/>`;
    scatter(rnd,3,22,11,true).sort((a,b)=>a.y-b.y).forEach(p=>{s+=sheepSVG(p.x,p.y,.9+rnd()*.25);});
  }else if(t==='wheat'){
    const th=rnd()*44-22;let a='',b='',e='';
    for(let y=-70,i=0;y<70;y+=6,i++){const r=i%2?b:a;if(i%2)b+=`M-80 ${y}H80`;else a+=`M-80 ${y}H80`;if(i%2===0)for(let x=-72;x<72;x+=5.5)if(rnd()>.12)e+=`M${f1(x+rnd()*2)} ${y+1.5}v-3.4`;}
    s+=`<g transform="rotate(${f1(th)})"><path d="${a}" stroke="#d6ac28" stroke-width="3.4" fill="none"/><path d="${b}" stroke="#f6e27a" stroke-width="3.4" fill="none"/><path d="${e}" stroke="#a37a0d" stroke-width="1.1" stroke-linecap="round" fill="none"/></g>`;
    const p=scatter(rnd,1,0,12,true)[0];if(p)s+=`<g transform="translate(${f1(p.x)},${f1(p.y)})"><ellipse cx="2" cy="5" rx="9" ry="2.6" fill="rgba(0,0,0,.28)"/><path d="M-8,5 Q-8,-9 0,-10 Q8,-9 8,5Z" fill="#dba92a" stroke="#8d6710" stroke-width="1"/><path d="M-5,0 Q0,-3 5,0M-6,-4 Q0,-7 6,-4" stroke="#8d6710" stroke-width=".8" fill="none"/></g>`;
  }else if(t==='brick'){
    let d='';for(let y=-34;y<46;y+=9)d+=`M-60 ${y}q30 -9 60 0t60 0`;
    s+=`<path d="${d}" stroke="rgba(80,25,8,.28)" stroke-width="1.6" fill="none"/>`;
    for(let i=0;i<4;i++){const p=scatter(rnd,1,0,10)[0];if(!p)continue;const w=14+rnd()*8;s+=`<path d="M${f1(p.x-w)},${f1(p.y+8)}Q${f1(p.x-w*.5)},${f1(p.y-12)} ${f1(p.x)},${f1(p.y-12)}T${f1(p.x+w)},${f1(p.y+8)}Z" fill="rgba(255,225,190,.2)"/><path d="M${f1(p.x)},${f1(p.y-12)}T${f1(p.x+w)},${f1(p.y+8)}H${f1(p.x)}Z" fill="rgba(60,15,0,.22)"/>`;}
    const q=scatter(rnd,1,0,16,true)[0];
    if(q){s+=`<g transform="translate(${f1(q.x)},${f1(q.y)})"><ellipse cx="2" cy="6" rx="11" ry="2.8" fill="rgba(0,0,0,.3)"/>`;
      [[4,-4],[3,0.2],[2,4.4]].forEach((r,ri)=>{for(let i=0;i<r[0];i++)s+=`<rect x="${f1(-r[0]*3.5+i*7)}" y="${f1(r[1])}" width="6.6" height="3.7" rx=".6" fill="${i%2?'#c25a2e':'#d26a3a'}" stroke="#6b2a10" stroke-width=".6"/>`;});
      s+='</g>';}
  }else if(t==='ore'){
    const sc=[[0,-4,25,40],[-25,10,20,28],[25,12,20,27]];
    sc.forEach(p=>{s+=peak(p[0],p[1],p[2],p[3]);});
    scatter(rnd,5,9,9,true).forEach(p=>{s+=`<ellipse cx="${f1(p.x)}" cy="${f1(p.y)}" rx="${f1(2.5+rnd()*2)}" ry="${f1(1.8+rnd()*1.4)}" fill="#7c8599" stroke="#4a5266" stroke-width=".6"/>`;});
  }else{
    for(let k=0;k<6;k++){const y=-40+k*16;s+=`<path d="M-60 ${y}q20 -10 40 -2t40 2t40 -2" stroke="rgba(255,255,255,.4)" stroke-width="5" fill="none"/><path d="M-60 ${y+4}q20 -10 40 -2t40 2t40 -2" stroke="rgba(150,105,40,.2)" stroke-width="3" fill="none"/>`;}
    s+=cactus(-17,-9,1.05)+cactus(18,-17,.8)+cactus(-5,24,.7);
    scatter(rnd,5,10,9,true).forEach(p=>{s+=`<ellipse cx="${f1(p.x)}" cy="${f1(p.y)}" rx="${f1(2.4+rnd()*2)}" ry="${f1(1.7+rnd()*1.2)}" fill="#b9a37a" stroke="#8a7650" stroke-width=".5"/>`;});
  }
  return s;
}
function tileSVG(h){if(h.terrain==='sea')return `<polygon points="${hexPts(h,.97)}" fill="rgba(40,110,170,.35)" stroke="rgba(255,255,255,.15)"/>`;if(h.terrain==='fog')return `<g><polygon points="${hexPts(h,.97)}" fill="rgba(220,230,240,.5)" stroke="rgba(255,255,255,.45)" stroke-dasharray="6 4"/><text x="${f1(h.x)}" y="${f1(h.y+11)}" text-anchor="middle" font-size="30" opacity=".75">☁️</text></g>`;
  const t=h.terrain,pts=hexPts(h,1),cid='cp'+h.id,rnd=rng(h.id*131+7);
  let s=`<g data-hex="${h.id}">`;
  s+=`<polygon points="${pts}" transform="translate(0,6)" fill="${TC[t][1]}" stroke="${shade(TC[t][1],-.4)}" stroke-width="2" stroke-linejoin="round"/>`;
  s+=`<clipPath id="${cid}"><polygon points="${pts}"/></clipPath><polygon points="${pts}" fill="url(#rg-${t})"/>`;
  s+=`<g clip-path="url(#${cid})"><g transform="translate(${f1(h.x)},${f1(h.y)})">${scenery(t,rnd)}</g></g>`;
  s+=`<polygon points="${pts}" fill="url(#sh)"/><polygon points="${pts}" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.6" stroke-linejoin="round"/><polygon points="${hexPts(h,.97)}" fill="none" stroke="rgba(0,0,0,.22)" stroke-width="1.2"/>`;
  return s+'</g>';
}
function tokenSVG(h){
  if(h.terrain==='desert'||!h.num)return '';
  const blocked=G.robber===h.id,dots=6-Math.abs(7-h.num),red=h.num===6||h.num===8,ink=red?'#c4101f':'#3a2f1b',cx=h.x,cy=h.y+8;
  let s=`<g opacity="${blocked?.38:1}"><ellipse cx="${f1(cx+1.5)}" cy="${f1(cy+2.8)}" rx="14.5" ry="14" fill="rgba(0,0,0,.38)"/><circle cx="${f1(cx)}" cy="${f1(cy)}" r="14.5" fill="url(#tok)" stroke="#8c7440" stroke-width="1.2"/><circle cx="${f1(cx)}" cy="${f1(cy)}" r="11.8" fill="none" stroke="rgba(120,95,40,.4)" stroke-width=".8"/><text class="em" x="${f1(cx)}" y="${f1(cy-2)}" dy=".35em" text-anchor="middle" font-size="15" font-weight="800" font-family="Georgia,serif" fill="${ink}">${h.num}</text>`;
  for(let i=0;i<dots;i++)s+=`<circle cx="${f1(cx+(i-(dots-1)/2)*3.8)}" cy="${f1(cy+8)}" r="1.3" fill="${ink}"/>`;
  return s+'</g>';
}
function portSVG(p){
  const a=G.verts[p.a],b=G.verts[p.b];
  const pier=(v)=>`<line x1="${f1(v.x)}" y1="${f1(v.y)}" x2="${f1(p.x)}" y2="${f1(p.y)}" stroke="#4a2c12" stroke-width="5.2" stroke-linecap="round"/><line x1="${f1(v.x)}" y1="${f1(v.y)}" x2="${f1(p.x)}" y2="${f1(p.y)}" stroke="#b9854a" stroke-width="3.4" stroke-linecap="round"/><line x1="${f1(v.x)}" y1="${f1(v.y)}" x2="${f1(p.x)}" y2="${f1(p.y)}" stroke="#6b4222" stroke-width="3.4" stroke-dasharray="1.2 3.4"/>`;
  let s=`<g filter="url(#ds)">${pier(a)}${pier(b)}<circle cx="${f1(p.x)}" cy="${f1(p.y)}" r="16.5" fill="url(#wood)" stroke="#3d2410" stroke-width="1.6"/><circle cx="${f1(p.x)}" cy="${f1(p.y)}" r="13.2" fill="#fff4d6" stroke="#c9a15b" stroke-width="1"/>`;
  if(p.type==='any')s+=`<text class="em" x="${f1(p.x)}" y="${f1(p.y)}" dy=".35em" text-anchor="middle" font-size="11.5" font-weight="800" font-family="Georgia,serif" fill="#3a2f1b">3:1</text>`;
  else s+=`<text class="em" x="${f1(p.x)}" y="${f1(p.y-3.5)}" dy=".35em" text-anchor="middle" font-size="12">${RI[p.type].e}</text><text class="em" x="${f1(p.x)}" y="${f1(p.y+8)}" dy=".35em" text-anchor="middle" font-size="8.5" font-weight="800" font-family="Georgia,serif" fill="#3a2f1b">2:1</text>`;
  return s+'</g>';
}
function roadSVG(e){if(e.kind==='ship'){const a=G.verts[e.a],b=G.verts[e.b];return `<text x="${f1((a.x+b.x)/2)}" y="${f1((a.y+b.y)/2+8)}" text-anchor="middle" font-size="24" style="filter:drop-shadow(0 0 4px ${G.players[e.owner].color})">⛵</text>`;}
  const a=G.verts[e.a],b=G.verts[e.b],dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,m=9,c=G.players[e.owner].color;
  const x1=a.x+ux*m,y1=a.y+uy*m,x2=b.x-ux*m,y2=b.y-uy*m,nx=-uy*1.9,ny=ux*1.9;
  const pop=UI.pop&&UI.pop.k==='e'&&UI.pop.id===e.id?' pop':'';
  let ticks='';for(let i=1;i<4;i++){const t=i/4,px=x1+(x2-x1)*t,py=y1+(y2-y1)*t;ticks+=`M${f1(px-uy*3.6)} ${f1(py+ux*3.6)}L${f1(px+uy*3.6)} ${f1(py-ux*3.6)}`;}
  return `<g class="${pop}"><line x1="${f1(x1)}" y1="${f1(y1+2)}" x2="${f1(x2)}" y2="${f1(y2+2)}" stroke="rgba(0,0,0,.4)" stroke-width="10" stroke-linecap="round"/><line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="#10131d" stroke-width="12" stroke-linecap="round"/><line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${c}" stroke-width="8.4" stroke-linecap="round"/><line x1="${f1(x1+nx)}" y1="${f1(y1+ny)}" x2="${f1(x2+nx)}" y2="${f1(y2+ny)}" stroke="${shade(c,.5)}" stroke-width="2.4" stroke-linecap="round" opacity=".75"/><path d="${ticks}" stroke="${shade(c,-.45)}" stroke-width="1" opacity=".8"/></g>`;
}
function buildSVG(v){
  const c=G.players[v.owner].color,lt=shade(c,.4),dk=shade(c,-.38),dd=shade(c,-.6),pop=UI.pop&&UI.pop.k==='v'&&UI.pop.id===v.id?' pop':'';
  const ol='stroke="#0d111c" stroke-width="1.5" stroke-linejoin="round"';
  let g;
  if(v.type==='c'){
    g=`<ellipse cx="2" cy="10" rx="16" ry="3.6" fill="rgba(0,0,0,.4)"/>`+
      `<rect x="-14" y="-1" width="13" height="10" fill="${c}" ${ol}/><rect x="-5" y="-1" width="4" height="10" fill="${dk}"/><polygon points="-15.5,-1 -7.5,-8.5 0.5,-1" fill="${lt}" ${ol}/>`+
      `<rect x="-1" y="-11" width="12" height="20" fill="${c}" ${ol}/><rect x="6" y="-11" width="5" height="20" fill="${dk}"/><polygon points="-2.5,-11 5,-19 12.5,-11" fill="${dk}" ${ol}/><polygon points="-2.5,-11 5,-19 5,-11" fill="${lt}"/>`+
      `<rect x="2" y="-7" width="3" height="3.6" fill="#ffe9a6" stroke="${dd}" stroke-width=".6"/><rect x="2" y="-1.5" width="3" height="3.6" fill="#ffe9a6" stroke="${dd}" stroke-width=".6"/><rect x="-10" y="2" width="3" height="3.4" fill="#ffe9a6" stroke="${dd}" stroke-width=".6"/><rect x="5.5" y="3.5" width="3.6" height="5.5" fill="${dd}"/>`;
  }else{
    g=`<ellipse cx="2" cy="9.5" rx="11" ry="3" fill="rgba(0,0,0,.4)"/><rect x="-8.5" y="-3" width="17" height="12" fill="${c}" ${ol}/><rect x="2.5" y="-3" width="6" height="12" fill="${dk}"/><polygon points="-10.5,-3 0,-13.5 10.5,-3" fill="${dk}" ${ol}/><polygon points="-10.5,-3 0,-13.5 0,-3" fill="${lt}"/><rect x="-2.2" y="3" width="4.4" height="6" fill="${dd}"/><rect x="-7" y="-0.6" width="3" height="3" fill="#ffe9a6" stroke="${dd}" stroke-width=".5"/>`;
  }
  return `<g transform="translate(${f1(v.x)},${f1(v.y)})"><g class="${pop}">${g}</g></g>`;
}
function robberSVG(){
  const h=G.hexes[G.robber],pop=UI.pop&&UI.pop.k==='r'?' pop':'';
  return `<g filter="url(#ds)" transform="translate(${f1(h.x+19)},${f1(h.y+9)}) scale(.9)"><g class="${pop}"><ellipse cx="2" cy="17" rx="12" ry="4" fill="rgba(0,0,0,.45)"/><path d="M-10,17 Q-10,3 -4.5,-2 A7,7 0 1 1 4.5,-2 Q10,3 10,17 Z" fill="url(#rob)" stroke="#05070b" stroke-width="1.2"/><ellipse cx="-3" cy="-6.5" rx="2" ry="3" fill="rgba(255,255,255,.35)"/><path d="M-6,6 Q-6,2 -3.5,0" stroke="rgba(255,255,255,.25)" stroke-width="1.6" fill="none"/></g></g>`;
}
function renderStatic(){
  const sig=G.hexes.map(h=>h.terrain+h.num).join('')+G.ports.map(p=>p.type).join('');
  if(UI.sig===sig)return;UI.sig=sig;
  const rs=rng(777);let d='';
  for(let i=0;i<90;i++){const a=rs()*6.283,r=165+rs()*110;const x=Math.cos(a)*r,y=Math.sin(a)*r*.85;if(Math.abs(x)>262||Math.abs(y)>230)continue;d+=`M${x.toFixed(0)} ${y.toFixed(0)}q4 -3 8 0q4 3 8 0`;}
  let s=`<path d="${d}" fill="none" stroke="rgba(255,255,255,.3)" stroke-width="1.6" stroke-linecap="round"/>`;
  const polys=G.hexes.map(h=>hexPts(h,1));
  s+=`<g filter="url(#blur6)" opacity=".8">${polys.map(p=>`<polygon points="${p}" fill="#e6f8ff" stroke="#e6f8ff" stroke-width="30" stroke-linejoin="round"/>`).join('')}</g>`;
  s+=`<g filter="url(#blur3)" transform="translate(3,9)" opacity=".6">${polys.map(p=>`<polygon points="${p}" fill="#02121f" stroke="#02121f" stroke-width="17" stroke-linejoin="round"/>`).join('')}</g>`;
  s+=polys.map(p=>`<polygon points="${p}" fill="#bfa76a" stroke="#bfa76a" stroke-width="19" stroke-linejoin="round"/>`).join('');
  s+=polys.map(p=>`<polygon points="${p}" fill="#f0e0b0" stroke="#f0e0b0" stroke-width="14" stroke-linejoin="round"/>`).join('');
  [...G.hexes].sort((a,b)=>a.y-b.y).forEach(h=>{s+=tileSVG(h);});
  G.ports.forEach(p=>{s+=portSVG(p);});
  $('#bdS').innerHTML=s;
}
function renderBoard(){
  if(R3.on){guard3D(sync3D);UI.pop=null;return;}
  renderStatic();
  let s='';
  G.hexes.forEach(h=>{s+=tokenSVG(h);});
  s+='<g filter="url(#ds)">';
  G.edges.forEach(e=>{if(e.owner!==null)s+=roadSVG(e);});
  G.verts.forEach(v=>{if(v.owner!==null)s+=buildSVG(v);});
  s+='</g>'+robberSVG();
  let hv=[],he=[],hh=[];const ph=G.phase,pi=G.current;
  if(ph==='setup'){if(G.setupStep==='settlement')hv=settlementSpots(pi);else he=roadSpots(pi);}
  else if(ph==='main'&&UI.mode==='settlement')hv=settlementSpots(pi);
  else if(ph==='main'&&UI.mode==='city')hv=citySpots(pi);
  else if(ph==='main'&&UI.mode==='road')he=roadSpots(pi);else if(ph==='main'&&UI.mode==='ship')he=shipSpots(pi);
  else if(ph==='roadbuilding')he=roadSpots(pi);
  else if(ph==='robber')hh=G.hexes.filter(h=>h.id!==G.robber&&isLand(h)).map(h=>h.id);
  const big=ph==='main'&&UI.mode==='city';
  hv.forEach(id=>{const v=G.verts[id];s+=`<circle class="hv" cx="${f1(v.x)}" cy="${f1(v.y)}" r="${big?15:10}"/><circle class="hit" data-act="v" data-id="${id}" cx="${f1(v.x)}" cy="${f1(v.y)}" r="22"/>`;});
  he.forEach(id=>{const e=G.edges[id],a=G.verts[e.a],b=G.verts[e.b];s+=`<line class="he" x1="${f1(a.x)}" y1="${f1(a.y)}" x2="${f1(b.x)}" y2="${f1(b.y)}"/><line class="hit" data-act="e" data-id="${id}" x1="${f1(a.x)}" y1="${f1(a.y)}" x2="${f1(b.x)}" y2="${f1(b.y)}" stroke-width="28" stroke-linecap="round"/>`;});
  hh.forEach(id=>{s+=`<polygon class="hh" data-act="h" data-id="${id}" points="${hexPts(G.hexes[id],.95)}"/>`;});
  if(UI.sel!=null&&G.verts[UI.sel]){const v=G.verts[UI.sel];s+=`<circle cx="${f1(v.x)}" cy="${f1(v.y)}" r="17" fill="none" stroke="#ffd23a" stroke-width="4"/>`;}
  $('#bd').innerHTML=s;
  UI.pop=null;
}
function instruction(){
  const p=cur(),n=esc(p.name);
  if(isAI(G.current)&&G.phase!=='discard'&&G.phase!=='over'&&G.phase!=='order')return `🤖 <b>${n}</b> está pensando su jugada…`;
  switch(G.phase){
    case 'order':return G.ro&&G.ro.order?`🎉 Empieza ${esc(G.players[G.ro.order[0]].name)}`:`🎲 Sorteo del turno: tira ${esc(p.name)}`;
    case 'setup':return G.setupStep==='settlement'?`<b>${n}</b>, coloca un poblado (${G.setupIdx>=G.players.length?'el 2º, da recursos':'el 1º'}). Toca un punto brillante.`:`<b>${n}</b>, coloca una carretera junto a tu poblado.`;
    case 'roll':return `<b>${n}</b>, tira los dados. También puedes jugar una carta de caballero antes.`;
    case 'main':return UI.mode?`Toca un punto resaltado del mapa para construir. Pulsa de nuevo el botón para cancelar.`:`<b>${n}</b>: construye, comercia o termina el turno.`;
    case 'discard':return `Salió un 7. Quien tenga más de 7 cartas descarta la mitad.`;
    case 'robber':return `Mueve el ladrón: toca una casilla resaltada.`;
    case 'steal':return `Elige a quién robar una carta.`;
    case 'roadbuilding':return `Coloca ${G.freeRoads} carretera${G.freeRoads>1?'s':''} gratis.`;
    case 'over':return 'Partida terminada.';
  }
  return '';
}
function bBtn(act,extra,icon,label,cost,en,on){
  return `<button class="btn bb ${on?'on':''}" data-act="${act}" ${extra} ${en?'':`aria-disabled="true" data-why="${esc(whyFor(act,extra))}"`}><span class="bi">${icon} ${label}</span><span class="bc">${cost}</span></button>`;
}
function renderRight(){
  roBand();if(G&&G.phase==='order'&&G.ro){$('#right').innerHTML=orderPanelHTML();return;}
  const p=cur(),ph=G.phase,ai=isAI(G.current),main=ph==='main'&&!ai;
  let h=`<div class="ins" style="--pc:${p.color}"><div>${instruction()}</div></div>`;
  if(isAI(G.current)&&ph!=='discard')h+=`<div class="ph"></div>`;
  else if(ph==='roll')h+=`<button class="btn pri big" data-act="roll">🎲 Tirar dados</button>`;
  else if(main)h+=`<button class="btn pri big" data-act="end">⏭ Terminar turno</button>`;
  else h+=`<div class="ph"></div>`;
  const hasPlay=!G.devPlayed&&['knight','road','plenty','monopoly'].some(t=>p.dev.includes(t));
  const ok=(c,piece,spots)=>main&&canAfford(p,c)&&p.pieces[piece]>0&&spots.length>0;
  h+=`<div class="grid">`+
   bBtn('mode','data-m="road"','🛣️','Carretera',costStr(CST('road'))+' · '+p.pieces.road,ok(CST('road'),'road',main?roadSpots(G.current):[]),UI.mode==='road')+
   bBtn('mode','data-m="settlement"','🏠','Poblado',costStr(CST('settlement'))+' · '+p.pieces.settlement,ok(CST('settlement'),'settlement',main?settlementSpots(G.current):[]),UI.mode==='settlement')+
   bBtn('mode','data-m="city"','🏙️','Ciudad',costStr(CST('city'))+' · '+p.pieces.city,ok(CST('city'),'city',main?citySpots(G.current):[]),UI.mode==='city')+
   bBtn('buy','','🃏','Comprar carta',costStr(CST('dev')),main&&canAfford(p,CST('dev'))&&G.devDeck.length>0,false)+
   bBtn('dev','','✨','Jugar carta',G.devPlayed?'ya jugada hoy':'tus cartas',((ph==='roll'&&!ai)||main)&&hasPlay,false)+
   bBtn('bank','','🏦','Banco','4:1 · 3:1 · 2:1',main&&cardCount(p)>0,false)+
   `</div>`+
   (G.mapT==='explore'?`<div class="grid">${bBtn('mode','data-m="ship"','⛵','Barco',costStr(CST('ship'))+' · '+(p.pieces.ship||0),main&&canAfford(p,CST('ship'))&&p.pieces.ship>0&&shipSpots(G.current).length>0,UI.mode==='ship')}<button class="btn bb" data-act="trade" ${main&&cardCount(p)>0?'':'aria-disabled="true" data-why="'+esc(whyBank())+'"'}><span class="bi">🤝 Comerciar</span><span class="bc">con jugadores</span></button></div>`:`<button class="btn big" data-act="trade" ${main&&cardCount(p)>0?'':'aria-disabled="true" data-why="'+esc(whyBank())+'"'}>🤝 Comerciar con jugadores</button>`);
  {const A=G&&G.xp!=='normal'&&!isAI(G.current)?xpActs(G.current):[];if(A.length)h+=`<div class="xph">${XP().e} ${XP().n}</div><div class="grid xpg">${A.map(a=>`<button class="btn bb" data-act="xp" data-id="${a.id}" ${a.en?'':'aria-disabled="true" disabled'}><span class="bi">${a.l}</span></button>`).join('')}</div>`;}
  $('#right').innerHTML=h;
}
function renderFoot(){
  const p=cur(),show=UI.peek||UI.keep;
  if(isAI(G.current)){$('#foot').className='';$('#foot').innerHTML=`<div class="fn" style="color:${p.color}"><b>${esc(p.name)}</b>IA</div><div class="devs" style="font-size:16px">🤖 ${esc(p.name)} está jugando… (${cardCount(p)} cartas)</div>`;return;}
  if(privOn()&&!padHas(G.current)){$('#foot').className='';$('#foot').innerHTML=`<div class="fn" style="color:${p.color}"><b>${esc(p.name)}</b>tu mano</div><div class="devs" style="font-size:16px">🔒 ${cardCount(p)} cartas · ${p.dev.length+p.newDev.length} de desarrollo</div><button class="btn pri" data-act="myhand">📱 Ver mis cartas en mi móvil</button><button class="btn" data-act="hqr0">Cartas de otro jugador</button>`;return;}
  if(padHas(G.current)){$('#foot').className='';$('#foot').innerHTML=`<div class="fn" style="color:${p.color}"><b>${esc(p.name)}</b>tu mano</div><div class="devs" style="font-size:16px">📱 Tu mano está en tu móvil. Esta pantalla no la enseña.</div>`;return;}
  const tiles=RES.map(r=>`<div class="rt" style="--c:${RI[r].c1}"><span class="re">${RI[r].e}</span><span class="rc"><b class="sec">?</b><b class="real">${p.res[r]}</b></span></div>`).join('');
  const cnt={};p.dev.forEach(t=>cnt[t]=(cnt[t]||0)+1);
  let chips='';
  Object.keys(cnt).forEach(t=>{chips+=`<span class="chip" title="${DEVN[t].n}: ${DEVN[t].l}">${DEVN[t].e}×${cnt[t]}</span>`;});
  if(p.newDev.length)chips+=`<span class="chip">🆕×${p.newDev.length}</span>`;
  if(p.vpCards)chips+=`<span class="chip" title="${DEVVP.n}: ${DEVVP.l}">🏆×${p.vpCards}</span>`;
  const devs=`<span class="sec">🃏 ${p.dev.length+p.newDev.length+p.vpCards} cartas</span><span class="real">${chips||'sin cartas'}</span>`;
  $('#foot').className=show?'show':'';
  $('#foot').innerHTML=`<div class="fn" style="color:${p.color}"><b>${esc(p.name)}</b>tu mano</div>${fanHTML(p,G.current)}<div class="devs">${devs}</div><button class="btn peek" data-hold="1">👁 Mantén para ver</button><button class="btn" data-act="keep">${UI.keep?'🔓':'🔒'}</button>`;
}
function renderModal(){
  const m=$('#modal');let h='';if(UI.replay){m.innerHTML='';m.style.display='none';return;}
  if(UI.modal==='qr')h=qrHTML();
  else if(!G&&UI.modal==='rules')h=rulesHTML();
  else if(!G||UI.modal==='menu')h=menuHTML();
  else if(G.phase==='over')h=overHTML();
  else if(G.phase==='discard')h=discardHTML();
  else if(G.phase==='steal')h=stealHTML();
  else if(UI.modal)h=({pin:pinHTML,handqr:handqrHTML,whohand:whohandHTML,poffer:pofferHTML,event:eventHTML,dragon:dragonHTML,heroes:heroesHTML,rules:rulesHTML,log:logHTML,dev:devHTML,bank:bankHTML,trade:tradeHTML,plenty:plentyHTML,monopoly:monoHTML,newq:newqHTML})[UI.modal]();
  m.innerHTML=h;m.style.display=h?'flex':'none';
}
function save(){try{if(G&&G.phase!=='over')localStorage.setItem(KEY,JSON.stringify(G));else localStorage.removeItem(KEY);}catch(e){}}
function loadSave(){try{const s=localStorage.getItem(KEY);const g=s?JSON.parse(s):null;if(g&&g.players)g.players.forEach(p=>{if(p.color==='#f1f5f9')p.color='#8f9aa6';});return g;}catch(e){return null;}}
/* modo tele a pantalla completa: con móviles conectados, los paneles sobran */
/* alguien juega en este ordenador (persona sin móvil): necesita los paneles, al menos en su turno */
const enMesa=i=>!!(G&&G.players[i]&&!isAI(i)&&!padOf(i)&&!(G.seatPh&&G.seatPh[i]));
function tvFull(){if(G&&!PAD.on&&STANDALONE)PADS.forEach(p=>{const i=p.presence.seat;if(i>=0&&G.players[i]&&!isAI(i))(G.seatPh=G.seatPh||{})[i]=1;});
  const local=!!G&&G.players.some((p,i)=>enMesa(i)),on=!!(STANDALONE&&G&&!PAD.on&&(NET.phones||0)>0&&UI.full!==false&&!(local&&(UI.full!==true||enMesa(G.current))));if(document.body.classList.contains('tvfull')!==on){document.body.classList.toggle('tvfull',on);R3.W=on?1008:568;R3.H=on?518:456;try{R3.resize&&R3.resize();}catch(e){}}
  const vc=document.getElementById('vctl');if(vc&&!document.getElementById('nbtn')&&!PAD.on){const cb=document.createElement('button');cb.id='cbtn';cb.className='ib';cb.dataset.act='clrui';cb.title='Colores claros / realista';cb.textContent=CLR.on?'🎨':'📷';vc.appendChild(cb);const nb=document.createElement('button');nb.id='nbtn';nb.className='ib';nb.dataset.act='nightui';nb.title='Modo nocturno';nb.textContent='🌙';vc.appendChild(nb);if(LS.get('colonos-night',0))document.body.classList.add('nightui');}
  if(vc){let fb=document.getElementById('fbtn');const show=STANDALONE&&G&&(NET.phones||0)>0;if(show&&!fb){fb=document.createElement('button');fb.id='fbtn';fb.className='ib';fb.dataset.act='tvfull';fb.title='Pantalla completa';vc.appendChild(fb);}if(fb){fb.style.display=show?'':'none';fb.textContent=on?'☰':'⛶';}}
  let b=document.getElementById('sbar');if(!on){if(b)b.style.display='none';return;}
  if(!b){b=document.createElement('div');b.id='sbar';const w=document.getElementById('boardwrap');w.parentNode.appendChild(b);}
  b.style.display='flex';const cur=G.current;
  b.innerHTML=G.players.map((p,i)=>{const n=RES.reduce((a,r)=>a+(p.res[r]||0),0);return `<div class="tvs${i===cur?' on':''}" style="--pc:${p.color}"><i class="dot" style="--pc:${p.color}"></i><b>${esc(p.name)}</b><span>⭐${pubVP(i)}</span><span>🎴${n}</span>${G.longestHolder===i?'<span title="Camino más largo">🛣️</span>':''}${G.armyHolder===i?'<span title="Ejército más grande">⚔️</span>':''}${p.sub?'<span>🤖</span>':''}${i===cur?'<em>▶ juega</em>':''}</div>`;}).join('');}
function renderAll(){
  UI.lastAct=performance.now();R3.shDirty=1;
  if(!G){renderModal();return;}
  roSync();turnClock();checkAch();renderHdr();turnClockTick();renderLeft();renderBoard();renderRight();renderFoot();renderModal();tvFull();flushFx();if(UI.fly&&UI.fly.length){flyRes(UI.fly);UI.fly=[];}save();pushState();timerSync();aiSchedule();coach();UI.lastIn=performance.now();
}
function flushFx(){
  if(R3.on){UI.fxq.forEach((f,i)=>fx3(f.x,f.y,f.t,i));UI.fxq=[];UI.glow.forEach(id=>{R3.glow[id]=performance.now();});UI.glow=[];return;}
  const g=$('#fx');
  UI.fxq.forEach((f,i)=>{const t=document.createElementNS('http://www.w3.org/2000/svg','text');t.setAttribute('x',f.x);t.setAttribute('y',f.y-6);t.setAttribute('text-anchor','middle');t.setAttribute('class','fl');t.style.animationDelay=(i*.07)+'s';t.textContent=f.t;g.appendChild(t);setTimeout(()=>t.remove(),2400+i*70);});
  UI.fxq=[];
  UI.glow.forEach(id=>{const el=document.querySelector(`[data-hex="${id}"]`);if(el){el.classList.add('glow');setTimeout(()=>el.classList.remove('glow'),1800);}});
  UI.glow=[];
}

/* ---------- modales ---------- */
function menuHTML0(){
  const m=UI.menu;let rows='';
  for(let i=0;i<m.n;i++)rows+=`<label class="nrow"><i class="dot" style="--pc:${COLORS[i]}"></i><input id="nm${i}" maxlength="12" value="${esc(m.names[i])}"></label>`;
  const saved=loadSave()!==null;
  return `<div class="panel menu"><div class="mtitle">COLONOS</div><div class="msub">Construye, comercia y conquista la isla. Gana quien llegue a 10 puntos ⭐</div>
  <div class="row" style="margin:0 0 8px">Jugadores: <button class="btn ${m.n===3?'on':''}" data-act="mn" data-n="3">3</button><button class="btn ${m.n===4?'on':''}" data-act="mn" data-n="4">4</button></div>
  ${rows}
  <div class="row"><button class="btn pri" data-act="start">▶ Empezar</button><button class="btn" data-act="qr">📱 QR para unirse</button><button class="btn" data-act="padmode">📱 Soy jugador: ver mi mano</button>${saved?'<button class="btn" data-act="continue">↩ Continuar guardada</button>':''}${G?'<button class="btn" data-act="close">Cancelar</button>':''}</div></div>`;
}
function readNames0(){for(let i=0;i<UI.menu.n;i++){const e=document.getElementById('nm'+i);if(e)UI.menu.names[i]=e.value.trim()||('Jugador '+(i+1));}}
function rulesHTML(){
  const X=G&&G.xp&&G.xp!=='normal'?XP():null;
  return `<div class="panel"><h2>❓ Cómo se juega</h2>${X?`<div class="xprules"><h3>${X.e} Expansión: ${esc(X.n)}</h3><ul>${(X.r||[X.d]).map(l=>`<li>${l}</li>`).join('')}</ul></div>`:''}
  <ul><li><b>Objetivo:</b> llegar a ${(G&&G.target)||10} puntos ⭐ en tu turno.</li>
  <li><b>Puntos:</b> poblado 1, ciudad 2, camino más largo (5 o más tramos seguidos) 2, ejército más grande (3 o más caballeros jugados) 2, cartas de punto 1 cada una.</li>
  <li><b>Cartas de desarrollo:</b>${devInfoHTML('devinfo inrules')}</li>
  <li><b>Turno:</b> tira los dados y cobra recursos de las casillas con ese número. Luego construye, comercia y termina el turno.</li>
  <li><b>Un 7:</b> quien tenga más de 7 cartas descarta la mitad. Mueves el ladrón y robas una carta a alguien junto a esa casilla.</li>
  <li><b>Distancia:</b> dos poblados nunca pueden estar en puntos vecinos. Los nuevos se conectan a tus carreteras.</li>
  <li><b>Puertos:</b> el banco cambia 4 iguales por 1. Un puerto 3:1 cambia 3 iguales por 1. Un puerto 2:1 cambia 2 del recurso indicado por 1.</li>
  <li><b>Tu mano es secreta:</b> mantén pulsado 👁 para verla un momento. El candado 🔒 la deja fija en pantalla.</li>
  ${STANDALONE?'<li><b>Mando en el móvil:</b> escanead el QR y elegid jugador. Desde el móvil tiráis, construís, comerciáis y veis vuestras cartas en privado.</li><li><b>Quien dirige 👑:</b> el primer móvil que entra puede elegir modo y jugadores, empezar, pausar, cambiar el ritmo de los bots, poner un bot por quien se levante y pedir la revancha. Puede pasar el mando a otro.</li><li><b>Tratos:</b> desde el móvil puedes ofrecer un trato a uno o a todos 📣. Los bots también os harán ofertas en su turno.</li>':'<li><b>Mando en el móvil:</b> si tus amigos abren este mismo enlace con su cuenta de Claude (invitados desde Compartir) y pulsan 📱 en el menú, ven su mano en su móvil y descartan allí con un 7.</li>'}</ul>
  <table><tr><th>Construir</th><th>Coste</th></tr>
  <tr><td>🛣️ Carretera</td><td>${costStr(COST.road)}</td></tr><tr><td>🏠 Poblado</td><td>${costStr(COST.settlement)}</td></tr>
  <tr><td>🏙️ Ciudad (mejora un poblado)</td><td>${costStr(COST.city)}</td></tr><tr><td>🃏 Carta de desarrollo</td><td>${costStr(COST.dev)}</td></tr></table>
  <p class="credits" style="font-size:12px;opacity:.6;margin-top:10px">Sonido de lluvia: earshot de Leon Lin (licencia MIT), a partir de grabaciones de dominio público (CC0) de Joseph Sardin (BigSoundBank.com) y del usuario cocaine (freesound.org).</p>
  <div class="row"><button class="btn" data-act="close">Cerrar</button></div></div>`;
}
function logHTML0(){return `<div class="panel"><h2>📜 Historial</h2>${G.log.slice().reverse().slice(0,40).map(l=>`<div class="logl">${esc(l)}</div>`).join('')}<div class="row"><button class="btn" data-act="close">Cerrar</button></div></div>`;}
function newqHTML0(){return `<div class="panel menu"><h2>⚙️ Menú</h2><p>¿Empezar una partida nueva? Se perderá la partida actual.</p><div class="row"><button class="btn pri" data-act="menu">Sí, nueva partida</button><button class="btn" data-act="close">Seguir jugando</button></div></div>`;}
function devHTML(){
  const p=cur(),cnt={};p.dev.forEach(t=>cnt[t]=(cnt[t]||0)+1);
  const pad=padHas(G.current);
  const rows=Object.keys(DEVN).filter(t=>pad||cnt[t]).map(t=>`<button class="btn dv" data-act="playdev" data-t="${t}" ${G.devPlayed?'disabled':''}><span class="dvi">${DEVN[t].e}</span><span><b>${DEVN[t].n}</b>${pad?'':' ×'+cnt[t]}<br><small>${DEVN[t].l}</small></span></button>`).join('');
  return `<div class="panel menu" style="width:520px"><h2>✨ Jugar carta</h2>${rows||'<p>No tienes cartas jugables.</p>'}${p.newDev.length?`<p>Las cartas compradas este turno se pueden jugar en el siguiente.</p>`:''}${p.vpCards&&!pad?`<p>🏆 Además tienes ${p.vpCards} punto${p.vpCards>1?'s':''} oculto${p.vpCards>1?'s':''}: ya cuenta${p.vpCards>1?'n':''} sin jugarlo${p.vpCards>1?'s':''}.</p>`:''}<details class="dvdet"><summary>📖 ¿Qué hace cada carta?</summary>${devInfoHTML()}</details><div class="row"><button class="btn" data-act="close">Cerrar</button></div></div>`;
}
function bankHTML(){
  const p=cur(),B=UI.bank||(UI.bank={give:null,get:null});
  const g=RES.map(r=>{const k=ratio(G.current,r);return `<button class="btn tile ${B.give===r?'on':''}" data-act="bg" data-r="${r}" ${privOn()||p.res[r]>=k?'':'disabled'}>${RI[r].e}<small>${k}:1</small></button>`;}).join('');
  const t=RES.map(r=>`<button class="btn tile ${B.get===r?'on':''}" data-act="bt" data-r="${r}" ${B.give&&B.give!==r&&bankHas(r)>0?'':'disabled'}>${RI[r].e}</button>`).join('');
  const lab=B.give&&B.get?`Cambiar ${ratio(G.current,B.give)} ${RI[B.give].e} por 1 ${RI[B.get].e}`:'Elige qué das y qué recibes';
  return `<div class="panel menu" style="width:600px"><h2>🏦 Comerciar con el banco</h2><p>Das:</p><div class="row" style="margin-top:0">${g}</div><p>Recibes 1:</p><div class="row" style="margin-top:0">${t}</div><div class="row"><button class="btn pri" data-act="bdo" ${B.give&&B.get?'':'disabled'}>${lab}</button><button class="btn" data-act="close">Cerrar</button></div></div>`;
}
function stepRow(label,kind){
  return `<div class="trow"><div class="tl">${label}</div>${RES.map(r=>`<div class="st"><div class="se" style="background:${RI[r].c1}">${RI[r].e}</div><div class="sc"><button class="sb" data-act="ts" data-k="${kind}" data-r="${r}" data-d="-1">−</button><b>${UI.trade[kind][r]}</b><button class="sb" data-act="ts" data-k="${kind}" data-r="${r}" data-d="1">+</button></div></div>`).join('')}</div>`;
}
function tradeHTML(){
  const T=UI.trade||(UI.trade={give:zero(),get:zero(),stage:0});
  if(T.stage===2)return auctionHTML();
  if(T.stage===0)return `<div class="panel"><h2>🤝 Oferta a los demás jugadores</h2>${stepRow('Ofreces','give')}${stepRow('Pides','get')}<div class="row"><button class="btn pri" data-act="toffer" ${sumRes(T.give)&&sumRes(T.get)?'':'disabled'}>Proponer</button><button class="btn" data-act="tauc" ${sumRes(T.give)?'':'disabled'}>🔨 Subastar lo que ofreces</button><button class="btn" data-act="close">Cancelar</button></div></div>`;
  const sd=RES.map(r=>RI[r].e.repeat(T.give[r])).join(''),sg=RES.map(r=>RI[r].e.repeat(T.get[r])).join('');
  const btns=G.players.map((q,i)=>{if(i===G.current)return '';if(isAI(i)){const ok=T.ai&&T.ai[i];return `<button class="btn" data-act="taccept" data-p="${i}" ${ok?'':'disabled'}><i class="dot" style="--pc:${q.color}"></i> 🤖 ${esc(q.name)} ${ok?'acepta':'no quiere'}</button>`;}return `<button class="btn" data-act="taccept" data-p="${i}"><i class="dot" style="--pc:${q.color}"></i> ${esc(q.name)} acepta</button>`;}).join('');
  return `<div class="panel menu"><h2>🤝 ${esc(cur().name)} ofrece</h2><p style="font-size:28px">${sd} ➜ ${sg}</p><p>Habladlo en voz alta. Toca el nombre de quien acepta el trato.</p><div class="row">${btns}</div><div class="row"><button class="btn" data-act="tback">Cambiar oferta</button><button class="btn" data-act="close">Cancelar</button></div></div>`;
}
function plentyHTML(){
  const sel=UI.plenty;
  return `<div class="panel menu" style="width:600px"><h2>🎁 Año de abundancia</h2><p>Elige 2 recursos del banco (${sel.length}/2): ${sel.map(r=>RI[r].e).join(' ')}</p><div class="row">${RES.map(r=>`<button class="btn tile" data-act="pl" data-r="${r}" ${bankHas(r)-sel.filter(x=>x===r).length>0?'':'disabled'}>${RI[r].e}</button>`).join('')}</div></div>`;
}
function monoHTML(){return `<div class="panel menu" style="width:600px"><h2>💰 Monopolio</h2><p>Elige un recurso: todos los demás te darán todas las que tengan.</p><div class="row">${RES.map(r=>`<button class="btn tile" data-act="mo" data-r="${r}">${RI[r].e}</button>`).join('')}</div></div>`;}
function discardHTML(){
  const pi=G.discardQueue[0],p=G.players[pi],need=Math.floor(cardCount(p)/2);
  if(padHas(pi)&&UI.forceLocal!==pi)return `<div class="panel menu" style="width:520px"><h2>🎲 7: <i class="dot" style="--pc:${p.color}"></i> ${esc(p.name)} descarta ${need}</h2><p>📱 Lo hace en su móvil. Esperando…</p><div class="row"><button class="btn" data-act="local">Descartar aquí</button></div></div>`;
  if(UI.discFor!==pi||!UI.disc){UI.disc=zero();UI.discFor=pi;}
  const sel=sumRes(UI.disc);
  return `<div class="panel"><h2>🎲 7: <i class="dot" style="--pc:${p.color}"></i> ${esc(p.name)} descarta ${need}</h2><p>Tienes ${cardCount(p)} cartas. Elige ${need} para devolver al banco (${sel}/${need}).</p>
  <div class="trow">${RES.map(r=>`<div class="st"><div class="se" style="background:${RI[r].c1}">${RI[r].e}</div><div class="sc"><button class="sb" data-act="ds" data-r="${r}" data-d="-1">−</button><b>${privOn()?'?':p.res[r]-UI.disc[r]}</b><button class="sb" data-act="ds" data-r="${r}" data-d="1">+</button></div></div>`).join('')}</div>
  <p style="text-align:center;font-size:13px">${privOn()?'Mira tus cartas en tu móvil y elige aquí cuántas devuelves de cada tipo.':'El número es lo que te quedaría. Los demás, no miréis 😉'}</p>
  <div class="row"><button class="btn pri" data-act="ddo" ${sel===need?'':'disabled'}>Descartar</button></div></div>`;
}
function stealHTML(){
  return `<div class="panel menu" style="width:520px"><h2>🥷 ¿A quién robas?</h2><div class="row">${G.victims.map(i=>`<button class="btn tile" style="width:150px;font-size:16px" data-act="sv" data-p="${i}"><i class="dot" style="--pc:${G.players[i].color}"></i>${esc(G.players[i].name)}<small>${cardCount(G.players[i])} cartas</small></button>`).join('')}</div></div>`;
}
function overHTML0(){
  const w=G.players[G.winner];
  const order=G.players.map((p,i)=>i).sort((a,b)=>totalVP(b)-totalVP(a));
  let conf='';for(let i=0;i<30;i++)conf+=`<span class="conf" style="left:${Math.random()*100}%;animation-delay:${Math.random()*3}s">${['🎉','⭐','🏆','✨'][i%4]}</span>`;
  return `${conf}<div class="panel menu" style="position:relative"><h2 style="font-size:34px">🏆 ¡Gana ${esc(w.name)}!</h2><table>${order.map(i=>`<tr><td><i class="dot" style="--pc:${G.players[i].color}"></i> ${esc(G.players[i].name)}</td><td>⭐ ${totalVP(i)}</td></tr>`).join('')}</table><div class="row"><button class="btn pri" data-act="menu">Nueva partida</button></div></div>`;
}

/* ---------- eventos ---------- */
/* botones que no cambian la partida: funcionan siempre, también mientras ruedan los dados */
const UI_ONLY=new Set(['snd','mus','voz','fs','log','qr','rules','close','v3d','vq','vcine','vpan','vreset','uxtv','uxvox','uxvt','uxpriv','uxsave','tvfull','nightui','clrui','ach','hqr','hqr0','install','gopen','gnext','gprev','gclose','keep','pdinfo']);
function act0(a,d){
  if(UI.rolling&&!UI_ONLY.has(a)){if(!PAD.on&&G&&!isAI(G.current))toast('🎲 Un momento, que están rodando los dados');return;}if(G&&isAI(G.current)&&['roll','end','mode','v','e','h','buy','dev','playdev','bank','trade','sv'].includes(a))return;if(UI.replay&&a!=='replay'){endReplay();return;}if(G&&G.paused&&!PAD.on&&!UI_ONLY.has(a)&&!['pausa','menu','newq','sub','subback','rules','log'].includes(a)){toast('⏸️ La partida está en pausa');return;}
  if(PAD.on){padAct(a,d);return;}
  if(!G&&!['mn','modo','mopen','rules','start','continue','padmode','qr','close','v3d','vreset','vq','vcine','tut','uxpriv','uxvox','uxvt','vcan','sumx','vpan','uxtv','uxsave'].includes(a))return;
  switch(a){
    case 'padmode':enterPad();return;
    case 'v3d':setMode3D(!R3.on);return;
    case 'vreset':R3.pan.x=0;R3.pan.z=0;R3.cine=false;$('#cbtn').classList.remove('on');R3.tt=0;R3.tp=.92;R3.td=(R3.base||650);return;
    case 'vq':setQuality((R3.q+2)%3,true);toast('Calidad gráfica: '+QL[R3.q].n+(R3.q===2&&R3.igpu?' · puede ir lenta en esta gráfica':''));return;
    case 'vcine':R3.cine=!R3.cine;$('#cbtn').classList.toggle('on',R3.cine);if(!R3.cine){R3.tp=.92;R3.td=(R3.base||650);}return;
    case 'local':UI.forceLocal=G.discardQueue[0];renderModal();return;
    case 'pausa':pausa(!(G&&G.paused));return;
    case 'sub':subOn(+d.i);return;
    case 'subback':subOff(+d.i);return;
    case 'seguiraqui':if(G){G.seatPh=G.seatPh||{};G.seatPh[+d.i]=0;UI.pauseFor=null;pauseDraw();renderAll();}return;
    case 'modo':readNames();setModo(d.v);renderModal();if(ROOM&&ROOM.lobbyAll)ROOM.lobbyAll();return;
    case 'mopen':UI.mopen=!UI.mopen;return;
    case 'again':unlockAudio();revancha();return;
    case 'ritmo':if(G){G.opts.ritmo=((+G.opts.ritmo||0)+1)%3;renderModal();}return;
    case 'mn':readNames();UI.menu.n=+d.n;renderModal();return;
    case 'rogo':{roDone();return;}
    case 'install':{const ev=UI.instEv;if(ev){UI.instEv=null;ev.prompt();ev.userChoice&&ev.userChoice.then(()=>{const el=document.getElementById('offl');if(el)el.innerHTML=offHTML();});}return;}
    case 'roroll':{roRoll(roWho());return;}
    case 'start':{unlockAudio();readNames();newGame(UI.menu.names.slice(0,UI.menu.n));if(!window.__noOrder)rollOff();renderAll();NAR.lr=NAR.la=null;NAR.rob={};NAR.dados=[];voz(G.xp&&G.xp!=='normal'?'introx_'+G.xp:(G.target||10)<=8&&suer(.6)?'introx_rapida':'intro',PICK(['Bienvenidos a la isla, colonos. Que comience la aventura.','Una nueva tierra os espera. Que comience la leyenda.']),3);return;}
    case 'continue':{unlockAudio();const s=loadSave();if(s){G=s;ensureExtras();fitBoard();R3.hc=null;UI.modal=null;UI.mode=null;UI.sig=null;R3.sig=null;if(G.paused){G.tT0=Date.now();G.paused=0;}renderAll();}return;}
    case 'menu':alMenu();return;
    case 'clrui':CLR.on=!CLR.on;LS.set('colonos-clr',CLR.on?1:0);for(const k in numTexC)delete numTexC[k];R3.sig=null;R3.hc=null;try{if(G&&R3.on)renderBoard();}catch(x){}{const b=document.getElementById('cbtn');if(b)b.textContent=CLR.on?'🎨':'📷';}toast(CLR.on?'🎨 Colores claros: cada recurso con su color':'📷 Modo realista');return;
    case 'nightui':{const on=!document.body.classList.contains('nightui');document.body.classList.toggle('nightui',on);LS.set('colonos-night',on?1:0);toast(on?'🌙 Modo nocturno: menos brillo':'☀️ Brillo normal');try{if(SND&&SND.mg)SND.mg.gain.value=on?.5:1;}catch(x){}return;}
    case 'tvfull':UI.full=!document.body.classList.contains('tvfull');tvFull();if(UI.full&&!document.body.classList.contains('tvfull'))toast('Pantalla completa cuando no juegue nadie en este ordenador');return;
    case 'qr':if(navigator.onLine===false)toast('📴 Sin internet: los móviles no pueden conectarse hasta que vuelva la conexión');if(UI.modal==='menu'&&document.getElementById('nm0'))try{readNames();}catch(x){}UI.qrBack=UI.modal==='menu'?'menu':null;UI.modal='qr';renderModal();return;
    case 'close':if(!G){UI.modal='menu';renderModal();return;}if(G&&G.phase!=='over'){UI.modal=null;UI.trade=null;UI.bank=null;renderAll();}return;
    case 'rules':case 'log':case 'newq':if(!G&&document.getElementById('nm0'))readNames();UI.modal=a;renderModal();return;
    case 'snd':UI.snd=!UI.snd;unlockAudio();audioPrefs();renderHdr();toast(UI.snd?'🔊 Sonido activado':'🔇 Sonido apagado (música, efectos y narrador)');return;
    case 'mus':UI.mus=!UI.mus;unlockAudio();audioPrefs();renderHdr();toast(UI.mus?(UI.snd?'🎵 Música activada':'🎵 Música activada (el sonido general sigue apagado 🔇)'):'🎵 Música desactivada');return;
    case 'voz':UI.voz=!UI.voz;unlockAudio();audioPrefs();renderHdr();toast(UI.voz?(UI.snd?'🗣️ Narrador activado':'🗣️ Narrador activado (el sonido general sigue apagado 🔇)'):'🗣️ Narrador desactivado');if(UI.voz&&UI.snd)voz('prueba','Narrador activado',3);return;
    case 'replay':startReplay();return;
    case 'myhand':askHand(d.p!=null?+d.p:G.current);return;
    case 'hqr':askHand(+d.p);return;
    case 'hqr0':UI.modal='whohand';renderModal();return;
    case 'pk':pinKey(d.n);return;
    case 'uxpriv':UI.priv=!UI.priv;saveUX();renderModal();renderFoot();return;
    case 'vcan':UI.sel=null;hidePrev();renderBoard();return;
    case 'sumx':{const e=$('#sumb');if(e)e.className='';return;}
    case 'tutok':if(G&&G.tut&&!G.tut.done.includes(d.id))G.tut.done.push(d.id);coach();return;
    case 'tut':unlockAudio();startTutorial();return;
    case 'uxtv':UI.tv=!UI.tv;saveUX();fit();renderModal();return;
    case 'uxhab':AUD.hab=+d.v;saveAud();renderModal();return;
    case 'uxvox':VOX.voice=d.v;saveAud();unlockAudio();renderModal();voz('prueba','Soy la voz que narrará vuestra leyenda.',3);return;
    case 'uxvt':unlockAudio();if(VOX.voice==='locutor'){voz(PICK(['intro','cuento','siete','dragon','wx_storm','revancha']),null,3);return;}say(PICK(['Los dados han hablado: ¡ocho! Las tierras despiertan.','¡Gloria a los colonos de la isla!','Se acerca una tormenta sobre el mar.']),1);return;
    case 'uxsave':UI.saver=!UI.saver;saveUX();renderModal();return;
    case 'vpan':UI.panMode=!UI.panMode;{const b=$('#pbtn');if(b)b.classList.toggle('on',UI.panMode);}toast(UI.panMode?'✋ Arrastra para mover el mapa':'🔄 Arrastra para girar el mapa');return;
    case 'pofok':answerOffer(UI.pof,true);return;
    case 'pofno':answerOffer(UI.pof,false);return;
    case 'fs':try{const el=document.documentElement;if(document.fullscreenElement)document.exitFullscreen();else (el.requestFullscreen||el.webkitRequestFullscreen).call(el);}catch(e){}return;
    case 'keep':UI.keep=!UI.keep;renderFoot();return;
    case 'roll':doRoll();return;
    case 'end':endTurn();return;
    case 'mode':{if(G.phase!=='main')return;UI.sel=null;hidePrev();UI.mode=UI.mode===d.m?null:d.m;renderBoard();renderRight();return;}
    case 'v':clickVertex(+d.id);return;
    case 'e':clickEdge(+d.id);return;
    case 'h':clickHex(+d.id);return;
    case 'buy':buyDev();return;
    case 'xp':xpDo(d.id);return;
    case 'dev':UI.modal='dev';renderModal();return;
    case 'playdev':playDev(d.t);return;
    case 'bank':UI.bank={give:null,get:null};UI.modal='bank';renderModal();return;
    case 'bg':UI.bank.give=d.r;if(UI.bank.get===d.r)UI.bank.get=null;renderModal();return;
    case 'bt':UI.bank.get=d.r;renderModal();return;
    case 'bdo':{const B=UI.bank,p=cur();if(!B.give||!B.get)return;const k=ratio(G.current,B.give);if(p.res[B.give]<k){toast('🚫 No tienes suficientes cartas de ese tipo');return;}if(bankHas(B.get)<1)return;p.res[B.give]-=k;p.res[B.get]++;sfx('coin');log(`🏦 ${p.name} cambia ${k} ${RI[B.give].e} por 1 ${RI[B.get].e}`);toast(`🏦 ${p.name} cambia ${k} ${RI[B.give].e} por 1 ${RI[B.get].e}`);UI.modal=null;UI.bank=null;beep(500,.12);renderAll();return;}
    case 'trade':UI.trade={give:zero(),get:zero(),stage:0};UI.modal='trade';renderModal();return;
    case 'ts':{const T=UI.trade,p=cur();let v=T[d.k][d.r]+(+d.d);v=Math.max(0,Math.min(d.k==='give'?p.res[d.r]:9,v));T[d.k][d.r]=v;renderModal();return;}
    case 'toffer':{const T=UI.trade;if(sumRes(T.give)&&sumRes(T.get)&&canAfford(cur(),T.give)){T.stage=1;T.ai={};G.players.forEach((q,i)=>{if(i!==G.current&&isAI(i))T.ai[i]=aiAccepts(i,T.give,T.get);});renderModal();}return;}
    case 'tback':UI.trade.stage=0;renderModal();return;
    case 'tauc':{const T=UI.trade;if(!sumRes(T.give)||!canAfford(cur(),T.give))return;T.stage=2;T.bids=G.players.map((q,i)=>i!==G.current&&isAI(i)?aiBid(i,T.give):zero());voz('subasta','Subasta abierta',1);renderModal();return;}
    case 'bs':{const T=UI.trade,q=G.players[+d.p],b=T.bids[+d.p];b[d.r]=Math.max(0,Math.min(q.res[d.r],b[d.r]+(+d.d)));renderModal();return;}
    case 'bacc':{const T=UI.trade,p=cur(),i=+d.p,q=G.players[i],b=T.bids[i];if(!sumRes(b)||!canAfford(q,b)||!canAfford(p,T.give))return;RES.forEach(r=>{p.res[r]+=b[r]-T.give[r];q.res[r]+=T.give[r]-b[r];});ensureExtras();G.st.trades[G.current]++;G.st.trades[i]++;sfx('coin');log(`🔨 ${p.name} subasta y gana la puja de ${q.name}`);toast(`🔨 ${q.name} gana la subasta`);UI.modal=null;UI.trade=null;renderAll();return;}
    case 'taccept':{const T=UI.trade,p=cur(),q=G.players[+d.p];if(!canAfford(p,T.give))return;if(!canAfford(q,T.get)){toast(`🚫 ${q.name} no tiene lo que pides`);return;}RES.forEach(r=>{p.res[r]+=T.get[r]-T.give[r];q.res[r]+=T.give[r]-T.get[r];});ensureExtras();G.st.trades[G.current]++;G.st.trades[+d.p]++;sfx('coin');log(`🤝 ${p.name} comercia con ${q.name}`);toast(`🤝 ${p.name} y ${q.name} cierran un trato`);UI.modal=null;UI.trade=null;beep(560,.15);renderAll();return;}
    case 'pl':{UI.plenty.push(d.r);if(UI.plenty.length>=2){const p=cur();UI.plenty.forEach(r=>{if(bankHas(r)>0)p.res[r]++;});log(`🎁 ${p.name} toma ${UI.plenty.map(r=>RI[r].e).join('')}`);UI.plenty=[];UI.modal=null;renderAll();}else renderModal();return;}
    case 'mo':{const p=cur();let tot=0;G.players.forEach((q,i)=>{if(i!==G.current){tot+=q.res[d.r];p.res[d.r]+=q.res[d.r];q.res[d.r]=0;}});log(`💰 ${p.name} se lleva ${tot} ${RI[d.r].e}`);toast(`💰 ${p.name} se lleva ${tot} ${RI[d.r].e}`);UI.modal=null;renderAll();return;}
    case 'ds':discardStep(d);return;
    case 'ddo':{const p=G.players[G.discardQueue[0]],need=Math.floor(cardCount(p)/2);if(sumRes(UI.disc)!==need)return;applyDiscard(UI.disc);return;}
    case 'sv':steal(+d.p);renderAll();return;
  }
}
function applyDiscard(c){
  const p=G.players[G.discardQueue[0]];
  RES.forEach(r=>{p.res[r]-=c[r];});
  sinceEnsure();G.since[G.discardQueue[0]].lost+=sumRes(c);log(`${p.name} descarta ${sumRes(c)} cartas`);
  G.discardQueue.shift();UI.disc=null;UI.discFor=-1;UI.forceLocal=-1;
  if(!G.discardQueue.length)G.phase='robber';
  renderAll();
}
function discardStep(d){
  // "−" descarta una carta de ese recurso, "+" la recupera
  const pi=G.discardQueue[0],p=G.players[pi],need=Math.floor(cardCount(p)/2);
  const dir=+d.d;let v=UI.disc[d.r]+(dir<0?1:-1);
  v=Math.max(0,Math.min(p.res[d.r],v));
  if(dir<0&&sumRes(UI.disc)>=need)return;
  UI.disc[d.r]=v;renderModal();
}
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-act]');if(!t||t.disabled)return;if(t.getAttribute('aria-disabled')==='true'){toast('🚫 '+(t.dataset.why||'Ahora no se puede'));return;}
  try{if(navigator.wakeLock)navigator.wakeLock.request('screen').catch(()=>{});}catch(x){}
  act(t.dataset.act,t.dataset);
});
function peek(on){if(UI.peek===on)return;UI.peek=on;const f=$('#foot');if(f)f.classList.toggle('show',on||UI.keep);}
document.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('[data-hold]'))peek(true);});
['pointerup','pointercancel','pointerleave'].forEach(ev=>document.addEventListener(ev,()=>peek(false)));
window.addEventListener('blur',()=>peek(false));

