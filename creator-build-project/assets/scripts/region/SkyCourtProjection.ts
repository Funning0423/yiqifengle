import {DEFAULT_KIT,kitProject,type KitGrid,type RegionBoardKit,type V3} from '../ui/BoardKit';
import {anchors,cameras,corners} from './SkyCourtData';
import {boardLayout,boardSafeInsets} from '../ui/BoardLayout';
/** Only measured layouts are admitted. Projection stays in animated deck space: both lens and cells inherit its rigid pose. */
export const skyCourtKit:RegionBoardKit=Object.freeze({...DEFAULT_KIT,id:'sky-court',hide2D:{tray:true,tiles:true,pieces:true},
 board:{anchor:[-3.2,0,29.6] as const,yawDeg:0,cellM:.55,topY:0},
 camera:{lookAtWorld:[0,0,0] as const,quatWorldXYZW:[0,0,0,1] as const,fovVerticalDeg:34,distanceByAspect:{},placeholder:false,source:'measured native deck coordinate frame',finalAspects:['390x844','402x874']}});
export function skyLens(w:number,h:number){
 const v=cameras.find(d=>d[0]===w&&d[1]===h);if(!v)return null;
 // Back the camera away from the viewing terrace. Center the court at
 // (1/2, .594) while keeping 44pt ownership even on the most distant row.
 const tilt=77.4*Math.PI/180,a=-.5*tilt,d=16.22;
 const q=.188*Math.tan(17*Math.PI/180),dy=d*(Math.sin(tilt)+q*Math.cos(tilt));
 const dz=d*(Math.cos(tilt)-q*Math.sin(tilt));
 return {position:[v[2],anchors[24][1]+dy,anchors[24][2]+dz] as [number,number,number],rotationXYZW:[Math.sin(a),0,0,Math.cos(a)] as [number,number,number,number],fovVerticalDeg:34};
}
export function skyProjected(w:number,h:number):KitGrid|null{
 const p=skyLens(w,h);if(!p)return null;
 const P=(a:number[])=>kitProject(p,w,h,a as unknown as V3)!;
 const centers=anchors.map(P),q=corners.map(row=>row.map(P)),quads=centers.map((_,i)=>{const r=Math.floor(i/7),c=i%7;return [q[r][c],q[r][c+1],q[r+1][c+1],q[r+1][c]];});
 return {centers,quads,projected:true,pitch:quads[24][1].x-quads[24][0].x};
}

/** A tap first belongs to its protected 44pt square, then to a projected
 * court face. Shared face edges have one deterministic owner. Screen px are
 * converted through the board's UI camera before this function is called. */
export function skyCellOwner(g:KitGrid,x:number,y:number):number{
 if(!Number.isFinite(x)||!Number.isFinite(y)||!g.quads)return -1;
 const tol=.00001;
 for(let i=0;i<g.centers.length;i++){const c=g.centers[i];if(Math.abs(c.x-x)<=22+tol&&Math.abs(c.y-y)<=22+tol)return i;}
 for(let i=0;i<g.quads.length;i++){const q=g.quads[i];let pos=false,neg=false;
   for(let k=0;k<4;k++){const a=q[k],b=q[(k+1)%4],v=(b.x-a.x)*(y-a.y)-(b.y-a.y)*(x-a.x);
     if(v>tol)pos=true;else if(v< -tol)neg=true;if(pos&&neg)break;}
   if(!(pos&&neg))return i;
 }return -1;
}
/** Same logical dimensions and safe-area contract as the actual board UI.
 * Unmeasured tall/short/landscape widths must not silently start a 2D R5 attempt. */
export function skyAdmission(w:number,h:number){
 const g=skyProjected(w,h),p=skyLens(w,h);if(!g||!g.quads||!p)return null;
 const safe=boardSafeInsets(w,h),l=boardLayout(w,h,safe);
 const lo=Math.max(l.plate.y+l.plate.height/2+6,l.toast.y+l.toast.height/2+6),hi=l.tools.y-l.tools.hit/2-6;
 if(g.quads.some(q=>q.some(pt=>pt.x<safe.left+8||pt.x>w-safe.right-8||pt.y<lo||pt.y>hi)))return null;
 // A layout with overlapping minimum hit cores is not a supported layout.
 for(let i=0;i<49;i++){const a=g.centers[i];if(a.x-22<safe.left||a.x+22>w-safe.right||a.y-22<lo||a.y+22>hi)return null;
  for(let j=0;j<i;j++){const b=g.centers[j];if(Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y))<=44.0001)return null;}}
 return p;
}
