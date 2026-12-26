// Prueba en vivo: ¿se unen tele y móvil por cada servidor público por separado? (la mesa entera la prueba tests/mesa.mjs)
import { chromium } from 'playwright';
const URL='https://fnha.github.io/Colonos/?ci='+Date.now();
const BROKERS=['wss://broker.hivemq.com:8884/mqtt','wss://broker.emqx.io:8084/mqtt','wss://broker-cn.emqx.io:8084/mqtt'];
const b=await chromium.launch();const out=[];
async function pair(list,label){
  const init=`window.__MQTT=${JSON.stringify(list)};`;
  const tvc=await b.newContext();const tv=await tvc.newPage();await tv.addInitScript(init+"window.__noAdapt=1;localStorage.setItem('colonos-q','0')");
  await tv.goto(URL);await tv.waitForTimeout(5000);const join=await tv.evaluate(()=>window.__JOIN());
  const phc=await b.newContext();const ph=await phc.newPage();await ph.addInitScript(init);const t0=Date.now();await ph.goto(URL+join.slice(join.indexOf('#')));
  let ok=false;for(let i=0;i<40;i++){await ph.waitForTimeout(500);if(/Conectado a la tele/.test(await ph.innerText('#pad').catch(()=>''))){ok=true;break;}}
  out.push({label,ok,ms:Date.now()-t0});await tvc.close();await phc.close();
}
for(const u of BROKERS)await pair([u],u);
for(const o of out)console.log(JSON.stringify(o));
await b.close();process.exit(out.filter(o=>o.ok).length?0:1);
