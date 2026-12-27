# Oído de papel: choques de semitono entre voces que suenan a la vez, y saltos imposibles de la melodía
from partituras import *
NN=['C','C#','D','Eb','E','F','F#','G','G#','A','Bb','B']
def nn(m):return NN[m%12]+str(m//12-1)
for k,f in PIEZAS.items():
  p=f();E=sorted([(b,b+d,m,ins,ld,e) for (e,ins,b,d,m,v,cr,h,g,ld) in p.ev if m is not None and d>=.45],key=lambda x:x[0]);bad={}
  for i,(a,b,m,ins,ld,e) in enumerate(E):
    for (a2,b2,m2,i2,l2,e2) in E[i+1:]:
      if a2>=b:break
      o=min(b,b2)-max(a,a2)
      if o>=.7*(1 if p.bpm<200 else 2) and abs(m-m2)%12 in(1,11) and abs(m-m2)<26:bad.setdefault((round(max(a,a2),2)),set()).add(f'{ins}{"*" if ld else ""}:{nn(m)}~{i2}{"*" if l2 else ""}:{nn(m2)}')
  print(k,len(bad),'choques',[(f'c{int(t//p.comp)+1}.{t%p.comp:g}',sorted(x)[:3]) for t,x in sorted(bad.items())][:14])
