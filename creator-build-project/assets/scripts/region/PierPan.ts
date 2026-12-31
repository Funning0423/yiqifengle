import type {Pose,Vec} from '../world-r1/WorldFlowCore';

const clamp=(u:number)=>Math.max(0,Math.min(1,u));
const mix=(a:number,b:number,w:number)=>a+(b-a)*w;
function ease(u:number){
 u=clamp(u);return u*u*u*(10+u*(6*u-15));
}
// Integral of a smooth step into a constant angular speed, and back to rest.
// Avoid the abrupt whip of a linear lens track through the jetty.
function progress(u:number,r:number){
 u=clamp(u);
 const tail=u>.5,z=tail?1-u:u,v=z/r;
 const s=(z<r?r*v*v*v*(1-.5*v):z-.5*r)/(1-r);
 return tail?1-s:s;
}
type Pan=(elapsed:number)=>Pose;
export const PIER_PAN_S=7.55;
/** Approach from the sea, orbit outside the jetty and settle on the
 * sailing lens. Both ends are live poses. Only follow the walk path,
 * never the up/down motion of an individual foot. */
export function pierPan(start:Pose,dock:Pose,boat:Vec):Pan|null{
 const a=start.position,b=dock.position;
 // readCamera stores the forward ray at depth 8. Its end is behind the
 // traveler. Recover the six-metre horizontal distance of heroEnd without
 // changing the angle of the incoming lens.
 const dx=start.target[0]-a[0],dz=start.target[2]-a[2],d=Math.hypot(dx,dz);
 if(d<1e-4)return null;
 const h:Vec=[a[0]+6*dx/d,a[1]+6*(start.target[1]-a[1])/d,a[2]+6*dz/d];
 const cx=mix(h[0],boat[0],.26),cz=boat[2]-.26;
 const near=Math.hypot(a[0]-cx,a[2]-cz),far=Math.hypot(b[0]-cx,b[2]-cz);
 // Visits from other cameras, a resumed crossing or a replacement stage
 // keep their own handoff. Only the hero-axis walk ends seaward of the pier.
 if(a[2]<cz+2||near<2.5||near>6.2||b[2]>=cz-4||far>14||
    Math.hypot(h[0]-boat[0],h[2]-boat[2])>4)return null;
 const az=Math.atan2(a[0]-cx,a[2]-cz);
 let turn=Math.atan2(b[0]-cx,b[2]-cz)-az;
 while(turn>0)turn-=Math.PI*2;
 if(turn<-Math.PI*1.18)return null;
 return (t:number)=>{
  if(t<=0)return start;
  if(t>=PIER_PAN_S)return dock;
  const u=t/PIER_PAN_S,arc=progress(u,.245),phase=ease(u),r=mix(near,far,phase);
  const angle=az+arc*turn;
  const position:Vec=[cx+r*Math.sin(angle),mix(a[1],b[1],phase)+.36*Math.sin(Math.PI*phase)**2,cz+r*Math.cos(angle)];
  const walk=progress(t/3.04,.16),plank=progress((t-2.72)/2.76,.21),open=ease((t-4.74)/(PIER_PAN_S-4.74));
  const x=mix(h[0],boat[0],plank),z=mix(mix(h[2],boat[2]+.11,walk),boat[2]-.1,plank);
  const y=mix(h[1]-.18*walk,boat[1]+1.05,plank);
  const target:Vec=[mix(x,dock.target[0],open),mix(y,dock.target[1],open),mix(z,dock.target[2],open)];
  return {position,target,fovVerticalDeg:mix(start.fovVerticalDeg??48,dock.fovVerticalDeg??44,phase)};
 };
}

