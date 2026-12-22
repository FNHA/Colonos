/* Motor de reglas de Fichazo. Sin DOM: se usa en la tele, en el móvil, en el hilo de los bots y en las pruebas. */
(function(root){
'use strict';
const COLOR_NAMES=['rojo','azul','naranja','negro'];
const COLOR_PL=['rojas','azules','naranjas','negras'];
function tile(id){const d=id%106;if(d>=104)return{id,j:true,n:0,c:-1};return{id,j:false,n:d%13+1,c:Math.floor(d/13)%4};}
const isJoker=id=>id%106>=104;
function fullSet(copies){const a=[];for(let k=0;k<copies;k++)for(let d=0;d<106;d++)a.push(k*106+d);return a;}
function shuffle(a,rnd){rnd=rnd||Math.random;for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));const t=a[i];a[i]=a[j];a[j]=t;}return a;}

/* ¿La lista de fichas forma un grupo o una escalera? Devuelve orden, valores que representa cada ficha y puntos. */
function analyze(ids){
  const t=ids.map(tile),len=t.length,real=t.filter(x=>!x.j);
  if(len<3)return{ok:false,err:'Una combinación necesita al menos 3 fichas (hay '+len+')'};
  let group=null,run=null;
  const nums=new Set(real.map(x=>x.n)),cols=new Set(real.map(x=>x.c));
  if(nums.size<=1&&cols.size===real.length&&len<=4){
    const n=real.length?real[0].n:13,missing=[0,1,2,3].filter(c=>!cols.has(c));
    const order=real.slice().sort((a,b)=>a.c-b.c).concat(t.filter(x=>x.j));
    group={ok:true,type:'group',order:order.map(x=>x.id),vals:order.map(x=>x.j?{n,cs:missing}:{n,cs:[x.c]}),points:n*len};
  }
  if(cols.size<=1&&nums.size===real.length&&len<=13){
    const c=real.length?real[0].c:0;
    const mn=real.length?Math.min(...real.map(x=>x.n)):1,mx=real.length?Math.max(...real.map(x=>x.n)):1;
    const lo=Math.max(1,mx-len+1),hi=Math.min(mn,14-len);
    if(lo<=hi){
      let s=null,order=null;
      const fits=(arr,s)=>arr.every((x,i)=>x.j||x.n===s+i);
      for(let k=hi;k>=lo&&s===null;k--)if(fits(t,k)){s=k;order=t;}
      if(s===null){const rv=t.slice().reverse();for(let k=hi;k>=lo&&s===null;k--)if(fits(rv,k)){s=k;order=rv;}}
      if(s===null){s=hi;const js=t.filter(x=>x.j);order=[];for(let i=0;i<len;i++){const r=real.find(x=>x.n===s+i);order.push(r||js.shift());}}
      run={ok:true,type:'run',order:order.map(x=>x.id),vals:order.map((x,i)=>({n:s+i,cs:[c]})),points:len*s+len*(len-1)/2};
    }
  }
  if(group&&run)return t[0].j||run.points>group.points?run:group;
  if(group||run)return group||run;
  return{ok:false,err:explain(t,real,nums,cols)};
}
function explain(t,real,nums,cols){
  const len=t.length;
  if(nums.size===1){
    if(len>4)return'Un grupo tiene como máximo 4 fichas, una de cada color';
    const rep=real.find((x,i)=>real.findIndex(y=>y.c===x.c)!==i);
    if(rep)return'Ese grupo repite color (dos '+COLOR_PL[rep.c]+')';
  }
  const s=real.map(x=>x.n).sort((a,b)=>a-b);
  if(cols.size===1){
    const dup=s.find((n,i)=>s[i+1]===n);
    if(dup!==undefined)return'Esa escalera repite el '+dup;
    if(s.includes(13)&&s.includes(1))return'El 1 no va detrás del 13';
    return'A esa escalera le faltan números: deben ser seguidos';
  }
  if(nums.size===s.length&&s[s.length-1]-s[0]<len)return'Esa escalera no es del mismo color';
  return'Ni grupo (mismo número y colores distintos) ni escalera (mismo color y seguidos)';
}
const sum=a=>a.reduce((x,y)=>x+y,0);
const rackPoints=ids=>sum(ids.map(id=>isJoker(id)?30:tile(id).n));
const sameTiles=(a,b)=>a.length===b.length&&a.slice().sort((x,y)=>x-y).join()===b.slice().sort((x,y)=>x-y).join();
const flat=table=>[].concat(...table.map(s=>s.t));

/* Comprueba una jugada completa. start/end: mesas [{id,t:[ids]}]; rackStart/rackEnd: ids sin huecos. */
function validateTurn(start,end,rackStart,rackEnd,opened,minMeld){
  const endT=flat(end),startT=flat(start),rs=new Set(rackStart),re=new Set(rackEnd);
  if(rackEnd.some(id=>!rs.has(id)))return{ok:false,err:'No puedes llevarte al atril fichas de la mesa'};
  const placed=rackStart.filter(id=>!re.has(id));
  if(!sameTiles(endT,startT.concat(placed)))return{ok:false,err:'Faltan o sobran fichas en la mesa'};
  if(!placed.length)return{ok:false,err:'No has puesto ninguna ficha tuya',placed};
  const an=[];
  for(const s of end){const a=analyze(s.t);if(!a.ok)return{ok:false,err:a.err,set:s.id,placed};an.push(a);}
  let points=0;
  if(!opened){
    const keys=new Set(end.map(s=>s.t.slice().sort((a,b)=>a-b).join()));
    if(start.some(s=>!keys.has(s.t.slice().sort((a,b)=>a-b).join())))return{ok:false,err:'En la primera bajada no puedes tocar las combinaciones de la mesa',placed};
    const pl=new Set(placed);
    end.forEach((s,i)=>{if(s.t.every(id=>pl.has(id)))points+=an[i].points;});
    if(points<minMeld)return{ok:false,err:'La primera bajada suma '+points+', faltan '+(minMeld-points)+' puntos',points,placed};
  }else{
    const jerr=jokerCheck(start,end,an);
    if(jerr)return{ok:false,err:jerr.err,set:jerr.set,placed};
  }
  return{ok:true,points,placed};
}
/* ¿Algún comodín de esa combinación puede seguir valiendo lo mismo que antes? */
function canStand(ids,a,was){
  const t=ids.map(tile),real=t.filter(x=>!x.j);
  if(a.type==='group')return real.every(x=>x.n===was.n)&&was.cs.some(c=>!real.some(x=>x.c===c));
  const len=t.length,mn=Math.min(...real.map(x=>x.n)),mx=Math.max(...real.map(x=>x.n));
  if(!was.cs.includes(real[0].c)||real.some(x=>x.n===was.n))return false;
  return was.n>=Math.max(1,mx-len+1)&&was.n<=Math.min(13,mn+len-1);
}
/* Un comodín de la mesa solo cambia de valor si la ficha que representaba ocupa su sitio. */
function jokerCheck(start,end,an){
  for(const s of start){
    const a=analyze(s.t);if(!a.ok)continue;
    for(let i=0;i<a.order.length;i++){
      const jid=a.order[i];if(!isJoker(jid))continue;
      const was=a.vals[i];
      const ei=end.findIndex(x=>x.t.includes(jid));
      if(canStand(end[ei].t,an[ei],was))continue;
      const old=new Set(s.t.filter(id=>!isJoker(id)));
      const replaced=end.some(x=>x.t.some(id=>old.has(id))&&x.t.some(id=>{if(old.has(id)||isJoker(id))return false;const q=tile(id);return q.n===was.n&&was.cs.includes(q.c);}));
      if(!replaced){const cn=was.cs.length===1?' '+COLOR_NAMES[was.cs[0]]:'';
        return{err:'Para recuperar el comodín pon en su sitio la ficha que representa (un '+was.n+cn+')',set:end[ei].id};}
    }
  }
  return null;
}

/* ---------- Partida ---------- */
const DEFAULTS={timer:0,minMeld:30,rounds:1};
function compact(r){return r.filter(x=>x!==null&&x!==undefined);}
/* Sorteo del orden: la ficha más alta empieza; los empatados vuelven a robar; el comodín no cuenta (se roba otra). */
function orderDraw(n,pool,rnd){
  const p=pool.slice();shuffle(p,rnd);let k=0;
  const draw=()=>{let id;do{if(k>=p.length){k=0;shuffle(p,rnd);}id=p[k++];}while(isJoker(id));return id;};
  const history=Array.from({length:n},()=>[]);const rounds=[];
  function solve(ids){
    const r=ids.map(i=>({p:i,tile:draw()}));rounds.push(r);r.forEach(x=>history[x.p].push(x.tile));
    const by={};r.forEach(x=>{(by[tile(x.tile).n]=by[tile(x.tile).n]||[]).push(x.p);});
    return [].concat(...Object.keys(by).map(Number).sort((a,b)=>b-a).map(v=>by[v].length>1?solve(by[v]):by[v]));
  }
  const order=solve([...Array(n).keys()]);
  return{order,rounds,history};
}
function newMatch(players,opts,rnd){
  const G={v:1,opts:Object.assign({},DEFAULTS,opts),players:players.map(p=>({name:p.name,color:p.color,bot:p.bot||null,score:0,rack:[],opened:false})),round:0};
  newRound(G,rnd);return G;
}
function newRound(G,rnd){
  const n=G.players.length;const pool=fullSet(n>4?2:1);
  const od=orderDraw(n,pool,rnd);shuffle(pool,rnd);
  G.round++;G.pool=pool;G.table=[];G.nextSet=1;G.order=od.order;G.draw=od.rounds;G.phase='order';G.turn=od.order[0];G.turnNo=(G.turnNo||0)+1;G.passes=0;G.last=null;G.result=null;
  G.players.forEach(p=>{p.opened=false;p.rack=G.pool.splice(0,14);});
}
function beginTurns(G,now){if(G.phase!=='order')return;G.phase='turn';startTurn(G,now);}
function startTurn(G,now){
  G.turnStart=now||Date.now();
  G.draft={table:G.table.map(s=>({id:s.id,t:s.t.slice()})),rack:G.players[G.turn].rack.slice(),dirty:false};
}
/* El móvil propone cómo queda la mesa y su atril; aquí solo se exige que no haga trampas. */
function setDraft(G,p,table,rack){
  if(G.phase!=='turn'||p!==G.turn)return false;
  if(!Array.isArray(table)||!Array.isArray(rack)||rack.length>240||table.length>100)return false;
  const t=[];for(const s of table){if(!s||!Array.isArray(s.t)||!Number.isInteger(s.id))return false;if(s.t.length)t.push({id:s.id,t:s.t.slice()});}
  const r=compact(rack),start=compact(G.players[p].rack),sr=new Set(start),rr=new Set(r);
  if(rr.size!==r.length||r.some(id=>!sr.has(id)))return false;
  const placed=start.filter(id=>!rr.has(id));
  if(!sameTiles(flat(t),flat(G.table).concat(placed)))return false;
  if(new Set(t.map(s=>s.id)).size!==t.length)return false;
  G.draft={table:t,rack:rack.slice(),dirty:placed.length>0||JSON.stringify(t)!==JSON.stringify(G.table)};
  t.forEach(s=>{if(s.id>=G.nextSet)G.nextSet=s.id+1;});
  return true;
}
/* Reordenar el atril (en cualquier momento). */
function setRack(G,p,rack){
  const pl=G.players[p];if(!pl||!Array.isArray(rack)||rack.length>240)return false;
  if(G.phase==='turn'&&p===G.turn)return setDraft(G,p,G.draft.table,rack);
  if(!sameTiles(compact(rack),compact(pl.rack)))return false;
  pl.rack=rack.slice();return true;
}
function trimRack(r){r=r.slice();while(r.length&&(r[r.length-1]===null||r[r.length-1]===undefined))r.pop();return r;}
function addTiles(rack,ids){const r=rack.slice();let i=0;for(const id of ids){while(i<r.length&&r[i]!==null)i++;r[i++]=id;}return r;}
function check(G){
  const p=G.players[G.turn];
  return validateTurn(G.table,G.draft.table,compact(p.rack),compact(G.draft.rack),p.opened,G.opts.minMeld);
}
/* how: 'play' (Terminar turno), 'draw' (Robar) o 'timeout' (se acabó el tiempo) */
function endTurn(G,how,now){
  if(G.phase!=='turn')return null;
  const i=G.turn,p=G.players[i],placedAny=compact(G.draft.rack).length<compact(p.rack).length;
  const moved=G.draft.dirty;
  if(how==='timeout')how=moved?'play':'draw';
  if(how==='play'&&!moved)how='draw';
  let ev;
  if(how==='play'){
    const v=check(G);
    if(v.ok){
      const before={};G.table.forEach(s=>s.t.forEach(id=>before[id]=s.id));
      G.table=G.draft.table.map(s=>({id:s.id,t:analyze(s.t).order}));
      p.rack=trimRack(G.draft.rack);const first=!p.opened;p.opened=true;G.passes=0;
      ev={type:'play',p:i,tiles:v.placed,points:v.points,first};
    }else{
      const pen=G.pool.splice(0,3);p.rack=addTiles(p.rack,pen);G.passes=pen.length?0:G.passes+1;
      ev={type:'penalty',p:i,err:v.err,count:pen.length,got:pen};
    }
  }else{
    /* robar: se deshace lo que hubiera sobre la mesa, pero se respeta el orden del atril */
    if(!placedAny)p.rack=G.draft.rack.slice();
    const got=G.pool.splice(0,1);p.rack=addTiles(p.rack,got);G.passes=got.length?0:G.passes+1;
    ev={type:got.length?'draw':'pass',p:i,got};
  }
  G.last=ev;
  if(!compact(p.rack).length)finishRound(G,i,'out');
  else if(!G.pool.length&&G.passes>=G.players.length)finishRound(G,null,'pool');
  else{const k=G.order.indexOf(i);G.turn=G.order[(k+1)%G.order.length];G.turnNo++;startTurn(G,now);}
  return ev;
}
function finishRound(G,winner,why){
  const pts=G.players.map(p=>rackPoints(compact(p.rack)));
  if(winner===null){const min=Math.min(...pts);winner=G.order.find(i=>pts[i]===min);}
  const delta=pts.map((x,i)=>i===winner?0:-x);delta[winner]=-sum(delta);
  G.players.forEach((p,i)=>p.score+=delta[i]);
  G.result={winner,why,pts,delta};
  G.phase=G.round>=G.opts.rounds?'over':'roundEnd';G.turnNo++;G.draft=null;
}
const api={COLOR_NAMES,tile,isJoker,fullSet,shuffle,analyze,validateTurn,rackPoints,compact,sameTiles,flat,orderDraw,newMatch,newRound,beginTurns,startTurn,setDraft,setRack,endTurn,check,addTiles,DEFAULTS};
root.Engine=api;if(typeof module!=='undefined')module.exports=api;
})(typeof self!=='undefined'?self:globalThis);
