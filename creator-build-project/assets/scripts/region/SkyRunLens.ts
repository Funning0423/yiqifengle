import {SKY_RAILS as R,SKY_JOINS as J} from './SkyFinaleRail';
import {mmDecode} from './SkyResumeLens';
import {SKY_FINALE_POSE_LOCAL as F} from './SkyFinaleShot';
import {planWalk} from './NodeWalker';
export type RailPose={position:number[];target:number[];fovVerticalDeg:number};
// Travel in the island frame. The measured rail is still the clock and
// supplies the final approach to the balloon. On foot, track from the open
// side of the arcade so that the statues and pillars pass behind her.
type Track=number[][];
const walk:Record<string,Track[]>={
 'S1>S2':[
  [[0,.66,4.12,35.57],[3.97,.21,4.22,31.43]],
  [[0,-3.41,3.78,26.08],[1.9,-4.72,3.73,24.45],[4.03,-6.34,3.63,23.17]]],
 'S2>S3':[
  [[0,-7.78,3.75,23.86],[1.21,-7.04,3.84,23.98],[2.89,-5.97,3.86,23.85],[4.10,-5.43,3.69,23.64]],
  [[0,3.23,3.32,16.12],[2.13,4.49,3.35,14.17],[4.02,5.79,3.44,12.71]]],
 'S3>S4':[
  [[0,5.79,3.44,12.71],[.97,6.51,3.38,12.06],[4.13,8.42,3.27,8.95]],
  [[0,5.46,3.44,.75],[2.13,4.68,3.61,-.08],[4.26,3.68,3.89,-1.3]]],
 'S4>S6':[
  [[0,1.35,3.84,.41],[2.15,2.55,3.76,1.97],[3.34,3.34,3.74,2.84]]],
};
// Keep the west approach behind the gardener and the east approach
// outside the column at (5.6,19). For the stair, rise above the court
// before banking gently down the centre aisle.
const west=[[.15,6.83,34.8],[-3.69,5.61,29.6]];
const east=[[9.7,9.08,34.8],[8.92,6.37,21.6],[7.89,4.2,16.41]];
const stair=[[9.7,8.59,37.5],[5.08,8.87,29.2],[2.06,6.47,21.8],[1.32,4.53,10.7]];
const approach:Record<string,Track[]>={'S1>S2':[[],west],'S2>S3':[west,east],'S3>S4':[east,stair],'S4>S6':[stair]};
const crossing:Record<string,Track>={
 'S1>S2':[[-1.06,4.86,29.68],[-2.55,4.52,27.33]],
 'S3>S4':[[8.24,3.46,5.61],[6.87,3.51,2.59]],
 'S4>S6':[[3.38,4.11,-3.26],[3.39,4.88,-5.43],[3.43,4.84,-6.53],[3.34,3.46,-9.42],[2.74,2.54,-13.75]],
};
const C={},f='fovVerticalDeg',M=Math,H=M.hypot,cl=x=>M.max(0,M.min(1,x)),ss=x=>(x=cl(x))*x*x*(x*(x*6-15)+10),
g=(s,n)=>{const a=mmDecode(s),o=[];for(let i=0;i<a.length;i+=n)o.push(a.slice(i,i+n).map(v=>v*10));return o;},
len=(P,y=0)=>{const c=[0];for(let i=1;i<P.length;i++)c.push(c[i-1]+H(P[i][0]-P[i-1][0],(P[i][1]-P[i-1][1])*y,P[i][2]-P[i-1][2]));return c;},
mx=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u),sb=(b,a)=>b.map((v,i)=>v-a[i]),un=v=>{const n=H(v[0],v[1],v[2])||1;return v.map(x=>x/n);},
at=(P,c,e)=>{const L=c[c.length-1]*e;let i=1;while(i<P.length-1&&c[i]<L)i++;return mx(P[i-1],P[i],cl((L-c[i-1])/(c[i]-c[i-1]||1)));},
lk=(p,d,f):RailPose=>{const u=un(d);return {position:p,target:p.map((v,i)=>v+u[i]*8),fovVerticalDeg:f};},
ch=h=>[h[0],h[1]+1.3,h[2]],D=p=>un(sb(p.target,p.position)),
runs=w=>C[w]||(C[w]=(R[w]||[]).map((r,i)=>{const P=planWalk('skycity',w.slice(0,2),w.slice(3)).segments[i].path.map(p=>[p[0],p[1],p[2]]);return {P,c:len(P),K:g(r,4)};}));
function rail(w,h){const Q=runs(w);if(!Q.length)return null;let r=0,s=0,e=1/0;
 Q.forEach((q,j)=>{for(let i=1;i<q.P.length;i++){const a=q.P[i-1],b=q.P[i],d=sb(b,a),u=cl(((h[0]-a[0])*d[0]+(h[2]-a[2])*d[2])/(d[0]*d[0]+d[2]*d[2]||1)),x=H(...sb(h,mx(a,b,u)));if(x<e){e=x;r=j;s=q.c[i-1]+(q.c[i]-q.c[i-1])*u;}}});
 const {c}=Q[r],K=walk[w]?.[r]||Q[r].K,L=c[c.length-1];let k=0;while(k<K.length-2&&K[k+1][0]<s)k++;
 const G=w=='S4>S6'&&r==Q.length-1?ss((s-L)/1.05+1):0,P=G>.999?F.position.slice():mx(K[k].slice(1),K[k+1].slice(1),cl((s-K[k][0])/(K[k+1][0]-K[k][0]||1)));
 return {p:lk(P,mx(un(sb(ch(h),P)),D(F),G),48+(F[f]-48)*G),r,l:(L-s)/1.2};}
export const skyRailHas=w=>runs(w).length>0,skyRailPose=(w,h)=>rail(w,h)?.p??null;
// A short quadratic fillet at a waypoint keeps the tangent continuous.
// Stay within the checked corridor and keep both landing poses exact.
function easedPath(path:Track){
 const P=[path[0]];
 for(let i=1;i<path.length-1;i++){
  const a=path[i-1],b=path[i],c=path[i+1],u=H(...sb(b,a)),v=H(...sb(c,b));
  if(u<.001||v<.001)continue;
  const cut=M.min(.28*u,.28*v,2.4),p=mx(b,a,cut/u),q=mx(b,c,cut/v);
  for(let k=0;k<=6;k++){const t=k/6;P.push(mx(mx(p,b,t),mx(b,q,t),t));}
 }
 P.push(path[path.length-1]);return P;
}
export function skyRailJoinPlan(w,a,b,o=false){
 const s=J[w]?.[o?'o':'i'];if(!s)return null;
 const old=g(s,3),via=approach[w]?.[o?1:0];
 const guide=via?[old[o?old.length-1:0],...via]:old;
 // On tall displays the court pose starts farther back, behind the
 // eastern house. Climb above the roof before turning to the traveller.
 if(via===east){
  const end=o?b.position:a.position,q=guide[0];
  guide[0]=[q[0],10.68,q[2]];
  if(end[0]>13.6){
   const crest=mx(q,end,M.min(.71,4.63/(end[0]-q[0])));
   crest[1]=M.max(11.45,crest[1]+1.9);guide.unshift(crest);
  }
 }
 if(via===stair){
  // Enter over the crowns instead of through the near tree. Leave the
  // last arc above the stair intact so both shots meet at her feet.
  guide[0]=[guide[0][0],11.35,guide[0][2]];
  guide[1]=[guide[1][0],10.08,guide[1][2]];
 }
 if(via&&o)guide.reverse();
 const P=easedPath([a.position,...guide,b.position]),c=len(P,1);
 const Q=runs(w),K=Q[o?Q.length-1:0].K;
 const durationPath=[o?K[K.length-1].slice(1):a.position,...old,o?b.position:K[0].slice(1)];
 const metric=len(durationPath,1);
 return {P,c,a,b,T:via===stair?7.4:M.min(via===east?6.5:5.1,M.max(.75,metric[metric.length-1]/4)),panIn:via===east&&!o,panOut:via===east&&o};
}
export function skyRailJoin(j,x,h?){const e=ss(x),p=at(j.P,j.c,e),u=M.min(.4,.6/j.T);
 const a=j.panIn?M.max(u,.235):u,b=j.panOut?M.max(u,.235):u;
 return lk(p,mx(mx(h?un(sb(ch(h),p)):mx(D(j.a),D(j.b),e),D(j.a),1-ss(x/a)),D(j.b),ss((x-1+b)/b)),j.a[f]+(j.b[f]-j.a[f])*e);}
import {approachLens} from './SkyApproachLens';
import {skyPassagePose} from './SkyPassage';
export function skyRailFollow(w){
 if(w==='S4>S6')return (h:readonly number[],_dt?:number)=>skyPassagePose(h);
 const trail=approachLens(w);if(trail)return trail;
 let r=-1,q,h0,j,t=0,Z=0;
 return (h,dt)=>{const x=rail(w,h);if(!x)return null;if(x.r!=r)Z=0;const S=Z?lk(F.position,D(F),F[f]):x.p,X=S.position;
  if(!j&&q&&(x.r!=r||H(...sb(X,q.position))>.6)){const k=x.r==r+1&&x.l<2&&J[w]?.k,m=k||x.r==r+1&&J[w]?.m;if(k)Z=1;
   const mid=!k&&x.r===r+1&&crossing[w]|| (m?g(m,3):[]);
   const E=k?F.position:X,P=easedPath([q.position,...mid,E]),c=len(P,1),a=un(sb(ch(h0),q.position)),b=un(sb(ch(h),q.position));
   j={P,c,e:E,A:ch(h0),T:M.max(.6,M.min(c[c.length-1]/4,M.max(x.l-1,1.5))),U:M.max(.3,M.acos(M.max(-1,M.min(1,a[0]*b[0]+a[1]*b[1]+a[2]*b[2])))*.54)};t=0;}
  r=x.r;h0=h;const Y=Z?lk(F.position,D(F),F[f]):x.p,V=Y.position;if(j){t+=dt;const e=ss(t/j.T);if(e<1){const p=at(j.P,j.c,e).map((v,i)=>v+(V[i]-j.e[i])*e);return q=lk(p,sb(mx(j.A,mx(ch(h),Y.target,e),ss(t/j.U)),p),Y[f]+(Z?(x.p[f]-Y[f])*(1-e):0));}j=null;}
  return q=Y;};}

