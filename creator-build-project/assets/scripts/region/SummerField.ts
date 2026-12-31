import {kitProject,type V3,type KitGrid} from '../ui/BoardKit';
import {boardLayout,boardSafeInsets} from '../ui/BoardLayout';
import type {Pose} from '../world-r1/WorldFlowCore';
import {fromLookAt} from '../world-r1/CameraPose';
// The entrance uses the authored v0.8 lens. Gameplay is a second view of that same hillside.
export const farmPose:Pose={position:[14,13.6,36],target:[4.869,-2.737,-21.006],fovVerticalDeg:59};
const base=fromLookAt(farmPose),[qx,qy,qz,qw]=base.rotation;
export const summerLens=()=>({position:[...base.position] as [number,number,number],rotationXYZW:[...base.rotation],fovVerticalDeg:base.fovVerticalDeg});
const F=422/Math.tan(base.fovVerticalDeg*Math.PI/360);
export const plotX=212,plotY=532,step=44.6;
const u=(i:number)=>plotX+(i%7-3)*step,v=(i:number)=>plotY+(Math.floor(i/7)-3)*step;
function ray(x:number,y:number){
 const ex=(x-195)/F,ey=(422-y)/F,ez=-1;
 const i=2*(qy*ez-qz*ey),j=2*(qz*ex-qx*ez),k=2*(qx*ey-qy*ex);
 const dx=ex+qw*i+qy*k-qz*j,dy=ey+qw*j+qz*i-qx*k,dz=ez+qw*k+qx*j-qy*i;
 const [a,b,c]=base.position;
 return (d:number):[number,number,number]=>[a+d*dx,b+d*dy,c+d*dz]
}
export type MeadowHeight=(x:number,z:number)=>number;
// Intersect the imported hill in local metres. A raised furrow has its own height
// above the grass. The mesh, seats and pointer rays all use the same projection.
export function soilPoint(x:number,y:number,h:number,sample:MeadowHeight){
 const at=ray(x,y);let hi=6,lo=hi;
 const gap=(d:number)=>{const [a,b,c]=at(d);return b-sample(a,c)-h};
 while(hi<126&&gap(hi)>0){lo=hi;hi+=1.75}
 if(hi>=126)throw Error('Missing meadow ground '+x+','+y);
 for(let n=0;n<14;n++){const mid=(lo+hi)*.5;if(gap(mid)>0)lo=mid;else hi=mid}
 return {point:at(hi),depth:hi,pitch:hi/F};
}
export const crown=.133;
// All vertices of a moving blade are considered. Keep the fast test in local
// space and leave a short margin for the longest lateral gusts.
const pasture=summerLens();
export function onPloughedLand(x:number,y:number,z:number){
 if(x< -4||x>20||z< -12||z>22)return false;
 const uv=kitProject(pasture,390,844,[x,y,z]);
 if(!uv)return false;
 const col=Math.round((uv.x-plotX)/step),row=Math.round((uv.y-plotY)/step);
 if(Math.abs(col)>3||Math.abs(row)>3)return false;
 return Math.hypot(uv.x-plotX-col*step,uv.y-plotY-row*step)<21.5;
}
export function onMeadow(sample:MeadowHeight){
 const contact=(i:number)=>{
  const at=ray(u(i),v(i)),hi=soilPoint(u(i),v(i),crown,sample).depth;
  // Tilt the pieces towards the child like painted markers on the slope.
  const width=38.8*hi/F,angle=(67+(i/7|0)*1.6)*Math.PI/360,s=Math.sin(angle),c=Math.cos(angle);
  const q=[qx*c+qw*s,qy*c+qz*s,qz*c-qy*s,qw*c-qx*s];
  const p=at(hi-width*.59);
  return {centre:at(hi),stand:p,row:Array.from({length:6},()=>[...p,...q,width])}
 };
 return Array.from({length:49},(_,i)=>contact(i))
}
/** The walk stops further uphill on every win. Only draw the frozen guest
 * if her projected silhouette fits between the pieces. Never move the walker. */
export function clearMeadowStand(x:number,y:number,z:number){
 const camera=summerLens();
 const foot=kitProject(camera,390,844,[x,y,z]),hat=kitProject(camera,390,844,[x,y+1.62,z]);
 if(!foot||!hat)return false;
 const left=Math.min(foot.x,hat.x),right=Math.max(foot.x,hat.x);
 const tall=Math.abs(foot.y-hat.y);
 const radius=Math.max(4,tall*.17);
 for(let i=0;i<49;i++){
  const dx=Math.max(left-u(i),0,u(i)-right),dy=Math.max(hat.y-v(i),0,v(i)-foot.y);
  if(dx*dx+dy*dy<(19+radius)**2)return false;
 }
 return true;
}
export function summerGrid(w:number,h:number):KitGrid|null{
 if(w<336||h<830||w/h>.64)return null;
 const project=(p:V3)=>kitProject(summerLens(),w,h,p)!;
 const ids=Array.from({length:49},(_,i)=>i);
 const centers=ids.map(i=>project(ray(u(i),v(i))(30))),quads=ids.map(i=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>project(ray(u(i)+x*step/2,v(i)+y*step/2)(30))));
 const safe=boardSafeInsets(w,h),l=boardLayout(w,h,safe);
 const lo=Math.max(l.plate.y+l.plate.height/2+6,l.toast.y+l.toast.height/2+6),hi=l.tools.y-l.tools.hit/2-6;
 for(let i=0;i<49;i++){
  const c=centers[i],q=quads[i];if(!c||q.some(p=>!p||p.x<safe.left||p.x>w-safe.right||p.y<lo||p.y>hi))return null;
  for(let j=0;j<4;j++){const a=q[j],b=q[(j+1)%4],dx=b.x-a.x,dy=b.y-a.y;if(Math.abs(dx*(c.y-a.y)-dy*(c.x-a.x))<22*(Math.abs(dx)+Math.abs(dy)))return null;}
  for(let j=0;j<i;j++)if(Math.max(Math.abs(c.x-centers[j].x),Math.abs(c.y-centers[j].y))<=44)return null;
 }
 return {centers,quads,projected:true,pitch:quads[24][1].x-quads[24][0].x};
}
