import {Node,Vec3,isValid} from 'cc';
import {edge,east} from './SkyTreads';

type Garden={frame:Node; grass:(x:number,z:number)=>number};
const live=new Set<Garden>();
export function bindSkyGround(frame:Node,grass:Garden['grass']){
 const surface={frame,grass};live.add(surface);
 return ()=>{live.delete(surface);};
}
// If a deck, quay or the meadow is already supplying a contact shadow,
// keep its own surface fit. The actor owns no extra receiver or renderer.
const reserved=new WeakMap<Node,Node>();
export function reserveFootprint(rider:Node,shadow:Node){
 reserved.set(rider,shadow);
 return ()=>{if(reserved.get(rider)===shadow)reserved.delete(rider);};
}
const clamp=(x:number,a:number,b:number)=>Math.min(b,Math.max(a,x));
const courtEase=(x:number)=>{x=clamp(x,0,1);return x*x*(3-2*x);};
const courtAisle=(x:number,z:number)=>Math.abs(.7934*x-.6087*(z-30))<.62;
const courtCap=(r:number)=>.1129+.0012*courtEase((4.67-r)/.76)+.0036*courtEase((1.30-r)/.29)+.0024*courtEase((.54-r)/.32);
const grass=(x:number,z:number,g:Garden)=>{
 const r=Math.hypot(x,z-30);
 if(r<=6.598)return courtCap(r);
 if(r<=6.735)return .078842+.034058*(6.735-r)/.137;
 if(r<=7)return .078842;
 const soil=g.grass(x,z)+.0012;
 if(r>=7.5||!courtAisle(x,z))return soil;
 const t=courtEase((r-7)*2);
 return .078842*(1-t)+(Number.isFinite(soil)?soil:.0012)*t;
};
// In the actual moving frame. Undefined is outside the island. Null is
// inside, but without a sound receiver. Only the former may use the cabin.
export function makeSkyFootprint(){
 const a=new Vec3(),b=new Vec3(),local=new Vec3(),world=new Vec3(),tmp=new Vec3();
 const answer={centre:new Vec3(),length:1,width:1,height:0,pitch:0,roll:0};
 const empty=()=>({id:0,ground:0,gap:0,left:0,right:0,rear:0,front:0});
 const heelBand=empty(),toeBand=empty();
 function sample(x:number,y:number,z:number,g:Garden,r:ReturnType<typeof empty>){
  r.id=0;
  if(z<=-1.9135&&z>=-5.77&&x>=-2.54&&x<2.723){
   for(let j=0;j<9;j++){
    const top=edge[j],front=.5*(top+(j?edge[j-1]:-1.711)),rear=.5*(top+edge[j+1]);
    if(z>front||z<=rear)continue;
    const old=z<=top;
    if(x>east[j]-(old?0:.005))break;
    // Avoid both the bevel and the inlaid mortar at the front of each cap.
    r.id=2*j+(old?2:1);
    r.left=-2.526;r.right=east[j]-.011;
    r.rear=old?(j===8?-5.645:rear+.004):top+.004;
    r.front=old?top-(j===8?.026:.011):front-.012;
    r.ground=old?(j===8?2.968:(j+1)/3+.009):(j===8?2.826667:j===0?1/6:(j+.5)/3+.010);
    r.gap=y-r.ground;return;
   }
   if(z< -5.645){r.gap=Infinity;return;}
  }
  r.ground=grass(x,z,g);r.gap=y-r.ground;
 }
 const valid=(x:number)=>Number.isFinite(x)&&x>=-.026&&x<.125;
 function place(frame:Node,visual:Node,x:number,y:number,z:number,out:Vec3){
  local.set(x,y,z);Vec3.transformMat4(world,local,frame.worldMatrix);
  visual.inverseTransformPoint(out,world);
 }
 return (heel:Vec3,toe:Vec3,visual:Node)=>{
  const external=visual.parent&&reserved.get(visual.parent);
  if(external&&isValid(external,true)&&external.activeInHierarchy)return null;
  for(const land of live){
   const frame=land.frame;
   if(!isValid(frame,true)||!frame.activeInHierarchy)continue;
   frame.inverseTransformPoint(a,heel);frame.inverseTransformPoint(b,toe);
   if(a.x< -18||a.x>20||a.z< -42||a.z>39||a.y< -1.4||a.y>4.2)continue;
   sample(a.x,a.y,a.z,land,heelBand);sample(b.x,b.y,b.z,land,toeBand);
   const ah=valid(heelBand.gap)?heelBand.gap:Infinity,bh=valid(toeBand.gap)?toeBand.gap:Infinity;
   const h=Math.min(ah,bh);
   if(!Number.isFinite(h))return null;
   const face=ah<bh?heelBand:toeBand;
   const bias=heelBand.id!==toeBand.id?(ah<bh?-1:1):clamp((ah-bh)/.065,-1,1);
   const dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz);
   if(L<.045)return null;
   const u=dx/L,v=dz/L,t=.5+.375*bias;
   let x=a.x+t*dx,z=a.z+t*dz,y=face.ground+.0038;
   const width=1+.22*clamp(h/.12,0,1);
   let length=width*(1-.36*Math.abs(bias))*(.75+.25*Math.min(1,L/.159));
   let sideSlope=0,forwardSlope=0;
   if(face.id){
    // Project both radii onto each edge. This also covers a turning toe.
    const ez=Math.hypot(.078*width*u,.148*length*v);
    const ex=Math.hypot(.078*width*v,.148*length*u);
    const fit=Math.min(1,(face.front-face.rear)/(2*ez),(face.right-face.left)/(2*ex),
     Math.max(.64,(Math.min(z-face.rear,face.front-z)+.033)/ez));
    const px=clamp(x,face.left+ex*fit,face.right-ex*fit);
    const pz=clamp(z,face.rear+ez*fit,face.front-ez*fit);
    if(Math.hypot(px-x,pz-z)>.082)return null;
    x=px;z=pz;length*=fit;answer.width=width*fit;
   }else{
    // Follow the actual soil plane. No substitute root-plane projection
    // on unsupported edges or sloping changes into the sundial / steps.
    const sw=.078*width,fw=.148*length;
    const level=grass(x,z,land);
    const left=grass(x-sw*v,z+sw*u,land),right=grass(x+sw*v,z-sw*u,land);
    const back=grass(x-fw*u,z-fw*v,land),front=grass(x+fw*u,z+fw*v,land);
    if(!Number.isFinite(level+left+right+back+front)||
       Math.max(Math.abs(.5*(left+right)-level),Math.abs(.5*(front+back)-level))>.008)return null;
    sideSlope=(right-left)/(2*sw);forwardSlope=(front-back)/(2*fw);
    if(Math.hypot(sideSlope,forwardSlope)>.28)return null;
    y=Math.max(level,(left+right)*.5,(front+back)*.5)+.004;
    answer.width=width;
   }
   place(frame,visual,x,y,z,answer.centre);
   place(frame,visual,x+.1*u,y+.1*forwardSlope,z+.1*v,tmp);
   answer.pitch=-Math.atan((tmp.y-answer.centre.y)*10)*180/Math.PI;
   place(frame,visual,x+.1*v,y+.1*sideSlope,z-.1*u,tmp);
   answer.roll=Math.atan((tmp.y-answer.centre.y)*10)*180/Math.PI;
   answer.length=length;answer.height=h;return answer;
  }
 };
}

// The sun court was paved after these walk paths were authored. The
// previous segment, idle and the next walk all use the same live receiver.
// Adjust only the newly sampled skeleton, never the motion controller.
export function fitSunCourt(joints:ReadonlyArray<{name:string;node:unknown}>,actor:Node):number|undefined{
 if(!live.size)return;
 const p=new Vec3(),base=actor.worldPosition;
 for(const g of live){
  const frame=g.frame;
  if(!isValid(frame,true)||!frame.activeInHierarchy)continue;
  frame.inverseTransformPoint(p,base);
  const r=Math.hypot(p.x,p.z-30);
  if(r>=7.86||p.y<-.05||p.y>.13)continue;
  const path=courtAisle(p.x,p.z);
  if(r>6.74&&!path)continue;
  const root=joints.find(j=>j.name==='root')?.node as Node|undefined;
  if(!root||root===actor)return;
  const ease=courtEase;
  // Shift the load from the front foot to the rear foot on the return.
  // Blend over a whole pace instead of jumping at the old 79 mm kerb.
  const high=courtCap(r);
  const bevel=p.z>30?ease((6.97-r)/.55):ease((6.63-r)/.34);
  const level=(.078842+(high-.078842)*bevel)*ease((7.48-r)/.66);
  const dy=(level-p.y)*ease((7.66-r)/.15);
  const n=root.worldPosition;
  root.setWorldPosition(n.x,n.y+dy,n.z);
  // The unplanned stop at S1 reads the last rendered pose back.
  // Report only the rigid lift on the flat cap, never the ramp IK.
  if(r<=6.12)return dy;
  if(!path)return;
  const map:Record<string,Node>=Object.create(null);
  for(const joint of joints)map[joint.name]=joint.node as Node;
  for(const key of ['thigh.L','shin.L','foot.L','thigh.R','shin.R','foot.R','skirt.front','skirt.left','skirt.right']){
   if(!map[key]?.parent)return;
  }
  const w=new Vec3(),height=base.y+dy;
  const ground=(x:number,z:number)=>{
   w.set(x,height,z);frame.inverseTransformPoint(p,w);
   p.y=grass(p.x,p.z,g);
   Vec3.transformMat4(w,p,frame.worldMatrix);return w.y;
  };
  gradeLegs(map,height,ground,ease((r-6.12)/.26)*ease((7.86-r)/.14),ease,true);
  return;
 }
}

// Only on the marked walk's first step. The winding garden path has
// two entries: a sharp turn off the landing, and a gentler trail.
// The stance solver saturates at full extension there. Pivot about the
// original ball of the boot rather than dragging its entire sole forward.
// Store the latch on this walk only. Seeking past the latch is a no-op.
type Plant={anchor?:{q:Row;toe:Row;level:number;forward:Row}};
export function fitBasketRoll(joints:ReadonlyArray<{name:string;node:unknown}>,plant:Plant,entry:boolean,t:number,yaw:number,sky?:'gate'|'path'){
 const gate=sky==='gate';
 const end=gate?.999:sky?1.008:entry?1.017:1.001;
 if(!(t>=0&&t<end))return;
 const at=(name:string)=>joints.find(j=>j.name===name)?.node as Node|undefined;
 const thigh=at('thigh.R'),shin=at('shin.R'),foot=at('foot.R');
 if(!thigh?.parent||shin?.parent!==thigh||foot?.parent!==shin)return;
 const {abs,cos,sin,min,max,sqrt,hypot}=Math;
 const pos=(n:Node)=>{const v=n.worldPosition;return [v.x,v.y,v.z];};
 const quat=(n:Node)=>{const q=n.worldRotation;return [q.x,q.y,q.z,q.w];};
 const mul=(a:Row,b:Row)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
 const inv=(q:Row)=>[-q[0],-q[1],-q[2],q[3]];
 const rot=(q:Row,p:Row)=>mul(mul(q,[p[0],p[1],p[2],0]),inv(q)).slice(0,3);
 const dot=(a:Row,b:Row)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 const sub=(a:Row,b:Row)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
 const add=(a:Row,b:Row)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
 const scale=(a:Row,w:number)=>[a[0]*w,a[1]*w,a[2]*w];
 const axis=(a:Row)=>scale(a,1/max(1e-9,hypot(...a)));
 const turn=(a:Row,b:Row)=>{
  a=axis(a);b=axis(b);
  const q=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0],1+dot(a,b)];
  const d=hypot(...q);return q.map(x=>x/d);
 };
 const write=(node:Node,q:Row)=>node.setRotation(q[0],q[1],q[2],q[3]);
 const up=[0,1,0],front=[0,.89442719,-.44721360],down=[0,.44721360,.89442719],right=[1,0,0];
 function low(q:Row,normal:Row){
  const u=dot(rot(q,front),normal),v=dot(rot(q,down),normal),w=abs(dot(rot(q,right),normal));
  let height=Infinity;
  for(const p of soleRim)height=min(height,p[0]*u+p[2]*v-p[1]*w);
  return .001*height;
 }
 const heel=pos(foot),q=quat(foot);
 const pad=add(scale(down,.08135),scale(front,.125));
 if(t<=.165){
  const f=rot(q,front);
  if(abs(f[1])<.025)plant.anchor={q,toe:add(heel,rot(q,pad)),level:heel[1]+low(q,up),forward:axis([f[0],0,f[2]])};
  return;
 }
 const pin=plant.anchor;if(!pin)return;
 const smooth=(a:number,b:number,fifth=false)=>{
  const x=clamp((t-a)/(b-a),0,1);
  return fifth?x*x*x*(10+x*(6*x-15)):x*x*(3-2*x);
 };
 const f=pin.forward,h=(gate?39.5:entry?33:34)*Math.PI/360*smooth(.165,gate?.664:sky?.715:entry?.687:.748);
 let roll=mul([f[2]*sin(h),0,-f[0]*sin(h),cos(h)],pin.q);
 if(sky){
  // Unwind the boot around the forefoot while the pelvis changes heading.
  // Keep the knee tracking the new direction through swing.
  const adj=.39*Math.atan2(sin(yaw)*f[2]-cos(yaw)*f[0],sin(yaw)*f[0]+cos(yaw)*f[2])*smooth(.28,.86);
  roll=mul([0,sin(adj),0,cos(adj)],roll);
 }
 const release=smooth(gate?.611:sky?.644:entry?.567:.717,end,true);
 const twist=smooth(sky?.718:entry?.720:.740,end,true);
 const sign=dot(q,roll)+q[3]*roll[3]<0?-1:1;
 const target=roll.map((v,i)=>v+(q[i]*sign-v)*twist),norm=hypot(...target);
 const shoe=target.map(v=>v/norm);
 const fixed=sub(pin.toe,rot(shoe,pad));fixed[1]=pin.level-low(shoe,up);
 const ankle=add(fixed,scale(sub(heel,fixed),release));
 const rise=gate?.637:sky?.690:entry?.555:.726;
 ankle[1]+=(gate?.042:sky?.038:entry?.047:.031)*sin(Math.PI*clamp((t-rise)/(end-rise),0,1))**2;

 const hip=pos(thigh),knee=pos(shin),upper=sub(knee,hip),lower=sub(heel,knee);
 const a=hypot(...upper),b=hypot(...lower),line=sub(ankle,hip),d=hypot(...line);
 if(!(d>abs(a-b)&&a+b>.2&&d<a+b+.014))return;
 // A dropped frame or a different blend must never stretch the shin.
 const reach=min(a+b-.0006,d);
 if(reach<d)line[1]=-sqrt(max(.01,reach*reach-line[0]*line[0]-line[2]*line[2]));
 const len=hypot(...line),dir=axis(line),source=axis(sub(heel,hip));
 if(len>=a+b)return;
 const old=axis(sub(upper,scale(source,dot(upper,source))));
 const steer=smooth(.165,.240)*(1-smooth(.88,end));
 const bend=add(scale(old,1-steer),scale(sky?[sin(yaw),0,cos(yaw)]:f,steer));
 const pole=axis(sub(bend,scale(dir,dot(bend,dir))));
 if(dot(pole,pole)<.99)return;
 const u=(len*len+a*a-b*b)/(2*len);
 const k=add(scale(dir,u),scale(pole,sqrt(max(0,a*a-u*u))));
 const top=mul(turn(upper,k),quat(thigh)),calf=mul(turn(lower,sub(line,k)),quat(shin));
 write(thigh,mul(inv(quat(thigh.parent)),top));
 write(shin,mul(inv(top),calf));
 write(foot,mul(inv(calf),shoe));
 // Only the free boot crossing the raised entry sill. Let the toes recover
 // to level earlier, with both the ankle position and touchdown unchanged.
 if(entry&&t>.168&&t<.574){
  const leading=at('foot.L');
  if(leading?.parent){
   const before=quat(leading),v=rot(before,front),ax=axis([v[2],0,-v[0]]);
   const half=-Math.PI/18*smooth(.168,.315)*(1-smooth(.39,.574));
   const open=mul([ax[0]*sin(half),0,ax[2]*sin(half),cos(half)],before);
   write(leading,mul(inv(quat(leading.parent)),open));
  }
 }
 // Keep the hem outside the calf left behind by the planted toe.
 const back=at('skirt.back');
 const fold=gate?.096*smooth(.314,.612)*(1-smooth(.753,.968)):(entry?.039:.073)*smooth(.397,entry?.572:.697)*(1-smooth(entry?.81:.826,end));
 if(fold>0&&back?.parent){
  const lift=[cos(yaw)*sin(fold),0,-sin(yaw)*sin(fold),cos(fold)];
  write(back,mul(inv(quat(back.parent)),mul(lift,quat(back))));
 }
}

// Walk out from S4 only. At the cross-slope before the old tree, the ground
// can rise another two centimetres under the planted forefoot. Keep the
// original root, contact timing and leg lengths. No state survives a sample.
export function fitSkyGrade(joints:ReadonlyArray<{name:string;node:unknown}>,actor:Node){
 const root=actor.worldPosition;
 for(const land of live){
  const frame=land.frame;
  if(!isValid(frame,true)||!frame.activeInHierarchy)continue;
  const q=new Vec3();
  frame.inverseTransformPoint(q,root);
  if(q.z>=-14.02||q.z<=-18.94||q.x<2.42||q.x>3.47)continue;
  const ease=(t:number)=>{t=clamp(t,0,1);return t*t*(3-2*t);};
  const strip=ease((-q.z-14.02)/.71)*ease((q.z+18.94)/.48);
  const world=new Vec3(),p=new Vec3();
  const ground=(x:number,z:number)=>{
   world.set(x,root.y,z);frame.inverseTransformPoint(p,world);
   p.y=land.grass(p.x,p.z)+.0012;
   if(!Number.isFinite(p.y))return NaN;
   Vec3.transformMat4(world,p,frame.worldMatrix);return world.y;
  };
  const map:Record<string,Node>=Object.create(null);
  for(const joint of joints)map[joint.name]=joint.node as Node;
  for(const key of ['root','thigh.L','shin.L','foot.L','thigh.R','shin.R','foot.R','skirt.front','skirt.left','skirt.right']){
   const node=map[key];if(!node?.parent||!node.worldRotation)return;
  }
  gradeLegs(map,root.y,ground,strip,ease);
  return;
 }
}

// A live flight owns the only slip at its meadow departure. The same
// height function draws its boards. All tests are in the slip frame.
type RampLease={frame:Node;height:(z:number)=>number};
let gangway:RampLease|null=null;
export function boardSlip(frame:Node,height:(z:number)=>number){
 const lease={frame,height};gangway=lease;
 return ()=>{if(gangway===lease)gangway=null;};
}
// The pelvis follows an approaching foot a fraction before the centre
// of the body reaches it. Set the offset from the sampled path (never the
// previous frame). It is exactly zero at the latch and on the basket.
export function boardRise(x:number,y:number,z:number){
 const stage=gangway;
 if(!stage||!isValid(stage.frame,true)||!stage.frame.activeInHierarchy)return 0;
 const p=new Vec3();
 stage.frame.inverseTransformPoint(p,new Vec3(x,y,z));
 if(Math.abs(p.x)>.38||p.z>2.04||p.z<.84||Math.abs(p.y-stage.height(p.z))>.076)return 0;
 const ease=(t:number)=>{t=clamp(t,0,1);return t*t*(3-2*t);};
 return .028*ease((2.04-p.z)/.29)*ease((p.z-1.44)/.33)+.032*ease((1.243-p.z)/.135)*ease((p.z-.84)/.26);
}
// The landing owns the same physical rider as the contact shadow. The
// waiting balloon has an independent frame almost 40 m away.
type Quay={frame:Node;sample:(x:number,z:number)=>number};
const arrivals=new WeakMap<Node,Quay>();
export function bindQuay(actor:Node,frame:Node,sample:Quay['sample']){
 const lease={frame,sample};arrivals.set(actor,lease);
 return ()=>{if(arrivals.get(actor)===lease)arrivals.delete(actor);};
}
function fitQuay(joints:ReadonlyArray<{name:string;node:unknown}>,actor:Node,stage:Quay){
 const frame=stage.frame;
 if(!isValid(frame,true)||!frame.activeInHierarchy)return false;
 const root=actor.worldPosition,q=new Vec3(),w=new Vec3();
 frame.inverseTransformPoint(q,root);
 if(!(q.z>13.62&&q.z<23.86&&q.x> -1.22&&q.x<1.72))return false;
 const ease=(x:number)=>{x=clamp(x,0,1);return x*x*(3-2*x);};
 const strip=ease((23.86-q.z)/.34)*ease((q.z-13.62)/.31);
 const verge=strip*ease((14.48-q.z)/.24);
 // SailSteps adds this cosmetic root offset *after* the pose solve.
 // Compensate the receiver so the first tread is never counted twice.
 const timber=.009*ease((q.z-23.067)/.133);
 const ground=(x:number,z:number)=>{
  w.set(x,root.y,z);frame.inverseTransformPoint(q,w);
  q.y=q.z>=23.219 ? .759 : stage.sample(q.x,q.z);
  Vec3.transformMat4(w,q,frame.worldMatrix);
  return w.y-timber;
 };
 if(!(Math.abs(root.y-ground(root.x,root.z))<.036))return false;
 const map:Record<string,Node>=Object.create(null);
 for(const joint of joints)map[joint.name]=joint.node as Node;
 for(const key of ['root','thigh.L','shin.L','foot.L','thigh.R','shin.R','foot.R','skirt.front','skirt.left','skirt.right','skirt.back']){
  const node=map[key];if(!node?.parent||!node.worldRotation)return false;
 }
 gradeLegs(map,root.y,ground,strip,ease,true,true,verge);
 return true;
}
export function fitBoardSlip(joints:ReadonlyArray<{name:string;node:unknown}>,actor:Node){
 const landing=arrivals.get(actor);
 if(landing&&fitQuay(joints,actor,landing))return;
 const stage=gangway;
 if(!stage||!isValid(stage.frame,true)||!stage.frame.activeInHierarchy)return;
 const root=actor.worldPosition,at=new Vec3(),base=stage.frame;
 base.inverseTransformPoint(at,root);
 if(Math.abs(at.x)>.38||at.z>2.15||at.z<.60||Math.abs(at.y-stage.height(at.z))>.076)return;
 const world=new Vec3(),local=new Vec3(),ground=(x:number,z:number)=>{
  world.set(x,root.y,z);base.inverseTransformPoint(local,world);
  local.y=local.z>1.75?Math.min(at.y,stage.height(local.z)):stage.height(local.z);
  Vec3.transformMat4(world,local,base.worldMatrix);
  return world.y;
 };
 const ease=(x:number)=>{x=clamp(x,0,1);return x*x*(3-2*x);};
 const strip=ease((2.15-at.z)/.27)*ease((at.z-.60)/.24);
 const map:Record<string,Node>=Object.create(null);
 for(const joint of joints)map[joint.name]=joint.node as Node;
 for(const key of ['root','thigh.L','shin.L','foot.L','thigh.R','shin.R','foot.R','skirt.front','skirt.left','skirt.right']){
  const node=map[key];if(!node?.parent||!node.worldRotation)return;
 }
 gradeLegs(map,root.y,ground,strip,ease,true);
}

type Row=number[];
// Millimetres from the original 195 sole samples. Each row represents
// both sides of the welt at one station along the heel-to-toe axis.
const soleRim=[
 [-47,0,81.35],[-43.42,12.25,81.35],[-33.23,22.63,81.35],[-17.99,29.56,81.35],
 [0,35.2,81.35],[64.16,29.28,81.35],[95.09,25.97,81.35],[116.8,14.97,81.35],
 [125,0,81.35],[129,0,79.85],[131.5,0,77.35]
];
function gradeLegs(map:Record<string,Node>,level:number,ground:(x:number,z:number)=>number,strip:number,ease:(t:number)=>number,slip=false,quay=false,verge=0){
 const {abs,cos,sin,min,max,sqrt,hypot}=Math;
 const pos=(n:Node)=>{const v=n.worldPosition;return [v.x,v.y,v.z];};
 const quat=(n:Node)=>{const q=n.worldRotation;return [q.x,q.y,q.z,q.w];};
 const mul=(a:Row,b:Row)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
 const inv=(q:Row)=>[-q[0],-q[1],-q[2],q[3]];
 const rot=(q:Row,p:Row)=>mul(mul(q,[p[0],p[1],p[2],0]),inv(q)).slice(0,3);
 const dot=(a:Row,b:Row)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 const sub=(a:Row,b:Row)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
 const add=(a:Row,b:Row)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
 const scale=(a:Row,w:number)=>[a[0]*w,a[1]*w,a[2]*w];
 const axis=(a:Row)=>scale(a,1/max(1e-9,hypot(...a)));
 const turn=(a:Row,b:Row)=>{
  a=axis(a);b=axis(b);
  const q=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0],1+dot(a,b)];
  const d=hypot(...q);return q.map(x=>x/d);
 };
 const write=(node:Node,q:Row)=>node.setRotation(q[0],q[1],q[2],q[3]);
 const up=[0,1,0],front=[0,.89442719,-.44721360],down=[0,.44721360,.89442719],right=[1,0,0];
 function low(q:Row,normal:Row){
  const u=dot(rot(q,front),normal),v=dot(rot(q,down),normal),w=abs(dot(rot(q,right),normal));
  let height=Infinity;
  for(const p of soleRim)height=min(height,p[0]*u+p[2]*v-p[1]*w);
  return .001*height;
 }
 const fitted: {node:Node;q:Row}[]=[];
 const pull=[0,0];
 for(let i=0;i<2;i++){
  const suffix=i?'.R':'.L',thigh=map['thigh'+suffix],shin=map['shin'+suffix],foot=map['foot'+suffix];
  const hip=pos(thigh),knee=pos(shin),heel=pos(foot),fq=quat(foot);
  const ahead=rot(fq,front),f=axis([ahead[0],0,ahead[2]]),r=[f[2],0,-f[0]];
  const read=(a:Row,x:number)=>ground(heel[0]+x*a[0],heel[2]+x*a[2]);
  const height=ground(heel[0],heel[2]);
  const dz=(read(f,.12)-read(f,-.04))/.16,dx=(read(r,.04)-read(r,-.04))/.08;
  if(!Number.isFinite(height+dx+dz)||(!slip&&(abs(height-level)>.046||hypot(dx,dz)>.19)))return;
  // At the edge of the path one sample may already lie on grass.
  // Keep the toe and sole on their true surfaces, never bank to a cliff.
  const normal=sub(up,add(scale(f,quay?clamp(dz,0,.18):dz),scale(r,quay?clamp(dx,-.064,.064):dx)));
  const origin=heel[1]+low(fq,up)-level,gap=heel[1]+low(fq,normal)-height,delta=origin-gap;
  const weight=strip*ease((.065-origin)/.054)*ease((hypot(dx,dz)-.018)/.032);
  if(!slip&&weight<=0)continue;
  // Bank towards the terrain under the upper boot. On the lower side
  // allow the ankle to roll about a toe still in contact at full stride.
  const align=.63*weight*ease((delta+.001)/.009);
  const bank=turn(up,add(up,scale(sub(axis(normal),up),align)));
  const pitch=Math.asin(clamp(ahead[1],-1,1))*180/Math.PI;
  const lead=max(ease((pitch-.3)/8),ease((.006-dz)/.031));
  const half=.5*min(.085,max(0,-delta*9))*weight*(1-1.8*lead);
  const tilt=mul([r[0]*sin(half),0,r[2]*sin(half),cos(half)],bank);
  let shoe=mul(tilt,fq);
  const pivot=rot(fq,add(scale(down,.08135),scale(front,.07-.085*lead)));
  let move=sub(pivot,rot(tilt,pivot));
  const fit=gap+dot(move,normal)+low(shoe,normal)-low(fq,normal);
  const arc=origin-ease((pitch-2)/5)*ease((.032-origin)/.019)*clamp(.56*origin,0,.0038);
  move[1]+=max(-.0034-.0015*lead-move[1],(arc-fit)*weight);
  if(slip){
   // Roll about the sole before fitting the ankle. A horizontal plane
   // through the heel misses the break between the slip and basket.
   const amount=strip*ease((.063-origin)/.050)*clamp((.001-gap)/.024,0,1)*(1-.80*ease((pitch-.4)/8));
   const ramp=turn(up,add(up,scale(sub(axis(normal),up),amount)));
   shoe=mul(ramp,fq);
   move=sub(pivot,rot(ramp,pivot));
   const R=rot(shoe,right),F=rot(shoe,front),D=rot(shoe,down);
   let clearance=Infinity;
   for(const p of soleRim){
    for(const sign of [-1,1]){
     const point=add(add(heel,move),add(add(scale(F,p[0]*.001),scale(D,p[2]*.001)),scale(R,sign*p[1]*.001)));
     clearance=min(clearance,point[1]-ground(point[0],point[2]));
    }
   }
   const lift=clamp(.14*origin,0,.004)*amount;
   move[1]=max(-.0006,min(.094,move[1]+(lift-clearance)*strip));
  }
  const upper=sub(knee,hip),lower=sub(heel,knee),a=hypot(...upper),b=hypot(...lower);
  const line=add(sub(heel,hip),move);
  const limit=max(a+b-.0019,hypot(...sub(heel,hip)));
  line[1]=max(line[1],-sqrt(max(.01,limit*limit-line[0]*line[0]-line[2]*line[2])));
  const length=hypot(...line),direction=axis(line);
  if(length>=a+b||length<=abs(a-b))return;
  const pole=axis(sub(upper,scale(direction,dot(upper,direction))));
  if(dot(pole,pole)<.99)return;
  const u=(length*length+a*a-b*b)/(2*length);
  const k=add(scale(direction,u),scale(pole,sqrt(max(0,a*a-u*u))));
  const nextThigh=mul(turn(upper,k),quat(thigh)),nextShin=mul(turn(lower,sub(line,k)),quat(shin));
  // At the end of the uphill verge the rear knee is almost extended.
  // Roll onto the toe instead of stretching that leg towards a flat plane.
  // Sample the *solved* ankle, so a re-used stop pose never rolls twice.
  if(verge>0&&origin<.044&&height<level-.007&&dz>.013){
   const centre=add(hip,line);
   const ramp=verge*ease((.044-origin)/.042)*ease((level-height-.007)/.014)*ease((dz-.013)/.034);
   const roll=(angle:number)=>{
    const h=sin(.5*angle);
    return mul([r[0]*h,0,r[2]*h,cos(.5*angle)],shoe);
   };
   const sole=(orientation:Row)=>{
    const R=rot(orientation,right),F=rot(orientation,front),D=rot(orientation,down);
    let gap=Infinity;
    for(const row of soleRim){
     const mid=add(centre,add(scale(F,row[0]*.001),scale(D,row[2]*.001)));
     for(const sign of [-1,1]){
      const p=add(mid,scale(R,sign*row[1]*.001));
      gap=min(gap,p[1]-ground(p[0],p[2]));
     }
    }
    return gap;
   };
   const air=sole(shoe)-.00018;
   if(air>0){
    const first=min(.156,air/.116);
    const last=clamp(first+(sole(roll(first))-.00018)/.102,0,.156);
    shoe=roll(last*ramp);
   }
  }
  fitted.push({node:thigh,q:mul(inv(quat(thigh.parent!)),nextThigh)},
   {node:shin,q:mul(inv(nextThigh),nextShin)},{node:foot,q:mul(inv(nextShin),shoe)});
  pull[i]=clamp((quay?2.24:1.72)*(dot(sub(k,upper),f)-.0015),0,quay ? .175 : slip ? .088 : .069)*ease((dot(k,f)-.104)/.102);
 }
 // The knee occupies a little more room only while it bears the extra
 // rise. On the steeper meadow grade carry the hem back slightly so a
 // lifted side seam does not pull the lining across the trailing ankle.
 const forward=rot(quat(map.root),[0,0,1]);
 const across=axis([forward[2],0,-forward[0]]);
 for(const [key,n] of [['front',max(...pull)],['left',pull[0]],['right',pull[1]],['back',quay ? .42*max(...pull) : 0]] as const){
  if(n<=0)continue;
  const panel=map['skirt.'+key],h=n*(key==='back' ? .5 : -.5);
  const w=mul([across[0]*sin(h),0,across[2]*sin(h),cos(h)],quat(panel));
  fitted.push({node:panel,q:mul(inv(quat(panel.parent!)),w)});
 }
 // As a knee lifts the apron, let the opposite forward-swinging sleeve
 // clear its edge. Do not rotate a resting hand, the wrist or the elbow.
 if(quay)for(let i=0;i<2;i++){
  const side=i?'.R':'.L',arm=map['upper_arm'+side],hand=map['hand'+side];
  if(!arm?.parent||!hand||!map.hips)continue;
  const reach=dot(sub(pos(hand),pos(map.hips)),forward);
  const h=(i ? .20 : -.20)*pull[1-i]*ease((reach-.025)/.12);
  if(abs(h)<1e-6)continue;
  const w=mul([forward[0]*sin(h),forward[1]*sin(h),forward[2]*sin(h),cos(h)],quat(arm));
  fitted.push({node:arm,q:mul(inv(quat(arm.parent)),w)});
 }
 if(fitted.every(p=>p.q.every(Number.isFinite)))for(const p of fitted)write(p.node,p.q);
}
