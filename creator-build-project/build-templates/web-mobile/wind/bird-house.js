/* An open timber alcove above the paired bellows. The shutters live
 * above the bird, so even a wide wing never intersects a moving door.
 * One real light unlocks each of the three little dormers. */
(function(W){
'use strict';
const {sin,cos,PI,min,max,abs}=Math,T=2*PI;
const {mix,tint,Shape,glaze}=W,{slab,mount,ease}=W.breakfast;
const B=W.woodBird,M=W.hourMail,C=B.rail[0];
const elm=0xa6592c,toast=0xcc7943,flax=0xf0b554,dark=0x653a25,shade=0x462921,
 milk=0xffedc6,moss=0x357265,sage=0x5ea16f,honey=0xffb739,cinder=0xb24527;
function loft(o){
 const {s,part}=o;
 const g=part('小鸟的木阁');
 slab(g,C,.226,-7.63,1.724,.168,1.376,.057,dark,toast,shade);
 // Wall in shadow at the back of the recess. Keep room for the tail.
 for(let i=0;i<10;i++){
  const x=C+(i-4.5)*.158;
  g.box(x,1.27,-8.209,.157,1.873,.038,mix(shade,dark,.31+.293*cos(i*.381)))
 }
 for(let j of [-1,1]){
  const x=C+j*.827;
  g.box(x,1.603,-7.831,.136,1.111,.763,elm);
  g.box(x,1.581,-7.358,.123,1.266,.147,dark);
  g.box(x,1.56,-7.272,.071,1.072,.052,toast);
  g.tube([x,1.682,-7.343],[C+j*.514,2.043,-7.322],.051,.049,elm,8);
  g.turned(x,1.057,-7.333,[[.064,-.132,dark],[.103,-.077,toast],[.092,0,elm],[.104,.042,honey],[.073,.061,toast]],13)
 }
 const line=-7.245;
 slab(g,C,2.133,line-.404,1.97,.13,1.167,.064,shade,toast,dark);
 g.box(C,2.399,line-.167,1.702,.422,.312,milk);
 for(let i=0;i<3;i++){
  const x=C+.537*(i-1),a=i===1?.041:0;
  g.box(x,2.396+a,line,.382,.379,.037,dark);
  g.box(x,2.388+a,line+.021,.327,.318,.023,shade);
  for(let j of [-1,1]){
   const d=part('小阁楼的叶窗 '+i+' '+j,false,(n,t)=>{
    const step=s.k>2?1:s.k===2&&i<s.lit?ease(.017,.459,t-s.at[i]):0;
    n.setPosition(x+.184*j,2.398+a,line+.046);n.setRotationFromEuler(0,(3+103*step)*j,0)
   });
   d.box(-j*.089,0,0,.181,.354,.033,moss);
   d.box(-j*.099,0,.023,.126,.274,.014,sage);
   d.ball(-j*.148,-.034,.056,.021,.021,.014,honey,7,5)
  }
  const lamp=part('小阁楼的光 '+i,false,(n,t)=>{
   n.active=s.k>2||s.k===2&&i<s.lit;
   if(!n.active)return;
   const k=s.k===2?ease(.04,.357,t-s.at[i]):1;
   n.setPosition(x,2.385+a,line+.04);n.setScale(k,k,k)
  });
  lamp.ball(0,0,0,.149,.148,.037,honey,13,7);
  lamp.ball(-.013,.004,.027,.106,.111,.024,0xfff9c6,12,6)
 }
 for(const j of [-1,1]){
  for(let i=0;i<5;i++){
   const z=-8.167+.242*i;
   const x=C+1.11*j;
   const p=(d,h)=>[C+(x-C)*d,2.924-.397*d+h,z];
   g.panel(p(0,0),p(1,0),[x,2.53,z+.278],[C,2.924,z+.278],i%2?elm:cinder,cinder);
   g.tube(p(.002,.013),p(1.018,0),.051,.057,i===4?flax:toast,8)
  }
  g.tube([C,2.911,-6.931],[C+j*1.096,2.504,-6.931],.047,.061,toast,9)
 }
 deskLight(part('窗前一盏蜂蜜灯'))
}
// Same turned timber case and soft milk glass when seen from below.
function deskLight(desk){
 const x=-3.384,z=-6.178;
 desk.turned(x,0,z,[[0,.001,dark],[.373,.006,shade],[.39,.042,elm],[.31,.144,toast],[.287,.219,dark],
  [.311,.273,flax],[.273,.296,dark],[0,.307,shade]],22);
 desk.ball(x,.584,z,.257,.41,.257,glaze(0xffcd69,0xfff4bf,0xd97b30,.19),18,11);
 desk.turned(x,.914,z,[[.185,-.118,elm],[.346,.041,toast],[.362,.079,flax],[.184,.091,elm],
  [.137,.224,dark],[.149,.247,toast],[0,.254,dark]],17);
 for(let d of [-1,1]){
  desk.tube([x+.268*d,.16,z],[x+.274*d,.928,z],.023,.024,shade,8);
  desk.tube([x+.274*d,.922,z],[x,1.502,z],.019,.018,dark,7)
 }
 // Three pencils sit on two notched supports in the outer well. They
 // never enter the playing surface or float over its deforming nap.
 for(const z of [-1.836,-.907]){
  desk.box(4.459,.001,z,.376,.038,.112,elm);
  for(let k=0;k<=3;k++)desk.box(4.459+(k-1.5)*.111,.034,z,.025,.031,.112,toast)
 }
 for(let j=0;j<3;j++){
  const t=j*.062,p=z=>[4.348+j*.111,.055,z+t];
  desk.tube(p(-2.079),p(-.694),.036,.036,mix(elm,moss,j*.36),10);
  desk.tube(p(-.694),p(-.588),.036,.013,milk,10);
  desk.tube(p(-.588),p(-.553),.013,.004,dark,8)
 }
}
const {bearing,local,turn,packed,add,blend}=M;
const terminal=bearing(1);
const stop=local(terminal.bottom),wheel=local(terminal.wheel),deg=180/PI;
// In the upstairs frame the wagon points down the hill (yaw = pi).
const original=i=>({p:add(stop,turn(packed(i).p,PI)),a:packed(i).a+PI});
const desk=[.963,.219,-5.751];
// The folded leaf lies flat on the desk, with the blossom on +Y. Carry
// the far fold up to the point of the upper bill. Once it closes, that
// fold must follow every nod, including while the player studies the win.
const fold=[0,.048,-.216];
function replyPose(s){
 const a=s.k===4?ease(.286,.971,s.final):0;
 if(!a)return {p:desk,yaw:(PI-.16)*deg,pitch:0,roll:0};
 const latch=ease(.653,.991,a),r=sin(PI*a);
 const pitch=61.3*ease(.048,.938,a);
 const h=pitch/deg;
 const contact=beak(s);
 const grip=[contact[0],contact[1]-fold[1]*cos(h)+fold[2]*sin(h),
  contact[2]-fold[2]*cos(h)-fold[1]*sin(h)];
 const p=blend(desk,grip,a);
 p[1]+=.449*r;p[2]+=.287*r;
 const away=1-ease(.07,.739,a);
 return {p:blend(p,grip,latch),pitch,yaw:(PI-.16)*away*deg,roll:11.7*r*away}
}
function perch(o){
 const {s,part}=o,wood=part('红鸟的回信槽');
 const [x,y,z]=desk;
 slab(wood,x,y-.157,z,1.316,.157,.725,.058,elm,flax,dark,.038);
 for(let d of [-1,1]){
  wood.box(x+.556*d,.054,z,.097,.112,.362,dark);
  wood.box(x+.602*d,y,z,.061,.132,.697,toast)
 }
 const cart=part('窗台收到的邮斗',false,n=>{
  n.active=!s.transit;n.setPosition(...stop);n.setRotationFromEuler(0,180,0)
 });
 mount(cart,M.trolley(),0,0,0,1);
 const rim=part('窗台收到的滚轮',false,n=>{
  n.active=!s.transit;n.setPosition(...wheel);n.setRotationFromEuler(terminal.spin*deg,180,0)
 });
 mount(rim,M.roller(),0,0,0,1);
 const other=part('另一封信',false,n=>{
  n.active=!s.transit;
  const a=original(0);n.setPosition(...a.p);n.setRotationFromEuler(0,a.a*deg,0)
 });
 mount(other,M.packet(0),0,0,0,1);
 const reply=part('带着花瓣的回信',false,n=>{
  n.active=!s.transit&&!s.sent;
  const v=replyPose(s);
  n.setPosition(...v.p);n.setRotationFromEuler(v.pitch,v.yaw,v.roll)
 });
 mount(reply,M.packet(1),0,0,0,1);
 for(let i=0;i<6;i++){
  const g=part('夹进信里的花瓣 '+i,false,n=>{
   const q=s.k===4&&!s.reduced?ease(.279+.037*i,.8+.029*i,s.final):0;
   n.active=q>0&&q<1;if(!n.active)return;
   const d=sin(PI*q);
   n.setPosition(x*(1-q)-.164*q+.786*sin(4.738*q+1.103*i)*d,y+.937*q+d*(.805+.613*cos(i)),z+.312*q+.563*cos(i+q*4.9)*d);
   n.setRotationFromEuler(486*q,68*i,27*i+207*q);
   n.setScale(d,d,d)
  });
  g.ball(0,0,0,.064,.021,.094,i%3?0xffda63:0xf48042,8,5)
 }
}
const beak=s=>{
 const h=s.chin/deg;
 const tip=.148+.616*cos(h)+.046*sin(h);
 return [C+sin(s.glance)*tip,B.rail[1]+.911+.113*s.nod-.046*cos(h)+.616*sin(h),B.rail[2]+.891*s.slide+cos(s.glance)*tip]
};
W.birdHouse=Object.freeze({loft,perch,original,desk,beak,replyPose,fold,stop,wheel,deskLight});
})(window.WindSpace);
