'use strict';
// Full isolated regression. Run on the cloud runner, not in a live player.
// No Cocos, browser, network, clock dependency or real storage is used.
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const {Wind,keys,routes,fixture,ok,checkFrames,playRoute,smoke}=require('./smoke.cjs');
const {storage,untouched}=fixture(), create=()=>Wind.create({storage});
const stats={smoke:smoke(),stages:0,seeds:0,moves:0,clearWaves:0,regions:0,postcards:0,stamps:0,coldRestores:0,
  numberedSeeds:0,numberedRestores:0,snapshotNumbers:[]};
function checkNumber(game,i,seed,where) {
  const v=game.snapshot(), stage=Wind.catalog[i],label=stage.id+' seed '+seed+' '+where;
  assert.equal(v.stageId,stage.id,label+' stage');
  assert.equal(v.seed,seed,label+' seed');
  assert.equal(v.ordinal,stage.ordinal,label+' ordinal');
  assert.equal(v.number,i+19,label+' number');
  return v.number;
}
function validateGuards(){
  const old=Wind.memoryStorage(),g=Wind.create({storage:old});
  assert(g.list().every(s=>!s.unlocked));
  const main=storage.getItem(keys.mainline), lake=storage.getItem(keys.regional);
  old.setItem(keys.mainline,main);
  assert.deepEqual(g.list().filter(s=>s.unlocked).map(s=>s.id),['r06-coast-01']);
  old.setItem(keys.regional,lake);
  assert.deepEqual(g.list().filter(s=>s.unlocked).map(s=>s.id),['r06-coast-01','r06-snow-01']);
  assert.equal(g.claim('snow').reason,'region-incomplete');
  assert.equal(g.enter('r06-snow-01',{seed:-1}).reason,'invalid-seed');
  assert.equal(old.getItem(keys.campaign),null);
  old.setItem(keys.campaign,'{broken');
  const damaged=Wind.create({storage:old});
  assert.equal(damaged.enter('r06-coast-01').reason,'invalid-save');
  assert.equal(old.getItem(keys.campaign),'{broken');

  const sandbox={};
  vm.runInNewContext(fs.readFileSync(__dirname+'/campaign.js','utf8'),sandbox);
  assert(sandbox.WindCampaign);
  assert(!sandbox.ForestEngine);
  const untrusted={getItem(){throw Error('read legacy');},setItem(){throw Error('write legacy');}};
  const t=sandbox.WindCampaign.create({trial:true,storage:untrusted});
  assert.equal(t.list().filter(s=>s.unlocked).length,285);
  assert.equal(t.enter('r15-summit-04').ok,true);
  assert.equal(t.enter('r21-bamboo-05').ok,true);
}
function validateRecovery(){
  const {storage:shared,untouched:oldKeysIntact}=fixture();
  const first=Wind.catalog[0].id,second='r06-snow-01';
  const a=Wind.create({storage:shared}),before=ok(a.enter(first));
  assert.equal(a.list('coast')[0].canResume,true);
  const b=Wind.create({storage:shared});
  ok(b.resume());
  ok(b.restart()); // same stage, different attempt
  const restarted=shared.getItem(keys.campaign);
  assert.equal(a.enter(first).reason,'stale-save');
  assert.equal(shared.getItem(keys.campaign),restarted);
  assert.deepEqual(a.snapshot(),before);
  ok(b.enter(second));
  const changed=shared.getItem(keys.campaign);
  assert.equal(a.enter(first).reason,'stale-save');
  assert.equal(a.resume().reason,'stale-save');
  assert.deepEqual(a.snapshot(),before);
  assert.equal(shared.getItem(keys.campaign),changed);
  a.reload();assert.equal(ok(a.resume()).stageId,second);
  oldKeysIntact();

  const previous=JSON.parse(shared.getItem(keys.regional));
  previous.records[first]={bestStars:2,bestMoves:6,bestScore:1000,clears:2};
  const old=JSON.stringify(previous),local=Wind.memoryStorage({[keys.regional]:old});
  const book=Wind.create({storage:local});
  assert.equal(book.list('coast')[0].cleared,true);
  assert.equal(book.claim(Wind.catalog[1].id).reason,'not-won');
  const grant=book.claim(first);
  assert(grant.ok&&!grant.duplicate);
  assert.equal(grant.newlyGranted[0].id,first+'-postcard');
  const saved=local.getItem(keys.campaign);
  assert.equal(local.getItem(keys.regional),old);
  assert.equal(JSON.parse(saved).records[first],undefined);
  const persisted=Wind.create({storage:local});
  assert.equal(persisted.list('coast')[0].record.clears,2);
  assert.equal(persisted.claim(first).duplicate,true);
  local.removeItem(keys.regional);
  const reload=Wind.create({storage:local});
  assert.equal(reload.progress().error,null);
  assert.equal(reload.list('coast')[0].chestOpened,true);
  assert.equal(reload.list('coast')[0].record.bestScore,1000);
  assert.equal(reload.claim(first).duplicate,true);
  assert.equal(local.getItem(keys.campaign),saved);
  const broken=JSON.parse(saved);
  delete broken.legacyPostcards;
  local.setItem(keys.campaign,JSON.stringify(broken));
  assert.equal(Wind.create({storage:local}).progress().error,'invalid-save');
}
function validateTools(){
  const rain=Wind.create({trial:true}),plain=Wind.create({trial:true});
  const start=ok(rain.enter('r14-falls-01'));
  ok(plain.enter('r14-falls-01'));
  const move=rain.hint();
  assert.equal(rain.act(['tool','rainVeil',['swap',0,48]]).ok,false);
  const preview=rain.act(['tool','rainVeil',move]);
  const after=ok(preview);
  assert.deepEqual(after.board,start.board);
  assert.equal(after.moves,start.moves);
  assert.equal(after.turn,start.turn);
  assert.equal(ok(rain.resume()).tool.charges,0);
  assert.equal(rain.act(['tool','rainVeil']).reason,'tool-empty');
  const real=rain.act(move),comparison=plain.act(move);
  ok(real);ok(comparison);
  assert.deepEqual(real.frames.find(f=>f.kind==='clear').tiles,preview.preview.removed);
  assert.deepEqual(preview.preview.cells,preview.preview.removed.map(t=>t.index));
  assert.deepEqual(real.after.board,comparison.after.board);
  assert.deepEqual(real.after.goals,comparison.after.goals);
  assert.equal(ok(rain.restart()).tool.charges,1);
  const cup=Wind.create({trial:true});
  const tea=ok(cup.enter('r15-summit-01'));
  const i=tea.board.findIndex(t=>!t.special),j=tea.board.findIndex(t=>t.special);
  assert.equal(cup.act(['tool','sunSeed',j]).reason,'tool-target');
  const tool=['tool','sunSeed',i],served=cup.act(tool);
  ok(served);checkFrames(served,tool);
  assert.equal(served.after.board[i].special,'column');
  assert.equal(served.after.board[i].id,tea.board[i].id);
  assert.equal(served.after.tool.charges,0);
  assert.equal(cup.act(['tool','sunSeed',i]).reason,'tool-empty');
  assert.deepEqual(ok(cup.resume()),served.after);
  const tap=['activate',i],activated=cup.act(tap);
  ok(activated);checkFrames(activated,tap);
  assert.equal(activated.after.moves,tea.moves-2);
  assert.deepEqual(ok(cup.restart()).board,tea.board);
}
validateGuards();
validateRecovery();
validateTools();
stats.rejections=0;
stats.fixedRejections=0;
stats.invalidPairs={};
function tryBadMoves(g,v){
 const a=g.legalActions({tools:false});
 const fixed=v.board.flatMap((t,i)=>t.post?[i]:[]);
 function reject(x,y){
   const before=storage.getItem(keys.campaign),r=g.act(['swap',x,y]);
   assert.equal(r.ok,false);
   assert.equal(r.reason,'illegal-action',v.stageId);
   assert.deepEqual(g.snapshot(),v);
   assert.equal(storage.getItem(keys.campaign),before);
 }
 for(let x of fixed){
   assert(!a.some(t=>t.slice(1).includes(x)));
   const y=x%7===6?x-1:x+1;reject(x,y);reject(y,x);
   stats.fixedRejections+=2;
 }
 for(let i=0;i<49;i++)for(let j of [i+1,i+7]){
   if(j>=49||(j===i+1&&i%7===6)||fixed.includes(i)||fixed.includes(j))continue;
   if(v.board[i].special||v.board[j].special||a.some(t=>t.includes(i)&&t.includes(j)))continue;
   reject(i,j);stats.rejections++;stats.invalidPairs[v.stageId]=[i,j];return
 }
 throw Error('No isolated counterexample on '+v.stageId)
}
let game=create();
assert.deepEqual(game.list().map(s=>[s.id,s.number]),Wind.catalog.map((s,i)=>[s.id,i+19]));
ok(game.enter(Wind.catalog[0].id));
for(const [i,stage] of Wind.catalog.entries()){
  const w=routes[i];
  assert.equal(w.id,stage.id);
  assert.deepEqual(w.witness.map(x=>x.seed),stage.seedBank);
  assert.equal(new Set(stage.seedBank).size,w.witness.length,stage.id+' unique seeds');
  const seed=w.witness[0].seed;
  stats.snapshotNumbers.push(checkNumber(game,i,seed,'entry'));
  tryBadMoves(game,game.snapshot());
  const report=playRoute(game,stage,w.witness[0],()=>{
    const fresh=create();
    return {...fresh,resume(){
      const r=fresh.resume();
      checkNumber(fresh,i,seed,'midgame resume');
      stats.numberedRestores++;
      return r;
    }};
  });
  game=report.game;
  checkNumber(game,i,seed,'won');
  stats.numberedSeeds++;
  stats.moves+=w.witness[0].used;stats.clearWaves+=report.clears;stats.coldRestores++;
  assert.equal(report.v.firstClear,true);
  assert.equal(report.v.status,'won');
  assert.equal(game.list(stage.region).find(row=>row.id===stage.id).canResume,false);
  assert.equal(report.v.stageId,stage.id);
  assert.equal(game.act(w.witness[0].actions[0]).reason,'ended');
  const award=game.claim();ok(award);
  assert.equal(award.duplicate,false);
  assert.equal(award.newlyGranted[0].kind,'stage-postcard');
  stats.postcards++;
  const region=Wind.chapters.find(c=>c.id===stage.region);
  if(stage.ordinal===region.count){
    assert.equal(award.newlyGranted.length,2);
    assert.equal(award.newlyGranted[1].kind,'challenge-memento');
    assert.equal(game.claim(stage.region).duplicate,true);
    stats.regions++;stats.stamps++;
  }else assert.equal(award.newlyGranted.length,1);
  const reopened=create();
  assert.equal(reopened.list(stage.region).find(row=>row.id===stage.id).canResume,false);
  assert.deepEqual(ok(reopened.resume()),award.after);
  checkNumber(reopened,i,seed,'claimed resume');
  stats.numberedRestores++;
  stats.coldRestores++;
  assert.equal(reopened.claim().duplicate,true);
  assert.equal(reopened.claim(stage.id).duplicate,true);
  assert.equal(reopened.progress().records[stage.id].clears,1);
  game=reopened;
  const next=Wind.catalog[i+1];
  if(next)assert.equal(ok(game.next(),stage.id+' next').stageId,next.id);
  else assert.equal(game.next().reason,'no-next');
  stats.stages++;stats.seeds++;
  for(const alt of w.witness.slice(1)){
    const isolated=Wind.create({trial:true});
    ok(isolated.enter(stage.id,{seed:alt.seed}));
    checkNumber(isolated,i,alt.seed,'trial entry');
    const result=playRoute(isolated,stage,alt);
    checkNumber(result.game,i,alt.seed,'trial won');
    if(!next){
      assert.equal(result.v.nextStageId,null,'trial stays on last postcard');
      assert.equal(isolated.next().reason,'no-next');
    }
    assert.deepEqual(ok(isolated.resume()),result.v);
    checkNumber(isolated,i,alt.seed,'trial resume');
    stats.numberedSeeds++;stats.numberedRestores++;
    stats.coldRestores++;stats.moves+=alt.used;stats.clearWaves+=result.clears;stats.seeds++;
  }
}
assert.equal(stats.stages,285);assert.equal(stats.regions,53);assert.equal(stats.stamps,53);
const fixedFromMap=Wind.catalog.reduce((n,stage)=>{
 const p=stage.config.post;
 return n+(p?.boxes?.length||0)+(p?.routes?.length||(p?.route?.length?1:0));
},0);
assert.equal(fixedFromMap,156);
assert.equal(stats.rejections,285);
assert.equal(stats.fixedRejections,fixedFromMap*2);
assert.equal(stats.postcards,285);assert.equal(stats.seeds,904);
assert.equal(stats.numberedSeeds,904);assert.equal(stats.numberedRestores,stats.coldRestores);
assert.deepEqual(stats.snapshotNumbers,Array.from({length:285},(_,i)=>i+19));
assert.equal(Object.keys(game.progress().records).length,285);
assert.equal(game.regions().every(r=>r.complete&&r.claimed),true);
assert.equal(game.progress().claimedRegions.length,53);
assert.equal(game.progress().openedChests.length,285);
const s=Wind.catalog[0];
ok(game.enter(s.id));
const replay=playRoute(game,s,routes[0].witness[0]);
assert.equal(replay.v.firstClear,false);
assert.equal(game.claim().duplicate,true);
assert.equal(game.progress().records[s.id].clears,2);
untouched();
stats.legacyUnchanged=true;
stats.savedBytes=Buffer.byteLength(storage.getItem(keys.campaign));
console.log(JSON.stringify(stats,null,2));
