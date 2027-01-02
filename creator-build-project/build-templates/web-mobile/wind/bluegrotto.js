/* The tide has receded just far enough to cross the glowing rock pool.
 * No separate game deck. Grotto, lanterns, pools and caustic light share
 * the Y-up plane and the boat returns to the saved point on its journey. */
(function(W){
'use strict';
const {Shape,clip,smooth,random,mix,tint}=W;
const {PI,sin,cos,abs,pow,sqrt,min,max,hypot,floor,exp}=Math,T=PI*2;
const {line,arc,tri,drop,halo,flare,space}=W.riverside,{shortLens,cumulus}=W.upcountry;
const deep=0x142048,iris=0x273574,azure=0x247daa,sea=0x0a9da9,mint=0x75fbea,white=0xe8fcff,
 ochre=0xdc7541,amber=0xffbc41,candle=0xfff0a7,pearl=0xfffdcd,wine=0x6e353e;
const skies=[0x1476b4,0x384e93,0x203979,0x191e71,0x071747],fogs=[0xffbc83,0xffa989,0xdf91a4,0x9777b7,0x5373b2];
function beyond(o){
 const c=fogs[o.k],r=random(17667),dust=o.part('远潮 · 雾色岬角');
 const day=o.k/4,lit=mix(0xffbd67,0x99ddff,day),cloud=mix(0xe5796f,0x3c5492,day);
 const air=o.air;air.name='远潮与月牙岛';
 // The light path escapes between receding, sloped spits of land. A
 // single sunlit plane and several cooler facets read even at 320 px.
 const hills=[
  [-63.11,1,1.316,1.872],[-52.07,1,1.906,2.374],
  [-44.11,-1,-1.339,2.073],[-35.441,1,3.528,1.319],[-29.172,-1,-2.27,.927]
 ];
 // Sweep a whole cape down to a worn ledge and two submerged rows.
 // Keep the long slope continuous. The low shelves bend around each
 // cove in plan and cross the water at different depths.
 const profiles=[
  [0,0,0,0],[.088,.008,0,0],[.187,.036,0,0],[.31,.096,0,0],
  [.414,.173,0,0],[.53,.282,0,0],[.624,.402,0,0],[.714,.518,0,0],
  [.804,.656,0,0],[.881,.782,0,0],[.931,.862,.031,.41],
  [.967,.922,.181,.73],[.981,.946,.278,.41],[1,.964,.663,.16],
  [1,.988,.913,.78],[1,1,1,.97],[1,1.053,1.46,1]
 ];
 const easeCape=(x,v,k)=>smooth(.423+.358*cos(4.223*x+2.11*k+2.813*v)+.181*sin(9.113*x-v*.617-k));
 for(const [k,[z,sign,start,h]] of hills.entries()){
  const flank=mix([0xe3aa91,0xbf8b8c,0x906880,0x625573,0x414d72][k],
   [0x637cb5,0x4669a3,0x304c84,0x204273,0x192f54][k],day);
  const dusk=mix(0x9c6677,0x122855,day);
  const flash=mix(0xffce87,0x91b5db,day);
  const brine=mix(0xca8b7b,0x2a5684,day);
  dust.patch(159,profiles.length-1,(u,_,i,j)=>{
   const [v,b,l,toe]=profiles[j];
   const d=16*u,x=start+sign*d;
   const grit=.097*sin(2.64*x+k)+.093*cos(4.316*x-k)+.047*sin(8.81*x+k)+.023*cos(18.167*x+.5*k);
   const a=.52+(.357+.099*k)*sin(.66*d-.947*k)+.22*sin(1.229*x+k)+.117*cos(.913*x+1.247*k)+grit;
   // Two wind-carved saddles rather than a row of conical hills.
   // Small cuts only on the skyline; the foot disappears in the tide.
   const fold=.091*sin(1.543*d+1.887*k)+.054*sin(3.747*d-.56*k);
   const saddle=exp(-(((d-(2.895+1.182*(k%3)))/.881)**2));
   const erosion=.036*sin(14.86*x+1.816*k)+.017*sin(28.87*x+.314*k);
   const peak=(.513+.627*a+fold-.117*saddle)*h*(1-exp(-d*.41))-.126+.047*grit;
   const shore=max(.013,peak+.115);
   const dz=2.872*sin(.373*x+k)+.546*cos(.526*x+1.254*k)+.332*grit;
   const bay=clip(.432+.316*sin(2.938*x+.92*k)+.147*cos(4.193*x+1.27*k)+.37*grit);
   const bar=clip(shore*3.32)*(.55+.46*sin(x*4.976+2.19*k)+.327*cos(10.46*x+7*k));
   const surf=.265+1.575*bay+.241*bar;
   const Z=z+dz+v*(1.303+2.892*shore)+.637*sin(3.12*x+k+.58*v)*v*(1-v)+l*surf;
   const y=peak-b*shore+(erosion+.023*grit)*(1-v)**2+(j===16?-.336:j>=10?.075*bar+.037*cos(13.591*x+l*k)-.092*l+.049:0);
   const face=.44*sin(1.438*x+v*.491+k)+.317*sin(3.326*x-v*1.541+.7*k)
    +.064*sin(11.774*x-v*3.86+2*k)+.41*grit;
   const side=smooth(.184+.74*(.46+face)-v*.181);
   const haze=clip(.178-.036*k+.139*v*v+.081*grit+.049*face);
   const edge=smooth((.426-v)*2.796)*smooth((8.39-d)*.341);
   let col=mix(flank,dusk,(1.-side)*(.178+.092*k));
   col=mix(col,flash,(.036+.059*k)*(side+.736*edge)*(.811+.22*day));
   const ledge=clip(l*2.72);
   col=mix(col,brine,.48*ledge);
   const light=.081*grit+.027*face+.027*(v-.53);
   col=tint(col,1+light+.051*ledge+.127*ledge*bar-toe*(.136+.056*k));
   // Fold light, then fade the base under a thin layer of sea mist.
   // Preserve the unbroken water between the two spits of land.
   const lee=easeCape(x+v*(.513+.208*k),v,k);
   const veil=.054+.073*easeCape(x*.4,.12,.273*k);
   const faceCol=mix(col,flash,.111*lee*edge+.046*lee*side);
   return [x,y,Z,mix(faceCol,c,haze+veil*(.368+.632*easeCape(.62*x,v,k))*smooth(1-y*.991))]
  })
 }
 // A bank has one continuous wispy bottom. Merge the billows along
 // its long axis before sweeping the cross section so that one cloud
 // never looks like a row of overlapping balls.
 const moon=1.018-.53*o.k;
 const cotton=o.part('远潮 · 沿着风的云絮');
 const rim=mix(0xffefc6,0xcddffe,day);
 const bank=(x,y,z,f,seed,front)=>{
  const side=x>0?-1:1;
  const warm=mix(cloud,rim,front?.71:.96);
  const shadow=mix(cloud,c,front?.559:.161);
  const points=[[-1.447,.35,.15],[-1.077,.538,.422],[-.716,.681,.731],[-.328,.651,1.099],
    [.213,.511,.719],[.663,.483,.397],[1.032,.346,.287],[1.415,.418,.129]];
  for(let i=0;i<points.length;i++){
    points[i][0]+=.113*sin(seed*2.14+4.16*i);
    points[i][2]*=.826+.23*cos(2.741*i+seed)
  }
  const merge=(a,b,w)=>max(a,b)+.25*w*max(0,1-abs(a-b)/w)**2;
  cotton.patch(104,23,(u,v)=>{
    const a=T*v,b=3.78*u-1.89,w=smooth((1.888-abs(b))/.521);
    let top=.01;
    for(let [s,r,h] of points){
      const q=(b-s)/r;top=merge(top,h*sqrt(max(.0,1-q*q)),.097)
    }
    const buoy=.019*sin(8.51*b-seed)+.013*cos(19*b+1.712*seed);
    const dx=b+.014*sin(4*a+seed)*w;
    const dy=w*(.461*top-.122+.588*(top+.146)*(sin(a)+.023*sin(7*a+15.237*b)))+buoy;
    const dz=(.138+.39*top)*w*cos(a);
    const sun=clip(.392+.423*sin(a)+.17*dx+.248*dy+.059*sin(13.271*b-3.11*a));
    const silver=smooth((sin(a)+.441*b-.56)*2.403);
    let colour=mix(shadow,warm,smooth(.081+.852*sun));
    colour=mix(colour,rim,.431*silver+.022);
    return [x+side*f*dx,y+f*dy,z+f*dz,mix(colour,c,.12+.177*(1-w)+.19*smooth(-sin(a)))]
  })
 };
 bank(-6.136,3.067,-42.34,2.463,14,false);
 bank(6.935,3.229,-43.83,2.245,32,false);
 bank(5.543,2.558,-40.02,1.299,82,true);
 bank(-4.984,2.528,-39.328,1.316,38,true);
 bank(4.373,3.663,-51.31,.543,13,true);
 const x=moon,y=1.81-.079*o.k,z=-75.8;
 const body=o.embers;body.name='月光落在洞里';
 body.ball(x,y,z,1.298,1.298,1.298,(u,v,b)=>{
  const spot=.091*smooth(1-hypot(u-.378,v+.245)*3.14)+.058*smooth(1-hypot(u+.233,v+.462)*4.172);
  return mix(o.k<2?0xfffeed:0xfafcff,o.k<2?0xffbb60:0xffe9bd,clip(.131-.32*v+spot))
 },36,24);
 const sunset=o.part('回光 · 日月外晕',true);
 halo(sunset,x,y,z-1.447,12.867,9.641,lit,.434);
 halo(sunset,x,y,z-1.482,5.933,5.123,mix(0xffdf78,0xb2e9ff,day),.57);
 halo(sunset,x,y,z-1.538,2.328,2.065,0xfffcd5,.618);
 o.blue.moonX=x;
 for(let j=0;j<(day>.31?141:24);j++){
  const X=r()*21-10.5,Y=r()*6+2.326,Z=-23-13*r(),w=.011+r()*.02;
  if(hypot(X-x*.414,Y-2.568)<1.431||Y<2.33)continue;
  if(j%12===0)flare(air,X,Y,Z,w*2.24,0xfffce2,true);
  else air.ball(X,Y,Z,w,w,w,0xcadeff,5,3)
 }
}
// One eroded limestone vault. Sections farther up the throat turn away
// from the near roof, framing a distinctly smaller opening in silhouette.
function throat(u,v){
 const p=lip(u,v);
 if(u<.481||u>.71||v>.169)return p;
 const a=smooth((u-.481)*12.58)*smooth((.71-u)*16.4)*smooth((.169-v)*9.2);
 const r=lip(u-.0188,v),s=lip(u+.0188,v),b=lip(u-.0087,v),c=lip(u+.0087,v);
 for(let i=0;i<3;i++)p[i]+=a*(.134*(r[i]+s[i])+.226*(b[i]+c[i])-.72*p[i]);
 return p
}
function lip(u,v){
 const a=-.177+(PI+.354)*u;
 const ca=cos(a),sa=sin(a),crown=max(sa,0),L=sin(v*PI),k=v;
 const z=-9.467-13.846*v+.301*sin(4.6*a+v*7)+.364*cos(2.14*a+v*8.39);
 const scales=.564*cos(4.14*a+2.3*k)+.34*sin(9*a+5.65*k)+.159*cos(22*a+10*k)+.067*sin(53*a-v*17)+.026*cos(116*a+v*16);
 const fault=.207*sin(1.72*z+.97*a)+.17*sin(5.16*z+1.13*a)+.052*sin(11*z+a);
 const width=4.212-.875*v+.593*L+.536*sin(2.697*PI*v)+scales*.863+fault;
 const tuck=.892*exp(-((u-.639)**2*96+(v-.258)**2*13));
 const h=6.126-1.392*v+scales+.545*L+.172*cos(v*14)+fault-tuck;
 const span=Math.sign(ca)*pow(abs(ca),.781);
 const dome=sa<0?sa:pow(sa,.783);
 const y=h*dome-.383-.176*ca+.112*cos(16*a+z*.265);
 const notch=.523*exp(-((y-.027)**2*1.018));
 // Erosion around the low western joint. Here a steep change in h
 // used to line up with a flat spot in span: tilting up revealed
 // two square stair treads. Carry the bend through the return lip,
 // the strings of droplets and the undercut in the same coordinates.
 const joint=exp(-(((u-.555)*14.42)**2+(v*8.13)**2));
 const heel=exp(-(((u-.593)*41.7)**2+(v*13.3)**2));
 const run=.346*joint-.051*heel;
 const fall=.121*joint-.281*heel+.131*exp(-(((u-.617)*106)**2+((v-.03)*22)**2));
 return [span*(width+notch)+.32+.411*sin(v*4.36)+.279*sa+run,y-fall,z+.192*sin(a*15+v*11)*crown]
}
// Fractured, gently sloping clasts. Thin shelves grow at the wet line;
// the underside is genuinely cut back, with its own shaded vertices.
function limestone(g,x,y,z,w,h,d,phase,shade=.62){
 const c=cos(phase),s=sin(phase),turn=.41*c;
 const levels=[[0,.61,.36],[.129,.842,.483],[.277,.907,.688],[.385,.873,.511],
 [.428,.984,.824],[.653,1,.849],[.729,.917,.718],[.791,.941,.768],[.936,.718,.94],[1,.356,.981],[1.036,0,.845]];
 const f=t=>Math.sign(t)*abs(t)**.683;
 g.patch(16,levels.length-1,(u,v,i,j)=>{
  const [t,k,ao]=levels[j],a=u*T,rr=k*(.945+.103*sin(3*a+phase)+.087*cos(5*a+.537*phase+1.444*t)+.042*sin(8*a-t*4+phase));
  const b=rr*f(cos(a)),e=rr*f(sin(a));
  const X=x+w*(b+.122*c*t+turn*.41*e),Z=z+d*(e-.21*s*t-turn*.41*b);
  const lift=.052*sin(3*a+.661*phase)+.033*cos(6*a+phase)+.028*sin(11*a+3*t);
  const Y=y+h*(t+rr*lift+.128*b*s-.096*e*c);
  const col=mix(0x41445f,0xb3c3cd,shade*.734+.122*sin(5*a+.86*t+phase));
  return [X,Y,Z,tint(col,ao*(.839+.132*c))]
 })
}
// Slice the actual triangles. The same intersections set the profile of
// the worn steps and the shadow under each corner at the moving waterline.
function section(g,y,line){
 const f=g.indices,v=g.positions;
 for(let j=0;j<f.length;j+=3){
  let a=3*f[j],b=3*f[j+1],c=3*f[j+2];
  const A=v[a+1]>y,B=v[b+1]>y,C=v[c+1]>y;
  if(A===B&&A===C)continue;
  if(A===B){const t=a;a=c;c=t}
  else if(A===C){const t=a;a=b;b=t}
  const u=(y-v[a+1])/(v[b+1]-v[a+1]),w=(y-v[a+1])/(v[c+1]-v[a+1]);
  const x=v[a],z=v[a+2];
  line(x+u*(v[b]-x),z+u*(v[b+2]-z),x+w*(v[c]-x),z+w*(v[c+2]-z))
 }
}
function foot(o,side,shell,wall){
 const n=190,near=-4.059,span=18.726;
 const toe=new Float32Array(n+1).fill(5.161);
 // Follow the innermost rock, including the overhanging lower lip.
 function trace(level,back){
  function edge(x,z,X,Z){
   if(x*side<0&&X*side<0)return;
   const a=n*(near-z)/span,b=n*(near-Z)/span;
   for(let i=max(0,Math.ceil(min(a,b)));i<=min(n,floor(max(a,b)));i++){
    const r=x+(X-x)*(i-a)/((b-a)||1);
    if(r*side>1.7)toe[i]=min(toe[i],r*side+back)
   }
  }
  section(shell,level,edge);section(wall,level,edge)
 }
 trace(-.112,0);trace(.204,.047);trace(.612,.207);
 const shore=new Float32Array(n+1);
 for(let i=0;i<=n;i++){
  // The weathered foot can extend beyond the steeper wall. A short
  // angle of repose rounds off protrusions without flattening the rock.
  let x=toe[i];
  for(let j=max(0,i-9);j<=min(n,i+9);j++)x=min(x,toe[j]+.068*abs(j-i));
  shore[i]=x
 }
 const steps=[[-.652,.394,.55],[-.449,.459,.6],[-.237,.377,.713],[-.126,.342,.73],
  [-.056,.292,.816],[-.032,.243,.86],[-.017,.139,.974],[.039,.126,.679],
  [.109,.173,.625],[.165,.137,.803],[.224,-.024,.844],[.312,-.251,.665],
  [.334,-.728,.621],[.166,-2.371,.46]];
 const bench=o.part(side<0?'西壁 · 溶蚀台地':'东壁 · 溶蚀台地');
 bench.cove='stone';
 bench.patch(n,steps.length-1,(u,v,i,j)=>{
  const [h,out,shade]=steps[j],z=near-span*u;
  const x=shore[i],bend=sin(z*1.472+side),lift=.107*bend+.067*cos(z*3.29-side)+.039*sin(z*8.262+side);
  const w=.827+.234*cos(.783*z+side)+.196*bend+.101*sin(5.17*z+v*.76);
  const slit=.052*sin(z*8.632+v*1.77)+.034*sin(z*14.143+side+v*4.);
  const end=1-smooth(i/15)*smooth((n-i)/19);
  const y=h*(.966+.274*bend)+lift+.29*slit-.067*end;
  const p=x-out*w+slit+.042*sin(12.89*v+1.064*z)+end*2.71;
  const col=mix(0x515e77,0xa6a899,clip(.473+lift+.158*sin(.627*z-2.71*v)));
  return [side*p,y,z,tint(col,shade*(.97+.134*bend+.743*slit))]
 })
}
function cavern(o){
 const r=random(1881),g=o.part('层叠的石灰岩 · 洞腔');
 g.cove='stone';
 g.patch(176,61,(u,v)=>{
   const [x,y,z]=throat(u,v);
   const band=.087*sin(37*u+5*v)+.083*cos(97*u-11*v)+.053*sin(273*u+18*v);
   const shell=mix(0x435373,0xabb3c5,.515+.118*sin(19*u+2*v)+.107*v+band);
   return [x,y,z,tint(shell,.841+.167*v+.132*cos(21*v)+band)]
 });
 // The roof turns outwards at the entrance, so a corner never reveals
 // a slice of clear sky through a side wall during a player's orbit.
 g.patch(176,17,(u,v)=>{
   const [x,y,z]=throat(u,0),corr=.291*sin(76*u+7*v)+.184*cos(121*u-5*v)+.122*sin(221*u+16*v);
   const profile=.116*cos(26*u)+.103*sin(83*u)+.071*cos(115*u+7*v);
   const h=smooth(v)*1.623;
   return [x+h*x*1.28+v*.43,y+h*(1.89+max(0,y)*1.121)+v*corr,
    z+2.03*sin(PI*v*.831)+v*corr+.138*sin(v*31+u*56)*sin(v*PI),
    tint(mix(0x505572,0x8191a6,clip(.591+profile)),.974-.192*v+profile)]
 });
 for(const side of [-1,1]){
  const cliff=o.part(side<0?'潮痕 · 西壁':'岩台 · 东壁');cliff.cove='stone';
  // Long transverse notches just above sea level. The micro-stairs have
  // uneven depth and edges but remain outside the playable footprint.
  cliff.patch(86,42,(u,v)=>{
   const z=-3.48-17.124*u+.164*sin(v*18.9+7*u)+.056*cos(56*u+9*v);
   const y=-1.128+11.317*v+.374*sin(.96*z+v)+.121*cos(2.44*z+7*v)+.027*sin(9.1*z+4.6*v);
   const b=.21*sin(31.21*v+u*3.34)+.118*cos(68*v-u*5.46)+.093*sin(u*41.29-v*2.21);
   const base=4.384+.38*sin(z*.912+side)+.212*cos(2.187*z+.961*v)+b;
   const notch=.565*exp(-((y-.163)**2)*1.402);
   const x=base+notch+.341*max(0,4.116-u*30)+.192*sin(36*u+v*4);
   return [side*x,y,z,tint(0x8192a8,clip(.831+.13*cos(v*34.38+u*2.49)+.123*sin(u*37+v*6.2)-.087*notch))]
  });
  for(let j=0;j<10;j++){
   const w=1.097+r()*1.026,z=-6.364-1.718*j;
   limestone(cliff,side*(4.906+w*.708+.618*sin(j)), -1.835,z,w,9.378+3.272*r(),2.179,j+7*side,.493)
  }
  for(let j=0;j<15;j++){
   const z=-4.258+r()*10.997,x=side*(6.171+r()*3.518);
   limestone(cliff,x,-1.787,z,1.866,1.942+r()*.564,1.566,j+.611,.673)
  }
  for(let j=0;j<25;j++){
    const x=side*(3.781+r()*1.198),z=-4.856-7.039*r(),h=.823+3.086*r();
    limestone(cliff,x,-.654,z,.39+.592*r(),h,.463+.851*r(),48+j*side,.62+.091*r())
  }
  for(let j=0;j<13;j++){
    const x=side*(3.748+r()*1.53),z=-8.138-11.116*r(),h=1.708+3.218*r();
    limestone(cliff,x,.433,z,.734+.519*r(),h,.952+.655*r(),56+j*side,.437+.182*r())
  }
  foot(o,side,g,cliff)
 }
 const teeth=o.part('层叠的石灰岩 · 石幔');teeth.cove='stone';
 for(let j=0;j<60;j++){
  const u=.034+.927*r(),v=.021+.776*r();
  if(u>.377&&u<.62)continue;
  const [x,y,z]=throat(u,v),h=.325+r()**1.706*.942,w=.083+r()*.22;
  if(y<2)continue;
  for(let k=0;k<3;k++){
   const X=x+k*.133,Y=y+.143*k,Z=z+.15*k,f=1-.236*k;
   teeth.turned(X,Y+.15,Z,[[.003,-h*f,0x8088a7],[w*.34,-.793*h*f,0xa2a6b8],[w*.473,-.47*h*f,0x929bae],
    [w*.696,-.161*h*f,0x7287a4],[w,.129,0x545e80],[w,.581,0x5e6c88]],9,r())
  }
 }
}
function wash(o){
 const g=o.sea,p=o.hand,r=random(817);
 g.name='月亮的潮道';p.name='蓝洞 · 水下的浅石台';
 // The deep channel, shallows and play surface run together. The shelf
 // drops outside the last footfall in a broken curve, never a square lip.
 const rim=(x,z)=>hypot(x*.833,z*.874)+.151*cos(2.321*x+z)+.132*sin(2.17*z-1.29*x)+.081*cos(3.74*z+2.35*x);
 const radial=t=>{const n=t*2-1;return 8.123*n+59.61*n**9};
 g.patch(167,175,(u,v)=>{
  const x=radial(u),z=radial(v),d=hypot(x,z),k=rim(x,z);
  const edge=smooth((k-4.117)/1.301),pond=smooth((d-2.632)*.699);
  const streak=.116*sin(z*4.721+x*1.97)+.26*sin(x*2.89-z*3.231)*sin(z*1.68+x);
  const light=clip(.596*exp(-.476*(abs(x-.597)+1.6*streak)**2)+.288*smooth(1-d/13));
  const col=mix(0x11234c,0x116394,clip(.528+streak+.34*cos(.912*x+z*.57)));
  const high=mix(0x42e8ed,0xffc584,clip(.87-o.k*.152));
  const channel=mix(mix(col,high,clip(light*(.76+streak))),0x479fcb,.725*smooth((d-14)/14));
  const dap=.116*sin(1.412*x-.347*z)+.091*cos(x*.88+z*2.119)+.063*sin(x*5.57+z*3.646);
  const wash=.524+dap+.097*cos(3.345*x+sin(z*4.18))+sin(.716*x-.841*z)*.092;
  const c=mix(0x0c507b,0x158299,clip(wash));
  const f=mix(0x16315e,0x0bc3df,smooth((wash-.131)*1.531));
  const rock=mix(c,f,pond*.713);
  return [x,(-.114+.036*streak)*edge,z,mix(rock,channel,edge)]
 });
 // The native effect follows the actual water surface. The little
 // broken spray at each contact is also visible to a geometry-only preview.
 g.cove='water';p.cove='stone';
 // Sample the very triangles rendered below the rowlocks, including
 // their vertical displacement. The crossing can differ on port and
 // starboard when the dinghy rolls; a mirrored ripple would drift.
 const stride=168,points=g.positions;
 function row(a,d,count){
  let lo=0,hi=count;
  while(hi-lo>1){
   const i=(lo+hi)>>1;
   if(a>points[i*d+(d===3?0:2)])lo=i;else hi=i
  }
  return lo
 }
 function displaced(i,t){
  const x=points[i],z=points[i+2];
  const a=.818*x+2.21*z-1.669*t,b=-1.482*x+3.18*z+1.064*t;
  return points[i+1]+.017*sin(a)+.01*sin(b)+.004*sin(b*1.97-.67*a)-.003
 }
 o.blue.height=(x,z,t)=>{
  // Only used by the pair of oars. The boat never enters the quiet
  // shallows or the distant curve where the displacement fades.
  const i=row(x,3,167),j=row(z,3*stride,175),a=(i+j*stride)*3;
  const b=a+3,d=a+3*stride,c=d+3;
  const u=clip((x-points[a])/(points[b]-points[a])),v=clip((z-points[a+2])/(points[d+2]-points[a+2]));
  const bottom=displaced(a,t),top=displaced(c,t);
  return (1-max(u,v))*bottom+min(u,v)*top+abs(u-v)*displaced(u>v?b:d,t)
 };

 for(let j=0;j<2;j++){
   const key=j?'fall':'touch';
   let last=0,start=0;
   const flare=o.part(j?'落子 · 蓝光涟漪':'交换 · 蓝光涟漪',true,(n,t,s)=>{
    const hit=s[key];
    if(!hit||s.reduced){n.active=false;return}
    if(last!==hit.id){start=t;last=hit.id}
    const u=clip((t-start)/(j?.712:.903)),w=.19+(.86+.614*(1-j))*(1-(1-u)**2);
    n.active=u<1;n.setPosition(hit.cell%7-3,.017,floor(hit.cell/7)-3);
    n.setScale(w,1,w);flare.opacity=(1-u*u)*.934
   });
   flare.opacity=0;
   for(let k=0;k<14;k++){
     const a=T*(k+.1*r())/14,extent=.071+.214*r(),d=.921+.11*r()-.359*(k%2),bright=k%2?.276:.55;
     flare.patch(6,2,(s,b)=>{
      const u=a+s*extent,R=d+.019*sin(3*u)+.041*b;
      return [R*cos(u),.011,R*sin(u),tint(white,1,bright*sin(PI*s)*sin(PI*b))]
     })
   }
 }
}
function lantern(g,x,y,z,f){
 const p=[[.021,0,wine],[.308,.017,wine],[.339,.072,ochre],[.28,.125,amber],[.197,.158,0xff922d],
 [.245,.244,0xffac2a],[.226,.407,0xffffc9],[.164,.484,pearl],[.229,.521,ochre],[.24,.551,amber],[.135,.654,0xd95625],[.033,.709,wine]];
 g.turned(x,y,z,p.map(([r,b,c])=>[r*f,b*f,c]),16);
 for(let a of [0,PI*.5,PI,PI*1.5]){
  line(g,[x+f*.216*cos(a),y+.091*f,z+.216*f*sin(a)],[x+f*.194*cos(a),y+.551*f,z+.194*f*sin(a)],.018*f,ochre)
 }
 g.ball(x,y+.706*f,z,f*.065,f*.074,f*.065,pearl,8,4);
}
W.grottoLight=lantern;
function star(goal){
 const g=new Shape();
 const x=goal?0:.273,y=goal?.045:.37,z=goal?0:-.279,k=goal?.391:.188;
 if(!goal){
  g.ring(0,.089,0,.469,.043,0xde6522,28);
  g.ring(0,.119,0,.443,.033,0xffe08a,28)
 }
 for(let i=0;i<5;i++){
  const a=T*i/5-.33,pt=(h,u,b)=>[x+h*k*cos(a+u),y+(goal?.298:.11)+k*b,z+h*k*sin(a+u)];
  const p=pt(.06,0,.61),q=pt(1.129,0,.582);
  tri(g,p,pt(.436,-PI/5,.081),q,pearl,amber,0xffffbc);
  tri(g,p,q,pt(.436,PI/5,.081),0xffe694,0xffb724,ochre)
 }
 lantern(g,x,y,z,goal?.727:.343);
 g.ball(x,y+k*1.596,z,k*.262,k*.183,k*.28,pearl,8,5);
 return g
}
function pool(goal){
 const g=new Shape();
 if(goal){
  for(const [x,z,r,c] of [[.085,.077,.277,0x20d5ee],[-.194,-.138,.192,0x30b2ff],[.174,-.232,.11,mint]]){
   g.ball(x,.21,z,r,r*.677,r,(p,h,t)=>mix(0x0854be,c,clip(.716+.281*h-.294*p-.251*t)),13,8);
   g.ball(x-.391*r,.214+.621*r,z-.34*r,.228*r,.092*r,.173*r,white,8,4)
  }
  g.ring(0,.052,.03,.454,.041,0x64dbff,27,.678)
 }else{
  g.patch(29,5,(u,v)=>{
   const a=T*u,r=v*(.471+.027*sin(5*a)+.018*cos(3*a));
   return [cos(a)*r,.032+.023*v*v,sin(a)*r,mix(0x1174c3,0x5fe6ff,.218+.279*v+.219*cos(3*a))]
  });
  for(let j=0;j<3;j++){
   const a=j*T/3,s=cos(a),b=sin(a);
   arc(g,u=>[.452*cos(a+u*1.402),.078,.449*sin(a+u*1.402)],7,.022,mint,5);
   g.ball(.449*s,.146,.449*b,.059,.055,.059,0x37dfff,8,5);
   g.ball(.449*s-.02,.182,.449*b-.02,.022,.015,.02,white,7,4)
  }
 }
 return g
}
W.shorePool=pool;W.starLantern=star;
function tray(){
 const g=new Shape(),f=v=>Math.sign(v)*abs(v)**.646;
 const p=[[.842,.395,.027,0x0d2536],[1.021,.444,.086,0x195271],[1.039,.426,.118,0x398595],[.976,.419,.157,0x21576e],[.438,.187,.164,0x173f56],[0,0,.169,0x14354b]];
 g.patch(31,p.length-1,(u,v,i,j)=>{
   const [w,d,y,c]=p[j],a=u*T;
   const swell=1+.022*sin(3*a)+.017*sin(6*a);
   return [w*f(cos(a))*swell,y,d*f(sin(a))*swell,tint(c,.847+.091*cos(a*4)+.091*sin(a))]
 });
 for(let j=0;j<2;j++){
   const r=.062-j*.013;
   g.ball(.929+.053*j,.177,.204-.091*j,r,r*.828,r*1.069,j===1?candle:0x76c6c3,9,6)
 }
 return g
}
W.coveTray=tray;
// Visual-only contact in the telescope and map. The flooded shelf and
// the lane below the arch sit at different heights. Intersect the sloping
// free surface twice, then test the objects above it before exciting water.
function touchCove(o,ray,field,now,trail){
 const a=ray.o,b=ray.d;
 if(b.y>=-.014)return;
 let t=-(a.y+.064)/b.y;
 if(t<=0)return;
 const ship=o.ship;
 let X=a.x+t*b.x,Z=a.z+t*b.z;
 for(let i=0;i<2;i++){
  const k=hypot(X*.833,Z*.874)+.151*cos(2.321*X+Z)+.132*sin(2.17*Z-1.29*X)+.081*cos(3.74*Z+2.35*X);
  const edge=smooth((k-4.117)/1.301);
  const streak=.116*sin(Z*4.721+X*1.97)+.26*sin(X*2.89-Z*3.231)*sin(Z*1.68+X);
  const s=.818*X+2.21*Z-now*1.669,h=-1.482*X+3.18*Z+now*1.064;
  const live=.08+.92*smooth((max(abs(X),abs(Z))-3.42)/1.68);
  const height=(-.114+.036*streak)*edge-.003+(.017*sin(s)+.01*sin(h)+.004*sin(h*1.97-.67*s))*live;
  t=(height-a.y)/b.y;X=a.x+t*b.x;Z=a.z+t*b.z
 }
 // Ellipsoids are local to the moving keel and its glass, not a fixed
 // screen rectangle. An occluder has to be in front of the water hit.
 const within=(x,y,z,rx,ry,rz,ca=1,sa=0)=>{
  const dx=a.x-x,dz=a.z-z;
  const A=(ca*dx-sa*dz)/rx,B=(a.y-y)/ry,C=(sa*dx+ca*dz)/rz;
  const U=(ca*b.x-sa*b.z)/rx,V=b.y/ry,W=(sa*b.x+ca*b.z)/rz;
  const u=clip(-(A*U+B*V+C*W)/(U*U+V*V+W*W),0,t);
  return (A+u*U)**2+(B+u*V)**2+(C+u*W)**2<1
 };
 for(const {x,y,z} of o.piers){
  if(within(x,y*.37,z,.594,.407,.519)||within(x,y+.223,z,.266,.338,.266))return
 }
 const ca=cos(ship.heading),sa=sin(ship.heading);
 if(within(ship.x,.041,ship.z,.642,.136,.306,ca,sa)||within(ship.x-.022,.218,ship.z,.172,.235,.172)){
   if(trail)return;
   const arm=clip((X-ship.x)*ca-(Z-ship.z)*sa,-.496,.496);
   const side=(a.x-ship.x)*sa+(a.z-ship.z)*ca>0?1:-1;
   ship.tap=now;ship.arm=arm;ship.side=side;
   field.excite(ship.x+ca*arm+.291*side*sa,ship.z-sa*arm+.291*side*ca,.362,now,false);
   return
 }
 if(abs(X)>3.66||Z< -8.811||Z>6.441)return;
 field.excite(X,Z,trail?.133:.451,now,trail)
}
function boat(o,stage){
 const onRoute=Boolean((stage?.initialGoals||stage?.goals||stage?.config?.goals)?.deliveries);
 // Follow progress along the centreline between the tide pools and the
 // arch. A restored view goes directly to the current landing.
 o.blue.piers=[];
 o.blue.touch=(ray,field,now,trail)=>touchCove(o.blue,ray,field,now,trail);
 o.blue.anchor={x:0,z:0};
 o.blue.course=(u,point=o.blue.anchor)=>{
  const a=-.691+u*1.801;
  point.x=.539*sin(a);point.z=-6.067-1.553*u+.146*cos(a*3.81);
  return point
 };
 // The same pivot, angular travel and phase as the skiff vertex pass.
 const blades=o.blue.blades=[{side:-1},{side:1}];
 function stroke(n,t){
  const q=n.rotation,p=n.position;
  if(!q||!p||!Number.isFinite(q.w))return;
  const phase=1.547*t,a=.336*cos(phase),b=.404+.185*sin(phase);
  const x=q.x,y=q.y,z=q.z,w=q.w;
  const ux=1-2*(y*y+z*z),uy=2*(x*y+z*w),uz=2*(x*z-y*w);
  const vx=2*(x*y-z*w),vy=1-2*(x*x+z*z),vz=2*(y*z+x*w);
  const wx=2*(x*z+y*w),wy=2*(y*z-x*w),wz=1-2*(x*x+y*y);
  // Supply the real local axes. Heel and pitch change the wet footprint,
  // even when the centre of the boat does not translate.
  const m=o.blue.ship;
  m.ux=ux;m.uy=uy;m.uz=uz;m.wx=wx;m.wy=wy;m.wz=wz;m.y=p.y;
  for(const hit of blades){
   const h=hit.side;
   const X=p.x-.226*ux+.305*vx+.292*h*wx;
   const Y=p.y-.226*uy+.305*vy+.292*h*wy;
   const Z=p.z-.226*uz+.305*vz+.292*h*wz;
   const L=sin(a)*cos(b),M=-sin(b),N=h*cos(a)*cos(b);
   const dx=L*ux+M*vx+N*wx,dy=L*uy+M*vy+N*wy,dz=L*uz+M*vz+N*wz;
   const length=.671;
   const floor=o.blue.height(X+dx*length,Z+dz*length,t);
   const wet=floor-Y-length*dy;
   let lo=0,hi=length;
   if(wet>0)for(let i=0;i<10;i++){
    const m=(lo+hi)*.5;
    if(Y+dy*m<o.blue.height(X+dx*m,Z+dz*m,t))hi=m;else lo=m
   }
   hit.x=X+dx*hi;hit.z=Z+dz*hi;hit.y=o.blue.height(hit.x,hit.z,t);
   hit.wet=smooth((wet+.004)/.054);hit.depth=wet
  }
 }
 function position(n,t,v){
  const u=v.travel?.[0]??(onRoute?0:.364+.169*sin((v.reduced?0:.382*t)+o.k*.861));
  const w=v.reduced?0:t;
  const a=-.691+u*1.801;
  const ship=o.blue.ship;
  o.blue.course(u,ship);
  const heading=-16.2+12.054*cos(4.34*a);
  ship.heading=heading*PI/180;
  n.setPosition(ship.x,-.174+.014*sin(1.72*w),ship.z);
  const age=t-(ship.tap??-3);
  const pulse=!v.reduced&&age<1.84?exp(-2.938*age)*sin(11.86*age):0;
  n.setRotationFromEuler(1.572*cos(w)+5.44*pulse*(ship.side||0),heading,1.329*sin(w*1.461)-7.86*pulse*(ship.arm||0));
  stroke(n,w)
 }
 const g=o.part('星火号 · 向洞口靠岸',false,position);
 g.cove='skiff';
 // An open, lapstrake dinghy with a dark wet keel, two painted strakes,
 // a narrow ivory sheer and a rounded ash gunwale. Everything rides on
 // a single pivot. Alpha is a material tag, never a transparency mask.
 const type=(a,fn)=>{
  const i=g.colors.length;fn();
  for(let k=i+3;k<g.colors.length;k+=4)g.colors[k]=a
 };
 const cedar=0xc25c32,ash=0xf7d18d,wood=0x94472c,tar=0x3a3440;
 const hull=[[.49,-.038,0x202940],[.67,.028,0x243541],[.813,.081,0x215760],
  [.825,.09,0x286a72],[.829,.094,0x902e24],[.916,.148,0xe44d2a],
  [.922,.151,0x9f3026],[.929,.159,0xd03d23],[.979,.21,0xf25b2e],
  [.991,.216,0xffdfa3],[.996,.228,0xffe3a4],[.997,.232,0xaf3b20],
  [1,.245,0xc74825],[1.012,.25,0x6c392b],[1.017,.261,cedar],[1.015,.279,ash],
  [.993,.29,ash],[.935,.29,0xffc475],[.914,.268,wood],[.863,.183,cedar],
  [.789,.14,0x6e3423],[0,.127,0x964333]];
 g.patch(48,hull.length-1,(u,v,i,j)=>{
   const [r,b,c]=hull[j],a=T*u,x=cos(a),z=sin(a);
   return [r*x*.692,b+.108*abs(x)**3*r,r*z*.331*(1-.31*abs(x)),tint(c,.943-.087*x-.054*z)]
 });
 for(let j=-2;j<=2;j++){
  g.box(0,.163,j*.084,[.88,.733,.471][abs(j)],.026,.078,j%2?wood:cedar)
 }
 for(const x of [-.393,.261]){
  const width=x<0?.308:.39;
  g.box(x,.224,0,.096,.044,width-.002,wood);g.box(x,.251,0,.099,.017,width,0xeb9e55)
 }
 // A small mast and a forked ochre pennant. The hem is folded into
 // the same cloth; the hoist stays fixed when the wind moves the tip.
 g.tube([.427,.205,0],[.427,.928,0],.019,.013,wood,10);
 for(const y of [.257,.692,.884])g.turned(.427,y,0,[[.022,0,tar],[.022,.009,ash],[.018,.018,ash]],10);
 g.ball(.427,.928,0,.023,.026,.023,ash,10,5);
 type(.6,()=>{
  g.patch(14,8,(u,v)=>{
   const w=.299-.066*(1-abs(2*v-1));
   const c=v<.13||v>.87?0xffefad:u<.228?0xe16d28:0xffb939;
   return [.424-w*u,.703+.179*v-.023*u-.011*sin(5*u),.026*sin(u*5.19),tint(c,.912+.098*cos(6.712*u))]
  })
 });
 // Leaded glass on a little teal oil lantern. Its warm middle is
 // emissive. The cap, four stays and foot still take the cave light.
 const x=-.022,y=.177,z=0,v=0x236266,rim=0x589896;
 g.turned(x,y,z,[[.011,0,wood],[.167,0,wood],[.174,.019,v],[.17,.049,rim],
  [.143,.067,ash],[.14,.081,wood],[.156,.094,0xf9b865],[.12,.106,0xfff2bf]],28);
 type(.1,()=>g.turned(x,y,z,[[.131,.091,0xff9a36],[.143,.139,0xffce59],[.151,.216,0xfff1ac],
  [.139,.283,0xfff9ca],[.127,.327,0xffca64],[.113,.348,0xf68028]],28));
 g.turned(x,y,z,[[.13,.331,wood],[.176,.346,ash],[.17,.359,0xbc5a22],[.16,.363,v],
  [.136,.393,rim],[.069,.432,v],[.059,.439,rim],[.053,.462,v],[.058,.472,0xf5aa50],[.04,.481,0xffdf86],[0,.481,wood]],28);
 for(let i=0;i<4;i++){
  const a=PI*(i*.5+.25);
  arc(g,t=>{
   const r=.139+.017*sin(PI*t);
   return [x+r*cos(a),y+.08+.268*t,z+r*sin(a)]
  },5,.007,0xb87538,6)
 }
 arc(g,t=>[x+.036*cos(PI*t),y+.474+.049*sin(PI*t),0],12,.007,ash,6);
 const glow=o.part('船头的星灯',true,position);
 halo(glow,x,y+.217,.122,.498,.486,0xffbd4a,.312);
 halo(glow,x,y+.217,.162,.192,.161,0xfffcd2,.31);
 // Both oars pivot in their own rowlocks and share the wake clock.
 // Their long axis is local Z, the grip points inwards.
 for(const side of [-1,1]){
  const X=-.226,Z=side*.292;
  g.box(X,.271,Z,.076,.046,.055,tar);
  arc(g,t=>[X+.036*cos(t*PI),.301+.041*sin(t*PI),Z],9,.009,0xffc565,6);
  type(.353,()=>{
   // One turned handle widening into the blade. Its tips keep the
   // previous wet length, while the grips stop short of the glass.
   const section=[
    [-.202,0,0,ash],[-.199,.012,.012,ash],[-.193,.018,.018,ash],
    [-.188,.019,.019,0xfedc93],[-.184,.019,.019,v],[-.143,.017,.017,rim],
    [-.135,.017,.017,v],[-.132,.017,.017,ash],[-.128,.015,.015,0xf0a851],
    [-.046,.016,.016,0xc67539],[-.036,.02,.02,ash],[-.028,.021,.021,0xa46633],
    [.021,.021,.021,0xb07145],[.032,.02,.02,ash],[.043,.017,.017,0xffbc68],
    [.295,.017,.017,0xdf803b],[.356,.017,.017,cedar],[.391,.021,.017,0xba562e],
    [.412,.029,.017,0xe89551],[.45,.05,.015,0xf4b467],[.475,.054,.014,0xf0b475],
    [.534,.057,.013,0xe9b379],[.59,.055,.012,0xf7c67a],[.63,.05,.011,0xf3b466],
    [.651,.043,.01,0xe59b4e],[.665,.03,.008,0xd98539],[.67,.017,.005,0xda884d],[.671,0,0,0xbd6c45]
   ];
   g.patch(12,section.length-1,(u,v,i,j)=>{
    const [w,r,h,c]=section[j],d=cos(T*u),a=sin(T*u);
    return [X+r*d,.305+h*a,Z+side*w,tint(c,.984+.054*a-.092*d*d)]
   })
  })
 }
}
// The cap and lamp chamber belong to the same family as the boat.
// They stay in place when lit. Carved rays sit on the stone shelf,
// making the goal readable from overhead without a floating marker.
function pierLamp(g,x,y,z,lit){
 g.cove='skiff';
 const bronze=0x895c3b,cap=0x155060,enamel=0x438489,trim=0xe3af56;
 const foot=lit?0x977045:0x37556a,b=y-.051;
 const tone=(c,d)=>lit?c:d;
 const material=(id,make)=>{
  const j=g.colors.length;make();
  for(let i=j+3;i<g.colors.length;i+=4)g.colors[i]=id;
 };
 material(lit?.784:.856,()=>{
  g.turned(x,b,z,[[.014,.009,foot],[.326,.012,foot],[.352,.043,tone(bronze,cap)],[.356,.074,tone(trim,enamel)],
   [.328,.092,tone(0xffd582,0x48737a)],[.249,.116,cap],[.233,.144,enamel],
   [.241,.166,tone(trim,foot)],[.196,.173,bronze]],26);
  if(lit)for(let k=0;k<4;k++){
   const a=PI*.5*k+.572,pt=(u,t,j)=>[x+u*cos(a)-t*sin(a),b+j,z+t*cos(a)+u*sin(a)];
   const center=pt(.278,0,.148),tip=pt(.558,0,.064),l=pt(.186,-.153,.094),r=pt(.186,.153,.094);
   tri(g,l,tip,center,0xffb432,0xffef96,pearl);tri(g,r,center,tip,0xd97930,pearl,0xffcea6);
   const q=pt(.522,0,.019);
   tri(g,q,l,tip,bronze,ochre,trim);tri(g,q,tip,r,bronze,trim,ochre)
  }
  g.turned(x,b,z,[[.168,.414,cap],[.258,.429,bronze],[.263,.446,tone(trim,enamel)],[.254,.464,cap],
   [.172,.543,enamel],[.114,.567,cap],[.076,.584,enamel],[.052,.601,cap],[.052,.619,tone(trim,bronze)],[0,.619,foot]],28);
  g.ball(x,b+.636,z,.045,.04,.045,tone(0xffe48c,enamel),10,6);
  for(let k=0;k<4;k++){
   const a=T*(k+.5)*.25;
   arc(g,u=>{
     const w=.185+.022*sin(PI*u);return [x+w*cos(a),b+.139+.29*u,z+w*sin(a)]
   },5,.014,tone(bronze,cap),6)
  }
 });
 material(lit?.112:.928,()=>g.turned(x,b,z,[[.171,.163,tone(0xffad3d,0x213649)],[.186,.192,tone(0xffdd83,0x36657a)],
  [.192,.263,tone(0xfffdc2,0x5d8192)],[.177,.372,tone(0xfff6c6,0x324f65)],[.166,.421,tone(0xffab3e,0x1b2c3e)]],28))
}
function starfall(o,stage){
 const r=random(400),tot=(stage?.initialGoals||stage?.goals||stage?.config?.goals)?.beacons||0;
 o.blue.lights=v=>tot?max(0,tot-(v.goals?.beacons??tot)):4;
 // In the last two lamp puzzles a real lantern on the shore switches on
 // together with a constellation deeper in the cave. No second counter.
 for(let j=0;j<4;j++){
  const x=[-2.326,2.313,-1.972,1.989][j],y=[.389,.459,.523,.586][j],z=[-6.297,-6.415,-7.681,-7.72][j];
  o.blue.piers.push({x,y,z});
  const active=v=>j<o.blue.lights(v);
  const solid=o.part('星灯 '+(j+1),false,(n,t,v)=>{n.active=active(v)});
  const dark=o.part('未点燃的灯 '+(j+1),false,(n,t,v)=>{n.active=!active(v)});
  const glow=o.part('星座光晕 '+(j+1),true,(n,t,v)=>{
   n.active=active(v);
   glow.opacity=v.reduced?.936:.837+.128*sin(t*1.969+.7*j)
  });
  glow.opacity=.887;
  limestone(o.hand,x,-.388,z,.621,.736+.066*j,.533,11+j,.776);
  pierLamp(solid,x,y,z,true);pierLamp(dark,x,y,z,false);
  halo(glow,x,y+.236,z+.121,.655,.633,amber,.447);
  drop(glow,x,.058,z+.08,.731,.871,0xff9c39,.381);
  drop(glow,x,y+.058,z,.643,.677,0xff9c39,.399);
  const stars=o.part('水上的星列 '+j,false,(n,t,v)=>{n.active=active(v)});
  for(let i=0;i<6;i++){
   const X=x+r()*1.377-.638,Y=y+1.343+2.45*r(),Z=z-2.856-r()*.668;
   flare(stars,X,Y,Z,.029+r()*.043,mint,true);
   halo(glow,X,Y,Z,.224,.287,0x16e7ff,.293)
  }
 }
}
function reef(o){
 const r=random(1933);
 const fringe=o.part('岸边的蓝珊瑚'),bubbles=o.part('海葡萄和星砂');
 for(const s of [-1,1]){
  for(let j=0;j<27;j++){
   const z=j<16?-5.3+10.3*r():3.951+3.44*r();
   const x=j<16?s*(3.913+.681*r()):s*(1.924+2.096*r());
   const h=.212+.682*r(),w=.251+.269*r(),base=h*.178-.092;
   limestone(fringe,x,-.491,z,w,.523+h*.15,w*1.6,31+j);
   for(let i=0;i<6;i++){
    const a=T*i/6,k=(.48+.52*r())*h,c=[0x1db9c4,0x5de7b3,0x8477ee][j%3];
    const f=(t,u)=>[x+.426*k*t*cos(a)+u*sin(a),base+k*(.21+.656*t)+.128*k*sin(t*PI),z+.426*k*t*sin(a)-u*cos(a)];
    const q=f(1,0);fringe.patch(2,4,(u,v,i,j)=>[...f(v,(u-.5)*.18*sin(PI*v)**.51),mix(0x15579d,c,.272+.698*v)]);
    if(i%3===0)bubbles.ball(...q,.048,.062,.047,j%3===2?candle:mint,6,4)
   }
  }
 }
 // Foreground shingle is in the depth field; opaque dots on the
 // top of the water would move independently of the refracted stones.
 fringe.cove='stone';
 for(let j=0;j<5;j++){
  const dots=o.move('聚拢的夜光浮游生物 '+j,(n,t)=>n.setPosition(.092*sin(t*.991+j),.071*sin(t*.884+j),.043*cos(.381*t)));
  for(let i=0;i<38;i++){
   const x=(r()<.5?-1:1)*(2.694+r()*1.689),y=r()**2*4.791,z=-4.6-r()*6.547;
   const w=.008+r()**3*.029;
   dots.ball(x,y,z,w,w,w,(i+j)%6===1?0xfff2ae:mint,6,3)
  }
 }
}
function dripstone(o){
 const r=random(9214);
 const g=o.part('漫反射 · 覆在玄武岩上的水汽');
 // Low convex ledges and mineral seams instead of an unbroken cliff face.
 for(let s of [-1,1]){
  for(let i=0;i<23;i++){
    const w=.317+r()*.578, X=s*(3.691+r()*1.228),Z=-8.94+r()*4.106,Y=r()*.535;
    limestone(g,X,-.483,Z,w,.491+Y,w*.847,16+i,.881)
  }
  for(let j=0;j<18;j++){
   const x=s*(4.39+r()*1.72),z=5.364-10*r(),y=-.072,w=.137+.259*r();
   g.ball(x,y,z,w,w*.836,w*1.37,(u,v,b,l)=>mix(0x0b365c,0x2ca8c2,.77*l),8,5);
   for(let k=-1;k<=1;k++){
    const X=x+.246*k,Z=z+.083*r(),h=.201+.138*r();
    g.turned(X,y+.124,Z,[[.105,0,0x265d99],[.095,h*.57,0x2887c2],[.06,h*.846,0x46cbe8],[0,h,0xbbfdef]],6,r());
   }
  }
 }
 g.cove='stone';
 const cap=o.part('水滴 · 洞缘蓝萤');
 const shines=o.part('蓝萤晕光',true),springs=[];
 for(let i=0;i<19;i++){
  const u=[.131,.145,.153,.206,.226,.234,.239,.287,.312,.391,.569,.578,.614,.694,.721,.735,.761,.808,.858][i];
  const [X,Y,Z]=throat(u,0);
  const len=(.149+r()*.679)*(abs(X)<1.241?.31:1);
  const pt=t=>[X+.028*sin(4*t+i),Y-len*t+.024,Z+.116*t];
  if(abs(X)<2.783&&Y-len>3.432)springs.push(pt(1));
  arc(cap,pt,7,.008,0x3d6474,4);
  for(let k=1;k<4;k++){
   const [x,y,z]=pt(k/3),w=k===3?.034:.018;
   cap.ball(x,y,z,w,w*1.421,w,k===3?white:mint,7,4);
   if(k===3)halo(shines,x,y,z,.377,.386,0x2fe7f8,.518)
  }
 }
 // A bead forms on one of the actual mineral tips. Its weight, the
 // length of its fall and the surface elevation set the instant of
 // contact. The fragment pass receives its landing, not a timer loop
 // of decorative circles. Use different tips and uneven intervals.
 const drops=[];
 for(let i=0;i<springs.length;i++){
  const [x,y,z]=springs[i];
  const startY=y-.076,dist=startY+.117;
  const b=sqrt(dist/4.905);
  drops.push({x,y:startY,z,b})
 }
 const pick=[1,0,2,1,2,0],wait=[1.041,5.622,8.741,14.527,19.028,25.610];
 const drip=o.blue.dew={x:0,z:0,r:0,a:0};
 const bead=o.part('钟乳尖上的一滴水',false,(n,t,s)=>{
   n.active=false;drip.a=0;
   if(s.reduced||!drops.length||(s.viewPitch||0)>50)return;
   const time=(t+o.k*.712)%30.947;
   for(let i=0;i<wait.length;i++){
    const u=time-wait[i];if(u<-.438||u>2.581)continue;
    const {x,y,z,b}=drops[pick[i]%drops.length];
    if(u<b){
     const size=smooth((u+.44)/.42);
     const d=max(0,u),r=.88+.14*sin(4.282*u);
     n.active=size>.001;
     n.setScale(size*r,size*(1+.523*d),size*r);
     n.setPosition(x,y-4.905*d*d,z)
    }else{
     const u0=clip((u-b)/1.136);
     drip.x=x;drip.z=z;drip.r=.035+1.184*(1-(1-u0)**1.836);
     drip.a=.621*(1-u0)**1.43;
     if(u-b<.16){
       const d=(u-b)/.16;
       n.active=true;n.setPosition(x,-.097+.103*sin(d*PI),z);
       n.setScale(.67*(1-d),1.21*(1-d),.67*(1-d))
     }
    }
    break
   }
 });
 bead.ball(0,0,0,.033,.045,.033,(u,v)=>mix(0x128bc2,0xd6ffff,clip(.58-.43*v-.32*u)),10,6);
 bead.ball(-.012,.016,.021,.012,.014,.01,white,6,4);
}
// Area-weighted vertex normals on the real rock faces. A camera under
// the surface must see the same cave lighting as the eye above it.
function normals(g){
 const v=g.positions,f=g.indices,n=new Float32Array(v.length);
 for(let t=0;t<f.length;t+=3){
  const i=3*f[t],j=3*f[t+1],k=3*f[t+2];
  const a=v[j]-v[i],b=v[j+1]-v[i+1],c=v[j+2]-v[i+2];
  const x=v[k]-v[i],y=v[k+1]-v[i+1],z=v[k+2]-v[i+2];
  const h=b*z-c*y,m=c*x-a*z,l=a*y-b*x;
  n[i]+=h;n[i+1]+=m;n[i+2]+=l;n[j]+=h;n[j+1]+=m;n[j+2]+=l;n[k]+=h;n[k+1]+=m;n[k+2]+=l
 }
 for(let i=0;i<n.length;i+=3){
  const d=hypot(n[i],n[i+1],n[i+2]);
  if(d<1e-8){n[i]=0;n[i+1]=1;n[i+2]=0;continue}
  n[i]/=d;n[i+1]/=d;n[i+2]/=d
 }
 g.normals=n
}

// One immutable, linear 12 m by 22 m distance field, shared between
// the two materials. Each channel is a horizontal slice, including a
// second, higher cut at the underside of the overhanging limestone.
// Recalculate with the rocks, never with the camera or every frame.
function tidalCuts(parts){
 const width=192,height=352,scale=16;
 const bytes=new Uint8Array(width*height*4).fill(255);
 const row=4*width,planes=[-.157,-.111,-.064,.362];
 // Exact sub-texel distance next to the wet edge. Propagate the rest
 // with a two-pass chamfer. At a metre the contact shadow has vanished.
 function cut(t){
  const channel=planes[t];
  function mark(a,b,c,d){
   const x=(a+6)*scale-.5,z=(b+25)*scale-.5;
   const X=(c+6)*scale-.5,Z=(d+25)*scale-.5;
   const i0=max(0,floor(min(x,X))-1),i1=min(width-1,Math.ceil(max(x,X))+1);
   const j0=max(0,floor(min(z,Z))-1),j1=min(height-1,Math.ceil(max(z,Z))+1);
   if(i0>i1||j0>j1)return;
   const dx=X-x,dz=Z-z,k=1/max(1e-9,dx*dx+dz*dz);
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
    const q=i*4+j*row+t,u=i-x,v=j-z,l=clip((u*dx+v*dz)*k);
    const D=(u-l*dx)**2+(v-l*dz)**2;
    bytes[q]=min(bytes[q],Math.round(16*sqrt(D)))
   }
  }
  for(const part of parts)if(part.cove==='stone')section(part,channel,mark);
 }
 for(let i=0;i<4;i++)cut(i);
 for(let j=1;j<height;j++)for(let q=j*row+4;q<(j+1)*row-4;q++)
  bytes[q]=min(bytes[q],bytes[q-4]+16,bytes[q-row]+16,bytes[q-row-4]+23,bytes[q-row+4]+23);
 for(let j=height-2;j>=0;j--)for(let q=(j+1)*row-5;q>=j*row+4;q--)
  bytes[q]=min(bytes[q],bytes[q+4]+16,bytes[q+row]+16,bytes[q+row-4]+23,bytes[q+row+4]+23);
 return {width,height,bytes}
}
W.tidalCuts=tidalCuts;
W.grottoNormals=normals;
W.locations.bluegrotto=stage=>{
 const o=space(stage,true);o.blue={k:o.k,ship:{x:0,z:-6,heading:0}};
 beyond(o);cavern(o);wash(o);reef(o);dripstone(o);boat(o,stage);starfall(o,stage);
 const result=o.finish({blue:o.blue,sky:skies[o.k],fog:fogs[o.k],sunTint:0xe5b5eb,skySlope:10.317,scenicFov:shortLens,
  pitch:[10.877,11.366,10.923,11.576,10.574][o.k],distance:18.832,
  aim:-5.726,yaw:[.747,-2.363,1.379,-1.922,1.738][o.k],playPitch:75.373});
 for(const g of result.parts)if(g.cove==='stone'||g.cove==='skiff')normals(g);
 return result
};
})(window.WindSpace);
