/* The playhouse props are objects first. A hinged wing and a felt hat
   reappear on the little actors, and the same brass star hangs above. */
(function(W){
'use strict';
const {PI,cos,sin,hypot,max,pow,abs}=Math,T=2*PI;
const {smooth,tint,mix}=W;
const ink=0x3f2940,wood=0x803828,brass=0xf5ba4d,red=0xbe392f,ivory=0xffedca;
const paint=(a,b,c)=>(x,y,z)=>{
 const l=(-.427*x+.762*y-.487*z)/(hypot(x,y,z)||1);
 return mix(mix(a,b,smooth(.456+.918*l)),c,smooth((l-.35)*1.416))
};
const gold=paint(0xbc641d,0xf6ae29,0xffe08c);


function star(g){
 const rim=[[0,.042,0x9d4824],[.885,.004,0xb86127],[1,.077,0xe68c16],[.964,.127,0xffc433],[.89,.147,0xffdf7e],[.682,.172,0xf9af18],[.038,.211,0xffdd6a]];
 g.patch(40,6,(u,v,i,j)=>{
  const k=Math.floor(i/4),s=i/4-k;
  const point=n=>{const a=PI*.2*n,r=n%2?.21:.397;return [r*sin(a),-r*cos(a)]};
  const a=point(k),b=point(k+1),c=point(k-1);
  const side=s===0?.916:1-s;
  const x=a[0]*side+b[0]*(s||.042)+c[0]*(s?0:.042);
  const z=a[1]*side+b[1]*(s||.042)+c[1]*(s?0:.042);
  const [r,h,m]=rim[j];
  return [x*r,h+(j>3?.057:0)*(1-r)*(.885+.115*cos(5*T*u)),z*r,tint(m,1-.286*x-.144*z)]
 });
 g.ball(0,.202,0,.135,.121,.135,paint(0xe89217,0xffdb55,0xfff6b0),16,8)
}
function snare(g){
 const dark=0x9e262d,cherry=0xe54940,coral=0xff8154;
 const first=g.positions.length;
 g.turned(0,.002,.031,[[0,0,wood],[.339,0,wood],[.367,.037,dark],[.372,.071,cherry],[.36,.129,red],[.36,.217,red],
 [.368,.224,0xffc677],[.363,.253,wood],[.353,.282,red],[.339,.315,coral],[.295,.311,cherry],[.273,.286,dark],[.265,.278,0xffbe7c],[0,.279,0xffe7ac]],32);
 for(let i=0;i<9;i++){
  const point=(a,h)=>[.36*cos(a),h,.031+.36*sin(a)];
  g.tube(point(i*T/9,.086),point((i+.5)*T/9,.231),.013,.011,ivory,6);
  g.tube(point((i+.5)*T/9,.231),point((i+1)*T/9,.086),.011,.013,ivory,6)
 }
 for(const d of [-1,1]){
  const h=.338;
  const x=.126+.088*d,z=-.123+.056*d;
  g.tube([-.178+.056*d,h,.219+.026*d],[x,h,z],.021,.023,wood,10);
  g.ball(x,h,z,.061,.058,.061,paint(0x8c3431,0xd44931,0xff8b52),12,6)
 }
 // Set the drum at an angle; leave the upper surface visible.
 let low=1,lo=1;
 for(let i=first;i<g.positions.length;i+=3){
  const y=g.positions[i+1]-.156,z=g.positions[i+2]-.031;
  const y1=.773*y+.634*z,z1=.773*z-.634*y;
  g.positions[i+1]=y1;g.positions[i+2]=z1;low=Math.min(low,y1);lo=Math.min(lo,z1)
 }
 for(let i=first;i<g.positions.length;i+=3){
  g.positions[i+1]=(g.positions[i+1]-low)*.849;
  g.positions[i+2]=(g.positions[i+2]-lo)*.97-.381
 }
}
function wing(g){
 const hingeShade=paint(0x80523a,0xce8961,0xf2bd7a);
 g.ball(.047,.262,.052,.166,.048,.107,hingeShade,16,8);
 g.ball(-.052,.318,.052,.034,.017,.034,0x9e4135,10,5)
}
function bird(g,jointed=false){
 // Side-on oak rocker with a tiny wooden pivot.
 const beech=paint(0xac8061,0xf4e2c2,0xfffdf2);
 g.patch(20,7,(u,v)=>{
  const t=(u-.5)*1.992;
  const b=T*v,r=.415+.036*cos(b);
  return [r*sin(t),.064+.054*sin(b),-.105+r*cos(t),tint(0xb15b33,.907+.156*sin(b))]
 });
 g.tube([-.058,.09,.154],[-.089,.108,.322],.052,.036,wood,8);
 g.tube([.108,.092,.122],[.124,.111,.304],.047,.032,wood,8);
 for(let j=0;j<2;j++){
  const z=.087-.153*j;
  g.tube([.123,.126,.033],[.349,.141,z],.062,.056,0xf6e7c5,12);
  g.ball(.349,.139,z,.051,.068,.066,beech,12,7)
 }
 g.ball(.019,.137,.039,.248,.135,.191,beech,21,11);
 g.ball(-.163,.149,-.118,.165,.134,.165,beech,15,8);
 g.tube([-.266,.151,-.136],[-.398,.145,-.084],.061,.004,0xe69032,11);
 g.ball(-.202,.281,-.142,.029,.026,.029,ink,9,5);
 g.ball(-.211,.302,-.151,.009,.007,.009,ivory,7,4);
 if(!jointed)wing(g)
}
function hat(g){
 const pine=0x174544,green=0x438460,lime=0x76ad6a;
 // The crown leans into a narrow brim. Its upper ellipse is readable
 // both in the prop rack and when it is worn by the boatman.
 g.turned(0,.003,.117,[[.007,0,ink],[.325,.014,pine,.177],[.39,.06,pine,.211],
 [.396,.098,green,.215],[.375,.125,lime,.206],[.302,.112,green,.174],[.038,.086,pine]],25);
 g.patch(28,8,(u,v,i,j)=>{
  const a=T*u,x=cos(a),z=sin(a),[w,h,d,c]=[
   [.239,.061,.165,pine],[.234,.145,.162,green],[.243,.16,.168,0xffdb82],
   [.233,.223,.157,0xcb7636],[.216,.241,.154,green],[.243,.349,.177,green],[.248,.386,.193,lime],
   [.219,.414,.164,0x368565],[0,.422,0,0x61a979]
  ][j];
  return [x*w,h+.058*z,-.689*h+.072+z*d,tint(c,.975-.172*x-.087*z)]
 });
 g.ball(-.148,.24,.028,.046,.055,.042,gold,12,5)
}
function wings(g){
 const violet=paint(0x56294f,0x974d94,0xd493ce);
 for(const d of [-1,1]){
  const point=(a,q)=>{
   const c=cos(a),s=sin(a),e=pow(max(0,.83*c-.558*s),6);
   const rx=.16+.088*c+.031*s,rz=.052+.069*s-.04*c;
   const x=rx+q*(.105*c+.096*e-.014),z=rz+q*(.092*s-.173*e-.031);
   return [d*x,.195-.174*x-.061*q+.037*s,z]
  };
  g.patch(28,7,(u,v,i,j)=>{
   const a=T*u,t=[0,.094,.296,.947,1,1,0,0][j];
   const [x,h,z]=point(a,t);
   const c=j<2?brass:j===4||j===5?ink:violet(x,-.473*cos(a)+.529,sin(a));
   return [x,h-[.028,.003,0,.014,.037,.103,.091,.028][j],z,c]
  })
 }
 g.ball(0,.116,.018,.066,.113,.097,gold,12,7)
}
function moon(g){
 // A real cut-out. The tips meet at both ends of a concave inner arc.
 const night=paint(0x243765,0x517fbc,0x87b5ef);
 g.patch(29,16,(u,v)=>{
  const a=.936+u*(T-1.872),b=T*v;
  const X=.391*cos(a),Z=.391*sin(a),wa=.181*pow(max(0,sin(u*PI)),.858);
  const z=Z*(1-.117*(1+cos(b))),x=X+.97*wa*(1+cos(b))+.04;
  const h=.133+.1322*sin(b)*sin(u*PI);
  const Y=.772*x-.636*z,D=.636*x+.772*z;
  return [Y,h,D,night(.827*cos(b),sin(b),.05+.837*Z)]
 });
 g.ball(-.171,.246,-.114,.038,.03,.04,gold,12,6);
}
const pieces=[star,snare,bird,hat,wings,moon];
W.playhouseBird=Object.freeze({body:g=>bird(g,true),wing,star,hat,pin:[-.052,.318,.052]});
W.registerTokens('playhouse',['星灯','小圆鼓','木鸟','绿礼帽','蝶面具','蓝弯月'],(g,k)=>pieces[k](g));
})(window.WindSpace);
