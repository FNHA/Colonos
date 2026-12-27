# Toques cortos de orquesta para los momentos de la partida (todos en re, para que casen con cualquier tema)
from partituras import *
G={}
def T(nombre,dur,cola=2.2,lufs_=-19):
  def f(fn):
    p=Pieza(nombre,120,4,1,40+len(G));p.dur=dur;p.cola=cola;p.obj=lufs_;fn(p);G[nombre]=p;return fn
  return f
@T('siete',2.4,2.6,-18)
def _(p):
  p.d('gong',0,.6);p.pad(['vctr','vlntr'],[('Dm',4)],0,.7,{0:(38,50),1:(62,74)},cres=-1);p.n('vctr',0,4,'Eb3',.55,-1)
  for ins,m in (('tbst','D3'),('tbst','G#2'),('hnst','D4'),('cb','D2')):p.n(ins,0,1.2,m,.8)
  p.d('gc',0,.9);p.n('tbst',.75,.8,'Eb3',.7);p.n('hnst',.75,.8,'Eb4',.6);p.d('toml',.75,.7);p.n('tb',1.5,2.6,'D3',.6,-1);p.n('tb',1.5,2.6,'G#2',.55,-1)
@T('robo',1.1,1.2,-21)
def _(p):
  for i,m in enumerate(['A4','G#4','G4','F#4','D4']):p.n('vlnpz',i*.34,.4,m,.6-.03*i);p.n('vcpz',i*.34,.5,mi(m)-12,.55)
  p.d('wb',0,.5);p.d('wb',.68,.4);p.n('bnst',1.7,.7,'D3',.6)
@T('poblado',1.3,2.2,-20)
def _(p):
  for i,m in enumerate(['D4','A4','D5','F#5','A5','D6']):p.n('fharp',i*.2,2.4,m,.55+.04*i)
  p.n('glk',1.1,2,'D6',.45);p.pad(['vc','vla','vln'],[('D',3)],0,.45);p.d('fd',0,.6);p.d('fd',.5,.45)
@T('ciudad',2.6,3,-17)
def _(p):
  for t,d,n in ((0,.45,('A4','F#4','D4')),(.5,.45,('A4','F#4','D4')),(1,3.4,('D5','A4','F#4'))):
    for i,m in enumerate(n):p.n('tp' if d>1 else 'tpst',t,d,m,.72);p.n('hn' if d>1 else 'hnst',t,d,mi(m)-(12 if i else 0),.75)
  p.pad(['tu','tb','cb','vc','vla','vln'],[('D',4)],0,.7,{1:(45,57)});p.d('clash',1,.75);p.d('gc',1,.9);p.d('gc',0,.6)
  for t in (0,.5,1.,1.75,2.5):p.d('toml',t,.65)
  p.n('bell',1,4,'D5',.6);p.n('bell',2.5,4,'D5',.4)
  for i,m in enumerate(['D4','F#4','A4','D5','F#5','A5','D6','F#6']):p.n('harp',1+i*.12,3,m,.6)
@T('camino',1.8,2.4,-18)
def _(p):
  for i,m in enumerate(['D4','E4','F#4','G4','A4','B4','C#5','D5','E5','F#5']):p.n('vlnsp',i*.2,.24,m,.6+.02*i);p.n('vlasp',i*.2,.24,mi(m)-12 if mi(m)-12>=48 else m,.55)
  p.n('hn',0,1,'D4',.65);p.n('hn',1,1,'A4',.68);p.n('hn',2,2.4,'D5',.72);p.n('hn',2,2.4,'F#4',.6);p.pad(['tb','cb','vc','vla','vln'],[('G',2),('D',2.6)],0,.5);p.d('clash',2,.5);p.d('gc',2,.7);p.d('tri',2,.6)
@T('ejercito',2.2,2.4,-18)
def _(p):
  for i in range(8):p.d('rope',i*.125,.35+.05*i)
  for t,d,m in ((1,.3,'D5'),(1.33,.3,'D5'),(1.67,.3,'D5'),(2,2.2,'A5')):p.n('tpst' if d<1 else 'tp',t,d,m,.75);p.n('hnst' if d<1 else 'hn',t,d,mi(m)-12,.75);p.n('tbst' if d<1 else 'tb',t,d,mi(m)-24,.75)
  for t in (1,1.33,1.67,2,2.5,3):p.d('toml',t,.7);p.d('rope',t,.6)
  p.pad(['tu','vc','vla','vln'],[('-',2),('D',2.4)],0,.6);p.d('clash',2,.65);p.d('gc',2,.85)
@T('evento',1.9,2.8,-21)
def _(p):
  p.d('belltree',0,.5);p.n('chime',.25,3,'D5',.6);p.n('chime',.75,3,'A5',.6);p.n('chime',1.25,3,'E5',.5);p.pad(['vla','vlntr'],[('Dsus2',3.4)],0,.5,cres=-1);p.n('hn',.25,3,'A3',.5,-1)
@T('logro',1.3,2.2,-20)
def _(p):
  for i,m in enumerate(['A5','D6','F#6','A6']):p.n('glk',i*.22,1.6,m,.5+.05*i);p.n('harp',i*.22,2,mi(m)-12,.6)
  p.n('fl',.66,1.6,'A5',.5,-1);p.pad(['vla','vln'],[('D',2.2)],.0,.42);p.d('tri',.66,.5)
@T('dragon',3.4,3.2,-16)
def _(p):
  p.d('gong',0,.95);p.d('gcroll',0,.4);p.n('tu',0,6,'D2',.8,1);p.n('tb',.0,6,'D3',.75,1);p.n('tb',.5,5.5,'Eb3',.75,1);p.n('hn',1,5,'G#3',.75,1);p.n('hn',1.5,4.5,'A3',.75,1);p.pad(['vctr'],[('Dm',6)],0,.8,{0:(36,48)},cres=1);p.n('vlntr',2,4,'Eb5',.7,1);p.n('vlntr',2,4,'D5',.7,1);p.d('cycr',1.6,.9)
  for i,t in enumerate([0,1,2,3,4,4.5,5,5.25,5.5,5.75,6]):p.d('toml' if i%2 else 'gc',t,.55+.04*i)
  p.d('clash',6,.8);p.d('gc',6,1.)
@T('turno',.7,1.6,-24)
def _(p):p.n('fharp',0,2,'A4',.5);p.n('fharp',.3,2.2,'D5',.55);p.n('fharp',.3,2.2,'F#5',.4)
@T('trato',.7,1.4,-23)
def _(p):
  for t,L in ((0,('D4','A4')),(.4,('F#4','D5'))):
    for m in L:p.n('lute',t,1,m,.6);p.n('vlnpz',t,.6,m,.45)
  p.d('tri',.4,.45);p.d('tamb',.4,.35)
@T('tesoro',2.,2.6,-19)
def _(p):
  E=['D4','E4','F#4','A4','B4','D5','E5','F#5','A5','B5','D6','E6','F#6','A6']
  for i,m in enumerate(E):p.n('harp',i*.1,2.4,m,.45+.025*i)
  for i,m in enumerate(['D6','F#6','A6','D7']):p.n('glk',1.4+i*.14,2,m,.6)
  p.d('mark',.3,.6);p.pad(['hn','vla','vln'],[('-',1.2),('D',2.8)],0,.5);p.d('tri',1.4,.6)
@T('lider',1.5,2.2,-19)
def _(p):
  p.n('hn',0,.7,'A4',.7);p.n('hn',.67,2.4,'D5',.75);p.n('hn',.67,2.4,'F#4',.6);p.pad(['tb','cb','vc','vla','vln'],[('D',3)],0,.45);p.d('toml',0,.6);p.d('gc',.67,.75);p.d('cy',.67,.4)
@T('inicio',3.,3.2,-17)
def _(p):
  for i in range(12):p.d('toml' if i%3 else 'gc',i*.166,.3+.045*i)
  p.d('cycr',0,.6);p.n('hn',0,1,'D4',.7);p.n('hn',1,1,'A4',.75);p.n('hn',2,3.4,'D5',.8);p.n('tp',2,3.4,'A5',.6);p.n('tp',2,3.4,'F#5',.55);p.pad(['tu','tb','cb','vc','vla','vln'],[('Bb',1),('C',1),('D',4)],0,.6);p.d('clash',2,.75);p.d('gc',2,1.);p.n('bell',2,4,'D5',.55)
  for i,m in enumerate(['D4','A4','D5','F#5','A5','D6','F#6']):p.n('harp',2+i*.12,3,m,.6)
@T('dados',.9,.5,-22)
def _(p):
  r=np.random.default_rng(5);t=0
  for i in range(9):p.d('wb' if i%3 else 'logh',t,.75-.06*i);t+=.13+.05*r.random()+.012*i
@T('martillo',.75,.6,-21)
def _(p):
  for i in range(3):p.d('logl',i*.36,.8-.06*i);p.d('wb',i*.36,.55);p.d('fdm',i*.36,.6)
@T('via',.45,.5,-22)
def _(p):
  for i in range(2):p.d('fdm',i*.26,.75-.15*i);p.d('logl',i*.26,.55)
@T('caer',.3,.5,-21)
def _(p):p.d('fdm',0,.85);p.d('wb',0,.5);p.d('logh',.05,.45)
@T('moneda',.5,1.2,-24)
def _(p):p.d('tri',0,.8);p.n('glk',0,.8,'A6',.4);p.n('glk',.18,1.2,'D7',.45)
@T('trueno',2.6,2.,-20)
def _(p):p.d('gcroll',0,.45);p.d('gc',.5,.95);p.d('toml',.7,.8);p.d('gc',1.3,.7);p.d('toml',1.55,.6);p.d('gc',2.4,.45);p.d('toml',3.1,.35);p.d('gc',4.,.25)
if __name__=='__main__':
  import soundfile as sf,os
  os.makedirs('gol',exist_ok=True)
  for k,p in G.items():
    p.comp=p.dur*p.bpm/60;p.N=1;o,l=p.toca(('A',),cola=p.cola);y=o['A'];x=lufs(np.vstack([y,np.zeros((SR//2,2))])) if len(y)>SR*.5 else -20;y=limita(y*10**((p.obj-x)/20),.75);sf.write(f'gol/{k}.wav',y,SR,subtype='PCM_24');print(k,round(len(y)/SR,2),'s pico',round(20*np.log10(abs(y).max()),1),'lufs',round(x,1))
