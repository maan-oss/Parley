"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

// Parley Plus's living wallpapers: each of the six Plus scenes drawn as it moves, by the graphics chip, behind a chat. Sunlight
// rippling on a pool floor (Lagoon), the northern lights over a night of stars (Nocturne), a low sun breathing through haze
// (Dawn), embers rising from a hearth (Ember), light through leaves moving in a breeze (Moss), silk folds sliding over each
// other (Blossom). The chat's own wallpaper (lib/look.ts) is drawn under it as the still picture: it shows before the first
// frame and wherever this can't run.
//
// Kept light: drawn at a fraction of the screen's pixels (soft scenes need no more; the browser smooths them up), at most 30
// frames a second, and not at all while the chat is out of sight or the tab is in the background. With Reduce motion or Power
// saving on, one frame is drawn and it holds still. The colours are the scene's own tones (globals.css, --wp-plus-<id>-a/b/c),
// light or dark with the app.

import { livingSceneOf, type LivingScene } from "./living-scene";

const VERT = `attribute vec2 p;varying vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;

// Shared by every scene: the tones, a value noise and its layered form, and the scene's ground (its two tones' sweep with the
// third glowing from one corner, as the still picture has it).
const COMMON = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 uv;uniform vec2 res;uniform float t;uniform vec3 ca;uniform vec3 cb;uniform vec3 cc;uniform float dk;
float h1(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 q){vec2 i=floor(q),f=fract(q);vec2 u=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),u.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),u.x),u.y);}
float fbm(vec2 q){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*vn(q);q=q*2.03+vec2(1.7,9.2);a*=.5;}return v;}
vec3 ground(vec2 q){vec3 c=mix(cb,ca,smoothstep(0.,1.,q.y*.85+.15*q.x));c=mix(c,cc,.85*smoothstep(.75,0.,distance(q,vec2(.15,.92))));return c;}
vec2 sp(){return vec2(uv.x*res.x/res.y,uv.y);}
`;

// Each scene's picture. `q` runs 0..aspect across and 0..1 up. Each light is weaker in the dark, where it would glare, so a chat
// over the scene stays easy to read.
const SCENES: Record<LivingScene, string> = {
  lagoon: `
vec2 h2(vec2 q){return fract(sin(vec2(dot(q,vec2(127.1,311.7)),dot(q,vec2(269.5,183.3))))*43758.5453);}
float edges(vec2 q,float tm){vec2 i=floor(q),f=fract(q);float d1=8.,d2=8.;for(int y=-1;y<=1;y++){for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));vec2 o=h2(i+g);o=.5+.42*sin(tm+6.2831*o);float d=length(g+o-f);if(d<d1){d2=d1;d1=d;}else if(d<d2){d2=d;}}}return d2-d1;}
float caustic(vec2 q,float tm){vec2 w=q+.35*vec2(fbm(q*.9+tm*.05),fbm(q*.9-tm*.04+3.));return pow(1.-smoothstep(0.,.14,edges(w,tm*.55)),3.);}
void main(){vec2 q=sp();vec3 c=ground(uv);
float k=caustic(q*3.4,t*.5);float k2=caustic(q*5.6+9.,t*.42);
float patch=.6+.4*smoothstep(.3,.75,fbm(q*1.3+vec2(t*.015,-t*.01)));
vec3 lit=mix(cc,vec3(1.),.6);c=mix(c,c*.95,.5*(1.-patch));c+=lit*(k*.5+k2*.22)*patch*mix(.16,.22,dk);gl_FragColor=vec4(c,1.);}`,

  nocturne: `
float stars(vec2 q,float scale,float tm){vec2 g=q*scale;vec2 i=floor(g),f=fract(g)-.5;float r=h1(i);vec2 o=vec2(h1(i+3.1),h1(i+7.7))-.5;float d=length(f-o*.7);float tw=.5+.5*sin(tm*(.8+r*2.2)+r*40.);return step(.8,r)*smoothstep(.07,0.,d)*tw;}
void main(){vec2 q=sp();vec3 c=ground(uv);
float s=stars(q,42.,t)+stars(q+11.,24.,t*.8)*1.3;c+=mix(cc,vec3(1.),.7)*s*mix(.35,.95,dk)*smoothstep(.2,.75,uv.y);
vec3 au=vec3(0.);for(int i=0;i<3;i++){float fi=float(i);
float y0=.56+.08*fi+.05*sin(q.x*1.3+t*.09+fi*2.1)+.08*(fbm(vec2(q.x*.8+fi*3.,t*.025))-.5);float d=uv.y-y0;
float band=smoothstep(-.025,.0,d)*exp(-max(d,0.)*(7.-fi*1.5));float rays=.45+.55*fbm(vec2(q.x*16.+fi*7.+t*.05,uv.y*1.5+t*.02));
vec3 hue=mix(vec3(.3,1.,.68),vec3(.66,.5,1.),smoothstep(.0,.35,d)+fi*.25);au+=hue*band*rays*(.75-.18*fi);}
c+=mix(au*.35,au,dk)*mix(.55,.7,dk)*mix(vec3(1.),cc*1.4,.25*(1.-dk));gl_FragColor=vec4(c,1.);}`,

  dawn: `
void main(){vec2 q=sp();vec3 c=ground(uv);vec2 sun=vec2(res.x/res.y*.84,1.02);vec2 d=q-sun;float r=length(d);
float breathe=.94+.06*sin(t*.3);c=mix(c,mix(cc,vec3(1.,.9,.74),.5),smoothstep(1.3*breathe,0.,r)*mix(.42,.38,dk));
c+=vec3(1.,.93,.8)*smoothstep(.2*breathe,.0,r)*mix(.12,.2,dk);
float ang=atan(d.y,d.x);float rays=pow(max(0.,sin(ang*9.+t*.03+fbm(vec2(ang*2.,t*.04))*2.)),3.)*smoothstep(1.5,.15,r)*(.6+.4*fbm(vec2(r*3.-t*.05,ang)));
c+=vec3(1.,.94,.84)*rays*mix(.09,.06,dk);
float cl=fbm(vec2(q.x*1.6+t*.012,uv.y*7.));c=mix(c,mix(ca,cc,.6),smoothstep(.5,.85,cl)*smoothstep(.75,.2,uv.y)*.3);gl_FragColor=vec4(c,1.);}`,

  ember: `
float sparks(vec2 q,float sc,float sp,float tm){vec2 g=q*vec2(sc,sc*.6)+vec2(0.,-tm*sp);vec2 i=floor(g),f=fract(g)-.5;float r=h1(i);vec2 o=vec2(h1(i+5.3)-.5,h1(i+1.9)-.5)*.6+vec2(sin(tm*.8+r*30.)*.14,0.);float d=length(f-o);float fl=.55+.45*sin(tm*3.+r*50.);return step(.72,r)*(smoothstep(.08,0.,d)+.35*smoothstep(.22,0.,d))*fl;}
void main(){vec2 q=sp();vec3 c=ground(uv);float s=sparks(q,7.,.33,t)+sparks(q+3.,11.,.21,t)*.75+sparks(q+7.,16.,.14,t)*.5;
vec3 warm=mix(cc,vec3(1.,.7,.4),.6);c+=warm*s*mix(.55,.95,dk)*smoothstep(1.05,.05,uv.y);
float f=fbm(vec2(q.x*2.2,uv.y*2.6-t*.16));c=mix(c,warm,smoothstep(.42,0.,uv.y)*f*mix(.4,.5,dk));gl_FragColor=vec4(c,1.);}`,

  moss: `
float flecks(vec2 q,float sc,float tm){vec2 g=q*sc;vec2 i=floor(g);float best=0.;for(int y=-1;y<=1;y++){for(int x=-1;x<=1;x++){vec2 cl=i+vec2(float(x),float(y));float r=h1(cl);vec2 o=vec2(h1(cl+2.3),h1(cl+5.1))+.16*vec2(sin(tm*.45+r*20.),cos(tm*.37+r*13.));vec2 d=g-(cl+o);d=mat2(.8,-.6,.6,.8)*d;d.x*=1.4+.8*r;float s=.16+.14*r+.03*sin(tm*.7+r*9.);best=max(best,smoothstep(s,-s*.3,length(d))*step(.45,r)*(.55+.45*h1(cl+9.)));}}return best;}
void main(){vec2 q=sp();vec3 c=ground(uv);vec2 w=q+.08*vec2(sin(t*.21+q.y*3.),cos(t*.17+q.x*2.));
float shade=smoothstep(.35,.7,fbm(w*1.7+vec2(t*.01,0.)));float f=flecks(w,4.2,t)*shade+flecks(w+3.,7.,t*1.1)*.55*shade;
c=mix(c,c*mix(.92,.8,dk),(1.-shade)*.5);c+=mix(cc,vec3(1.,.96,.78),.5)*f*mix(.5,.5,dk);gl_FragColor=vec4(c,1.);}`,

  blossom: `
void main(){vec2 q=sp();vec3 c=ground(uv);vec2 w=q*2.2;w+=.38*vec2(sin(w.y*1.9+t*.07),cos(w.x*1.5-t*.06));w+=.22*vec2(fbm(w*1.1+t*.03),fbm(w*1.1-t*.025+4.));
float ph=w.x*3.1+w.y*4.3+sin(w.y*1.3+t*.05)*1.8;float band=sin(ph);float slope=cos(ph);
float shade=.5+.5*band;vec3 deep=mix(cb,c,.45)*mix(.93,.78,dk);vec3 bright=mix(c,mix(cc,vec3(1.),.25),.45);
c=mix(deep,bright,smoothstep(.0,1.,shade));c+=vec3(1.,.95,.97)*pow(max(slope,0.),6.)*pow(shade,2.)*mix(.2,.12,dk);gl_FragColor=vec4(c,1.);}`,
};

// The scene's three tones, as the page's theme has them now.
function tones(scene: LivingScene): [number[], number[], number[]] {
  const cs = getComputedStyle(document.documentElement);
  const read = (k: string) => {
    const probe = cs.getPropertyValue(`--wp-plus-${scene}-${k}`).trim();
    return hexRgb(probe) ?? [0.5, 0.5, 0.5];
  };
  return [read("a"), read("b"), read("c")];
}

function hexRgb(hex: string): number[] | null {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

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
  const uRes = u("res"), uT = u("t"), uA = u("ca"), uB = u("cb"), uC = u("cc"), uDk = u("dk");
  const setTones = () => {
    const [a, b, c] = tones(scene);
    gl.uniform3fv(uA, a);
    gl.uniform3fv(uB, b);
    gl.uniform3fv(uC, c);
    gl.uniform1f(uDk, dark() ? 1 : 0);
  };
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

// How many of the screen's pixels a scene is drawn at: sunlight on water has fine lines and wants a little more.
const SHARPNESS: Record<LivingScene, number> = { lagoon: 0.5, nocturne: 0.5, dawn: 0.32, ember: 0.42, moss: 0.36, blossom: 0.36 };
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
    // The tones follow the app into dark and back.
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
