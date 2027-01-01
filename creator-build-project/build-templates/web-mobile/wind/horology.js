/* The sheltered table and the seed bed share a cable and a moving
 * pointer. The hill carries no regular grid or second ground plane. */
(function(W){
'use strict';
function* create(stage,house){
 const o=W.breakfast.morning(stage,false),s=o.s;
 s.bouquet=false;s.horology=true;
 if(house){
  s.firclock=true;
  W.woodBird.drive(o);
  yield* W.firHome.inside(o);
  W.birdHouse.loft(o);
  W.birdHouse.perch(o);
  yield;
  W.woodBird.woodpecker(o);
  W.woodBird.chains(o);
  W.woodBird.bellows(o);
  yield;
  W.hourFeed.doors(o);
  yield* W.firHome.meadow(o)
 }else{
  s.flowerclock=true;
  W.gardenHour.pointer(o);
  yield* W.flowerHill.ground(o);
  yield* W.flowerHill.dial(o);
  W.hourFeed.twigs(o);
  yield;
  yield* W.hourLake.keep(o);
  yield* W.hourLake.lake(o);
  W.hourMail.launch(o);
  W.firHome.lodge(o)
 }
 yield;
 s.sunField=yield* W.valleySun.gather(o);
 const cells=Array.from({length:49},(_,i)=>[i%7-3,.008,Math.floor(i/7)-3]);
 return {parts:o.list.filter(g=>g.indices.length),summer:s,cells,
  sky:o.shift(0x618ecc,0x3279c3),fog:o.shift(0xffdab0,0xc2e8e1),skySlope:2.864,
  sunTint:o.shift(0xffd398,0xfff3d1),pitch:house?17.94:18.326,yaw:house?-4.673:-8.39,
  distance:house?15.91:28.382,aim:house?-5.864:-7.546,
  playPitch:76.62,scenicFov:()=>house?44.81:46.61}
}
for(const key of ['flowerclock','firclock']){
 W.approaches[key]=stage=>create(stage,key==='firclock');
 W.locations[key]=stage=>W.finishScenery(W.approaches[key](stage))
}
})(window.WindSpace);
