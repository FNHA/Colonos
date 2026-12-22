/* Partidas completas entre bots, comprobando cada jugada aceptada */
const E=require('../src/engine.js'),B=require('../src/bots.js');
function play(n,levels,seed,stats){
  let s=seed;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;const R=Math.random;Math.random=rnd;
  const G=E.newMatch(Array.from({length:n},(_,i)=>({name:'b'+i,bot:levels[i%levels.length]})),{},rnd);E.beginTurns(G);
  const total=(n>4?212:106);let turns=0;
  while(G.phase==='turn'){
    if(++turns>3000)throw new Error('no termina');
    const i=G.turn,p=G.players[i];const t0=Date.now();
    const r=B.plan({table:G.table,rack:p.rack,opened:p.opened,minMeld:G.opts.minMeld},p.bot,rnd);
    const ms=Date.now()-t0;stats.max=Math.max(stats.max||0,ms);
    if(r){const tiles=new Set(E.flat(r.table));if(!E.setDraft(G,i,r.table,p.rack.filter(x=>x!==null&&!tiles.has(x))))throw new Error('borrador rechazado');
      const v=E.check(G);if(!v.ok)throw new Error('jugada inválida del bot: '+v.err);const ev=E.endTurn(G,'play');if(ev.type!=='play')throw new Error(ev.type);stats[p.bot]=(stats[p.bot]||0)+v.placed.length;}
    else E.endTurn(G,'draw');
    for(const set of G.table)if(!E.analyze(set.t).ok)throw new Error('mesa inválida');
    const all=G.pool.concat(E.flat(G.table),...G.players.map(p=>E.compact(p.rack)));
    if(all.length!==total||new Set(all).size!==total)throw new Error('fichas perdidas');
  }
  Math.random=R;stats.wins=stats.wins||{};const w=G.players[G.result.winner].bot;stats.wins[w]=(stats.wins[w]||0)+1;stats[G.result.why]=(stats[G.result.why]||0)+1;return turns;
}
module.exports=play;
if(require.main===module){
  const N=+process.argv[2]||6;
  for(let n=2;n<=8;n++){const stats={};let t=0;const t0=Date.now();for(let k=0;k<N;k++)t+=play(n,n===2?(k%2?['dificil','medio']:['medio','dificil']):['dificil','medio','facil'],1000*n+k+1,stats);
    console.log(n,'jugadores',N,'partidas, turnos',Math.round(t/N),'max ms/jugada',stats.max,'ganadas',JSON.stringify(stats.wins),'fin',stats.out||0,'sin fichas /',stats.pool||0,'pozo', ((Date.now()-t0)/1000).toFixed(0)+'s');}
}
