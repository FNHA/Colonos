/* ---------- tablero 3D (Three.js) ---------- */
const VIG_HTML='<svg viewBox="0 0 80 80" width="58" height="58" style="position:absolute;left:10px;bottom:8px;opacity:.85"><circle cx="40" cy="40" r="30" fill="rgba(20,12,4,.35)" stroke="#d6b160" stroke-width="1.6"/><circle cx="40" cy="40" r="24" fill="none" stroke="#d6b160" stroke-width=".7"/><path d="M40 6 L45 40 L40 74 L35 40Z" fill="#d6b160"/><path d="M6 40 L40 35 L74 40 L40 45Z" fill="#a98a45"/><path d="M40 12 L43 40 L40 40Z" fill="#f3dc9c"/><text x="40" y="5" text-anchor="middle" font-family="Georgia,serif" font-size="9" font-weight="700" fill="#f3dc9c">N</text></svg>';
const R3={ok:false,on:false,theta:0,phi:.92,dist:650,tt:0,tp:.92,td:650,pops:[],glow:{},tokens:[],tiles:{},hits:[],pulse:[],sig:null,last:0,W:568,H:456,boats:[]};
const TY=7;
const col3=h=>new THREE.Color(h).convertSRGBToLinear();
const MAT={};
function m3(c,o){const k=c+(o?JSON.stringify(o):'');if(!MAT[k])MAT[k]=new THREE.MeshStandardMaterial(Object.assign({color:col3(c),roughness:.8,metalness:0},o||{}));return MAT[k];}
function hexShape(R){const s=new THREE.Shape();for(let i=0;i<6;i++){const a=(60*i-30)*Math.PI/180,x=R*Math.cos(a),y=-R*Math.sin(a);if(i)s.lineTo(x,y);else s.moveTo(x,y);}s.closePath();return s;}
let GEO=null;
function geos(){
  if(GEO)return GEO;GEO={};
  GEO.tile=new THREE.ExtrudeGeometry(hexShape(47.2),{depth:14.6,bevelEnabled:true,bevelThickness:1.2,bevelSize:1.2,bevelOffset:-1.2,bevelSegments:2});GEO.tile.rotateX(-Math.PI/2);GEO.tile.translate(0,-8.8,0);
  GEO.sand=new THREE.ExtrudeGeometry(hexShape(51.5),{depth:11.4,bevelEnabled:true,bevelThickness:.8,bevelSize:.8,bevelOffset:-.8,bevelSegments:1});GEO.sand.rotateX(-Math.PI/2);GEO.sand.translate(0,-9.2,0);
  GEO.hex=new THREE.ShapeGeometry(hexShape(43));GEO.hex.rotateX(-Math.PI/2);
  GEO.box=new THREE.BoxGeometry(1,1,1);
  GEO.trunk=new THREE.CylinderGeometry(1,1.3,4,6);
  GEO.cA=new THREE.ConeGeometry(7.5,9,7);GEO.cB=new THREE.ConeGeometry(6,8,7);GEO.cC=new THREE.ConeGeometry(4,7,7);
  GEO.sph=new THREE.SphereGeometry(1,12,9);
  GEO.hump=new THREE.SphereGeometry(1,14,8,0,Math.PI*2,0,Math.PI/2);
  GEO.rock=new THREE.DodecahedronGeometry(1,0);
  GEO.ring=new THREE.TorusGeometry(6.2,1.3,8,24);GEO.ring.rotateX(Math.PI/2);
  GEO.disc=new THREE.CylinderGeometry(5.4,5.4,.8,20);
  GEO.cone4=new THREE.ConeGeometry(1,1,4);GEO.cone4.rotateY(Math.PI/4);
  GEO.cyl=new THREE.CylinderGeometry(1,1,1,14);GEO.cone=new THREE.ConeGeometry(1,1,8);GEO.oak=new THREE.IcosahedronGeometry(1,1);{const pa=GEO.oak.attributes.position;for(let i=0;i<pa.count;i++){const x=pa.getX(i),y=pa.getY(i),z=pa.getZ(i),k=.82+.36*hsh(Math.round(x*100),Math.round(y*100),Math.round(z*100));pa.setXYZ(i,x*k,y*k,z*k);}GEO.oak.computeVertexNormals();}
  GEO.lathe=new THREE.LatheGeometry([[0,0],[7,0],[7,1.6],[5.4,4.2],[3.7,13],[5,14.2],[3.3,15.6],[0,15.8]].map(p=>new THREE.Vector2(p[0],p[1])),18);
  return GEO;
}
const _e=new THREE.Euler(),_q=new THREE.Quaternion(),_p=new THREE.Vector3(),_s=new THREE.Vector3();
function MX(x,y,z,sx,sy,sz,ry,rx,rz){_e.set(rx||0,ry||0,rz||0);_q.setFromEuler(_e);_p.set(x,y,z);_s.set(sx,sy,sz);return new THREE.Matrix4().compose(_p,_q,_s);}
function inst(geo,mat,list,cols){
  if(!list.length)return null;
  const im=new THREE.InstancedMesh(geo,mat,list.length);
  list.forEach((m,i)=>{im.setMatrixAt(i,m);if(cols)im.setColorAt(i,col3(cols[i]));});
  im.instanceMatrix.needsUpdate=true;if(cols)im.instanceColor.needsUpdate=true;
  im.castShadow=true;im.receiveShadow=true;im.frustumCulled=false;return im;
}
function cvs(n){const c=document.createElement('canvas');c.width=c.height=n;return c;}
function tex(c,srgb){const t=new THREE.CanvasTexture(c);if(srgb!==false)t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t;}
function groundTex(t,seed){
  const N=QL[R3.q].tx,c=cvs(N),g=c.getContext('2d'),rnd=rng(seed*977+3),k=N/96;
  const gr=g.createRadialGradient(N*.36,N*.3,8,N*.5,N*.5,N*.75);gr.addColorStop(0,TC[t][0]);gr.addColorStop(1,TC[t][1]);g.fillStyle=gr;g.fillRect(0,0,N,N);
  const blot=(n,a,b,f)=>{for(let i=0;i<n;i++){g.fillStyle=f(i);g.beginPath();g.arc(rnd()*N,rnd()*N,(a+rnd()*(b-a))*k,0,6.283);g.fill();}};
  if(t==='wood'){blot(44,3,11,i=>i%2?'rgba(10,50,15,.17)':'rgba(150,210,95,.10)');}
  else if(t==='sheep'){blot(36,3,10,i=>i%2?'rgba(255,255,200,.10)':'rgba(30,90,20,.12)');g.strokeStyle='rgba(60,120,30,.55)';g.lineWidth=1;g.beginPath();for(let i=0;i<280;i++){const x=rnd()*N,y=rnd()*N;g.moveTo(x,y);g.lineTo(x+(rnd()-.5)*3,y-3-rnd()*3);}g.stroke();}
  else if(t==='wheat'){g.save();g.translate(N/2,N/2);g.rotate((rnd()-.5)*.9);for(let i=-24;i<24;i++){g.fillStyle=i%2?'#f6e27a':'#d9b02c';g.fillRect(-N,i*9,N*2,9);}g.restore();blot(24,3,9,i=>'rgba(120,80,0,.07)');}
  else if(t==='brick'){blot(34,3,10,i=>i%2?'rgba(255,225,190,.13)':'rgba(70,20,5,.15)');g.strokeStyle='rgba(80,25,8,.32)';g.lineWidth=1.6;for(let y=-20;y<N+20;y+=15){g.beginPath();g.moveTo(-10,y);for(let x=0;x<=N+10;x+=16)g.quadraticCurveTo(x+8,y-8,x+16,y);g.stroke();}}
  else if(t==='ore'){blot(60,1.5,6,i=>i%2?'rgba(255,255,255,.13)':'rgba(30,35,50,.17)');g.strokeStyle='rgba(40,45,60,.35)';g.lineWidth=1;for(let i=0;i<14;i++){let x=rnd()*N,y=rnd()*N;g.beginPath();g.moveTo(x,y);for(let j=0;j<4;j++){x+=(rnd()-.5)*30;y+=(rnd()-.5)*30;g.lineTo(x,y);}g.stroke();}}
  else{for(let y=16;y<N;y+=30){g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=4;g.beginPath();g.moveTo(-10,y);for(let x=0;x<=N+10;x+=40)g.quadraticCurveTo(x+20,y-12,x+40,y);g.stroke();g.strokeStyle='rgba(150,105,40,.22)';g.lineWidth=3;g.beginPath();g.moveTo(-10,y+5);for(let x=0;x<=N+10;x+=40)g.quadraticCurveTo(x+20,y-7,x+40,y+5);g.stroke();}blot(60,.8,2.2,i=>'rgba(120,90,40,.25)');}
  const T=tex(c);T.repeat.set(1/96,1/96);T.offset.set(.5,.5);return T;
}
const numTexC={};
function numTex(n,terr){
  const ico=CLR.on&&terr&&RI[terr]?RI[terr].e:'';const key=n+(ico?'_'+terr:'');
  if(numTexC[key])return numTexC[key];
  const N=256,c=cvs(N),g=c.getContext('2d'),red=n===6||n===8,ink=red?'#c4101f':'#3a2f1b';
  const gr=g.createRadialGradient(N*.38,N*.32,10,N/2,N/2,N*.55);gr.addColorStop(0,'#fffaf0');gr.addColorStop(.7,'#f1e3ba');gr.addColorStop(1,'#d3ba80');
  g.fillStyle=gr;g.beginPath();g.arc(N/2,N/2,N/2,0,6.283);g.fill();
  g.strokeStyle='rgba(120,95,40,.45)';g.lineWidth=4;g.beginPath();g.arc(N/2,N/2,N/2-20,0,6.283);g.stroke();
  const dy=ico?18:0;if(ico){g.font='52px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(ico,N/2,N*.17);}
  g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';g.font=`bold ${ico?118:140}px Georgia,serif`;g.fillText(String(n),N/2,N/2-16+dy);
  const dots=6-Math.abs(7-n);for(let i=0;i<dots;i++){g.beginPath();g.arc(N/2+(i-(dots-1)/2)*20,N/2+68+dy*.4,6,0,6.283);g.fill();}
  return numTexC[key]=tex(c);
}
const portTexC={};
function portTex(type){
  if(portTexC[type])return portTexC[type];
  const N=128,c=cvs(N),g=c.getContext('2d');
  const gr=g.createRadialGradient(N*.4,N*.35,4,N/2,N/2,N/2);gr.addColorStop(0,'#cf9a5e');gr.addColorStop(1,'#6b4222');
  g.fillStyle=gr;g.beginPath();g.arc(N/2,N/2,N/2-3,0,6.283);g.fill();g.strokeStyle='#3d2410';g.lineWidth=3;g.stroke();
  g.fillStyle='#fff4d6';g.beginPath();g.arc(N/2,N/2,N/2-13,0,6.283);g.fill();
  g.fillStyle='#3a2f1b';g.textAlign='center';g.textBaseline='middle';
  if(type==='any'){g.font='bold 40px Georgia,serif';g.fillText('3:1',N/2,N/2+2);}
  else{g.font='44px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';g.fillText(RI[type].e,N/2,N/2-9);g.font='bold 24px Georgia,serif';g.fillText('2:1',N/2,N/2+30);}
  return portTexC[type]=tex(c);
}
function seaTex(){
  const N=512,c=cvs(N),g=c.getContext('2d'),rnd=rng(4242);
  g.fillStyle='#bfe3f4';g.fillRect(0,0,N,N);
  for(let i=0;i<70;i++){g.fillStyle=i%2?'rgba(120,180,215,.22)':'rgba(255,255,255,.12)';g.beginPath();g.ellipse(rnd()*N,rnd()*N,10+rnd()*34,4+rnd()*12,rnd()*3,0,6.283);g.fill();}
  g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=2;g.lineCap='round';
  for(let i=0;i<46;i++){const x=rnd()*N,y=rnd()*N,w=14+rnd()*24;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+w/2,y-6,x+w,y);g.stroke();}
  const T=tex(c);T.wrapS=T.wrapT=THREE.RepeatWrapping;T.repeat.set(10,10);return T;
}
function foamTex(){
  const N=1024,c=cvs(N),g=c.getContext('2d'),sc=N/560;
  g.translate(N/2,N/2);g.scale(sc,sc);g.lineJoin='round';
  const hx=[];for(let q=-2;q<=2;q++)for(let r=-2;r<=2;r++){if(Math.abs(q+r)>2)continue;hx.push([S*SQ3*(q+r/2),S*1.5*r]);}
  const path=(x,y,R)=>{g.beginPath();for(let i=0;i<6;i++){const a=(60*i-30)*Math.PI/180;const px=x+R*Math.cos(a),py=y+R*Math.sin(a);i?g.lineTo(px,py):g.moveTo(px,py);}g.closePath();};
  g.shadowColor='rgba(255,255,255,1)';g.shadowBlur=18*sc;g.strokeStyle='rgba(255,255,255,.9)';g.fillStyle='rgba(255,255,255,.9)';g.lineWidth=20;
  hx.forEach(h=>{path(h[0],h[1],54);g.stroke();g.fill();});
  return tex(c);
}
function initLights(sc){
  sc.add(R3.hemi=new THREE.HemisphereLight(col3('#8f9cc0'),col3('#4a3a30'),.42));
  const sun=new THREE.DirectionalLight(col3('#ffa860'),2.5);R3.sun=sun;sun.position.set(-300,330,250);sun.castShadow=true;
  const mq=QL[R3.q].sh;sun.shadow.mapSize.set(mq,mq);
  const c=sun.shadow.camera;c.left=-310;c.right=310;c.top=310;c.bottom=-310;c.near=100;c.far=1200;sun.shadow.bias=-.0008;sun.shadow.radius=3;
  sc.add(sun);
  const rim=new THREE.DirectionalLight(col3('#5a78d8'),.42);rim.position.set(260,160,-240);sc.add(rim);
}
function skyTex(){const c=cvs(2);c.width=2;c.height=256;const g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#101d38');gr.addColorStop(.5,'#3f5f86');gr.addColorStop(.85,'#c89a72');gr.addColorStop(1,'#efc48a');g.fillStyle=gr;g.fillRect(0,0,2,256);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t;}
function buildFixed(sc){
  R3.fx=[];
  // islas lejanas entre la bruma
  for(let i=0;i<11;i++){
    const rnd=rng(900+i),a=i/11*6.283+rnd()*.4,rr=700+rnd()*320,H=50+rnd()*50;
    const mt=mountainGeo(500+i,{R:60,N:32,round:true,m0:.35,m1:.95,rot:rnd()*6.28,pal:PAL_ISL,peaks:[[0,0,H,46],[-20,12,H*.6,28],[22,-10,H*.55,26]]});
    const m=new THREE.Mesh(mt.geo,vcMat());m.position.set(Math.cos(a)*rr,-5.4,Math.sin(a)*rr);const s=2+rnd()*1.6;m.scale.set(s,s*.8,s);sc.add(m);
  }
  // dragon
  const d=dragonGroup();d.scale.setScalar(.46);sc.add(d);R3.fx.push({k:'orbit',o:d,cx:0,cz:0,r:215,y:120,sp:.07,a0:1,ph:0,bobY:9,fr:1.9,fa:.5,bank:.32});
  // gaviotas
  for(let i=0;i<1;i++){const b=birdGroup('gull');sc.add(b);R3.fx.push({k:'orbit',o:b,cx:0,cz:0,r:270+i*22,y:46+i*6,sp:(i%2?-1:1)*(.14+.03*i),a0:i*1.7,ph:i,bobY:4,fr:5,fa:.45,bank:.3});}
  // delfines
  for(let i=0;i<3;i++){const dl=dolphinGroup();dl.scale.setScalar(1.15);sc.add(dl);R3.fx.push({k:'dolphin',o:dl,T:9+i*2.3,ph:i*3.1,id:i,r:300,h:16});}
}
/* ---------- epic fantasy: ruido, montañas, animales ---------- */
function hsh(x,y,s){let h=(x*374761393+y*668265263+s*1274126177)|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return (h>>>0)/4294967296;}
function vnoise(x,y,s){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
  const a=hsh(xi,yi,s),b=hsh(xi+1,yi,s),c=hsh(xi,yi+1,s),d=hsh(xi+1,yi+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
function fbm(x,y,s,o){let a=.5,f=1,t=0;for(let i=0;i<(o||4);i++){t+=a*vnoise(x*f,y*f,s+i*17);f*=2.03;a*=.5;}return t;}
function ridge(x,y,s,o){let a=.5,f=1,t=0;for(let i=0;i<(o||4);i++){t+=a*(1-Math.abs(vnoise(x*f,y*f,s+i*31)*2-1));f*=2.1;a*=.5;}return t;}
const sm3=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
const hx3=h=>{const c=new THREE.Color(h);return [c.r,c.g,c.b];};
const mix3=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];

/* montaña con relieve: malla de alturas con picos, crestas y nieve */
function mountainGeo(seed,o){
  const N=o.N||40,R=o.R||46,st=2*R/N,A=40.2,cr=Math.cos(o.rot||0),sr=Math.sin(o.rot||0);
  const pk=o.peaks.map(p=>[p[0]*cr-p[1]*sr,p[0]*sr+p[1]*cr,p[2],p[3]]);
  const mask=(x,z)=>{const n=o.round?Math.hypot(x,z)/R:Math.max(Math.abs(x),Math.abs(x*.5+z*.8660254),Math.abs(x*.5-z*.8660254))/A;return 1-sm3(o.m0||.66,o.m1||.97,n);};
  const hf=(x,z)=>{
    let h=0;for(const p of pk){const d=Math.hypot(x-p[0],z-p[1])/p[3];if(d<1)h=Math.max(h,p[2]*Math.pow(1-d,1.45));}
    const r=ridge(x*.05,z*.05,seed,4);
    h=h*(.8+.36*r)+fbm(x*.13,z*.13,seed+9,3)*3.4*Math.min(1,h/10);
    let m=mask(x,z);if(o.clr)m*=sm3(o.clr[0],o.clr[1],Math.hypot(x,z));
    return Math.max(0,h*m);
  };
  const W=N+1,pos=new Float32Array(W*W*3),hs=new Float32Array(W*W);
  for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const x=-R+i*st,z=-R+j*st,h=hf(x,z),k=j*W+i;hs[k]=h;pos[k*3]=x;pos[k*3+1]=h;pos[k*3+2]=z;}
  const idx=[],thr=o.round?.05:.4;
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
    const a=j*W+i,b=a+1,c=a+W,d=c+1;
    if(Math.max(hs[a],hs[b],hs[c])>thr)idx.push(a,c,b);
    if(Math.max(hs[b],hs[c],hs[d])>thr)idx.push(b,c,d);
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();
  const nr=geo.attributes.normal.array,col=new Float32Array(W*W*3),P=o.pal;
  const rA=hx3(P.rockA),rB=hx3(P.rockB),dk=hx3(P.dark),gr=hx3(P.grass),sn=hx3(P.snowC),sd=P.sand?hx3(P.sand):null;
  for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
    const k=j*W+i,h=hs[k],x=-R+i*st,z=-R+j*st,s=1-nr[k*3+1],n1=fbm(x*.2,z*.2,seed+3,3),n2=vnoise(x*.7,z*.7,seed+5);
    let c=mix3(rA,rB,Math.max(0,Math.min(1,n1*1.5-.1+(s<.3?.12:-.05))));
    c=mix3(c,dk,sm3(.42,.85,s)*.75);
    c=mix3(c,gr,sm3(P.gh+2,P.gh-2,h+n2*3)*(1-sm3(.35,.62,s)));
    if(sd)c=mix3(c,sd,sm3(2.4,.5,h));
    const sl=P.snow+(n1-.5)*10;c=mix3(c,sn,sm3(sl-3,sl+3,h)*(1-sm3(.62,.96,s))*(.55+.45*sm3(.35,.6,n2)));
    const sh=.82+.18*n2;
    col[k*3]=Math.pow(c[0]*sh,2.2);col[k*3+1]=Math.pow(c[1]*sh,2.2);col[k*3+2]=Math.pow(c[2]*sh,2.2);
  }
  geo.setAttribute('color',new THREE.BufferAttribute(col,3));
  return {geo,hf,pk};
}
const PAL_MT={rockA:'#5f6372',rockB:'#bd9d82',dark:'#2c2d38',grass:'#4f6a2e',gh:4.5,snow:24,snowC:'#fbf2e6'};
const PAL_ISL={rockA:'#4c5674',rockB:'#8f7c86',dark:'#262a3e',grass:'#3f5a3a',gh:20,snow:62,snowC:'#eef3fb',sand:'#d9c892'};
let M_V=null;
function vcMat(){return M_V||(M_V=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:0}));}

/* fusiona partes en una sola malla con colores por vértice */
function mergeParts(parts){
  const pos=[],nor=[],col=[];
  parts.forEach(p=>{
    const g=p.g.index?p.g.toNonIndexed():p.g.clone();g.applyMatrix4(p.m);
    const pa=g.attributes.position.array,na=g.attributes.normal.array,c=col3(p.c);
    for(let i=0;i<pa.length;i++){pos.push(pa[i]);nor.push(na[i]);}
    for(let i=0;i<pa.length/3;i++)col.push(c.r,c.g,c.b);
    g.dispose();
  });
  const G2=new THREE.BufferGeometry();
  G2.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G2.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));G2.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  return G2;
}
const PT=(g,x,y,z,sx,sy,sz,c,rx,ry,rz)=>({g,m:MX(x,y,z,sx,sy,sz,ry,rx,rz),c});
let M_A=null,M_W=null;
function aMat(){return M_A||(M_A=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,metalness:0,flatShading:true}));}
function wMat(){return M_W||(M_W=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,metalness:0,flatShading:true,side:THREE.DoubleSide}));}

/* cuadrúpedo genérico mirando a +x */
function quad(o){
  const g=GEO,B=[],H=[],L=o.lh,by=L+o.by,c=o.c;
  B.push(PT(g.sph,0,by,0,o.bl,o.bh,o.bw,c.body));
  if(c.belly)B.push(PT(g.sph,o.bl*.1,by-o.bh*.4,0,o.bl*.85,o.bh*.62,o.bw*.9,c.belly));
  [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(s=>B.push(PT(g.cyl,s[0]*o.lx,L/2,s[1]*o.lz,o.lw,L,o.lw,c.leg||c.body)));
  const bx=o.bl*.82,byy=by+o.bh*.35,sn=Math.sin(o.nt),cs=Math.cos(o.nt);
  B.push(PT(g.cyl,bx+sn*o.nl/2,byy+cs*o.nl/2,0,o.nw,o.nl,o.nw,c.neck||c.body,0,0,-o.nt));
  const px=bx+sn*o.nl,py=byy+cs*o.nl;
  H.push(PT(g.sph,px+o.hl*.55,py,0,o.hl,o.hh,o.hw,c.head||c.body));
  H.push(PT(g.sph,px+o.hl*1.35,py-o.hh*.25,0,o.hl*.55,o.hh*.62,o.hw*.62,c.snout||c.head||c.body));
  if(o.tail)B.push(PT(g.cyl,-o.bl*.98,by+o.bh*.15,0,o.tail[0],o.tail[1],o.tail[0],c.tail||c.body,0,0,o.tail[2]));
  if(o.extra)o.extra(B,H,{px,py,by,bx,byy});
  return {body:B,head:H,piv:[px,py,0]};
}
const AB={
  deer(){return quad({lh:8,by:1,bl:5,bh:2.6,bw:2.2,lx:3.2,lz:1.2,lw:.55,nt:.75,nl:5.2,nw:.95,hl:2,hh:1.05,hw:.95,tail:[.7,2,.5],
    c:{body:'#a06c3c',belly:'#d9c39b',leg:'#6e4b2b',snout:'#3a2a20',tail:'#f2ebdc'},
    extra(B,H,p){[1,-1].forEach(s=>{
      H.push(PT(GEO.cyl,p.px+.6,p.py+1.9,s*.7,.22,3.4,.22,'#e8dcbc',s*.35,0,-.3));
      H.push(PT(GEO.cyl,p.px+1.3,p.py+3.5,s*1.2,.18,2,.18,'#e8dcbc',s*.3,0,-.9));
      H.push(PT(GEO.cyl,p.px+.1,p.py+3.7,s*.8,.18,1.8,.18,'#e8dcbc',s*.2,0,.2));
      H.push(PT(GEO.cone,p.px-.2,p.py+.8,s*1.1,.5,1.5,.35,'#a06c3c',s*.8,0,.3));});}});},
  wolf(){return quad({lh:4.5,by:.8,bl:3.8,bh:1.7,bw:1.5,lx:2.4,lz:.85,lw:.45,nt:.5,nl:2.4,nw:.9,hl:1.6,hh:.9,hw:.8,tail:[.5,3.6,.9],
    c:{body:'#8b8e93',belly:'#c4c6ca',leg:'#6e7075',snout:'#c4c6ca',tail:'#7c7f84'},
    extra(B,H,p){[1,-1].forEach(s=>H.push(PT(GEO.cone,p.px+.5,p.py+1.1,s*.5,.45,1.1,.35,'#6e7075')));}});},
  horse(c1,c2){return ()=>quad({lh:8.4,by:1.1,bl:6.2,bh:2.9,bw:2.4,lx:4.1,lz:1.3,lw:.6,nt:.8,nl:6.2,nw:1.4,hl:2.4,hh:1.1,hw:.95,tail:[.7,5.4,.5],
    c:{body:c1,leg:c1,tail:c2,snout:'#2a1c16'},
    extra(B,H,p){for(let i=0;i<5;i++)B.push(PT(GEO.sph,p.bx+Math.sin(.8)*i*1.3-.9,p.byy+Math.cos(.8)*i*1.3+.6,0,.7,1.1,.55,c2));
      [1,-1].forEach(s=>H.push(PT(GEO.cone,p.px-.1,p.py+1.2,s*.55,.4,1,.3,c1)));
      [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(s=>B.push(PT(GEO.cyl,s[0]*4.1,.5,s[1]*1.3,.7,1,.7,'#1d1612')));}});},
  cow(){return quad({lh:6.6,by:.9,bl:5.6,bh:3,bw:2.8,lx:3.3,lz:1.4,lw:.8,nt:.45,nl:2.6,nw:1.5,hl:1.9,hh:1.3,hw:1.15,tail:[.35,4,.15],
    c:{body:'#f1efe8',leg:'#e4e0d6',snout:'#e8a9a2',tail:'#2b2b2b'},
    extra(B,H,p){[[1.6,1.5],[-1.4,1.1],[.2,2.6]].forEach((q,i)=>[1,-1].forEach(s=>B.push(PT(GEO.sph,q[0],p.by+q[1],s*2.35,1.5,1.1,.45,'#2b2b2b'))));
      [1,-1].forEach(s=>{H.push(PT(GEO.cone,p.px+.2,p.py+1.3,s*.9,.3,1.4,.3,'#e9e1c6',s*.6));H.push(PT(GEO.sph,p.px-.1,p.py+.7,s*1.3,.7,.3,.5,'#d9a7a0'));});}});},
  goat(){return quad({lh:4.2,by:.9,bl:3.1,bh:1.6,bw:1.4,lx:1.9,lz:.75,lw:.4,nt:.6,nl:2,nw:.8,hl:1.3,hh:.8,hw:.7,tail:[.4,1.2,-.4],
    c:{body:'#ebe6d8',leg:'#cfc9b8',snout:'#cfc9b8',tail:'#ebe6d8'},
    extra(B,H,p){[1,-1].forEach(s=>H.push(PT(GEO.cyl,p.px-.2,p.py+1.4,s*.45,.2,2.6,.2,'#b9ae92',s*.2,0,.75)));H.push(PT(GEO.sph,p.px+1.1,p.py-.9,0,.3,.8,.3,'#cfc9b8'));}});},
  camel(){return quad({lh:10,by:.7,bl:5.4,bh:2.6,bw:2.2,lx:3.8,lz:1.2,lw:.6,nt:.5,nl:6.2,nw:1.05,hl:2,hh:1,hw:.9,tail:[.4,2.4,.4],
    c:{body:'#c79a5a',leg:'#b98a4e',snout:'#9c7340'},
    extra(B,H,p){B.push(PT(GEO.sph,-1.6,p.by+2.3,0,1.9,2.1,1.6,'#c79a5a'));B.push(PT(GEO.sph,2.1,p.by+2.2,0,1.8,2,1.5,'#c79a5a'));}});},
  scorpion(){const B=[],c='#6e2a15';B.push(PT(GEO.sph,0,.9,0,2.1,.8,1.4,c));B.push(PT(GEO.sph,2.4,.9,0,1,.7,1,c));
    [[-1,0],[-1,1],[-1,-1]].forEach(()=>0);
    [1,-1].forEach(s=>{B.push(PT(GEO.cyl,3.4,.9,s*1.4,.22,2.4,.22,c,0,0,1.2*s*0));B.push(PT(GEO.sph,4.6,.9,s*1.9,.8,.5,.55,'#8a3a1e'));
      [-1,0,1].forEach(k=>B.push(PT(GEO.cyl,k*1.1,.45,s*1.5,.12,1.3,.12,c,s*.9,0,0)));});
    [[-2.6,1.9],[-3.4,3.1],[-2.7,4.2],[-1.4,4.8]].forEach((q,i)=>B.push(PT(GEO.sph,q[0],q[1],0,.8-.08*i,.8-.08*i,.7,c)));
    B.push(PT(GEO.cone,-.6,4.7,0,.3,1.1,.3,'#d7b45a',0,0,.9));return {body:B,head:null,piv:[0,0,0]};}
};
AB.horseW=AB.horse('#efefea','#cbbfa8');AB.horseB=AB.horse('#8a5530','#2b1a10');
const AG={};
function animalGroup(kind,sc){
  let a=AG[kind];
  if(!a){const sp=AB[kind]();a=AG[kind]={b:mergeParts(sp.body),h:sp.head&&sp.head.length?mergeParts(sp.head):null,piv:sp.piv};if(a.h)a.h.translate(-a.piv[0],-a.piv[1],-a.piv[2]);}
  const g=new THREE.Group(),b=new THREE.Mesh(a.b,aMat());b.castShadow=true;g.add(b);
  if(a.h){const h=new THREE.Mesh(a.h,aMat());h.position.set(a.piv[0],a.piv[1],a.piv[2]);h.castShadow=true;g.add(h);g.userData.head=h;}
  g.scale.setScalar(sc||1);g.rotation.order='YXZ';return g;
}
/* aves */
const BG={};
function birdGroup(kind){
  const cf={eagle:{sp:24,b:'#5a3d22',w:'#6b4a2b',t:'#2c1c0f',h:'#f1ece0'},vulture:{sp:22,b:'#2f2a28',w:'#3a3431',t:'#1a1614',h:'#c98a7a'},crow:{sp:9,b:'#1b1b22',w:'#26262e',t:'#101015',h:'#1b1b22'},gull:{sp:12,b:'#f4f6f8',w:'#f4f6f8',t:'#4b5563',h:'#f4f6f8'}}[kind];
  let a=BG[kind];
  if(!a){
    const k=cf.sp/24,B=[PT(GEO.sph,0,0,0,3.4*k+.6,1.25*k+.2,1.25*k+.2,cf.b),PT(GEO.sph,3.5*k+.6,.5*k,0,1.2*k+.2,1.05*k+.2,.95*k+.2,cf.h),PT(GEO.cone,5*k+.9,.4*k,0,.5*k+.1,1.5*k+.2,.5*k+.1,'#e6b422',0,0,-1.5708),PT(GEO.box,-3.8*k-.5,.1,0,2.6*k+.4,.15,2*k+.3,cf.t)];
    const wing=[PT(GEO.box,0,0,cf.sp/4,2.8*k+.8,.2,cf.sp/2,cf.w),PT(GEO.box,-.7*k,0,cf.sp*.42,1.6*k+.5,.22,cf.sp*.16,cf.t)];
    a=BG[kind]={b:mergeParts(B),w:mergeParts(wing)};
  }
  const g=new THREE.Group(),b=new THREE.Mesh(a.b,aMat());b.castShadow=R3.q>=2;g.add(b);
  const wr=new THREE.Mesh(a.w,wMat()),wl=new THREE.Mesh(a.w,wMat());wl.scale.z=-1;wr.position.z=.6;wl.position.z=-.6;wr.castShadow=wl.castShadow=R3.q>=2;g.add(wr,wl);
  g.rotation.order='YXZ';g.userData.wr=wr;g.userData.wl=wl;return g;
}
function dragonGroup(){
  const B=[],c='#7c1f1a',bl='#d9a44a',hn='#e7dfc9';
  B.push(PT(GEO.sph,0,0,0,9,3.6,3.6,c),PT(GEO.sph,1,-1.4,0,7,2,3,bl),PT(GEO.sph,9.5,1.2,0,3.6,2.6,2.4,c),PT(GEO.sph,13,2.9,0,3,2.2,2.1,c),PT(GEO.sph,17,3.9,0,4.4,2,1.9,c),PT(GEO.sph,20.2,3.5,0,2.2,1.1,1.2,'#5e1511'));
  [1,-1].forEach(s=>{B.push(PT(GEO.cone,16,5.4,s*1,.55,2.8,.55,hn,0,0,.5),PT(GEO.sph,18,4.7,s*1.1,.5,.5,.3,'#ffcf4a'));B.push(PT(GEO.cyl,3,-3,s*2.6,.9,3.4,.9,c),PT(GEO.cyl,-4,-3,s*2.6,.9,3.4,.9,c));});
  B.push(PT(GEO.sph,-9,-.5,0,6,2.4,2.2,c),PT(GEO.sph,-16,-1.3,0,5,1.8,1.7,c),PT(GEO.sph,-22,-1.6,0,4,1.3,1.2,c),PT(GEO.cone,-27.5,-1.5,0,1.2,5,1,c,0,0,1.5708));
  for(let i=0;i<9;i++)B.push(PT(GEO.cone,-18+i*3.4,3.6-Math.abs(i-4)*.3,0,.7,2.2,.7,'#4a1410'));
  const shp=new THREE.Shape();[[3,0],[-5,0],[-9,8],[-6,14],[-10,19],[-14,24],[6,23],[2,18],[5,12],[4,6]].forEach((p,i)=>i?shp.lineTo(p[0],-p[1]):shp.moveTo(p[0],-p[1]));
  const wg=new THREE.ShapeGeometry(shp);wg.rotateX(-Math.PI/2);
  const wp=[{g:wg,m:new THREE.Matrix4(),c:'#5a1512'},PT(GEO.cyl,-3,0,12,.5,25,.5,'#3a0c0a',1.5708,0,0)];
  const g=new THREE.Group(),b=new THREE.Mesh(mergeParts(B),aMat());b.castShadow=true;g.add(b);
  const wgeo=mergeParts(wp),wr=new THREE.Mesh(wgeo,wMat()),wl=new THREE.Mesh(wgeo,wMat());wl.scale.z=-1;wr.position.set(1,2.8,2.5);wl.position.set(1,2.8,-2.5);wr.castShadow=wl.castShadow=true;g.add(wr,wl);
  g.userData.wr=wr;g.userData.wl=wl;g.rotation.order='YXZ';return g;
}
function dolphinGroup(){
  const B=[PT(GEO.sph,0,0,0,5,1.8,1.6,'#6f8ea8'),PT(GEO.sph,.5,-.7,0,4.2,1,1.3,'#dce6ee'),PT(GEO.sph,5,-.1,0,2.2,1,.9,'#6f8ea8'),PT(GEO.sph,7,-.3,0,1.6,.5,.5,'#8fa9bd'),PT(GEO.sph,-4.5,0,0,2.2,1,.9,'#6f8ea8'),PT(GEO.cone,-.5,1.9,0,.5,2.2,1.4,'#5f7d96',0,0,.5),PT(GEO.box,-6.6,.4,0,.5,.3,4,'#5f7d96')];
  const o=new THREE.Group(),i=new THREE.Group(),m=new THREE.Mesh(mergeParts(B),aMat());m.castShadow=true;i.add(m);o.add(i);o.userData.inner=i;return o;
}
const lerpAng=(a,b,k)=>{let d=((b-a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;return a+d*k;};
function animStep(list,t,dt){
  for(let n=0;n<list.length;n++){
    const a=list[n],o=a.o;
    if(a.k==='walk'){
      const ph=t*a.sp+a.ph,ang=a.a0+a.amp*Math.sin(ph),dd=Math.cos(ph),sg=dd>=0?1:-1,mv=Math.min(1,Math.abs(dd)*3.2);
      const lx=Math.cos(ang)*a.r,lz=Math.sin(ang)*a.r;o.position.set(a.cx+lx,TY+(a.hf?a.hf(lx,lz):0)+Math.abs(Math.sin(t*a.gait+a.ph))*a.bob*mv,a.cz+lz);
      a.yaw=lerpAng(a.yaw,Math.atan2(-Math.cos(ang)*sg,-Math.sin(ang)*sg),Math.min(1,dt*3));o.rotation.y=a.yaw;
      o.rotation.z=Math.sin(t*a.gait+a.ph)*.03*mv;
      if(a.head)a.head.rotation.z=-(1-mv)*a.gz+Math.sin(t*a.gait*.5+a.ph)*.05*mv;
    }else if(a.k==='still'){
      if(a.head)a.head.rotation.z=-(.5+.5*Math.sin(t*.7+a.ph))*a.gz;
    }else if(a.k==='orbit'){o.visible=R3.xpTheme!=='space';if(!o.visible)continue;
      const ang=a.a0+t*a.sp,dir=a.sp>=0?1:-1;
      o.position.set(a.cx+Math.cos(ang)*a.r,a.y+Math.sin(t*.6+a.ph)*a.bobY,a.cz+Math.sin(ang)*a.r);
      o.rotation.y=Math.atan2(-Math.cos(ang)*dir,-Math.sin(ang)*dir);o.rotation.x=-dir*a.bank;
      const f=Math.sin(t*a.fr+a.ph)*a.fa;o.userData.wr.rotation.x=f;o.userData.wl.rotation.x=-f;
    }else if(a.k==='fn'){a.f(t,dt);
    }else if(a.k==='blades'){o.rotation.z+=dt*a.s;
    }else if(a.k==='dolphin'){
      const T=a.T,u0=(t+a.ph)/T,cy=Math.floor(u0),u=u0-cy;
      if(u>.3||R3.xpTheme==='space'){o.visible=false;continue;}
      o.visible=true;const s=u/.3,ang=(cy*2.399+a.id*2.1)%(Math.PI*2),rr=a.r+((cy*37+a.id*11)%40),hd=ang+Math.PI/2+((cy+a.id)%2?0:Math.PI);
      const dx=Math.cos(hd),dz=Math.sin(hd),L=70,cx=Math.cos(ang)*rr,cz=Math.sin(ang)*rr;
      o.position.set(cx+dx*(s-.5)*L,-5+Math.sin(s*Math.PI)*a.h,cz+dz*(s-.5)*L);
      o.rotation.y=Math.atan2(-dz,dx);o.userData.inner.rotation.z=Math.atan2(Math.PI*Math.cos(s*Math.PI)*a.h,L);
    }
  }
}

/* ---------- calidad cinematográfica ---------- */
const QL=[{n:'Media',b:'SD',pr:1,sh:1024,post:false,td:12,tx:256,cl:5,dens:.6,shN:3},{n:'Alta',b:'HD',pr:1.5,sh:2048,post:true,td:16,tx:512,cl:9,dens:.85,aa:0,bh:.5,gr:10,fx:1,shN:2},{n:'Ultra',b:'HD+',pr:2,sh:4096,post:true,td:22,tx:512,cl:14,dens:1,aa:4,bh:1,gr:24,fx:0,shN:1}];
R3.q=(()=>{try{const v=localStorage.getItem('colonos-q2');if(v!==null)return Math.max(0,Math.min(2,+v));}catch(e){}if(matchMedia&&matchMedia('(pointer:coarse)').matches)return 1;try{const c=document.createElement('canvas'),gl=c.getContext('webgl2')||c.getContext('webgl'),d=gl&&gl.getExtension('WEBGL_debug_renderer_info'),r=d?String(gl.getParameter(d.UNMASKED_RENDERER_WEBGL)):'';R3.gpu=r;if(/Intel|UHD|Iris|Radeon\(TM\)|Radeon Graphics|Vega|Mali|Adreno|PowerVR|SwiftShader|llvmpipe/i.test(r)){R3.igpu=true;return 1;}}catch(e){}return 2;})();
R3.qUser=(()=>{try{return localStorage.getItem('colonos-q2')!==null;}catch(e){return false;}})();
const SUN_DIR=new THREE.Vector3(-380,112,280).normalize();

function terrainH(t,seed){
  const A=40.2,amp={sheep:5.5,wood:3.2,wheat:1.2,brick:5,ore:1.6,desert:4.4}[t]||2,cen=t!=='desert';
  return (x,z)=>{
    const hd=Math.max(Math.abs(x),Math.abs(.5*x+.866*z),Math.abs(-.5*x+.866*z));
    let m=sm3(4,16,A-hd);if(cen)m*=sm3(15,23,Math.hypot(x,z));if(m<=0)return 0;
    let v;
    if(t==='desert'){const u=x*.8+z*.6,w=-x*.6+z*.8;v=Math.pow(1-Math.abs(Math.sin(u*.1+fbm(u*.03,w*.03,seed,2)*3)),1.8)*.85+fbm(x*.06,z*.06,seed+2,2)*.35;}
    else if(t==='wheat')v=fbm(x*.03,z*.03,seed,2);
    else v=Math.max(0,fbm(x*.045,z*.045,seed,4)-.22)*1.7;
    return amp*v*m;
  };
}
function hexTopGeo(n,R,HH){
  const d=R/n,key=(q,r)=>(q+n)*(2*n+1)+(r+n),map=new Map(),pos=[],uv=[],idx=[];let c=0;
  for(let q=-n;q<=n;q++)for(let r=-n;r<=n;r++){if(Math.abs(q+r)>n)continue;const x=r*d*SQ3/2,z=q*d+r*d/2;pos.push(x,HH(x,z),z);uv.push(x/96+.5,.5-z/96);map.set(key(q,r),c++);}
  const ok=(q,r)=>Math.abs(q)<=n&&Math.abs(r)<=n&&Math.abs(q+r)<=n;
  for(let q=-n;q<n;q++)for(let r=-n;r<n;r++){
    if(ok(q,r)&&ok(q+1,r)&&ok(q,r+1))idx.push(map.get(key(q,r)),map.get(key(q+1,r)),map.get(key(q,r+1)));
    if(ok(q+1,r)&&ok(q+1,r+1)&&ok(q,r+1))idx.push(map.get(key(q+1,r)),map.get(key(q+1,r+1)),map.get(key(q,r+1)));
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);
  geo.computeVertexNormals();
  const nr=geo.attributes.normal.array;if(nr[1]<0){for(let i=0;i<idx.length;i+=3){const t=idx[i+1];idx[i+1]=idx[i+2];idx[i+2]=t;}geo.setIndex(idx);geo.computeVertexNormals();}
  const N=geo.attributes.normal.array,P=geo.attributes.position.array,col=new Float32Array(P.length);
  for(let i=0;i<P.length;i+=3){const s=1-N[i+1],h=P[i+1],ao=(1-.55*sm3(.04,.35,s))*(.86+.14*Math.min(1,h/4));col[i]=col[i+1]=col[i+2]=ao;}
  geo.setAttribute('color',new THREE.BufferAttribute(col,3));
  return geo;
}
function waterNormalTex(){
  const N=256,c=cvs(N),g=c.getContext('2d'),im=g.createImageData(N,N),H=new Float32Array(N*N),T=Math.PI*2;
  const W=[[3,1,.5,0],[1,4,.4,1.3],[5,-2,.25,2.1],[-4,3,.22,.7],[7,5,.12,3.3],[2,-7,.12,1.1],[9,-3,.07,4.2],[-6,-8,.06,2.7],[12,4,.04,.4],[-3,11,.04,5.1]];
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){let h=0;for(const w of W)h+=w[2]*Math.sin(T*(w[0]*x+w[1]*y)/N+w[3]);H[y*N+x]=h;}
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const l=H[y*N+(x+N-1)%N],r=H[y*N+(x+1)%N],u=H[((y+N-1)%N)*N+x],dn=H[((y+1)%N)*N+x];
    let nx=(l-r)*2.2,ny=(u-dn)*2.2,nz=1;const L=Math.hypot(nx,ny,nz);nx/=L;ny/=L;nz/=L;
    const k=(y*N+x)*4;im.data[k]=(nx*.5+.5)*255;im.data[k+1]=(ny*.5+.5)*255;im.data[k+2]=(nz*.5+.5)*255;im.data[k+3]=255;
  }
  g.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(16,16);t.anisotropy=8;return t;
}
function shallowTex(){
  const N=512,c=cvs(N),g=c.getContext('2d'),gr=g.createRadialGradient(N/2,N/2,N*.3,N/2,N/2,N*.5);
  gr.addColorStop(0,'rgba(50,180,180,.5)');gr.addColorStop(.45,'rgba(30,140,165,.26)');gr.addColorStop(1,'rgba(20,90,130,0)');g.fillStyle=gr;g.fillRect(0,0,N,N);return tex(c);
}
function softTex(cloud){
  const N=256,c=cvs(N),g=c.getContext('2d'),rnd=rng(cloud?77:33);
  if(cloud){for(let i=0;i<46;i++){const x=N*(.18+.64*rnd()),y=N*(.38+.26*rnd()+(Math.abs(x-N/2)/N)*.2),r=N*(.06+.11*rnd()),gr=g.createRadialGradient(x,y-r*.3,1,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.55)');gr.addColorStop(.6,'rgba(244,240,236,.28)');gr.addColorStop(1,'rgba(220,214,214,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,6.283);g.fill();}}
  else{const gr=g.createRadialGradient(N/2,N/2,2,N/2,N/2,N/2);gr.addColorStop(0,'rgba(235,232,228,.9)');gr.addColorStop(.5,'rgba(200,196,192,.35)');gr.addColorStop(1,'rgba(180,176,172,0)');g.fillStyle=gr;g.fillRect(0,0,N,N);}
  return tex(c);
}
function makeSky(){const s=new THREE.Sky();s.scale.setScalar(3000);const u=s.material.uniforms;u.turbidity.value=7;u.rayleigh.value=1.7;u.mieCoefficient.value=.006;u.mieDirectionalG.value=.86;u.sunPosition.value.copy(SUN_DIR).multiplyScalar(400000);return s;}
function initCine(sc){
  sc.background=null;R3.skyMat=paintSkyMat();R3.sky=new THREE.Mesh(new THREE.SphereGeometry(2600,48,24),R3.skyMat);R3.sky.renderOrder=20;sc.add(R3.sky);
  try{const pm=new THREE.PMREMGenerator(R3.ren),es=new THREE.Scene();es.add(new THREE.Mesh(new THREE.SphereGeometry(100,48,24),paintSkyMat()));R3.env=pm.fromScene(es,0,.1,400).texture;sc.environment=R3.env;pm.dispose();}catch(e){}
  R3.sun.position.copy(SUN_DIR).multiplyScalar(520);
  R3.clouds=new THREE.Group();sc.add(R3.clouds);R3.cloudT=softTex(true);R3.smokeT=softTex(false);
  buildClouds();initMotes(sc);
  const rnd=rng(99);for(let i=0;i<10;i++){const a=i/10*6.283+rnd()*.3,r=300+rnd()*40,m=new THREE.Sprite(new THREE.SpriteMaterial({map:R3.cloudT,color:col3('#ffc9a0'),transparent:true,depthWrite:false,opacity:.32}));m.scale.set(170,46,1);m.position.set(Math.cos(a)*r,8+rnd()*8,Math.sin(a)*r);sc.add(m);(R3.mist=R3.mist||[]).push(m);}
}
function buildClouds(){
  const g=R3.clouds;if(!g)return;for(let i=g.children.length-1;i>=0;i--)g.remove(g.children[i]);
  const n=QL[R3.q].cl,rnd=rng(321);
  for(let i=0;i<n;i++){
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:R3.cloudT,color:col3(['#d9845e','#8e6f96','#c46a58'][i%3]),transparent:true,depthWrite:false,opacity:.7}));
    const s=230+rnd()*220;sp.scale.set(s,s*.5,1);sp.userData={a:rnd()*6.283,r:420+rnd()*380,y:150+rnd()*140,sp:(.004+rnd()*.004)*(rnd()<.5?1:-1)};g.add(sp);
  }
}
const GRADE={defines:{GR:24,FX:0},uniforms:{tDiffuse:{value:null},exposure:{value:.95},time:{value:0},vig:{value:.34},grain:{value:.02},sunUV:{value:new THREE.Vector2(.5,.5)},sunVis:{value:0},rpx:{value:new THREE.Vector2(1/1000,1/1000)}},
vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
fragmentShader:`uniform sampler2D tDiffuse;uniform float exposure,time,vig,grain,sunVis;uniform vec2 sunUV,rpx;varying vec2 vUv;
float lu(vec3 c){float l=dot(c,vec3(.299,.587,.114));return l/(1.+l);}
vec3 fxaa(vec2 uv){vec3 nw=texture2D(tDiffuse,uv+vec2(-1.,-1.)*rpx).rgb,ne=texture2D(tDiffuse,uv+vec2(1.,-1.)*rpx).rgb,sw=texture2D(tDiffuse,uv+vec2(-1.,1.)*rpx).rgb,se=texture2D(tDiffuse,uv+vec2(1.,1.)*rpx).rgb,m=texture2D(tDiffuse,uv).rgb;
  float a=lu(nw),b=lu(ne),c=lu(sw),d=lu(se),e=lu(m),mn=min(e,min(min(a,b),min(c,d))),mx=max(e,max(max(a,b),max(c,d)));if(mx-mn<.035)return m;
  vec2 dir=vec2(-((a+b)-(c+d)),((a+c)-(b+d)));float r=max((a+b+c+d)*.03125,1./128.);float rc=1./(min(abs(dir.x),abs(dir.y))+r);dir=clamp(dir*rc,-8.,8.)*rpx;
  vec3 A=.5*(texture2D(tDiffuse,uv+dir*(-1./6.)).rgb+texture2D(tDiffuse,uv+dir*(1./6.)).rgb);vec3 B=A*.5+.25*(texture2D(tDiffuse,uv-dir*.5).rgb+texture2D(tDiffuse,uv+dir*.5).rgb);float lb=lu(B);return (lb<mn||lb>mx)?A:B;}
vec3 rrt(vec3 v){vec3 a=v*(v+0.0245786)-0.000090537;vec3 b=v*(0.983729*v+0.4329510)+0.238081;return a/b;}
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
#if FX==1
  vec3 c=fxaa(vUv);
#else
  vec3 c=texture2D(tDiffuse,vUv).rgb;
#endif
  if(sunVis>0.){vec2 dl=(vUv-sunUV)/float(GR);vec2 tc=vUv;float il=1.,dk=pow(.95,28./float(GR));vec3 acc=vec3(0.);for(int i=0;i<GR;i++){tc-=dl;vec3 s=texture2D(tDiffuse,tc).rgb;acc+=max(dot(s,vec3(.3,.59,.11))-1.3,0.)*il*vec3(1.,.6,.28);il*=dk;}c+=acc*.08*sunVis*28./float(GR);}
  c=c*exposure/0.6;
  const mat3 I=mat3(0.59719,0.07600,0.02840,0.35458,0.90834,0.13383,0.04823,0.01566,0.83777);
  const mat3 O=mat3(1.60475,-0.10208,-0.00327,-0.53108,1.10813,-0.07276,-0.07367,-0.00605,1.07602);
  c=clamp(O*rrt(I*c),0.0,1.0);
  float l=dot(c,vec3(.2126,.7152,.0722));
  c=mix(c,c*vec3(.88,.97,1.1),(1.0-l)*.5);
  c=mix(c,c*vec3(1.1,.99,.84),l*.4);
  c=mix(vec3(l),c,1.1);
  c=mix(c,c*c*(3.0-2.0*c),.36);
  c=max(c,0.0);
  c=mix(c*12.92,1.055*pow(c,vec3(1.0/2.4))-0.055,step(vec3(0.0031308),c));
  float d=distance(vUv,vec2(.5));c*=1.0-vig*smoothstep(.32,.8,d);
  c+=(hash(vUv*1000.0+time)-.5)*grain;
  gl_FragColor=vec4(c,1.0);
}`};
function setupPost(){
  if(!THREE.EffectComposer||R3.comp)return;
  try{
    const ren=R3.ren,w2=ren.capabilities.isWebGL2,hf=w2||ren.extensions.has('OES_texture_half_float');
    const o={format:THREE.RGBAFormat,type:hf?THREE.HalfFloatType:THREE.UnsignedByteType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter};
    let rt;if(w2&&THREE.WebGLMultisampleRenderTarget){rt=new THREE.WebGLMultisampleRenderTarget(R3.W,R3.H,o);rt.samples=4;}else rt=new THREE.WebGLRenderTarget(R3.W,R3.H,o);
    const comp=new THREE.EffectComposer(ren,rt);comp.addPass(new THREE.RenderPass(R3.sc,R3.cam));R3.paint=new THREE.ShaderPass(PAINT);R3.paint.enabled=false;comp.addPass(R3.paint);
    R3.bloom=new THREE.UnrealBloomPass(new THREE.Vector2(R3.W,R3.H),.22,.42,1.05);comp.addPass(R3.bloom);
    R3.grade=new THREE.ShaderPass(GRADE);comp.addPass(R3.grade);R3.comp=comp;R3.rtMS=rt;
    const bs=R3.bloom.setSize.bind(R3.bloom);R3.bloom.setSize=(w,h)=>{const f=(QL[R3.q]&&QL[R3.q].bh)||1;bs(Math.max(64,Math.round(w*f)),Math.max(64,Math.round(h*f)));};
    postQ();
  }catch(e){R3.comp=null;}
}
function postQ(){if(!R3.comp)return;const Q=QL[R3.q];if(!Q.post)return;
  const m=R3.grade.material;const gr=Q.gr||24,fx=Q.fx?1:0;if(m.defines.GR!==gr||m.defines.FX!==fx){m.defines.GR=gr;m.defines.FX=fx;m.needsUpdate=true;}
  [R3.comp.renderTarget1,R3.comp.renderTarget2].forEach(rt=>{if(rt&&rt.samples!==undefined&&rt.samples!==(Q.aa||0)){rt.samples=Q.aa||0;rt.dispose();}});}
function setQuality(q,user){
  dlog('calidad '+QL[q].n+(user?' (a mano)':' (auto)'));
  R3.q=q;if(user){R3.qUser=true;R3.dps=1;R3.capped=false;R3.noGain=0;try{localStorage.setItem('colonos-q2',q);}catch(e){}}
  const sh=QL[q].sh;if(R3.sun){R3.sun.shadow.mapSize.set(sh,sh);if(R3.sun.shadow.map){R3.sun.shadow.map.dispose();R3.sun.shadow.map=null;}}
  if(QL[q].post){setupPost();postQ();}if(R3.paint)R3.paint.enabled=false;
  R3.sig=null;buildClouds();R3.resize();
  const b=$('#qbtn');if(b)b.textContent=QL[q].b;
  if(G&&R3.on)renderBoard();
}
/* humo de chimeneas */
function addSmoke(dyn,x,y,z){
  if(R3.q<1||!R3.smokeT)return;
  for(let i=0;i<4;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:R3.smokeT,color:col3('#d8d2cc'),transparent:true,depthWrite:false,opacity:0}));s.userData={x,y,z,ph:i/4,dr:Math.random()*6};dyn.add(s);R3.smk.push(s);}
}
function smokeStep(t){
  for(const s of R3.smk){const u=s.userData,k=((t/4.2)+u.ph)%1;s.position.set(u.x+Math.sin(t*.6+u.dr)*1.5+k*6,u.y+k*24,u.z+k*3);const sc=2.6+k*9;s.scale.set(sc,sc,1);s.material.opacity=.5*Math.sin(Math.min(1,k*1.15)*Math.PI)*(1-k*.4);}
}
/* ---------- estilo cuadro de fantasía: cielo pintado, rayos, óleo, motas ---------- */
const SKY_SUN=new THREE.Vector3(-380,62,280).normalize();
const GLNOISE=`float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,t=0.;for(int i=0;i<5;i++){t+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return t;}`;
function paintSkyMat(){
  return new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
    uniforms:{sunDir:{value:SKY_SUN.clone()},time:{value:0},wD:{value:0},wS:{value:1},wN:{value:0},storm:{value:0},flash:{value:0}},
    vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:`uniform vec3 sunDir;uniform float time,wD,wS,wN,storm,flash;varying vec3 vW;${GLNOISE}
void main(){
  vec3 d=normalize(vW-cameraPosition);float y=d.y,sd=max(dot(d,sunDir),0.),h=clamp(y,0.,1.);
  vec3 top=vec3(.06,.18,.5)*wD+vec3(.03,.05,.14)*wS+vec3(.002,.004,.014)*wN;
  vec3 mid=vec3(.22,.42,.78)*wD+vec3(.14,.22,.44)*wS+vec3(.006,.01,.03)*wN;
  vec3 hz=vec3(.62,.7,.8)*wD+mix(vec3(.42,.36,.38),vec3(.95,.32,.07),pow(sd,2.5))*wS+vec3(.02,.025,.05)*wN;
  vec3 col=mix(hz,mid,smoothstep(0.,.17,h));col=mix(col,top,smoothstep(.17,.6,h));
  if(y<0.)col=hz;
  float sk=wD*.35+wS;
  col+=(vec3(1.4,.6,.18)*pow(sd,9.)*.6*wS+vec3(1.,.9,.7)*pow(sd,40.)*.35*wD+vec3(3.,1.9,.9)*pow(sd,160.)*1.4*sk+vec3(9.,8.,6.)*smoothstep(.9993,.9997,sd)*sk)*(1.-storm*.85);
  vec3 md=normalize(vec3(-sunDir.x,abs(sunDir.y)+.45,-sunDir.z));float mdd=max(dot(d,md),0.);
  col+=wN*(1.-storm*.8)*(vec3(.95,.97,1.1)*smoothstep(.9990,.9994,mdd)*2.2+vec3(.08,.1,.18)*pow(mdd,30.));
  if(y>0.){vec2 sp=floor(d.xz/(y+.3)*260.);float st=step(.997,hs(sp))*smoothstep(0.,.25,y);col+=wN*st*vec3(1.3)*(.6+.4*sin(time*3.+hs(sp+1.)*30.))*(1.-storm);}
  if(y>0.){
    vec2 uv=d.xz/(y+.14)*.55+vec2(time*.006,time*.002)*(1.+storm*3.);
    float n=fbm(uv*1.7),c=smoothstep(.42-storm*.3,.7-storm*.25,n)*smoothstep(0.,.07,y)*(1.-smoothstep(.55,.95,y)*(1.-storm));
    float lit=clamp((n-fbm(uv*1.7+sunDir.xz*.09))*7.+.45,0.,1.);
    vec3 cS=mix(vec3(.06,.04,.12),mix(vec3(.8,.15,.04),vec3(1.4,.55,.15),pow(sd,2.)),lit*(.3+.7*pow(sd,1.2)));
    vec3 cD=mix(vec3(.5,.53,.6),vec3(1.25,1.22,1.18),lit),cN=mix(vec3(.008,.01,.02),vec3(.07,.08,.12),lit);
    vec3 cc=cD*wD+cS*wS+cN*wN;cc=mix(cc,cc*vec3(.35,.37,.42)+vec3(.02),storm);
    col=mix(col,cc,c*.92);
  }
  col=mix(col,col*.55,storm*.6);col+=flash*vec3(1.6,1.7,2.);
  gl_FragColor=vec4(col,1.0);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
}`});
}

const PAINT={uniforms:{tDiffuse:{value:null},px:{value:new THREE.Vector2(1/1000,1/800)}},
vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
fragmentShader:`uniform sampler2D tDiffuse;uniform vec2 px;varying vec2 vUv;
void main(){
  vec3 m[4];vec3 s[4];for(int k=0;k<4;k++){m[k]=vec3(0.);s[k]=vec3(0.);}
  for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){
    vec3 c=texture2D(tDiffuse,vUv+vec2(float(i),float(j))*px*.65).rgb;c=c/(1.+c);vec3 c2=c*c;
    if(i<=0&&j<=0){m[0]+=c;s[0]+=c2;} if(i>=0&&j<=0){m[1]+=c;s[1]+=c2;}
    if(i<=0&&j>=0){m[2]+=c;s[2]+=c2;} if(i>=0&&j>=0){m[3]+=c;s[3]+=c2;}
  }
  float best=1e9;vec3 o=vec3(0.);
  for(int k=0;k<4;k++){vec3 mu=m[k]/9.;vec3 v=abs(s[k]/9.-mu*mu);float q=v.r+v.g+v.b;if(q<best){best=q;o=mu;}}
  o=o/max(vec3(1e-3),1.-o);
  gl_FragColor=vec4(o,1.0);
}`};
function initMotes(sc){
  const n=R3.q>=2?260:R3.q?160:80,pos=new Float32Array(n*3),c=cvs(64),g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);
  gr.addColorStop(0,'rgba(255,240,200,1)');gr.addColorStop(.3,'rgba(255,190,90,.6)');gr.addColorStop(1,'rgba(255,140,40,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);
  const rnd=rng(4711),base=[];
  for(let i=0;i<n;i++){const a=rnd()*6.283,r=Math.sqrt(rnd())*300;base.push([Math.cos(a)*r,10+rnd()*120,Math.sin(a)*r,rnd()*6.28,.4+rnd()]);}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const pts=new THREE.Points(geo,new THREE.PointsMaterial({map:tex(c),size:3.2,sizeAttenuation:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:col3('#ffc37a'),fog:false}));
  pts.frustumCulled=false;sc.add(pts);R3.motes={pts,base,pos};
}
function motesStep(t){
  const M=R3.motes;if(!M)return;const p=M.pos;
  for(let i=0;i<M.base.length;i++){const b=M.base[i],k=((t*.025*b[4]+b[3]/6.28)%1);p[i*3]=b[0]+Math.sin(t*.3*b[4]+b[3])*14;p[i*3+1]=b[1]+k*40;p[i*3+2]=b[2]+Math.cos(t*.25*b[4]+b[3])*14;}
  M.pts.geometry.attributes.position.needsUpdate=true;M.pts.material.size=3.2*(.85+.15*Math.sin(t*2));
}
const _sv=new THREE.Vector3();
function sunToScreen(){
  if(!R3.grade)return;const u=R3.grade.uniforms;
  _sv.copy(SKY_SUN).multiplyScalar(2000).add(R3.cam.position).project(R3.cam);
  const vis=_sv.z<1?Math.max(0,1-Math.max(0,Math.max(Math.abs(_sv.x),Math.abs(_sv.y))-1)/1.2):0;
  u.sunUV.value.set(_sv.x*.5+.5,_sv.y*.5+.5);u.sunVis.value=vis;
}

function boatMesh(){
  const g=new THREE.Group(),hs=new THREE.Shape();
  [[-8,-3],[7,-3],[12.5,0],[7,3],[-8,3]].forEach((p,i)=>i?hs.lineTo(p[0],p[1]):hs.moveTo(p[0],p[1]));
  const hg=new THREE.ExtrudeGeometry(hs,{depth:3.4,bevelEnabled:false});hg.rotateX(-Math.PI/2);
  const hull=new THREE.Mesh(hg,m3('#8a5a2b'));hull.castShadow=true;g.add(hull);
  const mast=new THREE.Mesh(GEO.cyl,m3('#5a3a1f'));mast.scale.set(.5,20,.5);mast.position.set(0,13,0);g.add(mast);
  const ss=new THREE.Shape();ss.moveTo(0,0);ss.lineTo(0,17);ss.lineTo(10,1);ss.closePath();
  const sail=new THREE.Mesh(new THREE.ShapeGeometry(ss),new THREE.MeshStandardMaterial({color:col3('#fffdf4'),side:THREE.DoubleSide,roughness:.9}));sail.position.set(1,5,0);sail.castShadow=true;g.add(sail);
  return g;
}
function init3D(){
  if(!window.THREE)return;
  try{
    const cv=document.createElement('canvas');cv.id='cv3';
    const ren=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});
    ren.setClearColor(0x000000,1);ren.outputEncoding=THREE.sRGBEncoding;ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=.95;
    ren.shadowMap.enabled=true;ren.shadowMap.type=R3.q>=2?THREE.PCFSoftShadowMap:THREE.PCFShadowMap;
    const sc=new THREE.Scene();sc.fog=new THREE.Fog(col3('#a8979c'),1150,2500);sc.background=skyTex();
    const cam=new THREE.PerspectiveCamera(36,R3.W/R3.H,10,4000);
    Object.assign(R3,{ren,cv,sc,cam});
    geos();initLights(sc);
    R3.stat=new THREE.Group();R3.dyn=new THREE.Group();sc.add(R3.stat,R3.dyn);
    // mar
    R3.seaT=seaTex();
    const sea=new THREE.Mesh(new THREE.PlaneGeometry(8000,8000),new THREE.MeshStandardMaterial({color:col3('#0f3247'),normalMap:(R3.wn=waterNormalTex()),normalScale:new THREE.Vector2(.42,.42),roughness:.12,metalness:.02,envMapIntensity:1.1}));
    sea.rotation.x=-Math.PI/2;sea.position.y=-4;sea.receiveShadow=true;sea.renderOrder=19;sc.add(sea);R3.sea=sea;
    const foam=new THREE.Mesh(new THREE.PlaneGeometry(560,560),new THREE.MeshBasicMaterial({map:foamTex(),transparent:true,opacity:.6,depthWrite:false}));
    foam.rotation.x=-Math.PI/2;foam.position.y=-3.6;sc.add(foam);R3.foam=foam;const shl=R3.shl=new THREE.Mesh(new THREE.PlaneGeometry(760,760),new THREE.MeshBasicMaterial({map:shallowTex(),transparent:true,depthWrite:false,opacity:.55,color:new THREE.Color(.72,.86,.84)}));shl.rotation.x=-Math.PI/2;shl.position.y=-3.8;sc.add(shl);
    R3.mHint=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.8,depthWrite:false});
    R3.mHintHex=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.25,depthWrite:false,side:THREE.DoubleSide});
    R3.mHit=new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false});
    for(let i=0;i<3;i++){const b=boatMesh();b.userData={a:i*2.1,r:290+i*18,sp:.05+i*.012};sc.add(b);R3.boats.push(b);}
    $('#boardwrap').insertBefore(cv,$('#svg'));initCine(sc);buildFixed(sc);if(QL[R3.q].post)setupPost();R3.vig=document.createElement('div');R3.vig.id='vig';R3.vig.innerHTML=VIG_HTML;$('#boardwrap').appendChild(R3.vig);
    bindOrbit(cv);
    R3.ok=true;R3.resize();
  }catch(e){R3.ok=false;}
}
R3.resize=function(){
  if(!R3.ren)return;
  const k=UI.k||1,dpr=window.devicePixelRatio||1;
  let pr0=Math.min(QL[R3.q].pr,Math.max(.75,k*dpr));const bud=[.6e6,1.05e6,2.4e6][R3.q]||1e6;if(R3.W*R3.H*pr0*pr0>bud)pr0=Math.sqrt(bud/(R3.W*R3.H));const pr=Math.round(pr0*(R3.dps||1)*100)/100;if(pr!==R3.lastPR){dlog('resolución '+pr);R3.lastPR=pr;}R3.ren.setPixelRatio(pr);R3.ren.setSize(R3.W,R3.H,false);if(R3.comp){R3.comp.setPixelRatio(pr);R3.comp.setSize(R3.W,R3.H);if(R3.paint)R3.paint.uniforms.px.value.set(1/(R3.W*pr),1/(R3.H*pr));if(R3.grade)R3.grade.uniforms.rpx.value.set(1/(R3.W*pr),1/(R3.H*pr));}
  R3.cam.aspect=R3.W/R3.H;R3.cam.updateProjectionMatrix();
  if(R3.on&&R3.sc&&G&&!window.__noRender){try{if(R3.comp&&QL[R3.q].post)R3.comp.render();else R3.ren.render(R3.sc,R3.cam);}catch(e){}}
};
function bindOrbit(cv){cv.addEventListener('webglcontextlost',e=>{e.preventDefault();dlog('CONTEXTO WEBGL PERDIDO');setMode3D(false);toast('El 3D se ha pausado: seguimos en 2D. Pulsa 3D para volver.');});cv.addEventListener('contextmenu',e=>e.preventDefault());
  const ptr=new Map();let down=null,pd=0;
  const dist=()=>{const a=[...ptr.values()];return Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);};
  cv.addEventListener('pointerdown',e=>{if(R3.cine){R3.cine=false;const cb=$('#cbtn');if(cb)cb.classList.remove('on');}try{cv.setPointerCapture(e.pointerId);}catch(x){}ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});if(ptr.size===1)down={x:e.clientX,y:e.clientY,moved:false};else{down&&(down.moved=true);pd=dist();}});
  cv.addEventListener('pointermove',e=>{
    const p=ptr.get(e.pointerId);if(!p)return;
    const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
    if(ptr.size===1){
      if(down&&!down.moved&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>7)down.moved=true;
      if(down&&down.moved){if(UI.panMode||e.shiftKey||(e.buttons&2)){panBy(dx,dy);}else{const s=1/Math.max(.3,UI.k||1);R3.tt-=dx*.0085*s;R3.tp=Math.max(.22,Math.min(1.1,R3.tp-dy*.006*s));}}
    }else if(ptr.size===2){panBy(dx*.5,dy*.5);const d=dist();if(pd>0)R3.td=Math.max(170,Math.min(1400,R3.td*pd/d));pd=d;}
  });
  const end=e=>{
    const had=ptr.has(e.pointerId);ptr.delete(e.pointerId);
    if(had&&down&&!down.moved&&ptr.size===0&&e.type==='pointerup')pick3D(e);
    if(ptr.size===0)down=null;
  };
  cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
  cv.addEventListener('wheel',e=>{e.preventDefault();R3.td=Math.max(170,Math.min(1400,R3.td*(1+e.deltaY*.001)));},{passive:false});
}
const _ray=new THREE.Raycaster(),_v2=new THREE.Vector2();
function pick3D(e){
  if(!G||UI.rolling||PAD.on)return;
  const r=R3.cv.getBoundingClientRect();
  _v2.set(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1);
  _ray.setFromCamera(_v2,R3.cam);_ray.layers.enableAll();
  const hit=_ray.intersectObjects(R3.hits,false)[0];
  if(hit&&hit.object.userData.act)act(hit.object.userData.act,{id:String(hit.object.userData.id)});
}

/* Une los objetos fijos del tablero en pocas mallas para que vaya fluido en gráficas integradas */
function mergeStatic(st,skip0){
  if(window.__noMerge)return 0;st.updateMatrixWorld(true);
  const skip=skip0||new Set();if(!skip0){(R3.anim||[]).forEach(a=>a.o&&skip.add(a.o));(R3.tokens||[]).forEach(k=>skip.add(k.g));}
  const inv=new THREE.Matrix4().copy(st.matrixWorld).invert(),M=new THREE.Matrix4(),NM=new THREE.Matrix3();
  const bins=new Map(),victims=[];
  const walk=o=>{if(skip.has(o))return;
    if(o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&o.visible&&!Array.isArray(o.material)&&o.geometry&&o.geometry.attributes.position&&o.geometry.attributes.normal&&!(o.userData&&(o.userData.act!=null||o.userData.keep))){
      const m=o.material;if(m.isMeshStandardMaterial&&!m.transparent&&!m.onBeforeCompile.toString().includes('tint')&&!o.morphTargetInfluences){
        const simple=!m.map&&!m.vertexColors&&!m.emissiveMap&&!m.normalMap&&!m.alphaMap&&m!==R3.winMat&&!(m.userData&&m.userData.live);
        const key=simple?['S',m.roughness,m.metalness,m.flatShading,m.emissive.getHex(),m.emissiveIntensity,m.side,m.envMapIntensity,m.polygonOffset,o.castShadow,o.receiveShadow].join('|'):['U',m.uuid,o.castShadow,o.receiveShadow].join('|');
        let b=bins.get(key);if(!b){b={simple,mat:m,list:[],cast:o.castShadow,rec:o.receiveShadow};bins.set(key,b);}b.list.push(o);}}
    o.children.forEach(walk);};
  st.children.forEach(walk);
  let removed=0;
  bins.forEach(b=>{if(b.list.length<2)return;
    const needUV=!b.simple&&!!b.mat.map&&b.list.every(o=>o.geometry.attributes.uv);if(!b.simple&&b.mat.map&&!needUV)return;const P=[],N=[],C=[],U=[];
    b.list.forEach(o=>{let g=o.geometry;g=g.index?g.toNonIndexed():g;M.multiplyMatrices(inv,o.matrixWorld);NM.getNormalMatrix(M);
      const pa=g.attributes.position,na=g.attributes.normal,ua=g.attributes.uv,c=o.material.color,v=new THREE.Vector3();
      for(let i=0;i<pa.count;i++){v.fromBufferAttribute(pa,i).applyMatrix4(M);P.push(v.x,v.y,v.z);v.fromBufferAttribute(na,i).applyMatrix3(NM).normalize();N.push(v.x,v.y,v.z);if(b.simple)C.push(c.r,c.g,c.b);if(needUV)U.push(ua.getX(i),ua.getY(i));}
      if(g!==o.geometry)g.dispose();victims.push(o);});
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));
    if(b.simple)geo.setAttribute('color',new THREE.Float32BufferAttribute(C,3));if(needUV)geo.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));
    let mat=b.mat;if(b.simple){const m=b.mat;mat=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:m.roughness,metalness:m.metalness,flatShading:m.flatShading,emissive:m.emissive.clone(),emissiveIntensity:m.emissiveIntensity,side:m.side,envMapIntensity:m.envMapIntensity,envMap:m.envMap,polygonOffset:m.polygonOffset,polygonOffsetFactor:m.polygonOffsetFactor,polygonOffsetUnits:m.polygonOffsetUnits});}
    const mm=new THREE.Mesh(geo,mat);mm.castShadow=b.cast;mm.receiveShadow=b.rec;mm.userData.geo=geo;mm.userData.mOut=1;if(b.simple)mm.userData.mat=mat;st.add(mm);removed+=b.list.length-1;
    b.list.forEach(o=>{o.visible=false;o.userData.merged=1;});});
  // quita del árbol lo que ya está unido y los grupos que se han quedado vacíos
  const prune=o=>{for(let i=o.children.length-1;i>=0;i--){const c=o.children[i];if(skip.has(c))continue;prune(c);if(c.userData&&c.userData.merged){o.remove(c);}else if(c.isGroup&&!c.children.length){o.remove(c);}}};
  prune(st);if(!skip0)R3.merged=removed;return removed;
}
function build3D(){
  const st=R3.stat,Q=QL[R3.q];
  for(let i=st.children.length-1;i>=0;i--){const c=st.children[i];st.remove(c);if(c.userData&&c.userData.tex)c.userData.tex.dispose();if(c.userData&&c.userData.geo)c.userData.geo.dispose();if(c.userData&&c.userData.mat)c.userData.mat.dispose();}
  const g=geos();R3.tokens=[];R3.tiles={};R3.anim=[];R3.nFly=0;R3.hh={};R3.topGeo={};
  const L={pt:[],okt:[],rk:[],trunk:[],tA:[],tB:[],tC:[],tcol:[],oak:[],ocol:[],otr:[],body:[],head:[],wheat:[],wcol:[],hump:[],hcol:[],brick:[],bcol:[],rock:[],dune:[],grass:[],gcol:[],flow:[],fcol:[]};
  const green=['#173f2a','#1d4a30','#123626','#24543a','#1a4536','#2b5a3a'],oakc=['#d9822b','#c4521f','#e8a33a','#b83a1c','#f0b84a','#9a6a2a','#7a8a2c'],gold=['#e8c64a','#d6a92a','#f0d868','#dcb43a'],clay=['#c9794e','#b8683c','#d4855c','#a9562c'],brk=['#c25a2e','#d26a3a','#b24d24'],grs=['#7d8a32','#9a9238','#5f7a2a','#b09a3e'],flw=['#ffe066','#ffffff','#c9a7ff','#ff9db0'];
  const mesh=(geo,mat,x,y,z,sx,sy,sz,ry,cast)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);if(ry)m.rotation.y=ry;m.castShadow=cast!==false;m.receiveShadow=true;return m;};
  const lk=Math.min(1,Math.pow(22/Math.max(19,G.hexes.filter(h=>isLand(h)).length),.7)),D=n=>Math.max(1,Math.round(n*Q.dens*.62*lk));let rnd;
  const SC=(n,minD,m,ac,r0)=>{r0=r0||17;const out=[];let k=0;while(out.length<n&&k++<n*6+20){const p=scatter(rnd,1,0,m,ac)[0];if(p&&Math.hypot(p.x,p.y)>=r0&&out.every(o=>Math.hypot(o.x-p.x,o.y-p.y)>=minD))out.push(p);}return out;};
  G.hexes.forEach(h=>{
    if(h.terrain==='sea')return;if(h.terrain==='fog'){fogTile(h,st);return;}
    rnd=rng(h.id*131+7);const t=h.terrain,X=h.x,Z=h.y,HH=R3.hh[h.id]=terrainH(t,h.id*13+5),Y=(x,z)=>TY+HH(x,z);
    const sand=new THREE.Mesh(g.sand,m3('#e3cf98',{roughness:.95}));sand.position.set(X,0,Z);sand.receiveShadow=true;sand.castShadow=true;st.add(sand);
    const pk=PTX.ok&&(CLR.on&&CLR.tex[t]?CLR.tex[t]:PTMAP[t]);const T=pk?null:groundTex(t,h.id),top=pk?clrMat(t,{color:themeTint(col3(CLR.on?'#ffffff':(PTTINT[pk]||'#ffffff'))),map:PTX.tex[pk+'_c'],normalMap:PTX.tex[pk+'_n'],normalScale:new THREE.Vector2(1.5,1.5),vertexColors:true,roughness:{sand:.96,rock:.82,clay:.9,wheat:.9}[pk]||.94,metalness:0,envMap:R3.hdrEnv||null,envMapIntensity:.5}):new THREE.MeshStandardMaterial({color:col3({sheep:'#d6c48e',wood:'#b8b28e',wheat:'#ffe2b6',brick:'#f0b090',ore:'#c4c4d8',desert:'#ffe2c0'}[t]||'#ffffff'),map:T,bumpMap:T,bumpScale:.55,vertexColors:true,roughness:.92,metalness:0,envMapIntensity:.6});
    const base=new THREE.Mesh(g.tile,[m3(shade(TC[t][1],-.1)),m3(shade(TC[t][1],-.15))]);base.position.set(X,0,Z);base.castShadow=true;base.receiveShadow=true;st.add(base);
    const tg=R3.topGeo[h.id]=hexTopGeo(Q.td,46.3,HH),tm=new THREE.Mesh(tg,top);tm.position.set(X,TY+.15,Z);tm.receiveShadow=true;tm.castShadow=true;tm.userData.tex=T;tm.userData.geo=tg;st.add(tm);R3.tiles[h.id]=top;
    const walker=(kind,sc,r,amp,sp,gz,gait)=>{if(rnd()<[.7,.55,.4][R3.q])return;const o=animalGroup(kind,sc);st.add(o);R3.anim.push({k:'walk',o,head:o.userData.head,cx:X,cz:Z,hf:HH,r,a0:rnd()*6.283,amp,sp,gait:gait||7,bob:.55,gz:gz||.9,ph:rnd()*6,yaw:0});};
    const flyer=(kind,cx,cz,r,y,sp,fr,fa,bank)=>{if(rnd()<[.96,.94,.9][R3.q]||(R3.nFly=(R3.nFly||0)+1)>3)return;const o=birdGroup(kind);st.add(o);R3.anim.push({k:'orbit',o,cx,cz,r,y,sp,a0:rnd()*6.283,ph:rnd()*6,bobY:3,fr,fa,bank:bank==null?.3:bank});};
    const oak=(x,z,s)=>{const y=Y(x,z),c=oakc[Math.floor(rnd()*oakc.length)];L.okt.push({x:X+x,y,z:Z+z,s,ry:rnd()*6.283});L.otr.push(MX(X+x,y+3.5*s,Z+z,1.3*s,7*s,1.3*s,0));
      [[0,9,0,5.2],[2.8,7.8,1.4,3.8],[-2.6,8.2,-1.2,4],[.6,11.6,-.8,3.6],[-1,7.4,2.6,3.4]].forEach(b=>{L.oak.push(MX(X+x+b[0]*s,y+b[1]*s,Z+z+b[2]*s,b[3]*s,b[3]*s*.85,b[3]*s,rnd()*6));L.ocol.push(c);});};
    if(t==='wood'){
      SC(D(24),7.6,6).forEach(p=>{const s=.75+rnd()*.7,c=green[Math.floor(rnd()*green.length)],ry=rnd()*6,y=Y(p.x,p.y);
        L.pt.push({x:X+p.x,y,z:Z+p.y,s,ry});        L.trunk.push(MX(X+p.x,y+2*s,Z+p.y,s*1.2,s,s*1.2,ry));L.tA.push(MX(X+p.x,y+7.5*s,Z+p.y,s,s,s,ry));L.tB.push(MX(X+p.x,y+12*s,Z+p.y,s,s,s,ry));L.tC.push(MX(X+p.x,y+16*s,Z+p.y,s,s,s,ry));L.tcol.push(c);});
      SC(D(9),11,8,true,21).forEach(p=>oak(p.x,p.y,.8+rnd()*.3));
      SC(D(20),4,4).forEach(p=>{L.grass.push(MX(X+p.x,Y(p.x,p.y)+.8,Z+p.y,1.6,1.4,1.6,rnd()*6));L.gcol.push('#2d5a22');});
      walker('deer',.8,25+rnd()*5,.7,.13,1.0);walker('deer',.7,28+rnd()*4,.6,.1,1.0);walker('wolf',.9,31,.8,.16,.6,9);
    }else if(t==='sheep'){
      SC(3,16,10,true).forEach(p=>{const ry=rnd()*6.28,s=.95+rnd()*.25,y=Y(p.x,p.y);
        L.body.push(MX(X+p.x,y+4.2*s,Z+p.y,4.4*s,3.3*s,3.2*s,ry));
        L.head.push(MX(X+p.x+Math.cos(ry)*4.6*s,y+4.8*s,Z+p.y-Math.sin(ry)*4.6*s,1.8*s,1.7*s,1.6*s,ry));});
      SC(D(80),3.2,4,true).forEach(p=>{const s=.5+rnd()*.5;L.grass.push(MX(X+p.x,Y(p.x,p.y)+1*s,Z+p.y,.7*s,2.4*s,.7*s,rnd()*6,(rnd()-.5)*.4,(rnd()-.5)*.4));L.gcol.push(grs[Math.floor(rnd()*grs.length)]);});
      SC(D(36),3,5,true).forEach(p=>{L.flow.push(MX(X+p.x,Y(p.x,p.y)+.9,Z+p.y,.75,.75,.75,0));L.fcol.push(flw[Math.floor(rnd()*flw.length)]);});
      const q=SC(1,0,16,true,25)[0];
      if(q){const hg=new THREE.Group();hg.position.set(X+q.x,Y(q.x,q.y)-.3,Z+q.y);hg.rotation.y=rnd()*6.28;const sm=m3('#9b958a',{roughness:1,flatShading:true});
        hg.add(mesh(g.cyl,sm,0,3.2,0,5.4,6.4,5.4,0),mesh(g.cone,m3('#b48a3e',{roughness:1}),0,9.2,0,7.2,6,7.2,0),mesh(g.box,m3('#4a3320'),0,2.2,5.2,2.2,4.4,.8,0),mesh(g.box,sm,3.2,10.5,-1,1.4,5,1.4,0));
        for(let k=0;k<7;k++){const a=k/7*4+1.2;hg.add(mesh(g.cyl,m3('#6b4a2a'),Math.cos(a)*12,1.8,Math.sin(a)*12,.4,3.6,.4,0));}
        st.add(hg);}
      oak(-22+rnd()*6,14-rnd()*6,.75);
      walker('horseW',.8,27,.7,.1,.8,6);walker('horseB',.78,31,.6,.12,.8,6);
    }else if(t==='wheat'){
      SC(D(90),4,5,true).forEach(p=>{const hh=4+rnd()*2.6;L.wheat.push(MX(X+p.x,Y(p.x,p.y)+hh/2,Z+p.y,1.1,hh,1.1,rnd()*3,(rnd()-.5)*.25,(rnd()-.5)*.25));L.wcol.push(gold[Math.floor(rnd()*gold.length)]);});
      const q=SC(1,0,12,true,25)[0];
      if(q){const hy=new THREE.Group();hy.position.set(X+q.x,Y(q.x,q.y),Z+q.y);const b=new THREE.Mesh(g.cyl,m3('#d9a62a'));b.scale.set(4.6,5,4.6);b.position.y=2.5;const c=new THREE.Mesh(g.cone4,m3('#c4922a'));c.scale.set(7,4.4,7);c.position.y=7.2;[b,c].forEach(m=>{m.castShadow=true;hy.add(m);});st.add(hy);}
      const w=SC(1,0,14,true,25)[0];
      if(w){const wm=new THREE.Group();wm.position.set(X+w.x,Y(w.x,w.y),Z+w.y);wm.rotation.y=rnd()*6.28;
        const body=new THREE.Mesh(new THREE.CylinderGeometry(3.4,5.6,15,10),m3('#d9c79c'));body.position.y=7.5;body.castShadow=true;
        const roof=mesh(g.cone,m3('#8a3b24'),0,17.6,0,6.2,6,6.2,0);
        const door=mesh(g.box,m3('#5a3a1f'),0,2.2,5.5,2.4,4.4,.6,0);
        const hub=mesh(g.cyl,m3('#5a3a1f'),0,14,4.6,1,1.8,1,0);hub.rotation.x=Math.PI/2;
        const bl=new THREE.Group();bl.position.set(0,14,5.6);
        for(let k=0;k<4;k++){const arm=new THREE.Group();arm.rotation.z=k*Math.PI/2;const bar=mesh(g.box,m3('#6b4a2a'),0,8.5,0,.9,17,.5,0);const sail=mesh(g.box,m3('#f3ead2'),1.6,10,.15,3,9,.2,0);arm.add(bar,sail);bl.add(arm);}
        wm.add(body,roof,door,hub,bl);st.add(wm);R3.anim.push({k:'blades',o:bl,s:.9});}
      const sc=SC(1,0,10,true,25)[0];
      if(sc){const s=new THREE.Group();s.position.set(X+sc.x,Y(sc.x,sc.y),Z+sc.y);s.rotation.y=rnd()*6.28;
        const wd=m3('#6b4a2a');s.add(mesh(g.cyl,wd,0,6,0,.5,12,.5,0),mesh(g.cyl,wd,0,9,0,.4,9,.4,0),mesh(g.sph,m3('#e8c66a'),0,13,0,1.8,1.8,1.8,0),mesh(g.cone,m3('#3a2a1c'),0,15.4,0,2.8,2.2,2.8,0));s.children[1].rotation.z=Math.PI/2;
        s.add(mesh(g.box,m3('#c9a85a'),0,5.5,0,1.8,4,1.2,0));st.add(s);}
      walker('cow',.78,27,.6,.09,.9,5);
      for(let i=0;i<3;i++)flyer('crow',X,Z,18+i*4,TY+22+i*4,(i%2?-1:1)*(.5+.1*i),11,.8,.45);
    }else if(t==='brick'){
      for(let i=0;i<5;i++){const p=SC(1,0,12,true)[0];if(!p)continue;const r=8+rnd()*5;L.hump.push(MX(X+p.x,Y(p.x,p.y)-.5,Z+p.y,r,3.5+rnd()*2.5,r*.85,rnd()*3));L.hcol.push(clay[Math.floor(rnd()*clay.length)]);}
      const q=SC(1,0,18,true,25)[0];
      if(q){const y0=Y(q.x,q.y);[[4],[3],[2]].forEach((r,ri)=>{for(let i=0;i<r[0];i++){L.brick.push(MX(X+q.x+(i-(r[0]-1)/2)*7.2,y0+1.9+ri*3.8,Z+q.y,6.6,3.6,3.6,0));L.bcol.push(brk[(i+ri)%3]);}});}
      const w=SC(1,10,16,true,25)[0];
      if(w){const tw=new THREE.Group();tw.position.set(X+w.x,Y(w.x,w.y)-.5,Z+w.y);const sm=m3('#8d8a82',{roughness:1,flatShading:true});
        tw.add(mesh(g.cyl,sm,0,8,0,4.6,16,4.6,0));for(let k=0;k<6;k++){const a=k*Math.PI/3;if(k===2)continue;tw.add(mesh(g.box,sm,Math.cos(a)*4.4,17.2,Math.sin(a)*4.4,2.2,2.4,2.2,-a));}
        tw.add(mesh(g.box,m3('#2b2420'),0,5.5,4.5,2,3.4,.5,0),mesh(g.sph,m3('#3f7d3a'),3,12,1,2.6,5,2.4,0));st.add(tw);}
      SC(D(24),4,6,true).forEach(p=>{const s=.5+rnd()*.4;L.grass.push(MX(X+p.x,Y(p.x,p.y)+.8*s,Z+p.y,.7*s,2*s,.7*s,rnd()*6));L.gcol.push('#7a8a3a');});
      walker('goat',.85,27,.8,.14,1.0,8);walker('goat',.8,31,.7,.11,1.0,8);
      flyer('eagle',X,Z,36,TY+50,.32,3.2,.28,.35);
    }else if(t==='ore'){
      const mt=mountainGeo(h.id*7+3,{peaks:[[0,-27,52,40],[-30,9,31,30],[30,11,28,28],[-10,-14,23,22],[17,-21,28,26],[-21,-19,20,20],[4,32,15,16]],rot:rnd()*6.283,clr:[16,26],pal:PAL_MT,N:R3.q>=2?64:R3.q?48:36});
      let mtx={};if(PTX.ok&&PTX.tex.rock_c){const pa=mt.geo.attributes.position;{const uv=new Float32Array(pa.count*2);for(let i=0;i<pa.count;i++){uv[2*i]=pa.getX(i)/34;uv[2*i+1]=(pa.getZ(i)+pa.getY(i)*.35)/34;}mt.geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));}mtx={map:PTX.tex.rock_c,color:new THREE.Color(1.75,1.7,1.65),envMap:R3.hdrEnv||null};}
      const mm=new THREE.Mesh(mt.geo,new THREE.MeshStandardMaterial(Object.assign({vertexColors:true,roughness:.9,metalness:0,envMapIntensity:.7,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2},mtx)));
      mm.position.set(X,TY,Z);mm.castShadow=true;mm.receiveShadow=true;mm.userData.geo=mt.geo;st.add(mm);
      if(R3.cloudT)mt.pk.slice(0,2).forEach((p,i)=>{const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:R3.cloudT,transparent:true,depthWrite:false,opacity:.38}));sp.scale.set(46,20,1);sp.position.set(X+p[0]*.6+(i?6:-6),TY+p[2]*.55,Z+p[1]*.6);st.add(sp);});
      SC(8,8,9,true).forEach(p=>{if(mt.hf(p.x,p.y)>2)return;const s=1.6+rnd()*1.8;L.rk.push({x:X+p.x,y:Y(p.x,p.y),z:Z+p.y,s,ry:rnd()*6.283});L.rock.push(MX(X+p.x,Y(p.x,p.y)+s*.5,Z+p.y,s*1.3,s,s,rnd()*3));});
      for(let k=0;k<2;k++){let ang=rnd()*6.283,found=null;for(let a2=0;a2<12&&!found;a2++,ang+=.5)for(let rr=19;rr<36;rr+=1.5){const x=Math.cos(ang)*rr,z=Math.sin(ang)*rr,hh=mt.hf(x,z);if(hh>7&&hh<14){found=[x,z,hh];break;}}
        if(found){const o=animalGroup('goat',.85);o.position.set(X+found[0],TY+found[2],Z+found[1]);o.rotation.y=rnd()*6.28;st.add(o);R3.anim.push({k:'still',o,head:o.userData.head,gz:.8,ph:rnd()*6});}}
      const pp=mt.pk[0];flyer('eagle',X+pp[0],Z+pp[1],34,TY+74,.4,3.4,.3,.4);flyer('eagle',X+pp[0],Z+pp[1],48,TY+62,-.3,3,.3,.4);
    }else{
      [[-17,-9,1.1],[18,-17,.85],[-5,24,.75]].forEach(c=>{
        const cg=new THREE.Group();cg.position.set(X+c[0],Y(c[0],c[1]),Z+c[1]);const mc=m3('#4a9a44');
        const tr=new THREE.Mesh(g.cyl,mc);tr.scale.set(2.3*c[2],13*c[2],2.3*c[2]);tr.position.y=6.5*c[2];
        const a1=new THREE.Mesh(g.cyl,mc);a1.scale.set(1.6*c[2],7*c[2],1.6*c[2]);a1.position.set(-4*c[2],8*c[2],0);
        const a2=new THREE.Mesh(g.cyl,mc);a2.scale.set(1.6*c[2],6*c[2],1.6*c[2]);a2.position.set(4*c[2],6*c[2],0);
        const h1=new THREE.Mesh(g.cyl,mc);h1.rotation.z=Math.PI/2;h1.position.set(-2.2*c[2],4.5*c[2],0);h1.scale.set(1.5*c[2],4.4*c[2],1.5*c[2]);
        const h2=h1.clone();h2.position.set(2.2*c[2],3*c[2],0);
        [tr,a1,a2,h1,h2].forEach(m=>{m.castShadow=true;cg.add(m);});st.add(cg);});
      SC(5,10,9,true).forEach(p=>{const s=1.4+rnd()*1.4;L.rk.push({x:X+p.x,y:Y(p.x,p.y),z:Z+p.y,s,ry:rnd()*6.283});L.rock.push(MX(X+p.x,Y(p.x,p.y)+s*.5,Z+p.y,s*1.3,s,s,rnd()*3));});
      const ru=SC(1,0,16,true,25)[0];
      if(ru){const rg=new THREE.Group();rg.position.set(X+ru.x,Y(ru.x,ru.y)-.6,Z+ru.y);rg.rotation.y=rnd()*6.28;const sn=m3('#c9b685',{roughness:1,flatShading:true});
        rg.add(mesh(g.box,sn,-6,9,0,3.4,18,3.4,0),mesh(g.box,sn,6,7,0,3.4,14,3.4,0),mesh(g.box,sn,-.4,17.6,0,17,3,3.8,0,true),mesh(g.box,sn,12,2.4,3,3.6,4.8,3.6,.4),mesh(g.cone4,sn,18,5,0,2.4,11,2.4,0));st.add(rg);}
      walker('camel',.78,26,.7,.09,.9,5);walker('camel',.72,30,.6,.12,.9,5);
      flyer('vulture',X,Z,30,TY+38,.35,2.4,.22,.35);flyer('vulture',X,Z,40,TY+46,-.28,2.2,.22,.35);
      const sc=animalGroup('scorpion',1.1),sp=SC(1,0,14,true)[0];if(sp){sc.position.set(X+sp.x,Y(sp.x,sp.y),Z+sp.y);sc.rotation.y=rnd()*6.28;st.add(sc);}
    }
    if(t!=='desert'||(h.volc&&h.num)){
      const tk=new THREE.Group();tk.position.set(X,TY+(h.volc?1.5:0),Z+(h.volc?24:0));
      const disc=new THREE.Mesh(new THREE.CylinderGeometry(14.6,15.2,2.6,40),m3('#e5d4a2',{roughness:.5}));disc.position.y=1.3;disc.castShadow=true;disc.receiveShadow=true;
      const nt=numTex(h.num,h.terrain),fm=new THREE.MeshStandardMaterial({map:nt,color:0xa8a8a8,emissiveMap:nt,emissive:new THREE.Color(.3,.29,.27),roughness:.6,transparent:true,envMapIntensity:.4});
      const face=new THREE.Mesh(new THREE.CircleGeometry(13.8,40),fm);face.rotation.x=-Math.PI/2;face.position.y=2.65;
      tk.add(disc,face);{const ks=Math.min(1.45,Math.max(1,Math.pow(R3.boardK||1,.55)));tk.scale.set(ks,1,ks);}st.add(tk);R3.tokens.push({g:tk,face,disc,id:h.id});
    }
  });
  const W=m3('#ffffff');
  const RM=MOD.ok;if(RM){const pm=[MOD.m.fir,MOD.m.pine].filter(Boolean),om=[MOD.m.oak,MOD.m.oak2].filter(Boolean),rm=[MOD.m.rock,MOD.m.rock2].filter(Boolean);
    if(pm.length)pm.forEach((md,j)=>instModel(md,L.pt.filter((t,i)=>i%pm.length===j).map(t=>Object.assign({},t,{s:t.s*21/md.h}))).forEach(m=>st.add(m)));
    if(om.length)om.forEach((md,j)=>instModel(md,L.okt.filter((t,i)=>i%om.length===j).map(t=>Object.assign({},t,{s:t.s*15/md.h}))).forEach(m=>st.add(m)));
    if(rm.length)rm.forEach((md,j)=>instModel(md,L.rk.filter((t,i)=>i%rm.length===j).map(t=>Object.assign({},t,{y:t.y-t.s*.3,s:t.s*2.6/md.w}))).forEach(m=>st.add(m)));}
  const TXL=PTX.ok&&PTX.tex.leaf_c,FOL=TXL?(R3.folM||(R3.folM=new THREE.MeshStandardMaterial({color:new THREE.Color(2.5,2.6,2.4),map:PTX.tex.leaf_c,roughness:.88,metalness:0,envMap:R3.hdrEnv||null,envMapIntensity:.45}))):null,
    BRK=TXL&&PTX.tex.bark_c?(R3.brkM||(R3.brkM=new THREE.MeshStandardMaterial({map:PTX.tex.bark_c,roughness:.95,metalness:0}))):null;
  [RM&&MOD.m.fir?null:inst(g.trunk,BRK||m3('#5a3a1f'),L.trunk),RM&&MOD.m.fir?null:inst(g.cA,FOL||W,L.tA,L.tcol),RM&&MOD.m.fir?null:inst(g.cB,FOL||W,L.tB,L.tcol),RM&&MOD.m.fir?null:inst(g.cC,FOL||W,L.tC,L.tcol),
   RM&&MOD.m.oak?null:inst(g.cyl,BRK||m3('#5b4128'),L.otr),RM&&MOD.m.oak?null:inst(g.oak,FOL||m3('#ffffff',{flatShading:true,roughness:.85}),L.oak,L.ocol),
   inst(g.cone,W,L.grass,L.gcol),inst(g.sph,m3('#ffffff',{roughness:.6}),L.flow,L.fcol),
   inst(g.sph,m3('#f3f3ec',{roughness:1}),L.body),inst(g.sph,m3('#262626'),L.head),inst(g.box,W,L.wheat,L.wcol),
   inst(g.hump,W,L.hump,L.hcol),inst(g.box,W,L.brick,L.bcol),RM&&MOD.m.rock?null:inst(g.rock,m3('#8a93a6',{flatShading:true}),L.rock)].forEach(m=>m&&st.add(m));
  G.ports.forEach(p=>{
    const a=G.verts[p.a],b=G.verts[p.b];
    [a,b].forEach(v=>{const dx=p.x-v.x,dz=p.y-v.y,len=Math.hypot(dx,dz),pm=new THREE.Mesh(g.box,m3('#a9794a'));pm.scale.set(len,1.8,4.4);pm.position.set((v.x+p.x)/2,1.2,(v.y+p.y)/2);pm.rotation.y=-Math.atan2(dz,dx);pm.castShadow=true;pm.receiveShadow=true;st.add(pm);});
    const post=new THREE.Mesh(g.cyl,m3('#5a3a1f'));post.scale.set(1.5,14,1.5);post.position.set(p.x,5,p.y);post.castShadow=true;st.add(post);
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:portTex(p.type),transparent:true,depthWrite:false,fog:false}));sp.scale.set(24,24,1);sp.position.set(p.x,22,p.y);st.add(sp);
  });
  try{xp3DStatic(st);}catch(e){console.warn('xp3d',e);}
  try{mergeStatic(st);}catch(e){console.warn('merge',e);}
}
function roadMesh(e){if(e.kind==='ship')return shipMesh(e);
  const a=G.verts[e.a],b=G.verts[e.b],dx=b.x-a.x,dz=b.y-a.y,L=Math.hypot(dx,dz)-13,c=G.players[e.owner].color,g=geos();
  const grp=new THREE.Group();grp.position.set((a.x+b.x)/2,TY,(a.y+b.y)/2);grp.rotation.y=-Math.atan2(dz,dx);
  const base=new THREE.Mesh(g.box,m3(c,{roughness:.55}));base.scale.set(L,3.6,6.6);base.position.y=2;
  const topb=new THREE.Mesh(g.box,m3(shade(c,.35),{roughness:.5}));topb.scale.set(L-2,.9,3.4);topb.position.y=4.2;
  [base,topb].forEach(m=>{m.castShadow=true;m.receiveShadow=true;grp.add(m);});
  return grp;
}
function buildMesh(v){
  const c=G.players[v.owner].color,g=geos(),grp=new THREE.Group();grp.position.set(v.x,TY,v.y);
  const mb=m3(c,{roughness:.55}),mr=m3(shade(c,-.25),{roughness:.6}),md=m3('#4a3320'),win=R3.winMat||new THREE.MeshStandardMaterial({color:col3('#ffe9a6'),emissive:col3('#ffcf70'),emissiveIntensity:.8}),stone=m3('#a8a396',{roughness:.95}),stoneD=m3('#8a8579',{roughness:.95}),wood=m3('#d9c8a0',{roughness:.9});
  const add=(geo,mat,sx,sy,sz,x,y,z,ry)=>{const m=new THREE.Mesh(geo,mat);m.scale.set(sx,sy,sz);m.position.set(x,y,z);if(ry)m.rotation.y=ry;m.castShadow=true;m.receiveShadow=true;grp.add(m);return m;};
  if(v.type==='c'){
    add(g.box,stone,17,9,11,-5,4.5,0);add(g.cone4,mr,18,7,14,-5,12.5,0);
    for(let i=0;i<4;i++)add(g.box,stoneD,2.2,2,2.2,-5+(i-1.5)*5.2,10,5.2);
    add(g.cyl,stone,4.6,26,4.6,7,13,0);add(g.cyl,stoneD,5.3,2.4,5.3,7,26.4,0);add(g.cone,mb,6,11,6,7,33,0);
    add(g.cyl,m3('#3a2a1c'),.3,9,.3,7,42.5,0);add(g.box,mb,5.4,3,.3,9.7,44,0);
    add(g.box,stoneD,2.2,6,2.2,-9,14.5,-3);add(g.box,win,2,3,.6,7,17,4.5);add(g.box,win,2,3,.6,7,22,4.5);add(g.box,win,2.4,2.6,.6,-8,5.5,5.6);add(g.box,win,2.4,2.6,.6,-2,5.5,5.6);add(g.box,md,3.2,5.4,.6,-5,2.7,5.6);
  }else{
    add(g.box,wood,12.5,7,10.5,0,3.5,0);add(g.box,m3('#8a6a3a'),12.7,.7,10.7,0,.4,0);add(g.cone4,mb,17,8,17,0,11,0);
    add(g.box,stone,2.4,6,2.4,3.6,11.5,-2);add(g.box,md,3.2,5,.6,0,2.5,5.4);add(g.box,win,2.4,2.4,.6,-3.8,4.6,5.4);add(g.box,win,2.4,2.4,.6,3.8,4.6,5.4);
  }
  return grp;
}
function robberMesh(){
  const g=geos(),grp=new THREE.Group(),mat=new THREE.MeshStandardMaterial({color:col3('#15171f'),roughness:.32,metalness:.35});
  const body=new THREE.Mesh(g.lathe,mat);body.castShadow=true;const head=new THREE.Mesh(g.sph,mat);head.scale.setScalar(4.6);head.position.y=19.8;head.castShadow=true;
  grp.add(body,head);return grp;
}
function hitObj(geo,act,id,x,y,z){const m=new THREE.Mesh(geo,R3.mHit);m.layers.set(1);m.position.set(x,y,z);m.userData={act,id};R3.hits.push(m);return m;}
function sync3D(){
  const sig=G.hexes.map(h=>h.terrain+h.num).join('')+G.ports.map(p=>p.type).join('');
  if(R3.sig!==sig){R3.sig=sig;build3D();}
  const dyn=R3.dyn;for(let i=dyn.children.length-1;i>=0;i--){const c=dyn.children[i];dyn.remove(c);c.traverse(o=>{if(o.userData&&o.userData.mOut){o.geometry.dispose();if(o.userData.mat)o.userData.mat.dispose();}});}
  R3.hits=[];R3.pulse=[];R3.smk=[];const now=performance.now(),g=geos();
  R3.tokens.forEach(k=>{const bl=G.robber===k.id;k.face.material.opacity=bl?.4:1;});
  const popIf=(o,cond)=>{if(cond){o.scale.setScalar(.01);R3.pops.push({o,t:now});}};
  const pcs=new THREE.Group(),pskip=new Set();dyn.add(pcs);
  G.edges.forEach(e=>{if(e.owner!==null){const m=roadMesh(e);popIf(m,UI.pop&&UI.pop.k==='e'&&UI.pop.id===e.id);if(m.scale.x<.5)pskip.add(m);pcs.add(m);}});
  G.verts.forEach(v=>{if(v.owner!==null){const m=buildMesh(v);popIf(m,UI.pop&&UI.pop.k==='v'&&UI.pop.id===v.id);if(m.scale.x<.5)pskip.add(m);pcs.add(m);if(v.type==='c')addSmoke(dyn,v.x-9,TY+19,v.y-3);else addSmoke(dyn,v.x+3.6,TY+15.5,v.y-2);}});
  try{mergeStatic(pcs,pskip);}catch(e){console.warn('merge2',e);}
  try{xp3DDyn(dyn);}catch(e){console.warn('xp3dd',e);}
  const ls=lifeSig();if(R3.lifeS!==ls){R3.lifeS=ls;buildLife();}
  const rh=G.hexes[G.robber],rb=robberMesh();rb.position.set(rh.x+18,TY+(R3.hh&&R3.hh[rh.id]?R3.hh[rh.id](18,9):0),rh.y+9);popIf(rb,UI.pop&&UI.pop.k==='r');dyn.add(rb);
  let hv=[],he=[],hh=[];const ph=G.phase,pi=G.current;
  if(ph==='setup'){if(G.setupStep==='settlement')hv=settlementSpots(pi);else he=roadSpots(pi);}
  else if(ph==='main'&&UI.mode==='settlement')hv=settlementSpots(pi);
  else if(ph==='main'&&UI.mode==='city')hv=citySpots(pi);
  else if(ph==='main'&&UI.mode==='road')he=roadSpots(pi);else if(ph==='main'&&UI.mode==='ship')he=shipSpots(pi);
  else if(ph==='roadbuilding')he=roadSpots(pi);
  else if(ph==='robber')hh=G.hexes.filter(h=>h.id!==G.robber&&isLand(h)).map(h=>h.id);
  hv.forEach(id=>{const v=G.verts[id],r=new THREE.Mesh(g.ring,R3.mHint);r.position.set(v.x,TY+3.5,v.y);dyn.add(r);R3.pulse.push(r);const d=new THREE.Mesh(g.disc,R3.mHintHex);d.position.set(v.x,TY+.6,v.y);dyn.add(d);const ht=hitObj(g.sph,'v',id,v.x,TY+3,v.y);ht.scale.setScalar(13);dyn.add(ht);});
  he.forEach(id=>{const e=G.edges[id],a=G.verts[e.a],b=G.verts[e.b],dx=b.x-a.x,dz=b.y-a.y,L=Math.hypot(dx,dz),ang=-Math.atan2(dz,dx),cx=(a.x+b.x)/2,cz=(a.y+b.y)/2;
    const m=new THREE.Mesh(g.box,R3.mHint);m.scale.set(L-14,1.6,5);m.position.set(cx,TY+2.5,cz);m.rotation.y=ang;dyn.add(m);
    const ht=hitObj(g.box,'e',id,cx,TY+3,cz);ht.scale.set(L-8,8,17);ht.rotation.y=ang;dyn.add(ht);});
  if(UI.sel!=null&&G.verts[UI.sel]){const v=G.verts[UI.sel],r=new THREE.Mesh(g.ring,R3.mSel||(R3.mSel=new THREE.MeshBasicMaterial({color:0xffd23a})));r.position.set(v.x,TY+4,v.y);r.scale.setScalar(1.7);dyn.add(r);R3.pulse.push(r);}
  hh.forEach(id=>{const h=G.hexes[id],tg=R3.topGeo&&R3.topGeo[id],m=new THREE.Mesh(tg||g.hex,R3.mHintHex);m.position.set(h.x,TY+(tg?.75:.9),h.y);m.userData={act:'h',id};R3.hits.push(m);dyn.add(m);});
}
function fx3(x,z,text,i){
  const v=new THREE.Vector3(x,TY+14,z).project(R3.cam),d=document.createElement('div');
  d.className='fl3';d.textContent=text;d.style.left=((v.x*.5+.5)*R3.W)+'px';d.style.top=((-v.y*.5+.5)*R3.H)+'px';d.style.animationDelay=(i*.08)+'s';
  $('#boardwrap').appendChild(d);setTimeout(()=>d.remove(),2600+i*80);
}
function loop0(now){
  if(!R3.ok||!R3.on||document.hidden||!G)return;if(frameGate(now))return;
  const t=now/1000,raw=(now-(R3.last||now))/1000,dt=Math.min(.05,raw);R3.last=now;
  if(R3.cine){R3.tt+=dt*.06;R3.tp=1.2;R3.td=470;}
  const k=Math.min(1,dt*9);R3.theta+=(R3.tt-R3.theta)*k;R3.phi+=(R3.tp-R3.phi)*k;R3.dist+=(R3.td-R3.dist)*k;
  camStep(dt,now);const sp=Math.sin(R3.phi),DD=R3.dist*(R3.zk||1);R3.cam.position.set((R3.lx||0)+DD*sp*Math.sin(R3.theta),DD*Math.cos(R3.phi),(R3.lz||0)+DD*sp*Math.cos(R3.theta));R3.ly=(R3.ly==null?-6:R3.ly)+((R3.cine?150:-6)-(R3.ly==null?-6:R3.ly))*Math.min(1,dt*2);R3.cam.lookAt(R3.lx||0,R3.ly,R3.lz==null?6:R3.lz);
  R3.seaT.offset.set(t*.004,t*.0025);if(R3.wn)R3.wn.offset.set(t*.006,t*.0035);
  if(R3.clouds)R3.clouds.children.forEach(c=>{const u=c.userData,a=u.a+t*u.sp;c.position.set(Math.cos(a)*u.r,u.y,Math.sin(a)*u.r);c.material.opacity=.7*sm3(380,640,c.position.distanceTo(R3.cam.position));});
  if(R3.smk)smokeStep(t);if(R3.skyMat)R3.skyMat.uniforms.time.value=t;motesStep(t);sunToScreen();
  R3.boats.forEach(b=>{b.visible=R3.xpTheme!=='space';const u=b.userData,a=u.a+t*u.sp;b.position.set(Math.cos(a)*u.r*1.05,-4.5+Math.sin(t*1.6+u.a)*.8,Math.sin(a)*u.r*.9);b.rotation.y=-a-Math.PI/2;b.rotation.z=Math.sin(t*1.3+u.a)*.05;});
  R3.tokens.forEach(k=>{k.g.rotation.y=R3.theta;});
  for(let i=R3.pops.length-1;i>=0;i--){const p=R3.pops[i],u=Math.min(1,(now-p.t)/480),c1=1.70158,c3=c1+1,e=1+c3*Math.pow(u-1,3)+c1*Math.pow(u-1,2);p.o.scale.setScalar(Math.max(.01,e));if(u>=1){p.o.scale.setScalar(1);R3.pops.splice(i,1);}}
  for(const id in R3.glow){const u=(now-R3.glow[id])/1700,m=R3.tiles[id];if(!m){delete R3.glow[id];continue;}if(u>=1){m.emissive.setRGB(0,0,0);delete R3.glow[id];}else{const v=Math.sin(u*Math.PI);m.emissive.setRGB(v*.5,v*.45,v*.25);}}
  const pu=.5+.5*Math.sin(t*5);R3.mHint.opacity=.5+.45*pu;R3.mHintHex.opacity=.18+.2*pu;
  R3.pulse.forEach(r=>r.scale.setScalar(1+.18*pu));
  if(R3.anim)animStep(R3.anim,t,dt);if(R3.fx)animStep(R3.fx,t,dt);if(R3.xpDyn)for(const f of R3.xpDyn){try{f(t,dt);}catch(e){}}worldStep(dt,t,now);diceStep(now,t);lifeStep(dt,t);
  const _r0=performance.now();if(R3.ren.shadowMap.enabled){const n=(QL[R3.q]&&QL[R3.q].shN)||1;R3.ren.shadowMap.autoUpdate=false;R3.fN=(R3.fN||0)+1;if(R3.fN%n===0||R3.shDirty){R3.ren.shadowMap.needsUpdate=true;R3.shDirty=0;}}if(window.__noRender){}else if(R3.comp&&QL[R3.q].post){R3.grade.uniforms.time.value=t%100;R3.comp.render();}else R3.ren.render(R3.sc,R3.cam);if(R3.dice&&!window.__noRender)diceOverlay();R3.rms=(R3.rms||0)*.95+(performance.now()-_r0)*.05;
  if(R3.qUser){R3.ema=(R3.ema||.016)*.9+Math.min(raw,.4)*.1;if(!R3.throttled&&!UI.rolling&&!window.__noAdapt){R3.acc=(R3.acc||0)+raw;if(R3.acc>3){R3.acc=0;R3.vslow=R3.ema>.066?(R3.vslow||0)+1:0;if(R3.vslow>=2&&R3.q>0){R3.vslow=0;setQuality(R3.q-1,true);toast('Bajo a calidad '+QL[R3.q].n+': la anterior iba a menos de 15 imágenes por segundo');}}}}
  else if(!window.__noAdapt&&!R3.throttled&&raw<.25&&!UI.rolling){R3.ema=(R3.ema||.016)*.9+raw*.1;R3.acc=(R3.acc||0)+raw;
    if(R3.acc>2.5){R3.acc=0;const d=R3.dps||1,lo=R3.qUser?.9:R3.q>=1?.85:.75,e=R3.ema;R3.slowN=e>(R3.capped?.045:.0235)?(R3.slowN||0)+1:0;
      let cap=false;if(R3.lastDown){if(e>R3.lastDown*.93){R3.noGain=(R3.noGain||0)+1;if(R3.noGain>=2){R3.capped=cap=true;R3.noGain=0;R3.dps=1;R3.resize();}}else R3.noGain=0;R3.lastDown=0;}
      if(cap){}else if(e<.0178){R3.capped=false;R3.fastN=(R3.fastN||0)+1;if(d<1&&R3.fastN>=2){R3.fastN=0;R3.dps=Math.min(1,d+.04);R3.resize();}}
      else if((R3.fastN=0)||R3.slowN>=2){R3.slowN=0;R3.lastDown=e;if(d>.93){R3.dps=.92;R3.resize();}else if(!R3.qUser&&R3.q>0&&!R3.noGain&&e>.026){setQuality(R3.q-1);R3.dps=1;R3.resize();toast('Calidad '+QL[R3.q].n+' para que vaya fluido');}else if(d>lo){R3.dps=Math.max(lo,d-.05);R3.resize();}}}}
}
function setMode3D(on){
  if(!!on!==!!R3.on)dlog('modo 3D -> '+(on?'sí':'no'));
  if(!on&&R3.diceDone){const f=R3.diceDone;R3.diceDone=null;setTimeout(f,0);}
  R3.on=!!(on&&R3.ok);
  if(R3.cv)R3.cv.style.display=R3.on?'block':'none';if(R3.vig)R3.vig.style.display=R3.on?'block':'none';['#cbtn','#qbtn','#pbtn'].forEach(s=>{const e=$(s);if(e)e.style.display=R3.on?'':'none';});const qb=$('#qbtn');if(qb)qb.textContent=QL[R3.q].b;
  $('#svg').style.display=R3.on?'none':'';
  const b=$('#vbtn');if(b)b.textContent=R3.on?'2D':'3D';
  try{localStorage.setItem('colonos-3d',R3.on?'1':'0');}catch(e){}
  if(R3.on)R3.resize();
  if(G)renderBoard();
}

