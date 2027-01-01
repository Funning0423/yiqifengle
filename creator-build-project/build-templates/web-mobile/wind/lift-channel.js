/* The lower canal is the swept footprint of the returning theatre
 * boat. Upstream two opposing pairs of doors seal the separate pools.
 * Keep the fixed lips clear of the whole rotating gate assembly. */
(function(W){
'use strict';
const {PI,hypot,cos,sin,abs}=Math,T=2*PI;
const {mix,tint,random}=W,{ease,value}=W.breakfast;
const C=W.caisson,{drift,curve,bend,start,rail,gate,X,Z,lip,door,water,R}=C;
const brick=0x9b6248,wax=0xffe5ad,seal=0x23555c,iron=0x284859,sage=0x49837c;
const cut=gate+.327,last=start+9.127,far=19.264;
const high=water+R*2;
function shore(s,d=0,h=0,up=false){
 if(up)return [X+d,high+h,Z-s];
 const [x,z,a]=rail(s);
 return [X+x+cos(a)*d,water+h,Z+z+sin(a)*d]
}
function canalWidth(x,z){
 const p=x-X,q=z-Z;
 if(q<drift)return abs(p);
 if(p<-curve)return abs(q-drift-curve);
 return abs(hypot(p+curve,q-drift)-curve)
}
function* locks(o){
 const {s,part,flax,cool,wood}=o;
 const caps=part('闸 · 水道铸铁端座');
 for(const f of [-1,1]){
  yield;
  const y=f>0?water:high,x=X,z=Z+cut*f;
  const open=()=>f>0?s.stop.pull:s.stop.upper;
  const lipSeal=part('闸 · 接合处的水 '+f,false,n=>{
   const b=open();
   n.active=b>0;
   if(b>0){
    n.setPosition(x,y,Z+f*(cut-(cut-gate)*b*.5));
    n.setScale(1,1,b)
   }
  });
  lipSeal.box(0,-.202,0,2*door,.401,cut-gate,0x357d83);
  lipSeal.panel([-door,0,-(cut-gate)*.5],[door,0,-(cut-gate)*.5],
   [door,0,(cut-gate)*.5],[-door,0,(cut-gate)*.5],0x266a75,0x3c8082);
  caps.box(x,y-.582,z+f*.231,lip*2+.117,.217,.456,iron);
  for(const d of [-1,1]){
   const u=x+d*(lip+door)*.5;
   caps.box(u,y-.23,z+.159*f,lip-door+.025,.803,.257,seal);
   caps.box(u,y+.193,z+.159*f,lip-door+.074,.103,.293,flax);
   caps.tube([u,y+.194,z+f*.143],[u,y+.684,z+f*.143],.061,.066,iron,8);
   caps.turned(u,y+.643,z+.143*f,[[.141,0,seal],[.144,.027,flax],[.108,.173,0xffcf59],[.13,.194,seal],[0,.286,seal]],11);
   const stem=part('闸 · 岸侧止水门 '+f+'/'+d,false,n=>{
    n.setPosition(x+d*door*(.5+open()),y-.071,z-f*.082)
   });
   stem.box(0,0,0,door,.731,.109,seal);
   stem.box(0,.329,.012*f,door,.084,.135,cool);
   stem.box(0,-.214,.055*f,door-.054,.044,.025,wood)
  }
 }
}
function* walls(o,upperOnly=false){
 const {part,shift}=o;
 const front=part('渠 · 烧砖和湖石'),bed=part('渠 · 船影压出的水色');
 const sky=shift(0x76cbc6,0x71babb),copper=shift(0xbd8260,0xc88559);
 const rs=random(6217);
 for(const up of [false,true]){
  if(upperOnly&&!up){for(let j=0;j<82;j++)rs();continue}
  const end=up?far:last;
  const at=(u,d,y)=>shore(cut+(end-cut)*u,d,y,up);
  for(const side of [-1,1]){
   yield;
   const h=up?.266:.316;
   const rows=[[door,-.487,iron],[door,-.015,0x377475],[door,.026,0x477777],
    [door,h-.074,brick],[door,h,wax],[lip,h,0xdca46d],[lip,h-.081,brick],
    [lip,-.419,brick],[lip+.037,-.468,seal],[lip+.037,-.646,seal]];
   front.patch(84,rows.length-1,(u,v,i,j)=>{
    const [d,y,c]=rows[j];
    const p=at(u,d*side,y);
    return [...p,tint(c,.861+.093*v+.106*value(p[0]*1.7,p[2]*1.7))]
   });
   const m=up?29:41;
   for(let j=0;j<m;j++){
    const from=(j+.016)/m,to=(j+.984)/m;
    const p=(u,d,y)=>at(from+(to-from)*u,d*side,h+y);
    const cap=mix(copper,0xffecc8,.24+.274*rs());
    front.patch(4,3,(u,v,i,k)=>{
     const d=[door+.001,door+.028,lip-.028,lip-.004][k];
     return [...p(u,d,(k===1||k===2)?.041:.009),tint(cap,.861+(k===1?.154:k===2?.134:0))]
    })
   }
  }
  yield;
  front.patch(84,1,(u,v)=>[...at(u,(2*v-1)*(lip+.037),-.645),iron]);
  yield* bed.sheets(36,149,(v,u)=>{
   const d=(v-.5)*2*door,p=at(u,d,0);
   const fiber=value(6.37*v,133*u+.56*cos(v*12.3));
   const pool=value(v*2+u*.8,17*u);
   const wrap=ease(.7,1,abs(2*v-1)),shade=ease(.98,1,abs(2*v-1));
   const light=.285+.367*pool+.165*fiber+.068*sin(77*u+T*v);
   const pigment=mix(0x246473,sky,light);
   const wave=sin(237*u+3.59*v+.727*sin(29*v-106*u));
   p[1]+=.006*(wave+.428*sin(131*u-4*v))*sin(PI*v)*ease(0,.04,u);
   return [...p,mix(mix(pigment,0x245461,wrap*.751),0x6db3a9,shade)]
  })
 }
}
// The upper pool crosses a short stone viaduct. Only the ends enter
// the slopes. The water trough is open above the arches all the way
// to the spillway. Its facade and intrados share the same springs.
function* aqueduct(o){
 const q=o.part('渠 · 上池的三道悬拱');
 const ash=0x938678,light=o.flax,rise=high-.612,start=cut+.109;
 const run=(far-start)/3,rad=run*.382,spring=rise-rad-1.025,foot=-3.72;
 const rock=o.shift(0xb88b6b,0xd7ab81);
 const set=(z,y,x)=>[X+x,y,Z-z];
 const side=lip-.056;
 for(let i=0;i<3;i++){
  yield;
  const c=start+(i+.5)*run,half=run/2;
  const arc=(t,x,d=0)=>set(c+(rad+d)*cos(t),spring+(rad+d)*sin(t),x);
  q.patch(25,2,(u,v)=>[...arc(PI*u,side*(2*v-1)),mix(iron,ash,.29+.28*sin(PI*u)+.197*v)]);
  for(const f of [-1,1]){
   const x=f*side,base=f>0?rock:mix(rock,ash,.42);
   q.patch(25,3,(u,v,m,j)=>{
    const t=u*PI;
    if(j<3)return [...arc(t,x,[0,.237,.312][j]),j===0?ash:j===1?light:base];
    return [...set(c+(rad+.312)*cos(t),rise,x),mix(base,ash,.38)]
   });
   for(const j of [-1,1]){
    const p=(r,y)=>set(c+r*j,y,x);
    q.panel(p(rad,foot),p(half,foot),p(half,spring),p(rad,spring),iron,base);
    q.panel(p(rad+.312,spring),p(half,spring),p(half,rise),p(rad+.312,rise),base,mix(base,ash,.38));
    if(f===1){
     const d=rad*j+c;
     q.panel(set(d,foot,-x),set(d,foot,x),set(d,spring,x),set(d,spring,-x),iron,ash)
    }
   }
  }
  const x=c-half;
  if(i>0)q.box(X,spring-.178,Z-x,side*2+.157,.217,run-2*rad+.127,light)
 }
 for(const d of [-1,1]){
  const length=far-cut;
  q.box(X+d*lip,rise-.062,Z-(far+cut)*.5,.094,.141,length,light);
  q.box(X+d*(lip+.033),high-.486,Z-(far+cut)*.5,.112,.071,length,0x588b81)
 }
}
// A solid abutment with a covered keepers' winch, seen end-on from
// the lower basin and side-on from the upper springs. Build it once
// in canal coordinates so that the reverse view cannot lose the wall.
function stopHouse(o){
 const stone=o.part('渠 · 渡槽尽头的压水台'),roof=o.part('渠 · 看闸人的小瓦檐');
 const terracotta=0xb85837,shade=0x654032,cream=0xffe9b6;
 const end=Z-far,z=end-1.068,ground=-4.031;
 const width=3.811,h=high-ground;
 stone.box(X,ground+(h-.588)*.5,z,width,h-.588,2.389,0xb98b62);
 stone.box(X,ground+(h-1.472)*.5,z,width+.196,h-1.472,2.613,0x9e7458);
 for(const s of [-1,1]){
  const x=X+s*(width*.5+.098);
  stone.box(x,high-4.215,z,.097,5.467,1.365,0x7c6353);
  stone.box(x+s*.058,high-4.383,z,.074,5.279,1.057,0x846958);
  for(let i=0;i<4;i++)stone.box(x+s*.097,high-1.877-i*.357,z,.087,.056,1.041,0x986a49)
 }
 for(const [y,w,d,th,c] of [[-2.12,4.154,2.754,.131,0xe3b781],[-1.449,4.021,2.613,.171,0xe9c18e],
    [-.847,4.167,2.648,.136,0x71482e],[-.701,4.329,2.737,.177,cream],
    [-.574,4.011,2.594,.095,sage]])stone.box(X,high+y,z,w,th,d,c);
 stone.box(X,high-.135,end-.133,3.398,.942,.427,0xb27452);
 stone.box(X,high+.336,end-.147,3.479,.098,.513,cream);
 stone.box(X,high-.137,z-.216,3.434,.819,1.943,0xe5ba81);
 stone.box(X,high+.303,z-.251,3.664,.106,2.008,cream);
 for(const s of [-1,1]){
  const x=X+s*1.431;
  for(const d of [-1,1]){
   const v=z+d*.691-.201;
   roof.box(x,high+1.274,v,.149,1.875,.159,shade);
   roof.box(x,high+.466,v,.222,.217,.218,sage);
   roof.tube([x,high+1.661,v],[x,high+2.061,v-d*.456],.069,.074,brick,6)
  }
  const edge=X+s*1.993,top=high+3.076,eave=high+2.177;
  const a=z-1.491,b=z+1.059;
  roof.panel([edge,eave,a],[edge,eave,b],[X,top,b],[X,top,a],terracotta,0xe49356);
  roof.tube([edge,eave,a],[edge,eave,b],.077,.085,shade,8);
  for(let i=0;i<12;i++){
   const v=a+(b-a)*i/11;
   roof.tube([edge,eave+.009,v],[X,top+.004,v],.04,.056,i%3?0xc56440:0xe28b54,7)
  }
  const v=z+s*.696-.207;
  roof.box(X,high+2.134,v,3.601,.174,.172,shade);
  roof.panel([X-1.604,high+2.222,v],[X+1.604,high+2.222,v],[X+.033,top-.014,v],[X-.033,top-.014,v],cream);
  roof.box(X,high+2.481,v,.099,.585,.085,shade)
 }
 roof.tube([X,high+3.089,z-1.552],[X,high+3.089,z+1.116],.098,.11,terracotta,9);
 // The keeper winds the chain around a single horizontal wooden reel.
 const axle=high+1.144;
 for(const s of [-1,1]){
  const x=X+s*.598;
  roof.box(x,high+.735,z,.17,.861,.368,brick);
  roof.tube([x-.064,axle,z],[x+.063,axle,z],.472,.472,sage,20)
 }
 roof.tube([X-1.132,axle,z],[X+1.132,axle,z],.099,.099,shade,9);
 roof.tube([X-.596,axle,z],[X+.596,axle,z],.291,.291,0xcb8d42,14);
 for(let i=0;i<8;i++){
  const x=X+(i-3.5)*.104;
  roof.tube([x-.027,axle,z],[x+.026,axle,z],.31,.31,0xf7c56a,15)
 }
}
function* install(o,upperOnly=false){
 yield* walls(o,upperOnly);yield;
 yield* locks(o);yield;
 yield* aqueduct(o);yield;stopHouse(o)
}
W.liftChannel=Object.freeze({install,canalWidth,shore,cut,last,high,far});
})(window.WindSpace);
