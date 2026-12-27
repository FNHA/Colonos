# Limpia y empareja las tomas (carpeta de .flac) y las junta en un solo archivo. Uso: python3 empaqueta.py <carpeta> <raíz del juego>
import sys,os,glob,json,hashlib,subprocess,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt
E,R=sys.argv[1],sys.argv[2]
def biq(t,f,g,sr,q=.8):
  A=10**(g/40);w=2*np.pi*f/sr;a=np.sin(w)/(2*q);c=np.cos(w);r=2*np.sqrt(A)*a
  if t=='pk':b=[1+a*A,-2*c,1-a*A];d=[1+a/A,-2*c,1-a/A]
  else:b=[A*((A+1)+(A-1)*c+r),-2*A*((A-1)+(A+1)*c),A*((A+1)+(A-1)*c-r)];d=[(A+1)-(A-1)*c+r,2*((A-1)-(A+1)*c),(A+1)-(A-1)*c-r]
  return np.array([[*(np.array(b)/d[0]),*(np.array(d)/d[0])]])
def env(y,sr,ms):
  n=max(1,int(ms*sr/1000));return np.sqrt(np.convolve(y**2,np.ones(n)/n,'same')+1e-12)
def limpia(y,sr):
  y=sosfilt(butter(2,72,'high',fs=sr,output='sos'),y);y=sosfilt(biq('pk',260,-1.5,sr),y);y=sosfilt(biq('pk',3000,2,sr),y);y=sosfilt(biq('hs',7000,1.5,sr),y)
  e=env(y,sr,20);on=np.where(e>e.max()*10**(-38/20))[0];a=max(0,on[0]-int(.012*sr));b=min(len(y),on[-1]+int(.07*sr));y=y[a:b].copy()
  e=env(y,sr,12);act=e>e.max()*.12;ref=np.sqrt(np.mean(y[act]**2));g=np.minimum(1,(ref*1.25/np.maximum(e,1e-9))**.45);g=np.convolve(np.pad(g,(200,200),'edge'),np.ones(401)/401,'valid');y*=g  # compresión suave
  e=env(y,sr,12);act=e>e.max()*.12;y*=10**(-16.5/20)/np.sqrt(np.mean(y[act]**2));p=np.maximum.reduce([np.abs(np.roll(y,k)) for k in range(-24,25,4)]);g=np.minimum(1,.8/np.maximum(p,1e-9));g=np.convolve(np.pad(g,(60,60),'edge'),np.ones(121)/121,'valid');y=np.clip(y*g,-.86,.86)
  n=int(.006*sr);y[:n]*=np.linspace(0,1,n);n=int(.05*sr);y[-n:]*=np.linspace(1,0,n)**1.5;return y
b=b'';I={};T=0
for f in sorted(glob.glob(E+'/*.flac')):
  k=os.path.basename(f)[:-5];y,sr=sf.read(f);y=limpia(y if y.ndim==1 else y.mean(1),sr);T+=len(y)/sr;sf.write('/tmp/_v.wav',y,sr,subtype='PCM_16')
  d=subprocess.run(['ffmpeg','-v','error','-i','/tmp/_v.wav','-ar','24000','-ac','1','-c:a','libmp3lame','-b:a','40k','-map_metadata','-1','-write_xing','0','-f','mp3','-'],capture_output=True,check=True).stdout;I[k]=[len(b),len(d)];b+=d
n='a/'+hashlib.sha1(b).hexdigest()[:12]+'.mp3';old=json.load(open(R+'/nar.json')).get('f') if os.path.exists(R+'/nar.json') else None
if old and old!=n and os.path.exists(R+'/'+old):os.remove(R+'/'+old)
open(R+'/'+n,'wb').write(b);json.dump({'f':n,'i':I},open(R+'/nar.json','w'),separators=(',',':'));print(len(I),'tomas',round(T),'s',len(b)//1024,'KB')
