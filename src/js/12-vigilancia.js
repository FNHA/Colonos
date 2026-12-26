/* diagnóstico: registro de incidencias del 3D (se ve con ?diag) */
const DIAG=(()=>{try{return JSON.parse(localStorage.getItem('colonos-diag')||'[]');}catch(e){return [];}})();
function dlog(m){const d=new Date();DIAG.push(d.toTimeString().slice(0,8)+' '+String(m).slice(0,140));while(DIAG.length>40)DIAG.shift();try{localStorage.setItem('colonos-diag',JSON.stringify(DIAG));}catch(e){}}
if(/[?&]diag/.test(location.search))setInterval(()=>{let b=document.getElementById('diagb');if(!b){b=document.createElement('pre');b.id='diagb';b.style.cssText='position:fixed;left:6px;bottom:6px;z-index:99999;max-width:46vw;max-height:60vh;overflow:hidden;margin:0;padding:8px 10px;background:rgba(0,0,0,.82);color:#9f9;font:12px/1.35 monospace;border-radius:8px;pointer-events:none;white-space:pre-wrap';document.body.appendChild(b);}
  let gl='';try{const c=R3.ren&&R3.ren.getContext();gl=c&&c.isContextLost()?' CTX-PERDIDO':'';}catch(e){}
  b.textContent='v'+(document.querySelector('script[src*="three.min.js"]')||{src:'?'}).src.split('v=')[1]+' 3D:'+(R3.on?'sí':'no')+' q:'+R3.q+' dps:'+(R3.dps||1).toFixed(2)+' fps:'+(R3.ema?Math.round(1/R3.ema):'?')+' pr:'+(R3.ren?R3.ren.getPixelRatio():'?')+gl+'\n'+DIAG.slice(-14).join('\n');},700);
function guard3D(fn){try{fn();ERR3D=Math.max(0,ERR3D-.02);}catch(e){ERR3D++;console.error(e);dlog('ERROR 3D: '+(e&&e.message)+' @'+String(e&&e.stack||'').split('\n')[1]);if(ERR3D>4){dlog('3D apagado por errores');setMode3D(false);toast('El 3D dio problemas: seguimos en 2D');ERR3D=0;}}}
let WD={sig:'',t:0};
function watchdog(){
  if(!G||G.phase==='over'||UI.replay)return;
  if(UI.rolling&&R3.diceDone&&Date.now()-(R3.rollAt||0)>4000){const f=R3.diceDone;R3.diceDone=null;f();}
  if(VOX.devAt&&SAYQ&&Date.now()-VOX.devAt>20000){try{speechSynthesis.cancel();}catch(e){}SAYQ=0;duck(false);}
  const a=aiActor();if(a<0||UI.modal==='heroes'){WD.sig='';return;}
  const sig=G.current+'|'+G.phase+'|'+G.turnN+'|'+G.log.length+'|'+cardCount(G.players[a]);
  if(sig!==WD.sig){WD.sig=sig;WD.t=Date.now();return;}
  const idle=Date.now()-WD.t;
  if(idle>9000&&!AIT){try{aiStep();}catch(e){}}
  if(idle>18000){
    WD.t=Date.now();try{
      if(G.phase==='main'){UI.mode=null;endTurn();}
      else if(G.phase==='roll'){UI.rolling=false;doRoll();}
      else if(G.phase==='robber'){clickHex(G.hexes.find(h=>robOK(h.id)).id);}
      else if(G.phase==='steal'){steal(G.victims[0]);renderAll();}
      else if(G.phase==='discard'){applyDiscard(aiDiscard(G.discardQueue[0]));}
      else if(G.phase==='roadbuilding'){G.phase=G.returnPhase||'main';G.returnPhase=null;renderAll();}
    }catch(e){softFail(e,'watchdog');}
  }
}
setInterval(()=>{try{watchdog();}catch(e){}},2000);

function act(a,d){try{act0(a,d);}catch(e){softFail(e,'act:'+a);try{renderAll();}catch(x){}}}
function loop(now){requestAnimationFrame(loop);const _f0=performance.now();guard3D(()=>loop0(now));const ft=performance.now()-_f0;R3.fms=(R3.fms||0)*.95+ft*.05;if(ft>150)dlog('imagen lenta '+Math.round(ft)+'ms');}


/* ---- desbloqueo de audio (iPhone en silencio, Android, iframes) ---- */
const SILENT_WAV='data:audio/wav;base64,UklGRsQPAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YaAPAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA';
function unlockAudio(){
  try{if(navigator.audioSession&&navigator.audioSession.type!=='playback')navigator.audioSession.type='playback';}catch(e){}
  try{if(!window.__sil){const a=document.createElement('audio');a.setAttribute('playsinline','');a.setAttribute('webkit-playsinline','');a.loop=true;a.preload='auto';a.src=SILENT_WAV;document.body.appendChild(a);window.__sil=a;}if(window.__sil.paused)window.__sil.play().catch(()=>{});}catch(e){}
  const C=audio();if(C&&C.state!=='running')try{C.resume().catch(()=>{});}catch(e){}
  try{if(window.speechSynthesis&&!window.__su){window.__su=1;const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u);}}catch(e){}
  voxInit();setTimeout(audioBanner,600);
}
function audioOK(){return !!(SND.ctx&&SND.ctx.state==='running');}
function audioBanner(){
  let el=document.getElementById('sndb');
  const need=UI.snd&&G&&!audioOK();
  if(!need){if(el)el.remove();return;}
  if(!el){el=document.createElement('div');el.id='sndb';el.innerHTML='🔇 Toca aquí para activar el sonido';el.addEventListener('pointerdown',()=>{unlockAudio();});document.body.appendChild(el);}
}
function audioDiag(){
  const C=SND.ctx,st=!C?'sin iniciar':C.state==='running'?'activo ✓':C.state==='suspended'?'en pausa (toca la pantalla)':C.state;
  const nv=(()=>{try{return speechSynthesis.getVoices().filter(v=>/^es/i.test(v.lang)).length;}catch(e){return 0;}})();
  return `Audio: ${st} · Música: ${SMP.ok?'orquesta ✓':SMP.loading?'cargando…':'básica'} · Voz: ${VOX.api&&VOX.voice!=='device'&&Date.now()>VOX.fail?'Claude ✓':window.speechSynthesis?'del móvil ('+nv+' en español)':'no disponible'}`;
}
setInterval(()=>{try{audioBanner();}catch(e){}},3000);


/* ---- locutor grabado ---- */
const NAR={raw:null,buf:{},q:[],busy:false,rev:null,src:null};
function narRaw(){if(NAR.raw)return NAR.raw;const tx=assetGet('nar');if(!tx)return {};try{NAR.raw=JSON.parse(tx);}catch(e){NAR.raw={};}return NAR.raw;}
const normT=s=>cleanSay(s).toLowerCase().replace(/[¡!¿?.,:;«»"]/g,'').replace(/\s+/g,' ').trim();
function narRev(){if(NAR.rev)return NAR.rev;NAR.rev={};try{const L=JSON.parse(document.getElementById('narl').textContent);Object.keys(L).forEach(k=>{NAR.rev[normT(L[k])]=k;});}catch(e){}return NAR.rev;}
function narBuf(k){return new Promise(res=>{if(NAR.buf[k])return res(NAR.buf[k]);const r=narRaw()[k];if(!r||!SND.ctx)return res(null);
  binOf(r).then(ab=>{SND.ctx.decodeAudioData(ab,b=>{NAR.buf[k]=b;res(b);},()=>res(null));}).catch(()=>res(null));});}
function narPlay(keys,force){
  if(!UI.snd||!UI.voz||window.__fast||!keys||!keys.length)return false;
  const raw=narRaw();if(!keys.every(k=>raw[k]))return false;if(!audio())return false;
  if(force){NAR.q=[];if(NAR.src)try{NAR.src.stop();}catch(e){}}
  while(NAR.q.length>=2)NAR.q.shift();
  NAR.q.push(keys);if(!NAR.busy)narNext();return true;
}
function narStop(){try{NAR.q=[];if(NAR.src){try{NAR.src.stop();}catch(e){}NAR.src=null;}}catch(e){}try{window.speechSynthesis&&speechSynthesis.cancel();}catch(e){}}
async function narNext(){
  const keys=NAR.q.shift();if(!keys||!(UI.snd&&UI.voz)){NAR.q=[];NAR.busy=false;duck(false);return;}
  NAR.busy=true;duck(true);
  for(const k of keys){if(!(UI.snd&&UI.voz))break;const b=await narBuf(k);if(!b)continue;
    await new Promise(res=>{let done=false;const fin=()=>{if(!done){done=true;res();}};try{const C=SND.ctx,s=C.createBufferSource();s.buffer=b;const g=C.createGain();g.gain.value=1;s.connect(g);g.connect(SND.narG||SND.master);NAR.src=s;s.onended=fin;s.start();}catch(e){fin();}setTimeout(fin,(b.duration+.6)*1000);});}
  narNext();
}
const PIX=n=>G?G.players.findIndex(p=>p.name===n):-1;
function narKeys(m){
  let x,i;
  if((x=/^🎲 (.+) saca (\d+)$/.exec(m)))return [+x[2]===7?PICK(['seven1','seven2']):PICK(['dice_','diceb_'])+x[2]];
  if((x=/^Turno de (.+)$/.exec(m))&&(i=PIX(x[1]))>=0)return [PICK(['turn_','turnb_'])+i];
  if((x=/^🏠 (.+) construye un poblado$/.exec(m))&&(i=PIX(x[1]))>=0){epicMoment(9000);return ['settle_'+i];}
  if((x=/^🏙️ (.+) mejora/.exec(m))&&(i=PIX(x[1]))>=0){epicMoment();return ['city_'+i];}
  if(/construye una carretera|carretera gratis/.test(m))return Math.random()<.2?[PICK(['road1','road2'])]:null;
  if((x=/^⛵ (.+) construye un barco$/.exec(m))&&(i=PIX(x[1]))>=0)return ['ship_'+i];
  if((x=/^🥷 (.+) roba /.exec(m))&&(i=PIX(x[1]))>=0)return ['steal_'+i];
  if((x=/^🛣️ (.+) tiene el camino más largo/.exec(m))&&(i=PIX(x[1]))>=0){epicMoment();return ['long_'+i];}
  if((x=/^⚔️ (.+) tiene el ejército más grande/.exec(m))&&(i=PIX(x[1]))>=0){epicMoment();return ['army_'+i];}
  if((x=/^🏆 (.+) gana/.exec(m))&&(i=PIX(x[1]))>=0)return ['win_'+i];
  if((x=/^✨ (.+) juega (.+)$/.exec(m))&&(i=PIX(x[1]))>=0)return [(DEVN.knight&&x[2]===DEVN.knight.n?'knight_':'dev_')+i];
  if(/^📜 Evento: /.test(m)&&G&&G.ev){epicMoment();return ['ev_'+G.ev];}
  if(/^🐉/.test(m)){epicMoment(20000);return [/despierta/.test(m)?'dragon_wake':/resiste/.test(m)?'dragon_win':'dragon_lose'];}
  if((x=/^🧭 (.+) descubre/.exec(m))&&(i=PIX(x[1]))>=0)return ['disc_'+i];
  if(/^🌊 .+ explora el mar/.test(m))return ['sea'];
  if(/^🤝|^🔨|^📱🤝/.test(m))return ['trade'];
  const w=Object.keys(WX).find(k=>m.endsWith(WX[k].say));if(w)return ['wx_'+w];
  return null;
}


