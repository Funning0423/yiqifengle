const bootEdge=[
 [-.0515,0,.07735],[-.0476,.0135,.07735],[-.047,0,.08135],[-.0462,.013,.07985],[-.0364,.0249,.07735],[-.018,.0314,.07985],[-.03323,.02263,.08135],[0,.0352,.08135],[.06416,.02928,.08135],
 [.09509,.02597,.08135],[.1168,.01497,.08135],[.125,0,.08135],[.129,0,.07985],[.1315,0,.07735]
];
type DeckJoint={name:string,node:{position:{x:number,y:number,z:number},rotation:{x:number,y:number,z:number,w:number},scale:{x:number,y:number,z:number},setScale:(x:number,y:number,z:number)=>void,setPosition:(x:number,y:number,z:number)=>void,setRotation:(x:number,y:number,z:number,w:number)=>void}};
// Both ends use the moored hull frame. During sail, turns, boarding
// another vehicle or sitting the ordinary character solver is untouched.
type Passage={up:boolean,yaw:number,seat:readonly number[],lead?:number};
export function fitSailSteps(joints:readonly DeckJoint[],passage:Passage,d:number,yaw:number,world:readonly number[]){
 const exit=passage.up&&passage.lead?d-passage.lead:-1;
 if(exit<.61)fitRail(joints,passage,d,yaw,world,exit);
 if(!(exit>.409&&exit<7.36))return;
 // Only A6 owns a positive lead on the meadow side. The timber overlay
 // is 9 mm above the authored route. The first 0.61 m are a crossfade
 // with the support of the gangway. The lane turns uphill at 7.226 m.
 const ease=(t:number)=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t);};
 const lift=.009*ease((exit-.409)/.201)*ease((7.36-exit)/.1336);
 // Applied after this frame's support solve to the sampled rig root,
 // never to the controller or the frozen landing anchor.
 const root=joints.find(j=>j.name==='root')?.node;
 if(!root)return;
 const v=root.position;
 root.setPosition(v.x,v.y+lift,v.z);
}
function fitRail(joints:readonly DeckJoint[],passage:Passage,d:number,yaw:number,world:readonly number[],exit:number){
 if(!(d>=0&&d<(exit>=0?2.51:2.38))||!Number.isFinite(yaw)||!Number.isFinite(passage.yaw)||passage.seat.length!==3)return;
 const {sin,cos,PI,min,max,hypot,sqrt}=Math;
 const ease=(x:number)=>{const t=max(0,min(1,x));return t*t*(3-2*t)};
 const up=passage.up;
 type N=DeckJoint['node'];type V=number[];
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
 const offsetYaw=passage.yaw-yaw,axis=qy(offsetYaw);
 const seat=rot(qy(-yaw),sub(Array.from(passage.seat),Array.from(world)));
 const origin=add(seat,rot(axis,[0,-.06,.55]));
 if(!origin.every(Number.isFinite)||Math.abs(origin[1])>1.06||hypot(...origin)>1.98)return;
 // Distance from the existing final/first controller mark. A last small
 // placement happens on the floor before handing back to the stop solver.
 const h=up?d/.339:(d-.202)/.271;
 const p=up?h:d<.202?5-d/.202:4-h;
 const i=Math.floor(p),f=p-i;
 const tail=ease((d-1.052)/.361);

 // Lower ash tread, cap over the old thwart tie, gunwale and hinged bridge.
 // Plan each sole in hull space, then solve the unchanged two bone chains.
 const step=(index:number)=>{
  const k=up?index:4-index,left=index%2!==0;
  const side=left?-1:1;
  let x=0,y=0,z=.15-side*.077,angle=PI*.5;
  if(k<=0){
   y=.0625;
   if(up){x=left?-.086:.068;z=left?-.088:-.021;angle=0;}
   else{x=left? .081:.015;z=left?-.261:.093;angle=PI-.238;}
  }else{
   const centre=k===1? .253:k===2? .468:k===3? .694:.694+(k-3)*.272;
   x=(up?centre:-centre)-.04;
   y=k===1? .305:k===2? .555:k===3? .602:.602+(k-3)*(up?-.105:.066);
   if(k>=4)angle+=up? .02:-.02;
  }
  return {base:add(origin,rot(axis,[x,y,z])),yaw:angle+offsetYaw};
 };
 const hip=map.hips,rq=quat(map.root),hq=mul(rq,quat(hip));
 const hbase=add(pos(map.root),rot(rq,pos(hip)));
 const shift=1-tail;
 const poleFade=max(tail,ease((.119-d)/.112));
 const s0=step(i),s1=step(i+1);
 const level=s0.base[1]+(s1.base[1]-s0.base[1])*f;
 const pelvis=mix(s0.base,s1.base,f);
 // Stay between the two foot tracks; the ankle lies just behind the
 // middle of a boot, and the pelvis behind the direction of travel.
 const across=-.045*(i%2!==0?1:-1)*(1-2*f);
 const path=add(pelvis,rot(axis,[up? .018-.089*(1-ease(p/1.05)):.019,0,across]));
 const centre=mix(path,hbase,tail);
 // Guide the weight through the turn independently of the final toe arc.
 if(d<.453){
  const f=ease((.453-d)/.21);
  const path=up?[.005+.21*ease(d/.36),0,-.014+.194*ease(d/.34)]:
    [-.025+.033*ease(d/.19)-.267*ease((d-.164)/.315),0,-.046+.21*ease(d/.355)];
  const guide=add(origin,rot(axis,path));
  centre[0]+=(guide[0]-centre[0])*f;centre[2]+=(guide[2]-centre[2])*f;
 }
 centre[1]=up?origin[1]+1.103-.020*sin(PI*f)**2+.25*ease((p-.883)/1.14)+.228*ease((p-1.87)/1.26):
  level+1.016+.004*sin(2*PI*f)+.026*ease((.15-d)/.12);
 centre[1]=centre[1]*shift+hbase[1]*tail;
 if(!up){
  const blend=ease((.042-d)/.039);
  centre[0]+=blend*(hbase[0]-centre[0]);centre[2]+=blend*(hbase[2]-centre[2]);
  centre[1]+=blend*(hbase[1]-centre[1]);
 }
 const plan=[];
 // These are the existing leg bone suffixes, not anatomical hand names.
 for(const left of [true,false]){
  const side=left?-1:1,tag=left?'.L':'.R';
  const thigh=map['thigh'+tag],shin=map['shin'+tag],foot=map['foot'+tag];
  const tq=mul(hq,quat(thigh)),sq=mul(tq,quat(shin)),fq=mul(sq,quat(foot));
  const upper=rot(tq,pos(shin)),lower=rot(sq,pos(foot)),top=rot(hq,pos(thigh));
  const a=hypot(...upper),b=hypot(...lower);
  if(Math.abs(a-.55573)>.001||Math.abs(b-.42141)>.001)return;
  const support=(i%2!==0)===left;
  const old=step(i-1),next=step(i+1);
  const a0=up? .339:.276;
  let base=s0.base,heading=s0.yaw,roll=a0*ease((f-.47)/.52);
  const first=up&&i===0;
  if(!support){
   const u=up?ease((f-.257)/.735):ease(f/.727);
   base=mix(old.base,next.base,u);
   if(up){
    const height=next.base[1]-old.base[1];
    base[1]=i>=3?old.base[1]+(s0.base[1]-old.base[1])*ease(f/.47)+(next.base[1]-s0.base[1])*ease((f-.56)/.41)+.024*sin(PI*f)**2:
     old.base[1]+height*ease(f/(first? .56:i===1? .609:.546))+.017*sin(PI*f)**2;
   }else{
    base[1]=old.base[1]+(s0.base[1]-old.base[1])*ease((f-(i===4? .345:.208))/(i===4? .57:.52))+
     (next.base[1]-s0.base[1])*ease((f-.544)/.44)+.019*sin(PI*f)**2;
   }
   const v=ease((f-.2)/.60);
   heading=old.yaw+(next.yaw-old.yaw)*v;
   roll=(first? .302*ease(f/.22):a0)*(1-ease((f-(up? .61:.33))/(up? .35:.46)));
  }
  const pitch=up? .279253:.401426;
  const bridge=ease((d-.922)/.266);
  roll+=bridge*(pitch-roll);
  const c=cos(roll),z=sin(roll);
  const height=max(.081346*c+.125*z,.079846*c+.129*z,.077346*c+.1315*z);
  const push=(.126*(1-c)+.079*z)*(support?1:1-ease(f/.69));
  const aim=add(base,[sin(heading)*push,height,cos(heading)*push]);
  const raw=add(add(hbase,top),add(upper,lower));
  const floorIn=up?0:ease((.055-d)/.052);
  const phase=max(tail,floorIn);
  const target=mix(aim,raw,phase);
  // Straddle the last square corner before the meadow turn. The left
  // heel settles on the jetty while the right toe clears the trailing edge.
  if(up&&d>1.25){
   const x=left? .061*ease((d-1.26)/.21)*ease((1.88-d)/.11):0;
   const z=left?0:-.059*ease((d-1.65)/.17)*ease((1.879-d)/.048);
   const shift=rot(axis,[x,0,z]);target[0]+=shift[0];target[2]+=shift[2];
  }
  let shoe=blend(mul(qy(heading),qx(2.034443936+roll)),fq,phase);
  if(exit>=0&&left){
   // Retain the same heel during the turn, then carry the toe beyond
   // the bridge's projecting corner before blending to the open walk.
   const w=ease(exit/.017)*ease((.502-exit)/.087);
   const arc=ease((exit-.13)/.201)*ease((.535-exit)/.204);
   const guide=rot(axis,[1.42+.037*ease((exit-.120)/.153)+.04*ease((exit-.284)/.161),
    .40135+.117*arc,.167+.191*ease((exit-.167)/.279)]);
   const facing=2.729-.985*ease((exit-.080)/.18)-.489*ease((exit-.215)/.26);
   const turn=mul(qy(facing+offsetYaw),qx(2.034443936+.445*arc));
   shoe=blend(shoe,turn,w);
   const to=add(origin,guide);
   for(let k=0;k<3;k++)target[k]+=w*(to[k]-target[k]);
  }
  if(d>.722){
   // Actual hinged gangway. The two slim cleats stand 18 mm proud.
   // At the rail a trailing toe can touch the wood before the heel does.
   const foot=rot(inv(axis),sub(target,origin)),fl=mul(inv(axis),shoe);
   const fore=rot(fl,[0,.89442719,-.44721360]),below=rot(fl,[0,.44721360,.89442719]),side=rot(fl,[1,0,0]);
   let fix=up&&left&&d>1.44?-.056*ease((d-1.456)/.09)*ease((1.848-d)/.12):0;
   for(const [z0,x0,y0] of bootEdge){
    for(const n of [-1,1]){
     const x=Math.abs(foot[0]+fore[0]*z0+side[0]*x0*n+below[0]*y0);
     const y=foot[1]+fore[1]*z0+side[1]*x0*n+below[1]*y0;
     if(x<.569||x>1.63)continue;
     const l=foot[2]+fore[2]*z0+side[2]*x0*n+below[2]*y0;
     const c=cos(pitch),s=(up?-1:1)*sin(pitch);
     const a=(x-.8+s*.015)/c;
     const rib=(e:number)=>ease((.045-Math.abs(a-e))/.022);
     const line=.585+s*a+.015*c+.019*max(rib(.17),rib(.40));
     const quay=up? .319:.733;
     const rim=up?1.3618:1.3291;
     const edge=ease((rim+(up? .016:.058)-x)/(up? .015:.057))*ease((.299-Math.abs(l-.15))/.048);
     const ground=x<=.797? .6:max(up?quay:.60+(quay-.60)*ease((x-.869)/.044),quay+(line-quay)*edge);
     fix=max(fix,(ground+.001-y)*ease((1.66-x)/.08));
    }
   }
   target[1]+=fix*ease((d-.722)/.115)*(exit>=0?ease((.61-exit)/.201):up?1:ease((2.36-d)/.189));
  }
  const line=sub(target,add(centre,top)),span=a+b-.006*max(shift,up?ease((d-1.28)/.23)*ease((1.86-d)/.19):0);
  const ceiling=target[1]-top[1]+sqrt(max(.001,span*span-line[0]*line[0]-line[2]*line[2]));
  const overlap=up?max(0,.039-Math.abs(centre[1]-ceiling)):0;
  centre[1]=min(centre[1],ceiling)-overlap*overlap/.156;
  plan.push({thigh,shin,foot,tq,sq,upper,lower,top,a,b,target,shoe,side});
 }
 const output:{n:N,q:V}[]=[];
 let fore=0,near=0,far=0;
 for(const {thigh,shin,foot,tq,sq,upper,lower,top,a,b,target,shoe,side} of plan){
  const start=add(centre,top),line=sub(target,start),d=hypot(...line),dir=unit(line);
  if(d>=a+b||d<=Math.abs(a-b))return;
  const old=unit(sub(upper,scale(dir,dot(upper,dir))));
  const pole=mix([side*.073,0,1],old,poleFade);
  const bend=unit(sub(pole,scale(dir,dot(pole,dir))));
  const u=(d*d+a*a-b*b)/(2*d),v=sqrt(max(0,a*a-u*u));
  const knee=add(scale(dir,u),scale(bend,v));
  fore=max(fore,knee[2]);
  if(side<0)near=knee[2];else far=knee[2];
  const th=mul(turn(upper,knee),tq),sh=mul(turn(lower,sub(line,knee)),sq);
  output.push({n:thigh,q:mul(inv(hq),th)},{n:shin,q:mul(inv(th),sh)},{n:foot,q:mul(inv(sh),shoe)});
 }
 const release=shift*ease(d/.149);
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
 const rise=up ? .158+.173*bend:.157+.084*bend+.04*ease((fore-.265)/.055);
 const load=(far-near)*.52;
 panel('skirt.front',[.99238,0,0,.12322],rise,up?-.076-.101*bend:-.086-.056*bend,up?0:load);
 // The trailing boot folds under the hem as it clears the first high
 // riser on the way out. Let the rear quarter swing with the heel,
 // then settle the side seam before the fingers swing down past it.
 const heel=up?ease((d-.316)/.182)*ease((.680-d)/.165):0;
 const edge=.067*heel*ease((.596-d)/.070);
 panel('skirt.back',[.99238,0,0,-.12322],up?-.196-.160*heel:-.135,-.018);
 panel('skirt.left',[.98482,-.12228,-.12228,-.01518],up ? .08+.211*ease((near-.179)/.134):.139+.197*bend,.054,-.094);
 panel('skirt.right',[.98482,.12228,.12228,-.01518],up ? .08+.211*ease((far-.179)/.134)-.132*heel:.139+.197*bend,.054,.094+edge);
 const spine=map.spine;
 if(spine){
  const sway=.009*sin(PI*p)*release;
  const turn=qy((-.052+.026*cos(PI*p))*release);
  const lean=qx(((up ? .128:.164)+.011*sin(2*PI*p))*release);
  const trunk=mul(turn,mul(lean,[0,0,sin(sway),cos(sway)]));
  output.push({n:spine,q:mul(inv(hq),mul(trunk,mul(hq,quat(spine))))});
  // Leave the wrists, grip poses and elbow flexion alone. Give each sleeve
  // a little room on the steps, before its fingers can brush through the
  // flared panel. Bone suffix .L is the traveler's anatomical right.
  const chest=map.chest;
  if(chest&&release>.0001){
   const parent=mul(trunk,mul(hq,mul(quat(spine),quat(chest))));
   const balance=(arm:N,angle:number)=>{
    if(!arm)return;
    const u=angle*release*.5;
    const outward=[0,0,sin(u),cos(u)];
    output.push({n:arm,q:mul(inv(parent),mul(outward,mul(parent,quat(arm))))});
   };
   const passing=ease((d-.40)/.134)*ease((.812-d)/.18);
   balance(map['upper_arm.L'],up?-.069:-.067-.032*passing);
   balance(map['upper_arm.R'],up? .069:.068);
  }
 }
 if(output.some(({q})=>!(Math.abs(hypot(...q)-1)<1e-4)))return;
 if(positions.some(({v})=>!v.every(Number.isFinite)))return;
 const offset=rot(inv(rq),sub(centre,pos(map.root)));
 hip.setPosition(offset[0],offset[1],offset[2]);
 for(const {n,v} of positions)n.setPosition(v[0],v[1],v[2]);
 for(const {n,q} of output)n.setRotation(q[0],q[1],q[2],q[3]);
 // Gather the hem over the first high port-side cap. Moving the low
 // joint upward on its own folds the seam inside out. Shorten along
 // the cloth grain from the waistband, leaving the attachment fixed.
 // AnimRig samples the rest scales anew before each walk pose.
 const gather=up? .162*ease((d-.015)/.15)*ease((.555-d)/.21):0;
 if(gather>0){
  const take=(panel:N,k:number)=>{
   if(!panel)return;
   const a=panel.scale;
   panel.setScale(a.x,a.y*(1-k),a.z);
  };
  take(map['skirt.right'],gather);
  take(map['skirt.front'],gather*.78);
 }
}
