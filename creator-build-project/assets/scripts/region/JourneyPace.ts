import type {Snapshot} from '../world-r1/WorldFlowCore';

// One foreground crossing, owned by the native walk/ride. Nothing here
// selects a level, completes an action or writes a save. No engine-wide
// time scale: the character, camera and vehicle read the same bounded dt.
type Destination='meadow'|'skycity'|'lakeside';
type Walk={owner:object;next:Destination|null};
let walk:Walk|null=null,flow:object|null=null;
let handoff:Destination|null=null,until=0;
let landing:object|null=null;
// Keep the camera on the same local clock until the board has taken over.
// Invalidate the ride control on the change of owner, preserving its speed.
export function paceSkyLanding(){
 const token=landing={};
 change('arrival:skycity',active==='ride:skycity'||active==='arrival:skycity');
 return ()=>{
  if(landing!==token)return;
  landing=null;
  if(active==='arrival:skycity')change('');
 };
}
let active='',revision=0,fast=false,blockedByLake=false;
let listener:(()=>void)|null=null;
const hidden=()=>typeof document!=='undefined'&&document.hidden;
function invalidate(){
 revision++;
 // The optional browser control must never interrupt a native ride.
 try{listener?.();}catch{listener=null;}
}
function change(mode:string,keep=false){
 if(active===mode)return;
 active=mode;if(!keep)fast=false;
 invalidate();
}

/** A new walk owns a fresh button, even after failure/retry at the same
 * checkpoint. A late promise from the old scene cannot release its lease. */
export function paceWalk(owner:object,next:Destination|null){
 const ticket=walk={owner,next};
 handoff=null;fast=false;blockedByLake=false;
 change('');
 return (complete:boolean)=>{
  if(walk!==ticket)return;
  walk=null;
  handoff=complete&&fast?ticket.next:null;
  // The continuous route can pass briefly through a stable snapshot
  // between exitLevel and travelRegion. Only its exact successor may inherit.
  until=handoff?Date.now()+1500:0;
  change('',!!handoff);
 };
}
export function forgetPace(owner:object){
 if(walk?.owner===owner||flow===owner){
  if(flow===owner)flow=null;
  walk=null;handoff=null;landing=null;fast=blockedByLake=false;change('');
 }
}

/** Called before advancing WorldFlow, including paused/hidden frames. */
export function paceFrame(owner:object,s:Snapshot){
 if(flow&&flow!==owner)forgetPace(flow);
 flow=owner;
 const j=s.journey,dest=j?.target;
 if(blockedByLake&&(s.state!=='region-travel'||dest!=='lakeside'))reserveLakeSkip(false);
 if(s.hidden||s.needsResume||hidden()||!s.characterReady||s.error||s.state==='disposed'||s.state==='paused'||s.state==='error'||j?.phase==='failed'||j?.phase==='paused'){
  handoff=null;fast=false;change('');return;
 }
 if(s.state==='region-travel'&&j&&dest&&dest!=='island'&&
    (j.phase==='ready'||j.phase==='approach'||j.phase==='bridge'||j.phase==='arrival')){
  const inherit=handoff===dest&&Date.now()<=until;
  handoff=null;change('ride:'+dest,inherit);return;
 }
 if(landing&&s.state==='skycity'){change('arrival:skycity',true);return;}
 if(walk&&(s.state==='level'||s.state==='meadow'||s.state==='skycity'||s.state==='island'||s.state==='lakeside')){
  change('walk');return;
 }
 if(handoff){
  if(s.state==='region-loading'&&dest===handoff)until=Date.now()+1500;
  else if(Date.now()>until||(dest&&dest!==handoff)||s.state==='home')handoff=null;
 }
 change('',!!handoff);if(!handoff)fast=false;
}

/** Reserve the single control for the established WindWipe skip on repeat
 * flights. Never run the accelerated clock under a native skip request. */
export function reserveLakeSkip(on:boolean){
 if(on===blockedByLake)return;
 blockedByLake=on;if(on)fast=false;
 invalidate();
}
export function journeyDelta(dt:number):number{
 return fast&&active&&!hidden()?Math.min(.1,Math.max(0,dt)*3):dt;
}

/** Web presentation port. A tap is bound to the exact offered action. */
export function journeyPace(obscured:()=>boolean){
 let pressedAt=-Infinity;
 const enabled=()=>!!active&&!blockedByLake&&!hidden()&&!obscured();
 return Object.freeze({
  read:()=>enabled()?{id:revision,fast}:null,
  toggle(id:number){
   const now=Date.now();
   if(id!==revision||!enabled()||now-pressedAt<225)return false;
   pressedAt=now;fast=!fast;invalidate();return true;
  },
  watch(fn:()=>void){listener=fn;return ()=>{if(listener===fn)listener=null;};},
 });
}
