import {NativeFeed} from './NativeFeed';
import {reducedMotion} from '../ui/UiPrefs';
import {GatherPieces,FirstBreeze} from './GatherPieces';
import {SkyCourtGarden,courtRelief} from './SkyCourtGarden';
import {TouchLift} from './TouchLift';
import {MainlandBeds} from './MeadowSkyBeds';
import {advancedSky,mainlineSky,nativeSky,mechanismRows,reliefGeometry,variant} from './SkyStageMechanisms';
import {assetManager,Asset,Camera,director,Director,EffectAsset,JsonAsset,Material,Mesh,MeshRenderer,Node,Quat,Texture2D,utils,isValid,geometry,Vec3} from 'cc';
import {waitRegionAsset} from './RegionAssetDeadline';
import type {Cancellation} from '../world-r1/WorldFlowCore';
import type {NativeBoardPresentation,BoardGesture} from '../world-r2/LevelBackground';
import {keepsakeMesh,keepsakeInk,hasStock} from './StageKeepsakes';
import {anchors as baseAnchors,corners as baseCorners,seats as baseSeats,solidKeys} from './SkyCourtData';
import {managedBoardViewport} from '../ui/ManagedBoardViewport';
import {kitProject,type V3} from '../ui/BoardKit';
import {skyLens,skyAdmission} from './SkyCourtProjection';
import {SkyPieceMotion} from './SkyPieceMotion';
const floorId='0694320f-9061-478a-8d1f-cdfb7537ab22@9de8f',paletteId='0694320f-9061-478a-8d1f-cdfb7537ab22@4a919';
const finite=(a:number,b:number)=>Number.isFinite(a)&&Math.abs(a-b)<1e-5;
const eqv=(a:{x:number;y:number;z:number},b:number[])=>finite(a.x,b[0])&&finite(a.y,b[1])&&finite(a.z,b[2]);
const normQ=(a:{x:number;y:number;z:number;w:number})=>finite(a.x*a.x+a.y*a.y+a.z*a.z+a.w*a.w,1);
const eqq=(a:{x:number;y:number;z:number;w:number},b:number[])=>normQ(a)&&finite(b.reduce((s,x)=>s+x*x,0),1)&&finite(Math.abs(a.x*b[0]+a.y*b[1]+a.z*b[2]+a.w*b[3]),1);
const valid=(v:any)=>v&&isValid(v,true);
const find=(n:Node,name:string):Node|null=>n.name===name?n:n.children.map(c=>find(c,name)).find(Boolean)||null;
const load=<T extends Asset>(bundle:string,name:string,type:new(...args:any[])=>T):Promise<T>=>new Promise((res,rej)=>assetManager.loadBundle(bundle,(e,b)=>e?rej(e):b.load(name,type,(e2,x)=>e2||!x?rej(e2||Error('missing '+name)):res(x))));
import {NativeDrawProof} from './NativeDrawProof';
import {SelectedDrawFrame} from './SelectedDrawFrame';
import {skyOwnedMaterials} from './SkyCourtMaterialOwner';
export async function prepareSkyCourt(rig:Node,cam:Camera,token:Cancellation,stage='r05-sky-01'){
 const mainline=mainlineSky(stage);if(!mainline&&!nativeSky(stage))throw Error('unsupported sky stage');const rich=mainline||advancedSky(stage);
 const [source,fx,...tex]=await waitRegionAsset(Promise.all([load('region_skycity','sky_court_solids',JsonAsset),
  load('region_skycity',rich?'sky_court_mechanisms':'sky_court_surface',EffectAsset),...[...solidKeys.map(k=>'piece_'+k),...(rich?['obstacle_moss','obstacle_roots']:[])].map(k=>load('board_art','board/'+k+'/texture',Texture2D))] as const),token);
 token.check();return mountSkyCourt(rig,cam,source.json,fx,tex,stage);
}
export function mountSkyCourt(rig:Node,cam:Camera,solids:any,fx:EffectAsset,textures:readonly Texture2D[],stage='r05-sky-01'){
 const mainline=mainlineSky(stage);if(!mainline&&!nativeSky(stage))throw Error('unsupported sky stage');const rich=mainline||advancedSky(stage),variants=rich?30:6;
 // The plaza's stone freckles crest at +.10046. Elevate the complete inlay,
 // camera and proof points together. The measured screen-space grid is unchanged.
 const rise=mainline?.026:0;
 const up=(v:number[])=>[v[0],v[1]+rise,v[2]];
 const anchors=baseAnchors.map(up),corners=baseCorners.map(row=>row.map(up));
 const themed=mainline&&hasStock('skycity');
 const seats=baseSeats.map(row=>themed?[baseAnchors[0][1]+rise+.006,0,0,0,1]:[row[0]+rise,...row.slice(1)]);
 const deck=find(rig,'env_sky_static_palette'),dr=deck?.getComponent(MeshRenderer),origin=dr?.sharedMaterials[0],deckMesh=dr?.mesh;
 // The 3.8.8 web GLB importer attaches this exact deck to an animation socket.
 // Raw imports use the source name. Both must retain the same floor, palette,
 // complete owner chain, identity local transform and actual animated lens.
 const floorParent=deck?.parent?.name;
 if(!deck||!dr||!origin||dr.sharedMaterials.length!==1||origin.uuid!==paletteId||deckMesh?.uuid!==floorId||(floorParent!=='skycity_float_root'&&floorParent!=='skycity_float_root Socket')||cam.node.parent!==rig)throw Error('sky-court source floor/camera mismatch');
 if(!Array.isArray(solids)||solids.length!==6||textures.length!==(rich?8:6)||!valid(fx)||textures.some(x=>!valid(x))||solids.some((r,i)=>r?.key!==solidKeys[i]||r.positions.length<21||r.indices.length%3||r.uvs.length*3!==r.positions.length*2||r.normals.length!==r.positions.length))throw Error('sky-court invalid source relief');
 const sourceHost=rig.parent;if(!sourceHost||!valid(sourceHost))throw Error('sky-court missing original host');
 const own:Asset[]=[],refs:Asset[]=[],slots:Node[]=[],rs:MeshRenderer[]=[],meshes:Mesh[]=[],mats:Material[]=[],childPose=[0,0,0],identity=Array(49).fill(-1),types=Array(49).fill(-1),cells=Array(49).fill(-1);
 const owners:Node[]=[];for(let p:Node|null=deck.parent;p;p=p.parent){owners.push(p);if(p===rig)break;}
 if(owners[owners.length-1]!==rig||!valid(deckMesh))throw Error('sky-court missing rig ownership');
 const bytes=new Uint8Array(8*(rich?16:8)*4),mask=new Texture2D(),surface=new Material();own.push(mask,surface);
 let beds:MainlandBeds|null=null,garden:SkyCourtGarden|null=null;
 const baseCameraParent=cam.node.parent;let shown=false,paused=true,dead=false,dirty=true,clock=false,stable:any=null,raw:(()=>any)|null=null,tokenNow='',lastToken='',attempt='',schema:ReturnType<typeof skyLens>=null,w=0,h=0,motion:SkyPieceMotion|undefined,presentedBoard:any=null,presentedVisual=false;

 // Classic Cocos 3.8.8 pipeline emits the exact render-scene Camera before and after its flows.
 // A generic director after_draw, a different camera, or a prewarm camera rect is not evidence.
 const events=director.root?.pipelineEvent,BEGIN='render-camera-begin' as any,END='render-camera-end' as any;
 let renderable=()=>false,nearFarStamp=()=>'';
 const surfaceProof=new NativeDrawProof();
 let handle=cam.camera,observing=false;
 const selectedFrame=new SelectedDrawFrame(()=>cam.camera,()=>!dead&&renderable()?nearFarStamp():null,()=>surfaceProof.generation);
 const revokeDraw=()=>selectedFrame.invalidate();let stopLifecycle:()=>void=()=>{};
 // Touch transforms change the render model bounds. Apply them between the previous
 // frame's inspection and this frame's engine transform pass, never in an input callback.
 const lift=new TouchLift();let brushed=-1,pending:BoardGesture|null|undefined;
 const onBefore=()=>{
  if(dead)return;selectedFrame.start();
  if(garden&&shown&&!paused)garden.tick(director.getDeltaTime());
  if(!mainline||pending===undefined)return;
  const g=pending;pending=undefined;lift.release();
  if(!g||!shown||paused||tokenNow||!stable||g.attempt!==attempt)return;
  const k=cells.indexOf(g.index);if(k>=0)lift.move(slots[k],g,Math.abs(anchors[1][0]-anchors[0][0]));
 },onAfter=()=>{if(!dead)selectedFrame.finish();};
 const onBegin=(camera:unknown)=>{if(!dead)selectedFrame.begin(camera);},onEnd=(camera:unknown)=>{if(!dead)selectedFrame.end(camera);};
 const tick=()=>{if(!dead&&shown&&!paused){motion!.tick(director.getDeltaTime());arm();}};
 function arm(){if(!dead&&dirty){mask.uploadData(bytes);dirty=false;}const want=!!(!dead&&shown&&!paused&&motion?.busy);if(want===clock)return;clock=want;if(want)director.on(Director.EVENT_BEFORE_DRAW,tick);else director.off(Director.EVENT_BEFORE_DRAW,tick);}
 function cancel(){if(mainline){pending=undefined;lift.release();brushed=-1;if(tokenNow)lastToken='';}tokenNow='';motion?.cancel();arm();}
 let gather:GatherPieces|undefined,bloom:FirstBreeze|undefined;
 function destroy(){if(dead)return;dead=true;bloom?.stop();gather?.reset();stopLifecycle();revokeDraw();
  if(observing){observing=false;events?.off(BEGIN,onBegin);events?.off(END,onEnd);director.off(Director.EVENT_BEFORE_DRAW,onBefore);director.off(Director.EVENT_AFTER_DRAW,onAfter);}
  arm();motion?.dispose();garden?.dispose();garden=null;beds?.dispose();beds=null;stable=null;raw=null;presentedBoard=null;
  if(valid(cam.node)&&cam.node.parent===deck&&valid(baseCameraParent))cam.node.setParent(baseCameraParent);
  if(valid(dr)&&dr!.sharedMaterials[0]===surface)dr!.setSharedMaterial(origin!,0);
  skyOwnedMaterials.delete(dr!);for(const r of rs)skyOwnedMaterials.delete(r);for(const n of slots)if(valid(n)){n.active=false;n.destroy();}
  for(const a of own.reverse())if(valid(a))a.destroy();for(const a of refs.reverse())a.decRef();
 }
 try{
 for(const a of [fx,...textures]){a.addRef();refs.push(a);}
 mask.reset({width:8,height:rich?16:8,format:Texture2D.PixelFormat.RGBA8888});mask.setFilters(Texture2D.Filter.NEAREST,Texture2D.Filter.NEAREST);mask.setMipFilter(Texture2D.Filter.NONE);mask.setWrapMode(Texture2D.WrapMode.CLAMP_TO_EDGE,Texture2D.WrapMode.CLAMP_TO_EDGE);
 surface.copy(origin,{effectAsset:fx});surface.name=origin.name;if(!surface.validate()||!surface.passes[0]?.getHandle('skyPulseMask'))throw Error('sky-court native receiver shader missing');surface.setProperty('skyPulseMask',mask);dr.setSharedMaterial(surface,0);skyOwnedMaterials.set(dr,surface);arm();
 if(rich)for(const [j,n] of ['skyMoss','skyRoots'].entries()){if(!surface.passes[0]?.getHandle(n))throw Error('sky mechanic shader missing '+n);surface.setProperty(n,textures[6+j]);}
 for(let i=0;i<variants;i++){
   if(themed){
    const piece=keepsakeMesh('skycity',i,.516),dye=keepsakeInk();own.push(piece,dye);meshes.push(piece);mats.push(dye);continue
   }
   const r=solids[i%6],g=i<6?{positions:r.positions,indices:r.indices,normals:r.normals,uvs:r.uvs}:reliefGeometry(r,i),mesh=utils.createMesh(mainline?courtRelief(g):g,undefined,{calculateBounds:true}),mat=new Material();own.push(mesh,mat);meshes.push(mesh);mats.push(mat);
   if(mainline)mat.initialize({effectName:'builtin-unlit',defines:{USE_TEXTURE:true,USE_VERTEX_COLOR:true}});
   else {mat.initialize({effectName:'builtin-standard',defines:{USE_ALBEDO_MAP:true,USE_VERTEX_COLOR:i>=6}});mat.setProperty('roughness',.48);}
   mat.setProperty('mainTexture',textures[i%6]);}
 const feed=mainline?new NativeFeed(reducedMotion):undefined;
 if(mainline)garden=new SkyCourtGarden(deck,fx,mask,textures,themed?[]:mats,rise,Number(stage.slice(-2)),feed);
 for(let i=0;i<49;i++){const n=new Node('SkyCourtSlot-'+i),child=new Node('Relief');slots.push(n);n.active=false;n.layer=child.layer=deck.layer;deck.addChild(n);n.addChild(child);rs.push(child.addComponent(MeshRenderer));}
 // Same local coordinates as the source palette deck. The original animation moves
 // the camera, reliefs, contact shade and botanical obstacles together.
 if(mainline)beds=new MainlandBeds(deck,anchors.map(centre=>({centre,rotation:[0,0,0,1],width:.55})));
 gather=new GatherPieces(slots,size=>beds?.settle(size,k=>cells[k]));
 if(mainline)bloom=new FirstBreeze(slots,k=>cells[k],s=>beds?.settle(s,k=>cells[k],true),true);
 motion=new SkyPieceMotion({
  piece(k,id,type,cell,x,lift,z,scale,special){const v=rich?variant(type,special):type;const n=slots[k],r=rs[k],d=seats[cell*6+type];
    if(identity[k]!==id||types[k]!==v||cells[k]!==cell||n.active!==(scale>0)||!eqv(n.position,[x,d[0]+lift,z])||!eqv(n.scale,[scale,scale,scale])||!eqq(n.rotation,d.slice(1)))revokeDraw();
    // Cocos 3.8.8 retains a disabled slot's Model. Its mesh setter rebuilds
    // submeshes and local bounds only while the renderer is enabled in hierarchy.
    if(types[k]!==v){
     if(!n.active)n.active=true;
     r.mesh=meshes[v];r.setSharedMaterial(mats[v],0,true);skyOwnedMaterials.set(r,mats[v]);
    }
    types[k]=v;cells[k]=cell;identity[k]=id;
    n.setPosition(x,d[0]+lift,z);n.setRotation(new Quat(d[1],d[2],d[3],d[4]));n.setScale(scale,scale,scale);n.active=scale>0;},
  off(k){if(slots[k].active||identity[k]>=0)revokeDraw();slots[k].active=false;identity[k]=types[k]=cells[k]=-1;},
  cloud:(col,x,y,z,size)=>garden?.carry(col,x,y,z,size),clearClouds:()=>garden?.releaseClouds(),
  ring(i,r,e){const o=4*((i%7)+8*Math.floor(i/7));bytes[o]=Math.round(Math.min(1,r/1.4)*255);bytes[o+1]=Math.round(Math.min(1,e)*255);dirty=true;}
 },mainline,feed);
 // Source GLB node #63 is identity-TRS with no animation channel. Only its common
 // float-root parent (#77) translates/rotates in sky_ambient_loop. Never pin the world pose.
 const deckPose=()=>eqv(deck.position,[0,0,0])&&eqq(deck.rotation,[0,0,0,1])&&eqv(deck.scale,[1,1,1]);
 const scaleOK=()=>{const sc=deck.worldScale;return Number.isFinite(sc.x)&&sc.x>0&&finite(sc.y,sc.x)&&finite(sc.z,sc.x);};
 const rigPose=()=>valid(sourceHost)&&rig.parent===sourceHost&&eqv(rig.position,[0,0,0])&&eqq(rig.rotation,[0,0,0,1])&&eqv(rig.scale,[1,1,1]);
 const rootChain=()=>rigPose()&&owners.every((p,i)=>valid(p)&&normQ(p.rotation)&&(i>0?owners[i-1].parent===p:deck.parent===p));
 // Enclose every native symbol with a conservative radius, plus the maximum
 // refill lift .16 m; a depth certificate includes every court corner and seat.
 const radius=solids.reduce((m:number,r:any)=>{for(let i=0;i<r.positions.length;i+=3)m=Math.max(m,Math.hypot(r.positions[i],r.positions[i+1],r.positions[i+2]));return m;},0)+.16+(rich?.017:0);
 const clipBounds=new Map<string,[number,number]>();
 const clipOK=(p:NonNullable<ReturnType<typeof skyLens>>)=>{
  if(!scaleOK()||!Number.isFinite(radius)||!Number.isFinite(cam.near)||!Number.isFinite(cam.far)||cam.near<=0||cam.far<=cam.near)return false;
  const key=p.position.join(',')+'/'+p.rotationXYZW.join(',');let bounds=clipBounds.get(key);
  if(!bounds){const [qx,,,qw]=p.rotationXYZW,fy=2*qx*qw,fz=-(1-2*qx*qx);
   const depth=(a:number[])=>((a[1]-p.position[1])*fy+(a[2]-p.position[2])*fz);
   let lo=Infinity,hi=-Infinity;for(const row of corners)for(const c of row){const z=depth(c);lo=Math.min(lo,z);hi=Math.max(hi,z);}
   for(let i=0;i<49;i++){const a=anchors[i];for(let t=0;t<6;t++){const z=depth([a[0],seats[i*6+t][0],a[2]]);lo=Math.min(lo,z-radius);hi=Math.max(hi,z+radius);}}
   bounds=[lo,hi];clipBounds.set(key,bounds);
  }
  const sc=deck.worldScale.x;return bounds[0]*sc>cam.near&&bounds[1]*sc<cam.far;
 };
 nearFarStamp=()=>[w,h,cam.near,cam.far,deck.worldScale.x].join(':');
 const lensOK=()=>{const p=schema,v=managedBoardViewport();
  return !!p&&v.width===w&&v.height===h&&!cam.targetTexture&&valid(cam)&&isValid(cam.node,true)&&cam.enabledInHierarchy&&
   cam.node.parent===deck&&cam.node.activeInHierarchy&&cam.visibility===deck.layer&&cam.projection===Camera.ProjectionType.PERSPECTIVE&&
   cam.fovAxis===Camera.FOVAxis.VERTICAL&&finite(cam.fov,34)&&finite(cam.rect.x,0)&&finite(cam.rect.y,0)&&finite(cam.rect.width,1)&&finite(cam.rect.height,1)&&
   eqv(cam.node.position,p.position)&&eqq(cam.node.rotation,p.rotationXYZW)&&eqv(cam.node.scale,[1,1,1])&&deckPose()&&rootChain()&&clipOK(p);};
 const artOK=()=>!rich||['skyMoss','skyRoots'].every((k,j)=>valid(textures[6+j])&&surface.getProperty(k)===textures[6+j]);
 const materialOK=()=>artOK()&&deck.activeInHierarchy&&valid(deck)&&valid(rig)&&rig.activeInHierarchy&&owners.every(p=>p.activeInHierarchy)&&
   valid(dr)&&dr.enabledInHierarchy&&valid(deckMesh)&&dr.mesh===deckMesh&&valid(surface)&&surface.validate()&&valid(fx)&&valid(mask)&&
   surface.effectAsset===fx&&dr.sharedMaterials.length===1&&dr.sharedMaterials[0]===surface&&dr.getRenderMaterial(0)===surface&&surface.getProperty('skyPulseMask')===mask;
 // Check the engine render-model attachment, not merely component.enabled.
 // These are actual public 3.8.8 Model/SubModel getters. They cannot certify GPU pixels.
 // Root._frameMoveProcess in 3.8.8 updates render camera and scene models BEFORE
 // Classic render-camera-begin. MeshRenderer creates its Model bounds from mesh.struct;
 // Model.updateTransform uses AABB.transform on its node's current world matrix. Validate,
 // never repair or force-update these values: a corrupted/culled draw may not spend a turn.
 const expectedLocal=geometry.AABB.create(),expectedWorld=geometry.AABB.create();
 const close=(a:number,b:number)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=.0001+Math.abs(b)*1e-6;
 const sameVec=(a:{x:number;y:number;z:number},b:{x:number;y:number;z:number})=>close(a.x,b.x)&&close(a.y,b.y)&&close(a.z,b.z);
 const sameBounds=(a:geometry.AABB,b:geometry.AABB)=>sameVec(a.center,b.center)&&sameVec(a.halfExtents,b.halfExtents)&&a.halfExtents.x>0&&a.halfExtents.y>0&&a.halfExtents.z>0;
 const modelOK=(r:MeshRenderer,present:ReadonlySet<any>)=>{const m=r.model,c=cam.camera,mesh=r.mesh,sm=mesh?.renderingSubMeshes;
  if(!c?.scene||!c.frustum||!m||!m.inited||!m.enabled||m.node!==r.node||m.transform!==r.node||m.scene!==c.scene||!present.has(m)||c.scene.isCulledByLod(c,m)||
   !sm||m.subModels.length!==sm.length||!sm.length||!m.subModels.every((s,i)=>s.subMesh===sm[i]&&!!s.inputAssembler&&!!s.passes.length))return false;
  const min=mesh!.struct.minPosition,max=mesh!.struct.maxPosition,local=m.modelBounds,world=m.worldBounds;
  if(!min||!max||!local||!world)return false;
  geometry.AABB.fromPoints(expectedLocal,min,max);
  if(!sameBounds(local,expectedLocal))return false;
  geometry.AABB.transform(expectedWorld,expectedLocal,r.node.worldMatrix);
  return sameBounds(world,expectedWorld)&&!!geometry.intersect.aabbFrustum(world,c.frustum);
 };
 // Verify the low-level render camera too: a valid component wrapper alone does not
 // guarantee its actual projection, clipping or pixel aspect.
 const probePoints:V3[]=[anchors[0] as unknown as V3,anchors[6] as unknown as V3,anchors[42] as unknown as V3,anchors[48] as unknown as V3,[anchors[24][0],anchors[24][1]+.4,anchors[24][2]]];
 const probes=probePoints.map(a=>new Vec3(...a)),world=new Vec3(),screen=new Vec3();let probeKey='',expected:ReturnType<typeof kitProject>[]=[];
 const nativeLensOK=()=>{const c=cam.camera,v=c?.viewport,win=director.root?.mainWindow,p=schema;
  if(!c||!v||!win||!p||!win.swapchain||!c.enabled||c.node!==cam.node||!valid(c.node)||!c.scene||c.scene!==cam.node.scene?.renderScene||
   c.window!==win||!win.cameras.includes(c)||c.visibility!==cam.visibility||c.projectionType!==cam.projection||c.fovAxis!==cam.fovAxis||
   !finite(c.fov,34*Math.PI/180)||!finite(c.nearClip,cam.near)||!finite(c.farClip,cam.far)||
   !finite(v.x,0)||!finite(v.y,0)||!finite(v.width,1)||!finite(v.height,1))return false;
  if(!handle)handle=c;if(handle!==c||!surfaceProof.check(c))return false;
  const rw=c.width,rh=c.height,even=(win.swapchain.surfaceTransform%2)===0;
  if(!(rw>0&&rh>0)||rw!==(even?win.width:win.height)||rh!==(even?win.height:win.width)||
     !Number.isFinite(c.aspect)||Math.abs(c.aspect-rw/rh)>1e-5||Math.abs(rw/rh*h-w)>1)return false;
  const key=w+'x'+h;if(key!==probeKey){expected=probePoints.map(a=>kitProject(p,w,h,a));probeKey=key;}
  // Test the actual submitted view-projection matrix in screen pixels, including
  // a non-coplanar point. Both the lens and anchors travel with the live deck.
  const wm=deck.worldMatrix;for(let i=0;i<probes.length;i++){const e=expected[i];if(!e)return false;
   Vec3.transformMat4(world,probes[i],wm);c.worldToScreen(screen,world);
   if(!Number.isFinite(screen.x)||!Number.isFinite(screen.y)||!Number.isFinite(screen.z)||screen.z<0||screen.z>1||
     Math.abs(screen.x*w/rw-e.x)>.8||Math.abs((1-screen.y/rh)*h-e.y)>.8)return false;}
  return true;};
 // The existing render callback owns the frame snapshot. Never clone/poll R5 per draw.
 renderable=()=>{try{
  if(dead||bloom?.active||!shown||director.root?.pipelineEvent!==events||!lensOK()||!nativeLensOK()||!materialOK())return false;
  const c=cam.camera;if(!c.scene||c.frustum.planes.length!==6||c.frustum.planes.some(p=>![p.n.x,p.n.y,p.n.z,p.d].every(Number.isFinite)||Math.hypot(p.n.x,p.n.y,p.n.z)<1e-6))return false;
  const present=new Set(c.scene.models);
  // A real all-49 removal has a fully empty terminal pose before the drop. No
  // empty deck can become an input board or pass the 49-piece steady-state check.
  const emptyClear=mainline&&presentedVisual&&!!tokenNow&&motion?.currentToken===tokenNow&&motion?.clearedDeck;
  return modelOK(dr,present)&&(!beds||beds.drawn(r=>modelOK(r,present)))&&(slots.some(n=>n.active)||emptyClear)&&slots.every((n,k)=>!n.active||(n.activeInHierarchy&&valid(rs[k])&&rs[k].enabledInHierarchy&&modelOK(rs[k],present)))&&
   (presentedVisual||boardGeometryOK(presentedBoard));
 }catch{return false;}};
 const presentedDraw=()=>selectedFrame.inspect()&&!!skyAdmission(w,h);
 function paintMechanics(a:any,write:boolean){if(!rich)return true;const rows=mechanismRows(a);let ok=true;
  for(let i=0;i<rows.length;i++){if(i<256&&i%4<2)continue;
   // Mainline already seats three-dimensional moss and braided shoots.
   // The blue byte would draw the old thumbnail again on each cell edge.
   if(beds&&i<256&&i%4===2)rows[i]=0;
   if(rows[i]===bytes[i])continue;ok=false;if(write)bytes[i]=rows[i];}
  if(write&&!ok){dirty=true;revokeDraw();}return ok;}
 const matches=(s:any,a:any)=>s?.provider===(mainline?'mainline-v33':'regional-r05')&&a?.provider===s.provider&&a.active?.stageId===stage&&s.active?.stageId===stage&&s.active?.attemptId===a?.active?.attemptId&&s.state===a.state&&!s.hidden&&!a.hidden&&(s.visual?.token??null)===(a.visual?.token??null);
 const boardMatch=(a:any,b:any)=>Array.isArray(a)&&a.length===49&&Array.isArray(b)&&b.length===49&&a.every((x,i)=>x?.id===b[i]?.id&&x?.type===b[i]?.type&&x?.special===b[i]?.special);
 const boardGeometryOK=(board:any)=>{if(!Array.isArray(board)||board.length!==49)return false;
   if(deck.children.filter(n=>n.name.startsWith('SkyCourtSlot-')).length!==49){revokeDraw();return false;}
   const taken=new Set<number>(),ids=new Set<number>();for(let k=0;k<49;k++){const i=cells[k],v=types[k],type=v%6,node=slots[k],rr=rs[k],tile=board[i],d=seats[i*6+type],p=anchors[i];
    if(!d||!p||!tile||tile.id!==identity[k]||tile.type!==type||(rich&&v!==variant(type,tile.special))||taken.has(i)||ids.has(tile.id)||!valid(node)||node.parent!==deck||node.name!=='SkyCourtSlot-'+k||node.children.length!==1||!node.activeInHierarchy||!valid(rr)||!rr.enabledInHierarchy||!valid(rr.node)||rr.node.parent!==node||!rr.node.activeInHierarchy||rr.node.layer!==deck.layer||!eqv(rr.node.position,childPose)||!eqq(rr.node.rotation,[0,0,0,1])||!eqv(rr.node.scale,[1,1,1])||rr.mesh!==meshes[v]||!valid(meshes[v])||!valid(mats[v])||!valid(textures[type])||rr.sharedMaterials.length!==1||rr.sharedMaterials[0]!==mats[v]||rr.getRenderMaterial(0)!==mats[v]||(!themed&&mats[v].getProperty('mainTexture')!==textures[type])||themed&&mats[v].effectName!=='builtin-unlit'||!eqv(lift.pose(node),[p[0],d[0],p[2]])||!eqq(node.rotation,d.slice(1))||!eqv(node.scale,[1,1,1])){revokeDraw();return false;}
    ids.add(tile.id);taken.add(i);}
   return taken.size===49;};
 const presentation:NativeBoardPresentation & {bindAuthority(f:()=>any):void}={
  gesture(g){
    if(!g){if(mainline)pending=null;else lift.release();brushed=-1;return;}
    if(dead||paused||!shown||tokenNow||!stable||g.attempt!==attempt)return;
    const k=cells.indexOf(g.index);if(k<0)return;
    if(mainline)pending=g;else lift.move(slots[k],g,Math.abs(anchors[1][0]-anchors[0][0]));
    const i=g.target>=0?g.target:g.index;
    if(i!==brushed){brushed=i;motion?.touchCell(i);arm();}
  },
  validateEntry(width,height){
   // A hidden lease deliberately has inactive ancestors and no installed tile identities.
   // Validate the actual allocated source references/ownership, not enabledInHierarchy, before R5 opens/writes.
   const p=skyAdmission(width,height);
   return !dead&&!!events&&!!p&&deckPose()&&rootChain()&&clipOK(p)&&valid(cam)&&valid(cam.node)&&cam.node.active&&cam.node.parent===baseCameraParent&&
    (!cam.camera||(cam.camera.node===cam.node&&valid(cam.camera.node)))&&
    !cam.targetTexture&&cam.visibility===deck.layer&&cam.projection===Camera.ProjectionType.PERSPECTIVE&&valid(rig)&&valid(deck)&&
    // Hidden ManagedNativeBoardHost is intentional, but the authored rig chain itself must be locally active.
    // Do not test activeInHierarchy or the 49 initially inactive piece slots: provider has not painted them yet.
    deck.active&&owners.every((p,i)=>valid(p)&&p.active&&(i>0?owners[i-1].parent===p:deck.parent===p))&&
    valid(dr)&&dr.enabled&&dr.mesh===deckMesh&&valid(deckMesh)&&deckMesh.uuid===floorId&&valid(origin)&&origin.uuid===paletteId&&
    valid(surface)&&surface.validate()&&valid(fx)&&valid(mask)&&surface.effectAsset===fx&&dr.sharedMaterials.length===1&&
    dr.sharedMaterials[0]===surface&&surface.getProperty('skyPulseMask')===mask&&
    artOK()&&textures.every(valid)&&meshes.length===variants&&meshes.every(valid)&&mats.length===variants&&mats.every(m=>valid(m)&&m.validate())&&
    deck.children.filter(n=>n.name.startsWith('SkyCourtSlot-')).length===49&&slots.every((n,i)=>valid(n)&&n.parent===deck&&
    n.name==='SkyCourtSlot-'+i&&n.children.length===1&&valid(rs[i])&&rs[i].enabled&&valid(rs[i].node)&&rs[i].node.active&&rs[i].node.parent===n);
  },
  presentedDraw,onDrawLost:fn=>selectedFrame.onLost(fn),
  ...(mainline?{atMotionEnd:()=>!dead&&shown&&!paused&&!!tokenNow&&raw?.()?.visual?.token===tokenNow&&!!motion?.reachedTarget&&presentedDraw()}:{}),
  bindAuthority(f){raw=f;},
  canInput(stageId){const a=raw?.();
   if(dead||!shown||paused||tokenNow||!stable||!a||!matches(stable,a)||stage!==stageId||!boardMatch(stable.active.board,a.active.board)||!presentedDraw())return false;
   if(!materialOK()){revokeDraw();return false;}
   return (!beds||beds.matches(a.active))&&paintMechanics(a.active,false)&&boardGeometryOK(a.active.board);},
  render(s){
   if(dead)return;
   gather?.begin(s);
   const a=raw?.(),ok=!!a&&matches(s,a)&&!s.readOnly;
   // The mainline port refreshes between preview and commit. A pure preview has
   // exactly the same geometry. Retain the certified pose until the next draw.
   if(mainline&&ok&&stable&&!tokenNow&&!s.visual&&s.state==='run.ready'&&attempt===s.active.attemptId&&
     boardMatch(s.active.board,a.active.board)&&boardMatch(presentedBoard,s.active.board)&&
     beds?.matches(s.active)&&paintMechanics(s.active,false)&&boardGeometryOK(s.active.board)){
    stable=s;return;
   }
   pending=undefined;lift.release();brushed=-1;if(!ok)return;stable=null;
   if(attempt!==a.active.attemptId){cancel();lastToken='';attempt=a.active.attemptId;}
   if(!s.visual&&!boardMatch(s.active.board,a.active.board))return;
   if(beds?.sync(s.active))revokeDraw();
   if(!s.visual&&s.state==='run.ready')garden?.steps(s.active.actions?.length??0);
   paintMechanics(s.active,true);presentedBoard=s.active.board;presentedVisual=!!s.visual;motion!.render(s);gather?.finish(s);
   if(!s.visual&&s.state==='run.ready')stable=s;arm();},
  start(v,s){const a=raw?.();if(dead||!shown||paused||!a||!matches(s,a)||s.active.attemptId!==attempt||!v?.token||s.visual?.token!==v.token||a.visual?.kind!==v.kind||lastToken===v.token)return;
   if(mainline&&(!boardMatch(a.visual.beforeState?.board,s.active.board)||!boardMatch(a.visual.afterState?.board,a.visual.after)))throw Error('sky mainline frame mismatch');
   stable=null;revokeDraw();tokenNow=lastToken=v.token;motion!.begin(a.visual,s.active.board);arm();},
  finish(t){if(dead||!shown||!t||t!==tokenNow||raw?.()?.visual?.token!==t)return;motion!.finish(t);tokenNow='';arm();},
  cancel(){lift.release();brushed=-1;if(!dead){stable=null;cancel();}}
 };
 function place(){if(!schema||!valid(cam.node))return;const p=schema;cam.node.setParent(deck);cam.node.setPosition(...p.position);cam.node.setRotation(new Quat(...p.rotationXYZW));cam.node.setScale(1,1,1);cam.fovAxis=Camera.FOVAxis.VERTICAL;cam.fov=34;}
 if(events){stopLifecycle=surfaceProof.watchGame(revokeDraw);observing=true;events.on(BEGIN,onBegin);events.on(END,onEnd);director.on(Director.EVENT_BEFORE_DRAW,onBefore);director.on(Director.EVENT_AFTER_DRAW,onAfter);}
 return {presentation,frame(width:number,height:number){w=width;h=height;const lens=skyAdmission(w,h);schema=lens?{...lens,position:[lens.position[0],lens.position[1]+rise,lens.position[2]] as const}:null;revokeDraw();if(schema)place();},
  setVisible(value:boolean){shown=value;revokeDraw();if(value){place();bloom?.show(stable);}else {bloom?.stop();stable=null;cancel();}},setPaused(value:boolean){paused=value;if(value){bloom?.stop();cancel();}},diagnostics:()=>({entrance:bloom?.progress,pieces:identity.filter(i=>i>=0).length,surface:'original-deck',inputLayout:schema?[w,h]:null,selectedCameraFrame:selectedFrame.certifiedTwice,token:tokenNow}),dispose:destroy};
 }catch(error){destroy();throw error;}
}
