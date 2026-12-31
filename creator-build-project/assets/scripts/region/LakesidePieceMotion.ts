import type {NativeFeed} from './NativeFeed';
// Presentation only. All identities, substitutions, clears and drops are supplied by the R5
// presenter. No RNG, controller access, state writes, screen-space art or inferred cascades.
export type LakeTile = {id:number; type:number; special?:string|null};
export type LakeBoard = ReadonlyArray<LakeTile|null>;
const N=49, SIDE=7;
export interface LakeSink {
  piece(slot:number,id:number,type:number,cell:number,x:number,y:number,z:number,scale:number):void;
  off(slot:number):void;
  ring(cell:number,scale:number,energy:number):void;
  spring?(x:number,z:number,flow:number):void;
}
export const sourceCell=(i:number)=>({x:(((i%SIDE)+SIDE)%SIDE-3)*1.1,z:12+(Math.floor(i/SIDE)-3)*1.1});
export function authoredCell(name:string,kind:string):number {
  const m=new RegExp('^'+kind+'_(\\d)_(\\d)$').exec(name);
  return m&&+m[1]<7&&+m[2]<7?(6-Number(m[2]))*7+Number(m[1]):-1;
}
// Water is at y=0. The source GLBs all have real lower geometry below y=.011 and tops above .25.
export const LAKE_PIECE_REST_Y=-.025, LAKE_PIECE_SCALE=1.28;
const REST_Y=LAKE_PIECE_REST_Y, PIECE_SCALE=LAKE_PIECE_SCALE, SECONDS=.18, RING_SECONDS=.49;
function valid(b:LakeBoard):void {
  if(!Array.isArray(b)||b.length!==N)throw Error('lake board must have 49 cells');
  const ids=new Set<number>();for(const t of b)if(t){if(!Number.isSafeInteger(t.id)||ids.has(t.id)||!Number.isInteger(t.type)||t.type<0||t.type>5)throw Error('invalid lake tile identity/type');ids.add(t.id);}
}
type Track={slot:number;id:number;type:number;cell:number;from:number;to:number;mode:'move'|'spawn'|'clear';wait?:number;emerged?:boolean};
type Pulse={age:number;strong:boolean};
const SWAP_SECONDS=.24, GLIDE=.66;
const smooth=(t:number)=>t*t*(3-2*t);
// A descending column is order preserving. A newcomer may surface only after
// every piece crossing its slot is a full row beyond it. Invert the eased glide
// once per spawn, never by testing a sampled position or waiting for a timer.
function surfaceDelay(t:Track,tracks:Track[]){
  let clearance=0;
  for(const m of tracks)if(m.mode==='move'&&m.from%SIDE===t.to%SIDE&&m.from<=t.to&&m.to>t.to){
    clearance=Math.max(clearance,(t.to+SIDE-m.from)/(m.to-m.from));
  }
  return GLIDE*(.5-Math.sin(Math.asin(1-2*Math.min(1,clearance))/3));
}
export class LakesidePieceMotion {
  private slots=new Map<number,number>();
  private duration=SECONDS; private exchange=false; private falling=false;
  get reachedTarget(){return !!this.token&&(!this.tracks.length||this.age>=this.duration);}
  private tracks:Track[]=[]; private target:LakeBoard|null=null; private age=0;
  private pulses=new Map<number,Pulse>(); private token='';private dead=false;
  private splashes=0;
  constructor(private sink:LakeSink,private feed?:NativeFeed){}
  touchCell(i:number){
    if(this.dead||this.token||!Number.isInteger(i)||i<0||i>=49||this.pulses.has(i))return;
    this.pulses.set(i,{age:0,strong:false});this.sink.ring(i,.16,.68);
  }
  get busy(){return !this.dead&&(this.tracks.length>0||this.pulses.size>0);}
  get currentToken(){return this.token;}
  /** Keep the native node of every surviving tile id, including cross-column swaps / full shuffles. */
  sync(b:LakeBoard) {
    if(this.dead)return;valid(b);
    const keep=new Set<number>();for(const t of b)if(t)keep.add(t.id);
    const used=new Set<number>();this.slots.forEach((slot,id)=>{if(keep.has(id))used.add(slot);else{this.slots.delete(id);this.sink.off(slot);}});
    let next=0;b.forEach((t,i)=>{if(!t)return;let slot=this.slots.get(t.id);if(slot===undefined){while(used.has(next))next++;if(next>=N)throw Error('lake piece capacity');slot=next++;this.slots.set(t.id,slot);}
      const p=sourceCell(i);this.sink.piece(slot,t.id,t.type,i,p.x,REST_Y,p.z,PIECE_SCALE);});

  }
  render(snapshot:any) {
    if(this.dead||snapshot?.active?.region!=='lake'||snapshot.provider!=='regional-r05')return;
    if(this.token&&snapshot.state==='run.resolving'&&snapshot.visual?.token===this.token)return;
    // The result covers the board and suspends the water clock. Finishing
    // the last drop releases its token *before* this render. Also retire
    // any remaining receiver rings and mask energy on that path. A hidden
    // or temporarily paused run must keep its clock and identities.
    if(this.token||(this.pulses.size&&snapshot.state==='result.saved'))this.cancel();
    this.sync(snapshot.active.board);
  }
  begin(v:any,b:LakeBoard,eligible=true) {
    if(this.dead||!v||typeof v.token!=='string'||!v.token||v.token===this.token)return;
    if(this.token)this.cancel();this.sync(b);
    const target:LakeBoard=Array.isArray(v.board)?v.board:Array.isArray(v.after)?v.after:b;valid(target);
    this.target=target;this.token=v.token;this.age=0;this.tracks=[];
    this.duration=SECONDS;this.exchange=false;this.falling=false;
    this.splashes=0;
    if(eligible)this.feed?.begin(v,b,target);else this.feed?.reset();
    if(v.kind==='clear'){
      const byIndex=new Map<number,boolean>();
      for(const r of v.wave.removed){if(!b[r.index]||b[r.index]!.id!==r.id)throw Error('lake clear identity mismatch');
        byIndex.set(r.index,false);if(!target.some(t=>t?.id===r.id)){const t=b[r.index]!;
        this.tracks.push({slot:this.slots.get(t.id)!,id:t.id,type:t.type,cell:r.index,from:r.index,to:r.index,mode:'clear'});}}
      for(const e of v.events||[])if(e.kind==='chime-rang'||e.kind==='chime-complete'){if(!Number.isInteger(e.index)||e.index<0||e.index>=N)throw Error('lake receiver index');byIndex.set(e.index,true);}
      byIndex.forEach((strong,cell)=>{this.pulses.set(cell,{age:0,strong});this.sink.ring(cell,.15,strong?1:.7);});
    }else if(v.kind==='action'||v.kind==='drop'||v.kind==='shuffle'){
      const moved=v.kind==='action'?(v.tiles||[]):(v.changes?.moved||[]), spawned=v.changes?.spawned||[];
      // Target owns newly spawned IDs; this synchronous target install and first sample happen
      // in the same presentation callback, before any draw. Survivors retain their own node.
      this.sync(target);
      for(const m of moved.concat(spawned)){const t=target[m.to];if(!t||t.id!==m.id||!Number.isInteger(m.from)||(m.from>=0&&b[m.from]?.id!==m.id))throw Error('lake motion identity mismatch');
        this.tracks.push({slot:this.slots.get(t.id)!,id:t.id,type:t.type,cell:m.to,from:m.from,to:m.to,mode:m.from<0?'spawn':'move'});}
      const [first,second]=this.tracks;
      if(v.kind==='action'&&this.tracks.length===2&&first.from===second.to&&second.from===first.to&&
        Math.abs(first.from%SIDE-first.to%SIDE)+Math.abs(Math.floor(first.from/SIDE)-Math.floor(first.to/SIDE))===1){
        this.exchange=true;this.duration=SWAP_SECONDS;
      }else if(v.kind==='drop'){
        this.falling=true;let rows=0;
        for(const t of this.tracks){
          if(t.mode==='spawn'){
            const b=this.feed?.birth(t.cell,t.id);
            const ripple=b?.078+.029*Math.abs(b.col-3)+.032*b.row:0;
            t.wait=Math.max(surfaceDelay(t,this.tracks),ripple);
          }
          else rows=Math.max(rows,(t.to-t.from)/SIDE);
        }
        this.duration=.22+.04*rows;
      }
    }
    this.sample(0);
  }
  private sample(u:number){
    const h=smooth(u),glide=this.falling?smooth(Math.min(1,u/GLIDE)):h;
    for(const t of this.tracks){const a=sourceCell(t.from),b=sourceCell(t.to);
      const spawn=t.mode==='spawn',clear=t.mode==='clear',wait=t.wait||0;
      const rise=spawn?smooth(Math.max(0,u-wait)/(1-wait)):0;
      let scale=PIECE_SCALE*(clear?1-h:spawn?(.18+.82*rise):1);
      let x=spawn||glide===1?b.x:a.x+(b.x-a.x)*glide;
      let z=spawn||glide===1?b.z:a.z+(b.z-a.z)*glide;
      let y=REST_Y+(spawn?-.34*(1-rise):clear?-.26*h:0);
      const birth=spawn&&this.feed?.birth(t.cell,t.id);
      if(birth&&u<1){
        // The water opens only after the old occupant has passed. Nothing
        // floats through its neighbour, even at the foot of a long cascade.
        const flow=birth.col<3?1:-1,wave=Math.sin(Math.PI*rise);
        z-=.18*(1-rise);
        x+=flow*.071*wave;
        y+=.145*wave+.028*Math.sin(2*Math.PI*rise);
        if(!t.emerged&&u>wait){
          t.emerged=true;
          if(!this.pulses.get(t.cell)?.strong){
            this.pulses.set(t.cell,{age:0,strong:false});
            this.sink.ring(t.cell,.15,.7);
          }
          if(birth.row===0&&this.splashes<2){
            this.splashes++;
            this.sink.spring?.(b.x,b.z-.09,flow);
          }
        }
      }
      if(this.exchange&&u>0&&u<1){
        // Opposite tangents give two curved paths in the water plane. A small
        // crest and a trailing bob give depth even when viewed obliquely.
        // Each rotated, full-size mesh fits a .475 m horizontal radius. On
        // the perimeter bend the outward lane less to stay inside the grid.
        const dx=Math.sign(b.x-a.x),dz=Math.sign(b.z-a.z),side=dz*a.x-dx*(a.z-12);
        const edge=Math.abs(side)>3,arc=Math.sin(Math.PI*h);
        const bend=arc*(edge?(side>0?.235:.408):.375);
        x+=dz*bend;z-=dx*bend;
        y+=(dx+dz>0?.105:.042)*arc;
        scale*=1-(edge?.35:.25)*arc*(2-arc);
      }
      this.sink.piece(t.slot,t.id,t.type,t.cell,x,y,z,scale);
    }
  }
  tick(dt:number){
    if(this.dead||!Number.isFinite(dt)||dt<=0)return;
    const d=Math.min(.05,dt);if(this.tracks.length&&this.age<this.duration){this.age=Math.min(this.duration,this.age+d);this.sample(this.age/this.duration);}
    this.pulses.forEach((p,cell)=>{p.age+=d;const u=p.age/RING_SECONDS;if(u>=1){this.sink.ring(cell,0,0);this.pulses.delete(cell);}else this.sink.ring(cell,.15+(p.strong?1.22:.94)*(1-(1-u)*(1-u)),(p.strong?1:.7)*(1-u)*(1-u));});
  }
  finish(token:string){if(this.dead||!this.token||token!==this.token)return;this.sample(1);this.feed?.reset();this.tracks=[];this.token='';if(this.target)this.sync(this.target);this.target=null;}
  cancel(){if(this.dead)return;this.feed?.reset();this.token='';this.target=null;this.tracks=[];this.pulses.forEach((_,i)=>this.sink.ring(i,0,0));this.pulses.clear();}
  dispose(){if(this.dead)return;this.cancel();this.dead=true;this.slots.clear();}
}

/** 8x8 nearest, unflipped GPU upload. 7x7 live texels are row-major in board space;
 * the empty RGBA border is padding. R = footprint / 1.4, G = decaying amplitude. */
export function writeLakePulse(bytes:Uint8Array,cell:number,scale:number,energy:number){
 const off=4*(Math.floor(cell/7)*8+cell%7),byte=(n:number)=>Math.round(255*Math.max(0,Math.min(1,n)));
 const r=byte(scale/1.4),g=byte(energy);if(bytes[off]===r&&bytes[off+1]===g)return false;
 bytes[off]=r;bytes[off+1]=g;return true;
}
