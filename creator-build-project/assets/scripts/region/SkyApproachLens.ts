import {skyApproachPlan,SKY_LANDING_TURN} from './SkyApproach';
import {pathLength} from './NodeWalker';

// Keep the horizon and the traveller in the same shot through the bends.
// Each key is a numbered foothold, not an elapsed animation time. This
// keeps the lens attached through the slower start, the steps and the stop.
const keys:Record<string,number[][]>={
 'S1>S2':[
  [0,.66,4.12,35.57],[5,.39,4.12,32.95],[8,.16,4.17,31.23],
  [13,-1.12,4.51,29.62],[16,-2.47,4.2,27.99],[18,-3.44,3.78,26.77],
  [20,-4.73,3.72,25.28],[22,-5.88,3.65,24.24],[24,-6.39,3.63,23.19]],
 'S2>S3':[
  [0,-7.78,3.75,23.86],[3,-7.01,3.84,23.98],[6,-5.97,3.86,23.85],
  [8,-5.05,3.74,23.58],[10,-2.17,3.81,22.84],[12,-.11,3.89,21.66],
  [14,1.48,3.64,19.71],[16,2.42,3.49,17.92],[18,3.23,3.32,16.12],
  [21,4.49,3.35,14.17],[25,5.79,3.44,12.71]],
 'S3>S4':[
  [0,5.79,3.44,12.71],[3,6.51,3.38,12.06],[6,7.84,3.38,10.19],
  [8,8.29,3.29,8.96],[10,8.08,3.29,7.52],[12,7.32,3.34,6.18],
  [14,6.91,3.36,5.02],[16,6.45,3.2,3.66],[19,5.95,2.76,2.23],
  [21,5.29,2.59,.97],[23,4.7,2.85,.27],[25,4.14,3.34,-.42],
  [28,3.68,3.89,-1.3]],
};
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
export function approachLens(key:string){
 let shots=keys[key];
 if(!shots)return null;
 const plan=skyApproachPlan(key.slice(0,2),key.slice(3));
 if(!plan)return null;
 const path=plan.segments[0].path.slice();
 if(plan.segments.length===2)path.push(...plan.segments[1].path.slice(1));
 if(key==='S1>S2'){
  path.unshift(...SKY_LANDING_TURN);
  shots=[[0,-.65,4.7,37.66],[5,-.04,4.54,36.91],
   ...shots.map(([i,x,y,z])=>[i+SKY_LANDING_TURN.length,x,y,z])];
 }
 const arc=[0];
 for(let i=1;i<path.length;i++)arc.push(arc[i-1]+pathLength([path[i-1],path[i]]));
 const length=arc[arc.length-1];
 const closest=(root:readonly number[])=>{
  let d=Infinity,s=0;
  for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i],dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
   const x=root[0]-a[0],y=root[1]-a[1],z=root[2]-a[2];
   const t=clamp((x*dx+y*dy+z*dz)/(dx*dx+dy*dy+dz*dz));
   const e=(x-t*dx)**2+(y-t*dy)**2+(z-t*dz)**2;
   if(e<d){d=e;s=arc[i-1]+(arc[i]-arc[i-1])*t;}
  }
  return s;
 };
 // Arc-weighted Hermite segments retain a continuous tangent even on
 // short approach stones with very different spacing.
 return (root:readonly number[],_dt?:number)=>{
  const s=closest(root);
  let i=1;while(i<shots.length-1&&s>arc[shots[i][0]])i++;
  const a=shots[i-1],b=shots[i],p=shots[Math.max(0,i-2)],q=shots[Math.min(shots.length-1,i+1)];
  const lo=arc[a[0]],hi=arc[b[0]],span=hi-lo,k=clamp((s-lo)/span);
  const h=k*k*(3-2*k),g=k*(1-k)*(1-k)*span/(hi-arc[p[0]]),j=k*k*(k-1)*span/(arc[q[0]]-lo);
  const at=(n:number)=>a[n]+(b[n]-a[n])*h+(b[n]-p[n])*g+(q[n]-a[n])*j;
  const t=clamp(Math.min(s,length-s)/1.47),rise=1.3-.27*t*t*(3-2*t);
  return {position:[at(1),at(2),at(3)],target:[root[0],root[1]+rise,root[2]],fovVerticalDeg:48};
 };
}

