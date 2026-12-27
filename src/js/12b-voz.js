/* ===================== NARRADOR: voz grabada, nombres de los jugadores y comentarios de la partida =====================
   Las frases están en herramientas/voz/guion.py. Todas las tomas van en un solo archivo; nar.json dice dónde empieza cada una. */
const NAR={i:null,f:null,ab:null,st:0,buf:{},q:[],busy:false,src:null,g:null,last:0,cur:null,bag:{},said:{}};
const HABLA=['Poco','Normal','Mucho'],habla=()=>AUD.hab==null?1:AUD.hab;
function narIdx(){if(NAR.i)return NAR.i;const tx=assetGet('nar',narIdx);if(!tx)return null;try{const d=JSON.parse(tx);NAR.i=d.i;NAR.f=d.f;}catch(e){}return NAR.i;}
function vozLoad(){if(NAR.st||PAD.on)return;if(!narIdx()){if(!vozLoad.t)vozLoad.t=setTimeout(()=>{vozLoad.t=0;vozLoad();},700);return;}NAR.st=1;binOf(NAR.f).then(ab=>{NAR.ab=ab;}).catch(()=>{setTimeout(()=>{NAR.st=0;vozLoad();},6000);});}
function narBuf(k){if(NAR.buf[k])return Promise.resolve(NAR.buf[k]);const r=NAR.i&&NAR.i[k];if(!r||!NAR.ab||!SND.ctx)return Promise.resolve(null);
  return new Promise(res=>{const p=SND.ctx.decodeAudioData(NAR.ab.slice(r[0],r[0]+r[1]),b=>{const ks=Object.keys(NAR.buf);if(ks.length>90)delete NAR.buf[ks[0]];NAR.buf[k]=b;res(b);},()=>res(null));if(p&&p.catch)p.catch(()=>res(null));});}
/* elige variante sin repetir hasta haberlas dicho todas */
function varia(g){const I=NAR.i||{};if(I[g])return g;let L=NAR.bag[g];if(!L||!L.length){const all=Object.keys(I).filter(k=>k.startsWith(g+'_')&&/^\d+$/.test(k.slice(g.length+1)));if(!all.length)return null;L=NAR.bag[g]=shuffle(all);if(L.length>1&&L[0]===NAR['u_'+g])L.push(L.shift());}const k=L.shift();NAR['u_'+g]=k;return k;}
/* el nombre de cada uno, si está grabado; si no, su color */
const clave=n=>String(n).replace(EMO,'').normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g,'');
const BNOM={barbanegra:'b_barbanegra',mercaderlucio:'b_lucio',ladyarquitecta:'b_arquitecta',elviejosabio:'b_sabio',lobogris:'b_lobo',granjeraelsa:'b_elsa'};
function nomK(i){const p=G&&G.players[i];if(!p)return null;const I=NAR.i||{},c=clave(p.name),w=clave(String(p.name).replace(EMO,'').trim().split(/[\s.\-_]+/)[0]);for(const k of [BNOM[c],'n_'+c,'n_'+w])if(k&&I[k])return k;return I['c_'+i]?'c_'+i:null;}
/* p: 3 imprescindible, 2 importante, 1 normal, 0 de relleno. seq: claves, grupos o números (= nombre del jugador) */
function narra(p,seq,o){
  o=o||{};if(!UI.snd||!UI.voz||window.__fast||VOX.voice!=='locutor'||PAD.on||!narIdx())return false;const h=habla();
  if(p<=0&&h===0||p===1&&h===0&&!o.siempre)return false;if(!audio())return false;vozLoad();
  const now=performance.now(),quiet=NAR.busy?0:now-NAR.last,ks=seq.map(x=>typeof x==='number'?nomK(x):varia(x));if(ks.some(k=>!k))return false;
  if(p<=0&&(NAR.busy||NAR.q.length||quiet<(h===2?1500:4500)))return false;
  if(p===1&&!o.siempre&&!NAR.busy&&quiet<(h===2?250:900)&&NAR.lp===1&&Math.random()<.35)return false;
  const it={ks,p,t:now,ttl:o.ttl||[1500,3200,9000,25000][p],o};
  if(p===3||p===2&&NAR.busy&&NAR.cur&&NAR.cur.p<=0){NAR.q=NAR.q.filter(q=>q.p>=2);if(NAR.busy&&NAR.cur&&NAR.cur.p<(p===3?2:1))narCut();}
  NAR.q.push(it);NAR.q.sort((a,b)=>b.p-a.p||a.t-b.t);if(NAR.q.length>3)NAR.q.length=3;if(!NAR.busy)narNext();return true;
}
function narCut(){try{if(NAR.src&&NAR.g){const t=SND.ctx.currentTime;NAR.g.gain.setTargetAtTime(0,t,.03);NAR.src.stop(t+.12);}NAR.cut=1;}catch(e){}}
function narStop(){NAR.q=[];narCut();try{window.speechSynthesis&&speechSynthesis.cancel();}catch(e){}}
async function narNext(){
  let it=null;const now=performance.now();while(NAR.q.length){const x=NAR.q.shift();if(now-x.t<x.ttl){it=x;break;}}
  if(!it||!(UI.snd&&UI.voz)){NAR.busy=false;NAR.cur=null;duck(false);return;}
  NAR.busy=true;NAR.cur=it;NAR.cut=0;NAR.lp=it.p;duck(true);narHist(it.ks);
  try{const bs=await Promise.all(it.ks.map(narBuf));
    for(let i=0;i<bs.length;i++){const b=bs[i];if(!b||NAR.cut||!(UI.snd&&UI.voz))break;
      await new Promise(res=>{let done=false;const fin=()=>{if(!done){done=true;res();}};const C=SND.ctx,s=C.createBufferSource(),g=C.createGain();s.buffer=b;s.connect(g);g.connect(SND.narG);NAR.src=s;NAR.g=g;s.onended=fin;s.start(C.currentTime+(i?.07:.02));setTimeout(fin,(b.duration+.5)*1000);});}}catch(e){}
  NAR.src=null;NAR.last=performance.now();setTimeout(narNext,it.p>=2?160:90);
}
function narHist(ks){(NAR.h=NAR.h||[]).push(ks.join('+'));if(NAR.h.length>300)NAR.h.shift();}
/* frases sueltas del juego: con la voz grabada van por clave; con las demás voces, el texto */
function voz(k,txt,p){if(VOX.voice==='locutor'){narra(p==null?2:p,Array.isArray(k)?k:[k],{siempre:1});return;}if(txt)say(txt,p===3?1:0);}
const PIX=n=>G?G.players.findIndex(p=>p.name===n):-1,suer=p=>Math.random()<p;
const RK={'🌲':'wood','🧱':'brick','🐑':'sheep','🌾':'wheat','⛰️':'ore'};
/* cuánto va a repartir un número: para comentar la tirada antes de que se vean las cartas */
function reparto(n){const T=G.players.map(()=>0);G.hexes.forEach(h=>{if(h.num!==n||h.id===G.robber)return;G.verts.forEach(v=>{if(v.owner==null||!v.hexes.includes(h.id))return;T[v.owner]+=v.type==='c'?2:1;});});return T;}
function narDado(i,n){
  const L=NAR.dados=(NAR.dados||[]).slice(-7),rep=L[L.length-1]===n;L.push(n);
  if(n===7){NAR.s7=(NAR.s7||0);const dos=L.slice(-4,-1).includes(7);narra(2,[dos&&suer(.7)?'siete2':'siete'],{ttl:4000});if(G.players.some((p,j)=>cardCount(p)>handLimit(j)))setTimeout(()=>narra(1,['descarta'],{ttl:5000}),1200);return;}
  if((G.opts&&+G.opts.ritmo||0)===2&&isAI(G.current)){if(suer(.3))narra(0,['num_'+n]);return;}
  const T=reparto(n),tot=T.reduce((a,b)=>a+b,0),mx=Math.max(...T),j=T.indexOf(mx),s=['num_'+n];
  if(rep&&suer(.8))s.push('rep');else if(!tot&&suer(.55))s.push('nada');else if(mx>=4&&T.filter(x=>x===mx).length===1&&suer(.65))s.push(j,'mucho');else if((n===2||n===12)&&suer(.5))s.push('raro');else if(suer(habla()===2?.3:.12))s.push('normal');
  narra(1,s,{siempre:habla()>0,ttl:2600});
}
/* lee el diario de la partida y decide qué contar */
function narDiario(m){
  let x,i,j;const de=r=>(x=r.exec(m))&&(i=PIX(x[1]))>=0;
  if(de(/^🎲 (.+) saca (\d+)$/))return narDado(i,+x[2]);
  if(de(/^Turno de (.+)$/)){NAR.tk=Date.now();NAR.pens=0;if(isAI(i))return suer(.18)&&narra(0,[i]);return narra(1,suer(.45)?[i,'turno']:[i],{siempre:1,ttl:2600});}
  if(de(/^🏠 (.+) construye un poblado$/)){if(G.phase==='setup')return;sfx('poblado');return narra(1,[i,'poblado'],{siempre:!isAI(i),ttl:5000});}
  if(de(/^🏙️ (.+) mejora/)){epicMoment();if(G.verts.filter(v=>v.type==='c').length===1)return narra(2,['ciudad1',i]);return narra(2,[i,'ciudad']);}
  if(/construye una carretera|carretera gratis/.test(m))return G.phase!=='setup'&&suer(.16)&&narra(0,['via']);
  if(de(/^⛵ (.+) construye un barco$/))return suer(.6)&&narra(1,[i,'barco']);
  if(x=/^🥷 (.+) roba .+ a (.+)$/.exec(m)){i=PIX(x[1]);j=PIX(x[2]);if(i<0||j<0)return;const k=i+'-'+j,R=NAR.rob=NAR.rob||{};R[k]=(R[k]||0)+1;return R[k]>=3&&suer(.7)?narra(1,[i,'rival',j],{siempre:1}):suer(.5)?narra(1,[i,'robo',j],{siempre:1,ttl:4500}):narra(1,[j,'robado'],{ttl:4500});}
  if(de(/^🛣️ (.+) tiene el camino más largo/)){epicMoment();j=NAR.lr;NAR.lr=i;return j!=null&&j!==i&&G.players[j]?narra(2,[i,'largoq',j]):narra(2,[i,'largo']);}
  if(de(/^⚔️ (.+) tiene el ejército más grande/)){epicMoment();j=NAR.la;NAR.la=i;return j!=null&&j!==i&&G.players[j]?narra(2,[i,'ejerq',j]):narra(2,[i,'ejer']);}
  if(/^🏆 El equipo/.test(m))return narra(3,['gana','equipo']);
  if(de(/^🏆 (.+) gana/))return narFin(i);
  if(de(/^✨ (.+) juega (.+)$/)){const k=Object.keys(DEVN).find(k=>DEVN[k].n===x[2]);return k==='knight'?narra(1,[i,'cab']):/road/i.test(k||'')?narra(1,[i,'dosvias']):/plenty|year/i.test(k||'')?narra(1,[i,'abund']):/mono/i.test(k||'')?narra(2,[i,'mono']):0;}
  if(x=/^💰 (.+) se lleva \d+ (\S+)/.exec(m)){const k=Object.keys(RI).find(r=>RI[r].e===x[2]);return k&&narra(2,['todo_'+k]);}
  if(de(/^🃏 (.+) compra una carta/))return suer(.35)&&narra(0,[i,'compra']);
  if(/^📜 Evento: /.test(m)&&G.ev){epicMoment();return narra(2,['ev_'+G.ev]);}
  if(/^🐉/.test(m)){const d=/despierta/.test(m);if(!d)MUS.war=performance.now()+48000;epicMoment(d?12000:20000);return narra(3,[d?'dragon':/resiste/.test(m)?'dragonv':'dragond']);}
  if(/^🤝|^🔨|^📱🤝/.test(m)){sfx('trato');return suer(.7)&&narra(1,['trato']);}
  if(/^🏦/.test(m))return suer(.12)&&narra(0,['banco']);
  if(de(/^🎯 (.+) cumple su misión/))return narra(2,[i,'mision']);
  if(de(/^🤖 Un bot juega por (.+) hasta/))return narra(2,[i,'relevo']);
  if(de(/^🙋 (.+) vuelve a jugar/))return narra(2,[i,'vuelve']);
  if(/^¡Empieza la partida!/.test(m)){sfx('inicio');return narra(2,['empieza']);}
  return narXp(m,de);
}
/* expansiones */
function narXp(m,de){let i;const x=r=>{const y=r.exec(m);return y&&(i=PIX(y[1]))>=0;};
  if(/se traga una casilla/.test(m)){sfx('trueno');return narra(2,['hunde']);}
  if(x(/^🧭 (.+) descubre/))return narra(2,[i,'descubre']);
  if(/explora el mar: solo agua/.test(m))return suer(.5)&&narra(1,['mar']);
  if(x(/^💰 ¡(.+) encuentra un cofre/)){sfx('tesoro');return narra(2,[i,'cofre']);}
  if(x(/^🗺️ ¡(.+) encuentra un mapa/)){sfx('tesoro');return narra(2,[i,'mapa']);}
  if(x(/^👑 ¡(.+) encuentra la corona/)){sfx('tesoro');return narra(2,[i,'corona']);}
  if(x(/^🎣 (.+) paga 2 .* echa al ladrón/))return narra(1,[i,'pezladron'],{siempre:1});
  if(x(/^⚔️ (.+) recluta un caballero/))return narra(2,[i,'expulsa']);
  if(x(/^🛢️ (.+) refina petróleo/))return narra(1,[i,'refina']);
  if(x(/^🌱 (.+) guarda petróleo/))return narra(1,[i,'guarda']);
  if(x(/^🦴 (.+) descubre /)){const k=(ADV.find(a=>m.includes(a[1]))||[])[0];return k&&narra(2,[i,'av_'+k]);}
  if(/^☄️|meteorito cae/.test(m)){sfx('trueno');return narra(2,['meteoro']);}
  if(/nave alien/i.test(m))return narra(2,['nave']);
  if(/Papá Noel/i.test(m))return narra(2,['noel']);
  if(/lava (rebaja|destruye)/.test(m)){sfx('dragon');const y=/(?:ciudad|poblado) de ([^!]+)!/.exec(m),j=y?PIX(y[1]):-1;MUS.spike=performance.now()+15000;return j>=0&&narra(2,[j,/rebaja/.test(m)?'lavac':'lavap']);}
  if(/volcán ruge/i.test(m))return narra(1,['volcan']);
  if(/bárbaros conquistan/.test(m)){MUS.war=performance.now()+45000;return narra(2,['barb3']);}
  if(/^⚔️ Desembarcan bárbaros/.test(m))return suer((G.round||0)<=1?1:.35)&&narra(1,['barbaros']);
  if(/caravana/i.test(m))return suer(.25)&&narra(0,['caravana']);
  if(/^🐟|^🎣.*🐟/.test(m))return suer(.12)&&narra(0,['pesca']);
  const w=Object.keys(WX).find(k=>m.endsWith(WX[k].say));if(w){if(w==='storm')sfx('trueno');return narra(1,['wx_'+w],{siempre:habla()>0,ttl:7000});}
}
function narFin(i){const V=G.players.map((p,j)=>totalVP(j)),s=V.slice().sort((a,b)=>b-a);const u=suer(.5)?['gana',i,'ganab']:['gana',i];narra(3,u);const c=s[0]-(s[1]||0)<=1?'justo':s[0]-(s[1]||0)>=4?'paliza':(G.round||0)>=22?'larga':null;if(c)setTimeout(()=>narra(2,[c],{ttl:15000}),900);}
/* lo que pasa en la mesa: cabeza, punto de partido, remontadas, quien no cobra */
function narMesa(){
  if(!G||G.phase==='over'||G.phase==='setup'||G.phase==='order'||!G.players)return;const N=NAR.said.id===G.id?NAR.said:(NAR.said={id:G.id,u:{},d:{},e:{},r:{},seco:{},lead:null,lr:0,col:0});
  const V=G.players.map((p,j)=>totalVP(j)-(p.vpCards||0)),T=G.target||10,mx=Math.max(...V),mn=Math.min(...V),L=V.map((v,j)=>v===mx?j:-1).filter(j=>j>=0),r=G.round||0;
  V.forEach((v,j)=>{if(v===T-1&&!N.u[j]){N.u[j]=1;MUS.spike=performance.now()+12000;narra(2,[j,'auno']);}else if(v===T-2&&!N.d[j]&&!N.u[j]){N.d[j]=1;narra(1,[j,'ados'],{siempre:1,ttl:6000});}});
  if(L.length===1&&L[0]!==N.lead){const old=N.lead;N.lead=L[0];if(old!=null&&r>=3&&r-N.lr>=2&&mx<T-1){N.lr=r;sfx('lider');narra(1,[L[0],'lider'],{siempre:1,ttl:6000});}}
  if(r>=4&&L.length===1){const seg=V.slice().sort((a,b)=>b-a)[1];if(mx-seg>=3&&!N.e[L[0]]){N.e[L[0]]=1;narra(1,[L[0],'escapa'],{ttl:6000});}}
  V.forEach((v,j)=>{if(v===mn&&mx-v>=4)N.r[j]=1;else if(N.r[j]===1&&mx-v<=1){N.r[j]=2;narra(1,[j,'remonta'],{siempre:1,ttl:6000});}});
  if(G.st&&G.st.dry)G.st.dry.forEach((d,j)=>{if(d===5&&!N.seco[j]){N.seco[j]=1;narra(1,[j,'seco'],{ttl:6000});}});
}
function narRonda(){if(!G)return;const r=G.round,k='ronda_'+r,V=G.players.map((p,j)=>totalVP(j)-(p.vpCards||0)),mx=Math.max(...V),L=V.map((v,j)=>v===mx?j:-1).filter(j=>j>=0);
  if([5,10,15,20].includes(r))setTimeout(()=>{if(L.length===1)narra(1,[k,L[0]],{siempre:1,ttl:9000});else narra(1,['empate'],{ttl:9000});},400);
  else if(r===12||r===17){const mn=Math.min(...V),C=V.map((v,j)=>v===mn?j:-1).filter(j=>j>=0);if(C.length===1&&mx-mn>=3)setTimeout(()=>narra(0,[C[0],'cola']),400);}}
/* silencios largos: alguien piensa, o un cuento de la isla */
setInterval(()=>{try{
  if(!G||PAD.on||G.paused||!UI.voz||!UI.snd||NAR.busy||VOX.voice!=='locutor'||habla()===0||['order','setup','over'].includes(G.phase)||document.visibilityState==='hidden')return;const now=performance.now(),q=now-NAR.last,t=turnSecs();
  if(!isAI(G.current)&&t>=(habla()===2?55:85)&&!NAR.pens&&q>15000&&['main','roll'].includes(G.phase)){NAR.pens=1;if(now-(NAR.lpens||-1e9)>200000){NAR.lpens=now;narra(1,[G.current,'piensa'],{siempre:1});}return;}
  if(q>(habla()===2?35000:60000)&&now-(NAR.lcue||0)>(habla()===2?120000:300000)&&(G.round||0)>=2){NAR.lcue=now;narra(0,['cuento']);}
}catch(e){}},2500);
function narr(m){if(VOX.voice==='locutor'){if(UI.snd&&UI.voz)try{narDiario(m);clearTimeout(NAR.tm);NAR.tm=setTimeout(()=>{try{narMesa();}catch(e){}},700);}catch(e){}return;}const l=epicLine(m);if(l)say(l);}
