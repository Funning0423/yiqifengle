import {NativeFeed} from './NativeFeed';
import {reducedMotion} from '../ui/UiPrefs';
import {GatherPieces} from './GatherPieces';
import {dressStock,tokenPoses} from './StageKeepsakes';
import {portraitSeats} from './CovePortrait';
import {CovePulse} from './CovePulse';
import {managedBoardViewport} from '../ui/ManagedBoardViewport';
import {uiNightWeight} from '../ui/NightTint';
import {coveWaterline} from '../render/ShoreBreak';
import {Dune} from './Dune';
import {Surf} from './Surf';
import {sandShore,fruitFinish} from './CoveFinish';
import {TouchLift} from './TouchLift';
import {TideSandTrace} from './TideSandTrace';
import {ShoreCrab} from './ShoreCrab';
import type {TideBedOwner} from './TideBedOwner';
import {installRows} from './TideBedRows';
import {BufferAsset,AssetManager,Camera,director,Director,geometry,isValid,MeshRenderer,Node,Prefab,Quat,Vec3,assetManager,instantiate} from 'cc';
import {skyCellOwner} from './SkyCourtProjection';
import {NativeDrawProof} from './NativeDrawProof';
import {SelectedDrawFrame} from './SelectedDrawFrame';
import {TideCoveMotion} from './TideCoveMotion';
import {mainlineTide,tideGrid,tideLens,nativeTide} from './TideCoveProjection';
import {coveCentres,tidePoses as authored,tideCamera} from './TideCoveData';
import type {NativeBoardPresentation} from '../world-r2/LevelBackground';
const B='tide_native_review';
export const tidePrefab=(key:string,owner:TideBedOwner):Promise<Prefab>=>new Promise((yes,no)=>assetManager.loadBundle(B,(e,b:AssetManager.Bundle)=>{
 if(!owner.live){no(Error('retired tide owner'));return;}
 if(e||!b){no(e||Error('field diagnostic bundle missing'));return;}
 b.loadDir(key,Prefab,(e2,x:Prefab[])=>{if(Array.isArray(x))for(const a of x)if(a)owner.receive(a);if(!owner.live||e2||!Array.isArray(x)||x.length!==1||!x[0])no(e2||Error('field requires one imported prefab under '+key));else yes(x[0]);});}));
const key=(stage:string)=>'level-'+stage.slice(-2),alive=(n:any)=>!!n&&isValid(n,true);
const eq=(a:number,b:number)=>Number.isFinite(a)&&Math.abs(a-b)<2e-5;
const renderer=(n:Node)=>{const a=n.getComponentsInChildren(MeshRenderer);if(a.length!==1||!a[0].mesh||!a[0].sharedMaterials.length||a[0].sharedMaterials.some(m=>!m))throw Error('invalid field material/mesh '+n.name);return a[0];};
const all=(root:Node)=>{const a=[root];for(let i=0;i<a.length;i++)a.push(...a[i].children);return a;};
const install=(p:Prefab,parent:Node,layer:number)=>{const n=instantiate(p);parent.addChild(n);for(const a of all(n))a.layer=layer;return n;};
const same=(a:any,b:any)=>Array.isArray(a)&&Array.isArray(b)&&a.length===49&&b.length===49&&a.every((t,i)=>t?.id===b[i]?.id&&t?.type===b[i]?.type&&t?.special===b[i]?.special);
export function mountCove(stage:string,rig:Node,land:Node,cam:Camera,crops:Prefab,beds:BufferAsset[],shore:Prefab,water:Prefab,worldMask:number){
 const introBeach=mainlineTide(stage);
 if(!introBeach&&!nativeTide(stage))throw Error('invalid tide stage');
 const hold=new Node('TideNativePlayfield');hold.layer=1<<20;rig.addChild(hold);const layer=hold.layer;
 let dead=false,shown=false,paused=true,attempt='',raw:(()=>any)|null=null,stable:any=null,board:any=null,visibleToken='',w=0,h=0,generation=0;
 const disposers:Array<()=>void>=[];let motion:TideCoveMotion|null=null;
 const destroy=()=>{if(dead)return;dead=true;for(const f of disposers.splice(0).reverse())f();hold.active=false;hold.destroy();motion=null;};
 try{
 const ground=install(shore,hold,layer),waterNode=install(water,hold,layer),shoreFinish=sandShore(renderer(all(ground).find(n=>n.name==='TideOuterShore')!),disposers,introBeach),fieldNode=installRows(beds,hold,layer,shoreFinish.mat,disposers),lib=install(crops,hold,layer);lib.active=false;
 const owner=new Map<Node,number>(),bedList=all(fieldNode),waterList=all(waterNode),forms=all(lib),find=(ns:Node[],id:string)=>{const a=ns.filter(n=>n.name===id);if(a.length!==1)throw Error('missing/duplicate coast asset '+id);return renderer(a[0]);};
 const types=Array.from({length:6},(_,i)=>find(forms,'TidePieceSource_'+i)),waterLanes=Array.from({length:7},(_,i)=>find(waterList,'TideWaterLane_'+i));
 const themed=introBeach&&dressStock('beach',types,disposers);
 const fruitGrade=themed?null:fruitFinish(types,disposers,introBeach);
 const viewport=managedBoardViewport(),track=tideCamera[viewport.width===402&&viewport.height===874?1:0];
 const tidePoses=introBeach?(themed?tokenPoses:portraitSeats)(coveCentres,track[track.length-1],false):authored;
 const shores=[find(all(ground),'TideOuterShore'),find(all(ground),'TideContactSwash')];for(const l of waterLanes){if(l.mesh!.struct.morph?.targetNames?.join('|')!=='wave')throw Error('Missing native shoreline wave');}
 const terrain=Array.from({length:49},(_,i)=>Array.from({length:6},(_,t)=>{const r=find(bedList,'TideBed_'+('0'+i).slice(-2)+'_'+t);r.node.active=false;owner.set(r.node,i);return r;}));
 const bedMeshes=terrain.map(row=>row.map(r=>r.mesh)),bedMats=terrain.map(row=>row.map(r=>r.sharedMaterials.slice()));
 const selectedBeds=new Int8Array(49).fill(-1),shells=new Map<number,Node>();let entry=0,entryPose:{position:Vec3,rotation:Quat,fov:number}|null=null;
 const sand=new TideSandTrace(hold,i=>bedMeshes[i][selectedBeds[i]]??null);
 disposers.push(()=>sand.dispose());
 const dune=new Dune(hold,introBeach);
 disposers.push(()=>dune.dispose());
 const surf=new Surf(hold,introBeach);
 disposers.push(()=>surf.dispose());
 const crab=stage==='mainline-01'?new ShoreCrab(hold):null;
 if(crab)disposers.push(()=>crab.dispose());
 const environment=land.getComponentsInChildren(MeshRenderer),envSource=(name:string)=>environment.find(r=>r.node.name===name);
 // The flyover camera sits inside this tall palm. Return its original
 // layer together with the regular shore decorations as soon as we leave.
 const sea=envSource('env_sea_surface'),house=envSource('env_lighthouse_ext');if(!sea||!house)throw Error('live source sea/lighthouse must exist; never substitute a painted backdrop');
 // The close shore owns its own foam. The broad island wash runs diagonally
 // through the old beach and would otherwise wash out half the sand beds.
 const backgroundOnly=new Set(['beach_palm_tall','env_beach_shells_starfish_v22']);
 if(introBeach)backgroundOnly.add('fx_shore_foam');
 const outside=all(director.getScene()!).filter(n=>backgroundOnly.has(n.name)&&n.getComponent(MeshRenderer));
 const landLayers=outside.map(n=>n.layer);
 const closeup=(on:boolean)=>{if(sea)coveWaterline(sea.node,hold,on);outside.forEach((n,i)=>{if(alive(n))n.layer=on?(1<<19):landLayers[i];});};
 disposers.push(()=>closeup(false));
 for(const r of waterLanes)r.node.active=false;const waveActive=Array(7).fill(false);
 const actors=Array.from({length:49},(_,i)=>{const n=new Node('TidePiece-'+i);hold.addChild(n);n.layer=layer;const r=n.addComponent(MeshRenderer);
  const tags=Array.from({length:2},(_,j)=>{const t=new Node('MechanismSprig-'+j);t.layer=layer;n.addChild(t);const rr=t.addComponent(MeshRenderer);rr.mesh=types[4].mesh;rr.sharedMaterials=types[4].sharedMaterials.slice();t.active=false;return t;});
  n.active=false;return {n,r,tags,id:-1,cell:-1,type:-1,special:''};});
 const feed=introBeach?new NativeFeed(reducedMotion,track===tideCamera[1]?12.052:12.264):undefined;
 const pulse=introBeach?(()=>{
  const n=new Node('CoveDew');n.layer=layer;hold.addChild(n);
  const p=new CovePulse(n,coveCentres,tidePoses,actors,false,feed);disposers.push(()=>p.dispose());return p;
 })():null;
 const sink={
  seat(i:number,id:number,t:number,cell:number,p:number[],s:string|null){if(pulse)pulse.dirty=true;const a=actors[i],r=a.r;const ownerChanged=a.cell!==cell,first=!a.n.active;a.id=id;a.cell=cell;
   if(first)a.n.active=true;
   if(a.type!==t){
    a.type=t;r.mesh=types[t].mesh;const mats=types[t].sharedMaterials;
    r.sharedMaterials=mats.slice();
    for(let j=0;j<mats.length;j++)r.setSharedMaterial(mats[j],j,true);
   }if(first||ownerChanged){owner.set(r.node,cell);for(const k of a.tags)owner.set(k,cell);}
   if(a.special!==(s||'')){a.special=s||'';a.tags.forEach((n,j)=>{n.active=!!s;const d=j?.18:-.18;n.setPosition(s==='column'?0:d,.22,s==='row'?0:d);n.setScale(.19,s==='bomb'||s==='color'?.39:.24,.19);});}
   a.n.setPosition(p[0],p[1],p[2]);a.n.setRotation(new Quat(p[3],p[4],p[5],p[6]));a.n.setScale(p[7],p[7],p[7]);a.n.active=true;},
  off(i:number){if(pulse)pulse.dirty=true;const a=actors[i];a.n.active=false;a.id=-1;},
  bed(i:number,t:number){if(selectedBeds[i]===t)return;if(selectedBeds[i]>=0)terrain[i][selectedBeds[i]].node.active=false;terrain[i][t].node.active=true;selectedBeds[i]=t;sand.changed(i);},
  wave(i:number,amp:number){surf.wave(i,amp);const r=waterLanes[i];r.node.active=waveActive[i]=amp>0;if(!r.node.active)return;const original=sea!.getSharedMaterial(0);if(!original)throw Error('live tide surface material missing');if(r.getSharedMaterial(0)!==original)r.setSharedMaterial(original,0);r.setWeights([amp],0);},
  shell(i:number,progress:number,layers:number,done:boolean){if(!Number.isInteger(i)||i<0||i>=49)return;let n=shells.get(i);if(!n){n=new Node('TideLayerShell_'+i);hold.addChild(n);n.layer=layer;const r=n.addComponent(MeshRenderer);r.mesh=types[5].mesh;r.sharedMaterials=types[5].sharedMaterials.slice();owner.set(n,i);shells.set(i,n);}const p=coveCentres[i];n.setPosition(p[0]+.085,p[1]+.004,p[2]-.075);n.setRotationFromEuler(-progress*22,32,0);n.setScale(.067,.05+.009*Math.max(0,layers-progress),.067);n.active=!done;}
 };
 motion=new TideCoveMotion(sink,tidePoses,feed);
 const events=director.root?.pipelineEvent,proof=new NativeDrawProof(),scratch=new Vec3(),wp=new Vec3(),origin=new Vec3(),ray=new geometry.Ray();
 const lift=new TouchLift();
 const gather=new GatherPieces(actors.map(a=>a.n),()=>pulse?.refreshContacts());disposers.push(()=>gather.reset());
 const shapeOK=(b:any)=>{if(!Array.isArray(b)||b.length!==49)return false;const seen=new Set<number>();for(const a of actors){if(!a.n.active)continue;
  const t=b[a.cell],p=tidePoses[a.cell]?.[a.type];if(!t||!p||t.id!==a.id||t.type!==a.type||(t.special||'')!==a.special||seen.has(a.cell)||a.n.parent!==hold||!alive(a.n)||a.n.layer!==layer||!a.r.enabled||a.r.mesh!==types[a.type].mesh||a.r.sharedMaterials.length!==types[a.type].sharedMaterials.length||a.r.sharedMaterials.some((m,i)=>m!==types[a.type].sharedMaterials[i]))return false;
  const v=lift.pose(a.n),q=a.n.rotation,s=a.n.scale;if(!eq(v.x,p[0])||!eq(v.y,p[1])||!eq(v.z,p[2])||!eq(Math.abs(q.x*p[3]+q.y*p[4]+q.z*p[5]+q.w*p[6]),1)||![s.x,s.y,s.z].every(x=>eq(x,p[7])))return false;seen.add(a.cell);}
  return seen.size===b.filter(Boolean).length&&seen.size>0;};
 const renderers=()=>actors.filter(a=>a.n.active).map(a=>a.r);
 let lastReason="not-started";const surfaceOK=()=>{const c=cam.camera,win=director.root?.mainWindow,pose=tideLens(w,h);const ready=[!dead,shown,!!board,!!pose,!!c,cam.enabledInHierarchy,cam.node.activeInHierarchy,hold.activeInHierarchy,!!win,!!events,events===director.root?.pipelineEvent,!!c&&proof.check(c),cam.visibility===(layer|worldMask),!cam.targetTexture,c?.width>0,c?.height>0,!!c&&Math.abs(c.width/c.height*h-w)<=1,!!pose&&eq(cam.fov,pose.fovVerticalDeg),cam.node.parent===rig,entry>=1,!!c?.scene,fieldNode.activeInHierarchy,land.activeInHierarchy];if(ready.some(ok=>!ok)){lastReason='surface-'+ready.map((v,i)=>v?'':i).filter(String).join(',');return false;}
  const grid=gridCache;if(!grid){lastReason="grid";return false;}
  const models=new Set(c.scene.models);const drawable=(r:MeshRenderer)=>{const m=r.model;return !!m&&r.enabledInHierarchy&&m.enabled&&m.inited&&m.scene===c.scene&&models.has(m)&&m.node===r.node&&!!m.subModels.length&&m.subModels.every(z=>z.subMesh&&z.inputAssembler&&z.passes?.length)&&!c.scene.isCulledByLod(c,m);};
  lastReason="environment";if(!drawable(sea!)||!drawable(house!)||!waterLanes.every((r,i)=>r.node.active===waveActive[i]&&(!waveActive[i]||drawable(r)))||!shores.every(drawable)||!terrain.every((rs,i)=>selectedBeds[i]>=0&&rs[selectedBeds[i]].mesh===bedMeshes[i][selectedBeds[i]]&&rs[selectedBeds[i]].sharedMaterials.length===bedMats[i][selectedBeds[i]].length&&rs[selectedBeds[i]].sharedMaterials.every((m,j)=>m===bedMats[i][selectedBeds[i]][j])&&drawable(rs[selectedBeds[i]])&&rs.every((r,t)=>r.node.active===(selectedBeds[i]===t)))||!renderers().every(drawable))return false;
  for(const i of [0,6,24,42,48]){const p=coveCentres[i];origin.set(p[0],p[1],p[2]);Vec3.transformMat4(wp,origin,hold.worldMatrix);c.worldToScreen(scratch,wp);
   if(!Number.isFinite(scratch.z)||scratch.z<0||scratch.z>1||Math.abs(scratch.x*w/c.width-grid.centers[i].x)>.8||Math.abs((1-scratch.y/c.height)*h-grid.centers[i].y)>.8){lastReason='projection-'+[i,scratch.z,scratch.x*w/c.width,(1-scratch.y/c.height)*h,grid.centers[i].x,grid.centers[i].y,cam.node.position.x,cam.node.position.y,cam.node.position.z,cam.node.rotation.x,cam.node.rotation.w].join('/');return false;}}
  const result=!!visibleToken||shapeOK(board);lastReason=result?"ready":"piece-shape";return result;};
 let gridCache:ReturnType<typeof tideGrid>=null;
 const selected=new SelectedDrawFrame(()=>cam.camera,()=>surfaceOK()?hold:null,()=>generation+proof.generation);
 const revoke=()=>{generation++;selected.invalidate();};
 const on=(bus:any,k:any,f:any)=>{bus.on(k,f);disposers.push(()=>bus.off(k,f));};
 let drew=0,started=false;if(events){on(events,'render-camera-begin',(c:unknown)=>{started=c===cam.camera&&shown&&hold.activeInHierarchy&&proof.check(cam.camera);});on(events,'render-camera-end',(c:unknown)=>{if(started&&c===cam.camera&&shown&&proof.check(cam.camera))drew=Math.max(drew,entry);started=false;});on(events,'render-camera-begin',(c:unknown)=>selected.begin(c));on(events,'render-camera-end',(c:unknown)=>selected.end(c));on(director,Director.EVENT_BEFORE_DRAW,()=>selected.start());on(director,Director.EVENT_AFTER_DRAW,()=>selected.finish());disposers.push(proof.watchGame(revoke));}
 function tick(dt:number){if(dead||!shown||!Number.isFinite(dt)||dt<=0)return;if(entry<1){entry=Math.min(1,entry+Math.min(.08,dt)/1.60);applyPose(entry);}if(!paused){motion?.tick(dt);sand.tick(dt);surf.tick(dt);if(entry>=.98)crab?.tick(dt);}
  if(pulse){
   const night=uiNightWeight();fruitGrade?.(night);shoreFinish.grade(night);dune.grade(night);
   pulse.tick(paused?0:dt,night);
  }
 }
 function applyPose(u:number){const p=tideLens(w,h,u);if(!p)return;const pos=new Vec3(...p.position),q=new Quat(...p.rotationXYZW);let fov=p.fovVerticalDeg;if(entryPose&&u<.28){const t=u/.28,k=t*t*(3-2*t);Vec3.lerp(pos,entryPose.position,pos,k);Quat.slerp(q,entryPose.rotation,q,k);fov+= (entryPose.fov-fov)*(1-k);}cam.node.setWorldPosition(pos);cam.node.setWorldRotation(q);cam.fov=fov;}
 const matches=(s:any)=>{const a=raw?.();return !!a&&s.provider===(introBeach?'mainline-v33':'regional-r05')&&a.provider===s.provider&&a.active?.stageId===stage&&s.active?.stageId===stage&&a.active.attemptId===s.active.attemptId&&s.state===a.state&&!a.hidden&&!s.hidden&&!a.readOnly&&!s.readOnly&&(s.visual?.token??null)===(a.visual?.token??null);};
 const presentedDraw=()=>!dead&&selected.inspect();
 const presentation:NativeBoardPresentation={
  gesture(g){
   if(dead)return;
   if(!g){lift.release();pulse?.contact(null);sand.contact(null);crab?.contact(null);return;}
   if(g.attempt===attempt&&shown&&!paused&&!visibleToken&&stable&&matches(stable)){const source=actors.find(a=>a.cell===g.index&&a.n.active);if(lift.move(source?.n,g,Math.abs(coveCentres[1][0]-coveCentres[0][0])))pulse?.contact(g);sand.contact(g);crab?.contact(g);}
  },
  ownsAction(a){if(!Array.isArray(a)||!board||!gridCache)return false;
   const ids=a[0]==='swap'&&a.length===3?[a[1],a[2]]:(a[0]==='activate'||introBeach&&a[0]==='bomb')&&a.length===2?[a[1]]:a[0]==='tool'&&a.length===3?[a[2]]:a[0]==='tool'&&a.length===2?Array.from({length:49},(_,i)=>i):[];
   return ids.length>0&&ids.every(i=>{if(!Number.isInteger(i)||i<0||i>=49)return false;const p=coveCentres[i];origin.set(p[0],p[1],p[2]);Vec3.transformMat4(wp,origin,hold.worldMatrix);
    const c=cam.camera;c.worldToScreen(scratch,wp);c.screenPointToRay(ray,scratch.x,scratch.y);return traceRay()===i;});},
  entryDrawProgress:()=>drew,validateEntry(w,h){return !dead&&!!events&&!!tideGrid(w,h)&&alive(cam)&&alive(land)&&hold.parent===rig&&terrain.every(rs=>rs.every(r=>alive(r)&&!!r.mesh))&&types.every(r=>alive(r)&&!!r.mesh);},
  bindAuthority(f){raw=f;},atMotionEnd:()=>!dead&&shown&&!paused&&!!visibleToken&&raw?.()?.visual?.token===visibleToken&&!!motion?.reachedTarget&&presentedDraw(),presentedDraw,onDrawLost:fn=>selected.onLost(fn),
  canInput(id){const a=raw?.();return id===stage&&shown&&!paused&&!visibleToken&&!!stable&&matches(stable)&&a?.state==='run.ready'&&same(board,a.active.board)&&presentedDraw();},
  render(s){if(!matches(s)||dead)return;gather.begin(s);lift.release();pulse?.contact(null);const id=s.active.attemptId;if(id!==attempt){pulse?.reset();sand.clear();motion!.cancel(true);attempt=id;visibleToken='';stable=null;revoke();}
   if(!s.visual&&!same(s.active.board,raw!().active.board))return;board=s.active.board;stable=null;
   if(!s.visual){shoreFinish.moss(s.active.moss);motion!.stable(board,s.active.regionPieces,s.active.scene?.phase);if(s.state==='run.ready')stable=s;}
   else if(!visibleToken)motion!.sync(board);
   gather.finish(s);},
  start(v,s){const a=raw?.();if(dead||paused||!shown||!matches(s)||s.active.attemptId!==attempt||!v?.token||a?.visual?.token!==v.token||visibleToken)return;
   if(introBeach&&(!same(a.visual.beforeState?.board,s.active.board)||!same(a.visual.afterState?.board,a.visual.after)))throw Error('mainline visual frame mismatch');
   if(motion!.begin(a.visual,s.active.board)){pulse?.begin(a.visual);sand.contact(null);crab?.contact(null);stable=null;visibleToken=v.token;revoke();}},
  finish(t){if(!dead&&shown&&!paused&&t&&t===visibleToken&&raw?.()?.visual?.token===t&&motion!.finish(t)){visibleToken='';revoke();}},
  cancel(){lift.release();pulse?.reset();crab?.contact(null);if(!dead){sand.clear();stable=null;visibleToken='';motion!.cancel();revoke();}}
 };
 // Respect actual engine first-hit occluders; UI may only narrow the allowed receiver, never select under scenery.
 let firstHit="";const traceRay=()=>{let nearest=Infinity,cell=-1;firstHit="none";
  for(const m of cam.camera.scene.models){if(m.node?.name==='fx_shore_foam'||pulse?.owns(m.node)||dune.owns(m.node)||surf.owns(m.node)||sand.owns(m.node)||crab?.owns(m.node)||!m.enabled||!m.node?.activeInHierarchy||!(m.node.layer&(layer|worldMask))||cam.camera.scene.isCulledByLod(cam.camera,m))continue;
   const t=geometry.intersect.rayModel(ray,m,{distance:nearest,doubleSided:false,mode:geometry.ERaycastMode.CLOSEST});
   if(t>0&&t<nearest){nearest=t;firstHit=m.node.name;cell=owner.get(m.node)??-1;}}
  return cell;};
 const pick=(x:number,y:number)=>{if(!presentedDraw()||!Number.isFinite(x)||!Number.isFinite(y))return -1;cam.screenPointToRay(x,y,ray);if(!gridCache)return -1;const c=cam.camera;wp.set(ray.o.x+ray.d.x,ray.o.y+ray.d.y,ray.o.z+ray.d.z);c.worldToScreen(scratch,wp);
  const expected=skyCellOwner(gridCache,scratch.x*w/c.width,(1-scratch.y/c.height)*h),physical=traceRay();return expected===physical?physical:-1;};
 return {presentation,pick,tick,frame(width:number,height:number){w=width;h=height;gridCache=tideGrid(w,h);revoke();applyPose(entry);},
 setVisible(v:boolean,source?:Camera){if(v&&!shown&&source&&entry===0)entryPose={position:source.node.worldPosition.clone(),rotation:source.node.worldRotation.clone(),fov:source.fov};shown=v;closeup(v);revoke();if(!v)presentation.cancel();applyPose(entry);},setPaused(v:boolean){paused=v;if(v)presentation.cancel();},
 diagnostics:()=>({stage,sand:sand.status(),crab:crab?.status(),lastReason,firstHit,installed:actors.filter(x=>x.n.active).length,receivers:waterLanes.length,ground:selectedBeds.filter(x=>x>=0).length,entrance:entry,cameraReady:selected.certifiedTwice,art:'C69-geometric-import-not-art-accepted',previousScreenArt:false}),dispose:destroy};
 }catch(e){destroy();throw e;}
}
