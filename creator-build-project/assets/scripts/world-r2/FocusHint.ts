/** A voluntary hint never commits a move, advances the real random stream,
 * consumes inventory or stores a board. Evaluate the whole cascade on an
 * isolated state. In particular, don't choose an irrelevant line repeatedly
 * while the last patch of moss still needs to be reached. */
function practice(source:any){
  // The original session constructs its own deterministic generator. Use
  // its implementation rather than Math.random or a second copy of the rules.
  const view=new source.constructor(source.level,source.seed);
  const e=source.engine,rng=view.random;
  return (action:any[])=>{
    rng.state=source.random.state;
    const trial=view.engine;
    trial.moves=e.moves; trial.bombs=e.bombs;
    trial._turnActive=false; trial._pendingPlan=null;trial.lastShuffle=null;
    trial._version=e._version;trial._nextId=e._nextId;
    trial.board=e.board.map((x:any)=>x&&{...x});trial.moss=new Set(e.moss);
    trial.vines=trial.moss;trial.roots=new Map(e.roots);
    trial.goals={...e.goals};trial.beaconCursor=e.beaconCursor;
    trial.status=e.status;trial.score=e.score;
    const valid=action[0]==='swap'?trial.swap(action[1],action[2]):trial.activate(action[1]);
    if(!valid)return null;
    const limit=source.constructor.Engine.MAX_CASCADES;
    for(let i=0;i<limit;i++){
      const w=trial.nextWave();
      if(!w?.indexes?.size)break;
      if(!trial.clearWave(w))return null;
      trial.fall();
      if(i+1===limit){trial.shuffle();trial.lastShuffle=null;}
    }
    trial.settleDone();
    return trial;
  };
}
const priority=(k:string)=>k==='roots'?10:k==='moss'?6:k==='lines'||k==='specials'||k==='beacons'?11:1;
export function guidedMove(controller:any){
  const basic=controller.hint();
  if(!basic)return null;
  const session=controller.session,e=session?.engine;
  // Old portable host versions expose only their stock hint.
  if(!e||session.pending||!session.constructor?.Engine?.MAX_CASCADES)return basic;
  try{
    const chosen=basic.action;
    const candidates=[chosen,...e.possibleMoves().map((a:number[])=>['swap',...a]),...e.possibleActivations().map((i:number)=>['activate',i])];
    const test=practice(session);
    let best=chosen,highest=-Infinity;
    const goals=Object.keys(e.goals).filter(k=>e.goals[k]>0);
    for(let i=0;i<candidates.length;i++){
      const a=candidates[i];
      if(i&&a[0]===chosen[0]&&a[1]===chosen[1]&&a[2]===chosen[2])continue;
      const done=test(a);if(!done)continue;
      if(done.status==='won')return {action:a,cells:a.slice(1)};
      let value=0;
      for(const k of goals){
        const count=e.goals[k]-done.goals[k];
        value+=count*priority(k)+(count&&done.goals[k]===0?1:0);
      }
      if(e.goals.roots>0)for(const [index,layers] of e.roots)value+=3*(layers-(done.roots.get(index)||0));
      const special=(b:any[])=>b.reduce((n,p)=>n+(p?.special?1:0),0);
      value+=Math.max(0,special(done.board)-special(e.board))*(e.roots.size?3.2:1.9);
      value+=Math.min(800,done.score-e.score)*.001;
      if(value>highest){best=a;highest=value;}
    }
    return {action:best,cells:best.slice(1)};
  }catch{return basic;}
}

