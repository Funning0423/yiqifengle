/* The letter leaves through the lower pane, facing away from the sun.
 * With the flower close to the lens, turn into valley coordinates. */
(function(W){
'use strict';
const {cos,sin,PI,hypot,atan2,pow,max,min,abs}=Math,deg=180/PI;
const M=W.hourMail,{add,sub,turn,blend}=M,V=W.waxValley;
const {ease,mount}=W.breakfast,{Bridge,seat,shoot}=W.JourneyBridge;
const B=W.birdHouse,R=W.waxReel,L=W.loomBank;
const pane=[-2.103,1.438,W.firHome.wall];
const outlook=(eye,focus,fov)=>({eye,focus,fov});
const line=(a,b,u)=>a+(b-a)*u;
const mix=(a,b,u)=>outlook(blend(a.eye,b.eye,u),blend(a.focus,b.focus,u),line(a.fov,b.fov,u));

// Only the two travelling objects reach the lens. Pick that density
// once, on pickup, so there is no LOD swap during a camera move.
function relief(g,letter){
 const r=letter?.113:.445,Y=letter?.119:0,Z=letter?.051:0;
 const radial=letter?.26:.24,crown=letter?.36:.246*1.192;
 const {tint,mix}=W;
 const amber=letter?0xf6aa24:0xf59b16;
 // The petals are turned over at the lip. Sample equal arc angles at
 // the nose, including the small cut at the end of the petal.
 for(let i=0;i<5;i++){
  g.patch(28,18,(u,v)=>{
   // Radial segments meet on exactly the same samples. The profile
   // follows the far root of the ray through an elliptical petal.
   const k=2*u-1,t=k*PI*.2,h=cos(t),l=sin(t);
   const w=letter?.328:.337;
   const q=(.46/w)**2,A=h*h+q*l*l,b=.54*h;
   const tip=(b+Math.sqrt(b*b-A*(.54*.54-.46*.46)))/A;
   const reach=tip-.078*Math.exp(-9.3*k*k);
   const d=(1-cos(PI*v))*.5,rho=.148+d*(reach-.148);
   const c0=cos(PI*.4*(i+u-.5)+.53),s0=sin(PI*.4*(i+u-.5)+.53);
   const curve=sin(PI*d),curl=pow(k,4);
   const x=rho*s0,z=-rho*c0;
   const y=(letter?.145:.062)+(letter?.243:.19)*d*d-.05*curve+
    .037*curl*curve+.028*(1-abs(k))*d-.019*pow(d,12);
   const root=letter?0xa73522:0xd98933,body=letter?0xff783a:0xfff9d7;
   const sun=.046*c0-.023*s0;
   const lum=.932+.047*curve+sun+.026*k*(1-k*k)-.043*curl;
   const edge=.091*pow(d,9)+.059*pow(k,6);
   const rgb=tint(mix(root,body,.337+.662*ease(.026,.677,d)),lum);
   return [r*x,Y+r*y,Z+r*z,mix(rgb,letter?0xffdf91:0xfffee1,edge)]
  })
 }
 // A rolled edge, a small window reflection and gentle bloom on the
 // honey-coloured centre. Both halves are cut from this same surface.
 const bottom=letter?.031:.022;
 g.patch(64,24,(u,v)=>{
  const a=u*PI*2,h=-cos(PI*v),rim=sin(PI*v);
  const dx=cos(a)*rim,dz=sin(a)*rim;
  const xx=dx+.421,zz=dz+.341;
  const bow=pow(max(0,.823*h-.415*dx-.383*dz),6);
  const soft=Math.exp(-13*(xx*xx+zz*zz))*max(0,h);
  const shine=Math.exp(-22*xx*xx-66*(dz+.361)**2)*max(0,h);
  const ring=pow(rim,8);
  const light=.481+.419*h-.163*dz-.187*dx;
  const honeyline=.052*Math.exp(-418*(rim-.866)**2)*(.721+.208*dz)*ease(.18,.41,h);
  let tone=mix(0xa4411c,amber,ease(.22,.913,light));
  tone=mix(tone,0xffdc61,.216+.336*bow-.122*ring+honeyline);
  tone=mix(tone,0xffef9c,soft*.513);
  tone=mix(tone,0xfffadc,shine*.494);
  return [r*radial*dx,Y+r*(bottom+(crown-bottom)*(.5+.5*h)),Z+r*radial*dz,tone]
 })
}
const die=g=>relief(g,false);
const envelope=()=>M.packet(1,g=>relief(g,true));

// Timed Hermite knots give the letter a single velocity as it glides
// past the crossbar and rolls on the updraft. Never use CSS screen space.
function trace(path,u){
 let j=0;
 while(j+2<path.length&&u>path[j+1][0])j++;
 const a=path[max(0,j-1)],b=path[j],c=path[j+1],d=path[min(j+2,path.length-1)];
 const w=c[0]-b[0],t=max(0,min(1,(u-b[0])/w)),q=t*t;
 return b.slice(1).map((v,k)=>{
  const i=k+1;
  const lo=a===b?0:(c[i]-a[i])*w/(c[0]-a[0]);
  const hi=c===d?0:(d[i]-v)*w/(d[0]-b[0]);
  return v+(c[i]-v)*q*(3-2*t)+lo*t*(1-t)*(1-t)+hi*q*(t-1)
 })
}
function post(p,h,y=0,r=0){return {p,h,y,r}}
const turnUp=(p,h)=>[p[0],p[1]*cos(h)-p[2]*sin(h),p[1]*sin(h)+p[2]*cos(h)];
const edge=add(pane,[0,0,-.711]);
const incline=59;
const entry=V.toMeadow(edge);
const flower=h=>turnUp([0,.119,.051],h/deg);
const tight=(p=edge,h=incline)=>{
 const focus=add(p,flower(h));
 return outlook(add(focus,turnUp([0,.457,0],h/deg)),focus,32.137)
};
const inValley=cam=>outlook(V.toMeadow(cam.eye),V.toMeadow(cam.focus),cam.fov);
function release(start,origin,u){
 const p=trace([[0,...origin.p],[.173,origin.p[0]-.233,origin.p[1]+.071,origin.p[2]+.524],
  [.363,-1.467,1.63,-5.366],[.513,-1.746,1.514,-6.492],
  [.617,-1.832,1.415,-7.349],[.724,-2.061,1.428,-8.092],[.812,...pane],[1,...edge]],u);
 const w=sin(PI*ease(0,.641,u));
 const packet=post(p,line(origin.pitch,incline,ease(.031,.872,u))-31*w,
   line(origin.yaw,0,ease(0,.412,u))+16*w,-14.31*sin(2*PI*ease(0,.676,u)));
 const eye=add(p,[.471-.451*ease(.25,.571,u),.809-.429*ease(.25,.641,u),2.521-.978*ease(.237,.725,u)]);
 const follow=outlook(eye,add(p,[0,.078,-.054]),39.371);
 const camera=mix(mix(start,follow,ease(.002,.449,u)),tight(p,packet.h),ease(.57,.96,u));
 return {packet,camera}
}
const gate=R.gate;
const valleyPath=[
 [0,...entry],[.098,13.513,8.516,-38.371],[.26,12.851,9.942,-28.158],
 [.409,9.037,6.715,-17.947],[.537,5.222,4.382,-9.873],
 [.638,2.269,2.578,-7.226],[.686,1.286,1.989,-7.773],[.751,gate[0],gate[1]-.071,gate[2]+.345],
 [.804,gate[0],gate[1]-.048,gate[2]-.671],[.827,gate[0],gate[1]-.182,gate[2]-.879]];
function mailGlide(u){
 const p=trace(valleyPath,u);
 const launched=ease(.043,.376,u),bank=ease(.297,.689,u),level=ease(.513,.735,u);
 const h=incline-44.914*launched-11.22*level;
 const yaw=180-180*bank;
 const roll=26.39*sin(PI*launched)-21.671*sin(PI*bank);
 return post(p,h,yaw,roll)
}
function hillside(end,u){
 const packet=mailGlide(u),p=packet.p;
 // Turn with the sheet, on a nearly circular arc. Pull away from
 // the shutter before picking up the trees on the west bank.
 const theta=PI*ease(.079,.733,u);
 const radius=1.026+4.492*ease(0,.281,u)-1.477*ease(.326,.691,u);
 const rise=.544+1.893*ease(.019,.284,u)-1.416*ease(.388,.708,u);
 const eye=add(p,[radius*sin(theta),rise,-radius*cos(theta)]);
 const chase=outlook(eye,add(p,[0,.116,-.084]),41.912);
 const approach=outlook([1.121,2.641,-4.535],add(gate,[0,-.112,.266]),38.981);
 const turn=mix(mix(inValley(tight(V.fromMeadow(p),packet.h)),chase,ease(.006,.183,u)),approach,ease(.612,.768,u));
 const camera=mix(turn,end,ease(.792,1,u));
 const wake=ease(.503,.658,u)*(1-ease(.83,.906,u));
 const guide=trace([[0,gate[0]-1.617,1.416,gate[2]+.972],[.514,.213,1.687,-8.768],
  [.637,1.046,2.158,-8.143],[.716,.169,2.091,-8.422],
  [.827,-.237,1.688,-8.553],[1,-.433,1.823,-8.454]],u);
 const guest={open:ease(.562,.713,u)*(1-ease(.809,.897,u)),pull:wake,p:guide,a:-1.443+1.079*ease(.567,.731,u)};
 return {packet,camera,guest}
}

function frame(v,c){shoot(v,c.eye,c.focus,c.fov)}
class Apiary extends Bridge{
 constructor(v,to){
  super(v,to,'bee-at-the-window');
  this.letter=this.model('一封沿着花香飞的信',envelope());
 }
 deliver(v,flight,close=false){
  const w=flight.packet;
  this.p=w.p;this.window=w.h;
  this.letter.setPosition(...this.local(w.p));
  this.letter.setRotationFromEuler(w.h,w.y-this.yaw*deg,w.r);
  this.letter.active=!close;
  frame(v,flight.camera)
 }
 async depart(v){
  const s=v.art.summer,a=seat(v),origin=B.replyPose(s);
  s.sent=true;
  const pose=u=>{
   this.deliver(v,release(a,origin,u));
   if(!this.chime&&!this.fast&&u>.213){this.chime=true;window.__windHost?.sceneAccent?.('firclock',-.213)}
  };
  pose(0);
  try{await this.move(v,'out-the-left-window',2713,pose)}
  catch(e){s.sent=false;throw e}
 }
 async arrive(v){
  this.bind(V.home,PI);
  const s=v.art.summer,a=seat(v);
  const pose=u=>{
   const flight=hillside(a,u);
   s.firstFlight=flight.guest;
   this.deliver(v,flight,u>.911);
   if(!this.buzz&&!v.reduced&&!this.fast&&u>.642){this.buzz=true;window.__windHost?.sceneAccent?.('beegarden',.153)}
  };
  pose(0);
  try{await this.move(v,'home-by-the-stream',5923,pose)}
  finally{s.firstFlight=null}
 }
 note(){return {...super.note(),letter:this.p,tilt:this.window,invited:this.buzz}}
}
W.followApiary=(v,to)=>new Apiary(v,to);

const crateEnd=V.world([V.pressX,0,V.station],true),dryPlate=(()=>{
 const stamp=L.joined().positions;
 let top=0;
 for(let j=1;j<stamp.length;j+=3)top=max(top,stamp[j]);
 return .085+top
})();
const dryY=V.slip(1).p[1]+dryPlate;
const {slab}=W.breakfast;
const trayWithStamp=()=>{
 const g=R.trayShape();
 mount(g,L.joined(die),0,.085,0,1);
 return g
};
function dryCloth(k){
 const g=new W.Shape,linen=0xfff9d9,hemp=0xf3dfaf,blue=0x22518f;
 const white=k<2,ink=white?hemp:blue;
 const light=white?linen:k===2?0x386f9c:0x3a71a4;
 slab(g,0,0,0,1.801,.038,1.119,.048,ink,light,ink,.007,4);
 for(let i of [-1,1]){
  for(let x of [.717,.816]){
   g.box(x*i,.039,0,.026,.009,1.017,white?0xdaae69:0xd9f6cc)
  }
 }
 if(k>0)L.flower(g,0,.038,0,.444,k===3?linen:0xffbe41,k===3?0xffe8a2:0xd57422,0,.048);
 return g
}
function hanging(){
 const g=new W.Shape;
 for(const d of [-1,1]){
  g.tube([d*.897,.03,-.626],[d*.897,.03,.626],.055,.055,0xcf8655,9);
  for(const j of [-1,1])g.tube([d*.897,.03,j*.477],[d*.897,.152,j*.477],.047,.029,0xffcb73,7)
 }
 return g
}
function carriage(){
 const g=new W.Shape,a=0x693627;
 for(const d of [-1,1]){
  g.tube([-1.611,.217,d*.476],[1.611,.217,d*.476],.066,.069,0xac582f,8);
  for(const j of [-1,1])g.tube([j*1.433,.216,d*.476],[j*1.548,.216,d*.476],.119,.119,a,14)
 }
 g.box(0,.193,0,.131,.129,1.074,a);
 return g
}
function silkThread(){
 const g=new W.Shape;g.tube([0,0,0],[0,1,0],.014,.014,0xc29458,6);
 return g
}

// Each stop is an interval, not a single frame. Changing the cloth
// under water is invariant to frame duration, skipping and suspension.
function press(u){
 const x=V.pressX,down=1.694,low=.351;
 const p=V.station,[dye,clean]=V.basins;
 const z=line(line(p,dye,ease(.349,.46,u)),clean,ease(.575,.679,u));
 const hit=ease(.194,.265,u)*(1-ease(.286,.351,u));
 const dip=ease(.458,.503,u)*(1-ease(.537,.591,u));
 const rinse=ease(.677,.724,u)*(1-ease(.757,.809,u));
 const lift=ease(.776,.874,u)*.336;
 const wet=V.world([x,down+(dryY-down)*hit+(low-down)*(dip+rinse)+lift,z],true);
 return {wet,hit,dip,rinse,shade:u<.276?0:u<.521?1:u<.745?2:3}
}
const cropAtFrame=(packet,x,y,z)=>add(packet.p,turn(turnUp([x,y,z],packet.slope),packet.yaw));
function macro(){
 const g=V.slip(V.transfer);
 const f=cropAtFrame(g,0,.34,0);
 const eye=add(f,[.171,.968,.359]);
 return outlook(eye,f,32.742)
}
// Interpolate distance and direction separately: lerping the eye in
// world space spins the camera during the last inch of a close-up.
function focusPull(a,b,t){
 const focus=blend(a.focus,b.focus,t);
 const vector=q=>sub(q.eye,q.focus);
 const span=q=>hypot(...vector(q));
 const dir=q=>vector(q).map(x=>x/span(q));
 const v=blend(dir(a),dir(b),t);
 const d=pow(span(a),1-t)*pow(span(b),t)/hypot(...v);
 return outlook(add(focus,v.map(x=>x*d)),focus,line(a.fov,b.fov,t))
}
function launch(a,u){
 const p=V.slip(V.transfer*ease(.047,1,u)),f=cropAtFrame(p,0,.342,0);
 const eye=add(f,[.531+2.541*sin(u*PI),2.53+.667*sin(PI*u),3.436+.741*cos(u*PI)]);
 const view=mix(a,outlook(eye,f,42.817),ease(.015,.391,u));
 const close=macro(),near=V.slip(V.transfer);
 const cam=outlook(add(sub(close.eye,near.p),p.p),f,close.fov);
 return {p,camera:focusPull(view,cam,ease(.612,1,u))}
}
function colour(a,u){
 const p=V.slip(line(V.transfer,1,ease(0,.19,u))),f=cropAtFrame(p,0,.342,0);
 const block=press(u),q=block.wet;
 const fixed=macro(),near=V.slip(V.transfer);
 const along=outlook(add(sub(fixed.eye,near.p),p.p),f,fixed.fov);
 const pickup=ease(.082,.23,u);
 // Look diagonally between the two stanchions at the upper surface.
 // After printing, follow the bar along the vats, then lift to the line.
 const look=blend(f,q,pickup);
 look[1]=line(look[1],1.09, .497*pickup);
 const eye=add(look,[1.043+.451*sin(PI*u),1.417+1.944*ease(.29,.452,u)-.674*ease(.75,.878,u),3.861-.781*ease(.253,.489,u)]);
 const c=focusPull(along,outlook(eye,look,42.39),ease(.001,.174,u));
 const local=p=>V.local(p,true);
 const start=outlook(local(c.eye),local(c.focus),c.fov);
 return {p,block,camera:focusPull(start,a,ease(.827,1,u))}
}

// The tray is the one that crossed the bridge. The folded sample above
// it remains in the clamps until its final print is hung up to dry.
class Cloth extends Bridge{
 constructor(v,to){
  super(v,to,'a-flower-on-both-banks');
  this.boat=this.model('水渠过来的蜡盘',trayWithStamp());
  this.press=this.node('压花的木架');
  this.sample=[0,1,2,3].map(k=>this.model('印布 '+k,dryCloth(k),this.press));
  this.hanger=this.model('提布夹',hanging(),this.press);
  this.trolley=this.model('染架的小车',carriage());
  this.lines=[];
  for(const d of [-1,1])for(const j of [-1,1])this.lines.push({n:this.model('牵线',silkThread()),x:d*.897,z:j*.477});
  this.rings=[0,1].map(k=>{
   const g=new W.Shape;
   g.patch(54,3,(u,v)=>{
    const a=u*PI*2,r=1.024-.032*v+.012*cos(a*5);
    return [cos(a)*r,.031*sin(PI*v),sin(a)*r,k?0xd8f4ca:0x7bb0bb]
   });
   return this.model('木桶里的水波',g)
  });
  this.drops=[0,1].map(k=>{
   const g=new W.Shape;
   for(let j=0;j<7;j++){
    const a=2*PI*j/7;
    g.ball(.693*cos(a),.073*cos(j*3.658),.438*sin(a),.033,.068+.029*sin(j*3.917),.033,k?0x98ded9:0x537ba7,7,4)
   }
   return this.model('布角的水珠',g)
  })
 }
 locate(block,u){
  const [x,y,z]=block.wet,b=V.poleY;
  this.press.setPosition(...block.wet);
  this.trolley.setPosition(x,b,z);
  for(const {n,x:a,z:c}of this.lines){
   n.setPosition(x+a,y+.123,z+c);
   n.setScale(1,b+.19-y-.123,1)
  }
  for(let k=0;k<this.sample.length;k++)this.sample[k].active=k===block.shade;
  for(let k=0;k<2;k++){
   const entry=k?.708:.49,d=u-entry;
   const b=V.world([V.pressX,V.waterline+.021,V.basins[k]],true);
   const ring=this.rings[k],drop=this.drops[k],t=ease(0,.101,d);
   ring.active=t>0&&t<1;
   ring.setPosition(...b);ring.setScale(1.127*t,1-t*.921,1.127*t);
   const h=ease(.062,.107,d);
   drop.active=h>0&&h<1;
   drop.setPosition(b[0],b[1]+4*h*(1-h)*.693,b[2]+.074);
   drop.setScale(1,.56+.768*h,1)
  }
  this.mark=block.shade;this.pressPoint=this.world(block.wet)
 }
 display(v,q,age=0){
  const {camera,p,block}=q;
  this.boat.setPosition(...p.p);this.boat.setRotationFromEuler(p.slope*deg,p.yaw*deg,0);
  this.tray=this.world(p.p);
  this.locate(block||press(0),age);
  frame(v,camera)
 }
 async depart(v){
  const a=seat(v),s=v.art.summer;s.outbound=true;
  const pose=u=>{
   this.display(v,launch(a,u));
   if(!this.slip&&!this.fast&&u>.227){this.slip=true;window.__windHost?.sceneAccent?.('beegarden',-.162,'syrup')}
  };
  pose(0);
  try{await this.move(v,'on-the-flume',3272,pose)}
  catch(e){s.outbound=false;throw e}
 }
 async arrive(v){
  this.bind(V.bath.map(q=>-q),0);
  const a=seat(v),s=v.art.summer;
  let j=0;
  const pose=u=>{
   this.display(v,colour(a,u),u);
   if(!this.fast&&!v.reduced&&u>=[.274,.499,.718][j]){
    window.__windHost?.sceneAccent?.('dyebrook',[.166,-.19,.14][j],j?'dip':'press');j++
   }
  };
  s.dyeArrival=true;
  try{
   pose(0);
   await this.move(v,'the-white-flower',7962,pose)
  }finally{s.dyeArrival=false}
 }
 note(){return {...super.note(),tray:this.tray,cloth:this.pressPoint,dye:this.mark}}
}
W.followCloth=(v,to)=>new Cloth(v,to);

function parked(o,dyed){
 const {s,part}=o;
 const g=part(dyed?'染花溪 · 留下的花印':'蜂园 · 对岸的白布',false,n=>{
  n.active=dyed?!s.dyeArrival:!s.outbound
 });
 const rest=press(dyed?1:0),p=V.local(rest.wet,dyed);
 mount(g,dryCloth(rest.shade),...p,1);
 mount(g,hanging(),...p,1);
 mount(g,carriage(),p[0],V.poleY,p[2],1);
 for(const d of [-1,1])for(const j of [-1,1]){
  const h=V.poleY+.19-p[1]-.123;
  mount(g,silkThread(),p[0]+d*.897,p[1]+.123,p[2]+j*.477,1,0,h)
 }
 if(dyed)mount(g,trayWithStamp(),...V.local(V.slip(1).p,true),1)
}

W.waxRoute=Object.freeze({pane,edge,entry,tight,release,hillside,mailGlide,launch,colour,macro,press,dryY,dryCloth,parked,trayWithStamp,die,envelope});
})(window.WindSpace);
