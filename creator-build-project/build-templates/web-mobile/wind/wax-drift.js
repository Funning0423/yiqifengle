/* A lid moves at its hinge. A long piece of cotton goes over a bank
 * of rollers. There is one token, one column and one travel clock.
 * A fixed parcel splits that clock just as it splits physical gravity. */
(function(W){
'use strict';
const {sin,cos,PI,min,max,abs,sqrt}=Math,T=2*PI;
const {Shape,mix,tint,clip}=W,{ease,mount,slab}=W.breakfast,source=W.pantrySources;
const wood=0xa55523,cut=0xe9b865,dark=0x6e3b27,linen=0xeeeacc,blue=0x2e6580;
const comb=Object.freeze({span:1.049,release:.063,reach:.744});
const cotton=Object.freeze({span:1.66,release:.074,reach:.709});
const well=-4.638,anchor=well-.399,rim=.137;
const pivot=-4.57,axle=.307,R=.306,deg=180/PI;
function lane(b,column){
 if(!b?.top||!b.live)return null;
 for(const k of b.entries.values())if(!k.under&&k.col===column&&k.j===0)return k;
 return null
}
// The cap cannot lower on a second delivery in the same clear.
function lever(b,column){
 const k=lane(b,column);
 if(!k)return 0;
 const t=b.progress;
 if(t<0)return .94*ease(-.96,-.11,t);
 const seal=.339+.39*((k.n-1)/(k.n+.53));
 return (.94+.06*ease(0,.14,t))*(1-ease(seal,.962,t))
}
function arc(b,k,u){
 const syrup=k.type===5;
 const q=ease(0,1,u),w=syrup?q*(.35+.65*ease(.149,.58,u)):.26*u+.74*q;
 const t=sin(PI*w),from=rim+.042;
 return [k.x+.061*sin(T*w)*(k.col%2?1:-1),
  from+(k.y+comb.release-from)*w+t*(syrup?.132:.232),
  well+(k.edge-well)*w, (syrup?-13:9.7)*t, (k.col-3)*3.4*t, .92*sin(T*q)]
}
function cup(o){
 const chest=o.part('蜂园 · 巢门上薄薄的一层蜡');
 slab(chest,0,-.343,well,7.339,.413,1.126,.135,wood,cut,dark,.046,5);
 const lid=cap(.445,.033,.805);
 for(let j=0;j<7;j++){
  const x=j-3;
  chest.turned(x,.068,well,[[.467,0,dark],[.48,.051,cut],[.403,.077,0xfad472],[.373,.062,wood],[.343,.022,0xaa5415],[.008,.015,0x612912]],6);
  const hinge=o.part('蜂园 · 第 '+j+' 枚蜡盖',false,(n,t,v)=>{
   n.setPosition(x,rim+.043,anchor);
   n.setRotationFromEuler(-114.81*lever(v?.supply,j),0,0)
  });
  mount(hinge,lid,0,0,well-anchor,1);
  chest.tube([x-.19,rim+.043,anchor],[x+.19,rim+.043,anchor],.041,.041,dark,10);
  for(const d of [-1,1])chest.box(x+d*.121,.126,anchor,.067,.121,.067,wood);
  for(let d of [-1,1])chest.tube([x+.093*d,rim+.043,anchor],[x+.142*d,rim+.043,anchor],.053,.053,0xffd477,9)
 }
}
function cap(r,h,gold){
 const g=new Shape();
 g.turned(0,0,0,[[.007,-h,wood],[r*.891,-h,wood],[r,-.003,0xe69b29],[r*.952,h*.928,0xffe58a],
 [r*.817,h*1.35,0xffdc69],[r*.7,h*1.39,0xefa539],[r*.006,h*1.81,0xffd968]],6);
 g.patch(8,4,(u,v)=>{
  const a=(u-.5)*.147,b=.108*sin(PI*v)**.642;
  return [-r*.48+a*.718+.097*v,h*1.588,-.178+b*(1-2*u)+.132*v,mix(0xfff2a1,0xffdc7b,gold*v)]
 });
 return g
}
function silk(){
 const g=new Shape();
 g.patch(12,13,(u,v)=>{
  const a=T*u,r=.041+.111*abs(2*v-1)**2.82;
  return [r*cos(a),r*sin(a),v,mix(0xc96415,0xffdb54,.46+.27*sin(a)-.192*cos(a))]
 });
 return g
}
source.beegarden=(_v,socket)=>{
 const thread=silk(),nodes=Array.from({length:7},(_,j)=>socket('一缕蜜 '+j,thread));
 return {route:comb,flight:arc,timing:i=>i===0?639:i===1?499:429,
  animate(){for(const n of nodes)n.active=false},
  grip(k,d,p,size){
   if(k.type!==5||k.under||d<.062||d>=.974)return;
   // A thread stretches from the well into the same falling mesh. It
   // pinches through before the next object reaches the mouth.
   const n=nodes[k.col],end=1-ease(.723,.974,d),shrink=ease(.062,.21,d);
   const feed=[k.x,rim+.019,well-.065];
   const near=[p[0],p[1]+.167*size,p[2]-.062*size];
   W.actorBook.tie(n,[feed,near],end,shrink*sqrt(end)*(.953-.519*d))
  }}
}

// Painted poplin is pulled from beneath the same wooden roller that
// carries the new piece. Each spindle must finish on an integral rib.
function bobbin(b,k,u){
 const angle=-.976+1.719*min(1,u/.62);
 const a=ease(.573,1,u),over=sin(angle),lift=cos(angle);
 const y=axle+(R+.029)*lift,z=pivot+(R+.029)*over;
 return [k.x,y+(k.y+cotton.release-y)*a+.058*sin(PI*a),
  z+(k.edge-z)*a,deg*angle*(1-a),3.278*sin(2*PI*u),0]
}
function roll(b,j){
 const k=lane(b,j);
 if(!k)return [0,0];
 const delay=.011*min(3,j)+.015*abs(j-3);
 const u=ease(delay,.834,b.progress);
 const lift=.133*ease(-.789,-.02,b.progress)*(1-ease(0,.248,b.progress));
 const turn=(k.n+1)*120*u+lift*61;
 // Weight of a piece dimples just the last hand-span, away from the
 // settled objects. Evaluate the nearest occupant along the spindle.
 const d=(cotton.span+k.n-1+cotton.reach)*u;
 const a=clip((d-min(k.n-1,max(0,Math.round(d-1.37))))/cotton.span);
 return [turn,sin(PI*ease(.441,1,a))]
}
function reels(o){
 const frame=o.part('染花溪 · 一根贯穿布辊的圆轴');
 const p=(x,y=0,z=0)=>[x,axle+y,pivot+z];
 frame.tube(p(-3.989),p(3.989),.127,.127,wood,16);
 for(const d of [-1,1]){
  frame.tube(p(d*3.39),p(d*3.622),.279,.249,cut,18);
  slab(frame,3.719*d,-.282,pivot,.206,.925,.687,.056,dark,cut,wood,.037,5);
  frame.tube(p(d*3.846),p(d*4.021),.164,.152,0xf2bd65,12)
 }
 const g=new Shape();
 // A continuous lathe from axle to axle. Two independent tubes of
 // different resolution used to cut through the cloth as they turned.
 const edge=[[.482,.113,wood],[.482,R-.021,wood],[.477,R-.008,cut],
  [.466,R,linen],[.452,R,linen],[.437,R,blue]];
 const rings=[...edge.map(([x,r,c])=>[-x,r,c]),[0,R,blue],...edge.slice().reverse()];
 g.patch(36,rings.length-1,(u,v,i,j)=>{
  const [x,r,c]=rings[j],a=T*u;
  const turn=.5+.5*cos(3*a+.409*(x+.5));
  return [x,r*cos(a),r*sin(a),c===blue?mix(c,0x8fcdbd,.21+.42*turn):tint(c,.922+.078*turn)]
 });
 for(let j=0;j<7;j++){
  const x=j-3;
  const spool=o.part('染花溪 · 布辊 '+j,false,(n,t,v)=>{
   n.setPosition(...p(x));n.setRotationFromEuler(roll(v?.supply,j)[0],0,0)
  });
  mount(spool,g,0,0,0,1);
  const cloth=o.part('染花溪 · 布舌 '+j,false,(n,t,v)=>{
   const [,weight]=roll(v?.supply,j);
   n.setPosition(x,0,pivot);n.setScale(1,1-.215*weight,1)
  });
  cloth.patch(9,12,(u,v)=>{
   const dx=u-.5,y=.448*(1-v)**1.65+.011+.049*cos(T*u)*sin(PI*v);
   return [dx*.936,y,.201+.731*v,
    tint(mix(blue,0x6eb1bf,v),.937+.115*cos(T*u)+.069*sin(PI*v))]
  })
 }
}
source.dyebrook=()=>({route:cotton,flight:bobbin,timing:i=>i===0?622:i===1?497:423,animate(){}});
W.waxDrift=Object.freeze({comb,cotton,well,anchor,rim,axle,pivot,R,lever,arc,roll,bobbin,cup,reels});
})(window.WindSpace);
