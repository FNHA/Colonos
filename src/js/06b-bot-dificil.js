/* ---- BOT DIFÍCIL ----
   En cada momento compara planes (ciudad, poblado con su camino, carta, carretera más larga, ejército) por lo que aportan
   y por los turnos que tardaría en pagarlos con lo que produce, y hace lo que mejor sale. No mira las cartas de los demás:
   estima sus manos por cuántas tienen y lo que producen sus tierras. */
const HB={vp:1,u:7,wait:2.687,pow:1,dev:.275,army:1,road:.593,ct:.55,ctl:.25,port:.646,save:1.207,ini:1,exp:.498,div:.5,w:{wood:1,brick:1,sheep:.85,wheat:1.15,ore:1.1}};
const BASKET=[[{wood:2,brick:2,sheep:1,wheat:1},1],[{wheat:2,ore:3},1.15],[{sheep:1,wheat:1,ore:1},.5]];
function ipRate(pi){const o=zero();G.verts.forEach(v=>{if(v.owner!==pi)return;ipVert(v,o,v.type==='c'?2:1);});return o;}
function ipVert(v,o,k){v.hexes.forEach(h=>{const x=G.hexes[h];if(!x.num||x.flood||!RES.includes(x.terrain))return;o[x.terrain]+=PIP[x.num]/36*k*(G.robber===x.id?.45:1);});return o;}
const ipRat=(pi,port)=>RES.map(r=>{const k=ratio(pi,r);return port==='any'?Math.min(k,3):port===r?Math.min(k,2):k;});
/* tiradas que faltan para poder pagar cost, cambiando sobras con el banco */
function ipEta(have,cost,rate,rat){for(let t=0;t<=48;t+=t<12?1:3){let need=0,sur=0;RES.forEach((r,i)=>{const h=have[r]+rate[r]*t,c=cost[r]||0;if(h<c)need+=c-h;else sur+=t?(h-c)/rat[i]*.85:Math.floor((h-c)/rat[i]);});if(need<=sur+1e-6)return t;}return 60;}
const ZERO0=zero();
function ipU(rate,rat){return BASKET.reduce((a,[c,w])=>a+w/(ipEta(ZERO0,c,rate,rat)+3),0);}
const addC=(a,b,k)=>{const o=Object.assign(zero(),a);Object.keys(b).forEach(r=>o[r]+=b[r]*(k||1));return o;};
/* distancia en carreteras desde la red de pi a cada cruce (con el primer tramo del camino) */
function ipDist(pi,max){const D={},Q=[],exp=G.mapT==='explore';
  const pass=v=>v.owner===null||v.owner===pi;G.verts.forEach(v=>{if((v.owner===pi||v.edges.some(e=>G.edges[e].owner===pi))&&pass(v)){D[v.id]={d:0,s:0,first:-1};Q.push(v.id);}});
  while(Q.length){const a=Q.shift(),da=D[a];if(da.d+da.s>=max)continue;for(const ei of G.verts[a].edges){const e=G.edges[ei];if(e.owner!==null)continue;const land=landEdge(e);if(!land&&!(exp&&waterEdge(e)))continue;const b=e.a===a?e.b:e.a;if(D[b]||!pass(G.verts[b]))continue;D[b]={d:da.d+(land?1:0),s:da.s+(land?0:1),first:da.first>=0?da.first:ei};Q.push(b);}}return D;}
function ipPlans(pi){const p=G.players[pi],rate=ipRate(pi),rat=ipRat(pi),U0=ipU(rate,rat),T=G.target||10,left=T-totalVP(pi),L=[],prog=Math.min(1,totalVP(pi)/T);
  const add=(k,cost,val,x)=>{const t=ipEta(p.res,cost,rate,rat);let s=val/Math.pow(t+HB.wait,HB.pow);if(x.vp>=left)s*=4;L.push(Object.assign({k,cost,val,t,s},x));};
  const uW=HB.u*(1.25-prog),vW=HB.vp*(.75+.9*prog);
  if(p.pieces.city>0)citySpots(pi).forEach(id=>{const r2=ipVert(G.verts[id],Object.assign(zero(),rate),1);add('city',CST('city',pi),vW+uW*(ipU(r2,rat)-U0)*2,{id,vp:1});});
  if(p.pieces.settlement>0){const D=ipDist(pi,p.pieces.road>0?4:0),O=G.players.map((_,j)=>j===pi?null:ipDist(j,3));
    const C=[];G.verts.forEach(v=>{const d=D[v.id];if(!d||!vertexFree(v)||!v.hexes.some(h=>isLand(G.hexes[h])))return;if(d.d>p.pieces.road||d.s>(p.pieces.ship||0))return;C.push([v,d,v.hexes.reduce((a,h)=>a+(PIP[G.hexes[h].num]||0),0)-3*(d.d+d.s)]);});
    C.sort((a,b)=>b[2]-a[2]).slice(0,9).forEach(([v,d])=>{const n=d.d+d.s,r2=ipVert(v,Object.assign(zero(),rate),1),rt=v.port?ipRat(pi,v.port):rat;let q=1;if(n)O.forEach(o=>{if(!o||!o[v.id])return;const m=o[v.id].d+o[v.id].s;q*=m<n?HB.ctl:m===n?HB.ct:.9;});
      const c=addC(addC(CST('settlement',pi),CST('road',pi),d.d),COST.ship,d.s);add('settlement',c,(vW+uW*(ipU(r2,rt)-U0)*2+(v.port?HB.port*.2:0))*q,{id:v.id,first:d.first,n,vp:1});});}
  // cartas: punto, efecto y camino al ejército
  const K=p.knights+p.dev.filter(x=>x==='knight').length+p.newDev.filter(x=>x==='knight').length,top=G.players.reduce((m,q,i)=>i===pi?m:Math.max(m,q.knights),0),needK=G.armyHolder===pi?9:Math.max(3,top+1)-K;
  if(G.devDeck&&G.devDeck.length)add('dev',CST('dev',pi),HB.dev*(1+.5*prog)+HB.army*(needK<=0?0:needK===1?.34:needK===2?.16:.07)*2*vW+(G.opts&&G.opts.dragon?.05:0),{vp:0});
  // carretera más larga
  if(G.longestHolder!==pi&&p.pieces.road>0){const o=G.longestHolder!=null?G.players[G.longestHolder].roadLen:4,n=Math.max(5,o+1)-p.roadLen;if(n<=3&&n>0&&n<=p.pieces.road){const e=ipRoad(pi);if(e!=null)add('longest',addC({},CST('road',pi),n),HB.road*(2+(G.longestHolder!=null?.6:0))*vW*[0,.75,.5,.32][n],{first:e,n,vp:2});}}
  return L.sort((a,b)=>b.s-a.s);}
/* mejor tramo para alargar la carretera más larga */
function ipRoad(pi){let b=null,bv=-1;const l0=longestRoadFor(pi);roadSpots(pi).forEach(ei=>{const e=G.edges[ei];e.owner=pi;let v=longestRoadFor(pi)-l0;if(v>0){v*=10;[e.a,e.b].forEach(a=>{const w=G.verts[a];if(w.owner===null)v+=w.edges.filter(x=>G.edges[x].owner===null&&landEdge(G.edges[x])).length;});}e.owner=null;if(v>bv){bv=v;b=ei;}});return bv>0?b:null;}
/* cuántas cartas de r tendrá más o menos cada rival */
function ipGuess(j,r){const q=G.players[j],pr=ipRate(j),s=sumRes(pr);const n=cardCount(q);return s?n*(pr[r]*.75+s*.05)/s:n/5;}
const ipThreat=j=>pubVP(j)+(G.players[j].dev.length+G.players[j].newDev.length)*.22;
function ipMono(pi){return RES.map(r=>[r,G.players.reduce((a,_,j)=>j===pi?a:a+ipGuess(j,r),0)]).sort((a,b)=>b[1]-a[1])[0];}
/* ---- colocación inicial ---- */
function ipSetup(pi){const mine=G.verts.filter(v=>v.owner===pi),rate=ipRate(pi);const W=HB.w;const sc=vid=>{const v=G.verts[vid];const o=ipVert(v,zero(),1);let s=0;RES.forEach(r=>{s+=o[r]*36*W[r]*(rate[r]>0?1-HB.div*Math.min(1,rate[r]*36/6):1);});
    const all=addC(rate,o),kinds=RES.filter(r=>all[r]>0).length;s+=kinds*.75;if(all.wood>0&&all.brick>0)s+=1.1;if(all.wheat>0&&all.ore>0)s+=1.1;const nums=new Set(v.hexes.map(h=>G.hexes[h].num).filter(x=>x));mine.forEach(m=>m.hexes.forEach(h=>nums.add(G.hexes[h].num)));s+=nums.size*.25;
    if(v.port)s+=v.port==='any'?.8:all[v.port]*36>=5?2.2:.2;
    // sitio para crecer a dos tramos
    let ex=0;v.adj.forEach(a=>G.verts[a].adj.forEach(b=>{const w=G.verts[b];if(b!==vid&&vertexFree(w)){const z=sumRes(ipVert(w,zero(),1))*36;ex=Math.max(ex,z);}}));return s+ex*HB.exp*.5;};
  return settlementSpots(pi).map(v=>[v,sc(v)]).sort((a,b)=>b[1]-a[1])[0];}
function ipSetupRoad(pi){let b=null,bv=-1e9;const s=G.lastSettlement;roadSpots(pi).forEach(ei=>{const e=G.edges[ei],a=e.a===s?e.b:e.a;let v=0;G.verts[a].adj.forEach(c=>{if(c===s)return;const w=G.verts[c];if(!vertexFree(w))return;let z=sumRes(ipVert(w,zero(),1))*36+(w.port?1.5:0);const rivals=w.edges.some(x=>G.edges[x].owner!==null&&G.edges[x].owner!==pi);if(rivals)z*=.45;v=Math.max(v,z);G.verts[c].adj.forEach(d=>{const y=G.verts[d];if(d!==a&&vertexFree(y))v=Math.max(v,sumRes(ipVert(y,zero(),1))*36*.55);});});if(v>bv){bv=v;b=ei;}});return b;}
function ipRobber(pi){const p=G.players[pi];const S=G.hexes.filter(h=>robOK(h.id)).map(h=>{let s=0,cards=0;h.v.forEach(vid=>{const v=G.verts[vid];if(v.owner===null)return;const k=v.type==='c'?2:1,z=(PIP[h.num]||0)*k;if(v.owner===pi||(G.teams&&(v.owner+2)%4===pi)){s-=z*3+2;return;}const th=ipThreat(v.owner);s+=z*(.6+Math.pow(th/(G.target||10),1.5)*1.6);cards=Math.max(cards,Math.min(8,cardCount(G.players[v.owner]))*(.25+th*.03));});return [h.id,s+cards+Math.random()*.05];}).sort((a,b)=>b[1]-a[1]);return S.length?S[0][0]:null;}
function ipDiscard(pi){const p=G.players[pi],need=Math.floor(cardCount(p)/2),c=zero(),left=Object.assign({},p.res),pl=ipPlans(pi).slice(0,2),rate=ipRate(pi);for(let k=0;k<need;k++){const r=RES.filter(r=>left[r]>0).map(r=>{let v=left[r]*-.35-rate[r]*1.2;pl.forEach((q,i)=>{const w=i?.7:1.5;if(left[r]<=(q.cost[r]||0))v+=w;});return [r,v];}).sort((a,b)=>a[1]-b[1])[0][0];c[r]++;left[r]--;}return c;}
/* ¿le conviene el trato? compara cuánto tarda en su mejor plan antes y después */
function ipDeal(i,gain,lose){const q=G.players[i];if(!canAfford(q,lose))return -9;const rate=ipRate(i),rat=ipRat(i),pl=ipPlans(i).slice(0,3);if(!pl.length)return sumRes(gain)-sumRes(lose);const after=addC(addC(q.res,gain),lose,-1);let d=0;pl.forEach((x,k)=>{d+=(ipEta(q.res,x.cost,rate,rat)-ipEta(after,x.cost,rate,rat))*[1,.5,.3][k];});const n=sumRes(after);return d+(sumRes(gain)-sumRes(lose))*(n>7?.1:.9);}
function ipAccepts(i,give,get){const o=G.current;if(ipThreat(o)>=(G.target||10)-2.5)return false;const lead=ipThreat(o)-ipThreat(i);return ipDeal(i,give,get)>=.35+Math.max(0,lead)*.35;}
/* ---- un paso del turno principal ---- */
function ipMain(pi){const p=G.players[pi],T=UI.aiT&&UI.aiT.k===G.turnN?UI.aiT:(UI.aiT={k:G.turnN,roads:0,trades:0,dev:0,n:0});if(++T.n>30)return false;const left=(G.target||10)-totalVP(pi);
  let P=ipPlans(pi);const top=P[0],rate=ipRate(pi),rat=ipRat(pi);
  const build=q=>{if(q.k==='city'){UI.mode='city';clickVertex(q.id);return true;}
    if(q.k==='settlement'){if(!q.n){UI.mode='settlement';clickVertex(q.id);return true;}}
    if(q.k==='settlement'||q.k==='longest'){const e=G.edges[q.first],ship=!landEdge(e);if(ship){if(!canAfford(p,CST('ship'))||!(p.pieces.ship>0))return false;UI.mode='ship';}else{if(!canAfford(p,CST('road'))||p.pieces.road<1)return false;UI.mode='road';}T.roads++;clickEdge(q.first);return true;}
    if(q.k==='dev'){if(!canAfford(p,CST('dev')))return false;T.dev++;buyDev();return true;}return false;};
  const now=q=>q.k==='city'?canAfford(p,CST('city')):q.k==='settlement'?(q.n?canAfford(p,CST(landEdge(G.edges[q.first])?'road':'ship')):canAfford(p,CST('settlement'))):q.k==='longest'?canAfford(p,CST('road')):canAfford(p,CST('dev'));
  // ganar ya
  for(const q of P)if(q.vp>=left&&(q.k==='city'||(q.k==='settlement'&&!q.n)||(q.k==='longest'&&canAfford(p,q.cost)))&&now(q)&&build(q))return true;
  // cartas de desarrollo
  if(!G.devPlayed){const K=t=>p.dev.includes(t);
    if(top&&K('plenty')){const nd=needFor(p,top.cost),m=sumRes(nd);if(m>0&&m<=2&&T.trades<9){const rs=[];RES.forEach(r=>{for(let k=0;k<nd[r];k++)rs.push(r);});while(rs.length<2)rs.push(RES.slice().sort((a,b)=>rate[a]-rate[b])[0]);if(rs.every(r=>bankHas(r)>0)){playDev('plenty');rs.forEach(r=>{if(bankHas(r)>0)p.res[r]++;});log(`🎁 ${p.name} toma ${rs.map(r=>RI[r].e).join('')}`);UI.plenty=[];UI.modal=null;renderAll();return true;}}}
    if(K('monopoly')){const nd=top?needFor(p,top.cost):zero();let [r,n]=ipMono(pi);const m=RES.filter(x=>nd[x]>0).map(x=>[x,G.players.reduce((a,_,j)=>j===pi?a:a+ipGuess(j,x),0)]).sort((a,b)=>b[1]-a[1])[0];if(m&&m[1]>=nd[m[0]]+.8&&m[1]>=n*.6){r=m[0];n=m[1];}if(n>=3.6||(m&&r===m[0]&&n>=2.4)){playDev('monopoly');let tot=0;G.players.forEach((q,i)=>{if(i!==pi){tot+=q.res[r];p.res[r]+=q.res[r];q.res[r]=0;}});log(`💰 ${p.name} se lleva ${tot} ${RI[r].e}`);toast(`💰 ${p.name} se lleva ${tot} ${RI[r].e}`);UI.modal=null;renderAll();return true;}}
    if(K('road')&&p.pieces.road>1&&P.slice(0,3).some(q=>(q.k==='settlement'&&q.n)||q.k==='longest')&&roadSpots(pi).length){playDev('road');return true;}
    if(K('knight')){const top2=G.players.reduce((m,q,i)=>i===pi?m:Math.max(m,q.knights),0),wins=G.armyHolder!==pi&&p.knights+1>=3&&p.knights+1>top2,hurt=G.hexes[G.robber]&&G.hexes[G.robber].v.some(v=>G.verts[v].owner===pi);if(wins||hurt||p.dev.filter(x=>x==='knight').length>1||(G.armyHolder!==pi&&p.knights+p.dev.filter(x=>x==='knight').length>=3)){playDev('knight');return true;}}}
  if(top&&now(top)&&(top.k!=='settlement'||!top.n||top.t<=8||cardCount(p)>7)&&(top.k!=='dev'||T.dev<3)&&build(top))return true;
  if((T.xp||0)<3&&xpAI(pi)){T.xp=(T.xp||0)+1;return true;}
  // comerciar para cerrar el mejor plan que esté a tiro
  if(T.trades<6){for(const q of P.slice(0,4)){const c=q.k==='settlement'&&q.n?CST(landEdge(G.edges[q.first])?'road':'ship'):q.k==='longest'?CST('road'):q.cost;if(q!==top&&q.s<top.s*.55)continue;const nd=needFor(p,c),m=sumRes(nd);if(!m||m>2)continue;
      if(!T.swap&&ipSwap(pi,c,nd)){T.swap=1;T.trades++;renderAll();return true;}
      if(ipBank(pi,c,nd)){T.trades++;renderAll();return true;}}}
  // con lo que sobra, otra cosa que no retrase el plan (o gastar si un 7 dolería)
  for(const q of P.slice(1)){if(!now(q)||q.val<.05)continue;const c=q.k==='city'?CST('city'):q.k==='settlement'?(q.n?CST(landEdge(G.edges[q.first])?'road':'ship'):CST('settlement')):q.k==='longest'?CST('road'):CST('dev');if(q.k==='dev'&&T.dev>=3)continue;if((q.k==='settlement'&&q.n||q.k==='longest')&&T.roads>=3)continue;
    const after=addC(p.res,c,-1),delay=ipEta(after,top.cost,rate,rat)-top.t;if((delay<=HB.save*(q.s/top.s)||(cardCount(p)>7&&delay<=4))&&build(q))return true;}
  if(cardCount(p)>8&&T.trades<6&&top){const nd=needFor(p,top.cost);if(sumRes(nd)&&ipBank(pi,top.cost,nd)){T.trades++;renderAll();return true;}}
  return false;}
function ipBank(pi,c,nd){const p=G.players[pi];if(sumRes(nd)>aiCap(p,c,pi))return false;const get=RES.filter(r=>nd[r]>0&&bankHas(r)>0)[0];if(!get)return false;const give=RES.filter(r=>r!==get&&p.res[r]-(c[r]||0)>=ratio(pi,r)).sort((a,b)=>ratio(pi,a)-ratio(pi,b)||(p.res[b]-(c[b]||0))-(p.res[a]-(c[a]||0)))[0];if(!give)return false;const k=ratio(pi,give);p.res[give]-=k;p.res[get]++;sfx('coin');log(`🏦 ${p.name} cambia ${k} ${RI[give].e} por 1 ${RI[get].e}`);return true;}
function ipSwap(pi,c,nd){const p=G.players[pi],get=RES.filter(r=>nd[r]>0)[0];if(!get)return false;const spare=RES.filter(r=>r!==get&&p.res[r]-(c[r]||0)>0).sort((a,b)=>(p.res[b]-(c[b]||0))-(p.res[a]-(c[a]||0)));if(!spare.length)return false;
  for(const k of [1,2])for(const r of spare){if(p.res[r]-(c[r]||0)<k)continue;const give=zero(),take=zero();give[r]=k;take[get]=1;for(let j=0;j<G.players.length;j++){if(j===pi||!isAI(j)||ipThreat(j)>=(G.target||10)-2)continue;if(aiAccepts(j,give,take)){const q=G.players[j];RES.forEach(x=>{p.res[x]+=take[x]-give[x];q.res[x]+=give[x]-take[x];});try{ensureExtras();G.st.trades[pi]++;G.st.trades[j]++;}catch(e){}sfx('coin');log(`🤝 ${p.name} comercia con ${q.name}`);return true;}}}
  return false;}
