/* When the cable levels off, the parcel goes out first on a folding
 * delivery arm. The passenger follows across the same doorway.
 * The seven stations have real landing sites, in destination coordinates. */
(function(W){
'use strict';
const {min,max,cos,sin,sqrt,hypot,atan2,PI}=Math;
const {smooth,clip,Shape}=W,{seat,shoot}=W.JourneyBridge,D=180/PI;
const line=(a,b,t)=>a+(b-a)*t,blend=(a,b,t)=>a.map((x,i)=>line(x,b[i],t));
const f=(a,b,u)=>smooth((u-a)/(b-a)),area=k=>k*k*k*(1-.5*k);
// x, height of the *deck*, z, car scale. The deck is supported by
// piles, never by a layer of scenery placed across the playing surface.
const piers={
 snow:[-3.923,.713,-4.79,.227],
 cloud:[-4.111,.669,-5.49,.239],
 summit:[2.943,.378,-4.563,.204],
 // Leave the west signal post on the lake side of the lens. The
 // last tread meets the ice to the left of the boathouse float.
 mirrorice:[-3.593,.581,-6.038,.232],
 canal:[-4.494,.477,-5.43,.238],
 glassbay:[-2.517,.445,-4.467,.183],
 airfield:[-4.464,.451,-6.29,.246]
};
function lineOfTravel(land,stop,place){
 const {terminal:X,height,slope}=land,Y=height(X);
 const [x,y,z,s]=piers[place];
 const start=[x-X*s,y-(Y+stop.platform[1])*s,z];
 const local=a=>a.map((v,i)=>(v-start[i])/s),world=a=>a.map((v,i)=>start[i]+v*s);
 const open=W.roadLens(land,'lift',.5);
 const L=hypot(1,slope),rate=open.speed/L;
 const brake=.373,duration=X/(rate*(brake+.5*(1-brake)));
 function approach(u){
  const end=clip((u-brake)/(1-brake)),t=open.t+u*duration;
  const d=duration*rate*(u-(1-brake)*area(end));
  const speed=rate*L*(1-smooth(end));
  const slack=1-f(.37,.975,u),weight=f(.013,.968,u);
  const pitch=(.206*cos(t*2.327)-1.127*sin(PI*end))*slack;
  const roll=.741*sin(1.64*t)*slack;
  const h=height(d);
  const lift=blend([open.aim[0],open.aim[1],0],[-.174,-2.099,.557],weight);
  const aim=[d+lift[0]+.643*sin(PI*weight),h+lift[1],lift[2]];
  // A slight move ahead of the car shows the pole catch, then the door.
  const delta=open.eye.map((v,i)=>v-open.aim[i]);
  const yaw=line(atan2(delta[0],delta[2]),.143,weight)+.187*sin(PI*weight);
  const len=line(hypot(delta[0],delta[2]),10.487,weight);
  const eye=[aim[0]+len*sin(yaw),aim[1]+line(delta[1],.837,weight),aim[2]+len*cos(yaw)];
  return {t,travel:[d,h,0],rot:[roll,0,pitch],speed,progress:open.progress+L*d,
   eye,aim,fov:line(open.fov,44.44,weight),doors:0,unload:0}
 }
 return {X,Y,duration,open,approach,world,local,start,s}
}
W.cableTravel=lineOfTravel;
function parcelPath(a,b,k){
 const X=1-f(.068,.339,k),out=f(.333,.638,k),shelf=f(.624,.934,k);
 const y=a[1]+.092*f(0,.095,k)-.247*f(.242,.517,k);
 const h=line(y,b[1]+.139,shelf)+.183*sin(PI*shelf)-.139*f(.918,1,k);
 return [X*a[0]+shelf*b[0],h,line(a[2],b[2],out)]
}
W.deliveryArmPath=parcelPath;

// A short timber stair to the actual first island of the chapter.
// The landing is kept outside the interaction rectangle of the tokens.
function approachStair(g,p,stop){
 const [x,y,z,s]=piers[p.to],h=stop.platform[1];
 const reaches={
  snow:[-2.113,-3.861,.02],cloud:[-2.369,-3.703,-.025],summit:[4.174,-3.674,0],
  mirrorice:[-2.814,-3.761,-.125],canal:[-2.275,-3.824,0],glassbay:[-1.243,-3.661,0],
  airfield:[-2.761,-3.99,-.013]
 };
 const [X,Z,Y]=reaches[p.to];
 const a=3.094,b=2.851,lengthX=(X-x)/s-a,lengthZ=(Z-z)/s-b;
 const distance=hypot(lengthX,lengthZ),dy=(y-Y)/s;
 // The shore may bend around the end of the platform. Give each tread
 // a horizontal top and two small stringers down to the rocks.
 const N=max(4,Math.round(dy/.201)),width=1.229;
 const u=i=>[a+lengthX*i,h-dy*i,b+lengthZ*i];
 const angle=atan2(lengthX,lengthZ),q=cos(angle),w=sin(angle);
 const shade=0x79503c,cedar=0xbb8657,caramel=0xe6b778;
 const rim=(t,r,H)=>{const [x,y,z]=u(t);return [x+r*q,y+H,z-r*w]};
 for(let i=0;i<N;i++){
  const [A,B,C]=u((i+.5)/N);
  g.box(A,B-.083,C,width,.136,distance/N+.026,i%3?cedar:0xc39060,angle);
  g.box(A+.41*w*distance/N,B-.018,C+.41*q*distance/N,width,.041,.057,caramel,angle)
 }
 for(const r of [-.486,.486]){
  g.tube(rim(0,r,-.18),rim(1,r,-.18),.105,.105,shade,8);
  if(distance>3)for(let i=1;i<4;i++){
   const [a,b,c]=rim(i/4,r,-.18);
   g.box(a,b-1.114,c,.128,2.248,.181,shade,angle)
  }
 }
 if(p.to==='cloud'){
  // The cloud city is built on high stone needles with warm grassy caps.
  // Carry the feet of both back trestles into one of these needles.
  const base=new Shape();
  base.turned(0,h-3.074,0,[
   [2.518,-21.511,0x625378,1.981],[3.095,-9.38,0x91819d,2.92],
   [4.429,-5.862,0xbd9397,3.972],[4.974,-1.054,0xdeaf8b,4.632],
   [5.012,-.47,0xa4857c,4.617],[5.103,-.361,0x56805f,4.82],
   [5.004,-.19,0x80a75c,4.792],[4.775,0,0xa6c071,4.443],[0,.087,0xacc779]],32);
  W.breakfast.mount(g,base,1.046,0,-.936,1);
  for(let j=0;j<13;j++){
   const r=.694+.313*sin(j*1.488),t=.144+PI*j/12;
   g.ball(1.14+4.463*cos(t),h-3.039,-.911+4.287*sin(t),r,.451*r,.824*r,j%3===2?0x9ab872:0x78ac72,11,6)
  }
  for(let j=0;j<9;j++){
   const X=-2.616+j*1.11;
   g.ball(X,h-6.98+.55*sin(j*2.082),2.018+1.874*cos(j*.644),2.147,1.851+cos(j*1.28)*.482,1.84,
    (a,b)=>W.mix(0xba9aac,0xffdeb6,smooth(.54+.75*b)),12,8)
  }
 }
}

// Each entrance is on the right-hand apron of the puzzle that has just
// cleared. The x-axis along the cable always points into the new country.
// Last three numbers give the landing of the short stair back to the board.
const gates={
 coast:[5.661,.333,1.893,.276,3.824,0,2.179],
 rail:[5.293,.394,2.338,.283,3.827,.01,2.394],
 falls:[6.383,.928,1.182,.257,4.239,.034,1.574],
 lavender:[6.425,1.141,2.596,.271,3.924,-.052,2.846],
 windcourt:[6.698,.897,2.451,.308,3.769,.048,2.677],
 library:[5.151,.348,.997,.247,3.812,.002,1.314],
 kitehouse:[5.462,.359,1.327,.259,3.684,0,1.553]
};
function wharf(p,a,r){
 const [x,y,z,s,X,Y,Z]=gates[p.from];
 const g=new Shape(),k=new Shape(),b=r.floorY;
 const timber=0x8f654b,rust=0xb16142,ink=0x234748,gilt=0xd4a864;
 const cream=0xffe1ae,jade=0x467c70,green=0x4c794d;
 const stripe={coast:0x45899b,rail:0xa34734,falls:0x368a71,lavender:0x786f98,windcourt:0xd39a49,library:0x295950,kitehouse:0xad6353}[p.from];
 const off=-2.97;
 for(const sign of [-1,1]){
  const d=sign*1.478;
  g.box(-.393,b-.241,d,5.943,.229,.179,timber);
  for(let i=0;i<5;i++){
   const h=i+1,u=1.163+.224*i;
   g.box(-.396,b-.071,u*sign,5.944,.142,.222,i%2?0xda9f69:0xe2ad75)
  }
  g.box(-.395,b-.167,2.174*sign,5.979,.264,.107,ink);
  g.box(-.395,b-.102,2.219*sign,5.996,.047,.049,gilt);
  for(const u of [-3.108,-1.057,1.387,2.349]){
   const t=1.646*sign,h=max(2.128,(y+.37)/s);
   g.box(u,b-h*.5-.159,t,.204,h,.173,timber);
   g.box(u,b-.513,t,.237,.098,.211,stripe);
   g.box(u,b-h,t,.33,.329,.32,ink);
   const w=u<-2||u<0?1:-1;
   g.tube([u,b-1.337,t],[u+.534*w,b-.33,t],.081,.083,timber,8)
  }
 }
 for(let j=0;j<4;j++)g.box(-3.238+.229*j,b-.071,0,.228,.142,2.233,0xe3ae75);
 // The two wire ends terminate behind a paired, painted frame.
 for(const z of [.537,-1.937]){
  const h=a*.139*off;
  g.box(off,(b+h)*.5,z,.178,h-b+.768,.195,ink);
  g.box(off,b+.178,z,.231,.364,.238,jade);
  g.box(off,h+.421,z,.226,.124,.239,gilt)
 }
 const h=a*.139*off;
 g.box(off,h+.294,-.836,.491,.244,3.145,ink);
 g.box(off,h+.471,-.836,.543,.118,3.153,stripe);
 for(const w of [0,-1.742]){
  g.tube([off-.185,h,w],[off+.094,h,w],.147,.106,gilt,14);
  g.box(off,h+.115,w,.161,.177,.186,ink)
 }
 const rear=(X-x)/s,end=(Z-z)/s,H=(y-Y)/s,N=max(5,Math.ceil(H/.18));
 const dx=-3.325-rear,dz=1.481-end,yaw=atan2(-dz,dx),len=hypot(dx,dz);
 const deck=i=>[rear+i*dx,b-H*(1-i),end+i*dz];
 for(let j=0;j<N;j++){
  const [u,h,w]=deck((j+.5)/N);
  g.box(u,h-.061,w,len/N+.017,.171,1.142,j%2?0xbc8b56:0xd49657,yaw)
 }
 for(const f of [-1,1]){
  const p=(t,c)=>{const [x,y,z]=deck(t);return [x+sin(yaw)*.449*f,y+c,z+cos(yaw)*.449*f]};
  g.tube(p(0,-.168),p(1,-.168),.094,.094,timber,7);
  if(len>4.8)g.tube(p(.5,-.16),p(.5,-H-1.07),.096,.117,timber,8)
 }
 // The last station's colours survive as enamel on a low semaphore.
 g.box(-2.551,b+.537,1.637,.082,1.114,.079,ink);
 g.ball(-2.551,b+1.116,1.637,.079,.073,.079,gilt,9,6);
 g.box(-2.551,b+.261,1.637,.146,.412,.146,jade);
 k.box(0,0,0,.911,.153,.097,stripe);k.box(.276,0,0,.094,.157,.105,cream);
 k.tube([-.347,0,-.121],[-.347,0,.145],.083,.078,gilt,12);
 const pack=(n,t,speed)=>{
  const a=.787*smooth(speed/4.18);
  n.setPosition(-2.551+.347*cos(a),b+.961+.347*sin(a),1.637);n.setRotationFromEuler(0,0,D*a)
 };
 return {g,k,pack}
}

const mask=(n,layer)=>{n.layer=layer;for(const c of n.children)mask(c,layer)};
function takeoff(story,route,land,old){
 const {X,Y,open,duration,approach}=route;
 const [x,y,z,s]=gates[story.from];
 const start=[x+s*X,y+s*(Y+3.422),z];
 const from=a=>a.map((v,i)=>(v-start[i])/s);
 const world=a=>a.map((v,i)=>start[i]+v*s);
 const prior={eye:from(old.eye),aim:from(old.focus),fov:old.fov};
 const focus=[-X-.036,-Y-2.171,.389],watch=[-3.37,1.758,10.126];
 const angle=b=>atan2(b[0],b[2]),span=b=>hypot(b[0],b[2]);
 const high=prior.eye.map((v,i)=>v-prior.aim[i]);
 const low=open.eye.map((v,i)=>v-open.aim[i]);
 const aimFrom=(a,b,aim,k,lift,fov)=>{
  const yaw=line(angle(a),angle(b),k),reach=line(span(a),span(b),k);
  const eye=[aim[0]+sin(yaw)*reach,aim[1]+line(a[1],b[1],k)+lift,aim[2]+cos(yaw)*reach];
  return {eye,aim,fov}
 };
 const look=1.79,seconds=look+duration;
 const crossing=u=>{
  const dt=seconds*u,t=open.t+dt-seconds;
  const a=clip(dt/look),b=clip((dt-look)/duration);
  const path=approach(1-b);
  const [X,Y]=path.travel.map(n=>-n),swing=f(0,.618,b);
  const present={travel:[X,Y,0],rot:[.741*sin(1.64*t)*swing,0,.206*cos(t*2.327)*swing],
    progress:open.progress+X*hypot(1,land.slope),speed:path.speed,t};
  if(a<1){
   // Look down the stair, keeping the original terrain at its correct
   // scale right through the discovery of the departure trestle.
   const k=smooth(a),q=f(0,.973,a);
   const aim=blend(prior.aim,focus,q);
   aim[1]-=1.12*sin(PI*q);
   return {...present,...aimFrom(high,watch,aim,k,4.17*sin(PI*k),
    line(prior.fov,44.21,k)+3.81*sin(PI*k)),part:b}
  }
  const k=smooth(b),d=blend([-.036,-2.171,.389],open.aim,k);
  const aim=[X+d[0]+.599*sin(PI*k),Y+d[1],d[2]];
  return {...present,...aimFrom(watch,low,aim,k,-.479*sin(PI*k),
   line(44.21,open.fov,k)+1.73*sin(PI*k)),part:b}
 };
 return {world,from,start,s,seconds,crossing}
}
W.uphillView=takeoff;
// The air at the edge of each station thins before the far bank
// comes into view. Tint only the distant layers, never the rigging,
// passenger, occupied platform or luggage.
function valleyAir(road){
 const {cc,terrain}=road,cloth=road.keep(W.paint(cc,true));
 const mist=new cc.Color(255,255,255,0),list=[];
 for(const n of terrain.children){
  if(n.name==='Wind·接站的钢索')continue;
  const r=n.getComponent(cc.MeshRenderer);
  if(r)list.push([r,r.getSharedMaterial(0)])
 }
 let last=-1,solid=true;
 return k=>{
  const alpha=Math.round(255*clip(k));
  if(last===alpha)return;
  last=alpha;
  if(solid!==(k>=1)){
   solid=k>=1;
   for(const [r,mat] of list)r.setSharedMaterial(solid?mat:cloth,0)
  }
  if(!solid){mist.a=alpha;cloth.setProperty('mainColor',mist)}
 }
}
W.rollCable=async(road,v)=>{
 const veil=road.valleyAir=valleyAir(road);
 const {root,carrier,cam,cc,land,story,lens,terrain,stop,route,guest,origin,upper}=road;
 const side=takeoff(story,route,land,road.start),{world,crossing,s,seconds}=side;
 const layer=root.layer;
 const wire=terrain.children.find(n=>n.name==='Wind·接站的钢索');
 const mount=()=>{
  root.setPosition(...side.start);root.setScale(s,s,s);
  cam.enabled=false;upper.active=false;
  const aim=v.root.layer;
  mask(origin,aim);mask(carrier,v.reflection?.layer??aim);
  if(wire)wire.layer=aim
 };
 let away=false;
 const release=()=>{
  if(away)return;
  away=true;
  root.setScale(1,1,1);root.setPosition(0,0,0);
  mask(origin,layer);mask(carrier,layer);
  if(wire)wire.layer=layer;
  upper.active=true;cam.enabled=true
 };
 mount();
 await road.move(v,'leave',seconds*1000,u=>{
  const p=crossing(u),{travel,rot,progress,speed,eye,aim,fov,t}=p;
  if(p.part>.105)release();
  veil(f(.124,.494,p.part));
  if(p.part>.828)origin.active=false;
  road.march=.5*u;road.offset=progress;
  carrier.setPosition(...travel);carrier.setRotationFromEuler(...rot);
  for(const run of road.anim)run(p);guest.frame(t,speed,progress);
  road.dockState={x:travel[0],y:travel[1],speed,doors:0,unload:0,linked:!away,outbound:true};
  shoot(v,world(eye),world(aim),fov);
  if(away){
   lens.setPosition(...eye);lens.lookAt(new cc.Vec3(...aim));
   cam.fov=fov;cam.camera?.update(true)
  }
  road.surface?.draw(p)
 });
 release();
};

// A telescoping wooden pull-out with a pair of brass ferrules. Its two
// elbows stay on opposite sides of the door. The seat side stays clear.
function porter(road,light,stop){
 const {frame,goods,attachment:a,pivot,s}=road.parcel;
 const b=stop.drop,root=road.node('手信接驳架',road.carrier);
 const {gift}=road.story;
 const sole=({ticket:.082,drop:.017,ribbon:.021,knot:.021,pane:.042})[gift]||0;
 const honey=0xeac070,oak=0x874c2d,iron=0x285950;
 const tray=new Shape();
 tray.turned(0,0,0,[[0,-.056,oak],[.243,-.048,oak],[.264,-.026,honey],[.264,-.009,honey],[.25,0,iron],[0,0,oak]],24);
 const disc=light('小木铲',tray,root);
 const bars=[];
 for(let j=0;j<3;j++){
  const g=new Shape(),r=.036-.004*j;
  g.tube([0,0,0],[0,0,1],r,r,j===1?oak:iron,10);
  for(const t of [.079,.904])g.tube([0,0,t],[0,0,t+.081],r+.011,r+.011,honey,10);
  const link=light('折臂 '+j,g,root);
  const joint=new Shape();joint.ball(0,0,0,.048,.051,.048,honey,12,7);
  const cap=light('转轴 '+j,joint,root);
  bars.push((p,q)=>{
   const x=q[0]-p[0],y=q[1]-p[1],z=q[2]-p[2],len=hypot(x,y,z);
   link.active=len>.018;link.setPosition(...p);link.setScale(1,1,max(.002,len));
   link.setRotationFromEuler(-atan2(y,hypot(x,z))*D,atan2(x,z)*D,0);cap.setPosition(...p)
  })
 }
 const base=[a[0],a[1]-.133,a[2]],ax=base[0];
 road.anim.push(p=>{
  const k=p.unload||0,pos=parcelPath(a,b,k),top=pos[1]+s*sole;
  frame.setPosition(pos[0],pos[1]+pivot,pos[2]);
  root.active=!!p.transfer;
  if(!root.active)return;
  const retract=p.fold||0;
  // On delivery the empty rack folds back in the reverse order,
  // hidden just below the rim of the brass tray.
  const target=retract?parcelPath(a,b,1-retract):pos;
  const y=retract?target[1]+s*sole-.214*sin(PI*retract):top;
  const wrist=[target[0],y-.041,target[2]];
  const inside=[min(ax,max(0,target[0]*(1-f(.82,1.073,target[2])))),y-.111,a[2]];
  const outside=[target[0]* (1-f(1.217,1.662,target[2])),y-.114,target[2]];
  disc.setPosition(wrist[0],y,wrist[2]);
  bars[0](base,inside);bars[1](inside,outside);bars[2](outside,wrist)
 })
}
W.buildCableStop=function(road,light){
 const {story,land}=road;
 const stop=road.stop=W.hillStop(story,road.ride);
 const base=road.upper=road.node('风停靠的山站');
 const path=road.route=lineOfTravel(land,stop,story.to);
 const stair=new Shape();stair.name='落到岸边的杉木小梯';
 approachStair(stair,story,stop);stop.parts.push(stair);
 const origin=road.origin=road.node('从落子处延伸的候车台');
 origin.setPosition(-path.X,-path.Y,0);
 const entrance=wharf(story,story.grade,road.ride);
 const board=light('一头是花田，一头是月台',entrance.g,origin);
 const flag=light('放行的旗子',entrance.k,origin);
 road.anim.push(p=>entrance.pack(flag,p.t,p.speed));
 base.setPosition(path.X,path.Y,0);
 for(const g of stop.parts){
  const n=light(g.name,g,base);
  if(g.run)road.anim.push(p=>g.run(n,p.t,p.speed,p.progress,p.doors))
 }
 porter(road,light,stop)
};

W.receiveCable=async(road,v)=>{
 const {carrier,guest,story,route,cam,cc,lens,root,terrain}=road;
 const {duration,approach,s,start,world,local,X,Y}=route;
 const dest=seat(v),goal={eye:local(dest.eye),aim:local(dest.focus),fov:dest.fov};
 const clock=approach(1);
 const render=v.root.layer,mirror=v.reflection?.layer??render;
 let mounted=false,done=false;
 const group=(n,layer)=>{n.layer=layer;for(const c of n.children)group(c,layer)};
 const tie=()=>{
  if(mounted)return;
  mounted=true;cam.enabled=false;
  root.setPosition(...start);root.setScale(s,s,s);
  group(root,render);group(carrier,mirror);
  // The far side of the valley is no longer visible from the dock.
  // Only the lines and terminal remain, with their real load.
  for(const n of terrain.children)if(n.name!=='Wind·接站的钢索')n.active=false
 };
 function paint(p){
  const {t,travel,rot,speed,progress,eye,aim,fov}=p;
  carrier.setPosition(...travel);carrier.setRotationFromEuler(...rot);
  for(const run of road.anim)run(p);
  guest.frame(t,speed,progress);
  if(!mounted){
   lens.setPosition(...eye);lens.lookAt(new cc.Vec3(...aim));cam.fov=fov;cam.camera?.update(true);
   road.surface?.draw(p)
  }
  shoot(v,world(eye),world(aim),fov);
  road.offset=progress;
  road.dockState={x:travel[0],y:travel[1],speed,doors:p.doors,unload:p.unload,fold:p.fold||0,linked:mounted}
 }
 cam.enabled=true;
 await road.move(v,'cable',duration*1000,u=>{
  road.march=.5+.5*u;
  road.valleyAir(f(.836,.531,u));
  if(u>.836)tie();
  paint(approach(u))
 });
 if(!mounted)tie();
 const here=(x,y,z)=>[X+x,Y+y,z];
 const walkIn={eye:here(3.416,-1.845,6.501),aim:here(-.285,-2.246,.798),fov:43.78};
 const byPost={eye:here(3.043,-1.914,6.053),aim:here(-.264,-2.327,.931),fov:43.44};
 const out={eye:here(.346,-2.063,6.757),aim:here(.041,-2.446,1.978),fov:42.6};
 const mix=(a,b,t)=>({eye:blend(a.eye,b.eye,t),aim:blend(a.aim,b.aim,t),fov:line(a.fov,b.fov,t)});
 let now=clock.t,phase=clock;
 const beat=async(label,length,view)=>{
  // A single renderer and time source drive the slider, the avatar,
  // the level shot and the mechanical delivery arm, including resume.
  const old=phase,t0=now;
  await road.move(v,label,length*1000,u=>{
   now=t0+length*u;
   phase={...old,t:now,...view(u)};
   paint(phase)
  })
 };
 const take=async(label,fn,fallback,view)=>{
  const task=!road.fast&&fn?fn():null;
  const state=task&&guest.snapshot();
  const seconds=state?.action===label&&state.duration>0?state.duration+.002:fallback;
  await beat(label,seconds,view);
  if(task){
   const last=guest.snapshot();
   if(last.action===label&&!last.closed)throw Error('缆车乘客未完成 '+label);
   if(!await task)console.warn('Cable passenger '+label,last.reason)
  }
 };
 const canWalk=guest.stand&&guest.turn&&guest.walk;
 // The traveller waits for the shelf to be empty. Keep both ends of
 // the transfer visible, then push toward the passenger as she gets up.
 const loading={eye:here(1.337,-.767,11.424),aim:here(.266,-2.212,1.175),fov:46.48};
 await beat('unload',1.578,u=>{
  const k=f(.028,.401,u),transfer=f(.231,.883,u);
  if(!road.ding&&k>.208){
   road.ding=true;window.__windHost?.sceneAccent?.(story.to,.09)
  }
  const fold=f(.886,1.371,u);
  return {...mix(clock,loading,smooth(u)),doors:k,transfer:transfer>0,unload:transfer,fold}
 });
 const standBy=now;
 await take('stand',guest.stand,1.341,u=>{
  // Continue the fold as a function of time through the pose change.
  const fold=f(.886,1.371,1+(now-standBy)/1.578);
  return {...mix(loading,walkIn,smooth(u)),fold,transfer:fold<1,unload:1}
 });
 await take('turn',canWalk?()=>guest.turn(0):null,.673,u=>({
  ...mix(walkIn,byPost,smooth(u)),unload:1,fold:1,transfer:false
 }));
 const floor=road.ride.floorY;
 await take('walk',canWalk?()=>guest.walk([[0,floor,1.09],[0,floor,1.65],[0,floor,2.2]]):null,.178,u=>({
  ...mix(byPost,out,f(0,.732,u)),transfer:false,fold:1
 }));
 const delta=p=>p.eye.map((a,i)=>a-p.aim[i]);
 const A=delta(out),B=delta(goal);
 const azimuth=p=>atan2(p[0],p[2]);
 const reach=p=>hypot(p[0],p[2]);
 await beat('overlook',2.372,u=>{
  const k=smooth(u),q=f(.107,1,u),rise=sin(PI*k);
  const aim=blend(out.aim,goal.aim,q);
  const yaw=line(azimuth(A),azimuth(B),k)+.116*rise;
  const r=line(reach(A),reach(B),k);
  const h=line(A[1],B[1],k)+7.83*rise;
  return {eye:[aim[0]+r*sin(yaw),aim[1]+h,aim[2]+r*cos(yaw)],aim,fov:line(out.fov,goal.fov,k)+1.43*rise,
   doors:1-f(.139,.686,u)}
 });
 root.name='Wind·随旅客到站的缆车';root.setParent(v.root,false);
 road.parked=true;
 const at=v.clock;
 v.platform={
  release(){
   if(done)return;
   done=true;v.platform=null;road.parked=false;road.dispose()
  },
  update(t){
   if(done)return;
   // Continue the traveller's own idle phase, with no second task.
   // Step the carrier only through the chapter clock.
   guest.frame(now+t-at,0,clock.progress)
  }
 };
 v.setLens(0)
};
})(window.WindSpace);
