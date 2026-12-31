/** Honed limestone and the inlaid wind rose on the gardener's landing.
 * All surfaces use the floating island's coordinates, centred on (0,30).
 * There is no second camera or screen-space illustration. */
import {mesh,roll,tau,vertex,type Geo} from './GardenMesh';
import {dressArcade} from './SkyArcade';
import {promenadeShadows} from './SkyPromenade';
const {sin,cos,min,max,PI}=Math;
type Point=[number,number];type Surface=(x:number,z:number)=>number;
const arc=(r:number,a:number):Point=>[r*cos(a),r*sin(a)];
const avg=(a:Point,b:Point,t:number):Point=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const wash=(x:number,z:number)=>{
 // Broken cast of the upper arcade, with a lighter pool about the rose.
 const y=z+.37*x;
 return .978+.035*cos(.81*x+.5*z)+.026*sin(.72*y-.5*x)-.104*Math.exp(-.69*(y-3.4)**2)
  -.084*Math.exp(-.495*((x+4.52)**2+(z+3.58)**2));
};
export function sunCourt(){
 const g=mesh(),rand=roll(61792);
 const pt=(p:Point,y:number,c:number,k=1)=>vertex(g,p[0],y,30+p[1],c,k*wash(...p));
 function pie(r:number,y:number,c:number,n=96){
  const m=pt([0,0],y,c);for(let j=0;j<n;j++){
   pt(arc(r,tau*j/n),y,c);g.indices.push(m,m+1+j,m+1+(j+1)%n);
  }
 }
 function ring(r:number,R:number,y:number,h:number,c:number,d=c,n=96){
  for(let j=0;j<=n;j++){
   const a=j*tau/n,k=pt(arc(r,a),y,c);pt(arc(R,a),h,d);
   if(j)g.indices.push(k-2,k-1,k,k,k-1,k+1);
  }
 }
 // Warm cores and a narrow, gently rounded bevel. Joints are only a few
 // millimetres deep and follow the stonework instead of forming a grid.
 function slab(v:Point[],c:number,light:number,Y:number){
  let p:Point=[0,0];for(const q of v){p[0]+=q[0]/v.length;p[1]+=q[1]/v.length;}
  const centre=pt(p,Y+.0007,c,light);
  for(let j=0;j<v.length;j++){
   const q=v[j],index=pt(avg(q,p,.011),Y-.006,c,light*.865);
   pt(avg(q,p,.030),Y,c,light*(1.035+.024*rand()));
   const next=centre+1+2*((j+1)%v.length);
   g.indices.push(index,index+1,next+1,index,next+1,next,centre,index+1,next+1);
  }
 }
 pie(6.65,.103,0xb4bbad);
 const plains=[0xe1dcca,0xd7dacd,0xe1dfd1,0xd7dacc,0xe3e2d5,0xe6e3d5];
 const pale=()=>plains[Math.floor(rand()*plains.length)];
 // Small keystone at the centre, like the faceted jewel of the cabin compass.
 pie(.472,.116,0x519ea1,48);ring(.14,.4,.12,.117,0xb6e8c8,0x499796,48);
 pie(.148,.121,0xf9e7a4,32);ring(.46,.515,.119,.115,0xffe5a4,0xc0945b,48);
 ring(.515,.88,.116,.116,0xb5d3c2,0xe8ddb9,48);
 ring(.875,.926,.117,.116,0xc4a356,0xffedbd,48);
 ring(.922,1.12,.116,.115,0xe7e7d6,0xd6d5bd,48);
 for(let j=0;j<8;j++){
  const a=tau*j/8,w=PI/8,b=a+w;
  const R=(j%2?3.63:4.49),left=arc(1.896,a-w),right=arc(1.896,b),tip=arc(R,a);
  const middle=arc(1.125,a);
  slab([arc(1.13,a-w),left,tip,middle],0xe2bb78,.97,.114);
  slab([middle,tip,right,arc(1.13,b)],0xffe3aa,1.01,.114);
  // Eight tapered flags fill each segment of the ray's two shoulders.
  for(let sign of [-1,1]){
   const base=sign<0?left:right;
   for(let k=0;k<4;k++){
    const at=(v:number)=>avg(tip,base,v),outside=(v:number)=>arc(4.61,a+sign*w*v);
    const l=k/4,r=(k+1)/4;
    slab([at(l),outside(l),outside(r),at(r)],pale(),.974+.054*rand(),.112);
   }
  }
 }
 ring(4.61,4.667,.111,.111,0xb8c4ac,0x8fae9f);
 ring(4.667,4.76,.111,.112,0xf3dfb3,0xd9c593);
 for(let row=0;row<2;row++){
  const r=row?5.682:4.76,R=row?6.604:5.682,n=row?40:32;
  for(let j=0;j<n;j++){
   const a=(j+(row?.275:0))*tau/n,w=tau/n;
   const b=a+w;
   slab([arc(r,a),arc(R,a),arc(R,a+w/2),arc(R,b),arc(r,b),arc(r,a+w/2)],pale(),.944+.078*rand(),.112);
  }
 }
 ring(6.598,6.735,.112,.079,0xd1cfbb,0x99ad96);
 dressArcade(g);
 return g;
}

export function courtShadows(height:Surface){
 const g=mesh();
 // Each shadow is draped over the existing ground, with two intermediate
 // rings to avoid a ground-level gap in the shade of larger trees.
 promenadeShadows((x,z,rx,rz,a,opacity)=>{
  const c=cos(a),s=sin(a),n=16,level=[0,.29,.63,1],h=height(x,z);
  if(!Number.isFinite(h)||Math.hypot(x,z-30)<7)return;
  const put=(x:number,z:number,k:number)=>vertex(g,x,(Number.isFinite(height(x,z))?height(x,z):h)+.0065,z,0x183c44,1,k*opacity);
  const mid=put(x,z,1);
  for(let i=1;i<4;i++)for(let j=0;j<n;j++){
   const u=rx*level[i]*cos(tau*j/n),v=rz*level[i]*sin(tau*j/n);
   const k=put(x+u*c-v*s,z+u*s+v*c,[1,.79,.268,0][i]),next=j+1===n?k+1-n:k+1;
   if(i===1)g.indices.push(mid,k,next);
   else g.indices.push(k-n,k,next,next,next-n,k-n);
  }
 });
 return g;
}

