/* A continuous shot with a local, movable frame. The traveller is a real
 * world node and keeps its transform, materials and animation across the
 * terrain swap. Its lifetime belongs to the crossing, never to either map.
 * There is one foreground camera and one chapter clock throughout. */
(function(W){
'use strict';
const {Shape,createNode,tint,mix,clip,smooth,random}=W;
const {PI,cos,sin,hypot,sqrt,atan2,asin,abs,min,max,floor}=Math;
const T=PI*2,D=180/PI,ease=(a,b,u)=>smooth((u-a)/(b-a)),line=(a,b,t)=>a+(b-a)*t;
const blend=(p,q,t)=>[line(p[0],q[0],t),line(p[1],q[1],t),line(p[2],q[2],t)];
const plus=(p,q)=>[p[0]+q[0],p[1]+q[1],p[2]+q[2]];
const minus=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]];
const turn=(p,y)=>[p[0]*cos(y)+p[2]*sin(y),p[1],p[2]*cos(y)-p[0]*sin(y)];
const v3=p=>[p.x,p.y,p.z];
const cubic=(p,q,r,s,u)=>{
 const a=blend(p,q,u),b=blend(q,r,u),c=blend(r,s,u);
 return blend(blend(a,b,u),blend(b,c,u),u)
};
function seat(view){
 const e=v3(view.eye.worldPosition),v=v3(view.eye.forward);
 return {eye:e,focus:plus(e,v.map(x=>x*view.distance)),fov:view.cam.fov}
}
function shoot(view,pos,aim,fov,up){
 const {eye,cam,cc,state}=view;
 eye.setPosition(...pos);eye.lookAt(new cc.Vec3(...aim),up?new cc.Vec3(...up):undefined);cam.fov=fov;
 const dir=minus(aim,pos);
 state.viewPitch=-asin(clip(dir[1]/max(.01,hypot(...dir)),-1,1))*D;
 const s=view.art.summer;
 if(s?.pastry)s.windowEye=pos[0];
 if(view.rain||view.reflection){
  const p=new cc.Vec3(...aim);
  (view.rain||view.reflection).show(...pos,fov,p,state.viewPitch)
 }
 cam.camera?.update(true)
}
const chocolate=0x75432d,walnut=0xab6441,wheat=0xeead59,bark=0x61372c;
const milk=0xffedc5,duck=0x357471,aqua=0x77b3a1,sun=0xfbc456,vermilion=0xc6583a;
const copper=0xce8445;
class Bridge{
 constructor(view,to,plan){
  const {cc}=view;
  this.cc=cc;this.from=view.key;this.to=to;
  this.plan=plan;this.leg='boarding';this.u=0;this.fast=false;
  this.root=createNode(cc,cc.director.getScene(),'Wind·Crossing');
  this.own=[];this.solid=this.keep(W.paint(cc));this.clear=this.keep(W.paint(cc,true));
  this.anchor=[0,0,0];this.yaw=0
 }
 keep(x){this.own.push(x);return x}
 node(name,parent=this.root){return createNode(this.cc,parent,'Wind·'+name)}
 model(name,g,parent=this.root,transparent=false){
  if(!g.positions.length||g.positions.length>196605)throw Error('换乘物件网格超限 '+name);
  const n=this.node(name,parent),r=n.addComponent(this.cc.MeshRenderer);
  r.mesh=this.keep(this.cc.utils.createMesh(g,undefined,{calculateBounds:true}));
  r.setSharedMaterial(transparent?this.clear:this.solid,0);
  return n
 }
 bind(o,y){
  this.anchor=o;this.yaw=y;
  this.root.setPosition(...o);this.root.setRotationFromEuler(0,y*D,0)
 }
 world(p){return plus(this.anchor,turn(p,this.yaw))}
 local(p){return turn(minus(p,this.anchor),-this.yaw)}
 frame(v,pos,aim,fov){shoot(v,this.world(pos),this.world(aim),fov)}
 skip(){
  this.fast=true;
  if(this.pending?.start!=null)this.pending.start-=500
 }
 async move(v,leg,length,pose){
  this.leg=leg;this.view=v;
  if(v.reduced||this.fast){this.u=1;pose(1);return}
  const job=v.tween(length,t=>{
   this.u=t;pose(t);
   if(this.luggage&&t>.079&&t<.946&&!this.fast&&!v.reduced&&this.luggage.next().done)
    this.luggage=null
  });
  this.pending=v.pending;
  try{if(!await job)throw Error('旅途中的镜头已退出')}
  finally{this.pending=null}
 }
 note(){
  return {from:this.from,to:this.to,plan:this.plan,leg:this.leg,u:this.u,prep:this.prep}
 }
 dispose(){
  this.luggage?.return?.();this.luggage=null;
  if(!this.root)return;
  const g=this.root;this.root=null;this.pending=null;this.view=null;
  g.active=false;g.destroy();
  const rows=this.own.splice(0).reverse();
  const clean=()=>{for(const r of rows)if(r&&r.isValid!==false)r.destroy?.()};
  const c=this.cc;
  if(c.director.getScene())c.director.once(c.Director.EVENT_AFTER_DRAW,clean);else clean()
 }
}


// Pâtisserie. An overhead runner turns the corner above the far end
// of the bench, then runs straight through the pass to the cart.
// Cabinet +Z faces the kneading board; the road is on its -Z side.
const kitchen=[9.481,0,-5.363],sideEye=[0,3.628,7.337],sideAim=[0,3.064,1.004];
const size=.866,lintel=5.068,hinge=2.074,handle=1.436*size;
const loafStart=[-4.426,.354,7.653],loafWait=[0,2.408,2.071];
const ovenRun=q=>cubic(loafStart,[-1.277,0,7.653],[0,0,5.267],loafWait,q);
const brass=0xd9a054,shadow=0x384b40;
function passThrough(){
 const g=new Shape,left=new Shape,right=new Shape;
 const panels=[left,right];
 const cream=0xf4c998,jade=0x458479,span=2.7;
 g.box(0,.638,1.035,span*2,1.124,.348,cream);
 g.box(0,1.182,1.22,4.948,.197,.652,walnut);
 g.box(0,1.277,1.229,5.023,.044,.68,wheat);
 g.box(0,5.967,1.043,span*2,1.044,.37,cream);
 g.box(0,5.636,1.072,4.923,.153,.52,chocolate);
 g.box(0,5.718,1.103,5.08,.152,.66,walnut);
 g.box(0,5.473,1.181,4.378,.174,.228,duck);
 for(const i of [-1,1]){
  const a=i*hinge;
  g.box(i*2.37,3.465,1.081,.622,4.498,.324,cream);
  g.box(i*2.155,3.397,1.214,.192,4.254,.474,chocolate);
  g.box(i*2.268,3.397,1.436,.114,4.254,.122,walnut);
  g.box(i*2.164,3.4,1.483,.144,4.212,.08,wheat);
  const h=panels[(i+1)/2],x=-a*.5;
  h.box(x,0,-.034,hinge+.009,4.105,.178,0x285953);
  // Under each louvre a recessed shadow, on the top edge a sliver of light.
  for(let k=0;k<13;k++){
   const y=-1.806+.278*k,v=k===12?.784:1;
   const X=x-.873,R=x+.873;
   const shade=.92+.065*cos(.874*k)+.142*sin(PI*k/12);
   h.panel([X,y,.221],[R,y,.221],[R,y+.271,.047],[X,y+.271,.047],
      tint(0x78b7a2,shade*v),tint(0x448480,shade*v));
   h.box(x,y-.021,.15,1.752,.056,.177,0x336f68);
   h.box(x,y+.007,.216,1.752,.018,.045,0xbbdcb2);
   h.box(x,y+.082,-.147,1.82,.103,.082,0x548d80)
  }
  for(const s of [-1,1]){
   h.box(x+.941*s,0,.103,.169,4.07,.298,jade);
   h.box(x+.92*s,0,.254,.02,4.025,.024,0x96c4a8);
   h.box(x,s*1.931,.122,1.811,.208,.284,0x5f9e89);
   h.box(x,s*1.92,-.148,2.047,.21,.132,duck);
   h.box(-i*.295,s*1.575,.25,.61,.106,.069,shadow);
   h.ball(-i*.51,s*1.575,.29,.048,.048,.033,brass,8,5);
   g.tube([a,3.331+1.574*s-.192,1.316],[a,3.331+1.574*s+.192,1.316],.067,.067,shadow,12)
  }
  const X=-i*(hinge-.144);
  h.tube([X,-.057,.222],[X,-.057,.333],.1,.06,shadow,13);
  h.ball(X,-.057,.342,.081,.081,.058,brass,13,8);
 }
 return {g,panels}
}
function indoorTrack(){
 const g=new Shape;
 for(let j=0;j<33;j++){
  const a=ovenRun(j/33),b=ovenRun((j+1)/33);
  for(const [y,r,t] of [[0,.043,chocolate],[.024,.034,brass]]){
   g.tube([a[0],lintel+y,a[2]],[b[0],lintel+y,b[2]],r,r,t,7)
  }
  if(j===0||j===12||j===25){
   g.tube([a[0],lintel,a[2]],[a[0],8.37,a[2]],.032,.035,walnut,7);
   g.ball(a[0],lintel+.021,a[2],.076,.071,.076,brass,8,6)
  }
 }
 for(const [y,r,t] of [[0,.043,chocolate],[.024,.034,brass]])
  g.tube([0,lintel+y,loafWait[2]],[0,lintel+y,1.13],r,r,t,7);
 return g
}
function outdoorTrack(){
 const g=new Shape;
 for(const [y,r,t] of [[0,.043,chocolate],[.024,.034,brass]])
  g.tube([0,lintel+y,1.13],[0,lintel+y,-12.213],r,r,t,7);
 g.box(0,5.823,-5.675,.189,.192,14.141,walnut);
 g.box(0,5.941,-5.675,.197,.061,14.141,wheat);
 for(let j=0;j<6;j++){
  const z=-.166-2.384*j;
  g.tube([0,5.838,z],[0,lintel,z],.032,.028,brass,7)
 }
 g.tube([0,8.362,.916],[0,5.883,-12.333],.057,.041,bark,8);
 return g
}
W.bakeLink=o=>{
 if(o.k!==4)return;
 const {g,panels}=passThrough(),track=indoorTrack();
 for(const i of [-1,1])W.breakfast.mount(g,panels[(i+1)/2],i*hinge,3.343,1.145,1);
 W.breakfast.mount(g,track,0,0,0,1);
 const face=o.part('面包房 · 传送窗与弧轨',false,n=>{n.active=(o.s.windowEye||0)<7.041&&!o.s.giftMoving});
 W.breakfast.mount(face,g,...kitchen,1,-PI*.5);
 face.parcel=true
};
function transfer(view,hidden){
 const s=view.art.summer;
 s.giftMoving=hidden;
 for(const n of s.parcels||[])n.active=!hidden
}
function wagonBase(l){
 const a=l/28.94;
 return [28.94*(1-cos(a)),0,-28.94*sin(a)]
}
const stop=-18.866;
const platform=(l,p)=>plus(wagonBase(l),turn(p,-l/28.94));

class BreakfastRelay extends Bridge{
 constructor(v,to){
  super(v,to,'bakery-hoist');
  try{
   this.bind(kitchen,-PI*.5);
   const h=passThrough(),floor=this.cabinet=this.node('面包房 · 传送窗');
   this.model('青石窗台',h.g,floor);
   this.model('滑轨',indoorTrack(),floor);
   this.arms=h.panels.map((g,i)=>{
    const n=this.model('百叶窗 '+i,g,floor);
    n.setPosition((i*2-1)*hinge,3.343,1.145);
    return n
   });
   const load=new Shape;
   W.breakfast.wicket(load);
   this.basket=this.model('随车早餐 · 蓝结面包篮',load);
   this.basket.setScale(size,size,size);
   const sling=this.sling=this.node('传送窗 · 铜绞盘');
   const bar=new Shape,reel=new Shape;
   for(const side of [-1,1]){
    bar.tube([0,0,.115*side],[0,-.334,.087*side],.038,.041,walnut,7);
    bar.tube([0,-.334,.087*side],[0,-.367,0],.042,.041,brass,7);
    bar.ball(0,0,.136*side,.066,.062,.041,brass,9,6)
   }
   bar.tube([0,0,-.144],[0,0,.144],.041,.041,bark,7);
   this.model('夹片',bar,sling);
   for(const side of [-1,1]){
    reel.tube([0,0,.06*side],[0,0,.09*side],.185,.177,brass,21);
    for(let j=0;j<5;j++){
     const a=T*j/5;
     reel.tube([0,0,.061*side],[.163*cos(a),.163*sin(a),.061*side],.028,.025,walnut,6)
    }
   }
   reel.tube([0,0,-.06],[0,0,.06],.131,.131,bark,18);
   this.runner=this.model('行轮',reel,sling);
   const cord=new Shape;
   cord.tube([0,0,0],[0,1,0],.019,.019,0xb57234,8);
   this.cord=this.model('吊索',cord);
   const hook=new Shape;
   hook.patch(26,7,(u,v)=>{
    const a=1.221+4.991*u,r=.135+.026*sin(T*v);
    return [.025*cos(T*v),r*sin(a),r*cos(a),tint(brass,.935+.177*cos(a+.96)+.107*cos(v*T))]
   });
   hook.tube([0,.129,.045],[0,.19,0],.032,.028,walnut,8);
   hook.ball(0,.187,0,.052,.052,.052,brass,9,6);
   this.hook=this.model('弯钩',hook);
   this.bearing=0;this.load(loafStart,90,0,0,0)
  }catch(e){this.dispose();throw e}
 }
 load(pos,yaw,tilt,roll,release){
  const [x,y,z]=pos,q=yaw/D,dy=handle;
  // Pivot about the top of the handle. The hook continues upwards
  // without the grocery load as soon as the liner touches the deck.
  const c=cos(tilt/D),s=sin(tilt/D),dx=s*dy;
  this.basket.setPosition(x+dx*cos(q),y+(1-c)*dy,z-dx*sin(q));
  this.basket.setRotationFromEuler(0,yaw,tilt);
  const clear=ease(.112,.462,release);
  const hookY=line(y+dy+.066-.121*ease(0,.183,release),lintel-.621,ease(.399,1,release));
  const u=x-.053*sin(q)-.221*clear*sin(q),w=z-.053*cos(q)-.221*clear*cos(q);
  this.hook.setPosition(u,hookY,w);
  this.hook.setRotationFromEuler(0,yaw,-15*sin(PI*release));
  this.sling.setPosition(u,lintel+.139,w);
  this.sling.setRotationFromEuler(0,this.bearing,0);
  this.runner.setRotationFromEuler(0,0,-roll*D/.131);
  this.cord.setPosition(u,hookY+.175,w);
  this.cord.setScale(1,lintel-.219-hookY-.175,1);
  if(this.mark){this.mark.setPosition(x,-.039,z);this.mark.active=z< -8.394}
  this.cargo=[...pos,yaw,release]
 }
 note(){return {...super.note(),cargo:this.cargo,road:this.road??null}}
 async depart(v){
  const a=seat(v),eye=this.local(a.eye),aim=this.local(a.focus);
  const a0=atan2(eye[0]-loafStart[0],eye[2]-loafStart[2]);
  const r0=hypot(eye[0]-loafStart[0],eye[2]-loafStart[2]);
  transfer(v,true);
  let heard=false;
  await this.move(v,'lift',3160,u=>{
   const lift=ease(.084,.517,u),ride=ease(.331,.958,u);
   const p=ovenRun(ride);
   p[1]=line(.354,2.408,lift)+.061*sin(PI*ride);
   const q=ease(0,.941,u),j=ease(.61,1,u);
   const theta=a0*(1-ease(.231,.928,u)),r=line(r0,6.193,ease(0,.717,u))-.927*j;
   const lens=[p[0]+r*sin(theta),line(eye[1],sideEye[1],q)-.528*sin(PI*q),p[2]+r*cos(theta)];
   const subject=blend(blend(aim,plus(p,[0,.705,0]),ease(.001,.569,u)),sideAim,ease(.652,1,u));
   this.bearing=90*ride;
   this.load(p,90*(1-ease(.242,.864,u)),3.12*sin(ride*T)*sin(PI*ride),8.24*ride,0);
   this.frame(v,lens,subject,line(line(a.fov,48.681,q),47.56,j));
   if(!heard&&lift>.094){heard=true;window.__windHost?.sceneAccent?.('bakehouse',.189)}
  })
 }
 async arrive(v){
  const s=v.art.summer,base=seat(v);
  this.bind(platform(stop,[9.316,0,-5.851]),PI*.5-stop/28.94);
  this.model('檐下的横臂',outdoorTrack(),this.cabinet);
  const stain=new Shape;
  stain.fade(0,0,0,.733,1.108,0x4b352a,.781);
  this.mark=this.model('篮底投影',stain,this.root,true);
  this.mark.active=false;
  const axles=v.moving.filter(t=>t.n.name.startsWith('Wind·木轮 · '));
  const move=l=>{
   this.road=s.inbound=s.ride=l;s.cartFrame(v.hullRoot);
   for(const {n,run} of axles)run(n,v.clock,v.state)
  };
  move(stop);transfer(v,true);
  const saddle=[-5.114,2.778,-10.396],end=[0,.681,-11.812];
  let opened=false,heard=false;
  await this.move(v,'shutters',3340,u=>{
   this.arms.forEach((n,i)=>n.setRotationFromEuler(0,(1-i*2)*111*ease(.013+.044*i,.266+.024*i,u),0));
   const ride=ease(.144,.721,u),yaw=-90*ease(.369,.794,u);
   const fall=ease(.625,.843,u),off=ease(.846,1,u);
   const slide=line(loafWait[2],-11.812,ride);
   const bottom=line(2.408,-.048,fall)+.048*sin(PI*ride);
   this.bearing=90;
   this.load([0,bottom,slide],yaw,2.71*sin(ride*T)*sin(PI*ride),8.24+13.883*ride,off);
   if(!opened&&u>.067){opened=true;window.__windHost?.sceneAccent?.('flowercart',-.226)}
   if(!heard&&off>.002){heard=true;window.__windHost?.sceneAccent?.('flowercart',.15)}
   const look=blend(sideAim,[0,bottom+.742,slide-.747*(1-ease(.308,.611,u))],ease(.004,.166,u));
   const t=ease(.157,1,u),lens=blend(sideEye,[0,3.901,saddle[2]],ease(.17,.943,u));
   lens[0]=saddle[0]*ease(.508,.936,u);
   lens[1]=line(lens[1],saddle[1],t);
   this.frame(v,lens,blend(look,end,ease(.693,1,u)),47.56+5.41*t)
  });
  // The clamps are free only once the basket has actually reached
  // its seat. The same local coordinates are used on the moving car.
  transfer(v,false);
  const start=this.world(saddle),focus=this.world(end);
  this.basket.active=this.mark.active=false;
  const p=minus(start,focus),q=turn(p,stop/28.94);
  const head=atan2(q[0],q[2]),targetYaw=atan2(base.eye[0]-base.focus[0],base.eye[2]-base.focus[2]);
  const gap=hypot(q[0],q[2]),targetGap=hypot(base.eye[0]-base.focus[0],base.eye[2]-base.focus[2]);
  await this.move(v,'bend',3140,u=>{
   const a=smooth(u),truck=stop*(1-ease(.069,1,u)),rise=ease(0,.985,u);
   move(truck);
   const target=platform(truck,blend([-2.496,.681,-5.851],base.focus,ease(.042,1,u)));
   const pan=line(head,targetYaw,ease(.016,.832,u));
   const d=line(gap,targetGap,rise),h=line(q[1],base.eye[1]-base.focus[1],rise)+1.352*sin(PI*a);
   const aim=plus(target,turn([d*sin(pan),h,d*cos(pan)],-truck/28.94));
   shoot(v,aim,target,line(52.97,base.fov,rise));
   if(u>.23)this.root.active=false
  });
  s.inbound=null;this.basket.active=false;v.setLens(0)
 }
}

W.JourneyBridge={Bridge,seat,shoot};

// One set-down point per parcel. Leave reservations in the scenery
// until the corresponding, playable delivery starts. Reloads get only
// the pieces in the saved board, not another arrival.
// The van hands its parcels to the wooden wing beside the apron.
 // Every support stands on a full board, outside the playable crop.
const quay=[-6.741,.169,-4.419],station=[6.626,.368,4.058];
function rack(stationStop){
 return stationStop?[station,[station[0]-1.857,station[1],station[2]],[station[0]+1.857,station[1],station[2]]]:[quay,[quay[0]-.997,quay[1],quay[2]],[quay[0]+.997,quay[1],quay[2]]]
}
function receiving(o,rail){
 const {part,k,s}=o,slots=rack(rail),{slab,mount}=W.breakfast;
 const base=part(rail?'候车处 · 旅舍的木架':'码头 · 候船的行李架');
 for(const [j,p] of slots.entries()){
  const [x,y,z]=p;
  slab(base,x,.01,z,.823,y-.012,.734,.106,0x704131,0xba7750,0xecbd79,.038,4);
  if(!j)base.turned(x,y,z,[[.19,.002,duck],[.214,.102,duck],[.226,.154,wheat],[.191,.154,milk],[.157,.011,chocolate]],16);
  else for(const u of [-1,1])base.box(x+u*.304,y+.023,z,.054,.056,.683,duck);
  const due=j?4:3;
  if(k>=due)continue;
  const item=part(j?'旅箱 · 下一班船 '+j:'雏菊 · 下一班'+(rail?'车':'船'),false,n=>{
   n.active=!!(rail&&j)||!s.pickup;
   n.setPosition(...p)
  });
  mount(item,W.bridgeCargo(!j),0,0,0,1)
 }
 // During the opening descent the real cart tokens start where the
 // camera just left the parcels. Never replay an already travelled lane.
 s.receive=(v,t,f)=>{
  if(k<3||v.turn||v.status!=='playing')return false;
  const lane=(v.postRoutes?.length?v.postRoutes:[v.postRoute]).findIndex(a=>a?.[0]===f.i);
  if(lane<0)return false;
  const [x,y,z]=slots[k===3?0:lane+1],q=ease(.185+.095*lane,.807+.076*lane,t);
  const m=rail?k===3?.658:.858:k===3?.657:.864;
  const a=line(1/m,1,ease(.11,.81,q)),up=sin(PI*q);
  f.n.setPosition(line(x,f.x,q),line(y,f.y,q)+up*(.911-.24*lane),line(z,f.z,q));
  f.n.setRotationFromEuler(-5*up,8*up,up*(lane?6:-6));f.n.setScale(a,a,a);return true
 }
}
W.rackAtStop=receiving;

// A parcel carrier runs up the cliff. Its two copper pulleys stay on
// the same guide wire. Watch the tied flower over the low front lip.
// Under the eaves the cream pine back of the actual car fills the lens.
const basePosy=[.186,2.774,.313];

const eyeLift=[0,.728,2.512],aimLift=[0,.72,0],glass=29.513;
function carriage(){
 const g=new Shape,{slab}=W.breakfast;
 const pine=0xe5b97e,shade=0xb87e45,ivory=0xffe8bc;
 g.box(0,.831,-.642,2.416,1.963,.123,0xc58d55);
 for(let i=0;i<7;i++){
  const y=-.023+.285*i,c=mix(pine,ivory,.811+.078*cos(3.986*i));
  g.box(0,y,-.577,2.375,.282,.029,c);
  g.box(0,y-.137,-.558,2.363,.006,.007,tint(c,.967))
 }
 for(const d of [-1,1]){
  g.box(d*1.144,.866,-.053,.119,1.757,1.343,duck);
  g.box(d*1.148,.821,.581,.143,1.787,.144,0x37766d);
  for(let i=0;i<2;i++)g.ball(d*1.134,.294+i*1.163,.677,.064,.064,.047,wheat,10,6)
 }
 slab(g,0,1.711,0,2.687,.187,1.684,.24,duck,0x478f7e,0x2b5555);
 g.box(0,1.644,-.031,2.39,.057,1.431,shade);
 for(let i=0;i<3;i++)g.box(0,1.741+i*.043,.788,2.117,.032,.013,i===1?0xd56137:ivory);
 // Pin the suspension to the roof. The joint stays centred even when
 // the two rollers take different heights on the uphill cable.
 g.turned(0,1.847,0,[[.176,0,duck],[.176,.044,duck],[.092,.044,wheat],[.079,.131,copper]],14);
 g.tube([0,1.968,-.092],[0,1.968,.092],.069,.069,duck,10);
 // A low cradle descends around the stems.
 for(let side of [-1,1]){
  g.box(side*.969,-.076,.017,.497,.153,1.375,duck);
  g.box(side*.876,.018,.546,.568,.114,.12,pine);
  g.tube([0,1.968,0],[side*.616,2.421,0],.039,.031,0x335e65,8)
 }
 return g
}
function span(g,p,q,r,c){
 const n=minus(q,p);if(hypot(...n)>.0001)g.tube(p,q,r,r,c,9)
}
function fit(n,p,q){
 const [a,b,c]=minus(q,p),size=hypot(a,b,c);
 n.active=size>.004;
 if(!n.active)return;
 n.setPosition(...p);n.setScale(1,1,size);
 n.setRotationFromEuler(-atan2(b,hypot(a,c))*D,atan2(a,c)*D,0)
}
const cableY=x=>7.628+.102*x;
function orchardWire(){
 const g=new Shape,y=cableY;
 for(const x of [-29,30]){
  for(const a of [-1,1]){
   span(g,[x,-21,a*1.874],[x,y(x),a*.23],.179,duck);
   span(g,[x,y(x)-4,a*.461],[x,y(x)-.145,-a*.261],.071,0x4c5554)
  }
  g.box(x,y(x)-.097,0,.316,.179,1.15,wheat)
 }
 return g
}
W.orchardWire=(o,stationStop)=>{
 const g=o.part('越过海崖的山邮索');
 const a=stationStop?0:-o.s.length/28.94;
 const [x,,z]=stationStop?station:plus(wagonBase(o.s.length),turn([basePosy[0],0,basePosy[2]],a));
 W.breakfast.mount(g,orchardWire(),x,0,z,1,a)
};
function orbitWheel(){
 const g=new Shape;
 for(const z of [-.067,.067])g.tube([0,0,z],[0,0,z+.034],.166,.166,copper,16);
 g.tube([0,0,-.067],[0,0,.067],.132,.132,0x6f4238,14);
 g.tube([0,0,.061],[0,0,.121],.058,.058,duck,9);
 g.ball(.097,.021,.115,.027,.027,.019,0xffdf99,7,4);
 return g
}
const carriageAt=(part,t)=>{
 const up=part==='lift';
 const run=up?13.81*ease(.479,1,t):-13.81*(1-ease(0,.483,t));
 const empty=up?-14.963*(1-ease(0,.186,t)):16.49*ease(.829,1,t);
 const row=5.157+.102*run;
 const down=up?ease(.145,.331,t)*(1-ease(.364,.568,t)):
                  ease(.334,.642,t)*(1-ease(.704,.874,t));
 const ground=up?basePosy[1]:station[1];
 const q=line(row,ground,down)+.102*empty;
 const level=up?ease(.364,.568,t):1-ease(.334,.642,t);
 const scale=1;
 const flower=[run,line(ground,row,level),0];
 const car=[run+empty,q,0];
 const contact=up?ease(.296,.351,t):1-ease(.654,.698,t);
 const tension=up?ease(.002,.102,t):1-ease(.899,.996,t);
 return {car,flower,scale,contact,wire:cableY(run+empty),tension}
}
class Orchard extends Bridge{
 constructor(v,to){
  super(v,to,'daisy-cable');
  try{
   const scene=v.art.summer,a=-scene.length/28.94;
   const centre=plus(wagonBase(scene.length),turn([basePosy[0],0,basePosy[2]],a));
   this.bind(centre,a);
   this.car=this.model('山邮 · 青檐车斗',carriage());
   this.flowers=this.model('山邮 · 雏菊',W.bridgeCargo(true));

   // The two pylons belong to the valley. Only bring the working
   // cable into focus while its carrier is in the shot. The cable
   // has the same parent as the two rollers right across the map seam.
   const run=new Shape;
   span(run,[-29,cableY(-29),0],[30,cableY(30),0],.018,0x66584a);
   this.wire=this.model('山邮 · 牵引索',run,this.root,true);
   this.wireInk=new this.cc.Color(255,255,255,0);
   const tire=orbitWheel(),cord=new Shape,beak=new Shape;
   span(cord,[0,0,0],[0,0,1],.019,0x876445);
   span(beak,[0,0,0],[0,0,1],.039,0x9d7243);
   this.twin=[-1,1].map(d=>({d,
    roller:this.model('上山 · 轮缘',tire),chain:this.model('上山 · 双绳',cord),
    hook:this.model('上山 · 托叉',beak)
   }));
   this.show(carriageAt('lift',0));scene.posyLift=true;
   // The actor on the curve is hidden while this single carrier owns it.
   for(const t of v.moving)if(t.n.name.includes('送上山的雏菊'))t.n.active=false
  }catch(e){this.dispose();throw e}
 }
 show(d){
  const {car,flower,scale,contact,wire,tension}=d;
  if(this.wire){
   this.wire.active=tension>.005;
   const alpha=Math.round(255*tension);
   if(this.wireInk.a!==alpha){
    this.wireInk.a=alpha;
    this.clear.setProperty('mainColor',this.wireInk)
   }
  }
  this.coord=flower;
  this.car.setPosition(...car);
  this.flowers.setScale(scale,scale,scale);this.flowers.setPosition(...flower);

  for(const {d,roller,chain,hook} of this.twin){
   const x=car[0]+d*.616,y=wire+d*.616*.102+.132;
   roller.setPosition(x,y,0);roller.setRotationFromEuler(0,0,-car[0]*D/.132);
   fit(chain,[x,y,-.031],plus(car,[.616*d,2.417,0]));
   fit(hook,plus(car,[d*.894,.082,.082]),plus(car,[d*(.74-.681*contact),.098,.082]))
  }
 }
 async depart(v){
  const a=seat(v),eye=this.local(a.eye),aim=this.local(a.focus);
  let heard=false;
  await this.move(v,'lift',2880,u=>{
   const m=carriageAt('lift',u),f=m.flower;
   this.show(m);
   const follow=ease(0,.519,u),close=ease(.527,1,u);
   const look=[f[0],f[1]+.861,0],observe=[f[0]+3.781,f[1]+2.311,7.46];
   this.frame(v,blend(blend(eye,observe,follow),plus(f,eyeLift),close),
    blend(blend(aim,look,ease(0,.381,u)),plus(f,aimLift),close),line(line(a.fov,44.647,follow),glass,close));
   if(!heard&&u>.334){heard=true;window.__windHost?.sceneAccent?.('flowercart',.066)}
  })
 }
 async arrive(v){
  const a=seat(v),s=v.art.summer;
  this.bind([station[0],0,station[2]],0);
  const eye=this.local(a.eye),aim=this.local(a.focus);
  s.pickup=true;
  for(const t of v.moving)if(t.n.name.includes('雏菊 · 下一班'))t.n.active=false;
  let heard=false;
  await this.move(v,'platform',2870,u=>{
   const m=carriageAt('lower',u),f=m.flower;this.show(m);
   const open=ease(0,.403,u),sail=ease(.49,1,u);
   const look=[f[0]-1.013,f[1]+.813,-.542],observe=[f[0]-2.835,f[1]+2.868,8.813];
   this.frame(v,blend(blend(plus(f,eyeLift),observe,open),eye,sail),
    blend(blend(plus(f,aimLift),look,open),aim,sail),line(line(glass,46.187,open),a.fov,sail));
   if(!heard&&u>.661){heard=true;window.__windHost?.sceneAccent?.('cloudrail',.384)}
  });
  this.root.active=false;s.pickup=false;
  for(const t of v.moving)if(t.n.name.includes('雏菊 · 下一班'))t.run(t.n,v.clock,v.state);
  v.setLens(0)
 }
 note(){return {...super.note(),goods:'daisies',delivery:this.coord}}
}

// At the viaduct a folded parcel sail catches the updraft. The linen
// unfurls below the bridge rail, carries the three slings over the lake,
// and spills its air only when the runners touch down on the planks.
const carClose=[.266,3.762,.463],carLook=[.111,6.23,.184],tight=42.618;
const catchScale=.825,catchRise=2.124;
function sailSpan(a){
 const wave=.939+.061*cos(8*a);
 return [2.611*cos(a)*wave,3.238+.166*cos(8*a),1.992*sin(a)*wave]
}
// Eight silk gores catch air between the same radial tapes that carry
// the load. The underside matters: the lens passes inside the ropes.
function cloth(i,u,v){
 const a=T*(i+u)/8,b=PI*v*.5,[x,y,z]=sailSpan(a);
 const loft=.126*sin(u*PI)*sin(v*PI);
 return [x*sin(b),3.238+(y-3.238)*sin(b)*sin(b)+1.574*cos(b)+loft,z*sin(b)]
}
function canopy(){
 const g=new Shape;
 for(let i=0;i<8;i++){
  const c=i%4===0?0x3f8986:i%4===2?0xe8ab56:0xfff0ce;
  g.patch(14,18,(u,v)=>{
   const p=cloth(i,u,v),flute=sin(PI*u);
   const light=.858+.126*flute+.062*cos(PI*v)-.034*sin(PI*u*3)*sin(v*PI)-p[0]*.017;
   return [...p,tint(c,light)]
  });
  // A single running seam, in the shadow of each raised binding.
  for(let j=0;j<14;j++){
   span(g,cloth(i,j/14,1),cloth(i,(j+1)/14,1),.022,0x935a3f);
   const under=(u,v)=>plus(cloth(i,u,v),[0,-.009,0]);
   span(g,under(0,j/14),under(0,(j+1)/14),.017,0xd1975d);
   if(j>0&&j<10)span(g,under(.045,j/14),under(.045,(j+.56)/14),.006,0xffedca)
  }
 }
 g.turned(0,4.773,0,[[.291,0,wheat],[.226,.126,milk],[.032,.171,vermilion]],20);
 g.turned(0,4.627,0,[[0,0,walnut],[.092,.016,walnut],[.129,.067,copper],[.241,.116,duck],
  [.247,.144,duck],[.216,.167,0x609994]],28);
 g.ball(0,4.66,0,.081,.091,.081,wheat,16,10);
 return g
}
function sailHoist(u){
 const s=ease(.112,.533,u),t=ease(.237,.608,u);
 const scale=catchScale*(.117*s+.883*t)+.037*sin(PI*t);
 const height=.457*s+.368*t;
 const hem=line(1.332,catchRise+3.238*catchScale,ease(.112,.56,u));
 return {scale,height,cap:[0,hem-3.238*height,0],tie:s}
}
const caseAt=slot=>W.stationSlot(slot-1);
function puff(t){
 // Winch, swing out past the parapet, then take the air. All three feet
 // come to rest at full size before the knots slip and the sheet flies free.
 const rise=ease(.163,.25,t),land=ease(.61,.856,t);
 const open=ease(.135,.393,t),away=ease(.876,1,t);
 const drift=ease(.284,.856,t),off=ease(.203,.314,t);
 const stretch=ease(.352,.802,t);
 const scale=line(catchScale,1,open)*(1-away*.727);
 const x=line(-12,quay[0],drift)-3.377*sin(PI*drift);
 const z=line(-24,quay[2],drift)+2.859*off*(1-drift)+6.144*sin(drift*PI);
 const y=11.706+1.574*rise-6.671*drift+(quay[1]-11.706-1.574+6.671)*land;
 const tilt=12.74*sin(PI*drift)*cos(3.1*PI*drift),yaw=-.623*sin(PI*stretch);
 const pts=rack(false).map((q,i)=>{
  const a=caseAt(i),p=turn([line(a[0],q[0]-quay[0],stretch),0,a[2]*(1-stretch)],yaw);
  return [x+p[0],y+a[1]*(1-rise)+.052*sin(i*PI/2+5*t)*sin(PI*drift)+tilt*.006*p[0],z+p[2]]
 });
 const arrival=ease(.029,.095,t)*(1-ease(.313,.409,t));
 const reeve=ease(.091,.152,t)*(1-ease(.294,.332,t));
 const catchAt=[x,y+1.544+.083*rise,z+caseAt(0)[2]*(1-stretch)];
 const top=plus(catchAt,[0,1.537,0]);
 const lifted=ease(.856,.89,t);
 const cross=pts.map((p,i)=>{
  const grip=[p[0],catchAt[1],p[2]];
  const spread=blend(catchAt,grip,1-away*.637);
  return plus(spread,[-2.488*away,7.18*away,-5.921*away])
 });
 return {t,away,scale,x,y,z,tilt,yaw,parcelYaw:11.36*sin(PI*drift),drift,pts,wind:open,hoist:rise,cross,lifted,crane:{arrival,reeve,catchAt,top}}
}
function transformHouse(v,d){
 const x=v.art.summer;
 x.pickup=d;x.vanLift=d;
 for(const {run,n} of v.moving)if(/在车窗下|旅箱 · |雏菊 · 下一班/.test(n.name))run(n,v.clock,v.state)
}
class ParcelSail extends Bridge{
 constructor(v,to){
  super(v,to,'paper-sail');
  try{
   const s=v.art.summer,{xyz,yaw}=W.platformOrigin(s.ride);
   this.bind(xyz,yaw);
   this.boxes=[true,false,false].map((b,i)=>this.model(i?'旅箱 '+i:'云桥 · 雏菊',W.bridgeCargo(b)));
   this.sail=this.model('缆车下的湖风 · 八幅帆',canopy());
   const thread=new Shape;
   span(thread,[0,0,0],[0,0,1],.022,0x9b613c);
   this.slings=Array.from({length:8},()=>this.model('降落伞 · 索',thread));
   this.lifts=this.boxes.map(()=>this.model('吊带',thread));
   this.bar=this.model('行李 · 横臂',thread);
   this.pulleys=null;
   this.heads=Array.from({length:8},(_,j)=>sailSpan(j*T/8));
   this.sail.active=false;this.bar.active=false;
   for(const n of this.slings.concat(this.lifts))n.active=false;
   this.boxes.forEach((n,i)=>n.setPosition(...s.socket(i?i-1:-1)));
   transformHouse(v,true)
  }catch(error){this.dispose();throw error}
 }
 async depart(v){
  const a=seat(v),eye=this.local(a.eye),aim=this.local(a.focus);
  const bearing=atan2(eye[0],eye[2]),r=hypot(eye[0],eye[2]);
  const d=puff(0),origin=[d.x,d.y,d.z];
  d.x=d.y=d.z=0;
  for(const k of ['pts','cross'])d[k]=d[k].map(p=>minus(p,origin));
  await this.move(v,'van',2440,u=>{
   const canopy=sailHoist(u);
   d.scale=canopy.scale;this.arc(d,null,canopy);
   const approach=ease(0,.498,u),duck=ease(.477,1,u),turn=ease(0,.735,u);
   const radius=line(line(r,9.735,approach),hypot(carClose[0],carClose[2]),duck);
   const side=line(bearing,atan2(carClose[0],carClose[2]),turn);
   const h=line(line(eye[1],3.331,approach),carClose[1],duck);
   const p=[radius*sin(side),h,radius*cos(side)];
   const watch=blend(aim,[0,2.934,0],ease(0,.409,u));
   this.frame(v,p,blend(watch,carLook,ease(.579,1,u)),line(line(a.fov,51.25,approach),tight,duck))
  })
 }
 arc(d,train,cloth=null){
  const {pts,scale,x,y,z,wind,hoist,drift,tilt,yaw,away,crane,lifted,cross:grip}=d;
  if(train){
   train.hoist(crane);
   if(d.t<.424||!this.parked)for(const {run,n} of this.pulleys)run(n);
   this.parked=d.t>=.424
  }
  this.coord=pts;this.unfurled=scale;
  const height=cloth?.height??scale;
  const cap=cloth?.cap??[x-2.488*away,y+.214*sin(PI*drift)+7.18*away+catchRise*(1-wind),z+.338*sin(PI*drift)-5.921*away];
  this.sail.active=scale>.003;
  this.sail.setPosition(...cap);this.sail.setScale(scale,height,scale);
  this.sail.setRotationFromEuler(0,yaw*D,tilt);
  const crown=pts.map((p,i)=>plus(p,[0,i?.555:1.059,0]));
  const pick=cloth?.tie??1;
  this.boxes.forEach((n,i)=>{
   n.setPosition(...pts[i]);n.setRotationFromEuler(0,d.parcelYaw,.415*tilt);
   fit(this.lifts[i],blend(grip[i],crown[i],pick*(1-lifted)),grip[i])
  });
  const axis=cloth?ease(.072,.238,this.u):1;
  fit(this.bar,blend(grip[0],grip[1],axis),blend(grip[0],grip[2],axis));
  if(this.bar.active)this.bar.setScale(2.07,2.07,axis*hypot(...minus(grip[2],grip[1])));
  
  for(let j=0;j<8;j++){
   const [a,b,h]=this.heads[j],c=cos(tilt/D),s=sin(tilt/D);
   const end=plus(cap,turn([a*scale*c-b*height*s,a*scale*s+b*height*c,h*scale],yaw));
   const start=grip[j===2||j===6?0:(j<2||j>6)?2:1];
   fit(this.slings[j],start,end);
   this.slings[j].active=scale>.029
  }
 }
 async arrive(v){
  const a=seat(v),s=v.art.summer;
  this.bind([0,0,0],0);transformHouse(v,true);
  const anchor=s.viaduct.map(s.viaduct.stop);
  this.pulleys=v.moving.filter(({n})=>/行李车 · (伸臂|滑轮|棉绳|抓钩)/.test(n.name));
  let heard=false;
  await this.move(v,'airmail',5050,u=>{
   const d=puff(u);this.arc(d,s.viaduct);
   const {x,y,z,drift}=d;
   const out=ease(0,.221,u),inlet=ease(.671,1,u),look=ease(.178,.401,u);
   const target=[x,y+.791+1.235*look,z],side=drift*PI;
   const eye=[x+5.347-12.571*drift,y+3.562+1.542*ease(.073,.23,u)+2.251*sin(side),z+9.433+5.415*sin(side)];
   shoot(v,blend(blend(plus(anchor,carClose),eye,out),a.eye,inlet),
    blend(blend(plus(anchor,carLook),target,out),a.focus,inlet),line(line(tight,54.776,out),a.fov,inlet));
   if(!heard&&u>=.856){heard=true;window.__windHost?.sceneAccent?.('steamer',-.597)}
  });
  this.root.active=false;transformHouse(v,false);v.setLens(0)
 }
 note(){return {...super.note(),goods:'daisies+2',delivery:this.coord,canopy:this.unfurled}}
}

W.mountainPassage=Object.freeze({rack,puff,carriageAt,canopy,sailHoist,carriage,carClose,carLook,tight,eyeLift,aimLift,glass,caseAt});
W.connectJourney=(view,s)=>{
 if(view.key===s.region)return W.roundTheBend?.(view,s)??null;
 if(view.key==='bakehouse'&&s.region==='flowercart'&&view.art.summer?.k===4)return new BreakfastRelay(view,s.region);
 if(view.art.summer?.k===4){
  if(view.key==='flowercart'&&s.region==='cloudrail')return new Orchard(view,s.region);
  if(view.key==='cloudrail'&&s.region==='steamer')return new ParcelSail(view,s.region);
  if(view.key==='steamer'&&s.region==='darkroom')return W.ferryPhoto(view,s.region);
  if(view.key==='darkroom'&&s.region==='playhouse')return W.openBook(view,s.region);
  if(view.key==='playhouse'&&s.region==='boatlift')return W.passSail(view,s.region);
  if(view.key==='boatlift'&&s.region==='springsteps')return W.followSeed(view,s.region,s);
  if(view.key==='springsteps'&&s.region==='flowerclock')return W.followTuft(view,s);
  if(view.key==='firclock'&&s.region==='beegarden')return W.followApiary(view,s.region);
  if(view.key==='dyebrook'&&s.region==='bambooyard')return W.followSelvedge(view,s.region);
  if(view.key==='bambooyard'&&s.region==='elephantbend')return W.followDrop(view,s.region);
  if(view.key==='beegarden'&&s.region==='dyebrook')return W.followCloth(view,s.region);
  if(view.key==='flowerclock'&&s.region==='firclock')return W.followLetter(view,s.region)
 }
 return W.riding?.(view,s)??null
};
})(window.WindSpace);
