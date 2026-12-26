const JOIN_URL='https://claude.ai/artifact/9pY9MvjCxXWZWTVuKzKwiH#mando';
function qrSVG(){
  try{const q=qrcode(0,'M');q.addData(joinURL());q.make();const n=q.getModuleCount();let d='';
    for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))d+=`M${c+4},${r+4}h1v1h-1z`;
    return `<svg viewBox="0 0 ${n+8} ${n+8}" shape-rendering="crispEdges" style="width:100%;height:100%"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;}
  catch(e){return '';}
}
function qrHTML0(){
  return `<div class="panel" style="width:700px"><h2>📱 Únete desde tu móvil</h2><div style="display:flex;gap:26px;align-items:center;margin-top:16px"><div style="width:250px;height:250px;border-radius:14px;overflow:hidden;flex:none;box-shadow:0 0 0 6px #fff">${qrSVG()}</div><div><ol style="padding-left:20px;margin:0"><li>Escanea el código con la cámara de tu móvil.</li><li>Entra con tu cuenta de Claude. Quien lleva la tele debe haberte invitado desde <b>Compartir</b>.</li><li>Si no se abre solo, pulsa <b>📱 Soy jugador</b>, elige tu nombre y ya ves tu mano en tu móvil.</li></ol><p style="font-size:13px;opacity:.8;word-break:break-all">${esc(JOIN_URL)}</p></div></div><div class="row"><button class="btn" data-act="close">Cerrar</button></div></div>`;
}
/* ---------- mandos: la mano privada en el móvil de cada jugador ---------- */
let ROOM=null,ROOMST='pending',PADS=[],padKey='';
const seenDisc=new Set();
const PAD={on:false,seat:-1,state:null,dsc:null,wasMine:false};
const DEVK=['knight','road','plenty','monopoly'];
function padHas(i){return PADS.some(p=>p.presence&&p.presence.seat===i);}
function snapshot(){
  const win=G.phase==='over'?G.winner:-1;
  const dq=G.phase==='discard'?G.discardQueue[0]:-1;
  return {v:1,win,board:boardSnap(),vo:G.verts.map(v=>v.owner===null?'.':v.owner+(v.type==='c'?'c':'s')),eo:G.edges.map(e=>e.owner===null?'.':String(e.owner)),rb:G.robber,ctl:ctlSnap(),ro:G.phase==='order'&&G.ro?{busy:!!UI.rolling,res:G.ro.rounds.map(r=>r.e.map(x=>[x.p,x.d?x.d[0]+x.d[1]:0])),ord:G.ro.order}:null,names:G.players.map(p=>p.name),colors:G.players.map(p=>p.color),cur:G.current,phase:G.phase,dq,
    need:dq>=0?Math.floor(cardCount(G.players[dq])/2):0,
    pub:G.players.map((p,i)=>pubVP(i)),tel:G.tT0&&G.phase!=='over'&&G.phase!=='order'?Math.round(turnSecs()):null,round:G.round||0,tgt:G.target||10,xp:G.xp&&G.xp!=='normal'?{n:XP().n,e:XP().e,t:xpOn('barb')?'🏅':(XP().tok||''),k:G.players.map(p=>xpOn('barb')?p.troph||0:p.tok||0),d:XP().d,r:XP().r||[]}:null,cost:{road:CST('road'),settlement:CST('settlement'),city:CST('city'),dev:CST('dev'),ship:G.mapT==='explore'?CST('ship'):null},rl:(()=>{for(let i=G.log.length-1;i>=0&&i>G.log.length-16;i--){const l=G.log[i];if(typeof l==='string'&&/^🎲 .* saca \d+/.test(l)){const o=[l.replace(/^🎲\s*/,'')],n=G.log[i+1];if(typeof n==='string'&&/^🎲 \d+:/.test(n))o.push(n.replace(/^🎲\s*\d+:\s*/,''));return o;}}return [];})(),teams:G.teams||0,mis:G.players.map(p=>p.mis&&MIS[p.mis.k]?{t:MIS[p.mis.k].t,d:p.mis.done}:null),
    offers:(UI.offers||[]).map(o=>({id:o.id,from:o.from,to:o.to,give:RES.map(r=>o.g[r]),get:RES.map(r=>o.t[r])})),
    hands:G.players.map(p=>{const d=[0,0,0,0];p.dev.forEach(t=>{const k=DEVK.indexOf(t);if(k>=0)d[k]++;});return {r:RES.map(k=>p.res[k]),d,n:p.newDev.length,vp:p.vpCards};})};
}
let pushT=null;
function pushState(now){
  if(!ROOM||PAD.on||!G)return;
  clearTimeout(pushT);
  const go=()=>{try{ROOM.emit('state',snapshot()).catch(()=>{});}catch(e){}};
  if(now)go();else pushT=setTimeout(go,120);
}
function applyRemoteDiscard(d){
  if(!G||G.phase!=='discard'||!d||d.seat!==G.discardQueue[0]||!Array.isArray(d.res))return;
  const p=G.players[d.seat],need=Math.floor(cardCount(p)/2),c=zero();
  RES.forEach((r,i)=>{c[r]=Math.max(0,Math.floor(+d.res[i]||0));});
  if(sumRes(c)!==need||!canAfford(p,c))return;
  applyDiscard(c);
}
function hostPeers(ch){
  if(PAD.on)return;
  PADS=ch.peers.filter(p=>!p.isMe&&p.kind==='viewer'&&p.presence&&p.presence.role==='pad').map(p=>Object.assign({},p,{presence:Object.assign({},p.presence)}));
  PADS.forEach(p=>{const s=seatFor(p.peer,p.presence.seat);p.presence.seat=s===-1&&p.presence.seat==null?p.presence.seat:s;});seatClean();mesaPeers();
  if(ch.joined.length)pushState();
  const key=PADS.map(p=>p.presence.seat).join(',');
  const changed=key!==padKey;padKey=key;
  if(G&&changed)renderAll();
  if(!G){let nmCh=false;PADS.forEach(p=>{const st=p.presence.seat,nm=p.presence.nm;if(typeof nm==='string'&&st!=null&&st>=0&&st<UI.menu.n){const v=nm.replace(/[<>]/g,'').trim().slice(0,12);if(v&&UI.menu.names[st]!==v){UI.menu.names[st]=v;const e=document.getElementById('nm'+st);if(e)e.value=v;nmCh=true;}}});
    try{const seats=PADS.map(p=>p.presence.seat);document.querySelectorAll('.nrow').forEach((r,i)=>{let b=r.querySelector('.phb');if(seats.includes(i)){if(!b){b=document.createElement('span');b.className='phb';b.textContent='📱';b.style.cssText='margin-left:6px;font-size:20px';r.appendChild(b);}}else if(b)b.remove();});}catch(e){}
    if((changed||nmCh)&&ROOM&&ROOM.lobbyAll)ROOM.lobbyAll();}
  PADS.forEach(p=>{const d=p.presence.disc;if(!d)return;const k=p.peer+':'+d.id;if(seenDisc.has(k))return;seenDisc.add(k);applyRemoteDiscard(d);});
  PADS.forEach(p=>{const r=p.presence.react;if(r&&r.id){const k=p.peer+':'+r.id;if(!seenReact.has(k)){seenReact.add(k);if(G)showReact(r.e,p.presence.seat);}}});
  if(G)PADS.forEach(p=>{const c=p.presence.cmd;if(c&&c.u){const k=p.peer+':'+c.u;if(!seenCmd.has(k)){seenCmd.add(k);remoteCmd(p.presence.seat,c);}}});
  if(G)PADS.forEach(p=>{const o=p.presence.offer;if(o&&o.id){const k=p.peer+':'+o.id;if(!seenOff.has(k)){seenOff.add(k);if(o.from===p.presence.seat&&!G.paused)takeOffer({id:k,from:o.from,to:o.to,give:o.give,get:o.get});}}const r=p.presence.resp;if(r&&r.id){const k='r'+r.id+':'+r.ok;if(!seenOff.has(k)){seenOff.add(k);const of=UI.offers.find(x=>x.id===r.id);if(of&&of.to===p.presence.seat)answerOffer(r.id,!!r.ok);}}});
}
/* avisos en el móvil: vibración + sonido + aviso en pantalla */
let PADAC=null;addEventListener('pointerdown',()=>{if(PAD.on&&!PADAC){try{PADAC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){}}},{passive:true});
function padTone(fr,ms,t0){if(!PADAC)return;try{const o=PADAC.createOscillator(),g=PADAC.createGain(),t=PADAC.currentTime+(t0||0);o.type='sine';o.frequency.value=fr;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.25,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+ms/1000);o.connect(g).connect(PADAC.destination);o.start(t);o.stop(t+ms/1000+.05);}catch(e){}}
function padAlert(k){const A={turn:[[120,60,120],[[660,140,0],[880,220,.15]],'🎲 ¡Te toca!'],rob:[[300],[[220,350,0]],'🦹 ¡Te han robado una carta!'],offer:[[80,50,80,50,80],[[740,120,0],[740,120,.18]],'🤝 Tienes una oferta de comercio'],discard:[[200,80,200],[[330,200,0],[260,250,.22]],'🃏 Tienes que descartar']}[k];if(!A)return;
  try{navigator.vibrate&&navigator.vibrate(A[0]);}catch(e){}A[1].forEach(t=>padTone(t[0],t[1],t[2]));
  let b=document.getElementById('palert');if(!b){b=document.createElement('div');b.id='palert';b.style.cssText='position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:99;background:#1c2b4a;border:2px solid #ffd36e;color:#fff;font:800 18px system-ui,sans-serif;padding:12px 18px;border-radius:16px;box-shadow:0 8px 30px rgba(0,0,0,.5);transition:opacity .3s';document.body.appendChild(b);}
  b.textContent=A[2];b.style.opacity='1';clearTimeout(b._t);b._t=setTimeout(()=>{b.style.opacity='0';},2600);}
function enterPad(){
  try{const sv=sessionStorage.getItem('colonos-seat');if(sv!==null&&PAD.seat<0)PAD.seat=+sv;PAD.nm=sessionStorage.getItem('colonos-nm')||'';}catch(e){}
  PAD.on=true;document.body.classList.add('padmode');
  if(ROOM)ROOM.presence(PAD.seat>=0?{role:'pad',seat:PAD.seat}:{role:'pad'}).catch(()=>{});
  padRender();
}
function padGuide(S){return S&&S.xp?[[S.xp.e,'Expansión: '+S.xp.n,(S.xp.r&&S.xp.r.length?S.xp.r:[S.xp.d]).join('<br><br>')]].concat(GUIDE):GUIDE;}
const GUIDE=[['⭐','El objetivo','Gana quien llegue primero a <b>10 puntos</b>. Cada poblado vale 1 punto y cada ciudad, 2.'],
 ['🌲🧱🐑🌾⛰️','Los recursos','Bosque da madera, colinas ladrillo, prados lana, campos trigo y montañas mineral. El desierto no da nada.'],
 ['🎲','Los dados','En tu turno tiras. Las casillas con ese número dan una carta a cada poblado que las toque (dos si es ciudad). ¡Cobra todo el mundo!'],
 ['🔨','Construir','🛣️ Carretera: madera + ladrillo<br>🏠 Poblado: madera + ladrillo + lana + trigo<br>🏙️ Ciudad: 2 trigo + 3 mineral<br>🃏 Carta: lana + trigo + mineral'],
 ['🤝','Comerciar','Ofrece cambios a los demás desde tu móvil, o cambia con el banco 4 cartas iguales por 1 (mejor si tienes puerto).'],
 ['🦹','El siete','Si sale un 7 nadie cobra, quien tenga más de 7 cartas descarta la mitad y quien lo sacó mueve al ladrón y roba una carta.'],
 ['🏆','Premios','Camino más largo (5+ carreteras seguidas) y ejército más grande (3+ caballeros) dan 2 puntos cada uno.'],
 ['🃏','Cartas de desarrollo',Object.keys(DEVN).map(k=>`${DEVN[k].e} <b>${DEVN[k].n}</b>: ${DEVN[k].l}`).concat([`${DEVVP.e} <b>${DEVVP.n}</b>: ${DEVVP.l}`,DEVRULE]).join('<br><br>')]];
const TAUNTS=['¡Toma ya!','Vaya suerte…','¡Te voy a robar!','Eso no vale','Ni lo sueñes','¡Soy leyenda!'];
function padRender(){padRender0();try{padClockTick();}catch(e){}}
function padRender0(){
  if(!PAD.on)return;
  const S=PAD.state;let h='';
  if(ROOMST==='none')h=`<div class="pbox"><h2>📱 Sin conexión</h2><p>No se pudo conectar con la partida. Para ver tu mano aquí necesitas: <br>1) iniciar sesión en Claude (vale la cuenta gratuita) y <br>2) que quien lleva la tele te invite desde <b>Compartir</b> en este artefacto. <br>Después vuelve a escanear el QR.</p></div>`;
  else if(!S&&STANDALONE&&!/^#j=/.test(location.hash))h=`<div class="pbox"><h2>📱 Escanea el QR de la tele</h2><p>Abre la partida en la tele, pulsa <b>📱 QR</b> y escanéalo con la cámara de este móvil.</p></div>`;
  else if(!S&&PAD.lobby){const L=PAD.lobby;h=`<div class="pbox"><h2>✅ Conectado a la tele</h2><p>${PAD.seat>=0&&PAD.seat<L.names.length?`Eres <b style="color:${L.colors[PAD.seat]}">${esc(L.names[PAD.seat])}</b>. En cuanto la tele pulse <b>Empezar</b>, aquí aparecerán tus cartas y tus botones.`:'Elige tu jugador mientras la tele prepara la partida:'}</p><button class="btn" style="margin:4px 0 10px" data-act="pspec">👀 Solo mirar (espectador)</button>${PAD.seat>=0&&PAD.seat<L.names.length?`<div class="row" style="gap:8px;justify-content:center;margin:6px 0 10px"><input id="pnm" maxlength="12" placeholder="Tu nombre" value="${esc(PAD.nm||'')}" style="font-size:18px;padding:10px 12px;border-radius:12px;border:1px solid #3b4d7a;background:#0b1630;color:#fff;width:170px"><button class="btn pri" data-act="pname">${PAD.nmOk?'✔️':'Guardar'}</button></div>`:''}${L.names.map((n,i)=>L.ai&&L.ai[i]?'':`<button class="btn big ${PAD.seat===i?'on':''}" style="margin:6px 0;border-color:${L.colors[i]}${PAD.seat!==i&&(L.taken||[]).includes(i)?';opacity:.45':''}" data-act="pseat" data-i="${i}"${PAD.seat!==i&&(L.taken||[]).includes(i)?' disabled':''}><i class="dot" style="--pc:${L.colors[i]}"></i> ${esc(n)}${L.crown===i?' 👑':''}${PAD.seat===i?' ✔️':(L.taken||[]).includes(i)?' · ya elegido':''}</button>`).join('')}</div>`;if(PAD.seat>=0)h=hostLobby(L)+h;}
  else if(!S)h=`<div class="pbox"><h2>${NET.err?'📡 Buscando la tele…':'📱 Conectando…'}</h2><p>${STANDALONE?(NET.err==='nocrypto'?'Este navegador es demasiado antiguo para la conexión cifrada. Prueba con Chrome o Safari actualizados.':NET.err?'Todavía no responde la tele. Comprueba que la partida sigue abierta en la tele (con su pantalla encendida) y que este móvil tiene internet. Sigo intentándolo solo.':'Conectando con la tele…'):'Esperando a la partida de la tele. Tiene que estar en marcha en el otro móvil.'}</p>${STANDALONE&&NET.err&&NET.err!=='nocrypto'?'<button class="btn pri big" data-act="pretry">↻ Reintentar ahora</button>':''}${STANDALONE?`<p style="font-size:12px;opacity:.6">Enlace: ${NET.links?NET.links.map(x=>x==='up'?'🟢':x==='…'?'⚪':'🔴').join(' '):'…'} <small style="opacity:.6">${(NET.ls||[]).map(x=>esc(x||'·')).join(' ')}</small></p>`:''}</div>`;
  else if(PAD.seat<0||PAD.seat>=S.names.length)h=`<div class="pbox"><h2>¿Quién eres?</h2>${S.names.map((n,i)=>{const oc=(S.taken||[]).includes(i);return `<button class="btn big" style="margin:6px 0;border-color:${S.colors[i]}${oc?';opacity:.45':''}" data-act="pseat" data-i="${i}"${oc?' disabled':''}><i class="dot" style="--pc:${S.colors[i]}"></i> ${esc(n)}${oc?' · ocupado':(S.aiP||[])[i]?' 🤖':''}</button>`;}).join('')}</div>`;
  else{
    const hd=S.hands[PAD.seat],col=S.colors[PAD.seat],mine=S.cur===PAD.seat,total=S.pub[PAD.seat]+hd.vp;
    const ph={order:'🎲 Sorteo del turno',setup:'Preparación',roll:'Tira los dados',main:'Construye y comercia',discard:'Se descartan cartas',robber:'Se mueve el ladrón',steal:'Se roba una carta',roadbuilding:'Carreteras gratis',over:'Fin de la partida'}[S.phase]||'';
    h=`<div class="pbox" style="margin:4px auto 0"><div style="font-size:24px;font-weight:800"><i class="dot" style="--pc:${col}"></i> ${esc(S.names[PAD.seat])}${S.crown===PAD.seat?' 👑':''} <span style="color:#ffd86b">⭐${total}</span></div></div>
    ${S.paused?'<div class="pturn pzz">⏸️ Partida en pausa</div>':''}${S.sub?'<div class="pbox pzz"><b>🤖 Un bot está jugando por ti</b><button class="btn pri big" data-act="mesa" data-k="rest">🙋 Volver a jugar yo</button></div>':''}<div class="pturn ${S.phase==='over'?(S.win===PAD.seat?'mine':''):mine?'mine':''}">${S.phase==='over'?(S.win===PAD.seat?'🏆 ¡Has ganado!':S.win>=0?'🏆 Gana '+esc(S.names[S.win]):'Fin de la partida'):mine?'¡Es tu turno!':'Turno de '+esc(S.names[S.cur])}<br><small style="font-weight:400">${S.phase==='over'?'Fin de la partida':ph}</small>${S.tel!=null?`<small class="pttime" id="pttime"></small>`:''}</div>${S.ro?`<div class="proll">${S.ro.ord?'🎉 Orden: '+S.ro.ord.map((i,k)=>(k+1)+'º '+esc(S.names[i])).join(' · '):S.ro.res.map(r=>r.filter(x=>x[1]).map(x=>esc(S.names[x[0]])+' '+x[1]).join(' · ')).filter(x=>x).join('<br>')||'🎲 Nadie ha tirado todavía'}</div>`:''}${S.rl&&S.rl.length&&S.phase!=='setup'&&S.phase!=='order'?`<div class="proll">🎲 ${S.rl.map(esc).join('<br>')}</div>`:''}`;
    if(!mine||!S.ctl||S.ctl.ph!=='main'){if(MINI.mode!=='look')MINI.mode=null;MINI.g=null;MINI.t=null;}
    h+=mine?padCtlHTML(S):'';
    const showDisc=S.dq===PAD.seat;
    if(showDisc&&!PAD.dsc)PAD.dsc=[0,0,0,0,0];
    h+=`<div class="phand">${RES.map((r,i)=>`<div class="pt5" style="--c:${RI[r].c1}"><div class="e">${RI[r].e}</div><div class="n">${hd.r[i]-(showDisc?PAD.dsc[i]:0)}</div><small>${RI[r].n}</small></div>`).join('')}</div>`;
    if(showDisc){
      const sel=PAD.dsc.reduce((a,b)=>a+b,0);
      h+=`<div class="pbox" style="margin:14px auto"><b>Salió un 7: descarta ${S.need} cartas</b> (${sel}/${S.need})<div class="phand" style="margin-top:8px">${RES.map((r,i)=>`<div><button class="btn big" data-act="pds" data-i="${i}" data-d="1">−</button><br><button class="btn big" style="margin-top:4px" data-act="pds" data-i="${i}" data-d="-1">+</button></div>`).join('')}</div><button class="btn pri big" style="margin-top:10px" data-act="pdo" ${sel===S.need?'':'disabled'}>Descartar</button><p style="font-size:13px">− descarta una, + la recupera.</p></div>`;
    }
    const chips=DEVK.map((k,i)=>hd.d[i]?`<div class="pdc"><b>${DEVN[k].e} ${DEVN[k].n} ×${hd.d[i]}</b><small>${DEVN[k].l}</small></div>`:'').join('')+(hd.n?`<div class="pdc"><b>🆕 ${hd.n} carta${hd.n>1?'s':''} nueva${hd.n>1?'s':''}</b><small>Se juega${hd.n>1?'n':''} a partir del próximo turno.</small></div>`:'')+(hd.vp?`<div class="pdc"><b>🏆 Punto${hd.vp>1?'s':''} oculto${hd.vp>1?'s':''} ×${hd.vp}</b><small>${DEVVP.l}</small></div>`:'');
    h+=padReactHTML();h+=padTradeHTML(S);
    h+=`<div class="pdev"><div class="pdh">🃏 Tus cartas de desarrollo</div>${chips||'<span class="chip">Sin cartas de desarrollo</span>'}<button class="btn pdib" data-act="pdinfo">${PAD.devInfo?'Ocultar':'📖 ¿Qué hace cada carta?'}</button>${PAD.devInfo?devInfoHTML():''}</div>${STANDALONE?'':'<div class="row" style="justify-content:center;margin-top:14px"><button class="btn" style="font-size:13px;opacity:.7;padding:6px 12px" data-act="pchg">Cambiar de jugador</button></div>'}<p style="text-align:center;font-size:13px;color:#9fb3d6"></p>`;
  }
  if(PAD.seat===-2&&S){h=`<div class="pbox"><h2>👀 Modo espectador</h2>${S.names.map((n,i)=>`<div class="srow" style="font-size:20px;margin:6px 0"><i class="dot" style="--pc:${S.colors[i]}"></i> ${esc(n)} · ⭐ ${(S.pub||[])[i]||0}${S.cur===i?' ◀ juega':''}</div>`).join('')}</div>`+padReactHTML();}
  else if(S&&PAD.seat>=0&&STANDALONE){let x='';if((S.round||0)<=2&&PAD.bet==null&&S.phase!=='over')x+=`<div class="pbox"><b>🎯 Apuesta secreta</b><p style="margin:4px 0 8px">¿Quién crees que ganará? Se revela al final.</p>${S.names.map((n,i)=>`<button class="btn" style="margin:3px;border-color:${S.colors[i]}" data-act="pbet" data-i="${i}">${esc(n)}</button>`).join('')}<br><button class="btn" style="margin-top:6px;opacity:.75" data-act="pbet" data-i="-1">Ahora no</button></div>`;
    const ms=(S.mis||[])[PAD.seat];if(ms)h+=`<div class="pbox" style="padding:10px"><b>🎯 Tu misión secreta:</b> ${ms.t} ${ms.d?'✅ <b>¡Cumplida! +1</b>':''}</div>`;
    if(S.teams)h+=`<div class="pbox" style="padding:10px">👥 Tu compañero: <b style="color:${S.colors[(PAD.seat+2)%4]}">${esc(S.names[(PAD.seat+2)%4])}</b>${S.ctl&&S.phase==='main'?`<div class="pbk" style="margin-top:6px">${RES.map(r=>`<button class="btn" data-act="pgift" data-r="${r}">🎁${RI[r].e}</button>`).join('')}</div>`:''}</div>`;
    h=h+x;h+=hostGame(S);if(!S.sub&&S.phase!=='over'&&S.phase!=='order')h+='<div class="row" style="justify-content:center;margin:12px 0 0"><button class="btn sm" data-act="mesa" data-k="rest">🚶 Me levanto un momento: que juegue un bot por mí</button></div>';h+=`<div class="row" style="justify-content:center;margin:14px 0 26px"><button class="btn" style="font-size:13px;opacity:.7;padding:6px 12px" data-act="pchg">Cambiar de jugador</button></div>`;}
  const GL=padGuide(S);if(PAD.guide!=null){PAD.guide=Math.min(PAD.guide,GL.length-1);const G2=GL[PAD.guide].slice();G2[2]=G2[2].replace('10 puntos',((S&&S.tgt)||10)+' puntos');h=`<div class="pbox"><p style="opacity:.7;margin:0">Cómo se juega · ${PAD.guide+1}/${GL.length}</p><div style="font-size:54px;margin:8px 0">${G2[0]}</div><h2 style="margin:4px 0 8px">${G2[1]}</h2><p style="font-size:18px;line-height:1.45">${G2[2]}</p><div class="row" style="gap:8px;justify-content:center;margin-top:12px">${PAD.guide>0?'<button class="btn big" data-act="gprev">←</button>':''}${PAD.guide<GL.length-1?'<button class="btn pri big" data-act="gnext">Siguiente →</button>':'<button class="btn pri big" data-act="gclose">¡Entendido!</button>'}</div><button class="btn" style="margin-top:10px" data-act="gclose">Cerrar</button></div>`;}
  else if(STANDALONE&&!(S&&PAD.seat!=null&&PAD.seat>=-2&&S.phase))h+=`<div style="text-align:center;margin:10px 0 18px"><button class="btn" data-act="gopen">📖 Cómo se juega</button></div>`;
  if(PAD.__h!==h||!$('#pad').firstChild){PAD.__h=h;$('#pad').innerHTML=h;}
}
function padAct(a,d){
  const S=PAD.state;
  switch(a){
    case 'pretry':if(ROOM&&ROOM.retry)ROOM.retry();return;
    case 'pname':{const e=document.getElementById('pnm');const v=e?e.value.replace(/[<>]/g,'').trim().slice(0,12):'';if(!v)return;PAD.nm=v;try{sessionStorage.setItem('colonos-nm',v);localStorage.setItem('juegos-nombre',v);}catch(x){}if(ROOM)ROOM.presence({nm:v}).catch(()=>{});PAD.nmOk=1;padRender();return;}
    case 'mesa':PAD.sure=false;mesaSend({k:d.k,d:d.d,i:d.i,v:d.v});return;
    case 'mesaop':PAD.hOpen=!PAD.hOpen;PAD.__h=null;return;
    case 'mesasure':PAD.sure=true;padRender();setTimeout(()=>{if(PAD.sure){PAD.sure=false;padRender();}},4000);return;
    case 'pseat':PAD.seat=+d.i;PAD.seatT=Date.now();if(!PAD.nm){try{PAD.nm=localStorage.getItem('juegos-nombre')||'';}catch(x){}if(PAD.nm&&PAD.lobby&&!PAD.state&&/^jugador \d+$/i.test(PAD.lobby.names[PAD.seat]||'')&&ROOM){ROOM.presence({nm:PAD.nm}).catch(()=>{});PAD.nmOk=1;}}try{sessionStorage.setItem('colonos-seat',PAD.seat);}catch(x){}PAD.dsc=null;if(ROOM)ROOM.presence({role:'pad',seat:PAD.seat}).catch(()=>{});padRender();return;
    case 'pchg':PAD.seat=-1;PAD.dsc=null;if(ROOM)ROOM.presence({seat:null,disc:null}).catch(()=>{});padRender();return;
    case 'pds':{if(!S||S.dq!==PAD.seat||!PAD.dsc)return;const i=+d.i,dir=+d.d,have=S.hands[PAD.seat].r[i],sel=PAD.dsc.reduce((x,y)=>x+y,0);
      if(dir>0){if(sel<S.need&&PAD.dsc[i]<have)PAD.dsc[i]++;}else if(PAD.dsc[i]>0)PAD.dsc[i]--;
      padRender();return;}
    case 'pbet':PAD.bet=+d.i;if(PAD.bet<0){padRender();return;}if(ROOM)ROOM.presence({bet:PAD.bet}).catch(()=>{});padRender();return;
    case 'pgift':padSend({c:'gift',r:d.r});return;
    case 'ptaunt':if(ROOM)ROOM.presence({taunt:{i:+d.i,id:Date.now()}}).catch(()=>{});try{navigator.vibrate&&navigator.vibrate(25);}catch(x){}return;
    case 'pspec':PAD.seat=-2;try{sessionStorage.setItem('colonos-seat',-2);}catch(x){}if(ROOM)ROOM.presence({seat:null,spec:1}).catch(()=>{});padRender();return;
    case 'gopen':PAD.guide=0;padRender();return;
    case 'pdinfo':PAD.devInfo=!PAD.devInfo;padRender();return;
    case 'gnext':PAD.guide=Math.min(padGuide(PAD.state).length-1,PAD.guide+1);padRender();return;
    case 'gprev':PAD.guide=Math.max(0,PAD.guide-1);padRender();return;
    case 'gclose':PAD.guide=null;padRender();return;
    case 'mlook':MINI.mode='look';padRender();return;
    case 'mc':{const c=d.c,id=+d.id;if(MINI.mode==='look'&&c==='h'){padSend({c:'look',id});MINI.lk=id;if(navigator.vibrate)navigator.vibrate(15);padRender();return;}if(c==='h')padSend({c:'h',id});else if(c==='v')padSend({c:'v',id,k:MINI.k});else padSend({c:'e',id,k:MINI.k});MINI.mode=null;return;}
    case 'mrc':padSend(d.v!=null?{c:d.c,v:+d.v}:{c:d.c});return;
    case 'mxp':padSend({c:'xp',id:d.id});return;
    case 'mmode':MINI.k=d.k;MINI.mode=(d.k==='road'||d.k==='ship')?'e':'v';padRender();return;
    case 'mback':MINI.mode=null;padRender();return;
    case 'mplenty':MINI.mode='plenty';MINI.pl=[];padRender();return;
    case 'mpl':(MINI.pl=MINI.pl||[]).length<2&&MINI.pl.push(d.r);padRender();return;
    case 'mpldo':if(MINI.pl&&MINI.pl.length===2)padSend({c:'plenty',a:MINI.pl[0],b:MINI.pl[1]});MINI.mode=null;MINI.pl=[];padRender();return;
    case 'mmono':MINI.mode='mono';padRender();return;
    case 'mmo':padSend({c:'mono',r:d.r});MINI.mode=null;padRender();return;
    case 'mbank':MINI.mode='bank';MINI.g=null;MINI.t=null;padRender();return;
    case 'mbg':MINI.g=d.r;MINI.t=null;padRender();return;
    case 'mbt':MINI.t=d.r;padRender();return;
    case 'mbdo':if(MINI.g&&MINI.t)padSend({c:'bank',g:MINI.g,t:MINI.t});MINI.mode=null;padRender();return;
    case 'preact':{if(!ROOM||!REACTS.includes(d.e))return;ROOM.presence({react:{e:d.e,id:Date.now()}}).catch(()=>{});try{navigator.vibrate&&navigator.vibrate(30);}catch(x){}PAD.rx=false;padRender();return;}
    case 'prx':PAD.rx=!PAD.rx;padRender();return;
    case 'pcst':PAD.cst=!PAD.cst;padRender();return;
    case 'popen':PAD.open=!PAD.open;return;
    case 'pto':if(PAD.of){PAD.of.to=+d.i;PAD.sent=false;}padRender();return;
    case 'pts':{const O=PAD.of;if(!O||!S)return;const k=d.k,i=+d.i;O[k][i]=Math.max(0,Math.min(k==='give'?S.hands[PAD.seat].r[i]:9,O[k][i]+(+d.d)));PAD.sent=false;padRender();return;}
    case 'psend':{const O=PAD.of;if(!ROOM||!S||!O||(O.to<0&&O.to!==-3))return;ROOM.presence({offer:{id:Date.now(),from:PAD.seat,to:O.to,give:O.give.slice(),get:O.get.slice()}}).catch(()=>{});PAD.sent=true;PAD.of=null;PAD.open=true;padRender();return;}
    case 'pans':{if(!ROOM)return;ROOM.presence({resp:{id:d.id,ok:d.ok==='1'}}).catch(()=>{});return;}
    case 'pdo':{if(!S||S.dq!==PAD.seat||!PAD.dsc||!ROOM)return;if(PAD.dsc.reduce((x,y)=>x+y,0)!==S.need)return;
      ROOM.presence({disc:{seat:PAD.seat,res:PAD.dsc,id:Date.now()}}).catch(()=>{});
      setTimeout(()=>{try{ROOM.presence({disc:null}).catch(()=>{});}catch(e){}},3000);
      PAD.dsc=null;return;}
  }
}
/* En el artefacto, la sala es la de Claude: los mensajes van a todos, así que lo propio de cada móvil (su sitio, el mando de la partida) viaja en per[móvil] */
function salaClaude(r){let me=null;const per=()=>Object.fromEntries(PADS.map(p=>[p.peer,mesaSnap(p.peer,p.presence.seat==null?-1:p.presence.seat)]));
  r.onPeers(ch=>{const m=ch.peers.find(p=>p.isMe);if(m)me=m.peer;});
  const R={onPeers:f=>r.onPeers(f),presence:v=>r.presence(v),
    on:(t,f)=>r.on(t,m=>{const d=m.data;if(!d||!d.per)return f(m);const x=Object.assign({},d,d.per[me]||{});delete x.per;return f({topic:m.topic,data:x,isMe:m.isMe,peer:m.peer,kind:m.kind});}),
    emit:(t,d)=>r.emit(t,PAD.on||t!=='state'||!d?d:Object.assign({},d,{per:per()})),
    lobbyAll:()=>{if(PAD.on||G||!PADS.length)return;try{r.emit('lobby',Object.assign(lobbySnap(),{per:per()})).catch(()=>{});}catch(e){}}};
  setInterval(R.lobbyAll,4000);return R;}
async function initRoom(){
  try{
    const r=STANDALONE?(window.__fast?null:/^#j=/.test(location.hash)?(()=>{const j=decodeURIComponent(location.hash.slice(3)).split('.');return relayRoom(false,j[0],j[1]||'');})():relayRoom(true,netRoom().id,netRoom().k)):await window.claude.use('room');
    if(!r){ROOMST='none';padRender();return;}
    ROOM=STANDALONE?r:salaClaude(r);ROOMST='ok';
    ROOM.onPeers(hostPeers);
    ROOM.on('lobby',m=>{if(!PAD.on||m.isMe)return;PAD.lobby=m.data||null;seatCheck(PAD.lobby);if(PAD.state&&PAD.state.phase!=='over'){PAD.state=null;PAD.prevN=null;PAD.bet=null;}else if(PAD.state&&PAD.lobby)PAD.state=null;const f=document.activeElement;if(f&&f.id==='pnm')return;if(!PAD.state||PAD.state.phase==='over')padRender();});
    ROOM.on('state',m=>{
      if(!PAD.on||m.isMe)return;
      const S=m.data;if(!S||!S.names||!S.hands)return;
      if(S.board)PAD.board=S.board;else if(S.bsame){if(PAD.board)S.board=PAD.board;else if(r.needBoard)r.needBoard();}
      PAD.state=S;seatCheck(S);PAD.tRecv=Date.now();if(!PAD.tclk)PAD.tclk=setInterval(padClockTick,1000);
      const mine=PAD.seat>=0&&S.cur===PAD.seat&&S.phase!=='over';
      if(mine&&!PAD.wasMine)padAlert('turn');
      try{const me=PAD.seat;if(me>=0){const h=S.hands[me]||{},n=(h.r||[]).reduce((a,b)=>a+b,0);const offs=(S.offers||[]).filter(o=>o.to===me).map(o=>o.id);
        if(PAD.prevN!=null&&n<PAD.prevN&&!mine&&S.dq!==me)padAlert('rob');
        if(offs.some(id=>!(PAD.prevO||[]).includes(id)))padAlert('offer');
        if(S.dq===me&&PAD.prevDq!==me)padAlert('discard');
        PAD.prevN=n;PAD.prevO=offs;PAD.prevDq=S.dq;}}catch(e){}
      PAD.wasMine=mine;
      if(S.dq!==PAD.seat)PAD.dsc=null;
      padRender();
    });
    setInterval(()=>pushState(true),4000);
    if(PAD.on){r.presence({role:'pad',seat:PAD.seat>=0?PAD.seat:null}).catch(()=>{});padRender();}
  }catch(e){ROOMST='none';padRender();}
}


