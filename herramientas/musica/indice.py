import os,re,glob,json,numpy as np,soundfile as sf
S=os.environ.get('SONIDOS','/tmp/mus');V=S+'/VSCO-2-CE/';C=S+'/VCSL/'
Z=C+'Chordophones/Zithers/';CC=C+'Chordophones/Composite Chordophones/';E=C+'Aerophones/Edge-blown Aerophones/';I=C+'Idiophones/Struck Idiophones/'
INS={'vln':V+'Strings/Violin Section/susVib','vlnsp':V+'Strings/Violin Section/Spic','vlnpz':V+'Strings/Violin Section/Pizz','vlntr':V+'Strings/Violin Section/Trem','vla':V+'Strings/Viola Section/susvib','vlasp':V+'Strings/Viola Section/spic',
'vc':V+'Strings/Cello Section/susvib','vcsp':V+'Strings/Cello Section/spic','vcpz':V+'Strings/Cello Section/pizzT','vctr':V+'Strings/Cello Section/trem','cb':V+'Strings/Solo Contrabass/SusVib','cbpz':V+'Strings/Solo Contrabass/Pizz','svln':V+'Strings/Solo Violin/Arco Vib',
'fl':V+'Woodwinds/Flute/susvib','ob':V+'Woodwinds/Oboe/Vib','cl':V+'Woodwinds/Clarinet/susLong','bn':V+'Woodwinds/Bassoon/vib','bnst':V+'Woodwinds/Bassoon/stac','hn':V+'Brass/F Horn/sus','hnst':V+'Brass/F Horn/stac','tp':V+'Brass/Trumpet/sus','tpst':V+'Brass/Trumpet/stac','tb':V+'Brass/Tenor Trombone/sus','tbst':V+'Brass/Tenor Trombone/stac','tu':V+'Brass/Tuba/sus','harp':V+'Strings/Harp',
'fharp':CC+'Folk Harp','lute':Z+'Harpsichord, English/Sustains/Lute','hpsi':Z+'Harpsichord, Italian/Sustains/stop1','tranh':Z+'Dan Tranh/Normal','psal':Z+'Psaltery, Bowed and Plucked/LongBow','strum':CC+'Strumstick/Finger',
'recA':E+'Baroque Alto Recorder/SusVib','recAs':E+'Baroque Alto Recorder/Staccato','recT':E+'Baroque Tenor Recorder/SusVib','recS':E+'Baroque Soprano Recorder/Sustain','mar':I+'Marimba','glk':I+'Glockenspiel','vib':I+'Vibraphone/Soft Mallets','vibb':I+'Vibraphone/Bowed','chime':I+'Hand Chimes','bell':I+'Tubular Bells 1','bala':I+'Balafon/Soft Mallet','harm':C+'Aerophones/Free Aerophones/Harmonica-Hohner-Super64/Sustains/Vib','kal':C+'Idiophones/Plucked Idiophones/Kalimba, Kenya'}
PC={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def nota(b):
  m=re.findall(r'(?:^|_)([A-G])(#|b)?(-?\d)(?=_|\.|$)',b)
  if not m:return None
  a,s,o=m[-1] if False else m[0];return PC[a]+(1 if s=='#' else -1 if s=='b' else 0)+12*(int(o)+1)
def f0(y,sr):
  # autocorrelación normalizada en el tramo estable
  y=y-y.mean();n=len(y);e=np.convolve(y*y,np.ones(2048)/2048,'same')[::512];p=int(np.argmax(e))*512;a=min(p+int(.08*sr),max(0,n-int(.35*sr)));x=y[a:a+int(.3*sr)]
  if len(x)<4096:x=y[:int(.3*sr)]
  if len(x)<2048:return 0,0
  N=1<<int(np.ceil(np.log2(2*len(x))));S=np.fft.rfft(x*np.hanning(len(x)),N);w=np.hanning(len(x));W=np.fft.irfft(abs(np.fft.rfft(w,N))**2);r=np.fft.irfft(abs(S)**2)/np.maximum(W,1e-3*W[0]);r/=r[0]
  lo,hi=int(sr/4500),min(int(sr/28),len(x)*2//3);q=r[lo:hi];
  pk=[i for i in range(1,len(q)-1) if q[i]>q[i-1] and q[i]>=q[i+1]]
  if not pk:return 0,0
  mx=max(q[i] for i in pk);i=next(i for i in pk if q[i]>.9*mx);k=i+lo;a,b,c=r[k-1],r[k],r[k+1];d=.5*(a-c)/(a-2*b+c) if (a-2*b+c) else 0;return sr/(k+d),float(b)
def ataque(x,sr):
  # ms hasta que la nota llega a media voz: las cuerdas de la orquesta entran despacio y hay que contar con ello
  x=x[:int(1.2*sr)];w=int(.012*sr);e=np.sqrt(np.convolve(x**2,np.ones(w)/w,'same'));return round(float(np.argmax(e>.5*np.percentile(e,92))/sr*1000),1)
IDX={}
for k,d in INS.items():
  L=[]
  for f in sorted(glob.glob(d+'/**/*.wav',recursive=True)):
    b=os.path.basename(f);n=nota(b[:-4])
    if n is None:continue
    y,sr=sf.read(f,always_2d=True);m=y.mean(1);pk=float(abs(y).max());
    if pk<1e-4:continue
    th=pk*.03;st=int(np.argmax(abs(m)>th));st=max(0,st-int(.004*sr));fr,cf=f0(m[st:],sr);md=69+12*np.log2(fr/440) if fr>0 else None
    v=re.search(r'_vl?(\d)(?=_|\.)',b);w=2
    if v:w=int(v.group(1))
    elif re.search(r'_(ff|loud|f)(_|\.|$)',b[:-4]+'.'):w=3
    elif re.search(r'_(pp|p|soft)(_|\.)',b):w=1
    x=m[st:];r=float(np.sqrt(np.mean(x[:int(.6*sr)]**2)));L.append(dict(f=f,n=n,md=None if md is None else round(float(md),2),cf=round(cf,2),v=w,st=st,sr=sr,rms=r,pk=pk,a50=ataque(x,sr),len=len(x)/sr,ch=y.shape[1]))
  if not L:print('VACÍO',k,d);continue
  off=[s['md']-s['n'] for s in L if s['md'] is not None and s['cf']>.8];o=12*round(float(np.median(off))/12) if off else 0;res=[]
  for s in L:
    s['m']=s['n']+o;dv=(s['md']-s['m']) if s['md'] is not None else 99;s['cent']=round(100*dv) if abs(dv)<.6 and s['cf']>.7 else 0
    if s['md'] is not None and s['cf']>.9 and .6<=abs(dv) and abs(dv-round(dv/12)*12)>.6:res.append((os.path.basename(s['f']),s['m'],s['md']))
  IDX[k]=L;ms=sorted(set(s['m'] for s in L));print(f"{k:6} {len(L):3} oct{o:+d} rango {ms[0]}-{ms[-1]} capas {sorted(set(s['v'] for s in L))} desaf {np.median([abs(s['cent']) for s in L]):.0f}c dur {np.median([s['len'] for s in L]):.1f}s ch{L[0]['ch']} rms {np.median([s['rms'] for s in L]):.3f}",('RAROS '+str(res[:4])) if res else '',flush=True)
json.dump(IDX,open('idx.json','w'))
