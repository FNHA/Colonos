// Prueba en vivo: tele + móvil reales contra los repetidores públicos
import { chromium } from 'playwright';
const URL='https://fnha.github.io/Colonos/?ci='+Date.now();
const BROKERS=['wss://mqtt.eclipseprojects.io/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://broker.emqx.io:8084/mqtt','wss://test.mosquitto.org:8081'];
const b=await chromium.launch();
async function pair(list,label){
  const init=list?`window.__MQTT=${JSON.stringify(list)};`:'';
  const tvc=await b.newContext({viewport:{width:1280,height:720}});const tv=await tvc.newPage();await tv.addInitScript(init+"window.__noAdapt=1;localStorage.setItem('colonos-q','0')");
  const errs=[];tv.on('pageerror',e=>errs.push('tv:'+e.message));
  await tv.goto(URL);await tv.waitForTimeout(6000);
  const join=await tv.evaluate(()=>window.__JOIN());
  const phc=await b.newContext({viewport:{width:390,height:800}});const ph=await phc.newPage();await ph.addInitScript(init);ph.on('pageerror',e=>errs.push('ph:'+e.message));
  const t0=Date.now();await ph.goto(URL+join.slice(join.indexOf('#')));
  let ok=false;for(let i=0;i<40;i++){await ph.waitForTimeout(500);const tx=await ph.innerText('#pad').catch(()=>'');if(/Conectado a la tele/.test(tx)){ok=true;break;}}
  const ms=Date.now()-t0;
  const tvNet=await tv.evaluate(()=>({links:window.__NET.links,ls:window.__NET.ls,phones:window.__NET.phones}));
  const phNet=await ph.evaluate(()=>({links:window.__NET.links,ls:window.__NET.ls,via:window.__NET.via}));
  let game=null;
  if(ok&&!list){await ph.evaluate(()=>document.querySelector('[data-act=pseat][data-i="0"]').click());await ph.waitForTimeout(1500);
    for(const i of [1,2,3])await tv.selectOption('#ai'+i,'1').catch(()=>{});
    await tv.evaluate(()=>document.querySelector('[data-act=start]').click());await tv.waitForTimeout(4000);
    const tx=await ph.innerText('#pad');game=tx.slice(0,80).replace(/\n/g,' | ');}
  console.log(JSON.stringify({label,ok,ms,tvNet,phNet,game,errs:errs.slice(0,3)}));
  await tvc.close();await phc.close();
}
await pair(null,'todos');
for(const u of BROKERS)await pair([u],u);
await b.close();
