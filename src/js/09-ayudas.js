/* ================= TANDA UX ================= */
const UXP=(()=>{try{return JSON.parse(localStorage.getItem('colonos-ux')||'{}');}catch(e){return {};}})();
UI.tv=!!UXP.tv;UI.saver=!!UXP.saver;UI.lastIn=performance.now();
function saveUX(){try{localStorage.setItem('colonos-ux',JSON.stringify({tv:UI.tv,saver:UI.saver,priv:UI.priv}));}catch(e){}document.body.classList.toggle('tv',UI.tv);}
document.body.classList.toggle('tv',UI.tv);
['pointerdown','keydown','wheel'].forEach(ev=>document.addEventListener(ev,()=>{UI.lastIn=performance.now();},{capture:true,passive:true}));

/* ---- por qué no puedo ---- */
const PIECEN={road:'carreteras',settlement:'poblados',city:'ciudades',ship:'barcos'};
function whyBase(){
  if(!G)return 'Ahora no se puede';if(isAI(G.current))return 'Es el turno de la IA';
  if(G.phase==='roll')return 'Primero tira los dados 🎲';if(G.phase==='setup')return 'Primero coloca tus poblados iniciales';
  if(G.phase!=='main')return 'Ahora no se puede: termina lo que pide el juego';return '';
}
function whyBuild(k){
  const b=whyBase();if(b)return b;const p=cur(),c=CST(k);
  const miss=RES.filter(r=>(c[r]||0)>p.res[r]);
  if(miss.length)return padHas(G.current)||privOn()?'Te faltan recursos (míralo en tu móvil)':'Te falta: '+miss.map(r=>`${c[r]-p.res[r]} ${RI[r].e}`).join('  ');
  if(k==='dev')return G.devDeck.length?'':'No quedan cartas en el mazo';
  if(!(p.pieces[k]>0))return `No te quedan ${PIECEN[k]}`;
  return {road:'No hay sitio: las carreteras salen de tus carreteras o poblados',settlement:'No hay sitio: el poblado debe tocar tus carreteras y estar a 2 tramos de cualquier otro poblado',city:'Necesitas un poblado para mejorarlo a ciudad',ship:'Los barcos van por el agua, pegados a tus carreteras o barcos'}[k]||'';
}
function whyDev(){const b=G&&G.phase==='roll'?'':whyBase();if(b)return b;const p=cur();if(G.devPlayed)return 'Ya jugaste una carta este turno';if(p.newDev.length)return 'Las cartas compradas se juegan a partir del siguiente turno';return 'No tienes cartas de desarrollo para jugar';}
function whyBank(){const b=whyBase();if(b)return b;return 'No tienes cartas para cambiar';}
function whyFor(a,extra){const m=/data-m="(\w+)"/.exec(extra||'');if(a==='mode'&&m)return whyBuild(m[1]);if(a==='buy')return whyBuild('dev');if(a==='dev')return whyDev();if(a==='bank'||a==='trade')return whyBank();return whyBase()||'Ahora no se puede';}

/* ---- vista previa del poblado ---- */
function prevHTML(id){
  const v=G.verts[id];let tot=0;
  const rows=v.hexes.map(h=>G.hexes[h]).filter(h=>h.num).map(h=>{const p=PIP[h.num];tot+=p;return `<div class="pvr"><span class="pve" style="background:${RI[h.terrain].c1}">${RI[h.terrain].e}</span><b class="${h.num===6||h.num===8?'red':''}">${h.num}</b><span class="pvd">${'•'.repeat(p)}</span><small>${Math.round(p/36*100)}%</small>${G.robber===h.id?'<small>🥷</small>':''}</div>`;}).join('');
  const port=v.port?`<div class="pvp">⚓ Puerto ${v.port==='any'?'3:1':'2:1 de '+RI[v.port].e}</div>`:'';
  const q=tot>=11?'¡Muy bueno!':tot>=8?'Bueno':tot>=5?'Normal':'Flojo';
  return `<div class="pvh">Vista previa · <b>${q}</b></div>${rows||'<small>No produce nada</small>'}${port}<div class="pvt">≈ ${(tot/36*10).toFixed(1)} recursos cada 10 tiradas</div><div class="row" style="margin-top:6px"><button class="btn pri" data-act="v" data-id="${id}">✔ Construir aquí</button><button class="btn" data-act="vcan">✖</button></div>`;
}
function showPrev(id){let el=$('#prev');if(!el){el=document.createElement('div');el.id='prev';$('#boardwrap').appendChild(el);}el.innerHTML=prevHTML(id);el.style.display='block';}
function hidePrev(){const el=$('#prev');if(el)el.style.display='none';}
function needPrev(id){
  if(!G||isAI(G.current)||window.__fast)return false;
  const ok=(G.phase==='setup'&&G.setupStep==='settlement')||(G.phase==='main'&&UI.mode==='settlement');
  if(!ok)return false;if(UI.sel===id){UI.sel=null;hidePrev();return false;}
  if(!settlementSpots(G.current).includes(id))return true;
  UI.sel=id;sfx('land');renderBoard();showPrev(id);return true;
}

/* ---- mientras no mirabas ---- */
function sinceEnsure(){if(G&&!G.since)G.since=G.players.map(()=>({g:zero(),rob:[],lost:0,h:(G.hist||[]).length}));}
function sinceAdd(i,r){sinceEnsure();G.since[i].g[r]++;}
function sinceRob(i,by){sinceEnsure();G.since[i].rob.push(by);}
function showSince(){
  sinceEnsure();const i=G.current,s=G.since[i];if(!s)return;
  if(!isAI(i)&&!padHas(i)&&G.phase!=='setup'&&(G.round||0)>=1){
    const parts=[],gg=RES.filter(r=>s.g[r]).map(r=>`+${s.g[r]}${RI[r].e}`).join(' ');
    if(gg)parts.push(`Has cobrado ${gg}`);
    const rc={};s.rob.forEach(n=>{rc[n]=(rc[n]||0)+1;});Object.keys(rc).forEach(n=>parts.push(`🥷 ${esc(n)} te robó ${rc[n]} carta${rc[n]>1?'s':''}`));
    if(s.lost)parts.push(`Descartaste ${s.lost} cartas por un 7`);
    const by={};(G.hist||[]).slice(s.h).forEach(h=>{if(h.p===i)return;const b=by[h.p]||(by[h.p]={v:0,c:0,e:0});b[h.k]++;});
    Object.keys(by).forEach(pi=>{const b=by[pi],w=[];if(b.v)w.push(`${b.v} poblado${b.v>1?'s':''}`);if(b.c)w.push(`${b.c} ciudad${b.c>1?'es':''}`);if(b.e)w.push(`${b.e} camino${b.e>1?'s':''}`);parts.push(`<i class="dot" style="--pc:${G.players[pi].color}"></i>${esc(G.players[pi].name)} construyó ${w.join(', ')}`);});
    if(!parts.length){G.since[i]={g:zero(),rob:[],lost:0,h:(G.hist||[]).length};return;}
    let el=$('#sumb');if(!el){el=document.createElement('div');el.id='sumb';el.dataset.act='sumx';$('#boardwrap').appendChild(el);}
    el.innerHTML=`<div class="sbh" style="color:${cur().color}">👀 ${esc(cur().name)}, mientras no mirabas…</div>${parts.map(x=>`<div>${x}</div>`).join('')}<small>Toca para cerrar</small>`;el.className='show';
    clearTimeout(showSince.t);showSince.t=setTimeout(()=>{el.className='';},9000);
  }
  G.since[i]={g:zero(),rob:[],lost:0,h:(G.hist||[]).length};
}

/* ---- mano en abanico ---- */
UI.prevHand={};
function fanHTML(p,pi){
  const n=cardCount(p),W=560,cw=40,sp=n>1?Math.min(30,(W-cw)/(n-1)):0,prev=UI.prevHand[pi]||{};
  const rot=(k)=>((k-(n-1)/2)*Math.min(3,40/Math.max(n,1))).toFixed(2);
  let backs='',fronts='',k=0;
  for(let j=0;j<n;j++)backs+=`<i class="cb" style="left:${(j*sp).toFixed(1)}px;transform:rotate(${rot(j)}deg)"></i>`;
  RES.forEach(r=>{for(let j=0;j<p.res[r];j++){const nw=j>=(prev[r]||0)?' nw':'';fronts+=`<i class="cf${nw}" style="left:${(k*sp).toFixed(1)}px;transform:rotate(${rot(k)}deg);--c:${RI[r].c1};--c2:${RI[r].c2}"><b>${RI[r].e}</b>${j===p.res[r]-1?`<u>${p.res[r]}</u>`:''}</i>`;k++;}});
  UI.prevHand[pi]=Object.assign({},p.res);
  return `<div class="fan" style="width:${n?((n-1)*sp+cw+8).toFixed(0):92}px"><span class="sec">${backs||'<small class="nocards">Sin cartas</small>'}</span><span class="real">${fronts||'<small class="nocards">Sin cartas</small>'}</span></div>`;
}

/* ---- historial visual ---- */
const FIRSTE=/^(\p{Extended_Pictographic}\uFE0F?(\u200D\p{Extended_Pictographic}\uFE0F?)*)\s*/u;
function logHTML(){
  const tl=G.tl||G.log.map(m=>({r:0,p:null,m}));let h='',last=null;
  tl.slice(-80).reverse().forEach(x=>{
    const lb=x.s?'Preparación':'Ronda '+((x.r||0)+1);if(lb!==last){last=lb;h+=`<div class="tlr">${lb}</div>`;}
    const mm=FIRSTE.exec(x.m),ic=mm?mm[1]:'•',tx=mm?x.m.slice(mm[0].length):x.m,c=x.p!=null&&G.players[x.p]?G.players[x.p].color:'#7f8aa3';
    h+=`<div class="tli"><span class="tlc" style="--pc:${c}">${ic}</span><span>${esc(tx)}</span></div>`;
  });
  return `<div class="panel"><h2>📜 Historial</h2><div class="tline">${h}</div><div class="row"><button class="btn" data-act="close">Cerrar</button></div></div>`;
}

/* ---- reacciones desde el móvil ---- */
const REACTS=['👏','😂','😱','😡','🔥','🤝','😭','🍀','🎉','🙈'];
const seenReact=new Set();
function showReact(e,pi){
  if(!REACTS.includes(e))return;const p=G&&G.players[pi];
  const d=document.createElement('div');d.className='react';const k=UI.k||1;
  d.innerHTML=`<span style="font-size:${70*k}px">${e}</span>${p?`<small style="background:${p.color}">${esc(p.name)}</small>`:''}`;
  d.style.left=(15+Math.random()*70)+'%';document.body.appendChild(d);sfx('land');setTimeout(()=>d.remove(),3200);
}
function padReactHTML(){const S=PAD.state;const c=S&&S.cost;const cs=k=>c&&c[k]?RES.map(r=>(RI[r].e).repeat(c[k][r]||0)).join(''):'';
  const lkHere=MINI.mode==='look'&&!(S&&S.ctl&&S.ctl.ph==='main');
  let h=(S&&S.xp?`<div class="pxps">${S.xp.e} ${esc(S.xp.n)}${S.xp.t&&PAD.seat>=0&&S.xp.k?` · tienes ${S.xp.t} ${S.xp.k[PAD.seat]||0}`:''}</div>`:'')+`<div class="ptools"><button class="btn tl ${PAD.rx?'on':''}" data-act="prx">💬 …</button><button class="btn tl ${MINI.mode==='look'?'on':''}" data-act="${MINI.mode==='look'?'mback':'mlook'}">🔍 Mirar</button><button class="btn tl ${PAD.cst?'on':''}" data-act="pcst">💰 Costes</button><button class="btn tl" data-act="gopen">📖 Reglas</button></div>`;
  if(lkHere&&S&&S.board)h+=`<div class="pbox"><p class="ptip">🔍 Toca una casilla y la tele se acerca</p>${miniHTML(S,'look')}</div>`;
  if(PAD.rx)h+=`<div class="pbub">${REACTS.map(e=>`<button class="btn" data-act="preact" data-e="${e}">${e}</button>`).join('')}</div>`;
  if(PAD.cst&&c)h+=`<div class="pbox pcost">${[['🛣️','Carretera','road'],['🏠','Poblado','settlement'],['🏙️','Ciudad','city'],['🃏','Carta','dev']].concat(c.ship?[['⛵','Barco','ship']]:[]).map(([e,n,k])=>`<div class="crow"><span>${e} ${n}</span><b>${cs(k)}</b></div>`).join('')}<div class="crow" style="opacity:.8"><span>🏦 Banco</span><b>4:1 · puertos 3:1 y 2:1</b></div>${S.xp?`<p class="ptip" style="margin:8px 0 0">${S.xp.e} <b>${esc(S.xp.n)}:</b> ${esc(S.xp.d)}</p>`:''}</div>`;
  return h;}

/* ---- tutorial ---- */
const TUT=[
  {id:'hi',w:()=>G.phase==='setup'&&G.current===0,t:'¡Bienvenido! Gana quien llegue a 10 puntos ⭐. Primero cada uno coloca 2 poblados y 2 carreteras.'},
  {id:'s1',w:()=>G.phase==='setup'&&G.current===0&&G.setupStep==='settlement'&&G.setupIdx===0,t:'Toca un punto brillante del mapa para tu poblado. Verás una vista previa: los números 6 y 8 (en rojo) salen más a menudo.',sel:'#boardwrap'},
  {id:'r1',w:()=>G.phase==='setup'&&G.current===0&&G.setupStep==='road',t:'Ahora coloca una carretera pegada a tu poblado. Sirve para llegar a nuevos sitios.',sel:'#boardwrap'},
  {id:'s2',w:()=>G.phase==='setup'&&G.current===0&&G.setupStep==='settlement'&&G.setupIdx>=G.players.length,t:'Tu 2º poblado te da ya una carta de cada casilla que toca. ¡Elige bien!'},
  {id:'roll',w:()=>G.phase==='roll'&&G.current===0,t:'Pulsa Tirar dados. Cada casilla con ese número da recursos a los poblados que la tocan (a todos, no solo a quien tira).',sel:'[data-act=roll]'},
  {id:'hand',w:()=>G.phase==='main'&&G.current===0,t:'Mantén pulsado 👁 para ver tus cartas sin que miren los demás.',sel:'.peek'},
  {id:'build',w:()=>G.phase==='main'&&G.current===0,t:'Con cartas construyes. Si un botón está apagado, tócalo y te digo qué te falta.',sel:'#right .grid'},
  {id:'trade',w:()=>G.phase==='main'&&G.current===0,t:'¿Te falta algo? Cambia con el banco (4 iguales por 1, menos con puerto) o con los demás jugadores.',sel:'[data-act=bank]'},
  {id:'end',w:()=>G.phase==='main'&&G.current===0,t:'Cuando acabes, pulsa Terminar turno y juegan los bots.',sel:'[data-act=end]'},
  {id:'seven',w:()=>G.phase==='robber'||G.phase==='discard',t:'¡Un 7! Quien tenga más de 7 cartas descarta la mitad, y quien tiró mueve el ladrón: esa casilla deja de producir y roba una carta a un vecino.'},
  {id:'pts',w:()=>(G.round||0)>=2,t:'Puntos: poblado 1 ⭐, ciudad 2 ⭐. Camino más largo (5 tramos) y ejército más grande (3 caballeros) dan +2 ⭐ cada uno.'},
  {id:'bye',w:()=>(G.round||0)>=4,t:'¡Ya sabes jugar! Sigue esta partida contra los bots o empieza una nueva con tus amigos desde ⚙️.'}
];
function coach(){
  document.querySelectorAll('.coachhl').forEach(e=>e.classList.remove('coachhl'));
  let el=$('#coach');
  if(!G||!G.tut||G.phase==='over'||UI.replay){if(el)el.style.display='none';return;}
  const s=TUT.find(x=>!G.tut.done.includes(x.id)&&x.w());
  if(!s){if(el)el.style.display='none';return;}
  if(!el){el=document.createElement('div');el.id='coach';$('#boardwrap').appendChild(el);}
  el.innerHTML=`<div class="cav">🎓</div><div class="ctx">${s.t}</div><button class="btn pri" data-act="tutok" data-id="${s.id}">Entendido</button>`;el.style.display='flex';
  if(s.sel)document.querySelectorAll(s.sel).forEach(e=>e.classList.add('coachhl'));
  if(UI.tutSaid!==s.id){UI.tutSaid=s.id;voz('tut_'+s.id,s.t,3);}
}
function startTutorial(){
  const m=UI.menu;m.n=3;m.ai=[0,1,1,0,0,0];m.opts=Object.assign({},m.opts,{events:false,heroes:false,dragon:false,target:10,timer:0,map:'classic'});
  newGame([m.names[0]||'Tú','Bot 2','Bot 3']);G.tut={done:[]};UI.modal=null;renderAll();
}

/* ---- ahorro de batería ---- */
function frameGate(now){
  const idle=now-Math.max(UI.lastIn||0,UI.lastAct||0)>(UI.lastAct>UI.lastIn?12000:40000)&&!R3.cine&&!UI.replay&&!R3.diceDone&&!UI.rolling&&!(G&&isAI(G.current))&&!(R3.pops&&R3.pops.length);
  const iv=UI.saver?(idle?250:41):(idle?33:0);R3.throttled=iv>0;
  if(iv&&now-(R3.lastDraw||0)<iv-2)return true;R3.lastDraw=now;return false;
}

/* ---- mover el mapa ---- */
R3.pan={x:0,z:0};
function panBy(dx,dy){
  const s=R3.dist*(R3.zk||1)/((R3.H||456)*(UI.k||1))*1.15,th=R3.theta,rx=Math.cos(th),rz=-Math.sin(th),fx=-Math.sin(th),fz=-Math.cos(th);
  R3.pan.x+=(-dx*rx+dy*fx/Math.max(.45,Math.cos(R3.phi)))*s;R3.pan.z+=(-dx*rz+dy*fz/Math.max(.45,Math.cos(R3.phi)))*s;
  const L=Math.hypot(R3.pan.x,R3.pan.z),M=(G&&G.ext)||260;if(L>M){R3.pan.x*=M/L;R3.pan.z*=M/L;}
}

/* ---- ajustes ---- */
function newqHTML(){
  const tg=(a,on,l,d)=>`<button class="btn tgl ${on?'on':''}" data-act="${a}"><b>${l}</b><small>${d}</small><span>${on?'Activado':'Desactivado'}</span></button>`;
  return `<div class="panel menu" style="width:600px"><h2>⚙️ Ajustes</h2>${tg('uxtv',UI.tv,'📺 Modo tele','Letra grande y más contraste para verlo desde lejos')}${tg('uxsave',UI.saver,'🔋 Ahorro de batería','Menos fotogramas por segundo; el móvil se calienta menos')}${tg('uxpriv',UI.priv,'🔒 Cartas privadas en el móvil','Para compartir pantalla: cada uno ve sus cartas escaneando un QR con su PIN, sin cuentas')}
  ${volHTML()}
  <div class="vxr"><b>💬 Cuánto habla el narrador</b>${HABLA.map((t,i)=>`<button class="btn ${habla()===i?'on':''}" data-act="uxhab" data-v="${i}">${t}</button>`).join('')}</div>
  <div class="vxr"><b>🗣️ Voz del narrador</b>${[['locutor','🎙️ El cronista'],['rounded','Voz 1'],['buttery','Voz 2'],['airy','Voz 3'],['glassy','Voz 4'],['device','Voz del aparato']].filter(v=>v[0]==='locutor'||v[0]==='device'||VOX.api).map(v=>`<button class="btn ${VOX.voice===v[0]?'on':''}" data-act="uxvox" data-v="${v[0]}">${v[1]}</button>`).join('')}<button class="btn" data-act="uxvt">▶ Probar</button>${VOX.voice==='device'&&esVoices().length?`<select id="devv" data-act="noop" style="width:100%;margin-top:4px">${esVoices().map(v=>`<option value="${esc(v.name)}" ${VOICE&&VOICE.name===v.name?'selected':''}>${esc(v.name)} (${esc(v.lang)})${MALE.test(v.name)&&!FEMALE.test(v.name)?' · masculina':''}</option>`).join('')}</select>`:''}</div>
  <div class="row"><button class="btn" data-act="tut">🎓 Tutorial</button><button class="btn pri" data-act="menu">Nueva partida</button><button class="btn" data-act="close">Seguir jugando</button></div><p style="font-size:12px;opacity:.7">Si nadie toca la pantalla en 40 s, el 3D baja el ritmo solo para ahorrar. Si la voz de Claude no está disponible, se usa la del móvil. Música original, tocada con grabaciones de una orquesta real de dominio público (CC0): VSCO 2 Community Edition y Versilian Community Sample Library. Voz del narrador: Qwen3-TTS (licencia Apache 2.0), una voz inventada, no la de una persona.</p><p class="adiag">${audioDiag()}</p><p style="font-size:12px;opacity:.75">¿No suena nada? Sube el volumen multimedia y quita el modo No molestar.</p></div>`;
}


