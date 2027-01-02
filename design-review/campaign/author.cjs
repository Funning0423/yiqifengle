'use strict';
// Authoring is separate from production. Use the actual public trial + hint
// interaction and a short sample of aimless play to detect automatic wins.
const fs=require('node:fs'),assert=require('node:assert/strict');
const useTide=!!(process.env.WIND_WINDWARD||process.env.WIND_TIDEWAY);
const waterSet=process.env.WIND_WINDWARD==='shelter'?'wind-shelter-1':process.env.WIND_WINDWARD==='wax'?'wind-wax-1':process.env.WIND_WINDWARD==='horology'?'wind-hour-1':process.env.WIND_WINDWARD==='upstream'?'wind-upstream-1':process.env.WIND_WINDWARD==='theatre'?'wind-theatre-1':process.env.WIND_WINDWARD==='mountain'?'wind-mountain-1':process.env.WIND_WINDWARD==='dawn'?'wind-dawn-1':process.env.WIND_WINDWARD==='firing'?'wind-firing-1':process.env.WIND_WINDWARD==='glowwood'?'wind-glowwood-1':process.env.WIND_WINDWARD==='reedbank'?'wind-reedbank-1':process.env.WIND_WINDWARD==='rainlight'?'wind-rainlight-1':process.env.WIND_WINDWARD==='airmail'?'wind-airmail-1':process.env.WIND_WINDWARD?'wind-windward-1':'wind-tideway-1';
if(process.argv[2]==='--export'){
 const {bundle,rows}=require('./build.cjs');
 const authored=rows.filter(s=>s.contentRevision==='wind-passage-1');
 assert.equal(authored[0].id,'r16-paddy-01');
 const stops=useTide?rows.filter(s=>s.contentRevision===waterSet):process.env.WIND_HIGHWIND?rows.filter(s=>s.contentRevision==='wind-highwind-1'):process.env.WIND_BREEZES?rows.filter(s=>s.contentRevision==='wind-breezes-1'):process.env.WIND_ALBUM?rows.filter(s=>s.contentRevision==='wind-album-1'):process.env.WIND_INVITATION?rows.filter(s=>s.contentRevision==='wind-invitation-1'):process.env.WIND_HOMECOMING?rows.filter(s=>s.contentRevision==='wind-homebound-1'):authored;
 // Historical worlds have scattered hand-picked openings, e.g. oasis
 // 08 uses 8307 within the later studio's nominal block. Reserve the
 // whole existing bank, including cold-save variants, before sampling.
 const reserved=useTide?new Set(rows.filter(s=>!stops.includes(s)).flatMap(s=>s.seedBank)):new Set();
 for(const s of stops){
   for(let k=0;k<(useTide||process.env.WIND_HIGHWIND||process.env.WIND_BREEZES||process.env.WIND_ALBUM?48:process.env.WIND_INVITATION?46:process.env.WIND_HOMECOMING?36:10);k++)s.seedBank.push(useTide||process.env.WIND_HIGHWIND||process.env.WIND_BREEZES||process.env.WIND_ALBUM?s.seedBank[0]+k:101+k+(process.env.WIND_INVITATION?50:process.env.WIND_HOMECOMING?43:13)*(s.ordinal-1));
  s.seedBank=[...new Set(s.seedBank)].filter(seed=>!reserved.has(seed));
  assert(s.seedBank.length>=3,'Empty candidate range '+s.id);
  if(useTide)for(const seed of s.seedBank)reserved.add(seed);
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
const chosen=[],assessment=[];
for(const stage of C.catalog.filter(s=>s.contentRevision===(useTide?waterSet:process.env.WIND_HIGHWIND?'wind-highwind-1':process.env.WIND_BREEZES?'wind-breezes-1':process.env.WIND_ALBUM?'wind-album-1':process.env.WIND_INVITATION?'wind-invitation-1':process.env.WIND_HOMECOMING?'wind-homebound-1':'wind-passage-1'))){
 const witnesses=[],first=stage.ordinal===1,target=(useTide||process.env.WIND_HIGHWIND?[6,7,9,11,13]:[6,7,8,9,10])[stage.ordinal-1];
 let order=0;
 for(const seed of stage.seedBank){
   const path=chart(stage,seed,0);order++;
   if(path?.won&&path.used>=(useTide||process.env.WIND_HIGHWIND?target-3:3)&&path.used<=stage.config.moves-3&&path.big<=9){
     path.rank=Math.abs(path.used-target)+(path.actions[0].length===2?1:0)+.03*order+.1*Math.max(0,path.big-4);
     witnesses.push(path);
   }
   if(useTide){
     // Replaying a stage can vary the first gesture as well as the colours.
     const diverse=new Set(witnesses.filter(w=>Math.abs(w.used-target)<=3).map(w=>String(w.actions[0])));
     if(diverse.size>=4&&witnesses.some(w=>w.rank<1.75))break;
   }else if(witnesses.length>=4&&witnesses.some(w=>w.rank<1.75))break;
 }
 witnesses.sort((a,b)=>a.rank-b.rank);
 let sample=0,clears=0;
 const selected=(useTide?witnesses.filter((w,i,a)=>a.findIndex(v=>String(v.actions[0])===String(w.actions[0]))===i):witnesses).slice(0,3);
 for(const r of selected){
   for(let sampleId=1;sampleId<=4;sampleId++){
     const p=chart(stage,r.seed,sampleId);
     sample++;if(p?.won)clears++;
   }
 }
 chosen.push({id:stage.id,witness:selected.map(({seed,used,actions})=>({seed,used,actions}))});
 assessment.push({id:stage.id,legal:witnesses.length,sample,clears,selected:selected.map(({seed,used,big,waves})=>({seed,used,big,waves})),tried:order,target});
}
process.stdout.write(JSON.stringify({chosen,assessment}));
