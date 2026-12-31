import type {NativeFeed} from './NativeFeed';
import {gfx,Material,Mesh,MeshRenderer,Node,utils,Vec3} from 'cc';
import type {BoardGesture} from '../world-r2/LevelBackground';

type Actor={n:Node;cell:number;type:number;id:number};
type Fleck={cell:number;age:number;life:number;drop:boolean};
const sat=(t:number)=>Math.min(1,Math.max(0,t));
const {sin,cos,PI}=Math;
const dx=Array.from({length:24},(_,i)=>cos(i*PI/12));
const dz=Array.from({length:24},(_,i)=>sin(i*PI/12));
const size=[.112,.093,.119,.112,.107,.115];
function slope(cc:number[][],i:number){
 const c=cc[i],u=cc[i+(i%7===6?-1:1)],v=cc[i+(i>=42?-7:7)];
 const a=u[0]-c[0],b=u[2]-c[2],d=v[0]-c[0],e=v[2]-c[2],det=a*e-b*d;
 const l=u[1]-c[1],m=v[1]-c[1],limit=(q:number)=>Math.max(-.31,Math.min(.31,q));
 return [limit((e*l-b*m)/det),limit((a*m-d*l)/det)];
}

/** One transparent, depth-tested world mesh. No UI layer, stop-watch,
 * camera or input handlers. Dirty during pose changes and brief glints. */
export class CovePulse {
 private geo={positions:new Float32Array(2048*3),colors:new Float32Array(2048*4),indices16:new Uint16Array(7360),minPos:new Vec3(),maxPos:new Vec3()};
 private mesh:Mesh;
 private mat=new Material();
 private draw:MeshRenderer;
 private tangents:number[][];
 private flecks:Fleck[]=[];
 private touch:BoardGesture|null=null;
 private nv=0;
 private ni=0;
 private time=0;
 private dark=-1;
 dirty=true;
 constructor(private node:Node,private cc:number[][],private seats:number[][][],private actors:Actor[],private garden:boolean,private feed?:NativeFeed){
  this.tangents=cc.map((_,i)=>slope(cc,i));
  const x=cc.map(c=>c[0]),z=cc.map(c=>c[2]),y=cc.map(c=>c[1]);
  this.geo.minPos.set(Math.min(...x)-.4,Math.min(...y)-.23,Math.min(...z)-.4);
  this.geo.maxPos.set(Math.max(...x)+.4,Math.max(...y)+.45,Math.max(...z)+.74);
  this.mat.initialize({effectName:'builtin-unlit',technique:1,defines:{USE_VERTEX_COLOR:true},states:{rasterizerState:{cullMode:gfx.CullMode.NONE}}});
  this.mesh=utils.MeshUtils.createDynamicMesh(0,this.geo,undefined,{
   maxSubMeshes:1,maxSubMeshVertices:this.geo.positions.length/3,maxSubMeshIndices:this.geo.indices16.length
  });
  this.draw=node.addComponent(MeshRenderer);this.draw.mesh=this.mesh;this.draw.setSharedMaterial(this.mat,0);
  this.draw.shadowCastingMode=MeshRenderer.ShadowCastingMode.OFF;
  this.draw.receiveShadow=MeshRenderer.ShadowReceivingMode.OFF;
 }
 owns(n:Node){return n===this.node;}
 dispose(){this.node.active=false;this.mesh.destroy();this.mat.destroy();}
 contact(g:BoardGesture|null){if(g||this.touch)this.dirty=true;this.touch=g;}
 reset(){this.contact(null);this.flecks.length=0;this.dirty=true;}
 begin(v:any){
  this.contact(null);
  if(v.kind!=='clear'&&v.kind!=='drop')return;
  const drop=v.kind==='drop',before=v.beforeState?.board,after=v.afterState?.board;
  if(drop&&this.feed?.active)return; // a moving corolla or crest replaces the old static sparks
  if(!Array.isArray(before)||!Array.isArray(after))return;
  const prior=new Set((drop?before:after).map(t=>t?.id));
  const list=drop?after:before;
  const delay=drop?(this.garden?.659:.144):(this.garden?.185:.071);
  for(let i=0;i<49;i++){
   const piece=list[i];if(!piece||prior.has(piece.id))continue;
   if(this.flecks.length>=16)this.flecks.shift();
   this.flecks.push({cell:i,age:-delay,life:drop?.239:.347,drop});
  }
 }
 private vert(x:number,y:number,z:number,c:number,a:number){
  const i=this.nv++,p=this.geo.positions,b=this.geo.colors,k=i*3,u=i*4;
  p[k]=x;p[k+1]=y;p[k+2]=z;
  b[u]=(c>>16)/255;b[u+1]=((c>>8)&255)/255;b[u+2]=(c&255)/255;b[u+3]=a;
  return i;
 }
 private tri(a:number,b:number,c:number){
  const q=this.geo.indices16;q[this.ni++]=a;q[this.ni++]=b;q[this.ni++]=c;
 }
 private shadow(actor:Actor){
  const i=actor.cell,t=actor.type,n=actor.n;
  if(i<0||t<0||!n.active)return;
  const p=this.seats[i][t],v=n.position,s=sat(n.scale.x/p[7]);
  if(s<.018)return;
  const c=this.cc[i],u=v.x-p[0],w=v.z-p[2],slope=this.tangents[i];
  // Do not extrapolate a receiving bed's tangent across the whole beach.
  const carrier=this.feed?.birth(i,actor.id)?sat(1-(Math.hypot(u,w)-.045)/.12):1;
  if(!carrier)return;
  const X=slope[0],Z=slope[1],h=u*X+w*Z;
  const lift=sat((v.y-p[1]-h)*3.82),a=carrier*s*s*(1-lift*.9);
  const x=c[0]+u+.014+lift*.015,z=c[2]+w+.017+lift*.021;
  const y=c[1]+h+(this.garden?.0075:.028)+X*(x-c[0]-u)+Z*(z-c[2]-w);
  const r=size[t]*(this.garden?.941:1)*(.69+.34*s+.13*lift);
  const ink=this.garden?0x243830:this.dark>.64?0x452f4a:0x61372b;
  const hub=this.vert(x,y,z,ink,.61*a);
  for(let k=0;k<12;k++){
   const m=dx[k*2]*r,l=dz[k*2]*r*.82,sy=m*X+l*Z;
   this.vert(x+m*.62,y+sy*.62,z+l*.62,ink,.399*a);
   this.vert(x+m*1.21,y+sy*1.21,z+l*1.21,ink,0);
  }
  for(let k=0;k<12;k++){
   const v=hub+1+2*k,j=hub+1+2*((k+1)%12);
   this.tri(hub,j,v);this.tri(v,j,j+1);this.tri(v,j+1,v+1);
  }
 }
 // One twelve-vertex carrier per replenished column, within the existing
 // dynamic mesh. Even with 49 shadows, two touch arcs and all 16 old
 // clear flecks the upper bounds are 1,981 vertices and 7,326 indices.
 private bearers(){
  if(!this.feed?.active)return;
  const u=this.feed.progress;
  if(u<=0||u>=1)return;
  let drawn=0;
  for(const {cell,id,n,type} of this.actors){
   const b=this.feed.birth(cell,id);
   if(!b||!n.active||n.scale.x<.002||drawn&(1<<b.col))continue;
   if(b.row!==(this.garden?b.depth-1:0))continue;
   drawn|=1<<b.col;
   const p=n.position,h=sat(n.scale.x/this.seats[cell][type][7]);
   const alpha=sin(PI*u)**.68*(1-.44*this.dark),y=p.y+.014;
   if(this.garden){
    // A pair of folded leaves unwraps under the incoming fruit.
    const reach=.072+.06*h,spread=.047+.018*h;
    for(const side of [-1,1]){
     const a=this.vert(p.x,y,p.z,0x4c9461,.90*alpha);
     this.vert(p.x+side*.51*reach,y+.018,p.z-.63*spread,0x95ce69,alpha);
     this.vert(p.x+side*.57*reach,y+.034,p.z+.21*spread,0xe6ed94,alpha);
     this.vert(p.x+side*reach,y+.025,p.z+spread,0xf4fbc0,.76*alpha);
     this.vert(p.x+side*.54*reach,y+.013,p.z+1.25*spread,0x629a46,alpha);
     this.tri(a,a+1,a+2);this.tri(a+1,a+2,a+3);this.tri(a+2,a+3,a+4);this.tri(a,a+2,a+4);
    }
   }else{
    // Break a translucent wake towards the shore, below the visible token.
    for(let j=0;j<6;j++){
     const k=j/5,d=2*k-1,x=p.x+d*(.055+.062*h);
     const z=p.z+.009+.064*h+.024*d*d;
     const a=this.vert(x,y+.013,z,0xf2ffff,(.98-.36*d*d)*alpha);
     this.vert(x,y-.01,z+.083*(1-.7*d*d),0x63d6cd,.024*alpha);
     if(j){this.tri(a-2,a-1,a);this.tri(a,a-1,a+1);}
    }
   }
  }
 }
 private arc(i:number,r:number,alpha:number,ink:number){
  if(!this.cc[i])return;
  const c=this.cc[i],s=this.tangents[i],base=this.nv;
  for(let k=0;k<24;k++){
   const b=k%6===0?.32:1;
   for(const radius of [r-.007,r+.004]){
    const u=dx[k]*radius,w=dz[k]*radius;
    this.vert(c[0]+u,c[1]+s[0]*u+s[1]*w+(this.garden?.014:.039),c[2]+w,ink,alpha*b);
   }
   const m=base+k*2,n=base+((k+1)%24)*2;
   this.tri(m,n,n+1);this.tri(m,n+1,m+1);
  }
 }
 private sparks(f:Fleck){
  const u=f.age/f.life;if(u<=0||u>=1)return;
  const c=this.cc[f.cell],lift=4*u*(1-u),a=sin(PI*u);
  for(let j=0;j<(f.drop?2:4);j++){
   const theta=f.cell*2.31+j*1.571+.48*u;
   const R=(f.drop?.083:.032)+u*(f.drop?.042:.092);
   const x=c[0]+R*cos(theta),z=c[2]+R*sin(theta);
   const h=c[1]+.047+lift*(f.drop?.055:.132+.022*(j%2));
   const size=(f.drop?.013:.017+.008*(j%2))*a;
   const color=j%2===1?0xffdf7b:this.garden?0xf5ffe1:0xc0f6ff;
   const center=this.vert(x,h,z,0xfffbe4,.989*a);
   for(let k=0;k<8;k++){
    const w=size*(k%2?.28:1);
    this.vert(x+dx[k*3]*w,h,z+dz[k*3]*w,color,.9*a);
    this.tri(center,center+1+k,center+1+((k+1)%8));
   }
  }
 }
 refreshContacts(){this.dirty=true;this.tick(0,Math.max(0,this.dark));}
 tick(dt:number,night:number){
  if(this.touch||this.flecks.length||Math.abs(night-this.dark)>.025)this.dirty=true;
  if(!this.dirty)return;
  this.dirty=false;this.dark=night;this.time+=Math.min(.1,dt);this.ni=this.nv=0;
  for(const a of this.actors)this.shadow(a);
  this.bearers();
  const g=this.touch;
  if(g){
   const r=this.garden?.119:.13;
   this.arc(g.index,r+.004*sin(this.time*11),.921,0xffec98);
   if(g.target!==g.index)this.arc(g.target,r-.003,.948,0xb1f0dd);
  }
  for(let j=this.flecks.length-1;j>=0;j--){
   const f=this.flecks[j];f.age+=Math.min(.1,dt);
   if(f.age>=f.life)this.flecks.splice(j,1);else this.sparks(f);
  }
  this.geo.indices16.fill(0,this.ni);
  this.mesh.updateSubMesh(0,this.geo);this.draw.onGeometryChanged();
 }
}
