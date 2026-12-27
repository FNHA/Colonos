/* ================= LA MESA =================
   Asientos seguros, anfitrión 👑 desde el móvil, pausa, relevo por un bot, modos de un toque, revancha,
   ofertas de los bots a las personas y tratos abiertos a todos. */
const UPT={},BOOTT=Date.now(),SEATM=LS.get('colonos-asientos',{})||{};
const padUp=pid=>PADS.some(p=>p.peer===pid);
function awayP(pid,ms){if(padUp(pid)){UPT[pid]=Date.now();return false;}return Date.now()-(UPT[pid]||BOOTT)>ms;}
/* el primero que se sienta se queda el sitio; otro móvil solo puede ocuparlo si aquel lleva 12 s fuera */
function seatFor(pid,s){if(typeof s!=='number'||!(s>=0&&s<8))return s===-2?-2:-1;const o=SEATM[s];if(o===pid)return s;if(o&&!awayP(o,12000))return -1;Object.keys(SEATM).forEach(k=>{if(SEATM[k]===pid)delete SEATM[k];});SEATM[s]=pid;LS.set('colonos-asientos',SEATM);return s;}
function seatClean(){let c=false;Object.keys(SEATM).forEach(k=>{const p=PADS.find(q=>q.peer===SEATM[k]);if(p&&p.presence.seat!==+k){delete SEATM[k];c=true;}});if(c)LS.set('colonos-asientos',SEATM);}
const seatsTaken=()=>PADS.map(p=>p.presence.seat).filter(s=>typeof s==='number'&&s>=0);
function setHost(pid){UI.host=pid;LS.set('colonos-anfitrion',pid);}
function hostPid(){if(UI.host===undefined)UI.host=LS.get('colonos-anfitrion',null);if(UI.host&&!awayP(UI.host,45000))return UI.host;const p=PADS.find(q=>q.presence.seat>=0);if(!p)return null;setHost(p.peer);return UI.host;}
const hostSeat=()=>{const p=PADS.find(q=>q.peer===hostPid());return p&&p.presence.seat>=0?p.presence.seat:-1;};
/* ---- pausa ---- */
function pausa(on){if(!G||G.phase==='over'||!!G.paused===!!on)return;if(on){G.paused=Date.now();toast('⏸️ Partida en pausa');voz('pausa',null,2);}else{const d=Date.now()-G.paused;if(G.tT0)G.tT0+=d;if(UI.tEnd)UI.tEnd+=d;if(G.ro&&G.ro.doneAt)G.ro.doneAt+=d;G.paused=0;toast('▶ Seguimos');voz('sigue',null,2);}renderAll();}
/* ---- relevo ---- */
function subOn(i){const p=G&&G.players[i];if(!p||p.ai||G.phase==='over')return;p.ai=2;p.sub=1;UI.pauseFor=null;pauseDraw();log(`🤖 Un bot juega por ${p.name} hasta que vuelva`);toast(`🤖 Un bot juega por ${p.name} hasta que vuelva`);if(i===G.current){UI.mode=null;UI.modal=null;}renderAll();}
function subOff(i){const p=G&&G.players[i];if(!p||!p.sub)return;p.ai=0;delete p.sub;if(AIT&&aiActor()<0){clearTimeout(AIT);AIT=null;}log(`🙋 ${p.name} vuelve a jugar`);toast(`🙋 ${p.name} vuelve a jugar`);renderAll();}
/* ---- modos de un toque ---- */
const MODOS=[
  ['clas','🏝️','Clásica','Las reglas de siempre',{target:10,map:'classic',xp:'normal',events:false,heroes:false,dragon:false,missions:false}],
  ['epica','🐉','Épica','Dragón, eventos, personajes y misiones',{target:10,map:'classic',xp:'normal',events:true,heroes:true,dragon:true,missions:true}],
  ['rap','⚡','Rápida','8 puntos, media hora',{target:10,map:'classic',xp:'normal',events:false,heroes:false,dragon:false,missions:false,quick:true}],
  ['gran','🗺️','Gran isla','Mapa nuevo y 13 puntos',{target:10,map:'auto',xp:'normal',events:true,heroes:true,dragon:false,missions:true,long:true}],
  ['pir','🏴‍☠️','Piratas','Barcos, islas ocultas y tesoros',{target:10,map:'explore',xp:'pirates',events:false,heroes:false,dragon:false,missions:true}],
  ['volc','🌋','Volcán','Oro… y lava',{target:10,map:'classic',xp:'volcano',events:true,heroes:false,dragon:false,missions:true}],
  ['esp','🚀','Espacio','Naves y meteoritos',{target:10,map:'classic',xp:'space',events:false,heroes:true,dragon:false,missions:true}],
  ['nav','🎄','Navidad','Isla nevada con regalos',{target:10,map:'classic',xp:'xmas',events:false,heroes:false,dragon:false,missions:true}]];
const MODOK=['target','map','xp','events','heroes','dragon','missions'];
function modoNow(){const o=UI.menu.opts,q=MODOS.find(m=>MODOK.every(k=>(k==='missions'?o[k]!==false:o[k]===undefined?false:o[k])===m[4][k]||String(o[k])===String(m[4][k]))&&!!o.quick===!!m[4].quick&&!!o.long===!!m[4].long&&!o.teams);return q?q[0]:null;}
function setModo(k){const m=MODOS.find(q=>q[0]===k);if(!m)return false;UI.menu.opts=Object.assign({},UI.menu.opts,{quick:false,long:false,teams:false},m[4]);return true;}
function modoSum(){const o=UI.menu.opts;return [`${wantTarget()} puntos`,MAPN[o.xp==='pirates'?'explore':o.map||'classic'],o.xp&&o.xp!=='normal'?XPS[o.xp].e+' '+XPS[o.xp].n:'',[o.events&&'📜',o.heroes&&'🧙',o.dragon&&'🐉',o.missions!==false&&'🎯'].filter(Boolean).join('')].filter(Boolean).join(' · ');}
function modosHTML(){const n=modoNow();return `<div class="modos">${MODOS.map(m=>`<button data-act="modo" data-v="${m[0]}" class="${m[0]===n?'on':''}"><i>${m[1]}</i><b>${m[2]}</b><small>${m[3]}</small></button>`).join('')}</div>`;}
const RITMOS=['normal','rápido','muy rápido'];
const ritmoK=()=>[1,.5,.2][(G&&G.opts&&+G.opts.ritmo)||0]||1;
function revancha(){const m=UI.menu;m.n=G.players.length;G.players.forEach((p,i)=>{if(!p.ai||p.sub)m.names[i]=p.name;m.ai[i]=p.sub?0:p.ai;});const o=Object.assign({},G.opts);m.opts=Object.assign({},m.opts,{ritmo:o.ritmo||0});newGame(m.names.slice(0,m.n));rollOff();renderAll();NAR.lr=NAR.la=null;NAR.rob={};NAR.dados=[];voz('revancha','Segunda parte.',3);}
function alMenu(){if(G&&G.phase!=='over')save();G=null;UI.modal='menu';UI.pauseFor=null;pauseDraw();try{document.body.classList.remove('tvfull');}catch(e){}renderModal();if(ROOM&&ROOM.lobbyAll)ROOM.lobbyAll();}
/* ---- órdenes del móvil ---- */
const seenMesa=new Set();
const HOSTC=['n','ai','modo','start','continue','pausa','sub','ritmo','again','menu'];
function lobbyRefresh(){if(!G&&(UI.modal==='menu'||!UI.modal))renderModal();if(ROOM&&ROOM.lobbyAll)ROOM.lobbyAll();}
function mesaCmd(pid,seat,d){if(!d||typeof d!=='object')return;const m=UI.menu;
  if(d.k==='rest'){if(G&&seat>=0)G.players[seat].sub?subOff(seat):subOn(seat);return;}
  if(pid!==hostPid())return;
  if(d.k==='crown'){const o=PADS.find(p=>p.presence.seat===+d.i);if(o&&o.peer!==pid){setHost(o.peer);const n=G?G.players[+d.i].name:m.names[+d.i];toast(`👑 Ahora manda ${n}`);G?pushState(true):lobbyRefresh();}return;}
  if(!HOSTC.includes(d.k))return;const lob=!G;if(['n','ai','modo','start','continue'].includes(d.k)!==lob)return;if(lob)try{if(document.getElementById('nm0'))readNames();}catch(e){}
  if(d.k==='n'){const n=m.n+(+d.d>0?1:-1);if(MAXP.includes(n)){m.n=n;lobbyRefresh();}}
  else if(d.k==='ai'){const i=+d.i;if(i>=0&&i<m.n&&!seatsTaken().includes(i)){m.ai[i]=((m.ai[i]||0)+1)%4;lobbyRefresh();}}
  else if(d.k==='modo'){if(setModo(String(d.v)))lobbyRefresh();}
  else if(d.k==='start')act('start',{});
  else if(d.k==='continue')act('continue',{});
  else if(d.k==='pausa')pausa(!G.paused);
  else if(d.k==='sub'){const i=+d.i;if(G.players[i])G.players[i].sub?subOff(i):subOn(i);}
  else if(d.k==='ritmo'){G.opts.ritmo=((+G.opts.ritmo||0)+1)%3;toast('🤖 Ritmo de los bots: '+RITMOS[G.opts.ritmo]);renderAll();}
  else if(d.k==='again'){if(G.phase==='over')revancha();}
  else if(d.k==='menu')alMenu();}
function mesaPeers(){PADS.forEach(p=>{const c=p.presence.mz;if(c&&c.u){const k=p.peer+':'+c.u;if(!seenMesa.has(k)){seenMesa.add(k);try{mesaCmd(p.peer,p.presence.seat,c);}catch(e){softFail(e,'mesa');}}}});}
/* lo que la tele le cuenta a cada móvil sobre la mesa */
function mesaSnap(pid,seat){const o={you:seat,taken:seatsTaken(),crown:hostSeat(),paused:!!(G&&G.paused)};if(G){o.sub=seat>=0&&!!(G.players[seat]||{}).sub;o.aiP=G.players.map(p=>p.ai?1:0);if(pid===hostPid())o.host={ritmo:RITMOS[+G.opts.ritmo||0],lost:UI.pauseFor!=null?UI.pauseFor:-1,subs:G.players.map((p,i)=>[i,p.sub?1:0]).filter(([i,s])=>i!==seat&&(s||!G.players[i].ai)),pass:o.taken.filter(i=>i!==seat)};}
  else if(pid===hostPid())o.host={modos:MODOS.map(m=>m.slice(0,4)),modo:modoNow(),sum:modoSum(),sv:loadSave()!==null};return o;}
/* ---- móvil ---- */
function mesaSend(d){if(!ROOM)return;d.u=Date.now()+Math.random();ROOM.presence({mz:d}).catch(()=>{});try{navigator.vibrate&&navigator.vibrate(15);}catch(e){}}
function seatCheck(d){if(!d||PAD.seat<0||d.you===undefined)return;if(d.you===PAD.seat)return;if((d.taken||[]).includes(PAD.seat)&&Date.now()-(PAD.seatT||0)>1500){PAD.seat=-1;PAD.dsc=null;try{sessionStorage.removeItem('colonos-seat');}catch(e){}ROOM.presence({seat:-1}).catch(()=>{});padNote('Ese sitio ya lo tiene otro móvil: elige otro');}}
function padNote(t){let b=document.getElementById('palert');if(!b){try{padAlert('turn');}catch(e){}b=document.getElementById('palert');}if(!b)return;b.textContent=t;b.style.opacity='1';clearTimeout(b._t);b._t=setTimeout(()=>{b.style.opacity='0';},3000);}
const mb=(k,l,c,x)=>`<button class="btn ${c||''}" data-act="mesa" data-k="${k}"${x||''}>${l}</button>`;
function hostLobby(L){const H=L.host;if(!H)return '';return `<div class="pbox phst"><b>👑 Diriges la partida</b><div class="pstep">${mb('n','−','',' data-d="-1"')}<b>${L.names.length} jugadores</b>${mb('n','+','',' data-d="1"')}</div>${mb('start','▶ Empezar la partida','pri big')}${H.sv?mb('continue','↩ Continuar la guardada','big'):''}<p class="ptip">${esc(H.sum)}</p><div class="pmodos">${H.modos.map(m=>`<button class="${m[0]===H.modo?'on':''}" data-act="mesa" data-k="modo" data-v="${m[0]}"><b>${m[1]} ${m[2]}</b><small>${m[3]}</small></button>`).join('')}</div><p class="ptip">Bots (toca para cambiar):</p>${L.names.map((n,i)=>L.taken.includes(i)?'':mb('ai',`${L.ai[i]?'🤖':'👤'} ${esc(n)}: ${['persona','fácil','medio','difícil'][L.ai[i]||0]}`,'sm',` data-i="${i}"`)).join('')}</div>`;}
function hostGame(S){const H=S.host;if(!H)return '';const over=S.phase==='over',op=PAD.hOpen||over||H.lost>=0;return `<details class="pbox phst"${op?' open':''}><summary data-act="mesaop">👑 Dirigir la partida</summary>${over?mb('again','🔁 Revancha','pri big')+mb('menu','☰ Volver al menú','big'):`${H.lost>=0?`<p>📴 El móvil de <b>${esc(S.names[H.lost])}</b> no responde.</p>${mb('sub','🤖 Que siga un bot por ahora','pri big',` data-i="${H.lost}"`)}`:''}<div class="pgrid">${mb('pausa',S.paused?'▶ Seguir':'⏸️ Pausa','big')}${mb('ritmo','🤖 Ritmo: '+H.ritmo,'big')}</div>${H.subs.map(([i,s])=>mb('sub',s?`🙋 Devolver el sitio a ${esc(S.names[i])}`:`🤖 Bot por ${esc(S.names[i])}`,'sm',` data-i="${i}"`)).join('')}${H.pass.map(i=>mb('crown',`👑 Pasar el mando a ${esc(S.names[i])}`,'sm',` data-i="${i}"`)).join('')}${PAD.sure?mb('menu','¿Seguro? Toca otra vez para salir al menú','sm'):'<button class="btn sm" data-act="mesasure">☰ Salir al menú (se guarda)</button>'}`}</details>`;}
/* ---- los bots también ofrecen tratos a las personas ---- */
function aiAsk(pi){if(window.__fast||UI.ask||!G||G.phase!=='main'||Math.random()>.75)return false;const p=G.players[pi];if(p.ai<2)return false;const T=UI.aiT||{};if(T.ask)return false;G.askCd=G.askCd||{};
  const cs=p.ai===3?ipPlans(pi).slice(0,2).map(q=>q.k==='settlement'&&q.n?CST(landEdge(G.edges[q.first])?'road':'ship'):q.cost):[CST(aiTarget(pi),pi)];
  for(const c of cs){const nd=needFor(p,c),m=sumRes(nd);if(!m||m>2)continue;const get=RES.filter(r=>nd[r]>0)[0],sp=RES.filter(r=>r!==get&&p.res[r]-(c[r]||0)>0).sort((a,b)=>(p.res[b]-(c[b]||0))-(p.res[a]-(c[a]||0)));if(!sp.length)continue;const k=p.res[sp[0]]-(c[sp[0]]||0)>=3&&Math.random()<.5?2:1;
    const js=G.players.map((_,j)=>j).filter(j=>j!==pi&&!isAI(j)&&(padHas(j)||G.players.some(q=>q.ai))&&!(G.askCd[j]>(G.round||0))&&pubVP(j)<(G.target||10)-2&&ipGuess(j,get)>=.8).sort((a,b)=>ipGuess(b,get)-ipGuess(a,get));if(!js.length)continue;
    T.ask=1;const j=js[0],g=RES.map(r=>r===sp[0]?k:0),t=RES.map(r=>r===get?1:0),o={id:'b'+(G.turnN||0)+'-'+pi+'-'+Date.now(),from:pi,to:j,give:g,get:t,bot:1};if(!offerOK(o))return false;UI.offers.push(o);UI.ask={id:o.id,to:j,until:Date.now()+15000};const s=a=>RES.map((r,i)=>RI[r].e.repeat(a[i])).join('');toast(`🤝 ${p.name} te ofrece un trato, ${G.players[j].name}: ${s(g)} ➜ ${s(t)}`);if(!padHas(j)){UI.modal='poffer';UI.pof=o.id;}renderAll();return true;}
  return false;}
/* ¿sigue esperando respuesta? */
function askWait(){const A=UI.ask;if(!A)return false;if(UI.offers.some(o=>o.id===A.id)&&Date.now()<A.until&&G.phase==='main')return true;if(UI.offers.some(o=>o.id===A.id)){UI.offers=UI.offers.filter(o=>o.id!==A.id);G.askCd[A.to]=(G.round||0)+2;}if(UI.modal==='poffer'&&UI.pof===A.id)UI.modal=null;UI.ask=null;renderAll();return false;}
/* ---- trato abierto a todos: gana el primero que acepta; los bots esperan 7 s por si lo quiere una persona ---- */
function offerAll(o){const s=a=>RES.map((r,i)=>RI[r].e.repeat(a[i])).join(''),p=G.players[o.from];const grp=o.id;let hum=0;const L=G.players.map((_,j)=>j).filter(j=>j!==o.from);L.forEach(j=>{const q=Object.assign({},o,{id:grp+'/'+j,to:j,grp,give:o.give.slice(),get:o.get.slice()});if(!offerOK(q))return;if(!isAI(j)){hum++;UI.offers.push(q);}});
  toast(`📣 ${p.name} ofrece a todos: ${s(o.give)} ➜ ${s(o.get)}`);const gid=G.id,tn=G.turnN,bots=()=>{if(!G||G.turnN!==tn||UI.grpOK===grp)return;const c=L.filter(j=>isAI(j)).map(j=>({j,q:Object.assign({},o,{id:grp+'/'+j,to:j})})).filter(x=>offerOK(x.q)&&aiAccepts(x.j,x.q.g,x.q.t)).sort((a,b)=>totalVP(a.j)-totalVP(b.j))[0];if(c&&doOffer(c.q)){UI.offers=UI.offers.filter(x=>x.grp!==grp);UI.grpOK=grp;}else if(!hum)toast('🤖 A nadie le interesa el trato');renderAll();};
  if(L.some(j=>isAI(j)))setTimeout(bots,hum?7000:900);renderAll();}
/* ---- cinta con quién juega (solo personas) ---- */
function cinta(){if(!G||PAD.on||window.__fast||isAI(G.current)||UI.modal)return;let e=document.getElementById('tcur');if(e)e.remove();const p=cur();e=document.createElement('div');e.id='tcur';e.style.setProperty('--pc',p.color);e.innerHTML=`<small>Turno de</small><b>${esc(p.name)}</b>`;document.body.appendChild(e);setTimeout(()=>e.remove(),2100);}
