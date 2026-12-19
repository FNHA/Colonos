// Prueba en vivo: tele + 2 móviles reales contra los repetidores públicos
import { chromium } from 'playwright';
const URL='https://fnha.github.io/Colonos/?ci='+Date.now();
const BROKERS=['wss://broker.hivemq.com:8884/mqtt','wss://broker.emqx.io:8084/mqtt','wss://broker-cn.emqx.io:8084/mqtt'];
const b=await chromium.launch();const out=[];
const tap=async ph=>ph.evaluate(()=>{const e=document.querySelector('#pad [data-act=mc]');if(!e)return false;e.dispatchEvent(new MouseEvent('click',{bubbles:true}));return true;});
async function full(){
  const tvc=await b.newContext({viewport:{width:1280,height:720}});const tv=await tvc.newPage();await tv.addInitScript("window.__noAdapt=1;localStorage.setItem('colonos-q','0')");
  const errs=[];tv.on('pageerror',e=>errs.push('tv:'+e.message));
  await tv.goto(URL);await tv.waitForTimeout(6000);await tv.screenshot({path:'tv_menu.png'});
  const join=await tv.evaluate(()=>window.__JOIN());const P=[];
  for(const seat of [0,1]){const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});const ph=await c.newPage();ph.on('pageerror',e=>errs.push('ph:'+e.message));
    const t0=Date.now();await ph.goto(URL+join.slice(join.indexOf('#')));
    let ok=false;for(let i=0;i<40;i++){await ph.waitForTimeout(500);if(/Conectado a la tele/.test(await ph.innerText('#pad').catch(()=>''))){ok=true;break;}}
    const ms=Date.now()-t0;if(ok){await ph.evaluate(s=>document.querySelector(`[data-act=pseat][data-i="${s}"]`).click(),seat);await ph.waitForTimeout(1500);}
    P.push({ph,seat,ok,ms});}
  await P[1].ph.waitForTimeout(1500);await P[1].ph.screenshot({path:'phone_lobby.png'});await tv.screenshot({path:'tv_menu2.png'});
  for(const i of [2,3])await tv.selectOption('#ai'+i,'2').catch(()=>{});
  await tv.evaluate(()=>document.querySelector('[data-act=start]').click());await tv.waitForTimeout(3000);
  let taps=0;for(let i=0;i<60;i++){const st=await tv.evaluate(()=>[window.__G().phase,window.__G().current]);if(st[0]!=='setup')break;
    const p=P.find(x=>x.seat===st[1]);if(p){await p.ph.waitForTimeout(1200);if(await tap(p.ph))taps++;}await tv.waitForTimeout(1800);}
  await tv.screenshot({path:'tv_game.png'});
  for(let i=0;i<60;i++){const st=await tv.evaluate(()=>[window.__G().phase,window.__G().current]);if(st[0]==='roll'&&st[1]<2)break;await tv.waitForTimeout(1000);}
  const cur=await tv.evaluate(()=>window.__G().current);const p=P.find(x=>x.seat===cur);await p.ph.waitForTimeout(2500);
  await p.ph.screenshot({path:'phone_turn.png'});
  const r=await p.ph.evaluate(()=>{const e=document.querySelector('[data-act=mrc][data-c=roll]');if(!e)return false;e.click();return true;});
  await tv.waitForTimeout(5000);await tv.screenshot({path:'tv_roll.png'});await p.ph.screenshot({path:'phone_after.png'});
  const after=await tv.evaluate(()=>[window.__G().phase,window.__G().dice,window.__G().players.map(pl=>pl.name)]);
  out.push({label:'2 móviles',joins:P.map(x=>({ok:x.ok,ms:x.ms})),taps,roll:r,after,errs:errs.slice(0,4)});
  await tvc.close();
}
async function pair(list,label){
  const init=`window.__MQTT=${JSON.stringify(list)};`;
  const tvc=await b.newContext();const tv=await tvc.newPage();await tv.addInitScript(init+"window.__noAdapt=1;localStorage.setItem('colonos-q','0')");
  await tv.goto(URL);await tv.waitForTimeout(5000);const join=await tv.evaluate(()=>window.__JOIN());
  const phc=await b.newContext();const ph=await phc.newPage();await ph.addInitScript(init);const t0=Date.now();await ph.goto(URL+join.slice(join.indexOf('#')));
  let ok=false;for(let i=0;i<40;i++){await ph.waitForTimeout(500);if(/Conectado a la tele/.test(await ph.innerText('#pad').catch(()=>''))){ok=true;break;}}
  out.push({label,ok,ms:Date.now()-t0});await tvc.close();await phc.close();
}
await full();
for(const u of BROKERS)await pair([u],u);
for(const o of out)console.log(JSON.stringify(o));
await b.close();
