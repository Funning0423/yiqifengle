// S4 to S6 and the matching S3 approach. World-space route, in metres. The route clock and stance
// use the same travelled distance. No actions, listeners, timers or scene state.
type SkyLegJoint={name:string,node:{position:{x:number,y:number,z:number},rotation:{x:number,y:number,z:number,w:number},setPosition:(x:number,y:number,z:number)=>void,setRotation:(x:number,y:number,z:number,w:number)=>void}};
type SkyStepRoute=readonly (readonly number[])[];
const stepArcCache=new WeakMap<SkyStepRoute,number[]>();
export function isSkyAscent(path:SkyStepRoute){
 return path.length===10&&path[9][1]-path[0][1]>2.9&&path[9][1]-path[0][1]<3.1;
}
function skyStepArc(path:SkyStepRoute){
 const cached=stepArcCache.get(path);if(cached)return cached;
 const original=path,up=isSkyAscent(path);if(up)path=path.slice().reverse();else if(path.length<14)return null;
 const a=[0];
 for(let i=1;i<=(up?9:11);i++){
  const p=path[i],b=path[i-1],length=Math.hypot(p[0]-b[0],p[1]-b[1],p[2]-b[2]);
  if(i<=9&&(length<.36||length>(up&&i===9 ? .81:.68)||b[1]-p[1]<.25||b[1]-p[1]>.38))return null;
  a[i]=a[i-1]+length;
 }
 if(Math.abs(a[9]-5.225)>.035&&(!up||Math.abs(a[9]-5.40449)>.035))return null;
 stepArcCache.set(original,a);
 return a;
}
// Nine original treads with a shallow infill on the back half of each.
// Values in #77 coordinates. Each entry records the upper edge, the end
// of the new tread, and its height. Keep in sync with SkyRootTerrace.
const steps=[
 [-5.350,-5.151,2.826667],[-4.952,-4.7485,2.510000],
 [-4.545,-4.343,2.176667],[-4.141,-3.940,1.843333],
 [-3.739,-3.537,1.510000],[-3.335,-3.1325,1.176667],
 [-2.930,-2.7275,.843333],[-2.525,-2.3205,.510000],
 [-2.116,-1.9135,.166667],
];
const onStairs=.75,cruise=1.2,ramp=.65;
export function skyPassageDuration(path:SkyStepRoute,L:number){
 const a=skyStepArc(path);
 if(!a)return L/cruise;
 if(isSkyAscent(path))return a[9]/onStairs*19/18;
 return a[9]/onStairs+(L-a[9])/cruise+.5*ramp*(1-onStairs/cruise);
}
export function skyPassageDistance(path:SkyStepRoute,t:number,L:number,duration:number,normal:number){
 const a=skyStepArc(path);
 if(!a||t<=0||t>=duration||Math.abs(duration-skyPassageDuration(path,L))>.05)return normal;
 if(isSkyAscent(path))return L*t/duration;
 const dt=t-a[9]/onStairs;
 if(dt<=0)return onStairs*t;
 // Integrate a smoothstep in speed. Restore the regular stop plan
 // before it enters deceleration, with no change in the duration.
 if(dt<ramp){
  const u=dt/ramp;
  return a[9]+dt*(onStairs+(cruise-onStairs)*u*u*(1-.5*u));
 }
 const end=duration-t,move=L-end*cruise,u=Math.max(0,Math.min(1,(6-end)/4));
 return move+(normal-move)*u*u*(3-2*u);
}
function skyStepIndex(a:number[],s:number){
 return s<a[9]?18*Math.max(s,0)/a[9]:18+(s-a[9])/(a[11]-a[9]);
}
// Adjacent walk actions share a nondecreasing absolute clock. Match the
// lead-in cycle first, then use the next two contacts to absorb the phase
// remainder. Even a half-cycle correction keeps the clock increasing.
const stairClock=new WeakMap<SkyStepRoute,{start:number;previous:number}>();
export function skyStepClock(path:SkyStepRoute,s:number,previousAbs?:number){
 const a=skyStepArc(path);if(!a||s>a[9])return undefined;
 const up=isSkyAscent(path);
 const p=up?19*s/a[9]:skyStepIndex(a,s),i=Math.floor(p);
 const cycle=1.433333;
 const local=Math.floor(i/2)*cycle+(i%2 ? .733333+.70*(p-i):.733333*(p-i));
 if(!up||previousAbs===undefined||!Number.isFinite(previousAbs))return local;
 let entry=stairClock.get(path);
 if(!entry||s+1e-7<entry.previous){
  entry={start:Math.max(0,previousAbs),previous:s};
  stairClock.set(path,entry);
 }
 entry.previous=s;
 const v=Math.min(1,local/cycle),phase=entry.start;
 return local+phase+(Math.round(phase/cycle)*cycle-phase)*v*v*(3-2*v);
}

// Support a live S3 approach to the lower paving stone. The explicit
// skyLead action is the only other route that calls this fitter.
const leadCache=new WeakMap<SkyStepRoute,{length:number;model:number}>();
function entryWalk(path:SkyStepRoute){
 let hit=leadCache.get(path);if(hit)return hit;
 const count=path.length;
 if(count<4||count===10)return;
 const a=path[count-2],b=path[count-1],x=b[0]-a[0],z=b[2]-a[2];
 if(Math.abs(Math.hypot(x,z)-.42705)>.002)return;
 let length=0;
 for(let i=1;i<count;i++){
  const u=path[i],v=path[i-1];length+=Math.hypot(u[0]-v[0],u[1]-v[1],u[2]-v[2]);
 }
 if(Math.abs(length-11.867666)>.05)return;
 hit={length,model:Math.atan2(x,z)-Math.atan2(-.251,-.3455)};
 leadCache.set(path,hit);return hit;
}
export function fitSkySteps(joints:readonly SkyLegJoint[],path:SkyStepRoute,s:number,yaw:number,world:readonly number[]){
 const arc=skyStepArc(path),lead=arc?undefined:entryWalk(path),up=!!lead||isSkyAscent(path);
 if(s<0||(!arc&&!lead)||arc&&s>=(up?arc[9]:arc[11]))return;
 if(lead&&s<=lead.length-.335)return;
 const p=!arc?0:up?19*s/arc[9]:skyStepIndex(arc,s),i=Math.floor(p),f=p-i;
 const {sin,cos,PI,min,max,hypot,sqrt,atan2}=Math;
 const ease=(x:number)=>{const t=max(0,min(1,x));return t*t*(3-2*t)};
 const tail=lead?ease((lead.length-s)/.335):i===18?(up?ease((f-.831)/.169):ease((f-.43)/.57)):0;
 type N=SkyLegJoint['node'];type V=number[];
 const map:Record<string,N>=Object.create(null);
 for(const j of joints)map[j.name]=j.node;
 for(const key of ['hips','root','thigh.L','thigh.R','shin.L','shin.R','foot.L','foot.R'])if(!map[key])return;
 const pos=(n:N)=>[n.position.x,n.position.y,n.position.z];
 const quat=(n:N)=>[n.rotation.x,n.rotation.y,n.rotation.z,n.rotation.w];
 const add=(a:V,b:V)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
 const sub=(a:V,b:V)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
 const scale=(a:V,u:number)=>[a[0]*u,a[1]*u,a[2]*u];
 const mix=(a:V,b:V,u:number)=>add(scale(a,1-u),scale(b,u));
 const dot=(a:V,b:V)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 const unit=(a:V)=>scale(a,1/max(1e-12,hypot(...a)));
 const cross=(a:V,b:V)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const inv=(q:V)=>[-q[0],-q[1],-q[2],q[3]];
 const rot=(q:V,v:V)=>{const t=scale(cross(q,v),2);return add(v,add(scale(t,q[3]),cross(q,t)))};
 const mul=(a:V,b:V)=>add(add(scale(b,a[3]),scale(a,b[3])),cross(a,b)).concat(a[3]*b[3]-dot(a,b));
 const turn=(u:V,v:V)=>{
  const a=unit(u),b=unit(v),q=cross(a,b).concat(1+dot(a,b)),n=hypot(...q);
  return q.map(x=>x/n);
 };
 const qx=(a:number)=>[sin(a/2),0,0,cos(a/2)];
 const qy=(a:number)=>[0,sin(a/2),0,cos(a/2)];
 const blend=(a:V,b:V,t:number)=>{
  const sign=dot(a,b)+a[3]*b[3]<0?-1:1,c=a.map((v,k)=>v*(1-t)+b[k]*(sign*t)),length=hypot(...c);
  return c.map(v=>v/length);
 };
 const direction=lead?lead.model-Math.PI+atan2(1.710,2.431):up?atan2(path[8][0]-path[2][0],path[8][2]-path[2][2]):atan2(path[7][0]-path[1][0],path[7][2]-path[1][2]);
 const model=direction-(up?PI:0)-atan2(1.710,2.431),axis=qy(model-yaw);
 // Use the S4 origin and heading, even when the skycity parent is yawed.
 const origin=lead?add(rot(qy(-yaw),sub(Array.from(path[path.length-1]),Array.from(world))),rot(axis,[-2.613,2.993,-3.6465])):
  rot(qy(-yaw),sub(Array.from(path[up?9:0]),Array.from(world)));
 const contact=(k:number)=>{
  const sign=k%2===0?1:-1;
  let x:number,y:number,z:number;
  if(up){
   // Reverse the path, not the bones. The uphill toe points to -Z,
   // so the ankle rests farther from the back of each tread.
   if(k>=18){
    x=sign>0 ? .119:.276;z=sign>0?-5.386:-5.442;y=2.969;
   }else if(k<=0){
    x=2.752-sign*.062;z=-1.766+sign*.013;y=-.0085;
   }else{
    const n=Math.floor((17-k)*.5),row=steps[n];
    z=row[k%2?0:1]+.132+sign*.003;
    x=.195+.703*(z+5.4)-sign*.060;
    y=(k%2?row[2]:(8-n)/3+.010)+.0015;
   }
  }else if(k<=0){
   x=sign>0 ? .264:.109;z=sign>0?-5.476:-5.393;y=2.9695;
  }else{
   const n=Math.floor((min(k,18)-1)*.5),row=steps[n];
   z=row[k%2?0:1]+.069;
   x=.195+.703*(z+5.4)+sign*.060;
   y=k%2?row[2]:n===8?-.010:(8-n)/3+.010;
   y+=.0015;
  }
  // Slight baked tilt of the limestone under the moving sky island.
  return add(origin,rot(axis,[x+.00254*y-.2,y-.00254*x-.00226*z-2.98,z+.00226*y+5.4]));
 };
 const hip=map.hips,rq=quat(map.root),hq=mul(rq,quat(hip));
 const hbase=add(pos(map.root),rot(rq,pos(hip)));
 const shift=1-tail;
 const centre=hbase.slice();
 centre[0]*=1-.45*shift;
 centre[2]=-.035*shift+centre[2]*tail;
 const mid=(k:number)=>{
  const sign=k%2?-1:1;
  if(!k&&!up)return [0,0,0];
  if(up)return add(contact(k),rot(axis,[sign*.060,0,-sign*.003]));
  return add(contact(k),rot(axis,[-sign*.060,0,0]));
 };
 const rail=mix(mid(i),mid(min(18,i+1)),f);
 if(i===18&&!up){
  const follow=rot(axis,[.39*f,0,.275*f]);rail[0]+=follow[0];rail[2]+=follow[2];
 }
 const rampIn=up?1:ease(p/.86)*(i===18?1-ease(f/.59):1);
 centre[0]+=shift*rampIn*rail[0];centre[2]+=shift*rampIn*(rail[2]+.011+(up ? .057*ease(p-18):0));
 // Keep the torso moving while the first boot plants on the paving.
 if(lead)centre[2]-=.77*(lead.length-s)*shift;
 const level=contact(i)[1],landing=i===18?level:contact(i+1)[1];
 // Follow the load-bearing tread. Ascent first loads the upper knee,
 // descent lowers the pelvis onto the new leg before unweighting the old.
 const walking=level+(landing-level)*f+(up?
  .867+.025*sin(PI*f)**2+.164*(1-ease(p))+.169*ease(p-18):
  1.045+.012*sin(2*PI*f));
 centre[1]=walking*shift+centre[1]*tail;
 if(up&&tail&&!lead)for(let j=0;j<3;j++)centre[j]+=origin[j]*tail;
 const plan=[];
 // These are the existing leg bone suffixes, not anatomical hand names.
 for(const left of [true,false]){
  const side=left?-1:1,tag=left?'.L':'.R';
  const thigh=map['thigh'+tag],shin=map['shin'+tag],foot=map['foot'+tag];
  const tq=mul(hq,quat(thigh)),sq=mul(tq,quat(shin)),fq=mul(sq,quat(foot));
  const upper=rot(tq,pos(shin)),lower=rot(sq,pos(foot)),top=rot(hq,pos(thigh));
  const a=hypot(...upper),b=hypot(...lower);
  if(Math.abs(a-.55573)>.001||Math.abs(b-.42141)>.001)return;
  const support=(i%2===1)===left;
  const ready=contact(i),old=contact(i-1),next=contact(i+1);
  let base=ready,roll=i===18?0:.423*ease((f-.435)/.535);
  if(up){
   roll=i===18?0:.368*ease((f-.48)/.50);
   if(!support){
    const lift=ease(f/.273),step=i?ease((f-.257)/.306):ease((f-.1)/.27);
    const reach=ease((f-.184)/.794);
    base=mix(old,next,reach);
    base[1]=old[1]+(ready[1]-old[1])*lift+(next[1]-ready[1])*step+.020*sin(PI*f)**2;
    roll=(i ? .368+.082*ease(f/.225):.347*ease(f/.32))*(1-ease((f-.62)/.345));
   }
  }else if(!support){
   if(i===18){
    const exitPos=rot(axis,[.375,0,.334]);next[0]+=exitPos[0];next[2]+=exitPos[2];
   }
   base=mix(old,next,ease(f/(i&&i<18 ? .785:.88)));
   if(i===18)base[0]-=.109*sin(PI*f)**2;
   const first=i===18?ease((f-.427)/.365):i?ease((f-.232)/.354):0;
   const second=i===18?0:i?ease((f-.637)/.331):ease((f-.63)/.37);
   base[1]=old[1]-(old[1]-ready[1])*first-((i?ready:old)[1]-next[1])*second+.014*sin(PI*f)**2;
   roll=(i ? .423:.16*ease(f/.45))*(1-ease((f-.31)/.484));
  }
  const heading=direction+side*.09-yaw-(up&&side>0 ? .139*ease(p-17):0);
  // Roll about the sole outline. The descent peaks at 24.2 degrees.
  const c=cos(roll),z=sin(roll);
  const height=max(.081346*c+.125*z,.079846*c+.129*z,.077346*c+.1315*z);
  const push=(.126*(1-c)+.079*z)*(support?1:1-ease(f/.75));
  const aim=add(base,[sin(heading)*push,height,cos(heading)*push]);
  const raw=add(add(hbase,top),add(upper,lower));
  const plant=lead&&left?ease((lead.length-s-.154)/.181):tail;
  const target=mix(aim,up&&!lead?add(raw,origin):raw,plant);
  const shoe=blend(mul(qy(heading),qx(2.034443936+roll)),fq,plant);
  const line=sub(target,add(centre,top)),span=a+b-.006*shift;
  const ceiling=target[1]-top[1]+sqrt(max(.001,span*span-line[0]*line[0]-line[2]*line[2]));
  const overlap=up?max(0,.026-Math.abs(centre[1]-ceiling)):0;
  centre[1]=min(centre[1],ceiling)-overlap*overlap/.104;
  plan.push({thigh,shin,foot,tq,sq,upper,lower,top,a,b,target,shoe,side});
 }
 const output:{n:N,q:V}[]=[];
 let fore=0,near=0,far=0;
 for(const {thigh,shin,foot,tq,sq,upper,lower,top,a,b,target,shoe,side} of plan){
  const start=add(centre,top),line=sub(target,start),d=hypot(...line),dir=unit(line);
  if(d>=a+b||d<=Math.abs(a-b))return;
  const old=unit(sub(upper,scale(dir,dot(upper,dir))));
  const pole=mix([side*.073,0,1],old,tail);
  const bend=unit(sub(pole,scale(dir,dot(pole,dir))));
  const u=(d*d+a*a-b*b)/(2*d),v=sqrt(max(0,a*a-u*u));
  const knee=add(scale(dir,u),scale(bend,v));
  fore=max(fore,knee[2]);
  if(side<0)near=knee[2];else far=knee[2];
  const th=mul(turn(upper,knee),tq),sh=mul(turn(lower,sub(line,knee)),sq);
  output.push({n:thigh,q:mul(inv(hq),th)},{n:shin,q:mul(inv(th),sh)},{n:foot,q:mul(inv(sh),shoe)});
 }
 // Keep the drape through the continuous approach. A cold start still fades in.
 const release=(up&&(!arc||arc[9]>5.32)?shift:ease((p+.03)/.40))*(i===18?1-ease((f-.51)/.49):1);
 // Drive the hanging front panel from its rest axis in the pelvis frame.
 // Compounding the walk clip and its two mid bones pushes the apron outward.
 const positions:{n:N,v:V}[]=[];
 const panel=(key:string,rest:V,angle:number,fall:number,flair=0)=>{
  const upper=map[key],low=map[key+'.low'];
  if(!upper||!low)return;
  const desired=mul(mul(qx(-angle),[0,0,sin(flair/2),cos(flair/2)]),rest);
  const drape=mul(inv(hq),desired);
  const post=mul(inv(desired),mul(qx(fall),desired));
  output.push({n:upper,q:blend(quat(upper),drape,release)},{n:low,q:blend(quat(low),post,release)});
  const drop=key==='skirt.front' ? .026+.018*bend:.013;
  const q=rot(inv(mul(hq,blend(quat(upper),drape,release))),[0,-drop*release,0]);
  positions.push({n:low,v:add(pos(low),q)});
  for(const mid of [map[key+'.mid'],map[key+'.low.mid']]){
   if(mid)output.push({n:mid,q:blend(quat(mid),[0,0,0,1],release)});
  }
 };
 const bend=ease((fore-.145)/.165);
 const rise=up ? .158+.166*bend:.157+.073*bend+.033*ease((fore-.265)/.055);
 const load=(far-near)*.52;
 panel('skirt.front',[.99238,0,0,.12322],rise,up?-.076-.101*bend:-.086-.056*bend,up?0:load);
 panel('skirt.back',[.99238,0,0,-.12322],up?-.196:-.135,-.018);
 panel('skirt.left',[.98482,-.12228,-.12228,-.01518],up ? .08+.211*ease((near-.179)/.134):.139+.197*bend,.054,-.094);
 panel('skirt.right',[.98482,.12228,.12228,-.01518],up ? .08+.211*ease((far-.179)/.134):.139+.197*bend,.054,.094);
 const spine=map.spine;
 if(spine){
  const sway=.009*sin(PI*p)*release;
  const turn=qy((-.052+.026*cos(PI*p))*release);
  const lean=qx(((up ? .128:.164)+.011*sin(2*PI*p))*release);
  const trunk=mul(turn,mul(lean,[0,0,sin(sway),cos(sway)]));
  output.push({n:spine,q:mul(inv(hq),mul(trunk,mul(hq,quat(spine))))});
 }
 if(output.some(({q})=>!(Math.abs(hypot(...q)-1)<1e-4)))return;
 if(positions.some(({v})=>!v.every(Number.isFinite)))return;
 const offset=rot(inv(rq),sub(centre,pos(map.root)));
 hip.setPosition(offset[0],offset[1],offset[2]);
 for(const {n,v} of positions)n.setPosition(v[0],v[1],v[2]);
 for(const {n,q} of output)n.setRotation(q[0],q[1],q[2],q[3]);
}
