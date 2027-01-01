/* On deck a seed still belongs to the traveller's bag. At the water
 * stair the camera, ship and seed are transported by one rigid frame.
 * No second seed, crossfade, or reward is created by this crossing. */
(function(W){
'use strict';
const {Bridge,seat,shoot}=W.JourneyBridge;
const {Shape,mix}=W;
const {PI,sin,cos,exp,log,max,min,hypot}=Math,T=PI*2;
const {ease}=W.breakfast,U=W.springRise,H=W.liftBoat,C=W.caisson;
const {turn,shift}=H,stop=C.shot(1),leaf=W.springFlow.leaf;
const sub=(p,q)=>p.map((x,i)=>x-q[i]),scale=(p,s)=>p.map(x=>x*s);
const unit=p=>scale(p,1/max(1e-8,hypot(...p)));
const line=(a,b,t)=>a+(b-a)*t,blend=(p,q,t)=>p.map((x,i)=>line(x,q[i],t));
const dolly=(x,y,t)=>exp(line(log(x),log(y),t));
// The white spokes have a warm underside. Each small vane tapers and
// curls away from the next, so the underside reads in the updraft.
function tuft(){
 const g=new Shape;
 const amber=0xd97721,white=0xfffdf2;
 g.turned(0,0,0,[[0,0,0x744632],[.021,.008,0x733820],[.029,.041,amber],
  [.019,.068,0xffdc7e],[.004,.071,amber],[.0035,.172,0xb66c32]],13);
 for(let i=0;i<18;i++){
  const a=i*T/18,leg=.114+.021*sin(7.741*i);
  const up=.037+.016*cos(i*1.738);
  g.patch(9,4,(u,v)=>{
   const sweep=a+.314*u*u,r=u*leg;
   const w=(v-.5)*(.002+.0213*sin(PI*u)**.543);
   return [r*cos(sweep)-w*sin(sweep),.169+up*u+.021*u*u-.081*w*sin(i+1),r*sin(sweep)+w*cos(sweep),
    mix(0xb96c42,white,ease(.029,.442,u))]
  });
  g.ball(leg*cos(a+.314),.190+up,leg*sin(a+.314),.005,.006,.005,white,7,4)
 }
 g.ball(0,.169,0,.018,.014,.018,0xf69a39,12,6);
 return g
}
const pinch=31.72,close=[.978,1.018,.062],inset=[0,.117,0];
const tip=shift(U.tip,[.034,-.006,.047]);
function dock(t){
 const p=H.pose(stop,0,t).world(tip);
 const aim=shift(p,inset);
 return {p,aim,eye:shift(aim,close)}
}
function leave(a,d,t){
 const p=sub(a.eye,a.focus);
 const radius=dolly(hypot(...p),hypot(...close),ease(.039,.979,t));
 // Stay on the starboard side. The sail and the little deckhouse
 // frame the seed bag without crossing it as the lens comes closer.
 const view=unit(blend(unit(p),unit(close),ease(.014,.891,t)));
 const aim=blend(a.focus,d.aim,ease(.004,.721,t));
 return [shift(aim,scale(view,radius)),aim,line(a.fov,pinch,ease(.059,.868,t))]
}
const hit=.736,tipOver=.821,drop=.908;
const settle=[leaf[0]-.086,leaf[1]+.007,leaf[2]+.096];
const drink=[leaf[0]+.257,W.springRock.bowls[0].y-.243,leaf[2]+.798];
function drifting(t,breeze){
 const d=dock(breeze),p=U.place(d.p);
 const u=ease(.017,hit,t),r=ease(.042,.232,t),v=sin(Math.PI*u);
 const blow=ease(.023,.524,t);
 const k=ease(tipOver,drop,t);
 const q=blend(p,settle,u);
 q[0]+=v*(2.633+1.607*cos(T*(u-.24)));
 q[1]+=v*(2.492+.82*cos(T*(u-.043)))+.818*r*(1-u);
 q[2]+=.586*r*(1-u);
 const pos=blend(q,drink,k);
 pos[1]+=.096*sin(PI*k);
 return {pos,tilt:17.4*sin(T*u*1.213)*v-36.54*k,roll:8.28*sin(3*T*u)*v-16.3*r+39.62*k,
  yaw:388*blow+157*u+36*k,size:1+.433*r-.092*k}
}
function arrive(a,t,breeze){
 const d=drifting(t,breeze);
 const r=ease(.023,.362,t),u=ease(.038,.561,t),z=ease(.796,1,t);
 const start=U.rot(close),move=sin(PI*ease(.062,.666,t));
 const view=unit(blend(unit(start),[-.082-.297*move,.56+.39*move,.89],r));
 const range=dolly(hypot(...close),3.627,r)+.819*move;
 const centre=shift(d.pos,[.116*move,.117-.166*move,.246*move]);
 const aim=blend(centre,a.focus,z);
 const v=sub(a.eye,a.focus),end=unit(blend(view,unit(v),z));
 const eye=shift(aim,scale(end,line(range,hypot(...v),ease(.786,1,t))));
 return [eye,aim,line(line(pinch,43.916,u),a.fov,z)]
}
class SeedFerry extends Bridge{
 constructor(v,to,opening){
  super(v,to,'parachute');
  this.opening=opening;
  this.seed=this.model('载着一粒花种的白伞',tuft());
  this.breeze=0
 }
 note(){
  const {x,y,z}=this.seed.worldPosition;
  const s=this.view?.art?.summer;
  return {...super.note(),goods:'seed',height:this.seed.scale.y,pos:[x,y,z],
   afloat:!!s?.intro,wet:this.drank||false,pond:s?.headSpring?.id}
 }
 async depart(v){
  const a=seat(v),s=v.art.summer;
  const pose=t=>{
   const d=dock(this.breeze=s.windAt);
   this.seed.setPosition(...d.p);
   shoot(v,...leave(a,d,t))
  };
  pose(0);
  await this.move(v,'seed-bag',2537,pose)
 }
 async arrive(v){
  const a=seat(v),s=v.art.summer;
  this.bind(U.origin,U.yaw);
  const wind=s.intro={breeze:this.breeze};
  const start=v.clock;
  let tossed=false,fell=false,seed,order;
  const pose=t=>{
   const b=wind.breeze=this.breeze+v.clock-start;
   const d=drifting(t,b);
   this.seed.setPosition(...this.local(d.pos));
   this.seed.setRotationFromEuler(d.tilt,d.yaw,d.roll);
   this.seed.setScale(d.size,d.size,d.size);
   if(!tossed&&t>=hit){
    tossed=true;this.drank=true;s.intro=null;
    if(!this.fast&&!v.reduced)s.source(W.springRock.bowls[0],settle[0],settle[2],v.clock)
   }
   if(!fell&&t>=.887){
    fell=true;
    if(!this.fast&&!v.reduced){
     const from=[drink[0],W.springRock.bowls[0].y,drink[2]];
     s.headSpring={id:++s.signal,t:v.clock,x:from[0],z:from[2],y:from[1]};
     if(this.opening?.board&&v.pantry){
      // Hand over the *actual* first pawn as the seed passes the waterline.
      // Keep its object in v.tokens right through the playable board sync.
      s.carriedSeed=from;v.entering=true;
      v.sync(this.opening.board.slice(0,7));
      order=W.arrivingOrder(v,this.opening);
      for(const f of v.tokens.values()){
       f.n.active=!!order?.entries.get(f.id)?.spring;
       if(f.n.active)seed=f
      }
      v.entering=false;s.carriedSeed=null
     }
    }
   }
   if(seed){
    order.progress=-1+.782*ease(.887,1,t);
    order.place(seed,0,0,0,1,0)
   }
   shoot(v,...arrive(a,t,b))
  };
  try{
   pose(0);
   await this.move(v,'spring-drift',5830,pose);
   if(seed&&!this.fast&&!v.reduced){v.seedOrder=order;order=null}
  }finally{
   order?.end();s.intro=null;this.opening=null
  }
 }
}
W.parachute=Object.freeze({tuft,dock,leave,drifting,arrive,hit,drop,pinch,settle,drink});
W.followSeed=(v,to,opening)=>new SeedFerry(v,to,opening);
})(window.WindSpace);
