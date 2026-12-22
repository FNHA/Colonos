const play=require('./sim.js');
for(const [a,b] of [['facil','medio'],['medio','dificil']]){const st={};for(let k=0;k<60;k++)play(2,k%2?[a,b]:[b,a],77+k,st);console.log(a,'contra',b,JSON.stringify(st.wins));}
