import json,os,sys,subprocess
os.environ['COQUI_TOS_AGREED']='1'
from TTS.api import TTS
tts=TTS('tts_models/multilingual/multi-dataset/xtts_v2').to('cpu')
os.makedirs('out',exist_ok=True)
spk=list(tts.speakers or []);open('out/locutores.json','w').write(json.dumps(spk))
L=json.load(open('ci/lines.json'));mode=sys.argv[1]
if mode=='muestras':
  cands=['Damien Black','Viktor Menelaos','Craig Gutsy','Baldur Sanjin','Luis Moray','Torcull Diarmuid','Aaron Dreschner','Ferran Simen','Marcos Rudaski','Gilberto Mathias']
  txt='Bienvenidos a la isla, colonos. Aquí, cada camino que construyáis será leyenda, y solo uno de vosotros reinará.'
  for s in cands:
    if s not in spk:continue
    f='out/'+s.replace(' ','_')+'.wav';tts.tts_to_file(text=txt,speaker=s,language='es',file_path=f)
    subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-b:a','96k',f[:-4]+'.mp3']);os.remove(f);print('ok',s,flush=True)
else:
  spk_,_,only=mode.partition('|');only=[x for x in only.split(',') if x]
  if only and only[0]=='@video':L=json.load(open('ci/video_lines.json'));only=only[1:]
  for k,t in L.items():
    if only and k not in only:continue
    f=f'out/{k}.wav';tts.tts_to_file(text=t,speaker=spk_,language='es',file_path=f,temperature=0.55,repetition_penalty=8.0)
    subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-c:a','flac',f[:-4]+'.flac']);os.remove(f);print('ok',k,flush=True)
