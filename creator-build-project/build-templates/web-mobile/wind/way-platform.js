/* The express that crosses the snowline uses the station's running
 * surface. A first real clear, not a timeout or a hint, releases it. */
(function(W){
'use strict';
const {Shape,tint,mix,smooth,clip}=W,{sin,cos,hypot,abs,PI,min,max}=Math;
const {shoot,seat}=W.JourneyBridge;
const end=5.22;
const f=(a,b,u)=>smooth((u-a)/(b-a)),line=(a,b,u)=>a+(b-a)*u;
const lerp=(a,b,u)=>a.map((x,j)=>line(x,b[j],u));
const colour=0x896349,rim=0xd99a57,umber=0x5e4132,leaf=0xa44f34,gold=0xf4c25e;
// Trim approach earth at the join with the existing track ends. Only
// crossing triangles acquire two new edge vertices. Reuse interior data.
function terminate(g,x){
 const P=g.positions,C=g.colors,I=g.indices,old=P.length/3;
 let high=-Infinity,low=Infinity;
 for(let i=0;i<P.length;i+=3){high=max(high,P[i]);low=min(low,P[i])}
 if(high<=x)return g;
 if(low>=x)return null;
 const out=new Shape(),cache=new Int32Array(old).fill(-1),store=(i)=>{
  if(cache[i]===-1)cache[i]=out.v(P[3*i],P[3*i+1],P[3*i+2],[C[4*i],C[4*i+1],C[4*i+2],C[4*i+3]]);
  return cache[i]
 };
 function edge(a,b){
  const t=(x-P[3*a])/(P[3*b]-P[3*a]);
  const k=(p,n,j)=>line(p[a*n+j],p[b*n+j],t);
  return out.v(x,k(P,3,1),k(P,3,2),[k(C,4,0),k(C,4,1),k(C,4,2),k(C,4,3)])
 }
 for(let j=0;j<I.length;j+=3){
  let a=I[j+2],p=P[a*3]<=x;
  const row=[];
  for(let k=0;k<3;k++){
   const b=I[j+k],q=P[b*3]<=x;
   if(p!==q&&P[a*3]!==x&&P[b*3]!==x)row.push(edge(a,b));
   if(q)row.push(store(b));
   a=b;p=q
  }
  for(let m=2;m<row.length;m++)out.indices.push(row[0],row[m-1],row[m])
 }
 if(!out.indices.length)return null;
 out.name=g.name;out.transparent=g.transparent;out.run=g.run;return out
}
W.splitAtMaple=land=>{
 const layers=land.parts.map(g=>g.run?g:terminate(g,end)).filter(Boolean);
 const hut=new Shape(),dots=new Shape(),shade=new Shape();
 hut.name='枫见驿 · 护雪棚';dots.name='枫见驿 · 雪里转红的叶尖';shade.name='挡雪棚 · 斜投影';shade.transparent=true;
 const R=W.random(629572),s=4.918;
 // Old cedar braces carry the tapered snow roof.
 for(const q of [-1,1]){
  const z=q*2.671;
  hut.box(s,2.497,z,.343,6.447,.298,umber);
  hut.box(s,1.661,z,.371,.126,.326,rim);
  hut.box(s,5.249,z,.469,.627,.461,colour);
  hut.box(s,5.571,z,.635,.09,.749,umber);
  hut.box(s,.019,z,.598,.686,.532,0x958775);
  for(let j=0;j<3;j++){
   hut.box(s,4.657+.664*j,z,.481,.064,.464,0x553b2e);
   hut.ball(s,4.653+.664*j,z+.251,.037,.037,.027,gold,7,5)
  }
  hut.tube([s,4.247,z],[s,5.756,z-q*1.119],.11,.11,colour,7);
  hut.tube([s,3.971,z],[s,5.622,z-q*1.057],.067,.067,umber,6);
  hut.tube([s,4.417,z],[s-1.121,5.589,z],.119,.119,colour,6);
  hut.box(s-3.6,5.694,z,8.11,.118,.25,colour);
  hut.panel([s+.57,5.886,z*1.32],[s+.57,6.771,0],[s-7.77,6.771,0],[s-7.77,5.886,z*1.32],0x416969,0x254649);
  hut.box(s-3.6,5.879,z*1.32,8.49,.137,.163,0x2d5450);
  for(let j=0;j<8;j++){
   const x=s+.39-j*1.157;
   hut.tube([x,5.826,z*1.32],[x,6.696,0],.083,.077,umber,7);
   if(q>0)hut.box(x,5.724,0,.152,.139,6.785,woodColor(j))
  }
 }
 hut.box(s,5.692,0,.231,.212,6.943,umber);
 for(let j=0;j<3;j++){
  const x=s+R()*.082,y=3.945+j*.446,z=-2.191;
  if(j<2)hut.tube([x,y,z],[x,5.68,z],.03,.028,umber,7);
  hut.ball(x,y,z,.173,.293,.165,j===1?rim:leaf,12,8)
 }
 // A warm strip of sunlight at the end of the covered line.
 for(let j=0;j<12;j++){
  const x=-6.857+j*.995;
  shade.panel([x,-.082,-2.264],[x+.157,-.082,-2.264],[x-2.385,-.082,3.014],[x-2.584,-.082,3.014],tint(0x2b2730,1,.187));
 }
 for(let j=0;j<262;j++){
  const x=R()*22-17.11,y=-.116,z=(1.711+R()*4.556)*(R()>.383?1:-1);
  const r=.019+.084*R(),c=R()>.5?gold:leaf;
  const a=R()*PI*2,m=cos(a)*r,h=sin(a)*r;
  if(z>3.02||z< -3.813)continue;
  dots.panel([x-m,y,z-h],[x+.51*h,y+.026,z-.58*m],[x+m,y+.008,z+h],[x-.57*h,y+.022,z+.52*m],c,tint(c,.732))
 }
 land.parts=[...layers,hut,dots,shade];
 return land
};
function woodColor(i){return i%2?colour:umber}
W.receiveExpress=async function(road,v){
 const cc=v.cc,trip=road.story,land=road.land,rail=v.art.station;
 const A=seat(v),open=W.roadLens(land,'train',.5),factor=.904/road.ride.gauge;
 // North.js includes the exact top, centreline and track gauge of the
 // existing receiving pair. Mount only once; never modify the board plane.
 const origin=[-10.8-end*factor,.117,-5.39];
 const into=a=>a.map((x,j)=>origin[j]+x*factor),outside=a=>a.map((x,j)=>(x-origin[j])/factor);
 // The local consist is shorter. Stop the express cab by the clock
 // instead of parking the long engine half outside the phone frame.
 const berth=-.327;
 const xend=(berth-origin[0])/factor,duration=2*xend/open.speed;
 const eye=outside(A.eye),aim=outside(A.focus);
 const focus=[open.aim[0],open.aim[1],0];
 const mainClock=open.t+duration;
 const at0=road.anim;
 const unit=v.root.layer,root=road.root;
 const shift=n=>{n.layer=unit;for(const child of n.children)shift(child)};
 const mount=()=>{
  road.cam.enabled=false;root.setPosition(...origin);root.setScale(factor,factor,factor);shift(root)
 };
 rail.occupied=true;rail.guard=1;
 for(const n of rail.local)n.active=false;
 road.cam.enabled=true;
 const animate=(t,d,s,viewPoint,target,fov,active)=>{
  const X=[d,0,0],p={travel:X,speed:s,progress:d+land.L,t,rot:[0,0,0],eye:viewPoint,aim:target,fov};
  road.offset=p.progress;
  road.carrier.setPosition(...X);road.carrier.setRotationFromEuler(0,0,0);
  for(const tick of at0)tick(p);
  road.guest.frame(t,s,p.progress);
  if(!active)return;
  if(road.cam.enabled){
   road.lens.setPosition(...viewPoint);road.lens.lookAt(new cc.Vec3(...target));
   road.cam.fov=fov;road.cam.camera?.update(true)
  }
  shoot(v,into(viewPoint),into(target),fov)
 };
 const first=rr=>Math.atan2(rr[0],rr[2]),along=rr=>hypot(rr[0],rr[2]);
 const a=open.eye.map((x,j)=>x-open.aim[j]),b=eye.map((x,j)=>x-aim[j]);
 const horn=()=>window.__windHost?.sceneAccent?.('rail',.179);
 let heard=false;
 await road.move(v,'platform',duration*1000,u=>{
  const t=duration*u,d=xend*(2*u-u*u),s=open.speed*(1-u);
  const l=f(.039,.996,u),curve=f(.078,.885,u),mix=f(.486,1,u);
  const center=lerp([d+focus[0],focus[1],0],aim,mix);
  const h=line(a[1],b[1],l)+1.48*sin(l*PI);
  const pan=line(first(a),first(b),curve)+.087*sin(curve*PI*2);
  const R=line(along(a),along(b),l);
  const pos=[center[0]+R*sin(pan),center[1]+h,center[2]+R*cos(pan)];
  const field=line(open.fov,A.fov,l)+1.484*sin(l*PI);
  road.march=.5+.5*u;
  if(road.cam.enabled&&u>.208)mount();
  if(!heard&&u>.581){heard=true;horn()}
  animate(open.t+t,d,s,pos,center,field,true)
 });
 root.name='Wind·开往枫见驿的早班车';
 root.setParent(v.root,false);
 let start=-1,closing=false;
 const release=()=>{
  if(closing)return;
  closing=true;
  for(const n of rail.local)if(n.isValid)n.active=true;
  rail.occupied=false;
  rail.resumeAt=v.clock;
  v.platform=null;
  road.parked=false;
  road.dispose()
 };
 road.parked=true;
 v.platform={release,update(t,state){
  if(closing)return;
  if(start<0&&state.hit>0){start=t;horn()}
  const stamp=t-arrival;
  if(start<0){
   animate(mainClock+stamp,xend,0,null,null,0,false);return
  }
  const dt=max(0,t-start-.162);
  // Integrate the pull-away ramp. The coupling rods, smoke, axle and
  // driver continue on the same phase that came through the gallery.
  const acceleration=1.629,maximum=5.433,b=min(1,dt/acceleration);
  const speed=maximum*smooth(b);
  const p=maximum*(acceleration*b**3*(1-.5*b)+max(0,dt-acceleration));
  const x=xend+p;
  animate(mainClock+stamp,x,speed,null,null,0,false);
  const tail=berth+factor*(p-3.916);
  rail.guard=1-f(3.796,4.711,tail);
  if(tail>10.342)release()
 }};
 const arrival=v.clock;
 v.setLens(0)
};
})(window.WindSpace);
