import sys,json,os,time,numpy as np,soundfile as sf
from partituras import *
os.makedirs('out',exist_ok=True)
OBJ={'A':-20.,'B':-21.}
for k in (sys.argv[1:] or PIEZAS):
  t0=time.time();p=PIEZAS[k]();solo=k=='victoria';o,l=p.toca(('A',) if solo else ('A','B'),cola=5 if solo else 3.2);r=dict(l=round(p.largo,5),n=len(p.ev),niv=l)
  G={s:10**((OBJ[s]-lufs(y))/20) for s,y in o.items()};S=sum(y*G[s] for s,y in o.items());pk=float(abs(S).max());r['pico']=round(20*np.log10(pk),1);r['picoA']=round(20*np.log10(float(abs(o['A']*G['A']).max())),1)
  for s,y in o.items():sf.write(f'out/{k}_{s}.wav',limita(y*G[s],10**(-4/20) if s=='A' else 10**(-5/20)),SR,subtype='PCM_24')
  json.dump(r,open(f'out/{k}.json','w'));print(k,f"{p.largo:.1f}s {len(p.ev)} notas pico {r['pico']} (A {r['picoA']}) en {time.time()-t0:.0f}s");print('  ',' '.join(f'{a}{b}' for a,b in sorted(l.items(),key=lambda x:(x[0][0],-x[1] if isinstance(x[1],float) else 0))),flush=True)
