/* White springs. The player can trace the water in both directions,
 * from the aqueduct to the landing slots and on to the lower village. */
(function(W){
'use strict';
const {floor}=Math;
function* create(stage){
 const o=W.breakfast.morning(stage,false),s=o.s;
 s.bouquet=false;s.springsteps=true;
 W.springFlow.control(o);
 yield* W.springRock.valley(o);
 yield;
 W.springSlide.cuts(o);
 W.springFlow.lace(o);
 yield;
 W.springBloom.place(o);
 yield;
 yield* W.springRise.crossing(o);
 W.springRise.shoot(o);
 yield;
 yield* W.springBanks.countryside(o);
 W.springBanks.bath(o);
 yield* W.springBanks.olives(o);
 s.sunField=yield* W.valleySun.gather(o);
 const cells=Array.from({length:49},(_,i)=>[i%7-3,.008,floor(i/7)-3]);
 return {parts:o.list.filter(g=>g.indices.length),summer:s,cells,
  sky:o.shift(0x3d85c7,0x2564ac),fog:o.shift(0xc1e5e3,0xb8dedc),skySlope:2.622,
  sunTint:o.shift(0xffd495,0xfff2ce),pitch:17.19,yaw:-6.472,distance:31.128,aim:-5.616,
  playPitch:76.62,scenicFov:q=>49.817+.01*q}
}
W.approaches.springsteps=create;
W.locations.springsteps=stage=>W.finishScenery(create(stage));
})(window.WindSpace);
