import {Mesh,MeshRenderer,gfx,isValid} from 'cc';
import {roll,tau,vertex,type Geo} from './GardenMesh';
import {sinkOrchard} from './SkyOrchard';
import {easeMooringEdge} from './MooringView';
import {tuckJuneTree} from './JuneGate';
import {easeDialRim} from './SkyDialRim';

type Field=(x:number,z:number)=>number;
const {abs,min,max,sin,cos}=Math;
type Refresh={stone:boolean;summer:boolean;sapling:boolean;rim:boolean;restore:()=>void};
const intact=():Refresh=>({stone:false,summer:false,sapling:false,rim:false,restore:()=>{}});

/** Only the 27 loose stones between the south gate and the sundial.
 * Prove the vertex island before writing anything, including the boundary
 * triangles. The two verges share one private palette for this instance. */
export function sinkPaving(source:Mesh,data:Uint8Array){
 const s=source.struct,b=s.vertexBundles[0],t=s.primitives[0]?.indexView;
 if(!b||!t||s.vertexBundles.length!==1||s.primitives.length!==1||t.stride!==2||
    t.count!==68589||b.view.count!==22302||b.view.stride!==36||
    data.buffer===source.data.buffer||data.byteLength!==source.data.byteLength||
    b.attributes[0]?.name!==gfx.AttributeName.ATTR_POSITION||b.attributes[0].format!==gfx.Format.RGB32F||
    data.byteLength<t.offset+2*t.count||data.byteLength<b.view.offset+36*b.view.count)return false;
 const v=new DataView(data.buffer,data.byteOffset,data.byteLength),first=18815,end=20683;
 const member=(i:number)=>i>=first&&i<end;
 let count=0;
 for(let i=t.offset,last=i+2*t.count;i<last;i+=6){
  const a=member(v.getUint16(i,true)),c=member(v.getUint16(i+2,true)),d=member(v.getUint16(i+4,true));
  if(a!==c||a!==d)return false;
  if(a)count++;
 }
 if(count!==856)return false;
 for(let i=first;i<end;i++){
  const k=b.view.offset+36*i,x=v.getFloat32(k,true),y=v.getFloat32(k+4,true),z=v.getFloat32(k+8,true);
  if(!(x>=-2.94&&x<=2.12&&y>=-.09&&y<=.13&&z>=-.41&&z<=23.76))return false;
 }
 for(let i=first;i<end;i++){
  const k=b.view.offset+36*i+4;
  v.setFloat32(k,v.getFloat32(k,true)-.54,true);
 }
 return true;
}
export function preparePaving(host:MeshRenderer):Refresh{
 const source=host.mesh;if(!source?.data?.length)return intact();
 const data=source.data.slice(),stone=sinkPaving(source,data),summer=sinkOrchard(source,data);
 const cove=easeMooringEdge(source,data),sapling=tuckJuneTree(source,data);
 const rim=easeDialRim(source,data);
 if(!stone&&!summer&&!cove&&!sapling&&!rim)return intact();
 const copy=new Mesh();
 try{copy.name='LowerGarden';copy.reset({struct:source.struct,data});host.mesh=copy;}
 catch(error){
  if(isValid(host,true)&&host.mesh===copy)host.mesh=source;
  copy.destroy();console.warn('[SkyVerge] original path retained',String(error));return intact();
 }
 return {summer,stone,sapling,rim,restore(){
  if(isValid(host,true)&&host.mesh===copy)host.mesh=source;
  copy.destroy();
 }};
}

// Staggered groupings open into turf near the foot of the stairs. Pairs
// separate where the old rectangular pieces used to overlap one another.
const fragments=[
 [-2.21,.25,1,.85],[-1.15,.4,.48,.48],[.84,.73,.86,.71],[-.01,1.06,.64,.44],
 [-2.15,2.19,.85,.64],[-1.44,3.31,.95,.85],[-.56,4.05,.58,.53],
 [-1.29,4.44,.6,.72],[-2.05,5.15,.87,.93],[.48,5.23,1.06,.73],[1.15,6,.69,.52],
 [.48,6.48,.86,.72],[-.46,7.29,.85,.63],[-.62,8.77,1.14,.8],
 [-.8,10.29,1.23,.95],[.1,11.66,.73,.63],[-.6,12.91,1.16,.83],
 [1.16,14.64,.87,.64],[.06,14.96,.98,.63],[-.72,15.78,.85,.68],
 [.57,16.3,1.12,.86],[-1.58,16.33,.74,.58],[-2.28,18.18,1.11,.92],
 [-1.39,18.65,.5,.49],[1.64,20,.72,.98],[1.02,21.78,.8,.66],
 [-1.84,22.49,1.15,.91],[.43,23.22,.95,.79]
];

/** Worn limestone. Round off the outline, turn up the sun edge, pool the
 * cool tones below each bevel and feather in little lichen flecks. */
export function limestone(g:Geo,ground:Field,walk:Field){
 const rand=roll(23931);
 for(const [x,z,a,b] of fragments){
  const y=ground(x,z);if(!Number.isFinite(y))continue;
  const clearance=walk(x,z)-.54*max(a,b);
  if(clearance<.1)continue;
  const r=rand()*.69-.345,co=cos(r),si=sin(r),n=14,
    h=.017+.041*min(1,clearance),tone=[0xdddac2,0xe1dcbf,0xd1d5bd,0xd9d6bc][Math.floor(rand()*4)],
    value=.94+.055*rand(),light=rand()*tau;
  const plane=(u:number,v:number):[number,number,number]=>{
   const px=x+co*u*a-si*v*b,pz=z+si*u*a+co*v*b,py=ground(px,pz);
   return [px,Number.isFinite(py)?py:y,pz];
  };
  const outline=[];
  for(let i=0;i<n;i++){
   const angle=tau*(i+.22*(rand()-.5))/n;
   const curve=(v:number)=>Math.sign(v)*Math.pow(abs(v),.69);
   const f=.474*(.94+.12*rand()+.062*cos(light+angle*3));
   outline.push([f*curve(cos(angle)),f*curve(sin(angle)),.5+.5*cos(angle+r+1.96)]);
  }
  const start=g.positions.length/3;
  for(const [k,l,c] of [[1.023,-.036,0x869775],[1,.27*h,0xadb29a],[.906,.89*h,0xece6c5],[.822,h,tone]]){
   for(const [dx,dz,o] of outline){
    const [px,py,pz]=plane(dx*k,dz*k);
    const j=vertex(g,px,py+l,pz,c,value*(k>.905?.858+.18*o:.97+.056*o));
    if(j>=start+n){
     const e=(j-start)%n===n-1?j-n+1:j+1;
     g.indices.push(j-n,e-n,j,e-n,e,j);
    }
   }
  }
  const center=vertex(g,x,y+h+.004,z,tone,value*1.015);
  for(let i=0;i<n;i++)g.indices.push(center,center-n+i,center-n+(i+1)%n);
  // A small cluster at one rim, leaving the surface quiet.
  const phi=light+1.1;
  for(let j=0;j<6;j++){
   const t=phi+rand()*.81,q=.22+.124*rand(),d=.011+rand()*.049,
     u=cos(t)*q,v=sin(t)*q,[cx,cy,cz]=plane(u,v),
     col=j<2?0xc3c794:j<5?0xacbe82:0xffedbc;
   for(let k=0;k<5;k++){
    const a=k*tau/5,id=vertex(g,cx+d*cos(a),cy+h+.006,cz+.67*d*sin(a),col,value);
    if(k>1)g.indices.push(id-k,id-1,id);
   }
  }
 }
}

