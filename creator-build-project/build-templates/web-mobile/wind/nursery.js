/* The gardeners send one parcel of seeds first, then two empty pots.
 * Touch points, moving loads and the copies in the goal rack all use
 * the same shapes. The bottom face is at y=0 in every orientation. */
(function(W){
'use strict';
const {PI,sin,cos,sqrt,abs,max}=Math,T=PI*2;
const {Shape,mix,tint}=W,{slab}=W.breakfast;
const soil=0x754133,ceramic=0xbd5939,rim=0xffd59e,ivory=0xffefcf;
const seal=0x226561,night=0x224653,duck=0xe8ab39,moss=0x599343;
function sprout(g,h,r){
 const base=[-.021*r,h,.018*r],high=[.012*r,h+.147*r,-.014*r];
 g.tube(base,high,.021*r,.017*r,moss,7);
 for(const d of [-1,1]){
  g.patch(13,6,(u,v)=>{
   const a=(v-.5)*2,w=sqrt(max(0,u-u*u))*a;
   return [r*(.012+d*u*(d===1?.291:.228)+w*.072),h+r*(.137+.013*d+.084*u+.059*sin(u*PI)-.04*abs(w)),
    r*(-.014+w*.258-d*.125*u),mix(0x246649,d<0?0x7caa47:0xaac765,.171+.774*u-.183*abs(w))]
  })
 }
}
function load(seed=false){
 const g=new Shape;
 if(seed){
  // A gathered bag. The cord holds the folds and a small seed sprig.
  const neck=[[.031,0,soil],[.22,0,0xb27636],[.298,.042,0xd69846],[.349,.175,0xecaf53],
    [.321,.271,rim],[.137,.376,0xd4913e],[.098,.412,0xbe833e],[.184,.527,0xffd37d],
    [.137,.504,0xa05727],[.085,.436,0x6b3625],[0,.432,soil]];
  g.patch(32,neck.length-1,(u,v,i,j)=>{
   const a=T*u,[r,y,c]=neck[j],m=1+sin(7*a+.279*v)*v*v*.179;
   return [r*m*cos(a),y+(j===7?.016*cos(4*a):0),r*m*sin(a),tint(c,.92-.144*cos(a)+.057*cos(7*a+.243))]
  });
  g.turned(0,.358,0,[[.121,0,night],[.153,.022,seal],[.147,.058,seal],[.093,.066,night]],20);
  sprout(g,.414,.859)
 }else{
  g.turned(0,0,0,[[0,0,soil],[.213,.001,soil],[.224,.029,ceramic],[.296,.324,0xdf8859],
    [.329,.334,ceramic],[.33,.416,ceramic],[.325,.437,rim],[.282,.441,ivory],
    [.265,.381,0x874332],[.253,.308,soil],[.227,.289,0x4f3a2a],[0,.289,0x66452c]],26);
  // Cotyledons are wide enough to read on a 30 point counter. The
  // older stem starts in the same clod when the flower unfolds.
  g.tube([0,.283,.033],[0,.468,.039],.033,.023,0x8caf41,9);
  for(const d of [-1,1]){
   const stem=(u,q)=>{
    const w=(.116+.019*d)*sin(PI*u)**.773;
    return [d*(u*.264-.014)*1.097+w*q*.414,.437+(.081+.02*d)*u+.046*sin(PI*u)-w*.379*abs(q),
      .065-.15*u+.057*d*u+w*q]
   };
   g.patch(15,8,(u,v)=>[...stem(u,v*2-1),tint(mix(0x66a32e,d<0?0xd0e849:0x9edc4b,.245+.647*u),1.06-.171*abs(v*2-1))]);
   for(let i=0;i<5;i++)g.tube(stem(i*.147,0),stem((i+1)*.147,0),.009,.006,0xfef17b,6)
  }
 }
 return g
}
// An empty place at the end of the animated lesson. A boat deck or
// the dry oval islet, with enough quiet space to set down the load.
function landing(site){
 const g=new Shape;
 if(site==='springsteps'){
  const p=new Shape;
  p.turned(0,0,0,[[.524,.004,0x24756d],[.501,.039,0x8eac69],[.46,.091,0xf1bf77],
   [.414,.154,ivory],[.37,.157,rim],[0,.157,0xeeb56c]],25);
  W.breakfast.mount(g,p,0,0,0,1,0,1,.743);
  for(let d of [-1,1])W.breakfast.spray(g,d*.148,.158,-.146,.251,d<0?-2.36:-.67,.346,d===1?0x33755b:0x72ab51)
 }else{
  const barge=new Shape;
  W.liftBoat.round(barge);W.liftBoat.wheel(barge);
  W.breakfast.mount(g,barge,.016,.106,0,.316,-1.69);
 }
 return g
}
function crate(site){
 const g=new Shape;
 const timber=site==='boatlift',c=timber?0x965431:seal;
 slab(g,0,.001,0,.877,.37,.854,.069,soil,timber?0xd28a42:0x6caf9c,c,.031,4);
 for(const d of [-1,1]){
  g.box(.323*d,.356,0,.084,.127,.872,c);
  g.box(0,.371,.38*d,.871,.093,.089,ivory);
  g.ball(.323*d,.423,.378,.041,.018,.037,duck,7,5)
 }
 if(timber){
  for(const m of [-1,1])g.tube([-.269,.403,-m*.238],[.269,.403,m*.238],.035,.03,rim,7)
 }else sprout(g,.365,.76);
 return g
}
function mark(site,k,up){
 const g=new Shape(),quiet=site==='springsteps';
 if(k==='moss'||k==='mist'){
  if(quiet)return W.beadDew(up);
  // Three short wet scallops, legible around a dry tile as well as
  // when pulled up onto the objective rack.
  const y=up?.107:.022;
  for(let i=0;i<3;i++)g.patch(16,3,(u,v,j,k)=>{
   const a=(u-.5)*2;
   const x=a*(up?.37:.434);
   const z=i*.178-(up?.166:.216)+.043*sin(T*u+.572*i)+v*.079;
   return [x,y+v*.009,z,[night,seal,0x4bb2b7,ivory][k]]
  });
  if(!up)for(const d of [-1,1]){
   g.ball(.327*d,.092,d*.25,.126,.064,.109,0x69beba,10,5);
   g.ball(.319*d,.146,d*.25,.058,.016,.039,ivory,8,4)
  }
  return g
 }
 const h=up?.171:.038;
 if(quiet){
  g.turned(0,0,0,[[0,0,seal],[.387,.019,seal],[.371,h,0x90cabc],[.344,h+.036,ivory],[.301,h+.045,rim],[.293,h-.029,seal],[0,h-.037,0x6cc3bd]],24);
  sprout(g,h-.025,up?.87:.681)
 }else{
  slab(g,0,.01,0,.829,h+.046,.365,.076,night,seal,night,.017,4);
  for(const d of [-1,1])g.tube([.215*d,h+.086,-.156],[.215*d,h+.086,.161],.053,.053,ivory,9);
  g.tube([-.413,h+.123,0],[.418,h+.123,0],.049,.053,duck,11);
  g.ball(-.033,h+.164,.035,.093,.09,.067,0xce5739,12,7)
 }
 return g
}
W.nursery=Object.freeze({sprout,load,mark,crate,landing});
})(window.WindSpace);
