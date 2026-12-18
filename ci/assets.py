import json,urllib.request,os,sys
UA={'User-Agent':'colonos-ci (personal game)'}
def get(u):return json.load(urllib.request.urlopen(urllib.request.Request(u,headers=UA)))
def dl(u,f):open(f,'wb').write(urllib.request.urlopen(urllib.request.Request(u,headers=UA)).read())
os.makedirs('out',exist_ok=True)
tex=get('https://api.polyhaven.com/assets?t=textures');mod=get('https://api.polyhaven.com/assets?t=models');hdr=get('https://api.polyhaven.com/assets?t=hdris')
json.dump({'textures':{k:[v.get('categories'),v.get('tags')] for k,v in tex.items()},'models':{k:[v.get('categories'),v.get('tags')] for k,v in mod.items()},'hdris':{k:v.get('categories') for k,v in hdr.items()}},open('out/catalogo.json','w'))
WANT={'grass':['aerial_grass_rock','grass_path_2','forrest_ground_01'],'forest':['forest_floor','forest_leaves_02','brown_mud_leaves_01','forrest_ground_01'],
 'wheat':['aerial_wheat','dry_hay','hay','straw_01','dry_grass_01'],'clay':['red_laterite_soil_stones','red_dirt_mud_01','aerial_mud_1','brown_mud_02'],
 'rock':['aerial_rocks_02','rocky_terrain_02','rock_face','aerial_rocks_01'],'sand':['aerial_beach_01','coast_sand_01','sand_01'],'snow':['snow_02','snow_01'],'bark':['bark_willow','pine_bark','bark_brown_01']}
KW={'wheat':['hay','straw','wheat','dry grass'],'grass':['grass'],'forest':['leaves','forest'],'clay':['mud','soil','dirt'],'rock':['rock'],'sand':['sand'],'snow':['snow'],'bark':['bark']}
pick={}
for k,lst in WANT.items():
  c=[x for x in lst if x in tex]
  if not c:c=[a for a,v in tex.items() if any(w in ' '.join((v.get('tags') or [])+(v.get('categories') or [])) for w in KW[k])]
  if not c:continue
  a=c[0];pick[k]=a;F=get('https://api.polyhaven.com/files/'+a)
  for m,key in [('c','Diffuse'),('n','nor_gl'),('r','Rough'),('d','Displacement')]:
    try:dl(F[key]['1k']['jpg']['url'],f'out/{k}_{m}.jpg')
    except Exception as e:print('falta',k,m,e)
for h in ['belfast_sunset_puresky','kloofendal_48d_partly_cloudy_puresky','qwantani_sunset_puresky']:
  if h in hdr:
    F=get('https://api.polyhaven.com/files/'+h);dl(F['hdri']['1k']['hdr']['url'],f'out/{h}.hdr');pick['hdri_'+h]=h
json.dump(pick,open('out/elegidos.json','w'),indent=1);print(pick)
