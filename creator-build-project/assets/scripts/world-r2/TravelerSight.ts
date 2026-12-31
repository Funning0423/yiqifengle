/**
 * Keep the authored nod, but take out a large glance baked into the idle
 * pose shared by the end of the approach and the start of the door reach.
 * Per-sample, after layer blending, no history to lose on a seek or resume.
 * This is local to the fitting. The seated gaze lives on the crown.
 */
import {Node,Quat,Vec3} from 'cc';

function smooth(x:number){x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
export function guideSight(actor:Node,head?:Node){
 if(!head || head.parent?.name!=='neck'||head.parent.parent?.name!=='chest')return;
 const neck=head.parent;
 const {atan2,tanh,cos,sin}=Math;
 const inv=new Quat(),body=new Quat(),q=new Quat(),roll=new Quat();
 const face=new Vec3(),side=new Vec3(),up=new Vec3();
 const aboutUp=(joint:Node,angle:number)=>{
  const a=angle*.5;
  q.set(0,sin(a),0,cos(a));
  // Apply the turn in the actor's frame, then return to the joint.
  Quat.multiply(body,inv,joint.worldRotation);
  Quat.multiply(body,q,body);
  Quat.multiply(q,actor.worldRotation,body);
  joint.setWorldRotation(q);
 };
 return (clip:string,time:number,duration:number)=>{
  if(clip==='sit_hold')return;
  Quat.invert(inv,actor.worldRotation);
  Quat.multiply(body,inv,head.worldRotation);
  Vec3.transformQuat(face,face.set(0,0,1),body);
  Vec3.transformQuat(side,side.set(1,0,0),body);
  Vec3.transformQuat(up,up.set(0,1,0),body);
  const yaw=atan2(face.x,face.z),bank=atan2(side.y,up.y);
  // Softer turns toward the handle, with enough room to glance down
  // and back on the opposite side before sitting.
  // Reduce only the part borrowed from idle. A saturating clamp here
  // looks smooth in stills but leaves one rapid turn as yaw crosses 0.
  const t=Math.max(0,time),left=duration-t;
  let w=1;
  if(clip==='walk_start')w=1-smooth((t-.144)/.307);
  else if(clip==='walk_loop')w=0;
  else if(clip.startsWith('walk_stop'))w=1-smooth((left-.43)/.345);
  else if(clip==='stand_up')w=smooth(t/.29);
  else if(clip==='sit_down')w=1-smooth((t-.36)/.69);
  else if(clip==='door_reach')w=1-.38*smooth((Math.min(t,left)-.157)/.284);
  else if(!clip.startsWith('walk_turn')&&clip!=='idle_breathing_loop')w=0;
  let turn=-.785*w*yaw,tilt=.172*tanh(bank/.172)-bank,nod=0;
  if(clip==='sit_down'){
   // As she tips her weight forward, follow the hands with the eyes.
   // A level head here used to counter-roll against the chest by 65°.
   const enter=smooth(t/.113),rest=1-smooth((t-.73)/.38);
   const lean=smooth(t/.34)*(1-smooth((t-.49)/.53));
   const pitch=atan2(-face.y,Math.hypot(face.x,face.z));
   const glance=.21-.30*smooth(t/.41)-.052*lean+.096*smooth((t-.6)/.42);
   turn+=(glance-yaw-turn)*enter*rest;
   tilt+=(.046*lean-bank-tilt)*enter*rest;
   nod=(.156+.295*lean-pitch)*enter*rest;
  }
  // Share the correction across the two links. Their combined movement
  // is exactly the same as a single yaw around the actor's vertical.
  aboutUp(neck,.335*turn);
  aboutUp(head,.665*turn);
  if(nod){
   // Rotate about the horizontal axis of sight, independent of ear tilt.
   const s=sin(nod*.5);
   roll.set(s*cos(bank),-s*sin(bank),0,cos(nod*.5));
   Quat.multiply(q,head.rotation,roll);
   head.setRotation(q);
  }
  roll.set(0,0,sin(tilt*.5),cos(tilt*.5));
  Quat.multiply(q,head.rotation,roll);
  head.setRotation(q);
 };
}
