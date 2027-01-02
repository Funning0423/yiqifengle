import { PLACES, PROPS, acousticSite } from './PlaceAudio';
import type { Voice, Layer } from './PlaceAudio';
import { accent, bearing, contact, hullWash, kilnAir, nearby, textureRate } from './SurfaceSound';

const scope:any=globalThis;
const ceiling=(x:number,max:number)=>Math.max(0,Math.min(max,x));
const clamp=(x:number)=>ceiling(x,1);
const seam:Record<string,number>={floatlap:.15,kilnfire:.15,ocean:.15,dock:.15,lake:.15,brook:.15,birds:.15,insects:.15,mountain:.15,falls:.15};
const locations=new Set(['island','garden','meadow','skycity','lakeside']);
type Loop = {id:string, source:any, filter:any, fader:any, head:number, tail:number, from:number, to:number};
type Transient = {source:any, volume:any, out:any, lane:string, amplitude:number, binding:string, cut:boolean};
const secondary:Record<string,number>={gull:.093,gull2:.09,waterbird:.21,heron:.2,finch:.232,wren:.233,unfurl:.083,tinkle:.18,airbell:.137,wing:.114};

// One destination for the local Web build. The native build uses its
// existing Creator players if there is no Web Audio / asset manifest.
// All scheduling uses the active sound clock; no timer survives a scene.
class RegionalSound {
 atlas='';
 name='';
 private c:any=null;
 private bus:any=null;
 private landscape:any=null;
 private hush=-1;private distant=false;
 private locked=false;
 private enabled=false;
 private gain=0;
 private visitor=-1;
 private lab=false;
 private logs:any[]=[];
 private epoch=0;
 private readyAt=0;
 private eventAt=0;
 private callAt=0;
 private previousAction='';
 private previousTier=0;
 private lastWave=-1;
 private maps=new Map<string,any>();
 private short=new Map<string,any>();
 private pending=new Map<string,{owner:any,abort:any}>();
 private voices:Transient[]=[];
 private beds:Loop[]=[];
 private failed=new Set<string>();
 private mutedOnHide=()=>this.quiet();
 private trail:Transient|null=null;
 private pointX=0;private pointY=0;private index=-1;
 private lastDrag=-1;private drift=0;
 private canBind(){
  return !this.locked&&!!scope.__windSamples&&typeof(scope.AudioContext||scope.webkitAudioContext)==='function';
 }
 /** Keep the native mix intact on clients without the scene sound set. */
 hasPlace(){return !!PLACES[this.name]&&this.canBind()}
 private note(name:string,id='',value=0){
  if(!this.lab)return;
  const item={at:Math.round((this.c?.currentTime||0)*1000),region:this.name,name,id,value};
  if(this.logs.length>=192)this.logs.shift();
  this.logs.push(item);
 }
 snapshot(){
  return {name:this.name,atlas:this.atlas,context:this.c?.state||'',now:this.c?.currentTime||0,
   voice:PLACES[this.name]?.surface,gate:this.enabled,gain:this.bus?.gain.value||0,
   layers:this.beds.map(x=>[x.id,Number(x.fader.gain.value.toFixed(5)),x.to]),
   playing:this.voices.filter(x=>!x.cut).map(x=>x.lane),cache:this.maps.size,pending:this.pending.size,
   failed:Array.from(this.failed),tail:this.logs.slice(-12)}
 }
 private fault(id:string,reason:any){
  if(this.failed.has(id))return;
  this.failed.add(id);this.note('unavailable',id);
  console.warn('[RegionSound] unavailable',id,String(reason?.message||reason).slice(0,127))
 }
 /** Reserve a Web Audio context inside a real player gesture, never from
  * a loading page or a timer. Do not touch the system audio destination. */
 arm(){
  if(!this.canBind()||scope.document?.hidden)return;
  try{
   if(!this.c){
    const Ctor=scope.AudioContext||scope.webkitAudioContext;
    const c=this.c=new Ctor({latencyHint:'interactive'});
    this.bus=c.createGain();this.bus.gain.value=0;
    this.bus.connect(c.destination);
    this.landscape=c.createGain();this.landscape.connect(this.bus);
    this.lab=/(?:[?&])qfHooks=1(?:&|$)/.test(scope.location?.search||'');
    scope.addEventListener?.('pagehide',this.mutedOnHide);
    scope.document?.addEventListener?.('freeze',this.mutedOnHide);
    scope.document?.addEventListener?.('visibilitychange',this.wake);
    this.note('context');
   }
   if(this.c.state!=='running')this.c.resume().catch((e:any)=>this.fault('resume',e))
  }catch(e){this.locked=true;this.fault('context',e)}
 }
 private wake=()=>{
  if(scope.document?.hidden)this.quiet();
  else if(this.c&&this.c.state!=='running')this.c.resume().catch((e:any)=>this.fault('resume',e));
 };
 /** Only a successfully mounted view can replace the currently audible
  * room. An index cursor or a hover does not constitute arrival. */
 mount(id:string){
  const region=acousticSite(id);
  if(id&&(!region||locations.has(region))){this.fault('place:'+id,'no travel profile');return}
  if(this.atlas===region)return;
  this.lift();this.atlas=region;
 }
 private belongs(id:string){
  const p=PLACES[this.name];
  return p&&(p.beds.some(x=>x[0]===id)||p.visitors.some(x=>x===id)||(this.name==='lakeside'&&id==='tinkle'));
 }
 private remaining(){
  for(const id of Array.from(this.maps.keys()))if(!this.belongs(id))this.maps.delete(id);
  this.pending.forEach((item,id)=>{if(!this.belongs(id)){item.abort?.abort();this.pending.delete(id)}})
 }
 /** The bundle already contains these exact MP3s. Only decode a current
  * bed (and at most one distant call). Late reads cannot re-open a scene. */
 private read(id:string){
  const c=this.c;
  if(!c||this.pending.has(id)||this.maps.has(id)||this.failed.has(id))return;
  if(id==='kilnfire'||id==='floatlap'){
   try{this.maps.set(id,this.clip(id,id==='kilnfire'?kilnAir:hullWash));this.note('loaded',id)}catch(e){this.fault(id,e)}
   return
  }
  const url=scope.__windSamples?.[id];
  if(typeof url!=='string'||!/^assets\/[a-z0-9_/-]+\/[a-z0-9-]+\.mp3$/i.test(url)){
   this.fault(id,'missing approved local sample');return
  }
  const ac=typeof scope.AbortController==='function'?new scope.AbortController():null;
  const owner={};this.pending.set(id,{owner,abort:ac});
  const ours=()=>this.c===c&&this.pending.get(id)?.owner===owner&&this.belongs(id);
  const pump=async()=>{
   try{
    const r=await scope.fetch(url,{signal:ac?.signal,mode:'same-origin'});
    if(!r.ok)throw Error('HTTP '+r.status);
    const bytes=await r.arrayBuffer();if(!ours())return;
    const data=await c.decodeAudioData(bytes);
    if(!ours())return;
    if(!(data?.duration>.15))throw Error('empty clip');
    this.maps.set(id,data);this.note('loaded',id);
    if(this.enabled)this.mix(this.readyAt)
   }catch(e){if(ours())this.fault(id,e)}
   finally{if(this.pending.get(id)?.owner===owner)this.pending.delete(id)}
  };
  void pump()
 }
 private readCurrent(){
  const p=PLACES[this.name];if(!p||!this.c||!this.enabled)return;
  for(const layer of p.beds)this.read(layer[0]);
  if(this.name==='lakeside'||this.name==='meadow')this.read('tinkle');
  if(this.visitor>=0&&this.name!=='meadow')this.read(p.visitors[this.visitor])
 }
 private level(item:Loop,t:number){
  const u=clamp((t-item.head)/Math.max(.001,item.tail-item.head));
  const a=item.from,b=item.to;
  return Math.sqrt(a*a+(b*b-a*a)*(.5-.5*Math.cos(u*Math.PI)))
 }
 private stopBed(i:number){
  const layer=this.beds[i];this.beds.splice(i,1);
  try{layer.source.stop();layer.source.disconnect();layer.filter.disconnect();layer.fader.disconnect()}catch{}
  this.note('retire',layer.id)
 }
 private openBed(layer:Layer):Loop|null {
  const c=this.c,[id,gain,cut,rate]=layer,buffer=this.maps.get(id);
  if(!buffer)return null;
  const source=c.createBufferSource(),filter=c.createBiquadFilter(),fader=c.createGain();
  fader.gain.value=0;source.buffer=buffer;
  source.loop=true;filter.type='lowpass';filter.Q.value=-2;filter.frequency.value=cut;
  source.playbackRate.value=rate||1;
  // Several approved loops contain an extra copy of the start. Blend
  // that overlap once, on decode, and play the actual loop interval.
  const extra=seam[id]||0;
  if(extra>0&&buffer.duration>2*extra&&!this.stitched.has(buffer)){
   const length=Math.round(buffer.sampleRate*extra),end=buffer.length-length;
   for(let ch=0;ch<buffer.numberOfChannels;ch++){
    const d=buffer.getChannelData(ch);
    for(let j=0;j<length;j++){
     const f=.5-.5*Math.cos(j/length*Math.PI);
     d[j]=d[end+j]*(1-f)+d[j]*f
    }
   }
   this.stitched.add(buffer)
  }
  if(buffer.duration>2*extra)source.loopEnd=buffer.duration-extra;
  source.connect(filter);filter.connect(fader);fader.connect(this.landscape);
  source.start(0,Math.random()*Math.min(buffer.duration*.39,4.2));
  const item={id,source,filter,fader,from:0,to:0,head:0,tail:0};
  this.beds.push(item);this.note('loop',id,gain);return item
 }
 private stitched=new WeakSet<object>();
 private mix(finish:number){
  const voice=PLACES[this.name],t=this.c.currentTime;
  if(voice)for(const layer of voice.beds){
   if(!this.beds.some(s=>s.id===layer[0])){
    try{this.openBed(layer)}catch(e){this.fault(layer[0],e)}
   }
  }
  for(const s of this.beds){
   const next=voice?.beds.find(m=>m[0]===s.id);
   const target=next?next[1]:0;
   if(s.to!==target){
    s.from=this.level(s,t);s.to=target;s.head=t;
    s.tail=Math.max(t+.17,finish);this.note('fade',s.id,+(s.tail-t).toFixed(3))
   }
   if(next){
    s.filter.frequency.setTargetAtTime(next[2],t,.33);
    s.source.playbackRate.setTargetAtTime(next[3]||1,t,.38)
   }
  }
  // At rapid successive route changes, bound the number of decoded loops
  // in flight. Drop the quietest, already outgoing voice only.
  while(this.beds.length>7){
   let victim=-1,best=Infinity;
   for(let j=0;j<this.beds.length;j++){
    const b=this.beds[j],v=this.level(b,t);
    if(!b.to&&v<best){best=v;victim=j}
   }
   if(victim<0)break;
   this.stopBed(victim)
  }
 }
 choose(site:string,fadeS=2){
  const name=this.canBind()?acousticSite(site):'';
  if(this.name===name)return !!name;
  const previous=this.name;
  this.ringUntil=0;this.lift();this.name=name;
  this.previousAction='';this.previousTier=0;this.lastWave=-1;
  this.short.clear();this.remaining();
  const voice=PLACES[name];
  this.visitor=voice?.visitors.length?Math.floor(Math.random()*voice.visitors.length):-1;
  this.note('enter',previous);
  if(this.c){
   this.fadeVoices(fadeS);
   this.prepare(fadeS)
  }
  return !!name
 }
 private prepare(seconds:number){
  const c=this.c,t=c.currentTime,p=PLACES[this.name];
  this.epoch=t;this.eventAt=t+(p?.detail==='rain'?.338:.733)+Math.random()*.306;
  this.callAt=t+3.19+Math.random()*1.52;this.readyAt=t+seconds;
  this.readCurrent();this.mix(this.readyAt);
 }
 private clip(key:string,make:()=>Float32Array){
  if(this.short.has(key))return this.short.get(key);
  const data=make(),clip=this.c.createBuffer(1,data.length,textureRate);
  clip.getChannelData(0).set(data);this.short.set(key,clip);return clip
 }
 private forget(v:Transient){
  const j=this.voices.indexOf(v);if(j!==-1)this.voices.splice(j,1);
  if(v===this.trail)this.trail=null;
  try{v.source.onended=null;v.source.disconnect();v.volume.disconnect();v.out.disconnect()}catch{}
 }
 private cut(v:Transient,duration=.044){
  if(v.cut)return;v.cut=true;
  const t=this.c.currentTime,param=v.volume.gain;
  try{
   const start=param.value;param.cancelScheduledValues(t);param.setValueAtTime(start,t);
   param.linearRampToValueAtTime(0,t+duration);v.source.stop(t+duration+.002)
  }catch{this.forget(v)}
 }
 private fadeVoices(fadeS:number){
  for(const s of this.voices.slice())this.cut(s,s.lane==='visitor'||s.lane==='detail'?Math.min(fadeS,.65):.075)
 }
 private sound(lane:string,id:string,clip:any,volume:number,pan:number,rate=1,delay=0){
  if(!clip||!this.running())return null;
  const c=this.c,source=c.createBufferSource(),amp=c.createGain(),st=c.createStereoPanner?.()||c.createGain();
  source.buffer=clip;source.playbackRate.value=rate;
  source.loop=lane==='surface'||lane==='mechanism';
  if(st.pan)st.pan.value=Math.max(-.86,Math.min(.86,pan));
  source.connect(amp);amp.connect(st);st.connect(lane==='visitor'||lane==='detail'?this.landscape:this.bus);
  const event:Transient={source,volume:amp,out:st,lane,amplitude:volume,binding:id,cut:false};
  amp.gain.value=volume;
  this.voices.push(event);
  source.onended=()=>this.forget(event);
  source.start(c.currentTime+delay);this.note(lane,id,volume);
  return event
 }
 private running(){
  return this.enabled&&this.name!==''&&this.c?.state==='running'&&!scope.document?.hidden;
 }
 private reflections(p:Voice,data:any,v:number,pan:number,speed:number){
  if(!p.echo)return;
  const cave=p.echo>.5;
  // Two scattered short paths, no feedback network or resonant ringing.
  this.sound('return','near',data,v*p.echo*.61,-.49*pan-.21,speed*.984,cave?.126:.059);
  if(cave)this.sound('return','far',data,v*p.echo*.35,.35*pan+.215,speed*.937,.283);
 }
 // One accent per visible gesture. Skip overlapping callbacks and
 // inactive sets. Restoring a saved pose never schedules an accent.
 sceneAccent(site:string,pan=0,motion=''){
  if(site!==this.name||site!==this.atlas||!this.running()||this.gain<=0)return;
  const id=site==='bambooyard'&&motion==='slide'?'bambooSlip':
   site==='elephantbend'&&motion==='chute'?'wetLeaf':
   site==='beegarden'&&motion==='syrup'?'waxDrop':site==='beegarden'&&motion==='cap'?'waxCap':
   site==='dyebrook'&&motion==='roll'?'wetRoll':site==='dyebrook'&&motion==='press'?'dyePress':PROPS[site]?.accent;
  if(!id||this.voices.some(v=>v.lane==='accent'&&!v.cut))return;
  const t=this.c.currentTime;
  const data=this.clip('accent-'+id,()=>accent(id));
  this.sound('accent',id,data,id==='loaf'?.182:.153,Number.isFinite(pan)?pan:0);
  this.hush=Math.max(this.hush,t+.402);
  this.eventAt=Math.max(this.eventAt,t+.93)
 }
 // Only the mounted object can drive this sound. Share the trail so
 // touching the board always takes priority over a coasting wheel.
 turn(site:string,speed:number,pan=0){
  if(site!==this.name||site!==this.atlas)return;
  const prop=PROPS[site];if(!prop)return;
  const u=Number.isFinite(speed)?clamp(Math.abs(speed)):0;
  if(u<.019||!this.running()||this.gain<=0){
   if(this.trail?.lane==='mechanism')this.lift();
   return
  }
  if(this.index!==-1)return;
  const t=this.c.currentTime;
  const x=Number.isFinite(pan)?Math.max(-.73,Math.min(.73,pan)):0;
  if(!this.trail){
   const clip=this.clip('bearing',()=>bearing(prop.drive));
   this.trail=this.sound('mechanism',prop.drive,clip,0,x)
  }
  const g=this.trail;if(!g)return;
  this.lastDrag=t;this.hush=Math.max(this.hush,t+.18);
  const gain=g.volume.gain;
  g.amplitude=prop.level*Math.sqrt(u);
  gain.cancelScheduledValues(t);gain.setTargetAtTime(g.amplitude,t,.021);
  gain.setTargetAtTime(0,t+.081,.042);
  g.source.playbackRate.setTargetAtTime(.51+.83*u,t,.035);
  g.out.pan?.setTargetAtTime(x,t,.029)
 }
 /** Contact is continuous while the same finger is actually moving. A
  * held finger doesn't leave a loop running. END/CANCEL never play hits. */
 contact(index:number,x:number,y:number){
  if(!this.running()||!Number.isInteger(index)||index<0||index>=49||!Number.isFinite(x+y))return;
  const p=PLACES[this.name];if(!p)return;
  const begin=index!==this.index;
  if(begin){this.lift();this.index=index}
  // A down event briefly compresses the same material at low pressure.
  const press=begin&&x===0&&y===0&&!!PROPS[this.name];
  const d=Math.max(1,Math.hypot(x,y));x/=d;y/=d;
  const ds=Math.hypot(x-this.pointX,y-this.pointY);
  if(!press&&(ds<.019||Math.hypot(x,y)<.047))return;
  const t=this.c.currentTime;
  const pressure=clamp(ds/(Math.max(1/85,this.lastDrag<0?.045:t-this.lastDrag)*4.2));
  this.pointX=x;this.pointY=y;this.lastDrag=t;this.drift=.28+.72*pressure;
  const pan=(index%7+x-3)/5.2;
  if(!this.trail){
   const clip=this.clip('slide',()=>contact(p.surface,true,0));
   this.trail=this.sound('surface',p.surface,clip,0,pan)
  }
  const g=this.trail;if(!g)return;
  this.hush=Math.max(this.hush,t+.194);
  const volume=(p.surface==='wetclay'?.201:p.surface==='chartcloth'?.212:p.surface==='water'?.161:p.surface==='cloth'?.272:p.surface==='wetwood'?.228:.181)*this.drift;
  const amp=g.volume.gain;g.amplitude=volume;
  amp.cancelScheduledValues(t);amp.setTargetAtTime(volume,t,.017);
  amp.setTargetAtTime(0,t+.061,.042);
  g.source.playbackRate.setTargetAtTime(p.scale*(.686+pressure*.47),t,.036);
  g.out.pan?.setTargetAtTime(pan,t,.028)
 }
 lift(){
  const trail=this.trail;
  if(trail){this.trail=null;this.cut(trail,.038);this.note('lift',trail.binding)}
  this.index=-1;this.pointX=this.pointY=0;this.drift=0;this.lastDrag=-1
 }
 // The wind and the player strike the same knot. Catch the next
 // ambient strike rather than layering a second copy over a hand tap.
 private ringUntil=0;
 ringMeadow(){
  // The first touch can also unlock the audio context. Permit just
  // the first few mix frames to finish decoding the bundled strike.
  if(this.name==='meadow'&&!scope.document?.hidden)this.ringUntil=Date.now()+147
 }
 private meetBell(){
  if(this.name!=='meadow'||Date.now()>this.ringUntil){this.ringUntil=0;return}
  const clip=this.maps.get('tinkle');if(!clip||this.gain<=0)return;
  this.ringUntil=0;
  const t=this.c.currentTime;
  for(const v of this.voices.slice())if(v.binding==='tinkle'&&!v.cut)this.cut(v,.029);
  this.callAt=Math.max(this.callAt,t+2.8);
  this.eventAt=Math.max(this.eventAt,t+1.23);
  this.hush=Math.max(this.hush,t+.83);
  const v=this.sound('bell','tinkle',clip,.586,.29,1,.029);
  if(!v)return;
  const f=v.volume.gain;
  f.setValueAtTime(.586,t+.348);f.exponentialRampToValueAtTime(.004,t+1.21);
  v.source.stop(t+1.23)
 }
 /** One callback per committed clear. Engine callbacks carry their
  * original token. A cancel, a hint and a recovered save are silent. */
 // The lake sends the same chime for 'rang' and 'complete'. Use only
 // physical contacts. One light clink per wave, panned to the struck group.
 private chimes(positions:readonly number[],t:number){
  const clip=this.maps.get('tinkle');
  if(!clip||this.name!=='lakeside')return;
  const cells=new Set(positions.filter(i=>Number.isInteger(i)&&i>=0&&i<49));
  if(!cells.size)return;
  let col=0;cells.forEach(i=>col+=i%7);
  for(const s of this.voices.slice())if(s.lane==='bell'&&!s.cut)this.cut(s,.026);
  // Its first strike sits near -29 dBFS, much lower than a normalised contact.
  const amount=.645+Math.min(cells.size-1,2)*.069;
  const bell=this.sound('bell','tinkle',clip,amount,(col/cells.size-3)/6.5,.986,.038);
  if(!bell)return;
  // Just the small first strike. The long outdoor tail would mask the
  // next cascade and get mistaken for a second collection.
  const level=bell.volume.gain;
  level.setValueAtTime(amount,t+.149);level.exponentialRampToValueAtTime(.003,t+.453);
  bell.source.stop(t+.465);
 }
 clear(action:string,tier:number,column=3,ring?:readonly number[]){
  const p=PLACES[this.name];if(!p||!this.canBind())return false;
  this.lift();
  if(!Number.isFinite(tier)||tier<1)return true;
  if(action&&action===this.previousAction&&tier<=this.previousTier)return true;
  this.previousAction=action;this.previousTier=tier;
  if(!this.running())return true;
  const t=this.c.currentTime;
  if(this.lastWave>=0&&t-this.lastWave<.066)return true;
  this.lastWave=t;this.hush=Math.max(this.hush,t+.305);
  const rank=Math.min(3,Math.floor(tier)-1);
  for(const q of this.voices.slice())if(q.lane==='hit'&&!q.cut)this.cut(q);
  const clip=this.clip('hit'+rank,()=>contact(p.surface,false,rank));
  const pan=(Math.max(0,Math.min(6,Number.isFinite(column)?column:3))-3)/6.3;
  const rate=p.scale*(.972+.052*Math.random()),amount=.324+.027*rank;
  this.sound('hit',p.surface,clip,amount,pan,rate);
  if(ring?.length)this.chimes(ring,t);
  this.note('wave',action.slice(-38),tier);this.reflections(p,clip,amount,pan,rate);
  return true
 }
 private scatter(p:Voice,t:number){
  const has=(key:string)=>this.voices.some(v=>!v.cut&&v.lane===key);
  if(t>=this.callAt&&this.visitor>=0&&!has('visitor')){
   const id=p.visitors[this.visitor];
   if(this.maps.has(id)){
    this.sound('visitor',id,this.maps.get(id),(secondary[id]||.11)*(p.surface==='willow'?.644:1),(Math.random()-.5)*1.29,.964+Math.random()*.075);
    this.callAt=t+14+Math.random()*14;
    if(p.visitors.length>1){
     this.visitor=(this.visitor+1)%p.visitors.length;
     if(id!=='tinkle'||this.name!=='meadow')this.maps.delete(id)
    }
   }else if(this.failed.has(id)){
    this.visitor=-1;
   }else this.read(id)
  }
  if(this.visitor>=0&&this.callAt-t<(this.name==='meadow'?.16:1.83))this.read(p.visitors[this.visitor]);
  if(t>=this.eventAt&&p.detail!=='none'&&!has('detail')){
   const form=p.detail,v=Math.floor(Math.random()*3);
   const data=this.clip('detail'+v,()=>nearby(form,v));
   const soft=form==='tea'||form==='chill'||form==='glass';
   const volume=(p.surface==='willow'?.049:form==='hearth'?.095:form==='embers'?.038:soft?.045:form==='rain'?.115:form==='hollow'?.109:form==='canvas'?.068:.075)*(.835+.302*Math.random());
   const pan=form==='hearth'?-.354+.057*(Math.random()-.5):(Math.random()-.5)*1.31,speed=.933+.167*Math.random();
   this.sound('detail',form,data,volume,pan,speed);
   if(form==='hollow'||form==='drop')this.reflections(p,data,volume,pan,speed);
   this.eventAt=t+(form==='rain'?1.48+Math.random()*1.4:form==='hearth'?2.372+Math.random()*2.43:form==='wheel'?1.78:form==='clock'?2:form==='hollow'?2.81+Math.random()*2.81:3.74+Math.random()*4.26)
  }
 }
 quiet(){
  this.ringUntil=0;
  if(!this.enabled&&!this.trail&&!this.beds.length)return;
  this.enabled=false;this.lift();this.gain=0;this.readyAt=0;this.hush=-1;
  if(this.c){
   this.bus.gain.cancelScheduledValues(this.c.currentTime);this.bus.gain.value=0;
   for(const v of this.voices.slice()){try{v.source.stop()}catch{}this.forget(v)}
   while(this.beds.length)this.stopBed(this.beds.length-1);
   this.note('quiet')
  }
 }
 step(allowed:boolean,gain:number){
  if(!this.c||this.locked)return;
  if(!allowed||scope.document?.hidden){this.quiet();return}
  if(!this.name&&!this.beds.length&&!this.voices.length){
   if(this.enabled)this.quiet();return
  }
  const t=this.c.currentTime;
  if(!this.enabled){
   this.enabled=true;this.prepare(this.readyAt>t?this.readyAt-t:.52);this.note('resume')
  }
  const next=clamp(gain);
  if(next!==this.gain){
   this.bus.gain.setTargetAtTime(next,t,next>this.gain?.039:.011);this.gain=next
  }
  if(this.c.state!=='running')return;
  if(this.ringUntil)this.meetBell();
  if(this.trail&&t-this.lastDrag>.237)this.lift();
  const close=t<this.hush;
  if(this.distant!==close){
   this.distant=close;
   this.landscape.gain.setTargetAtTime(close?.59:1,t,close?.046:.212)
  }
  for(let i=this.beds.length-1;i>=0;i--){
   const s=this.beds[i];
   if(t>=s.tail&&!s.to){this.stopBed(i);continue}
   if(t<s.tail||Math.abs(s.fader.gain.value-s.to)>1e-6)s.fader.gain.setTargetAtTime(this.level(s,t),t,.016)
  }
  // Keep the bed and fades running. Let a pending bird call or a single
  // drop wait until the last deliberate contact has had room to decay.
  if(!close&&this.name&&t-this.epoch>.226)this.scatter(PLACES[this.name],t)
 }
 dispose(){
  this.quiet();this.name=this.atlas='';this.remaining();this.short.clear();
  this.failed.clear();this.logs.length=0;this.visitor=-1;
  scope.removeEventListener?.('pagehide',this.mutedOnHide);
  scope.document?.removeEventListener?.('freeze',this.mutedOnHide);
  scope.document?.removeEventListener?.('visibilitychange',this.wake);
  const c=this.c;this.c=this.bus=this.landscape=null;if(c)c.close().catch(()=>{})
 }
}
export const regionalSound=new RegionalSound();
