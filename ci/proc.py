import os,subprocess,glob,json
from PIL import Image
R={'pine_tree_01':.02,'fir_tree_01':.02,'island_tree_02':.03,'tree_small_02':.03,'shrub_02':.04,'shrub_04':.04,'rock_moss_set_01':.03,'namaqualand_boulder_02':.03,'boulder_01':.04,'mountainside':.02,'grass_medium_01':.02,'pine_sapling_medium':.03}
os.makedirs('glb',exist_ok=True)
for m,r in R.items():
  d=f'out/{m}'
  if not os.path.isdir(d):continue
  for f in glob.glob(d+'/**/*.jpg',recursive=True)+glob.glob(d+'/**/*.png',recursive=True):
    im=Image.open(f);
    if max(im.size)>512:im.thumbnail((512,512));im.save(f)
  p=subprocess.run(['npx','-y','gltfpack@0.22','-i',f'{d}/{m}.gltf','-o',f'glb/{m}.glb','-si',str(r),'-noq','-v'],capture_output=True,text=True)
  print(m,os.path.getsize(f'glb/{m}.glb') if os.path.exists(f'glb/{m}.glb') else 'FALLO',[l for l in (p.stdout+p.stderr).splitlines() if 'triangles' in l][-2:],flush=True)
for f in glob.glob('out/tex/*'):os.rename(f,'glb/'+os.path.basename(f))
