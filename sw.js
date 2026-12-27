/* Colonos de la Isla: copia sin conexión */
const V='fdf824af',CACHE='colonos-'+V,FILES=["./", "index.html", "three.min.js?v=fdf824af", "fx.js?v=fdf824af", "mus.json?v=fdf824af", "nar.json?v=fdf824af", "ptex.json?v=fdf824af", "pmod.json?v=fdf824af", "amb.json?v=fdf824af", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-mask.png", "a/066b1a8b2cfc.jpg", "a/1672c7e9e84a.jpg", "a/1accbb7fd416.mp3", "a/1f38be6a319e.mp3", "a/20c984dbb836.jpg", "a/230aeddf5d2f.jpg", "a/28f75af31145.exr", "a/2b1a85a7f07a.mp3", "a/2c21a57bf047.jpg", "a/3211bd20edee.mp3", "a/3298f8602e32.jpg", "a/3de6e9a7b7ad.jpg", "a/41eb1d0d8080.jpg", "a/427adb4154d7.mp3", "a/445d560365cd.mp3", "a/4c01a05cb6c4.mp3", "a/4dc84fa6cea5.mp3", "a/50756aa89fc8.jpg", "a/54e34002dcaf.mp3", "a/5b00e6d37e30.mp3", "a/5c0977ac1f1b.mp3", "a/5ce26d708d72.mp3", "a/5e1313dd3338.mp3", "a/5eb5e53eefe7.mp3", "a/68d9bf15c5f7.glb", "a/6fd5cc69b055.mp3", "a/702db0228aaf.mp3", "a/7065bfa0cb45.glb", "a/7314816a114d.jpg", "a/7cb1dd60724f.mp3", "a/8779bb7f1c9c.jpg", "a/8b14dfeeff5e.jpg", "a/b29a26b0da28.jpg", "a/b619e3643cec.jpg", "a/bbaf9766dde1.jpg", "a/c1ab207c5860.jpg", "a/c59811f59d36.mp3", "a/c7ee9d384bef.mp3", "a/ca09401598c9.mp3", "a/ca1859c76c93.mp3", "a/d37811932200.mp3", "a/d68ef22ff09a.mp3", "a/db2d6c17fee7.jpg", "a/e8f4c20b43e6.mp3", "a/f003a15c3e35.jpg", "a/f7fe0892e0ac.mp3", "a/f984237278c0.jpg", "a/menu-isla.jpg"];
const tell=m=>self.clients.matchAll({includeUncontrolled:true,type:'window'}).then(cs=>cs.forEach(c=>c.postMessage(m)));
let busy=null;
const precache=()=>busy||(busy=(async()=>{
  const c=await caches.open(CACHE);let n=0,bad=0;const tot=FILES.length,todo=FILES.slice();
  const run=async()=>{while(todo.length){const f=todo.shift();try{if(!(await c.match(f))){let r=/^(\.\/|index\.html|manifest\.webmanifest|icon-)/.test(f)?null:await caches.match(f);if(!r){r=await fetch(f,{cache:'reload'});if(!r.ok)throw 0;}await c.put(f,r);}}catch(x){bad++;}n++;if(n%8===0||n===tot)tell({t:'swprog',n,tot});}};
  await Promise.all([run(),run(),run(),run()]);
  if(!bad){await c.put('ready.txt',new Response(V));tell({t:'swready',v:V});}else tell({t:'swfail',bad});
  busy=null;
})());
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(precache().catch(()=>{}));});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{const ks=await caches.keys();await Promise.all(ks.filter(k=>k.startsWith('colonos-')&&k!==CACHE).map(k=>caches.delete(k)));await self.clients.claim();})());});
self.addEventListener('message',e=>{if(e.data!=='status')return;caches.open(CACHE).then(c=>c.match('ready.txt')).then(r=>{if(r)e.source&&e.source.postMessage({t:'swready',v:V});else if(self.navigator.onLine!==false)precache();});});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;const u=new URL(req.url);if(u.origin!==location.origin)return;
  if(/version\.json$/.test(u.pathname))return;
  if(req.mode==='navigate'){e.respondWith((async()=>{
    try{const ctl=new AbortController();const to=setTimeout(()=>ctl.abort(),4000);const r=await fetch(req,{signal:ctl.signal});clearTimeout(to);return r;}
    catch(x){return (await caches.match('index.html',{ignoreSearch:true}))||(await caches.match('./',{ignoreSearch:true}))||Response.error();}})());return;}
  e.respondWith((async()=>{
    const hit=await caches.match(req)||await caches.match(req,{ignoreSearch:true});if(hit)return hit;
    try{const r=await fetch(req);if(r.ok&&/\/a\//.test(u.pathname)){const c=await caches.open(CACHE);c.put(req,r.clone());}return r;}catch(x){return Response.error();}})());
});
