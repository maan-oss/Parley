"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

// Parley Plus's living wallpapers: each of the six Plus scenes painted as a landscape and drawn as it moves, by the graphics
// chip, behind a chat. The northern lights over snowy peaks and a still lake (Dusk), a sun coming up over rose hills (Dawn), a
// lagoon glittering from the shore (Tide), dunes at sunset with embers drifting up (Ember), misty pine hills in morning light
// (Fern), blossom falling over pink hills (Rose). Each is its own light and dark painting, following the app. The chat's own
// wallpaper (lib/look.ts) is drawn under it as the still picture: it shows before the first frame and wherever this can't run.
//
// Kept light: drawn at a fraction of the screen's pixels, at most 30 frames a second, and not at all while the chat is out of
// sight or the tab is in the background. Each scene skips the work its part of the screen doesn't need (no hills are worked out
// in the sky, no sky under the hills). With Reduce motion or Power saving on, one frame is drawn and it holds still.

import { livingSceneOf, type LivingScene } from "./living-scene";

const VERT = `attribute vec2 p;varying vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;

// Shared by every scene: a hash, a value noise and its layered and ridged forms, an edge a pixel and a half soft, the light
// or dark version of a colour, and a dither that keeps the long gradients from banding.
const COMMON = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 uv;uniform vec2 res;uniform float t;uniform float dk;
float h1(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 q){vec2 i=floor(q),f=fract(q);vec2 u=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),u.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),u.x),u.y);}
float fbm(vec2 q){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*vn(q);q=q*2.03+vec2(1.7,9.2);a*=.5;}return v;}
float rid(vec2 q){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*(1.-abs(vn(q)*2.-1.));q=q*2.07+vec2(3.1,1.7);a*=.5;}return v;}
float aa(){return 1.6/res.y;}
float under(float y,float h){return smoothstep(h+aa(),h-aa(),y);}
vec3 tone(vec3 l,vec3 d){return mix(l,d,dk);}
vec3 dither(vec3 c){return c+(h1(gl_FragCoord.xy+fract(t*.1)*91.)-.5)/255.*2.5;}
vec2 sp(){return vec2(uv.x*res.x/res.y,uv.y);}
float stars(vec2 q,float scale,float tm){vec2 g=q*scale;vec2 i=floor(g),f=fract(g)-.5;float r=h1(i);vec2 o=vec2(h1(i+3.1),h1(i+7.7))-.5;float d=length(f-o*.7);float tw=.55+.45*sin(tm*(.8+r*2.2)+r*40.);return step(.82,r)*smoothstep(.075,0.,d)*tw;}
`;

// Each scene's picture. `q` runs 0..aspect across and 0..1 up; `y` is 0 at the bottom.
const SCENES: Record<LivingScene, string> = {
  // Dusk: the northern lights over snowy peaks and a still lake that holds them.
  nocturne: `
vec3 sky(vec2 q,float y){
vec3 c=mix(tone(vec3(.98,.84,.86),vec3(.24,.16,.36)),tone(vec3(.80,.78,.95),vec3(.10,.09,.25)),smoothstep(.22,.55,y));
c=mix(c,tone(vec3(.64,.67,.90),vec3(.035,.045,.13)),smoothstep(.55,1.,y));
if(y>.42){float s=stars(q,52.,t)+stars(q+11.,28.,t*.8)*1.3;c+=vec3(1.)*s*mix(.22,.95,dk)*smoothstep(.42,.8,y);
vec3 au=vec3(0.);for(int i=0;i<3;i++){float fi=float(i);
float y0=.58+.07*fi+.05*sin(q.x*1.6+t*.09+fi*2.1)+.07*(fbm(vec2(q.x*.9+fi*3.,t*.025))-.5);float d=y-y0;
float band=smoothstep(-.07,.0,d)*exp(-max(d,0.)*(6.5-fi*1.4));float rays=.4+.6*fbm(vec2(q.x*18.+fi*7.+t*.06,y*1.4+t*.02));
vec3 hue=mix(vec3(.28,1.,.66),vec3(.62,.46,1.),smoothstep(.0,.3,d)+fi*.25);au+=hue*band*rays*(.8-.2*fi);}
c+=au*mix(.16,.62,dk);}
vec2 mp=vec2(res.x/res.y*.78,.86);float md=length(q-mp);c=mix(c,tone(vec3(1.,.98,.95),vec3(.96,.94,.86)),smoothstep(.034,.03,md)*smoothstep(.026,.034,length(q-mp-vec2(.014,.008))));
c+=tone(vec3(1.,.95,.9),vec3(.5,.5,.6))*.14*smoothstep(.22,.0,md);
return c;}
float peaks(float x,float s,float f,float base,float amp){return base+amp*pow(rid(vec2(x*f+s,s*1.3)),2.2);}
float shadeR(float x,float y,float s0,float f,float base,float amp){float o=0.;
for(int i=1;i<=4;i++){float s=.016*float(i*i);o=max(o,smoothstep(.0,.012,peaks(x+s,s0,f,base,amp)-(y+s*.9)));}return o;}
vec3 land(vec2 q,float y,vec3 c,bool fine){
if(y>.52)return c;
float x=q.x;
float hs=.168+.018*(fbm(vec2(x*6.+3.,4.))-.5);vec3 shore=tone(vec3(.34,.32,.54),vec3(.04,.04,.10));if(y<hs-.004)return shore;
float hf=peaks(x,.4,2.3,.27,.24);
vec3 rock=mix(tone(vec3(.70,.68,.90),vec3(.16,.14,.32)),c,.18);
float sh=fine&&y<hf+.01?shadeR(x,y,.4,2.3,.27,.24):.35;
vec3 m=mix(rock*1.04,rock*mix(.80,.72,dk),sh);
float sn=smoothstep(.0,.025,y-(hf-.05)-.01*fbm(vec2(x*50.,y*40.)))*smoothstep(.36,.42,hf);
m=mix(m,mix(tone(vec3(.99,.98,1.),vec3(.66,.67,.84)),tone(vec3(.80,.80,.94),vec3(.36,.36,.56)),sh),sn*.92);
m=mix(m,c,.12*smoothstep(.05,.25,y));
c=mix(c,m,under(y,hf));
if(y<.37){float hn=peaks(x,3.7,3.1,.21,.15);
vec3 r2=tone(vec3(.52,.50,.74),vec3(.09,.08,.21));float sh2=fine?shadeR(x,y,3.7,3.1,.21,.15):.35;
r2=mix(r2*1.05,r2*mix(.82,.7,dk),sh2);
float sn2=smoothstep(.0,.02,y-(hn-.03)-.008*fbm(vec2(x*60.,y*50.)))*smoothstep(.29,.33,hn);
r2=mix(r2,mix(tone(vec3(.92,.91,.99),vec3(.44,.44,.62)),tone(vec3(.74,.73,.90),vec3(.28,.28,.46)),sh2),sn2*.85);
c=mix(c,r2,under(y,hn));}
if(abs(y-.2)<.06){float mist=smoothstep(.06,.0,abs(y-.2))*(.5+.5*fbm(vec2(x*3.+t*.03,y*6.)));c=mix(c,tone(vec3(.92,.88,.98),vec3(.22,.2,.38)),mist*.4);}
c=mix(c,shore,under(y,hs));
return c;}
void main(){vec2 q=sp();float y=uv.y;float lake=.15;vec3 c;
if(y>=lake)c=land(q,y,sky(q,y),true);
else{float ry=2.*lake-y;float wob=.004*sin(q.x*80.+t*1.3+y*200.)*smoothstep(lake,.0,y);vec2 rq=vec2(q.x+wob,ry);
vec3 r=land(rq,ry,sky(rq,ry),false);c=mix(r,tone(vec3(.42,.42,.66),vec3(.03,.03,.09)),.35+.3*(lake-y)/lake);
c+=vec3(1.)*.05*smoothstep(.002,.0,abs(y-lake+.001));}
gl_FragColor=vec4(dither(c),1.);}`,

  // Dawn: a sun coming up over layered rose hills, haze lying in the valleys.
  dawn: `
void main(){vec2 q=sp();float y=uv.y;float x=q.x;
vec3 c=mix(tone(vec3(1.,.83,.68),vec3(.45,.23,.20)),tone(vec3(.98,.76,.80),vec3(.26,.14,.24)),smoothstep(.25,.6,y));
c=mix(c,tone(vec3(.84,.76,.93),vec3(.10,.08,.18)),smoothstep(.6,1.,y));
vec2 sun=vec2(res.x/res.y*.66,.335);float r=length(q-sun);float br=.97+.03*sin(t*.35);
c+=tone(vec3(1.,.84,.66),vec3(.9,.45,.25))*(.22*smoothstep(.5,.0,r)+.16*smoothstep(.14,.0,r))*mix(1.,.85,dk);
c=mix(c,tone(vec3(1.,.96,.86),vec3(1.,.74,.52)),smoothstep(.062*br,.056*br,r));
float ang=atan(q.y-sun.y,q.x-sun.x);c+=tone(vec3(1.,.9,.8),vec3(.8,.45,.3))*pow(max(0.,sin(ang*9.+t*.04)),10.)*smoothstep(.55,.08,r)*smoothstep(.0,.2,y-sun.y+.03)*.07;
if(y>.45&&y<.95){float cl=fbm(vec2(x*2.2+t*.008,y*9.));c=mix(c,tone(vec3(1.,.91,.88),vec3(.5,.28,.32)),smoothstep(.55,.8,cl)*smoothstep(.45,.6,y)*smoothstep(.95,.7,y)*.3);}
if(y<.4)for(int i=0;i<4;i++){float fi=float(i);
float h=.33-fi*.065+.05*(fbm(vec2(x*(1.4+fi*.6)+fi*3.7,fi))-.5)+.02*sin(x*(4.+fi)+fi);
vec3 lc=mix(tone(vec3(.95,.72,.73),vec3(.36,.18,.26)),tone(vec3(.62,.40,.52),vec3(.12,.06,.12)),fi/3.);
float shade=.92+.08*smoothstep(h-.08,h,y);
c=mix(c,lc*shade,under(y,h));
float haze=smoothstep(.05,.0,y-(h-.075))*smoothstep(-.05,.0,y-(h-.075));
c=mix(c,tone(vec3(1.,.89,.85),vec3(.42,.24,.28)),haze*.3*under(y,h)*(.6+.4*fbm(vec2(x*4.-t*.02,fi))));}
gl_FragColor=vec4(dither(c),1.);}`,

  // Tide: a lagoon from the shore, the sea glittering under the sun, sunlight rippling over the shallows and the sand.
  lagoon: `
vec2 h2(vec2 q){return fract(sin(vec2(dot(q,vec2(127.1,311.7)),dot(q,vec2(269.5,183.3))))*43758.5453);}
float edges(vec2 q,float tm){vec2 i=floor(q),f=fract(q);float d1=8.,d2=8.;for(int y=-1;y<=1;y++){for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));vec2 o=h2(i+g);o=.5+.42*sin(tm+6.2831*o);float d=length(g+o-f);if(d<d1){d2=d1;d1=d;}else if(d<d2){d2=d;}}}return d2-d1;}
void main(){vec2 q=sp();float y=uv.y;float x=q.x;float W=res.x/res.y;
vec3 c=mix(tone(vec3(.88,.97,.97),vec3(.10,.22,.28)),tone(vec3(.58,.84,.93),vec3(.035,.09,.15)),smoothstep(.5,1.,y));
float cl=fbm(vec2(x*1.6+t*.01,y*6.));c=mix(c,tone(vec3(1.),vec3(.22,.34,.40)),smoothstep(.52,.82,cl)*smoothstep(.54,.68,y)*smoothstep(1.,.8,y)*.5);
float hz=.5;
float isl=hz+.03*smoothstep(.0,.12,x-W*.06)*smoothstep(.0,.12,W*.36-x)*(.75+.25*fbm(vec2(x*9.,2.)))+.012*smoothstep(.0,.08,x-W*.62)*smoothstep(.0,.06,W*.86-x);
c=mix(c,tone(vec3(.48,.70,.68),vec3(.06,.15,.17)),under(y,isl)*step(hz-.003,y));
vec3 sea=mix(tone(vec3(.18,.62,.72),vec3(.03,.21,.29)),tone(vec3(.34,.78,.80),vec3(.05,.29,.35)),smoothstep(hz,.28,y));
float glit=pow(vn(vec2(x*90.,y*320.+t*.8)),12.)*smoothstep(.12,.0,abs(x-W*.6))*smoothstep(.22,hz,y);
sea+=vec3(1.)*glit*mix(.8,.55,dk);
float wv=.5+.5*sin(y*160.-t*.6+fbm(vec2(x*6.,y*20.))*5.);sea=mix(sea,sea*1.05,wv*smoothstep(.2,.45,y)*.5);
c=mix(c,sea,under(y,hz));
float shore=.2+.05*sin(x*7.+1.)+.03*(fbm(vec2(x*5.,1.))-.5)+.005*sin(x*30.+t*.9);
vec3 shallow=mix(tone(vec3(.48,.86,.84),vec3(.07,.33,.36)),tone(vec3(.78,.94,.89),vec3(.15,.40,.38)),smoothstep(shore+.07,shore,y));
float k=y>shore+.085?0.:pow(1.-smoothstep(0.,.07,edges(vec2(x,y*1.7)*13.+fbm(vec2(x,y)*3.+t*.05)*.9,t*.5)),3.)*smoothstep(.35,.75,fbm(vec2(x*5.,y*9.)+t*.03));
shallow+=vec3(1.)*k*mix(.11,.07,dk)*smoothstep(shore+.08,shore+.015,y);
c=mix(c,shallow,under(y,shore+.08)*step(y,hz));
float foam=smoothstep(.007,.0,abs(y-shore))*(.6+.4*sin(x*60.+t*1.4));
vec3 sand=mix(tone(vec3(.98,.92,.81),vec3(.30,.26,.21)),tone(vec3(.93,.84,.70),vec3(.21,.18,.15)),smoothstep(shore,.0,y));
sand*=.97+.03*fbm(vec2(x*40.,y*60.));
c=mix(c,sand,under(y,shore));c=mix(c,vec3(1.),foam*mix(.65,.3,dk));
float wet=smoothstep(.025,.0,shore-y)*under(y,shore);c=mix(c,c*.93,wet*.6);
gl_FragColor=vec4(dither(c),1.);}`,

  // Ember: dunes at the last of the sun, embers drifting up out of the warm dark.
  ember: `
float sparks(vec2 q,float sc,float sp,float tm){vec2 g=q*vec2(sc,sc*.6)+vec2(0.,-tm*sp);vec2 i=floor(g),f=fract(g)-.5;float r=h1(i);vec2 o=vec2(h1(i+5.3)-.5,h1(i+1.9)-.5)*.36+vec2(sin(tm*.8+r*30.)*.08,0.);float d=length(f-o);float fl=.55+.45*sin(tm*3.+r*50.);return step(.75,r)*(smoothstep(.06,0.,d)+.25*smoothstep(.18,0.,d))*fl;}
float duneS(float x,float fi){float ph=x*(3.2+fi*1.3)+fi*2.3;return .31-fi*.06+.035*sin(ph)+.018*sin(ph*2.3+1.);}
float dune(float x,float fi){return duneS(x,fi)+.012*(fbm(vec2(x*4.+fi,fi))-.5);}
void main(){vec2 q=sp();float y=uv.y;float x=q.x;
vec3 sky=mix(tone(vec3(1.,.80,.58),vec3(.55,.22,.10)),tone(vec3(.98,.63,.52),vec3(.30,.10,.10)),smoothstep(.28,.6,y));
sky=mix(sky,tone(vec3(.78,.56,.64),vec3(.10,.04,.08)),smoothstep(.62,1.,y));
vec3 c=sky;
vec2 sun=vec2(res.x/res.y*.3,.33);float r=length(q-sun);
c+=tone(vec3(1.,.72,.42),vec3(.9,.36,.12))*(.28*smoothstep(.5,.0,r));
c=mix(c,tone(vec3(1.,.94,.80),vec3(1.,.68,.40)),smoothstep(.072,.066,r));
if(y<.385)for(int i=0;i<4;i++){float fi=float(i);
float crest=dune(x,fi);if(y>crest+.01)continue;
float xs=x+(crest-y)*1.4;float g=(duneS(xs+.006,fi)-duneS(xs-.006,fi))/.012;float sh=1.-smoothstep(-.06,.1,g);
vec3 litc=tone(vec3(.99,.75,.52),vec3(.52,.22,.10));vec3 shd=tone(vec3(.84,.50,.43),vec3(.20,.07,.06));
vec3 dc=mix(litc,shd,sh);dc*=1.-.07*smoothstep(.0,.16,crest-y);dc=mix(dc,sky,.24-fi*.07);
dc*=.98+.02*vn(vec2(x*60.+fi*7.,y*160.));
c=mix(c,dc,under(y,crest));}
float s=sparks(q,8.,.3,t)+sparks(q+3.,13.,.2,t)*.7;c+=tone(vec3(1.,.8,.5),vec3(1.,.62,.3))*s*mix(.55,.9,dk)*smoothstep(.95,.15,y);
gl_FragColor=vec4(dither(c),1.);}`,

  // Fern: misty hills of pines, a morning light falling through the trees.
  moss: `
float tree(vec2 q,float base,float scale,float seed){float g=q.x*scale;float i0=floor(g);float best=0.;
for(int k=-1;k<=1;k++){float i=i0+float(k);float r=h1(vec2(i,seed));if(r<.2)continue;float cx=(i+.5+(h1(vec2(i,seed+3.))-.5)*.5)/scale;
float H=(.9+.8*r)/scale*2.2;float b=base+(h1(vec2(i,seed+7.))-.5)*.01;float v=(q.y-b)/H;if(v<0.||v>1.)continue;
float hw=(1.-v)*.32/scale*(.82+.18*fract((1.-v)*4.5))+.004*step(v,.08);
float inside=smoothstep(hw+aa()*.8,hw-aa()*.8,abs(q.x-cx));best=max(best,inside);}
return best;}
void main(){vec2 q=sp();float y=uv.y;float x=q.x;
vec3 c=mix(tone(vec3(.93,.96,.87),vec3(.14,.20,.15)),tone(vec3(.78,.89,.82),vec3(.05,.09,.07)),smoothstep(.4,1.,y));
vec2 l=vec2(res.x/res.y*.12,1.08);float rays=pow(max(0.,sin(atan(q.y-l.y,q.x-l.x)*14.+t*.05+fbm(vec2(t*.05,1.))*2.)),5.)*smoothstep(1.,.25,length(q-l));
c+=tone(vec3(1.,.98,.84),vec3(.45,.52,.32))*rays*mix(.03,.05,dk);
if(y<.54)for(int i=0;i<4;i++){float fi=float(i);
float base=.33-fi*.068+.035*(fbm(vec2(x*1.8+fi*4.,fi))-.5);
vec3 lc=mix(tone(vec3(.68,.81,.68),vec3(.17,.27,.19)),tone(vec3(.20,.38,.26),vec3(.03,.08,.05)),fi/3.);
float cover=max(under(y,base),tree(q,base-.004,22.+fi*10.,fi));
c=mix(c,lc,cover);
float mist=smoothstep(.055,.0,abs(y-(base-.025)))*(.55+.45*fbm(vec2(x*3.+t*.025*(fi+1.),fi*2.)));
c=mix(c,tone(vec3(.95,.97,.91),vec3(.21,.29,.23)),mist*.5*(1.-fi*.2));}
vec2 g=q*7.;vec2 gi=floor(g);float best=0.;if(y>.08&&y<.44)for(int yy=-1;yy<=1;yy++){for(int xx=-1;xx<=1;xx++){vec2 cl=gi+vec2(float(xx),float(yy));float r=h1(cl);vec2 o=vec2(h1(cl+2.3),h1(cl+5.1))+.2*vec2(sin(t*.4+r*20.),cos(t*.33+r*13.));best=max(best,smoothstep(.08,0.,length(g-cl-o))*step(.72,r)*(.5+.5*sin(t*1.3+r*30.)));}}
c+=tone(vec3(1.,1.,.86),vec3(.75,.85,.5))*best*.3*smoothstep(.1,.22,y)*smoothstep(.42,.3,y);
gl_FragColor=vec4(dither(c),1.);}`,

  // Rose: blossom drifting down over soft pink hills in a hazy light.
  blossom: `
void main(){vec2 q=sp();float y=uv.y;float x=q.x;
vec3 c=mix(tone(vec3(1.,.90,.91),vec3(.30,.14,.20)),tone(vec3(.95,.80,.89),vec3(.12,.06,.12)),smoothstep(.3,1.,y));
vec2 sun=vec2(res.x/res.y*.74,.5);float r=length(q-sun);c+=tone(vec3(1.,.93,.90),vec3(.6,.36,.44))*mix(.06,.14,dk)*smoothstep(.45,.0,r);
c=mix(c,tone(vec3(1.,.93,.90),vec3(.86,.62,.66)),smoothstep(.05,.046,r)*.95);
if(y>.42&&y<.98){float cl=fbm(vec2(x*2.+t*.008,y*8.));c=mix(c,tone(vec3(1.,.95,.96),vec3(.36,.2,.28)),smoothstep(.55,.82,cl)*smoothstep(.42,.6,y)*smoothstep(.98,.75,y)*.35);}
if(y<.39)for(int i=0;i<3;i++){float fi=float(i);
float h=.30-fi*.075+.045*sin(x*(2.6+fi)+fi*1.7)+.02*(fbm(vec2(x*3.+fi*5.,fi))-.5);
vec3 lc=mix(tone(vec3(.97,.78,.84),vec3(.34,.16,.24)),tone(vec3(.84,.55,.67),vec3(.18,.07,.13)),fi/2.);
lc*=.94+.06*smoothstep(h-.06,h,y);
c=mix(c,lc,under(y,h));
c=mix(c,tone(vec3(1.,.92,.94),vec3(.40,.22,.30)),smoothstep(.05,.0,abs(y-(h-.06)))*under(y,h)*.22);}
float pet=0.;for(int i=0;i<3;i++){float fi=float(i);float sc=6.+fi*4.;
vec2 g=q*sc+vec2(t*(.05+fi*.02),t*(.16+fi*.05));vec2 gi=floor(g);vec2 f=fract(g)-.5;float rr=h1(gi+fi*7.);
vec2 o=vec2(h1(gi+3.)-.5,h1(gi+8.)-.5)*.5+.12*vec2(sin(t*.7+rr*20.),cos(t*.5+rr*9.));vec2 d=f-o;
float a=t*(.6+rr)+rr*6.;d=mat2(cos(a),-sin(a),sin(a),cos(a))*d;d.x*=1.9;
pet=max(pet,step(.72,rr)*smoothstep(.075,.055,length(d))*(1.-fi*.25));}
c=mix(c,tone(vec3(1.,.86,.91),vec3(.92,.62,.74)),pet*.85);
gl_FragColor=vec4(dither(c),1.);}`,
};

const dark = () => document.documentElement.classList.contains("dark");

interface Painter {
  draw: (time: number, w: number, h: number) => void;
  setTones: () => void;
  drop: () => void;
}

function painter(canvas: HTMLCanvasElement, scene: LivingScene): Painter | null {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, depth: false, stencil: false, preserveDrawingBuffer: false, powerPreference: "low-power" });
  if (!gl) return null;
  const shader = (type: number, src: string) => {
    const s = gl.createShader(type);
    if (!s) return null;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const vs = shader(gl.VERTEX_SHADER, VERT);
  const fs = shader(gl.FRAGMENT_SHADER, COMMON + SCENES[scene]);
  const prog = gl.createProgram();
  if (!vs || !fs || !prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl.getUniformLocation(prog, n);
  const uRes = u("res"), uT = u("t"), uDk = u("dk");
  const setTones = () => gl.uniform1f(uDk, dark() ? 1 : 0);
  setTones();
  return {
    draw: (time, w, h) => {
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uRes, w, h);
      gl.uniform1f(uT, time);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    setTones,
    drop: () => {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

// How many of the screen's pixels a scene is drawn at: ridges, trees and the glitter on water want a little more than soft hills.
const SHARPNESS: Record<LivingScene, number> = { lagoon: 0.48, nocturne: 0.48, dawn: 0.4, ember: 0.44, moss: 0.48, blossom: 0.4 };
const MAX_PIXELS = 220_000;
const FRAME_MS = 1000 / 30;

// The scene, filling its box, over the still picture under it. `still`: one frame and no motion. `paused`: held where it is
// (the chat is covered, say).
export function LivingWallpaper({ scene, still: stillAsked, paused = false, className }: { scene: LivingScene; still: boolean; paused?: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [drawn, setDrawn] = useState(false);
  const pausedRef = useRef(paused);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);
  useEffect(() => {
    const canvas = ref.current;
    const view = canvas?.getContext("2d", { alpha: false });
    if (!canvas || !view) return;
    // The scene is drawn by WebGL on a canvas of its own, off the page, and each frame is copied onto the page's canvas, a
    // plain 2D one. A WebGL canvas on the page itself was left half drawn by the compositor as the chat's box changed under
    // it (the emoji panel opening): black bands, and old frames of the messages smeared over it.
    const gl = document.createElement("canvas");
    const p = painter(gl, scene);
    if (!p) return;
    // Power saving and the app's own Reduce motion hold it still too, and are read as they change (globals.css).
    const root = document.documentElement;
    const isStill = () => stillAsked || root.dataset.powerSave === "true" || root.dataset.reduceMotion === "true";
    let still = isStill();
    // Each scene starts at its own moment of the day, so it isn't the same picture every time a chat opens.
    const start = performance.now() - ((Date.now() / 1000) % 600) * 1000;
    let raf = 0;
    let last = 0;
    let seen = true;
    let first = true;
    const size = () => {
      const r = canvas.getBoundingClientRect();
      const k = Math.min(SHARPNESS[scene] * Math.min(2, window.devicePixelRatio || 1), Math.sqrt(MAX_PIXELS / Math.max(1, r.width * r.height)));
      return [Math.max(2, Math.round(r.width * k)), Math.max(2, Math.round(r.height * k))] as const;
    };
    const frame = (now: number) => {
      raf = 0;
      if (now - last >= FRAME_MS - 2 || first) {
        last = now;
        const [w, h] = size();
        p.draw(still ? 120 : (now - start) / 1000, w, h);
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        view.drawImage(gl, 0, 0);
        if (first) {
          first = false;
          setDrawn(true);
        }
      }
      if (!still) loop();
    };
    const loop = () => {
      if (raf || !seen || document.hidden || pausedRef.current) return;
      raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) loop();
    });
    io.observe(canvas);
    const onVisible = () => loop();
    document.addEventListener("visibilitychange", onVisible);
    // The painting follows the app into dark and back.
    const mo = new MutationObserver(() => {
      p.setTones();
      still = isStill();
      if (still) raf ||= requestAnimationFrame(frame);
      else loop();
    });
    mo.observe(root, { attributes: true, attributeFilter: ["class", "data-plus-theme", "data-power-save", "data-reduce-motion"] });
    raf = requestAnimationFrame(frame);
    const tick = window.setInterval(() => loop(), 1000);
    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(tick);
      io.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", onVisible);
      p.drop();
    };
  }, [scene, stillAsked]);
  return <canvas ref={ref} aria-hidden className={cn("pointer-events-none absolute inset-0 size-full transition-opacity duration-500", drawn ? "opacity-100" : "opacity-0", className)} />;
}

// A still frame of a scene as a picture (the Plus page's tiles and the theme picker): drawn once on one shared canvas, kept.
const stills = new Map<string, string>();
let shared: HTMLCanvasElement | null = null;
export function livingStill(scene: LivingScene, w: number, h: number): string | null {
  const key = `${scene}:${w}x${h}:${dark() ? 1 : 0}`;
  const kept = stills.get(key);
  if (kept) return kept;
  shared ??= document.createElement("canvas");
  const p = painter(shared, scene);
  if (!p) return null;
  p.draw(120, w, h);
  const url = shared.toDataURL("image/jpeg", 0.86);
  p.drop();
  shared = null;
  stills.set(key, url);
  return url;
}

// Stills are drawn one at a time while the page is idle, so opening a page of tiles never holds up a tap.
const waiting: (() => void)[] = [];
let pumping = false;
function whenIdle(fn: () => void) {
  waiting.push(fn);
  if (pumping) return;
  pumping = true;
  const next = () => {
    const idle = typeof window.requestIdleCallback === "function" ? (cb: () => void) => window.requestIdleCallback(cb, { timeout: 400 }) : (cb: () => void) => window.setTimeout(cb, 30);
    idle(() => {
      waiting.shift()?.();
      if (waiting.length) next();
      else pumping = false;
    });
  };
  next();
}

// A Plus scene's still frame filling a tile, over the tile's own picture, which shows until it is drawn (and wherever it
// can't be). Drawn at the tile's size, and again when the app goes dark or light.
export function LivingStill({ id, className }: { id: string; className?: string }) {
  const scene = livingSceneOf(id);
  const ref = useRef<HTMLImageElement>(null);
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    const img = ref.current;
    if (!scene || !img) return;
    let alive = true;
    const draw = () =>
      whenIdle(() => {
        if (!alive) return;
        const r = img.getBoundingClientRect();
        if (r.width < 2 || r.height < 2) return;
        const k = Math.min(2, window.devicePixelRatio || 1);
        setUrl(livingStill(scene, Math.round(r.width * k), Math.round(r.height * k)));
      });
    draw();
    const mo = new MutationObserver(draw);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => {
      alive = false;
      mo.disconnect();
    };
  }, [scene]);
  if (!scene) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- a picture drawn on this device, as a data URL
    <img ref={ref} alt="" aria-hidden src={url ?? undefined} className={cn("pointer-events-none absolute inset-0 size-full object-cover transition-opacity duration-300", url ? "opacity-100" : "opacity-0", className)} />
  );
}
