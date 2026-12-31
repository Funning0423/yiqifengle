import {DEFAULT_KIT, type RegionBoardKit,type KitGrid} from '../ui/BoardKit';
import {boardLayout,boardSafeInsets} from '../ui/BoardLayout';
import {centres,lenses} from './I4GardenData';
export const i4Kit:RegionBoardKit={...DEFAULT_KIT,id:'i4-root-garden',board:{anchor:[0,0,0],topY:0,cellM:1,yawDeg:12},camera:{lookAtWorld:[6.35,0,3.35],quatWorldXYZW:[0,0,0,1],fovVerticalDeg:0,distanceByAspect:{},placeholder:false,source:'E original island I4 on-land root garden',finalAspects:['390x844','402x874']},hide2D:{tray:true,tiles:true,pieces:true}};
export const i4Lens=(w:number,h:number)=>w===390&&h===844?lenses[0]:w===402&&h===874?lenses[1]:null;
/** An untouched object still projects to its original anchor. Shift only its 44pt hit rectangle
 * 1–2pt clear of neighbouring fruit silhouettes at steep perspective. No screen-only override. */
export const targetOffsets:Array<Record<number,number[]>>=[{"0":[-1,-2],"3":[0,-2],"4":[0,-1],"36":[-1,0],"43":[-1,0]},{"0":[-1,-1],"3":[0,-1],"4":[0,-1]}];
export function i4Grid(w:number,h:number):KitGrid|null{
 const l=i4Lens(w,h);if(!l)return null;const safe=boardSafeInsets(w,h),b=boardLayout(w,h,safe),lo=Math.max(b.plate.y+b.plate.height/2+6,b.toast.y+b.toast.height/2+6),hi=b.tools.y-b.tools.hit/2-6,centers=l.screenCenters.map(([x,y],i)=>{const o=targetOffsets[w===390?0:1][i]||[0,0];return {x:x+o[0],y:y+o[1]};});
 for(let i=0;i<49;i++){const {x,y}=centers[i];if(x-22<safe.left||x+22>w-safe.right||y-22<lo||y+22>hi||centers.slice(0,i).some(p=>Math.max(Math.abs(x-p.x),Math.abs(y-p.y))<=44.00001))return null;}
 const quads=centers.map(p=>[[-22,-22],[22,-22],[22,22],[-22,22]].map(([x,y])=>({x:p.x+x,y:p.y+y})));return {centers,quads,pitch:44,projected:true};}
export function i4SoilOwner(x:number,z:number){let d=Infinity,n=-1;const cs=.9781476007338057,sn=.20791169081775934;for(let i=0;i<49;i++){const p=centres[i],dx=x-p[0],dz=z-p[2],m=Math.max(Math.abs(dx*cs+dz*sn),Math.abs(-dx*sn+dz*cs));if(m<d){n=i;d=m;}}return d<=.195?n:-1;}

/** Never let surrounding island stages opt into the I4-only trial. */
export const isI4GardenSelection=(s:{provider:string;stageId:string})=>s.provider==='mainline'&&s.stageId==='mainline-04';
