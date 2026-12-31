/** Board practice has no storage writer other than these per-visit strings.
 * Do not hand the factory a durable port or the player's active checkpoint. */
import MainlinePort from '../mainline-r1/adapter/mainline-port.js';
import CampaignHost from '../regional-r05/runtime/campaign-host.js';
import RegionalAPI from '../regional-r05/runtime/index.js';
import ProgressJournal from '../regional-r05/runtime/progress-journal.js';
import {openingFor} from './MainlineOpenings';
import type {Selection} from './ManagedBoardSession';

const MAIN='forest-v33-journey', LAKE='forest-regional-r05-progress';
export type VisitCopy={main:string|null;lake:string|null};
export type MemoryStage={number:number;stars:number};
export type PracticeSelection=Selection & {practiceKey?:symbol};
const proven=(r:any)=>Number.isInteger(r?.bestStars)&&r.bestStars>0&&r.bestStars<=3&&Number.isSafeInteger(r.clears)&&r.clears>0;
const pad=(i:number)=>String(i).padStart(2,'0');
const stageId=(i:number)=>i<=12?'mainline-'+pad(i):'r04-lake-'+pad(i-12);

function scratch(){
 const mem=new Map<string,string>();
 let live=true;
 const check=()=>{if(!live)throw Error('Visit ended');};
 return {
  getItem(k:string){check();return mem.get(k)??null;},
  setItem(k:string,v:string){check();mem.set(k,String(v));},
  close(){live=false;mem.clear();}
 };
}
/** The original journey loader may fill gaps from old aggregate counters.
 * Require an actual, present record as well. A bare unlock or old counter
 * never creates a new exercise. Do not show an unvisited place or its name. */
function read(copy:VisitCopy){
 const m=scratch(),r=scratch(),dispose=()=>{m.close();r.close();};
 try{
  if(typeof copy.main!=='string'||!copy.main)throw Error('No journey');
  const raw=JSON.parse(copy.main);
  if(!Array.isArray(raw?.records))throw Error('Missing records');
  m.setItem(MAIN,copy.main);
  const mainline=Object.assign(MainlinePort.createPort(m),{
   inspect:()=>[MAIN,'forest-mainline-cocos-r1-active'].map(k=>[k,m.getItem(k)])
  });
  const view=mainline.journeySnapshot();
  if(view.readOnly||view.storageWarning||view.persistenceErrors?.length)throw Error('Protected journey');
  const entries:MemoryStage[]=[];
  for(let i=0;i<12;i++){
   const rec=raw.records[i];
   if(!proven(rec)||!proven(view.records[i]))break;
   entries.push({number:i+1,stars:rec.bestStars});
  }
  const lake=CampaignHost.createPersistence(r,mainline.journey);
  if(entries.length===12&&typeof copy.lake==='string'&&copy.lake){
   try{
    // Validate receipts, their recorded content revisions and the old,
    // possibly open reservation *before* detaching it in our private copy.
    const book=JSON.parse(copy.lake);
    (ProgressJournal as any).validate(book);
    book.openAttempt=null;
    (ProgressJournal as any).validate(book);
    r.setItem(LAKE,JSON.stringify(book));
    for(let i=13;i<=18;i++){
     const record=book.records[stageId(i)];
     if(!proven(record))break;
     entries.push({number:i,stars:record.bestStars});
    }
   }catch{/* Invalid regional data may hide lakeside, never fabricate a clear. */}
  }
  return {mainline,lake,entries,dispose};
 }catch(e){dispose();throw e;}
}
export function footprints(copy:VisitCopy):MemoryStage[]{
 try{const s=read(copy);s.dispose();return s.entries;}catch{return [];}
}
/** Same normal IDs, opening, native admission, movement and durable-store
 * validation as a real board. The physical ports are never an argument. */
export function prepareVisit(copy:VisitCopy,n:number){
 if(!Number.isInteger(n)||n<1||n>18)throw Error('Invalid stop');
 const s=read(copy);
 try{
  if(!s.entries.some(x=>x.number===n))throw Error('No clear');
  const id=stageId(n);
  const selection:PracticeSelection={provider:n<=12?'mainline':'r5',stageId:id,seed:openingFor(id),practiceKey:Symbol('walk')};
  if(n<=12){
   const c=s.mainline.createController().snapshot();
   if(c.readOnly||c.active||!c.stages.some(x=>x.id===id&&x.unlocked))throw Error('Locked');
  }else{
   const stage=(RegionalAPI as any).catalog.find((x:any)=>x.id===id&&x.region==='lake');
   if(!stage?.seedBank?.length)throw Error('No route');
   selection.seed=stage.seedBank[0];
   const test=CampaignHost.inspectSelection(s.lake,selection);
   if(!test?.ok||test.resume)throw Error('Locked lake');
  }
  return {...s,selection:Object.freeze(selection)};
 }catch(e){s.dispose();throw e;}
}
export type Visit=ReturnType<typeof prepareVisit>;
/** A stale selection must fail even if the original practice request has
 * already gone away. In particular, never fall through to formal storage. */
export function visitFor(visit:Visit|null,requested:PracticeSelection){
 const current=visit?.selection;
 if(!visit&&!requested.practiceKey)return null;
 if(!visit||!current||!requested.practiceKey||current.practiceKey!==requested.practiceKey||
    current.stageId!==requested.stageId||current.seed!==requested.seed||current.provider!==requested.provider)
  throw Error('Practice route changed');
 return visit;
}
