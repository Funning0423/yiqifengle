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
const paper=paint(0xfffae6,0xfffef8,0x81809f),
 coral=paint(0xd74434,0xff9664,0x9c2e28),gold=paint(0xe3a33e,0xffed92,0x964919),
 sky=paint(0x427fb0,0x93c8dc,0x203967),mint=paint(0x26835d,0x9acf78,0x124e49),
 iris=paint(0x7158a9,0xb6a7e1,0x483461);
const stroke=(g,p,q,r,c)=>g.tube(p,q,r,r,c,8);
function dot(g,x,y,z,r,c=0xfff8e8){g.ball(x,y,z,r,r*.51,r,c,9,5)}


// Turned-in lip and a hollow tail. Keep two wide bands visible even on the low camera.
function wind(g){
 const strips=[[-.248,.003,.008,0x6c2e37],[-.304,.105,.084,0x732639],
  [-.342,.188,.152,0x9e2b30],[-.343,.207,.17,0xffaf80],[-.313,.211,.177],
  [-.271,.21,.18],[-.165,.20,.171],[-.151,.197,.168,0xffebce],
  [.009,.173,.139,0xfff6e0],[.023,.171,.137],[.187,.139,.117],
  [.199,.137,.115,0xfff5e2],[.293,.12,.101,0xfff4df],[.303,.12,.104],
  [.383,.107,.093],[.386,.087,.072,0x983334],[.332,.085,.062,0x742839]];
 g.patch(20,strips.length-1,(u,v,i,j)=>{
  const [x,d,h,c]=strips[j],b=sin(T*u),f=cos(T*u),w=smooth(v);
  const y=.198+b*h-(1-w)*.582*d*f;
  return [x+.342*(1-w)*f*d,y+.041*(1-w),f*d+.178*x-.035*sin(v*PI),c?mix(0x703343,c,.733+.225*b-.132*f):coral(-.14,b,f)]
 })
}

function chute(g){
 // Pressed fabric with three broad lobes, and just two suspension lines.
 for(const s of [-1,1])stroke(g,[s*.333,.162,-.083],[0,.15,.322],.037,0xa3bc5c);
 g.patch(28,16,(u,v)=>{
  const a=(u-.5)*PI,b=v*T,c=cos(a),x=sin(a),y=cos(b),z=sin(b);
  const seam=Math.pow(.5+.5*cos(x*3*PI),.64);
  return [.375*x,.181+c*y*(.123+.063*seam),-.054+c*(z*(.198+.052*seam)-.058)+.033*seam,mint(x*.64,c*y+c*seam*.25,c*z)]
 });
 g.ball(0,.157,.306,.12,.087,.092,0x42a253,16,8)
}

function glasses(g){
 // A short leather headband, a flex bridge, two warm amber lenses. The
 // headband and upper frame remain legible at the tiny goal size.
 stroke(g,[-.326,.139,-.069],[.326,.139,-.069],.102,0x995229);
 stroke(g,[-.116,.241,-.041],[.116,.241,-.041],.056,0xffb12d);
 for(const s of [-1,1]){
  const x=s*.206;
  g.ball(s*.388,.14,-.035,.065,.075,.104,0xd48830,12,7);
  g.patch(22,10,(u,t)=>{
   const a=T*u,b=sin(t*PI),n=cos(a)*b,d=sin(a)*b;
   return [x+.185*n,.142-.159*cos(t*PI),d*.221,gold(n,-cos(t*PI),d)]
  });
  g.ball(x,.237,-.022,.139,.077,.167,0x824427,18,10);
  g.ball(x,.251,-.025,.122,.084,.149,(u,v,w)=>mix(0x82482a,0xffca51,smooth(.33-.47*u+.34*v+.62*w)),18,10);
  g.ball(x-.052,.327,-.074,.052,.014,.028,0xfff9d2,10,6)
 }
}

function cap(g){
 for(const s of [-1,1]){
  g.ball(.232*s,.151,.148,.113,.131,.214,sky,18,9);
  g.ball(.249*s,.206,.163,.082,.118,.104,0x255f9d,14,7);
  dot(g,s*.247,.327,.16,.057,0x97e1f4)
 }
 g.ball(0,.181,-.073,.321,.245,.271,sky,24,12);
 g.ball(0,.325,.077,.272,.124,.093,0x21477a,18,8);
 g.ball(0,.354,.113,.261,.111,.063,0x9bd4dc,18,8)
}

function wing(g){
 // A single soft, fanned wing, folded around a rounded root.
 for(let k=2;k>=0;k--){
  const a=-.74+.425*k,u=cos(a),v=sin(a),r=.392-.047*k;
  g.patch(15,11,(f,t)=>{
   const q=T*f,h=sin(q),l=cos(q),b=sin(t*PI)**.548,w=(.133-.026*k)*b*l,d=r*(2*t-.32);
   return [-.225+u*d-v*w,.147+.127*b*h-.014*k+.079*t*t,.126+v*d+u*w,paper(-v*l+t-.5,h,u*l-.167)]
  });
 }
 g.ball(-.19,.166,.132,.176,.157,.166,paper,18,9)
}

function toy(g){
 // A folded pinwheel: four simple broad sails and one round pin.
 for(let k=0;k<4;k++){
  const a=PI*.5*k+.21,c=cos(a),s=sin(a);
  g.patch(12,10,(u,v)=>{
   const q=T*u,r=Math.pow(sin(PI*v),.47),h=cos(q),l=sin(q);
   const x=.039+.362*v,z=(.147*v+.052)*h*r+.103*v;
   const y=.134+.063*l*r+.037*h*r+.093*v*v;
   return [c*x-s*z,y,s*x+c*z,iris(-s*h+c*(v-.45),.74*l-.22*h,c*h+s*(v-.45))]
  })
 }
 g.ball(0,.226,0,.096,.073,.096,gold,16,9)
}
const set=[wind,chute,glasses,cap,wing,toy];
W.registerTokens('airfield',['风向袋','绿降落伞','飞行镜','蓝飞行帽','小白翼','紫风车'],(g,k)=>set[k](g));
})(window.WindSpace);
