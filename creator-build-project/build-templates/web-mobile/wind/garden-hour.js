/* One tooth of the garden clock per real clear, including cascades.
 * No clock time, penalty, score or reward is derived from the hand. */
(function(W){
'use strict';
const {sin,cos,min,max,hypot,abs,exp,atan2,PI}=Math,TAU=2*PI,D=PI/6;
const {clip}=W,{ease,pulse}=W.breakfast,B=W.flowerHill;
const length=(a,b,u)=>a+(b-a)*u;
const wrap=a=>atan2(sin(a),cos(a));
const start=-PI/3;
function pointer(o){
 const {s,part}=o;
 s.prints=W.hourField.brush(s,false);pulse(o,B.pin);
 const {reset,step,begin,pulse:flash}=s;
 const lasts=[2.127,2.471,2.853,3.136,4.46];
 s.buds=new Float32Array(12);s.rebound=new Float64Array(7);
 s.reset=(v,t)=>{
  reset(v,t);
  const k=v.petals||0;
  s.hourStep=s.wanted=s.departure=k;s.clickAt=-2;s.flick=0;
  s.last=t;s.clockAngle=start+k*D;s.final=0;s.mailAt=-10;s.postmark=0;
  s.buds.fill(0);s.rebound.fill(-10);s.bigTurn=0;s.override=null;s.caught=null;
  s.beckon=B.face(.716,s.clockAngle,.173);
  s.handover=0;s.postaway=false
 };
 s.reset({},0);
 s.pulse=t=>{
  flash(t);
  if(!s.reduced)window.__windHost?.sceneAccent?.('flowerclock',clip(s.beckon[0]/4,-.29,.29))
 };
 // Test the tilted soil, including the flower stems. This also works
 // on a short viewport. The cell and all UI take priority upstream.
 s.touch=({o,d},t,apply)=>{
  if(s.exitAt>=0||s.override)return false;
  const denom=d.y*B.cs+d.z*B.sn;
  if(denom>-.00001)return false;
  const [x,y,z]=B.pin,k=((y-o.y)*B.cs+(z-o.z)*B.sn)/denom;
  if(k<0)return false;
  const r=o.x+d.x*k-x,u=((o.z+d.z*k-z)*B.cs-(o.y+d.y*k-y)*B.sn);
  if(hypot(r,u)>1.873)return false;
  s.pick=atan2(r,-u);
  if(apply&&t-s.flash>.16)s.pulse(t);
  return true
 };
 let ax=0,ay=0,prior=0,delta=0;
 // Project the axle in the same 390 x 844 play coordinates as the
 // finger. A ray and this point are never taken from different lenses.
 s.bindCentre=(x,y)=>{ax=x;ay=y};
 const bearing=(x,y)=>atan2(x-ax,ay-y);
 s.hand=(op,x,y,t)=>{
  if(op==='cancel'||s.exitAt>=0){
   s.held=false;s.spin=0;s.flick=0;s.bigTurn=0;s.flash=-10;
   return
  }
  if(op==='start'){
   s.held=true;s.x=x;s.y=y;s.startX=x;s.startY=y;s.lastWhirl=t;
   prior=bearing(x,y);delta=s.flick;s.spin=0;return
  }
  if(!s.held)return;
  const b=bearing(x,y);
  if(op==='move'){
   const da=clip(wrap(b-prior),-.743,.743),r=hypot(x-ax,y-ay);
   const turn=r>12?da:.018*(x-s.x);
   s.spin=clip(turn/clip(t-s.lastWhirl,.016,.11),-8,8);
   delta=clip(delta+turn,-TAU,TAU);
   s.x=x;s.y=y;prior=b;s.lastWhirl=t;return
  }
  const tap=hypot(x-s.startX,y-s.startY)<7;
  s.held=false;s.spin=0;s.released=t;
  s.bigTurn=tap?wrap(s.pick-s.clockAngle):0;
  if(tap&&abs(s.bigTurn)<.217)s.bigTurn=-.853;
  if(s.reduced)s.bigTurn=0;
  s.pulse(t)
 };
 s.step=(t,v)=>{
  step(t,v);
  const dt=clip(t-s.last,0,.105);s.last=t;
  const q=s.final=s.exitAt<0?0:s.reduced?1:clip((t-s.exitAt)/lasts[s.k]);
  const hit=v?.hit??s.wanted;
  if(hit!==s.wanted){
   s.departure=s.hourStep;s.clickAt=t;s.wanted=hit
  }
  const tick=clip((t-s.clickAt)/.372);
  const w=ease(.019,.847,tick)+.061*sin(PI*ease(.413,1,tick));
  s.hourStep=length(s.departure,s.wanted,s.reduced?1:w);
  const touch=s.held?delta:s.bigTurn*sin(PI*ease(0,.784,t-s.flash));
  s.flick=s.reduced?0:length(s.flick,touch,1-exp(-(s.held?34:16)*dt));
  if(abs(s.flick)<.00024&&touch===0)s.flick=0;
  const rest=start+s.hourStep*D;
  const clear=s.override?.angle;
  const last=s.k===4&&q?(wrap(PI/4-rest)+TAU)*ease(.06,.965,q):0;
  s.clockAngle=clear??(rest+s.flick+last);
  const a=s.clockAngle;
  s.beckon[0]=B.dx+.897*sin(a);
  s.beckon[1]=B.dy+.897*cos(a)*B.sn+.176*B.cs;
  s.beckon[2]=B.dz-.897*cos(a)*B.cs+.176*B.sn;
  for(let i=0;i<12;i++){
   const distance=abs(wrap(i*D-a));
   const now=1-ease(.086,.457,distance);
   const wave=q?ease(.189,.644,q-.039*sin(i*D)):0;
   const k=max(now,wave);
   s.buds[i]=s.reduced?k:length(s.buds[i],k,1-exp(-dt*(k>s.buds[i]?16:4.981)))
  }
 };
 const pivot=part('花钟 · 轴心的光',false,(n,t,v)=>{
  s.step(t,v);n.setPosition(...B.face(0,0,.409));n.setRotationFromEuler(B.tilt*180/PI,0,0)
 });
 pivot.ball(-.029,.002,.014,.044,.021,.048,0xfffbc2,9,5);
 s.begin=t=>{begin(t);s.override=null;return lasts[s.k]*1000};
 s.follow=v=>{
  const {yaw,pitch,distance,aim}=v;
  return u=>{
   const gaze=ease(.027,.936,u),door=s.k>2?ease(.284,.974,u):0;
   s.finishX=2.563*door;
   s.liftLens=.795*gaze+.682*door;
   v.yaw=length(yaw,-8.569,gaze)+11.607*door;
   v.pitch=length(pitch,39.4,gaze)-19.499*door;
   v.aim=length(aim,-7.474,gaze)-1.434*door;
   v.distance=length(distance,12.881,gaze)+1.61*door;
   v.setLens(0)
  }
 }
}
W.gardenHour=Object.freeze({pointer,start,wrap});
})(window.WindSpace);
