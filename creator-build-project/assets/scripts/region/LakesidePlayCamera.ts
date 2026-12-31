import {Camera,Director,director,view,isValid,PipelineEventType,Vec3} from 'cc';
import {NativeDrawProof} from './NativeDrawProof';
import {kitProject} from '../ui/BoardKit';
import {applyCameraPose,type CameraPose} from '../world-r1/CameraPose';
import {LAKESIDE_BOARD_CAMERA} from './LakesideSceneData';
import {LakePlayLens,sameLakePose,LAKE_PLAY_FAILURE} from './LakesidePlayFit';

export const lakeBoardViewport=()=>typeof window!=='undefined'?{width:window.innerWidth,height:window.innerHeight}:view.getFrameSize();
/** The shipped 3.8.8 default custom pipeline (and the classic pipeline) emits BEGIN and END for each
 * render-camera passed to its scene/flow loop (not the Camera component). A frame
 * with no such pair never proves display. Other pipelines without this public
 * evidence are deliberately unsupported for native input. GPU pixels/device
 * presentation still need engine/device tests. */
export function createLakePlayCamera(c:Camera,layer:number,ownerVisible:()=>boolean):LakePlayLens{
  const valid=()=>isValid(c,true)&&isValid(c.node,true);
  const pipeline=director.root?.pipelineEvent;let handle=c.camera;
  if(!pipeline)throw Error(LAKE_PLAY_FAILURE);
  // A direct-build camera is under an inactive host until reveal. Camera.onLoad
  // creates its renderer handle then; pin the first actual identity, never a later replacement.
  const sameOwner=(requireHandle:boolean)=>{if(!valid()||director.root?.pipelineEvent!==pipeline)return false;
    const current=c.camera;if(!handle&&current)handle=current;return handle?current===handle:!requireHandle;};
  // RenderScene.Camera has independently writable node, projection, clip, layer and window.
  // Validating only CameraComponent getters authorizes moves on a stale render handle.
  // Use actual rendered VP (physical pixels, lower-left origin) against authored probes.
  const probes: [number,number,number][]=[[-3.3,.02,8.7],[3.3,.02,8.7],[-3.3,.02,15.3],[.55,1.5,12]];
  const world=probes.map(x=>new Vec3(...x)),out=new Vec3();
  let lastPose:CameraPose|null=null,lastW=0,lastH=0,expected:(ReturnType<typeof kitProject>)[]=[];
  const surfaceProof=new NativeDrawProof();
  const rendererMatches=(pose:CameraPose,w:number,h:number)=>{
    try {
    const r=handle,win=director.root?.mainWindow;
    if(!r||!win||!r.enabled||!r.scene||r.node!==c.node||r.scene!==c.node.scene?.renderScene||
       !win.swapchain||!surfaceProof.check(r)||r.window!==win||!win.cameras.includes(r)||r.projectionType!==Camera.ProjectionType.PERSPECTIVE||
       r.fovAxis!==Camera.FOVAxis.VERTICAL||r.nearClip!==LAKESIDE_BOARD_CAMERA.near||r.farClip!==LAKESIDE_BOARD_CAMERA.far||
       (r.visibility&layer)===0||Math.abs(r.fov-pose.fovVerticalDeg*Math.PI/180)>1e-6||!Number.isFinite(r.fov))return false;
    const v=r.viewport,rw=r.width,rh=r.height,even=(win.swapchain.surfaceTransform%2)===0;
    if(!v||v.x!==0||v.y!==0||v.width!==1||v.height!==1||!(rw>0&&rh>0&&w>0&&h>0)||
       rw!==(even?win.width:win.height)||rh!==(even?win.height:win.width)||
       !Number.isFinite(r.aspect)||Math.abs(r.aspect-rw/rh)>1e-5||Math.abs(rw/rh*h-w)>1||
       !r.position||!sameLakePose(pose,r.position,r.node.worldRotation,r.fov*180/Math.PI))return false;
    if(pose!==lastPose||w!==lastW||h!==lastH){lastPose=pose;lastW=w;lastH=h;
      const desired={position:pose.position,rotationXYZW:pose.rotation,fovVerticalDeg:pose.fovVerticalDeg};
      expected=probes.map(pt=>kitProject(desired,w,h,pt));}
    for(let i=0;i<world.length;i++){const e=expected[i];if(!e)return false;r.worldToScreen(out,world[i]);
      if(!Number.isFinite(out.x)||!Number.isFinite(out.y)||!Number.isFinite(out.z)||out.z<0||out.z>1||
          Math.abs(out.x*w/rw-e.x)>.8||Math.abs((1-out.y/rh)*h-e.y)>.8)return false;}
    return true;
    } catch {return false;} // An owner can be tearing down while the renderer is being inspected.
  };
  const lens=new LakePlayLens(p=>{
      if(!sameOwner(false)||!applyCameraPose(c,p,'lakeside.native-play-lens'))return false;
      // The reveal runs after draw. Creator clears transform flags directly
      // afterwards, before the camera would otherwise refresh its view matrix.
      // Changing the view is not proof of a draw. Require the original two frames.
      if(c.camera?.window)c.camera.update(true);
      return true;
    },
    (p,w,h)=>{if(!ownerVisible()||!sameOwner(true)||!c.enabledInHierarchy||!c.node.activeInHierarchy)return false;
      const v=lakeBoardViewport(),r=c.rect;return Math.max(240,v.width)===w&&Math.max(320,v.height)===h&&
        c.projection===Camera.ProjectionType.PERSPECTIVE&&c.fovAxis===Camera.FOVAxis.VERTICAL&&c.near===LAKESIDE_BOARD_CAMERA.near&&c.far===LAKESIDE_BOARD_CAMERA.far&&
        (c.visibility&layer)!==0&&!c.targetTexture&&r.x===0&&r.y===0&&r.width===1&&r.height===1&&sameLakePose(p,c.node.worldPosition,c.node.worldRotation,c.fov)&&rendererMatches(p,w,h);},()=>{sameOwner(true);return handle;},()=>surfaceProof.generation);
  const frameStart=()=>lens.beginFrame(),frameEnd=()=>lens.endFrame();
  const begin=(camera:unknown)=>{lens.cameraBegin(camera);};
  const end=(camera:unknown)=>{lens.cameraEnd(camera);};
  let stopLifecycle:()=>void=()=>{};
  const remove=()=>{for(const off of [()=>stopLifecycle(),()=>director.off(Director.EVENT_BEFORE_DRAW,frameStart),()=>director.off(Director.EVENT_AFTER_DRAW,frameEnd),
    ()=>pipeline.off(PipelineEventType.RENDER_CAMERA_BEGIN,begin),()=>pipeline.off(PipelineEventType.RENDER_CAMERA_END,end)])
      try{off();}catch(error){console.warn('lake camera event cleanup',String(error));}};
  lens.bindClock(remove);
  try{stopLifecycle=surfaceProof.watchGame(()=>lens.invalidateDraw());director.on(Director.EVENT_BEFORE_DRAW,frameStart);director.on(Director.EVENT_AFTER_DRAW,frameEnd);
      pipeline.on(PipelineEventType.RENDER_CAMERA_BEGIN,begin);pipeline.on(PipelineEventType.RENDER_CAMERA_END,end);}
  catch(error){lens.dispose();throw Error(LAKE_PLAY_FAILURE);}
  return lens;
}
