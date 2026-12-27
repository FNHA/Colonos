from motor import *
def escalera(c,lo=43,n=9):
  b,ns,r=ac(c);m0=next(m for m in range(lo-6,lo+7) if m%12==b);L=[m0];m=m0+5
  while len(L)<n:
    if m%12 in (ns if m>=58 else ns[:3]):L.append(m)
    m+=1
  return L
def exp(cs,comp):
  """'D G/B Asus4,A' -> [(acorde,pulsos)] : coma parte el compás"""
  L=[]
  for x in cs.replace('|',' ').split():
    y=x.split(',');L+=[(q,comp/len(y)) for q in y]
  return L
def arp(p,ins,bar,acs,dib,paso,v=.45,lo=43,dur=None,st=None,g=1.,ac1=1.18):
  b=bar*p.comp
  for c,d in acs:
    E=escalera(c,lo);k=int(round(d/paso))
    for i in range(k):
      x=dib[i%len(dib)]
      if x is None:continue
      for y in (x if isinstance(x,(list,tuple)) else [x]):p.n(ins,b+i*paso,min(dur or paso*1.0,max(paso,d-i*paso+.12)),E[y],v*(ac1 if i==0 else 1)*(1-.06*(i%2)),0,1,st,g)
    b+=d
def bajo(p,ins,bar,acs,ritmo,v=.5,lo=31,hi=43,st=None,g=1.):
  """ritmo: [(pulso,dur,grado)] grado 0 fundamental/bajo, 1 quinta, 2 octava"""
  b=bar*p.comp
  for c,d in acs:
    bb,ns,r=ac(c);m=next(m for m in range(lo,hi+12) if m%12==bb);f=(r+7)%12;q=next(x for x in range(m-7,m+8) if x%12==f and abs(x-m)<=7 and x>=lo-3) if f in ns else m
    for t,l,gr in ritmo:
      if t<d-1e-6:p.n(ins,b+t,min(l,d-t),[m,q,m+12][gr],v*(1.1 if t==0 else .92),0,1,st,g)
    b+=d
def ostin(p,ins,bar,acs,dib,paso,v=.5,lo=43,st=None,g=1.,ac_=(0,)):
  """ostinato: grados 0 fund, 1 tercera, 2 quinta, 3 octava, 4 tercera alta, 5 quinta alta"""
  b=bar*p.comp
  for c,d in acs:
    bb,ns,r=ac(c);m=next(m for m in range(lo,lo+12) if m%12==bb);t3=next((m+x for x in (3,4,5,2,8,9) if (m+x)%12 in ns),m+12);t5=next((m+x for x in (7,8,9,5) if (m+x)%12 in ns and m+x!=t3),m+12);G=[m,t3,t5,m+12,t3+12,t5+12];k=int(round(d/paso))
    for i in range(k):
      x=dib[i%len(dib)]
      if x is None:continue
      p.n(ins,b+i*paso,paso*.9,G[x],v*(1.3 if (i%len(dib)) in ac_ else .88),0,1,st,g)
    b+=d
def cambio(txt,f):return [(mi(x) if x!='r' else None,float(d)) for x,d in zip(txt.replace('|',' ').split()[::2],txt.replace('|',' ').split()[1::2])]

ISLA_A='A4 1 D5 1 E5 1 F#5 1 | A5 2 F#5 1 E5 1 | D5 1.5 E5 .5 D5 1 B4 1 | A4 3 r 1 | A4 1 D5 1 E5 1 F#5 1 | A5 1.5 B5 .5 A5 1 F#5 1 | G5 1.5 F#5 .5 E5 1 D5 1 | E5 3.5 r .5'
ISLA_B='F#5 1.5 G5 .5 F#5 1 D5 1 | B4 1 D5 1 G5 2 | F#5 1.5 E5 .5 D5 1 A4 1 | B4 1.5 D5 .5 E5 2 | E5 1.5 D5 .5 C5 1 D5 1 | B4 1 D5 1 G5 1 B5 1 | A5 2 G5 1 E5 1 | D5 3.5 r .5'
ISLA_C='F#4 1.5 B4 .5 C#5 1 D5 1 | C#5 1.5 B4 .5 A4 2 | B4 1.5 D5 .5 G5 1 F#5 1 | F#5 3 E5 1 | E5 1 G5 1 F#5 1 E5 1 | D5 1.5 E5 .5 D5 1 B4 1 | B4 1 A4 1 G4 1 B4 1 | A4 2 E5 2'
AcA='D Bm7 G Asus4,A D F#m7 G,Em7 A';AcB='Bm G D/F# Em7 C G A D';AcC='Bm A/C# G D/F# Em7 Bm7 G Asus4,A'
def tension(p,bar,acs,paso=.5,dib=(0,0,2,0,3,0,2,0),v=.5,comp4=True,golpes=('x---o---','--.---o-'),lo=43,g=1.,metal=True,ultimo=True):
  """Pista B: lo que se suma cuando la partida se pone seria"""
  ostin(p,'vcsp',bar,acs,dib,paso,v,lo,'B',g);ostin(p,'vlasp',bar,acs,[None,2,None,2] if paso==.5 else [None,None,2,None],paso,v*.75,lo+12,'B',g)
  bajo(p,'cb',bar,acs,[(0,p.comp,0)],v*.8,31,43,'B',g)
  n=sum(d for _,d in acs)/p.comp
  if metal:p.pad(['tb','hn'],acs,bar,v*.62,{0:(41,57),1:(48,62)},None,'B',g*.8,.5)
  p.pat('gc',bar,n,golpes[0],paso,v*.95,'B',g*.55);p.pat('toml',bar,n,golpes[1],paso,v*.8,'B',g)
  if ultimo:
    e=(bar+n)*p.comp
    for i in range(4):p.d('tomh' if i<2 else 'toml',e-2*(4*paso/2)/2+i*paso/ (1 if paso==.5 else 1)*.5,v*(.5+.13*i),'B',g)
    p.d('cycr',e-p.t(1)**-1*2.0 if False else e-2.1*p.bpm/60,.5,'B',g*.8)

def isla():
  p=Pieza('isla',76,4,32,11);p.temas=[ISLA_A,ISLA_B,ISLA_C];A,B,Cc=exp(AcA,4),exp(AcB,4),exp(AcC,4);T=A+B+Cc+B
  arp(p,'fharp',0,A,[0,2,3,4,5,4,3,2],.5,.5,43,1.6);arp(p,'fharp',8,B,[0,2,4,5,6,5,4,3],.5,.52,43,1.6);arp(p,'harp',16,Cc,[0,1,2,3,4,None,3,2],.5,.44,40,2);arp(p,'fharp',24,B,[0,2,4,6,7,6,5,4],.5,.55,43,1.6)
  p.pad(['vc','vla','vln'],A[2:],2,.26);p.pad(['cb','vc','vla','vln'],B,8,.32);p.pad(['cb','vc','vla','cl'],Cc,16,.3);p.pad(['cb','vc','vla','vln'],B,24,.42)
  bajo(p,'cbpz',0,A,[(0,2,0),(2.5,1,1)],.45);bajo(p,'cbpz',8,B,[(0,2,0),(2.5,1,1)],.45);bajo(p,'cbpz',24,B,[(0,1.5,0),(1.5,.5,1),(2,1.5,2)],.5)
  p.mel('fl',0,ISLA_A,.52,.06);p.mel('ob',8,ISLA_B,.5,.06);p.mel('fl',12,ISLA_B.split('|')[4]+'|'+'|'.join(ISLA_B.split('|')[5:]),.42,.06,12 if False else 0)
  p.mel('hn',16,ISLA_C,.5,.08,-12 if False else 0);p.mel('vc',16,ISLA_C,.42,.08,-12)
  p.mel('vln',24,ISLA_B,.55,.07,0);p.mel('fl',24,ISLA_B,.45,.06,12);p.mel('hn',24,'D4 4 | D4 2 G4 2 | A4 4 | G4 2 B4 2 | G4 4 | G4 2 D4 2 | C#4 2 E4 2 | F#4 3.5 r .5',.36,.08)
  p.mel('cl',4,'F#4 2 A4 2 | C#5 2 A4 2 | B4 2 G4 2 | C#5 3.5 r .5',.3,.06)
  p.pat('fd',8,8,'x---.---o---.---',.25,.42);p.pat('fd',24,8,'x---.-o-x---.-.-',.25,.5);p.pat('tri',12,4,'.---------------',1,.4)
  for b in (15,23):p.d('cycr',(b+1)*4-2.6,.35)
  p.d('mark',0,.3);p.d('tri',16*4,.4);p.d('tri',24*4,.45)
  tension(p,0,T,.5,(0,0,2,0,3,0,2,0),.5);p.pat('fd',0,32,'--.-o-.---.-o-.o',.25,.45,'B')
  return p
def mercado():
  p=Pieza('mercado',318,6,64,12)
  a='D5 2 E5 1 F5 2 E5 1 | D5 1 E5 1 C5 1 A4 3 | C5 2 D5 1 E5 2 C5 1 | D5 3 A4 3 | D5 2 E5 1 F5 2 G5 1 | A5 1 G5 1 F5 1 E5 2 C5 1 | D5 2 C5 1 A4 1 B4 1 C5 1 | D5 5 r 1'
  b='A5 2 A5 1 G5 2 E5 1 | F5 1 G5 1 F5 1 E5 1 D5 1 C5 1 | D5 2 E5 1 F5 1 E5 1 D5 1 | C5 3 A4 3 | A5 2 A5 1 B5 2 G5 1 | A5 1 G5 1 E5 1 F5 2 E5 1 | D5 1 C5 1 A4 1 C5 1 B4 1 C5 1 | D5 5 r 1'
  c='F5 3 C5 3 | D5 3 A4 3 | Bb4 3 D5 3 | C5 6 | A4 3 C5 3 | F5 3 G5 3 | A5 3 G5 2 E5 1 | D5 6'
  p.temas=[a,b,c];A=exp('Dm Dm,Am C Dm Dm F,C G Dm',6);B=exp('Am F,C Dm Am Am,G C,F Dm,G Dm',6);Cc=exp('F Dm Bb C F Bb Am,C Dm',6);F=[(A,a),(A,a),(B,b),(B,b),(Cc,c),(Cc,c),(A,a),(B,b)]
  for k,(ch,t) in enumerate(F):
    o=k*8;soft=k in(4,5)
    if not soft:
      arp(p,'lute',o,ch,[[0,3],None,4,[2,3],None,4] if k%2==0 else [[0,3],4,5,[2,4],5,4],1,.5,45,1.3);bajo(p,'cbpz',o,ch,[(0,2,0),(3,2,1)] ,.5)
      p.pat('fd',o,8,'x-.o-.',1,.5);p.pat('fds',o,8,'--.--o',1,.36)
      if k>0:p.pat('tamb',o,8,'---x-.',1,.42);p.pat('shk',o,8,'x.ox.o',1,.3)
    else:
      arp(p,'fharp',o,ch,[0,2,3,4,3,2],1,.45,43,3);p.pad(['vc','vla','vln'],ch,o,.27);bajo(p,'cbpz',o,ch,[(0,5,0)],.4)
      if k==5:p.pat('fd',o,8,'o--.--',1,.35)
    if k==0:p.mel('recAs' if 0 else 'recA',o,t,.55,.0)
    if k==1:p.mel('recA',o,t,.55,0);p.mel('vlnpz',o,t,.45,0,-12)
    if k==2:p.mel('svln',o,t,.55,.02)
    if k==3:p.mel('svln',o,t,.55,.02);p.mel('recA',o,t,.45,0);p.mel('bnst',o,'D3 3 A3 3 | F3 3 C3 3 | D3 3 A3 3 | A2 3 E3 3 | A2 3 G3 3 | C3 3 F3 3 | D3 3 G2 3 | D3 3 A2 3',.5,0)
    if k==4:p.mel('cl',o,t,.5,.06)
    if k==5:p.mel('cl',o,t,.45,.06);p.mel('fl',o,'A5 3 F5 3 | F5 3 D5 3 | D5 3 F5 3 | E5 6 | C5 3 F5 3 | D5 3 Bb5 3 | C6 3 E5 3 | F5 6',.42,.06)
    if k==6:p.mel('lute',o,t,.6,0);p.mel('recA',o,t,.5,0);p.pad(['vc','vla'],ch,o,.25)
    if k==7:p.mel('svln',o,t,.6,.02);p.mel('recA',o,t,.5,0,0);p.mel('hpsi',o,t,.35,0,-12);p.pad(['vc','vla','vln'],ch,o,.3)
  T=[x for ch,_ in F for x in ch];tension(p,0,T,1,(0,0,2,3,0,2),.46,golpes=('x--o--','--.--o'),g=.95,ultimo=False)
  for k in (2,4,6,8):p.d('cycr',k*48-9,.35,'B')
  return p
def caminos():
  p=Pieza('caminos',94,4,32,13)
  a='D5 1 B4 .5 D5 .5 G5 1 D5 1 | E5 1 C5 .5 E5 .5 D5 2 | B4 1 D5 .5 B4 .5 A4 1 G4 1 | A4 1.5 B4 .5 A4 1.5 r .5 | D5 1 B4 .5 D5 .5 G5 1 A5 1 | B5 1 A5 .5 G5 .5 E5 2 | E5 1 D5 .5 C5 .5 B4 1 A4 1 | G4 3 r 1'
  b='G5 1.5 F#5 .5 E5 1 B4 1 | D5 1.5 E5 .5 F#5 2 | E5 1 G5 1 F#5 .5 E5 .5 D5 1 | B4 3 D5 1 | C5 1 E5 1 A5 1 G5 1 | G5 1.5 D5 .5 B4 1 D5 1 | C5 1 F5 1 A5 1 G5 .5 F5 .5 | F#5 1.5 E5 .5 D5 2'
  p.temas=[a,b];A=exp('G C,G G D G Em C,D G',4);B=exp('Em Bm C G/B Am G F D',4);F=[(A,a),(A,a),(B,b),(A,a)]
  for k,(ch,t) in enumerate(F):
    o=k*8
    if k!=2:
      bajo(p,'cbpz',o,ch,[(0,1,0),(2,1,1)],.55);arp(p,'strum',o,ch,[None,[3,4,5],None,[3,4]],1 if 0 else .5*2,.4,43,.8);arp(p,'vcpz',o,ch,[None,2,None,2],1,.4,43,.6);p.pat('fdm',o,8,'x-.-o-.-',.5,.42);p.pat('wb',o,8,'----.---------.-',.5,.3)
    else:
      p.pad(['cb','vc','vla','vln'],ch,o,.3);arp(p,'fharp',o,ch,[0,2,3,4,5,4,3,2],.5,.42,43,1.5);p.pat('fd',o,8,'o-------',.5,.35)
    if k==0:p.mel('cl',o,t,.55,.0);p.mel('bnst',o+4,'G3 1 D3 1 B2 1 D3 1 | E3 1 B2 1 G2 1 B2 1 | C3 1 E3 1 D3 1 F#3 1 | G3 1 D3 1 G2 1 r 1',.45,0)
    if k==1:p.mel('recA',o,t,.55,0);p.mel('bn',o,'B3 2 G3 2 | G3 2 B3 2 | D4 2 B3 2 | F#3 2 A3 2 | B3 2 D4 2 | G3 2 B3 2 | G3 2 F#3 2 | G3 3 r 1',.4,.04);p.pat('shk',o,8,'x.o.',.5,.3);p.mel('vlnpz',o,t,.38,0,0)
    if k==2:p.mel('ob',o,t,.52,.06);p.mel('hn',o+4,'A3 2 C4 2 | B3 2 D4 2 | C4 2 A3 2 | A3 4',.36,.07)
    if k==3:p.mel('fl',o,t,.55,.03,0);p.mel('vln',o,t,.4,.04,0);p.mel('cl',o,'B4 2 D5 2 | C5 2 B4 2 | G4 2 D4 2 | F#4 2 D4 2 | B4 2 D5 2 | G4 2 B4 2 | G4 2 F#4 2 | D4 3 r 1',.4,.05);p.pat('tamb',o,8,'--.---o-',.5,.4);p.pat('shk',o,8,'x.o.',.5,.3);p.pad(['vc','vla'],ch,o,.24)
  T=[x for ch,_ in F for x in ch];tension(p,0,T,.5,(0,None,2,0,None,0,3,2),.48);return p
def noche():
  p=Pieza('noche',60,4,24,14);p.ld=1.;A=exp('Bm9 Gmaj7 D/F# A Em9 Bm7 Gmaj7 F#m7',4);B=exp('Gmaj7 A F#m7 Bm7 Em9 Gmaj7 Asus4 A',4);Cc=exp('D A/C# Bm7 F#m7 G D/F# Em7 F#sus4,F#',4);T=A+B+Cc
  arp(p,'harp',0,A,[0,2,3,4,5,4,3,2],.5,.38,35,2.4);arp(p,'harp',8,B,[0,2,4,5,6,5,4,2],.5,.4,38,2.4);arp(p,'harp',16,Cc,[0,3,4,5,6,5,4,3],.5,.4,38,2.4)
  p.pad(['cb','vc','vla'],A[2:],2,.24);p.pad(['cb','vc','vla','vln'],B,8,.26);p.pad(['cb','vc','vla','vln'],Cc,16,.3)
  p.mel('vc',0,'r 2 F#4 1 B4 1 | A4 2 F#4 1 D4 1 | E4 1 F#4 3 | E4 3.5 r .5 | r 1 B3 1 E4 1 G4 1 | F#4 2 D4 2 | B3 1.5 D4 .5 F#4 2 | E4 1 C#4 2.5 r .5',.5,.1,ld=True)
  p.mel('fl',8,'D5 1.5 F#5 .5 B5 2 | A5 1 E5 1 C#5 2 | E5 1 F#5 1 A5 2 | F#5 3 E5 1 | G5 1.5 F#5 .5 E5 1 B4 1 | D5 2 F#5 2 | E5 2 D5 2 | C#5 3.5 r .5',.42,.07,ld=True)
  p.mel('svln',16,'F#5 2 A5 2 | E5 3 C#5 1 | D5 2 F#5 1 E5 1 | C#5 3.5 r .5 | B4 2 D5 2 | A4 3 D5 1 | G5 2 E5 1 D5 1 | C#5 2 A#4 2',.42,.1,ld=True);p.mel('vc',16,'D4 4 | A3 4 | F#4 2 D4 2 | A3 4 | G3 2 B3 2 | F#3 4 | E4 2 B3 2 | F#3 4',.36,.1)
  for b,t in ((3,'E6 2 C#6 2'),(7,'A5 2 E6 2'),(11,'F#6 4'),(15,'C#6 2 E6 2'),(19,'E6 2 C#6 2')):p.mel('vib',b,t,.28,0,-12)
  for b in (0,8,16):p.d('mark',b*4,.24)
  ostin(p,'vcpz',0,T,(0,None,None,2,None,None,3,None),.5,.42,42,'B');p.pad(['vctr','vlntr'],T,0,.26,None,None,'B',.8);p.pat('gc',0,24,'o------.',.5,.42,'B');bajo(p,'cb',0,T,[(0,4,0)],.36,31,43,'B');p.pad(['hn'],T,0,.26,None,None,'B',.8);p.pat('fdm',0,24,'---.--.-',.5,.35,'B');return p
def tormenta():
  p=Pieza('tormenta',126,4,48,15);I_=exp('Dm Dm Bb C Dm Dm Bb A',4);A=exp('Dm Bb Gm A Dm F Gm,Bb A',4);A2=exp('Bb C Dm Dm/C Bb Gm A Dm',4);Cc=exp('Bb F Gm Dm Eb Bb A A',4)
  T=I_+A+A2+Cc+A+A2
  tA='A4 1 D5 1 E5 1 F5 1 | D5 2 Bb4 1 F4 1 | G4 1.5 A4 .5 Bb4 1 D5 1 | A4 3 r 1 | A4 1 D5 1 E5 1 F5 1 | A5 2 F5 1 C5 1 | Bb4 1.5 D5 .5 F5 1 D5 1 | E5 3 r 1';tB='F5 1.5 G5 .5 F5 1 D5 1 | E5 1 G5 1 E5 2 | F5 1.5 E5 .5 D5 1 A4 1 | D5 3 r 1 | D5 1 F5 1 Bb5 2 | A5 1 G5 1 D5 2 | C#5 2 E5 2 | D5 3 r 1'
  p.temas=[tA+'|'+tB];ostin(p,'vcsp',0,T,(0,0,3,0,0,2,3,2),.5,.55,38);ostin(p,'vlasp',8,T[8:] if len(T)==48 else T[len(I_):],(3,2,1,2),.5,.45,50,ac_=(0,));bajo(p,'cb',0,T,[(0,4,0)],.5)
  ostin(p,'vlnsp',32,A+A2,(3,1,2,1,3,1,2,1),.25*2,.42,62)
  p.pat('gc',0,48,'x-----o-x---o---',.5/1,.6);p.pat('toml',0,48,'--o--o----o-o-oo',.5,.5);p.pat('tomh',8,40,'------o-------o.',.5,.45);p.pat('fd',0,48,'x-.xo-.-x-.xo.o.',.25*2,.42)
  p.mel('hn',8,tA+'|'+tB,.62,.04);p.mel('tb',8,tA+'|'+tB,.5,.04,-12)
  p.pad(['vctr','vlntr'],Cc,24,.4,None,None,None,1,.6);p.mel('ob',24,'D5 2 F5 2 | C5 2 A4 2 | Bb4 1 D5 1 G5 2 | F5 2 D5 2 | G5 2 Eb5 2 | D5 2 F5 2 | E5 2 C#5 2 | A4 3 r 1',.55,.06,ld=True)
  p.mel('tp',32,tA+'|'+tB,.5,.03);p.mel('hn',32,tA+'|'+tB,.55,.04);p.mel('vln',32,tA+'|'+tB,.55,.05,12);p.pad(['tu','tb'],A+A2,32,.45,{1:(41,55)});p.pad(['tb','hn'],I_,0,.32,{0:(41,55),1:(48,60)},None,None,1,.6)
  for b in (8,24,32,48):p.d('cycr',b*4-4.3,.5)
  for b in (8,32):p.d('clash',b*4,.55);p.d('gc',b*4,.9)
  for b in (15,31,47):
    for i in range(6):p.d('tomh' if i%2 else 'toml',b*4+2.5+i*.25,.4+.07*i)
  # B: metales a golpes y caja
  for k,(c,_) in enumerate(T):
    bb,ns,r=ac(c)
    for ins,lo in (('tbst',41),('hnst',50),('tpst',62)):
      m=next(m for m in range(lo,lo+12) if m%12 in ns and (m%12==r or ins!='tbst'))
      for t in ((0,1.5,3) if k%2==0 else (0,2.5)):p.n(ins,k*4+t,.45,m,.55,0,1,'B',.75)
  p.pat('rope',0,48,'x-.xo.x-x.xxo-oo',.25,.42,'B');p.pat('bd',0,48,'x-------o-----o-',.25,.6,'B',.6);p.pat('tamb',0,48,'--x-',.5,.4,'B');return p
def final():
  p=Pieza('final',100,4,40,16);I_=exp('Bm G D A',4);A=exp('Bm G D A Bm G D A',4);B=exp('G A Bm D/F# G Em Asus4 A',4);T=I_+I_+A+B+A+B
  t='B4 2 F#5 2 | E5 1 D5 1 B4 2 | A4 1 D5 1 E5 1 F#5 1 | E5 3 r 1 | F#5 2 B5 2 | A5 1 G5 1 D5 2 | F#5 1.5 E5 .5 D5 1 F#5 1 | E5 3 F#5 1 | G5 2 F#5 1 G5 1 | A5 2 E5 1 A5 1 | B5 2 A5 1 F#5 1 | A5 2 F#5 2 | G5 1.5 F#5 .5 E5 1 D5 1 | E5 2 G5 2 | E5 2 D5 2 | C#5 2 E5 1.5 r .5'
  p.temas=[t];ostin(p,'vlasp',0,T,(0,2,3,2,4,2,3,2),.5,.5,50);ostin(p,'vcsp',0,T,(0,0,2,0,0,3,2,0),.5,.52,43);bajo(p,'cb',0,T,[(0,4,0)],.45);ostin(p,'vlnsp',24,A+B,(3,4,5,4,3,4,5,4),.25*2,.4,62)
  p.pad(['hn','tb'],I_+I_,0,.3,{0:(50,64),1:(41,55)},None,None,1,.5);p.mel('hn',8,t,.6,.07);p.mel('vc',8,t,.5,.08,-12);p.pad(['vla','vln'],A+B,8,.32)
  p.mel('vln',24,t,.62,.07,0);p.mel('tp',24,t,.48,.05);p.mel('fl',24,t,.45,.05,12);p.mel('hn',24,'F#4 4 | G4 2 D4 2 | F#4 2 A4 2 | C#5 4 | D5 2 F#4 2 | G4 2 B4 2 | A4 2 D5 2 | C#5 4 | B4 2 D5 2 | C#5 2 E5 2 | D5 4 | D5 2 A4 2 | B4 2 G4 2 | G4 2 B4 2 | A4 4 | A4 2 C#5 1.5 r .5',.5,.07);p.pad(['tu','tb'],A+B,24,.42,{1:(41,55)})
  p.pat('gc',8,16,'x-------o---o---',.5/2*2,.55);p.pat('gc',24,16,'x---o-o-',.5,.6);p.pat('toml',8,32,'----o-----o-o-oo',.5,.45);p.pat('fd',0,40,'x-.-o-.-',.5,.42)
  for b in (8,24,40):p.d('cycr',b*4-3.6,.5)
  p.d('clash',96,.55);p.d('gc',96,.9);p.d('bell',0,.3) if 0 else p.n('bell',32,6,'F#4' if 0 else 'B4' if 0 else 'E5',.0001) if 0 else None
  for k in range(0,40,2):p.n('bell',k*4,3.6,mi('D5') if ac(T[k][0])[2] in(2,7,11) else mi('E5') if ac(T[k][0])[2] in (9,4) else mi('D5'),.3,0,1,'B',.6)
  p.pat('rope',0,40,'x..xx.x.x..xx.oo',.25,.42,'B');p.pat('bd',0,40,'x-----x-----x-x-',.25,.6,'B',.6);p.pat('tomh',0,40,'--o--o--',.5,.42,'B')
  for k,(c,_) in enumerate(T):
    bb,ns,r=ac(c)
    for ins,lo in (('tbst',41),('hnst',50)):p.n(ins,k*4,.6,next(m for m in range(lo,lo+12) if m%12==r),.55,0,1,'B',.8);p.n(ins,k*4+1.5,.4,next(m for m in range(lo,lo+12) if m%12==r),.45,0,1,'B',.8)
  return p
def mar():
  p=Pieza('mar',276,6,64,17)
  a='A4 2 C5 1 E5 2 E5 1 | D5 1 E5 1 D5 1 B4 3 | C5 2 B4 1 A4 1 C5 1 E5 1 | G5 3 E5 3 | F5 2 E5 1 D5 1 C5 1 D5 1 | E5 2 C5 1 G4 3 | A4 1 D5 1 C5 1 B4 1 C5 1 B4 1 | A4 5 r 1';b='G5 2 E5 1 C5 2 E5 1 | D5 2 G5 1 B4 3 | C5 2 E5 1 A5 2 G5 1 | E5 5 r 1 | A5 2 G5 1 F5 2 E5 1 | G5 2 E5 1 C5 3 | D5 1 F5 1 E5 1 D5 1 C5 1 B4 1 | A4 5 r 1'
  p.temas=[a,b];A=exp('Am G Am Em F C Dm,E Am',6);B=exp('C G Am Em F C Dm,E Am',6);F=[(A,a),(A,a),(B,b),(B,b),(A,a),(B,b),(A,a),(B,b)]
  for k,(ch,t) in enumerate(F):
    o=k*8;calma=k==4
    if not calma:bajo(p,'cbpz',o,ch,[(0,2,0),(3,2,1)],.55);arp(p,'strum',o,ch,[[2,3],None,[4,5],[2,3],None,[4,5]],1,.42,45,1);p.pat('fd',o,8,'x-.o-.',1,.55);p.pat('fdm',o,8,'--o---',1,.35)
    else:p.pad(['cb','vc','vla'],ch,o,.3);arp(p,'fharp',o,ch,[0,2,3,4,3,2],1,.45,43,3)
    if k in(1,3,5,6,7):p.pat('tamb',o,8,'---x--',1,.42)
    if k>=6:p.pat('clap',o,8,'---o--',1,.35)
    if k in(0,):p.mel('harm',o,t,.5,0)
    if k==1:p.mel('harm',o,t,.5,0);p.mel('svln',o,'C5 3 G5 3 | B4 3 G4 3 | A4 3 C5 3 | B4 3 G4 3 | A4 3 F4 3 | G4 3 E4 3 | F4 3 G#4 3 | A4 5 r 1',.42,.05)
    if k==2:p.mel('svln',o,t,.58,.02)
    if k==3:p.mel('svln',o,t,.55,.02);p.mel('harm',o,t,.45,0)
    if k==4:p.mel('ob',o,t,.5,.05)
    if k==5:p.mel('fl',o,t,.5,.03);p.mel('cl',o,t,.45,.03,-12);p.pad(['vc','vla'],ch,o,.26)
    if k==6:p.mel('harm',o,t,.5,0);p.mel('svln',o,t,.55,.02);p.mel('bn',o,'A2 3 E3 3 | G2 3 D3 3 | A2 3 E3 3 | E3 3 B2 3 | F3 3 C3 3 | C3 3 G2 3 | D3 3 E3 3 | A2 5 r 1',.45,0);p.pad(['vc','vla'],ch,o,.28)
    if k==7:p.mel('hn',o,t,.45,.04,-12);p.mel('svln',o,t,.6,.02);p.mel('fl',o,t,.45,.02,12);p.pad(['vc','vla','vln'],ch,o,.3)
  T=[x for ch,_ in F for x in ch];tension(p,0,T,1,(0,0,2,3,0,2),.48,golpes=('x--o--','--.--o'),ultimo=False);return p
def navidad():
  p=Pieza('navidad',138,3,64,18)
  a='D5 2 B4 1 | G5 2 D5 1 | E5 1 F#5 1 G5 1 | D5 3 | C5 2 E5 1 | A5 2 F#5 1 | G5 1 F#5 1 E5 1 | D5 3 | D5 2 B4 1 | G5 2 B5 1 | A5 1 G5 1 E5 1 | D5 3 | C5 1 E5 1 A5 1 | F#5 2 E5 1 | G5 3 | G5 2 r 1';b='B5 2 G5 1 | F#5 2 D5 1 | E5 1 G5 1 E5 1 | D5 3 | C5 1 D5 1 E5 1 | G5 2 D5 1 | E5 2 C#5 1 | D5 3 | B5 2 G5 1 | D5 2 F#5 1 | G5 1 E5 1 C5 1 | B4 3 | A4 1 C5 1 E5 1 | F#5 2 A5 1 | G5 3 | D5 1 E5 1 F#5 1'
  p.temas=[a,b];A=exp('G G/B C G Am D7 Em D G G/B C G/B Am D7 G G',3);B=exp('Em Bm C G Am G/B A7 D Em Bm C G Am D7 G D7',3);F=[(A,a),(B,b),(A,a),(B,b)]
  for k,(ch,t) in enumerate(F):
    o=k*16;bajo(p,'cbpz',o,ch,[(0,2.5,0)],.45);arp(p,'vlnpz' if k else 'harp',o,ch,[None,[2,3],[2,3]],1,.34,50,.6);p.pat('slb',o,16,'x.o' if k else 'o--',1,.4)
    if k==0:p.mel('glk',o,t,.42,0,12);p.mel('chime',o,t,.35,0,0);arp(p,'harp',o,ch,[0,None,None],1,.4,43,3)
    if k==1:p.mel('fl',o,t,.5,.04);p.mel('cl',o,'G4 3 | F#4 3 | G4 3 | B4 3 | A4 3 | B4 3 | G4 3 | F#4 3 | G4 3 | F#4 3 | E4 3 | D4 3 | E4 3 | C5 3 | B4 3 | A4 3',.36,.05);p.pad(['vc','vla'],ch,o,.25)
    if k==2:p.mel('vln',o,t,.5,.06);p.mel('ob',o,t,.36,.05);p.pad(['cb','vc','vla'],ch,o,.32);p.mel('glk',o+8,'G5 2 r 1 | B5 2 r 1 | r 3 | D6 2 r 1 | r 3 | C6 2 r 1 | B5 2 r 1 | r 3',.3,0,12);p.pat('tri',o,16,'o-----',1,.35)
    if k==3:p.mel('vln',o,t,.55,.06);p.mel('fl',o,t,.45,.04,12);p.mel('hn',o,'G4 3 | F#4 3 | E4 3 | G4 3 | C4 3 | D4 3 | C#4 3 | D4 3 | E4 3 | F#4 3 | E4 3 | D4 3 | E4 3 | F#4 3 | D4 3 | F#4 3',.38,.07);p.mel('glk',o,t,.3,0,12);p.pad(['cb','vc','vla'],ch,o,.36);p.pat('tri',o,16,'o-----',1,.38)
  p.d('mark',0,.3);p.d('mark',96,.3);T=[x for ch,_ in F for x in ch]
  tension(p,0,T,.5,(0,2,3,2,3,2),.44,golpes=('x---o-','----.-'),ultimo=False);p.pat('slb',0,64,'x.x.x.',.5,.35,'B');return p
def estrellas():
  p=Pieza('estrellas',66,4,28,19);p.ld=0.;T=exp('Dmaj7 E/D Dmaj7 E/D Bm9 A/C# Dmaj9 E Gmaj7 A/G F#m7 Bm9 Gmaj7 Em9 Asus4 A Dmaj7 E/D Bm9 E/B Gmaj7 D/F# Em9 Gm6 Dmaj9 Bm9 Gmaj7 Asus4',4)
  arp(p,'harp',0,T,[0,2,4,6,5,3,4,2],.5,.36,38,2.6);arp(p,'vib',4,T[4:],[None,5,None,None,4,None,6,None],.5,.26,50,2);p.pad(['cb','vc','vla'],T,0,.24);p.pad(['vln','psal'],T[8:],8,.2,{0:(74,88)});p.pad(['vibb'],T,0,.4,{0:(66,81)})
  p.mel('chime',2,'A5 3 F#5 1 | G#5 2 E5 2 | D5 1 F#5 1 A5 2 | E5 3 r 1 | F#5 2 E5 1 A5 1 | B5 3 r 1',.4,0,ld=True)
  p.mel('fl',8,'D5 2 F#5 2 | E5 3 C#5 1 | E5 2 A5 2 | F#5 3 r 1 | B5 2 A5 1 F#5 1 | G5 2 F#5 2 | E5 2 D5 2 | C#5 3 r 1',.42,.08,ld=True);p.mel('vc',16,'F#4 2 A4 2 | G#4 3 E4 1 | D4 2 F#4 2 | E4 3 r 1 | B3 2 D4 2 | A3 2 D4 2 | G4 2 F#4 2 | E4 3 r 1',.46,.1,ld=True);p.mel('chime',24,'A5 2 C#6 2 | B5 3 F#5 1 | B5 2 A5 2 | E5 3 r 1',.38,0,ld=True)
  for b in (0,8,16,24):p.d('mark',b*4+1,.26);p.d('belltree',b*4+14,.2)
  ostin(p,'vcpz',0,T,(0,None,2,None,3,None,2,None),.5,.4,42,'B');p.pad(['vctr'],T,0,.3,None,None,'B',.9);p.pat('gc',0,28,'o-----.-',.5,.45,'B');p.pad(['hn','tb'],T,0,.26,None,None,'B',.75);p.pat('logl',0,28,'---.--o-',.5,.4,'B');bajo(p,'cb',0,T,[(0,4,0)],.36,31,43,'B');return p
def fuego():
  p=Pieza('fuego',98,4,40,20)
  a='D5 1 Eb5 .5 F#5 .5 G5 1 F#5 1 | Eb5 1 F#5 .5 Eb5 .5 D5 2 | C5 .5 D5 .5 Eb5 1 D5 .5 C5 .5 Bb4 1 | A4 3 r 1 | D5 1 Eb5 .5 F#5 .5 G5 1 A5 1 | Bb5 1 A5 .5 G5 .5 F#5 2 | G5 .5 F#5 .5 Eb5 1 F#5 .5 Eb5 .5 C5 1 | D5 3 r 1';b='G5 2 A5 1 Bb5 1 | A5 1.5 G5 .5 F#5 2 | Eb5 1 F5 1 G5 2 | F#5 3 r 1 | Bb5 2 A5 1 G5 1 | G5 1.5 F5 .5 Eb5 2 | C5 1 D5 1 Eb5 1 C5 1 | D5 3 r 1'
  p.temas=[a,b];A=exp('D5 D5 Cm D5 D5 Gm Cm D5',4);B=exp('Gm D Cm D Gm Eb Cm D',4);F=[(A,a),(A,a),(B,b),(A,a),(B,b)]
  p.pat('dk1',0,40,'x-------x-------',.25,.6);p.pat('dk2',0,40,'--o---o-----o---',.25,.5);p.pat('dk3',0,40,'---.-.-.-.-.-.-.',.25,.3);p.pat('tamb',8,32,'--.---o-',.5,.4)
  for k,(ch,t) in enumerate(F):
    o=k*8;bajo(p,'cbpz',o,ch,[(0,1,0),(1.5,.5,0),(2,1,1),(3.5,.5,0)],.55)
    if k!=2:arp(p,'lute',o,ch,[0,None,2,3,None,2,3,None],.5,.45,38,.9)
    p.pad(['vc','vla'],ch,o,.26 if k<3 else .32)
    if k==0:p.mel('tranh',o,t,.55,0,0)
    if k==1:p.mel('tranh',o,t,.55,0,0);p.mel('recT',o,'r 4 | r 2 A4 1 Bb4 1 | A4 4 | r 1 D5 1 C5 1 A4 1 | r 4 | r 2 D5 2 | C5 2 A4 2 | A4 3 r 1',.42,.05)
    if k==2:p.mel('recT',o,t,.55,.05);arp(p,'fharp',o,ch,[0,2,3,4,5,4,3,2],.5,.42,43,1.4)
    if k==3:p.mel('tranh',o,t,.5,0);p.mel('ob',o,t,.5,.03);p.pat('shk',o,8,'x.o.',.25*2,.3)
    if k==4:p.mel('vln',o,t,.5,.06);p.mel('recT',o,t,.45,.05,0);p.mel('hn',o,'D4 4 | D4 2 F#4 2 | Eb4 4 | A3 4 | D4 2 G4 2 | Bb3 4 | C4 4 | D4 3 r 1',.4,.07);p.pat('shk',o,8,'x.o.',.25*2,.3)
  T=[x for ch,_ in F for x in ch];tension(p,0,T,.5,(0,0,3,0,0,2,3,0),.5,golpes=('x-----o-','--o--o--'));return p
def victoria():
  p=Pieza('victoria',104,4,17,21);p.temas=[ISLA_B];A=exp('D Bb,C D G D/F# Em7 C G,A D',4);A=exp('D Bb,C D G,A',4);B=exp(AcB,4);Z=exp('G,A D D D D',4);T=A+B+Z
  p.mel('tp',0,'D5 .5 D5 .25 D5 .25 A5 2 F#5 1 | F5 1.5 D5 .5 E5 1 G5 1 | F#5 1.5 A5 .5 D6 2 | B5 1 A5 1 C#6 1 E5 1',.62,.02,ld=True);p.mel('hn',0,'A4 .5 A4 .25 A4 .25 D5 2 A4 1 | D5 1.5 Bb4 .5 C5 1 E5 1 | D5 1.5 F#4 .5 A4 2 | G4 1 B4 1 E5 1 C#5 1',.6,.03)
  p.pad(['tu','tb','hn'],T,0,.5,{1:(43,57),2:(50,64)});p.pad(['cb','vc','vla','vln'],T,0,.5);p.mel('vln',4,ISLA_B,.66,.07,0);p.mel('fl',4,ISLA_B,.55,.05,12);p.mel('tp',4,ISLA_B,.45,.04);p.mel('hn',4,'D4 4 | D4 2 G4 2 | A4 4 | G4 2 B4 2 | G4 4 | G4 2 D4 2 | C#4 2 E4 2 | F#4 4',.45,.07)
  arp(p,'harp',4,B,[0,2,4,6,7,6,5,4],.5,.5,38,1.6);p.mel('tp',12,'D5 1 E5 1 A5 1 G5 1 | F#5 4 | D6 4',.55,.05,ld=True);p.mel('glk',13,'D6 .5 F#6 .5 A6 .5 D7 2.5',.45,0)
  p.pat('gc',0,14,'x---o-o-',.5,.6);p.pat('toml',0,14,'----o-oo',.5,.45);p.pat('rope',0,13,'x..xx.x.',.25,.4)
  for b in (0,2,4,8,12,13):p.d('clash',b*4,.5)
  for b in (4,8,13):p.d('cycr',b*4-3.6,.5)
  p.n('bell',52,8,'D5',.5);p.n('bell',4*13+2,8,'E5' if 0 else 'D5',.35);p.d('mark',53,.35);return p
PIEZAS=dict(isla=isla,mercado=mercado,caminos=caminos,noche=noche,tormenta=tormenta,final=final,mar=mar,navidad=navidad,estrellas=estrellas,fuego=fuego,victoria=victoria)
