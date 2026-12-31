/** One provider-derived catalog. Counts are observations, never grants. */
export type ManagedTool = {kind:string;name:string;count:number;targeted:boolean;available:boolean;reason?:string;art?:string};
export const TOOL_NAMES:Record<string,string>={bomb:'星光',windBell:'风语铃',tideBottle:'潮汐瓶',tideNet:'潮汐网',sunSeed:'日光籽',starShears:'星剪',tideAnchor:'潮汐锚',prismShift:'棱镜移位'};
export function managedTools(s:any):ManagedTool[]{
  if(!s?.active)return [];
  if(s.provider==='mainline-v33'){
    const region=Math.floor(s.active.level/4),regional=['tideNet','sunSeed','starShears'][region];
    const kinds=['bomb','windBell','tideBottle'];
    if(s.journey?.regionRewards?.some((r:any)=>r.region===region&&r.claimed))kinds.push(regional);
    return kinds.map(kind=>{
      const count=kind==='bomb'?s.active.bombs??0:s.journey?.inventory?.tools?.[kind]??0;
      return {kind,name:TOOL_NAMES[kind],count,targeted:true,available:count>0,art:kind,
        reason:kind==='bomb'?'本局星光已用完':'这件道具已用完，可从已获得的宝箱或地区礼物领取'};
    });
  }
  if(s.provider==='regional-r05'&&s.active.tool){const t=s.active.tool;return [{kind:t.kind,name:TOOL_NAMES[t.kind]||t.kind,count:t.charges??0,targeted:t.kind==='sunSeed',available:t.charges>0,art:t.kind==='sunSeed'?'sunSeed':undefined,reason:'本关道具已用完'}];}
  return [];
}

/** First contact only. Cascades still belong to the engine. This pure
 * projection never opens a pending preview or rolls the board's RNG. */
export function toolReach(a:any,kind:string,index:number):number[]{
  if(!Number.isInteger(index)||index<0||index>=49||!a?.board?.[index])return [];
  const target=a.board[index],cells:number[]=[];
  if(kind==='sunSeed')return target.special?[]:[index];
  const r=Math.floor(index/7),c=index%7;
  for(let i=0;i<49;i++){
    const dr=Math.abs(Math.floor(i/7)-r),dc=Math.abs(i%7-c);
    if(kind==='windBell'&&(dr===0||dc===0)
      ||kind==='tideBottle'&&dr<=2&&dc<=2
      ||kind==='bomb'&&dr<=1&&dc<=1
      ||kind==='tideNet'&&a.board[i]&&a.board[i].type===target.type
      ||kind==='starShears'&&dr<=1&&dc<=1&&
      (a.moss?.includes(i)||a.roots?.some((p:any)=>p?.[0]===i)))cells.push(i);
  }
  return cells;
}


/** Recreate this run's slots from committed actions on reload. The
 * counters on the objects always read the unmodified live inventory. */
export function usedSlots(s:any){
 const a=s?.active;
 if(s?.provider!=='mainline-v33'||!Array.isArray(a?.actions)||!a.actions.length)return undefined;
 const spent=new Set<string>();
 for(const action of a.actions){
  if(!Array.isArray(action))continue;
  if(action[0]==='bomb')spent.add('bomb');
  if(action[0]==='tool'&&typeof action[1]==='string')spent.add(action[1]);
 }
 return spent;
}

