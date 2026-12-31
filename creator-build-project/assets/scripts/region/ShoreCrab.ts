import {Material,Mesh,MeshRenderer,Node,utils,Vec3} from 'cc';
import {propNightWeight} from '../world-r2/IslandPropsLayout';

import {surfGround as ground} from './Surf';
const clamp=(x:number)=>Math.min(1,Math.max(0,x));
const smooth=(x:number)=>{x=clamp(x);return x*x*(3-2*x);};
const tau=Math.PI*2, coral=0xfa4525, red=0xcf241c, orange=0xff7540, ivory=0xfff2c0;
type Part={node:Node;mesh:Mesh;mat:Material;r:MeshRenderer};
type Geometry={positions:Float32Array;colors:Float32Array;indices16:Uint16Array;minPos:Vec3;maxPos:Vec3};
const data=(vertices:number,indices:number):Geometry=>({
 positions:new Float32Array(3*vertices),colors:new Float32Array(4*vertices),indices16:new Uint16Array(indices),
 minPos:new Vec3(.30,-.94,12.06),maxPos:new Vec3(1.1,-.49,12.42)
});
function spawn(parent:Node,name:string,g:Geometry,transparent:boolean):Part{
 const node=new Node(name);node.layer=parent.layer;node.active=false;parent.addChild(node);
 const mat=new Material();let m:Mesh|null=null;
 try{
  mat.initialize({effectName:'builtin-unlit',technique:transparent?1:0,defines:{USE_VERTEX_COLOR:true}});
  const mesh=m=utils.MeshUtils.createDynamicMesh(0,g,undefined,{
   maxSubMeshes:1,maxSubMeshVertices:g.positions.length/3,maxSubMeshIndices:g.indices16.length
  });
  const r=node.addComponent(MeshRenderer);r.mesh=mesh;r.setSharedMaterial(mat,0);
  r.shadowCastingMode=MeshRenderer.ShadowCastingMode.OFF;r.receiveShadow=MeshRenderer.ShadowReceivingMode.OFF;
  node.active=true;return {node,mesh,mat,r};
 }catch(e){node.destroy();m?.destroy();mat.destroy();throw e;}
}
function drop(p:Part|null){
 if(!p)return;p.node.active=false;p.node.destroy();p.mat.destroy();p.mesh.destroy();
}
const rings=5,sectors=8;
const base:number[]=[];
for(let j=0;j<=rings;j++)for(let k=0;k<sectors;k++){
 const b=(j/rings-.5)*Math.PI,a=k*tau/sectors;
 base.push(Math.cos(b)*Math.cos(a),Math.sin(b),Math.cos(b)*Math.sin(a));
}
const per=(rings+1)*sectors,parts=36,shadowN=20;
function form(){
 const g=data(parts*per,parts*rings*sectors*6);let n=0;
 for(let i=0;i<parts;i++)for(let j=0;j<rings;j++)for(let k=0;k<sectors;k++){
  const a=i*per+j*sectors+k,b=i*per+j*sectors+(k+1)%sectors;
  for(const v of [a,a+sectors,b,b,a+sectors,b+sectors])g.indices16[n++]=v;
 }
 return g;
}
function shade(){
 const g=data(1+shadowN*2,shadowN*9);let n=0;
 for(let k=0;k<shadowN;k++){
  const a=1+k,b=1+(k+1)%shadowN;
  for(const v of [0,b,a,a,b,b+shadowN,a,b+shadowN,a+shadowN])g.indices16[n++]=v;
 }
 return g;
}
/** A small articulated shore resident. One opaque mesh for the animal,
 * one depth-tested translucent mesh on the sand. No input listeners. */
export class ShoreCrab{
 private animal:Part|null=null;private shadow:Part|null=null;
 private readonly body=form();private readonly penumbra=shade();
 private x=.79;private z=12.248;private start=.79;private end=.79;
 private elapsed=1;private duration=.5;private phase=0;private clock=0;
 private stride=0;private idle=0;private next=2.6;private pointer:number|null=null;
 private index=0;private night=0;private retired=false;private waits=0;
 private parent:Node;
 constructor(parent:Node){this.parent=parent;}
 owns(n:Node){return !!n&&(this.animal?.node===n||this.shadow?.node===n);}
 status(){return {visible:!!this.animal,x:this.x,z:this.z,running:this.elapsed<this.duration};}
 contact(g:{index:number;pointer:number;dx:number}|null){
  if(!g){this.pointer=null;return;}
  if(this.pointer!==null||!Number.isInteger(g.index)||g.index<0||g.index>48)return;
  this.pointer=g.pointer;
  const col=g.index%7+Math.max(-1,Math.min(1,g.dx||0));
  const threat=.48+.29*col;
  let dest=threat<=this.x ? .868 : .538;
  // A second wave on the same side produces a short flinch in place.
  if(Math.abs(dest-this.x)<.04)dest+=dest<.7 ? .049 : -.049;
  this.run(dest);
 }
 private run(to:number){
  this.start=this.x;this.end=to;this.elapsed=this.idle=0;
  this.duration=.22+Math.abs(to-this.x)*.91;this.next=2.65+.44*Math.sin(this.clock*2);
 }
 // Ellipsoids with local rotations around Y then articulated pitch in their
 // long axis. Bake daylight into the normals for the tiny faceted shell.
 private oval(x:number,y:number,z:number,rx:number,ry:number,rz:number,colour:number,yaw=0,rise=0){
  const k=this.index++*per,px=this.body.positions,rgba=this.body.colors;
  const c=Math.cos(yaw),s=Math.sin(yaw),l=Math.cos(rise),m=Math.sin(rise);
  const red=((colour>>>16)&255)/255*(1-this.night*.14),green=((colour>>>8)&255)/255*(1-this.night*.10),blue=(colour&255)/255;
  for(let j=0;j<per;j++){
   const i=j+k,tx=base[3*j],ty=base[3*j+1],tz=base[3*j+2],u=rx*tx*l-ry*ty*m;
   px[3*i]=x+c*u-s*tz*rz;px[3*i+1]=y+m*tx*rx+l*ty*ry;px[3*i+2]=z+s*u+c*tz*rz;
   const nx=c*(tx*l-ty*m)-s*tz,ny=m*tx+l*ty,nz=s*(tx*l-ty*m)+c*tz;
   const diffuse=Math.max(0,ny*.85-nx*.41-nz*.31);
   const light=.58+diffuse*.53,shine=.21*Math.max(0,(diffuse-.83)/.17)**2;
   rgba[i*4]=red*light+shine;rgba[i*4+1]=green*light+shine*.84;
   rgba[i*4+2]=blue*light+shine*.71;rgba[i*4+3]=1;
  }
 }
 private bone(x:number,y:number,z:number,a:number,b:number,c:number,r:number,color:number){
  const u=a-x,v=b-y,w=c-z,d=Math.hypot(u,w);
  this.oval((a+x)*.5,(b+y)*.5,(c+z)*.5,Math.hypot(d,v)*.56,r,r,color,Math.atan2(w,u),Math.atan2(v,d));
 }
 private pose(run:number,peek:number){
  this.index=0;const x=this.x,z=this.z,t=this.clock;
  this.night=clamp(propNightWeight());
  const h=ground(x,z)+.036+run*.004*Math.sin(2*this.phase)+.002*Math.sin(t*3.6)+peek*.004;
  const blink=1-.90*Math.max(0,Math.cos(2.15*t))**135;
  for(const side of [-1,1]){
   for(let j=0;j<4;j++){
    const beat=this.phase+Math.PI*(j+(side>0?1:0));
    const oz=z+(j-1.1)*.023;
    const xx=x+side*(.101-.006*Math.abs(j-1.2))+.014*run*Math.cos(beat);
    const zz=oz+(j-1)*.011,kx=x+side*.079;
    const foot=ground(xx,zz)+.002+.016*run*Math.max(0,Math.sin(beat));
    this.bone(x+side*.046,h-.006,oz,kx,h+.001,oz+.003,.009,red);
    this.bone(kx,h+.001,oz+.003,xx,foot,zz,.0076,orange);
   }
   const wave=peek*(side>0?1:.45),fz=z-.048-.022*wave+.010*run;
   const fx=x+side*(.092+.018*wave-.008*run),fy=h+.006+.025*wave;
   this.bone(x+side*.044,h-.002,z-.008,fx,fy,fz,.012,red);
   this.oval(fx,fy,fz,.030,.021,.025,coral,side*.25);
   const gap=.008+.011*wave*(.5+.5*Math.cos(18*this.idle));
   for(const jaw of [-1,1])this.oval(fx+side*(jaw*gap-.004),fy+.002,fz-.022,.024,.012,.0095,
    jaw===1?orange:coral,-Math.PI/2+side*(jaw*.26-.4));
  }
  this.oval(x,h,z,.075,.035,.057,red);
  this.oval(x,h+.009,z+.003,.072,.036,.054,coral);
  this.oval(x-.024,h+.043,z+.012,.014,.0028,.007,0xffb471,-.25);
  this.oval(x+.016,h+.044,z+.018,.006,.002,.005,0xffa66b);
  for(const side of [-1,1]){
   const ex=x+side*.029,ez=z-.044-.004*peek,ey=h+.035+.006*peek;
   this.oval(ex,ey-.016,ez+.006,.014,.019,.014,red);
   this.oval(ex,ey,ez,.018,.015,.017*blink,ivory);
   this.oval(ex+.001,ey+.011,ez-.002*blink,.011,.009,.011*blink,0x321923);
   this.oval(ex-.003,ey+.019,ez-.005*blink,.004,.003,.004*blink,0xfff7e3);
  }
  const p=this.penumbra.positions,a=this.penumbra.colors;
  for(let i=0;i<=2*shadowN;i++){
   const theta=(i-1)*tau/shadowN,r=i===0?0:i<=shadowN ? .64 : 1;
   const xx=x+.007+.115*r*Math.cos(theta),zz=z+.005+.078*r*Math.sin(theta);
   p[3*i]=xx;p[3*i+1]=ground(xx,zz)+.0016;p[3*i+2]=zz;
   a[i*4]=.22;a[i*4+1]=.105;a[i*4+2]=.032;a[i*4+3]=i===0 ? .45 : i<=shadowN ? .26 : 0;
  }
 }
 tick(dt:number){
  if(this.retired||!Number.isFinite(dt)||dt<=0)return;
  this.waits+=dt;
  if(this.animal&&this.waits<(this.elapsed<this.duration ? 1/60 : 1/30)-.0001)return;
  dt=Math.min(this.waits,.075);this.waits=0;this.clock+=dt;
  this.elapsed+=dt;
  const k=clamp(this.elapsed/this.duration),run=Math.sin(k*Math.PI);
  const old=this.x;this.x=this.start+(this.end-this.start)*smooth(k);
  this.stride+=Math.abs(this.x-old);this.phase=this.stride*tau/.121;
  this.z=12.248+.01*Math.sin(9*this.x);
  if(k===1){this.idle+=dt;if(this.idle>=this.next&&this.pointer===null)this.run(this.x>.7 ? .605 : .805);}
  const peek=smooth((this.idle-.12)/.25)*(1-smooth((this.idle-1.08)/.31));
  try{
   this.pose(run,peek);
   if(!this.animal){
    this.animal=spawn(this.parent,'BeachCrab',this.body,false);
    this.shadow=spawn(this.parent,'BeachCrabShade',this.penumbra,true);
   }else{
    this.animal.mesh.updateSubMesh(0,this.body);this.animal.r.onGeometryChanged();
    if(old!==this.x&&this.shadow){this.shadow.mesh.updateSubMesh(0,this.penumbra);this.shadow.r.onGeometryChanged();}
   }
  }catch(e){this.dispose();console.warn('[Tide] Crab unavailable',String(e));}
 }
 dispose(){this.retired=true;drop(this.shadow);drop(this.animal);this.shadow=null;this.animal=null;}
}
