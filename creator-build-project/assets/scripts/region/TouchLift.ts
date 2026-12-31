import {Node,Vec3,isValid} from 'cc';
import type {BoardGesture} from '../world-r2/LevelBackground';
/** Elastic displacement of the actual mesh. Only one owner may borrow this pose.
 * Source-cell picking remains on the native camera. A foreign transform invalidates
 * the draw check rather than being hidden by a gesture or reset on release. */
export class TouchLift {
 private n:Node|null=null;
 private start=new Vec3();private expected=new Vec3();private pointer=-1;
 private cell=-1;
 private matches(n:Node){
  const v=n.position,q=this.expected;
  return Math.abs(v.x-q.x)<.000006&&Math.abs(v.y-q.y)<.000006&&Math.abs(v.z-q.z)<.000006;
 }
 pose(n:Node){return n===this.n&&this.matches(n)?this.start:n.position;}
 release(){
  const n=this.n;
  if(n&&isValid(n,true)&&this.matches(n))n.setPosition(this.start);
  this.n=null;this.pointer=this.cell=-1;
 }
 move(n:Node|undefined,g:BoardGesture,pitch:number){
  if(!n||!isValid(n,true)||!n.activeInHierarchy||!Number.isFinite(g.dx+g.dy+pitch)||!(pitch>0))return false;
  if(this.n&&(n!==this.n||this.pointer!==g.pointer||this.cell!==g.index||!this.matches(n)))return false;
  if(!this.n){this.n=n;this.start.set(n.position);this.pointer=g.pointer;this.cell=g.index;}
  const d=Math.hypot(g.dx,g.dy),load=Math.tanh(d*2.65),s=pitch*load*.178/Math.max(.001,d);
  this.expected.set(this.start.x+g.dx*s,this.start.y+Math.min(.105,pitch*.164)*load,this.start.z+g.dy*s);
  n.setPosition(this.expected);return true;
 }
}
