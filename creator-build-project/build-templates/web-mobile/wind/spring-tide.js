/* Shallow ripples carry a finite impulse from a finger or falling piece.
 * The flux across each wet edge is read by both neighbours; edges next
 * to dry limestone are closed. No wave steps or uploads when at rest. */
(function(W){
'use strict';
const {min,max,abs,sqrt,hypot,exp,round,floor}=Math;
const {clip}=W,{ease}=W.breakfast,R=W.springRock;
const N=128,L=N*N,cell=12/N,dt=1/54,half=(N-1)/2;
function tide(active,upload){
 const data=new Uint8Array(active?4*L:4);
 const still=()=>{data.fill(128);upload(data)};
 still();
 if(!active)return {advance(){},clear(){},excite(){return false}};
 let h=new Float32Array(L),past=new Float32Array(L);
 const east=new Float32Array(L),south=new Float32Array(L),damp=new Float32Array(L),alive=[];
 const speed=new Float32Array(L);
 for(let i=1;i<N-1;i++)for(let j=1;j<N-1;j++){
  const x=(i-half)*cell,z=(j-half)*cell,id=j*N+i;
  const shore=R.inset(R.main,x,z);
  if(shore<.007)continue;
  const m=clip(R.bed(x,z,R.main,shore));
  speed[id]=.119+.269*m;damp[id]=.966+.011*m-.021*(1-ease(.04,.273,shore));
  alive.push(id)
 }
 const edge=(x,y)=>x>0&&y>0?2*x*y/(x+y):0;
 for(const i of alive){
  east[i]=edge(speed[i],speed[i+1]);
  south[i]=edge(speed[i],speed[i+N])
 }
 let running=false,last=-10,energyAt=-10,debt=0,bx=-30,bz=-30,when=-10;
 function strike(x,z,w){
  const ix=x/cell+half,iz=z/cell+half;
  let count=0,d=0;
  // Subtract the *wet* mean. A note hit on the rim must not pour
  // any extra water into the basin.
  for(let j=round(iz)-5;j<=round(iz)+5;j++)for(let i=round(ix)-5;i<=round(ix)+5;i++){
   const k=i+j*N,s=((ix-i)**2+(iz-j)**2)*.19;
   if(!damp[k]||s>4.9)continue;
   d+=(s-1)*exp(-s);count++
  }
  if(!count)return;
  const bias=d/count;
  for(let j=round(iz)-5;j<=round(iz)+5;j++)for(let i=round(ix)-5;i<=round(ix)+5;i++){
   const k=i+j*N,s=((ix-i)**2+(iz-j)**2)*.19;
   if(!damp[k]||s>4.9)continue;
   const q=w*((s-1)*exp(-s)-bias);
   h[k]=clip(h[k]+q,-.728,.728);
   past[k]=clip(past[k]+.69*q,-.759,.759)
  }
 }
 function excite(x,z,force,t,trail=false){
  if(!Number.isFinite(x+z+t+force)||max(abs(x),abs(z))>5.77||R.inset(R.main,x,z)<.01)return false;
  const gap=hypot(x-bx,z-bz),age=t-when;
  if(trail&&age<.029&&gap<.085)return false;
  const n=trail&&gap<1.076&&age<.16?max(1,Math.ceil(gap/.144)):1;
  for(let i=0;i<n;i++){
   const q=i/n;
   strike(x+(bx-x)*q,z+(bz-z)*q,clip(force,0,.57)/sqrt(n))
  }
  if(!running){running=true;last=t;debt=0}
  bx=x;bz=z;when=energyAt=t;return true
 }
 function clear(){
  if(running){h.fill(0);past.fill(0);still()}
  running=false;last=when=energyAt=-10;debt=0;bx=bz=-30
 }
 function advance(t){
  if(!running||!Number.isFinite(t))return;
  const age=t-energyAt;
  if(age>2.622){clear();return}
  debt+=clip(t-last,0,.084);last=t;
  if(debt<dt)return;
  while(debt>=dt){
   debt-=dt;
   for(let k=0;k<alive.length;k++){
    const i=alive[k],a=h[i],v=a-past[i];
    const force=east[i]*(h[i+1]-a)+east[i-1]*(h[i-1]-a)+south[i]*(h[i+N]-a)+south[i-N]*(h[i-N]-a);
    past[i]=max(-.923,min(.923,a+damp[i]*v+force))
   }
   const swap=h;h=past;past=swap
  }
  const f=1-ease(1.748,2.622,age);
  const byte=x=>max(0,min(255,128+round(x*f)));
  for(let k=0;k<alive.length;k++){
   const i=alive[k],o=i*4,a=h[i];
   const l=east[i-1]?h[i-1]:a,r=east[i]?h[i+1]:a,b=south[i-N]?h[i-N]:a,d=south[i]?h[i+N]:a;
   data[o]=byte((l-r)*461);data[o+1]=byte((b-d)*461);
   data[o+2]=byte(a*319);data[o+3]=byte((4*a-l-r-b-d)*437)
  }
  upload(data)
 }
 return {advance,excite,clear}
}
W.springTide=Object.freeze({tide,N,cell,dt});
})(window.WindSpace);
