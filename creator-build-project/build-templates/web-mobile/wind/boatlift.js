/* A theatre pier at the foot of the aqueduct. Both the entry basin
 * and the high channel can be seen from the towpath. The road runs
 * all the way under the pieces and joins the ballasted loading quay. */
(function(W){
'use strict';
const {PI,sin,cos,max,min,hypot,abs,sqrt,floor}=Math,T=2*PI;
const {clip,random,tint,mix,Shape}=W;
const {ease,slab,value,highPass,morning,mount,flower}=W.breakfast;
const C=W.caisson,H=W.liftBoat,D=W.liftChannel,S=W.liftSequence,L=W.liftGears;
const {X,Z}=C,sea=-3.139;
const wood=0x92523a,cream=0xffebc6,wool=0xf4bd58,soil=0x884d39;
const ink=0x234650,sage=0x45857e,red=0xbf5735;
function foundations(o){
 const g=o.part('渠 · 轮臂下的红砂岩座'),q=o.part('渠 · 石缝与系缆');
 const root=sea-.5;
 for(const end of [-1,1])for(const d of [-1,1]){
  const x=X+d*3.55,z=Z+end*(C.gate+.704);
  g.turned(x,root,z,[[.977,0,ink],[.962,.586,0x45636c],[.913,.812,0x856d56],
    [.791,1.266,0xc98d5c],[.866,1.313,0xe1b47e],[.838,1.462,0xdeb079],[.363,1.463,0xcf975e]],11)
 }
 // The lower mouth lies on a stone wall. The opposite end reaches a
 // separate spring basin above, on a different plane.
 for(const d of [-1,1]){
  g.patch(86,4,(u,v,i,j)=>{
   const [s,y,c]=[[C.lip+.316,root,ink],[C.lip+.261,sea+.197,0x44606b],
    [C.lip+.128,sea+.651,0x956650],[C.lip, C.water-.668,0xdcad79],[C.lip-.051,C.water-.61,cream]][j];
   const [x,,z]=D.shore(D.cut+u*(D.last-D.cut),d*s,0);
   return [x,y,z,tint(c,.858+.136*value(x*4,z*3))]
  });
  for(let i=0;i<12;i++){
   const t=4.121+1.69*i,arm=d*(C.lip+.038);
   const a=D.shore(t,arm,-.647),b=D.shore(t,arm+.114*d,sea-C.water);
   g.tube(a,b,.124,.176,soil,6);
   if(t>8.253&&t<14.18&&d>0)continue;
   const [x,y,z]=D.shore(t,d*(C.lip-.113),.369);
   q.turned(x,y-.053,z,[[.096,0,ink],[.076,.144,sage],[.08,.176,ink],[.107,.194,wool],[.079,.247,cream],[0,.253,sage]],11)
  }
 }
 g.box(0,sea/2-.384,1.034,13.452,-sea+.326,10.214,0x83624b);
 const t=6.289;
 for(let j=-5;j<=5;j++){
  const x=j*1.197;
  for(let i=0;i<4;i++){
   const c=[0x305458,0x775539,0xb6764c,0xd19560][i];
   const d=1.087+.018*cos(6.183*i+7*j);
   g.box(x,sea+.6*i+.285,t,d,.574,.267,c);
   g.box(x,sea+.6*i+.573,t+.127,d,.022,.033,tint(c,1.224))
  }
 }
 const line=o.part('渠 · 水线上的浸油木桩');
 const teak=0x835031,tealMetal=0x2f6961;
 for(let j=-5.5;j<6;j++){
  const x=j*1.197;
  line.turned(x,sea-.396,t+.143,[[.164,0,ink],[.155,.583,0x2c5150],[.167,.89,0x4c5a49],
   [.167,1.381,0x714633],[.154,2.663,teak],[.169,2.667,0x397772],[.173,2.794,ink],
   [.177,2.807,wool],[.164,2.847,wood],[0,2.883,wood]],12);
  line.tube([x,sea+1.749,6.524],[x,sea+2.421,6.143],.099,.102,0x7d4b2e,7)
 }
 line.box(0,-.672,6.471,13.6,.143,.149,0xb46e36);
 line.box(0,-.582,6.501,13.744,.045,.134,0xffc376);
 for(let j=0;j<5;j++){
  const x=(j-2)*3.14;
  const center=[x,-1.349,6.554];
  for(let i=0;i<34;i++){
   const w=i*T/34,f=(i+1)*T/34;
   const a=[center[0]+cos(w)*.38,center[1]+sin(w)*.38,center[2]];
   const b=[center[0]+cos(f)*.38,center[1]+sin(f)*.38,center[2]];
   line.tube(a,b,.093,.093,(i+1)%8<2?cream:j%2?0x236965:0xcd4b2c,7)
  }
  for(const k of [-1,1])line.tube([x+k*.117,-.721,6.498],[x+k*.086,-1.009,6.539],.024,.024,0xd89744,6)
 }
 // Mooring steps descend to the water with a continuous stone plinth.
 // The bathers have a rail to hold and a lower floating landing.
 for(const d of [-1,1]){
  for(let j=0;j<9;j++){
   const y=-.039-.291*j,x=d*(7.127+j*.351);
   const top=y+.032;
   g.box(x,(sea-.174+top)/2,1.699,.386,top-sea+.174,2.812,j<7?0xb38e66:0x54807b);
   g.box(x,top,1.699,.421,.077,2.875,0xe6be88);
   for(const sign of [-1,1]){
    const z=1.699+sign*1.282;
    if(j%2===0)g.turned(x,top,z,[[.082,0,ink],[.068,.202,tealMetal],[.046,.711,tealMetal],[.062,.787,wool],[0,.788,cream]],9);
    if(j<8)g.tube([x,top+.72,z],[x+d*.351,top+.429,z],.046,.044,tealMetal,8)
   }
  }
  const floatX=d*11.154;
  for(let i=0;i<8;i++){
   const x=floatX+(i-3.5)*.298;
   g.box(x,sea+.481,1.699,.289,.182,3.479,i%3?0xb87746:0xd79350)
  }
  for(let f of [-1,1])for(let j of [-1,1]){
   const z=1.699+1.442*j,x=floatX+f*.957;
   g.turned(x,sea-.731,z,[[.147,0,ink],[.147,.912,tealMetal],[.117,1.413,0x814e33],
    [.129,1.586,cream],[.147,1.601,tealMetal],[0,1.684,tealMetal]],11)
  }
 }
}
function* wharf(o){
 const {part}=o;
 const moor=part('渠 · 两岸拴船的缆绳'),plant=part('渠 · 小花和香草'),rand=random(26561);
 const {spray}=W.breakfast;
 const slate=0x285b59;
 for(let d of [-1,1]){
  yield;
  // The two bollards are different ends of a draped hawser.
  for(let x=0;x<2;x++){
   const a=d*(4.925+x*1.382);
   moor.turned(a,0,5.822,[[.243,0,wood],[.243,.077,ink],[.155,.144,slate],[.154,.512,slate],
    [.223,.569,ink],[.219,.694,slate],[.18,.721,wool],[0,.735,wool]],20);
   for(let k=0;k<3;k++){
    moor.patch(17,7,(u,v)=>{
     const t=T*u,b=T*v,r=.177+.027*cos(b);
     return [a+r*cos(t),.32+k*.062+.033*sin(b),5.822+r*sin(t),mix(0xa55d33,0xffdf99,.493+.411*sin(b))]
    })
   }
  }
  const knot=t=>[d*(4.936+t*1.381),.433-.214*sin(PI*t),5.994];
  for(let j=0;j<16;j++)moor.tube(knot(j/16),knot((j+1)/16),.033,.033,0xe2ac69,7);
  for(let k=0;k<2;k++){
   const u=d*5.79,v=k?-2.442:4.347;
   slab(moor,u,.044,v,1.582,.532,1.373,.167,0xbb5d34,0xffc273,0x7d442f,.052,5);
   slab(moor,u,.574,v,1.655,.094,1.423,.191,0xea8c51,0x774c31,0xeea05c,.032,5);
   for(let j=0;j<12;j++){
    const a=T*.382*j,b=.563*sqrt(rand()),x=u+b*cos(a),z=v+b*sin(a),r=.249+.167*rand(),y=.661;
    plant.ball(x,y,z,r,.167+.193*rand(),r,0x37704c,9,5);
    for(let i=0;i<6;i++)spray(plant,x,y+.057,z,.358+.157*rand(),i*T/6+a,.278+.632*rand(),i%2?0x649c49:0x91b550);
    if(j%2)continue;
    const h=.357+.34*rand();
    plant.tube([x,y,z],[x+.054,y+h,z],.018,.013,slate,7);
    flower(plant,x+.054,y+h,z,.146+.083*rand(),j%3?0xffedc5:0xed694a,0xf4aa2d,a,.342+.394*rand(),5)
   }
  }
 }
 // One spare loop hangs off the left peg. A clear lane runs from
 // the lower steps through the whole loading area, even when empty.
 const x=-4.77,z=5.037;
 for(let j=0;j<4;j++){
  const r=.363+j*.071;
  moor.patch(39,7,(u,v)=>{
   const f=u*T,b=v*T,w=r+.042*cos(b);
   return [x+w*cos(f),.049+.043*sin(b),z+.067+w*.746*sin(f),
    tint(mix(0xb67438,0xffca74,.46+.421*sin(b)),.918+.076*cos(f*19-b))]
  })
 }
}
function* reach(o){
 const {part,shift,s}=o;
 s.sea=sea;s.openSea={bank:[0,0,1,-1],sun:[-21,24,-52,2.461]};
 const water=part('渠 · 山谷里的回水');
 yield* water.sheets(88,93,(u,v)=>{
  const x=(u-.5)*152,z=(v-.5)*143-9;
  const basin=D.canalWidth(x,z)-1.567;
  const side=max(abs(x)-6.946,abs(z-1.122)-5.216);
  const bank=min(side,max(basin,C.Z+D.cut-z));
  return [x,sea,z,[ease(-.963,6.488,bank),.263+.593*value(.254*x,.384*z),.297+.703*ease(-.651,3.52,bank),1]]
 });
 water.cove='water';
 yield* W.valleyAir.mountains(o,-10.48)
}
function* foothills(o){
 const {part,s,shift}=o;
 const hill=part('渠 · 远岸的高草地'),old=part('渠 · 拴船的石阶');
 const randomAt=random(15537);
 const rows=[[-15,-15.983,9.728,6.73],[16.327,-14.728,10.142,8.213],
  [13.446,-30.114,14.831,10.97],[-14.38,-28.512,15.736,10.72],
  [1.6,-39.876,12.432,11.133],[19.174,3.157,9.81,8.869],
  [-20.25,7.764,11.618,6.619],[-21.617,-6.14,7.675,4.316]];
 for(let id=0;id<rows.length;id++){
  yield;
  const [x,z,r,h]=rows[id],pine=part('渠 · 近岸野树 '+id);
  const at=(a,u)=>{
   const cut=.129*sin(5*a+u+id)+.061*cos(7*a+4*u)+.032*sin(14*a+id);
   const q=r*u*(1+cut*.782);
   const p=x+q*cos(a),w=z+q*.826*sin(a);
   const top=1-ease(.009,1,u+.14*cut);
   const peak=sea-.718+(h+.784)*top+.876*value(.347*p+5,.334*w)+.413*sin(7*a)*sin(PI*u);
   let y=peak;
   if(id>=2&&id<=4){
    // Do not let a spur intrude on the upper waterway or seal its mouth.
    const throat=max(abs(p-X)-1.825,Z-D.far+.524-w);
    y=min(peak,D.high-.834+ease(.094,3.912,throat)*8.614)
   }
   return [p,y,w]
  };
  hill.patch(79,27,(u,v)=>{
   const a=T*u,p=at(a,v),spot=value(.716*p[0],p[2]*1.478);
   const dark=mix(0x43656c,0x847d6c,.151+.438*spot+.191*(1-cos(a)));
   const trees=mix(0x365f58,0x89b061,.411+.157*sin(a*8-v*4)-.144*cos(a)+.286*spot);
   const wash=value(p[0]*.247+p[2]*.457,p[2]*.846);
   const f=ease(.214,.784,.36-.331*cos(a)+.097*sin(a*4+v*3.573)+.219*spot+.151*wash);
   const glade=mix(0x26695a,0x96b54a,.614*wash+.191*spot+.112*f);
   const lemon=mix(mix(trees,glade,.77),0xc8d667,.386*ease(.761,.242,v+.427*spot)*f);
   const lit=mix(tint(lemon,.792+.319*f),0xb3dcdc,.281*ease(21.416,42.378,hypot(p[0],p[2])));
   const level=p[1]-sea;
   const stone=ease(.896,.772,v+.057*sin(7*a)+.071*spot);
   return [...p,mix(0x46747b,mix(dark,lit,stone),ease(-.095,.62,level))]
  });
  for(let j=0;j<34;j++){
   if(j%17===0)yield;
   const p=at(randomAt()*T,.291+.475*randomAt());
   if(abs(p[0]-X)<3&&p[2]<Z||abs(p[0]-X)<6.57&&abs(p[2]-Z)<3.76)continue;
   if(abs(p[2]-(Z+C.curve+C.drift))<2.013&&p[0]<0)continue;
   const h=.684+1.88*randomAt();
   W.valleyAir.copse(pine,p[0],p[1]-.127,p[2],h,randomAt()*T,j%5===0&&h>1.47,id<2&&j%3===0)
  }
  for(let j=0;j<9;j++){
   const p=at(randomAt()*T,.772+.126*randomAt());
   old.ball(...p,.796,.343+randomAt()*.383,.739,0x788777,8,5)
  }
 }
}
// Looking back over the bend reveals a real little wooden theatre
// with lanterns and a miniature hinged moon over the curtains.
function memory(o){
 const {part}=o,hut=new Shape;
 const house=part('渠 · 回望来时的小剧场');
 const floor=.184;
 hut.box(0,floor-.119,0,5.781,.226,3.894,wood);
 for(const x of [-2.573,-1.271,1.271,2.573])for(const d of [-1,1]){
  hut.box(x,floor-3,d*1.564,.254,6.11,.266,wood)
 }
 for(const side of [-1,1]){
  const x=side*2.422;
  hut.box(x,floor+1.374,.398,.164,2.843,2.858,red);
  hut.box(x,floor+1.41,1.839,.228,2.84,.242,wood);
  for(const t of [0,.161,2.437,2.673])hut.box(x,floor+t+.064,1.839,.332,.109,.29,t<2?ink:wool);
  const edge=side*3.021;
  hut.panel([edge,2.838,-2.041],[edge,2.838,2.119],[0,3.914,2.119],[0,3.914,-2.041],red,0xe88943);
  hut.panel([x,2.862,1.787],[0,3.863,1.787],[0,3.742,1.787],[0,2.862,1.787],cream);
  hut.tube([edge,2.838,2.119],[0,3.914,2.119],.084,.084,wool,8);
  hut.patch(21,11,(u,v)=>{
   const w=1.008-.642*sin(PI*v);
   return [side*(2.281-u*w),floor+.066+2.641*v,1.661+.082*sin(T*3*u),tint(red,.76+.236*sin(6*PI*u-.714)+.127*v)]
  });
  hut.turned(x,2.039,2.1,[[.126,0,wood],[.21,.184,0xffcb64],[.199,.311,0xffe7a4],[.124,.452,wool],[.089,.502,wood]],15)
 }
 hut.box(0,1.475,-.847,4.907,2.83,.181,ink);
 hut.box(0,2.834,1.84,5.313,.224,.251,cream);
 hut.ball(0,2.238,-.651,.436,.436,.058,0xffde8c,19,10);
 const p=new Shape;
 W.playhouseBird.body(p);W.playhouseBird.wing(p);
 W.contactBook.vertical(hut,p,-.18,1.081,.664,.987);
 mount(house,hut,-11.74,-.28,-10.991,1,.395)
}
function* create(stage){
 const o=morning(stage,false),s=o.s;
 s.bouquet=false;s.boatlift=true;s.disturbance={t:-9,x:0,z:0};
 yield* W.towpath.towpath(o);
 S.control(o);S.pedal(o);yield;
 L.wheel(o);yield;
 L.caissons(o);yield;
 const boat=yield* H.launch(o);
 S.cargo(o,boat);S.latches(o);S.wake(o);yield;
 W.tiltFeed.feed(o);yield;
 yield* D.install(o);
 foundations(o);yield;
 yield* wharf(o);
 yield* reach(o);
 yield* foothills(o);
 memory(o);
 s.sunField=yield* W.valleySun.gather(o);
 const cells=Array.from({length:49},(_,i)=>[i%7-3,0,floor(i/7)-3]);
 return {parts:o.list.filter(g=>g.indices.length),summer:s,cells,
  sky:o.shift(0x387fc8,0x2264aa),fog:o.shift(0xb3e2e6,0xa5dbe1),skySlope:2.843,
  sunTint:o.shift(0xffdba3,0xffefc4),pitch:16.38,yaw:-15.04,distance:32.677,aim:-3.748,
  playPitch:76.63,scenicFov:q=>48.937+.076*q}
}
W.approaches.boatlift=create;
W.locations.boatlift=stage=>W.finishScenery(create(stage));
})(window.WindSpace);
