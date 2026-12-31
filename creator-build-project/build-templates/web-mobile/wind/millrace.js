/* Qingxi. The reach under the old watermill is a single stream, from
 * the sluice and timber race to the shallow, slow pool at the ford.
 * The wheel, ripples, shadows and score all advance on the scene clock. */
(function(W){
'use strict';
const {Shape,clip,smooth,tint,mix,rgb,random}=W,
 {PI,sin,cos,sqrt,exp,hypot,pow,abs,min,max,floor,ceil,atan2}=Math,T=2*PI,D=180/PI;
const {space,line,arc,drop,tri,halo}=W.riverside;
const fade=(a,b,v)=>smooth((v-a)/(b-a)),bell=x=>exp(-x*x);
const linen=0xf9ead1,salt=0xfffced,amber=0xd49139,honey=0xffc558,grey=0x7a867a,shale=0x456462,teal=0x216568,
  spruce=0x275349,sage=0x72a656,moss=0x608e3e,grass=0x9bc95b,willow=0x9fca57,clover=0xcde573,
  dark=0x543627,oak=0x915632,wood=0xb57841,ash=0xe3af61,roof=0x37585f,blue=0x304654,
  vermilion=0xc34a2a,ruby=0xe36038,spray=0xcdfaf0,lime=0xffe097;
const sky=[0x338aca,0x3086ce,0x2567bb,0x5f85b6,0x68599f],
 mist=[0xc6ebe1,0xe3f2e7,0xafddd9,0xffe6b7,0xffc893];
const WX=-.923,WY=1.322,WZ=-7.733,WR=1.617,vanes=16;
function varnish(base,highlight,dim){
 return (u,v,w,l)=>mix(mix(dim,base,fade(.04,.737,l)),highlight,fade(.553,1.04,l)*.796)
}
function surface(x,z){
 const a=.636*sin(.683*x+.976*z)+.317*sin(1.42*x-.616*z)+.148*cos(2.717*x+1.938*z);
 const b=.649*sin(1.881*z-x*.369)+.218*cos(z*4.378+.448*x)+.193*cos(x*4.528-z*2.113);
 const reach=fade(-3.41,-8.64,z);
 const middle=.22*sin(.661*z+.213)-1.265*reach+.423*sin(.313*z)*fade(3,8,z);
 const w=4.899-1.556*reach+.181*b+.253*sin(.627*z)+1.122*fade(5.23,13.6,z);
 const wall=z+8.868+.112*a;
 const side=w-abs(x-middle);
 return min(side,wall,.4*side+.6*wall+.492)
}
function bed(x,z){
 const d=surface(x,z);
 const u=.486*sin(2.01*x+.718*z)+.321*cos(2.749*z-.315*x)+.193*sin(3.221*x+1.633*z);
 const s=.55+.32*sin(x*1.12-.334*z)+.141*cos(2.745*z+.64*x);
 const channel=-.196-.186*s-.09*u-.317*bell((x+.7-.38*sin(z*.936))/1.41)*fade(-.217,.942,d);
 const rock=.38+.122*u+.25*s+.036*sin(x*6+z*9);
 const upland=fade(-.462,-9.829,z),outer=fade(9,21,hypot(x,z));
 const rise=(.479+1.316*upland+.611*outer)*fade(.633,5.289,-d)+(.17+.43*upland+.27*outer)*fade(2,6,-d)*sin(.482*x+.392*z);
 return channel+(rock-channel)*fade(.816,-.761,d)+rise
}
function mineral(x,z){
 // Worn shingle in pale brown, jade and blue grey. Keep a calmer
 // deposit underneath the crossing than in the rapid below the wheel.
 const l=.486+.172*sin(3.462*x-2.916*z)+.143*sin(5.38*z+.714*x)+.114*sin(x*1.174+z*.738);
 return mix(mix(0x92a698,0xbeb887,l),0xf2da9f,fade(.551,1.,l)*.719)
}
function river(o){
 const g=o.hand,sea=o.sea;
 g.name='溪床 · 缓流下的青砂';g.cove='bed';
 sea.name='山溪 · 水轮下的浅潭';sea.cove='water';
 g.patch(144,145,(u,v)=>{
  const m=2*u-1,f=v-.546;
  const x=9.28*m+33.66*m**7,z=f*22.708+(f>0?7684:2367)*f**7;
  const h=bed(x,z),d=surface(x,z);
  const k=sin(.944*z+.503*x)+.428*cos(x*1.585-z*2.114);
  const bank=mix(mix(0x446854,0x9eac58,fade(-1,1.61,k)),mix(0x3b8460,0xb3c85e,fade(.264,2.013,k+.641)),fade(-.35,-2.394,d));
  return [x,h,z,mix(mineral(x,z),bank,fade(-.072,.391,h))]
 });
 // Ground contact and shade are baked into the same uneven streambed
 // at load, using only nearby rows. No hovering discs or new draw calls.
 const {positions:P,colors:C}=g;
 const occlusion=new Float32Array(P.length/3);
 for(const [cx,cz,rx,rz,a] of o.summer.shade){
  for(let j=0;j<=145;j++){
   const line=j*145,dz=(P[3*line+2]-cz)/rz;
   if(abs(dz)>=1)continue;
   for(let i=line;i<line+145;i++){
    const dx=(P[3*i]-cx)/rx;
    if(abs(dx)>=1)continue;
    const q=dx*dx+dz*dz;
    if(q<1)occlusion[i]=max(occlusion[i],a*(1-q)*(1-q))
   }
  }
 }
 for(let i=0;i<occlusion.length;i++)if(occlusion[i]){
  C[i*4]*=1-occlusion[i];C[i*4+1]*=1-.861*occlusion[i];C[i*4+2]*=1-.562*occlusion[i]
 }
 delete o.summer.shade;
 sea.patch(123,146,(u,v)=>{
  const x=(u-.5)*16.6,z=-10.67+v*21.31+36.98*v**9;
  return [x,0,z,mix(0x308e95,0x8ac6a4,fade(-.618,.069,bed(x,z)))]
 });
}
const pigments=[0x809389,0x8e9580,0x95997f,0xb39d79,0x9da485,0xbfbc9e,0x778d81,0xd8c89d,0x74847d];
function block(g,x,y,z,a,h,b,c,seed,top=false,n=11,m=7){
 const rot=seed*.74,ca=cos(rot),sa=sin(rot);
 const soft=(x)=>Math.sign(x)*pow(abs(x),.791);
 g.patch(n,m,(u,v)=>{
  const t=T*u,lat=PI*(v-.5),C=cos(lat);
  const U=soft(C*cos(t)),V=soft(sin(lat)),L=soft(C*sin(t));
  const chip=.511*sin(3.176*U+seed+V*4)+.489*sin(4.216*L-seed-3.621*U);
  const r=.999+.092*chip-.084*V;
  const dx=(a*U*ca-b*L*sa)*r,dz=(a*U*sa+b*L*ca)*r;
  const slope=V+.113*L+.146*chip;
  const light=clip(.437+.441*V-.216*U-.169*L+.106*chip);
  let tone=mix(tint(c,.62),mix(c,0xffefd2,.165),light);
  if(top){
   // A moss seam runs down the leeward flank and breaks around chips.
   // Taller exposed faces stay grey. Wet lower facets are shaded by the creek.
   const seam=.532*sin(3.216*U-1.784*L+seed*1.57)+.316*cos(5.789*L+1.39*seed+3.822*V)+.153*sin(7.56*U+5.28*V-4.15*L);
   const age=.525+.474*sin(seed*4.078+.37*x);
   const damp=fade(.017,.163,y+h*slope);
   const mossy=fade(.082,.817,.535*V+.67*seam-.221*U+.276*age-.084)*(.416+.472*age);
   const dye=mix(0x355c3e,0x9aaa50,fade(.2,1.04,light+.266*seam));
   tone=mix(tone,dye,mossy*damp)
  }
  return [x+dx,y+h*slope,z+dz,tone]
 })
}
function shingle(o){
 const r=random(4705),s=o.summer,g=o.part('溪床 · 圆润的小砾石'),q=o.part('石缝里的暖光');
 g.cove=q.cove='bed';
 const big=o.part('湿岸 · 沾苔的石头'),dark=o.part('溪床 · 接地阴影');
 dark.cove=big.cove='bed';big.reflectBank=true;
 // Gravel shoals are deliberately uneven in density. Each pebble is
 // embedded in the bottom, and the broader stones split the current.
 for(let k=0;k<1259;k++){
  const x=(r()-.5)*12,z=-8.53+r()*18.983,y=bed(x,z);
  if(y>-.118)continue;
  const edge=fade(2.73,4.76,max(abs(x),abs(z*.89)));
  const stones=sin(2*x+.914*z)+.722*cos(3.334*z-.423*x);
  if(r()>.439+.439*edge+.191*stones)continue;
  const a=(.041+r()**2*.38)*(.737+.303*edge),b=a*(.526+.417*r()),h=min(a*(.394+.342*r()),-y*.761);
  const c=mix(pigments[floor(r()*pigments.length)],mineral(x,z),.31-.268*edge);
  block(g,x,y+.08*h,z,a,h,b,c,k,false,a<.126?5:7,a<.126?3:4);
  if(a>.092){
   for(let i=0;i<3;i++){
    const X=x+(r()-.5)*.924,Z=z+(r()-.5)*.627,Y=bed(X,Z);
    if(Y>-.093||i===2||i===1&&edge<.22)continue;
    q.ball(X,Y,Z,.063,.037,.058,mix(c,0xd7bf8e,.31),5,3)
   }
  }
 }
 s.rocks=[];
 for(let sign of [-1,1])for(let i=0;i<43;i++){
  const z=-8.836+i*.448+.243*r();
  let l=0,h=9;
  for(let j=0;j<11;j++){const mid=(h+l)*.5;if(surface(sign*mid,z)>.004)l=mid;else h=mid}
  const x=sign*(l+.289-.728*r()),y=bed(x,z);
  if(z<-6.83&&x> -3.062&&x<3.381||abs(x)<3.94&&abs(z)<3.79)continue;
  const w=.245+r()**1.42*.632,k=.24+w*(.472+.448*r());
  const sprig=r()<.77;
  const c=mix(0x2b5054,0xadac94,r());
  block(big,x,y-.126,z,w,k,w*(.51+.243*r()),c,i*1.19+sign,sprig,12,8);
  s.shade.push([x+.051,z+.029,w*1.562,w*1.437,.512]);
  s.rocks.push([x,z,w*.836]);
  block(dark,x+.061,y-.177,z,w*1.57,k*.441,w*1.246,0x44655a,i*1.19+sign,false,7,4)
 }
 for(let [i,[x,z,w,h]] of [[-3.571,-5.315,.621,.519],[-2.984,-5.417,.293,.245],[2.685,-5.936,.561,.512],
    [3.271,-5.417,.41,.45],[3.184,-6.477,.417,.449],[-3.447,5.492,.63,.56],[2.984,5.112,.391,.57],
    [3.461,5.114,.408,.633],[3.641,4.71,.196,.274],[-3.09,4.947,.23,.359]].entries()){
  block(big,x,-.157,z,w,h,w*.717,mix(shale,0x9b9a7a,(i%6)*.147),i*.824,h>.3,17,10);
  s.shade.push([x+.054,z,w*1.39,w*1.26,.472]);
  s.rocks.push([x,z,w*.897])
 }
}

function valley(o){
 const mountains=o.embers,pines=o.air,banks=o.part('溪谷 · 枫树与乌桕'),canopy=o.part('树梢的暖光');
 mountains.name='谷地 · 云气与群山';pines.name='坡后的柳杉';
 const k=o.k,fog=mist[k],air=mix(fog,0x78a5c5,.32),r=random(44901),sun=k<3?0xfffbea:0xffdb98;
 for(let layer=0;layer<3;layer++){
  const R=51-layer*13.436;
  mountains.patch(211,10,(u,v)=>{
   const a=T*u+.347*layer,f=a-.492*layer;
   const comb=.329*cos(a*4-layer)+.173*cos(a*13+3.46*layer)+.073*cos(a*23)+.036*sin(a*43);
   const height=(11.19-2.134*layer)*(1.065+comb);
   const z=R-1.942*v-2.421*sin(f*7-.752*v);
   const face=.492+.215*sin(33*a+v*3.47)+.187*sin(14*a-3.49*v)+.102*sin(63*a-7.27*v);
   const c=mix([0x6791b2,0x3b8396,0x326f6a][layer],[0x94c5c3,0x8ab8a1,0x80ae6a][layer],face);
   return [z*sin(a),height*(1-v)*fade(.076,-.63,cos(a))-.882,z*cos(a),mix(c,fog,.266+.38*v-.089*layer)]
  })
 }
 const distantLeaves=o.part('杉影 · 梳开的枝桠'),tips=[];
 for(let i=0;i<173;i++){
  const a=T*(.285+.448*r()),R=15.171+7.39*r(),x=R*sin(a),z=R*cos(a);
  const base=bed(x,z),h=1.836+r()*3.653;
  const side=cos(a+.91),high=mix(0x569056,0xa3b654,.144+.608*r());
  const hue=mix(0x205363,0x2c673b,r());
  pines.tube([x,base-.514,z],[x+.031,base+h*.667,z],.062,.029,mix(0x39524a,fog,.183),5);
  // Layered, soft cedar tops. The saddle behind the roof breaks up
  // the ridge and leaves a small piece of clear sky above the chimney.
  const w=(.152+.076*r())*h,flank=.771+.248*fade(.1,.536,abs(sin(a)));
  // Small groups of broad round crowns among the slender cedars.
  // Keep the far line open above the house.
  const mixwood=sin(.652*x-.19*z)+.618*cos(.813*z+.52*x);
  if(mixwood>.169||i%6===1){
   const Y=base+flank*h*.749;
   bough(x,Y,z,w*1.362,h*.311,i*.818,true);
   bough(x-w*.756,Y-h*.078,z+w*.514,w*.913,h*.216,i*2.63,true);
   continue
  }
  for(let j=0;j<2;j++){
   const f=.92-.231*j,start=base+h*(.103+j*.306)*flank;
   distantLeaves.patch(7,5,(u,v)=>{
    W.leafOnBough(tips,u,v,i*2.837+j,w*.832,h*.419);
    const q=u*T+.543*i,edge=cos(4*q-1.61*v);
    const bk=.163+.837*sqrt(max(0,1-(v*1.361-.361)**2));
    const z0=w*bk*(1-v**4)*f*(1+.147*edge)*(1-.326*v);
    const c=mix(hue,high,fade(.211,1.22,.186+v*.547+.153*j-.176*cos(q)+.08*edge));
    return [x+.118*v*w+z0*cos(q),start+flank*(v*h*.549-.087*sin(q*3.0)*(1-v)),z+z0*sin(q),mix(c,air,.291+.119*clip(side))]
   })
  }
 }
 const paper=[];
 function bough(x,y,z,w,h,seed,distant){
  const g=distant?distantLeaves:canopy;
  const hue=mix(0x33764d,0x788f37,.489+.443*sin(seed));
  g.patch(distant?8:14,distant?5:10,(u,v)=>{
   W.leafOnBough(distant?tips:paper,u,v,seed,w,h);
   const a=u*T,b=(v-.5)*PI,L=cos(b),x0=L*cos(a),y0=sin(b),z0=L*sin(a);
   const n=.571*cos(5.86*x0+3.09*z0+seed)*sin(y0*7.916+seed)-.326*cos(y0*10.473-7.94*z0-4.67*x0)+.199*sin(13.82*x0-6.44*z0);
   const size=1+.128*n-.067*y0;
   const light=clip(.496+.457*y0-.271*x0-.223*z0+.216*n);
   const c=mix(mix(0x184b48,hue,fade(.11,.53,light)),mix(0x8db446,0xe9d468,light*.47),fade(.531,1.08,light)*.753);
   return [x+w*x0*size,y+h*y0*size,z+w*.959*z0*size,mix(c,air,distant?.227:0)]
  })
 }
 function tree(x,z,h,w,distant){
  const a=bed(x,z),b=x+(r()-.5)*h*.212,c=z+(r()-.5)*.38;
  o.summer.shade.push([x,z,w*.861,w*.771,.621],[x+.354*h,z+.217*h,w*2.2,w*1.74,.366]);
  const root=[x,a-.616,z],then=[x*.47+b*.53,a+.516*h,c],tip=[b,a+.91*h,z];
  banks.tube(root,then,h*(distant?.038:.05),h*.025,distant?0x4f5140:0x694331,7);
  banks.tube(then,tip,h*.031,.051,0x855333,7);
  for(let j=0;j<(distant?6:11);j++){
   const t=j*2.433,rad=(.08+.821*r())*w;
   const X=b+cos(t)*rad,Y=a+(1.047-.298*rad/w+.097*r())*h,Z=c+rad*sin(t);
   if(j%2===0)banks.tube(then,[X,Y,Z],.087,.047,0x614536,5);
   bough(X,Y,Z,w*(.24+.381*r()),h*(.138+.15*r()),r()*11,distant)
  }
 }
 for(let j=0;j<42;j++){
  const x=(j%2?1:-1)*(6.09+7.79*r()),z=-16.53+16.61*r();
  if(z< -10.56&&x>0&&x<5.691)continue;
  tree(x+(x>0?1:-1)*2.99*smooth((z+6.83)/5.91),z,1.562+r()*3.04,.68+1.47*r(),true)
 }
 for(let q of [[-4.26,-9.332,4.71,2.065],[5.113,-9.848,4.114,1.786],[5.02,-6.489,3.37,1.536],
    [-5.69,-3.346,3.468,1.342],[-7.814,-7.348,5.771,1.671],[-2.15,-13.128,3.717,1.961],
    [4.621,-14.748,3.76,2.428],[-9.412,-.014,2.649,1.619],[9.122,-1.311,3.017,1.491]])tree(...q,false);
 // Use one closed bank of cloud per group rather than overlapping
 // bright spheres. Let the warm upper edge show over the far ridge.
 const cl=o.move('山腰飘过的淡云',(n,t)=>n.setPosition(1.37*sin(t*.051),.114*cos(.051*t),.047));
 for(let [j,[x,y,z,w]] of [[-10.47,9.832,-30.1,7.88],[8.264,8.72,-32.83,7.533],
    [3.39,11.541,-36.6,3.773],[-23.346,7.41,-19,6.737],[20.605,7.19,-18.4,5.32],[-1.392,8.421,-31.8,2.769]].entries()){
  W.flightCloud(cl,x,y,z,w,k,j+11,48,16)
 }
 W.brushSurface(distantLeaves,'leaves');distantLeaves.uvs=tips;distantLeaves.pigment='distant';
 W.brushSurface(canopy,'leaves');canopy.uvs=paper;
 canopy.pigment='summer'
}

// Clumps of sedge at water level and the long flexible twigs of the
// old willow. The lush banks taper into a few leaves, never a frame.
function margins(o){
 const s=o.summer,r=random(6406);
 const grass=o.part('溪沿 · 菖蒲和野菊'),hedge=o.part('溪畔 · 低矮的小灌木');
 function shoot(x,y,z,h,w,a,c){
  const b=cos(a),d=sin(a),k=h*(.262+.74*r());
  grass.patch(2,3,(u,f)=>{
   const X=h*f*(1-.29*f),q=k*f*f,m=w*(.207+.794*sin(f*PI))*(1-f**5);
   const v=2*u-1;
   return [x+q*b+v*m*d,y+X+.024*(1-v*v)*f,z+q*d-v*m*b,mix(0x316349,c,f*(1-.13*abs(v)))]
  })
 }
 function daisy(x,y,z,h,white){
  const a=r()*T,w=.03+.04*r(),dx=x+.286*h*cos(a),dz=z+.28*h*sin(a);
  const Y=y+h*.953;
  line(grass,[x,y,z],[dx,Y,dz],.007,0x618c46,4);
  const i=grass.v(dx,Y,dz,0xffbd35);
  for(let j=0;j<10;j++){
   const radius=j%2?w*.546:w,angle=T*j/10;
   grass.v(dx+radius*cos(angle),Y+.012+radius*.626*sin(angle),dz+radius*sin(angle),white?linen:0xffc556);
   grass.indices.push(i,i+j+1,i+1+(j+1)%10)
  }
 }
 for(let sign of [-1,1])for(let i=0;i<70;i++){
  const z=-9.512+r()*23;
  let x=sign*(4.5+r()*4.137);
  if(z<-7&&sign<0)x+=1.172;
  const y=bed(x,z),w=r()*.48+.176;
  if(y<.11||abs(x)<4.59&&z<-6.77)continue;
  const c=mix(0x387345,0x81a34d,r());
  const leafy=.55+.25*sin(z*2.466+x*.34)+.192*cos(x*1.942-z*.79);
  for(let j=0;j<3;j++){
   const X=x+(.56-r())*w,Z=z+(.54-r())*w,R=w*(.579+.24*r());
   const H=bed(X,Z),height=(.213+.436*leafy)*R;
   if((leafy<.291&&j!==1)||H<.018)continue;
   s.shade.push([X+.037,Z+.049,R*1.78,R*1.417,.474]);
   const seed=i+sign*j;
   hedge.patch(7,4,(u,v)=>{
    const t=T*u,l=cos(PI*(v-.5)),a=cos(t)*l,b=sin(t)*l,h=sin(PI*(v-.5));
    const lift=.196*cos(3*t+seed)*l+.148*sin(6*b+4*h+.471*seed);
    const L=clip(.369-.282*a+.482*h-.234*b+.53*lift);
    const tint=mix(mix(0x174b42,c,fade(.13,.776,L)),0xe5d963,fade(.71,1.19,L)*.544);
    return [X+1.239*R*a*(1+lift),H+height*(.054+h+lift),Z+.874*R*b*(1+lift),tint]
   })
  }
 }
 for(const [x,z,w] of s.rocks){
  const a=atan2(z,x),n=4+floor(r()*7);
  for(let j=0;j<n;j++){
   const b=a+.97*(r()-.5),X=x+(w+.129)*cos(b),Z=z+(w+.119)*sin(b),y=bed(X,Z)-.084;
   if(y<-.224||y>1.147||abs(X)<3.719&&abs(Z)<3.991)continue;
   const h=.237+r()*.431;
   const c=mix(0x82b83f,0xd2da64,r());
   shoot(X,y,Z,h,h*.139,T*r(),c);
   if(j%2===0)shoot(X+.062,y,Z+.043,h*.726,h*.129,T*r(),moss);
   if(r()<.181)daisy(X,y,Z,h*1.21,r()>.312)
  }
 }
 // At the water's edge the short grass leans with the stream.
 // Its small sunlit tips lead towards the wheel instead of a fence.
 const field=o.part('树荫里的碎花和野草'),seed=random(2495);
 for(let j=0;j<91;j++){
  const sign=j%2?-1:1,z=seed()*14.51-5.13;
  const x=sign*(5.29+seed()*4.01),y=bed(x,z);
  if(y<.27||surface(x,z)>-.434)continue;
  const w=.331+seed()*.798,lit=seed();
  for(let i=0;i<13;i++){
   const X=x+(seed()-.5)*w*1.9,Z=z+(seed()-.5)*w;
   const Y=bed(X,Z),h=(.066+.137*seed())*(.723+.514*lit);
   if(Y<.096)continue;
   const a=.087*sin(Z*5.307)+seed()*.056;
   const col=mix(0x9fc866,0xead67c,lit*.873);
   const F=field.v(X-.013,Y-.029,Z,0x43714a);
   field.v(X+.011,Y-.029,Z+.015,0x4b8754);
   field.v(X+.022+a*.26,Y+.63*h,Z+.014,mix(col,0x7fb449,.298));
   field.v(X+.041+a*.26,Y+.63*h,Z+.036,col);
   field.v(X+.073+a,Y+h,Z+.074,col);
   field.quad(F,F+1,F+3,F+2);field.indices.push(F+2,F+3,F+4);
   if(i===1||i===6&&lit>.322){
    const Q=X+.071+a,R=Y+h,B=Z+.073;
    field.ball(Q,R,B,.051,.031,.055,lit<.228?0xffcb52:0xfff7ce,5,3);
    field.ball(Q,R+.019,B,.025,.025,.024,0xffc546,4,2)
   }
  }
 }
 // The willow bends only at the tips of its hanging twigs.
 const root=[4.771,bed(4.771,-6.5)+2.09,-6.523];
 const branch=o.part('岸柳 · 横枝');
 const hazel=[0x719946,0x92b34a,0x689854,0x82994c];
 for(let i=0;i<5;i++){
  const X=[4.334,3.916,4.587,4.694,4.223][i],Y=[3.027,3.448,2.944,2.79,3.426][i],Z=-6.435+.553*i;
  const end=[X-.448,Y,Z];
  branch.tube(root,[X,Y+.114,Z],.082,.051,0x755134,7);
  line(branch,[X,Y+.114,Z],end,.029,wood,6);
  const hang=o.move('岸柳 · 垂叶 '+i,(n,t)=>{
   n.setPosition(...end);
   n.setRotationFromEuler(3.74*sin(1.418*t+1.98*i),-.321*i,4.273+3.853*sin(.854*t+1.286*i))
  });
  for(let j=0;j<6;j++){
   const x=(r()-.5)*.633,z=(r()-.5)*.672;
   const l=(.31+r()**.872*1.351)*[1.1,.72,1.126,.881,1.182][i];
   const p=f=>[x+sin(4*f+4.26*j)*.081*f-(.317+.169*cos(j*4))*sin(1.94*f),-l*f,z+.093*sin(7*f+1.444*j)];
   line(hang,[0,0,0],p(0),.011,0x637044,4);
   const hops=ceil(l*8.56);
   for(let k=0;k<hops;k++){
    const a=p(k/hops),b=p((k+1)/hops);line(hang,a,b,.0061,0x658248,3);
    const [dx,dy,dz]=a,E=(k%2?1:-1)*(.086+.009*sin(j*4+1.21*i));
    const c=hazel[(i+j+k)%4];
    hang.panel(a,[dx+E*.827,dy-.05,dz-.04],[dx+E,dy-.21,dz-.058],[dx+E*.134,dy-.1,dz+.026],mix(spruce,c,.761),mix(c,clover,.372))
   }
  }
 }
 W.brushSurface(hedge,'leaves',.91);hedge.pigment='summer';
}
// A riverside mill. The upper storey sits on a real stone skirt. All
// rafters continue to the rear gable. The main axle enters the masonry.
function millhouse(o){
 const g=o.part('听溪 · 白墙木磨坊'),frame=o.part('窗沿 · 晒谷小廊');
 const flowers=o.part('窗台上的天竺葵'),r=random(45);
 const X=1.131,front=-9.22,rear=-13.84,w=3.183,peak=5.796,eave=3.218,mid=(front+rear)*.5,deep=front-rear;
 const wall=0xffecbe,cream=0xfff1d4;
 const beam=0x8a5432;
 function pane(x,y,z,width,height,light,shadow){
  const f=(u,v)=>[x+u*width*.5,y+v*height*.5,z];
  g.panel(f(-1,1),f(1,1),f(1,-1),f(-1,-1),shadow,light)
 }
 function windowBox(x,y,z,width,height,shade=true){
  // One delivery lights one window. The same glazing is reflected
  // in the stream when the camera drops below the roofline.
  const slot=y>3?(o.k===4?1:0):x>X&&x<X+1?0:-1;
  const glow=o.k>=3&&slot>=0?o.part('回信 · 窗灯 '+(y>3?'阁楼':'小廊'),true):null;
  if(glow){
   glow.opacity=0;
   let litAt=-1;
   glow.animate=(n,t,state)=>{
    const lit=state.docked?.[slot];
    if(!lit)litAt=-1;
    else if(litAt<0)litAt=t;
    const value=!lit?0:state.reduced?.954:.954*fade(.061,.842,t-litAt);
    glow.opacity=value;
    n.active=value>.001
   }
  }

  frame.box(x,y,z,width+.173,height+.187,.129,dark);
  frame.box(x,y,z+.074,width+.081,height+.089,.062,wood);
  for(let k=0;k<4;k++){
   const a=x+(k%2-.5)*width*.502,b=y+(floor(k/2)-.5)*height*.5;
   const light=o.k===4&&k!==0?0xffda7b:0xa9d8bd,top=k<2?0x336269:0x1e484f;
   pane(a,b,z+.12,width*.458,height*.446,mix(top,light,k<2?.48:.75),top);
   if(glow){
    const p=(u,v)=>[a+width*u*.229,b+height*v*.223,z+.126];
    glow.panel(p(-1,1),p(1,1),p(1,-1),p(-1,-1),k<2?0xffc459:0xe58c39,k<2?0xfff1ab:0xffc359)
   }
  }
  frame.box(x,y-height*.5-.091,z+.118,width+.31,.103,.347,ash);
  if(shade)for(let sign of [-1,1]){
   const x1=x+sign*(width*.699+.146);
   frame.box(x1,y,z+.077,width*.404,height+.16,.074,0x2a6660);
   for(let j=0;j<6;j++)frame.box(x1,y+(j-2.5)*height*.154,z+.119,width*.348,.067,.033,0x599486);
   for(const j of [-.318,.317])frame.box(x1-sign*.092,y+height*j,z+.149,width*.281,.041,.022,0x504036)
  }
 }
 function bloom(x,y,z,l){
  frame.box(x,y,z,l,.272,.327,0xa56237);
  for(const h of [y-.085,y+.111])frame.box(x,h,z+.016,l+.052,.052,.363,0xcf8b4e);
  for(let i=0;i<16;i++){
   const X=x+l*(r()-.5),Y=y+.176+r()*.157,Z=z+(r()-.5)*.381;
   flowers.ball(X,Y,Z,.121,.133,.147,varnish(moss,0xb9cc5d,spruce),7,4);
   const c=r()>.268?(r()>.49?0xec6a39:0xc64527):linen;
   flowers.ball(X+.031,Y+.074,Z+.094,.073,.069,.073,c,8,5)
  }
 }
 // Cross-beams pick up the mill's weight. Faceted limestone blocks
 // extend below the stream. A darker strip marks recent high water.
 g.box(X,.166,mid,2*w+.082,1.781,deep+.169,0x454d43);
 for(let j=0;j<5;j++){
  for(let i=0;i<12;i++){
   const dx=(i-5.5)*.529+(j%2?.093:-.043);
   const x=X+dx,y=-.128+j*.275,z=front+.143;
   const c=mix(0x586161,0xb6a888,.131+.65*r()+j*.034);
   block(g,x,y,z,.313,.169,.177,tint(c,j<2?.769:1),.175*cos(i),i%4===0,7,4)
  }
 }
 g.box(X,2.174,mid,2*w,2.298,deep,wall);
 for(const sign of [-1,1]){
  const z=sign>0?front:rear;
  tri(g,[X-w,eave-.04,z],[X,peak,z],[X+w,eave-.04,z],wall,0xd7b782,cream);
  const xx=X+w*sign;
  for(let j=0;j<=5;j++){
   const Z=front-deep*j/5;
   g.box(xx,2.154,Z,.143,2.48,.131,beam);
   if(j>0&&j<5){
    g.box(xx+.091*sign,2.18,Z-.449,.083,.766,.641,dark);
    for(const u of [-.14,.14])g.box(xx+.149*sign,2.18,Z-.449+u,.022,.653,.23,0x42747a)
   }
  }
  for(const y of [1.118,2.962,3.196])g.box(xx,y,mid,.192,.153,deep+.148,wood)
 }
 for(let i=0;i<=6;i++){
  const dx=w*(i-3)/3,x=X+dx,h=peak-abs(dx)*.812;
  for(let z of [front+.084,rear-.084]){
   if(i===3||i===5)continue;
   g.box(x,(h+1.121)/2,z,.139,h-1.121,.165,beam)
  }
 }
 for(let z of [front+.163,rear-.161]){
  for(const y of [1.182,2.959,3.196])g.box(X,y,z,w*2+.143,y<2?.238:.152,.179,beam);
  for(const h of [-1,1]){
   line(g,[X+h*2.704,3.261,z],[X+h*1.089,4.389,z],.073,wood,4);
   line(g,[X+h*1.041,3.287,z],[X+h*1.47,3.779,z],.059,wood,5)
  }
  g.box(X,5.117,z,.117,1.156,.146,beam)
 }
 const f=front+.224;
 windowBox(X,4.068,f,.947,1.086);bloom(X,3.441,f+.254,1.336);
 windowBox(X+.115,2.109,f,.902,1.179,false);
 windowBox(X+2.637,2.089,f,.536,1.126,false);
 windowBox(X-2.693,2.117,f,.454,.824,false);
 for(let y of [1.481,2.748]){
  line(g,[X-.613,y,front+.192],[X+.827,y,front+.192],.061,wood,5)
 }
 const door=X+1.447;
 frame.box(door,2.041,f,1.214,1.841,.173,dark);
 for(let j=0;j<8;j++)frame.box(door+.13*(j-3.5),2.034,f+.119,.119,1.649,.072,mix(0x295c57,0x488174,r()));
 for(let y of [1.387,2.686])frame.box(door,y,f+.174,1.02,.118,.053,0x205551);
 frame.ball(door-.387,1.995,f+.216,.037,.048,.053,honey,8,6);
 // Eaved balcony, braces and stairs.
 const deck=front+.669;
 for(let j=0;j<9;j++)frame.box(X+1.258,1.083,front+.245+j*.139,3.921,.103,.13,wood);
 frame.box(X+1.261,.968,deck+.733,4.024,.175,.118,beam);
 for(let x of [.597,1.195,2.013,2.766,3.472,4.24]){
  if(x<1.17)continue;
  frame.box(x,.464,deck+.582,.171,1.924,.163,dark);
  frame.box(x,1.544,deck+.659,.109,.832,.103,wood);
  line(frame,[x,.337,deck+.582],[x,.966,deck-.139],.081,beam,5);
  frame.box(x,2.001,deck+.657,.14,.117,.157,ash)
 }
 for(let y of [1.514,1.94])frame.box(2.713,y,deck+.646,3.142,.087,.094,wood);
 for(let j=0;j<18;j++){
  const x=1.27+.172*j;frame.box(x,1.541,deck+.641,.049,.692,.059,oak)
 }
 bloom(1.906,1.716,deck+.854,1.512);
 // Overlapping courses with a separate underside. A warm strip along
 // the fascia is visible even at the high playing angle.
 const tiles=o.part('青瓦 · 两面斜坡');
 for(let sign of [-1,1]){
  const slope=(u,z,h)=>[X+sign*u,peak-u*.818+h,z];
  const F=front+.739,B=rear-.533;
  tiles.panel(slope(0,B,0),slope(w+.526,B,0),slope(w+.526,F,0),slope(0,F,0),blue,roof);
  tiles.panel(slope(.0,B,-.152),slope(w+.526,B,-.152),slope(w+.526,F,-.152),slope(.0,F,-.152),0x634633);
  for(let i=0;i<14;i++){
   const a=i*.263,b=a+.281;
   for(let j=0;j<16;j++){
    const z=F-(F-B)*j/16,z2=z-(F-B)/16+.009;
    const c=mix(0x304f55,0x5a8782,.107+.216*r()+(sign<0?.395:.06));
    tiles.panel(slope(a,z,.032),slope(a,z2,.032),slope(b,z2,.076),slope(b,z,.076),tint(c,.749),tint(c,1.076));
    tiles.panel(slope(b,z2,.028),slope(b,z,.028),slope(b,z,.077),slope(b,z2,.077),blue,tint(c,.84))
   }
  }
  for(const z of [F+.011,B-.013]){
   tiles.panel(slope(0,z,.104),slope(w+.523,z,.104),slope(w+.523,z,-.13),slope(0,z,-.13),ash,beam);
   line(tiles,slope(0,z,.131),slope(w+.565,z,.131),.066,roof,8)
  }
  for(let j=0;j<9;j++){
   const z=F-.196-.697*j;
   line(tiles,slope(w-.816,z,-.158),slope(w+.443,z,-.158),.093,beam,5)
  }
 }
 line(tiles,[X,peak+.142,front+.871],[X,peak+.142,rear-.614],.132,roof,10);
 g.box(X+1.786,4.566,mid-1.071,.593,2.636,.644,0xb16c43);
 for(let j=0;j<3;j++)g.box(X+1.786,5.792+j*.204,mid-1.071,j===0?.602:.735,.134,.764,j===2?blue:0x90472c)
}

// The folded leaves go downriver. Their berths come from the real
// delivery cells. Clearing the other objectives later does not create
// extra boats, and a resumed game shows only mail already delivered.
function downriver(o){
 const s=o.summer,boats=[];
 let departure=-1;
 s.reset=(v,t)=>{
  departure=-1;
  const lines=v.postRoutes||[];
  for(let i=0;i<boats.length;i++){
   const p=boats[i],lane=lines[i]||[],last=lane[lane.length-1];
   p.bound=Number.isInteger(last);
   p.anchor=p.bound?last%7-3:0;
   p.exit=p.bound?floor(last/7)-3:0;
   p.docked=p.bound&&!lane.some(j=>v.board[j]?.post==='cart');
   p.arrived=p.docked?t-1:-1;
   p.active=false;p.last=-1
  }
 };
 s.launch=t=>{
  if(s.reduced||departure>=0||!boats.length)return 0;
  departure=t;return boats.length>1?2872:2468
 };
 s.moored=boats;
 s.endYaw=o.k===4?.136:o.k===3?3.289:undefined;
 for(let j=0;j<o.k-2;j++){
  const ferry=o.part('叶舟 · 寄往下游 '+j),ripple=o.part('船头分开的水纹 '+j,true);
  const p={active:false,bound:false,docked:false,last:-1};
  boats.push(p);
  // The same folded hull as the token, with its little sail upright
  // and a single five-petalled seal as the letter catches the wind.
  for(let side of [-1,1])ferry.patch(21,7,(u,t)=>{
   const a=u*2-1,r=sin(PI*u)**.717;
   return [.328*r*t*side,.156*(1-r)+.122*t*t-.028,.591*a,
    mix(j?0x1a513f:0x285834,j?0xa9cf5a:0xd4dd63,.058+.829*t*t+.095*u)]
  });
  // A thin inner fold covers the low point of the hull, so the green
  // of the stream cannot be seen through the keel. A central vein and
  // three radiating pairs describe one leaf in the close, low lens.
  const deck=(u,t)=>{
   const r=sin(PI*u)**.699;
   return [.314*r*t,.03+.132*(1-r)+.064*t*t,.583*(u*2-1)]
  };
  for(const side of [-1,1]){
   ferry.patch(23,6,(u,t)=>{
    const shade=fade(.67,1,t);
    const c=mix(j?0x629d52:0x8bb34d,j?0xaac754:0xc4d956,.589*t+.411*u);
    return [...deck(u,t*side),mix(c,j?0x448648:0x628739,.38*shade)]
   });
   for(let i=0;i<3;i++){
    const near=.234+i*.189;
    ferry.patch(7,1,(t,v)=>{
      const [x,y,z]=deck(near+.126*t+.021*t*t+.011*v*(1-t),side*t*.878);
      return [x,y+.004,z,tint(0xdada67,.952)]
    })
   }
  }
  ferry.patch(20,2,(u,t)=>{
    const [x,y,z]=deck(u,0);
    return [x+.016*(t*2-1)*sin(PI*u),y+.01-.005*abs(t*2-1),z,0xe4e78d]
  });
  const mast=[-.105,.032,-.13],top=[-.135,.779,-.126];
  line(ferry,mast,top,.018,0x6b5225,7);
  const sail=(v,h)=>{
   const arch=sin(PI*v)*sin(PI*h)*.118;
   return [-.14+h*(.083+.454*(1-v))-.076*v,
      .184+.497*v+.022*sin(PI*h)+.121*h*(1-v),
      -.117+.144*h+arch+.018*v]
  };
  ferry.patch(14,14,(h,v)=>{
   const rim=max(fade(.946,.99,v),fade(.052,0,v));
   const c=mix(0xe7b26a,0xfff9e4,fade(-.016,.824,v+.51*h));
   return [...sail(v,h),mix(c,0xbe6733,rim*.52)]
  });
  const [cx,cy,cz]=sail(.299,.485);
  for(let m=0;m<5;m++){
   const a=T*m/5;
   ferry.ball(cx+cos(a)*.058,cy+sin(a)*.058,cz+.011,.039,.041,.021,j?0xc45832:0xe78039,7,4)
  }
  ferry.ball(cx,cy,cz+.037,.035,.034,.028,0xffcf60,8,5);
  ferry.ball(...top,.039,.049,.039,0xe7b253,9,6);
  tri(ferry,top,[-.128,.64,-.128],[-.336,.719,-.242],vermilion,ruby,0xf69936);
  // Occlusion directly under the keel and the pair of fine crests
  // behind the bow remain in the horizontal plane as the hull rolls.
  ripple.noReflection=true;ripple.opacity=.83;
  ripple.fade(0,.009,.014,.341,.598,0x11474b,.816,21);
  for(let sign of [-1,1])for(let q=0;q<2;q++)ripple.patch(21,2,(u,v)=>{
    const w=(.649+.305*q)*sqrt(max(0,u))+.097;
    const z=.429-.24*q-1.429*u;
    const a=(1-u)*min(1,16*u)*(.817-.243*q);
    return [sign*(w+.052*v*sqrt(1-u)),.012+.008*sin(PI*u),z,
      tint(0xd0faef,1,a*(1-v*.83))]
  });
  ferry.animate=(n,t,state)=>{
   p.active=!!p.bound&&!!state.docked?.[j];
   if(!p.active){p.docked=false;n.active=false;return}
   if(!p.docked){p.arrived=t;p.docked=true}
   const m=state.reduced?0:t;
   const born=state.reduced?1:fade(0,.596,t-p.arrived);
   const delay=j*.301,away=departure<0?0:clip((t-departure-delay)/2.348);
   const coast=away*away*(1.53-.53*away);
   const shore=p.anchor*.793;
   const bend=-.531*shore*fade(.001,.691,coast)+.094*sin(PI*coast*1.61);
   const x=p.anchor+(shore-p.anchor)*born+bend-.044*coast+.069*sin(1.912*m+1.884*j);
   const z=p.exit+(4.076-.104*j-p.exit)*born+6.927*coast+.046*sin(1.468*m+1.01*j);
   const scale=state.reduced?1:fade(0,.393,t-p.arrived);
   const k=1-fade(.895,1,away);
   const y=.0076*sin(-.81*x+4.42*z-1.87*m)+.0059*sin(4.64*x+3.11*z-2.52*m)+.0026*sin(-6.84*x+2.3*z+.93*m);
   const yaw=-7.36*shore+3.19*sin(.924*m+1.73*j)+2.733*coast;
   const height=.017+.264*y;
   p.x=x;p.z=z;p.y=height;p.yaw=yaw;p.size=scale*k;p.away=away;
   p.active=n.active=p.size>.001;
   if(!p.active)return;
   n.setPosition(x,height,z);
   n.setRotationFromEuler(2.28*sin(3.74*m+2*j),yaw,3.57*sin(2.76*m+3.11*j));
   const w=.916+.223*fade(.03,.422,away);n.setScale(scale*w,scale*w,scale*w);
   if(!state.reduced&&t-p.last>.054&&(born<1||away>0)){
    s.wake?.(x,z-.141,t);p.last=t
   }
  };
  ripple.animate=(n,t,state)=>{
   n.active=p.active;if(!p.active)return;
   const m=state.reduced?0:t;
   n.setPosition(p.x,p.y+.014,p.z);n.setRotationFromEuler(0,p.yaw,0);
   n.setScale(p.size*(1+.066*sin(8.119*m)),1,p.size);
   ripple.opacity=p.size*(departure<0?.594:.906)
  }
 }
}

function flume(o){
 const g=o.part('山泉 · 架空引水槽'),pour=o.part('山泉落到木叶上'),s=o.summer;
 const h=x=>2.536-.072*(x+2.411);
 const start=WX-1.456,back=-8.283,mid=(start+back)/2;
 for(const sign of [-1,1]){
  const z=WZ+sign*.351;
  for(let i=0;i<3;i++)line(g,[back,h(back)+i*.092,z],[start,h(start)+i*.092,z],.059,i===2?ash:oak,5);
  for(let i=0;i<=7;i++){
   const x=start-.141-(start-.193-back)*i/7;
   g.box(x,h(x)+.091,z+.057*sign,.083,.391,.082,i%2===0?0x734535:0xa25e34);
   if(i%2){
    g.box(x,(h(x)-.191)/2,z,.114,h(x)+.232,.114,0x795036);
    line(g,[x,h(x)-.9,z],[x+.52,h(x)-.088,z],.061,oak,5);
    line(g,[x,h(x)-.9,z],[x-.609,h(x)-.056,z],.061,oak,5)
   }
  }
 }
 for(let j=0;j<15;j++){
  const x=start+(back-start)*(j+.5)/15;
  g.box(x,h(x)-.026,WZ,(start-back)/15+.015,.106,.815,dark)
 }
 function fall(u,v){
  const x=start+.366*u+.029*sin(v*T+u)*u;
  const y=h(start)+.101-.098*u-.552*u*u;
  return [x,y+.015*sin(9.621*v+4.2*u),WZ+(.682-.226*u)*(v-.5)]
 }
 pour.patch(37,8,(u,v)=>{
  const x=back+(start-back)*u;
  return [x,h(x)+.108,WZ+.632*(v-.5),mix(0x478c97,0xa1dfcc,.519+.312*cos(5*v+11*u))]
 });
 pour.patch(20,16,(u,v)=>[...fall(u,v),mix(0x61aeb3,0xdfefe2,.447+.154*sin(21*v-5*u)+.422*u*u)]);
 // The curved sheet has a slender lip visible from both banks.
 // The edge splits into narrow white seams on meeting the buckets.
 for(const sign of [-1,1]){
  const side=sign>0?1:0;
  pour.patch(22,4,(u,v)=>{
   const [x,y,z]=fall(u,side);
   return [x-.051*v*u,y-(.065-.033*u)*v,z+sign*v*.008,
     mix(0xbbe0db,0x418894,v*.876)]
  });
  for(let j=0;j<2;j++){
   const k=(j?.318:.147)+sign*.065;
   pour.patch(14,1,(u,v)=>{
    const [x,y,z]=fall(.114+.868*u,side-sign*(k+v*.018+.028*sin(3.21*u+sign)));
    return [x+.004*u,y+.005,z,0xd8ffed]
   })
  }
 }
 const bubbles=o.part('水槽中的流光'),rnd=random(2988);
 for(let i=0;i<44;i++){
  const x=back+.22+rnd()*(start-back-.791),z=WZ+(rnd()-.5)*.531;
  line(bubbles,[x,h(x)+.124,z],[x+.065+rnd()*.184,h(x)+.119,z+.01],.006,spray,4)
 }
 bubbles.animate=(n,t,v)=>{
  const f=v.reduced?.298:(t*.791)%1;
  n.setPosition(.216*f,-.0156*f,0);n.setScale(1,1,1)
 };
 for(let j=0;j<4;j++){
  const beads=o.part('飞沫 '+j);
  beads.noReflection=true;
  for(let i=0;i<5;i++){
   const u=.0096+rnd()*.018;
   beads.ball(.044*(rnd()-.5),.059*sin(i*5.118),.537*(rnd()-.5),u,u*1.67,u,i%2?linen:spray,7,4)
  }
  beads.animate=(n,t,state)=>{
   const d=((state.reduced?.181:t*2.683)+j*.25)%1;
   const [x,y,z]=fall(d,.49);n.setPosition(x+.048+.023*sin(j+4*d),y+.016,z);
   n.setScale(1,.91+.62*d,.83+.33*d)
  }
 }
}

function paddleWheel(o){
 const s=o.summer,g=o.part('老水轮 · 十六片木叶'),axle=o.part('旧木主轴');
 const p=(a,r,z)=>[r*cos(a),r*sin(a),z];
 const iron=0x41423b,bronze=0xbd7c38,dry=0xb76e34,damp=0x764523;
 function rail(r,w,d,h,base){
  const ring=[[r-w,d-h,dark],[r,d-h,dark],[r+.014,d-h*.52,oak],[r+.012,d+h*.481,wood],
   [r-.012,d+h,ash],[r-w+.015,d+h,base],[r-w,d+h-.01,damp],[r-w,d-h,dark]];
  g.patch(96,ring.length-1,(u,v,i,j)=>{
   const [rad,z,c]=ring[j],a=T*u;
   return [...p(a,rad,z),tint(c,.929+.044*sin(31*a)+.025*sin(85*a))]
  })
 }
 function board(a,start,end,width,back,front,color){
  const c=cos(a),b=sin(a);
  const v=(r,t,z)=>[r*c-t*b,r*b+t*c,z],w=width/2;
  g.panel(v(start,-w,back),v(end,-w,back),v(end,w,back),v(start,w,back),tint(color,.68),color);
  g.panel(v(start,-w,front),v(end,-w,front),v(end,w,front),v(start,w,front),tint(color,.731),color);
  for(const t of [-w,w])g.panel(v(start,t,back),v(end,t,back),v(end,t,front),v(start,t,front),dark,tint(color,.76));
  for(const r of [start,end])g.panel(v(r,-w,back),v(r,-w,front),v(r,w,front),v(r,w,back),tint(color,.782),tint(color,1.11));
 }
 line(axle,[WX,WY,WZ-1.973],[WX,WY,WZ+.655],.145,0x593f2a,18);
 for(const h of [-1,1]){
  const z=h*.377;
  for(let j=0;j<8;j++){
   const a=T*j/8;
   board(a,.119,WR-.181,.123,z-.061,z+.061,j%2?dry:wood);
   for(const side of [-1,1])line(g,p(a,.498,z),p(a+side*.366,1.213,z),.033,damp,6);
   g.ball(...p(a,1.311,z+.084),.037,.037,.021,iron,9,6)
  }
  rail(1.395,.187,z,.074,0xa96635);rail(1.464,.053,z,.069,bronze);
  rail(.373,.156,z,.089,bronze);
  for(let j=0;j<vanes;j++){
   const a=T*j/vanes;
   g.ball(...p(a,1.336,z+.087),.033,.033,.026,iron,9,6);
   if(j%2===0)g.ball(...p(a,.293,z+.096),.028,.028,.022,iron,8,5)
  }
 }
 for(let j=0;j<vanes;j++){
  const a=T*j/vanes;
  board(a,1.219,WR,.072,-.451,.451,j%3?0x814824:0x915226);
  for(const z of [-.451,.451])board(a,1.288,WR-.064,.094,z-.02,z+.018,dry);
  board(a,WR-.031,WR,.087,-.467,.47,0x9f713c)
 }
 for(let [r,z,c] of [[.246,.446,dark],[.202,.484,iron],[.158,.501,ash],[.118,.526,dark]]){
  g.patch(24,3,(u,v,i,j)=>{
   const q=[r*.973,r,r*.94,0][j];
   return [...p(T*u,q,z+[-.129,-.03,.015,.016][j]),tint(c,.823+.143*sin(T*u)+.088*v)]
  })
 }
 g.ball(0,0,.544,.088,.088,.065,0xca934e,12,7);
 W.brushSurface(g,'plank',.78);
 // A common phase for the spindle, every bucket and both splash zones.
 // Each bucket carries water past the exit until the lip tips. Release
 // actual tangent velocity at that time. Detached drops do not rotate.
 const grit=Array.from({length:3},()=>({born:-5,x:0,y:0,vx:0,vy:0,touch:0}));
 let t0=-1,phase=.209,old=floor((phase+.518)*vanes/T),swirl=.0,hand=-8,charge=-7;
 let lastHit=0;
 s.angle=phase;s.flow=.23;s.speed=.0;
 s.touch=(ray,t,apply)=>{
  const d=ray.d,q=ray.o;
  // Clip the pick ray to the cylinder occupied by the paddles.
  // A single disc in front of the wheel misses it from the board.
  const x0=q.x-WX,y0=q.y-WY,z0=q.z-WZ;
  let near=0,far=Infinity;
  if(abs(d.z)>.00001){
   const a=(-.471-z0)/d.z,b=(.471-z0)/d.z;
   near=max(0,min(a,b));far=max(a,b)
  }else if(abs(z0)>.471)far=-1;
  if(far>=near){
   const dd=d.x*d.x+d.y*d.y;
   const k=dd>.000001?clip(-(x0*d.x+y0*d.y)/dd,near,far):near;
   if(hypot(x0+k*d.x,y0+k*d.y)<WR+.021){
    if(apply){s.touches++;hand=t}
    return true
   }
  }
  if(d.y>-.002)return false;
  const u=-q.y/d.y,x=q.x+d.x*u,z=q.z+d.z*u;
  if(u<=0||abs(x)>3.996||z< -8.6||z>6.1||bed(x,z)>=-.021)return false;
  if(apply){s.splashes++;s.wet?.(x,z,t)}
  return true
 };
 s.begin=t=>{if(s.reduced||o.k<3)return 0;charge=t;return s.launch(t)};
 g.animate=(n,t,state)=>{
  const dt=t0<0?0:clip(t-t0,0,.09);t0=t;
  const initial=state.initialGoals||{};
  let work=0,total=0;
  for(const key in initial)if(initial[key]>0){work+=1-clip((state.goals?.[key]??initial[key])/initial[key]);total++}
  s.work=total?work/total:0;
  if(lastHit!==state.hit){lastHit=state.hit;charge=t}
  const knob=fade(2.67,.179,t-hand);
  const gust=fade(1.782,.245,t-charge);
  const load=clip(.256+.431*s.work+.624*knob+.364*gust);
  swirl=state.reduced?s.work:swirl+(load-swirl)*(1-exp(-2.716*dt));
  const speed=.316+.616*swirl;
  phase=state.reduced?.209+.051*s.work+(t-hand<.337?.047:0):phase+dt*speed;
  const bucket=floor((phase+.518)*vanes/T);
  if(!state.reduced&&bucket!==old){
   const slot=grit[(bucket+3)%3],x=cos(.518)*(WR-.016),y=-sin(.518)*(WR-.016);
   slot.born=t-(phase+.518-bucket*T/vanes)/speed;
   slot.x=WX+x;slot.y=WY+y;
   slot.vx=-speed*y;slot.vy=speed*x;
   slot.touch=(slot.vy+sqrt(slot.vy*slot.vy+19.62*slot.y))/9.81;
   s.catches++
  }
  s.speed=state.reduced?0:speed;s.flow=swirl;s.angle=phase;old=bucket;
  n.setPosition(WX,WY,WZ);n.setRotationFromEuler(0,0,D*phase)
 };
 for(let j=0;j<grit.length;j++){
  const a=grit[j];
  const node=o.part('木叶带起的水珠 '+j),ring=o.part('落水的一圈光 '+j,true),shadow=o.part('水珠的投影 '+j,true);
  node.noReflection=ring.noReflection=shadow.noReflection=true;
  for(let i=0;i<8;i++){
   const u=.015+.018*(1+cos(i*4.421))*.5,z=i*.098-.346;
   node.ball(.079*sin(i*9.71),.121*sin(i*13.71),z,u,u*2.34,u,varnish(0x88cbd3,0xfffeeb,0x468b90),7,4);
   shadow.fade(.061*sin(i*9.71),.003,z,u*2.316,u*1.458,0x14494a,.623,9)
  }
  for(let i=0;i<3;i++){
   const dz=(i-1)*.249;
   ring.patch(33,2,(u,v)=>{
    const a=1.758*PI*u+1.014*i,w=(.231+.076*i)*(.873+.127*v);
    return [.047*i+w*cos(a),.012,dz+w*.868*sin(a),tint(spray,1,sin(PI*u)**.5*(1-.48*v))]
   })
  }
  ring.opacity=1;shadow.opacity=1;
  node.animate=(n,t,state)=>{
   const u=t-a.born;n.active=!state.reduced&&u>=0&&u<a.touch+.057;
   if(!n.active)return;
   const y=a.y+a.vy*u-4.905*u*u;
   n.setPosition(a.x+a.vx*u,y,WZ);n.setScale(1,1.025+.211*abs(a.vy-9.81*u),1)
  };
  shadow.animate=(n,t,state)=>{
   const u=t-a.born;n.active=!state.reduced&&u>=0&&u<a.touch;
   if(!n.active)return;
   const y=max(0,a.y+a.vy*u-4.905*u*u);
   shadow.opacity=1/(1+2.1*y);n.setPosition(a.x+a.vx*u+.339*y,.019,WZ+.391*y)
  };
  ring.animate=(n,t,state)=>{
   const d=(t-a.born-a.touch)/.461;n.active=!state.reduced&&d>=0&&d<1;
   if(!n.active)return;
   const r=.061+1.334*(1-(1-d)**2);
   n.setPosition(a.x+a.vx*a.touch+.221*d,.013,WZ+.076*d);n.setScale(r,1,r);
   ring.opacity=.857*(1-d*d)
  }
 }
}

// The chart contains measurements only (slope downstream, slope
// across, water depth, and eddies). Source colours come from the 3D bed.
function creekMaterial(cc,own,art,reduced,helpers){
 const {N,lake,tideField,stillSurface,contactField}=helpers;
 const tex=lake(cc,own),s=art.summer;
 let fx=cc.EffectAsset.get('qf-willow-stream');
 if(!fx){
  const def=W.streamEffect();
  fx=new cc.EffectAsset(def.name);
  Object.assign(fx,{techniques:def.techniques,shaders:def.shaders});fx.onLoaded()
 }
 const bottom=own(new cc.Material()),water=own(new cc.Material()),B=cc.gfx.BlendFactor;
 bottom.initialize({effectAsset:fx,defines:{MILLBED:true}});
 water.initialize({effectAsset:fx,defines:{MILLBED:false},states:{
  depthStencilState:{depthTest:true,depthWrite:false},
  blendState:{targets:[{blend:true,blendSrc:B.SRC_ALPHA,blendDst:B.ONE_MINUS_SRC_ALPHA,
    blendSrcAlpha:B.ONE,blendDstAlpha:B.ONE_MINUS_SRC_ALPHA}]}
 }});
 bottom.setProperty('mainTexture',tex);water.setProperty('mainTexture',tex);
 const chart=new Uint8Array(N*N*4),relief=new Float32Array(N*N);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const x=(i+.5)*14/N-7,z=(j+.5)*20/N-12;
  relief[j*N+i]=-bed(x,z)
 }
 for(let [x,z,r] of s.rocks){
  const cx=(x+7)*N/14-.5,cz=(z+12)*N/20-.5,h=ceil((r+.456)*N/14);
  for(let j=max(0,floor(cz)-h);j<min(N,ceil(cz)+h*2);j++)for(let i=max(0,floor(cx)-h);i<min(N,ceil(cx)+h);i++){
   const u=(i-cx)*14/N,v=(j-cz)*20/N,dist=hypot(u,v),index=i+j*N;
   const rim=dist-r;
   relief[index]=min(relief[index],rim*.619);
   const foam=bell(rim*9.15)+.674*bell((u+.12*r)*5/r)*bell((v-1.57*r)*1.95/r);
   chart[index*4+3]=max(chart[index*4+3],floor(clip(foam)*255))
  }
 }
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const a=j*N+i;
  chart[a*4]=floor(255*clip(.5+4.441*(relief[a+(i<N-1?1:0)]-relief[a-(i?1:0)])));
  chart[a*4+1]=floor(255*clip(.5+3.312*(relief[a+(j<N-1?N:0)]-relief[a-(j?N:0)])));
  chart[a*4+2]=floor(255*clip(relief[a]))
 }
 const map=own(new cc.Texture2D());
 map.reset({width:N,height:N,format:cc.Texture2D.PixelFormat.RGBA8888});
 map.setFilters(cc.Texture2D.Filter.LINEAR,cc.Texture2D.Filter.LINEAR);
 map.setMipFilter(cc.Texture2D.Filter.NONE);
 map.setWrapMode(cc.Texture2D.WrapMode.CLAMP_TO_EDGE,cc.Texture2D.WrapMode.CLAMP_TO_EDGE);
 map.uploadData(chart);water.setProperty('channel',map);
 const solver=reduced?null:tideField(cc,own,water,chart,true);
 if(reduced)stillSurface(cc,own,water);
 const contacts=contactField(cc,own,water);
 const current=new cc.Vec4(),motor=new cc.Vec4(),crest=new cc.Vec4();
 let prev=-1,pitch=-1,birth=-2,energy=0,x=0,z=0;
 const traces=s.moored.map(()=>new cc.Vec4());
 const events=['fall','clearWater','touch'].map(key=>({key,id:-1}));
 const excite=(X,Z,force,t,trail=false)=>{
  if(!solver||bed(X,Z)>-.005)return false;
  if(!solver.excite(X,Z,force,t,trail))return false;
  if(!trail){birth=t;x=X;z=Z;energy=clip(force*3.962)}
  return true
 };
 s.wet=(X,Z,t)=>excite(X,Z,.302,t);
 s.wake=(X,Z,t)=>excite(X,Z,.119,t,true);
 function frame(_,time,state){
  const t=reduced?0:time,p=(state.viewPitch||12)*PI/180;
  if(prev!==t||pitch!==p||motor.z!==s.angle||motor.w!==s.speed){
   prev=t;pitch=p;current.set(t,sin(p),s.k*.25,s.flow);motor.set(WX,WZ,s.angle,s.speed);
   water.setProperty('current',current);bottom.setProperty('current',current);
   water.setProperty('wheel',motor);bottom.setProperty('wheel',motor)
  }
  for(let j=0;j<traces.length;j++){
   const mark=s.moored[j],v=traces[j];
   if(!mark.active&&v.w===0)continue;
   if(mark.active)v.set(mark.x,mark.z,mark.yaw*PI/180,mark.size*(.581+.419*fade(.006,.28,mark.away)));
   else v.set(0,0,0,0);
   water.setProperty(j?'leafRight':'leafLeft',v)
  }
  if(!solver)return;
  for(const hit of events){
   const e=state[hit.key];
   if(!e||e.id===hit.id||!art.cells[e.cell])continue;
   hit.id=e.id;const [x0,,z0]=art.cells[e.cell];excite(x0,z0,hit.key==='fall'?.152:.189,t)
  }
  const u=clip((t-birth)/.785);
  if(u<1||crest.w>0){
   crest.set(x,z,.083+1.455*(1-(1-u)**2),energy*(1-u*u));water.setProperty('crest',crest)
  }
  solver.advance(t)
 }
 return {water,bed:bottom,waves:solver&&{excite},frame,contacts}
}
W.creekMaterial=creekMaterial;

// The plant is a cutout silhouette made of five round folded leaves.
// When an entangled piece is collected, the smaller sprig stays behind.
W.waterGrass=small=>{
 const g=new Shape(),scale=small?.541:1;
 for(let k=0;k<6;k++){
  const a=T*k/6+.186,cs=cos(a),sn=sin(a);
  g.patch(11,7,(u,v)=>{
   const b=T*u,w=sin(v*PI)**.709;
   const x=scale*(.118+.412*v),z=scale*.163*w*cos(b);
   return [cs*x-sn*z,.087+.043*w*sin(b)+.048*v*v+.034*(k%2),sn*x+cs*z,
    mix(0x236541,0xb5d84d,clip(.193+.482*v+.248*sin(b)))]
  })
 }
 if(small){
  g.ball(0,.129,0,.16,.135,.16,varnish(0x58973c,clover,spruce),11,7);
  for(let i=0;i<3;i++)g.ball(.155*sin(T*i/3),.169,.181*cos(T*i/3),.082,.067,.087,0xe3ea87,7,5)
 }
 return g
};
W.wheelTray=()=>{
 // An old piece of mill timber with narrow brass dovetails.
 const g=new Shape();
 g.patch(39,18,(u,v)=>{
  const a=v*T,x=(u-.5)*2.126,b=abs(x);
  const radius=sqrt(max(0,1-max(0,(b-.851)/.215)**2)),z=cos(a)*radius*.396;
  const base=b>.919?0x72412c:b>.851?0xde9a4c:0x71442a;
  return [x,.061+.099*radius*sin(a),z-.036*x,tint(base,.88+.126*sin(a)+.041*sin(51*z+x*1.9)+.038*cos(5*x+16*z))]
 });
 for(let s of [-1,1]){
  g.ball(.925*s,.147,-.042*s,.048,.03,.05,0xf2c06b,9,5)
 }
 return g
};
W.leafFerry=()=>{
 const g=new Shape(),leaf=0x4e9f4c;
 // A folded leaf hull and a small white sail printed with one petal.
 for(let side of [-1,1])g.patch(19,8,(u,t)=>{
  const v=(u-.5)*2,r=sin(PI*u)**.61;
  return [v*.436,.051+.114*(1-r)+.106*t*t,r*t*side*.265,mix(0x3d7844,0xb2d85a,.12+.852*t)]
 });
 line(g,[-.167,.102,.193],[-.079,.292,-.316],.032,oak,8);
 const p=[-.082,.303,-.317],b=[.285,.207,.124],l=[-.147,.189,.122];
 tri(g,p,l,b,linen,0xdfbc83,salt);
 line(g,l,b,.012,amber,6);
 for(let i=0;i<5;i++)g.ball(.004+.059*cos(T*i/5),.269,-.021+.057*sin(T*i/5),.047,.038,.047,ruby,7,4);
 g.ball(0,.303,-.021,.047,.03,.051,honey,9,5);
 return g
};
W.millLanding=()=>{
 const g=new Shape();
 for(let j=0;j<6;j++)g.ball(.137*cos(T*j/6),.118,.147*sin(T*j/6),.116,.083,.102,linen,8,4);
 g.ball(0,.168,0,.123,.084,.119,honey,10,6);return g
};
W.lilyPath=(cells,list,lane)=>{
 const g=new Shape();
 for(let j=1;j<list.length;j++){
  const from=cells[list[j-1]],to=cells[list[j]];
  const dx=to[0]-from[0],dz=to[2]-from[2];
  const p=(u,d,h=.0)=>[from[0]+dx*u+dz*d,.03+h,from[2]+dz*u-dx*d];
  const light=lane?0xffb25b:0xe7f596;
  for(let k=0;k<3;k++){
   for(let b of [-1,1]){
    const v=.16+.333*k;
    line(g,p(v,b*.159),p(v+.117,b*.163),.021,0x206446,5);
    line(g,p(v-.037,b*.154,.016),p(v+.11,b*.162,.016),.016,light,6)
   }
  }
  for(let b of [-1,1])line(g,p(.392,.091*b,.02),p(.56,0,.02),.034,light,6);
  if(j===list.length-1){
   const [x,y,z]=to;
   for(let i=0;i<5;i++)g.ball(x+.295+.098*cos(T*i/5),y+.19,z-.241+.089*sin(T*i/5),.081,.056,.087,linen,7,4);
   g.ball(x+.293,y+.224,z-.239,.084,.052,.084,amber,9,5)
  }
 }
 return g
};

W.locations.millrace=stage=>{
 const o=space(stage);
 o.summer={stream:true,shade:[],k:o.k,touches:0,splashes:0,catches:0};
 valley(o);shingle(o);margins(o);river(o);millhouse(o);flume(o);paddleWheel(o);downriver(o);
 return o.finish({summer:o.summer,sky:sky[o.k],fog:mist[o.k],skySlope:1.74,sunTint:0xffe6a2,
  scenicFov:q=>50.72+.066*q,aim:-4.242,distance:19.466,pitch:11.421,
  yaw:[-6.398,1.031,-5.594,-3.09,-8.271][o.k],playPitch:76.23})
};
})(window.WindSpace);
