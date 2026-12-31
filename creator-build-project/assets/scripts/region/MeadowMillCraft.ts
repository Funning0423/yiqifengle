import {Camera,Color,Director,Material,Mesh,MeshRenderer,Node,Vec3,director,gfx,isValid,utils} from 'cc';
import {reducedMotion} from '../ui/UiPrefs';
import {regionalSound} from '../audio/RegionalSound';
import {uiNightWeight} from '../ui/NightTint';
import {leavesOnHill} from './MeadowLeaves';

// The landing model is the v0.8 mill. Its wall, steps and door share one
// renderer. Use the same joinery up close and across the playing field.
type P=[number,number,number];
const {abs,min,max,sin,cos,hypot,PI}=Math;
const facet=PI/8;
const smooth=(t:number)=>{t=min(1,max(0,t));return t*t*(3-2*t);};
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
function tint(a:number,b:number,t:number){
 return (Math.round(mix(a>>16,b>>16,t))<<16)|(Math.round(mix(a>>8&255,b>>8&255,t))<<8)|Math.round(mix(a&255,b&255,t));
}
const radius=(y:number)=>y<5?3-.08*y:2.6-(y-5)/18;
// Linearly interpolate between the actual vertices, not points on a cylinder.
function ring(i:number,t:number,y:number,r:number):P{
 return [r*mix(sin(i*facet),sin((i+1)*facet),t),y,r*mix(cos(i*facet),cos((i+1)*facet),t)];
}

class Surface {
 positions:number[]=[];colors:number[]=[];indices:number[]=[];
 vertex(p:P,c:number,a=1){
  const n=this.positions.length/3;this.positions.push(...p);
  this.colors.push((c>>16)/255,(c>>8&255)/255,(c&255)/255,a);return n;
 }
 join(a:number,b:number,c:number,d:number){this.indices.push(a,b,c,a,c,d);}
 quad(a:P,b:P,c:P,d:P,A:number,B=A,C=B,D=A){
  this.join(this.vertex(a,A),this.vertex(b,B),this.vertex(c,C),this.vertex(d,D));
 }
 front(x:number,X:number,y:number,Y:number,z:number,low:number,high=low){
  this.quad([x,y,z],[X,y,z],[X,Y,z],[x,Y,z],low,low,high,high);
 }
 // Horizontal pin or bearing facing the path.
 pin(x:number,y:number,z:number,r:number,d:number,c:number,light:number,n=8){
  const center=this.vertex([x,y,z+d],c);
  for(let i=0;i<=n;i++){
   const t=i*PI*2/n,u=sin(t),v=cos(t);
   const k=this.vertex([x+r*u,y+r*v,z],0x161a1a);
   this.vertex([x+.84*r*u,y+.84*r*v,z+d],tint(c,light,smooth(.39+.52*v+.2*u)));
   if(i){this.join(k-2,k,k+1,k-1);this.indices.push(center,k-1,k+1);}
  }
 }
}

// Honeysuckle trained against the two stone returns. Keep the taller
// branches behind the plane of the sails and the threshold free for feet.
function summerDoor(g:Surface,distant:boolean){
 // Terracotta with a turned rim, a dark inner wall and visible planted soil.
 function planter(x:number){
  const n=distant?12:24;
  const layers:[number,number,number][]=[
   [-.16,.786,0x422820],[.021,.802,0x622e22],[.071,.842,0xa14b29],
   [.085,.844,0xe59554],[.089,.728,0xb15a32],[.079,.674,0x71321c],[.108,.70,0x9c492b],[.148,.755,0xbd5c35],[.31,.925,0xd57746],
   [.343,.92,0xd37440],[.368,.927,0xe59554],[.385,.952,0x904527],
   [.405,1.021,0xb45c35],[.494,1.041,0xea9752],[.515,.992,0xffcb83],
   [.51,.87,0xe79558],[.428,.845,0x84412c],[.428,0,0x583c27]
  ];
  for(let j=0;j<layers.length;j++){
   const [h,r,c]=layers[j];
   for(let i=0;i<=n;i++){
    const a=2*PI*i/n;
    const f=.32*smooth(.47-.63*cos(a)-.21*sin(a));
    const k=g.vertex([x+.608*r*cos(a),h,2.81+.443*r*sin(a)],tint(c,0x522f2d,f));
    if(i*j)g.join(k-n-2,k-n-1,k,k-1)
   }
  }
 }
 const branch=(p:P,b:P,width:number)=>{
  for(let j=0;j<4;j++){
   const a=PI*.5*j;
   const a1=a+PI*.5;
   const Q=(pt:P,t:number,r:number):P=>[pt[0]+r*width*cos(t),pt[1],pt[2]+r*width*sin(t)];
   const m=j===0?0x7c8a35:j===2?0x503722:0x644d28;
   g.quad(Q(p,a,1),Q(p,a1,1),Q(b,a1,.76),Q(b,a,.76),m)
  }
 };
 const blade=(p:P,a:number,l:number,tip:number,w:number,tilt:number,k:number)=>{
  const u=cos(a),v=sin(a),d=sin(tilt),q=cos(tilt);
  const pAt=(t:number,s:number,curl:number):P=>[p[0]+l*t*u-w*s*v*q,p[1]+l*(tip*t+.372*sin(PI*t)+curl)+w*s*d,p[2]+l*t*v+w*s*u*q];
  const h=tint(0x387241,0x99bf43,k),rim=tint(0x459348,0xd2d953,k);
  const base=tint(0x1d4d38,0x457433,k*.84);
  const N=distant?4:8;
  let prev=g.vertex(p,base);
  for(let i=1;i<N;i++){
   const t=i/N,r=Math.pow(sin(PI*t),.784)*(1.06-.322*t);
   const lit=smooth(t*1.73);
   const A=tint(base,h,lit),B=tint(h,rim,smooth(.092+t*.952));
   const m=g.vertex(pAt(t,0,.013*r),tint(A,rim,.273*lit));
   g.vertex(pAt(t,-r,-.092*r),tint(base,h,t*.669));
   g.vertex(pAt(t,r,-.061*r),tint(A,B,.73*lit));
   if(i===1)g.indices.push(prev,m,m+1,prev,m+2,m);
   else{
    g.join(prev,prev+1,m+1,m);
    g.join(prev,m,m+2,prev+2)
   }
   prev=m
  }
  const tipIndex=g.vertex(pAt(1,0,0),rim);
  g.indices.push(prev,prev+1,tipIndex,prev,tipIndex,prev+2)
 };
 function flower(p:P,r:number,seed:number,pale:boolean){
  const [x,y,z]=p,petal=(a:number,f:number,depth:number):P=>
   [x+cos(a)*r*f,y+sin(a)*r*f,z+r*(depth-.365*sin(a)*f)];
  const inside=pale?0xe9ac54:0xb5281a,edge=pale?0xfff7c7:0xff8952;
  for(let j=0;j<5;j++){
   const a=seed+2*PI*j/5,brim=tint(edge,0xffeb9a,.293*(.5+.5*sin(a)));
   const c=g.vertex(p,inside),n=distant?5:9;
   for(let i=0;i<=n;i++){
    const h=2*PI*i/n,r=.592+.448*cos(h),u=.521*sin(h),s=hypot(r,u);
    const b=g.vertex(petal(a+Math.atan2(u,r),s,.092+.183*s+.061*sin(h)),tint(inside,brim,smooth((s-.18)*1.31)));
    if(i)g.indices.push(c,b-1,b)
   }
  }
  if(distant)return;
  for(let j=0;j<6;j++){
   const a=j*PI/3;
   const c=g.vertex(petal(a,0,.379),0xffed85),b=g.vertex(petal(a,.31,.127),0xf5a129),d=g.vertex(petal(a+PI/3,.31,.127),0xffce38);
   g.indices.push(c,b,d)
  }
 }
 for(const side of [-1,1]){
  const x=side*(side<0?1.88:1.816);
  planter(x);
  // Root rosette hides the pot centre. A few leaves dip over the rim.
  for(let j=0;j<(distant?17:33);j++){
   const a=j*2.4+side,t=j%3,k=.5+.5*sin(j*5);
   const u=cos(a)*.206,v=sin(a)*.208;
   const px=x+u,pz=2.81+v;
   blade([px,.434,pz],a,(.478+.084*cos(a*3))*(1-.148*t),.491*t-.068,.106+.054*k,.59*sin(a*3),.227+.37*k+.13*t)
  }
  for(let j=0;j<4;j++){
   const a=j*1.565+.765;
   const p:P=[x+.401*cos(a),.686+.072*sin(a*2),2.84+.291*sin(a)];
   branch([x,.425,2.81],p,.016);
   flower(p,.099+.026*cos(a),a,j%2===1)
  }
  // Paired, offset stems follow the masonry. Keep their centreline
  // in front of the plaster even where the tower starts tapering.
  for(let j=0;j<3;j++){
   let previous:P=[x+side*(j-1)*.184,.421,2.746];
   const N=j===1?8:j===2?6:4;
   for(let i=0;i<N;i++){
    const u=(i+1)/N,q=2.876*i+j+side;
    const x0=abs(x)+.293*(j-1)+(.49+.13*(j-1))*u+.089*sin(q*.64);
    const y=.55+(.19+(side<0?.018:-.009))*(i+1);
    const z0=Math.sqrt(max(0,(radius(y)+.138)**2-x0*x0));
    const p:P=[side*x0,y,max(1.755,z0)+.104+.056*cos(q)];
    branch(previous,p,i<2?.038:.024);
    previous=p;
    const count=distant?4:7;
    for(let k=0;k<count;k++){
     const a=k*2.401+q;
     const t=.5+.5*cos(a*1.8);
     blade(p,a,.193+.196*t,.562*sin(q+k)+.019,.081+.031*t,.62*cos(a*3),.143+.303*t+.373*u)
    }
    if(i===N-1||(i+j)%3===1){
     const end:P=[p[0]+.16*sin(q),p[1]+.115,p[2]+.232];
     branch(p,end,.013);
     flower(end,.109+.02*cos(i+j),q,(i*3+j)%5===0)
    }
   }
  }
 }
}

function threshold(g:Surface){
 // Three separate 25 cm treads in the source touch only along their edges.
 // Recess the supporting stonework slightly. End it under the old nosing:
 // the last walk mark is at z=5.20, the door mark itself at z=4.40.
 for(let j=0;j<3;j++){
  const w=1.2-.15*j,z=4.2-.6*j,y=.25*(j+1),rear=z-.6;
  const d=w-.014;
  g.front(-d,d,-.09,y-.04,z-.008,0x202522,0x474332);
  for(const s of [-1,1]){
   const x=s*d;
   g.quad([x,-.09,rear],[x,-.09,z],[x,y-.044,z],[x,y-.044,rear],
    0x20241d,0x303329,s>0?0x78694f:0x3b3a2e,0x35362b);
   // The side of the old tread is still the lit stone edge.
  }
  const cuts=j===0?[-w,-.54,.14,.63,w]:j===1?[-w,-.31,.39,w]:[-w,-.06,w];
  for(let i=1;i<cuts.length;i++){
   const x=cuts[i-1]+.005,X=cuts[i]-.005,t=y+.006,r=z+.005;
   const warm=(i+j)%2===1;
   const c=warm?0xa99e82:0x9e977e,h=warm?0xc3af87:0xb9a987;
   // Front, worn bevel, exposed slab, and the dark return under the next step.
   g.front(x,X,j*.25+.002,t-.072,r,0x282b24,warm?0x484339:0x3e3e32);
   g.front(x,X,t-.066,t-.014,r+.002,0x4c4839,0x73664f);
   g.quad([x,t-.014,r],[X,t-.014,r],[X,t,z-.016],[x,t,z-.016],0x8e8062,0x978c71,h,c);
   g.quad([x,t,z-.016],[X,t,z-.016],[X,t,rear+.14],[x,t,rear+.14],c,h,c,c);
   g.quad([x,t,rear+.14],[X,t,rear+.14],[X,t,rear+.004],[x,t,rear+.004],c,c,0x665f4e,0x746d59);
  }
 }
 // The original rectangular door projects several centimetres out of the
 // tapered wall. Return the jambs into the plaster instead of leaving daylight.
 for(const s of [-1,1]){
  const x=.647*s;
  g.quad([x,.55,2.76],[x,.55,3.029],[x,2.095,3.029],[x,2.095,2.68],
   0x1b201d,0x312a20,s>0?0x685137:0x332f27,0x181e1b);
  g.front(min(x,s*.528),max(x,s*.528),.584,2.09,3.031,0x282a24,s>0?0x594434:0x463929);
  g.front(s*.53-.009,s*.53+.009,.76,1.96,3.033,0x453627,0x72553a);
 }
 g.quad([-.65,2.101,2.68],[.65,2.101,2.68],[.65,2.101,3.038],[-.65,2.101,3.038],0x362f26,0x59472f,0x8e7754,0x64503a);
 g.front(-.65,.65,1.965,2.1,3.038,0x282820,0x574734);
 g.front(-.526,.526,.752,.799,3.026,0x352f26,0x685339);
 const boards=[0x85421d,0x9c552a,0xa4592f,0x9c5423,0xb7672b,0x9f4e25];
 for(let i=0;i<boards.length;i++){
  const x=-.52+i*.174,X=x+.161,c=boards[i];
  g.front(x,X,.806,1.936,3.017,tint(c,0x1c2321,.52),c);
  g.front(X-.012,X,.821,1.928,3.019,0x42382c,0x63503a);
  const u=x+.048+.019*(i%3),y=.855+.1*(i%4);
  g.quad([u,y,3.02],[u+.01,y+.07,3.02],[u+.017,1.784,3.02],[u+.007,1.71,3.02],
   tint(c,0x211d17,.38),c,tint(c,0x614d36,.34));
 }
 // Short forged straps and a recessed brass pull, behind the rotating spars.
 for(const y of [1.021,1.773]){
  g.front(-.582,-.197,y-.036,y+.036,3.036,0x191d1c,0x32312a);
  g.front(-.563,-.513,y-.068,y+.068,3.042,0x292d27,0x75654c);
  for(const x of [-.454,-.235])g.pin(x,y,3.036,.016,.007,0x615340,0x9c8963,6);
 }
 g.front(.303,.412,1.233,1.46,3.029,0x22231e,0x34342a);
 g.pin(.358,1.378,3.03,.055,.017,0x776042,0xb59868);
 g.pin(.358,1.378,3.046,.028,.009,0x92734a,0xd8b981);
}

function joinery(g:Surface){
 for(let i=-8;i<8;i++){
  const sun=cos((i+.5)*facet-.74)>.176;
  const strip=(y:number,r:number,Y:number,R:number,c:number,h:number,a=0,b=1)=>{
   g.quad(ring(i,a,y,r),ring(i,b,y,r),ring(i,b,Y,R),ring(i,a,Y,R),c,c,h,h);
  };
  // A shallow, broken stone footing. Follow the sixteen-sided battered wall;
  // breaks stay over the actual plinth rather than over a floating cylinder.
  for(let j=0;j<3;j++){
   const a=j/3+.004,b=(j+1)/3-.005,y=.298+.025*sin(i*8+j*5);
   const c=tint((j+i)%2?0x475e5c:0x465b58,0x897c61,sun?.86:.12);
   strip(-.13,3.015,y,radius(y)+.035,0x223839,c,a,b);
   strip(y,radius(y)+.035,y+.044,radius(y+.044)+.004,c,tint(c,0x92aaa1,.39),a,b);
  }
  // Deep eave, visible soffit and outward-rafter ends. All radii stay inside
  // the original 3.3 m drip edge. Don't cover the sunlit facets of the roof.
  strip(8.337,3.207,8.495,3.286,0x181915,sun?0x5b4937:0x3c3528);
  strip(8.31,3.196,8.344,3.217,0x28261c,sun?0x927759:0x594733);
  strip(8.34,3.207,8.357,2.38,0x31281e,0x141714);
  for(const a of [.14,.632]){
   strip(8.213,3.07,8.303,3.09,0x1a1815,sun?0x806447:0x514434,a,a+.112);
   strip(8.213,3.07,8.108,2.42,0x332b21,0x161915,a,a+.112);
   for(const t of [a,a+.112]){
    g.quad(ring(i,t,8.213,3.07),ring(i,t,8.303,3.09),ring(i,t,8.36,2.40),ring(i,t,8.108,2.42),
     0x221f18,0x392d1f,0x191b16,0x1f2019);
   }
  }
  // Warm chalk in full sun, cool reflected light near the grass.
  // Radius is measured at the existing corners, including the batter.
  // Finish the far side too; the landing camera can see around the mill.
  const day=(t:number)=>.22+.77*smooth(.387+.404*sin((i+t)*facet)+.37*cos((i+t)*facet));
  const base=(t:number,y:number)=>{
   const c=tint(0xb7c9bc,0xfff1cb,day(t));
   const low=tint(0x6c9982,0xd99d61,.637*day(t));
   const under=Math.max(1-smooth((y-.19)/.98),.52*smooth((y-4.469)/.43)*(1-smooth((y-5.17)/.61)),.77*smooth((y-7.797)/.586));
   return tint(c,low,.686*under)
  };
  const course=[.247,.838,2.227,4.392,4.94,5.076,5.621,7.779,8.43];
  for(let j=1;j<course.length;j++){
   const y=course[j-1],Y=course[j],r=radius(y)+.016,R=radius(Y)+.016;
   const tone=(u:number,h:number)=>tint(base(u,h),base(.5,h),.348);
   g.quad(ring(i,0,y,r),ring(i,1,y,r),ring(i,1,Y,R),ring(i,0,Y,R),tone(0,y),tone(1,y),tone(1,Y),tone(0,Y))
  }
  const rail=tint(0x7c412c,0xcd793a,day(.5)),gold=tint(rail,0xffc970,.704);
  strip(4.872,2.622,4.99,2.814,0x653524,rail);
  strip(4.99,2.814,5.129,2.816,rail,gold);
  strip(5.129,2.816,5.168,2.584,gold,0x966334);
  // Slender balusters always stay behind the swept plane of the rotor.
  strip(5.781,2.743,5.871,2.757,rail,gold);
  for(const u of [.022,.505]){
   strip(5.081,2.744,5.809,2.731,0x96442c,rail,u,u+.072);
   strip(5.091,2.751,5.81,2.739,gold,0xf4b356,u,u+.016)
  }
  strip(5.164,2.629,8.376,2.456,rail,0x723522,.913,1);
  // Hand-laid terracotta runs in broken courses around the conical roof.
  // Keep the same eave height and roof pitch as the source mesh.
  for(let j=0;j<6;j++){
   const y=8.5+j*.531,Y=y+.532;
   const cap=(t:number)=>3.326-(t-8.5)*.984375;
   const base=tint(0x8b4337,0xd47338,day(.485));
   const glaze=tint(base,0xffbd61,.142+.061*sin(i*1.321-j*2.744));
   strip(y,cap(y)+.027,Y,cap(Y),base,glaze);
   strip(y,cap(y)+.027,y+.067,cap(y+.067)+.026,tint(base,0x693428,.241),base)
  }
  strip(8.35,3.213,8.485,3.315,0x843924,0xc66937);
  strip(8.479,3.329,8.514,3.346,gold,0xf1a34e);
  strip(11.655,.231,11.8,.226,0x804427,0xe79f42);
  strip(11.8,.221,12.338,.023,0xf3ac45,0xffdf85);
 }
 // Recessed corner and underside of the existing annex. Keep its unusual
 // triangular roof intact, and stay below its original front ridge.
 g.front(2.031,7.19,.013,3.587,1.509,0xa59771,0xffebbd);
 g.front(2.31,7.18,-.11,.307,1.513,0x263d3d,0x49605e);
 g.front(2.39,7.19,3.374,3.574,1.52,0x34372a,0x27261e);
 g.front(2.4,7.19,3.32,3.38,1.535,0x4f4736,0x73654d);
 for(const x of [2.54,5.56,7.04]){
  g.front(x,x+.136,.241,3.37,1.532,0x353e35,0x37342a);
  g.front(x+.117,x+.141,.292,3.343,1.542,0x766c50,0x554731);
 }
}

// The source store room is centred at x=4.6, with its wall head at
// 3.60. The imported roof ends in a single point at (7.4,4.8,-.6).
// Return the two sides to the wall beneath that point. The upper seams
// follow the two existing sloping hips, preserving the old silhouette.
function storeRoom(g:Surface,lights:Surface){
 const at=(s:number,u:number,t:number):P=>{
  const e=s*2.33-.6;
  return [1.811+u*5.625, mix(6.063-u*1.217,3.618,t)+.028*sin(PI*t),mix(-.6+2.301*s*(1-u),e,t)];
 };
 for(const s of [1,-1]){
  for(let j=0;j<6;j++){
   const a=j/6,b=(j+1)/6;
   for(let i=0;i<10;i++){
    const u=.071+i*.0929,v=.071+(i+1)*.0929;
    const warm=.46+.092*sin(i*2.65+j*.6)+.065*sin(j*3.2-i*.79)+.08*(1-a);
    const clay=tint(0x8c3a28,0xe27836,warm*(s===1?1.06:.82));
    const hi=tint(clay,0xf8bd6f,.21*(1-a*.38)),lo=tint(clay,0x702e25,.24);
    g.quad(at(s,u,a),at(s,v,a),at(s,v,b),at(s,u,b),hi,hi,lo,lo);
   }
  }
  const p=at(s,1,0),q=at(s,1,1);
  g.quad([7.2,3.57,-.6],[7.2,3.57,-.6+2.1*s],[7.2,3.71,-.6+2.1*s],[7.2,4.798,-.6],
   0x6e7d73,0x566762,0x52615b,0x9c8969);
  g.quad(p,q,[q[0],q[1]-.138,q[2]],[p[0],p[1]-.136,p[2]],
   0x9b774b,0x745337,0x443326,0x493728);
  const left=at(s,.086,1);
  g.quad(left,q,[q[0],3.49,q[2]],[left[0],3.49,left[2]],0x66513c,0x90673b,0x392923,0x342820);
 }
 // Three shallow, inset windows face the little gate.
 for(const x of [3.57,4.74,6.389]){
  const w=x>6?.394:.457,y=1.382+(x>6?.172:0);
  g.front(x-w-.072,x+w+.072,y-.108,y+1.272,1.526,0x40504a,0x50412e);
  g.front(x-w,x+w,y,y+1.136,1.546,0x375057,0x223335);
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){
   const a=x+(i-1)*w+.055,b=a+w-.101,h=y+.568*j+.052;
   g.front(a,b,h,h+.474,1.565,j?0x798e86:0x4b6362,j?0x89ada9:0x69878b);
   lights.front(a,b,h,h+.474,1.571,j?0xffb041:0xef701c,j?0xffec9c:0xffbf53);
  }
  g.front(x-w-.108,x+w+.108,y-.099,y-.002,1.647,0x40342a,0xae895a);
  g.quad([x-w-.108,y,1.498],[x+w+.108,y,1.498],[x+w+.108,y,1.647],[x-w-.108,y,1.647],
   0x6a5741,0x8a704c,0xad895b,0xa2794d);
 }
}

// Pair the upper flour-room openings. Their jambs follow two actual
// facets of the tapered wall. All four corners stay behind the sail.
function towerLight(g:Surface,lights:Surface){
 for(const side of [-2,1]){
  const pane=(m:Surface,x:number,X:number,y:number,Y:number,z:number,c:number,h:number)=>{
   m.quad(ring(side,x,y,radius(y)+z),ring(side,X,y,radius(y)+z),
    ring(side,X,Y,radius(Y)+z),ring(side,x,Y,radius(Y)+z),c,c,h,h);
  };
  pane(g,.123,.877,2.735,4.04,.041,0x877452,0x33403b);
  pane(g,.178,.822,2.79,3.965,.055,0x3d3427,0x15292a);
  pane(g,.067,.933,2.69,2.814,.137,0x4e422f,0xbda57a);
  for(let i=0;i<2;i++){
   const a=.222+i*.317;
   pane(g,a,a+.24,2.871,3.463,.066,0x4c6d72,0x698888);
   pane(g,a,a+.24,3.538,3.911,.066,0x7e9fa4,0xaeccbd);
   pane(lights,a,a+.24,2.871,3.463,.072,0xf88a27,0xffc048);
   pane(lights,a,a+.24,3.538,3.911,.072,0xffb944,0xffeda2);
  }
 }
}

function sails(){
 const g=new Surface();
 for(let i=0;i<4;i++){
  const start=g.positions.length;
  // The actual sail starts at +X on the +Y arm. Fit the canvas between
  // its original edges. A slight belly clears the original door and latch
  // at the foot of the turn, without widening a sail or moving its spar.
  const cloth=(x:number,y:number,d=0):P=>[x,y,.041+.027*sin((x-.07)*PI/1.03)+.066*smooth((y-3)/1.93)+d];
  const xs=[.07,.112,.49,.897,1.064,1.099];
  for(let k=0;k<6;k++){
   const y=.603+k*.899,Y=y+.899;
   const palette=[0xdf9648,0xe9bf7d,k%2?0xfff6dc:0xffefcc,0xffecbb,0xf5d7a0,0xca6d30];
   for(let j=1;j<xs.length;j++){
    const x=xs[j-1],X=xs[j],a=palette[j-1],b=palette[j];
    g.quad(cloth(x,y),cloth(X,y),cloth(X,Y-.025),cloth(x,Y-.025),a,b,tint(b,0xb36c35,.125),tint(a,0xb36c35,.125));
    g.quad(cloth(x,Y-.025),cloth(X,Y-.025),cloth(X,Y),cloth(x,Y),0xc07732,0xd89348,0xffedac,0xffd589);
   }
  }
  g.front(-.087,.083,.148,6.196,.125,0x813618,0xb0481a);
  g.front(.041,.087,.201,6.196,.128,0xc37524,0xed9546);
  for(const y of [.595,1.493,2.393,3.301,4.2,5.099,5.974]){
   g.front(-.094,1.142,y-.023,y+.033,.136,0x97471f,0xd16b24);
   g.front(-.067,.069,y-.043,y+.043,.132,0x8b401c,0xd67228);
   g.pin(0,y,.133,.019,.011,0xbe6820,0xf3bd64,6);
  }
  for(let j=start;j<g.positions.length;j+=3){
   const x=g.positions[j],y=g.positions[j+1],c=cos(i*PI/2),s=sin(i*PI/2);
   g.positions[j]=c*x-s*y;g.positions[j+1]=s*x+c*y;
  }
 }
 g.pin(0,0,-.105,.428,.255,0x903419,0xdf5f1f,20);
 g.pin(0,0,.151,.322,.068,0xc26a1d,0xffde6a,20);
 g.pin(0,0,.221,.211,.077,0x8c3216,0xc06120,16);
 return g;
}

// Take the contact print from each original triangle independently. The path
// sits several cm above grass. A single projected disc would cut both surfaces.
function contact(g:Surface,source:Mesh|null,origin:Readonly<Vec3>){
 if(!source)return;
 source.initialize();
 const p=source.readAttribute(0,gfx.AttributeName.ATTR_POSITION),f=source.readIndices(0);
 if(!p||!f)return;
 for(let k=0;k<f.length;k+=3){
  const a=f[k]*3,b=f[k+1]*3,c=f[k+2]*3;
  if(max(p[a+2],p[b+2],p[c+2])<origin.z+.5||min(p[a+2],p[b+2],p[c+2])>origin.z+5.46)continue;
  if(max(p[a],p[b],p[c])<origin.x-4.92||min(p[a],p[b],p[c])>origin.x+7.84)continue;
  if(abs(p[a+1]-origin.y)>.75)continue;
  const n=9;
  for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){
   const u=i/n,v=j/n,w=1-u-v;
   const x=p[a]*w+p[b]*u+p[c]*v-origin.x,y=p[a+1]*w+p[b+1]*u+p[c+1]*v-origin.y;
   const z=p[a+2]*w+p[b+2]*u+p[c+2]*v-origin.z;
   const sill=hypot(max(0,abs(x)-1.178),max(0,z-4.19));
   const tower=max(0,hypot(x,z)-2.968);
   const annex=hypot(max(0,2.45-x,x-7.16),max(0,z-1.474));
   const pot=max(0,hypot(abs(x)-(x<0?1.88:1.816),(z-2.81)*1.286)-.418);
   const post=min(pot,sill,tower,annex);
   const base=.49*smooth(1-post/.389)+.174*smooth(1-post/.87);
   const side=.216*smooth((4.21-hypot(x+.865,z-.46))/1.4);
   const alpha=(base+side*(1-base))*smooth((z-.2)/.88);
   const m=g.vertex([x,y+.005,z],0x13272a,alpha);
   if(i>0){
    const prev=m-(n-i+2);
    g.indices.push(prev,prev+1,m);
    if(j>0)g.indices.push(prev,m,m-1);
   }
  }
 }
}

// Press a short shadow into the exact triangles below the windbreak.
// At a low camera angle even a slightly tilted flat oval would float.
function treePrint(g:Surface,ground:Mesh,origin:Readonly<Vec3>){
 const p=ground.readAttribute(0,gfx.AttributeName.ATTR_POSITION),f=ground.readIndices(0);
 if(!p||!f||p.length!==6561*3)return;
 const n=5;
 for(let k=0;k<f.length;k+=3){
  const a=f[k]*3,b=f[k+1]*3,c=f[k+2]*3;
  if(max(p[a+2],p[b+2],p[c+2])< -45||min(p[a+2],p[b+2],p[c+2])> -32)continue;
  const right=p[a]>0,X=right?17:-27,Z=right?-39:-37,h=right?1:.71;
  if(max(p[a],p[b],p[c])<X-4*h||min(p[a],p[b],p[c])>X+7*h)continue;
  for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){
   const u=i/n,v=j/n,w=1-u-v;
   const x=p[a]*w+p[b]*u+p[c]*v,y=p[a+1]*w+p[b+1]*u+p[c+1]*v;
   const z=p[a+2]*w+p[b+2]*u+p[c+2]*v;
   const dx=(x-X)/h,dz=(z-Z)/h;
   const foot=.53*smooth(1-hypot(dx,dz)/1.15);
   const pool=hypot((dx-1.58)*.208,(dz+.73+.21*dx)*.338);
   const thin=.21+.046*sin(x*3+z)+.027*sin(x*4-z*2);
   const depth=foot+(1-foot)*thin*smooth((1-pool)/.51);
   const m=g.vertex([x-origin.x,y-origin.y+.009,z-origin.z],0x183643,depth);
   if(i>0){
    const prev=m-(n-i+2);
    g.indices.push(prev,prev+1,m);
    if(j>0)g.indices.push(prev,m,m-1);
   }
  }
 }
}

// Shallow plaster wash. Every column is on the original facade. Only its
// translucency changes, using the imported hub's rotation, never a second
// clock. A paused mill and its penumbra therefore stop on the same frame.
function plaster(distant=false){
 const g=new Surface(),top=8.366;
 const rows=[.008,.26,.399,.57];
 for(let i=0;i<23;i+=distant?2:1)rows.push(.734+.186*i);
 rows.push(4.896,5);
 for(let i=distant?2:1;i<=14;i+=distant?2:1)rows.push(5+(top-5)*i/14);
 const div=distant?3:6,columns=6*div+1;
 for(let i=0;i<rows.length;i++){
  const y=rows[i],r=radius(y)+.027;
  for(let j=0;j<columns;j++){
   const side=Math.floor(j/div)-3;
   const p=ring(side,j%div/div,y,r),x=p[0];
   const amber=smooth((x/r+.16)/.985),edge=smooth((abs(x)-.65)/.22);
   const shade=1-smooth((y-.29)/.95),over=smooth((y-4.39)/.56)*(1-smooth((y-5.02)/.43));
   const groove=(1-edge)*(1-smooth((y-2.09)/.19));
   const texture=sin(j*7.9-i*2.844)+sin(j*2.34+i*1.33);
   const middle=tint(0xaabab1,0xffecad,amber);
   const color=tint(middle,0x6e704e,max(shade,.68*over,.91*groove));
   const alpha=min(.65,.12+.037*amber+.022*texture+.21*shade+.14*over+.23*groove);
   const k=g.vertex(p,color,alpha);
   if(i&&j)g.join(k-columns-1,k-columns,k,k-1);
  }
 }
 const geo={positions:Float32Array.from(g.positions),colors:Float32Array.from(g.colors),
  indices16:Uint16Array.from(g.indices),minPos:new Vec3(-3.02,0,0),maxPos:new Vec3(3.02,8.5,3.02)};
 const base=geo.colors.slice();
 let lastZ=NaN,lastW=NaN,lastNight=-1;
 function turn(hub:Node,night:number){
  const q=hub.rotation;
  if(q.z===lastZ&&q.w===lastW&&night===lastNight)return false;
  lastZ=q.z;lastW=q.w;lastNight=night;
  const c=1-2*q.z*q.z,s=2*q.z*q.w;
  for(let k=0,j=0;k<geo.positions.length;k+=3,j+=4){
   const gap=max(0,3.06-geo.positions[k+2]);
   const x=geo.positions[k]+.47*gap+.065,y=geo.positions[k+1]-7.2+.38*gap;
   const a=c*x+s*y,b=c*y-s*x,u=abs(a),v=abs(b);
   const width=u>v?(a<0?b:-b):(b<0?-a:a),reach=max(u,v);
   const soft=.238+gap*.174;
   const edge=min(width+.07,1.095-width,reach-.55,6.08-reach);
   const umbra=smooth(.5+.5*edge/soft)*(.293-.213*night);
   const alpha=base[j+3]*(1-umbra)+umbra,t=umbra/alpha;
   geo.colors[j]=mix(base[j],.219,t);
   geo.colors[j+1]=mix(base[j+1],.308,t);
   geo.colors[j+2]=mix(base[j+2],.319,t);
   geo.colors[j+3]=alpha;
  }
  return true;
 }
 return {geo,turn};
}

function findNode(root:Node,name:string):Node|null{
 if(root.name===name)return root;
 for(const child of root.children){const n=findNode(child,name);if(n)return n;}
 return null;
}

/** Attach once, after MeadowSceneMotion has collected the glTF materials.
 * The returned disposer belongs to the meadow journey, including its departure. */
// The track has two irregular edges. Recover its border from the
// triangulation so a mobile mesh optimizer may still reorder vertices.
// The long edge at the landing starts the two 45-point chains.
function pathSides(p:number[],ix:number[]){
 const key:number[]=[],ids=new Map<string,number>(),edges=new Map<number,number>();
 for(let i=0;i<p.length;i+=3){
  const code=p[i]+','+p[i+1]+','+p[i+2];
  if(!ids.has(code))ids.set(code,i/3);
  key.push(ids.get(code)!);
 }
 if(ids.size!==90||ix.length!==264)return;
 for(let i=0;i<ix.length;i+=3)for(let k=0;k<3;k++){
  const a=key[ix[i+k]],b=key[ix[i+(k+1)%3]],pair=min(a,b)*256+max(a,b);
  edges.set(pair,(edges.get(pair)??0)+1)
 }
 const links=new Map<number,number[]>();
 for(const [pair,count]of edges){
  if(count!==1)continue;
  const a=pair>>8,b=pair&255;
  links.set(a,[...links.get(a)??[],b]);links.set(b,[...links.get(b)??[],a])
 }
 if(links.size!==90||Array.from(links.values()).some(a=>a.length!==2))return;
 const anchor=Array.from(ids.values()).sort((a,b)=>p[b*3+2]-p[a*3+2])[0];
 const start=links.get(anchor)!.slice().sort((a,b)=>abs(p[anchor*3]-p[b*3])-abs(p[anchor*3]-p[a*3]))[0];
 const side=new Map<number,number>();
 let prev=anchor,at=start;
 for(let i=0;i<90;i++){
  if(side.has(at))return;
  side.set(at,i<45?0:1);
  const next=links.get(at)!.find(t=>t!==prev);
  if(next===undefined)return;
  prev=at;at=next
 }
 return key.map(n=>side.get(n)!);
}
function wornPath(pos:number[],indices:number[],distant:boolean){
 const cross=pathSides(pos,indices);
 if(!cross)return;
 const g=new Surface();
 const divisions=distant?7:12;
 for(let k=0;k<indices.length;k+=3){
  const a=indices[k],b=indices[k+1],c=indices[k+2];
  if(cross[a]===cross[b]&&cross[a]===cross[c])return;
  let previous=0;
  for(let i=0;i<=divisions;i++){
   const start=g.positions.length/3;
   for(let j=0;j<=divisions-i;j++){
    const u=i/divisions,v=j/divisions,w=1-u-v,q=cross[a]*w+cross[b]*u+cross[c]*v;
    const axis=(h:number)=>pos[a*3+h]*w+pos[b*3+h]*u+pos[c*3+h]*v;
    const x=axis(0),y=axis(1),z=axis(2);
    const grain=sin(78.317*x+33.119*z)*sin(31.253*z-79.822*x);
    const wander=.14*sin(x*.8-z*.614)+.106*cos(z*.772+.42*x);
    const grass=smooth((abs(q-.5)-.301+.041*grain+.022*sin(4*z-2*x))/.206);
    const sun=smooth(.62+wander+.083*grain+.035*sin(x*1.71+z*.46));
    const dust=tint(0xd4ae75,0xfbe6b1,sun);
    const leaf=tint(0x699544,0xbcca68,.54+.412*sin(8.23*z+.62*x));
    const c0=tint(dust,leaf,.872*grass);
    const n=g.vertex([x,y,z],tint(c0,0xa98050,.036*smooth(.5+grain)));
    if(i){
     const last=previous+j;
     g.indices.push(last,n,last+1);
     if(j)g.indices.push(last,n-1,n)
    }
   }
   previous=start
  }
 }
 return g
}

// Keep the original gate topology (including the three removable rails)
// and each bell's own pivot. Only the renderer instances get new colours.
// The GLB puts the origin of each bell_0N at the cord knot. The frame
// and striker bar stay fixed. This clock is shared with the sail hub,
// including a host pause or the handoff to a separate board copy.
function bellMotion(model:Node,clock:()=>number){
 const frame=findNode(model,'wind_bell_frame_root');
 if(!frame)return null;
 const keys=['bell_00','bell_01','bell_02'];
 const mounts=keys.map(k=>findNode(frame,k)).filter((n):n is Node=>!!n);
 if(mounts.length!==3)return null;
 const original=mounts.map(n=>n.rotation.clone());
 let still=reducedMotion(),last=-1,elapsed=10;
 const start=()=>{
  if(elapsed<.38||!frame.activeInHierarchy)return;
  still=reducedMotion();elapsed=0;
  regionalSound.ringMeadow()
 };
 const paint=()=>{
  if(!frame.activeInHierarchy)return;
  const t=clock();if(t===last)return;
  if(last>=0)elapsed+=min(.1,(120+t-last)%120);
  last=t;
  for(let j=0;j<3;j++){
   const q=t*PI/60-.024*j;
   const gust=1.78*sin(31*q)+.91*sin(67*q-.09*j)+.42*sin((81+j)*q);
   const life=max(0,elapsed-.073*j);
   // Let a single tap travel down the beam and damp out in the breeze.
   const tap=life>1.9?0:22.4*Math.exp(-2.31*life)*sin(14.2*life);
   // A crosswind gives the hand strike a small lateral component.
   // Keep the top knot planted and the clappers apart.
   mounts[j].setRotationFromEuler(still?0:gust+tap,0,still?0:.21*gust+.71*tap)
  }
 };
 const release=()=>{
  if(isValid(frame,true))frame.off('qf-bell-touch',start);
  mounts.forEach((n,i)=>{if(isValid(n,true))n.setRotation(original[i])})
 };
 frame.on('qf-bell-touch',start);
 return {paint,release}
}
function yardLight(model:Node,distant:boolean,clock?:()=>number){
 const swaps:Array<()=>void>=[];
 const mat=new Material(),color=new Color();
 let night=-1;
 const paint=()=>{
  const q=Math.round(255*uiNightWeight());
  if(q===night)return;
  night=q;
  color.set(255-Math.round(.767*q),255-Math.round(.586*q),255-Math.round(.339*q),255);
  mat.setProperty('mainColor',color);
 };
 const dispose=()=>{
  for(const undo of swaps.splice(0).reverse())undo();
  if(isValid(mat,true))mat.destroy()
 };
 const xyz=(source:ArrayLike<number>)=>{
  if(source instanceof Uint16Array)return Array.from(source,v=>{
   const m=v&1023,e=(v>>10)&31;
   return (v&32768?-1:1)*(e===0?m/16777216:(1024+m)*Math.pow(2,e-25))
  });
  return Array.from(source);
 };
 try{
  mat.initialize({effectName:'builtin-unlit',defines:{USE_VERTEX_COLOR:true},
   states:{rasterizerState:{cullMode:gfx.CullMode.NONE}}});
  paint();
  for(const name of ['meadow_fence_merged','meadow_path','wind_bell_frame','wind_bell_00','wind_bell_01','wind_bell_02']){
   const r=findNode(model,name)?.getComponentsInChildren(MeshRenderer)[0],src=r?.mesh,before=r?.getSharedMaterial(0);
   if(!r||!src||!before||src.struct.primitives.length!==1)continue;
   const p=src.readAttribute(0,gfx.AttributeName.ATTR_POSITION),n=src.readAttribute(0,gfx.AttributeName.ATTR_NORMAL),ix=src.readIndices(0);
   if(!p||!ix||!n||p.length>15000||p.length!==n.length)continue;
   const pos=xyz(p),normal=xyz(n),indices=Array.from(ix);
   const path=name==='meadow_path',bell=name.startsWith('wind_bell_0');
   const g=path?wornPath(pos,indices,distant):new Surface();
   if(!g)continue;
   if(!path){
    g.indices=indices;
    for(let i=0;i<p.length;i+=3){
     const x=pos[i],y=pos[i+1],z=pos[i+2],nx=normal[i],ny=normal[i+1],nz=normal[i+2];
     const d=smooth(.43+.34*nx+.411*ny+.154*nz);
     let c:number;
     if(bell){
      const sheen=smooth(.75-.419*nx+.21*ny+.059*nz);
      const lip=smooth((abs(y+.456)-.019)/.054);
      const bronze=tint(0x98441d,0xffd35d,d);
      const shine=tint(0x84451b,0xffe884,sheen);
      c=tint(0x7b4826,tint(shine,bronze,lip),smooth((nz+ny*.36+.754)/.781));
      if(y<-.533)c=tint(0xae431a,0xf5b641,d);
      if(y<-.73)c=tint(0x9e4b2e,0xeba83d,d);
     }else{
      const frame=name==='wind_bell_frame';
      const eave=frame&&y>2.64;
      const brush=.046*sin(x*11.813+z*.868)+.023*cos(x*12.72+y*14.39);
      const h=.876*d+.113+brush;
      c=eave?tint(0x77351e,0xe48b46,h):tint(0x68311b,0xc9722c,h);
      if(ny>.67)c=tint(c,0xffc668,.36*ny);
      if(frame&&y<.144)c=tint(0x714f35,0xb79262,d)
     }
     g.vertex([x,y,z],c)
    }
   }
   const mesh=utils.createMesh({positions:g.positions,indices:g.indices,colors:g.colors},undefined,{calculateBounds:true});
   mesh.name=src.name;
   swaps.push(()=>{
    if(isValid(r,true)&&r.mesh===mesh){r.mesh=src;r.setSharedMaterial(before,0)}
    if(isValid(mesh,true))mesh.destroy()
   });
   r.mesh=mesh;r.setSharedMaterial(mat,0)
  }
  const chimes=clock?bellMotion(model,clock):null;
  if(chimes)swaps.push(chimes.release);
  return {paint:()=>{paint();chimes?.paint()},dispose}
 }catch(e){dispose();throw e;}
}

export function mountMeadowMillCraft(model:Node,camera:Camera,distant=false,clock?:()=>number):()=>void{
 const mill=findNode(model,'windmill_root');
 const wall=mill&&findNode(mill,'windmill_static_merged'),hub=mill&&findNode(mill,'windmill_sail_hub');
 const rotor=hub&&findNode(hub,'windmill_sails');
 if(!mill||!wall||!hub||!rotor)return ()=>{};
 const wallR=wall.getComponentsInChildren(MeshRenderer)[0],sailR=rotor.getComponentsInChildren(MeshRenderer)[0];
 if(!wallR?.mesh||!sailR?.mesh)return ()=>{};

 const materials:Material[]=[],meshes:Mesh[]=[],nodes:Node[]=[];
 const local=new Vec3(),color=new Color(),amber=new Color();
 let retired=false,active=false,lastAlpha=-1,lastNight=-1;
 let tick:()=>void;
 let orchard:ReturnType<typeof leavesOnHill>,yard:ReturnType<typeof yardLight>|undefined;
 function release(){
  if(retired)return;retired=true;
  if(tick)director.off(Director.EVENT_BEFORE_DRAW,tick);
  orchard?.dispose();yard?.dispose();
  for(const n of nodes)if(isValid(n,true)){n.active=false;n.destroy();}
  for(const m of meshes)if(isValid(m,true))m.destroy();
  for(const m of materials)if(isValid(m,true))m.destroy();
 }
 function material(depthWrite:boolean){
  const m=new Material();materials.push(m);
  m.initialize({effectName:'builtin-unlit',technique:1,defines:{USE_VERTEX_COLOR:true},
   states:{rasterizerState:{cullMode:gfx.CullMode.NONE},
    depthStencilState:{depthWrite,depthTest:true,depthFunc:gfx.ComparisonFunc.LESS_EQUAL}}});
  return m;
 }
 function part(host:Node,name:string,mesh:Mesh,mat:Material,layer:number){
  meshes.push(mesh);
  const node=new Node(name);nodes.push(node);node.active=false;node.layer=layer;host.addChild(node);
  const r=node.addComponent(MeshRenderer);r.mesh=mesh;r.setSharedMaterial(mat,0);
  r.shadowCastingMode=MeshRenderer.ShadowCastingMode.OFF;r.receiveShadow=MeshRenderer.ShadowReceivingMode.OFF;
  return r;
 }
 try{
  const timber=material(true),wash=material(false),stone=new Surface(),print=new Surface();
  const lights=new Surface(),candle=material(false);
  threshold(stone);summerDoor(stone,distant);joinery(stone);storeRoom(stone,lights);towerLight(stone,lights);
  const bake=(g:Surface)=>utils.createMesh({positions:g.positions,indices:g.indices,colors:g.colors},undefined,{calculateBounds:true});
  part(wall,'石阶与檐柱',bake(stone),timber,wallR.node.layer);
  part(rotor,'帆边与轴承',bake(sails()),timber,sailR.node.layer);
  const windows=part(wall,'小窗灯火',bake(lights),candle,wallR.node.layer);
  if(!distant)for(const name of ['meadow_terrain','meadow_path']){
   const mesh=findNode(model,name)?.getComponentsInChildren(MeshRenderer)[0]?.mesh;
   if(mesh)contact(print,mesh,mill.position);
  }
  const hill=findNode(model,'meadow_terrain')?.getComponentsInChildren(MeshRenderer)[0]?.mesh;
  if(hill)treePrint(print,hill,mill.position);
  if(print.indices.length)part(wall,'阶前阴翳',bake(print),wash,wallR.node.layer);
  const {geo,turn}=plaster(distant);
  const cast=utils.MeshUtils.createDynamicMesh(0,geo,undefined,{
   maxSubMeshes:1,maxSubMeshVertices:geo.positions.length/3,maxSubMeshIndices:geo.indices16.length});
  const face=part(wall,'石灰墙上的帆影',cast,wash,wallR.node.layer);
  try{yard=yardLight(model,distant,clock);}catch(error){console.warn('[MeadowYard]',String(error));}
  try{orchard=leavesOnHill(model);}catch(e){console.warn('[MeadowLeaves]',String(e));}
  tick=()=>{
   if(retired)return;
   orchard?.paint();yard?.paint();
   if(!isValid(camera,true)||!isValid(mill,true)||!isValid(hub,true)||!isValid(face,true)){release();return;}
   let alpha=0;
   if(mill.activeInHierarchy&&wallR.enabled&&sailR.enabled&&camera.enabled&&camera.node.activeInHierarchy){
    mill.inverseTransformPoint(local,camera.node.worldPosition);
    const d=hypot(local.x,local.y-.75,local.z-4.2);
    // The same mill stands over the boarding point and the field. Fade
    // only beyond the ridge, while the boat is still in the open channel.
    alpha=distant?235:Math.round((235+20*smooth((31-d)/14))*smooth((111-d)/22));
   }
   if(active!==(alpha>0)){
    active=alpha>0;
    for(const n of nodes)n.active=active;
    if(!active)lastAlpha=-1;
   }
   if(!active)return;
   const night=Math.round(255*uiNightWeight());
   if(lastAlpha!==alpha||lastNight!==night){
    lastAlpha=alpha;lastNight=night;
    // Keep the plaster below the moonlit sky and the warm window light.
    color.set(255-Math.round(.583*night),255-Math.round(.481*night),255-Math.round(.291*night),alpha);
    timber.setProperty('mainColor',color);
    wash.setProperty('mainColor',color);
    const w=smooth(night/255);
    windows.node.active=w>.002;
    if(w>.002){amber.set(255,255,255,Math.round(w*alpha));candle.setProperty('mainColor',amber);}
   }
   if(turn(hub,night/255)){cast.updateSubMesh(0,geo);face.onGeometryChanged();}
  };
  director.on(Director.EVENT_BEFORE_DRAW,tick);
 }catch(error){
  release();console.warn('[MeadowMillCraft] original mill retained',String(error));
 }
 return release;
}
