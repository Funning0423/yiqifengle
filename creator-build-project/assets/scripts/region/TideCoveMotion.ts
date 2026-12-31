import type {NativeFeed} from './NativeFeed';
/** Passive renderer: no persistence, PRNG, timers or gameplay entry points. Positional source = tile IDs in the R5 frame, not the provider's terminal board. */
import {tidePoses,shoreSlots} from './TideCoveData';
type Tile={id:number,type:number,special?:string|null};type Board=readonly(Tile|null)[];
export type TideSink={
 seat(slot:number,id:number,t:number,cell:number,p:number[],special:string|null):void;
 off(slot:number):void;
 bed(i:number,t:number):void;wave(i:number,amplitude:number):void;shell(i:number,progress:number,layers:number,done:boolean):void;
};
function checked(b:Board){if(!Array.isArray(b)||b.length!==49)throw Error('tide board length');const ids=new Set();for(const t of b)if(t){
 if(!Number.isSafeInteger(t.id)||ids.has(t.id)||!Number.isInteger(t.type)||t.type<0||t.type>5)throw Error('tide tile');ids.add(t.id);}return b;}
const cl=(x:number)=>Math.min(1,Math.max(0,x));
const smooth=(x:number)=>x*x*(3-2*x);
function pose(from:number[],to:number[],h:number,amp:number,lift:number,shrink:number){const q=from.slice(3,7),r=to.slice(3,7),dot=q.reduce((a,x,i)=>a+x*r[i],0),sign=dot<0?-1:1,theta=Math.acos(cl(Math.abs(dot))),sin=Math.sin(theta);
 const rot=q.map((x,i)=>sin<1e-7?x*(1-h)+sign*r[i]*h:(x*Math.sin((1-h)*theta)+sign*r[i]*Math.sin(h*theta))/sin);
 const n=Math.hypot(...rot),dx=to[0]-from[0],dz=to[2]-from[2],d=Math.hypot(dx,dz),wave=d>0?Math.sin(Math.PI*h)*amp/d:0;
 return [from[0]+h*dx-wave*dz,from[1]+h*(to[1]-from[1])+lift,from[2]+h*dz+wave*dx,...rot.map(x=>x/n),(from[7]+h*(to[7]-from[7]))*shrink];}
export class TideCoveMotion{
 private slots=new Map<number,number>();private epoch='';private heard='';private tracks:Array<{cell:number,from:number,t:Tile,slot:number,mode:string}>=[];private target:Board|null=null;
 private age=0;private time=0;private effects:Array<{i:number,t:number,amp:number}>=[];private phase='ebb';private heights=Array(7).fill(0);private pending=new Set<number>();
 constructor(private sink:TideSink,private seats:number[][][]=tidePoses,private feed?:NativeFeed){}
 get busy(){return !!this.epoch||!!this.effects.length;}
 get token(){return this.epoch;}
 get reachedTarget(){return !!this.epoch&&this.age>=.28;}
 sync(board:Board){checked(board);const ids=new Set(board.map(x=>x?.id));for(const [id,k]of Array.from(this.slots))if(!ids.has(id)){this.slots.delete(id);this.sink.off(k);}
 const taken=new Set(this.slots.values());let next=0;board.forEach((t,cell)=>{if(!t)return;let k=this.slots.get(t.id);if(k===undefined){while(taken.has(next))next++;k=next++;taken.add(k);this.slots.set(t.id,k);}
 this.sink.bed(cell,t.type);this.sink.seat(k,t.id,t.type,cell,this.seats[cell][t.type],t.special||null);});}
 stable(board:Board,receivers:any[],phase='ebb'){if(this.epoch)return;this.sync(board);this.phase=phase;for(const r of receivers||[])this.sink.shell(r.index,r.progress,r.layers,r.done);}
 begin(v:any,board:Board){if(!v?.token||v.token===this.heard||this.epoch)return false;
  checked(board);const target=checked(Array.isArray(v.board)?v.board:Array.isArray(v.after)?v.after:board);
  this.epoch=this.heard=v.token;this.target=target;this.age=0;this.sync(board);
  if(['action','shuffle','drop'].includes(v.kind)){this.sync(target);for(const m of [...(v.kind==='action'?v.tiles||[]:v.changes?.moved||[]),...(v.changes?.spawned||[])]){
   const t=target[m.to];if(!t||t.id!==m.id||!Number.isInteger(m.from)||(m.from>=0&&t.id!==board[m.from]?.id))throw Error('tide motion identity');
   this.tracks.push({cell:m.to,from:m.from,t,slot:this.slots.get(t.id)!,mode:m.from<0?'spawn':v.kind==='action'?'swap':'fall'});}}
  if(v.kind==='clear'){for(const m of v.wave.removed){const t=board[m.index];if(!t||t.id!==m.id)throw Error('tide removed identity');if(!target.some(k=>k?.id===t.id))this.tracks.push({cell:m.index,from:m.index,t,slot:this.slots.get(t.id)!,mode:'clear'});}
   for(const m of v.wave.removed)this.effects.push({i:m.index,t:this.time+.13+.11*Math.hypot(shoreSlots[m.index].shore[0]-shoreSlots[m.index].center[0],shoreSlots[m.index].shore[2]-shoreSlots[m.index].center[2]),amp:this.phase==='flood'?1:.6});
   for(const e of v.events||[])if(e.kind==='pearl-collected')this.effects.push({i:e.index,t:this.time+.40,amp:1.45});
  }
  this.feed?.begin(v,board,target);this.sample(0);return true;}
 private sample(x:number){this.feed?.sample(x);const h=smooth(cl(x));for(const m of this.tracks){const b=this.seats[m.cell][m.t.type],a=m.from>=0?this.seats[m.from][m.t.type]:b;
  const birth=m.mode==='spawn'&&this.feed?.birth(m.cell,m.t.id);
  this.sink.seat(m.slot,m.t.id,m.t.type,m.cell,birth?this.feed!.shore(birth,this.seats,m.t.type,shoreSlots[m.cell].shore):pose(a,b,h,m.mode==='swap'?.019:0,m.mode==='spawn'?.13*(1-h):0,m.mode==='spawn'?.1+.9*h:m.mode==='clear'?1-h:1),m.t.special||null);}}
 private paint(){const v=Array(7).fill(0);this.effects=this.effects.filter(e=>{const u=this.time-e.t;if(u<0)return true;if(u>=1.12)return false;v[e.i%7]=Math.max(v[e.i%7],Math.sin(Math.PI*u/1.12)**2*e.amp);return true;});
  if(this.feed?.active){
   const t=this.feed.progress,crest=.8*smooth(cl(t/.24))*(1-smooth(cl((t-.24)/.76)));
   for(let i=0;i<7;i++)if(this.feed.lane(i))v[i]=Math.max(v[i],crest);
  }
  for(let i=0;i<7;i++)if(this.heights[i]!==v[i]){this.sink.wave(i,v[i]);this.heights[i]=v[i];}}
 tick(dt:number){if(!Number.isFinite(dt)||dt<=0)return;const d=Math.min(.1,dt);this.time+=d;if(this.epoch){this.age+=d;this.sample(this.age/.28);}if(this.effects.length||this.feed?.active)this.paint();}
 finish(t:string){if(t!==this.epoch||!t||!this.target)return false;this.sample(1);if(this.feed?.active){this.feed.reset();this.paint();}this.tracks=[];this.sync(this.target);this.epoch='';this.target=null;return true;}
 cancel(reset=false){this.feed?.reset();if(this.epoch||reset)this.heard='';this.epoch='';this.target=null;this.tracks=[];this.effects=[];this.paint();}
}
