/* The south road. Geometry is in metres. No textures, picture planes,
 * shared tray or imported scenery. Each host surface owns its touch points.
 * Sunlight arrives from the upper left, shadows are local receiver meshes. */
(function(W){
'use strict';
const {Shape,mix,tint,random,clip,smooth,rgb,noise}=W;
const {PI,sin,cos,min,max,sqrt,pow,abs,floor,exp}=Math,TAU=PI*2;
W.locations ||= {};
const point=(x,y,z,r,a,d=r)=>[x+r*cos(a),y,z+d*sin(a)];
const smoothstep=(a,b,x)=>smooth((x-a)/(b-a));
const wave=(x,z)=>sin(x*1.5+z)*.45+cos(x*2-z*3)*.27+sin(4*x+z*5)*.15+cos(x*7-9*z)*.06;
const bell=(x,c,r)=>exp(-((x-c)**2)/(r*r));
const step=(a,b,t)=>a+(b-a)*t;
const towards=(a,b,t)=>[step(a[0],b[0],t),step(a[1],b[1],t),step(a[2],b[2],t)];
const tone=(c,k)=>tint(c,k);
function tri(g,a,b,c,C,D=C,E=C){g.indices.push(g.v(...a,C),g.v(...b,D),g.v(...c,E))}
function kite(g,x,y,z,w,d,a,c){
 const U=cos(a),V=sin(a);
 g.panel([x+w*U,y,z+w*V],[x-d*V,y,z+d*U],[x-w*U,y,z-w*V],[x+d*V,y,z-d*U],c);
}
function stroke(g,a,b,w,c){
 const x=b[0]-a[0],z=b[2]-a[2],k=w/(Math.hypot(x,z)||1),u=z*k,v=x*k;
 g.panel([a[0]+u,a[1],a[2]-v],[a[0]-u,a[1],a[2]+v],[b[0]-u,b[1],b[2]+v],[b[0]+u,b[1],b[2]-v],c)
}
function cord(g,n,fn,r,c,k=6){let p=fn(0);for(let j=1;j<=n;j++){const q=fn(j/n);g.tube(p,q,r,r,c,k);p=q}}
function scallop(g,x,y,z,w,d,h,c,a=0,n=12){
 g.patch(n,4,(u,v,i,j)=>{
  const t=u*TAU+a,s=[.44,.86,1,.84,0][j]*(.96+noise(cos(t),sin(t))*.08),l=.58+.084*j-.095*cos(t);
  return [x+w*s*cos(t),y+h*[-1,-.45,.13,.78,1][j],z+d*s*sin(t),tone(c,l)]
 });
}
function ribbon(g,x,y,z,w,h,d,c,r,n){
 const base=g.positions.length/3,points=[];
 for(let i=0;i<n;i++){
  const a=TAU*i/n,s=1+.07*(r()-.5);
  points.push([x+w*s*cos(a),y,z+d*s*sin(a)]);
 }
 for(let i=0;i<n;i++){
  let [u,v,t]=points[i],b=tone(c,.79+.15*r());
  g.v(u,v-h,t,tone(b,.74));g.v(u,v-.021,t,b);g.v(x+.933*(u-x),y,z+.933*(t-z),tone(c,1.08-.09*cos(TAU*i/n)));
 }
 const centre=g.v(x,y,z,c);
 for(let i=0;i<n;i++){const j=base+3*i,k=base+3*((i+1)%n);g.quad(j,k,k+1,j+1);g.quad(j+1,k+1,k+2,j+2);g.indices.push(k+2,j+2,centre)}
}
// Bake the contact penumbra onto the actual receiving geometry once per
// location. The depth field is scratch memory only, never a rendered texture.
// The oblique key places roof, vessel, palm and railing shadows to the right.
function wash(parts,night,dusk){
 const N=384,H=488,T=22,sx=dusk?.92:.61,sz=dusk?.55:.42;
 const depth=new Float32Array(N*H).fill(-12);
 const moving=/风吹椰枣|集市的靛绸|风里的枫树|飘动的条纹篷/;
 for(let g of parts){
  if(g.transparent||g.glows||g.animate&&!moving.test(g.name))continue;
  const p=g.positions,ids=g.indices,flat=new Float32Array(p.length);
  let a=0,b=0,d=0;
  if(g.animate)g.animate({setPosition(x,y,z){a=x;b=y;d=z},setRotationFromEuler(){}},0,{});
  for(let i=0;i<p.length;i+=3){
   const y=p[i+1]+b;
   flat[i]=N*.5+(p[i]+a+sx*y)*T;flat[i+1]=300+(p[i+2]+d+sz*y)*T;flat[i+2]=y;
  }
  for(let k=0;k<ids.length;k+=3){
   const i=ids[k]*3,j=ids[k+1]*3,l=ids[k+2]*3;
   const x=flat[i],y=flat[i+1],u=flat[j],v=flat[j+1],s=flat[l],t=flat[l+1];
   const x0=max(0,Math.ceil(min(x,u,s))),x1=min(N-1,floor(max(x,u,s))),y0=max(0,Math.ceil(min(y,v,t))),y1=min(H-1,floor(max(y,v,t)));
   if(x0>x1||y0>y1)continue;
   const div=(v-t)*(x-s)+(s-u)*(y-t);if(abs(div)<1e-6)continue;
   for(let h=y0;h<=y1;h++)for(let w=x0;w<=x1;w++){
    const A=((v-t)*(w-s)+(s-u)*(h-t))/div,B=((t-y)*(w-s)+(x-s)*(h-t))/div,C=1-A-B;
    if(A<0||B<0||C<0)continue;
    const height=A*flat[i+2]+B*flat[j+2]+C*flat[l+2],index=w+h*N;
    if(depth[index]<height)depth[index]=height;
   }
  }
 }
 function sample(x,y,z){
  const a=Math.round(N*.5+(x+sx*y)*T),b=Math.round(300+(z+sz*y)*T);
  if(a<3||b<3||a>N-4||b>H-4)return 0;
  const q=b*N+a;
  let k=0;
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
   let diff=depth[q+j*N+i]-y;
   k+=diff>.092?1:diff>.037?.38:0
  }
  return k/9;
 }
 // Interpolate the broad gradients; add samples to long triangles only where
 // their shadow changes. Shared edge midpoints are reused.
 for(const g of parts){
  if(g.animate||g.transparent||g.glows)continue;
  const p=g.positions,C=g.colors,L=g.indices,mid=new Map(),out=[],factor=[];
  const base=p.length/3;
  const test=i=>sample(p[i*3],p[i*3+1],p[i*3+2]);
  for(let i=0;i<base;i++)factor.push(test(i));
  function middle(a,b){
   const k=min(a,b)*1000000+max(a,b);
   let v=mid.get(k);if(v!=null)return v;
   v=p.length/3;
   for(let i=0;i<3;i++)p.push(.5*(p[3*a+i]+p[3*b+i]));
   for(let i=0;i<4;i++)C.push(.5*(C[4*a+i]+C[4*b+i]));
   mid.set(k,v);factor.push(test(v));return v;
  }
  function emit(a,b,c,steps){
   const A=3*a,B=3*b,D=3*c;
   const x=(p[A]+p[B]+p[D])/3,y=(p[A+1]+p[B+1]+p[D+1])/3,z=(p[A+2]+p[B+2]+p[D+2])/3;
   if(steps&&p.length/3<base+7200&&abs(x)<6.1&&z>-10.4&&z<6.82&&y> -1.205){
    const extent=max(abs(x-p[A]),abs(x-p[B]),abs(x-p[D]),abs(z-p[A+2]),abs(z-p[B+2]),abs(z-p[D+2]));
    if(extent>.122){
     const low=min(factor[a],factor[b],factor[c]),high=max(factor[a],factor[b],factor[c]);
     if(extent>.36||high-low>.203||abs(sample(x,y,z)-low)>.198){
      const i=middle(a,b),j=middle(b,c),k=middle(c,a);
      emit(a,i,k,steps-1);emit(i,b,j,steps-1);emit(k,j,c,steps-1);emit(i,j,k,steps-1);return
     }
    }
   }
   out.push(a,b,c)
  }
  for(let i=0;i<L.length;i+=3)emit(L[i],L[i+1],L[i+2],4);
  g.indices=out;
  for(let i=0,j=0;i<p.length;i+=3,j+=4){
   const k=factor[i/3],w=night?.62:dusk?.94:1;
   const q=.009*sin(2.87*p[i]+p[i+2])+.011*cos(5.42*p[i+2]+3.53*p[i])+1;
   const R=C[j],G=C[j+1],B=C[j+2];
   C[j]=clip(R*q*(1.022-w*k*.443)+k*.034);
   C[j+1]=clip(G*q*(1.008-w*k*.33)+k*.037);
   C[j+2]=clip(B*q*(.982-w*k*.186)+k*.097);
  }
 }
}
function workshop(stage,seed,colors){
 const o=max(1,min(8,+stage?.ordinal||1)),r=random(seed+177*o),parts=[],cells=[],night=o===8,dusk=o===7;
 const [sky,fog,shadow]=colors[night?2:dusk?1:0];
 function shape(name,anim,transparent=false,luminous=false){
  const g=new Shape();g.name=name;
  if(anim)g.animate=anim;
  if(transparent)g.transparent=true;
  if(luminous)g.glows=true;
  parts.push(g);return g;
 }
 const ao=shape('树影与接地',null,true);
 function shade(x,y,z,w,d,a=.46){ao.fade(x+.075*w,y,z+.087*d,w,d,shadow,a,16)}
 function finish(yaw){
  const f=rgb(fog),all=[];wash(parts,night,dusk);
  for(const g of parts){
   const p=g.positions,c=g.colors;
   if(!p.length)continue;
   if(!g.glows){
    for(let i=0,j=0;i<p.length;i+=3,j+=4){
     const haze=.69*smoothstep(11,53,-p[i+2]);
     let a=c[j],b=c[j+1],d=c[j+2];
     if(!g.transparent){
      const warm=a>.86&&b>.51&&d<.59;
      if(night){
       const q=warm?.54:0;
       a=a*(.52+q)+.031;b=b*(.59+q*.56)+.048;d=d*(.77+q*.2)+.116;
      }else if(dusk){
       a=a*1.01+.024;b=b*.80+.022;d=d*.77+.072;
      }
     }
     c[j]=clip(step(a,f[0],haze));c[j+1]=clip(step(b,f[1],haze));c[j+2]=clip(step(d,f[2],haze));
    }
   }
   if(p.length/3<48000){all.push(g);continue}
   // Split at full triangles. Never hand Creator a wrapped uint16 index.
   let h,seen;
   for(let i=0;i<g.indices.length;i+=3){
    if(!h||h.positions.length>=46000*3){
     h=new Shape();h.name=g.name+' · '+(all.length+1);h.animate=g.animate;h.transparent=g.transparent;all.push(h);seen=new Map();
    }
    for(let k=i;k<i+3;k++){
     const t=g.indices[k];if(!seen.has(t))seen.set(t,h.v(p[t*3],p[t*3+1],p[t*3+2],[c[t*4],c[t*4+1],c[t*4+2],c[t*4+3]]));
     h.indices.push(seen.get(t))
    }
   }
  }
  return {parts:all,cells,sky,fog,yaw};
 }
 return {o,r,night,dusk,parts,cells,shape,finish,shade};
}
// Open arch with a continuous vault, recessed inner reveals and stone voussoirs.
function vault(g,x,y,z,r,h,th,depth,c,edge,sides=18){
 const span=r+th;
 for(let s of [-1,1]){
  const xx=x+s*(r+th*.5);
  g.box(xx,y+h*.5,z,th,h,depth,c);
  g.box(xx,y+.09,z,th+.12,.18,depth+.09,edge);
  g.box(xx,y+h-.064,z,th+.092,.128,depth+.066,edge);
 }
 function p(i,R,Z){const a=PI*i/sides;return [x+R*cos(a),y+h+R*sin(a),z+Z*depth*.5]}
 for(let i=0;i<sides;i++){
  const a=p(i,r,1),b=p(i+1,r,1),u=p(i,span,1),v=p(i+1,span,1);
  const d=p(i,r,-1),e=p(i+1,r,-1),l=p(i,span,-1),m=p(i+1,span,-1);
  const t=tone(c,.90-.1*cos(PI*i/sides));
  g.panel(a,u,v,b,i%2?t:tone(t,1.045));g.panel(e,m,l,d,tone(c,.69));
  g.panel(a,b,e,d,tone(edge,.51),tone(c,.65));g.panel(u,l,m,v,tone(c,.92+.14*sin(PI*i/sides)));
  g.panel(p(i,r+.002,1.02),p(i,r+.05,1.02),p(i+1,r+.05,1.02),p(i+1,r+.002,1.02),edge);
 }
}
// Small, curved leaves with a pale longitudinal ridge and a dark underside.
function blade(g,p,angle,L,H,w,c,drop=.06){
 const dx=cos(angle),dz=sin(angle);
 g.patch(2,3,(u,v)=>{
  const side=(2*u-1)*w*sin(PI*v),q=H*v+drop*sin(PI*v);
  return [p[0]+dx*L*v+dz*side,p[1]+q-.23*abs(side),p[2]+dz*L*v-dx*side,tone(c,.67+.35*v+.15*sin(PI*u)-.075*dx)]
 })
}
function tufts(g,r,p,c,n=8,s=1){
 for(let i=0;i<n;i++)blade(g,p,TAU*(i/n+r()*.2),s*(.09+.24*r()),s*(.094+.25*r()),s*(.035+.034*r()),mix(c,0xc5dc69,r()*.47),s*.075)
}
function jar(g,x,y,z,s,c,trim=0xffd990,loop=true){
 const rows=[[.16,0,0x69322c],[.226,.05,c],[.276,.22,c],[.28,.31,c],[.271,.335,trim],[.257,.362,c],[.205,.421,c],[.135,.478,tone(c,.83)],[.135,.54,c],[.167,.545,trim],[.17,.586,trim],[.12,.59,c],[.119,.507,0x48262b],[.001,.493,0x432631]];
 g.turned(x,y,z,rows.map(([a,b,d])=>[a*s,b*s,d]),14);
 if(loop)cord(g,6,t=>[x+s*(.147+.21*sin(PI*t)+.109*t),y+s*(.49-.26*t),z],.028*s,c,5);
}
function petals(g,r,x,y,z,w,c,n=7){
 for(let i=0;i<n;i++){
  let a=i*TAU/n,t=w*sqrt(r());
  const u=x+cos(a)*t,d=z+sin(a)*t,h=y+w*(.8-.4*r());
  blade(g,[u,h-.095,d],a+.6,.13,.06,.06,0x67a34d);
  for(let j=0;j<5;j++){let q=TAU*j/5+a;tri(g,[u,h,d],point(u,h+.04,d,.09,q-.44),point(u,h+.045,d,.09,q+.49),tone(c,.75),c,tone(c,1.12))}
  kite(g,u,h+.018,d,.046,.034,a,0xffdc67)
 }
}
function flecks(g,r,x,y,z,w,d,c,n){
 for(let j=0;j<n;j++){let k=.017+r()**3*.073;kite(g,x+(r()-.5)*w,y,z+(r()-.5)*d,k*1.5,k*.27,.17*r(),tone(c,.75+.26*r()))}
}
function halo(g,x,y,z,w,d,c,a){
 g.fade(x,y,z,w,d,c,a,18);
 g.patch(12,3,(u,v,i,j)=>[x+w*v*cos(TAU*u),y+d*v*sin(TAU*u),z,tint(c,1,a*[1,.66,.19,0][j])])
}
function glitter(ctx,locus,count,color,wind=.2){
 const {shape,r}=ctx;
 for(let k=0;k<2;k++){
  const g=shape('水面流光',(n,t,s)=>{n.setPosition(wind*sin(.84*t+k*PI),.004*cos(t*1.1+k),.091*cos(t*.79+k));},true,true);
  for(let i=0;i<count;i++){
   const [x,y,z]=locus(i),w=.034+r()**2*.16;
   kite(g,x,y,z,w,.011+w*.04,.035*wave(x,z),tint(color,1,.23+r()*.45));
  }
 }
}
// Compacted sand brick with a continuous wind-blown surface. The same mesh
// carries the raised seats, shallow clay joints and drifts against the runnel.
function earthwork(ctx,g){
 const {r,o,cells}=ctx;
 const sand=(x,z)=>mix(0xc87c53,0xffd190,.517+.177*wave(x,z));
 g.patch(32,30,(u,v)=>{
  const x=u*27-13.5,z=v*27-15;
  const b=smoothstep(4.8,7.6,max(abs(x),abs(z)-3.12));
  const d=smoothstep(3.52,4.52,max(abs(x),abs(z)));
  return [x,-.083+.081*d+b*(.084+.23*wave(x,z)),z,sand(x,z)];
 });
 const height=(i,j)=>.018+.023*sin(i*1.46+j*.43+o)+.010*wave(i,j);
 const brick=[],chips=[];
 for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){
  const y=height(i,j),x=i+.023*(r()-.5),z=j+.023*(r()-.5);
  cells.push([x,y,z]);
  const warm=mix(0xda965e,0xffda99,.396+r()*.382);
  const c=tone(warm,.938+.044*r()-.01*x-.004*z);
  // Weathering varies independently along each course. Keep the settlement's
  // seed stable so changing the masonry cannot move trees, jars or lanterns.
  const wear=Array.from({length:48},r);
  brick.push({x,y,z,c,wear});
  const sign=wear[0]<.5?-1:1;
  flecks(g,r,x+.157*(wear[1]-.5),y+.002,z+.203*sign,.351,.091,mix(c,0xffd299,.42),4);
  if(wear[2]>.865&&abs(i)>1){
   chips.push({x:x-.212*sign,z:z-.217,y,c});
  }
 }
 // Shared edges follow a small bow in the brick courses. Powder lies thick
 // in the prevailing wind and wears away beside the two glazed drains.
 const axis=[-4.28,-3.94,-3.71,-3.58];
 for(let i=-3;i<=3;i++)for(let t of [-.5,-.473,-.312,0,.312,.473])axis.push(i+t);
 axis.push(3.5,3.58,3.71,3.94,4.28);
 const coord=i=>clip(Math.round(i),-3,3);
 g.patch(axis.length-1,axis.length-1,(u,v,ix,iz)=>{
  const a=axis[ix],b=axis[iz],i=coord(a),j=coord(b),dx=abs(a-i),dz=abs(b-j);
  const p=brick[(j+3)*7+i+3],d=max(dx,dz),side=smoothstep(.31,.47,d);
  const seam=smoothstep(.473,.5,d)*(1-smoothstep(.5,.58,d));
  const outside=smoothstep(3.28,3.79,max(abs(a),abs(b)));
  const x=a+step(p.x-i,.077*sin(2.27*b+1.61*a)+.033*cos(.91*a-4*b),side)*(1-outside);
  const z=b+step(p.z-j,.061*cos(1.81*a+.87*b)+.028*sin(3.02*a-b),side)*(1-outside);
  const wind=.51+.226*cos(z*1.53-.63*x+.134*o)+.196*sin(x*2.1+.85*z)+.119*wave(x,z);
  const cover=smoothstep(.214,.867,wind),expose=(1-cover*.96)*(1-outside);
  const dip=.015*seam*expose;
  const low=step(-.004,-.077,smoothstep(3.68,4.12,max(abs(a),abs(b))));
  const y=step(step(p.y,height(x,z),side)-dip,low,smoothstep(3.37,3.66,max(abs(a),abs(b))));
  const weather=p.wear[(ix*7+iz*11)%48]-.5;
  let c=mix(tone(p.c,.997+weather*.036),sand(x,z),.21+.48*cover);
  const dapple=.146*bell(x,-2.89,1.39)*bell(z,-2.97,1.69)+.113*bell(x,3.24,.83)*bell(z,-.54,1.77);
  c=mix(c,0x825c70,dapple);
  c=mix(c,0x92562d,seam*expose*.324);
  c=mix(c,0xffe0a5,(1-seam)*side*.122*expose);
  const reflected=bell(z,-3.53,.71)*bell(x,.28,1.72)*(.33+.43*cover);
  c=mix(c,0x94a89a,.246*reflected);
  return [x,y,z,mix(c,sand(x,z),outside)];
 });
 for(const {x,y,z,c} of chips){
  kite(g,x,y+.003,z,.051,.052,.19,mix(c,0x7c392a,.54));
  kite(g,x,y+.004,z,.035,.032,.19,0x77a698);
 }
 // The glazed runnel is an independent watercourse leaving the pool, not a perimeter rail.
 const a=o%2===0?-1:1;
 for(let side of [-1,1]){
  const end=side===a?4.7:.43,X=side*3.72;
  g.box(X,-.014,(end-5)*.5,.31,.065,end+5,0x4f9e90);
  for(let k=0;k<23;k++){
   let z=-4.8+k*.421;if(z>end)break;
   for(let s of [-1,1])g.box(X+.201*s,.039,z,.093,.121,.421,k%3?0xf2d39b:0x539987);
   kite(g,X,.022,z,.04,.114,.13,0x94ddc2)
  }
 }
}
function palm(ctx,g,x,y,z,h,bend,order){
 const {r,shape,shade}=ctx;
 shade(x,y+.013,z,1.15,.9,.53);
 const stem=t=>[x+bend*t*t,y+t*h,z+.11*sin(PI*t)];
 for(let i=0;i<15;i++){
  let t=i/15;
  g.tube(stem(t),stem(t+.069),.152-.067*t,.197-.063*t,i%3?0xa6623b:0xc48349,9);
 }
 const top=stem(1),k=h/3.35;
 const crown=shape('风吹椰枣',(node,t,s)=>{
  node.setPosition(...top);
  node.setRotationFromEuler(2.05*sin(t*1.18+order),4.21*sin(t*.55+order),1.54*cos(t*1.27+order)+(s?.pulse||0)*3);
 });
 for(let i=0;i<12;i++){
  const a=i*2.3999+.2*order,u=cos(a),v=sin(a),L=k*(1.11+r()*.72),h=k*(i<8?.51:.92),sag=k*(i<8?.58+r()*.28:.32);
  const branch=t=>[u*t*L,h*sin(PI*t*.93)-sag*t*t,v*t*L];
  const leaf=mix(0x186557,0x8cb646,i/17+r()*.26);
  cord(crown,6,branch,.019*k,mix(leaf,0xddbd52,.45),4);
  for(let j=1;j<13;j++){
   const t=j/13,q=branch(t),n=branch(t+.079),w=k*(.045+.23*pow(sin(PI*t),.6));
   for(let f of [-1,1]){
    const b=branch(t+.12),tip=[b[0]+f*w*v,b[1]-.077-.15*t,b[2]-f*w*u];
    tri(crown,q,n,tip,tone(leaf,.86+.12*f),tone(leaf,1.15),tone(leaf,.7+.17*f))
   }
  }
 }
 for(let i=0;i<3;i++){
  const a=1.3+i*TAU/3;
  crown.tube([0,0,0],[.28*cos(a),-.23,.28*sin(a)],.026,.017,0xc4a34c,4);
  for(let j=0;j<11;j++){
   const q=j*2.4;
   crown.ball(.28*cos(a)+.079*cos(q),-.21-.026*j,.28*sin(a)+.079*sin(q),.052,.093,.049,j%2?0xf78c34:0xa63f22,5,3);
  }
 }
 tufts(g,r,[x,y,z],0x2b7667,12,1.51);
}
function bazaar(ctx,g,x,y,z,w,d,color,side){
 const {r,o,shape,shade}=ctx;
 for(let a of [-1,1])for(let b of [-1,1]){
  g.tube([x+w*a/2,y,z+d*b/2],[x+w*a/2,y+1.52-.15*b,z+d*b/2],.054,.042,0x784025);
  g.ball(x+w*a/2,y+1.57-.15*b,z+d*b/2,.078,.09,.078,0xe5b259,7,4)
 }
 const awn=shape('集市的靛绸与流苏',(n,t,s)=>{
  n.setPosition(x,y+1.52,z-d*.5);n.setRotationFromEuler(1.46*sin(t*1.53+side)+(s?.pulse||0)*2,0,.38*cos(t+side))
 });
 for(let i=0;i<11;i++){
  const ink=i%2?0xffeabb:color;
  const drop=(u,v)=>.15-.30*v-.22*sin(v*PI)-.10*sin((i+u)/11*PI)+.02*sin(u*PI);
  awn.patch(3,6,(u,v)=>[(u+i-5.5)*w/11,drop(u,v),d*v,tone(ink,.88+.104*sin(PI*u)-.09*sin(PI*v))]);
  awn.patch(4,1,(u,v)=>[(u+i-5.5)*w/11,drop(u,1)-v*(.14+.108*sin(PI*u)),d+.04*v,tone(ink,.84-v*.13)]);
  const q=[(i-5)*w/11,drop(.5,1)-.268,d+.049];awn.tube(q,[q[0],q[1]-.107,q[2]],.018,.043,0xffb94b,5)
 }
 for(let j=0;j<5;j++)jar(g,x+w*(j/5-.4),y,z+.21*sin(j),.63+r()*.61,j%2?0x167a80:0xb85033);
 shade(x,y+.025,z,w*.73,d*.81,.62)
}
function dunes(ctx,g){
 const {r}=ctx;
 // A sharp sunlit lip with a long windward slope, a shorter slip face and
 // a low saddle on the distant caravan route framed by the entrance arch.
 for(let j=0;j<6;j++){
  const z=-16.8-j*6.96,c=mix(0xffbf71,0xdf9893,j*.142);
  g.patch(72,16,(u,v)=>{
   const x=(u-.5)*89,a=x*.31+5*j,w=sin(a*.55)+.47*cos(a*1.3),q=v*2-1;
   const saddle=1-.31*bell(x,1.2*j,5.13)*max(0,1-j*.416);
   const h=(2.85+j*.88+1.9*w)*(.49+.53*smoothstep(-7,7,j*2+abs(x)))*saddle;
   const slope=1-pow(abs(q),q<0?.86:1.49);
   const ridge=.13*sin(.9*x+j)+.19*sin(2.12*a-.76*q);
   const light=clip(.59+.17*cos(a)+.083*cos(3.3*a-4*q)+.135*w+.147*q);
   const shadow=mix(0xaa5962,c,.41+.219*light);
   const face=mix(c,0xffdf90,.245+.38*light);
   const hue=mix(shadow,face,smoothstep(-.19,.062,q+.043*cos(a*3)));
   const glow=.192*bell(q,0,.154);
   return [x,-.61+(h+ridge)*slope,z+q*6+2*w+.177*cos(3*a),mix(hue,0xffe2ae,glow)];
  });
 }
 // Eroded sandstone: a slumped talus, a darker iron seam and a broken cap.
 for(let j=0;j<24;j++){
  const x=(r()-.5)*72,z=-28-r()*17,h=4.8+4.185*r(),w=1+r()*3;
  const c=mix(0xb06051,0xef9371,r()*.81);
  g.patch(18,9,(u,v,i,k)=>{
   const a=TAU*u+j,U=cos(a),V=sin(a);
   const fold=.48*cos(5*a+j)+.27*sin(3*a-1.3*j)+.25*sin(8*a);
   const t=[0,.34,.56,.624,.665,.797,.825,.923,.99,1][k];
   const width=[2.17,1.544,1.06,.957,.874,.786,.811,.733,.552,0][k];
   const r=w*width*(1+.089*fold+.058*sin(2*a+.36*j-2*t));
   const top=t+.045*t*width*fold+.062*U*width*t;
   const shadow=clip(.195+.22*U-.112*V+.079*fold);
   const strata=[.25,.136,.079,.337,.092,.167,.26,.084,.055,.039][k];
   const hue=mix(c,0x8c5266,clip(shadow+strata));
   const col=mix(hue,0xffca89,clip(.057+.21*t-.119*U+(k===8?.183:0)));
   return [x+r*U+.196*w*t*sin(j),-.3+top*h,z+r*.797*V,mix(col,0xe6a492,.117)];
  });
 }
}
function springCourt(ctx,g){
 const {shape,r,o,dusk,night,shade}=ctx;
 // Leave a band of plain sand above the first playable row. At the two
 // double markets the bowl fits between the inner posts of both awnings.
 const cx=[0,-.67,.073,0,.33,-.239,.124,-.32,.385][o],cz=-6.086,scale=o===6?1.21:o===3?1.1:1;
 const edges=8,ox=.24*PI,rx=[0,1.48,1.438,1.522,1.48,1.334,1.57,1.48,1.48][o],rz=.748;
 const dark=0x12656f,blue=0x24c6ba;
 const map=(a,s,h)=>[cx+rx*s*cos(a),h,cz+rz*s*sin(a)];
 shade(cx,.034,cz,rx*1.49,rz*1.64,.63);
 g.turned(cx,0,cz,[[rx*1.12,-.18,0x78423b,rz*1.12],[rx*1.12,.102,0xf8cc80,rz*1.12],[rx*1.08,.114,0x164b63,rz*1.08],[rx*1.08,.264,0x1b8084,rz*1.08],[rx*1.12,.274,0xffe3a4,rz*1.12],[rx*1.09,.326,0xffe0a1,rz*1.09],[rx,.326,0xfef4cc,rz],[rx,.14,dark,rz]],edges,ox);
 for(let i=0;i<edges;i++){
  let a=TAU*i/edges+ox,b=a+TAU/edges,A=map(a,1.084,.192),B=map(b,1.084,.192);
  for(let k=0;k<7;k++){
   const l=towards(A,B,k/7),m=towards(A,B,(k+.5)/7),n=towards(A,B,(k+1)/7);
   g.panel(l,[m[0],.254,m[2]],n,[m[0],.126,m[2]],k%2?0xffdd7a:0x92f7db)
  }
  tri(g,[cx,.193,cz],map(a,1.008,.193),map(b,1.008,.193),0x136d83,blue,0x5cdbbc);
 }
 const r1=scale*(o===3?.548:.42),h=o===3?1.007:.812;
 g.turned(cx,.16,cz,[[.37,0,dark],[.34,.15,0xe1b161],[.209,.167,0x066079],[.16,.29,blue],[.13,h-.19,dark],[r1,h-.075,0x197f83],[r1+.02,h,0xffdb81],[r1-.018,h+.048,0xffe6a2],[.05,h+.047,0x4ec7b1],[.01,h+.16,0xffc659]],16);
 const splashes=shape('泉水跌落与涟漪',(n,t,s)=>{
  const k=1+.052*sin(3*t)+.081*(s?.pulse||0);n.setPosition(cx,.19,cz);n.setScale(1,k,1)
 },true,true);
 // Preserve the round brass spout, fan out only after the water leaves it.
 const arc=(angle,u)=>point(0,h*(1-u*u)+.268*sin(PI*u),0,r1-.07+.339*u,angle,(r1-.07)*(1-u)+.576*u);
 for(let j=0;j<8;j++){
  const a=TAU*j/8,hit=arc(a,1);
  cord(splashes,8,u=>arc(a,u),.022,tint(0xc4fff4,1,.82),5);
  splashes.ring(hit[0],.014,hit[2],.161,.021,tint(0xf6ffff,1,.79),12,.73);
  for(let i=0;i<5;i++)splashes.ball(hit[0]+.094*cos(i*2.4),r()*.113,hit[2]+.082*sin(i*2.4),.024,.036,.024,0xf1fff9,4,2)
 }
 glitter(ctx,()=>point(cx,.211,cz,.19+r()*.91,r()*TAU,.544*r()),21,0xe0fff5,.101);
 for(let i=0;i<3;i++){
  const g=shape('水珠与泡影 '+(i+1),(n,t,s)=>{
   const k=(t*.91+i/3)%1;
   n.setPosition(cx,.205,cz);n.setScale(.63+k*.48,1,.63+k*.48)
  },true,true);
  g.ring(0,.008+i*.003,0,.79,.015,tint(0xdffff5,1,.54),38,.688)
 }
 for(let j=0;j<2;j++){
  const x=cx+(j?1:-1)*rx*.86,z=cz+.865;
  jar(g,x,.028,z,1.03,j?0xcc582e:0x077988);
  shade(x,.037,z,.53,.38);
  tufts(g,r,[x,.61,z],0x326849,9,1.15)
 }
}
// One closed track behind the arched gate, measured by distance rather
// than screen X. The herd rounds the corners instead of backing up.
function caravanRoad(s,px){
 const half=3.39,R=1.461,len=2*half,bend=R*PI,loop=2*(len+bend);
 let d=s+half-loop*floor((s+half)/loop);
 let x,z,u,v;
 if(d<len){x=-half+d;z=R;u=1;v=0}
 else if((d-=len)<bend){
  const a=d/R;x=half+R*sin(a);z=R*cos(a);u=cos(a);v=-sin(a)
 }else if((d-=bend)<len){x=half-d;z=-R;u=-1;v=0}
 else{
  const a=(d-len)/R;x=-half-R*sin(a);z=-R*cos(a);u=-cos(a);v=sin(a)
 }
 return {x:px+x,z:-11.048+z,u,v,yaw:-Math.atan2(v,u)*180/PI};
}
function caravanWalk(ctx,px){
 const base=.4575;
 for(let i=0;i<3;i++){
  const size=[1.055,.792,.951][i],stride=size*.419,speed=.314,
   cloth=[0xa53933,0x237670,0x354d88][i],fur=[0xb36a35,0xda9b54,0x9f613b][i],dark=tone(fur,.666);
  const forward=t=>[.196,-1.137,-2.411][i]+speed*t+.157*(ctx.o%3);
  const lift=t=>.0112*cos(2*TAU*(forward(t)/stride+.145*i));
  const name=['头驼','小驼','驮箱'][i];
  const body=ctx.shape(name+'·彩毯与铜铃',(n,t)=>{
   const s=forward(t),p=caravanRoad(s,px);
   n.setPosition(p.x,base+size*(.435+lift(t)),p.z);
   n.setScale(size,size,size);
   n.setRotationFromEuler(0,p.yaw,.966*sin(TAU*s/stride+i))
  });
  body.ball(-.011,.065,0,.338,.154,.136,fur,10,5);
  body.ball(-.061,.196,0,.162,.143,.102,fur,8,5);
  const reach=[.365,.395,.403][i],chin=[.438,.34,.391][i];
  body.tube([.178,.035,0],[reach-.103,.217,0],.106,.074,fur,8);
  body.tube([reach-.103,.209,0],[reach,chin,0],.078,.054,fur,7);
  body.ball(reach+.027,chin,.002,.097,.081,.065,fur,7,5);
  body.ball(reach+.123,chin-.03,.002,.087,.052,.056,tone(fur,.816),7,4);
  for(const b of [-1,1]){
   body.tube([reach-.008,chin+.043,b*.027],[reach-.058,chin+.126,b*.062],.029,.004,fur,5);
   body.ball(reach+.061,chin+.016,b*.057,.014,.014,.013,0x362537,5,3);
   body.tube([reach+.043,chin-.044,b*.043],[reach-.114,.16,b*.079],.009,.009,cloth,4);
   body.box(-.062,.101,b*.115,.302,.233,.055,cloth);
   body.box(-.06,.019,b*.145,.306,.031,.012,0xffc069);
   if(i!==1){
    body.ball(-.097,.112,b*.147,.118,.092,.057,i?0x875437:0xbb7c48,7,4);
    body.box(-.091,.11,b*.2,.022,.152,.009,0xffce81);
   }
  }
  body.tube([.236,.144,0],[.266,.195,0],.091,.086,cloth,8);
  body.ball(.336,.104,0,.033,.044,.033,0xffc859,6,3);
  body.tube([-.297,.075,0],[-.408,-.134,.033],.025,.009,dark,5);
  body.ball(-.409,-.16,.031,.021,.053,.024,0x503429,5,3);
  const shade=ctx.shape(name+'·影',(n,t)=>{
   const p=caravanRoad(forward(t),px);
   n.setPosition(p.x+.105,base+.005,p.z+.039);n.setRotationFromEuler(0,p.yaw,0)
  },true);
  shade.fade(0,0,0,.501*size,.211*size,0x5f3635,.578,12);
  // Pace in lateral pairs, the forefoot trailing the hind foot slightly.
  // During support the planted distance is invariant; hind and fore joints
  // retain their own local bends while the sole follows a smooth low arc.
  for(const side of [-1,1])for(const fore of [-1,1]){
   const a=.207*fore*size,b=.079*side*size;
   const leg=ctx.shape(name+'·'+(side<0?'左':'右')+(fore<0?'后':'前'),(n,t)=>{
    const s=forward(t),p=caravanRoad(s,px),q0=s/stride+.145*i+(side>0?.5:0)-.049*fore;
    const q=q0-floor(q0),u=clip((q-.552)/.448);
    const foot=caravanRoad(s+stride*(.276-q+smooth(u)),px);
    const x=p.x+p.u*a-p.v*b,z=p.z+p.v*a+p.u*b,h=size*(.421+lift(t));
    const dx=foot.x+foot.u*a-foot.v*b-x,dz=foot.z+foot.v*a+foot.u*b-z;
    const f=p.u*dx+p.v*dz,l=p.u*dz-p.v*dx,down=h-size*.068*sin(PI*u)**2;
    n.setPosition(x,base+h,z);
    n.setScale(size,Math.hypot(f,l,down)/.421,size);
    n.setRotationFromEuler(-Math.atan2(l,down)*180/PI,p.yaw,Math.atan2(f,Math.hypot(l,down))*180/PI);
   });
   const bend=.036*fore-.009;
   leg.tube([0,.042,0],[bend,-.191,0],.064,.039,fur,6);
   leg.tube([bend,-.189,0],[-.012,-.373,0],.041,.021,dark,5);
   leg.tube([-.012,-.36,0],[0,-.401,0],.022,.028,dark,5);
   leg.ball(.008,-.398,0,.046,.023,.025,0x543836,6,4);
  }
 }
}
W.locations.oasis=function(stage){
 const ctx=workshop(stage,32178,[[0x63ceda,0xfabf86,0x783939],[0xe68a78,0xffb16e,0x722d55],[0x283361,0x565178,0x261936]]);
 const {shade,r,o,night,dusk,shape}=ctx,g=shape('赭土、陶釉与椰影');
 earthwork(ctx,g);dunes(ctx,g);
 // Reserve warm emissive values at night for brass and lamps, not sand.
 if(night)for(let k=0;k<g.colors.length;k+=4){
  g.colors[k]=g.colors[k]*.764+.053;
  g.colors[k+1]=g.colors[k+1]*.84+.071;
  g.colors[k+2]=g.colors[k+2]*.884+.096;
 }
 const ae=o%2?1:-1,clay=o===2?0xc16039:o===5?0xc96c45:0xce7448,blue=0x19758b;
 const porch=shape('驿站穹廊与沙砖塔'),back=-8.14;
 porch.patch(25,13,(u,v)=>{
  let x=10*u-5,z=-8.73+5.192*v,ink=mix(0xfdd192,0xe49e64,.37+.144*wave(x,z));
  let s=.41*bell(z,-7.43,1.48)+.24*bell(x,2.8*ae,1.5)*bell(z,-5.3,1.09);
  const c=mix(ink,0x713c40,s);
  return [x,.003,z,night?mix(c,0x7d8298,.36):c]
 });
 for(let j=0;j<43;j++){
  const x=8.84*r()-4.42,z=-7.4+r()*3.7,w=.082+.18*r();
  kite(porch,x,.009,z,w,.024,r()*.39-.162,mix(0xb77650,0xffdea0,r()))
 }
 const px=o===1?0:-ae*.58;
 // Continue the sixth tread through the vault to the caravan road.
 porch.box(px,.155,-10.649,11.56,.605,4.84,0xdba56a);
 for(let k=0;k<24;k++){
  const x=px+4.18*sin(3.206*k),z=-10.701+2.238*cos(2.124*k);
  kite(porch,x,.4595,z,.073+.045*sin(k),.034,.61*sin(k),k%3?0xe1ae72:0xd59e5c);
 }
 vault(porch,px,0,back,1.085,1.415,.433,.81,clay,0xffcd78);
 vault(porch,px,-.04,back-.53,1.021,1.409,.403,.21,blue,0x62c2ac);
 for(let j=0;j<6;j++){
  porch.box(px,.028+j*.074,back+.99-.199*j,2.46-j*.046,.119,.201,j%2?0xffce8a:0xf4bd79);
  porch.box(px,.089+j*.074,back+.99-.199*j,.932,.009,.198,j%2?blue:0x206879)
 }
 for(let side of [-1,1]){
  const x=px+side*2.204,h=side===ae?2.74:2.25;
  porch.box(x,h*.488,back,1.592,h,1.36,clay);
  porch.box(x,h-.073,back,1.689,.133,1.482,0xffc26a);
  porch.box(x,h+.032,back,1.742,.079,1.537,0xffd894);
  for(let i=0;i<4;i++){
   porch.box(x+(i-1.5)*.43,h+.213,back+.527,.239,.352,.32,clay);
   porch.box(x+(i-1.5)*.43,h+.396,back+.527,.198,.044,.275,0xffd489)
  }
  if(side===ae){
   porch.turned(x,h+.074,back-.112,[[.571,0,0x946345],[.568,.089,0xffc463],[.567,.198,blue],[.528,.394,blue],[.43,.536,0x2fa6a7],[.234,.669,0x48b2a6],[.05,.735,0x85dcc2],[.048,.896,0xefab45],[0,1.046,0xffdc7b]],20)
  }
  for(let k=-1;k<=1;k++){
   let u=x+k*.39;
   porch.box(u,h-.677,back+.696,.201,.452,.047,0x442939);
   porch.box(u,h-.507,back+.736,.086,.131,.045,night?0xffbf5e:0x4e7882);
   porch.box(u,h-.914,back+.715,.25,.052,.187,0xffcd88);
  }
  for(let i=0;i<8;i++){
   const a=x+side*(1.65+i*1.96),q=1.43+r()*.86;
   porch.box(a,q*.45,back-.61,2,q,1.116,clay);
   porch.box(a,q,back-.61,2.04,.106,1.242,0xf6b464);
   porch.box(a-.761,q+.122,back-.186,.31,.344,.387,clay)
  }
  // The walls carry a staggered row of sun-baked bricks.
  for(let j=0;j<6;j++)for(let i=0;i<5;i++){
   let xx=x+(i-2)*.27+(j%2)*.08;
   if(r()>.48)porch.box(xx,.232+j*.159,back+.687,.238,.125,.057,tone(clay,.97+.21*r()))
  }
 }
 const lanterns=shape('黄铜风灯与结穗',(n,t,s)=>{n.setPosition(px,2.63,back+.59);n.setRotationFromEuler(2.1*sin(t),0,(4+9*(s?.pulse||0))*sin(2.03*t))},false,true);
 for(let j=-3;j<=3;j++){
  const x=.33*j,y=-.244-.146*(j%2===0?1:0)-.045*j*j;
  lanterns.tube([x,.01-.054*j*j,0],[x,y,0],.008,.01,0x673e27,4);
  lanterns.turned(x,y,0,[[.004,-.24,0xffa538],[.083,-.17,0x8d4528],[.088,-.137,0xffd46d],[.07,-.048,0xffe892],[0,0,0xa45628]],6)
 }
 springCourt(ctx,g);
 const palmGeo=shape('两岸椰林与水罐');
 palm(ctx,palmGeo,-3.71,.025,-5.28,2.95,.711,1);palm(ctx,palmGeo,3.63,.055,-6.66,3.66,-.981,2);
 if(o===1||o===4||o===8)palm(ctx,palmGeo,-ae*4.56,0,-4.206,2.22,ae*.35,3);
 bazaar(ctx,palmGeo,ae*2.758,.046,-5.42,o===5?2.635:1.78,1.59,o===5?0xb6224f:0xbc3430,ae);
 if(o===2||o===5)bazaar(ctx,palmGeo,-ae*2.841,.043,-6.281,1.84,1.11,blue,-ae);
 for(let k=0;k<24;k++){
  const a=k%2?-1:1,z=3.5-r()*7.098,x=a*(4.494+.754*r());
  scallop(palmGeo,x,.036,z,.273,.351,.26,r()>.5?0xd98552:0xd49364,k,7);
  if(k%3)tufts(palmGeo,r,[x,.148,z],0x398668,8,1.74)
 }
 // A folded handwoven carpet and a row of water jars lead out of the courtyard.
 const rug=shape('手织毯和清泉壶'),rugX=-ae*.81;
 rug.patch(17,9,(u,v)=>{
  let x=(u-.5)*2.31,z=(v-.5)*2.57;
  return [rugX+x+.191*z,.043+.022*cos(11*x+z),5.142+z-.191*x,tone(o%3===0?blue:0xb63833,.907+.114*sin(7*x-.57*z))]
 });
 for(let j=0;j<9;j++)for(let i=-3;i<=3;i++){
  let x=i*.299,z=(j-4)*.258,xx=rugX+x+.191*z,zz=5.142+z-.191*x;
  kite(rug,xx,.074,zz,.137,.116,-.181,(j+i)%2===0?0xffbe5f:0x166a71);
  kite(rug,xx,.075,zz,.071,.056,-.181,(j+i)%2===0?0xa9392b:0xffe1a2)
 }
 for(let i=0;i<28;i++){
  let x=(i/27-.5)*2.256,xx=rugX+x-.246,zz=3.858-.191*x;
  rug.tube([xx,.061,zz],[xx-.02,.021,zz-.148],.011,.021,0xffd483,4)
 }
 for(let side of [-1,1])for(let j=0;j<(o===2?6:3);j++){
  const x=side*(2.02+.615*(j%3)),z=5.531+(j%2)*.367+floor(j/3)*.717,s=.743+.528*r();
  shade(x,.021,z,.52,.424,.58);jar(rug,x,0,z,s,[0x1b8480,0xb9492e,0xdb8045][j%3]);
  if(j%2===0){tufts(rug,r,[x,s*.57,z],0x417940,10,1.52);petals(rug,r,x,s*.57+.069,z,.28,0xe3484d,7)}
 }
 for(let j=0;j<54;j++){
  const x=9*r()-4.5,z=3.64+2.57*r();if(abs(x-rugX)<1.51)continue;
  kite(rug,x,.012,z,.082*r(),.028,r(),0xc97e4e)
 }
 for(let j=0;j<22;j++){
  const x=r()*7.1-3.55,z=3.72+2.91*r();
  if(abs(x-rugX)<1.43)continue;
  const a=.016+r()*.04;
  scallop(rug,x,.016,z,a*2.48,a,a*.883,tone(0xe3a564,.84+r()*.2),j,6)
 }
 const yard=shape('银叶草、商队与窗下琉璃');
 for(let s of [-1,1])for(let i=0;i<8;i++){
  const x=s*(2.637+.178*i),z=-4.083-.167*sin(i*.846);
  if(i%3===0)scallop(yard,x,.021,z,.164,.125,.114,0xad7253,i,7);
  tufts(yard,r,[x,.023,z],0x2b7862,8,.68+.407*r());
 }
 // Geometric painted band and a row of earthen plaques under the portals.
 for(let side of [-1,1]){
  const x=px+side*2.204;
  for(let i=0;i<9;i++){
   const xx=x+(i-4)*.171,y=1.097;
   yard.panel([xx-.08,y,back+.699],[xx,y+.099,back+.7],[xx+.08,y,back+.7],[xx,y-.099,back+.699],i%2?0xeac884:0x41878e);
  }
 }
 caravanWalk(ctx,px);
 const lit=shape('拱廊灯晕',null,true,true);
 for(let j of [-1,1]){
  const x=j*1.37+px;
  porch.turned(x,.08,-6.75,[[.2,0,0x783e32],[.181,.106,0xe59b4b],[.057,.224,0x713d28],[.056,.827,0x713d28],[.165,.861,0xe19933],[.151,1.063,0xffcf58],[.037,1.175,0x955432]],8);
  halo(lit,x,1.032,-6.749,.527,.545,0xffb036,night?.78:.243);
  if(night||dusk)lit.fade(x,.039,-6.705,.98,.8,0xffab43,.56,21)
 }
 return ctx.finish(-14);
};
// Beyond the bell stairs. The terrace is seven broad plaster courses, stepping
// gently down from the town. Their joints follow tooling cuts, not a tile tray.
function limeStairs(ctx,g){
 const {r,o,cells}=ctx;
 const sea=0x498796;
 for(let j=-3;j<=3;j++){
  const y=.046*j,x0=-4.468,cut=k=>k+.5+.042*(noise(k,j)-.5);
  const stitch=(x,s)=>j-.5+s+.016*sin(5*x+j+s);
  const moon=o===6||o===3;
  const dark=0x799a9f;
  // The lime wash continues through the launch stair beyond both outer touches.
  for(let i=-4;i<=4;i++){
   const a=i===-4?x0:cut(i-1),b=i===4?-x0:cut(i);
   const colour=mix(0xfff1cc,0xe4e5d6,.44+.19*wave(i,j));
   let surface=mix(colour,0x5092a9,.12+.095*sin(.8*i+1.2*j)+.18*bell(i,-3,1.1)*bell(j,-3,1.4));
   const light=x=>mix(surface,0xfff8df,.11+.13*cos(x*.7));
   g.patch(5,4,(u,v)=>{
    let x=step(a,b,u),z=stitch(x,v);
    let value=light(x);
    if(v===0)value=mix(value,dark,.113);
    if(v===1)value=mix(value,0xfff9dd,.51);
    return [x,y,z,value]
   });
   const p=(x,h,s)=>[x,h,stitch(x,s)];
   g.panel(p(a,y,0),p(b,y,0),p(b,-1.31,0),p(a,-1.31,0),0x83a9ba,0x385575);
   g.panel(p(a,y,1),p(b,y,1),p(b,-1.31,1),p(a,-1.31,1),0x94abba,0x548ba1);
   if(i===-4||i===4){let x=i<0?a:b;g.panel(p(x,y,0),p(x,y,1),p(x,-1.31,1),p(x,-1.31,0),0xffe8b7,0x6f90a0)}
   if(abs(i)<4)cells.push([i+.011*(r()-.5),y,j]);
   const joint=mix(dark,surface,.37);
   stroke(g,p(a,y+.001,0),p(a,y+.001,1),.008,joint);
   stroke(g,p(a,y+.002,.016),p(b,y+.002,.016),.012,joint);
   stroke(g,p(a,y+.002,.043),p(b,y+.002,.043),.01,tone(surface,1.083));
   if(abs(i)<4){
    for(let k=0;k<4;k++){
     const x=i+.73*(r()-.5),z=j+.8*(r()-.5);
     kite(g,x,y+.003,z,r()*.086,.007,.15,mix(surface,k%2?0xfffbd5:0x729caa,.21))
    }
    if(i<3&&j<3&&(moon||(i-j)%2===0)){
     let x=b,z=j+.414;
     kite(g,x,y+.003,z,.116,.078,0,mix(sea,surface,.19));
     kite(g,x,y+.004,z,.066,.041,0,0xffefcc);
    }
    if(o===2&&noise(i,j)>.66)for(let k=0;k<3;k++)kite(g,b-.033*k,y+.005,j-.394,.022,.059,r()-.5,0x90b572)
   }
  }
  // Bowed glazed trim on the two low landings. Steps can be read side-on in free orbit.
  for(let s of [-1,1]){
   g.box(s*4.15,y+.051,j,.281,.212,.988,0xf1dfbf);
   if((j+7)%2)jar(g,s*4.11,y+.16,j,.813,0x966046)
  }
 }
 // The compass mosaic is pieced across risers. No part spans steps or floats above the wash.
 const ox=o===6?1:-1,oz=o===4?1:-1,rc=o===6?1.79:1.382;
 function ray(a,b,C){
  let n=15;
  for(let i=0;i<n;i++){
   const p=towards(a,b,i/n),q=towards(a,b,(i+1)/n),z=(p[2]+q[2])*.5;
   if(abs(z-Math.round(z))>.443)continue;
   p[1]=q[1]=Math.round(z)*.046+.006;
   stroke(g,p,q,.036,C)
  }
 }
 const P=(a,r)=>point(ox,0,oz,r,a);
 for(let j=0;j<72;j++){
  let a=TAU*j/72,p=P(a,rc),q=P(a+.071,rc),z=(p[2]+q[2])*.5;
  if(abs(z-Math.round(z))>.436)continue;
  p[1]=q[1]=Math.round(z)*.046+.006;
  stroke(g,p,q,.027,j%3?0x7facae:0xeccf93)
 }
 for(let j=0;j<8;j++){
  let a=j*TAU/8;
  for(let l of [-1,1])ray(P(a+.32*l,.367),P(a,j%2===0?rc*.911:rc*.64),j%2===0?0x8db1b3:0xd4bd91)
 }
}
function saltDome(g,x,y,z,w,c,b){
 const rows=[[1,-.08,b],[1,0,0xffecc1],[.993,.045,c],[.995,.112,c],[.964,.229,c],[.913,.4,c],[.804,.601,c],[.636,.78,mix(c,0x9ae1d3,.13)],[.415,.907,mix(c,0xaadddd,.22)],[.194,.984,mix(c,0xe9ffe3,.27)],[.06,1,c],[0,1.006,c]];
 g.turned(x,y,z,rows.map(([r,h,l])=>[w*r,w*h,l]),28);
 for(let i=0;i<14;i++)cord(g,8,t=>{
  const a=i*TAU/14,b=t*1.48;
  return point(x,y+w*(.081+.924*sin(b)),z,w*1.005*cos(b),a)
 },.008*w,mix(c,0xaff4f8,.25),4);
 g.turned(x,y+w,z,[[w*.074,0,0x83512d],[w*.056,w*.112,0xffc853],[.007,w*.214,0xffec98]],8);
}
function saltVilla(ctx,g,x,y,z,w,d,H,cap,doorway){
 const {night,r}=ctx;
 const chalk=0xffebc9,salt=0xfff2d6,ink=night?0xfaa447:0x226399;
 const edge=z+d*.5,hh=y+H;
 g.box(x,y+.5*H,z,w,H,d,chalk);
 g.box(x,hh-.074,z,w+.067,.086,d+.086,0x86a6b2);
 g.box(x,hh+.012,z,w+.126,.116,d+.105,salt);
 g.box(x,y+.062,z,w+.12,.146,d+.109,0xb1bbbb);
 if(doorway){
  const dx=x-w*.137;
  vault(g,dx,y,edge+.06,.278,.65,.088,.145,0xd9e3d2,salt,10);
  g.box(dx,y+.359,edge+.032,.568,.728,.052,0x225885);
  g.ball(dx,y+.65,edge+.037,.274,.287,.063,0x357ca3,10,6);
  for(let k=-2;k<=2;k++)g.box(dx+k*.096,y+.331,edge+.069,.077,.598,.032,0x348db4);
  g.ball(dx+.144,y+.38,edge+.112,.035,.041,.03,0xeeb64c,6,3)
 }
 for(let side of [-1,1]){
  const xx=x+side*w*.306,wy=hh-.445;
  if(doorway&&side===-1&&H<1.88)continue;
  g.box(xx,wy,edge+.016,.236,.425,.048,0x173e62);
  g.box(xx,wy,edge+.049,.173,.33,.026,ink);
  g.box(xx,wy-.247,edge+.087,.451,.056,.198,salt);
  for(let i of [-1,1])g.box(xx+i*.173,wy,edge+.072,.083,.401,.063,0x448caa)
 }
 if(cap){
  g.turned(x,hh,z,[[w*.392,.047,chalk],[w*.405,.357,0xfff0cd],[w*.415,.413,0xa2c4cf],[w*.43,.445,0xfff4d8]],18);
  saltDome(g,x,hh+.463,z,w*.44,cap,0xdde2cb)
 }
}
function vine(ctx,g,x,y,z,w,c){
 const {r}=ctx;
 for(let i=0;i<12;i++){
  let a=i*2.4,X=x+(r()-.5)*w,Y=y+.105*cos(a),Z=z+(r()-.5)*.59;
  const length=.135+(i%3===0?.58:.16)*r();
  cord(g,4,t=>[X+.066*sin(4*t+a),Y-length*t,Z+.071*t],.017,0x505b36,4);
  for(let k=0;k<5;k++){
   const h=Y-k*.176*length,xx=X+.097*sin(k+a);
   blade(g,[xx,h,Z],a+2.4*k,.132,.058,.066,mix(0x276f57,0x88a946,r()));
   if(k<3||r()<.46)g.ball(xx,h+.046,Z+.036,.074+.078*r(),.074,.106,mix(c,0xffc0aa,r()*.45),6,3)
  }
 }
}
function lateen(ctx,x,z,w,j){
 const {shape,night,o,r}=ctx;
 const storm=o===7||o===8,water=-1.045;
 const g=shape('三角帆船 '+(j+1),(n,t,s)=>{
  const a=.88*t+1.27*j;
  n.setPosition(x+.213*sin(a*.414),water+.026*sin(a*1.67),z+.109*cos(a*.735));
  n.setRotationFromEuler(2.19*sin(a),14*cos(.42*a)+23*(j%2===0?1:-1),-3.21*sin(1.56*a));
 });
 const C=[0xc95936,0x167b84,0xefb64b,0x376a9b][(o+j)%4];
 g.turned(0,0,0,[[w*.72,-w*.135,0x393d48,w*.19],[w*.92,w*.031,0x723d2f,w*.301],[w,w*.163,C,w*.322],[w*1.01,w*.2,0xffe9c3,w*.33],[w*.89,w*.197,0x623c2d,w*.275],[0,w*.14,0xbb773e,0]],14);
 g.tube([0,0,0],[0,w*1.94,0],.031*w,.022*w,0x6a3927);
 for(let side of [-1,1]){
  const h=side>0?1.78:1.325;
  for(let i=0;i<6;i++)g.patch(6,1,(u,v)=>{
   const b=(i+v)/6;
   return [side*w*(.042+(.86-.17*side)*u*(1-b)),w*(.296+(h-.296)*b+.142*u),w*(.219*sin(PI*u)*(1-b)+.042),tone(i===1||i===2&&side<0?C:0xfff1ce,.86+.13*sin(PI*u)+.05*b)]
  })
 }
 tri(g,[0,w*1.92,0],[.412*w,w*1.86,0],[0,w*1.75,0],0xe85243);
 const shade=shape('海面倒帆 '+(j+1),(n,t,s)=>{n.setPosition(x+.183*sin(.363*t+1.27*j),water+.046,z);},true,true);
 shade.fade(0,0,0,w*1.18,w*.59,0x124865,.64,18);
 for(let f of [-1,1])for(let i=0;i<21;i++){
  const t=i/23,px=-.81+1.84*t;
  kite(shade,w*px,.005,w*(f*(.196+.185*sin(t*PI))-.358*px),w*r()*.096,.012,.17*f,tint(0xe5fff3,1,.36+r()*.48))
 }
 for(let i=0;i<24;i++){
  const u=r()-.5;
  kite(shade,w*u,.007,w*(.33+r()*.76),w*(.028+.11*r()),.018,.01,tint(storm?0xffb343:0xfff9df,1,.12+r()*.36))
 }
}
// Both birds travel in world space. One crosses the channel while the
// other banks higher above the fishing boats. Keep their playing-view
// silhouettes between the two controls and above the goal markers.
function portBird(ctx,j,flip){
 const path=t=>{
  const bend=t*(j?.444:.607)+j*1.797+ctx.o*.59+.181*sin(t*.47+j);
  return j?
   [flip*(1.34*cos(bend)-.253+.19*sin(1.73*t)),3.12+.218*sin(.754*t+1.26),-10.391+2.472*sin(bend)+.164*cos(t*.58)]:
   [flip*(1.62*sin(bend)-.034+.136*cos(.392*t)),2.056+.148*cos(1.317*t),-9.319+1.384*cos(bend)-.188*cos(1.7*t)];
 };
 let last=NaN,p,yaw,bank,tilt,beat;
 function sample(t){
  if(t===last)return;last=t;
  p=path(t);const a=path(t-.024),b=path(t+.024);
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
  yaw=Math.atan2(dx,dz)*180/PI;
  tilt=-Math.atan2(dy,Math.hypot(dx,dz))*180/PI;
  const curve=dx*(b[2]+a[2]-2*p[2])-dz*(b[0]+a[0]-2*p[0]);
  bank=clip(curve*492082,-24,24);
  const active=smooth((sin(t*1.368+j*1.34)+.39)*1.3);
  beat=4.6+active*(2.8+27*sin(t*(j?15.3:14.6)+.57*j))+3*sin(3.863*t);
 }
 const body=ctx.shape('归港海鸥 '+(j+1),(n,t)=>{
  sample(t);n.setPosition(...p);n.setRotationFromEuler(tilt,yaw,bank);
 });
 body.ball(0,0,0,.059,.056,.149,0xe4ebe9,8,5);
 body.ball(0,.031,.103,.049,.048,.058,0xfff9dd,7,4);
 body.tube([0,.027,.136],[0,.018,.213],.027,.005,0xe29b31,5);
 body.tube([0,.006,-.071],[0,.018,-.199],.03,.037,0x455564,6);
 for(const side of [-1,1]){
  body.ball(.037*side,.045,.126,.01,.009,.012,0x23252e,5,3);
  const wing=ctx.shape('海风·'+(j+1)+(side>0?'右':'左'),(n,t)=>{
   sample(t);n.setPosition(...p);n.setRotationFromEuler(tilt,yaw,bank+side*beat)
  });
  // Two curved feather surfaces share the leading edge and the same root.
  for(const face of [-1,1]){
   wing.patch(9,3,(u,v)=>{
    const z=.056-.108*u*u-(.116+.052*sin(PI*u)-.101*u**4)*v;
    const y=.104*sin(u*2.96)-.067*u+.019*sin(v*PI)+face*.01*(1-u);
    const c=u>.814?0x405463:u>.639?0x93b1ba:face<0?0xbad4db:0xfff9e8;
    return [side*.417*u,y,z,tone(c,1.047-.146*v+.046*sin(PI*u))];
   })
  }
 }
}
W.locations.harbor=function(stage){
 const ctx=workshop(stage,93412,[[0x599ecd,0xc9e7df,0x30476a],[0xe39388,0xffdfaa,0x493962],[0x263354,0x536680,0x1b2449]]);
 const {o,r,shape,shade,night,dusk}=ctx;
 const floor=shape('白阶的灰泥与釉砖'),g=shape('湾畔的白城'),water=shape('潮蓝与背阴处');
 limeStairs(ctx,floor);
 const sea=-1.045,bay=0x39b6b1;
 water.patch(65,72,(u,v)=>{
  let x=u*82-41,z=step(-54,19,v),w=wave(x,z),q=smoothstep(-24,-6,z);
  const base=mix(0x297399,bay,.21+q*.75+.074*w);
  const sun=.19*bell(x,-1.85,2.88)*bell(z,-9,5);
  return [x,sea+.016*w,z,mix(base,0xc6efcd,sun)]
 });
 // Long watercolour strips over the harbour shallows, broken by wavelets.
 for(let i=0;i<440;i++){
  const x=17*r()-8.5,z=-23+r()*18;
  kite(water,x,sea+.024,z,.058+.5*r()**3,.007+.041*r(),.065*sin(z),mix(z<-13?0x247794:0x32969d,0xcbebc1,r()*.36))
 }
 glitter(ctx,()=>[8.8*r()-4.4,sea+.046,-15.4+9.91*r()],62,0xe9fff3,.34);
 const a=o===2||o===4||o===6||o===8?1:-1;
 const mast=shape('旧钟楼与蓝穹'),cx=a*2.862,cz=-6.392;
 const roof=o===3?0x146ca1:o===4?0x389d9b:0x287eaf;
 // Eroded cliff under the town and stair foundations.
 for(let j=0;j<3;j++){
  for(let i=0;i<22;i++){
   let x=(i-10.5)*.689,z=(j-.5)*4.21;
   let c=mix(0x596e76,0xc6ad90,r());
   scallop(g,x,-.904,z,.716+r()*.519,2.31,.372+i%3*.071,c,j,8)
  }
 }
 
 // Main landing breaks between the domed house and the water.
 floor.box(0,-.8,-4.181,9.5,1.254,1.386,0xe9d8ba);
 for(let side of [-1,1]){
  let x=side*2.888;
  const retreat=side===a?3.6:1.223;
  floor.box(x,-.796,-4.75-retreat*.492,3.19,1.25,retreat,0xeeebd5);
  for(let i=0;i<11;i++){
   const xx=x+.279*(i-5);
   floor.box(xx,-.155,-4.708,.269,.079,.237,i%2?0x508da7:0xffedc8)
  }
  for(let j=0;j<4;j++){
   let xx=x+(j-1.5)*.786;
   floor.box(xx,-.028,-4.22,.139,.345,.132,0xe7ebd7);
   floor.ball(xx,.185,-4.22,.11,.093,.107,0xffebbf,7,4)
  }
  floor.box(x,.173,-4.22,2.51,.067,.083,0xfbf3dc);
  shade(x,-.163,-4.101,1.767,.239,.36)
 }
 for(let i=0;i<8;i++){
  const z=-4.935-i*.288,y=-.162-i*.105,x=-a*.19*sin(i*.45);
  let k=1.17-.035*i;
  floor.box(x,y-.228,z,2*k,.438,.306,0xf5eed9);
  floor.box(x,y-.021,z+.113,2*k,.047,.043,0x8db5c5);
  for(let s of [-1,1])floor.box(x+s*(k-.062),y+.026,z,.12,.186,.324,0xfcf2db)
 }
 // A shaded arcade on the opposite landing, trimmed in bougainvillea.
 const ax=-a*3.197,az=-5.508;
 vault(mast,ax,-.176,az,.578,.796,.204,.331,0xf2f0d7,0xfff3d4);
 const o3=o===3;
 saltVilla(ctx,mast,cx,-.17,cz,2.18,2.084,o3?1.439:1.214,roof,true);
 saltVilla(ctx,mast,cx+a*1.741,-.17,cz-.494,1.39,2.024,2.15,0,false);
 if(o===3||o===8)saltVilla(ctx,mast,cx+a*.31,-.41,cz-1.977,1.327,1.68,1.664,0x2e88a5,false);
 const bx=cx-a*1.186,bz=cz-.431;
 mast.box(bx,.702,bz,.816,1.785,.846,0xefe7d1);
 mast.box(bx,1.567,bz,.921,.131,.933,0xfaf1da);
 vault(mast,bx,1.626,bz,.284,.437,.104,.569,0xfff4d6,0xffecc0,12);
 mast.box(bx,1.582,bz+.473,.763,.045,.064,0x3e80a7);
 const gong=shape('海风里的钟摆',(n,t,s)=>{
  n.setPosition(bx,2.25,bz+.083);
  n.setRotationFromEuler(0,0,(12+24*(s?.pulse||0))*sin(t*1.83))
 });
 gong.turned(0,0,0,[[.03,0,0x613623],[.033,-.119,0xa8592f],[.113,-.15,0xffbc57],[.136,-.317,0xbc6b36],[.18,-.374,0xfab950],[.18,-.409,0xffe58b],[.057,-.421,0x8a4927]],12);
 gong.ball(0,-.46,0,.046,.076,.046,0xa96937,7,4);
 const flowers=shape('沿墙开的三角梅与柠檬');
 vine(ctx,flowers,cx+.2,1.109,cz+1.126,1.59,0xe23370);
 vine(ctx,flowers,ax,1.277,az+.075,1.342,0xad306b);
 if(o===5||o===7)vine(ctx,flowers,ax-.08,.117,-4.278,2.17,0xe04d57);
 for(let i=0;i<9;i++){
  let x=(i%2?1:-1)*(1.821+.249*i),z=-3.695-.428*r();
  let h=.696+.2*r();
  jar(flowers,x,-.164,z,h,i%2?0x4689aa:0xb86544);
  tufts(flowers,r,[x,-.168+h*.55,z],0x427756,7,.97);
  petals(flowers,r,x,h*.55-.155,z,.199,i%2?0xe45168:0xffd369,7);
  shade(x,-.16,z,.286,.237)
 }
 // A quay and mooring posts, lowered far enough to keep the bell steps legible.
 for(let j=0;j<13;j++){
  let x=-a*(1.215+.174*j),z=-6.468+.09*cos(j*.48);
  floor.box(x,-.824,z,.171,.109,.995,0xad784e);
  if(j%4===0){
   floor.tube([x,-1.21,z-.335],[x,-.498,z-.335],.068,.064,0x684130);
   floor.ring(x,-.544,z-.335,.089,.045,0xeee1b4,9)
  }
 }
 lateen(ctx,-a*1.49,-8.54,o===1?1.063:1.226,0);
 lateen(ctx,a*.62,-13.374,1.16,1);
 if(o===6||o===8)lateen(ctx,-a*4.46,-13.23,.876,2);
 // Foreground café garden: a scalloped blue awning and a tiled garden path.
 const close=shape('花街、陶罐与遮阳篷');
 close.box(0,-.394,5.95,9.145,1.021,4.887,0xece6cb);
 for(let i=-5;i<=5;i++)for(let j=0;j<3;j++){
  const x=i*.732,z=3.731+.57*j;
  const c=mix(0x638e9f,0xfff4d7,j===0?.42:1);
  close.box(x,.117,z,.718,.043,.535,c);
  if(j===0||o===6)kite(close,x,.143,z,.217,.143,0,j===0?0xf4e3ae:0x82afbe)
 }
 const awn=shape('飘动的条纹篷',(n,t,s)=>{
  n.setPosition(a*2.28,1.04,5.975);n.setRotationFromEuler(-3.67+2*sin(1.607*t),0,1.802*sin(t))
 });
 for(let i=0;i<10;i++){
  const c=i%2?0xfff4d4:o===5?0xe27650:0x3882ae;
  awn.patch(4,6,(u,v)=>[(i+u-5)*.225,-.29*v+.033*sin(PI*u)+.12*sin(PI*v),-1.272*v,tone(c,.932+.066*sin(PI*u))]);
  awn.patch(5,1,(u,v)=>[(i+u-5)*.225,-.29-v*(.096+.156*sin(PI*u)),-1.272-.056*v,tone(c,.812-.152*v)])
 }
 for(let side of [-1,1])close.tube([a*2.28+1.106*side,.132,5.982],[a*2.28+1.106*side,1.079,5.982],.031,.03,0x594733,6);
 shade(a*2.28,.145,5.414,1.545,1.158,.51);
 for(let j=0;j<4;j++){
  const x=-a*(1.274+.662*j),z=5.362+.42*(j%2);
  jar(close,x,.119,z,.954,j===2?0x6299a9:0xb96147);
  tufts(close,r,[x,.66,z],0x347869,12,1.433);
  petals(close,r,x,.698,z,.335,j%2?0xde4872:0xffda73,16);
  shade(x,.147,z,.541,.437,.43)
 }
 // Cliff villages in receding colour bands. Ends are open to the sea.
 const spray=shape('近岸礁石与潮线');
 for(let h of [-1,1])for(let i=0;i<13;i++){
  const j=h===a?1:.58,sz=-7.36+j*(.115*i-.421),xx=h*(3.54-.074*i+.268*r());
  const w=.224+.245*r();
  scallop(spray,xx,-.883,sz,w,w*.773,w*.933,mix(0x54858a,0xcdb88a,r()),i,8);
  spray.ring(xx,-1.01,sz,w*1.26,.019,0x9ddfc6,17,.813);
 }
 for(let j=0;j<11;j++){
  const x=(j/10-.5)*6.98,z=-4.68-r()*1.03;
  if(abs(x)<1.29||a*x>0)continue;
  tufts(flowers,r,[x,-.152,z],0x287769,8,.8)
 }
 const post=shape('花廊与环形藤蔓');
 for(let k=0;k<3;k++)cord(post,14,t=>{
  let angle=t*PI;
  return [ax+.791*cos(angle)+.062*cos(19*t+k),.606+.89*sin(angle)+.052*k,az+.171+.062*sin(7*t+k)]
 },.022,k===1?0x418664:0x4d6845,5);
 for(let j=0;j<29;j++){
  const t=j*PI/28;
  blade(post,[ax+.792*cos(t),.698+.905*sin(t),az+.206],j*2.4,.197,.04,.091,mix(0x276853,0x8aaf57,r()),.09);
 }
 for(let i=0;i<12;i++){
  const x=-a*(2.135+.146*i),z=4.667+.33*sin(1.12*i);
  tufts(post,r,[x,.168,z],0x1d7258,7,.93)
 }
 const ridge=shape('远处的岬角和岸城');
 for(let side of [-1,1])for(let j=0;j<3;j++){
  const z=-20.87-11.3*j,x=side*(15.74+j*5.155),width=10.23+j*4.442,h=2.37+1.43*j;
  ridge.patch(34,11,(u,v)=>{
   let b=PI*u,dy=sin(PI*v)*h*pow(max(0,sin(b)),.655),xx=x+width*cos(b),zz=z+5.63*(v-.5);
   const q=wave(xx/2,zz/2);
   return [xx,-1.39+dy*(.975+.18*q),zz,mix(0x47808a,0x96b388,.34+q*.21+.33*v)]
  });
  for(let i=0;i<16;i++){
   const u=side*(.55+r()*.33),xx=x-width*u,yy=-1.116+pow(1-u*u,.327)*h*(.59+.261*r()),zz=z+.56+r()*2.01;
   const w=.758+r()*.846;
   const hwall=max(.91,yy+1.697);
   ridge.box(xx,yy+.286-hwall*.5,zz,w,hwall,w*.797,0xffeed1); ridge.box(xx,yy+.31,zz,w+.099,.103,w*.867,0xfdf6d8); for(let j=-1;j<=1;j+=2)ridge.box(xx+.251*j*w,yy-.05,zz+w*.407,.152,.228,.058,0x407886);
   if(i%4===0)ridge.ball(xx,yy+.248,zz,w*.42,w*.442,w*.42,0x4486ad,10,5)
  }
 }
 ridge.patch(63,8,(u,v)=>{
  const x=88*u-44,z=-48+7*v,w=wave(x*.23,z*.09);
  return [x,-1.64+(4.86+2.347*w)*sin(v*PI),z,mix(0x47769a,0x88c1c5,.51+.31*w)]
 });
 for(let q=0;q<2;q++)portBird(ctx,q,a);
 return ctx.finish(5*a);
};
// Reed-song garden. Each field stone follows a shared network of joints.
// The individual cut is offset inwards so that living moss grows between stones.
function maple(g,x,y,z,w,a,c){
 const st=[x,y,z];
 for(let j=-2;j<=2;j++){
  const u=a+.54*j,l=w*(1-abs(j)*.17),p=point(x,y+.013,z,l,u);
  tri(g,st,point(x,y+.008,z,.54*l,u-.31),p,tone(c,.66),tone(c,.86),c);
  tri(g,st,p,point(x,y+.009,z,.63*l,u+.28),tone(c,.86),tone(c,1.17),tone(c,1.09));
 }
 stroke(g,st,point(x,y+.004,z,-.31*w,a),w*.045,0x773f26)
}
function mossCourt(ctx,g){
 const {r,o,cells}=ctx;
 const autumn=o>=4;
 const base=0x507444,lichen=0x88a94c;
 // Moss-covered island with irregular banks on all sides.
 g.patch(32,28,(u,v)=>{
  const x=11*u-5.5,z=8.168*v-3.827;
  const w=wave(x,z),k=smoothstep(3.46,4.25,max(abs(x)*.916,abs(z)*.957));
  const rim=smoothstep(4.25,5.48,abs(x)+.24*w);
  return [x,-.104+.021*w+k*(.076*w-.045)-.41*rim,z,mix(0x2c553c,0x8aac47,.31+.172*w+.214*k)]
 });
 function cut(x,z){return [x-.5+.184*(noise(x,z)-.5),z-.5+.178*(noise(z+23,x)-.5)]}
 for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){
  const y=.028*sin(.71*i+.92*j+o)+.019*wave(i,j),x=i+.024*(r()-.5),z=j+.024*(r()-.5);
  cells.push([x,y,z]);
  const corners=[cut(i,j),cut(i+1,j),cut(i+1,j+1),cut(i,j+1)];
  const boundary=[];
  for(let k=0;k<4;k++){
   const a=corners[k],b=corners[(k+1)%4];
   for(let t of [.058+.126*r(),.37+.28*r(),.84+.086*r()]){
    const shrink=.932+.052*r(),px=step(a[0],b[0],t),pz=step(a[1],b[1],t);
    boundary.push([x+(px-x)*shrink,z+(pz-z)*shrink]);
   }
  }
  const light=.46+.33*sin(i*.7+j*.5+o*.339)+.12*r();
  const slab=mix(mix(0x71958c,0xbfbe92,light),0xd6c995,r()*.116);
  const mid=g.v(x,y,z,tone(slab,1.032)),start=mid+1;
  for(let [px,pz] of boundary){
   const w=r(),glint=1-.137*(px-x)-.083*(pz-z);
   const edge=mix(0x3a6162,0x719846,w);
   g.v(px,-.214,pz,0x2d4a39);g.v(px,y-.049,pz,edge);
   g.v(x+.911*(px-x),y,z+.91*(pz-z),tone(mix(slab,lichen,w*.22),glint));
   g.v(x+.672*(px-x),y,z+.672*(pz-z),tone(slab,.943+.078*r()))
  }
  for(let k=0;k<12;k++){
   const a=start+4*k,b=start+4*((k+1)%12);
   for(let s=0;s<3;s++)g.quad(a+s,b+s,b+s+1,a+s+1);
   g.indices.push(a+3,b+3,mid);
   if(r()>.47)continue;
   const [u,v]=boundary[k],R=.045+.058*r(),tu=mix(base,lichen,r());
   scallop(g,u,y-.031,v,R*1.297,R*.84,R*.634,tu,k,6);
   if(k%3===0)for(let l=0;l<3;l++)blade(g,[u,y-.008,v],2.4*l,.056+.045*r(),.038,.023,0xaabd54,.015);
  }
  for(let k=0;k<5;k++){
   const a=r()*TAU,rr=.238+r()*.151;
   kite(g,x+rr*cos(a),y+.002,z+rr*sin(a),.022+r()*.093,.014,.18+cos(a)*.35,tone(slab,.862+r()*.249))
  }
  if(r()<.183){
   const h=x+.273,b=z+.239;
   maple(g,h,y+.005,b,.118,r()*TAU,autumn?0xcb4b28:0xe5aa39)
  }
 }
}
function capStone(g,x,y,z,s,c,trim,n=16){
 const square=(t)=>1/(.15+.85*max(abs(cos(t)),abs(sin(t))));
 const rows=[[.45,0],[.539,.045],[.506,.09],[.32,.133],[.224,.21],[.086,.278]];
 g.patch(n,5,(u,v,i,j)=>{
  const a=TAU*u,r=s*rows[j][0]*square(a),k=s*.084*pow(abs(sin(2*a)),3)*(1-v);
  return [x+cos(a)*r,y+rows[j][1]*s+k,z+sin(a)*r,tone(j===1?trim:c,.726+.277*v-.13*cos(a)-.084*sin(a))]
 })
}
function toro(ctx,g,x,y,z,s,id){
 const {r,shape,shade,o,night}=ctx;
 const stone=0x909985,edge=0xd9d5a7,ink=0x4e6159;
 const rows=[[.47,0,ink],[.454,.133,stone],[.303,.178,0xb0b79b],[.245,.271,ink],[.141,.378,0x7b8c78],[.132,.739,stone],[.19,.806,0xb3b59e],[.345,.83,ink],[.464,.934,stone],[.479,.994,edge],[.28,1.039,ink]];
 g.turned(x,y,z,rows.map(([a,b,c])=>[a*s,b*s,c]),8,PI/8);
 for(let dx of [-1,1])for(let dz of [-1,1])g.box(x+.226*s*dx,y+1.213*s,z+.226*s*dz,.073*s,.437*s,.073*s,ink);
 g.box(x,y+s*1.211,z,.403*s,.442*s,.401*s,0xffca6b);
 for(let a=0;a<4;a++){
  let q=PI*a/2;
  for(let j=-1;j<=1;j++)g.box(x+s*(.223*cos(q)+.092*j*sin(q)),y+s*1.243,z+s*(.223*sin(q)-.092*j*cos(q)),.027*s,.364*s,.027*s,0x674e39)
 }
 capStone(g,x,y+1.408*s,z,s,0x5d7367,0x93a17a);
 g.turned(x,y+s*1.664,z,[[s*.132,0,stone],[s*.128,.077*s,ink],[.092*s,.114*s,edge],[0,.258*s,stone]],10);
 for(let j=0;j<6;j++){
  let a=j*2.4;
  scallop(g,x+.427*s*cos(a),y+s*1.52,z+.427*s*sin(a),s*.099,s*.108,s*.076,mix(0x51813a,0xb4b854,r()),a,6)
 }
 shade(x,y+.018,z,.831*s,.58*s,.56);
 const light=shape('苔灯里的呼吸 '+id,(n,t,state)=>{
  const k=1+.056*sin(t*2.87+id)+.226*(state?.pulse||0);
  n.setPosition(x,y+s*1.227,z);n.setScale(k,k,k)
 },true,true);
 halo(light,0,0,.233*s,s*.637,s*.592,0xffbd56,night?.7:.45);
 light.fade(.24*s,-1.176*s,0,1.272*s,.91*s,0xffc754,night?.504:.167,17)
}
function mapleTree(ctx,g,x,y,z,s,sign,id){
 const {shape,r,shade,o}=ctx;
 const autumn=o>=4||o===2,crimson=o===8||o===7;
 const paint=crimson?[0x783444,0xbf3435,0xf37030,0xfab73d]:autumn?[0x773e32,0xd34a28,0xf39030,0xfcc55e]:[0x275044,0x53893f,0x9ab34d,0xd4cb54];
 const bark=0x583c2e;
 const p=(a,b,c)=>[x+s*sign*a,y+s*b,z+s*c];
 // A slightly twisted trunk, asymmetric forks and broad exposed roots.
 for(let i=0;i<7;i++){
  let a=i*2.399;
  g.tube(p(0,.244,0),p(.676*cos(a),.023,.72*sin(a)),.166*s,.025*s,bark,6)
 }
 const limb=[p(0,0,0),p(-.14,.486,0),p(.094,1.193,.044),p(.373,1.687,-.044),p(.322,2.196,-.083)];
 for(let j=0;j<4;j++)g.tube(limb[j],limb[j+1],s*(.254-.036*j),s*(.211-.034*j),bark,9);
 const centre=p(.578,1.971,0);
 const crown=shape('风里的枫树 '+id,(n,t,state)=>{
  n.setPosition(...centre);
  n.setRotationFromEuler(.972*cos(.91*t+id),2.04*sin(.79*t+id),(.94+2*(state?.pulse||0))*sin(1.33*t+id))
 });
 for(let j=0;j<10;j++){
  const a=TAU*j/9,D=j===9?.072:.79+.618*r(),h=j===9?.686:.133*r()-.301*cos(a)+.24;
  const xx=s*sign*D*cos(a),zz=s*D*.878*sin(a),yy=h*s;
  const f=[centre[0]+xx,centre[1]+yy,centre[2]+zz],k=towards(limb[2],f,.59);
  k[1]-=.123*s;
  g.tube(limb[2+j%2],k,.088*s,.044*s,bark,6);g.tube(k,f,.051*s,.019*s,bark,5);
  for(let b=0;b<6;b++){
   const d=b*2.4,tx=xx+.37*s*cos(d),tz=zz+.287*s*sin(d),ty=yy+.238*s*r(),L=s*(.255+.228*r());
   const base=mix(paint[0],paint[1],.28+r()*.57),lit=mix(paint[1],paint[2],.62+r()*.36);
   crown.ball(tx,ty,tz,L,L*.498,L*.893,(u,v,w,l)=>mix(base,lit,smoothstep(.076,1,.417*v+.42*l+.161-.168*u)),8,4);
   for(let k=0;k<5;k++){
    const t=d+k*2.47;
    const c=mix(paint[1],paint[3],r()*.749);
    maple(crown,tx+L*.879*cos(t),ty+L*(.214+.253*r()),tz+L*.85*sin(t),.121*s,t,c)
   }
  }
 }
 shade(x,y+.023,z,s*1.59,s*1.124,.51);
}
function gardenBridge(ctx,g,flip){
 const {shape,r,o,shade}=ctx;
 const timber=o===5?0x9e673b:0xb33723,top=o===5?0xdeac63:0xe25d36;
 const line=(u,f=0,h=0)=>[flip*(.56-1.51*u)+f,.121+.524*sin(PI*u)+h,-3.78-u*3.61-.419*f*flip];
 for(let i=0;i<18;i++){
  const a=i/18,b=(i+.95)/18;
  g.panel(line(a,-.573),line(a,.573),line(b,.573),line(b,-.573),i%2?0xc5804c:0xba7944,0xe2a25f);
  for(let s of [-1,1])g.panel(line(a,s*.57),line(a,s*.57,-.13),line(b,s*.57,-.13),line(b,s*.57),0x65281f,0x7d301e)
 }
 for(let s of [-1,1]){
  const u=s*.601;
  for(let j=0;j<7;j++){
   const a=j/6;
   g.tube(line(a,u,-.086),line(a,u,.548),.061,.057,timber,7);
   g.ball(...line(a,u,.571),.077,.088,.077,j%3?0x6b3728:0xffcc66,7,4);
   if(j%3===0)g.tube(line(a,u,-.61),line(a,u),.08,.072,0x512c28,7)
  }
  cord(g,18,v=>line(v,u,.455),.047,top);
  cord(g,18,v=>line(v,u,.214),.024,timber);
  cord(g,18,v=>line(v,u,.032),.06,timber)
 }
 shade(.028,-.235,-5.411,1.113,1.633,.433);
}
function koi(ctx,x,z,k){
 const {shape,r}=ctx;
 const body=shape('池中锦鲤 '+k,(n,t,s)=>{
  const a=.55*t+k*1.3;
  n.setPosition(x+.617*cos(a),-.196-.021*sin(a*3),z+.424*sin(a));
  n.setRotationFromEuler(0,-a*180/PI-90+6*sin(t*4.1),0)
 });
 const c=k%2?0xf29b4c:0xf1d89c;
 body.ball(0,.001,0,.25,.039,.095,c,9,4);
 body.ball(.082,.029,-.017,.084,.024,.051,0xe6532e,6,3);
 body.ball(-.108,.025,.013,.064,.019,.059,0xb54f33,6,3);
 for(let j of [-1,1]){
  tri(body,[-.196,0,0],[-.379,0,j*.116],[-.31,0,0],c,0xbe7144,0xeac07d);
  tri(body,[.097,0,j*.073],[-.034,0,j*.149],[-.021,.008,j*.046],c,0xe2b470,0xcca253)
 }
}
function pavilion(ctx,g,x,y,z,w,d){
 const {r,o,night}=ctx;
 const wood=0x743423,roof=0x3b5856,trim=0xe3ae62;
 g.box(x,y+.135,z,w+.282,.269,d+.294,0x676f66);
 g.box(x,y+.307,z,w+.342,.086,d+.377,0xaa7544);
 for(let i=0;i<5;i++)for(let a of [-1,1]){
  let xx=x+(i-2)*w/4,zz=z+a*d*.43;
  g.box(xx,y+1.142,zz,.132,1.826,.128,wood);
  g.box(xx,y+1.762,zz,.277,.135,.228,trim);
  if(i<4&&i!==2){
   const f=xx+w*.122;
   g.box(f,y+1.068,zz,w*.212,1.32,.046,night?0xffbb5d:0xf2dbac);
   for(let b=-1;b<=1;b++)g.box(f+b*w*.062,y+1.068,zz+.031,.026,1.29,.021,0x784a34);
   for(let b=0;b<4;b++)g.box(f,y+.437+b*.367,zz+.037,w*.214,.024,.027,0x815438)
  }
 }
 for(let a of [-1,1]){
  g.box(x,y+1.886,z+a*d*.453,w+.389,.165,.179,0x703124);
  function tile(u,v){
   const k=2*u-1;
   return [x+k*(w*.5+.498-.348*v),y+2.043+v*v*.756+.211*k**6*(1-v),z+a*(d*.5+.484)*(1-v)]
  }
  g.patch(24,9,(u,v,i,j)=>[...tile(u,v),tone(roof,.89+.191*v+(i%2)*.123)]);
  for(let i=0;i<=24;i++)cord(g,5,v=>tile(i/24,v),.023,0x61736a,4);
  cord(g,18,u=>tile(u,0),.053,0x45584e)
 }
 g.tube([x-w*.5-.24,y+2.8,z],[x+w*.5+.24,y+2.8,z],.083,.088,roof,9);
 for(let a of [-1,1]){
  const sx=x+a*w*.389,sz=z+d*.614;
  g.tube([sx,y+2.191,sz],[sx,y+1.58,sz],.013,.012,wood);
  g.ball(sx,y+1.432,sz,.146,.245,.146,0xe95628,10,6);
  g.ring(sx,y+1.637,sz,.091,.081,0x603327,10)
 }
}
W.locations.mossgarden=function(stage){
 const ctx=workshop(stage,5217,[[0x6dabb4,0xd3deba,0x162e39],[0xe69473,0xffc690,0x342c4b],[0x2f4560,0x67748a,0x152637]]);
 const {o,r,shape,shade,night,dusk}=ctx,a=o%2===0?-1:1;
 const g=shape('庭石与细苔'),banks=shape('枯山水与池岸'),wood=shape('朱桥与回廊'),pool=shape('山涧流水');
 mossCourt(ctx,g);
 pool.patch(64,24,(u,v)=>{
  let x=24*u-12,z=-11+21*v;
  const w=wave(x,z),dewy=mix(0x22515b,0x519489,.558+.213*w+.167*sin(x*.77-z*.86));
  return [x,-.269+.015*w,z,tone(dewy,.89+.079*w)]
 });
 for(let j=0;j<264;j++){
  const x=r()*15-7.5,z=-8.432+4.55*r();
  kite(pool,x,-.243,z,.045+.255*r(),.011+.025*r(),.065*wave(x,z),mix(0x2d5e67,0x8ebd9a,.25+r()*.532))
 }
 glitter(ctx,()=>[r()*8.25-4.125,-.208,-6.82+r()*2.68],29,0xfff7cb,.209);
 for(let i=0;i<2;i++)koi(ctx,-a*1.603,-5.251-i*.66,i);
 koi(ctx,2.359*a,-5.91,2);
 for(let j=0;j<3;j++){
  const x=a*(1.97+j*.55),z=-5.036-.534*j;
  for(let i=0;i<7;i++){
   let u=x+.411*r(),v=z-.259+r()*.528;
   ribbon(pool,u,-.206,v,.185,.133,.067,mix(0x418155,0x94b442,r()),0,r,9)
  }
  petals(pool,r,x+.143,-.14,z,.106,0xff8d88,3)
 }
 // Bare stepping stones dissolve into the spring, mossy rock and sedge beyond the formal path.
 for(let side of [-1,1])for(let j=0;j<2;j++)for(let i=0;i<19;i++){
  const x=side*(3.728+.744*j+.23*r()),z=(i-8.4)*.409;
  const h=.13+.204*r(),w=.276+r()*.165;
  scallop(banks,x,-.073,z,w,.383,h,mix(0x365445,0x879442,r()),j+i,7);
  if(i%3===0)tufts(banks,r,[x,h-.123,z],0x468153,8,1.035)
 }
 for(let j=0;j<2;j++)for(let i=0;i<26;i++){
  let x=i*.474-5.88,z=j?-7.5+r()*.432:-3.913+.28*r();
  let h=.185+.236*r();
  if(abs(x-a*(j?-.88:.58))<.614)h*=.47;
  scallop(banks,x,-.155,z,.337+.161*r(),.421,h,mix(0x325245,0x9ab347,r()*.79),i,8);
  if(i%4===0&&h>.177)tufts(banks,r,[x,h-.247,z],0x649346,9,1.79)
 }
 banks.patch(35,16,(u,v)=>{
  const x=34*u-17,z=-16.5+9.21*v;
  return [x,-.031+.199*wave(x,z),z,mix(0x325340,0x8f993a,.51+.29*wave(x,z))]
 });
 gardenBridge(ctx,wood,a);
 pavilion(ctx,wood,-a*1.124,-.12,-8.982,o===3?5.876:4.184,1.822);
 const stones=shape('庭灯与白砂'),sy=.055;
 // Low gravel landing, its curves hand-raked around stones, interrupted by the bamboo spout.
 stones.patch(36,13,(u,v)=>{
  let x=u*11.8-5.9,z=3.575+4.896*v,S=smoothstep(2.1,4.076,abs(x));
  const rim=smoothstep(4.35,5.75,Math.hypot(x,.73*(z-4.96))+.25*wave(x,z))+
   smoothstep(7,8.35,z+.23*wave(x,z));
  return [x,-.061+S*.033*wave(x,z)-rim*.421,z,mix(0xddd4ac,0x778963,.16+.25*S+.117*wave(x,z)+.29*rim)]
 });
 for(let j=0;j<18;j++){
  const X=1.926*a,Z=5.477,R=.39+j*.113;
  let prev;
  for(let k=0;k<=48;k++){
   const t=TAU*k/48,q=point(X,-.038,Z,R+.074*cos(t*3),t,R*.729);
   if(prev&&q[2]>3.645&&prev[2]>3.645)stroke(stones,prev,q,.017,j%3===0?0xafa985:0xc2bd95);
   prev=q
  }
 }
 for(let i=0;i<2;i++)toro(ctx,stones,(i?-a:a)*(i?2.851:2.003),.013,i?-3.963:-4.102,i?.813:1.088,i);
 toro(ctx,stones,a*2.414,-.044,5.982,.749,2);
 if(o===3||o===7||o===8)toro(ctx,stones,-a*1.79,-.017,-7.109,.843,3);
 mapleTree(ctx,banks,a*3.633,-.038,-6.964,1.223,-a,1);
 mapleTree(ctx,banks,-a*4.07,-.101,-5.258,.918,a,2);
 // Low tea basin fed by a pivoting bamboo tube.
 const x=-a*1.881,z=5.741;
 stones.turned(x,-.048,z,[[.434,0,0x314b49],[.674,.187,0x717e63],[.661,.439,0x889778],[.568,.499,0xb1b393],[.468,.49,0x728372],[.432,.387,0x364f4b],[0,.387,0x4d978c]],11);
 stones.ring(x,.359,z,.261,.012,0x99c4ac,22,.796);
 for(let s of [-1,1]){
  const X=x-.781*a;
  stones.tube([X,-.057,z+s*.103],[X,.781,z+s*.103],.058,.047,0xa19852,8)
 }
 const stick=shape('鹿威轻落',(n,t,s)=>{
  const q=(t*.151)%1;
  n.setPosition(x-.779*a,.685,z);
  n.setRotationFromEuler(0,0,a*(7-22*smoothstep(.63,.82,q)+19*smoothstep(.85,1,q)-6*(s?.pulse||0)))
 });
 stick.tube([-.65*a,0,0],[.719*a,0,0],.086,.079,0xb6ab5e,9);
 for(let i=-1;i<=1;i++)stick.tube([i*.53*a,0,0],[(i*.53+.041)*a,0,0],.089,.091,0x6c783f,9);
 for(let i=0;i<17;i++){
  const x=(i%2?1:-1)*(2.783+r()*.948),z=4.068+r()*1.632;
  scallop(stones,x,.043,z,.295,.244,.246,mix(0x425343,0x8c9d4f,r()),i,7);
  tufts(stones,r,[x,.141,z],0x467049,8,1.36)
 }
 for(let i=0;i<31;i++)maple(stones,7*r()-3.5,-.024,3.68+2.194*r(),.135+.131*r(),r()*TAU,i%3===0?0xe5842b:o>=4?0xc94522:0x829d4e);
 for(let j=0;j<3;j++){
  const leaf=shape('溪上的枫叶 '+j,(n,t,s)=>{
   const q=(t*(.119+.014*j)+.338*j)%1;
   n.setPosition((j-1)*2.331+.42*cos(t*1.47+j),2.71-2.877*q,-5.071+.736*sin(t*.47+j));n.setRotationFromEuler(30*sin(4*t+j),t*56,27*cos(5*t+j))
  });
  maple(leaf,0,0,0,.213,1,o>=4?0xd35724:0xe0a439)
 }
 const motes=shape('林下萤火',(n,t,s)=>{n.setPosition(.181*sin(t*.83),.087*cos(1.7*t),.252*cos(t*.352))},true,true);
 for(let i=0;i<(night||dusk?39:15);i++){
  const x=r()*8.441-4.22,z=-7.477+3.29*r(),y=.21+r()*.68;
  motes.fade(x,y,z,.113,.126,0xffbf51,.49,8);
  kite(motes,x,y+.007,z,.032,.024,.122,0xffeda1)
 }
 // Let the gravel bank curl into the water instead of ending
 // at a right angle when looking back towards the bridge.
 const stream=random(8262+o),shore=shape('渚石和细叶');
 for(let j=0;j<=43;j++){
   const t=j/43*PI,x=4.97*cos(t)+.14*sin(t*14),z=3.48+4.02*sin(t)+.14*sin(t*21);
   const h=.23+stream()*.26,k=.29+stream()*.21;
   scallop(shore,x,-.167,z,k,.37+stream()*.13,h,mix(0x496444,0x92a960,stream()),t*3.45,8);
   if(j%4===1)for(let l=0;l<7;l++){
     const a=t+(stream()-.5)*PI;
     blade(shore,[x,-.204+h,z],a,.19+stream()*.27,.13+stream()*.13,.022+stream()*.02,mix(0x4f8b57,0xb1c959,stream()),.11)
   }
 }
 const mountain=shape('竹林与层山');
 for(let j=0;j<3;j++)mountain.patch(48,12,(u,v)=>{
  const x=(u-.5)*66,z=-15-13.972*j+6.64*(v-.5),h=(4.55+j*2.11+1.35*sin(x*.41+j)+wave(x*.247,z*.31))*(1-.29*bell(x,0,4));
  const c=mix(0x214849,0x63967b,.4+.258*wave(x*.6,z*.27));
  return [x,-1.22+h*sin(PI*v),z,mix(c,0x8baf7d,v*.26)]
 });
 for(let i=0;i<52;i++){
  const X=(r()-.5)*25,Z=-11.46-5.129*r(),h=1.89+4.377*r(),a=.443*(r()-.5);
  mountain.tube([X,-.38,Z],[X+a,h,Z],.091,.052,0x536e48,6);
  for(let k=1;k<7;k++){
   let x=X+a*k/7;
   mountain.tube([x,h*k/7,Z],[x,h*k/7+.069,Z],.083,.083,0x809655,5);
   if(k>2)for(let j=0;j<3;j++)blade(mountain,[x,h*k/7,Z],TAU*r(),.35+r()*.72,.144,.119,mix(0x276352,0x8cb54d,r()),.25)
  }
  // Small twigs branch out at the crest, breaking up the flat cut tips.
  for(const side of [-1,1]){
   const q=[X+a*.94+side*(.25+.57*stream()),h*(.971+.056*stream()),Z+stream()*.52-.26];
   mountain.tube([X+a*.89,h*.89,Z],q,.03,.008,0x648047,4);
   for(let i=0;i<5;i++)blade(mountain,q,(side<0?PI:0)+.32*(i-2),.39+.56*stream(),-.41*stream(),.073+.027*stream(),mix(0x397452,0xa1b961,stream()),.124)
  }
 }
 return ctx.finish(a*10);
};
})(window.WindSpace);
