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
# The pictures over Settings' cards and drawers: storage, the second code, a passkey, another account, the backup, and two devices.
S['storage']=[part((330,640),[F(rect(196,76,300,568,62),'I'),F(rect(226,106,240,508,36),'P')],0,540,dict(y=80,s=.88))]+[
 part((346,y+44),[F(rect(246,y,200,88,22),c)],260+k*130,420,dict(y=-(y-80),a=0)) for k,(y,c) in enumerate(((506,'T'),(406,'S'),(306,'T'),(206,'S')))]+[
 part((504,520),[F(circ(504,520,118),'G'),F(circ(504,520,96),'I'),K('M504 470v52M504 566v1','P',26)],860,460,dict(s=0,r=-30),dict(sx=.07,sy=.07,ms=1300,by=100,sway=0))]
S['shield']=[part((360,600),[F('M360 78q104 78 214 86a30 30 0 0 1 28 30v150c0 144-98 236-242 290c-144-54-242-146-242-290v-150a30 30 0 0 1 28-30q110-8 214-86z','I')],0,560,dict(s=.5,y=40)),
 part((360,300),[K('M282 276l56 56l104-112','P',44)],320,460,dict(s=0,r=-20)),
 part((360,478),[F(rect(166,396,388,164,82),'G'),F(rect(188,418,344,120,60),'S')],480,460,dict(s=0))]+[
 part((x,478),[F(circ(x,478,18),'I')],640+k*90,300,pop,dict(y=-14,ms=1700,by=(300,240,180,120)[k],sway=0)) for k,x in enumerate((264,328,392,456))]
S['passkey']=[part((360,360),[F(rect(108,108,504,504,132),'S')],0,520,dict(s=.7,r=-8))]+[
 part((360,400),[K(d,'I',32)],200+k*110,420,dict(s=.4,a=0),dict(sx=.05,sy=.05,ms=2000,by=(330-k*110)+k*90,sway=0)) for k,d in enumerate((
  'M360 372v52q0 44-14 84','M292 470q8-34 8-72v-26a60 60 0 0 1 120 0v44q0 56-20 108','M232 432q6-26 6-60a122 122 0 0 1 244 0v36q0 40-8 80','M206 262a182 182 0 0 1 308 0'))]+[
 part((524,532),[F(circ(524,532,102),'G'),F(circ(524,532,82),'I'),K('M486 534l28 28l50-56','P',26)],760,460,dict(s=0,r=-40))]
def person(x,y,c): return [F(circ(x,y-40,46),c),F(f'M{x-84} {y+92}a84 84 0 0 1 168 0q0 14-14 14h-140q-14 0-14-14z',c)]
S['account']=[part((262,286),[F(circ(262,286,166),'S')]+person(262,286,'T'),0,540,dict(x=70,s=.6,a=0),dict(x=16,ms=2600,by=300,sway=0)),
 part((444,430),[F(circ(444,430,192),'G'),F(circ(444,430,170),'I')]+person(444,430,'P'),160,560,dict(x=-70,s=.6,a=0),dict(x=-16,ms=2600,by=120,sway=0)),
 part((574,220),[K('M574 160v120M514 220h120','I',34)],600,420,dict(s=0,r=-90))]
CLOUD='M214 566a134 134 0 0 1-14-267a180 180 0 0 1 344-26a148 148 0 0 1-14 293z'
S['backup']=[part((360,566),[F(CLOUD,'I')],0,580,dict(s=.6,y=40)),
 part((360,440),[F('M286 356h148a46 46 0 0 1 46 46v52a46 46 0 0 1-46 46h-62l-40 36a9 9 0 0 1-15-7v-29h-31a46 46 0 0 1-46-46v-52a46 46 0 0 1 46-46z','S'),K('M294 412h132M294 450h76','I',18)],320,620,dict(y=240,a=0),dict(y=-22,ms=2400,by=200,sway=0))]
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
