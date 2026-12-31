/* Six pocket shapes from the hollow alder. +Z is towards the player.
 * The mesh, silhouette and palette are used for play, counters and mail. */
(function(W){
'use strict';
const {PI,sin,cos,sqrt,hypot,min,max,abs,pow}=Math,T=PI*2;
const {smooth,mix,tint}=W;
const light=(low,body,honey)=>(a,b,c)=>{
 const f=(-.54*a+.76*b-.36*c)/(hypot(a,b,c)||1);
 return mix(mix(low,body,smooth(.61+f*.893)),honey,.88*smooth((f-.385)*1.68))
};
const vermilion=light(0x873332,0xd04b39,0xff9770),
 spring=light(0x23583b,0x88bb3a,0xdded76),
 wheat=light(0xa65a2c,0xe2a23a,0xffdf7b),
 seed=light(0x563531,0x84533b,0xc08857),
 rain=light(0x245376,0x428fbd,0x9ee3ec),
 ivory=light(0xb89980,0xffedca,0xfff9e6),
 soft=light(0x524577,0x9576bd,0xd1b5e0),
 dusk=light(0x493956,0x765586,0xb89bc9);
const chalk=0xfff5d8;
function egg(g,x,y,z,w,h,d,p,n=15,m=9){g.ball(x,y,z,w,h,d,p,n,m)}
function sweep(g,n,m,fn,ink){
 g.patch(n,m,(a,t)=>{
   const [x,y,z,w,h]=fn(t),u=T*a,i=cos(u),j=sin(u);
   return [x+w*i,y+h*j,z,ink(i,j,2*t-1)]
 })
}
// A single stem and three sun spots. A slightly flattened lip reads
// clearly even when viewed from directly above.
function umbrella(g){
 egg(g,0,.128,.213,.127,.135,.217,ivory);
 const z0=-.06;
 g.patch(26,16,(u,v)=>{
  const b=T*u,a=PI*v,zu=cos(a),f=pow(max(0,sin(a)),1.06)*(1+.28*zu),x=cos(b),y=sin(b);
  const z=z0+.234*zu;
  return [.376*x*f,.226+.217*y*f-.074*zu,z,vermilion(x*f,y*f,zu-.1)]
 });
 for(const [x,z,r] of [[-.183,-.074,.064],[.112,-.132,.05],[.044,.063,.038]]){
  const f=(z-z0)/.234,y=.226-.074*f+.217*sqrt(max(0,pow(1-f*f,1.06)*(1+.28*f)**2-(x/.376)**2));
  egg(g,x,y-.005,z,r,.024,r*.88,ivory,10,5)
 }
}
// A folded leaf. One wide, raised midrib, one curved contour, no teeth.
function curl(g){
 const path=(t,x=0,h=0)=>{
  let r=.341*pow(max(0,sin(PI*t)),.741)*(.77+.363*t);
  const a=.631,b=.776,z=-.437+.793*t;
  return [a*z+b*r*x,.092+.112*sin(PI*t)+.094*x*x*r/.341+.082*(1-t)**6+h,b*z-a*r*x]
 };
 g.patch(18,23,(u,t)=>{
   const a=T*u,f=sin(a)*sin(PI*t);
   return [...path(t,cos(a),.094*f),spring(.698*cos(a),.259*sin(a),-.279+.802*t-.388*cos(a))]
 });
 const core=t=>path(t,0,.094*sin(PI*t)+.002);
 for(let i=0;i<10;i++)g.tube(core(.14+i*.086),core(.226+i*.086),.007+i*.0021,.009+i*.0021,0xdfe987,7);
 g.tube(core(1),[.318,.055,.387],.031,.021,0x68923f,9);
 // A rolled tip on the short stem.
 egg(g,.306,.078,.332,.112,.073,.098,spring,12,8);
 egg(g,.327,.143,.344,.046,.014,.047,0x5c8b3e,8,4)
}
function acorn(g){
 sweep(g,20,18,t=>{
   const r=pow(max(0,sin(PI*t)),.68)*(1.277-.58*t);
   return [0,.219-.032*t,-.232+.654*t,.31*r,.219*r]
 },wheat);
 egg(g,0,.247,-.168,.347,.234,.156,seed,24,13);
 g.tube([0,.222,-.247],[.043,.229,-.39],.052,.041,0x714b34,9);
 egg(g,.043,.229,-.39,.041,.047,.039,seed,9,5);
 g.patch(26,7,(u,t)=>{
  const a=T*u,b=T*t,x=cos(a),y=sin(a);
  return [(.308+.034*cos(b))*x,.232+(.193+.026*cos(b))*y,-.097+.031*sin(b),seed(x,y,.34+.48*sin(b))]
 });
 egg(g,-.138,.396,.067,.033,.014,.069,0xffdd8a,11,5)
}
function droplet(g){
 sweep(g,27,24,t=>{
  const f=pow(max(0,sin(PI*t)),.59)*(.221+1.389*t);
  return [0,.258-.091*(1-t)**2,-.406+.78*t,.277*f,.192*f]
 },(x,y,z)=>{
  const c=rain(x,y,z);
  return mix(c,0xaee8e6,.77*smooth((z-.72)*4.22))
 });
 egg(g,-.127,.421,.017,.064,.032,.094,0xf1ffff,15,8);
 egg(g,-.193,.399,.156,.026,.023,.034,0x9ee8ff,10,5)
}
function owlet(g){
 // Snow-white face, shaded flight feathers. Against the pale counter
 // the silhouette still reads without a keyline around the owl.
 const feather=light(0x8c685d,0xe1b98e,0xffebca);
 egg(g,0,.192,.083,.333,.214,.299,light(0x966e60,0xf3d9b1,0xfff7e1),22,13);
 for(const d of [-1,1]){
  egg(g,.284*d,.161,.086,.106,.125,.204,feather,13,7);
  g.tube([.201*d,.185,-.189],[.277*d,.232,-.367],.095,.017,0xc0895f,12)
 }
 egg(g,0,.261,-.094,.327,.202,.246,ivory,24,12);
 for(const d of [-1,1]){
  const x=d*.126;
  egg(g,x,.396,-.102,.142,.077,.138,light(0xbca399,0xfff6db,0xfffdea),13,8);
  egg(g,x,.457,-.094,.067,.042,.078,0x433c4a,12,7);
  egg(g,x-.016,.494,-.107,.019,.012,.019,chalk,7,5)
 }
 egg(g,0,.461,.002,.045,.031,.053,0xcc7b31,9,6)
}
function moth(g){
 // Paired long primaries, two shorter hind wings and a pale thorax.
 // The negative space stays open at 30 px. No painted veins.
 for(const sign of [-1,1]){
  for(const rear of [true,false]){
   const z=rear?.017:-.061;
   g.patch(19,12,(u,t)=>{
    const a=T*u,i=cos(a),j=sin(a),k=pow(max(0,sin(PI*t)),.642);
    const w=k*(rear?.122:.158),x=.017+t*(rear?.214:.329)+w*i*(rear?.57:.416);
    const y=.181+.147*t+.018*(rear?-.98:1)+.094*k*j;
    const v=z+t*(rear?.271:-.186)+(rear?-.806:.909)*w*i;
    return [sign*x,y,v,(rear?dusk:soft)(sign*(.55*t+.33*i),.911*j-.304*t+(rear?-.082:.12),.527*i)]
   })
  }
  g.tube([0,.253,-.139],[.085*sign,.297,-.312],.017,.012,0x533960,7);
  egg(g,.085*sign,.297,-.312,.024,.021,.028,0xffd883,9,5)
 }
 egg(g,0,.249,.025,.052,.058,.215,ivory,13,9);
 egg(g,0,.271,-.177,.063,.056,.071,seed,11,6)
}
const figures=[umbrella,curl,acorn,droplet,owlet,moth];
W.registerTokens('glowwood',['萤伞菇','卷叶','小橡果','露滴','白鸮','月蛾'],(g,k)=>figures[k](g));
})(window.WindSpace);
