/* A thumb parts the nap of the worktable, or brushes the stems in a
 * seed bed. The same hand can be cancelled without committing a move.
 * Keep a very short polyline in world space, with no per-draw objects. */
(function(W){
'use strict';
const {min,max,abs,hypot,floor,sin,cos,sqrt,PI}=Math;
const {clip,tint,mix,noise}=W,{ease,value}=W.breakfast;
function brush(s,cloth){
 const n=14,xx=new Float32Array(n),zz=new Float32Array(n),when=new Float64Array(n);
 let head=0,length=0,end=-8;
 const decay=cloth?.73:.56;
 return {
  held:false,stamp:0,bank:0,indent:0,updates:0,
  clear(){length=0;end=-8;this.stamp++;this.held=false},
  press(x,z,t){
   if(max(abs(x),abs(z))>4.176||!Number.isFinite(x+z+t))return;
   if(!this.held)head=length=0;
   if(!length||hypot(xx[head]-x,zz[head]-z)>.059){
    head=(head+1)%n;length=min(n,length+1)
   }
   xx[head]=x;zz[head]=z;when[head]=t;this.held=true;this.stamp++
  },
  lift(t,ok){
   if(!ok||s.reduced){this.clear();return}
   if(!this.held)return;
   this.held=false;this.stamp++;end=t
  },
  changing(t){return length>0&&!this.held&&t-end<decay},
  pulsing(t){return length>1&&this.held&&t-when[head]<decay},
  write(g,p,c,t){
   p.set(g.positions);c.set(g.colors);this.indent=this.bank=0;
   if(!length)return false;
   const a=this.held?1:1-ease(0,decay,t-end);
   if(!a){length=0;return false}
   const tx=xx[head],tz=zz[head];
   let x0=tx,x1=tx,z0=tz,z1=tz;
   for(let j=1;j<length;j++){
    const k=(head+n-j)%n;
    x0=min(x0,xx[k]);x1=max(x1,xx[k]);z0=min(z0,zz[k]);z1=max(z1,zz[k])
   }
   for(let i=0,k=0;i<p.length;i+=3,k+=4){
    const x=p[i],z=p[i+2];
    if(x<x0-.58||x>x1+.58||z<z0-.58||z>z1+.58)continue;
    let dx=x-tx,dz=z-tz,best=dx*dx+dz*dz,old=0,across=0;
    for(let j=1;j<length;j++){
     const l=(head+n-j)%n,m=(l+1)%n;
     const ux=xx[l]-xx[m],uz=zz[l]-zz[m],h=ux*ux+uz*uz;
     const weight=clip(((x-xx[m])*ux+(z-zz[m])*uz)/max(.00001,h));
     const u=x-xx[m]-ux*weight,v=z-zz[m]-uz*weight;
     const age=max(0,t-(when[m]+(when[l]-when[m])*weight));
     const d=u*u+v*v+.116*age*age;
     if(d<best){best=d;dx=u;dz=v;old=age;across=ux/sqrt(max(.00001,h))}
    }
    if(best>.268)continue;
    const age=clip(old/decay),r=sqrt(best);
    const pressure=a*(1-ease(.13,1,age)),touch=pressure*(1-ease(.039,cloth?.301:.258,r));
    const edge=pressure*(1-ease(.004,.131,abs(.32-r)));
    const slip=cloth?across*.132:.04;
    // The tacks are outside every touch centre. Keep the seam pinned
    // even if a finger slides over the edge of the table.
    const free=cloth?1-ease(3.754,4.052,max(abs(x),abs(z))):1;
    const bend=(s.reduced?0:free)*((cloth?.009:.028)*edge-(cloth?.033:.051)*touch);
    this.indent=max(this.indent,-bend);this.bank=max(this.bank,bend);
    const shine=edge*(cloth?.077:.204)*(1-.883*dz)+touch*slip;
    for(let b=0;b<3;b++)c[k+b]=clip(c[k+b]*(1+shine-touch*(cloth?.165:.273))+touch*(b===2?.042:.003));
    p[i+1]+=bend;
    // A blade springs back from its root. The pile of the felt stays flat.
    if(!cloth&&p[i+1]>bend+.014){
     p[i]+=.049*edge+.018*touch;p[i+2]+=.152*edge*dz
    }
   }
   return true
  }
 }
}
// A square top and four widening borders have exactly shared edges.
// The field's colour, relief and planted pattern all cross this join.
function* patch(o,cloth,at){
 const g=o.part(cloth?'报时屋 · 磨旧的绿绒':'花钟 · 露水沾到手上');
 g.handwork=true;
 const N=100,h=4.25,side=2*h/N;
 yield* g.sheets(N,N,(u,v,i,j)=>at(i*side-h,j*side-h));
 return g
}
W.hourField=Object.freeze({brush,patch})
})(window.WindSpace);
