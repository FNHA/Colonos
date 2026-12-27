import medir,json,subprocess
L=json.load(open('narl.json'))
for k in ['intro1','intro2','settle_1','city_0','dice_12','diceb_5','ev_gold','dragon_wake','tut_s2','army_4','test']:
  try:
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'viejas/{k}.mp3','x.wav'],check=True);r=medir.medir('x.wav',L[k]);r.pop('pal');print(k,json.dumps(r,ensure_ascii=False),flush=True)
  except Exception as e:print(k,e)
