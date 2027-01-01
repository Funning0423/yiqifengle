/* The cuckoo stands on a short dovetail slide. A little brass hinge
 * carries the beak and two wooden pins carry its wings. All three turn
 * about their own roots. The bird watches the hand or last falling piece. */
(function(W){
'use strict';
const {sin,cos,abs,min,max,atan2,hypot,PI,exp}=Math,T=2*PI,deg=180/PI;
const {mix,tint,glaze,Shape,clip}=W,{ease,slab,mount,pulse}=W.breakfast;
const ink=0x402e29,fire=0xc4472a,red=0xe25936,dark=0x633621,honey=0xe6933b,sun=0xffc34c;
const oak=0xb36839,milk=0xffebbd,pine=0x276853,wood=0x9c522e;
const chest=glaze(0xd14a28,0xff9555,0x7b341f,.16);
const bark=glaze(0x795136,0xbe8850,0x3c2730,.12);
const cream=glaze(0xefe7b2,0xfffbdd,0xb6542e,.21);
const rail=[-.173,.564,-7.523],along=(a,b,u)=>a+(b-a)*u;
// sin(pi) is positive at machine precision. An elapsed reaction must
// yield to a finger on either weight, including after a full cascade.
const hit=c=>c>0&&c<1?sin(PI*c):0;
function woodpecker(o){
 const {part,s}=o;
 const site=(n,x,y,z,v=0,p=0,r=0)=>{
  const t=s.slide,a=s.glance;
  const l=sin(a),c=cos(a),dx=c*x+l*z,dz=c*z-l*x;
  n.setPosition(rail[0]+dx,rail[1]+y+.113*s.nod,rail[2]+dz+.891*t);
  n.setRotationFromEuler(p,a*deg+v,r)
 };
 const post=part('布谷鸟 · 榉木滑轨');
 slab(post,rail[0],.352,-7.494,1.194,.116,2.235,.101,dark,honey,dark);
 for(let d of [-1,1])post.box(rail[0]+.389*d,.479,-7.535,.106,.023,2.148,ink);
 const slide=part('布谷鸟 · 小木托',false,n=>n.setPosition(rail[0],rail[1]-.091,rail[2]+.891*s.slide));
 slab(slide,0,0,0,.817,.093,.844,.113,dark,oak,ink);
 const body=part('布谷鸟 · 红背心',false,n=>site(n,0,0,0));
 for(let i of [-1,1]){
  body.tube([i*.127,0,.083],[i*.113,.366,-.017],.046,.039,ink,9);
  body.ball(i*.127,.045,.137,.087,.046,.176,honey,11,6)
 }
 body.ball(0,.479,-.067,.416,.423,.463,bark,24,15);
 body.ball(0,.479,.166,.379,.352,.318,chest,22,13);
 body.patch(24,8,(u,v)=>{
  const a=u*T,r=sin(PI*(v+.032)*.91)**.653;
  return [.312*r*cos(a),.517+.227*v+.077*r*sin(a),-.189-.439*v,
   tint(dark,.937+.171*cos(a)+.068*sin(a))]
 });
 const head=part('布谷鸟 · 栗色头顶',false,n=>site(n,0,.911,.148,0,-s.chin));
 head.ball(0,.014,0,.383,.349,.387,bark,24,16);
 // Lower feathers turn to cream below the wooden cheek.
 head.ball(0,-.137,.217,.332,.192,.238,cream,20,12);
 for(let d of [-1,1]){
  head.ball(.19*d,.045,.297,.058,.081,.049,ink,13,8);
  head.ball(.194*d-.013,.081,.337,.024,.026,.016,0xfff9dc,9,5);
  head.ball(.208*d,-.086,.343,.071,.037,.031,0xf4995b,10,5)
 }
 head.tube([0,-.011,.327],[0,-.046,.616],.102,.011,sun,13);
 const bill=part('布谷鸟 · 喙底的合页',false,n=>{
  const a=-s.chin/deg;
  site(n,0,.911-.099*cos(a)-.337*sin(a),.148+.337*cos(a)-.099*sin(a),0,a*deg+26*s.whistle)
 });
 bill.tube([0,.009,.013],[0,.02,.268],.061,.008,honey,11);
 for(const side of [-1,1]){
  const wing=part('布谷鸟 · 翅根 '+side,false,n=>site(n,.322*side,.658,.081,0,-18.862*s.nod,side*61.644*s.spread));
  for(let i=0;i<3;i++){
   const c=i===0?oak:i===1?honey:milk;
   wing.ball(side*(.055+.028*i),-.134-.039*i,-.039-.116*i,.114,.215+.031*i,.132,c,13,7)
  }
  wing.ball(side*.136,.004,0,.053,.072,.072,0xd98a2c,10,7)
 }
}
const pins=[[-1.644,3.182,-6.419],[1.304,3.182,-6.419]];
function settle(j,t){
 const a=j===0?-1:1;
 return [pins[j][0],1.163-.279*a+a*.494*t,pins[j][2]]
}
// The two lane pieces are the same turned wooden weights which later
// hang on the ropes. Their mesh origin is on the work surface.
const coneTop=.837;
// The weight lies on the felt. Both the player and the clock get the
// same carving. Keep a three-number rest pose, never a second mesh.
const restAngle=-1.211,cs=cos(restAngle),sn=sin(restAngle);
let rest=null;
function pineCone(){
 const cone=new Shape;
 // A madder-red binding and an open brass eye distinguish this from
 // the small unbound pine seed on the table, even at 44 points.
 cone.turned(0,0,0,[[.287,.469,dark],[.314,.482,sun],[.317,.502,red],
  [.306,.564,fire],[.298,.583,red],[.285,.589,sun],[.26,.591,ink]],24);
 cone.turned(0,0,0,[[.163,.636,ink],[.157,.668,honey],[.09,.691,sun],[0,.691,dark]],16);
 cone.patch(18,7,(u,v)=>{
  const a=u*T,b=v*T,r=.082+.025*cos(b);
  return [r*cos(a),coneTop-.107+r*sin(a),.029*sin(b),mix(0x955028,0xffd77a,.5+.45*cos(b-.67))]
 });
 cone.patch(32,29,(u,v)=>{
  const a=u*T,w=sin(v*PI)**.524,ridge=sin(a*7+8.3*PI*v);
  const shell=sin(9.12*PI*v+ridge),light=.607+.271*shell-.121*cos(a)+.134*ridge;
  const r=w*(.239+.121*(1-v))*(1+.044*ridge+.079*shell);
  return [r*cos(a),.686*(1-v),r*sin(a),mix(dark,honey,clip(light))]
 });
 if(!rest){
  let y=Infinity,m=Infinity,M=-Infinity;
  const p=cone.positions;
  for(let i=0;i<p.length;i+=3){
   const z=sn*p[i+1]+cs*p[i+2];
   y=min(y,cs*p[i+1]-sn*p[i+2]);m=min(m,z);M=max(M,z)
  }
  rest=Object.freeze({y:-y,z:-(m+M)*.5})
 }
 return cone
}
function travellingCone(){
 const g=pineCone(),p=g.positions;
 for(let i=0;i<p.length;i+=3){
  const y=p[i+1],z=p[i+2];
  p[i+1]=cs*y-sn*z+rest.y;
  p[i+2]=sn*y+cs*z+rest.z
 }
 return g
}
const steady=(s,j)=>{
 const p=settle(j,s.stroke);
 if(s.k===4)p[1]+=.421*(1-ease(.073,.447,s.final));
 return p
};
function loaded(j,s,v){
 return s.k<3||(s.k===3&&j===1)||!!v?.docked?.[j]
}
function drawCones(o){
 const {part,s}=o;
 const pine=pineCone();
 for(let j=0;j<2;j++){
  const hook=part('报时屋 · 铜扣 '+j,false,n=>n.setPosition(...steady(s,j)));
  hook.tube([0,0,0],[0,-.068,0],.047,.041,honey,10);
  hook.ball(0,-.035,0,.065,.039,.066,ink,9,6);
  const g=part('报时屋 · 真配重 '+j,false,(n,t,v)=>{
   n.active=loaded(j,s,v)&&!(s.k===3&&j===0&&s.handover>.027);if(!n.active)return;
   const end=steady(s,j);
   n.setPosition(...end);
   n.setRotationFromEuler(0,26*sin(2*s.stroke),s.sway*(j?1:-1))
  });
  mount(g,pine,0,-coneTop,0,1);
 }
 // The previous cone uses the same hook and retires against the left
 // window before a new pair can be delivered. No duplicate on the desk.
 const spare=part('报时屋 · 备用松果',false,n=>{
  const u=s.k===4?1:ease(.021,.962,s.handover||0);
  n.active=s.k===4||s.k===3&&s.handover>.027;
  if(!n.active)return;
  const [x,y,z]=steady(s,0);
  const arc=sin(u*PI);
  n.setPosition(along(x,-2.934,u),along(y-coneTop,.547,u)+.361*arc,along(z,-8.32,u)+.492*arc);
  n.setRotationFromEuler(0,along(26*sin(2*s.stroke),-51,u),-14.9*arc)
 });
 mount(spare,pine,0,0,0,1);
 s.freight=(node,u,lane,x,y,z)=>{
  const [X,Y,Z]=steady(s,lane);
  const a=ease(.082,.967,u),rise=sin(PI*a),d=lane?1:-1;
  const pt=[along(x,X,a)+.331*rise*d,along(y,Y-coneTop,a)+1.031*rise,along(z,Z,a)];
  // Undo the exact resting transform before joining the turning
  // hook. Interpolate the centre of the carving, not the lifting eye.
  const pitch=-a*restAngle-.362*rise,yaw=a*26*sin(2*s.stroke)/deg,roll=d*.182*rise;
  const l=-rest.y*sin(roll),h=rest.y*cos(roll);
  const offset=h*sin(pitch)+rest.z*cos(pitch);
  pt[0]-=l*cos(yaw)+offset*sin(yaw);
  pt[1]+=(1-a)*rest.y-(h*cos(pitch)-rest.z*sin(pitch));
  pt[2]+=(1-a)*rest.z+l*sin(yaw)-offset*cos(yaw);
  node.setPosition(...pt);node.setScale(1,1,1);
  node.setRotationFromEuler(deg*pitch,deg*yaw,deg*roll);
  return [...pt,1]
 }
}
function chains(o){
 drawCones(o);
 const {part,s}=o;
 const rail=part('报时屋 · 小桁架');
 for(let side of [-1,1]){
  const x=side*2.252-.139;
  rail.box(x,1.772,-6.877,.133,3.351,.216,oak);
  rail.tube([x,2.264,-6.911],[x-side*.773,3.31,-7.053],.063,.064,oak,8);
  rail.tube([x,.013,-6.161],[x,1.22,-6.764],.067,.068,dark,8)
 }
 rail.box(-.169,3.308,-7.077,4.88,.142,.238,dark);
 rail.tube([pins[0][0]+.158,pins[0][1]+.158,pins[0][2]],[pins[1][0]-.158,pins[1][1]+.158,pins[1][2]],.019,.019,ink,7);
 rail.box(-.169,3.402,-7.011,4.969,.075,.225,oak);
 for(let j=0;j<2;j++){
  const x=pins[j][0],y=pins[j][1],z=pins[j][2];
  rail.tube([x+(j?-.158:.158),y,z+.138],[x+(j?-.158:.158),y+.16,-7.1],.051,.051,oak,8);
  const spool=part('报时屋 · 铜滑轮 '+j,false,n=>{
   n.setPosition(x+(j?-.158:.158),y,z);n.setRotationFromEuler(90,-177*s.stroke,0)
  });
  spool.turned(0,0,0,[[0,-.12,dark],[.199,-.107,oak],[.206,-.069,honey],[.16,-.052,ink],
   [.16,.049,ink],[.205,.056,honey],[.189,.109,oak],[.057,.109,dark],[.051,.152,sun],[0,.152,honey]],22);
  spool.ball(.119,.124,0,.039,.016,.039,0xf8cd66,8,5);
  const cord=part('报时屋 · 松果绳 '+j,false,n=>{
   const end=steady(s,j);
   n.setPosition(...end);n.setScale(1,y-end[1],1)
  });
  cord.tube([0,0,0],[0,1,0],.019,.019,ink,7);
 }
}
// The moving top of each folded leather bellows follows its physical
// plunger. Keep the lower rim fixed above the walnut rail.
function bellows(o){
 const {part,s}=o,table=part('报时屋 · 胡桃木风床');
 for(let d of [-1,1]){
  const x=d*1.112-.173,z=-7.479;
  slab(table,x,.287,z,.782,.135,.859,.064,dark,wood,ink,.034,4);
  const b=part('报时屋 · 皮风箱 '+d,false,n=>{
   const k=d<0?s.inhale:s.exhale;
   n.setPosition(x,.422,z);n.setScale(1,.439+.56*k,1)
  });
  for(let i=0;i<8;i++){
   const r=i%2?.044:-.044,h=.057*i;
   for(const side of [-1,1]){
    const p=(x,y,z)=>[x*(.309+y),h+(r===y?0:.057),z*(.352+y)];
    b.panel(p(-1,r,side),p(1,r,side),p(1,-r,side),p(-1,-r,side),i%2?oak:ink,dark);
    b.panel(p(side,r,-1),p(side,r,1),p(side,-r,1),p(side,-r,-1),dark,i%2?wood:ink)
   }
  }
  slab(b,0,.459,0,.76,.096,.804,.068,dark,honey,ink,.018,3);
  const pipe=part('报时屋 · 木哨 '+d);
  pipe.turned(x,.34,-7.914,[[.083,0,oak],[.082,.743,oak],[.112,.754,honey],[.123,.887,milk],[.083,.891,ink],[0,.774,ink]],13)
 }
}
function drive(o){
 const {s,part}=o;
 s.prints=W.hourField.brush(s,true);
 const bell=settle(0,0);bell[1]-=.424;
 pulse(o,bell);
 const {reset,step,hand,pulse:fire,begin}=s;
 const lengths=[2.16,2.363,2.883,2.741,4.01];
 s.reset=(v,t)=>{
  reset(v,t);s.delayed=-41;s.voice=0;s.replied=0;s.echo=false;
  s.glance=s.nod=s.sway=s.whistle=s.awake=s.spread=0;s.stroke=.484;
  s.inhale=s.exhale=.15;s.last=t;s.final=0;s.side=0;
  s.observed=v.petals||0;s.replyAt=-10;s.lastCellX=0;s.override=null;s.sent=false;
  s.handover=0;s.transit=false;s.slide=s.chin=0
 };
 s.reset({},0);
 s.touch=(ray,t,apply)=>{
  if(s.exitAt>=0||s.override)return false;
  const {o,d}=ray;
  for(let j=0;j<2;j++){
   const [x,y,z]=steady(s,j);
   const X=x-o.x,Y=y-.443-o.y,Z=z-o.z;
   const u=(X*d.x+Y*d.y+Z*d.z)/max(1e-6,d.x*d.x+d.y*d.y+d.z*d.z);
   if(u<=0||hypot(X-u*d.x,Y-u*d.y,Z-u*d.z)>.784)continue;
   s.side=j;
   s.beckon[0]=x;s.beckon[1]=y-.443;s.beckon[2]=z;
   if(apply&&t-s.flash>.197)s.pulse(t);
   return true
  }
  return false
 };
 s.pulse=t=>{
  fire(t);s.replyAt=t;
  if(!s.reduced)window.__windHost?.sceneAccent?.('firclock',s.side?.28:-.28)
 };
 s.hand=(op,x,y,t)=>{
  hand(op,x,y,t);
  if(op==='cancel'){s.spin=0;s.sway=0;s.replyAt=-10}
 };
 s.step=(t,v)=>{
  step(t,v);
  const dt=clip(t-s.last,0,.081);s.last=t;
  const q=s.final=s.exitAt<0?0:s.reduced?1:clip((t-s.exitAt)/lengths[s.k]);
  const h=v?.hit??s.observed,combo=v?.combo||0;
  if(s.observed!==h){
   s.observed=h;
   if(combo>1){s.delayed=t;s.lastCellX=((v.lastCell??24)%7-3)*.211}
  }
  const lag=t-s.delayed,age=t-s.replyAt;
  const cycle=s.held?clip(.415+(s.y-s.startY)*(s.side?-1:1)/86):hit(age/.962);
  const courtesy=hit((lag-.17)/1.133),wave=q>0?ease(.029,.49,q):0;
  const guest=s.override?.peep??0;
  const taking=max(courtesy,guest,wave,cycle*.941,s.held?.79:0);
  const pull=clip(.484+cycle*(s.side?-.464:.471)+wave*.172+guest*.295+.034*s.lit);
  const weight=s.reduced?1:1-exp(-14.5*dt);
  const towards=(a,b)=>along(a,b,weight);
  const held=s.held?(s.side?.59:-.59)+clip((s.x-s.startX)/157,-.36,.36):0;
  const wish=guest?.79:s.held?held:age<.963?(s.side?.61:-.61)*cycle:courtesy>0?s.lastCellX:wave*.119;
  s.glance=towards(s.glance,s.reduced?0:wish);
  s.stroke=towards(s.stroke,s.reduced?.178*s.lit:pull);
  s.awake=towards(s.awake,s.reduced?q:taking);
  s.nod=s.reduced?0:(.5+.5*cos(6.481*t))*taking;
  // On the work table the bird sits further along its runners and
  // looks up. Back on the track it reaches the letter at the sill.
  const look=ease(34,74,v?.viewPitch||0)*(1-guest);
  // Settle the final nod before holding paper. Preserve the idle
  // breath and the wider call while the letter is still on the desk.
  if(s.k===4&&q>.628)s.nod*=1-.872*ease(.628,.974,q);
  s.chin=14.819*s.nod+53.735*look;
  s.slide=s.awake+.634*look*(1-s.awake);
  s.spread=towards(s.spread,s.reduced?0:taking*(.585-.371*cos(9.43*t)));
  s.sway=s.reduced||s.held?0:-4.778*cycle*sin(11.463*age);
  const coo=hit((age-.093)/.287),answer=hit((age-.387)/.304);
  const call=s.k===4?hit((q-.267)/.326):0;
  s.whistle=s.reduced?0:max(coo,answer,call);
  s.inhale=s.reduced?.28:clip(.172+.781*max(coo,cycle*.662,guest,call));
  s.exhale=s.reduced?.28:clip(.238+.684*max(answer,cycle*.496,wave*.74));
  if(!s.reduced&&s.k===4&&q>.319&&s.voice===0){
   s.voice=1;window.__windHost?.sceneAccent?.('firclock',-.027)
  }
 };
 const top=part('报时屋 · 鸟胸下的小铃',false,(n,t,v)=>{
  s.step(t,v);
  n.setPosition(rail[0],.392,-6.268);n.setRotationFromEuler(16*s.whistle,0,8*s.whistle)
 });
 top.turned(0,0,0,[[.016,.019,ink],[.038,-.041,oak],[.098,-.084,sun],[.116,-.173,honey],[.16,-.219,sun],[.145,-.223,dark],[.028,-.141,dark]],18);
 top.ball(0,-.214,0,.037,.041,.037,ink,9,5);
 s.begin=t=>{begin(t);return lengths[s.k]*1000};
 s.follow=v=>{
  const {yaw,pitch,distance,aim}=v;
  return u=>{
   const q=ease(.016,.877,u),close=s.k>2?ease(.141,.977,u):0;
   s.finishX=-.246*q+.247*close;
   s.liftLens=.463*q+.226*close;
   v.yaw=along(yaw,-7.23,q)+7.61*close;
   v.pitch=along(pitch,16.136,q)-3.731*close;
   v.distance=along(distance,9.44,q)-1.847*close;
   v.aim=along(aim,-6.876,q);v.setLens(0)
  }
 }
}
W.woodBird=Object.freeze({rail,drive,chains,woodpecker,bellows,pins,settle,pineCone,travellingCone,steady,loaded,coneTop});
})(window.WindSpace);
