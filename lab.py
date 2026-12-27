import torch,soundfile as sf,os,json,time,sys
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4);os.makedirs('out',exist_ok=True)
T='Escuchad, colonos. Más allá del mar hay una isla sin dueño: doce ciudades por alzar, cinco caminos que abrir… y una corona que solo alcanzará uno de vosotros. Que empiece la partida.'
V={'grave':'Narrador español de España, hombre de unos 55 años, acento castellano de Madrid, voz grave, cálida y profunda, como un locutor de documentales épicos. Habla despacio, con misterio y autoridad, pausas naturales y dicción perfecta.',
'fuego':'Actor de doblaje español de España, hombre de 45 años, acento castellano peninsular, voz de barítono muy natural y cercana, con una pizca de ironía, como quien cuenta una historia a sus amigos junto al fuego.',
'viejo':'Anciano cuentacuentos castellano, de Valladolid, voz rasgada, sabia y aterciopelada, tono íntimo y pausado, lleno de vida, con respiraciones naturales.',
'mujer':'Narradora española de España de 40 años, acento castellano de Madrid, voz de contralto cálida y segura, narradora de audiolibros de fantasía, expresiva y natural.',
'trailer':"A middle-aged man from Madrid, Spain. Native Castilian Spanish accent with a clear 'th' sound for c and z. Deep resonant baritone, epic fantasy storyteller, warm and dramatic, natural breathing and pauses, realistic studio recording.",
'cronista':'Cronista medieval, hombre español de 50 años, acento castellano, voz teatral, potente y clara, entusiasta, que anuncia noticias en la plaza del pueblo con mucha emoción y humor.'}
only=sys.argv[1].split(',');m=Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign',device_map='cpu',dtype=torch.float32)
R={}
for k in only:
  for s in range(4):
    torch.manual_seed(1000+s);t=time.time();w,sr=m.generate_voice_design(text=T,language='Spanish',instruct=V[k]);f=f'out/{k}_{s}.wav';sf.write(f,w[0],sr);print(k,s,round(len(w[0])/sr,1),'s de audio en',round(time.time()-t),flush=True)
del m
import medir
for k in only:
  for s in range(4):R[f'{k}_{s}']=medir.medir(f'out/{k}_{s}.wav',T);print(k,s,json.dumps({a:b for a,b in R[f'{k}_{s}'].items() if a!='pal'},ensure_ascii=False),flush=True)
json.dump(R,open(f'out/medidas_{only[0]}.json','w'),ensure_ascii=False)
