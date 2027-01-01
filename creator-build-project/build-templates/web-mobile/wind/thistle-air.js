/* The seed grows on the white flower from the spring. Stay with
 * its bristles as it catches on the fork of the moving hour hand.
 * The first piece germinates on the stem it will really leave. */
(function(W){
'use strict';
const {Bridge,seat,shoot}=W.JourneyBridge;
const {sin,cos,min,max,hypot,exp,log,PI}=Math,T=2*PI;
const {ease,mount}=W.breakfast,B=W.flowerHill,P=W.hourLake;
const plus=(p,q)=>p.map((x,i)=>x+q[i]),scale=(p,k)=>p.map(x=>x*k);
const line=(a,b,t)=>a+(b-a)*t,blend=(a,b,t)=>a.map((x,i)=>line(x,b[i],t));
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const unit=p=>scale(p,1/max(.00001,hypot(...p)));
const rise=(a,b,t)=>exp(line(log(a),log(b),t));
const offset=[-.047,.173,.119],start=plus(P.bloom,offset),breath=[.113,.767,.446];
const aim=plus(start,[0,.074,0]),catchTime=.563,leaveTime=.797;
const fork=a=>B.face(1.028,a,.247);
const pinch=23.482,turn=W.gardenHour.start;
function begin(a,t){
 const eye=sub(a.eye,a.focus);
 const gaze=blend(a.focus,aim,ease(.011,.782,t)),ratio=ease(.018,.96,t);
 const norm=unit(blend(unit(eye),unit(breath),ease(.027,.864,t)));
 const d=rise(hypot(...eye),hypot(...breath),ratio);
 return [plus(gaze,scale(norm,d)),gaze,line(a.fov,pinch,ratio)]
}
function airborne(t,slot=3){
 const u=ease(.027,catchTime,t),a=sin(PI*u),b=ease(catchTime,leaveTime,t);
 const theta=turn+1.57*(1-b);
 const next=fork(theta),p=blend(P.map(start),next,u);
 p[0]-=a*(1.387+1.37*cos(u*T-.38));
 p[1]+=a*(2.231+.614*sin(u*T-.39));
 p[2]+=a*(.451+.488*cos(u*T));
 const e=ease(leaveTime,.962,t),height=sin(PI*e);
 const [y,z]=W.hourFeed.cradle(slot,t);
 const land=[slot-3,y,z];
 const pos=blend(p,land,e);
 pos[1]+=.483*height;
 pos[0]+=.172*height;
 const f=1-ease(.935,.979,t);
 return {pos,theta,land,swirl:a,spark:f,scale:f*(1+.761*a+.224*height),yaw:281*ease(.012,.536,t)+221*e,
  roll:12.97*sin(u*3*PI)*a-21.23*height,tilt:21.319*a*sin(u*T)+18.647*height}
}
function watch(a,d,t){
 const u=ease(.023,.402,t),v=ease(.323,.677,t);
 const end=ease(.863,1,t);
 const centre=plus(d.pos,[.229*d.swirl,.074+.048*u-.218*d.swirl,.062*d.swirl]);
 const target=blend(centre,a.focus,end);
 const e=sub(a.eye,a.focus);
 const forward=unit(blend(unit(breath),[-.274*sin(PI*u),.446+.978*v,.912-.462*v],u));
 const range=rise(hypot(...breath),5.803,u)+1.273*v;
 const offset=scale(unit(blend(forward,unit(e),end)),rise(range,hypot(...e),end));
 return [plus(target,offset),target,line(line(pinch,39.511,u),a.fov,end)]
}
class Downwind extends Bridge{
 constructor(v,opening){
  super(v,opening.region,'thistledown');this.opening=opening;
  this.seed=this.model('从白花上起飞的伞',W.parachute.tuft());
  const g=new W.Shape,fibre=W.parachute.tuft();
  for(let j=0;j<13;j++){
   const a=j*2.396,b=.138+.051*sin(j*2.789);
   const size=.337+.261*(j%3)*.5;
   mount(g,fibre,b*cos(a),.099+.047*cos(j),b*sin(a),size,a)
  }
  this.fuzz=this.model('白花上的绒球',g);
  this.fuzz.setPosition(...P.bloom);
  this.shadow=null;this.slot=3
 }
 note(){
  const p=this.seed.worldPosition;
  return {...super.note(),goods:'thistledown',pos:[p.x,p.y,p.z],height:this.seed.scale.x,
   angle:this.view?.art?.summer?.clockAngle,slot:this.slot,took:!!this.took,first:this.first}
 }
 async depart(v){
  const a=seat(v);
  const pose=t=>{
   const q=ease(.031,.524,t),r=ease(.157,.577,t);
   this.seed.setPosition(...blend(P.bloom,start,r));
   this.seed.setScale(r,r,r);this.fuzz.setScale(q,q,q);
   shoot(v,...begin(a,t))
  };
  pose(0);await this.move(v,'white-flower',2486,pose)
 }
 async arrive(v){
  const a=seat(v),s=v.art.summer;
  this.bind(P.side,0);
  const f=new W.Shape;f.fade(0,.006,0,.13,.114,0x302518,.415,20);
  this.shadow=this.model('种子的影子',f,this.root,true);
  let handover=false,order,seed;
  let aim=3;
  const row=this.opening?.board?.slice(0,7);
  if(row){
   let prev=10;
   for(let j of [3,2,1,5,0,4,6])if(row[j]&&!row[j].special&&!row[j].post&&Math.abs(j-3)<prev){
    aim=j;prev=Math.abs(j-3)
   }
  }
  this.slot=aim;
  const pose=t=>{
   const d=airborne(t,aim);
   s.intro=s.override={angle:d.theta};
   s.clockAngle=d.theta;
   this.seed.setPosition(...this.local(d.pos));
   this.seed.setRotationFromEuler(d.tilt,d.yaw,d.roll);
   this.seed.setScale(d.scale,d.scale,d.scale);
   this.fuzz.setScale(1,1,1);
   const k=ease(.433,catchTime,t)*(1-ease(.934,.983,t));
   this.shadow.active=k>.006;
   if(this.shadow.active){
    const x=d.pos[0],z=d.pos[2],y=B.height(x,z);
    this.shadow.setPosition(...this.local([x+.196*max(0,d.pos[1]-y),y+.014,z+.019]));
    this.shadow.setRotationFromEuler(B.tilt*180/PI*(1-ease(.823,.93,t)),0,0);
    this.shadow.setScale(k,k,k)
   }
   if(t>=catchTime&&!this.took){
    this.took=true;
    if(!v.reduced&&!this.fast)window.__windHost?.sceneAccent?.('flowerclock',.16)
   }
   if(!handover&&t>=.922){
    handover=true;
    if(!v.reduced&&!this.fast&&row&&v.pantry){
     s.caught={pos:d.land,slot:aim};v.entering=true;v.sync(row);
     order=W.arrivingOrder(v,this.opening);
     for(const f of v.tokens.values()){
      f.n.active=!!order?.entries.get(f.id)?.spring;
      if(f.n.active){seed=f;this.first=f.id}
     }
     v.entering=false;s.caught=null
    }
   }
   if(seed){
    order.stage(.616*ease(.922,1,t));
    order.place(seed,0,0,0,1,0)
   }
   shoot(v,...watch(a,d,t))
  };
  try{
   pose(0);
   await this.move(v,'to-the-dial',5781,pose);
   if(seed&&!this.fast&&!v.reduced){v.seedOrder=order;order=null}
  }finally{
   order?.end();s.intro=s.override=null;s.caught=null;this.opening=null
  }
 }
}
W.thistleAir={start,breath,pinch,begin,airborne,watch,fork,catchTime,leaveTime};
W.followTuft=(v,s)=>new Downwind(v,s);
})(window.WindSpace);
