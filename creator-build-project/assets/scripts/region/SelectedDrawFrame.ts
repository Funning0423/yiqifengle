/**
 * The default Creator 3.8.8 pipeline visits cameras serially, each with one
 * BEGIN(camera), END(camera). Director's global callbacks do not select a camera.
 * Keep every pipeline callback, including other cameras, to detect interleaving.
 * This is CPU source eligibility evidence, not a device/pixel presentation fence.
 */
export class SelectedDrawFrame<T> {
 private open=false;private bad=false;private active:unknown=null;private selected:unknown=null;private finished=false;
 private first:T|null=null;private epoch=-1;private count=0;
 private certified:T|null=null;private certifiedCamera:unknown=null;private certifiedEpoch=-1;
 constructor(private owner:()=>unknown, private sample:()=>T|null, private generation:()=>number=()=>0){}
 private lost=new Set<()=>void>();
 onLost(fn:()=>void){this.lost.add(fn);return ()=>{this.lost.delete(fn);};}
 private forget(){const had=this.count===2;this.count=0;this.certified=null;this.certifiedCamera=null;this.certifiedEpoch=-1;
  if(had)for(const fn of this.lost)fn();}
 private reject(){this.forget();this.bad=true;}
 invalidate(){this.forget();if(this.open&&this.selected!==null)this.bad=true;}
 get certifiedTwice(){return this.count===2;}
 start(){
  const repeated=this.open;this.open=true;this.bad=false;this.active=this.selected=null;this.first=null;this.finished=false;
  if(repeated){this.reject();return;}
  // Observe an actual resize before the selected scene camera updates its matrices.
  // This is not a counted draw: a valid selected begin AND end still have to follow.
  this.inspect();
 }
 begin(c:unknown){
  if(!this.open||this.bad||!c||this.active!==null){this.reject();return;}
  this.active=c;if(c!==this.owner())return;
  if(this.selected!==null||this.finished){this.reject();return;}
  const s=this.sample();if(s===null||this.bad){this.reject();return;}
  this.selected=c;this.first=s;this.epoch=this.generation();
  if(this.count&&(this.certified!==s||this.certifiedCamera!==c||this.certifiedEpoch!==this.epoch))this.forget();
 }
 end(c:unknown){
  if(!this.open||this.bad||!c||this.active!==c){this.reject();return;}this.active=null;
  if(c!==this.selected)return;
  if(c!==this.owner()||this.finished||!this.sameSample()){this.reject();return;}this.finished=true;
 }
 private sameSample(){const s=this.sample();return s!==null&&!this.bad&&s===this.first&&this.generation()===this.epoch;}
 finish(){
  const ok=this.open&&!this.bad&&this.active===null&&this.finished&&this.selected!==null
    &&this.owner()===this.selected&&this.sameSample();
  if(ok){this.count=Math.min(2,this.count+1);this.certified=this.first;this.certifiedCamera=this.selected;this.certifiedEpoch=this.epoch;}
  else this.forget();
  this.open=false;this.active=this.selected=null;this.first=null;this.finished=false;
 }
 inspect(){
  const s=this.sample();
  if(s===null||(this.count&&(this.certified!==s||this.certifiedCamera!==this.owner()||this.certifiedEpoch!==this.generation()))){this.invalidate();return false;}
  return this.count===2;
 }
}
