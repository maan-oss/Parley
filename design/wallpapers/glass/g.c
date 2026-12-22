// Run (each line of set.txt is one picture: name, kind, phase, night, five colours):
//   gcc -O3 -march=native -ffast-math -fopenmp g.c -o g -lm && ./g out.ppm <kind> <phase> <night> <c0> .. <c4>
// Glass wallpapers: ribbed glass, stacked sheets, folded light and overlapping rounds over soft colour. gcc -O3 -march=native -ffast-math
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#define W 1440
#define H 2560
typedef struct{float r,g,b;}C;
static C mix(C a,C b,float t){t=t<0?0:t>1?1:t;return (C){a.r+(b.r-a.r)*t,a.g+(b.g-a.g)*t,a.b+(b.b-a.b)*t};}
static float ss(float a,float b,float x){float t=(x-a)/(b-a);t=t<0?0:t>1?1:t;return t*t*(3-2*t);}
static float lin(int v){float c=v/255.f;return c<=.04045f?c/12.92f:powf((c+.055f)/1.055f,2.4f);}
static C hex(unsigned h){return (C){lin(h>>16&255),lin(h>>8&255),lin(h&255)};}
static float enc(float c){c=c<0?0:c>1?1:c;return c<=.0031308f?c*12.92f:1.055f*powf(c,1/2.4f)-.055f;}
static C P[5];
// Soft pools of colour: smooth weights, so there is never an edge or a muddy seam.
static C field(float x,float y,float ph){
  static const float px[5]={.12f,.92f,.45f,.05f,.95f},py[5]={.05f,.22f,.52f,.86f,.98f};
  x+=.10f*sinf(y*3.1f+ph)+.04f*sinf(y*7.3f+ph*2);y+=.08f*sinf(x*4.2f+ph*1.7f);
  float s=0;C o={0,0,0};
  for(int i=0;i<5;i++){float dx=x-px[i],dy=(y-py[i])*1.25f;float w=expf(-(dx*dx+dy*dy)*6.2f)+.002f;s+=w;o.r+=P[i].r*w;o.g+=P[i].g*w;o.b+=P[i].b*w;}
  return (C){o.r/s,o.g/s,o.b/s};
}
static float DARK=0;
// By night the light on the glass is the glass's own colour, brighter, not white: white turns every dark pane grey.
static C lit(C c,float a){if(a<=0)return mix(c,(C){0,0,0},-a);if(!DARK)return mix(c,(C){1,1,1},a);
  float m=fmaxf(c.r,fmaxf(c.g,c.b))+1e-4f;float g=.62f/m;C t={c.r*g*.86f+.06f,c.g*g*.86f+.06f,c.b*g*.86f+.06f};return mix(c,t,a*.8f);}
static C shade(int kind,float x,float y,float ph,float dark){ // x 0..1, y 0..1
  float ar=(float)H/W;
  if(kind==0){ // ribbed glass: each rib bends what is behind it, with a bright shoulder and a soft valley
    float n=11,u=x*n,f=u-floorf(u),c=f-.5f;
    float bend=c*2;float off=bend*bend*bend*.16f+bend*.05f;
    C k=field(x+off,y+.02f*sinf(floorf(u)*1.7f+ph),ph);
    float edge=expf(-powf((f-.09f)/.045f,2)),valley=expf(-powf((f-1.f)/.09f,2))+expf(-powf(f/.05f,2))*.7f;
    k=lit(k,edge*(dark?.10f:.34f));k=lit(k,-valley*(dark?.34f:.10f));
    return k;
  }
  if(kind==1){ // stacked sheets, each a clear pane over the last: a bright rim, light falling away under it
    C k=field(x,y,ph);
    for(int i=0;i<6;i++){
      float t=i/5.f;
      float e=.13f+t*.76f+.085f*sinf(x*(2.2f+.35f*i)+ph+i*1.35f)+.035f*sinf(x*5.1f-ph+i*2.1f)-.10f*(x-.5f)*(i%2?1:-1);
      float d=(y-e)*ar;
      float sh=expf(-fmaxf(-d,0)/.10f)*(d<0);k=lit(k,-sh*(dark?.30f:.10f));
      if(d>0){C g=field(x*.8f+.1f+.12f*t,1-y*.9f+.05f*i,ph+i*.9f);k=mix(k,g,.50f);
        k=lit(k,(dark?.10f:.30f)*expf(-d/.16f));}
      float rim=expf(-powf(d/.0032f,2));k=lit(k,rim*(dark?.34f:.62f));
    }
    return k;
  }
  if(kind==2){ // folded light: long soft pleats running up the screen
    float a=x*1.15f+.22f*sinf(y*2.3f+ph)+.09f*sinf(y*5.2f+ph*1.9f);
    float v=a*4.4f+.9f*sinf(y*1.7f-ph)+.35f*sinf(a*6+ y*3);
    float f=v-floorf(v);
    float fall=powf(f,1.7f);
    C k=field(a*.8f+.1f,y*.85f+.12f*sinf(a*5+ph),ph+floorf(v)*.23f);
    float e=ss(0,.035f,f)*ss(1.f,.985f,f);
    k=lit(k,(dark?.16f:.40f)*fall*e);k=lit(k,-(dark?.46f:.13f)*expf(-f/.22f)*e);
    float edge=expf(-powf((f-.985f)/.012f,2));k=lit(k,edge*(dark?.22f:.38f));
    // The seam itself is blended across a pixel or two rather than cut.
    return k;
  }
  // overlapping rounds of clear glass: each magnifies what is behind it and catches light on its rim
  C k=field(x,y,ph);
  static const float cx[6]={.18f,.88f,.42f,.98f,.08f,.66f},cy[6]={.10f,.27f,.46f,.64f,.80f,.96f},cr[6]={.36f,.42f,.30f,.34f,.44f,.36f};
  for(int i=0;i<6;i++){
    float dx=x-cx[i]-.03f*sinf(ph+i),dy=(y-cy[i])*ar,r=cr[i]*(1+.08f*sinf(ph*2+i*1.9f)),d=sqrtf(dx*dx+dy*dy)/r;
    if(d>1){k=lit(k,-(dark?.26f:.07f)*expf(-(d-1)/.10f)*ss(-.6f,.9f,dy/(d*r)));continue;}
    float z=d*d*d*d;C g=field(x-dx*z*.95f+.05f*i*.3f,y-dy/ar*z*.95f,ph+i*.55f);
    k=mix(k,g,.72f);
    float li=ss(.9f,-.9f,(dy+dx*.6f)/(d*r+1e-4f));
    k=lit(k,(dark?.10f:.24f)*(1-ss(-r,r*.5f,dy)));
    k=lit(k,(dark?.42f:.72f)*expf(-powf((d-.993f)/.0065f,2))*(.25f+.75f*li));
    k=lit(k,(dark?.12f:.20f)*expf(-powf((d-1)/.085f,2))*(1-li));
  }
  return k;
}
int main(int c,char**v){ // out kind phase dark p0..p4 [scale]
  int kind=atoi(v[2]);float ph=atof(v[3]),dark=atof(v[4]);DARK=dark;for(int i=0;i<5;i++)P[i]=hex(strtoul(v[5+i],0,16));
  int q=c>10?atoi(v[10]):1,w=W/q,h=H/q;unsigned char*o=malloc(w*h*3);unsigned s=7;
  #pragma omp parallel for schedule(dynamic,16)
  for(int y=0;y<h;y++){unsigned s=y*7919+13;for(int x=0;x<w;x++){C a={0,0,0};
    for(int j=0;j<3;j++)for(int i=0;i<3;i++){C k=shade(kind,(x+(i+.5f)/3)/w,(y+(j+.5f)/3)/h,ph,dark);a.r+=k.r;a.g+=k.g;a.b+=k.b;}
    float n[3]={a.r/9,a.g/9,a.b/9};s=s*1664525+1013904223;float z=((s>>8&1023)/1023.f-.5f)*2.6f;
    for(int m=0;m<3;m++){float e=enc(n[m])*255+z;o[(y*w+x)*3+m]=e<0?0:e>255?255:(int)(e+.5f);}}}
  FILE*f=fopen(v[1],"wb");fprintf(f,"P6 %d %d 255\n",w,h);fwrite(o,1,w*h*3,f);fclose(f);return 0;}
