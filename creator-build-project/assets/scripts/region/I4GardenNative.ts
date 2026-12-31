import {NativeFeed} from './NativeFeed';
import {reducedMotion} from '../ui/UiPrefs';
import {shoreUnder} from '../render/IslandLightAtlas';
import {GatherPieces} from './GatherPieces';
import {I4Plumeria} from './I4Plumeria';
import {dressStock,tokenPoses} from './StageKeepsakes';
import {fruitFinish} from './CoveFinish';
import {portraitSeats} from './CovePortrait';
import {CovePulse} from './CovePulse';
import {managedBoardViewport} from '../ui/ManagedBoardViewport';
import {uiNightWeight} from '../ui/NightTint';
import {TouchLift} from './TouchLift';
import {AssetManager,Camera,director,Director,geometry,isValid,Mat4,MeshRenderer,Node,Prefab,Quat,Vec3,assetManager,instantiate} from 'cc';
import {skyCellOwner} from './SkyCourtProjection';
import {NativeDrawProof} from './NativeDrawProof';
import {SelectedDrawFrame} from './SelectedDrawFrame';
import {GardenMotion} from './I4GardenMotion';
import {observeI4Garden,pinI4AuthoredGarden} from './I4RootGardenReceiver';
import {i4Grid,i4Lens,i4SoilOwner} from './I4GardenProjection';
import {centres as coveCentres,lenses} from './I4GardenData';
import type {NativeBoardPresentation} from '../world-r2/LevelBackground';
const key=(stage:string)=>'level-'+stage.slice(-2),alive=(n:any)=>!!n&&isValid(n,true);
const eq=(a:number,b:number)=>Number.isFinite(a)&&Math.abs(a-b)<2e-5;
const renderer=(n:Node)=>{const a=n.getComponentsInChildren(MeshRenderer);if(a.length!==1||!a[0].mesh||!a[0].sharedMaterials.length||a[0].sharedMaterials.some(m=>!m))throw Error('invalid field material/mesh '+n.name);return a[0];};
const all=(root:Node)=>{const a=[root];for(let i=0;i<a.length;i++)a.push(...a[i].children);return a;};
/** Cocos 3.8.8 Node.setParent assigns its parent pointer BEFORE emitting
 * PARENT_CHANGED and appending to children. A thrown listener can leave the
 * two inconsistent. _onPreDestroyBase likewise removes by children.indexOf,
 * so destroying/detaching that orphan without repairing it can remove -1
 * (the last real sibling). Track every locally created tree before any hook. */
export class I4OwnedNodes {
 private readonly created=new Map<Node,Node>();private closed=false;
 track(n:Node,parent:Node):Node{if(this.closed){if(isValid(n,true))n.destroy();throw Error('retired I4 mount tree');}this.created.set(n,parent);return n;}
 adopt(n:Node,parent:Node,check:()=>void):void{
  check();if(this.closed||this.created.get(n)!==parent||n.parent||parent.children.includes(n)||!isValid(parent,true))throw Error('invalid I4 initial adoption');
  parent.addChild(n);
  if(n.parent!==parent||!parent.children.includes(n))throw Error('incomplete I4 child adoption');
  check();
 }
 close():void{
  if(this.closed)return;this.closed=true;
  const rows=Array.from(this.created.entries()),local=new Set(rows.map(r=>r[0]));
  let failure:unknown=null;const remember=(e:unknown)=>{if(failure===null)failure=e;};
  // isValid(...,false) intentionally includes ToDestroy. A queued Cocos
  // parent still owns its actual child list until deferred destruction.
  // Restore ONLY our missing node at the end of its expected live list;
  // no events or sibling removal, and let the owned parent retire it once.
  // Never treat recovery as successful adoption or allow rendering again.
  for(const [n,expected] of rows){if(!isValid(n))continue;
   const p=n.parent;
   if(!p||p.children?.includes(n))continue;
   try{
    if(p!==expected||!isValid(p)||!Array.isArray(p.children))throw Error('unexpected I4 partial parent');
    p.children.push(n);
    if(!p.children.includes(n))throw Error('I4 child membership reconciliation failed');
    if(!local.has(p)||!isValid(n,true)){
     // An external root is not ours to destroy recursively. Restore membership
     // BEFORE public detach, so setParent cannot splice -1. SDK assigns null
     // first; if its listener throws again, remove exactly our appended node.
     try{n.parent=null;}catch(e){if(n.parent!==null)throw e;}
     if(n.parent!==null)throw Error('I4 partial external detach did not complete');
     const i=p.children.indexOf(n);if(i>=0)p.children.splice(i,1);
    }
   }catch(e){remember(e);}
  }
  // Schedule only the genuinely independent roots. A queued owned parent
  // (strict-invalid but still alive) covers its actual children at the end
  // of the frame. A detached donor/slot root has no parent to do so.
  const independent=rows.map(r=>r[0]).filter(n=>isValid(n,true)&&
   (!n.parent||!local.has(n.parent)||!isValid(n.parent)||!n.parent.children?.includes(n)));
  for(const n of independent){if(!isValid(n,true))continue;
   // If reconciliation was impossible, fail closed instead of a blind
   // destroy that could remove somebody else's child.
   if(n.parent&&!n.parent.children?.includes(n)){remember(Error('unsafe I4 orphan destruction refused'));continue;}
   try{n.destroy();}catch(e){remember(e);}
  }
  this.created.clear();if(failure!==null)throw failure;
 }
}
const same=(a:any,b:any)=>Array.isArray(a)&&Array.isArray(b)&&a.length===49&&b.length===49&&a.every((t,i)=>t?.id===b[i]?.id&&t?.type===b[i]?.type&&t?.special===b[i]?.special);
export function mountGarden(stage:string,rig:Node,land:Node,cam:Camera,crops:Prefab,slots:Prefab,worldMask:number,nodes:I4OwnedNodes,check:()=>void){
 if(stage!=='mainline-04')throw Error('invalid tide stage');
 check();const hold=nodes.track(new Node('I4RootGarden'),rig);hold.layer=1<<20;const layer=hold.layer;
 let dead=false,shown=false,paused=true,attempt='',raw:(()=>any)|null=null,stable:any=null,board:any=null,visibleToken='',w=0,h=0,generation=0;
 let garden:ReturnType<typeof observeI4Garden>|null=null;let rootHits=0,gardenNeedsRebind=false;const disposers:Array<()=>void>=[];let motion:GardenMotion|null=null;
 let gather:GatherPieces|undefined;
 const destroy=()=>{if(dead)return;dead=true;gather?.reset();
  try{for(const f of disposers.splice(0).reverse())f();garden?.dispose();}
  finally{garden=null;motion=null;nodes.close();}
 };
 try{
 nodes.adopt(hold,rig,check);
 // The original retained island model defines the authored coordinate frame,
 // even when its whole world origin has been relocated by the scene owner.
 hold.setWorldPosition(land.worldPosition);hold.setWorldRotation(land.worldRotation);
 check();const gardenRoot=nodes.track(instantiate(slots),hold);for(const n of all(gardenRoot))n.layer=layer;
 // Read authored resource identities while detached, and before any live scene
 // can change receiver transforms. Never recapture them during render/rebind.
 const authoredPins=pinI4AuthoredGarden(gardenRoot,layer);nodes.adopt(gardenRoot,hold,check);
 check();const lib=nodes.track(instantiate(crops),hold);for(const n of all(lib))n.layer=layer;lib.active=false;nodes.adopt(lib,hold,check);
 const owner=new Map<Node,number>(),forms=all(lib),types=Array.from({length:6},(_,i)=>{const nodes=forms.filter(n=>n.name==='TidePieceSource_'+i);if(nodes.length!==1)throw Error('I4 source piece missing');return renderer(nodes[0]);});
 const themed=dressStock('island',types,disposers);
 const fruitGrade=themed?null:fruitFinish(types,disposers,true);
 const viewport=managedBoardViewport();
 const tidePoses=(themed?tokenPoses:portraitSeats)(coveCentres,lenses[viewport.width===402&&viewport.height===874?1:0].eye,true);
 const roots=all(gardenRoot).filter(x=>/^I4_(Root|Sprout)_/.test(x.name));for(const n of roots)owner.set(n,Number(n.name.split('_')[2]));if(roots.length!==14)throw Error('I4 native root/flower count');
 let entry=0,entryPose:{position:Vec3,rotation:Quat,fov:number}|null=null;
 const environment=land.getComponentsInChildren(MeshRenderer);
 const groundOnly=new Set(environment.filter(r=>r.node.name==='env_island_main'||r.node.name==='env_beach_wet_sand_v22'));
 if(groundOnly.size<2)throw Error('Original I4 ground missing');const groundNodes=new Set(Array.from(groundOnly).map(r=>r.node));
 // The existing original island can be moved with the board. It must not
 // drift from the same authored soil, and a new absolute world pose loses
 // the old selected-camera certificate even when relative geometry is valid.
 const matKeys=['m00','m01','m02','m03','m04','m05','m06','m07','m08','m09','m10','m11','m12','m13','m14','m15'] as const;
 const matSame=(a:Mat4,b:Mat4)=>matKeys.every(k=>eq(a[k],b[k]));
 const boardInverse=new Mat4(),groundRelative=new Mat4(),anchorWorld=new Mat4();
 for(const k of matKeys)anchorWorld[k]=hold.worldMatrix[k];
 // Original source island GLB places both soil meshes directly under an
 // identity scene_root, with identity TRS. Never bless the current soil's
 // potentially damaged transform, including at the next scene mount.
 const soilBasis=new Mat4();
 const sceneAnchorOK=()=>{const m=hold.worldMatrix;
  if(!matSame(m,anchorWorld)){for(const k of matKeys)anchorWorld[k]=m[k];generation++;}
  Mat4.invert(boardInverse,m);
  for(const r of groundOnly){Mat4.multiply(groundRelative,boardInverse,r.node.worldMatrix);if(!matSame(groundRelative,soilBasis))return false;}
  return true;};
 const actors=Array.from({length:49},(_,i)=>{const n=nodes.track(new Node('I4Piece-'+i),hold);nodes.adopt(n,hold,check);n.layer=layer;const r=n.addComponent(MeshRenderer);
  const leaves:MeshRenderer[]=[], leafPose=new Float64Array(8);const tags=Array.from({length:2},(_,j)=>{const t=nodes.track(new Node('MechanismSprig-'+j),n);t.layer=layer;nodes.adopt(t,n,check);const rr=t.addComponent(MeshRenderer);rr.mesh=types[4].mesh;rr.sharedMaterials=types[4].sharedMaterials.slice();leaves.push(rr);t.active=false;return t;});
  n.active=false;return {n,r,tags,leaves,leafPose,id:-1,cell:-1,type:-1,special:''};});
 const detail=(name:string)=>{
  const n=nodes.track(new Node(name),hold);n.layer=layer;nodes.adopt(n,hold,check);return n;
 };
 const soil=environment.find(r=>r.node.name==='env_island_main')?.mesh;
 if(!soil)throw Error('Original I4 island mesh missing');
 const grove=new I4Plumeria(detail('GardenTerrace'),detail('GardenOuterClover'),soil);
 disposers.push(()=>grove.dispose());
 // The same shell set as the beach close-up also carries two starfish
 // across the garden path. Borrow its layer only during this close-up.
 const shells=environment.find(r=>r.node.name==='env_beach_shells_starfish_v22')?.node;
 const hiddenLayer=1<<19;
 let priorLayer:number|null=null;
 function gardenFocus(v:boolean){
  if(!shells||!alive(shells))return;
  if(v&&priorLayer===null){priorLayer=shells.layer;shells.layer=hiddenLayer;}
  else if(!v&&priorLayer!==null){if(shells.layer===hiddenLayer)shells.layer=priorLayer;priorLayer=null;}
 }
 disposers.push(()=>gardenFocus(false));
 const feed=new NativeFeed(reducedMotion);
 const pulse=new CovePulse(detail('GardenDew'),coveCentres,tidePoses,actors,true,feed);
 disposers.push(()=>pulse.dispose());
 const sink={
  seat(i:number,id:number,t:number,cell:number,p:number[],s:string|null){if(pulse)pulse.dirty=true;const a=actors[i],r=a.r;const ownerChanged=a.cell!==cell,first=!a.n.active;a.id=id;a.cell=cell;
   if(first)a.n.active=true;
   if(a.type!==t){
    a.type=t;r.mesh=types[t].mesh;const mats=types[t].sharedMaterials;
    r.sharedMaterials=mats.slice();
    for(let j=0;j<mats.length;j++)r.setSharedMaterial(mats[j],j,true);
   }if(first||ownerChanged){owner.set(r.node,cell);for(const k of a.tags)owner.set(k,cell);}
   if(a.special!==(s||'')){a.special=s||'';for(const n of a.tags)n.active=!!s;}
   if(s){const x=p[3],y=p[4],z=p[5],w=p[6],up=[2*(x*y+w*z),1-2*(x*x+z*z),2*(y*z-w*x)];
    a.tags.forEach((n,j)=>{const d=j?.18:-.18,px=s==='column'?0:d,pz=s==='row'?0:d,sy=s==='bomb'||s==='color'?.39:.24;
     // A steeply tilted piece must not rotate its special leaf into the original soil. Transform true world up
     // into owner space and bound the authored donor-4 at its real local extremes, not its origin.
     const low=up[0]*px+up[1]*.22+up[2]*pz-.35*.19*(Math.abs(up[0])+Math.abs(up[2]))+Math.min(0,up[1]*.96*sy);
     const dy=Math.max(0,.16-low),k=j*4,L=a.leafPose;L[k]=px+up[0]*dy;L[k+1]=.22+up[1]*dy;L[k+2]=pz+up[2]*dy;L[k+3]=sy;
     n.setPosition(L[k],L[k+1],L[k+2]);n.setScale(.19,sy,.19);});}

   a.n.setPosition(p[0],p[1],p[2]);a.n.setRotation(new Quat(p[3],p[4],p[5],p[6]));a.n.setScale(p[7],p[7],p[7]);a.n.active=true;},
  off(i:number){if(pulse)pulse.dirty=true;const a=actors[i];a.n.active=false;a.id=-1;},
 };
 motion=new GardenMotion(sink,tidePoses,feed);
 const events=director.root?.pipelineEvent,proof=new NativeDrawProof(),scratch=new Vec3(),wp=new Vec3(),origin=new Vec3(),ray=new geometry.Ray();
 const lift=new TouchLift();
 gather=new GatherPieces(actors.map(a=>a.n),()=>pulse?.refreshContacts());
 const shapeOK=(b:any)=>{if(!Array.isArray(b)||b.length!==49)return false;const seen=new Set<number>();for(const a of actors){if(!a.n.active)continue;
  const t=b[a.cell],p=tidePoses[a.cell]?.[a.type];if(!t||!p||t.id!==a.id||t.type!==a.type||(t.special||'')!==a.special||seen.has(a.cell)||a.n.parent!==hold||!alive(a.n)||a.n.layer!==layer||!a.r.enabled||a.r.mesh!==types[a.type].mesh||a.r.sharedMaterials.length!==types[a.type].sharedMaterials.length||a.r.sharedMaterials.some((m,i)=>m!==types[a.type].sharedMaterials[i]))return false;
  const v=lift.pose(a.n),q=a.n.rotation,s=a.n.scale;if(!eq(v.x,p[0])||!eq(v.y,p[1])||!eq(v.z,p[2])||!eq(Math.abs(q.x*p[3]+q.y*p[4]+q.z*p[5]+q.w*p[6]),1)||![s.x,s.y,s.z].every(x=>eq(x,p[7])))return false;seen.add(a.cell);}
  return seen.size===b.filter(Boolean).length&&seen.size>0;};
 const renderers=()=>actors.filter(a=>a.n.active).map(a=>a.r);
 let lastReason="not-started";const surfaceOK=()=>{const c=cam.camera,win=director.root?.mainWindow,pose=i4Lens(w,h);const ready=[!dead,shown,!!board,!!pose,!!c,cam.enabledInHierarchy,cam.node.activeInHierarchy,hold.activeInHierarchy,!!win,!!events,events===director.root?.pipelineEvent,!!c&&proof.check(c),cam.visibility===(layer|worldMask),!cam.targetTexture,c?.width>0,c?.height>0,!!c&&Math.abs(c.width/c.height*h-w)<=1,!!pose&&eq(cam.fov,pose.fovY),cam.node.parent===rig,entry>=1,!!c?.scene,gardenRoot.activeInHierarchy,land.activeInHierarchy];if(ready.some(ok=>!ok)){lastReason='surface-'+ready.map((v,i)=>v?'':i).filter(String).join(',');return false;}
  const grid=gridCache;if(!grid){lastReason="grid";return false;}
  const models=new Set(c.scene.models);const drawable=(r:MeshRenderer)=>{const m=r.model;
    if(r.node.layer===layer){const mats=r.sharedMaterials;if(!mats.length)return false;
     for(let i=0;i<mats.length;i++){const shared=mats[i],used=r.getRenderMaterial(i);
      if(!shared||!isValid(shared,true)||!used||!isValid(used,true)||!used.passes?.length||
       (used!==shared&&(used as {parent?:unknown}).parent!==shared))return false;}}
    return !!m&&r.enabledInHierarchy&&m.enabled&&m.inited&&m.scene===c.scene&&models.has(m)&&m.node===r.node&&!!m.subModels.length&&m.subModels.every(z=>z.subMesh&&z.inputAssembler&&z.passes?.length)&&!c.scene.isCulledByLod(c,m);};
  lastReason='scene-anchor';if(!sceneAnchorOK())return false;
  // On lit islands the island itself draws the wet sand. A merely
  // disabled, detached, or foreign strip is never proof of replacement.
  for(const soil of groundOnly){
   const current=shoreUnder(soil)??soil;
   if(!groundOnly.has(current)||!drawable(current)){lastReason='ground-'+soil.node.name;return false;}
  }
  for(const piece of renderers())if(!drawable(piece)){lastReason='piece-'+piece.node.name;return false;}
  // A valid base fruit cannot vouch for two missing/wrong special meshes. Use the actual installed
  // owner trees, donor material identities, commanded marker transforms and this render scene.
  lastReason='special-owner';
  for(const a of actors){if(!a.n.active)continue;for(let j=0;j<2;j++){const n=a.tags[j],r=a.leaves[j],k=j*4,L=a.leafPose;
   if(!alive(n)||n.parent!==a.n||n.active!==!!a.special)return false;if(!a.special)continue;
   if(!alive(r)||r.node!==n||n.layer!==layer||!drawable(r)||r.mesh!==types[4].mesh||
    r.sharedMaterials.length!==types[4].sharedMaterials.length||r.sharedMaterials.some((m,i)=>!m||m!==types[4].sharedMaterials[i]))return false;
   const p=n.position,q=n.rotation,s=n.scale;if(!eq(p.x,L[k])||!eq(p.y,L[k+1])||!eq(p.z,L[k+2])||!eq(Math.abs(q.w),1)||!eq(q.x,0)||!eq(q.y,0)||!eq(q.z,0)||!eq(s.x,.19)||!eq(s.y,L[k+3])||!eq(s.z,.19))return false;
  }}
  lastReason=garden?'root-flower-owner':'no-garden';if(!garden||!garden.drawMatches(drawable,!visibleToken&&stable?stable.active.roots:undefined))return false;
  for(const i of [0,6,24,42,48]){const p=coveCentres[i];origin.set(p[0],p[1],p[2]);Vec3.transformMat4(wp,origin,hold.worldMatrix);c.worldToScreen(scratch,wp);
   if(!Number.isFinite(scratch.z)||scratch.z<0||scratch.z>1||Math.abs(scratch.x*w/c.width-pose!.screenCenters[i][0])>.8||Math.abs((1-scratch.y/c.height)*h-pose!.screenCenters[i][1])>.8){lastReason='projection-'+[i,scratch.z,scratch.x*w/c.width,(1-scratch.y/c.height)*h,pose!.screenCenters[i][0],pose!.screenCenters[i][1],cam.node.position.x,cam.node.position.y,cam.node.position.z,cam.node.rotation.x,cam.node.rotation.w].join('/');return false;}}
  const result=!!visibleToken||shapeOK(board);lastReason=result?"ready":"piece-shape";return result;};
 let gridCache:ReturnType<typeof i4Grid>=null;
 const selected=new SelectedDrawFrame(()=>cam.camera,()=>surfaceOK()?hold:null,()=>generation+proof.generation);
 const revoke=()=>{generation++;selected.invalidate();};
 const on=(bus:any,k:any,f:any)=>{bus.on(k,f);disposers.push(()=>bus.off(k,f));};
 let drew=0,started=false;if(events){on(events,'render-camera-begin',(c:unknown)=>{started=c===cam.camera&&shown&&hold.activeInHierarchy&&proof.check(cam.camera);});on(events,'render-camera-end',(c:unknown)=>{if(started&&c===cam.camera&&shown&&proof.check(cam.camera))drew=Math.max(drew,entry);started=false;});on(events,'render-camera-begin',(c:unknown)=>selected.begin(c));on(events,'render-camera-end',(c:unknown)=>selected.end(c));on(director,Director.EVENT_BEFORE_DRAW,()=>selected.start());on(director,Director.EVENT_AFTER_DRAW,()=>selected.finish());disposers.push(proof.watchGame(revoke));}
 function tick(dt:number){if(dead||!shown||!Number.isFinite(dt)||dt<=0)return;if(entry<1){entry=Math.min(1,entry+Math.min(.08,dt)/1.60);applyPose(entry);}const night=uiNightWeight();fruitGrade?.(night);grove.grade(night);
  if(!paused){motion?.tick(dt);if(!gardenNeedsRebind)garden?.tick(dt);}
  pulse.tick(paused?0:dt,night);
 }
 function applyPose(u:number){const p=i4Lens(w,h);if(!p)return;const pos=new Vec3(...p.eye),q=new Quat(...p.q);
  Vec3.transformMat4(pos,pos,hold.worldMatrix);
  const a=hold.worldRotation,x=q.x,y=q.y,z=q.z,v=q.w;
  q.x=a.w*x+a.x*v+a.y*z-a.z*y;q.y=a.w*y-a.x*z+a.y*v+a.z*x;q.z=a.w*z+a.x*y-a.y*x+a.z*v;q.w=a.w*v-a.x*x-a.y*y-a.z*z;let fov=p.fovY;if(entryPose&&u<1){const k=u*u*(3-2*u);Vec3.lerp(pos,entryPose.position,pos,k);Quat.slerp(q,entryPose.rotation,q,k);fov+=(entryPose.fov-fov)*(1-k);}cam.node.setWorldPosition(pos);cam.node.setWorldRotation(q);cam.fov=fov;}
 const matches=(s:any)=>{const a=raw?.();return !!a&&s.provider==='mainline-v33'&&a.provider===s.provider&&a.active?.stageId===stage&&s.active?.stageId===stage&&a.active.attemptId===s.active.attemptId&&s.state===a.state&&!a.hidden&&!s.hidden&&!a.readOnly&&!s.readOnly&&(s.visual?.token??null)===(a.visual?.token??null);};
 const presentedDraw=()=>!dead&&selected.inspect();
 const presentation:NativeBoardPresentation={
  gesture(g){
   if(!g){lift.release();pulse.contact(null);return;}
   if(!dead&&shown&&!paused&&!visibleToken&&stable&&g.attempt===attempt){const source=actors.find(a=>a.cell===g.index&&a.n.active);if(lift.move(source?.n,g,Math.abs(coveCentres[1][0]-coveCentres[0][0])))pulse?.contact(g);}
  },
  ownsAction(a){if(!Array.isArray(a)||!board||!gridCache)return false;
   const ids=a[0]==='swap'&&a.length===3?[a[1],a[2]]:(a[0]==='activate'||a[0]==='bomb')&&a.length===2?[a[1]]:a[0]==='tool'&&a.length===3?[a[2]]:a[0]==='tool'&&a.length===2?Array.from({length:49},(_,i)=>i):[];
   return ids.length>0&&ids.every(i=>{if(!Number.isInteger(i)||i<0||i>=49)return false;const p=coveCentres[i];origin.set(p[0],p[1],p[2]);Vec3.transformMat4(wp,origin,hold.worldMatrix);
    const c=cam.camera;c.worldToScreen(scratch,wp);c.screenPointToRay(ray,scratch.x,scratch.y);return traceRay()===i;});},
  entryDrawProgress:()=>drew,validateEntry(w,h){return !dead&&!!events&&!!i4Grid(w,h)&&alive(cam)&&alive(land)&&hold.parent===rig&&roots.every(n=>alive(n)&&!!n.getComponent(MeshRenderer)?.mesh)&&types.every(r=>alive(r)&&!!r.mesh);},
  bindAuthority(f){raw=f;},atMotionEnd:()=>!dead&&shown&&!paused&&!!visibleToken&&raw?.()?.visual?.token===visibleToken&&!!motion?.reachedTarget&&presentedDraw(),presentedDraw,onDrawLost:fn=>selected.onLost(fn),
  canInput(id){const a=raw?.();return id===stage&&shown&&!paused&&!visibleToken&&!!stable&&matches(stable)&&a?.state==='run.ready'&&same(board,a.active.board)&&presentedDraw();},
  render(s){if(!matches(s)||dead)return;gather?.begin(s);lift.release();pulse?.contact(null);const id=s.active.attemptId;if(id!==attempt){pulse.reset();garden?.dispose();garden=null;motion!.cancel();attempt=id;visibleToken='';stable=null;revoke();}
   if(!s.visual&&!same(s.active.board,raw!().active.board))return;board=s.active.board;stable=null;
   if(!garden||gardenNeedsRebind){garden?.dispose();gardenNeedsRebind=false;garden=observeI4Garden(hold,authoredPins,id,s.active.roots,{current:()=>!dead&&id===attempt,phase:()=>raw?.()?.visual?.token??null,subscribeLoss:()=>()=>{}});}
   if(!s.visual){motion!.sync(board);if(s.state==='run.ready')stable=s;}
   else if(!visibleToken)motion!.sync(board);
   gather?.finish(s);},
  start(v,s){const a=raw?.();if(dead||paused||gardenNeedsRebind||!shown||!matches(s)||s.active.attemptId!==attempt||!v?.token||a?.visual?.token!==v.token||visibleToken)return;
   if(motion!.begin(a.visual)){stable=null;visibleToken=v.token;const f=a.visual;if(f.kind==='clear'){const hs=(f.wave?.obstacleHits||[]).filter((z:any)=>z.kind==='roots');
    const layer=(z:any,i:number)=>z.roots.find((q:any)=>q[0]===i)?.[1]||0;
    if(hs.some((z:any)=>layer(f.beforeState,z.index)!==z.before||layer(f.afterState,z.index)!==z.after)||!garden!.take({stage,attempt,token:v.token,ops:hs}))throw Error('I4 root packet mismatch');rootHits+=hs.length;}pulse.begin(f);revoke();}},
  finish(t){if(!dead&&shown&&!paused&&t&&t===visibleToken&&raw?.()?.visual?.token===t&&motion!.finish(t)){visibleToken='';revoke();}},
  cancel(){lift.release();pulse?.reset();if(!dead){stable=null;visibleToken='';motion!.cancel();gardenNeedsRebind=true;
   // Pausing a restored session may cancel again *after* its real paused snapshot was
   // painted but before the first revealed frame. Keep only its frozen, validated view
   // for pre-reveal. No input, motion, packet or persistence is admitted on that basis.
   // The next authoritative render replaces the observer before resuming any phase.
   revoke();}}
 };
 // Respect actual engine first-hit occluders; UI may only narrow the allowed receiver, never select under scenery.
 const localHit=new Vec3(),rayInverse=new Mat4();let firstHit="";const traceRay=()=>{let nearest=Infinity,cell=-1;firstHit="none";
  for(const m of cam.camera.scene.models){if(grove.owns(m.node)||pulse.owns(m.node)||!m.enabled||!m.node?.activeInHierarchy||!(m.node.layer&(layer|worldMask))||cam.camera.scene.isCulledByLod(cam.camera,m))continue;
   const t=geometry.intersect.rayModel(ray,m,{distance:nearest,doubleSided:false,mode:geometry.ERaycastMode.CLOSEST});
   if(t>0&&t<nearest){nearest=t;firstHit=m.node.name;cell=owner.get(m.node)??-1;
    if(cell<0&&groundNodes.has(m.node)){Mat4.invert(rayInverse,hold.worldMatrix);
     Vec3.transformMat4(localHit,localHit.set(ray.o.x+t*ray.d.x,ray.o.y+t*ray.d.y,ray.o.z+t*ray.d.z),rayInverse);
     cell=i4SoilOwner(localHit.x,localHit.z);}}}
  return cell;};
 const pick=(x:number,y:number)=>{if(!presentedDraw()||!Number.isFinite(x)||!Number.isFinite(y))return -1;cam.screenPointToRay(x,y,ray);if(!gridCache)return -1;const c=cam.camera;wp.set(ray.o.x+ray.d.x,ray.o.y+ray.d.y,ray.o.z+ray.d.z);c.worldToScreen(scratch,wp);
  const expected=skyCellOwner(gridCache,scratch.x*w/c.width,(1-scratch.y/c.height)*h),physical=traceRay();return expected===physical?physical:-1;};
 return {presentation,pick,tick,frame(width:number,height:number){w=width;h=height;gridCache=i4Grid(w,h);revoke();applyPose(entry);},
 setVisible(v:boolean,source?:Camera){if(v&&!shown&&source&&entry===0)entryPose={position:source.node.worldPosition.clone(),rotation:source.node.worldRotation.clone(),fov:source.fov};shown=v;gardenFocus(v);revoke();if(v)garden?.onVisible();else presentation.cancel();applyPose(entry);},setPaused(v:boolean){paused=v;if(v)presentation.cancel();},
 diagnostics:()=>({stage,lastReason,firstHit,installed:actors.filter(x=>x.n.active).length,receivers:roots.length,rootHits,ground:groundOnly.size,shore:Array.from(groundOnly).some(r=>!!shoreUnder(r))?'lit':'separate',entrance:entry,cameraReady:selected.certifiedTwice,art:'I4-isolated-not-art-accepted',previousScreenArt:false}),dispose:destroy};
 }catch(e){try{destroy();}catch(f){throw Error(String(e)+'; I4 tree cleanup: '+String(f));}throw e;}
}
