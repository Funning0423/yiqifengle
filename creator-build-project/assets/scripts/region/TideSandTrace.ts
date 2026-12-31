import {EffectAsset, gfx, Material, Mesh, MeshRenderer, Node, utils, Vec3} from 'cc';
import {coveCentres} from './TideCoveData';
import {propNightWeight} from '../world-r2/IslandPropsLayout';

type Contact = {index:number,target:number,dx:number,dy:number,pointer:number,attempt:string};
const pitch=coveCentres[1][0]-coveCentres[0][0], west=coveCentres[0][0]-pitch/2, north=coveCentres[0][2]-pitch/2;
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>{v=clamp(v);return v*v*(3-2*v);};
const bin=(u:number)=>Math.max(0,Math.min(11,Math.floor(u*12)));

// A small local index over the actual active bed. C69 uses different excavations
// for different fruit. An interpolated plane would float above the sockets.
function bedSurface(mesh:Mesh,i:number) {
 const p=mesh.readAttribute(0,gfx.AttributeName.ATTR_POSITION) as Float32Array|null;
 const f=mesh.readIndices(0);
 if(!p||!f)throw Error('Unreadable tide bed');
 const x0=west+(i%7)*pitch,z0=north+Math.floor(i/7)*pitch;
 const bx=(x:number)=>bin((x-x0)/pitch),bz=(z:number)=>bin((z-z0)/pitch);
 const bins=Array.from({length:144},()=>[] as number[]);
 for(let k=0;k<f.length;k+=3){
  const a=3*f[k],b=3*f[k+1],c=3*f[k+2];
  const l=bx(Math.min(p[a],p[b],p[c])),r=bx(Math.max(p[a],p[b],p[c]));
  const t=bz(Math.min(p[a+2],p[b+2],p[c+2])),d=bz(Math.max(p[a+2],p[b+2],p[c+2]));
  for(let row=t;row<=d;row++)for(let col=l;col<=r;col++)bins[row*12+col].push(k);
 }
 return {mesh,at(x:number,z:number){
  let best=-Infinity;
  for(const k of bins[bz(z)*12+bx(x)]){
   const a=3*f[k],b=3*f[k+1],c=3*f[k+2];
   const ax=p[a],az=p[a+2],dx=p[b]-ax,dz=p[b+2]-az,ex=p[c]-ax,ez=p[c+2]-az;
   const determinant=dx*ez-dz*ex;
   if(Math.abs(determinant)<1e-12)continue;
   const u=((x-ax)*ez-(z-az)*ex)/determinant,v=((z-az)*dx-(x-ax)*dz)/determinant;
   if(u>=-.0002&&v>=-.0002&&u+v<=1.0002)best=Math.max(best,p[a+1]+u*(p[b+1]-p[a+1])+v*(p[c+1]-p[a+1]));
  }
  return best;
 }};
}

const rows=27,cols=13,grains=22,strip=rows*cols,count=strip+grains*5;
function topology(){
 const indices:number[]=[];
 // Traverse the cross-section first so the front faces point up (+Y).
 for(let r=0;r<rows-1;r++)for(let j=0;j<cols-1;j++){
  const k=r*cols+j;
  indices.push(k,k+1,k+cols,k+1,k+cols+1,k+cols);
 }
 for(let k=strip;k<count;k+=5)for(let i=0;i<4;i++)indices.push(k,k+1+(i+1)%4,k+1+i);
 return Uint16Array.from(indices);
}

/** A single depth-tested, non-shadow-casting mesh. No UI, collider, clock, or persistent state.
 * A displaced crescent sits on each side of the compressed sand. The leading edge of
 * the returning wash travels inland (-Z), across the stroke even on lateral swipes. */
export class TideSandTrace {
 private node:Node|null=null;
 private mesh:Mesh|null=null;
 private mat:Material|null=null;
 private draw:MeshRenderer|null=null;
 private unavailable=false;
 private readonly data={
  positions:new Float32Array(count*3),colors:new Float32Array(count*4),indices16:topology(),
  minPos:new Vec3(west,-1.8,north),maxPos:new Vec3(west+7*pitch,.3,north+7*pitch)
 };
 private readonly beds=new Map<number,ReturnType<typeof bedSurface>>();
 private input:Contact|null=null;
 private touching=false;
 private age=0;
 private release=0;
 private reach=0;
 private moved=true;
 private revision=0;
 private readonly y=new Float32Array(strip);
 private readonly airborne=new Float32Array(grains*5);

 constructor(private parent:Node,private activeMesh:(i:number)=>Mesh|null){}
 owns(n:Node){return !!this.node&&n===this.node;}
 status(){return {active:!!this.node?.active,contact:this.touching,strokes:this.revision,unavailable:this.unavailable};}
 changed(i:number){if(this.beds.delete(i))this.moved=true;}
 private sample(x:number,z:number){
  const c=Math.floor((x-west)/pitch),r=Math.floor((z-north)/pitch);
  if(r<0||r>=7||c<0||c>=7)return -Infinity;
  const i=r*7+c,m=this.activeMesh(i);if(!m)return -Infinity;
  let s=this.beds.get(i);
  if(!s||s.mesh!==m){s=bedSurface(m,i);this.beds.set(i,s);}
  return s.at(x,z);
 }
 private install(){
  if(!EffectAsset.get('builtin-unlit'))throw Error('Missing tide sand material');
  const n=this.node=new Node('TideFingerSwash');n.active=false;n.layer=this.parent.layer;this.parent.addChild(n);
  this.mat=new Material();
  this.mat.initialize({effectName:'builtin-unlit',technique:1,defines:{USE_VERTEX_COLOR:true}});
  this.mesh=utils.MeshUtils.createDynamicMesh(0,this.data,undefined,{
   maxSubMeshes:1,maxSubMeshVertices:count,maxSubMeshIndices:this.data.indices16.length
  });
  this.draw=n.addComponent(MeshRenderer);
  this.draw.mesh=this.mesh;this.draw.setSharedMaterial(this.mat,0);
  this.draw.shadowCastingMode=MeshRenderer.ShadowCastingMode.OFF;
  this.draw.receiveShadow=MeshRenderer.ShadowReceivingMode.OFF;
 }
 contact(g:Contact|null){
  if(!g){this.touching=false;return;}
  if(this.unavailable||!Number.isInteger(g.index)||g.index<0||g.index>48||
    !Number.isFinite(g.dx)||!Number.isFinite(g.dy)||Math.max(Math.abs(g.dx),Math.abs(g.dy))>1.001)return;
  if(!this.touching||g.index!==this.input?.index||g.pointer!==this.input?.pointer){
   this.clear();this.revision++;
  }
  this.input={...g};this.touching=true;this.release=0;this.moved=true;
 }
 clear(){
  this.input=null;this.touching=false;this.beds.clear();this.airborne.fill(0);this.reach=this.release=this.age=0;
  if(this.node)this.node.active=false;
 }
 dispose(){
  this.clear();this.unavailable=true;
  this.node?.destroy();this.node=null;this.draw=null;
  this.mesh?.destroy();this.mesh=null;this.mat?.destroy();this.mat=null;
 }
 private conform(g:Contact){
  const d=Math.hypot(g.dx,g.dy),a=coveCentres[g.index];
  this.reach=Math.min(d,1)*pitch;
  if(this.reach<.012)return;
  const tx=g.dx/d,tz=g.dy/d;
  const p=this.data.positions;
  for(let r=0;r<rows;r++){
   const u=r/(rows-1),along=u*this.reach;
   const radius=.041*(.92+.06*Math.sin(r*2.53)+.07*Math.cos(r*.93))*Math.sqrt(Math.min(1,8*u,8*(1-u)));
   for(let j=0;j<cols;j++){
    const k=r*cols+j,across=radius*(j/6-1)+.002*Math.sin(r*.71);
    const x=p[k*3]=a[0]+tx*along-tz*across,z=p[k*3+2]=a[2]+tz*along+tx*across;
    this.y[k]=this.sample(x,z);
   }
  }
  // Keep each launched grain in world space, even when the next drag sample changes direction.
  for(let i=0;i<grains;i++){
   const k=i*5,side=i%2?1:-1,u=(i*.618034)%1,along=this.reach*(.44+.56*u);
   const cross=side*(.019+.014*((i*.49)%1));
   const x=a[0]+tx*along-tz*cross,z=a[2]+tz*along+tx*cross;
   const destX=x+tx*.024-side*tz*(.041+.045*u),destZ=z+tz*.024+side*tx*(.041+.045*u);
   if(this.age>this.airborne[k+4]&&this.airborne[k+4]>0)continue;
   this.airborne[k]=x;this.airborne[k+1]=z;this.airborne[k+2]=destX;this.airborne[k+3]=destZ;
   if(!this.airborne[k+4])this.airborne[k+4]=this.age+.005+.006*i;
  }
  this.moved=false;
 }
 private paint(){
  const p=this.data.positions,c=this.data.colors;
  const night=clamp(propNightWeight());
  const opacity=ease((this.reach-.012)/.077),fade=1-ease((this.release-.53)/.37);
  let sea=-Infinity,land=Infinity;
  for(let k=0;k<strip;k++){
   const z=p[k*3+2];sea=Math.max(sea,z);land=Math.min(land,z);
  }
  const edge=sea+.045-(sea-land+.10)*ease((this.release-.075)/.50);
  for(let k=0;k<strip;k++){
   const y=this.y[k],q=k*4;
   if(!Number.isFinite(y)){c[q+3]=0;p[k*3+1]=coveCentres[this.input!.index][1];continue;}
   const s=(k%cols)/6-1,r=Math.abs(s),rim=Math.max(0,1-4.8*Math.abs(r-.665));
   const rough=.75+.25*Math.sin(k*13.41);
   const distance=p[k*3+2]-edge+.005*Math.sin(73*p[k*3]+5*this.release);
   const wet=ease(distance/.027),froth=Math.max(0,1-Math.abs(distance)/.014)*rough,filled=1-wet;
   const dune=rim*(s<0?.68:1)*rough,base=.31+dune*.64+.19*r;
   p[k*3+1]=y+.002+fade*(.011*rim*rough*filled+.003*wet+.003*froth);
   c[q]=(filled*base+wet*.23+froth*.60)*(1-.52*night);
   c[q+1]=(filled*(base*.79)+wet*.66+froth*.32)*(1-.38*night);
   c[q+2]=(filled*(base*.52)+wet*.68+froth*.30)*(1-.18*night);
   c[q+3]=opacity*fade*(1-ease((r-.71)/.29))*(.64+.19*rim+.09*froth);
  }
  for(let i=0;i<grains;i++){
   const k=5*i,v=strip+k;
   const t=(this.age-this.airborne[k+4])/(.22+.08*((i*.673)%1));
   const x=this.airborne[k]+t*(this.airborne[k+2]-this.airborne[k]);
   const z=this.airborne[k+1]+t*(this.airborne[k+3]-this.airborne[k+1]);
   const ground=t>=0&&t<1?this.sample(x,z):-Infinity;
   const alive=Number.isFinite(ground);
   const y=alive?ground+.001+4*t*(1-t)*(.027+.037*((i*.33)%1)):0;
   const radius=alive?(.004+.004*((i*.47)%1))*(1-ease((t-.74)/.26)):0;
   for(let j=0;j<5;j++){
    const a=(v+j)*3,b=(v+j)*4;
    p[a]=alive?x+(j===1?radius:j===3?-radius:0):0;
    p[a+1]=y+(j?0:radius*1.2);
    p[a+2]=alive?z+(j===2?radius:j===4?-radius:0):0;
    const light=j===0?1:j===2?.72:.84;
    c[b]=light*(1-.43*night);c[b+1]=light*.85*(1-.30*night);c[b+2]=light*.56;
    c[b+3]=alive?opacity*fade*.94:0;
   }
  }
  this.mesh!.updateSubMesh(0,this.data);this.draw!.onGeometryChanged();this.node!.active=true;
 }
 tick(dt:number){
  if(!this.input||this.unavailable)return;
  if(!this.touching){this.release+=Math.min(.1,dt);if(this.release>=.90){this.clear();return;}}
  try{
   if(this.touching&&!this.moved&&this.age>.53)return;
   if(this.moved)this.conform(this.input);
   if(this.reach<.012){if(this.node)this.node.active=false;return;}
   if(!this.mesh)this.install();
   this.age+=Math.min(.1,dt);
   this.paint();
  }catch(error){this.dispose();console.warn('[Tide] Sand response disabled',String(error));}
 }
}
