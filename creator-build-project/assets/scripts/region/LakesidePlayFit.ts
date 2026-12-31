import {INLET_BREATH} from './LakeCrossing';
import type {AuthoredPose} from '../world-r1/CameraPose';
type V3=[number,number,number];
import type {BoardLayout,SafeArea} from '../ui/BoardLayout';
export type LakePlayFit=Readonly<{pose:AuthoredPose;pitchDeg:number;minSquare:number;boardTop:number;boardBottom:number;waterEdge:number}>;
/** Native board-only play lens, independent of the arrival/travel camera.
 * Uses the existing BoardLayout safe area, toast, objectives and original bottom tool row.
 * A 44pt axis-aligned square belongs to one centre, not overlapping 44pt boxes.
 * For every competitor d, the nearest-centre half-space requires
 *  d·d >= 44*(abs(dx)+abs(dy)). This includes oblique and diagonal neighbours. */
export function fitLakePlayLens(g:BoardLayout,safe:SafeArea):LakePlayFit|null{
 const w=g.width,h=g.height;if(w>h||w<1||h<1)return null;
 const L=Math.max(8,safe.left+8),R=Math.min(w-8,w-safe.right-8),T=Math.max(g.plate.y+g.plate.height/2,g.toast.y+g.toast.height/2)+8,B=g.tools.y-Math.max(REF_TOOL_HALF,g.tools.size/2,g.tools.hit/2)-8;
 if(R-L<308||B-T<308)return null;
 // Keep the least steep pitch meeting the full-square, HUD and mesh-headroom tests.
 // Fixed normal 30° lower lens limit (not an orthographic rewrite).
 const rad=Math.PI/180,fov=30,f=.5*h/Math.tan(.5*fov*rad),width=R-L,A=3.85,eyeY=.02;
 for(let pitch=45;pitch<=85;pitch+=.5){const sn=Math.sin(rad*pitch),cs=Math.cos(rad*pitch);
  // Centre is horizontally centred (camera may shift for asymmetric real safe insets).
  const nearDepth=f*(2*A)/width+.005,D=nearDepth+A*cs+.77*sn;
  const ox=((L+R)/2-w/2)*(-nearDepth)/f;
  // For all corner volumes, solve the interval for a shared camera up offset.
  let minShift=-Infinity,maxShift=Infinity;
  for(const z of [-A,A])for(const y of [-.07,.79]){const dy=y-eyeY,depth=D-z*cs-dy*sn;
   minShift=Math.max(minShift,(T-h/2)*depth/f-z*sn+dy*cs);
   maxShift=Math.min(maxShift,(B-h/2)*depth/f-z*sn+dy*cs);}
  if(minShift>maxShift)continue;
  const shift=minShift+(maxShift-minShift)*.9,pos:V3=[ox,eyeY+sn*D+cs*shift,12+cs*D-sn*shift],target:V3=[ox,eyeY+cs*shift,12-sn*shift];
  const proj=(x:number,z:number,y:number)=>{const dy=y-eyeY,depth=D-z*cs-dy*sn;return {x:w/2+(x-ox)*f/depth,y:h/2+(sn*z-dy*cs+shift)*f/depth};};
  let top=Infinity,bot=-Infinity,edge=Infinity,good=true;
  for(const x of [-A,A])for(const z of [-A,A]){const p=proj(x,z,eyeY);top=Math.min(top,p.y);bot=Math.max(bot,p.y);edge=Math.min(edge,p.x,w-p.x);if(p.x<L-1e-6||p.x>R+1e-6)good=false;}
  if(!good)continue;
  const C=Array.from({length:49},(_,i)=>proj((i%7-3)*1.1,(Math.floor(i/7)-3)*1.1,eyeY));
  // All six authored GLBs are within 0.50m of their slot centre in XZ (rotated
  // piece bounds checked separately); verify top elevation of the visible silhouettes.
  for(let i=0;i<49&&good;i++)for(const dx of [-.50,.50])for(const dz of [-.50,.50])for(const y of [-.07,.79]){
   const q=proj((i%7-3)*1.1+dx,(Math.floor(i/7)-3)*1.1+dz,y);if(q.x<L||q.x>R||q.y<T||q.y>B)good=false;}
  if(!good)continue;
  let min=Infinity;
  for(let i=0;i<49;i++){const a=C[i];min=Math.min(min,2*(a.x-L),2*(R-a.x),2*(a.y-T),2*(B-a.y));
   for(let j=i+1;j<49;j++){const dx=C[j].x-a.x,dy=C[j].y-a.y;min=Math.min(min,(dx*dx+dy*dy)/(Math.abs(dx)+Math.abs(dy)));}}
  if(min>=44.05)return {pose:{position:pos,target,fovVerticalDeg:fov},pitchDeg:pitch,minSquare:min,boardTop:top,boardBottom:bot,waterEdge:edge};
 }
 return null;
}
// Keep the existing original 52pt reservation above the bottom tool row; don't
// optimize the frame by relocating/clipping the tray or pretending it is hidden.
const REF_TOOL_HALF=52;

/** One camera/grid clock per lake board lease. Resting horizon remains the original
 * arrival pose; no UI is interactive while the camera moves. The grid uses the
 * same exact pose that the engine writer accepted, never a parallel camera guess. */
import {blendLookAt,fromLookAt,type CameraPose} from '../world-r1/CameraPose';
import {kitProject,type KitGrid} from '../ui/BoardKit';
import {lakesideAlignedLookAt,lakesideScreenFrame} from './LakesideCameraLayout';
export const LAKE_FIT_REFUSAL='lake-readable-viewport-unavailable';
export const LAKE_PLAY_FAILURE='lake-play-presentation-failed';
// Verify the real camera, not just the last requested projection. A different camera
// writer, held/disabled camera or clipped viewport must not authorize a durable move.
type XYZ={x:number;y:number;z:number};type XYZW=XYZ&{w:number};
export function sameLakePose(p:CameraPose,v:XYZ,q:XYZW,fov:number){
  const close=(a:number,b:number,t:number)=>Number.isFinite(a)&&Math.abs(a-b)<=t;
  const sign=(q.x*p.rotation[0]+q.y*p.rotation[1]+q.z*p.rotation[2]+q.w*p.rotation[3])<0?-1:1;
  return close(v.x,p.position[0],.0002)&&close(v.y,p.position[1],.0002)&&close(v.z,p.position[2],.0002)&&
    [q.x,q.y,q.z,q.w].every((n,i)=>close(n*sign,p.rotation[i],.00001))&&close(fov,p.fovVerticalDeg,.0002);
}
import {SelectedDrawFrame} from './SelectedDrawFrame';
export class LakePlayLens {
  private fit:LakePlayFit|null=null;private scenic:AuthoredPose|null=null;private applied:CameraPose|null=null;
  private w=0;private h=0;private u=0;private retired=false;private disposed=false;private key='';
  private readonly draws:SelectedDrawFrame<CameraPose>;
  private stopClock:()=>void=()=>{};
  constructor(private write:(pose:CameraPose)=>boolean,private live:(pose:CameraPose,w:number,h:number)=>boolean,
    private owner:()=>unknown=()=>this, generation:()=>number=()=>0){
    this.draws=new SelectedDrawFrame(owner,()=>this.validPose()?this.applied:null,generation);
  }
  private departing=false;
  /** Loan only the selected, already-open camera to the crossing. Stop
   * certifying input immediately. A rollback re-applies the current layout
   * (even on resize) and requires fresh drawings before the next move. */
  castOff(){
   if(this.disposed||this.retired||this.departing||!this.fit||this.u<1||!this.applied)return null;
   const start=this.fit.pose;
   this.departing=true;
   this.invalidateDraw();this.applied=null;
   let done=false;
   return {start,
    sail:(position:V3,target:V3,fovVerticalDeg:number)=>{
     if(done||this.retired||this.disposed||!this.departing)return false;
     return this.write(fromLookAt({position,target,fovVerticalDeg}));
    },
    close:()=>{
     if(done)return;done=true;this.departing=false;
     if(!this.disposed&&!this.retired)this.put();
    }
   };
  }
  bindClock(stop:()=>void){this.stopClock=stop;}
  configure(g:BoardLayout,safe:SafeArea){
    const key=JSON.stringify([g.width,g.height,safe,g.plate.y,g.toast.y,g.tools.y,g.tools.size]);
    if(this.disposed||key===this.key)return;const first=this.key==='';this.key=key;this.w=g.width;this.h=g.height;
    this.scenic=lakesideAlignedLookAt(lakesideScreenFrame(this.w,this.h,safe));
    this.fit=fitLakePlayLens(g,safe);
    if(this.departing)return;
    try{this.put();}catch(error){
      // First mount fails before creating a provider if its camera cannot be set.
      // A later resize must not throw out of the UI event. Keep input withdrawn;
      // the visible pause/return remains operable with the saved attempt intact.
      if(first)throw error;console.warn('lake camera resize failed',String(error));
    }
  }
  get supported(){return !this.disposed&&this.fit!==null;}
  get ready(){return this.draws.inspect()&&this.supported&&!this.retired&&this.u===1;}
  get fraction(){return this.u;}
  private validPose(){return !this.disposed&&!!this.applied&&this.live(this.applied,this.w,this.h);}
  onDrawLost(fn:()=>void){return this.draws.onLost(fn);}
  invalidateDraw(){this.draws.invalidate();}
  beginFrame(){if(!this.disposed)this.draws.start();}
  cameraBegin(c:unknown=this.owner()){if(!this.disposed)this.draws.begin(c);}
  cameraEnd(c:unknown=this.owner()){if(!this.disposed)this.draws.end(c);}
  endFrame(){if(!this.disposed)this.draws.finish();}
  private across=false;
  private surface?:(u:number)=>void;
  onApproach(surface:(u:number)=>void){if(!this.disposed)this.surface=surface;}
  enterFromWater(){this.across=true;}
  private put(){if(!this.scenic||this.disposed)throw Error(LAKE_PLAY_FAILURE);
    // A return from the balloon still owns the whole landing shot. Between
    // neighbouring piers only finish the outward breath from the previous view.
    const near=this.fit?.pose;
    const start=this.across&&near?{...near,fovVerticalDeg:near.fovVerticalDeg+INLET_BREATH}:this.scenic;
    const p=blendLookAt(start,near||this.scenic,this.u,'easeInOutCubic');this.invalidateDraw();this.applied=null;
    if(!this.write(p))throw Error(LAKE_PLAY_FAILURE);this.applied=p;}
  stepOpen(dt:number){
    if(this.disposed||this.retired||this.departing||!this.fit)throw Error(LAKE_PLAY_FAILURE);
    if(this.u>=1)return this.ready;
    this.u=Math.min(1,this.u+Math.min(.05,Math.max(0,Number.isFinite(dt)?dt:0))/.40);this.surface?.(this.u);
    if(this.u>=1)this.surface=undefined;
    this.put();return false;
  }
  stepClose(dt:number){
    if(this.disposed||this.departing)throw Error(LAKE_PLAY_FAILURE);
    if(this.u>=1)this.across=false;
    this.retired=true;
    if(this.u<=0)return this.draws.inspect();
    this.u=Math.max(0,this.u-Math.min(.05,Math.max(0,Number.isFinite(dt)?dt:0))/.40);
    this.put();return false;
  }
  get grid():KitGrid|null{if(!this.applied||!this.w||!this.h||this.disposed)return null;
    const p=this.applied,pose={position:p.position,rotationXYZW:p.rotation,fovVerticalDeg:p.fovVerticalDeg};
    const project=(x:number,z:number)=>kitProject(pose,this.w,this.h,[x,.02,z]),centers=[],quads=[],widths=[];
    for(let i=0;i<49;i++){const x=(i%7-3)*1.1,z=12+(Math.floor(i/7)-3)*1.1;
      const c=project(x,z),q=[project(x-.55,z-.55),project(x+.55,z-.55),project(x+.55,z+.55),project(x-.55,z+.55)];
      if(!c||q.some(pt=>!pt))return null;centers.push(c);const v=q as NonNullable<typeof c>[];quads.push(v);widths.push(Math.hypot(v[1].x-v[0].x,v[1].y-v[0].y));}
    return {projected:true,centers,quads,pitch:widths.sort((a,b)=>a-b)[24]};
  }
  dispose(){this.disposed=true;this.surface=undefined;this.stopClock();this.stopClock=()=>{};this.invalidateDraw();this.applied=null;this.fit=null;this.scenic=null;}
}
