/* The two landscapes share a post wire. Its tangent orients the
 * turned wooden rollers. The hanging seat is gravity-aligned. */
(function(W){
'use strict';
const {sin,cos,atan2,hypot,min,max,PI}=Math,T=2*PI;
const {mix,tint,Shape,clip}=W,{ease,slab,mount}=W.breakfast,H=W.flowerHill;
const pitch=[1.553,H.height(1.553,-6.911),-6.911];
const foot=[pitch[0],pitch[1]+2.637,pitch[2]],head=[6.017,7.425,-24.328];
const port=[2.74,2.293,-7.443],turn=(p,a)=>[p[0]*cos(a)+p[2]*sin(a),p[1],p[2]*cos(a)-p[0]*sin(a)];
const add=(p,q)=>p.map((x,i)=>x+q[i]),sub=(p,q)=>p.map((x,i)=>x-q[i]),line=(a,b,r)=>a+(b-a)*r;
const blend=(p,q,t)=>p.map((x,i)=>line(x,q[i],t));
const yaw=PI+atan2(head[0]-foot[0],foot[2]-head[2]);
const offset=sub(port,turn(head,yaw)),local=p=>add(offset,turn(p,yaw));
const away=p=>turn(sub(p,offset),-yaw),cartYaw=PI-yaw;
const span=hypot(head[0]-foot[0],head[2]-foot[2]),sag=.761;
const dark=0x58332a,wood=0xa4542a,cedar=0x337165,light=0xd68646;
const milk=0xffedbc,amber=0xffba3c,red=0xd54428,black=0x3c3330;
function track(t){
 const p=blend(foot,head,t);p[1]-=4*t*(1-t)*sag;
 return p
}
// Wire seats on both cheeks of the V-shaped groove. The carriage is
// travelling along local -Z, so the wheel rolls about negative X.
// Arc length of the parabola, corrected for the curved axle path.
const flank=.7,wireRadius=.016,groove=.112;
const rise=hypot(1,flank),clearance=groove+wireRadius*rise;
const radius=groove+wireRadius*flank*flank/rise;
const slope0=(head[1]-foot[1]-4*sag)/span,delta=8*sag/span;
const primitive=v=>(v*hypot(v,1)+Math.asinh(v))*.5;
const integral0=primitive(slope0),angle0=atan2(slope0,1);
function bearing(t){
 const m=slope0+delta*t,angle=atan2(m,1),p=track(t);
 const wheel=add(p,turn([0,clearance*cos(angle),clearance*sin(angle)],cartYaw));
 const bottom=add(wheel,[0,-1.121,0]);
 const arc=span*(primitive(m)-integral0)/delta;
 return {p,wheel,bottom,angle,spin:(clearance*(angle-angle0)-arc)/radius}
}
function trolley(){
 const g=new Shape;
 slab(g,0,0,0,1.263,.077,.883,.073,dark,light,dark);
 for(let j=0;j<2;j++){
  const s=j?1:-1;
  g.box(s*.573,.434,0,.057,.884,.107,wood);
  g.box(s*.578,.247,0,.083,.307,.877,light);
  g.box(0,.153,s*.392,1.219,.219,.089,wood);
  g.box(0,.257,s*.393,1.231,.036,.099,amber);
  g.tube([s*.577,.862,0],[s*.081,1.1,0],.036,.038,dark,8);
  g.ball(s*.577,.852,.063,.057,.057,.038,amber,9,5);
  // A swallowtail end at each side. No closed front panel hides the mail.
  for(const d of [-1,1]){
   g.panel([s*.627,.364,.421*d],[s*.627,.481,.463*d],[s*.627,.371,0],[s*.627,.251,0],cedar)
  }
 }
 g.tube([-.186,1.121,0],[.186,1.121,0],.035,.035,black,9);
 return g
}
function roller(){
 const g=new Shape;
 const rows=[[-.085,.033,black],[-.084,.086,dark],[-.08,.143,light],[-.052,.156,amber],
  [-.03,.133,wood],[0,.112,black],[.029,.133,wood],[.053,.156,amber],[.079,.143,light],[.086,.085,dark],[.086,.031,black]];
 g.patch(24,rows.length-1,(u,v,i,j)=>{
  const [x,r,c]=rows[j];return [x,r*cos(u*T),r*sin(u*T),tint(c,.934+.163*cos(u*T))]
 });
 for(let j=0;j<2;j++)g.ball(j?.087:-.087,.071,0,.011,.024,.024,amber,7,5);
 return g
}
function packet(i=0,finish){
 const g=new Shape,base=i?0x9dbb59:0xbace75;
 // Fold a glossy leaf across a white letter without introducing a word.
 slab(g,0,0,0,.67,.051,.453,.047,0x537448,base,0x375544,.016,4);
 slab(g,0,.043,0,.601,.019,.397,.031,milk,0xfffcdb,0xb79861,.008,4);
 for(let j of [-1,1]){
  g.patch(9,7,(u,v)=>{
   const x=.337*j*(1-u),z=-.196+(v*.389)*(1-.341*u)-.013*u;
   return [x,.064+.046*sin(PI*u)+.026*u+.021*(i?1:-1)*j*u,z,
    mix(0x468451,base,.167+.633*u+.167*v)]
  });
  g.tube([j*.278,.083,-.118],[0,finish?.117:.128,.043],.007,.008,0xf3df8e,5)
 }
 const seal=new Shape;
 if(finish)finish(seal);else H.petal(seal,0,.119,.051,.113,5,0xff7137,red,.53);
 mount(g,seal,0,0,0,1);
 return g
}
function packed(i){
 return {p:[i?.16:-.169,.084+i*.139,i?-.036:.017],a:i?.248:-.126}
}
function full(){
 const g=trolley();
 for(let i=0;i<2;i++){
  const {p,a}=packed(i);mount(g,packet(i),...p,1,a)
 }
 return g
}
const first=-.038,last=1.054;
function wire(o,upstairs){
 farEnd(o,upstairs);
 const g=o.part(upstairs?'报时屋 · 伸出窗的索道':'花钟 · 寄往林间的花信');
 const map=upstairs?local:p=>p;
 // Project the real arc onto both sides of the hill. A 32 mm cable
 // otherwise stamps individual shadow dots 172 mm apart in the distance.
 const end=map(track(last));
 let a=map(track(first));
 g.noSolar=true;
 o.s.sunWire={a,end,fall:4*sag*(last-first)**2,radius:wireRadius};
 for(let i=1;i<=67;i++){
  const b=map(track(first+(last-first)*i/67));
  g.tube(a,b,wireRadius,wireRadius,black,9);a=b
 }
}
function load(i,one){
 return packet(one||i?1:0)
}
function settle(i,one){
 const t=bearing(0);
 // The very first letter retires in the little shelf at the foot of
 // the post. Both subsequent letters are picked up by the same cart.
 const {p,a}=one?{p:[0,.086,.018],a:.047}:packed(i);
 return {p:add(t.bottom,turn(p,cartYaw)),a:a+cartYaw}
}
function mooring(o,upstairs){
 // The wire ends at a fixed ferrule, clear of the carriage and wheel.
 const g=o.part(upstairs?'报时屋 · 桁架下的绳头':'花钟 · 缆绳挂钩');
 const eye=track(upstairs?last:first);
 const [x,y,z]=upstairs?local(eye):eye;
 g.ball(x,y,z,.054,.058,.061,amber,11,7);
 if(upstairs){
  g.box(3.591,2.986,-6.541,1.816,.121,.174,dark);
  g.box(4.307,2.979,-7.453,.133,.151,1.984,wood);
  g.tube([4.342,3.035,-6.54],[4.097,3.525,-8.22],.063,.081,dark,8);
  g.tube([x,y,z],[2.772,3.035,-6.541],.036,.057,black,9)
 }else{
  const a=add(foot,turn([0,.468,0],cartYaw));
  g.tube(a,[x,foot[1]+.446,z],.089,.074,wood,8);
  g.tube([x,foot[1]+.457,z],[x,y,z],.043,.031,black,8)
 }
}
const rack=[pitch[0]+.167,pitch[1]+.696,pitch[2]+.18];
function postFoot(post){
 slab(post,pitch[0],pitch[1]-.208,pitch[2],1.794,.507,1.412,.091,wood,light,dark);
 // Align the whole yoke perpendicular to the slope. An axis-aligned
 // post used to clip one side of the cart as it left the rack.
 const bent=new Shape;
 for(const d of [-1,1]){
  bent.box(d*.768,-2.987,0,.109,1.628,.164,dark);
  bent.box(d*.768,-1.002,0,.119,2.959,.144,wood);
  bent.tube([d*.754,.218,0],[d*.508,.435,0],.043,.047,light,8);
  bent.box(d*.768,.36,0,.151,.041,.187,amber)
 }
 bent.box(0,.462,0,1.766,.126,.251,wood);
 mount(post,bent,...foot,1,cartYaw);
 slab(post,rack[0],rack[1]-.129,rack[2],1.087,.129,.819,.028,dark,light,wood)
}
// A look back through the window sees the same fixed abutment at
// the lower end. Only one cart ever rides the shared strand.
function farEnd(o,above){
 const other=new Shape;
 mooring({part:()=>other},!above);
 if(above)postFoot(other);
 const node=o.part(above?'报时屋 · 朝花钟的索架':'花钟 · 望进钟屋的桁架');
 if(above)mount(node,other,...offset,1,yaw);
 else mount(node,other,...away([0,0,0]),1,-yaw)
}
function launch(o){
 const {s,part}=o;
 const post=part('花钟 · 绞盘底下的木格');
 postFoot(post);
 mooring(o,false);
 const base=bearing(0),appear=n=>{n.active=!s.postaway};
 const paint=part('花钟 · 窗前的燕尾邮斗',false,n=>{
  appear(n);n.setPosition(...base.bottom);n.setRotationFromEuler(0,cartYaw*180/PI,0)
 });
 mount(paint,trolley(),0,0,0,1);
 const axle=part('花钟 · 绕索的滑轮',false,n=>{
  appear(n);n.setPosition(...base.wheel);n.setRotationFromEuler(0,cartYaw*180/PI,0)
 });
 mount(axle,roller(),0,0,0,1);
 const archive=part('花钟 · 第一封信',false,(n,t,v)=>{
  n.active=s.k===4||s.k===3&&!!v?.docked?.[0];
  if(!n.active)return;
  const u=s.k===4?1:ease(.024,.97,s.handover||0),a=settle(0,true);
  const p=blend(a.p,rack,u);
  p[2]+=.736*sin(PI*u);p[1]+=.047*sin(PI*u);
  n.setPosition(...p);n.setRotationFromEuler(-37*sin(PI*u),line(a.a,.236,u)*180/PI,0)
 });
 mount(archive,packet(1),0,0,0,1);
 for(let j=0;j<2;j++){
  const letter=part('花钟 · 摆上邮斗的花信 '+j,false,(n,t,v)=>{
   n.active=s.k===4&&!!v?.docked?.[j]&&!s.postaway;
   const a=settle(j,false);n.setPosition(...a.p);n.setRotationFromEuler(0,a.a*180/PI,0)
  });
  mount(letter,packet(j),0,0,0,1)
 }
 s.freight=(node,u,lane,x,y,z)=>{
  const a=settle(lane,s.k===3);
  const t=ease(.042,.949,u),g=sin(PI*t);
  const p=blend([x,y,z],a.p,t);
  p[0]+=(lane?.328:-.281)*g;p[1]+=1.793*g;p[2]+=.319*g;
  node.setPosition(...p);node.setScale(1,1,1);node.setRotationFromEuler(.634*180/PI*g,t*a.a*180/PI,11.6*g);
  return [...p,1]
 }
 wire(o,false)
}
W.hourMail=Object.freeze({track,foot,head,span,clearance,radius,yaw,cartYaw,local,away,offset,port,pitch,bearing,packet,packed,first,last,mooring,
 launch,roller,trolley,full,wire,load,settle,add,sub,blend,turn});
})(window.WindSpace);
