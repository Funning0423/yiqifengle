import {lanternWash} from './LanternWash';
import {EffectAsset,Color,Vec3,Vec4,Director,director,ImageAsset,Material,Mesh,MeshRenderer,Node,Texture2D,utils,isValid} from 'cc';
// The narrow line of exposed mortar below the window used to cross
// the seated traveler's lips. Re-space the lower courses, preserving the
// sill, aperture and skirting. Use the final per-corner lightmap mesh so
// the day/night material switch and the source asset remain untouched.
function windowMasonry(p:number[]){
 const courses=[[.26528,.27647,.231],[.53634,.54722,.465],
                [.80709,.81797,.689],[1.07784,1.08903,1.109]];
 for(let i=0;i<p.length;i+=3){
  const y=p[i+1],z=p[i+2];if(y<.25||y>1.1||z>=-2.75)continue;
  const w=Math.min(1,(-2.75-z)/1.48),amount=w*w*(3-2*w);
  for(const row of courses){
   const k=Math.abs(y-row[0])<.00004?0:Math.abs(y-row[1])<.00004?1:-1;
   if(k<0)continue;
   p[i+1]+=amount*(row[2]+(k?.00345:-.00345)-y);break;
  }
 }
}
const names:Record<number,string>={89:'env_interior_props_merged',90:'env_interior_shell',91:'env_island_main',92:'env_island_props_merged',98:'env_lighthouse_ext'};
type Surface={r:MeshRenderer;was:Mesh;before:Material;mesh:Mesh;mounted?:Material};
type Chart={cast?:boolean;chair?:Vec4;name:string;mat:Material;lantern?:Material;land?:Material;moon?:boolean;parts:Surface[];tex:Texture2D|null;epoch:number};
// Wet sand was folded into the lit island. An inactive strip only counts
// when this exact owner replaced it and the live renderer still wears
// both the UV mesh and the lit shader. Weak keys never pin a closed island.
const regraded=new WeakMap<Node,{base:Surface;shader:Material;strip:Mesh}>();
export function shoreUnder(r:MeshRenderer):MeshRenderer|null{
 const current=regraded.get(r.node);
 if(!current||r.node.active||r.mesh!==current.strip||!r.enabled)return null;
 const {base,shader}=current,main=base.r;
 return isValid(main,true)&&isValid(shader,true)&&base.mounted===shader&&
   main.mesh===base.mesh&&main.sharedMaterials[0]===shader?main:null;
}
function evening(){
 let fx=EffectAsset.get('qf-coast-lantern');
 if(!fx){
  const def=lanternWash();
  fx=new EffectAsset(def.name);
  Object.assign(fx,{techniques:def.techniques,shaders:def.shaders});
  fx.onLoaded();
 }
 const m=new Material();
 m.initialize({effectAsset:fx});
 return m;
}
/** Baked diffuse visibility on the original static triangles. Moving foliage,
 * doors, characters, lighting and cameras still use the live scene. */
import {IslandVerge} from '../region/IslandVerge';
export class IslandLightAtlas {
 private verge:IslandVerge|null=null;
 private dead=false;private night:boolean|null=null;
 private groups:Chart[]=[];
 private stopFeet?:()=>void;
 // The v22 strip stands several cm above the terrain. It also crosses
 // the tide pool and clips the beach stars. Retain it for the fallback
 // renderer only. ShoreFoam still supplies the moving swash and run-up.
 private strand?:Node;
 private strandWasActive=false;
 private nextBind=0;
 private trackGround(g:Chart){
  if(!g.land||this.stopFeet||director.getTotalFrames()<this.nextBind)return;
  this.nextBind=director.getTotalFrames()+12;
  const all:Node[]=[];
  this.owner.scene?.walk(n=>{if(n.name==='B_PASS2G_CURSOR')n.walk(k=>{all.push(k)})});
  const find=(key:string)=>all.find(v=>v.name===key);
  // Original GLB labels are reversed. The vectors are on the loaded
  // sole, in ankle coordinates, not a fixed projected shoe decal.
  const left=find('foot.R'),right=find('foot.L'),hips=find('hips'),head=find('head');
  if(!left||!right||!hips||!head)return;
  const heights=new Vec4(),L=new Vec4(),R=new Vec4(),body=new Vec4();
  // Use the actual independent stool and the original mesh pivot. Follow
  // its lifetime even while the character is walking toward the door.
  const fitting=(globalThis as any).__windApricot===true;
  const stool=fitting?this.owner.scene?.getChildByPath('IsolatedWorldComposition/StationaryReferenceRoundStool'):null;
  function seat(chart:Chart,mat:Material){
   const state=chart.chair||(chart.chair=new Vec4());
   if(!stool||!isValid(stool,true)||!stool.activeInHierarchy){
    if(state.z||state.w){state.set(0,0,0,0);mat.setProperty('seatFrame',state)}
    return;
   }
   // Axis pair maps one world metre back to the unscaled reading_chair.
   const m=stool.worldMatrix,k=m.m00*m.m00+m.m02*m.m02;
   if(k<.00001)return;
   const x=m.m12-.087*m.m08,z=m.m14-.087*m.m10,ax=m.m00/k,az=m.m02/k;
   if(Math.abs(x-state.x)+Math.abs(z-state.y)+Math.abs(ax-state.z)+Math.abs(az-state.w)<.0001)return;
   state.set(x,z,ax,az);mat.setProperty('seatFrame',state);
  }
  const toe=new Vec3(),heel=new Vec3();
  const shoe=(n:Node,k:number,v:Vec4)=>{
   const m=n.worldMatrix;
   Vec3.transformMat4(toe,toe.set(k*.00136,.14542,.01305),m);
   Vec3.transformMat4(heel,heel.set(-k*.00111,-.00847,.09),m);
   v.set(heel.x,heel.z,toe.x,toe.z);
  };
  const gone=new Vec4(30,0,30,0);
  const tick=()=>{
   const bound=isValid(left,true)&&isValid(right,true)&&isValid(hips,true)&&isValid(head,true);
   const p=bound?hips.worldPosition:null;
   let sampled=false;
   // Both charts may be visible at the sill. Read the final pose once,
   // even when the room image resolves before the outdoor one.
   for(const chart of this.groups){
    const mat=chart.land,inside=chart.name==='room';
    if(!mat)continue;
    if(fitting&&inside)seat(chart,mat);
    const live=p&&hips.activeInHierarchy&&p.y<2.1&&p.y>-.09&&
      (inside?p.z<.93&&p.z> -5.98&&Math.abs(p.x)<3.2:p.z>-.66&&p.z<12.6&&Math.abs(p.x)<11.8);
    let active=false;
    if(live)for(const part of chart.parts){
     if(part.mounted===mat&&isValid(part.r,true)&&part.r.enabledInHierarchy){active=true;break;}
    }
    if(!active||!p){
     if(chart.cast){
      chart.cast=false;
      mat.setProperty('leftShoe',gone);mat.setProperty('rightShoe',gone);
     }
     continue;
    }
    if(!sampled){
     shoe(left,-1,L);heights.z=heel.y;heights.w=toe.y;
     shoe(right,1,R);heights.x=heel.y;heights.y=toe.y;
     const hat=head.worldPosition;
     body.set(p.x,p.z,hat.x,hat.z);sampled=true;
    }
    chart.cast=true;
    mat.setProperty('leftShoe',L);mat.setProperty('rightShoe',R);
    mat.setProperty('heights',heights);mat.setProperty('stride',body);
   }
  };
  director.on(Director.EVENT_BEFORE_DRAW,tick);
  this.stopFeet=()=>director.off(Director.EVENT_BEFORE_DRAW,tick);
 }
 constructor(private owner:Node){}
 setNight(night:boolean){
  if(this.dead||typeof document==='undefined'||typeof fetch!=='function'||!(globalThis as any).__windAtlas)return;
  for(const group of this.groups)if(group.tex)this.mountVisible(group);
  if(this.night===night)return;
  this.night=night;
  if(!this.groups.length){
   for(const name of ['room','coast']){
    const mat=new Material();mat.initialize({effectName:'builtin-unlit',defines:{USE_TEXTURE:true},states:{rasterizerState:{cullMode:0}}});
    mat.setProperty('mainColor',new Color(255,255,255,255));
    const g:Chart={name,mat,parts:[],tex:null,epoch:0};this.groups.push(g);
    this.load(g).catch(e=>console.warn('[WindLight] geometry',name,String(e)));
   }
  }else for(const g of this.groups)if(g.parts.length)void this.light(g);
 }
 private async load(g:Chart){
  const req=await fetch('windlight/'+g.name+'.bin');if(!req.ok)throw Error('atlas geometry missing');
  const b=await req.arrayBuffer();if(this.dead)return;
  let offset=0;
  const u=(n:number)=>{const a=new Uint32Array(b,offset,n);offset+=4*n;return a;};
  const f=(n:number)=>{const a=new Float32Array(b,offset,n);offset+=4*n;return a;};
  const count=u(1)[0],meshes=this.owner.getComponentsInChildren(MeshRenderer);
  if(g.name==='coast'){
   const wet=meshes.find(m=>m.node.name==='env_beach_wet_sand_v22');
   if(wet&&wet.node.children.length===0&&wet.mesh?.struct.vertexBundles[0]?.view.count===168){
    this.strand=wet.node;this.strandWasActive=wet.node.active;
   }
  }
  if(count!==(g.name==='room'?2:3))throw Error('part count');
  for(let i=0;i<count;i++){
   const [key,size,len]=u(3),r=meshes.find(item=>item.node.name===names[key]);
   if(!r||!r.mesh||!r.sharedMaterials[0]||r.sharedMaterials.length!==1||size>65535||len>100000)throw Error('source mismatch '+key+' '+size);
   const positions=Array.from(f(size*3)),normals=Array.from(f(size*3)),uvs=Array.from(f(size*2)),indices=Array.from(u(len));
   if(key===90&&g.name==='room'&&size===8659&&len===18756)windowMasonry(positions);
   if(key===92&&g.name==='coast')this.verge=IslandVerge.create(r,positions,indices,g.parts[0]?.mesh);
   const mesh=utils.createMesh({positions,normals,uvs,indices},undefined,{calculateBounds:true});
   g.parts.push({r,was:r.mesh,before:r.sharedMaterials[0]!,mesh});
  }
  if(offset!==b.byteLength)throw Error('atlas geometry span');
  await this.light(g);
 }
 private mountVisible(g:Chart){
  // A disabled Creator renderer keeps its old vertex streams. Bind UVs and
  // texture together, after writeLayers has made that exact part visible.
  const general=g.moon&&g.lantern?g.lantern:g.mat;
  for(const part of g.parts){
   const r=part.r,active=g.land&&(g.name==='room'||r.node.name==='env_island_main')?g.land:general;
   if(!r.enabledInHierarchy||(r.mesh===part.mesh&&part.mounted===active))continue;
   if(r.mesh!==part.mesh)r.mesh=part.mesh;
   r.setSharedMaterial(active,0,true);part.mounted=active;
  }
  if(g.name==='coast'){
   if(g.land&&this.strand&&isValid(this.strand,true)&&this.strand.active&&g.parts[0]?.mounted===g.land){
    const strip=this.strand.getComponent(MeshRenderer)?.mesh;
    if(strip&&g.parts[0].r.node.name==='env_island_main'){
     regraded.set(this.strand,{base:g.parts[0],shader:g.land,strip});
     this.strand.active=false;
    }
   }
   this.verge?.sync(!!g.moon);
  }
  if(!this.stopFeet)this.trackGround(g);
 }
 private async light(g:Chart){
  const id=++g.epoch,mode=this.night?'night':'day';
  try{
   const im=new Image(); im.src='windlight/'+g.name+'-'+mode+'.jpg';await im.decode();
   if(this.dead||g.epoch!==id||!isValid(this.owner,true))return;
   const tex=new Texture2D();tex.image=new ImageAsset(im);tex.setFilters(Texture2D.Filter.LINEAR,Texture2D.Filter.LINEAR);
   tex.setMipFilter(Texture2D.Filter.NONE);tex.setWrapMode(Texture2D.WrapMode.CLAMP_TO_EDGE,Texture2D.WrapMode.CLAMP_TO_EDGE);
   const old=g.tex;
   // Commit the correct colour map and shader together, even when a
   // switch comes in while the previous image is still decoding.
   const moon=mode==='night';
   if(g.name==='coast'&&moon&&!g.lantern){
    try{g.lantern=evening();}catch(e){console.warn('[WindLight] fallback',String(e))}
   }
   if(!g.land){
    try{g.land=evening();}catch(e){console.warn('[WindLight] path fallback',String(e))}
   }
   const windowStudy=g.name==='room'&&(globalThis as any).__windApricot===true;
   g.land?.setProperty('surface',new Vec4(g.name==='room'?-1:1,moon?1:0,windowStudy?1:0,0));
   g.land?.setProperty('mainTexture',tex);
   g.mat.setProperty('mainTexture',tex);
   g.lantern?.setProperty('mainTexture',tex);
   g.mat.setProperty('mainColor',g.name==='room'&&moon?new Color(212,183,168,255):new Color(255,255,255,255));
   g.tex=tex;g.moon=moon;
   this.mountVisible(g);
   old?.destroy();console.info('[WindLight] mounted',g.name,mode,g.parts.length);
  }catch(e){console.warn('[WindLight] texture',g.name,String(e));}
 }
 dispose(){
  this.dead=true;
  if(this.strand&&isValid(this.strand,true))this.strand.active=this.strandWasActive;
  if(this.strand)regraded.delete(this.strand);
  this.strand=undefined;
  this.stopFeet?.();this.stopFeet=undefined;this.verge?.dispose();this.verge=null;
  for(const g of this.groups){for(const p of g.parts){if(isValid(p.r,true)&&p.r.mesh===p.mesh){p.r.mesh=p.was;p.r.setSharedMaterial(p.before,0);}p.mesh.destroy();}
   g.mat.destroy();g.lantern?.destroy();g.land?.destroy();g.tex?.destroy();
  }
  this.groups=[];
 }
}
