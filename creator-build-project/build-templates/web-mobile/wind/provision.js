/* A refill is a hand-off to the exact piece issued by gravity. There is
 * never a second token on the stove or another clock for the delivery.
 * Only the immediately preceding clear can pull out a tray. */
(function(W){
'use strict';
const {PI,sin,cos,max,min,abs,floor,hypot}=Math;
const {clip,smooth}=W;
const mix=(a,b,t)=>a+(b-a)*t;
const ramp=(a,b,t)=>smooth((t-a)/(b-a));
// Art sockets are owned by the current scene. A reload, reduced motion,
// background pause or cancelled replay cannot leave a second time source.
W.fitPantry=view=>{
 const make=W.pantrySources?.[view.key];
 if(!make||view.reduced)return;
 // Seven identical bobbins can share one immutable vertex/index buffer.
 // Only transforms and active states belong to an individual column.
 const buffers=new Map();
 const socket=(name,shape,clear=false)=>{
  if(view.mesh&&!buffers.has(shape))buffers.set(shape,view.mesh(shape));
  const n=view.draw('来处 · '+name,buffers.get(shape)??shape,clear?view.glass:view.solid);
  n.active=false;return n
 };
 view.pantry=make(view,socket);
 view.pantry.animate(null)
};
const hot=t=>t===0||t===2||t===5;
function orders(view,frames){
 const steps=new Map();
 let ahead=null;
 const list=[];
 for(const f of frames){
  if(f.kind==='clear')ahead=f;
  if(f.kind!=='drop')continue;
  const births=f.changes?.spawned||[],old=new Set(f.before.filter(Boolean).map(p=>p.id));
  const fresh=births.filter(b=>!old.has(b.id)&&f.after[b.to]?.id===b.id);
  if(!fresh.length){ahead=null;continue}
  const q=new Batch(view,fresh,list.length);
  list.push(q);
  steps.set(f,q);
  if(ahead)steps.set(ahead,q);
  ahead=null
 }
 // In a cascade the baker leaves the peel on the slats. Reaching all
 // the way back into the oven for each individual slice reads as a shake.
 if(view.key==='bakehouse'){
  for(let i=1;i<list.length;i++){
   const p=list[i-1],n=list[i];
   if(p.top&&n.top)p.hold=n.waiting=true
  }
 }
 return steps
}
class Batch{
 constructor(v,items,ix){
  this.view=v;this.key=v.key;this.source=v.pantry;this.index=ix;this.live=!v.reduced;
  this.entries=new Map();this.stops=new Map();
  const lanes=new Map(),counts=[0,0,0,0,0,0,0];
  for(const b of items){
   const c=b.to%7,gate=b.belowPost?b.from:c-7;
   if(!lanes.has(gate))lanes.set(gate,[]);
   lanes.get(gate).push(b);
   counts[c]++
  }
  const full=items.length>=20;
  const hotSet=[],coldSet=[],outside=[];
  for(const [gate,lane] of lanes){
   lane.sort((a,b)=>b.to-a.to);
   const c=lane[0].to%7,top=v.cells[c],step=(v.cells[42+c][2]-top[2])/6;
   for(const [j,b] of lane.entries()){
    const dock=gate>=0,cell=v.cells[b.to],start=dock?v.cells[gate]:top;
    const k={col:c,type:b.type,to:b.to,id:b.id,gate,j,n:lane.length,step,
     x:cell[0],y:cell[1],z:cell[2],depth:start[2],edge:dock?start[2]+.45*step:top[2]-(this.source?.route?.reach??W.paperFeed?.paths[v.key]?.reach??.86)*step,
     under:dock,full};
    this.entries.set(b.id,k);
    if(dock){
     if(!j)this.stops.set(gate,k);
     k.rail=this.stops.get(gate)
    }else{
     (hot(b.type)?hotSet:coldSet).push(k);outside.push(k)
    }
   }
  }
  const sort=(a,b)=>a.j-b.j||a.col-b.col;
  for(const side of [hotSet,coldSet]){
   side.sort(sort);side.forEach((r,i)=>{
    r.slot=side===hotSet&&side.length===2?2*i-1:i%3-(min(3,side.length)-1)*.5;r.layer=floor(i/3)
   })
  }
  outside.sort(sort).forEach((r,i)=>{r.order=i;r.lane=i%3;r.size=outside.length});
  this.cut=new Set(hotSet.map(r=>r.slot));
  this.total=items.length;this.top=outside.length;this.loaves=hotSet.length;
  this.mean=counts.reduce((a,q,c)=>a+q*(c-3),0)/items.length;
  this.full=full;this.progress=-1;this.pull=0;this.puff=0;this.serve=0;
 }
 stage(t){
  if(!this.live)return;
  this.pull=this.waiting?1:ramp(.05,1,t)*.89;this.progress=t-1;
  this.puff=ramp(.14,.94,t)*.83;
  this.view.state.supply=this;
  if(this.top)this.source?.animate(this)
 }
 duration(base){
  if(!this.live||!this.top)return base;
  const ms=this.source?.timing(this.index,this.full)??timing(this.key,this.index,this.full);
  return max(base,ms+min(5,max(0,this.top-3))*10);
 }
 send(t){
  if(!this.live)return;
  this.progress=t;
  if(!this.voiced&&this.index===0&&this.top&&t>=.079&&
    (this.key==='bakehouse'||this.key==='flowercart'||this.key==='boatlift'||this.key==='springsteps'||this.key==='flowerclock'||this.key==='firclock'||this.key==='beegarden'||this.key==='dyebrook'||this.key==='bambooyard'||this.key==='elephantbend')){
   this.voiced=true;
   if(typeof window!=='undefined')window.__windHost?.sceneAccent?.(this.key,this.source?clip(this.mean/5.5,-.443,.443):this.key==='flowercart'?-.137:this.loaves?-.361:.267,
    this.key==='bambooyard'?'slide':this.key==='elephantbend'?'chute':this.key==='dyebrook'?'roll':this.key==='beegarden'?([...this.entries.values()].some(k=>!k.under&&k.type===5)?'syrup':'cap'):'')
  }
  this.pull=(this.waiting?1:.89+.11*ramp(0,.19,t))*(this.hold?1:1-ramp(.43,1,t));
  this.puff=(.83+.17*ramp(0,.17,t))*(1-ramp(.34,.86,t));
  this.serve=sin(PI*ramp(.012,.674,t));
  this.view.state.supply=this;
  if(this.top)this.source?.animate(this)
 }
 end(){
  if(!this.hold&&this.view.state.supply===this){
   this.view.state.supply=null;this.source?.animate(null)
  }
 }
 place(f,t,p,q,base,press){
  const k=this.entries.get(f.id);
  if(!k)return false;
  // A parcel or bin divides the column. Hidden siblings queue *inside*
  // that segment. None may be visible on the other side of the divider.
  if(k.under){
   const lead=k.rail,d=lead.z-k.edge;
   const progress=q<=1?q:1;
   const distance=d*(1-progress),z=k.z-distance,shown=ramp(0,.48,(z-k.edge)/k.step);
   const x=mix(this.view.cells[k.gate][0],k.x,progress);
   const h=mix(this.view.cells[k.gate][1],f.y,progress)+.133*sin(PI*p);
   const scale=max(.001,shown);
   f.n.setPosition(x,h,max(k.edge,z));f.n.setScale(scale*(1+press),scale*(1-press),scale*(1+press));
   f.n.setRotationFromEuler(0,(k.col%2?8:-8)*sin(p*PI),0);
   return true
  }
  if(!this.live||(!this.source&&!timing(this.key,this.index,this.full)))return false;
  deliver(this,k,f,t,p,q,press);
  return true
 }
}
function timing(key,i,full){
 if(key==='bakehouse')return i===0?621:i===1?491:413;
 if(key==='flowercart')return i===0?544:i===1?436:382;
 return 0
}
// A warm peel and a cool egg dish have different origins. A loaf sheds
// slices from its scored shoulder. Jam, fruit and eggs never enter the fire.
function breadFlight(b,k,u,lead){
 const bake=hot(k.type),s=b.view.art.summer;
 const a=bake?s.takeSlice(k.slot,b.pull,b.serve):[.994+.573*k.slot,.159,-7.266+.073*k.slot];
 const toss=sin(u*PI),bend=bake?-.223:.287;
 return [mix(a[0],k.x,u)+toss*bend,mix(a[1],k.y+.081,u)+toss*(bake?.489:.991),
   mix(a[2],k.edge,u)+toss*(bake?-.126:.129),
   bake?(-72*(1-smooth(u))):17*toss,
   (bake?-19:21)*(1-u)+8*toss,((bake?-14:17)+k.slot*9)*toss]
}
// Each of the three bluebells is suspended on its real stem. The wind
// sets them ringing left to right. A new piece rides a short petal arc.
function flowerFlight(b,k,u,lead){
 const j=k.lane,L=b.view.art.summer.blossoms?.[j]||[-1.025+.85*j,1.21,-5.432+.17*cos(j*PI)];
 const r=sin(PI*u),d=k.col>=3?1:-1;
 return [mix(L[0],k.x,u)+d*r*(.313+.107*cos(u*PI+j)),
  mix(L[1],k.y+.087,u)+r*.58,mix(L[2],k.edge,u)-.246*r,
  (1-u)*28,34*d*(1-smooth(u)),d*17*r]
}
function deliver(b,k,f,t,p,q,press){
 const move=b.source?.flight??(b.key==='bakehouse'?breadFlight:flowerFlight);
 // One arc becomes the continuation of a column. All tokens in a lane
 // share one distance clock, including the stack from -1, -8, -15 ...
 const route=b.source?.route??W.paperFeed?.paths[b.key],lip=route?.reach??.86;
 const span=route?.span??2.66+.04*abs(k.col-3),run=span+(k.n-1)+lip;
 const delay=k.spring?0:.011*Math.min(3,route?k.col:k.order)+.015*abs(k.col-3);
 const u=clip((t-delay)/(.834-delay));
 const progress=smooth(u);
 const d=run*progress-k.j;
 // Non-planar planks and curved pools need the actual cell distance.
 const reach=lip+(k.n-1-k.j),tailProgress=clip((d-span)/reach);
 const hand=clip(d/span);
 const show=ramp(0,.49,d+.04*(k.j===0));
 const arc=d<span;
 const tail=clip((t-.834)/.166);
 const spring=sin(tail*PI),squash=.081*sin(2*tail*PI)*(1-tail);
 const sprout=k.spring?.588*ramp(-.994,-.402,b.progress):0;
 const scale=max(.001,sprout+show*(.588+.412*ramp(.032,1,hand)-sprout));
 const pose=arc?move(b,k,hand,d):[k.x,k.y+(1-tailProgress)*(route?.release??.082)+.032*spring,mix(k.edge,k.z,tailProgress),0,0,0];
 const [x,h,z,rx,ry,rz]=pose;
 f.n.setPosition(x,h,z);
 f.n.setScale(scale*(1+squash),scale*(1-squash),scale*(1+squash));
 f.n.setRotationFromEuler(rx,ry,rz);
 if(arc)b.source?.grip?.(k,d,pose,scale);
 if(!arc&&!k.touched&&b.source?.join){
  k.touched=true;b.source.join(k)
 }
}
// Only the first one to three real pieces on the unobstructed lip
// introduce a new order. All the other tokens keep the game's quick
// entrance. On a resumed game no delivery, reward or new id is issued.
W.arrivingOrder=(view,s)=>{
 if(!view.entering||view.reduced||s.turn||s.status!=='playing'||!view.pantry&&!['bakehouse','flowercart'].includes(view.key))return;
 const row=[];
 for(let i=0;i<7;i++){
  const v=s.board[i];
  if(v&&!v.post&&!v.special)row.push({id:v.id,to:i,type:v.type})
 }
 if(!row.length)return;
 let choice;
 if(view.key==='bakehouse'){
  const hotSide=row.filter(x=>hot(x.type));
  const coldSide=row.filter(x=>!hot(x.type)).reverse();
  choice=[...hotSide.slice(0,coldSide.length?2:3),...coldSide.slice(0,hotSide.length>=2?1:hotSide.length?2:3)]
 }else{
  choice=[];
  for(let i=0;i<3;i++){
   const col=[1,3,5][i];
   const pick=row.find(x=>x.to===col)??row.find(x=>x.to===col-1)??(i===2?row.find(x=>x.to===6):null);
   if(pick)choice.push(pick)
  }
 }
 if(!choice.length)return;
 const order=new Batch(view,choice,0);
 if(view.key==='flowerclock'&&view.art.summer.caught){
  const {slot,pos}=view.art.summer.caught;
  const first=choice.find(x=>x.to===slot);
  if(first)order.entries.get(first.id).spring=pos;
 }
 if(view.key==='springsteps'&&view.art.summer.carriedSeed){
  const water=view.art.summer,drop=water.carriedSeed;
  water.carriedSeed=null;
  const first=choice.reduce((a,b)=>abs(a.to-1)<=abs(b.to-1)?a:b);
  const k=order.entries.get(first.id);
  k.spring=drop;
  // Its ripple was started by the impact, on the crossing clock.
 }
 return order
};
W.orderBatches=orders;
})(window.WindSpace);
