import {bgCamWant,bindCloseup} from './BgCamGate';
import {TideBedOwner} from './TideBedOwner';
import {tideBedRow} from './TideBedRows';
import {BufferAsset,Camera,Director,director,game,isValid,Layers,Node,Prefab} from 'cc';
import type { LevelBackgroundFactory } from '../world-r2/LevelBackground';
import {mainlineTide,nativeTide,tideGrid} from './TideCoveProjection';
import {managedBoardViewport} from '../ui/ManagedBoardViewport';
import {tidePrefab,mountCove} from './TideCoveNative';
/** No reconstructed backdrop: retain the SAME live outdoor world, its authoritative day/night,
 * water, NPCs, dock, environment and lighting. The lease owns only a camera and the isolated sand-bank meshes. */
export const createIntroBeach=(land:()=>Node|null,worldCamera:()=>Camera|null,existing:LevelBackgroundFactory):LevelBackgroundFactory=>async context=>{
 const {selection,token}=context;
 if(selection.provider!=='mainline'||!mainlineTide(selection.stageId))return existing(context);
 const {width,height}=managedBoardViewport();
 if(!tideGrid(width,height))return existing(context);
 // Choose once, before constructing the persistent controller. No swapping
 // backgrounds under a live board or switching the saved provider to R5.
 let candidate:Awaited<ReturnType<LevelBackgroundFactory>>=null;
 try{
  candidate=await createTideCoveBackground(land,worldCamera)(context);token.check();
  const now=managedBoardViewport();
  if(candidate?.boardPresentation?.validateEntry?.(now.width,now.height))return candidate;
 }catch(error){token.check();console.warn('[Tide] Intro beach unavailable',String(error));}
 candidate?.dispose();token.check();return existing(context);
};
export const createTideCoveBackground=(land:()=>Node|null,worldCamera:()=>Camera|null):LevelBackgroundFactory=>async({parent,selection,token})=>{
 const original=land(),wc=worldCamera(),scene=director.getScene(),bit=1<<20;if(!original||!wc||!scene||!((selection.provider==='r5'&&nativeTide(selection.stageId))||(selection.provider==='mainline'&&mainlineTide(selection.stageId)))||!isValid(parent,true))throw Error('tide-native-live-island-owner-missing');
 if((wc.visibility&bit)||scene.getComponentsInChildren(Camera).some(c=>c.enabledInHierarchy&&(c.visibility&bit)))throw Error('tide-private-layer-in-use');
 const root=new Node('TideCoveNativeOwner');scene.addChild(root);root.active=false;let dead=false,shown=false,off=()=>{},mounted:ReturnType<typeof mountCove>|null=null;const owned=new TideBedOwner();
 const n=new Node('TideCoveBoardCamera');root.addChild(n);const cam=n.addComponent(Camera);const worldMask=wc.visibility&~Layers.Enum.UI_2D;
 cam.projection=Camera.ProjectionType.PERSPECTIVE;cam.fovAxis=Camera.FOVAxis.VERTICAL;cam.visibility=worldMask|bit;cam.priority=44;cam.clearFlags=wc.clearFlags;cam.clearColor=wc.clearColor.clone();cam.far=wc.far;cam.near=wc.near;cam.enabled=false;
 let unbind=()=>{};
 const tick=()=>{if(!dead&&shown)mounted?.tick(director.getDeltaTime());};
 const dispose=()=>{if(dead)return;dead=true;off();unbind();director.off(Director.EVENT_BEFORE_UPDATE,tick);mounted?.dispose();mounted=null;if(isValid(root,true)){cam.enabled=false;root.active=false;root.destroy();}owned.close();};
 off=token.onCancel(dispose);try{
  token.check();
  const wait=async(key:string)=>{const p=await token.wait(tidePrefab(key,owned));token.check();if(dead)throw Error('late tide prefab');return p;};
  const row=async(i:number):Promise<BufferAsset>=>{const a=await token.wait(tideBedRow(i,owned));token.check();if(dead)throw Error('late tide row');return a;};
  const [fruit,beds,shore,water]=await Promise.all([wait('pieces'),Promise.all(Array.from({length:7},(_,i)=>row(i))),wait('shore'),wait('water')]);token.check();mounted=mountCove(selection.stageId,root,original,cam,fruit,beds,shore,water,worldMask);const lease=mounted;
  unbind=bindCloseup(cam,on=>{
   if(dead||shown===on)return;
   shown=on;lease.setVisible(on,wc);
  });
  director.on(Director.EVENT_BEFORE_UPDATE,tick);return {boardPresentation:lease.presentation,nativePick:lease.pick,frame(_p,layout){if(layout&&!dead)lease.frame(layout.width,layout.height);},
   setVisible(v){if(dead)return;root.active=v;bgCamWant(cam,v);},setPaused(v){if(!dead)lease.setPaused(v);},setFade(a){if(!dead&&a<=0)bgCamWant(cam,false);},
   diagnostics:()=>({renderer:'island-retained-live-tide-cove',...lease.diagnostics()}),dispose};
 }catch(e){dispose();throw e;}
};
