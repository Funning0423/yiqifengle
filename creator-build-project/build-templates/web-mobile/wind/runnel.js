/* The caught drop travels over the board that the player actually sees
 * after cascades. Its motion never scans or changes the save, or guesses
 * the next color. The clear frame carries the ordered path of this wave. */
(function(W){
'use strict';
const {max,min,cos,sin,sqrt,hypot,PI,abs,round}=Math;
const {clip,mix}=W,{ease}=W.breakfast;
const steps=52,sides=10,T=PI*2;
function course(cells,table,before){
 const n=cells.length-1,at=i=>table[cells[i]];
 const banks=[];
 for(let i=0;i<=n;i++){
  if(before?.[cells[i]]?.post!=='cart')continue;
  const a=at(max(0,i-1)),b=at(min(n,i+1)),l=hypot(b[2]-a[2],b[0]-a[0]);
  banks.push({index:i,dx:(b[2]-a[2])*.411/l,dz:(a[0]-b[0])*.411/l})
 }
 // The two tangents meet on the sides of the same cut corner. The
 // current passes within .075 metres of the tile at a right angle.
 function path(t,out){
  t=clip(t,0,n);
  const k=round(t),q=t-k,d=.207;
  const b=at(k),a=at(max(0,k-1)),c=at(min(k+1,n));
  const i=k?b[0]-a[0]:c[0]-b[0],j=k?b[2]-a[2]:c[2]-b[2];
  const u=k===n?i:c[0]-b[0],v=k===n?j:c[2]-b[2];
  const f=clip(.5+.5*q/d),lift=q>d?q:d*f*f;
  const x=i+(u-i)*f,z=j+(v-j)*f,r=1/hypot(x,z);
  out[0]=b[0]+i*q+(u-i)*lift;out[1]=b[1];out[2]=b[2]+j*q+(v-j)*lift;
  // The two delivery rails can meet the falling water. Roll it over
  // the raised binding on the bankward side. The vertex and tangent
  // both come back to the original groove outside the occupied cell.
  let dx=x,dz=z,bank=0;
  for(const j of banks){
   const u=(t-j.index)/.94;
   if(abs(u)>=1)continue;
   const x=.5+.5*cos(PI*u),d=-.5*PI/.94*sin(PI*u);
   out[0]+=j.dx*x;out[2]+=j.dz*x;
   out[1]+=.43*(2*x-x*x);
   dx+=j.dx*d;dz+=j.dz*d;
   bank=max(bank,x)
  }
  const mag=banks.length?1/hypot(dx,dz):r;
  out[3]=dx*mag;out[4]=dz*mag;out[5]=bank;
  return out
 }
 // An activated stripe can clear pieces off the channel as well.
 // Its splash follows the nearest hit on this exact route.
 const rank=new Float32Array(49);
 for(let h=0;h<49;h++){
  const a=table[h];
  let k=0,best=Infinity;
  for(let j=0;j<=n;j++){
   const other=at(j),q=hypot(a[0]-other[0],a[2]-other[2]);
   if(q<best){best=q;k=j}
  }
  rank[h]=min(.73,.028+.646*k/n+min(.076,.032*best))
 }
 return {n,path,rank,ms:627+39*n}
}
function install(o,table){
 const {s}=o,here=new Float64Array(6);
 let step=0,lane=null,key=0;
 const g=o.part('接住第三滴雨',false,node=>{
  const show=lane!==null&&step>0&&step<1;
  if(node.active!==show)node.active=show
 });
 // A small rounded ridge catches the reflection of the open sky. Vary
 // its height down the length, rather than drawing a luminous arrow.
 g.patch(sides,steps,(v,u)=>{
  const a=T*v;
  return [0,0,0,mix(0x258daa,0xe3f7ec,.09+.54*clip(sin(a)-.7*cos(a))+.33*clip(1-abs(v-.327)*18))]
 });
 const bead=g.positions.length;
 g.ball(0,0,0,.145,.164,.145,0x64c5ce,12,9);
 g.ball(-.047,.089,.087,.039,.035,.031,0xfffeed,7,4);
 g.noSolar=true;
 g.flex={bounds:[[-3.54,-.07,-3.54],[3.54,1.241,3.54]],frame(){return key},
  paint(p){
   if(!lane||!step||step>=1)return;
   const {path,n}=lane;
   const head=n*clip((step-.073)/.646),tail=n*clip((step-.327)/.657);
   const width=(head===tail?0:1)*sin(PI*step)**.342;
   for(let j=0,b=0;j<=steps;j++){
    const u=j/steps,d=(head-tail)*u+tail;
    path(d,here);
    const r=width*(1-.514*here[5])*(.102+.031*cos(4.766*d-11.65*step)+.049*u)*sqrt(4*u*(1-u));
    for(let i=0;i<=sides;i++){
     const a=i*T/sides,h=r*cos(a);
     p[b++]=here[0]-h*here[4];
     p[b++]=here[1]+.079+r*.474*sin(a);
     p[b++]=here[2]+h*here[3]
    }
   }
   path(head,here);
   const f=ease(0,.103,step)*(1-ease(.761,.969,step));
   const y=here[1]+.109+f*(.177+.102*cos(T*head)+.208*(1-ease(.05,.18,step)));
   for(let k=bead;k<p.length;k+=3){
    p[k]=here[0]+f*g.positions[k];
    p[k+1]=y+f*g.positions[k+1];
    p[k+2]=here[2]+f*g.positions[k+2]
   }
  }};
 const flow=s.rill={
  uses:0,traces:0,clear(){if(!lane)return;step=0;lane=null;key++},
  start(wave,before){
   if(s.reduced||wave.kind!=='rain-run')return null;
   const event=wave.effects?.find(e=>e.kind==='rain-run');
   if(!event?.cells?.length||event.cells.length<2)return null;
   const route=lane=course(event.cells,table,before);
   step=0;key++;flow.uses++;
   return {ms:route.ms,draw(t){step=t;key++;flow.traces++},
    fall(i,t){return clip((t-route.rank[i])/.244)}}
  }
 };
 return flow
}
W.runnel=Object.freeze({course,install});
})(window.WindSpace);
