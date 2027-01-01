/* A print pinned to the model ship becomes the working sail on the
 * canal. Follow its actual transformed ink, including both the heel of
 * the toy ship and the flutter of the live one. No screen-space wipe. */
(function(W){
'use strict';
const {Bridge,seat,shoot}=W.JourneyBridge;
const {PI,cos,sin,exp,log,hypot,max}=Math;
const C=W.caisson,H=W.liftBoat,S=W.liftSequence,B=W.contactBook,P=W.studioPaper;
const ease=W.breakfast.ease,rad=PI/180;
const mix=(a,b,t)=>a+(b-a)*t;
const add=(x,y)=>x.map((v,i)=>v+y[i]),sub=(x,y)=>x.map((v,i)=>v-y[i]);
const scale=(x,a)=>x.map(v=>a*v),unit=x=>scale(x,1/max(1e-7,hypot(...x)));
const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const up=[0,1,0],frame=34.1,target=[B.ship[0]+B.width*.5+B.wheel[0],-.129,0],distance=1.36;
// Pick the local print surface, not the centre of its wooden carrier.
const local=(p,small)=>small?[P.postal*p[0],P.postal*(p[2]+P.back),-P.postal*p[1]]:scale(p,H.scale);
function face(point){
 const aim=point(target);
 const eye=point(add(target,[0,0,distance]));
 const roll=unit(sub(point(add(target,up)),aim));
 return {eye,aim,roll}
}
function reference(v,small){
 const label=small?'Wind·剧场 · 纸帆 0':'Wind·水梯 · 从前一幕带来的帆 0';
 const leaf=v.moving.find(g=>g.n.name===label)?.n;
 if(!leaf)throw Error('没有找到第一片帆 '+label);
 const V=v.cc.Vec3,p=new V,q=new V;
 return ()=>face(x=>{
  const b=local(x,small);p.set(...b);
  V.transformMat4(q,p,leaf.worldMatrix);
  return [q.x,q.y,q.z]
 })
}
// Interpolate apparent scale. At the end, the pupil and the point of
// focus move with the same piece of paper, even if the boat rocks.
function depart(a,b,t){
 const pan=ease(0,.486,t),roll=ease(.244,.959,t),u=ease(.021,.949,t);
 const aim=blend(a.focus,b.aim,pan);
 const p=sub(a.eye,a.focus),q=sub(b.eye,b.aim);
 const r=exp(mix(log(hypot(...p)),log(hypot(...q)),u));
 const dir=unit(blend(unit(p),unit(q),ease(.062,.867,t)));
 return [add(aim,scale(dir,r)),aim,mix(a.fov,frame,u),unit(blend(up,b.roll,roll))]
}
const berth=t=>mix(C.start,S.jetty,ease(.137,.872,t));
function sailing(t){
 const inlet=berth(t),boat=H.pose(C.shot(0),inlet,0);
 const rise=ease(.609,.962,t),arc=ease(.093,.715,t);
 const focus=add(boat.p,[-.376*(1-arc),1.141+.192*arc+.914*rise,-1.479*arc]);
 const eye=add(boat.p,[.194-2.081*arc,1.881+2.341*arc+3.677*rise,5.641+3.677*arc+5.745*rise]);
 return {inlet,eye,focus}
}
function arrive(a,b,t){
 const q=sailing(t),u=ease(.022,.518,t),land=ease(.664,1,t);
 const p=sub(b.eye,b.aim),v=sub(q.eye,q.focus);
 const r=exp(mix(log(hypot(...p)),log(hypot(...v)),u));
 const aim=blend(b.aim,q.focus,u);
 const dir=unit(blend(unit(p),unit(v),ease(.026,.37,t)));
 const eye=add(aim,scale(dir,r));
 // Clear the flowering box on the inside of the bend before pulling
 // astern. This vanishes at the two print poses and at the wharf.
 const jib=ease(0.191,0.425,t)*(1-ease(0.425,0.836,t));
 eye[0]+=1.032*jib;eye[1]+=2.812*jib;
 return [blend(eye,a.eye,land),blend(aim,a.focus,land),mix(mix(frame,44.397,u),a.fov,land),unit(blend(b.roll,up,u))]
}
class PassSail extends Bridge{
 constructor(v,to){super(v,to,'paper-lock')}
 note(){
  const summer=this.view?.art?.summer;
  return {...super.note(),goods:'two-sails',face:this.print,
    inlet:summer?.inlet,hull:summer?.launch?.p}
 }
 async depart(v){
  const a=seat(v),surface=reference(v,true);
  await this.move(v,'on-the-yard',2397,t=>{const d=surface();this.print=d.aim;shoot(v,...depart(a,d,t))})
 }
 async arrive(v){
  const a=seat(v),surface=reference(v,false),s=v.art.summer;
  const set=t=>{
   s.entry=berth(t);s.step(v.clock,v.state);
   // During entry the helm owns the hull clock. Update its parent and
   // both pieces of cloth before reading the matrix for this exact frame.
   for(const {n,run}of v.moving)if(n.name==='Wind·水梯 · 走出小剧场的船'||n.name.startsWith('Wind·水梯 · 从前一幕带来的帆'))run(n,v.clock,v.state)
  };
  const pose=t=>{
   set(t);s.daylight?.(ease(.023,.392,t));
   const d=surface();this.print=d.aim;shoot(v,...arrive(a,d,t))
  };
  try{
   pose(0);let played=false;
   await this.move(v,'in-the-channel',4783,t=>{
    pose(t);
    if(!played&&t>.413&&!this.fast){
     played=true;window.__windHost?.sceneAccent?.('boatlift',-.342)
    }
   })
  }finally{s.entry=null;s.daylight?.(1);s.step(v.clock,v.state)}
 }
}
W.passSail=(v,to)=>new PassSail(v,to);
W.sailLens=Object.freeze({face,local,reference,berth,depart,sailing,arrive,target,distance,frame});
})(window.WindSpace);
