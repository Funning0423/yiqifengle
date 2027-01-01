/* The pendulum garden sits on a tilted bed of clover, above the lake.
 * Footpaths walk around the playing lawn and meet at the cable station.
 * The dial has no white panel. Its soil runs all the way to the sill. */
(function(W){
'use strict';
const {sin,cos,tan,max,min,sqrt,abs,hypot,PI,exp}=Math,T=2*PI;
const {mix,tint,random,Shape,clip}=W,{value,ease,mount}=W.breakfast;
const dx=-.941,dz=-6.806,dy=1.045,tilt=.477,cs=cos(tilt),sn=sin(tilt);
const face=(r,t,n=0)=>[dx+r*sin(t),dy+r*cos(t)*sn+n*cs,dz-r*cos(t)*cs+n*sn];
const normal=[0,cs,sn],basisZ=[0,-sn,cs],pin=face(0,0,.163);
const radius=(x,z)=>hypot(x-dx,(z-dz)/cs);
const lake=-1.51;
function height(x,z){
 const run=max(0,-z-4.093),reach=max(abs(x)-3.325,z-3.514,-4.901-z);
 const rough=ease(0,1.49,reach);
 const hill=.778*ease(-.27,3.037,run)+.326*ease(.696,4.41,run);
 const fold=.314*sin(.718*x+.311*z)+.282*cos(.457*x-.671*z)+.188*sin(.218*x+.194*z);
 const far=ease(4.4,9.47,hypot(x,z+1.373)*.795+max(0,-z-10.18)*.45);
 const low=ease(6.48,12.71,hypot(x*.983,z*.779)+.407*fold);
 const roll=hill*(1.274+.434*fold)-.063*reach+.592*fold+.068*sin(1.511*x+.776*z);
 const mound=dy-(z-dz)*tan(tilt);
 const cove=ease(6.141,9.881,z)*(.126*sin(1.517*x+.217*z)+.058*sin(3.473*x-.625*z)+.044*cos(5.74*x+.731*z));
 const field=roll*rough-(1.943+.673*far)*low+cove;
 const rim=radius(x,z),bed=mound+.008*cos(17.917*rim)*ease(1.48,2.42,rim);
 return bed+(field-bed)*ease(1.851,3.651,rim)
}
function shade(x,z,y){
 const r=radius(x,z);
 const thread=value(x*.514+z*.193,z*.632-.174*x),ground=value(1.167*x+4.633,1.747*z);
 const glint=value(x*1.279+z*.926,z*3.966-x*1.383),fleck=W.noise(x*1.17,z*1.243);
 const sun=.474*thread+.283*ground+.182*glint+.061*fleck;
 // A thin cloud shadow opens towards the lake. The glade retains the
 // same green when the camera travels across the working patch.
 const air=(.669+.249*sin(.403*x-.779*z+thread*.752)+.082*cos(z*1.63+x*.92));
 let c=mix(0x659b5b,0xc8d970,clip(sun*.678+air*.637-.155));
 const dry=ease(3.32,5.116,max(abs(x),abs(z)));
 c=mix(c,mix(0x397757,0xbace57,clip(sun*1.27+air*.347-.228)),dry);
 if(r<2.7){
  const clipped=mix(0x579254,0x93bb50,.17+.727*sun);
  const edge=exp(-((r-1.356)**2)*75)+.72*exp(-((r-1.731)**2)*143);
  c=mix(tint(clipped,1-.288*edge),c,ease(1.648,2.441,r+.242*ground))
 }
 const footprint=abs(x-.051-.264*sin(z*1.59));
 const way=abs(footprint-4.837-.431*cos(z*.492-.47*x))+.077*ground;
 const path=ease(-11.272,-8.26,z)*(1-ease(-5.351,-2.516,z)+ease(-5.351,-2.516,z)*ease(3.78,5.703,abs(x)));
 c=mix(c,mix(0xe4c583,0xffedaf,sun),.963*path*(1-ease(.21,.359,way)));
 const shore=1-ease(lake+.055,lake+.393+.383*sun,y);
 return tint(mix(c,mix(0x998a56,0xe7d695,sun),shore),.979+.046*fleck)
}
function at(x,z){
 const y=height(x,z);
 return [x,y,z,shade(x,z,y)]
}
// The bank is the last fold of the playable hill, not a freestanding
// outline. A few washes of stones and rushes pick out pockets of the
// waterline. Find the point at which this specific slope reaches the lake.
function ford(x){
 let a=5.24,b=14.559;
 for(let i=0;i<13;i++){
  const z=.5*(a+b);
  if(height(x,z)>lake)a=z;else b=z
 }
 return .5*(a+b)
}
function* margin(o){
 const g=o.part('湖岸 · 被水浸深的卵石与苔草'),r=random(45473);
 for(let i=0;i<18;i++){
  if(i%4===0)yield;
  const x=-7.493+15.099*r(),z=ford(x);
  const large=.33+.87*r(),tone=r();
  for(let j=0;j<4;j++){
   const a=x+.968*(r()-.5),b=z+.417*(r()-.657);
   const y=height(a,b);
   if(y<lake-.092||y>lake+.417)continue;
   const w=(.031+.174*r())*large,h=w*(.427+.316*r()),d=w*(.574+.421*r());
   const rot=T*r(),lean=.054+.087*r();
   const c=mix(0x907954,0xc2ad75,.6*tone+.4*r());
   g.patch(10,6,(u,v)=>{
    const t=T*u,p=PI*(v-.5),k=cos(p)*(1+.075*sin(3*t+rot));
    const l=k*cos(t)*w,f=k*sin(t)*d,Y=y+h*sin(p)+lean*l;
    const shade=mix(0x526451,c,.37+.612*ease(.26,.86,v));
    const col=mix(shade,0xffedbb,.36*ease(.531,.831,v-.141*cos(t+rot)));
    return [a+l*cos(rot)-f*sin(rot),Y,b+f*cos(rot)+l*sin(rot),
     tint(col,.731+.27*ease(lake+.006,lake+.093,Y))]
   })
  }
  const u=x+.148*r(),w=z-.22-.56*r();
  const scale=.071+.173*r();
  for(let k=0;k<13;k++){
   const a=u+.423*(r()-.5),b=w+.227*(r()-.5),y=height(a,b)-.008;
   const h=scale*(.53+.73*r()),width=.018+.031*r(),turn=T*r();
   const arc=.097+.322*r(),c=mix(0x97b547,0xe4df76,.137+.707*r());
   g.patch(2,4,(s,t)=>{
    const fold=(s-.5)*width*(1-.917*t*t),l=h*t*t*arc;
    return [a+fold*cos(turn)+l*sin(turn)+h*t*t*.251,
     y+h*t,b+fold*sin(turn)-l*cos(turn),mix(0x59834a,c,ease(.0,.954,t))]
   })
  }
 }
}
function* ground(o){
 const turf=yield* W.hourField.patch(o,false,at);
 const outer=o.part('花钟 · 草坡滑到水边');
 const h=4.25,steps=100;
 for(let j=0;j<4;j++){
  const m=j<2?1:-1,n=j%2;
  yield* outer.sheets(steps,55,(u,v,i)=>{
   const k=v*(3.144+v*9.122),along=(2*u-1)*(h+k),across=k+h;
   return n?at(across*m,-m*along):at(m*along,m*across)
  })
 }
 yield* margin(o);
 const rs=random(9376781),bloom=o.part('花钟 · 田埂上的碎白与蒲公英');
 // Thin blades receive the shade of the leaves above them. Do not cast
 // a full shadow-map texel from a tapered tip.
 bloom.noSolar=true;
 for(let m=0;m<324;m++){
  const near=m>=163,z=near?5.067+5.497*rs():rs()*14.398-9.371;
  const x=near?(rs()-.5)*(13.861-.839*(z-5.067)):(rs()-.5)*12.853;
  const r=radius(x,z),far=max(abs(x),abs(z));
  if(near&&abs(abs(x-.051-.264*sin(z*1.59))-4.837-.431*cos(z*.492-.47*x))<.325)continue;
  if(r<1.84||height(x,z)<lake+.061||far<3.846)continue;
  if(m%14===0)yield;
  const g=far<4.178?turf:bloom;
  const h=(near?.069:.046)+.054*rs(),count=near?4+3*rs():3+7*rs();
  for(let j=0;j<count;j++){
   const u=x+rs()*.755-.377,w=z+rs()*.689-.344,y=height(u,w)-.009;
   if(max(abs(u),abs(w))<3.613||radius(u,w)<1.838)continue;
   const dir=.528+.513*sin(x-z*.116)+.374*rs();
   const a=h*(.731+.717*rs()),d=.022+.019*rs(),k=rs();
   const c=mix(0x649652,0xb9cf5b,k);
   g.patch(2,3,(v,t)=>{
    const s=dir*a*t*t*.78,l=(v-.5)*d*(1-.871*t*t);
    return [u+l+s,y+a*t,w+s*.34-l*.49,tint(c,.753+.516*t-.284*l)]
   });
   if(k>(near?.918:.866)){
    const p=dir*a*.53;
    g.ball(u+p,y+a*.973,w+.41*p,.041,.024,.042,k<.949?0xfffbd8:0xffc335,5,3)
   }
  }
 }
}
function turn(n,a){
 // X tilt remains fixed. The negative local Z axis goes round clockwise
 // in the plane shared by the flowers, centre pin, note and hand.
 const k=sin(tilt*.5),l=cos(tilt*.5),q=sin(.5*a),r=cos(.5*a);
 if(n.setRotation)n.setRotation(k*r,-l*q,-k*q,l*r);
 else n.setRotationFromEuler(tilt*180/PI,-a*180/PI,0)
}
const seed=0xffae2f,white=0xfff8d8,red=0xe44431,leaves=0x3e874c;
function petal(g,x,y,z,size,count,c,d,angle=0){
 for(let j=0;j<count;j++){
  const a=angle+j*T/count;
  g.patch(4,4,(u,v)=>{
   const t=.023+.977*v,along=t*size;
   const k=u-.5,across=k*size*.719*(.083+.922*sin(PI*v)**.43);
   const h=size*(.127*v+.257*v*v+.099*k*k-.099*sin(PI*v));
   return [x+sin(a)*along+cos(a)*across,y+h,z-cos(a)*along+sin(a)*across,
    tint(mix(d,c,ease(.013,.774,v)),.973+.063*k-.083*sin(a))]
  })
 }
 g.ball(x,y+.124*size,z,.319*size,.236*size,.319*size,seed,8,4)
}
function* dial(o){
 const {s,part}=o;
 const leaf=o.part('花钟 · 叶丛');const base=part('花钟 · 黄铜木轴');
 const rs=random(385961);
 for(let j=0;j<135;j++){
  if(j%37===0)yield;
  const a=(j+rs()*.81)*T/135,r=1.108+.171*rs(),p=face(r,a);
  const c=mix(0x235b45,0x92bd3a,.148+.734*rs()),l=.084+.118*rs(),b=a+(rs()-.5)*2.27;
  leaf.patch(2,4,(u,v)=>{
   const x=(u-.5)*sin(PI*v)*.187,z=-l*v;
   const y=.006+.087*v+.038*sin(PI*u)*sin(PI*v),dz=sin(b)*x+cos(b)*z;
   return [p[0]+cos(b)*x-sin(b)*z,p[1]+cs*y-sn*dz,p[2]+sn*y+cs*dz,tint(c,.573+.58*v+.15*u)]
  })
 }
 for(let i=0;i<12;i++){
  const a=T*i/12,wide=i%3===0;
  // Mark the quarter hours with four buttery flowers. Keep small
  // intervening blossoms ivory. Only the one under the hand opens.
  for(let j=1;j<=4;j++){
   const b=a+j*T/60,r=1.235-.047*sin(3.7*j+1.128*i);
   if(j===2||j===3){
    const p=face(r,b,.105);
    leaf.ball(...p,.073,.059,.072,(i+j)%5?white:seed,7,4)
   }else {
    const p=face(r-.123,b,.083);
    leaf.ball(...p,.076,.073,.059,mix(leaves,0xa5d25a,rs()),6,4)
   }
  }
  const p=face(1.186,a,.127);
  const g=part('花钟 · 第 '+(i+1)+' 簇',false,(n,t)=>{
   const b=s.buds[i];
   n.setPosition(p[0],p[1]+cs*.102*b,p[2]+sn*.102*b);
   n.setScale(.756+.458*b,.771+.804*b,.756+.458*b);
   n.setRotationFromEuler(tilt*180/PI,0,0)
  });
  const k=wide?.211:.165;
  petal(g,0,.006,0,k,wide?8:7,wide?0xffe775:white,wide?0xec8d2e:0xf6c472,a);
  if(i%4===3)yield
 }
 const tray=new Shape;tray.turned(0,0,0,[[.253,.001,0x323d38],[.26,.064,0x9f4c27],[.235,.081,0xe9882e],[.17,.093,0xffcd63],[.15,.111,0x91523a],[.109,.3,0xba6830]],24);
 tray.ball(0,.321,0,.162,.087,.162,0xffcc49,18,8);
 lay(base,tray,0);
 // A hand cut out of red-painted ash. Two short prongs catch the tuft.
 const g=part('花钟 · 燕尾红针',false,n=>{
  const a=s.clockAngle;n.setPosition(...pin);turn(n,a)
 });
 function limb(g,p,q,a,b,hi,lo){
  const d=hypot(q[0]-p[0],q[1]-p[1]);
  const ux=(q[1]-p[1])/d,uz=-(q[0]-p[0])/d;
  const bands=[[-1,.005,lo],[-1,.064,lo],[-.83,.079,hi],[.71,.079,hi],[1,.061,tint(hi,.811)],[1,.005,lo],[-1,.005,lo]];
  g.patch(bands.length-1,2,(u,v,i)=>{
   const [w,h,c]=bands[i],k=(a+(b-a)*v)*w;
   return [p[0]+v*(q[0]-p[0])+k*ux,h,p[1]+v*(q[1]-p[1])+k*uz,c]
  });
  for(const [x,z,v] of [[...p,a],[...q,b]])g.panel([x-ux*v,.005,z-uz*v],[x+ux*v,.005,z+uz*v],
    [x+ux*v,.062,z+uz*v],[x-ux*v,.062,z-uz*v],lo)
 }
 limb(g,[0,.373],[0,-.876],.081,.052,red,0x8b271d);
 limb(g,[0,-.85],[-.119,-1.121],.061,.029,red,0x842719);
 limb(g,[0,-.85],[.119,-1.121],.061,.029,red,0x842719);
 g.ball(0,.04,.379,.132,.068,.132,red,13,6);
 const short=new Shape;limb(short,[0,0],[0,-.769],.096,.049,0xffcf52,0x975634);
 const little=part('花钟 · 短针',false,n=>{
  n.setPosition(...face(0,0,.094));turn(n,T*.694+s.hourStep*T/144)
 });
 mount(little,short,0,0,0,1);
 // Lay the shadow on the same tilted surface. Translate it down the
 // incident light vector. The pin always remains beneath the cap.
 const shade=part('花钟 · 草上针影',true,n=>{
  const [a,b]=s.sunField?.sun||[.51,.49];
  const l=.196/(cs-b*sn);
  n.setPosition(dx+l*a,dy+.196*cs-l+.006,dz+.196*sn+l*b);
  turn(n,s.clockAngle)
 });
 shade.patch(6,8,(u,v)=>{
  const x=u*2-1,z=.523-v*1.713;
  return [x*(.131-.044*v),.002,z,tint(0x233a28,1,.329*(1-x*x)*ease(0,.1,v)*(1-ease(.9,1,v)))]
 })
}
function lay(g,local,h){
 const offset=g.positions.length;
 mount(g,local,0,0,0,1);
 for(let i=offset;i<g.positions.length;i+=3){
  const x=g.positions[i],y=g.positions[i+1]+h,z=g.positions[i+2];
  g.positions[i]=dx+x;g.positions[i+1]=dy+cs*y-sn*z;g.positions[i+2]=dz+cs*z+sn*y
 }
}
W.flowerHill=Object.freeze({ground,height,shade,at,radius,face,normal,basisZ,pin,tilt,dx,dy,dz,cs,sn,turn,dial,lay,petal,lake});
})(window.WindSpace);
