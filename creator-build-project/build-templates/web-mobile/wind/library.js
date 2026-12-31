/* 暖风灯塔图书室 · The keeper's summer scrapbook.
 * One open cutaway of a circular lantern room. The mariner's table is a
 * single continuous surface and all 49 bearings use its actual plane.
 */
(function(W){
'use strict';
const {Shape,mix,tint,rgb,clip,smooth,random}=W;
const {PI,sin,cos,abs,sqrt,pow,floor,max,min,hypot}=Math,T=2*PI;
const chalk=0xfff5d7,paper=0xffefc6,linen=0xfffbe9,brass=0xe6a34d,gold=0xffda80,
 oak=0x9b5233,cedar=0xc47d43,ink=0x2a445a,umber=0x512e34,teal=0x28787b,
 pine=0x155362,mint=0x69b4a6,red=0xc84537,rust=0x9f3632,sea=0x218da6,
 moss=0x52794b,grass=0x92bb57,navy=0x233650,water=-2.42,base=-1.53;
function triangle(g,a,b,c,h,k=h,l=h){g.indices.push(g.v(...a,h),g.v(...b,k),g.v(...c,l))}
function rod(g,p,q,r,c,n=6){g.tube(p,q,r,r,c,n)}
function line(g,p,q,r,c){rod(g,p,q,r,c,4)}
function path(g,count,fn,r,c,n=5){
 let a=fn(0);
 for(let i=1;i<=count;i++){const b=fn(i/count);rod(g,a,b,r,c,n);a=b}
}
function oval(g,x,y,z,w,d,c){
 const j=g.v(x,y,z,c);
 for(let i=0;i<12;i++){
  const a=i*T/12;g.v(x+w*cos(a),y,z+d*sin(a),c);
  g.indices.push(j,j+i+1,j+(i+1)%12+1)
 }
}
function soft(g,x,y,z,w,d,a=.39,c=0x522435){
 const m=g.v(x,y,z,tint(c,1,a));
 for(let i=0;i<14;i++){
  const t=i*T/14;g.v(x+w*cos(t),y,z+d*sin(t),tint(c,1,0));
  g.indices.push(m,m+1+i,m+1+(i+1)%14)
 }
}
function frame(x,y,z,a){
 const c=cos(a),s=sin(a);
 return (u,v,w)=>[x+c*u+s*w,y+v,z-s*u+c*w]
}
function environment(stage){
 const s=clip(stage?.ordinal|0,1,5),k=s-1,parts=[];
 const sky=[0x60bfdc,0x309fdc,0x439fd2,0x577bc1,0x313f81][k],
  fog=[0xffefd3,0xc6f1ee,0xfce8bf,0xffbd8c,0xfa9c8a][k],
  sun=[[1.01,.96,.923],[1,1.015,1.04],[1.04,.988,.926],[1.035,.879,.833],[.828,.803,.948]][k],
  air=rgb(fog),bounce=rgb([0x526f8f,0x397c8b,0x396477,0x63518f,0x354197][k]);
 const part=(name,transparent=false,animate=null)=>{
  const g=new Shape();g.name=name;if(transparent)g.transparent=true;if(animate)g.animate=animate;
  parts.push(g);return g
 };
 const live=!(typeof window.matchMedia==='function'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 const motion=(name,transparent,fn)=>part(name,transparent,live?fn:(n)=>fn(n,0,null));
 // Reuse buffers directly at build time. No intermediate geometry copies
 // are needed to batch the fixed room, tableware or their contact shadows.
 const roomMesh=part('灯室环窗、藏书、旋梯与旅途小画'),desk=part('弧边的航海木桌');
 const ao=part('桌沿和纸下的漫影',true),glow=part('玻璃晕色与灯芯',true),light=part('灯火和反光');
 function done(){
  for(const g of parts){
   if(g===light||g.transparent)continue;
   const c=g.colors,p=g.positions;
   for(let i=0,j=0;i<p.length;i+=3,j+=4){
    const x=p[i],y=p[i+1],z=p[i+2],d=g.animate?0:hypot(x,z);
    const f=.78*smooth((d-10)/53);
    const spots=g.animate?0:.013*sin(.82*x+.91*y-1.98*z)+.009*cos(2.37*x+1.43*y-.35*z);
    const warmth=smooth((.65-y)/1.55)*smooth((6.7-d)/3.9)*(s===5?.11:s===4?.032:0);
    for(let h=0;h<3;h++){
     const v=c[j+h],diffuse=v*(sun[h]+spots+warmth*(1-.53*h))+bounce[h]*(1-v)*(s===5?.15:.069);
     c[j+h]=clip(diffuse*(1-f)+air[h]*f)
    }
   }
  }
  return {parts:parts.filter(g=>g.indices.length),cells:Array.from({length:49},(_,i)=>[i%7-3,0,floor(i/7)-3]),
   sky,fog,aim:-4.35,distance:18.85,pitch:[11.3,12.4,11.4,12.6,11.6][k],
   yaw:[2.6,-3.3,3.2,-1.7,.8][k],playPitch:74.5}
 }
 return {s,k,part,motion,ao,glow,light,roomMesh,desk,done}
}

// The tide wraps around the tower. Three ranges, a headland and a moving
// dinghy are at different depths, including when the player orbits sideways.
function crossing(o){
 const {part,motion,s,k}=o,r=random(50301),g=part('海峡、弯岬和散开的积云');
 const hue=[0x42c5c2,0x25b7c3,0x3abdb8,0x399daf,0x426399][k];
 g.patch(52,8,(u,v)=>{
  const a=u*T,x=64*v*sin(a),z=64*v*cos(a);
  return [x,water,z,mix(mix(0x15758d,hue,clip(.75+.19*sin(6*a)+.07*cos(21*a-v*7))),0xb5e9df,smooth(v)*.48)]
 });
 for(let j=0;j<2;j++){
  const d=57-13*j;
  g.patch(84,3,(u,v,i,l)=>{
   const a=u*T,rd=d+(1-v)*5+sin(13*a+.5*j)*1.27;
   const h=4-j*1.96+1.37*sin(9*a+.3*j)+1.46*cos(6*a+2*j)+.56*sin(a*23+5*j)+.27*cos(a*34+1.1*j);
   return [rd*sin(a),water-.5+(h-water+.5)*v,-rd*cos(a),
    mix(j?0x40839b:0x61a6bf,j?0x83c7b3:0xa1d9d5,clip(v+.23*sin(a*18+2*j)))]
  })
 }
 // Rounded clouds are modelled, even at the oblique ends of the window.
 for(let j=-4;j<=4;j++){
  const a=j*.43-.11,d=39+r()*13,x=sin(a)*d,z=-cos(a)*d,y=6.4+r()*4;
  for(let b=-1;b<=1;b++){
   const h=(b===0?2.4:1.23)*(.83+.37*r());
   g.ball(x+b*2.86*cos(a),y+h*.68,z+b*2.86*sin(a),3.32,h,2.81,
    (nx,ny,nz)=>mix(s<4?0xaad2df:0xc893af,s<4?linen:0xffd098,clip(.46+.59*ny-.27*nx)),6,4)
  }
 }
 for(let j=0;j<3;j++){
  const x0=[-12.7,13,24][j],z0=[-27,-32,-15][j],w=[9.7,10.9,8][j];
  g.patch(30,5,(u,v,i,l)=>{
   const a=u*T,rad=[1.12,1.06,1.01,.95,.68,.01][l]*(1+.064*sin(8*a)+.048*cos(5*a)),
    y=[-.07,.13,1.44,1.72,3.07,3.69][l]+(l<2?0:1)*(.41*cos(4*a+.3*j)+.24*sin(9*a))*rad;
   return [x0+w*rad*cos(a),water+y,z0+w*.54*rad*sin(a),
    tint([0x72d4c6,0xb39a73,0xffe1a3,0x7fb146,0x419460,0x7aae62][l],.9+.105*cos(9*a)+.071*sin(a*15))]
  });
  for(let h=0;h<6;h++){
   const x=x0+w*(h*.197-.51),z=z0+1.18*sin(h*3.7),y=.86+r()*.61;
   g.box(x,y,z,1.57,1.92,1.3,h%3?chalk:0xffbd68);
   g.turned(x,y+.96,z,[[1.48,-.11,h%2?red:rust],[.02,.86,0xf69456]],4,PI*.25);
   g.panel([x-.18,y,z+.66],[x+.18,y,z+.66],[x+.18,y+.52,z+.66],[x-.18,y+.52,z+.66],teal)
  }
 }
 // Small white seamarks. The positions vary with depth, never on the glass.
 const sparkle=motion('海面上的碎光',true,(n,t)=>n.setPosition(.36*sin(.88*t),0,.33*cos(t*.68)));
 for(let i=0;i<116;i++){
  const x=r()*52-26,z=-10-r()*30,y=water+.033+r()*.018,w=.25+r()*1.55;
  triangle(sparkle,[x,y,z],[x+w,y,z-.028],[x+w*.42,y,z+.09],
   tint(linen,1,.13),tint(linen,1,.04),tint(s<4?linen:gold,1,.78))
 }
 const hull=motion('邮船缓缓过海',false,(n,t)=>{
  n.setPosition(-2.4+1.15*k+2.35*sin(.107*t),water+.093+.058*sin(1.67*t),-26.3+.25*cos(t*.27));
  n.setRotationFromEuler(0,-11+4*cos(.265*t),2.21*sin(t*1.45))
 });
 hull.turned(0,0,0,[[1.12,-.18,pine,.25],[1.63,.267,red,.46],[1.67,.36,chalk,.48],[.03,.32,oak,.02]],10);
 rod(hull,[.14,.13,0],[.14,3.57,0],.038,oak);
 hull.patch(4,4,(u,v)=>[.056-(1-v)*1.37*u,.49+2.8*v,.18*sin(PI*u)*(1-v),mix(0xffe5ad,linen,u)]);
 triangle(hull,[.23,3,0],[.23,.57,0],[1.51,.43,0],0xffc260,0xff8558,red);
 triangle(hull,[.14,3.59,0],[.14,3.29,0],[-.49,3.42,0],red)
}

// Curved coaming, the circular foot of the tower, and bowed window panes.
// The shell ends before the orbit crosses it, so a camera never sees a roof.
function room(o){
 const {part,s,glow,roomMesh:g}=o,crystal=part('曲面玻璃',true);
 const span=1.404,R=9.02,p=(a,r,y)=>[sin(a)*r,y,-cos(a)*r];
 const course=(r1,y1,c1,r2,y2,c2,n=42)=>{
  g.patch(n,1,(u,v)=>[...p((2*u-1)*span,v?r2:r1,v?y2:y1),tint(v?c2:c1,.95+.07*cos(u*13))])
 };
 g.turned(0,0,0,[[9.19,water-.08,ink],[9.19,-1.89,0xa79277],[9.38,-1.85,chalk],[9.38,-1.67,teal],[9.1,base,pine],[.001,base,cedar]],44);
 for(let j=0;j<31;j++){
  const z=(j-15)*.532,l=sqrt(9.08*9.08-z*z)-.29;
  g.panel([-l,base+.002,z-.016],[l,base+.002,z-.016],[l,base+.002,z+.016],[-l,base+.002,z+.016],tint(umber,.84),tint(oak,.87))
 }
 course(8.67,base,navy,8.67,-.22,teal);
 course(8.59,-.29,oak,8.42,-.14,cedar);
 course(8.42,-.14,gold,8.42,-.079,brass);
 course(8.42,-.079,cedar,9.29,-.079,0xffcd7f);
 course(9.29,-.079,pine,9.29,base,ink);
 course(8.8,5.45,teal,8.55,5.54,mint);
 course(8.55,5.54,ink,8.55,5.91,teal);
 course(8.55,5.91,brass,8.52,5.99,gold);
 course(8.52,5.99,cedar,9.22,5.99,oak);
 course(9.22,5.99,pine,9.22,5.47,ink);
 course(9.22,5.47,navy,8.8,5.45,pine);
 const bays=9,da=span*2/bays;
 for(let j=0;j<=bays;j++){
  const a=-span+j*da,P=p(a,R,0);
  g.turned(P[0],0,P[2],[[.198,-.08,oak],[.187,.035,gold],[.143,.11,teal],[.121,.28,pine],[.085,.32,brass],[.077,5.015,teal],[.117,5.039,gold],[.14,5.32,teal],[.23,5.55,mint]],7);
  rod(g,p(a,R-.079,.298),p(a,R-.079,5.055),.016,0xffedb1,4);
  if(j===bays)continue;
  crystal.patch(5,4,(u,v,i,l)=>[...p(a+da*u,R,[-.076,.36,2.3,4.86,5.51][l]),
   tint(l<2?0x88ede7:l===2?0xe2fcfa:0x9ce5ff,1,[.19,.061,.018,.067,.23][l])]);
  path(g,8,u=>p(a+da*u,R-.043,4.41+.76*pow(max(0,sin(u*PI)),.7)),.036,brass,4);
  for(let h=0;h<2;h++){
   const A=a+da*(.091+.086*h),low=2.64+.35*sin(j*5);
   crystal.patch(3,1,(u,v)=>[...p(A+.072*u+v*(h?.006:.02),R-.014,low+u*(h?1.36:1.77)),
    tint(linen,1,.19*max(0,sin(u*PI)))])
  }
 }
 // The warm reflection of two overhead lamp housings in the outer glass.
 for(const a of [-.87,.87]){
  const [x,,z]=p(a,R-.12,0);soft(glow,x,-.067,z,.48,.22,s>=4?.44:.16,gold)
 }
}

function aureole(g,x,y,z,w,h,colour,opacity){
 const k=g.v(x,y,z,tint(colour,1,opacity));
 for(let i=0;i<18;i++){
  const a=i*T/18;g.v(x+w*cos(a),y+h*sin(a),z,tint(colour,1,0));
  g.indices.push(k,k+1+i,k+1+(i+1)%18)
 }
}
function spiral(o){
 const {roomMesh:g,motion,ao,light,glow,s}=o;
 const x=-3.29,z=-6.43,r=1.172,steps=24,da=7.96/steps,dy=.255;
 const at=(a,d,y)=>[x+d*cos(a),y,z+d*sin(a)];
 const flight=(t,d,h)=>at(.56-da*t,d,base+dy*t+h);
 g.turned(x,0,z,[[.354,base,pine],[.305,-1.24,mint],[.219,-1.17,brass],[.199,4.22,teal],[.36,4.38,oak]],12);
 soft(ao,x,base+.017,z,1.55,1.42,.73);
 for(let i=0;i<steps;i++){
  const p=(d,v,y)=>flight(i+v,d,y+dy*(1-v)),a=p(.18,0,0),b=p(r,0,0),c=p(r,1,0),d=p(.18,1,0);
  g.panel(a,b,c,d,tint(cedar,.83),i%3===1?0xf4b162:0xe3a05c);
  g.panel(a,b,p(r,0,-dy),p(.18,0,-dy),oak,tint(umber,.85));
  g.panel(b,c,p(r,1,-.093),p(r,0,-.093),brass,oak);
  g.panel(p(.18,0,-.093),p(r,0,-.093),p(r,1,-.093),p(.18,1,-.093),umber);
  if(i%2===0){
   const d=r-.036;
   rod(g,p(d,.24,-.02),flight(i+.24,d,.99),.032,teal,5);
   rod(g,p(d,.24,.005),p(d,.24,.087),.061,brass,6)
  }
 }
 // A painted continuous stringer sits under every tread end. The handrail
 // and midrail trace the same helical pitch as the brass balusters.
 g.patch(steps*2,2,(u,v,i,j)=>[...flight(u*steps,r+.009,-.315+.264*v),[navy,teal,mint][j]]);
 path(g,steps*2,t=>flight(steps*t,r-.036,.984),.059,0xdf9e53,6);
 path(g,steps,t=>flight(steps*t,r-.036,.524),.022,pine,4);
 const H=base+dy*steps;
 const end=.56-da*steps+2*T,start=1.535;
 // Leave an actual stairwell over the last eight treads. The inner ring
 // carries the mechanism, the crescent carries the keeper to the lens.
 const rim=[[.724,-.185,ink],[1.144,-.168,teal],[1.34,-.101,brass],[1.342,.008,gold],[.739,.008,cedar]];
 g.turned(x,H,z,[[.013,-.215,pine],[.746,-.188,teal],[.749,.008,oak],[.013,.008,cedar]],16);
 g.patch(14,4,(u,v,i,j)=>[...at(start+u*(end-start),rim[j][0],H+rim[j][1]),rim[j][2]]);
 for(const a of [start,end])g.panel(at(a,.735,H-.184),at(a,1.34,H-.101),at(a,1.34,H+.008),at(a,.735,H+.008),oak,cedar);
 for(let i=0;i<=8;i++){
  const a=start+i*(end-start)/8;
  rod(g,at(a,1.254,H),at(a,1.254,H+.655),.026,teal,5)
 }
 path(g,18,u=>at(start+(end-start)*u,1.254,H+.655),.039,brass);
 rod(g,at(end,1.254,H+.655),flight(steps,r-.036,.984),.038,brass);
 // The dioptric belt is made of horizontal prisms, rotating on its spindle.
 g.turned(x,H,z,[[.784,0,pine],[.77,.14,teal],[.65,.189,brass],[.58,.385,teal],[.688,.435,gold]],16);
 const lens=motion('缓转的灯塔透镜',false,(n,t)=>{
  n.setPosition(x,H+.434,z);n.setRotationFromEuler(0,t*(s===5?13:9),0)
 });
 const lamp=s===5?0xffe36a:s===4?0xffd06b:0xffe4a2;
 const prism=[[.59,0,oak]];
 for(let i=0;i<5;i++){
  const w=.57+.057*sin(PI*(i+.5)/5);
  prism.push([w+.037,.043+.195*i,lamp],[w,.18+.195*i,linen])
 }
 lens.turned(0,0,0,prism,13);
 for(let i=0;i<5;i++){
  const a=i*T/5;
  rod(lens,[.679*cos(a),0,.679*sin(a)],[.679*cos(a),.99,.679*sin(a)],.031,teal,5)
 }
 g.turned(x,H,z,[[.63,1.4,brass],[.808,1.46,pine],[.84,1.518,mint],[.554,1.822,teal],[.23,1.933,pine],[.111,1.961,gold],[.022,2.269,brass]],18);
 light.ball(x,H+2.204,z,.061,.115,.061,gold,6,4);
 aureole(glow,x,H+.907,z+.728,1.34,1.29,0xffda77,s===5?.66:s===4?.35:.12)
}

function vine(g,x,y,z,scale){
 g.turned(x,y,z,[[.15*scale,0,oak],[.236*scale,.338*scale,red],[.253*scale,.34*scale,brass],[.253*scale,.396*scale,0xea7948],[.001,.399*scale,umber]],9);
 for(let j=0;j<3;j++){
  const t=j*2.47+.44,len=j===2?1.36:.73;
  const p=u=>[x+scale*(.59*u*cos(t)+.065*sin(6*u)),y+scale*(.374+.322*sin(PI*u)-len*u*u),z+scale*(.45*u*sin(t)+.34*u)];
  path(g,6,p,.012*scale,moss,4);
  for(let i=1;i<=7;i++){
   const a=p(i/7),b=(i%2?1:-1)*scale*(.235-.068*i/7);
   const m=[a[0]+.57*b,a[1]+.064*scale,a[2]+.098*scale];
   const tip=[a[0]+b,a[1]-.041*scale,a[2]+.139*scale];
   const c=i%2?0x67993e:0x359766;
   g.panel(a,[m[0]+.05*b,m[1]+.046*scale,m[2]-.075*scale],tip,m,c,grass);
   g.panel(a,m,tip,[m[0]-.079*b,m[1]-.071*scale,m[2]+.039*scale],grass,moss)
  }
 }
}
function shelves(o){
 const {roomMesh:g,ao,light,glow,k}=o,r=random(547);
 const colors=[red,teal,0xcb882e,0x397d9e,0x8a444c,0xc5b771,0x527857,0x495680,0xd57642];
 function cabinet(x,z,a,width,n){
  const P=frame(x,base,z,a),left=-width/2,top=1.46+.866*n;
  const block=(u,v,w,b,h,d,c)=>g.box(...P(u,v,w),b,h,d,c,a);
  block(0,top*.5,-.32,width,top,.14,0x653839);
  block(0,.632,0,width,1.24,.831,teal);
  for(let t of [-1,1]){
   block(t*(width*.5-.072),top/2,.035,.142,top,.93,oak);
   block(t*(width*.5-.068),top/2,.507,.076,top-.16,.042,cedar);
   block(t*width*.228,.63,.428,width*.41,.952,.063,pine);
   block(t*width*.228,.64,.469,width*.351,.787,.05,teal);
   g.ball(...P(t*.14,.697,.518),.055,.055,.055,gold,6,3)
  }
  block(0,top+.027,.036,width+.15,.198,1.056,oak);
  block(0,top+.138,.056,width+.235,.064,1.11,brass);
  for(let j=0;j<=n;j++){
   const y=1.34+.866*j;
   block(0,y,0,width,.123,.927,cedar);
   block(0,y-.065,.469,width,.036,.044,brass);
   if(j===n)break;
   let u=left+.184;
   const limit=width/2-.184;
   for(let i=0;u+.156<limit;i++){
    const h=.475+r()*.229,w=min(limit-u,.122+r()*.135);
    const c=colors[(floor(r()*colors.length)+j*2+i)%colors.length],d=.344+.069*r(),lean=i%6===3?.087:0;
    if(u+w+lean>limit)break;
    const Q=(t,v,z=d)=>P(u+t*w+v*lean,y+.062+h*v,z);
    g.panel(Q(0,0),Q(.19,0),Q(.19,1),Q(0,1),tint(c,.81),tint(c,1.17));
    g.panel(Q(.19,0),Q(1,0),Q(1,1),Q(.19,1),tint(c,.75),c);
    g.panel(Q(0,1),Q(1,1),Q(1,1,-.157),Q(0,1,-.157),paper,tint(cedar,.68));
    g.panel(Q(0,0,-.18),Q(0,0),Q(0,1),Q(0,1,-.18),tint(c,.57),tint(c,.91));
    if(i%6===3||u+w+.166>=limit)
     g.panel(Q(1,0),Q(1,0,-.18),Q(1,1,-.18),Q(1,1),tint(c,.56),tint(c,.82));
    const at=(f,t,b,v)=>g.panel(Q(f,b,d+.003),Q(t,b,d+.003),Q(t,v,d+.003),Q(f,v,d+.003),gold,paper);
    if(i%3!==1)at(.03,.971,.81,.866);
    if(i%3===0)at(.204,.816,.42,.594);
    u+=w+.01+lean
   }
  }
  soft(ao,x,base+.009,z,width*.75,.93,.78);
  return P(-.31*width,top+.174,.431)
 }
 const lead=cabinet(3.424,-6.485,-.473,3.58,4);
 cabinet(6.334,-3.837,-1.017,2.92,3);
 vine(g,...lead,.94);vine(g,5.793,2.702,-4.312,.79);
 // A crook built into the bookshelf carries a green enamel reading light.
 const x=1.459,z=-6.509;
 rod(g,[2.36,2.816,z-.247],[1.549,2.816,z],.048,brass);
 path(g,5,t=>[1.553-.094*sin(t*PI*.5),2.719+.097*cos(t*PI*.5),z],.044,brass);
 rod(g,[x,2.72,z],[x,2.466,z],.026,oak);
 g.turned(x,2.07,z,[[.502,0,gold],[.527,.048,teal],[.377,.229,mint],[.157,.308,pine],[.133,.445,brass],[.01,.485,gold]],13);
 light.ball(x,2.056,z,.238,.146,.238,k>2?0xffeb84:linen,9,5);
 aureole(glow,x,1.998,z+.264,.906,.758,0xffce62,[.098,.069,.113,.39,.65][k]);
 soft(glow,1.379,.008,-5.07,1.4,.53,k>2?.35:.12,0xffb742)
}

// A single bowed shipwright's table. The woodgrain and the penumbra from
// the window are in table coordinates, unrelated to the seven-by-seven grid.
function table(o){
 const {desk:g,ao,k}=o,r=random(45901);
 const width=z=>5.974*pow(max(.000002,1-pow(abs(z/5.637),2.82)),1/2.82);
 const plank=(u,v)=>{
  const z=5.637*sin((v-.5)*PI),x=(u*2-1)*width(z);
  const stripe=x*.718-z*.367+1.23-.39*k;
  const window=smooth((.79+cos(2.141*stripe+.044*z*z))*.8);
  const bounced=clip(.576-.047*x-.054*z+.078*window-.078*cos(x*.37+z*.24));
  const grain=.021*cos(z*9.49+.46*sin(x*1.34)+.38*sin(z*1.36))+.009*sin(x*1.6-z*.47);
  const warm=mix(0xc58759,0xf6cf86,bounced);
  const shade=smooth(max(abs(2*u-1),abs(z)*.169)*2.55-1.49);
  return [x,0,z,tint(mix(warm,0x965f4e,.29*shade),1+grain)]
 };
 g.patch(21,32,plank);
 // Reuse the exact sampling of the upper edge on the bevel and apron.
 const profile=[[1,0,0xe6ab67],[1.007,-.041,0xffd289],[1.009,-.114,cedar],
  [1.007,-.167,oak],[.977,-.193,umber],[.97,-.388,oak],[.971,-.421,brass],[.962,-.452,umber]];
 for(let j=0;j<2;j++){
  g.patch(32,profile.length-1,(u,v,i,l)=>{
   const [x,,z]=plank(j,u),[b,h,c]=profile[l];return [x*b,h,z*b,tint(c,.956-.086*j-.07*sin(u*4))]
  })
 }
 for(const v of [0,1]){
  for(let i=1;i<profile.length;i++){
   const p=(q,l)=>{const [x,,z]=plank(q,v),[b,h]=profile[l];return [x*b,h,z*b]};
   g.panel(p(0,i-1),p(1,i-1),p(1,i),p(0,i),profile[i-1][2],profile[i][2])
  }
 }
 for(const x of [-3.57,3.57])for(const z of [-3.19,3.19]){
  g.turned(x,0,z,[[.296,base,umber],[.26,-1.419,brass],[.197,-1.32,oak],[.145,-.91,cedar],
   [.246,-.842,oak],[.289,-.804,brass],[.291,-.687,oak],[.421,-.49,umber],[.534,-.168,oak]],10);
  soft(ao,x+.057,base+.015,z+.096,.866,.61,.7)
 }
 soft(ao,0,base+.023,0,6.93,6.622,.78);
 // Tapered, broken lines following the figure of the timber.
 for(let n=0;n<78;n++){
  const z=(r()*2-1)*5.23,w=width(abs(z)+.068)*.975,x0=-w+r()*w*1.5,x1=min(w,x0+.49+r()*4.05),t=r()*3;
  const c=n%3===0?0xffe9a9:0x8a4d36,h=.006+.019*r();
  ao.patch(6,1,(u,v)=>{
   const x=x0+(x1-x0)*u,grain=.023*sin(x*1.26+t)+.011*cos(x*2.57);
   return [x,.003,z+grain+v*h,tint(c,1,max(0,sin(u*PI))*.195)]
  })
 }
 // The arched panes throw a broken pool of light only along the margins.
 for(let a=-2;a<=2;a++){
  const x=a*1.99-.34+.123*k;
  soft(ao,x,.004,-4.04+.164*a*a,.926,1.36,k<3?.29:.185,0xffed99)
 }
}

function volume(g,x,y,z,a,w,d,h,c){
 const P=frame(x,y,z,a);
 g.box(...P(0,h*.5,0),w-.055,h-.035,d-.048,0xffdc9f,a);
 for(const v of [.013,h-.013])g.box(...P(0,v,0),w,.026,d,c,a);
 g.box(...P(-w*.5+.019,h*.5,0),.065,h,d,tint(c,.83),a);
 for(const t of [-.31,.31])g.box(...P(-w*.5+.051,h+.004,t*d),.135,.008,.028,gold,a);
 const tag=(b,f,t,j,col)=>g.panel(P(b,h+.006,t),P(f,h+.006,t),P(f,h+.006,j),P(b,h+.006,j),col);
 tag(-.158*w,.245*w,-.23*d,.069*d,brass);
 tag(-.146*w,.233*w,-.212*d,.046*d,paper);
 g.panel(P(.079,.057,d*.44),P(.151,.056,d*.44),P(.181,.042,d*.673),P(.093,.044,d*.643),red,rust)
}

// Each old station is drawn from cut and layered colours on the actual
// pages and hanging prints. P maps a local image into the paper in space.
function picture(g,P,k){
 const p=(u,v,h=.003)=>P(u,v,h);
 const box=(x,y,b,t,c,d=c,h=.004)=>g.panel(p(x,y,h),p(b,y,h),p(b,t,h),p(x,t,h),c,d);
 const tri=(x,y,u,v,b,t,c,d=c,h=.011)=>triangle(g,p(x,y,h),p(u,v,h),p(b,t,h),c,c,d);
 const spot=(x,y,w,c,h=.009)=>{
  const j=g.v(...p(x,y,h),c);
  for(let i=0;i<9;i++){
   const a=i*T/9;g.v(...p(x+w*cos(a),y+w*sin(a),h),c);
   g.indices.push(j,j+1+i,j+1+(i+1)%9)
  }
 };
 const sky=[0x51b8d3,0x69bfc6,0x6fa1d5,0xeb9963,0x389ba9][k];
 box(0,0,1,1,0xffedbf,sky);
 spot(.762,.778,.116,0xffdc77);
 tri(0,.156,.695,.13,.274,.574,0x6aa29c,0x70afc4);
 tri(.23,.106,1,.072,.71,.481,0x4d9290,0x6092a0);
 box(0,0,1,.349,[grass,sea,0x84c9dc,teal,0xe7b245][k],k===0?0x78b448:0x53bdba,.014);
 if(k===0){
  // The meadow windmill.
  g.panel(p(.322,.209,.017),p(.566,.209,.017),p(.487,.546,.017),p(.387,.546,.017),0xffd383,linen);
  tri(.294,.526,.592,.526,.442,.715,rust,red,.02);
  for(let i=0;i<4;i++){
   const a=i*PI/2+.57,u=cos(a),v=sin(a);
   tri(.438,.542,.438+.282*u,.542+.282*v,.438+.284*u-.071*v,.542+.284*v+.071*u,navy,ink,.025)
  }
  spot(.438,.542,.038,brass,.031);
  for(const x of [.14,.27,.72,.84])spot(x,.09+.102*x,.024,linen,.023)
 }else if(k===1){
  // The archipelago.
  tri(.156,.326,.81,.326,.621,.139,red,rust,.02);
  tri(.153,.377,.475,.377,.475,.818,paper,linen,.02);
  tri(.512,.377,.817,.377,.512,.734,0xffaf47,red,.02);
  box(.034,.118,.323,.144,linen,linen,.019);
  box(.606,.072,.913,.093,linen,linen,.019)
 }else if(k===2){
  // A mountain station.
  tri(.043,.26,.922,.26,.482,.86,0x507caa,0xacdbe4,.016);
  tri(.326,.638,.653,.627,.482,.86,0xc7e9f4,linen,.021);
  tri(.411,.632,.539,.627,.441,.539,0xc7e9f4,linen,.021);
  box(.396,.128,.766,.328,oak,cedar,.026);
  tri(.316,.3,.821,.3,.564,.488,rust,red,.029);
  box(.47,.18,.546,.264,gold,gold,.034);
  box(.65,.141,.706,.238,ink,ink,.034)
 }else if(k===3){
  // Venice-coloured canal houses.
  for(let i=0;i<3;i++){
   const x=i*.285+.076,y=[.534,.767,.59][i];
   box(x,.252,x+.267,y,[0xffbc73,chalk,0xda7047][i],paper,.019);
   tri(x-.024,y,x+.283,y,x+.126,y+.129,rust,red,.023);
   for(let b=0;b<2;b++)box(x+.045+b*.112,y-.163,x+.105+b*.112,y-.068,ink,teal,.026)
  }
  box(.246,.115,.606,.141,0xffdd99,gold,.022)
 }else{
  // The orange grove.
  box(.464,.103,.53,.537,umber,oak,.018);
  for(const [x,y,w,c] of [[.336,.48,.207,moss],[.64,.448,.196,0x448c54],[.477,.649,.219,0x78a643],[.51,.395,.196,0x61984b]])
   spot(x,y,w,c,.021+y*.008);
  for(const [x,y] of [[.293,.508],[.568,.659],[.67,.359],[.427,.387],[.446,.718]])spot(x,y,.062,0xff9e23,.034)
 }
}
function prints(o){
 const {s,roomMesh:g}=o;
 const x0=2.858,z0=-5.558;
 const string=u=>[(2*u-1)*x0,4.319-.727*sin(PI*u),z0+.127*sin(PI*u)];
 // Little brass eyes on the stair landing and top of the shelving carry
 // the string in front of both. Even the fifth painting has a clear face.
 rod(g,[-3.356,4.497,-5.318],string(0),.032,brass);
 rod(g,[x0,3.536,-6.307],[x0,4.319,-6.307],.038,brass);
 rod(g,[x0,4.319,-6.307],string(1),.039,brass);
 for(const t of [0,1])g.ball(...string(t),.059,.065,.059,gold,6,3);
 path(g,24,string,.012,oak,4);
 for(let i=0;i<s;i++){
  const u=.5+[0,-.168,.169,-.336,.336][i],a=(i%2?1:-1)*(.024+.064*cos(i*5));
  const [x,y,z]=string(u),w=.788,h=.875;
  const P=(u,v,d)=>[x+w*(u-.5)*cos(a)-h*(v-.958)*sin(a),y+h*(v-.958)*cos(a)+w*(u-.5)*sin(a),z+d+.083*(1-v)];
  g.panel(P(0,0,0),P(1,0,0),P(1,1,0),P(0,1,0),paper,linen);
  picture(g,(u,v,d)=>P(.064+.872*u,.132+.805*v,d),i);
  g.box(x,y+.026,z+.037,.066,.178,.063,cedar,a);
  g.box(x,y+.009,z+.072,.068,.029,.02,gold)
 }
}

// A small oak book-rest rises from the actual rear of the curved table.
// On the play lens the raised lip ends just above the three objectives.
const sill=.426,margin=-5.371;
function diary(o){
 const {ao,desk:g,motion,k}=o,x=-.139,z=0,w=1.024,d=1.202;
 for(const side of [-1,1]){
  const X=side*1.761;
  soft(ao,X,.009,-5.239,.49,.251,.48);
  g.box(X,.172,-5.294,.431,.344,.302,oak);
  g.box(X,.290,-5.31,.534,.072,.392,cedar);
 }
 g.box(-.028,sill-.051,margin,5.232,.102,.684,oak);
 g.box(-.028,sill-.011,margin,5.25,.022,.691,0xcd8d55);
 g.box(-.028,sill-.045,margin+.343,5.235,.02,.016,0xefbd76);
 for(const X of [x-.72,x+.72]){
  rod(g,[X,sill-.01,margin+.007],[X,1.228,margin-.347],.049,oak);
  rod(g,[X,sill-.016,margin-.275],[X,1.228,margin-.347],.041,cedar)
 }
 soft(ao,x+.02,sill+.004,margin,1.28,.312,.54);
 const start=g.positions.length,tilt=72.6*PI/180,C=cos(tilt),S=sin(tilt);
 // Hinged pages and the bound volume share the same inclined spine.
 const lean=(y,t)=>[sill+.008+y*C-(t-d*.5-.055)*S,margin-.068+y*S+(t-d*.5-.055)*C];
 g.box(x,.048,z,w*2+.104,.081,d+.103,rust);
 g.box(x,.085,z,.149,.141,d+.119,oak);
 rod(g,[x,.157,z-d*.5],[x,.174,z+d*.5],.044,cedar,9);
 const leaf=(u,v)=>.025+.038*sin(PI*u)+.081*u+.017*(1-v);
 for(let s of [-1,1]){
  const P=(u,v,h)=>[x+s*u*w,h,z+(.5-v)*d];
  for(let j=0;j<3;j++){
   const a=.96+.017*j,t=.064+.027*j;
   g.patch(9,1,(u,v)=>[...P(a*u,v,t+leaf(u,v)),j===2?paper:0xf3d596]);
   g.patch(9,1,(u,v)=>[...P(a*u,0,t+leaf(u,0)-.028*v),v?0xb77443:0xffe9b3]);
   g.patch(1,1,(u,v)=>[...P(a,u,t+leaf(1,u)-.028*v),v?0xc27d44:paper])
  }
 }
 // Emblems of the islands on the left. The dotted itinerary leads into the
 // right-hand painting, which moves about the real spine of the open book.
 const map=(u,v,h=0)=>[x-w+.096+u*(w-.175),.132+leaf(1-u,v)+h,z+(.5-v)*(d-.209)];
 g.patch(8,3,(u,v)=>[...map(u,v),mix(0x95c8c5,0xcde3cf,u*v)]);
 for(const [u,v,b,h] of [[.13,.22,.12,.067],[.42,.35,.16,.108],[.23,.74,.19,.141],[.73,.66,.178,.164],[.85,.17,.11,.063]]){
  const mid=g.v(...map(u,v,.011),grass);
  for(let i=0;i<7;i++){
   const a=i*T/7,w=1+.22*cos(4*a);
   g.v(...map(u+b*w*cos(a),v+h*w*sin(a),.011),i%2?0x79a857:0xe5c671);
   g.indices.push(mid,mid+1+i,mid+1+(i+1)%7)
  }
 }
 const route=t=>map(.22+.571*t+.193*sin(2.3*PI*t),.13+.75*t,.025);
 for(let i=0;i<10;i++)line(g,route(i/10),route((i+.46)/10),.011,rust);
 g.ball(...route((k+.75)/5),.047,.025,.047,red,6,3);
 g.panel([x-.066,.138,.463],[x+.013,.139,.463],[x+.035,.115,.646],[x-.055,.115,.644],red,rust);
 for(let i=start;i<g.positions.length;i+=3){
  const a=lean(g.positions[i+1],g.positions[i+2]);g.positions[i+1]=a[0];g.positions[i+2]=a[1]
 }
 g.box(x,sill+.043,margin+.161,2.265,.098,.069,cedar);
 const hinge=lean(.164,0),u=sin(tilt/2),v=cos(tilt/2);
 let rot;
 const page=motion('海风掀起图册的一页',false,(n,t,state)=>{
  const gust=.5+.5*sin(1.447*t+.63*k),wake=clip(state?.pulse||0);
  const lift=(1.3+5.9*gust*gust+7.8*wake)*PI/180,b=lift*.5;
  n.setPosition(x,hinge[0],hinge[1]);
  if(n.setRotation&&n.rotation?.clone){
   rot ||= n.rotation.clone();
   rot.x=u*cos(b);rot.y=-u*sin(b);rot.z=v*sin(b);rot.w=v*cos(b);n.setRotation(rot)
  }else n.setRotationFromEuler(tilt*180/PI,0,lift*180/PI)
 });
 const Q=(u,v,a=0)=>[w*u,.029+.102*u+.017*(1-v)+a,d*(.5-v)];
 page.patch(8,4,(u,v)=>[...Q(u,v,.077*smooth((u-.866)/.134)*v*v),mix(paper,linen,u)]);
 picture(page,(u,v,a)=>Q(.091+.758*u,.217+.691*v,a),k);
 for(let j=0;j<2;j++){
  const v=.092+.055*j,len=j?.764:.47;
  page.panel(Q(.133,v,.005),Q(len,v,.005),Q(len,v+.014,.005),Q(.133,v+.014,.005),0xb97952)
 }
}

function compass(g,ao,x,z){
 soft(ao,x+.035,.016,z+.074,.691,.494,.66);
 g.turned(x,0,z,[[.427,.017,umber],[.452,.054,brass],[.45,.117,gold],[.405,.139,oak],[.389,.103,brass]],19);
 oval(g,x,.115,z,.41,.41,0xffe6a4);
 g.ring(x,.119,z,.328,.012,cedar,18);
 for(let i=0;i<8;i++){
  const a=i*PI*.25+.24,r=i%2?.197:.345;
  const at=(u,v)=>[x+u*cos(a)+v*sin(a),.128,z+u*sin(a)-v*cos(a)];
  triangle(g,at(r,0),at(0,-.062),at(0,.062),i===6?red:i%2?cedar:pine)
 }
 g.ball(x,.135,z,.054,.028,.054,brass,7,3)
}
function feather(g,x,z){
 const a=[x,sill+.301,z],b=[x+.546,sill+1.372,z-.209];
 rod(g,a,b,.016,gold,5);
 const vane=(u,h)=>[x+.545*u+h*.87,sill+.312+u*1.062-h*.46,z-.21*u+h*.186];
 for(let i=0;i<8;i++){
  const u=.26+.092*i;
  for(let j of [-1,1]){
   const w=.147*j*pow(max(0,sin((i+.33)*PI/8)),.676);
   g.panel(vane(u,0),vane(u+.095,0),vane(u+.109,w*.759),vane(u+.037,w),j===1?0xc67a33:brass,i===7?linen:0xffdc79)
  }
 }
}
function deskItems(o){
 const {s,k,desk:g,ao}=o;
 const x=1.292,z=margin;
 soft(ao,x+.044,sill+.005,z+.023,.391,.304,.57);
 g.turned(x,sill,z,[[.201,.004,navy],[.242,.062,ink],[.231,.274,0x289596],[.115,.324,pine],
  [.108,.398,teal],[.132,.405,brass],[.132,.439,gold],[.083,.439,oak],[.078,.414,navy],[.01,.399,navy]],10);
 g.ball(x-.106,sill+.236,z+.197,.041,.074,.019,mint,6,3);
 feather(g,x,z);
 const bx=-1.942,bz=margin;
 soft(ao,bx+.036,sill+.007,bz+.013,.676,.328,.67);
 volume(g,bx,sill,bz,-.068,1.081,.522,.18,pine);
 volume(g,bx+.046,sill+.18,bz,.097,.956,.478,.148,0xbf6337);
 if(s>2)volume(g,bx-.036,sill+.328,bz-.018,-.134,.805,.419,.128,0x437877);
 // The front edge and both ends of the table remain low during an orbit.
 soft(ao,-2.296,.009,4.361,1.028,.726,.67);
 volume(g,-2.396,.009,4.282,.097,1.484,.953,.192,0x874338);
 if(s>1)volume(g,-2.225,.201,4.292,-.18,1.235,.848,.156,teal);
 compass(g,ao,2.794,4.338);
 // A folded sea chart, rolled around one edge, held down by the divider.
 const P=frame(1.598,.018,4.494,-.102);
 soft(ao,1.637,.008,4.519,1.116,.667,.58);
 g.patch(6,1,(u,v,i)=>[...P(1.384*(u-.5),i%2?.056:.003,.962*(v-.5)),i%2?paper:0xecc287]);
 rod(g,P(-.696,.083,-.533),P(-.696,.083,.533),.091,paper,9);
 rod(g,P(-.696,.083,.532),P(-.696,.083,.541),.069,cedar,9);
 for(let t of [-1,1]){
  const x0=t*.211;
  rod(g,P(.027,.107,-.338),P(x0,.082,.271),.021,brass,5);
  line(g,P(x0,.082,.271),P(x0*1.177,.062,.373),.017,ink)
 }
 g.ball(...P(.027,.109,-.338),.062,.055,.062,oak,7,4);
 if(k===4){
  const X=2.209,Z=margin;
  soft(ao,X+.026,sill+.009,Z+.012,.363,.319,.67);
  g.turned(X,sill,Z,[[.279,.013,oak],[.254,.079,brass],[.115,.125,teal],[.13,.269,brass],[.29,.3,teal],[.306,.347,gold]],12);
  o.light.turned(X,sill+.347,Z,[[.215,0,gold],[.229,.197,0xfff7c0],[.17,.412,0xffd366]],10);
  for(let a=0;a<4;a++){
   const px=X+.24*cos(a*PI/2),pz=Z+.24*sin(a*PI/2);rod(g,[px,sill+.34,pz],[px,sill+.761,pz],.018,pine,5)
  }
  g.turned(X,sill+.752,Z,[[.309,0,brass],[.316,.04,teal],[.194,.172,mint],[.095,.184,brass],[.007,.234,teal]],11);
  aureole(o.glow,X,sill+.534,Z+.281,.65,.691,gold,.584);
  soft(o.glow,X,sill+.015,Z,.376,.328,.482,0xffb443)
 }
}
W.locations ||= {};
W.locations.library=function(stage){
 const o=environment(stage);
 crossing(o);room(o);spiral(o);shelves(o);prints(o);
 table(o);diary(o);deskItems(o);
 return o.done()
};
})(window.WindSpace);
