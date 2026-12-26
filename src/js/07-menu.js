/* ---- menú con opciones ---- */
const MO=UI.menu;MO.ai=MO.ai||[0,0,0,0,0,0,0,0];MO.opts=MO.opts||{events:true,heroes:true,dragon:true,target:10,timer:0};
function menuHTML(){const h='<div class="mbg"><i></i></div>'+menuHTML1();if(!STANDALONE||PAD.on)return h;
  return `${'<div class="mbg"><i></i></div>'}<div style="display:flex;gap:16px;align-items:center;justify-content:center;position:relative">${h.replace('<div class="mbg"><i></i></div>','')}<div class="panel" style="width:246px;padding:14px;text-align:center;background:rgba(15,29,54,.88)"><b style="font-size:17px">📱 Uníos con el móvil</b><div style="width:200px;height:200px;margin:10px auto;border-radius:12px;overflow:hidden;box-shadow:0 0 0 5px #fff;background:#fff">${qrSVG()}</div><div style="font-size:13px;opacity:.85;line-height:1.4">Escanead y elegid jugador.<br>Vuestras cartas, solo en vuestro móvil.</div><div id="qrmini" style="margin-top:8px;font-size:14px;font-weight:800;color:#7dffb0">${qrMiniTxt()}</div></div></div>`;}
function qrMiniTxt(){const n=NET.phones||0;const up=(NET.links||[]).some(x=>x==='up');return !up?'<span style="color:#ffd23a">⏳ Conectando…</span>':n?`✅ ${n} móvil${n>1?'es':''} conectado${n>1?'s':''}`:'Esperando móviles…';}
function menuHTML1(){
  const m=UI.menu;let rows='';
  for(let i=0;i<m.n;i++)rows+=`<label class="nrow"><i class="dot" style="--pc:${COLORS[i]}"></i><input id="nm${i}" maxlength="12" value="${esc(m.names[i])}"><select id="ai${i}">${AIN.map((a,k)=>`<option value="${k}" ${m.ai[i]===k?'selected':''}>${k?'🤖 ':'👤 '}${a}</option>`).join('')}</select></label>`;
  const o=m.opts,saved=loadSave()!==null,ck=(k,l)=>`<label class="opt"><input type="checkbox" id="op_${k}" ${o[k]?'checked':''}> ${l}</label>`;
  const ns=(typeof MAXP!=='undefined'?MAXP:[3,4]).map(n=>`<button class="btn ${m.n===n?'on':''}" data-act="mn" data-n="${n}">${n}</button>`).join('');
  const sel=(id,opts,v)=>`<select id="${id}">${opts.map(([k,l])=>`<option value="${k}" ${String(k)===String(v)?'selected':''}>${l}</option>`).join('')}</select>`;
  return `<div class="panel menu mnew"><div class="mtitle">COLONOS</div><div class="msub">Construye, comercia y conquista la isla.</div>${modosHTML()}
  <div class="row" style="margin:8px 0 6px">Jugadores: ${ns}</div><div class="nrows two">${rows}</div>
  <details class="msec"${UI.mopen?' open':''}><summary data-act="mopen">🎛️ Ajustes a medida <small>${modoSum()}</small></summary><div class="mgrid">
    <label class="opt">⭐ Ganar con ${sel('op_target',[6,7,8,10,12,14,16,18,20].map(t=>[t,t+' puntos']),+o.target||10)}</label>
    <label class="opt">🎲 Modo <select id="op_mode"><option value="">Normal</option><option value="quick" ${o.quick?'selected':''}>⚡ Rápida 30 min</option><option value="long" ${o.long?'selected':''}>🏝️ Larga (13+ puntos)</option><option value="teams" ${o.teams?'selected':''}>👥 Equipos 2 contra 2</option></select></label>
    <label class="opt">⏳ Turno ${sel('op_timer',[0,60,90,120].map(t=>[t,t?t+' s':'sin límite']),o.timer||0)}</label>
    ${mapOptHTML()}
    <label class="opt">🧩 Expansión <select id="op_xp" onchange="var d=document.getElementById('xpd');if(d&&window.__XPS)d.textContent=(window.__XPS[this.value]||{}).d||''">${Object.entries(XPS).map(([k,t])=>`<option value="${k}" ${(o.xp||'normal')===k?'selected':''}>${t.e} ${t.n}</option>`).join('')}</select></label>
    <label class="opt">🤖 Ritmo de los bots ${sel('op_ritmo',RITMOS.map((t,k)=>[k,t]),+o.ritmo||0)}</label>
  </div><p class="xpd" id="xpd">${(XPS[o.xp||'normal']||XPS.normal).d}</p>
  <div class="mchips">${ck('events','📜 Eventos')}${ck('heroes','🧙 Personajes')}${ck('dragon','🐉 Dragón')}<label class="opt"><input type="checkbox" id="op_mis" ${o.missions!==false?'checked':''}> 🎯 Misiones</label><label class="opt"><input type="checkbox" id="op_fr" ${o.friendly!==false?'checked':''}> 🤝 Ladrón amable</label></div></details>
  <div class="row mgo"><button class="btn pri" data-act="start">▶ Empezar</button>${saved?'<button class="btn" data-act="continue">↩ Continuar</button>':''}<button class="btn" data-act="qr">📱 QR</button><button class="btn" data-act="tut">🎓 Tutorial</button>${STANDALONE?'':'<button class="btn" data-act="padmode">📱 Soy jugador</button>'}<button class="btn" data-act="rules">❓ Reglas</button>${G?'<button class="btn" data-act="close">Cancelar</button>':''}</div><div id="offl" class="offl">${offHTML()}</div></div>`;
}
function readNames(){
  const m=UI.menu;
  for(let i=0;i<m.n;i++){const e=document.getElementById('nm'+i);if(e)m.names[i]=e.value.trim()||('Jugador '+(i+1));const a=document.getElementById('ai'+i);if(a)m.ai[i]=+a.value;}
  ['events','heroes','dragon'].forEach(k=>{const e=document.getElementById('op_'+k);if(e)m.opts[k]=e.checked;});
  const t=document.getElementById('op_target');if(t)m.opts.target=+t.value;const md=document.getElementById('op_mode');if(md){m.opts.quick=md.value==='quick';m.opts.teams=md.value==='teams';m.opts.long=md.value==='long';}const th=document.getElementById('op_xp');if(th)m.opts.xp=th.value;const mi=document.getElementById('op_mis');if(mi)m.opts.missions=mi.checked;const fr=document.getElementById('op_fr');if(fr)m.opts.friendly=fr.checked;const rt=document.getElementById('op_ritmo');if(rt)m.opts.ritmo=+rt.value;const tm=document.getElementById('op_timer');if(tm)m.opts.timer=+tm.value;
  if(typeof readMapOpts==='function')readMapOpts();
}
function setupRules(){
  const m=UI.menu;G.opts=Object.assign({},m.opts);G.target=G.opts.target||10;G.turnN=0;G.dragonT=0;G.ev=null;
  {const T=wantTarget(),x=Math.max(0,T-10);G.players.forEach(p=>{p.pieces={road:15+2*x,settlement:5+Math.ceil(x/2),city:4+Math.ceil(x/2),ship:15+x};});}
  try{xpSetup();}catch(e){console.warn('xp',e);}
  G.players.forEach((p,i)=>{p.ai=m.ai[i]||0;p.hvp=0;if(p.ai&&!/🤖/.test(p.name)&&/^Jugador/.test(p.name))p.name='Bot '+(i+1);});
  if(G.opts.heroes){const ks=shuffle(Object.keys(HEROES));G.players.forEach((p,i)=>{p.hero=ks[i%ks.length];if(p.hero==='general')p.knights=1;});UI.modal='heroes';const gid=G.id;setTimeout(()=>{if(G&&G.id===gid&&UI.modal==='heroes'){UI.modal=null;try{renderAll();}catch(e){}try{aiSchedule();}catch(e){}}},12000);}
}
function heroesHTML(){
  return `<div class="panel menu" style="width:620px"><h2>🧙 Personajes de la partida</h2>${G.players.map(p=>{const h=HEROES[p.hero];return `<div class="hrow"><i class="dot" style="--pc:${p.color}"></i><b>${esc(p.name)}</b><span class="hb">${h.e} ${h.n}</span><small>${h.d}</small></div>`;}).join('')}<div class="row"><button class="btn pri" data-act="close">¡A jugar!</button></div></div>`;
}


document.addEventListener('change',e=>{if(!PAD.on&&!G&&UI.modal==='menu'&&e.target.closest&&e.target.closest('.mnew')){readNames();if(/^op_/.test(e.target.id))renderModal();if(ROOM&&ROOM.lobbyAll)ROOM.lobbyAll();}});
