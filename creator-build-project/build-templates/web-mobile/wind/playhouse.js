/* A travelling toy theatre under a striped awning. The floor is the
 * playing plane. The boards continue under both wings and the footlights.
 * All four layers behind them belong to the two prints from the window. */
(function(W){
'use strict';
const {Shape,clip,smooth,tint,mix,random}=W;
const {PI,sqrt,abs,min,max,hypot,cos,sin,exp,atan2,floor}=Math,D=180/PI,T=2*PI;
const {slab,value,morning,ease,mount,pulse}=W.breakfast;
const B=W.contactBook,A=W.actorBook,card=W.studioPaper;
const ink=0x324347,oak=0x814728,cut=0xad603a,chestnut=0x984632,birch=0xe2ab69;
const cloud=0xffedc8,fawn=0xd4934e,gold=0xffbf5a,deep=0x1b4d57,jade=0x277474;
const controller=[-1.467,.438,4.648];
const add=(a,b)=>a.map((x,i)=>x+b[i]),mul=(a,r)=>a.map(x=>x*r);
const rot=([x,y,z],a)=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),z];
const lin=(x,y,t)=>x+(y-x)*t,between=(p,q,t)=>p.map((x,i)=>lin(x,q[i],t));
function grain(o){
 const {s}=o,marks=[];
 let last=-18,point=null,release=-18;
 const life=.412;
 const prints={
  held:false,stamp:0,updates:0,
  press(x,z,t){
   if(!Number.isFinite(x+z+t)||max(abs(x),abs(z))>4.19)return;
   if(!this.held){marks.length=0;point=null}
   let dx=point?x-point.x:0,dz=point?z-point.z:0;
   if(point&&t-last<.031&&dx*dx+dz*dz<.0021)return;
   point={x,z,t,dx,dz};last=t;marks.push(point);
   if(marks.length>7)marks.shift();
   this.held=true;this.stamp++
  },
  lift(t,kept){
   if(!kept||s.reduced){this.clear();return}
   if(!this.held)return;
   this.held=false;this.stamp++;release=t
  },
  changing(t){return !this.held&&!!point&&t-release<life},
  pulsing(t){return !!point&&t-last<life},
  clear(){marks.length=0;this.held=false;this.stamp++;point=null;last=release=-18},
  plane(t){
   if(!point||s.reduced)return;
   const a=this.held?.78+.22*ease(0,.273,t-last):1-ease(0,life,t-release);
   if(a<.01)return;
   return {...point,a}
  },
  write(g,p,c,t){
   p.set(g.positions);c.set(g.colors);
   if(!point)return false;
   if(!this.held&&!this.changing(t)){this.clear();return false}
   for(let k=0;k<marks.length;k++){
    const q=marks[k];
    const load=(k===marks.length-1?this.held?1:1-ease(0,life,t-release):.437*(1-ease(.023,life,t-q.t)));
    if(!load)continue;
    // A passing sheen on the polished, rigid floor. The bright stripe
    // follows the grain. Wood never bulges like the water in the tray.
    for(let j=0,i=0;j<p.length;j+=3,i+=4){
     const z=p[j+2]-q.z;if(abs(z)>.423)continue;
     const x=p[j]-q.x;if(abs(x)>.73)continue;
     const r=x*x*2.4+z*z*7.17;if(r>1)continue;
     const gloss=load*(1-r)*(1-r);
     // One specular lobe, even if a phone coalesces the last moves.
     // Old marks only contribute away from the live highlight. Leave
     // headroom in the brightest varnish instead of clipping its crest.
     c[i]=max(c[i],clip(g.colors[i]+.136*gloss));
     c[i+1]=max(c[i+1],clip(g.colors[i+1]+.143*gloss));
     c[i+2]=max(c[i+2],clip(g.colors[i+2]+.151*gloss))
    }
   }
   return true
  }
 };
 return prints
}
function floorboards(o){
 const {part,s,shift}=o;
 const face=part('舞台 · 蜂蜡擦过的松木'),edge=part('舞台 · 台口的榫钉'),rim=part('台口 · 脚灯座');
 const pale=shift(0xe8ba80,0xf6c883),dark=shift(0xbb875c,0xbc7744),base=shift(0x9e5936,0x723d32);
 const shadow=part('舞台 · 帷幕后',true);
 s.prints=grain(o);face.handwork=true;
 const seams=[-4.205,-3.798,-3.166,-2.584,-1.971,-1.336,-.697,-.11,.502,1.104,1.789,2.385,2.969,3.598,4.223,4.864,5.504];
 const floor=(x,z)=>{
  const u=x+.117*sin(z*1.415);
  const splash=exp(-.135*(u*u+.351*(z+.117)**2));
  const rim=ease(3.117,5.181,abs(x));
  return mix(mix(dark,pale,.621+.312*splash),base,rim*.71)
 };
 for(let j=1;j<seams.length;j++){
  const a=seams[j-1],b=seams[j],length=b-a;
  const hue=1+.024*cos(14.71*j)-.012*sin(1.21*j);
  face.patch(104,8,(u,v)=>{
   const x=(u-.5)*10.844,z=a+length*v;
   const wood=.016*sin(z*31+9*sin(.593*x)+5.58*j)+.046*(value(x*.684,56.57*z)-.495);
   return [x,0,z,tint(floor(x,z),hue+wood-.037*abs(2*v-1)**7)]
  });
  for(const sign of [-1,1]){
   edge.box(sign*7.412,-.132,(a+b)*.5,3.982,.259,length-.007,tint(dark,hue*.91));
   edge.turned(sign*4.723,.005,(a+b)*.5,[[.032,0,oak],[.021,.009,cut],[0,.011,birch]],7)
  }
 }
 rim.box(0,-.214,.65,11.006,.41,9.708,oak);
 rim.box(0,-.194,5.584,18.306,.389,.156,cut);
 rim.box(0,-.058,5.624,18.11,.031,.123,birch);
 // A raised lip runs beneath the folding scenery. It is behind the
 // playing space, with no rim or colour break at the seventh row.
 const start=-4.178,far=-13.59;
 rim.box(0,A.top-.247,(start+far)*.5,19.379,.491,start-far,cut);
 for(let i=0;i<14;i++){
  const t=(start-far)/14;
  rim.box(0,A.top-.039,far+(i+.5)*t,18.983,.077,t-.004,
   tint(0xc28751,.896+.041*cos(1.759*i)))
 }
 rim.box(0,.045,start+.022,17.467,.061,.057,fawn);
 for(let j=0;j<5;j++)shadow.fade((j-2)*2.052,A.top+.007,-4.58,2.185,.391,oak,.326);
 W.brushSurface(face,'plank',.459);W.brushSurface(edge,'plank',.59);W.brushSurface(rim,'plank',.69);
 for(let i=0;i<4;i++){
  const g=part('舞台 · 刨花卷 '+i,false,(n,t)=>{
   const f=s.prints.plane(t);
   n.active=!!f;if(!f)return;
   const v=i*PI*.5+.26,a=f.a;
   const r=.329+.116*(1-a)+.023*sin(i);
   n.setPosition(f.x+r*cos(v)-.146*f.dx,.012+a*.026,f.z+r*sin(v)-.14*f.dz);
   n.setScale(a,a,a);n.setRotationFromEuler(0,71*i,12*sin(v))
  });
  g.patch(13,2,(u,v)=>{
   const x=(u-.5)*.171,a=T*u;
   return [x,.034*(1+cos(a)),.041*(v-.5)+.022*sin(a),tint(0xffecb1,.844+.144*v)]
  })
 }
}
function canopy(o){
 const {s,k,part,shift}=o;
 const beam=part('剧场 · 蜂蜜色的松木柱'),wing=part('剧场 · 木质侧台与脚灯');
 const lamp=part('剧场 · 灯臂与细绳');
 const tent=part('剧场 · 斜纹遮雨棚',false,n=>{
  // The canvas and the front rail run back on the same side guides.
  const fold=.286*(s.liftSwag||0);
  n.setScale(1,1,1-fold);n.setPosition(0,0,-13.85*fold)
 });
 const beamY=8.421,z0=-6.88;
 const shade=shift(0x204953,0x21394b),tar=shift(0x234246,0x233649);
 const roof=shift(0x286768,0x23515c),glimmer=shift(0xfda349,0xffbd51);
 const cream=shift(0xffebbf,0xffdbab),fold=shift(0x42918a,0x277070);
 const spark=shape=>{
  const tmp=new Shape;W.playhouseBird.star(tmp);B.vertical(shape,tmp,0,0,0,1)
 };
 // The rear wall and the dropped wings are separated by a narrow
 // gallery, so looking around the side always reveals a real return.
 // The rear wall follows the ridge line. Its old rectangular top
 // showed through the sloped awning from the audience and from above.
 wing.patch(52,3,(u,v)=>{
  const x=23.26*(u-.5),h=10.612-.147*abs(x);
  return [x,lin(-1.778,h,v),-13.617,tint(tar,.81+.21*v)]
 });
 for(let j=0;j<13;j++){
  const x=j*.987-5.933,h=.139*cos(j*4.713);
  wing.box(x,7.531-.041*abs(x)+h*.26,-13.316,.952,4.356-.074*abs(x),.189,tint(shade,.976+.065*sin(j*1.713)))
 }
 for(const y of [1.251,5.316,7.773])beam.box(0,y,-13.073,21.204,.237,.346,oak);
 const lift=(x,z)=>8.33+1.714*(1-abs(x)/12)-.094*(z+5);
 for(let j=-8;j<8;j++){
  const dye=j%2?roof:mix(roof,fold,.426);
  tent.patch(9,14,(u,v)=>{
   const x=(j+u)*1.451,z=-13.85+9.368*v;
   const dip=.158*sin(PI*u)*sin(v*PI);
   return [x,lift(x,z)-dip,z,tint(dye,.74+.164*sin(PI*u)-.161*v)]
  })
 }
 for(let d of [-1,1]){
  const x=7.989*d;
  wing.box(d*8.631,3.871,-9.139,3.657,8.56,8.786,shade);
  for(let j=0;j<9;j++){
   const z=-12.75+j*.933;
   wing.patch(9,5,(u,v)=>[
    d*(6.797-.164*sin(PI*u)),.125+7.836*v,z+.948*u,
    tint(fold,.427+.168*sin(PI*u)+.129*v)
   ])
  }
  beam.box(d*6.814,.291,-8.595,.457,.247,8.426,cut);
  beam.box(d*6.817,.436,-8.597,.496,.053,8.418,birch);
  for(let z of [-12.99,z0,-4.421]){
   beam.turned(x,-1.711,z,[[.468,0,ink],[.466,1.73,ink],[.519,1.88,birch],[.428,2.172,cut],[.329,2.312,oak],
    [.272,8.87,birch],[.39,9.36,cut],[.439,9.521,fawn],[.44,10.216,oak]],16)
  }
  beam.box(x,beamY-.426,-8.94,.607,.608,10.46,oak);
  beam.box(x,beamY-.389,-8.89,.624,.112,10.51,birch);
  beam.box(x,3.352,-9.742,.485,9.037,1.814,oak);
  // A continuous piece of velvet gathers in the carved wooden loop.
  // The upper folds cast their own cool bounce onto the lower skirt.
  const drape=part('剧场 · '+(d<0?'左':'右')+'幕');
  const cutAt=(u,v)=>{
   const knots=sin(PI*v),t=ease(.452,1,v);
   const w=.579+(.966+3.073*t)*(1-knots**1.262);
   const c=.092*sin(PI*2*v+u*.413)+.288*knots;
   const a=8*PI*u+.189*sin(PI*v);
   const z=-4.739+(.313+.138*(1-knots))*cos(a)+.401*knots-.533*u;
   const x=d*(7.634+c-u*w);
   const y=.203+v*7.163+(.13+.082*sin(4*PI*u))*(1-v)**4;
   return [x,y,z,a]
  };
  drape.patch(56,37,(u,v)=>{
   const [x,y,z,a]=cutAt(u,v);
   const bias=.646+.249*cos(a+.436)-.076*sin(2*a)+.119*(1-v);
   return [x,y,z,tint(mix(fold,roof,.621*v+.109*u),bias)]
  });
  for(let j=0;j<32;j++){
   const edge=v=>cutAt(1,v).slice(0,3);
   drape.tube(edge(j/32),edge((j+1)/32),.041,.041,0xe8a94f,8)
  }
  for(let j=-1;j<=1;j++)drape.ball(7.714*d,3.832+j*.112,-4.609,.493,.117,.789,j?0xad632c:glimmer,20,9);
  const plait=[d*7.428,3.784,-4.116];
  drape.tube(plait,[d*6.813,3.229,-4.183],.047,.055,gold,8);
  drape.turned(d*6.813,2.777,-4.183,[[.174,0,0xbf7336],[.092,.257,gold],[.144,.344,birch],[.037,.517,fawn]],11)
 }
 const rail=part('剧场 · 幕条与小滑轮',false,n=>n.setPosition(0,0,-2.6512*(s.liftSwag||0)));
 // The light above the stage comes from the wings. Fold the face
 // of the awning with the rail so a strip of sky cannot open between
 // the scallops and the ridge, including halfway through a dolly.
 const lip=-4.669;
 for(const d of [-1,1]){
  rail.patch(133,21,(u,v)=>{
   const x=d*u*9.981,grain=cos(T*x*7/5.472+.52);
   const z=lip+.028*grain-v*.091;
   const y=lin(7.731,lift(x,z)+.013,v);
   const crease=ease(7.704,8.472,y);
   return [x,y,z,tint(fold,.623+.143*(1-v)+.086*crease+.061*grain)]
  });
  const x=d*10.033;
  rail.tube([0,lift(0,lip)-.035,lip+.084],[x,lift(x,lip)-.035,lip+.084],.111,.097,oak,10);
  rail.tube([0,lift(0,lip)-.121,lip+.165],[x,lift(x,lip)-.121,lip+.165],.026,.026,glimmer,8);
  // Shallow painted wings on the pediment, repeated by the wooden bird.
  rail.patch(18,3,(u,v)=>{
   const x=d*(.043+u*.941),z=lip+.062+.036*sin(u*PI);
   return [x,8.706+.183*u+.154*sin(u*PI)+(.15*v-.087)*sin(PI*(.24+.76*u)),z,mix(fawn,cream,v)]
  })
 }
 rail.ball(0,9.217,lip+.103,.168,.168,.059,glimmer,18,9);
 rail.box(0,beamY-.553,-5.064,19.988,.439,.362,oak);
 rail.box(0,beamY-.739,-4.916,19.873,.156,.127,fawn);
 beam.box(2.245,9.171,-8.426,.201,.214,4.673,oak);
 lamp.ball(2.245,9.061,-6.245,.081,.082,.074,glimmer,10,6);
 for(const row of [-12.884,-8.316]){
  beam.box(0,beamY-.553,row,19.988,.439,.41,oak);
  beam.box(0,beamY-.739,row+.231,19.873,.156,.127,fawn)
 }
 // The scalloped valance rolls up as the player leans over the stalls.
 // No 2D cover can cross the running strings or the front row.
 const swag=part('舞台 · 波形帷幔',false,(n,t)=>{
  const v=o.s.liftSwag||0;
  n.setScale(1,1-v*.876,1);
  n.setPosition(0,8.031*v*.876,-2.678*v)
 });
 for(let j=-1;j<=1;j++){
  const curve=(u,v)=>{
   const phase=u*14*PI,x=(u-.5+j)*5.472;
   const b=.991*sin(PI*u)**.706;
   // Turn the cloth over a rounded header toward the recessed rail.
   // The old flat-cut top left a horizontal break across all folds.
   const tuck=ease(.652,1,v);
   return [x,7.543+v*.781-b*(1-.882*v)-.083*tuck,
    -4.21-(.064+.04*(1-v))*cos(phase)+.201*v+.098*cos(u*PI*2)-.808*tuck**3]
  };
  const cloth=(u,v)=>{
   const f=cos(u*14*PI+.52);
   const sun=.919+.136*f-.06*cos(u*28*PI-.35)+.059*cos(u*PI*2)-.144*ease(.632,1,v);
   const light=lin(sun,.654+.053*f,ease(.742,.976,v));
   return tint(mix(fold,roof,.33+.252*v),light)
  };
  // Use the same cross sections for cloth and piping. Segment caps
  // on a row of straight rods left tiny green cuts in the gold.
  swag.patch(112,24,(u,v)=>[...curve(u,v),cloth(u,v)]);
  swag.patch(112,8,(u,v,i,l)=>{
   const [x,y,z]=curve(u,0);
   const [h,d,c]=[[-.013,-.018,oak],[-.023,.013,fawn],[-.015,.044,gold],[.014,.056,cream],
    [.049,.047,gold],[.067,.026,fawn],[.079,.027,oak],[.09,.015,fold],[.095,-.012,roof]][l];
   return [x,y+h,z+d,tint(c,.946+.071*cos(14*PI*u+.49))]
  })
 }
 for(let i=0;i<7;i++){
  const x=(i-3)*1.774,z=-8.551-.327*cos(i),start=lift(x,z)-.42,y=6.867-1.512*(abs(x)/5)**.76;
  if(i>1&&i<5)continue;
  lamp.tube([x,start,z],[x,y,z],.016,.015,fawn,6);
  const star=part('剧场 · 吊着的小星灯 '+i,false,(n,t)=>{
   const u=s.reduced?0:t;
   n.setPosition(x,y,z);n.setRotationFromEuler(-9,21*sin(u*.872+i*2.13),4.536*sin(.726*u+i))
  });
  spark(star)
 }
 for(let i=0;i<3;i++){
  const x=(i-1)*2.932,y=.235,z=-4.367;
  wing.turned(x,y-.093,z,[[.263,0,oak],[.249,.121,birch],[.216,.167,deep],[.181,.241,jade],[0,.257,deep]],17);
  // Deep glaze under a milk-glass bulb, with a very thin brass seat.
  wing.turned(x,y+.103,z,[[.196,0,deep],[.198,.017,oak],[.189,.032,gold],[.161,.039,fawn]],21);
  lamp.ball(x,y+.274,z,.152,.173,.149,(a,b,c,w)=>mix(0xa25128,0xffde75,w),19,10);
  const spot=part('剧场 · 亮起的脚灯 '+i,false,(n,t)=>{
   const on=k===2||k===4?i<s.lit:k===1?s.clean>(.278+i*.278):s.progress>=.272*(i+1);
   n.active=on;
   if(on){
    const age=t-(s.at[i]>=0?s.at[i]:s.recent),u=s.reduced?1:1+.16*sin(PI*clip(age/.443));
    n.setPosition(x,y+.279,z);n.setScale(u,u,u)
   }
  });
  spot.ball(0,0,0,.168,.185,.157,(a,b,c,w)=>{
   const shell=lin(.74,1,ease(-.8,.733,b));
   return tint(mix(0xffdc6d,0xfffee3,.246+.751*w),shell)
  },20,12);
  const halo=part('剧场 · 脚灯扇光 '+i,true,n=>{
   n.active=k===2||k===4?i<s.lit:k===1?s.clean>(.278+i*.278):s.progress>=.272*(i+1);
  });
  halo.fade(x,A.top+.006,z,.631,.419,0xffbf54,.403,28);
  halo.fade(x,.014,z+.468,.927,1.117,0xffdc87,.313,28)
 }
 W.brushSurface(beam,'plank',.341)
}
function reins(o){
 const {s,part}=o;
 const [x,y,z]=controller;
 let bar=null,lift=0,rod=null;
 const pose=()=>{
  const h=.223+lift*(y-.223-.119*s.squeeze);
  if(rod)rod.setScale(1,h/y,1);
  if(!bar)return;
  bar.setPosition(x,h,z);
  bar.setRotationFromEuler((-9.13-21*s.squeeze)*lift,-29.416+s.pose.delta*D+s.recoil*12.9,s.pose.arm*D*lift)
 };
 s.extendControl=q=>{lift=q;s.liftSwag=q;pose();s.setAxle?.()};
 const cradle=part('舞台 · 提绳新月托',false,n=>{rod=n;pose()});
 cradle.turned(x,.001,z,[[.636,0,oak],[.654,.051,cut],[.578,.097,birch],[.391,.137,deep],
  [.256,.164,jade],[.127,.273,deep],[.094,.436,birch]],23);
 // Hinge on a shallow cradle at the audience end, the full-size cross
 // above the bird can be operated with the same single finger.
 const grip=part('舞台 · 提线把手',false,(n,t,v)=>{
  s.step(t,v);
  bar=n;pose()
 });
 mount(grip,A.crossbar(),0,0,0,1.239,0,1.598,2.813);
 for(const a of [-1,1])grip.ball(.649*a,0,0,.113,.104,.106,0xf3a841,13,6);
 const leather=part('舞台 · 把手下的影子',true);
 leather.fade(x-.031,.009,z+.037,.814,.631,0x613921,.613)
}
function drama(o){
 const {s,k}=o;
 const duration=[3.169,3.041,3.227,3.614,4.374][k];
 pulse(o,controller);
 const {step,reset,begin,touch,hand,pulse:tap}=s;
 s.reset=(v,t)=>{
  reset(v,t);s.final=0;s.lastAt=t;s.intro=null;s.squeeze=0;s.recoil=0;
  s.bowAt=-17;s.applause=false;s.actor=0;s.sheetsAway=false;
  s.pose=A.pose(1,0,{},1)
 };
 s.reset({},0);
 s.touch=(ray,t,apply)=>{
  if(s.exitAt>=0||s.intro)return false;
  const v=p=>[p.x,p.y,p.z],d=v(ray.d),origin=v(ray.o);
  if(!d.concat(origin).every(Number.isFinite))return false;
  if(touch(ray,t,apply))return true;
  const p=s.pose.world(add(s.pose.head,s.pose.fold.planes[3])),q=add(p,mul(origin,-1));
  const dot=([x,y,z],[a,b,c])=>x*a+y*b+z*c;
  const u=dot(q,d)/max(1e-6,dot(d,d));
  if(u<=0||hypot(...add(q,mul(d,-u)))>max(.63,1.031*s.pose.model/A.size))return false;
  if(apply&&t-s.flash>.17)s.pulse(t);
  return true
 };
 s.pulse=t=>{tap(t);s.bowAt=t;window.__windHost?.sceneAccent?.('playhouse',-.116)};
 s.hand=(op,x,y,t)=>{
  hand(op,x,y,t);
  if(op==='cancel'){s.bowAt=-17;s.squeeze=0;s.recoil=0;s.actor=0}
 };
 s.step=(t,v)=>{
  step(t,v);
  const u=s.reduced?0:t,age=t-s.bowAt;
  const q=s.final=s.exitAt<0?0:s.reduced?1:clip((t-s.exitAt)/duration);
  const h=s.held?1:0;
  const dt=clip(t-(s.lastAt??t),0,.08);
  const held=s.reduced?h:s.squeeze+(h-s.squeeze)*(1-exp(-13.41*dt));
  s.lastAt=t;s.squeeze=held;
  const steer=s.held?clip((s.x-s.startX)*.022,-1,1):0;
  s.actor+=(steer-s.actor)*(s.reduced?1:1-exp(-13.674*dt));
  const ring=s.recoil=s.reduced||s.held||age<0||age>1.175?0:sin(3.55*PI*age)*exp(-2.92*age);
  const wave=s.reduced?0:.537*sin(2.438*u+.54)+.341*cos(u*1.038);
  const bow=s.reduced?0:.296*sin(PI*ease(.371,.958,q))+.109*max(ring,0);
  const flight=s.reduced?0:sin(PI*ease(.168,.502,q));
  const sail=k===4?ease(.181,.619,q):0;
  const leaving=.919*ease(.179,.946,q);
  const paddle=s.reduced?0:-.303*u-T*1.377*ease(.067,.819,q)+.21*s.angle;
  const start=s.intro;
  s.pose=A.pose(start?.pages??1,start?start.play*u:u,
   start?{wave:wave*start.play,paddle:paddle*start.play}:
   {wave,held,steer:s.actor,ring,bow,flight,sail,leaving,paddle,lift:s.liftSwag},start?.hop??1);
  if(!s.applause&&q>.542&&!s.reduced){
   s.applause=true;window.__windHost?.sceneAccent?.('playhouse',.296)
  }
 };
 s.begin=t=>{begin(t);s.actor=0;return 1e3*duration};
 s.endYaw=-4.871;
 s.follow=v=>{
  const {yaw,pitch,distance,aim}=v;
  return q=>{
   const h=ease(0,.824,q);
   s.liftLens=2.276*h;s.finishX=h*((k===4?.528:.277)-.141*s.pose.lean);
   v.yaw=yaw+(2.625-yaw)*h;
   v.pitch=pitch+(8.812-pitch)*h;
   v.distance=distance+((k===4?18.536:17.735)-distance)*h;
   v.aim=aim+(-8.759-aim)*h;v.setLens(0)
  }
 }
}
// These are the very same prints as on the board. The stored carrier
// has its back at Y=0. Stand it up, then take up both halves toward a
// mast, with the back (not its centre) on the rotating yardarm.
function sheet(s,lane,u,x=0,y=0,z=0){
 const p=s.pose,a=ease(.144,.962,u),fly=a===1?0:sin(PI*a);
 const plus=s.k===4,l=plus?(lane?1:-1):0,k=plus?.294:.459;
 const rig=plus?[-.109,.691,.248]:[.098,.757,.242];
 const flap=plus?p.sail:0;
 const centre=p.world(add(add(p.fold.planes[3],p.centre),rot(rig,p.rock)));
 const yaw=-l*(.052+.631*flap+.074*flap*sin(p.paddle));
 const arm=l*k*B.width*.502;
 const w=lin(card.postal,k*p.model,ease(.317,.97,u));
 const attach=add(centre,rot([cos(yaw)*arm,0,-sin(yaw)*arm],p.rock).map(x=>x*p.model));
 const at=between([x,y,z],attach,a);
 at[1]+=2.263*fly;at[2]+=.271*fly;
 const lean=ease(.182,.872,u),b=lean*PI*.5,heel=lean*p.rock;
 const tuck=w*card.back*ease(.274,.983,u);
 return {pos:add(at,rot([-sin(yaw)*sin(b)*tuck,-cos(b)*tuck,-cos(yaw)*sin(b)*tuck],heel)),
  angle:[b*D,lean*yaw*D,heel*D+(lane?1:-1)*9.31*fly],r:w/card.postal,centre}
}
function fitSheet(n,q){
 n.setPosition(...q.pos);n.setScale(q.r,q.r,q.r);n.setRotationFromEuler(...q.angle)
}
function mast(o){
 const {k,s,part}=o;if(k<3)return;
 const yard=part('剧场 · 小船的桅杆',false,n=>{
  const q=s.pose;
  n.setPosition(...q.world(add(q.fold.planes[3],q.centre)));
  n.setScale(q.model,q.model,q.model);
  n.setRotationFromEuler(0,0,q.rock*D)
 });
 const x=k===4?-.109:.098,h=k===4?.975:1.142;
 yard.tube([x,.053,.126],[x,h,.126],.021,.014,oak,8);
 yard.tube([x-.619,h-.136,.126],[x+.619,h-.136,.126],.016,.016,fawn,8);
 yard.ball(x,h,.126,.049,.049,.049,gold,9,6);
 for(let lane=0;lane<(k===4?2:1);lane++){
  const leaf=part('剧场 · 纸帆 '+lane,false,(n,t,v)=>{
   n.active=!!v?.docked?.[lane];
   if(n.active)fitSheet(n,sheet(s,lane,1))
  });
  mount(leaf,card.small(lane),0,0,0,1)
 }
 s.freight=(n,u,lane,x,y,z)=>{
  const q=sheet(s,lane,u,x,y,z);
  fitSheet(n,q);
  return [...q.pos,q.r]
 }
}
// A continuous timber gallery wraps the seats. Its lanterns shine into
// the recesses instead of through an open end of the set on a side shot.
function circle(o){
 const {part,shift}=o;
 const arcade=part('木偶戏 · 二层楼廊和灯龛'),beam=part('木偶戏 · 屋架和曲木走马廊');
 const roof=part('木偶戏 · 穹顶'),gleam=part('木偶戏 · 照进楼廊的灯',true);
 const foot=shift(0x513633,0x412e35),mid=shift(0x5b3731,0x4d3435),plaster=shift(0xbb7044,0x955336);
 const gold=shift(0xe8aa57,0xf2b863),ridge=shift(0x184348,0x15353c);
 const at=(a,r,y)=>[r*sin(a),y,r*cos(a)-2.3];
 const ring=(r,y,h,c,n=84)=>{
  for(let i=0;i<n;i++){
   const a=T*i/n,b=a+T/n;
   beam.tube(at(a,r,y),at(b,r,y),h,h,c,7)
  }
 };
 // No camera here goes above y=34. The ceiling is not a tree in
 // front of the stage. Keep the columns below it in the skyline.
 beam.vaultBase=roof.vaultBase=36;
 const bays=27,R=34.85;
 arcade.patch(bays*9,7,(u,v,i,j)=>{
  const q=.5-.5*cos(T*u*bays);
  const [r,h,color]=[[0,-2,foot],[0,1.341,0x875035],[.13,1.582,mid],[.13,6.18,plaster],
   [-.28,6.526,foot],[0,15.134,0x6e423c],[-.171,18.33,ridge],[0,36.618,ridge]][j];
  return [...at(T*u,R+r,h),tint(color,.67+.237*q+.132*max(0,-cos(T*u)))]
 });
 for(let j=0;j<bays;j++){
  const a=(j+.5)*T/bays,w=.831*PI/bays,r=R-.153;
  const c=j%3===0?0xf5b45e:0xd3893e;
  // A stepped wooden arch with a line of milk glass at its spring.
  arcade.patch(17,6,(u,v,i,l)=>{
   const k=a+w*(u*2-1),y=9.648+3.232*sqrt(max(0,1-(u*2-1)**2));
   const [h,col]=[[1.58,0x292127],[4.12,0x84472d],[6.144,0xb06f43],[7.372,0x503737],
    [y-.481,0x346166],[y-.193,0x295258],[y,0xd28a49]][l];
   return [...at(k,r,h),tint(col,.723+.211*sin(PI*u))]
  });
  beam.tube(at(a-w-.019,R-.396,-1.992),at(a-w-.019,R-.396,16.444),.391,.244,mid,8);
  const t=a-w-.019;
  for(const h of [2.613,8.693,14.663])beam.tube(at(t,R-.396,h-.067),at(t,R-.396,h+.163),.422,.389,gold,9);
  for(const d of [-1,1])beam.tube(at(a+w*d,r,1.551),at(a+w*d,r,9.678),.107,.083,0xab7046,6);
  for(const h of [7.511,10.844])beam.tube(at(a-w*.825,r-.114,h),at(a+w*.825,r-.114,h),.088,.079,0x79442a,6);
  beam.tube(at(a,r-.131,7.464),at(a,r-.131,12.724),.114,.086,0x854a2d,7);
  beam.tube(at(a,r-.461,4.881),at(a,r-.461,6.136),.058,.061,0x653721,7);
  beam.ball(...at(a,r-.498,4.617),.324,.537,.328,()=>0xffefb4,11,6);
  beam.ball(...at(a,r-.498,5.046),.47,.261,.479,0xbd6832,11,6);
  gleam.patch(14,3,(u,v,i,k)=>[...at(a+sin(u*T)*v*.062,r-.946,4.562+cos(T*u)*1.928*v),
   tint(c,1,[.47,.27,.071,0][k])]);
  roof.patch(8,17,(u,v)=>{
   const rad=10.5+(R-10.42)*v;
   return [...at(a+(u-.5)*T/bays,rad,36.618+10.35*(1-v*v)-.51*sin(PI*u)*v),
    tint(ridge,.781+.361*sin(u*PI)+.113*(1-v))]
  });
  for(let i=0;i<7;i++){
   const p=t=>at(a-w,10.446+(R-10.446)*t,36.618+10.35*(1-t*t)-.311);
   beam.tube(p(i/7),p((i+1)/7),.135,.162,mid,6)
  }
 }
 for(const [r,h,w,c]of [[-.4,1.633,.142,0xd18a4e],[-.636,6.52,.367,foot],[-.762,6.769,.104,gold],
  [-.11,15.284,.318,mid],[-.39,15.61,.136,gold],[-.051,21.739,.59,foot]])ring(R+r,h,w,c);
 ring(10.51,46.603,.594,foot);ring(10.238,46.451,.184,gold);
 W.brushSurface(beam,'plank',.258)
}
function seats(o){
 const {part,shift}=o;
 const apron=part('舞台下 · 一排排曲木椅'),felt=part('舞台下 · 胡桃木椅背');
 const boards=part('舞台下 · 胡桃木地板'),cast=part('舞台下 · 灯影',true);
 const velvet=shift(0xab4032,0x8e3932),dark=shift(0x4b2827,0x3f2833);
 boards.box(0,-2.139,1.305,73.631,.507,74.736,dark);
 boards.box(0,-1.889,.71,19.582,.258,11.718,0x48262a);
 boards.box(0,-1.16,5.462,18.178,1.819,.21,0x79412d);
 boards.box(0,-.391,5.564,18.243,.147,.151,0x52272a);
 boards.box(0,-.316,5.646,18.224,.059,.019,0xcf8b4a);
 for(let k=-4;k<=4;k++){
  const x=2.024*k;
  boards.box(x,-1.149,5.57,1.766,1.06,.076,0x613431);
  boards.box(x-.92,-1.136,5.61,.094,1.239,.086,birch);
  cast.fade(x,-1.712,5.874,1.958,.594,0x381b24,.744,15)
 }
 for(let i=0;i<7;i++){
  const z=6.771+1.795*i,y=-1.78+i*.11;
  boards.box(0,y-.163,z,27.83,.324,1.798,tint(0x7e4435,.812-.041*i));
  boards.box(0,y+.003,z,1.628,.026,1.79,0x963d33);
  for(const s of [-1,1])boards.box(s*.728,y+.021,z,.049,.021,1.755,0xc28b54);
  for(let j=-8;j<=8;j++){
   if(!j)continue;
   const x=j*1.362+.229*Math.sign(j),p=z-.0043*x*x;
   const fabric=tint(velvet,1.056-.062*i-.019*abs(j));
   cast.fade(x+.075,y+.016,p+.128,.741,.719,0x210e20,.643,14);
   apron.box(x,y+.266,p,.19,.546,.172,0x49292a);
   slab(apron,x,y+.434,p,1.113,.187,.809,.119,dark,fabric,cut,.062,3);
   for(const d of [-1,1]){
    felt.tube([x+.505*d,y+.397,p-.138],[x+.505*d,y+.729,p-.085],.036,.045,0x6f3425,7);
    felt.tube([x+.505*d,y+.72,p+.363],[x+.505*d,y+.709,p-.261],.069,.062,0xb76536,7);
   }
   // A continuous bent back, with one inlaid line visible from behind.
   felt.patch(11,8,(u,v,col,k)=>{
    const a=2*u-1,h=1.22-.146*a*a;
    const [r,py,w,c]=[
      [.311,.512,.496,dark],[.317,h-.176,.526,velvet],[.34,h-.081,.536,velvet],
      [.39,h-.031,.539,0xb1613c],[.444,h,.542,0xdd9256],[.49,h-.046,.541,0x9d4f31],
      [.518,h-.19,.528,0x86432f],[.479,.522,.498,0x68352c],[.408,.436,.486,0x492826]
     ][k];
    return [x+w*a,y+py,p+r-.143*a*a,tint(c,.993-.061*i-.016*abs(j)+.119*cos(PI*u))]
   })
  }
 }
 W.brushSurface(boards,'plank',.29)
}
W.locations.playhouse=stage=>W.finishScenery(W.approaches.playhouse(stage));
W.approaches.playhouse=function*(stage){
 const o=morning(stage,false),{s}=o;
 s.bouquet=false;s.playhouse=true;s.liftSwag=0;
 reins(o);floorboards(o);drama(o);yield;
 A.theatre(o);yield;canopy(o);W.paperFeed.rafters(o);yield;
 mast(o);yield;seats(o);yield;circle(o);yield;
 return {parts:o.list.filter(p=>p.indices.length),summer:s,
  cells:Array.from({length:49},(_,i)=>[i%7-3,0,floor(i/7)-3]),
  sky:o.shift(0x63858c,0x385165),fog:o.shift(0x9dad9f,0x768688),sunTint:cloud,pitch:16.11,
  aim:-2.184,yaw:2.881,distance:29.453,playPitch:76.17,scenicFov:q=>49.026+.043*q}
};
W.toyStage=Object.freeze({sheet,controller});
})(window.WindSpace);
