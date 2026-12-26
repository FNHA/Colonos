/* ===================== EXPANSIONES TEMÁTICAS ===================== */
const XPS={
  normal:{n:'Normal',e:'🎲',d:'Las reglas de siempre.'},
  fish:{n:'Pescadores',e:'🎣',tok:'🐟',d:'Los poblados y ciudades de la costa pescan cuando sale 2, 3, 4, 10, 11 o 12. El pescado se canjea por ventajas.',tint:[.94,1,1.06],sea:'#145a78',r:["Cuando salen los dados 2, 3, 4, 10, 11 o 12, cada poblado de la costa pesca 1 🐟 y cada ciudad de la costa 2 🐟.", "En tu turno puedes canjear el pescado: 2 🐟 echan al ladrón al desierto, 4 🐟 dan el recurso que menos tienes, 5 🐟 una carretera gratis y 7 🐟 una carta de desarrollo.", "Los botones de canje salen en el panel de tu turno y en tu móvil."]},
  rivers:{n:'Los dos ríos',e:'🌉',tok:'🪙',d:'Dos ríos cruzan la isla. Quien cobra con un edificio junto a un río gana una moneda. El más rico (4 o más) suma 1 punto.',r:["Dos ríos cruzan la isla de costa a costa.", "Cada vez que un poblado o ciudad junto a un río cobra recursos, su dueño gana además 1 🪙 moneda.", "En tu turno, 3 🪙 se cambian por el recurso que menos tienes.", "Quien tenga más monedas (mínimo 4) suma 1 ⭐."]},
  caravan:{n:'Caravanas del desierto',e:'🐪',d:'Cada ronda la caravana avanza desde el oasis. Las carreteras junto a camellos cuentan doble para la carretera más larga y sus vecinos reciben lana o trigo.',tint:[1.07,.97,.82],sea:'#1a5a66',r:["La caravana sale del oasis 🌴 y cada ronda avanza un tramo, hasta 14 camellos. El cartel 🐪 Caravana marca por dónde va la cabeza.", "Si la caravana pasa junto a tu poblado o ciudad, recibes lana o trigo.", "Tus carreteras en tramos con camello cuentan doble para la carretera más larga."]},
  barb:{n:'Invasión bárbara',e:'⚔️',tok:'🏅',d:'Cada ronda desembarcan bárbaros en la costa. Con 3 bárbaros una casilla deja de producir. Recluta caballeros para echarlos: cada 3 trofeos valen 1 punto.',r:["Cada ronda desembarcan bárbaros en una casilla de la costa (2 por ronda si sois más de 4). Las casillas invadidas se ven con un marco rojo, un estandarte y un cartel ⚔️ con el número de bárbaros.", "Con 3 bárbaros (⛔ 3/3) la casilla deja de producir.", "En tu turno, un caballero por 🐑 + 🌾 + ⛰️ expulsa a todos los bárbaros de una casilla junto a tus edificios. Ganas 1 🏅 por bárbaro y cada 3 🏅 valen 1 ⭐."]},
  pirates:{n:'Piratas y tesoros',e:'🏴‍☠️',d:'Islas ocultas que se descubren con barcos y carreteras. Algunas esconden tesoros: recursos, cartas o un punto.',r:["Se juega en el mapa de exploración: hay islas ocultas que se descubren al llegar con barcos y carreteras.", "Al descubrir tierra puede salir un tesoro: un cofre con 3 recursos, un mapa con una carta de desarrollo o la corona pirata, que vale 1 ⭐."]},
  oil:{n:'Petróleo',e:'🛢️',tok:'🛢️',d:'Los pozos dan petróleo. Refinarlo da 2 recursos pero contamina: a 6, 12 y 18 de contaminación el mar se traga una casilla. Guardarlo protege la isla y el mayor guardián suma 1 punto.',r:["Las casillas con torre 🛢️ son pozos: cuando sale su número, cada poblado al lado gana 1 🛢️ y cada ciudad 2 🛢️.", "Refinar 1 🛢️ da 2 recursos pero sube la contaminación ☁️. Con 6, 12 y 18 el mar se traga una casilla de costa para siempre.", "Guardar 2 🛢️ bajo tierra te da 1 punto de guardián 🌱. Quien tenga más (mínimo 2) suma 1 ⭐."]},
  volcano:{n:'Isla volcánica',e:'🌋',d:'El volcán tiene número. Cuando sale, sus vecinos reciben oro (el recurso que menos tienen), pero la lava puede destruir un poblado o rebajar una ciudad.',tint:[.93,.76,.68],sea:'#2a2626',r:["El desierto es un volcán con número. Cuando sale, cada poblado al lado recibe 1 de oro (el recurso que menos tiene) y cada ciudad 2.", "Pero la lava cae en una esquina al azar del volcán: si hay una ciudad se rebaja a poblado y si hay un poblado se destruye."]},
  stone:{n:'Edad de piedra',e:'🦴',d:'Hay 4 avances: fuego, rueda, agricultura y escritura. Quien descubre primero cada uno suma 1 punto. El fuego sube a 9 el límite de cartas con el 7.',tint:[1.03,.93,.8],r:["Hay 4 avances: 🔥 Fuego (2 🌲 + 1 🧱), 🛞 Rueda (🌲 + 🧱 + ⛰️), 🌾 Agricultura (2 🌾 + 1 🐑) y ✍️ Escritura (2 ⛰️ + 1 🌾).", "Cada avance solo lo puede descubrir un jugador y vale 1 ⭐.", "Quien tenga el fuego descarta con un 7 solo si tiene más de 9 cartas."]},
  space:{n:'Colonos del espacio',e:'🚀',d:'Noche estrellada siempre. Algunas rondas llega una nave alienígena con regalos o cae un meteorito que bloquea una casilla esa ronda.',tint:[.7,.84,1],sea:'#070a1e',r:["La isla flota en el espacio, entre planetas y asteroides.", "Al empezar algunas rondas llega una nave alienígena 👽 que regala un recurso a cada jugador, o cae un meteorito ☄️ que bloquea una casilla esa ronda (se ve el cráter ardiendo)."]},
  xmas:{n:'Navidad en la isla',e:'🎄',d:'Isla nevada al atardecer con las luces encendidas. Algunas rondas llega Papá Noel y todos reciben un regalo.',tint:[.93,1,1.1],sea:'#1c3a52',r:["La isla es un belén al atardecer, con el portal, la estrella, los Reyes Magos y luces de colores.", "Al empezar algunas rondas llega Papá Noel 🎅 y cada jugador recibe un recurso de regalo.", "Las ovejas no sufren con la nieve en esta expansión."]}
};
const ADV=[['fire','🔥 Fuego',{wood:2,brick:1}],['wheel','🛞 Rueda',{wood:1,brick:1,ore:1}],['farm','🌾 Agricultura',{wheat:2,sheep:1}],['write','✍️ Escritura',{ore:2,wheat:1}]];
function XP(){return (G&&G.xp&&XPS[G.xp])||XPS.normal;}
function xpOn(k){return !!(G&&G.xp===k);}
function xpLand(){return G.hexes.filter(h=>isLand(h));}
function xpCoastV(id){const v=G.verts[id];return v.hexes.filter(h=>isLand(G.hexes[h])).length<3;}
function xpCoastHex(h){return h.v.some(id=>xpCoastV(id));}
function xpLeast(p){return RES.filter(r=>bankHas(r)>0).sort((a,b)=>p.res[a]-p.res[b])[0];}
function xpGive(pi,n){const p=G.players[pi],got=[];for(let i=0;i<n;i++){const r=xpLeast(p);if(!r)break;p.res[r]++;got.push(RI[r].e);}return got;}
function xpRand(pi){const ok=RES.filter(r=>bankHas(r)>0);if(!ok.length)return '';const r=ok[Math.floor(Math.random()*ok.length)];G.players[pi].res[r]++;return RI[r].e;}
function handLimit(i){return xpOn('stone')&&G.adv&&G.adv.fire===i?9:7;}

/* preparación del tablero según la expansión */
function xpSetup(){
  G.xp=(G.opts&&G.opts.xp)||'normal';
  G.players.forEach(p=>{p.tok=0;p.troph=0;p.green=0;p.tvp=0;});
  G.poll=0;G.camels=[];G.adv={};G.meteor=null;
  const L=xpLand();
  if(xpOn('rivers')){
    const inner=e=>e.hexes.length===2&&e.hexes.every(id=>isLand(G.hexes[id]));
    const coast=G.verts.filter(v=>v.hexes.some(id=>isLand(G.hexes[id]))&&xpCoastV(v.id)).map(v=>v.id);
    const path=(a,b)=>{const prev={};prev[a]=-1;const q=[a];while(q.length){const v=q.shift();if(v===b)break;for(const ei of G.verts[v].edges){const E=G.edges[ei],w=E.a===v?E.b:E.a;if(w in prev||E.river)continue;if(!inner(E)&&w!==b&&v!==a)continue;prev[w]=ei;q.push(w);}}
      if(!(b in prev))return [];const out=[];let v=b;while(prev[v]!==-1){const ei=prev[v];out.push(ei);const E=G.edges[ei];v=E.a===v?E.b:E.a;}return out;};
    for(let r=0;r<2;r++){let best=[];for(let t=0;t<60;t++){const a=coast[Math.floor(Math.random()*coast.length)],b=coast[Math.floor(Math.random()*coast.length)];
      if(Math.hypot(G.verts[a].x-G.verts[b].x,G.verts[a].y-G.verts[b].y)<(G.ext||214)*1.15)continue;const p=path(a,b);if(p.length>best.length)best=p;}
      best.forEach(ei=>{G.edges[ei].river=1;});}
  }
  if(xpOn('caravan')){const d=L.find(h=>h.terrain==='desert');G.oasis=d?d.id:L[Math.floor(L.length/2)].id;}
  if(xpOn('oil')){const c=L.filter(h=>h.terrain!=='desert'&&h.num).sort(()=>Math.random()-.5);c.slice(0,Math.max(3,Math.round(L.length/6))).forEach(h=>h.oil=1);}
  if(xpOn('volcano')){L.filter(h=>h.terrain==='desert').forEach(h=>{h.volc=1;h.num=[3,4,10,11][Math.floor(Math.random()*4)];});
    const v=L.find(h=>h.volc);if(v&&G.robber===v.id){const o=L.filter(h=>!h.volc&&h.num!==6&&h.num!==8);if(o.length)G.robber=o[Math.floor(Math.random()*o.length)].id;}}
  if(xpOn('xmas'))G.weather='snow';
}

/* producción extra tras cada tirada */
function xpProd(n){
  if(!G||G.xp==='normal')return;const msg=[];
  if(xpOn('fish')&&[2,3,4,10,11,12].includes(n)){const got={};G.verts.forEach(v=>{if(v.owner===null||!xpCoastV(v.id))return;if(!v.hexes.some(h=>isLand(G.hexes[h])))return;const a=v.type==='c'?2:1;G.players[v.owner].tok+=a;got[v.owner]=(got[v.owner]||0)+a;});
    Object.keys(got).forEach(i=>msg.push(`${G.players[i].name} 🐟${got[i]}`));if(msg.length)msg.unshift('🎣 Pesca:');}
  G.hexes.forEach(h=>{if(h.num!==n||h.id===G.robber||h.flood||h.id===G.meteor||(h.barb||0)>=3)return;
    if(xpOn('rivers')){h.v.forEach(vid=>{const v=G.verts[vid];if(v.owner===null||!v.edges.some(e=>G.edges[e].river))return;G.players[v.owner].tok++;msg.push(`🪙 ${G.players[v.owner].name}`);});}
    if(xpOn('oil')&&h.oil){h.v.forEach(vid=>{const v=G.verts[vid];if(v.owner===null)return;const a=v.type==='c'?2:1;G.players[v.owner].tok+=a;msg.push(`🛢️ ${G.players[v.owner].name} +${a}`);});}
    if(xpOn('volcano')&&h.volc){
      h.v.forEach(vid=>{const v=G.verts[vid];if(v.owner===null)return;const g=xpGive(v.owner,v.type==='c'?2:1);if(g.length)msg.push(`🌋 oro para ${G.players[v.owner].name} ${g.join('')}`);});
      const hit=G.verts[h.v[Math.floor(Math.random()*h.v.length)]];
      if(hit.owner!==null){const p=G.players[hit.owner];if(hit.type==='c'){hit.type='s';p.pieces.city++;p.pieces.settlement--;msg.push(`🔥 ¡La lava rebaja la ciudad de ${p.name}!`);}else{hit.owner=null;hit.type=null;p.pieces.settlement++;msg.push(`🔥 ¡La lava destruye un poblado de ${p.name}!`);}sfx('dragon');R3.sig=null;}
      else msg.push('🌋 El volcán ruge, pero la lava no alcanza a nadie');}
  });
  if(msg.length){const m=msg.join(' · ');log(m);toast(m);}
}

/* efectos al empezar cada ronda */
function xpRound(){
  if(!G||G.xp==='normal')return;const L=xpLand();G.meteor=null;
  if(xpOn('barb')){const n=G.players.length>4?2:1;for(let k=0;k<n;k++){const c=L.filter(h=>xpCoastHex(h)&&(h.barb||0)<3&&h.terrain!=='desert');if(!c.length)break;const h=c[Math.floor(Math.random()*c.length)];h.barb=(h.barb||0)+1;
    const m=h.barb>=3?`⚔️ ¡Los bárbaros conquistan una casilla de ${RI[h.terrain]?RI[h.terrain].n.toLowerCase():'la isla'} (${h.num})! No producirá hasta que la liberéis`:`⚔️ Desembarcan bárbaros junto a la casilla ${h.num||''} (${h.barb}/3)`;log(m);toast(m);}}
  if(xpOn('caravan')&&G.camels.length<14){const oz=G.hexes[G.oasis];const dist=ei=>{const E=G.edges[ei],a=G.verts[E.a],b=G.verts[E.b];return Math.hypot((a.x+b.x)/2-oz.x,(a.y+b.y)/2-oz.y);};
    let cand=[];if(!G.camels.length)oz.v.forEach(vid=>G.verts[vid].edges.forEach(e=>{if(!G.edges[e].hexes.includes(oz.id))cand.push(e);}));
    else{const last=G.edges[G.camels[G.camels.length-1]];[last.a,last.b].forEach(vid=>G.verts[vid].edges.forEach(e=>{if(!G.camels.includes(e)&&dist(e)>dist(G.camels[G.camels.length-1])-2&&G.edges[e].hexes.some(id=>isLand(G.hexes[id])))cand.push(e);}));}
    cand=cand.filter(e=>!G.camels.includes(e));
    if(cand.length){const e=cand[Math.floor(Math.random()*cand.length)];G.camels.push(e);G.edges[e].camel=1;const E=G.edges[e];const who=[];[E.a,E.b].forEach(vid=>{const v=G.verts[vid];if(v.owner!==null){const r=G.round%2?'sheep':'wheat';if(bankHas(r)>0){G.players[v.owner].res[r]++;who.push(G.players[v.owner].name+' '+RI[r].e);}}});
      const m='🐪 La caravana avanza'+(who.length?': '+who.join(' · '):'');log(m);toast(m);updateAwards();}}
  if(xpOn('space')&&Math.random()<.35){if(Math.random()<.5){const g=G.players.map((p,i)=>p.name+' '+xpRand(i));const m='👽 Llega una nave alienígena con regalos: '+g.join(' · ');log(m);toast(m);}
    else{const c=L.filter(h=>h.num&&h.id!==G.robber);if(c.length){const h=c[Math.floor(Math.random()*c.length)];G.meteor=h.id;const m=`☄️ Un meteorito cae en la casilla ${h.num}: esta ronda no produce`;log(m);toast(m);}}}
  if(xpOn('xmas')){G.weather=Math.random()<.65?'snow':'clear';if(Math.random()<.4){const g=G.players.map((p,i)=>p.name+' '+xpRand(i));const m='🎅 ¡Papá Noel reparte regalos! '+g.join(' · ');log(m);toast(m);sfx('ach');}}
}

/* puntos extra de la expansión */
function xpVP(i){
  if(!G||!G.xp||G.xp==='normal')return 0;const p=G.players[i];let n=0;
  const lead=(f,min)=>{const v=f(p);if(v<min)return 0;return G.players.every((q,j)=>j===i||f(q)<v)?1:0;};
  if(xpOn('rivers'))n+=lead(q=>q.tok||0,4);
  if(xpOn('barb'))n+=Math.floor((p.troph||0)/3);
  if(xpOn('pirates'))n+=p.tvp||0;
  if(xpOn('oil'))n+=lead(q=>q.green||0,2);
  if(xpOn('stone'))n+=Object.values(G.adv||{}).filter(x=>x===i).length;
  return n;
}

/* acciones propias de cada expansión */
function xpBarbTarget(pi){let best=null;G.hexes.forEach(h=>{if(!(h.barb>0))return;if(!h.v.some(v=>G.verts[v].owner===pi))return;if(!best||h.barb>best.barb)best=h;});return best;}
function xpActs(pi){
  if(!G||G.xp==='normal')return [];const p=G.players[pi],main=G.phase==='main'&&pi===G.current,t=p.tok||0,A=[];
  if(xpOn('fish')){const des=G.hexes.find(h=>h.terrain==='desert');
    A.push({id:'f_rob',l:'🐟2 Echar al ladrón',en:main&&t>=2&&!!des&&G.robber!==des.id});
    A.push({id:'f_res',l:'🐟4 Un recurso',en:main&&t>=4&&!!xpLeast(p)});
    A.push({id:'f_road',l:'🐟5 Carretera gratis',en:main&&t>=5&&p.pieces.road>0&&roadSpots(pi).length>0});
    A.push({id:'f_dev',l:'🐟7 Carta de desarrollo',en:main&&t>=7&&G.devDeck.length>0});}
  if(xpOn('rivers'))A.push({id:'r_res',l:'🪙3 Un recurso',en:main&&t>=3&&!!xpLeast(p)});
  if(xpOn('barb'))A.push({id:'b_kn',l:'⚔️ Caballero 🐑🌾⛰️',en:main&&canAfford(p,{sheep:1,wheat:1,ore:1})&&!!xpBarbTarget(pi)});
  if(xpOn('oil')){A.push({id:'o_ref',l:'🛢️1 Refinar: 2 recursos',en:main&&t>=1});A.push({id:'o_save',l:'🛢️2 Guardar bajo tierra',en:main&&t>=2});}
  if(xpOn('stone'))ADV.forEach(([k,l,c])=>{if(G.adv[k]===undefined)A.push({id:'s_'+k,l:l+' '+costStr(c),en:main&&canAfford(p,c)});});
  return A;
}
function xpDo(id){
  if(!G||G.phase!=='main')return;const pi=G.current,p=G.players[pi];const a=xpActs(pi).find(x=>x.id===id);if(!a||!a.en)return;let m='';
  switch(id){
    case 'f_rob':{const des=G.hexes.find(h=>h.terrain==='desert');p.tok-=2;G.robber=des.id;m=`🎣 ${p.name} paga 2 🐟 y echa al ladrón al desierto`;break;}
    case 'f_res':{p.tok-=4;m=`🎣 ${p.name} cambia 4 🐟 por ${xpGive(pi,1).join('')}`;break;}
    case 'f_road':{p.tok-=5;G.returnPhase='main';G.freeRoads=1;G.phase='roadbuilding';m=`🎣 ${p.name} cambia 5 🐟 por una carretera gratis`;break;}
    case 'f_dev':{p.tok-=7;const c=G.devDeck.pop();if(c==='vp')p.vpCards++;else p.newDev.push(c);m=`🎣 ${p.name} cambia 7 🐟 por una carta de desarrollo`;break;}
    case 'r_res':{p.tok-=3;m=`🪙 ${p.name} gasta 3 monedas en ${xpGive(pi,1).join('')}`;break;}
    case 'b_kn':{const h=xpBarbTarget(pi);pay(p,{sheep:1,wheat:1,ore:1});p.troph=(p.troph||0)+h.barb;m=`⚔️ ${p.name} recluta un caballero y expulsa ${h.barb} bárbaro${h.barb>1?'s':''} (🏅 ${p.troph})`;h.barb=0;break;}
    case 'o_ref':{p.tok-=1;const g=xpGive(pi,2);G.poll=(G.poll||0)+1;m=`🛢️ ${p.name} refina petróleo: ${g.join('')} · contaminación ${G.poll}`;
      if(G.poll%6===0&&G.poll<=18){const c=xpLand().filter(h=>xpCoastHex(h)&&!h.flood&&h.id!==G.robber);if(c.length){const h=c[Math.floor(Math.random()*c.length)];h.flood=1;m+=` · 🌊 ¡El mar se traga una casilla de ${RI[h.terrain]?RI[h.terrain].n.toLowerCase():'tierra'}!`;R3.sig=null;}}break;}
    case 'o_save':{p.tok-=2;p.green=(p.green||0)+1;m=`🌱 ${p.name} guarda petróleo bajo tierra (guardián ${p.green})`;break;}
    default:if(id.startsWith('s_')){const ad=ADV.find(x=>'s_'+x[0]===id);if(!ad)return;pay(p,ad[2]);G.adv[ad[0]]=pi;m=`🦴 ${p.name} descubre ${ad[1]} y suma 1 punto`;sfx('ach');}
  }
  sfx('coin');log(m);toast(m);checkWin&&checkWin();renderAll();
}
/* bots: usan las acciones si les conviene */
function xpAI(pi){
  const A=xpActs(pi).filter(a=>a.en);if(!A.length)return false;const p=G.players[pi];
  const pick=A.find(a=>a.id==='b_kn')||A.find(a=>a.id.startsWith('s_'))||A.find(a=>a.id==='f_dev')||A.find(a=>a.id==='o_save'&&(p.green||0)<2)||A.find(a=>a.id==='o_ref'&&(G.poll||0)%6!==5)||A.find(a=>a.id==='f_res'||a.id==='r_res')||A.find(a=>a.id==='f_rob'&&G.hexes[G.robber]&&G.hexes[G.robber].v.some(v=>G.verts[v].owner===pi));
  if(!pick)return false;xpDo(pick.id);return true;
}
/* tesoros al descubrir islas */
function xpTreasure(pi,h){
  if(!xpOn('pirates')||Math.random()>.45)return;const p=G.players[pi];const r=Math.random();let m;
  if(r<.5){const g=[xpRand(pi),xpRand(pi),xpRand(pi)].join('');m=`💰 ¡${p.name} encuentra un cofre con ${g}!`;}
  else if(r<.8&&G.devDeck.length){const c=G.devDeck.pop();if(c==='vp')p.vpCards++;else p.newDev.push(c);m=`🗺️ ¡${p.name} encuentra un mapa del tesoro: carta de desarrollo!`;}
  else{p.tvp=(p.tvp||0)+1;m=`👑 ¡${p.name} encuentra la corona pirata: +1 punto!`;}
  log(m);toast(m);sfx('ach');
}
/* estado en la tele */
function xpChip(){if(!G||G.xp==='normal')return '';const X=XP();let s=X.e;if(xpOn('oil'))s+=' ☁️'+(G.poll||0);if(xpOn('barb'))s+=' 🪓'+G.hexes.reduce((a,h)=>a+(h.barb||0),0);if(xpOn('caravan'))s+=' 🐪'+G.camels.length;return `<button class="xpchip" data-act="rules" title="${esc(X.n)}: ver reglas">${s} ℹ️</button>`;}
function xpTokHTML(p){if(!G||G.xp==='normal')return '';const X=XP();let s='';if(X.tok&&xpOn('barb'))s+=`<span>🏅 ${p.troph||0}</span>`;else if(X.tok)s+=`<span>${X.tok} ${p.tok||0}</span>`;if(xpOn('oil'))s+=`<span>🌱 ${p.green||0}</span>`;if(xpOn('pirates')&&p.tvp)s+=`<span>👑 ${p.tvp}</span>`;return s;}
/* elementos 3D de la expansión */
/* ---- gráficos de las expansiones ---- */
function xpGlowT(){if(R3.xpGlow)return R3.xpGlow;const c=cvs(128),g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.25,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128);return R3.xpGlow=tex(c);}
function xpSpr(map,color,w,h,add,op){const s=new THREE.Sprite(new THREE.SpriteMaterial({map,color:col3(color||'#ffffff'),transparent:true,depthWrite:false,opacity:op==null?1:op,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}));s.scale.set(w,h||w,1);s.userData.keep=1;return s;}
function xpAnimS(o,f){o.userData.keep=1;R3.anim.push({k:'fn',o,f});}
function xpAnimD(f){(R3.xpDyn=R3.xpDyn||[]).push(f);}
function xpMat(c,o){return new THREE.MeshStandardMaterial(Object.assign({color:col3(c),roughness:.75},o||{}));}
function xpMesh(geo,mat,x,y,z,grp){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;if(grp)grp.add(m);return m;}
function xpLabelT(txt,bg,fg){const c=document.createElement('canvas');c.width=256;c.height=96;const g=c.getContext('2d');g.fillStyle=bg||'rgba(150,20,20,.92)';const r=30;g.beginPath();g.moveTo(r,6);g.arcTo(250,6,250,90,r);g.arcTo(250,90,6,90,r);g.arcTo(6,90,6,6,r);g.arcTo(6,6,250,6,r);g.fill();g.lineWidth=5;g.strokeStyle='rgba(255,255,255,.85)';g.stroke();g.fillStyle=fg||'#fff';g.font='bold 52px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,128,52);return tex(c);}
function xpHexGeo(r0,r1){return new THREE.RingGeometry(r0,r1,6,1,Math.PI/6);}
function xpPerson(robe,skin,grp,x,z,s){const g=new THREE.Group();xpMesh(new THREE.ConeGeometry(3.4,11,8),xpMat(robe),0,5.5,0,g);xpMesh(new THREE.SphereGeometry(2.5,10,8),xpMat(skin||'#e2b48c'),0,12.5,0,g);g.position.set(x,0,z);g.scale.setScalar(s||1);grp.add(g);return g;}
function xpCamel(c,saddle){
  const g=new THREE.Group(),m=xpMat(c||'#c99a5b'),d=xpMat('#a87d45');
  xpMesh(new THREE.BoxGeometry(11,5.5,4.4),m,0,9.5,0,g);xpMesh(new THREE.SphereGeometry(3.2,10,8),m,-.5,13,0,g);
  const nk=xpMesh(new THREE.BoxGeometry(2.4,8,2.2),m,6,13,0,g);nk.rotation.z=-.35;xpMesh(new THREE.BoxGeometry(4.6,2.6,2.6),m,8.6,17,0,g);
  [-4,4].forEach(x=>[-1.5,1.5].forEach(z=>xpMesh(new THREE.BoxGeometry(1.3,7,1.3),d,x,3.5,z,g)));
  if(saddle){const s=xpMesh(new THREE.BoxGeometry(6,.8,5.6),xpMat(saddle),-.5,15.8,0,g);[-1,1].forEach(k=>xpMesh(new THREE.BoxGeometry(5,3,.4),xpMat(saddle),-.5,13.4,k*2.9,g));}
  return g;
}
function xpRiverChains(){
  const ch=[];const left=new Set(G.edges.filter(e=>e.river).map(e=>e.id));if(!left.size)return ch;
  const deg=vid=>G.verts[vid].edges.filter(e=>left.has(e)).length;
  while(left.size){
    let st=null;left.forEach(ei=>{if(st!==null)return;const E=G.edges[ei];if(deg(E.a)===1)st=E.a;else if(deg(E.b)===1)st=E.b;});
    if(st===null){const E=G.edges[[...left][0]];st=E.a;}
    const vs=[st];let cur=st,prev=null;
    for(;;){const opts=G.verts[cur].edges.filter(e=>left.has(e));if(!opts.length)break;let pick=opts[0];
      if(opts.length>1&&prev!==null){const px=G.verts[cur].x-G.verts[prev].x,py=G.verts[cur].y-G.verts[prev].y;let best=-9;opts.forEach(ei=>{const E=G.edges[ei],w=E.a===cur?E.b:E.a,dx=G.verts[w].x-G.verts[cur].x,dy=G.verts[w].y-G.verts[cur].y,d=(px*dx+py*dy)/Math.hypot(px,py)/Math.hypot(dx,dy);if(d>best){best=d;pick=ei;}});}
      left.delete(pick);const E=G.edges[pick];prev=cur;cur=E.a===cur?E.b:E.a;vs.push(cur);}
    if(vs.length>1)ch.push(vs);
  }
  return ch;
}
function xpWaterT(){if(R3.xpWaterT)return R3.xpWaterT;const c=document.createElement('canvas');c.width=64;c.height=256;const g=c.getContext('2d');
  const gr=g.createLinearGradient(0,0,64,0);gr.addColorStop(0,'#1d5f7a');gr.addColorStop(.22,'#2e8fb4');gr.addColorStop(.5,'#47b2d6');gr.addColorStop(.78,'#2e8fb4');gr.addColorStop(1,'#1d5f7a');g.fillStyle=gr;g.fillRect(0,0,64,256);
  for(let i=0;i<46;i++){const x=8+Math.random()*48,y=Math.random()*256,l=10+Math.random()*30;g.strokeStyle=`rgba(225,246,255,${.18+Math.random()*.35})`;g.lineWidth=1+Math.random()*1.6;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+(Math.random()-.5)*6,y+l/2,x+(Math.random()-.5)*4,y+l);g.stroke();}
  const t=tex(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return R3.xpWaterT=t;}
function xpRibbon(pts,w,y,mat,vs){
  const P=[],n=pts.length;for(let i=0;i<n;i++)P.push(new THREE.Vector3(pts[i][0],pts[i][2]!=null?pts[i][2]:y,pts[i][1]));
  const cur=new THREE.CatmullRomCurve3(P,false,'centripetal'),N=Math.max(24,n*10),sp=cur.getSpacedPoints(N),pos=[],uv=[],idx=[];let dist=0;
  for(let i=0;i<=N;i++){const a=sp[Math.max(0,i-1)],b=sp[Math.min(N,i+1)],tx=b.x-a.x,tz=b.z-a.z,L=Math.hypot(tx,tz)||1,nx=-tz/L,nz=tx/L,ww=w*(1+.14*Math.sin(i*.9)+.08*Math.sin(i*2.3));
    if(i)dist+=sp[i].distanceTo(sp[i-1]);const p=sp[i];pos.push(p.x+nx*ww/2,p.y,p.z+nz*ww/2,p.x-nx*ww/2,p.y,p.z-nz*ww/2);uv.push(0,dist/(vs||40),1,dist/(vs||40));
    if(i<N){const k=i*2;idx.push(k,k+2,k+1,k+1,k+2,k+3);}}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
  const m=new THREE.Mesh(geo,mat);m.receiveShadow=true;m.userData.keep=1;return {m,sp};
}
function xpLavaT(){if(R3.xpLavaT)return R3.xpLavaT;const c=cvs(256),g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,256,256);
  for(let k=0;k<6;k++){let x=k*42+Math.random()*20,y=0;g.lineCap='round';for(let s=0;s<26;s++){const nx=x+(Math.random()-.5)*16,ny=y+8+Math.random()*4,f=1-ny/256;g.strokeStyle=`rgba(255,${110+Math.round(110*f)},40,${Math.min(1,Math.max(0,f*1.3))})`;g.lineWidth=4+10*f;g.beginPath();g.moveTo(x,y);g.lineTo(nx,ny);g.stroke();x=nx;y=ny;}}
  const t=tex(c);t.wrapS=THREE.RepeatWrapping;return R3.xpLavaT=t;}
function xpCrackT(){if(R3.xpCrackT)return R3.xpCrackT;const c=cvs(256),g=c.getContext('2d');
  for(let k=0;k<14;k++){let x=128,y=128,a=Math.random()*6.283;g.lineCap='round';for(let s=0;s<9;s++){a+=(Math.random()-.5)*.9;const nx=x+Math.cos(a)*14,ny=y+Math.sin(a)*14,f=1-s/9;g.strokeStyle=`rgba(255,${90+Math.round(120*f)},30,${.9*f})`;g.lineWidth=1+4*f;g.beginPath();g.moveTo(x,y);g.lineTo(nx,ny);g.stroke();x=nx;y=ny;}}
  return R3.xpCrackT=tex(c);}
function xpStarT(){if(R3.xpStarT)return R3.xpStarT;const c=cvs(256),g=c.getContext('2d');const r=g.createRadialGradient(128,128,0,128,128,128);r.addColorStop(0,'rgba(255,250,220,1)');r.addColorStop(.18,'rgba(255,230,150,.75)');r.addColorStop(1,'rgba(255,200,90,0)');g.fillStyle=r;g.fillRect(0,0,256,256);
  g.translate(128,128);g.fillStyle='rgba(255,252,235,.95)';for(let k=0;k<8;k++){const L=k%2?70:124;g.beginPath();g.moveTo(0,-L);g.lineTo(7,0);g.lineTo(-7,0);g.closePath();g.fill();g.rotate(Math.PI/4);}return R3.xpStarT=tex(c);}
function xpSpaceSky(){if(R3.spaceSky)return R3.spaceSky;const W=2048,H=1024,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
  const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#04020c');bg.addColorStop(.45,'#120a2e');bg.addColorStop(.55,'#1a0f3a');bg.addColorStop(1,'#05030d');g.fillStyle=bg;g.fillRect(0,0,W,H);
  const neb=[['120,60,255',.16],['40,200,255',.12],['255,70,180',.12],['90,255,200',.07]];
  for(let i=0;i<70;i++){const [cc,a]=neb[i%4],x=Math.random()*W,y=H*(.22+Math.random()*.56),r=60+Math.random()*240,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(${cc},${a})`);gr.addColorStop(1,`rgba(${cc},0)`);g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2);}
  for(let i=0;i<3200;i++){const x=Math.random()*W,y=Math.random()*H,s=Math.random(),r=s<.93?.6+Math.random()*.7:1.3+Math.random()*1.4;g.fillStyle=['#ffffff','#cfe3ff','#ffe6c8','#d8c8ff'][i%4];g.globalAlpha=.45+Math.random()*.55;g.beginPath();g.arc(x,y,r,0,6.283);g.fill();}
  g.globalAlpha=1;
  const planet=(x,y,r,c1,c2,ring)=>{if(ring){g.save();g.translate(x,y);g.rotate(-.35);g.scale(1,.28);g.strokeStyle='rgba(240,210,170,.55)';g.lineWidth=r*.16;g.beginPath();g.arc(0,0,r*1.75,Math.PI,2*Math.PI);g.stroke();g.restore();}
    const gr=g.createRadialGradient(x-r*.35,y-r*.35,r*.1,x,y,r);gr.addColorStop(0,c1);gr.addColorStop(1,c2);g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,6.283);g.fill();
    g.save();g.beginPath();g.arc(x,y,r,0,6.283);g.clip();g.globalAlpha=.25;for(let k=0;k<6;k++){g.fillStyle=k%2?'#ffffff':'#000000';g.fillRect(x-r,y-r+k*r/3+((k*37)%11),r*2,r*.12);}g.restore();g.globalAlpha=1;
    if(ring){g.save();g.translate(x,y);g.rotate(-.35);g.scale(1,.28);g.strokeStyle='rgba(240,210,170,.7)';g.lineWidth=r*.16;g.beginPath();g.arc(0,0,r*1.75,0,Math.PI);g.stroke();g.restore();}};
  planet(W*.2,H*.36,110,'#ffcf8a','#a0461e',true);planet(W*.62,H*.4,46,'#9fe8ff','#1d4c8c',false);planet(W*.85,H*.3,22,'#e7d8ff','#6a4aa8',false);
  const t=tex(c);t.wrapS=THREE.RepeatWrapping;return R3.spaceSky=new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide,fog:false,depthWrite:false});}
function xpSpaceSeaT(){if(R3.spaceSeaT)return R3.spaceSeaT;const c=cvs(512),g=c.getContext('2d');g.fillStyle='#070418';g.fillRect(0,0,512,512);
  for(let i=0;i<14;i++){const x=Math.random()*512,y=Math.random()*512,r=60+Math.random()*120,gr=g.createRadialGradient(x,y,0,x,y,r),cc=['110,60,230','40,160,230','200,60,170'][i%3];gr.addColorStop(0,`rgba(${cc},.22)`);gr.addColorStop(1,`rgba(${cc},0)`);g.fillStyle=gr;for(const dx of [-512,0,512])for(const dy of [-512,0,512])g.fillRect(x-r+dx,y-r+dy,r*2,r*2);}
  for(let i=0;i<700;i++){g.fillStyle=['#fff','#bfe0ff','#ffe2c0'][i%3];g.globalAlpha=.4+Math.random()*.6;g.beginPath();g.arc(Math.random()*512,Math.random()*512,Math.random()<.9?.7:1.6,0,6.283);g.fill();}
  const t=tex(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(9,9);return R3.spaceSeaT=t;}

function xp3DStatic(st){
  R3.xpTheme=null;if(!G||G.xp==='normal')return;
  const glow=xpGlowT(),land=xpLand();
  G.hexes.forEach(h=>{
    if(h.oil){const g=new THREE.Group();const dk=xpMat('#2a2a2a',{metalness:.4,roughness:.5});
      [[-5,-5],[5,-5],[0,5]].forEach(([x,z])=>{const l=xpMesh(new THREE.CylinderGeometry(.8,1.2,34,5),dk,x*.5,17,z*.5,g);l.rotation.z=x*.03;l.rotation.x=z*.03;});
      const arm=xpMesh(new THREE.BoxGeometry(24,2.6,2.6),xpMat('#3a3a3a'),0,34,0,g);xpMesh(new THREE.BoxGeometry(4,8,3),xpMat('#e0b020'),11,-3,0,arm);
      xpMesh(new THREE.CylinderGeometry(5,5,8,12),xpMat('#b33a2e',{metalness:.3,roughness:.5}),14,4,8,g);xpMesh(new THREE.CylinderGeometry(5,5,8,12),xpMat('#d9d9d9',{metalness:.3,roughness:.5}),14,4,-4,g);
      g.position.set(h.x+22,TY,h.y-18);st.add(g);xpAnimS(arm,t=>{arm.rotation.z=Math.sin(t*1.6+h.id)*.28;});}
    if(h.volc){const g=new THREE.Group();
      const prof=[[38,0],[34,6],[28,16],[21,28],[15,40],[11.5,49],[12.5,51],[9,47],[6,45]].map(p=>new THREE.Vector2(p[0],p[1]));
      const geo=new THREE.LatheGeometry(prof,30);const pa=geo.attributes.position,col=[];
      for(let i=0;i<pa.count;i++){const x=pa.getX(i),y=pa.getY(i),z=pa.getZ(i),r=Math.hypot(x,z)||1,nz=1+.09*Math.sin(Math.atan2(z,x)*7+y*.3)+.06*Math.sin(y*.7+x*.2);if(y<50){pa.setX(i,x*nz);pa.setZ(i,z*nz);}
        const k=Math.min(1,y/50),nn=.8+.4*Math.abs(Math.sin(i*12.9898)),c=new THREE.Color().setRGB((.075-.045*k)*nn,(.058-.036*k)*nn,(.05-.03*k)*nn);if(y>44&&r<10.5)c.setRGB(.9,.32,.08);col.push(c.r,c.g,c.b);}
      geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.computeVertexNormals();
      const lt=xpLavaT(),mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,flatShading:true,emissive:col3('#ff5a14'),emissiveMap:lt,emissiveIntensity:1.6,side:THREE.DoubleSide});mat.userData.live=1;
      const cone=xpMesh(geo,mat,0,0,0,g);cone.userData.keep=1;
      const lava=xpMesh(new THREE.CircleGeometry(8.5,16),new THREE.MeshBasicMaterial({color:col3('#ffb030')}),0,46.5,0,g);lava.rotation.x=-Math.PI/2;lava.userData.keep=1;
      const gl=xpSpr(glow,'#ff6a1a',70,70,true,.8);gl.position.set(0,52,0);g.add(gl);
      const puffs=[];if(R3.smokeT)for(let i=0;i<6;i++){const s=xpSpr(R3.smokeT,'#5d5550',20,20,false,0);g.add(s);puffs.push(s);}
      const embers=[];for(let i=0;i<5;i++){const s=xpSpr(glow,'#ffb040',5,5,true,0);g.add(s);embers.push(s);}
      const ck=new THREE.Mesh(new THREE.CircleGeometry(44,6,Math.PI/6),new THREE.MeshBasicMaterial({map:xpCrackT(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));ck.rotation.x=-Math.PI/2;ck.position.set(h.x,TY+.5,h.y-6);ck.userData.keep=1;st.add(ck);
      g.position.set(h.x,TY-1,h.y-16);g.scale.setScalar(.9);st.add(g);
      xpAnimS(g,(t,dt)=>{const p=.75+.25*Math.sin(t*2.1)+.08*Math.sin(t*7.3);gl.material.opacity=.55*p;lt.offset.y=-(t*.05)%1;mat.emissiveIntensity=1.2+.6*p;
        puffs.forEach((s,i)=>{const u=((t*.12+i/puffs.length)%1);s.position.set(Math.sin(i*2+t*.2)*6*u,54+u*90,Math.cos(i*3)*5*u);const k=16+u*46;s.scale.set(k,k,1);s.material.opacity=.55*Math.sin(u*Math.PI);});
        embers.forEach((s,i)=>{const u=((t*.55+i*.21)%1);s.position.set(Math.sin(i*5.1)*u*22,50+Math.sin(u*Math.PI)*30,Math.cos(i*3.7)*u*22);s.material.opacity=1-u;});});}
  });
  if(xpOn('rivers')){const wt=xpWaterT();const wm=new THREE.MeshStandardMaterial({map:wt,roughness:.08,metalness:.15,emissive:col3('#0b3a5a'),emissiveIntensity:.35});wm.userData.live=1;
    const bank=xpMat('#7b6040',{roughness:1}),rock=xpMat('#8a8478',{flatShading:true});
    xpRiverChains().forEach((vs,ri)=>{const P=vs.map(v=>[G.verts[v].x,G.verts[v].y]);
      const ext=(i,j)=>{const a=P[i],b=P[j],dx=a[0]-b[0],dy=a[1]-b[1],L=Math.hypot(dx,dy)||1;return [[a[0]+dx/L*12,a[1]+dy/L*12,TY-1],[a[0]+dx/L*30,a[1]+dy/L*30,-3.7]];};
      const e0=ext(0,1),e1=ext(P.length-1,P.length-2);const full=[e0[1],e0[0]].concat(P).concat([e1[0],e1[1]]);
      const bk=xpRibbon([e0[0]].concat(P).concat([e1[0]]),22,TY+.25,bank,60);st.add(bk.m);const rv=xpRibbon(full,12,TY+.7,wm,36);st.add(rv.m);
      const sp=rv.sp;for(let i=6;i<sp.length-6;i+=5){const p=sp[i],q=sp[i+1],tx=q.x-p.x,tz=q.z-p.z,L=Math.hypot(tx,tz)||1,sd=(i%2?1:-1)*(9+Math.random()*3);
        const r=xpMesh(new THREE.DodecahedronGeometry(1.4+Math.random()*1.6,0),rock,p.x-tz/L*sd,TY+.8,p.z+tx/L*sd,st);r.rotation.set(Math.random()*3,Math.random()*3,0);}
      const mi=Math.floor(sp.length/2),p=sp[mi],q=sp[mi+2],ang=Math.atan2(q.z-p.z,q.x-p.x),br=new THREE.Group(),wd=xpMat('#8a5a2e');
      xpMesh(new THREE.BoxGeometry(6,1.2,20),wd,0,2.6,0,br);[-1,1].forEach(k=>xpMesh(new THREE.BoxGeometry(.8,3,20),wd,k*3,4,0,br));
      br.position.set(p.x,TY,p.z);br.rotation.y=-ang;st.add(br);
      xpAnimS(rv.m,(t)=>{wt.offset.y=-(t*.18)%1;});});}
  if(xpOn('caravan')&&G.hexes[G.oasis]){const h=G.hexes[G.oasis],ox=h.x-12,oz=h.y+8;
    const w=xpMesh(new THREE.CircleGeometry(16,24),new THREE.MeshStandardMaterial({color:col3('#2fb3cf'),roughness:.08,metalness:.1,emissive:col3('#0d4a5a'),emissiveIntensity:.5}),ox,TY+2.4,oz,st);w.rotation.x=-Math.PI/2;
    const sand=xpMesh(new THREE.CircleGeometry(20,24),xpMat('#7fae4a'),ox,TY+2,oz,st);sand.rotation.x=-Math.PI/2;
    [[14,-12],[-15,-6],[8,15]].forEach(([dx,dz],i)=>{const g=new THREE.Group();const tr=xpMesh(new THREE.CylinderGeometry(.9,1.5,22,6),xpMat('#8a6236'),0,11,0,g);tr.rotation.z=.12;
      for(let k=0;k<6;k++){const lf=xpMesh(new THREE.ConeGeometry(2.4,14,4),xpMat('#3c8f3a'),0,22,0,g);lf.rotation.set(Math.PI/2.4,k*1.047,0);lf.translateY(6);}
      g.position.set(ox+dx,TY,oz+dz);st.add(g);});}
  if(xpOn('xmas'))xpXmas(st,glow,land);
  if(xpOn('space'))xpSpace(st,glow,land);
}
function xpXmas(st,glow,land){
  const des=land.find(h=>h.terrain==='desert')||land.slice().sort((a,b)=>Math.hypot(a.x,a.y)-Math.hypot(b.x,b.y))[0];
  const P=new THREE.Group(),px=des.x-14,pz=des.y-12,wd=xpMat('#6b4426'),th=xpMat('#c9a35a',{roughness:1});
  xpMesh(new THREE.BoxGeometry(34,1.4,24),xpMat('#8a6a3f'),0,.7,0,P);
  [[-15,-10],[15,-10],[-15,10],[15,10]].forEach(([x,z])=>xpMesh(new THREE.CylinderGeometry(1,1.2,20,6),wd,x,10,z,P));
  const r1=xpMesh(new THREE.BoxGeometry(38,1.6,15),th,0,22,-6,P);r1.rotation.x=.45;const r2=xpMesh(new THREE.BoxGeometry(38,1.6,15),th,0,22,6,P);r2.rotation.x=-.45;
  xpMesh(new THREE.BoxGeometry(32,14,1.2),wd,0,8,-10,P);
  xpMesh(new THREE.BoxGeometry(8,3,5),xpMat('#a87a44'),0,3,1,P);xpMesh(new THREE.BoxGeometry(7,1,4),xpMat('#e8c860'),0,4.7,1,P);xpMesh(new THREE.SphereGeometry(1.6,10,8),xpMat('#f4dcc0'),0,5.6,1,P);
  const halo=xpSpr(glow,'#ffe9a0',22,22,true,.9);halo.position.set(0,7,1);P.add(halo);
  xpPerson('#2f5fb8','#e8c4a0',P,-8,2,1.15);xpMesh(new THREE.ConeGeometry(2.8,4,8),xpMat('#f2f2f2'),-8,TY+15.4,2,P).position.y=15.6;
  const jo=xpPerson('#7a4a26','#d9a77a',P,8,2,1.2);xpMesh(new THREE.CylinderGeometry(.35,.35,18,5),wd,3,9,0,jo);
  const ox=new THREE.Group();xpMesh(new THREE.BoxGeometry(9,5,4.5),xpMat('#6b4a33'),0,5,0,ox);xpMesh(new THREE.BoxGeometry(3.5,3.5,3.5),xpMat('#6b4a33'),5.5,6.5,0,ox);ox.position.set(-9,0,-6);P.add(ox);
  const mu=new THREE.Group();xpMesh(new THREE.BoxGeometry(8,4.5,3.8),xpMat('#8d8a86'),0,5,0,mu);xpMesh(new THREE.BoxGeometry(3,4,3),xpMat('#8d8a86'),-5,7,0,mu);mu.position.set(9,0,-6);P.add(mu);
  const warm=xpSpr(glow,'#ffb860',60,60,true,.45);warm.position.set(0,10,0);P.add(warm);
  const an=new THREE.Group();xpMesh(new THREE.ConeGeometry(3,10,8),xpMat('#ffffff',{emissive:col3('#fff3d0'),emissiveIntensity:.4}),0,0,0,an);xpMesh(new THREE.SphereGeometry(2,10,8),xpMat('#f4dcc0'),0,6.5,0,an);
  [-1,1].forEach(k=>{const w=xpMesh(new THREE.BoxGeometry(.4,7,9),xpMat('#fffaf0',{emissive:col3('#fff3d0'),emissiveIntensity:.5}),0,3,k*5,an);w.rotation.x=k*.6;});
  const hl=new THREE.Mesh(new THREE.TorusGeometry(2.2,.35,6,16),new THREE.MeshBasicMaterial({color:col3('#ffd75a')}));hl.rotation.x=Math.PI/2;hl.position.y=9.6;an.add(hl);an.position.set(0,34,6);P.add(an);
  P.position.set(px,TY,pz);P.rotation.y=.2;P.scale.setScalar(1.35);st.add(P);
  const star=xpSpr(xpStarT(),'#fff6d8',90,90,true,1);star.position.set(px,250,pz);st.add(star);
  const tail=xpSpr(glow,'#ffe2a0',260,36,true,.55);tail.material.rotation=-.5;tail.position.set(px+90,272,pz-20);st.add(tail);
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(4,26,240,16,1,true),new THREE.MeshBasicMaterial({color:col3('#ffe7a8'),transparent:true,opacity:.09,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));beam.position.set(px,130,pz);beam.userData.keep=1;st.add(beam);
  xpAnimS(star,(t)=>{const k=1+.08*Math.sin(t*2.4)+.05*Math.sin(t*6.1);star.scale.set(90*k,90*k,1);star.material.rotation=t*.05;an.position.y=34+Math.sin(t*1.5)*2.5;halo.material.opacity=.75+.25*Math.sin(t*3);});
  const kings=[['#b3262e','#f0c040'],['#2e7d4a','#f0c040'],['#6a2c91','#f0c040']],far=land.slice().sort((a,b)=>Math.hypot(b.x-px,b.y-pz)-Math.hypot(a.x-px,a.y-pz))[0]||des;
  const kx=(far.x+px)/2,kz=(far.y+pz)/2,dx=px-kx,dz=pz-kz,L=Math.hypot(dx,dz)||1;
  kings.forEach(([robe,gold],i)=>{const g=xpCamel('#c99a5b',robe);const r=xpPerson(robe,'#c99060',g,-.5,0,.95);r.position.y=16.5;xpMesh(new THREE.CylinderGeometry(1.8,2.3,2.6,6),xpMat(gold,{metalness:.7,roughness:.3}),0,14.6,0,r);
    g.scale.setScalar(1.15);st.add(g);const off=i*18-18,ox=-dz/L*off*.2,oz=dx/L*off*.2;g.rotation.y=-Math.atan2(dz,dx);
    xpAnimS(g,(t)=>{const u=((t*.025+i*.1)%1),s=-.35+u*.55;g.position.set(kx+dx*s-dx/L*i*16+ox,TY+Math.abs(Math.sin(t*3+i))*.8,kz+dz*s-dz/L*i*16+oz);});});
  land.filter(h=>h.terrain==='sheep'&&h.id!==des.id).slice(0,3).forEach((h,i)=>{const g=new THREE.Group();
    [0,1,2].forEach(k=>{const lg=xpMesh(new THREE.CylinderGeometry(.6,.6,7,5),xpMat('#5a3a1f'),0,1,0,g);lg.rotation.set(Math.PI/2,k*1.05,0);});
    const f1=xpSpr(glow,'#ff8a20',16,20,true,1);f1.position.y=4;g.add(f1);const f2=xpSpr(glow,'#ffd060',9,12,true,1);f2.position.y=3.5;g.add(f2);
    const sh=xpPerson('#8a7350','#d9a77a',g,7,3,.9);xpMesh(new THREE.CylinderGeometry(.3,.3,14,5),xpMat('#6b4426'),2.6,7,0,sh);
    g.position.set(h.x+16,TY,h.y+14);st.add(g);xpAnimS(g,(t)=>{const k=1+.18*Math.sin(t*9+i)+.1*Math.sin(t*14+i*2);f1.scale.set(16*k,20*k,1);f2.scale.set(9/k,12*k,1);});});
  land.filter(h=>h.terrain==='wood').slice(0,3).forEach((h,i)=>{const g=new THREE.Group(),gr=xpMat('#1f6b3a');
    [[11,13,8],[8.5,11,15],[6,9,21]].forEach(([r,hh,y])=>xpMesh(new THREE.ConeGeometry(r,hh,9),gr,0,y,0,g));
    const bm=['#e33','#ffd23a','#3a8bff','#ff6ad5','#fff'];for(let k=0;k<12;k++){const a=k*2.4,y=6+k*1.4,r=10-k*.62;xpMesh(new THREE.SphereGeometry(1.05,8,6),new THREE.MeshStandardMaterial({color:col3(bm[k%5]),emissive:col3(bm[k%5]),emissiveIntensity:.8,roughness:.3}),Math.cos(a)*r,y,Math.sin(a)*r,g);}
    const s=xpSpr(xpStarT(),'#ffe680',12,12,true,1);s.position.y=27;g.add(s);g.position.set(h.x-16,TY,h.y+16);g.scale.setScalar(1.05);st.add(g);});
  const pos=[],colA=[],cl=[[1,.25,.25],[1,.85,.2],[.3,.6,1],[.3,1,.4],[1,.5,.95]];let n=0;
  G.edges.forEach(e=>{const lh=e.hexes.filter(id=>isLand(G.hexes[id])).length;if(lh!==1)return;const a=G.verts[e.a],b=G.verts[e.b];for(let k=0;k<3;k++){const u=(k+.5)/3;pos.push(a.x+(b.x-a.x)*u,TY+2.4+Math.sin(u*Math.PI)*-1.2,a.y+(b.y-a.y)*u);const c=cl[n++%5];colA.push(c[0],c[1],c[2]);}});
  if(pos.length){const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));gg.setAttribute('color',new THREE.Float32BufferAttribute(colA,3));
    const pm=new THREE.PointsMaterial({size:9,map:glow,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});const pts=new THREE.Points(gg,pm);pts.userData.keep=1;st.add(pts);
    const base=colA.slice();xpAnimS(pts,(t)=>{const ph=Math.floor(t*1.6)%3,a=gg.attributes.color.array;for(let i=0;i<a.length/3;i++){const on=(i%3)!==ph?1:.25;a[i*3]=base[i*3]*on;a[i*3+1]=base[i*3+1]*on;a[i*3+2]=base[i*3+2]*on;}gg.attributes.color.needsUpdate=true;});}
}
function xpSpace(st,glow,land){
  {const pos=[],idx=[];let n=0;land.forEach(h=>{for(let i=0;i<6;i++){const a0=(60*i-30)*Math.PI/180,a1=(60*i+30)*Math.PI/180,y=TY+2.6;
      pos.push(h.x+Math.cos(a0)*42.6,y,h.y+Math.sin(a0)*42.6,h.x+Math.cos(a0)*45.6,y,h.y+Math.sin(a0)*45.6,h.x+Math.cos(a1)*42.6,y,h.y+Math.sin(a1)*42.6,h.x+Math.cos(a1)*45.6,y,h.y+Math.sin(a1)*45.6);idx.push(n,n+2,n+1,n+1,n+2,n+3);n+=4;}});
    const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));gg.setIndex(idx);
    const nm=new THREE.MeshBasicMaterial({color:col3('#45f4ff'),transparent:true,opacity:.95,depthWrite:false,side:THREE.DoubleSide,fog:false});const ne=new THREE.Mesh(gg,nm);ne.userData.keep=1;st.add(ne);
    xpAnimS(ne,(t)=>{nm.opacity=.75+.25*Math.sin(t*1.7);});}
  const des=land.find(h=>h.terrain==='desert')||land[0];
  const rk=new THREE.Group(),wh=xpMat('#eef1f6',{metalness:.3,roughness:.4}),rd=xpMat('#d8342c',{metalness:.2,roughness:.5});
  xpMesh(new THREE.CylinderGeometry(14,16,3,10),xpMat('#5a5f6a',{metalness:.5}),0,1.5,0,rk);
  xpMesh(new THREE.CylinderGeometry(5,5,34,14),wh,0,21,0,rk);xpMesh(new THREE.ConeGeometry(5,12,14),rd,0,44,0,rk);
  for(let k=0;k<3;k++){const f=xpMesh(new THREE.BoxGeometry(.8,10,7),rd,Math.cos(k*2.094)*5,9,Math.sin(k*2.094)*5,rk);f.rotation.y=-k*2.094;}
  const win=xpMesh(new THREE.CircleGeometry(2,12),new THREE.MeshBasicMaterial({color:col3('#7fdcff')}),0,32,5.05,rk);
  const fl=xpSpr(glow,'#6fd8ff',20,30,true,.7);fl.position.y=4;rk.add(fl);rk.position.set(des.x+12,TY,des.y-10);st.add(rk);
  xpAnimS(rk,(t)=>{fl.material.opacity=.45+.3*Math.sin(t*11);});
  land.filter(h=>h.terrain==='ore'||h.terrain==='brick').slice(0,5).forEach((h,i)=>{const g=new THREE.Group(),cc=['#7ef7ff','#c58bff','#7effb2'][i%3],m=new THREE.MeshStandardMaterial({color:col3(cc),emissive:col3(cc),emissiveIntensity:.9,roughness:.2,metalness:.1,flatShading:true});
    for(let k=0;k<4;k++){const c=xpMesh(new THREE.OctahedronGeometry(2.6+k*.6,0),m,(k-1.5)*3.2,4+k*.8,(k%2)*3,g);c.scale.y=2.2;c.rotation.z=(k-1.5)*.25;}
    const gl=xpSpr(glow,cc,26,26,true,.5);gl.position.y=6;g.add(gl);g.position.set(h.x+18,TY,h.y+16);st.add(g);});
  land.filter(h=>h.terrain==='wheat'||h.terrain==='sheep').slice(0,3).forEach((h,i)=>{const d=new THREE.Mesh(new THREE.SphereGeometry(11,20,10,0,6.283,0,Math.PI/2),new THREE.MeshStandardMaterial({color:col3('#bfe8ff'),transparent:true,opacity:.32,roughness:.05,metalness:.2,depthWrite:false}));d.position.set(h.x-16,TY,h.y-14);d.userData.keep=1;st.add(d);
    const r=new THREE.Mesh(new THREE.TorusGeometry(11,.7,6,24),xpMat('#9aa3b5',{metalness:.6,roughness:.3}));r.rotation.x=Math.PI/2;r.position.set(h.x-16,TY+.4,h.y-14);st.add(r);});
  const ufo=new THREE.Group();xpMesh(new THREE.SphereGeometry(10,20,8),xpMat('#b8c2d0',{metalness:.8,roughness:.25}),0,0,0,ufo).scale.y=.28;
  const dome=xpMesh(new THREE.SphereGeometry(4.4,16,8,0,6.283,0,Math.PI/2),new THREE.MeshStandardMaterial({color:col3('#8ff0ff'),emissive:col3('#2fc8ff'),emissiveIntensity:.8,transparent:true,opacity:.85}),0,2,0,ufo);
  const lights=[];for(let k=0;k<8;k++){const s=xpSpr(glow,k%2?'#7affb0':'#ff7ae0',5,5,true,1);s.position.set(Math.cos(k*.785)*9.4,0,Math.sin(k*.785)*9.4);ufo.add(s);lights.push(s);}
  const bm=xpSpr(glow,'#8affd0',30,60,true,.0);bm.position.y=-28;ufo.add(bm);ufo.scale.setScalar(1.6);st.add(ufo);
  const rr=Math.max(170,(G.ext||214)*.85);
  xpAnimS(ufo,(t)=>{const a=t*.12;ufo.position.set(Math.cos(a)*rr,92+Math.sin(t*.9)*8,Math.sin(a)*rr);ufo.rotation.y=t*1.4;ufo.rotation.z=Math.sin(t*.7)*.08;lights.forEach((s,k)=>s.material.opacity=.4+.6*((Math.floor(t*6)+k)%2));bm.material.opacity=.18+.12*Math.sin(t*2);});
  for(let k=0;k<2;k++){const sat=new THREE.Group();xpMesh(new THREE.BoxGeometry(4,4,4),xpMat('#d9b44a',{metalness:.7,roughness:.3}),0,0,0,sat);[-1,1].forEach(s=>xpMesh(new THREE.BoxGeometry(10,.4,4),xpMat('#2a4a9a',{metalness:.4,roughness:.3,emissive:col3('#0a1a5a'),emissiveIntensity:.6}),s*7.5,0,0,sat));st.add(sat);
    xpAnimS(sat,(t)=>{const a=-t*(.08+k*.03)+k*3;sat.position.set(Math.cos(a)*(rr+80+k*40),150+k*40,Math.sin(a)*(rr+80+k*40));sat.rotation.y=-a;sat.rotation.x=t*.3;});}
  const pl=(R,x,y,z,c1,c2,ring)=>{const c=cvs(256),g=c.getContext('2d');for(let k=0;k<256;k+=4){const u=k/256;g.fillStyle=`rgb(${Math.round(c1[0]+(c2[0]-c1[0])*(.5+.5*Math.sin(u*19+Math.sin(u*7)*2)))},${Math.round(c1[1]+(c2[1]-c1[1])*(.5+.5*Math.sin(u*19+Math.sin(u*7)*2)))},${Math.round(c1[2]+(c2[2]-c1[2])*(.5+.5*Math.sin(u*19+Math.sin(u*7)*2)))})`;g.fillRect(0,k,256,4);}
    const p=new THREE.Mesh(new THREE.SphereGeometry(R,40,24),new THREE.MeshStandardMaterial({map:tex(c),roughness:.9,fog:false,emissive:col3('#221a33'),emissiveIntensity:.6}));p.position.set(x,y,z);p.rotation.z=.35;p.userData.keep=1;st.add(p);
    if(ring){const rg=new THREE.Mesh(new THREE.RingGeometry(R*1.35,R*2.1,64),new THREE.MeshBasicMaterial({color:col3('#e8c9a0'),transparent:true,opacity:.55,side:THREE.DoubleSide,depthWrite:false,fog:false}));rg.rotation.x=-Math.PI/2+.35;rg.rotation.y=.25;rg.position.copy(p.position);rg.userData.keep=1;st.add(rg);}
    xpAnimS(p,(t)=>{p.rotation.y=t*.02;});};
  const PR=(G.ext||214)+420;pl(150,-PR*.55,70,-PR,[240,190,120],[150,70,40],true);pl(70,PR*.9,110,-PR*.35,[120,210,255],[30,70,150],false);pl(46,-PR*.85,150,PR*.45,[220,190,255],[110,70,170],false);
  const ast=xpMat('#6e6460',{flatShading:true,roughness:1});
  for(let k=0;k<10;k++){const a=k/10*6.283+Math.random()*.4,r=rr+70+Math.random()*90,m=xpMesh(new THREE.DodecahedronGeometry(4+Math.random()*9,0),ast,Math.cos(a)*r,14+Math.random()*50,Math.sin(a)*r,st);m.scale.set(1,.7+Math.random()*.5,1.2);
    const sx=Math.random()*.4,sy=.2+Math.random()*.5,y0=m.position.y;xpAnimS(m,(t)=>{m.rotation.x=t*sx;m.rotation.y=t*sy;m.position.y=y0+Math.sin(t*.5+k)*4;});}
}
function xp3DDyn(dyn){
  R3.xpDyn=[];if(!G||G.xp==='normal')return;const glow=xpGlowT();
  G.hexes.forEach(h=>{
    if(h.barb>0){const full=h.barb>=3,g=new THREE.Group();
      const ring=new THREE.Mesh(xpHexGeo(39,46),new THREE.MeshBasicMaterial({color:col3(full?'#ff2a2a':'#ff5a2a'),transparent:true,opacity:.8,depthWrite:false,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=1.2;g.add(ring);
      const fill=new THREE.Mesh(new THREE.CircleGeometry(40,6,Math.PI/6),new THREE.MeshBasicMaterial({color:col3('#ff2a10'),transparent:true,opacity:full?.22:.1,depthWrite:false,side:THREE.DoubleSide}));fill.rotation.x=-Math.PI/2;fill.position.y=1;g.add(fill);
      const pole=xpMesh(new THREE.CylinderGeometry(.6,.6,34,6),xpMat('#3a2a1c'),-22,17,-8,g);const flag=xpMesh(new THREE.PlaneGeometry(14,9,6,1),new THREE.MeshStandardMaterial({color:col3('#a31515'),side:THREE.DoubleSide,roughness:.9}),-14.6,29.5,-8,g);
      xpMesh(new THREE.ConeGeometry(1.4,3,6),xpMat('#c9c9c9',{metalness:.6}),-22,35.5,-8,g);
      for(let i=0;i<h.barb;i++){const b=new THREE.Group(),a=i*2.1+.6;xpMesh(new THREE.CylinderGeometry(3,4.2,12,7),xpMat('#5a1f1f'),0,6,0,b);xpMesh(new THREE.SphereGeometry(3.2,10,8),xpMat('#d9a77a'),0,14,0,b);
        const hm=xpMesh(new THREE.SphereGeometry(3.5,10,6,0,6.283,0,Math.PI/2),xpMat('#8d8d8d',{metalness:.6,roughness:.4}),0,15,0,b);[-1,1].forEach(k=>{const hn=xpMesh(new THREE.ConeGeometry(.8,4,6),xpMat('#efe6d0'),k*3.4,17.5,0,b);hn.rotation.z=-k*.7;});
        const sh=xpMesh(new THREE.CylinderGeometry(4.2,4.2,.8,14),xpMat('#7a1d1d'),0,7.5,3.6,b);sh.rotation.x=Math.PI/2;xpMesh(new THREE.BoxGeometry(.6,12,.6),xpMat('#5a3a1f'),4,9,1,b);xpMesh(new THREE.BoxGeometry(.6,3.6,3),xpMat('#b8b8b8',{metalness:.7}),4,14,2,b);
        b.scale.setScalar(1.35);b.position.set(Math.cos(a)*22,0,Math.sin(a)*22);b.rotation.y=-a-Math.PI/2;g.add(b);}
      const lb=xpSpr(xpLabelT(full?'⛔ 3/3':'⚔️ '+h.barb+'/3'),'#ffffff',34,12.75);lb.position.set(0,46,0);lb.material.depthTest=false;lb.renderOrder=30;g.add(lb);
      g.position.set(h.x,TY,h.y);dyn.add(g);const ph=h.id;
      xpAnimD((t)=>{const p=.5+.5*Math.sin(t*3+ph);ring.material.opacity=.45+.45*p;const pa=flag.geometry.attributes.position;for(let k=0;k<pa.count;k++){const x=pa.getX(k);pa.setZ(k,Math.sin(t*5+x*.5)*(x+7)*.12);}pa.needsUpdate=true;lb.position.y=46+Math.sin(t*2+ph)*1.5;});}
    if(h.flood){const w=new THREE.Mesh(new THREE.CircleGeometry(44,6,Math.PI/6),new THREE.MeshStandardMaterial({color:col3('#1d6fa5'),transparent:true,opacity:.82,roughness:.1,metalness:.1}));w.rotation.x=-Math.PI/2;w.position.set(h.x,TY+3,h.y);dyn.add(w);}
    if(h.id===G.meteor){const g=new THREE.Group();const cr=new THREE.Mesh(new THREE.CircleGeometry(30,20),new THREE.MeshBasicMaterial({map:xpCrackT(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:col3('#ffb070')}));cr.rotation.x=-Math.PI/2;cr.position.y=1;g.add(cr);
      const rk=xpMesh(new THREE.DodecahedronGeometry(9,0),new THREE.MeshStandardMaterial({color:col3('#3a2a22'),emissive:col3('#ff5a10'),emissiveIntensity:.6,flatShading:true}),0,6,0,g);const gl=xpSpr(glow,'#ff7a20',56,56,true,.7);gl.position.y=8;g.add(gl);
      g.position.set(h.x,TY,h.y);dyn.add(g);xpAnimD((t)=>{gl.material.opacity=.45+.25*Math.sin(t*4);rk.rotation.y=t*.2;});}
  });
  if(xpOn('caravan')&&G.camels.length){const sandM=xpMat('#c2843a',{roughness:1}),stM=xpMat('#b98a4a');const saddles=['#c0392b','#16a085','#8e44ad','#d68910'];
    const head=G.camels[G.camels.length-1];
    G.camels.forEach((ei,i)=>{const e=G.edges[ei],a=G.verts[e.a],b=G.verts[e.b],len=Math.hypot(b.x-a.x,b.y-a.y),ang=-Math.atan2(b.y-a.y,b.x-a.x);
      const tr=xpMesh(new THREE.BoxGeometry(len+6,1.6,13),sandM,(a.x+b.x)/2,TY+1.3,(a.y+b.y)/2,dyn);tr.rotation.y=ang;tr.castShadow=false;tr.receiveShadow=true;
      [a,b].forEach(v=>{const p=xpMesh(new THREE.CylinderGeometry(.6,.6,12,5),stM,v.x,TY+6,v.y,dyn);const f=xpMesh(new THREE.PlaneGeometry(5,3.4),new THREE.MeshStandardMaterial({color:col3(saddles[i%4]),side:THREE.DoubleSide}),v.x+2.5,TY+10.5,v.y,dyn);f.castShadow=false;});
      const g=xpCamel('#c99a5b',saddles[i%4]);g.scale.setScalar(1.6);dyn.add(g);const ph=i*1.3;
      xpAnimD((t)=>{const u=.5+.32*Math.sin(t*.35+ph),dir=Math.cos(t*.35+ph)>=0?0:Math.PI;g.position.set(a.x+(b.x-a.x)*u,TY+1+Math.abs(Math.sin(t*4+ph))*.6,a.y+(b.y-a.y)*u);g.rotation.y=ang+dir;});
      if(ei===head){const lb=xpSpr(xpLabelT('🐪 Caravana','rgba(176,112,24,.94)'),'#ffffff',44,16.5);lb.material.depthTest=false;lb.renderOrder=30;lb.position.set((a.x+b.x)/2,TY+40,(a.y+b.y)/2);dyn.add(lb);
        const bc=new THREE.Mesh(new THREE.RingGeometry(10,13,24),new THREE.MeshBasicMaterial({color:col3('#ffd25a'),transparent:true,depthWrite:false,side:THREE.DoubleSide}));bc.rotation.x=-Math.PI/2;bc.position.set((a.x+b.x)/2,TY+1.6,(a.y+b.y)/2);dyn.add(bc);
        xpAnimD((t)=>{const u=(t*.6)%1;bc.scale.setScalar(1+u*1.6);bc.material.opacity=1-u;lb.position.y=TY+40+Math.sin(t*2)*1.5;});}});}
}
function xpThemeStep(W){
  if(!G||!R3.sea)return;const sp=G.xp==='space',xm=G.xp==='xmas';
  if(!R3.seaM0)R3.seaM0=R3.sea.material;if(!R3.hemiG0&&R3.hemi&&R3.hemi.groundColor)R3.hemiG0=R3.hemi.groundColor.clone();
  if(sp){if(!R3.spaceSeaM)R3.spaceSeaM=new THREE.MeshBasicMaterial({map:xpSpaceSeaT(),fog:false});if(R3.sea.material!==R3.spaceSeaM)R3.sea.material=R3.spaceSeaM;R3.spaceSeaT.offset.x=(performance.now()*.000004)%1;
    const sky=xpSpaceSky();if(R3.sky&&R3.sky.material!==sky)R3.sky.material=sky;if(R3.clouds)R3.clouds.visible=false;
    if(R3.foam)R3.foam.visible=false;if(R3.shl){R3.shl.material.color.set('#38d8ff');R3.shl.material.opacity=.42;R3.shl.material.blending=THREE.AdditiveBlending;}
    R3.sun.color.set('#e2ecff');R3.sun.intensity=2.1;if(R3.hemi){R3.hemi.color.set('#b9a8ff');R3.hemi.groundColor&&R3.hemi.groundColor.set('#24345c');R3.hemi.intensity=.95;}
    R3.sc.fog.color.set('#140c2c');R3.sc.fog.near=1500;R3.sc.fog.far=3400;R3.ren.toneMappingExposure=1.05;if(R3.grade)R3.grade.uniforms.exposure.value=1.05;if(R3.envs[0]&&R3.sc.environment!==R3.envs[0])R3.sc.environment=R3.envs[0];
    if(R3.mist)R3.mist.forEach(m=>m.visible=false);R3.xpTheme='space';return;}
  if(R3.xpTheme==='space'||(R3.sea.material!==R3.seaM0&&!sp)){R3.sea.material=R3.seaM0;if(R3.sky&&R3.sky.material===R3.spaceSky)R3.sky.material=R3.skyMat;if(R3.foam)R3.foam.visible=true;if(R3.shl){R3.shl.material.blending=THREE.NormalBlending;R3.shl.material.opacity=.55;}if(R3.hemi&&R3.hemi.groundColor&&R3.hemiG0)R3.hemi.groundColor.copy(R3.hemiG0);if(R3.mist)R3.mist.forEach(m=>m.visible=true);R3.xpTheme=null;}
  if(xm){R3.sun.intensity=Math.max(R3.sun.intensity,2.2);if(R3.hemi)R3.hemi.intensity=Math.max(R3.hemi.intensity,.62);R3.ren.toneMappingExposure=Math.max(R3.ren.toneMappingExposure,1.02);}
}

