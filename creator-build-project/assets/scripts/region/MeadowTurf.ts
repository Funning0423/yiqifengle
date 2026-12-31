import {isValid,Material,MeshRenderer,Node,utils,Vec3} from 'cc';
import {Batch,random,clamp} from './SailHarbourCraft';
import {plotX,plotY,soilPoint,step,type MeadowHeight} from './SummerField';
import {reducedMotion} from '../ui/UiPrefs';

/** Only the loose top roots travel with the child's hand. The hill, the
 * seven drills and the pick grid keep their positions. This one small
 * dynamic mesh is shared by every planting in this instance of the hill. */
export function meadowTurf(parent:Node,terrain:MeadowHeight,mat:Material){
 const g=new Batch(),R=random(501),N=34,TAU=2*Math.PI;
 const {sin,cos,min,max,hypot,tanh}=Math;
 // Author in local planting coordinates. Resolve each vertex against the
 // actual imported hillside once on contact, never on every pointer move.
 const d:number[]=[],stalk:number[]=[],fall:number[]=[];
 function pt(x:number,y:number,dy:number,col:number,k:number,opacity:number,stick=1,tug=0){
  const i=g.v(x,dy,y,col,k,opacity);d.push(stick);stalk.push(tug);fall.push(.78+.22*sin(x*.15-y*.13));return i;
 }
 const ring=(previous:number,make:(i:number,a:number,r:number)=>number)=>{
  const start=d.length;
  for(let i=0;i<N;i++){
   const a=i*TAU/N;
   make(i,a,1+.064*cos(a*5+.3)+.035*cos(a*13)+.043*sin(a*7-1.5));
   if(previous>=0)g.quad(previous+i,previous+(i+1)%N,start+(i+1)%N,start+i);
  }
  return start;
 };
 // The small hollow stays under the patch. A cooler, feathered shadow
 // travels only a little way toward the lifted edge.
 let row=-1;
 for(const [r,k,alpha] of [[.006,.66,.89],[.51,.84,.72],[.86,.9,.48],[1.255,.95,0]]){
  row=ring(row,(i,a,w)=>pt(1.2+18.5*r*w*cos(a),5.1+13.6*r*w*sin(a),.021,0x54431c,k,alpha,.065));
 }
 const below=ring(-1,(i,a,w)=>pt(16.8*w*cos(a),2.8+12.7*w*sin(a),.015-.009*cos(a*7),0x614323,.74+R()*.26,.92,.84));
 const rim=ring(below,(i,a,w)=>pt(18.4*w*cos(a),2.7+13.7*w*sin(a),.085+.013*cos(a*7),0xb57534,.83+R()*.25,.96));
 const turf=ring(rim,(i,a,w)=>pt(18.7*w*cos(a),2.7+13.7*w*sin(a),.109+.019*cos(a*7),i%3?0x7da532:0xa7bb3e,.89+R()*.26,.99));
 const roots=ring(turf,(i,a,w)=>pt(14*w*cos(a),2+10.55*w*sin(a),.132,0xadca46,.83+R()*.19,.97));
 const core=ring(roots,(i,a,w)=>pt(7*w*cos(a),2+5*w*sin(a),.135,0x91ad35,.85+R()*.12,.96));
 const mid=pt(0,2,.122,0x748e30,.85,.95);
 for(let j=0;j<N;j++)g.indices.push(core+j,core+(j+1)%N,mid);
 // The meadow's long grass belongs to the background. Here only short,
 // fine, slightly curling tips and a few flecks of ochre catch the light.
 for(let j=0;j<58;j++){
  const a=j*TAU/58+.035*R(),r=.74+.24*R(),x=18*r*cos(a),y=2.8+13*r*sin(a);
  const b=.46+.35*R(),l=.052+.096*R();
  const hue=R()<.14?0xffdd70:R()<.5?0xd4e957:0xaaca44;
  const i=pt(x-b,y,.099,0x668d2f,.9,.93);
  pt(x+b,y,.10,0x8db232,.95,.96);
  pt(x+.28+cos(a)*1.18,y+.87*sin(a),.105+l,hue,1.02,.97,1,1);
  g.indices.push(i,i+1,i+2);
  if(j%4===1){
   const y0=y+sin(a)*1.7,x0=x+cos(a)*1.8;
   const f=pt(x0-.65,y0,.042,0xa66c35,1,.84,.82);
   pt(x0+.64,y0+.43,.041,0xc48544,.83,.83,.86);
   pt(x0+.16,y0,.051,0xf4b867,1,.95,.9);
   g.indices.push(f,f+1,f+2);
  }
 }
 const data={positions:new Float32Array(g.positions.length),colors:Float32Array.from(g.colors),
   indices16:Uint16Array.from(g.indices),minPos:new Vec3(),maxPos:new Vec3()};
 const rest=new Float32Array(g.positions.length),dataAlpha=g.colors;
 const object=new Node('MeadowRootTuft');object.active=false;object.layer=parent.layer;parent.addChild(object);
 const r=object.addComponent(MeshRenderer);
 const mesh=utils.MeshUtils.createDynamicMesh(0,data,undefined,{maxSubMeshes:1,maxSubMeshVertices:d.length,maxSubMeshIndices:g.indices.length});
 r.mesh=mesh;r.setSharedMaterial(mat,0);r.shadowCastingMode=MeshRenderer.ShadowCastingMode.OFF;r.receiveShadow=MeshRenderer.ShadowReceivingMode.OFF;
 let cell=-1,held=false,force=0,dx=0,dz=0,dy=0,level=0,from=0,returning=0,stamp=0,pitch=.05;
 const restAt=(i:number)=>{
  const x=plotX+((i%7)-3)*step,y=plotY+(Math.floor(i/7)-3)*step;
  const a=data.minPos,b=data.maxPos;
  a.set(1e4,1e4,1e4);b.set(-1e4,-1e4,-1e4);
  const p=soilPoint(x,y,.142,terrain);
  pitch=p.pitch;
  for(let j=0;j<d.length;j++){
   const k=3*j;
   const base=soilPoint(x+g.positions[k],y+g.positions[k+2],.142,terrain).point;
   // The cut face has real thickness along world up. Lifting all rings
   // along camera rays would collapse that edge to a line.
   base[1]+=g.positions[k+1];
   rest.set(base,k);
   a.x=min(a.x,base[0]-1);a.y=min(a.y,base[1]-1);a.z=min(a.z,base[2]-1);
   b.x=max(b.x,base[0]+1);b.y=max(b.y,base[1]+1);b.z=max(b.z,base[2]+1);
  }
 };
 const paint=()=>{
  const k=min(1,level/max(.0001,force)),lift=level*min(.19,pitch*3.1),opacity=clamp(level*1.4);
  for(let j=0;j<d.length;j++){
   const i=3*j,o=4*j+3,u=k*d[j];
   data.positions[i]=rest[i]+dx*(u*.85+stalk[j]*k*.22);
   data.positions[i+1]=rest[i+1]+(lift*fall[j]+dy*k*.4)*d[j];
   data.positions[i+2]=rest[i+2]+dz*(u*.85+stalk[j]*k*.22);
   data.colors[o]=dataAlpha[o]*opacity;
  }
  mesh.updateSubMesh(0,data);r.onGeometryChanged();object.active=true;stamp++;
 };
 function reset(){
  held=false;level=force=returning=dx=dy=dz=0;cell=-1;
  if(isValid(object,true))object.active=false;
 }
 return {object,
  hold(index:number,a:Readonly<Vec3>,origin:Readonly<Vec3>,x:number,y:number){
   if(reducedMotion()||index<0||index>=49||!Number.isFinite(x+y)){reset();return;}
   if(index!==cell){restAt(index);level=0;cell=index;}
   const nx=a.x-origin.x,ny=a.y-origin.y,nz=a.z-origin.z;
   // UI re-emits the held input on stationary frames. Avoid restarting
   // the lift (or re-uploading the same vertices) on every re-emission.
   if(held&&nx===dx&&ny===dy&&nz===dz)return;
   dx=nx;dy=ny;dz=nz;held=true;force=tanh(hypot(x,y)*2.65);returning=0;
   level=max(level,force*.53);paint();
  },
  release(){
   if(!held)return;
   held=false;from=level;returning=0;
  },
  tick(dt:number){
   if(cell<0||!Number.isFinite(dt)||dt<=0)return;
   dt=min(.056,dt);
   if(held){
    if(level===force)return;
    level+=(force-level)*(1-Math.exp(-dt*32));
    if(Math.abs(force-level)<.002)level=force;
   }else{
    returning+=dt;const t=clamp(returning/.164);
    if(t>=1){reset();return;}
    level=from*(1-t*t*(3-2*t));
   }
   paint();
  },
  get state(){return {cell,held,level,dx,dy,dz,stamp};},
  reset,dispose(){reset();if(isValid(object,true))object.destroy();mesh.destroy();}
 };
}
