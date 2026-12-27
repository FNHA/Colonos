/* ================= TANDA 1: espectáculo ================= */
const AUD=(()=>{try{return JSON.parse(localStorage.getItem('colonos-audio')||'{}');}catch(e){return {};}})();
UI.mus=AUD.mus!==false;UI.voz=AUD.voz!==false;if(AUD.snd===false)UI.snd=false;
function saveAud(){try{localStorage.setItem('colonos-audio',JSON.stringify({snd:UI.snd,mus:UI.mus,voz:UI.voz,vox:VOX.voice,devv:AUD.devv,vv:2,vm:AUD.vm,vn:AUD.vn,hab:AUD.hab}));}catch(e){}}

/* ---- narrador ---- */
const EMO=/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}\u{2190}-\u{21FF}]/gu;
let VOICE=null,SAYQ=0;
const MALE=/jorge|diego|juan|pablo|enrique|carlos|[aá]lvaro|ra[uú]l|miguel|antonio|manuel|jos[eé]|andr[eé]s|sergio|david|male|hombre|masculin|eed|eef|eec/i,FEMALE=/m[oó]nica|paulina|helena|elvira|laura|luc[ií]a|marisol|sabina|female|mujer|femenin|eea|eeb/i;
function esVoices(){try{return speechSynthesis.getVoices().filter(v=>/^es/i.test(v.lang));}catch(e){return [];}}
function pickVoice(){try{const vs=esVoices(),want=AUD.devv;VOICE=(want&&vs.find(v=>v.name===want))||vs.find(v=>/^es[-_]ES/i.test(v.lang)&&MALE.test(v.name)&&!FEMALE.test(v.name))||vs.find(v=>MALE.test(v.name)&&!FEMALE.test(v.name))||vs.find(v=>/^es[-_]ES/i.test(v.lang))||vs[0]||null;}catch(e){}}
try{if(window.speechSynthesis){pickVoice();speechSynthesis.onvoiceschanged=pickVoice;}}catch(e){}
function say0(m,force){
  if(!UI.snd||!UI.voz||!window.speechSynthesis||window.__fast)return;
  let t=String(m);RES.forEach(r=>{t=t.split(RI[r].e).join(' '+RI[r].n.toLowerCase()+' ');});
  t=t.replace(EMO,' ').replace(/\s+/g,' ').replace(/\(\+2 ?\)/,'').trim();if(!t)return;
  try{if(SAYQ>=2&&!force){speechSynthesis.cancel();SAYQ=0;}
    const u=new SpeechSynthesisUtterance(t);u.lang='es-ES';if(VOICE)u.voice=VOICE;u.rate=1.06;u.pitch=.95;u.volume=1;
    u.onend=u.onerror=()=>{SAYQ=Math.max(0,SAYQ-1);};SAYQ++;speechSynthesis.speak(u);}catch(e){}
}
function narr0(m){if(/^🎲 \d+:/.test(m)||/^El banco/.test(m)||/recibe nada/.test(m))return;say(m);}

/* ---- audio: música y efectos ---- */
/* lluvia: grabaciones reales en bucle (earshot de Leon Lin, MIT, a partir de grabaciones CC0:
   "Summer Rain on Terrace" de Joseph Sardin, BigSoundBank.com, y "Rain On Wood Deck" de cocaine, freesound) */
function loadAmb(){
  if(SND.ambLoading||!SND.ctx)return;SND.ambLoading=true;
  const tx=assetGet('amb',()=>{SND.ambLoading=false;loadAmb();});if(!tx){SND.ambLoading=false;return;}
  let raw;try{raw=JSON.parse(tx);}catch(e){return;}
  [['rain',SND.rainG],['storm',SND.stormG]].forEach(([k,g])=>{if(!raw[k]||!g)return;binOf(raw[k]).then(ab=>SND.ctx.decodeAudioData(ab,b=>{
    SND.ambOK=(SND.ambOK||0)+1;[[1,0,.62],[.94,2.7,.5]].forEach(([rate,off,v])=>{const s=SND.ctx.createBufferSource();s.buffer=b;s.loop=true;s.playbackRate.value=rate;const gg=SND.ctx.createGain();gg.gain.value=v;s.connect(gg);gg.connect(g);s.start(0,off%b.duration);});
  },()=>{})).catch(()=>{});});
}
const SND={ctx:null,master:null,mus:null,sfx:null,rev:null,next:0,step:0,timer:null,rainG:null,windG:null};
function audio(){
  if(SND.ctx)return SND.ctx;
  try{
    const C=new (window.AudioContext||window.webkitAudioContext)();SND.ctx=C;
    SND.master=C.createGain();SND.master.gain.value=.9;SND.master.connect(C.destination);
    const len=C.sampleRate*3,ir=C.createBuffer(2,len,C.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6);}
    SND.rev=C.createConvolver();SND.rev.buffer=ir;const rg=C.createGain();rg.gain.value=.55;SND.rev.connect(rg);rg.connect(SND.master);
    SND.mus=C.createGain();SND.mus.gain.value=0;SND.mus.connect(SND.master);SND.mus.connect(SND.rev);/* la de reserva */
    /* música: volumen → pausa (apagada) → hueco para la voz → toques */
    const gn=v=>{const g=C.createGain();g.gain.value=v;return g;};SND.m2=gn(0);SND.mPz=gn(1);SND.mLP=C.createBiquadFilter();SND.mLP.type='lowpass';SND.mLP.frequency.value=19000;SND.mEQ=C.createBiquadFilter();SND.mEQ.type='peaking';SND.mEQ.frequency.value=2000;SND.mEQ.Q.value=.7;SND.mDk=gn(1);SND.mTq=gn(1);[SND.m2,SND.mPz,SND.mLP,SND.mEQ,SND.mDk,SND.mTq,SND.master].reduce((a,b)=>{a.connect(b);return b;});SND.tq=gn(0);SND.tq.connect(SND.master);
    SND.sfx=C.createGain();SND.sfx.gain.value=UI.snd?.55:0;SND.sfx.connect(SND.master);
    SND.narG=gn(0);SND.narG.connect(SND.master);{const r=gn(.07);SND.narG.connect(r);r.connect(SND.rev);}
    const nb=C.createBuffer(1,C.sampleRate*2,C.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;SND.noise=nb;
    const mk=(f,q,g0)=>{const s=C.createBufferSource();s.buffer=nb;s.loop=true;const fl=C.createBiquadFilter();fl.type=f;fl.frequency.value=q;const g=C.createGain();g.gain.value=g0;s.connect(fl);fl.connect(g);g.connect(SND.sfx);s.start();return g;};
    SND.windG=mk('lowpass',420,0);
    SND.rainG=C.createGain();SND.rainG.gain.value=0;SND.rainG.connect(SND.sfx);SND.stormG=C.createGain();SND.stormG.gain.value=0;SND.stormG.connect(SND.sfx);
    SND.timer=setInterval(()=>{try{musTick();}catch(e){MUS.err=(MUS.err||0)+1;if(MUS.err>20)MUS.bad=1;}},180);toqLoad();vozLoad();loadAmb();voxInit();audioPrefs();
  }catch(e){SND.ctx=null;}
  return SND.ctx;
}
function audioPrefs(){if(!(UI.snd&&UI.voz))narStop();if(!SND.ctx){saveAud();return;}const t=SND.ctx.currentTime;if(SND.m2){SND.m2.gain.setTargetAtTime(UI.mus&&UI.snd?MVOL*volMus():0,t,.15);SND.tq.gain.setTargetAtTime(UI.snd?.8:0,t,.05);}SND.mus.gain.setTargetAtTime(MUS.bad&&UI.mus&&UI.snd?.17:0,t,.25);SND.sfx.gain.setTargetAtTime(UI.snd?.55:0,t,.05);if(SND.narG){SND.narG.gain.cancelScheduledValues(0);SND.narG.gain.value=UI.snd&&UI.voz?1.25*volNar():0;}saveAud();}
const NOTE=n=>440*Math.pow(2,(n-69)/12);
const PROG=[[50,53,57,62],[46,50,53,58],[53,57,60,65],[48,52,55,60]];
function tone(f,t0,dur,type,gain,dest,att,cut){
  const C=SND.ctx,o=C.createOscillator(),g=C.createGain();o.type=type;o.frequency.value=f;
  let node=o;if(cut){const fl=C.createBiquadFilter();fl.type='lowpass';fl.frequency.value=cut;o.connect(fl);node=fl;}
  node.connect(g);g.connect(dest);g.gain.setValueAtTime(0.0001,t0);g.gain.linearRampToValueAtTime(gain,t0+(att||.01));g.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.start(t0);o.stop(t0+dur+.05);return o;
}
function musTick0(){
  const C=SND.ctx;if(!C||C.state!=='running')return;
  if(!UI.mus||!UI.snd){SND.next=C.currentTime+.2;return;}
  const beat=60/66;if(SND.next<C.currentTime)SND.next=C.currentTime+.05;
  while(SND.next<C.currentTime+.6){
    const s=SND.step,bar=Math.floor(s/8)%4,ch=PROG[bar],t=SND.next,night=R3.wN||0;
    if(s%8===0){ch.forEach((n,i)=>{tone(NOTE(n-12),t,beat*8.4,'sawtooth',.05,SND.mus,1.6,700+400*(1-night));tone(NOTE(n-12)*1.004,t,beat*8.4,'triangle',.06,SND.mus,1.8);});tone(NOTE(ch[0]-24),t,beat*4,'sine',.22,SND.mus,.02);}
    const arp=[0,1,2,3,2,1,3,2][s%8];if(!(night>.6&&s%2))tone(NOTE(ch[arp]+12),t,beat*1.6,'triangle',.09,SND.mus,.005);
    if(s%16===12&&Math.random()<.6)tone(NOTE(ch[3]+24),t,beat*2.5,'sine',.05,SND.mus,.02);
    SND.step++;SND.next+=beat/2;
  }
}
function noiseHit(t0,dur,freq,q,gain,type){const C=SND.ctx,s=C.createBufferSource();s.buffer=SND.noise;const f=C.createBiquadFilter();f.type=type||'bandpass';f.frequency.value=freq;f.Q.value=q||1;const g=C.createGain();g.gain.setValueAtTime(gain,t0);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);s.connect(f);f.connect(g);g.connect(SND.sfx);s.start(t0,Math.random());s.stop(t0+dur+.02);}
function sfx(k){
  if(!UI.snd||window.__fast||!audio())return;if(k==='turn'&&G&&isAI(G.current))return;if(k==='win'){if(G&&G.phase==='over'&&UI.mus&&!MUS.bad)return;k='lider';}if(SFXT[k]&&toque(SFXT[k]))return;const C=SND.ctx;if(C.state==='suspended')C.resume();const t=C.currentTime;
  switch(k){
    case 'dice':for(let i=0;i<9;i++){const tt=t+i*.07+Math.random()*.04;noiseHit(tt,.04,2500+Math.random()*2500,4,.5);}break;
    case 'land':noiseHit(t,.05,1800,3,.6);tone(180,t,.08,'sine',.25,SND.sfx);break;
    case 'build':for(let i=0;i<3;i++){const tt=t+i*.16;tone(110,tt,.14,'sine',.5,SND.sfx);noiseHit(tt,.05,1200,2,.5);}break;
    case 'city':for(let i=0;i<3;i++){const tt=t+i*.14;tone(95,tt,.14,'sine',.5,SND.sfx);noiseHit(tt,.05,900,2,.5);}[72,76,79,84].forEach((n,i)=>tone(NOTE(n),t+.5+i*.09,1.4,'triangle',.12,SND.sfx));break;
    case 'road':noiseHit(t,.06,700,2,.6);noiseHit(t+.12,.06,600,2,.5);break;
    case 'coin':tone(1318,t,.25,'triangle',.18,SND.sfx);tone(1760,t+.08,.35,'triangle',.15,SND.sfx);break;
    case 'robber':tone(55,t,1.2,'sawtooth',.18,SND.sfx,.3,300);tone(58,t,1.2,'sawtooth',.14,SND.sfx,.3,300);break;
    case 'seven':[50,53,56].forEach(n=>tone(NOTE(n),t,1.6,'sawtooth',.08,SND.sfx,.05,900));break;
    case 'ach':[67,71,74,79].forEach((n,i)=>tone(NOTE(n),t+i*.08,.6,'triangle',.14,SND.sfx));break;
    case 'lider':case 'inicio':[[60,64,67],[65,69,72],[67,71,74],[72,76,79]].forEach((c,i)=>c.forEach(n=>tone(NOTE(n),t+i*.32,i===3?2.2:.34,'sawtooth',.06,SND.sfx,.02,2200)));break;
    case 'turn':tone(NOTE(74),t,.5,'sine',.12,SND.sfx);tone(NOTE(79),t+.1,.6,'sine',.1,SND.sfx);break;
    case 'thunder':noiseHit(t,2.8,160,.7,1.4,'lowpass');noiseHit(t+.05,.5,900,1,.4,'lowpass');break;
    case 'event':[62,65,69].forEach((n,i)=>tone(NOTE(n),t+i*.12,.8,'triangle',.12,SND.sfx));break;
    case 'dragon':tone(80,t,2,'sawtooth',.25,SND.sfx,.4,500);noiseHit(t+.2,1.8,400,.8,.8,'lowpass');break;
  }
}
document.addEventListener('pointerdown',()=>{if(UI.snd&&(!audioOK()||!window.__sil||window.__sil.paused))unlockAudio();},{capture:true});document.addEventListener('touchend',()=>{if(UI.snd&&!audioOK())unlockAudio();},{capture:true,passive:true});

/* ---- estadísticas, historial y logros ---- */
function ensureExtras(){if(G&&G.players&&G.players.length>4)G.bankN=Math.max(G.bankN||19,19+4*(G.players.length-4));
  if(!G)return;const n=G.players.length;
  if(!G.st)G.st={prod:G.players.map(()=>zero()),stole:Array(n).fill(0),robbed:Array(n).fill(0),sevens:Array(n).fill(0),dice:Array(13).fill(0),trades:Array(n).fill(0),dry:Array(n).fill(0),maxDry:Array(n).fill(0),built:G.players.map(()=>({e:0,s:0,c:0}))};
  if(!G.hist)G.hist=[];if(!G.id)G.id=Math.random().toString(36).slice(2,10);if(!G.pins)G.pins={};if(!G.ach)G.ach=[];if(G.round==null)G.round=0;if(G.weather==null)G.weather='clear';
}
function rec(k,id,p){ensureExtras();const pp=p==null?G.current:p;G.hist.push({k,id,p:pp});const b=G.st.built[pp];if(b)b[k==='v'?'s':k==='c'?'c':'e']++;if(k==='e')revealAround(id);}
const ACH=[
  {id:'wood',n:'Señor del bosque',d:'Produce 12 de madera',f:(i)=>G.st.prod[i].wood>=12},
  {id:'brick',n:'Rey del ladrillo',d:'Produce 12 de ladrillo',f:(i)=>G.st.prod[i].brick>=12},
  {id:'sheep',n:'Pastor legendario',d:'Produce 12 de lana',f:(i)=>G.st.prod[i].sheep>=12},
  {id:'wheat',n:'Granero del reino',d:'Produce 12 de trigo',f:(i)=>G.st.prod[i].wheat>=12},
  {id:'ore',n:'Corazón de piedra',d:'Produce 12 de mineral',f:(i)=>G.st.prod[i].ore>=12},
  {id:'thief',n:'Ladrón compulsivo',d:'Roba 3 cartas',f:(i)=>G.st.stole[i]>=3},
  {id:'victim',n:'Víctima favorita',d:'Te roban 3 veces',f:(i)=>G.st.robbed[i]>=3},
  {id:'jinx',n:'Gafe de los dados',d:'5 tiradas seguidas sin cobrar',f:(i)=>G.st.maxDry[i]>=5},
  {id:'seven',n:'El séptimo sello',d:'Saca tres 7',f:(i)=>G.st.sevens[i]>=3},
  {id:'roads',n:'Constructor incansable',d:'Construye 10 carreteras',f:(i)=>G.st.built[i].e>=10},
  {id:'cities',n:'Urbanita',d:'Ten 3 ciudades',f:(i)=>G.verts.filter(v=>v.owner===i&&v.type==='c').length>=3},
  {id:'trader',n:'Mercader astuto',d:'Cierra 4 tratos',f:(i)=>G.st.trades[i]>=4}
];
function checkAch(){
  if(!G||!G.st||G.phase==='setup')return;
  G.players.forEach((p,i)=>ACH.forEach(a=>{
    if(G.ach.some(x=>x.id===a.id))return;
    if(a.f(i)){G.ach.push({id:a.id,p:i});const m=`🏅 ${p.name}: «${a.n}»`;G.log.push(m);setTimeout(()=>{toast(m);sfx('ach');voz([i,'logro','ach_'+a.id],`Logro para ${p.name}: ${a.n}`,1);},900);}
  }));
}

/* ---- recursos que vuelan ---- */
function screenOf(x,y){
  try{
    if(R3.on&&R3.cam){const v=new THREE.Vector3(x,TY+14,y).project(R3.cam),r=R3.cv.getBoundingClientRect();return [r.left+(v.x*.5+.5)*r.width,r.top+(-v.y*.5+.5)*r.height];}
    const g=$('#fx'),m=g.getScreenCTM(),s=$('#svg').createSVGPoint();s.x=x;s.y=y;const q=s.matrixTransform(m);return [q.x,q.y];
  }catch(e){return null;}
}
function flyRes(list){
  if(window.__fast||!list.length)return;
  let L=$('#flyl');if(!L){L=document.createElement('div');L.id='flyl';document.body.appendChild(L);}
  const cards=document.querySelectorAll('#left .pc');
  list.forEach((f,i)=>{
    const a=screenOf(f.x,f.y),card=cards[f.p];if(!a||!card||!card.animate)return;
    const r=card.getBoundingClientRect(),b=[r.left+r.width*.5,r.top+r.height*.5],k=UI.k||1;
    for(let j=0;j<f.n;j++){
      const el=document.createElement('div');el.className='flyr';el.textContent=f.e;el.style.fontSize=(30*k)+'px';L.appendChild(el);
      const mx=(a[0]+b[0])/2,my=Math.min(a[1],b[1])-120*k,d=i*90+j*120;
      const an=el.animate([{transform:`translate(${a[0]}px,${a[1]}px) translate(-50%,-50%) scale(.4)`,opacity:0},{transform:`translate(${a[0]}px,${a[1]-30*k}px) translate(-50%,-50%) scale(1.25)`,opacity:1,offset:.18},{transform:`translate(${mx}px,${my}px) translate(-50%,-50%) scale(1.1)`,opacity:1,offset:.55},{transform:`translate(${b[0]}px,${b[1]}px) translate(-50%,-50%) scale(.5)`,opacity:.3}],{duration:1300,delay:450+d,easing:'cubic-bezier(.45,0,.4,1)',fill:'both'});
      an.onfinish=()=>{el.remove();card.classList.remove('gain');void card.offsetWidth;card.classList.add('gain');};
    }
  });
}

/* ---- dados 3D ---- */
function dieTex(n){
  const c=cvs(128),g=c.getContext('2d');g.fillStyle='#f3ead6';g.fillRect(0,0,128,128);
  g.strokeStyle='rgba(120,90,50,.35)';g.lineWidth=6;g.strokeRect(3,3,122,122);
  const P={1:[[64,64]],2:[[34,34],[94,94]],3:[[30,30],[64,64],[98,98]],4:[[34,34],[94,34],[34,94],[94,94]],5:[[32,32],[96,32],[64,64],[32,96],[96,96]],6:[[34,28],[94,28],[34,64],[94,64],[34,100],[94,100]]}[n];
  P.forEach(p=>{g.fillStyle=n===1?'#a3161a':'#1d1a17';g.beginPath();g.arc(p[0],p[1],n===1?15:11,0,6.283);g.fill();});
  return tex(c);
}
const FACEQ={};
function faceQ(v){
  if(FACEQ[v])return FACEQ[v];const e=new THREE.Euler();
  ({2:()=>{},5:()=>e.set(Math.PI,0,0),1:()=>e.set(0,0,Math.PI/2),6:()=>e.set(0,0,-Math.PI/2),3:()=>e.set(-Math.PI/2,0,0),4:()=>e.set(Math.PI/2,0,0)})[v]();
  return FACEQ[v]=new THREE.Quaternion().setFromEuler(e);
}
function diceScene(){
  if(R3.dsc)return;const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,10,2000);cam.position.set(0,150,120);cam.lookAt(0,0,0);
  sc.add(new THREE.HemisphereLight('#fff6e6','#5a4a3a',.75));const dl=new THREE.DirectionalLight('#fff1dc',1.05);dl.position.set(-60,160,90);sc.add(dl);
  const c=cvs(128),g=c.getContext('2d'),gr=g.createRadialGradient(64,64,4,64,64,62);gr.addColorStop(0,'rgba(0,0,0,.55)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);
  R3.dshT=tex(c);const c2=cvs(256),g2=c2.getContext('2d'),r2=g2.createRadialGradient(128,128,10,128,128,126);r2.addColorStop(0,'rgba(255,214,140,.38)');r2.addColorStop(.6,'rgba(255,190,110,.14)');r2.addColorStop(1,'rgba(255,190,110,0)');g2.fillStyle=r2;g2.fillRect(0,0,256,256);
  const halo=new THREE.Mesh(new THREE.PlaneGeometry(90,90),new THREE.MeshBasicMaterial({map:tex(c2),transparent:true,depthWrite:false}));halo.rotation.x=-Math.PI/2;sc.add(halo);R3.dhalo=halo;
  R3.dsc=sc;R3.dcam=cam;
}
function diceOverlay(){
  if(!R3.dice||!R3.dsc||!R3.ren)return;const cam=R3.dcam,asp=(R3.W||1)/(R3.H||1);if(cam.aspect!==asp){cam.aspect=asp;cam.fov=asp<1.2?42:30;cam.updateProjectionMatrix();}
  const ren=R3.ren,ac=ren.autoClear,sh=ren.shadowMap.enabled;ren.autoClear=false;ren.clearDepth();ren.render(R3.dsc,cam);ren.autoClear=ac;
}
/* dados animados para el tablero 2D: dos cubos en CSS 3D que caen, ruedan y rebotan en el centro */
const CDF={1:[0,0],6:[0,180],3:[0,-90],4:[0,90],2:[-90,0],5:[90,0]};
function cssRoll(a,b,done){
  const host=document.getElementById('boardwrap')||document.body;let ov=document.getElementById('cdice');if(ov)ov.remove();
  ov=document.createElement('div');ov.id='cdice';
  const faces=v=>[[1,'translateZ(var(--h))'],[6,'rotateY(180deg) translateZ(var(--h))'],[3,'rotateY(90deg) translateZ(var(--h))'],[4,'rotateY(-90deg) translateZ(var(--h))'],[2,'rotateX(90deg) translateZ(var(--h))'],[5,'rotateX(-90deg) translateZ(var(--h))']].map(([n,t])=>`<div class="cf" style="transform:${t}">${roPips(n)}</div>`).join('');
  ov.innerHTML=[0,1].map(i=>`<div class="cdw"><div class="cdsh"></div><div class="cdc">${faces()}</div></div>`).join('');host.appendChild(ov);
  const W=[...ov.querySelectorAll(".cdw")],vals=[a,b],t0=performance.now(),T=1350,R=vals.map(()=>({sx:(Math.random()<.5?-1:1)*(260+Math.random()*140),sy:-320-Math.random()*80,rx:720+Math.floor(Math.random()*3)*360,ry:540+Math.floor(Math.random()*3)*360,rz:(Math.random()-.5)*40,land:0}));
  sfx('dice');let fired=false;
  const step=now=>{if(!ov.isConnected)return;const u=Math.min(1,(now-t0)/T);
    W.forEach((w,i)=>{const r=R[i],e=1-Math.pow(1-u,2.4),ox=(i?1:-1)*64,x=ox+r.sx*(1-e);let y;
      if(u<.18)y=r.sy*(1-u/.18)-60*(u/.18);else{const v=(u-.18)/.82;y=-Math.abs(Math.cos(v*Math.PI*2.5))*Math.pow(1-v,1.7)*90;const bb=Math.floor(v*2.5+.5);if(bb>r.land){r.land=bb;if(bb>1)try{sfx('land');}catch(x){}}}
      const f=CDF[vals[i]],k=Math.pow(1-u,2.2),rx=f[0]-18+r.rx*k,ry=f[1]+20+r.ry*k;
      w.style.transform=`translate(${x}px,${y}px)`;w.querySelector('.cdc').style.transform=`rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${r.rz*k}deg)`;
      const sh=w.querySelector('.cdsh'),hk=Math.max(.3,1+y/220);sh.style.transform=`translate(-50%,${-y}px) scale(${hk})`;sh.style.opacity=hk;});
    if(u<1){requestAnimationFrame(step);return;}
    if(!fired){fired=true;try{done&&done();}catch(x){console.error(x);}}
    setTimeout(()=>{ov.classList.add('out');setTimeout(()=>ov.remove(),450);},1400);};
  requestAnimationFrame(step);
}
function roll3D(a,b,done){
  diceScene();if(!R3.diceM)R3.diceM=[1,6,2,5,3,4].map(v=>new THREE.MeshStandardMaterial({map:dieTex(v),roughness:.35,metalness:0}));
  if(R3.dice)R3.dice.forEach(d=>{R3.dsc.remove(d.m);R3.dsc.remove(d.sh);});
  const geo=R3.dgeo||(R3.dgeo=new THREE.BoxGeometry(13,13,13));R3.dhalo.material.opacity=0;
  R3.dice=[a,b].map((v,i)=>{
    const m=new THREE.Mesh(geo,R3.diceM);R3.dsc.add(m);
    const sh=new THREE.Mesh(new THREE.PlaneGeometry(26,26),new THREE.MeshBasicMaterial({map:R3.dshT,transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.2;R3.dsc.add(sh);
    const off=(i?1:-1)*(11+Math.random()*4),end=new THREE.Vector3(off,6.5,(Math.random()-.5)*8),start=new THREE.Vector3(off*3.2,120,-150);
    const yaw=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),Math.random()*1.2-.6),fin=yaw.multiply(faceQ(v));
    return {m,sh,start,end,fin,axis:new THREE.Vector3(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize(),spin:9+Math.random()*5,t0:performance.now()+i*90,T:1500,land:0};
  });
  R3.dEnd=0;R3.diceDone=done;R3.rollAt=Date.now();sfx('dice');
}
function diceClear(){if(R3.dice&&R3.dsc)R3.dice.forEach(d=>{R3.dsc.remove(d.m);R3.dsc.remove(d.sh);d.sh.material.dispose();d.sh.geometry.dispose();});R3.dice=null;}
const _dq=new THREE.Quaternion();
function diceStep(now,t){
  if(!R3.dice)return;let all=true;
  R3.dice.forEach(d=>{
    const u=Math.max(0,Math.min(1,(now-d.t0)/d.T));if(u<1)all=false;
    const e=1-Math.pow(1-u,2.2);d.m.position.lerpVectors(d.start,d.end,e);
    if(u<.12){d.m.position.y=d.start.y+(d.end.y+30-d.start.y)*(u/.12);}else{const v=(u-.12)/.88;d.m.position.y=d.end.y+Math.abs(Math.cos(v*Math.PI*2.5))*Math.pow(1-v,1.8)*30;const bb=Math.floor(v*2.5+.5);if(bb>=d.land){d.land=bb+1;sfx('land');}}
    _dq.setFromAxisAngle(d.axis,d.spin*Math.pow(1-u,2.2));d.m.quaternion.copy(d.fin).multiply(_dq);
    d.sh.position.x=d.m.position.x;d.sh.position.z=d.m.position.z;const hk=Math.max(.25,1-d.m.position.y/90);d.sh.scale.setScalar(hk);d.sh.material.opacity=hk;
  });
  if(R3.dhalo)R3.dhalo.material.opacity=Math.min(1,(R3.dhalo.material.opacity||0)+.06);
  if(all&&R3.diceDone){const f=R3.diceDone;R3.diceDone=null;f();}
  if(all){if(!R3.dEnd)R3.dEnd=now;const k=(now-R3.dEnd-1500)/450;if(k>0){const sc=Math.max(0,1-k);R3.dice.forEach(d=>{d.m.scale.setScalar(sc);d.sh.scale.setScalar(sc);});R3.dhalo.material.opacity=sc;if(k>=1)diceClear();}}
}

/* ---- cámara de acción ---- */
function focusCam(x,z,ms,zoom){if(!R3.on||R3.cine||UI.replay)return;if(R3.foc&&R3.foc.look&&performance.now()<R3.foc.until)return;R3.foc={x,z,until:performance.now()+(ms||2400),zk:zoom||.72};}
function lookCam(x,z){if(!R3.on||UI.replay)return;R3.foc={x,z,until:performance.now()+7000,zk:.5,look:true};UI.lastAct=performance.now();}
function camStep(dt,now){
  const f=R3.foc&&now<R3.foc.until?R3.foc:null,k=Math.min(1,dt*2.6);
  R3.lx=(R3.lx||0)+((f?f.x:R3.pan.x)-(R3.lx||0))*k;R3.lz=(R3.lz==null?6:R3.lz)+((f?f.z:6+R3.pan.z)-(R3.lz==null?6:R3.lz))*k;R3.zk=(R3.zk||1)+((f?f.zk:1)-(R3.zk||1))*k;
}

/* ---- día, noche y clima ---- */
const WX={clear:{n:'Despejado',e:'☀️',say:'El cielo se despeja'},clouds:{n:'Nublado',e:'☁️',say:'Se nubla el cielo'},rain:{n:'Lluvia',e:'🌧️',say:'Empieza a llover'},storm:{n:'Tormenta',e:'⛈️',say:'Se acerca una tormenta'},fog:{n:'Niebla',e:'🌫️',say:'La niebla cubre la isla'},snow:{n:'Nieve',e:'🌨️',say:'Empieza a nevar'}};
const hourOf=()=>G&&G.xp==='space'?23.4:G&&G.xp==='xmas'?17.1:((7+.95*(G?G.round||0:0))%24+24)%24;
function todIcon(h){return h<5||h>=20?'🌙':h<7.5?'🌄':h<16.5?'🌞':'🌅';}
function newRound(){
  ensureExtras();vpMark();G.round++;try{narRonda();}catch(e){}const h=hourOf();
  if(Math.abs(h-20)<.8)voz('noche','Cae la noche sobre la isla',1);else if(Math.abs(h-6.5)<.8)voz('dia','Amanece en la isla',1);
  G.wxN=(G.wxN||0)+1;const harsh=['fog','storm','snow'].includes(G.weather);
  if(G.wxN>=(harsh?1:2)||Math.random()<.5){G.wxN=0;
    const opts=[['clear',.38],['clouds',.22],['rain',.16],['storm',.07],['fog',.08],['snow',h<8||h>19?.1:.03]].filter(o=>o[0]!==G.weather&&o[0]!==G.wxPrev);G.wxPrev=G.weather;
    let s=opts.reduce((a,o)=>a+o[1],0)*Math.random();let w=opts[0][0];for(const o of opts){s-=o[1];if(s<=0){w=o[0];break;}}
    G.weather=w;log(`${WX[w].e} ${WX[w].say}`);toast(`${WX[w].e} ${WX[w].say}${WXFX[w]?'. '+WXFX[w]:''}`);
  }
  try{xpRound();}catch(e){softFail&&softFail(e,'xpRound');}
}
function vlerp(o,t,k){for(const i in t)o[i]=(o[i]||0)+(t[i]-(o[i]||0))*k;}
const C_SUN=[new THREE.Color('#fff0d8'),new THREE.Color('#ffa860'),new THREE.Color('#8aa4ff')],C_FOG=[new THREE.Color('#b9c8d6'),new THREE.Color('#a8979c'),new THREE.Color('#121828')],C_HS=[new THREE.Color('#bcd0ff'),new THREE.Color('#8f9cc0'),new THREE.Color('#33447a')];
const _wc=new THREE.Color(),_wv=new THREE.Vector3();
function wxWeights(h){
  const el=Math.sin((h-6)/12*Math.PI)*55,se=el-6;
  let wS=Math.exp(-Math.pow((se-6)/11,2)),wN=sm3(2,-12,se),wD=Math.max(0,1-wS-wN);const s=wS+wN+wD;return {el,se,wD:wD/s,wS:wS/s,wN:wN/s};
}
function envFor(w){
  try{const pm=new THREE.PMREMGenerator(R3.ren),es=new THREE.Scene(),m=paintSkyMat();Object.assign(m.uniforms.wD,{value:w[0]});m.uniforms.wS.value=w[1];m.uniforms.wN.value=w[2];
    const az=w[1]>.5?143.6:w[0]>.5?110:-36,ev=w[0]>.5?40:w[1]>.5?8:-20;m.uniforms.sunDir.value.setFromSphericalCoords(1,(90-ev)*Math.PI/180,Math.PI/2-az*Math.PI/180);
    es.add(new THREE.Mesh(new THREE.SphereGeometry(100,32,16),m));const t=pm.fromScene(es,0,.1,400).texture;pm.dispose();return t;}catch(e){return null;}
}
function initWorld(){
  if(R3.envs||!R3.ren)return;R3.envs=[envFor([1,0,0]),envFor([0,1,0]),envFor([0,0,1])];
  R3.winMat=new THREE.MeshStandardMaterial({color:col3('#ffe9a6'),emissive:col3('#ffcf70'),emissiveIntensity:.8});
  R3.wxk={rain:0,snow:0,fog:0,storm:0,cloud:0};R3.hc=null;
  const mk=(n,sz,col,tx)=>{const p=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=(Math.random()-.5)*900;p[i*3+1]=Math.random()*420;p[i*3+2]=(Math.random()-.5)*900;}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));const pts=new THREE.Points(g,new THREE.PointsMaterial({map:tx,size:sz,transparent:true,depthWrite:false,color:col3(col),opacity:0}));pts.frustumCulled=false;R3.sc.add(pts);return pts;};
  const rc=cvs(32),rg=rc.getContext('2d'),gr=rg.createLinearGradient(0,0,0,32);gr.addColorStop(0,'rgba(200,215,255,0)');gr.addColorStop(1,'rgba(200,215,255,.9)');rg.fillStyle=gr;rg.fillRect(14,0,3,32);
  const sc2=cvs(32),sg=sc2.getContext('2d'),g2=sg.createRadialGradient(16,16,0,16,16,16);g2.addColorStop(0,'rgba(255,255,255,1)');g2.addColorStop(1,'rgba(255,255,255,0)');sg.fillStyle=g2;sg.fillRect(0,0,32,32);
  const N=[700,1300,2000][R3.q];R3.rain=mk(N,9,'#c8d4ff',tex(rc));R3.snow=mk(Math.round(N*.6),5,'#ffffff',tex(sc2));
  R3.flash=0;R3.nextBolt=0;
}
function worldStep(dt,t,now){
  if(!R3.envs)initWorld();if(!G)return;
  const target=G.xp==='space'?23.4+24*Math.floor((R3.hc||0)/24):G.xp==='xmas'?17.1+24*Math.floor((R3.hc||0)/24):7+.95*(G.round||0);if(R3.hc==null)R3.hc=target;R3.hc+=(target-R3.hc)*Math.min(1,dt*.6);
  const h=((R3.hc%24)+24)%24,W=wxWeights(h);R3.wN=W.wN;try{lampsStep();}catch(e){}
  const wt=G.xp==='space'?'clear':(G.weather||'clear'),T={rain:wt==='rain'||wt==='storm'?1:0,snow:wt==='snow'?1:0,fog:wt==='fog'?1:0,storm:wt==='storm'?1:0,cloud:wt==='clear'?0:wt==='fog'?.5:1};
  vlerp(R3.wxk,T,Math.min(1,dt*.5));const X=R3.wxk;
  const az=(143.6+(h-18)*15)*Math.PI/180;
  _wv.setFromSphericalCoords(1,(90-W.se)*Math.PI/180,Math.PI/2-az);SKY_SUN.copy(_wv);
  if(R3.photoSky&&R3.sky){const night=W.wN>.82||X.storm>.5||X.rain>.6;const m=night?R3.skyMat:R3.photoSky;if(R3.sky.material!==m)R3.sky.material=m;if(!night){const k=W.wS,n=1-.75*W.wN;R3.photoSky.color.setRGB((1-.04*k)*n,(1-.17*k)*n,(1-.3*k)*n*1.05);}if(R3.clouds)R3.clouds.visible=night;}
  if(R3.skyMat){const u=R3.skyMat.uniforms;u.sunDir.value.copy(_wv);u.wD.value=W.wD;u.wS.value=W.wS;u.wN.value=W.wN;u.storm.value=Math.max(X.cloud*.35,X.rain*.75,X.storm);u.flash.value=R3.flash;}
  const day=W.el>0;_wv.setFromSphericalCoords(1,(90-(day?Math.max(8,W.el):40))*Math.PI/180,Math.PI/2-(day?az:az+Math.PI));R3.sun.position.copy(_wv).multiplyScalar(520);
  const dim=1-.55*X.cloud-.15*X.storm;
  _wc.setRGB(0,0,0).add(C_SUN[0].clone().multiplyScalar(W.wD)).add(C_SUN[1].clone().multiplyScalar(W.wS)).add(C_SUN[2].clone().multiplyScalar(W.wN));R3.sun.color.copy(_wc);
  R3.sun.intensity=(2.6*W.wD+2.5*W.wS+.32*W.wN)*dim;
  if(R3.hemi){_wc.setRGB(0,0,0).add(C_HS[0].clone().multiplyScalar(W.wD)).add(C_HS[1].clone().multiplyScalar(W.wS)).add(C_HS[2].clone().multiplyScalar(W.wN));R3.hemi.color.copy(_wc);R3.hemi.intensity=(.6*W.wD+.42*W.wS+.26*W.wN)*(1+.25*X.cloud)+R3.flash*3;}
  _wc.setRGB(0,0,0).add(C_FOG[0].clone().multiplyScalar(W.wD)).add(C_FOG[1].clone().multiplyScalar(W.wS)).add(C_FOG[2].clone().multiplyScalar(W.wN));_wc.lerp(new THREE.Color(W.wN>.5?'#1a1f2a':'#8e949c'),X.cloud*.5);R3.sc.fog.color.copy(_wc);
  R3.sc.fog.near=1150-380*X.fog-160*X.rain;R3.sc.fog.far=2500-800*X.fog-350*X.rain;
  const ei=W.wD>W.wS&&W.wD>W.wN?0:W.wN>W.wS?2:1;if(R3.envs[ei]&&R3.sc.environment!==R3.envs[ei])R3.sc.environment=R3.envs[ei];
  if(R3.winMat)R3.winMat.emissiveIntensity=.5+3.2*W.wN+.8*X.storm;
  if(R3.grade)R3.grade.uniforms.exposure.value=(.9*W.wD+.95*W.wS+1.0*W.wN);R3.ren.toneMappingExposure=(.9*W.wD+.95*W.wS+1.0*W.wN);
  const lk=1-.72*W.wN-.25*X.cloud*(1-W.wN);if(R3.shl)R3.shl.material.color.setScalar(lk);if(R3.foam)R3.foam.material.color.setScalar(lk);
  if(R3.motes){const m=R3.motes.pts.material;m.color.set(W.wN>.5?'#c8ff7a':W.wD>.5?'#fff2c8':'#ffc37a');m.opacity=(W.wD>.5?.35:1)*(1-X.rain);}
  if(R3.clouds)R3.clouds.children.forEach(c=>{c.material.color.set(W.wN>.5?'#2a3042':W.wD>.5?'#f4f2f0':'#d9845e');});
  const P=(pts,op,spd,sway)=>{pts.material.opacity=op;if(op<.01)return;const a=pts.geometry.attributes.position.array;for(let i=0;i<a.length;i+=3){a[i+1]-=spd*dt;if(sway){a[i]+=Math.sin(t+i)*sway*dt;}if(a[i+1]<-4){a[i+1]+=420;a[i]=R3.cam.position.x*.0+(Math.random()-.5)*900;a[i+2]=(Math.random()-.5)*900;}}pts.geometry.attributes.position.needsUpdate=true;};
  P(R3.rain,.4*X.rain,430,0);P(R3.snow,.7*X.snow,26,14);
  if(SND.ctx){SND.rainG.gain.setTargetAtTime(UI.snd?.95*X.rain:0,SND.ctx.currentTime,.8);if(SND.stormG)SND.stormG.gain.setTargetAtTime(UI.snd?.85*X.storm:0,SND.ctx.currentTime,.8);SND.windG.gain.setTargetAtTime(UI.snd?(.05+.25*X.storm+.08*X.snow):0,SND.ctx.currentTime,.5);}
  R3.flash=Math.max(0,R3.flash-dt*5);
  try{xpThemeStep(W);}catch(e){}
  if(X.storm>.6&&now>R3.nextBolt){R3.flash=1.2;R3.nextBolt=now+4000+Math.random()*7000;setTimeout(()=>sfx('thunder'),300+Math.random()*900);}
}

/* ---- vida en caminos y pueblos ---- */
function lifeSig(){return G.edges.map(e=>e.owner===null?'.':e.owner).join('')+G.verts.map(v=>v.owner===null?'.':v.owner+v.type).join('');}
function personMesh(c){const g=geos(),grp=new THREE.Group(),b=new THREE.Mesh(g.cone,m3(c,{roughness:.8}));b.scale.set(1.5,4.2,1.5);b.position.y=2.1;const hd=new THREE.Mesh(g.sph,m3('#e2b48c'));hd.scale.setScalar(1);hd.position.y=4.8;[b,hd].forEach(m=>{m.castShadow=true;grp.add(m);});return grp;}
function cartMesh(c){
  const g=geos(),grp=new THREE.Group(),inner=new THREE.Group();grp.add(inner);
  const add=(geo,mat,sx,sy,sz,x,y,z,rx)=>{const m=new THREE.Mesh(geo,mat);m.scale.set(sx,sy,sz);m.position.set(x,y,z);if(rx)m.rotation.x=rx;m.castShadow=true;inner.add(m);return m;};
  add(g.box,m3('#7a5230'),7,1.6,4.6,0,2.4,0);add(g.cyl,m3(c,{roughness:.7}),2.2,7,2.2,0,4,0,0).rotation.z=Math.PI/2;
  [[2.6,2.4],[-2.6,2.4],[2.6,-2.4],[-2.6,-2.4]].forEach(w=>add(g.cyl,m3('#3a2a1c'),1.6,.6,1.6,w[0],1.6,w[1],Math.PI/2));
  const h=animalGroup('horseB',.32);h.position.set(8,0,0);inner.add(h);return grp;
}
function buildLife(){
  if(!R3.lifeG){R3.lifeG=new THREE.Group();R3.sc.add(R3.lifeG);}
  const L=R3.lifeG;for(let i=L.children.length-1;i>=0;i--)L.remove(L.children[i]);R3.life=[];
  G.players.forEach((p,pi)=>{
    const es=G.edges.filter(e=>e.owner===pi);if(es.length>=2){const o=cartMesh(p.color);L.add(o);const e=es[Math.floor(Math.random()*es.length)];R3.life.push({k:'cart',o,pi,from:e.a,to:e.b,u:Math.random(),sp:14});}
  });
  G.verts.forEach(v=>{if(v.owner===null)return;const n=(v.type==='c'?3:2)-(R3.q<2?1:0);for(let i=0;i<n;i++){const o=personMesh(G.players[v.owner].color);L.add(o);R3.life.push({k:'walk',o,cx:v.x,cz:v.y,r:10+Math.random()*5,a:Math.random()*6.28,sp:(.25+Math.random()*.25)*(Math.random()<.5?1:-1),ph:Math.random()*6});}});
  G.ports.forEach(pt=>{const own=[pt.a,pt.b].map(i=>G.verts[i].owner).find(o=>o!==null);if(own==null)return;const b=boatMesh();b.scale.setScalar(.6);L.add(b);const L2=Math.hypot(pt.x,pt.y);R3.life.push({k:'boat',o:b,x0:pt.x+pt.x/L2*14,z0:pt.y+pt.y/L2*14,dx:pt.x/L2,dz:pt.y/L2,ph:Math.random()*20});});
}
function lifeStep(dt,t){
  if(!R3.life)return;
  R3.life.forEach(l=>{
    const o=l.o;
    if(l.k==='walk'){l.a+=l.sp*dt*(.6+.4*Math.sin(t*.7+l.ph));const x=l.cx+Math.cos(l.a)*l.r,z=l.cz+Math.sin(l.a)*l.r;o.position.set(x,TY+Math.abs(Math.sin(t*8+l.ph))*.5,z);o.rotation.y=-l.a+(l.sp>0?0:Math.PI);}
    else if(l.k==='cart'){
      const a=G.verts[l.from],b=G.verts[l.to],L=Math.hypot(b.x-a.x,b.y-a.y);l.u+=l.sp*dt/L;
      if(l.u>=1){l.u=0;const nx=G.verts[l.to].edges.map(i=>G.edges[i]).filter(e=>e.owner===l.pi);let c=nx.filter(e=>e.a!==l.from&&e.b!==l.from);if(!c.length)c=nx;const e=c[Math.floor(Math.random()*c.length)];const nt=e.a===l.to?e.b:e.a;l.from=l.to;l.to=nt;return;}
      o.position.set(a.x+(b.x-a.x)*l.u,TY+4.3,a.y+(b.y-a.y)*l.u);o.rotation.y=-Math.atan2(b.y-a.y,b.x-a.x);o.children[0].position.y=Math.abs(Math.sin(t*9))*.3;o.position.add(_wv.set(-(b.y-a.y)/L*2.4,0,(b.x-a.x)/L*2.4));
    }else if(l.k==='boat'){const u=(t+l.ph)%24/24,d=u<.5?u*2:2-u*2,s=d*d*(3-2*d);o.position.set(l.x0+l.dx*150*s,-4.3+Math.sin(t*1.5+l.ph)*.6,l.z0+l.dz*150*s);o.rotation.y=-Math.atan2(l.dz,l.dx)+(u<.5?0:Math.PI)+Math.PI/2;}
  });
}

/* ---- repetición final ---- */
function startReplay(){
  if(!G||!G.hist||!G.hist.length)return;
  const snap={v:G.verts.map(v=>[v.owner,v.type]),e:G.edges.map(e=>e.owner)};
  G.verts.forEach(v=>{v.owner=null;v.type=null;});G.edges.forEach(e=>{e.owner=null;});
  UI.replay={i:0,snap};UI.modal=null;renderModal();
  if(R3.on){R3.cine=true;$('#cbtn')&&$('#cbtn').classList.add('on');}
  $('#replayb')||document.body.insertAdjacentHTML('beforeend','<div id="replayb">🎬 Repetición de la partida</div>');
  voz('repeticion','Repetición de la partida',2);renderBoard();
  const step=()=>{
    const R=UI.replay;if(!R)return;
    if(R.i>=G.hist.length){endReplay();return;}
    const h=G.hist[R.i++];
    if(h.k==='v'){G.verts[h.id].owner=h.p;G.verts[h.id].type='s';UI.pop={k:'v',id:h.id};sfx('road');}
    else if(h.k==='c'){G.verts[h.id].type='c';UI.pop={k:'v',id:h.id};sfx('road');}
    else{G.edges[h.id].owner=h.p;UI.pop={k:'e',id:h.id};}
    renderBoard();R.t=setTimeout(step,Math.max(140,9000/G.hist.length));
  };
  UI.replay.t=setTimeout(step,900);
}
function endReplay(){
  const R=UI.replay;if(!R)return;clearTimeout(R.t);
  G.verts.forEach((v,i)=>{v.owner=R.snap.v[i][0];v.type=R.snap.v[i][1];});G.edges.forEach((e,i)=>{e.owner=R.snap.e[i];});
  UI.replay=null;const b=$('#replayb');if(b)b.remove();R3.cine=false;$('#cbtn')&&$('#cbtn').classList.remove('on');
  renderBoard();renderModal();
}

/* ---- pantalla final con estadísticas ---- */
function statsHTML(){
  if(!G.st)return '';
  const n=G.players.length,tot=G.st.dice.reduce((a,b)=>a+b,0)||1,exp=[0,0,1,2,3,4,5,6,5,4,3,2,1];
  const mx=Math.max(...G.st.dice.slice(2),...exp.slice(2).map(e=>e/36*tot),1);
  let bars='';for(let s=2;s<=12;s++){const h=G.st.dice[s]/mx*70,e=exp[s]/36*tot/mx*70,x=(s-2)*26+4;bars+=`<rect x="${x}" y="${80-h}" width="18" height="${h}" rx="3" fill="${s===7?'#e05a4a':'#d6b160'}"/><line x1="${x-2}" x2="${x+20}" y1="${80-e}" y2="${80-e}" stroke="#fff" stroke-opacity=".55" stroke-dasharray="3 2"/><text x="${x+9}" y="94" text-anchor="middle" font-size="10" fill="#cbd5e1">${s}</text>`;}
  const pmax=Math.max(1,...G.st.prod.map(p=>sumRes(p)));
  const prod=G.players.map((p,i)=>{let x=0;const segs=RES.map(r=>{const w=G.st.prod[i][r]/pmax*190,s=`<rect x="${x}" y="0" width="${w}" height="14" fill="${RI[r].c1}"/>`;x+=w;return s;}).join('');return `<div class="srow"><i class="dot" style="--pc:${p.color}"></i><svg width="196" height="14">${segs}</svg><small>${sumRes(G.st.prod[i])}</small></div>`;}).join('');
  const ach=G.ach.map(a=>{const d=ACH.find(x=>x.id===a.id);return d?`<div class="ach"><i class="dot" style="--pc:${G.players[a.p].color}"></i><b>${esc(d.n)}</b> <small>${esc(G.players[a.p].name)}</small></div>`:'';}).join('')||'<small>Nadie consiguió logros esta vez</small>';
  const rows=[['🥷 Robos',G.st.stole],['💔 Le robaron',G.st.robbed],['🤝 Tratos',G.st.trades],['🎲 Sietes',G.st.sevens]].map(r=>`<tr><td>${r[0]}</td>${r[1].map(v=>`<td>${v}</td>`).join('')}</tr>`).join('');
  return `<div class="stats"><div><h3>🎲 Tiradas <small>(línea: lo esperado)</small></h3><svg width="290" height="98">${bars}</svg>${vpHTML()}<h3>📦 Recursos producidos</h3>${prod}</div><div><h3>🏅 Logros</h3>${ach}<table class="stt"><tr><th></th>${G.players.map(p=>`<th><i class="dot" style="--pc:${p.color}"></i></th>`).join('')}</tr>${rows}</table></div></div>`;
}
/* puntos de cada jugador, ronda a ronda */
function vpMark(){if(!G)return;(G.vph=G.vph||[]).push(G.players.map((_,i)=>pubVP(i)));}
function vpHTML(){const V=(G.vph||[]).concat([G.players.map((_,i)=>totalVP(i))]),n=V.length;if(n<3)return '';const W=290,H=104,mx=Math.max(G.target||10,...V.flat()),X=i=>16+i*(W-24)/(n-1),Y=v=>H-14-v*(H-22)/mx;return `<h3>⭐ Puntos por ronda</h3><svg width="${W}" height="${H}"><line x1="16" x2="${W-8}" y1="${Y(G.target||10)}" y2="${Y(G.target||10)}" stroke="#ffd36e" stroke-dasharray="4 4" stroke-opacity=".7"/><text x="2" y="${Y(G.target||10)+4}" font-size="10" fill="#ffd36e">${G.target||10}</text>${G.players.map((p,i)=>`<polyline fill="none" stroke="${p.color}" stroke-width="2.6" stroke-linejoin="round" points="${V.map((r,k)=>X(k).toFixed(1)+','+(Y(r[i])-i*.7).toFixed(1)).join(' ')}"/><circle cx="${X(n-1)}" cy="${Y(V[n-1][i])-i*.7}" r="3.6" fill="${p.color}"/>`).join('')}<text x="16" y="${H-1}" font-size="10" fill="#cbd5e1">inicio</text><text x="${W-8}" y="${H-1}" font-size="10" fill="#cbd5e1" text-anchor="end">ronda ${G.round||n-1}</text></svg>`;}
function overHTML(){
  const w=G.players[G.winner];
  const order=G.players.map((p,i)=>i).sort((a,b)=>totalVP(b)-totalVP(a));
  let conf='';for(let i=0;i<30;i++)conf+=`<span class="conf" style="left:${Math.random()*100}%;animation-delay:${Math.random()*3}s">${['🎉','⭐','🏆','✨'][i%4]}</span>`;
  return `${conf}<div class="panel menu" style="position:relative;width:700px"><h2 style="font-size:32px;margin-bottom:6px">🏆 ¡Gana ${esc(w.name)}!</h2><div class="fpos">${order.map((i,k)=>`<div${k?'':' class="on"'}><em>${k+1}</em><i class="dot" style="--pc:${G.players[i].color}"></i><span>${esc(G.players[i].name)}</span><b>⭐ ${totalVP(i)}</b></div>`).join('')}</div>${statsHTML()}<div class="row fgo">${G.hist&&G.hist.length?'<button class="btn" data-act="replay">🎬 Ver repetición</button>':''}<button class="btn pri" data-act="again">🔁 Revancha</button><button class="btn" data-act="menu">☰ Menú</button></div></div>`;
}


