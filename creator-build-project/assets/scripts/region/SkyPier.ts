/** The lower landing is NOT part of skycity_float_root. The existing
 * dock lives in the mooring-props frame along with its two ropes. Read
 * each of the 28 walkable planks from that mesh and keep the as-built
 * pitch, staggered joints and tread heights. */
import type {Mesh} from 'cc';
import {mesh,roll,loft,vertex,type Geo,type XYZ} from './GardenMesh';

const C=.99341871,S=.11453937,ox=5.192,oz=42.262;
const local=(x:number,z:number)=>[C*(x-ox)-S*(z-oz),S*(x-ox)+C*(z-oz)];
function inHarbour(g:Geo){
 for(let i=0;i<g.positions.length;i+=3){
  const x=g.positions[i],z=g.positions[i+2];
  g.positions[i]=ox+C*x+S*z;g.positions[i+2]=oz-S*x+C*z;
 }
 return g;
}
const grey=0x857060,oak=0x93552f,honey=0xe8a45b,flax=0xffdb88,teal=0x287873;
type Edge=[number,number,number,number];
function face(g:Geo,a:XYZ,b:XYZ,c:XYZ,d:XYZ,tone:number,l=1,h=l){
 const i=vertex(g,...a,tone,l);vertex(g,...b,tone,l);vertex(g,...c,tone,h);vertex(g,...d,tone,h);
 g.indices.push(i,i+1,i+2,i,i+2,i+3);
}
// Bevels on the long edge stay visible at the landing angle without
// outlining every seam in black. All bottom caps are solid.
function board(g:Geo,l:number,r:number,b:number,f:number,y:number,h:number,cl:number,bevel=.009,k=1){
 const rim=(y:number,j:number):XYZ[]=>[[l+j,y,b+j],[r-j,y,b+j],[r-j,y,f-j],[l+j,y,f-j]];
 const a=rim(y-h,0),d=rim(y-bevel,0),t=rim(y,bevel);
 face(g,a[3],a[2],a[1],a[0],cl,.46);
 for(let j=0;j<4;j++){
  const i=(j+1)%4,s=[.74,.68,.81,.89][j];
  face(g,a[j],a[i],d[i],d[j],cl,s*.69,s);
  face(g,d[j],d[i],t[i],t[j],cl,s,1.016*k);
 }
 face(g,t[0],t[1],t[2],t[3],cl,k*.949,k*1.012);
}
export function landingPlanks(surface:Mesh,p:ArrayLike<number>){
 if(!p||p.length!==1190*3||surface.struct.primitives[0]?.indexView?.count!==1524)return null;
 const data:Edge[]=[],tops:number[]=[];
 for(let i=0;i<28;i++){
   const at=i*60,t=p[at+1];
   const [l,f]=local(p[at],p[at+2]),[r,b]=local(p[at+27],p[at+29]);
   // Reject a differently ordered asset even if its count is the same.
   const row=i>>1,edge=row%2?-.3196:.4304;
   if(![l,r,f,b,t].every(Number.isFinite)||Math.abs(l-(i%2?edge+.012:-1.2696))>.003||
      Math.abs(r-(i%2?1.3303:edge-.012))>.003||Math.abs(b+.72834-.25*row)>.002||
      Math.abs(f-b-.22)>.002||Math.abs(t+.02)>.0049)return null;
   data.push([l,r,b,f]);tops.push(t);
 }
 const g=mesh(),rng=roll(25022);
 // A closed skirt seats the two overhanging rails in the hillside.
 board(g,-1.263,1.319,-.727,2.741,-.065,.21,0x955536);
 const front=2.737;
 for(const [l,r] of [[-1.31,-1.229],[1.287,1.37]]){
  board(g,l,r,-.744,front+.033,-.026,.193,0xba713d,.011);
  board(g,l-.004,r+.004,-.748,front+.038,-.112,.033,0xf5ba69,.005);
 }
 for(const z of [-.722,front]){
  board(g,-1.233,1.284,z,z+.046,-.027,.193,oak,.006);
  board(g,-1.224,1.278,z-.006,z+.054,-.124,.025,0xd48d4b,.005);
 }
 for(let i=0;i<data.length;i++){
  const [l,r,b,f]=data[i],y=tops[i];
  const paint=[0xdf9e5c,0xeeb16c,0xe4a45b,0xe6a561,0xf0b573][Math.floor(rng()*5)];
  const trim=i%2?.006:0;
  board(g,l-trim,r+.006-trim,b-.011,f+.011,y,.053,paint,.0047);
  // Elongated flecks, biased towards board ends. Never tile over a joint.
  for(let j=0;j<5;j++){
   const w=(.085+.22*rng())*(r-l),a=l+.016+rng()*(r-l-w-.032);
   const z=b+.022+(.035*j)+rng()*.023,d=.002+rng()*.006;
   const n=y+.00077;
   face(g,[a,n,z],[a+w*.51,n,z-.65*d],[a+w,n,z+.001],[a+w*.26,n,z+d],paint,j%2?.912:1.081,1);
  }
  for(const x of [l+.055,r-.055]){
   const z=(f+b)*.5;
   loft(g,x,y,z,[[.0001,.012,.012,oak],[.0017,.009,.009,grey],[.002,0,0,flax]],7);
  }
 }
 return inHarbour(g);
}

export function bollards(surface:Mesh,p:ArrayLike<number>){
 if(!p||p.length!==896*3||surface.struct.primitives[0]?.indexView?.count!==984)return null;
 const g=mesh();
 for(let k=0;k<2;k++){
  const x=k?-1.119:1.181,z=2.45;
  let a=9,b=-9,c=9,d=-9;
  for(let i=k*448,j=i+448;i<j;i++){
   const [u,v]=local(p[3*i],p[3*i+2]);
   a=Math.min(a,u);b=Math.max(b,u);c=Math.min(c,v);d=Math.max(d,v);
  }
  if(![a,b,c,d].every(Number.isFinite)||Math.abs(a+b-2*x)>.009||Math.abs(c+d-2*z)>.009||
     Math.abs(b-a-.2)>.007||Math.abs(d-c-.2)>.007)return null;
  loft(g,x,0,z,[
    [-.28,0,0,oak],[-.271,.082,.082,oak],[-.033,.082,.082,oak],
    [-.023,.113,.113,0x87482a],[.014,.116,.116,0xba6b32],[.029,.105,.105,0xebaa5b],
    [.036,.091,.091,0xbd7041],[.12,.086,.086,oak],[.177,.083,.083,0xbc6a31],
    [.525,.079,.079,0xd78d48],[.72,.079,.079,0xc38752],[.779,.08,.08,oak],
    [.79,.094,.094,0x184843],[.852,.094,.094,teal],[.862,.094,.094,0xa7d178],
    [.87,.081,.081,0x85573a],[.911,.081,.081,0xd08946],[.919,.074,.074,flax],[.92,0,0,0xf4be68]
  ],12);
  // The original landing rope meets this bundle at local height .60.
  for(let k=0;k<4;k++)loft(g,x,.546+.0275*k,z,[
    [-.016,.079,.079,oak],[-.007,.097,.097,0xd59851],
    [.004,.098,.098,0xffe3a1],[.014,.085,.085,0xe7b673]
  ],14);
 }
 return inHarbour(g);
}
