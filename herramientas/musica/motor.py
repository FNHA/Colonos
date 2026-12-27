# Orquesta: toca partituras con grabaciones reales (VSCO 2 CE y VCSL, dominio público CC0) y mezcla en sala.
import json,os,re,glob,math,numpy as np,soundfile as sf
from scipy.signal import fftconvolve,butter,sosfilt
SR=48000;IDX=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'idx.json')));C=os.environ.get('SONIDOS','/tmp/mus')+'/VCSL/';I=C+'Idiophones/Struck Idiophones/';M=C+'Membranophones/Struck Membranophones/'
PERC={'bd':(M+'Bass Drum 1',{1:'_v2_',2:'_v3_',3:'_v5_',4:'_v7_'}),'gc':(M+'Bass Drum 2',{1:'hit_pp|hit_mp',2:'hit_mf',3:'hit_f.',4:'hit_ff'}),'gcroll':(M+'Bass Drum 2',{1:'cresc_med',2:'cresc_short'}),
'fd':(M+'Frame Drum',{1:'HDrumL_Hit_v2',2:'HDrumL_Hit_v3'}),'fdm':(M+'Frame Drum',{1:'HDrumL_HitMuted_v2',2:'HDrumL_HitMuted_v3'}),'fds':(M+'Frame Drum',{1:'HDrumS_Hit_v2|HDrumS_HitMuted_v2',2:'HDrumS_Hit_v3|HDrumS_HitMuted_v3'}),
'dk1':(M+'Darbuka',{1:'Darbuka_1_hit_vl1',2:'Darbuka_1_hit_vl2'}),'dk2':(M+'Darbuka',{1:'Darbuka_2_hit_vl1',2:'Darbuka_2_hit_vl2'}),'dk3':(M+'Darbuka',{1:'Darbuka_3_hit_vl1',2:'Darbuka_3_hit_vl2'}),
'tamb':(I+'Tambourine 1',{1:'Hit_v1',2:'Hit_v2'}),'tambs':(I+'Tambourine 2',{1:'Shake_rr3',2:'Shake_rr4'}),'shk':(I+'Shaker, Small',{1:'ShakerDouble_Up',2:'ShakerDouble_Down'}),'slb':(I+'Sleigh Bells',{1:'Sleighbells_Hit',2:'sleighbell2_hit_2'}),
'cycr':(I+'Suspended Cymbal 1',{1:'cresc_2s',2:'cresc_4s'}),'cy':(I+'Suspended Cymbal 1',{1:'hit_pp|hit_mp',2:'hit_f1'}),'tri':(I+'Triangles',{1:'triangle1_hit_pp.',2:'triangle1_hit_mp.'}),'gong':(I+'Gong 1',{1:'gong_p',2:'gong_mf',3:'gong_f.'}),
'clash':(I+'Clash Cymbals 1',{1:'crash1_mp',2:'crash1_mf',3:'crash1_ff'}),'logh':(I+'Slit Drum',{1:'DrumHi_MedM_v1',2:'DrumHi_MedM_v2'}),'logl':(I+'Slit Drum',{1:'DrumLo_MedM_v1',2:'DrumLo_MedM_v2'}),'tomh':(M+'Tom 1',{1:'HitM_v2',2:'HitM_v3',3:'HitM_v4'}),'toml':(M+'Tom 2',{1:'HitM_v2',2:'HitM_v3',3:'HitM_v4'}),
'rope':(M+'Snare Drum, Rope Tension',{1:'hi_sn_Main_vl1',2:'hi_sn_Main_vl2',3:'hi_sn_Main_vl3'}),'clap':(I+'Claps',{1:'Clap_rr'}),'mark':(I+'Mark Trees',{1:'slowAsc1',2:'slowDesc1'}),'wb':(I+'Woodblock',{1:'.'}),'belltree':(I+'Bell Tree',{1:'Stroke_1_|Stroke_3_'})}
# (volumen, panorama -1..1, envío a sala, ataque, relajación, corte grave)
MIX={'vln':(1.,-.38,.34,.03,.28,170),'vlnsp':(.9,-.38,.3,.002,.12,170),'vlnpz':(.8,-.38,.3,.002,.2,150),'vlntr':(.8,-.38,.34,.05,.3,170),'vla':(.95,.14,.34,.03,.28,120),'vlasp':(.9,.14,.3,.002,.12,120),'vc':(1.,.36,.32,.03,.28,55),'vcsp':(.95,.36,.28,.002,.14,55),'vcpz':(.95,.36,.28,.002,.3,55),'vctr':(.9,.36,.32,.05,.3,55),'cb':(1.,.5,.26,.03,.3,32),'cbpz':(1.05,.5,.22,.002,.35,32),'svln':(.95,-.2,.36,.04,.22,180),
'fl':(.95,-.16,.38,.03,.16,220),'ob':(.85,.1,.36,.025,.15,200),'cl':(.9,-.08,.36,.03,.16,130),'bn':(.9,.2,.34,.03,.16,60),'bnst':(.85,.2,.32,.002,.12,60),'hn':(.95,-.3,.46,.03,.26,60),'hnst':(.9,-.3,.44,.002,.2,60),'tp':(.75,.26,.44,.02,.2,150),'tpst':(.75,.26,.42,.002,.16,150),'tb':(.9,.34,.44,.025,.24,50),'tbst':(.9,.34,.42,.002,.2,50),'tu':(.95,.42,.4,.03,.25,30),'harp':(.95,-.5,.34,.001,1.4,45),
'fharp':(.95,-.42,.3,.001,1.2,50),'lute':(.85,.3,.26,.001,.25,70),'hpsi':(.6,.3,.28,.001,.3,70),'tranh':(.85,.28,.34,.001,.8,90),'psal':(.6,-.25,.46,.05,.6,250),'strum':(.8,.35,.26,.001,.4,90),'recA':(.8,-.12,.36,.02,.12,300),'recAs':(.8,-.12,.36,.002,.08,300),'recT':(.85,-.05,.38,.025,.14,220),'recS':(.6,.05,.4,.02,.12,400),
'mar':(.9,.22,.34,.001,.4,60),'glk':(.5,-.3,.44,.001,1.2,500),'vib':(.7,.2,.44,.002,1.2,90),'vibb':(.7,.2,.55,.15,1.6,90),'chime':(.6,-.2,.48,.002,1.2,200),'bell':(.6,.45,.5,.001,2.2,120),'bala':(.8,.3,.3,.001,.3,80),'harm':(.65,.12,.36,.03,.14,150),'kal':(.85,-.25,.36,.001,.6,90),
'bd':(1.,.05,.34,0,0,28),'gc':(1.1,.05,.36,0,0,28),'gcroll':(.9,.05,.36,0,0,28),'fd':(.95,.12,.32,0,0,45),'fdm':(1.,.12,.3,0,0,60),'fds':(.8,-.1,.32,0,0,60),'dk1':(.95,.05,.3,0,0,45),'dk2':(.8,.1,.3,0,0,90),'dk3':(.7,-.02,.3,0,0,120),'tamb':(.75,-.25,.34,0,0,400),'tambs':(.7,-.25,.34,0,0,500),'shk':(1.,.4,.26,0,0,500),'slb':(.6,-.35,.36,0,0,700),'cycr':(.5,.25,.42,0,0,150),'cy':(.5,.25,.42,0,0,150),'tri':(.5,-.4,.44,0,0,900),'gong':(.8,.35,.44,0,0,30),'clash':(.8,.2,.44,0,0,120),'logh':(.8,-.2,.34,0,0,90),'logl':(.8,.15,.34,0,0,60),'tomh':(.9,-.15,.34,0,0,45),'toml':(1.,.2,.34,0,0,35),'rope':(.55,.0,.36,0,0,110),'clap':(.6,.1,.36,0,0,300),'mark':(.7,-.35,.46,0,0,700),'wb':(.9,.3,.34,0,0,250),'belltree':(.45,.1,.46,0,0,700)}
SOST=set('vln vlntr vla vc vctr cb svln fl ob cl bn hn tp tb tu psal recA recT recS harm vibb'.split())
_W={};LP={'harm':3600,'psal':6500,'recS':9000}
def wav(f):
  if f not in _W:
    y,sr=sf.read(f,always_2d=True,dtype='float32');y=y if y.shape[1]>1 else np.repeat(y,2,1);_W[f]=(y[:,:2],sr)
    if len(_W)>420:_W.pop(next(iter(_W)))
  return _W[f]
PIDX={}
def perc(k,v):
  if k not in PIDX:
    d,L=PERC[k];fs=sorted(glob.glob(d+'/**/*.wav',recursive=True));T={}
    for n,rx in L.items():
      c=[f for f in fs if re.search(rx,os.path.basename(f))]
      if not c:raise SystemExit('percusión sin archivos '+k+' '+rx)
      T[n]=c
    PIDX[k]=T
  T=PIDX[k];n=max(1,min(max(T),1+int(v*max(T)*.999)));return T[n]
def interp(y,pos):
  i=pos.astype(np.int64);f=(pos-i).astype(np.float32)[:,None];i=np.clip(i,1,len(y)-3);a,b,c,d=y[i-1],y[i],y[i+1],y[i+2];return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))
RNG=np.random.default_rng(7);RR={}
def nota(ins,m,dur,v,cres=0,det=0):
  L=IDX[ins];ly=sorted(set(s['v'] for s in L));lv=ly[min(len(ly)-1,int(v*len(ly)*.999))]
  c=[s for s in L if s['v']==lv] or L;bm=min(abs(s['m']-m)+(.2 if s['m']<m else 0) for s in c)
  if bm>4:c=L;bm=min(abs(s['m']-m)+(.2 if s['m']<m else 0) for s in c)
  c=[s for s in c if abs(abs(s['m']-m)+(.2 if s['m']<m else 0)-bm)<1e-6];r=RR.get((ins,m),0);RR[(ins,m)]=r+1;s=c[r%len(c)]
  y,sr=wav(s['f']);g,pan,rv,at,rel,_=MIX[ins];rt=2**((m-s['m']-(s['cent']+det)/100)/12)*sr/SR;sus=ins in SOST;a5=s['a50']/1000/ (rt*SR/sr)
  # el ataque lento de la grabación se recorta en notas cortas y se adelanta en las largas: la nota suena en su sitio
  if sus:
    corta=dur<1.3;sk=a5*(.85 if corta else .5);ade=min(.09,(a5-sk)*.8+(.02 if corta else .03));at=max(at,.035 if corta else .07)
  else:sk=0;ade=min(.045,a5*.7)
  s=dict(s,st=s['st']+int(sk*rt*SR));n=int((dur+ade+rel)*SR);mx=int((len(y)-s['st']-4)/rt)
  if sus and n>mx:  # notas más largas que la grabación: se enlaza con otra copia de la parte estable
    pos=s['st']+np.arange(n)*rt;a,b=int(s['st']+.35*(len(y)-s['st'])),int(s['st']+.8*(len(y)-s['st']));o=interp(y,np.minimum(pos,len(y)-4));xf=int(.35*SR);p=int((b-s['st'])/rt)
    while p<n:
      k=n-p+xf;q=interp(y,np.minimum(a+np.arange(k)*rt,len(y)-4));e=np.linspace(0,1,xf)[:,None];o[p-xf:p]=o[p-xf:p]*np.sqrt(1-e)+q[:xf]*np.sqrt(e);o[p:p+k-xf]=q[xf:xf+n-p];p+=int((b-a)/rt)-xf
  else:n=min(n,mx);o=interp(y,s['st']+np.arange(n)*rt)
  amp=.05/max(1e-5,s['rms'])*(.18+.82*v**1.35)*g;e=np.ones(n,np.float32);na=max(1,int(at*SR));e[:na]=np.sin(np.linspace(0,np.pi/2,na)) if na<n else 1
  nr=min(n-1,max(1,int(rel*SR)));e[n-nr:]*=np.cos(np.linspace(0,np.pi/2,nr))**1.5
  if cres:e*=np.interp(np.arange(n)/SR,[0,dur],[1-cres*.6,1+cres*.35] if cres>0 else [1,1+cres*.6]).astype(np.float32)
  return o*e[:,None]*amp,ade
def golpe(k,v):
  c=perc(k,v);r=RR.get(k,0);RR[k]=r+1;f=c[(r+int(RNG.integers(2)))%len(c)];y,sr=wav(f);m=abs(y).max();st=max(0,int(np.argmax(abs(y).max(1)>m*(.02 if k in('cycr','gcroll','mark','belltree') else .06)))-int(.003*sr));y=y[st:];n=int((len(y)-4)*SR/sr);n=min(n,int(7*SR));o=interp(y,np.arange(n)*sr/SR);o=o.copy();q=int(.08*SR);o[-q:]*=np.linspace(1,0,q)[:,None]
  return o*(.42/max(1e-4,m))*(.12+.88*v**1.4)*MIX[k][0]
def sala(seg=2.6,seed=3):
  r=np.random.default_rng(seed);n=int(seg*SR);t=np.arange(n)/SR;ir=np.zeros((n,2),np.float32)
  for ch in range(2):
    w=r.standard_normal(n);o=0
    for lo,hi,rt,g in [(40,250,2.3,.9),(250,1000,2.1,1.),(1000,3500,1.65,.8),(3500,8000,1.,.45),(8000,15000,.55,.2)]:
      o=o+sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),w)*10**(-3*t/rt)*g
    o*=np.clip((t-.012)/.03,0,1);ir[:,ch]=o
    for d,g in [(.011,.5),(.017,.42),(.023,.38),(.031,.3),(.043,.24),(.059,.18)]:
      k=int((d+(.0013 if ch else 0)*(1+d*20))*SR);ir[k,ch]+=g*abs(ir).max()*2.2*(1 if r.random()>.3 else -1)
  ir/=np.sqrt((ir**2).sum(0).mean());return ir
IR=sala()
N={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def mi(s):
  m=re.fullmatch(r'([A-G])([#b]?)(-?\d)',s);return N[m[1]]+{'#':1,'b':-1,'':0}[m[2]]+12*(int(m[3])+1)
Q={'':(0,4,7),'m':(0,3,7),'7':(0,4,7,10),'m7':(0,3,7,10),'maj7':(0,4,7,11),'sus4':(0,5,7),'sus2':(0,2,7),'add9':(0,4,7,14),'madd9':(0,3,7,14),'dim':(0,3,6),'6':(0,4,7,9),'m6':(0,3,7,9),'5':(0,7),'9':(0,4,7,10,14),'maj9':(0,4,7,11,14),'m9':(0,3,7,10,14)}
def ac(c):
  m=re.fullmatch(r'([A-G][#b]?)([a-z0-9]*)(?:/([A-G][#b]?))?',c);r=mi(m[1]+'0')%12;b=mi(m[3]+'0')%12 if m[3] else r;return b,[(r+x)%12 for x in Q[m[2]]],r
def biq(t,f,g,q=.7):
  A=10**(g/40);w=2*np.pi*f/SR;a=np.sin(w)/(2*q);c=np.cos(w);r=2*np.sqrt(A)*a
  if t=='pk':b=[1+a*A,-2*c,1-a*A];d=[1+a/A,-2*c,1-a/A]
  else:b=[A*((A+1)+(A-1)*c+r),-2*A*((A-1)+(A+1)*c),A*((A+1)+(A-1)*c-r)];d=[(A+1)-(A-1)*c+r,2*((A-1)-(A+1)*c),(A+1)-(A-1)*c-r]
  return np.array([[*(np.array(b)/d[0]),*(np.array(d)/d[0])]])
def ecual(y):
  for S in (butter(2,38,'high',fs=SR,output='sos'),biq('pk',470,-2.,.8),biq('hs',4200,3.5)):y=sosfilt(S,y,axis=0)
  return y
def limita(y,th):
  from scipy.ndimage import maximum_filter1d,uniform_filter1d
  p=abs(y).max(1);w=int(.006*SR);g=np.minimum(1,th/np.maximum(1e-9,maximum_filter1d(p,2*w+1)));g=uniform_filter1d(np.minimum(g,uniform_filter1d(g,int(.05*SR))),w);return y*g[:,None]
class Pieza:
  def __init__(s,nombre,bpm,comp,compases,sem=1):s.nombre=nombre;s.bpm=bpm;s.comp=comp;s.N=compases;s.ev=[];s.rng=np.random.default_rng(sem);s.st='A';s.vol=1.;s.temas=[];s.ld=2.
  def t(s,b):return b*60/s.bpm
  @property
  def largo(s):return s.t(s.N*s.comp)
  def n(s,ins,beat,dur,m,v=.6,cres=0,hum=1,st=None,g=1.,ld=False):
    if isinstance(m,str):m=mi(m)
    s.ev.append((st or s.st,ins,beat,dur,m,v,cres,hum,g,ld))
  def d(s,k,beat,v=.6,st=None,g=1.):s.ev.append((st or s.st,k,beat,0,None,v,0,1,g,False))
  def mel(s,ins,bar,txt,v=.6,leg=.05,tr=0,st=None,g=1.,cres=0,arco=True,ld=None):
    """'D5 1 E5 .5 r 1 | ...' ; ~ delante = acento"""
    if ld is None:ld=any(txt.strip() in x for x in s.temas)
    b=bar*s.comp;T=txt.replace('|',' ').split();i=0;seq=[]
    while i<len(T):seq.append((T[i],eval(T[i+1])));i+=2
    tot=sum(x[1] for x in seq);p=0
    for k,(x,d) in enumerate(seq):
      if x!='r':
        a=1.12 if x[0]=='~' else 1.;x=x.lstrip('~');f=1+(.12*math.sin(math.pi*min(1,p/max(1e-6,tot))) if arco else 0);m=mi(x)+tr;s.n(ins,b+p,d+(leg*s.bpm/60 if ins in SOST else 0),m,min(1,v*a*f),cres if d>=2 else 0,1,st,g*1.5,ld)
      p+=d
    return b+p
  def pad(s,inss,acs,bar=0,v=.35,rangos=None,cada=None,st=None,g=1.,cres=0):
    """acs: lista (acorde, pulsos). Conducción de voces: cada instrumento va a la nota del acorde más cercana."""
    b=bar*s.comp;prev={}
    for c,d in acs:
      if c!='-':
        bajo,ns,r=ac(c);us=set()
        for j,ins in enumerate(inss):
          lo,hi=(rangos or {}).get(j,{'vln':(62,81),'vla':(55,69),'vc':(43,60),'cb':(31,43),'hn':(48,65),'tb':(43,58),'cl':(55,72),'bn':(43,58),'fl':(72,86),'tu':(29,41),'vlntr':(62,81),'vctr':(40,57),'vibb':(60,84),'psal':(72,88),'ob':(62,79),'svln':(67,86)}.get(ins,(55,76)))
          if ins in('cb','tu') or (rangos and rangos.get(j) and len(rangos[j])>2):cand=[m for m in range(lo,hi+1) if m%12==bajo];q=prev.get(j,(lo+hi)/2)
          else:
            cand=[m for m in range(lo,hi+1) if m%12 in (ns if m>=57 else ns[:3])];q=prev.get(j,(lo+hi)/2);l2=[m for m in cand if m%12 not in us] or cand;cand=l2
          m=min(cand,key=lambda m:(abs(m-q)+(3 if m%12==(r+7)%12 and len(ns)>3 and len(us)<3 else 0)));prev[j]=m;us.add(m%12);s.n(ins,b,d+(.08*s.bpm/60),m,v,cres,1,st,g*.52)
      b+=d
  def pat(s,k,bar,comps,txt,paso,v=.6,st=None,g=1.):
    """golpes: x fuerte, o medio, . suave, - silencio"""
    n=len(txt)
    for i in range(int(round(comps*s.comp/paso))):
      c=txt[i%n]
      if c!='-':s.d(k,bar*s.comp+i*paso,v*{'x':1,'o':.68,'.':.42}[c],st,g)
  def toca(s,stems=('A','B'),cola=3.2,solos=False):
    n=int((s.largo+cola+4)*SR);out={};lv={}
    for st in stems:
      bus={}
      for (e,ins,b,d,m,v,cr,hum,g,ld) in s.ev:
        if e!=st:continue
        j=.0065 if m is not None else .004;t=max(0,s.t(b)+hum*float(np.clip(s.rng.normal(0,j),-.016,.016)));v=float(np.clip(v*(1+s.rng.normal(0,.05)),.03,1))
        o,ad=nota(ins,m,s.t(d),v,cr,float(s.rng.normal(0,2.5))) if m is not None else (golpe(ins,v),0.)
        B=bus.setdefault((ins,ld),np.zeros((n,2),np.float32));i=int((t-ad)*SR)
        if i<0:o=o[-i:];i=0
        k=min(len(o),n-i)
        if k>0:B[i:i+k]+=o[:k]*g
      D=[np.zeros((n,2),np.float32) for _ in range(2)];W=[np.zeros((n,2),np.float32) for _ in range(2)]
      for (ins,ld),B in bus.items():
        _,pan,rv,_,_,hp=MIX[ins];B=sosfilt(butter(2,hp,'high',fs=SR,output='sos'),B,axis=0).astype(np.float32)
        if ins in LP:B=sosfilt(butter(2,LP[ins],'low',fs=SR,output='sos'),B,axis=0).astype(np.float32)
        mid=B.mean(1);sd=(B[:,0]-B[:,1])*.5;a=(pan+1)*np.pi/4;L=mid*np.cos(a)*1.414+sd*.5;R=mid*np.sin(a)*1.414-sd*.5;S=np.stack([L,R],1);lv[st+':'+ins+('*' if ld else '')]=round(float(20*np.log10(np.sqrt(np.mean(S[:int(s.largo*SR)]**2))+1e-9)),1);D[ld]+=S*(1-rv*.35);W[ld]+=S*rv
      if any(k[1] for k in bus):  # fader automático: la melodía siempre por delante
        q=int(s.t(s.comp*(2 if s.comp>4 or s.comp==3 else 1))*SR);kw=lambda y:sosfilt(butter(2,[120,6500],'band',fs=SR,output='sos'),y,axis=0)**2;eL=kw(D[1]).sum(1);eR=kw(D[0]).sum(1);x=[];g_=[]
        for i in range(0,n-q,q):
          a=eL[i:i+q].mean();r=eR[i:i+q].mean();x.append(i+q/2);g_.append(None if a<1e-9 or a<r*.005 else float(np.clip(s.ld+1-10*np.log10(a/(r+1e-9)),-8,17)))
        u=[z for z in g_ if z is not None];z0=u[0];h=[]
        for z in g_:z0=z if z is not None else z0;h.append(z0)
        h=np.convolve(np.pad(h,2,'edge'),[.1,.2,.4,.2,.1],'valid');ge=(10**(np.interp(np.arange(n),x,h)/20)).astype(np.float32)[:,None];lv[st+':fader']=[round(float(min(h)),1),round(float(max(h)),1)];D[1]*=ge;W[1]*=ge
      dry=D[0]+D[1];wet=W[0]+W[1]
      w=np.stack([fftconvolve(wet[:,c],IR[:,c])[:n] for c in range(2)],1);wm=w.mean(1,keepdims=True);w=wm*1.12+(w-wm)*.8;o=ecual(dry+w*.95);out[st]=o[:int((s.largo+cola)*SR)].astype(np.float32);q=int(min(1.0,cola*.45)*SR);out[st][-q:]*=np.linspace(1,0,q)[:,None]**1.5
    return out,lv
def lufs(y):
  # ITU-R BS.1770 (integrado con puerta)
  from scipy.signal import lfilter
  b1,a1=[1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,.73248077421585];b2,a2=[1,-2,1],[1,-1.99004745483398,.99007225036621];z=lfilter(b2,a2,lfilter(b1,a1,y,axis=0),axis=0);w=int(.4*SR);h=int(.1*SR);c=np.cumsum(np.vstack([[0,0],z**2]),0);P=np.array([(c[i+w]-c[i]).sum()/w for i in range(0,len(z)-w,h)])
  if len(P)==0:return -99
  L=-.691+10*np.log10(P+1e-12);G=P[L>-70]
  if len(G)==0:return -99
  r=-.691+10*np.log10(G.mean())-10;return float(-.691+10*np.log10(P[L>r].mean()))
