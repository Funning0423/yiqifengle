'use strict';
// Source authoring only. Follow a deterministic hint once at each turn for
// approved seeds missing a checked-in route. No seed scans or win-rate loops.
const {rows,bundle} = require('./build.cjs');
const fs = require('node:fs');
const vm = require('node:vm');
const ctx={};
vm.runInNewContext(bundle('return {createSession:createSession};'),ctx);
const old=fs.existsSync(__dirname+'/charted.json')?require('./charted.json'):[];
const out=[];
// Two-layer roots need a first hit even when the base hint only values the
// finishing hit. For this path count every obstacle hit as progress.
function layeredRootHint(s) {
  let top=null,max=-1;
  const e=s.engine;
  for (const action of s.legalActions({tools:false})) {
    const wave=(action[0]==='activate'?e.planActivation(action[1]):e.planSwap(action[1],action[2])).wave;
    const score=10*wave.obstacleHits.length+3*wave.rootsRemoved.length+(wave.goalsDelta.type5||0)+wave.removed.length*.01;
    if(score>max){top=action;max=score;}
  }
  return top&&{cells:top.slice(1)};
}
for(const stage of rows.filter(s=>['coast','falls','summit'].includes(s.region))){
  const {id,seedBank}=stage,witness=[];
  for (const seed of seedBank) {
    const prior=old.find(row=>row.id===id)?.witness.find(w=>w.seed===seed);
    if(prior&&!process.argv.includes(id)){witness.push(prior);continue;}
    const s=ctx.WindCampaign.createSession(id,seed);
    while(s.engine.status==='playing'){
      const hint=id==='r06-coast-04'&&seed===18?layeredRootHint(s):s.engine.hintMove();
      if(!hint)throw Error('missing hint '+id);
      const a=hint.cells.length===1?['activate',hint.cells[0]]:['swap',...hint.cells];
      if(!s.act(a))throw Error('invalid hint '+id);
    }
    const won=s.engine.status==='won';
    console.log(id,seed,s.engine.status,s.actions.length,won?'':s.engine.goals);
    if(won)witness.push({seed,used:s.actions.length,actions:s.actions});
  }
  out.push({id,witness});
}
fs.writeFileSync(__dirname+'/charted.json','[\n'+out.map(x=>JSON.stringify(x)).join(',\n')+'\n]\n');
