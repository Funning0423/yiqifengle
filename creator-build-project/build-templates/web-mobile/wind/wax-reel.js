/* Turning from one job to the next keeps a single timber frame. A
 * delivery is never respawned in the air. Each route has its own cradle. */
(function(W){
'use strict';
const {abs,max,min,sin,cos,PI,exp,pow,hypot}=Math;
const {mix,tint,Shape,clip}=W,{ease,mount,slab,pulse}=W.breakfast,L=W.loomBank;
const line=(a,b,t)=>a+(b-a)*t,blend=(p,q,t)=>p.map((x,i)=>line(x,q[i],t));
const wood=0x97522f,oak=0xc88241,dark=0x613527,linen=0xffe9bb;
const sockets=[[-2.229,.915,-6.638],[2.222,.915,-6.638]];
const pan=[.03,.771,-6.809];
const spindle=[-1.872,1.342,-6.983],gate=[1.117,1.573,-9.684];
const catchPin=[1.414,1.123,-6.809];
const at=(dyed,j)=>[pan[0]+(dyed?.528:.263)*(j?1:-1),pan[1]+.085,pan[2]];
// The shadow under the cargo is carved into this tray. It travels
// with it to the dye house. The floor remains at the contact plane.
function nest(g,dyed){
 const oak=dyed?0xd49459:0xe5a453,cut=dyed?0xa56136:0xb56830;
 for(const d of dyed?[-1,1]:[0]){
  const x=d*.511,w=dyed?.511:1.022,h=.562;
  const rx=dyed?.489:.551,rz=dyed?.33:.498;
  const profile=[[0,.082,cut],[.62,.082,cut],[.966,.085,0x8e4724],[1,.085,0x7a4026],
   [1.006,.106,0xbc672e],[1.023,.117,0xffd28d],[1.035,.118,oak],[2,.118,oak]];
  g.patch(64,profile.length-1,(u,v,i,j)=>{
   // End each quarter on the actual corner of its rectangular plank.
   const a=2*PI*u,c=cos(a),s=sin(a),r=max(abs(c),abs(s));
   const [scale,y,color]=profile[j],last=j===profile.length-1;
   const px=last?w*c/r:rx*c*scale,pz=last?h*s/r:rz*s*scale;
   // Both sockets are turned into one board. Share the grain and the
   // point on the centre joint, including the last edge of both patches.
   const X=x+px;
   return [X,y,pz,tint(color,.992-.034*cos(4.1*X+10*pz)+.026*cos(16*pz+2.4*X)-(last?0:.082*c))]
  });
  if(!dyed){
   // A shallow impression sits inside the rim of the cast. Lower
   // than the sides, so an empty flower never reads as delivered.
   for(let j=0;j<5;j++){
    const a=.53+2*PI*j/5,c=cos(a),s=sin(a);
    g.patch(4,10,(u,v)=>{
     const h=(u-.5)*.244*max(0,sin(PI*v))**.58,l=.057+.352*v;
     return [l*s+h*c,.084,-l*c+h*s,tint(0xdf9045,.899+u*.186)]
    })
   }
   g.tube([0,.082,0],[0,.085,0],.084,.077,0xf3ac55,14)
  }
 }
}
const trayShape=(dyed=false)=>{
 const g=new Shape;
 slab(g,0,-.048,0,2.242,.125,1.338,.195,dark,dyed?0xc89055:0xd7954b,wood,.047);
 nest(g,dyed);
 for(const d of [-1,1]){
  slab(g,0,.06,d*.607,2.106,.123,.121,.038,dark,oak,wood);
  slab(g,1.069*d,.067,0,.103,.109,1.112,.036,wood,linen,dark);
  for(const s of [-1,1])g.ball(1.011*d,.191,.55*s,.033,.016,.033,linen,7,4)
 }
 return g
};
function loadAt(s,v,j){
 const mask=v?.docked;
 if(!mask?.length||s.k<3||s.k===3&&j===1)return 'shelf';
 if(!mask[j])return 'carried';
 if(s.k===3&&s.handover>=1)return 'shelf';
 return 'pan'
}
function berth(s,v,j){
 const role=loadAt(s,v,j);
 if(role==='carried')return;
 const start=at(s.dyebrook,j);
 if(role==='shelf')return sockets[j].slice();
 const u=s.k===3?ease(.083,.928,s.handover):0;
 const p=blend(start,sockets[j],u);
 p[1]+=.476*sin(PI*u);return p
}
function shelving(o,dyed){
 const {part,s}=o;
 const plank=part('杉木收花架');
 slab(plank,0,.519,-6.886,5.46,.204,1.621,.168,wood,oak,dark);
 for(const j of [0,1]){
  const [x,y,z]=sockets[j];
  slab(plank,x,.702,z,.99,y-.702,1.055,.111,dark,dyed?0x457986:0x6c6233,wood);
  for(let d of [-1,1]){
   const foot=dyed?-3.575:-1.069;
   plank.box(x,(foot+.569)*.5,z+.487*d,.257,.569-foot,.171,wood);
   plank.box(x,.342,z+.487*d,.296,.096,.209,dark);
   plank.tube([x,.337,z+.487*d],[x*.796,.523,z+.487*d],.053,.061,oak,7)
  }
 }
 // The tray itself will be picked up, with the seal still on it.
 const tray=part(dyed?'晒布架 · 梭匣':'蜂园 · 木盘',false,(n,t,v)=>{
  s.step(t,v);
  n.active=!s.outbound;n.setPosition(...pan)
 });
 mount(tray,trayShape(dyed),0,0,0,1);
 const stages=['左','右'];
 for(const j of [0,1]){
  const piece=part((dyed?'染花溪 · 小梭 ':'蜂园 · 蜡印 ')+stages[j],false,(n,t,v)=>{
   const p=berth(s,v,j);n.active=!s.outbound&&!!p;
   if(p)n.setPosition(...p)
  });
  mount(piece,L.dispatch(dyed?'dyebrook':'beegarden',!!j),0,0,0,1)
 }
 s.receive=(v,t,f)=>{
  if(s.k<3||v.turn!==0||v.status!=='playing')return false;
  const lane=(v.postRoutes?.length?v.postRoutes:[v.postRoute]).findIndex(a=>a?.[0]===f.i);
  if(lane<0||!sockets[lane])return false;
  const q=ease(.108+.079*lane,.758+.047*lane,t);
  const p=blend(sockets[lane],[f.x,f.y,f.z],q),arc=sin(PI*q);
  nudge(f.n,p,arc,lane,dyed,false);
  return true
 };
 s.freight=(n,u,j,x,y,z)=>{
  const r=ease(.159,.969,u),p=blend([x,y,z],at(dyed,j),r);
  nudge(n,p,sin(PI*r),j,dyed,true);
  return [...p,1]
 }
}
function nudge(n,p,arc,lane,dyed,final){
 const d=lane?1:-1;
 p[0]+=d*(dyed?.412:.227)*arc;
 p[1]+=arc*(final?.93:1.193);
 n.setScale(1,1,1);n.setPosition(...p);
 n.setRotationFromEuler((dyed?-8:13)*arc,d*arc*(dyed?37:16),d*arc*6.46)
}
// A visible change of level belongs to this length of cloth, not to
// its timer. The new yard starts at exactly the old yard's last row.
const rows=[0,.137,.282,.433,.581,.681];
function worked(s,t,dt){
 const share=s.exitAt>=0?1:clip(s.progress);
 if(s.worked<0||s.reduced)s.worked=share;
 else{
  s.worked+=(share-s.worked)*(1-exp(-8.164*dt));
  if(abs(s.worked-share)<.00045)s.worked=share
 }
 const slot=s.k;
 const partial=line(rows[slot],rows[slot+1],s.worked);
 s.unroll=slot===4?line(partial,1,ease(.142,.893,s.final)):partial;
}
function start(o,dyed){
 const {s}=o;
 s.waxValley=true;s.bouquet=false;s.dyebrook=dyed;s.beegarden=!dyed;
 s.prints=W.waxHollows.brush(s,dyed);
 pulse(o,dyed?spindle:catchPin,dyed?null:gate);
 const {step,reset,begin,pulse:tap}=s;
 s.pulse=t=>{
  const active=!s.reduced&&t-s.flash>1.839;
  tap(t);
  if(active)window.__windHost?.sceneAccent?.(dyed?'dyebrook':'beegarden',dyed?-.171:.109)
 };
 const lengths=dyed?[1.934,2.331,2.616,2.734,4.319]:[1.911,2.027,2.522,2.681,3.161];
 s.reset=(v,t)=>{
  reset(v,t);s.handover=s.final=s.wake=s.swing=0;
  s.worked=-1;s.unroll=rows[s.k];s.outbound=false;s.rung=false;s.wag=0;
  s.transit=false;s.firstFlight=null
 };
 s.reset({},0);
 s.step=(t,v)=>{
  const dt=clip(t-s.ticked,0,.12);
  step(t,v);
  const q=s.final=s.exitAt<0?0:s.reduced?1:clip((t-s.exitAt)/lengths[s.k]);
  const elapsed=max(0,t-s.flash),wave=s.reduced?0:sin(elapsed*6.132)*exp(-1.81*elapsed);
  const swivel=s.reduced?0:sin(s.angle)*.193;
  s.swing=swivel+.57*wave;
  s.wake=ease(.019,.33,elapsed)*(1-ease(1.011,1.845,elapsed));
  s.wag=s.reduced?0:sin(9.11*elapsed)*s.wake;
  worked(s,t,dt);
  if(!s.reduced&&!s.rung&&s.k===4&&q>.302){
   s.rung=true;window.__windHost?.sceneAccent?.(dyed?'dyebrook':'beegarden',.131)
  }
 };
 s.begin=t=>{begin(t);return lengths[s.k]*1000};
 s.follow=v=>{
  const {yaw,pitch,distance,aim}=v,close=s.k>=3;
  return u=>{
   const q=ease(.012,.922,u),lift=s.k===4&&dyed?ease(.113,.918,u):0;
   s.finishX=(dyed?-.426:.313)*q*(close?.264:1);
   s.liftLens=(close?.579:1.082)*q+1.012*lift;
   v.yaw=line(yaw,dyed?6.086:-5.168,q);
   v.pitch=line(pitch,close?24.822:16.764,q)-11.814*lift;
   v.distance=line(distance,close?9.227:13.469,q)+2.336*lift;
   v.aim=line(aim,close?-7.143:-9.482,q)-1.379*lift;v.setLens(0)
  }
 };
 shelving(o,dyed)
}
W.waxReel=Object.freeze({pan,spindle,gate,catchPin,at,loadAt,sockets,berth,nudge,trayShape,start});
})(window.WindSpace);
