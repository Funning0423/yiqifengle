/* Pressed beeswax and wet warp. The field is a continuous flexible
 * sheet. Only one brush is alive. Its short tail is in table metres,
 * so reversing a swipe across the board doesn't leave a second cursor. */
(function(W){
'use strict';
const {PI,sin,cos,abs,min,max,hypot,exp,sqrt}=Math,T=2*PI;
const {tint,clip,mix}=W,{ease,value,slab}=W.breakfast;
const span=4.176;
function brush(s,dyed){
 const count=12,X=new Float32Array(count),Z=new Float32Array(count),when=new Float64Array(count);
 const dwell=dyed?1.267:.648;
 let first=0,len=0,drop=-4;
 return {
  held:false,stamp:0,updates:0,bank:0,indent:0,
  clear(){this.held=false;len=first=0;this.stamp++;this.bank=this.indent=0},
  press(x,z,t){
   if(!Number.isFinite(x+z+t)||max(abs(x),abs(z))>span)return;
   if(!this.held)first=len=0;
   if(!len||(x-X[first])**2+(z-Z[first])**2>.0056){
    first=(first+1)%count;len=min(count,len+1)
   }
   X[first]=x;Z[first]=z;when[first]=t;this.held=true;this.stamp++
  },
  lift(t,ok){
   if(!ok||s.reduced){this.clear();return}
   if(this.held){this.held=false;this.stamp++;drop=t}
  },
  changing(t){return !!len&&!this.held&&t<drop+dwell},
  pulsing(t){return this.held&&t<when[first]+dwell},
  write(g,p,c,t){
   const P=g.positions,C=g.colors;
   p.set(P);c.set(C);this.bank=this.indent=0;
   if(!len)return false;
   const free=this.held?0:max(0,t-drop),damp=1-ease(.052,dwell,free);
   if(!damp){len=0;return false}
   const x=X[first],z=Z[first];
   let xl=x,xr=x,zl=z,zr=z;
   for(let i=1;i<len;i++){
    const j=(first-i+count)%count;
    xl=min(xl,X[j]);xr=max(xr,X[j]);zl=min(zl,Z[j]);zr=max(zr,Z[j])
   }
   const bounce=this.held?0:dyed?exp(-9.7*free):exp(-9.1*free)*cos(18.64*free);
   for(let v=1,b=0;v<p.length;v+=3,b+=4){
    const px=P[v-1],pz=P[v+1];
    if(px<xl-.69||px>xr+.69||pz<zl-.69||pz>zr+.69)continue;
    let dx=px-x,dz=pz-z;
    const finger=sqrt(dx*dx+dz*dz);
    let rr=finger*finger,age=0;
    for(let i=1;i<len;i++){
     const j=(first-i+count)%count,k=(j+1)%count;
     const ax=X[j]-X[k],az=Z[j]-Z[k];
     const q=clip(((px-X[k])*ax+(pz-Z[k])*az)/max(.00001,ax*ax+az*az));
     const hx=px-X[k]-ax*q,hz=pz-Z[k]-az*q;
     const lag=max(0,t-when[k]-(when[j]-when[k])*q);
     const d=hx*hx+hz*hz+lag*lag*(dyed?.067:.43);
     if(d<rr){rr=d;dx=hx;dz=hz;age=lag}
    }
    if(rr>.478)continue;
    const rad=sqrt(rr);
    // Cloth wicks noticeably further along its warp. A thin, rounded
    // meniscus on warm wax rolls back after release, with no hard ring.
    const pull=1-ease(.056,.273,finger);
    const q=dyed?hypot(dx*1.089,dz*(.906-.366*ease(0,.37,age+free))):rad;
    const edge=1-ease(.017,.144,abs((dyed?.29:.317)-rad));
    const pressure=(this.held?1:bounce)*(1-ease(.01,.33,age));
    const wet=dyed?(1-ease(.021,.318+.129*ease(0,.479,age+free),q))*
       (.88+.12*sin(69.37*px+1.19*sin(5.65*pz))):1-ease(.083,.275,rad);
    const stain=damp*(1-ease(.18,dwell,age))*wet;
    const sink=dyed?.048:.058,lip=dyed?.017:.028;
    const dy=s.reduced?0:pressure*(lip*edge-.012*wet)-sink*pull*(this.held?1:bounce);
    this.indent=max(this.indent,-dy);this.bank=max(this.bank,dy);
    const glint=max(0,pressure)*edge*clip(.61-1.68*(dx+dz));
    if(dyed){
     c[b]=clip(C[b]*(1-.365*stain)+.094*glint);
     c[b+1]=clip(C[b+1]*(1-.211*stain)+.143*glint);
     c[b+2]=clip(C[b+2]*(1-.113*stain)+.153*glint)
    }else{
     c[b]=clip(C[b]*(1-.083*stain)+.186*glint);
     c[b+1]=clip(C[b+1]*(1-.247*stain)+.255*glint);
     c[b+2]=clip(C[b+2]*(1-.381*stain)+.246*glint)
    }
    p[v]=P[v]+dy
   }
   return true
  }
 }
}
function swatch(x,z,dyed){
 const edge=max(abs(x),abs(z)),t=ease(2.989,4.182,edge);
 const wide=value(.747*x,1.11*z),wash=value(2.66*x,2.19*z);
 let c;
 if(dyed){
  // Indigo is strongest where threads collect at the selvage.
  const cloud=.442*wide+.087*wash+.079*sin(.85*x+1.52*z);
  c=mix(0x397492,0x80b5bf,cloud);
  c=mix(c,0x2e5679,t*.559);
  c=tint(c,1+.014*sin(x*11.1+wash)+.017*cos(4.57*x+1.99*z))
 }else{
  c=mix(0xe6a34a,0xffdfa1,.4+.35*wide+.216*wash);
  c=mix(c,0xd4873d,.42*t);
  c=tint(c,.966+.037*cos(1.773*x+z*.98))
 }
 return [x,-.006*t*t,z,c]
}
function* surface(o,dyed){
 const {s,part}=o;
 const g=part(dyed?'染花溪 · 水还在往下淌的蓝布':'蜂园 · 一页新蜡');
 g.handwork=true;g.noSolar=true;
 const n=96;
 yield* g.sheets(n,n,(u,v)=>swatch((u*2-1)*span,(v*2-1)*span,dyed));
 const frame=part(dyed?'染花溪 · 水边的绷架':'蜂园 · 枞木巢框');
 const wood=dyed?0x9c5c35:0x97502c,elm=dyed?0xd19356:0xe5a760;
 const d=dyed?0x684235:0x773e23;
 slab(frame,0,-.473,0,8.83,.345,8.741,.143,wood,elm,d,.047);
 // Recess the underside. The cap and each corner catch light, but no
 // inner slats run underneath the rows of movable objects.
 for(const sign of [-1,1]){
  const x=4.279*sign;
  slab(frame,x,-.061,0,.242,.232,8.571,.051,wood,elm,d,.032,3);
  slab(frame,x,-.294,0,.343,.387,8.684,.063,d,wood,d,.057,4);
  slab(frame,0,-.204,x,8.273,.305,.286,.047,wood,elm,d,.028,3);
  for(const z of [-3.825,3.825]){
   frame.tube([x,.169,z],[x,.183,z],.056,.044,0x9b653a,9);
   frame.tube([x,.182,z],[x,.191,z],.038,.032,0xf6c973,9)
  }
 }
 const fold=part(dyed?'染花溪 · 包住横木的布边':'蜂园 · 木榫内侧的陈蜡');
 for(const side of [-1,1]){
  for(const vertical of [true,false])fold.patch(64,5,(u,v)=>{
   const along=(u*2-1)*span,lateral=(span+.021*sin(v*PI)-.019*v)*side;
   const a=vertical?lateral:along,b=vertical?along:lateral;
   return [a,-.006-.127*v,b,mix(swatch(a,b,dyed)[3],dyed?0x193753:0xa15829,v)]
  })
 }
 // A few round pegs tie the warp. Honeycomb caps are tiny here, far
 // apart and off grid, so they don't compete with the playable pieces.
 if(dyed)for(const x of [-4.16,4.16])for(let j=0;j<6;j++){
  const z=-3.377+j*1.349;
  fold.tube([x*.981,.012,z],[x*1.037,.223,z+.026],.023,.029,0xc1ceb0,6)
 }
 yield
}
W.waxHollows=Object.freeze({brush,surface,swatch});
})(window.WindSpace);
