import json,urllib.request,os
UA={'User-Agent':'colonos-ci (personal game)'}
def get(u):return json.load(urllib.request.urlopen(urllib.request.Request(u,headers=UA)))
def dl(u,f):os.makedirs(os.path.dirname(f),exist_ok=True);open(f,'wb').write(urllib.request.urlopen(urllib.request.Request(u,headers=UA)).read())
M=['pine_tree_01','fir_tree_01','island_tree_02','tree_small_02','shrub_02','shrub_04','rock_moss_set_01','namaqualand_boulder_02','boulder_01','mountainside','grass_medium_01','pine_sapling_medium']
for m in M:
  try:
    F=get('https://api.polyhaven.com/files/'+m);g=F['gltf']['1k']['gltf'];dl(g['url'],f'out/{m}/{m}.gltf')
    for p,v in g.get('include',{}).items():dl(v['url'],f'out/{m}/{p}')
    print('ok',m,flush=True)
  except Exception as e:print('fallo',m,e)
for t in ['reed_roof_04','farm_furrows']:
  F=get('https://api.polyhaven.com/files/'+t)
  for m,key in [('c','Diffuse'),('n','nor_gl'),('r','Rough')]:
    try:dl(F[key]['1k']['jpg']['url'],f'out/tex/{t}_{m}.jpg')
    except Exception as e:print('falta',t,m,e)
