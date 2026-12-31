import {uiNightWeight} from '../ui/NightTint';
import {Color,gfx,Material,MeshRenderer,Texture2D,utils,Vec3} from 'cc';
import {propNightWeight} from '../world-r2/IslandPropsLayout';

// Shared world-space coordinates across all of the interchangeable sand beds.
export function sandUV(p:ArrayLike<number>){
 const uv=new Array<number>(p.length/3*2);
 for(let i=0,j=0;i<p.length;i+=3){uv[j++]=(p[i]+.55)/4.15;uv[j++]=(p[i+2]-9.44)/4.4;}
 return uv;
}
const sat=(n:number)=>Math.max(0,Math.min(1,n));
function surface(n:number,mainline:boolean){
 const buf=new Uint8ClampedArray(n*n*4);
 let seed=331903;
 function noise(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;}
 const xs=Array.from({length:n},(_,j)=>j*4.15/n-.55);
 // Palm frond silhouettes cross the edge of the beach. Their direction
 // stays fixed in world space as individual beds turn over.
 const edge=mainline?xs.map(x=>({
  left:Math.max(0,1-Math.abs(x-.44)/.86),
  right:Math.max(0,1-Math.abs(x-2.38)/.83),
  band:Math.cos(15*x)+.47*Math.sin(32*x),curl:.024*Math.cos(11*x)
 })):null;
 const ridges=xs.map(x=>.025*Math.cos(x*8)+.011*Math.cos(x*26));
 const edges=xs.map(x=>.05*Math.sin(x*4.9)+.016*Math.cos(x*11));
 for(let i=0,k=0;i<n;i++){
  const z=i*4.4/n+9.44;
  for(let j=0;j<n;j++){
   const x=xs[j],q=noise(),wet=sat((z-11.62+edges[j])*1.4);
   const dx=(x-.48)/.29,dz=(z-10.14)/.29;
   const t=dx-Math.round(dx)-.025,h=dz-Math.round(dz)-.07;
   const a=sat(1-3.24*(t*t+h*h));
   const hollow=dx>-.5&&dx<6.5&&dz>-.5&&dz<6.5?a*a:0;
   const ridge=Math.cos(48*(z+ridges[j]))*1.7+Math.cos(37*z+11*x)*1.1;
   const speck=q<.006?-40:q>.988?28:0;
   const shade=sat(.42-(x-.3)*.37-(z-9.86)*1.28)+sat(.29+(x-2.35)*.63-(z-10.12)*.36);
   const rim=sat(1-Math.abs(a-.18)*7)*sat(h*-.9+1)*(hollow>0?1:0);
   const occlusion=sat(1-4.7*((t-.028)**2+(h-.065)**2));
   const u=(q-.5)*24+ridge+speck-51*hollow-48*shade-26*occlusion*(hollow>0?1:0)+rim*7;
   if(edge){
    const side=edge[j],sideMask=side.left+side.right;
    const duneRidge=ridge*1.21+.98*side.band;
    // A rounded crescent around each hollow. Keep the dark contact with
    // the moving model rather than baking the whole shadow into the soil.
    const buried=dx>-.5&&dx<6.5&&dz>-.5&&dz<6.5;
    const rr=buried?(t-.009)**2+(h+.039)**2:100;
    const lip=sat(1-Math.abs(rr-.188)*21);
    const inner=sat(1-Math.abs(rr-.148)*27);
    const extra=lip*(9-8*h-6*t)-inner*(7-7*h);
    const leaf=sat((10.43-z+side.curl)*1.63)*sideMask*sat(.23+.58*Math.sin(32*x+18*z+side.band));
    const shadeK=shade*.65+leaf*.37+sideMask*.085;
    const grain=(q-.5)*18+(q<.004?-36:q>.993?30:0);
    const overlap=sat((9.962-z+side.curl-.009*side.band)*7.3);
    const y=grain*(1-.29*overlap)+duneRidge-22*hollow+extra;
    buf[k++]=215+y-54*wet-48*shadeK+2*overlap;
    buf[k++]=172+y-40*wet-31*shadeK+4*overlap;
    buf[k++]=119+y*.87-21*wet-8*shadeK+6*overlap;
    buf[k++]=255;
    continue;
   }
   buf[k++]=207+u-54*wet;buf[k++]=162+u-39*wet;buf[k++]=108+u*.86-21*wet+shade*18;buf[k++]=255;
  }
 }
 return new Uint8Array(buf.buffer);
}
export function sandShore(r:MeshRenderer,dispose:(()=>void)[],mainline=false){
 const source=r.mesh!,p=Array.from(source.readAttribute(0,gfx.AttributeName.ATTR_POSITION)!);
 const normal=Array.from(source.readAttribute(0,gfx.AttributeName.ATTR_NORMAL)!);
 const mesh=utils.createMesh({positions:p,normals:normal,indices:Array.from(source.readIndices(0)!),uvs:sandUV(p)},undefined,{calculateBounds:true});
 const tex=new Texture2D(),mat=new Material();
 dispose.push(()=>{mesh.destroy();mat.destroy();tex.destroy();});
 const size=768;
 tex.reset({width:size,height:size,format:Texture2D.PixelFormat.RGBA8888,mipmapLevel:1});
 tex.setFilters(Texture2D.Filter.LINEAR,Texture2D.Filter.LINEAR);
 tex.setWrapMode(Texture2D.WrapMode.CLAMP_TO_EDGE,Texture2D.WrapMode.CLAMP_TO_EDGE);
 const sand=surface(size,mainline),colors=sand.slice();
 tex.uploadData(colors);
 mat.initialize({effectName:'builtin-unlit',defines:{USE_TEXTURE:true}});
 mat.setProperty('mainTexture',tex);r.mesh=mesh;r.setSharedMaterial(mat,0,true);
 let last='',weight=-1;
 const grade=(night:number)=>{
  if(!mainline||Math.abs(night-weight)<.002)return;
  weight=night;
  mat.setProperty('mainColor',new Color(Math.round(255-58*night),Math.round(255-35*night),Math.round(255-4*night),255));
 };
 if(mainline)grade(uiNightWeight());
 const moss=(indices:number[]=[])=>{
  const key=indices.join(',');if(last===key)return;last=key;
  colors.set(sand);
  // A meadow patch underneath its fruit, never a sprite covering the pick target.
  for(const cell of indices){
   if(!Number.isInteger(cell)||cell<0||cell>48)continue;
   const cx=(.48+.29*(cell%7)+.55)*size/4.15,cy=(10.14+.29*Math.floor(cell/7)-9.44)*size/4.4;
   for(let y=Math.floor(cy)-27;y<=cy+27;y++)for(let x=Math.floor(cx)-29;x<=cx+29;x++){
    const dx=(x-cx)/26,dy=(y-cy)/25,k=(x+size*y)*4,d=dx**4+dy**4;
    const fleck=Math.sin(87*x+y*35)*10+Math.sin(x*1.2-y*.7)*8;
    const leaf=Math.sin(x*.73+Math.sin(y))*.13+Math.cos(y*.63)*.1;
    if(d>1+leaf)continue;
    if(mainline){
     // Deep fern centre, soft lichen highlights on the serrated outer leaves.
     const glow=sat(.55+leaf*2.13+.26*Math.sin(.76*x-.3*y)),ao=sat(1-d*2);
     colors[k]=49+61*glow+fleck*.57-21*ao;
     colors[k+1]=109+84*glow+fleck*.79-36*ao;
     colors[k+2]=55+24*glow+fleck*.34-18*ao;
     continue;
    }
    const v=sat(d)*39+fleck+leaf*93;
    colors[k]=38+v*.9;colors[k+1]=79+v;colors[k+2]=31+v*.3;
   }
  }
  tex.uploadData(colors);
 };
 return {mat,moss,grade};
}
// Keep the linked materials in the prefab unmodified, including on retries.
// Ordered submeshes of pieces.glb. The stem, cap, seed, petal and shell
// ridge have separate materials, with softer highlights than the shiny skin.
const fruitPalette=[
 [[0xffcf73,.5],[0x629a3b,.57],[0xd82a4b,.34],[0x437a39,.62]],
 [[0x84b638,.53]],[[0x576bbd,.4]],
 [[0xffbb3b,.49],[0xffe7d0,.54]],
 [[0x75402a,.62],[0x804834,.65],[0xe08737,.37],[0xb07744,.57]],
 [[0xd8a566,.5],[0x4ebbc3,.36]],
];
export function fruitFinish(types:MeshRenderer[],dispose:(()=>void)[],mainline=false){
 if(mainline){
  const finishes:{mat:Material;base:Vec3;kind:number;bounce:boolean}[]=[];
  dispose.push(()=>{for(const f of finishes)f.mat.destroy();});
  types.forEach((renderer,i)=>{
   renderer.sharedMaterials=renderer.sharedMaterials.map((m,j)=>{
    const p=fruitPalette[i]?.[j];if(!m||!p)return m;
    const a=m.getProperty('albedoScale') as Vec3;
    const base=new Vec3(a?.x??1,a?.y??1,a?.z??1);
    const mat=new Material();mat.copy(m);
    const bounce=!!mat.passes?.[0]?.getHandle('emissive')&&!!mat.passes?.[0]?.getHandle('emissiveScale');
    finishes.push({mat,base,kind:i,bounce});
    // Preserve the hue of shaded facets. A soft ambient term keeps the
    // inward-facing petals and hulls readable under the island's key light.
    if(bounce)mat.setProperty('emissive',new Color(p[0]>>16,(p[0]>>8)&255,p[0]&255,255));
    mat.setProperty('mainColor',new Color(p[0]>>16,(p[0]>>8)&255,p[0]&255,255));
    mat.setProperty('roughness',p[1]);
    return mat;
   });
  });
  let prev=-1;
  const grade=(w:number)=>{
   if(Math.abs(w-prev)<.002)return;
   prev=w;
   for(const f of finishes){
    const a=f.base,k=f.kind===3?.91:f.kind===5?1.03:1;
    f.mat.setProperty('albedoScale',new Vec3(a.x*(1.032+2.47*w)*k,a.y*(1.018+1.42*w)*k,a.z*(1.015+.879*w)*k));
    if(f.bounce)f.mat.setProperty('emissiveScale',new Vec3(.167+.044*w,.152+.044*w,.138+.092*w));
   }
  };
  grade(uiNightWeight());return grade;
 }
 const table=new Map<Material,Material>();
 for(const r of types){
  const ms=r.sharedMaterials.map(m=>{
   if(!m)return m;
   let dst=table.get(m);if(dst)return dst;
   const a=m.getProperty('albedoScale') as Vec3;
   if(!a||!Number.isFinite(a.x))return m;
   const w=propNightWeight();
   dst=new Material();dst.copy(m);
   dst.setProperty('albedoScale',new Vec3(a.x*(1.21+2.86*w),a.y*(1.18+1.61*w),a.z*(1.14+.96*w)));
   dst.setProperty('roughness',.46);table.set(m,dst);return dst;
  });
  r.sharedMaterials=ms;
 }
 dispose.push(()=>{for(const mat of table.values())mat.destroy();});
}
