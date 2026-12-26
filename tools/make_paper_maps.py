import pickle,json,math,base64,sys,segno,io
from pyproj import Transformer
from shapely.geometry import box,LineString,Point,Polygon,MultiPolygon
from shapely.ops import unary_union,transform as tf,linemerge
from shapely import make_valid
D=pickle.load(open('tools/d.pkl','rb'));T=Transformer.from_crs(4326,32648,always_xy=True);tr=T.transform
P=lambda g:tf(tr,g)
def polys(g):
    if g.is_empty:return[]
    if g.geom_type=='Polygon':return[g]
    return [q for p in getattr(g,'geoms',[]) for q in polys(p)]
def lines(g):
    if g.is_empty:return[]
    if g.geom_type in('LineString','LinearRing'):return[g]
    return [q for p in getattr(g,'geoms',[]) for q in lines(p)]
S=tr(*D['SCHOOL']);PPu=tr(*D['PP']);KCu=tr(*D['KC'])
prov={k:(p,P(g)) for k,(p,g) in D['prov'].items()};lake=[P(g) for p,g in D['lake'].values()];dst={k:(p,P(g)) for k,(p,g) in D['dst'].items()};com={k:(p,P(g)) for k,(p,g) in D['com'].items()}
fam=lambda b:[g for g in b]
WATER=[P(g) for g in D['water']];ROADS=[(r[0],r[1],P(LineString(r[4]))) for r in D['roads'] if r[0]<=9];MIN=[P(LineString(r[4])) for r in D['roads'] if r[0] in(11,)];WW=[P(LineString(w[2])) for w in D['ww'] if w[0]==0 or w[1]>12];RAIL=[P(LineString(r)) for r in D['rail'] if len(r)>1]
RP=P(LineString(D['rp']));RK=P(LineString(D['rk']))
PLACES=[('oud',(104.740042,11.821093),'ឧដុង្គ','Oudong'),('prk',(104.804144,11.812568),'ព្រែកក្តាម','Prek Kdam'),('lvk',(104.746563,11.870307),'លង្វែក','Longvek')]
C=dict(land='#f6f1e3',kc='#fbe6c4',kt='#f4c58b',water='#a9cfe0',wl='#6ea6c0',nat='#c8372c',rp='#c2185b',rk='#1f5fa8')
class Map:
    def __init__(s,x0,y0,w,h,k): s.x0,s.y0,s.w,s.h,s.k=x0,y0,w,h,k; s.b=box(x0,y0,x0+w,y0+h);s.o=[]
    def xy(s,x,y): return (x-s.x0)/s.k,(s.y0+s.h-y)/s.k
    def d(s,cs,close=0): return 'M'+'L'.join('%.2f %.2f'%s.xy(*c[:2]) for c in cs)+('Z' if close else '')
    def poly(s,g,**a):
        q=polys(make_valid(g).intersection(s.b)); 
        if q: s.o.append(f'<path d="{"".join(s.d(r.coords,1) for p in q for r in [p.exterior,*p.interiors])}" fill-rule="evenodd" {at(a)}/>')
    def line(s,gs,tol=0,**a):
        L=[l.simplify(tol) for g in gs for l in lines(g.intersection(s.b))]
        if L: s.o.append(f'<path d="{"".join(s.d(l.coords) for l in L)}" fill="none" stroke-linejoin="round" stroke-linecap="round" {at(a)}/>')
    def text(s,x,y,t,size,dx=0,dy=0,halo=1.1,anchor='middle',**a):
        X,Y=s.xy(x,y);s.o.append(tx(X+dx,Y+dy,t,size,halo=halo,anchor=anchor,**a))
at=lambda a:' '.join(f'{k.replace("_","-")}="{v}"' for k,v in a.items())
def tx(x,y,t,size,halo=0,anchor='start',fill='#1c2833',font='Kantumruy Pro',**a):
    h=f'stroke="#fff" stroke-width="{halo}" stroke-opacity=".85" paint-order="stroke" stroke-linejoin="round"' if halo else ''
    return f'<text x="{x:.2f}" y="{y:.2f}" font-size="{size}" text-anchor="{anchor}" fill="{fill}" font-family="{font}" {h} {at(a)}>{t}</text>'
def base(m,lw=1,mini=False):
    m.o.append(f'<rect width="{m.w/m.k:.2f}" height="{m.h/m.k:.2f}" fill="{C["land"]}"/>')
    m.poly(prov['04'][1],fill=C['kc']);m.poly(dst['0405'][1],fill=C['kt'])
    m.line([p.exterior for k,(p_,g) in dst.items() for p in polys(g)],stroke='#a89878',stroke_width=.18*lw,stroke_dasharray=f'{1.2*lw} {.7*lw}')
    m.poly(unary_union([g for g in WATER if g.intersects(m.b)]),fill=C['water'],stroke=C['wl'],stroke_width=.08*lw)
    m.line(WW,stroke=C['wl'],stroke_width=.18*lw)
    m.line([p.exterior for k,(p_,g) in prov.items() for p in polys(g)],stroke='#7d5a8a',stroke_width=.55*lw,stroke_dasharray=f'{3*lw} {.8*lw} {.5*lw} {.8*lw}')
    m.line(RAIL,stroke='#444',stroke_width=.35*lw);m.line(RAIL,stroke='#fff',stroke_width=.2*lw,stroke_dasharray=f'{1.2*lw} {1.2*lw}')
    m.line([g for c,f,g in ROADS if c>=7],8,stroke='#a08c70',stroke_width=.22*lw)
    sec=[g for c,f,g in ROADS if c in(5,6)];tr_=[g for c,f,g in ROADS if c<=4]
    m.line(sec,8,stroke='#8a6d3f',stroke_width=.65*lw);m.line(sec,8,stroke='#ffe08a',stroke_width=.42*lw)
    m.line(tr_,8,stroke='#7a2a20',stroke_width=.95*lw);m.line(tr_,8,stroke='#ef8a62',stroke_width=.65*lw)
def routes(m,lw=1):
    for g,c in((RP,C['rp']),(RK,C['rk'])): m.line([g],4,stroke='#fff',stroke_width=2*lw);m.line([g],4,stroke=c,stroke_width=1.25*lw)
pin=lambda x,y,s=1:f'<g transform="translate({x:.2f} {y:.2f}) scale({s})"><path d="M0 0C-1.6-3.4-4-5-4-8a4 4 0 1 1 8 0c0 3-2.4 4.6-4 8z" fill="#c8241c" stroke="#fff" stroke-width=".5"/><path d="M-2.2-7.4L0-9.6l2.2 2.2v2.2h-4.4z" fill="#fff"/></g>'
FF=''.join(f"@font-face{{font-family:'{f}';font-weight:{w};src:url(data:font/woff2;base64,{base64.b64encode(open(f'fonts/{n}-{s}-{w}-normal.woff2','rb').read()).decode()}) format('woff2');unicode-range:{u}}}" for f,n,ws in(('Moul','moul',(400,)),('Kantumruy Pro','kantumruy-pro',(400,600))) for w in ws for s,u in(('latin','U+0-FF,U+2010-2027,U+2212'),('khmer','U+1780-17FF,U+25CC,U+200B-200D')))
def along(g,pt): return g.project(Point(tr(*pt)))/1e3
KP={k:along(RP,q) for k,q,*_ in PLACES};off={k:RP.distance(Point(tr(*q))) for k,q,*_ in PLACES};print('km along',KP,off)
dp,dk=round(D['dp']/1e3),round(D['dk']/1e3)
W={'km':dict(t='វិទ្យាល័យ ហ៊ុន សែន កំពង់ត្រឡាច',s='ផែនទីទីតាំង និងផ្លូវធ្វើដំណើរពីភ្នំពេញ និងពីទីរួមខេត្តកំពង់ឆ្នាំង',pp='ភ្នំពេញ',kc='ក្រុងកំពង់ឆ្នាំង',sch='វិទ្យាល័យ',kmu='គ.ម',scale='មាត្រដ្ឋាន ១:២៥០ ០០០ (ក្រដាស A3)',leg='សញ្ញាសម្គាល់',L=['វិទ្យាល័យ','ផ្លូវពីភ្នំពេញ','ផ្លូវពីកំពង់ឆ្នាំង','ផ្លូវជាតិ','ផ្លូវខេត្ត','ផ្លូវផ្សេងទៀត','ផ្លូវដែក','ព្រំខេត្ត','ព្រំស្រុក','ផ្ទៃទឹក','ស្រុកកំពង់ត្រឡាច'],by='តាមផ្លូវ',st='បន្ទាត់ត្រង់',qr='ស្កេនដើម្បីរកផ្លូវ',cam='កម្ពុជា',src='ប្រភព៖ ព្រំប្រទល់រដ្ឋបាល ២០២៤, ផ្លូវ និងផ្ទៃទឹក © អ្នករួមចំណែក OpenStreetMap។ ចម្ងាយគណនាតាមបណ្ដាញផ្លូវ ពីវត្តភ្នំ និងពីកណ្ដាលក្រុងកំពង់ឆ្នាំង ដល់ក្លោងទ្វារ។ WGS 84 / UTM 48N',mk='រៀបចំ៖ YAM Sarath, ធ្នូ ២០២៦',addr='ឃុំអូរឫស្សី ស្រុកកំពង់ត្រឡាច ខេត្តកំពង់ឆ្នាំង',csub='ផែនទីបរិវេណសាលា',cscale='មាត្រដ្ឋាន ១:១ ៥០០ (ក្រដាស A3)',csrc='រូបភាពពីដ្រូន ២៥ មីនា ២០២៥ (WGS 84 / UTM 48N)។ ឈ្មោះអគារត្រូវផ្ទៀងផ្ទាត់ជាមួយសាលា។',N='ជ'),
'en':dict(t='Hun Sen Kampong Tralach High School',s='Location and routes from Phnom Penh and Kampong Chhnang town',pp='Phnom Penh',kc='Kampong Chhnang town',sch='School',kmu='km',scale='Scale 1:250 000 (A3 paper)',leg='Legend',L=['School','Route from Phnom Penh','Route from Kampong Chhnang','National road','Provincial road','Other road','Railway','Province boundary','District boundary','Water','Kampong Tralach district'],by='by road',st='straight line',qr='Scan for directions',cam='Cambodia',src='Sources: 2024 administrative boundaries; roads and water © OpenStreetMap contributors. Distances follow the road network from Wat Phnom and from central Kampong Chhnang to the school gate. WGS 84 / UTM 48N',mk='Prepared by YAM Sarath, December 2026',addr='Ou Ruessei commune, Kampong Tralach district, Kampong Chhnang province',csub='Campus map',cscale='Scale 1:1 500 (A3 paper)',csrc='Drone orthophoto, 25 March 2025 (WGS 84 / UTM 48N). Building names need checking by the school.',N='N')}
kn=lambda n,l:str(n).translate(str.maketrans('0123456789','០១២៣៤៥៦៧៨៩')) if l=='km' else str(n)
def qr(s):
    m=segno.make(f'https://www.google.com/maps/dir/?api=1&destination={D["GATE"][1]:.6f},{D["GATE"][0]:.6f}',error='m');M=[list(r) for r in m.matrix];n=len(M);return f'<path d="{"".join(f"M{x} {y}h1v1h-1z" for y,r in enumerate(M) for x,v in enumerate(r) if v)}" fill="#111" transform="scale({s/n})"/>'
def location(l):
    t=W[l];K=lambda n:kn(n,l);k=250;MW,MH=277,338;m=Map(443300,1272100,MW*k,MH*k,k);base(m);routes(m)
    # grid 20 km
    for e in range(460000,512000,20000): X=m.xy(e,0)[0];m.o.append(f'<path d="M{X:.2f} 0V{MH}" stroke="#345" stroke-width=".1" stroke-dasharray=".6 2"/>'+tx(X+.8,MH-1,f'{e//1000} 000 E',2.2,halo=.6,fill='#456'))
    for n in range(1280000,1356000,20000): Y=m.xy(0,n)[1];m.o.append(f'<path d="M0 {Y:.2f}H{MW}" stroke="#345" stroke-width=".1" stroke-dasharray=".6 2"/>'+tx(MW-1,Y-.7,f'{n//1000} 000 N',2.2,halo=.6,anchor='end',fill='#456'))
    nm='name_'+l
    pos={'0401':(453500,1350500),'0406':(451500,1343500),'0408':(449000,1332500),'0407':(452500,1318000),'0404':(481000,1351500),'0402':(485500,1343000),'0405':(476800,1316600),'0809':(490500,1299500),'0509':(462500,1300500),'0301':(494000,1331000),'0303':(507500,1337000),'0807':(498500,1303500),'0803':(507500,1296500),'0609':(503000,1354500),'0307':(507500,1319500),'0808':(467500,1280500)}
    for c,(x,y) in pos.items(): m.text(x,y,dst[c][0][nm],3.5 if c!='0405' else 4.6,fill='#7a6236' if c!='0405' else '#8a3b12',font_weight=600)
    for c,(x,y,r) in {'04':(455800,1326300,0),'08':(490500,1311000,0),'05':(455500,1296000,0),'03':(504000,1328500,0)}.items(): m.text(x,y,prov[c][0][nm] if l=='km' else prov[c][0][nm].upper(),5.6,fill='#7d5a8a',halo=1.2,letter_spacing='.6' if l=='en' else 0)
    def town(u,n,s,dx,dy,an='start',r=1.1): X,Y=m.xy(*u);m.o.append(f'<circle cx="{X:.2f}" cy="{Y:.2f}" r="{r}" fill="#fff" stroke="#1c2833" stroke-width=".55"/>'+tx(X+dx,Y+dy,n,s,halo=1.2,anchor=an,font_weight=600))
    for kk,q,a,b in PLACES: town(tr(*q),a if l=='km' else b,3.5,-2.2 if kk!='prk' else 2.2,1.2 if kk!='prk' else 3,'end' if kk!='prk' else 'start')
    town(PPu,t['pp'],6.6,3.4,2,r=2);town(KCu,t['kc'],5.4,3.6,-1.5,r=1.7)
    # NR5 shields
    for f in(.2,.8):
        for g in(RP,RK): q=g.interpolate(f,normalized=True);X,Y=m.xy(q.x,q.y);m.o.append(f'<rect x="{X-3.6:.2f}" y="{Y-2:.2f}" width="7.2" height="4" rx=".8" fill="#1f5fa8" stroke="#fff" stroke-width=".4"/>'+tx(X,Y+1.05,'NR5' if l=='en' else 'ផ្លូវ ៥',2.6,anchor='middle',fill='#fff',font_weight=600)) if g is RK or f<.5 else None
    # distance flags
    for g,c,dd,f,sx in((RP,C['rp'],dp,.36,-1),(RK,C['rk'],dk,.52,-1)):
        q=g.interpolate(f,normalized=True);X,Y=m.xy(q.x,q.y);X+=sx*21;m.o.append(f'<path d="M{X+12} {Y}L{X+20} {Y}" stroke="{c}" stroke-width=".5"/><rect x="{X-12}" y="{Y-5.5}" width="24" height="11" rx="2" fill="{c}"/>'+tx(X,Y+1.4,f'{K(dd)} {t["kmu"]}',6.2,anchor='middle',fill='#fff',font_weight=600))
    X,Y=m.xy(*S);m.o.append(pin(X,Y,1.35));m.o.append(tx(X+6.5,Y-9.5,t['t'] if l=='km' else 'Hun Sen Kampong Tralach',4.6 if l=='km' else 5,halo=1.4,fill='#a8241c',font='Moul' if l=='km' else 'Kantumruy Pro',font_weight=400 if l=='km' else 600)+('' if l=='km' else tx(X+6.5,Y-4,'High School',5,halo=1.4,fill='#a8241c',font_weight=600)))
    # Cambodia inset
    cb=unary_union([g for p,g in prov.values()]+lake).buffer(60).buffer(-60);iw=62;b=cb.bounds;ik=(b[2]-b[0]+30000)/iw;ih=(b[3]-b[1]+30000)/ik;i=Map(b[0]-15000,b[1]-15000,iw*ik,ih*ik,ik)
    i.o.append(f'<rect width="{iw}" height="{ih:.1f}" fill="#fff"/>');i.poly(cb.simplify(300),fill='#ece4d2',stroke='#7d6b4a',stroke_width=.35);i.line([p.exterior.simplify(300) for p_,g in prov.values() for p in polys(g)],stroke='#b9a987',stroke_width=.12);i.poly(prov['04'][1],fill='#f0b56e',stroke='#8a5a1a',stroke_width=.2)
    for g in lake:i.poly(g,fill=C['water'])
    q0=i.xy(m.x0,m.y0+m.h);i.o.append(f'<rect x="{q0[0]:.2f}" y="{q0[1]:.2f}" width="{m.w/ik:.2f}" height="{m.h/ik:.2f}" fill="none" stroke="#c8241c" stroke-width=".55"/>'+tx(iw-3,ih-3.5,t['cam'],4,anchor='end',font_weight=600));q=i.xy(*S);i.o.append(f'<circle cx="{q[0]:.2f}" cy="{q[1]:.2f}" r=".9" fill="#c8241c"/>')
    ins=f'<g transform="translate({MW-iw-3} 3)">{"".join(i.o)}<rect width="{iw}" height="{ih:.1f}" fill="none" stroke="#1c2833" stroke-width=".35"/></g>'
    # legend
    sw=[pin(6,5,.5),*[f'<path d="M0 2.4H12" stroke="{c}" stroke-width="{w}"/>' for c,w in((C['rp'],1.3),(C['rk'],1.3))],'<path d="M0 2.4H12" stroke="#7a2a20" stroke-width=".95"/><path d="M0 2.4H12" stroke="#ef8a62" stroke-width=".65"/>','<path d="M0 2.4H12" stroke="#8a6d3f" stroke-width=".65"/><path d="M0 2.4H12" stroke="#ffe08a" stroke-width=".42"/>','<path d="M0 2.4H12" stroke="#a08c70" stroke-width=".25"/>','<path d="M0 2.4H12" stroke="#444" stroke-width=".4"/><path d="M0 2.4H12" stroke="#fff" stroke-width=".22" stroke-dasharray="1.2 1.2"/>','<path d="M0 2.4H12" stroke="#7d5a8a" stroke-width=".55" stroke-dasharray="3 .8 .5 .8"/>','<path d="M0 2.4H12" stroke="#a89878" stroke-width=".3" stroke-dasharray="1.2 .7"/>',f'<rect y=".4" width="12" height="4" fill="{C["water"]}" stroke="{C["wl"]}" stroke-width=".15"/>',f'<rect y=".4" width="12" height="4" fill="{C["kt"]}"/>']
    leg=f'<g transform="translate(3 {MH-81})"><rect width="74" height="78" fill="#fffdf7" stroke="#1c2833" stroke-width=".35"/>'+tx(4,7,t['leg'],4.4,font_weight=600)+''.join(f'<g transform="translate(4 {10.5+j*5.9:.1f})">{s}{tx(15,3.6,n,3.3)}</g>' for j,(s,n) in enumerate(zip(sw,t['L'])))+'</g>'
    na=f'<g transform="translate(12 8)"><path d="M0 0L4 14L0 11L-4 14Z" fill="#1c2833"/>'+tx(0,20,t['N'],5,anchor='middle',halo=1,font_weight=600)+'</g>'
    sb=f'<g transform="translate(86 {MH-13})"><rect x="-5" y="-7" width="93" height="18" fill="#fffdf7" fill-opacity=".9"/>'+''.join(f'<rect x="{j*20}" width="20" height="1.8" fill="{"#1c2833" if j%2==0 else "#fff"}" stroke="#1c2833" stroke-width=".25"/>' for j in range(4))+''.join(tx(j*20,-1.2,K(j*5)+(' '+t['kmu'] if j==4 else ''),3,anchor='middle') for j in range(5))+tx(40,7,t['scale'],3.3,anchor='middle')+'</g>'
    # route strip
    TOT=dp+dk;SX=lambda km:23+(TOT-km)/TOT*232
    st=f'<g transform="translate(0 0)"><path d="M{SX(0)} 11H{SX(dp)}" stroke="{C["rp"]}" stroke-width="2"/><path d="M{SX(dp)} 11H{SX(TOT)}" stroke="{C["rk"]}" stroke-width="2"/>'
    for km,n,big in[(0,t['pp'],1),(TOT,t['kc'],1)]+[(KP[k],a if l=='km' else b,0) for k,q,a,b in PLACES if k!='prk']: st+=f'<circle cx="{SX(km):.1f}" cy="11" r="{1.9 if big else 1.2}" fill="#fff" stroke="#1c2833" stroke-width=".6"/>'+tx(SX(km)+(0 if big or km>42 else -1.5),17.5,n,4 if big else 3.2,anchor='middle' if big or km>42 else 'start',font_weight=600 if big else 400)+(tx(SX(km),7.4,K(round(km)),3,anchor='middle',fill='#5a6772') if not big else '')
    st+=pin(SX(dp),11,.95)+tx(SX(dp),17.5,t['sch'],4,anchor='middle',fill='#a8241c',font_weight=600)
    for a,b,d,s_,c in((0,dp,dp,math.dist(PPu,S)/1e3,C['rp']),(dp,TOT,dk,math.dist(KCu,S)/1e3,C['rk'])): x=SX(a+(b-a)*(.36 if a==0 else .5));st+=tx(x,7.6,f'{K(d)} {t["kmu"]} {t["by"]}',4.6,anchor='middle',fill=c,font_weight=600)+tx(x,22.6,f'({t["st"]} {K(round(s_))} {t["kmu"]})',3,anchor='middle',fill='#5a6772')
    st+='</g>'
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 297 420" width="297mm" height="420mm"><rect width="297" height="420" fill="#fff"/>{tx(10,18,t["t"],9.5 if l=="km" else 10,fill="#a8241c",font="Moul" if l=="km" else "Kantumruy Pro",font_weight=400 if l=="km" else 600)}{tx(10,27,t["s"],4.6)}{tx(10,33.2,t["addr"],3.8,fill="#5a6772")}<g transform="translate(265 7)">{qr(22)}</g>{tx(276,32.8,t["qr"],2.9,anchor="middle")}<svg x="10" y="36" width="{MW}" height="{MH}" viewBox="0 0 {MW} {MH}">{"".join(m.o)}{ins}{leg}{na}{sb}</svg><rect x="10" y="36" width="{MW}" height="{MH}" fill="none" stroke="#1c2833" stroke-width=".6"/><g transform="translate(10 376)">{st}</g>'
    w=t['src'];cut=w.find('។ ')+1 if l=='km' else w.find('. ')+1
    return svg+tx(10,407,w[:cut],2.8,fill='#5a6772')+tx(10,411.6,w[cut:].strip(),2.8,fill='#5a6772')+tx(287,415.6,t['mk'],2.8,anchor='end',fill='#5a6772')+'</svg>'
def campus(l):
    t=W[l];J=json.load(open('tools/b.json'));k=1.5;MW,MH=560/k,300/k;X=lambda x:(x+262)/k;Y=lambda z:(z+150)/k
    im=''.join(f'<image x="{i*MW/2}" width="{MW/2+.05}" height="{MH}" preserveAspectRatio="none" href="data:image/jpeg;base64,{base64.b64encode(open(f"ground-hi-{i}.jpg","rb").read()).decode()}"/>' for i in(0,1))
    items=[b for b in J['b'] if b.get('km')]+J['p'];o=''
    for n,b in enumerate(items,1):
        x,y=X(b['x']),Y(b['z'])
        if 'w' in b:o+=f'<rect x="{-b["w"]/2/k:.2f}" y="{-b["d"]/2/k:.2f}" width="{b["w"]/k:.2f}" height="{b["d"]/k:.2f}" transform="translate({x:.2f} {y:.2f}) rotate({b["rot"]})" fill="none" stroke="#ffe600" stroke-width=".5"/>'
        o+=f'<circle cx="{x:.2f}" cy="{y:.2f}" r="3.1" fill="#a8241c" stroke="#fff" stroke-width=".5"/>'+tx(x,y+1.3,kn(n,l),3.7,anchor='middle',fill='#fff',font_weight=600)
    o+=f'<g transform="translate({MW-14} 16)"><circle r="11" fill="#fff" fill-opacity=".88"/><g transform="rotate(-16)"><path d="M0-8L3 6L0 4L-3 6Z" fill="#1c2833"/></g>{tx(-6.1,-5.2,t["N"],3.8,anchor="middle",font_weight=600)}</g>'
    o+=f'<g transform="translate({MW-92} {MH-12})"><rect x="-5" y="-6" width="95" height="16" fill="#fff" fill-opacity=".9"/>'+''.join(f'<rect x="{j*50/k/1.6667:.2f}" width="20" height="1.8" fill="{"#1c2833" if j%2==0 else "#fff"}" stroke="#1c2833" stroke-width=".25"/>' for j in range(4))+''.join(tx(j*20,-1,kn(j*30,l)+((' ម' if l=='km' else ' m') if j==4 else ''),3,anchor='middle') for j in range(5))+tx(40,6.6,t['cscale'],3.1,anchor='middle')+'</g>'
    # arrow signs on the road
    for z,lab,d in((-128,t['kc'],-1),(128,t['pp'],1)): o+=f'<g transform="translate({X(-243)} {Y(z)})"><path d="M0 {d*9}L3 {d*3}H1.1V{-d*7}H-1.1V{d*3}H-3Z" fill="#1f5fa8" stroke="#fff" stroke-width=".4"/>{tx(5,1,lab+" "+kn(dk if d<0 else dp,l)+" "+t["kmu"],3.8,halo=1.2,fill="#1f5fa8",font_weight=600)}</g>'
    col=6;rows=math.ceil(len(items)/4);lg=''.join(tx(23+(j//rows)*95,254+(j%rows)*col,f'<tspan font-weight="600" fill="#a8241c">{kn(j+1,l)}</tspan>  {b[l]}',3.7) for j,b in enumerate(items))
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 297" width="420mm" height="297mm"><rect width="420" height="297" fill="#fff"/>{tx(23.3,20,t["t"],10,fill="#a8241c",font="Moul" if l=="km" else "Kantumruy Pro",font_weight=400 if l=="km" else 600)}{tx(23.3,30,t["csub"],5.2)}{tx(396.6,30,t["addr"],3.8,anchor="end",fill="#5a6772")}<svg x="23.3" y="40" width="{MW}" height="{MH}" viewBox="0 0 {MW} {MH}">{im}{o}</svg><rect x="23.3" y="40" width="{MW:.2f}" height="{MH}" fill="none" stroke="#1c2833" stroke-width=".6"/>{lg}{tx(23.3,290,t["csrc"],2.9,fill="#5a6772")}{tx(396.6,290,t["mk"],2.9,anchor="end",fill="#5a6772")}</svg>'
if __name__=='__main__':
    from playwright.sync_api import sync_playwright;import os;os.makedirs('maps',exist_ok=True)
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
        for n,f,w,h in(('location-map',location,297,420),('campus-map',campus,420,297)):
            for l in('km','en'):
                s=f(l);g=b.new_page(viewport={'width':round(w*3.7795),'height':round(h*3.7795)},device_scale_factor=1.35);g.set_content(f'<style>{FF}@page{{size:{w}mm {h}mm;margin:0}}body{{margin:0}}svg{{display:block}}</style>{s}');g.evaluate('document.fonts.ready');g.wait_for_timeout(400)
                g.screenshot(path=f'tools/{n}-{l}.png');g.pdf(path=f'maps/{n}-{l}.pdf',width=f'{w}mm',height=f'{h}mm',print_background=True,page_ranges='1');g.close();print(n,l,os.path.getsize(f'maps/{n}-{l}.pdf'))
        # texture and data of the 3D location map (no text, no routes)
        import numpy as np
        m=Map(443300,1272100,277*250,338*250,250);base(m,1.25);g=b.new_page(viewport={'width':1385,'height':1690},device_scale_factor=2.2)
        g.set_content(f'<style>body{{margin:0}}svg{{display:block}}</style><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 277 338" width="1385" height="1690">{"".join(m.o)}</svg>');g.screenshot(path='location.jpg',type='jpeg',quality=86);b.close()
    q=lambda u:[round((u[0]-S[0])/1e3,3),round((S[1]-u[1])/1e3,3)]
    ln=lambda g,t:[q(c) for c in g.simplify(t).coords]
    kt=dst['0405'][1];kc=prov['04'][1]
    # lon/lat -> campus metres (second-order fit, valid within 3 km)
    t=math.radians(16);co,si=math.cos(t),math.sin(t);A=[];Bx=[];lo0,la0=D['SCHOOL']
    for i in range(-10,11):
        for j in range(-10,11):
            u,v=i*.003,j*.003;e,n=tr(lo0+u,la0+v);e-=468848.895;n=1318890.55-n;A.append([1,u,v,u*u,u*v,v*v]);Bx.append([co*e+si*n,-si*e+co*n])
    F,res,_,_=np.linalg.lstsq(np.array(A),np.array(Bx),rcond=None);print('fit max err m',abs(np.array(A)@F-np.array(Bx)).max())
    json.dump(dict(ext=[*q((443300,1272100+84500)),69.25,84.5],pp=ln(RP,6),kc=ln(RK,6),dist=[round(D['dp']/1e3,1),round(D['dk']/1e3,1)],district=[ln(p.exterior,15) for p in polys(kt)],province=[ln(p.exterior,40) for p in polys(kc.intersection(m.b))],places=[dict(id=k,km=a,en=b_,p=q(tr(*c))) for k,c,a,b_ in PLACES],PP=q(PPu),KC=q(KCu),gate=[round(D['GATE'][1],6),round(D['GATE'][0],6)],ll0=[lo0,la0],fit=F.T.tolist()),open('location-data.json','w'),ensure_ascii=False,separators=(',',':'))
