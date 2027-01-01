/* A belt of pale stone and olive groves holds up the terraces. Broad
 * hill shadows and tree crowns use the same sun as the mineral cups. */
(function(W){
'use strict';
const {PI,sin,cos,abs,sqrt,hypot,min,max,floor,exp,pow}=Math,T=2*PI;
const {clip,mix,tint,Shape,random}=W,{morning,highPass,ease,slab,value,mount}=W.breakfast;
const R=W.springRock,F=W.springRise,all=[R.main,...R.bowls];
const cream=0xffebc3,oak=0x895330,rufous=0x98452d,flax=0xe9b872,ink=0x31535a,cedar=0x367163;
const blend=(a,b,q)=>a+(b-a)*q;
function land(x,z){
 const base=-1.422-.132*z;
 const g=x*.237+z*.079,m=value(g,z*.216),n=value(g*3.168,z*.48);
 const high=ease(8.426,24.486,abs(x)+1.997*sin(.345*z+x*.131)+1.937*cos(x*.38-z*.31));
 let y=base+(.14+.44*high)*(m-.426)+.107*n;
 y+=high*(3.624+3.251*m+1.271*cos(.414*z+.157*x)+.717*sin(g*.931));
 y-=ease(30.4,42.638,-z)*(1.486+2.523*value(x*.127,z*.141));
 const location=W.liftBoat.turn([x-F.shelf[0],0,z-F.shelf[2]],-F.yaw);
 const gx=abs(location[0]),gz=location[2];
 // Relieve the uphill bank beneath the bearings and arches.
 const valley=(1-ease(4.128,13.224,gx))*(1-ease(2.814,11.774,abs(gz-9.712)));
 y=blend(y,min(y,-4.748+.241*n),valley);
 const abut=1-ease(.34,4.621,hypot(gx,gz+11.611));
 y=blend(y,4.073+.254*m,abut);
 for(const r of all){
  const dx=abs(x-r.x),dz=abs(z-r.z);
  if(dx>r.w+3||dz>r.d+3)continue;
  const f=pow((dx/r.w)**r.p+(dz/r.d)**r.p,1/r.p);
  const edge=(f-1.091)*min(r.w,r.d);
  const cap=r.y-.561+.151*m+.041*n;
  y=min(y,cap+ease(.336,2.954,edge)*7.264)
 }
 return y
}
function* countryside(o){
 const {part,shift}=o;
 const slope=part('泉 · 日光下的石灰岩台地');
 const track=(x,z)=>.492+.269*sin(.514*z-.303*x)+.127*cos(x*.645+z*.415);
 const air=W.valleyAir;
 // A low ridge behind the water stair opens the blue between hills.
 // Use the slope normal to light broad brush-shaped patches of grass.
 const height=(x,z)=>{
  const y=land(x,z);
  return y
 };
  yield* slope.sheets(168,157,(u,v)=>{
  const x=(u-.5)*74.312,z=-47.52+v*78.173,y=land(x,z);
  const m=value(x*.717+z*.12,z*1.493),shade=value(x*.311,z*.517);
  const yx=height(x+.317,z)-y,yz=height(x,z+.317)-y;
  const light=clip((.226+.497*yx-.367*yz)/hypot(yx,yz,.317)+.227*m-.164);
  const grass=mix(0x25685e,0x9dbb52,.394*shade+.247*m+.307*light);
  const warm=mix(grass,0xe5d968,.451*track(x,z)*light);
  const field=mix(tint(warm,.661+.429*light+.058*m),0xd6df61,.177*ease(.504,.811,light)*shade);
  const road=ease(.52,.18,abs(x+6.9+1.617*sin(z*.722)))*ease(-19,-17,z)*ease(-3,-6,z);
  const chalk=mix(0x657f83,0xffdfb4,.391*m+.364*light+.123*shade);
  const l=clip(ease(5.961,10.444,abs(x-.635*sin(.917*z)))+.346*shade+.147*ease(-5,-23,z)-.137-road);
  const dim=ease(13.7,38.416,hypot(x,z+3.6));
  const base=mix(chalk,field,l);
  return [x,y,z,mix(mix(base,0x31687b,.141*dim),0x96c6d3,.675*dim)]
 });
 yield* air.mountains(o,-9.56)
}
function bath(o){
 // An ochre washhouse built into the left bank. The shutters point
 // toward the water. The lower row of arches holds up an herb dryer.
 const g=new Shape,tile=0xc46543,dark=0x4e4034;
 g.box(0,-.429,0,3.379,1.421,2.764,0xb5885c);
 g.box(0,.244,0,3.417,.177,2.863,cream);
 g.box(0,1.559,-.302,3.089,2.504,2.052,0xffedce);
 for(let d of [-1,1]){
  const wall=d>0?0xffe9be:0xddb075;
  const z=-.302+d*1.031;
  g.patch(4,2,(u,v)=>[(u-.5)*3.089*(1-.998*v),2.754+v*.994,z,wall]);
  for(let j=0;j<3;j++){
   const x=(j-1)*.949,w=.394,h=.632,z1=z+d*.021,y=1.935;
   g.box(x,y,z1,w+.135,h+.131,.072,oak);
   g.box(x,y,z1+d*.043,w,h,.029,ink);
   g.box(x,y,z1+d*.061,.037,h+.051,.036,flax);
   g.box(x,y+.105,z1+d*.067,w+.017,.051,.033,flax);
   g.box(x,y-.374,z1,.713,.067,.193,cream);
   for(const a of [-1,1])g.box(x+a*.331,y,z1+d*.054,.14,h+.112,.082,cedar)
  }
  g.box(d*1.417,.896,.803,.117,1.116,1.125,0xe9c79c);
  for(let l=0;l<4;l++){
   const x=-1.43+l*.951;
   if(d===1)g.turned(x,.306,1.213,[[.117,0,oak],[.14,.119,0xeaba8b],[.086,.24,cream],[.086,.975,cream],[.138,1.08,flax]],10)
  }
  g.box(d*.831,1.341,1.222,1.697,.111,.174,oak);
  const point=(u,v,h)=>[d*u*1.877,3.827-1.134*u-.076*sin(PI*u)+h,-1.897+v*3.144];
  g.patch(22,37,(u,v)=>{
   const n=.023*cos(34*PI*v),r=.024*(u*6%1);
   return [...point(u,v,n+r),tint(mix(rufous,tile,d<0?.827:.391),.911+n*3.467+.129*cos(12*PI*u))]
  });
  for(let f=0;f<=1;f++)g.tube(point(0,f,0),point(1,f,-.02),.083,.062,oak,10);
  g.tube(point(1,0,0),point(1,1,0),.089,.085,dark,9)
 }
 g.box(0,.861,.791,.632,1.094,.197,cedar);
 g.box(0,.889,.894,.411,.383,.037,0x284552);
 g.ball(.228,.764,.932,.06,.055,.048,flax,9,5);
 g.tube([0,3.842,-1.887],[0,3.842,1.239],.078,.094,tile,12);
 g.patch(36,7,(u,v)=>{
  const x=3.593*(u-.5);
  return [x,1.543-.198*v-.014*sin(36*PI*u),.75+.752*v,tint(0x488382,.811+.166*cos(36*PI*u))]
 });
 for(let i=0;i<4;i++)g.box(0,.279-.089*i,1.356+.193*i,1.33+.083*i,.13,.276,0xe7bc86);
 g.box(-.876,3.474,-.856,.487,1.223,.428,0xebc793);
 g.box(-.876,4.078,-.856,.609,.124,.582,oak);
 g.turned(-.876,4.14,-.856,[[.139,0,rufous],[.129,.341,tile],[.153,.384,rufous],[0,.384,ink]],11);
 const outside=o.part('泉 · 白墙和陶瓦的洗衣房');
 mount(outside,g,-6.953,.754,-17.147,1.092,.514);
 const cloth=new Shape;
 const l=[1.364,1.774,1.289],r=[4.418,1.736,1.112];
 const at=(q,h=0)=>[l[0]+(r[0]-l[0])*q,l[1]-.156*sin(PI*q)+h,l[2]+(r[2]-l[2])*q];
 cloth.tube([l[0],.246,l[2]],l,.034,.038,dark,8);
 cloth.tube([r[0],-.689,r[2]],r,.047,.041,oak,8);
 for(let j=0;j<11;j++)cloth.tube(at(j/11),at((j+1)/11),.017,.017,ink,6);
 for(let k=0;k<4;k++){
  cloth.patch(11,9,(u,v)=>{
   const p=at(.082+.233*k+.161*u,-(.624+.097*cos(3.28*k))*v);
   const d=sin(4*PI*u+.293*k-.734*v);
   p[2]+=.294*v*v+.06*d*v;p[1]+=.056*v*d;
   return [...p,tint(k===1?0x9cd6c4:cream,.928+.096*d)]
  })
 }
 mount(outside,cloth,-6.953,.754,-17.147,1.092,.514)
}
function* olives(o){
 const g=o.part('泉 · 山坡的橄榄和柏树'),rand=random(507371);
 const side=(x,z,w,h,a)=>{
  const y=land(x,z);
  W.valleyAir.copse(g,x,y-.056,z,h,a,h/w>3.62,abs(x)<9&&z>-20)
 };
 for(let i=0;i<6;i++){
  yield;
  const [x,z,r]=[[-11,-18,4.4],[-15,-10,4.582],[12.41,-15.677,3.64],
   [16.127,-6.417,4.77],[-10.911,5.819,4.788],[13.897,4.754,4.717]][i];
  for(let j=0;j<13;j++){
   const a=rand()*T,b=sqrt(rand())*r;
   const u=x+cos(a)*b,v=z+sin(a)*b;
   if(all.some(q=>abs(u-q.x)<q.w+1.821&&abs(v-q.z)<q.d+1.821&&R.inset(q,u,v)>-1.021))continue;
   if(abs(u+7)<2.881&&abs(v+17.35)<2.18)continue;
   const start=W.liftBoat.turn([u-F.shelf[0],0,v-F.shelf[2]],-F.yaw);
   if(abs(start[0])<5.855&&start[2]>-15.617)continue;
   const c=(j%5>2);
   side(u,v,c?.447+.251*rand():.698+.87*rand(),c?3.389+2.31*rand():1.356+1.614*rand(),a)
  }
 }
 side(-7.861,-19.422,.557,4.971,1.54);
 side(-9.551,-16.273,.467,4.2,4.171);
 side(7.848,-17.497,.517,4.316,2.761);
 side(8.937,-16.663,.344,3.257,1.64)
}
W.springBanks=Object.freeze({land,countryside,olives,bath});
})(window.WindSpace);
