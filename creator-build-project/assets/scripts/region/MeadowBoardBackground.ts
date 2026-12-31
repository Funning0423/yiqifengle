import {summerGrid} from './SummerField';
import {nativeMeadow,mainlineMeadow,fieldDressing} from './MeadowFieldProjection';
import {managedBoardViewport} from '../ui/ManagedBoardViewport';
import {fieldPrefab,mountField} from './MeadowFieldNative';
import {mountMeadowMillCraft} from './MeadowMillCraft';
import {mountMeadowLight} from './MeadowHorizonLight';
import {bgCamWant} from './BgCamGate';
import {createSceneFade} from './BoardBackgroundFade';
import { _decorator, Animation, Camera, Color, Component, EffectAsset, Material, MeshRenderer, Node, Prefab, SphereLight, Vec4, assetManager, director, game, Game, isValid, instantiate, utils } from 'cc';
import { REGIONS, loadRegionPrefab, mountRegion } from './RegionLoader';
import { MEADOW_SCENE_SOURCE, meadowScenePose } from './MeadowSceneData';
import { meadowBoardCamera,regionBoardSource } from './RegionBoardLanding';
import { applyCameraPose, fromLookAt } from '../world-r1/CameraPose';
import { uiNightWeight } from '../ui/NightTint';
import type { LevelBackgroundFactory } from '../world-r2/LevelBackground';
import { Cancellation } from '../world-r1/WorldFlowCore';
import { SkyNightTexture } from '../render/SkyNightTexture';
import { onDayNightChange } from '../world-r1/DayNightContract';
import { hexToRgb, regionNightNow, writeRegionBoardClear } from './RegionBoardNight';
import { grassWindUniform } from '../render/GlobalWind';
const {ccclass} = _decorator;
export const MEADOW_LAYER = 1 << 20;
function find(n:Node,name:string):Node|null { if(n.name===name)return n;for(const child of n.children){const hit=find(child,name);if(hit)return hit;}return null; }
function setLayer(n:Node) { n.layer=MEADOW_LAYER;for(const child of n.children)setLayer(child); }
function grassRenderer(r:MeshRenderer) { for(let n:Node|null=r.node;n;n=n.parent)if(n.name.startsWith('meadow_grass_instances.'))return true;return false; }
/** Imported palette material is shared by colour-bearing flowers and colourless
 * path/river/windmill meshes. A missing vertex colour defaults to black on GPU;
 * use a renderer-owned variant, preserving the authored texture and lighting. */
export function configureMeadowVertexColors(model:Node):string[] {
 const changed:string[]=[];
 for(const r of model.getComponentsInChildren(MeshRenderer)) {
  if(!r.mesh)continue;
  const hasColor=r.mesh.struct.vertexBundles.some(b=>b.attributes.some(a=>a.name==='a_color'));
  if(hasColor)continue;
  for(let i=0;i<r.sharedMaterials.length;i++) {
   const m=r.sharedMaterials[i];
   if(m?.passes.some(p=>p.defines.USE_VERTEX_COLOR)) {
    r.getMaterialInstance(i)?.recompileShaders({USE_VERTEX_COLOR:false});changed.push(r.node.name);
   }
  }
 }
 return changed;
}
export function loadWindEffect():Promise<EffectAsset> {
 const bundle=assetManager.getBundle(REGIONS.meadow.bundle);if(!bundle)return new Promise((ok,fail)=>assetManager.loadBundle(REGIONS.meadow.bundle,(e,b)=>e||!b?fail(e||Error("Meadow bundle missing")):b.load("meadow-grass-wind",EffectAsset,(err,asset)=>err||!asset?fail(err||Error("Meadow shader missing")):ok(asset))));
 return new Promise((ok,fail)=>bundle.load('meadow-grass-wind',EffectAsset,(error,effect)=>error||!effect?fail(error||Error('Meadow grass shader missing')):ok(effect)));
}
/** Preflight happens before exiting a saved result. Import/shader failures retain its rewards and retry action. */
export function validateModel(model:Node):MeshRenderer[] {
 for(const name of ['scene_root','player_spawn','windmill_sail_hub','wind_bell_frame_root','meadow_terrain','meadow_river'])if(!find(model,name))throw Error('Meadow anchor/mesh missing: '+name);
 const grass=model.getComponentsInChildren(MeshRenderer).filter(grassRenderer);if(grass.length!==5)throw Error('Meadow merged grass renderer count: '+grass.length);return grass;
}
export async function preflightMeadowScene():Promise<void> {
 const token=new Cancellation(),timer=setTimeout(()=>token.cancel(),12000);let model:Node|null=null,material:Material|null=null;
 try {
  const prefab=await token.wait(loadRegionPrefab(REGIONS.meadow));token.check();
  const effect=await token.wait(loadWindEffect());token.check();
  model=instantiate(prefab);model.active=false;validateModel(model);
  material=new Material();material.initialize({effectAsset:effect});if(!material.passes.length)throw Error('Meadow wind material unavailable');
 }finally{clearTimeout(timer);model?.destroy();material?.destroy();}
}
/** Same sRGB tint WorldFlowComponent.bindUnlitBackdrop gives env_cloud_layer at night. */
export const MEADOW_CLOUD_NIGHT_TINT:readonly number[]=[.22,.28,.43];
export function meadowCloudColor(w:number):number[]{const t=Math.max(0,Math.min(1,w));return MEADOW_CLOUD_NIGHT_TINT.map(k=>1+(k-1)*t);}
/** N2b: lit ground (meadow_terrain, meadow_river_bank) uses builtin-standard and is lit mostly by ambient, so the dimmed
 *  main light barely moves it. Grade its albedo with the grass journey-night constant (linear 0.16/0.20/0.28, the world
 *  lightScale x moon colour); mainColor is an sRGB colour property, so the sRGB equivalent is written. */
export const MEADOW_NIGHT_LINEAR:readonly number[]=[.277,.413,.624];
const linToSrgb=(c:number)=>c<=.0031308?c*12.92:1.055*Math.pow(c,1/2.4)-.055;
export function meadowGroundFactor(w:number,f?:readonly number[]):number[]{const t=Math.max(0,Math.min(1,w));return f?f.map(k=>1+(k-1)*t):MEADOW_NIGHT_LINEAR.map(k=>1+(linToSrgb(k)-1)*t);}
/** Keep the pale path separate from the grass during the handoff. */
export const MEADOW_PROP_NIGHT:readonly number[]=[.693,.74,.848];
// The mill sits against the sky. Keep its cream plaster and moving blades readable in moonlight.
const MILL_NIGHT:readonly number[]=[.953,.972,1];
export function meadowGroundMaterials(nodes:Array<Node|null>,f?:readonly number[],shared=false):Array<{m:Material,base:number[],f?:readonly number[]}>{
 const out:Array<{m:Material,base:number[],f?:readonly number[]}>=[];
 for(const node of nodes)if(node)for(const r of node.getComponentsInChildren(MeshRenderer))for(let i=0;i<r.sharedMaterials.length;i++){
  const m=shared?r.getSharedMaterial(i):r.getMaterialInstance(i),h=m?.passes[0]?.getHandle('mainColor');if(!m||!h)continue;
  const v=new Vec4();m.passes[0].getUniform(h,v);const base=[v.x,v.y,v.z,v.w].map(x=>Number.isFinite(x)?x:1);
  // uniform readback is linear; store sRGB so writing it back is lossless.
  const tone=f===MEADOW_PROP_NIGHT && /^windmill_(?:static_merged|sails)$/.test(node.name)?MILL_NIGHT:f;
  out.push({m,base:[linToSrgb(base[0]),linToSrgb(base[1]),linToSrgb(base[2]),base[3]],...(tone?{f:tone}:{})});
 }
 return out;
}
/** Collect builtin-unlit cloud material instances under `node` (instances, the shared glTF material stays untouched). */
export function meadowCloudMaterials(node:Node|null):Material[]{
 const out:Material[]=[];if(!node)return out;
 for(const r of node.getComponentsInChildren(MeshRenderer))for(let i=0;i<r.sharedMaterials.length;i++){const m=r.getMaterialInstance(i);if(m&&m.passes[0]?.getHandle('mainColor'))out.push(m);}
 return out;
}
@ccclass('MeadowSceneMotion')
export class MeadowSceneMotion extends Component {
 /** N2: journey mode (93-120 s night journey). Grass gets the world's lit-night grade (windParams.w=1) and the unlit
  *  meadow_clouds_near gets the env_cloud_layer night tint, both following uiNightWeight(). r4.2 item 9: the board background
  *  uses the same grade (it showed a daytime meadow at night after the swap); day is unchanged (weight 0 = factor 1). */
 journeyNight=false;
 /** r4.2 item 9: board only - the camera whose clear colour (the board sky) eases from dayClear to the journey's night sky. */
 boardCamera:Camera|null=null;dayClear:readonly number[]=[0x87,0xbf,0xc9];clouds:Material[]=[];grounds:Array<{m:Material,base:number[],f?:readonly number[]}>=[];
 grass:MeshRenderer[]=[];
 material:Material|null=null;sail:Node|null=null;light:SphereLight|null=null;hostPaused=true;visible=false;fieldTick?: (dt:number)=>void;fieldGust?:()=>number;
 millClock?:{frame:number;elapsed:number};private seconds=0;private hidden=false;
 get phaseS(){return this.seconds}
 onLoad(){game.on(Game.EVENT_HIDE,this.hide,this);game.on(Game.EVENT_SHOW,this.show,this);game.on('qfl-foreground',this.show,this);}
 private hide(){this.hidden=true;}private show(){this.hidden=false;}
 update(dt:number){
  /*QF_PROBE_BEGIN*/if(!(this as any)._qfGrassLogged){(this as any)._qfGrassLogged=1;try{const g=this.node.getComponentsInChildren(MeshRenderer).filter(grassRenderer).map(r=>({n:r.node.name,on:r.enabled&&r.node.activeInHierarchy,fx:r.sharedMaterials.map(m=>m?.effectName||m?.effectAsset?.name||'?').join('|')}));console.info('[QF_GRASS_FIRST_FRAME] '+JSON.stringify({host:this.node.name,frame:director.getTotalFrames(),grass:g}));}catch{}}/*QF_PROBE_END*/
  const clock=this.millClock;
  if(clock)this.seconds=clock.elapsed;
  if(this.visible&&!this.hostPaused&&!this.hidden&&Number.isFinite(dt)&&dt>0){
   const frame=director.getTotalFrames();
   if(!clock||frame!==clock.frame){
    this.seconds=(this.seconds+Math.min(dt,.1))%120;
    if(clock){clock.frame=frame;clock.elapsed=this.seconds;}
   }
  }
  if(this.visible&&!this.hostPaused&&!this.hidden)this.fieldTick?.(dt);
  // Phase lead returns to zero on the same token. At 280ms, 2.6 degrees
  // of sin² lead never reverses the 45°/s sails; the shared clock is untouched.
  const gust=this.fieldGust?.()??0;
  const night=uiNightWeight();
  if(this.sail&&isValid(this.sail,true))this.sail.setRotationFromEuler(0,0,(this.seconds%MEADOW_SCENE_SOURCE.windmillSeconds)*360/MEADOW_SCENE_SOURCE.windmillSeconds+2.6*gust);
  if(this.material){
   const w=grassWindUniform(),dir=new Vec4(w[0],w[1],w[2]*(1+.25*gust),0);
   const params=new Vec4(this.seconds,1,night,this.journeyNight?1:0);
   this.material.setProperty('windParams',params);this.material.setProperty('windDir',dir);
   // Night lighting can instantiate the renderer's material after arrival.
   // Read the active pass without creating new instances or scanning the scene.
   for(const r of this.grass){
    if(!r.isValid)continue;
    const actual=r.getRenderMaterial(0);
    if(actual&&actual!==this.material&&actual.effectAsset===this.material.effectAsset){
     actual.setProperty('windParams',params);actual.setProperty('windDir',dir);
    }
   }
  }
  if(this.journeyNight)for(const g of this.grounds){const k=meadowGroundFactor(night,g.f);g.m.setProperty('mainColor',new Vec4(g.base[0]*k[0],g.base[1]*k[1],g.base[2]*k[2],g.base[3]));}
  if(this.journeyNight)for(const m of this.clouds){const c=meadowCloudColor(night);m.setProperty('mainColor',new Vec4(c[0],c[1],c[2],1));}
  if(this.boardCamera&&isValid(this.boardCamera,true))writeRegionBoardClear(this.boardCamera,this.dayClear,night,(r,g,b)=>new Color(r,g,b,255));
 }
 diagnostics(){return {seconds:this.seconds,paused:this.hostPaused||this.hidden||!this.visible,windmillLoopSeconds:8,grassWaveSeconds:4};}
 onDestroy(){game.off(Game.EVENT_HIDE,this.hide,this);game.off(Game.EVENT_SHOW,this.show,this);game.off('qfl-foreground',this.show,this);this.grass=[];this.material=null;this.sail=null;this.light=null;}
}
/** r4.2 item 9: the board's own meadow_sky_dome takes the night sky picture (not night-only: it stays this board's day sky). */
export function mountMeadowBoardNightSky(model:Node):SkyNightTexture|null{
 const dome=find(model,'meadow_sky_dome');const r=dome?dome.getComponentsInChildren(MeshRenderer)[0]:null;if(!dome||!r)return null;
 const sky=dome.getComponent(SkyNightTexture)||dome.addComponent(SkyNightTexture);sky.skyRenderer=r;sky.setNightBlend(1);return sky;}
/** The actual meadow model renders behind the board at camera priority 44.
 * No static picture/RenderTexture substitute, world-camera write, save or progression mutation.
 * Bit20 is excluded by the committed world camera masks; check again at runtime.
 */
// One world-space stretch of water for the crest of the hill and the
// playable meadow. The sky, cloud layer and harbour remain independent.
// Colours modulate the existing unlit day/night tint. The restrained
// crosswind ripples diminish towards the far rim, not at the screen edge.
export function meadowEstuary(){
 const positions:number[]=[],colors:number[]=[],indices:number[]=[];
 const cols=12,rows=80;
 for(let j=0;j<=rows;j++){
  const t=j/rows;
  for(let i=0;i<=cols;i++){
   const x=520*(i/cols-.5),k=positions.length/3;
   const eddy=Math.sin(.027*x+.16*j)+.35*Math.sin(.061*x-.27*j);
   const z=520*(t-.5)+(j&&j<rows?1.3*eddy:0);
   const ripple=(.61*Math.sin(2.42*j+eddy)+.39*Math.sin(.69*j-1.4*eddy))*(1-.76*t);
   const a=.952+.016*t+.012*ripple;
   positions.push(x,0,z);colors.push(a+.007,a,a+.001,1);
   if(i&&j)indices.push(k-cols-2,k-1,k,k-cols-2,k,k-cols-1);
  }
 }
 const sheet=utils.createMesh({positions,colors,indices},undefined,{calculateBounds:true});
 const sea=new Material();
 sea.initialize({effectName:'builtin-unlit',defines:{USE_VERTEX_COLOR:true}});
 const tint=new Color('#3ba3d5');
 sea.setProperty('mainColor',tint);
 let night=false,wash:Material|null=null,mist:Node|null=null;
 const mix=new Color();
 function grade(dark:boolean){
  if(night===dark)return;
  night=dark;tint.set(dark?23:59,dark?66:163,dark?122:213,255);
  sea.setProperty('mainColor',tint);
 }
 function blend(plane:Node,u:number){
  if(u<=0||u>=1){
   if(mist?.active)mist.active=false;
   return;
  }
  if(!mist){
   mist=new Node('MeadowSeaMist');mist.layer=plane.layer;
   // The unlit pass tests the real depth. Lift it 12 mm to avoid
   // co-planar fragments without flooding the dock or the grassy bank.
   mist.setPosition(0,.012,0);plane.addChild(mist);
   wash=new Material();wash.initialize({effectName:'builtin-unlit',technique:1,defines:{USE_VERTEX_COLOR:true}});
   const r=mist.addComponent(MeshRenderer);r.mesh=sheet;r.setSharedMaterial(wash,0);
   r.shadowCastingMode=MeshRenderer.ShadowCastingMode.OFF;r.receiveShadow=MeshRenderer.ShadowReceivingMode.OFF;
  }
  mist.active=true;
  mix.set(tint.r,tint.g,tint.b,Math.round(255*u));wash!.setProperty('mainColor',mix);
 }
 function dispose(){
  if(mist&&isValid(mist,true))mist.destroy();
  wash?.destroy();sea.destroy();sheet.destroy();
 }
 return {sheet,sea,grade,blend,dispose};
}
/** Keep the same daylight as the sail landing. The board is an independent
 * scene lease. Share the island sky, never change its materials,
 * layers or visibility. Offsets are in the v0.8 meadow camera's local frame. */
function seaHorizon(scene:Node,rig:Node){
 const parts=['env_sky_dome','env_cloud_layer','env_sea_surface'].map(k=>find(scene,k)?.getComponent(MeshRenderer));
 if(parts.some((p,i)=>!p?.mesh||(i!==2&&!p.getSharedMaterial(0))))return null;
 const sky=new Node('MeadowHorizon');rig.addChild(sky);
 const bay=meadowEstuary();
 // Keep the distant waterline (z = -204) while pulling the near rim back
 // behind the meadow. The full sailing disc would flood the near hillside.
 const positions=[[9,1.35,42],[-3.12,2.21,46.1],[0,.44,-100]];
 parts.forEach((source,i)=>{
  const n=new Node('MeadowHorizon-'+i);sky.addChild(n);n.layer=MEADOW_LAYER;
  const [x,y,z]=positions[i];n.setPosition(x,y,z);n.setRotationFromEuler(0,180,0);if(i===2)n.setScale(.4,1,.4);
  const r=n.addComponent(MeshRenderer);r.mesh=i===2?bay.sheet:source!.mesh;
  r.setSharedMaterial(i===2?bay.sea:source!.getSharedMaterial(0)!,0);
 });
 return {sky,bay};
}
export const createMeadowBoardBackground:LevelBackgroundFactory=async({parent,token,selection})=>{
 const mainline=selection.provider==='mainline'&&mainlineMeadow(selection.stageId);
 const viewport=mainline?managedBoardViewport():null;
 // Only an unmeasured or unsafe mainline viewport retains the existing board-over-scene path.
 const native=selection.provider==='r5'&&nativeMeadow(selection.stageId)||!!viewport&&!!summerGrid(viewport.width,viewport.height);let field:ReturnType<typeof mountField>|null=null;
 let rig:Node|null=null,prefab:Prefab|null=null,effect:EffectAsset|null=null,material:Material|null=null,camera:Camera|null=null,motion:MeadowSceneMotion|null=null;
 let horizon:ReturnType<typeof seaHorizon>=null;
 const heldAssets:Array<{decRef():unknown}>=[];
 let releaseJoinery:()=>void=()=>{},releaseAir:()=>void=()=>{};
 let disposed=false,visible=false,paused=true,offCancel=()=>{},anchor:ReturnType<typeof meadowScenePose>|null=null,offNight=()=>{},nightSky:SkyNightTexture|null=null;
 const dispose=()=>{
  if(disposed)return;disposed=true;offCancel();offNight();releaseAir();releaseJoinery();field?.dispose();field=null;nightSky=null;
  if(camera&&isValid(camera,true))camera.enabled=false;
  if(rig&&isValid(rig,true)){rig.active=false;rig.destroy();}rig=null;camera=null;motion=null;
  horizon?.bay.dispose();horizon=null;
  material?.destroy();material=null;for(const asset of heldAssets.splice(0))asset.decRef();effect=null;prefab=null;
 };
 offCancel=token.onCancel(dispose);
 const waitAsset=async<T extends {addRef():unknown;decRef():unknown}>(pending:Promise<T>):Promise<T>=>{
  // Engine callbacks are not cancellable. Do not take ownership on a late completion.
  const asset=await token.wait(pending);token.check();if(disposed)throw Error('Meadow background disposed');asset.addRef();heldAssets.push(asset);return asset;
 };
 try{
  token.check();const scene=director.getScene();if(!scene||!isValid(parent,true))throw Error('Meadow scene owner missing');
  if(scene.getComponentsInChildren(Camera).some(c=>c.enabled&&(c.visibility&MEADOW_LAYER)!==0))throw Error('Meadow layer visible to an existing camera');
  prefab=await waitAsset(native&&!mainline?fieldPrefab("land"):loadRegionPrefab(REGIONS.meadow));effect=await waitAsset(loadWindEffect());token.check();if(!isValid(parent,true)||!isValid(scene,true))throw Error('Meadow scene owner destroyed during load');
  rig=new Node('MeadowLiveScene');rig.active=false;parent.addChild(rig);
  const model=mountRegion(REGIONS.meadow,prefab,rig);if(native)model.name=REGIONS.meadow.prefabName!;setLayer(model);
  // The lease owns its camera and animation clock; imported cameras and autoplay
  // must not race that ownership when the prefab becomes active.
  for(const c of model.getComponentsInChildren(Camera))c.enabled=false;
  for(const a of model.getComponentsInChildren(Animation)){a.playOnLoad=false;a.enabled=false;}
  const grass=validateModel(model);
  configureMeadowVertexColors(model);
  material=new Material();material.initialize({effectAsset:effect});if(!material.passes.length)throw Error('Meadow wind material unavailable');
  for(const r of grass){for(let i=0;i<r.sharedMaterials.length;i++)r.setSharedMaterial(material,i);r.shadowCastingMode=MeshRenderer.ShadowCastingMode.OFF;}
  const lightNode=new Node('MeadowKeyLight');lightNode.layer=MEADOW_LAYER;rig.addChild(lightNode);lightNode.setPosition(-25,80,25);
  const light=lightNode.addComponent(SphereLight);light.color=new Color('#fff3da');light.range=260;light.size=30;light.luminance*=12;light.visibility=MEADOW_LAYER;
  const cameraNode=new Node('MeadowBackgroundCamera');cameraNode.layer=MEADOW_LAYER;rig.addChild(cameraNode);camera=cameraNode.addComponent(Camera);
  camera.projection=Camera.ProjectionType.PERSPECTIVE;camera.fovAxis=Camera.FOVAxis.VERTICAL;camera.near=.1;camera.far=1000;camera.visibility=MEADOW_LAYER;
  camera.priority=44;camera.usePostProcess=false;camera.clearFlags=Camera.ClearFlag.SOLID_COLOR;camera.clearColor=new Color('#87bfc9');camera.enabled=false;
  motion=rig.addComponent(MeadowSceneMotion);motion.material=material;motion.grass=grass;motion.sail=find(model,'windmill_sail_hub');motion.light=light;
  // r4.2 item 9: night honours the world mode like the journey copy (same grade lists, see RegionJourneyAdapter) and the board's own
  // meadow_sky_dome (kept on: it is this board's day sky) gets the night picture once the mode is night (SkyNightTexture, blend
  // driven by WorldFlowComponent.applyDayNight from then on; day output unchanged at blend 0). Clear colour eases in motion.update.
  motion.journeyNight=true;motion.clouds=meadowCloudMaterials(find(model,'meadow_clouds_near'));
  motion.grounds=meadowGroundMaterials([find(model,'meadow_terrain'),find(model,'meadow_river_bank')]);
  motion.grounds.push(...meadowGroundMaterials([find(model,'meadow_path'),find(model,'windmill_static_merged'),find(model,'windmill_sails')],MEADOW_PROP_NIGHT));
  motion.boardCamera=camera;motion.dayClear=hexToRgb('#87bfc9');
  if(mainline){
   // Journey maps meadow local +z to world -z, including its sun and wind.
   // Turn model, camera and all 49 contacts together, preserving hit tests.
   if(native)rig.setRotationFromEuler(0,180,0);
   motion.millClock=regionBoardSource('meadow')?.millClock;
   light.enabled=false;
   horizon=seaHorizon(scene,rig);
  }
  const syncNight=()=>{if(disposed)return;const night=regionNightNow();if(night&&!horizon&&!nightSky)nightSky=mountMeadowBoardNightSky(model);if(nightSky&&isValid(nightSky,true))nightSky.setNightBlend(night?1:0);
   if(horizon){
    const [sky,cloud]=horizon.sky.children;
    sky.getComponent(MeshRenderer)?.getMaterialInstance(0)?.setProperty('mainColor',night?new Vec4(.20,.30,.52,1):new Vec4(1,1,1,1));
    cloud.getComponent(MeshRenderer)?.getMaterialInstance(0)?.setProperty('mainColor',night?new Vec4(.26,.34,.55,1):new Vec4(1,1,1,1));
    horizon.bay.grade(night);
   }
   // Keep the authored night dome when available and the old standalone fallback.
   for(const name of ['meadow_sky_dome','meadow_far_hills']){const backdrop=find(model,name);if(!backdrop)continue;for(const r of backdrop.getComponentsInChildren(MeshRenderer)){const shared=r.getSharedMaterial(0) as any;const effect=shared&&shared.effectName?String(shared.effectName):'';r.enabled=!horizon&&(!night||effect.includes('sky-unlit'));}}
  };
  syncNight();offNight=onDayNightChange(syncNight);
  if(native){
   const [crops,receiver,mill,margins]=mainline?[await waitAsset(fieldPrefab("crop")),null,null,null]:await Promise.all(['crop',fieldDressing(selection.stageId),'mill','margin'].map(key=>waitAsset(fieldPrefab(key))));
   token.check();field=mountField(selection.stageId,rig,model,camera,crops,receiver,mill,margins);
   if(mainline){
    releaseJoinery=mountMeadowMillCraft(model,camera,true,()=>motion!.phaseS);
    if(horizon)releaseAir=mountMeadowLight(model,camera,MEADOW_LAYER,()=>motion!.phaseS);
   }
   motion.fieldTick=dt=>field?.tick(dt);
   if(mainline)motion.fieldGust=()=>field?.gust??0;
   // Only the separate G5 challenge has deformable turf meshes.
   if(!mainline)motion.grounds.push(...meadowGroundMaterials(Array.from({length:49},(_,i)=>find(model,'G4_Sod_'+i))));
  }
  rig.active=true;/* r4.2 items 10/11: the scene switches on with the (still hidden) board host, not on the swap frame; visibility = camera */
  const fade=createSceneFade(()=>rig,()=>camera,'meadow');
  return {
   ...(field?{boardPresentation:field.presentation,nativePick:field.pick}:{}),
   setFade:a=>{if(!disposed)fade(a);},
   frame:(_portrait,layout)=>{if(disposed)return;token.check();if(!camera||!isValid(camera,true)||!isValid(camera.node,true))throw Error('Meadow camera owner destroyed');if(!layout||!(layout.width>0&&layout.height>0))throw Error('Meadow requires current board layout');
    if(field){field.frame(layout.width,layout.height);return;}const pose=meadowBoardCamera(layout.width,layout.height);if(!applyCameraPose(camera!,fromLookAt(pose),'meadow.board-background'))throw Error('Meadow camera pose rejected');
    if(anchor&&!applyCameraPose(camera!,fromLookAt(anchor),'meadow.node-anchor'))throw Error('Meadow node anchor rejected');},
   setAnchor:pose=>{if(disposed)return;anchor=pose;},
   setVisible:value=>{if(disposed)return;visible=value;bgCamWant(camera!,value);motion!.visible=value;field?.setVisible(value);},
   setPaused:value=>{if(disposed)return;paused=value;motion!.hostPaused=value;field?.setPaused(value);},
   diagnostics:()=>({renderer:'region-live-3d',region:'meadow',bundle:REGIONS.meadow.bundle,prefabName:REGIONS.meadow.prefabName,source:MEADOW_SCENE_SOURCE,nativeField:field?.diagnostics(),visible,paused,cameraPriority:44,layer:MEADOW_LAYER,motion:motion?.diagnostics()||null,dynamicTextureUploads:0}),
   dispose,
  };
 }catch(error){dispose();throw error;}
};
