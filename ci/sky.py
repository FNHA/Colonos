import json,urllib.request,os,cv2,numpy as np
UA={'User-Agent':'colonos-ci (personal game)'}
get=lambda u:json.load(urllib.request.urlopen(urllib.request.Request(u,headers=UA)))
os.makedirs('out',exist_ok=True)
for h in ['kloofendal_48d_partly_cloudy_puresky','belfast_sunset_puresky']:
  F=get('https://api.polyhaven.com/files/'+h);u=F['hdri']['2k']['hdr']['url']
  open('t.hdr','wb').write(urllib.request.urlopen(urllib.request.Request(u,headers=UA)).read())
  im=cv2.imread('t.hdr',cv2.IMREAD_ANYDEPTH|cv2.IMREAD_COLOR).astype(np.float32)
  ex=0.55/max(1e-4,np.median(im));x=im*ex;a,b,c,d,e=2.51,.03,2.43,.59,.14;y=np.clip((x*(a*x+b))/(x*(c*x+d)+e),0,1)**(1/2.2)
  cv2.imwrite(f'out/{h}.jpg',(y*255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,84]);print(h,im.shape)
