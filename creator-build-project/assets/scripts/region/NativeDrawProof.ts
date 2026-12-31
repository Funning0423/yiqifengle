import {Camera,director,game,Game,Mat4,Vec3} from 'cc';
/** Source-side eligibility evidence only, never a pixel/driver fence.
 * RenderWindow.resize may replace framebuffer while leaving *every* other
 * pointer and both dimensions unchanged. A new object cannot inherit old draws. */
export class NativeDrawProof{
 private version=0;get generation(){return this.version;}
 watchGame(invalidate:()=>void){
  // Game.pause stops rendering; on web/minigame native pointer events can still arrive.
  // Its public pause/resume events also catch a silent pause+resume between frames.
  // Director.pause stops logic only and has no transition event; check its public
  // state at every eligibility sample, even if rendering continues.
  const pause=Game.EVENT_PAUSE,resume=Game.EVENT_RESUME;
  if(pause)game.on(pause,invalidate);if(resume)game.on(resume,invalidate);
  return ()=>{if(pause)game.off(pause,invalidate);if(resume)game.off(resume,invalidate);};
 }
 private win:object|null=null; private fb:object|null=null; private chain:object|null=null; private scene:object|null=null; private device:object|null=null;
 private ident=new Mat4(); private scale=new Mat4(); private view=new Mat4(); private proj=new Mat4(); private vp=new Mat4();
 private probe=new Vec3(); private world=new Vec3(); private pixel=new Vec3();
 private readonly fields=['m00','m01','m02','m03','m04','m05','m06','m07','m08','m09','m10','m11','m12','m13','m14','m15'] as const;
 check(c:Camera['camera']):boolean{
  const root=director.root,w=root?.mainWindow,d=root?.device,fb=w?.framebuffer,ch=w?.swapchain,scene=c?.scene;
  if(!c||!w||!fb||!ch||!d||!scene){if(this.win!==null)this.version++;this.win=this.fb=this.chain=this.scene=this.device=null;return false;}
  if(this.win!==w||this.fb!==fb||this.chain!==ch||this.scene!==scene||this.device!==d)this.version++;
  this.win=w;this.fb=fb;this.chain=ch;this.scene=scene;this.device=d;
  if(game.isPaused?.()||director.isPaused?.()||c.window!==w||!w.cameras.includes(c)||c.node?.scene?.renderScene!==scene)return false;
  const caps=d.capabilities,min=caps?.clipSpaceMinZ,sign=caps?.clipSpaceSignY,n=c.nearClip,f=c.farClip;
  if((min!==-1&&min!==0)||(sign!==1&&sign!==-1)||!Number.isFinite(n)||!Number.isFinite(f)||!(n>0&&f>n)||
     !Number.isInteger(ch.surfaceTransform)||ch.surfaceTransform<0||ch.surfaceTransform>3||!c.node)return false;
  // Independent of the submitted camera's cached view, projection and VP.
  // Matches Cocos 3.8.8 Camera.update: inverse current node transform with
  // node scale removed; native perspective convention, framebuffer orientation.
  const matrix=c.node.worldMatrix,sc=c.node.worldScale,live=c.matViewProj;
  if(!live||!sc||!Number.isFinite(sc.x)||!Number.isFinite(sc.y)||!Number.isFinite(sc.z)||sc.x<=0||sc.y<=0||sc.z<=0)return false;
  Mat4.invert(this.view,matrix);Mat4.scale(this.scale,this.ident,sc);Mat4.multiply(this.view,this.scale,this.view);
  Mat4.perspective(this.proj,c.fov,c.aspect,n,f,c.fovAxis===Camera.FOVAxis.VERTICAL,min,sign,ch.surfaceTransform);
  Mat4.multiply(this.vp,this.proj,this.view);
  for(const k of this.fields){const a=this.vp[k],b=live[k];if(!Number.isFinite(a)||!Number.isFinite(b)||Math.abs(a-b)>2e-6+3e-6*Math.abs(a))return false;}
  // Critical depth-row counterexample leaves x/y exactly correct. Verify the
  // SDK's actual worldToScreen z at two known optical-axis distances as well.
  for(let i=0;i<2;i++){const z=i===0?n+(f-n)*Math.min(.01,n/(f-n)) : f-(f-n)*.001;
   Vec3.transformMat4(this.world,this.probe.set(0,0,-z/sc.z),matrix);c.worldToScreen(this.pixel,this.world);
   const expect=.5*(1+(f-min*n)/(f-n)-(1-min)*f*n/((f-n)*z));
   if(!Number.isFinite(this.pixel.z)||Math.abs(this.pixel.z-expect)>.00005)return false;
  }
  return true;
 }
}
