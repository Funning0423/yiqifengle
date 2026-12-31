/** Boarding tread on the SECOND sky mooring, anchored in the static
 * mooring frame. This is not the long ramp at the meadow. */
import {Material,MeshRenderer,gfx,isValid,utils} from 'cc';
import {mesh,vertex,tau,type Geo} from './GardenMesh';

const {abs,cos,sin,min,max}=Math;
const C=.6341,S=.77325;
type Soil=(x:number,z:number)=>number;
const point=(x:number,z:number):[number,number]=>[-13.98805+C*x+S*z,-38.13425-S*x+C*z];

// The 0.50 x 0.30 top of balloon_step_stool_5a is at local y=.060.
// Keep that top and the existing bearing centres. Extend the toe past
// the last footfall, leaving 27 mm to the moving basket threshold.
function tread(){
 const g=mesh();
 function plank(x:number,z:number,w:number,d:number,floor:number,h:number,c:number){
  const bevel=min(.009,d*.24);
  const layers=[
   [floor,0,.48],[h-.004,0,.72],[h,bevel,1],
  ];
  for(let i=0;i<layers.length;i++){
   const [y,b,k]=layers[i],m=g.positions.length/3;
   for(let j=0;j<8;j++){
    const u=[-1,1,1,1,1,-1,-1,-1][j],v=[-1,-1,-1,1,1,1,1,-1][j];
    const t=j%4;
    const [X,Z]=point(x+u*(w-b-(t<2?bevel:0)),z+v*(d-b-(t<2?0:bevel)));
    const a=vertex(g,X,y,Z,c,k*(.968-.065*u+.032*v));
    if(i){
     const next=m+(j+1)%8;
     g.indices.push(a-8,a,next-8,next-8,a,next);
    }
    if(i===2&&j>=2)g.indices.push(m,a-1,a);
   }
  }
 }
 // Twin sleepers sit underneath, in the same two longitudinal rows.
 for(const side of [-1,1])plank(side*.18,.02,.029,.195,.029,.052,0x70462b);
 const wood=[0xb9723d,0xda9b59,0xc98848,0xe0a360];
 for(let j=0;j<4;j++){
  const z=-.132+j*.104;
  plank(0,z,.295,.051,.035,.060,wood[j]);
  for(const side of [-1,1]){
   const x=.246*side;
   const [X,Z]=point(x,z);
   const m=vertex(g,X,.06075,Z,0xf2c376);
   for(let i=0;i<7;i++){
    const t=tau*i/7,[A,B]=point(x+.010*cos(t),z+.010*sin(t));
    vertex(g,A,.0603,B,0x744225,.94+.15*sin(t));
    g.indices.push(m,m+i+1,m+(i+1)%7+1);
   }
  }
 }
 return g;
}

function contact(g:Geo,soil:Soil){
 // Shade belongs to the moving grass surface. At the recorded tilt
 // the difference in xz between frames is under half a millimetre.
 if(g.positions.length/3>65460)return;
 const n=18;
 for(let j=0;j<3;j++){
  const m=g.positions.length/3,d=[.84,1,1.38][j];
  for(let i=0;i<n;i++){
   const a=tau*i/n,u=cos(a),v=sin(a);
   const [x,z]=point(.299*d*Math.sign(u)*abs(u)**.46,.022+.211*d*Math.sign(v)*abs(v)**.46);
   const y=soil(x,z);
   const p=vertex(g,x,y+.00235,z,0x683f29,1,[.345,.282,0][j]);
   if(j){
    const k=m+(i+1)%n;
    g.indices.push(p-n,p,k-n,k-n,p,k);
   }
  }
 }
}

// The existing renderer owns both the local transform and visibility.
// Only swap its mesh and shared material after the identity check.
// Defer cleanup to the SkyVerge lease just like the private paving.
export function finishSkyStep(renderers:MeshRenderer[],timber:Material,shade:Geo,soil:Soil){
 const r=renderers.find(m=>m.node.name==='balloon_step_stool_5a');
 const old=r?.mesh,material=r?.getSharedMaterial(0);
 const unchanged=()=>{};
 if(!r||!old||!material||old.struct.primitives.length!==1)return unchanged;
 old.initialize();
 const p=old.readAttribute(0,gfx.AttributeName.ATTR_POSITION),ix=old.readIndices(0);
 if(!(p instanceof Float32Array)||ix?.length!==90)return unchanged;
 let x0=99,x1=-99,y0=99,y1=-99,z0=99,z1=-99;
 for(let i=0;i<p.length;i+=3){
  x0=min(x0,p[i]);x1=max(x1,p[i]);y0=min(y0,p[i+1]);y1=max(y1,p[i+1]);z0=min(z0,p[i+2]);z1=max(z1,p[i+2]);
 }
 const bounds=[-14.2626,-13.7135,.0325,.06,-38.4227,-37.8458];
 if(![x0,x1,y0,y1,z0,z1].every((q,i)=>abs(q-bounds[i])<.001))return unchanged;
 const ring=mesh();contact(ring,soil);
 const previous=old,prior=material;
 const fresh=utils.createMesh(tread(),undefined,{calculateBounds:true});
 function release(){
  if(r&&isValid(r,true)&&r.mesh===fresh){
   r.mesh=previous;if(r.getSharedMaterial(0)===timber)r.setSharedMaterial(prior,0);
  }
  fresh.destroy();
 }
 try{
  r.mesh=fresh;r.setSharedMaterial(timber,0);
  const first=shade.positions.length/3;
  if(first+ring.positions.length/3<65536&&ring.positions.every(Number.isFinite)){
   shade.positions.push(...ring.positions);shade.colors.push(...ring.colors);
   for(const i of ring.indices)shade.indices.push(first+i);
  }
 }catch(e){
  release();console.warn('[SkyStep] retaining the original step',String(e));return unchanged;
 }
 return release;
}

