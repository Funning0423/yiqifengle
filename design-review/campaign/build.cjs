'use strict';
const fs = require('node:fs');
const path = require('node:path');

const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const here = __dirname;
const root = path.resolve(here, '../..');
const scripts = 'creator-build-project/assets/scripts';
const local = path.join(root, scripts);
const r05 = 'regional-r05/runtime/';
// A checkout can author levels offline. Replay inputs and identities
// are pinned here independently of any live progress or local Git refs.
const art=path.join(root,'creator-build-project/build-templates/web-mobile/wind');
const regDir=path.join(here,'pinned');
const coast=path.join(regDir,'coast.js');
const stages = require(path.join(local, r05, 'index.js')).allStages.slice(18);
const chapters = require('./chapters.cjs');
const finale = require('./finale.cjs');
const passage = require('./next.cjs');
const beyond = chapters.slice(9).map(c=>c.id);
const read = p => fs.readFileSync(p, 'utf8');
const write = (p,s) => fs.writeFileSync(path.join(here,p), s);
const digest = b => createHash('sha1').update('blob '+Buffer.byteLength(b)+'\0').update(b).digest('hex');
const manifest = {references:{'scene/coast08-09':'c9aa9eb','region/mossgarden-wireup':'a6d5c5a',localRegions:'262d214'},files:{}};
function pin(key, file, expected) {
  const bytes=fs.readFileSync(file), id=digest(bytes);
  assert.equal(id,expected,'Unexpected source '+file);
  manifest.files[key]=id;
  return bytes.toString('utf8');
}
const eng='r4-cloud-compat/runtime/engine.js';
const engine = pin(eng, path.join(local,eng), 'a50eb5958e516be7a31f7775e94ab04956b6456f');
const session = pin(r05+'regional-session.js', path.join(local,r05,'regional-session.js'), '18e9b8bedd18aa4c071c222d2352d95355a4d521');
const guide = pin(r05+'rule-guide.js', path.join(local,r05,'rule-guide.js'), '2246b9ef02ee182664a31ae59606b82e89182abd');
const coastSource=pin('coast/'+r05+'index.js', coast, '8e4ea2b57be3e2f3e4520cd49ae0e7c209f9a2a1');
const between = (src,a,b) => {const start=src.indexOf(a), end=src.indexOf(b,start+1); assert(start>=0 && end>start);return src.slice(start,end);};
assert.equal(between(coastSource,'var coastPlayable=','function coastStages').trim(),
             between(read(path.join(local,r05,'index.js')),'var coastPlayable=','function coastStages').trim());
const identities=require('./pinned/hashes.json');
const blobs=new Map(Object.entries(identities).map(([file,id])=>[file.startsWith('tools/')?file:scripts+'/'+file,id]));

for(const k of [eng,r05+'regional-session.js',r05+'rule-guide.js']) assert.equal(blobs.get(scripts+'/'+k),manifest.files[k]);
const oldWitnesses=[];
for(const c of chapters.slice(1,9)){
  const folder=({snow:'snowpass',cloud:'cloudsea',spring:'hotspring'})[c.id]||c.id;
  const file=r05+(c.id==='snow'?folder:c.id)+'-levels-data.js';
  pin(file,path.join(local,file),blobs.get(scripts+'/'+file));
  const wf='tools/'+folder+'/witnesses.json';
  const w=JSON.parse(pin(wf,path.join(regDir,wf),blobs.get(wf)));
  assert.equal(w.length,c.count);
  for (const x of w) {
    const row=stages.find(s=>s.id===x.id);
    assert.deepEqual(row.seedBank,x.witness.map(w=>w.seed));
    for (const z of x.witness) assert(z.actions.length<=row.config.moves);
  }
  oldWitnesses.push(...w);
}
const rows=stages.concat(finale,passage,require('./homebound.cjs'),require('./invitation.cjs'),require('./album.cjs'),require('./breezes.cjs'),require('./highwind.cjs'),require('./tideway.cjs'),require('./windward.cjs'),require('./airmail.cjs'),require('./rainlight.cjs'),require('./reedbank.cjs'),require('./glowwood.cjs'),require('./firing.cjs'),require('./dawn.cjs'),require('./mountain.cjs'),require('./theatre.cjs'),require('./upstream.cjs'),require('./horology.cjs'),require('./wax.cjs'),require('./shelter.cjs')).map(stage=>({...stage,seedBank:stage.seedBank.slice()}));
// Checkpoint signatures cover rules, goals and stage identity. An accepted
// old seed keeps the original replay path even when the first draw changes.
const openings=new Map(require('./opening-paths.json').map(x=>[x.id,x.witness[0]]));
for(const stage of rows){
 const opt=openings.get(stage.id);
 if(opt)stage.seedBank=[opt.seed,...stage.seedBank.filter(s=>s!==opt.seed)];
}
assert.equal(rows.length,285);
assert.equal(new Set(rows.map(s=>s.seedBank[0])).size,rows.length,'repeated fresh seed');
assert.equal(new Set(rows.map(s=>s.id)).size,rows.length);
for(const c of chapters)assert.deepEqual(rows.filter(s=>s.region===c.id).map(s=>s.ordinal), Array.from({length:c.count},(_,i)=>i+1));
for(const s of rows){
  assert((s.config.goals.chimes||0)===(s.rules.chimes||[]).length);
  assert((s.config.goals.moss||0)<=s.config.moss.length);
  assert((s.config.goals.roots||0)<=s.config.roots.length);
  assert((s.config.goals.beacons||0)===(s.config.beacons||[]).length);
  if(s.config.runnel){
    const lane=s.config.runnel;
    assert(lane.length>=3 && s.config.beacons.length===3 && lane[0]===s.config.beacons[2],s.id);
    assert.equal(new Set(lane).size,lane.length,'repeated cell in '+s.id);
    for(const [j,index] of lane.entries()){
      assert(Number.isInteger(index)&&index>=0&&index<49,s.id);
      if(j){
        const prev=lane[j-1];
        assert(Math.abs(index%7-prev%7)+Math.abs(Math.floor(index/7)-Math.floor(prev/7))===1,s.id+' channel gap')
      }
    }
  }
  const bells=s.rules.chimes||[];
  for(const t of bells)if(t.mate!==undefined){
    assert(t.index!==t.mate&&t.hits>0&&t.hits<=3);
    assert(bells.filter(u=>u.index===t.mate&&u.mate===t.index&&t.hits===u.hits).length===1,'unpaired chime in '+s.id);
    assert((t.index%7===t.mate%7||Math.floor(t.index/7)===Math.floor(t.mate/7)),'strands must follow the shelf');
    assert(!s.config.post?.routes.some(lane=>lane.includes(t.index)),'bell in waterway');
  }
}
// Build the visible and screen-reader labels from the same registrations
// used to sculpt the board. Headless rules and printed goals use them too.
function registeredNames(){

 const vm=require('node:vm'),scope=vm.createContext({window:{}});
 const modules=['landscape.js','souvenirs.js',...fs.readdirSync(art).filter(f=>/^tokens-[a-z]+\.js$/.test(f)).sort()];
 for(const f of modules)vm.runInContext(read(path.join(art,f)),scope,{filename:f});
 const labels=scope.window.WindSpace.tokenNames;
 for(const c of chapters)assert(labels[c.id]?.length===6,'Missing pieces for '+c.id);
 return Object.fromEntries(chapters.map(c=>[c.id,Array.from(labels[c.id])]));
}
function runtime(){
  // Keep the matching engine byte-for-byte inside a private UMD scope.
  // The post-garden route uses the same neighbor, persistence and chime semantics.
  const sess=session
    .replace("var Engine = require('../../r4-cloud-compat/runtime/engine'), ruleGuide = require('./rule-guide');","")
    .replace("'harbor','mossgarden']","'harbor','mossgarden','"+beyond.join("','")+"']")
    .replaceAll("||region==='mossgarden'","||region==='mossgarden'"+beyond.map(id=>"||region==='"+id+"'").join(''))
    .replace("if(!removed.some(function(t){return neighbors(p.index).indexOf(t.index)>=0;}))return;p.progress++;",
      "if(!Homebound.resonates(p,removed,events,neighbors))return;p.progress++;")
    .replace("this.engine.bombs=0;","this.engine.bombs=0;Homebound.install(this.engine);")
    .replace("var regional=this._regional(wave);","var regional=this._regional(wave);Homebound.effects(this,wave,regional);")
    .replace("var drops=e.fall();frames.push({kind:'drop',changes:copy(drops),board:copy(e.board)});","$&Homebound.shift(this,wave,frames);")
    .replace('obstacleHits:copy(wave.obstacleHits)','obstacleHits:copy(wave.obstacleHits),beaconHit:wave.beaconHit,beaconCursor:wave.beaconCursor,specialTriggered:copy(wave.specialTriggered),scoreDelta:wave.scoreDelta');
  assert(sess.includes('Homebound.resonates(p,removed,events,neighbors)'),'missed bell hook');
  const gui=guide.replace('function guide(session)',beyond.map(id=>'RULES.'+id+'=').join('')+"RULES.mossgarden;\nfunction guide(session)");
  const aliases=between(coastSource,'function coastSignature','// Descriptor for the chapter entry surface.');
  const core=`
var Engine=(function(module,globalThis,self){\n${engine}\nreturn module.exports;})({exports:{}},null,null);
var ruleGuide=(function(module){\n${gui}\nreturn module.exports;})({exports:{}});
var Session=(function(module){\n${sess}\nreturn module.exports;})({exports:{}});
var copy=Session.copy,freeze=Session.freeze,P=Session.prototype;
${read(path.join(here,'homebound.js'))}
var catalog=freeze(${JSON.stringify(rows)});
var chapters=freeze(${JSON.stringify(chapters)});
var localNames=freeze(${JSON.stringify(registeredNames())});
var byId=Object.create(null);
catalog.forEach(function(s){byId[s.id]=s;});
function getStage(id){return typeof id==='string'&&byId[id]||null;}
${aliases}
`;
  assert(!core.includes('require('),'runtime must run without a loader');
  return core;
}
function bundle(code){
  return `// Generated by build.cjs using the pinned sources in provenance.json. Edit the source files.
(function(root,factory){
  if(typeof module==='object' && module && module.exports) module.exports=factory();
  else root.WindCampaign=factory();
})(typeof globalThis!=='undefined'?globalThis:typeof self!=='undefined'?self:this,function(){
'use strict';
${runtime()}
${code}
});
`;
}
if(require.main===module){
  const extra=require('./charted.json');
  const all=oldWitnesses.concat(extra,require('./passage-paths.json'),require('./homebound-paths.json'),require('./invitation-paths.json'),require('./album-paths.json'),require('./breezes-paths.json'),require('./highwind-paths.json'),require('./tideway-paths.json'),require('./windward-paths.json'),require('./airmail-paths.json'),require('./rainlight-paths.json'),require('./reedbank-paths.json'),require('./glowwood-paths.json'),require('./firing-paths.json'),require('./dawn-paths.json'),require('./mountain-paths.json'),require('./theatre-paths.json'),require('./upstream-paths.json'),require('./horology-paths.json'),require('./wax-paths.json'),require('./shelter-paths.json'));
  const witnesses=rows.map(s=>{
    const w=all.find(w=>w.id===s.id);
    assert(w,'Missing witness '+s.id);
    const fresh=openings.get(s.id);
    const map=new Map(w.witness.map(q=>[q.seed,q]));
    if(fresh&&!map.has(fresh.seed))map.set(fresh.seed,fresh);
    const witness=s.seedBank.map(seed=>map.get(seed));
    assert.equal(witness.length,map.size);
    assert.deepEqual(witness.map(z=>z.seed),s.seedBank,'Seed coverage '+s.id);
    return {...w,witness};
  });
  // The authoring bundle and the in-game Web copy are a single release unit.
  // Only the explicit build command writes them. Importing the module is read-only.
  const generated=bundle(read(path.join(here,'adapter.js')));
  write('campaign.js',generated);
  fs.writeFileSync(path.join(art,'campaign.js'),generated);
  write('关卡表.md',require('./catalogue.cjs')(rows,witnesses,registeredNames()));
  write('catalog.json',JSON.stringify({chapters,stages:rows},null,2)+'\n');
  write('witnesses.json','[\n'+witnesses.map(w=>JSON.stringify(w)).join(',\n')+'\n]\n');
  write('provenance.json',JSON.stringify(manifest,null,2)+'\n');
  console.log('catalog',rows.length,'witnesses',witnesses.reduce((n,w)=>n+w.witness.length,0));
}
module.exports={rows,chapters,oldWitnesses,bundle};
