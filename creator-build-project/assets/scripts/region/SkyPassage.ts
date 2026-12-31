import {skyPassageDuration} from './SkySteps';
import {pathLength,type WalkPlan} from './NodeWalker';
import {SKY_FINALE_POSE_LOCAL as F} from './SkyFinaleShot';
import type {Vec} from './RegionNodes';

// S4 → S6. Coordinates remain in the sky model, like the two saved nodes.
// At the east toe of the stair, round the projecting limestone corner
// before coming up the lane. Keep the whole climb in one motion job.
const P:Vec[]=[
 [.2,2.98,-5.4],
 [.415,2.691,-5.161],[.7,2.355,-4.755],[.985,2.018,-4.35],
 [1.27,1.685,-3.945],[1.555,1.35,-3.54],[1.84,1.016,-3.135],
 [2.125,.678,-2.73],[2.41,.344,-2.325],[2.695,-.006,-1.921],
 [2.902,-.009,-1.747],[3.148,-.012,-1.717],[3.383,-.01,-1.808],
 [3.551,-.02,-2.009],[3.6,-.022,-2.277],[3.475,-.02,-3.12],
 [3.25,-.002,-4.49],[3.2,.007,-5.54],[3.08,.001,-6.17],
 [2.913,-.011,-6.98],[2.769,-.032,-8.09],[2.668,-.057,-9.34],
 [2.663,-.081,-10.434],[2.733,-.054,-12.12],[2.835,-.019,-14.24],
 [2.944,.055,-16.3],[3.01,.135,-18.46],[3.009,.106,-20.37],
 [3,.082,-22.03],[3,.073,-23.56],[2.931,.065,-24.19],
 [2.729,.052,-24.74],[2.381,.035,-25.27],[1.934,.013,-25.762],
 [1.27,.011,-26.522],[.2,.034,-27.8],
];
const arc=[0];
for(let i=1;i<P.length;i++)arc.push(arc[i-1]+pathLength([P[i-1],P[i]]));
const L=arc[P.length-1],duration=skyPassageDuration(P,L);
export const SKY_PASSAGE:WalkPlan={lengthM:L,segments:[{path:P,duration}],fades:0,cut:false};

// The join, the first tread and the final held view use the existing
// compositions. Through the narrow part the lens follows the open axis
// of the lane, at eye level beneath the low root. Keys are waypoint indices.
const rail=[
 [0,1.35,3.84,.41],[2,.18,3.98,.59],[4,.05,3.37,1.17],
 [6,.43,2.45,1.83],[8,1.65,1.57,2.76],[10,3.22,1.525,3.0],
 [12,3.955,1.47,2.923],[16,3.3,2.69,2.3],[18,3.281,2.296,-.92],
 [20,3.261,2.104,-3.31],[22,3.16,1.99,-5.59],[23,3.02,1.889,-7.36],
 [24,2.83,1.799,-9.48],[25,2.74,1.731,-11.54],[26,2.806,1.724,-13.71],
 [27,2.874,1.848,-15.58],[28,2.896,1.937,-16.83],[29,2.687,2.028,-17.816],
 [32,2.12,1.966,-18.742],[35,...F.position],
];
const clamp=(u:number)=>Math.min(1,Math.max(0,u));
const ease=(u:number)=>{u=clamp(u);return u*u*u*(10+u*(6*u-15));};
function nearest(h:readonly number[]){
 let d=Infinity,s=0;
 for(let i=1;i<P.length;i++){
  const a=P[i-1],b=P[i],x=h[0]-a[0],y=h[1]-a[1],z=h[2]-a[2];
  const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],k=clamp((u*x+v*y+w*z)/(u*u+v*v+w*w));
  const e=(x-u*k)**2+(y-v*k)**2+(z-w*k)**2;
  if(e<d){d=e;s=arc[i-1]+(arc[i]-arc[i-1])*k;}
 }
 return s;
}
export function skyPassagePose(h:readonly number[]){
 const s=nearest(h);
 let i=1;while(i<rail.length-1&&s>arc[rail[i][0]])i++;
 const a=rail[i-1],b=rail[i],p=rail[Math.max(0,i-2)],q=rail[Math.min(i+1,rail.length-1)];
 const lo=arc[a[0]],hi=arc[b[0]],span=hi-lo,k=clamp((s-lo)/span);
 const f=k*k*(3-2*k),g=k*(1-k)*(1-k)*span/(hi-arc[p[0]]),j=k*k*(k-1)*span/(arc[q[0]]-lo);
 const at=(n:number)=>a[n]+(b[n]-a[n])*f+(b[n]-p[n])*g+(q[n]-a[n])*j;
 const position=[at(1),at(2),at(3)];
 const e=ease((s-L+2.37)/2.37),chest=1.3-.24*ease(s/5);
 const target=[h[0]*(1-e)+F.target[0]*e,(h[1]+chest)*(1-e)+F.target[1]*e,h[2]*(1-e)+F.target[2]*e];
 return {position,target,fovVerticalDeg:48+(F.fovVerticalDeg-48)*e};
}
