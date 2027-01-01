/* The walk is one long bank, laid in broken bond from the bend
 * to the gate office. Wet fingerprints darken the porous side of the
 * bricks first. No second plane, projected sprite or painted grid. */
(function(W){
'use strict';
const {sin,cos,min,max,hypot,abs}=Math;
const {mix,tint,random,clip}=W,{value,ease}=W.breakfast;
const front=-4.117,back=6.376,half=6.768,clay=0x945a45;
function chalk(s){
 let tail=[],start=0,now=null;
 return {updates:0,stamp:0,held:false,indent:0,bank:0,spread:0,returning:0,
  clear(){tail=[];now=null;this.stamp++;this.held=false;this.indent=this.bank=this.spread=0},
  press(x,z,t){
   if(!Number.isFinite(x+z+t)||max(abs(x),abs(z))>3.98)return;
   if(!this.held){this.clear();this.held=true}
   if(now&&!s.reduced){
    const n=max(1,Math.ceil(hypot(x-now.x,z-now.z)*5.5));
    for(let i=0;i<n;i++)tail.push({x:now.x+(x-now.x)*i/n,z:now.z+(z-now.z)*i/n,t});
    if(tail.length>9)tail.splice(0,tail.length-9)
   }
   now={x,z,t};this.stamp++
  },
  lift(t,accept){
   if(!accept||s.reduced)return this.clear();
   if(!this.held)return;
   this.held=false;this.stamp++;start=t
  },
  pulsing(t){return this.held&&!s.reduced&&t-now.t<.849},
  changing(t){return !!now&&!this.held&&t-start<.856},
  write(g,p,c,t){
   p.set(g.positions);c.set(g.colors);
   this.indent=this.bank=this.spread=0;
   if(!now)return false;
   if(!this.held&&!this.changing(t)){this.clear();return false}
   tail=tail.filter(q=>t-q.t<.741);
   const R=this.held?1:1-ease(.032,.856,t-start);
   const d0=s.reduced?.628:Math.min(.656,t-now.t);
   const cap=.297+.247*ease(.02,.598,d0),wave=.234+.349*ease(.05,.611,d0);
   for(let i=0,j=0;i<p.length;i+=3,j+=4){
    const x=p[i],z=p[i+2],u=x-now.x,v=z-now.z;
    if(abs(u)>2.5||abs(v)>2.5)continue;
    const d=hypot(u,v);
    const stain0=1-ease(cap-.217,cap+.093,d);
    let stain=stain0*R;
    for(const q of tail){
     const a=x-q.x,b=z-q.z,sq=a*a+b*b;
     if(sq<.241)stain=max(stain,(1-ease(.009,.218,sq))*(1-ease(.006,.74,t-q.t))*.873)
    }
    if(!stain&&d>.711)continue;
    const edge=s.reduced?0:(1-ease(.018,.123,abs(d-wave)))*(1-ease(.256,.628,d0))*
     (.583-.416*clip((u+v)*2+.4))*R;
    if(!stain&&!edge)continue;
    const absorb=stain*clip(.998-.461*c[j+2]);
    const glint=(.12+.21*edge)*edge;
    c[j]=clip(c[j]-.39*absorb+glint);
    c[j+1]=clip(c[j+1]-.182*absorb+glint);
    c[j+2]=clip(c[j+2]+.089*absorb+glint);
    // At most a thin film above the rigid walk. Drain back to the
    // original height rather than deforming the brick with the finger.
    if(!s.reduced)p[i+1]+=.0042*edge;
    this.bank=max(this.bank,absorb);this.spread=max(this.spread,edge)
   }
   return true
  }}
}
function* towpath(o){
 const {s,part,shift}=o,rs=random(20481);
 const flat=part('水梯 · 微湿的陶砖路'),rim=part('水梯 · 砖与青石交界');
 const base=shift(0xe5b77d,0xf6ca8b),pale=shift(0xf0d3a9,0xf6dfb3);
 const soft=mix(pale,0xd5a98a,.359);
 const rows=16,w=1.488,h=(back-front)/rows;
 flat.handwork=true;s.prints=chalk(s);
 const under=(x,z)=>{
  const raw=value(.487*x,.694*z);
  const c=mix(base,pale,.201+.5*raw+.188*sin(.464*x-.997*z));
  const cool=clip(.053+.193*ease(2.643,5.68,max(abs(x),abs(z)))+.096*value(x*1.132,z*1.842));
  return mix(c,0x6e7467,cool)
 };
 // Sample in the same coordinate system as the tokens. Fine internal
 // grout stops under the bevel of the next brick.
 for(let j=0;j<rows;j++){
  if(!(j%2))yield;
  const z=front+j*h;
  let left=-half;
  while(left<half){
   const l=left;
   let r=min(half,l+w*((l===-half&&j%2)?.55:.972+.1*rs()));
   if(half-r<.272)r=half;
   const n=max(6,Math.ceil((r-l)*7.423));
   const dye=.979+.038*rs();
   flat.patch(n,6,(u,v,a,b)=>{
    const x=l+(r-l)*u,q=z+h*v;
    const e=min(a,n-a,b,6-b);
    const tone=mix(under(x,q),soft,.142*rs());
    const acid=.017*value(x*5.316,q*6.432)-.009;
    const tintLevel=dye+(e===0?-.038:e===1?.014:0)+acid;
    return [x,e===0?-.013:-.0034+.0016*cos(7*x+.671*q),q,tint(tone,tintLevel)]
   });
   left=r
  }
 }
 const t=(back+front)*.5;
 rim.box(0,-.437,t,2*half,.804,back-front,clay);
 for(const side of [-1,1]){
  for(let i=0;i<15;i++){
   const p=front+(i+.5)*(back-front)/15;
   rim.box(side*(half+.164),-.194,p,.351,.49,(back-front)/15-.013,i%2?0xc0b18e:0xceb993)
  }
 }
 for(let j=0;j<15;j++){
  const x=(j-7)*2*half/15;
  rim.box(x,-.476,back+.047,2*half/15-.016,1.071,.247,0xa0694e);
  rim.box(x,.023,back+.092,2*half/15-.006,.164,.374,0xd7bf98)
 }
 W.brushSurface(rim,'plank',.419)
}
W.towpath=Object.freeze({towpath,chalk,front,back,half});
})(window.WindSpace);
