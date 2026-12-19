# Builds body/body-1.json, the recovery body, from the MakeHuman base mesh (CC0, released September 2020 by Data
# Collection AB; https://github.com/makehumancommunity/makehuman, makehuman/data). Only the skin surface is kept; the
# face is smoothed into a plain mannequin head; male and female builds come from MakeHuman's own body-shape targets,
# averaged across its three ethnic targets so no one build is the default; each vertex is given a muscle from the
# skeleton weights (which bone moves it) and the way it faces.
#   python3 tools/mkbody.py /path/to/makehuman/makehuman/data
# Bump the file name (body-2.json) if the output changes, so phones fetch the new one.
import json,sys,base64,struct,math
D=sys.argv[1].rstrip('/')+'/' if len(sys.argv)>1 else '/tmp/mh/makehuman/data/'
OUT=sys.argv[2] if len(sys.argv)>2 else 'body/body-1.json'
MUSK=['chest','uchest','fdelt','sdelt','rdelt','bic','tri','fore','traps','ubk','lats','lbk','abs','obl','glu','abd','add','hipf','quad','ham','calf']

V=[];F=[];g=None
for l in open(D+'3dobjs/base.obj'):
    if l.startswith('v '):V.append([float(x) for x in l.split()[1:4]])
    elif l.startswith('g '):g=l.split()[1].strip()
    elif l.startswith('f ') and g=='body':F.append([int(x.split('/')[0])-1 for x in l.split()[1:]])
used=sorted({i for f in F for i in f});re={o:n for n,o in enumerate(used)};nV=len(used)
F=[[re[i] for i in f] for f in F]

def tgt(n):
    o={}
    for l in open(D+'targets/macrodetails/'+n+'.target'):
        if l[0]=='#' or not l.strip():continue
        p=l.split();i=int(p[0])
        if i in re:o[re[i]]=[float(x) for x in p[1:4]]
    return o
def build(sex):
    P=[V[o][:] for o in used]
    parts=[(f'{r}-{sex}-young',1/3) for r in ['african','asian','caucasian']]+[(f'universal-{sex}-young-averagemuscle-averageweight',.55),(f'universal-{sex}-young-maxmuscle-averageweight',.45)]
    for n,w in parts:
        for i,d in tgt(n).items():
            for k in range(3):P[i][k]+=d[k]*w
    return P

# bones: the strongest weight on each vertex
W=json.load(open(D+'rigs/default_weights.mhw'))['weights'];bone=[None]*nV;bw=[0]*nV
for b,lst in W.items():
    for i,w in lst:
        if i in re and w>bw[re[i]]:bw[re[i]]=w;bone[re[i]]=b
BODY={'breast','clavicle','foot','head','lowerarm01','lowerarm02','lowerleg01','lowerleg02','neck01','neck02','neck03','pelvis','root','shoulder01','spine01','spine02','spine03','spine04','spine05','upperarm01','upperarm02','upperleg01','upperleg02','wrist'}
base=lambda b:(b or '').split('.')[0]
facial=[base(bone[i]) not in BODY and not any(s in (bone[i] or '') for s in ['finger','metacarpal','thumb','toe']) for i in range(nV)]

# neighbours, for smoothing
nb=[set() for _ in range(nV)]
for f in F:
    for a in range(len(f)):
        x,y=f[a],f[(a+1)%len(f)];nb[x].add(y);nb[y].add(x)

def finish(P):
    # the face: eyes, nose and mouth are moved onto a smooth egg-shaped head (fitted to the back and top of the
    # head), then softened where the face meets the neck, so the head reads as a plain mannequin
    H=[i for i in range(nV) if P[i][1]>=sorted(p[1] for p in P)[int(nV*.93)]]
    xs=[P[i][0] for i in H];ys=[P[i][1] for i in H];zs=[P[i][2] for i in H]
    top=max(ys);chin=min(P[i][1] for i in range(nV) if facial[i])
    c=[(max(xs)+min(xs))/2,(top+chin)/2,(max(zs)+min(zs))/2+(max(zs)-min(zs))*.04]
    r=[(max(xs)-min(xs))/2*.97,(top-chin)/2,(max(zs)-min(zs))/2*.97]
    for i in range(nV):
        if not facial[i]:continue
        d=[(P[i][k]-c[k])/r[k] for k in range(3)];l=math.sqrt(sum(x*x for x in d)) or 1
        # lower face narrows towards the chin, like a real head
        low=max(0,(c[1]-P[i][1])/r[1]);sq=1-.22*low*low
        P[i]=[c[0]+d[0]/l*r[0]*sq,c[1]+d[1]/l*r[1],c[2]+d[2]/l*r[2]*sq]
    for _ in range(14):
        Q=[p[:] for p in P]
        for i in range(nV):
            if (facial[i] or any(facial[j] for j in nb[i])) and nb[i]:
                m=[sum(P[j][k] for j in nb[i])/len(nb[i]) for k in range(3)];Q[i]=[P[i][k]*.5+m[k]*.5 for k in range(3)]
        P=Q
    ys=[p[1] for p in P];y0,y1=min(ys),max(ys);s=100/(y1-y0);cx=sum(p[0] for p in P)/nV;cz=sum(p[2] for p in P)/nV
    return [[(p[0]-cx)*s,(p[1]-y0)*s,(p[2]-cz)*s] for p in P],[(c[0]-cx)*s,(c[1]-y0)*s,(c[2]-cz)*s],[x*s for x in r],(chin-y0)*s

(M,HC,HR,HY)=finish(build('male'));(Fm,HCf,HRf,HYf)=finish(build('female'))
# faces now turned inside the head (the insides of the mouth and eyes): drop any facial face whose normal points
# towards the middle of the head
def fnorm(P,f):
    a,b,c=P[f[0]],P[f[1]],P[f[2]];u=[b[k]-a[k] for k in range(3)];v=[c[k]-a[k] for k in range(3)]
    return [u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
tris=[]
for f in F:
    if all(facial[i] for i in f) or (sum(facial[i] for i in f)>=2):
        n=fnorm(M,f);cen=[sum(M[i][k] for i in f)/len(f) for k in range(3)];out=[cen[k]-HC[k] for k in range(3)]
        if sum(n[k]*out[k] for k in range(3))<=0:continue
    q=f;tris+= [q[0],q[1],q[2]]+([q[0],q[2],q[3]] if len(q)==4 else [])

# normals (male build), for the way each vertex faces
def normals(P):
    n=[[0,0,0] for _ in range(nV)]
    for t in range(0,len(tris),3):
        a,b,c=tris[t],tris[t+1],tris[t+2];u=[P[b][k]-P[a][k] for k in range(3)];v=[P[c][k]-P[a][k] for k in range(3)]
        x=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
        for i in (a,b,c):
            for k in range(3):n[i][k]+=x[k]
    out=[]
    for x in n:
        l=math.sqrt(sum(c*c for c in x)) or 1;out.append([c/l for c in x])
    return out
Nm=normals(M)

def muscle(i):
    b=base(bone[i]);x,y,z=M[i];nx,ny,nz=Nm[i];side=1 if x>=0 else -1;out=nx*side  # out: facing away from the middle
    f=nz  # forward
    if b in ('neck02','neck03','neck01'):return 'traps' if f<-.2 else None
    if b=='clavicle':return 'traps' if f<-.1 or (ny>.6 and f<.2) else ('uchest' if y<83.5 else None)
    if b=='shoulder01':
        if f>.35:return 'fdelt'
        if f<-.35:return 'rdelt'
        return 'sdelt' if out>-.2 else ('traps' if ny>.3 else None)
    if b in ('upperarm01','upperarm02'):
        if b=='upperarm01' and y>78.5:return 'fdelt' if f>.3 else 'rdelt' if f<-.3 else 'sdelt'
        return 'bic' if f>0 else 'tri'
    if b in ('lowerarm01','lowerarm02','wrist'):return 'fore' if b!='wrist' or y>46 else None
    if b in ('breast','spine05','spine04','spine03','spine02','spine01','pelvis','root'):
        a=abs(x)/ (13 if y>70 else 11)
        if f>.2:
            if y>=79:return 'uchest' if a<.95 else 'fdelt'
            if y>=71.5:return 'chest' if a<.92 else 'lats'
            if y>=58:return 'abs' if a<.38 else 'obl'
            if y>=51:return 'abs' if a<.3 else 'hipf'
            return 'hipf' if a<.55 else 'abd'
        if f<-.2:
            if y>=78:return 'traps' if a<.55 else 'ubk'
            if y>=62:  # the lats sweep down and in; the middle strip widens smoothly towards the shoulders (no step)
                if abs(x)<4.2+(y-62)*.1:return 'ubk' if y>=71 else 'lbk'
                return 'lats'
            if y>=55:return 'lbk'
            return 'glu'
        return 'lats' if y>=68 else 'obl' if y>=56 else 'abd'
    if b in ('upperleg01','upperleg02'):
        if b=='upperleg01' and f<-.2 and y>44:return 'glu'
        if f>.25:return 'add' if out<-.55 else 'quad'
        if f<-.25:return 'add' if out<-.7 else 'ham'
        return 'quad' if out>0 else 'add'
    if b in ('lowerleg01','lowerleg02'):
        return 'calf' if f<.25 and y>9 else None
    return None
mus=[muscle(i) for i in range(nV)]
# tidy: a vertex whose neighbours are mostly another muscle joins them (no speckles)
for _ in range(2):
    nm=mus[:]
    for i in range(nV):
        c={}
        for j in nb[i]:c[mus[j]]=c.get(mus[j],0)+1
        best=max(c,key=c.get) if c else mus[i]
        if c.get(mus[i],0)<=1 and c[best]>=3:nm[i]=best
    mus=nm

q=lambda P:struct.pack(f'<{nV*3}h',*[max(-32767,min(32767,round(c*300))) for p in P for c in p])
out={'source':'MakeHuman base mesh and targets, CC0 (makehumancommunity/makehuman). Built by tools/mkbody.py.','scale':300,'nV':nV,'nT':len(tris)//3,'muscles':MUSK,
 'male':base64.b64encode(q(M)).decode(),'female':base64.b64encode(q(Fm)).decode(),
 'head':{'male':{'c':[round(x,2) for x in HC],'r':[round(x,2) for x in HR],'chin':round(HY,2)},'female':{'c':[round(x,2) for x in HCf],'r':[round(x,2) for x in HRf],'chin':round(HYf,2)}},
 'idx':base64.b64encode(struct.pack(f'<{len(tris)}H',*tris)).decode(),
 'mus':base64.b64encode(bytes([(MUSK.index(m)+1) if m else 0 for m in mus])).decode()}
import os;os.makedirs(os.path.dirname(OUT) or '.',exist_ok=True)
json.dump(out,open(OUT,'w'),separators=(',',':'))
from collections import Counter
print(OUT,os.path.getsize(OUT)//1024,'KB',nV,'verts',len(tris)//3,'tris; muscles:',dict(Counter(m for m in mus if m)))
