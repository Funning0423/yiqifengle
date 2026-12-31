/* Wind and water. Small rounded silhouettes, also used in the tally.
   Local Y is thickness. +Z points toward the player on the open lawn. */
(function(W){
'use strict';
const {PI,sin,cos,abs,sqrt,max,min}=Math,{mix,smooth,clip}=W,T=PI*2;
function paint(base,sun,shadow){
 return (x,y,z)=>{
  const n=-.51*x+.673*y-.523*z;
  return mix(mix(shadow,base,smooth(.663+.924*n)),sun,.916*smooth((n-.352)*1.43))
 }
}
const paper=paint(0xfffae3,0xffffff,0x9292aa),
 coral=paint(0xdc5039,0xff9977,0x932c24),gold=paint(0xe8a741,0xffda7e,0x9c5423),
 sky=paint(0x1e66bd,0x91d0e8,0x143973),mint=paint(0x3a9044,0xb8d36a,0x1a6541),
 iris=paint(0x8268a4,0xebbfeb,0x583573);
const stroke=(g,p,q,r,c)=>g.tube(p,q,r,r,c,8);
function dot(g,x,y,z,r,c=0xfff8e8){g.ball(x,y,z,r,r*.51,r,c,9,5)}


function trout(g){
 // Rounded red trout, lenticular dark eye, and one soft fork in the tail.
 for(const s of [-1,1]){
  g.patch(12,8,(u,t)=>{
   const q=T*u,l=cos(q),h=sin(q),r=sin(PI*t)**.56;
   return [.115+t*.265,.164+.064*h*r,s*(.159*t+.104*l*r),coral(t,h,s*l)]
  })
 }
 g.ball(-.094,.15,0,.298,.182,.221,coral,24,12);
 dot(g,-.207,.324,.054,.051,0x42243a);
 dot(g,-.217,.35,.04,.017)
}

function leaf(g){
 // Two blades on one short stem keep this distinct from the teardrop.
 for(const s of [-1,1]){
  const a=s>0?.672:-.841,X=sin(a),Z=-cos(a),l=s>0?.511:.435;
  g.patch(19,14,(u,t)=>{
   const q=T*u,b=sin(t*PI),w=cos(q)*b**.655,r=.169*w,v=l*t;
   const Y=sin(q),y=.125+.103*b*Y+.052*w*w+.082*t*t;
   return [X*v-Z*r-.034,y,.114+Z*v+X*r,mint(-Z*w,b*Y-.19*w,X*w)]
  });
 }
 stroke(g,[-.034,.129,.092],[.015,.149,.261],.038,0x6b9e42);
 g.ball(.016,.15,.258,.039,.038,.038,0x649b42)
}

function acorn(g){
 g.patch(22,12,(u,t)=>{
  const a=T*u,x=cos(a),y=sin(a),d=sin(t*PI)**.679;
  return [.294*x*d*(1.22-.52*t),.194+.196*y*d,-.319+t*.717,gold(x,y,(t-.5)*1.33)]
 });
 g.ball(0,.211,-.178,.329,.242,.149,0x975125,24,11);
 stroke(g,[.015,.23,-.231],[.066,.232,-.397],.047,0x764323)
}

function drop(g){
 g.patch(23,18,(u,t)=>{
  const a=u*T,w=sin(PI*t)**.81*(.536+.881*t),x=cos(a),y=sin(a);
  return [.331*w*x,.236+.226*w*y,.793*t-.394,sky(x,y,(t-.55)*2)]
 });
 dot(g,-.117,.413,.106,.064);
 dot(g,-.109,.391,-.009,.027)
}

function feather(g){
 for(const s of [-1,1]){
  g.patch(18,13,(u,t)=>{
   const q=u*T,h=sin(q),w=.118*sin(t*PI)**.72*(1+.1*s),d=(cos(q)+.84)*w;
   const v=.363*(1-2*t);
   return [-v*.548-d*.856*s,.139+abs(d)*.19+.082*h+.032*t,v-d*.519*s,paper(-cos(q)*s,h-.14,-s*cos(q)*.4)]
  })
 }
 stroke(g,[-.24,.184,.44],[.118,.222,-.23],.021,0xf6c06e)
}

function violet(g){
 for(let j=0;j<4;j++){
  const a=PI*(j*.5+.25),c=cos(a),s=sin(a);
  g.patch(15,11,(u,t)=>{
   const p=u*T,r=sin(PI*t)**.53,h=sin(p),v=cos(p)*r;
   const d=.035+.37*t;
   return [c*d-.151*v*s,.126+.118*h*r+.061*t*t,s*d+.151*v*c,iris(-s*v+c*(2*t-1),h,c*v+s*(2*t-1))]
  })
 }
 g.ball(0,.21,0,.101,.071,.101,0xffde74,16,8)
}
const set=[trout,leaf,acorn,drop,feather,violet];
W.registerTokens('millrace',['红鳟鱼','绿叶','橡果','溪水珠','白羽','紫花'],(g,k)=>set[k](g));
})(window.WindSpace);
