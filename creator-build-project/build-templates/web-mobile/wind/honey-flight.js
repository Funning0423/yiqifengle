/* A little house for the honeybees. The same opening is visible from
 * inside, on the descent from the clock, and from the working comb. */
(function(W){
'use strict';
const {sin,cos,abs,sqrt,pow,PI,hypot,atan2,min,max,exp}=Math,T=2*PI,D=180/PI;
const {mix,tint,Shape,clip}=W,{ease,slab,mount}=W.breakfast;
const gate=W.waxReel.gate;
const spruce=0x4b8178,green=0x305a54,oak=0xd48c41,honey=0xffbe5a,wood=0x955630;
const shade=0x582f21,umber=0x733c24,paper=0xffefc4,light=0xffd790;
const hole=[.687,.522];
function brush(g,x,y,z,r,c=paper,middle=honey){
 const src=new Shape;W.loomBank.flower(src,0,0,0,r,c,middle,0,.117);
 // On a painted door, the seed always faces the visitor.
 const p=src.positions;
 for(let i=0;i<p.length;i+=3){const h=p[i+1];p[i+1]=-p[i+2];p[i+2]=h}
 mount(g,src,x,y,z,1)
}
// Warped cedar boards and a rolled zinc cap. Both faces have thickness.
function roof(g,a,b,h,c,far){
 const f=(x,z)=>h+(.684-.577*abs(x))*(1-.03*z)+.104*pow(x/a,4)+.133*pow(z/b,4);
 for(const s of [-1,1]){
  const row=far?5:11;
  for(let j=0;j<row;j++){
   const x=k=>s*a*(k/row);
   const c0=tint(c,.944+.051*cos(6.6*j)+.033*sin(2.41*j));
   g.patch(far?1:3,far?3:7,(u,v)=>{
    const px=x(j+u),pz=b*(1-2*v);
    return [px,f(px,pz)+.031*sin(u*PI),pz,mix(c0,0xffedba,.133*sin(u*PI)+.093*v)]
   });
   for(const l of [-1,1]){
    const r=b*l,y=k=>f(x(k),r);
    g.panel([x(j),y(j)-.129,r],[x(j+1),y(j+1)-.129,r],
     [x(j+1),y(j+1),r],[x(j),y(j),r],umber,l>0?light:oak)
   }
   if(j===row-1||!far&&j%3===0){
    for(let k=0;k<5;k++){
     const r=x(j+1),z=b*(1-.4*k),d=z-.4*b;
     g.tube([r,f(r,z),z],[r,f(r,d),d],.018,.018,tint(c,.743),6)
    }
   }
  }
  g.panel([s*a,f(s*a,-b)-.122,-b],[s*a,f(s*a,b)-.122,b],
          [s*a,f(s*a,b),b],[s*a,f(s*a,-b),-b],shade,oak);
  g.panel([s*a,f(s*a,b)-.122,b],[0,f(0,b)-.122,b],[0,f(0,-b)-.122,-b],
           [s*a,f(s*a,-b)-.122,-b],shade,wood)
 }
 g.tube([0,f(0,-b),-b-.032],[0,f(0,b),b+.032],.073,.073,spruce,12)
}
// The outside ring meets the rectangle exactly at the corners. No dark
// oval painted in front of the bird's-eye fly-through.
function throat(g){
 const [w,h]=hole;
 const face=[[-.184,1.013,shade],[-.052,1,umber],[.016,1.034,oak],[.058,1.101,light],
             [.033,1.198,oak],[0,1.216,wood],[0,0,honey]];
 g.patch(48,face.length-1,(u,v,i,j)=>{
  const th=T*u+PI/4,b=cos(th),d=sin(th);
  const [z,f,c]=face[j],m=f||1/max(abs(b),abs(d));
  const x=(f?w:1.471)*m*b,y=(f?h:.704)*m*d;
  return [x,y,z,tint(c,.917+.143*d-.078*b)]
 });
 for(const d of [-1,1]){
  g.box(1.434*d,.117,-.717,.194,2.247,1.356,wood);
  g.box(d*1.338,.107,.016,.119,2.124,.094,umber)
 }
 for(const i of [-1,1]){
  g.box(0,.868*i,-.711,2.883,.327,1.431,i<0?wood:oak);
  g.box(0,.826*i,.011,2.804,.187,.092,i<0?oak:honey)
 }
 g.box(0,.004,-1.462,2.992,2.014,.129,shade);
 for(const z of [.048,-1.226]){
  // Under the ridge, following both pitches of the roof.
  g.patch(12,1,(u,v)=>{
   const x=3.045*u-1.522;
   return [x,1.014+v*(.749-.479*abs(x)),z,mix(wood,honey,.433*v)]
  })
 }
 slab(g,0,-.831,.309,2.928,.169,1.01,.118,wood,light,shade);
 for(const x of [-.816,.816])g.tube([x,-.732,.656],[x,-1.351,-.103],.079,.111,wood,7);
 for(const [x,z] of [[-1.18,-.241],[1.18,-.241],[-1.18,-1.208],[1.18,-1.208]]){
  g.box(x,-1.757,z,.179,1.656,.182,umber);
  g.box(x,-1.084,z,.223,.152,.223,oak)
 }
 for(const s of [-1,1]){
  for(const y of [-.447,.447])g.ball(s*1.214,y,.012,.043,.044,.037,wood,7,5);
  g.patch(4,14,(u,v)=>{
   const y=v*.821-.435;
   const a=.921+.171*v-.063*sin(v*T),e=sin(v*PI)*.113;
   return [s*(a+e*(2*u-1)),y,.023+.016*sin(u*PI)*sin(v*PI),mix(green,0xabc768,min(1,v*.82+.178*sin(u*PI)))]
  })
 }
 const cover=new Shape;
 roof(cover,1.966,1.168,1.184,spruce,false);
 mount(g,cover,0,0,-.639,1);
 brush(g,0,1.304,.062,.251)
}
function little(g,palette=0){
 const face=palette===1?paper:palette===2?spruce:honey;
 for(let i=0;i<3;i++){
  const y=-.876+i*.578;
  slab(g,0,y,-.247,2.507,.574,1.275,.062,wood,light,umber);
  g.box(0,y+.292,.427,2.366,.456,.122,i===1?face:i===0?oak:light);
  g.ball(0,y+.227,.486,.173,.122,.022,shade,12,5);
  g.box(0,y+.118,.524,.671,.043,.251,honey)
 }
 for(let d of [-1,1]){
  g.box(d*.947,-1.626,.011,.165,1.544,.186,wood);
  g.box(1.186*d,-.006,.49,.117,1.822,.073,wood)
 }
 g.box(0,.933,-.183,2.691,.155,1.51,wood);
 g.patch(6,1,(u,v)=>[2.592*u-1.296,1+v*(.654-1.217*abs(u-.5)),.516,oak]);
 const cover=new Shape;
 roof(cover,1.556,.942,1.089,palette===1?0x985d39:green,true);
 mount(g,cover,0,0,-.15,1);
 return g
}
function open(s,t){
 if(s.firstFlight)return s.firstFlight.open;
 const d=t-(s.chimeAt??-10);
 const invited=ease(0,.23,d)*(1-ease(1.632,2.127,d));
 const drag=s.held?clip(abs(s.angle-s.catchAngle)*.653):s.springBack*(1-ease(0,.309,t-s.closedAt));
 return s.reduced?0:max(drag,invited,s.final*.815)
}
// Two short journeys, travelling out and back along different curves.
// A new tap cannot reset a bee while its wings are inside the lintel.
function journey(i,s,t){
 const d=i?1:-1,age=t-(s.chimeAt??-10)-i*.576;
 const inner=s.reduced?0:ease(.162,.624,age)*(1-ease(.752,1.25,age));
 const lift=sin(PI*inner);
 const m=s.reduced?0:t;
 const wander=(i?.892:1.069)*m+i*3.786;
 const px=d*(1.643+.413*sin(wander)+.265*sin(2.123*wander+.331));
 const py=.215+.443*cos(1.131*wander)+.297*sin(wander*1.783);
 const pz=1.494+.447*sin(wander*.893+.53)+.14*cos(wander*2.733);
 const returning=ease(.63,.719,age);
 const x=px*pow(1-inner,1.63)+.075*d*inner-.064*lift*d*inner;
 const y=py*pow(1-inner,1.78)-.157*inner+lift*(.066-.264*returning);
 const z=pz*(1-inner)-.431*inner+0.762*lift;
 const yaw=d*(1-inner)*(1.146+.647*cos(wander))+.213*inner*d;
 const vel=s.reduced?0:sin(23*m+2.53*i)*(.453-.28*inner);
 return {p:[x+gate[0],y+gate[1],z+gate[2]],a:yaw,tilt:vel,inner}
}
function bees(o){
 const {s,part}=o;
 for(let i=0;i<2;i++){
  const hive={};
  let seen;
  const body=part(i?'收翅的小蜂 · 后':'收翅的小蜂 · 前',false,(n,t,v)=>{
   seen=journey(i,s,t);
   n.active=true;
   const crossing=s.firstFlight;
   if(i===0&&crossing?.p){
    const h=crossing.pull;
    seen.p=seen.p.map((v,i)=>v+(crossing.p[i]-v)*h);
    seen.a+=(crossing.a-seen.a)*h
   }
   n.setScale(.724,.724,.724);
   n.setPosition(...seen.p);
   n.setRotationFromEuler(-5+6*seen.inner,D*seen.a,16*seen.tilt)
  });
  body.holds=hive;
  W.waxObjects.bee(body,false);
  for(const d of [-1,1]){
   const k=[d*.065,.285,.013];
   const wing=part(d<0?'蜂翼 · 左':'蜂翼 · 右',false,n=>{
    n.setPosition(...k);n.setRotationFromEuler(0,0,D*d*(.364+.37*seen.inner+seen.tilt))
   });
   wing.restOn=hive;W.waxObjects.wing(wing,d,0);
   const p=wing.positions;for(let j=0;j<p.length;j++)p[j]-=k[j%3]
  }
 }
}
// Three waxed shutters under the eaves. Slots can only move as the
// corresponding goals actually change, including after a cold restore.
function vent(s,i){
 const a=clip(max(0,s.worked)*3-i);
 return s.k===0?.134*a:s.k===1?.134+.196*a:s.k===2?.33+.67*a:1
}
function lightBoxes(o,g,far){
 const centre=far||gate;
 const {s,part}=o;
 for(let j=0;j<3;j++){
  const x=centre[0]+(j-1)*.494,top=centre[1]+1.007,z=centre[2]+.131;
  g.box(x,top-.149,z-.067,.425,.314,.057,shade);
  brush(g,x,top-.149,z-.036,.147,paper,oak);
  g.tube([x-.211,top,z],[x+.211,top,z],.026,.026,umber,7);
  if(far)continue;
  const lip=part('檐下的小窗 '+j,false,(n,t)=>{
   n.setPosition(x,top,z);n.setRotationFromEuler(-93.8*vent(s,j),0,0)
  });
  lip.box(0,-.154,0,.417,.296,.038,oak);
  lip.box(0,-.272,.023,.416,.044,.024,light);
  for(const d of [-1,1])lip.ball(.156*d,-.043,.021,.016,.016,.006,umber,7,4)
 }
}
// On a compact phone the lintel can be above the crop. This pear-wood
// catch is tied to both shutters at the outer post of the waterway.
// The hinge lies outside even the swept corner of a loaded tray.
function latch(o,far){
 const {part,s}=o;
 const hub=W.waxReel.catchPin.map((x,i)=>x+(far?far[i]-gate[i]:0));
 const [x,y,z]=hub,post=part('水渠 · 蜂门的提线');
 post.tube([x,y-.314,z],hub,.107,.094,umber,12);
 post.tube([x,y-.058,z],[x,y-.014,z],.203,.197,green,22);
 const head=far||gate;
 for(const d of [-1,1]){
  const cord=t=>[x+t*(head[0]+1.318-x)+d*.044,
   y-.09+(head[1]+.369-y+.09)*t-.091*sin(PI*t),z+t*(head[2]-z)];
  for(let j=0;j<12;j++)post.tube(cord(j/12),cord((j+1)/12),.014,.014,d===1?oak:light,5)
 }
 const g=far?new Shape:part('蜂园 · 叶片小扳手',false,(n,t)=>{
  n.setPosition(...hub);
  const tilt=s.reduced?0:open(s,t);
  n.setRotationFromEuler(0,-16-61*tilt-21*s.swing,0)
 });
 g.tube([0,-.027,0],[0,.064,0],.156,.146,honey,16);
 for(const d of [-1,1]){
  g.patch(6,14,(u,v)=>{
   const width=.113*(2*u-1)*max(0,sin(PI*v))**.67;
   const hump=sin(PI*v);
   return [width+.071*hump*d,.052+.067*hump+.039*v-abs(width)*.44,
    d*(.044+v*.321),tint(mix(green,0xaac965,.184+.726*v),u<.5?.916:1.093)]
  });
 }
 g.ball(0,.101,0,.096,.061,.096,paper,12,6);
 if(far)mount(part('蜂园 · 叶片小扳手'),g,...hub,1,-16*PI/180)
}
function* house(o,far=null){
 latch(o,far);
 const {s,part}=o;
 const main=part('蜂舍 · 杉木与青瓦');
 const apiary=new Shape;throat(apiary);mount(main,apiary,...(far||gate),1);
 lightBoxes(o,main,far);
 if(far)for(const d of [-1,1])main.box(far[0]+d*.483,far[1],far[2]-.263,.811,1.195,.125,d===1?0xcd7740:0xf2ae59);
 yield;
 const line=part('晒蜜台 · 彩绘蜂箱');
 const P=far||gate;
 for(let [x,y,z,k,j,a] of [[-3.341,-.364,-1.211,.811,1,.304],[-5.523,-.733,-1.513,.666,0,.551],[3.265,.074,-1.481,.97,1,-.271],[6.711,.952,-4.34,.77,2,-.413]]){
  const g=little(new Shape,j);
  mount(line,g,P[0]+x,P[1]+y,P[2]+z,k,a)
 }
 if(far){
  for(const j of [-1,0,1])main.box(far[0]+j*.494,far[1]+1.017,far[2]+.284,.417,.038,.296,oak);
  return
 }
 const step=s.step,hand=s.hand,reset=s.reset;
 s.reset=(v,t)=>{reset(v,t);s.chimeAt=s.closedAt=-19;s.catchAngle=s.springBack=0};
 s.chimeAt=s.closedAt=-19;s.catchAngle=s.springBack=0;
 s.hand=(op,x,y,t)=>{
  if(op==='start')s.catchAngle=s.angle;
  if(s.held&&(op==='end'||op==='cancel')){s.closedAt=t;s.springBack=clip(abs(s.angle-s.catchAngle)*.653)}
  hand(op,x,y,t)
 };
 s.step=(t,v)=>{
  step(t,v);
  if(!s.reduced&&s.flash>=0&&s.flash>s.chimeAt+1.839)s.chimeAt=s.flash
 };
 for(const d of [-1,1]){
  const panel=part('杉木挡板 '+(d<0?'左':'右'),false,(n,t,v)=>{
   const h=open(s,t);
   n.setPosition(gate[0]+d*(.483+.717*h),gate[1],gate[2]-.263)
  });
  panel.box(0,0,0,.811,1.195,.125,d===1?0xcd7740:0xf2ae59);
  // Wings and leaves abstracted to two brushstrokes per shutter.
  for(const j of [-1,1]){
   panel.patch(4,16,(u,v)=>{
    const z=sin(v*PI),w=.123*pow(z,.677)*(2*u-1);
    const x=-.281*d+v*d*.389+j*w*.77,y=-.136+v*.379*j-w*.724;
    return [x,y,.067+.037*z*sin(PI*u),mix(j===1?paper:green,j===1?light:0x91b272,v*.683+.116*u)]
   })
  }
 }
 bees(o)
}
W.honeyFlight=Object.freeze({brush,throat,vent,house,roof,journey,open,hole});
})(window.WindSpace);
