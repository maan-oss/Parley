# the soft shadow under each, part of the picture so it moves with it; and the dark of the sunglasses as outlines
import glob,json,os,numpy as np,cv2,sys
from PIL import Image
from scipy import ndimage as nd
L=json.load(open(sys.argv[1]));out=sys.argv[2]+'/public/stickers/live';os.makedirs(out,exist_ok=True);tot=0
for f in sorted(glob.glob('base/*.webp')):
    ch,n=os.path.basename(f)[:-5].split('-',1);i=f'plus-{n}' if ch=='ziggy' else f'plus-{ch}-{n}' if ch in('bao','kiko') else f'{ch}-{n}'
    a=np.asarray(Image.open(f).convert('RGBA')).astype('f4')/255;al=a[...,3]
    if L[i].get('glint'):
        b=L[i]['glint'][0]['box'];m=((a[...,:3].mean(-1)<.25)&(al>.9)).astype('u1');k=np.zeros_like(m);k[b[1]:b[3],b[0]:b[2]]=1;m=cv2.morphologyEx(m*k,cv2.MORPH_OPEN,np.ones((15,15),'u1'))
        cs=[c for c in cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)[0] if cv2.contourArea(c)>3000];L[i]['lens']=[cv2.approxPolyDP(c,2.5,True)[:,0].ravel().tolist() for c in cs];print(i,[len(x)//2 for x in L[i]['lens']])
    sh=np.clip(nd.shift(nd.gaussian_filter(al,8),(7,0))*.2,0,1)
    A=al+sh*(1-al);rgb=a[...,:3]*al[...,None]/np.maximum(A[...,None],1e-4)
    im=Image.fromarray((np.dstack([rgb,A])*255+.5).clip(0,255).astype('u1'));im.save(f'{out}/{i}.webp','WEBP',quality=86,alpha_quality=92,method=6);tot+=os.path.getsize(f'{out}/{i}.webp')
json.dump(L,open(out+'/rigs.json','w'),separators=(',',':'));print(len(L),round(tot/1e6,1),'MB')
