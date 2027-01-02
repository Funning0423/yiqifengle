/* The last indigo petal opens onto the bamboo frame. The drop
 * subsequently crosses a single valley. All distances in metres. */
(function(W){
'use strict';
const {sqrt,hypot,atan2,abs,PI,cos,sin,min,max,floor}=Math,D=180/PI;
const {clip,Shape}=W,{Bridge,seat,shoot}=W.JourneyBridge,{ease,mount}=W.breakfast;
const R=W.rainCraft,B=W.shelter,S=W.streamside,P=W.parasol;
const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]);
const lerp=(a,b,u)=>a+(b-a)*u,blend=(a,b,t)=>a.map((x,i)=>lerp(x,b[i],t));
const mul=(a,s)=>a.map(x=>x*s);
const shot=(eye,focus,fov)=>({eye,focus,fov});
const place=(v,p)=>shoot(v,p.eye,p.focus,p.fov);
function pull(a,b,t){
 const focus=blend(a.focus,b.focus,t);
 const h=sub(a.eye,a.focus),k=sub(b.eye,b.focus),A=hypot(...h),C=hypot(...k);
 const aim=blend(mul(h,1/A),mul(k,1/C),t);
 const r=A*((C/A)**t);
 return shot(add(focus,mul(aim,r/hypot(...aim))),focus,lerp(a.fov,b.fov,t))
}
const local=p=>S.local(p,true);
const inCove=q=>shot(local(q.eye),local(q.focus),q.fov);
// At the match point the amber centre fills both lenses. The two
// centres have different physical sizes. Each camera uses its own
// measured radius, rather than resizing the rendered image.
const fallback=W.weftPath.place(W.weftPath.racks[0],0,-W.weftPath.racks[0][4]*.5,.042);
const clothLens=(open,p,u)=>{
 const near=shot(add(p,[.214,.109,3.707]),p,41.46);
 const seed=shot(add(p,[.016,.031,.457]),p,38.57);
 return pull(pull(open,near,ease(0,.517,u)),seed,ease(.229,1,u))
};
function petalLens(park,u){
 const a=R.phases[0],f=lerp(.872,a,ease(.533,.984,u)),q=P.open(f);
 const pin=add(R.top,P.label(q));
 const seed=shot(add(pin,[.059,.54,.242]),pin,38.57);
 const cut=shot(add(pin,[.682,3.467,2.492]),pin,44.281);
 const sail=shot([1.216,7.248,-2.116],[.475,3.737,-8.649],46.342);
 let view=pull(seed,cut,ease(0,.553,u));
 view=pull(view,sail,ease(.316,.693,u));
 view=pull(view,park,ease(.513,1,u));
 return {f,camera:view,pin}
}
class Selvedge extends Bridge{
 constructor(v,to){super(v,to,'a-flower-in-the-fold')}
 async depart(v){
  const start=seat(v),s=v.art.summer;
  const pose=u=>{
   const p=s.resistAt??fallback;
   this.dye=p.slice();place(v,clothLens(start,p,u))
  };
  pose(0);await this.move(v,'keep-the-ochre-centre',3031,pose)
 }
 async arrive(v){
  const s=v.art.summer,end=seat(v);
  const pose=u=>{
   const {camera,pin,f}=petalLens(end,u);
   s.arrivalOpen=f;s.silk.pin(f,0);this.pin=pin;
   place(v,camera);
   if(!this.fast&&!v.reduced&&!this.began&&u>.522){
    this.began=true;window.__windHost?.sceneAccent?.('bambooyard',.179,'slide')
   }
  };
  s.intro=true;
  try{
   pose(0);W.rainMotion.present(v,s.silk);
   await this.move(v,'the-fan-of-bamboo',4237,pose)
  }finally{
   s.intro=false;delete s.arrivalOpen;s.silk.pin(R.phases[s.k],0);s.aperture?.();
   if(!v.disposed)W.rainMotion.present(v,s.silk)
  }
 }
 note(){return {...super.note(),centre:this.dye,petal:this.pin}}
}
const change=.416,duration=10567,drip=.181,land=.231,end=.623,hit=.694;
const ledge=add(B.needle,[0,-.079,0]),trickle=u=>add(B.gutter(u),[0,.141,0]);
const inlet=trickle(0),lip=trickle(1),foot=S.world(add(S.foot,[0,.035,0]),true);
function slide(u){
 const x=clip((u-land)/(end-land));
 return x*x*(2-x)
}
function dot(u){
 const stretch=ease(.124,drip,u);
 if(u<drip)return [ledge[0],ledge[1]+(1-stretch)*.087,ledge[2]];
 if(u<land){
  const t=(u-drip)/(land-drip);
  return blend(ledge,inlet,t*t)
 }
 if(u<end)return trickle(slide(u));
 const t=clip((u-end)/(hit-end)),p=blend(lip,foot,t);
 // The last open joint turns down to a leaf. The stream leaves on
 // the tangent of the tube and comes down in the waiting footprint.
 p[1]+=2.064*t*(1-t);p[2]+=.61*t*(1-t);
 return p
}
function ridgeCamera(u){
 const p=dot(u),q=slide(u);
 const a=ease(.211,.356,u),b=ease(.513,.665,u);
 // Stay on the front side of the bamboo and just above the trough.
 // Ease away from the droplet itself during the free fall.
 const x=.915-1.256*a-.819*b;
 const h=lerp(.265,1.287,ease(.133,.26,u))-.386*a+.685*b;
 const z=1.894-.639*a+.734*b;
 const eye=add(p,[x,h,z]),focus=add(p,[.061*a*(1-b),-.086*ease(.142,.443,u),-.147*b]);
 return shot(eye,focus,39.664+.839*sin(PI*q))
}
function outOfShade(start,u){
 const heading=shot(add(ledge,[.471,1.636,4.536]),add(ledge,[.042,.167,0]),41.33);
 const v=pull(start,heading,ease(.003,.117,u));
 return pull(v,ridgeCamera(u),ease(.069,.177,u))
}
function meet(park,u){
 const front=inCove(ridgeCamera(u));
 const h=shot(add(S.foot,[-1.156,1.097,1.936]),add(S.foot,[0,.136,-.091]),44.286);
 const calf=shot(add(S.cub,[.239,3.621,3.153]),add(S.cub,[.587,1.236,1.12]),44.73);
 const herd=shot([-2.319,4.25,.122],[-2.646,.387,-8.64],46.68);
 const wait=pull(front,h,ease(.628,.733,u));
 const lift=pull(wait,calf,ease(.725,.842,u));
 return pull(pull(lift,herd,ease(.813,.947,u)),park,ease(.869,1,u))
}
function bead(){
 const g=new Shape,water=W.glaze(0x4ca4b6,0xa7ece2,0x17537c,.491);
 g.patch(28,19,(u,v)=>{
  const a=PI*2*u,b=(v-.5)*PI,k=.103*cos(b)*(.916-.312*sin(b)),h=.141*sin(b);
  return [k*cos(a),h,k*sin(a),water(cos(b)*cos(a),sin(b),cos(b)*sin(a))]
 });
 g.ball(-.042,.052,.062,.024,.03,.019,0xfffdeb,10,6);
 g.ball(-.012,.064,.068,.009,.009,.008,0xe2fbff,8,4);
 return g
}
function corona(){
 const g=new Shape;
 for(let i=0;i<13;i++){
  const a=i*PI*2/13,r=.117+.031*cos(a*3.047);
  g.ball(r*cos(a),.084+.12*sin(i*2.363),r*sin(a),.017,.031,.017,i%2?0x8bdcd3:0xe2fbec,8,5)
 }
 return g
}
class Drop extends Bridge{
 constructor(v,to){
  super(v,to,'one-drop-from-the-eaves');
  this.bead=this.model('伞尖的水珠',bead());this.bead.active=false;
  this.spray=this.model('叶尖的水花',corona());this.spray.active=false;
  this.touch=false
 }
 show(u){
  const p=dot(u),d=clip((u-land)/.035);
  this.point=p;this.bead.setPosition(...p);
  const scale=ease(.078,.174,u)*(1-ease(hit-.007,hit+.011,u));
  this.bead.active=scale>.008;
  const roll=ease(land,land+.006,u)*(1-ease(end,end+.018,u));
  const w=scale*(1+.238*roll+.764*sin(d*PI));
  this.bead.setScale(w,scale*(1-.318*roll-.344*sin(d*PI)),w*(1-.169*roll));
  const splash=u>hit-.012,age=(u-(splash?hit:land))/.047;
  this.spray.active=age>0&&age<1;
  if(this.spray.active){
   const base=splash?foot:inlet;
   this.spray.setPosition(...add(base,[0,.251*sin(PI*age),0]));
   this.spray.setScale(1+age*2.172,sin(PI*age),1+age*2.172)
  }
 }
 async depart(v){
  const s=v.art.summer,bench=seat(v);
  const pose=t=>{
   const u=change*t;this.show(u);
   place(v,outOfShade(bench,u));
   if(!this.fast&&!v.reduced&&!this.clink&&u>=land){
    this.clink=true;window.__windHost?.sceneAccent?.('bambooyard',.19,'slide')
   }
  };
  s.outbound=true;
  try{
   pose(0);await this.move(v,'a-drop-on-the-bamboo',change*duration,pose);
   this.riverTime=v.clock+s.disturbance.phase
  }
  catch(e){s.outbound=false;throw e}
 }
 async arrive(v){
  this.bind(S.delta.map(x=>-x),0);
  const s=v.art.summer,park=seat(v);
  // Leave the director clock alone. Match only the phase of the river.
  if(Number.isFinite(this.riverTime)&&!this.fast&&!v.reduced)s.disturbance.phase=this.riverTime-v.clock;
  const pose=t=>{
   const u=lerp(change,1,t);
   if(!v.reduced&&!this.fast)s.calfLag=4.445+(u-hit)*duration*.001-v.clock;
   this.show(u);place(v,meet(park,u));
   if(u>=hit&&!this.touch&&!v.reduced&&!this.fast){
    this.touch=true;s.markTime=v.clock;
    window.__windHost?.sceneAccent?.('elephantbend',-.247,'chute')
   }
  };
  s.intro=true;
  try{pose(0);await this.move(v,'a-pool-in-one-footprint',(1-change)*duration,pose)}
  finally{s.intro=false}
 }
 note(){return {...super.note(),water:this.point,connected:this.clink||false,landed:this.touch}}
}
W.followSelvedge=(v,to)=>new Selvedge(v,to);
W.followDrop=(v,to)=>new Drop(v,to);
W.shelterRoad=Object.freeze({clothLens,petalLens,hit,land,drip,end,dot,change,foot,duration,ridgeCamera,outOfShade,meet,inCove});
})(window.WindSpace);
