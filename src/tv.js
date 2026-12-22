/* La tele: manda en la partida, dibuja la mesa y atiende a los móviles. */
(function(){
'use strict';
const E=window.Engine,{COLORS,esc,tileHTML,mmss,rulesHTML,LEVELS,$,setHTML}=window.UI,S=window.Sound;
const ART=!!window.__ARTIFACT;
const BOTN=['Robo','Chispa','Tuerca','Pixel','Turbo','Nube','Cobre','Lupa'];
const store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v));}catch(e){return null;}};
const prefs=Object.assign({sound:true,music:false,cb:false},store('fichazo-prefs')||{});
let G=null,seats=[],opts={timer:0,minMeld:30,rounds:1},net=null,modal=null,localSeat=null,localPad=null,localShown=null;
let lastDraft={},draftSeq={},errs={},hl={ids:new Set(),until:0,color:''},botBusy=-1,orderT=null,worker=null,wjobs={},wid=0;

/* ---------- guardado ---------- */
function save(){if(!G)return;store('fichazo-partida',{G,seats,opts,elapsed:Date.now()-(G.turnStart||Date.now()),t:Date.now()});}
function loadSave(){const s=store('fichazo-partida');return s&&s.G&&s.G.v===1&&s.G.phase!=='over'?s:null;}
function resume(){const s=loadSave();if(!s)return;G=s.G;seats=s.seats;opts=s.opts;draftSeq={};if(G.phase==='turn')G.turnStart=Date.now()-(s.elapsed||0);
  if(G.phase==='order'){E.beginTurns(G);}
  modal=null;botBusy=-1;localShown=null;render();broadcast();}

/* ---------- asientos ---------- */
const freeColor=()=>COLORS.findIndex((c,i)=>!seats.some(s=>s.color===i));
const cleanName=n=>String(n||'').replace(/[<>&"']/g,'').trim().slice(0,12);
function uniqueName(n){let x=n,i=2;while(seats.some(s=>s.name.toLowerCase()===x.toLowerCase()))x=n.slice(0,10)+' '+i++;return x;}
function addSeat(o){if(seats.length>=8||G)return -1;const name=uniqueName(cleanName(o.name)||'Jugador '+(seats.length+1));seats.push({name,color:freeColor(),bot:o.bot||null,pid:o.pid||null,local:!!o.local});changed();return seats.length-1;}
const seatOf=pid=>seats.findIndex(s=>s.pid===pid);
const online=i=>{const s=seats[i];return !!s&&(!!s.bot||s.local||(net&&s.pid&&net.online(s.pid)));};

/* ---------- vista de cada jugador ---------- */
function view(i,pid){
  const v={seat:i,opts,cb:prefs.cb};
  if(!G){const sv=i<0&&pid&&loadSave();if(sv&&sv.seats.some(s=>s.pid===pid)){v.phase='paused';v.seats=[];return v;}v.phase='lobby';v.seats=seats.map((s,k)=>({name:s.name,color:s.color,bot:s.bot,free:!s.bot&&!s.local&&!online(k)}));return v;}
  const me=G.players[i];
  Object.assign(v,{phase:G.phase,turn:G.turn,turnNo:G.turnNo,round:G.round,pool:G.pool.length,order:G.order,
    players:G.players.map((p,k)=>({name:p.name,color:p.color,bot:p.bot,n:E.compact(p.rack).length,opened:p.opened,score:p.score,free:!p.bot&&!seats[k].local&&!online(k)})),
    result:G.result,elapsed:G.phase==='turn'?Date.now()-G.turnStart:0});
  if(G.phase==='turn'){v.table=G.draft.table;v.placed=placedNow();v.last=Date.now()<hl.until?[...hl.ids]:[];}
  else v.table=G.table;
  if(me){const mine=G.phase==='turn'&&G.turn===i;v.rack=mine?G.draft.rack:me.rack;v.ds=draftSeq[i]||0;
    if(mine){v.base=G.table;v.startRack=E.compact(me.rack);}
    if(errs[i]&&Date.now()-errs[i].t<15000)v.err=errs[i];}
  return v;
}
const placedNow=()=>{const r=new Set(E.compact(G.draft.rack));return E.compact(G.players[G.turn].rack).filter(id=>!r.has(id));};
let bt=null;
function broadcast(){clearTimeout(bt);bt=setTimeout(()=>{
  if(net)net.pids().forEach(pid=>{if(net.online(pid))net.send(pid,view(seatOf(pid),pid));});
  localSync();
},40);}
function changed(){save();render();broadcast();}

/* ---------- órdenes de móviles (y del atril de esta pantalla) ---------- */
function cmd(i,c,pid){
  if(c.k==='join'){
    if(i>=0){if(!G&&c.name){const n=cleanName(c.name);if(n&&n!==seats[i].name){seats[i].name='';seats[i].name=uniqueName(n);}changed();}return;}
    if(!G){addSeat({name:c.name,pid});S.play('pop');}
    return;
  }
  if(c.k==='claim'){const s=seats[c.seat];if(i<0&&s&&!s.bot&&!s.local&&!online(c.seat)){s.pid=pid;changed();}return;}
  if(i<0)return;
  if(c.k==='leave'){if(!G){seats.splice(i,1);changed();}return;}
  if(c.k==='emoji'){emoji(i,c.e);return;}
  if(c.k==='color'){if(!G&&COLORS[c.c]&&!seats.some(s=>s.color===c.c)){seats[i].color=c.c;changed();}return;}
  if(!G)return;
  if(c.k==='rack'){if(c.seq>(draftSeq[i]||0)&&E.setRack(G,i,c.rack)){draftSeq[i]=c.seq;save();broadcast();}else if(c.seq>(draftSeq[i]||0)){draftSeq[i]=c.seq;broadcast();}return;}
  if(G.phase!=='turn'||G.turn!==i||c.turnNo!==G.turnNo){broadcast();return;}
  if(c.k==='draft'||c.k==='end'){
    if(c.seq>(draftSeq[i]||0)){draftSeq[i]=c.seq;const before=placedNow().length,old=JSON.stringify(G.draft.table);
      if(E.setDraft(G,i,c.table,c.rack)){const n=placedNow().length;if(n>before)S.clack(n-before);else if(JSON.stringify(G.draft.table)!==old)S.play('tap');changed();}else{broadcast();return;}}
    if(c.k==='end')finishTurn(c.how==='draw'?'draw':'play');
  }
}
function finishTurn(how){
  const i=G.turn,color=COLORS[G.players[i].color][1],name=G.players[i].name;
  const ev=E.endTurn(G,how,Date.now());if(!ev)return;
  delete errs[i];
  if(ev.type==='play'){hl={ids:new Set(ev.tiles),until:Date.now()+7000,color};S.play('good',.6);banner(name+(ev.first?' hace su primera bajada ('+ev.points+' puntos)':' pone '+ev.tiles.length+(ev.tiles.length>1?' fichas':' ficha')),color);setTimeout(render,7100);}
  else if(ev.type==='penalty'){errs[i]={t:Date.now(),msg:ev.err+'. Se deshace todo y robas '+ev.count+'.'};S.play('bad');banner(name+': '+ev.err+'. Se deshace y roba '+ev.count,color,true);}
  else if(ev.type==='draw'){S.play('draw');banner(name+' roba 1 ficha',color);}
  else banner(name+' pasa (no quedan fichas)',color);
  if(G.phase!=='turn'){S.play('win');confetti();}
  else setTimeout(()=>S.play('turn',.5),600);
  changed();
}

/* ---------- partida ---------- */
function start(){
  if(seats.length<2)return toast('Hacen falta al menos 2 jugadores');
  S.unlock();G=E.newMatch(seats,opts);errs={};hl.until=0;draftSeq={};botBusy=-1;localShown=null;modal=null;changed();showOrder();
}
function nextRound(){if(!G||G.phase!=='roundEnd')return;E.newRound(G);errs={};hl.until=0;localShown=null;changed();showOrder();}
function showOrder(){
  clearTimeout(orderT);const n=G.players.length;
  for(let i=0;i<n;i++)S.play('draw',.7,1,.25*i);
  const wait=window.__fast?50:3500+n*250+(G.draw.length-1)*1500;
  orderT=setTimeout(go,wait);
}
function go(){clearTimeout(orderT);if(G&&G.phase==='order'){E.beginTurns(G,Date.now());S.play('turn');changed();}}
function toMenu(){clearTimeout(orderT);save();G=null;modal=null;botBusy=-1;localShown=null;changed();}

/* ---------- bots ---------- */
function makeWorker(){
  if(worker!==null)return worker;
  try{const src=document.getElementById('src-engine').textContent+'\n'+document.getElementById('src-bots').textContent;
    worker=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})));
    worker.onmessage=e=>{const f=wjobs[e.data.id];delete wjobs[e.data.id];if(f)f(e.data.r);};
    worker.onerror=()=>{worker=false;Object.values(wjobs).forEach(f=>f(undefined));wjobs={};};
  }catch(e){worker=false;}
  return worker;
}
function think(v,level){return new Promise(res=>{const w=makeWorker();const local=()=>{try{res(window.Bots.plan(v,level));}catch(e){res(null);}};
  if(!w)return local();const id=++wid;wjobs[id]=r=>r===undefined?local():res(r);w.postMessage({id,view:v,level});});}
function driveBot(){
  if(!G||G.phase!=='turn'||botBusy===G.turnNo)return;const p=G.players[G.turn];if(!p.bot)return;
  const no=botBusy=G.turnNo,same=()=>G&&G.turnNo===no&&G.phase==='turn';
  const fast=!!window.__fast,t0=Date.now(),pause=fast?5:1100+Math.random()*1400;
  think({table:G.table,rack:p.rack,opened:p.opened,minMeld:G.opts.minMeld},p.bot).then(r=>{
    setTimeout(()=>{if(!same())return;
      if(!r)return finishTurn('draw');
      const tiles=new Set(E.flat(r.table)),rack=p.rack.map(x=>x!==null&&tiles.has(x)?null:x);
      if(!E.setDraft(G,G.turn,r.table,rack))return finishTurn('draw');
      S.clack(placedNow().length);changed();
      setTimeout(()=>{if(same())finishTurn('play');},fast?5:1400);
    },Math.max(0,pause-(Date.now()-t0)));
  });
}

/* ---------- dibujo ---------- */
const root=()=>$('#tv');
function render(){
  if(!root())return;
  document.body.classList.toggle('cb',prefs.cb);
  if(!G){renderMenu();}else renderGame();
  renderModal();localSync();driveBot();
}
let rects={},menuSig='';
function seatRows(){
  return seats.map((s,i)=>'<li style="--pc:'+COLORS[s.color][1]+'"><button class="sw" data-a="color" data-i="'+i+'" title="Cambiar color"></button><span class="nm">'+esc(s.name)+'</span><span class="tag">'+(s.bot?'bot '+LEVELS[s.bot]:s.local?'en esta pantalla':online(i)?'📱 conectado':'📱 sin señal')+'</span><button class="x" data-a="del" data-i="'+i+'" title="Quitar">✕</button></li>').join('');
}
function seg(key,list){return '<div class="seg">'+list.map(([v,l])=>'<button class="'+(opts[key]===v?'on':'')+'" data-a="opt" data-k="'+key+'" data-v="'+v+'">'+l+'</button>').join('')+'</div>';}
function joinURL(){return location.origin+location.pathname+'#j='+net.room.id+'.'+net.room.k;}
function qrSVG(text){const q=window.qrcode(0,'M');q.addData(text);q.make();const n=q.getModuleCount();let d='';for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))d+='M'+(c+4)+' '+(r+4)+'h1v1h-1z';return '<svg viewBox="0 0 '+(n+8)+' '+(n+8)+'" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="'+d+'" fill="#000"/></svg>';}
function joinBox(){
  if(ART)return '<div class="qrbox"><h2>📱 Jugar con móviles</h2><p>En este artefacto de Claude los móviles no pueden conectarse. Para jugar con vuestros móviles abre la web:</p><p class="url"><a href="'+window.__WEB+'" target="_blank" rel="noopener">'+window.__WEB+'</a></p><p>Aquí puedes jugar contra bots o por turnos en esta misma pantalla.</p></div>';
  if(!net)return '<div class="qrbox"><p>Este navegador no permite conectar móviles (hace falta https).</p></div>';
  const up=net.links().filter(Boolean).length;
  return '<div class="qrbox"><h2>📱 Escanea para entrar</h2>'+qrSVG(joinURL())+'<p class="st">'+(up?'🟢 Conexión lista ('+up+' de '+window.Net.BROKERS.length+' servidores)':'⚪ Conectando…')+'</p></div>';
}
function renderMenu(){
  const sv=loadSave();
  const h='<div class="menu"><header><h1><span>Fichazo</span></h1><p>La tele es la mesa. Tu móvil, tu atril.</p></header><div class="cols">'+
  '<section><h2>Jugadores <small>'+seats.length+' de 8</small></h2><ul class="seats">'+(seatRows()||'<li class="empty">Escanead el QR o añadid bots</li>')+'</ul>'+
    '<div class="addrow"><button data-a="bot" data-v="facil">+ Bot fácil</button><button data-a="bot" data-v="medio">+ Bot medio</button><button data-a="bot" data-v="dificil">+ Bot difícil</button><button data-a="local">+ Jugar en esta pantalla</button></div>'+
    (seats.length>4?'<p class="note">Con más de 4 jugadores se usan dos juegos de fichas.</p>':'')+'</section>'+
  '<section><h2>Turno</h2><label>Temporizador que corta el turno</label>'+seg('timer',[[0,'No'],[60,'60 s'],[90,'90 s'],[120,'120 s']])+
    '<h2>Reglas</h2><label>Puntos de la primera bajada</label>'+seg('minMeld',[[0,'0'],[25,'25'],[30,'30'],[40,'40']])+'<label>Partida</label>'+seg('rounds',[[1,'1 ronda'],[3,'3 rondas'],[5,'5 rondas']])+
    '<h2>Vista y sonido</h2><div class="seg"><button class="'+(prefs.cb?'on':'')+'" data-a="cb">Modo daltónico</button><button class="'+(prefs.sound?'on':'')+'" data-a="snd">Sonido</button><button class="'+(prefs.music?'on':'')+'" data-a="mus">Música</button></div></section>'+
  '<section class="join">'+joinBox()+'</section></div>'+
  '<footer><button class="big pri" data-a="start" '+(seats.length<2?'disabled':'')+'>▶ Empezar</button>'+(sv?'<button class="big" data-a="resume">↩ Continuar</button>':'')+'<button class="big" data-a="rules">ℹ️ Reglas</button><button class="big" data-a="full">⛶ Pantalla completa</button></footer></div>';
  if(h!==menuSig||!$('.menu',root())){menuSig=h;root().innerHTML=h;}
  rects={};
}
function renderGame(){
  menuSig='';
  if(!$('.game',root()))root().innerHTML='<div class="game"><header id="top"></header><aside id="side"></aside><main><div id="status"></div><div id="board"></div></main><div id="ov"></div></div>';
  const turn=G.phase==='turn',cur=G.players[G.turn],col=COLORS[cur.color][1];
  setHTML($('#top'),'<b class="brand">Fichazo</b>'+(G.opts.rounds>1?'<span class="chip">Ronda '+G.round+' de '+G.opts.rounds+'</span>':'')+
    '<div class="turn" style="--pc:'+col+'">'+(turn?'Turno de <b>'+esc(cur.name)+'</b>':G.phase==='order'?'Sorteo del orden':'Fin de la ronda')+'</div>'+
    '<div id="clock"></div><span class="chip pool">Pozo <b>'+G.pool.length+'</b></span>'+
    '<nav><button data-a="rules" title="Reglas">ℹ️ ❓</button><button data-a="snd" title="Sonido">'+(prefs.sound?'🔊':'🔇')+'</button><button data-a="mus" title="Música">'+(prefs.music?'🎵':'🎶')+'</button><button data-a="qr" title="Código QR">📱</button><button data-a="full" title="Pantalla completa">⛶</button><button data-a="pause" title="Menú">☰</button></nav>');
  $('#side').innerHTML=G.order.map(i=>{const p=G.players[i],n=E.compact(p.rack).length;return '<div class="pl'+(turn&&i===G.turn?' cur':'')+'" data-p="'+i+'" style="--pc:'+COLORS[p.color][1]+'"><div class="nm">'+esc(p.name)+(p.bot?' 🤖':!online(i)?' <em>sin señal</em>':'')+'</div><div class="cnt"><b>'+n+'</b><span>'+(n===1?'ficha':'fichas')+'</span></div><div class="sub">'+(p.opened?'ya bajó':'sin bajar')+(G.opts.rounds>1?' · '+p.score+' pts':'')+'</div></div>';}).join('');
  renderBoard();renderStatus();renderOverlay();tick();
}
function renderBoard(){
  const b=$('#board');if(!b)return;
  const table=G.phase==='turn'?G.draft.table:G.table;
  const placed=new Set(G.phase==='turn'?placedNow():[]);
  const last=Date.now()<hl.until?hl.ids:new Set();
  const col=COLORS[G.players[G.turn].color][1];
  const old={};b.querySelectorAll('.t').forEach(el=>{old[el.dataset.id]=el.getBoundingClientRect();});
  b.innerHTML=table.length?table.map(s=>{const a=E.analyze(s.t);return '<div class="set'+(a.ok?'':' bad')+'">'+(a.ok?a.order:s.t).map(id=>tileHTML(id,placed.has(id)?'new':last.has(id)?'last':'')).join('')+'</div>';}).join(''):'<div class="hint">La mesa está vacía. Primera bajada: '+G.opts.minMeld+' puntos.</div>';
  b.style.setProperty('--hl',placed.size?col:hl.color||'#ffd23f');
  fit(b);
  /* animación: cada ficha viaja desde donde estaba (o desde su dueño) */
  if(!b.animate)return;
  const from=$('#side .pl[data-p="'+G.turn+'"]'),fr=from&&from.getBoundingClientRect();
  b.querySelectorAll('.t').forEach(el=>{const id=el.dataset.id,n=el.getBoundingClientRect();let o=old[id];
    if(!o&&placed.has(+id)&&fr)o={left:fr.left+fr.width/2,top:fr.top+fr.height/2};
    if(!o)return;const dx=o.left-n.left,dy=o.top-n.top;if(Math.abs(dx)+Math.abs(dy)<3)return;
    el.animate([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'none'}],{duration:450,easing:'cubic-bezier(.2,.7,.2,1)'});});
}
/* tamaño de ficha más grande con el que cabe toda la mesa */
function fit(b){
  if(!b.clientHeight)return;
  let lo=14,hi=Math.round(Math.min(innerWidth*.062,innerHeight*.115));
  /* se mide con offset*, que ignora las animaciones en curso */
  const ok=()=>[...b.children].every(c=>c.offsetTop+c.offsetHeight<=b.clientHeight-4&&c.offsetWidth<=b.clientWidth-8);
  while(lo<hi){const m=Math.ceil((lo+hi)/2);b.style.setProperty('--tw',m+'px');if(ok())lo=m;else hi=m-1;}
  b.style.setProperty('--tw',lo+'px');
}
function renderStatus(){
  const el=$('#status');if(!el)return;let h='',cls='';
  if(G.phase==='turn'&&G.draft.dirty){const v=E.check(G);if(v.ok){h='✓ Jugada válida'+(G.players[G.turn].opened?'':' ('+v.points+' puntos)')+': falta pulsar «Terminar turno»';cls='ok';}else{h='✗ '+v.err;cls='no';}}
  el.textContent=h;el.className=cls;
}
function renderOverlay(){
  const o=$('#ov');if(!o)return;let h='';
  if(G.phase==='order'){
    const hist=G.players.map((p,i)=>G.draw.map(r=>r.find(x=>x.p===i)).filter(Boolean));
    h='<div class="card"><h2>¿Quién empieza?</h2><div class="draws">'+G.players.map((p,i)=>'<div class="dr" style="--pc:'+COLORS[p.color][1]+';--d:'+(i*.25)+'s"><b>'+esc(p.name)+'</b><div>'+hist[i].map((x,k)=>'<span class="flip" style="--d:'+(i*.25+k*1.5)+'s">'+tileHTML(x.tile,'big')+'</span>').join('')+'</div><em>'+(G.order.indexOf(i)+1)+'º</em></div>').join('')+'</div><p>De la ficha más alta a la más baja'+(G.draw.length>1?' (los empates vuelven a robar)':'')+'.</p><button class="big pri" data-a="go">Empezar ya</button></div>';
  }else if(G.phase==='roundEnd'||G.phase==='over'){
    const r=G.result,w=G.players[r.winner];
    const rank=G.players.map((p,i)=>i).sort((a,b)=>G.players[b].score-G.players[a].score);
    const champ=G.players[rank[0]];
    h='<div class="card win" style="--pc:'+COLORS[(G.phase==='over'&&G.opts.rounds>1?champ:w).color][1]+'"><h2>🏆 '+(G.phase==='over'&&G.opts.rounds>1?esc(champ.name)+' gana la partida':'Gana '+esc(w.name))+'</h2><p>'+(r.why==='pool'?'Se acabó el pozo: '+esc(w.name)+' tenía menos puntos.':esc(w.name)+' se quedó sin fichas.')+'</p><table><tr><th></th><th>En el atril</th><th>Esta ronda</th><th>Total</th></tr>'+
      rank.map(i=>'<tr><td><i style="background:'+COLORS[G.players[i].color][1]+'"></i>'+esc(G.players[i].name)+'</td><td>'+r.pts[i]+'</td><td>'+(r.delta[i]>0?'+':'')+r.delta[i]+'</td><td><b>'+G.players[i].score+'</b></td></tr>').join('')+'</table>'+
      (G.phase==='roundEnd'?'<button class="big pri" data-a="next">Siguiente ronda</button>':'<button class="big pri" data-a="again">Jugar otra</button><button class="big" data-a="menu">Menú</button>')+'</div>';
  }
  if(o.dataset.sig!==h){o.dataset.sig=h;o.innerHTML=h;}o.className=h?'on':'';
}
function tick(){
  const c=$('#clock');if(!c||!G)return;
  if(G.phase!=='turn'){c.textContent='';c.className='';return;}
  const e=Date.now()-G.turnStart,lim=G.opts.timer*1000;
  c.className=e>=240000?'red':e>=120000?'yellow':'';
  c.innerHTML='⏱ '+mmss(e)+(lim?'<span class="left'+(lim-e<10000?' hurry':'')+'">quedan '+mmss(lim-e+999)+'</span>':'');
}
function loop(){
  if(G&&G.phase==='turn'){tick();if(G.opts.timer&&Date.now()-G.turnStart>=G.opts.timer*1000&&!(G.players[G.turn].bot&&botBusy===G.turnNo&&Date.now()-G.turnStart<G.opts.timer*1000+3000))finishTurn('timeout');}
}

/* ---------- ventanas y avisos ---------- */
function renderModal(){
  let m=$('#modal');if(!m){m=document.createElement('div');m.id='modal';document.body.appendChild(m);}
  let h='';
  if(modal==='rules')h='<div class="card doc"><button class="close" data-a="close">✕</button>'+rulesHTML(G?G.opts:opts)+'</div>';
  if(modal==='qr')h='<div class="card"><button class="close" data-a="close">✕</button>'+joinBox()+'</div>';
  if(modal==='pause')h='<div class="card"><h2>Pausa</h2>'+(G?'<p>Si alguien se va o se queda sin batería, un bot puede jugar por él.</p>'+G.players.map((p,i)=>seats[i].bot&&!seats[i].was?'':'<button data-a="sub" data-i="'+i+'" style="margin:4px">'+esc(p.name)+': '+(p.bot?'vuelve la persona':'que juegue un bot')+'</button>').join('')+'<br>':'')+'<button class="big pri" data-a="close">Seguir jugando</button><button class="big" data-a="menu">Salir al menú (la partida se guarda)</button></div>';
  if(m.dataset.sig!==h){m.dataset.sig=h;m.innerHTML=h;}m.className=h?'on':'';
}
function toast(t){const d=document.createElement('div');d.className='toast';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),3500);}
function banner(t,color,bad){document.querySelectorAll('.banner').forEach(x=>x.remove());const d=document.createElement('div');d.className='banner'+(bad?' bad':'');d.style.setProperty('--pc',color);d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),bad?6500:3200);}
const EMOJIS=['😂','😮','😎','😡','👏','🔥','🐢','🍀','😭','🤝'];
let lastEmo={};
function emoji(i,e){
  if(!EMOJIS.includes(e)||Date.now()-(lastEmo[i]||0)<900)return;lastEmo[i]=Date.now();
  const d=document.createElement('div');d.className='emo';d.style.setProperty('--pc',COLORS[(G?G.players[i]:seats[i]).color][1]);
  d.innerHTML='<span>'+e+'</span><b>'+esc((G?G.players[i]:seats[i]).name)+'</b>';
  const at=$('#side .pl[data-p="'+i+'"]');if(at){const r=at.getBoundingClientRect();d.style.left=r.right+'px';d.style.top=r.top+'px';}else{d.style.left=(10+i*11)+'vw';d.style.top='70vh';}
  document.body.appendChild(d);S.play('pop',.8);setTimeout(()=>d.remove(),2800);
}
function confetti(){for(let i=0;i<70;i++){const c=document.createElement('i');c.className='conf';c.style.left=Math.random()*100+'vw';c.style.background=COLORS[i%7][1];c.style.animationDelay=Math.random()*1.2+'s';document.body.appendChild(c);setTimeout(()=>c.remove(),5000);}}

/* ---------- atril en esta misma pantalla (artefacto o sin móvil) ---------- */
function localSync(){
  const locals=seats.map((s,i)=>s.local?i:-1).filter(i=>i>=0);
  let el=$('#local');
  const want=G&&G.phase==='turn'&&locals.includes(G.turn)?G.turn:null;
  if(want===null){if(el)el.remove();localPad=null;document.body.classList.remove('haslocal');return;}
  const hide=locals.length>1||G.players.some((p,i)=>i!==want&&!p.bot);
  if(!el){el=document.createElement('div');el.id='local';document.body.appendChild(el);}
  if(hide&&localShown!==G.turnNo){document.body.classList.remove('haslocal');localPad=null;el.className='cover';
    const h='<div class="card"><h2>Turno de '+esc(G.players[want].name)+'</h2><p>Que nadie más mire la pantalla.</p><button class="big pri" data-a="reveal">Ver mis fichas</button></div>';if(el.dataset.sig!==h){el.dataset.sig=h;el.innerHTML=h;}return;}
  if(!localPad){el.className='open';el.innerHTML='';el.dataset.sig='';document.body.classList.add('haslocal');localPad=window.Pad.create(el,c=>cmd(want,c,null),true);localPad.seat=want;}
  if(localPad.seat!==want){localPad=null;return localSync();}
  localPad.update(view(want));
}

/* ---------- entrada ---------- */
function onClick(ev){
  const b=ev.target.closest('[data-a]');if(!b||b.closest('.pad'))return;const a=b.dataset.a,i=+b.dataset.i;S.unlock();
  if(a==='start')start();else if(a==='resume')resume();else if(a==='go')go();else if(a==='next')nextRound();
  else if(a==='again'){G=null;start();}else if(a==='menu')toMenu();
  else if(a==='bot'){const n=BOTN.find(n=>!seats.some(s=>s.name===n));addSeat({name:n,bot:b.dataset.v});}
  else if(a==='local')addSeat({local:true});
  else if(a==='del'){seats.splice(i,1);changed();}
  else if(a==='color'){let c=seats[i].color;do{c=(c+1)%COLORS.length;}while(seats.some(s=>s.color===c));seats[i].color=c;changed();}
  else if(a==='opt'){opts[b.dataset.k]=+b.dataset.v;store('fichazo-opts',opts);changed();}
  else if(a==='cb'){prefs.cb=!prefs.cb;store('fichazo-prefs',prefs);changed();}
  else if(a==='snd'){prefs.sound=!prefs.sound;S.on=prefs.sound;store('fichazo-prefs',prefs);render();}
  else if(a==='mus'){prefs.music=!prefs.music;S.setMusic(prefs.music);store('fichazo-prefs',prefs);render();}
  else if(a==='rules'||a==='qr'||a==='pause'){modal=a;renderModal();}
  else if(a==='close'){modal=null;renderModal();}
  else if(a==='full'){const d=document.documentElement;if(document.fullscreenElement)document.exitFullscreen();else d.requestFullscreen&&d.requestFullscreen().catch(()=>{});}
  else if(a==='sub'){const s=seats[i],p=G.players[i];if(p.bot){p.bot=s.bot=null;s.was=false;botBusy=-1;if(G.turn===i&&G.phase==='turn')E.startTurn(G,G.turnStart);}else{p.bot=s.bot='medio';s.was=true;if(G.turn===i&&G.phase==='turn')E.startTurn(G,Date.now());}changed();}
  else if(a==='reveal'){localShown=G.turnNo;localSync();}
}
function init(){
  Object.assign(opts,store('fichazo-opts')||{});S.on=prefs.sound;S.music=prefs.music;
  document.body.classList.add('istv');
  const d=document.createElement('div');d.id='tv';document.body.appendChild(d);
  document.addEventListener('click',onClick);
  if(!ART&&window.crypto&&crypto.subtle){
    net=window.Net.host((pid,c,back)=>{const i=seatOf(pid);
      if(c.k==='hi'||c.k==='ping'){net.send(pid,view(i,pid));if(back){render();}return;}
      cmd(i,c,pid);net.send(pid,view(seatOf(pid),pid));},()=>{if(!G)render();});
    let sig='';setInterval(()=>{const s=seats.map((x,i)=>online(i)?1:0).join('');if(s!==sig){sig=s;render();}},2000);
  }
  setInterval(loop,250);
  addEventListener('resize',()=>{if(G)renderBoard();});
  addEventListener('pagehide',save);setInterval(save,5000);
  let wake=null;const lock=()=>{if(navigator.wakeLock&&!document.hidden)navigator.wakeLock.request('screen').then(w=>wake=w).catch(()=>{});};lock();document.addEventListener('visibilitychange',lock);
  render();
  window.__test={state:()=>G,seats:()=>seats,opts,addSeat,start,go,resume,render,cmd,view,net:()=>net,join:()=>joinURL(),finishTurn,save,nextRound};
}
/* momento tranquilo para recargar una versión nueva: sin acciones a medias */
const calm=()=>!G||G.phase==='over'||G.phase==='roundEnd'||(G.phase==='turn'&&!G.draft.dirty&&!modal&&!localPad&&Date.now()>hl.until-4000);
window.TV={init,calm,save,resume,hasSave:()=>!!loadSave(),active:()=>!!G,toast};
})();
