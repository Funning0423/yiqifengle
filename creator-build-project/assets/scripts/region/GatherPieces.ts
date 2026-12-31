import {Director,director,Node,Vec3,isValid} from 'cc';
import {reducedMotion} from '../ui/UiPrefs';

type Seat={n:Node;size:Vec3;delay:number;slot:number};

/** A saved win has no remaining legal input. Give the place back to the
 * landscape in a wave, after the final fall and before the chest opens.
 * Touch admission, animated swaps, saves and retry never use this view.
 * The original poses belong to the board and are restored before re-use. */
export class GatherPieces {
 private seats:Seat[]=[];
 private amount=new Float32Array(49);
 private time=0;
 private ticket='';
 private listening=false;
 constructor(private pieces:Node[],private notify?:(size:Float32Array|null)=>void,private shadows:Node[]=[] ){}
 private stop(){
  if(this.listening){director.off(Director.EVENT_BEFORE_DRAW,this.tick);this.listening=false;}
 }
 reset(){
  this.stop();
  if(!this.ticket)return;
  for(const a of this.seats)if(isValid(a.n,true))a.n.setScale(a.size);
  this.notify?.(null);
  this.seats.length=0;this.ticket='';this.time=0;
 }
 begin(s:any){
  if(s?.readOnly||s?.state!=='result.saved'||s?.active?.status!=='won'||!s?.result?.completionRecorded||s?.visual){
   this.reset();return;
  }
  const key=s.active.attemptId||s.active.stageId;
  if(this.ticket&&this.ticket!==key)this.reset();
 }
 finish(s:any){
  if(s?.readOnly||s?.state!=='result.saved'||s?.active?.status!=='won'||!s?.result?.completionRecorded||s?.visual)return;
  if(!this.ticket){
   this.ticket=s.active.attemptId||s.active.stageId;
   // Read actual centres. Slots are recycled and their indices no longer
   // describe the wave order after a cascade.
   let lo=Infinity,hi=-Infinity;
   for(const n of this.pieces)if(n?.active){
    const d=n.position.z+.316*n.position.x;lo=Math.min(lo,d);hi=Math.max(hi,d);
   }
   this.pieces.forEach((n,k)=>{
    if(!n?.active)return;
    const delay=.158*(1-(n.position.z+.316*n.position.x-lo)/Math.max(.001,hi-lo));
    this.seats.push({n,size:n.scale.clone(),delay,slot:k});
    const shadow=this.shadows[k];
    if(shadow?.active)this.seats.push({n:shadow,size:shadow.scale.clone(),delay,slot:k});
   });
   this.amount.fill(0);
   this.time=reducedMotion()?.46:0;
   if(this.time===0){director.on(Director.EVENT_BEFORE_DRAW,this.tick);this.listening=true;}
  }
  // Opening the chest can request a second paint of this same result.
  this.paint();
 }
 private tick=()=>{
  this.time+=Math.max(0,Math.min(.062,director.getDeltaTime()));
  this.paint();
  if(this.time>=.46)this.stop();
 };
 private paint(){
  for(const a of this.seats){
   if(!isValid(a.n,true))continue;
   const t=Math.max(0,Math.min(1,(this.time-a.delay)/.282));
   const u=Math.max(.00025,1-t*t*(3-2*t)+.105*Math.sin(t*Math.PI*2)*(1-t));
   a.n.setScale(a.size.x*u,a.size.y*u,a.size.z*u);this.amount[a.slot]=u;
  }
  this.notify?.(this.amount);
 }
}


/** The first gust runs only on a fresh reveal. The board is still awaiting
 * its first certified camera frame. Never restart it on resize or resume. */
export class FirstBreeze {
 private seats:Seat[]=[];
 private clock=0;
 private started=false;
 private amount=new Float32Array(49);
 get active(){return this.seats.length!==0;}
 get progress(){return this.started?this.active?Math.min(1,this.clock/.448):1:0;}
 constructor(private pieces:Node[],private cell:(k:number)=>number,
  private contact:(slots:Float32Array|null)=>void,private high=false){}
 show(s:any){
  if(this.started)return;
  this.started=true;
  if(!s||s.readOnly||s.hidden||s.state!=='run.ready'||s.visual||s.active?.actions?.length||reducedMotion())return;
  for(let k=0;k<this.pieces.length;k++){
   const n=this.pieces[k],i=this.cell(k);
   if(!n?.active||!(i>=0&&i<49))continue;
   const x=i%7,y=Math.floor(i/7);
   // In the pasture the wave travels away from the roadside. On the
   // courtyard it comes towards us from the arch, like an unfurling fan.
   const delay=this.high?.022*y+.012*Math.abs(3-x):.020*x+.008*(6-y);
   this.seats.push({n,size:n.scale.clone(),delay,slot:k});
  }
  if(!this.active)return;
  this.paint();
  director.on(Director.EVENT_BEFORE_DRAW,this.tick);
 }
 stop(){
  if(!this.active)return;
  director.off(Director.EVENT_BEFORE_DRAW,this.tick);
  for(const a of this.seats)if(isValid(a.n,true))a.n.setScale(a.size);
  this.seats.length=0;this.contact(null);
 }
 private tick=()=>{
  const dt=director.getDeltaTime();
  if(Number.isFinite(dt))this.clock+=Math.max(0,Math.min(.056,dt));
  if(this.clock>=.448)this.stop();else this.paint();
 };
 private paint(){
  for(const {n,size,slot,delay} of this.seats){
   if(!isValid(n,true))continue;
   const t=Math.max(0,Math.min(1,(this.clock-delay)/.28));
   const p=Math.min(1,t/.73),crest=Math.sin(Math.PI*t);
   const u=.006+.994*p*p*(3-2*p)+.116*crest*crest*p;
   n.setScale(u*size.x,u*size.y,u*size.z);this.amount[slot]=u;
  }
  this.contact(this.amount);
 }
}

