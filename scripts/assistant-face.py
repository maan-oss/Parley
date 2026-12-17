# Parley AI's face: hand-drawn ink lines baked into path data (a gentle wobble along each line, as a marker drawn by hand),
# so the website (SVG) and the app (Compose) draw the same picture. Prints a JSON of the paths.
import math, json, random, re, sys
random.seed(7)

def cubic(p0,p1,p2,p3,t):
    u=1-t
    return (u**3*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t**3*p3[0], u**3*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t**3*p3[1])

def parse(d):
    toks=re.findall(r'[MCLZ]|-?\d*\.?\d+',d)
    i=0; cmd=None; pts=[]; cur=None; start=None
    segs=[]
    while i<len(toks):
        t=toks[i]
        if t in 'MCLZ': cmd=t; i+=1
        if cmd=='M':
            cur=(float(toks[i]),float(toks[i+1])); start=cur; i+=2
        elif cmd=='C':
            a=(float(toks[i]),float(toks[i+1])); b=(float(toks[i+2]),float(toks[i+3])); c=(float(toks[i+4]),float(toks[i+5])); i+=6
            segs.append(('C',cur,a,b,c)); cur=c
        elif cmd=='L':
            a=(float(toks[i]),float(toks[i+1])); i+=2; segs.append(('L',cur,a)); cur=a
        elif cmd=='Z':
            if start and cur!=start: segs.append(('L',cur,start))
            cur=start
    return segs

def sample(segs, step=1.2):
    pts=[]
    for s in segs:
        if s[0]=='C':
            p0,p1,p2,p3=s[1:]
            L=sum(math.dist(cubic(p0,p1,p2,p3,k/20),cubic(p0,p1,p2,p3,(k+1)/20)) for k in range(20))
            n=max(2,int(L/step))
            for k in range(n): pts.append(cubic(p0,p1,p2,p3,k/n))
        else:
            a,b=s[1:]; n=max(2,int(math.dist(a,b)/step))
            for k in range(n): pts.append((a[0]+(b[0]-a[0])*k/n, a[1]+(b[1]-a[1])*k/n))
    return pts

def wobble(pts, amp=0.45, closed=True):
    n=len(pts)
    # low-frequency noise: a few random sine waves along the line
    waves=[(random.uniform(1.5,4.5), random.uniform(0,6.28), random.uniform(0.4,1.0)) for _ in range(3)]
    out=[]
    for i,p in enumerate(pts):
        a=pts[i-1] if (i>0 or closed) else p; b=pts[(i+1)%n] if (i<n-1 or closed) else p
        dx,dy=b[0]-a[0],b[1]-a[1]; L=math.hypot(dx,dy) or 1
        nx,ny=-dy/L,dx/L
        t=i/n
        off=amp*sum(w*math.sin(f*2*math.pi*t+ph) for f,ph,w in waves)/1.8
        out.append((p[0]+nx*off,p[1]+ny*off))
    return out

def smooth(pts, closed=True):
    # midpoints with quadratic curves through the sampled points
    f=lambda v: f"{v:.2f}".rstrip('0').rstrip('.')
    n=len(pts)
    if closed:
        m=[((pts[i][0]+pts[(i+1)%n][0])/2,(pts[i][1]+pts[(i+1)%n][1])/2) for i in range(n)]
        d=f"M{f(m[-1][0])} {f(m[-1][1])}"
        for i in range(n): d+=f"Q{f(pts[i][0])} {f(pts[i][1])} {f(m[i][0])} {f(m[i][1])}"
        return d+"Z"
    d=f"M{f(pts[0][0])} {f(pts[0][1])}"
    for i in range(1,n-1):
        mx,my=(pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2
        d+=f"Q{f(pts[i][0])} {f(pts[i][1])} {f(mx)} {f(my)}"
    return d+f"L{f(pts[-1][0])} {f(pts[-1][1])}"

def drawn(d, closed, amp=0.45, step=1.2):
    return smooth(wobble(sample(parse(d),step),amp,closed),closed)

BUBBLE="M50 17C71.5 15.7 86.3 28.6 85.8 45.4C85.3 61.8 71.2 73.6 51.4 73.4C45.6 73.3 40.2 72.4 35.4 70.3L21.2 79.8C19.9 80.6 18.8 79.8 19.4 78.5L24.6 66.6C17.6 60.8 14.2 53.5 14.4 45.2C14.8 28.8 29.6 17.8 50 17Z"
CURL="M48.6 17C47.2 11.4 49.8 7.6 54 7.9C57.6 8.2 58.6 11.8 56.2 13.6C54.6 14.8 52.6 13.8 53 12.2"
SMILE="M42.4 57.2C46.8 61.2 53.6 61.2 58 57.2"
HAPPY_L="M35.6 47.6C37.7 42.9 42.5 42.9 44.6 47.6"
HAPPY_R="M55.4 47.6C57.5 42.9 62.3 42.9 64.4 47.6"
out={
 "bubble": drawn(BUBBLE,True,0.5),
 "curl": drawn(CURL,False,0.3,0.8),
 "smile": drawn(SMILE,False,0.25,0.8),
 "happyL": drawn(HAPPY_L,False,0.2,0.8),
 "happyR": drawn(HAPPY_R,False,0.2,0.8),
}
json.dump(out,sys.stdout,indent=1)

