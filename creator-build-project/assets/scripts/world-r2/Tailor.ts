/** Fitted to the existing 29-bone traveler. All patterns use millimetres.
 * The ankle flexes between boot top and vamp. No rigid part spans that bend.
 * Shoes, socks and brooch follow FK, with no changes to the skeleton or IK. */
import {makeSkyFootprint} from '../region/SkyFooting';
import {Node,Mesh,MeshRenderer,Material,Color,Vec3,utils,gfx,isValid,director,Director} from 'cc';
type P=[number,number,number];
type V=[number,number,number,number,number,number?];
type Frame=(x:number,y:number,z:number)=>P;
const {PI,sin,cos,pow,abs,min,max,hypot,exp}=Math,TAU=PI*2;
const clamp=(u:number)=>max(0,min(1,u));
const seen=new WeakSet<Node>();
class Cloth {
 positions:number[]=[]; colors:number[]=[]; indices:number[]=[];
 constructor(private frame:Frame){}
 grid(w:number,h:number,sample:(u:number,v:number,i:number,j:number)=>V){
  const base=this.positions.length/3;
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
   const [x,y,z,rgb,k,a=1]=sample(i/w,j/h,i,j);
   const p=this.frame(x,y,z);
   this.positions.push(.001*p[0],.001*p[1],.001*p[2]);
   this.colors.push(clamp((rgb>>16&255)*k/255),clamp((rgb>>8&255)*k/255),clamp((rgb&255)*k/255),a);
   if(!i||!j)continue;
   const n=base+j*(w+1)+i;this.indices.push(n-w-2,n-w-1,n,n-w-2,n,n-1);
  }
 }
 // Rounded, low relief metal, enamel or woven details in a local tangent frame.
 gem(frame:Frame,x:number,y:number,h:number,rx:number,ry:number,rh:number,rgb:number,w=10,m=5){
  this.grid(w,m,(u,v)=>{
   const t=u*TAU,f=PI*(v-.5),a=cos(f)*cos(t),b=sin(f),c=cos(f)*sin(t);
   const p=frame(x+a*rx,y+b*ry,h+c*rh);
   return [...p,rgb,.87+.23*b+.09*c-.1*a];
  });
 }
}
// Inverse bind matrices reduced to the three frames used by the accessories.
// x is the left-right offset from the ankle. +Z points to the toe.
function foot(x:number,y:number,z:number):P{
 const h=y-81.35;
 return [x,.89442719*z-.44721360*h,-.44721360*z-.89442719*h];
}
function shin(side:number):Frame{
 return (x,y,z)=>{
  const a=x+64.92875*side,c=z-20.29018;
  return [.9999854*a+side*(-64.6956-.003815*y-.0038512*c),
   502.8055-.0038519*side*a-.9999462*y-.0096297*c,
   -.003814*side*a+.0096443*y-.9999461*c-20.826];
 };
}
// y, half-width, heel, three toe-quarter pairs, tip. Preserve the asymmetry
// of the original 16-sided last rather than drawing an ellipse over the sole.
const last=[
 [11.5,35.20,51.5,32.54,66.82,29.13,99.06,16.46,122.91,131.5],
 [13,33.6,49,30.88,65.40,27.53,96.9,15.71,119.62,128],
 [20,33.6,49,30.79,64.58,27.36,95.69,15.71,117.74,126],
 [32,33.6,49,30.57,62.05,26.85,92.13,15.77,112.11,120],
 [46,33.2,48,30.65,56.71,27.50,85.25,17.86,101.82,108.2],
 [60,32.6,47,30.65,47.27,26.31,74,17.79,87.83,92.5],
 [74,31.8,44,29.9,34.98,24.27,56.47,15.31,68.82,72.78],
];
// Beach boots, fitting only. Stations (mm) go from the sole to the
// folded cuff. The first two are the exact welt. More girth over the
// toes, a short saddle and a hollow at the front crease of the ankle.
const beachLast=[
 last[0],last[1],
 [20,33.62,49.0,31.68,64.8,28.82,98,17.34,121.9,128.55],
 [28,33.63,49.0,32.25,64.5,29.65,97.7,18.14,121.86,128.03],
 [34,33.53,48.8,32.08,62.5,29.28,96.5,17.90,119.2,125.7],
 [39,33.46,48.5,31.88,60.5,28.35,93.8,17.62,114.1,120.9],
 [43,33.35,48.1,31.52,57.5,27.03,89.9,16.87,106.7,112.4],
 [46,33.23,47.6,31.26,53.1,25.90,82.1,16.76,96.4,101.6],
 [49,33.03,47.2,30.87,49.0,25.19,73.6,16.53,84.0,88.65],
 [53,32.69,46.7,30.38,44.7,24.90,63.31,16.06,72.6,76.28],
 [60,32.17,45.52,29.60,37.40,24.52,52.65,15.47,60.75,64.2],
 [67,31.81,43.78,29.32,31.15,24.20,45.3,15.02,52.6,56.1],
 [74,31.34,41.74,29.13,27.6,23.86,40.6,14.75,46.2,49.6],
 [84,30.71,39.18,28.71,22.7,23.23,34.57,14.03,40.61,43.2],
 [94,30.12,37.46,28.24,19.2,22.69,29.59,13.85,35.94,38.25],
 [110,29.22,35.50,27.58,16.12,22.66,26.25,13.94,32.01,34.18],
 [128,29.22,33.68,27.61,14.63,22.39,23.81,13.86,29.17,31.12],
 [146,29.61,32.60,27.84,14.40,22.62,23.2,14.00,28.59,30.4],
 [162,30.3,33.2,28.5,14.72,23.1,23.81,14.3,29.3,31.2],
 [176,32.2,35.5,30.3,15.8,24.6,25.6,15.2,31.5,33.5]
];
function cubic(a:number,b:number,c:number,d:number,t:number){
 return b+.5*t*((c-a)+t*((2*a-5*b+4*c-d)+t*(3*(b-c)+d-a)));
}
const leatherRows=[11.5,13,16,20,24,28,31,34,36.5,39,41,43,44.5,46,47.5,49,51,53,56.5,60,63.5,67,70.5,74,79,84,89,94,102,110,128,146,162,176];
const stations=60;
// Sixty samples do not divide evenly over the sixteen outsole edges.
// Keep all sixteen corners (including the four on the inside forefoot)
// and divide the shorter spans into three. Fade off the edge spacing
// before the curved saddle, symmetrically for the two sides.
function weltStation(i:number,y:number){
 const t=i>30?60-i:i;
 const k=t<4?t/4:t<7?1+(t-4)/3:t<27?2+(t-7)/4:7+(t-27)/3;
 const f=i*16/stations;
 return f+((i>30?16-k:k)-f)*clamp((23-y)/11.5);
}
// Circumferential spline, with the end points snapped to the old welt.
function upperSample(u:number,y:number):P{
 let i=0;
 while(i<beachLast.length-2&&y>beachLast[i+1][0])i++;
 const t=clamp((y-beachLast[i][0])/(beachLast[i+1][0]-beachLast[i][0]));
 const ring=(j:number)=>{
  const f=Math.floor(u),s=u-f;
  const at=(a:number)=>outline(j,(a+32)%16,0,beachLast);
  const A=at(f-1),B=at(f),C=at(f+1),D=at(f+2);
  const dim=(d:number)=>j===0?B[d]+s*(C[d]-B[d]):cubic(A[d],B[d],C[d],D[d],s);
  return [dim(0),dim(2)];
 };
 const A=ring(max(i-1,0)),B=ring(i),C=ring(i+1),D=ring(min(beachLast.length-1,i+2));
 const c=(k:number)=>cubic(A[k],B[k],C[k],D[k],t);
 return [c(0),y,c(1)];
}
// A radius measured along the actual leather. Use the same form for
// the sewn apron seam and for the indexed, skinned upper.
function leather(u:number,y:number){
 const p=upperSample(u,y),a=upperSample(u-.041,y),b=upperSample(u+.041,y),l=upperSample(u,y-.38),h=upperSample(u,y+.38);
 const dx=b[0]-a[0],dz=b[2]-a[2],du=h[0]-l[0],dy=h[1]-l[1],dv=h[2]-l[2];
 const X=dz*dy,Y=dv*dx-dz*du,Z=-dx*dy,len=hypot(X,Y,Z)||1;
 return {p,n:[X/len,Y/len,Z/len] as P};
}
function outline(r:number,u:number,pad:number,form=last):P{
 const row=form[r],i=u<=8?u:16-u,side=u<=8?1:-1,a=i*PI/8;
 const x=i<5?row[1]*sin(a):i===8?0:row[3+2*(i-5)];
 const z=i<5?-row[2]*cos(a):i===8?row[9]:row[4+2*(i-5)];
 return [(x+pad*sin(a))*side,row[0],z-pad*cos(a)];
}
function saddle(g:Cloth){
 // One shallow transverse seam. Choose the station by physical depth
 // so that the stitch doesn't kink as the toe rolls under the last.
 const profile=(u:number)=>{
  const t=sin(PI*u),y=17.68+32.17*t;
  const z=upperSample(8,49.85)[2]-9.62*(1-t);
  let a=4,b=8;
  for(let j=0;j<15;j++){
   const m=.5*(a+b);
   if(upperSample(m,y)[2]<z)a=m;else b=m;
  }
  return leather(u<=.5?(a+b)*.5:16-(a+b)*.5,y);
 };
 const path=Array.from({length:97},(_,i)=>profile(i/96));
 const on=(u:number,gap:number,pad:number):P=>{
  const k=min(95,Math.floor(96*u)),w=u*96-k;
  const a=path[k],b=path[k+1],x=path[max(0,k-1)].p,y=path[min(96,k+2)].p;
  const dx=x[0]-y[0],dy=x[1]-y[1],dz=x[2]-y[2],r=gap/hypot(dx,dy,dz);
  const loc=(i:number)=>{
   const j=(i+1)%3,k=(i+2)%3,d=[dx,dy,dz];
   return a.p[i]*(1-w)+b.p[i]*w+pad*(a.n[i]*(1-w)+b.n[i]*w)+r*(a.n[j]*d[k]-a.n[k]*d[j]);
  };
  return [loc(0),loc(1),loc(2)];
 };
 const ridge=[[-1.32,.21,0x8b482a],[-.63,.69,0x713a28],[.54,.98,0xc07a4d],[1.43,.18,0x91472d]];
 g.grid(96,3,(u,v,i,j)=>[...on(u,ridge[j][0],ridge[j][1]),ridge[j][2],.87+.11*sin(PI*u)]);
 for(let i=0;i<16;i++)g.grid(3,1,(u,v)=>[...on((i+.18+.55*u)/16,.4*v-.22,1.03),0xe7ac73,.93+.07*sin(PI*u)]);
 // A tone-on-tone heel stay reaches just to the crease.
 g.grid(6,15,(u,v)=>{
  const y=13+61*v,{p,n}=leather(.22*(u-.5),y),lift=.33+.73*sin(PI*u);
  return [p[0]+n[0]*lift,y,p[2]+n[2]*lift,0x87452e,.79+.16*v+.14*sin(PI*u)];
 });
}
function shoe(fitting=false):Cloth {
 const g=new Cloth(foot);
 // A narrow welt over the original dark sole, with a bright rolled lip.
 const welt=[[7.4,.45,0x392125],[8.3,1.15,0x683e30],[10.9,1.7,0xaf7148],[12,1.65,0xe2a563],[13.1,.6,0x713c2c],[13.6,.42,0x492722]];
 g.grid(16,welt.length-1,(u,v,i,j)=>{
  const [y,dr,c]=welt[j],p=outline(j===5?1:0,i,dr);
  return [p[0],y,p[2],c,.96-.08*p[0]/35+.06*sin(3*u*TAU)];
 });
 if(fitting){saddle(g);return g;}
 // The sole and leather are the original skinned mesh. There is no second
 // shoe shell. The curved toe stitch follows each triangle of the authored cap.
 const seam=(u:number,yOffset:number,pad:number):P=>{
  const n=4.52+6.96*u,i=Math.floor(n),f=n-i;
  const y=18.2+30.3*pow(max(0,sin(PI*u)),.81)+yOffset;
  let k=1;while(k<5&&last[k+1][0]<y)k++;
  const t=clamp((y-last[k][0])/(last[k+1][0]-last[k][0]));
  const a=outline(k,i,pad),b=outline(k,i+1,pad),c=outline(k+1,i,pad),d=outline(k+1,i+1,pad);
  // Authored seam diagonal joins the top-left to the bottom-right.
  const line=(j:number)=> f+t<=1?a[j]*(1-f-t)+b[j]*f+c[j]*t:d[j]*(f+t-1)+b[j]*(1-t)+c[j]*(1-f);
  return [line(0),y,line(2)];
 };
 const piping=[[-2.35,.90,0x552b22],[-1.15,1.43,0x80432a],[.52,1.64,0xb57448],[1.64,1.26,0x7e402b],[2.1,.72,0x4f271f]];
 g.grid(68,4,(u,v,i,j)=>{
  const [dy,pad,c]=piping[j];
  return [...seam(u,dy,pad),c,.94-.095*cos(u*PI)];
 });
 for(let j=0;j<21;j++)g.grid(3,1,(u,v)=>{
  const t=(j+.19+.59*u)/21;
  return [...seam(t,-.54+v*.96,1.97),0xf6c178,.96-.10*cos(t*PI)];
 });
 // Heel stay. Dark edges wrap around a thin seam, below the flexing ankle.
 g.grid(4,5,(u,v,i,j)=>{
  const y=last[j+1][0],z=-last[j+1][2];
  return [(u-.5)*7.2,y,z-1.35+abs(2*u-1)*1.1,[0x4c2420,0x7c4029,0xc17a49,0x82432b,0x592c24][i],.94];
 });
 return g;
}
function stocking(side:number){
 const g=new Cloth(shin(side));
 const light=(a:number)=>.92+.085*cos(a)-.085*sin(a);
 // Each lathed row is height, width, depth, colour. Turn the cuff inward at the top.
 const sock=[
  [169,28,30,0xb38154],[177,30,31.5,0xc48c58],[185,31.5,32.9,0xffddaf],
  [190,31,33,0xf8d9ab],[203,32,34,0xffe6ba],[208,33,35,0xebbe87],
  [210,35,37,0xd49b60],[213,36,38,0xf9dca4],[220,35.8,38.2,0xffeac1],
  [223,35.6,38,0xb67447],[225,35.8,38.1,0xf4bc6e],[228,36.1,38.4,0xffdfad],
  [231,35.7,38,0xf8deb2],[233,34.5,36.5,0xffedc7],[233.8,31.7,34,0xe8b680],[231.5,28,30,0xa96b50]
 ];
 g.grid(40,sock.length-1,(u,v,i,j)=>{
  const a=u*TAU,[y,x,z,c]=sock[j],rib=cos(20*a),fold=sin(3*a+.8*side);
  const k=j>5?.5:.27;
  // The calf centre moves slightly forward and outward above the ankle.
  const rise=y-81.35;
  return [(x+rib*k)*sin(a)+side*.00385*rise,y+fold*1.12+.67*sin(5*a+v*2),(z+rib*k)*cos(a)+.00963*rise,c,light(a)+rib*.029];
 });
 // Old leather cuff, turned edge and band, clear of the mixed ankle weights.
 const boot=[
  [157,30,32,0x382020],[159,34.4,36.6,0x422025],[161,35.4,37.8,0xbf7b45],
  [164,35.3,37.8,0x9d5331],[173,35.7,38.3,0x8b482c],[175,36.5,39.1,0x5e3025],
  [177,36.9,39.4,0xc67d48],[179,35.7,38,0xf1b06b],[180.1,33.7,36,0x9d5e39],[178.6,29,31,0x492726]
 ];
 g.grid(24,boot.length-1,(u,v,i,j)=>{
  const a=u*TAU,[y,x,z,c]=boot[j];
  return [x*sin(a),y+.72*cos(a),z*cos(a)-.8,c,light(a)];
 });
 for(let i=0;i<18;i++){
  g.grid(1,1,(u,v)=>{
   const a=TAU*(i+.17+.60*u)/18;
   return [35.86*sin(a),162.45+1.13*v+.72*cos(a),38.45*cos(a)-.8,0xffdf97,light(a)];
  });
 }
 // A little brushed brass buckle, with a working tongue and punched hole.
 const buckle:Frame=(u,v,h)=>{
  const t=1.09+u/36.8;
  return [side*(36+h)*sin(t),169+v,(38.6+h)*cos(t)-.8];
 };
 g.grid(24,6,(u,v)=>{
  const t=TAU*u,f=TAU*v,w=1.55*cos(f);
  const a=Math.sign(cos(t))*pow(abs(cos(t)),.56),b=Math.sign(sin(t))*pow(abs(sin(t)),.56);
  const p=buckle((10+w)*a,(6.55+w)*b,1.65+1.6*sin(f));
  return [...p,0xf4b85c,.82+.13*b+.20*sin(f)+.11*cos(f)];
 });
 g.gem(buckle,1,0,2.55,8.5,1.12,1.46,0xffda86,8,4);
 g.gem(buckle,-4,0,.75,1.72,1.73,.87,0x4a2820,7,3);
 g.gem(buckle,15.8,0,1,2.3,2.3,1.36,0xf8c777,8,4);
 return g;
}
function collar(){
 const g=new Cloth((x,y,z)=>[x,y-1297.948,z]);
 // Neckband sits on the chest-weighted part of the ochre collar.
 const band=[[1392.2,61,56,0xa85d33],[1394,62.9,57.7,0xba7333],[1396,62.8,57.9,0xffe1a0],[1400,62,57.8,0xffcf7a],[1401.2,61.2,57,0xffedbb],[1401.7,58,53,0xaa6931]];
 g.grid(24,band.length-1,(u,v,i,j)=>{
  const t=u*TAU,[y,rx,rz,c]=band[j];return [rx*sin(t),y,rz*cos(t)-1,c,.87+.09*cos(t)-.083*sin(t)];
 });
 // Looped ivory grosgrain ribbon curving around the upper chest. The enamel
 // setting has the same sea-green centre as the traveler's earrings.
 const face:Frame=(x,y,h)=>[x,1381+.82*y+.573*h,66.8-.573*y+.82*h-.0046*x*x];
 for(const side of [-1,1]){
  g.grid(10,4,(u,v)=>{
   const t=2*v-1,x=side*(5+10*u+(5+2*u)*t),y=-4-21.7*u+5.5*abs(t)*u*u;
   const p=face(x,y,2.3+1.5*sin(PI*u)+1.7*t*t);
   return [...p,v===0||v===1?0xd7a052:0xffde9c,.89+.1*v+.08*u];
  });
  g.grid(12,12,(u,v)=>{
   const t=v*TAU,w=sin(PI*u);
   const x=side*(4+24*u+3*sin(t)*u),y=5.6*u+(3.5+9*w+5.1*u)*cos(t);
   const p=face(x,y,6.1+(1.8+4*w)*sin(t)+.7*cos(2*t));
   return [...p,cos(t)<-.8?0xd69645:0xffe8b5,.88+.13*sin(t)+.11*cos(t)-.115*cos(PI*u)];
  });
 }
 g.gem(face,0,0,7.5,9.9,10.1,4.5,0xbd7134,14,7);
 g.gem(face,0,.7,9.2,9.25,9.2,4.7,0xffdc86,14,7);
 g.gem(face,0,1.0,11,6.6,7,4.75,0x499896,12,7);
 g.gem(face,-1,2,12.7,4.3,5,3.75,0x84d8ca,12,6);
 g.gem(face,-2.2,4.4,15.8,1.7,1.65,.9,0xfff5d6,7,4);
 return g;
}
function softShadow(){
 const g=new Cloth((x,y,z)=>[x,y,z]);
 // One continuous penumbra per shoe, fuller under the ball and heel.
 // Never exceed the two radii used for clipping at the stone edges.
 g.grid(24,7,(u,v,i,j)=>{
  const a=u*TAU,z=v*cos(a),x=v*sin(a);
  const arch=exp(-48*(z+.04)*(z+.04));
  const fade=[.425,.415,.39,.32,.205,.093,.026,0][j];
  return [78*x*(.96+.04*z-.095*arch),0,148*z,0x3d3443,1,fade*(1-.17*arch)];
 });
 return g;
}
// Apply the patina to the existing CPU copy made by TravelerPortrait. The
// imported mesh is immutable. Ankle weights, joint indices, normals, UVs,
// boot geometry, sole contacts and the other four submeshes are untouched.
const coloured=new WeakSet<Uint8Array>();
export function dyeBoots(m:Mesh,data:Uint8Array):boolean {
 const s=m.struct;
 if(!m.data||data.buffer===m.data.buffer||data.length!==4040408||data.byteOffset%4)return false;
 for(const i of [1,2]){
  const b=s.vertexBundles[i],v=b?.view,q=s.primitives[i]?.indexView;
  if(!v||v.count!==4176||v.stride!==68||b.attributes[5]?.name!=='a_color'||
    b.attributes[5]?.format!==gfx.Format.RGB32F||!q||q.stride!==2||q.count!==(i===1?2304:672))return false;
 }
 for(const i of [1,2]){
  const v=s.vertexBundles[i].view,q=s.primitives[i].indexView!;
  const p=new Float32Array(data.buffer,data.byteOffset+v.offset,v.length/4);
  const indices=new Uint16Array(data.buffer,data.byteOffset+q.offset,q.count);
  const visited=new Uint8Array(v.count);
  for(let j=0;j<indices.length;j++){
   const id=indices[j];if(visited[id])continue;visited[id]=1;
   const k=id*17,side=p[k]<0?-1:1;
   const x=p[k]*1000-side*64.92875,y=p[k+1]*1000,z=p[k+2]*1000+20.29018;
   const nx=p[k+3],ny=p[k+4],nz=p[k+5];
   const glow=(x:number,r:number)=>exp(-x*x/(r*r));
   const lit=.905+.13*ny-.105*nx+.08*nz;
   let r:number,g:number,b:number;
   if(i===2){
    const welt=clamp(y/10);
    r=(44+26*welt)*lit;g=(27+11*welt)*lit;b=(26+8*welt)*lit;
   }else{
    // Russet on the vamp, deeper umber at the heel and under the buckle.
    const cap=glow(y-39,25)*clamp((z-18)/72);
    const ankle=glow(y-113,25);
    const highlight=glow(x+13,17)*glow(z-92,36)*glow(y-53,23);
    const rim=glow(y-14,8)+glow(y-161,12);
    const fold=glow(y-93,10)*clamp((z+12)/55);
    const shine=lit*(1+.12*cap+.074*ankle-.31*rim-.165*fold);
    r=136*shine+32*highlight;g=69*shine+32*highlight+3*ankle;b=44*shine+25*highlight;
   }
   p[k+14]=clamp(r/255);p[k+15]=clamp(g/255);p[k+16]=clamp(b/255);
  }
 }
 coloured.add(data);return true;
}
const supple=new WeakSet<Uint8Array>();
// Primitive 1 owns a private vertex bundle. In the source only the last
// 416 indices in its 4176-slot page are in use. The fitting can retessellate
// it in place without resizing any morph page. Extra indices use a new
// tail after the exact copy. The source, the sole and the other 5 buffers
// keep their original offsets. No overlay or independently pivoted shoe.
export function beachBoots(m:Mesh,data:Uint8Array){
 const s=m.struct,a=s.vertexBundles[1].view,item=s.primitives[1],iv=item.indexView!;
 const shape=s.morph?.subMeshMorphs[1],layers=shape?.targets;
 const rows=leatherRows.length,n=2*stations*rows,count=2*6*stations*(rows-1);
 if(!coloured.has(data)||n>a.count||!shape||!layers||layers.length!==15||shape.attributes.length!==1||
    layers.some(l=>l.displacements[0].count!==3*a.count)||
    s.primitives.some((p,i)=>i!==1&&p.vertexBundelIndices.includes(1)))return null;
 const ids=new Set(new Uint16Array(data.buffer,data.byteOffset+iv.offset,iv.count));
 if(ids.size!==416)return null;
 // On this rig influence only varies with height. Recover it from the
 // skinned ankle rings, so that the motion agrees at every original knot.
 const orig=new Float32Array(data.buffer,data.byteOffset+a.offset,a.length/4);
 const bones=new Uint16Array(data.buffer,data.byteOffset+a.offset,a.length/2);
 const stops=Array.from({length:2},()=>new Map<number,number>());
 const pair:number[][]=[[],[]];
 for(const id of ids){
  const k=17*id,i=orig[k]<0?0:1,y=Math.round(orig[k+1]*1000);
  if(y<74)continue;
  if(!pair[i].length)pair[i]=[bones[2*k+16],bones[2*k+17]];
  if(pair[i][0]!==bones[2*k+16]||pair[i][1]!==bones[2*k+17]||
   abs(orig[k+10]+orig[k+11]-1)>.00003||abs((stops[i].get(y)??orig[k+10])-orig[k+10])>.0003)return null;
  stops[i].set(y,orig[k+10]);
 }
 const levels=Array.from(stops[0].keys()).sort((a,b)=>a-b);
 if(levels.join()!=='74,94,110,128,146,162,176'||levels.some(y=>!stops[1].has(y)))return null;
 for(const l of layers){
  const v=l.displacements[0],f=new Float32Array(data.buffer,data.byteOffset+v.offset,v.count);
  for(const id of ids)if(f[id*3]||f[id*3+1]||f[id*3+2])return null;
 }
 const copy=new Uint8Array(data.length+2*count);copy.set(data);
 const p=new Float32Array(copy.buffer,a.offset,a.length/4),joints=new Uint16Array(copy.buffer,a.offset,a.length/2);
 const idx=new Uint16Array(copy.buffer,data.length,count);
 for(const t of layers){
  const d=t.displacements[0];
  new Float32Array(copy.buffer,d.offset,d.count).fill(0,0,3*n);
 }
 let at=0;
 // Darkened fold and counter, a diffuse reflection on the rounded toe.
 const fall=(x:number,r:number)=>exp(-x*x/(r*r));
 for(let j=0;j<rows;j++){
  const y=leatherRows[j];
  let l=0;while(l<levels.length-2&&levels[l+1]<y)l++;
  const lo=levels[l],hi=levels[l+1],t=clamp((y-lo)/(hi-lo));
  for(let i=0;i<stations;i++){
   const {p:[x,,z],n:[nx,ny,nz]}=leather(weltStation(i,y),y);
   const toe=fall(y-36,22)*clamp((z-57)/45),step=fall(y-85,13)*clamp(z/29);
   const heel=fall(z+37,22)*fall(y-39,43),rim=fall(y-12,8)+.95*fall(y-159,11);
   const shine=fall(x-6,23)*fall(z-102,33)*fall(y-43,16);
   const counter=fall(z+27,27)*clamp((72-y+.42*z)/10);
   const roll=.904+.162*ny+.076*nz-.046*nx+.053*fall(y-136,23)+.118*toe-.117*step-.082*heel-.206*rim-.069*counter;
   for(let s=0;s<2;s++){
    const id=(s*rows+j)*stations+i,k=id*17;
    p[k]=((s?64.92875:-64.92875)+x)*.001;p[k+1]=y*.001;p[k+2]=(z-20.29018)*.001;
    p[k+3]=nx;p[k+4]=ny;p[k+5]=nz;p[k+6]=i/stations;p[k+7]=y/176;
    joints[2*k+16]=pair[s][0];joints[2*k+17]=pair[s][1];joints[2*k+18]=joints[2*k+19]=0;
    p[k+10]=stops[s].get(lo)!*(1-t)+stops[s].get(hi)!*t;
    p[k+11]=1-p[k+10];p[k+12]=p[k+13]=0;
    p[k+14]=(146*roll+24*shine)/255;p[k+15]=(81*roll+31*shine)/255;p[k+16]=(52*roll+26*shine)/255;
    if(!j)continue;
    const b=i===stations-1?id+1-stations:id+1;
    idx[at++]=id-stations;idx[at++]=id;idx[at++]=b;
    idx[at++]=id-stations;idx[at++]=b;idx[at++]=b-stations;
   }
  }
 }
 if(at!==count)throw Error('Cobbler index count');
 const prim=s.primitives.slice();prim[1]={...item,indexView:{...iv,offset:data.length,length:2*count,count}};
 coloured.add(copy);supple.add(copy);
 return {struct:{...s,primitives:prim,compressed:false},data:copy};
}
/** The shadow belongs to the original controller plane in the cabin.
 * A vehicle owns its own occlusion. A moving island supplies the plane,
 * usable width and length after testing the actual planted end of the sole. */
function projected(visual:Node,bone:Node,shadow:Node,passenger:boolean){
 const p=new Vec3(),a=new Vec3(),b=new Vec3(),actor=visual.parent,stage=actor?.parent;
 const floor=makeSkyFootprint(),heelWorld=new Vec3();
 const heel=new Vec3(0,.00060,.09065),toe=new Vec3(0,.14280,.01954);
 return ()=>{
  if(!actor||!stage||visual.parent!==actor||actor.parent!==stage){shadow.active=false;return;}
  Vec3.transformMat4(heelWorld,heel,bone.worldMatrix);visual.inverseTransformPoint(a,heelWorld);
  Vec3.transformMat4(p,toe,bone.worldMatrix);visual.inverseTransformPoint(b,p);
  const dx=b.x-a.x,dz=b.z-a.z,flat=hypot(dx,dz);
  const contact=passenger?undefined:floor(heelWorld,p,visual);
  if(contact===null){shadow.active=false;return;}
  const height=contact?.height??min(a.y,b.y);
  const h=clamp((height-.003)/.119);
  shadow.active=flat>.045&&height>=-.026&&h<.985;
  if(!shadow.active)return;
  if(contact){
   shadow.setPosition(contact.centre);
   shadow.setScale(contact.width,1,contact.length);
  }else{
   const bias=max(-1,min(1,(a.y-b.y)/.065)),t=.5+.375*bias,width=1+.22*h;
   shadow.setPosition(a.x+dx*t,.0019,a.z+dz*t);
   shadow.setScale(width,1,width*(1-.36*abs(bias))*(.75+.25*min(1,flat/.159)));
  }
  shadow.setRotationFromEuler(contact?.pitch??0,Math.atan2(dx,dz)*180/PI,contact?.roll??0);
  return h;
 };
}
export function fitTailor(visual:Node,passenger=false):void{
 if(seen.has(visual))return;
 const tree:Node[]=[visual];
 for(let k=0;k<tree.length;k++)tree.push(...tree[k].children);
 const cloth=tree.find(n=>n.name==='LOD0_G2_BODY'),chest=tree.find(n=>n.name==='chest'&&n.parent?.name==='spine');
 const legs=['L','R'].map(k=>tree.find(n=>n.name==='foot.'+k&&n.parent?.name==='shin.'+k));
 if(!chest||!cloth||!legs[0]||!legs[1])return;
 seen.add(visual);
 const meshes:Mesh[]=[],mats:Material[]=[],nodes:Node[]=[];
 const ink=(soft=false)=>{
  const m=new Material();mats.push(m);
  m.initialize({effectName:'builtin-unlit',technique:soft?3:0,defines:{USE_VERTEX_COLOR:true},states:{rasterizerState:{cullMode:gfx.CullMode.NONE}}});
  return m;
 };
 const bake=(g:Cloth)=>{const m=utils.createMesh(g,undefined,{calculateBounds:true});meshes.push(m);return m;};
 const mount=(root:Node,title:string,mesh:Mesh,m:Material)=>{
  const n=new Node(title);nodes.push(n);n.layer=cloth.layer;root.addChild(n);
  const r=n.addComponent(MeshRenderer);r.mesh=mesh;r.setSharedMaterial(m,0);
  r.shadowCastingMode=MeshRenderer.ShadowCastingMode.OFF;r.receiveShadow=MeshRenderer.ShadowReceivingMode.OFF;
  return n;
 };
 let done=false;
 const dispose=()=>{
  if(done)return;done=true;director.off(Director.EVENT_AFTER_UPDATE,update);
  for(const m of meshes)if(isValid(m,true))m.destroy();
  for(const m of mats)if(isValid(m,true))m.destroy();
 };
 const fades:Array<()=>void>=[];
 let tint:Material,clock=0,night=-1;
 const update=()=>{
  if(!isValid(visual,true)){dispose();return;}
  if(!visual.activeInHierarchy)return;
  for(const shade of fades)shade();
  clock-=director.getDeltaTime();
  if(clock<=0){
   clock=.12;
   const host=(globalThis as any).__windHost,hr=new Date().getHours();
   const dim=(host?.night?.()??(hr<6||hr>=18))?1:0;
   if(night!==dim){night=dim;tint.setProperty('mainColor',dim?new Color(237,217,199):new Color(255,253,248));}
  }
 };
 try{
  tint=ink();
  const worn=cloth.getComponent(MeshRenderer)?.mesh?.data;
  const boot=bake(shoe(!!worn&&supple.has(worn))),shadowMesh=bake(softShadow());
  mount(chest,'海青领结',bake(collar()),tint);
  for(let i=0;i<2;i++){
   const bone=legs[i]!,side=i?'R':'L';
   mount(bone,'皮靴沿条.'+side,boot,tint);
   mount(bone.parent!,'卷边袜与黄铜扣.'+side,bake(stocking(i?1:-1)),tint);
   const dye=ink(true),n=mount(visual,'足下柔影.'+side,shadowMesh,dye);
   const follow=projected(visual,bone,n,passenger);let previous=-1;
   fades.push(()=>{
    const h=follow();if(h===undefined)return;
    const alpha=Math.round((night===1?193:214)*(1-h)*(1-h));
    if(alpha!==previous){previous=alpha;dye.setProperty('mainColor',new Color(255,255,255,alpha));}
   });
  }
  // 3.8.8 builtin-unlit uses CCVertInput, including morph and skinning.
  // Keep the original materials if the isolated mesh layout is different.
  const body=cloth.getComponent(MeshRenderer);
  if(body&&body.mesh&&coloured.has(body.mesh.data)&&
     body.sharedMaterials[1]?.name==='ReferenceBrownBootLeather'&&body.sharedMaterials[2]?.name==='ReferenceBrownBootSole'){
   body.setSharedMaterial(tint,1);body.setSharedMaterial(tint,2);
  }
  visual.once(Node.EventType.NODE_DESTROYED,dispose);
  director.on(Director.EVENT_AFTER_UPDATE,update);update();
 }catch(err){
  for(const n of nodes)if(isValid(n,true))n.destroy();
  dispose();seen.delete(visual);console.warn('Traveler trim skipped',String(err));
 }
}
