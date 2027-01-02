/* A chalked cutting cloth and a shallow herringbone basket.
 * Touch changes the nap of real strips in table coordinates. A new
 * finger never inherits a wet mark and cancellation restores the exact
 * dry buffers, including the height at the selvedge. */
(function(W){
'use strict';
const {sin,cos,abs,hypot,min,max,floor,sqrt,pow,PI,exp,sign}=Math,T=2*PI;
const {tint,mix,clip}=W,{value,slab,ease}=W.breakfast;
const span=4.165,r=.629;
function brush(s,bay){
 const N=14,X=new Float32Array(N),Z=new Float32Array(N),age=new Float64Array(N);
 let count=0,head=0,drop=-11;
 const dwell=bay?1.134:.892,r2=bay?.504:.206;
 return {
  held:false,stamp:0,updates:0,bank:0,indent:0,
  clear(){this.held=false;count=head=0;drop=-11;this.stamp++;this.bank=this.indent=0},
  press(x,z,t){
   if(!Number.isFinite(x+z+t)||max(abs(x),abs(z))>span)return;
   if(!this.held)count=head=0;
   if(!count||(x-X[head])**2+(z-Z[head])**2>.00381){head=(head+1)%N;count=min(count+1,N)}
   X[head]=x;Z[head]=z;age[head]=t;this.held=true;this.stamp++
  },
  lift(t,ok){
   if(!ok||s.reduced)return this.clear();
   if(this.held){this.held=false;this.stamp++;drop=t}
  },
  changing(t){return !!count&&!this.held&&t<drop+dwell},
  pulsing(t){return this.held&&t<age[head]+dwell},
  write(g,p,c,t){
   const P=g.positions,C=g.colors;
   p.set(P);c.set(C);this.bank=this.indent=0;
   if(!count)return false;
   const free=this.held?0:max(0,t-drop);
   if(free>=dwell){count=0;return false}
   const fX=X[head],fZ=Z[head],lift=this.held?1:exp(-free*(bay?9.7:15.31))*cos(18*free);
   let xl=fX,xh=fX,zl=fZ,zh=fZ;
   for(let i=1;i<count;i++){
    const j=(head-i+N)%N;
    xl=min(xl,X[j]);xh=max(xh,X[j]);zl=min(zl,Z[j]);zh=max(zh,Z[j])
   }
   for(let v=1,k=0;v<P.length;v+=3,k+=4){
    const x=P[v-1],z=P[v+1];
    if(x<xl-.758||x>xh+.758||z<zl-.758||z>zh+.758)continue;
    let dx=x-fX,dz=z-fZ,sq=dx*dx+dz*dz,lag=0;
    const rad=sqrt(sq);
    for(let i=1;i<count;i++){
     const j=(head-i+N)%N,h=(j+1)%N;
     const ex=X[j]-X[h],ez=Z[j]-Z[h],u=clip(((x-X[h])*ex+(z-Z[h])*ez)/max(.00001,ex*ex+ez*ez));
     const a=max(0,t-age[h]+u*(age[h]-age[j]))+free*.013;
     const rx=x-X[h]-ex*u,rz=z-Z[h]-ez*u,d=rx*rx+rz*rz+.017*a*a;
     if(d<sq){dx=rx;dz=rz;sq=d;lag=a}
    }
    if(sq>r2)continue;
    const dist=sqrt(sq),weight=1-ease(.05,dwell,max(free,lag)),dig=(1-ease(.043,.283,rad))*lift;
    const dir=.54-.42*clip((dx+dz)/max(.01,dist),-1,1);
    let bend;
    if(bay){
     // Rain sinks into the pith first. The nearest crossing flexes
     // sideways and lets a short, broken highlight escape downhill.
     const q=(x-z)*5.062+4,strip=abs(q-roundHalf(q));
     const f=clip(.5+strip*.74),wet=weight*(1-ease(.062,.362,dist*f));
     const ride=.243+.189*ease(0,.58,free+lag),ridge=1-ease(.029,.131,abs(ride-dist*f));
     const light=dir*ridge*weight;
     bend=(.026*ridge-.012*wet)*lift*(1-ease(.032,.234,lag))-.053*dig;
     c[k]=clip(C[k]*(1-.459*wet)+light*.183);
     c[k+1]=clip(C[k+1]*(1-.186*wet)+light*.251);
     c[k+2]=clip(C[k+2]+wet*.087+light*.311)
    }else{
     const dust=clip(.82+.211*sin(53.19*x+25.13*z)+.171*cos(18.9*x-37.91*z));
     const cut=weight*(1-ease(.024,.147,dist))*dust;
     const lip=1-ease(.016,.103,abs(dist-.178));
     // The tailor's chalk stays at the fingertip. The cloth rolls a
     // little farther out, past the hollow. On a held press the old
     // inner roll was mostly subtracted by the hollow itself.
     const roll=1-ease(.021,.117,abs(dist-.228));
     const ruffle=(.011+dir*.013)*roll*lift*(1-ease(.039,.12,lag));
     bend=ruffle-.063*dig;
     const stroke=clip(.929*cut+.209*lip*weight*dir*dust);
     c[k]=clip(C[k]+(.995-C[k])*stroke);
     c[k+1]=clip(C[k+1]+(.986-C[k+1])*stroke);
     c[k+2]=clip(C[k+2]+(.873-C[k+2])*stroke)
    }
    if(!s.reduced)p[v]=P[v]+bend;
    this.bank=max(this.bank,p[v]-P[v]);this.indent=max(this.indent,P[v]-p[v])
   }
   return true
  }
 }
}
function roundHalf(t){return floor(t)+.5}
function swatch(x,z,bay){
 const edge=max(abs(x),abs(z));
 const cx=max(0,abs(x)+r-span),cz=max(0,abs(z)+r-span);
 if(cx&&cz){
  const q=max(cx,cz)/hypot(cx,cz);
  x+=(q-1)*cx*sign(x);z+=(q-1)*cz*sign(z)
 }
 const u=value(x*.627+1.27,z*.608),v=value((x-z)*.89,(x+z)*1.541);
 const fade=ease(3.455,4.178,edge),shade=1-(bay?.167:.095)*fade*fade;
 if(bay){
  const sun=.42*u+.21*v+.131*cos(.545*x-.924*z)+.211;
  const tone=mix(0xbc8a54,0xfde4ac,sun);
  const fleck=sin(15.91*(x-z))*sin(15.91*(x+z));
  return [x,.006*fleck+.012*fade,z,tint(tone,shade*(1+.029*fleck))]
 }
 const slate=mix(0x4c797a,0x85b4af,.419*u+.257*v+.19+.093*sin(x*.884+z*.663));
 return [x,-.007*fade,z,tint(slate,shade)]
}
// Walk by distance rather than by angle. A binding pulled around a
// corner keeps the same pitch as the binding on the long edge.
const leg=2*(span-r),turn=.5*PI*r,side=leg+turn;
function edge(u,h,d,c){
 const e=u*4,k=floor(e)%4,a=(e-floor(e))*side;
 const x=span-r,b=clip((a-leg)/r,0,PI*.5),i=sin(b),j=cos(b);
 const X=a<=leg?-x+a:x+(r+d)*i,Z=-x-(r+d)*j;
 return k===0?[X,h,Z,c]:k===1?[-Z,h,X,c]:k===2?[-X,h,-Z,c]:[Z,h,-X,c]
}
function* surface(o,bay){
 const {part}=o;
 const cloth=part(bay?'象湾 · 可沾水的竹席':'伞院 · 剪裁用的蜡布');
 cloth.handwork=cloth.noSolar=true;
 yield* cloth.sheets(108,108,(u,v)=>swatch((u*2-1)*span,(v*2-1)*span,bay));
 const g=part(bay?'象湾 · 黄篾封边':'伞院 · 黄梨木裁案');
 const beam=bay?0x754234:0x955331,top=bay?0xd7985b:0xe69954,low=bay?0x4d3325:0x603420;
 const radius=r+(bay?.041:.086);
 slab(g,0,-.342,0,8.444,.211,8.444,radius,beam,top,low,.038,8);
 if(bay){
  // The seal holds the end strips. A pair of rods runs inside the
  // binding so every knot has two separate points of return.
  const rim=part('象湾 · 两匝压篾');
  const cut=[[.001,-.026,0x73533a],[.022,.017,0xaa8255],[.075,.087,top],
    [.096,.125,0xc38347],[.119,.151,0xc5793a],[.202,.123,0x9a5d31],
    [.19,-.107,beam],[.062,-.294,low],[-.124,-.281,low]];
  rim.patch(164,cut.length-1,(u,v,i,j)=>{
   const [d,y,c]=cut[j];return edge(u,y,d-.042,tint(c,.963+.063*sin(T*u*52)))
  });
  for(const h of [.053,.174]){
   const c=h>.1?0xc98a48:0xd6a161;
   rim.patch(168,9,(u,v)=>edge(u,.122+.069*sin(T*v),h+.061*cos(T*v),
     tint(c,.96+.181*sin(T*v)-.098*cos(T*v)+.033*sin(T*u*34))));
   yield
  }
  const braid=part('象湾 · 扎紧的藤芯');
  for(let j=0;j<44;j++){
   const blue=(j%11)<2;
   for(let l=0;l<(blue?4:2);l++){
    const a=(j+.151)/44+.00126*l,c=blue?0x477869:0xecc689;
    braid.patch(2,16,(u,v)=>{
     const b=T*v,h=.122+.089*sin(b),w=.113+.146*cos(b);
     return edge(a+u*.00131+v*.00119,h,w,tint(c,.879+.184*sin(b)+.068*u))
    })
   }
  }
 }else{
  const m=part('伞院 · 卷起的布边');
  const cut=[[-.025,-.021,beam],[-.019,.011,top],[.056,.049,top],[.163,.051,top],
    [.195,.032,top],[.213,.002,beam],[.219,-.19,beam],[.169,-.28,low],[.037,-.275,low]];
  m.patch(164,cut.length-1,(u,v,i,j)=>{
   const [d,y,c]=cut[j];
   return edge(u,y,d,tint(c,.965+.031*sin(247.18*d)+.049*cos(u*T*15)))
  });
  // Cloth returns underneath, with room for the thread above the seam.
  m.patch(164,6,(u,v)=>{
   const a=PI*v,curve=sin(a);
   return edge(u,-.019+.029*curve,-.031+.046*v,tint(0x719e95,.727+.287*curve))
  });
  const tie=part('伞院 · 两层疏缝线');
  for(let j=0;j<152;j++){
   const a=j/152;
   tie.patch(3,1,(u,v)=>edge(a+.00362*u,.006+.009*sin(PI*u),-.105+.021*v,
    tint(j%38<2?0xf1bc67:0xa0beb1,.896+.119*sin(PI*u))))
  }
 }
 yield
}
W.warmRain=Object.freeze({brush,surface,swatch,edge});
})(window.WindSpace);
