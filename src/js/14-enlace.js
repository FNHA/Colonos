/* ================= MODO TELE + MÓVILES (sin cuentas, PeerJS) ================= */
const STANDALONE=!(window.claude&&window.claude.use);
const NET={id:null,ok:false,err:null};
/* ===== ENLACE TELE-MÓVILES: varios repetidores públicos a la vez (MQTT por WebSocket seguro), cifrado AES-GCM ===== */
const BROKERS=(window.__MQTT||['wss://broker.hivemq.com:8884/mqtt','wss://broker.emqx.io:8084/mqtt','wss://broker-cn.emqx.io:8084/mqtt']);
const PJS=window.__PJS||null;
const B64U={enc:u=>{let s='';u.forEach(b=>s+=String.fromCharCode(b));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');},
  dec:s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;}};
function rndId(n){const a='abcdefghijkmnpqrstuvwxyz23456789';const u=new Uint8Array(n);try{crypto.getRandomValues(u);}catch(e){u.forEach((x,i)=>u[i]=Math.random()*256);}let s='';u.forEach(x=>s+=a[x%a.length]);return s;}
/* sala de la tele: estable entre recargas, así los móviles vuelven solos */
function netRoom(){let r=null;try{r=JSON.parse(localStorage.getItem('colonos-sala')||'null');}catch(e){}
  if(!r||!r.id||!r.k){const k=new Uint8Array(16);try{crypto.getRandomValues(k);}catch(e){k.forEach((x,i)=>k[i]=Math.random()*256);}r={id:rndId(10),k:B64U.enc(k)};try{localStorage.setItem('colonos-sala',JSON.stringify(r));}catch(e){}}
  return r;}
/* ---- cliente MQTT 3.1.1 mínimo (QoS 0) con reconexión ---- */
function mqttLink(url,onMsg,onState){
  const te=new TextEncoder(),cid='col'+rndId(14);let ws=null,buf=new Uint8Array(0),ping=null,alive=false,closed=false,subs=[],cto=null,pid=1,back=1500;
  const str=s=>{const b=te.encode(s);const o=new Uint8Array(2+b.length);o[0]=b.length>>8;o[1]=b.length&255;o.set(b,2);return o;};
  const len=n=>{const o=[];do{let d=n%128;n=Math.floor(n/128);if(n>0)d|=128;o.push(d);}while(n>0);return o;};
  const pkt=(h,parts)=>{let n=0;parts.forEach(p=>n+=p.length);const L=len(n);const o=new Uint8Array(1+L.length+n);o[0]=h;o.set(L,1);let i=1+L.length;parts.forEach(p=>{o.set(p,i);i+=p.length;});return o;};
  const raw=u=>{try{if(ws&&ws.readyState===1){ws.send(u);return true;}}catch(e){}return false;};
  const subP=t=>pkt(0x82,[new Uint8Array([0,(pid++%250)+1]),str(t),new Uint8Array([0])]);
  const parse=()=>{for(;;){if(buf.length<2)return;let m=1,v=0,i=1,b;do{if(i>=buf.length)return;b=buf[i++];v+=(b&127)*m;m*=128;}while(b&128&&i<6);
      if(buf.length<i+v)return;const h=buf[0],body=buf.subarray(i,i+v);buf=buf.slice(i+v);const ty=h>>4;
      if(ty===2){if(body[1]===0){alive=true;back=1500;clearTimeout(cto);subs.forEach(t=>raw(subP(t)));onState('up');}else{onState('refused');try{ws.close();}catch(e){}}}
      else if(ty===3){const tl=(body[0]<<8)|body[1];const topic=new TextDecoder().decode(body.subarray(2,2+tl));let p=2+tl;if((h>>1)&3)p+=2;try{onMsg(topic,body.slice(p));}catch(e){}}}};
  const open=()=>{if(closed)return;buf=new Uint8Array(0);try{ws=new WebSocket(url,'mqtt');}catch(e){onState('down');setTimeout(open,back=Math.min(20000,back*1.7));return;}ws.binaryType='arraybuffer';
    cto=setTimeout(()=>{if(!alive){try{ws.close();}catch(e){}}},8000);
    ws.onopen=()=>{raw(pkt(0x10,[str('MQTT'),new Uint8Array([4,2,0,40]),str(cid)]));};
    ws.onmessage=e=>{const u=new Uint8Array(e.data);const n=new Uint8Array(buf.length+u.length);n.set(buf);n.set(u,buf.length);buf=n;parse();};
    ws.onclose=ev=>{const was=alive;alive=false;clearInterval(ping);clearTimeout(cto);if(closed)return;onState(was?'lost':'down'+(ev&&ev.code||''));if(!was)back=Math.min(20000,back*1.7);setTimeout(open,was?700:back);};
    ws.onerror=()=>{};clearInterval(ping);ping=setInterval(()=>raw(new Uint8Array([0xC0,0])),25000);};
  open();
  return {name:'mqtt',ok:()=>alive,sub(t){subs.push(t);if(alive)raw(subP(t));},send(addr,u){return alive&&raw(pkt(0x30,[str(addr),u]));},close(){closed=true;clearInterval(ping);try{ws&&ws.close();}catch(e){}}};
}
/* ---- servidor de PeerJS usado solo como repetidor de mensajes (puerto 443, pasa casi cualquier red) ---- */
function pjsLink(url,myId,onMsg,onState){
  let ws=null,alive=false,closed=false,hb=null,back=2000;
  const open=()=>{if(closed)return;try{ws=new WebSocket(url+'?key=peerjs&id='+encodeURIComponent(myId)+'&token='+rndId(10)+'&version=1.5.5');}catch(e){onState('down');setTimeout(open,back=Math.min(20000,back*1.7));return;}
    ws.onmessage=e=>{let m;try{m=JSON.parse(e.data);}catch(x){return;}
      if(m.type==='OPEN'){alive=true;back=2000;onState('up');}
      else if(m.type==='ID-TAKEN'){onState('taken');try{ws.close();}catch(x){}}
      else if(m.type==='ERROR'){onState('err:'+String(m.payload&&m.payload.msg||'').slice(0,40));}
      else if(m.payload&&m.payload.c==='colonos'&&typeof m.payload.d==='string'&&m.src){try{onMsg(m.src,B64U.dec(m.payload.d));}catch(x){}}};
    ws.onclose=ev=>{const was=alive;alive=false;clearInterval(hb);if(closed)return;onState(was?'lost':'down'+(ev&&ev.code||''));if(!was)back=Math.min(20000,back*1.7);setTimeout(open,was?1000:back);};
    ws.onerror=()=>{};clearInterval(hb);hb=setInterval(()=>{try{ws.readyState===1&&ws.send('{"type":"HEARTBEAT"}');}catch(e){}},5000);};
  open();
  return {name:'pjs',ok:()=>alive,sub(){},send(addr,u){if(!alive)return false;try{ws.send(JSON.stringify({type:'ANSWER',dst:addr,payload:{c:'colonos',d:B64U.enc(u)}}));return true;}catch(e){return false;}},close(){closed=true;clearInterval(hb);try{ws&&ws.close();}catch(e){}}};
}
/* ---- cifrado ---- */
async function relayKey(k){try{if(!crypto.subtle||!k)return null;return await crypto.subtle.importKey('raw',B64U.dec(k),'AES-GCM',false,['encrypt','decrypt']);}catch(e){return null;}}
async function seal(key,obj){const pt=new TextEncoder().encode(JSON.stringify(obj));if(!key){const o=new Uint8Array(pt.length+1);o[0]=0;o.set(pt,1);return o;}
  const iv=crypto.getRandomValues(new Uint8Array(12));const ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,pt));const o=new Uint8Array(13+ct.length);o[0]=1;o.set(iv,1);o.set(ct,13);return o;}
async function unseal(key,u){try{if(u[0]===0)return key?null:JSON.parse(new TextDecoder().decode(u.subarray(1)));if(u[0]!==1||!key)return null;
  const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:u.subarray(1,13)},key,u.subarray(13));return JSON.parse(new TextDecoder().decode(pt));}catch(e){return null;}}
function hashStr(s){let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return h;}
/* ---- sala con la misma API que el room de Claude ---- */
function relayRoom(isHost,roomId,keyStr){
  const st={h:{},ph:[],pres:{},others:{}};const base='colonosisla/v1/'+roomId,tvPeer='colonosisla-'+roomId;let key=null,ready=false;const q=[];
  NET.mode='relay';NET.lastTv=0;NET.phones=0;NET.err=null;
  let pidMe=null;if(!isHost){try{pidMe=sessionStorage.getItem('colonos-pid');}catch(e){}if(!pidMe){pidMe=rndId(12);try{sessionStorage.setItem('colonos-pid',pidMe);}catch(e){}}}
  const fire=(t,d,peer)=>(st.h[t]||[]).forEach(f=>{try{f({topic:t,data:d,isMe:false,peer:peer||'tv',kind:'viewer'});}catch(e){}});
  const peersChange=(joined,left)=>{const peers=[{peer:'tv',isMe:true,kind:'viewer',presence:st.pres}].concat(Object.keys(st.others).map(k=>({peer:k,isMe:false,kind:'viewer',presence:st.others[k].p||{}})));
    NET.phones=Object.keys(st.others).length;try{const e=document.getElementById('qrmini');if(e)e.innerHTML=qrMiniTxt();}catch(x){}st.ph.forEach(f=>{try{f({peers,joined:joined||[],left:left||[],updated:[]});}catch(e){}});if(isHost&&UI.modal==='qr')renderModal();};
  const L=[];let cur=-1;
  const sendTo=async(li,addr,obj)=>{const l=L[li];if(!l||!l.ok())return false;const u=await seal(key,obj);return l.send(addr,u);};
  const linkState=()=>{NET.links=L.map(l=>l?(l.ok()?'up':'down'):'…');NET.ok=L.some(l=>l&&l.ok());try{const e=document.getElementById('qrmini');if(e)e.innerHTML=qrMiniTxt();}catch(x){}if(isHost&&UI.modal==='qr')renderModal();if(!isHost&&!PAD.state)padRender();};
  /* --- tele --- */
  const hostMsg=async(li,from,u)=>{const m=await unseal(key,u);if(!m||typeof m!=='object'||typeof m.pid!=='string'||m.pid.length>40)return;
    let o=st.others[m.pid];if(m.k==='bye'){if(o){delete st.others[m.pid];peersChange([],[m.pid]);}return;}
    const isNew=!o;if(!o)o=st.others[m.pid]={p:{},li,addr:'',last:0,bh:null,seen:[]};
    const addr=L[li]&&L[li].name==='mqtt'?base+'/p/'+m.pid:from;
    o.li=li;o.addr=addr;o.last=Date.now();
    sendTo(li,addr,{k:'ack',u:m.u||0});
    if(m.u){if(o.seen.includes(m.u))return;o.seen.push(m.u);if(o.seen.length>40)o.seen.shift();}
    if(m.k==='needboard')o.bh=null;
    let pc=false;if(m.p&&typeof m.p==='object'&&JSON.stringify(m.p)!==JSON.stringify(o.p)){o.p=m.p;pc=true;}
    if(m.k==='emit'&&typeof m.t==='string')fire(m.t,m.d,m.pid);
    if(isNew){peersChange([m.pid]);if(!(typeof G!=='undefined'&&G))sendLobby(m.pid);}else if(pc)peersChange();};
  const sendLobby=pid=>{const o=st.others[pid];if(!o)return;let Lb=null;try{const st=seatFor(pid,(o.p||{}).seat);Lb=Object.assign(lobbySnap(),mesaSnap(pid,st));}catch(e){}sendTo(o.li,o.addr,{k:'emit',t:'lobby',d:Lb});};
  /* --- móvil --- */
  let seq=Date.now()%100000;
  const tvAddr=li=>L[li]&&L[li].name==='pjs'?tvPeer:base+'/tv';
  const padSendRaw=async obj=>{obj.pid=pidMe;obj.u=++seq;const tgt=cur>=0&&L[cur]&&L[cur].ok()?[cur]:L.map((l,i)=>i).filter(i=>L[i]&&L[i].ok());for(const i of tgt)await sendTo(i,tvAddr(i),obj);};
  const padMsg=async(li,u)=>{const m=await unseal(key,u);if(!m)return;NET.lastTv=Date.now();if(cur<0||!L[cur]||!L[cur].ok())cur=li;NET.via=L[cur]?L[cur].name:'';
    let rr=false;if(NET.err){NET.err=null;rr=true;}if(!NET.tvOk){NET.tvOk=true;rr=true;}if(rr)padRender();
    if(m.k==='emit'&&typeof m.t==='string')fire(m.t,m.d);};
  const start=async()=>{key=await relayKey(keyStr);
    if(keyStr&&!key&&!isHost)NET.err='nocrypto';
    const onM=li=>(addr,u)=>isHost?hostMsg(li,addr,u):padMsg(li,u);
    const onS=li=>s=>{(NET.ls=NET.ls||[])[li]=s;linkState();if(s==='up'&&!isHost)padSendRaw({k:'hi',p:st.pres});if(s!=='up'&&li===cur)cur=-1;};
    BROKERS.forEach((url,i)=>{const l=mqttLink(url,onM(i),onS(i));L[i]=l;l.sub(isHost?base+'/tv':base+'/p/'+pidMe);});
    if(PJS){const i=L.length;const myId=isHost?tvPeer:tvPeer+'-'+pidMe;const l=pjsLink(PJS,myId,(src,u)=>isHost?hostMsg(i,src,u):padMsg(i,u),onS(i));L[i]=l;}
    linkState();ready=true;q.splice(0).forEach(f=>f());
    if(isHost){setInterval(()=>{const now=Date.now();Object.keys(st.others).forEach(k=>{if(now-st.others[k].last>25000){delete st.others[k];peersChange([],[k]);}});
        if(!(typeof G!=='undefined'&&G))Object.keys(st.others).forEach(sendLobby);},5000);}
    else{setInterval(()=>{padSendRaw({k:'ping',p:st.pres});const quiet=Date.now()-(NET.lastTv||NET.t0);
        if(quiet>11000){cur=-1;if(NET.err!=='notv'&&NET.err!=='nocrypto'){NET.err='notv';NET.tvOk=false;padRender();}}},3500);
      NET.t0=Date.now();addEventListener('pagehide',()=>{padSendRaw({k:'bye'});});}
  };
  const room={
    emit:async(t,d)=>{if(!ready)return;if(isHost){for(const k of Object.keys(st.others)){const o=st.others[k];let D=d;
        if(t==='state'&&d){{const st=seatFor(k,(o.p||{}).seat);D=Object.assign(personal(d,st),mesaSnap(k,st));}if(D.board){const h=hashStr(JSON.stringify(D.board));if(o.bh===h)D=Object.assign({},D,{board:null,bsame:true});else o.bh=h;}}
        sendTo(o.li,o.addr,{k:'emit',t,d:D});}}
      else padSendRaw({k:'emit',t,d});},
    on:(t,f)=>{(st.h[t]=st.h[t]||[]).push(f);return()=>{};},
    presence:async(patch)=>{Object.assign(st.pres,patch);Object.keys(st.pres).forEach(k=>{if(st.pres[k]===null)delete st.pres[k];});if(!isHost){if(ready)padSendRaw({k:'pres',p:st.pres});else q.push(()=>padSendRaw({k:'pres',p:st.pres}));}},
    onPeers:(f)=>{st.ph.push(f);return()=>{};},
    needBoard:()=>padSendRaw({k:'needboard',p:st.pres}),
    lobbyAll:()=>{if(isHost)Object.keys(st.others).forEach(sendLobby);},
    retry:()=>{NET.err=null;NET.t0=Date.now();NET.lastTv=0;cur=-1;padSendRaw({k:'hi',p:st.pres});padRender();}
  };
  start();return room;
}
/* datos del menú para que los móviles elijan jugador antes de empezar */
function lobbySnap(){const m=UI.menu;try{if(document.getElementById('nm0')&&typeof readNames==='function')readNames();}catch(e){}
  let tk=[];try{tk=PADS.map(p=>p.presence&&p.presence.seat).filter(x=>x!=null&&x>=0);}catch(e){}return {names:m.names.slice(0,m.n),colors:COLORS.slice(0,m.n),ai:(m.ai||[]).slice(0,m.n),taken:tk};}

/* cada móvil recibe solo su propia mano y sus controles */
function personal(S,seat){
  const z={r:[0,0,0,0,0],d:[0,0,0,0],n:0,vp:0};
  return Object.assign({},S,{hands:S.hands.map((h,i)=>i===seat?h:z),ctl:seat===S.cur?S.ctl:null,mis:(S.mis||[]).map((m,i)=>i===seat?m:null)});
}
function joinURL(){if(!STANDALONE)return JOIN_URL;const r=netRoom();return location.origin+location.pathname+'#j='+r.id+'.'+r.k;}

/* ---- tablero y controles para el móvil ---- */
function boardSnap(){
  return {pt:(G.ports||[]).map(p=>[p.a,p.b,p.type]),id:G.id,hx:G.hexes.map(h=>[Math.round(h.x),Math.round(h.y),h.terrain,h.num]),vx:G.verts.map(v=>[Math.round(v.x),Math.round(v.y)]),ed:G.edges.map(e=>[e.a,e.b])};
}
function ctlSnap(){
  const pi=G.current;if(isAI(pi)||G.phase==='over')return null;const p=G.players[pi],o={ph:G.phase,step:G.setupStep||null};
  if(G.phase==='setup'){o.sv=G.setupStep==='settlement'?settlementSpots(pi):[];o.se=G.setupStep==='road'?roadSpots(pi):[];}
  if(G.phase==='main'){o.sv=p.pieces.settlement>0?settlementSpots(pi):[];o.cv=p.pieces.city>0?citySpots(pi):[];o.se=p.pieces.road>0?roadSpots(pi):[];o.ss=G.mapT==='explore'&&p.pieces.ship>0?shipSpots(pi):[];
    o.can={road:canAfford(p,CST('road')),settlement:canAfford(p,CST('settlement')),city:canAfford(p,CST('city')),ship:G.mapT==='explore'&&canAfford(p,CST('ship')),dev:canAfford(p,CST('dev'))&&G.devDeck.length>0};
    o.ratio=RES.map(r=>ratio(pi,r));o.bank=RES.map(r=>bankHas(r));o.xa=xpActs(pi).map(a=>[a.id,a.l,a.en?1:0]);}
  if((G.phase==='main'||G.phase==='roll')&&!G.devPlayed){o.kn=p.dev.includes('knight');o.rd=G.phase==='main'&&p.dev.includes('road');o.pl=G.phase==='main'&&p.dev.includes('plenty');o.mo=G.phase==='main'&&p.dev.includes('monopoly');o.bank=o.bank||RES.map(r=>bankHas(r));}
  if(G.phase==='roadbuilding')o.se=roadSpots(pi);
  if(G.phase==='robber')o.hx=G.hexes.filter(h=>robOK(h.id)).map(h=>h.id);
  if(G.phase==='steal')o.vic=G.victims.slice();
  return o;
}
const seenCmd=new Set();
function remoteCmd(seat,c){
  if(G&&c&&c.c==='look'){const hx=G.hexes[c.id];if(hx)lookCam(hx.x,hx.y);return;}
  if(G&&c&&c.c==='idea'){if(G.phase==='over'&&G.players[seat])window.IDEAS.recibe('Colonos de la Isla',c.t,G.players[seat].name,G.id);return;}
  if(!G||!c||G.phase==='over'||UI.replay||seat!==G.current||isAI(seat)||UI.rolling||G.paused)return;
  UI.modal=null;
  try{switch(c.c){
    case 'roll':if(G.phase==='roll')doRoll();break;
    case 'rr':if(G.phase==='order')roRoll(seat);break;
    case 'end':if(G.phase==='main'){UI.mode=null;endTurn();}break;
    case 'v':if(G.phase==='setup'||G.phase==='main'){if(G.phase==='main')UI.mode=c.k==='city'?'city':'settlement';UI.sel=+c.id;clickVertex(+c.id);}break;
    case 'e':if(G.phase==='main')UI.mode=c.k==='ship'?'ship':'road';clickEdge(+c.id);break;
    case 'h':if(G.phase==='robber')clickHex(+c.id);break;
    case 'steal':if(G.phase==='steal'&&G.victims.includes(+c.v)){steal(+c.v);renderAll();}break;
    case 'buy':if(G.phase==='main')buyDev();break;
    case 'xp':if(G.phase==='main'&&typeof c.id==='string')xpDo(c.id);break;
    case 'knight':if(G.phase==='main'||G.phase==='roll')playDev('knight');break;
    case 'rdev':if(G.phase==='main')playDev('road');break;
    case 'gift':{if(!G.teams||!RES.includes(c.r))break;const p=cur(),q=G.players[(G.current+2)%4];if(p.res[c.r]>0){p.res[c.r]--;q.res[c.r]++;log(`🎁 ${p.name} regala ${RI[c.r].e} a ${q.name}`);renderAll();}break;}
    case 'plenty':{if(G.phase!=='main'||G.devPlayed||!cur().dev.includes('plenty'))break;const rs=[c.a,c.b].filter(r=>RES.includes(r));if(rs.length!==2)break;const p=cur();playDev('plenty');rs.forEach(r=>{if(bankHas(r)>0)p.res[r]++;});log(`🎁 ${p.name} toma ${rs.map(r=>RI[r].e).join('')}`);UI.plenty=[];UI.modal=null;renderAll();break;}
    case 'mono':{if(G.phase!=='main'||G.devPlayed||!cur().dev.includes('monopoly')||!RES.includes(c.r))break;const p=cur();playDev('monopoly');let tot=0;G.players.forEach((q,i)=>{if(i!==G.current){tot+=q.res[c.r];p.res[c.r]+=q.res[c.r];q.res[c.r]=0;}});log(`💰 ${p.name} se lleva ${tot} ${RI[c.r].e}`);toast(`💰 ${p.name} se lleva ${tot} ${RI[c.r].e}`);UI.modal=null;renderAll();break;}
    case 'bank':{if(G.phase!=='main')break;const p=cur(),g=c.g,t=c.t;if(!RES.includes(g)||!RES.includes(t)||g===t)break;const k=ratio(G.current,g);if(p.res[g]<k||bankHas(t)<1)break;p.res[g]-=k;p.res[t]++;sfx('coin');log(`🏦 ${p.name} cambia ${k} ${RI[g].e} por 1 ${RI[t].e}`);toast(`🏦 ${p.name} cambia ${k} ${RI[g].e} por 1 ${RI[t].e}`);renderAll();break;}
  }}catch(e){softFail(e,'remote');}
  try{if(typeof aiSchedule==='function'&&G&&G.phase!=='over')aiSchedule();}catch(e){}
}
/* minimapa táctil del móvil */
const MINI={};
function miniHTML(S,mode){
  const B=S.board;if(!B)return '';const C=S.ctl||{};
  const xs=B.hx.map(h=>h[0]),ys=B.hx.map(h=>h[1]),x0=Math.min(...xs)-56,y0=Math.min(...ys)-56,w=Math.max(...xs)+56-x0,hh=Math.max(...ys)+56-y0;
  const hexP=(x,y,s)=>{let p='';for(let i=0;i<6;i++){const a=(60*i-30)*Math.PI/180;p+=`${(x+s*Math.cos(a)).toFixed(1)},${(y+s*Math.sin(a)).toFixed(1)} `;}return p;};
  let s='',ov='';
  B.hx.forEach((h,i)=>{if(h[2]==='sea')return;const col=TC[h[2]]?TC[h[2]][0]:'#888';s+=`<polygon points="${hexP(h[0],h[1],47)}" fill="${col}" stroke="#0b1630" stroke-width="3" ${(mode==='look'||(mode==='h'&&(C.hx||[]).includes(i)))?`class="mh${mode==='look'&&MINI.lk===i?' mlk':''}" data-act="mc" data-c="h" data-id="${i}"`:''}/>`;
    if(h[3])ov+=`<circle cx="${h[0]}" cy="${h[1]}" r="14" fill="#f3ead6"/><text x="${h[0]}" y="${h[1]+6}" text-anchor="middle" font-size="16" font-weight="800" fill="${h[3]===6||h[3]===8?'#c0262d':'#222'}">${h[3]}</text>`;
    if(S.rb===i)ov+=`<text x="${h[0]+22}" y="${h[1]+8}" font-size="22">🥷</text>`;});
  (B.pt||[]).forEach(p=>{const a=B.vx[p[0]],b=B.vx[p[1]],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,L=Math.hypot(mx,my)||1,X=mx+mx/L*19,Y=my+my/L*19;ov+=`<line x1="${a[0]}" y1="${a[1]}" x2="${X}" y2="${Y}" stroke="#c08a4a" stroke-width="3"/><line x1="${b[0]}" y1="${b[1]}" x2="${X}" y2="${Y}" stroke="#c08a4a" stroke-width="3"/><circle cx="${X}" cy="${Y}" r="13" fill="#14264a" stroke="#ffd36e" stroke-width="2"/><text x="${X}" y="${Y+(p[2]==='any'?4:5)}" text-anchor="middle" font-size="${p[2]==='any'?10.5:14}" font-weight="800" fill="#fff">${p[2]==='any'?'3:1':RI[p[2]].e}</text>`;});
  B.ed.forEach((e,i)=>{const o=S.eo[i];if(o==='.')return;const a=B.vx[e[0]],b=B.vx[e[1]];ov+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${S.colors[+o]}" stroke-width="8" stroke-linecap="round"/>`;});
  B.vx.forEach((v,i)=>{const o=S.vo[i];if(o==='.')return;const c=S.colors[+o[0]];ov+=o[1]==='c'?`<rect x="${v[0]-10}" y="${v[1]-10}" width="20" height="20" rx="4" fill="${c}" stroke="#111" stroke-width="2"/>`:`<circle cx="${v[0]}" cy="${v[1]}" r="9" fill="${c}" stroke="#111" stroke-width="2"/>`;});
  s+=`<g pointer-events="none">${ov}</g>`;
  const vs=mode==='v'?(MINI.k==='city'?C.cv:C.sv)||[]:[],es=mode==='e'?(MINI.k==='ship'?C.ss:C.se)||[]:[];
  es.forEach(i=>{const e=B.ed[i],a=B.vx[e[0]],b=B.vx[e[1]];s+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="me" stroke="#ffd23a" stroke-width="7" stroke-linecap="round"/><line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="transparent" stroke-width="26" data-act="mc" data-c="e" data-id="${i}"/>`;});
  vs.forEach(i=>{const v=B.vx[i];s+=`<circle cx="${v[0]}" cy="${v[1]}" r="11" class="mv" fill="#ffd23a" stroke="#fff" stroke-width="3"/><circle cx="${v[0]}" cy="${v[1]}" r="22" fill="transparent" data-act="mc" data-c="v" data-id="${i}"/>`;});
  return `<svg class="mini" viewBox="${x0} ${y0} ${w} ${hh}">${s}</svg>`;
}
function padCtlHTML(S){
  const C=S.ctl;if(!C)return '';const col=S.colors[PAD.seat];let h='<div class="pbox pctl">';
  const tip=t=>`<p class="ptip">${t}</p>`;
  if(C.ph==='setup'){const v=C.step==='settlement';MINI.k=v?'settlement':'road';h+=tip(v?'Toca un punto amarillo para tu poblado':'Toca un tramo amarillo para tu carretera')+miniHTML(S,v?'v':'e');}
  else if(C.ph==='order'){h+=S.ro&&S.ro.ord?'':S.ro&&S.ro.busy?tip('🎲 Rodando en la tele…'):`<button class="btn pri big" data-act="mrc" data-c="rr">🎲 ¡Tira tus dados!</button>`+tip('Mira la tele: los dados caen en el centro.');}
  else if(C.ph==='roll'){h+=`<button class="btn pri big" data-act="mrc" data-c="roll">🎲 Tirar dados</button>${C.kn?'<button class="btn big" data-act="mrc" data-c="knight">⚔️ Jugar caballero</button>':''}`;}
  else if(C.ph==='robber'){h+=tip('Mueve el ladrón: toca una casilla')+miniHTML(S,'h');}
  else if(C.ph==='steal'){h+=tip('¿A quién robas?')+C.vic.map(v=>`<button class="btn big" data-act="mrc" data-c="steal" data-v="${v}"><i class="dot" style="--pc:${S.colors[v]}"></i>${esc(S.names[v])}</button>`).join('');}
  else if(C.ph==='roadbuilding'){MINI.k='road';h+=tip('Carretera gratis: toca un tramo')+miniHTML(S,'e');}
  else if(C.ph==='main'){
    const m=MINI.mode;
    if(m==='look'){h+=tip('🔍 Toca una casilla y la tele se acerca')+miniHTML(S,'look')+'<button class="btn big" data-act="mback">← Volver</button>';}
    else if(m==='v'||m==='e'){h+=tip({road:'Toca dónde va la carretera',settlement:'Toca dónde va el poblado',city:'Toca el poblado que mejoras',ship:'Toca dónde va el barco'}[MINI.k])+miniHTML(S,m)+'<button class="btn big" data-act="mback">← Volver</button>';}
    else if(m==='plenty'){const sel=MINI.pl||[];h+=`<b>🎁 Año de abundancia</b><p class="ptip">Elige 2 recursos del banco (${sel.length}/2) ${sel.map(r=>RI[r].e).join(' ')}</p><div class="pbk">${RES.map((r,i)=>`<button class="btn" data-act="mpl" data-r="${r}" ${sel.length<2&&C.bank[i]-sel.filter(x=>x===r).length>0?'':'disabled'}>${RI[r].e}</button>`).join('')}</div><button class="btn pri big" data-act="mpldo" ${sel.length===2?'':'disabled'}>Tomar</button><button class="btn big" data-act="mback">← Volver</button>`;}
    else if(m==='mono'){h+=`<b>💰 Monopolio</b><p class="ptip">Todos te dan todas sus cartas de:</p><div class="pbk">${RES.map(r=>`<button class="btn" data-act="mmo" data-r="${r}">${RI[r].e}<small>${RI[r].n}</small></button>`).join('')}</div><button class="btn big" data-act="mback">← Volver</button>`;}
    else if(m==='bank'){
      h+=`<b>🏦 Banco</b><p class="ptip">Das:</p><div class="pbk">${RES.map((r,i)=>`<button class="btn ${MINI.g===r?'on':''}" data-act="mbg" data-r="${r}" ${S.hands[PAD.seat].r[i]>=C.ratio[i]?'':'disabled'}>${RI[r].e}<small>${C.ratio[i]}:1</small></button>`).join('')}</div><p class="ptip">Recibes 1:</p><div class="pbk">${RES.map((r,i)=>`<button class="btn ${MINI.t===r?'on':''}" data-act="mbt" data-r="${r}" ${MINI.g&&MINI.g!==r&&C.bank[i]>0?'':'disabled'}>${RI[r].e}</button>`).join('')}</div><button class="btn pri big" data-act="mbdo" ${MINI.g&&MINI.t?'':'disabled'}>Cambiar</button><button class="btn big" data-act="mback">← Volver</button>`;}
    else{
      const b=(k,ic,l,ok,n)=>`<button class="btn big" data-act="mmode" data-k="${k}" ${ok&&n?'':'disabled'}>${ic} ${l}</button>`;
      h+=`<div class="pgrid">${b('road','🛣️','Carretera',C.can.road,C.se.length)}${b('settlement','🏠','Poblado',C.can.settlement,C.sv.length)}${b('city','🏙️','Ciudad',C.can.city,C.cv.length)}${C.can.ship||C.ss.length?b('ship','⛵','Barco',C.can.ship,C.ss.length):''}<button class="btn big" data-act="mrc" data-c="buy" ${C.can.dev?'':'disabled'}>🃏 Comprar carta</button><button class="btn big" data-act="mbank">🏦 Banco</button>${C.kn?'<button class="btn big" data-act="mrc" data-c="knight">⚔️ Caballero</button>':''}${C.rd?'<button class="btn big" data-act="mrc" data-c="rdev">🛣️ 2 carreteras gratis</button>':''}${C.pl?'<button class="btn big" data-act="mplenty">🎁 Abundancia</button>':''}<button class="btn big" data-act="mlook">🔍 Mirar en la tele</button>${C.mo?'<button class="btn big" data-act="mmono">💰 Monopolio</button>':''}</div><button class="btn pri big" data-act="mrc" data-c="end" style="margin-top:10px">✅ Terminar turno</button>`;}
      if(C.xa&&C.xa.length&&S.xp)h+=`<div class="pxp"><b>${S.xp.e} ${esc(S.xp.n)}</b><div class="pgrid">${C.xa.map(([id,l,en])=>`<button class="btn big" data-act="mxp" data-id="${id}" ${en?'':'disabled'}>${l}</button>`).join('')}</div></div>`;
  }
  return h+'</div>';
}
function padSend(c){if(!ROOM)return;c.u=Date.now()+Math.random();ROOM.presence({cmd:c}).catch(()=>{});try{navigator.vibrate&&navigator.vibrate(20);}catch(e){}}

function qrHTML(){if(!STANDALONE)return qrHTML0();
  const up=(NET.links||[]).filter(x=>x==='up').length;const st=up?`🟢 Lista: escanead el código${NET.phones?` · 📱 ${NET.phones} móvil${NET.phones>1?'es':''} conectado${NET.phones>1?'s':''}`:''}`:!(NET.links&&NET.links.length)||NET.links.some(x=>x==='…')||Date.now()-(NET.tq||(NET.tq=Date.now()))<9000?'⏳ Preparando la conexión…':'🔴 Sin conexión a internet. Revisa el wifi de la tele; sigo reintentando.';
  const LN=G?G.players.map(p=>({n:p.name,c:p.color})):(()=>{try{const L=lobbySnap();return L.names.map((n,i)=>({n,c:L.colors[i]}));}catch(e){return [];}})();const who=(typeof PADS!=='undefined'?PADS:[]).map(p=>p.presence.seat).filter(s=>s!=null&&s>=0&&s<LN.length).map(s=>`<span class="chip"><i class="dot" style="--pc:${LN[s].c}"></i>${esc(LN[s].n)}</span>`).join('');
  return `<div class="panel" style="width:760px"><h2>📱 Usad vuestro móvil como mando</h2><div style="display:flex;gap:26px;align-items:center;margin-top:14px"><div style="width:270px;height:270px;border-radius:14px;overflow:hidden;flex:none;box-shadow:0 0 0 6px #fff;background:#fff">${qrSVG()}</div><div><ol style="padding-left:20px;margin:0;line-height:1.7"><li>Escanead el código con la cámara del móvil.</li><li>Elegid vuestro jugador.</li><li>¡Listo! Desde el móvil tiráis, construís, comerciáis y veis vuestras cartas en privado.</li></ol><p style="font-size:14px">${st}</p>${who?`<p style="font-size:14px">Conectados: ${who}</p>`:''}<p style="font-size:12px;opacity:.7">No hace falta cuenta. Los móviles necesitan internet (wifi o datos).</p></div></div><div class="row"><button class="btn pri" data-act="close">Cerrar</button></div></div>`;}
function fit(){const k=Math.min(innerWidth/1024,innerHeight/576)*(UI.tv?.94:1);UI.k=k;$('#stage').style.transform='scale('+k+')';if(R3.resize&&R3.ren)R3.resize();}
addEventListener('resize',fit);fit();
$('#defs').innerHTML=Object.keys(TC).map(k=>`<radialGradient id="rg-${k}" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="${TC[k][0]}"/><stop offset="1" stop-color="${TC[k][1]}"/></radialGradient>`).join('')+
`<linearGradient id="sh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
<linearGradient id="pine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5cb263"/><stop offset=".55" stop-color="#2f7a3a"/><stop offset="1" stop-color="#16431f"/></linearGradient>
<linearGradient id="cac" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#63b258"/><stop offset="1" stop-color="#2f7330"/></linearGradient>
<radialGradient id="tok" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#fffaf0"/><stop offset=".6" stop-color="#f0e1b8"/><stop offset="1" stop-color="#cdb47a"/></radialGradient>
<radialGradient id="wood" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#c8955a"/><stop offset="1" stop-color="#6b4222"/></radialGradient>
<radialGradient id="rob" cx=".35" cy=".25" r=".9"><stop offset="0" stop-color="#5a5f70"/><stop offset=".6" stop-color="#1c202b"/><stop offset="1" stop-color="#07090e"/></radialGradient>
<filter id="ds" x="-20%" y="-20%" width="140%" height="150%"><feGaussianBlur in="SourceAlpha" stdDeviation="1.6"/><feOffset dy="2.2" result="o"/><feComponentTransfer><feFuncA type="linear" slope=".55"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="blur6" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation="6"/></filter>
<filter id="blur3" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation="3"/></filter>`;
