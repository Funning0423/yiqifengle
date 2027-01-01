/* Looking back over the springs, the lifted boat is still moored in
 * the real upper reach. The new bank lives in a different basis but
 * every cleat, sill and paddle point is rigidly transported with it. */
(function(W){
'use strict';
const {cos,sin,max,abs,PI}=Math,T=2*PI;
const {mix,tint,Shape}=W,{mount,ease,morning}=W.breakfast;
const C=W.caisson,H=W.liftBoat,L=W.liftGears,D=W.liftChannel;
const stop=C.shot(1),shelf=[-1.481,4.475,-25.912],yaw=-2.048;
const rot=p=>H.turn(p,yaw);
const origin=H.shift(shelf,rot(stop.boat.map(x=>-x)));
const place=p=>H.shift(origin,rot(p));
const tip=[.214,.564,-.033],water=0x498480;
function* crossing(o){
 const {s,part}=o;
 const horizon={};
 const scene=morning({ordinal:5},false);
 let last=-1;
 const anchor=part('泉 · 渡槽的石塞',false,(n,t)=>{
  if(!horizon.set){
   horizon.set=true;n.setPosition(...origin);n.setRotationFromEuler(0,yaw*C.D,0)
  }
  const now=s.windAt=s.reduced?0:(s.intro?.breeze??t);
  if(now!==last){
   scene.s.launch=H.pose(stop,0,now);scene.s.windAt=now;last=now;
   s.harbour=scene.s.launch
  }
 });
 anchor.holds=horizon;
 // Tie the outlet to the same abutment, above the projecting pipe.
 for(const side of [-1,1]){
  const at=D.shore(14.268+side*.293,1.609,-.2,true);
  anchor.box(...at,.079,.366,.061,0xd98351)
 }
 scene.s.stop=stop;scene.s.windAt=0;s.harbour=scene.s.launch=H.pose(stop,0,0);
 // Only the visible upper water and its piers are kept on this side.
 L.wheel(scene);yield;L.caissons(scene);yield;
 yield* D.install(scene,true);
 const frame=yield* H.launch(scene);
 const cargo=scene.part('泉 · 甲板的种子和花盆');
 cargo.restOn=frame;
 mount(cargo,W.nursery.load(true),.214,.335,-.033,.417);
 for(let i=0;i<2;i++)mount(cargo,W.nursery.load(false),...H.berth(4,i),W.liftSequence.scale);
 for(const g of scene.list){
  if(!g.restOn)g.restOn=horizon;
  if(g.restOn===horizon)g.sunFrame={origin,yaw};
  g.worldRack=false;g.noReflection=true;o.list.push(g)
 }
}
function shoot(o){
 // A ceramic pipe catches the overflow at the viaduct. Trace a single
 // gravity arc over the lip, ending inside the nearest limestone cup.
 const {part}=o;
 const pot=W.springRock.bowls[4];
 const first=place(D.shore(14.268,1.514,-.251,true));
 const a=place(D.shore(14.268,1.969,-.297,true));
 const end=[a[0]-.455,pot.y-.032,a[2]+.884];
 const spout=part('泉 · 桥下的陶管');
 spout.tube(first,a,.232,.241,0xc47b4e,23);
 spout.tube(a,H.shift(a,[-.018,-.002,.021]),.254,.254,0xffdc99,23);
 const stream=part('泉 · 桥下的一泓水');stream.cove='water';
 stream.noReflection=true;
 stream.patch(18,23,(u,v)=>{
  const t=v*v,r=.144*(1-.394*t)+.018*sin(4.517*v+9.443*u),theta=T*u;
  const pos=a.map((x,i)=>x+(end[i]-x)*(i===1?t:v));
  const c=cos(theta)*r,d=sin(theta)*r;
  const b=H.turn([d,c*cos(1.038*v),c*sin(1.038*v)],yaw+PI/2);
  return [...H.shift(pos,b),[u,.56*v,v,.5]]
 });
 const foam=part('泉 · 陶管下的水花',true);
 foam.fade(end[0],pot.y+.037,end[2],.317,.302,0xfffce2,.69,23)
}
W.springRise=Object.freeze({crossing,shoot,place,rot,origin,shelf,yaw,tip});
})(window.WindSpace);
