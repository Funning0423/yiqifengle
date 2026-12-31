import {isValid,Node,Quat,SkinnedMeshRenderer,Vec3} from 'cc';
import {reducedMotion} from '../ui/UiPrefs';

/** Contact plane measured on env_island_main, along the sandy run from
 * (3.4,8.60) to (3.009,9.473). The deck, turtle and path stay clear.
 * Both hops have a brief planted phase. No relative offset is accumulated. */
const eased=(v:number)=>{const k=Math.max(0,Math.min(1,v));return k*k*(3-2*k)};
export const gullStep=(time:number)=>{
 const t=Math.max(0,Math.min(1,time));
 const u=t<.5?(t-.063)/.38:(t-.553)/.365;
 const a=Math.max(0,Math.min(1,u));
 // Mostly ballistic over the sand, with two frames to soften each footfall.
 const along=.5*((t>=.5?1:0)+a+.12*(eased(a)-a));
 const y=along<=.5?-.155*2*along:-.155-.13*(2*along-1);
 return {x:-.391*along,y:y+.147*4*a*(1-a),z:.873*along};
};
export class ShoreGull {
 private outer:Node|null=null;
 private carrier:Node|null=null;
 private pivot:Node|null=null;
 private base=new Vec3();
 private mesh:SkinnedMeshRenderer|null=null;
 private silent=false;
 private elapsed=0;
 private wait=0;
 private heading=0;
 private resting:Vec3;
 private restRotation:Quat;
 private q=new Quat();
 private spin=new Quat();
 private mode:'rest'|'clear'|'return'='rest';
 constructor(private rig:Node){
  this.resting=rig.position.clone();
  this.restRotation=rig.rotation.clone();
 }
 static bind(body:Node|undefined){
  const rig=body?.parent;
  if(!rig||rig.name!=='env_anim_seagull_01_rig')return null;
  // Reject a differently baked pivot rather than shift a whole island.
  const p=rig.worldPosition;
  if(Math.hypot(p.x-3.4,p.z-8.6)>.06)return null;
  const bird=new ShoreGull(rig);
  // An imported baked idle clip keeps the entire island's skin palettes
  // in a single space. Do not reparent bones or edit its shared root.
  // The last transform belongs to this renderer alone. Mount a pivot and
  // a counter-offset so that rendering the rest pose remains the identity.
  const skin=body?.getComponent(SkinnedMeshRenderer),root=skin?.skinningRoot;
  if(skin&&root?.parent&&root!==rig){
   // Descendants of a baked animation skip world-transform updates.
   // A sibling uses the same island frame but remains a live transform.
   const shell=new Node('GullTideFrame'),center=new Node('SandGullStep'),frame=new Node('SandGullSkin');
   root.inverseTransformPoint(bird.base,p);
   root.parent.addChild(shell);
   shell.setRTS(root.rotation,root.position,root.scale);bird.outer=shell;
   shell.addChild(center);center.setPosition(bird.base);
   center.addChild(frame);frame.setPosition(-bird.base.x,-bird.base.y,-bird.base.z);
   bird.mesh=skin;bird.pivot=center;bird.carrier=frame;
  }
  return bird;
 }
 advance(dt:number,actor:Node|undefined,visible:boolean){
  if(!visible||!actor?.isValid||!actor.activeInHierarchy||!isValid(this.rig,true)||!Number.isFinite(dt)||dt<=0)return;
  if(this.mesh){
   const model=this.mesh.model,root=this.mesh.skinningRoot;
   if(!model||!root||!this.carrier?.isValid||!this.pivot?.isValid)return;
   if(root.hasChangedFlags&&this.outer?.isValid)this.outer.setRTS(root.rotation,root.position,root.scale);
   if(model.transform===root)model.transform=this.carrier;
   if(model.transform!==this.carrier)return;
  }
  const p=actor.worldPosition,d=Math.hypot(p.x-3.4,p.z-8.6);
  const delta=Math.min(.075,dt);
  if(this.mode==='rest'&&d>2.1)return;
  if(d<=2.1){
   if(this.mode!=='clear')this.silent=reducedMotion();
   if(this.elapsed===1&&this.heading===0){this.mode='clear';this.wait=0;return;}
   this.mode='clear';this.wait=0;this.heading=Math.max(0,this.heading-delta/.39)
  }else if(d>2.55&&this.mode==='clear'&&this.elapsed>=1){
   this.wait+=delta;
   if(this.wait>.72){this.mode='return';this.silent=reducedMotion()}
   else return;
  }else if(this.mode==='clear')this.wait=0;
  if(this.mode==='return'){
   if(this.elapsed>0)this.heading=Math.min(1,this.heading+delta/.46);
   else this.heading=Math.max(0,this.heading-delta/.61);
   if(this.heading===1)this.elapsed=Math.max(0,this.elapsed-delta/1.06);
   if(this.elapsed===0&&this.heading===0)this.mode='rest';
  }else if(this.mode==='clear'&&this.heading===0)this.elapsed=Math.min(1,this.elapsed+delta/.87);
  if(this.silent){this.heading=0;this.elapsed=this.mode==='clear'?1:0;if(!this.elapsed)this.mode='rest'}
  const m=gullStep(this.elapsed),o=this.resting;
  Quat.fromEuler(this.spin,0,178*eased(this.heading),0);
  if(this.pivot){
   this.pivot.setPosition(this.base.x+m.x,this.base.y+m.y,this.base.z+m.z);
   this.pivot.setRotation(this.spin);
   return;
  }
  this.rig.setPosition(o.x+m.x,o.y+m.y,o.z+m.z);
  Quat.multiply(this.q,this.spin,this.restRotation);
  this.rig.setRotation(this.q);
 }
 dispose(){
  if(this.pivot){
   const model=this.mesh?.model,root=this.mesh?.skinningRoot;
   if(model&&root&&model.transform===this.carrier)model.transform=root;
   if(this.outer?.isValid)this.outer.destroy();this.outer=null;
   this.carrier=null;this.pivot=null;this.mesh=null;return;
  }
  if(!isValid(this.rig,true))return;
  this.rig.setPosition(this.resting);this.rig.setRotation(this.restRotation);
 }
}
