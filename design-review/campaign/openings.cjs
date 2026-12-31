'use strict';
// Keep all existing keys and replay paths. Only the default may move.
// Run in the isolated worker. Never mutate a saved game to choose an opening.
const fs=require('node:fs'),assert=require('node:assert/strict');
const reserved=[1,3,4,6,2,8,7,13,144,94,63,39,58,23,78,358,57,22];
if(process.argv[2]==='--export'){
 const {bundle,rows}=require('./build.cjs');
 for(const [i,s] of rows.entries()){
   const own=s.seedBank.filter(v=>v<2000);
   s.seedBank=own.concat(Array.from({length:19},(_,k)=>3107+100*i+k));
 }
 fs.writeFileSync(process.argv[3],bundle(fs.readFileSync(__dirname+'/adapter.js','utf8')));
 process.exit(0);
}
const C=require('./trial.js');
function chart(stage,seed,style){
  const g=C.create({trial:true});
  const start=g.enter(stage.id,{seed});
  assert(start.ok,stage.id+' '+start.reason);
  const actions=[];
  let status=start.after.status;
  let dice=style+seed*7561, waves=0, big=0;
  const random=()=>((dice=(Math.imul(dice,1664525)+1013904223)>>>0)/4294967296);
  while(status==='playing'){
    let action;
    if(style>0&&random()<.73){
      const pool=g.legalActions({tools:false});
      action=pool[Math.floor(random()*pool.length)];
    }else action=g.hint();
    if(!action)return null;
    const r=g.act(action);
    if(!r.ok)return null;
    actions.push(action);
    waves+=r.frames.filter(f=>f.kind==='clear').length;
    big=Math.max(big,r.frames.filter(f=>f.kind==='clear').length);
    status=r.after.status;
    assert(actions.length<=stage.config.moves);
  }
  return {seed,used:actions.length,actions,won:status==='won',waves,big};
}

function measure(stage,seed,checkAll){
 const t=C.create({trial:true}),s=t.enter(stage.id,{seed}).after, pool=t.legalActions({tools:false});
 if(!pool.length||pool.length<4)return null;
 let oneTap=0;
 if(checkAll)for(const a of pool){
   // With all pieces including activatable specials. Never count inventory.
   if(t.act(a).after?.status==='won')oneTap++;
   assert(t.restart().ok);
 }
 return {seed,legal:pool.length,oneTap,opening:s.board.map(b=>b?.post?'_':b.type).join('')};
}
const chosen=[],assessment=[],taken=new Set(reserved),layouts=new Set();
for(const [i,stage] of C.catalog.entries()){
 if(!i||i>=125)continue;
 const opts=[],goal=stage.ordinal===1?5:Math.min(9,4+stage.ordinal),bank=stage.seedBank;
 for(const seed of bank){
  if(taken.has(seed))continue;
  const path=chart(stage,seed,0);
  if(!path?.won||path.used>stage.config.moves-1||path.big>13)continue;
  const probe=measure(stage,seed,false);
  if(!probe||layouts.has(probe.opening))continue;
  const prior=seed<2000,patch=prior&&bank[0]===seed;
  const rank=Math.abs(path.used-goal)+(path.actions[0][0]!=='swap'?1:0)+(path.used<3?30:0)+(path.used<4?5:0)+Math.max(0,5-probe.legal)+.15*Math.max(0,path.big-5)-(prior?3:0)-(patch?4:0);
  opts.push({...path,rank});
  if(patch&&path.used>=4&&path.used<16)break;
  if(opts.length>=5&&opts.some(o=>o.rank<1.7))break;
 }
 opts.sort((a,b)=>a.rank-b.rank);
 if(!opts.length){assessment.push({id:stage.id,skip:true});continue}
 let record=null,best=Infinity;
 for(const path of opts.slice(0,6)){
  const p=measure(stage,path.seed,true);
  if(!p)continue;
  let clears=0;
  for(let k=1;k<=4;k++)if(chart(stage,path.seed,k)?.won)clears++;
  const score=path.rank+p.oneTap*100+(4-clears)*4;
  if(score<best){best=score;record={p,path,clears}}
  if(!p.oneTap&&clears>=3&&path.used>=4)break;
 }
 const {p,path,clears}=record;
 const {seed,used,actions}=path;
 chosen.push({id:stage.id,witness:[{seed,used,actions}]});
 assessment.push({id:stage.id,...p,clears,used,old:bank[0],tried:opts.length});
 taken.add(seed);layouts.add(p.opening);
}
process.stdout.write(JSON.stringify({chosen,assessment}));
