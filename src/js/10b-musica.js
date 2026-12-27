/* ===================== MÚSICA: orquesta grabada, dos pistas por tema (calma y tensión) =====================
   Los temas se componen y mezclan con herramientas/musica (grabaciones CC0 de VSCO 2 CE y VCSL). Cada tema gira en bucle exacto:
   la vuelta siguiente entra en su compás y se solapa con la cola de la anterior. */
const MUS={raw:null,buf:{},busy:{},deck:null,rot:0,nextAt:0,lvl:-1,spike:0,war:0,bad:0,win:null},TOQ={b:{},ab:null,st:0},MVOL=.62;
const MLIST={normal:['isla','caminos','mercado'],fish:['mar','caminos','isla'],rivers:['caminos','isla','mar'],caravan:['fuego','caminos','mercado'],barb:['fuego','caminos','isla'],pirates:['mar','isla','mercado'],oil:['caminos','fuego','isla'],volcano:['fuego','isla','caminos'],stone:['fuego','caminos','isla'],space:['estrellas','noche'],xmas:['navidad','isla','caminos']};
const MNOM={isla:'La isla',mercado:'Día de mercado',caminos:'Los caminos',noche:'Noche en la isla',tormenta:'La tormenta',final:'La última ronda',mar:'Mar abierto',navidad:'Nieve en el puerto',estrellas:'Entre estrellas',fuego:'Tierra de fuego',victoria:'Gloria eterna'};
const volMus=()=>AUD.vm==null?1:AUD.vm,volNar=()=>AUD.vn==null?1:AUD.vn;
function musRaw(){if(MUS.raw)return MUS.raw;const tx=assetGet('mus',musRaw);if(!tx)return null;try{MUS.raw=JSON.parse(tx);}catch(e){MUS.bad=1;}return MUS.raw;}
/* a 32 kHz ocupa un tercio menos de memoria y en la tele suena igual */
function decodifica(ab){const OC=window.OfflineAudioContext||window.webkitOfflineAudioContext,d=(c,x)=>new Promise((r,j)=>{const p=c.decodeAudioData(x,r,j);if(p&&p.catch)p.catch(j);});
  try{return d(new OC(2,1,32000),ab.slice(0)).catch(()=>d(SND.ctx,ab));}catch(e){return d(SND.ctx,ab);}}
function musLoad(k){if(MUS.buf[k]||MUS.busy[k])return;const T=MUS.raw&&MUS.raw.t[k];if(!T)return;MUS.busy[k]=1;
  Promise.all([T.a,T.b].map(f=>f?binOf(f).then(decodifica):null)).then(([a,b])=>{MUS.buf[k]={a,b};MUS.busy[k]=0;MUS.fail=0;const ks=Object.keys(MUS.buf),use=[k,MUS.deck&&MUS.deck.k,MUS.want].concat(G&&G.phase!=='over'&&maxVP()>=(G.target||10)-2?['victoria']:[],dragonUp()?['tormenta']:[]);ks.forEach(x=>{if(!use.includes(x))delete MUS.buf[x];});})
    .catch(()=>{MUS.fail=(MUS.fail||0)+1;setTimeout(()=>{MUS.busy[k]=0;},Math.min(30000,2000*MUS.fail));if(MUS.fail>=4&&!Object.keys(MUS.buf).length)MUS.bad=1;});}
function deckNew(k,at,fi,max){const C=SND.ctx,g=C.createGain(),gb=C.createGain();if(fi){g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(1,at+fi);}gb.gain.value=Math.max(0,MUS.lvl);gb.connect(g);g.connect(SND.m2);return {k,T:MUS.raw.t[k],B:MUS.buf[k],g,gb,t0:at,n:0,max:max||1e9,src:[]};}
function deckStep(d){const C=SND.ctx;while(d.n<d.max&&d.t0+d.n*d.T.l<C.currentTime+1.6){const t=d.t0+d.n*d.T.l,now=C.currentTime,late=now>t+.02;
    [[d.B.a,d.g],[d.B.b,d.gb]].forEach(([b,o])=>{if(!b)return;const s=C.createBufferSource();s.buffer=b;s.connect(o);if(!late)s.start(t);else if(now-t<b.duration)s.start(now+.02,now+.02-t);s.onended=()=>{d.src=d.src.filter(x=>x!==s);};d.src.push(s);});d.n++;}}
function deckEnd(d,at,f){try{const g=d.g.gain;g.cancelScheduledValues(at);g.setValueAtTime(g.value||1,at);g.linearRampToValueAtTime(.0001,at+f);d.src.forEach(s=>{try{s.stop(at+f+.05);}catch(e){}});d.max=0;setTimeout(()=>{try{d.g.disconnect();}catch(e){}},(at-SND.ctx.currentTime+f+.5)*1000);}catch(e){}}
/* sin contar los puntos ocultos: la música no puede chivarse */
const maxVP=()=>G?Math.max(...G.players.map((p,i)=>totalVP(i)-(p.vpCards||0))):0;
const isNight=()=>{const h=hourOf();return G&&!['space','xmas'].includes(G.xp)&&(h<5.5||h>=20.5);};
const dragonUp=()=>!!(G&&G.opts&&G.opts.dragon&&G.dragonT>=5&&G.dragonT<=6);
/* qué tema toca: {k, urg: entra ya, uno: suena una sola vez} */
function musWant(){
  const d=MUS.deck;if(!G)return {k:UI.menu&&UI.menu.opts&&UI.menu.opts.xp==='xmas'?'navidad':'isla',fam:'menu'};
  if(G.phase==='over'){if(MUS.win!==G.id)return {k:'victoria',urg:1,uno:1,fam:'win'};return {k:'isla',fam:'menu'};}
  if(MUS.war>performance.now())return {k:'tormenta',urg:1,fam:'war'};
  const fin=maxVP()>=(G.target||10)-2&&(G.round||0)>1,L=fin?['final','tormenta','final','fuego']:MLIST[G.xp||'normal']||MLIST.normal,fam=fin?'fin':'base';
  if(d&&d.fam===fam&&(fin||L.includes(d.k)||d.k==='noche'))return {k:d.k,fam};
  let k=L[MUS.rot%L.length];if(!fin&&isNight()&&(G.round||0)>0)k='noche';return {k,fam};
}
function musLvl(){
  if(!G||G.paused||['order','setup','over'].includes(G.phase))return 0;const T=G.target||10,m=maxVP();let b=m>=T-1?.75:m>=T-2?.55:m>=T*.6?.3:m>=T*.4?.14:0;
  if(['robber','discard','steal'].includes(G.phase))b=Math.max(b,.95);if(MUS.war>performance.now())b=1;if(MUS.spike>performance.now())b=Math.max(b,.8);if(G.weather==='storm')b+=.3;if(dragonUp())b=Math.max(b,.5);if(isNight())b*=.8;return Math.min(1,b);
}
function epicMoment(ms){ms=ms||14000;UI.epicUntil=performance.now()+ms;if(ms>9000)MUS.spike=performance.now()+ms;}
function musTick(){
  const C=SND.ctx;if(!C||C.state!=='running'||PAD.on)return;if(MUS.bad)return musTick0();
  if(!UI.mus||!UI.snd){if(MUS.deck){deckEnd(MUS.deck,C.currentTime,.4);MUS.deck=null;MUS.nextAt=0;}return;}
  const R=musRaw();if(!R)return;const now=C.currentTime,lv=musLvl(),W=musWant();MUS.want=W.k;
  if(Math.abs(lv-MUS.lvl)>.03){const up=lv>MUS.lvl;MUS.lvl=lv;if(MUS.deck){const g=MUS.deck.gb.gain;g.setTargetAtTime(lv,now,up?.45:2.4);}}
  const pz=!!(G&&G.paused);if(pz!==MUS.pz){MUS.pz=pz;SND.mLP.frequency.setTargetAtTime(pz?650:19000,now,.35);SND.mPz.gain.setTargetAtTime(pz?.5:1,now,.35);}
  let d=MUS.deck;if(d&&d.k===W.k&&d.fam!==W.fam){d.fam=W.fam;d.max=W.fam==='menu'?1e9:Math.max(d.n,1);}
  if(d&&d.n>=d.max&&now>d.t0+d.max*d.T.l-.05){if(d.k==='victoria'&&G)MUS.win=G.id;MUS.deck=d=null;MUS.rot++;MUS.nextAt=now+(W.fam==='fin'||W.fam==='war'?.2:1.5+Math.random()*5);}
  if(d&&d.k!==W.k&&d.fam!==W.fam||d&&W.urg&&d.k!==W.k){
    if(!MUS.buf[W.k]){musLoad(W.k);deckStep(d);return;}
    const ph=d.T.l/(d.T.f||1),at=W.urg?now+.06:d.t0+Math.ceil((now+.35-d.t0)/ph)*ph;
    if(!W.urg&&at-now>1.2){deckStep(d);return;}
    deckEnd(d,at,W.urg?1.1:2.2);MUS.deck=null;d=null;MUS.nextAt=0;const q=deckNew(W.k,at,W.urg?.05:.6,W.uno?1:loops(W.k));q.fam=W.fam;MUS.deck=q;deckStep(q);return;}
  if(!d){if(!MUS.buf[W.k]){musLoad(W.k);return;}if(now<MUS.nextAt)return;d=MUS.deck=deckNew(W.k,now+.08,W.fam==='menu'?1.2:.05,W.uno?1:W.fam==='menu'?1e9:loops(W.k));d.fam=W.fam;}
  deckStep(d);
  const pre=W.fam==='fin'?'victoria':dragonUp()?'tormenta':null;if(pre&&!MUS.buf[pre]&&!MUS.busy[pre]&&now>d.t0+3)musLoad(pre);
  /* el tema siguiente se va preparando antes de que haga falta */
  if(d.max<1e9&&now>d.t0+(d.max-1)*d.T.l+d.T.l*.5&&W.fam==='base'){const L=MLIST[G.xp||'normal']||MLIST.normal;const nx=isNight()?'noche':L[(MUS.rot+1)%L.length];if(!MUS.buf[nx]&&!MUS.busy[nx]){MUS.want=nx;musLoad(nx);}}
}
const loops=k=>({mercado:3,mar:2,caminos:2,noche:2,final:2,tormenta:1}[k]||2);
/* ---- toques cortos: los mismos instrumentos, en re, para que casen con cualquier tema ---- */
function toqLoad(){if(TOQ.st||!SND.ctx)return;const R=musRaw();if(!R||!R.qf)return;TOQ.st=1;binOf(R.qf).then(ab=>{TOQ.ab=ab;const ks=Object.keys(R.q);return ks.reduce((p,k)=>p.then(()=>decodifica(ab.slice(R.q[k][0],R.q[k][0]+R.q[k][1])).then(b=>{TOQ.b[k]=b;}).catch(()=>{})),Promise.resolve());}).then(()=>{TOQ.ab=null;}).catch(()=>{setTimeout(()=>{TOQ.st=0;},8000);});}
function toque(k,v){
  if(!UI.snd||window.__fast||!audio())return false;const b=TOQ.b[k];if(!b){toqLoad();return false;}const C=SND.ctx;if(C.state==='suspended')C.resume();
  const s=C.createBufferSource(),g=C.createGain(),t=C.currentTime;s.buffer=b;g.gain.value=v||1;s.connect(g);g.connect(SND.tq);s.start();
  if(b.duration>2.5&&SND.mTq){const q=SND.mTq.gain;q.cancelScheduledValues(t);q.setTargetAtTime(.38,t,.05);q.setTargetAtTime(1,t+b.duration*.55,.7);}return true;}
const SFXT={dice:'dados',land:'caer',build:'martillo',city:'ciudad',road:'via',coin:'moneda',robber:'robo',seven:'siete',ach:'logro',turn:'turno',event:'evento',dragon:'dragon',thunder:'trueno',lider:'lider',camino:'camino',ejercito:'ejercito',tesoro:'tesoro',inicio:'inicio',poblado:'poblado',trato:'trato'};
function duck(on){if(!SND.ctx)return;const t=SND.ctx.currentTime;if(SND.mDk){SND.mDk.gain.setTargetAtTime(on?.36:1,t,on?.12:.75);SND.mEQ.gain.setTargetAtTime(on?-5:0,t,on?.12:.75);}if(SND.mus&&MUS.bad)SND.mus.gain.setTargetAtTime(UI.mus&&UI.snd?.17*(on?.32:1):0,t,on?.15:.8);}
function volHTML(){return `<div class="vxr volr"><b>🎚️ Volumen</b><label>🎵 Música <input type="range" id="vmus" min="0" max="150" step="5" value="${Math.round(volMus()*100)}"></label><label>🗣️ Narrador <input type="range" id="vnar" min="0" max="150" step="5" value="${Math.round(volNar()*100)}"></label></div>`;}
document.addEventListener('input',e=>{const i=e.target&&e.target.id;if(i==='vmus'||i==='vnar'){AUD[i==='vmus'?'vm':'vn']=+e.target.value/100;audioPrefs();}});
document.addEventListener('change',e=>{if(e.target&&e.target.id==='vnar'){unlockAudio();voz('prueba','Soy la voz que narrará vuestra leyenda.',3);}});
