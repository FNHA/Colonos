// Partida mixta: uno juega en el ordenador y otro con el móvil. (Base común con mesa.mjs) tele + móviles contra un servidor local. Anfitrión, nombres, modos, asiento disputado, pausa, puertos en el mapa,
// trato abierto a todos, oferta de un bot, relevo, móvil perdido, cambio de mando, recarga de la tele, final y revancha.
// Uso: node mesa.mjs    (en directo: URL=https://fnha.github.io/Colonos/ node mesa.mjs)
import {chromium} from 'playwright';import {spawn} from 'child_process';import http from 'http';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const here=path.dirname(fileURLToPath(import.meta.url)),LIVE=!!process.env.URL,URL=process.env.URL||'http://127.0.0.1:8092/';let mal=0;const E=[];const ok=(t,b,x)=>{console.log(b?'✔':'✘',t,x===undefined?'':JSON.stringify(x));if(!b)mal++;};
let broker,server;const T={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.mp3':'audio/mpeg'};
if(!LIVE){broker=spawn(process.execPath,[path.join(here,'broker.js'),'8891'],{stdio:'ignore'});const root=path.join(here,'..');server=http.createServer((q,r)=>{let f=decodeURIComponent(q.url.split('?')[0]);if(f==='/')f='/index.html';if(/^\/(tests|src|\.)/.test(f)){r.writeHead(404);r.end();return;}fs.readFile(path.join(root,f),(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});r.end(d);});}).listen(8092);await new Promise(r=>setTimeout(r,800));}
const init=(LIVE?'':"window.__MQTT=['ws://127.0.0.1:8891'];")+"window.__noAdapt=1;try{localStorage.setItem('colonos-3d','0');localStorage.getItem('colonos-q')||localStorage.setItem('colonos-q','0');}catch(e){}",sl=ms=>new Promise(r=>setTimeout(r,ms)),until=async(f,ms=20000)=>{const t0=Date.now();while(Date.now()-t0<ms){try{if(await f())return true;}catch(e){}await sl(250);}return false;};
const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']});
try{
  const tvc=await b.newContext({viewport:{width:1366,height:768}});const tv=await tvc.newPage();await tv.addInitScript(init);tv.on('pageerror',e=>E.push('tele: '+e.message));await tv.goto(URL+'?t='+Date.now());await sl(3500);const join=await tv.evaluate(()=>__JOIN()),hash=join.slice(join.indexOf('#'));
  const movil=async(n,re)=>{const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2}),p=await c.newPage();await p.addInitScript(init);p.on('pageerror',e=>E.push(n+': '+e.message));await p.goto(URL+hash);await until(async()=>(re||/Conectado a la tele/).test(await p.innerText('#pad')),30000);return p;};
  const M=(p,k,x)=>p.click(`#pad [data-act=mesa][data-k="${k}"]${x||''}`,{timeout:8000});
  const A=await movil('A');await A.click('[data-act=pseat][data-i="0"]');ok('el primer móvil dirige la partida 👑',await until(()=>A.$('.phst')));
  await tv.evaluate(()=>{__UI.menu.n=3;__UI.menu.ai=[0,0,2,2,2,2,2,2];['ai0','ai1','ai2'].forEach((k,i)=>{const e=document.getElementById(k);if(e)e.value=['0','0','2'][i];});});
  await tv.click('[data-act=start]');
  const pulsa=async sel=>{const e=await tv.$(sel);if(e&&await e.isVisible())return e.click({timeout:1500}).then(()=>true).catch(()=>false);return false;};
  const colocaA=()=>A.evaluate(()=>{const L=document.querySelectorAll('#pad [data-act=mc]'),e=L[Math.floor(L.length/2)];if(e)e.dispatchEvent(new MouseEvent('click',{bubbles:true}));});
  let sorteo=false;
  await until(async()=>{const[ph,c]=await tv.evaluate(()=>[__G().phase,__G().current]);if(ph==='order'){if(await pulsa('[data-act=roroll]'))sorteo=true;const e=await A.$('[data-c=rr]');if(e)await e.click({timeout:900}).catch(()=>{});await pulsa('[data-act=rogo]');}
    if(ph==='setup'&&c===0)await colocaA();
    if(ph==='setup'&&c===1)await tv.evaluate(()=>{__G().players[1].ai=2;__RA();__AI();});
    if(ph==='setup'&&c!==1)await tv.evaluate(()=>{__G().players[1].ai=0;});
    return ph==='roll'||ph==='main';},150000);
  ok('en el ordenador se puede tirar en el sorteo',sorteo);
  await tv.evaluate(()=>{const G=__G();G.players[1].ai=0;G.current=1;G.phase='roll';G.rolled=false;__UI.modal=null;__RA();});await sl(600);await tv.screenshot({path:here+'/t_mixta.png'});
  ok('el ordenador enseña sus paneles',await tv.evaluate(()=>!document.body.classList.contains('tvfull')));
  await tv.click('[data-act=roll]',{timeout:5000});ok('el del ordenador tira los dados con un clic',await until(()=>tv.evaluate(()=>__G().phase!=='roll'),12000));
  await tv.evaluate(()=>{const G=__G();G.current=1;G.phase='main';G.rolled=true;G.discardQueue=[];__UI.modal=null;__RA();});await tv.click('[data-act=end]',{timeout:5000});ok('y termina su turno',await until(()=>tv.evaluate(()=>__G().current!==1)));
  await tv.evaluate(()=>{const G=__G();G.current=0;G.phase='roll';G.rolled=false;__UI.modal=null;__RA();});await until(()=>A.$('[data-c=roll]'));await A.click('[data-c=roll]');ok('el del móvil también tira',await until(()=>tv.evaluate(()=>__G().phase!=='roll'),12000));
  await tv.evaluate(()=>{const G=__G();G.current=0;G.phase='main';__UI.full=true;__RA();});ok('pantalla completa a mano en el turno del móvil',await tv.evaluate(()=>document.body.classList.contains('tvfull')));
  await tv.evaluate(()=>{const G=__G();G.current=1;G.phase='roll';G.rolled=false;__UI.modal=null;__RA();});ok('y los paneles vuelven solos en el turno del ordenador',await tv.evaluate(()=>!document.body.classList.contains('tvfull'))&&await tv.isVisible('[data-act=roll]'));
}catch(e){mal++;console.log('✘ '+e.message.slice(0,700));}
if(E.length){mal++;console.log('errores',[...new Set(E)].slice(0,6));}console.log(mal?'❌ '+mal+' fallos':'✅ la partida mixta funciona');await b.close();if(broker)broker.kill();if(server)server.close();process.exit(mal?1:0);
