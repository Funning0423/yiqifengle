/* A raised shade shed over packed clay, a low sluice above a floating
 * reed table, and one unbroken split of bamboo between them. */
(function(W){
'use strict';
const {min,max,abs,PI,cos,sin,sqrt,hypot,floor,atan2}=Math,T=2*PI,D=180/PI;
const {Shape,clip,mix,tint,random}=W,{slab,mount,value,ease}=W.breakfast;
const R=W.rainCraft,S=W.streamside,{local,world,sea,depth}=S;
const honey=0xdca34d,edge=0xf5cd74,brown=0x85472b,cedar=0xb36936,dark=0x582f28;
const glaze=0x356a70,cane=0x78894b,flax=0xffedc3;
const lerp=(a,b,u)=>a+(b-a)*u,blend=(a,b,t)=>a.map((x,i)=>lerp(x,b[i],t));
const pos=(n,p)=>n.setPosition(...p);
const move=(g,p)=>{for(let i=0;i<g.positions.length;i+=3){g.positions[i]+=p[0];g.positions[i+1]+=p[1];g.positions[i+2]+=p[2]}};
function bamboo(g,a,b,r,c,n=6,joints=4){
 g.tube(a,b,r,r*.932,c,n);
 const length=hypot(...a.map((x,i)=>x-b[i]));
 const width=min(.066,r*.341/length);
 for(let j=0;j<joints;j++){
  const u=(.542+j)/joints;
  g.tube(blend(a,b,u-width),blend(a,b,u+width),1.048*r,1.02*r,
   j===0||j===joints-1?tint(c,.713):mix(c,edge,.323),n)
 }
}
// Recess the diaphragm inside the pole. The end grain, waxed rim and
// cool shade in the hollow remain legible where the water bisects it.
function culmEnd(g,x,y,z,r,n,dir){
 const layers=[[1,0,0x79813d],[.988,.065,0xbb883c],[.923,.104,0xf2c76d],
  [.776,.101,0xe3ae60],[.728,.047,0x9f6734],[.694,-.069,0x80502f],
  [.63,-.118,0xa36837],[.539,-.109,0xc08242],[.498,-.098,0xa86936],[.364,-.084,0xc38e4b],[0,-.107,0x926035]];
 g.patch(n,layers.length-1,(u,v,i,j)=>{
  const a=T*u,b=sin(a),c=cos(a),[scale,d,hue]=layers[j];
  const w=r*scale;
  return [x+w*c,y+w*b,z+r*dir*d,tint(hue,.951+.186*b-.126*c+.032*sin(7*a))]
 })
}
function* supports(o,bay){
 const {part}=o;
 if(bay){
  // The reed table is tied onto logs. The waterline cuts through the
  // lower course and each front end shows the hollow in the bamboo.
  const core=part('象湾 · 八根浮竹');
  for(let k=0;k<8;k++){
   const x=(k-3.5)*1.036,z=4.29+.082*cos(2.9*k);
   const tip=(abs(x)<1?-6.861:-7.614)-.173*sin(3.61*k);
   bamboo(core,[x,-.767,z],[x,-.767,tip],.342,k%3?0x768346:0x8e893d,20,11);
   culmEnd(core,x,-.767,z,.342,20,1);
   culmEnd(core,x,-.767,tip,.342*.932,20,-1);
   for(const a of [-.039,.044]){
    const w=z-.277+a;
    core.tube([x,-.767,w],[x,-.767,w+.047],.354,.355,0xb5884d,21);
    core.tube([x,-.767,w+.018],[x,-.767,w+.028],.357,.358,0xe6b57a,21)
   }
  }
  for(const z of [-6.787,-6.069,-4.739,-3.337,1.611,3.657]){
   const h=z< -4.11?-.368:-.427;
   bamboo(core,[-4.178,h,z],[4.178,h,z],z< -4.11?.131:.098,honey,11,7);
   for(const d of [-1,1]){
    core.tube([d*3.703,h,z-.071],[d*3.703,h,z+.081],.155,.157,0x97622d,13)
   }
  }
  // A cross-spar stops the cradle from tilting into the stream.
  // Leave two slots between the raised rails for the launch arms.
  for(const d of [-1,1]){
   slab(core,d*1.977,-.309,-6.766,1.664,.117,1.327,.113,dark,cedar,brown);
   core.box(d*.721,.097,-6.554,.104,.741,.16,brown)
  }
  slab(core,0,-.309,-6.65,1.772,.117,.912,.107,dark,cedar,brown);
 }else{
  const stand=part('伞院 · 裁案下的穿枋');
  for(const d of [-1,1]){
   // Put the trestles close enough to the front and back for
   // their legs to read in the survey view even on a short phone.
   const z=d*3.986;
   slab(stand,0,-.46,z,7.566,.137,.214,.054,dark,cedar,brown,.018);
   for(const x of [-2.546,2.546]){
    slab(stand,x,-.699,z,.286,.374,.26,.062,cedar,brown,dark,.02,3);
    slab(stand,x,-.751,z,.382,.112,.367,.056,brown,cedar,dark,.019,4);
    for(const k of [-1,1])stand.tube([x+k*.088,-.59,z],[x+k*.492,-.418,z],.047,.076,cedar,8);
    stand.tube([x,-.513,z+.129*d],[x,-.513,z+.145*d],.031,.028,honey,9)
   }
  }
  for(let j=0;j<3;j++){
   const x=(j-1)*2.912;
   stand.box(x,-.531,-4.728,.188,.613,.182,brown);
   stand.box(x,-.303,-5.093,.193,.165,2.156,cedar)
  }
 }
 yield
}
// The pole can lean by half a degree without leaving the cup. Its
// shoulder rests on a timber X at the height of the moving socket.
function base(g){
 const [x,y,z]=R.top;
 g.turned(x,0,z,[[0,-.339,dark],[.488,-.339,dark],[.488,-.211,cedar],
  [.351,-.162,honey],[.287,.551,cedar],[.312,.602,brown],[.312,.721,honey],
  [.281,.759,edge],[.185,.759,edge],[.173,.681,brown],[0,.681,dark]],32);
 for(const d of [-1,1]){
  g.tube([x-d*.774,-.651,z-.384],[x+d*.774,-.051,z+.384],.083,.094,brown,9);
  g.tube([x-d*.774,-.651,z+.384],[x+d*.774,-.051,z-.384],.083,.094,brown,9);
  g.tube([x+d*.791,-.728,z+.392],[x+d*.791,-.536,z+.392],.116,.111,honey,10)
 }
 for(const y of [.187,.429])g.tube([x,y,z],[x,y+.045,z],.343,.339,glaze,18)
}
function hall(g,x,z,length,sill,height,width,blue){
 const top=sill+height,cols=5;
 const tile=blue?0x2d6464:0xaa5131;
 const underside=blue?0x304448:0x613228;
 const lift=width*.249;
 const eave=(u,v)=>{
  const d=abs(v);
  return [x+width*v,top+lift*((1-d)**1.37+.162*d**4)+.102*cos(PI*2*u),z+length*(u-.5)]
 };
 const half=width*.804;
 const finish=length*.379;
 for(const d of [-1,1]){
  const a=x+half*d;
  bamboo(g,[a,top-.308,z-finish-.216],[a,top-.308,z+finish+.216],.126,brown,10,6);
  for(let i=0;i<4;i++){
   const b=z-finish+finish*2*i/3;
   g.tube([a,sill-1.219,b],[a,top+.127,b],.136,.107,brown,10);
   for(let j=0;j<2;j++){
    const y=sill+(j?.083:height-.678);
    g.tube([a,y,b],[a,y+.138,b],.152,.156,honey,10)
   }
   g.tube([a,top-.979,b],[x+d*(half-.692),top-.313,b],.064,.091,honey,7);
   if(i<3){
    const h=top-sill-.714,pan=finish*2/3;
    if(d===-1||i===0){
     for(let j=0;j<9;j++){
      const zz=b+pan*(j+.5)/9;
      g.box(a,sill+.41*h,zz,.116,h*.864,pan*.107,mix(cedar,honey,.274*(j%3)))
     }
    }
    bamboo(g,[a,sill+.598,b],[a,sill+.598,b+pan],.061,honey,8)
   }
  }
  for(let j=0;j<3;j++){
   const z0=z+d*finish;
   bamboo(g,[x-half-.233,top-.328,z0],[x+half+.233,top-.328,z0],.109,cedar,9,5);
   const p=[x+(j-1)*.834*half,top-.233,z0];
   g.tube(p,[p[0],eave(.119,(j-1)*.694)[1],z0],.073,.074,brown,8)
  }
  g.patch(23,11,(u,v)=>{
   const p=eave(u,d*v);
   p[1]-=.144;return [...p,underside]
  });
  // Long runs of curved baked tiles. Use wide painted value bands on
  // the far side, with a warm narrow roll only along the last course.
  for(let j=0;j<12;j++){
   g.patch(32,4,(u,v)=>{
    const k=(j+v)/12,p=eave(u,k*d);
    p[1]+=.079*(1-v)+.048*sin(PI*v)+.047*cos(u*T*8);
    const v0=.777+.231*sin(PI*v)+.028*sin(u*27)+.033*cos(j*1.712+u*11)-d*.09;
    return [...p,tint(tile,v0)]
   })
  }
  for(let j=0;j<16;j++){
   const a=eave(j/16,d),b=eave((j+1)/16,d);
   g.tube(a,b,.106,.106,j%4?tile:mix(tile,edge,.167),8)
  }
  for(const u of [0,1]){
   for(let j=0;j<18;j++){
    const a=eave(u,d*j/18),b=eave(u,d*(j+1)/18);
    g.tube(a,b,.142,.142,brown,9);
    a[1]+=.099;b[1]+=.099;
    g.tube(a,b,.066,.066,honey,7)
   }
  }
 }
 const ridge=eave(0,0);
 bamboo(g,[x,ridge[1]+.026,z-length*.519],[x,ridge[1]+.026,z+length*.519],.17,blue?glaze:0x863a24,14,8);
 for(let j=0;j<cols*2;j++){
  const w=half*2.242/(cols*2);
  slab(g,x-half*1.121+w*(j+.5),sill-.128,z,w-.012,.155,2*finish+.619,.032,brown,mix(cedar,honey,.432+.238*sin(j)),dark,.022,2)
 }
 const railY=sill+1.166;
 const front=z+finish-.211;
 bamboo(g,[x-half,railY,front],[x+half,railY,front],.046,brown,9,5);
 for(let j=0;j<5;j++){
  const u=x+half*(j-2)*.364,w=height*.118,f=(j+2)%3;
  g.turned(u,railY,front,[[.039,-.214,brown],[w*.54,-.113,brown],[w*.514,-.088,honey],
   [w*.497,.017,honey],[w*.438,.214,glaze],[.057,.226,edge],[.048,.317,brown]],12);
  const Y=top-.408;
  g.tube([u,Y,front],[u,Y-.184,front],.021,.021,brown,6);
  g.ball(u,Y-.27,front, .082,.109,.082,f?0xe9cd8f:0xe68049,11,6)
 }
}
function* roofs(o,bay){
 const {part}=o;
 const hut=part('伞院 · 赤瓦斜檐');
 hall(hut,-4.226,-14.187,5.039,-.063,3.6,3.461,false);
 const pole=part('伞院 · 撑住滑柄的十字架');
 base(pole);
 const frame=part('伞院 · 遮阳竹棚');
 // High on either side of the work, leaving the opening over the table
 // and the sight line along the channel unobstructed.
 for(let d of [-1,1]){
  const x=4.819*d;
  for(const z of [-6.329,-12.173]){
   const y=depth(x,z);
   bamboo(frame,[x,y-.491,z],[x,4.986,z],.112,brown,11,10);
   for(let j=0;j<4;j++){
    const h=j<2?.638:4.723,a=j%2;
    frame.tube([x,h+a*.063,z],[x,h+.053+a*.063,z],.127,.128,honey,10)
   }
   frame.tube([x,4.116,z],[x-.77*d,4.826,z],.054,.061,cedar,7)
  }
  for(let j=0;j<9;j++){
   const X=x+d*(j-4)*.23;
   bamboo(frame,[X,4.841-.053*j,-12.857],[X,4.841-.053*j,-5.937],.086,mix(honey,cedar,(j%3)*.247),9,7)
  }
  for(let k=0;k<3;k++){
   const z=-6.329-k*2.922;
   bamboo(frame,[x-d*1.235,4.787,z],[x+d*1.235,4.236,z],.103,brown,8,5)
  }
 }
 if(bay)for(const g of [frame,hut,pole])move(g,local([0,0,0],true))
}
function* yard(o,bay){
 yield* S.carry(o,'roofs',roofs(o,bay));
 if(bay){
  const distant={};W.rainMotion.silk(distant);distant.silk.pin(1,0,0);
  for(const g of W.rainMotion.parasol(local(R.top,true),[0,0,0],distant))o.list.push(g)
 }else o.list.push(...W.rainMotion.parasol(R.top,[0,0,0],o.s));
 yield;
 yield* S.carry(o,'pier',teaHouse(o,bay))
}
function* teaHouse(o,bay){
 const pier=o.part('象湾 · 芭蕉叶下的茶铺');
 hall(pier,7.913,-5.087,5.794,.034,3.381,2.632,true);
 for(const d of [-1,1]){
  const a=[4.341,.134,-6.764+.578*d],b=[6.39,.141,a[2]];
  bamboo(pier,a,b,.081,brown,9,4);
  for(let i=0;i<4;i++){
   const p=blend(a,b,i/3);pier.tube([p[0],-2.49,p[2]],p,.079,.084,cedar,8)
  }
 }
 for(let j=0;j<12;j++){
  const x=4.179+j*.162;
  pier.box(x,.009,-6.714,.151,.114,1.341,j%3?honey:cedar)
 }
 if(!bay)move(pier,S.delta);
 yield
}
function rim(q){
 const u=W.parasol.point(q,4,q.rows.length-1);
 return u.map((x,i)=>x+R.top[i])
}
const needle=rim(W.parasol.flat);
const outlet=world([-3.461,.883,-8.214],true);
const cutIn=[needle[0],2.21,needle[2]];
const gutter=t=>blend(cutIn,outlet,t);
const along=atan2(outlet[2]-cutIn[2],outlet[0]-cutIn[0]);
const bend=p=>[p[0]-sin(along)*.223,p[1],p[2]+cos(along)*.223];
const cross=(p,a=0,h=0)=>[p[0]-sin(along)*a,p[1]+h,p[2]+cos(along)*a];
function* gutterWork(o,bay){
 const {part}=o;
 const g=part('一条溪 · 阴凉的引水筒');
 for(const side of [1,-1]){
  g.patch(96,20,(u,v)=>{
   const a=(v-.5)*PI,r=side>0?.235:.186,p=gutter(u);
   const f=.217*sin(a),h=.376*cos(a);
   const c=side>0?0x78913c:mix(0xd3b05e,0xf8e392,h);
   return [...local(cross(p,sin(a)*r,.19-r*cos(a)),bay),tint(c,1+.033*cos(18*T*u)-.15*f-(side>0?.17*h:.36*h))]
  });
  g.patch(38,1,(u,v)=>[...local(cross(gutter(u),side*(.186+v*.049),.19),bay),edge]);
  g.patch(20,1,(u,v)=>{
   const a=(u-.5)*PI,r=.186+v*.049;
   return [...local(cross(gutter(side>0?1:0),r*sin(a),.19-r*cos(a)),bay),honey]
  })
 }
 const water=part('一条溪 · 竹中的天光');
 water.noSolar=true;
 water.patch(137,8,(u,v)=>{
  const f=2*v-1;
  return [...local(cross(gutter(u),f*.139,.068+.009*sin(u*82)+f*f*.008),bay),
   mix(0x428783,0xc4eee3,clip(.383+.218*sin(2*v+u*98)+.371*f*f+.21*sin(f*18+u*41)))]
 });
 for(let i=0;i<18;i++){
  const q=(i+.517)/18,u=gutter(q);
  g.patch(17,4,(s,v)=>{
   const a=(s-.5)*PI,p=gutter(q+(v-.5)*.004);
   const d=.237+.016*sin(PI*v);
   return [...local(cross(p,d*sin(a),.19-d*cos(a)),bay),tint(0x93a040,.917-.116*sin(a))]
  });
  if((i+1)%3===0||!i){
   const [x,y,z]=local(u,bay),low=depth(u[0],u[2])-.397;
   for(const d of [-1,1]){
    const a=cross([x,low,z],d*.361);
    const b=cross([x,y+.198,z],d*.299);
    bamboo(g,a,b,.059,0x926033,8,5)
   }
   bamboo(g,cross([x,y,z],-.46,-.112),cross([x,y,z],.46,-.112),.076,brown,10,3)
  }
 }
 yield;
 const fence=part('一条溪 · 雨中的矮篱');
 for(let j=0;j<=12;j++){
  const p=cross(gutter(.191+.031*j),-.882-.154*cos(.41*j));
  const y=depth(p[0],p[2]),[x,,z]=local(p,bay);
  bamboo(fence,[x,y-.221,z],[x,y+.964+.098*cos(2.015*j),z],.061,cedar,8,3);
  if(!j)continue;
  const q=cross(gutter(.191+.031*(j-1)),-.882-.154*cos(.41*(j-1)));
  const y0=depth(q[0],q[2]),[a,,b]=local(q,bay);
  for(const h of [.449,.741])bamboo(fence,[a,y0+h,b],[x,y+h,z],.045,honey,7,1)
 }
 yield
}
function smallBird(o){
 const {part,s}=o;
 // One visitor on the beam, and the little white three-toed prints
 // below it. A tap turns its head. It never occupies a square.
 const foot=[-3.642,.738,-6.89];
 const perch=part('伞院 · 留脚印的短枝');
 bamboo(perch,[-4.812,.58,-6.329],[-3.36,.698,-7.003],.061,brown,9,4);
 const g=part('伞院 · 找到的白脚雀',false,(n,t)=>{
  const x=s.reduced?0:t;
  const a=ease(.1,.769,s.clean),v=max(0,x-s.flash),hop=sin(PI*clip(v/.452))*s.tap;
  n.setPosition(foot[0]-.071*a+.098*hop,foot[1]+.169*hop,foot[2]);
  n.setRotationFromEuler(3.109*sin(x*2.8),19.4+12*sin(x*1.162)-51*s.tap,1.316*cos(x*3.28))
 });
 g.ball(0,.228,0,.189,.186,.25,0xf5e7c8,14,8);
 g.ball(0,.39,.124,.176,.171,.181,0x365268,14,8);
 g.tube([0,.379,.258],[0,.34,.4],.059,.007,honey,10);
 for(const i of [-1,1]){
  g.ball(i*.114,.373,.227,.081,.081,.062,flax,9,6);
  g.ball(i*.144,.401,.25,.031,.039,.028,dark,8,5);
  g.ball(i*.148,.417,.267,.012,.011,.013,flax,7,4);
  g.ball(i*.142,.236,-.056,.097,.128,.208,0x366781,12,6);
  g.tube([i*.085,0,.054],[i*.085,.144,.033],.024,.014,honey,7);
  g.tube([i*.028,.207,-.108],[i*.083,.297,-.428],.094,.024,0x2e455e,8);
  for(let k=-1;k<=1;k++){
   const z=-7.162+i*.156;
   perch.tube([-2.293,.646,z],[-2.227+.054*cos(k*.911),.646,z+.073*k],.012,.009,flax,7)
  }
 }
}
function visitor(o){
 const {part,s}=o;
 const end=R.point(true,0);
 const start=W.rainMotion.map(S.cub,S.yaw,S.little,[-1.047,2.221,1.236]);
 const [x,y,z]=s.bow;
 function perch(){
  const boat=s.skiff,h=boat?.heading||0;
  const [u,v,w]=boat?boat.at(0):end;
  return [u+x*cos(h)+z*sin(h),v+y+.029,w+z*cos(h)-x*sin(h)]
 }
 for(let d=-1;d<2;d++){
  const g=part(d?'象湾 · 蓝蝶 '+d:'象湾 · 搭船的蓝蝶',false,(n,t)=>{
   n.active=s.k===4&&!s.outbound;
   if(!n.active)return;
   const v=s.reduced?0:t;
   const u=ease(.105,.367,s.final),a=sin(PI*u);
   const p=blend(start,perch(),u);
   const w=1-u;
   p[1]+=.991*a+w*(.131+.081*sin(4.89*v));
   p[0]+=w*(.137*sin(3.347*v)-.6*a);
   p[2]+=w*(.088*cos(v*6.17)+1.106*a);
   n.setPosition(...p);
   n.setRotationFromEuler(8.15*a,-6+42*w-28*a+(s.skiff?.heading||0)*D,d*(31.2+(s.reduced?0:25.721*sin(v*(12.812+4.541*w)))*(1-.747*u)))
  });
  if(d){
   for(let i of [-1,1]){
    g.patch(12,8,(u,v)=>{
     const a=T*u,h=i>0?.124:.082,r=h*v;
     const x=(h*(i>0?1.32:1.179)+r*1.191*cos(a))*d;
     const z=.064*i+r*sin(a)*.88;
     const c=mix(0x518bc9,0x77e2db,.28+.701*v);
     return [x,.015*sin(PI*v),z,v>.92?0x1b416e:c]
    })
   }
   g.ball(d*.209,.017,.108,.031,.012,.024,0xeffad7,9,4)
  }else{
   g.ball(0,.004,0,.036,.033,.113,0x223451,11,6);
   for(const side of [-1,1])g.tube([0,.019,.082],[side*.043,.082,.152],.007,.004,0x27465d,5)
  }
 }
}

// The cut list is reachable only while the prepared source is live.
const bankByYard=new WeakMap();
function* make(stage,bay,previous){
 // Same sun and sky when the droplet passes the bend.
 // A through journey keeps its model between boards. Anchor every
 // static shadow and the mist to the same sun on both sides of the
 // bend. Moving cloud light is evaluated on the water independently.
 const daylight=[.734,.734,.734,.734,.734];
 const o=W.breakfast.morning(stage,false,daylight),{s}=o;
 s.bankReuse=0;
 if(!bay)o.cuts={sun:s.sun};
 else if(s.k===0&&previous?.summer?.bambooyard&&previous.summer.k===4)o.upstream=bankByYard.get(previous.summer);
 const cells=Array.from({length:49},(_,i)=>[i%7-3,.008,floor(i/7)-3]);
 R.start(o,bay);R.shelf(o,bay,bay?-.266:-1.03);
 W.shelterFeed.mouths(o,bay);W.runnel.install(o,cells);
 yield;
 yield* W.warmRain.surface(o,bay);
 yield* supports(o,bay);
 yield* S.land(o,bay);
 yield* yard(o,bay);
 yield* S.carry(o,'gutter',gutterWork(o,bay));
 yield* S.family(o,bay);
 if(bay)visitor(o);else smallBird(o);
 yield* S.woods(o,bay);
 s.sunField=yield* W.valleySun.gather(o);
 if(o.cuts)bankByYard.set(s,o.cuts);
 delete o.cuts;delete o.upstream;
 return {parts:o.list.filter(g=>g.indices.length),summer:s,cells,
  skyCentre:local(S.delta.map(x=>.5*x),bay),
  sky:o.shift(0x598cbe,0x3283b6),fog:o.shift(0xeae5c9,0xd1eeeb),skySlope:2.745,
  sunTint:o.shift(0xffdfaa,0xfff1c2),pitch:bay?16.813:16.457,yaw:bay?-1.617:1.368,
  distance:bay?28.56:28.773,aim:bay?-6.524:-6.673,
  playPitch:76.62,scenicFov:()=>bay?45.6+(s.shoreFov||0):45.1}
}
W.shelter=Object.freeze({rim,needle,gutter,cross,cutIn,outlet,make});
for(const key of ['bambooyard','elephantbend']){
 W.approaches[key]=(stage,previous)=>make(stage,key==='elephantbend',previous);
 W.locations[key]=stage=>W.finishScenery(W.approaches[key](stage))
}
})(window.WindSpace);
