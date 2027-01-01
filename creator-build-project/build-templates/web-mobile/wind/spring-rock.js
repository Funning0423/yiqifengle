/* White springs. A rim is a closed bed of limestone with its own lip,
 * wet line, shelf and undercut. Its plan is reused by the small wave
 * solver and by the water mesh. No rectangular overlay under a coin. */
(function(W){
'use strict';
const {PI,sin,cos,abs,sqrt,atan2,hypot,min,max,exp,floor}=Math,T=2*PI;
const {clip,mix,tint,random}=W,{ease,value}=W.breakfast;
const main={x:0,z:.372,w:5.166,d:4.737,y:0,h:3.351,p:4.836,k:.51};
const bowls=[
 // A notched fall behind the playing pool. The central series climbs
 // to the little head spring, with a second path down the right bank.
 [ .151, -7.236,5.086,2.637,.459,1.618,3.92, .667],
 [-1.84,-10.968,4.164,2.131,1.072,2.378,3.3,1.99],
 [-.421,-14.29,4.368,2.746,1.754,3.25,2.65,3.6],
 [2.151,-17.441,3.4,2.126,2.686,4.724,2.54,4.736],
 [2.733,-19.972,2.734,1.771,3.63,5.482,2.26,3.27],
 [5.681,-13.31,2.696,2.362,1.587,2.958,2.05,5.024],
 [3.956,-10.885,2.031,2.457,1.024,2.253,2.53,4.216],
 [-7.408,-9.811,3.723,2.617,.681,2.224,2.37,3],
 [-7.324,-4.717,3.669,3.306,-.421,2.717,2.374,2.011],
 [7.667,-6.294,3.134,4.117,-.397,2.957,2.729,1.297],
 [7.278, .826,3.743,3.784,-.744,2.109,2.468,1.451],
 [-7.21,1.996,4.265,4.614,-.947,2.305,2.862,2.318],
 [-2.128,6.721,4.919,3.564,-1.207,2.039,2.746,4.267],
 [5.456,6.387,4.127,4.117,-1.552,2.938,2.346,4.665],
 [-1.862,10.43,5.933,3.397,-2.658,3.331,2.438,2.814]
].map(([x,z,w,d,y,h,p,k])=>({x,z,w,d,y,h,p,k}));
function span(r,a){
 const x=cos(a),z=sin(a),t=r.k;
 const rough=r===main?.617:1;
 const grain=.057*sin(5*a+t)+.031*sin(9*a-2*t)+.011*sin(16*a+5*t)+.004*sin(31*a+t);
 const h=(1+rough*grain)/((abs(x)**r.p+abs(z)**r.p)**(1/r.p));
 if(r!==bowls[0]||z<=.16)return h;
 // On the high side, centuries of overflow have eaten a scallop out
 // of the lip. Use the same radial profile for the rock, water and tap.
 const toe=r.x+r.w*x*h,end=r.z+r.d*z*h;
 const cut=.83*ease(.346,.693,z)*(1-ease(3.87,4.99,abs(toe)));
 const ledge=-4.902+.032*sin(3.682*toe)-.058*spill(toe)+.017*sin(19*toe);
 return h+cut*min(0,ledge-end)/(z*r.d)
}
function contour(r,a){
 const h=span(r,a),x=r.w*h*cos(a),z=r.d*h*sin(a);
 const n=hypot(x,z);
 return {x:r.x+x,z:r.z+z,n,dx:x/n,dz:z/n}
}
function inset(r,x,z){
 const dx=x-r.x,dz=z-r.z,h=hypot(dx,dz);
 if(h<.0001)return min(r.w,r.d);
 return contour(r,atan2(dz/r.d,dx/r.w)).n-h
}
// Seven low water exits, cut into one mineral terrace. No outlets
// rotate or lower out from under an adjacent column.
function spill(x){return (.203+.797*(1-ease(.152,.412,abs(x-Math.round(x)))))*(1-ease(3.371,3.71,abs(x)))}
function flume(x,z){return (1-ease(3.33,3.782,abs(x)))*ease(-5.972,-5.481,z)*(1-ease(-4.058,-3.679,z))}
function bed(x,z,r=main,shore=inset(r,x,z)){
 const u=(x-r.x)/r.w,v=(z-r.z)/r.d;
 const loam=.126+.11*value(1.227*x,.928*z)+.047*value(3.254*x,3.06*z);
 const shelf=r===main?.064*exp(-1.3*(x+2.461)**2):.029;
 const trench=.243*exp(-2.173*(x-r.x-.643*sin(.782*z+.091*x)-1.296)**2);
 const deep=(.593+.191*cos(3*u-1.38*v+r.k)+.09*sin(v*4.277)+trench)*ease(.612,3.212,shore);
 return max(0,.042+loam*.796+shelf+deep*1.038)*ease(-.175,.653,shore)
}
function skin(r,x,z,u){
 const n=bed(x,z,r,u);
 const open=r===main;
 const coast=ease(-.04,.519,u);
 const direct=clip(1.018-.056*cos(.813*x-.523*z)+.049*sin(1.431*z-.601*x));
 const occlusion=1-(.185-.083*value(x*3,z))*(1-ease(.012,.337,u));
 return [clip(n*.827),coast,min(1,occlusion*direct),open?1:0]
}
function brim(r,a){
 const v=contour(r,a),{x,z}=v;
 let c=.064+.031*sin(6*a-.338+r.k)+.021*sin(14*a+.4*r.k)+.009*cos(28*a+2*r.k)+.004*sin(49*a);
 if(r===main&&z< -3.23)c*=1-.943*spill(x);
 if(r===bowls[0]&&z>-6.13)c*=1-.997*spill(x);
 return {...v,peak:max(.002,c)}
}
const near=0x779e9e,pale=0xfff3d9,sun=0xfff8e4,blue=0x7aa7af,pearl=0xcbdad3,cliff=0xd2bca5;
function* build(o,r,i){
 const playable=r===main,close=playable||i<2;
 const n=playable?282:close?173:123,levels=playable?55:close?32:17;
 const names=playable?'泉 · 最大的一层':('泉 · 钙华阶 '+i);
 const line=Array.from({length:n+1},(_,j)=>brim(r,j/n*T));
 const wall=o.part(names+' · 凝成的池唇');
 const season=1+r.k*.27;
 const profile=[
  [-.287,-.318,near],[-.194,-.137,0x78b5b6],[-.117,-.045,0xa8d4ca],
  [-.071,-.005,0xb4dbcf],[-.03,.012,pearl],[0,.061,pale],
  [.042,.088,sun],[.102,.075,0xffebcf],[.164,.041,0xead9bc],
  [.192,-.006,0xfff3d7],[.197,-.051,0xefe7d0],[.201,-.114,0xd9e2d9],
  [.235,-.164,0xffedcc],[.26,-.199,0xfceece],[.231,-.247,0xddd9c6],
  [.261,-.308,0xb9d6d0],[.362,-.433,0xbfd5d5],[.457,-.527,0xe0dcce],
  [.51,-.572,0xf6e4c1],[.493,-.68,0xd7d6c5],[.639,-.856,0xb1c9c8],
  [.727,-.949,0xf9ebcf],[.79,-1.033,0xf4e3c3],[.731,-1.111,0xc7cec4],
  [.768,-1.168,0xb4d4cf],[.875,-1.31,0xafd3cf],[.872,-r.h,0x82a9b0]
 ];
 yield* wall.sheets(n,profile.length-1,(u,v,j,l)=>{
  const p=line[j],[d,h,dye]=profile[l],k=T*u;
  const b=ease(7,19,l);
  const stain=value(p.x*8.472,p.z*8.084);
  const stepped=.083*sin(7*k+r.k)+.074*cos(4*k-1.1*r.k)+.063*sin(19*k+2*r.k);
  const delta=.02*stain+.011*sin(53*k+season)+.005*cos(84*k);
  // Slow lobes grow in the direction of the spill. Mineral beads
  // run down the face, interrupting the long contour steps.
  const tread=ease(6,13,l);
  const face=.47+.239*sin(k*8+season)+.184*cos(13*k+.463*r.k);
  const fold=.594*sin(17*k+season)+.271*sin(33*k+r.k)+.135*sin(41*k-.718);
  // Dry shelves build outwards, the wet spill undercuts them. Vary
  // their thickness continuously along the rim so seams taper away.
  const seep=.49+.261*sin(k*5.0+r.k*3.87)+.174*sin(9*k-season)+.074*cos(24*k);
  const hollow=ease(.25,.938,seep);
  const undercut=.099*hollow*ease(6,14,l);
  const calcite=.413+.394*fold+.246*stain;
  const q=playable?1:.806;
  const ext=d*q*(.82+.344*face)+delta+(.591*stepped+.044*fold+.09*calcite)*tread
     +(.039*sin(1.33*l+r.k+1.8*seep)+.097*face)*b-undercut;
  const h0=h>0?h*p.peak/.088:h;
  const x=p.x+ext*p.dx,z=p.z+ext*p.dz;
  const y=h0*(1+tread*(.412*face+.24*seep-.317))+.077*b*sin(k*6+season)
    -.067*tread*calcite-.013*tread*sin(17*k+l*.743);
  const dim=1.011+.065*(stain-.5)+.029*cos(17*k)+.021*sin(51*k)
    +(.072*p.dx-.047*p.dz-.029+.093*fold)*ease(7,12,l);
  const d0=tint(dye,dim);
  const white=mix(0xfcebc5,0xfffce7,stain);
  const channel=ease(.487,.946,calcite)*ease(8,14,l);
  const damp=ease(6,16,l)*(.23+.53*hollow);
  const chalk=mix(0xd0dacf,d0,.562+.407*seep);
  const wet=mix(mix(chalk,white,.471*channel),0x679e9f,.557*damp);
  // Thin green veins grow on the damp portions below the white lip.
  const moss=ease(.587,.966,stain-.032+.231*fold)*hollow*ease(9,13,l);
  const tint0=mix(wet,mix(0x588565,0x93b06b,stain),moss*.692);
  return [x,r.y+y,z,tint(tint0,1-.07*ease(8,11,l)*(1-ease(12,19,l)))]
 });
 wall.noReflection=!playable&&r.y<0;
 const water=o.part(names+' · 透光水面');
 water.cove='water';water.noReflection=true;
 // At the centre the first row collapses to a fan; subsequent rings
 // are indexed exactly alike on both sides of the UV seam.
 const info=line.map(p=>[p.x-r.x,p.z-r.z,p.n]);
 yield* water.sheets(n,levels,(u,v,j)=>{
  const [dx,dz,len]=info[j],radius=v*(1+.142/len);
  const x=r.x+dx*radius,z=r.z+dz*radius;
  return [x,r.y,z,skin(r,x,z,len*(1-radius))]
 });
 if(playable){
  // The shelf continues under the clear shallows, including the
  // narrow band where the water meets the cream mineral crust.
  const stone=o.part('泉 · 沉积的浅床');stone.noReflection=true;
  yield* stone.sheets(n,17,(u,v,j)=>{
   const [a,b,c]=info[j],x=r.x+a*v,z=r.z+b*v;
   const y=bed(x,z,r,c*(1-v)),v0=value(x*6.581,z*5.018);
   return [x,r.y-y-.025,z,tint(mix(0xedd9bd,0x89bec2,ease(.04,.519,y)),.887+.159*v0)]
  })
 }
}
function* valley(o){
 yield* build(o,main,-1);
 for(let j=0;j<bowls.length;j++){yield;yield* build(o,bowls[j],j)}
}
W.springRock=Object.freeze({main,bowls,inset,span,brim,contour,bed,spill,flume,valley});
})(window.WindSpace);
