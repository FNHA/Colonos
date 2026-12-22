(function(){
'use strict';
const S=window.Sound,sess=(k,v)=>{try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v);}catch(e){return null;}};
const m=/^#j=([a-z0-9]+\.[A-Za-z0-9_-]+)$/.exec(location.hash)||(sess('fichazo-j')&&location.hash===''&&!window.__ARTIFACT?[0,sess('fichazo-j')]:null);
let pad=null,net=null;
if(m&&!window.__ARTIFACT){
  /* ---------- móvil ---------- */
  sess('fichazo-j',m[1]);if(location.hash==='')history.replaceState(null,'','#j='+m[1]);
  document.body.classList.add('isphone');
  const d=document.createElement('div');d.id='phone';document.body.appendChild(d);
  const wait=document.createElement('div');wait.className='wait';wait.textContent='Conectando con la tele…';document.body.appendChild(wait);
  if(!window.crypto||!crypto.subtle){wait.textContent='Este navegador no permite la conexión cifrada. Abre el enlace en Chrome o Safari actualizados.';return;}
  net=window.Net.phone(m[1],v=>{if(!pad)pad=window.Pad.create(d,c=>net.send(c),false);wait.style.display='none';pad.update(v);},s=>{if(s==='nocrypto')wait.textContent='La dirección de la sala no es válida. Vuelve a escanear el QR.';});
  setInterval(()=>{const q=net.quiet()>10000;wait.style.display=q||!pad?'':'none';if(q)wait.textContent='Buscando la tele… Comprueba que sigue abierta y que tienes internet.';wait.classList.toggle('thin',!!pad);},1000);
  let wake=null;const lock=()=>{if(navigator.wakeLock&&!document.hidden)navigator.wakeLock.request('screen').then(w=>wake=w).catch(()=>{});};document.addEventListener('pointerdown',()=>{if(!wake||wake.released)lock();});
  window.__test={pad:()=>pad,net:()=>net};
}else{
  window.TV.init();
  if(sess('fichazo-auto')==='1'){sess('fichazo-auto','0');if(window.TV.hasSave()){window.TV.resume();window.TV.toast('Juego actualizado: la partida sigue');}}
}
addEventListener('hashchange',()=>{if(/^#j=/.test(location.hash))location.reload();});
/* ---------- capa de diagnóstico: ?diag ---------- */
if(/[?&]diag/.test(location.search)){
  const d=document.createElement('div');d.id='diag';document.body.appendChild(d);let n=0,t=performance.now(),worst=0,last=t;
  const f=now=>{n++;worst=Math.max(worst,now-last);last=now;if(now-t>1000){d.textContent=Math.round(n*1000/(now-t))+' fps · peor fotograma '+Math.round(worst)+' ms · '+innerWidth+'×'+innerHeight+' @'+devicePixelRatio+' · v'+(window.__BUILD||'?');n=0;t=now;worst=0;}requestAnimationFrame(f);};requestAnimationFrame(f);
}
/* ---------- actualización automática ---------- */
const B=window.__BUILD;
if(B&&!window.__ARTIFACT&&/^https?:/.test(location.protocol)){
  let want=null;
  const go=()=>{if(!want)return;
    const calm=pad?!pad.myTurn()&&!pad.busy():net?true:window.TV.calm();
    if(!calm)return;
    if(!pad&&!net&&window.TV.active()){window.TV.save();sess('fichazo-auto','1');}
    const q=new URLSearchParams(location.search);q.set('v',want);want=null;location.replace(location.pathname+'?'+q.toString()+location.hash);};
  const check=()=>fetch('version.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{if(j&&j.v&&j.v!==B&&new URLSearchParams(location.search).get('v')!==j.v)want=j.v;}).catch(()=>{});
  setTimeout(check,15000);setInterval(check,60000);setInterval(go,3000);
}
})();
