import {bgCamWant,bindCloseup} from './BgCamGate';
import {TideBedOwner} from './TideBedOwner';
import {isI4GardenSelection} from './I4GardenProjection';
import {Camera,Director,director,game,isValid,Layers,Node} from 'cc';
import type { LevelBackgroundFactory } from '../world-r2/LevelBackground';
import {mountGarden,I4OwnedNodes} from './I4GardenNative';
import {tidePrefab} from './TideCoveNative';
/** No reconstructed backdrop: retain the SAME live outdoor world, its authoritative day/night,
 * water, NPCs, dock, environment and lighting. The lease owns only a camera and the I4 garden meshes. */
export const createI4GardenBackground=(land:()=>Node|null,worldCamera:()=>Camera|null):LevelBackgroundFactory=>async({parent,selection,token})=>{
 const original=land(),wc=worldCamera(),scene=director.getScene(),bit=1<<20;if(!original||!wc||!scene||!isI4GardenSelection(selection)||!isValid(parent,true))throw Error('i4-native-live-island-owner-missing');
 if((wc.visibility&bit)||scene.getComponentsInChildren(Camera).some(c=>c.enabledInHierarchy&&(c.visibility&bit)))throw Error('i4-private-layer-in-use');
 // No cancellation callback may retire a half-constructed tree beforehand.
 // Defer release on the same synchronous construction stack, but retire
 // immediately during asynchronous bundle waits and published-lease lifetime.
 let dead=false,shown=false,busy=true,released=false,off=()=>{},mounted:ReturnType<typeof mountGarden>|null=null;
 const nodes=new I4OwnedNodes(),owned=new TideBedOwner();
 const check=()=>{token.check();if(dead||!owned.live)throw Error('retired I4 owner');};
 let unbind=()=>{};
 const tick=()=>{if(!dead&&shown)mounted?.tick(director.getDeltaTime());};
 const release=()=>{if(released)return;released=true;
  try{mounted?.dispose();}finally{mounted=null;try{nodes.close();}finally{owned.close();}}
 };
 const dispose=()=>{if(!dead){dead=true;try{off();unbind();director.off(Director.EVENT_BEFORE_UPDATE,tick);}finally{if(!busy)release();}}
  else if(!busy)release();
 };
 try{
  off=token.onCancel(dispose);check();
  const root=nodes.track(new Node('I4GardenNativeOwner'),scene);root.active=false;nodes.adopt(root,scene,check);
  const n=nodes.track(new Node('I4GardenBoardCamera'),root);nodes.adopt(n,root,check);const cam=n.addComponent(Camera);const worldMask=wc.visibility&~Layers.Enum.UI_2D;
  cam.projection=Camera.ProjectionType.PERSPECTIVE;cam.fovAxis=Camera.FOVAxis.VERTICAL;cam.visibility=worldMask|bit;cam.priority=44;cam.clearFlags=wc.clearFlags;cam.clearColor=wc.clearColor.clone();cam.far=wc.far;cam.near=wc.near;cam.enabled=false;
  busy=false;check();
  // Callback holds are owned only by this mount, even when delivery is late.
  const wait=async(key:string)=>{check();const p=await token.wait(tidePrefab(key,owned));check();return p;};
  const [fruit,rootSlots]=await Promise.all(['pieces','i4Garden'].map(wait));check();
  busy=true;try{mounted=mountGarden(selection.stageId,root,original,cam,fruit,rootSlots,worldMask,nodes,check);}finally{busy=false;}
  check();const lease=mounted;
  unbind=bindCloseup(cam,on=>{
   if(dead||shown===on)return;
   shown=on;lease.setVisible(on,wc);
  });
  director.on(Director.EVENT_BEFORE_UPDATE,tick);return {boardPresentation:lease.presentation,nativePick:lease.pick,frame(_p,layout){if(layout&&!dead)lease.frame(layout.width,layout.height);},
   setVisible(v){if(dead)return;root.active=v;bgCamWant(cam,v);},setPaused(v){if(!dead)lease.setPaused(v);},setFade(a){if(!dead&&a<=0)bgCamWant(cam,false);},
   diagnostics:()=>({renderer:'island-retained-live-I4-root-garden',...lease.diagnostics()}),dispose};
 }catch(e){busy=false;try{dispose();}catch(f){throw Error(String(e)+'; I4 owner cleanup: '+String(f));}throw e;}
};
