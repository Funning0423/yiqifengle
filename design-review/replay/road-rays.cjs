'use strict';
// Pose and seam cross-check. Uses original triangles, without WebGL or any
// texture readback. The road must be out of view at both endpoints and
// a continuous face must hide the far camera at the midpoint.
const A=require('node:assert/strict'),local=require('node:fs').existsSync(__dirname+'/../client/wind/landscape.js'),lib=local?'../client/wind/':'./';
global.window=global;
for(const file of ['landscape','skiff-propulsion','pilot','gondola','rides','waygoods','waylands','passage','way-platform','way-harbour','way-close','lake-route','upper-terminal','cable-approach','ways'])require(lib+file+'.js');
const W=WindSpace;
const {sin,cos,abs,PI,max,min,hypot,tan,floor,ceil}=Math;
const {chapters}=require(local?'../campaign/catalog.json':'./catalog.json');
const dot=([a,b,c],[x,y,z])=>a*x+b*y+c*z;
const dif=(a,b)=>a.map((x,i)=>x-b[i]);
const norm=a=>a.map(x=>x/hypot(...a));
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
function frame(c,w=390,h=844){
 const z=norm(dif(c.aim,c.eye)),x=norm(cross(z,[0,1,0])),y=cross(x,z),f=.5*h/tan(c.fov*PI/360);
 return (a,b,d)=>{
  const v=dif([a,b,d],c.eye),p=dot(v,z);
  return [.5*w+f*dot(v,x)/p,.5*h-f*dot(v,y)/p,p]
 }
}
function ends(land,kind){
 let m=[0,0],points=[[],[]];
 for(const i of [0,1]){
  const cam=W.roadLens(land,kind,i),q=frame(cam);
  for(const g of land.parts){
   if(g.run)continue;
   const a=g.positions;let seen=0;
   for(let j=0;j<a.length;j+=3){
    const [x,y,z]=q(a[j],a[j+1],a[j+2]);
    if(z>.072&&x>=0&&x<=390&&y<=844&&y>=0)seen++
   }
   if(seen){m[i]+=seen;points[i].push(g.name)}
  }
 }
 return {m,points}
}

function coverage(land,kind,t,w=390,h=844){
 const cam=land.localCamera||W.roadLens(land,kind,t),q=frame(cam,w,h);
 const g=land.parts[0],a=g.positions,points=[];
 const cover=new Uint8Array(w*h);
 for(let i=0;i<a.length;i+=3)points.push(q(a[i],a[i+1],a[i+2]));
 for(let i=0;i<g.indices.length;i+=3){
  const [x,y,z]=points[g.indices[i]],[u,v,s]=points[g.indices[i+1]],[r,l,f]=points[g.indices[i+2]];
  if(min(z,s,f)<.072)continue;
  const delta=(v-l)*(x-r)+(r-u)*(y-l);if(abs(delta)<1e-7)continue;
  const left=max(0,floor(min(x,u,r))),right=min(w,ceil(max(x,u,r)));
  const bottom=max(0,floor(min(y,v,l))),top=min(h,ceil(max(y,v,l)));
  for(let j=bottom;j<top;j++)for(let k=left;k<right;k++){
   const m=((v-l)*(k+.5-r)+(r-u)*(j+.5-l))/delta;
   const n=((l-y)*(k+.5-r)+(x-r)*(j+.5-l))/delta;
   if(m>=-1e-7&&n>=-1e-7&&m+n<1.0000001){
    if(g.transparent){
     const a=g.colors[4*g.indices[i]+3],b=g.colors[4*g.indices[i+1]+3],c=g.colors[4*g.indices[i+2]+3];
     // Perspective-correct opacity, including the transparent edge of the high bank.
     const opacity=(a*m/z+b*n/s+c*(1-m-n)/f)/(m/z+n/s+(1-m-n)/f);
     if(opacity<.99999)continue
    }
    cover[j*w+k]=1
   }
  }
 }
 const misses=w*h-cover.reduce((s,v)=>s+v,0);
 return misses
}

const issues=[],totals={covered:0,endpoints:0,total:0,terminals:0,launchFrames:0,berths:0,bell:0};const restrict=process.argv[2];
for(const [i,k] of [{id:'lakeside'},...chapters].entries()){
 const p=i?W.roadLetters[k.id]:W.lakeSailing;if(!p||restrict&&k.id!==restrict)continue;
 A.equal(p.to,chapters[i].id);
 const ride=W.journeyRide(p.kind),land=W.channelGeometry(p,ride);
 const off=ends(land,p.kind);totals.endpoints+=2;
 const misses=[.491,.5,.509].map(t=>coverage(land,p.kind,t));totals.covered+=3;
 if(misses.some(Boolean)||off.m.some(Boolean))issues.push({place:p.from,misses,...off});
 // The island port turns away from the handoff almost immediately.
 // Test the wider 16:9 frustum as well as both sides of the actual cut.
 if(p.from==='lakeside')for(const t of [.465,.478,.485,.491,.5,.509,.515,.522,.535]){
  const holes=coverage(land,p.kind,t,320,568);
  if(holes)issues.push({place:p.from,t,holes,width:320})
 }
 const obj=W.makeLading(p,ride);
 let tail=[];
 if(p.kind==='lift'){
  const stop=W.hillStop(p,ride),r=W.cableTravel(land,stop,p.to);
  const begin=r.approach(0),end=r.approach(1);
  const same=(a,b)=>A(a.length===b.length&&a.every((x,i)=>abs(x-b[i])<1e-6),p.to+' '+a+' vs '+b);
  // From the view on the last playable board, start at rest. Joining
// the arrival camera is also a velocity/pendulum phase handoff.
const cam={focus:[0,.52,-3.6],eye:[-2.7,5.6,12],fov:43};
const departure=W.uphillView(p,r,land,cam);
const first=departure.crossing(0),head=departure.crossing(1);
same(departure.world(first.eye),cam.eye);
same(departure.world(first.aim),cam.focus);same([first.fov,first.speed],[cam.fov,0]);
for(const k of ['eye','aim','travel','rot']){
 same(begin[k],r.open[k]);same(head[k],begin[k])
}
same([head.speed,head.fov,head.progress,head.t],[begin.speed,begin.fov,begin.progress,begin.t]);
let speed=0;
for(let i=0;i<=230;i++){
 const q=departure.crossing(i/230);
 A([...q.eye,...q.aim,...q.rot,...q.travel,q.fov].every(Number.isFinite));
 A(q.speed>=speed-1e-6);speed=q.speed;totals.launchFrames++
}
  same([begin.speed,begin.fov,begin.progress],[r.open.speed,r.open.fov,r.open.progress]);
  same(end.travel,[r.X,r.Y,0]);same(end.rot,[0,0,0]);same([end.speed],[0]);
  let rear=-1;
  for(let i=0;i<=100;i++){
   const q=r.approach(i/100),d=q.travel[0];A(d+1e-8>=rear);rear=d;
   same([land.height(d)],[q.travel[1]]);
   const b=W.deliveryArmPath(obj.attachment,stop.drop,i/100);
   if(i===0)same(b,obj.attachment);
   if(i===100)same(b,stop.drop);
   if(b[2]>.92&&b[2]<1.15)A(abs(b[0])<.026&&b[1]<-2.49&&b[1]>-3.1);
  }
  tail=stop.parts;totals.terminals++
 }
 if(land.shallows){
  const r=p.from==='lakeside'?W.beaconRoute:W.reefRoute;
  const start=W.roadLens(land,p.kind,.5);
  const goal={eye:[13,21,26],focus:[9,3,7],fov:43};
  if(p.from==='lakeside'){
   for(const pitch of [45,54,64,75,85]){
    const a=PI*pitch/180,z=[0,0,12],eye=[0,39*sin(a),12+39*cos(a)];
    const o=W.leaveInlet(land,{position:eye,target:z,fovVerticalDeg:30});
    const first=o.approach(0),last=o.approach(1);
    A(hypot(...dif(o.world(first.eye),eye))<1e-6);
    A(hypot(...dif(o.world(first.aim),z))<1e-6);
    A(first.fov===30&&first.lift===0&&last.shoal===0&&last.lift===1);
    for(const k of ['travel','rot','aim','eye'])A(hypot(...dif(last[k],start[k]))<1e-6);
    for(const k of ['speed','progress','t','fov'])A(abs(last[k]-start[k])<1e-6);
    let prior=-1;
    for(let i=0;i<=160;i++){
     const active=o.approach(i/160);
     A(active.lift>=prior&&active.lift<=1);prior=active.lift;
     A([...active.eye,...active.aim,...active.travel,active.t,active.fov].every(Number.isFinite));
     totals.bell++;
    }
   }
  }
  for(const u of [0,1]){
   const {s,d,dt}=r.approach(u,start.speed),q=r.frame(start,{...goal,u},start.t+dt,d,s);
   A(hypot(...q.eye.map((n,j)=>n-(u?goal:start).eye[j]))<1e-7);
   if(u)A(abs(r.pos(q.travel)[0]-r.berth)<1e-7&&abs(q.speed)<1e-7);
  }
  totals.berths++
 }
 for(const g of [...land.parts,...ride.parts,obj.g,obj.load,...tail]){
  A(g.positions.length&&g.positions.length<3*65535);A(g.positions.every(Number.isFinite));A(g.colors.every(Number.isFinite));
  A(g.indices.every(q=>q>=0&&q<g.positions.length/3))
 }
 totals.total++
}
// Physical occluders used by the short turns live on the same
// projection on both sides. Test every pixel of the central draw.
let ordinal=18;
totals.turns=0;
for(const c of chapters)for(let i=1;i<=c.count;i++){
 ordinal++;
 if(i===1||c.id==='bakehouse'||restrict&&c.id!==restrict)continue;
 const {piece,route,f}=W.localTurnProfile;
 const p=piece(c.id,ordinal,i);A(p,'No short path in '+c.id);
 const maps=[p.g,p.loose];
 for(const g of maps){
  A(g.indices.length&&g.positions.length<3*65535);
  A(g.positions.every(Number.isFinite)&&g.colors.every(Number.isFinite));
  A(g.indices.every(j=>j>=0&&j<g.positions.length/3))
 }
 const m=route(p,.5),camera={eye:[0,0,-m.z],aim:[0,0,0],fov:f};
 const holes=coverage({parts:[p.g],localCamera:camera},p.kind,.5);
 if(holes>0)issues.push({number:ordinal,kind:p.kind,holes});
 totals.turns++
}
console.log(JSON.stringify({totals,issues}));
if(issues.length&&local)process.exitCode=1;
