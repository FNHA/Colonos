/* ================= TANDA 3: mapas, barcos y móvil ================= */
COLORS.push('#f59e0b','#10b981','#ff6fb5','#22d3ee');
const MAXP=[3,4,5,6,7,8];
while(UI.menu.names.length<8)UI.menu.names.push('Jugador '+(UI.menu.names.length+1));
MO.opts.map=MO.opts.map||'classic';
COST.ship={wood:1,sheep:1};
TC.sea=['#2f7fb5','#1b4f75'];TC.fog=['#dfe6ee','#9aa8b8'];
const MAPN={classic:'Clásico fijo',auto:'Aleatorio (a medida)',large:'Grande fijo',explore:'Islas por descubrir'};
function mapOptHTML(){const o=UI.menu.opts;return `<label class="opt">🗺️ Mapa <select id="op_map">${Object.keys(MAPN).map(k=>`<option value="${k}" ${(o.map||'classic')===k?'selected':''}>${MAPN[k]}</option>`).join('')}</select></label>`;}
function readMapOpts(){const e=document.getElementById('op_map');if(e)UI.menu.opts.map=e.value;}
function mapTypeFor(){if(UI.menu.opts.xp==='pirates')return 'explore';const m=UI.menu.opts.map||'classic';if(m==='classic'&&(UI.menu.n||4)>4)return 'large';return m==='auto'?'random':m;}
function wantTarget(){const o=UI.menu.opts||{};let t=+o.target||10;if(o.quick)t=8;else if(o.long&&t<=10)t=13;return t;}
function landCountFor(P,T){let n=P<=3?17:P===4?19:19+5.6*(P-4);n*=T>10?Math.pow(T/10,.8):Math.pow(T/10,.45);return Math.max(15,Math.min(72,Math.round(n)));}
function randomShape(N){
  const key=(q,r)=>q+','+r,L=new Map([[key(0,0),[0,0]]]),D=[[1,0],[1,-1],[0,-1],[-1,0],[-1,1],[0,1]],sg=Math.sqrt(N)*.62;
  const nb=(q,r)=>D.reduce((c,[a,b])=>c+(L.has(key(q+a,r+b))?1:0),0);
  while(L.size<N){const cand=new Map();L.forEach(([q,r])=>D.forEach(([a,b])=>{const k=key(q+a,r+b);if(!L.has(k))cand.set(k,[q+a,r+b]);}));
    let tot=0;const ws=[...cand.values()].map(([q,r])=>{const n=nb(q,r),d=(Math.abs(q)+Math.abs(r)+Math.abs(q+r))/2,w=Math.pow(n,2.4)*Math.exp(-d*d/(2*sg*sg))*(.6+Math.random()*.8);tot+=w;return [q,r,w];});
    let x=Math.random()*tot;for(const [q,r,w] of ws){x-=w;if(x<=0){L.set(key(q,r),[q,r]);break;}}}
  let ch=true;while(ch){ch=false;const cand=new Map();L.forEach(([q,r])=>D.forEach(([a,b])=>{const k=key(q+a,r+b);if(!L.has(k))cand.set(k,[q+a,r+b]);}));cand.forEach(([q,r],k)=>{if(nb(q,r)>=5){L.set(k,[q,r]);ch=true;}});}
  return [...L.values()];
}
const isLand=h=>h.terrain!=='sea'&&h.terrain!=='fog';
const landEdge=e=>e.hexes.some(h=>isLand(G.hexes[h]));
const waterEdge=e=>e.hexes.length===1&&!isLand(G.hexes[e.hexes[0]])||e.hexes.some(h=>!isLand(G.hexes[h]));

function genBoard2(type){
  const hexes=[],push=(q,r,land)=>hexes.push({id:hexes.length,q,r,x:S*SQ3*(q+r/2),y:S*1.5*r,terrain:land?'desert':'fog',num:0,v:[],land});
  if(type==='random'){const P=UI.menu.n||4,T=wantTarget();randomShape(landCountFor(P,T)).forEach(([q,r])=>push(q,r,true));const mx=hexes.reduce((s,h)=>s+h.x,0)/hexes.length,my=hexes.reduce((s,h)=>s+h.y,0)/hexes.length;hexes.forEach(h=>{h.x-=mx;h.y-=my;});}
  else if(type==='large'){const L=[3,4,5,6,5,4,3];for(let i=0;i<7;i++){const r=i-3,n=L[i],q0=Math.round(-(n-1)/2-r/2-.5);for(let k=0;k<n;k++)push(q0+k,r,true);}
    const mx=hexes.reduce((s,h)=>s+h.x,0)/hexes.length;hexes.forEach(h=>{h.x-=mx;});}
  else{const R=type==='explore'?3:2;for(let q=-R;q<=R;q++)for(let r=-R;r<=R;r++){if(Math.abs(q+r)>R)continue;push(q,r,Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r))<=2);}}
  const land=hexes.filter(h=>h.land);
  let T=type==='large'?{wood:6,sheep:6,wheat:6,brick:5,ore:5,desert:2}:{wood:4,sheep:4,wheat:4,brick:3,ore:3,desert:1};
  if(type==='random'){const N=land.length,dz=Math.max(1,Math.round(N/19)),R=N-dz,fr={wood:4/18,sheep:4/18,wheat:4/18,brick:3/18,ore:3/18};T={desert:dz};let used=0;const rem=[];Object.keys(fr).forEach(k=>{const x=R*fr[k];T[k]=Math.floor(x);used+=T[k];rem.push([k,x-T[k]]);});rem.sort((a,b)=>b[1]-a[1]);for(let i=0;used<R;i++,used++)T[rem[i%rem.length][0]]++;}
  const terr=shuffle(Object.keys(T).flatMap(k=>Array(T[k]).fill(k)));
  let nums=type==='large'?[2,2,3,3,3,4,4,4,5,5,5,6,6,6,8,8,8,9,9,9,10,10,10,11,11,11,12,12]:[2,3,3,4,4,5,5,6,6,8,8,9,9,10,10,11,11,12];
  if(type==='random'){const R=terr.filter(t=>t!=='desert').length,base=[2,3,3,4,4,5,5,6,6,8,8,9,9,10,10,11,11,12];nums=[];while(nums.length<R)nums.push(...shuffle(base));nums=nums.slice(0,R);}
  let assign,ok=false,tries=0;
  while(!ok&&tries<1500){tries++;const ns=shuffle(nums);let k=0;assign=terr.map(t=>t==='desert'?0:ns[k++]);ok=true;
    for(let i=0;i<land.length&&ok;i++)for(let j=i+1;j<land.length&&ok;j++){
      if(!(assign[i]===6||assign[i]===8)||!(assign[j]===6||assign[j]===8))continue;
      const dq=land[i].q-land[j].q,dr=land[i].r-land[j].r;if((Math.abs(dq)+Math.abs(dr)+Math.abs(dq+dr))/2===1)ok=false;}}
  if(!ok){const red=x=>x===6||x===8,adj=(i,j)=>{const dq=land[i].q-land[j].q,dr=land[i].r-land[j].r;return (Math.abs(dq)+Math.abs(dr)+Math.abs(dq+dr))/2===1;};
    for(let it=0;it<4000;it++){let bad=-1;for(let i=0;i<land.length&&bad<0;i++)if(red(assign[i]))for(let j=0;j<land.length;j++)if(j!==i&&red(assign[j])&&adj(i,j)){bad=i;break;}if(bad<0)break;
      const c=Math.floor(Math.random()*land.length);if(assign[c]&&!red(assign[c])&&!land.some((_,j)=>j!==bad&&red(assign[j])&&adj(c,j))){const t=assign[c];assign[c]=assign[bad];assign[bad]=t;}}}
  land.forEach((h,i)=>{h.terrain=terr[i];h.num=assign[i];});
  const verts=[],vmap=new Map(),edges=[],emap=new Map();
  hexes.forEach(h=>{
    for(let i=0;i<6;i++){const a=(60*i-30)*Math.PI/180,x=h.x+S*Math.cos(a),y=h.y+S*Math.sin(a),k=Math.round(x*10)+','+Math.round(y*10);
      let id=vmap.get(k);if(id===undefined){id=verts.length;vmap.set(k,id);verts.push({id,x,y,hexes:[],adj:[],edges:[],owner:null,type:null,port:null});}
      h.v.push(id);verts[id].hexes.push(h.id);}
    for(let i=0;i<6;i++){const a=h.v[i],b=h.v[(i+1)%6],k=Math.min(a,b)+'-'+Math.max(a,b);let eid=emap.get(k);
      if(eid===undefined){eid=edges.length;emap.set(k,eid);edges.push({id:eid,a,b,hexes:[h.id],owner:null});verts[a].adj.push(b);verts[b].adj.push(a);verts[a].edges.push(eid);verts[b].edges.push(eid);}
      else edges[eid].hexes.push(h.id);}
  });
  const coast=edges.filter(e=>{const l=e.hexes.filter(i=>hexes[i].land);return l.length===1&&(e.hexes.length===1||!hexes[e.hexes.find(i=>!hexes[i].land)].land);});
  coast.forEach(e=>{e.mx=(verts[e.a].x+verts[e.b].x)/2;e.my=(verts[e.a].y+verts[e.b].y)/2;e.ang=Math.atan2(e.my,e.mx);});coast.sort((a,b)=>a.ang-b.ang);
  let np=type==='large'?11:9,ptypes=shuffle(type==='large'?['any','any','any','any','any','wood','brick','sheep','sheep','wheat','ore']:['any','any','any','any','wood','brick','sheep','wheat','ore']);
  if(type==='random'){np=Math.max(9,Math.round(coast.length/3.4));const pr=['wood','brick','sheep','wheat','ore'];ptypes=[];for(let i=0;i<np;i++)ptypes.push(i%9<4?'any':pr[(i+Math.floor(i/9))%5]);ptypes=shuffle(ptypes);}
  const ports=[];
  for(let i=0;i<np;i++){const e=coast[Math.round(i*coast.length/np)%coast.length],h=hexes[e.hexes.find(j=>hexes[j].land)];
    let dx=e.mx-h.x,dy=e.my-h.y;const L=Math.hypot(dx,dy);dx/=L;dy/=L;const t=ptypes[i];
    ports.push({edge:e.id,type:t,a:e.a,b:e.b,x:e.mx+dx*40,y:e.my+dy*40});verts[e.a].port=t;verts[e.b].port=t;}
  hexes.forEach(h=>{delete h.land;});
  const desert=hexes.find(h=>h.terrain==='desert').id;
  const ext=Math.max(...hexes.map(h=>Math.hypot(h.x,h.y)))+S;
  const extra={mapT:type,bankN:type==='large'?24:type==='random'?Math.max(19,Math.round(19+(hexes.length-19)*.45)):19,ext,robber:desert};
  if(type==='explore'){extra.fogPool=shuffle(['sea','sea','sea','sea','sea','sea','sea','sea','sea','wood','wood','sheep','sheep','wheat','wheat','brick','ore','ore']);extra.fogNums=shuffle([3,4,5,6,8,9,10,11,5]);}
  return Object.assign({hexes,verts,edges,ports},extra);
}
function revealAround(eid){
  if(G.mapT!=='explore')return;const e=G.edges[eid],pi=G.current;
  e.hexes.forEach(id=>{const h=G.hexes[id];if(h.terrain!=='fog')return;
    const t=G.fogPool.pop()||'sea';h.terrain=t;
    if(t==='sea'){log(`🌊 ${G.players[pi].name} explora el mar: solo agua`);return;}
    h.num=G.fogNums.pop()||5;const p=G.players[pi];if(bankHas(t)>0)p.res[t]++;
    ensureExtras();G.st.rev=G.st.rev||Array(G.players.length).fill(0);G.st.rev[pi]++;
    const m=`🧭 ${p.name} descubre una isla de ${RI[t].n.toLowerCase()} (${h.num}) y gana 1 ${RI[t].e}`;log(m);toast(m);sfx('ach');
    (UI.fly=UI.fly||[]).push({x:h.x,y:h.y,e:RI[t].e,p:pi,n:1});UI.sig=null;R3.sig=null;try{xpTreasure(pi,h);}catch(e){}
  });
}
ACH.push({id:'explorer',n:'Explorador del mar',d:'Descubre 2 islas',f:(i)=>G.st.rev&&G.st.rev[i]>=2});
function shipSpots(pi){
  if(G.mapT!=='explore'||G.phase!=='main')return [];
  return G.edges.filter(e=>waterEdge(e)&&edgeConnectable(e.id,pi)).map(e=>e.id);
}
function shipMesh(e){
  const a=G.verts[e.a],b=G.verts[e.b],c=G.players[e.owner].color,g=geos(),grp=new THREE.Group();
  grp.position.set((a.x+b.x)/2,-3.2,(a.y+b.y)/2);grp.rotation.y=-Math.atan2(b.y-a.y,b.x-a.x);
  const add=(geo,mat,sx,sy,sz,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.scale.set(sx,sy,sz);m.position.set(x,y,z);m.castShadow=true;grp.add(m);return m;};
  add(g.box,m3('#6b4a2a'),22,4,8,0,2,0);add(g.box,m3('#7a5532'),16,1.2,6,0,4.6,0);add(g.cyl,m3('#3a2a1c'),.6,20,.6,0,14,0);add(g.box,m3(c,{roughness:.7}),.6,12,11,.6,15,0);
  return grp;
}
function fogTile(h,st){
  const g=geos(),m=new THREE.Mesh(g.tile,new THREE.MeshStandardMaterial({color:col3('#e8eef6'),transparent:true,opacity:.55,roughness:1}));m.position.set(h.x,-6,h.y);m.scale.set(.98,.5,.98);st.add(m);
  if(R3.cloudT)for(let i=0;i<2;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:R3.cloudT,color:col3('#f2f5fa'),transparent:true,depthWrite:false,opacity:.8}));s.scale.set(80,34,1);s.position.set(h.x+(i?14:-12),10+i*8,h.y+(i?-8:8));st.add(s);}
}
/* espuma y aguas poco profundas con la forma real de la isla */
function coastFit(){
  if(!R3.foam||!R3.shl||!G||typeof document==='undefined')return;
  const land=G.hexes.filter(h=>isLand(h)||h.terrain==='fog');if(!land.length)return;
  const Sz=Math.ceil(((G.ext||214)+130)*2/50)*50,N=1024,f=N/Sz;
  const hexPath=(g,x,y,r)=>{g.beginPath();for(let i=0;i<6;i++){const a=(60*i-30)*Math.PI/180;g.lineTo((x/Sz+.5)*N+r*f*Math.cos(a),(y/Sz+.5)*N+r*f*Math.sin(a));}g.closePath();};
  const mk=(draw)=>{const c=cvs(N),g=c.getContext('2d');draw(g);return tex(c);};
  const shT=mk(g=>{g.filter='blur('+Math.round(22*f*2)+'px)';g.fillStyle='rgba(40,165,175,.55)';land.forEach(h=>{hexPath(g,h.x,h.y,S*1.55);g.fill();});g.filter='none';});
  const fmT=mk(g=>{g.filter='blur('+Math.max(2,Math.round(5*f*2))+'px)';g.fillStyle='rgba(255,255,255,.85)';land.forEach(h=>{hexPath(g,h.x,h.y,S*1.12);g.fill();});g.filter='none';g.globalCompositeOperation='destination-out';g.fillStyle='#000';land.forEach(h=>{hexPath(g,h.x,h.y,S*.99);g.fill();});});
  [[R3.foam,fmT],[R3.shl,shT]].forEach(([m,t])=>{if(m.material.map&&m.material.map!==t)m.material.map.dispose();m.material.map=t;m.material.needsUpdate=true;m.geometry.dispose();m.geometry=new THREE.PlaneGeometry(Sz,Sz);m.scale.setScalar(1);});
}
function fitBoard(){
  const k=(G.ext||214)/214;R3.base=575*Math.max(1,k*1.05);R3.td=R3.base;R3.dist=R3.base;R3.boardK=k;
  try{coastFit();}catch(e){if(R3.foam)R3.foam.scale.setScalar(Math.max(1,k));if(R3.shl)R3.shl.scale.setScalar(Math.max(1,k));}
  const xs=G.hexes.map(h=>h.x).concat(G.ports.map(p=>p.x)),ys=G.hexes.map(h=>h.y).concat(G.ports.map(p=>p.y));
  const x0=Math.min(...xs)-62,x1=Math.max(...xs)+62,y0=Math.min(...ys)-62,y1=Math.max(...ys)+62;
  const sv=$('#svg');if(sv)sv.setAttribute('viewBox',`${x0} ${y0} ${x1-x0} ${y1-y0}`);
}

/* ---- comerciar desde el móvil ---- */
UI.offers=[];const seenOff=new Set();
function offerOK(o){
  if(!G||G.phase!=='main'||!o)return false;const n=G.players.length;
  if(!(o.from>=0&&o.from<n&&o.to>=0&&o.to<n)||o.from===o.to)return false;
  if(o.from!==G.current&&o.to!==G.current)return false;
  const give=zero(),get=zero();RES.forEach((r,i)=>{give[r]=Math.max(0,Math.floor(+o.give[i]||0));get[r]=Math.max(0,Math.floor(+o.get[i]||0));});
  if(!sumRes(give)||!sumRes(get))return false;o.g=give;o.t=get;return canAfford(G.players[o.from],give);
}
function doOffer(o){
  const a=G.players[o.from],b=G.players[o.to];if(!offerOK(o)||!canAfford(b,o.t))return false;
  RES.forEach(r=>{a.res[r]+=o.t[r]-o.g[r];b.res[r]+=o.g[r]-o.t[r];});
  ensureExtras();G.st.trades[o.from]++;G.st.trades[o.to]++;sfx('coin');
  const m=`📱🤝 ${a.name} y ${b.name} cierran un trato`;log(m);toast(m);return true;
}
function takeOffer(o){
  if(o.to===-3){if(o.from===G.current&&G.phase==='main')offerAll(o);return;}
  if(!offerOK(o))return;UI.offers=UI.offers.filter(x=>x.id!==o.id);
  if(isAI(o.to)){if(aiAccepts(o.to,o.g,o.t)&&doOffer(o)){}else toast(`🤖 ${G.players[o.to].name} rechaza el trato`);renderAll();return;}
  UI.offers.push(o);toast(`📱 ${G.players[o.from].name} ofrece un trato a ${G.players[o.to].name}`);voz([o.from,'oferta'],`${G.players[o.from].name} ofrece un trato a ${G.players[o.to].name}`,1);
  if(!padHas(o.to)){UI.modal='poffer';UI.pof=o.id;}
  renderAll();
}
function answerOffer(id,ok){
  const o=UI.offers.find(x=>x.id===id);if(!o)return;UI.offers=UI.offers.filter(x=>x.id!==id);
  if(o.grp){if(ok&&UI.grpOK!==o.grp&&doOffer(o)){UI.grpOK=o.grp;UI.offers=UI.offers.filter(x=>x.grp!==o.grp);}else if(!ok&&!UI.offers.some(x=>x.grp===o.grp)&&!G.players.some(p=>p.ai))toast('❌ Nadie acepta el trato');if(UI.modal==='poffer')UI.modal=null;renderAll();return;}
  if(o.bot&&!ok){G.askCd=G.askCd||{};G.askCd[o.to]=(G.round||0)+2;}
  if(ok&&doOffer(o)){}else toast(`❌ ${G.players[o.to].name} rechaza el trato`);
  if(UI.modal==='poffer')UI.modal=null;renderAll();
}
function pofferHTML(){
  const o=UI.offers.find(x=>x.id===UI.pof);if(!o)return '';const a=G.players[o.from],b=G.players[o.to];
  const s=c=>RES.map(r=>RI[r].e.repeat(c[r])).join('');
  return `<div class="panel menu"><h2>📱 Oferta de ${esc(a.name)} para ${esc(b.name)}</h2><p style="font-size:28px">${s(o.g)} ➜ ${s(o.t)}</p><p>${esc(a.name)} da lo de la izquierda y pide lo de la derecha.</p><div class="row"><button class="btn pri" data-act="pofok" ${canAfford(b,o.t)?'':'disabled'}>${esc(b.name)} acepta</button><button class="btn" data-act="pofno">Rechazar</button></div></div>`;
}
function padTradeHTML(S){
  if(S.phase!=='main'||PAD.seat<0)return '';
  const mine=S.cur===PAD.seat,hd=S.hands[PAD.seat];
  let h='';
  (S.offers||[]).filter(o=>o.to===PAD.seat).forEach(o=>{
    const s=a=>RES.map((r,i)=>RI[r].e.repeat(a[i])).join('');
    const can=RES.every((r,i)=>hd.r[i]>=o.get[i]);
    h+=`<div class="pbox poff"><b>${esc(S.names[o.from])} te ofrece</b><div style="font-size:26px;margin:6px 0">${s(o.give)} ➜ ${s(o.get)}</div><small>Recibes lo de la izquierda, das lo de la derecha.</small><div class="row"><button class="btn pri big" data-act="pans" data-id="${o.id}" data-ok="1" ${can?'':'disabled'}>Aceptar</button><button class="btn big" data-act="pans" data-id="${o.id}" data-ok="0">Rechazar</button></div></div>`;
  });
  if(!mine&&S.cur<0)return h;
  const O=PAD.of||(PAD.of={to:mine?-1:S.cur,give:[0,0,0,0,0],get:[0,0,0,0,0]});
  if(!mine)O.to=S.cur;
  const tgt=mine?`<div class="row" style="flex-wrap:wrap">${S.names.map((n,i)=>i===PAD.seat?'':`<button class="btn ${O.to===i?'on':''}" data-act="pto" data-i="${i}"><i class="dot" style="--pc:${S.colors[i]}"></i>${esc(n)}</button>`).join('')}<button class="btn ${O.to===-3?'on':''}" data-act="pto" data-i="-3">📣 A todos</button></div>`:`<p>Con ${esc(S.names[S.cur])} (su turno)</p>`;
  const row=(k,lab)=>`<div class="ptr"><b>${lab}</b>${RES.map((r,i)=>`<div class="pst"><span>${RI[r].e}</span><button class="sb" data-act="pts" data-k="${k}" data-i="${i}" data-d="-1">−</button><b>${O[k][i]}</b><button class="sb" data-act="pts" data-k="${k}" data-i="${i}" data-d="1">+</button></div>`).join('')}</div>`;
  const ready=(O.to>=0||O.to===-3)&&O.give.some(x=>x)&&O.get.some(x=>x);
  h+=`<details class="pbox ptrade" ${PAD.open?'open':''}><summary data-act="popen">🤝 Proponer un trato</summary>${tgt}${row('give','Das')}${row('get','Pides')}<button class="btn pri big" data-act="psend" ${ready?'':'disabled'}>Enviar oferta</button>${PAD.sent?'<p>✅ Oferta enviada</p>':''}</details>`;
  return h;
}


