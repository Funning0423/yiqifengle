'use strict';
/*
 * Offline companion for scenecheck.cjs. Call after the lens returns to play
 * (row.sculptures), before view.dispose(). Put this file next to scenecheck
 * in the cloud archive. Load charms.js before instruments.js in both the
 * archive and the simulator. witnesses.json is already present.
 *
 * const screen = require('./feed-screen.cjs');
 * const samples = require('./witnesses.json');
 * row.feed = screen({W, Wind, view, v, witness:samples[index]});
 * // Or pass turn:game.act(action) instead of Wind and witness.
 *
 * No pass gate is installed. ok concerns the sampled drop(s) only. A missing
 * feed returns ok:null. front means a nearer opaque chip fragment on the HUD,
 * behind means the HUD wins, tie is depth within 0.0001 world units.
 * Runs and timestamps are local to each drop. Intervals are centred around
 * samples. Nearest is the distance between occupied logical pixel centres.
 * Controls, all amounts and the equipped tool are marked critical.
 *
 * 390 x 844, one sample/pixel. Uses the real slot and chip meshes in the
 * scenecheck pinhole camera. Shadow decals, anti-aliasing, digit pulse, HTML
 * overlays, scenery, dispenser geometry and pre-existing chips are excluded.
 * This checks a two-layer depth relationship, not final phone visibility.
 * inset is the logical crop from atlas (0 by default). It affects controls.
 */
const {abs,min,max,ceil,floor,sin,PI}=Math;
const width=390,height=844,N=width*height;
const rnd=n=>Math.round(n*1000)/1000;
const check=(ok,what)=>{if(!ok)throw Error('feed-screen: '+what)};
const xyz=(x,y,z)=>({x,y,z});
function mask(){
 return {depth:new Float32Array(N),tag:new Uint16Array(N),used:new Uint32Array(N),count:0};
}
function reset(m){
 for(let i=0;i<m.count;i++)m.depth[m.used[i]]=0;
 m.count=0
}
// An affine map in row-major order, positive depth looking into the scene.
function compose(p,n){
 const {x,y,z,w}=n.rotation||{x:0,y:0,z:0,w:1},s=n.scale||xyz(1,1,1),t=n.position;
 const out=[];
 for(let i=0;i<12;i+=4){
  const a=p[i],b=p[i+1],c=p[i+2];
  out.push(s.x*(a*(1-2*(y*y+z*z))+2*b*(x*y+w*z)+2*c*(x*z-w*y)),
   s.y*(2*a*(x*y-w*z)+b*(1-2*(x*x+z*z))+2*c*(y*z+w*x)),
   s.z*(2*a*(x*z+w*y)+2*b*(y*z-w*x)+c*(1-2*(x*x+y*y))),
   p[i+3]+a*t.x+b*t.y+c*t.z)
 }
 return out
}
function camera(view){
 const c=view.cam.camera,eye=view.eye.position;
 check(c.right&&c.front&&c.up&&c.focal>0&&c.width===width&&c.height===height,'expected scenecheck play camera');
 const row=({x,y,z})=>[x,y,z,-(x*eye.x+y*eye.y+z*eye.z)];
 return [...row(c.right),...row(c.up),...row(c.front)]
}
// Interpolate reciprocal depth. The same two-sided raster rule is applied
// to the embossed numbers and the flying geometry, including holes in 0/8.
function draw(target,id,g,m,cam,scratch){
 const p=g.positions,ix=g.indices;
 if(scratch.length<p.length)scratch=new Float64Array(p.length);
 const a=scratch;
 for(let i=0;i<p.length;i+=3){
  const x=p[i],y=p[i+1],z=p[i+2];
  const d=m[8]*x+m[9]*y+m[10]*z+m[11];
  check(d>cam.near&&d<cam.far,'mesh outside clipping planes');
  a[i]=width/2-.5+cam.focal*(m[0]*x+m[1]*y+m[2]*z+m[3])/d;
  a[i+1]=height/2-.5-cam.focal*(m[4]*x+m[5]*y+m[6]*z+m[7])/d;
  a[i+2]=1/d
 }
 for(let j=0;j<ix.length;j+=3){
  const i=3*ix[j],k=3*ix[j+1],l=3*ix[j+2],x=a[i],y=a[i+1];
  const x0=max(0,ceil(min(x,a[k],a[l]))),x1=min(width-1,floor(max(x,a[k],a[l])));
  if(x1<x0)continue;
  const y0=max(0,ceil(min(y,a[k+1],a[l+1]))),y1=min(height-1,floor(max(y,a[k+1],a[l+1])));
  if(y1<y0)continue;
  const u=a[k]-x,v=a[k+1]-y,r=a[l]-x,s=a[l+1]-y,det=u*s-r*v;
  if(abs(det)<1e-10)continue;
  const iz=a[i+2],dz=a[k+2]-iz,dw=a[l+2]-iz;
  for(let py=y0;py<=y1;py++)for(let px=x0;px<=x1;px++){
   const b=((px-x)*s-(py-y)*r)/det,c=((py-y)*u-(px-x)*v)/det;
   if(b<0||c<0||b+c>1)continue;
   const d=iz+b*dz+c*dw,t=px+py*width;
   if(d<=target.depth[t])continue;
   if(!target.depth[t])target.used[target.count++]=t;
   target.depth[t]=d;target.tag[t]=id
  }
 }
 return scratch
}
// Two passes give the exact nearest marked pixel. First find the nearest
// eligible sample per row, then the lower envelope of vertical parabolas.
function nearest(m,slots,critical,out){
 out.fill(-1);
 for(let i=0;i<m.count;i++){
  const p=m.used[i];if(!critical||slots[m.tag[p]].critical)out[p]=p
 }
 for(let start=0;start<N;start+=width){
  let last=-1;
  for(let p=start;p<start+width;p++){
   if(out[p]>=0)last=p;
   else out[p]=last
  }
  if(last<0)continue;
  for(let p=start+width-1;p>=start;p--){
   if(out[p]===p)last=p;
   else if(out[p]<0||last-p<p-out[p])out[p]=last
  }
 }
 const rows=new Int32Array(height),dest=new Int32Array(height),cost=new Int32Array(height),begin=new Float64Array(height);
 for(let x=0;x<width;x++){
  let j=-1;
  for(let y=0;y<height;y++){
   const p=x+y*width,q=out[p];if(q<0)continue;
   const h=(p-q)**2+y*y;let at=-Infinity;
   while(j>=0){
    at=(h-cost[j])/(2*(y-rows[j]));
    if(at>begin[j])break;
    j--
   }
   ++j;begin[j]=j?at:-Infinity;rows[j]=y;cost[j]=h;dest[j]=q
  }
  check(j>=0,'no visible '+(critical?'critical ':'')+'HUD pixels');
  for(let y=0,k=0;y<height;y++){
   while(k<j&&begin[k+1]<=y)k++;
   out[x+y*width]=dest[k]
  }
 }
}
// The simulator has no world transforms. Give Instruments a camera-local
// scene with an identity eye. Only eye.y is needed for its shelf-plane solve.
// layout(), slot(), anchor(), glyph meshes and face tilts remain unmodified.
function rack(W,view,v,previous,inset,work){
 const cc=view.cc,eye=view.eye.position,cam=view.cam;
 class LocalNode extends cc.Node{
  constructor(name){super(name);this.parts=[]}
  addChild(n){super.addChild(n);this.parts.push(n)}
  setWorldPosition(p){this.setPosition(p.x,p.y-eye.y,p.z)}
  setWorldRotation(){}
 }
 class V extends cc.Vec3{
  static transformQuat(out,p){return Object.assign(out,p)}
  add(p){this.x+=p.x;this.y+=p.y;this.z+=p.z;return this}
 }
 const scene=new LocalNode('feed-screen');
 const layer={...cc,Node:LocalNode,Vec3:V,director:{getScene:()=>scene}};
 const virtual={node:{worldPosition:xyz(0,eye.y,0),worldRotation:{x:0,y:0,z:0,w:1}},fov:cam.fov,near:cam.near};
 const props=new W.Instruments(layer,virtual,v.region,view.eye.layer);
 const goals=v.targets.map(({key,remaining})=>{
  const figure=key!=='deliveries'?null:['canal','cliffmarket'].includes(v.region)?W.boatGoal?.(v,previous):
    ['starcape','bakehouse','cloudrail','steamer'].includes(v.region)?W.dispatchFigure(key,v):null;
  return [key,previous?.goalsAfter?.[key]??remaining,figure]
 });
 const raised=['dawnvale','saltmirror','cliffmarket','bluegrotto','atoll','kitehouse','airfield','millrace','glasshouse','whitesail','reedbank','glowwood','kilnyard','starcape','bakehouse','flowercart','cloudrail','steamer'].includes(v.region);
 const bottom=inset-(raised?min(17,max(0,(inset-36)*.455)):0);
 props.layout({w:width,h:height,x:195,y:view.shelfRow,pitch:view.playPitch,shelf:view.shelf,px:39,py:45+inset,
  inset:bottom,away:true,goals,moves:v.moves,tool:v.tool?.kind,charges:v.tool?.charges});
 const slots=[],hud=work.hud,local=[1,0,0,0,0,1,0,0,0,0,-1,0];
 reset(hud);
 for(const [slot,item] of props.slots){
  if(!item.base.active)continue;
  const mat=compose(compose(local,item.base),item.face);
  for(const n of item.face.parts){
   const r=n.component;
   if(!n.active||!r?.mesh||r.material===props.soft)continue;
   const role=n===item.number?'number':n!==item.icon?'shelf':
    slot==='tool'?'tool':slot==='sand'?'moves':item.has?'goal':'control';
   const critical=role!=='shelf'&&role!=='goal';
   const id=slots.push({slot,role,critical,model:n.name,pixels:0})-1;
   work.scratch=draw(hud,id,r.mesh.geometry,compose(mat,n),cam.camera,work.scratch)
  }
 }
 for(let i=0;i<hud.count;i++)slots[hud.tag[hud.used[i]]].pixels++;
 for(const [slot] of goals)check(slots.some(a=>a.slot===slot&&a.role==='number'&&a.pixels),'missing readout '+slot);
 if(v.tool?.kind)check(slots.some(a=>a.role==='tool'&&a.pixels),'missing tool');
 nearest(hud,slots,false,work.all);nearest(hud,slots,true,work.critical);
 return slots
}
function sculpture(W,view,tile,cache){
 const key=tile.type+':'+(tile.special||'');
 if(!cache.has(key)){
  let g=view.meshes?.get('tile '+key)?.geometry;
  if(!g){
   // The first drop can introduce a colour missing from the initial board.
   const mesh=W.gem(tile.type,tile.special,view.key);
   const p=mesh.positions.slice();let h=Infinity;
   for(let i=1;i<p.length;i+=3)h=min(h,p[i]);
   for(let i=1;i<p.length;i+=3)p[i]-=h;
   g={positions:p,indices:mesh.indices}
  }
  cache.set(key,g)
 }
 return cache.get(key)
}
// Reconstruct just the duration and the under-post easing from Studio.play.
// All spawning, column order and motion come from the imported Batch itself.
function duration({before,after},b,cells){
 const old=new Map(before.map((t,i)=>[t?.id,i]));let span=1;
 for(const [i,t] of after.entries()){
  if(!t||old.get(t.id)===i)continue;
  const k=b.entries.get(t.id),z=cells[i][2];
  if(k)span=max(span,k.under?abs(z-k.depth-.447):k.n*k.step);
  else if(old.has(t.id))span=max(span,abs(z-cells[old.get(t.id)][2]))
 }
 return b.duration(246+min(span,7)*35)
}
function actor(W,view,frame,k,cache){
 const t=frame.after[k.to];
 check(t.id===k.id&&!t.post,'unexpected birth '+k.id);
 return {id:k.id,k,y:k.y,n:new view.cc.Node('feed-chip'),g:sculpture(W,view,t,cache)}
}
function drawBatch(W,players,b,t,cam,eye,work){
 const target=work.chips;reset(target);
 b.send(t);
 for(let i=0;i<players.length;i++){
  const f=players[i],p=W.clip((t-abs(f.k.x)*.022)*1.08);
  const q=p<=.78?(p/.78)**1.68:1-.046*sin((p-.78)*PI/.22);
  const placed=b.place(f,t,p,q,1,.12*max(0,1-abs(p-.78)*12));
  check(placed,'unhandled spawn '+f.id);
  work.scratch=draw(target,i,f.g,compose(eye,f.n),cam,work.scratch)
 }
}
const point=i=>[i%width+.5,floor(i/width)+.5];
function mark(t,m,j,slots,players,work){
 const a=slots[work.hud.tag[m]],f=players[work.chips.tag[t]];
 return {frame:j,id:f.id,col:f.k.col,to:f.k.to,slot:a.slot,role:a.role,model:a.model,
  chipXY:point(t),hudXY:point(m),chipZ:rnd(1/work.chips.depth[t]),hudZ:rnd(1/work.hud.depth[m])}
}
function inspect(j,step,slots,players,work,summary){
 const {chips,hud,all,critical}=work,pixelHits=new Map();
 let gap=Infinity,near,src,cgap=Infinity,cnear,csrc;
 for(let i=0;i<chips.count;i++){
  const t=chips.used[i],x=t%width,y=floor(t/width),m=all[t],k=critical[t];
  const d=(m%width-x)**2+(floor(m/width)-y)**2;
  if(d<gap){gap=d;near=m;src=t}
  const e=(k%width-x)**2+(floor(k/width)-y)**2;
  if(e<cgap){cgap=e;cnear=k;csrc=t}
  if(!hud.depth[t])continue;
  const dz=1/hud.depth[t]-1/chips.depth[t];
  const kind=dz>.0001?'front':dz<-.0001?'behind':'tie',slot=hud.tag[t],key=slot+'-'+kind;
  let hit=pixelHits.get(key);
  if(!hit){hit={slot,kind,pixels:0,peak:t,depth:dz};pixelHits.set(key,hit)}
  hit.pixels++;
  if(abs(dz)>abs(hit.depth)){hit.depth=dz;hit.peak=t}
 }
 if(!chips.count)return;
 for(const [key,d,s,m] of [['nearest',gap,src,near],['nearestCritical',cgap,csrc,cnear]]){
  const px=rnd(Math.sqrt(d));
  if(!summary[key]||px<summary[key].px)summary[key]={px,ms:rnd(j*step),...mark(s,m,j,slots,players,work)}
 }
 let front=false,criticalFront=false,behind=false,tied=false;
 const lo=max(0,(j-.5)*step),hi=min(summary.msExact,(j+.5)*step);
 for(const [key,hit] of pixelHits){
  const a=slots[hit.slot],kind=hit.kind;
  if(kind==='front'){front=true;criticalFront||=a.critical}
  else if(kind==='tie')tied=true;
  else behind=true;
  let run=summary.last.get(key);
  if(!run||run.endFrame!==j-1){
   run={kind,critical:a.critical,slot:a.slot,role:a.role,startFrame:j,startMs:rnd(lo),maxPixels:0};
   summary.last.set(key,run);summary.runs.push(run)
  }
  run.endFrame=j;run.endMs=rnd(hi);run.durationMs=rnd(hi-max(0,(run.startFrame-.5)*step));
  if(hit.pixels>run.maxPixels){
   run.maxPixels=hit.pixels;run.coverage=rnd(hit.pixels/a.pixels);
   run.peak={...mark(hit.peak,hit.peak,j,slots,players,work),ms:rnd(j*step),depthGap:+hit.depth.toFixed(6)}
  }
 }
 if(front)summary.frontMs+=hi-lo;
 if(criticalFront)summary.criticalMs+=hi-lo;
 if(behind)summary.behindMs+=hi-lo;
 if(tied)summary.tieMs+=hi-lo
}
function firstDrop(Wind,v,witness){
 const sample=witness?.witness?.[0];
 check(sample&&witness.id===v.stageId,'witness stage mismatch '+v.stageId);
 const game=Wind.create({trial:true});
 check(game.enter(v.stageId,{seed:sample.seed}).ok,'witness entry');
 for(const action of sample.actions){
  const turn=game.act(action);
  check(turn.ok,'witness action '+v.stageId);
  if(turn.frames.some(f=>f.kind==='drop'&&f.changes?.spawned?.length))return turn
 }
 return null
}
function workspace(){
 return {hud:mask(),chips:mask(),all:new Int32Array(N),critical:new Int32Array(N),scratch:new Float64Array(0)}
}
let shared;
function feedScreen({W=globalThis.WindSpace,Wind,view,v,turn,witness,inset=0,hz=60}){
 check(W?.Instruments&&W.orderBatches&&view?.key===v.region,'view and scripts');
 check(W.charm,'load charms.js for tool, hourglass and control meshes');
 check(Number.isFinite(hz)&&hz>0&&hz<=240&&Number.isFinite(inset),'invalid sample configuration');
 const out={stage:v.stageId,number:v.number,region:v.region,inset,hz,ok:null,criticalClear:null,drops:[]};
 if(view.reduced)return {...out,skipped:'reduced'};
 if(!turn)turn=firstDrop(Wind,v,witness);
 if(!turn)return {...out,skipped:'no-spawn'};
 check(turn.ok&&turn.after?.stageId===v.stageId,'turn stage mismatch');
 out.seed=turn.before.seed;out.turn=turn.before.turn;
 const active=view.pantry;
 // No socket mutation: the mounted provider supplies only timing and pose.
 // Keep a private state object so Batch.send/end cannot alter the live view.
 const probe={key:view.key,cells:view.cells,art:view.art,reduced:false,state:{},
  pantry:active&&{timing:active.timing,flight:active.flight,animate(){}}};
 const orders=W.orderBatches(probe,turn.frames),cache=new Map();
 const cam=view.cam.camera,eye=camera(view),work=shared??=workspace();
 let previous;
 for(const frame of turn.frames){
  const batch=orders.get(frame);
  if(frame.kind==='clear'&&batch)batch.stage(1);
  if(frame.kind!=='drop'||!batch){previous=frame;continue}
  const slots=rack(W,view,turn.after,previous,inset,work);
  const players=Array.from(batch.entries.values(),k=>actor(W,view,frame,k,cache));
  const ms=duration(frame,batch,view.cells),steps=ceil(ms*hz/1000),dt=ms/steps;
  const summary={wave:batch.index,ms:rnd(ms),samples:steps+1,top:batch.top,under:players.length-batch.top,
   frontMs:0,behindMs:0,tieMs:0,criticalMs:0,nearest:null,nearestCritical:null,runs:[],last:new Map(),msExact:ms};
  for(let j=0;j<=steps;j++){
   drawBatch(W,players,batch,j/steps,cam,eye,work);
   inspect(j,dt,slots,players,work,summary)
  }
  batch.end();previous=frame;
  check(summary.nearestCritical,'no visible spawn '+v.stageId);
  for(const key of ['frontMs','behindMs','tieMs','criticalMs'])summary[key]=rnd(summary[key]);
  delete summary.last;delete summary.msExact;
  out.drops.push(summary)
 }
 if(!out.drops.length)return {...out,skipped:'no-live-spawn'};
 out.ok=!out.drops.some(d=>d.frontMs||d.tieMs);
 out.criticalClear=!out.drops.some(d=>d.runs.some(r=>r.critical&&r.kind!=='behind'));
 return out
}
module.exports=feedScreen;
