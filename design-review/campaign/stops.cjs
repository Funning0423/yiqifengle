'use strict';
// The path replay file fixes the three actual starts. During authoring an
// empty file provides non-overlapping seed ranges that can be calibrated.
module.exports=function stops(contentRevision,paths){
 const seeds=Object.fromEntries(paths.map(s=>[s.id,s.witness.map(w=>w.seed)]));
 return function place(n,region,levels){
  return levels.map(([name,moves,goals,setup,note,failHint],i)=>{
   const id='r'+n+'-'+region+'-0'+(i+1);
   const start=4601+250*(n-34)+50*i;
   const {boxes=[],lanes=[],tide=[],lights=[],links=[],magic=[]}=setup;
   const chimes=links.flatMap(([index,mate,hits])=>[{index,mate,hits},{index:mate,mate:index,hits}]);
   const config={moves,goals,roots:[],moss:tide,beacons:lights,starters:magic.map(([index,special])=>({index,special}))};
   if(boxes.length||lanes.length)config.post={boxes:boxes.map(([index,layers])=>({index,layers})),routes:lanes,route:lanes[0]||[]};
   return {id,region,ordinal:i+1,name,contentRevision,
    intendedBand:['introduce','discover','combine','combine','story'][i],
    seedBank:(seeds[id]||[start,start+1,start+2]).slice(),config,rules:{chimes},tool:null,note,failHint};
  })
 }
};
