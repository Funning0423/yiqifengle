/** The book and the dock use one continuation rule. Browsing an island
 * must never drain a pending tool, repair a journal, or retire an attempt. */
import Port from '../mainline-r1/adapter/mainline-port.js';
import { LAKESIDE_STAGE_IDS } from '../region/RegionNodeProgress';
export type Stop='tide'|'meadow'|'sky'|'lake';
export type Passage='story'|'challenge'|'oldTide'|'cloudWalk';
export type BookRow={
 id:Stop;name:string;stages:boolean[];stars:number;open:boolean;route:Passage|null;
 chapter:number;bonus:boolean;extra:Passage|null;bonusCount:number;needed:number;
};
export type Book={rows:BookRow[];readOnly:boolean;total:number;done:number;chapter:string|null};

export function previewStore(src:{load:(k:string)=>any}){
 const draft=new Map<string,any>();
 const getItem=(k:string)=>draft.has(k)?draft.get(k):src.load(k);
 const setItem=(k:string,v:any)=>{draft.set(k,v)};
 return {getItem,setItem,load:getItem,save:(k:string,o:any)=>{setItem(k,JSON.stringify(o));return true;}};
}
export function bookSnapshot(platform:any){
 try{return (Port as any).createPort(previewStore(platform)).createController().snapshot();}
 catch{return null;}
}
export function nextChapter(s:any):string|null {
 if(!s||s.readOnly||s.journey?.readOnly||!s.campaign?.ok)return null;
 const a=s.active;
 if(a?.status==='playing'||a?.status==='won'&&!s.result?.completionRecorded)return a.stageId;
 if(s.campaign.completed)return 'lake';
 const next=s.nextStageId||s.stages.find((x:any)=>x.unlocked&&!x.record?.bestStars)?.id;
 return next&&s.stages.some((x:any)=>x.id===next&&x.unlocked)?next:null;
}
const stops:Stop[]=['tide','meadow','sky','lake'];
const titles=['潮汐小岛','风车草甸','天空之城','风铃湖畔'];
const rating=(r:any)=>Number.isInteger(r?.bestStars)&&r.bestStars>=1&&r.bestStars<=3?r.bestStars:0;
export function pictureBook(s:any,r5:any[],lakeRecords:any,counts:any,r4Open:boolean):Book{
 const next=nextChapter(s),valid=!!s?.campaign?.ok&&!s.readOnly&&!s.journey?.readOnly;
 const dest=next==='lake'?'lake':s?.regions?.find((x:any)=>x.stages.some((t:any)=>t.id===next))?.legacyRegion;
 const rows=stops.map((id,i):BookRow=>{
  const lake=id==='lake',chapter=i*4+1,needed=chapter-1,gate=r5.find(g=>g.region===id);
  const scores=lake?LAKESIDE_STAGE_IDS.map(k=>{
    const r=lakeRecords?.[k];
    return Number.isSafeInteger(r?.clears)&&r.clears>0?rating(r):0;
  }):Array.from({length:4},(_,k)=>rating(s?.journey?.records?.[needed+k]));
  const open=valid&&(lake?!!s.campaign.completed:!!s.regions[i]?.unlocked);
  const bonus=!lake&&open&&!!gate?.ok&&!!s.regions[i]?.challengeUnlocked;
  const active=open&&id===dest&&(!lake||!!gate?.ok);
  const route=active?'story':bonus?'challenge':null;
  return {id,name:titles[i],chapter,needed,stages:scores.map(n=>n>0),stars:scores.reduce((a,b)=>a+b,0),
   open,route,bonus,bonusCount:counts[id]||0,extra:!open?null:id==='tide'&&r4Open?'oldTide':id==='sky'?'cloudWalk':null};
 });
 return {rows,chapter:next,readOnly:!valid,total:rows.reduce((n,r)=>n+r.stages.length,0),
  done:rows.reduce((n,r)=>n+r.stages.filter(Boolean).length,0)};
}
export function allowsPassage(book:Book|undefined,stop:string,act:Passage):boolean{
 const r=book?.rows.find(x=>x.id===stop);
 return !!book&&!book.readOnly&&!!r?.open&&(act==='story'?r.route==='story':act==='challenge'?r.bonus:!!r.extra&&r.extra===act);
}
