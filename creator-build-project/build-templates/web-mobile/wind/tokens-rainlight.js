/* Pocket-sized potting bench and lake objects. The counter, album and
 * in-world pieces all sample the same lit, closed solids. +Z is downstage. */
(function(W){
'use strict';
const {PI,sin,cos,sqrt,abs,min,max,pow,hypot}=Math,T=2*PI,{smooth,mix}=W;
function enamel(shade,mid,sun){
 return (x,y,z)=>{
  const d=(-.421*x+.762*y-.498*z)/(hypot(x,y,z)||1);
  return mix(mix(shade,mid,smooth(.625+.883*d)),sun,.94*smooth((d-.357)*1.5))
 }
}
const red=enamel(0x943a33,0xdc5042,0xff9c79),leaf=enamel(0x176550,0x53a14c,0xb2d871),
 gold=enamel(0xab5f23,0xe6a132,0xffdc69),lake=enamel(0x193d82,0x397fc4,0x8cd1e9),
 white=enamel(0xa6999c,0xfff4d9,0xfffdf3),lilac=enamel(0x5f407f,0xa071b6,0xe2b9df);
const orb=(g,x,y,z,r,h,d,paint,n=16,m=9)=>g.ball(x,y,z,r,h,d,paint,n,m);
const tube=(g,x,z,u,v,r,c,y=.182,f=r)=>g.tube([x,y,z],[u,y,v],r,f,c,10);
// A simple ovoid, gently tilted in the plane of the board.
function oval(g,x,y,z,w,h,d,a,c){
 const b=cos(a),s=sin(a);
 g.patch(14,9,(u,v)=>{
   const q=T*u,p=PI*(v-.5),i=cos(q)*cos(p),j=sin(q)*cos(p),l=sin(p);
   return [x+b*w*i-s*d*j,y+h*l,z+s*w*i+b*d*j,c(b*i-s*j,l,s*i+b*j)]
 })
}
function hoop(g,x,y,z,r,w,plating,n=28,m=9){
 g.patch(n,m,(u,v)=>{
   const a=T*u,b=T*v,i=cos(a),j=sin(a),l=cos(b);
   return [x+i*(r+w*l),y+w*sin(b),z+j*(r+w*l),plating(i*l,sin(b),j*l,a)]
 })
}
// Rounded extrusion of a changing cross-section. u is horizontal.
function sweep(g,n,m,section,c){
 g.patch(n,m,(u,t)=>{
  const [x,y,z,r,h]=section(t),p=T*u;
  return [x+r*cos(p),y+h*sin(p),z,c(cos(p),sin(p),.92*(t*2-1))]
 })
}
function tulip(g){
 tube(g,0,-.102,0,.366,.038,0x467643,.101);
 for(const d of [-1,1])oval(g,.115*d,.112,.241,.092,.061,.182,.877*d,leaf);
 // The whole corolla is one cup, with two side peaks and a taller centre.
 g.patch(32,15,(u,t)=>{
  const a=T*u,i=cos(a),r=sin(PI*t)**.52*(1.13-.322*t),l=sin(a);
  const crown=-.098*(i*i)**3-.131*max(0,1-3.34*i*i)**2;
  const z=-.307+.475*t+crown*(1-t)**5;
  const x=i*(.325*r+.277*(1-t)**6);
  return [x,.19+.198*l*r,z,red(i*.81,l*r,t*1.78-.706)]
 });
}
function roundleaf(g){
 // An almost circular nasturtium blade, shallow crease and visible stalk.
 tube(g,.096,.099,.285,.371,.041,0x597e37,.104,.034);
 g.patch(36,18,(u,t)=>{
  const a=T*u,s=sin(a),c=cos(a),p=PI*(t-.5),r=cos(p),h=sin(p);
  const fold=sin(a-.812),d=.371+.008*sin(6*a+.7);
  const x=-.027+c*r*d,z=-.042+s*r*d;
  const vein=max(0,1-abs(fold)*5.4)*r*(h>0?1:0);
  return [x,.163+.126*h+.083*abs(fold)*r,z,mix(leaf(c*r,h-.36*abs(fold),s*r),0xe5e790,.52*vein)]
 });
 g.patch(9,17,(u,t)=>{
   const r=-.796+1.762*t,q=T*u,d=.007+.018*t;
   return [-.027+.254*r-.724*d*cos(q),.164+.126*sqrt(1-r*r)+d*sin(q),-.042+.268*r+.689*d*cos(q),0xd2df85]
 })
}
function boot(g){
 // One yellow boot, with a deep opening and rolled lip.
 sweep(g,20,14,t=>[-.1,.192,-.39+.672*t,.177+.031*t,.155+.028*t],gold);
 orb(g,-.1,.192,-.388,.18,.155,.055,gold);
 orb(g,-.1,.20,-.403,.132,.107,.061,0xb2581d);
 orb(g,-.1,.198,-.326,.208,.195,.071,gold);
 tube(g,-.284,.339,.317,.339,.067,0x9a542e,.137);
 orb(g,.046,.192,.197,.343,.173,.183,gold,22,12);
 orb(g,-.159,.185,.204,.145,.161,.173,gold)
}
function can(g){
 // A U-shaped handle and a flared brass rose frame a straight-sided
 // enamel cylinder. The silhouette has to work on a 22 pixel goal.
 hoop(g,-.293,.153,-.037,.15,.046,lake,30,9);
 tube(g,.068,.164,.383,-.158,.093,0x377bc2,.15,.042);
 tube(g,.332,-.108,.39,-.168,.043,0x2a77b8,.15,.107);
 // The rose has a real face so it stays capped when the camera orbits.
 oval(g,.389,.15,-.169,.122,.105,.047,.791,gold);
 const courses=[[-.23,0,0],[-.23,.191,.157],[-.203,.217,.18],[-.171,.205,.171],
    [.143,.216,.183],[.162,.225,.185],[.196,.224,.181],[.214,.198,.163],[.214,0,0]];
 g.patch(24,courses.length-1,(u,t,i,j)=>{
  const [z,w,d]=courses[j],a=T*u,c=cos(a),s=sin(a),cap=j===1||j===2||j===5||j===6;
  const hue=lake(c,s,j<2?-.56:(j>6?.49:0));
  return [-.081+c*w,.194+s*d,z,cap?mix(hue,0xbbe5ed,.28):hue]
 });
 hoop(g,-.084,.157,-.208,.143,.04,lake,24,8);
 orb(g,-.107,.373,-.016,.065,.018,.064,0xe8f5e8,16,7)
}
function buttoncap(g){
 orb(g,0,.136,.164,.187,.122,.242,enamel(0x98765f,0xf7d693,0xfff1bd));
 orb(g,0,.179,-.029,.385,.127,.173,0xd2a67d);
 sweep(g,34,18,t=>{
   const b=sin(t*PI*.585)**.56,h=.21*sin(PI*t)**.55;
   return [0,.209,-.378+.452*t,.409*b,h]
 },white);
 orb(g,-.056,.237,.188,.028,.023,.03,0x503a42,8,5);
 orb(g,.057,.237,.188,.028,.023,.03,0x503a42,8,5)
}
function butterfly(g){
 for(const s of [-1,1]){
   oval(g,.207*s,.155,-.082,.134,.123,.274,s*.77,lilac);
   oval(g,.162*s,.156,.153,.12,.112,.164,-s*.59,lilac);
   orb(g,.262*s,.253,-.15,.052,.038,.068,white,12,6);
   tube(g,0,-.08,s*.093,-.243,.019,0x68456f,.224,.016)
 }
 orb(g,0,.241,.024,.057,.062,.185,0x72426d);
 orb(g,0,.235,-.134,.068,.061,.068,0xfbe497,10,6)
}
const flowers=[tulip,roundleaf,boot,can,buttoncap,butterfly];
W.registerTokens('glasshouse',['郁金香','圆叶','黄雨靴','蓝水壶','白蘑菇','紫粉蝶'],(g,k)=>flowers[k](g));
// On the lake the red ring, gold anchor and little wheel each have
// a different amount of open space. Count the shapes even in silhouette.
function ring(g){
 hoop(g,0,.147,0,.274,.127,(x,y,z,a)=>{
   const h=smooth((abs(sin(2*a))-.879)*23);
   return mix(red(x,y,z),white(x,y,z),h)
 },60,12)
}
function flag(g){
 tube(g,-.214,-.292,-.214,.312,.032,0x513d2a,.135);
 orb(g,-.214,.135,-.309,.05,.043,.05,gold,10,6);
 g.patch(21,14,(t,v)=>{
   const p=T*v,x=-.214+.582*t,y=.152+.071*sin(PI*t)+.06*sin(p)*(1-.68*t);
   const h=(.252-.153*t)*cos(p),z=-.104+h-.055*sin(PI*t*2);
   return [x,y,z,leaf(2*t-1,sin(p),cos(p))]
 });
 orb(g,.361,.15,-.096,.033,.03,.106,leaf)
}
function anchor(g){
 hoop(g,0,.152,-.276,.091,.041,gold,22,7);
 tube(g,0,-.198,0,.326,.049,0xefaa36,.175,.074);
 tube(g,-.186,-.081,.186,-.081,.043,0xf2ac39,.185);
 for(const s of [-1,1]){
  orb(g,s*.176,.19,-.08,.049,.051,.052,gold,12,6);
  g.patch(11,15,(u,t)=>{
   const p=T*u,h=PI*.475*t,r=.064-.012*t;
   return [s*sin(h)*(.293+r*cos(p)),.163+r*sin(p),.06+cos(h)*(.259+r*cos(p)),gold(s*cos(p)*sin(h),sin(p),cos(p)*cos(h))]
  });
  sweep(g,14,10,t=>[s*(.308-.02*t),.17,-.009+.161*t,.109*t,.079*t],gold);
 }
}
function helm(g){
 hoop(g,0,.18,0,.227,.061,lake,32,9);
 for(let i=0;i<6;i++){
   const a=T*i/6,c=cos(a),s=sin(a);
   tube(g,0,0,.331*c,.331*s,.034,0x3369bd,.168,.042);
   orb(g,.345*c,.173,.345*s,.048,.051,.048,lake,9,5)
 }
 orb(g,0,.194,0,.103,.082,.103,lake,14,8);
 orb(g,0,.266,0,.05,.026,.05,0xffdb81,12,5)
}
function mainsail(g){
 tube(g,-.083,-.33,-.083,.217,.022,0x9f6141,.107);
 for(const s of [-1,1])sweep(g,20,15,t=>{
   const w=(s<0?.106:.208)*t**1.06;
   return [-.088+s*(w+.031),.178+(s>0?.074:.05)*sin(PI*t),s<0?-.177+.334*t:-.368+.525*t,w,.015+.082*sin(PI*t)**.74]
 },white);
 sweep(g,24,9,t=>[0,.153,.193+.176*t,.396*(1-t*.26)*cos(PI*t*.52)**2,.107*sin(PI*t)**.6],enamel(0x7a4433,0xc57445,0xf6bf77));
}
function shell(g){
 // Fan scallop with just three broad ridges.
 g.patch(40,18,(u,v)=>{
  const a=T*u,z=-cos(a),x=sin(a),p=PI*(v-.5),r=cos(p),h=sin(p);
  const rib=.5+.5*cos(4.85*x*r);
  const d=.336*r*(1+.08*cos(7*a));
  return [x*d*(1-.412*z),.145+.123*h+.061*rib*r,.004+z*d,lilac(x*r,h+.062*rib,z*r)]
 });
 for(let s=-1;s<=1;s++)oval(g,s*.115,.259,-.067,.035,.03,.184,s*.54,enamel(0x9453ae,0xc193d2,0xf9d0f7));
 orb(g,0,.178,.312,.14,.082,.078,lilac)
}
const sails=[ring,flag,anchor,helm,mainsail,shell];
W.registerTokens('whitesail',['红白浮圈','绿旗','金锚','蓝舵','小白帆','紫扇贝'],(g,k)=>sails[k](g));
// Reedbank — objects collected along this stretch of the river. Small
// changes of height carry the folds. No outlines baked into the models.
const reedRose=enamel(0x852b25,0xcf4332,0xfe7c4e),celadon=enamel(0x215348,0x499860,0xa0ce68),
 pollen=enamel(0xab5617,0xe5971c,0xffde60),indigo=enamel(0x194576,0x326eac,0x69cbe0),
 down=enamel(0x8d8d7f,0xf4ecda,0xfffef7),mallow=enamel(0x693f87,0x9269b5,0xe3a4ce);
// The round float balances on its short weighted stem.
function floatTip(g){
 tube(g,0,-.328,0,.349,.037,0x6c4536,.191,.029);
 orb(g,0,.185,-.307,.061,.062,.096,reedRose,12,8);
 orb(g,0,.19,.315,.051,.051,.052,reedRose,10,7);
 for(const [lo,hi,c] of [[-1,-.118,reedRose],[-.118,.238,down],[.238,1,reedRose]]){
  g.patch(26,9,(u,v)=>{
   const t=lo+(hi-lo)*v,p=T*u,s=sqrt(1-t*t),d=.265*s*(1-.123*t);
   return [d*cos(p),.209+.804*d*sin(p),.246*t-.014,c(s*cos(p),s*sin(p),t)]
  })
 }
}
// A single leaf forms the hull, a folded tip catches the wind.
function reedBoat(g){
 const tip=t=>[.398*cos(t*T),.143+.064*abs(cos(t*T))**4,.137+.091*sin(t*T)-.101*cos(t*T)**2];
 g.patch(28,9,(u,v)=>{
  const [x,y,z]=tip(u),p=v*PI*.5;
  return [x*sin(p),.017+sin(p)**2*y,.134+(z-.134)*sin(p),celadon(cos(u*T),.34-.43*cos(p),.64*sin(u*T))]
 });
 g.patch(28,4,(u,t)=>{
   const [x,y,z]=tip(u),q=t*.97;
   return [x*(1-q),.017+(1-q)*y+q*.053,.134+(z-.134)*(1-q),celadon(-cos(u*T),.26+.597*q,-sin(u*T))]
 });
 for(let j=0;j<22;j++){
   const edge=v=>{const [x,y,z]=tip(v);return [x,y+.022,z]};
   g.tube(edge(j/22),edge((j+1)/22),.017,.017,0x9cd866,6)
 }
 const sail=enamel(0x2c794a,0x7bbb49,0xdcec7c);
 const sheet=(t,u,h)=>{
   const end=u<=.5?-.277+.61*u:.028+.462*(u-.5);
   const wing=t**.813,pleat=1-2*abs(u-.5);
   return [-.002-.064*(1.-t)+wing*end,.151+.083*pleat*wing+.109*(1.-wing)+h*.023*wing*sin(PI*u),
    -.369+.414*t-.021*wing*cos(PI*u)]
 };
 for(const d of [-1,1])for(const a of [0,.5]){
   g.patch(6,6,(u,t)=>[...sheet(t,u*.5+a,d),sail(a===0?-.77:.561,.735*d,.73*(t-.5))])
 }
 tube(g,-.068,-.354,.008,.086,.016,0xb9df6b,.24,.011)
}
// A pair of gold reed heads sprouting out of a single folded sheath.
function rushGold(g){
 const stalk=([x,z],[a,b],w)=>{
   const l=hypot(a-x,b-z),ux=(a-x)/l,uz=(b-z)/l;
   const T=(i)=>[x+(a-x)*i,.182,z+(b-z)*i];
   g.tube([.026,.144,.369],T(0),.033,.021,0x875126,9);
   g.tube(T(.84),T(1.474),.019,.013,0xa65c26,8);
   g.patch(16,12,(u,v)=>{
    const t=2*PI*u,cap=(v-.5)*PI,sw=w*cos(cap);
    const r=.933*w*sin(cap)+l*smooth((v-.292)*2.41);
    return [x+r*ux-sw*uz*cos(t),.182+sw*sin(t),z+r*uz+sw*ux*cos(t),
      pollen(-uz*cos(t),sin(t),sin(cap)*.86)]
   })
 };
 stalk([-.079,.009],[-.145,-.231],.111);
 stalk([.105,.097],[.207,-.113],.109);
 oval(g,-.113,.173,.241,.069,.057,.198,-1.013,enamel(0x8c571b,0xe5981b,0xffdb59))
}
function shellSpiral(g){
 const butter=enamel(0x275578,0x5198ad,0x88d0c8);
 oval(g,.019,.073,.207,.381,.075,.084,0,butter);
 orb(g,-.267,.119,.103,.111,.126,.106,butter,13,9);
 for(const x of [-.319,-.227]){
   const d=x<-.25?-.059:.012;
   tube(g,x,.097,x+d,-.061,.025,0x32678d,.155,.019);
   orb(g,x+d,.153,-.076,.044,.042,.044,butter,10,7)
 }
 const x=.075,z=-.049;
 orb(g,x,.213,z,.286,.202,.279,indigo,22,15);
 const point=t=>{
   const a=T*(t*1.246-.365),r=.026+.196*t;
   return [x+r*cos(a),.211+.201*sqrt(1-(r/.284)**2),z+r*sin(a)]
 };
 let last=point(0);
 for(let i=1;i<=27;i++){
   const p=point(i/27);g.tube(last,p,.019,.023,0x95dadf,7);last=p
 }
 orb(g,...point(0),.029,.022,.029,down,9,5);
}
// A fallen plume. Its centre line is a ridge in the surface.
function plume(g){
 const pearl=enamel(0x899798,0xe6e3d2,0xfffff2);
 const spine=t=>[-.163+.364*t-.129*sin(PI*t),.188+.099*sin(PI*t),-.312+.641*t];
 const q=(t,u,h)=>{
  const a=u>0?.331:.673;
  const cut=.502*max(0,1.-abs(t-a)*17.41);
  const k=sin(PI*t)**.728,w=(u>0?.183:.222)*u*k*(1-cut);
  const [x,y,z]=spine(t);
  return [x+.843*w,y-.104*abs(u)*k+h*.041*k*(1-u*u),z-.521*w]
 };
 for(const s of [-1,1])for(const h of [-1,1])
  g.patch(30,5,(t,r)=>[...q(t,r*s,h),(s<0?down:pearl)(r*s,.57*h-.247*r,2*t-1)]);
 const shaft=t=>{const p=spine(t);return [p[0],p[1]+.009+.044*sin(PI*t),p[2]]};
 for(let i=0;i<11;i++){
   const a=.093+i*.081;
   g.tube(shaft(a),shaft(a+.081),.009+.017*a,.012+.017*a,0xb69f6c,7)
 }
 g.tube(shaft(.981),[.274,.183,.418],.022,.013,0xad8247,8)
}
function waterStar(g){
 for(let j=-2;j<=2;j++){
   const a=.682*j,h=abs(j),x=.146*sin(a),z=-.059+.147*(1-cos(a));
   oval(g,x,.132+.021*h,z,.107,.112,.234-.015*h,a,mallow)
 }
 for(const s of [-1,1])oval(g,.122*s,.229,.166,.097,.094,.196,s*1.105,
  enamel(0x663d85,0xa878bf,0xe2acde));
 orb(g,0,.269,.063,.102,.079,.104,pollen,12,8)
}
const reedGifts=[floatTip,reedBoat,rushGold,shellSpiral,plume,waterStar];
W.registerTokens('reedbank',['红浮漂','折叶船','金蒲棒','蓝田螺','白鹭翎','紫睡莲'],(g,k)=>reedGifts[k](g));
})(window.WindSpace);
