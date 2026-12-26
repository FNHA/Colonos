/* ---- IA ---- */
const isAI=i=>!!(G&&G.players[i]&&G.players[i].ai);
function prodOf(pi){const o=zero();G.verts.forEach(v=>{if(v.owner!==pi)return;v.hexes.forEach(h=>{const x=G.hexes[h];if(x.num)o[x.terrain]+=PIP[x.num]*(v.type==='c'?2:1);});});return o;}
function vScore(vid,pi){
  const v=G.verts[vid],pr=prodOf(pi);let s=0;
  v.hexes.forEach(h=>{const x=G.hexes[h];if(!x.num)return;let p=PIP[x.num];if(G.robber===x.id)p*=.4;s+=p*(pr[x.terrain]<3?1.45:1)*(x.terrain==='ore'||x.terrain==='wheat'?1.1:1);});
  if(v.port)s+=v.port==='any'?1.5:(pr[v.port]>=5?2.5:.8);
  return s;
}
function bestOf(list,f,pi){
  if(!list.length)return null;const lv=G.players[pi].ai;
  const sc=list.map(x=>[x,f(x)+(lv===1?Math.random()*4:lv===2?Math.random()*.8:0)]).sort((a,b)=>b[1]-a[1]);
  return sc[0][0];
}
function edgeScore(eid,pi){
  const e=G.edges[eid];let best=0;
  [e.a,e.b].forEach(a=>{const v=G.verts[a];if(v.owner!==null)return;
    if(vertexFree(v))best=Math.max(best,vScore(a,pi)+2);
    v.adj.forEach(b=>{const w=G.verts[b];if(vertexFree(w))best=Math.max(best,vScore(b,pi)*.75);});});
  return best+Math.random()*.2;
}
function needFor(p,c){const m=zero();RES.forEach(r=>{m[r]=Math.max(0,(c[r]||0)-p.res[r]);});return m;}
function aiTarget(pi){
  const p=G.players[pi],c=[],sp=settlementSpots(pi).length;
  if(citySpots(pi).length&&p.pieces.city>0)c.push(['city',0]);
  if(sp&&p.pieces.settlement>0)c.push(['settlement',-.5]);
  if(!sp&&p.pieces.road>0&&roadSpots(pi).length)c.push(['road',-.4]);
  if(G.devDeck&&G.devDeck.length)c.push(['dev',1.5]);
  if(!c.length)return 'dev';
  let best='dev',bs=1e9;c.forEach(([t,b])=>{const m=sumRes(needFor(p,CST(t,pi)))+b;if(m<bs){bs=m;best=t;}});return best;
}
function aiCap(p,c,pi){return RES.reduce((n,r)=>n+Math.max(0,Math.floor((p.res[r]-(c[r]||0))/ratio(pi,r))),0);}
function aiSwap(pi){
  const p=G.players[pi],tg=aiTarget(pi),c=CST(tg,pi),need=needFor(p,c),miss=RES.filter(r=>need[r]>0);
  if(!miss.length||sumRes(need)>2)return false;const get=miss[0];
  const spare=RES.filter(r=>r!==get&&p.res[r]-(c[r]||0)>=1).sort((a,b)=>(p.res[b]-(c[b]||0))-(p.res[a]-(c[a]||0)));if(!spare.length)return false;
  for(let j=0;j<G.players.length;j++){if(j===pi||!isAI(j)||(G.teams&&false))continue;const q=G.players[j];if(q.res[get]<2)continue;
    for(const k of [1,2]){const give=zero(),take=zero();take[get]=1;let left=k;for(const r of spare){while(left>0&&give[r]<p.res[r]-(c[r]||0)){give[r]++;left--;}}if(left>0)continue;
      if(aiAccepts(j,give,take)){RES.forEach(r=>{p.res[r]+=take[r]-give[r];q.res[r]+=give[r]-take[r];});try{ensureExtras();G.st.trades[pi]++;G.st.trades[j]++;}catch(e){}sfx('coin');log(`🤝 ${p.name} comercia con ${q.name}`);return true;}}}
  return false;
}
function aiBankTrade(pi){
  const p=G.players[pi],tg=aiTarget(pi),c=CST(tg,pi),need=needFor(p,c),miss=RES.filter(r=>need[r]>0);
  if(!miss.length||sumRes(need)>Math.max(2,aiCap(p,c,pi)))return false;
  const get=miss[0];
  const give=RES.filter(r=>r!==get&&p.res[r]-(c[r]||0)>=ratio(pi,r)).sort((a,b)=>p.res[b]-p.res[a])[0];
  if(!give||bankHas(get)<1)return false;
  const k=ratio(pi,give);p.res[give]-=k;p.res[get]++;sfx('coin');log(`🏦 ${p.name} cambia ${k} ${RI[give].e} por 1 ${RI[get].e}`);return true;
}
function aiValue(q,r){const pr=prodOf(G.players.indexOf(q));return 1+(pr[r]<3?.8:0)-(q.res[r]>=4?.5:0);}
function aiAccepts(i,give,get){
  const q=G.players[i];if(!canAfford(q,get))return false;if(q.ai===1)return Math.random()<.5;if(q.ai===3)return ipAccepts(i,give,get);
  let a=0,b=0;RES.forEach(r=>{a+=give[r]*aiValue(q,r);b+=get[r]*aiValue(q,r);});
  if(G.players.some((p,j)=>j!==i&&totalVP(G.current)>=(G.target||10)-2))return false;
  return a>=b*1.15;
}
function aiBid(i,give){
  const q=G.players[i],b=zero();let want=0;RES.forEach(r=>{want+=give[r]*aiValue(q,r);});
  const spare=RES.filter(r=>q.res[r]>=2).sort((x,y)=>q.res[y]-q.res[x]);let n=Math.max(0,Math.min(Math.round(want*.8),sumRes(give)));
  for(const r of spare){while(n>0&&b[r]<q.res[r]-1){b[r]++;n--;}}
  return b;
}
function aiDiscard(pi){
  if(G.players[pi].ai===3)return ipDiscard(pi);
  const p=G.players[pi],need=Math.floor(cardCount(p)/2),c=zero(),left=Object.assign({},p.res);
  for(let k=0;k<need;k++){const r=RES.slice().sort((a,b)=>left[b]-left[a])[0];c[r]++;left[r]--;}
  return c;
}
let AIT=null;
function aiActor(){
  if(!G||G.paused||G.phase==='over'||G.phase==='order'||UI.replay||PAD.on)return -1;
  if(G.phase==='discard')return isAI(G.discardQueue[0])?G.discardQueue[0]:-1;
  return isAI(G.current)?G.current:-1;
}
function aiSchedule(){
  if(AIT||aiActor()<0||UI.modal==='heroes')return;
  const wait=window.__fast?1:(UI.modal==='event'||UI.modal==='dragon'?3800:(G.phase==='setup'?650:900)*ritmoK());
  AIT=setTimeout(()=>{AIT=null;if(UI.modal==='event'||UI.modal==='dragon'){UI.modal=null;}try{aiStep();}catch(e){console.error(e);}},wait);
}
function aiStep(){
  const pi=aiActor();if(pi<0)return;const p=G.players[pi],ph=G.phase;if(UI.ask&&askWait())return aiSchedule();
  if(UI.rolling)return aiSchedule();
  if(ph==='discard'){applyDiscard(aiDiscard(pi));return;}
  if(ph==='setup'){
    if(p.ai===3){if(G.setupStep==='settlement'){const v=ipSetup(pi);if(v)clickVertex(v[0]);}else{const e=ipSetupRoad(pi);if(e!=null)clickEdge(e);}return;}
    if(G.setupStep==='settlement'){const v=bestOf(settlementSpots(pi),x=>vScore(x,pi),pi);if(v!=null)clickVertex(v);}
    else{const e=bestOf(roadSpots(pi),x=>edgeScore(x,pi),pi);if(e!=null)clickEdge(e);}
    return;
  }
  if(ph==='roll'){
    const k=p.dev.indexOf('knight');
    if(k>=0&&p.ai>=2&&!G.devPlayed&&G.hexes[G.robber].v.some(v=>G.verts[v].owner===pi)){playDev('knight');return;}
    doRoll();return;
  }
  if(ph==='robber'){
    if(p.ai===3){const h=ipRobber(pi);if(h!=null){clickHex(h);return;}}
    const lead=G.players.map((q,i)=>i).filter(i=>i!==pi).sort((a,b)=>totalVP(b)-totalVP(a))[0];
    const h=bestOf(G.hexes.filter(h=>h.num&&robOK(h.id)).map(h=>h.id),id=>{const h=G.hexes[id];let s=0;h.v.forEach(v=>{const o=G.verts[v].owner;if(o===null)return;const w=G.verts[v].type==='c'?2:1;if(o===pi)s-=10*w;else s+=PIP[h.num]*w*(p.ai===3&&o===lead?1.6:1);});return s;},pi);
    clickHex(h!=null?h:G.hexes.find(x=>robOK(x.id)).id);return;
  }
  if(ph==='steal'){const v=G.victims.slice().sort((a,b)=>totalVP(b)-totalVP(a)||cardCount(G.players[b])-cardCount(G.players[a]))[0];steal(v);renderAll();return;}
  if(ph==='roadbuilding'){const q=p.ai===3?ipPlans(pi).find(x=>(x.k==='settlement'&&x.n&&landEdge(G.edges[x.first]))||x.k==='longest'):null,e=q&&roadSpots(pi).includes(q.first)?q.first:bestOf(roadSpots(pi),x=>edgeScore(x,pi),pi);if(e!=null)clickEdge(e);else{G.phase=G.returnPhase||'main';G.returnPhase=null;renderAll();}return;}
  if(ph==='main'){
    if(p.ai===3){if(!ipMain(pi)){if(aiAsk(pi))return;UI.mode=null;endTurn();}return;}
    const T=UI.aiT&&UI.aiT.k===G.turnN?UI.aiT:(UI.aiT={k:G.turnN,roads:0,trades:0,dev:0});
    if(canAfford(p,CST('city'))&&p.pieces.city>0&&citySpots(pi).length){UI.mode='city';clickVertex(bestOf(citySpots(pi),x=>vScore(x,pi),pi));return;}
    if(canAfford(p,CST('settlement'))&&p.pieces.settlement>0&&settlementSpots(pi).length){UI.mode='settlement';clickVertex(bestOf(settlementSpots(pi),x=>vScore(x,pi),pi));return;}
    if(p.ai>=2&&!G.devPlayed&&p.dev.includes('road')&&p.pieces.road>1&&!settlementSpots(pi).length){playDev('road');return;}
    if(canAfford(p,CST('road'))&&p.pieces.road>0&&T.roads<2&&(!settlementSpots(pi).length||p.ai===1)){const e=bestOf(roadSpots(pi),x=>edgeScore(x,pi),pi);if(e!=null){T.roads++;UI.mode='road';clickEdge(e);return;}}
    if((T.xp||0)<3&&xpAI(pi)){T.xp=(T.xp||0)+1;return;}
    if(p.ai>=2&&!T.swap&&aiSwap(pi)){T.swap=1;renderAll();return;}
    if(p.ai>=2&&T.trades<4&&aiBankTrade(pi)){T.trades++;renderAll();return;}
    if(p.ai>=2&&T.dev<1&&canAfford(p,CST('dev'))&&G.devDeck.length&&(p.ai===3||aiTarget(pi)==='dev'||!settlementSpots(pi).length)){T.dev++;buyDev();return;}
    if(p.ai>=2&&cardCount(p)>7){
      if(canAfford(p,CST('road'))&&p.pieces.road>0&&T.roads<4){const e=bestOf(roadSpots(pi),x=>edgeScore(x,pi),pi);if(e!=null){T.roads++;UI.mode='road';clickEdge(e);return;}}
      if(T.dev<2&&canAfford(p,CST('dev'))&&G.devDeck.length){T.dev++;buyDev();return;}
    }
    if(aiAsk(pi))return;
    UI.mode=null;endTurn();return;
  }
}

