/* Blown glass souvenirs. All six are full meshes, viewed from a kiosk,
 * a moving camera, or as a tiny picture made from the same geometry. */
(function(W){
'use strict';
const {glaze,clip,mix,tint}=W,{sin,cos,PI,abs,max,min,pow,sqrt}=Math,T=PI*2;
const dark=glaze(0x241949,0x503a64,0x130e34,.35);
const gold=glaze(0xffb31c,0xffef78,0xb04419,.78);
const pearl=glaze(0xfff4ec,0xffffff,0x97679b,.65);
const spot=(g,x,y,z,r,c=0xfffef0)=>g.ball(x,y,z,r,r*.62,r*.86,c,6,4);
function turn(g,a){
 const p=g.positions;
 for(let j=0;j<p.length;j+=3){
  const x=p[j],z=p[j+2];p[j]=x*cos(a)-z*sin(a);p[j+2]=x*sin(a)+z*cos(a)
 }
}
// Closed cross sections along +Z. The highlights face up and left on all
// the little glass objects, with a caustic low on the opposite rim.
function shell(g,rows,n=18){
 g.patch(n,rows.length-1,(u,t,i,j)=>{
  const [z,w,h,c,mid=.18]=rows[j],x=cos(T*u),y=sin(T*u);
  const sun=.19+.46*y-.32*x-.086*t,edge=pow(abs(x),5);
  let colour=mix(c[0],c[1],clip(sun));
  colour=mix(colour,c[2],clip(.44*edge+.43*(1-y)-.06));
  colour=mix(colour,0xfffded,clip(.67*pow(max(0,-.49*x+.871*y),21)+.27*edge));
  return [w*x,mid+y*h,z,colour]
 })
}
function line(g,points,r,c,n=6){
 for(let i=1;i<points.length;i++)g.tube(points[i-1],points[i],r[i-1]??r,r[i]??r,c,n)
}
function eye(g,x,y,z,r){
 g.ball(x,y,z,r,r*.89,r*1.26,dark,9,6);
 spot(g,x-r*.32,y+r*.75,z-r*.33,r*.335)
}
function octopus(g){
 const ember=glaze(0xf8312b,0xff6c50,0x921337,.86);
 for(let i=0;i<8;i++){
  const s=i%2===0?1:-1,a=i*T/8+.195;
  const tip=[.533*cos(a+.138*s),.125+.032*s,.424*sin(a+.138*s)+.119];
  line(g,[[.21*cos(a),.137,.19*sin(a)+.088],[.423*cos(a),.071,.358*sin(a)+.148],tip],[.092,.109,.071],0xee3424,8);
  g.ball(...tip,.082,.082,.084,ember,8,5);
  if(i<4)g.ball(tip[0],tip[1]+.054,tip[2]+.03,.04,.028,.04,0xff9978,6,4)
 }
 g.ball(0,.22,-.071,.447,.301,.475,ember,24,15);
 for(const s of [-1,1]){
  eye(g,s*.182,.473,.08,.051);
  g.ball(s*.251,.417,.151,.061,.025,.032,0xff9a82,8,4)
 }
 g.ball(0,.463,.177,.102,.058,.087,glaze(0xf95137,0xffad77,0xcc2848),12,6);
 g.ball(0,.502,.198,.052,.024,.046,0x892533,9,4);
 spot(g,-.159,.488,-.159,.049);spot(g,-.089,.515,-.183,.022);
 turn(g,-.19)
}
function leafBoat(g){
 // Concave leaf with curled tips, a hand-folded sail and a knot.
 const jade=glaze(0x79c822,0xe0fc6d,0x138046);
 const hull=(u,v)=>{
  const f=max(0,sin(PI*u))**.665,w=.375*f*(2*v-1);
  const rise=.211*(1-f)+.182*(abs(2*v-1)**1.8)*f;
  const x=.638*(2*u-1),z=w-.092*f;
  const c=mix(0x158642,0x8bde2e,clip(v+.4*cos(PI*u)));
  return [x,.086+rise,z,mix(c,0xe4ff89,clip((abs(w)-.19)*2.9))]
 };
 g.patch(20,10,hull);
 for(const s of [0,1]){
  const edge=Array.from({length:19},(_,i)=>hull(i/18,s).slice(0,3));
  line(g,edge,.021,s?0xb1ea37:0x60b636,5);
  g.patch(18,4,(u,t)=>{const [x,y,z]=hull(u,s);return [x,y*(1-t**1.2)-.015*t,z*(1-t*t),mix(0x65b515,0x075644,t)]})
 }
 for(let j=2;j<9;j++){
  const u=j/10,p=hull(u,.5);
  for(const s of [.081,.919]){
   const q=hull(u+.103,s);
   g.tube([p[0],p[1]+.016,p[2]],[q[0],q[1]+.011,q[2]],.011,.008,0xd2eb61,4)
  }
 }
 g.tube([-.173,.058,-.079],[-.164,.561,-.456],.026,.019,0x92502a);
 g.patch(12,12,(u,t)=>{
  const x=-.148+(1-t)*u*.516;
  const rim=t<.09||u<.09||u>.91;
  return [x,.263+t*.295+.115*sin(u*PI)*(1-t),-.045-t*.383+.14*u*(1-t),
   rim?0xe4f8ad:mix(0x9bd736,0xfeffb4,.24+.52*sin(PI*u)+.234*t)]
 });
 g.ball(-.164,.562,-.462,.048,.046,.04,gold,8,4);
 g.ball(-.27,.222,.101,.091,.082,.079,jade,9,5);
 turn(g,-.393)
}
function seahorse(g){
 const sun=glaze(0xffb008,0xffec52,0xc04616,.67);
 // Spiral tail, chest and a curved neck.
 let tail=[];
 for(let i=0;i<=13;i++){
  const t=i/13,r=.047+.167*t,a=PI*(.04+1.81*t);
  tail.push([-.063+r*cos(a),.147+.041*t,.337+r*sin(a)])
 }
 tail.push([.019,.22,.132],[-.098,.254,.044],[-.091,.255,-.117]);
 g.patch(11,tail.length-1,(u,v,i,j)=>{
  const a=tail[max(0,j-1)],b=tail[min(j+1,tail.length-1)],p=tail[j];
  const angle=Math.atan2(b[2]-a[2],b[0]-a[0]),x=cos(T*u),y=sin(T*u),r=.029+.0059*j;
  const dx=-sin(angle)*x,dz=cos(angle)*x;
  return [p[0]+dx*r,p[1]+r*y,p[2]+dz*r,sun(dx,y,dz)]
 });
 for(let i=4;i<14;i+=3)spot(g,tail[i][0],tail[i][1]+.027+.005*i,tail[i][2],.021,0xffda49);
 g.ball(-.095,.234,.052,.203,.167,.23,sun,17,10);
 g.ball(.018,.338,.067,.095,.077,.174,0xffdf46,9,5);
 for(let j=0;j<4;j++){
  const a=[-.227,.194,.104*j-.197],b=[-.355-.052*sin(j),.205,.101*j-.245];
  g.tube(a,b,.101,.014,0xef7413,7)
 }
 g.ball(-.063,.269,-.29,.243,.183,.216,sun,17,9);
 line(g,[[.055,.282,-.31],[.294,.224,-.244],[.344,.226,-.23]],[.106,.081,.089],0xffc125,10);
 g.ball(.339,.235,-.234,.063,.086,.101,0xee7a23,8,5);
 for(let i=-1;i<2;i++)g.tube([-.155+.089*i,.266,-.406],[-.183+.146*i,.25,-.577+.069*abs(i)],.068,.012,0xf89a0b,7);
 eye(g,.035,.43,-.285,.047);
 spot(g,-.153,.424,-.329,.038);
 turn(g,.207)
}
function bell(g){
 const blue=[0x0864e9,0x39bcff,0x072889],edge=[0x134bc7,0x1e9dff,0x0e2971];
 const neck=[0xe28420,0xffe784,0xae4530];
 shell(g,[[-.484,0,0,neck],[-.46,.105,.088,neck],[-.402,.087,.087,neck],[-.39,.156,.11,edge],
  [-.357,.222,.171,blue],[-.292,.302,.232,blue],[-.204,.366,.268,blue],[-.092,.393,.291,blue],
  [.047,.383,.278,blue],[.108,.36,.241,edge],[.129,.359,.241,blue],[.138,.357,.228,blue],[.135,0,0,edge]],22);
 g.ball(0,.146,.123,.329,.191,.065,glaze(0x08286c,0x135ba4,0x1c1854),16,7);
 for(const s of [-1,1]){
  const cx=s*.164,cz=-.096+s*.061;
  for(let i=0;i<5;i++){
   const a=i*T/5;
   spot(g,cx+.073*cos(a),.449-.049*s*cos(a),cz+.079*sin(a),.047,s<0?0xfafffb:0x8feffd)
  }
  spot(g,cx,.453,cz,.033,0xffb92b)
 }
 line(g,[[0,.19,-.46],[.008,.163,-.546],[-.056,.126,-.61],[-.111,.12,-.565],[-.038,.187,-.461]],.019,0x8f4824);
 g.tube([0,.197,.098],[.016,.118,.302],.019,.019,0xad3820);
 g.ball(0,.138,.194,.067,.073,.08,gold,9,6);
 g.patch(6,9,(u,v)=>[.015+v*.153+(u-.5)*.168,.126+.06*sin(7*v+u),.281+.398*v-.051*u,
   v<.19?0xfebc3a:v>.79?0x1fa4f9:mix(0x1066ed,0x70dbff,u)]);
 spot(g,-.14,.447,-.26,.04);turn(g,.294)
}
function clam(g){
 const pink=[0xffe3ec,0xfffdff,0x8b5b87];
 // A raised fluted fan with a distinct hinge and an iridescent bead.
 const edge=(u,v,underside)=>{
  const a=(u-.5)*2.92,r=.865-.054*cos(14*PI*u)+.122*sin(PI*u),wave=.5-.5*cos(14*PI*u);
  const x=sin(a)*r*v*.748,z=.423-r*v*cos(a);
  const h=.101+.273*v*(1-.35*v)+.065*wave*v+.047*sin(a*2);
  return [x,underside?h-.026-.18*sin(PI*v):h,z,
   underside?mix(pink[2],0xffc9bd,v):mix(mix(0xc57198,0xfffef9,.309+.682*wave),0xffeee3,clip(2.1*(v-.665)))]
 };
 for(const lower of [false,true])g.patch(42,9,(u,v)=>edge(u,v,lower));
 for(let j=1;j<=42;j++){
  const a=(j-1)/42,b=j/42;
  g.panel(edge(a,1,false).slice(0,3),edge(b,1,false).slice(0,3),edge(b,1,true).slice(0,3),edge(a,1,true).slice(0,3),0xfff6ef,0xdea4aa)
 }
 for(let i of [-1,1])g.ball(.124*i,.093,.414,.144,.08,.108,0xffcab2,8,4);
 g.ball(0,.343,.064,.262,.11,.246,0x9f647f,15,6);
 g.ball(0,.396,.054,.238,.207,.237,(x,y,z)=>mix(pearl(x,y,z),0x60bacf,clip(.264+.58*x+.211*z)),21,11);
 spot(g,-.089,.574,-.011,.045);
 turn(g,.16)
}
function jelly(g){
 const purple=[0x8926db,0xe17cff,0x461291];
 for(let j=-2;j<=2;j++){
  let x=j*.154,z=.053+.012*abs(j),s=1-.213*abs(j);
  const points=Array.from({length:10},(_,i)=>{
   const t=i/9;return [x+.069*sin(T*t+j*.633),.179+.056*cos(6*t-j),z+t*s*.516]
  });
  line(g,points,points.map((_,i)=>.067-.0045*i),j%2?0xab36e6:0x6926be,5);
  g.ball(...points[points.length-1],.047,.048,.059,0xee81fe,6,4)
 }
 shell(g,[[-.515,0,0,purple],[-.476,.175,.103,purple],[-.417,.298,.172,purple],
  [-.308,.397,.231,purple],[-.176,.445,.271,purple],[-.038,.47,.265,purple],[.045,.465,.242,purple],
  [.081,.444,.213,purple],[.104,0,0,purple]],20);
 const lilac=glaze(0xbc46ed,0xef9bff,0x68249f);
 for(let i=-3;i<=3;i++)g.ball(i*.131,.236,.072+.024*cos(i*2.1),.094,.13,.109,lilac,9,6);
 for(let s of [-1,1]){
  eye(g,.172*s,.434,-.104,.04);
  spot(g,s*.256,.406,-.063,.039,0xff93c9)
 }
 spot(g,-.139,.418,-.274,.056);spot(g,-.047,.42,-.327,.032);
 turn(g,-.202)
}
const shapes=[octopus,leafBoat,seahorse,bell,clam,jelly];
W.registerTokens('glassbay',['红章鱼','青叶舟','金海马','蓝风铃','白珍珠贝','紫水母'],(g,k)=>shapes[k](g));
})(window.WindSpace);
