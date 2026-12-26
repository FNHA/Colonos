/* ================= TANDA ÉPICA: narrador, banda sonora y robustez ================= */
const PICK=a=>a[Math.floor(Math.random()*a.length)];
/* ---- muestras de orquesta ---- */
const SMP={buf:{},ok:false,loading:false};
const NOTEI={C:0,Cs:1,D:2,Ds:3,E:4,F:5,Fs:6,G:7,Gs:8,A:9,As:10,B:11};
const midiOf=n=>{const m=/^([A-G]s?)(\d)$/.exec(n);return 12*(+m[2]+1)+NOTEI[m[1]];};
/* ===================== TANDA DE IDEAS: pique, modos, clima, noche ===================== */
const LS={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d;}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
/* ---- banner épico en la tele ---- */
function epicBanner(txt,sub,col){if(PAD.on)return;let b=document.getElementById('epicb');if(!b){b=document.createElement('div');b.id='epicb';document.body.appendChild(b);}
  b.innerHTML=`<div class="eb1" style="--ec:${col||'#ffd36e'}">${txt}</div>${sub?`<div class="eb2">${sub}</div>`:''}`;b.className='';void b.offsetWidth;b.className='show';clearTimeout(b._t);b._t=setTimeout(()=>{b.className='';},3600);}
function epicShot(x,z,txt,sub,col){epicBanner(txt,sub,col);try{if(typeof focusCam==='function'&&x!=null)focusCam(x,z,3600,.55);}catch(e){}try{if(typeof epicMoment==='function')epicMoment(2);}catch(e){}try{sfx('win');}catch(e){}}
let EPIC_LAST={road:-1,army:-1};
function epicHook(m){if(!G||PAD.on)return;const p=cur();
  if(/saca 7\b/.test(m))return epicShot(null,null,'⚠️ ¡SIETE!','El ladrón despierta','#ff5b6e');
  if(/ciudad/i.test(m)&&/(construye|mejora|levanta)/i.test(m)){const v=G.verts.filter(v=>v.owner===G.current&&v.type==='c').pop();return epicShot(v?v.x:null,v?v.y:null,'🏙️ ¡NUEVA CIUDAD!',esc(p.name),p.color);}
  const lr=G.longestHolder,la=G.armyHolder;
  if(lr!=null&&lr!==EPIC_LAST.road&&lr>=0){EPIC_LAST.road=lr;const q=G.players[lr];if(q)epicShot(null,null,'🛣️ CAMINO MÁS LARGO',esc(q.name)+' · +2 puntos',q.color);}
  if(la!=null&&la!==EPIC_LAST.army&&la>=0){EPIC_LAST.army=la;const q=G.players[la];if(q)epicShot(null,null,'⚔️ EJÉRCITO MÁS GRANDE',esc(q.name)+' · +2 puntos',q.color);}}
/* ---- rivalidades entre partidas ---- */
function rivalNote(thief,victim){const R=LS.get('colonos-rival',{});const k=thief+'→'+victim;R[k]=(R[k]||0)+1;LS.set('colonos-rival',R);const n=R[k],back=R[victim+'→'+thief]||0;
  if(n===3||n===5||n===8||n%10===0)epicBanner('⚔️ RIVALIDAD',`${esc(thief)} ya ha robado ${n} veces a ${esc(victim)}${back?` (y ${back} al revés)`:''}`,'#ff8a3d');}
/* ---- historial y rey de la isla ---- */
function histAdd(){if(!G||G.histSaved)return;G.histSaved=1;const H=LS.get('colonos-hist',[]);H.push({d:Date.now(),w:G.players[G.winner].name,p:G.players.filter(p=>!p.ai).map(p=>p.name)});LS.set('colonos-hist',H.slice(-200));}
function histStats(){const H=LS.get('colonos-hist',[]);const W={};H.forEach(g=>{W[g.w]=(W[g.w]||0)+1;});const top=Object.entries(W).sort((a,b)=>b[1]-a[1]);
  let streak=0,sw=null;for(let i=H.length-1;i>=0;i--){if(sw===null)sw=H[i].w;if(H[i].w===sw)streak++;else break;}return {top,streak,sw,n:H.length};}
function histHTML(){const s=histStats();if(!s.n)return '';return `<div class="hist"><b>👑 Rey de la isla: ${esc(s.top[0][0])}</b> · ${s.top[0][1]} victoria${s.top[0][1]>1?'s':''}${s.streak>1?` · 🔥 racha de ${s.streak} (${esc(s.sw)})`:''}<div class="htop">${s.top.slice(0,5).map((t,i)=>`<span>${['🥇','🥈','🥉','4º','5º'][i]} ${esc(t[0])} ${t[1]}</span>`).join('')}</div></div>`;}
/* ---- apuestas secretas ---- */
function betsHTML(){if(!G||!G.bets||!Object.keys(G.bets).length)return '';return `<div class="hist"><b>🎯 Apuestas secretas</b>${Object.entries(G.bets).map(([s,b])=>{const ok=+b===G.winner;return `<div>${esc(G.players[s].name)} apostó por ${esc(G.players[b].name)} ${ok?'✅ <b>¡Adivino!</b>':'❌'}</div>`;}).join('')}</div>`;}
/* ---- misiones secretas ---- */
const MIS={
  ports:{t:'Ten poblados en 2 puertos distintos',f:i=>G.ports.filter(p=>G.verts[p.a].owner===i||G.verts[p.b].owner===i).length>=2},
  cities2:{t:'Construye 2 ciudades',f:i=>G.verts.filter(v=>v.owner===i&&v.type==='c').length>=2},
  roads8:{t:'Construye 8 carreteras',f:i=>G.edges.filter(e=>e.owner===i).length>=8},
  knights2:{t:'Juega 2 caballeros',f:i=>(G.players[i].knights||0)>=2},
  allres:{t:'Ten a la vez una carta de cada recurso',f:i=>RES.every(r=>G.players[i].res[r]>0)},
  towns4:{t:'Ten 4 poblados o ciudades',f:i=>G.verts.filter(v=>v.owner===i).length>=4}};
function misAssign(){const ks=shuffle(Object.keys(MIS));G.players.forEach((p,i)=>{p.mis={k:ks[i%ks.length],done:false};});}
function misCheck(){if(!G||!G.players[0]||!G.players[0].mis||G.phase==='setup')return;G.players.forEach((p,i)=>{if(p.mis&&!p.mis.done&&MIS[p.mis.k]&&MIS[p.mis.k].f(i)){p.mis.done=true;p.hvp=(p.hvp||0)+1;log(`🎯 ${p.name} cumple su misión secreta: ${MIS[p.mis.k].t} (+1 punto)`);epicBanner('🎯 MISIÓN CUMPLIDA',esc(p.name)+' · '+MIS[p.mis.k].t+' · +1 punto',p.color);}});}
/* ---- IA con personalidad ---- */
const PERSONAS=[{n:'🏴‍☠️ Barbanegra',r:['¡Al abordaje!','Tus cartas ahora son mías.','El mar es de los valientes.']},{n:'🪙 Mercader Lucio',r:['Todo tiene un precio, amigo.','Un buen trato nunca se rechaza.','¡Negocio redondo!']},{n:'🏰 Lady Arquitecta',r:['Piedra a piedra se levanta un reino.','Admirad mis murallas.','Construir es vencer.']},{n:'🧙 El Viejo Sabio',r:['La paciencia es poder.','Todo estaba escrito.','Los dados nunca mienten.']},{n:'🐺 Lobo Gris',r:['Huelo el miedo.','Cazo de noche.','Nadie escapa del lobo.']},{n:'🌾 Granjera Elsa',r:['La tierra siempre da.','Cosecha a cosecha.','Mis campos, mi orgullo.']}];
function personaSay(i){const p=G.players[i];if(!p||!p.persona||PAD.on)return;const P=PERSONAS[p.persona-1];if(!P)return;let b=document.getElementById('sayb');if(!b){b=document.createElement('div');b.id='sayb';document.body.appendChild(b);}
  b.innerHTML=`<i class="dot" style="--pc:${p.color}"></i> <b>${esc(p.name)}</b> «${esc(P.r[Math.floor(Math.random()*P.r.length)])}»`;b.style.setProperty('--pc',p.color);b.className='';void b.offsetWidth;b.className='show';clearTimeout(b._t);b._t=setTimeout(()=>{b.className='';},3400);}
/* ---- temas de mapa ---- */
const THEMES={normal:{n:'Clásica',t:[1,1,1],sea:null},volcan:{n:'🌋 Volcánica',t:[.92,.72,.64],sea:'#2a2626'},hielo:{n:'❄️ Helada',t:[.9,1,1.14],sea:'#1c3a52'},oasis:{n:'🏜️ Desierto con oasis',t:[1.08,.97,.8],sea:'#1a5a66'}};
function themeTint(c){const t=(G&&XPS[G.opts&&G.opts.xp]||{}).tint;if(!t)return c;return c.clone().multiply(new THREE.Color(t[0],t[1],t[2]));}
/* ---- clima que afecta al juego ---- */
const WXFX={rain:'🌧️ Con lluvia, los campos dan +1 trigo',storm:'⛈️ Con tormenta, los puertos cierran (banco 4:1)',snow:'❄️ Con nieve, los prados no dan lana',fog:'🌫️ Con niebla, el ladrón no puede robar',clear:'',clouds:''};
/* ---- espectadores y pausa ---- */
function pauseCheck(){if(!G||!STANDALONE||G.phase==='over')return;if(G.paused){if(UI.pauseFor!==-9){UI.pauseFor=-9;pauseDraw();}return;}if(UI.pauseFor===-9){UI.pauseFor=null;pauseDraw();}const pi=G.current;if(isAI(pi)){if(UI.pauseFor!=null){UI.pauseFor=null;pauseDraw();}return;}
  G.seatPh=G.seatPh||{};const has=PADS.some(p=>p.presence.seat===pi);if(has)G.seatPh[pi]=1;
  const want=G.seatPh[pi]&&!has?pi:null;if(want!==UI.pauseFor){UI.pauseFor=want;pauseDraw();}}
function pauseDraw(){let o=document.getElementById('pauseo');if(UI.pauseFor==null){if(o)o.remove();return;}if(!o){o=document.createElement('div');o.id='pauseo';document.body.appendChild(o);}
  if(UI.pauseFor===-9){o.innerHTML='<div><div style="font-size:56px">⏸️</div><b>Partida en pausa</b><p>Id a por algo de beber. La isla espera.</p><div class="row"><button class="btn pri big" data-act="pausa">▶ Seguir</button></div></div>';return;}
  const p=G.players[UI.pauseFor];o.innerHTML=`<div><div style="font-size:46px">⏸️</div><b>Esperando a ${esc(p.name)}</b><p>Su móvil se ha desconectado. En cuanto vuelva a abrir el enlace o escanee el QR, la partida sigue.</p><div class="row"><button class="btn pri" data-act="sub" data-i="${UI.pauseFor}">🤖 Que siga un bot</button><button class="btn" data-act="seguiraqui" data-i="${UI.pauseFor}">Jugar aquí, sin el móvil</button></div></div>`;}
/* ---- farolas de noche ---- */
function lampsStep(){if(!G||!R3.sc||!THREE.SpriteMaterial)return;const key=G.verts.map(v=>v.owner===null?'.':v.owner).join('');
  if(key!==R3.lampKey){R3.lampKey=key;if(R3.lampG)R3.sc.remove(R3.lampG);const g=R3.lampG=new THREE.Group();R3.sc.add(g);
    if(!R3.lampT){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,214,140,1)');gr.addColorStop(.35,'rgba(255,170,70,.55)');gr.addColorStop(1,'rgba(255,140,40,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);R3.lampT=new THREE.CanvasTexture(c);}
    R3.lampM=R3.lampM||new THREE.SpriteMaterial({map:R3.lampT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0});
    G.verts.forEach(v=>{if(v.owner===null)return;const s=new THREE.Sprite(R3.lampM);const big=v.type==='c';s.scale.set(big?34:24,big?34:24,1);s.position.set(v.x,TY+(big?16:11),v.y);g.add(s);});}
  const n=Math.max(0,Math.min(1,((R3.wN||0)-.25)*1.6));if(R3.lampM)R3.lampM.opacity=n*(.82+.08*Math.sin(performance.now()/260));}

/* ===== colores claros por recurso (se distinguen de un vistazo) ===== */
const CLR={on:LS.get('colonos-clr',1)!==0,tex:{wood:'grass',sheep:'grass',wheat:'wheat',brick:'clay',ore:'rock',desert:'sand'},
  col:{wood:'#2f6b2a',sheep:'#8fe05a',wheat:'#ffd23a',brick:'#e0602e',ore:'#9aa3b4',desert:'#e8d39a'},s:{wood:.78,sheep:.72,wheat:.72,brick:.8,ore:.7,desert:.55}};
function clrMat(t,o){const m=new THREE.MeshStandardMaterial(o);if(!CLR.on||!CLR.col[t])return m;const tc=new THREE.Color(CLR.col[t]).convertSRGBToLinear(),ts=CLR.s[t];
  m.onBeforeCompile=sh=>{sh.uniforms.tintC={value:tc};sh.uniforms.tintS={value:ts};sh.fragmentShader='uniform vec3 tintC;uniform float tintS;\n'+sh.fragmentShader.replace('#include <map_fragment>','#ifdef USE_MAP\nvec4 texelColor=texture2D(map,vUv);texelColor=mapTexelToLinear(texelColor);float lu=dot(texelColor.rgb,vec3(.299,.587,.114));texelColor.rgb=mix(texelColor.rgb,tintC*(.45+1.6*lu),tintS);diffuseColor*=texelColor;\n#endif');};
  m.customProgramCacheKey=()=>'clr'+t;return m;}
/* ===== realismo: texturas PBR por terreno y luz real de un cielo HDR ===== */
const PTX={ok:false,tex:{},busy:false};
const PTMAP={sheep:'grass',wood:'forest',wheat:'wheat',brick:'clay',ore:'rock',desert:'sand'};
const PTTINT={grass:'#ffffff',forest:'#ffffff',wheat:'#dedede',clay:'#ffffff',rock:'#ffffff',sand:'#ffffff'};
function ptexInit(){if(PTX.busy||PTX.ok||typeof THREE==='undefined'||!R3.ren||!THREE.TextureLoader)return;const tx=assetGet('ptex',ptexInit);if(!tx)return;PTX.busy=true;let D;try{D=JSON.parse(tx);}catch(e){return;}
  if(D.sky)new THREE.TextureLoader().load(D.sky,t=>{try{t.encoding=THREE.sRGBEncoding;t.wrapS=THREE.RepeatWrapping;t.repeat.x=-1;R3.photoSky=new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide,depthWrite:false,fog:false});
    const e=t.clone();e.repeat.x=1;e.mapping=THREE.EquirectangularReflectionMapping;e.needsUpdate=true;const pm=new THREE.PMREMGenerator(R3.ren);R3.hdrEnv=pm.fromEquirectangular(e).texture;pm.dispose();R3.sig=null;try{if(G&&R3.on)renderBoard();}catch(x){}}catch(x){}});
  const ld=new THREE.TextureLoader(),names=Object.keys(D).filter(k=>k!=='hdr'&&k!=='sky'&&!/^(rock|leaf|bark)_n$/.test(k));let left=names.length;let an=4;try{an=Math.min([2,4,8][R3.q]||4,R3.ren.capabilities.getMaxAnisotropy());}catch(e){}
  names.forEach(k=>ld.load(D[k],t=>{t.wrapS=t.wrapT=/^wheat/.test(k)?THREE.MirroredRepeatWrapping:THREE.RepeatWrapping;t.repeat.set(/^(leaf|bark)/.test(k)?3:1.6,/^(leaf|bark)/.test(k)?3:1.6);t.anisotropy=an;if(/_c$/.test(k))t.encoding=THREE.sRGBEncoding;PTX.tex[k]=t;if(--left===0){PTX.ok=true;R3.sig=null;try{if(G&&R3.on)renderBoard();}catch(e){}}},undefined,()=>{if(--left===0&&Object.keys(PTX.tex).length){PTX.ok=true;R3.sig=null;try{if(G&&R3.on)renderBoard();}catch(e){}}}));
  if(D.hdr&&!D.sky&&THREE.EXRLoader){try{new THREE.EXRLoader().load(D.hdr,t=>{try{const pm=new THREE.PMREMGenerator(R3.ren);R3.hdrEnv=pm.fromEquirectangular(t).texture;t.dispose();pm.dispose();R3.sig=null;try{if(G&&R3.on)renderBoard();}catch(e){}}catch(e){}});}catch(e){}}}
/* ===== modelos 3D escaneados (árboles, rocas) ===== */
const MOD={ok:false,busy:false,m:{}};
function binOf(v){if(typeof v==='string'&&/^a\//.test(v))return fetch(v).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer();});try{return Promise.resolve(b64buf(v));}catch(e){return Promise.reject(e);}}
function b64buf(d){const b=atob(d.slice(d.indexOf(',')+1)),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer;}
function prepModel(root){root.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(root),parts=[];
  root.traverse(o=>{if(!o.isMesh)return;const g=o.geometry.clone();g.applyMatrix4(o.matrixWorld);g.translate(-(box.min.x+box.max.x)/2,-box.min.y,-(box.min.z+box.max.z)/2);
    const m=o.material;[m.map,m.normalMap].forEach(t=>{if(t)t.anisotropy=4;});m.envMap=R3.hdrEnv||null;m.envMapIntensity=.6;if(m.alphaTest>0||m.transparent){m.transparent=false;m.alphaTest=Math.max(.45,m.alphaTest||0);m.side=THREE.DoubleSide;}
    parts.push({g,m,leaf:m.alphaTest>0});});
  return {parts,h:Math.max(.01,box.max.y-box.min.y),w:Math.max(.01,box.max.x-box.min.x,box.max.z-box.min.z)};}
function instModel(md,list){if(!list.length)return [];return md.parts.map(p=>{const im=new THREE.InstancedMesh(p.g,p.m,list.length);list.forEach((t,i)=>im.setMatrixAt(i,MX(t.x,t.y,t.z,t.s,t.s,t.s,t.ry||0)));im.instanceMatrix.needsUpdate=true;im.castShadow=!p.leaf;im.receiveShadow=true;im.frustumCulled=false;return im;});}
function modInit(){if(MOD.busy||MOD.ok||typeof THREE==='undefined'||!THREE.GLTFLoader||!R3.ren)return;const tx=assetGet('pmod',modInit);if(!tx)return;MOD.busy=true;let D;try{D=JSON.parse(tx);}catch(e){return;}
  const ld=new THREE.GLTFLoader(),ks=Object.keys(D);let left=ks.length;const done=()=>{if(--left===0){MOD.ok=Object.keys(MOD.m).length>0;R3.sig=null;try{if(G&&R3.on)renderBoard();}catch(e){}}};
  ks.forEach(k=>{binOf(D[k]).then(ab=>{try{ld.parse(ab,'',g=>{try{MOD.m[k]=prepModel(g.scene);}catch(e){}done();},()=>done());}catch(e){done();}}).catch(()=>done());});}
/* recursos pesados: en la web se descargan aparte y solo en la tele */
const ASSET={};
function assetGet(id,cb){const el=document.getElementById(id);if(!el)return null;if(el.textContent.length>2)return el.textContent;const src=el.dataset&&el.dataset.src;if(!src)return null;
  if(!ASSET[id])ASSET[id]=fetch(src).then(r=>{if(!r.ok)throw 0;return r.text();}).then(t=>{el.textContent=t;return t;}).catch(()=>{ASSET[id]=null;return null;});
  if(cb)ASSET[id].then(t=>{if(t)cb();});return null;}
function assetPrefetch(){if(PAD.on||/^#(j|h)=/.test(location.hash))return;setTimeout(()=>{ptexInit();modInit();assetGet('smp');assetGet('nar',narWarm);},300);}
function narWarm(){setTimeout(async()=>{const R=narRaw(),ks=Object.keys(R).filter(k=>/^a\//.test(R[k]));for(const k of ks){try{await fetch(R[k],{priority:'low'});}catch(e){}await new Promise(r=>setTimeout(r,120));}},15000);}
function loadSamples(){
  if(SMP.loading||!SND.ctx)return;SMP.loading=true;
  const tx=assetGet('smp',()=>{SMP.loading=false;loadSamples();});if(!tx){SMP.loading=false;return;}
  let raw;try{raw=JSON.parse(tx);}catch(e){return;}
  const jobs=[];
  Object.keys(raw).forEach(k=>{SMP.buf[k]=[];Object.keys(raw[k]).forEach(n=>{jobs.push(new Promise(res=>{binOf(raw[k][n]).then(ab=>{
    SND.ctx.decodeAudioData(ab,b=>{SMP.buf[k].push({m:midiOf(n),b});res();},()=>res());}).catch(()=>res());}));});});
  Promise.all(jobs).then(()=>{SMP.ok=['bass','cello','harp','violin','horn'].every(k=>SMP.buf[k]&&SMP.buf[k].length);if(SMP.ok)audioPrefs();});
}
function smp(k,midi,t,vel,dur,att){
  const L=SMP.buf[k];if(!L||!L.length)return;let best=L[0];for(const s of L)if(Math.abs(s.m-midi)<Math.abs(best.m-midi))best=s;
  const C=SND.ctx,src=C.createBufferSource();src.buffer=best.b;const rate=Math.pow(2,(midi-best.m)/12);src.playbackRate.value=rate;
  const g=C.createGain();src.connect(g);g.connect(SND.mus);
  const a=att||.005,len=Math.max(a+.1,Math.min(dur,best.b.duration/rate-.02));
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vel,t+a);g.gain.setValueAtTime(vel,t+Math.max(a,len-.4));g.gain.linearRampToValueAtTime(.0001,t+len);
  src.start(t);src.stop(t+len+.05);
}
function taiko(t,v,f){
  const C=SND.ctx,o=C.createOscillator(),g=C.createGain();o.type='sine';o.frequency.setValueAtTime(f||105,t);o.frequency.exponentialRampToValueAtTime((f||105)*.4,t+.32);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.7);o.connect(g);g.connect(SND.mus);o.start(t);o.stop(t+.75);
  const s=C.createBufferSource();s.buffer=SND.noise;const fl=C.createBiquadFilter();fl.type='lowpass';fl.frequency.value=700;const ng=C.createGain();ng.gain.setValueAtTime(v*.45,t);ng.gain.exponentialRampToValueAtTime(.001,t+.18);s.connect(fl);fl.connect(ng);ng.connect(SND.mus);s.start(t,Math.random());s.stop(t+.2);
}
/* partitura en re menor: 8 acordes de 2 compases */
const CH=[[38,0],[34,1],[41,1],[36,1],[38,0],[43,0],[34,1],[45,1]];
const THEME=[[[0,62,4],[4,57,2],[6,62,2]],[[0,65,6],[6,64,2]],[[0,62,4],[4,65,4]],[[0,70,8]],[[0,69,4],[4,67,2],[6,65,2]],[[0,65,4],[4,69,4]],[[0,67,6],[6,64,2]],[[0,64,8]],
  [[0,62,4],[4,65,4]],[[0,69,8]],[[0,67,4],[4,70,4]],[[0,74,6],[6,72,2]],[[0,70,4],[4,69,2],[6,67,2]],[[0,65,8]],[[0,64,4],[4,61,4]],[[0,69,8]]];
const tones=(r,q)=>[r,r+(q?4:3),r+7];
function musLevel(){
  if(!G)return 1;if(G.phase==='setup')return 0;if(G.phase==='over')return 2;
  if(['robber','discard','steal'].includes(G.phase)||R3.drAtk||G.weather==='storm')return 3;
  const mx=Math.max(...G.players.map((p,i)=>totalVP(i)));
  if(mx>=(G.target||10)-2||(UI.epicUntil&&performance.now()<UI.epicUntil))return 2;
  if((R3.wN||0)>.6)return 0;return 1;
}
function epicMoment(ms){UI.epicUntil=performance.now()+(ms||14000);}
function musTick(){
  const C=SND.ctx;if(!C||C.state!=='running')return;
  if(!SMP.ok)return musTick0();
  if(!UI.mus||!UI.snd){SND.next=C.currentTime+.2;return;}
  const e8=60/74/2;if(SND.next<C.currentTime)SND.next=C.currentTime+.05;
  while(SND.next<C.currentTime+.7){
    const s=SND.step,pos=s%8,bar=Math.floor(s/8)%16,t=SND.next,ch=CH[Math.floor(bar/2)],T=tones(ch[0],ch[1]);
    if(pos===0)SND.L=musLevel();const L=SND.L;
    if(pos===0){[T[1]+24,T[2]+24].forEach(n=>smp('violin',n,t,L?.13:.09,4.4,.7));if(L>=2)smp('violin',T[0]+36,t,.08,4.2,.9);}
    if(L<=1||(L===2&&pos%4===0)){const ar=[T[0]+12,T[1]+12,T[2]+12,T[0]+24,T[2]+12,T[1]+24,T[0]+24,T[2]+24][pos];smp('harp',ar,t,L===0?.2:.15,2.2);}
    if(L>=1){const pat=[0,0,12,0,7,0,12,7][pos],acc=pos===0||pos===3||pos===6;smp('cello',ch[0]+pat,t,(acc?.24:.14)*(L===3?1.25:1),e8*1.6);}
    if(L>=1&&(pos===0||pos===4))smp('bass',ch[0]-12+(ch[0]<36?12:0),t,.32,e8*3.6);
    if(L===2){THEME[bar].forEach(n=>{if(n[0]===pos)smp('horn',n[1],t,.2,n[2]*e8+.3,.06);});if(pos===0&&bar%2===0)[ch[0],ch[0]+7].forEach(n=>smp('tbone',n,t,.14,3.6,.5));}
    if(L===0&&Math.floor(s/128)%2===1)THEME[bar].forEach(n=>{if(n[0]===pos)smp('flute',n[1]+12,t,.1,n[2]*e8+.2,.08);});
    if(L===3){if(pos===0||pos===3||pos===6)smp('tbone',ch[0]+(pos===6?7:0),t,.2,e8*2.4,.02);}
    if(L>=2){if(pos===0)taiko(t,.55);if(pos===4)taiko(t,.38,95);if(L===3&&(pos===3||pos===6))taiko(t,.42,120);if(pos===7&&bar%2===1){taiko(t,.3,130);taiko(t+e8/2,.34,125);}}
    SND.step++;SND.next+=e8;
  }
}
/* ---- narrador épico ---- */
const VOX={api:null,tried:false,fail:0,busy:0,voice:AUD.vv===2&&AUD.vox?AUD.vox:'locutor',devAt:0};
document.addEventListener('change',e=>{if(e.target&&e.target.id==='devv'){AUD.devv=e.target.value;pickVoice();saveAud();say('Soy la voz que narrará vuestra leyenda.',1);}});
function voxInit(){
  if(VOX.tried)return;VOX.tried=true;
  try{if(window.claude&&claude.use)claude.use('tts').then(t=>{if(!t)return;VOX.api=t;try{t.onState(s=>{if(s.state==='idle'){VOX.busy=0;duck(false);}else duck(true);});}catch(e){}}).catch(()=>{});}catch(e){}
}
function duck(on){if(!SND.ctx||!SND.mus)return;SND.mus.gain.setTargetAtTime(UI.mus&&UI.snd?(SMP.ok?.5:.17)*(on?.32:1):0,SND.ctx.currentTime,on?.15:.8);}
function cleanSay(m){let t=String(m);RES.forEach(r=>{t=t.split(RI[r].e).join(' '+RI[r].n.toLowerCase()+' ');});return t.replace(EMO,' ').replace(/\s+/g,' ').trim();}
function sayDev(t,force){
  if(!window.speechSynthesis)return;
  try{if(SAYQ>=2&&!force){speechSynthesis.cancel();SAYQ=0;}
    const u=new SpeechSynthesisUtterance(t);u.lang='es-ES';if(VOICE)u.voice=VOICE;u.rate=.9;u.pitch=VOICE&&FEMALE.test(VOICE.name)?.6:.82;u.volume=1;
    u.onstart=()=>duck(true);u.onend=u.onerror=()=>{SAYQ=Math.max(0,SAYQ-1);if(!SAYQ)duck(false);};SAYQ++;VOX.devAt=Date.now();speechSynthesis.speak(u);}catch(e){}
}
function say(m,force){
  if(!UI.snd||!UI.voz||window.__fast)return;const t=cleanSay(m);if(!t)return;
  if(VOX.voice==='locutor'){const k=narRev()[normT(m)];if(k)narPlay([k],force);return;}
  if(VOX.api&&VOX.voice!=='device'&&Date.now()>VOX.fail){
    try{
      if(VOX.busy>=3&&!force){VOX.api.stop();VOX.busy=0;}
      const o={voice:VOX.voice,language:'es',rate:.92};VOX.busy++;duck(true);
      const p=VOX.busy>1?VOX.api.add([Object.assign({text:t},o)]):VOX.api.speak(t,o);
      p.then(()=>{VOX.busy=Math.max(0,VOX.busy-1);if(!VOX.busy)duck(false);}).catch(e=>{VOX.busy=0;const c=e&&e.code;if(c==='rate_limited'||c==='not_granted'){VOX.fail=Date.now()+(c==='not_granted'?864e5:90000);sayDev(t);}else duck(false);});
      return;
    }catch(e){}
  }
  sayDev(t,force);
}
function epicLine(m){
  let x;
  if((x=/^🎲 (.+) saca (\d+)$/.exec(m)))return +x[2]===7?PICK(['¡Siete! El ladrón acecha entre las sombras.','¡Un siete! Que tiemblen quienes guardan demasiadas riquezas.']):PICK([`Los dados han hablado: ¡${x[2]}!`,`¡${x[2]}! Las tierras despiertan.`,`${x[1]} lanza los dados… ¡${x[2]}!`]);
  if((x=/^Turno de (.+)$/.exec(m)))return PICK([`Turno de ${x[1]}.`,`${x[1]}, la isla espera tu decisión.`,`Es la hora de ${x[1]}.`]);
  if((x=/^🏠 (.+) construye un poblado$/.exec(m))){epicMoment(9000);return PICK([`${x[1]} funda un nuevo poblado.`,`Nace un poblado bajo el estandarte de ${x[1]}.`]);}
  if((x=/^🏙️ (.+) mejora/.exec(m))){epicMoment();return PICK([`¡${x[1]} alza una ciudad! Sus murallas se ven desde el mar.`,`Las campanas repican: ${x[1]} tiene una nueva ciudad.`]);}
  if(/construye una carretera|carretera gratis/.test(m))return Math.random()<.2?PICK(['Se abre un nuevo camino.','El camino avanza.']):null;
  if((x=/^⛵ (.+) construye un barco$/.exec(m)))return `${x[1]} se hace a la mar.`;
  if((x=/^🥷 (.+) roba (.+) a (.+)$/.exec(m)))return PICK([`${x[1]} saquea a ${x[3]}.`,`${x[3]} pierde parte de su botín a manos de ${x[1]}.`]);
  if((x=/^🛣️ (.+) tiene el camino más largo/.exec(m))){epicMoment();return `¡${x[1]} conquista el camino más largo!`;}
  if((x=/^⚔️ (.+) tiene el ejército más grande/.exec(m))){epicMoment();return `¡El ejército de ${x[1]} es el más poderoso de la isla!`;}
  if((x=/^🏆 (.+) gana/.exec(m)))return `¡Gloria a ${x[1]}! Ha conquistado la isla.`;
  if((x=/^✨ (.+) juega (.+)$/.exec(m)))return `${x[1]} juega ${x[2]}.`;
  if(/^📜 Evento: /.test(m)){epicMoment();return 'Atención, colonos. '+m.replace(/^📜 Evento: /,'');}
  if(/^🐉/.test(m)){epicMoment(20000);return m;}
  if(/^🤝|^🔨|^📱🤝/.test(m))return 'Trato cerrado.';
  if(/^🏅/.test(m))return null;
  if(/^🏦|^🃏|recibe|descarta|mueve el ladrón|^🎲 \d+:|^El banco|^¡Nueva partida/.test(m))return null;
  return m;
}
function narr(m){if(VOX.voice==='locutor'){if(!UI.snd||!UI.voz)return;const ks=narKeys(m);if(ks)narPlay(ks);return;}const l=epicLine(m);if(l)say(l);}
/* ---- robustez ---- */
let ERRN=0,ERR3D=0;
function softFail(e,where){
  ERRN++;try{console.error('[colonos]',where,e);}catch(x){}
  if(ERRN<=20)toast('⚠️ Algo falló, pero la partida sigue');
}
addEventListener('error',e=>{if(e&&e.target&&e.target!==window)return;softFail(e.error||e.message,'global');});
addEventListener('unhandledrejection',e=>{try{e.preventDefault();}catch(x){}});

