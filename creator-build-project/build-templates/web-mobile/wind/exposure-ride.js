/* The view out on the water becomes the negative inside a field camera.
 * A single offscreen exposure. No screenshot, CPU readback or file.
 * A skipped shot or a cold entry uses the miniature already on the back. */
(function(W){
'use strict';
const {sin,cos,min,max}=Math;
const {Bridge,seat,shoot}=W.JourneyBridge;
const {ease}=W.breakfast;
const glass=W.plateSight;
const mix=(a,b,q)=>a+(b-a)*q,blend=(a,b,q)=>a.map((v,i)=>mix(v,b[i],q));
const fromStand=({pos:[x,y,z],scale:r,yaw:a},[u,v,w])=>
 [x+r*(u*cos(a)+w*sin(a)),y+r*v,z+r*(w*cos(a)-u*sin(a))];
function reveal(rig,to,q,ratio){
 const stop=glass.dolly(min(1,q*1.958),ratio);
 const a=ease(.261,1,q),b=ease(.287,.972,q);
 const eye=fromStand(rig,stop.eye),focus=fromStand(rig,stop.focus);
 // Do not let the elbow of the tripod pass in front of the window.
 const pos=blend(eye,to.eye,a);
 pos[1]+=.583*sin(Math.PI*a);
 return {pos,at:blend(focus,to.focus,b),fov:mix(stop.fov,to.fov,a)}
}
class Exposure extends Bridge{
 constructor(v,to){
  super(v,to,'glass-plate');
  const c=v.cam.camera;
  this.ratio=c.width/c.height;this.height=c.height;
  this.capture=null;this.exposed=false;this.mounted=false;this.last=null
 }
 async depart(v){
  const s=v.art.summer,first=seat(v),o=s.shipFrame(v.clock);
  let coast=glass.onward(0);
  s.exposure=()=>coast;
  await this.move(v,'far-bank',glass.seconds*1000,u=>{
   coast=glass.onward(u);
   const f=s.shipFrame(v.clock),b=glass.follow(first,o,f,u,this.ratio);
   shoot(v,b.pos,b.at,b.fov);
   this.last=[f.x,f.y,f.z];this.speed=coast.speed
  });
  if(this.fast||!v.running)return;
  const b=glass.negative(s.shipFrame(v.clock),this.ratio);
  this.capture=glass.target(this,v,b,this.height);
  try{
   this.capture.shoot();
   // The clock and visibility follow the game. The old scene and its
   // planar mirror must stay alive until the exposure is actually drawn.
   let frames=0;
   while(!this.capture.ready&&v.running&&!this.fast&&frames++<6){
    if(!await v.tween(18,()=>shoot(v,b.pos,b.at,b.fov)))return
   }
   this.exposed=this.capture.ready;
   if(!this.fast&&!this.exposed)throw Error('底片未成像')
  }finally{this.capture.close()}
 }
 async arrive(v){
  const s=v.art.summer,rig=s.tripod,to=seat(v);
  if(this.exposed&&this.capture){
   // Transfer ownership, not pixels. The old lens must not dispose of
   // a texture that is still being displayed on the emulsion.
   const tex=this.capture.tex,i=this.own.indexOf(tex);
   if(i<0||!rig||this.mounted)throw Error('底片已移交');
   this.own.splice(i,1);
   v.own(tex);s.installPrint(v,tex);this.mounted=true
  }
  if(!this.fast)window.__windHost?.sceneAccent?.('darkroom',-.247);
  s.revealing=true;
  try{
   await this.move(v,'ground-glass',2640,u=>{
    s.reveal=u;
    const q=reveal(rig,to,u,this.ratio);
    shoot(v,q.pos,q.at,q.fov)
   })
  }finally{s.revealing=false;s.reveal=1}
  v.setLens(0)
 }
 note(){return {...super.note(),goods:'daisies+2',ship:this.last,speed:this.speed,exposed:this.exposed,printed:this.mounted}}
 dispose(){this.capture?.close();this.capture=null;super.dispose()}
}
W.ferryPhoto=(v,to)=>new Exposure(v,to);
W.exposurePath={fromStand,reveal};
})(window.WindSpace);
