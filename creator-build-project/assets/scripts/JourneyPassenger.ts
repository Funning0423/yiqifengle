/** Target: assets/scripts/JourneyPassenger.ts. A guest owns a single V12 instance.
 * The parent supplies the cabin transform and the only journey clock. Distances
 * used by the motion curves and the sole solver stay in unscaled actor metres.
 */
import {Node,Prefab,SkeletalAnimation,MeshRenderer,Mat4,gfx,instantiate,isValid} from 'cc';
import {fitTraveler} from './world-r2/TravelerPortrait';
import {CLIP_ROLES as C, MotionClock, MorphDriver, SoleContactSolver, YawFollower,
  CROSSFADE_S, DEFAULT_NATIVE_SPEED, MIN_CRUISE_M, WALK_YAW_LOOKAHEAD_M,
  parseAnimMeta, chooseTurn, wrapAngle, piecewise, planWalk, stopCandidates,
  stopLateralAt, walkDistanceAt, morphWeights, morphPlanNeedsSeatDrive} from './CharacterMotion';
import type {ClipInfo,Joint,Plan,WalkPlan} from './CharacterMotion';

type Point=readonly [number,number,number];
type MutablePoint=[number,number,number];
type Rig=ClipInfo & {
  readonly blend:boolean;
  readonly joints:readonly Joint[];
  apply(plan:Plan):void;
  evalStatus(clip:string):{state:boolean;clipEval:boolean|null;baked:boolean};
  dispose():void;
};
export type PassengerFit={root:Point;scale:number;floorY:number;time?:number};
export type PassengerDeps={
  prefab:Prefab|null;
  animMeta:any;
  rig:(animation:SkeletalAnimation)=>Rig;
  plant:(joints:readonly Joint[],time:number,chair:{rising:true;x:number;y:number;z:number})=>void;
};
const V12='21180072b0ad2bef4b6dfcac2016e7f0560b989a2a640f464a34112bd719322f';
const UP_TRAVEL=.4936698616315587; // CharacterReference standingRoot - seatedRoot, rotated into character space.
const leases=new WeakSet<Node>();
const validPoint=(v:Point)=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite);
const distance=(a:Point,b:Point)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const lerp=(a:Point,b:Point,t:number):MutablePoint=>[
  a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
function original(){
  const w=globalThis as any;
  // CharacterMotion writes to the main actor's global trace arrays in the
  // dedicated fitting harness. Never seed them with an unrelated passenger.
  return w.__windApricot!==true&&w.__characterMotionEvidence!==true&&
    w.__characterCandidateIdentity?.glbSHA256===V12;
}

/** Keep the authored start, both stop variants and the actual heel-strike
 * phase. The last waypoint is a stop limit. When necessary land a little
 * earlier on the same straight, never before the penultimate waypoint.
 * No speed-up of an arbitrary linear root to cover an impossible distance.
 */
function route(clock:MotionClock,rig:Rig,points:Point[],maxTrim:number){
  const cumulative=[0];
  for(let i=1;i<points.length;i++)cumulative.push(cumulative[i-1]+distance(points[i-1],points[i]));
  const L=cumulative[cumulative.length-1];
  if(!(L>0))return null;
  const at=(s:number):MutablePoint=>{
    let i=1;
    while(i<points.length-1&&s>cumulative[i])i++;
    return lerp(points[i-1],points[i],(Math.max(0,Math.min(s,L))-cumulative[i-1])/(cumulative[i]-cumulative[i-1]));
  };
  const m=clock.meta(C.walkStart),f=m?.root?.forward;
  if(!f?.length)return null;
  const start={clip:C.walkStart,forward:f,at:m?.handoff?.at??rig.duration(C.walkStart)-CROSSFADE_S,
    nextTime:m?.handoff?.nextTime??0,crossfade:m?.handoff?.crossfade??CROSSFADE_S};
  const stops=stopCandidates(rig,clock.cfg),cycle=rig.duration(C.walk);
  const native=clock.meta(C.walk)?.nativeSpeed||DEFAULT_NATIVE_SPEED;
  const startM=piecewise(f,start.at)-f[0][1];
  const lower=Math.max(L-maxTrim,cumulative[cumulative.length-2]);
  const lengths=[L];
  for(const stop of stops){
    // Exact heel-strike distances repeat at nativeSpeed * cycle. Include the
    // acceptable side of the existing planner's warp band near a terminal.
    const first=startM+stop.S+(stop.entryTime-start.nextTime)*native;
    const k=Math.floor((L-first)/(native*cycle));
    const exact=first+k*cycle*native;
    if(exact>=lower&&exact<L-1e-6)lengths.push(exact);
  }
  if(lower>0&&lower<L-1e-6)lengths.push(lower);
  for(const length of lengths.sort((a,b)=>b-a)){
    for(const stop of stops){
      const cruise=length-startM-stop.S;
      if(cruise<MIN_CRUISE_M-.04)continue;
      for(const speed of [Math.max(.75*native,Math.min(1.2*native,.8)),native]){
        const D=start.at/Math.max(1,speed/native)+cruise/speed+stop.T;
        const plan=planWalk({L:length,D,start,stops,walkCycle:cycle,native,phase0:null,v0:null});
        if(!plan.start||!plan.stop)continue;
        return {at,plan,trim:L-length};
      }
    }
  }
  return null;
}

/** One clock for all the poses. Split at each authored boundary, even when
 * the frame straddles a handoff, so walk_loop cannot consume a stop step.
 */
function stride(clock:MotionClock,plan:WalkPlan,a:number,b:number){
  const st=plan.start!,sp=plan.stop!;
  if(a<st.T){
    const t=Math.min(st.T,b);
    clock.tick(t-a,walkDistanceAt(plan,t)-walkDistanceAt(plan,a),0);
    if(t<st.T)return;
    clock.play(C.walk,true,{fade:st.crossfade,time:st.nextTime});
    clock.setRate(plan.rate);a=t;
  }
  if(a<sp.tEntry){
    const t=Math.min(sp.tEntry,b);
    const ds=walkDistanceAt(plan,t)-walkDistanceAt(plan,a);
    let snap:number|undefined;
    if(t===sp.tEntry&&clock.base){
      const base=clock.base,guess=base.abs+ds/base.nativeSpeed*base.rate;
      snap=sp.entryTime+Math.round((guess-sp.entryTime)/base.duration)*base.duration;
    }
    clock.tick(t-a,ds,0,snap);
    if(t<sp.tEntry)return;
    clock.play(sp.clip,false,{fade:sp.crossfade});
    clock.setRate(sp.rate);a=t;
  }
  if(b>a)clock.tick(b-a,null,0);
}

type Job={kind:'stand'|'turn'|'walk';t:number;duration:number;
  step:(a:number,b:number)=>void;resolve:(ok:boolean)=>void};

export function createPassenger(parent:Node,fit:PassengerFit,deps:PassengerDeps){
  if(!original()||!isValid(parent,true)||!parent.activeInHierarchy||!parent.scene||
     !fit||!validPoint(fit.root)||!(fit.scale>.72&&fit.scale<1.325)||!Number.isFinite(fit.floorY)||
     !deps?.prefab||!isValid(deps.prefab,true)||!deps.animMeta?.sole_contact)return null;
  const scene=parent.scene;
  if(leases.has(scene))return null;
  const anchor=new Node('Wind·缆车乘客'),body=new Node('Wind·乘客行走');
  const base:Point=[...fit.root],s=fit.scale,floor=fit.floorY;
  const level=(floor+.001-base[1])/s;
  const intoCabin=(p:Point):MutablePoint=>[base[0]+s*p[0],base[1]+s*p[1],base[2]+s*p[2]];
  let pose:Rig|null=null,closed=false,job:Job|null=null;
  let why='',standing=false;
  function release(){
    if(closed)return;
    closed=true;leases.delete(scene);
    const pending=job;job=null;pending?.resolve(false);
    try{pose?.dispose();}catch{/* node teardown can precede a cancelled ride */}
    pose=null;
  }
  function dispose(){
    if(closed)return;
    release();
    if(isValid(anchor,true)){anchor.active=false;anchor.destroy();}
  }
  function abort(error:unknown){
    why=String(error);dispose();
    console.warn('[Wind passenger]',why);
    return false;
  }
  try{
    leases.add(scene);
    anchor.once(Node.EventType.NODE_DESTROYED,release);
    anchor.layer=body.layer=parent.layer;
    anchor.setPosition(...base);anchor.setScale(s,s,s);
    anchor.addChild(body);body.setRotationFromEuler(0,90,0);
    const visual=instantiate(deps.prefab);
    visual.name='Wind·V12';
    visual.setPosition(0,0,0);visual.setRotationFromEuler(0,0,0);visual.setScale(1,1,1);
    body.addChild(visual);
    const nodes=[visual];
    for(let i=0;i<nodes.length;i++){nodes[i].layer=parent.layer;nodes.push(...nodes[i].children);}
    const parts=visual.getComponentsInChildren(SkeletalAnimation);
    const driver=parts.find(a=>a.clips.some(c=>c?.name===C.sitHold));
    if(!driver)throw Error('missing passenger skeleton');
    for(const a of parts){
      a.playOnLoad=false;a.useBakedAnimation=false;
      // Shared clips are read-only. The room must have prepared direct TRS
      // already. Do not let AnimRig repair a globally shared clip here.
      if(a.clips.some(c=>c?.enableTrsBlending===true))throw Error('unprepared TRS clips');
    }
    parent.addChild(anchor);
    for(const a of parts)a.stop();
    fitTraveler(visual,true);
    const rig=deps.rig(driver);pose=rig;
    if(!rig.blend)throw Error('passenger needs manual sampling');
    for(const name of [C.sitHold,C.standUp,C.idle,C.turn90R,C.walkStart,C.walk,C.stopL,C.stopR]){
      if(!rig.has(name))throw Error('missing clip '+name);
      const test=rig.evalStatus(name);
      if(!test.state||test.baked||test.clipEval===false)throw Error('inactive sampler '+name);
    }
    const renderers=visual.getComponentsInChildren(MeshRenderer);
    const find=(name:string)=>renderers.find(r=>r.node.name===name);
    const hat=find('脸颊与草帽')!;
    if(!hat?.mesh)throw Error('missing V12 crown');
    for(const name of ['短发','眼神','眉梢与微笑','TravelerHand.L','TravelerHand.R','向日葵色 · 连肩衣袖',
      '皮靴沿条.L','皮靴沿条.R'])if(!find(name))throw Error('incomplete V12 '+name);
    const clock=new MotionClock(parseAnimMeta(deps.animMeta),rig);
    const morphs=clock.cfg.morphMeshes.map(b=>{
      const m=new MorphDriver(b.mesh,b.targets);
      if(m.bind(renderers)!=='ok')throw Error('unbound '+m.mesh+' '+m.reason);
      return m;
    });
    const weights:{[name:string]:number}={};
    const soles=new SoleContactSolver(deps.animMeta.sole_contact),yaw=new YawFollower();
    yaw.reset(Math.PI/2);
    let p:MutablePoint=[0,0,0],lastWalk:{duration:number;end:Point;trim:number;stop:string}|null=null;
    function sample(dt:number){
      const plan=clock.plan(),clip=plan.base!.clip,rising=clip===C.standUp;
      if(rising&&plan.out?.clip===C.sitHold){
        plan.out.controllerOffset=[0,-p[1],-p[0]];
        plan.out.preserveIncomingLowerBody=true;
      }
      body.setPosition(...p);body.setRotationFromEuler(0,yaw.yaw*180/Math.PI,0);
      rig.apply(plan);
      if(rising)deps.plant(rig.joints,plan.base!.time,{rising:true,x:0,y:level-p[1],z:UP_TRAVEL-p[0]});
      // Retain foot anchors across the step-to-idle blend. Never let the
      // sky, lawn or cabin threshold query retarget these private soles.
      const support=!rising&&clip!==C.sitHold&&(clip!==C.idle||soles.hasContacts());
      soles.apply(rig.joints,p,yaw.yaw,support,dt,plan);
      morphWeights(clock.cfg,plan,0,weights);
      const seat=morphPlanNeedsSeatDrive(plan);
      for(const m of morphs){
        if(seat||m.mesh==='LOD0_G2_APRON'&&weights.task21_walk_layer_gap>0)
          m.apply(weights,undefined,clip===C.sitHold&&!plan.out);
        else if(m.gpuGateOn)m.hardUnload();
        if(m.status!=='ok')throw Error('lost '+m.mesh+' '+m.reason);
      }
    }
    clock.play(C.sitHold,true,{fade:0,time:Number.isFinite(fit.time)?fit.time:0});
    sample(0);

    function run(kind:Job['kind'],duration:number,step:Job['step']){
      if(closed||job||!(duration>0&&Number.isFinite(duration)))return Promise.resolve(false);
      why='';
      // Finish the actual clip, then let the idle blend finish before a
      // caller can replace it with the next motion on the same frame.
      const settle=(a:number,b:number)=>{
        if(a<duration)step(a,Math.min(b,duration));
        if(a<duration&&b>=duration)clock.play(C.idle,true);
        if(b>duration)clock.tick(b-Math.max(a,duration),null,0);
      };
      return new Promise<boolean>(resolve=>{job={kind,duration:duration+CROSSFADE_S,step:settle,resolve,t:0};});
    }
    function stand(){
      if(closed||standing||job)return Promise.resolve(false);
      const duration=rig.duration(C.standUp);
      clock.play(C.standUp,false);
      return run('stand',duration,(a,b)=>{
        clock.tick(b-a,null,0);
        const u=b/duration;
        p=[UP_TRAVEL*u,level*u,0];
      });
    }
    function turn(cabinYawRad:number){
      if(closed||!standing||job||!Number.isFinite(cabinYawRad))return Promise.resolve(false);
      const from=yaw.yaw,delta=wrapAngle(cabinYawRad-from);
      if(Math.abs(delta)<.001)return Promise.resolve(true);
      const {role}=chooseTurn(rig,clock.cfg,delta,null);
      if(role!==C.turn90R&&role!==C.turn90L){why='no quarter-turn clip for heading';return Promise.resolve(false);}
      const duration=rig.duration(role);
      clock.play(role,false);
      return run('turn',duration,(a,b)=>{
        clock.tick(b-a,null,0);
        yaw.reset(from+delta*(b/duration));
      });
    }
    function walk(path:readonly Point[],maxTrimM=.32){
      if(closed||!standing||job||!Array.isArray(path)||!Number.isFinite(maxTrimM)||maxTrimM<0)return Promise.resolve(false);
      const points:Point[]=[p];
      for(const point of path){
        if(!validPoint(point))return Promise.resolve(false);
        const q:Point=[(point[0]-base[0])/s,(point[1]+.001-base[1])/s,(point[2]-base[2])/s];
        if(distance(q,points[points.length-1])>1e-5)points.push(q);
      }
      const r=route(clock,rig,points,maxTrimM/s);
      if(!r){why='insufficient stride or missing stop phase';return Promise.resolve(false);}
      const {plan,at}=r,st=plan.start!,sp=plan.stop!,first=at(WALK_YAW_LOOKAHEAD_M);
      if(Math.abs(wrapAngle(Math.atan2(first[0]-p[0],first[2]-p[2])-yaw.yaw))>Math.PI/4){
        why='turn before leaving the seat';return Promise.resolve(false);
      }
      const duration=Math.max(plan.D,sp.tEntry+rig.duration(sp.clip)/sp.rate);
      lastWalk={duration,end:intoCabin(at(plan.L)),trim:r.trim*s,stop:sp.clip};
      clock.play(st.clip,false);clock.setRate(st.rate);
      return run('walk',duration,(a,b)=>{
        stride(clock,plan,a,b);
        const d=walkDistanceAt(plan,b),q=at(d);
        if(d<plan.L-1e-5){
          const look=at(d+WALK_YAW_LOOKAHEAD_M);
          yaw.step(Math.atan2(look[0]-q[0],look[2]-q[2]),b-a);
        }
        if(b>=sp.tEntry){
          const side=stopLateralAt(sp.lateral,sp.forward,(b-sp.tEntry)*sp.rate);
          q[0]+=Math.cos(yaw.yaw)*side;q[2]-=Math.sin(yaw.yaw)*side;
        }
        p=q;
      });
    }
    function advance(seconds:number){
      if(closed)return false;
      if(!isValid(anchor,true)||!isValid(parent,true)||parent.scene!==scene||anchor.parent!==parent||
         !isValid(visual,true)||!original()){dispose();return false;}
      if(!anchor.activeInHierarchy||!(seconds>0&&Number.isFinite(seconds)))return true;
      try{
        let left=Math.min(.25,seconds);
        while(left>1e-9){
          const j=job;
          if(!j){clock.tick(left,null,0);sample(left);break;}
          const a=j.t,b=Math.min(j.duration,a+Math.min(1/120,left));
          j.t=b;j.step(a,b);sample(b-a);left-=b-a;
          if(b>=j.duration){
            standing=true;job=null;j.resolve(true);
          }
        }
        return true;
      }catch(e){return abort(e);}
    }
    // Diagnostic only. Project the actual crown mesh into vehicle space
    // after the portrait callback. A high-water mark is not a collision test.
    let vertices:ArrayLike<number>|null=null;
    function snapshot(){
      const phase=clock.phase();
      let hatTopY:number|null=null;
      if(!closed&&isValid(hat,true)&&hat.mesh&&isValid(parent,true)){
        if(!vertices)vertices=hat.mesh.readAttribute(0,gfx.AttributeName.ATTR_POSITION);
        if(vertices?.length){
          const m=new Mat4();Mat4.invert(m,parent.worldMatrix);Mat4.multiply(m,m,hat.node.worldMatrix);
          let top=-Infinity;
          for(let i=0;i+2<vertices.length;i+=3)
            top=Math.max(top,m.m01*vertices[i]+m.m05*vertices[i+1]+m.m09*vertices[i+2]+m.m13);
          if(Number.isFinite(top))hatTopY=top;
        }
      }
      return {closed,reason:why,action:job?.kind??(standing?'idle':'seated'),elapsed:job?.t??0,duration:job?.duration??0,
        clip:phase?.clip,time:phase?.time,root:intoCabin(p),yawRad:yaw.yaw,hatTopY,
        heightOverFloor:hatTopY===null?null:hatTopY-floor,walk:lastWalk};
    }
    return {root:anchor,advance,stand,turn,walk,dispose,snapshot};
  }catch(e){abort(e);return null;}
}
