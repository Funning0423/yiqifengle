/** Six short wakes for the original lake contacts. Water and pieces stay
 * independent so a dragged duck leaves its shadow on the surface. */
import {Material, MeshRenderer, Node, gfx, isValid, utils} from 'cc';
import {mesh, roll, tau, vertex} from './GardenMesh';

// Inlet also grades the legacy single-colour contacts. It must preserve
// this transparent vertex colour material on the six wake meshes.
const registered=new WeakSet<Material>();
export const isWakeInk=(m:Material)=>registered.has(m);
function wake(k:number){
 const g=mesh(),r=roll(113+k*727);
 // The low sun is on the right. A soft blue penumbra extends to the left
 // of each piece and dissipates before the adjacent wake.
 const ring=(scale:number,density:number,c:number)=>{
  const n=20,start=g.positions.length/3;
  for(let i=0;i<n;i++){
   const a=tau*i/n,b=(1+.022*Math.sin(a*3+k))*scale;
   const v=vertex(g,-.056+.49*b*Math.cos(a),0,.078+.471*b*Math.sin(a),c,1,density);
   const w=start+((i+1)%n);
   if(!start)continue;
   g.indices.push(v-n,v,w,w,w-n,v-n);
  }
 };
 ring(.001,.53,0x062c44);ring(.57,.49,0x082f43);ring(.8,.29,0x084158);ring(1.11,0,0x055d62);
 // Short slivers of sun on different sides of the meniscus. Both ends
 // narrow to a point. Their lengths never add up to a full ring.
 function crest(angle:number,span:number,radius:number,width:number,alpha:number){
  for(let j=0;j<=10;j++){
   const t=j/10,a=angle+t*span,w=Math.sin(Math.PI*t),d=radius+.008*Math.sin(8*t+k);
   for(let side=0;side<2;side++){
    const b=d+(side-.5)*w*width;
    const v=vertex(g,b*Math.cos(a),.001,.97*b*Math.sin(a)+.017,side?0x92f7e6:0xebfff8,1,alpha*Math.sqrt(w));
    if(j&&side)g.indices.push(v-3,v-1,v,v,v-2,v-3);
   }
  }
 }
 crest(.29+r()*.67,.77+r()*.66,.424+r()*.043,.041,.78);
 crest(2.22+r()*.68,.39+r()*.44,.384+r()*.03,.025,.47);
 if(k%3!==1)crest(-1.06+r()*.32,.46+r()*.57,.397+r()*.05,.027,.63);
 return utils.createMesh(g,undefined,{calculateBounds:true});
}

export function installLakeWakes(anchors:Node[]){
 const ink=new Material();
 ink.initialize({effectName:'builtin-unlit',technique:1,defines:{USE_VERTEX_COLOR:true,USE_INSTANCING:true},
  states:{rasterizerState:{cullMode:gfx.CullMode.NONE},depthStencilState:{depthTest:true,depthWrite:false}}});
 registered.add(ink);
 const wakes=Array.from({length:6},(_,i)=>wake(i));
 const saved=anchors.map((node,i)=>{
  const renderer=node.getComponentInChildren(MeshRenderer)!;
  const old=renderer.mesh,mat=renderer.sharedMaterials[0];
  renderer.mesh=wakes[(i*5+Math.floor(i/7)*3)%6];
  renderer.setSharedMaterial(ink,0,true);
  return ()=>{if(isValid(renderer,true)){renderer.mesh=old;renderer.setSharedMaterial(mat,0,true);}};
 });
 return ()=>{registered.delete(ink);for(const reset of saved)reset();for(const m of wakes)m.destroy();ink.destroy();};
}

