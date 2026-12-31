/** Great-tree walk, authored in the two local ring frames. No frame hooks.
 * The original float, lean, spin, tap feedback and visibility live on the
 * imported nodes. One opaque vertex-colour mesh for each original draw. */
import type {MeshRenderer,Node} from 'cc';
import {bud,loft,mesh,ramp,tau,vertex,type Geo,type XYZ} from './GardenMesh';

const {abs,acos,cos,sin,PI,max,min}=Math;
const angle=(degrees:number)=>degrees*PI/180;
const gap=(a:number,b:number)=>acos(max(-1,min(1,cos(a-b))));
const leafGold=0xd6df84,celadon=0x75b69a;

// The two tilted planes intersect by the east and west branches. Give the
// fixed walk an outward shoulder and an inward sweep just at those bends.
// The spinning walk keeps a constant radius about its original eccentric axis.
function bend(a:number){
 const lobe=(d:number)=>ramp((angle(22)-gap(a,angle(d)))/angle(10));
 return lobe(2.8)-lobe(214.8);
}
const walk=(a:number)=>23+1.817*bend(a);
const width=(a:number)=>.934-.401*abs(bend(a));
const point=(a:number,r:number,y:number):XYZ=>[r*cos(a),y,r*sin(a)];
function join(g:Geo,k:number,b:number,n:number){
 for(let j=0;j<n;j++){
  const q=(j+1)%n;
  g.indices.push(k+j,k+q,b+j,b+j,k+q,b+q);
 }
}
function ribbon(high:boolean){
 const g=mesh(),N=high?96:120;
 // Rounded drip nose, limestone reveal, a line of warm reflected light
 // and a cool soffit. The four former cut ends have no end cap or seam.
 const section=high?[
  [-1,.064,0xbacfc3],[-.83,.153,0xffefd0],[.77,.153,0xffeac7],[1,.078,0xecc17e],
  [.96,-.011,0xd5a566],[.65,-.102,0x92bdb3],[0,-.14,0x6d959e],[-.82,-.087,0x81a8ac]
 ]:[
  [-1,.158,0xbdd1c2],[-.931,.247,0xffefd4],
  [.54,.242,0xe4d9b7],[.875,.257,0xfff0ce],[1,.178,0xeee1be],
  [1,.092,0xd1c3a0],[.88,-.086,0x86aea5],
  [.842,-.115,0xe1bd81],[.693,-.163,0xdab985],[.564,-.224,0x91acaa],
  [-.546,-.231,0x789a9e],[-.888,-.089,0x90b2ab]
 ];
 const count=section.length,offset=high?0:angle(10);
 for(let j=0;j<N;j++){
  const a=tau*j/N+offset,base=high?23:walk(a),w=high?.478:width(a);
  const sun=.96+.047*sin(a-.73)-.026*cos(5*a);
  const mottled=sun-.079*max(0,sin(9*a+.46*cos(14*a)))**3;
  for(const [r,y,c] of section){
   const glint=high&&j%8===0&&y>.06?.082:0;
   vertex(g,...point(a,base+w*r,y),c,(y>.04?mottled:sun)+glint);
  }
  join(g,j*count,((j+1)%N)*count,count);
 }
 return g;
}

// Folded leaves expose a blue-green underside in the low walking shot.
function leaf(g:Geo,p:XYZ,a:number,w:number,h:number,c:number){
 const x=cos(a)*w,z=sin(a)*w;
 const pt=(u:number,v:number,y:number,k:number)=>vertex(g,p[0]+u*x-v*z,p[1]+u*h+w*y,p[2]+u*z+v*x,c,k);
 const i=pt(0,0,0,.58);
 pt(.36,.35,.131,.893);pt(.45,0,.233,1.11);pt(.36,-.35,.115,.776);pt(1,0,0,1.054);
 g.indices.push(i,i+1,i+2,i,i+2,i+3,i+1,i+4,i+2,i+2,i+4,i+3);
}

function footbridge(){
 const g=ribbon(false);
 // A single low bronze handrail leaves the space between the arcs open.
 const rail=(a:number)=>walk(a)+width(a)*.757;
 const b=g.positions.length/3;
 for(let j=0;j<120;j++){
  const a=angle(10+j*3),r=rail(a),y=.593+.119*cos(24*(a-angle(10)));
  for(const [dr,dy,c] of [[-.043,0,0xac845d],[0,.049,0xffdda0],[.043,0,0xc9a373],[0,-.048,0x688c86]]){
    vertex(g,...point(a,r+dr,y+dy),c);
  }
  join(g,b+j*4,b+((j+1)%120)*4,4);
 }
 for(let j=0;j<24;j++){
  const a=angle(10+j*15),[x,,z]=point(a,rail(a),0);
  loft(g,x,0,z,[[.209,.14,.14,0x6b978f],[.323,.126,.126,0xe8d3a9],[.643,.068,.068,0xddd2b6],
    [.738,.096,.096,0xffdfa0],[.78,0,0,0xb89a65]],5,a);
 }
 // Do not trail foliage down into the staircase shot (roughly 98–151°).
 for(const d of [31,49,67,83,92,158,175,187,242,263,283,301,325]){
  const a=angle(d),r=walk(a)+width(a),l=.78+.23*sin(a*17);
  const root=point(a,r-.056,.203);
  for(let j=0;j<6;j++){
   const t=j*2.4+a;
   leaf(g,root,t,.246+.167*sin(t*2)**2,.116+.136*cos(t),[0x4d9075,0x95c36e,celadon][j%3]);
  }
  let last=-1;
  for(let j=0;j<7;j++){
   const u=j/6,theta=a+.009*sin(5*u)*u;
   const p=point(theta,r+.134*sin(2.63*u),.182-u*l);
   const base=g.positions.length/3;
   for(let k=0;k<3;k++)vertex(g,p[0]+.023*cos(k*tau/3),p[1],p[2]+.023*sin(k*tau/3),0x628566);
   if(last>=0)join(g,last,base,3);last=base;
   if(j>0&&j<6)leaf(g,p,a+(j%2?1.27:-1.16),.279-.02*j,-.17-.086*sin(j),j%2?0x72ac69:0x91b976);
  }
 }
 return g;
}

function waylights(){
 const g=mesh();
 // The seven original star meridians. The cup grows out of a rail post
 // instead of balancing a loose octahedron on the road.
 for(const d of [25,70,115,160,250,295,340]){
  const a=angle(d),[x,,z]=point(a,walk(a)+width(a)*.757,0);
  loft(g,x,0,z,[[.722,.072,.072,0x477e79],[.968,.056,.056,0x61a294],[1.074,.201,.201,0x498177],
   [1.156,.247,.247,0xffcc76],[1.329,.219,.219,0xffe7a4],[1.531,.129,.129,0xfff7d7],[1.612,0,0,0xffcf70]],7,a);
  for(let k=0;k<5;k++)leaf(g,[x,1.031,z],a+k*tau/5,.336,.257,k%2?leafGold:celadon);
 }
 return g;
}

const asset='0694320f-9061-478a-8d1f-cdfb7537ab22@';
type Show=(name:string,surface:Geo,anchor:Node)=>void;
export function dressTreeWalk(renderers:MeshRenderer[],trimmed:MeshRenderer[],show:Show){
 const find=(id:string,key:string,stars=false)=>{
  const r=renderers.find(r=>r.node.name===id),m=r?.mesh;
  if(!r?.enabled||!m||m.uuid!==asset+key||m.struct.primitives.length!==1||
    m.struct.vertexBundles[0]?.view.count!==(stars?224:2362)||
    m.struct.primitives[0]?.indexView?.count!==(stars?252:3564))return null;
  return r;
 };
 const low=find('state_ring_before','3d21f'),marks=find('state_ring_before_stars','79961',true),
  high=find('env_sky_starring','1af31');
 if(!low||!marks||!high||Math.abs(low.node.position.y-18.15)>.004||
  Math.abs(marks.node.position.y-18.15)>.004||marks.node.parent!==low.node.parent)return;
 // Keep the occluder filter in RegionNodeStage and the board's state
 // visibility rules. Neither the input anchor nor the GLB mesh is replaced.
 show('state_ring_linden',footbridge(),low.node);
 show('state_ring_fireflies',waylights(),marks.node);
 show('env_sky_starring_breeze',ribbon(true),high.node);
 for(const r of [low,marks,high]){trimmed.push(r);r.enabled=false;}
}

// Called only after JuneGate.juneIslet has validated its shared source mesh.
// The smaller stone at the far end is on this same heaving parent.
export function fringeIslet(g:Geo){
 const x=-10.67,z=-35.34;
 loft(g,x,0,z,[
  [7.465,0,0,0x75959b],[7.867,1.041,1.087,0x8ca29d],[8.727,1.838,1.756,0x819ca2],
  [9.283,2.127,2.158,0x9eaaa1],[9.938,2.299,2.21,0x98a6a1],
  [10.626,2.554,2.463,0xc3bb9f],[11.249,2.653,2.526,0xd5c3a2],
  [11.461,2.736,2.663,0x8dac78],[11.727,2.452,2.429,0xa9c886],
  [11.947,1.657,1.786,0xb5d389],[12.037,0,0,0xbdd78b]
 ],13);
 for(let k=0;k<6;k++){
  const a=k*2.4,d=.987+.68*sin(a+.18),r=.596+.176*cos(k);
  bud(g,x+d*cos(a),11.8+.119*sin(a),z+d*sin(a),r*1.22,.58*r,r,k%2?0x6aab84:0x87bc76,6);
 }
 for(const a of [.44,1.221,2.218,2.98]){
  const p:XYZ=[x+2.564*cos(a),11.557,z+2.564*sin(a)];
  for(let k=0;k<5;k++)leaf(g,p,a+.59*(k-2),.523+.24*cos(k),-.863+.43*sin(3*k),k%2?0x759f70:0x8dbd7b);
 }
 return g;
}
