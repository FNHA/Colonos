/* Sonidos CC0 (SFX Kit de Wyzowl). Se desbloquean con el primer toque. */
(function(){
'use strict';
const NAMES=['place','place2','slide','draw','tap','turn','good','win','bad','pop','note'];
let ctx=null,buf={},musGain=null,musT=null;
const A={on:true,music:false,
  unlock(){
    try{if(navigator.audioSession)navigator.audioSession.type='playback';}catch(e){}
    if(!ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ctx=new C();musGain=ctx.createGain();musGain.gain.value=.12;musGain.connect(ctx.destination);
      NAMES.forEach(n=>{const u=window.__SFX&&window.__SFX[n];if(u)fetch(u).then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b,d=>{buf[n]=d;},()=>{})).catch(()=>{});});A.setMusic(A.music);}
    if(ctx.state!=='running')ctx.resume().catch(()=>{});
  },
  ready:()=>!!ctx&&ctx.state==='running',
  play(n,vol,rate,delay,out){
    if(!ctx||!buf[n]||(!out&&!A.on))return;
    const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buf[n];s.playbackRate.value=rate||1;g.gain.value=vol===undefined?.7:vol;
    s.connect(g);g.connect(out||ctx.destination);s.start(ctx.currentTime+(delay||0));
  },
  clack(count){for(let i=0;i<Math.min(count,7);i++)A.play(i%2?'place2':'place',.8,.92+Math.random()*.2,i*.09);},
  /* música suave: notas sueltas de una escala pentatónica */
  setMusic(v){A.music=v;clearInterval(musT);if(!v)return;let step=0;const scale=[0,2,4,7,9,12,14];let i=2;
    musT=setInterval(()=>{if(!ctx||!A.on)return;i=Math.max(0,Math.min(scale.length-1,i+Math.floor(Math.random()*5)-2));A.play('note',.9,Math.pow(2,(scale[i]-12)/12),0,musGain);
      if(step++%4===0)A.play('note',.6,Math.pow(2,(scale[i%3*2]-24)/12),0,musGain);},1100);}
};
window.Sound=A;
document.addEventListener('pointerdown',()=>A.unlock(),{capture:true});
document.addEventListener('touchend',()=>A.unlock(),{capture:true});
})();
