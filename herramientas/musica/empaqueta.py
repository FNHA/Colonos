# Codifica la música y los toques, los deja en a/ con nombre por contenido y escribe mus.json
import subprocess,hashlib,json,os,sys,glob
FR=dict(isla=4,mercado=8,caminos=4,noche=3,tormenta=6,final=5,mar=8,navidad=4,estrellas=7,fuego=5)
R=sys.argv[1];A=R+'/a/';M={'t':{},'q':{}}
def pon(d,ext):
  n=hashlib.sha1(d).hexdigest()[:12]+ext;open(A+n,'wb').write(d);return 'a/'+n
def mp3(w,*o):return subprocess.run(['ffmpeg','-v','error','-i',w,'-ar','44100',*o,'-map_metadata','-1','-f','mp3','-'],capture_output=True,check=True).stdout
for f in sorted(glob.glob('out/*.json')):
  k=os.path.basename(f)[:-5];i=json.load(open(f));t={'l':i['l'],'f':FR.get(k,1),'a':pon(mp3(f'out/{k}_A.wav','-c:a','libmp3lame','-abr','1','-b:a','104k'),'.mp3')}
  if os.path.exists(f'out/{k}_B.wav'):t['b']=pon(mp3(f'out/{k}_B.wav','-ac','1','-c:a','libmp3lame','-abr','1','-b:a','56k'),'.mp3')
  M['t'][k]=t
b=b'';
for w in sorted(glob.glob('gol/*.wav')):
  d=mp3(w,'-c:a','libmp3lame','-abr','1','-b:a','96k');M['q'][os.path.basename(w)[:-4]]=[len(b),len(d)];b+=d
M['qf']=pon(b,'.mp3');json.dump(M,open(R+'/mus.json','w'),separators=(',',':'))
print(sum(os.path.getsize(R+'/'+x) for t in M['t'].values() for x in (t['a'],t.get('b')) if x)//1024,'KB de música,',len(b)//1024,'KB de toques');print(json.dumps(M)[:400])
