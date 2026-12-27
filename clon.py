# Una voz diseñada (referencia) leyendo frases cortas y nombres: ¿conserva el acento y se entiende?
import torch,soundfile as sf,os,json,time,sys,subprocess
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4);os.makedirs('out',exist_ok=True)
T='Escuchad, colonos. Más allá del mar hay una isla sin dueño: doce ciudades por alzar, cinco caminos que abrir… y una corona que solo alcanzará uno de vosotros. Que empiece la partida.'
L=['¡Doce!','¡Cinco! Las tierras despiertan.','¡Siete! El ladrón despierta.','Fernando…','Begoña…','El jugador azul…','Funda un nuevo poblado.','Alza una ciudad. Sus murallas se verán desde el mar.','Está a un solo punto de la victoria.','Los dos sonríen. Uno de ellos se equivoca.','Una nave alienígena desciende sobre la isla, y trae regalos.','Lucía… tiene ya el camino más largo.']
ref=sys.argv[1];m=Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-Base',device_map='cpu',dtype=torch.float32);p=m.create_voice_clone_prompt(ref_audio=ref,ref_text=T)
b=os.path.basename(ref)[:-4];t=time.time()
for i,x in enumerate(L):
  for s in range(2):
    torch.manual_seed(s*7+1);w,sr=m.generate_voice_clone(text=x,language='Spanish',voice_clone_prompt=p);sf.write(f'out/c_{b}_{i}_{s}.wav',w[0],sr)
print('segundos',round(time.time()-t));del m
import medir
for i,x in enumerate(L):
  for s in range(2):
    r=medir.medir(f'out/c_{b}_{i}_{s}.wav',x);r.pop('pal');print('CLON',b,x,json.dumps(r,ensure_ascii=False),flush=True)
