// Sculpts the figures as signed distance fields and extracts meshes with surface nets.
// gcc -O3 -march=native -ffast-math -fopenmp sculpt.c -lm -o sculpt && ./sculpt out/
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
typedef float F; typedef struct {F x,y,z;} V; typedef struct {F d; int m;} H;
#define v(a,b,c) ((V){a,b,c})
static inline V sub(V a,V b){return v(a.x-b.x,a.y-b.y,a.z-b.z);} static inline V add(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);} static inline V mul(V a,F k){return v(a.x*k,a.y*k,a.z*k);}
static inline F dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} static inline F len(V a){return sqrtf(dot(a,a));} static inline V nrm(V a){return mul(a,1/(len(a)+1e-9f));}
static inline F mn(F a,F b){return a<b?a:b;} static inline F mx(F a,F b){return a>b?a:b;} static inline F cl(F x,F a,F b){return x<a?a:x>b?b:x;} static inline F ss(F a,F b,F x){F t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t);} static inline F lp(F a,F b,F t){return a+(b-a)*t;}
static inline F su(F a,F b,F k){F h=mx(k-fabsf(a-b),0)/k;return mn(a,b)-h*h*k*.25f;} static inline F sb(F a,F b,F k){return -su(-a,b,k);} // smooth union, a minus b
static inline F el(V p,V c,V r){V q=sub(p,c);V a=v(q.x/r.x,q.y/r.y,q.z/r.z),b=v(a.x/r.x,a.y/r.y,a.z/r.z);F k0=len(a),k1=len(b);return k1<1e-6f?-mn(r.x,mn(r.y,r.z)):k0*(k0-1)/k1;}
static inline F sp(V p,V c,F r){return len(sub(p,c))-r;}
static inline F cap(V p,V a,V b,F r0,F r1){V pa=sub(p,a),ba=sub(b,a);F h=cl(dot(pa,ba)/dot(ba,ba),0,1);return len(sub(pa,mul(ba,h)))-lp(r0,r1,h);}
static inline F box(V p,V c,V h,F r){V q=v(fabsf(p.x-c.x)-h.x+r,fabsf(p.y-c.y)-h.y+r,fabsf(p.z-c.z)-h.z+r);return len(v(mx(q.x,0),mx(q.y,0),mx(q.z,0)))+mn(mx(q.x,mx(q.y,q.z)),0)-r;}
static inline V ry(V p,F a){F c=cosf(a),s=sinf(a);return v(c*p.x-s*p.z,p.y,s*p.x+c*p.z);} static inline V rx(V p,F a){F c=cosf(a),s=sinf(a);return v(p.x,c*p.y-s*p.z,s*p.y+c*p.z);} static inline V rz(V p,F a){F c=cosf(a),s=sinf(a);return v(c*p.x-s*p.y,s*p.x+c*p.y,p.z);}
static F hash(int x,int y,int z){unsigned h=x*374761393u+y*668265263u+z*2147483647u;h=(h^(h>>13))*1274126177u;return ((h^(h>>16))&0xffff)/65535.f;}
static F noise(V p){int x=floorf(p.x),y=floorf(p.y),z=floorf(p.z);F a=p.x-x,b=p.y-y,c=p.z-z;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);F r=0;for(int i=0;i<8;i++){int X=i&1,Y=i>>1&1,Z=i>>2;r+=hash(x+X,y+Y,z+Z)*(X?a:1-a)*(Y?b:1-b)*(Z?c:1-c);}return r*2-1;}
enum{SKIN,HAIR,CLOTH,TRIM,STEEL,GOLD,LINEN,LEATHER,WOOD,EYE,IRIS,LIP};
static inline void U(H*h,F d,int m){if(d<h->d){h->d=d;h->m=m;}}
static inline void K(H*h,F d,int m,F k){F o=h->d;int keep=o<d?h->m:m;h->d=su(o,d,k);h->m=keep;}

// ---------- head, meters, origin mid head between the ears, facing +z. age 0..1
static F faceSkin(V p,F age){
  F ax=fabsf(p.x);V q=v(ax,p.y,p.z);
  F d=el(p,v(0,.034,-.014),v(.0745,.088,.094));
  d=su(d,el(p,v(0,-.03,.02),v(.0565,.082,.0665)),.03f);
  d=su(d,cap(q,v(.052,-.055,-.004),v(.014,-.1,.062),.012f,.013f),.03f); // jaw line
  d=su(d,sp(p,v(0,-.099,.068),.0165),.022f);
  d=su(d,sp(q,v(.0445,-.014,.052),.0155),.04f); // cheekbone
  d=sb(d,el(q,v(.056,-.06,.071),v(.014,.022,.0125)),.034f); // hollow cheek
  d=su(d,cap(q,v(.004,.019,.0835),v(.041,.0225,.069),.0085f,.0085f),.016f); // brow
  d=sb(d,el(q,v(.0315,.0005,.092),v(.0195,.0125,.0185)),.012f); // socket
  // nose
  F n=cap(p,v(0,.016,.082),v(0,-.026,.1045),.0062f,.0088f);n=su(n,sp(p,v(0,-.032,.1065),.0098),.009f);n=su(n,el(q,v(.0112,-.0365,.095),v(.0075,.0072,.011)),.007f);n=su(n,cap(q,v(.0085,.005,.076),v(.013,-.032,.08),.006f,.009f),.012f);
  d=su(d,n,.0085f); d=sb(d,el(q,v(.0058,-.0435,.0985),v(.0034,.0045,.0058)),.003f);
  d=sb(d,cap(p,v(0,-.045,.096),v(0,-.056,.0945),.0028f,.0035f),.005f); // philtrum
  // mouth mound
  d=su(d,el(p,v(0,-.066,.073),v(.027,.021,.0185)),.014f);
  F fold=cap(q,v(.0175,-.034,.09),v(.031,-.066,.0755),.0016f,.0022f);d=sb(d,fold,lp(.006f,.011f,age));
  {V r=sub(q,v(.0755,-.002,-.012));r=ry(rx(r,-.18f),-.35f);F e=el(r,v(0,0,0),v(.0065,.0285,.0165));e=sb(e,el(r,v(.0065,.002,.002),v(.005,.0195,.0095)),.004f);e=su(e,el(r,v(.0035,-.004,.006),v(.0028,.012,.0032)),.003f);d=su(d,e,.008f);}
  d=su(d,cap(p,v(0,-.075,-.02),v(0,-.215,-.036),.051f,.057f),.03f);
  d=su(d,cap(q,v(.05,-.05,-.03),v(.014,-.205,.022),.0115f,.0105f),.03f); d=su(d,sp(p,v(0,-.135,.031),.011),.02f);
  if(age>.4f)d+=age*.0011f*sinf((p.y-.05f)*420)*ss(.03,.05,p.y)*ss(.05,.075,p.z)*ss(.05,.02,ax);
  return d;
}
static void head(H*h,V p,F age,int beard,int hair){
  F ax=fabsf(p.x);V q=v(ax,p.y,p.z);if(len(sub(p,v(0,-.04,0)))>.32f){U(h,len(sub(p,v(0,-.04,0)))-.26f,h->m);return;}
  F d=faceSkin(p,age);H f={d,SKIN};
  // lips
  F up=mn(cap(q,v(0,-.0618,.0925),v(.0095,-.0607,.0905),.0036f,.0038f),cap(q,v(.0095,-.0607,.0905),v(.0245,-.0668,.0785),.0038f,.0015f)),lo=cap(q,v(0,-.0725,.0905),v(.02,-.069,.0805),.0056f,.002f);
  F l=su(up,lo,.0035f);l=sb(l,cap(q,v(0,-.0668,.0985),v(.026,-.0675,.081),.0013f,.0012f),.0028f);{F o=f.d;f.d=su(o,l,.0045f);if(l<o+.0004f)f.m=LIP;}
  f.d=sb(f.d,cap(q,v(0,-.0668,.0985),v(.0265,-.0678,.0805),.0011f,.0009f),.0025f);
  // eyelids round an almond opening. The eyeballs are added in the scene
  V ec=v(.0312,.0008,.0685),r=sub(q,ec);F t=(r.x-.0005f)/.0128f,hu=.0047f*mx(0,1-t*t*(1+.25f*t)),hl=.0042f*mx(0,1-t*t),yy=r.y-.0004f-r.x*.06f,op=yy>0?hu-yy:hl+yy;
  F lid=len(r)-.0141f;lid=mx(lid,r.z<0?-r.z-.02f:-1);F lr=mx(lid,op*.8f);F o=f.d;f.d=su(o,lr,.004f);
  if(op>0&&r.z>0)f.d=mx(f.d,mn(op*.9f,.0149f-len(r)));
  // brows
  F bw=cap(q,v(.013,.0195,.0905),v(.03,.0255,.0855),.0036f,.0034f);bw=mn(bw,cap(q,v(.03,.0255,.0855),v(.046,.0205,.0725),.0034f,.0018f));bw+=.0009f*sinf(p.x*2600+p.y*900);if(bw<f.d+.0002f)f.m=HAIR;f.d=mn(f.d,bw);
  if(hair){ // short cut swept back
    F th=atan2f(p.x,p.z+.02f);F st=.0026f*sinf(th*46+p.y*70+3*noise(mul(p,34)))+.0035f*noise(mul(p,55))+.004f*noise(mul(p,22));
    F hd=el(p,v(0,.0385,-.0195),v(.0825,.0945,.1025))-st;F line=.066f-.026f*ss(.02,.06,ax)+.006f*sinf(p.x*75+1)+.004f*sinf(p.x*190);
    F front=(p.z>.0?(line-p.y)+.0:-1);F side=p.z>-.012f?(.004f+(p.z+.012f)*1.2f-p.y+.0f):-(p.y+.062f+.02f);
    F cut=mx(p.z>.035f?front:-1,mx(p.z<=.035f&&p.z>.006f&&ax>.045f?(-.004f-p.y):-1,p.y<-.075f?-.075f-p.y:-1));(void)side;
    F ear=.033f-len(v((ax-.078f)*.6f,p.y+.006f,p.z+.012f));hd=mx(hd,cut);hd=mx(hd,ear*.8f);K(&f,hd,HAIR,.004f);
  }
  if(beard){F st=.003f*sinf(p.x*520+7*noise(mul(p,30)))+.004f*noise(mul(p,60));F b=el(p,v(0,-.092,.048),v(.057,.05,.05));b=su(b,el(p,v(0,-.135,.062),v(.034,.052,.026)),.03f);b=su(b,cap(q,v(.064,-.012,.004),v(.052,-.07,.03),.009f,.02f),.02f);b-=st;
    b=sb(b,el(p,v(0,-.0675,.098),v(.0245,.0098,.02)),.008f);b=mx(b,p.y+.006f+.0f); b=mx(b,-(sp(q,v(.026,-.018,.09),.034)));F m=cap(q,v(.004,-.0545,.0985),v(.031,-.0655,.081),.0062f,.0035f)-st*.7f;b=mn(b,m);K(&f,b,HAIR,.004f);}
  U(h,f.d,f.m);
}
// ---------- parts
typedef struct{F y,rx,rz,cx,cz;}Ring;
static F tubeR(V p,const Ring*r,int n,F folds,F amp,F ph,F*th){int i=0;while(i<n-2&&p.y>r[i+1].y)i++;F t=cl((p.y-r[i].y)/(r[i+1].y-r[i].y),0,1);t=t*t*(3-2*t);F ax=lp(r[i].rx,r[i+1].rx,t),az=lp(r[i].rz,r[i+1].rz,t),x=p.x-lp(r[i].cx,r[i+1].cx,t),z=p.z-lp(r[i].cz,r[i+1].cz,t);F a=atan2f(x/ax,z/az);if(th)*th=a;
  F top=(p.y-r[0].y)/(r[n-1].y-r[0].y),k=amp*powf(cl(1-top,0,1),.75f);F w=a*folds+ph+.55f*sinf(p.y*3.1f+a*2)+.35f*sinf(p.y*7+a*3),fo=k*(sinf(w)*.75f+.35f*sinf(w*1.63f+1.7f+p.y*2));
  F q=sqrtf(x*x/(ax*ax)+z*z/(az*az))+1e-5f,g=(q-1)*mn(ax,az)*mx(.6f,1)-fo;F cy=mx(r[0].y-p.y,p.y-r[n-1].y);return mx(g*.72f,cy);}
static void hand(H*h,V p,V w,V dir,V up,int m,F s){ // open hand
  V x=nrm(dir),z=nrm(sub(up,mul(x,dot(up,x)))),y=v(x.y*z.z-x.z*z.y,x.z*z.x-x.x*z.z,x.x*z.y-x.y*z.x);V q0=sub(p,w);V q=mul(v(dot(q0,x),dot(q0,y),dot(q0,z)),1/s);if(len(sub(q,v(.08,0,0)))>.2f){U(h,(len(sub(q,v(.08,0,0)))-.13f)*s,h->m);return;}
  F d=el(q,v(.045,0,0),v(.05,.04,.016));for(int i=0;i<4;i++){F o=(i-1.5f)*.0195f,l=.075f-.012f*fabsf(i-1.35f),sp2=(i-1.5f)*.09f;V a=v(.082,o,0),b=v(.082+l*.55f,o+sp2*l*.6f,.007),c=v(.082+l,o+sp2*l,-.006-.012f*(i%2));F f=su(cap(q,a,b,.0095f,.0085f),cap(q,b,c,.0085f,.0068f),.004f);d=su(d,f,.008f);}
  F t=su(cap(q,v(.02,-.028,.004),v(.055,-.063,.014),.013f,.0105f),cap(q,v(.055,-.063,.014),v(.085,-.074,.012),.0105f,.008f),.005f);d=su(d,t,.012f);d=su(d,cap(q,v(-.04,0,0),v(.01,0,0),.023f,.024f),.02f);U(h,d*s,m);}
static void fist(H*h,V p,V c,V axis,V fwd,int m,F s){V z=nrm(axis),x=nrm(sub(fwd,mul(z,dot(fwd,z)))),y=v(z.y*x.z-z.z*x.y,z.z*x.x-z.x*x.z,z.x*x.y-z.y*x.x);V q0=sub(p,c),q=mul(v(dot(q0,x),dot(q0,y),dot(q0,z)),1/s);if(len(q)>.2f){U(h,(len(q)-.12f)*s,h->m);return;}F d=el(q,v(-.012,0,0),v(.036,.036,.045));for(int i=0;i<4;i++)d=su(d,cap(q,v(.012,-.03,(i-1.5f)*.021f),v(.03,.016,(i-1.5f)*.021f),.0125f,.0115f),.006f);d=su(d,cap(q,v(-.01,.03,.03),v(.03,.026,.02),.013f,.011f),.008f);U(h,d*s,m);}
static F fold(V p){return .016f*fabsf(noise(mul(p,9.5f)))+.007f*fabsf(noise(mul(p,21)))-.009f;}
static F shell(F d,F t){return fabsf(d)-t;}
static void helmet(H*h,V p0,int kind){ // 0 king's open helm with raised visor and crown, 1 morion
  V p=p0;F ax=fabsf(p.x);if(kind==1){p=rx(p,.1f);F d=el(p,v(0,.045,-.012),v(.098,.115,.118));d=mx(d,.03f-p.y);F comb=mx(el(p,v(0,.1,-.012),v(.010,.098,.128)),.05f-p.y);d=su(d,comb,.012f);F e=len(v(p.x/.125f,0,(p.z+.008f)/.19f));F by=.034f+.05f*powf(cl(fabsf(p.z+.008f)/.19f,0,1.2),2.4f)-.018f*cl(ax/.125f,0,1);F br=mx(fabsf(p.y-by)-.0035f,(e-1)*.12f);br=mx(br,-(e-.72f)*.12f);d=su(d,br*.8f,.008f);U(h,d,STEEL);F rv=1e9;for(int i=0;i<12;i++){F a=i*.5236f;rv=mn(rv,sp(p,v(sinf(a)*.1,.043,-.012+cosf(a)*.121),.0055));}U(h,rv,GOLD);return;}
  F sk=el(p,v(0,.03,-.014),v(.1,.128,.125));F bowl=mx(shell(sk,.0045f),mx(.012f-p.y,-1)); // skull
  F back=mx(shell(sk,.0045f),mx(p.z-.012f,-.145f-p.y));F d=mn(bowl,back);F ridge=mx(el(p,v(0,.034,-.014),v(.008,.145,.142)),.03f-p.y);d=su(d,ridge,.01f);
  F tail=el(p,v(0,-.135,-.07),v(.125,.055,.12));tail=mx(shell(tail,.005f),mx(p.z+.03f,-.17f-p.y));d=su(d,tail,.012f);
  // cheek plates
  F ck=mx(shell(el(p,v(0,-.045,0),v(.098,.115,.108)),.0045f),mx(.066f-ax,mx(p.y-.02f,-.14f-p.y)));ck=mx(ck,p.z-.055f);d=su(d,ck,.008f);
  // raised visor, tilted up over the brow
  V q=rx(sub(p,v(0,.045,0)),1.02f);F vz=el(q,v(0,-.01,.012),v(.112,.075,.15));vz=mx(shell(vz,.005f),mx(.035f-q.z,-(1.f)));for(int s=-1;s<=1;s+=2)for(int i=0;i<4;i++)vz=mx(vz,-box(q,v(s*(.026f+i*.0),-.034+i*.017,.14),v(.017,.0032,.05),.002));d=mn(d,vz);
  F peak=mx(shell(el(p,v(0,.032,0),v(.106,.03,.15)),.004f),mx(.07f-p.z,.028f-p.y));d=su(d,peak,.006f);
  for(int s=-1;s<=1;s+=2)d=su(d,mx(len(v(0,p.y-.03f,p.z-.005f))-.022f,fabsf(p.x-s*.101f)-.008f),.004f);U(h,d,STEEL);
  F a=atan2f(p.x,p.z+.014f),R=len(v(p.x/.107f,0,(p.z+.014f)/.132f));F cr=(fabsf(R-1.0f)-.035f)*.1f;F tp=.092f+.036f*powf(.5f+.5f*cosf(a*8),2.2f);cr=mx(cr,mx(p.y-tp,.066f-p.y));U(h,cr*.8f,GOLD);F bd=(fabsf(R-1.02f)-.045f)*.1f;U(h,mx(bd,fabsf(p.y-.07f)-.0055f),GOLD);for(int i=0;i<8;i++){F t=i*.7854f;U(h,sp(p,v(sinf(t)*.109,.133,-.014+cosf(t)*.134),.0085),GOLD);}
}
static void partisan(H*h,V p,V a,V b){V d=nrm(sub(b,a));U(h,cap(p,a,b,.0135f,.0135f),WOOD);V q=sub(p,b);F y=dot(q,d);V r=sub(q,mul(d,y));F x=r.x*.8f+r.z*.6f,z=-r.x*.6f+r.z*.8f;F w=y<.08f?lp(.02f,.085f,ss(0,.08,y)):lp(.045f,.0f,cl((y-.08f)/.36f,0,1));F bl=mx(fabsf(z)-.006f*(1-.6f*fabsf(x)/(w+.001f)),mx(fabsf(x)-w,mx(-y,y-.44f)));U(h,bl*.6f,STEEL);U(h,cap(p,add(b,mul(d,-.12f)),b,.018f,.021f),STEEL);F tas=cap(p,add(b,mul(d,-.2f)),add(b,mul(d,-.1f)),.035f,.017f)+.003f*sinf(atan2f(x,z)*14);U(h,tas,TRIM);}
static void boots(H*h,V p,F sx,F fz,F s){ (void)s; V q=sub(p,v(sx,0,fz));q=ry(q,sx>0?-.35f:.35f);F d=el(q,v(0,.035,.06),v(.048,.05,.135));d=su(d,cap(q,v(0,.06,0),v(0,.36,-.01),.05f,.062f),.05f);d=mx(d,-q.y);U(h,d,LEATHER);}

static H horatio(V p){H h={9,CLOTH};
  V hp=sub(p,v(0,1.655,.012));hp=ry(hp,.06f);head(&h,rx(hp,-.04f),.1f,0,1);
  // linen collar
  {F a=atan2f(p.x,p.z);F R=len(v(p.x,0,p.z-.0f));F y=1.487f+.02f*(R-.08f)*8*-.6f+.0085f*sinf(a*22);F d=mx(fabsf(p.y-y)-.006f,mx(R-.142f,.05f-R));U(&h,d*.6f,LINEN);}
  // doublet
  static const Ring T[]={{.95,.165,.125,0,0},{1.1,.158,.12,0,0},{1.28,.19,.135,0,.005},{1.4,.17,.115,0,0},{1.47,.075,.07,0,-.01}};F t=tubeR(p,T,5,0,0,0,0);for(int i=0;i<11;i++){U(&h,sp(p,v(0,1.0+i*.042,.128+.012*sinf(i*.32f)),.0085),GOLD);}U(&h,t,TRIM);
  // gown, open in front
  static const Ring G[]={{.02,.34,.31,0,-.02},{.4,.3,.27,0,-.02},{.85,.245,.205,0,-.01},{1.15,.225,.18,0,-.01},{1.36,.225,.16,0,-.015},{1.45,.15,.115,0,-.02},{1.5,.075,.075,0,-.03}};F th;F g=tubeR(p,G,7,11,.034f,.4f,&th);F in=g+.014f;g=mx(g,-in);F op=lp(.38f,.3f,ss(.2,1.2,p.y))+.05f*sinf(p.y*5);F ed=(op-fabsf(th))*.2f;g=mx(g,ed);U(&h,g*.9f,CLOTH);
  F fur=mx(tubeR(p,G,7,11,.034f,.4f,0)-.013f-.004f*noise(mul(p,70)),fabsf(fabsf(th)-op-.10f)*.22f-.024f);if(p.y>.1f)U(&h,fur*.85f,HAIR+0);
  static const Ring S[]={{.04,.2,.17,0,0},{.5,.18,.15,0,0},{1.0,.165,.125,0,0}};U(&h,tubeR(p,S,3,7,.02f,0,0)*.9f,TRIM);boots(&h,p,.1,.05,1);boots(&h,p,-.1,.0,1);
  // right arm thrown up toward the thing, left hand at the chest
  V s=v(-.195,1.4,-.01),e=v(-.36,1.24,.15),w=v(-.37,1.36,.38);F sl=cap(p,s,e,.075f,.088f);sl=su(sl,cap(p,e,add(e,mul(sub(w,e),.72f)),.088f,.112f),.04f);sl+=.009f*sinf(p.y*46+p.x*30+p.z*18)+fold(p);
  {V q=sub(p,add(e,v(0,-.17,.07)));F hang=el(q,v(0,0,0),v(.06,.24,.12))+.012f*sinf(q.z*60+q.y*8);sl=su(sl,hang,.06f);}U(&h,sl*.8f,CLOTH);U(&h,cap(p,e,w,.034f,.029f),TRIM);U(&h,cap(p,add(w,v(0,-.01,-.035)),w,.038f,.044f)+.003f*sinf(p.x*230+p.y*200),LINEN);hand(&h,p,w,v(-.02,.75,.6),v(.35,.4,-.6),SKIN,1.02f);
  V s2=v(.195,1.4,-.01),e2=v(.29,1.13,.06),w2=v(.1,1.17,.225);F s3=cap(p,s2,e2,.075f,.092f);s3=su(s3,cap(p,e2,add(e2,mul(sub(w2,e2),.7f)),.092f,.095f),.04f);s3+=.009f*sinf(p.y*44-p.x*30)+fold(p);{V q=sub(p,add(e2,v(-.02,-.2,.03)));s3=su(s3,el(q,v(0,0,0),v(.07,.26,.1))+.012f*sinf(q.z*50+q.x*40),.06f);}U(&h,s3*.8f,CLOTH);U(&h,cap(p,add(w2,v(.035,-.005,-.02)),w2,.037f,.042f)+.003f*sinf(p.y*230+p.z*200),LINEN);hand(&h,p,w2,v(-.8,.42,.18),v(0,.2,1),SKIN,.98f);
  return h;}
static void plateLeg(H*h,V p,F s,V k,V a){V hip=v(s*.1,.95,0);F d=cap(p,hip,k,.092f,.066f);d=su(d,sp(p,add(k,v(0,0,.012)),.07),.012f);d=mn(d,cap(p,add(k,v(0,-.06,0)),a,.064f,.047f));F fin=mx(el(p,add(k,v(s*.055,0,.0)),v(.014,.06,.06)),-9);d=mn(d,fin);V q=ry(sub(p,a),s>0?-.3f:.3f);F ft=el(q,v(0,-.045,.07),v(.05,.05,.15));for(int i=0;i<5;i++)ft=mn(ft,mx(el(q,v(0,-.045,.07),v(.054,.055,.155)),fabsf(q.z-.0f-i*.036f)-.012f));ft=mx(ft,-(q.y+.09f));d=mn(d,ft);d=mn(d,mx(cap(p,k,a,.071f,.053f),fabsf(p.y-(k.y-.12f))-.01f));U(h,d,STEEL);}
static void plateArm(H*h,V p,V s,V e,V w,F sd){F d=cap(p,s,e,.062f,.052f);d=su(d,sp(p,e,.062),.01f);d=mn(d,mx(el(p,e,v(.09,.055,.075)),-(sd*(p.x-e.x))));d=mn(d,cap(p,e,w,.056f,.042f));V m=add(e,mul(sub(w,e),.62f));d=mn(d,cap(p,m,w,.05f,.062f));for(int i=0;i<4;i++){V c=add(s,mul(sub(e,s),.02f+i*.2f));F r=.118f-i*.013f;F l=sp(p,c,r);l=mx(shell(l,.005f),-(sd*(p.x-c.x)+.35f*(p.y-c.y)+.02f));d=mn(d,l);}U(h,d,STEEL);for(int i=0;i<4;i++){V c=add(s,mul(sub(e,s),.02f+i*.2f));F r=.118f-i*.013f;F pl=sd*(p.x-c.x)+.35f*(p.y-c.y)+.02f;U(h,mx(fabsf(sp(p,c,r))-.0075f,fabsf(pl-.008f)-.006f),GOLD);}}
static H ghost(V p){H h={9,STEEL};
  V hp=sub(p,v(0,1.83,.015));hp=ry(hp,-.12f);hp=rx(hp,.05f);head(&h,hp,1,1,0);helmet(&h,hp,0);
  // cuirass with a center ridge
  F ax=fabsf(p.x);F c=el(p,v(0,1.42,.0),v(.205,.25,.165));c=su(c,el(p,v(0,1.38,.09),v(.13,.17,.105)),.06f);c=su(c,cap(p,v(0,1.56,.115),v(0,1.2,.165),.004f,.012f),.035f);c=mx(c,1.16f-p.y);c=sb(c,cap(p,v(0,1.66,-.05),v(0,1.62,.12),.09f,.085f),.015f);F waist=cap(p,v(0,1.12,0),v(0,1.19,0),.15f,.158f);U(&h,c,STEEL);U(&h,waist,STEEL);
  {F a=atan2f(p.x,p.z);F et=fabsf(c)-.0035f;F band=mn(fabsf(p.y-1.205f)-.008f,mn(fabsf(p.y-1.585f+.25f*ax*ax*8)-.008f,fabsf(ax-.085f-.05f*sinf(p.y*9))-.0045f));if(p.z>0)U(&h,mx(et,band),GOLD);(void)a;}
  U(&h,cap(p,v(0,1.6,-.01),v(0,1.68,.0),.095f,.088f),STEEL);{F R=len(v(p.x,0,p.z));U(&h,mx(fabsf(R-.1f)-.012f,fabsf(p.y-1.665f)-.009f),GOLD);}
  // faulds and tassets
  for(int i=0;i<4;i++){F y=1.12f-i*.055f;F rr=.17f+i*.013f;F R=len(v(p.x/(rr*1.1f),0,p.z/(rr*.9f)));F d=mx((fabsf(R-1-(y-p.y)*.55f)-.035f)*rr,fabsf(p.y-y)-.034f);U(&h,d*.8f,STEEL);U(&h,mx((fabsf(R-1-(y-p.y)*.55f)-.05f)*rr,fabsf(p.y-y+.03f)-.0045f)*.8f,GOLD);}
  for(int s=-1;s<=1;s+=2){V q=sub(p,v(s*.115,.83,.125));q=rx(q,-.12f);F d=mx(shell(el(q,v(0,0,-.07),v(.095,.2,.09)),.005f),mx(-(q.z+.045f),fabsf(q.y)-.13f));U(&h,d,STEEL);for(int i=0;i<3;i++)U(&h,mx(shell(el(q,v(0,0,-.07),v(.095,.2,.09)),.0085f),mx(-(q.z+.045f),fabsf(q.y+.085f-i*.085f)-.005f)),GOLD);}
  {static const Ring M[]={{.72,.19,.15,0,0},{1.0,.165,.13,0,0}};U(&h,tubeR(p,M,2,0,0,0,0)+.003f*sinf(p.x*260)*sinf(p.y*260),LEATHER);}
  plateLeg(&h,p,1,v(.125,.53,.06),v(.14,.095,-.02));plateLeg(&h,p,-1,v(-.13,.53,.12),v(-.15,.095,.14));
  // right arm carries the truncheon, left hand on the sword
  plateArm(&h,p,v(-.235,1.55,-.01),v(-.36,1.27,.02),v(-.3,1.17,.27),-1);fist(&h,p,v(-.29,1.165,.33),v(.25,.9,.36),v(.2,-.1,1),LEATHER,1.15f);{V a=v(-.355,.93,.235),b=v(-.17,1.6,.505);U(&h,cap(p,a,b,.019f,.019f),WOOD);U(&h,cap(p,add(a,v(0,0,0)),add(a,v(.02,.07,.028)),.025f,.025f),GOLD);U(&h,cap(p,b,add(b,v(-.02,-.07,-.028)),.025f,.025f),GOLD);}
  plateArm(&h,p,v(.235,1.55,-.01),v(.385,1.3,-.03),v(.31,1.09,.12),1);fist(&h,p,v(.29,1.05,.165),v(.35,.5,.8),v(0,-1,.4),LEATHER,1.15f);{V a=v(.25,1.13,.27),b=v(.42,.25,-.5);U(&h,cap(p,a,v(.275,1.02,.15),.015f,.015f),LEATHER);U(&h,sp(p,a,.026),GOLD);U(&h,cap(p,v(.29,1.0,.13),b,.021f,.01f),LEATHER);U(&h,cap(p,v(.2,1.0,.15),v(.37,1.04,.12),.011f,.011f),GOLD);}
  // cloak from the shoulders, trailing
  static const Ring C[]={{.0,.56,.5,.04,-.34},{.3,.47,.4,.02,-.23},{.8,.38,.29,0,-.11},{1.25,.335,.215,0,-.045},{1.5,.3,.18,0,-.03},{1.62,.17,.13,0,-.025},{1.67,.11,.11,0,-.015}};F th;F k=tubeR(p,C,7,11,.062f,1.1f,&th);k=mx(k,-(k+.014f));F op=lp(1.75f,1.35f,ss(.0,1.5,p.y))+.08f*sinf(p.y*4);k=mx(k,(op-fabsf(th))*.24f);U(&h,k*.85f,CLOTH);
  for(int s=-1;s<=1;s+=2)U(&h,el(p,v(s*.145,1.565,.105),v(.026,.026,.014)),GOLD);{F ch=cap(p,v(-.14,1.555,.12),v(0,1.5,.172),.006f,.006f);ch=mn(ch,cap(p,v(.14,1.555,.12),v(0,1.5,.172),.006f,.006f));U(&h,ch,GOLD);}
  return h;}
static H guard(V p,int kind){H h={9,CLOTH};V hp=sub(p,v(0,1.635,.012));hp=ry(hp,kind?.18f:-.1f);head(&h,hp,kind?.6f:.3f,kind,0);{F hr=mx(el(hp,v(0,.02,-.022),v(.085,.098,.1))-.004f*noise(mul(hp,50)),mx(hp.y-.045f,mx(hp.z-.012f,-.07f-hp.y)));hr=mx(hr,.03f-len(v((fabsf(hp.x)-.078f)*.6f,hp.y+.006f,hp.z+.012f)));K(&h,hr,HAIR,.004f);}helmet(&h,hp,1);
  F c=el(p,v(0,1.27,0),v(.19,.24,.15));c=su(c,el(p,v(0,1.2,.08),v(.11,.17,.1)),.06f);c=su(c,cap(p,v(0,1.42,.105),v(0,1.02,.185),.004f,.01f),.03f);c=mx(c,1.0f-p.y);U(&h,c,STEEL);U(&h,cap(p,v(0,1.42,0),v(0,1.485,.0),.09f,.075f),LEATHER);{F a=atan2f(p.x,p.z);F R=len(v(p.x,0,p.z));U(&h,mx(fabsf(p.y-1.492f-.006f*sinf(a*18))-.007f,mx(R-.115f,.05f-R))*.6f,LINEN);}
  static const Ring B[]={{.5,.13,.11,0,0},{.66,.235,.195,0,0},{.86,.225,.185,0,0},{1.02,.165,.13,0,0}};F th;F b=tubeR(p,B,4,0,0,0,&th);b-=.012f*sinf(th*16);for(int s=-1;s<=1;s+=2){}F gap=.035f-fabsf(p.x);if(p.y<.72f)b=mx(b,gap);U(&h,b*.8f,TRIM);U(&h,mx(tubeR(p,B,4,0,0,0,0)-.012f,fabsf(p.y-1.0f)-.02f),LEATHER);
  for(int s=-1;s<=1;s+=2)U(&h,cap(p,v(s*.11,.6,.02),v(s*.115,.33,.02),.075f,.06f),LINEN);boots(&h,p,.115,.06,1);boots(&h,p,-.115,-.03,1);
  F sd=kind?1:-1;V s=v(sd*.2,1.38,0),e=v(sd*.36,1.17,.06),w=v(sd*.36,1.3,.3);F sl=cap(p,s,e,.08f,.068f);sl=su(sl,cap(p,e,w,.068f,.046f),.03f);sl+=.006f*sinf(p.y*70+p.x*40);U(&h,sl*.85f,TRIM);V d=nrm(v(-sd*.1,1,.04));V c0=add(w,v(0,.01,.06));partisan(&h,p,add(c0,mul(d,-1.32f)),add(c0,mul(d,.78f)));fist(&h,p,c0,d,v(-sd,0,.2),LEATHER,1.05f);
  V s2=v(-sd*.2,1.38,0),e2=v(-sd*.31,1.12,.02),w2=v(-sd*.2,.98,.2);F s3=cap(p,s2,e2,.08f,.068f);s3=su(s3,cap(p,e2,w2,.068f,.046f),.03f);s3+=.006f*sinf(p.y*70-p.x*40);U(&h,s3*.85f,TRIM);fist(&h,p,add(w2,v(sd*.03,-.02,.05)),v(sd*.5,.3,.8),v(0,-1,.2),LEATHER,1.02f);
  static const Ring C[]={{.42,.36,.32,0,-.12},{.8,.31,.25,0,-.07},{1.2,.27,.185,0,-.03},{1.37,.24,.15,0,-.02},{1.45,.13,.11,0,-.015},{1.5,.08,.085,0,-.01}};F k=tubeR(p,C,6,9,.036f,kind*2.f,&th);k=mx(k,-(k+.013f));k=mx(k,((p.y>1.3f?1.15f:1.45f)-fabsf(th))*.22f);U(&h,k*.85f,CLOTH);return h;}
static H bust(V p){H h={9,CLOTH};head(&h,p,.1f,0,1);V q=add(p,v(0,1.655,.012));{F a=atan2f(q.x,q.z);F R=len(v(q.x,0,q.z));F y=1.477f-.1f*(R-.08f)+.009f*sinf(a*24);F y2=1.497f-.1f*(R-.08f)+.008f*sinf(a*24+1.6f);F d=mn(mx(fabsf(q.y-y)-.0035f,mx(R-.15f,.05f-R)),mx(fabsf(q.y-y2)-.0035f,mx(R-.132f,.05f-R)));U(&h,d*.55f,LINEN);}
  static const Ring T[]={{1.2,.17,.125,0,0},{1.32,.175,.13,0,.0},{1.4,.17,.115,0,0},{1.47,.08,.075,0,-.01}};U(&h,tubeR(q,T,4,0,0,0,0),TRIM);for(int i=0;i<5;i++)U(&h,sp(q,v(0,1.22+i*.045,.133+.003*i-.0009*i*i*i),.009),GOLD);
  static const Ring G[]={{1.2,.24,.19,0,-.01},{1.3,.235,.175,0,-.012},{1.38,.215,.15,0,-.018},{1.45,.15,.115,0,-.02},{1.5,.08,.08,0,-.03}};F th;F g=tubeR(q,G,5,11,.02f,.4f,&th);g=mx(g,(.42f-fabsf(th))*.2f);U(&h,g*.9f,CLOTH);F fur=mx(tubeR(q,G,5,11,.02f,.4f,0)-.014f-.005f*noise(mul(q,70)),fabsf(fabsf(th)-.54f)*.2f-.026f);U(&h,fur*.8f,HAIR);for(int s=-1;s<=1;s+=2)U(&h,(cap(q,v(s*.2,1.385,-.01),v(s*.3,1.22,.02),.08f,.09f)+.008f*sinf(q.y*46+q.x*30)+fold(q))*.8f,CLOTH);
  F bot=1.225f-q.y;if(bot>h.d)h.d=bot;return h;}
static H eval(int id,V p){switch(id){case 0:return horatio(p);case 1:return ghost(p);case 2:return guard(p,0);case 3:return guard(p,1);default:return bust(p);}}

static void run(int id,const char*dir,const char*name,V lo,V hi,F s){
  int nx=(hi.x-lo.x)/s+2,ny=(hi.y-lo.y)/s+2,nz=(hi.z-lo.z)/s+2;size_t N=(size_t)nx*ny*nz;F*D=malloc(N*4);
  // coarse pass skips empty blocks
  #pragma omp parallel for schedule(dynamic,2)
  for(int k=0;k<nz;k+=4)for(int j=0;j<ny;j+=4)for(int i=0;i<nx;i+=4){V c=v(lo.x+(i+1.5f)*s,lo.y+(j+1.5f)*s,lo.z+(k+1.5f)*s);F d=eval(id,c).d;int far=fabsf(d)>s*9;for(int c2=k;c2<k+4&&c2<nz;c2++)for(int b=j;b<j+4&&b<ny;b++)for(int a=i;a<i+4&&a<nx;a++)D[(size_t)c2*ny*nx+b*nx+a]=far?d:eval(id,v(lo.x+a*s,lo.y+b*s,lo.z+c2*s)).d;}
  int*I=malloc(N*4);memset(I,-1,N*4);int cap_=1<<20,nv=0;V*P=malloc(cap_*sizeof(V));
  #define AT(a,b,c) D[(size_t)(c)*ny*nx+(b)*nx+(a)]
  for(int k=0;k<nz-1;k++)for(int j=0;j<ny-1;j++)for(int i=0;i<nx-1;i++){F g[8];int m=0;for(int q=0;q<8;q++){g[q]=AT(i+(q&1),j+(q>>1&1),k+(q>>2));if(g[q]<0)m|=1<<q;}if(!m||m==255)continue;V a=v(0,0,0);int n=0;for(int q=0;q<8;q++)for(int b=0;b<3;b++){int r=q|1<<b;if(r==q)continue;if((g[q]<0)==(g[r]<0))continue;F t=g[q]/(g[q]-g[r]);V o=v(q&1,q>>1&1,q>>2);if(b==0)o.x+=t;else if(b==1)o.y+=t;else o.z+=t;a=add(a,o);n++;}a=mul(a,1.f/n);if(nv==cap_){cap_*=2;P=realloc(P,cap_*sizeof(V));}I[(size_t)k*ny*nx+j*nx+i]=nv;P[nv++]=v(lo.x+(i+a.x)*s,lo.y+(j+a.y)*s,lo.z+(k+a.z)*s);}
  int cf=1<<21,nf=0;int*Fc=malloc(cf*4);
  #define ID(a,b,c) I[(size_t)(c)*ny*nx+(b)*nx+(a)]
  for(int k=1;k<nz-1;k++)for(int j=1;j<ny-1;j++)for(int i=1;i<nx-1;i++)for(int b=0;b<3;b++){F d0=AT(i,j,k),d1=AT(i+(b==0),j+(b==1),k+(b==2));if((d0<0)==(d1<0))continue;int q[4];if(b==0){q[0]=ID(i,j-1,k-1);q[1]=ID(i,j,k-1);q[2]=ID(i,j,k);q[3]=ID(i,j-1,k);}else if(b==1){q[0]=ID(i-1,j,k-1);q[1]=ID(i-1,j,k);q[2]=ID(i,j,k);q[3]=ID(i,j,k-1);}else{q[0]=ID(i-1,j-1,k);q[1]=ID(i,j-1,k);q[2]=ID(i,j,k);q[3]=ID(i-1,j,k);}if(q[0]<0||q[1]<0||q[2]<0||q[3]<0)continue;if(nf+6>cf){cf*=2;Fc=realloc(Fc,cf*4);}int t[6]={0,1,2,0,2,3};if(d0>=0){t[1]=2;t[2]=1;t[4]=3;t[5]=2;}for(int e=0;e<6;e++)Fc[nf++]=q[t[e]];}
  char fn[300];sprintf(fn,"%s/%s.raw",dir,name);FILE*o=fopen(fn,"wb");fwrite(&nv,4,1,o);fwrite(&nf,4,1,o);fwrite(P,sizeof(V),nv,o);
  V*Nn=malloc(nv*sizeof(V));F*A=malloc(nv*4);int*M=malloc(nv*4);
  #pragma omp parallel for schedule(dynamic,512)
  for(int i=0;i<nv;i++){V p=P[i];F e=s*.45f;V n=nrm(v(eval(id,v(p.x+e,p.y,p.z)).d-eval(id,v(p.x-e,p.y,p.z)).d,eval(id,v(p.x,p.y+e,p.z)).d-eval(id,v(p.x,p.y-e,p.z)).d,eval(id,v(p.x,p.y,p.z+e)).d-eval(id,v(p.x,p.y,p.z-e)).d));Nn[i]=n;M[i]=eval(id,sub(p,mul(n,s*.3f))).m;F oc=0,w=1;for(int q=1;q<=6;q++){F r=(id>3?.0045f:.011f)*q*q*.7f;oc+=w*mx(0,r-eval(id,add(p,mul(n,r))).d)/r;w*=.8f;}A[i]=cl(1-oc*.3f,0.08f,1);}
  fwrite(Nn,sizeof(V),nv,o);fwrite(A,4,nv,o);fwrite(M,4,nv,o);fwrite(Fc,4,nf,o);fclose(o);printf("%s grid %dx%dx%d verts %d tris %d\n",name,nx,ny,nz,nv,nf/3);free(D);free(I);free(P);free(Fc);free(Nn);free(A);free(M);}
int main(int c,char**a){const char*d=a[1];const char*w=c>2?a[2]:"";F q=c>3?atof(a[3]):1;
  if(!*w||strstr(w,"h"))run(0,d,"horatio",v(-.62,-.02,-.5),v(.55,1.9,.62),.0052f*q);
  if(!*w||strstr(w,"g"))run(1,d,"ghost",v(-.75,-.02,-1.0),v(.75,2.1,.7),.0058f*q);
  if(!*w||strstr(w,"m"))run(2,d,"marcellus",v(-.7,-.02,-.6),v(.6,2.75,.65),.0062f*q);
  if(!*w||strstr(w,"b"))run(3,d,"barnardo",v(-.6,-.02,-.6),v(.7,2.75,.65),.0062f*q);
  if(!*w||strstr(w,"u"))run(4,d,"bust",v(-.4,-.44,-.24),v(.4,.17,.24),.0019f*q);}
