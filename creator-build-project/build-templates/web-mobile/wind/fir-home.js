/* One timber gable, seen from the lower slope and from its worktable.
 * Leave the two windows open. Near posts stand behind the field even
 * at the lowest viewing angle. The roof has a real overhang and returns. */
(function(W){
'use strict';
const {sin,cos,hypot,min,max,abs,atan2,PI}=Math,T=2*PI;
const {tint,mix,Shape,clip,random}=W,{slab,mount,ease,value}=W.breakfast;
const H=W.flowerHill,M=W.hourMail,A=W.valleyAir;
const dark=0x633527,oak=0xa0532c,beam=0xc47942,fir=0x276452,tile=0xa44526,honey=0xeea455;
const milky=0xffebbd,brass=0xd08b35,wax=0xc14e2d;
const wall=-8.41;
// Timber clock outside the gable. The two windows stay open all the
// way through the room. The mail opening is on the right in local X.
const dialPivot=[0,4.907,wall-.564];
function outside(g){
 const Z=wall;
 const glaze=0x589277,shade=0x225749,sun=0xffcc75;
 // Reveal the clock from below the eave instead of painting it in.
 const p=(x,y,z)=>[x,4.907+y,Z-z];
 for(const [a,b,r,s,c] of [[.112,.274,1.26,1.241,dark],[.269,.373,1.211,1.131,beam],
  [.374,.429,1.118,1.083,sun],[.429,.466,1.036,1.026,shade],[.468,.491,.991,.966,0xffefbe]]){
  g.tube(p(0,0,a),p(0,0,b),r,s,c,36);
  g.patch(36,1,(u,v)=>[...p(s*v*sin(T*u),s*v*cos(T*u),b),c])
 }
 // Only four hours and four grains of pollen survive from below.
 for(let j=0;j<4;j++){
  const a=PI*.5*j,u=sin(a),v=cos(a);
  g.tube(p(u*.697,v*.697,.511),p(u*.872,v*.872,.511),.048,.071,shade,7);
  g.ball(...p(.585*(u-v),.585*(u+v),.515),.044,.044,.023,brass,7,4)
 }
 g.ball(...p(0,0,.654),.132,.129,.092,sun,10,6);
 // Flank the opening with folded shutters. Keep their hinges outside
 // the cable corridor. The left light has a real centre stile.
 const f=random(97621);
 for(const d of [-1,1]){
  const x=2.786*d;
  if(d<0){
   g.box(x,1.812,Z-.083,.144,2.765,.181,beam);
   g.box(x,2.237,Z-.098,2.413,.113,.161,honey)
  }
  for(const j of [-1,1]){
   const sx=x+1.797*j;
   for(let k=0;k<6;k++)g.box(sx,.757+.421*k,Z-.324,.697,.413,.117,mix(glaze,shade,.17+.041*k));
   for(const r of [-1,1]){
    g.box(sx+.331*r,1.812,Z-.367,.083,2.607,.16,shade);
    g.box(sx,1.812+1.119*r,Z-.428,.763,.109,.091,0x337462);
    g.box(sx-j*.265,1.81+.994*r,Z-.483,.247,.079,.071,dark)
   }
   g.tube([sx-.297*j,.747,Z-.439],[sx+.293*j,2.853,Z-.439],.058,.059,glaze,6)
  }
  // The boxed window sill casts a warm shadow onto the framing.
  g.box(x,.246,Z-.385,2.883,.204,.694,oak);
  g.box(x,.363,Z-.396,3.071,.114,.754,sun);
  for(let i=0;i<6;i++)g.box(x,-.71-i*.231,Z-.213,2.571,.211,.163,mix(0xae5e32,0xcf7843,i%3*.269));
  g.box(x,-1.791,Z-.311,2.734,.202,.292,dark);
  for(let j of [-1,1]){
   const bx=x+j*.967;
   g.tube([bx,-.649,Z-.187],[bx,.217,Z-.688],.121,.116,dark,7);
   g.tube([x,-1.733,Z-.412],[x+1.278*j,-.229,Z-.412],.082,.089,beam,7);
   if(j===1)g.tube([4.602*d,2.916,Z-.312],[4.602*d,3.962,Z-.924],.117,.109,oak,7)
  }
  // Leave the chute clear of flowers on the uphill side. The carrier
  // rises through the space above the outer edge of this very sill.
  if(d>0)continue;
  // Cedar window box. White daisies repeat the four big hour marks.
  g.box(x,.031,Z-.739,2.474,.469,.515,0x9a492b);
  g.box(x,.191,Z-.762,2.593,.103,.588,0xe08b4b);
  for(let i=0;i<10;i++){
   const a=x+(i-4.5)*.241,b=.237+.161*f(),z=Z-.894-.091*f();
   g.ball(a,b,z,.293,.237,.274,mix(fir,0x94b34c,.12+.795*f()),7,5);
   const c=i%4===1?0xff802f:0xfff4bf;
   g.ball(a,b+.135+.171*f(),z-.181,.117,.126,.109,c,7,4)
  }
 }
 // An open perch beneath the ridge. Solid wood under the vents.
 for(let j=-3;j<=3;j++){
  const x=j*1.551,h=6.117-.472*abs(x);
  g.box(x,h-.157,Z-.776,.211,.229,.574,oak);
  g.box(x,h-.142,Z-1.043,.237,.078,.077,honey)
 }
}
function repeatHands(o){
 for(let i=0;i<2;i++){
  const h=i?.494:.815;
  const g=o.part(i?'屋檐下 · 短针':'屋檐下 · 长针',false,n=>{
   const a=i?T*.694+o.s.hourStep*T/144:o.s.clockAngle;
   n.setPosition(...M.away(dialPivot));
   n.setRotationFromEuler(0,-M.yaw*180/PI,a*180/PI)
  });
  const c=i?fir:wax,z=i?-.027:.002;
  g.tube([0,-.178,z],[0,h*.803,z],.067,.046,c,8);
  g.tube([0,h*.728,z],[0,h,z],.107,.004,c,7);
  g.ball(0,-.189,z,.084,.084,.048,c,8,5)
 }
}
function wallkit(g){
 outside(g);
 const Z=wall;
 g.box(0,-1.018,Z,10.66,2.619,.321,oak);
 for(let i=-12;i<=12;i++){
  const x=i*.42;
  if(abs(x)<1.387||abs(x)>4.09){
   g.box(x,1.912,Z,.428,3.717,.234,mix(0xeec788,0xffedbd,.362+.264*cos(7.97*i)))
  }
 }
 for(const s of [-1,1]){
  for(const x of [1.451,4.115,5.163]){
   g.box(x*s,1.839,Z,.193,4.395,.501,dark);
   g.box((x-.033)*s,1.846,Z,.173,4.41,.536,oak)
  }
  const mid=s*2.786;
  for(const y of [.355,3.32]){
   g.box(mid,y,Z,2.613,.188,.653,beam);
   g.box(mid,y+.081,Z+.064,2.85,.068,.665,0xeba062);
   g.box(mid,y-.136,Z,2.683,.086,.447,dark)
  }
  g.box(mid,3.716,Z,2.715,.653,.194,milky);
  for(let j of [-1,1]){
   // Open green shutters with the dark inner wood visible.
   const x=mid+j*1.358,angle=j*1.097,c=cos(angle),p=sin(angle);
   for(let k=0;k<8;k++){
    const y=.683+k*.326;
    g.box(x+.432*j*c,y,Z+.381+.467*j*p,.877,.316,.067,
     mix(fir,0x71a575,.163+.494*(k/8)),angle)
   }
   for(let y of [.505,3.024])g.box(x+.431*j*c,y,Z+.415+.467*j*p,.899,.092,.103,0x235445,angle)
  }
 }
 for(let j=0;j<8;j++){
  const y=4.027+j*.287;
  g.box(0,y,Z,10.377-1.301*j,.287,.257,mix(0xe3b47d,0xffebbd,j/8))
 }
 g.box(0,3.877,Z,10.47,.241,.214,milky);
 g.box(0,4.009,Z,10.6,.206,.484,dark);
 g.box(0,5.161,Z,.211,2.642,.428,oak);
 for(let d of [-1,1]){
  g.tube([.128*d,5.722,Z+.153],[3.328*d,3.952,Z+.153],.116,.12,beam,8);
  g.tube([.128*d,5.722,Z-.153],[3.328*d,3.952,Z-.153],.116,.12,oak,8)
 }
}
function roof(g,front){
 // A narrow eave is visible above the stonework from inside. Keep the
 // far overhang and all tiles in the exterior view.
 const back=wall-1.027,near=front?wall+6.531:wall+.516;
 for(let d of [-1,1]){
  const high=6.468,drop=2.721,reach=5.724;
  const p=(r,z,h=0)=>[r*d*reach,high-drop*r+h,z];
  g.panel(p(0,back),p(0,near),p(1,near),p(1,back),d===1?0xa9442c:0xd86839,tile);
  g.panel(p(0,back,-.241),p(0,near,-.241),p(1,near,-.241),p(1,back,-.241),dark,oak);
  for(const z of [back,near]){
   g.panel(p(0,z,-.241),p(0,z,.021),p(1,z,.021),p(1,z,-.241),dark,0xa4582b);
   const lip=z===near ? .038:-.038;
   g.tube(p(0,z+lip,-.098),p(1,z+lip,-.098),.048,.048,0xd89149,8)
  }
  g.panel(p(1,back,-.241),p(1,near,-.241),p(1,near,.015),p(1,back,.015),dark,oak);
  const n=front?21:5;
  for(let i=0;i<=n;i++){
   const z=back+.071+(near-back-.142)*i/n;
   g.tube(p(0,z,.019),p(1,z,.015),.081,.069,i%3?0xd86231:0xb84629,7)
  }
 }
 g.tube([0,6.514,back],[0,6.514,near],.163,.143,tile,12)
}
// The entire rear bay, not just its gable, is present from both
// sides of the wire. The front third opens on a covered balcony.
const sillEnd=-4.564;
function bay(g){
 for(const d of [-1,1]){
  const x=5.147*d;
  // Wall facing the morning hillside, with inset tongue-and-groove
  // wood, two bent knees and a shoulder-height open sash.
  for(let j=0;j<11;j++){
   const z=wall+.233+j*.336;
   const c=mix(0xe4ae6a,0xffedbb,.61+.26*cos(3.104*j));
   g.box(x,-1.022,z,.176,2.513,.339,(j%2)?oak:beam);
   g.box(x,3.538,z,.173,.713,.338,c);
   if(j===0||j>=9)g.box(x,1.692,z,.173,3.003,.338,c)
  }
  for(const z of [wall,sillEnd]){
   g.box(x,.87,z,.357,6.031,.331,dark);
   g.box(x-.043*d,.892,z+.044,.342,6.015,.313,oak);
   g.box(x,3.292,z,.445,.244,.448,beam);
   g.box(x,3.447,z,.574,.126,.546,dark);
   g.box(x,-.416,z,.484,.192,.579,beam)
  }
  const mid=.5*(wall+sillEnd),depth=sillEnd-wall+.29;
  for(let y of [.377,3.137]){
   g.box(x,y,mid,.463,.175,depth,oak);
   g.box(x-.057*d,y+.126,mid,.547,.105,depth+.13,honey);
   g.box(x,y-.109,mid,.412,.046,depth,dark)
  }
  for(let j=0;j<2;j++){
   const z=mid-.846+j*1.214;
   g.box(x,1.762,z,.113,2.84,.089,beam);
   g.tube([x,2.452,z],[x,3.11,z-.522],.055,.073,beam,7)
  }
  g.box(x,2.428,mid,.097,.098,depth,beam);
  g.box(x,3.758,mid,.496,.261,depth+.843,dark);
  g.box(x,3.898,mid,.547,.073,depth+.993,beam);
  // A sun visor extends out past the windows only. At every pitch
  // the work surface stays in the open part of the light well.
  const p=(u,z,h)=>[d*(4.67+u*1.535),4.081-.752*u+h,z];
  for(let j=0;j<17;j++){
   const z=wall-.983+.334*j;
   const c=j%4===0?0xbc5831:0xb94c2c;
   g.panel(p(0,z,0),p(1,z,0),p(1,z+.339,0),p(0,z+.339,0),c,0xd67942);
   g.tube(p(0,z,.017),p(1,z,.017),.069,.062,0xe78143,7)
  }
  g.tube(p(1,wall-.98,0),p(1,sillEnd+.856,0),.064,.078,beam,7);
  // Return around the long side of the balcony. The near parapet is
  // lower than the desk. It cannot hide a piece during an orbit.
  const from=sillEnd,to=7.624,w=to-from,centre=.5*(from+to);
  for(let j=0;j<=28;j++){
   const z=from+w*j/28,r=j%7===0?.173:.061;
   g.turned(d*6.02,-1.979,z,[[r*1.2,0,oak],[r*1.23,.127,beam],[r,.18,dark],
    [r,.278,oak],[r*.61,.634,beam],[r,.848,oak],[r,1.173,beam]],8)
  }
  for(let y of [-1.93,-.816]){
   g.box(d*6.019,y,centre,.254,.137,w+.36,dark);
   g.box(d*6.012,y+.08,centre,.343,.077,w+.37,y< -1?beam:0xecad60)
  }
  g.box(d*5.583,-1.273,sillEnd,1.272,1.441,.26,oak);
  g.box(d*5.583,-.535,sillEnd,1.298,.098,.304,honey)
 }
 const mid=.5*(wall+sillEnd);
 g.box(0,-2.281,mid,10.902,.564,4.196,dark);
 for(let j=0;j<7;j++){
  const x=(j-3)*1.673;
  g.tube([x,-2.35,-8.19],[x,-5.424,-5.034],.113,.148,oak,7)
 }
}
function garden(o){
 const {part}=o,plants=part('木窗 · 留种的陶罐');
 const fern=(x,y,z,r,s)=>{
  const g=new Shape;
  g.turned(0,0,0,[[0,.001,dark],[.239,.001,dark],[.323,.354,s?0x386f66:0xa23f21],
   [.359,.391,s?0x548f81:tile],[.362,.439,0xffdfa7],[.345,.471,beam],[.315,.475,oak],
   [.303,.422,dark],[0,.421,0x452c1d]],16);
  for(let i=0;i<15;i++){
   const a=i*2.394+s,b=sin(i*2.184),l=.439+.175*sin(i*3.32),h=.334+b*.108;
   g.patch(4,6,(u,v)=>{
    const k=(u-.5)*.187*sin(v*PI)**.617,w=v*l;
    const c=mix(0x226149,i%3?0x89ac41:0x508e45,v*.792+.145*sin(u*PI));
    return [cos(a)*w+sin(a)*k,.433+h*sin(v*2.613)+.056*sin(u*PI)*sin(v*PI),sin(a)*w-cos(a)*k,c]
   });
   if(i>=6)continue;
   const p=[.294*cos(a),1.017+.149*b,.29*sin(a)];
   g.tube([0,.414,0],p,.013,.009,0x49814a,6);
   H.petal(g,...p,.157,5,i%3?0xf3923f:0xfdf2c9,i%3?0xcc5834:honey,a)
  }
  mount(plants,g,x,y,z,r,.624*s)
 };
 fern(-3.92,.519,-8.37,.841,1);
 fern(-2.314,.519,-8.39,.519,0);
 for(const d of [-1,1]){
  fern(5.086*d,.559,-5.947,.761,d-1);
  fern(5.094*d,.559,-5.264,.597,1);
  fern(5.722*d,-1.971,1.473,1.239,1);
  fern(5.571*d,-1.971,2.716,1.56,0)
 }
 const things=part('案头 · 松木刨子和木屑');
 // A small plane lies at one end of the slab. Keep its real bottom level.
 const plane=new Shape;
 slab(plane,0,.005,0,.518,.171,1.347,.076,dark,beam,dark,.031,4);
 plane.box(0,.191,-.224,.332,.054,.204,0x4e6356);
 plane.tube([0,.154,-.089],[0,.513,.204],.106,.084,0x486869,6);
 plane.tube([0,.194,.429],[0,.32,.42],.056,.076,oak,7);
 plane.ball(0,.326,.42,.117,.087,.116,dark,11,7);
 plane.ball(0,.233,-.427,.085,.116,.139,oak,11,7);
 mount(things,plane,-4.351,0,-1.427,.916,.076);
 for(let j=0;j<6;j++)mount(things,W.deskMark('mist','firclock',true),
  -4.414+.127*sin(1.61*j),.005,-.584+j*.32,.493,.63*j);
 // Retaining fillets on the outer edge of the top. No edge under a cell.
 for(const d of [-1,1]){
  things.box(4.713*d,.023,-1.394,.109,.102,12.914,beam);
  things.box(4.729*d,.076,-1.411,.084,.021,12.923,honey)
 }
}
// The edge of the terrace drops into the same lake seen from the
// flower beds. Construct in house space; the exterior uses the inverse
// rigid transform of the wire. Both trees and stair feet sample this hill.
function shoulder(x,z){
 const a=atan2(z+.36,x);
 const k=(Math.pow(abs(x)/7.485,5)+Math.pow(abs(z+.36)/9.913,5))**.2;
 const moss=ease(.77,1.138,k);
 const u=k+moss*(.073*cos(5*a)+.048*sin(9*a+1.571*k)+.033*sin(4*x-1.77*z));
 const roll=.171*cos(.914*z+.575*x)+.109*sin(1.613*x-1.024*z)+.051*sin(5.134*x+2.416*z);
 const h=-2.56+roll*moss-4.987*ease(.996,1.638,u);
 return [h,k]
}
function ridge(o,exterior){
 const place=(name,b)=>{
  const target=o.part(name);
  if(!exterior)return b(target);
  const src=new Shape;b(src);
  mount(target,src,...M.away([0,0,0]),1,-M.yaw)
 };
 place('枞林 · 面朝湖的小山嘴',g=>{
  g.patch(104,82,(u,v)=>{
   const a=T*u,k=.32+v*1.68,c=cos(a),b=sin(a);
   const x=k*7.485*Math.sign(c)*abs(c)**.4,z=k*9.913*Math.sign(b)*abs(b)**.4-.36;
   const h=shoulder(x,z)[0];
   const detail=value(1.937*x,1.454*z),hue=value(.346*x,.363*z);
   const sunny=.384*hue+.291*detail+.23*cos(a*3+v)+.19*sin(4*a-v*16.41);
   const rock=mix(0x6c7062,0xdfbd83,.321+detail*.333+.233*sin(a*23.71+8.46*v));
   const turf=mix(0x357458,0xd5d960,clip(.186+sunny));
   let c0=mix(turf,rock,ease(-3.486,-5.737,h));
   const path=1-ease(.315,.471,abs(x-.934*sin(z*.864)));
   if(z>7.855)c0=mix(c0,0xf5d58c,path*(1-ease(10,13.834,z)));
   return [x,h,z,tint(c0,.932+.09*detail)]
  })
 });
 place('枞林 · 石砌的台基',g=>{
  g.box(0,-2.367,-.33,13.176,.594,17.341,0x73604a);
  for(const d of [-1,1]){
   g.box(6.584*d,-2.176,-.33,.188,.166,17.59,dark);
   for(let j=0;j<21;j++){
    const z=j*.825-8.649,f=value(.483*j,d*1.231);
    const h=.873+1.277*ease(6.815,8.884,abs(z));
    g.box(6.431*d,-2.297-h*.49,z,.461,h,.801,mix(0x7a604b,0xb8ab87,f))
   }
   for(let j=0;j<17;j++){
    const w=6.47-.81*j;
    const h=.914+1.217*ease(4.172,6.881,abs(w));
    g.box(w,-2.224-h*.5,-.33+d*8.538,.779,h,.41,mix(0x90714d,0xc7be90,value(j*7.73,d*.23)))
   }
  }
  for(let i=0;i<4;i++)g.box(.591-i*.092,-2.167-.132*i,8.574+.242*i,1.96,.215,.373,i%2?beam:oak)
 });
 place('枞林 · 在屋脊后高低错开的杉树',g=>{
  const r=random(6124301);
  for(const d of [-1,1])for(let i=0;i<12;i++){
   // The two tall firs framing the sides of the work table grow
   // farther down their respective slopes. Use the very same ground
   // and positions when looking uphill from the flower bed.
   const x=d*(7.703+3.739*r()+(d<0&&i===7?2.527:d>0&&i===11?1.463:0)),z=-8.949+i*1.289+.768*r();
   const y=shoulder(x,z)[0],h=4.584+4.29*r();
   A.spruce(g,x,y,z,h,r()*T)
  }
 });
 place('枞林 · 廊下的山茶',g=>{
  const r=random(2857143);
  for(let d of [-1,1])for(let i=0;i<37;i++){
   const x=d*(6.843+.631*r()),z=16.685*r()-8.654,y=shoulder(x,z)[0];
   const h=.286+.362*r();
   g.ball(x,y+.107,z,h*.793,h,h*.983,mix(0x407944,0xa7be50,r()),9,7);
   for(let j=0;j<3;j++){
    const w=.1*r()+.024;
    g.ball(x+d*.116,y+h+.014,z+.227*r()-.124,w,w*.717,w,i%3?0xffefbb:0xef812e,7,4)
   }
  }
 })
}
// Looking uphill through the open sashes. The sun enters at the two
// returns. Project the warm pools onto the tongue-and-groove boards,
// well behind the desk, so the sill, lamp and book spines have parallax.
function upperRoom(g){
 const z=wall+5.688;
 g.box(0,-.217,-5.547,9.687,.355,5.04,beam);
 W.birdHouse.deskLight(g);
 for(let i=-10;i<=10;i++){
  const x=i*.494;
  g.patch(3,12,(u,v)=>{
   const a=x+.494*(u-.5),h=v*5.86-1.972;
   const f=h-.317*a+.193*sin(.83*a);
   const light=ease(-.918,.72,f)*(1-ease(1.741,3.284,f));
   const pool=clip(.544+.493*cos(1.65*a-.71*h));
   const plaster=mix(0xab5732,0xffefbc,.173+.077*cos(i*2.91)+.395*light+.347*pool);
   return [a,h,z,tint(plaster,.901+.089*ease(.003,.18,u))]
  })
 }
 for(const y of [3.386,.411])g.box(0,y,z-.108,10.283,.189,.268,oak);
 for(let i=-1;i<=1;i++){
  const x=i*4.481;
  g.box(x,1.036,z-.156,.243,5.514,.328,beam);
  for(const d of [-1,1])if(abs(i+d)<2)
   g.tube([x+.887*d,3.384,z-.13],[x,2.376,z-.13],.104,.094,oak,6)
 }
 for(const d of [-1,1]){
  const p=d*3.073;
  g.box(p,1.162,z-.357,2.673,.161,.662,dark);
  g.box(p,1.227,z-.702,2.696,.086,.104,honey);
  for(let j=0;j<3;j++){
   const x=p+d*(j*.267+.136),h=.628+.317*cos(j*2.13+d*.494);
   g.box(x,1.242+h/2,z-.413,.257,h,.425,[0x397767,0xd1703a,0xffcf7e][j]);
   g.box(x,1.242+h*.719,z-.63,.259,.051,.022,milky)
  }
  const x=p-.623*d;
  g.turned(x,1.246,z-.399,[[.174,0,oak],[.264,.039,beam],[.264,.154,honey],
   [.209,.326,tile],[.173,.367,milky],[.179,.437,beam],[0,.431,dark]],10);
  for(let j=-1;j<=1;j++){
   const b=[x+.229*j,1.872+.178*cos(j*1.583),z-.357-.13*j];
   g.tube([x,1.647,z-.396],b,.019,.034,fir,5);
   g.ball(...b,.117,.213,.086,j?0x789842:0xb1c345,7,5)
  }
 }
}
function shell(){
 const local=new Shape;
 wallkit(local);roof(local,true);bay(local);
 local.box(0,-2.095,-.33,13.376,.208,17.664,beam);
 for(let d of [-1,1]){
  local.box(d*5.149,1,wall+4.93,.216,5.533,2.108,0xddb977);
  local.box(d*5.253,1,wall+2.738,.163,5.591,.183,dark)
 }
 upperRoom(local);
 local.box(0,-1.682,wall+3.341,10.377,.244,5.94,oak);
 // Everything above the desk at this end stays clear of the rollers.
 for(const z of [-8.114,-2.675]){
  local.box(0,-.365,z,10.653,.47,.756,oak);
  for(const d of [-1,1])local.box(d*4.588,-3.678,z,.359,7.24,.377,oak)
 }
 return local
}
function lodge(o){
 const g=o.part('时谷 · 挡在松林前的木头钟屋');
 const local=shell();repeatHands(o);
 const O=M.away([0,0,0]);
 mount(g,local,...O,1,-M.yaw);
 ridge(o,true)
}
function* meadow(o){
 // Look down the physical cable to the planted face. Use the same
 // sloping disk in reverse view, with the hand stopped at departure.
 const {part,s}=o;
 yield* W.valleyAir.mountains(o,-9.486);
 const far=part('报时屋 · 对面山下的花钟');
 const aim=.7854;
 const c=W.flowerHill;
 const point=(x,z)=>M.local([x,c.height(x,z),z]);
 far.patch(38,47,(u,v)=>{
  const x=(u-.5)*19.437,z=-16.724+v*19.746;
  const [a,b,k]=point(x,z);
  return [a,b,k,c.shade(x,z,b-M.offset[1])]
 });
 for(let i=0;i<36;i++){
  const a=i*T/36,p=M.local(c.face(1.186,a,.113));
  const d=i%3===0?.182:.104;
  far.ball(...p,d,.123,d,0xffecb5,7,4)
 }
 far.tube(M.local(c.face(0,0,.187)),M.local(c.face(1.121,aim,.187)),.069,.043,0xd24631,7);
 far.ball(...M.local(c.face(0,0,.243)),.142,.116,.142,brass,7,4);
 yield* W.hourLake.surface(o,true);
 yield* W.hourLake.aqueduct(o,true);
 M.wire(o,true);
 const hills=part('报时屋 · 窗外的林带');
 for(let i=0;i<2;i++){
  const d=i?1:-1;
  const outside=(u,v)=>{
   const x=d*(u*23+.473),z=-9.771-v*28.723;
   const b=value(x*.142-7,z*.148);
   const height=-6.414+1.271*b+2.279*sin(PI*u)+1.918*ease(.04,.574,u);
   const land=ease(.006,.132,u)*(1-ease(.721,.994,v));
   return [x,height-2.174*(1-land),z,mix(0x2e6861,0x83ae61,b)]
  };
  hills.patch(42,26,outside);
  for(let j=0;j<31;j++){
   if(j%5===0)yield;
   const x=d*(5.992+1.374*(j%8)+1.441*sin(j*2.489)),z=-13.667-4.637*(j%4)+1.937*cos(.732*j);
   const bed=max(shoulder(x,z)[0],outside((abs(x)-.473)/23,(-z-9.771)/28.723)[1]);
   (j%5===2?A.copse:A.spruce)(hills,x,bed-.139,z,5.644+2.813*sin(j*5.674+d),j*.911)
  }
 }
}
function* inside(o){
 const {part,shift}=o;
 const walls=part('报时屋 · 能看见湖的木窗');
 wallkit(walls);roof(walls,false);bay(walls);garden(o);
 yield;
 ridge(o,false);
 const planks=part('报时屋 · 老杉木地板');planks.timber=true;
 // The front beams end outside the board's viewing pyramid.
 for(let i=0;i<17;i++){
  if(i%8===0)yield;
  const x=(i-8)*.791;
  planks.box(x,-2.113,-.33,.791,.211,17.621,i%2?0x9f7955:0x925f43);
  planks.patch(5,34,(u,v)=>{
   const z=-9.12+v*17.58,grain=sin(u*15.334+.267*cos(2*v)+i);
   return [x+.781*(u-.5),-1.98,z,tint(mix(0xa06441,0xca8547,.39+.215*cos(i)),.95+.029*grain+.017*sin(v*7+i))]
  })
 }
 const rail=part('报时屋 · 靠窗的案脚');
 for(const d of [-1,1]){
  for(let j=0;j<4;j++){
   const x=4.274*d,z=j*4.025-7.526;
   rail.turned(x,-2.015,z,[[.287,0,dark],[.321,.216,beam],[.292,.324,oak],[.17,.444,dark],
    [.157,1.313,dark],[.263,1.412,beam],[.217,1.619,oak],[.316,1.804,dark]],14)
  }
  rail.box(d*4.265,-.465,-1.569,.263,.363,12.876,oak)
 }
 const top=part('报时屋 · 窗下的宽工作台');top.timber=true;
 slab(top,0,-.326,-1.372,9.718,.271,13.266,.281,beam,0xf2bd73,dark,.082,6);
 slab(top,0,-.46,-1.372,9.592,.176,13.191,.241,oak,oak,dark,.048,5);
 // The felt is let into the table, not laid on a solid lid. At full
 // finger pressure there is still air between the pile and the wood.
 top.patch(84,110,(u,v)=>{
  const x=(u-.5)*9.496,z=-7.939+v*13.122;
  const r=max(abs(x),abs(z)),edge=min(4.748-abs(x),z+7.939,5.183-z);
  const recess=1-ease(3.927,4.151,r);
  const top=-.017-.033*recess-.039*(1-ease(.001,.114,edge));
  const a=value(x*2.085+sin(z*.621)*.181,z*.333),b=value(x*9.19-.314*cos(z),z*.71);
  const colour=.283+.289*a+.186*b+.039*cos(2.5*x+.623*z);
  return [x,top,z,mix(0xb46b3c,0xefbe7c,colour)]
 });
 // A folded cloth, with a stitched and slightly wavy fore edge.
 const felt=yield* W.hourField.patch(o,true,(x,z)=>{
  const band=.013*value(2.718*x,3.141*z);
  const binding=ease(4.057,4.25,max(abs(x),abs(z)));
  const y=-.0139*binding+.0019*sin(x*3.416)*cos(z)*(1-binding);
  const grain=.022*sin(z*8.61+x*14.62)+.048*value(3.116*x,4.231*z);
  const r=.652*value(.347*x,.456*z)+.178*sin(.607*x-.859*z)+.148*value(.778*x,.943*z);
  const c=mix(0x35695d,0x629579,clip(r));
  const sun=.5+.5*cos(1.071*x-.637*z+.241*value(x,z));
  const fold=1-ease(.013,.116,abs(x)+.08*value(x,z));
  const silk=mix(c,0x95b373,.233*sun*sun);
  return [x,y,z,tint(silk,.99+grain+band+.018*fold-.092*binding)]
 });
 felt.baize=true;
 const edge=part('报时屋 · 桌边缝线');
 for(let j=0;j<50;j++){
  const x=(j-24.5)*.1616;
  edge.tube([x-.048,.005,4.039],[x+.048,.005,4.039],.008,.008,0xcfc284,5)
 }
 const sill=part('报时屋 · 取信的小站');
 M.mooring(o,true);
 slab(sill,M.port[0],.516,wall+.655,1.937,.158,1.246,.11,oak,honey,dark);
 for(const d of [-1,1]){
  const a=M.port[0]+d*.834;
  sill.tube([a,.323,wall+.195],[a,.603,wall+1.238],.068,.071,dark,9)
 }
 return felt
}
W.firHome=Object.freeze({meadow,lodge,inside,wallkit,shell,roof,wall});
})(window.WindSpace);
