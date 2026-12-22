/* El atril: la pantalla privada de cada jugador (móvil, o esta misma pantalla). */
(function(){
'use strict';
const E=window.Engine,{COLORS,esc,tileHTML,mmss,rulesHTML,$}=window.UI,S=window.Sound;
const EMOJIS=['😂','😮','😎','😡','👏','🔥','🐢','🍀','😭','🤝'];
const store=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){return null;}};

function create(el,send,local){
  el.innerHTML='<div class="pad"><header></header><div class="mesa"><div class="sets"></div></div><div class="msg"></div><div class="atril"></div><div class="bar"></div><div class="pop"></div></div>';
  const root=el.firstChild,head=$('header',root),mesa=$('.mesa',root),setsEl=$('.sets',root),msg=$('.msg',root),atril=$('.atril',root),bar=$('.bar',root),pop=$('.pop',root);
  let V=null,draft=null,turnNo=null,seq=Date.now(),sel=new Set(),popup=null,drag=null,pending=false,zoom=+(store('fichazo-zoom')||1),t0=0,endSent=null,flash=null,cb=store('fichazo-cb')==='1',lastErr=0;
  const mine=()=>V&&V.phase==='turn'&&V.turn===V.seat;
  const api={seat:null,busy:()=>!!drag,myTurn:()=>mine(),
    update(v){
      const was=mine(),prev=V;V=v;
      if(v.phase!=='lobby'&&v.phase!=='paused'&&v.rack){
        if(v.turnNo!==turnNo||v.ds>=seq||!draft){
          turnNo=v.turnNo;draft={table:clone(v.table),rack:v.rack.slice()};
        }else if(!mine())draft.table=clone(v.table);
      }else draft=null;
      if(!was&&mine()){sel.clear();endSent=null;popup=null;try{navigator.vibrate&&navigator.vibrate([180,80,180]);}catch(e){}if(!local)S.play('turn');}
      if(!mine())endSent=null;
      t0=Date.now()-(v.elapsed||0);
      if(v.err&&v.err.t!==lastErr){lastErr=v.err.t;say(v.err.msg,true,7000);}
      if(!local&&prev&&prev.phase!=='over'&&v.phase==='over'&&v.result&&v.result.winner===v.seat)S.play('win');
      render();
    }
  };
  const clone=t=>t.map(s=>({id:s.id,t:s.t.slice()}));
  function say(t,bad,ms){flash={t,bad,until:Date.now()+(ms||3500)};renderMsg();setTimeout(renderMsg,(ms||3500)+50);}

  /* ---------- dibujo ---------- */
  function render(){
    if(drag){pending=true;return;}
    document.body.classList.toggle('cb',cb||!!V.cb);
    root.classList.toggle('lobby',V.phase==='lobby'||V.phase==='paused'||V.seat<0);
    if(V.phase==='lobby'||V.phase==='paused'||V.seat<0){renderLobby();return;}
    root.classList.toggle('myturn',mine());
    const me=V.players[V.seat],cur=V.players[V.turn];
    root.style.setProperty('--pc',COLORS[me.color][1]);
    head.innerHTML='<div class="who"><b>'+esc(me.name)+'</b><span>'+(mine()?'¡Te toca!':V.phase==='turn'?'Juega '+esc(cur.name):V.phase==='order'?'Sorteando el orden…':'Fin de la ronda')+'</span></div><span class="clk"></span><button data-p="emo">💬</button><button data-p="info">❓</button>'+(local?'':'<button data-p="snd">'+(S.on?'🔊':'🔇')+'</button>');
    renderMesa();renderAtril();renderBar();renderMsg();renderPop();clock();
  }
  function renderLobby(){
    head.innerHTML='<div class="who"><b>Fichazo</b><span>Conectado a la tele</span></div>';
    const i=V.seat,colors=V.phase==='lobby'&&i>=0?'<div class="colors">'+COLORS.map((c,k)=>'<button style="background:'+c[1]+'" class="'+(V.seats[i].color===k?'on':'')+'" data-p="color" data-c="'+k+'" aria-label="'+c[0]+'"></button>').join('')+'</div>':'';
    const list=(V.phase==='lobby'?V.seats:V.players)||[];
    const free=list.map((s,k)=>s.free?'<button class="big" data-p="claim" data-i="'+k+'">Soy <b style="color:'+COLORS[s.color][1]+'">'+esc(s.name)+'</b></button>':'').join('');
    let h;
    if(V.phase==='paused')h='<div class="box"><h2>La tele está en el menú</h2><p>Pulsa «↩ Continuar» en la tele para seguir la partida. Tu sitio está guardado.</p></div>';
    else if(i>=0)h='<div class="box"><h2 style="color:'+COLORS[V.seats[i].color][1]+'">¡Dentro, '+esc(V.seats[i].name)+'!</h2><p>Elige tu color. Cuando la tele pulse «Empezar» aquí aparecerá tu atril.</p>'+colors+'<input maxlength="12" placeholder="Cambiar nombre" enterkeyhint="done"><button class="big" data-p="rename">Guardar nombre</button><button class="link" data-p="leave">Salir de la partida</button></div>';
    else if(V.phase==='lobby')h='<div class="box"><h2>¿Cómo te llamas?</h2><input maxlength="12" placeholder="Tu nombre" value="'+esc(store('fichazo-nombre')||'')+'" enterkeyhint="go"><button class="big pri" data-p="join">Entrar</button>'+(free?'<p>O recupera tu sitio:</p>'+free:'')+(V.seats.length>=8?'<p>La mesa está completa (8).</p>':'')+'</div>';
    else h='<div class="box"><h2>Partida en marcha</h2>'+(free?'<p>Elige tu sitio para seguir:</p>'+free:'<p>No hay sitios libres. Si eras tú, espera unos segundos y aparecerá tu nombre.</p>')+'</div>';
    if(setsEl.dataset.sig!==h){setsEl.dataset.sig=h;setsEl.innerHTML=h;}
    atril.innerHTML='';bar.innerHTML='';msg.textContent='';pop.innerHTML='';
  }
  function renderMesa(){
    setsEl.dataset.sig='';
    const table=draft?draft.table:V.table,start=new Set(V.startRack||[]),placed=new Set(mine()?E.flat(table).filter(id=>start.has(id)):V.placed||[]),last=new Set(V.last||[]);
    setsEl.style.setProperty('--tw',Math.round(34*zoom)+'px');
    let h=table.map(s=>{const a=E.analyze(s.t);return '<div class="set'+(a.ok?'':' bad')+'" data-drop="set" data-set="'+s.id+'">'+(a.ok?a.order:s.t).map(id=>tileHTML(id,(sel.has(id)?'sel ':'')+(placed.has(id)?'new':last.has(id)?'last':''))).join('')+(mine()&&sel.size?'<button class="add" data-p="add" data-set="'+s.id+'">+</button>':'')+'</div>';}).join('');
    if(mine())h+='<button class="set newset'+(sel.size?' hot':'')+'" data-drop="new" data-p="new">+ Nueva combinación</button>';
    else if(!table.length)h='<p class="empty">La mesa está vacía</p>';
    setsEl.innerHTML=h;
  }
  const columns=()=>Math.max(6,Math.min(13,Math.floor((atril.clientWidth||360)/50)));
  function renderAtril(){
    const r=draft?draft.rack:[],cols=columns();
    let last=r.length-1;while(last>=0&&r[last]===null)last--;
    const n=Math.max(cols*2,Math.ceil((last+2)/cols)*cols);
    atril.style.setProperty('--cols',cols);
    const top=atril.scrollTop;
    let h='';for(let i=0;i<n;i++){const id=r[i];h+='<div class="slot" data-drop="rack" data-slot="'+i+'">'+(id!==null&&id!==undefined?tileHTML(id,sel.has(id)?'sel':''):'')+'</div>';}
    atril.innerHTML=h;atril.scrollTop=top;
  }
  function renderBar(){
    const m=mine(),dirty=m&&isDirty();
    bar.innerHTML='<button data-p="sortc"><i>🎨</i>Color</button><button data-p="sortn"><i>🔢</i>Número</button><button data-p="undo" '+(dirty?'':'disabled')+'><i>↶</i>Deshacer</button><button data-p="draw" '+(m&&!endSent?'':'disabled')+'><i>🂠</i>'+(V.pool?'Robar':'Pasar')+'</button><button class="end" data-p="end" '+(dirty&&!endSent?'':'disabled')+'><i>✔</i>'+(endSent?'Enviando…':'Terminar')+'</button>';
  }
  const isDirty=()=>mine()&&draft&&(E.compact(draft.rack).length<V.startRack.length||JSON.stringify(draft.table)!==JSON.stringify(V.base));
  const verdict=()=>E.validateTurn(V.base,draft.table,V.startRack,E.compact(draft.rack),V.players[V.seat].opened,V.opts.minMeld);
  function renderMsg(){
    if(!V||V.phase==='lobby'||V.seat<0)return;
    let t='',c='';
    if(flash&&Date.now()<flash.until){t=flash.t;c=flash.bad?'no':'';}
    else if(V.phase==='over'||V.phase==='roundEnd'){const r=V.result;t=(r.winner===V.seat?'🏆 ¡Has ganado!':'Gana '+V.players[r.winner].name)+' · tú: '+(r.delta[V.seat]>0?'+':'')+r.delta[V.seat]+' (total '+V.players[V.seat].score+')';c='ok';}
    else if(mine()){
      if(!isDirty())t=V.players[V.seat].opened?'Pon fichas o reorganiza la mesa. Si no puedes, roba.':'Primera bajada: necesitas '+V.opts.minMeld+' puntos con tus fichas.';
      else{const v=verdict();if(v.ok){t='✓ Válido'+(V.players[V.seat].opened?'':' ('+v.points+' puntos)')+'. Pulsa Terminar.';c='ok';}else{t=v.err;c='no';}}
    }else if(V.phase==='turn')t='Puedes ir ordenando tu atril. Quedan '+V.pool+' en el pozo.';
    msg.textContent=t;msg.className='msg '+c;
  }
  function renderPop(){
    let h='';
    if(popup==='emo')h='<div class="emos">'+EMOJIS.map(e=>'<button data-p="send" data-e="'+e+'">'+e+'</button>').join('')+'</div>';
    if(popup==='info')h='<div class="doc"><button class="close" data-p="close">✕</button><button class="big" data-p="cb">Modo daltónico: '+(cb?'sí':'no')+'</button>'+rulesHTML(V.opts)+'</div>';
    if(popup==='penalty'){const v=verdict();h='<div class="ask"><h3>La mesa no es válida</h3><p>'+esc(v.err||'')+'</p><p>Si terminas así, se deshace todo y robas 3 fichas.</p><button class="big pri" data-p="close">Seguir arreglando</button><button class="big" data-p="forceend">Terminar con castigo</button></div>';}
    if(popup==='drawq')h='<div class="ask"><h3>¿Robar y deshacer?</h3><p>Las fichas que has puesto vuelven a tu atril.</p><button class="big pri" data-p="close">Seguir jugando</button><button class="big" data-p="forcedraw">Deshacer y robar</button></div>';
    if(pop.dataset.sig!==h){pop.dataset.sig=h;pop.innerHTML=h;}
  }
  function clock(){const c=$('.clk',head);if(!c||!V)return;if(V.phase!=='turn'){c.textContent='';return;}const e=Date.now()-t0,l=V.opts.timer*1000;c.textContent=mmss(l?l-e+999:e);c.className='clk'+((l&&l-e<10000)||(!l&&e>=240000)?' red':!l&&e>=120000?' yellow':'');}
  setInterval(()=>{if(root.isConnected)clock();},500);

  /* ---------- cambios ---------- */
  function commit(){
    seq=Math.max(seq+1,Date.now());
    if(mine())send({k:'draft',turnNo:V.turnNo,seq,table:draft.table,rack:draft.rack});
    else send({k:'rack',seq,rack:draft.rack});
    render();
  }
  function removeIds(ids){const s=new Set(ids);draft.rack=draft.rack.map(x=>s.has(x)?null:x);draft.table.forEach(set=>set.t=set.t.filter(x=>!s.has(x)));}
  function putRack(ids,slot){
    const r=draft.rack;while(r.length<=slot)r.push(null);
    let i=slot;for(const id of ids){
      if(r[i]===undefined)r[i]=null;
      if(r[i]!==null){let j=i;while(r[j]!==null&&r[j]!==undefined)j++;r[j]=null;for(;j>i;j--)r[j]=r[j-1];}
      r[i]=id;i++;
    }
  }
  function move(ids,target){
    if(!draft||!ids.length)return;
    const inRack=new Set(E.compact(draft.rack));
    if(target.type==='rack'){
      const own=new Set(mine()?V.startRack:inRack);
      if(ids.some(id=>!own.has(id))){say('No puedes llevarte al atril fichas de la mesa',true);return;}
    }else if(!mine()){say('Espera a tu turno para tocar la mesa',true);return;}
    const before=target.type==='set'?draft.table.find(s=>s.id===target.id):null;
    let pos=target.pos;if(before&&pos!==undefined){const shown=E.analyze(before.t);if(shown.ok)before.t=shown.order.slice();pos-=before.t.slice(0,pos).filter(x=>ids.includes(x)).length;}
    removeIds(ids);
    if(target.type==='rack')putRack(ids,target.slot);
    else if(target.type==='new'){const nid=draft.table.concat(V.base||[]).reduce((m,s)=>Math.max(m,s.id),0)+1;draft.table.push({id:nid,t:ids.slice()});}
    else{const s=draft.table.find(s=>s.id===target.id);if(!s)return;s.t.splice(pos===undefined?s.t.length:pos,0,...ids);}
    draft.table=draft.table.filter(s=>s.t.length);
    sel.clear();S.clack(Math.min(2,ids.length));commit();
  }
  function sort(by){
    if(!draft)return;const t=E.compact(draft.rack).map(E.tile),j=t.filter(x=>x.j),r=t.filter(x=>!x.j);
    r.sort(by==='c'?(a,b)=>a.c-b.c||a.n-b.n:(a,b)=>a.n-b.n||a.c-b.c);
    const out=[];r.forEach((x,i)=>{const p=r[i-1];if(p&&by==='c'&&p.c!==x.c)out.push(null);out.push(x.id);});
    if(j.length){out.push(null);j.forEach(x=>out.push(x.id));}
    draft.rack=out;sel.clear();S.play('slide',.8);commit();
  }
  function end(how){
    endSent={turnNo:V.turnNo,how};popup=null;
    const go=()=>{if(!endSent||!mine()||V.turnNo!==endSent.turnNo)return;seq=Math.max(seq+1,Date.now());send({k:'end',how,turnNo:V.turnNo,seq,table:draft.table,rack:draft.rack});if(!local)setTimeout(go,2500);};
    render();go();
  }

  /* ---------- toques y arrastre ---------- */
  root.addEventListener('click',ev=>{
    const b=ev.target.closest('[data-p]');
    if(!b){
      const slot=ev.target.closest('.slot');
      if(slot&&sel.size&&!ev.target.closest('.t'))move([...sel],{type:'rack',slot:+slot.dataset.slot});
      else{const set=ev.target.closest('.set');if(set&&sel.size&&!ev.target.closest('.t'))move([...sel],{type:'set',id:+set.dataset.set});}
      return;
    }
    if(b.disabled)return;const p=b.dataset.p;S.unlock();
    if(p==='join'){const i=$('input',setsEl),n=(i&&i.value||'').trim();if(!n){i&&i.focus();return;}store('fichazo-nombre',n);send({k:'join',name:n});}
    else if(p==='rename'){const i=$('input',setsEl);if(i&&i.value.trim()){store('fichazo-nombre',i.value.trim());send({k:'join',name:i.value.trim()});i.value='';}}
    else if(p==='leave')send({k:'leave'});
    else if(p==='claim')send({k:'claim',seat:+b.dataset.i});
    else if(p==='color')send({k:'color',c:+b.dataset.c});
    else if(p==='sortc')sort('c');else if(p==='sortn')sort('n');
    else if(p==='undo'){const r=V.rack.slice(),there=new Set(E.compact(r));let k=0;V.startRack.forEach(id=>{if(!there.has(id)){while(r[k]!==null&&r[k]!==undefined)k++;r[k]=id;}});
      draft={table:clone(V.base),rack:r};sel.clear();S.play('slide',.6);commit();}
    else if(p==='end'){if(verdict().ok)end('play');else{popup='penalty';renderPop();}}
    else if(p==='forceend')end('play');
    else if(p==='draw'){if(isDirty()){popup='drawq';renderPop();}else end('draw');}
    else if(p==='forcedraw')end('draw');
    else if(p==='add')move([...sel],{type:'set',id:+b.dataset.set});
    else if(p==='new'){if(sel.size)move([...sel],{type:'new'});else say('Elige fichas y luego toca aquí');}
    else if(p==='emo'||p==='info'){popup=popup===p?null:p;renderPop();}
    else if(p==='close'){popup=null;renderPop();}
    else if(p==='send'){send({k:'emoji',e:b.dataset.e});popup=null;renderPop();}
    else if(p==='snd'){S.on=!S.on;render();}
    else if(p==='cb'){cb=!cb;store('fichazo-cb',cb?'1':'0');render();}
  });
  root.addEventListener('keydown',ev=>{if(ev.key==='Enter'&&ev.target.tagName==='INPUT'){const b=$('[data-p="join"],[data-p="rename"]',setsEl);b&&b.click();}});
  root.addEventListener('pointerdown',ev=>{
    const t=ev.target.closest('.t');if(!t||!draft||ev.target.closest('.pop')||drag)return;
    drag={id:+t.dataset.id,x:ev.clientX,y:ev.clientY,pid:ev.pointerId,w:t.offsetWidth,h:t.offsetHeight,ghost:null};
  });
  const point=ev=>({x:ev.clientX,y:ev.clientY-(ev.pointerType==='mouse'?0:drag.h*.7)});
  function onMove(ev){
    if(!drag||ev.pointerId!==drag.pid)return;
    if(!drag.ghost){
      if(Math.hypot(ev.clientX-drag.x,ev.clientY-drag.y)<8)return;
      drag.ids=sel.has(drag.id)?[...sel]:[drag.id];
      const g=drag.ghost=document.createElement('div');g.className='ghost';g.style.setProperty('--tw',Math.max(drag.w,40)+'px');g.innerHTML=drag.ids.slice(0,6).map(i=>tileHTML(i)).join('');document.body.appendChild(g);
      drag.ids.forEach(i=>{const e=root.querySelector('.t[data-id="'+i+'"]');e&&e.classList.add('dragging');});
    }
    ev.preventDefault();
    const p=point(ev);drag.ghost.style.transform='translate('+(p.x-drag.ghost.offsetWidth/2)+'px,'+(p.y-drag.ghost.offsetHeight/2)+'px)';
    const u=target(p.x,p.y);root.querySelectorAll('.over').forEach(e=>e.classList.remove('over'));if(u)u.el.classList.add('over');
    const r=mesa.getBoundingClientRect();if(p.x>r.left&&p.x<r.right){if(p.y>r.top&&p.y<r.top+36)mesa.scrollTop-=10;else if(p.y<r.bottom&&p.y>r.bottom-36)mesa.scrollTop+=10;}
  }
  function target(x,y){
    const e=document.elementFromPoint(x,y);if(!e||!root.contains(e))return null;const d=e.closest('[data-drop]');
    if(!d){if(e.closest('.mesa')&&mine())return{el:$('.newset',root),type:'new'};return null;}
    if(d.dataset.drop==='rack')return{el:d,type:'rack',slot:+d.dataset.slot};
    if(d.dataset.drop==='new')return{el:d,type:'new'};
    const tiles=[...d.querySelectorAll('.t')];let pos=tiles.length;
    for(let i=0;i<tiles.length;i++){const r=tiles[i].getBoundingClientRect();if(x<r.left+r.width/2&&y<r.bottom){pos=i;break;}}
    return{el:d,type:'set',id:+d.dataset.set,pos};
  }
  function onUp(ev){
    if(!drag||ev.pointerId!==drag.pid)return;const d=drag;
    if(!d.ghost){drag=null;
      if(ev.type==='pointercancel')return;
      /* toque: marcar o desmarcar */
      if(sel.has(d.id))sel.delete(d.id);else sel.add(d.id);S.play('tap',.5);render();return;}
    const p=point(ev),u=ev.type==='pointercancel'?null:target(p.x,p.y);
    d.ghost.remove();drag=null;pending=false;
    if(u){sel.clear();move(d.ids,u);}render();
  }
  addEventListener('pointermove',onMove,{passive:false});addEventListener('pointerup',onUp);addEventListener('pointercancel',onUp);
  /* ampliar la mesa con dos dedos */
  let pinch=null;const dist=e=>Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
  const setZoom=z=>{zoom=Math.max(.7,Math.min(1.8,z));store('fichazo-zoom',zoom);setsEl.style.setProperty('--tw',Math.round(34*zoom)+'px');};
  mesa.addEventListener('touchstart',e=>{if(e.touches.length===2)pinch={d:dist(e),z:zoom};},{passive:true});
  mesa.addEventListener('touchmove',e=>{if(pinch&&e.touches.length===2){e.preventDefault();setZoom(pinch.z*dist(e)/pinch.d);}},{passive:false});
  mesa.addEventListener('touchend',()=>{pinch=null;},{passive:true});
  const zb=document.createElement('div');zb.className='zoom';zb.innerHTML='<button aria-label="Ampliar">+</button><button aria-label="Reducir">−</button>';root.appendChild(zb);
  zb.children[0].onclick=()=>setZoom(zoom+.15);zb.children[1].onclick=()=>setZoom(zoom-.15);
  addEventListener('resize',()=>{if(V&&draft&&V.seat>=0&&root.isConnected)render();});
  return api;
}
window.Pad={create};
})();
