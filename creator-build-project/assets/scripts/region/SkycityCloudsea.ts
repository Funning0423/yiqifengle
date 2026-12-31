import {airlight} from './FlightAtmosphere';
import {Mesh,MeshRenderer,utils,gfx,_decorator,Camera,Color,Component,Director,Material,Node,Prefab,director,instantiate,isValid} from 'cc';
import {REGION_BOARD_NIGHT_CLEAR,regionNightNow} from './RegionBoardNight';
import {SKYCITY_LEG_HEAVY_ENABLED} from './SkycityLegHeavy';
const {ccclass}=_decorator;
export const SKY_CLOUDSEA_HIDDEN=['env_sky_cloudsea','env_sky_cumulus_far'];
const seaOwners=new Set<SkycityCloudsea>();
const savedSeas=new Map<Node,boolean>();
const dayOwners=new Set<SkycityCloudsea>();
const savedDayNodes=new Map<Node,boolean>();
/** b17r13: the active state syncDay saved for a node it hides (undefined if it does not hold it); the lakeside leg hide reads it. */
export function cloudseaDaySaved(n:Node):boolean|undefined{return savedDayNodes.get(n);}
const savedDayCameras=new Map<Camera,{flags:number;color:Color}>();
function find(n:Node,name:string):Node|null{if(n.name===name)return n;for(const c of n.children){const hit=find(c,name);if(hit)return hit;}return null;}
/** Owns a sibling, never a child of skycity_float_root. Follows the placed prefab and its lease. */
@ccclass('SkycityCloudsea')
export class SkycityCloudsea extends Component{
  private soft:Node|null=null;
  private dome:Node|null=null;
  private shell:Mesh|null=null;
  private domeTint:Material|null=null;
  private evening:boolean|null=null;
  private horizon(night:boolean){
    if(!this.soft)return;
    if(!this.dome){
      const dome=this.dome=new Node('天空城·云上的暮色');
      dome.layer=this.node.layer;this.soft.addChild(dome);
      const m=this.domeTint=new Material();
      m.initialize({effectName:'builtin-unlit',defines:{USE_VERTEX_COLOR:true},states:{rasterizerState:{cullMode:gfx.CullMode.NONE}}});
      const r=dome.addComponent(MeshRenderer);r.setSharedMaterial(m,0);
      r.shadowCastingMode=MeshRenderer.ShadowCastingMode.OFF;r.receiveShadow=MeshRenderer.ShadowReceivingMode.OFF;
    }
    if(this.evening===night)return;
    const src=airlight(night);
    const old=this.shell;
    this.shell=utils.createMesh(src,undefined,{calculateBounds:true});
    this.dome.getComponent(MeshRenderer)!.mesh=this.shell;
    if(old&&isValid(old,true))old.destroy();
    this.evening=night;
  }
  private prefab:Prefab|null=null;
  private flightHidden=false;
  /** A/B: when skycity-leg heavy OFF, syncDay/camera far only on night flip or flightHidden change. */
  private daySynced=false;
  private farDone=false;
  private lastNight:boolean|null=null;
  mount(prefab:Prefab){
    this.prefab=prefab;prefab.addRef();this.soft=instantiate(prefab);this.soft.name='SkycityCloudseaSoft';
    this.node.parent!.addChild(this.soft);
    let palette:Material|null=null;
    // The base env_skycity GLB uses M_sky_palette; M_env_palette belongs to the soft GLB.
    for(const r of this.node.getComponentsInChildren(MeshRenderer))for(const m of r.sharedMaterials)if(m?.name==='M_sky_palette')palette=m;
    if(!palette)throw Error('skycity-shared-palette-missing');
    for(const r of this.soft.getComponentsInChildren(MeshRenderer)){r.setSharedMaterial(palette,0);r.shadowCastingMode=0;r.receiveShadow=0;}
    this.sync();
  }
  setFlightHidden(value:boolean){if(this.flightHidden===value){this.sync();return;}this.flightHidden=value;this.daySynced=false;this.farDone=false;this.sync();}
  private restoreDay(){
    dayOwners.delete(this);
    if(dayOwners.size)return;
    for(const [n,active] of savedDayNodes)if(isValid(n,true))n.active=active;
    savedDayNodes.clear();
    for(const [camera,home] of savedDayCameras)if(isValid(camera,true)){camera.clearFlags=home.flags;camera.clearColor=home.color;}
    savedDayCameras.clear();
  }
  private syncDay(scene:Node){
    // The soft sea is shown only after landing (also used by normal visits and qaShot).
    // Leave the existing flight/night backdrop untouched.
    // b16 P1-2 (运镜bot): at night the sky city has no backdrop of its own once the flight sky is gone, so every camera on its
    // layer kept the engine default clear (#333): the post-L12 skycity shot showed a flat grey upper half. Night now keeps the
    // room props as they are (no day hides) but clears to the region night sky (REGION_BOARD_NIGHT_CLEAR, the same sky the
    // skycity board eases to); day is unchanged. Both are restored on hide (restoreDay).
    const night=regionNightNow();
    const hide=(n:Node)=>{if(!savedDayNodes.has(n))savedDayNodes.set(n,n.active);n.active=false;};
    if(night&&savedDayNodes.size){for(const [n,active] of savedDayNodes)if(isValid(n,true)&&n.name!=='env_cloud_layer')n.active=active;for(const n of Array.from(savedDayNodes.keys()))if(n.name!=='env_cloud_layer')savedDayNodes.delete(n);}
    dayOwners.add(this);
    // b17r7 (运镜bot): night also hides the island room's env_cloud_layer (an unlit 270x36x370 m shell, night blue-grey). It wraps
    // the skycity / lakeside lenses: GGbot's Mac bisect (mac-diag-5095dfe, hideNode=env_cloud_layer) and the r7 test report's
    // dark-grey lakeside screen. Restored with the other day hides (restoreDay).
    if(night){const walkN=(n:Node,inRoom=false)=>{inRoom=inRoom||n.name==='room_no_original_chair';if(inRoom&&n.name==='env_cloud_layer')hide(n);for(const c of n.children)walkN(c,inRoom);};walkN(scene);
     const N=REGION_BOARD_NIGHT_CLEAR;this.clearCameras(scene,N[0],N[1],N[2]);return;}
    const walk=(n:Node,inRoom=false)=>{
      inRoom=inRoom||n.name==='room_no_original_chair';
      if(inRoom&&['env_sky_dome','env_cloud_layer','balloon_basket','balloon_envelope'].includes(n.name))hide(n);
      for(const c of n.children)walk(c,inRoom);
    };
    walk(scene);
    // The arriving balloon belongs to the journey rig, outside the old room.
    const owner=this.node.parent,vehicle=owner?.getChildByName('transport_balloon');
    // Only the journey owns the B5 exit. Its passenger is still a child of
    // the basket when the soft cloud sea is first switched on.
    if(vehicle&&owner?.name!=='RegionJourney-skycity')hide(vehicle);
    for(const n of savedDayNodes.keys())if(isValid(n,true))n.active=false;
    this.clearCameras(scene,156,202,223);
  }
  private clearCameras(scene:Node,r:number,g:number,b:number){
    for(const camera of scene.getComponentsInChildren(Camera))if(camera.enabled&&(camera.visibility&this.node.layer)!==0&&!(camera as any).__qfBoardClearOwner/* b16 复核4：棋盘相机的 clear 色由 SkycityBoardLive 渐变 */){
      if(!savedDayCameras.has(camera))savedDayCameras.set(camera,{flags:camera.clearFlags,color:new Color(camera.clearColor.r,camera.clearColor.g,camera.clearColor.b,camera.clearColor.a)});
      const c=camera.clearColor;if(camera.clearFlags===Camera.ClearFlag.SOLID_COLOR&&c.r===r&&c.g===g&&c.b===b)continue;
      camera.clearFlags=Camera.ClearFlag.SOLID_COLOR;camera.clearColor=new Color(r,g,b,255);
    }
  }
  private restoreSea(){
    this.restoreDay();
    seaOwners.delete(this);
    if(!seaOwners.size){for(const [n,active] of savedSeas)if(isValid(n,true))n.active=active;savedSeas.clear();}
  }
  private sync=()=>{
    if(!this.soft||!isValid(this.soft,true))return;
    if(this.soft.parent!==this.node.parent)this.soft.setParent(this.node.parent);
    this.soft.setPosition(this.node.position);this.soft.setRotation(this.node.rotation);this.soft.setScale(this.node.scale);
    this.soft.active=this.node.activeInHierarchy&&!this.flightHidden;
    const layer=(n:Node)=>{n.layer=this.node.layer;for(const c of n.children)layer(c);};layer(this.soft);
    for(const name of SKY_CLOUDSEA_HIDDEN){const n=find(this.node,name);if(n)n.active=false;}
    if(!this.soft.active){this.restoreSea();this.daySynced=false;this.farDone=false;this.lastNight=null;return;}
    for(const name of ['env_sky_cloud_small','env_sky_islets_far']){const n=find(this.node,name);if(n)n.active=true;}
    const scene=director.getScene();
    if(scene){
      const night=regionNightNow();
      // A/B: OFF → skip per-frame syncDay full-scene walk + camera far sweep after first settle / night flip.
      // Covers post-land walk-to-plaza continuous hitch (soft cloudsea enabled after setFlightHidden(false)).
      const needDay=SKYCITY_LEG_HEAVY_ENABLED||!this.daySynced||this.lastNight!==night;
      if(needDay){this.horizon(night);this.syncDay(scene);this.daySynced=true;this.lastNight=night;}
      else {seaOwners.add(this);}
      if(!savedSeas.size){const sea=find(scene,'env_sea_surface');if(sea)savedSeas.set(sea,sea.active);}
      for(const sea of savedSeas.keys())if(isValid(sea,true))sea.active=false;
      if(SKYCITY_LEG_HEAVY_ENABLED||!this.farDone){
        for(const camera of scene.getComponentsInChildren(Camera))if(camera.enabled&&(camera.visibility&this.node.layer)!==0&&camera.far<1200)camera.far=1200;
        this.farDone=true;
      }
    }
  };
  onEnable(){director.on(Director.EVENT_BEFORE_DRAW,this.sync);}
  onDisable(){director.off(Director.EVENT_BEFORE_DRAW,this.sync);if(this.soft&&isValid(this.soft,true))this.soft.active=false;this.restoreSea();}
  onDestroy(){if(this.shell&&isValid(this.shell,true))this.shell.destroy();if(this.domeTint&&isValid(this.domeTint,true))this.domeTint.destroy();if(this.soft&&isValid(this.soft,true))this.soft.destroy();this.prefab?.decRef();this.restoreSea();}
}
