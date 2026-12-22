/* Bots de Fichazo. Solo ven la mesa y su propio atril: nunca el pozo ni los atriles ajenos. */
(function(root){
'use strict';
const E=root.Engine||require('./engine.js');
/* Estados de las escaleras abiertas de un color: [nº de longitud 1, de longitud 2, de 3 o más] */
const RS=[],RI={};
for(let a=0;a<=4;a++)for(let b=0;a+b<=4;b++)for(let c=0;a+b+c<=4;c++){RI[a*25+b*5+c]=RS.length;RS.push([a,b,c]);}
const ri=(a,b,c)=>RI[a*25+b*5+c];
const P=[1,64,4096,262144];            // 4 colores × 6 bits
const JP=16777216;                     // comodines usados (3 bits)
const GP=[134217728,1073741824,8589934592,68719476736]; // fichas de grupo pendientes (3 bits por color)
/* Reparte mesa+atril en combinaciones válidas usando TODA la mesa y maximizando el valor de lo que sale del atril.
   Programación dinámica número a número (13) y color a color (4). */
function solve(tableIds,rackIds,o){
  o=o||{};const deadline=Date.now()+(o.ms||1500),beam=o.beam||6000;
  const tc=[],rc=[];for(let n=0;n<=13;n++){tc.push([0,0,0,0]);rc.push([0,0,0,0]);}
  let tj=0,rj=0;
  tableIds.forEach(id=>{const t=E.tile(id);if(t.j)tj++;else tc[t.n][t.c]++;});
  rackIds.forEach(id=>{const t=E.tile(id);if(t.j)rj++;else rc[t.n][t.c]++;});
  if(o.noJokers)rj=0;
  const maxJ=tj+rj,weight=o.weight||(n=>n+20),jw=o.jokerCost===undefined?-45:o.jokerCost,jokerPts=!!o.jokerPoints;
  let layer=new Map([[0,{v:0}]]);const trace=[];
  const put=(m,k,v,prev,x,g,jr)=>{const c=m.get(k);if(!c||c.v<v)m.set(k,{v,prev,x,g,jr});};
  const prune=m=>{if(m.size<=beam)return m;const a=[...m].map(([k,e])=>{let open=0,s=k;for(let c=0;c<4;c++){const r=RS[s%64];s=Math.floor(s/64);open+=r[0]*2+r[1];}return[k,e,e.v-open*14];}).sort((x,y)=>y[2]-x[2]).slice(0,beam);return new Map(a.map(x=>[x[0],x[1]]));};
  for(let n=1;n<=13;n++){
    for(let c=0;c<4;c++){
      const next=new Map(),have=tc[n][c]+rc[n][c],need=tc[n][c];
      let cnt=0;
      for(const [k,e] of layer){
        if((++cnt&511)===0&&Date.now()>deadline)return null;
        const si=Math.floor(k/P[c])%64,[a,b,d]=RS[si],ju=Math.floor(k/JP)%8;
        const must=a+b;
        for(let cont=0;cont<=d;cont++)for(let start=0;must+cont+start<=4;start++){
          const x=must+cont+start;
          const ns=ri(start,a,b+cont);if(ns===undefined)continue;
          for(let jr=0;jr<=x&&ju+jr<=maxJ;jr++){
            const r=x-jr;if(r>have)continue;
            for(let g=Math.max(0,need-r);g+r<=have;g++){
              const used=r+g,fromRack=used-need;
              let v=e.v+fromRack*weight(n);if(jokerPts)v+=jr*n;
              put(next,k+(ns-si)*P[c]+jr*JP+g*GP[c],v,k,x,g,jr);
            }
          }
        }
      }
      trace.push(next);layer=prune(next);
      if(!layer.size)return null;
    }
    /* cerrar los grupos de este número */
    const next=new Map();
    for(const [k,e] of layer){
      const g=[0,1,2,3].map(c=>Math.floor(k/GP[c])%8),tot=g[0]+g[1]+g[2]+g[3],base=k%GP[0],ju=Math.floor(k/JP)%8;
      for(let jg=0;ju+jg<=maxJ;jg++){
        const T=tot+jg;if(T===0){put(next,base,e.v,k,0,0,0);continue;}
        const lo=Math.max(1,Math.max(...g),Math.ceil(T/4)),hi=Math.min(Math.floor(T/3),tot);
        if(lo>hi)continue;
        put(next,base+jg*JP,e.v+(jokerPts?jg*n:0),k,lo,0,jg);
      }
    }
    trace.push(next);layer=next;if(!layer.size)return null;
  }
  let best=null,bk=0;
  for(const [k,e] of layer){
    let s=k,ok=true;for(let c=0;c<4;c++){const r=RS[s%64];s=Math.floor(s/64);if(r[0]||r[1]){ok=false;break;}}
    const ju=Math.floor(k/JP)%8;if(!ok||ju<tj)continue;
    const v=e.v+(ju-tj)*jw;
    if(!best||v>best.v){best={v,e,ju};bk=k;}
  }
  if(!best)return null;
  /* reconstruir */
  const steps=[];let k=bk;
  for(let n=13;n>=1;n--){
    const gm=trace[(n-1)*5+4].get(k);const nums={groups:gm.x,jg:gm.jr,c:[]};k=gm.prev;
    for(let c=3;c>=0;c--){const en=trace[(n-1)*5+c].get(k);nums.c[c]={x:en.x,g:en.g,jr:en.jr,state:Math.floor(en.prev/P[c])%64};k=en.prev;}
    steps[n]=nums;
  }
  return build(steps,tableIds,rackIds,best.ju,tj);
}
function build(steps,tableIds,rackIds,ju,tj){
  const bag={},jT=[],jR=[];
  tableIds.forEach(id=>{const t=E.tile(id);if(t.j)jT.push(id);else(bag[t.n*4+t.c]=bag[t.n*4+t.c]||[]).push(id);});
  rackIds.forEach(id=>{const t=E.tile(id);if(t.j)jR.push(id);else(bag[t.n*4+t.c]=bag[t.n*4+t.c]||[]).push(id);});
  const jokers=jT.concat(jR.slice(0,ju-tj));
  const sets=[],open=[[],[],[],[]];
  const take=(n,c)=>bag[n*4+c].shift();
  for(let n=1;n<=13;n++){
    const st=steps[n];const groupT=[[],[],[],[]];
    for(let c=0;c<4;c++){
      const {x,g,jr,state}=st.c[c];const [a,b]=RS[state];
      const feed=[];for(let i=0;i<x-jr;i++)feed.push(take(n,c));for(let i=0;i<jr;i++)feed.push(jokers.shift());
      for(let i=0;i<g;i++)groupT[c].push(take(n,c));
      const runs=open[c],ones=runs.filter(r=>r.length===1),twos=runs.filter(r=>r.length===2),longs=runs.filter(r=>r.length>=3);
      const cont=x-a-b-0;const nLong=Math.min(longs.length,Math.max(0,cont));
      const after=[];
      for(const r of ones.concat(twos)){r.push(feed.shift());after.push(r);}
      /* cuántas largas siguen: lo dice el estado del número siguiente */
      const ns=n<13?steps[n+1].c[c].state:null;
      let keep;if(ns!==null)keep=RS[ns][2]-twos.length;else keep=Math.min(longs.length,feed.length);
      keep=Math.max(0,Math.min(keep,longs.length,feed.length));
      longs.sort((p,q)=>p.length-q.length);
      longs.forEach((r,i)=>{if(i<keep){r.push(feed.shift());after.push(r);}else sets.push(r);});
      while(feed.length)after.push([feed.shift()]);
      open[c]=after;
    }
    const m=st.groups,jg=st.jg;
    if(m){
      const gs=Array.from({length:m},()=>[]);let at=0;
      const cols=[0,1,2,3].sort((p,q)=>groupT[q].length-groupT[p].length);
      for(const c of cols)for(const id of groupT[c]){gs[at%m].push(id);at++;}
      let j=jg;while(j>0){gs.sort((p,q)=>p.length-q.length);gs[0].push(jokers.shift());j--;}
      gs.forEach(g=>sets.push(g));
    }
  }
  open.forEach(rs=>rs.forEach(r=>sets.push(r)));
  if(sets.some(s=>s.some(x=>x===undefined)||!E.analyze(s).ok))return null;
  const inSets=new Set([].concat(...sets));
  return{sets,used:rackIds.filter(id=>inSets.has(id))};
}
/* ---------- jugadas sencillas: combinaciones propias y añadidos a la mesa ---------- */
function ownSets(rack,useJokers){
  const out=[];const t=rack.map(E.tile),jok=useJokers?t.filter(x=>x.j).map(x=>x.id):[];
  for(let n=1;n<=13;n++){const by={};t.forEach(x=>{if(!x.j&&x.n===n&&!(x.c in by))by[x.c]=x.id;});const ids=Object.values(by);
    if(ids.length>=3)out.push(ids);else if(ids.length===2&&jok.length)out.push(ids.concat(jok[0]));}
  for(let c=0;c<4;c++){const by={};t.forEach(x=>{if(!x.j&&x.c===c&&!(x.n in by))by[x.n]=x.id;});
    for(let s=1;s<=11;s++){let cur=[],j=0;for(let n=s;n<=13;n++){if(by[n]!==undefined)cur.push(by[n]);else if(j<jok.length)cur.push(jok[j++]);else break;if(cur.length>=3&&E.analyze(cur).ok&&cur.some(id=>!E.isJoker(id)))out.push(cur.slice());}}}
  return out;
}
function greedy(rack,useJokers){
  let left=rack.slice();const sets=[];
  for(;;){
    const c=ownSets(left,useJokers);if(!c.length)break;
    const score=s=>s.reduce((a,id)=>a+(E.isJoker(id)?-18:E.tile(id).n+10),0);
    c.sort((a,b)=>score(b)-score(a));
    sets.push(c[0]);left=left.filter(id=>!c[0].includes(id));
  }
  return{sets,left};
}
function extend(table,rack){
  const t=table.map(s=>({id:s.id,t:s.t.slice()}));let left=rack.slice(),again=true;
  while(again){again=false;
    for(const id of left.slice().sort((a,b)=>E.tile(b).n-E.tile(a).n)){
      if(E.isJoker(id))continue;
      for(const s of t){
        const a=E.analyze(s.t);if(!a.ok)continue;
        const cand=a.order.concat(id),c=E.analyze(cand),c2=c.ok?c:E.analyze([id].concat(a.order));
        if(c2.ok){s.t=c2.order;left=left.filter(x=>x!==id);again=true;break;}
      }
    }
  }
  return{table:t,left};
}
let SID=1e6;
/* Devuelve {table} con la mesa propuesta, o null si toca robar. level: facil | medio | dificil */
function plan(view,level,rnd){
  rnd=rnd||Math.random;
  const table=view.table.map(s=>({id:s.id,t:s.t.slice()})),rack=E.compact(view.rack),opened=view.opened,min=view.minMeld;
  let nid=table.reduce((m,s)=>Math.max(m,s.id),0)+1;
  const asSets=a=>a.map(t=>({id:nid++,t:E.analyze(t).order}));
  const legal=tb=>{const left=rack.filter(id=>!E.flat(tb).includes(id));return E.validateTurn(view.table,tb,rack,left,opened,min).ok;};
  if(!opened){
    let sets=null;
    if(level==='dificil'){
      for(const nj of [true,false]){
        const r=solve([],rack,{noJokers:nj,weight:n=>n*100+1,jokerPoints:false,jokerCost:-1,ms:900});
        if(r&&r.sets.reduce((a,s)=>a+E.analyze(s).points,0)>=min){sets=r.sets;break;}
      }
    }
    if(!sets){for(const uj of [false,true]){const g=greedy(rack,uj);if(g.sets.reduce((a,s)=>a+E.analyze(s).points,0)>=min){sets=g.sets;break;}}}
    if(!sets)return null;
    const tb=table.concat(asSets(sets));return legal(tb)?{table:tb}:null;
  }
  /* sencillo: combinaciones propias y (medio/difícil) añadir a las de la mesa */
  let tb=table,left=rack;
  const g=greedy(left,false);tb=tb.concat(asSets(g.sets));left=g.left;
  if(level==='facil'){
    if(rnd()<0.6){const id=left.find(x=>!E.isJoker(x)&&extend(tb,[x]).left.length===0);if(id!==undefined){const x=extend(tb,[id]);tb=x.table;left=left.filter(v=>v!==id);}}
    const gj=greedy(left,true);if(gj.left.length===0){tb=tb.concat(asSets(gj.sets));left=[];}
  }else{
    const x=extend(tb,left);tb=x.table;left=x.left;
    const gj=greedy(left,true);if(gj.left.length===0||(left.length<=4&&gj.sets.length)){tb=tb.concat(asSets(gj.sets));left=gj.left;}
  }
  let best=left.length<rack.length&&legal(tb)?{table:tb,left}:null;
  if(level==='dificil'&&left.length){
    const tt=E.flat(view.table);
    const tries=[{ms:1800},{ms:900,noJokers:true,beam:2500}];
    let sol=solve(tt,rack,tries[0])||solve(tt,rack,tries[1]);
    /* si con comodín se puede salir, se usa */
    const win=rack.some(E.isJoker)?solve(tt,rack,{jokerCost:200,ms:700}):null;
    if(win&&win.used.length===rack.length)sol=win;
    if(sol&&sol.used.length){
      const value=ids=>ids.reduce((a,id)=>a+(E.isJoker(id)?-45:E.tile(id).n+20),0);
      const used=best?rack.filter(id=>!best.left.includes(id)):[];
      if(!best||sol.used.length===rack.length||value(sol.used)>value(used)){
        const nt=keepIds(view.table,sol.sets,nid);
        if(legal(nt))best={table:nt};
        else{ /* la regla del comodín no lo permite: se dejan quietas las combinaciones con comodín */
          const fixed=view.table.filter(s=>s.t.some(E.isJoker)),rest=view.table.filter(s=>!s.t.some(E.isJoker));
          const s2=solve(E.flat(rest),rack.filter(id=>!E.isJoker(id)),{ms:900});
          if(s2&&s2.used.length&&(!best||value(s2.used)>value(used))){const n2=keepIds(rest,s2.sets,nid+200).concat(fixed);if(legal(n2))best={table:n2};}
        }
      }
    }
  }
  return best?{table:best.table}:null;
}
/* conserva el identificador (y el sitio) de las combinaciones que apenas cambian, para que en la tele se entienda */
function keepIds(old,sets,nid){
  const free=old.slice(),out=[];
  const list=sets.map(t=>({t:E.analyze(t).order}));
  const pairs=[];list.forEach((s,i)=>free.forEach((o,k)=>{const n=s.t.filter(id=>o.t.includes(id)).length;if(n)pairs.push([n,i,k]);}));
  pairs.sort((a,b)=>b[0]-a[0]);const usedK=new Set();
  pairs.forEach(([n,i,k])=>{if(list[i].id===undefined&&!usedK.has(k)){list[i].id=free[k].id;list[i].pos=k;usedK.add(k);}});
  list.forEach(s=>{if(s.id===undefined){s.id=nid++;s.pos=1e6+s.id;}});
  return list.sort((a,b)=>a.pos-b.pos).map(s=>({id:s.id,t:s.t}));
}
const api={solve,plan,greedy,extend,ownSets};
root.Bots=api;if(typeof module!=='undefined')module.exports=api;
if(typeof WorkerGlobalScope!=='undefined'&&root instanceof WorkerGlobalScope)root.onmessage=e=>{let r=null;try{r=plan(e.data.view,e.data.level);}catch(err){}root.postMessage({id:e.data.id,r});};
})(typeof self!=='undefined'?self:globalThis);
