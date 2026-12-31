/* Wind through the paper maker's window. The camera looks across a
 * working deckle and through an actual opening above the sea. */
(function(W){
'use strict';
const {Shape,random,clip,smooth,mix,rgb,tint,brushSurface}=W;
const {PI,sin,cos,exp,abs,min,max,floor,sqrt,pow,hypot}=Math,T=PI*2;
const {line,arc,tri,drop,halo,space}=W.riverside;
const {shortLens,cumulus}=W.upcountry;
const rice=0xfff2ce,warm=0xffdb91,cane=0xc48248,cedar=0xb56436,tea=0x79412e,
      ink=0x472737,lapis=0x234454,salt=0xfcf6de,tile=0x337273,green=0x47785c,
      leaf=0x92b257,rouge=0xd94c32,indigo=0x263e58,carmine=0xa32e32;
const sky=[0x158dda,0x2074b6,0x11a7db,0x3783ae,0x635799],haze=[0x81d8ea,0x98d1ec,0x8adcef,0xffc592,0xff9661];
const span=(a,b,t)=>smooth((t-a)/(b-a));
function palette(c,d,e){
 return (x,y,z,l)=>mix(mix(e,c,smooth((l-.06)*1.59)),d,.841*smooth((l-.57)*2.46))
}
function cast(g,x,z,u,v,y,w,d,c,a=.22){
 g.patch(20,5,(s,t,i,j)=>[x+u*t+cos(s*T)*w*t,y,z+v*t+sin(s*T)*d*t,tint(c,1,a*[1,1,.928,.71,.382,0][j])])
}
function blade(g,a,b,w,c,d,arch=.13,droop=0){
 const dx=b[0]-a[0],dz=b[2]-a[2],r=hypot(dx,dz)||1;
 g.patch(3,8,(u,t)=>{
  const h=sin(t*PI),s=(2*u-1)*w*h;
  return [a[0]+dx*t+dz/r*s,a[1]+(b[1]-a[1])*t+h*arch-s*sign(dx)*.37+droop*h*h-abs(s)*.38,a[2]+dz*t-dx/r*s,mix(c,d,.01+.61*t+.321*sin(u*PI))]
 })
}
const sign=x=>x<0?-1:1;
function leafSpray(g,x,y,z,a,n,w,base,tip){
 const h=cos(a),k=sin(a);
 const at=t=>[x+t*h*w,y+w*(.421*t-.237*t*t),z+t*k*w];
 arc(g,at,5,.014*w,base);
 for(let j=0;j<n;j++){
  const t=.052+.886*j/n,b=(j%2?1:-1)*(.28+.816*(1-t)),r=.414*w*(1-.51*t);
  const q=at(t);blade(g,q,[q[0]+r*cos(a+b),q[1]+r*(.15-.47*t),q[2]+r*sin(a+b)],r*.257,base,tip,r*.243)
 }
}
function waterline(o){
 const g=o.sea,r=random(74387),a=o.air,evening=span(1,4,o.k);
 g.name='琉璃色的海湾';a.name='海上的山和盛夏积云';
 const sea=mix(0x288fb2,0x43578b,evening),mist=haze[o.k];
 g.patch(88,43,(u,v)=>{
  const x=145*(u-.5),z=-7.6-54*v,w=.47+.19*sin(x*1.6+9*z)+.179*sin(3.4*z-2.3*x);
  return [x,-.541+.063*w,z,mix(mix(sea,0x69e4da,.39*w),mist,span(-9,-64,z)*.65)]
 });
 for(let i=0;i<360;i++){
  const z=-9-31*r(),x=(r()-.6)*47,h=-.458,w=(.07+.374*r())*(x<2?1.76:1);
  g.ball(x,h,z,w,.014,.042,mix(0x94def2,mist,r()),5,3)
 }
 for(let i=0;i<18;i++){
  const x=6.413*(i-8),j=i%3,w=5+7*r();
  const y=-3,z=-34.97-j*4.52-6*r(),col=mix(0x307189,mist,r()*.3+.121),h=1.21+3.181*r();
  a.ball(x,y,z,w,h,5.4,(x,y,z,l)=>mix(col,mist,.18+.1*y+.087*l),18,9)
 }
 for(let i=0;i<6;i++)cumulus(a,(i-2)*14.3+4.1,5.52+r()*4.92,-39-6.7*r(),2.43+3.36*r(),mist,0x82abcc,rice,i*83+51);
 // A tongue of pale sand and the familiar palm at the far end.
 const b=o.part('海风那头的白沙岛'),X=2.51,Y=-.381,Z=-25.75;
 b.ball(X,Y,Z,4.101,.551,1.363,0xf6d396,31,9);
 for(let k=0;k<2;k++){
  const p=t=>[X+(k?-.687:1.12)+(.279-.937*k)*sin(t*1.825),Y+.31+t*(2.542-1.12*k),Z+.21*t];
  let p0=p(0);for(let i=1;i<=9;i++){
   const q=p(i/9);b.tube(p0,q,.093,.11,k?tea:0x806149,6);p0=q
  }
  for(let j=0;j<11;j++){
   const a=2.39*j+.188*k,w=1.836-j*.084;
   blade(b,p0,[p0[0]+w*cos(a),p0[1]-.771+j*.119,p0[2]+w*sin(a)],w*.113,0x176660,0x9fcb48,w*.322)
  }
 }
 for(let i=0;i<7;i++)b.ball(X-1.912+.632*i,Y+.281,Z,.672,.524*r(),.341,mix(green,leaf,r()),9,5);
 const boat=o.move('沿着海面回湾的白帆',(n,t)=>n.setPosition(-3.89+.89*sin(t*.122),-.527+.052*sin(1.31*t),-16.672+.27*sin(t*.262)));
 boat.ball(0,.102,0,.883,.183,.314,cedar,12,5);line(boat,[0,.15,0],[0,2.12,0],.024,tea);
 tri(boat,[.046,.315,0],[.763,.356,0],[.052,1.672,0],0xffcd8f,rice,0xfffdef);
 tri(boat,[-.049,.275,0],[-.686,.318,0],[-.068,2.011,0],rice,salt,0xfffdef)
}
function studio(o){
 const g=o.hand,r=random(189),wall=o.part('向海的纸窗 · 米粉色石灰与木格栅');
 g.name='榉木横梁与窗台';
 g.washi=1;wall.washi=2;
 const z=-7.69;
 const rect=(x,y,w,h,c,a=0,d=.281)=>g.box(x,y,z+a,w,h,d,c);
 const panel=(x,y,w,h,c,d=c,a=0)=>wall.panel([x-w/2,y-h/2,z+a],[x+w/2,y-h/2,z+a],[x+w/2,y+h/2,z+a],[x-w/2,y+h/2,z+a],c,d);
 // Recessed window with two separate paper sliders. Low transom,
 // mortise, stop blocks and sill have their own physical thickness.
 panel(0,-1.986,55,5.42,tea,0xf2a052);
 panel(0,14.884,58,16.021,0xbb6e38,0x7b4230);
 for(const s of [-1,1]){
  panel(s*16.8,3.776,24.032,6.88,0x985637,0xffcb85);
  rect(s*5.136,3.753,.458,7.24,0x854329,.068,.527);
  rect(s*5.291,3.76,.118,7.242,cane,.365,.135);
  const X=s*(s<0?4.072:4.37),w=s<0?1.822:1.544;
  panel(X,3.766,w,6.236,0xffefc2,0xffde96,.063);
  for(let i=0;i<=2;i++)rect(X-w*.5+w*i/2,3.764,i===1?.041:.108,6.238,i===1?cane:tea,.132,.128);
  for(let i=0;i<=6;i++)rect(X,.653+i*1.0386,w,.052,cedar,.155,.078);
  rect(X-s*(w/2+.052),3.768,.047,6.23,0xf4b365,.143,.251);
  rect(s*3.83,.57,2.268,.091,tea,-.174,1.552);
 }
 rect(0,.271,15,.711,0xae5a36,.024,.392);
 rect(0,.472,14.91,.082,0xf39347,.282,.107);
 rect(0,.701,17,.194,cane,.042,1.235);
 rect(0,.788,17,.037,0xffcb71,.217,1.027);
 rect(0,6.883,18,.292,0x834032,.093,.741);
 rect(0,6.72,16,.072,0xf6a24b,.137,.447);
 rect(0,6.226,11,.078,cane,-.145,.163);
 for(let i=-5;i<=5;i++)rect(i*.859,6.482,.047,.513,cane,-.145,.181);
 // The end of the recessed shelves returns into two wider rooms.
 // Continuous floor skirting and a lintel keep the side view watertight.
 const joinery=o.part('贯穿书架的榫架和挂轴'),paperback=o.part('晒干的花笺与叠好的纸');
 joinery.washi=1;paperback.washi=2;
 const j=joinery,b=paperback,stain=0x703927;
 for(const s of [-1,1]){
  wall.box(s*8.324,5.211,-4.68,.284,15.41,6.13,0xf2d1a1);
  wall.box(s*24.07,5.211,-1.738,31.744,15.41,.211,0xf1d2a6);
  j.box(s*24.036,-1.827,-1.568,31.74,.871,.195,0x935336);
  j.box(s*24.036,-1.294,-1.469,31.74,.14,.182,cane);
  j.box(s*24.036,6.89,-1.565,31.74,.302,.253,cedar);
  j.box(s*8.041,-1.796,-4.655,.29,.944,6.031,stain);
  j.box(s*8.06,6.892,-4.678,.442,.314,6.192,tea);
  j.box(s*8.02,3.812,-4.623,.302,.218,5.97,cedar);
  for(const z of [-7.238,-4.61,-1.73]){
   j.box(s*8.107,2.296,z,.291,9.128,.28,stain);
   j.box(s*8.059,6.54,z,.473,.41,.464,0x9c5332);
   j.box(s*7.987,1.081,z,.347,.358,.368,0x703d29);
   line(j,[s*7.681,1.227,z],[s*7.991,.716,z],.083,tea,6)
  }
  j.box(s*7.856,1.349,-4.629,.789,.171,5.79,tea);
  j.box(s*7.471,1.367,-4.629,.05,.068,5.79,0xd9944c);
  j.box(s*9.891,2.159,-1.591,.22,9.171,.243,tea);
  j.box(s*14.733,2.159,-1.591,.22,9.171,.243,tea);
  for(let i=0;i<5;i++){
   const d=10.529+.833*i;
   b.box(s*d,2.944,-1.611,.826,6.044,.092,mix(0xffefc4,0xf8cb89,.23+.146*(i%3)));
   j.box(s*(d-.421),2.964,-1.519,.071,6.111,.12,cedar)
  }
  for(let a=0;a<6;a++)j.box(s*12.194,-.09+a*1.203,-1.497,4.241,.067,.123,cedar);
  for(let i=0;i<2;i++){
   const z=-6.939+2.753*i;
   for(let k=0;k<5;k++){
    const q=z+.238*k,h=.944+r()*.581;
    const paint=[tile,0xb56341,0xe3b388,0x3a6765,0x2e4354][(k+2*i+(s>0?2:0))%5];
    j.box(s*7.843,h/2+1.435,q,.542,h,.215,paint);
    b.box(s*7.841,h+1.421,q,.459,.031,.183,0xffe7b4);
    j.box(s*7.564,1.439+.72*h,q,.027,.316,.118,0xffd489);
    j.box(s*7.552,1.446+.646*h,q,.029,.018,.092,0x814c39);
    for(const t of [.11,.865])j.box(s*7.562,1.44+h*t,q,.029,.023,.212,cane)
   }
   for(let k=0;k<3;k++){
    const q=z+1.767;
    const y=1.526+.181*k;
    j.box(s*7.811,y,q+.061*k,.544,.163,.896,k%2?0x467a6b:0x914130);
    b.box(s*7.782,y,q+.061*k,.532,.111,.866,0xffdcb1)
   }
  }
  // Each corner carries just one folded kite under a wooden crosspiece.
  const cx=8.993*s,cy=3.341,tip=[cx,cy,-1.094];
  const points=[[cx,cy+1.179,-1.386],[cx+.706,cy+.063,-1.354],[cx,cy-1.386,-1.411],[cx-.706,cy+.063,-1.354]];
  const hue=s<0?0x3e8672:0xbe5a39;
  for(let i=0;i<4;i++)tri(b,tip,points[i],points[(i+1)%4],i%2?hue:rice,i%2?hue:rice,i%2?hue:warm);
  line(j,[cx,4.53,-1.372],[cx,5.012,-1.61],.019,tea);
  j.ball(cx,5.031,-1.596,.092,.092,.099,tea,9,6);
  for(let h of [-1,1])arc(b,t=>[cx+.121*sin(5.1*t)+.142*h*t,cy-1.371-1.75*t,-1.402+.073*sin(5.367*t)],12,.027,h>0?hue:rice,5)
 }
 brushSurface(g,'plank',1.1);
 const wood=o.part('桌下松木地板');wood.washi=1;
 for(let i=-17;i<=17;i++)wood.box(0,-2.358,i*.927+7.1,62,.28,.923,0x895536);
 brushSurface(wood,'plank',.76)
}
function deckle(o){
 // The sheet ends in a feathered edge and a suspended, still-wet curl.
 // The soot-coloured twine and bamboo strips remain below all 49 pieces.
 const wood=o.part('老榆木案 · 燕尾榫'),g=o.part('细竹帘和纸浆浅槽');
 const fiber=o.part('楮皮纸 · 毛边纤维'),r=random(447);
 wood.washi=1;fiber.washi=0;g.washi=3;
 wood.box(.28,-.417,-1.121,10.96,.371,12.724,tea);
 for(let j=0;j<15;j++){
  const z=5.084-j*.846;
  wood.box(.28,-.193,z,11.086,.127,.845,mix(0xb76432,0xd58849,r()*.92),0);
  wood.box(.28,-.123,z+.408,10.917,.019,.027,0xe6a362)
 }
 for(const i of [-1,1]){
  for(const j of [-1,1]){
   wood.box(4.568*i,-1.314,-1.07+5.63*j,.319,1.773,.437,tea);
   wood.box(4.568*i,-.856,-1.07+5.63*j,.42,.10,.526,cane)
  }
  for(let k of [-1,1]){
   const x=4.568*i,z=-1.07+5.63*k;
   cast(o.ao,x,z,.04,.049,-2.205,.663,.652,0x351731,.514);
   cast(o.ao,x,z,.12,.44,-2.207,1.119,1.245,0x301830,.228)
  }
  wood.box(5.171*i,-.426,-.922,.233,.469,12.073,cedar)
 }
 brushSurface(wood,'plank',.981);
 // The shallow return channel is visible through the gaps down the sides.
 g.box(.027,-.074,0,8.454,.101,7.867,0x8b481f);
 for(const s of [-1,1]){
  g.box(4.072*s,-.023,.019,.267,.115,7.824,0xa6562a);
  g.box(3.906*s,-.014,.029,.081,.127,7.634,0xffc674);
  g.box(4.042*s,-.004,0,.126,.02,7.672,0x85b9ab);
  g.box(4.042*s,.013,-1,.046,.01,2.261,0xceedcb)
 }
 for(let i=0;i<106;i++){
  const z=-3.721+i*.071;
  g.box(0,-.033,z,7.721,.024,.061,mix(0xffd787,0xa85b33,.163+.617*r()))
 }
 for(const i of [-1,1]){
  for(const j of [-1,1]){
   for(let k=0;k<3;k++){
    const x=3.788*i,z=(3.532-.08*k)*j;
    line(g,[x-.159,-.018,z+.038],[x+.16,-.018,z-.038],.029,lapis,7)
   }
  }
 }
 const cotton=0xffefd1;
 function point(u,v){
  const a=u*2-1,b=v*2-1;
  const x=3.688*a+.06*b+.042*sin(2.941*b)+.031*(.5-r())*a**10;
  const z=3.702*b-.064*a-.04*sin(4.441*a)+.047*(.5-r())*b**10;
  const rim=max(abs(a),abs(b)),h=span(.929,1,rim);
  const curl=.168*span(.42,.991,a)*span(.978,1.,b);
  const y=h*(.013+.019*r()+.026*sin(x*2.6+z*6.3))+curl;
  const d=x+.265*z;
  const light=span(-3.184,-1.925,d)*span(4.28,3.079,d);
  const bar=span(-.236,.236,abs(d+1.94)-.155);
  const warm=mix(0xd7bcaa,cotton,.416+.44*light+.084*bar);
  const pulp=mix(warm,salt,clip(.1+r()*.21+.017*sin(7.28*x+1.259*z)));
  return [x,y,z,tint(pulp,1-.039*h)]
 }
 fiber.patch(82,81,point);
 const crumbs=o.part('纸浆里晒干的花瓣和纤维');
 for(let i=0;i<190;i++){
  const x=7.13*(r()-.5),z=7.158*(r()-.5);
  if(max(abs(x),abs(z))<3.17&&r()<.867)continue;
  const h=.016+.048*r(),a=T*r();
  line(crumbs,[x,.005,z],[x+h*cos(a),.005,z+h*sin(a)],.003+r()*.005,r()<.66?0xdfbe87:0xfff7e9,3)
 }
 const marks=o.ao;
 for(let i=0;i<2;i++){
  const sh=o.move('纸面上的叶影 '+i,(n,t)=>n.setPosition(.054*sin(.663*t+i),0,.087*cos(.797*t+i)),true);
  for(let j=0;j<26;j++){
   const x=(i?1:-1)*(2.661+r()*.981),z=-3.127+r()*6.4;
   const w=r()*.132+.07;
   cast(sh,x,z,.153,.041,.008,w,1.201*w,0x655179,.074*r()+.042)
  }
 }
 marks.fade(0,-.117,4.83,2.044,.65,0x632c29,.289,29);
 marks.fade(2.044,-.116,-5.654,1.489,1.254,0x562b35,.292,24);
 marks.fade(-2.548,-.117,-5.554,1.007,1.418,0x512328,.37,24)
}
function cup(g,x,y,z,w,h,base,lip){
 const light=a=>mix(base,lip,.062+.484*(1-cos(a+.347)));
 g.turned(x,y,z,[[0,0,tea],[w*.612,0,tea],[w*.66,.098*h,base],[w*.842,.139*h,base],[w*.975,.31*h,light],[w,.576*h,light],[w*.91,.852*h,light],[w*.961,.947*h,lip],[w*.947,h,salt],[w*.821,h,rice],[w*.791,h*.966,tea],[w*.779,.571*h,lapis],[0,.568*h,ink]],32)
}
function brushJar(o){
 const g=o.part('青瓷笔筒和晒着太阳的毛笔');
 g.washi=3;
 const r=random(73),x=-2.741,z=-5.838,y=-.126;
 cup(g,x,y,z,.586,1.114,0x18465b,0x73cfb5);
 for(let j=0;j<6;j++){
  const u=1.741*j,a=x+.248*sin(u),b=z+.219*cos(u),h=1.37+.851*r();
  const q=[a+.462*sin(u),h,b+.374*cos(u)];
  const f=t=>[x+(q[0]-x)*t,.394+(h-.394)*t,z+(q[2]-z)*t];
  line(g,f(.15),q,j%3===0?.062:.048,j%2===0?tea:cane,9);
  line(g,f(.924),f(.945),.065,ink,9);
  line(g,f(.989),f(1.09),.066,j%3===0?0x7b6637:tea,9);
  g.tube(f(1.09),f(1.162),.067,.096,0xe5b175,9);
  g.tube(f(1.162),f(1.249),.096,.024,0x6e4036,9);
  g.tube(f(1.248),f(1.264),.024,.007,ink,8);
 }
 const bowl=o.part('水洗碗和一点朱砂');
 bowl.washi=3;cup(bowl,-1.561,y,-5.662,.532,.372,0x916345,0xffefc0);
 bowl.turned(-1.561,y,-5.662,[[.421,.345,0xf16e3c],[.296,.349,0xe14f32],[0,.353,carmine]],27);
 bowl.ball(-1.74,.228,-5.535,.126,.01,.052,0xffaf61,10,4);
 // Five petals dry on the turned lip, matching the purple tokens.
 const stem=o.part('纸窗旁一枝紫花');
 stem.washi=3;
 const at=t=>[x-.161-t*.626+.233*sin(t*6),.911+2.358*t,z+.183*sin(t*7.811)];
 arc(stem,at,15,.026,0x605733);
 for(let i=0;i<6;i++){
  const [x,y,z]=at(.308+.126*i);
  blade(stem,[x,y,z],[x+(i%2?.521:-.734),y+.341,z+.3],.128,0x325f49,0xc2c954,.129);
  if(i>2)for(let j=0;j<5;j++){
   const a=T*j/5;
   stem.ball(x+.134*cos(a),y+.131*sin(a),z+.05,.108,.112,.073,palette(0xaf75b7,0xffd1e1,0x554377),8,6)
  }
  if(i>2)stem.ball(x,y,z+.101,.074,.077,.057,0xffcf46,9,6)
 }
}
function tableTools(o){
 const r=random(1924),g=o.part('缠线轴和抄纸的人字架'),k=o.k;
 g.washi=3;
 function bobbin(x,z,h,w,c){
  const row=[[0,0,tea],[w,0,tea],[w,.065,cane],[w*.977,.086,warm],[w*.482,.086,cane],
   [w*.482,h-.096,cane],[w,h-.096,tea],[w,h-.041,cane],[w*.972,h,warm],[w*.316,h,rice],[w*.27,h-.048,tea],[w*.278,h*.682,ink],[0,h*.622,tea]];
  g.turned(x,-.118,z,row,24);
  for(let i=0;i<12;i++){
   const q=(h-.197)/12;
   g.turned(x,-.023+i*q,z,[[w*.802,0,tint(c,.829)],[w*.81,q*.54,tint(c,.912+r()*.22)],[w*.793,q,tint(c,1.08)]],19)
  }
  g.ball(x,-.118+h+.044,z,.128,.116,.128,cane,10,6);
  drop(o.ao,x+.09,-.116,z+.108,w*1.521,w*1.274,ink,.327);
 }
 bobbin(2.799,-5.821,1.083,.446,tile);
 bobbin(1.937,-5.517,.617,.361,carmine);
 arc(g,t=>[2.972+.433*sin(7.661*t)+.224*t,-.1+.39*exp(-33*t*t),-5.521+.992*t],27,.02,tile,6);
 for(let i=0;i<3;i++){
  const x=3.161+i*.049,z=-5.03-.03*i;
  g.box(x,-.103+.023*i,z,.789,.022,.487,[0xc36232,0xdba56a,rice][i],-.144-.133*i)
 }
 // One resting ink pen. Its bristles stop at the dish, well behind
 // the manipulator for the goal counters.
 const pt=t=>[-1.784+.964*t,.267+.028*t,-5.859+.247*t];
 line(g,pt(.237),pt(1),.039,cedar,8);
 g.tube(pt(.007),pt(.209),.014,.066,0xbd3d2b,9);
 line(g,pt(.197),pt(.33),.055,indigo,8);
}
function windsock(o){
 // The rim, the two cloth faces, fins, eyes and the cords share one
 // bending axis. The fabric is stitched along a single ring at each x.
 const bar=o.part('鲤鱼旗的竹竿');
 const q=[-1.949,3.817,-5.41],mast=[-2.799,4.421,-6.849];
 line(bar,[-2.985,.733,-7.259],mast,.044,tea,10);
 bar.ball(...mast,.096,.127,.094,0xffcf59,12,8);
 line(bar,mast,q,.017,tea);
 const g=o.part('迎风张口的绯鲤'),pose=o.paper.air={};g.washi=4;
 for(const s of [-1,1])line(g,[0,0,0],[.692,.511*s,0],.013,s===-1?tea:rice,6);
 const shade=0x742635;
 const rows=[[.87,0,0,shade],[.882,.436,.412,shade],[.705,.437,.432,0xb34529],[.65,.472,.446,0xd37339],[.627,.524,.468,0xffdb87],[.662,.539,.494,rice],[.736,.557,.501,0xfff3c9],[.767,.562,.505,rouge],[1.081,.612,.553,rouge],[1.417,.622,.546,rouge],[1.438,.625,.546,rice],[1.526,.629,.546,rice],[1.562,.636,.549,0xe84b2c],[1.863,.648,.521,rouge],[2.168,.614,.484,rouge],[2.496,.556,.403,0xf37339],[2.707,.508,.36,rouge],[2.739,.502,.357,rice],[2.837,.494,.345,rice],[2.865,.49,.341,rouge],[3.012,.437,.325,rouge],[3.214,.337,.279,rouge],[3.457,.27,.231,carmine],[3.525,.254,.221,warm],[3.576,.26,.219,rice],[3.608,.267,.214,rouge]];
 const lift=u=>-.034*(u-1.481)*(u-1.481)+.018;
 g.patch(44,rows.length-1,(u,v,i,j)=>{
   const [x,h,w,c]=rows[j],a=u*T;
   const hue=tint(c,.919+.121*sin(a)+.054*cos(a)+.023*cos(6*a));
   return [x,lift(x)+h*sin(a),w*cos(a),hue]
 });
 g.patch(44,13,(u,v,i,j)=>{
   const a=T*u,h=sin(a),x=3.608+v*(.516+.476*abs(h));
   const c=j===12?rice:j===13?0xffc26c:0xe95432;
   const dy=h*(.267+.306*v),dz=(.214-.134*v)*cos(a)+.082*v*sin(v*4);
   return [x,lift(x)+dy,dz,tint(c,.923+.097*h+.023*cos(a))]
 });
 for(const s of [-1,1]){
  g.ball(1.082,.034,s*.539,.288,.297,.047,rice,20,11);
  g.ball(1.037,.061,s*.574,.186,.19,.043,0x1a2b42,19,10);
  g.ball(.994,.169,s*.613,.061,.057,.013,0xfffcf7,12,7);
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
   const x=1.631+.347*i+.112*(j%2),t=(j-1)*.627;
   arc(g,u=>{
    const a=t-.278+.556*u,m=sin(PI*u),xx=x+.115*m;
    const d=max(0,xx-1.681);
    return [xx,lift(xx)+(.648-.136*d*d)*sin(a),s*(.562-.157*d**1.217)*cos(a)]
   },9,.023,i===0?rice:warm)
  }
  g.patch(12,6,(u,v)=>{
   const t=u*PI;
   return [1.621+.749*u,-.211-.58*v*sin(t)**.677,s*(.524+.073*v+.121*sin(t)),mix(0xc6281e,0xffb654,v)]
  })
 }
 const ribbon=o.part('小窗里的流苏');
 for(let j=0;j<3;j++)arc(ribbon,t=>[-.057*j+.51*sin(1.619*t)*t,-1.182*t+.093*j*t,.086*j+.157*cos(3.871*t)*t],15,.018,[0xed6232,tile,warm][j]);
 let last=0,charge=0;
 g.animate=(n,t,s)=>{
  const target=clip(1-(s.goals?.type0??9)/9);
  const m=s.reduced?0:t,d=m*2.103+.816*sin(.757*m)+o.k;
  charge=s.reduced?0:charge+(target-charge)*(1-exp(-min(.077,t-last)*3.94));last=t;
  pose.a=-.058+.044*sin(m*1.497+o.k)+.083*charge+.017*o.k;
  pose.b=.827*cos(d);pose.c=.827*sin(d);
  n.setPosition(...q);n.setScale(.824,.824,.824)
 };
 ribbon.animate=(n,t,s)=>{n.setPosition(...q);n.setRotationFromEuler(0,0,12+8*sin((s.reduced?0:t)*2.54))};
}
// A second fold with a vermilion reverse runs on a crease line towards
// the open window. The two routes end in identical folded-paper seals.
W.letterGlider=()=>{
 const g=new Shape();g.name='风筝纸坊 · 朱红信笺';
 const tip=[0,.147,-.444];
 for(const s of [-1,1]){
  const up=s<0?0xfff3bb:0xe53824;
  const edge=[.421*s,.331,.318],fold=[.085*s,.249,.175],hem=[.064*s,.136,.192];
  const fin=[.039*s,.013,.357],rim=[.401*s,.253,.31];
  tri(g,tip,edge,fold,s<0?0xffecd1:0xe53521,up,s<0?0xfdd382:0xa91d19);tri(g,tip,fold,hem,warm,salt,rice);
  tri(g,tip,hem,fin,carmine,carmine,0x741934);
  tri(g,tip,edge,rim,0xf3a464,carmine,0x9d2c25);
  tri(g,tip,rim,hem,0xfb8336,rouge,carmine);
  tri(g,tip,fin,[0,0,.369],tea,0xb5251b,carmine);
  g.panel(fold,edge,rim,hem,warm,carmine);
  tri(g,tip,[s*.044,.218,.143],fold,rice,rice,0xfcba65);
  const lerp=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
  const A=lerp(fold,edge,.68),B=lerp(fold,edge,.843);
  const p=(t,r)=>{const h=lerp(tip,r,t);h[1]+=.007;return h};
  g.panel(p(.219,A),p(.219,B),p(.942,B),p(.942,A),rice,0xffd072)
 }
 g.panel([-.14,.25,.291],[.14,.25,.291],[.14,.25,.431],[-.14,.25,.431],rice,warm);
 g.box(0,.228,.357,.283,.053,.159,0xfab55c);
 for(const s of [-1,1])line(g,[s*.14,.262,.289],[0,.262,.374],.013,cedar);
 g.ball(0,.278,.378,.041,.029,.041,carmine,9,5);
 W.carving.rotate(g,.538);
 return g
};
W.paperPacket=double=>{
 const g=new Shape();g.name='风筝纸坊 · 纸包';
 if(double){
  g.box(0,.066,0,.776,.13,.648,0xa54232,-.074);
  g.box(0,.146,0,.743,.036,.653,0xffc069,-.074)
 }
 const y=double?.16:0;
 g.box(0,y+.091,0,.711,.172,.618,0xc98044);
 g.box(0,y+.204,0,.751,.064,.637,0xffd98b);
 const h=y+.243;
 for(const s of [-1,1]){
  tri(g,[-.37,h,.312*s],[.37,h,.312*s],[0,h+.005,0],0xffdfa2,0xffd07f,0xdf864c);
  g.box(s*.354,y+.117,0,.044,.239,.071,carmine);
  g.box(0,y+.12,s*.311,.067,.245,.037,carmine);
  arc(g,t=>[.269*s*sin(t*PI),h+.072+.059*sin(t*PI),.08*sin(t*T)+.067*s*sin(t*PI)],14,.022,rouge,6)
 }
 g.box(0,h+.008,0,.758,.016,.072,rouge);
 g.box(0,h+.019,0,.077,.021,.655,rouge);
 if(double)for(const s of [-1,1]){
  g.box(.292*s,h+.019,0,.032,.024,.655,tile);
  g.box(.292*s,h*.5,.329,.033,h,.023,lapis)
 }
 g.ball(0,h+.093,0,.071,.066,.059,carmine,10,6);
 g.ball(-.012,h+.145,.015,.027,.015,.027,warm,8,4);
 return g
};
W.landingMark=()=>{
 const g=new Shape();g.name='试飞 · 纸窗';
 g.box(0,.003,0,.438,.02,.298,tea);
 g.box(0,.023,0,.388,.019,.248,salt);
 g.box(0,.041,0,.028,.022,.251,cedar);
 g.box(0,.041,0,.391,.022,.032,cedar);
 return g
};
W.foldLine=(cells,list,lane)=>{
 const g=new Shape(),c=lane?0x14777d:0xb8492e;
 g.name='风筝纸坊 · 靛青和朱砂的折痕';
 for(let i=1;i<list.length;i++){
  const [a,h,b]=cells[list[i-1]],[x,y,z]=cells[list[i]],dx=x-a,dz=z-b;
  const loc=(t,w=0,H=.024)=>[a+t*dx-w*dz,h+t*(y-h)+H,b+t*dz+w*dx];
  // Counterchange at each seam. The path remains visible through
  // a gap between two resting pieces without touching the next row.
  for(let j=0;j<4;j++){
   const t=j*.25+.021;
   line(g,loc(t),loc(t+.145),.024,c,6);
   line(g,loc(t,.035,.017),loc(t+.145,.035,.017),.013,0xe6a859,5)
  }
  for(let s of [-1,1]){
   tri(g,loc(.613,0,.051),loc(.438,.102*s,.051),loc(.47,0,.051),c,c,0xe08835);
   if(i===list.length-1)line(g,loc(1.259,.297*s,.038),loc(1.398,.058*s,.038),.034,c,6)
  }
 }
 return g
};
function flights(o){
 if(o.k<3)return;
 for(let i=0;i<(o.k===4?2:1);i++){
  const model=W.letterGlider(),wing=o.part(i?'向东的纸飞机':'向西的纸飞机');
  wing.positions=model.positions;wing.colors=model.colors;wing.indices=model.indices;
  const sh=o.part('纸飞机在窗台上的投影 '+i,true);
  drop(sh,0,0,0,.362,.202,0x493031,.331);
  let path=0,last=-1;
  wing.animate=(n,t,s)=>{
   const a=s.travel?.[i]??0;
   if(last<0||s.reduced||t<last)path=a;
   else path+=(a-path)*(1-exp(-8.721*min(.11,t-last)));
   last=t;
   const h=sin(path*PI);
   const x=(i?1:-1)*(2.017-.069*h-.847*path);
   const z=-7.277-.471*path;
   const y=.821+.496*path+.118*h+(s.reduced?0:.041*h*sin(t*.77));
   n.setPosition(x,y,z);n.setScale(.784,.784,.784);
   n.setRotationFromEuler(32*h,-31+(i?-1:1)*(8+20*path),h*16*(i?1:-1))
  };
  sh.animate=n=>{
   n.active=path<.267;
   const w=.944*(1-smooth(path/.267));
   n.setPosition((i?1:-1)*2.017,.812,-7.263);n.setScale(w,w,w)
  }
 }
}
W.sunlitBench=(cc,own,art,reduced)=>{
 if(!cc.EffectAsset||!cc.Texture2D)return null;
 let fx=cc.EffectAsset.get('qf-kite-window');
 if(!fx){
  const def=W.paperEffect();
  fx=new cc.EffectAsset(def.name);
  Object.assign(fx,{techniques:def.techniques,shaders:def.shaders});
  fx.onLoaded()
 }
 const texture=own(new cc.Texture2D()),n=128;
 const data=new Uint8Array(n*n*4),r=random(9352);
 for(let i=0;i<data.length;i++)data[i]=floor(256*r());
 texture.reset({width:n,height:n,format:cc.Texture2D.PixelFormat.RGBA8888});
 texture.setFilters(cc.Texture2D.Filter.LINEAR,cc.Texture2D.Filter.LINEAR);
 texture.setMipFilter(cc.Texture2D.Filter.NONE);
 texture.setWrapMode(cc.Texture2D.WrapMode.REPEAT,cc.Texture2D.WrapMode.REPEAT);
 texture.uploadData(data);
 const dyes=Array.from({length:5},(_,i)=>{
  const m=own(new cc.Material());
  m.initialize({effectAsset:fx});m.setProperty('mainTexture',texture);
  m.setProperty('port',new cc.Vec4(0,art.paper.k*.247,i,0));
  return m
 });
 const shadow=new cc.Vec4();
 let last=-1;
 function frame(_,t){
  if(last===t||reduced&&last>=0)return;
  const {a,b,c}=art.paper.air;
  shadow.set(a,b,c,0);
  for(const m of dyes)m.setProperty('shadow',shadow);
  last=t
 }
 return {dyes,frame}
};
W.kiteTray=()=>{
 const g=new Shape(),rows=[[-.379,.052,tea],[-.431,.147,cedar],[-.392,.175,0xffc878],[-.357,.18,0x193646],[.341,.182,0x294e54],[.391,.168,0xfbd08a],[.424,.137,tea],[.391,.052,ink]];
 g.patch(8,rows.length-1,(u,v,i,j)=>{
  const [z,y,c]=rows[j],a=cos(PI*u);
  return [a*(1.034-.094*z*z),y-.029*a*a,z,c]
 });
 for(let s of [-1,1]){
  line(g,[s*.961,.175,-.378],[s*.961,.175,.377],.033,cane,8);
  g.ball(s*.962,.207,-.234,.038,.032,.051,warm,7,4)
 }
 return g
};
W.locations.kitehouse=stage=>{
 const o=space(stage);o.paper={k:o.k};
 waterline(o);studio(o);deckle(o);brushJar(o);tableTools(o);windsock(o);flights(o);
 return o.finish({paper:o.paper,sky:sky[o.k],fog:haze[o.k],skySlope:2.82,
   scenicFov:shortLens,aim:-2.549,pitch:16.649,distance:22,
   yaw:[-5.147,2.674,1.938,-2.681,3.421][o.k],playPitch:76.94})
};
})(window.WindSpace);
