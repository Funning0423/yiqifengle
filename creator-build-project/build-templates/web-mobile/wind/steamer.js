/* On the same lake as the high viaduct. X is the direction of travel,
 * +Z towards the landing, Y=0 at the top of the floating pier. */
(function(W){
'use strict';
const {PI,sin,cos,sqrt,abs,min,max,exp,hypot,asin,atan2,floor,pow}=Math,T=2*PI,D=180/PI;
const {mix,tint,clip,smooth,random,Shape}=W;
const {morning,value,ease,mount,slab,basket,flower,pulse}=W.breakfast;
const water=-1.25,M=-2.38,N=-8.51,shipTime=6.264;
const travel=q=>{
 // Accelerate only after both lines and the gangway are clear. No
 // deceleration in the last shot. The boat continues into the strait.
 const u=clip((q-.532)/.468),blend=.389;
 return (u<blend?u/2-sin(PI*u/blend)*blend/(2*PI):u-blend/2)*15.73
};
const hull=(f,x,y,z)=>{
 const a=cos(f.pitch),b=sin(f.pitch),c=cos(f.roll),d=sin(f.roll);
 const h=x*b+y*a;
 return [f.x+x*a-y*b,f.y+h*c-z*d,f.z+h*d+z*c]
};
function* prepare(o){
 const {s,k}=o;
 const duration=[2.382,2.719,2.906,3.207,shipTime][k];
 s.bouquet=false;s.packet=true;s.sea=water;
 const source=o.shift(0xe8d9b3,0xffeccb);
 s.openSea={bank:[M,N,-.5,-3],sun:[-23+7*s.sun,12+10*s.sun,-64,2.45]};
 s.disturbance={x:0,z:0,t:-18};
 s.shipFrame=t=>{
  const u=s.reduced?0:t;
  const q=k===4&&s.exitAt>=0?s.reduced?1:clip((t-s.exitAt)/duration):0;
  const l=s.exposure?s.exposure().l:s.into??travel(q);
  const x=M+l,z=N-.03*l*l/(10+l)+.023*sin(.83*u),y=water+.026*sin(1.397*u)+.011*sin(2.137*u);
  return {x,y,z,pitch:.0045*sin(1.401*u)-.011*ease(.532,.723,q),roll:.014*sin(1.76*u),leave:q}
 };
 s.cartFrame=(n,t)=>{
  const f=s.shipFrame(t);
  n.setPosition(f.x,f.y,f.z);n.setRotationFromEuler(f.roll*D,0,f.pitch*D)
 };
 // This is the first moving mesh, before the two wheels and their wake.
 const target=[-1.623,.872,4.522];
 // A pin through the centre of the wheel keeps it in its own plane
 // while the tiller changes elevation. Raise it on a sliding shaft.
 const hinge={};
 let lift=0,stem=null;
 const pose=()=>{
  const head=hinge.anchor;
  if(!stem||!head)return;
  const y=.218+(target[1]-.218)*lift;
  const a=(-90+56*lift)/D;
  stem.setPosition(target[0],y-.19*cos(a+PI/2),target[2]-.19*cos(a));
  head.setPosition(target[0],y,target[2]);head.setRotationFromEuler(a*D,0,0)
 };
 s.extendControl=q=>{lift=q;pose()};
 const shaft=o.part('舵轮 · 升降轴',false,n=>{stem=n;pose()});
 shaft.turned(0,0,0,[[.074,-.782,o.cool],[.083,-.152,o.cool],
  [.104,-.117,o.teal],[.092,0,o.cool],[.091,.019,o.cool]],13);
 shaft.ball(0,0,0,.133,.133,.133,0x345861,12,7);
 const head=o.part('舵轮 · 俯仰销',false,()=>pose());head.holds=hinge;
 head.tube([0,0,-.191],[0,0,-.088],.104,.107,o.core,12);
 const wheel=o.part('值班船员的舵轮',false,(n,t,v)=>{
  s.step(t,v);n.setRotationFromEuler(0,0,-s.angle*D)
 });
 wheel.restOn=hinge;
 wheel.tube([0,0,-.204],[0,0,.099],.106,.126,0x1d514e,14);
 wheel.tube([0,0,.099],[0,0,.14],.137,.086,0xdca450,14);
 const rim=(u,r,z=0)=>[r*cos(u),r*sin(u),z];
 for(let j=0;j<8;j++){
  const a=T*j/8;
  wheel.tube(rim(a,.113),rim(a,.504),.024,.031,o.beam,7);
  wheel.tube(rim(a,.482),rim(a,.601),.045,.034,o.wood,8);
  wheel.ball(...rim(a,.602),.039,.039,.039,0xce8b43,8,5);
  wheel.ball(...rim(a,.484,.047),.027,.027,.021,source,8,5);
  for(let b=0;b<5;b++){
   const u=a+T*b/40;
   wheel.tube(rim(u,.442),rim(u+T/40,.442),.043,.043,0x96542e,8)
  }
 }
 const base=o.part('浮桥 · 舵轮支架和方向标');
 base.turned(target[0],0,target[2]-.112,[[.317,.002,o.core],[.313,.097,o.cool],[.197,.128,o.teal],
  [.107,.137,o.cool]],14);
 const ao=o.part('舵轮 · 缝间',true);
 ao.fade(target[0]-.16,.013,target[2]-.183,.598,.357,o.shade,.582,15);
 s.steamer=yield* W.shipAtLake(o);yield;
 s.pier=yield* W.pierAtLake(o);
 pulse(o,target);
 const reset=s.reset,step=s.step,begin=s.begin,hand=s.pulse;
 s.reset=(v,t)=>{
  reset(v,t);s.lamps=s.paddleAngle=s.engine=s.steam=0;
  s.disturbance.t=-18;s.speed=0;s.into=null;s.exposure=null;s.chuff=false;s.greeted=false;
  s.outcome=-1
 };
 s.reset({},0);
 s.pulse=t=>{
  hand(t);s.disturbance={x:-4.844,z:3.27,t};window.__windHost?.sceneAccent?.('steamer',-.378)
 };
 s.step=(t,v)=>{
  step(t,v);
  const age=s.exitAt<0?-1:s.reduced?duration:max(0,t-s.exitAt);
  const q=clip(age/duration),a=k===4?q:0;
  const boat=s.shipFrame(t);
  s.lamps=k===2||k===4?s.lit:k===3?3:s.exitAt<0?0:1+Number(q>.241)+Number(q>.473);
  s.steam=s.reduced?0:1-ease(.193,1.274,t-s.flash);
  // Idle blades do not propel a moored boat. When the brass wheel
  // turns, the keeper feathers the drive through the first quarter.
  s.speed=s.reduced?0:s.exposure?s.exposure().speed:(travel(a+.0001)-travel(a-.0001))/(.0002*duration);
  s.paddleAngle=.08+.182*sin(s.angle)+(boat.x-M)*1.151/1.42;
  s.engine=s.reduced?0:clip(s.speed/6.34);
  s.outcome=q;
  if(!s.greeted&&k===4&&a>.096){s.greeted=true;window.__windHost?.sceneAccent?.('steamer',.194)}
  if(!s.chuff&&s.engine>.312){s.chuff=true;window.__windHost?.sceneAccent?.('steamer',-.217)}
 };
 s.begin=t=>{begin(t);return 1000*duration};
 s.endYaw=12.2;
 s.follow=view=>{
  const {yaw,pitch,aim,distance}=view;
  return q=>{
   const f=k===4?travel(q):0,p=sin(q*PI),see=ease(0,k===4?.489:.84,q);
   // The lens drops to the real paddle just as it clears the ramp.
   const lead=k===3?3.079:k===4?-.19:.471;
   s.finishX=(M+lead)*see+f+(k===4?.982:0)*p;
   s.liftLens=see*(k===3?.709:.417)+.405*p;
   view.pitch=pitch+(k===4?9.468-pitch:12.941-pitch)*see;
   view.distance=distance+((k===3?13.249:k===4?20.734:23.337)-distance)*see;
   view.aim=aim+(N-aim+.97)*see;
   view.yaw=yaw+(k===3?15.338-yaw:-8.814-yaw)*see+4.583*p;
   view.setLens(0)
  }
 }
}
// A continuous hand-off, even if the pier dips between two frames.
// Positions through the gate use the current hull pose, never the boat's
// rest coordinates. The flowers come first. Cases cannot cover them.
function cargo(o){
 const {s,part,k}=o;
 const vessel=s.steamer;
 const at=lane=>k===3?vessel.flower:vessel.luggage[lane];
 const flower=k===3;
 s.socket=at;
 // Twelve centimetres of clearance on each side inside the handrails.
 const from=[1.3,.026,-3.528];
 s.freight=(cart,p,lane,x,y,z,t=s.ticked)=>{
  const berth=s.pier.sample(t),f=berth.frame;
  const slot=at(lane),b=berth.tip;
  const corner=hull(f,3.68,1.25,.776);
  const landing=hull(f,...slot);
  const blend=(a,b,v)=>a.map((c,i)=>c+(b[i]-c)*v);
  const toe=[b[0],b[1]+.061,b[2]];
  // Cross the face of the three lamps, turn squarely, then coast into
  // the socket. Use a quadratic corner at the sill to avoid a stop.
  const enter=ease(.159,.421,p);
  const q=clip((p-.346)/.407),across=q+q*(1-q)*(.48*q-.216);
  const a=blend([x,y,z],from,enter);
  const pivot=blend(a,[1.30,.088,-5.10],clip(across*2.19));
  const cross=blend(pivot,toe,clip((across-1/2.19)/(1-1/2.19)));
  const into=clip((p-.707)/.194);
  const stow=ease(.752,.986,p);
  const deck=blend(blend(cross,corner,into),landing,stow);
  const shr=flower?.657:.864;
  const scale=shr+(1-shr)*ease(0,.253,p);
  const elevator=sin(PI*ease(.222,.951,p));
  const h=deck[1]+.036*elevator+.051*sin(PI*enter)+.133*sin(PI*stow);
  const tilt=ease(.324,.586,p)*(1-into),end=ease(.682,.941,p);
  const yaw=sin(PI*enter)*(-13)+7*sin(PI*stow);
  cart.setPosition(deck[0],h,deck[2]);cart.setScale(scale,scale,scale);
  cart.setRotationFromEuler(D*(f.roll*end+tilt*berth.ramp.pitch),yaw,D*f.pitch*end);
  return [deck[0],h,deck[2],scale]
 };
 const sample=(single,i)=>{
  const pos=single?vessel.flower:vessel.luggage[i];
  const g=part(single?'船厅 · 雏菊靠窗':'船头行李 · '+(i+1),false,(n,t,v)=>{
   n.active=single?k===4||k===3&&!!v?.docked?.[0]:k===4&&!!v?.docked?.[i];
   if(n.active)n.setPosition(...pos)
  });
  mount(g,W.bridgeCargo(single),0,0,0,1);g.onDeck=true;
  const shadow=part('船板 · 软影',true,(n,t,v)=>{
   n.active=single?k===4||k===3&&!!v?.docked?.[0]:k===4&&!!v?.docked?.[i];
   if(n.active)n.setPosition(...pos)
  });
  shadow.fade(0,.012,0,.481,.324,0x3d241e,.664,11);shadow.onDeck=true
 };
 if(k>=3)sample(true,-1);
 if(k===4){sample(false,0);sample(false,1)}
 // Three small dots of lamplight fall across the wooden sill. Their
 // shimmer follows the roll, rather than the player's touch.
 for(let i=0;i<3;i++){
  const light=part('船厅 · 窗里的岸灯 '+i,true,(n,t)=>{
   n.active=i<s.lamps;
   if(!n.active)return;
   const a=s.reduced?.91:.882+.078*sin(t*3.019+i);
   n.setPosition(.969-.965*i,2.059,1.125);
   n.setScale(.816,a,.286)
  });
  light.onDeck=true;
  light.ball(0,0,0,.126,.174,.197,tint(0xffda83,1,.248),8,5);
  light.ball(0,0,.112,.043,.079,.113,tint(0xffefb7,1,.796),7,5)
 }
}
// Evaluate the same surface as Moonwake at the swept paddle tip.
// Old foam stays on the water. A render hitch can skip several blades,
// so derive events from phase rather than incrementing a particle pool.
function drive(o){
 const {s,part,k}=o;
 const def=s.steamer.paddles,period=T/def.count;
 const swell=(x,z,t)=>.047*sin(x*.387+z*1.69-t*.994)+.023*sin(-.898*x+z*1.479-.774*t)
  +.009*sin(x*1.718+z*2.81+.874*t);
 const findAngle=f=>.08+.182*sin(s.angle)+(f.x-M)*1.151/def.radius;
 const blade=(t,i,axis)=>{
  const f=s.shipFrame(t),a=i*period-findAngle(f);
  const p=hull(f,def.radius*cos(a),axis[1]+def.radius*sin(a),axis[2]);
  const y=water+swell(p[0],p[2],t);
  return [p[0],y,p[2],p[1]-y,t]
 };
 function collision(t,axis,out,prev){
  if(s.reduced||s.exitAt<0||s.engine<.011)return null;
  const a=out?PI-asin(def.axes[0][1]/def.radius):asin(def.axes[0][1]/def.radius);
  let i=floor((s.paddleAngle-a+.191)/period)-prev;
  const first=t-.271;
  // At contact the angle to the water is never tangent. Bisection
  // handles both roll and waves, including the far wheel.
  const sign=out?-1:1;
  for(let j=0;j<2;j++,i--){
   let l=first,h=t,right=blade(t,i,axis);
   if(sign*right[3]>0)continue;
   const past=blade(l,i,axis);
   if(sign*past[3]<0)continue;
   for(let z=0;z<9;z++){
    const p=blade((l+h)/2,i,axis);
    if(sign*p[3]<0){right=p;h=p[4]}else l=p[4]
   }
   return right
  }
  return null
 }
 s.blade=blade;s.crossing=collision;
 if(k===4)for(const axis of def.axes)for(const out of [0,1]){
  const sign=axis[2]<0?-1:1;
  const splash=part(out?'桨叶 · 起水':'桨叶 · 入水',true,(n,t)=>{
   const hit=collision(t,axis,out,0);
   n.active=!!hit;
   if(!hit)return;
   const [x,y,z,,then]=hit;
   const dt=t-then,h=clip(dt/.271);
   const shade=.11+.89*s.engine;
   const radius=.473+.658*h,up=max(0,2.366*dt-4.905*dt*dt);
   n.setPosition(x-.573*dt,y-.013,z+sign*(.124+dt*.764));
   n.setScale(.632+.703*h,max(.012,up*shade*(1-ease(.138,.271,dt))*(out?1.697:.982)),radius)
  });
  splash.noReflection=true;
  for(let j=0;j<9;j++){
   const a=j*2.38,r=j<5?.053:.026,h=.275+.284*(1+sin(a));
   splash.ball(.24*cos(a),h,.214*sin(a),r,j<5?.176:.134,r,tint(0xeafff8,1,.668),6,4)
  }
  splash.ball(0,.12,0,.306,.166,.331,tint(0xedfffc,1,.499),9,4)
 }
 // Translucent vapour is anchored to the stack at birth. Drift and
 // thinning follow elapsed local play time, never the wall clock.
 for(let j=0;j<7;j++){
  const steam=part('湖汽 · '+j,true,(n,t)=>{
   const a=(s.reduced?0:t*.524)+j/7,q=a-floor(a),age=q/.524;
   const old=s.shipFrame(s.reduced?t:t-age);
   const [x,y,z]=hull(old,...s.steamer.stack);
   const w=(.163+.665*q+.051*s.engine+.069*s.steam)*ease(0,.124,q)*(1-ease(.532,1,q));
   n.active=w>.023;if(!n.active)return;
   n.setScale(w,w*.796,w*.949);n.setPosition(x-1.873*q,y+q*2.895,z+.368*q*sin(j+age*.337))
  });
  steam.ball(0,0,0,1,.88,.93,tint(0xfffcf0,1,.347),10,6);
  steam.ball(-.627,-.083,.233,.688,.723,.677,tint(0xf1f5fc,1,.26),9,5)
 }
}
// Down-lake: the same viaduct in the morning light. The bow looks
// into a clear strait, with both ends of the track buried in rock.
// Only this cove has houses. Roof ridges face the track, windows face
// the pier. Keep the garden off the public slip so the shore reads as
// a landing even in the long view from the other side of the water.
function boathouses(g,p,yaw,o){
 const {flax,teal,wood,core}=o;
 const roof=0xb35d3e,veneer=0x7c482e,jade=0x285967;
 const row=new Shape,high=water+.72;
 row.box(0,.04,0,6.46,.226,2.223,veneer);
 for(const i of [-3,-1.93,-.53,.89,2.15,3.02]){
  row.box(i,-.486,1.015,.134,1.649,.153,core);
  row.box(i,.296,1.015,.16,.105,.161,flax)
 }
 for(const [x,w,h,d,colour] of [[-2.043,1.61,1.53,1.13,wood],[-.312,1.528,2.364,1.491,flax],[1.743,2.146,1.289,1.72,teal]]){
  const b=.156,z=-.29;
  row.box(x,b+h/2,z,w,h,d,colour);
  const ridge=b+h+.561,lip=b+h-.083;
  for(const a of [-1,1]){
   const e=z+a*d*.5,base=b+h-.107;
   row.panel([x-w*.5,base,e],[x+w*.5,base,e],[x+.031,ridge,e],[x-.031,ridge,e],colour);
   const r=x+a*(.153+w/2),f=z+.18+d/2,v=z-.18-d/2;
   row.panel([r,lip,f],[r,lip,v],[x,ridge,v],[x,ridge,f],a>0?0x824635:roof,0xdc7949);
   row.tube([r,lip,f],[x,ridge,f],.058,.045,veneer,5);
   for(let k=.739;k<h;k+=.837){
    row.box(x+a*w*.212,k,z+d*.5+.023,.359,.424,.037,jade);
    row.box(x+a*w*.212,k+.016,z+d*.5+.043,.154,.253,.037,0xffda80)
   }
  }
  row.box(x-.431,b+h+.118,z-.144,.214,.937,.247,0x996b53)
 }
 row.box(-.413,.254,1.799,.934,.126,1.969,wood);
 for(const a of [-1,1])row.box(-.413+a*.33,-.239,2.661,.117,1.437,.144,core);
 W.breakfast.mount(g,row,p[0],high,p[2],1,yaw)
}
function fir(g,p,h,shade,light,seed){
 const [x,y,z]=p;
 const w=h*(.186+.087*abs(sin(seed*4.119)));
 // Each skirt is broad in shadow, then catches a narrow shoulder
 // of skylight. No individual needles to glitter in the small view.
 const r=[[.16,-.114,.16],[.108,.269,.32],[1,.211,.21],[.809,.358,.62],[.386,.537,.5],
          [.768,.446,.324],[.471,.698,.657],[.282,.776,.59],[.473,.679,.418],[.011,1,.9]];
 g.patch(7,r.length-1,(u,v,i,j)=>{
  const [b,e,t]=r[j],a=T*u+seed;
  const l=w*b*(1+.147*sin(a*4+j*1.63));
  return [x+l*cos(a)+w*.088*v,y+h*(e+.032*sin(a*3.0+v*4.63)*b),z+l*sin(a),
   mix(shade,light,clip(t-.317*cos(a-.223)+.069*sin(a*2)))]
 })
}
W.lakeHouses=Object.freeze({boathouses,fir});
function* lake(o){
 const {part,shift,s,light}=o;
 const rs=random(245613),src=shift(0xffe3ba,0xffedcf);
 const rail=s.viaduct=yield* W.lakeLine(o);yield;
 const ridges=part('山湖 · 瀑影与雪峰'),dawn=part('山湖 · 风从半山吹来');
 const foot=part('青灰色山脚'),meadow=part('山脚 · 草脊'),woodland=part('山脚 · 杉林');
 const pass=W.breakfast.highPass(o);
 for(let ring=0;ring<3;ring++){
  yield;
  yield* ridges.sheets(208,21,(u,v)=>{
   const a=T*u,c=cos(a),d=sin(a),seed=6.8*ring+.614;
   const spine=sin(7*a+seed)+.419*cos(14*a-seed)+.206*sin(29*a+seed);
   const crags=value(17*c+d*1.7+seed,v*6+11*d);
   const h=14.21-5.119*ring+spine*(3.87-ring*.674)+sin(3*a-seed)*2.71+2.7*(crags-.45);
   const y=water-2.154+(h-water+2.154)*v;
   const r=58.204-ring*9.82+(19.858+6.424*ring)*ease(-.392,.756,d)+4.51*spine+6.43*v+3.03*sin(5*a+seed+v*2.1)+2.62*crags;
   return [c*r+4,y,d*r-14.2,pass.slope(ring,a,v,y,h,14.63)]
  })
 }
 pass.vapour(dawn,5981,14.16);
 for(let i=0;i<13*(2+7*3);i++)rs();
 // Three coves in front of the snow, shaded sides and sunlit ledges.
 // Local terrain is radial to avoid planar cut-offs at low pitch.
 const coves=[[...rail.endA,11.738,14.579],[...rail.endB,10.391,15.474],
  [-30,water,-17,9.383,8.643],[28,water,-29,10.915,5.683],[24,water,9,8.433,3.587],
  [-25,water,12,14.319,6.967]];
 const hamlet=part('弯桥下 · 泊船的木屋'),reef=part('山脚 · 沿水的碎岩');
 const wet=shift(0x355361,0x346368),fern=shift(0x477853,0x518351);
 for(let bay=0;bay<coves.length;bay++){
  yield;
  const [x,y,z,r,h]=coves[bay],seed=rs()*T;
  // Those two promontories are part of the railway now. Their position
  // still feeds the shallow shelf and the shadow of the bluff below.
  if(bay<2)continue;
  const coast=(a,u)=>{
   const b=1-clip(u),w=.57*cos(3*a+seed)+.412*sin(6*a-seed)+.227*cos(11*a+u*3+seed);
   const shoulder=.01+.073*sin(3*a-seed)+.029*cos(5*a+seed);
   const d=u*r*(1+.155*w+.11*b*sin(4*a+seed));
   const cut=u*(.412*sin(a*4+seed)+.186*sin(12*a-u*11.7)+.236*cos(a*7+u*5));
   const ridge=h*.21*ease(.19,.627,b+shoulder*.441);
   const high=h*(.552*b+(.175+.066*sin(a*4+seed))*u*ease(.135,.482,b+shoulder))
    +ridge+cut*min(1,b*7)+.213*ease(.059,.141,b);
   return [x+cos(a)*d,y-.546+high+.28*sin(a*4+seed)*u,z+.831*sin(a)*d]
  };
  const stoneAt=(a,u,p)=>{
   const veins=value(p[0]*.89,p[2]*.6+p[1]*.87);
   const w=mix(0x496775,0xa5aea3,clip(.27-.203*cos(a-.36)+.287*sin(a*6+seed)+.337*veins));
   const echo=mix(w,0xb7c79e,clip(.151+.28*veins-.192*cos(a)));
   const q=mix(wet,echo,ease(water-.03,water+.717,p[1]));
   const plants=mix(fern,light,.398+.29*sin(a)+.318*value(p[0]*.413,p[2]*.37));
   const cliff=.23;
   const turf=ease(cliff-.113,cliff+.077,1-u+.076*cos(a*7+seed)+.12*(veins-.6));
   return mix(q,plants,turf)
  };
  foot.patch(71,22,(u,v)=>{
   const a=T*u,b=1-v,p=coast(a,b);
   return [...p,stoneAt(a,b,p)]
  });
  // Group trees by the high water line and leave small sunlit glades.
  yield;
  for(let j=0;j<83;j++){
   const a=seed+2.3873*j+.505*rs(),b=.159+.634*rs();
   const p=coast(a,b),[px,py,pz]=p;
   if(bay===2&&b>.484&&cos(a-.622)>.826)continue;
   if(py<water+.334||cos(a*3+seed)>.86)continue;
   const height=(.851+rs()*2.15)*.816*(1-.424*ease(.565,.835,b));
   const shade=mix(0x154852,0x2a695d,rs());
   const sunlit=mix(0x508e67,0xb6cf76,rs()*.71);
   const yy=py-.144;
   if(j%4)fir(woodland,[px,yy,pz],height,shade,sunlit,j*1.36+seed);
   else {
    const l=.19+.219*height;
    meadow.ball(px,yy+.256*height,pz,l,l*1.16,l*.946,(x,y,z,t)=>mix(shade,sunlit,.223+t*.777),8,5)
   }
  }
  for(let j=0;j<68;j++){
   const a=j*2.483+seed,b=.81+rs()*.247;
   const [px,py,pz]=coast(a,b);
   const wide=.214+rs()**2*1.216,rise=wide*(.42+.271*rs());
   const topColor=mix(0x738c89,0xb6b99e,rs()),low=mix(0x39575b,0x5c7871,rs());
   if(py+rise<water-.08)continue;
   reef.turned(px,py-.244,pz,[[wide*.739,-.614*wide,wet],[wide,.023*rise,low,wide*.731],
    [wide*.792,.571*rise,mix(low,topColor,.631),wide*.548],
    [wide*.475,.871*rise,topColor,wide*.31],[.002,rise,topColor]],6,a+.125*rs())
  }
  if(bay===2)boathouses(hamlet,coast(.622,.931),.934,o)
 }
 yield;
 W.brushSurface(foot,'stone',.256);W.brushSurface(reef,'stone',.49);
 const cove=part('山湖 · 山影、艇影与桨叶回流');
 const offset=v=>{const a=v*2-1;return a*(17.28+57*a*a)};
 yield;
 yield* cove.sheets(121,111,(u,v)=>{
  const x=offset(u),z=offset(v)-9;
  let d=50,shade=1;
  for(const [a,,c,r,h] of coves){
   d=min(d,hypot(x-a,(z-c)/.831)-.948*r);
   const dx=(x-a)/h,dz=(z-c)/h,behind=clip(.31*dx+.86*dz,0,1.22);
   const k=hypot(x-a-h*.31*behind,(z-c-h*.86*behind)/.831);
   shade=min(shade,.081+.919*ease(r*.817,r*1.231,k))
  }
  // The landing itself shades the near green water. Distance and
  // exposure are interpolated from the terrain, never a screen decal.
  const deck=max(abs(x+.247)-4.69,abs(z-.391)-5.231);
  const arm=max(abs(x+6.917)-2.553,abs(z+4.071)-.827);
  shade*=.157+.843*ease(-.28,1.26,min(deck,arm));
  const deep=.089+.834*value(.189*x,.198*z);
  return [x,water,z,[clip((d+1.6)/12),deep,shade,1]]
 });
 cove.cove='water'
}
W.locations.steamer=stage=>W.finishScenery(W.approaches.steamer(stage));
W.approaches.steamer=function*(stage){
 const o=morning(stage,false);yield* prepare(o);yield;
 W.northernLanding(o,false);W.rackAtStop(o,false);yield;
 cargo(o);drive(o);yield;
 yield* lake(o);
 return {parts:o.list.filter(g=>g.indices.length),summer:o.s,cells:o.s.pier.cells,
  sky:o.shift(0x4688b8,0x208bc8),fog:o.shift(0xc7e1df,0xade6eb),skySlope:4.81,
  sunTint:o.shift(0xffd69f,0xfff3cd),pitch:16.71,aim:-3.538,yaw:14.816,distance:31.74,
  playPitch:76.17,scenicFov:q=>48.96+.107*q}
};
})(window.WindSpace);
