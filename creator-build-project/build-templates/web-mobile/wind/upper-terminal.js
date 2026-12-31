/* Summit stop, in the stationary car's frame. The two running lines meet
 * waylands.js at x=-3.75. The footboard and pulley use the carrier's own
 * progress and door command. No camera, extra clocks or interaction layer. */
(function(W){
'use strict';
const {PI,sin,cos,atan,hypot,max,min,abs}=Math,T=PI*2;
const {tint,mix,smooth,clip,Shape}=W;
const both=[-1,1],honey=0xe3ac6e,pine=0xffd798,oak=0x955937,wood=0xb37949;
const tea=0x3d796f,jade=0x699883,leaf=0x4f8064,newLeaf=0x93b965,cream=0xffebbe;
const umber=0x643f30,iron=0x314d51,shadow=0x284a48,brass=0xd8994e,light=0xffe199;
const slat=0xd89a60,slate=0x6c8074,stone=0xb9b097,rust=0xb96441;
const rod=(g,a,b,r,c,n=9)=>g.tube(a,b,r,r,c,n);
function rounded(g,x,y,z,u,v,w,r,c){
 const rows=[[0,.033,oak],[.025,0,c],[v-.024,0,c],[v,.024,tint(c,1.075)]];
 const k=g.positions.length/3,N=24;
 for(let j=0;j<rows.length;j++){
  const [h,inset,col]=rows[j];
  for(let i=0;i<N;i++){
   const q=Math.floor(i/6),a=(q+i%6/5)*PI*.5;
   const A=x+(q===0||q===3?1:-1)*(u*.5-r),B=z+(q<2?1:-1)*(w*.5-r);
   g.v(A+cos(a)*(r-inset),y+h,B+sin(a)*(r-inset),tint(col,.941+.061*sin(a)-.091*cos(a)))
  }
  const b=k+N*j;
  if(j)for(let i=0;i<N;i++){const l=(i+1)%N;g.quad(b-N+i,b-N+l,b+l,b+i)}
 }
 for(const j of [0,rows.length-1]){
  const a=g.v(x,y+rows[j][0],z,rows[j][2]),b=k+N*j;
  for(let i=0;i<N;i++)g.indices.push(a,b+i,b+(i+1)%N)
 }
}
function floorboards(g,x0,x1,z0,z1,y,n){
 // One level load surface, including at the mouth of the transfer plate.
 // Return the thickness at each edge to meet the timber beams below.
 for(let i=0;i<n;i++){
  const a=z0+(z1-z0)*i/n,b=z0+(z1-z0)*(i+1)/n;
  const maple=mix(slat,pine,.24+.113*sin(4.172*i+.61*x0));
  const bottom=y-.138;
  g.panel([x0,bottom,a],[x1,bottom,a],[x1,bottom,b],[x0,bottom,b],oak);
  for(const x of [x0,x1])g.panel([x,bottom,a],[x,bottom,b],[x,y,b],[x,y,a],oak,wood);
  for(const z of [a,b])g.panel([x0,bottom,z],[x1,bottom,z],[x1,y,z],[x0,y,z],oak,wood);
  const h=.012;
  g.panel([x0,y,a],[x1,y,a],[x1,y,a+h],[x0,y,a+h],tint(maple,.86),maple);
  g.panel([x0,y,a+h],[x1,y,a+h],[x1,y,b],[x0,y,b],maple,tint(maple,1.043))
 }
}
function landing(part,y,lip){
 const g=part('山巅站 · 落脚的木踏台');
 // Two slender longitudinal walks meet on the landward side, beyond the
 // nose of the car. Never span the open route under the passenger cabin.
 floorboards(g,-2.377,4.478,1.24,2.857,y,8);
 floorboards(g,-1.369,4.478,-2.384,-1.327,y,5);
 floorboards(g,2.512,4.478,-1.327,1.24,y,12);
 floorboards(g,.989,4.478,-4.373,-2.384,y,9);
 for(const z of [1.361,2.704])g.box(1.051,y-.23,z,6.856,.21,.176,oak);
 for(const z of [-1.436,-2.23])g.box(1.554,y-.232,z,5.85,.224,.178,oak);
 for(const x of [2.624,4.326])g.box(x,y-.231,-.03,.189,.218,2.621,wood);
 for(const z of [-2.537,-4.226])g.box(2.74,y-.225,z,3.481,.214,.201,oak);
 // Cedar fascia and an exposed tight-grain row. No tall barrier on the
 // side from which the player's camera sees the traveller.
 g.box(1.05,y-.185,2.848,6.86,.255,.087,wood);
 g.box(1.05,y-.087,2.89,6.863,.042,.039,pine);
 for(const x of [-2.16,-.95,.33,1.61,2.89,4.196])
  g.ball(x,y-.195,2.899,.032,.032,.015,brass,8,4);
 for(const f of both){
  g.box(.646*f,y-.044,1.316,.106,.082,.153,f<0?iron:tea);
  g.box(.646*f,y+.012,1.444,.029,.023,.358,honey)
 }
 const plate=part('山巅站 · 接驳伸缩踏板',false,(n,t,s,d,doors=0)=>{
  const a=smooth(clip(doors)/.208);
  n.active=a>0;
  n.setPosition(0,y,1.24);n.setScale(1,1,max(.0001,a)*(1.24-lip))
 });
 plate.box(0,-.036,-.5,1.142,.072,1,wood);
 plate.box(0,-.037,-.954,1.146,.066,.084,brass);
 for(const x of [-.519,.519])plate.box(x,-.053,-.497,.067,.029,.993,iron)
}
function piles(g,y){
 for(const [x,z,h] of [[-2.104,1.986,3.514],[.619,1.986,3.204],[3.854,1.986,3.57],
  [-1.112,-1.852,3.677],[1.322,-1.852,3.389],[3.965,-1.852,3.756],
  [1.291,-3.772,3.477],[4.177,-3.772,3.693]]){
  const back=z<0,w=z<-3?1.276:back?.911:1.451;
  g.box(x,y-.36,z,.266,.194,w,umber);
  for(const f of both){
   const Z=z+w*.356*f;
   g.box(x,y-(h+.336)*.5,Z,.213,h-.336,.203,oak);
   g.box(x,y-.535,Z,.236,.162,.224,tea);
   g.box(x,y-h+.188,Z,.261,.293,.253,iron);
   g.box(x,y-h+.277,Z,.267,.044,.268,brass)
  }
  for(const f of both){
   const reach=f*(x>3||x< -1.8?.51:.734);
   if(x< -1&&f<0||x>3&&f>0)continue;
   rod(g,[x,y-1.343,z],[x+reach,y-.318,z],.097,wood,8)
  }
  rounded(g,x,y-h-.419,z,.638,.556,w+.098,.088,slate);
  rounded(g,x,y-h+.093,z,.657,.139,w+.141,.075,stone)
 }
 for(const [x0,x1,z] of [[-2.104,.619,1.986],[.619,3.854,1.986],[-1.112,1.322,-1.852],[1.322,3.965,-1.852]]){
  rod(g,[x0,y-.742,z],[x1,y-2.669,z],.075,wood);
  rod(g,[x0,y-2.669,z+.176],[x1,y-.742,z+.176],.075,oak)
 }
}
// The straight cable meets a return sheave in its own inclined plane.
// A separate gold guide ends in the saddle. The two running wheels never
// meet the winding gear, which starts well past the final carriage nose.
function haul(part,y,slope){
 const g=part('山巅站 · 承索与终端叉架');
 const X=3.22,Y=X*slope-.026,Z=-.871,R=.871;
 const a=atan(slope),c=cos(a),s=sin(a),world=(x,h,z)=>[X+c*x-s*h,Y+s*x+c*h,Z+z];
 const wire=(x,z,d)=>[x,x*slope+d,z];
 for(const z of [0,-R*2])rod(g,wire(-3.75,z,-.026),wire(X,z,-.026),.051,0x253b47,12);
 rod(g,wire(-3.75,0,.044),wire(2.947,0,.044),.015,0xe8b759,10);
 g.patch(46,12,(u,v)=>{
  const r=R+.051*cos(v*T),phi=u*PI;
  return [...world(r*sin(phi),.051*sin(v*T),r*cos(phi)),tint(0x253b47,.893+.19*sin(v*T))]
 });
 const H=Y-y;
 for(const d of both){
  const q=Z+d*.403;
  g.box(X,y+.093,q,.326,.186,.316,iron);
  g.box(X,y+.204,q,.281,.061,.253,brass);
  rod(g,[X,y+.221,q],[X,Y-.412,q],.106,tea,12);
  rod(g,[X,y+.271*H,q],[X+.598*d,Y-.394,q],.053,jade,8);
  rod(g,[X,Y-.643,q],[X,Y-1.551,Z-.403*d],.037,iron,8);
  g.box(X,Y-.416,q,1.427,.136,.153,iron)
 }
 g.box(X,Y-.348,Z,.244,.135,2.093,tea);
 g.box(X,Y-.281,Z,.269,.037,2.14,jade);
 rod(g,world(0,-.462,0),world(0,.162,0),.097,iron,15);
 g.ball(...world(0,.166,0),.127,.066,.127,brass,14,7);
 // A formed saddle supports the stationary guide at the end of the run.
 rod(g,wire(2.91,0,-.107),[X,Y-.371,0],.047,iron,9);
 g.box(2.923,2.923*slope-.123,0,.191,.081,.207,iron);
 for(const f of both){
  g.box(2.919,2.919*slope-.018,.077*f,.177,.169,.036,tea);
  g.ball(2.919,2.919*slope+.055,.064*f,.071,.034,.049,brass,9,4)
 }
 const wheel=part('山巅站 · 卷索回转轮',false,(n,t,speed,d)=>{
  const yaw=d/(R-.051),h=sin(yaw*.5),k=cos(yaw*.5),u=sin(a*.5),v=cos(a*.5);
  n.setPosition(X,Y,Z);
  if(n.setRotation)n.setRotation(-u*h,v*h,u*k,v*k);
  else n.setRotationFromEuler(0,yaw*180/PI,a*180/PI)
 });
 wheel.turned(0,0,0,[[.695,-.082,shadow],[.822,-.082,iron],[.843,-.069,brass],
  [.843,-.055,honey],[.816,-.034,iron],[.816,.034,iron],[.843,.055,brass],
  [.843,.069,honey],[.817,.082,jade],[.687,.082,tea],[.683,.051,iron],[.695,-.082,shadow]],56);
 for(let i=0;i<7;i++){
  const b=T*i/7;
  rod(wheel,[.117*cos(b),0,.117*sin(b)],[.716*cos(b),0,.716*sin(b)],.048,jade,9)
 }
 wheel.turned(0,0,0,[[.103,-.124,iron],[.174,-.126,brass],[.212,-.064,tea],[.201,.082,jade],
  [.178,.126,brass],[.105,.126,honey],[.103,-.124,iron]],18)
}
function daisies(g,x,y,z,count){
 // Low flower boxes sit outside the outline of the centre doors.
 rounded(g,x,y,z,.829,.197,.337,.063,tea);
 rounded(g,x,y+.16,z,.876,.073,.371,.066,jade);
 g.box(x,y+.23,z,.751,.026,.266,umber);
 for(let i=0;i<count;i++){
  const a=i*2.319,u=x+.365*(2*i/(count-1)-1),h=y+.373+.055*cos(a),d=z+.064*sin(a);
  rod(g,[u,y+.221,z],[u+.031,h,d],.012,leaf,5);
  g.ball(u-.042,y+.276,d,.086,.053,.062,i%2?newLeaf:leaf,7,4);
  if(i%3===1)continue;
  for(let j=0;j<5;j++){
   const b=T*j/5+.049*i;
   g.ball(u+.031+.049*cos(b),h+.039*sin(b),d,
    .036,.029,.022,i%3?cream:0xfff7dc,5,3)
  }
  g.ball(u+.031,h,d+.019,.032,.029,.019,0xeeb643,6,3)
 }
}
function lodge(part,y){
 const g=part('山巅站 · 小小的寄存处');
 const x=1.934,z=-2.645,w=.929,H=y+1.608;
 // Open service window. The far partition, the sill and both shutters
 // are separate pieces; daylight enters from the side of the counter.
 g.box(x,y+.813,z-1.411,2*w,1.626,.108,cream);
 g.box(x,y+.364,z,2*w,.728,.129,cream);
 for(const f of both){
  g.box(x+f*(w-.059),y+.807,z-.684,.118,1.614,1.378,0xe8c396);
  g.box(x+f*(w-.133),y+.818,z+.038,.187,1.637,.158,wood);
  g.box(x+f*(w-.14),y+.244,z+.039,.231,.471,.205,oak);
  g.box(x+f*(w-.281),y+1.079,z+.048,.116,.728,.163,jade);
  for(let j=0;j<4;j++)g.box(x+f*(w-.281),y+.826+j*.137,z+.137,.108,.033,.036,tea)
 }
 g.box(x,y+.774,z+.012,1.786,.094,.512,honey);
 g.box(x,y+1.499,z,1.78,.144,.198,wood);
 g.box(x,y+.952,z-1.083,1.538,.067,.464,oak);
 for(let j=0;j<3;j++){
  const u=x+(j-1)*.441;
  rounded(g,u,y+.985,z-1.064,.401,.218+.042*(j%2),.341,.06,j===1?tea:honey);
  g.box(u,y+1.101,z-.887,.041,.217,.011,cream)
 }
 // A narrow gable over the rear booth only, clear of the return line.
 for(const f of both){
  const k=g.v(x,H+.565,z,cream);
  g.v(x+f*w,H-.036,z,cream);g.v(x,H-.036,z,0xf3c991);g.indices.push(k,k+1,k+2);
  const slab=(end,u,d)=>[x+f*u*1.102,H+.588-.737*u+.074*u*u+d,z+.239-1.934*end];
  g.patch(12,1,(u,v)=>[...slab(v,u,0),tint(tea,1.03-.096*f-.041*u)]);
  g.patch(12,1,(u,v)=>[...slab(v,u,-.09),oak]);
  for(const end of [0,1]){
   g.patch(12,1,(u,v)=>[...slab(end,u,-.093*v),v?wood:honey])
  }
  for(let j=1;j<=7;j++)rod(g,slab(0,j/7,.006),slab(1,j/7,.006),.018,jade,7);
  g.panel(slab(0,1,-.09),slab(1,1,-.09),slab(1,1,0),slab(0,1,0),oak,honey)
 }
 rod(g,[x,H+.588,z+.28],[x,H+.588,z-1.729],.054,tea,12);
 // The original round station lamp and a small flower box warm the sill.
 g.turned(x,H+.227,z+.042,[[.167,0,wood],[.131,.074,cream],[.084,.147,wood]],12);
 g.ball(x,H+.237,z+.14,.103,.098,.062,light,11,6);
 daisies(g,x-.251,y+.82,z+.067,7);
 for(const u of [-1.292,-.246,.791]){
  g.box(u,y+.319,-2.291,.091,.642,.091,tea);
  g.box(u,y+.65,-2.291,.111,.062,.115,honey)
 }
 for(const h of [.22,.603])rod(g,[-1.318,y+h,-2.291],[.881,y+h,-2.291],.026,wood)
}
function luggage(part,p,y,drop){
 const g=part('山巅站 · 手信小木案'),[x,h,z]=drop;
 // The carrier transform stays at makeLading's attachment, but the seven
 // objects do not all begin at local y=0. Fit the rest to the actual sole.
 const bottom=({ticket:.082,drop:.017,ribbon:.021,knot:.021,pane:.042})[p.gift]||0;
 const surface=h+bottom*.621;
 for(const f of both)for(const b of both)
  g.box(x+.374*f,(surface-.087+y)*.5,z+.228*b,.089,surface-.087-y,.089,tea);
 rounded(g,x,surface-.096,z,.964,.096,.691,.088,honey);
 rounded(g,x,y+.123,z,.872,.084,.558,.072,wood);
 if(p.gift==='ticket'){
  for(const f of both)g.box(x,surface+.012,z+.047*f,.621,.033,.026,wood)
 }
 if(p.gift==='knot'){
  const peg=part('山巅站 · 花结挂钩');
  const a=[x,h+.558,z-.266],b=[x,h+.558,z+.061],c=[x,h+.359*.621,z+.061];
  rod(peg,[x,surface,z-.266],a,.028,tea);rod(peg,a,b,.023,brass);
  rod(peg,b,c,.013,honey);rod(peg,c,[x,c[1],z+.196*.621],.013,brass)
 }
 daisies(g,-1.897,y,2.488,7);
 // This low post lights the end of the platform, never the doorway.
 const u=3.979,d=2.42;
 g.turned(u,y,d,[[.173,0,iron],[.163,.128,tea],[.091,.187,brass],[.061,1.367,tea],
  [.126,1.43,iron],[.186,1.477,brass],[.178,1.533,honey],[.164,1.759,cream],
  [.248,1.79,tea],[.232,1.846,jade],[.029,1.965,tea],[0,2.007,brass]],16);
 for(const f of both)rod(g,[u+f*.168,y+1.48,d],[u+f*.16,y+1.793,d],.014,iron,7);
 const shade=part('山巅站 · 接触阴影',true);
 shade.fade(x,y+.004,z,.736,.416,umber,.342,18);
 shade.fade(u,y+.004,d,.366,.252,umber,.304,16);
 shade.fade(-1.897,y+.004,2.488,.533,.213,umber,.281,14)
}
W.hillStop=function(p,ride){
 const parts=[],y=ride.floorY,slope=p.grade*.139,lip=ride.lip??1.115;
 const part=(name,transparent=false,run=null)=>{
  const g=new Shape();g.name=name;g.transparent=transparent;
  if(run)g.run=run;
  parts.push(g);return g
 };
 ride.setLineGrade?.(slope);
 const platform=[0,y,1.24],drop=[1.59,-2.86,1.97];
 landing(part,y,lip);
 piles(part('山巅站 · 山坡木构与石脚'),y);
 haul(part,y,slope);lodge(part,y);luggage(part,p,y,drop);
 return {parts,drop,platform}
};
})(window.WindSpace);
