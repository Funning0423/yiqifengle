import {gfx,MeshRenderer,Node,Vec3} from 'cc';
type Plane={x:number;z:number;y:number;u:number;v:number;w:number;l:number;a:number;b:number};
const {max,min,floor,abs}=Math;
/** The threshold lips are narrower than the last. Start unloading the foot
 * just before the edge so a single toe sample cannot snap the knee. */
function rise(out:number,w:number,h:number){
 const t=max(0,min(1,1-out/w));return h*t*t*(3-2*t);
}
const bin=(x:number,z:number)=>floor(x*3)+64*floor(z*3);
function lawn(root:Node){
 const cells=new Map<number,Plane[]>();
 const r=root.scene?.getComponentsInChildren(MeshRenderer).find(q=>q.node.name==='env_island_main');
 const mesh=r?.mesh;
 if(!r||!mesh)return cells;
 mesh.initialize();
 const p=mesh.readAttribute(0,gfx.AttributeName.ATTR_POSITION),faces=mesh.readIndices(0);
 if(!p||!faces)return cells;
 const m=r.node.worldMatrix,a=new Vec3(),b=new Vec3(),c=new Vec3();
 const place=(v:Vec3,k:number)=>{v.set(p[3*k],p[3*k+1],p[3*k+2]);Vec3.transformMat4(v,v,m)};
 for(let i=0;i<faces.length;i+=3){
  place(a,faces[i]);place(b,faces[i+1]);place(c,faces[i+2]);
  if(max(a.y,b.y,c.y)<.0001||min(a.y,b.y,c.y)>.065)continue;
  const x0=max(-2.8,min(a.x,b.x,c.x)),x1=min(.9,max(a.x,b.x,c.x));
  const z0=max(1.3,min(a.z,b.z,c.z)),z1=min(6.1,max(a.z,b.z,c.z));
  if(x1<x0||z1<z0)continue;
  const dx=b.x-a.x,dz=b.z-a.z,ex=c.x-a.x,ez=c.z-a.z,det=dx*ez-dz*ex;
  if(det>=-1e-8)continue;
  const t:Plane={x:a.x,y:a.y,z:a.z,u:ez/det,v:-ex/det,w:-dz/det,l:dx/det,a:b.y-a.y,b:c.y-a.y};
  for(let i=floor(x0*3);i<=floor(x1*3);i++)for(let j=floor(z0*3);j<=floor(z1*3);j++){
   const k=i+j*64,arr=cells.get(k);
   if(arr)arr.push(t);else cells.set(k,[t]);
  }
 }
 return cells;
}
/** Only the home → tower and tower → home footpaths in WorldFlowCore.
 * Values from the decoded shell, rug, and outer boards. The exterior
 * caches planes, never mesh handles. One table per character adapter. */
export function cabinFooting(root:Node){
 let field:ReturnType<typeof lawn>|undefined;
 return (x:number,z:number)=>{
  if(z< -1.8&&x> -1.15&&x<.95)return rise(abs(z+3)-.701,.048,.00608);
  if(z<.25&&abs(x)<.73)return rise(abs(z+.024)-.018,.052,.01849);
  if(z<1.3&&abs(x)<1.1)return rise(abs(z-.67)-.042,.045,.01218);
  if(z<=1.3||z>6.1||x< -2.8||x>.9)return 0;
  if(!field){
   try{field=lawn(root);}catch{field=new Map()}
  }
  const parts=field.get(bin(x,z));if(!parts)return 0;
  let h=0;
  for(let k=0;k<parts.length;k++){
   const t=parts[k],dx=x-t.x,dz=z-t.z,s=t.u*dx+t.v*dz,v=t.w*dx+t.l*dz;
   if(s>=-.00001&&v>=-.00001&&s+v<=1.00001)h=max(h,t.y+s*t.a+v*t.b+.00028);
  }
  return min(.038,h);
 };
}
