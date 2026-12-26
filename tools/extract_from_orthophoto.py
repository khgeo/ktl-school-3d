import numpy as np,cv2,math,json
from scipy import ndimage as nd
a=np.load('full.npy',mmap_mode='r')
S=.0631;O=(6375,4500);t=math.radians(16);c,s=math.cos(t),math.sin(t)
def warp(x0,z0,w,h,W):
    res=w/W;H=round(h/res)
    M=np.array([[c*res/S,-s*res/S,O[0]+(c*x0-s*z0)/S],[s*res/S,c*res/S,O[1]+(s*x0+c*z0)/S]])
    src=np.asarray(a[...,:3])
    if res/S>1.8: src=cv2.GaussianBlur(src,(3,3),0)
    return cv2.warpAffine(src,M,(W,H),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REFLECT)
X0,Z0,W,H=-262,-150,560,300
g=warp(X0,Z0,W,H,4096); cv2.imwrite('ground.jpg',g[...,::-1],[1,90]); print(g.shape)
R=.25; im=warp(X0,Z0,W,H,int(W/R)); im=cv2.GaussianBlur(im,(3,3),0)
f=im.astype(np.float32); r,gg,b=f[...,0],f[...,1],f[...,2]; V=f.max(2);Sx=(V-f.min(2))/(V+1)
hsv=cv2.cvtColor(im,cv2.COLOR_RGB2HSV); hh=hsv[...,0].astype(int)
P=lambda x,z:(int((x-X0)/R),int((z-Z0)/R))
def rect(m,x0,z0,x1,z1,v): a0,b0=P(x0,z0);a1,b1=P(x1,z1); m[max(b0,0):b1,max(a0,0):a1]=v
# trees
exg=(2*gg-r-b)/(r+gg+b+1)
veg=((exg>.06)&(V<170)|(exg>.13)&(V<215)).astype(np.uint8)
for q in [(94,-78,172,37),(-214,-92,-170,-29),(188,-107,280,68)]: rect(veg,*q,0)
dens=cv2.GaussianBlur(veg.astype(np.float32),(0,0),3); vm=((dens>.55)).astype(np.uint8)
vm=cv2.morphologyEx(vm,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(9,9)))
D=cv2.distanceTransform(vm,cv2.DIST_L2,5)
trees=[];D2=cv2.GaussianBlur(D,(0,0),2)
D3=D2.copy();yy,xx=np.mgrid[:D.shape[0],:D.shape[1]]
while len(trees)<850:
    i=int(D3.argmax());y,x=divmod(i,D.shape[1]);d=D3[y,x]*R
    if d<1.2:break
    rad=min(d*1.12,8 if d<8 else 13); k=int(rad/R)
    yl,yh,xl,xh=max(0,y-k),y+k+1,max(0,x-k),x+k+1
    sub=(yy[yl:yh,xl:xh]-y)**2+(xx[yl:yh,xl:xh]-x)**2<(k*.95)**2
    p=im[yl:yh,xl:xh][sub[:]] ; col=p.mean(0)
    D3[yl:yh,xl:xh][sub]=0
    trees.append([round(X0+x*R,1),round(Z0+y*R,1),round(rad,1)]+[int(v) for v in col])
print(len(trees))
# neighbour roofs
roof=(((hh>95)&(hh<130)&(Sx>.22)&(V>70)) | (((hh<7)|(hh>172))&(Sx>.33)&(V>95)) | ((Sx<.17)&(V>150)&(exg<.05)) | ((hh>=85)&(hh<=100)&(Sx>.12)&(V>130)))
roof=roof.astype(np.uint8)
for q in [(-262,-150,-228,150),(-262,86,298,112),(94,-80,172,37),(188,-107,280,68)]: rect(roof,*q,0)
inside=[(-222,-104,185,102)]
for q in inside: rect(roof,*q,0)
rect(roof,120,-122,190,-100,0); rect(roof,-262,-134,60,-121,0)
roof=cv2.morphologyEx(roof,cv2.MORPH_OPEN,np.ones((7,7),np.uint8));roof=cv2.morphologyEx(roof,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
# split by colour quantisation
Lab=cv2.cvtColor(im,cv2.COLOR_RGB2LAB).astype(np.float32)
pts=Lab[roof>0]; _,lb,cen=cv2.kmeans(pts[::7],7,None,(3,30,1),3,cv2.KMEANS_PP_CENTERS)
lab=np.full(roof.shape,-1,int); lab[roof>0]=((pts[:,None]-cen[None])**2).sum(2).argmin(1)
hs=[]
for k in range(7):
    m=cv2.morphologyEx((lab==k).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((7,7),np.uint8)); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((9,9),np.uint8))
    cs,_=cv2.findContours(m,0,2)
    for q in cs:
        A=cv2.contourArea(q)*R*R
        (x,y),(w,h),an=cv2.minAreaRect(q); w*=R;h*=R
        if A<16 or min(w,h)<3.5 or max(w,h)/min(w,h)>5 or A/(w*h)<.6 or max(w,h)>30:continue
        if w<h:w,h=h,w;an+=90
        hs.append([round(X0+x*R,1),round(Z0+y*R,1),round(w,1),round(h,1),round(an%180,1),A])
hs.sort(key=lambda q:-q[5]);keep=[]
for q in hs:
    if all(cv2.rotatedRectangleIntersection(((q[0],q[1]),(q[2],q[3]),q[4]),((p[0],p[1]),(p[2],p[3]),p[4]))[0]==0 for p in keep) and abs(q[0]-18)<268 and abs(q[1])<144: keep.append(q)
print(len(keep))
json.dump({'trees':trees,'houses':[q[:5] for q in keep]},open('scene-data.json','w'),separators=(',',':'),default=float)
v=im.copy()
for x,z,rr,*_ in trees: cv2.circle(v,P(x,z),int(rr/R),(255,0,255),2)
for q in keep: cv2.polylines(v,[np.int32(cv2.boxPoints((P(q[0],q[1]),(q[2]/R,q[3]/R),q[4])))],True,(255,255,0),3)
cv2.imwrite('v.jpg',v[...,::-1])
from pyproj import Transformer
E,N=468446.6344823491+6375*.06309969,1319174.4966463125-4500*.06309928
print(E,N,Transformer.from_crs(32648,4326,always_xy=True).transform(E,N))
