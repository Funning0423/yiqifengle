/* Leave the last limestone stack astern and run the paddle boat over
 * the atoll's real sounding chart. No second boat on the sand. */
(function(W){
'use strict';
const {sin,cos,hypot,PI,min,max,atan2,sqrt}=Math;
const {smooth,clip}=W;
const {shoot,seat}=W.JourneyBridge;
const D=180/PI,line=(a,b,t)=>a+(b-a)*t,lerp=(a,b,t)=>a.map((x,i)=>line(x,b[i],t));
const ease=(a,b,t)=>smooth((t-a)/(b-a));
const offset=(p,q)=>p.map((x,i)=>x-q[i]);
const area=r=>r*r*r*(1-.5*r);
// The promontory ends in the sea before reaching the island's own reef.
// No cuts normal to the channel: the line of strata dips under water.
W.cutReef=land=>{
 land.shallows=true;
 for(const g of land.parts){
  if(g.run||g.name==='斜阳与水色'||g.bankAtLake)continue;
  const a=g.positions;
  for(let i=0;i<a.length;i+=3){
   const x=a[i],y=a[i+1],z=a[i+2],l=ease(5.8,10.122,x+.29*sin(z*1.11)+.39*sin(.8*x+z*.431));
   if(l>0)a[i+1]=line(y,min(-.79+.088*sin(z*1.155+x),y),l);
   if(g.transparent)g.colors[4*(i/3)+3]*=1-l
  }
 }
 return land
};
// Register both harbours in the same physical space as the destination.
// The boat's transform remains continuous when the travel camera lets go.
function soundings(beacon){
const scale=beacon?0.232:.423,berth=beacon?-1.917:-1.846;
const anchor=beacon?[-5.825,-.301,-10.648]:[-9.476,-.063,6.42];
const stop=(berth-anchor[0])/scale;
const pos=a=>a.map((x,j)=>anchor[j]+x*scale);
const local=a=>a.map((x,j)=>(x-anchor[j])/scale);
function turn(distance){
 // A small turn towards shore, then round the offlying coral. C1
 // centreline with the heading measured along the tangent.
 const x=distance-stop;
 const radius=beacon?15.12:6.13,y=clip((x+radius)/radius),z=clip(x/6.27);
 const a=beacon?(-7.958-anchor[2])/scale:-.689,b=beacon?-2.413:2.406;
 const dz=a*y*(1-y)*6/radius+b*z*(1-z)*6/6.27;
 return {z:a*smooth(y)+b*smooth(z),yaw:-atan2(dz,1)*D}
}
// Distances are measured along the curve, including while restarting.
const meters=[0],span=.05;
for(let i=0;i<1232;i++){
 meters.push(meters[i]+hypot(span,turn((i+1)*span).z-turn(i*span).z))
}
function travel(d){
 let u=0,v=meters.length-1;
 while(v-u>1){const i=(u+v)>>1;if(meters[i]>d)v=i;else u=i}
 return span*(u+(d-meters[u])/(meters[v]-meters[u]))
}
const i=Math.floor(stop/span);
const end=line(meters[i],meters[i+1],stop/span-i);
const approach=(u,speed)=>{
 const brake=.419,b=clip((u-brake)/(1-brake)),duration=end/(speed*(brake+.5*(1-brake)));
 const d=duration*speed*(u-(1-brake)*area(b));
 return {duration,dt:duration*u,s:speed*(1-smooth(b)),d}
};
const leave=dt=>{
 const ramp=1.726,v=6.214,k=clip(dt/ramp);
 return {s:v*smooth(k),d:end+v*(ramp*area(k)+max(0,dt-ramp))}
};
function frame(open,goal,t,d,s){
 const x=travel(d),a=turn(x);
 const pitch=1.184*sin(2.27*t),roll=.799*sin(3.12*t);
 const h=.047*sin(3.91*t+.24)+.021*cos(t*2.492);
 const action=.411+.589*clip(s/4.702);
 const p={travel:[x,h*action,a.z],rot:[roll*action,a.yaw,pitch*action],
  speed:s,progress:open.progress+d,t};
 if(!goal)return p;
 const u=goal.u,k=ease(beacon?0.021:.021,beacon?0.997:.997,u),l=ease(beacon?0.387:.387,beacon?0.973:.973,u);
 const g=offset(open.eye,open.aim),b=offset(goal.eye,goal.focus);
 const yaw=line(atan2(g[0],g[2]),atan2(b[0],b[2]),k)+(beacon?0.314:-.332)*sin(PI*k)+(beacon?.446*ease(.029,.239,u)*(1-ease(.239,.603,u)):0);
 const length=line(hypot(g[0],g[2]),hypot(b[0],b[2]),k);
 const y=line(g[1],b[1],k)+(beacon?6.324:1.98)*sin(PI*k);
 const lead=(beacon?0.894:1.316)*sin(PI*k),aim=lerp([x+open.aim[0]+lead,open.aim[1],a.z],goal.focus,l);
 p.eye=[aim[0]+length*sin(yaw),aim[1]+y,aim[2]+length*cos(yaw)];
 p.aim=aim;p.fov=line(open.fov,goal.fov,k)+2.417*sin(PI*k);
 return p
}
return {frame,approach,leave,pos,local,scale,berth,anchor}
}
W.reefRoute=soundings(false);
W.beaconRoute=soundings(true);
W.arriveOnReef=async(road,v)=>{
 const beacon=road.from==='lakeside';
 const {frame,approach,leave,pos,local,scale,anchor}=beacon?W.beaconRoute:W.reefRoute;
 const {land,guest,carrier,cam,cc,lens,root,terrain}=road;
 const opening=W.roadLens(land,road.story.kind,.5),speed=opening.speed,A=seat(v);
 const target={eye:local(A.eye),focus:local(A.focus),fov:A.fov};
 const {duration}=approach(1,speed),render=v.root.layer,mirror=v.reflection?.layer??render;
 let mounted=false,greeted=false,lastRipple=-10;
 const harbour=beacon?v.art.channel:v.art.sand;
 const wake=harbour.packet={x:anchor[0],z:anchor[2],speed:0};
 const moored=[];
 // The sail we saw under the arch on independent visits now has a
 // passenger. Never draw a duplicate across the departing wake.
 if(beacon)for(const {n} of v.moving)if(n.name==='Wind·回港的帆'||n.name==='Wind·帆影'){
  moored.push(n);n.active=false
 }
 function attach(){
  road.surface?.shoal(1);road.surface?.close();cam.enabled=false;
  root.setPosition(...anchor);root.setScale(scale,scale,scale);
  const shift=(n,unit)=>{n.layer=unit;for(const child of n.children)shift(child,unit)};
  shift(root,render);shift(carrier,mirror);
  for(const n of terrain.children){
   if(n===road.pool||n.name.startsWith('Wind·粼光 '))n.active=false;
   else if(n.name.includes('投影'))n.active=false;
   else n.layer=mirror
  }
  mounted=true
 }
 const dash=(p,active)=>{
  const {t,travel:pivot,rot,speed,progress}=p;
  carrier.setPosition(...pivot);carrier.setRotationFromEuler(...rot);
  for(const run of road.anim)run(p);
  guest.frame(t,speed,progress);
  road.offset=progress;
  if(active){
   const {eye,aim,fov}=p;
   if(!mounted){
    lens.setPosition(...eye);lens.lookAt(new cc.Vec3(...aim));
    cam.fov=fov;cam.camera?.update(true);
    road.surface?.draw(p)
   }
   shoot(v,pos(eye),pos(aim),fov)
  }
  if(mounted){
   const [x,,z]=pos(pivot);
   wake.x=x;wake.z=z;wake.speed=speed*scale
  }
  if(!beacon&&mounted&&speed>.23&&t-lastRipple>.119){
   const [x,,z]=pos(pivot);
   for(const side of [-1,1])v.tideField?.excite(x-.871,z+side*.513,.211*clip(speed/3.25),v.clock,true);
   lastRipple=t
  }
 };
 cam.enabled=true;
 await road.move(v,'harbour',duration*1000,u=>{
  road.march=.5+.5*u;
  const {dt,s,d}=approach(u,speed);
  const p=frame(opening,{...target,u},opening.t+dt,d,s);
  if(!mounted&&u>.347)attach();
  if(!mounted)road.surface?.shoal(clip((u-.019)/.318));
  dash(p,true);
  if(u>.794&&!greeted){
   const crab=v.art.sand?.greeter;
   // The same crab a child can touch lifts its claw on recognition.
   if(crab)crab.touch(crab.x,crab.z,v.clock);
   window.__windHost?.sceneAccent?.(beacon?'coast':'atoll',beacon?-.16:.146);
   greeted=true
  }
 });
 root.name=beacon?'Wind·过风铃桥的归帆':'Wind·从洞口来的明轮船';root.setParent(v.root,false);
 const start=v.clock,boardTime=opening.t+duration;
 let launch=-1,done=false;
 road.parked=true;
 const release=()=>{
  if(done)return;
  done=true;harbour.packet=null;road.parked=false;v.platform=null;road.dispose();
  for(const n of moored)if(n.isValid)n.active=true
 };
 v.platform={release,update(now,state){
  if(done)return;
  if(beacon){
   const t=boardTime+now-start;
   const p=frame(opening,null,t,approach(1,speed).d,0);
   if(launch<0&&state.hit>0){launch=now;harbour.reply=now}
   // The little boat stays in the navigable gap on the left of the
   // rocks. The wind in its blue bell answers the first catch.
   p.rot[1]+=2.7*sin((now-start)*.607);
   dash(p,false);
   if(launch>=0&&road.bell){
    const k=now-launch;
    road.bell.setRotationFromEuler(0,0,7*sin(t*3.24)+26*sin(k*10.16)*Math.exp(-1.873*k))
   }
   return
  }
  if(launch===-1&&state.hit>0)launch=now+.128;
  const elapsed=now-start;
  const {s,d}=leave(launch<0?0:max(0,now-launch));
  const p=frame(opening,null,boardTime+elapsed,d,s);
  dash(p,false);
  if(pos(p.travel)[0]>10.26)release()
 }};
 v.setLens(0)
};
})(window.WindSpace);
