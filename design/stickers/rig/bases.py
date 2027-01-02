# Every sticker cut from its sheet and enlarged four times (up.py), on a 1024 px canvas, feet on one line: base/<character>-<name>.webp here.
import sys,os,numpy as np
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
import up,cut
from PIL import Image
from scipy import ndimage as nd
S={'mochi':['hi laughing heartEyes thumbsUp thankYou shocked','clapping thinking angry'],'capy':['pleading crying blushing sleeping bigHug sick','eyeRoll nervous peeking'],'pip':['partyPopper birthdayCake cheers dancing gift trophy','hooray redHeart blowingKiss'],'chai':['goodMorning chai goodNight onMyWay working callMe','wait foodTime studying'],
'biscuit':['hi laughing crying sorry angry bigHug','sleeping thumbsUp missYou foodTime selfie thankYou'],'boo':['peeking dead shush sneaky mindBlown facepalm','shrug no cool melting eyeRoll laughing'],'waddle':['popcorn coffee gaming music workout cold','rainy shopping cooking travelling working dancing'],'avo':['congrats goodLuck birthdayCake cheers gift money','fire blowingKiss goodMorning goodNight relaxing heartEyes']}
for n in('ziggy','bao','kiko'):S[n]=['hi laughing inLove hug crying sleeping','partyFace balloon shocked cool starStruck thumbsUp']
os.makedirs('base',exist_ok=True)
def crops(path,count):
    a=np.array(Image.open(path).convert('RGBA'));alpha=a[...,3]>24
    for it in(0,4,8,12,16):
        core=nd.binary_erosion(alpha,iterations=it) if it else nd.binary_closing(alpha,iterations=3);lab,n=nd.label(core);sz=nd.sum(core,lab,range(1,n+1));big=[k+1 for k in np.argsort(sz)[::-1] if sz[k]>20000]
        if len(big)>=count:break
    keep=big[:count];seeds=np.where(np.isin(lab,keep),lab,0);_,(iy,ix)=nd.distance_transform_edt(seeds==0,return_indices=True);own=np.where(alpha,seeds[iy,ix],0);c=[]
    for k in keep:
        ys,xs=np.where(own==k);sl=(slice(ys.min(),ys.max()+1),slice(xs.min(),xs.max()+1));b=a[sl].copy();b[...,3]=np.where(own[sl]==k,b[...,3],0);c.append((int((sl[0].start+sl[0].stop)/2//(a.shape[0]/2)),int((sl[1].start+sl[1].stop)/2//(a.shape[1]/3)),b))
    c.sort(key=lambda v:v[:2]);return[v[2] for v in c]
W=1024
for ch,two in S.items():
    for s,l in zip('ab',two):
        ids=l.split();cs=crops(f'{HERE}/../sheets/{ch}-{s}.webp',len(ids));k=.74*W/float(np.median([c.shape[0] for c in cs]))
        for i,c in zip(ids,cs):
            f=f'base/{ch}-{i}.webp'
            if os.path.exists(f):continue
            h,w=c.shape[:2];im=up.up(Image.fromarray(c)).convert('RGBa').resize((round(w*k),round(h*k)),Image.LANCZOS).convert('RGBA');can=Image.new('RGBA',(W,W),(255,255,255,0));can.paste(im,(round((W-im.width)/2),round(.9*W-im.height)));can.save(f,'WEBP',quality=90,alpha_quality=95,method=6);print(ch,i,round(os.path.getsize(f)/1024),flush=True)
