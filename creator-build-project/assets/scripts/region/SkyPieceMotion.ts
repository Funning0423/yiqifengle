import type {NativeFeed} from './NativeFeed';
// Presentation only. All identities, substitutions, clears and drops are supplied by the R5
// presenter. No RNG, controller access, state writes, screen-space art or inferred cascades.
export type SkyTile = {id:number; type:number; special?:string|null};
export type SkyBoard = ReadonlyArray<SkyTile|null>;

export interface SkySink {
  piece(slot:number,id:number,type:number,cell:number,x:number,y:number,z:number,scale:number,special?:string|null):void;
  off(slot:number):void;
  ring(cell:number,scale:number,energy:number):void;
  cloud?(col:number,x:number,y:number,z:number,size:number):void;
  clearClouds?():void;
}
const N=49,REST_Y=0,PIECE_SCALE=1,SECONDS=.28,RING_SECONDS=.52;
function sourceCell(i:number){return {x:-3.2+(i%7-3)*.55,z:29.6+(Math.floor(i/7)-3)*.55};}
function valid(b:SkyBoard):void {
  if(!Array.isArray(b)||b.length!==N)throw Error('sky board must have 49 cells');
  const ids=new Set<number>();for(const t of b)if(t){if(!Number.isSafeInteger(t.id)||ids.has(t.id)||!Number.isInteger(t.type)||t.type<0||t.type>5)throw Error('invalid sky tile identity/type');ids.add(t.id);}
}
type Track={special?:string|null;slot:number;id:number;type:number;cell:number;from:number;to:number;mode:'move'|'spawn'|'clear'|'exchange'};
type Pulse={age:number;strong:boolean};
export class SkyPieceMotion {
  private slots=new Map<number,number>();
  private tracks:Track[]=[]; private target:SkyBoard|null=null; private age=0;
  private pulses=new Map<number,Pulse>(); private token='';private dead=false;
  constructor(private sink:SkySink,private mainline=false,private feed?:NativeFeed){}
  get reachedTarget(){return !!this.token&&(!this.tracks.length||this.age>=SECONDS);}
  get clearedDeck(){return this.mainline&&this.reachedTarget&&this.tracks.length===49&&this.tracks.every(t=>t.mode==='clear')&&this.target?.every(t=>!t);}
  touchCell(i:number){
    if(this.dead||this.token||!Number.isInteger(i)||i<0||i>=49||this.pulses.has(i))return;
    this.pulses.set(i,{age:0,strong:false});this.sink.ring(i,.16,.68);
  }
  get busy(){return !this.dead&&(this.tracks.length>0||this.pulses.size>0);}
  get currentToken(){return this.token;}
  /** Keep the native node of every surviving tile id, including cross-column swaps / full shuffles. */
  sync(b:SkyBoard) {
    if(this.dead)return;valid(b);
    const keep=new Set<number>();for(const t of b)if(t)keep.add(t.id);
    const used=new Set<number>();this.slots.forEach((slot,id)=>{if(keep.has(id))used.add(slot);else{this.slots.delete(id);this.sink.off(slot);}});
    let next=0;b.forEach((t,i)=>{if(!t)return;let slot=this.slots.get(t.id);if(slot===undefined){while(used.has(next))next++;if(next>=N)throw Error('sky piece capacity');slot=next++;this.slots.set(t.id,slot);}
      const p=sourceCell(i);this.sink.piece(slot,t.id,t.type,i,p.x,REST_Y,p.z,PIECE_SCALE,t.special);});

  }
  render(snapshot:any) {
    if(this.dead||snapshot?.active?.region!=='sky'||snapshot.provider!==(this.mainline?'mainline-v33':'regional-r05'))return;
    if(this.token&&snapshot.state==='run.resolving'&&snapshot.visual?.token===this.token)return;
    if(this.token)this.cancel();
    this.sync(snapshot.active.board);
  }
  begin(v:any,b:SkyBoard) {
    if(this.dead||!v||typeof v.token!=='string'||!v.token||v.token===this.token)return;
    if(this.token)this.cancel();this.sync(b);
    const target:SkyBoard=Array.isArray(v.board)?v.board:Array.isArray(v.after)?v.after:b;valid(target);
    this.target=target;this.token=v.token;this.age=0;this.tracks=[];
    if(v.kind==='clear'){
      const byIndex=new Map<number,boolean>();
      for(const r of v.wave.removed){if(!b[r.index]||b[r.index]!.id!==r.id)throw Error('sky clear identity mismatch');
        byIndex.set(r.index,false);if(!target.some(t=>t?.id===r.id)){const t=b[r.index]!;
        this.tracks.push({special:t.special,slot:this.slots.get(t.id)!,id:t.id,type:t.type,cell:r.index,from:r.index,to:r.index,mode:'clear'});}}
      for(const e of v.events||[])if(e.kind==='relay-linked'||e.kind==='relay-charged'){if(!Number.isInteger(e.index)||e.index<0||e.index>=N)throw Error('sky receiver index');byIndex.set(e.index,true);if(e.kind==='relay-linked'&&Number.isInteger(e.partner)&&e.partner>=0&&e.partner<49)byIndex.set(e.partner,true);}
      byIndex.forEach((strong,cell)=>{this.pulses.set(cell,{age:0,strong});this.sink.ring(cell,.15,strong?1:.7);});
    }else if(v.kind==='action'||v.kind==='drop'||v.kind==='shuffle'){
      const moved=v.kind==='action'?(v.tiles||[]):(v.changes?.moved||[]), spawned=v.changes?.spawned||[];
      // Target owns newly spawned IDs; this synchronous target install and first sample happen
      // in the same presentation callback, before any draw. Survivors retain their own node.
      this.sync(target);
      for(const m of moved.concat(spawned)){const t=target[m.to];if(!t||t.id!==m.id||!Number.isInteger(m.from)||(m.from>=0&&b[m.from]?.id!==m.id))throw Error('sky motion identity mismatch');
        this.tracks.push({special:t.special,slot:this.slots.get(t.id)!,id:t.id,type:t.type,cell:m.to,from:m.from,to:m.to,mode:m.from<0?'spawn':this.mainline&&v.kind==='action'?'exchange':'move'});}
    }
    this.feed?.begin(v,b,target);this.sample(0);
  }
  private sample(u:number){
    this.feed?.sample(u);const h=u*u*(3-2*u);
    if(u>=1&&this.feed?.active)this.sink.clearClouds?.();
    for(const t of this.tracks){const a=sourceCell(t.from),b=sourceCell(t.to);
      // The high deck meets the moving cloud banks north of the bridge.
      // The first tile in each real queue rides a tuft of that same cloud.
      const birth=t.mode==='spawn'&&this.feed?.birth(t.cell,t.id);
      if(birth&&u<1){
        const {row,col,depth}=birth,delay=.014*Math.abs(col-3);
        const s=Math.max(0,(u-delay)/(1-delay)),p=s*s*(3-2*s);
        const q=row-depth*(1-p),z=27.95+.55*Math.max(-.485,q);
        const gate=col<3?-4.28:-2.681,turn=Math.sin(Math.PI*p);
        const x=b.x+(gate-b.x)*.39*(1-p)+(col<3?-.078:.078)*turn;
        const enter=Math.max(0,Math.min(1,(q+1)/.86));
        const size=Math.max(row===depth-1?.045:0,(.34+.66*p)*enter*enter*(3-2*enter));
        const lift=.15*(1-p)+.036*turn;
        if(row===depth-1)this.sink.cloud?.(col,x,lift,z,Math.sin(Math.PI*s)**.72);
        this.sink.piece(t.slot,t.id,t.type,t.cell,x,REST_Y+lift,z,size,t.special);
        continue;
      }
      const spawn=t.mode==='spawn',clear=t.mode==='clear',scale=PIECE_SCALE*(clear?1-h:spawn?(.18+.82*h):1);
      // A moving relief clears its partner before crossing. Both stay inside the
      // same .16 m vertical envelope already checked against the live deck lens.
      const exchange=t.mode==='exchange',smooth=(v:number)=>v*v*(3-2*v);
      const p=exchange?smooth(Math.min(1,Math.max(0,(u-.14)/.72))):h;
      const arc=exchange&&t.from<t.to?.16*smooth(Math.min(1,Math.min(u,1-u)/.25)):0;
      const x=spawn?b.x:a.x+(b.x-a.x)*p,z=spawn?b.z:a.z+(b.z-a.z)*p;
      this.sink.piece(t.slot,t.id,t.type,t.cell,x,REST_Y+(spawn?.16*(1-h):arc),z,scale,t.special);
    }
  }
  tick(dt:number){
    if(this.dead||!Number.isFinite(dt)||dt<=0)return;
    const d=Math.min(.05,dt);if(this.tracks.length){this.age+=d;this.sample(Math.min(1,this.age/SECONDS));}
    this.pulses.forEach((p,cell)=>{p.age+=d;const u=p.age/RING_SECONDS;if(u>=1){this.sink.ring(cell,0,0);this.pulses.delete(cell);}else this.sink.ring(cell,.15+(p.strong?1.22:.94)*(1-(1-u)*(1-u)),(p.strong?1:.7)*(1-u)*(1-u));});
  }
  finish(token:string){if(this.dead||!this.token||token!==this.token)return;this.sample(1);this.feed?.reset();this.tracks=[];this.token='';if(this.target)this.sync(this.target);this.target=null;}
  cancel(){if(this.dead)return;this.feed?.reset();this.sink.clearClouds?.();this.token='';this.target=null;this.tracks=[];this.pulses.forEach((_,i)=>this.sink.ring(i,0,0));this.pulses.clear();}
  dispose(){if(this.dead)return;this.cancel();this.dead=true;this.slots.clear();}
}
