import {gfx, MeshRenderer, Node} from 'cc';
import { Batch, clamp, lantern, mix, random, type P } from './SailHarbourCraft';
import { SAIL_LANDING_WALK_KEYS, SAIL_LANDING_SEA_LOCAL as sea } from './SailLanding';

export type Height=(x:number,z:number)=>number;
/** The terrain is author-space, 81 x 81 with two-metre cells. Read the real runtime
 * vertex heights after the shipping channel was dug. A different mesh retains
 * its original path and lighting rather than acquiring invented heights. */
export function shoreHeight(mesh:MeshRenderer|null):Height|null{
 const source=mesh?.mesh;if(!source)return null;
 source.initialize();
 const v=source.readAttribute(0,gfx.AttributeName.ATTR_POSITION);
 if(!v||v.length<81*81*3)return null;
 const p=new Float32Array(81*81).fill(NaN);
 // The import pipeline can reorder vertices to improve post-transform reuse.
 for(let k=0;k<v.length;k+=3){
  const x=Math.round((v[k]+80)/2),z=Math.round((80-v[k+2])/2);
  if(x>=0&&x<=80&&z>=0&&z<=80)p[x+z*81]=v[k+1];
 }
 if(p.some(h=>!Number.isFinite(h)))return null;
 return (x,z)=>{
  const u=clamp((x+80)/160)*80,v=clamp((80-z)/160)*80;
  const i=Math.min(79,Math.floor(u)),j=Math.min(79,Math.floor(v)),k=i+j*81;
  return mix(mix(p[k],p[k+1],u-i),mix(p[k+81],p[k+82],u-i),v-j);
 };
}
/** Replace only the three end triangles of the journey path. The joining
 * edge is found from XYZ, independent of meshopt's vertex order. All uphill
 * triangles, UVs and normals keep their authored values. */
export function quayGeometry(p:ArrayLike<number>,normal:ArrayLike<number>,uv:ArrayLike<number>,faces:ArrayLike<number>,height:Height){
 if(p.length%3||p.length!==normal.length||uv.length*3!==p.length*2||faces.length%3)return null;
 const positions=Array.from(p),normals=Array.from(normal),uvs=Array.from(uv),indices:number[]=[];
 let removed=0,lo=-1,hi=-1;
 for(let k=0;k<faces.length;k+=3){
  const a=faces[k],b=faces[k+1],c=faces[k+2];
  if(Math.max(p[3*a+2],p[3*b+2],p[3*c+2])>18.56)removed++;
  else indices.push(a,b,c);
  for(const i of [a,b,c]){
   if(Math.abs(p[3*i]+.028)<.012&&Math.abs(p[3*i+2]-18.382)<.016)lo=i;
   if(Math.abs(p[3*i]-2.424)<.012&&Math.abs(p[3*i+2]-18.514)<.016)hi=i;
  }
 }
 if(removed!==3||lo<0||hi<0)return null;
 const ease=(v:number)=>{const t=clamp(v);return t*t*(3-2*t);};
 const X=(i:number)=>p[i*3],Z=(i:number)=>p[i*3+2];
 const centre=(X(lo)+X(hi))*.5,radius=(X(hi)-X(lo))*.5;
 // Carry the tangent of the S at the join. It narrows as it reaches the
 // first plank. Keep the first edge welded and meet the timber below its lip.
 const strip=(t:number)=>{
  const s=1-t;
  const x=centre*s*s*s+3*.21*t*s*s+3*1.014*t*t*s+t*t*t;
  return {x,w:.708+(radius-.708)*(1-ease(1.32*t))};
 };
 const slope=(x:number,z:number)=>{
  const edge=ease((z-19.55)/1.15);
  const h=height(x,z)+.046-.034*edge;
  return mix(h,Math.max(h,.752),ease((z-22.49)/.72));
 };
 let a=lo,b=hi;
 for(let k=1;k<=24;k++){
  const t=k/24,{x,w}=strip(t),left=positions.length/3,right=left+1;
  for(const i of [lo,hi]){
   const X=x+(i===lo?-w:w),z=mix(Z(i),23.25,t);
   const y=k===24?.756:slope(X,z);
   const dx=(slope(X+.052,z)-slope(X-.052,z))/.104,dz=(slope(X,z+.052)-slope(X,z-.052))/.104;
   const q=Math.hypot(dx,1,dz);
   if(!Number.isFinite(y+q))return null;
   positions.push(X,y,z);normals.push(-dx/q,1/q,-dz/q);uvs.push(uv[i*2],uv[i*2+1]);
  }
  indices.push(a,left,right,a,right,b);a=left;b=right;
 }
 return {positions,normals,uvs,indices};
}
type Route={at:(t:number)=>P;end:number};
export function trail(nodes:(n:string)=>Node|null):Route|null{
 const path=SAIL_LANDING_WALK_KEYS.slice(2).map(p=>[p[0],p[1],p[2]] as P);
 for(let i=1;i<=22;i++){
  const n=nodes('walk_path_'+String(i).padStart(2,'0'));if(!n)return null;
  path.push([n.position.x,n.position.y,n.position.z]);
 }
 // Use a Hermite spline through the landing and baked path anchors. The two
 // original strips overlapped from 18.2 to 20.6 m and left an exposed wedge.
 const end=path.length-1;
 const at=(u:number):P=>{
  const t=Math.min(end,Math.max(0,u)),i=Math.min(end-1,Math.floor(t)),s=t-i;
  const a=path[Math.max(0,i-1)],b=path[i],c=path[i+1],d=path[Math.min(end,i+2)];
  const v=(k:number)=>b[k]+.5*s*((c[k]-a[k])+s*((2*a[k]-5*b[k]+4*c[k]-d[k])+s*(3*(b[k]-c[k])+d[k]-a[k])));
  return [v(0),v(1),v(2)];
 };
 return {at,end};
}
/** Only used if an authored strip is missing. No roadside props or
 * procedural grass. Keep the road a single pale, continuous surface. */
export function dressTrail(path:Route,ground:Height,g:Batch,_glass:Batch,_glow:Batch):P[]{
 const steps=path.end*5,edge=[-1,-.86,0,.86,1];
 const palette=[0xc5bfa4,0xdad1b7,0xddd5bf,0xdad1b7,0xc5bfa4];
 // Use explicit cross-section starts. Subtracting the strip width from a
 // new vertex index previously linked the road to intervening plant tips.
 let previous=-1;
 for(let i=0;i<=steps;i++){
  const u=i/5,[x,,z]=path.at(u),a=path.at(u-.11),b=path.at(u+.11);
  const d=Math.hypot(a[2]-b[2],b[0]-a[0])||1;
  const vx=(a[2]-b[2])/d,vz=(b[0]-a[0])/d;
  const width=.718+clamp(u/4)*.342;
  const base=g.positions.length/3;
  for(let j=0;j<edge.length;j++){
   const f=edge[j],X=x+vx*f*width,Z=z+vz*f*width;
   g.v(X,ground(X,Z)+.04-.011*Math.abs(f),Z,palette[j]);
   if(previous>=0&&j)g.quad(previous+j-1,previous+j,base+j,base+j-1);
  }
  previous=base;
 }
 return [];
}
/** Planks and mooring posts use the imported jetty's spacing. The port-side
 * gangway at local z=30.37 and the whole standing lane stay clear. */
export function dressJetty(g:Batch,glass:Batch,glow:Batch,water:Batch,ground:Height|null){
 const rnd=random(78761),lamps:P[]=[];
 for(let i=0;i<16;i++){
  const z=23.45+i*.5,c=[0xaa643b,0xc68652,0xad7250,0xe49e64][i%4];
  g.block(1,.73,z,1.417,.058,.462,c,(rnd()-.5)*.013);
  g.block(1,.76,z-.211,1.393,.008,.025,0xf4c188);
  for(let j=0;j<3;j++){
   const w=.31+rnd()*.6,x=.93+(rnd()-.42)*.37;
   g.block(x,.762,z+(j-1)*.109,.86*w,.004,.008+rnd()*.004,j===0?0x925233:0xc78856,(rnd()-.5)*.021);
  }
  for(const x of [.414,1.586])g.rod([x,.759,z],[x,.769,z],.029,0x655044,7,.022);
 }
 for(const side of [-1,1]){
  const x=1+.73*side;
  g.block(x,.616,27.2,.103,.158,7.96,0x72462a);
  for(const [i,z] of [23.55,26.05,28.55,30.95].entries()){
   const lit=side===-1&&(i===0||i===3)||side===1&&i===1,top=lit?1.34:i===3?1.155:1.01;
   g.rod([x,.351,z],[x,top,z],.084,0x70442a,8,.081);
   g.rod([x,top-.021,z],[x,top+.016,z],.1,0xeab377,8,.079);
   for(let j=0;j<3;j++)g.rod([x,top-.136+.029*j,z],[x,top-.118+.029*j,z],.091,0xeac27f,8);
   water.disc(x,sea+.011,z,.31,.38,0x061c31,.74);
   if(lit){
    const p:P=[x,top+.165,z];lamps.push(p);lantern(g,glass,...p,.83);
    glow.disc(x+.34*-side,.771,z,.695,1.01,0xff8c32,.42);
   }
  }
 }
 // A single low catenary on the seaward side leaves the other side free for stepping off.
 for(let j=0;j<3;j++){
  const z=23.55+2.5*j,len=j===2?2.4:2.5,h0=j===0?1.23:.972,h1=j===2?1.23:.972;
  const at=(t:number):P=>[.27,mix(h0,h1,t)-.098*Math.sin(t*Math.PI),z+t*len];
  for(let k=0;k<10;k++)g.rod(at(k/10),at((k+1)/10),.019,0xe2bc77,5);
 }
 if(ground)dressWaterline(g,water,ground);
 return lamps;
}

/** Trace the front of the hill in landing space. The inlet on the west
 * curves back inland, so a single monotonic 19..31 search misses its tip. */
export function firstStrand(x:number,ground:Height){
 for(let b=38;b>10;b-=2){
  if(ground(x,b)>sea||ground(x,b-2)<=sea)continue;
  let lo=b-2,hi=b;
  for(let i=0;i<10;i++){
   const z=(lo+hi)/2;
   if(ground(x,z)>sea)lo=z;else hi=z;
  }
  return lo;
 }
 return null;
}

/** Small groups of wave-worn, half-buried granite. Draw the wet base,
 * cooler shaded flank and warm top on one surface, with no extra textures. */
export function dressWaterline(g:Batch,water:Batch,ground:Height){
 const rnd=random(745133),tau=2*Math.PI;
 const {sin,cos,min,max}=Math;
 function slab(x:number,z:number,r:number,outer:boolean){
  const h=r*(.45+.42*rnd()),thin=.52+.31*rnd(),yaw=rnd()*.93-.46;
  const y=max(sea-.094,min(ground(x,z),sea+.21))-h*.066;
  const base=g.positions.length/3,N=outer?9:7,phase=rnd()*tau;
  const top=rnd()<.62?0xc3c5a3:0xb7b69d;
  for(let i=0;i<N;i++){
   const a=tau*i/N+phase,w=.908+.16*rnd(),light=.96-.146*cos(a)+.035*sin(a);
   const l=cos(a)*w,v=sin(a)*w*thin;
   for(const [t,b,c,f] of [[-.84,.68,0x35595d,.9],[-.04,1,0x56787a,.92],[.36,.971,0x8b9c91,1],[.81,.73,0xb6b59c,1],[1,.4,top,1.045]]){
    const dx=l*b-t*.079,dz=v*b+t*.019;
    g.v(x+(dx*cos(yaw)+dz*sin(yaw))*r,y+h*(t-.11*l+.04*v),z+(dz*cos(yaw)-dx*sin(yaw))*r,c,light*f);
   }
   const k=base+5*i,m=base+5*((i+1)%N);
   for(let j=0;j<4;j++)g.quad(k+j,m+j,m+j+1,k+j+1);
   g.indices.push(k+4,m+4,base+5*N);
  }
  g.v(x-.07*r,y+h*1.021,z,top,1.083);
  // The foot tint stays on the receiving water. No offshore line connects groups.
  if(y<sea+.109&&r>.14){
   water.disc(x,sea+.009,z+.12*r,1.43*r,r*(thin+.28),0x113e49,.58);
   if(r>.34){
    for(let j=0;j<=15;j++){
     const a=(.156+j*.044)*Math.PI;
     const u=cos(a)*1.19*r,v=sin(a)*(thin+.17)*r;
     const k=gOpacity(j/15);
     const p=water.v(x+u,sea+.015,z+v,0xc3f2dd,1,k*.88);
     water.v(x+u*1.061,sea+.015,z+v+.08*r,0x8ceddf,1,0);
     if(j)water.quad(p-2,p-1,p+1,p);
    }
   }
  }
 }
 function gOpacity(t:number){return sin(t*Math.PI)**2}
 function rush(x:number,z:number,scale:number){
  const y=ground(x,z);
  if(y<sea+.018||y>sea+1.61)return;
  for(let i=0;i<11;i++){
   const h=(.47+.55*rnd())*scale,wind=.117*rnd()+.21,dx=(rnd()-.5)*scale,dz=(rnd()-.5)*scale*.56;
   const u=x+dx,v=z+dz,l=ground(u,v);
   if(l<sea)continue;
   const k=g.v(u-h*.054,l-.041,v,0x4f884b);
   g.v(u+h*.054,l-.041,v,0x5b9237);
   g.v(u+h*.063+wind*h*.285,l+.56*h,v+dz*.36,0xadd54a);
   g.v(u-h*.03+wind*h*.285,l+.56*h,v+dz*.36,0x86b836);
   g.v(u+wind*h,l+h,v+dz*.62,0xe4e67c);
   g.quad(k,k+1,k+2,k+3);g.indices.push(k+3,k+2,k+4);
   if(i===1||i===6)g.pebble(u+wind*h,l+h,v+dz*.62,.047,.033,.04,i===1?0xffecae:0xf8fbeb,5);
  }
 }
 for(const [centre,size,count] of [
  [-26,1.21,6],[-20.4,.78,7],[-16.8,.64,4],[-14.4,.95,6],[-10.36,.82,6],[-6.77,.51,6],
  [-4.19,.32,4],[-1.65,.28,7],[-.49,.165,3],[2.58,.207,5],[4.05,.357,8],[6.8,.251,4],
  [9.43,.78,7],[13.74,.507,6],[17.79,.752,5],[20.56,.86,7],[25.76,.95,9],[28.82,.396,3]
 ]){
  for(let i=0;i<count;i++){
   const r=size*(i?(.16+.61*rnd()):1);
   const x=centre+(i?(i%2?-1:1)*(.41+rnd()*1.49)*size:0);
   if(x+r>-.069&&x-r<2.08)continue;
   const line=firstStrand(x,ground);if(line===null)continue;
   const z=line+.67*size*(rnd()-.6);
   if(x>-.5&&x<5.6&&z+r>26.6)continue;
   slab(x,z,r,!i||r>.45);
   if(i<4)rush(x+.24*r,line-.42-rnd()*.86,(.24+.24*rnd())*(.81+.40*size));
  }
 }
}
