'use strict';
const assert = require('node:assert/strict');
const Wind = require('./campaign.js');
const routes = require('./witnesses.json');
const {keys} = Wind;
function fixture() {
  const main = {version:3,records:Array.from({length:12},()=>({bestStars:1,clears:1,bestScore:200,bestMoves:1}))};
  const r5 = {version:1,format:'r5-progress-1',packId:'regional-r05',records:{},claimedRegions:['lake']};
  for(let i=1;i<=6;i++)r5.records['r04-lake-0'+i]={bestStars:2,clears:1,bestScore:320,bestMoves:5};
  const init={[keys.mainline]:JSON.stringify(main),[keys.regional]:JSON.stringify(r5)};
  const storage=Wind.memoryStorage(init);
  const set=storage.setItem.bind(storage);
  storage.setItem=(key,value)=>{assert.equal(key,keys.campaign);set(key,value);};
  const untouched=()=>Object.entries(init).forEach(([k,v])=>assert.equal(storage.getItem(k),v));
  return {storage,untouched};
}
const ok=(result,where='')=>{assert(result.ok,where+' '+result.reason+' '+result.toast);return result.after;};
function checkFrames(result,action){
  const {before,after,frames}=result;
  assert.equal(frames[0].kind,action[0]==='tool'?'tool':'action');
  assert.equal(frames.at(-1).kind,'scene');
  let bells=before.regionPieces;
  let board=before.board,score=before.score,clears=0,spring=0,gust=0;
  for(const frame of frames){
    assert.equal(frame.before.length,49);assert.equal(frame.after.length,49);
    assert.deepEqual(frame.before,board,frame.kind+' board continuity');
    board=frame.after;
    if(frame.kind==='clear'){
      clears++;
      if(bells.some(t=>t.mate!=null)){
        // Compute adjacency from the original removals. Duplicating an
        // event or letting an echo wake its source will fail this check.
        const hit=i=>frame.tiles.some(t=>Math.abs(t.index%7-i%7)+Math.abs(Math.floor(t.index/7)-Math.floor(i/7))<=1);
        for(const p of bells){
          const find=kind=>frame.events.filter(e=>e.kind===kind&&e.index===p.index);
          const inc=!p.done&&(hit(p.index)||hit(p.mate));
          const ringing=frame.piecesAfter.find(x=>x.index===p.index);
          assert.equal(ringing.progress,p.progress+Number(inc));
          assert.equal(ringing.progress,frame.piecesAfter.find(x=>x.index===p.mate).progress);
          assert.equal(find('chime-rang').length,Number(inc));
          assert.equal(find('chime-complete').length,Number(inc&&ringing.done));
          assert.equal(find('wind-echo').length,Number(inc&&!hit(p.index)));
          if(find('wind-echo').length)assert.equal(find('wind-echo')[0].from,p.mate);
        }
        bells=frame.piecesAfter;
        assert.equal(frame.goalsAfter.chimes,bells.filter(t=>!t.done).length);
      }
      for(let event of frame.events||[])if(event.kind==='spring-open')spring++;
      for(let effect of frame.wave.effects||[])if(effect.kind==='season-wind'){
        assert.equal(spring,1);assert.equal(frame.wave.removed.length,49);
        assert.equal(new Set(frame.wave.removed.map(t=>t.index)).size,49);
        gust++;
      }
      for(let h of frame.wave.postHits||[])if(h.kind==='box'){
        assert.equal(frame.before[h.index].layers,h.before);
        assert.equal(h.after,h.before-1);
        if(h.after)assert.equal(frame.after[h.index].layers,h.after);
        else assert.equal(frame.after[h.index],null)
      }
      score+=frame.wave.scoreDelta;
      for(const t of frame.tiles){
        assert.equal(frame.before[t.index].id,t.id);
        assert.equal(frame.after[t.index],null);
      }
    }
    if(frame.kind==='drop'){
      for(const d of [...frame.changes.moved,...frame.changes.spawned]){
        assert.equal(board[d.to].id,d.id);
        if(d.belowPost){
          assert(frame.changes.spawned.includes(d));
          assert(frame.before[d.from]?.post,'new piece below a postal barrier must start at a post object');
          assert(!frame.before.some(t=>t&&t.id===d.id),'new id below post');
        }else if(d.from>=0)assert.equal(frame.before[d.from].id,d.id);
        else assert(!frame.before.some(t=>t&&t.id===d.id),'new id above board');
        assert(d.from<d.to&&((d.to-d.from)%7===0),'gravity must follow a column');
        for(let j=d.from+7;j<=d.to;j+=7)if(j>=0)assert(!frame.before[j]?.post,'no fall through a post object');
      }
    }
    if(frame.kind==='post'){
      const x=frame.from,y=frame.to,lane=before.postRoutes?.find(r=>r.includes(x))||before.postRoute,u=lane.indexOf(x);
      assert(u>=0&&y===lane[u+1]);
      assert.equal(frame.before[x].post,'cart');
      assert(!frame.before[y].post);
      for(let j=0;j<49;j++)if(j!==x&&j!==y)assert.deepEqual(frame.before[j],board[j]);
      if(frame.delivered){
        assert.equal(y,lane.at(-1));
        const remaining=board.filter(t=>t?.post==='cart').length;
        assert.equal(frame.goalsAfter.deliveries,remaining);
        assert.equal(remaining+1,frame.before.filter(t=>t?.post==='cart').length);
        assert(!frame.before.some(t=>t?.id===board[x].id));
        assert.deepEqual(board[y],frame.before[y]);
        score+=80;
      }else{
        assert.deepEqual(board[x],frame.before[y]);
        assert.deepEqual(board[y],frame.before[x]);
      }
    }
    assert.equal(frame.scoreAfter,score);
  }
  if(before.region==='flowerclock'||before.region==='firclock'){
    assert(Number.isSafeInteger(before.petals)&&before.petals>=0);
    assert.equal(after.petals,before.petals+clears,'clock follows real clears');
  }else assert(!Object.hasOwn(after,'petals'),'clock state leaked into other locations');
  if(before.region==='windcourt'){
    assert.equal(spring,before.roots.length&&!after.roots.length?1:0);
    assert.equal(gust,spring);
  }
  if(action[0]!=='tool')assert(clears>0);
  assert.equal(after.moves,before.moves-1);
  assert.deepEqual(board,after.board);
  assert.equal(score,after.score);
  const end=frames.at(-1);
  assert.deepEqual(end.mossAfter,after.moss);
  assert.deepEqual(end.rootsAfter,after.roots);
  assert.deepEqual(end.goalsAfter,after.goals);
  assert.deepEqual(end.beaconTargetAfter,after.beaconTarget);
  assert.deepEqual(end.piecesAfter,after.regionPieces);
  assert.equal(new Set(after.board.map(t=>t.id)).size,49);
  return clears;
}
function playRoute(game,stage,witness,cold){
  let v=game.snapshot(),clears=0;
  assert.equal(v.stageId,stage.id);
  assert.equal(v.seed,witness.seed);
  assert.equal(v.moves,stage.config.moves);
  assert.equal(v.status,'playing');
  for(const [i,action] of witness.actions.entries()){
    const r=game.act(action);
    v=ok(r,stage.id+' #'+i);
    clears+=checkFrames(r,action);
    if(cold&&i===Math.floor(witness.used/2)){
      const fresh=cold();
      assert.deepEqual(ok(fresh.resume()),v);
      game=fresh;
    }
  }
  assert.equal(v.status,'won',stage.id);
  assert(Object.values(v.goals).every(x=>x===0));
  assert.equal(v.moves,stage.config.moves-witness.used);
  assert.equal(v.stars,1+Number(v.moves/v.totalMoves>=.25)+Number(v.moves/v.totalMoves>=.5));
  return {game,clears,v};
}
function smoke(){
  const {storage,untouched}=fixture(),create=()=>Wind.create({storage});
  const s=Wind.catalog[0],w=routes[0].witness[0];
  let game=create();
  assert.equal(game.list().length,285);
  assert.equal(game.list().at(-1).id,'r57-elephantbend-05');
  assert.equal(game.enter('r06-coast-02').reason,'locked');
  assert.equal(game.enter('r09-spring-01').reason,'locked');
  assert.equal(storage.getItem(keys.campaign),null);
  const fresh=ok(game.enter(s.id)),original=storage.getItem(keys.campaign);
  assert.equal(game.act(['swap',0,48]).ok,false);
  assert.equal(storage.getItem(keys.campaign),original);
  assert.deepEqual(game.snapshot(),fresh);
  const other=create();ok(other.resume());
  const set=storage.setItem;
  storage.setItem=()=>{};
  assert.equal(game.act(w.actions[0]).reason,'save-failed');
  assert.deepEqual(game.snapshot(),fresh);
  storage.setItem=set;
  const result=playRoute(game,s,w,create);
  game=result.game;
  assert.equal(other.act(w.actions[0]).reason,'stale-save');
  assert.equal(game.progress().records[s.id].clears,1);
  assert.equal(game.claim('coast').reason,'region-incomplete');
  assert.equal(game.claim().newlyGranted[0].kind,'stage-postcard');
  const reopened=create();
  assert.equal(ok(reopened.resume()).status,'won');
  assert.equal(reopened.claim().duplicate,true);
  assert.equal(reopened.progress().records[s.id].clears,1);
  assert.equal(ok(reopened.next()).stageId,'r06-coast-02');
  untouched();
  return {id:s.id,seed:w.seed,moves:w.used,waves:result.clears,outcome:result.v.status,stars:result.v.stars,
    coldRestore:true,legacyUnchanged:true,duplicateBlocked:true,staleWriterBlocked:true,silentWriteBlocked:true};
}
if(require.main===module)console.log(JSON.stringify(smoke(),null,2));
module.exports={Wind,keys,routes,fixture,ok,checkFrames,playRoute,smoke};
