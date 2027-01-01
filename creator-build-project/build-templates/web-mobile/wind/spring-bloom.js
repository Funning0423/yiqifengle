/* Seed island. Its two dry shelves have the exact resting planes used
 * by the board freight animation. Water climbs the hollow petioles
 * a beat before the flowers unfold. The grown heads stay rooted. */
(function(W){
'use strict';
const {sin,cos,min,max,PI,sqrt,hypot,abs}=Math,T=2*PI;
const {Shape,clip,tint,mix,random}=W,{mount,ease,spray}=W.breakfast;
const R=W.springRock,{load}=W.nursery;
const wet=R.bowls[0].y,adobe=0xbb6841,rim=0xffeac3,twig=0x3c7955;
const a=1.164,b=-7.122;
const scale=1.093;
const lerp=(x,y,q)=>x+(y-x)*q;
const seat=(k,j)=>k===3?[a+.01,wet+.291,b+.01]:
 [a+(j?1:-1)*.538,wet+.291,b+(j?.014:-.079)];
function island(o){
 const {s,part}=o;
 const g=part('泉 · 种子的石洲');
 // Elliptic courses with a flat dry cap under both of the terracotta
 // pots. The irregular edge and its shadow sink under clear water.
 const rows=[
 [1.381,-.32,0x387267],[1.33,-.047,0x638d72],[1.282,.028,0x8aab75],
 [1.263,.105,0xc2cb8c],[1.221,.168,0xe2bc78],[1.207,.219,0xf4d699],
 [1.102,.273,0xffe5aa],[1.043,.291,rim],[.92,.291,0xf3dca6],
 [.56,.291,0xe5c396],[0,.291,0xe1c59e]];
 g.patch(71,rows.length-1,(u,v,i,j)=>{
  const angle=T*u,[size,h,stone]=rows[j];
  const raw=1-ease(0,7,j);
  const p=.061*sin(angle*6)+.037*sin(angle*13)+.064*cos(3*angle);
  const d=size+raw*p;
  // Stable in world coordinates, including the shared centre vertex.
  const w=.946+(.062*sin(angle+.1)+.033*sin(19*angle+v))*d*.746
    +.031*sin(9.483*d*cos(angle)+3.211*d*sin(angle));
  return [a+cos(angle)*d,wet+h+raw*.39*p,b+.737*sin(angle)*d,tint(stone,w)]
 });
 for(let j=0;j<7;j++){
  const x=a+.85*cos(PI*j/6),z=b-.519-.128*sin(j);
  for(let i=0;i<4;i++)spray(g,x,wet+.184,z,.213+.146*cos(i+j),i*2.313-j,.627+.451*sin(i),
    i%2?0x82ab4b:0xb9c95f,.56)
 }
 // A ripple floats the three corks to opposite sides of the islet,
 // clear of the high falls and the two incoming pots.
 for(let j=0;j<3;j++){
  const x=a+(j-1)*.544,[endX,endZ]=[[-.813,-7.596],[-.664,-6.815],[3.067,-6.812]][j];
  const tray=part('泉 · 漂走的小花托 '+j,false,(n,t)=>{
   const q=s.k>=3?1:s.k===2?ease(.116*j,.736+.116*j,s.handover):0;
   const arc=sin(PI*q),bob=s.reduced?0:sin(t*2.612+j*2.266)*q;
   n.setPosition(lerp(x,endX,q),wet+lerp(.287,.046,ease(.715,.982,q))+.168*arc+.017*bob,
     lerp(b,endZ,q)+(j?.153:-.167)*arc);
   n.setRotationFromEuler(0,(j-1)*91*q,4.23*bob)
  });
  tray.ball(0,0,0,.267,.073,.224,j===1?0xc57c44:0xe69f60,13,6);
  const stub=new Shape;W.nursery.sprout(stub,0,1);
  mount(tray,stub,0,.046,0,1.035,-.29+j*.917,1.36);
  tray.ball(-.108,.235,.168,.058,.057,.062,0xfff9c1,10,6)
 }
}
function freight(k,lane,x,y,z,u){
 const goal=seat(k,lane),q=ease(.038,.902,u),p=ease(.136,.933,u);
 const h=sin(PI*q),last=ease(.531,.972,u);
 const t=lerp(1,scale,last),swing=h*sin(PI*2*q);
 const f=[lerp(x,goal[0],p)+.683*swing,lerp(y,goal[1],q)+2.351*h,lerp(z,goal[2],p)-h*.132];
 return {pos:f,span:t,angle:8.812*swing}
}
// The tops of the two stems meet the petal sockets for every frame.
// The opening depth follows the same phase as the spreading corolla.
const length=[.942,1.336],lean=[-.217,.273];
function flower(o,i,at){
 const {s,part}=o;
 const [x,y,z]=at,foot=y+.328*scale;
 const pink=i?0xe36349:0xfffaf0;
 const h=length[i],dx=lean[i];
 const joint=t=>[dx*t*t,h*t,.114*sin(PI*t)];
 const bud=part('泉 · 新叶 '+i,false,(n,t,v)=>{
  const age=s.final,dwell=i?.133:0;
  const q=ease(.163+dwell,.49+dwell,age);
  n.active=s.k===4&&!!v?.docked?.[i]&&q>.003;
  if(n.active){n.setPosition(x,foot,z);n.setScale(q,q,q)}
 });
 let base=joint(0);
 for(let j=1;j<=9;j++){
  const b=joint(j/9);bud.tube(base,b,.0345-.001*j,.037-.001*j,j>6?0x8fb446:twig,9);base=b
 }
 for(let side of [-1,1]){
  const root=joint(side<0?.319:.511);
  for(let j=0;j<2;j++){
   const xz=j===0?.493:-.237;
   spray(bud,...root,.343-.091*side,side<0?PI-xz:xz,.612-.13*j,j?0x598f47:0x84aa46,side*.74)
  }
 }
 const corolla=part('泉 · 等风的花 '+i,false,(n,t,v)=>{
  const q=s.final,d=i?.133:0,r=ease(.163+d,.49+d,q);
  n.active=s.k===4&&!!v?.docked?.[i]&&r>.05;
  if(!n.active)return;
  const bloom=ease(.398+d,.713+d,q);
  const w=r*(.11+.89*bloom),half=r*(.817+.182*(1-bloom));
  n.setPosition(x+dx*r,foot+h*r,z);
  n.setRotationFromEuler(25.31+21*bloom,9*sin(q*5.27)*r,i?-19:23.531);
  n.setScale(w,half,w)
 });
 // Folded petals. Brighter hearts than tips, restrained against the
 // white travertine. Each petal is solid in the rotating camera.
 for(let j=0;j<10;j++){
  const theta=T*j/10,cs=cos(theta),sn=sin(theta);
  corolla.patch(12,10,(u,v)=>{
   const beta=T*u,arc=PI*v,t=.203-.192*cos(arc);
   const w=.092*sin(arc)*cos(beta),p=.025*sin(arc)*sin(beta);
   return [cs*t+w*sn,p+.085*sin(arc)+.015+.023*cs+w*.146,sn*t-w*cs,
    tint(mix(pink,i?0xffbd6e:0xf2d385,(1-v)**2),.903+.082*sin(beta)+.069*cos(theta))]
  })
 }
 corolla.ball(0,.064,0,.151,.118,.151,0xe99e2d,18,9);
 for(let j=0;j<8;j++)corolla.ball(.1*cos(T*j/8),.152,.1*sin(T*j/8),.031,.036,.032,0xffdf71,8,5)
}
function place(o){
 const {part,s}=o;
 island(o);
 const start=seat(3,0);
 const retained=(n,t,v,shadow)=>{
  n.active=s.k===4||s.k===3&&!!v?.docked?.[0];
  if(!n.active)return;
  const q=s.k===4?1:ease(.143,.914,s.handover);
  n.setPosition(lerp(start[0],a+.109,q),wet+(shadow?.294:.291+.184*sin(PI*q)),lerp(start[2],b-.449,q));
  const size=lerp(scale,.589,q);n.setScale(size,size,size);
  n.setRotationFromEuler(0,-.671*180/PI*q,0)
 };
 const small=part('泉 · 种袋下的阴影',true,(n,t,v)=>retained(n,t,v,true));
 small.fade(0,0,0,.341,.298,0x843a13,.421,26);
 const seed=part('泉 · 收好的种袋',false,(n,t,v)=>retained(n,t,v,false));
 mount(seed,load(true),0,0,0,1);
 for(let i=0;i<2;i++){
  const at=seat(4,i);
  const pad=part('泉 · 瓦盆下的阴影 '+i,true,(n,t,v)=>{n.active=s.k===4&&!!v?.docked?.[i]});
  pad.fade(at[0],at[1]+.003,at[2],.386,.313,0x843a13,.409,26);
  const object=part('泉 · 到达小洲的花种 '+i,false,(n,t,v)=>{
   n.active=s.k===4&&!!v?.docked?.[i];n.setPosition(...at)
  });
  mount(object,load(false),0,0,0,scale);
  flower(o,i,at)
 }
 s.freight=(n,u,lane,x,y,z)=>{
  const a=freight(s.k,lane,x,y,z,u);
  n.setPosition(...a.pos);n.setScale(a.span,a.span,a.span);
  n.setRotationFromEuler(0,0,a.angle);
  return [...a.pos,a.span]
 }
}
W.springBloom=Object.freeze({place,seat,scale,freight,length,lean});
})(window.WindSpace);
