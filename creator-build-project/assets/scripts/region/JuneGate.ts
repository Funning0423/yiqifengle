/** The eastern lookout at B5. Positions in the city's floating frame,
 * except the distant garden which belongs to the moving third islet. */
import type {Mesh} from 'cc';
import {loft,mesh,roll,tau,vertex,type Geo,type XYZ} from './GardenMesh';

const {abs,cos,sin,min,max,PI}=Math;
type Ground=(x:number,z:number)=>number;
const base='0694320f-9061-478a-8d1f-cdfb7537ab22@';
function order(p:Uint8Array,first:number,last:number){
 // Creator's Draco import reorders vertices. Match ordered position bytes
 // (no UVs, normals or padding) in the native buffer, not the glTF IDs.
 let key=1;
 for(let i=first*36,end=last*36;i<=end;i+=36)
  for(let j=i;j<i+12;j++)key=(Math.imul(31,key)+p[j])>>>0;
 return key;
}
export function juneRuins(m:Mesh){
 const b=m.struct.vertexBundles,p=m.struct.primitives;
 const a=b[0]?.view,d=b[1]?.view,i=p[0]?.indexView,j=p[1]?.indexView;
 // The second VB starts after the FIRST primitive's indices. Never
 // address this as a contiguous array of 11,834 vertices.
 return m.uuid===base+'6a532'&&m.data.byteLength===466722&&b.length===2&&p.length===2&&
  a?.offset===0&&a.count===11586&&a.stride===36&&a.length===417096&&
  i?.offset===417096&&i.count===19815&&i.stride===2&&i.length===39630&&
  d?.offset===456726&&d.count===248&&d.stride===36&&d.length===8928&&
  j?.offset===465654&&j.count===534&&j.stride===2&&j.length===1068&&
  order(m.data,0,11585)===3159176301;
}

/** Called only after juneRuins and insetCity succeed. The original flat
 * cloth has 21 private vertices in primitive 0. Fold these into the pole
 * to leave room for a billowing hem. Both animated pennants stay intact. */
export function tuckFlag(original:DataView,out:DataView){
 if(original.buffer===out.buffer||out.byteLength!==466722)return false;
 for(let i=2850;i<=2870;i++){
  const k=i*36,x=original.getFloat32(k,true),z=original.getFloat32(k+8,true),y=original.getFloat32(k+4,true);
  if(!(x>=20.6&&x<=23.81&&z>=25.65&&z<=27.01&&y>4.69&&y<8.91))return false;
 }
 for(let i=2850;i<=2870;i++){
  const k=i*36;
  out.setFloat32(k,24+.034*(original.getFloat32(k,true)-24),true);
  out.setFloat32(k+8,27+.034*(original.getFloat32(k+8,true)-27),true);
 }
 return true;
}

const wood=[
 [-.15,13,38,.401],[.12,13,38,.346],[.64,13.09,38.01,.249],
 [1.21,13.193,38.026,.218],[1.76,13.27,38.026,.201],[2.4,13.30,38,.173],
 [2.83,13.28,37.968,.155],[3.2,13.23,37.915,.149],[3.58,13.16,37.851,.147],[4,13.1,37.8,.132]
];
const crowns=[
 [8089,8220,12.17,4.63,38.94],[8221,8260,13.52,5.29,38.12],[8261,8302,12.58,5.99,37.02]
];
export function tuckJuneTree(m:Mesh,data:Uint8Array){
 const b=m.struct.vertexBundles,t=m.struct.primitives[0]?.indexView;
 if(m.uuid!==base+'9de8f'||b.length!==1||b[0].view.count!==22302||b[0].view.offset!==0||
   b[0].view.stride!==36||t?.offset!==802872||t.stride!==2||t.count!==68589||
   data.buffer===m.data.buffer||data.byteLength!==940050||data.byteLength!==m.data.byteLength||
   order(m.data,8036,8302)!==3458127622)return false;
 const view=new DataView(data.buffer,data.byteOffset,data.byteLength);
 const put=(i:number,n:number,t:number)=>{
  const k=36*i+n*4;
  view.setFloat32(k,t+(view.getFloat32(k,true)-t)*.46,true);
 };
 // The original bent trunk and three crowns are four isolated components.
 // Recess the trunk around its own centre line. Preserve the fork heights.
 for(let i=8036;i<8089;i++){
  const a=wood[Math.floor((i-8036)/6)+1];
  put(i,0,a[1]);put(i,2,a[2]);
 }
 for(const [first,last,x,y,z] of crowns)for(let i=first;i<=last;i++){
  put(i,0,x);put(i,1,y);put(i,2,z);
 }
 return true;
}

function link(g:Geo,a:XYZ,b:XYZ,r:number,s:number,c:number,d:number,n=7){
 const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz),w=Math.hypot(dx,dz);
 const u=w?dz/w:1,v=w?-dx/w:0;
 const px=dy*v/l,py=w/l,pz=-dy*u/l;
 for(let i=0;i<n;i++){
  const t=i*tau/n,cs=cos(t),sn=sin(t),x=u*cs+px*sn,y=py*sn,z=v*cs+pz*sn;
  const light=.926+.118*z-.1*x+.12*y;
  const k=vertex(g,a[0]+r*x,a[1]+r*y,a[2]+r*z,c,light);
  vertex(g,b[0]+s*x,b[1]+s*y,b[2]+s*z,d,light);
  const j=i===n-1?k+2-2*n:k+2;
  g.indices.push(k,j,j+1,k,j+1,k+1);
 }
}
function leaf(g:Geo,x:number,y:number,z:number,w:number,h:number,d:number,phase:number,light=1,cool=false){
 // Split the mass into lobes with a cool reflected base and lemon-green
 // sun on the upper edge. No cross cards, texture alpha or black undersides.
 const hues=cool?[0x406e59,0x346d59,0x47865b,0x82ad62,0xbad06c]:
  [0x447a65,0x428061,0x659d54,0xa2c45a,0xd1dd73];
 const n=8,o=vertex(g,x,y-h*.81,z,hues[0],light);
 for(let j=0;j<3;j++)for(let i=0;i<n;i++){
  const a=i*tau/n+phase,b=.984+.076*cos(3*a+phase)+.051*sin(5*a),f=[.74,1,.69][j]*b;
  const u=cos(a),v=sin(a);
  const k=vertex(g,x+w*(u*f-.057*j),y+h*([-.53,.074,.654][j]+.102*cos(a*3+j+phase)),
    z+d*(v*f+.04*j),hues[1+j],light*(.96-.11*u+.064*v));
  const m=i===n-1?k+1-n:k+1;
  if(j===0)g.indices.push(o,m,k);
  else g.indices.push(k-n,k,m,m,m-n,k-n);
 }
 const t=vertex(g,x-.16*w,y+h*.91,z+.089*d,hues[4],light);
 for(let i=0;i<n;i++)g.indices.push(t,t-n+i,t-n+(i+1)%n);
}
function pool(g:Geo,height:Ground,x:number,z:number,w:number,d:number,opacity:number){
 const h=height(x,z);if(!Number.isFinite(h))return;
 const o=vertex(g,x,h+.008,z,0x315c51,1,opacity);
 for(let j=0;j<2;j++)for(let i=0;i<12;i++){
  const t=i*tau/12,r=j?1:.54,a=x+cos(t)*w*r,b=z+sin(t)*d*r,y=height(a,b);
  const k=vertex(g,a,(Number.isFinite(y)?y:h-.16)+.006,b,0x38615a,1,j?0:opacity*.49),m=i===11?k-11:k+1;
  if(!j)g.indices.push(o,k,m);else g.indices.push(k-12,k,m,m,m-12,k-12);
 }
}

export function juneTree(g:Geo,shade:Geo,soil:Ground){
 pool(shade,soil,13.59,37.32,2.72,1.84,.19);
 pool(shade,soil,13.18,37.92,1.11,.76,.48);
 // The older three forks in SkyRootTerrace keep their exact position.
 // A taper and the growth rings follow the old bow in the wood.
 const bark=[0x645d46,0x756247,0x9d754a,0xa97953,0xb5875b,0x9d754b,0x987858,0x8a674a,0x896748,0x826449];
 loft(g,0,0,0,wood.map(([y,x,z,r],i)=>[y,r,.916*r,bark[i],1,x,z]),11,.37);
 const fork=(a:XYZ,b:XYZ,r:number,s:number)=>link(g,a,b,r,s,0x966641,0xb88a59);
 fork([13.29,2.49,38],[13.56,3.36,37.84],.12,.104);
 fork([13.56,3.36,37.84],[14.12,4.19,37.73],.109,.074);
 fork([14.12,4.19,37.73],[14.16,4.94,37.73],.08,.044);
 fork([13.22,3.12,37.91],[12.8,3.84,38.46],.131,.092);
 fork([12.8,3.84,38.46],[11.88,4.17,38.95],.092,.066);
 fork([13.11,3.77,37.88],[12.94,4.81,37.29],.126,.106);
 const random=roll(1960);
 // A flattened, asymmetrical parasol with daylight between the tiers.
 for(const [j,x,y,z,w,h,d] of [[0,12.09,4.67,38.93,1.26,.93,1.16],
    [1,13.69,5.13,38.06,1.4,1.04,1.31],[2,12.48,6.09,36.94,1.58,1.23,1.47]]){
  leaf(g,x,y,z,w,h,d,j,.958,true);
  const n=j===2?11:9;
  for(let i=0;i<n;i++){
   const a=tau*(i/n+.07*j),r=.43+random()*.26;
   leaf(g,x+.74*w*cos(a),y+.22*h+.3*sin(3*a+j)+.26*random(),z+.8*d*sin(a),
    r*w,r*h*1.07,r*d,i+.31*j,.869+.19*random(),i%4===0||cos(a)>.66);
   if(i%2===1)leaf(g,x+1.07*w*cos(a),y+.16*h+.31*sin(3*a+j),z+1.04*d*sin(a),r*.58,r*.41,r*.63,a,.96);
  }
  leaf(g,x-.24*w,y+.71*h,z+.22*d,.86*w,.54*h,.67*d,.083*j,1.014);
 }
 for(let j=0;j<7;j++){
  const a=2.71*j,b=13+.43*cos(a),z=38+.44*sin(a);
  fork([13,.29,38],[b,.039,z],.111,.064);
  leaf(g,13+.66*cos(a),.154+.063*cos(4*a),38+.63*sin(a),.32,.239,.36,a,.96,j%2===0);
 }
}

type Plane=(u:number,y:number,s?:number)=>XYZ;
type Point=(u:number,y:number,z:number)=>XYZ;
const sandstone=0xc2ae84,cream=0xf8eace,gold=0xf6c668,blue=0x4b7c82;
function face(g:Geo,a:XYZ,b:XYZ,c:XYZ,d:XYZ,low:number,high=low,k=1){
 const o=vertex(g,...a,low,k);vertex(g,...b,low,.975*k);
 vertex(g,...c,high,.978*k);vertex(g,...d,high,k);
 g.indices.push(o,o+1,o+2,o,o+2,o+3);
}
function panel(g:Geo,p:Plane,l:number,r:number,y:number,h:number,s:number,t:number,a:number,b=a,k=1){
 face(g,p(l,y,s),p(r,y,s),p(r,h,t),p(l,h,t),a,b,k);
}
function box(g:Geo,p:Point,a:number,b:number,d:number,y:number,h:number,c:number,f:number){
 for(const s of [-1,1]){
  face(g,p(a,y,d*s),p(b,y,d*s),p(b,h,d*s),p(a,h,d*s),c,f,s<0?1:.84);
  const x=s<0?a:b;
  face(g,p(x,y,-d),p(x,y,d),p(x,h,d),p(x,h,-d),c,f,s<0?1:.81);
 }
 face(g,p(a,h,-d),p(a,h,d),p(b,h,d),p(b,h,-d),f,f,1.04);
 face(g,p(a,y,-d),p(a,y,d),p(b,y,d),p(b,y,-d),c,c,.79);
}
function windowBay(g:Geo,p:Plane,m:number,y:number,r:number,h:number,lit:boolean){
 const u=m-r,v=m+r,d=h-y,trim=r*.247;
 panel(g,p,u,v,y,h,.024,.024,lit?0xf1bb63:0x76b4ab,lit?0xc97842:0x44777e);
 const pt=(a:number,b:number,s:number)=>p(m+b*cos(a),h+b*sin(a),s);
 for(let i=0;i<11;i++){
  const a=i*PI/11,b=(i+1)*PI/11,k=r+trim*(i===5?1.61:1);
  const o=vertex(g,...pt(0,0,.024),lit?0xc97842:0x44777e);
  vertex(g,...pt(a,r,.024),lit?0x885a42:0x395866);
  vertex(g,...pt(b,r,.024),lit?0x885a42:0x395866);
  g.indices.push(o,o+1,o+2);
  face(g,pt(a,r,.022),pt(b,r,.022),pt(b,r,.121),pt(a,r,.121),0x54716a,0xb7b38f);
  face(g,pt(a,r,.121),pt(b,r,.121),pt(b,k,.121),pt(a,k,.121),i===5?gold:sandstone,i===5?0xffd77c:cream);
 }
 for(const sign of [-1,1]){
  const x=m+sign*r;
  panel(g,p,x,x+sign*trim,y,h,.121,.121,0xc2ac8c,cream);
  panel(g,p,x-trim*1.24,x+trim*1.24,h-.053,h+.029,.13,.136,0xa87c58,cream);
  face(g,p(x,y,.022),p(x,h,.022),p(x,h,.121),p(x,y,.121),0xbd9966,0x816d59);
 }
 panel(g,p,m-.032,m+.032,y,h+r*.984,.034,.034,0x957754,0xe6d5ad);
 panel(g,p,u,v,h-.056,h+.012,.035,.035,0xb59d75,0xeeddb7);
 panel(g,p,u,v,y+.28*d,y+.28*d+.045,.035,.035,0x995c42,0xc7a071);
 panel(g,p,u-.17,v+.17,y-.132,y-.045,.024,.186,0x6e8279,0xc9b68f);
 panel(g,p,u-.17,v+.17,y-.046,y+.041,.186,.19,0xcdaf79,cream);
 face(g,p(u-.17,y+.041,.19),p(v+.17,y+.041,.19),p(v+.17,y+.041,.001),p(u-.17,y+.041,.001),cream);
}
function sprig(g:Geo,p:Plane,u:number,y:number,k:number,tone:number){
 let a=p(u,y,.033);
 for(let j=0;j<k;j++){
  const x=u+.074*sin(j*.79+tone),h=y-j*.144-.08;
  const next=p(x,h,.185+.069*cos(tone+.56*j));
  link(g,a,next,.024,.017,0x59764a,0x70a557,4);a=next;
  const c=p(x+(j%2?.057:-.057),h,.216);
  leaf(g,...c,.12,.14,.102,j+.5,.917+.09*cos(j),j%2===0);
 }
}
// The existing four piers are aligned on a line 15 degrees east of
// north. Leave the open hall and the sight line between its piers open.
function arcade(g:Geo,s:Geo,soil:Ground){
 const p:Point=(u,y,z)=>[13.32+.259*u+.966*z,y,29.34-.966*u+.259*z];
 const end:Plane=(u,y,d=0)=>p(-.736-d,y,u);
 for(const [i,u,h,w] of [[0,0,7.43,.73],[1,2.96,7.43,.76],[2,5.95,7.43,.774],[3,8.94,3.315,.73]]){
  const center=p(u,0,0);
  pool(s,soil,center[0]+.19,center[2]-.16,1.6,1.42,.43);
  const drum=(d:number,y0:number,y1:number,c:number,f:number)=>box(g,p,u-d,u+d,d,y0,y1,c,f);
  drum(w,-.28,h,0xcfc2a5,cream);
  drum(w+.128,-.247,.242,0x80978a,0xc1ba95);
  drum(w+.102,.224,.442,0xb6ac8a,cream);
  drum(w+.049,.439,.512,0xad8558,0xd6af72);
  drum(w+.027,h-.921,h-.814,0xb99a72,cream);
  drum(w+.076,h-.379,h-.19,0x9d7959,0xf9cc7c);
  drum(w+.114,h-.192,h-.031,0xcfb784,cream);
  drum(w+.118,h-.032,h+.067,0x437a77,0x65ada3);
  for(const side of [-1,1]){
   const a:Plane=(x,y,t=0)=>p(u+x,y,side*(w+t));
   windowBay(g,a,0,1.039,.353,1.993,i%2===0);
   if(i!==3&&side===-1)windowBay(g,a,0,3.93,.311,4.91,i===1);
  }
  if(i===3){
   for(let j=0;j<6;j++){
    const t=tau*j/6;
    leaf(g,...p(u+.394*cos(t),h+.19,.48*sin(t)),.44,.336,.393,t,.97);
   }
  }
 }
 windowBay(g,end,0,.992,.386,2.127,true);
 windowBay(g,end,0,3.78,.375,4.932,false);
 panel(g,end,-.68,.68,3.016,3.124,.049,.111,0xc59661,0xf7edce);
 sprig(g,end,.529,6.966,7,.9);
 sprig(g,end,-.631,6.962,4,4.1);
 for(let i=0;i<2;i++){
  const x=1.483+2.974*i;
  box(g,p,x-1.49,x+1.49,.76,5.764,7.433,0xdfceaa,0xffefd5);
  // A shallow, full-depth voussoir under each lintel.
  for(let j=0;j<12;j++){
   const a=j*PI/12,b=(j+1)*PI/12;
   const arc=(t:number,r:number,d:number)=>p(x+r*cos(t),5.043+r*sin(t),d);
   for(const side of [-1,1]){
    const z=.795*side;
    face(g,arc(a,.772,z),arc(b,.772,z),arc(b,.977,z),arc(a,.977,z),0xc4ac82,cream,side<0?1:.88);
    face(g,arc(a,.95,.745*side),arc(b,.95,.745*side),p(x+.95*cos(b),6.093,.745*side),p(x+.95*cos(a),6.093,.745*side),0xceb88e,0xf1dfbd);
   }
   face(g,arc(a,.772,-.795),arc(b,.772,-.795),arc(b,.772,.795),arc(a,.772,.795),0x9a9d8d,0xb8a57b);
  }
 }
 for(const side of [-1,1])for(let j=0;j<5;j++){
  const a=j*.2,b=a+.207;
  face(g,p(-1.046,7.387+.87*a,1.12*(1-a)*side),p(7,7.387+.87*a,1.12*(1-a)*side),
         p(7,7.419+.87*b,1.12*(1-b)*side),p(-1.046,7.419+.87*b,1.12*(1-b)*side),0x286b72,0x66b8aa,side<0?1:.88);
 }
 box(g,p,-1.053,7.017,1.116,7.28,7.398,0x75493a,0xc47845);
 box(g,p,-1.069,7.016,.11,8.184,8.34,0x2c746e,0xb1d6a5);
 for(const x of [-.94,6.96]){
  const i=vertex(g,...p(x,8.257,0),0xffdda0);
  vertex(g,...p(x,7.376,-1.113),0xffedd0);vertex(g,...p(x,7.376,1.113),0xd7be94);
  g.indices.push(i,i+1,i+2);
 }
 // The low broken stump is a separate object in front of the gallery.
 // Dress it independently of the stair lane and the repaired buttresses.
 loft(g,5.6,0,-5,[[-.14,.672,.672,0x709382],[.29,.65,.65,0xc5b381],
  [.49,.65,.65,cream],[.6,.512,.512,0xb09f81],[1.99,.499,.499,0xe5d8b5],
  [2.041,.567,.567,0x86a295],[2.187,.591,.591,cream],[2.264,.5,.5,0x79a194],
  [2.302,0,0,0x7a8c6c]],14);
 for(let i=0;i<7;i++){
  const t=i*tau/7;
  leaf(g,5.6+.425*cos(t),2.289+.108*cos(i),-5+.422*sin(t),.231,.223,.213,i,.92,i%3===1);
 }
 pool(s,soil,5.6,-5,.97,.77,.41);
}
function gable(g:Geo){
 const front:Plane=(u,y,t=0)=>[17.5+u,y,12.387+t];
 panel(g,front,-2.57,2.57,-.093,3.56,0,0,0xd8c6a5,cream);
 panel(g,front,-2.63,2.63,.098,.503,.062,.057,0x719284,0xa3bba3);
 windowBay(g,front,-1.461,1.107,.468,2.189,false);
 windowBay(g,front,1.461,1.107,.468,2.189,true);
 windowBay(g,front,0,.5,.424,2.251,true);
 const n=vertex(g,...front(0,5.795),0xf7dd9d);
 vertex(g,...front(-2.48,3.484),cream);vertex(g,...front(2.48,3.484),cream);
 g.indices.push(n,n+1,n+2);
 for(const side of [-1,1]){
  for(let j=0;j<8;j++){
   const a=j/8,b=(j+1.0625)/8;
   const tile=(t:number,z:number,h:number):XYZ=>[17.5+side*(1-t)*3.131,3.503+2.584*t+h,z];
   face(g,tile(a,5.181,.021),tile(a,12.843,.021),tile(b,12.843,0),tile(b,5.181,0),0x35717c,0x559f9c);
  }
  const e=front(side*3.144,3.409,.428);
  link(g,e,front(0,6.046,.428),.103,.089,0x995640,0xef9d5a);
 }
 panel(g,front,-2.611,2.611,3.349,3.542,.13,.191,0x996247,0xedbc71);
}

function waymark(g:Geo){
 // Perch the old flag base on a spur of the island. The native lawn
 // stops near x=23 at z=27; the pole's centre is another metre out.
 loft(g,23.56,0,27,[[-2.37,.32,.47,0x627875,1,-1.48,-.21],[-1.43,1.448,1.11,0x8b9a84,1,-.85],
  [-.43,1.98,1.41,0xd4bb88,1,-.46],[.032,2.15,1.544,0x77ae62,1,-.27],
  [.125,1.985,1.475,0xabc663,1,-.218],[.139,0,0,0xd8d777]],11,.06);
 loft(g,24,0,27,[[.082,1.343,1.343,0x677e72],[.246,1.286,1.286,0xbebc96],[.376,1.249,1.249,cream],
  [.639,1.273,1.273,0xded5ad],[.748,1.248,1.248,0x93a58b],[.883,.888,.888,0xeee4bb],
  [1.106,.81,.81,0xb59257],[1.194,.79,.79,gold],[1.306,.723,.723,0x729687],
  [1.414,.684,.684,cream],[4.822,.559,.559,0xe7d8af],[7.958,.446,.446,0xf9edc4],
  [8.02,.527,.527,0xb6824d],[8.178,.536,.536,gold],[8.296,.492,.492,blue],
  [8.554,.444,.444,0x74aba1],[8.98,.479,.479,0x638890],[9.082,.571,.571,gold],
  [9.237,.505,.505,0xc78743],[9.28,.416,.416,cream],[9.709,.418,.418,cream],
  [9.78,.517,.517,0xbd7647],[9.885,.464,.464,gold],[10.117,.255,.255,0xe69949],
  [10.449,.064,.064,0xffdb79],[10.465,0,0,0xffecaa]],13);
 for(let i=0;i<7;i++){
  const a=1.474+.543*i;
  leaf(g,23.6+1.404*cos(a),.203+.098*sin(3*a),27+1.069*sin(a),.58,.448,.471,a,.953);
 }
 link(g,[20.23,8.772,25.497],[25.992,8.772,27.815],.159,.191,0xd89954,0x895131,9);
 for(const [x,z] of [[20.217,25.489],[26,27.815]])loft(g,x,8.773,z,[
  [-.254,0,0,0x915039],[-.085,.217,.217,0xc28842],[.106,.225,.225,gold],[.243,0,0,0xffecaf]],9);
 // Aligned to the static east flag. The two separate wind-swaying pennant
 // bones on the tree are unaffected. A curled lip catches the high light.
 const point=(u:number,v:number,h=0):XYZ=>{
  const a=sin(5*u+2.1*v-.54),w=.177*a+.081*sin(11*u-1.6*v);
  return [23.526-3.15*u-.131*v-.38*w-.38*h,8.679-v*(3.709+.299*sin(2.63*u)+.21*u)+.132*sin(3.57*u)*v,
    26.826-1.265*u+w+.115*v+.93*h];
 };
 const levels=[0,.044,.086,.54,.823,.886,.911,.974,1];
 const cloth=[0x396e73,0xffdc93,0x4baba0,0x3c9998,0x46a8a1,cream,0xd76f47,0xffce6a];
 for(let j=0;j<cloth.length;j++)for(let i=0;i<15;i++){
  const a=i/15,b=(i+1)/15,l=levels[j],r=levels[j+1],k=.936+.087*cos(8*a+j*.32);
  const c=i===14||i===0?0xffdc92:cloth[j];
  face(g,point(a,l),point(b,l),point(b,r),point(a,r),c,c,k);
 }
 // The wind rose's two lifted wings and a small round sun are sewn
 // onto the rippled cloth. Follow the folds instead of using a billboard.
 for(const s of [-1,1])for(let i=0;i<6;i++){
  const a=i/6,b=(i+1)/6;
  const wing=(t:number,bottom=0)=>point(.5+s*(.009+.322*t),.596-.245*t+.052*sin(PI*t)+bottom*(.095-.091*t),.051);
  face(g,wing(a),wing(b),wing(b,1),wing(a,1),cream,0xffcf79);
 }
 const o=vertex(g,...point(.50,.374,.083),0xfff3aa);
 for(let i=0;i<12;i++){
  const t=tau*i/12;
  vertex(g,...point(.5+.097*cos(t),.374+.084*sin(t),.069),0xffcc68);
  g.indices.push(o,o+i+1,o+1+(i+1)%12);
 }
 for(let i=0;i<5;i++){
  const p=point(.08+.211*i,0);
  link(g,p,[p[0],8.818,p[2]],.047,.048,0x9f6742,0xffda69,6);
 }
}

export function juneGate(g:Geo,shade:Geo,height:Ground,flag:boolean){
 arcade(g,shade,height);
 gable(g);
 if(flag)waymark(g);
}

export function juneIslet(source:Mesh){
 const b=source.struct.vertexBundles[0]?.view,t=source.struct.primitives[0]?.indexView;
 if(source.uuid!==base+'de555'||b?.offset!==0||b?.count!==347||b?.stride!==36||
    t?.offset!==12492||t.count!==810||t.stride!==2||source.data?.byteLength!==14112||
    order(source.data,233,346)!==1722572293)return null;
 const g=mesh(),x=3.33,z=42.66;
 // The third islet alone is visible behind her hat during B5. This is
 // the local frame of floatingrocks.003, including its 1.60 m heave.
 // Leave the other two rocks in this shared object unchanged.
 const profile=[
  [-2.93,0,0x738d92],[-2.752,1.55,0x82989b],[-1.931,2.105,0x809193],
  [-1.65,2.472,0x9caba2],[-.754,2.969,0x8ea399],[-.298,3.151,0xbbbeaa],
  [.221,3.293,0x98ada2],[1.081,3.49,0xb9bba0],[1.246,3.66,0xdac9a8],
  [2.217,3.91,0xd1c197],[2.49,3.93,0x7fa581],[2.721,3.71,0x9abd75],
  [2.955,2.799,0xbace82],[2.99,0,0xacc478]
 ];
 const n=15;
 for(let j=0;j<profile.length;j++)for(let i=0;i<n;i++){
  const a=tau*i/n,cs=cos(a),sn=sin(a),[y,w,c]=profile[j];
  const r=w*(1+.047*sin(a*4+.293*j)+.048*cos(a*3));
  const k=vertex(g,x+r*cs,y+(w?.105*sin(3*a+.28*j)+.093*cos(2*a):0),z+r*sn,c,.931+.077*sn-.094*cs);
  if(j){
   const m=i===n-1?k+1-n:k+1;
   if(profile[j-1][1])g.indices.push(k-n,k,m-n);
   if(w)g.indices.push(m-n,k,m);
  }
 }
 // Two little trees leaning east, a low rim of bushes, and a small
 // detached wisp drifting at the same speed as the rock's lower lip.
 for(const [u,v,h] of [[1.34,1.69,2.081],[.276,1.8,1.218]]){
  const a=x+u,b=z+v;
  loft(g,a,2.731,b,[[0,.151,.133,0x6b7b6b],[h*.57,.091,.088,0xab9373,1,.036,.16],[h,.068,.062,0x91836d,1,.32,.24]],7);
  leaf(g,a+.18,2.67+h,b+.31,.984*h*.55,h*.396,.961*h*.53,u,.914,true);
  leaf(g,a+.28,2.929+h,b+.57,.621*h*.54,h*.3,.78*h*.48,v,.992);
 }
 for(let i=0;i<12;i++){
  const a=i*.77,w=.47+.24*sin(4*a);
  leaf(g,x+2.96*cos(a),2.798,z+2.82*sin(a),w*1.28,w*.64,w,a,.956,i%3===0);
 }
 for(const [u,v,h,r,d] of [[-1.81,-1.57,-.73,2.422,.89],[-2.222,-2.867,-.291,1.51,1.123],
    [-.8,-3.37,-.433,1.372,.804],[.893,-3.752,-.816,1.81,.557],[-.548,-4.34,-.333,1.502,.531],
    [-2.41,.13,-1.43,2.04,.77],[-1.34,.885,-2.16,2.164,.67],[1.305,2.817,-1.665,1.84,.644]]){
  loft(g,x+u,h,z+v,[[-d,0,0,0x97aeb5],[-.59*d,r*.889,r*.87,0xb8c9cd],
   [.095*d,r,r,0xd9e2df],[.606*d,r*.793,r*.778,0xf7edde],[d,0,0,0xfff4e4]],9,-.2);
 }
 return g;
}
