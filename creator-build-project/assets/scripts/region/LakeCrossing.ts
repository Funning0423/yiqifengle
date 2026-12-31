import type {Camera} from 'cc';

/** Only an admitted, sequential Next may retain scenery. Neither a new attempt
 * nor the globally shared island renderer acquires the old input/session. */
type Passage={from:string;to:string;previous?:{camera:Camera;swim:()=>number;finish:()=>void}};
let passage:Passage|null=null;
const noop=()=>{};
export function beginLakeCrossing(from:string|undefined,to:string){
  if(!from||passage||!/^r04-lake-0[1-5]$/.test(from)||to!==from.slice(0,-1)+(Number(from.slice(-1))+1))return noop;
  const p:Passage={from,to};passage=p;
  // Idempotent on refusal, rejected pre-load, a cancelled entry or a successful handoff.
  return ()=>{if(passage!==p)return;passage=null;p.previous?.finish();};
}
export function keepInlet(stage:string,camera:Camera,swim:()=>number,release:()=>void){
  const p=passage;
  if(!p||stage!==p.from||p.previous)return false;
  const kept={camera,swim,finish:()=>{if(p.previous===kept){delete p.previous;release();}}};
  p.previous=kept;return true;
}
export function previousInlet(stage:string){
  return passage&&(stage===passage.to||stage==='lakeside-preload')?passage.previous:undefined;
}
export const INLET_BREATH=1.08;
