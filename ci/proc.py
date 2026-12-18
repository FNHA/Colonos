import os,subprocess,glob,json
from PIL import Image
R={'fir_tree_01':.0012,'island_tree_02':.008,'tree_small_02':.004,'shrub_02':.15,'rock_moss_set_01':.1,'boulder_01':.05,'grass_medium_01':.2,'namaqualand_boulder_02':.05}
os.makedirs('glb',exist_ok=True)
for m,r in R.items():
  d=f'out/{m}'
  if not os.path.isdir(d):continue
  for f in glob.glob(d+'/**/*.jpg',recursive=True)+glob.glob(d+'/**/*.png',recursive=True):
    im=Image.open(f);
    if max(im.size)>512:im.thumbnail((512,512));im.save(f)
  p=subprocess.run(['npx','-y','gltfpack@0.22','-i',f'{d}/{m}.gltf','-o',f'glb/{m}.glb','-si',str(r),'-sa','-noq','-v'],capture_output=True,text=True)
  print(m,os.path.getsize(f'glb/{m}.glb') if os.path.exists(f'glb/{m}.glb') else 'FALLO',[l for l in (p.stdout+p.stderr).splitlines() if 'triangles' in l][-2:],flush=True)
for f in glob.glob('out/tex/*'):os.rename(f,'glb/'+os.path.basename(f))
