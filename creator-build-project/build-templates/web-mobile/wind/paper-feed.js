/* Real refills from a negative or a puppet bar. The live token passes
 * the lip once. No copy of the token, timer or actor owns its motion. */
(function(W){
'use strict';
const {Shape,tint}=W,{PI,sin,cos,min}=Math;
const {ease}=W.breakfast;
const providers=W.pantrySources??={};
const ink=0x274951,oak=0x8a4927,teal=0x327973,peach=0xe0a14e,milk=0xffedc3;
const blend=(a,b,t)=>a+(b-a)*t;
const flip=b=>b&&b.top&&b.live?b.pull:0;
const press=[0,.481,-4.347],batten=[0,1.743,-4.813];
function machine(o){
 const {part}=o,[,h,z]=press;
 const frame=part('相馆 · 滚轴的木架');
 for(const k of [-1,1]){
  const x=3.596*k;
  frame.turned(x,-.379,z,[[.231,0,oak],[.178,.249,peach],[.117,.782,teal],
   [.183,.899,teal],[.021,1.003,0xaedbd1]],14);
  frame.tube([x-k*.248,h,z],[x+k*.183,h,z],.056,.062,ink,10)
 }
 frame.box(0,.124,z-.098,7.086,.189,.327,oak);
 const roll=part('相馆 · 送出底片的绒辊',false,(n,t,v)=>{
  const pull=flip(v?.supply);
  n.setPosition(...press);
  n.setRotationFromEuler(127.15*pull,0,0)
 });
 roll.tube([-3.483,0,0],[3.483,0,0],.182,.182,0x416761,21);
 for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k+=2){
  const x=k*(3.384+j*.039);
  roll.tube([x-.016,0,0],[x+.016,0,0],.203,.203,j===0?milk:peach,17)
 }
 for(const d of [-.94,2.201]){
  const y=.181*sin(d),z=.181*cos(d);
  roll.tube([-3.273,y,z],[3.273,y,z],.009,.009,0x70a394,6)
 }
}
function rafters(o){
 const {part}=o;
 const [,h,z]=batten,g=part('舞台 · 灯口的提线滑轮');
 // Two posts slide in the floor behind the footlights. The axle
 // stands for a refill and sinks into the stage for the curtain call.
 // Only its translation changes. Every bobbin keeps its true radius.
 let left=null,right=null,feed=0;
 const level=()=>{
  const open=Math.max(ease(.006,.496,o.s.liftSwag||0),ease(.008,.773,feed));
  const dy=(open-1)*(h+.047);
  if(left)left.setPosition(0,dy,0);
  if(right)right.setPosition(0,h+dy,z)
 };
 o.s.setAxle=level;
 const fixed=part('舞台 · 灯口的转轴与支点',false,(n,t,v)=>{
  left=n;feed=flip(v?.supply);level()
 });
 const foot=part('舞台 · 轴心的滑套');
 for(let d of [-1,1]){
  const x=3.847*d;
  foot.turned(x,.142,z,[[.183,0,oak],[.182,.037,peach],[.12,.051,peach],[.101,.017,ink]],17)
 }
 for(let d of [-1,1]){
  const x=3.847*d;
  fixed.tube([x,.164,z],[x,h,z],.064,.059,oak,10);
  fixed.ball(x,h,z,.113,.123,.119,peach);
  fixed.tube([x,.397,z],[x-d*.389,.166,z],.036,.036,teal,8)
 }
 fixed.tube([-3.85,h,z],[3.85,h,z],.034,.034,oak,8);
 g.animate=(n,t,v)=>{
  right=n;feed=flip(v?.supply);level();
  n.setRotationFromEuler(-2+175*feed,0,0)
 };
 for(let x=-3;x<=3;x++){
  g.tube([x-.068,0,0],[x+.068,0,0],.089,.089,oak,12);
  for(const j of [-1,1]){
   const a=x+j*.073;
   g.tube([a-.018,0,0],[a+.018,0,0],.124,.124,peach,12);
   g.ball(a,.084,.076,.025,.028,.03,0xffed95,7,5)
  }
 }
}
function lamps(socket,name,draw,glass){
 const g=new Shape;draw(g);
 return Array.from({length:7},(_,j)=>socket(name+' '+j,g,glass))
}
const active=b=>!!(b&&b.live&&b.top&&b.progress<.925);
function reset(bits){
 for(const n of bits)n.active=false
}
const paths=Object.freeze({
 darkroom:{reach:.447,span:.853,release:.205},
 playhouse:{reach:.654,span:1.151,release:.082}
});
function paperArc(k,u){
 const lap=sin(PI*u),p=ease(.04,.984,u);
 return [k.x,blend(.395,k.y+paths.darkroom.release,u)+.379*lap,
  blend(press[2]+.189,k.edge,.166*p+.834*u),12*lap,-4*lap,0]
}
function threadArc(k,u){
 const v=ease(.032,.964,u),a=sin(PI*u);
 return [k.x+sin(PI*2*u)*.069,blend(1.301,k.y+.082,.288*v+.712*u),
  blend(batten[2]+.533,k.edge,u)+a*.125,a*6,0,(k.col%2?1:-1)*11*a]
}
providers.darkroom=(_v,socket)=>{
 const bands=lamps(socket,'显影条',g=>{
  g.patch(9,14,(u,v)=>{
   const edge=min(u,1-u),margin=min(v,1-v);
   const c=edge<.1||margin<.099?milk:0xb7dcd2;
   const y=.055*sin(PI*v)-.141*v*v;
   return [(.746*u-.373),y,.729*v,tint(c,.865+.135*v)]
  })
 });
 return {
  timing:i=>i===0?596:i===1?451:386,
  animate(b){
   reset(bands);if(!active(b))return;
   const r=b.pull;
   if(r<.028)return;
   for(const k of b.entries.values()){
    if(k.under||k.j!==0)continue;
    const n=bands[k.col];n.active=true;
    n.setScale(1,1,r);n.setPosition(k.x,.287,press[2])
   }
  },
  flight:(_b,k,u)=>paperArc(k,u)
 }
};
providers.playhouse=(_v,socket)=>{
 const cords=lamps(socket,'棉线与铜夹',g=>{
  g.tube([0,0,0],[0,0,1],.013,.012,0x633622,7);
  g.tube([0,0,.923],[0,0,1],.047,.037,0xde8a41,10)
 });
 return {
  timing:i=>i===0?566:i===1?456:371,
  animate(){reset(cords)},
  flight:(_b,k,u)=>threadArc(k,u),
  grip(k,d,pose,size){
   // One bobbin per column. Release this loop before the next birth
   // in the same column is shown. The holder never follows a settled tile.
   if(k.under||d<0||d>=.966)return;
   const pull=1-ease(.633,.966,d),n=cords[k.col];
   const a=[k.x,batten[1]-.075,batten[2]];
   const end=[pose[0],pose[1]+.116*size,pose[2]];
   W.actorBook.tie(n,[a,end],pull,1)
  }
 }
};
W.paperFeed=Object.freeze({machine,rafters,press,batten,paths,paperArc,threadArc});
})(window.WindSpace);
