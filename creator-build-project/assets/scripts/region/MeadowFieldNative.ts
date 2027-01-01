import {NativeFeed} from './NativeFeed';
import {reducedMotion} from '../ui/UiPrefs';
import {GatherPieces,FirstBreeze} from './GatherPieces';
import {plantFurrows,trimPlot} from './MeadowFurrows';
import {shoreHeight} from './SailHarbourShore';
import {summerGrid,summerLens,onMeadow} from './SummerField';
import {TouchLift} from './TouchLift';
import {AssetManager,Camera,director,Director,geometry,isValid,MeshRenderer,Node,Prefab,Quat,Vec3,assetManager,instantiate} from 'cc';
import {NativeDrawProof} from './NativeDrawProof';
import {SelectedDrawFrame} from './SelectedDrawFrame';
import {MeadowFieldMotion,type FieldGesture} from './MeadowFieldMotion';
import {kitProject} from '../ui/BoardKit';
import {MainlandBeds} from './MeadowSkyBeds';
import {fieldGrid as legacyGrid,fieldLens as legacyLens,nativeMeadow,mainlineMeadow,fieldDressing} from './MeadowFieldProjection';
import {dressStock,meadowMoon} from './StageKeepsakes';
import {receiverNames,fieldCentres as legacyCentres,cropPoses as cropsAt} from './MeadowFieldData';
import type {NativeBoardPresentation} from '../world-r2/LevelBackground';
const B='meadow_native_review';
export const fieldPrefab=(key:string):Promise<Prefab>=>new Promise((yes,no)=>assetManager.loadBundle(B,(e,b:AssetManager.Bundle)=>{
 if(e||!b){no(e||Error('field diagnostic bundle missing'));return;}
 b.loadDir(key,Prefab,(e2,x:Prefab[])=>{if(e2||x?.length!==1)no(e2||Error('field requires one imported prefab under '+key));else yes(x[0]);});}));
const alive=(n:any)=>!!n&&isValid(n,true);
const eq=(a:number,b:number)=>Number.isFinite(a)&&Math.abs(a-b)<2e-5;
const renderer=(n:Node)=>{const a=n.getComponentsInChildren(MeshRenderer);if(a.length!==1||!a[0].mesh||!a[0].sharedMaterials.length||a[0].sharedMaterials.some(m=>!m))throw Error('invalid field material/mesh '+n.name);return a[0];};
const all=(root:Node)=>{const a=[root];for(let i=0;i<a.length;i++)a.push(...a[i].children);return a;};
const install=(p:Prefab,parent:Node,layer:number)=>{const n=instantiate(p);parent.addChild(n);for(const a of all(n))a.layer=layer;return n;};
const same=(a:any,b:any)=>Array.isArray(a)&&Array.isArray(b)&&a.length===49&&b.length===49&&a.every((t,i)=>t?.id===b[i]?.id&&t?.type===b[i]?.type&&t?.special===b[i]?.special);
// Existing G5 grass clumps, never the upland trees. A grass clump is eligible only
// if its entire sweep stays outside the projected footprint of all 49 cells.
// This avoids changing first-hit rays or adding any overlay or extra renderer.
type EdgeTuft={node:Node;rest:Quat;phase:number;phase2:number;cell:number;amount:number;last:number};
class MeadowVerge {
 private tufts:EdgeTuft[]=[];
 private force=new Float32Array(49);
 private time=0;
 private tilt=new Quat();
 private rotation=new Quat();
 private width=0;
 private height=0;
 reset(){
  for(const t of this.tufts){t.last=0;if(alive(t.node))t.node.setRotation(t.rest);}
  this.time=0;this.force.fill(0);
 }
 resize(root:Node,w:number,h:number,grid:ReturnType<typeof legacyGrid>){
  if(w===this.width&&h===this.height)return;
  this.width=w;this.height=h;
  this.reset();this.tufts.length=0;
  const lens=legacyLens(w,h);
  if(!lens||!grid?.quads?.length||grid.quads.length!==49)return;
  // Authored GLB positions are relative to the identity scene root.
  const rp=root.position,rs=root.scale;
  if(!eq(rp.x,0)||!eq(rp.y,0)||!eq(rp.z,0)||!eq(Math.abs(root.rotation.w),1)||
     !eq(rs.x,1)||!eq(rs.y,1)||!eq(rs.z,1))return;
  let left=w,top=h,right=0,bottom=0;
  for(const q of grid.quads)for(const p of q){
   left=Math.min(left,p.x);right=Math.max(right,p.x);
   top=Math.min(top,p.y);bottom=Math.max(bottom,p.y);
  }
  for(const n of root.children){
   const name=/^G5_MeadowMargin_(\d{3})$/.exec(n.name);
   if(!name||Number(name[1])>=240)continue;
   const p=n.position,s=n.scale;
   const center=kitProject(lens,w,h,[p.x,p.y,p.z]);
   if(!center||center.x< -10||center.x>w+10||center.y<top-95||center.y>bottom+95)continue;
   // Max circumscribed radius of the nine source sward prototypes is 0.387 m.
   // Include the imported mesh bounds too, so a changed source cannot silently
   // bring a branch into the playable area.
   const mesh=n.getComponent(MeshRenderer)?.mesh;
   if(!mesh||n.children.length)continue;
   const min=mesh.struct.minPosition,max=mesh.struct.maxPosition;
   if(!min||!max)continue;
   const radius=Math.max(.39,Math.hypot(Math.max(Math.abs(min.x),Math.abs(max.x)),
     Math.max(Math.abs(min.y),Math.abs(max.y)),Math.max(Math.abs(min.z),Math.abs(max.z))))*
     Math.max(Math.abs(s.x),Math.abs(s.y),Math.abs(s.z));
   if(!Number.isFinite(radius)||radius<=0)continue;
   let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity,valid=true;
   for(let k=0;k<8;k++){
    const u=kitProject(lens,w,h,[p.x+(k&1?radius:-radius),p.y+(k&2?radius:-radius),p.z+(k&4?radius:-radius)]);
    if(!u){valid=false;break;}
    x0=Math.min(x0,u.x);x1=Math.max(x1,u.x);y0=Math.min(y0,u.y);y1=Math.max(y1,u.y);
   }
   if(!valid||!(x1<left-2||x0>right+2||y1<top-2||y0>bottom+2))continue;
   let cell=0,distance=Infinity;
   for(let i=0;i<49;i++){
    if(i>6&&i<42&&i%7!==0&&i%7!==6)continue;
    const c=grid.centers[i],d=Math.hypot(center.x-c.x,center.y-c.y);
    if(d<distance){cell=i;distance=d;}
   }
   const r=n.rotation;
   this.tufts.push({node:n,last:0,rest:new Quat(r.x,r.y,r.z,r.w),cell,
    amount:Math.max(0,1-distance/128),phase:p.x*1.6-p.z*.65,phase2:Number(name[1])*2.39996});
  }
 }
 press(i:number,h:number,v:number){this.force[i]=Math.max(h,v);}
 step(dt:number){
  if(!this.tufts.length||!Number.isFinite(dt)||dt<=0)return;
  this.time+=Math.min(.1,dt);
  for(const t of this.tufts){
   if(!alive(t.node))continue;
   // Coherent breeze travelling +X/-Z; finer stems sway at different phases.
   const half=.018*Math.sin(this.time*1.53-t.phase)+.007*Math.sin(this.time*3.21+t.phase2)
    +.093*t.amount*this.force[t.cell];
   if(Math.abs(half-t.last)<.0006)continue;
   t.last=half;
   const sin=Math.sin(half);
   this.tilt.set(-.33*sin,0,-Math.sqrt(1-.33*.33)*sin,Math.cos(half));
   Quat.multiply(this.rotation,this.tilt,t.rest);t.node.setRotation(this.rotation);
  }
 }
 get count(){return this.tufts.length;}
}

export function mountField(stage:string,rig:Node,land:Node,cam:Camera,crops:Prefab,field:Prefab|null,mill:Prefab|null,margin:Prefab|null){
 const mainline=mainlineMeadow(stage),fieldGrid=mainline?summerGrid:legacyGrid,fieldLens=mainline?summerLens:legacyLens;
 if(!mainline&&!nativeMeadow(stage))throw Error('invalid meadow stage');
 const hold=new Node('MeadowNativePlayfield');hold.layer=cam.visibility;rig.addChild(hold);const layer=hold.layer;
 let dead=false,shown=false,paused=true,attempt='',raw:(()=>any)|null=null,stable:any=null,board:any=null,visibleToken='',w=0,h=0,generation=0;
 const disposers:Array<()=>void>=[];let motion:MeadowFieldMotion|null=null;
 const destroy=()=>{if(dead)return;dead=true;for(const f of disposers.splice(0).reverse())f();hold.active=false;hold.destroy();motion=null;};
 try{
 // Keep the original GLB intact. Trim only whole blades intersecting the tilled
 // soil on this board's instance. Retain packed wind phase and colour elsewhere.
 if(mainline)trimPlot(land,disposers);
 const terrain=all(land).find(n=>n.name==='meadow_terrain')?.getComponent(MeshRenderer);
 const ground=mainline&&terrain?shoreHeight(terrain):null;
 if(mainline&&!ground)throw Error('meadow terrain required for field');
 const seats=ground?onMeadow(ground):null;
 const furrows=ground?plantFurrows(hold,ground):null;
 if(furrows)disposers.push(()=>furrows.dispose());
 const fieldCentres=seats?seats.map(e=>e.centre):legacyCentres;
 if(!mainline)install(mill!,hold,layer);
 const marginNode=mainline?null:install(margin!,hold,layer),fieldNode=mainline?land:install(field!,hold,layer);
 const lib=install(crops,hold,layer);lib.active=false;
 const sods=seats?[]:all(land).filter(n=>/^G4_Sod_\d+$/.test(n.name));
 if(!seats&&sods.length!==49)throw Error('physical meadow ground cells not imported');
 const types=Array.from({length:6},(_,i)=>{const a=all(lib).filter(n=>n.name==='Crop_'+i);if(a.length!==1)throw Error('missing meadow crop '+i);return renderer(a[0]);});
 const themed=mainline&&dressStock('meadow',types,disposers);
 if(mainline&&!themed)throw Error('Missing meadow pieces');
 const cropPoses=seats?seats.map(e=>e.row):cropsAt;
 type MorphReceiver={r:MeshRenderer;flower:boolean;weights:number[]|null};
 let morphReady=false;
 const owner=new Map<Node,number>(),updates:Array<Array<MorphReceiver>>=Array.from({length:49},()=>[]);
 const wanted=(receiverNames as Record<string,string[]>)[fieldDressing(stage)],roster=seats?[]:all(fieldNode).filter(n=>n.name.startsWith('Field_'));
 if(!seats&&(!wanted||wanted.length!==roster.length||wanted.some(n=>roster.filter(a=>a.name===n).length!==1)))throw Error('stage receiver roster differs');
 const actual=roster;
 const beds=seats?new MainlandBeds(hold,seats.map(({stand:centre},i)=>{
  const poses=cropPoses[i],width=poses.reduce((sum,v)=>sum+v[7],0)/poses.length;
  return {centre,width,rotation:poses[0].slice(3,7)};
 }),owner):null;
 if(beds)disposers.push(()=>beds.dispose());
 // The six donors share one material. Keep the contact shadows
 // independent, and let only the foliage catch the same moonlight.
 const light=themed&&beds?meadowMoon([types[0].sharedMaterials[0]!,beds.foliageInk]):null;
 function acceptMorph(n:Node,i:number,names:string[],flower:boolean){const r=renderer(n),m=r.mesh!.struct.morph;
  if(!m||m.targetNames?.join('|')!==names.join('|')||m.subMeshMorphs.length!==1||m.subMeshMorphs[0]?.targets.length!==names.length)throw Error('imported morph mismatch: '+n.name);
  // The host is intentionally inactive here. Cocos creates its target arrays in
  // MeshRenderer.onLoad during reveal, after this topology check.

  r.enableMorph=true;
  owner.set(r.node,i);updates[i].push({r,flower,weights:null});}
 function writeMorph(z:MorphReceiver,vals:number[]){
  z.r.setWeights(vals,0);
  for(let k=0;k<vals.length;k++)if(z.r.getWeight(0,k)!==vals[k])throw Error('morph write not accepted '+z.r.node.name);
 }
 function activateMorph(){
  morphReady=false;
  for(const row of updates)for(const z of row){
   const r=z.r;

   if(!r.enabledInHierarchy||!r.node.activeInHierarchy||!r.enableMorph)throw Error('inactive morph receiver '+r.node.name);
   const initial:number[]=[];
   for(let k=0;k<(z.flower?3:2);k++){
    const v=r.getWeight(0,k);
    if(!Number.isFinite(v))throw Error('no initialized morph weights '+r.node.name);
    initial.push(v);
   }
   writeMorph(z,z.weights||initial);
  }
  morphReady=true;
 }
 for(let i=0;i<sods.length;i++){const a=sods.filter(n=>n.name==='G4_Sod_'+i);if(a.length!==1)throw Error('duplicate land '+i);acceptMorph(a[0],i,['H','V'],false);}
 for(const n of actual){const a=n.name.split('_');acceptMorph(n,+a[1],a[2]==='F'?['bloom','gustH','gustV']:['gustH','gustV'],a[2]==='F');}
 if(seats&&seats.length!==49)throw Error('incomplete meadow mainline ground');
 const actors=Array.from({length:49},(_,i)=>{const n=new Node('FieldPiece-'+i);hold.addChild(n);n.layer=layer;const r=n.addComponent(MeshRenderer);
  const tags=Array.from({length:mainline?1:2},(_,j)=>{const t=new Node('MechanismSprig-'+j);t.layer=layer;n.addChild(t);const rr=t.addComponent(MeshRenderer);if(!mainline){rr.mesh=types[4].mesh;rr.sharedMaterials=types[4].sharedMaterials.slice();}t.active=false;return t;});
  n.active=false;return {n,r,tags,id:-1,cell:-1,type:-1,special:''};});
 const verge=new MeadowVerge();
 disposers.push(()=>verge.reset());
 const feed=mainline?new NativeFeed(reducedMotion):undefined;
 const sink={
  seat(i:number,id:number,t:number,cell:number,p:number[],s:string|null){const a=actors[i],r=a.r;const ownerChanged=a.cell!==cell,first=!a.n.active;a.id=id;a.cell=cell;
   if(first)a.n.active=true;
   const changed=a.type!==t;
   if(changed){
    a.type=t;r.mesh=types[t].mesh;const mats=types[t].sharedMaterials;
    r.sharedMaterials=mats.slice();
    for(let j=0;j<mats.length;j++)r.setSharedMaterial(mats[j],j,true);
   }if(first||ownerChanged){owner.set(r.node,cell);for(const k of a.tags)owner.set(k,cell);}
   if(beds){if(changed||a.special!==(s||'')){a.special=s||'';beds.special(a.tags[0],a.special,t);}}
   else if(a.special!==(s||'')){a.special=s||'';a.tags.forEach((n,j)=>{n.active=!!s;const d=j?.18:-.18;n.setPosition(s==='column'?0:d,.22,s==='row'?0:d);n.setScale(.19,s==='bomb'||s==='color'?.39:.24,.19);});}
   a.n.setPosition(p[0],p[1],p[2]);a.n.setRotation(new Quat(p[3],p[4],p[5],p[6]));a.n.setScale(p[7],p[7],p[7]);a.n.active=true;},
  off(i:number){const a=actors[i];a.n.active=false;a.id=-1;},
  morph(i:number,b:number,h:number,v:number){if(seats){furrows?.press(i,h,v);return;}verge.press(i,h,v);for(const z of updates[i]){const vals=(z.flower?[b,h,v]:[h,v]).map(Math.fround);z.weights=vals;if(morphReady&&z.r.enabledInHierarchy)writeMorph(z,vals);}}
 };
 motion=new MeadowFieldMotion(sink,mainline,cropPoses,feed);
 const events=director.root?.pipelineEvent,proof=new NativeDrawProof(),scratch=new Vec3(),wp=new Vec3(),origin=new Vec3(),ray=new geometry.Ray();
 const lift=new TouchLift();
 const gather=new GatherPieces(actors.map(a=>a.n),size=>beds?.settle(size,k=>actors[k].cell));disposers.push(()=>gather.reset());
 const bloom=mainline?new FirstBreeze(actors.map(a=>a.n),k=>actors[k].cell,s=>beds?.settle(s,k=>actors[k].cell,true)):null;
 disposers.push(()=>bloom?.stop());
 const shapeOK=(b:any)=>{if(!Array.isArray(b)||b.length!==49)return false;const seen=new Set<number>();for(const a of actors){if(!a.n.active)continue;
  const t=b[a.cell],p=cropPoses[a.cell]?.[a.type];if(!t||!p||t.id!==a.id||t.type!==a.type||(t.special||'')!==a.special||seen.has(a.cell)||a.n.parent!==hold||!alive(a.n)||a.n.layer!==layer||!a.r.enabled||a.r.mesh!==types[a.type].mesh||a.r.sharedMaterials.length!==types[a.type].sharedMaterials.length||a.r.sharedMaterials.some((m,i)=>m!==types[a.type].sharedMaterials[i]))return false;
  const v=lift.pose(a.n),q=a.n.rotation,s=a.n.scale;if(!eq(v.x,p[0])||!eq(v.y,p[1])||!eq(v.z,p[2])||!eq(Math.abs(q.x*p[3]+q.y*p[4]+q.z*p[5]+q.w*p[6]),1)||![s.x,s.y,s.z].every(x=>eq(x,p[7])))return false;seen.add(a.cell);}
  return seen.size===b.filter(Boolean).length&&seen.size>0;};
 const renderers=()=>actors.filter(a=>a.n.active).map(a=>a.r);
 const surfaceOK=()=>{const c=cam.camera,win=director.root?.mainWindow,pose=fieldLens(w,h);if(dead||bloom?.active||!shown||!morphReady||!board||!pose||!c||!cam.enabledInHierarchy||!cam.node.activeInHierarchy||!hold.activeInHierarchy||!win||!events||events!==director.root?.pipelineEvent||!proof.check(c)||cam.visibility!==layer||cam.targetTexture||c.width<=0||c.height<=0||Math.abs(c.width/c.height*h-w)>1||!eq(cam.fov,pose.fovVerticalDeg)||cam.node.parent!==rig||!c.scene||!fieldNode.activeInHierarchy||!land.activeInHierarchy)return false;
  const grid=gridCache;if(!grid)return false;
  const models=new Set(c.scene.models);const drawable=(r:MeshRenderer)=>{const m=r.model;return !!m&&r.enabledInHierarchy&&m.enabled&&m.inited&&m.scene===c.scene&&models.has(m)&&m.node===r.node&&!!m.subModels.length&&m.subModels.every(z=>z.subMesh&&z.inputAssembler&&z.passes?.length)&&!c.scene.isCulledByLod(c,m);};
  if(beds&&!beds.drawn(drawable)||furrows&&!furrows.drawn(drawable))return false;
  if(!renderers().every(drawable))return false;
  if(seats){if(!terrain||!drawable(terrain)||seats.length!==49)return false}
  else if(!updates.every(list=>list.length>=2&&list.every(z=>drawable(z.r))))return false;
  for(const i of [0,6,24,42,48]){const p=fieldCentres[i];origin.set(p[0],p[1],p[2]);Vec3.transformMat4(wp,origin,hold.worldMatrix);c.worldToScreen(scratch,wp);
   if(!Number.isFinite(scratch.z)||scratch.z<0||scratch.z>1||Math.abs(scratch.x*w/c.width-grid.centers[i].x)>.8||Math.abs((1-scratch.y/c.height)*h-grid.centers[i].y)>.8)return false;}
  return !!visibleToken||shapeOK(board);};
 let gridCache:ReturnType<typeof fieldGrid>=null;
 const selected=new SelectedDrawFrame(()=>cam.camera,()=>surfaceOK()?hold:null,()=>generation+proof.generation);
 const revoke=()=>{generation++;selected.invalidate();};
 const on=(bus:any,k:any,f:any)=>{bus.on(k,f);disposers.push(()=>bus.off(k,f));};
 if(events){on(events,'render-camera-begin',(c:unknown)=>selected.begin(c));on(events,'render-camera-end',(c:unknown)=>selected.end(c));on(director,Director.EVENT_BEFORE_DRAW,()=>selected.start());on(director,Director.EVENT_AFTER_DRAW,()=>selected.finish());disposers.push(proof.watchGame(revoke));}
 function tick(dt:number){if(!dead&&shown&&!paused){motion?.tick(dt);verge.step(dt);furrows?.turf?.tick(dt);}if(!dead&&shown){light?.();furrows?.tick(bloom?.progress??1);}}
 const matches=(s:any)=>{const a=raw?.();return !!a&&s.provider===(mainline?'mainline-v33':'regional-r05')&&a.provider===s.provider&&a.active?.stageId===stage&&s.active?.stageId===stage&&a.active.attemptId===s.active.attemptId&&s.state===a.state&&!a.hidden&&!s.hidden&&!a.readOnly&&!s.readOnly&&(s.visual?.token??null)===(a.visual?.token??null);};
 const presentedDraw=()=>!dead&&selected.inspect();
 const presentation:NativeBoardPresentation & {gesture(g:FieldGesture|null):void}={
  gesture(g){
   if(dead||!motion)return;
   if(g===null){lift.release();furrows?.turf?.release();motion.gesture(null);return;}
   if(paused||!shown||visibleToken||!stable||!attempt||g.attempt!==attempt)return;
   // Begin only on a currently certified board. Subsequent moves are limited
   // to the same pointer and cell and cannot select, preview or commit a move.
   if(!motion.touching&&!presentation.canInput(stage))return;
   const source=actors.find(a=>a.cell===g.index&&a.n.active);
   if(!source||!lift.move(source.n,g,Math.abs(fieldCentres[1][0]-fieldCentres[0][0])))return;
   furrows?.turf?.hold(g.index,source.n.position,lift.pose(source.n),g.dx,g.dy);
   motion.gesture(g);
  },
  validateEntry(w,h){return !dead&&!!events&&!!fieldGrid(w,h)&&alive(cam)&&alive(land)&&hold.parent===rig&&actual.every(alive)&&types.every(r=>alive(r)&&!!r.mesh);},
  bindAuthority(f){raw=f;},atMotionEnd:()=>!dead&&shown&&!paused&&!!visibleToken&&raw?.()?.visual?.token===visibleToken&&!!motion?.reachedTarget&&presentedDraw(),presentedDraw,onDrawLost:fn=>selected.onLost(fn),
  canInput(id){const a=raw?.();return id===stage&&shown&&!paused&&!visibleToken&&!!stable&&matches(stable)&&a?.state==='run.ready'&&same(board,a.active.board)&&(!beds||beds.matches(a.active))&&presentedDraw();},
  render(s){if(!matches(s)||dead)return;gather.begin(s);lift.release();furrows?.turf?.release();const id=s.active.attemptId;if(id!==attempt){furrows?.turf?.reset();motion!.cancel(true);verge.reset();attempt=id;visibleToken='';stable=null;revoke();}
   if(!s.visual&&!same(s.active.board,raw!().active.board))return;board=s.active.board;stable=null;
   if(beds?.sync(s.active))revoke();
   if(!s.visual){motion!.stable(board,s.active.regionPieces);if(s.state==='run.ready')stable=s;}
   else if(!visibleToken)motion!.sync(board);
   gather.finish(s);},
  start(v,s){const a=raw?.();if(dead||paused||!shown||!matches(s)||s.active.attemptId!==attempt||!v?.token||a?.visual?.token!==v.token||visibleToken)return;
   if(mainline&&(!same(a.visual.beforeState?.board,s.active.board)||!same(a.visual.afterState?.board,a.visual.after)))throw Error('meadow mainline frame mismatch');
   if(motion!.begin(a.visual,s.active.board)){stable=null;visibleToken=v.token;revoke();}},
  finish(t){if(!dead&&shown&&!paused&&t&&t===visibleToken&&raw?.()?.visual?.token===t&&motion!.finish(t)){visibleToken='';revoke();}},
  cancel(){lift.release();if(!dead){furrows?.turf?.reset();stable=null;visibleToken='';motion!.cancel();verge.reset();revoke();}}
 };
 // Respect actual engine first-hit occluders; UI may only narrow the allowed receiver, never select under scenery.
 const pick=(x:number,y:number)=>{if(!presentedDraw()||!Number.isFinite(x)||!Number.isFinite(y))return -1;
  cam.screenPointToRay(x,y,ray);let nearest=Infinity,cell=-1;
  for(const m of cam.camera.scene.models){if(m.node===beds?.contact||m.node===furrows?.turf?.object)continue;if(!m.enabled||!m.node?.activeInHierarchy||!(m.node.layer&layer)||cam.camera.scene.isCulledByLod(cam.camera,m))continue;
   const t=geometry.intersect.rayModel(ray,m,{distance:nearest,doubleSided:false,mode:geometry.ERaycastMode.CLOSEST});
   if(t>0&&t<nearest){
    nearest=t;cell=owner.get(m.node)??-1;
    // A ray can hit an exposed patch between two pieces. Resolve the actual
    // turf, path or fine grass contact back to its projected cell.
    if(seats&&gridCache&&/^(MeadowGardenRows|meadow_terrain|meadow_path|meadow_grass_instances|meadow_flower_instances)/.test(m.node.name)){
     const xx=x*w/cam.camera.width,yy=h-y*h/cam.camera.height,half=gridCache.pitch*.5;
     cell=gridCache.centers.findIndex(a=>Math.abs(xx-a.x)<=half&&Math.abs(yy-a.y)<=half);
    }
   }}
  return cell;};
 return {presentation,pick,tick,get gust(){return feed?.gust??0;},frame(width:number,height:number){w=width;h=height;gridCache=fieldGrid(w,h);if(marginNode)verge.resize(marginNode,w,h,gridCache);const p=fieldLens(w,h);revoke();if(p&&gridCache){cam.node.setPosition(...p.position);cam.node.setRotation(new Quat(...p.rotationXYZW));cam.fov=p.fovVerticalDeg;}},
 setVisible(v:boolean){
  shown=false;morphReady=false;revoke();
  if(!v){bloom?.stop();presentation.cancel();return;}
  // NativeWorldLevelAdapter has activated the host. Verify and replay before a
  // draw can be certified, including the first frame after a hidden resume.
  activateMorph();shown=true;bloom?.show(stable);furrows?.tick(bloom?.progress??1);
 },setPaused(v:boolean){paused=v;if(v){bloom?.stop();presentation.cancel();}},
 diagnostics:()=>({stage,entrance:bloom?.progress,installed:actors.filter(x=>x.n.active).length,receivers:seats?.length??actual.length,ground:seats?.length??sods.length,furrows:furrows?7:0,pressedGrass:furrows?.nudges??0,rootTuft:furrows?.turf?.state,windTufts:seats?1000:verge.count,cameraReady:selected.certifiedTwice,art:mainline?'env_meadow 0.8':'G5-diagnostic',previousScreenArt:false}),dispose:destroy};
 }catch(e){destroy();throw e;}
}
