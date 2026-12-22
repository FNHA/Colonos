/* Enlace tele-móviles: varios repetidores MQTT públicos a la vez, por WebSocket seguro y cifrado AES-GCM.
   Cliente y cifrado adaptados de "Colonos de la Isla". */
(function(){
'use strict';
const BROKERS=window.__MQTT||['wss://broker.hivemq.com:8884/mqtt','wss://broker.emqx.io:8084/mqtt','wss://broker-cn.emqx.io:8084/mqtt'];
const B64U={enc:u=>{let s='';u.forEach(b=>s+=String.fromCharCode(b));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');},
  dec:s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;}};
function rndId(n){const a='abcdefghijkmnpqrstuvwxyz23456789';const u=new Uint8Array(n);crypto.getRandomValues(u);let s='';u.forEach(x=>s+=a[x%a.length]);return s;}
function mqttLink(url,onMsg,onState){
  const te=new TextEncoder(),cid='fz'+rndId(14);let ws=null,buf=new Uint8Array(0),ping=null,alive=false,subs=[],cto=null,pid=1,back=1500,lastIn=0;
  const str=s=>{const b=te.encode(s);const o=new Uint8Array(2+b.length);o[0]=b.length>>8;o[1]=b.length&255;o.set(b,2);return o;};
  const len=n=>{const o=[];do{let d=n%128;n=Math.floor(n/128);if(n>0)d|=128;o.push(d);}while(n>0);return o;};
  const pkt=(h,parts)=>{let n=0;parts.forEach(p=>n+=p.length);const L=len(n);const o=new Uint8Array(1+L.length+n);o[0]=h;o.set(L,1);let i=1+L.length;parts.forEach(p=>{o.set(p,i);i+=p.length;});return o;};
  const raw=u=>{try{if(ws&&ws.readyState===1){ws.send(u);return true;}}catch(e){}return false;};
  const subP=t=>pkt(0x82,[new Uint8Array([0,(pid++%250)+1]),str(t),new Uint8Array([0])]);
  const parse=()=>{for(;;){if(buf.length<2)return;let m=1,v=0,i=1,b;do{if(i>=buf.length)return;b=buf[i++];v+=(b&127)*m;m*=128;}while(b&128&&i<6);
      if(buf.length<i+v)return;const h=buf[0],body=buf.subarray(i,i+v);buf=buf.slice(i+v);const ty=h>>4;
      if(ty===2){if(body[1]===0){alive=true;back=1500;clearTimeout(cto);subs.forEach(t=>raw(subP(t)));onState('up');}else{try{ws.close();}catch(e){}}}
      else if(ty===3){const tl=(body[0]<<8)|body[1];const topic=new TextDecoder().decode(body.subarray(2,2+tl));let p=2+tl;if((h>>1)&3)p+=2;try{onMsg(topic,body.slice(p));}catch(e){console.error(e);}}}};
  const open=()=>{buf=new Uint8Array(0);try{ws=new WebSocket(url,'mqtt');}catch(e){onState('down');setTimeout(open,back=Math.min(20000,back*1.7));return;}ws.binaryType='arraybuffer';
    cto=setTimeout(()=>{if(!alive){try{ws.close();}catch(e){}}},8000);
    ws.onopen=()=>{lastIn=Date.now();raw(pkt(0x10,[str('MQTT'),new Uint8Array([4,2,0,40]),str(cid)]));};
    ws.onmessage=e=>{lastIn=Date.now();const u=new Uint8Array(e.data);const n=new Uint8Array(buf.length+u.length);n.set(buf);n.set(u,buf.length);buf=n;parse();};
    ws.onclose=()=>{const was=alive;alive=false;clearInterval(ping);clearTimeout(cto);onState('down');if(!was)back=Math.min(20000,back*1.7);setTimeout(open,was?700:back);};
    ws.onerror=()=>{};clearInterval(ping);
    /* latido; si la conexión está muerta (móvil que vuelve de estar bloqueado) se cierra y se reabre */
    ping=setInterval(()=>{if(alive&&Date.now()-lastIn>45000){try{ws.close();}catch(e){}}else raw(new Uint8Array([0xC0,0]));},15000);};
  open();
  return{ok:()=>alive,sub(t){subs.push(t);if(alive)raw(subP(t));},send(t,u){return alive&&raw(pkt(0x30,[str(t),u]));},kick(){try{ws&&ws.close();}catch(e){}}};
}
const importKey=k=>crypto.subtle.importKey('raw',B64U.dec(k),'AES-GCM',false,['encrypt','decrypt']);
async function seal(key,obj){const iv=crypto.getRandomValues(new Uint8Array(12));const ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(JSON.stringify(obj))));const o=new Uint8Array(12+ct.length);o.set(iv);o.set(ct,12);return o;}
async function unseal(key,u){try{const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:u.subarray(0,12)},key,u.subarray(12));return JSON.parse(new TextDecoder().decode(pt));}catch(e){return null;}}
function store(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v));}catch(e){return null;}}
function sess(k,v){try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v);}catch(e){return null;}}
/* sala estable: una recarga de la tele no desconecta a nadie */
function room(renew){let r=store('fichazo-sala');if(renew||!r||!r.id||!r.k){const k=new Uint8Array(16);crypto.getRandomValues(k);r={id:rndId(10),k:B64U.enc(k)};store('fichazo-sala',r);}return r;}
const base=id=>'fichazo/v1/'+id;

/* Tele: recibe órdenes de los móviles y les manda su vista */
function host(onCmd,onState){
  const r=room(),peers={},links=[];let key=null,sn=Date.now();
  const api={room:r,links:()=>links.map(l=>l.ok()),
    send(pid,obj){const p=peers[pid];if(!p||!key)return;const l=links[p.li]&&links[p.li].ok()?links[p.li]:links.find(x=>x.ok());if(!l)return;
      const msg={n:++sn,v:obj};p.q=(p.q||Promise.resolve()).then(()=>seal(key,msg)).then(u=>{l.send(base(r.id)+'/p/'+pid,u);}).catch(()=>{});},
    online:pid=>!!peers[pid]&&Date.now()-peers[pid].last<12000,
    pids:()=>Object.keys(peers)};
  importKey(r.k).then(k=>{key=k;BROKERS.forEach((url,i)=>{const l=mqttLink(url,async(t,u)=>{
      const m=await unseal(key,u);if(!m||typeof m.pid!=='string'||!/^[a-z0-9]{6,20}$/.test(m.pid)||!m.c)return;
      const p=peers[m.pid]||(peers[m.pid]={seen:[],last:0});const was=Date.now()-p.last<12000;p.last=Date.now();
      if(p.seen.includes(m.u))return;p.li=i;p.seen.push(m.u);if(p.seen.length>80)p.seen.shift();
      onCmd(m.pid,m.c,!was);},()=>onState&&onState());links[i]=l;l.sub(base(r.id)+'/tv');});});
  return api;
}
/* Móvil */
function phone(hash,onView,onState){
  const [id,k]=hash.split('.'),links=[];let key=null,cur=-1,newest=0,u=Date.now()%1e9,lastTv=0,chain=Promise.resolve();
  let pid=sess('fichazo-pid');if(!pid){pid=rndId(12);sess('fichazo-pid',pid);}
  const api={pid,quiet:()=>Date.now()-(lastTv||t0),ok:()=>links.some(l=>l.ok()),
    send(c){if(!key)return;const msg={pid,u:++u,c};chain=chain.then(()=>seal(key,msg)).then(x=>{const t=cur>=0&&links[cur].ok()?[links[cur]]:links.filter(l=>l.ok());t.forEach(l=>l.send(base(id)+'/tv',x));}).catch(()=>{});}};
  const t0=Date.now();
  importKey(k).then(x=>{key=x;BROKERS.forEach((url,i)=>{const l=mqttLink(url,async(t,d)=>{const m=await unseal(key,d);if(!m||!m.v)return;lastTv=Date.now();if(cur<0||!links[cur].ok())cur=i;
      /* con varios repetidores un aviso viejo puede llegar después de uno nuevo: se descarta */
      if(m.n<=newest)return;newest=m.n;onView(m.v);},
      s=>{if(s==='up')api.send({k:'hi'});else if(cur===i)cur=-1;onState&&onState();});links[i]=l;l.sub(base(id)+'/p/'+pid);});})
    .catch(()=>onState&&onState('nocrypto'));
  setInterval(()=>{if(api.quiet()>9000)cur=-1;api.send({k:'ping'});},3000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(api.quiet()>9000)links.forEach(l=>l.kick());else api.send({k:'hi'});}});
  return api;
}
window.Net={host,phone,room,store,sess,rndId,BROKERS};
})();
