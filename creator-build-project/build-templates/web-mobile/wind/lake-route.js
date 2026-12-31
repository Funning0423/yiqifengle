/* At the sixth chime. The last host board and the first open-water
 * camera share this crossing, but never borrow one another's clocks. */
(function(W){
'use strict';
const {min,max,cos,sin,sqrt,PI}=Math,T=PI*2;
const {clip,smooth}=W;
// The boat sails across the SAME water the player touched. World and
// passage units differ, but the lenses have coincident entrance pupils.
// The small awning at the left bank is the start of this channel.
const f=(a,b,k)=>smooth((k-a)/(b-a)),line=(a,b,k)=>a+k*(b-a);
const blend=(a,b,k)=>a.map((x,i)=>line(x,b[i],k));
function leaving(land,start){
 const initial=W.roadLens(land,'sail',.5);
 const seconds=4.94,s=.428,span=seconds*initial.speed;
 const startX=-6.026,anchor=[startX+s*span,0,8.854];
 const local=p=>p.map((v,i)=>(v-anchor[i])/s);
 const world=p=>p.map((v,i)=>v*s+anchor[i]);
 const old=local(start.target),above=local(start.position);
 const high=above.map((x,i)=>x-old[i]);
 const polar=([x,y,z])=>[Math.atan2(x,z),y,Math.hypot(x,z)];
 const highPose=polar(high),lowPose=polar(initial.eye.map((v,i)=>v-initial.aim[i]));
 const watch=[-.316,1.787/s,6.462/s];
 const approach=u=>{
  const t=initial.t+(u-1)*seconds;
  const x=span*(u-1),rate=initial.speed;
  const travel=[x,.047*sin(3.91*t+.24)+.021*cos(t*2.492),0];
  const rot=[.799*sin(3.12*t),0,1.184*sin(2.27*t)];
  const k=f(.033,.417,u),away=f(.47,.975,u);
  const along=world(travel)[0];
  // Frame the free hook and the boat together. As it swings, the
  // camera follows the fastening, not an arbitrary point on shore.
  const follow=local([along+1.3*(1-f(.301,.525,u)),.887,7.891+.972*f(.407,.611,u)]);
  const tail=initial.aim.map((a,i)=>i?a:x+a);
  const aim=blend(blend(old,follow,k),tail,away);
  const [yaw,h,r]=blend(blend(highPose,watch,k),lowPose,away);
  const eye=[aim[0]+r*sin(yaw),aim[1]+h,aim[2]+r*cos(yaw)];
  const fov=line(line(start.fovVerticalDeg,42.69,k),initial.fov,away);
  return {travel,rot,t,speed:rate,progress:initial.progress+x,eye,aim,fov,
   lift:f(.366,.563,u),shoal:1-f(.474,.717,u)}
 };
 return {approach,world,local,s,seconds}
}
W.leaveInlet=leaving;
// No duplicate bridge. Only the view out to sea rises past the
// end of the existing inlet. Keep the whole occluding headland.
// The former towpath. It links the river masonry to the stone steps of
// the lighthouse. There is real air between the near voussoirs, the far
// hills and the rim of the lake. Its reflection uses the same geometry.
function tideGate(land){
 const {Shape,mix,tint,random}=W;
 land.riverExit=true;
 // At the tidal cut the traveller sees two distant islands instead of
 // the generic high roadside cliffs. Keep the seabed below the swell.
 land.parts=land.parts.filter(g=>g.run||g.name==='斜阳与水色');
 const stone=new Shape(),shore=new Shape(),rail=new Shape(),garden=new Shape();
 stone.name='旧纤道 · 吃水的拱脚';shore.name='潮口外的两道山岬';
 rail.name='旧纤道 · 木护栏';garden.name='长在石缝的海茴香';
 const rs=random(2401),D=-4.864,H=2.628,R=3.145,B=.66,L=8.102;
 const shadow=0x525668,cream=0xf2d49e,leaf=0x558475;
 const warm=0xd4a472,umber=0x985f46,green=0x25645e;
 // A broad, receding limestone island closes the upstream view. Its
 // silhouette must still read as a hill after the camera clears the
 // passage and looks back from the bay. No flat vertical end caps.
 const bank=new Shape(),buttress=new Shape(),grass=new Shape();
 bank.name='背光的山肩';buttress.name='海冲石与旧路的桥台';grass.name='侧柏和海风中的小草坡';
 const anchor=(g)=>{g.bankAtLake=true;return g};
 anchor(bank);anchor(buttress);anchor(grass);
 const hill=(u,v)=>{
  const x=35.28*(u-.5);
  const span=1-f(9.494,17.418,Math.abs(x+.36*cos(.87*x)));
  const a=.478*sin(.71*x-.4)+.261*cos(x*1.372)+.114*sin(x*2.373);
  const h=span*(13.4+1.042*a+1.208*cos(.436*x+.029)+.563*cos(.917*x)-.86*sin(.231*x))-.628;
  const y=line(-29,h,v);
  const rise=f(0,20,y);
  const knuckle=.742*sin(.503*x+.186*y)+.291*cos(1.341*x-.161*y)+.227*cos(3.37*x+.842*y);
  const z=-15.498-9.349*rise+1.846*knuckle+.863*a+.642*cos(.196*x-.256*y);
  const sun=.454+.121*cos(.774*x+.114*y)-.113*sin(2.637*x+.36*y);
  const c=mix(mix(0x4a7182,0x61939d,sun),mix(0xa5c4b3,0x6aa5a8,.772-.382*knuckle),f(0,11,y));
  const crown=mix(0x50847f,0x95b992,.445+.156*knuckle-.221*cos(x*.821));
  return [x,y,z,mix(c,crown,f(-5.754,-.726,y-h+1.072*knuckle))]
 };
 bank.patch(127,43,hill);
 // The crest bends away on the back as well. Reflections and the
 // departing boat's reverse view see the same continuous surface.
 bank.patch(127,10,(u,v)=>{
  const [x,y,z,c]=hill(u,1);
  return [x,line(y,-1.799,v*v),z-6.382*v,mix(c,0x426f67,v)]
 });
 land.parts.unshift(bank);
 // Sloped, jointed promontories at the shoulders of the bridge. The
 // strata roll around the headlands rather than ending in a level ring.
 // The waterline scallops and the change from moss to grass are independent.
 const br=random(3585),fract=(x)=>x-Math.floor(x);
 for(const side of [-1,1]){
  const L=side*10.684;
  for(const j of [0,1,2]){
   const cx=L+side*j*1.836,cz=-5.996-j*3.536,r=4.171+j*.415;
   const top=[7.573,7.361,5.347][j]+side*.489,phase=2.893*side+j*.817;
   function shoulder(a,v){
    const spine=.654*cos(2*a+phase)+.278*sin(4*a-1.8*v)+.189*cos(7*a+.713);
    const slab=.834*cos(3*a+phase+1.618*v)+.39*sin(8*a+.23+2.36*v)+.206*cos(13*a-1.42*v);
    const corner=Math.max(0,-side*cos(a));
    const lean=sin(a+.616*side+phase);
    // Preserve the path where the paving actually runs into the hillside.
    const road=j?0:f(.327,.87,corner);
    const q=2.42*v+.237*lean+.042*slab+phase*.071;
    const shelf=f(.59,.812,fract(q))*(1-f(.816,1,fract(q)));
    const h=line(-1.627,top+.965*spine+.535*lean+.261*slab,v);
    const y=line(h,line(-1.627,8.131+.21*lean,v),road);
    const retreat=line(.483,.183,road)*v*v;
    const rock=1-retreat+.059*spine+.055*slab+.062*shelf+.124*(1-f(.13,.276,v));
    const x=cx+cos(a)*r*rock+side*.319*sin(3*v+phase);
    const z=min(-2.058,cz+sin(a)*r*.819*rock+.189*sin(v*3.35+phase));
    const lit=.553+.132*cos(a-.42)+.157*slab+.086*spine-.213*shelf;
    const w=mix(mix(0x526773,0x959281,lit),mix(0xb79472,0xf7d49e,lit),f(.06,.78,lit+.104*v));
    const high=mix(w,0x789589,.286*(1-f(.156,.712,v)));
    const t=.691+.138*sin(2*a+phase)+.065*slab+.045*spine;
    const hue=mix(0x29665c,0x8fac57,.339+.227*slab+.227*lit);
    const seam=mix(high,hue,f(t,t+.099,v));
    return [x,y,z,mix(0x3a6571,seam,f(-.08,.733+.28*slab,y))]
   }
   buttress.patch(47,18,(u,v)=>shoulder(T*u,v));
   grass.patch(47,7,(u,v)=>{
    const a=T*u,[x,y,z,c]=shoulder(a,1);
    return [line(x,cx,v),line(y,top+1.087,v)+.298*sin(PI*v),line(z,cz,v),
     mix(c,mix(0x488365,0xb5c669,.554+.312*sin(3*a+phase)),f(0,.352,v)*(1-v*.42))]
   });
   // Small breaks of warm scree, light on one face, wet at the foot.
   for(let q=0;q<12;q++){
    const a=.449+br()*2.342,[x,y,z]=shoulder(a,.174+.095*br()),b=.215+.682*br();
    buttress.ball(x,.103+.124*br(),z,1.156*b,b*(.457+.828*br()),.772*b,
     mix(0x536870,0xd2a878,.217+.583*br()),9,5)
   }
   for(let q=0;q<11;q++){
    const a=br()*T,[x,y,z,c]=shoulder(a,.69+.256*br());
    const h=.158+.377*br();
    grass.ball(x,y,z,h*1.624,h*.914,1.343*h,mix(0x366555,0x96b459,.243+.648*br()),8,5);
    if(q%3===0){
     let p=[x,y,z+.181];
     for(let i=0;i<8;i++){
      const radius=h*(1-.693*i/8)*.535;
      grass.ball(...p,radius,.627*radius,radius,mix(0x296154,0xa1b961,.74*br()),6,3);
      p=[p[0]+.091*cos(1.741*i+q),p[1]-radius*.984,p[2]+radius*.199]
     }
    }
   }
  }
 }
 land.parts.push(buttress,grass);
 // Two real skerries recede into the channel. Each contour closes
 // behind its crest. Both tips slope below the water outside the arch.
 for(let i=0;i<2;i++){
  const base=i?0x6c9e99:0x89b3b4,lit=i?0x9fc493:0xa9c9b3;
  shore.patch(90,20,(u,v)=>{
   const x=(u-.5)*(i?18.792:20.357)+(i?.273:-.581);
   const k=v-.5,b=2*k;
   const hump=.659+.534*cos(x*.72+i)+.432*cos(x*1.178+.343*b);
   const span=1-f(i?3.762:5.217,i?8.683:9.291,Math.abs(x+.113*sin(4.07*x)));
   const h=(i?1.26:2.536)+.396*sin(x*.732+i*3.2)+.379*cos(x*.57)+.117*sin(x*2.97)+.053*cos(x*6.1+i);
   const y=-.45+(h+.45)*span*(1-b*b*(.953+.083*cos(2.821*x)));
   const z=-11.718+i*2.791+.628*cos(x*.67)-(1.344+.254*hump)*b+.124*sin(x*.483+b);
   return [x,y,z,mix(base,lit,clip(.133+.821*f(.17,h,y)+.056*hump-.155*b))]
  })
 }
 // Three imperfectly cut openings, with an inset back face in shadow.
 function arch(x0,r,h,block,n){
  const at=(a,s=0,d=0)=>[x0+(r+s)*cos(a),h+(r+s)*sin(a),D+d];
  const key=(n-1)/2;
  const wall=(a,z)=>[x0+(r+block)*cos(a),6.681,D+z];
  for(let i=0;i<n;i++){
   const a=PI*i/n,b=PI*(i+1)/n,d=i===key?.085:0;
   const t=.923+.124*rs(),s=block+d;
   const pale=tint(cream,t),under=tint(shadow,.872+.577*sin(a)*sin(a));
   const lip=k=>at(k,s,.084+d);
   stone.panel(at(a,0,.056),at(b,0,.056),lip(b),lip(a),tint(warm,t),pale);
   stone.panel(at(a,0,.056),at(a,0,-1.716),at(b,0,-1.716),at(b,0,.056),under,tint(0x7e665c,.884+.117*cos(a)));
   stone.panel(at(a,0,.056),lip(a),at(a,s,-.05),at(a,0,-.05),umber,warm);
   stone.panel(lip(a),lip(b),at(b,s,-.05),at(a,s,-.05),pale,cream);
   stone.panel(at(a,block,-.033),at(b,block,-.033),wall(b,-.033),wall(a,-.033),0xc29568,0xb7805c);
   stone.panel(at(a,0,-1.715),at(b,0,-1.715),wall(b,-1.715),wall(a,-1.715),under,shadow)
  }
  for(const w of [-1,1]){
   const x=x0+w*(r+block*.5);
   for(let j=0;j<5;j++){
    const start=(h+.23)*j/5-.23,room=(h+.23)/5;
    const c=j===0?0x75685f:j<2?0x9a8068:tint(warm,.94+.183*rs());
    stone.box(x,start+room*.5,D-.829,block+.013,room+.007,1.774+.047*rs(),c)
   }
   stone.box(x,h-.04,D-.804,block+.224,.254,2.014,cream);
   stone.box(x,h-.211,D-.781,block+.124,.101,1.934,umber);
   stone.box(x,.237,D-.736,block+.251,.652,1.92,0x97836a)
  }
 }
 arch(0,R,H,B,19);
 for(const s of [-1,1]){
  arch(s*5.596,1.735,2.075,.524,13);
  stone.box(s*3.836,3.254,D-.865,.123,6.865,1.62,umber);
  for(let j=0;j<15;j++){
   const x=s*(2.522+rs()*4.153),r=.255+rs()*.511;
   stone.ball(x,-.041+rs()*.136,D+rs()*.985,r*1.124,.55*r,r*.842,j%2?0x807568:0x6a706b,10,6)
  }
 }
 // Jointed coping turns into the rock at either end.
 for(let i=0;i<36;i++){
  const l=L*((i+.5)/18-1);
  stone.box(l,6.721,D-.824,L/18+.002,.21,2.027,0x9c6c4d);
  stone.box(l,6.887,D-.819,L/18-.003,.133,2.18,0xefd29e)
 }
 for(let j=-8;j<=8;j++){
  const x=j*.946,z=D+.056;
  rail.box(x,7.247,z,.071,.636,.074,green);
  rail.ball(x,7.582,z,.08,.08,.08,0xbf8761,7,4);
  if(j!==8){
   rail.box(x+.473,7.526,z,.958,.057,.072,0x71483b);
   rail.tube([x,7.082,z],[x+.946,7.437,z],.022,.022,green,5)
  }
  if(j%3===1||j===-1)continue;
  const m=rs()*.863+.483;
  for(let b=0;b<6;b++){
   const q=x+.727*(rs()-.5),r=.143+rs()*.276,h=6.924+.473*rs();
   garden.ball(q,h,D+.245,r,.733*r,r*.857,mix(leaf,0xbac776,.826*rs()),8,5)
  }
  for(let v=0;v<4;v++){
   const h=m*rs()*1.681;
   let a=[x+.31*(v-1.5),6.947,D+.471];
   for(let k=0;k<8;k++){
    const q=k/8,x1=a[0]+.06*sin(k*.864+j),w=.142-.083*q;
    const b=[x1,a[1]-h/8,D+.422+.091*sin(q*PI)];
    garden.tube(a,b,.012,.009,green,5);
    garden.ball(x1+.07*(k%2?1:-1),b[1],b[2],w,w*.731,w*.65,mix(leaf,0xc3cc63,.66*rs()),6,3);a=b
   }
  }
 }
 for(const g of [shore,stone,rail,garden])land.parts.push(anchor(g))
}

W.outletBanks=land=>{
 tideGate(land);
 for(const g of land.parts){
  if(g.name==='斜阳与水色'||g.run||g.bankAtLake)continue;
  const a=g.positions;
  for(let i=0;i<a.length;i+=3){
   const x=a[i],y=a[i+1],z=a[i+2];
   const q=f(5.64,10.188,-x+.439*cos(z*1.77+x)+.37*sin(z+.74*x));
   if(q)a[i+1]=line(y,min(-1.23+.113*cos(z*1.199+x),y),q);
   if(g.transparent)g.colors[4*(i/3)+3]*=1-q
  }
 }
};
// Use the rightmost recovered bell. Its mesh belongs to the board and
// must be returned intact on cancellation. Move its support towards the
// lashing under the sail, then let the same profile on the boat take over.
function passageBell(road,scene,path){
 const {cc,parcel}=road;
 let source;
 scene.walk(n=>{
  if(n.activeInHierarchy&&n.name==='HangingBell40'){
   for(let p=n.parent;p;p=p.parent)if(p.name==='LakesideLiveScene'){source=n;break}
  }
 });
 const {frame,goods,s}=parcel;
 if(!source)return null;
 const handle=source.worldPosition.clone(),aim=path.local([handle.x,handle.y,handle.z]);
 const start=source.worldScale.x/(s*path.s*1.182);
 // The pivot moves out past the bow BEFORE falling back towards
 // the short yard. This keeps the tab in front of the billowing jib.
 const socket=road.node('风过桥头 · 铃铛的弧线');socket.layer=frame.layer;
 goods.active=false;
 let transferred=false;
 return {
  restore(){if(cc.isValid(source,true))source.active=true},
  update(q){
   const k=q.lift,top=frame.worldPosition;
   const set=[top.x,top.y,top.z],p=blend(aim,set,k);
   const lift=sin(PI*k),v=line(start,1,k);
   p[0]+=1.197*lift*(1-k);p[1]+=1.964*lift;
   p[2]=line(aim[2],set[2],f(0,.451,k))+.683*lift;
   source.active=k===0;
   goods.active=k>0;
   if(k>0&&k<1){
    if(goods.parent!==socket)goods.setParent(socket);
    socket.setPosition(...p);socket.setScale(v,v,v);
    socket.setRotationFromEuler(-17*(1-k),3*(1-k),22*lift*cos(PI*k)+2*sin(q.t*2.438))
   }
   if(k>=1&&!transferred){
    transferred=true;goods.setParent(frame);socket.active=false;
    if(!road.fast&&!road.view.reduced)window.__windHost?.sceneAccent?.('lakeside',.086)
   }
   road.inletState={bell:k,attached:transferred,hook:source.active,aboard:goods.active,
    point:path.world(p),tie:path.world(set)}
  }
 }
}
async function launch(ride,v,info,fade){
 const head=window.__windHost.castOff?.(info.attemptId);
 const {land,cc,terrain}=ride;
 if(!head){
  // A non-native host may still present the route without a live lake.
  await ride.move(v,'cast-off',ride.duration*500,u=>{
   fade(smooth(u/.125));ride.draw(.5*u)
  });
  return
 }
 let bell;
 try{
  const path=leaving(land,head.start);
  bell=passageBell(ride,cc.director.getScene(),path);
  await ride.move(v,'cast-off',path.seconds*1000,u=>{
   fade(smooth(u/.107));
   const p=path.approach(u);
   // Draw the two surfaces along one line of sight. The native lens
   // stays in command of the upstream view until the bank fills it.
   if(!head.sail(path.world(p.eye),path.world(p.aim),p.fov))throw Error('Lake departure expired');
   terrain.active=u>.347;
   ride.surface?.shoal(p.shoal);
   ride.place(p,.5*u);
   bell?.update(p)
  });
 }finally{
  try{bell?.restore()}finally{head.close()}
 }
}
W.lakeSailing=Object.freeze({from:'lakeside',to:'coast',kind:'sail',gift:'windbell',left:'jade',right:'tidal',grade:0,call:'gull',top:'reeds'});
// The result panel and lens yield here. WorldFlow still owns the active
// board and all rewards. This short foreground clock has no global timer.
W.launchLake=async function(info,show,build){
 const host=window.__windHost,cc=await System.import('cc'),scene=cc.director.getScene();
 if(!scene||!host?.onstage||!host.liftResult)return null;
 const reduced=!!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
 let stopped=false,job=null;
 const okay=()=>!document.hidden&&host.onstage();
 const v={cc,key:'lakeside',channelFromLake:true,reduced,
  tween(ms,pose){
   return new Promise((resolve,reject)=>{
    const tick=v.pending={start:0};let previous=0;
    function step(now){
     if(stopped||!host.lakeTicket?.()||!scene.isValid||scene!==cc.director.getScene()){resolve(false);return}
     if(okay()){
      if(previous)tick.start-=min(54,max(0,now-previous))*.001;
      const u=clip(-tick.start*1000/ms);
      try{pose(u);if(u>.023)build?.(cc)}catch(e){reject(e);return}
      if(u>=1){resolve(true);return}
      previous=now
     }else previous=0;
     job=requestAnimationFrame(step)
    }
    pose(0);job=requestAnimationFrame(step)
   })
  }};
 const s=W.lakeSailing;
 const ride=new W.JourneyBridge.Way(v,s,true);
 const fade=k=>host.liftResult(info.attemptId,k);
 try{
  // Optional fitting rooms don't lease the regular avatar. The crossing
  // still belongs to the ferry, including in that view.
  // Let the result recede while the boat is assembled behind the
  // upstream lens. No separate scene, placeholder or speculative avatar.
  let lifted=0,done=false,previous=0;
  while(!done){
   const now=await new Promise(r=>{job=requestAnimationFrame(r)});
   if(!host.lakeTicket?.()||!scene.isValid||scene!==cc.director.getScene())throw Error('Ferry cancelled');
   if(!okay()){previous=0;continue}
   if(!reduced){
    lifted=min(.87,lifted+min(78,previous?now-previous:23)/512);
    fade(smooth(lifted))
   }
   previous=now;
   done=ride.uncrate(true)
  }
  ride.root.active=true;ride.draw(0);
  show(ride);
  await launch(ride,v,info,k=>fade(smooth(lifted)+(1-smooth(lifted))*k));
  // Do not disable this lens until the tide mark is fully across and
  // the host has synchronously released the two original leases.
  return ride
 }catch(e){
  stopped=true;if(job!=null)cancelAnimationFrame(job);
  fade(0);ride.dispose();throw e
 }
};

})(window.WindSpace);
