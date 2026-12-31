/** Same sculpt for the board, drag and score counter. Six gameplay IDs
 * remain stable so a player's old seed and action history still replay. */
import {MeshRenderer,Mesh,Material,Texture2D,SpriteFrame,gfx,utils,isValid} from 'cc';
import {nativeKeepsakes} from './NativeKeepsakes';
export const wind=()=>((globalThis as any).WindSpace?.tokenNames?(globalThis as any).WindSpace:nativeKeepsakes());
export function keepsakeSite(id=''){
 const i=/^mainline-(\d+)$/.exec(id);
 if(i){const n=Number(i[1]);return n<=3?'beach':n===4?'island':n<=8?'meadow':'skycity'}
 return id.startsWith('r04-lake-')?'lakeside':''
}
export const hasStock=(key:string)=>!!wind()?.tokenNames?.[key];
export function keepsakeMesh(key:string,index:number,factor=1,base=0){
 const t=index%6,v=[null,'row','column','bomb','color'][Math.floor(index/6)];
 const g=wind().gem(t,v,key),p=g.positions;
 for(let i=0;i<p.length;i+=3){
  p[i]*=factor;p[i+1]=p[i+1]*factor+base;p[i+2]*=factor;
 }
 return utils.createMesh(g,undefined,{calculateBounds:true});
}
export function keepsakeInk(){
 const m=new Material();
 m.initialize({effectName:'builtin-unlit',defines:{USE_VERTEX_COLOR:true},states:{rasterizerState:{cullMode:gfx.CullMode.NONE}}});
 return m
}
/** Donors are already detached from the camera. Bind new buffers to the
 * real renderers, and release only buffers owned by this board lease. */
export function dressStock(site:string,pieces:MeshRenderer[],release:(()=>void)[]){
 if(!hasStock(site))return false;
 const own:(Material|Mesh)[]=[],ink=keepsakeInk();own.push(ink);
 release.push(()=>{for(const v of own)if(isValid(v,true))v.destroy()});
 for(let i=0;i<pieces.length;i++){
  const m=keepsakeMesh(site,i);own.push(m);
  const r=pieces[i];r.mesh=m;r.sharedMaterials=[ink];r.setSharedMaterial(ink,0,true);
 }
 return true
}
export function tokenPoses(centres:number[][],eye:readonly number[],garden:boolean){
 const a=garden?-.10472:0;
 return centres.map(([x,y,z],i)=>{
  const s=garden?(i%7===0||i%7===6?.211:.232):.261;
  const t=(.19*s)/(eye[1]-y);
  return Array.from({length:6},()=>[x+t*(eye[0]-x),y+(garden?.007:.014),z+t*(eye[2]-z),0,Math.sin(a),0,Math.cos(a),s])
 })
}
export class GoalModels{
 private art=new Map<string,{frame:SpriteFrame;texture:Texture2D}>();
 get(stage:string,key:string){
  if(!/^type[0-5]$/.test(key))return null;
  const region=keepsakeSite(stage),id=region+key;
  if(!region||!hasStock(region))return null;
  const cached=this.art.get(id);if(cached)return cached.frame;
  const pixels=wind().tokenIcon(region,+key.slice(4));
  const texture=new Texture2D();
  texture.reset({width:pixels.size,height:pixels.size,format:Texture2D.PixelFormat.RGBA8888});
  texture.setFilters(Texture2D.Filter.LINEAR,Texture2D.Filter.LINEAR);
  texture.setWrapMode(Texture2D.WrapMode.CLAMP_TO_EDGE,Texture2D.WrapMode.CLAMP_TO_EDGE);
  texture.uploadData(pixels.data);
  const frame=new SpriteFrame();frame.texture=texture;frame.packable=false;
  this.art.set(id,{frame,texture});return frame
 }
 dispose(){for(const {frame,texture} of this.art.values()){frame.destroy();texture.destroy()}this.art.clear()}
}
