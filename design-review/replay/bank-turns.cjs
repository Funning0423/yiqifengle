'use strict';
// For a shot entirely in one world, a screen-coverage test is backwards.
// Drive the real Bridge, ChapterSpace.turnAtBank + both endpoint transforms.
// Only the Creator node and GPU are doubles. Visible continuity is also
// checked in the actual Web player, independently of these fixtures.
const A=require('node:assert/strict');
const local=require('node:fs').existsSync(__dirname+'/../client/wind/landscape.js'),lib=local?'../client/wind/':'./';
global.window=global;
for(const name of ['landscape','workbench','breakfast','souvenirs','tokens-playhouse','folio','valley-air','valley-sun','caisson-motion','lift-gears','lift-boat','lift-channel','nursery','towpath','lift-sequence','tilt-feed','cloudrail','lake-steamer','steamer','boatlift','tokens-springsteps','spring-rock','spring-tide','spring-water','spring-slide','spring-flow','spring-bloom','spring-rise','spring-banks','springsteps','passage','way-close','studio']){
 require(lib+name+'.js')
}
const W=global.WindSpace;
class Vec3{
 constructor(x,y,z){Object.assign(this,{x,y,z})}
}
const xyz=({x,y,z})=>[x,y,z];
const assertClose=(a,b,label)=>{
 A.equal(a.length,b.length);
 const err=Math.max(...a.map((n,i)=>Math.abs(n-b[i])));
 A(err<1e-5,label+' '+err+' '+JSON.stringify({a,b}))
};
class Node{
 constructor(name){this.name=name;this.active=true;this.scale=[1,1,1];this.r=[0,0,0];this.isValid=true}
 setPosition(...p){this.position=this.worldPosition=new Vec3(...p)}
 setRotationFromEuler(...r){this.r=r}
 setScale(...s){this.scale=s}
 lookAt(at){
  const d=xyz(at).map((x,i)=>x-xyz(this.position)[i]);
  this.forward=new Vec3(...d.map(x=>x/Math.hypot(...d)))
 }
 destroy(){A(this.isValid);this.isValid=false}
}
function game(region,ordinal,won){
 const start=ordinal===1?{type0:14}:ordinal===2?{moss:8}:ordinal===3?{beacons:3}:{deliveries:ordinal-3};
 return {region,ordinal,turn:won?12:0,scene:{phase:'day'},initialGoals:start,goals:won?{}:start,status:won?'won':'playing'}
}
async function passage(key){
 const lock=key==='boatlift',stash=lock?'水梯 · 上一程的花种':'泉 · 收好的种袋';
 const stage=game(key,1,false),art=W.locations[key](stage),s=art.summer,eye=new Node('TravelLens'),nodes=[];
 const cc={Node,Vec3,Material:class extends Node{initialize(){}},gfx:{CullMode:{NONE:0}},
  director:{getScene(){return {addChild(n){nodes.push(n)}}},once(_,fn){fn()}},Director:{EVENT_AFTER_DRAW:1}};
 const actors=[lock?'水梯 · 走出小剧场的船':'泉 · 漂走的小花托 0',stash];
 if(!lock)actors.push('泉 · 漂走的小花托 1','泉 · 漂走的小花托 2');
 const actions=actors.map(name=>art.parts.find(g=>g.name===name).animate);
 const state={},root={},cam={},times=[];
 const v=Object.assign(Object.create(W.ChapterSpace.prototype),{cc,key,art,root,eye,cam,state,reduced:false,clock:10,
  playPitch:art.playPitch,studying:false,sync(t){A.deepEqual(t,[])},reserve:0});
 function read(){
  const row=[...xyz(eye.worldPosition),...xyz(eye.forward),cam.fov];
  for(const fn of actions){
   const n=new Node();fn(n,v.clock,state);
   row.push(+n.active);
   if(n.active)row.push(...xyz(n.position),...n.scale,...n.r)
  }
  A(row.every(Number.isFinite));return row
 }
 const rows=[],legs=[];
 v.tween=async(ms,pose)=>{
  times.push(ms);
  const steps=Math.ceil(ms*.06);
  let first,last;
  for(let f=0;f<=steps;f++){
   if(f)v.clock+=ms/steps*.001;
   s.step(v.clock,state);pose(f/steps);
   const row=read();
   A(row[1]>.65&&row[5]<-.04&&row[6]>21&&row[6]<62,'camera behind the bank '+key+' '+row.slice(0,7));
   if(last){
    A(Math.hypot(...row.slice(0,3).map((x,j)=>x-last[j]))<.99);
    A(Math.hypot(...row.slice(3,6).map((x,j)=>x-last[j+3]))<.07)
   }
   if(!f)first=row;
   last=row
  }
  rows.push({first,last,steps});return true
 };
 for(let k=0;k<4;k++){
  const next=game(key,k+2,false),won=game(key,k+1,true);
  const {yaw,pitch,distance,aim}=art;
  Object.assign(v,{yaw,pitch,distance,aim,celebrating:true});
  v.updateState(won);s.reset(won,v.clock);s.begin(v.clock);
  state.docked=k===3?[true]:[];
  v.clock+=9;s.step(v.clock,state);
  const frame=s.follow(v);frame(1);
  const from=read(),ride=W.roundTheBend(v,next);
  A(ride.stay&&ride.land===root);A(!legs.includes(ride.plan));legs.push(ride.plan);
  await ride.depart(v);
  assertClose(rows.at(-1).first,from,'departure '+k);
  A.equal(s.handover,1);
  const before=rows.at(-1).last;
  await ride.arrive(v);
  A.equal(s.k,k+1);A.equal(s.handover,0);A.equal(art,v.art);A.equal(v.root,root);
  A.equal(state.status,'playing');A.equal(state.turn,0);A.deepEqual(state.docked,[]);
  const after=rows.at(-1);
  assertClose(before,after.first,'handover '+k);
  assertClose(after.last,read(),'arrival '+k);
  if(k===3)A.equal(after.first[17],1,'seed still onboard');
  ride.dispose()
 }
 A(nodes.every(n=>!n.isValid));
 A.equal(times.length,8);
 return {key,legs,times,samples:rows.reduce((a,x)=>a+x.steps+1,0)}
}
module.exports=passage;
if(require.main===module)(async()=>{for(const key of ['boatlift','springsteps'])console.log(JSON.stringify(await passage(key)))})().catch(e=>{console.error(e);process.exitCode=1});
