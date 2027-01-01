/* A small side-wheel launch, cut to the same two leaves on the stage.
 * Local -Z is forward. Both the route camera and the real prop use the
 * same rigid hull transform. The two nursery pots sit below the boom. */
(function(W){
'use strict';
const {sin,cos,PI,max}=Math,T=2*PI;
const {tint,mix,clip}=W,{mount,slab}=W.breakfast;
const C=W.caisson,B=W.contactBook;
const deep=0x224858,teal=0x257269,white=0xffefce,toast=0xc58245;
const ochre=0xf1aa31,brick=0xbc4a2d,bark=0x774127;
const deck=.324,staff=[-.212,1.074,.225],paddle=[0,.143,.059];
const scale=.3217,heel=.057;
const turn=([x,y,z],a)=>[x*cos(a)+z*sin(a),y,z*cos(a)-x*sin(a)];
const shift=(p,q)=>p.map((x,i)=>x+q[i]);
function pose(stop,inlet=0,t=0){
 const [x,z,a]=C.rail(inlet),yaw=-a;
 const p=inlet>0?[C.X+x,C.water,C.Z+z]:stop.boat.slice();
 p[1]+=.0096*sin(t*2.973);
 const world=q=>shift(p,turn(q,yaw));
 // One cross-pin turns both paddle wheels. Neither reverses at a
 // landing or when the horizontal wheel starts its ascent.
 const crank=(C.start-inlet-stop.station)/.328;
 return {p,yaw,world,crank}
}
function sheet(lane,t=0){
 const side=lane?1:-1;
 const wind=.614+heel*sin(t*2.314);
 const yaw=PI/2-side*wind;
 const middle=shift(staff,[.056,0,0]);
 const pos=shift(middle,turn([side*scale*B.width*.5,0,0],yaw));
 return {yaw,pos,scale,outer:shift(middle,turn([side*B.width*scale,0,0],yaw)),
  place:p=>shift(pos,turn(p.map(x=>x*scale),yaw))}
}
function round(g){
 // The waterline, sheer, white gunwale and painted boot stripe share
 // their samples. A real stem closes the bow even from a low angle.
 const line=[[-.277,.187,deep],[-.209,.618,deep],[-.05,.883,brick],
  [.052,.942,brick],[.075,.952,white],[.233,1,white],[.27,1.02,teal],
  [.311,1.022,teal],[.329,.948,white],[.324,.892,toast]];
 const at=(a,r,y)=>{
  const u=cos(a),v=sin(a);
  const taper=.912+.135*v-.058*cos(2*a);
  const lip=.114*max(0,-v)**6+.03*v*v;
  return [.656*r*u*taper,y+lip*clip((y+.246)/.566),1.721*v*(.82+.182*r)-.094]
 };
 g.patch(52,line.length-1,(u,v,i,j)=>{
  const [y,r,c]=line[j],a=T*u;
  return [...at(a,r,y),tint(c,.872-.138*cos(a)+.069*cos(2*a-1.2))]
 });
 g.patch(52,1,(u,v)=>[...at(T*u,v*.187,-.277),deep]);
 g.patch(52,5,(u,v)=>{
  const [x,y,z]=at(T*u,.892,deck);
  return [x*v,deck+(y-deck)*v,z*v-.094*(1-v),mix(0xf3c483,toast,v)]
 });
 for(let d of [-1,1]){
  const pin=[d*.492,.555,.535];
  g.tube([d*.388,.311,.424],pin,.032,.036,bark,9);
  g.tube(pin,[d*.509,.348,-.412],.026,.026,bark,9);
  g.tube([d*.556,.143,paddle[2]],[d*.826,.143,paddle[2]],.076,.062,deep,12);
  for(const a of [-1,1]){
   const h=d*.444;
   g.ball(h,.303,.647*a,.054,.051,.061,ochre,10,5)
  }
 }
 // A low, arched cabin and a short funnel tucked under the sail.
 slab(g,0,.354,.91,.654,.283,.564,.082,deep,white,teal,.036,5);
 slab(g,0,.626,.906,.749,.059,.634,.048,teal,0x6caca3,teal,.019,4);
 for(let d of [-1,1]){
  g.box(.137*d,.495,1.193,.178,.119,.017,deep);
  g.box(.327*d,.495,.879,.012,.14,.311,deep)
 }
 g.turned(-.126,.666,.997,[[.102,0,deep],[.104,.238,ochre],[.122,.262,deep],[.119,.319,deep],[.036,.327,deep]],17);
 g.tube([staff[0],deck,staff[2]],[staff[0],1.48,staff[2]],.038,.022,bark,10);
 g.ball(staff[0],1.471,staff[2],.051,.052,.051,ochre,11,7);
 g.turned(.011,.396,-1.448,[[.079,0,bark],[.089,.086,teal],[.086,.112,white],[.015,.135,ochre]],12)
}
function wheel(g){
 for(const d of [-1,1]){
  const r=.294,x=d*.76;
  const ring=(a,b,c)=>[d*c,b*cos(a),b*sin(a)];
  g.tube([d*.616,0,0],[d*.841,0,0],.073,.059,brick,13);
  g.ball(d*.842,0,0,.029,.05,.05,ochre,9,6);
  g.patch(33,3,(u,v,i,j)=>{
   const [w,h]=[[.658,.25],[.66,r],[.811,r],[.813,.25]][j];
   return [...ring(T*u,h,w),tint(j<2?bark:brick,.91+.094*cos(T*u))]
  });
  for(let i=0;i<10;i++){
   const a=T*i/10,b=a+.024;
   g.tube([x,0,0],ring(a,.268,.76),.026,.021,brick,6);
   g.panel(ring(a,.22,.658),ring(a,.22,.81),ring(b,.333,.81),ring(b,.333,.658),brick,toast)
  }
 }
}

// The brass-edged rack is tied to the hull, not the dock. Pocket
// coordinates describe the underside of the object at rest.
const rack=.428;
const berth=(k,j)=>[0,rack,k===3?-.852:j?-1.116:-.582];
function cradle(g){
 slab(g,0,deck,-.85,.531,rack-deck,1.058,.089,bark,toast,teal,.019,4);
 for(const d of [-1,1]){
  g.box(d*.22,rack+.027,-.849,.039,.068,.967,bark);
  for(const j of [-1,1])g.ball(d*.22,rack+.062,-.85+j*.383,.023,.016,.023,ochre,7,3)
 }
}
function* launch(o){
 const {part,s}=o,frame={};
 const hull=part('水梯 · 走出小剧场的船',false,n=>{
  const {p,yaw}=s.launch;
  n.setPosition(...p);n.setRotationFromEuler(0,yaw*C.D,0)
 });
 hull.holds=frame;round(hull);cradle(hull);
 yield;
 const rim=part('水梯 · 两侧的明轮',false,n=>{
  n.setPosition(...paddle);n.setRotationFromEuler(-s.launch.crank*C.D,0,0)
 });
 rim.restOn=frame;
 wheel(rim);
 for(let lane=0;lane<2;lane++){
  yield;
  const flag=part('水梯 · 从前一幕带来的帆 '+lane,false,n=>{
   const q=sheet(lane,s.windAt);
   n.setPosition(...q.pos);n.setRotationFromEuler(0,q.yaw*C.D,0)
  });
  flag.sailprint=true;
  flag.restOn=frame;
  mount(flag,B.centred(lane),0,0,0,scale);
  const w=scale*(B.width+.053),sign=lane?1:-1;
  flag.tube([-sign*(w*.5+.012),.164,-.038],[sign*(w*.5+.025),.164,-.038],.023,.018,bark,8);
  flag.ball(sign*(w*.5+.024),.164,-.038,.029,.029,.027,ochre,8,5)
 }
 return frame
}
W.liftBoat=Object.freeze({pose,sheet,berth,launch,round,wheel,deck,paddle,staff,scale,rack,turn,shift});
})(window.WindSpace);
