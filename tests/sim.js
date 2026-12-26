// Partidas simuladas en todas las expansiones, mapas y números de jugadores: ni errores, ni jugadas ilegales, ni partidas eternas. Uso: node sim.js [repeticiones]
const w=require('./motor.js')(process.argv[3]);const N=+process.argv[2]||6;const med=a=>a.sort((x,y)=>x-y)[a.length>>1];const E={};let tot=0,bad=0;
const xps=['normal','fish','rivers','caravan','barb','pirates','oil','volcano','stone','space','xmas'];
for(const xp of xps)for(const map of ['classic','auto','explore'])for(const n of [3,4,6,8]){const R=[];for(let i=0;i<N;i++){const o={xp,map,events:i%2===0,heroes:i%3===0,dragon:i%2===1,missions:i%2===0,target:[10,8,12,10][i%4],teams:n===4&&i%5===4};let r;try{r=w.jugar(n,o,[1,2,3],9000);}catch(e){r={err:e.message+' '+(e.stack||'').split('\n').slice(1,4).join('|').replace(/https:\/\/x.local\//g,'')};}tot++;
 if(r.err||r.e||r.ph!=='over'){bad++;const k=(r.err?'ERROR '+r.err:r.e?'ILEGAL '+r.e.slice(0,2).join(';').replace(/\d+/g,'#'):r.st>5?'ATASCO '+r.ph:'ETERNA')+'';E[k]=E[k]||[];E[k].push([xp,map,n,JSON.stringify(o).length,r.r,r.vp&&r.vp.join('/'),r.s?r.s.slice(0,60):'']);}else R.push(r.r);}
 }
console.log('partidas',tot,'malas',bad);for(const k in E)console.log(E[k].length+'x',k,JSON.stringify(E[k].slice(0,4)));console.log(w.errs.slice(0,4));
process.exit(bad||w.errs.length?1:0);
