# The sign-up pictures as moving parts: one description, written out for the website (step-scenes.ts) and the app (StepScenes.kt).
import json,re,math
def n(v): 
    s=f'{v:.1f}'; return s[:-2] if s.endswith('.0') else s
def circ(x,y,r): return f'M{n(x-r)} {n(y)}a{n(r)} {n(r)} 0 1 0 {n(2*r)} 0a{n(r)} {n(r)} 0 1 0 {n(-2*r)} 0z'
def rect(x,y,w,h,r): return f'M{n(x+r)} {n(y)}h{n(w-2*r)}a{n(r)} {n(r)} 0 0 1 {n(r)} {n(r)}v{n(h-2*r)}a{n(r)} {n(r)} 0 0 1 {n(-r)} {n(r)}h{n(-(w-2*r))}a{n(r)} {n(r)} 0 0 1 {n(-r)} {n(-r)}v{n(-(h-2*r))}a{n(r)} {n(r)} 0 0 1 {n(r)} {n(-r)}z'
def F(d,c): return [d,c,0]
def K(d,c,w): return [d,c,w]
# a part: pivot, shapes, at (ms), enter{x,y,r,s,sx,a}, idle{x,y,r,sx,sy,a,ms,by,sway}
def part(o,shapes,at=0,ms=520,enter=None,idle=None,turn=0): return dict(o=o,shapes=shapes,at=at,ms=ms,enter=enter or {},idle=idle,turn=turn)
pop=dict(s=0); 
S={}
S['phone']=[part((360,608),[F(rect(228,112,264,496,58),'I'),F(rect(318,146,84,16,8),'T'),F(rect(322,520,76,40,20),'T')],0,560,dict(y=90,s=.86))]+[
 part((x,y),[F(circ(x,y,21),'P')],180+(r*3+c)*35,340,pop) for r,y in enumerate((338,404,470)) for c,x in enumerate((294,360,426))]+[
 part((400,250),[F('M404 128h132a48 48 0 0 1 48 48v26a48 48 0 0 1-48 48h-78l-38 34a10 10 0 0 1-16-8v-26a48 48 0 0 1-48-48v-26a48 48 0 0 1 48-48z','S'),K('M470 156v66M437 189h66','I',20)],470,520,dict(s=0,r=-16),dict(y=-14,r=3,ms=2600,by=0,sway=0))]
def star(x,y,r=1): return ''.join(f'M{n(x)} {n(y)}l{n(34*r*math.cos(math.radians(d)))} {n(34*r*math.sin(math.radians(d)))}' for d in range(-90,270,72))
# The code: an envelope, and the slip with the code on it that comes up out of it.
S['code']=[part((360,606),[F('M120 330L324 178a60 60 0 0 1 72 0L600 330v214a62 62 0 0 1-62 62H182a62 62 0 0 1-62-62z','T')],0,520,dict(y=70,s=.8)),
 part((360,300),[F(rect(176,112,368,380,48),'S')],260,620,dict(y=112),dict(y=-12,ms=2600,by=500,sway=0))]+[
 part((256+i*104,232),[K(star(256+i*104,232),'I',17)],620+i*130,380,dict(s=0,r=-120),dict(y=-12,ms=2600,by=[402,272,142][i],sway=0)) for i in range(3)]+[
 part((360,606),[F('M120 334l214 150a46 46 0 0 0 52 0l214-150v210a62 62 0 0 1-62 62H182a62 62 0 0 1-62-62z','I')],0,520,dict(y=70,s=.8))]
# The birthday: a round cake on its plate, iced, with three candles lit one after another.
def flame(x,y): return f'M{x} {y}q28 34 28 56a28 28 0 0 1-56 0q0-22 28-56z'
def icing():
    # six drips, 50 wide, with rounded gaps of 24 between them, hung from the cake's own round edge
    edge=lambda x:372+62*math.sqrt(max(0,1-((x-360)/210)**2)); d='M150 372'; x=150
    for k,long in enumerate((34,22,46,18,40,30)):
        d+=f'V{n(edge(x+25)+long)}a25 25 0 0 0 50 0'; x+=50
        if k<5: d+=f'V{n(edge(x+12)+14)}a12 12 0 0 1 24 0'; x+=24
    return d+'V372z'
S['birthday']=[part((360,586),[F('M88 586a272 34 0 1 0 544 0a272 34 0 1 0-544 0z','T')],0,440,dict(sx=.3,a=0)),
 part((360,586),[F('M150 372h420v150c0 34-94 60-210 60s-210-26-210-60z','I')],80,520,dict(y=-150,a=0)),
 part((360,372),[F(icing(),'S'),F('M150 372a210 62 0 1 0 420 0a210 62 0 1 0-420 0z','S'),K('M196 368a164 40 0 1 0 328 0a164 40 0 1 0-328 0z','T',9)],240,520,dict(y=-170,a=0))]+[
 part((x,y+h),[F(rect(x-15,y,30,h,13),'I')],480+k*110,400,dict(s=0)) for k,(x,y,h) in enumerate(((256,254,116),(360,232,150),(464,254,116)))]+[
 part((x,y-8),[F(flame(x,y-92),'T')],800+k*140,420,dict(s=0),dict(r=(7,-6,7)[k],sx=-.08,sy=.1,ms=(900,1040,820)[k],by=0,sway=1)) for k,(x,y) in enumerate(((256,254),(360,232),(464,254)))]
S['username']=[part((250,520),[F('M214 118h292a96 96 0 0 1 96 96v212a96 96 0 0 1-96 96h-150l-96 80a16 16 0 0 1-26-12v-68h-20a96 96 0 0 1-96-96v-212a96 96 0 0 1 96-96z','I')],0,540,dict(s=.3)),
 part((358,320),[K(circ(352,320,56),'P',32),K('M408 262v78a42 42 0 0 0 84 0v-20a140 140 0 1 0-62 116','P',32)],200,700,dict(s=.2,r=-200),dict(r=9,ms=2800,by=0,sway=1))]
S['password']=[part((250,290),[F(circ(250,290,126),'I'),K('M342 376L548 582','I',62),K('M452 486l58-58M520 554l52-52','I',50),F(circ(250,290,50),'P')],0,700,dict(r=-95,s=.7),dict(r=-13,ms=2400,by=300,sway=0)),
 part((410,240),[F(rect(396,150,210,100,50),'S')],360,460,dict(s=0))]+[part((452+i*49,200),[F(circ(452+i*49,200,15),'I')],560+i*110,300,pop) for i in range(3)]
S['recovery']=[part((360,360),[K(circ(360,360,172),'I',124)]+[('R',a) for a in (45,135,225,315)],0,820,dict(x=-190,r=-200,a=0),dict(r=7,y=-10,ms=3000,by=0,sway=1))]
def rotpath(a):
    # the band's corners, turned about the middle
    t=math.radians(a); f=lambda x,y:(360+(x-360)*math.cos(t)-(y-360)*math.sin(t),360+(x-360)*math.sin(t)+(y-360)*math.cos(t))
    p=[f(322,124),f(398,124),f(378,246),f(342,246)]
    return f'M{n(p[0][0])} {n(p[0][1])}A240 240 0 0 1 {n(p[1][0])} {n(p[1][1])}L{n(p[2][0])} {n(p[2][1])}A116 116 0 0 0 {n(p[3][0])} {n(p[3][1])}z'
for p in S['recovery']: p['shapes']=[F(rotpath(s[1]),'S') if s[0]=='R' else s for s in p['shapes']]
S['signin']=[part((346,360),[F(rect(196,104,300,512,44),'S')],0,420,dict(s=.9,a=0)),
 part((196,360),[F('M196 148a44 44 0 0 1 44-44h10l170 62a44 44 0 0 1 29 41v302a44 44 0 0 1-29 41l-170 62h-10a44 44 0 0 1-44-44z','I'),F(circ(398,362,20),'P')],120,760,dict(sx=1.186,a=0)),
 part((560,360),[K('M640 360h-116M568 306l-54 54l54 54','T',34)],480,480,dict(x=130,a=0),dict(x=-24,ms=1500,by=0,sway=0))]
# The welcome's, 800 by 700.
W='M330 236h300a92 92 0 0 1 92 92v78a92 92 0 0 1-92 92h-46v62a16 16 0 0 1-27 11l-78-73h-149a92 92 0 0 1-92-92v-78a92 92 0 0 1 92-92z'
S['welcome']=[part((250,250),[F(rect(96,86,330,300,62),'T'),F('M136 330l84-96q18-20 36 0l46 52l24-24q16-16 32 0l36 38q14 30-20 40h-218q-26-2-20-10z','S'),F(circ(332,166,34),'P')],0,700,dict(x=-60,y=50,s=.6,r=-22,a=0),dict(r=-2.5,y=-8,ms=3400,by=0,sway=1),-9),
 part((560,480),[F(W,'I'),],150,620,dict(s=.3,a=0)),
 part((306,334),[F(rect(306,318,330,32,16),'P')],480,520,dict(sx=0)),part((306,400),[F(rect(306,384,216,32,16),'T')],600,520,dict(sx=0)),
 part((190,610),[F('M150 470h210a72 72 0 0 1 0 144h-118l-66 56a14 14 0 0 1-23-11v-45h-3a72 72 0 0 1 0-144z','S')],340,560,dict(s=.2,a=0))]+[
 part((160+i*30,542),[F(rect(152+i*30,542-a/2,16,a,8),'I')],620+i*45,360,dict(s=0),dict(sy=(.5 if i%2 else -.45),sx=0,ms=760+(i%3)*110,by=i*60,sway=1)) for i,a in enumerate((26,54,82,46,70,96,58,34))]+[
 part((690,196),[F(circ(690,196,78),'S'),('H',)],760,560,dict(s=0,r=-30),dict(sx=.08,sy=.08,ms=1200,by=200,sway=0))]
def heart():
    # the heart, already in its place (690,192 at .52)
    k=.52; f=lambda x,y:f'{n(690+x*k)} {n(192+y*k)}'; r=n(46*k)
    return F(f'M{f(0,78)}L{f(-74,4)}A{r} {r} 0 0 1 {f(0,-52)}A{r} {r} 0 0 1 {f(74,4)}z','I')
for p in S['welcome']: p['shapes']=[heart() if s[0]=='H' else s for s in p['shapes']]
# Settings' cards and drawers: one family. A sand tile, one thing on it in ink, and a badge at its corner.
TILE=part((360,360),[F(rect(96,96,528,528,138),'S')],0,480,dict(s=.72,r=-6))
def badge(d,at=640): return part((548,548),[F(circ(548,548,104),'G'),F(circ(548,548,82),'I'),K(d,'P',26)],at,440,dict(s=0,r=-40))
TICK='M510 550l28 28l50-56'
S['lock']=[TILE,part((360,330),[K('M280 340v-56a80 80 0 0 1 160 0v56','I',40)],260,520,dict(y=-64)),
 part((360,520),[F(rect(218,320,284,212,58),'I')],140,460,dict(s=.5,a=0))]+[
 part((x,426),[F(circ(x,426,19),'S')],480+k*90,300,pop,dict(y=-12,ms=1700,by=(300,210,120)[k],sway=0)) for k,x in enumerate((296,360,424))]+[badge(TICK,760)]
S['storage']=[TILE,part((360,540),[F(rect(246,168,228,384,54),'I')],140,480,dict(s=.6,a=0))]+[
 part((360,y+30),[F(rect(276,y,168,60,16),c)],300+k*110,380,dict(y=-(y-150),a=0)) for k,(y,c) in enumerate(((462,'P'),(392,'S'),(322,'P'),(252,'S')))]+[badge('M548 506v46M548 590v1',800)]
S['passkey']=[TILE]+[
 part((360,390),[K(d,'I',32)],200+k*110,420,dict(s=.4,a=0),dict(sx=.05,sy=.05,ms=2000,by=(330-k*110)+k*90,sway=0)) for k,d in enumerate((
  'M360 372v52q0 44-14 84','M292 470q8-34 8-72v-26a60 60 0 0 1 120 0v44q0 56-20 108','M232 432q6-26 6-60a122 122 0 0 1 244 0v36q0 40-8 80','M206 262a182 182 0 0 1 308 0'))]+[badge(TICK,760)]
def person(x,y,k,c): return [F(circ(x,y-46*k,52*k),c),F(f'M{n(x-94*k)} {n(y+100*k)}a{n(94*k)} {n(94*k)} 0 0 1 {n(188*k)} 0q0 {n(16*k)}-{n(16*k)} {n(16*k)}h{n(-156*k)}q{n(-16*k)} 0-{n(16*k)}{n(-16*k)}z',c)]
S['account']=[TILE,part((436,330),person(438,318,.92,'T'),160,480,dict(x=60,s=.6,a=0),dict(x=-10,ms=2600,by=300,sway=0)),
 part((308,380),[F(circ(306,322,73),'S'),F('M178 508a128 128 0 0 1 256 0z','S')]+person(306,372,1.12,'I'),300,500,dict(x=-60,s=.6,a=0),dict(x=10,ms=2600,by=120,sway=0)),badge('M548 510v76M510 548h76',700)]
S['backup']=[TILE,part((360,470),[F('M254 486a86 86 0 0 1-8-172a118 118 0 0 1 226-17a95 95 0 0 1-9 189z','I')],160,520,dict(s=.5,y=30)),
 part((360,400),[K('M306 372h108M306 414h66','S',24)],440,420,dict(x=-40,a=0)),badge('M548 588v-78M514 544l34-34l34 34',700)]
# Chats put into a tray, and a phone full of them.
def bub(x,y,w,h,c,r=0,tail=1):
    t=f'M{x+26 if tail>0 else x+w-26} {y+h-6}l{-6*tail} 38a6 6 0 0 0 {10*tail} 5l{40*tail} -38z'
    return [F(rect(x,y,w,h,min(r or h/2.4,h/2)),c),F(t,c)]
S['import']=[part((250,250),bub(140,196,200,118,'T'),300,620,dict(y=-200,r=-14,a=0),dict(y=-12,ms=2200,by=260,sway=0),-6),
 part((470,220),bub(384,150,200,118,'S',0,-1)+[K('M430 194h108M430 226h60','I',16)],440,620,dict(y=-200,r=14,a=0),dict(y=-14,ms=2200,by=60,sway=0),5),
 part((360,300),bub(262,286,196,112,'S')+[K('M306 342h1M360 342h1M414 342h1','I',26)],600,620,dict(y=-260,a=0),dict(y=-10,ms=2200,by=420,sway=0)),
 part((360,600),[F('M104 424a30 30 0 0 1 30-30h112a30 30 0 0 1 27 17l24 48a30 30 0 0 0 27 17h72a30 30 0 0 0 27-17l24-48a30 30 0 0 1 27-17h112a30 30 0 0 1 30 30v122a74 74 0 0 1-74 74H178a74 74 0 0 1-74-74z','I')],0,520,dict(y=60,s=.85))]
def spark(x,y,r): return f'M{x} {y-r}q{n(r*.16)} {n(r*.84)} {r} {r}q{n(-r*.84)} {n(r*.16)} {-r} {r}q{n(-r*.16)} {n(-r*.84)} {-r} {-r}q{n(r*.84)} {n(-r*.16)} {r} {-r}z'
S['enjoy']=[part((360,620),[F(rect(204,76,312,560,66),'I'),F(rect(232,104,256,504,42),'P'),F(rect(324,122,72,12,6),'I')],0,560,dict(y=90,s=.86))]+[
 part((x+(0 if c!='I' else w),y+27),[F(rect(x,y,w,54,27),c)],420+k*170,360,dict(s=0)) for k,(x,y,w,c) in enumerate(((250,166,152,'S'),(328,238,142,'I'),(250,310,184,'S'),(292,382,178,'I'),(250,454,126,'S')))]+[
 part((146,400),bub(24,306,206,142,'S',56)+[F('M127 420l-42-41a25 25 0 0 1 42-29a25 25 0 0 1 42 29z','I')],900,520,dict(s=0,r=20),dict(y=-14,r=-3,ms=2400,by=0,sway=0)),
 part((584,250),[F(rect(478,156,222,152,58),'G')]+bub(490,168,198,128,'T',52,-1)+[K('M554 214v4M624 214v4','P',20),K('M550 244q39 30 78 0','P',14)],1080,520,dict(s=0,r=-20),dict(y=-12,r=3,ms=2400,by=300,sway=0)),
 part((126,196),[F(spark(126,196,44),'T')],1260,420,dict(s=0,r=-90),dict(sx=-.3,sy=-.3,ms=1600,by=0,sway=0)),part((612,470),[F(spark(612,470,56),'I')],1360,420,dict(s=0,r=-90),dict(sx=-.3,sy=-.3,ms=1600,by=300,sway=0)),part((104,540),[F(spark(104,540,26),'I')],1460,420,dict(s=0,r=-90),dict(sx=-.3,sy=-.3,ms=1600,by=600,sway=0))]
S['sync']=[part((240,560),[F(rect(76,268,372,250,40),'I'),F(rect(104,296,316,194,18),'P'),F(rect(40,530,444,44,22),'I')],0,540,dict(x=-70,a=0)),
 part((560,574),[F(rect(454,226,226,370,56),'G'),F(rect(476,248,182,326,40),'S'),F(rect(540,268,54,12,6),'T')],140,540,dict(x=70,a=0))]+[
 part((x,y),[F(f'M{x-44} {y-34}h88a24 24 0 0 1 24 24v20a24 24 0 0 1-24 24h-60l-24 22a5 5 0 0 1-8-4v-19a24 24 0 0 1-20-23v-20a24 24 0 0 1 24-24z',c)],420+k*140,420,dict(x=-120,y=60,s=.3,a=0),dict(x=18,y=-16,ms=1900,by=(280-k*140)+k*120,sway=0)) for k,(x,y,c) in enumerate(((236,190,'T'),(388,122,'I'),(552,166,'T')))]
LOOPS=6
# ---- the website: signin and welcome are the app's alone
def ts():
    o=['// Written by scripts/step-scenes.py: the sign-up pictures as moving parts (step-scene.tsx draws them; the app has the same in StepScenes.kt).','// [pivot x, pivot y, starts at, takes, enter {x y r s sx a}, idle {x y r sx sy a ms by sway}, shapes [path, ink, line width]]','export type Move = Partial<Record<"x" | "y" | "r" | "s" | "sx" | "sy" | "a" | "ms" | "by" | "sway", number>>;','export type ScenePart = readonly [number, number, number, number, Move, Move | null, readonly (readonly [string, "I" | "T" | "S" | "P" | "G", number])[]];','export const SCENES = {']
    for k,ps in S.items():
        if k in('signin','welcome'): continue
        o.append(f'  {k}: [')
        for p in ps: o.append('    '+json.dumps([*p['o'],p['at'],p['ms'],p['enter'],p['idle'],p['shapes']],separators=(', ',': '))+',')
        o.append('  ],')
    o.append('} satisfies Record<string, readonly ScenePart[]>;'); return re.sub(r'"(x|y|r|s|sx|sy|a|ms|by|sway)": ',r'\1: ','\n'.join(o))+'\n'
def fl(v): return f'{float(v):g}f'
def kt():
    o=['package app.parley.android.ui.auth','','// Written by scripts/step-scenes.py: the sign-up pictures as moving parts (StepArt.kt draws them; the website has the same in step-scenes.ts).','','/** How far a part is from its place: before it has come in, or at the far end of what it goes on doing. */','internal class Move(val x: Float = 0f, val y: Float = 0f, val r: Float = 0f, val sx: Float = 0f, val sy: Float = 0f, val a: Float = 0f)','','/** One shape: its path, its ink (I ink, T taupe, S sand, P paper, G the gap round a part, in what it stands on), and its line\'s width when it is drawn as a line. */','internal class Ink(val d: String, val ink: Char, val line: Float = 0f)','','internal class ScenePart(val ox: Float, val oy: Float, val at: Int, val ms: Int, val from: Move, val idle: Move?, val every: Int, val after: Int, val sway: Boolean, val turn: Float, val shapes: List<Ink>)','','internal val SCENES: Map<String, List<ScenePart>> by lazy {','    mapOf(']
    for k,ps in S.items():
        o.append(f'        "{k}" to listOf(')
        for p in ps:
            e=p['enter']; s=e.get('s',1); f=f"Move({fl(e.get('x',0))}, {fl(e.get('y',0))}, {fl(e.get('r',0))}, {fl(s*e.get('sx',1)-1)}, {fl(s-1)}, {fl(e.get('a',1)-1)})"
            i=p['idle']; g='null' if not i else f"Move({', '.join(fl(i.get(q,0)) for q in ('x','y','r','sx','sy','a'))})"
            sh=', '.join(f'Ink("{d}", \'{c}\''+(f', {fl(w)}' if w else '')+')' for d,c,w in p['shapes'])
            o.append(f"            ScenePart({fl(p['o'][0])}, {fl(p['o'][1])}, {p['at']}, {p['ms']}, {f}, {g}, {i['ms'] if i else 0}, {i['by'] if i else 0}, {'true' if i and i['sway'] else 'false'}, {fl(p['turn'])}, listOf({sh})),")
        o.append('        ),')
    o+=['    )','}','']; return '\n'.join(o)
import os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
open(R+'components/parley/step-scenes.ts','w').write(ts())
open(R+'native/android/app/src/main/java/app/parley/android/ui/auth/StepScenes.kt','w').write(kt())
