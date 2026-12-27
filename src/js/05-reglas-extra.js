/* ================= TANDA 2: reglas ================= */
const HEROES={
  merchant:{n:'Comerciante',e:'🧭',d:'Cambia con el banco siempre a 3:1 o mejor.'},
  builder:{n:'Constructor',e:'🔨',d:'Sus poblados no cuestan trigo.'},
  general:{n:'General',e:'⚔️',d:'Empieza con 1 caballero ya jugado.'},
  farmer:{n:'Granjero',e:'🌾',d:'+1 trigo extra cada vez que cobra trigo.'},
  spy:{n:'Espía',e:'🕵️',d:'Cuando roba, se lleva 2 cartas.'},
  miner:{n:'Minero',e:'⛏️',d:'+1 mineral extra cada vez que cobra mineral.'}
};
const EVENTS=[
  {id:'harvest',e:'🌾',n:'Gran cosecha',d:'Esta ronda los campos de trigo producen el doble.',wx:'clear'},
  {id:'gold',e:'⛏️',n:'Fiebre del mineral',d:'Esta ronda las montañas producen el doble.'},
  {id:'seastorm',e:'🌊',n:'Temporal en el mar',d:'Esta ronda los puertos están cerrados: el banco cambia a 4:1.',wx:'storm'},
  {id:'merchant',e:'🐪',n:'Mercader ambulante',d:'Esta ronda todos cambian con el banco a 3:1 o mejor.'},
  {id:'plague',e:'🤒',n:'Peste en las ovejas',d:'Quien tenga 3 o más de lana pierde 1.',wx:'fog'},
  {id:'fire',e:'🔥',n:'Incendio forestal',d:'Esta ronda los bosques no producen.'},
  {id:'wind',e:'💨',n:'Viento favorable',d:'Esta ronda las carreteras solo cuestan 1 ladrillo.'},
  {id:'gift',e:'👑',n:'Regalo del rey',d:'Quien tenga menos puntos recibe 2 recursos al azar.'},
  {id:'bandits',e:'🏜️',n:'El ladrón huye',d:'El ladrón vuelve al desierto.'},
  {id:'feast',e:'🎉',n:'Fiesta en la isla',d:'Todos reciben 1 trigo.'}
];
const AIN=['Humano','IA fácil','IA media','IA difícil'];
const PIP={2:1,3:2,4:3,5:4,6:5,8:5,9:4,10:3,11:2,12:1};
function CST(k,pi){
  if(!G)return COST[k];pi=pi==null?G.current:pi;const p=G.players[pi];let c=Object.assign({},COST[k]);
  if(k==='settlement'&&p&&p.hero==='builder')delete c.wheat;
  if(k==='road'&&G.ev==='wind')c={brick:1};
  return c;
}
const ratio0=ratio;
ratio=function(pi,res){let r=G.ev==='seastorm'?4:ratio0(pi,res);if(G.ev==='merchant'||(G.players[pi]&&G.players[pi].hero==='merchant'))r=Math.min(r,3);return r;};

/* ---- eventos ---- */
function drawEvent(){
  if(G.ev==='wind'||G.ev)G.ev=null;
  if(!G.opts||!G.opts.events)return;
  if(Math.random()>(G.evSkip>=3?1:.4)){G.evSkip=(G.evSkip||0)+1;return;}G.evSkip=0;
  const pool=EVENTS.filter(e=>e.id!==G.evLast);const E=pool[Math.floor(Math.random()*pool.length)];G.ev=E.id;G.evLast=E.id;
  if(E.wx)G.weather=E.wx;
  if(E.id==='plague')G.players.forEach(p=>{if(p.res.sheep>=3)p.res.sheep--;});
  if(E.id==='feast')G.players.forEach(p=>{if(bankHas('wheat')>0)p.res.wheat++;});
  if(E.id==='gift'){const mn=Math.min(...G.players.map((p,i)=>totalVP(i)));G.players.forEach((p,i)=>{if(totalVP(i)===mn)for(let k=0;k<2;k++){const r=RES[Math.floor(Math.random()*5)];if(bankHas(r)>0)p.res[r]++;}});}
  if(E.id==='bandits'){const d=G.hexes.find(h=>h.terrain==='desert');if(d)G.robber=d.id;}
  log(`📜 Evento: ${E.n}. ${E.d}`);UI.modal='event';{const b=document.getElementById('epicb');if(b)b.className='';}UI.evT=setTimeout(()=>{if(UI.modal==='event'){UI.modal=null;renderModal();}},6500);
  setTimeout(()=>sfx('event'),200);
}
function eventHTML(){
  const E=EVENTS.find(e=>e.id===G.ev);if(!E)return '';
  return `<div class="panel menu evc"><div class="evi">${E.e}</div><div class="evk">Evento de la ronda ${G.round}</div><h2>${E.n}</h2><p>${E.d}</p><div class="evbar" style="--d:6.5s"></div><div class="row"><button class="btn pri" data-act="close">Entendido</button></div></div>`;
}

/* ---- dragón ---- */
function dragonTick(){
  if(!G.opts||!G.opts.dragon)return;
  G.dragonT=(G.dragonT||0)+1;
  if(G.dragonT===5){log('🐉 El dragón se despierta. Atacará en 2 rondas. ¡Jugad caballeros!');}
  if(G.dragonT>=7){G.dragonT=0;dragonAttack();}
}
function dragonAttack(){
  const cities=G.verts.filter(v=>v.type==='c').length,str=cities+2,def=G.players.reduce((s,p)=>s+p.knights,0);
  let msg;const res={str,def,win:def>=str,list:[]};
  if(res.win){
    const mx=Math.max(...G.players.map(p=>p.knights));
    G.players.forEach((p,i)=>{if(mx>0&&p.knights===mx){p.hvp=(p.hvp||0)+1;res.list.push(`${p.name} gana 1 punto de honor ⭐`);}});
    msg=`🐉 ¡La isla resiste al dragón! (defensa ${def} contra ${str})`;
  }else{
    const mn=Math.min(...G.players.map(p=>p.knights));
    G.players.forEach((p,i)=>{if(p.knights!==mn)return;
      const c=G.verts.find(v=>v.owner===i&&v.type==='c');
      if(c&&p.pieces.settlement>0){c.type='s';p.pieces.city++;p.pieces.settlement--;res.list.push(`${p.name} pierde una ciudad`);res.burn=res.burn||c;}
      else{let n=0;for(let k=0;k<2;k++){const pool=RES.filter(r=>p.res[r]>0);if(!pool.length)break;p.res[pool[Math.floor(Math.random()*pool.length)]]--;n++;}res.list.push(`${p.name} pierde ${n} cartas`);}
    });
    msg=`🐉 ¡El dragón arrasa la isla! (defensa ${def} contra ${str})`;
  }
  G.lastDragon=res;log(msg+(res.list.length?': '+res.list.join(', '):''));
  UI.modal='dragon';sfx('dragon');clearTimeout(UI.drT);UI.drT=setTimeout(()=>{if(UI.modal==='dragon'){UI.modal=null;renderModal();}},7500);
  const tg=res.burn||G.verts.find(v=>v.owner!==null)||{x:0,y:0};if(R3.on)R3.drAtk={x:tg.x,z:tg.y,t0:performance.now()};
}
function dragonHTML(){
  const r=G.lastDragon;if(!r)return '';
  return `<div class="panel menu evc"><div class="evi">🐉</div><h2>${r.win?'¡La isla resiste!':'¡El dragón ataca!'}</h2><p>Defensa (caballeros jugados): <b>${r.def}</b> · Fuerza del dragón (ciudades + 2): <b>${r.str}</b></p>${r.list.map(l=>`<p>${esc(l)}</p>`).join('')}<div class="evbar" style="--d:7.5s"></div><div class="row"><button class="btn pri" data-act="close">Continuar</button></div></div>`;
}
function dragonStep(now){
  const a=R3.drAtk;if(!a||!R3.fx)return;const d=R3.fx[0];if(!d)return;
  const u=(now-a.t0)/5200;if(u>=1){R3.drAtk=null;return;}
  if(!a.p0)a.p0=d.o.position.clone();
  const tgt=new THREE.Vector3(a.x,TY+55,a.z),k=u<.35?sm3(0,.35,u):u<.7?1:1-sm3(.7,1,u);
  d.o.position.lerpVectors(a.p0,tgt,k);
  if(u>.35&&u<.7){
    d.o.lookAt(a.x,TY,a.z);
    if(R3.smokeT&&Math.random()<.6){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:R3.smokeT,color:col3(Math.random()<.5?'#ff7a1a':'#ffd23a'),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));s.position.set(a.x+(Math.random()-.5)*14,TY+8,a.z+(Math.random()-.5)*14);s.scale.setScalar(10);R3.sc.add(s);const t0=now;
      const f=()=>{const v=(performance.now()-t0)/900;if(v>=1){R3.sc.remove(s);return;}s.position.y+=.5;s.scale.setScalar(10+v*14);s.material.opacity=1-v;requestAnimationFrame(f);};requestAnimationFrame(f);}
  }
}

/* ---- temporizador ---- */
let TMR=null;
function fmtT(sec){sec=Math.max(0,Math.floor(sec));const m=Math.floor(sec/60),r=sec%60;return m>=60?`${Math.floor(m/60)}:${String(m%60).padStart(2,'0')}:${String(r).padStart(2,'0')}`:`${m}:${String(r).padStart(2,'0')}`;}
function turnClock(){
  if(!G||G.phase==='over'||G.phase==='order')return;
  const key=G.phase==='setup'?'s'+G.setupIdx:'t'+(G.turnN||0)+'-'+G.current;
  if(G.tKey!==key){G.tKey=key;G.tT0=Date.now();}
  if(!TCLK)TCLK=setInterval(turnClockTick,1000);turnClockTick();
}
function padClockTick(){const S=PAD.state,el=document.getElementById('pttime');if(!S||!el||S.tel==null)return;if(S.paused){el.textContent='⏸️';return;}const t=S.tel+(Date.now()-(PAD.tRecv||Date.now()))/1000;el.textContent='⏱️ '+fmtT(t);el.className='pttime'+(t>=240?' t2':t>=120?' t1':'');}
function turnSecs(){return G&&G.tT0?(Date.now()-G.tT0)/1000:0;}
function turnClockTick(){const el=document.getElementById('ttime');if(!el)return;if(!G||G.phase==='over'||G.phase==='order'||!G.tT0||UI.replay){el.textContent='';return;}
  if(G.paused){el.textContent='⏸️ pausa';el.className='ttime';return;}const t=turnSecs();el.textContent='⏱️ '+fmtT(t);el.className='ttime'+(t>=240?' t2':t>=120?' t1':'');el.title='Tiempo que lleva este turno';}
let TCLK=null;
function timerSync(){
  if(!G||!G.opts||!G.opts.timer||G.phase==='over'||G.phase==='setup'||isAI(G.current)){UI.tEnd=0;return;}
  const key=G.current+'-'+(G.turnN||0)+'-'+(G.phase==='roll'?'r':'m');
  if(UI.tKey!==key&&(G.phase==='roll'||G.phase==='main')){UI.tKey=key;UI.tEnd=Date.now()+G.opts.timer*1000*(G.phase==='roll'?.5:1);}
  if(!TMR)TMR=setInterval(timerTick,500);
}
function timerTick(){
  const el=$('#tmr');if(!G||!UI.tEnd||UI.replay||G.paused){if(el)el.textContent='';return;}
  const left=Math.ceil((UI.tEnd-Date.now())/1000);if(el){el.textContent='⏳'+Math.max(0,left);el.className=left<=10?'warn':'';}
  if(left<=10&&left>0&&left!==UI.tLast){UI.tLast=left;sfx('land');}
  if(left<=0){UI.tEnd=0;
    if(G.phase==='roll'&&!UI.rolling){toast('⏳ ¡Tiempo! Tiro automático');voz('tiempo','¡Se acabó el tiempo!',2);doRoll();}
    else if(G.phase==='main'){UI.mode=null;UI.modal=null;UI.trade=null;UI.bank=null;toast('⏳ ¡Tiempo! Pasa el turno');endTurn();}
  }
}

/* ---- subasta ---- */
function auctionHTML(){
  const T=UI.trade,s=cur(),sd=RES.map(r=>RI[r].e.repeat(T.give[r])).join('');
  const rows=G.players.map((q,i)=>{if(i===G.current)return '';const b=T.bids[i];
    const st=RES.map(r=>`<div class="st sm"><div class="se" style="background:${RI[r].c1}">${RI[r].e}</div><div class="sc">${isAI(i)?'':`<button class="sb" data-act="bs" data-p="${i}" data-r="${r}" data-d="-1">−</button>`}<b>${b[r]}</b>${isAI(i)?'':`<button class="sb" data-act="bs" data-p="${i}" data-r="${r}" data-d="1">+</button>`}</div></div>`).join('');
    return `<div class="trow"><div class="tl"><i class="dot" style="--pc:${q.color}"></i> ${esc(q.name)}${isAI(i)?' 🤖':''}</div>${st}<button class="btn" data-act="bacc" data-p="${i}" ${sumRes(b)&&canAfford(q,b)?'':'disabled'}>Aceptar</button></div>`;}).join('');
  return `<div class="panel"><h2>🔨 Subasta de ${esc(s.name)}: ${sd}</h2><p>Cada jugador puja con sus cartas. ${esc(s.name)} acepta la puja que más le guste.</p>${rows}<div class="row"><button class="btn" data-act="close">Cancelar subasta</button></div></div>`;
}

