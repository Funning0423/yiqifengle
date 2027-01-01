/* The spring has no crank. A curled leaf floats over the outlet.
 * Dip its lip, let go and the three falling sheets answer in sequence. */
(function(W){
'use strict';
const {sin,cos,min,max,PI,exp,hypot,abs}=Math,T=PI*2;
const {Shape,clip,mix,tint,random}=W,{pulse,mount,ease}=W.breakfast;
const R=W.springRock,A=R.bowls;
const leaf=[-2.045,A[0].y+.219,-6.724],twig=0x4a7755,cream=0xfff5cc,sage=0x72a960;
const between=(a,b,t)=>a+(b-a)*t;
const easeOut=(age,t)=>sin(PI*ease(0,t,age));
const pipes=[ [3,2,1.394,.698],[2,1,-1.31,.83],[1,0,.416,.64] ];
function control(o){
 const {s,part}=o;
 // No second soil drag tracker. The contact field is the wave solver.
 s.prints={clear:()=>s.eraseRipples?.()};
 pulse(o,leaf);
 const {reset,step,pulse:ring,hand,begin}=s;
 const lengths=[3.163,3.34,3.473,4.064,5.482];
 s.reset=(v,t)=>{
  reset(v,t);s.handover=0;s.last=t;s.seen=-1;s.lastAt=-31;s.final=s.bend=s.awake=0;s.headSpring=null;
  s.falls=[0,0,0];s.fed=0;s.intro=null;s.calm=-1;s.atGrotto=false;
  s.signal=0;s.tickAt=-10
 };
 s.reset({},0);
 s.source=(tier,x,z,t)=>{
  if(s.exitAt>=0||s.intro||t-s.lastAt<.24)return false;
  s.headSpring={id:++s.signal,t,x,z,y:tier.y};
  s.lastAt=t;s.fed=0;
  if(!s.reduced)window.__windHost?.sceneAccent?.('springsteps',clip(x/9,-.399,.399));
  return true
 };
 s.pulse=t=>{ring(t);s.source(A[0],leaf[0],leaf[2],t)};
 s.hand=(op,x,y,t)=>{
  hand(op,x,y,t);
  if(op==='cancel')s.bend=0
 };
 s.step=(t,v)=>{
  step(t,v);
  const d=clip(t-s.last,0,.089);s.last=t;
  const q=s.final=s.exitAt<0?0:s.reduced?1:clip((t-s.exitAt)/lengths[s.k]);
  const age=t-s.lastAt,h=s.held?.523+.477*clip((s.y-s.startY)*.031,-1,1):0;
  s.bend=s.reduced?0:between(s.bend,h,1-exp(-d*13.7));
  s.awake=s.reduced?0:easeOut(age,.941);
  let hit=false;
  for(let j=0;j<3;j++){
   const elapsed=age-.297*j;
   const cascade=ease(.013,.353,elapsed)*(1-ease(.628,1.636,elapsed));
   const success=ease(.191+.154*j,.469+.128*j,q)*(1-ease(.672,.976,q));
   const fed=s.k===2||s.k===4?j<s.lit:s.progress>(j+.826)/3;
   const base=fed?between(.743,.477,ease(.126*j,.697+.126*j,s.handover)):.477;
   s.falls[j]=s.reduced?base:between(base,1,max(success,cascade));
   if(!s.reduced&&elapsed>=.331&&elapsed<.89&&!(s.fed&(1<<j))){
    s.fed|=1<<j;hit=true
   }
  }
  if(!s.reduced&&age>.947&&age<1.84&&s.seen!==s.signal){
   s.seen=s.signal;s.eddy?.(.2,-3.947,t,.342)
  }
  if(hit&&age>.33&&t-s.tickAt>.245){
   s.tickAt=t;
   window.__windHost?.sceneAccent?.('springsteps',clip((age-.51)*.922,-.33,.33))
  }
 };
 const stalk=part('泉 · 接水的荷叶',false,(n,t,v)=>{
  s.step(t,v);
  const bob=s.reduced?0:.017*sin(t*2.316);
  n.setPosition(leaf[0],A[0].y+.031+bob-.087*s.bend,leaf[2]);
  n.setRotationFromEuler(31*s.bend-12*s.awake,s.reduced?0:s.angle*9.3,2+12*s.bend+9*s.awake)
 });
 const pad=new Shape;W.springProps.lotus(pad);mount(stalk,pad,0,0,0,1.757,-1.157);
 const bead=part('泉 · 叶心的一滴水',false,(n,t)=>{
  const b=s.reduced?0:s.bend*.52+s.awake;
  n.setPosition(leaf[0]+.146*s.bend,A[0].y+.267-.107*b+.086*sin(b*PI),leaf[2]+b*.5);
  const f=s.reduced?1:1-.839*ease(.57,1,b);n.setScale(f,f,f)
 });
 bead.ball(0,.015,0,.157,.138,.157,0x4fbdd2,18,10);
 bead.ball(.063,.096,.057,.056,.04,.051,0xfffde7,12,7);
 s.begin=t=>{begin(t);s.intro=null;return lengths[s.k]*1000};
 s.follow=v=>{
  const {yaw,pitch,distance,aim}=v;
  return u=>{
   const head=ease(.04,.713,u),last=s.k>=3?ease(.337,.967,u):0;
   s.finishX=1.779*last;
   s.liftLens=1.141*head+.79*last;
   v.yaw=between(yaw,-6.212,head)+11.98*last;
   v.pitch=between(pitch,19.578,head)+6.641*last;
   v.aim=between(aim,-8.583,head)+.839*last;
   v.distance=between(distance,21.34,head)-8.314*last;
   v.setLens(0)
  }
 }
}
function rimZ(r,x){
 let l=r.z,h=r.z+1.164*r.d;
 for(let i=0;i<16;i++){
  const v=(l+h)*.5;
  if(R.inset(r,x,v)>0)l=v;else h=v
 }
 return l
}
function lace(o){
 const {part,s}=o;
 const spring=part('泉 · 三道溢口旁的芦苔');
 for(let j=0;j<3;j++){
  const [u,v,x,w]=pipes[j],high=A[u],low=A[v],toe=rimZ(high,x);
  const dist=1.248+.147*sin(5.15*j);
  const from=high.y+.263,to=low.y-.047,h=from-to;
  const ch=part('泉 · 落水 '+j,false,(n,t)=>{
   const q=s.falls[j];n.setScale(.079+.921*q,1,1);
   n.setPosition(x,0,toe)
  });
  ch.cove='water';ch.noReflection=true;
  ch.patch(17,34,(a,b)=>{
   const r=2*a-1,p=b*b,f=ease(0,.262,b);
   const y=from-.339*(1-f)-p*h+.014*sin(26*a+6*b+.639*j);
   const vx=(w+r*.037)*r*(.63+.321*p)+.032*sin(3*b+.727*j);
   const dz=-.382+dist*b+.041*sin(8*a)*p;
   return [vx,y,dz,[a,clip(2*b*h/(1.54*dist)),b,.5]]
  });
  for(let side of [-1,1])for(let l=0;l<7;l++){
   const xx=x+side*(.498+.081*l+.031*sin(5*l)),zz=rimZ(high,xx);
   spring.ball(xx,high.y+.029,zz-.011,.138,.072+.033*cos(l),.117,l%3?0x80a06b:0xadad68,9,5)
  }
  const p=part('泉 · 散开的水沫 '+j,true,(n,t)=>{
   const q=s.falls[j];
   n.setScale(.224+q,.773+.144*q,.315+.861*q);n.setPosition(x,low.y+.043,toe+dist-.393)
  });
  for(let i=0;i<21;i++){
   const a=(i-10)*.046,m=.079+.041*sin(i*4.733);
   p.ball(a,0,.069*cos(i*4.21),m,.017+.024*abs(cos(i)),m*1.153,tint(0xf8f7e6,1,.459),7,4)
  }
 }
}
W.springFlow=Object.freeze({control,lace,pipes,rimZ,leaf});
})(window.WindSpace);
