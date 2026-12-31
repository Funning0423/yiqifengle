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
function shoot(view,pos,aim,fov){
 const {eye,cam,cc,state}=view;
 eye.setPosition(...pos);eye.lookAt(new cc.Vec3(...aim));cam.fov=fov;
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
  const job=v.tween(length,t=>{this.u=t;pose(t)});
  this.pending=v.pending;
  try{if(!await job)throw Error('旅途中的镜头已退出')}
  finally{this.pending=null}
 }
 note(){
  return {from:this.from,to:this.to,plan:this.plan,leg:this.leg,u:this.u}
 }
 dispose(){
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
W.connectJourney=(view,s)=>{
 if(view.key===s.region)return W.roundTheBend?.(view,s)??null;
 if(view.key==='bakehouse'&&s.region==='flowercart'&&view.art.summer?.k===4)return new BreakfastRelay(view,s.region);
 return W.riding?.(view,s)??null
};
})(window.WindSpace);
