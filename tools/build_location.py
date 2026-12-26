"""Location data for the maps: roads and water (OSM z13 tiles of khgeo/cambodia-3d), 2024 admin boundaries (khgeo/cambodia-atlas)."""
import json,math,heapq,collections,sys,gzip,os
import mapbox_vector_tile as mvt
from pmtiles.reader import Reader,MmapSource
from shapely.geometry import shape,box,LineString,Polygon,MultiPolygon,mapping,Point
from shapely.ops import unary_union,linemerge
from shapely import make_valid
C3='../cambodia-3d/data/';AT='../cambodia-atlas/pages/admin-units/data/'
Z=13
lx=lambda lon,z=Z:(lon+180)/360*2**z
ly=lambda lat,z=Z:(1-math.log(math.tan(math.radians(lat))+1/math.cos(math.radians(lat)))/math.pi)/2*2**z
xl=lambda x,z=Z:x/2**z*360-180
yl=lambda y,z=Z:math.degrees(math.atan(math.sinh(math.pi-2*math.pi*y/2**z)))
def dec(a,x,y):
    w,s=xl(x),yl(y+1);p=q=0;o=[]
    for i in range(0,len(a),2): p+=a[i];q+=a[i+1];o.append((round(w+p/1e6,6),round(s+q/1e6,6)))
    return o
def tiles(b):
    for x in range(int(lx(b[0])),int(lx(b[2]))+1):
        for y in range(int(ly(b[3])),int(ly(b[1]))+1):
            p=f'{C3}13/{x}/{y}.json'
            if os.path.exists(p): yield x,y,json.load(open(p))
def dist(a,b): 
    k=math.cos(math.radians((a[1]+b[1])/2)); return math.hypot((a[0]-b[0])*111320*k,(a[1]-b[1])*110650)
# school gate in lon/lat
from pyproj import Transformer
U=Transformer.from_crs(32648,4326,always_xy=True)
def camp(x,z): t=math.radians(16);c,s=math.cos(t),math.sin(t); return U.transform(468848.895+c*x-s*z,1318890.55-(s*x+c*z))
SCHOOL=camp(-30,-10);GATE=camp(-226,-16)
PP=(104.92320,11.57630); KC=(104.6667,12.2505)
B=(104.35,11.42,105.12,12.42)
roads=[];water=[];ww=[];rail=[]
for x,y,d in tiles(B):
    for r in d.get('r',[]): roads.append((r[0],r[4],r[5],r[6],dec(r[7],x,y)))
    for r in d.get('w',[]):
        R=[dec(q,x,y) for q in r[0]]
        if len(R[0])>2: water.append(make_valid(Polygon(R[0],[h for h in R[1:] if len(h)>2])))
    for r in d.get('ww',[]): ww.append((r[0],r[1]/10,dec(r[3],x,y)))
    for r in d.get('rl',[]): rail.append(dec(r[3],x,y))
print('roads',len(roads),'water',len(water),collections.Counter(r[0] for r in roads))
SP={1:90,2:60,3:70,4:50,5:60,6:45,7:45,8:35,9:35,10:30,11:22,12:20,13:12}
G=collections.defaultdict(list)
for c,f,l,w,p in roads:
    if c not in SP: continue
    for a,b in zip(p,p[1:]): d=dist(a,b);G[a].append((b,d,c));G[b].append((a,d,c))
# the same crossing point is rounded separately in neighbouring tiles: join ends that are < 0.5 m apart
BK=collections.defaultdict(set)
for c,f,l,w,p in roads:
    if c in SP:
        for n in(p[0],p[-1]): BK[(round(n[0]*1e5),round(n[1]*1e5))].add(n)
for (i,j),S in list(BK.items()):
    for n in S:
        for u in(-1,0,1):
            for v in(-1,0,1):
                for m in BK.get((i+u,j+v),()):
                    if m!=n and dist(m,n)<.5: G[n].append((m,.1,3))
MAJ={n for c,f,l,w,p in roads if c<=9 for n in p}
near=lambda q:min((n for n in MAJ if abs(n[0]-q[0])<.03 and abs(n[1]-q[1])<.03),key=lambda n:dist(n,q))
def route(a,b):
    a,b=near(a),near(b);D={a:0};P={};H=[(0,a)]
    while H:
        t,n=heapq.heappop(H)
        if n==b:break
        if t>D[n]:continue
        for m,d,c in G[n]:
            q=t+d/SP[c]*3.6
            if q<D.get(m,1e18):D[m]=q;P[m]=n;heapq.heappush(H,(q,m))
    o=[b]
    while o[-1]!=a:o.append(P[o[-1]])
    o=o[::-1];return o,sum(dist(p,q) for p,q in zip(o,o[1:]))
rp,dp=route(PP,GATE);rk,dk=route(KC,GATE)
print('snap',[round(dist(near(q),q)) for q in(PP,KC,GATE)])
print('PP road km',dp/1e3,'straight',dist(PP,SCHOOL)/1e3,'| KC road',dk/1e3,'straight',dist(KC,SCHOOL)/1e3, 'school',SCHOOL)
# admin polygons from vector tiles, stitched
rd=Reader(MmapSource(open(AT+'admin.pmtiles','rb')))
def admin(layer,b,z,keep=lambda p:True):
    A=collections.defaultdict(list);P={}
    for x in range(int(lx(b[0],z)),int(lx(b[2],z))+1):
        for y in range(int(ly(b[3],z)),int(ly(b[1],z))+1):
            t=rd.get(z,x,y)
            if not t:continue
            L=mvt.decode(gzip.decompress(t)).get(layer)
            if not L:continue
            E=L['extent'];tb=box(0,0,E,E)
            for f in L['features']:
                p=f['properties']
                if not keep(p):continue
                g=make_valid(shape(f['geometry'])).intersection(tb.buffer(1))
                if g.is_empty:continue
                from shapely import transform
                import numpy as np
                g=transform(g,lambda c:np.array([[xl(x+u/E,z),yl(y+1-v/E,z)] for u,v in c]))
                k=p.get('code') or p.get('name_en');A[k].append(g);P[k]=p
    return {k:(P[k],make_valid(unary_union(v))) for k,v in A.items()}
prov=admin('provinces',(102.2,9.8,107.7,14.8),8); lake=admin('lake',(102.2,9.8,107.7,14.8),8)
dst=admin('districts',B,10); com=admin('communes',(104.5,11.8,104.95,12.1),11)
print(len(prov),len(dst),len(com),[ (p['name_en'],k) for k,(p,g) in dst.items() if p['prov']=='04'])
here=Point(SCHOOL);H={}
for n,s in(('prov',prov),('dst',dst),('com',com)):
    for k,(p,g) in s.items():
        if g.contains(here): H[n]=p;print(n,k,p['name_en'],p['name_km'])
v=json.load(open(AT+'villages.json'));vv=sorted(v,key=lambda q:dist((q[3],q[4]),SCHOOL))[:12];print([(q[1],q[2],round(dist((q[3],q[4]),SCHOOL))) for q in vv])
import pickle
pickle.dump(dict(roads=roads,water=water,ww=ww,rail=rail,rp=rp,rk=rk,dp=dp,dk=dk,prov=prov,lake=lake,dst=dst,com=com,SCHOOL=SCHOOL,GATE=GATE,PP=PP,KC=KC,H=H,vill=v,B=B),open('tools/d.pkl','wb'))
