/* A steady shot along a real road. The road has its own depth layer
 * because the two stops are authored at different scales. Near and far
 * lenses follow the same passage; the old chapter gives way only while
 * the solid hill behind the vehicle fills every ray in the frame. */
(function(W){
'use strict';
const {clip,smooth,Shape,tint,mix}=W,{PI,sin,cos,sqrt,hypot,atan2,abs,max,min}=Math;
const {Bridge,seat,shoot}=W.JourneyBridge;
const T=PI*2,D=180/PI,line=(a,b,t)=>a+(b-a)*t,e=(a,b,u)=>smooth((u-a)/(b-a));
const light=0xffefcc,sky=0xa1dddb,ice=0xf3fffa,umber=0x482b23;
const journeys={
 // time, far and near distance, height, angle, sight level, viewpoint
 sail:[6.87,17.692,13.941,3.274,.522,1.823,.21],
 skiff:[6.41,15.979,12.226,3.006,.534,1.106,.076],
 plane:[6.28,18.278,14.502,2.796,.793,.437,.01],
 train:[6.62,19.217,13.683,3.341,.488,1.605,.11],
 cart:[6.23,16.925,13.273,3.672,.619,1.187,-.129],
 lift:[6.84,16.719,13.226,-.763,.544,-2.233,-.093]
};
function follow(land,kind,u){
 const {L,slope,seq,sky,wet}=land;
 const [duration,far,near,rise,yaw,target,ref]=journeys[kind];
 // Preserve forward speed through the mount of the receiving shore.
 const t=u*duration,d=-L+2*L*(u-.059*sin(T*u));
 const rate=2*L/duration*(1-.059*T*cos(T*u));
 const a=sqrt(1+slope*slope),heading=atan2(slope,1);
 const h=slope*d,lead=kind==='lift'?0:kind==='plane'?1:slope?heading:0;
 const bob=wet?.047*sin(3.91*t+.24)+.021*cos(t*2.492):sky?.113*sin(3.04*t):0;
 const pitch=sky?heading*D+1.96*sin(t*2.741):kind==='lift'?.206*cos(t*2.327):wet?1.184*sin(2.27*t):lead*D;
 const roll=wet?.799*sin(3.12*t):sky?-4.01*sin(T*u)+1.331*cos(t*2.37):kind==='lift'?.741*sin(1.64*t):0;
 const above=e(.023,.259,u)*e(.977,.741,u);
 const portrait=e(.192,.494,u)*e(.829,.501,u);
 const swing=yaw*(1-e(.161,.773,u)*2);
 const fov=line(48.63,45.65,portrait);
 // Rise just enough to see into the seated passenger’s boat. The
 // saddle now hides the changeover by itself, leaving sky on arrival.
 const height=line(rise,.307*rise+.693*(target+.673),portrait)+.172*sin(T*u)
  +(land.riverExit?3.953*e(.353,.49,u)*e(.781,.528,u):0);
 // A shorter camera arm keeps the cut ends of the snow sheds and
 // the coral shallows outside the two sides of the phone.
 const reach=land.riverExit?15.148:land.shallows?10.968:kind==='train'&&slope===0?11.63:near;
 const distance=line(far,reach,portrait);
 const aim=[d+(land.riverExit?-.033:ref)-(kind==='train'&&slope===0?.844*portrait:0)+.164*sin(T*u+.172*seq),h+target+.144*sin(t*1.277),0];
 const out=.744*(1-above);
 const angle=atan2(h+height-aim[1],distance)-out;
 const dx=distance*sin(swing),dz=distance*cos(swing);
 const eye=[aim[0]+dx,h+height,aim[2]+dz];
 aim[1]=eye[1]-distance*Math.tan(angle);
 return {t,eye,aim,fov,travel:[d,h+bob,0],rot:[roll,0,pitch],progress:(d+L)*a,speed:rate*a,above,portrait}
}
W.roadLens=follow;
function shadows(road,kind){
 const {cc}=road;
 if(kind==='plane'||kind==='lift')return;
 const s=new Shape(),sea=road.land.wet,train=kind==='train';
 const span=train?4.461:2.941;
 s.fade(.035,0,.097,span,1.489,sea?0x153b4b:0x51351f,.428,36);
 s.fade(.023,.003,.003,span*.883,sea?.73:.957,sea?0x102b38:0x241b26,.569,36);
 if(!sea)for(const axle of road.ride.axles??[]){
  const wi=Array.isArray(axle)?axle[0]:axle;
  if(typeof wi!=='number')continue;
  for(let m of [-1,1])s.fade(wi,.006,m*(train?.567:.919),.403,.283,0x291c25,.802,16)
 }
 const n=road.model('随车落影',s,road.root,true);
 road.anim.push((p)=>{
  n.setPosition(p.travel[0],p.travel[0]*road.land.slope+(sea?.016:train?-.069:.017),p.travel[2]);
  n.setRotationFromEuler(0,p.rot[1],sea?0:p.rot[2])
 })
}
function wake(road,kind){
 const {cc}=road;
 const wet=road.land.wet,train=kind==='train';
 if(train){
  // An uneven core of steam spreads and loses density as it rises.
  // The drift at rest comes from wind. Under way add the slipstream.
  for(let i=0;i<7;i++){
   const g=new Shape(),seed=i*3.454;
   for(let j=0;j<3;j++){
    const h=.644-.107*j;
    g.patch(12,8,(u,v)=>{
     const a=T*u,b=(v-.5)*PI,sy=sin(b),t=cos(b);
     const r=h*(1+.111*t*sin(4*a+v*6+seed)+.052*cos(3*a-8*v));
     return [.26*j*cos(seed)+r*t*cos(a),.213*j+.632*r*sy,.183*j*sin(seed)+.78*r*t*sin(a),
      tint(j===0?0xf9f2db:0xfff6de,.95+.07*sy,(j===0?.312:.207)*(.733-.232*sy+.117*sin(3*a+seed)))]
    })
   }
   const cloud=road.model('白汽 '+i,g,road.root,true);
   road.anim.push(p=>{
    const u=(i/7+.886*p.t)%1,mix=clip(p.speed/6.679);
    const swell=(.137+.688*sqrt(u))*(1-e(.624,1,u))+.001;
    const k=1-.644*(1-mix);
    cloud.setPosition(p.travel[0]+2.697-(.566+3.967*mix)*u**1.348+.143*sin(4.118*u+seed)*u,
     p.travel[1]+3.096+1.694*sqrt(u)+.354*sin(u*2.616+i*.1)*u,-.058+.243*sin(u*5+seed)*u);
    cloud.setScale(k*swell*(.517+.683*u+mix*.68),swell*(1.134-.329*mix),swell)
   })
  }
 }else if(wet){
  for(let side of [-1,1])for(let i=0;i<2;i++){
   const g=new Shape();
   for(let j=0;j<3;j++){
    const wave=.147*j;
    g.patch(53,4,(u,v)=>{
     const em=sin(u*PI),X=2.268-8.228*u,bow=e(0,.223,u),wash=e(.14,1,u);
     const edge=side*(.173+.922*bow+1.727*wash+wave+.122*sin(17*u+j)+.076*sin(57*u)*u+(.183+.296*u)*v*em);
     return [X,.054+.043*em+.073*(1-u)*sin(v*PI),edge,tint(j===2?sky:ice,1,(.311+.14*cos(28*u+j))*sin(PI*v)*em)]
    })
   }
   for(let j=0;j<52;j++){
    const u=j/52,dy=.047+.03*sin(j*3.717),k=.045+.027*sin(4*j);
    g.ball(1.71-u*5.622,.115+dy,side*(.674+.626*e(0,.17,u)+.872*u*u+.141*sin(76*u)),k*1.458,dy*.417,k*.736,tint(ice,1,.381),6,3)
   }
   const n=road.model('犁起的水花 '+i,g,road.root,true);
   road.anim.push(p=>{
    const a=p.t*5+PI*i+side,flow=e(.048,3.416,p.speed);
    n.setPosition(p.travel[0]+.149*sin(a),-.044+.037*sin(a*1.633),p.travel[2]+side*.04*cos(a));
    n.setRotationFromEuler(0,p.rot[1],0);
    n.setScale(.847+.153*flow,1,flow*(.978+.059*cos(a*1.437)));
    n.active=flow>.064
   })
  }
 }else if(kind==='cart'){
  for(let m=0;m<3;m++){
   const g=new Shape();
   for(let i=0;i<5;i++)g.ball(-i*.092,.076*sin(i*3.271),.171*cos(i*2),.144,.145,.151,tint(0xffedbe,1,.284),7,4);
   const cloud=road.model('土路上的微尘 '+m,g,road.root,true);
   road.anim.push(p=>{
    const v=(p.t*1.338+m/3)%1,r=.001+sin(v*PI)*1.373,x=p.travel[0]-1.54-2.37*v;
    cloud.setPosition(x,x*road.land.slope+.193+v*.354,.944);
    cloud.setScale(r,r,r)
   })
  }
 }
}
function mount(road,p,light){
 const ride=road.ride,carrier=road.carrier;
 const {g,load,s,name,attachment,hanging}=W.makeLading(p,ride);
 light('行李架',g,carrier);
 const frame=road.node('带走的纪念物',carrier);
 const goods=light('随车 · '+name,load,frame);
 const pivot=hanging?.743*s:0;
 frame.setPosition(attachment[0],attachment[1]+pivot,attachment[2]);
 goods.setPosition(0,-pivot,0);
 goods.setScale(s,s,s);
 road.lading=goods;road.parcel={frame,goods,s,attachment,pivot};
 if(name==='windbell')road.bell=frame;
 if(hanging)road.anim.push(({t,unload=0})=>frame.setRotationFromEuler((1-smooth(unload*4))*1.63*cos(t*3),0,(1-smooth(unload*4))*(8.674*sin(t*4.423)+3.589*sin(t*8.3))));
 if(['beacon','ice','clay','chart','glow','star','glint','lantern','paperboat'].includes(name)){
  const glow=new Shape(),X=name==='chart'?-.312:0,H=name==='chart'?.214:name==='beacon'?.652:.358;
  glow.ball(X,H,.128,.388,.386,.396,tint(honeyLight(name),1,.197),16,9);
  const light=road.model('手信的灯晕',glow,goods,true);
  road.anim.push(({t})=>{const q=.847+.162*cos(3*t+.361);light.setScale(q,q,q)})
 }
}
const honeyLight=name=>name==='glint'||name==='ice'?0xb6f5f4:0xffe585;

class Way extends Bridge{
 constructor(v,p,behind=false){
  super(v,p.to,p.kind+'/'+p.gift);
  try{
   this.packing=this.equip(v,p);
   if(behind)this.root.active=false;
   else {this.uncrate();this.draw(0)}
  }catch(e){this.dispose();throw e}
 }
 uncrate(slice=false){
  const start=slice?performance.now():0;
  while(this.packing){
   if(this.packing.next().done){this.packing=null;return true}
   if(slice&&performance.now()-start>=8)return false
  }
  return true
 }
 *equip(v,p){
   this.story=p;this.duration=journeys[p.kind][0];
   const cc=this.cc;
   this.root.layer=1<<12;
   this.anim=[];
   const ride=this.ride=W.journeyRide(p.kind);yield;
   const ship=this.carrier=this.node('旅客与手信');
   const materials=[];
   const light=(name,g,parent)=>{
    if(!g.transparent&&!['背光的山肩','低空卷云','云脚下的两道山梁'].includes(g.name))
     W.grottoNormals?.(g);
    const n=this.model(name,g,parent,!!g.transparent);
    materials.push([g,n]);return n
   };
   for(const part of ride.parts){
    const n=light(part.name,part,ship);yield;
    if(part.ride)this.anim.push(s=>part.ride(n,s.t,s.speed,s.progress,s.doors))
   }
   this.guest=W.attachTraveller(v,ship,ride);
   if(!this.guest.ok)console.warn('Waiting for the passenger',this.guest.reason);
   yield;
   const land=this.land=W.channelGeometry(p,ride);yield;
   const base=this.terrain=this.node('两站之间的地形');
   for(const g of land.parts){
    const n=light(g.name,g,base);yield;
    if(land.wet&&g.name==='斜阳与水色')this.pool=n;
    if(g.run)this.anim.push(s=>g.run(n,s.t,s.speed,s.progress))
   }
   shadows(this,p.kind);yield;
   wake(this,p.kind);yield;
   mount(this,p,light);yield;
   if(land.terminal)W.buildCableStop(this,light);
  const eye=this.lens=this.node('RoadLens');
   const cam=this.cam=eye.addComponent(cc.Camera);
   cam.priority=994;cam.visibility=eye.layer;cam.near=.072;cam.far=113;
   cam.projection=cc.Camera.ProjectionType.PERSPECTIVE;cam.fovAxis=cc.Camera.FOVAxis.VERTICAL;
   cam.clearFlags=cc.Camera.ClearFlag.DEPTH_ONLY;
   this.surface=W.ferryLens(this,materials);
   this.start=v.channelFromLake?null:seat(v)
 }
 node(name,parent=this.root){
  const n=super.node(name,parent);n.layer=this.root.layer;return n
 }
 draw(u){
  this.place(follow(this.land,this.story.kind,u),u)
 }
 place(p,u){
  const {cc,guest,cam,lens,carrier}=this;
  this.march=u;
  carrier.setPosition(...p.travel);carrier.setRotationFromEuler(...p.rot);
  for(const run of this.anim)run(p);
  guest.frame(p.t,p.speed,p.progress);
  lens.setPosition(...p.eye);
  lens.lookAt(new cc.Vec3(...p.aim));
  cam.fov=p.fov;cam.camera?.update(true);
  this.surface?.draw(p);this.offset=p.progress
 }
 track(v,k,current,d){
  this.draw(k);
  const a=this.leg==='leave'?1:-1;
  const q=.5*(1+cos(PI*d)),s=d<.0001?0:1-q;
  const x=current.eye,b=current.focus;
  const face=[x[0]+(a*.603+.276)*s,x[1]+(.871+.469*a)*s,x[2]+.833*s];
  const aim=[b[0]+a*3.621*s,b[1]-.872*s,b[2]+.779*s];
  shoot(v,face,aim,current.fov+4.231*s)
 }
 async depart(v){
  if(this.stop)await W.rollCable(this,v);
  else await this.move(v,'leave',this.duration*500,u=>this.track(v,u*.5,this.start,u));
  // The next host camera snapshots enabled lenses as its restores.
  // Never let this short-lived one enter that list.
  this.surface?.pause();this.cam.enabled=false
 }
 async arrive(v){
  if(this.stop)return W.receiveCable(this,v);
  if(this.land.shallows&&(v.art.sand||this.from==='lakeside'&&v.art.channel))return W.arriveOnReef(this,v);
  if(this.from==='snow'&&v.art.station)return W.receiveExpress(this,v);
  const end=seat(v);this.cam.enabled=true;
  await this.move(v,'land',this.duration*500,u=>this.track(v,.5+.5*u,end,1-u));
  v.setLens(0)
 }
 note(){
  return {...super.note(),...(this.inletState&&{inlet:this.inletState}),x:this.march,km:this.offset,guest:this.guest?.ok,reason:this.guest?.reason,kind:this.story.kind,gift:this.story.gift,...(this.stop&&{dock:this.dockState??null,rider:this.guest?.snapshot?.()??null})}
 }
 dispose(){
  if(!this.root||this.parked)return;
  this.packing?.return?.();this.packing=null;
  this.surface?.close();this.surface=null;this.guest?.dispose();this.guest=null;this.cam=null;this.lens=null;
  if(this.anim)this.anim.length=0;
  this.terrain=null;this.pool=null;this.carrier=null;this.lading=null;this.land=null;this.ride=null;
  super.dispose()
 }
}
W.JourneyBridge.Way=Way;
W.riding=(v,s)=>{
 const p=W.roadLetters[v.key];
 if(!p||p.to!==s.region)return null;
 return new Way(v,p)
};
})(window.WindSpace);
