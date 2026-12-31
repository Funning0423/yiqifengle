import {DEFAULT_KIT,kitProject,type RegionBoardKit,type V3,type KitGrid} from '../ui/BoardKit';
import {boardLayout,boardSafeInsets} from '../ui/BoardLayout';
import {fieldCentres,fieldCorners,cameraRows} from './MeadowFieldData';
export const nativeMeadow=(id:any)=>typeof id==='string'&&/^r05-meadow-0[1-4]$/.test(id);
export const mainlineMeadow=(id:any)=>typeof id==='string'&&/^mainline-0[5-8]$/.test(id);
// The first field contains the complete shared 49-tuft library. Its pollen targets
// are challenge-only and are never installed as receivers on the mainline.
export const fieldDressing=(id:string)=>mainlineMeadow(id)?'level-01':'level-'+id.slice(-2);
export const meadowKit:RegionBoardKit={...DEFAULT_KIT,id:'meadow-field',board:{anchor:[0,0,0],topY:0,cellM:1,yawDeg:0},camera:{lookAtWorld:[0,0,0],quatWorldXYZW:[0,0,0,1],fovVerticalDeg:0,distanceByAspect:{},placeholder:false,source:'Native measured meadow ridge / calibrated centered lens',finalAspects:['390x844','402x874']},hide2D:{tray:true,tiles:true,pieces:true}};
export const summerKit:RegionBoardKit={...meadowKit};
export function fieldLens(w:number,h:number){
 const a=w===390&&h===844?cameraRows[0]:w===402&&h===874?cameraRows[1]:null;
 return a?{position:[a[0],a[1],a[2]] as [number,number,number],rotationXYZW:a.slice(3,7),fovVerticalDeg:a[7]}:null;
}
export function fieldGrid(w:number,h:number):KitGrid|null{
 const lens=fieldLens(w,h);if(!lens)return null;
 const project=(p:number[])=>kitProject(lens,w,h,p as unknown as V3)!;
 const centers=fieldCentres.map(project),quads=fieldCorners.map(q=>q.map(project)),safe=boardSafeInsets(w,h),l=boardLayout(w,h,safe);
 const lo=Math.max(l.plate.y+l.plate.height/2+6,l.toast.y+l.toast.height/2+6),hi=l.tools.y-l.tools.hit/2-6;
 for(let i=0;i<49;i++){
  const c=centers[i],q=quads[i];if(!c||q.some(p=>!p||p.x<safe.left||p.x>w-safe.right||p.y<lo||p.y>hi))return null;
  for(let j=0;j<4;j++){const a=q[j],b=q[(j+1)%4],dx=b.x-a.x,dy=b.y-a.y;if(Math.abs(dx*(c.y-a.y)-dy*(c.x-a.x))<22*(Math.abs(dx)+Math.abs(dy)))return null;}
  for(let j=0;j<i;j++)if(Math.max(Math.abs(c.x-centers[j].x),Math.abs(c.y-centers[j].y))<=44)return null;
 }
 return {centers,quads,projected:true,pitch:quads[24][1].x-quads[24][0].x};
}
