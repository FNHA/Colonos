# Mide sin oído: ¿se entiende (Whisper)?, ¿suena natural (UTMOS, nota de 1 a 5)?, ¿pronuncia la z castellana?, tono y ritmo.
import sys,os,json,glob,re,unicodedata,numpy as np,torch,soundfile as sf,librosa
from faster_whisper import WhisperModel
W=WhisperModel('large-v3-turbo',device='cpu',compute_type='int8',cpu_threads=4)
from transformers import AutoFeatureExtractor,Wav2Vec2ForCTC
from huggingface_hub import hf_hub_download
PH='facebook/wav2vec2-lv-60-espeak-cv-ft';FE=AutoFeatureExtractor.from_pretrained(PH);PM=Wav2Vec2ForCTC.from_pretrained(PH).eval();VO={v:k for k,v in json.load(open(hf_hub_download(PH,'vocab.json'))).items()}
try:UT=torch.hub.load('tarepan/SpeechMOS:v1.2.0','utmos22_strong',trust_repo=True).eval()
except Exception as e:print('sin UTMOS',e);UT=None
def norm(t):
  t=''.join(c for c in unicodedata.normalize('NFD',t.lower()) if unicodedata.category(c)!='Mn');return re.sub(r'[^a-z0-9ñ ]',' ',t).split()
NUM={'2':'dos','3':'tres','4':'cuatro','5':'cinco','6':'seis','7':'siete','8':'ocho','9':'nueve','10':'diez','11':'once','12':'doce','15':'quince','20':'veinte'}
def wer(a,b):
  a=[NUM.get(x,x) for x in norm(a)];b=[NUM.get(x,x) for x in norm(b)];d=np.zeros((len(a)+1,len(b)+1));d[:,0]=range(len(a)+1);d[0,:]=range(len(b)+1)
  for i in range(1,len(a)+1):
    for j in range(1,len(b)+1):d[i,j]=min(d[i-1,j]+1,d[i,j-1]+1,d[i-1,j-1]+(a[i-1]!=b[j-1]))
  return float(d[-1,-1]/max(1,len(a)))
def medir(f,texto):
  y,sr=sf.read(f);y=y.mean(1) if y.ndim>1 else y;y=librosa.resample(y.astype('float32'),orig_sr=sr,target_sr=16000);r={}
  seg,_=W.transcribe(y,language='es',beam_size=5,word_timestamps=True,condition_on_previous_text=False);seg=list(seg);t=' '.join(s.text for s in seg);r['oye']=t.strip();r['wer']=round(wer(texto,t),3);r['lp']=round(float(np.mean([s.avg_logprob for s in seg])) if seg else -9,3)
  r['pal']=[[w.word.strip(),round(w.start,2),round(w.end,2)] for s in seg for w in (s.words or [])]
  with torch.no_grad():
    if UT is not None:r['mos']=round(float(UT(torch.from_numpy(y)[None],16000)[0]),2)
    ids=PM(FE(y,sampling_rate=16000,return_tensors='pt').input_values).logits[0].argmax(-1).tolist();ph=[VO[i] for k,i in enumerate(ids) if (k==0 or ids[k-1]!=i)];ph=[p for p in ph if not p.startswith('<')];r['fon']=''.join(ph);r['theta']=sum(p in('θ','ð̥') for p in ph)
  f0,v,_=librosa.pyin(y,fmin=55,fmax=400,sr=16000);f0=f0[~np.isnan(f0)];r['f0']=round(float(np.median(f0)),1) if len(f0) else 0;r['rango']=round(float(12*np.log2(np.percentile(f0,95)/np.percentile(f0,5))),1) if len(f0)>5 else 0
  r['dur']=round(len(y)/16000,2);r['ritmo']=round(len(re.sub(r'[^a-zñáéíóúü]','',texto.lower()))/max(.1,r['dur']),1);return r
