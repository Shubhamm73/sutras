"""Light for a story. One hue in, a small dark-to-bright ramp out; shapes decide where the light falls.
Everything is worked out as brightness (0..1) first, then coloured, so black stays black and nothing turns grey."""
import numpy as np, io, cairosvg
from PIL import Image
from scipy.ndimage import gaussian_filter as gf, zoom, map_coordinates as mc
S=1.6; W=412
def grid(H):
    h,w=int(H*S),int(W*S);y,x=np.mgrid[0:h,0:w];return (x+.5)/S,(y+.5)/S
def ok2lin(L,a,b):
    l=(L+.3963377774*a+.2158037573*b)**3;m=(L-.1055613458*a-.0638541728*b)**3;s=(L-.0894841775*a-1.291485548*b)**3
    return np.stack([4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s],-1)
def lin2ok(r,g,b):
    l=np.cbrt(.4122214708*r+.5363325363*g+.0514459050*b);m=np.cbrt(.2119034982*r+.6806995451*g+.1073969566*b);s=np.cbrt(.0883024619*r+.2817188376*g+.6299787005*b)
    return .2104542553*l+.7936177850*m-.0040720468*s,1.9779984951*l-2.4285922050*m+.4505937099*s,.0259040371*l+.7827717662*m-.8086757660*s
def srgb(x):
    x=np.clip(x,0,1);return np.where(x<=.0031308,12.92*x,1.055*x**(1/2.4)-.055)
def lin(x): return np.where(x<=.04045,x/12.92,((x+.055)/1.055)**2.4)
def hexok(h):
    r,g,b=[lin(np.float64(int(h[i:i+2],16)/255)) for i in (1,3,5)];L,a,b=lin2ok(r,g,b);return L,np.hypot(a,b),np.degrees(np.arctan2(b,a))%360
# hue drift: light leans to a neighbouring colour as it fades, the way a real glow does
def drift(h):
    if h>=330 or h<30: return h-10     # reds go to wine
    if h<75: return h-26               # corals and ambers go to a deep red
    if h<120: return h-20              # yellows go to amber and brown
    if h<190: return h+14              # greens go to deep sea green
    return h+14                        # blues go to ink
def colour(I,hexc,core=None):
    L,C,h=hexok(hexc);h2=drift(h)
    T=[(0,0,0,h2),(.04,.045,C*.10,h2),(.12,.135,C*.32,h2),(.30,.27,C*.62,h2+(h-h2)*.25),(.55,.45,C*.95,h2+(h-h2)*.6),(.78,L,C*1.02,h),(1,min(.96,L+.24),C*.5,h+ (h-h2)*.15)]
    t=[q[0] for q in T];I=np.clip(I,0,1)
    LL=np.interp(I,t,[q[1] for q in T]);a=np.interp(I,t,[q[2]*np.cos(np.radians(q[3])) for q in T]);b=np.interp(I,t,[q[2]*np.sin(np.radians(q[3])) for q in T])
    return np.clip(ok2lin(LL,a,b),0,1)
def fbm(H,sx,sy,seed,oct=4):
    rng=np.random.default_rng(seed);h,w=int(H*S),int(W*S);o=np.zeros((h,w));amp=1;tot=0
    for k in range(oct):
        ny,nx=int(H/sy*2**k)+4,int(W/sx*2**k)+4;g=rng.random((ny,nx));Y,X=np.mgrid[0:h,0:w]
        o+=amp*mc(g,[Y/h*(ny-3)+1,X/w*(nx-3)+1],order=3,mode='nearest');tot+=amp;amp*=.5
    o/=tot;return (o-o.min())/(o.max()-o.min())
def mask(svg,H):
    p=cairosvg.svg2png(bytestring=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{int(W*S)}" height="{int(H*S)}">{svg}</svg>'.encode())
    return np.asarray(Image.open(io.BytesIO(p)).convert('RGBA'))[...,3]/255.
def halo(X,Y,cx,cy,r,p=1.2,ax=1,ay=1): return 1/(1+(((X-cx)/ax)**2+((Y-cy)/ay)**2)/r**2)**p
def rays(I,cx,cy,n=36,L=.5):
    """light streaming out from (cx,cy), cut by whatever stands in front of it"""
    h,w=I.shape;Y,X=np.mgrid[0:h,0:w].astype(float);cx*=S;cy*=S;o=np.zeros_like(I);ws=0
    for k in range(n):
        f=1-L*k/n;wt=(1-k/n);o+=wt*mc(I,[cy+(Y-cy)*f,cx+(X-cx)*f],order=1,mode='constant');ws+=wt
    return o/ws
def edge(X,Y,H,t=60,b=60,s=0):
    e=np.clip(Y/t,0,1)*np.clip((H-Y)/b,0,1)
    if s: e=e*np.clip(X/s,0,1)*np.clip((W-X)/s,0,1)
    return e*e*(3-2*e)
def save(rgb,name,q=88,grain=.012,seed=1):
    rng=np.random.default_rng(seed);v=srgb(rgb);n=rng.normal(0,1,v.shape[:2])[...,None]
    m=v.max(-1,keepdims=True);v=v+n*grain*np.clip(m*3,0,1)**.8*(1-.5*m)+(rng.random(v.shape)-.5)/255*np.clip(m*60,0,1)
    im=Image.fromarray((np.clip(v,0,1)*255+.5).astype('uint8'));im.save(name,quality=q,method=6) if name.endswith('webp') else im.save(name);return im

def soft(x,top=.5): return top*(1-np.exp(-x/top))          # light never flattens into a plate, it eases to a ceiling
def glow(b,reach=1.,top=.5):
    """a long-tailed glow: many blurs, each wider and weaker, so there is no visible edge"""
    a=b.mean()*b.size/S/S; o=sum(gf(b,s*S/1.6*reach)*w for s,w in ((10,.30),(24,.42),(52,.62),(100,.9),(170,1.1))); return soft(o,top)
