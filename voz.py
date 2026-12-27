# Graba el guion con la voz diseñada (ref.flac) y se queda con la mejor de varias tomas: que se entienda, con z castellana y sonido limpio.
import torch,soundfile as sf,os,json,time,sys,re,difflib,unicodedata,numpy as np
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4);os.makedirs('out',exist_ok=True);I,NS=int(sys.argv[1]),int(sys.argv[2])
T='Escuchad, colonos. Más allá del mar hay una isla sin dueño: doce ciudades por alzar, cinco caminos que abrir… y una corona que solo alcanzará uno de vosotros. Que empiece la partida.'
G=json.load(open('guion.json'));K=sorted(G,key=lambda k:-len(G[k]))[I::NS]
if len(sys.argv)>3:
  only=set(sys.argv[3].split(','));K=[k for k in sorted(G) if k in only][I::NS]
import medir
m=Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-Base',device_map='cpu',dtype=torch.float32);p=m.create_voice_clone_prompt(ref_audio='ref.wav',ref_text=T)
def esp(t):
  t=''.join(c for c in unicodedata.normalize('NFD',t.lower().replace('ñ','~')) if unicodedata.category(c)!='Mn' or 0);return re.sub('[^a-z~]','',t)
def fono(t):
  t=esp(t)
  for a,b in (('ch','C'),('ll','y'),('qu','k'),('gue','ge'),('gui','gi'),('ge','xe'),('gi','xi'),('ce','Ze'),('ci','Zi'),('z','Z'),('c','k'),('j','x'),('v','b'),('w','u'),('h',''),('rr','r'),('y','i'),('ph','f')):t=t.replace(a,b)
  return re.sub(r'(.)\1',r'\1',t)
def fon2(f):
  for a,b in (('tʃ','C'),('dʒ','i'),('ʎ','i'),('ʝ','i'),('ɟ','i'),('j','i'),('θ','Z'),('ð','d'),('β','b'),('ɣ','g'),('ɡ','g'),('ɾ','r'),('ɲ','~'),('ʊ','u'),('w','u'),('ɔ','o'),('ə','e'),('ɪ','i'),('ŋ','n'),('ʃ','C'),('ʲ',''),('ː','')):f=f.replace(a,b)
  return re.sub(r'(.)\1',r'\1',f)
sim=lambda a,b:difflib.SequenceMatcher(None,a,b).ratio()
R={}
for k in K:
  x=G[k];nom=k[:2] in('n_','b_','c_');exp=len(re.findall('z|c(?=[eiéí])',x.lower()));best=None;t0=time.time()
  for s in range(9):
    torch.manual_seed(s*13+3);w,sr=m.generate_voice_clone(text=x,language='Spanish',voice_clone_prompt=p,max_new_tokens=400);y=np.asarray(w[0])
    if len(y)/sr<.3:continue
    e=np.convolve(y**2,np.ones(480)/480,'same')**.5;on=np.where(e>e.max()*.02)[0];y=y[max(0,on[0]-960):on[-1]+2400]
    if len(y)/sr<.3 or len(y)/sr>len(x)/4+3:continue
    sf.write('t.wav',y,sr)
    try:r=medir.medir('t.wav',x)
    except Exception as ex:print('fallo',k,ex);continue
    a=max(sim(fono(x),fono(r['oye'])),sim(fono(x),fon2(r['fon'])));r['sim']=round(a,2);z=min(1,r['theta']/exp) if exp else 1;rt=len(esp(x))/max(.2,len(y)/sr);bien=(r['wer']==0) or (nom and a>.8)
    q=r.get('mos',3)+.7*z-(0 if bien else 2.5*(1-a)+1)-(.6*abs(np.log2(max(50,r['f0'])/96)) if r['f0'] else .1)-(.6 if rt>16 or rt<2.5 else 0);r['nota']=round(q,2);r['sem']=s;r['n']=s+1;r['bien']=bool(bien);r['z']=z
    if best is None or q>best[0]:best=(q,r);sf.write(f'out/{k}.wav',y,sr)
    if s>=1 and best[1]['bien'] and best[1]['z']>=1 and best[1]['nota']>=(4.25 if not nom else 4.0):break
  if best:r=best[1];r.pop('pal',None);r['t']=x;R[k]=r;print(k,'|',x,'|',r['oye'],'| bien',r['bien'],'z',r['z'],'mos',r.get('mos'),'nota',r['nota'],'tomas',s+1,round(time.time()-t0),'s',flush=True)
  else:print('SIN TOMA',k,x,flush=True)
json.dump(R,open(f'out/_medidas_{I}.json','w'),ensure_ascii=False)
