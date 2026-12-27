import torch,soundfile as sf,os,json,time,sys
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4);os.makedirs('out',exist_ok=True)
T='Escuchad, colonos. Más allá del mar hay una isla sin dueño. Doce ciudades por alzar, cinco caminos que abrir, y una corona que solo alcanzará uno de vosotros. Que empiece la partida.'
Z=' Acento castellano del norte de España, de Valladolid, con distinción clara: la c y la z suenan con la lengua entre los dientes. Nunca acento latinoamericano.'
V={'fuegoA':'Actor de doblaje español de España, hombre de 50 años, acento castellano peninsular, voz de barítono grave y muy natural, con una pizca de ironía, como quien cuenta una leyenda a sus amigos junto al fuego.',
'fuegoB':'Actor de doblaje español de España, hombre de 45 años, acento castellano peninsular, voz de barítono muy natural y cercana, con una pizca de ironía, como quien cuenta una historia a sus amigos junto al fuego.',
'docu':'Locutor de documentales de la televisión española, hombre español de España de 55 años, acento castellano peninsular, voz grave, cálida y aterciopelada, natural, con autoridad y emoción contenida.'+Z,
'juglar':'Juglar y narrador español de España, hombre de 50 años, acento castellano peninsular, voz profunda y expresiva, llena de emoción y de humor, como en una serie de aventuras medievales doblada en Madrid.'+Z}
k=sys.argv[1];m=Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign',device_map='cpu',dtype=torch.float32);N=9;R={}
for s in range(N):
  torch.manual_seed(50+s);w,sr=m.generate_voice_design(text=T,language='Spanish',instruct=V[k]);sf.write(f'out/{k}_{s}.wav',w[0],sr);print(k,s,round(len(w[0])/sr,1),flush=True)
del m
import medir
for s in range(N):R[f'{k}_{s}']=medir.medir(f'out/{k}_{s}.wav',T);print(k,s,json.dumps({a:b for a,b in R[f'{k}_{s}'].items() if a!='pal'},ensure_ascii=False),flush=True)
json.dump(R,open(f'out/medidas_{k}.json','w'),ensure_ascii=False)
