"""Puts a scene together from a few words: a place, a thing, a light. No hand-tuning per post.
scene('id', dict(p='water', t='steamer', c='river')) -> site/img/x-<id>-N.webp and one list of layers for the page."""
import sys,os,json,re,hashlib
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.dirname(HERE))
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as gf, map_coordinates as mc
import light as Lt
from light import colour,fbm,soft,srgb,lin,halo
PRE='x';S=1.6;W=412;H=300;OV=34          # picture scale; the frame; spare width each side for the sideways camera
Lt.S=S
P=HERE+'/lib/p/';OUT=HERE+'/../site/img/'
# ---------- the lights: a colour has a name and a reason ----------
LIGHT=dict(sun='#F6B53C',dawn='#F2A07A',dusk='#F08A62',ember='#E8703A',flame='#F2934A',lamp='#EFB765',gold='#D9A441',brass='#C99A5B',copper='#D98552',
 river='#46B3AC',sea='#2F93C9',ice='#9CCBE0',rain='#7E9FB8',steel='#BFD3D9',moon='#C9D2E6',leaf='#7FB04A',moss='#8FA05A',glass='#58B98F',
 rose='#DE7F92',plum='#B07AA6',brick='#C9614A',red='#E0463C',green='#3FC58F',violet='#9A8AD0',paper='#E3CDA4',grey='#8E8B86')
_c={}
def piece(n):
    if n not in _c:
        j=json.load(open(P+n+'.json'));im=Image.open(P+n+'.png');a=np.asarray(im.convert('RGBA')).astype(float)/255 if im.mode!='I;16' else None;_c[n]=(a,j)
    return _c[n]
def grid(h=None,w=W+2*OV): 
    h=h or H
    y,x=np.mgrid[0:int(h*S),0:int(w*S)];return (x+.5)/S-OV,(y+.5)/S
Lt.W=W+2*OV
def noise(sx,sy,seed,o=4): return fbm(H,sx,sy,seed,o)
def put(can,n,x,y,u,flip=False,a=1.):
    """draws piece n with its own zero point at (x,y) css px, u px for one unit; can = (lum, alpha) arrays"""
    arr,j=piece(n);w,h=j['w']*u,j['h']*u;pw,ph=max(1,round(w*S)),max(1,round(h*S))
    im=Image.fromarray((arr*255).astype('uint8')).resize((pw,ph),3);q=np.asarray(im).astype(float)/255
    if flip:q=q[:,::-1]
    x0=x+(j['x0']*u if not flip else -(j['x0']+j['w'])*u);y0=y-(j['z0']+j['h'])*u
    X0,Y0=round((x0+OV)*S),round(y0*S);L,A=can;hh,ww=L.shape;a0,b0=max(0,Y0),max(0,X0);a1,b1=min(hh,Y0+ph),min(ww,X0+pw)
    if a1<=a0 or b1<=b0:return
    s=q[a0-Y0:a1-Y0,b0-X0:b1-X0];al=s[...,3]*a;lu=s[...,:3].mean(-1);L[a0:a1,b0:b1]=L[a0:a1,b0:b1]*(1-al)+lu*al;A[a0:a1,b0:b1]=1-(1-A[a0:a1,b0:b1])*(1-al)
def blank(h=None):
    h=h or H;return np.zeros((int(h*S),int((W+2*OV)*S))),np.zeros((int(h*S),int((W+2*OV)*S)))
def rgba(I,A,hexc):
    c=srgb(colour(np.clip(I,0,1),hexc));return np.dstack([c,np.clip(A,0,1)])
class Scene:
    def __init__(s,id,hexc): s.id=id;s.hex=hexc;s.L=[];s.n=0
    def add(s,I,A=None,z='',mv=None,origin=None,hexc=None,q=80,crop=True,rgb=None):
        """mv = (from, to[, middle]) transforms, plus options {r:range, o:(from,to) opacity, s:still}"""
        hexc=hexc or s.hex;h,w=I.shape if rgb is None else rgb.shape[:2];x0=y0=0;x1,y1=w,h
        if A is not None and crop:
            ys,xs=np.where(A>.008)
            if not len(ys):return
            y0,y1,x0,x1=max(0,ys.min()-2),min(h,ys.max()+3),max(0,xs.min()-2),min(w,xs.max()+3)
        c=srgb(colour(I[y0:y1,x0:x1],hexc)) if rgb is None else rgb[y0:y1,x0:x1]
        rg=np.random.default_rng(s.n+7);m=c.max(-1,keepdims=True);c=c+rg.normal(0,1,c.shape[:2])[...,None]*.012*np.clip(m*3,0,1)**.8*(1-.5*m)
        f=f'{PRE}-{s.id}-{s.n}.webp';s.n+=1;c=(np.clip(c,0,1)*255+.5).astype('uint8')
        if A is None: Image.fromarray(c).save(OUT+f,quality=q+4,method=4)
        else: Image.fromarray(np.dstack([c,(np.clip(A[y0:y1,x0:x1],0,1)*255+.5).astype('uint8')]),'RGBA').save(OUT+f,quality=q,alpha_quality=80,method=4)
        d=dict(f=f,b=[round(x0/S-OV,1),round(y0/S,1),round((x1-x0)/S,1),round((y1-y0)/S,1)]);
        if z:d['z']=z
        if mv:
            d['a'],d['e']=mv[0],mv[1]
            if len(mv)>2 and isinstance(mv[2],str):d['m']=mv[2]
            o=mv[-1] if isinstance(mv[-1],dict) else {};d.update(o)
        if origin:d['og']=[round((origin[0]+OV-x0/S)/((x1-x0)/S)*100,1),round((origin[1]-y0/S)/((y1-y0)/S)*100,1)]
        s.L.append(d)
tx=lambda v:f'translate({v}%,0)' # % of the frame width, see .l in the css (--w)
def T(x=0,y=0,r=0,k=1):
    o=f'translate3d({x}cqw,{y}cqw,0)'
    if r:o+=f' rotate({r}deg)'
    if k!=1:o+=f' scale({k})'
    return o
def N0(sd): return noise(190,46,sd%9+4)
def ease(X,Y,t=70,b=54,h=None,lx=W/2):
    h=h or H
    d=((X-lx)/260)**2;e=np.clip((Y-46*d)/(t+34),0,1)*np.clip((h-Y-16*d)/b,0,1);return e*e*(3-2*e)
# ---------- where light meets ground ----------
def mirror(I,road,wob,reach,amt,seed=3,blur=(7,2.2)):
    X,Y=grid();d=np.clip(Y-road,0,None);n=noise(60,6,seed)-.5;n2=noise(90,3.2,seed+1)
    yy=(2*road-Y+n*wob*2)*S;xx=(X+OV+n*(2+d*.22)*wob*.6)*S;r=mc(I,[np.clip(yy,0,I.shape[0]-1),np.clip(xx,0,I.shape[1]-1)],order=1)
    r=.55*r+.45*gf(r,blur);return r*(.35+.85*n2)*np.clip(1-d/reach,0,1)*amt*(Y>=road)
def under(A,road,wob,reach,k):  # the dark mirror image a standing thing leaves on wet ground
    X,Y=grid();d=np.clip(Y-road,0,None);n=noise(60,6,3)-.5
    yy=(2*road-Y+n*wob*2)*S;xx=(X+OV+n*(2+d*.2)*wob*.6)*S;r=mc(A,[np.clip(yy,0,A.shape[0]-1),np.clip(xx,0,A.shape[1]-1)],order=1);return gf(r,(1.6,.8))*np.clip(1-d/reach,0,1)*k*(Y>=road)
def ridge(base,amp,seed,sx=150):
    n=noise(sx,400,seed,5)[40];n=(n-n.mean())/(np.ptp(n)+1e-6);X,Y=grid();return np.clip((Y-(base-amp*(n+.35))[None,:])*S+.5,0,1)
# ---------- the places ----------
class Place: pass
def place(name,sd,lx,ly,kind):
    """returns brightness of the back layer, far layers [(I,A,speed)], near layers, ground line and how it mirrors"""
    X,Y=grid();o=Place();o.gr=214;o.mir=(5,86,.95);o.far=[];o.near=[];o.top=70;r=np.random.default_rng(sd);N=noise(230,20,sd%50+1)
    G=lambda r0,p=1.,ax=1.35,ay=1.05,k=1.:soft(halo(X,Y,lx,ly,r0,p,ax=ax,ay=ay)*k,1.02)
    if name=='water':
        o.gr=202;I=G(54,.98,2.0,1.1,1.5)*(.70+.42*N);o.mir=(8,100,1.1)
    elif name=='night':
        o.gr=222;I=soft(G(46,.72,1.9,1.5,1.05)+.55*halo(X,Y,W/2,214,70,1.1,ax=2.2,ay=.8),.9)*(.72+.4*N);o.mir=(5,70,.8)
        st=np.zeros_like(I);ys=r.integers(0,int(180*S),60);xs=r.integers(0,I.shape[1],60);st[ys,xs]=r.uniform(.3,1,60);I=np.maximum(I,gf(st,.75)*3.2)
    elif name=='space':
        o.gr=None;I=G(60,1.0,1.2,1.2,.8)*(.55+.6*noise(170,120,sd%40+2));st=np.zeros_like(I);n=190;ys=r.integers(0,I.shape[0],n);xs=r.integers(0,I.shape[1],n);st[ys,xs]=r.uniform(.15,1,n)**2;I=np.maximum(I,gf(st,.7)*3.4)
    elif name in('hills','desert'):
        o.gr=226;I=G(62,.95,2.0,1.15,1.6)*(.72+.4*N);o.mir=None;sx=dict(hills=95,desert=210)[name]
        for b,a,h,v in((176,54,.52,.30),(200,44,.26,.62)) if name=='hills' else((186,34,.48,.3),(208,26,.24,.6)):
            A=ridge(b,a,sd%30+int(h*100),sx);o.far.append((h*(.35+.65*G(90,.9,2,1.2,1.4))*(.9+.2*N)*np.clip(1.15-(Y-b)/120,0,1),A,v))
        o.ground=ridge(232,8,sd%20+3,240)
    elif name=='city':
        o.gr=216;I=G(66,.92,2.0,1.2,1.5)*(.7+.42*N);o.mir=(4,80,.95)
        for u,h,v,dx in((21,.46,.25,-70),(30,.22,.6,-130)):
            c=blank();put(c,'skyline',dx-r.uniform(0,60),o.gr,u);put(c,'skyline',dx+13.4*u-r.uniform(0,40),o.gr,u,True);
            lum=np.where(c[0]/np.maximum(c[1],.01)>.6,.75*(h<.4)+.5*(h>=.4),0);o.far.append((np.maximum(h*(.3+.7*G(100,.9,2,1.3,1.4)),lum*c[1]),c[1],v))
    elif name=='street':
        o.gr=222;I=G(46,1.0,1.1,1.3,1.5)*(.72+.4*N);o.mir=(4,76,1.05);c=blank()
        for i in range(5): k=.42**(i*.5);put(c,'lamp-post',lx-(lx+26)*k,o.gr-2*i,48*k);put(c,'lamp-post',lx+(W-lx+26)*k,o.gr-2*i,48*k,True)
        g=np.where(c[0]/np.maximum(c[1],.01)>.55,.92,.05);bl=gf((g>.5)*c[1],6)*5;I=np.maximum(I,np.clip(gf((g>.5)*c[1],14)*9,0,.6));o.far.append((np.maximum(g*c[1],bl*.0),c[1],.5))
    elif name=='room':
        o.gr=236;x0,x1,y0,y1=lx-78,lx+78,40,186;pane=(X>x0)&(X<x1)&(Y>y0)&(Y<y1);bar=(np.abs(X-lx)<2.2)|(np.abs(Y-(y0+58))<2)|(np.abs(X-lx+39)<1.3)|(np.abs(X-lx-39)<1.3)
        inn=.62+.30*halo(X,Y,lx+20,70,90,1)-.1*(Y-y0)/150+.10*(N-.5);I=np.where(pane&~bar,inn,0);air=gf(I,40)*1.1;d=Y-o.gr
        sk=(X-lx)-(d*1.1);fl=(d>0)*(np.abs(sk)<78+d*.9)*(np.abs(np.mod(sk+0,39+d*.45)-(39+d*.45)/2)>-1);f=gf(((d>4)&(np.abs(sk)<74+d*.9)&(np.abs(sk)>2+d*.05)).astype(float),(2.2,3))*.44*np.exp(-np.clip(d,0,None)/46)
        I=np.maximum(np.maximum(I,np.clip(air,0,.30)*(I==0)),f);o.mir=None;o.top=34
    elif name=='hall':
        o.gr=224;I=G(50,1.0,.95,1.7,1.7)*(.75+.35*noise(60,200,sd%9+1));o.mir=(3,84,1.0)
        for k,h,v in((.42,.52,.2),(.64,.30,.42),(1.0,.10,.8)):
            A=np.zeros_like(I)
            for q in(-1,1):
                cx=lx+q*205*k;w=19*k;top=30-60*k;b=o.gr+16*k*k
                A=np.maximum(A,((np.abs(X-cx)<w)&(Y<b)).astype(float));A=np.maximum(A,((np.abs(X-cx)<w*1.45)&(Y>b-9*k)&(Y<b)).astype(float));A=np.maximum(A,((np.abs(X-cx)<w*1.4)&(Y<46-10*k)&(Y>38-16*k)).astype(float))
            A=gf(A,.7);o.far.append((h*(.3+.7*G(80,1,1,2,1.4)),A,v))
    elif name=='stage':
        o.gr=226;t=np.clip((Y+30)/(o.gr+30),0,1);hw=16+t*74;cone=1/(1+np.exp((np.abs(X-lx)-hw)/(3+t*8)));I=cone*(.62-.30*t)*(Y<o.gr)*(.8+.35*noise(70,130,sd%9+4));p=np.exp(-(((X-lx)/92)**2+((Y-o.gr-9)/11)**2)**1.4)*.80;I=np.maximum(I,p);o.mir=None;o.top=10
        cur=np.zeros_like(I)
        for q in(-1,1):
            e=(lx*0+W/2)+q*(172+8*np.sin(Y/60));cur=np.maximum(cur,np.clip(q*(X-e)*S,0,1))
        fold=(.5+.5*np.sin(X/6.2))**2*.14*np.clip(1.2-np.abs(X-lx)/260,0,1);o.near.append((fold*np.clip(Y/60,0,1),cur,1.3))
    elif name=='table':
        o.gr=220;I=G(74,1.05,1.5,1.1,1.45)*(.80+.26*N);I=np.where(Y<o.gr,I,0);o.mir=(1.2,58,.62)
    elif name=='deep':
        o.gr=None;I=np.clip(1-(Y+20)/330,0,1)**1.5*.62*(.7+.4*N);R=np.zeros_like(I)
        for i in range(6): a=lx-150+i*62+r.uniform(-14,14);k=(X-a)-(Y+30)*(-.32+.13*i);R+=np.exp(-(k/(7+Y*.06))**2)*r.uniform(.16,.34)
        I=np.clip(I+R*np.clip(1-Y/270,0,1),0,.95)*np.clip((Y+30)/60,0,1);o.top=44
    elif name=='field':
        o.gr=228;I=G(50,.92,2.1,1.1,1.7)*(.72+.4*N);o.mir=None;A=ridge(204,22,sd%20+9,170);o.far.append((.34*(.3+.7*G(90,.9,2,1.2,1.4)),A,.35));c=blank();put(c,'grass',-40,262,56);put(c,'grass',430,262,56,True);o.near.append((np.full_like(I,.012)+c[0]*.35,c[1],1.35));o.ground=ridge(236,6,4,200)
    elif name=='forest':
        o.gr=226;I=G(58,.95,1.1,1.9,1.5)*(.72+.4*noise(80,160,sd%9+2));o.mir=None
        for u,h,v,dx,y in((38,.50,.2,-60,214),(54,.24,.55,-110,224)): c=blank();put(c,'pines',dx+r.uniform(-30,0),y,u);put(c,'pines',dx+6.6*u,y,u,True);o.far.append((h*(.3+.7*G(100,.9,1.6,1.8,1.4)),c[1],v))
        o.ground=ridge(230,6,5,140)
    elif name=='doors':
        o.gr=240;x0,x1,y0=lx-76,lx+76,34;b=(X>x0)&(X<x1)&(Y>y0)&(Y<o.gr);ins=.58+.34*halo(X,Y,lx,56,60,.8,ax=1.7,ay=1.3)-.12*np.clip(np.abs(X-lx)/76,0,1)**4-.10*((np.abs(X-lx+46)<.9)|(np.abs(X-lx-46)<.9))-.13*(Y>o.gr-30)
        o.box=(x0,x1,y0);d=np.clip(Y-o.gr,0,None);hf=76+d*1.05;f=np.where(Y>o.gr,1/(1+np.exp((np.abs(X-lx)-hf)/(1.5+d*.16)))*np.exp(-d/32)*.72,0)*(.8+.35*noise(120,5,6));I=np.where(b,ins,f);o.mir=None;o.top=1
    elif name=='aurora':
        o.gr=226;I=np.zeros_like(X);w=noise(120,400,sd%9+3)[60]*90;q=noise(22,400,sd%7+4)[60]
        for i,(yy,k) in enumerate(((96,1.),(128,.7),(70,.55))):
            e=yy+np.roll(w,i*70)-45;t=(e[None,:]-Y);I+=k*np.where(t>0,np.exp(-t/(30+34*np.roll(q,i*50)))*(.35+.75*np.roll(q,i*31)),np.exp(t/3.2)*(.35+.75*np.roll(q,i*31)))*.86
        I=np.clip(I,0,.95);st=np.zeros_like(I);ys=r.integers(0,int(170*S),70);xs=r.integers(0,I.shape[1],70);st[ys,xs]=r.uniform(.3,1,70);I=np.maximum(I,gf(st,.7)*3);A=ridge(210,46,sd%30+4,110);o.far.append((np.full_like(I,.10)+.12*noise(90,60,2),A,.4));o.ground=ridge(230,8,4,200);o.mir=None;o.top=20
    elif name=='half':
        o.gr=None;o.wl=112;up=G(40,.80,2.2,1.0,1.3)*(.72+.4*N);dn=np.clip(1-(Y-o.wl)/200,0,1)**1.3*.55*(.7+.4*N);R=np.zeros_like(I) if 0 else np.zeros_like(X)
        for i in range(6): a=lx-160+i*66;q=(X-a)-(Y-o.wl)*(-.30+.12*i);R+=np.exp(-(q/(8+(Y-o.wl)*.07).clip(4))**2)*r.uniform(.12,.26)
        dn=np.clip(dn+R*np.clip(1-(Y-o.wl)/170,0,1),0,.9);I=np.where(Y<o.wl,up,dn);I=np.where(np.abs(Y-o.wl)<1.0,np.maximum(I,.72*np.exp(-((X-lx)/150)**2)),I);o.top=8
    elif name=='racks':
        o.gr=220;I=G(60,1,1.7,1.2,1.0)*(.8+.3*N);o.mir=(2,74,.9)
        for u,h,v,dx in((30,.34,.3,-60),(48,.10,.8,-150)): c=blank();put(c,'racks',dx,o.gr,u);put(c,'racks',dx+6.9*u,o.gr,u);lum=np.where(c[0]/np.maximum(c[1],.01)>.6,.8,0)*c[1];o.far.append((np.maximum(h*(.3+.7*G(80,.9,2,1.3,1.4)),lum),c[1],v))
    o.G=G;o.I=I;return o
FLOAT={'space','deep','half'}
# ---------- the things ----------
# name: parts [(piece, dx, dy (units), move of the part)], height on screen, place, light, how it stands
def D1(p,h,pl,c,**k): return dict(parts=k.pop('parts',[(p,0,0,None)]),h=h,p=pl,c=c,**k)
TH={}
def th(nm,h,pl,c,p=None,**k): TH[nm]=D1(p or nm,h,pl,c,**k)
exec(open(HERE+'/things.txt').read())
def unit(t):
    lo=min(piece(p)[1]['z0']+dy for p,dx,dy,_ in t['parts']);hi=max(piece(p)[1]['z0']+piece(p)[1]['h']+dy for p,dx,dy,_ in t['parts'])
    a=min(piece(p)[1]['x0']+dx for p,dx,dy,_ in t['parts']);b=max(piece(p)[1]['x0']+piece(p)[1]['w']+dx for p,dx,dy,_ in t['parts']);return lo,hi,a,b
FALL={'rain','snow','leaves','dust','sparks','petals'}
def scene(id,sp,seedk=''):
    """sp: t thing, p place, c light, m movement, x where it stands (0..1), n weather falling through"""
    sd=int(hashlib.md5((id+seedk).encode()).hexdigest()[:6],16);t=TH.get(sp.get('t'));pl=sp.get('p') or (t and t['p']) or 'hills';hexc=sp.get('c') or (t or {}).get('c','dusk');hexc=LIGHT.get(hexc,hexc)
    if not str(hexc).startswith('#'):hexc=LIGHT['dusk']
    X,Y=grid();side=1 if sd%2 else -1;x=sp.get('x');mv=sp.get('m') or (t or {}).get('m') or 'near';fl=pl in FLOAT or (t or {}).get('fly')
    tx=W*(x if x is not None else (.5+side*.06 if mv in('near','turn','swing','build','open') else .5));lx=(W/2-side*W*.05 if t and pl!='doors' else W*.5);tx=(W/2 if pl=='doors' else tx)
    if t and t.get('beside'):lx=W/2-side*W*.16;tx=W/2+side*W*.17
    ly=dict(water=196,night=78,space=140,hills=176,desert=184,city=186,street=196,room=110,hall=168,stage=120,table=150,deep=20,field=196,forest=176,racks=168,doors=120,aurora=110,half=104)[pl]
    if pl=='night':lx=W/2-side*W*.24
    o=place(pl,sd,lx,ly,mv);sc=Scene(id,hexc);I=o.I
    if o.gr and o.mir: I=np.where(Y<o.gr,I,0);I=np.where(Y<o.gr,I,mirror(gf(I,2),o.gr,*o.mir,seed=sd%7+2))
    if sp.get('s'):
        q=1.9*sp.get('sk',1);dx,dy=(lx,ly) if pl=='night' else (lx,120);c=blank();n=sp['s'];j=piece(n)[1];u=66*q/max(j['w'],j['h']);put(c,n,dx-(j['x0']+j['w']/2)*u,dy+(j['z0']+j['h']/2)*u,u)
        a=c[1];g=sum(gf(a,z*S)*w for z,w in((7,.30),(17,.42),(38,.62),(76,.9),(130,1.1)));g=soft(g,.62)*(.62+.6*N0(sd));I=np.where(Y<(o.gr or 999),g,0) if o.gr else g
        if o.gr and o.mir: I=np.where(Y<o.gr,I,mirror(np.maximum(I*1.3,a*.8),o.gr,*o.mir,seed=3))
    I=I*ease(X,Y,o.top,54,H,lx);k=1.6*side
    sc.add(I,None,'bk',(T(-k*.5),T(k*.5)))
    if sp.get('s'):
        q=1.9*sp.get('sk',1);dx,dy=(lx,ly) if pl=='night' else (lx,120);c=blank();n=sp['s'];j=piece(n)[1];u=66*q/max(j['w'],j['h']);put(c,n,dx-(j['x0']+j['w']/2)*u,dy+(j['z0']+j['h']/2)*u,u);A=gf(c[1],.5);ds=gf(c[1],7);sc.add(np.clip(.66+.34*ds+.10*(noise(70,40,5)-.5),0,.97)*(.72+.28*np.clip(ds*1.5,0,1)),A,'ds',(T(-k*.4,8),T(k*.4,-5)))
    elif pl=='night' or sp.get('disc'):   # a moon or a sun you can see
        r0=22 if pl=='night' else 34;dx,dy=(lx,ly) if pl=='night' else (lx,150);A=np.clip((r0-np.hypot(X-dx,Y-dy))*S+.5,0,1);sf=.90-.16*noise(26,22,sd%5+1);sc.add(sf*(.9+.1*(X-dx)/r0),A,'ds',(T(-k*.4,9),T(k*.4,-5)))
    for i,(fI,fA,v) in enumerate(o.far): sc.add(fI*np.ones_like(I),fA*ease(X,Y,1 if pl in('hall',) else 40,54) if 0 else fA,'fr',(T(-k*(1+v*2.2)),T(k*(1+v*2.2))));
    if hasattr(o,'ground'): sc.add(np.full_like(I,.010)+.05*np.clip(1-(Y-226)/26,0,1)*o.G(80,1,2,1.4,1),o.ground,'gd',(T(-k*2.4),T(k*2.4)))
    if t and sp.get('t2') in TH and not sp.get('over'): t2=TH[sp['t2']];sp2=dict(sp,t=sp['t2'],z=sp.get('z2',.8));things(sc,sp2,t2,o,pl,W*sp.get('x2',.5),sd,side,sp.get('m2') or t2.get('m','near'),pl in FLOAT or t2.get('fly'),k)
    if t: things(sc,sp,t,o,pl,tx,sd,side,mv,fl,k)
    if pl=='doors':
        x0,x1,y0=o.box
        for q in(-1,1):
            A=((X>(lx if q>0 else x0))&(X<(x1 if q>0 else lx))&(Y>y0)&(Y<o.gr)).astype(float);u=np.abs(X-lx)/76;sc.add((.10+.09*np.exp(-((u-.62)/.3)**2)+.04*np.exp(-((u-.02)/.02)**2))*(1-.35*(Y-y0)/206),A,'dr',(T(q*1.2),T(q*17),dict(r='o')))
    for nI,nA,v in o.near: sc.add(nI,nA,'nr',(T(-k*v*3.0),T(k*v*3.0)))
    w=sp.get('n') or (t or {}).get('n')
    if w in FALL: weather(sc,w,sd,o)
    return dict(l=sc.L,c=hexc)
def things(sc,sp,t,o,pl,tx,sd,side,mv,fl,k):
    X,Y=grid();lo,hi,a,b=unit(t);u=min(t['h']/(hi-lo),(330 if mv!='pass' else 300)/(b-a))*(sp.get('z') or 1);gr=(o.gr or 226)
    if fl: y=(sp.get('y') or t.get('y') or .44)*H+(hi+lo)/2*u
    else: y=gr+lo*u+t.get('sink',0)+(6 if hasattr(o,'ground') else 2)
    if pl=='half': y=o.wl
    cx=tx-(a+b)/2*u;flip=t.get('dir') and side<0 and mv=='pass'
    GL=gf(o.I,10);C=[]
    def lit(L,A,own=1.):
        em=np.clip((L/np.maximum(A,.02)-.72)*6,0,1);rim=L*(.30+1.5*np.clip(GL,0,.7));I=rim*(1-em)+em*.93+.10*gf(GL*(1-A),5)*A+.012;return I
    base=[q for q in t['parts'] if not q[3]];part=[q for q in t['parts'] if q[3]]
    walk={'pass':(T(-(40 if not t.get('slow') else 20)*(-1 if flip else 1)),T((40 if not t.get('slow') else 20)*(-1 if flip else 1)),dict(r='w')),'rise':(T(0,t.get('from',26)),T(0,-t.get('to',6)),dict(r='w')),'near':(T(k*2.2,0,0,.90),T(-k*1.2,0,0,1.05),dict()),'dive':(T(-6*side,-14),T(6*side,10),dict(r='w')),
          'fly':(T(-34*side,9),T(34*side,-9),dict(r='w'))}.get(mv,(T(-k*1.6),T(k*1.6)))
    if base:
        c=blank()
        for p,dx,dy,_ in base: put(c,p,(cx+dx*u) if not flip else tx+(a+b)/2*u-dx*u,y-dy*u,u,flip)
        L,A=c;I=lit(L,A)
        if o.mir and not fl:
            U=under(A,gr,o.mir[0],70,.88);A2=np.maximum(A*(Y<gr+3),U);I=np.where(Y<gr+2,I,.012);A=A2
        if mv=='build':     # stands dark, and its light comes on from one end to the other
            sc.add(np.full_like(I,.03)+L*.22,A,'th',(T(-k*1.6),T(k*1.6)))
            g=np.clip(gf(A*(Y<gr),1.2),0,1)*(.50+.40*np.clip((Y-(y-hi*u))/((hi-lo)*u),0,1)[::1]) ;em=np.clip((L/np.maximum(A,.02)-.72)*6,0,1);ln=np.clip(gf(L,.6)/.42,0,1)**.7;I2=np.maximum(np.clip(.30+.52*ln+.16*(1-np.clip((Y-(y-hi*u))/((hi-lo)*u),0,1)),0,.92),em*.96);I2=np.where(Y<gr+2,I2,.26);sc.add(I2,A,'th wp'+(' up' if t.get('up') else ''),(T(-k*1.6),T(k*1.6)))
        else:
            og=(cx+(a+b)/2*u,y if not fl else y-(lo+hi)/2*u);sc.add(I,A,'th',walk,og)
    for p,dx,dy,m in part:
        c=blank();put(c,p,cx+dx*u,y-dy*u,u);j=piece(p)[1];L,A=c;I=lit(L,A)
        px=cx+(dx+(m.get('px',0)))*u;py=y-(dy+m['py'])*u;R=m['r'];mid=T(-k*0,0,0)
        if o.mir and not fl and 0: pass
        vals=[T(0,0,R[0]),T(0,0,R[-1])]+([T(0,0,R[1])] if len(R)==3 else []);sc.add(I,A,'pt',tuple(vals)+(dict(r=m.get('rg','w')),),(px,py))
def weather(sc,w,sd,o):
    r=np.random.default_rng(sd+5);h=int(H*S*1.5);ww=int((W+2*OV)*S);n=dict(rain=170,snow=90,leaves=20,dust=60,sparks=44,petals=22)[w];A=np.zeros((h,ww))
    if w=='rain':
        for i in range(n):
            x,y,l=r.uniform(0,ww),r.uniform(0,h),r.uniform(12,34);
            for q in range(int(l)):
                yy,xx=int(y+q),int(x-q*.16)
                if 0<=yy<h and 0<=xx<ww:A[yy,xx]=max(A[yy,xx],.55*q/l)
        A=gf(A,.55)*1.7
    else:
        Yy,Xx=np.mgrid[0:h,0:ww]
        for i in range(n):
            x,y=r.uniform(0,ww),r.uniform(0,h);s=dict(snow=r.uniform(.9,2.6),leaves=r.uniform(3.4,6.5),dust=r.uniform(.6,1.4),sparks=r.uniform(.7,1.6),petals=r.uniform(2.6,4.6))[w];a=r.uniform(0,3.14);e=.42 if w in('leaves','petals') else 1
            x0,x1,y0,y1=int(max(0,x-14)),int(min(ww,x+14)),int(max(0,y-14)),int(min(h,y+14));dx,dy=Xx[y0:y1,x0:x1]-x,Yy[y0:y1,x0:x1]-y;p,q=dx*np.cos(a)+dy*np.sin(a),-dx*np.sin(a)+dy*np.cos(a);A[y0:y1,x0:x1]=np.maximum(A[y0:y1,x0:x1],np.clip((s-np.hypot(p,q/e))+.5,0,1)*r.uniform(.35,.95))
    br=dict(rain=.62,snow=.86,leaves=.05,dust=.8,sparks=.95,petals=.6)[w];up=w in('sparks','dust');Lt_=np.full((h,ww),br);f=np.clip(np.arange(h)/40,0,1)*np.clip((h-np.arange(h))/40,0,1)
    a,b=(T(1,-34),T(-1,-2)) if not up else (T(-1,-2),T(1,-34));sc.add(Lt_,A*f[:,None],'wx',(a,b,dict(r='c')),crop=False)
