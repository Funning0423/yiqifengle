import type {NativeFeed} from './NativeFeed';
/** Passive renderer: no persistence, PRNG, timers or gameplay entry points. Positional source = tile IDs in the R5 frame, not the provider's terminal board. */
import {cropPoses} from './MeadowFieldData';
type Tile={id:number,type:number,special?:string|null};type Board=readonly(Tile|null)[];
export type FieldSink={
 seat(slot:number,id:number,t:number,cell:number,p:number[],special:string|null):void;
 off(slot:number):void;
 morph(i:number,bloom:number,h:number,v:number):void;
};
function checked(b:Board){if(!Array.isArray(b)||b.length!==49)throw Error('meadow board length');const ids=new Set();for(const t of b)if(t){
 if(!Number.isSafeInteger(t.id)||ids.has(t.id)||!Number.isInteger(t.type)||t.type<0||t.type>5)throw Error('meadow tile');ids.add(t.id);}return b;}
const cl=(x:number)=>Math.min(1,Math.max(0,x));
const smooth=(x:number)=>x*x*(3-2*x);
function pose(from:number[],to:number[],h:number,amp:number,lift:number,shrink:number){const q=from.slice(3,7),r=to.slice(3,7),dot=q.reduce((a,x,i)=>a+x*r[i],0),sign=dot<0?-1:1,theta=Math.acos(cl(Math.abs(dot))),sin=Math.sin(theta);
 const rot=q.map((x,i)=>sin<1e-7?x*(1-h)+sign*r[i]*h:(x*Math.sin((1-h)*theta)+sign*r[i]*Math.sin(h*theta))/sin);
 const n=Math.hypot(...rot),dx=to[0]-from[0],dz=to[2]-from[2],d=Math.hypot(dx,dz),wave=d>0?Math.sin(Math.PI*h)*amp/d:0;
 return [from[0]+h*dx-wave*dz,from[1]+h*(to[1]-from[1])+lift,from[2]+h*dz+wave*dx,...rot.map(x=>x/n),(from[7]+h*(to[7]-from[7]))*shrink];}
export type FieldGesture = Readonly<{
 index:number; target:number; dx:number; dy:number; pointer:number; attempt:string;
}>;

// Integrate only the disturbed cells. Tile transforms, receiver ownership, world
// collision, gameplay clocks and the visual token never depend on this solver.
type Bend = {h:number; v:number; hv:number; vv:number; x:number; y:number};
class TouchBends {
 private pointer:number|null=null;
 private origin=-1;
 private pending=false;
 private readonly active=new Map<number,Bend>();
 get moving(){return this.pending;}
 get held(){return this.pointer!==null;}
 clear(){this.active.clear();this.pointer=null;this.origin=-1;this.pending=false;}
 input(g:FieldGesture|null){
  if(g){
   if(!Number.isSafeInteger(g.pointer)||!Number.isInteger(g.index)||g.index<0||g.index>=49||
      !Number.isFinite(g.dx)||!Number.isFinite(g.dy)||!Number.isInteger(g.target))return;
   if(this.held&&(g.pointer!==this.pointer||g.index!==this.origin))return;
   if(g.target!==-1&&(g.target<0||g.target>=49||
     Math.abs(g.index%7-g.target%7)+Math.abs(Math.floor(g.index/7)-Math.floor(g.target/7))!==1))return;
  }
  this.pending=!!g||this.active.size>0;
  for(const b of this.active.values()){b.x=0;b.y=0;}
  if(!g){this.pointer=null;this.origin=-1;return;}
  const down=!this.held;
  this.pointer=g.pointer;this.origin=g.index;
  const col=g.index%7,row=Math.floor(g.index/7);
  const dx=Math.max(-1,Math.min(1,g.dx)),dy=Math.max(-1,Math.min(1,g.dy));
  // Only a physical hit can bring the high-pressure lobe all the way to
  // another root. A diagonal or miss merely tugs the original patch.
  const hit=g.target>=0, d=cl(Math.hypot(dx,dy));
  const x=hit?(g.target%7-col)*d:dx*.38;
  const y=hit?(Math.floor(g.target/7)-row)*d:dy*.38;
  const share=(Math.abs(x)+.045)/(Math.abs(x)+Math.abs(y)+.09);
  const strength=.19+.53*smooth(cl(d*1.25));
  for(let r=Math.max(0,row-2);r<=Math.min(6,row+2);r++){
   for(let c=Math.max(0,col-2);c<=Math.min(6,col+2);c++){
    const i=r*7+c;
    // A small residual under the finger's starting tuft and a stronger tip.
    const q=cl(1-((c-col-x)**2+(r-row-y)**2)/1.74);
    const power=strength*((i===g.index ? .31 : 0)+.69*smooth(q));
    if(power<.001)continue;
    let b=this.active.get(i);
    if(!b){b={h:0,v:0,hv:0,vv:0,x:0,y:0};this.active.set(i,b);}
    b.x=power*share;b.y=power*(1-share);
    // Even down+up in one frame leaves a brief, bounded impulse.
    if(down){b.hv=Math.max(b.hv,10*b.x);b.vv=Math.max(b.vv,10*b.y);}
   }
  }
 }
 step(dt:number){
  // Exact damped oscillator. No Euler instability on a dropped frame.
  // The first rebound follows pressure release at about 130 ms.
  const decay=17,omega=24,e=Math.exp(-decay*dt);
  const c=e*Math.cos(omega*dt),s=e*Math.sin(omega*dt)/omega;
  const A=c+decay*s,B=(omega*omega+decay*decay)*s,D=c-decay*s;
  this.pending=false;
  for(const [i,b] of this.active){
   const x=b.h-b.x,y=b.v-b.y;
   b.h=b.x+A*x+s*b.hv;b.v=b.y+A*y+s*b.vv;
   b.hv=D*b.hv-B*x;b.vv=D*b.vv-B*y;
   if(Math.max(Math.abs(x),Math.abs(y),Math.abs(b.hv)/30,Math.abs(b.vv)/30)<.00055){
    b.h=b.x;b.v=b.y;b.hv=b.vv=0;
    if(!b.x&&!b.y)this.active.delete(i);
   }else this.pending=true;
  }
 }
 mix(weights:number[][]){
  for(const [i,b] of this.active){
   // Both authored soil axes are depressions. A rebound bends the tuft
   // back briefly without inverting the terrain or overdriving gusts.
   const w=weights[i];
   w[1]=Math.max(w[1],cl(Math.abs(b.h)));
   w[2]=Math.max(w[2],cl(Math.abs(b.v)));
  }
 }
}

export class MeadowFieldMotion{
 private readonly bends=new TouchBends();
 get touching(){return this.bends.held;}
 gesture(g:FieldGesture|null){if(!g||!this.epoch)this.bends.input(g);}
 private slots=new Map<number,number>();private epoch='';private heard='';private tracks:Array<{cell:number,from:number,t:Tile,slot:number,mode:string}>=[];private target:Board|null=null;
 private cancellableBlooms:number[]=[];
 private age=0;private time=0;private latched=new Set<number>();private gusts:Array<{i:number,b:boolean,h:boolean,start:number}>=[];
 private weights=Array.from({length:49},()=>[0,0,0]);private upcoming=new Set<number>();
 constructor(private sink:FieldSink,private mainline=false,private poses=cropPoses,private feed?:NativeFeed){}
 get busy(){return !!this.epoch||!!this.gusts.length;}
 get token(){return this.epoch;}
 get reachedTarget(){return !!this.epoch&&this.age>=.28;}
 sync(board:Board){checked(board);const ids=new Set(board.map(x=>x?.id));for(const [id,k]of Array.from(this.slots))if(!ids.has(id)){this.slots.delete(id);this.sink.off(k);}
 const taken=new Set(this.slots.values());let next=0;board.forEach((t,cell)=>{if(!t)return;let k=this.slots.get(t.id);if(k===undefined){while(taken.has(next))next++;k=next++;taken.add(k);this.slots.set(t.id,k);}
 this.sink.seat(k,t.id,t.type,cell,this.poses[cell][t.type],t.special||null);});}
 stable(board:Board,receivers:any[]){if(this.epoch)return;this.sync(board);
  for(const p of receivers||[])if(p.done&&!this.upcoming.has(p.index))this.latched.add(p.index);this.paint();}
 begin(v:any,board:Board){if(!v?.token||v.token===this.heard||this.epoch)return false;
  checked(board);const target=checked(Array.isArray(v.board)?v.board:Array.isArray(v.after)?v.after:board);
  this.gesture(null);this.cancellableBlooms=[];this.epoch=this.heard=v.token;this.target=target;this.age=0;this.sync(board);
  if(['action','shuffle','drop'].includes(v.kind)){this.sync(target);for(const m of [...(v.kind==='action'?v.tiles||[]:v.changes?.moved||[]),...(v.changes?.spawned||[])]){
   const t=target[m.to];if(!t||t.id!==m.id||!Number.isInteger(m.from)||(m.from>=0&&t.id!==board[m.from]?.id))throw Error('meadow motion identity');
   this.tracks.push({cell:m.to,from:m.from,t,slot:this.slots.get(t.id)!,mode:m.from<0?'spawn':v.kind==='action'?'swap':'fall'});}}
  if(v.kind==='clear'){for(const m of v.wave.removed){const t=board[m.index];if(!t||t.id!==m.id)throw Error('meadow removed identity');if(!target.some(k=>k?.id===t.id))this.tracks.push({cell:m.index,from:m.index,t,slot:this.slots.get(t.id)!,mode:'clear'});}
   for(const e of v.events||[])if(e.kind==='bloom-opened'){if(!this.latched.has(e.index))this.cancellableBlooms.push(e.index);this.upcoming.add(e.index);this.gusts.push({i:e.index,b:true,h:false,start:this.time});}
   for(const e of v.wave.effects||[])if(e.kind==='wind-burst'&&(e.axis==='horizontal'||e.axis==='vertical'))for(const i of e.cells){
    this.gusts.push({i,b:false,h:e.axis==='horizontal',start:this.time+.035*Math.hypot(i%7-e.index%7,Math.floor(i/7)-Math.floor(e.index/7))});}}
  this.feed?.begin(v,board,target);this.sample(0);return true;}
 private sample(x:number){this.feed?.sample(x);const h=smooth(cl(x));for(const m of this.tracks){const b=this.poses[m.cell][m.t.type],a=m.from>=0?this.poses[m.from][m.t.type]:b;
  // Use the local crop scale on the foreshortened ridge. The two swap partners
  // follow opposite lateral arcs and only the first rises over the crossing.
  const exchange=this.mainline&&m.mode==='swap',size=Math.max(a[7],b[7]);
  const side=exchange?.28*size:m.mode==='swap'?.17:0;
  const lift=m.mode==='spawn'?(this.mainline?.5*size:.13)*(1-h):exchange&&m.from<m.cell?.84*size*Math.sin(h*Math.PI):0;
  const birth=m.mode==='spawn'&&this.feed?.birth(m.cell,m.t.id);
  this.sink.seat(m.slot,m.t.id,m.t.type,m.cell,birth?this.feed!.meadow(birth,this.poses,m.t.type):pose(a,b,h,side,lift,m.mode==='spawn'?.1+.9*h:m.mode==='clear'?1-h:1),m.t.special||null);}}
 private paint(){const weights=Array.from({length:49},(_,i)=>[this.latched.has(i)?1:0,0,0]);this.gusts=this.gusts.filter(g=>{const u=this.time-g.start;if(u<0)return true;
  const k=g.b?0:g.h?1:2;if(g.b&&u>=.68){this.latched.add(g.i);this.upcoming.delete(g.i);weights[g.i][0]=1;return false;}if(!g.b&&u>=1.2)return false;
  weights[g.i][k]=Math.max(weights[g.i][k],g.b?smooth(cl(u/.68)):Math.sin(Math.PI*u/1.2)**2);return true;});
  // The pressure reaches each seed drill one beat ahead of its crop.
  if(this.feed?.active){
   const t=this.feed.progress;
   for(let col=0;col<7;col++){
    const n=this.feed.lane(col);
    for(let r=0;r<n;r++){
     const w=weights[7*r+col],k=.014*Math.abs(col-2)+.49*r/n;
     const pressure=Math.sin(Math.PI*cl((t-k)/.46))**2;
     w[1]=Math.max(w[1],.51*pressure);
     w[2]=Math.max(w[2],.86*pressure);
    }
   }
  }
  this.bends.mix(weights);
  weights.forEach((v,i)=>{if(v.some((x,k)=>x!==this.weights[i][k]))this.sink.morph(i,v[0],v[1],v[2]);});this.weights=weights;}
 tick(dt:number){if(!Number.isFinite(dt)||dt<=0)return;const d=Math.min(.1,dt);this.time+=d;if(this.epoch){this.age+=d;this.sample(this.age/.28);}const bending=this.bends.moving;
  if(bending)this.bends.step(d);
  if(this.gusts.length||bending||this.feed?.active)this.paint();}
 finish(t:string){if(t!==this.epoch||!t||!this.target)return false;this.sample(1);if(this.feed?.active){this.feed.reset();this.paint();}this.cancellableBlooms=[];this.tracks=[];this.sync(this.target);this.epoch='';this.target=null;return true;}
 cancel(reset=false){
  this.feed?.reset();
  this.bends.clear();
  // Only an unfinished token can restart. A completed token stays suppressed.
  if(this.epoch){this.heard='';for(const i of this.cancellableBlooms)this.latched.delete(i);}this.cancellableBlooms=[];this.epoch='';this.target=null;this.tracks=[];this.gusts=[];this.upcoming.clear();if(reset){this.heard='';this.latched.clear();}this.paint();}
}
