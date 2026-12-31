/** Small summer thickets on the dial walk. All coordinates are in the
 * static palette's local frame. Nothing here touches sky_ambient_loop,
 * the animated crowns, the ground query or the original asset. */
import type {Mesh} from 'cc';
import {mesh,roll,tau,vertex,type Geo} from './GardenMesh';

type Land=(x:number,z:number)=>number;
type Pt=[number,number,number];
const {abs,min,max,sin,cos}=Math;

// Measured independent components, including the tiny blue stone-like
// spheres of the old blossom proxy. Format: first, length, leaf vertices,
// triangles, UV column, x,z, X/Z radii, height, soil, detail, cool tint.
// Unrelated trees, hills, stone and distant vegetation are outside these
// ranges. The importer can reorder Draco vertices, so verify before use.
const beds=[
 [7171,42,42,78,6,-3.494,15.780,1.369,1.463,1.897,-.003,2,0],
 [7051,66,42,118,6,7.299,12.188,.980,.955,1.357,-.068,2,1],
 [7727,78,42,139,5,4.763,19.602,1.009,1.005,1.394,-.004,2,0],
 [6424,54,42,99,5,-11.365,.743,.911,.893,1.179,-.026,1,0],
 [7327,54,42,94,3,-11.43,26.638,1.387,1.419,1.836,-.078,1,1],
 [7673,54,42,95,5,-13.087,26.361,1.365,1.473,1.876,-.075,0,1],
 [6045,113,42,193,3,-16.856,16.803,1.171,1.275,1.704,.068,1,1],
 [6478,102,42,178,5,-17.126,15.286,1.218,1.264,1.695,.034,0,1],
 [7445,63,40,102,5,-19.237,-8.851,1.340,1.430,1.868,.055,0,0],
 [6888,102,42,177,5,10.261,8.773,1.174,1.236,1.504,-.013,1,1],
 [6631,66,42,116,3,14.202,-11.534,1.355,1.333,1.953,.079,0,1],
 [6787,101,42,169,5,-5.753,38.534,1.538,1.578,2.015,.023,0,0],
 [7213,114,42,195,6,13.348,10.852,.861,.879,1.205,.156,0,1],
];

/** Run on the host's PRIVATE byte copy before reset(). Only compress the
 * selected closed leaf clumps into the interior of their replacements.
 * Preserve byte layout, all indices, UVs, normals and source positions. */
export function sinkOrchard(original:Mesh,data:Uint8Array):boolean{
 const s=original.struct,buffer=s.vertexBundles[0]?.view,tri=s.primitives[0]?.indexView;
 if(!buffer||!tri||s.vertexBundles.length!==1||s.primitives.length!==1||
    buffer.count!==22302||buffer.stride!==36||tri.stride!==2||tri.count!==68589||
    data.buffer===original.data.buffer||data.byteLength!==original.data.byteLength||
    data.byteLength<buffer.offset+buffer.count*36||data.byteLength<tri.offset+tri.count*2)return false;
 const d=new DataView(data.buffer,data.byteOffset,data.byteLength);
 const tags=new Uint8Array(7805),faces=new Uint16Array(beds.length+1);
 for(let b=0;b<beds.length;b++){
  const [first,count,leaves,,col,x,z,w,l,H,y]=beds[b];
  let left=Infinity,right=-Infinity,back=Infinity,front=-Infinity,top=-Infinity;
  for(let j=0;j<count;j++){
   const i=buffer.offset+36*(first+j);
   const X=d.getFloat32(i,true),Y=d.getFloat32(i+4,true),Z=d.getFloat32(i+8,true);
   const u=d.getFloat32(i+24,true),v=d.getFloat32(i+28,true);
   if(!(abs(X-x)<w+.25&&abs(Z-z)<l+.25&&Y>y-.35&&Y<y+H+.01))return false;
   if(j<leaves){
    if(!(abs(u-(col+.5)/8)<.0002&&v>.76&&v<.865))return false;
    left=min(left,X);right=max(right,X);back=min(back,Z);front=max(front,Z);top=max(top,Y);
   }else if(!(abs(v-.2975)<.0003&&u>.31&&u<.57))return false;
   tags[first+j]=b+1;
  }
  if(max(abs(left-x+w),abs(right-x-w),abs(back-z+l),abs(front-z-l),abs(top-y-H))>.004)return false;
 }
 // No moving an endpoint of a neighbouring surface, even if the mesh now
 // happens to have the same bounds, vertex count and swatch as this one.
 for(let i=tri.offset,end=i+tri.count*2;i<end;i+=6){
  const a=tags[d.getUint16(i,true)]||0,b=tags[d.getUint16(i+2,true)]||0,c=tags[d.getUint16(i+4,true)]||0;
  if(a!==b||b!==c)return false;
  if(a)faces[a]++;
 }
 for(let j=0;j<beds.length;j++)if(faces[j+1]!==beds[j][3])return false;
 for(const [first,count,,,,x,z,,,H,y] of beds){
  for(let j=0;j<count;j++){
   const i=buffer.offset+36*(first+j);
   d.setFloat32(i,x+(d.getFloat32(i,true)-x)*.125,true);
   d.setFloat32(i+4,y+.17*H+(d.getFloat32(i+4,true)-y)*.14,true);
   d.setFloat32(i+8,z+(d.getFloat32(i+8,true)-z)*.125,true);
  }
 }
 return true;
}

const hue=(a:number,b:number,k:number)=>{
 const t=max(0,min(1,k)),m=(i:number)=>Math.round(((a>>i)&255)*(1-t)+((b>>i)&255)*t);
 return m(16)<<16|m(8)<<8|m(0);
};
// Broad leaves in lazy arcs, a shaded underside on the outer shoulder
// and a folded sunlit ridge. The round lip droops, including at the top.
function leaflet(g:Geo,p:Pt,a:number,r:number,w:number,lift:number,hue:number){
 const u=cos(a),v=sin(a);
 const tip=(t:number,s:number,up:number,k:number)=>
  vertex(g,p[0]+r*t*u-w*s*v,p[1]+lift*t+up*r,p[2]+r*t*v+w*s*u,hue,k);
 const m=tip(-.055,0,-.052,.65);
 tip(.37,-.84,.113,.84);tip(.46,0,.267,1.085);tip(.38,.94,.153,.95);
 tip(.77,-.75,.105,.98);tip(.81,.08,.137,1.105);tip(.7,.85,.086,1.03);
 tip(.989,-.19,-.023,.97);tip(.937,.453,-.008,1);
 g.indices.push(m,m+1,m+2, m,m+2,m+3, m+1,m+4,m+2, m+2,m+4,m+5,
  m+2,m+5,m+3,m+3,m+5,m+6, m+4,m+7,m+5, m+5,m+7,m+8, m+5,m+8,m+6);
}

// A cup of five soft overlapping petals around a honey-yellow eye.
// The back starts on a real vertex, just inside the leaf surface.
function blossom(g:Geo,p:Pt,a:number,r:number,pitch:number,c:number){
 const u=cos(a),v=sin(a),s=sin(pitch),h=cos(pitch);
 const n=(d:number,b:number,y:number,tone:number,k:number)=>{
  const q=r*(b*h+y*s);
  return vertex(g,p[0]+u*q-v*d*r,p[1]+r*(y*h-b*s),p[2]+v*q+u*d*r,tone,k);
 };
 const root=n(0,0,-.13,0x6d914e,1),heart=n(0,0,.79,0xffe689,1);
 for(let i=0;i<5;i++){
  const t=i*tau/5+a,w=.97+.07*sin(t*3),j=n(.305*cos(t),.305*sin(t),.54,0xfbb53c,1);
  n(w*cos(t+.324),w*sin(t+.324),.81,c,1.005-.072*sin(t));
  n(.95*cos(t+.885),.95*sin(t+.885),.73,c,.968-.094*sin(t));
  const next=heart+1+(i+1)%5*3;
  g.indices.push(heart,j,next,j,j+1,j+2,j,j+2,next,root,j,j+1,root,j+1,j+2,root,j+2,next);
 }
}

// One continuous, asymmetric thicket. The different slopes of a single
// profile share vertices. Broad notches move through the profile so the
// face has lit ridges instead of repeating rings or regular spheres.
const tiers=[
 [-.062,.64],[.135,.87],[.351,.976],[.565,.888],[.764,.715],[.91,.418],
];
function thicket(g:Geo,bed:number[],height:Land){
 const [id,,,,,x,z,w,d,H,soil,lod,cool]=bed;
 const sample=height(x,z),y=Number.isFinite(sample)?sample:soil;
 const rand=roll(id*91+729),a0=rand()*tau,phi=rand()*tau;
 const n=lod===2?23:lod===1?16:13,base=g.positions.length/3;
 const shade=cool?0x397562:0x437954,mid=cool?0x509960:0x669e51;
 const light=cool?0x91bd61:0x9ac260,sun=cool?0xc2d877:0xd2dc79;
 const air=(v:number)=>v<.33?hue(shade,mid,v*3):v<.7?
  hue(mid,light,(v-.33)/.37):hue(light,sun,(v-.7)/.36);
 const bend=.136*cos(phi),lean=.148*sin(phi);
 for(let row=0;row<tiers.length;row++){
  const [b,r]=tiers[row];
  for(let j=0;j<n;j++){
   const a=a0+j*tau/n+.087*sin(row*1.24+j*1.95),u=cos(a),v=sin(a);
   const roll=.48*sin(3*a+phi+b*2.6)+.33*cos(5*a-phi-b*2.8)+.19*sin(8*a+b*1.45);
   const scallop=sin(2*a-a0-.94*b);
   const q=r*(1+.123*roll+.049*scallop+.039*cos(7*a-phi+.64*row));
   // On the turn at S3 the camera looks across the west shoulder. Keep
   // that shoulder short, even in the intermediate pulled-back shot.
   const knee=id===7051?max(0,-u):0;
   const X=x+w*(q*u+b*b*bend+.08*knee),Z=z+d*(q*v+b*b*lean);
   const h=(b+(row?.082*roll+.034*scallop+.018*sin(2.3*j+phi):0))*(1-.21*knee);
   const Y=row?y+h*H:min(y,Number.isFinite(height(X,Z))?height(X,Z):y)-.075;
   const k=.012+.794*h+.117*roll-.082*u+.051*v+.083*scallop+.035*sin(phi+11*j);
   const i=vertex(g,X,Y,Z,air(k),.907+.076*h+.051*roll);
   if(row){
    const next=base+n*row+(j+1)%n;
    g.indices.push(i-n,i,next-n,next-n,i,next);
   }
  }
 }
 const tip=vertex(g,x+w*bend,y+.982*H,z+d*lean,air(.955));
 for(let j=0;j<n;j++)g.indices.push(tip,tip-n+j,tip-n+(j+1)%n);

 // A few connected fans sit on the same skin. Short runners near the
 // ground catch the shadow. Small lemon and ivory blossoms favour the
 // lit side with just a trace of the original blue on cooler shrubs.
 const fans=lod===2?28:lod===1?14:7;
 let bloomCount=0;
 const point=(i:number):Pt=>[g.positions[3*i],g.positions[3*i+1],g.positions[3*i+2]];
 const scale=min(1.25,(d+w)*.48);
 for(let j=0;j<fans;j++){
  const row=[3,2,4,1,5][j%5],col=(j*7+Math.floor(j/n)*3)%n;
  const i=base+n*row+col,p=point(i),a=Math.atan2((p[2]-z)/d,(p[0]-x)/w);
  const level=(p[1]-y)/H;
  if(id===7051&&p[0]<6.76&&level>.43)continue;
  const wave=sin(phi+j*1.33),size=scale*(.165+.112*rand());
  const leafCount=(lod===2&&j%3===0)?3:2;
  const first=a+.55*wave-.53;
  for(let k=0;k<leafCount;k++){
   const dl=size*(1.05-k*.135),tilt=(.29-.36*rand()-.152*k)*dl;
   const t=.11+level*.69-.102*cos(a)+.071*sin(a)+.15*wave+.076*k;
   leaflet(g,p,first+k*.93,dl,dl*(.38+.13*rand()),tilt,air(t));
  }
  if(row<3||bloomCount>=(lod===2?7:lod===1?4:2))continue;
  if(j>2&&rand()<.28)continue;
  const tone=cool&&bloomCount%3===1?0xd0e7fb:bloomCount%3===2?0xffe58d:0xfffae1;
  const radius=scale*(.061+.02*rand());
  blossom(g,p,a,radius,1.52-.98*level,tone);
  if(lod>0&&j%2===0){
   // Sibling cup grows on the adjoining face, never isolated in air.
   const q=point(base+n*row+(col+1)%n);
   const b=.32+.22*rand();
   blossom(g,[p[0]+b*(q[0]-p[0]),p[1]+b*(q[1]-p[1]),p[2]+b*(q[2]-p[2])],
    a+.54,radius*.74,1.44-level*.87,0xfff7d5);
  }
  bloomCount++;
 }
}

export function orchard(height:Land):Geo{
 const g=mesh();
 for(const bed of beds)thicket(g,bed,height);
 return g;
}

