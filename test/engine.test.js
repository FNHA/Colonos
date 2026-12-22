const {test}=require('node:test'),assert=require('node:assert'),E=require('../src/engine.js'),B=require('../src/bots.js');
const C={r:0,a:1,n:2,k:3};
function mk(){const used={};return s=>s.split(' ').map(x=>{if(x==='J'){const k=used.J=(used.J||0)+1;return 104+k-1;}const c=C[x.slice(-1)],n=+x.slice(0,-1);const k=used[x]=(used[x]||0)+1;return (k>2?106:0)+c*13+n-1+((k-1)%2)*52;});}
const T=()=>{const f=mk();return f;};
const ok=s=>E.analyze(T()(s)).ok, set=(id,t)=>({id,t});
test('grupos y escaleras',()=>{
  assert(ok('7r 7a 7k'));assert(ok('7r 7a 7n 7k'));assert(ok('1a 2a 3a'));assert(ok('11k 12k 13k'));assert(ok('5r J 7r'));assert(ok('J J 5r'));
  assert(!ok('12r 13r 1r'));assert(!ok('7r 7r 7a'));assert(!ok('7r 7a'));assert(!ok('1r 2a 3r'));assert(!ok('3r 4r 6r'));assert(!ok('13r J J J 1r'));
  assert.match(E.analyze(T()('12r 13r 1r')).err,/1 no va detrás del 13/);
  assert.match(E.analyze(T()('7r 7r 7a')).err,/repite color/);
  assert.match(E.analyze(T()('4r 5a 6r')).err,/no es del mismo color/);
});
test('valor del comodín y orden',()=>{
  assert.equal(E.analyze(T()('5r 6r J')).points,18);
  assert.equal(E.analyze(T()('J 5r 6r')).points,15);
  assert.equal(E.analyze(T()('12r 13r J')).points,36);
  assert.equal(E.analyze(T()('10r J 10a')).points,30);
});
test('primera bajada de 30',()=>{
  let f=T();const r=f('7r 8r 9r 1a');
  let v=E.validateTurn([],[set(1,r.slice(0,3))],r,[r[3]],false,30);assert(!v.ok);assert.match(v.err,/suma 24, faltan 6/);
  f=T();const q=f('9r 10r 11r 1a');v=E.validateTurn([],[set(1,q.slice(0,3))],q,[q[3]],false,30);assert(v.ok);assert.equal(v.points,30);
  f=T();const t=f('2a 3a 4a'),m=f('10r 10a 10k 5a');
  v=E.validateTurn([set(1,t)],[set(1,[...t,m[3]]),set(2,m.slice(0,3))],m,[],false,30);assert(!v.ok,'no se puede tocar la mesa antes de bajar');
});
test('sustituir y recuperar el comodín',()=>{
  let f=T();const s=f('4r J 6r'),m=f('5r 9a 9n 9k 9r');
  const J=s[1];
  let v=E.validateTurn([set(1,s)],[set(1,[s[0],m[0],s[2]]),set(2,[m[1],m[2],J])],m.slice(0,3),[],true,30);assert(v.ok,v.err);
  /* sin poner el 5 rojo, el comodín no puede salir */
  f=T();const s2=f('4r 5r 6r J'),m2=f('9a 9n');
  v=E.validateTurn([set(1,s2)],[set(1,s2.slice(0,3)),set(2,[...m2,s2[3]])],m2,[],true,30);assert(!v.ok);assert.match(v.err,/comodín/);
  /* el comodín no puede volver al atril */
  v=E.validateTurn([set(1,s2)],[set(1,s2.slice(0,3))],m2,[...m2,s2[3]],true,30);assert(!v.ok);
});
test('penalización, robo, fin de ronda y puntos',()=>{
  const G=E.newMatch([{name:'a'},{name:'b'}],{});E.beginTurns(G);
  const p=G.turn,pool=G.pool.length;
  const r=E.compact(G.players[p].rack);E.setDraft(G,p,[{id:1,t:[r[0]]}],r.slice(1));
  const ev=E.endTurn(G,'play');assert.equal(ev.type,'penalty');assert.equal(G.players[p].rack.length,17);assert.equal(G.pool.length,pool-3);assert.equal(G.table.length,0);
  const q=G.turn;E.endTurn(G,'draw');assert.equal(G.players[q].rack.length,15);
  const w=G.turn,f=T();G.players[w].rack=f('11r 12r 13r');G.players[1-w].rack=f('5a J');
  E.startTurn(G);E.setDraft(G,w,[{id:1,t:G.players[w].rack.slice()}],[]);E.endTurn(G,'play');
  assert.equal(G.phase,'over');assert.equal(G.result.winner,w);assert.equal(G.players[w].score,35);assert.equal(G.players[1-w].score,-35);
});
test('sorteo sin empates y de mayor a menor',()=>{
  for(let k=0;k<300;k++){const n=2+k%7,o=E.orderDraw(n,E.fullSet(n>4?2:1));assert.equal(new Set(o.order).size,n);
    const first=o.rounds[0];for(let i=1;i<n;i++){const v=p=>E.tile(first.find(x=>x.p===p).tile).n;assert(v(o.order[i-1])>=v(o.order[i]));}}
});
test('el bot difícil reorganiza la mesa',()=>{
  const f=T();const t=f('3r 4r 5r 6r'),m=f('6a 6n');
  const r=B.plan({table:[set(1,t)],rack:m,opened:true,minMeld:30},'dificil');assert(r);assert.equal(E.flat(r.table).length,6);
  assert.equal(B.plan({table:[set(1,t)],rack:m,opened:true,minMeld:30},'medio'),null);
});
test('el comodín no cambia de valor por el orden en que se sueltan las fichas',()=>{
  const f=mk(),s=f('J 5r 6r'),m=f('7r');
  const v=E.validateTurn([set(1,s)],[set(1,[m[0],s[2],s[1],s[0]])],m,[],true,30);assert(v.ok,v.err);
});
/* fuzz: el resolutor exacto nunca pierde jugadas que la fuerza bruta encuentra */
test('resolutor contra fuerza bruta',()=>{
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  function brute(ids){let best=0;const n=ids.length;const valid=[];for(let m=1;m<1<<n;m++){const s=ids.filter((_,i)=>m>>i&1);if(s.length>=3&&E.analyze(s).ok)valid.push(m);}
    const memo=new Map();const go=mask=>{if(memo.has(mask))return memo.get(mask);let b=0;for(const v of valid)if((v&mask)===0){const r=ids.filter((_,i)=>v>>i&1).reduce((a,id)=>a+(E.isJoker(id)?0:E.tile(id).n+20),0)+go(mask|v);if(r>b)b=r;}memo.set(mask,b);return b;};return go(0);}
  for(let k=0;k<400;k++){
    const pool=E.fullSet(1).filter(id=>{const t=E.tile(id);return t.j?rnd()<.9:t.n<=6&&t.c<3||rnd()<.02;});E.shuffle(pool,rnd);const rack=pool.slice(0,11);
    const r=B.solve([],rack,{jokerCost:0,weight:n=>n+20,ms:5000});
    const got=r?r.used.reduce((a,id)=>a+(E.isJoker(id)?0:E.tile(id).n+20),0):0;
    assert.equal(got,brute(rack),'caso '+k+': '+rack.map(id=>{const t=E.tile(id);return t.j?'J':t.n+'ranK'[t.c];}).join(' '));
  }
});
