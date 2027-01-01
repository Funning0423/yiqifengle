/* The boat waits at the bend in sight of the workbench. The gardener
 * can set down a load before sending the real door shut. The crank,
 * tongue of water, upper gate and camera all read the same phase. */
(function(W){
'use strict';
const {PI,sin,cos,max,abs,exp}=Math,T=2*PI;
const {clip,mix,tint}=W,{pulse,ease,mount}=W.breakfast;
const C=W.caisson,H=W.liftBoat;
const jetty=7.473,lever=[-1.556,.293,4.561],scale=.529;
const shift=(a,b,t)=>a+(b-a)*t,blend=(p,q,t)=>p.map((x,k)=>shift(x,q[k],t));
const iron=0x284b53,reed=0x337564,warm=0xe1a243,shine=0xffe5a1;
// Waves follow the changing tangent at the hull and at each of the
// two stern stations. On the bend the far station is on a different
// arc. Neither foam nor propeller can cross the stone coping.
function wake(o){
 const {s,part}=o,{shore}=W.liftChannel;
 const {hypot}=Math,base=W.caisson.water;
 s.whistle=-12;
 s.splash=({o,d},time,trail,play)=>{
  if(!play||trail||s.entry!=null||s.exitAt>=0||d.y>-.067||time-s.whistle<1.455)return false;
  const k=(base+.412-o.y)/d.y;if(k<0)return false;
  const [x,_,z]=s.launch.p;
  const q=H.turn([o.x+k*d.x-x,0,o.z+k*d.z-z],-s.launch.yaw);
  if(hypot(q[0]/.898,q[2]/1.871)>1)return false;
  s.whistle=time;
  window.__windHost?.sceneAccent?.('boatlift',-.078);
  return true
 };
 for(let j=0;j<3;j++){
  const g=part('渠 · 明轮后的弯弯波 '+j,true,(n,t)=>{
   const age=t-s.whistle;
   const held=s.entry==null&&s.exitAt<0;
   const puff=held&&!s.reduced?sin(PI*ease(0,1.361,age)):0;
   const shift=s.reduced?0:sin(t*4.13+j*.82);
   const energy=held?.137+.789*puff:1;
   const station=s.inlet+[-.339,.657,1.764][j]+.057*shift;
   n.active=!s.reduced&&s.inlet>1.186&&(!j||energy>.145);
   n.setPosition(...shore(station,0,.024+.002*shift));
   n.setRotationFromEuler(0,-C.rail(station)[2]*C.D,0);
   n.setScale(.806+.167*energy+.016*shift,1,.538+.439*energy)
  });
  g.noReflection=true;
  for(let side of [-1,1])for(let track=0;track<(j?2:3);track++){
   g.patch(23,3,(u,v)=>{
    const x=side*((j?.721+.084*j:.264+.591*sin(PI*u*.543))+.147*track+.094*u);
    const z=-.829+u*1.657+.061*cos(10.864*u+2*j);
    const w=(v-.5)*(.043+.067*sin(u*PI));
    const f=max(0,sin(u*PI))**.632*(1-.216*track)*(.42+.46*sin(v*PI));
    return [x+w,.002,z,tint(mix(0xbbf3dc,0xffffe9,v),.99,f*.836)]
   })
  }
 }
 // The funnel answers a tap with two puffs, each trying a different
 // path in the breeze. Motion off keeps the contact sound alone.
 for(let j=0;j<2;j++){
  const g=part('渠 · 烟囱的白汽 '+j,true,(n,t)=>{
   const u=(t-s.whistle-.282*j)/.946;
   n.active=!s.reduced&&u>0&&u<1&&s.exitAt<0;
   if(!n.active)return;
   const p=s.launch.world([-.126-.244*u,1.018+1.17*u,.997+.229*u+.156*u*u]);
   const a=(.431+u)*(1-ease(.519,1,u))*ease(0,.08,u);
   n.setPosition(...p);n.setScale(a,a,a)
  });
  g.noReflection=true;
  g.ball(0,0,0,.201,.171,.184,tint(0xfff2d5,1,.786),11,9);
  g.ball(.146,.076,0,.131,.123,.147,tint(0xffffef,1,.724),10,8)
 }
}
function pedal(o){
 const {part,s}=o,[x,y,z]=lever;
 const base=part('水梯 · 河边的小绞盘');
 base.turned(x,-.018,z,[[.593,0,iron],[.592,.106,iron],[.549,.159,reed],
  [.514,.167,shine],[.483,.196,iron],[.173,.217,iron],[.142,.268,reed],[.033,.277,warm]],27);
 const crank=part('水梯 · 转动手柄',false,(n,t,v)=>{
  s.step(t,v);n.setPosition(...lever);n.setRotationFromEuler(0,-s.handle*C.D,0)
 });
 for(let j=0;j<3;j++){
  const a=T*j/3+.793,c=cos(a),d=sin(a);
  crank.tube([0,0,0],[c*.438,0,d*.438],.062,.05,warm,10);
  crank.ball(c*.444,.027,d*.444,.073,.039,.073,shine,10,5)
 }
 crank.patch(37,9,(u,v)=>{
  const a=T*u,q=T*v,c=cos(q)*.062+.438;
  return [c*cos(a),.064*sin(q),c*sin(a),mix(0xae5d27,0xffce67,.571+.31*sin(q)-.116*cos(a))]
 });
 crank.turned(0,-.076,0,[[.113,0,reed],[.143,.087,warm],[.143,.124,shine],[.118,.143,0x308d84],[.016,.169,reed]],19);
 crank.turned(.317,.038,.319,[[.05,0,iron],[.057,.088,iron],[.111,.142,0xb7402a],[.116,.201,0xe76738],[.073,.239,0xff9460],[0,.24,warm]],12)
}
function control(o){
 const {s}=o;
 pulse(o,lever);
 const lengths=[3.416,3.564,3.648,3.743,7.357];
 const {step,reset,hand,begin,pulse:tap}=s;
 const reach=()=>clip((s.x-s.startX)*.024-(s.y-s.startY)*.009,-1,1);
 s.reset=(v,t)=>{
  reset(v,t);s.inlet=jetty;s.final=0;s.entry=null;s.whistle=-12;
  s.sign=1;s.handover=0;s.handle=0;s.reel=0;s.lastAt=t;s.windAt=0;
  s.stop=C.shot(0,0);s.launch=H.pose(s.stop,jetty,0);s.sounded=-1
 };
 s.reset({},0);
 s.hand=(op,x,y,t)=>{
  hand(op,x,y,t);
  if(op==='cancel')s.flash=-11
 };
 s.pulse=t=>{
  s.sign=s.x!=null&&reach()<-.01?-1:1;
  tap(t);window.__windHost?.sceneAccent?.('boatlift',-.134)
 };
 s.step=(t,v)=>{
  step(t,v);
  const dt=clip(t-s.lastAt,0,.084);
  s.lastAt=t;
  const k=s.k;
  const q=s.final=s.exitAt>=0?(s.reduced?1:clip((t-s.exitAt)/lengths[k])):0;
  const last=k===4,run=last?ease(.009,.287,q):0;
  s.inlet=s.entry??jetty*(1-run);
  const held=s.held?reach():0,age=t-s.flash;
  const back=s.sign*sin(PI*ease(0,1.321,age))*.923;
  const stop=s.exitAt>=0||s.entry!=null||s.reduced;
  const target=stop?0:s.held?held:back;
  s.reel=stop?0:shift(s.reel,target,1-exp(-16.141*dt));
  if(abs(s.reel)<.0001)s.reel=0;
  const show=last?0:(.547+.116*k)*sin(PI*ease(.18,.881,q));
  const lift=last?clip((q-.302)/.698):0;
  s.stop=C.shot(lift,s.reel+show);
  s.handle=.041+s.reel*2.597+s.stop.turn*T+show*2.201;
  s.windAt=s.reduced?0:t;
  s.launch=H.pose(s.stop,s.inlet,s.windAt);
  if(!s.reduced&&s.exitAt<0&&s.entry==null){
   const u=ease(0,1.36,t-s.whistle);
   s.launch.crank+=u*T
  }
  if(!s.reduced&&s.sounded<0&&s.stop.turn>.026){
   window.__windHost?.sceneAccent?.('boatlift',.168);s.sounded=t
  }
 };
 s.begin=t=>{begin(t);s.entry=null;return lengths[s.k]*1000};
 s.follow=v=>{
  const {yaw,pitch,distance,aim}=v;
  return q=>{
   const leave=ease(0,.303,q),over=s.k===4?ease(.613,.993,q):0;
   const dock=ease(.015,.261,q)*(1-ease(.474,.922,q));
   s.finishX=leave*C.X;s.liftLens=leave*2.352+over*3.847;
   v.yaw=shift(yaw,-11.628,leave)+16.124*over;
   v.pitch=shift(pitch,16.319,leave)-3.374*dock+4.569*over;
   v.aim=shift(aim,C.Z,leave)-6.181*over;
   v.distance=shift(distance,34.132,leave)-10.529*over;
   v.setLens(0)
  }
 }
}
function position(s,lane,u,x,y,z){
 const end=H.berth(s.k,lane);
 const cargo=s.launch.world(end);
 const q=ease(.152,.971,u),f=ease(.236,.856,u),hop=sin(PI*q);
 const p=blend([x,y,z],cargo,f);
 // Clear the row of shoes, come in over the bow (ahead of both sails)
 // and level off a little before the feet of the pot meet the rack.
 p[1]=shift(y,cargo[1],q)+1.984*hop;
 p[2]-=.128*hop;p[0]+=.632*hop;
 return {p,scale:shift(1,scale,ease(.154,.858,u)),yaw:s.launch.yaw*ease(.214,.927,u),rock:.086*hop}
}
function cargo(o,frame){
 const {part,s}=o;
 // The first parcel has its own permanent place on the same hull.
 // Slide the pot out of the rack instead of replacing it on reload.
 const seed=part('水梯 · 上一程的花种',false,(n,t,v)=>{
  const q=s.k===4?1:ease(.205,.904,s.handover);
  n.active=s.k===4||s.k===3&&!!v?.docked?.[0];
  if(n.active){
   const p=blend(H.berth(3,0),[.214,.335,-.033],q);
   p[1]+=.207*sin(PI*q);n.setPosition(...p);
   const r=shift(scale,.417,q);n.setScale(r,r,r)
  }
 });
 seed.restOn=frame;mount(seed,W.nursery.load(true),0,0,0,1);
 for(let j=0;j<2;j++){
  const load=part('水梯 · 船头的育苗架 '+j,false,(n,t,v)=>{
   n.active=s.k===4&&!!v?.docked?.[j];n.setPosition(...H.berth(4,j))
  });
  load.restOn=frame;mount(load,W.nursery.load(false),0,0,0,scale)
 }
 s.freight=(n,u,lane,x,y,z)=>{
  const target=position(s,lane,u,x,y,z),r=target.scale;
  n.setPosition(...target.p);n.setScale(r,r,r);
  n.setRotationFromEuler(0,target.yaw*C.D,target.rock*C.D);
  return [...target.p,r]
 }
}
function latches(o){
 const {part,s}=o;
 const pier=part('闸 · 三个止动座');
 for(let j=0;j<3;j++){
  const px=C.X+C.lip+.213,pz=C.Z+C.gate+1.141+.71*j;
  pier.turned(px,-1.676,pz,[[.192,0,iron],[.171,1.798,reed],[.183,1.846,warm],[.122,1.912,reed],[0,1.931,iron]],14);
  // The stops are fixed in the wall. As each lock is cleared its
  // handle settles parallel with the canal, without another panel.
  const frame=part('闸 · 岸边的合闸扳手 '+j,false,(n,t)=>{
   const active=s.k===2||s.k===4?j<s.lit:s.progress>(j+.75)/3;
   const a=!active?0:s.reduced?1:1-ease(-.563,0,s.at[j]-t);
   n.setPosition(px,.216,pz);
   n.setRotationFromEuler(0,0,(1-a*(1-ease(.11*j,.718+.11*j,s.handover)))*62);
  });
  frame.tube([0,0,0],[.461,0,0],.048,.048,warm,10);
  frame.ball(.453,0,0,.11,.116,.131,0xbe4734,12,7)
 }
}
W.liftSequence=Object.freeze({control,pedal,wake,latches,cargo,position,jetty,lever,scale});
})(window.WindSpace);
