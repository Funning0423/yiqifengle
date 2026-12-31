/** Local metres. The warm edges and cool undersides are baked into the low-poly
 * vertices so that a lantern does not add a light pass to every nearby object. */
export type P=[number,number,number];
export const tau=Math.PI*2;
export const clamp=(x:number)=>Math.min(1,Math.max(0,x));
export const mix=(a:number,b:number,k:number)=>a+(b-a)*k;
export const random=(seed:number)=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
export class Batch {
 readonly positions:number[]=[];
 readonly colors:number[]=[];
 readonly indices:number[]=[];
 v(x:number,y:number,z:number,c:number,f=1,a=1){
  this.positions.push(x,y,z);
  this.colors.push(clamp((c>>16)*f/255),clamp(((c>>8)&255)*f/255),clamp((c&255)*f/255),a);
  return this.positions.length/3-1;
 }
 quad(a:number,b:number,c:number,d:number){this.indices.push(a,b,c,a,c,d);}
 /** Chamfered ends, directional facets. The two stations may have different radii. */
 rod(a:P,b:P,r:number,col:number,n=6,q=r){
  let dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
  const length=Math.hypot(dx,dy,dz);if(length<1e-6)return;
  dx/=length;dy/=length;dz/=length;
  const xz=Math.hypot(dx,dz),ux=xz>1e-6?dz/xz:1,uz=xz>1e-6?-dx/xz:0;
  const vx=dy*uz,vy=dz*ux-dx*uz,vz=-dy*ux;
  const base=this.positions.length/3;
  for(let i=0;i<n;i++){
   const s=Math.sin(i*tau/n),c=Math.cos(i*tau/n);
   const x=c*ux+s*vx,y=s*vy,z=c*uz+s*vz,k=.84+.21*y-.12*x+.1*z;
   this.v(a[0]+r*x,a[1]+r*y,a[2]+r*z,col,k*.86);
   this.v(b[0]+q*x,b[1]+q*y,b[2]+q*z,col,k*1.09);
  }
  for(let i=0;i<n;i++){
   const j=base+2*i,h=base+2*((i+1)%n);
   this.quad(j,j+1,h+1,h);
   if(i>0&&i<n-1)this.indices.push(base,j,h,base+1,j+1,h+1);
  }
 }
 block(x:number,y:number,z:number,w:number,h:number,d:number,c:number,yaw=0){
  const i=this.positions.length/3,cos=Math.cos(yaw),sin=Math.sin(yaw);
  for(let j=0;j<8;j++){
   const a=(j&1?w:-w)/2,b=(j&2?d:-d)/2;
   this.v(x+cos*a+sin*b,y+(j&4?h:-h)/2,z-sin*a+cos*b,c,(j&4?1.02:.61)+(j&1?-.06:.06)+(j&2?.04:-.04));
  }
  for(const [a,b,c,d] of [[0,2,3,1],[4,5,7,6],[2,6,7,3],[0,1,5,4],[0,4,6,2],[1,3,7,5]])this.quad(i+a,i+b,i+c,i+d);
 }
 pebble(x:number,y:number,z:number,w:number,h:number,d:number,color:number,n=6){
  const i=this.positions.length/3;
  this.v(x-w*.12,y+h,z+d*.1,color,1.19);
  this.v(x,y-h*.68,z,color,.45);
  for(let k=0;k<n;k++){
   const a=k*tau/n;
   this.v(x+w*Math.cos(a),y+h*.18*Math.sin(3*a+.4),z+d*Math.sin(a),color,.82-.2*Math.cos(a)+.1*Math.sin(a));
   const p=i+2+k,q=i+2+(k+1)%n;this.indices.push(i,p,q,i+1,q,p);
  }
 }
 /** A soft contact profile in receiver space. The optional height field lets the
  * light pools lie across a sloping trail instead of floating above it. */
 disc(x:number,y:number,z:number,w:number,h:number,c:number,a:number,plane=false,height?:(x:number,z:number)=>number){
  const n=18,base=this.v(x,y,z,c,1,a);
  for(let k=0;k<n;k++){
   const u=w*Math.cos(k*tau/n),v=h*Math.sin(k*tau/n);
   for(const r of [.38,1])this.v(x+u*r,plane?y+v*r:height?height(x+u*r,z+v*r):y,plane?z:z+v*r,c,1,r<1?a*.54:0);
   const i=base+1+k*2,j=base+1+((k+1)%n)*2;
   this.indices.push(base,j,i);this.quad(i,j,j+1,i+1);
  }
 }
}
export function lantern(wood:Batch,lens:Batch,x:number,y:number,z:number,k:number){
 const body=0x674333;
 wood.rod([x,y-.205*k,z],[x,y-.155*k,z],.15*k,body,6,.18*k);
 wood.rod([x,y+.15*k,z],[x,y+.242*k,z],.205*k,0x43626b,6,.061*k);
 wood.rod([x,y+.242*k,z],[x,y+.288*k,z],.035*k,0xffb45b,6);
 for(let j=0;j<6;j++){
  const a=j*tau/6,u=x+.14*k*Math.cos(a),v=z+.14*k*Math.sin(a);
  wood.rod([u,y-.165*k,v],[u,y+.16*k,v],.014*k,body,4);
 }
 lens.rod([x,y-.16*k,z],[x,y+.155*k,z],.137*k,0xffec95,6);
}
export function dressMill(tower:Batch,canvas:Batch,glass:Batch,shine:Batch) {
 // The contact line of the original steps and the wheel pivot stay in the imported coordinates.
 const oak=0x774325,honey=0xd98745,rim=0x553629,cream=0xffdc99;
 for(let i=0;i<3;i++){
  const y=.25*(i+1),z=3.9-.6*i;
  tower.block(0,y-.075,z,2.42-.30*i,.16,.616,0xab8265);
  tower.block(0,y+.007,z+.222,2.42-.30*i,.026,.11,0xd5b585);
 }
 tower.block(0,1.37,3.035,1.4,1.67,.085,rim);
 for(let j=0;j<7;j++)tower.block((j-3)*.161,1.46,3.10,.151,1.42,.061,j%2?0x86482d:0x975532);
 for(const s of [-1,1]){
  tower.block(s*.657,1.43,3.102,.14,1.84,.173,honey);
  tower.block(s*.632,2.265,3.09,.235,.16,.242,cream);
 }
 for(const y of [.85,1.33,2.055])tower.block(0,y,3.136,1.195,.077,.067,oak);
 tower.block(0,2.22,3.077,1.83,.15,.43,0xbe6b32);
 tower.block(0,2.32,3.116,1.96,.065,.474,0x4b7383);
 glass.block(0,1.715,3.156,.785,.475,.032,0xffdf89);
 for(const s of [-1,0,1])tower.block(s*.395,1.715,3.19,.045,.554,.049,oak);
 tower.block(0,1.715,3.19,.835,.04,.05,oak);
 tower.pebble(.411,1.162,3.20,.058,.058,.064,0xffca67);
 shine.disc(0,1.73,3.235,1.3,1.45,0xff8238,.27,true);
 // Right-hand annex, whose front wall sits at local z=1.5.
 for(const x of [3.35,5.65]){
  tower.block(x,1.83,1.526,1.26,1.51,.14,rim);
  glass.block(x,1.83,1.61,1.042,1.287,.04,0xffdf86);
  tower.block(x,1.83,1.66,.078,1.31,.07,oak);
  tower.block(x,1.83,1.66,1.085,.07,.07,oak);
  tower.block(x,1.105,1.67,1.55,.15,.29,honey);
  shine.disc(x,1.85,1.84,1.75,1.94,0xff9940,.32,true);
 }
 // Two inset windows on the sixteen-sided lower drum. A timber and copper
 // cornice catches the moon along the roof line.
 for(const s of [-1,1]){
  const yaw=.59*s,si=Math.sin(yaw),co=Math.cos(yaw);
  const pane=(u:number,y:number,r:number,w:number,h:number,d:number,c:number,g=tower)=>
   g.block(si*r+co*u,y,co*r-si*u,w,h,d,c,yaw);
  pane(0,3.23,2.748,1.12,1.59,.16,oak);
  pane(0,3.23,2.851,.925,1.396,.04,0xffde8b,glass);
  pane(0,3.23,2.89,.078,1.41,.062,honey);pane(0,3.25,2.89,.938,.066,.061,honey);
  pane(0,2.45,2.876,1.36,.151,.31,honey);pane(0,4,2.795,1.228,.133,.312,0x416177);
  shine.disc(si*2.98,3.22,co*2.98,1.58,1.75,0xff9b3b,.29,true);
 }
 for(const [r,y,thick,c] of [[2.625,5,.12,honey],[2.64,4.84,.055,cream],[3.275,8.52,.102,0xc08543],[3.28,8.46,.031,cream]]){
  for(let i=0;i<16;i++){
   const p=(k:number):P=>[r*Math.cos(k*tau/16),y,r*Math.sin(k*tau/16)];
   tower.rod(p(i),p(i+1),thick,c,5);
  }
 }
 // The cap overhangs the old blade plane. Extend the axle to clear that cap.
 tower.rod([0,7.2,2.74],[0,7.2,3.56],.253,oak,10);
 for(let k=0;k<4;k++){
  const ca=Math.cos(k*tau/4),sa=Math.sin(k*tau/4);
  const p=(x:number,y:number,z:number):P=>[ca*x-sa*y,sa*x+ca*y,z];
  canvas.rod(p(0,.24,.121),p(0,6.2,.121),.081,honey,6,.054);
  canvas.rod(p(1.08,.62,.044),p(1.08,6,.044),.038,oak,5);
  for(let i=0;i<7;i++){
   const y=.62+.89*i;
   canvas.rod(p(0,y,.102),p(1.105,y,.044),i===6?.055:.024,i===6?0xffc77b:0xcc9657,5);
  }
 }
 canvas.rod([0,0,.06],[0,0,.278],.36,0xaa6032,12,.32);
 canvas.rod([0,0,.275],[0,0,.348],.203,0xffcd7b,10,.12);
}
