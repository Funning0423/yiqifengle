import { director, MeshRenderer } from 'cc';
import * as cc from 'cc';

/** The room has a fixed shadow frustum. When its sun is restored on the
 * quay, the built-in web pipeline drops CC_DIR_LIGHT_SHADOW_TYPE. WebGL
 * links the resulting programs lazily on the first actual draw.
 *
 * Only visit visible island material families, once, in the outbound
 * walk. Compile the matching shadow-off variants through the engine's
 * own cache, without toggling any lights or editing live pass defines.
 * Never delay navigation or retain a scene node, raw GL handle or timer.
 */
type Job=()=>void;
export class HarborPrograms{
 private jobs:Job[]|null=null;
 private elapsed=0;
 private finished=false;
 private gap=0;

 step(state:string,dt:number,paused:boolean){
  if(this.finished)return;
  if(state!=='crossing-out'){
   if(this.jobs!==null||state==='island')this.stop();
   else this.elapsed=0;
   return;
  }
  if(paused||dt<=0||dt>.08)return;
  this.elapsed+=dt;
  if(this.elapsed<1.2)return;
  if((this.gap-=dt)>0)return;
  this.gap=.27;
  try{
   if(this.jobs===null)this.jobs=this.collect();
   else this.jobs.shift()?.();
   if(!this.jobs.length)this.stop();
  }catch{
   // Different render back ends can compile at draw time as usual.
   this.stop();
  }
 }
 stop(){this.finished=true;this.jobs=null}

 private collect():Job[]{
  const jobs:Job[]=[];
  if(typeof window==='undefined'||typeof WebGLRenderingContext==='undefined')return jobs;
  const scene=director.getScene(),root:any=director.root,api:any=cc;
  const lib=api.rendering?.programLib??api.cclegacy?.rendering?.programLib??api.legacyCC?.rendering?.programLib;
  const pipeline=root?.pipeline,device=root?.device;
  if(!scene||!device||!pipeline?.macros?.CC_DIR_LIGHT_SHADOW_TYPE||
     typeof lib?.getProgramVariant!=='function'||!lib.phases?.get)return jobs;
  // In Creator 3.8.8 the web library merges pipeline.macros last.
  // This receiver shares its program cache, with an isolated macro view.
  const macros={...pipeline.macros,CC_DIR_LIGHT_SHADOW_TYPE:0};
  const reader=Object.create(lib,{pipeline:{value:{macros}}});
  const seen=new Set<string>(),done=new Set<string>();
  const base='builtin-standard|standard-vs|standard-fs';
  const names=new Map<string,number>([
   ['env_anim_hermit_crab_v22',2],['env_prop_palm_lean_01',1],['env_anim_cat_tuxedo_01',1],
   ['LOD0_G2_BODY',1],['env_sea_surface',2],['env_lighthouse_door',1],
   ['StationaryReferenceRoundStool',1],['env_rear_window_glass',1],['ui_signpost',2],['lamp_glass',1]
  ]);
  for(const mesh of scene.getComponentsInChildren(MeshRenderer)){
   const name=mesh.node.name,n=names.get(name);
   if(!n||seen.has(name))continue;
   const layers=mesh.model?.subModels;
   const sub=name==='LOD0_G2_BODY'
    ?layers?.find(group=>group.passes.some(p=>p.program===base&&!p.defines.CC_FORWARD_ADD))
    :layers?.[0];
   const sign=name==='ui_signpost',lamp=name==='lamp_glass';
   const passes=sub?.passes??((sign||lamp)?mesh.sharedMaterial?.passes:undefined);
   if(!passes?.length)continue;
   seen.add(name);
   for(let i=0;i<passes.length&&jobs.length<13;i++){
    const pass=passes[i],program=pass.program,phase=pass.phaseID;
    if(lamp ? (i!==0||!program.startsWith('builtin-unlit|')) : program!==base)continue;
    const defines:Record<string,number|string|boolean>={...pass.defines};
    if(defines.CC_FORWARD_ADD&&n===1)continue;
    if(defines.CC_SHADOWMAP||defines.CC_FORWARD_ADD===2||defines.CC_PIPELINE_TYPE)continue;
    for(const patch of sub?.patches||[])defines[patch.name]=patch.value;
    if(pass.blendState.targets.some(target=>target.blend))defines.CC_IS_TRANSPARENCY_PASS=1;
    // The plaque uses a temporary transparent technique as it rises.
    // Its inactive renderer may not have a Model until the entrance.
    if(sign||lamp)defines.CC_RECEIVE_SHADOW=true;
    if(sign){defines.CC_FORCE_FORWARD_SHADING=true;defines.CC_IS_TRANSPARENCY_PASS=1}
    const id=sub?.shaders?.[i]?.name||name+'_'+i;
    if(!id||done.has(id)||!lib.phases.get(phase)?.programInfos?.has(program))continue;
    done.add(id);
    jobs.push(()=>{
     const variant=reader.getProgramVariant(device,phase,program,defines);
     // Accessing the WebGL shader once asks the backend to link it. No
     // second program is created and Cocos owns its entire lifetime.
     if(variant?.shader)void variant.shader.gpuShader;
    });
   }
  }
  return jobs;
 }
}
