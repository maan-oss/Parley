# The film's music and noises, all made here. 150 to the minute; one tune, dressed up for each floor.
import sys,importlib.util,numpy as np,wave
from scipy.signal import butter,sosfilt,lfilter
sp=importlib.util.spec_from_file_location('m','/home/claude/parley/scripts/invite-music.py');src=open(sp.origin).read().split("if __name__")[0];M={};
import re
exec(compile(src[:src.find('\ndef main')] if '\ndef main' in src else src,'m','exec'),M)
Loop,pluck,bell,hz,SR=M['Loop'],M['pluck'],M['bell'],M['hz'],M['SR']
END=41.6;B=.4;rng=np.random.default_rng(3)
mus,fx=Loop(END),Loop(END)
T=lambda d:np.arange(int(d*SR))/SR
def bp(x,a,b,o=2):return sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x)
def lp(x,f,o=2):return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def hp(x,f,o=2):return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def noise(d):return rng.standard_normal(int(d*SR))
def gate(x,a=.004,r=.03):n=len(x);e=np.ones(n);p,q=int(a*SR),int(r*SR);e[:p]=np.linspace(0,1,p);e[-q:]*=np.linspace(1,0,q);return x*e
# ---- players ----
def kick():t=T(.32);return np.sin(2*np.pi*(48*t+ (150/28)*(1-np.exp(-t*28))))*np.exp(-t*11)
def snare():t=T(.2);return (.55*hp(noise(.2),1500)*np.exp(-t*24)+.6*np.sin(2*np.pi*190*t)*np.exp(-t*26))*.6
def hat(o=0):d=.22 if o else .05;t=T(d);return hp(noise(d),7500)*np.exp(-t*(14 if o else 75))*.35
def clap():t=T(.22);x=bp(noise(.22),900,3200);e=sum(np.where(t>=s,np.exp(-(t-s)*k),0) for s,k in((0,160),(.011,160),(.024,24)));return x*e*.6
def bass(m,d):t=T(d);f=hz(m);x=sum(np.sin(2*np.pi*f*k*t)/k for k in range(1,9));return gate(lp(x,620)*np.exp(-t*3),.006,.04)*.5
def pizz(m):return pluck(m,.7,.35,.985,.3)*1.3
def uke(ch,up=0):
    o=np.zeros(int(1.0*SR))
    for i,m in enumerate(ch[::-1] if up else ch):x=pluck(m,.8,.55,.991,.2)*.5;k=int(i*.012*SR);o[k:k+len(x)]+=x[:len(o)-k]
    return o
def brass(m,d,wah=0):
    t=T(d);f=hz(m)*(1+.004*np.sin(2*np.pi*5.5*t)*np.clip((t-.12)/.2,0,1));ph=2*np.pi*np.cumsum(f)/SR;x=sum(np.sin(k*ph)/k**.9 for k in range(1,14))
    if wah:
        out=np.zeros_like(x);z=np.zeros(2);n=441
        for i in range(0,len(x),n):
            u=i/SR/d;c=500+1300*abs(np.sin(u*np.pi*wah));b,a=butter(1,[c*.7,c*1.35],'band',fs=SR);y,z=lfilter(b,a,x[i:i+n],zi=z if i else np.zeros(len(a)-1));out[i:i+n]=y
        x=out*1.6
    else:x=lp(x,2600)
    return gate(x,.02,.06)*.3
def whistle(m,d,sl=.0):t=T(d);v=.25*np.sin(2*np.pi*5.6*t)*np.clip((t-.1)/.15,0,1);p=m+v-sl*np.exp(-t/.03);ph=2*np.pi*np.cumsum(hz(p))/SR;return gate(np.sin(ph)+.06*bp(noise(d),1500,5000),.02,.05)*.4
def celesta(m,d=1.6):t=T(d);f=hz(m);return (np.sin(2*np.pi*f*t)*np.exp(-t*3)+.35*np.sin(2*np.pi*f*4*t)*np.exp(-t*11)+.15*np.sin(2*np.pi*f*2*t)*np.exp(-t*5))*np.minimum(1,t/.003)*.5
def pad(ns,d,a=.6,cut=1500):
    t=T(d);x=0
    for m in ns:
        for c in(-.07,0,.07):ph=2*np.pi*hz(m+c)*t+rng.uniform(0,6);x=x+sum(np.sin(k*ph)/k for k in range(1,7))
    return gate(lp(x,cut),a,min(a,.5))*.05
def synth(m,d):t=T(d);x=sum(np.sign(np.sin(2*np.pi*hz(m+c)*t))*.5+np.sin(2*np.pi*hz(m+c)*t) for c in(-.06,.06));return gate(lp(x,3800)*np.exp(-t*2.2),.004,.03)*.2
# ---- the tune: four bars (beats, note) ----
TUNE=[(.5,67),(.5,69),(1,72),(.5,69),(.5,67),(1,64), (.5,65),(.5,67),(1,69),(.5,67),(.5,65),(1,62), (.5,64),(.5,65),(1,67),(.5,72),(.5,71),(1,69), (.5,67),(.5,65),(.5,64),(.5,62),(2,60)]
CH=[(48,[60,64,67]),(53,[60,65,69]),(50,[62,65,69]),(55,[59,62,67]),(57,[60,64,69]),(52,[59,64,67]),(55,[59,62,67]),(48,[60,64,67])]   # two beats each
def tune(at,beats,f,g=1,tr=0,skip=0,send=.3,pan=0):
    b=0
    for d,m in TUNE:
        if b>=skip and b-skip<beats:mus.add(at+(b-skip)*B,f(m+tr,d*B),g,pan,send)
        b+=d
k=[kick() for _ in range(1)][0]
# the top floor: a small club
def club(at,bars,g=1,full=0):
    for i in range(int(bars*4)):
        t=at+i*B;mus.add(t,k,.95*g,0,.05);mus.add(t+B/2,hat(1),.55*g,.25,.1)
        for j in(0,.25,.5,.75):mus.add(t+j*B,hat(),.3*g,.25,.05)
        if i%2:mus.add(t,clap(),.75*g,-.1,.3);mus.add(t,snare(),.3*g)
        r,c=CH[(i//2)%8];
        for j,o in((0,0),(.5,12),(.75,0 if i%2 else 12)):mus.add(t+j*B,bass(r-12+o,B*.42),.85*g,0,.04)
        for j in((.5,) if not full else(.25,.5)):
            for m in c:mus.add(t+j*B,synth(m+12,B*.3),.5*g,-.3+.3*(m%3),.35)
club(3.2,2.5);tune(3.2,10,lambda m,d:synth(m+12,d*.9)*1.5,1.25,0)
mus.add(7.2,brass(67,.5),.5)
# the library: on tiptoe, then a book at a time
for i in range(2):
    for j,m in enumerate((48,55,60,55)):
        if 8.4+(i*4+j)*B*.5<9.0:mus.add(8.4+(i*4+j)*B*.5,pizz(m),.9)
SC=[60,62,64,65,67,69,71,72,74]
for i in range(9):
    fx.add(9.0+i*.2+.26,(lambda t:(.9*np.sin(2*np.pi*(230+14*i)*t)*np.exp(-t*30)+.5*lp(noise(.18),1600)*np.exp(-t*40)))(T(.18)),.9,.6-i*.14,.25)
    mus.add(9.0+i*.2+.2,pizz(SC[i]),1.15,.4-.1*i);mus.add(9.0+i*.2+.2,pizz(SC[i]-12),.7);mus.add(9.0+i*.2+.3,pizz(SC[i]+7),.45)
for i in range(4):mus.add(10.9+i*.2,pizz(74+(i%2)),.55-.06*i)
t=T(.9);fx.add(11.05,gate(bp(np.sign(np.sin(2*np.pi*np.cumsum(38+26*t+9*np.sin(t*23))/SR))*(.5+.5*np.sin(t*37)),300,1700),.1,.2)*.3,.8,-.3,.35)
def boom(g=1):t=T(1.1);return (np.sin(2*np.pi*(44*t+(90/14)*(1-np.exp(-t*14))))*np.exp(-t*4.4)*1.5+lp(noise(1.1),700)*np.exp(-t*9)*1.6)*g
fx.add(12.27,boom(),1.15,-.2,.35)
# the train: it chuffs in time
def chuff(g):t=T(.13);return bp(noise(.13),500,2600)*np.exp(-t*22)*g
def train(a,b,st,g,f=1):
    x=a;i=0
    while x<b:fx.add(x,chuff(.9 if i%4==0 else .5),g,-.1,.15);x+=st;i+=1
train(12.8,16.05,B/4,.55)
def toot(d,ms=(76,79,83)):t=T(d);return gate(sum(np.sin(2*np.pi*hz(m-5*.06*np.exp(-t*20))*t)+.3*np.sin(4*np.pi*hz(m)*t) for m in ms)+.5*bp(noise(d),1200,4000),.03,.08)*.16
fx.add(13.2,toot(.22),.9,-.2,.5);fx.add(13.5,toot(.55),.9,-.1,.5)
for i in range(8):
    t0=12.8+i*B
    r,c=CH[(i//2)%8];mus.add(t0,pizz(r),1.0);mus.add(t0,k,.5);mus.add(t0+B/2,snare(),.35);mus.add(t0+B/2,uke([m for m in c]),.55,.3)
tune(12.8,8,lambda m,d:pluck(m+12,.9,.75,.992,.12)*1.2,1.0,0,0,.25,-.2)
t=T(.8);fx.add(16.05,gate(lp(noise(.8),160)*3+.5*np.sin(2*np.pi*46*t)*(1+np.sin(2*np.pi*14*t)),.05,.1)*.8,.9,0,.2)
for a in(16.15,16.38,16.61):t=T(.16);fx.add(a,np.sin(2*np.pi*(320-500*t)*t)*np.exp(-t*18),.5,rng.uniform(-.5,.5),.5)
train(16.85,17.5,.05,.85);fx.add(16.85,toot(.62,(81,84,88)),1.0,.1,.4)
for i in range(7):mus.add(16.85+i*.1,brass(60+i*2 if i<6 else 72,.1),.55);mus.add(16.85+i*.1,snare(),.28+.05*i)
# ---- voices: a throat, more or less ----
def voice(f0,dur,F,br=.08,q=1.0):
    n=int(dur*SR);f0=np.interp(np.arange(n),np.linspace(0,n,len(f0)),f0);ph=np.cumsum(f0)/SR;s=(2*(ph%1)-1)+br*6*noise(dur)[:n]*.35;o=0
    for i,(f,g,w) in enumerate(F):o=o+bp(s,f*(1-w/2),f*(1+w/2),1)*g
    return o*q
AH=[(950,1,.3),(1500,.7,.25),(3200,.35,.2)];OO=[(480,1.2,.35),(1050,.5,.3),(3000,.12,.2)];EE=[(420,1,.35),(2700,.8,.2),(3500,.4,.2)]
def choo():
    a=hp(noise(.1),3000)*np.linspace(.3,1,int(.1*SR))*.9;b=gate(voice([760,640,420,300],.42,OO,.35),.01,.16)*1.5;c=gate(bp(noise(.5),800,6000)*np.exp(-T(.5)*9),.002,.1)*.9
    o=np.zeros(int(.62*SR));o[:len(a)]+=a;o[int(.08*SR):int(.08*SR)+len(b)]+=b;o[int(.07*SR):int(.07*SR)+len(c)]+=c[:len(o)-int(.07*SR)];return o
def inhale(d,lo,hi,g=1):n=noise(d);e=np.sin(np.pi*np.linspace(0,1,len(n))**1.6);return (gate(voice(np.linspace(lo,hi,8),d,AH,.3),.05,.06)*.8+bp(n,1500,5000)*.5)*e*g
fx.add(41.52,choo(),2.1,.2,.3)                                  # runs over the join: the bang is at nought
fx.add(0,boom(.55),.8,.2,.3)
for a,d,l,h,g in((38.55,.55,380,480,.8),(39.35,.6,420,560,1.0),(40.2,.6,470,680,1.2),(41.2,.32,620,820,1.35)):fx.add(a,inhale(d,l,h),g,.2,.25)
def squeak(f,d=.16,F=EE):return gate(voice(f,d,F,.03),.008,.05)*1.1
def whee(at,d,a,b,pan=0,g=.5):t=T(d);p=np.linspace(a,b,len(t))+.35*np.sin(2*np.pi*9*t);ph=2*np.pi*np.cumsum(hz(p))/SR;fx.add(at,gate(np.sin(ph)+.3*np.sin(2*ph),.03,.1)*.35,g,pan,.3)
def whoosh(at,d,g=.5,pan=0,lo=300,hi=3500):
    n=noise(d);o=np.zeros_like(n);z=np.zeros(2);N=512
    for i in range(0,len(n),N):u=i/len(n);c=lo+(hi-lo)*np.sin(np.pi*u);bb,aa=butter(1,[c*.6,c*1.5],'band',fs=SR);o[i:i+N],z=lfilter(bb,aa,n[i:i+N],zi=z)
    fx.add(at,lp(o*np.sin(np.pi*np.linspace(0,1,len(n)))**1.3,4200,1),g*.36,pan,.2)
def boing(at,f=170,g=.8,pan=0):t=T(.6);p=f*(1+.9*np.exp(-t*5)*np.abs(np.sin(t*26)));fx.add(at,np.sin(2*np.pi*np.cumsum(p)/SR)*np.exp(-t*6)*.8+.2*np.sin(4*np.pi*np.cumsum(p)/SR)*np.exp(-t*8),g,pan,.25)
def tink(at,m=96,g=.45,pan=0):fx.add(at,bell(m,.9,.25),g,pan,.35)
def thud(at,g=.7,pan=0):t=T(.25);fx.add(at,np.sin(2*np.pi*(70*t+(80/25)*(1-np.exp(-t*25))))*np.exp(-t*16)+.5*lp(noise(.25),900)*np.exp(-t*30),g,pan,.15)
def steps(a,b,g=.22,pan=0):
    x=a;i=0
    while x<b:t=T(.05);fx.add(x,bp(noise(.05),700,2600)*np.exp(-t*80)*(1 if i%2 else .7),g*2,pan,.1);x+=1/11;i+=1
# nought to three: out it goes, and the lights with it
whee(.02,.5,78,101,.2,.7);t=T(.55);fx.add(.68,gate(np.sin(2*np.pi*np.cumsum(620*np.exp(-t*4.2))/SR)*(.6+.4*np.sign(np.sin(t*190))),.01,.1)*.45,.7,.2,.2);thud(1.08,.7,.2)
mus.add(1.1,brass(55,.24,0),.6);mus.add(1.35,brass(52,.34,0),.6);fx.add(1.5,squeak([600,900,760]),.55,-.1);steps(1.62,2.4,.3,-.3);whoosh(1.9,1.2,1.3,0,250,4200)
for i in range(10):mus.add(2.2+i*.1,snare(),.16+.05*i);mus.add(2.2+i*.1,pizz(55+i*2),.35)
whee(3.05,.4,96,84,-.2,.4);tink(3.45,88,.6,-.2);boing(3.45,200,.35,-.2);steps(4.35,4.95,.35,-.5);fx.add(4.95,squeak([620,980,1100],.2),.6,-.3);thud(5.5,.6);steps(5.55,7.2,.26)
whee(5.3,1.85,82,98,.1,.32);whoosh(7.15,.6,.9,.3);whee(7.15,.6,98,90,.3,.5);fx.add(7.35,squeak([1100,1300,900,700],.4,AH),.7,.2);tink(7.75,91,.5,.5);whoosh(8.05,.8,.6,.5)
tink(8.5,93,.5,.5);thud(8.95,1.0,.6);fx.add(8.97,squeak([520,360],.14),.6,.6)
for i in range(5):tink(9.05+i*.13,100+(i*5)%7,.1,.6)
fx.add(9.76,gate(voice([900,1500,1400,1450,1200],.75,AH,.05)*(1+.25*np.sin(2*np.pi*11*T(.75))),.02,.15)*.75,.8,.1,.35);steps(9.8,11.7,.28,.2);tink(11.1,95,.4,-.2);whoosh(11.9,.45,.9,-.3,150,1500)
whee(12.3,.8,95,80,-.4,.4);fx.add(12.4,squeak([700,1050,900],.22),.6,-.4);whoosh(12.45,.7,.8,-.3);tink(13.1,86,.5,-.4);thud(13.35,.9,-.5);fx.add(13.37,squeak([500,350],.13),.5,-.5);steps(13.9,16.1,.26,-.2)
fx.add(16.9,gate(voice([1100,1600,1500,1650,1500],.72,AH,.06)*(1+.3*np.sin(2*np.pi*12*T(.72))),.02,.1)*.8,.85,.2,.25);fx.add(16.95,squeak([800,1200,1100,1200],.5,AH),.45,-.1)
fx.add(17.5,boom(.8),.95,.4,.25);fx.add(17.5,sum(bell(m,1.0,.3)*.3 for m in(61,66,71)),.5,.5,.3);whoosh(17.52,.7,.9,.3);whee(17.5,.6,86,97,.2,.5);fx.add(17.6,squeak([1200,1300,800],.5,AH),.6,.3);whoosh(18.1,.9,.6,.4)
# the kitchen: all sun, till it ticks
for i in range(4):
    r,c=CH[(i//2)%8]
    if i<3:mus.add(17.6+i*B+.4,uke([m for m in c]),.7,-.2);mus.add(17.6+i*B+.6,uke([m for m in c],1),.4,.2);mus.add(17.6+i*B+.4,pizz(r),.8)
for a,m,d in((18.0,79,.2),(18.2,81,.2),(18.4,84,.4),(18.8,81,.18)):mus.add(a,whistle(m,d,1.5),.6,.1,.4)
tink(18.98,90,.6,.3);t=T(.09);fx.add(19.16,bp(noise(.09),1200,5000)*np.exp(-t*60)+.6*np.sin(2*np.pi*160*t)*np.exp(-t*50),1.1,.4)
for i in range(6):t=T(.06);fx.add(19.2+i*.2,np.sin(2*np.pi*(1500 if i%2 else 1900)*t)*np.exp(-t*90),.42,.3,.2)
thud(19.35,.9,.6);fx.add(19.37,squeak([480,340],.13),.45,.6);steps(19.65,19.95,.25,.3);fx.add(20.08,squeak([620,700,900],.2,OO),.4,.1)
fx.add(20.4,bell(91,1.6,.7)+bell(96,1.6,.5)*.5,1.0,.3,.4);boing(20.41,230,.8,.3);whee(20.42,1.1,84,90,0,.4);fx.add(20.43,squeak([1100,1350,1000],.35,AH),.7,0);whoosh(20.45,.9,.5)
fx.add(20.95,squeak([500,900,800],.3,OO),.7,-.2);thud(21.0,.6);tink(21.55,89,.5,-.5)
t=T(.3);fx.add(21.62,lp(noise(.3),1100)*np.exp(-t*17)*1.5+np.sin(2*np.pi*(95-60*t)*t)*np.exp(-t*12),1.2,-.1,.15)
steps(21.35,22.4,.3,-.3);mus.add(22.02,brass(55,.32,1),1.3,0,.3);mus.add(22.4,brass(51,.75,2.5),1.3,0,.35)
whoosh(22.85,.65,.9,-.2);whee(22.9,.5,92,82,-.4,.3)
# down in the dark: a lullaby, and a see-saw
boing(23.43,120,1.0,-.4);whee(23.47,.5,85,92,0,.35);tink(24.05,92,.5,.2)
for a,m in((23.6,76),(24.0,79),(24.2,76),(24.4,84)):mus.add(a,celesta(m),.6,0,.5)
t=T(.5);fx.add(24.05,gate(bp(np.sign(np.sin(2*np.pi*np.cumsum(90-40*t)/SR)),400,1500),.05,.2)*.12,.6,0,.3)
whoosh(24.4,.55,.5,-.3);fx.add(24.95,boom(.9),1.0,-.3,.3);fx.add(24.95,snare(),.9,-.3);boing(24.97,90,.8,0);fx.add(25.0,squeak([700,480],.16),.6,-.3);whoosh(24.97,.7,1.1,.1)
# it hangs there
mus.add(25.3,pad([48,55,60,64,71],3.3,.7,1900),1.25,0,.7);mus.add(25.3,pad([72,76,79],3.3,1.0,3000),.8,0,.8)
for i,m in enumerate((72,76,79,83,84,88,91,95)):mus.add(25.5+i*.35,celesta(m,2.2),.6,(-1)**i*.35,.7)
for a in(26.37,26.5,26.63):t=T(.14);fx.add(a,lp(noise(.14),900)*np.exp(-t*26)*1.1,.9,0,.3);mus.add(a,pizz(60+int((a-26.37)*31)),.9)
for a,f in((26.45,[700,900]),(26.6,[520,640]),(26.74,[400,520])):fx.add(a,squeak(f,.3,OO),.42,0,.4)
fx.add(28.48,bell(98,1.4,.5),.8,.1,.5)
t=T(1.5);mus.add(28.5,gate(lp(sum(np.sign(np.sin(2*np.pi*hz(m)*t)) for m in(83,84)),3500)*(.5+.5*np.sin(2*np.pi*13*t)),.3,.05)*.05*np.linspace(.4,1.6,len(t)),1.3,0,.5)
for a in(28.8,29.38,29.9):tink(a,101,.16)
fx.add(29.45,gate(bp(noise(.5),1500,5000),.1,.02)*np.linspace(.1,1,int(.5*SR))*.5,.8,.5,.2)
fx.add(29.97,gate(bp(noise(.62),500,2600),.02,.25),1.15,.4,.3);fx.add(30.0,squeak([600,520,500],.45,OO),.3,.4)
fx.add(30.55,gate(bp(noise(.6),900,3000),.05,.05)*.25,.7,.1);t=T(.12);fx.add(31.2,bp(noise(.12),1500,7000)*np.exp(-t*70)*1.3+np.sin(2*np.pi*210*t)*np.exp(-t*45),1.5,.1,.35);whee(30.3,.3,90,94,.1,.3)
# and there is light
t=T(.1);fx.add(31.72,np.sin(2*np.pi*60*t)*np.sign(np.sin(2*np.pi*30*t))*.5,.6)
for i,m in enumerate((72,76,79,84,88)):fx.add(31.84+i*.045,bell(m,1.6,.6),.55,0,.5)
club(32.0,4.0,1.05,1);tune(32.0,16,lambda m,d:brass(m,d*.92),1.15,0,0,.3,-.15);tune(32.0,16,lambda m,d:synth(m+12,d*.9),.9,0,0,.3,.2);tune(32.0,16,lambda m,d:celesta(m+24,.7),.35,0,0,.5,.35)
for i in range(4):mus.add(32.0+i*1.6,hat(1)*1.6,.7,0,.4)
for a in(32.3,32.7,33.5,34.4,35.4,36.1):t=T(.1);fx.add(a,np.sin(2*np.pi*(700+2600*t)*t)*np.exp(-t*30),.5,rng.uniform(-.5,.5),.3)
fx.add(33.6,squeak([800,1100,900,1150],.3),.25,0);fx.add(35.2,squeak([800,1100,900,1150],.3),.25,.1)
mus.add(38.4,brass(60,.12),.9);mus.add(38.4,k,.9)
# oh no
for a,m in((38.95,55),(39.95,54),(40.84,53)):mus.add(a,pizz(m-12),1.3,0,.4)
for i in range(3):mus.add(40.86+i*.09,pizz(84-i),.5)
fx.add(41.0,squeak([420,640],.17,OO),.55,-.3)
m=mus.done(1.1,6500,.105);f=fx.dry.copy()
# the noises keep their own room, small
n=int(.5*SR);tt=np.arange(n)/SR
for c in(0,1):
    ir=bp(rng.standard_normal(n)*np.exp(-tt*13),250,6000,1);ir/=np.sqrt((ir**2).sum());w=np.zeros(fx.n);w[:n]=ir;f[:,c]+=.8*np.fft.irfft(np.fft.rfft(fx.wet[:,c])*np.fft.rfft(w),fx.n)
# the music steps back a little where a noise matters
e=np.abs(f).max(1);e=lfilter([1-np.exp(-1/(.12*SR))],[1,-np.exp(-1/(.12*SR))],e);duck=1/(1+1.1*np.clip(e-.06,0,1))
o=m*duck[:,None]*1.0+f*.5;o=np.tanh(o*1.25)*.86;o=sosfilt(butter(4,13000,'low',fs=SR,output='sos'),o,axis=0);pk=np.abs(o).max();o*=.86/pk
w=wave.open('sound.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((o*32767).astype('<i2').tobytes());w.close()
r=lambda a,b:round(20*np.log10(np.sqrt((o[int(a*SR):int(b*SR)]**2).mean())+1e-9),1)
print('peak',pk,[(a,r(a,a+1.6)) for a in np.arange(0,41.5,1.6).round(1)])
