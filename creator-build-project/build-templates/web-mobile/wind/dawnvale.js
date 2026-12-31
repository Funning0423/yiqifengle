/* Sun on the weaver's terrace. The opening, game and ascent all use this one
 * continuous site. +Y up, cells at unit spacing on the top of the cloth. */
(function(W){
'use strict';
const {Shape,clip,smooth,random,rgb,mix,tint}=W;
const {PI,sin,cos,abs,pow,sqrt,min,max,hypot,floor,exp}=Math,T=PI*2;
const {line,arc,tri,drop,halo,space}=W.riverside;
const ivory=0xffefd1,honey=0xffb738,rust=0xac4a34,dark=0x50333d,cedar=0x99513b,
 lime=0xdada77,conifer=0x257467,teal=0x26888b,lespedeza=0x7d9f4a,blue=0x207dae,red=0xea5935;
const shortLens=lip=>360/PI*Math.atan(Math.tan(21.5*PI/180)*422/(422-clip(lip,0,132)));
const daySky=[0x087fd7,0x008acb,0x095fbe,0x166fc7,0x5157a5];
const morning=[0xafe6ed,0xffe9ca,0x7bd1f8,0xffd097,0xffa672];
const lit=(a,v)=>clip(.67-.31*cos(a)+.046*sin(a*2)+.043*v);
// Sculpted cumulus. Offset, flattened lobes share the same horizon-coloured
// shadow. The bottom rolls very gently instead of a row of separated balls.
function cumulus(g,x,y,z,size,sky,shade,sun,seed=1){
 const r=random(seed);
 const mould=(dx,dy,dz,w,h,d)=>{
  g.ball(x+dx*size,y+dy*size,z+dz*size,w*size,h*size,d*size,(u,v,q)=>{
   const v0=dy+h*v;
   const k=clip(.41+.34*v+.12*v0-.18*u+.048*sin(u*7+v*6)+.033*q);
   const c=mix(shade,sun,smooth(k*1.24));
   return mix(c,sky,.099+.16*(1-k))
  },12,6)
 };
 mould(0,0,.01,1.76,.365,.628);mould(-.371,.435,-.198,.697,.736,.667);
 mould(.364,.257,.184,.598,.502,.529);
 for(let j=0;j<6;j++){
  const t=(j+.51)/6,h=.19+r()*.361;
  mould((t-.5)*3.1,.108+(1-abs(2*t-1))*.257*r(),.14+.375*r(),.64*h+.212,h,h*.728);
 }
}
function clouds(o){
 const g=o.air,sky=daySky[o.k],fog=morning[o.k],r=random(302);
 for(const [i,[x,y,z,w]] of [[-15.6,6.8,-45,6.06],[9.9,7.38,-52,6.31],[-1.12,4.6,-48,1.037],
  [24,4.93,-20,5.06],[-21.8,5.8,-19.82,5.496],[8.8,9.11,-34.4,1.69]].entries()){
  const group=o.move('随风的积云 '+i,(n,t)=>n.setPosition(1.22*sin(.054*t+i*.512),.045*sin(.061*t-i),.528*cos(t*.037+i)));
  cumulus(group,x,y,z,w,fog,mix(0x81a6d6,fog,o.s>=4?.34:.12),mix(0xfffffd,0xffd295,o.s>=4?.35:.045),492+i*3)
 }
 // Hooped ridgelines enclose all permitted angles of the hand-rotated view.
 for(let j=0;j<3;j++){
  const far=62-10*j,col=[0x6e91cb,0x6586bc,0xad80a0][j];
  g.patch(143,7,(u,v)=>{
   const a=u*T,d=far+3.2*sin(a*6.74+j)-v*7;
   const w=.46+.222*cos(4*a+.719*j)+.137*cos(10*a+j)+.115*sin(17*a+3*j)+.056*sin(51*a+j)+.029*sin(a*99);
   const y=1.78+(7.644-1.46*j)*w-1.962*j-v*(8+4*w);
   return [d*sin(a),y,d*cos(a),mix(col,fog,clip(.256+.055*sin(a*17)+.22*pow(v,2)+.074*cos(21*a+1.96*v)))]
  })
 }
 for(let i=0;i<65;i++){
  const a=r()*T,d=43+15*r();
  g.ball(d*sin(a),1.8+r()*4.68,d*cos(a),.8+3.8*r(),.062+.081*r(),.161,mix(ivory,sky,.086+.21*r()),9,4)
 }
 g.patch(70,24,(u,v)=>{const a=T*u,d=v*51;
  return [d*sin(a),-6.72+.43*sin(21*a+3*v)*v,d*cos(a),mix(0x917867,0xb58e75,.21+.56*v)]})
}
function poplar(g,x,y,z,h,c=conifer,n=8){
 const w=h*.142;
 line(g,[x,y,z],[x+.023*h,y+h*.55,z],h*.033,cedar,5);
 g.patch(n,7,(u,v)=>{
  const a=u*T,r=w*(.07+.93*sin(PI*pow(v,.716))**.577)*(.965+.077*sin(4*a+5*v));
  return [x+h*v*v*.108+cos(a)*r,y+.116*h+.974*h*v,z+r*sin(a),mix(0x284358,mix(c,lime,.41*v),clip(.252+.45*v+.343*lit(a,v)-.116*cos(a*4+4*v)))]
 })
}
function slab(g,x,y,z,w,h,d,col,seed=0){
 const profile=[[0,.861],[.179,.98],[.751,1],[.907,.981],[1,.842],[1,.005]];
 g.patch(12,profile.length-1,(u,v,i,j)=>{
  const [k,r]=profile[j],a=u*T,co=cos(a),si=sin(a),b=r*(1+.036*sin(6*a+seed));
  return [x+.5*w*b*Math.sign(co)*pow(abs(co),.54),y+h*(k+.035*sin(a*5+seed)*r),z+.5*d*b*Math.sign(si)*pow(abs(si),.54),tint(col,.65+.27*k+.115*lit(a,v)+.069*sin(a*5+seed))]
 })
}
function arch(g,x,y,z,w,h,frame=0xfdd197,shut=0x643440){
 const poly=(u,k,d)=>{
  const a=u*PI;
  return [x+w*k*cos(a),y+h*(.651+.349*k*sin(a)),z+d]
 };
 g.panel([x-w,y,z],[x+w,y,z],[x+w,y+h*.66,z],[x-w,y+h*.66,z],shut,tint(shut,.74));
 for(let i=0;i<8;i++)tri(g,[x,y+h*.637,z+.002],poly(i/8,1,0),poly((i+1)/8,1,0),tint(shut,.8));
 g.patch(8,1,(u,v)=>[...poly(u,1+.243*v,.009),tint(frame,.78+.224*v-.11*cos(u*PI))]);
 for(const s of [-1,1])g.box(x+s*w*1.094,y+h*.328,z+.012,.223*w,h*.676,.041,frame);
 g.box(x,y,z+.012,2.76*w,.076*h,.131,frame)
}
function mesa(g,x,z,base,h,w,code,salt,carved=false){
 // Eroded tuff with separate harder caps, ledges, flutes and local strata.
 const r=random(code*771+31);
 const lean=(r()-.5)*w*.38,angle=r()*T,flat=code%3===1;
 const top=flat?.84:.998;
 const neck=.21+r()*.082;
 const rings=[[0,1.21],[.12,.967],[.268,.752],[.38,.63],[.44,.548],[.48,.524],[.57,.454],[.645,.382],[.67,.373],[.69,.367],[.756,neck],[.81,neck*.887],
  [.825,(flat?.46:neck*1.064)],[.868,neck*.992],[.934,neck*.603],[.986,neck*.339],[1,.015]];
 const side=(a,v)=>{
  const t=rings[v][0],radius=rings[v][1]*w;
  const grain=.088*sin(a*3+angle)+.052*cos(a*7+t)+.045*sin(13*a+1.2*t+angle);
  const dy=v<11?(.011+.005*sin(a*3+t))*cos(2*a+4*t+angle):.003*sin(4*a+angle);
  return [x+t*t*lean+(1+grain)*radius*cos(a),base+h*(t+dy),z+radius*sin(a)*(.87+.77*grain)]
 };
 g.patch(carved?24:10,rings.length-1,(u,v,i,j)=>{
  const a=T*u,t=rings[j][0],f=sin(a*7+angle+t*.741);
  const slope=clip(.49-.284*cos(a)+.15*sin(a)+.096*f+.082*sin(a*3+angle)+.068*cos(13*a+1.2*t+angle));
  let c=mix(0x9b5358,salt,slope);
  if(j<3)c=mix(0x996055,c,.524+.181*j);
  if(j===5||j===8)c=mix(c,ivory,.258);
  if(j===9)c=mix(c,rust,.16);
  if(j>=11&&flat)c=mix(0x863e3c,0xdc8854,slope*.814+.014*j);
  if(j===16||j===12)c=mix(c,0xffda94,.366);
  return [...side(a,j),tint(c,.963+.046*f+.019*sin(i*13+j))]
 });
 if(carved){
  // Position cave mouths against the actual summit contour. The short
  // lintels are recessed into the projecting galleries at three heights.
  for(let j=0;j<3;j++){
   const level=[2,4,6][j],p=side(PI/2,level);
   const width=w*[.207,.128,.116][j],tz=p[2]+.022;
   const num=j===1?3:1;
   for(let k=0;k<num;k++){
    const shift=(k-(num-1)/2)*width*2.97;
    arch(g,p[0]+shift,p[1],tz,width*.847,width*3.15,mix(salt,0xffd495,.48),j===2?0x804341:0x6f413d);
    if(j===1){
     g.box(p[0]+shift,p[1]+width*.841,tz+.023,width*1.348,width*1.642,.052,0xe79a40);
     line(g,[p[0]+shift,p[1],tz+.057],[p[0]+shift,p[1]+width*1.911,tz+.057],.021,cedar)
    }
   }
   if(j!==2){
    const ww=width*3.151*num;
    g.box(p[0],p[1]-.094,tz-.39,ww,.139,1.16,0xc98757);
    for(let k=0;k<=4;k++)g.box(p[0]+ww*(k/4-.5),p[1]+.118,tz+.176,.043,.369,.045,cedar);
    g.box(p[0],p[1]+.292,tz+.176,ww,.04,.051,cedar)
   }
  }
 }
}
function hamlet(o){
 const r=random(8912),g=o.air,b=o.part('石窟与杏园'),c=o.part('山上的小镇');
 // A deep valley, not an extruded backdrop. Lower outcroppings carry the
 // switchback and the apricot orchard below the terrace.
 for(let i=0;i<35;i++){
  const a=(i+r()*.416)*T/35,d=20+r()*16.9,x=sin(a)*d,z=cos(a)*d;
  const w=2.371+r()*2.769,h=(6.187+r()*5.3)*(z<0&&abs(x)<5?.601:1);
  mesa(g,x,z,-7.35,h,w,131+i,mix(0xeaab87,0xf6d691,r()))
 }
 for(let side of [-1,1]){
  for(let j=0;j<8;j++){
   const x=side*(5.75+2.64*r()+j*.88),z=-6.39-1.896*j-1.73*r();
   const h=6.44+3.61*r();
   slab(b,x,-7.583,z,4.77,4.92+r(),6.34,0xefbc8d,j);
   mesa(b,x,z,-6.63,h,2+r()*1.49,j+(side<0?42:217),j%2?0xffdfae:0xf9ca8d,j%4===1);
   poplar(c,x-side*1.8,-3.511,z+.734,1.62+2.43*r())
  }
 }
 mesa(b,2.836,-13.493,-5.478,9.648,2.733,23,0xffdfa3,true);
 mesa(b,4.647,-16.03,-6.387,9.071,2.211,59,0xffd69a);
 mesa(b,-3.737,-18.126,-6.762,9.536,2.732,14,0xffe1b6,true);
 mesa(b,.035,-24.17,-6.86,7.156,3.272,91,0xffda92);
 for(let i=0;i<31;i++){
  const x=-10.7+i*.689+r()*.536,z=-23+r()*7.34,y=-3.84+r()*2.31,w=1.071+r()*.988,d=1.889;
  const h=1+r()*1.081;
  const col=mix(0xec9768,0xffe1b2,r());
  c.box(x,(y+h-7)*.5,z,w,y+h+7,d,col);
  c.box(x,y+h,z,w+.103,.115,d+.092,i%3===0?0xb64e37:0xe7884c);
  c.box(x,y+h+.236,z,w*.81,.49,d*.71,ivory);
  for(let k=0;k<2;k++)arch(c,x+(k-.5)*.44*w,y+h*.43,z+.949,.097,.36,0xfce6a7,k===1&&i%3===0?0xffaf3b:0x624056);
  poplar(c,x+.625*w,y-.453,z+.881,.753+2.4*r(),i%3===0?lespedeza:conifer,6)
 }
 const high=o.part('杏花小径与梯田');
 // The curved trail starts at the foot of step thirteen. Blend the hillside
 // up to this landing, including the shoulders on either side of the stones.
 const roadX=t=>1.105+.582*t-1.462*sin(6.036*t);
 const slope=(x,z)=>{
  const d=hypot((x-1.1)*.55,(z+8.648)*.686);
  const k=1-smooth((d-.491)/1.536);
  const land=-2.28+.397*sin(x*.771)+.299*cos(z*1.358)+.054*z-.021*x;
  return land*(1-k)+(-1.559+.105*(z+8.648))*k
 };
 const tone=(x,z)=>{
  const y=clip(.42+.23*sin(1.031*x+.582*z)+.074*cos(4.31*z+x*.721)+.066*cos(2.449*x+z)+.08*sin(3.723*x+z));
  return mix(0x217451,0xc6d952,clip(y+.045*sin(3*x+9.77*z)+.068*cos(7.4*x+z*9.1)))
 };
 high.patch(78,46,(u,v)=>{
  const x=u*28-14,z=-5-v*14;
  return [x,slope(x,z),z,tone(x,z)]
 });
 high.patch(48,8,(u,v)=>{
  const z=-8.636-6.726*u,x=roadX(u)+(v-.5)*(2.352-1.514*smooth(u*2.3))*(1+.041*sin(37*u));
  return [x,slope(x,z)+.109-.085*abs(v*2-1)**4,z,mix(0xc89449,0xffe5a6,.426+.471*sin(PI*v)+.068*r())]
 });
 const lawn=o.part('山谷的小花');
 for(let i=0;i<209;i++){
  const x=r()*10.4-5.2,z=-5.46-r()*7.758,d=abs(roadX(max(0,(-z-8.633)/6.726))-x);
  if(z<-8.63?d<.72:abs(x-.156)<1.922)continue;
  const y=slope(x,z),size=.127+.207*r(),col=tone(x,z);
  for(let k=0;k<3;k++){
   const f=k*2.09,ox=x+.13*cos(f),oz=z+.152*sin(f);
   lawn.ball(ox,y-.027,oz,size,.08+.159*r(),size*.848,mix(col,r()>.3?0xd3d842:0x055546,r()*.511),6,3)
  }
  if(i%3===0){
   for(let j=0;j<4;j++){
    const a=2.4*j;
    lawn.ball(x+.164*cos(a),y+.103, z+.084*sin(a),.043,.065,.047,j===3&&i%2?red:ivory,5,3)
   }
  }
 }
 for(let i=0;i<52;i++){
  const x=-10.2+20.4*r(),z=-6.7-10*r(),y=slope(x,z),u=max(0,(-z-8.633)/6.726);
  if(z<-8.63?abs(x-roadX(u))<1.162:abs(x)<2.4)continue;
  const q=.334+.392*r();
  // Soft small roots, sun on the left, shadow climbing the slope to the right.
  o.ao.patch(14,4,(u,v)=>{
   const dx=x+(.347+.985*v*cos(T*u))*q,dz=z+(.188+.838*v*sin(T*u))*q;
   return [dx,slope(dx,dz)+.062,dz,tint(0x1b4142,1,.53*(1-v*v))]
  });
  if(i%4===0){poplar(high,x,y-.117,z,1.414+r()*.811);continue}
  line(high,[x,y-.191,z],[x,y+q,z],.067,cedar);
  for(let a=0;a<4;a++){
   const k=a*T/4,dx=q*.322*cos(k),dz=q*.357*sin(k);
   high.ball(x+dx,y+q*(.96+.42*r()),z+dz,q*.605,q*.625,q*.556,mix(0x1f7353,0xb1cd37,r()*.935),8,5)
  }
  if(i%2===0)for(let j=0;j<6;j++)high.ball(x+q*(r()-.5),y+q*(.91+.81*r()),z+.586*q,.078,.094,.078,0xff9b22,5,3)
 }
}
const pilots=[
 [0xffbf22,0xff8121,0xffef9a,0xe24e22],[0xed5645,0xe03135,0xffcf63,0xfc8040],
 [0x3cadb9,0x267798,0xfff2cb,0xd38936],[0xff8b4a,0xe13c25,0xffdd79,0xfff2c2],
 [0x7585d9,0x6956a3,0xffdaa0,0xf46d74],[0xffe153,0xea6035,0xfff1d9,0xb52d38]
];
function aerostat(g,r,style,close=false){
 const [a,b,c,d]=pilots[style],n=close?64:28,s=close?16:14;
 const profile=[[.22,0],[.237,.099],[.31,.221],[.496,.501],[.707,.748],[.833,.955],[.928,1.145],[.98,1.336],[1,1.54],[.98,1.713],[.914,1.868],[.8,2.021],[.642,2.15],[.467,2.232],[.247,2.287],[.001,2.31]];
 // Each linen gore has two vertices on the seam. Independent colours are
 // interpolated inside the panel only, preserving the cut of the cloth.
 const side=(u,t,i)=>{
  const j=floor(t),v=t-j,k=min(15,j+1),q=u*T,x=cos(q),z=sin(q);
  const groove=.045*(.5+.5*cos(s*q));
  const R=j=>profile[j][0]*(1-groove);
  const H=j=>profile[j][1]+(j>=5&&j<=8?.103*cos(q*8):0);
  return [r*(R(j)*(1-v)+R(k)*v)*x,r*(H(j)*(1-v)+H(k)*v),r*(R(j)*(1-v)+R(k)*v)*z]
 };
 const band=(l,h,column,color)=>{
  g.patch(close?4:2,h-l,(du,v,j,k)=>{
   const u=(du+column)/s,q=u*T,t=k+l;
   const shade=clip(.535-.44*cos(q)+.011*(t-6)+.103*sin(PI*du)-.035*sin(q));
   const c=mix(mix(color,0x641538,.397*(1-shade)+.093*cos(s*q)),0xfff8ae,.169*shade);
   return [...side(u,t,column),tint(c,.838+.24*shade)]
  })
 };
 for(let i=0;i<s;i++){
  const base=(i%2?b:a);
  band(0,2,i,d);band(2,5,i,base);band(5,6,i,d);band(6,7,i,c);band(7,12,i,base);band(12,13,i,c);band(13,15,i,base)
 }
 if(close){
  for(let j=0;j<8;j++){
   const p=t=>{const [x,y,z]=side(j/8,t*13);return [x*1.008,y,z*1.008]};
   arc(g,p,13,.008*r,0xc86831,3);
   const a=j*PI/4+.399;
   const P=(q,y,w)=>[r*w*cos(q),r*y,r*w*sin(q)];
   g.panel(P(a,1.583,.964),P(a+.064,1.457,1.007),P(a,1.337,.944),P(a-.064,1.457,1.007),c);
  }
 }
 g.turned(0,0,0,[[.001,0,0x69353b],[r*.2195,0,0x8d3f24],[r*.215,-.101*r,0xffc26c],[.001,-.101*r,0xf99932]],close?16:7);
 for(let i=0;i<(close?8:4);i++){
  const q=i*T/(close?8:4)+PI/4;
  const point=(w,y)=>[w*r*cos(q),y*r,w*r*sin(q)];
  line(g,point(.225,-.009),point(.169,-.472),r*.0125,0x663438,4);
  if(close)line(g,point(.486,.497),point(.212,-.101),r*.0078,ivory,4)
 }
 g.box(0,-r*.554,0,r*.321,r*.235,r*.292,0x985033,.079);
 g.box(0,-r*.459,0,r*.354,r*.066,r*.332,honey,.079);
 if(close){
  for(let i=0;i<4;i++)g.box(0,-(.51+.04*i)*r,0,.323*r,.016*r,.294*r,i%2?0xde8a38:0x6a3121,.079);
  for(let s of [-1,1])g.ball(s*.123*r,-.537*r,.149*r,.039*r,.077*r,.041*r,0xf9d891,8,4);
  g.ball(0,-.279*r,0,.065*r,.073*r,.061*r,0xfed987,9,5);
  g.ball(0,-.253*r,0,.085*r,.053*r,.076*r,0xae4d20,9,4);
  g.box(0,-.382*r,0,.108*r,.104*r,.098*r,teal)
 }
}
function fleet(o){
 // Distant balloons take different lanes. The hero is in its own altitude
 // band, still in frame after the return dolly. Its ascent derives entirely
 // from the remaining goals in the active save, including the restored count.
 let height=-1,prev=0;
 const flight=o.part('破晓号 · 载着葡萄升空',false,(n,t,s)=>{
  const start=s.initialGoals||{},left=s.goals||{};
  let a=0,b=0;
  for(const k in start){a+=start[k];b+=left[k]??start[k]}
  const p=clip(a?1-b/a:0),won=s.status==='won';
  const dt=min(.08,max(0,t-prev));prev=t;
  const dest=(won?2.116:1.114*p);
  if(s.reduced||height<0||!s.turn&&!won)height=dest;
  else height+=(dest-height)*(1-exp(-dt*(won?1.324:2.357)));
  const q=s.reduced?0:t;
  const x=(-1.985+.16*cos(o.k*2.6))+.217*sin(q*.254)+.163*height;
  const y=1.405+.142*sin(.682*q)+.778*height;
  n.setPosition(x,y,-12.976+.17*cos(.21*q));
  n.setRotationFromEuler(.994*cos(q*.59),-13+5.42*sin(q*.128),1.617*sin(q*.472));
 });
 aerostat(flight,1.526,[0,1,2,3,0][o.k],true);
 const lanes=[
  [5.44,.567,-10.396,.746,1],[-2.682,-1.372,-6.979,.622,2],
  [-8.024,4.977,-24,.843,3],[2.115,6.367,-33,.914,2],[9.931,6.677,-27.16,.92,4],
  [-10.84,6.28,-32,.935,5],[9.722,3.72,-46,.742,5],[-8.421,1.914,-16,1.332,1],[12.887,5.06,-14.5,1.792,0],
  [.971,2.318,-19,.542,1]
 ];
 for(const [i,[x,y,z,r,k]] of lanes.entries()){
  const f=o.move('远行的热气球 '+i,(n,t)=>{
   const p=t*(.186+.041*sin(1.41*i))+.698*i+o.k*.893;
   if(i===1)n.setPosition(x+.082*sin(p),y+.128*cos(p),z+.074*cos(.716*p));
   else n.setPosition(x+(.231+.053*i)*sin(p*.831),y+.453*cos(p)+.209*sin(.419*p+i*7),z+.462*sin(p*.617+i));
   n.setRotationFromEuler(.891*cos(p*.692),22*cos(p*.291),2.234*sin(.831*p+i))
  });
  aerostat(f,r,(k+o.k)%6,i<2)
 }
}
function stone(o){
 const g=o.hand,r=random(171);
 // Irregular block-built foundation, still exposed on three sides.
 g.name='暖石露台';o.air.name='晨光岩层';
 g.box(0,-2.568,.15,10.672,4.853,10.811,0xd49c7b);
 for(let j=0;j<8;j++)for(let i=0;i<8;i++){
  const x=(i-3.5)*1.45+(j%2?.22:-.22),z=(j-3.5)*1.374;
  const y=-.075-.021*r();
  g.box(x,y-.221,z,1.453,.427,1.381,mix(0xe9a977,0xffdc9c,.43+.438*r()));
  slab(g,x,y-.109,z,1.459,.169,1.385,mix(0xebbd83,0xffe3b0,r()),j*7+i)
 }
 for(let side of [-1,1]){
  for(let i=0;i<13;i++){
   const z=-5.27+.904*i,y=-.022;
   slab(g,5.36*side,y,z,.684,.652+.087*r(),.908,0xefa46f,i);
   slab(g,5.36*side,y+.583,z,.831,.15,.914,0xffda8c,i)
  }
  for(let i=0;i<6;i++){
   const x=side*(2.131+i*.58);
   slab(g,x,-.09,-5.236,.588,.462+.063*r(),.513,0xffc189,101+i);
   slab(g,x,.342,-5.236,.623,.132,.663,ivory,101+i)
  }
 }
 // Limestone descending to a path that actually meets the last step.
 const step=t=>[.99*t-.692*sin(t*3.31),-.005-1.451*t,-5.331-3.317*t];
 for(let i=0;i<13;i++){
  const f=i/12,[x,y,z]=step(f),w=1.656-.421*f+.043*cos(i*4.78);
  for(let j=0;j<3;j++){
   const xx=x+.672*(j-1)*w;
   const colour=mix(0xe69c5b,0xffde98,r()*.537+.299);
   const len=.661*w+.023*sin(12*i+j);
   g.box(xx,y-.125,z,len,.217,.316,colour);
   slab(g,xx,y-.101,z,len+.013,.093,.352,colour,i*3+j);
   g.box(xx+.008,y-.014,z+.133,len*.99,.018,.022,0xffe5a6)
  }
  for(let s of [-1,1]){
   const side=x+s*w;
   slab(g,side,y-.143,z,.303,.321+r()*.138,.361,0xc47943,i);
   slab(g,side,y+.183,z,.314,.083,.363,0xffd396,i)
  }
 }
 for(const s of [-1,1]){
  const pos=t=>{const [x,y,z]=step(t);return [x+s*(1.676-.413*t),y+.773,z]};
  for(let i=0;i<=4;i++){
   const t=i/4,[x,y,z]=pos(t);line(g,[x,y-.657,z],[x,y+.097,z],.057,cedar,6);
   g.ball(x,y+.082,z,.081,.078,.081,honey,7,4)
  }
  arc(g,pos,20,.041,cedar,6);arc(g,t=>{const [x,y,z]=pos(t);return[x,y+.031,z]},20,.016,honey,4)
 }
 for(let i=0;i<103;i++){
  const x=r()*10.46-5.23,z=(i%2?1:-1)*(4.052+.796*r());
  g.ball(x,-.018,z,.008+.047*r(),.007,.025,mix(0xbd8152,ivory,r()),6,3)
 }
}
function carpet(o){
 const g=o.part('杏花毯 · 经纱和花结'),r=random(327),dyes=[0xf4cc96,0xf5c389,0xeed294,0xffcc93,0xf5ba8b];
 const ground=dyes[o.k],edge=[0xc3623f,0xc94329,0x418c83,0xb75131,0x983e48][o.k];
 const lift=(x,z)=>.025*smooth((abs(z)-3.15)*1.273)*(.61+.362*sin(4.046*x+.891*z));
 const pin=(x,z,h=.004)=>[x,lift(x,z)+h,z];
 // The falloff is continuous across the whole play area. Scale and weave
 // follow the loomed cloth and never subdivide it into cell-sized squares.
 g.patch(66,62,(u,v)=>{
  const x=(u-.5)*7.82,z=(v-.5)*7.782;
  const w=.014*cos(27.93*x+.5*z)+.014*cos(39*z+.07*x)+.014*cos(13*z+3.51*x)+.011*r();
  const d=clip((max(abs(x),abs(z))-2.42)*.689);
  return [...pin(x,z,0),tint(mix(ground,edge,.16*d*d+.03*cos(.96*x-.73*z)),.965+w+.017*sin(x+.23*z))]
 });
 const band=(sign,side,l,w,c)=>{
  const p=(a,b)=>side?pin(b,a,.006):pin(a,b,.006);
  g.patch(48,1,(u,v)=>{
   const a=(u-.5)*7.79,b=sign*(l+w*v+.007*sin(a*5.443));
   return [...p(a,b),tint(c,.926+.096*v+.073*sin(4*a+sign))]
  })
 };
 const motif=(x,z,w,h,c,alt=false)=>{
  const u=pin(x-w,z,.0085),v=pin(x,z+h,.0085),t=pin(x+w,z,.0085),q=pin(x,z-h,.0085);
  g.panel(u,v,t,q,tint(c,.982),tint(c,1.04));
  if(!alt)return;
  g.panel(pin(x-w*.52,z,.011),pin(x,z+h*.56,.011),pin(x+w*.52,z,.011),pin(x,z-h*.56,.011),ivory)
 };
 for(let s of [-1,1]){
  // Different selvages along warp and weft. Tassels on the short ends only.
  band(s,0,3.482,.337,edge);band(s,0,3.863,.027,teal);
  band(s,1,3.629,.163,edge);band(s,1,3.817,.038,teal);
  for(let i=-10;i<=10;i++){
   const x=i*.345;
   motif(x,3.656*s,.178,.134,i%2?teal:honey,true);
   motif(3.705*s,x,.064,.101,i%2?ivory:honey)
  }
  for(let i=-34;i<=34;i++){
   const x=i*.1123;
   const a=pin(x,s*3.825,.003),b=[x+.036*sin(4*x)+.013*r(),.008,s*(3.994+.026*r())];
   line(g,a,b,.021,i%6<2?edge:ivory,4);
   line(g,[x+.028,a[1],a[2]],[b[0]+.035,b[1]-.009,b[2]+.064*s],.018,i%6===1?teal:ivory,4)
  }
 }
 // A low-contrast stepped sun in the centre, leaf and bud corners.
 for(let i=0;i<12;i++){
  const a=T*i/12,pt=(w,t)=>pin(w*cos(t),w*sin(t),.0027);
  const q=mix(ground,i%2?0xbb674c:0xffebbd,.195);
  g.panel(pt(.433,a),pt(1.044,a-.205),pt(1.526,a),pt(1.044,a+.205),mix(ground,q,.62),q)
 }
 for(const s of [-1,1])for(const k of [-1,1]){
  const p=mix(edge,ground,.762);
  for(const [x,z] of [[3.248,3.247],[2.937,3.305],[3.272,2.916],[2.743,3.03],[3.12,2.684]]){
   motif(s*x,k*z,.119,.133,p)
  }
 }
}
function basket(g,x,y,z,r,weave=true){
 const col=0xd68f3c,ash=0x824022;
 g.turned(x,y,z,[[0,.001,ash],[r*.84,.002,ash],[r*.97,r*.773,col],[r,1.44*r,col],[r*.823,1.437*r,ash],[r*.722,.5*r,ash],[.001,.489*r,ash]],18);
 if(!weave)return;
 for(let i=0;i<6;i++){
  const h=r*(.235+i*.203);
  g.patch(36,2,(u,v)=>{
   const a=T*u,k=(.91+.019*i+.024*cos(18*a+PI*i))*r;
   return [x+k*cos(a),y+h+v*.106*r,z+k*sin(a),tint(0xffba61,.889-.168*cos(a)+.057*cos(18*a+PI*i)+.072*v)]
  })
 }
 for(let j=0;j<12;j++){
  const a=T*j/12;
  line(g,[x+.896*r*cos(a),y,z+.896*r*sin(a)],[x+r*cos(a),y+1.382*r,z+r*sin(a)],.034*r,j%3===0?0x703220:0xa45027)
 }
 g.turned(x,y,z,[[r*.971,1.301*r,ash],[r*1.04,1.371*r,0xf9a850],[r*1.03,1.467*r,0xffdb73],[r*.91,1.481*r,0xffc967]],22)
}
function apricots(o){
 const g=o.part('窗前的杏树'),rng=random(8907);
 // The blossom-bearing branch is in front of the drop, below the balcony.
 // The low terracotta coping and vine grow around the near corner in space.
 const twigs=(s,i)=>{
  const p=t=>[s*(4.682-t*(3.113-.735*i)),.438+.206*sin(t*3.6)-.089*i,
              5.823+.536*i+.19*sin(3.248*t)+.093*sin(6*t+i)];
  arc(g,p,13,.046,cedar,6);
  for(let j=0;j<15;j++){
   const t=(j+.393)/15,k=j%2?1:-1;
   const [x,y,z]=p(t),a=1.6*k-.746*s+.512*(rng()-.5);
   const L=.321+.288*rng(),width=.1+.07*rng();
   const c=mix(0x0e6b50,0xbfd940,rng()*.866);
   g.patch(6,2,(u,v)=>{
    const w=sin(PI*u),d=width*(v*2-1)*w;
    return [x+L*u*cos(a)-d*sin(a),y+(.176+.113*t)*w+.099*u-.057*abs(d/width),z+L*u*sin(a)+d*cos(a),
     tint(mix(0x125341,c,.128+.748*u+.103*w),1+.29*v+.081*sin(u*PI))]
   });
   if(j%4===0){
    const A=x+.08*s,B=y+.082,C=z-.041*k;
    g.ball(A,B,C,.154,.154,.149,0xff9127,10,6);
    g.ball(A-.044,B+.141,C-.072,.047,.011,.031,0xffdc5f,6,3);
    line(g,[A,B+.144,C],[A-.029,B+.183,C-.038],.012,cedar)
   }
  }
 };
 for(let s of [-1,1])for(let i=0;i<2;i++)twigs(s,i);
 for(let i=0;i<11;i++){
  const x=i-5;
  slab(g,x,-.583,5.686,1.023,.721,.614,0xd28354,i);
  slab(g,x,.064,5.686,1.041,.233,.704,0xffd397,i);
  slab(g,x,.053,6.319,1.078,.171,.85,mix(0xe9ad6b,0xcc8548,rng()),i+67);
  g.box(x,-.031,6.414,1.039,.11,1.137,0xa34d2e)
 }
}
function terrace(o){
 const trim=o.part('筐子、蔷薇和绳桩'),r=random(819);
 for(const s of [-1,1]){
  const z=-4.489,x=s*3.261;
  basket(trim,x,0,z,.424);
  drop(o.ao,x+.129,-.012,z+.113,.725,.612,dark,.632);
  for(let k=0;k<12;k++){
   const a=k*2.39,w=.319*sqrt((k+.68)/12);
   trim.ball(x+w*cos(a),.69-.129*w,z+w*sin(a),.132,.117,.121,k%5?0xff8d23:0xffc93b,8,5)
  }
  for(let j=0;j<3;j++){
   const xx=s*(.781+j*1.217),zz=4.839;
   trim.turned(xx,-.012,zz,[[.14,0,dark],[.128,.742,0xa6522a],[.168,.786,0xffda89],[.124,.926,cedar],[0,.929,honey]],10);
   for(let k=0;k<3;k++)trim.turned(xx,.53+.049*k,zz,[[.145,0,cedar],[.15,.024,ivory],[.147,.048,0xac6d37]],9);
   if(j)arc(trim,t=>[xx-s*1.217*t,.611-.221*sin(t*PI),zz+.036*sin(T*t)],13,.036,0xf6c77a);
   drop(o.ao,xx+.186,-.01,zz+.089,.451,.241,dark,.378)
  }
  // Rampart flowers, low enough for a child to explore the whole terrace.
  for(let j=0;j<35;j++){
   const xx=s*(4.34+.701*r()),zz=-5+10*r(),h=.34+r()*.751;
   for(let k=0;k<6;k++){
    const a=T*r(),w=.15+.338*r();
    trim.patch(2,5,(u,v)=>{
     const d=.089*sin(v*PI)*(u*2-1);
     return [xx+w*v*cos(a)-d*sin(a),-.116+h*(v-.652*v*v)+.117*sin(v*PI),zz+w*v*sin(a)+d*cos(a),
       mix(conifer,0xbdd954,.852*v+.102*u)]
    })
   }
   if(j%3)continue;
   const p=[xx,h*.671,zz];
   line(trim,[xx-.127,0,zz],p,.018,conifer);
   for(let k=0;k<5;k++)trim.ball(xx+.112*cos(k*T/5),p[1],zz+.098*sin(k*T/5),.103,.064,.095,j%2?ivory:red,6,4);
   trim.ball(xx,p[1]+.063,zz,.073,.052,.082,honey,7,4)
  }
 }
 const rope=o.part('缆绳与染线');
 for(let i=0;i<5;i++)arc(rope,t=>{
  const a=T*(t+i),r=.209+.019*(i+t);return [-2.281+cos(a)*r,.027+.013*(i+t),-4.454+sin(a)*r*.83]
 },19,.029,i%3===0?0xe59c44:0xffcc7c,5);
 for(let i=0;i<3;i++){
  const x=.023+i*.332,z=4.498+.057*i;
  rope.turned(x,-.025,z,[[.001,.05,dark],[.146,.061,cedar],[.151,.109,honey],[.106,.114,teal],[.117,.345,[red,blue,honey][i]],[.162,.369,cedar],[.151,.399,ivory],[.046,.408,0xbb6c35],[0,.378,dark]],11)
 }
}
// A single knot always means one layer. On the rug, a second pass lies on
// the opposite side of the keepsake. Once unpicked only the near bow remains.
function lashing(n=1,target=false){
 const g=new Shape();
 const strand=(f,len,r,b=0)=>{
  let p=f(0);
  for(let j=1;j<=len;j++){
   const t=j/len,q=f(t);
   const c=(j+b)%4?0xe27824:0x9b3624;
   g.tube(p,q,r,r,c,6);
   g.tube([p[0],p[1]+.55*r,p[2]],[q[0],q[1]+.55*r,q[2]],r*.53,r*.53,j%3===0?0xffb744:0xffe197,4);
   p=q
  }
 };
 const loop=(s,k,x,y,z)=>{
  for(const q of [-1,1]){
   strand(t=>[x+q*k*.481*sin(t*PI),y+.048*k*cos(t*PI),z+s*k*(.143*sin(t*T)-.144*sin(t*PI))],11,k*.075,q);
   strand(t=>[x+q*.27*t*k,y-.036*t*k,z+s*(.251*t*k+.036*sin(t*T)*k)],5,k*.068,1);
  }
  g.ball(x,y+.062*k,z,.139*k,.09*k,.112*k,0xb53918,10,6);
  g.ball(x-.026*k,y+.115*k,z-.021*k,.094*k,.059*k,.088*k,0xffbf37,8,5)
 };
 if(target)loop(1,.851,0,.132,.013);
 else{
  for(let j=0;j<n;j++){
   const s=j?-1:1;
   strand(t=>{
    const a=PI*(j?.933:1.933)+PI*t*(n===1?1.86:.984);
    return [.424*cos(a),.148+.054*sin(a*2),.427*sin(a)]
   },n===1?26:14,.037,1);
   loop(s,.495,s*.071,.246,.333*s)
  }
 }
 return g
}
function tray(){
 const g=new Shape();
 // Indigo sling stretched between two spool ends, with a short warp fringe.
 g.patch(24,12,(u,v)=>{
  const x=(u-.5)*1.977,z=(v-.5)*.903;
  const y=.113+.044*x*x+.012*sin(5*v)*x;
  const c=mix(0x204957,0x296766,.413+.305*sin(7*v+.76*u)+.162*cos(11*u));
  return [x,y,z+.027*cos(x*3),c]
 });
 for(const s of [-1,1]){
  for(let j=0;j<9;j++){
   const z=.093*(j-4);
   line(g,[.918*s,.092,z],[s*(1.083+.037*cos(6.1*j)),.064,z+.037],.028,j%2?ivory:0xfaa041,4)
  }
  line(g,[.948*s,.136,-.467],[.948*s,.139,.453],.055,cedar,8);
  for(let k=0;k<2;k++)line(g,[.866*s+.041*s*k,.159,-.445],[.866*s+.041*s*k,.155,.469],.016,k?0xef6e25:0xffdc89,5);
  for(const u of [-1,1])g.ball(.953*s,.126,.404*u,.062,.072,.079,honey,8,4)
 }
 return g
}
W.dawnTie=lashing;W.dawnTray=tray;

W.upcountry={shortLens,cumulus,slab,arch,basket,poplar};
W.locations.dawnvale=stage=>{
 const o=space(stage);
 clouds(o);hamlet(o);fleet(o);stone(o);carpet(o);terrace(o);apricots(o);
 return o.finish({sky:daySky[o.k],fog:morning[o.k],skySlope:4.216,sunTint:0xffdab3,scenicFov:shortLens,aim:-4.349,distance:18.65,
  pitch:[12,11.2,11.62,12.44,11.62][o.k],yaw:[-1.87,2.71,-3.51,3.81,1.46][o.k],playPitch:75.28})
};
})(window.WindSpace);
