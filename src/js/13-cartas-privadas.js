/* ---- cartas privadas en el móvil: QR cifrado + PIN, sin cuentas ---- */
UI.priv=UXP.priv!==false;
const privOn=()=>!!(UI.priv&&G&&!PAD.on);
const b64u=buf=>{const u=new Uint8Array(buf);let s='';for(let i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');};
const ub64=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;};
async function pkey(pin,salt){
  const km=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',salt:new TextEncoder().encode('colonos:'+salt),iterations:120000,hash:'SHA-256'},km,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
const BASE_URL=(window.claude&&window.claude.use)?JOIN_URL.replace(/#.*$/,''):location.origin+location.pathname;
async function handURL(pi){
  const p=G.players[pi],pay=JSON.stringify({n:p.name,c:p.color,r:RES.map(r=>p.res[r]),d:p.dev,nd:p.newDev,vp:p.vpCards||0,t:G.turnN||0,ts:Date.now()});
  const iv=crypto.getRandomValues(new Uint8Array(12)),k=await pkey(G.pins[pi],G.id+':'+pi);
  const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(pay));
  return BASE_URL+'#h='+G.id+'.'+pi+'.'+b64u(iv)+'.'+b64u(ct);
}
function qrOf(text){
  try{const q=qrcode(0,'L');q.addData(text);q.make();const n=q.getModuleCount();let d='';
    for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))d+=`M${c+4},${r+4}h1v1h-1z`;
    return `<svg viewBox="0 0 ${n+8} ${n+8}" shape-rendering="crispEdges" style="width:100%;height:100%"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;}catch(e){return '';}
}
/* teclado con números desordenados y sin destellos: en la tele no se ve qué pulsas */
function pinPadHTML(pi,title){
  const P=UI.pinp||(UI.pinp={pi,v:'',order:shuffle([0,1,2,3,4,5,6,7,8,9])});if(P.pi!==pi){P.pi=pi;P.v='';P.order=shuffle([0,1,2,3,4,5,6,7,8,9]);}
  const p=G.players[pi],dots=[0,1,2,3].map(i=>`<i class="pdot ${i<P.v.length?'on':''}"></i>`).join('');
  return `<div class="panel menu" style="width:520px"><h2><i class="dot" style="--pc:${p.color}"></i> ${esc(p.name)}: ${title}</h2><p>Que solo mire ${esc(p.name)}. Los números cambian de sitio cada vez, así que en la tele no se sabe cuál pulsas.</p><div class="pdots">${dots}</div><div class="pinpad">${P.order.map(n=>`<button class="pk" data-act="pk" data-n="${n}">${n}</button>`).join('')}<button class="pk" data-act="pk" data-n="x">⌫</button></div><div class="row"><button class="btn" data-act="close">Cancelar</button></div></div>`;
}
async function showHandQR(pi){
  UI.hq={pi,url:null};UI.modal='handqr';renderModal();
  try{UI.hq.url=await handURL(pi);}catch(e){UI.hq.err=true;}
  if(UI.modal==='handqr')renderModal();
}
function handqrHTML(){
  const H=UI.hq;if(!H)return '';const p=G.players[H.pi];
  const box=H.url?qrOf(H.url):`<div style="color:#111;padding:90px 20px;text-align:center">${H.err?'No se pudo generar':'Generando…'}</div>`;
  return `<div class="panel" style="width:720px"><h2>📱 Cartas de <i class="dot" style="--pc:${p.color}"></i> ${esc(p.name)}</h2><div style="display:flex;gap:26px;align-items:center;margin-top:12px"><div style="width:270px;height:270px;border-radius:14px;overflow:hidden;flex:none;box-shadow:0 0 0 6px #fff;background:#fff">${box}</div><div><ol style="padding-left:20px;margin:0;line-height:1.6"><li>${esc(p.name)} escanea el código con la cámara de su móvil.</li><li>Mete su PIN (solo la primera vez).</li><li>Ve sus cartas en privado.</li></ol><p style="font-size:13px;opacity:.8">El código va cifrado: sin el PIN no se ve nada. Cuando cambien tus cartas, vuelve a escanearlo (es del turno ${G.turnN||0}).</p></div></div><div class="row">${G.players.map((q,i)=>isAI(i)||!G.pins[i]?'':`<button class="btn ${i===H.pi?'on':''}" data-act="hqr" data-p="${i}"><i class="dot" style="--pc:${q.color}"></i>${esc(q.name)}</button>`).join('')}<button class="btn pri" data-act="close">Cerrar</button></div></div>`;
}
function whohandHTML(){return `<div class="panel menu" style="width:520px"><h2>📱 ¿De quién son las cartas?</h2><div class="row" style="flex-wrap:wrap">${G.players.map((q,i)=>isAI(i)?'':`<button class="btn" data-act="myhand" data-p="${i}"><i class="dot" style="--pc:${q.color}"></i>${esc(q.name)}</button>`).join('')}</div><div class="row"><button class="btn" data-act="close">Cerrar</button></div></div>`;}
function askHand(pi){if(!G.pins)G.pins={};if(G.pins[pi]){showHandQR(pi);}else{UI.pinp=null;UI.pinFor=pi;UI.modal='pin';renderModal();}}
function pinHTML(){return pinPadHTML(UI.pinFor,'elige un PIN secreto de 4 cifras');}
function pinKey(n){
  const P=UI.pinp;if(!P)return;if(n==='x')P.v=P.v.slice(0,-1);else if(P.v.length<4)P.v+=n;
  P.order=shuffle(P.order);
  if(P.v.length===4){G.pins=G.pins||{};G.pins[P.pi]=P.v;UI.pinp=null;save();showHandQR(P.pi);return;}
  renderModal();
}
/* vista del móvil del jugador */
async function handView(){
  const m=/^#h=([^.]+)\.(\d+)\.([^.]+)\.(.+)$/.exec(location.hash);if(!m)return false;
  document.body.classList.add('padmode');
  const [_,gid,pi,iv,ct]=m,KEYP='colonos-pin-'+gid+'-'+pi;
  const root=document.getElementById('pad')||(()=>{const d=document.createElement('div');d.id='pad';document.body.appendChild(d);return d;})();root.style.display='block';
  const tryPin=async pin=>{try{const k=await pkey(pin,gid+':'+pi);const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:ub64(iv)},k,ub64(ct));return JSON.parse(new TextDecoder().decode(pt));}catch(e){return null;}};
  const show=d=>{
    const cards=RES.map((r,i)=>d.r[i]?`<div class="hvc" style="background:linear-gradient(160deg,${RI[r].c1},${RI[r].c2})"><b>${RI[r].e}</b><span>${d.r[i]}</span><small>${RI[r].n}</small></div>`:'').join('')||'<p>No tienes cartas de recursos.</p>';
    const dv=d.d.map(x=>DEVN[x]?DEVN[x].n:x).concat(d.nd.map(x=>(DEVN[x]?DEVN[x].n:x)+' (nueva)'));
    root.innerHTML=`<div class="hv"><div class="hvh" style="color:${esc(d.c)}">● ${esc(d.n)}</div><div class="hvs">Tus cartas en el turno ${d.t}</div><div class="hvg">${cards}</div><div class="hvt">${d.r.reduce((a,b)=>a+b,0)} cartas</div>${dv.length?`<div class="hvd"><b>Cartas de desarrollo</b>${dv.map(x=>`<div>✨ ${esc(x)}</div>`).join('')}</div>`:''}${d.vp?`<div class="hvd">⭐ ${d.vp} punto(s) secreto(s)</div>`:''}<p class="hvn">Cuando cambien tus cartas, vuelve a escanear tu código en la tele.</p></div>`;
    try{document.activeElement&&document.activeElement.blur();}catch(e){}root.scrollTop=0;root.scrollLeft=0;window.scrollTo(0,0);setTimeout(()=>{root.scrollTop=0;window.scrollTo(0,0);},350);
  };
  let saved=null;try{saved=localStorage.getItem(KEYP);}catch(e){}
  if(saved){const d=await tryPin(saved);if(d){show(d);return true;}}
  const ask=(err)=>{root.innerHTML=`<div class="hv"><div class="hvh">🔒 Tus cartas</div><p>${err?'PIN incorrecto. ':''}Mete tu PIN de 4 cifras.</p><input id="hvpin" inputmode="numeric" maxlength="4" autocomplete="off" type="password"><button class="btn pri big" id="hvok">Ver mis cartas</button></div>`;
    const go=async()=>{const v=document.getElementById('hvpin').value.trim();if(!/^\d{4}$/.test(v)){ask(true);return;}root.querySelector('#hvok').textContent='Comprobando…';const d=await tryPin(v);if(d){try{localStorage.setItem(KEYP,v);}catch(e){}show(d);}else ask(true);};
    root.querySelector('#hvok').addEventListener('click',go);root.querySelector('#hvpin').addEventListener('keydown',e=>{if(e.key==='Enter')go();});};
  ask(false);return true;
}


