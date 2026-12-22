/* La página completa en jsdom: partidas de 2 a 8 bots con y sin temporizador, y atril local */
const {JSDOM,VirtualConsole}=require('jsdom'),fs=require('fs'),path=require('path'),E=require('../src/engine.js');
const html=fs.readFileSync(path.join(__dirname,'../dist/fichazo-artefacto.html'),'utf8');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function boot(){
  const errors=[],vc=new VirtualConsole();vc.on('jsdomError',e=>{if(!/Not implemented/.test(e.message))errors.push(e.message+' '+(e.detail&&e.detail.stack));});vc.on('error',e=>errors.push(String(e)));
  const d=new JSDOM(html,{runScripts:'dangerously',url:'https://x.test/',virtualConsole:vc,pretendToBeVisual:true,beforeParse(w){w.__fast=1;w.fetch=()=>Promise.reject(new Error('sin red'));}});
  return{w:d.window,errors,d};
}
async function game(n,timer){
  const {w,errors}=boot();await sleep(20);const T=w.__test;
  T.opts.timer=timer;const lv=['dificil','medio','facil'];for(let i=0;i<n;i++)T.addSeat({name:'B'+i,bot:lv[i%3]});
  T.start();let seen=0,turns=0;const t0=Date.now();
  while(T.state().phase!=='over'){
    const G=T.state();if(G.turnNo!==seen){seen=G.turnNo;turns++;for(const s of G.table)if(!E.analyze(s.t).ok)throw new Error('mesa inválida');
      const all=G.pool.concat(E.flat(G.table),...G.players.map(p=>E.compact(p.rack)));if(all.length!==(n>4?212:106)||new Set(all).size!==all.length)throw new Error('fichas perdidas');}
    if(errors.length)throw new Error(errors[0]);if(Date.now()-t0>240000)throw new Error('no termina ('+G.phase+' turno '+turns+')');await sleep(4);
  }
  if(!w.document.querySelector('#ov .win'))throw new Error('sin pantalla final');
  w.close();return{turns,s:((Date.now()-t0)/1000).toFixed(1)};
}
async function local(){
  const {w,errors}=boot();await sleep(20);const T=w.__test,doc=w.document;
  doc.querySelector('[data-a="local"]').click();doc.querySelector('[data-a="bot"][data-v="medio"]').click();doc.querySelector('[data-a="start"]').click();T.go();
  let done=0;const t0=Date.now();
  while(done<4&&Date.now()-t0<30000){const b=doc.querySelector('#local [data-p="draw"]:not([disabled])');if(b){b.click();done++;}await sleep(30);}
  if(done<4)throw new Error('el atril local no juega: '+done);
  T.save();const G=JSON.parse(w.localStorage.getItem('fichazo-partida'));if(!G.G)throw new Error('sin guardado');
  if(errors.length)throw new Error(errors[0]);w.close();return 'ok';
}
(async()=>{
  console.log('atril local',await local());
  for(let n=2;n<=8;n++)for(const timer of [0,60])console.log(n,'jugadores, temporizador',timer,JSON.stringify(await game(n,timer)));
  console.log('TODO BIEN');process.exit(0);
})().catch(e=>{console.error('FALLO',e.message);process.exit(1);});
