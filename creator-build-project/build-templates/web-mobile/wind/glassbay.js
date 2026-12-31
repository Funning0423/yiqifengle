/* A summer glass shop cut into the white stone above the bay. Physical
 * aperture, quay, workbench, ribbons and reflections, no image planes. */
(function(W){
'use strict';
const {Shape,clip,smooth,tint,mix,rgb,random}=W,{sin,cos,PI,sqrt,abs,pow,min,max,floor,hypot}=Math,T=PI*2;
const lime=0xfff6dc,ivory=0xfff2c9,indigo=0x234364,iron=0x304851,blue=0x1864a9,skyblue=0x54b7dd,
 ochre=0xebad4d,cedar=0xb96538,burnt=0x69323a,gold=0xffcf62,ink=0x432c39,leaf=0x438359;
function line(g,p,q,r,c,n=5){g.tube(p,q,r,r,c,n)}
function arc(g,f,count,r,c,n=5){
 let a=f(0);for(let i=1;i<=count;i++){let b=f(i/count);line(g,a,b,r,c,n);a=b}
}
function tri(g,a,b,c,m,t=m,q=m){g.indices.push(g.v(...a,m),g.v(...b,t),g.v(...c,q))}
function drop(g,x,y,z,w,d,c,a=.38,n=19){g.fade(x,y,z,w,d,c,a,n)}
function halo(g,x,y,z,w,h,c,bright){
 g.patch(20,4,(u,v,i,j)=>[x+w*v*cos(T*u),y+h*v*sin(T*u),z,tint(c,1,bright*[1,.69,.27,.092,0][j])])
}
function flare(g,x,y,z,r,c,night=false){
 const pt=(a,w)=>[x+cos(a)*w,y+sin(a)*w*1.36,z];
 for(let j=0;j<4;j++){
  const a=j*PI/2;
  tri(g,pt(a-PI/2,.166*r),pt(a+PI/2,.166*r),pt(a,r),c);
 }
 if(night)g.ball(x,y,z,r*.244,r*.25,r*.24,0xfffcda,6,4)
}
function space(stage,night=false){
 const s=clip(stage?.ordinal|0,1,5),k=s-1,parts=[];
 const sky=night?[0x564590,0x293684,0x292467,0x201949,0x171943][k]:[0x018fd9,0x119bd5,0x027dda,0x196bca,0x7560ac][k];
 const fog=night?[0xffad7c,0xb27da3,0x7069ad,0x4f5690,0x545a8e][k]:[0xcaefe7,0xffefc5,0xb6e8eb,0xffdfbc,0xffae77][k];
 const part=(name,transparent=false,animate=null)=>{
  const g=new Shape();g.name=name;if(transparent)g.transparent=true;if(animate)g.animate=animate;
  parts.push(g);return g
 };
 const live=!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const move=(name,fn,trans=false)=>part(name,trans,live?fn:(n)=>fn(n,0,{}));
 const ao=part('接触阴影',true),gleam=part('柔光',true),embers=part('透亮的细部');
 const hand=part(night?'河岸木铺':'风铃工作台'),air=part(night?'月光下的山脊':'蓝色海岬'),sea=part(night?'河水':'碧湾');
 function finish(camera){
  const light=night?[1,.96,.965]:s===5?[1.035,.864,.831]:s===4?[1.021,.959,.917]:[1,.997,.985];
  const low=rgb(fog),soft=rgb(night?0x3d458d:0x6890ad);
  for(const g of parts){
   if(g===embers||g===sea||g.transparent)continue;
   const p=g.positions,c=g.colors;
   for(let i=0,j=0;i<p.length;i+=3,j+=4){
    const x=p[i],y=p[i+1],z=p[i+2];
    const r=g.animate?0:hypot(x,z),a=smooth((r-13)/54)*(night?.54:.77);
    const wash=g.animate?0:.011*sin(.7*x+.51*y-.681*z)+.014*cos(.41*x+1.29*y+.64*z);
    for(let h=0;h<3;h++){
     const v=c[j+h]*(light[h]+wash);
     c[j+h]=clip((v+(1-v)*soft[h]*(night?.06:.099))*(1-a)+a*low[h])
    }
   }
  }
  const cells=Array.from({length:49},(_,i)=>[i%7-3,0,floor(i/7)-3]);
  return {parts:parts.filter(g=>g.indices.length),cells,sky,fog,...camera}
 }
 return {k,s,sky,fog,part,move,ao,gleam,embers,hand,air,sea,night,finish}
}
// Soft silhouettes grow paler with distance. The night river uses
// lower ridges, letting the silhouettes of pagodas and lamps read.
function ridge(o){
 const g=o.air,r=random(461);
 for(let j=0;j<3;j++){
  const far=57-j*10;
  const col=o.night?[0x3d437e,0x292c65,0x1c3352][j]:[0x6aadc1,0x488999,0x367d83][j];
  g.patch(124,6,(a,u)=>{
   const q=a*T+.17*j,x=sin(q),z=cos(q);
   const sag=smooth((abs(x+.18)-.09)*4);
   const l=.47+.17*sin(q*7+j)+.18*sin(q*13+1.45*j)+.079*cos(19*q-j)+.049*sin(q*36+j);
   const d=far+4.791*sin(q*4+j)-5*u+.63*cos(q*12+u);
   const y=(o.night?10:15)*(1-.19*j)*l*(.26+.74*sag)-3.64-4.58*u;
   return [x*d,y,z*d,mix(col,o.fog,.025+.31*u+.206*(1-l))]
  })
 }
 if(!o.night)for(let i=0;i<8;i++){
  const cloud=o.move('积云 '+i,(n,t)=>n.setPosition(-25+7.8*i+.778*sin(t*.12+i),6.5+i%4*1.73,-39-r0));
  const r0=i%3*4;
  for(let j=-3;j<=3;j++){
   const h=(1.113+r()*.99)*max(.223,1-abs(j)*.211),cx=1.04*j,cz=r()*2.5;
   cloud.ball(cx,h*.436,cz,1.451+1.001*r(),h,1.74,(x,y,z)=>mix(0x9cbfda,0xfff9e5,smooth((y+.73)*.87-.111*x)),11,6)
  }
 }
}
W.riverside={line,arc,tri,drop,halo,flare,space,ridge};
function cove(o){
 const sea=o.sea,r=random(3185);
 const sunset=o.s===5;
 const base=sunset?0x3870a3:0x008abb,shine=sunset?0xffce7e:0x8cefe5;
 sea.patch(86,81,(u,v)=>{
  const x=(u-.5)*119,z=(v-.5)*119;
  const q=.5+.245*sin(3.788*z-.284*x)+.213*sin(z*2.53+x*.413);
  const shallow=smooth(1-hypot(x*.8,z+6)/24);
  const strip=smooth(1-abs(x+2.9-.321*sin(z*3.04))/4);
  const c=mix(base,sunset?0x9e92af:0x42e5d5,.617*shallow+.084*q);
  return [x,-2.421+.067*q,z,mix(c,shine,.195*q+strip*(.16+.387*q))]
 });
 for(let j=0;j<3;j++){
  const g=o.move('海光 '+j,(n,t)=>n.setPosition(.147*cos(j*2+t*.9),-.006+.012*sin(t*2.38-j),.089*sin(t*1.14+j)));
  for(let i=0;i<238;i++){
   let z=-7.3-r()*33,x=r()*41-20,w=(.21+r()*.531)*(abs(x+2.7)<3.4?1:.625);
   let c=mix(shine,0xffffed,(.11+r()*.56)*(abs(x+2.77)<3.4?1:.53));
   g.panel([x-w,-2.335,z],[x,-2.335,z-.093],[x+w,-2.335,z],[x,-2.335,z+.04],c,tint(c,.899))
  }
 }
 for(let i=0;i<3;i++){
  const g=o.move('白帆 '+i,(n,t)=>{
   const q=t*.073+i*2.173;
   n.setPosition([-1.45,-7.5,4.79][i]+sin(q)*(i===0?2.034:4.5),-2.269+.048*sin(q*13),[-14.6,-19.8,-27.1][i]+.63*cos(q));
   n.setRotationFromEuler(1.96*sin(t*1.59+i),[-21,27,-29][i]-13*cos(q),2.6*sin(t*1.27+i))
  });
  g.turned(0,0,0,[[0,-.174,burnt],[.676,-.147,burnt,.158],[.913,.048,cedar,.216],[.952,.125,ivory,.258],[.954,.182,blue,.255],[0,.186,ochre]],12);
  line(g,[.119,.167,0],[.119,2.435,0],.028,cedar);
  for(const side of [1,-1])g.patch(9,6,(u,v)=>[.12+side*(.057+(.766+side*.061)*u*(1-v)),.347+(1.88-side*.193)*v+.094*u,.139*sin(PI*u)*(1-v),mix(lime,0xf3c993,.255+.23*sin(T*u)+.177*v)]);
  tri(g,[.09,2.45,0],[-.411,2.296,.088],[.09,2.221,0],0xff6041);
  g.ball(0,-.078,0,1.123,.015,.321,0x2e899d,15,3)
 }
}
function village(o){
 const coast=o.part('白墙海港和石阶'),g=o.part('太阳下的坡屋和蓝穹顶'),r=random(58211);
 function steps(x,z,y,w,count,a){
  for(let i=0;i<count;i++){
   const u=x+.532*i*sin(a),v=z+.532*i*cos(a);
   g.box(u,y+i*.192,v,w,.323,.611,i%3===0?0xe8d5aa:0xf5ebcd,a)
  }
 }
 function house(x,y,z,w,h,d,j,dome=false){
  const wall=[0xffefd2,0xfefde8,0xf4dbbb,0xffefd7][j%4],cap=j%3===0?0xcc6144:blue;
  g.box(x,y+h*.5,z,w,h,d,wall);
  g.box(x,y+h-.119,z,w+.182,.128,d+.174,0xc9b491);
  g.box(x,y+h+.039,z,w+.211,.195,d+.206,lime);
  const front=z+d*.5+.014;
  if(dome){
   const R=min(w,d)*.447;
   g.turned(x,y+h,z,[[R,.031,0x18365d],[R,.558,lime],[R*1.07,.673,ivory],[R,.703,blue],[R,.874,0x12619e]],22);
   g.patch(24,9,(u,t)=>{
    let a=T*u,n=cos(a)*cos(t*PI*.5),m=sin(a)*cos(t*PI*.5),up=sin(t*PI*.5);
    return [x+n*R,y+h+.824+up*R,z+m*R,mix(0x184887,0x49bff1,clip(.42-.46*n+.52*up-.26*m))]
   });
   const top=y+h+R+.811;
   g.ball(x,top,z,.16,.14,.16,gold);
   g.turned(x,top,z,[[.056,0,0x7c452c],[.037,.702,ochre],[0,.766,ivory]],8);
   for(let k=0;k<7;k++){
    const q=T*k/7+.16;
    g.box(x+R*sin(q),y+h+.378,z+R*cos(q),.213,.338,.051,indigo,q)
   }
  }else if(j%2){
   for(const side of [-1,1]){
    const a=[x,y+h+.684,z-d*.55],b=[x,y+h+.684,z+d*.55],
          c=[x+side*w*.564,y+h+.159,z+d*.55],e=[x+side*w*.564,y+h+.159,z-d*.55];
    g.panel(a,b,c,e,tint(cap,.841),cap);
    tri(g,[x,y+h+.678,front],[x-w*.5,y+h,front],[x+w*.5,y+h,front],wall);
    for(let k=0;k<=11;k++){
     const Z=z-d*.55+1.1*d*k/11;
     line(g,[x,y+h+.681,Z],[x+side*w*.563,y+h+.152,Z],.042,0xf29955)
    }
   }
  }
  const cols=max(1,floor(w/1.025)),rows=h>3.78?2:1;
  for(let t=0;t<rows;t++)for(let i=0;i<cols;i++){
   const X=x+(i-(cols-1)*.5)*w/cols,Y=y+h-.784-t*1.494;
   if(i===0&&j%3===1&&t===rows-1){
    g.box(X,Y-.33,front,.638,1.331,.073,indigo);
    g.box(X,Y-.351,front+.045,.542,1.273,.052,j%2?0x398f9b:0x225e9d);
    g.ball(X+.175,Y-.41,front+.092,.036,.04,.029,ochre,6,4);
    for(let b=0;b<6;b++){
     let x0=X-.432+b*.144,c=b%2?0xffc250:ivory;
     g.panel([x0,Y+.461,front],[x0+.144,Y+.461,front],[x0+.144,Y+.343,front+.581],[x0,Y+.343,front+.581],c)
    }
    continue
   }
   g.box(X,Y,front,.387,.644,.061,blue);
   g.box(X,Y,front+.056,.303,.519,.056,indigo);
   g.box(X-.08,Y+.093,front+.1,.1,.297,.051,skyblue);
   if(w>1.751)for(const a of [-1,1])g.box(X+.286*a,Y,front+.039,.135,.663,.058,j%3?0x307dc4:0x398780);
   g.box(X,Y-.361,front,.611,.109,.265,wall);
   if(j%4===2){
    g.box(X,Y-.353,front+.109,.533,.156,.193,cedar);
    for(let a=0;a<5;a++)g.ball(X-.25+a*.121,Y-.223+r()*.092,front+.179,.097,.118,.112,a%2?0xf69791:0xbe3653,6,3)
   }
  }
  if(!dome&&w>2)g.box(x-w*.256,y+h+.434,z-d*.219,.367,.879,.378,lime);
 }
 for(const side of [1,-1]){
  const x0=side>0?9.973:-13.73,z0=side>0?-23.6:-20.8;
  for(let i=0;i<38;i++){
   const a=T*i/38,x=x0+(7.1+r())*cos(a),z=z0+(5.646+r())*sin(a),h=2.1+r()*1.73;
   coast.turned(x,-2.78,z,[[1.01,0,0x73616a],[1.31,.984,0x9f8480],[1.18,h-.578,0xd5ad88],[.87,h,0xe3c89f],[0,h,0xfbe1b2]],7,r())
  }
  for(let j=0;j<3;j++)for(let i=-3;i<=3;i++){
   const x=x0+1.975*i+r()*.393,z=z0+4-j*3.264+r()*.752;
   const y=.10+.856*j,rise=.379*r()+.73*j;
   const h=1.361+r()*1.211+rise;
   if(side>0&&i===-3&&j===2){
    house(x-.205,y,z,3.393,h+1.23,3.683,2,true)
   }else house(x,y-1.198,z,1.71+.69*r(),h+1.763,2.5+r()*.67,2*j+i+4,j===2&&i===1)
  }
  for(let j=0;j<35;j++){
   const x=x0+(r()-.5)*17.3,z=z0-6*r(),b=.35+r()*.667;
   coast.ball(x,1.84+r()*2.121,z,b,b*1.237,b*.843,0x4c916d,8,5)
  }
 }
 steps(3.733,-15.05,-2.177,1.644,17,2.58);
 // Independent outcrop frames the left-hand side of the strait.
 for(let i=0;i<10;i++){
  const x=-8+.63*i,z=-29+.732*r();
  coast.ball(x,-2.887,z,2.28,1.17+r(),1.769,0x699b91,11,5)
 }
}
function vines(g,x,y,z,len,s,seed){
 const r=random(seed);
 const at=t=>[x+s*(.237*sin(t*6.42)+.463*t),y-t*len,z+.173*sin(t*4.07)];
 arc(g,at,12,.021,0x52733c);
 const n=floor(7.1*len);
 for(let i=0;i<n;i++){
  const t=i/n,p=at(t),d=(i%2?1:-1),angle=r()-.5;
  const a=.311*(1-.471*t)+.084*r();
  const c=[0x7bb74d,0x4c9840,0x91c342,0x4aa660][i%4];
  g.patch(6,4,(v,u)=>{
   const w=sin(PI*u)*(v-.5);
   return [p[0]+d*a*(u+.61*w),p[1]-a*(.511*u-.936*w+.38*u*u),p[2]+a*(.237*sin(PI*u)+angle*u-.39*w),
    tint(c,.661+.57*v+.118*cos(PI*u))]
  });
  if(i%6===2){
   const X=p[0]+d*.103,Y=p[1]-.088,Z=p[2]+.166;
   for(let j=0;j<5;j++)g.ball(X+.078*cos(T*j/5),Y+.078*sin(T*j/5),Z,.082,.079,.044,i%4===2?0xff5e69:0xfff3de,7,4);
   g.ball(X,Y,Z+.051,.052,.051,.046,0xffca27,7,4)
  }
 }
}
function loggia(o){
 const g=o.part('拱券与磨白的梁柱'),f=o.part('檐下的三角梅');
 // Only the back arcade crosses above the bench. The middle aperture
 // remains open from the water all the way up to the sky.
 for(const x of [-5.56,5.56]){
  for(const z of [-6.597,-2.741]){
   g.turned(x,-2.565,z,[[.75,0,0x8b7a70],[.72,1.434,0xccad90],[.64,1.94,ivory],[.603,2.02,blue],[.47,2.21,lime],[.36,6.42,lime],[.469,6.54,indigo],[.518,6.73,blue],[.644,6.848,ivory],[.648,7.233,lime]],14);
   g.turned(x,4.671,z,[[.665,0,indigo],[.683,.108,blue],[.695,.175,ivory],[.484,.297,lime],[.331,.384,skyblue],[.237,.534,blue],[.06,.681,indigo],[0,.734,gold]],16)
  }
  g.box(x,4.236,-4.497,.47,.427,4.569,cedar);
  for(let j=0;j<7;j++)g.box(x,4.56,-6.481+j*.66,.63,.151,.679,j%2?indigo:blue)
 }
 const back=-6.627;
 for(const x of [-11.12,0,11.12]){
  const p=(t,a,b)=>[x+sin(t)*a,3.035+cos(t)*a*.697,back+b];
  for(let j=0;j<23;j++){
   const t=-PI*.5+PI*j/23+.003,u=t+PI/23-.006;
   const col=j%2?ivory:lime;
   g.panel(p(t,5.149,.425),p(u,5.149,.425),p(u,5.797,.425),p(t,5.797,.425),col);
   g.panel(p(t,5.149,.425),p(u,5.149,.425),p(u,5.149,-.42),p(t,5.149,-.42),0xc6b19b,0xb49c92);
   g.panel(p(t,5.797,.425),p(u,5.797,.425),p(u,5.797,-.42),p(t,5.797,-.42),lime)
  }
 }
 for(let s of [-1,1]){
  g.box(s*5.382,1.099,back,.693,3.966,.816,lime);
  for(let k=0;k<5;k++)vines(f,s*(4.31+.34*k),6.661-.315*k,back+.514,1.08+.393*(k%3),-s,85+3*k+s)
 }
 g.box(0,5.571,-6.116,11.11,.204,.283,0x74453a);
 g.box(0,5.665,-5.956,11.186,.062,.055,0xc57f54);
 for(let i=-2;i<=2;i++){
  const x=i*2.38;
  line(g,[x,5.65,-6.019],[x,6.988-.139*i*i,-6.633],.027,0x77452c)
 }
 // A narrow striped awning to the left, supported by an actual brass rod.
 for(let i=0;i<9;i++){
  const x=-6.431+i*.444,c=i%2?0xf8edc5:0x369bb5;
  g.patch(4,9,(u,v)=>[x+.446*u,6.64-.96*v-.267*sin(PI*v)-.038*sin(PI*u),-8.83+2.97*v,tint(c,1-.139*cos(T*u))]);
  g.patch(6,1,(u,v)=>[x+.445*u,5.689-v*(.154+.113*sin(PI*u)),-5.851,tint(c,.95)])
 }
}
// Shoulder, hollow lip and stopper. The rim carries the brightest
// glint and the coloured glass has a second refracted band at the foot.
function bottle(g,x,y,z,w,h,c,kind=0){
 const P=(r,v)=>[r*w,h*v,a=>{
  const d=max(0,-.55*cos(a)+.831*sin(a)),shine=d**26;
  return mix(tint(c,.593+.43*d+.136*sin(a*4.06)),v>.692?0xf2ffff:0xffedbe,clip(.057+.61*shine+.22*abs(sin(a*2))**6))
 }];
 g.turned(x,y,z,[[w*.785,0,tint(c,.45)],P(.974,.038),P(1,.131),P(1,.417),P(kind?.69:1,.623),P(.435,.706),P(.377,.756),P(.378,.894),P(.463,.903),P(.462,.958),[w*.384,.97*h,0xc3f2f2],[.328*w,.95*h,tint(c,.535)],[.252*w,.706*h,tint(c,.366)],[0,.701*h,tint(c,.39)]],15);
 if(kind!==1){
  g.turned(x,y,z,[[.32*w,.923*h,0x8a492f],[.35*w,1.041*h,0xbf7743],[.3*w,1.052*h,0xd89753],[0,1.052*h,0xe6b76d]],10);
  g.turned(x,y,z,[[w*1.016,.225*h,0xcaa375],[w*1.019,.236*h,0xfff1d7],[w*(kind===2?.935:1.015),.453*h,ivory]],15);
  g.ball(x,y+.348*h,z+w,.303*w,.072*h,.043,0xca583b,8,4)
 }
}
function furnace(o){
 // The tiled kiln and the storage racks sit to either side, never
 // behind a fixed drawing. Their height deliberately follows the orbit.
 const g=o.part('小窑和松木架'),fire=o.embers;
 const x=-5.11,z=-4.883;
 g.turned(x,-1.975,z,[[1.312,0,burnt],[1.292,2.353,0xb65a3d],[1.443,2.433,ochre],[1.381,2.546,0xd57a43],
    [1.273,2.831,cedar],[.892,3.422,0xd98045],[.37,3.749,burnt],[.32,5.568,cedar],[.443,5.571,ink],[.48,5.686,burnt],[0,5.686,ink]],18);
 for(let j=0;j<3;j++){
  const r=[1.306,1.063,.72][j],y=[.735,1.086,1.385][j];
  const p=(t,a,h)=>[x+a*sin(t),h,z+a*cos(t)];
  for(let u=0;u<21;u++){
   const a=u*T/21+.146*j,b=a+T/21-.021;
   g.panel(p(a,r,y-.19),p(b,r,y-.19),p(b,r-.239,y+.115),p(a,r-.239,y+.115),u%2?0xc36136:0xe48842)
  }
 }
 g.ball(x,.396,z+1.222,.694,.694,.163,ink,17,9);
 for(let j=0;j<3;j++)fire.ball(x,.322-j*.057,z+1.381+.046*j,.538-j*.092,.525-j*.093,.061,[0xcc3616,0xff7a18,0xffef65][j],14,7);
 halo(o.gleam,x,.253,z+1.598,1.33,1.16,0xff8530,.677);
 const c=[0x1060b3,0xff6e52,0x13b7b4,0x4668d9,0x72b648,0xf09d28];
 for(let j=0;j<3;j++){
  const y=.628+j*1.065;
  g.box(5.125,y,-5.887,3.29,.139,.822,0x985131);
  g.box(5.125,y+.037,-5.466,3.331,.031,.053,0xe9b068);
  for(let i=0;i<6;i++){
   const a=((i*7+j*3)%6);
   bottle(g,3.794+i*.517,y+.071,-5.902,.154+.007*i,.586+.107*(i%3),c[a],(i+j)%2)
  }
 }
 for(let x of [3.648,6.578])g.box(x,.62,-6.218,.159,4.964,.259,burnt)
}
function bench(o){
 const g=o.hand,ao=o.ao,r=random(228);
 const Y=-2.123;
 for(let i=-8;i<=8;i++)g.box(i*.834,Y,-.211,.829,.533,13.975,i%4===0?0xf8ce8c:0xd9ac80);
 for(let i=0;i<137;i++){
  const x=(r()-.5)*14,z=(r()-.52)*13;
  g.box(x,Y+.261,z,.026,.015,.179+r()*.49,r()>.47?0xeec890:0xb78967,.02)
 }
 const table=(x,z)=>{
  const f=cos(.68*x+1.26*z+.43*sin(.63*z)),d=clip(.54+.283*f+.149*sin(.688*z-.416*x));
  const bars=clip((cos(.78*x+1.211*z-.121)+.351)*1.131);
  const shade=smooth((max(abs(x)/4.776,abs(z)/4.803)-.716)/.28);
  const w=.576*d+.347*bars+.117;
  const top=mix(0x639e98,0xe5d398,clip(w));
  return mix(top,0x536d68,.341*shade)
 };
 // A continuously supported slab. The turquoise inlay runs only
 // around the old bevel. There are no cut-out holes or painted cells.
 const X=4.793,Z=4.716;
 const corner=t=>1-.093*smooth((abs(t)-.759)/.241);
 g.patch(77,76,(u,v)=>{
  const x=(2*u-1)*X*corner(v*2-1),z=(v*2-1)*Z;
  const fleck=.011*cos(x*11.13+1.366*sin(11*z)+.683*z)+.017*sin(23.317*z+x*.632);
  return [x,0,z,tint(table(x,z),1+fleck)]
 });
 const rim=[[0,0,0xf2c581],[.037,-.039,0xffe1a2],[.052,-.09,ochre],[.027,-.155,0xb46b38],
   [.027,-.192,0x64302e],[0,-.256,0x8a4534],[-.124,-.323,0x3f2730],[-.142,-.419,0x6a3430]];
 for(const s of [-1,1]){
  g.patch(40,rim.length-1,(u,v,i,j)=>{
   const [w,y,c]=rim[j];
   return [s*(X*corner(u*2-1)+w),y,(2*u-1)*(Z+w),c]
  });
  g.patch(40,rim.length-1,(u,v,i,j)=>{
   const [w,y,c]=rim[j];return [(2*u-1)*(X*corner(1)+w),y,s*(Z+w),c]
  });
  for(const v of [-1,1])g.turned(s*3.652,-2.017,v*3.736,[[.346,0,ink],[.291,.499,cedar],[.214,1.16,burnt],[.319,1.189,ochre],[.31,1.271,cedar],[.218,1.352,0x914b37],[.286,1.799,burnt]],11);
  g.box(0,-.41,s*4.226,8.676,.42,.294,0x844937);
  g.box(0,-.451,s*4.386,8.616,.044,.03,0xe1a14e);
  for(let i=0;i<32;i++){
   const x=-4.103+.265*i,z=s*4.589;
   const c=[0x28878d,0x2c8798,0x61b5b5,0x257887][i%4];
   g.panel([x-.119,.004,z],[x,.004,z-.067],[x+.116,.004,z],[x,.004,z+.067],c,mix(c,lime,.32));
   g.ball(x,.008,z,.031,.008,.029,ivory,5,3)
  }
 }
 // Scattered glass powder catches the sunlight near the edge.
 for(let j=0;j<118;j++){
  const x=(r()-.5)*8.441,z=(r()<.5?-1:1)*(3.491+r()*.966);
  if(abs(x)<1.1||z<0&&abs(x)<2.283)continue;
  g.ball(x,.007,z,r()*.031+.012,.012,r()*.024+.009,r()>.4?0xffffdd:0x49a5af,5,3)
 }
 const tools=o.part('长吹管、金剪和碎玻璃');
 for(let i=0;i<3;i++){
  const x=-3.212+i*.524,z=-5.721;
  g.box(x,-.886,z,.251,2.077,.256,burnt);
  g.box(x,-.234,z+.119,.099,.427,.12,ochre)
 }
 for(const x of [1.205,3.611]){
  g.box(x,-.887,-5.731,.271,2.077,.257,burnt);
  line(g,[x,-.71,-5.731],[x-.411,.041,-5.731],.084,cedar);
 }
 g.box(-.1,.137,-5.731,8.997,.231,.846,0xba703a);
 g.box(-.1,.167,-5.274,9.087,.098,.077,0x754129);
 for(let i=0;i<3;i++){
  const X=-2.926+.568*i;
  bottle(tools,X,.256,-5.609,.228,.639+.29*i,[0x2c7fce,0x23b781,0xff763e][i],i);
  drop(ao,X+.132,.258,-5.59,.342,.245,0x532432,.46)
 }
 const vase=0x21b5b2;
 tools.turned(2.054,.246,-5.721,[[.388,0,indigo],[.502,.067,vase],[.485,.598,0x50c8cb],[.336,.736,blue],[.246,.803,vase],[.236,.936,0x86efcf],[.315,1.019,vase],[.248,1.057,0xa2dbb7],[.209,.979,indigo],[0,.81,ink]],21);
 for(let i=0;i<7;i++){
  const x=1.513+.174*i,z=-5.781+.231*sin(i*4.031),y=1.824+r()*.526;
  line(tools,[2.054,.936,-5.731],[x,y,z],.021,leaf);
  for(let j=0;j<5;j++)tools.ball(x+.106*cos(j*T/5),y+.103*sin(j*T/5),z,.113,.104,.064,i%2?0xfffaf2:0xffb937,8,5);
  tools.ball(x,y,z+.069,.068,.069,.047,ochre)
 }
 // Return the hot pipe and the brass shears to the recessed lip of
 // the shelf. The whole apron of the table stays clear when the player
 // leans over it, even with the short portrait camera.
 const a=[-1.213,.402,-5.682],b=[.091,.37,-5.554];
 line(tools,a,b,.042,iron,10);
 line(tools,[-.223,.378,-5.585],b,.061,ochre,10);
 line(tools,[-.987,.395,-5.659],a,.069,burnt,9);
 tools.ball(-1.249,.43,-5.69,.188,.179,.166,W.glaze(0x43b7dc,0x88e8ed,0x18528a,1),15,9);
 for(const x of [-.916,-.243])tools.box(x,.297,-5.611,.116,.088,.248,burnt);
 drop(ao,-1.184,.262,-5.66,.289,.163,burnt,.4);
 line(tools,[.311,.303,-5.51],[1.238,.307,-5.882],.032,iron,8);
 line(tools,[.343,.349,-5.814],[1.234,.35,-5.542],.033,indigo,7);
 for(const [x,z]of [[1.32,-5.907],[1.325,-5.514]]){
  arc(tools,u=>[x+.147*cos(u*T),.33,z+.115*sin(u*T)],14,.032,ochre,6);
  drop(ao,x,.263,z,.178,.113,burnt,.32)
 }
 tools.ball(.748,.379,-5.685,.056,.039,.055,gold);
 for(let i=0;i<5;i++){
  const x=2.881+r()*.446,z=-4.313+r()*.539,c=[blue,0xffb332,0x16aeae,0xf27250,ivory][i];
  tools.turned(x,.018,z,[[.142,0,ink],[.133,.015,c],[.112,.156,c],[.119,.18,lime],[.05,.189,ochre],[.018,.166,burnt]],9);
  drop(ao,x+.044,.012,z,.218,.164,ink,.382)
 }
}
function mobiles(o){
 const hues=[0x1396be,0x2f9d89,0x0b6eae,0xe56633,0x307acd];
 const r=random(721);
 for(let i=-2;i<=2;i++){
  const a=i+2,c=hues[(a+o.k)%5],x=i*.936-.024,z=-6.016+.155*cos(i*5.2);
  const len=[1.339,1.911,.892,1.53,.981][a]+o.k*.045;
  const size=a===1?.418:a===3?.406:.306;
  const pose=(n,t,state)=>{
   // One gust travels down the beam. The paper moves with its glass,
   // with a slight lag between neighbours even under repeated matches.
   const u=o.s+.239*i+t*1.483,w=(state?.pulse||0)*(.918+.082*cos(i*1.21));
   n.setPosition(x,5.588,z);
   n.setRotationFromEuler(5.1*sin(.772*u)+w*5.4,17*cos(u*.33),-.64+1.71*cos(u)+1.26*cos(1.417*u)+2.65*w*sin(3.14*u-.479*i))
  };
  const g=o.move('玻璃铃的纸签与铃舌 '+a,pose);
  const shell=o.move('薄玻璃和海色 '+a,pose,true);
  const y=-len,rad=size;
  line(g,[0,.009,0],[0,y,0],.014,0x985131);
  g.ball(0,y+.019,0,.064,.076,.064,ochre,9,4);
  const gl=(u,t,scale=1)=>{
   const q=u*T,b=t*PI*.641,ny=cos(b),nx=cos(q)*sin(b),nz=sin(q)*sin(b);
   const edge=pow(1-abs(nz),2),h=pow(max(0,-.519*nx+.35*ny+.774*nz),27);
   const f=clip(.21+.49*edge+.083*t+.56*h);
   return [rad*nx*scale,y+(ny-1)*rad*scale,rad*nz*scale,
    tint(mix(mix(c,0x94eafa,clip(.201+.49*ny)),0xfffee7,clip(.628*edge+.984*h)),1,f)]
  };
  shell.patch(20,11,(u,t)=>gl(u,t));
  for(const [t,w,rim] of [[.959,.013,0xffffdd],[1,.027,c]]){
   const edge=gl(0,t);
   g.turned(0,edge[1],0,[[edge[0],-w,rim],[edge[0]+.008,w,rim]],20)
  }
  for(let j=0;j<7;j++){
   const pt=gl((j+.5)/7,.613+.086*sin(2*j),1.005);
   const X=pt[0],Y=pt[1],Z=pt[2];
   g.ball(X,Y,Z,.037,.042,.038,(j+a)%3===0?0xf3503f:lime,6,4)
  }
  const H=y-2.104*rad;
  line(g,[0,y,0],[0,H,0],.011,0x733534);
  g.ball(0,y-rad*1.409,0,rad*.189,rad*.273,rad*.196,gold,9,6);
  g.ball(-.543*rad,y-.683*rad,.777*rad,.056,.088,.039,0xffffec,7,5);
  const paper=(u,t)=>[(u-.5)*.306+.071*sin(t*3.925),H-.951*t-.032*u,.11*sin(t*5.673)-.087*u+.147*t];
  g.patch(5,12,(u,t)=>{
   const col=t<.094||t>.89?c:a%2?0xfff0c9:0xfff8ed;
   return [...paper(u,t),tint(col,.92+.079*cos(5.811*t))]
  });
  for(let j=0;j<3;j++){
   const p=paper(.47+.187*cos(j*2),.286+j*.186);
   g.ball(p[0],p[1],p[2]+.026,.044,.058,.023,j===1?0xec6045:c,6,4)
  }
  // Rounded split pin and a washer under the timber crosspiece.
  o.hand.turned(x,5.421,z,[[.072,0,burnt],[.071,.042,gold],[.123,.093,ochre],[.11,.167,ink]],10)
 }
}
W.locations.glassbay=stage=>{
 const o=space(stage);ridge(o);cove(o);village(o);loggia(o);bench(o);furnace(o);mobiles(o);
 return o.finish({aim:-4.351,distance:18.661,pitch:[11.7,12.6,10.98,12.44,11.93][o.k],
  yaw:[-4,4.18,-2.9,5.736,1.2][o.k],playPitch:75.3})
};
})(window.WindSpace);
