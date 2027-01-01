/* Seven little traps. The first is a living stem with a dew drop.
 * The second is a conifer shutter on the front of the clock's seed
 * chest. A batch owns the actual spawned pieces and drives both. */
(function(W){
'use strict';
const {sin,cos,PI,abs,min,max}=Math,T=2*PI;
const {clip,tint,mix,Shape}=W,{ease,mount,slab}=W.breakfast;
const {pulley}=W.tiltFeed,bin=W.pantrySources;
const bud={reach:.659,release:.076,span:1.342},
 oak={reach:.708,release:.072,span:1.378};
const green=0x43834d,stem=0x347257,leaf=0xcbcf61,ivory=0xffefb8,amber=0xfcb645;
const dark=0x653c28,cedar=0x266055,walnut=0x904722,cherry=0xb46c3a,brass=0xe69834;
const L=.647,deg=180/PI,baseY=.037,baseZ=-4.571;
function engaged(b,i){
 if(!b?.top||!b.live)return false;
 for(const e of b.entries.values())if(e.col===i&&!e.under&&e.j===0)return true;
 return false
}
function bending(i,lift,age){
 const rest=.279+.061*cos(i*2.718);
 return rest+lift*(.965-.081*cos(i*2.714))-.339*sin(PI*ease(.082,.688,age))
}
function sway(b,i){
 return engaged(b,i)?bending(i,pulley(b,i),b.progress):bending(i,0,-1)
}
function cradle(i,age){
 const p=.616*ease(.922,1,age);
 return seat(bending(i,ease(.05,1,p)*.89,p-1))
}
function seat(a){
 return [baseY+(L+.086)*cos(a),baseZ+(L+.086)*sin(a)]
}
function grow(b,k,u){
 const a=sway(b,k.col),[y,z]=seat(a),p=ease(.052,1,u),h=sin(p*PI);
 return [k.x-.046*sin(T*p),y+(k.y+bud.release-y)*p+.302*h,z+(k.edge-z)*p,
   a*deg*(1-ease(.042,.477,u))-14.63*h,16.24*h,4*sin(T*p)]
}
function twigs(o){
 const {part,s}=o;
 const hedge=part('花钟 · 花茎旁的地锦');
 for(let i=0;i<7;i++){
  const x=i-3;
  // Only the column that will refill moves. The cup and the toe of
  // the new piece have a common pose until the stem releases it.
  const g=part('花钟 · 第 '+(i+1)+' 颗小弹簧',false,(n,t,v)=>{
   n.setPosition(x,baseY,baseZ);
   // As the foot reaches the lawn, just its own stem springs back.
   // A new loaded flower takes precedence over an old recoil.
   const u=clip((t-s.rebound[i])/.404),kick=s.reduced||v?.supply?.progress<0?0:
    sin(u*2.74*PI)*(1-u)**2;
   n.setRotationFromEuler(deg*sway(v?.supply,i)-12.364*kick,0,0)
  });
  g.tube([0,-.181,0],[0,L,0],.037,.021,stem,9);
  const go=(r,t,a)=>[r*sin(a),t,r*cos(a)];
  for(let j=0;j<5;j++){
   const a=T*j/5+(i%2)*.3;
   g.patch(5,6,(u,v)=>{
    const size=.036+.277*v;
    const width=(u-.5)*1.429*(1-.432*v*v);
    const h=L+.126*v*v+.037*(u-.5)**2-.007*sin(v*PI);
    return [...go(size,h,a+width),tint(mix(green,leaf,ease(.143,.965,v)),.893+.153*u-.057*sin(a))]
   })
  }
  g.ball(0,L+.053,0,.153,.056,.146,amber,10,5);
  for(let j=0;j<4;j++){
   const a=T*j/4+.734*i;
   hedge.patch(2,6,(u,v)=>{
    const w=(u-.5)*.236*sin(PI*v)**.63;
    const h=(.403+.089*sin(i+j))*v;
    return [x+sin(a)*h+cos(a)*w,-.029+.219*sin(2.16*v)+.03*sin(u*PI),
     baseZ+cos(a)*h-sin(a)*w,tint(mix(stem,0xa3c047,v),1-.092*cos(a)-.093*u)]
   })
  }
  // This is an actual water bead smaller than a seed, never another
  // token. It rolls off a moment before the new piece leaves its seat.
  const bead=part('花钟 · 露水 '+i,false,(n,t,v)=>{
   const b=v?.supply;
   if(!engaged(b,i)){n.active=false;return}
   const r=ease(-.681,.263,b.progress);
   n.active=r>.009&&r<.994;
   if(!n.active)return;
   const [y,z]=seat(sway(b,i));
   const s=sin(PI*r)**.551;
   n.setScale(s,s*1.18,s);n.setPosition(x+.213*sin(4.714*r),y+.036-(y-.044)*r*r,z+.198+.382*r)
  });
  bead.ball(0,0,0,.073,.092,.073,0x4dbcc5,11,7);
  bead.ball(-.032,.04,.031,.029,.033,.027,0xffffee,7,4)
 }
}
bin.flowerclock=view=>({
 route:bud,timing:j=>j===0?577:j===1?482:405,animate(){},flight:grow,
 join(k){
  if(k.j===0)view.art.summer.rebound[k.col]=view.clock
 }
});
const root=-5.036,sill=.383;
const lid=p=>.148-1.734*ease(.011,.867,p);
function drawer(p){
 return [sill-.119-p*.046,root+.327+.293*p]
}
function slopeAt(z){return sill-.101-(z-root)*.174}
function slide(b,k,u){
 const p=clip(u),e=.187*p+.813*ease(.038,.973,p),l=sin(e*PI);
 const [_,z]=drawer(pulley(b,k.col)),x=z+(k.edge-z)*e;
 const start=slopeAt(z)+.076;
 return [k.x,start+(k.y+oak.release-start)*e+.071*l,x,
  9.867*(1-ease(.51,1,p)),k.col%2===1?-8*l:8*l,3.2*sin(T*p)]
}
function doors(o){
 const {part}=o;
 const chest=part('报时屋 · 窗台下的种匣');
 const cork=0xd6ab74;
 slab(chest,0,-.102,root-.147,7.274,.524,.484,.078,walnut,cherry,dark);
 for(let j=0;j<=7;j++){
  const x=j-3.5;
  chest.tube([x,.079,root+1.325],[x,.374,root+.036],.047,.069,walnut,8);
  chest.tube([x,.116,root+1.323],[x,.436,root+.033],.021,.031,cork,8)
 }
 for(let j=0;j<7;j++){
  const x=j-3;
  chest.patch(6,6,(u,v)=>{
   const z=root+1.414*v,shade=mix(0x543329,0xc28a4a,v**1.47);
   return [x+(u-.5)*.956,slopeAt(z)-.021-.074*sin(u*PI),z,tint(shade,1-.176*sin(u*PI))]
  });
  const fold=part('报时屋 · 松木门 '+j,false,(n,t,v)=>{
   const p=pulley(v?.supply,j);
   n.setPosition(x,sill,root);n.setRotationFromEuler(deg*lid(p),0,0)
  });
  slab(fold,0,0,.478,.887,.083,.956,.068,dark,mix(cedar,0x659261,.103+.16*cos(j*2.971)),walnut,.031,3);
  // A small leaf cut into the lid, not a sign or a new control.
  for(let side of [-1,1]){
   fold.patch(3,7,(u,v)=>{
    const w=sin(PI*v)**.715;
    return [side*(.058+.138*v+.178*(u-.5)*w),.087+.016*w,.587-.33*v,
     tint(0xbbc473,.921+.144*u)]
   })
  }
  fold.tube([-.26,.063,.083],[.26,.063,.083],.061,.061,brass,11);
  fold.ball(0,.088,.78,.071,.057,.065,brass,9,5);
  const tray=part('报时屋 · 一小段绒滑道 '+j,false,(n,t,v)=>{
   const p=pulley(v?.supply,j),[_,z]=drawer(p);
   n.setPosition(x,slopeAt(z),z);
   n.setRotationFromEuler(Math.atan(.174)*deg,0,0)
  });
  slab(tray,0,.016,0,.754,.054,.746,.063,walnut,0xceb074,dark,.024,3);
  const arm=part('报时屋 · 开门小拨杆 '+j,false,(n,t,v)=>{
   const p=pulley(v?.supply,j);
   n.setPosition(x-.316,.084,root-.512);
   n.setRotationFromEuler(-39+68*p,0,0)
  });
  arm.tube([0,0,0],[0,.509,0],.021,.028,brass,7);
  arm.ball(0,.508,0,.051,.059,.054,dark,8,4)
 }
}
bin.firclock=()=>({route:oak,timing:j=>j===0?594:j===1?469:411,animate(){},flight:slide});
W.hourFeed=Object.freeze({twigs,grow,doors,slide,seat,cradle,sway,lid,drawer,bud,oak,engaged});
})(window.WindSpace);
