import {Color,gfx,Material,Mesh,MeshRenderer,Node,utils} from 'cc';
import {centres} from './I4GardenData';
import {uiNightWeight} from '../ui/NightTint';

type Point=[number,number,number];
type Batch={positions:number[];colors:number[];indices:number[]};
const C=.9781476007338057,S=.20791169081775934,TAU=Math.PI*2;
const {sin,cos,hypot,min,max,abs}=Math;
const sat=(v:number)=>max(0,min(1,v));
function smooth(v:number){const t=sat(v);return t*t*(3-2*t);}
function blend(a:number,b:number,t:number){
 const u=1-t;
 return (Math.round((a>>16)*u+(b>>16)*t)<<16)|(Math.round((a>>8&255)*u+(b>>8&255)*t)<<8)|Math.round((a&255)*u+(b&255)*t);
}
function local(x:number,y:number,z:number):Point{
 x-=6.35;z-=3.35;
 return [C*x+S*z,y,C*z-S*x];
}
function batch():Batch{return {positions:[],colors:[],indices:[]};}
function put(g:Batch,x:number,y:number,z:number,color:number,alpha=1){
 const i=g.positions.length/3;
 g.positions.push(6.35+C*x-S*z,y,3.35+S*x+C*z);
 g.colors.push((color>>16)/255,(color>>8&255)/255,(color&255)/255,alpha);return i;
}
function hash(x:number,z:number){
 let t=Math.imul(x,0x28913365)^Math.imul(z,0x9e3779b1);
 t=Math.imul(t^(t>>>16),0x85ebca6b);return ((t^(t>>>13))>>>0)/4294967296;
}
function colourWash(x:number,z:number){
 const i=Math.floor(x),k=Math.floor(z),a=smooth(x-i),b=smooth(z-k);
 return (1-b)*((1-a)*hash(i,k)+a*hash(i+1,k))+b*((1-a)*hash(i,k+1)+a*hash(i+1,k+1));
}

/** The walk and the grass are different texels of the same original
 * island. Read its actual triangles, either the GLB or its xatlas split.
 * Only these local faces grow ground cover. No camera-facing plane. */
function gardenSoil(mesh:Mesh){
 const p=mesh.readAttribute(0,gfx.AttributeName.ATTR_POSITION),ix=mesh.readIndices(0);
 if(!(p instanceof Float32Array)||!ix)throw Error('I4 island soil unavailable');
 const pts:Point[]=[],tris:number[]=[],bins=new Map<number,number[]>();
 for(let i=0;i<p.length;i+=3)pts.push(local(p[i],p[i+1],p[i+2]));
 const tile=(x:number,z:number)=>Math.floor(x*3)+Math.floor(z*3)*64;
 for(let i=0;i<ix.length;i+=3){
  const A=ix[i],B=ix[i+1],D=ix[i+2],a=pts[A],b=pts[B],d=pts[D];
  if(min(a[1],b[1],d[1])<-.16||max(a[1],b[1],d[1])>.65)continue;
  const x0=min(a[0],b[0],d[0]),x1=max(a[0],b[0],d[0]),z0=min(a[2],b[2],d[2]),z1=max(a[2],b[2],d[2]);
  if(x0>1.8||x1< -1.8||z0>2.63||z1< -2.85)continue;
  const k=tris.length;tris.push(A,B,D);
  for(let z=Math.floor(3*z0);z<=Math.floor(3*z1);z++)for(let x=Math.floor(3*x0);x<=Math.floor(3*x1);x++){
   const id=x+z*64;let bin=bins.get(id);if(!bin)bins.set(id,bin=[]);bin.push(k);
  }
 }
 function y(x:number,z:number){
  const bin=bins.get(tile(x,z));
  if(bin)for(const k of bin){
   const a=pts[tris[k]],b=pts[tris[k+1]],d=pts[tris[k+2]],u=x-a[0],v=z-a[2];
   const dx=b[0]-a[0],dz=b[2]-a[2],ex=d[0]-a[0],ez=d[2]-a[2],det=dx*ez-ex*dz;
   if(abs(det)<1e-10)continue;
   const m=(u*ez-v*ex)/det,n=(v*dx-u*dz)/det;
   if(m>=-.00001&&n>=-.00001&&m+n<=1.00001)return a[1]+(b[1]-a[1])*m+(d[1]-a[1])*n;
  }
  throw Error('I4 garden beyond island soil');
 }
 return {pts,tris,y};
}

function gardenArt(mesh:Mesh){
 const soil=gardenSoil(mesh),g=batch(),fringe=batch(),idx=g.indices;
 const roots=centres.map(p=>local(p[0],p[1],p[2]));
 let seed=80712;
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const v=(x:number,y:number,z:number,c:number)=>put(g,x,y,z,c);
 // Garden shade is painted in island space, with a broad gap in the
 // canopy for the pieces. No seed or tile index enters this colour field.
 const shades:number[][]=[];
 function shade(x:number,z:number,w:number,h:number,a:number){
  shades.push([x,z,1/(w*w),1/(h*h),a]);
 }
 function grass(x:number,z:number){
  const a=colourWash(2.4*x+.73*z-13,2*z+7),b=colourWash(6.6*x,7.1*z-35),c=colourWash(x*16+21,z*17);
  const rim=smooth((abs(z)+.16*a-1.02)*2.5),side=smooth((abs(x)+.13*b-.74)*2.65);
  const sun=sat(.31+a*.53+(b-.5)*.29+(c-.5)*.12+x*.067-z*.063);
  let green=blend(0x5b9980,0xb8d887,sun);
  const fleck=smooth((b*.71+c*.29-.56)*3.55);
  green=blend(green,0xe7ed9d,fleck*.22);
  let dim=.32*rim+.20*side;
  for(let i=0;i<shades.length;i++){
   const s=shades[i],dx=x-s[0],dz=z-s[1],d=dx*dx*s[2]+dz*dz*s[3];
   if(d<1)dim+=s[4]*smooth(1-d);
  }
  return blend(green,0x216d61,min(.85,dim));
 }
 // Midpoints stay in the native triangle plane. The border feathers into
 // the travelling camera's wider view, beyond the two final lens crops.
 function lawn(){
  const {pts,tris}=soil,mid=new Map<number,number>(),core:number[]=[],edge:number[]=[],alpha:number[]=[],green:number[]=[];
  const radius=(i:number,j:number)=>{const p=pts[i],q=pts[j];return (p[0]-q[0])**2+(p[2]-q[2])**2;};
  function split(i:number,j:number){
   const key=min(i,j)*65536+max(i,j);
   let k=mid.get(key);
   if(k===undefined){
    const a=pts[i],b=pts[j];k=pts.length;
    pts.push([(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5]);mid.set(key,k);
   }
   return k;
  }
  function opacity(i:number){
   if(alpha[i]!==undefined)return alpha[i];
   const [x,,z]=pts[i],dx=abs(x),dz=abs(z+.09);
   const t=min(1.63-dx,2.58-dz,3.91-dx*.99-dz);
   return alpha[i]=smooth((t+.18*(colourWash(5*x,5*z)-.5))/.35);
  }
  function vertex(i:number,inside:boolean){
   const row=inside?core:edge;
   if(row[i]!==undefined)return row[i];
   const [x,y,z]=pts[i];
   const c=green[i]??(green[i]=grass(x,z));
   return row[i]=put(inside?g:fringe,x,y+.00155,z,c,alpha[i]);
  }
  function face(a:number,b:number,c:number,depth=0){
   const u=radius(a,b),w=radius(b,c),t=radius(c,a);
   if(max(u,w,t)>.074**2&&depth<12){
    if(w>u&&w>=t){const k=a;a=b;b=c;c=k;}
    else if(t>u&&t>w){const k=a;a=c;c=b;b=k;}
    const m=split(a,b);face(a,m,c,depth+1);face(m,b,c,depth+1);return;
   }
   const sum=opacity(a)+opacity(b)+opacity(c);
   if(sum<=0)return;
   const solid=sum===3;
   (solid?g:fringe).indices.push(vertex(a,solid),vertex(b,solid),vertex(c,solid));
  }
  for(let i=0;i<tris.length;i+=3)face(tris[i],tris[i+1],tris[i+2]);
 }

 // Folded, cupped leaves. Each side receives its own band of colour.
 const greens=[0x238366,0x339564,0x638f49,0x2d9b78,0x92b84f,0x7aaf50,0x60ac5f,0x47a58b];
 function blade(x:number,y:number,z:number,a:number,len:number,width:number,h:number,bow:number,tone:number,segments=5){
  const u=cos(a),w=sin(a),curl=(rnd()-.5)*len*.47;
  const sun=.5-.35*u-.15*w,tip=blend(tone,0xe4ec8b,.19+.36*sun);
  const dark=blend(tone,0x0b584d,.69);
  for(let k=0;k<=segments;k++){
   const t=k/segments,arch=sin(Math.PI*t),Y=y+h*t+bow*arch;
   const l=len*t,d=curl*t*t,b=width*(.075+.925*Math.sqrt(arch))*(.86+.22*t);
   const c=blend(dark,tone,min(1,.1+1.75*t)),p=blend(c,tip,t*.85);
   const X=x+u*l-w*d,Z=z+w*l+u*d;
   const i=v(X+w*b,Y-b*.15,Z-u*b,c);
   v(X,Y+b*.24,Z,blend(p,0xffefa4,.12+sun*.08));
   v(X-w*b,Y-b*.17,Z+u*b,p);
   if(k)idx.push(i-3,i,i-2,i-2,i,i+1,i-2,i+1,i-1,i-1,i+1,i+2);
  }
 }
 function rosette(x:number,z:number,size:number,n:number,lift=0){
  const y=soil.y(x,z)+lift,angle=rnd()*TAU;
  shade(x+.058*size,z+.093*size,size*1.26,size*1.15,.81);
  for(let j=0;j<n;j++){
   const a=angle+2.39996*j,l=size*(1-j/n*.52)*(.78+.38*rnd());
   blade(x,y,z,a,l,l*(.19+.19*rnd()),size*(.15+.56*j/n),l*(.18+.17*rnd()),greens[(rnd()*greens.length)|0]);
  }
 }
 function spray(x:number,z:number,a:number,size:number){
  const u=cos(a),w=sin(a),y=soil.y(x,z)+.04;
  const joint=(t:number)=>y+size*(.14*t+.28*sin(Math.PI*t));
  let prev=0;
  for(let j=0;j<=10;j++){
   const t=j/10,X=x+size*u*t,Z=z+size*w*t,Y=joint(t);
   const i=v(X+w*.005,Y,Z-u*.005,0x7db055);
   v(X-w*.005,Y+.003,Z+u*.005,0xc7d965);
   if(j)idx.push(prev,i,prev+1,i,prev+1,i+1);prev=i;
   if(j===0)continue;
   const l=size*(.11+.24*sin(Math.PI*t))*(1-.21*t);
   for(const q of [-1,1])blade(X,Y,Z,a+q*(1.11-.56*t),l,.186*l,.021,l*.23,q<0?0x5bac60:0x90be58,3);
  }
 }
 function blossom(x:number,y:number,z:number,r:number,pink=false){
  const start=rnd()*TAU;
  const c=v(x,y+r*.08,z,0xffce4a);
  const tip=pink?0xffc7ba:0xfffcdf,shadow=pink?0xea8170:0xf6c274;
  for(let k=0;k<5;k++){
   const a=start+k*TAU/5,u=cos(a),w=sin(a);
   const putPetal=(l:number,d:number,h:number,col:number)=>v(x+r*(u*l-w*d),y+r*h,z+r*(w*l+u*d),col);
   const j=putPetal(.19,.05,.02,0xffad2b);
   putPetal(.44,-.23,.07,shadow);putPetal(.61,.35,.13,blend(shadow,tip,.61));
   putPetal(.87,-.23,.16,blend(shadow,tip,.73));putPetal(.96,.23,.33,tip);putPetal(1.07,.01,.26,tip);
   idx.push(c,j,c+1+6*((k+1)%5),j,j+1,j+2,j+1,j+3,j+2,j+2,j+3,j+4,j+3,j+5,j+4);
  }
 }
 function cluster(x:number,z:number,y:number,r:number,n:number,pink:boolean){
  for(let i=0;i<n;i++){
   const t=i*2.4,off=i===0?0:r*(1.23+.45*rnd());
   blossom(x+cos(t)*off,y-.028*i/n,z+sin(t)*off,r*(1-i/n*.45),pink&&i%2===1);
  }
 }
 // The path follows the south bank and ends outside the root garden.
 // Moss creeps between separate, weather-bevelled limestone steps.
 function stone(x:number,z:number,rx:number,rz:number,a:number){
  const n=9,off=TAU*rnd(),warm=rnd(),h=.012+min(.017,rx*.16);
  const c=blend(0xc1b99b,0xf1dab1,warm),u=cos(a),w=sin(a);
  shade(x+.018,z+.019,1.36*rx,1.46*rz,.87);
  const o=v(x,soil.y(x,z)+h,z,blend(c,0xffecbc,.54));
  for(let i=0;i<n;i++){
   const t=off+TAU*i/n,f=.83+.24*rnd(),dx=rx*cos(t)*f,dz=rz*sin(t)*f;
   const X=dx*u-dz*w,Z=dz*u+dx*w,k=soil.y(x+X,z+Z);
   const j=v(x+X,k-.006,z+Z,0x668368);
   v(x+.98*X,k+.57*h,z+.98*Z,blend(0x808a73,c,.44-.27*sin(t)-.1*cos(t)));
   v(x+.79*X,k+h,z+.79*Z,blend(c,0xffeec8,.36-.23*sin(t)-.12*cos(t)));
   const m=o+1+3*((i+1)%n);
   idx.push(j,m,j+1,m,m+1,j+1,j+1,m+1,j+2,m+1,m+2,j+2,o,j+2,m+2);
  }
 }
 function profile(x:number,y:number,z:number,levels:number[][],n=22){
  for(let a=0;a<levels.length;a++){
   const [r,h,color]=levels[a],start=g.positions.length/3;
   for(let j=0;j<n;j++){
    const theta=j*TAU/n,u=cos(theta),w=sin(theta);
    const k=(.76*u+.64*w),lit=blend(color,0xffefad,.24*max(0,-k));
    const i=v(x+r*u,y+h,z+r*w,blend(lit,0x144756,.44*max(0,k)));
    if(a){
     const b=start+(j+1)%n;
     idx.push(i-n,b-n,i,b-n,b,i);
    }
   }
  }
 }
 // Tapered tube with a true cross-section perpendicular to its axis.
 function tube(a:Point,b:Point,ra:number,rb:number,ink:number){
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=hypot(dx,dy,dz),h=hypot(dx,dz);
  const u=h?dz/h:1,w=h?-dx/h:0;
  const start=g.positions.length/3;
  for(let j=0;j<9;j++){
   const t=TAU*j/9,C=cos(t),S=sin(t),x=C*u+S*dy*w/L,y=S*h/L,z=C*w-S*dy*u/L;
   const c=blend(ink,0xffeba4,.45*sat(.72*y-.61*x-.29*z));
   const i=v(a[0]+ra*x,a[1]+ra*y,a[2]+ra*z,c);
   v(b[0]+rb*x,b[1]+rb*y,b[2]+rb*z,c);
   const k=start+2*((j+1)%9);idx.push(i,i+1,k,i+1,k,k+1);
  }
 }
 function wateringCan(x:number,z:number){
  const y=soil.y(x,z)-.004;
  shade(x+.021,z+.022,.217,.191,.93);
  profile(x,y,z,[[.128,0,0x336965],[.143,.015,0x497a72],[.148,.034,0x9fd9ac],
   [.144,.040,0x49968c],[.135,.132,0x7ec8b2],[.133,.139,0xffd283],[.129,.148,0xf29a52],
   [.128,.153,0x36877b],[.115,.177,0xa7dcbb],[.093,.183,0xdff1c3],[.089,.157,0x235f63],[.003,.156,0x245d5b]]);
  let last:Point=[x+.12,y+.073,z-.016];
  for(let k=1;k<=12;k++){
   const t=k*Math.PI/12;
   const p:Point=[x+.12+.096*sin(t),y+.083+.051*sin(t),z+.103-.119*cos(t)];
   tube(last,p,.014,.014,0x37887b);last=p;
  }
  tube(last,[x+.067,y+.105,z+.106],.014,.014,0x3d8e83);
  const rose:Point=[x-.267,y+.198,z-.193];
  tube([x-.059,y+.04,z-.063],rose,.054,.021,0x479b8f);
  const tip:Point=[rose[0]-.023,rose[1]+.027,rose[2]-.015];
  tube(rose,tip,.022,.055,0xbe813d);tube(tip,[tip[0]-.008,tip[1]+.009,tip[2]-.006],.055,.002,0xf7bc5a);
  // The bail crosses the dark, hollow opening.
  last=[x-.113,y+.163,z+.026];
  for(let i=1;i<=12;i++){
   const t=Math.PI*i/12;
   const p:Point=[x-.113*cos(t),y+.164+.117*sin(t),z+.026*cos(t)];
   tube(last,p,.009,.009,i>3&&i<10?0xe2a956:0x428075);last=p;
  }
 }

 // Frangipani bed on the inland bank, above the original cluster of
 // white island flowers. Keep the middle of the canopy darker for HUD.
 for(const [x,z,r,n,lift] of [
  [-.91,-1.94,.66,14,.03],[-.56,-1.61,.50,12,.064],[-.124,-1.85,.59,13,0],
  [.36,-1.92,.51,10,0],[.92,-1.58,.49,13,.02],[-1.094,-1.29,.36,10,.02],
  [-.59,-2.25,.45,8,0],[.10,-2.16,.503,9,0],[.67,-2.11,.44,11,0],
  [.93,-2.23,.27,8,0],[-.81,-1.35,.26,8,.062],[.37,-1.53,.29,8,.018],
 ])rosette(x,z,r,n,lift);
 spray(-.32,-1.82,.47,.70);spray(.77,-1.57,2.59,.58);spray(-.92,-1.52,.35,.46);
 cluster(-.81,-1.284,.453,.081,4,true);
 cluster(-.34,-1.85,.591,.097,3,false);
 cluster(.92,-1.385,.421,.082,4,false);
 const potX=.615,potZ=-1.787,potY=soil.y(potX,potZ);
 shade(potX+.031,potZ+.054,.325,.307,.84);
 profile(potX,potY,potZ,[[.14,-.021,0x94573f],[.184,.141,0xb85b38],[.183,.179,0xe88b53],
  [.205,.184,0xb05a3d],[.211,.229,0xe9814b],[.207,.241,0xffbe7c],[.175,.241,0xfcbf83],
  [.169,.194,0x824634],[.003,.195,0x67442f]]);
 rosette(potX,potZ,.179,10,.204);
 cluster(potX-.062,potZ-.015,potY+.324,.056,4,true);

 for(const [x,z,rx,rz,a] of [
  [-.956,1.122,.171,.115,-.42],[-.738,1.263,.157,.106,-.46],[-.57,1.466,.174,.133,.17],
  [-.378,1.694,.189,.119,-.43],[-.13,1.889,.209,.135,-.23],[.074,2.116,.19,.12,-.38],
 ])stone(x,z,rx,rz,a);
 for(const [x,z,r,n] of [
  [-1.12,1.453,.298,9],[-.68,1.896,.37,12],[-.94,1.786,.46,13],[-.51,2.09,.31,8],
  [.956,1.146,.204,8],[.97,1.896,.39,12],[.544,1.978,.353,11],[.27,2.10,.238,7],
  [.88,1.69,.155,7],[-.529,1.119,.116,4],[-.698,1.07,.09,5],[.086,1.863,.104,5]
 ])rosette(x,z,r,n);
 spray(-.671,1.86,-2.10,.469);spray(.773,1.953,-2.63,.48);
 cluster(-.736,1.72,.262,.067,4,true);cluster(.544,1.873,.342,.079,3,false);
 cluster(.865,1.158,.195,.048,3,false);
 wateringCan(.674,1.41);

 // Tiny ground flora in existing gaps, never a repeated seat or a rim.
 // Keep strong colour and hard shadows outside the 49 silhouettes.
 for(let i=0;i<365;i++){
  const x=rnd()*2.24-1.12,z=rnd()*3.78-1.86,border=abs(z)>1.013;
  if(!border&&roots.some(a=>(x-a[0])**2+(z-a[2])**2<.126**2))continue;
  if(z>1.06&&x<0&&abs(x-(z-2)*.97)<.168)continue;
  const y=soil.y(x,z)+.0032;
  const a=rnd()*TAU,r=border ? .015+.028*rnd() : .008+.013*rnd();
  const tone=border?greens[(rnd()*8)|0]:blend(0x629876,0xbfd882,rnd());
  if(rnd()<.14&&border){blossom(x,y,z,r*.84,rnd()<.31);continue;}
  for(let k=0;k<(border?4:3);k++)blade(x,y,z,a+TAU*k/3,r*(.75+.52*rnd()),r*.33,r*.25,.36*r,tone,2);
 }
 lawn();
 return [g,fringe];
}

/** Two private nodes to preserve the native depth tested shadows. The
 * secondary draw is only the soft outer boundary in the approach shot. */
export class I4Plumeria {
 private assets:{mesh:Mesh;mat:Material}[]=[];
 private dark=-1;
 constructor(private core:Node,private fringe:Node,terrain:Mesh){
  try{
   const parts=gardenArt(terrain);
   for(let i=0;i<2;i++){
    const target=i?fringe:core,geo=parts[i];
    if(!geo.indices.length||geo.positions.length>65535*3)throw Error('Invalid I4 garden batch');
    const mesh=utils.createMesh(geo,undefined,{calculateBounds:true}),mat=new Material();
    this.assets.push({mesh,mat});
    mat.initialize({effectName:'builtin-unlit',technique:i,defines:{USE_VERTEX_COLOR:true},
     states:{rasterizerState:{cullMode:gfx.CullMode.NONE}}});
    const r=target.addComponent(MeshRenderer);r.mesh=mesh;r.setSharedMaterial(mat,0);
    r.shadowCastingMode=MeshRenderer.ShadowCastingMode.OFF;r.receiveShadow=MeshRenderer.ShadowReceivingMode.OFF;
   }
   this.grade(uiNightWeight());
  }catch(error){this.dispose();throw error;}
 }
 grade(w:number){
  if(abs(this.dark-w)<.004)return;
  this.dark=w;
  const color=new Color(Math.round(255-121*w),Math.round(255-94*w),Math.round(255-43*w),255);
  for(const {mat} of this.assets)mat.setProperty('mainColor',color);
 }
 owns(n:Node){return n===this.core||n===this.fringe;}
 dispose(){
  for(const {mesh,mat} of this.assets){mesh.destroy();mat.destroy();}
  this.assets.length=0;
 }
}
