/* pantalla siempre encendida mientras se juega (tele y móviles) */
let WAKE=null;function keepAwake(){try{if(!('wakeLock' in navigator)||document.visibilityState!=='visible'||(WAKE&&!WAKE.released))return;navigator.wakeLock.request('screen').then(l=>{WAKE=l;}).catch(()=>{});}catch(e){}}
addEventListener('pointerdown',keepAwake,{passive:true});document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')keepAwake();});
window.__R3=R3;window.__NET=NET;window.__JOIN=joinURL;window.__PADST=()=>({seat:PAD.seat,state:!!PAD.state,lobby:!!PAD.lobby});window.__PADS=()=>PADS.map(p=>p.presence);window.__PRIV={handURL,pkey};window.__NAR=()=>({busy:NAR.busy,q:NAR.q.length,buf:Object.keys(NAR.buf).length,voice:VOX.voice});window.__AUD=()=>({snd:UI.snd,mus:UI.mus,voz:UI.voz,ctx:SND.ctx&&SND.ctx.state,gm:SND.mus&&+SND.mus.gain.value.toFixed(3),gs:SND.sfx&&+SND.sfx.gain.value.toFixed(3),gn:SND.narG&&+SND.narG.gain.value.toFixed(3),nq:NAR.q.length,nsrc:!!NAR.src});window.__SND=()=>({amb:SND.ambOK||0,st:SND.ctx&&SND.ctx.state,t:SND.ctx&&SND.ctx.currentTime,mus:MUS.deck&&MUS.deck.k,fam:MUS.deck&&MUS.deck.fam,n:MUS.deck&&MUS.deck.n,lvl:MUS.lvl,bad:MUS.bad,err:MUS.err||0,want:MUS.want,buf:Object.keys(MUS.buf),toq:Object.keys(TOQ.b).length,voz:!!NAR.ab,vox:!!VOX.api});window.__MUS=MUS;window.__NARR=NAR;window.__SNDG=SND;window.__narra=narra;window.__toque=toque;window.__T={ev:()=>{drawEvent();renderAll();},dr:()=>{dragonAttack();renderAll();}};window.__RA=()=>renderAll();window.__G=()=>G;window.__XPS=XPS;window.__R3=R3;window.__VP=i=>totalVP(i);window.__UI=UI;window.__PAD=PAD;window.__ROOM=()=>ROOM;window.__AI=()=>aiSchedule();
renderModal();
initRoom();
/* ganchos de la tanda de ideas */
log=(f=>m=>{f(m);try{epicHook(m);}catch(e){}})(log);
steal=(f=>vi=>{const p=cur(),v=G.players[vi];if(G&&G.weather==='fog'){const a=Object.assign({},p.res),b=Object.assign({},v.res);f(vi);Object.assign(p.res,a);Object.assign(v.res,b);log('🌫️ La niebla impide robar');toast('🌫️ La niebla impide robar');return;}const b0=RES.reduce((a,r)=>a+p.res[r],0);f(vi);if(RES.reduce((a,r)=>a+p.res[r],0)>b0){try{rivalNote(p.name,v.name);}catch(e){}if(p.persona)personaSay(G.current);}})(steal);
checkWin=(f=>()=>{try{misCheck();}catch(e){}if(G&&G.teams&&G.phase!=='over'){const i=G.current,j=(i+2)%4,t=totalVP(i)+totalVP(j);if(t>=Math.round((G.target||10)*1.5)){G.phase='over';G.winner=i;log(`🏆 El equipo de ${cur().name} y ${G.players[j].name} gana con ${t} puntos`);sfx('win');}}else f();if(G&&G.phase==='over')try{histAdd();}catch(e){}})(checkWin);
setupRules=(f=>()=>{f();const o=G.opts||{};G.target=wantTarget();if(o.quick){if(!o.timer)G.opts.timer=90;G.players.forEach(p=>{['wood','brick','sheep','wheat'].forEach(r=>p.res[r]=(p.res[r]||0)+1);});}
  if(o.missions!==false)misAssign();G.teams=o.teams&&G.players.length===4?1:0;
  let k=0;const per=shuffle(PERSONAS.map((x,i)=>i+1));G.players.forEach(p=>{if(p.ai&&/^Bot \d/.test(p.name)){p.persona=per[k++%per.length];p.name=PERSONAS[p.persona-1].n;}});
  try{const th={sea:(XPS[o.xp]||{}).sea};if(R3.sc)R3.sc.traverse(m=>{if(m.isMesh&&m.geometry&&m.geometry.parameters&&m.geometry.parameters.width===8000)m.material.color.set(th.sea||'#0f3247');});}catch(e){}})(setupRules);
overHTML=(f=>()=>{const h=f();return h.replace('</table>','</table>'+betsHTML()+histHTML());})(overHTML);
renderAll=(f=>()=>{f();try{pauseCheck();}catch(e){}})(renderAll);
const _seenTaunt=new Set();
hostPeers=(f=>ch=>{f(ch);try{if(G){if((G.round||0)<=2)PADS.forEach(p=>{const st=p.presence.seat,b=p.presence.bet;if(st!=null&&st>=0&&b!=null&&b>=0&&b<G.players.length){G.bets=G.bets||{};if(G.bets[st]==null){G.bets[st]=b;toast('🎯 '+G.players[st].name+' ha hecho su apuesta secreta');}}});
  PADS.forEach(p=>{const t=p.presence.taunt;if(t&&t.id){const k=p.peer+':'+t.id;if(!_seenTaunt.has(k)){_seenTaunt.add(k);const q=G.players[p.presence.seat];epicBanner(q?esc(q.name):'👀','«'+esc(TAUNTS[t.i]||'')+'»',q?q.color:'#fff');try{beep(520,.12,'triangle',.08);beep(780,.12,'triangle',.06);}catch(e){}}}});pauseCheck();}}catch(e){}})(hostPeers);
showReact=(f=>(e,pi)=>{f(e,pi);try{beep(880,.07,'sine',.05);}catch(x){}})(showReact);

if(!/^#(j|h)=/.test(location.hash)&&!window.__LITE)init3D();assetPrefetch();
requestAnimationFrame(loop);
setMode3D(R3.ok&&(()=>{try{return localStorage.getItem('colonos-3d')!=='0';}catch(e){return true;}})());
setTimeout(()=>{const l=$('#loading');if(l){l.classList.add('off');setTimeout(()=>l.remove(),700);}},250);
if(/^#h=/.test(location.hash))handView();else if(location.hash==='#mando'||/^#j=/.test(location.hash))enterPad();
/* ideas de los jugadores al acabar: ver 00-ideas.js */
(function(){const rapidas=['Más mapas','Otra expansión','Partidas más cortas','Bots más listos','Reglas más claras'];
  window.IDEAS.movil({juego:'Colonos de la Isla',fin:()=>PAD.on&&PAD.seat>=0&&PAD.state&&PAD.state.phase==='over'?(PAD.board&&PAD.board.id||1):false,envia:t=>padSend({c:'idea',t}),rapidas});
  window.IDEAS.tele({juego:'Colonos de la Isla',fin:()=>!PAD.on&&!UI.replay&&G&&G.phase==='over'&&G.id,salir:'[data-act="again"],[data-act="menu"]',vuelve:b=>`[data-act="${b.dataset.act}"]`,moviles:()=>PADS.filter(p=>p.presence&&p.presence.seat>=0).length,rapidas});})();
/* copia sin conexión: el juego se guarda en este navegador para abrirlo sin internet */
(function(){
  if(!('serviceWorker' in navigator)||!window.__BUILD||window.__LITE||!window.isSecureContext||PAD.on)return;
  const upd=()=>{const el=document.getElementById('offl');if(el)el.innerHTML=offHTML();};
  navigator.serviceWorker.addEventListener('message',e=>{const m=e.data||{};
    if(m.t==='swprog'){UI.off={n:m.n,tot:m.tot};upd();}
    else if(m.t==='swready'){const first=!UI.off||!UI.off.ready;UI.off={ready:true,v:m.v};upd();let seen='';try{seen=localStorage.getItem('colonos-offv')||'';localStorage.setItem('colonos-offv',m.v);}catch(x){}if(first&&!seen)toast('✅ Listo para jugar sin conexión en este ordenador');}
    else if(m.t==='swfail'){UI.off={fail:m.bad};upd();}
    else if(m.t==='swnot'&&!UI.off)UI.off={n:0,tot:1};});
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();UI.instEv=e;upd();});
  window.addEventListener('appinstalled',()=>{UI.instEv=null;upd();toast('✅ Colonos instalado como aplicación');});
  window.addEventListener('online',upd);window.addEventListener('offline',upd);
  window.addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').then(r=>{const ask=()=>{const w=r.active||navigator.serviceWorker.controller;if(w)w.postMessage('status');};ask();navigator.serviceWorker.ready.then(ask);setTimeout(()=>{try{r.update();}catch(x){}},8000);}).catch(()=>{});});
})();
/* actualización automática: si se publica una versión nueva, se recarga sola en un momento tranquilo y sigue la partida */
(function(){
  const B=window.__BUILD;if(!B||!/^https?:/.test(location.protocol))return;
  try{if(sessionStorage.getItem('colonos-autocont')==='1'){sessionStorage.removeItem('colonos-autocont');if(!PAD.on&&loadSave())setTimeout(()=>{try{act('continue',{});toast('✅ Juego actualizado: la partida sigue');}catch(e){}},400);}}catch(e){}
  let want=null,tries=0;
  const calm=()=>{
    if(window.IDEAS.abierta)return false;
    if(PAD.on){const S=PAD.state,O=PAD.of;if(PAD.dsc)return false;if(O&&(O.give.some(x=>x)||O.get.some(x=>x)))return false;if(S&&S.phase!=='over'&&S.cur===PAD.seat&&S.phase!=='order')return false;return true;}
    if(!G)return !(UI.menu&&document.activeElement&&/INPUT|SELECT/.test(document.activeElement.tagName));
    if(G.phase==='over')return true;
    return (G.phase==='roll'||G.phase==='main')&&!UI.modal&&!UI.mode&&!UI.trade&&!UI.rolling&&!(UI.bank&&(UI.bank.give||UI.bank.get));
  };
  const go=()=>{if(!want)return;if(!calm()&&tries++<200){setTimeout(go,3000);return;}
    try{if(G&&!PAD.on){save();sessionStorage.setItem('colonos-autocont','1');}}catch(e){}
    try{toast('🔄 Hay una versión nueva: actualizando…');}catch(e){}
    try{navigator.serviceWorker&&navigator.serviceWorker.getRegistration().then(r=>r&&r.update()).catch(()=>{});}catch(e){}
    const q=new URLSearchParams(location.search);q.set('v',want);setTimeout(()=>location.replace(location.pathname+'?'+q.toString()+location.hash),1200);want=null;};
  const check=()=>fetch('version.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{if(j&&j.v&&j.v!==B&&!want){want=j.v;tries=0;go();}}).catch(()=>{});
  setTimeout(check,20000);setInterval(check,60000);
})();
addEventListener('hashchange',()=>{if(/^#h=/.test(location.hash))handView();else if(location.hash==='#mando'&&!PAD.on)enterPad();});
})();
