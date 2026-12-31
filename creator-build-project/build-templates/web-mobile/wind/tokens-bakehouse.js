/* The bread board. The crescent, slice and plait keep their own outline
   and value, from the warm centre of the table to the small goal counter. */
(function(W){
'use strict';
const {PI,sin,cos,sqrt,hypot,pow,max,abs}=Math,T=2*PI;
const {mix,tint,smooth}=W;
function finish(low,mid,high,shine=0){
 return (x,y,z)=>{
  const l=(-.49*x+.763*y-.422*z)/(hypot(x,y,z)||1);
  const base=mix(low,mid,smooth(.53+.89*l));
  return mix(mix(base,high,smooth((l-.32)*1.45)),0xfff8dc,shine*pow(max(0,l),24))
 }
}
const butter=finish(0x914021,0xda802f,0xffcf73),
 berry=finish(0x762537,0xc83943,0xf77a67,.19),
 leaf=finish(0x255341,0x468353,0x98bb61),
 yolk=finish(0xb45925,0xed962a,0xffd15d,.11),
 blue=finish(0x1e395a,0x376da3,0x84b7d4,.46),
 chestnut=finish(0x592d29,0xa94a2e,0xe99750,.11);

// A single curve from horn to horn. Four tucked seams step into the
// dough, with a thin lip of the lighter pastry just above each fold.
function croissant(g){
 const half=[[0,.174,1],[.09,.172,1],[.169,.157,1],[.22,.145,1.06],
  [.243,.121,.72],[.265,.131,.93],[.31,.135,1],[.402,.126,1],
  [.482,.11,1.08],[.506,.088,.73],[.538,.097,.98],[.608,.094,1],
  [.709,.078,1],[.79,.061,.98],[.883,.04,1],[.97,.02,.97],[1,0,.86]];
 const profile=half.slice(1).reverse().map(([t,w,c])=>[-t,w,c]).concat(half);
 g.patch(18,profile.length-1,(u,v,i,j)=>{
  const [t,r,f]=profile[j],a=2.322*t,b=T*u,x=sin(a),z=-cos(a),k=cos(b),h=sin(b);
  const light=butter(x*k+.28*t,h,z*k);
  return [x*(.3+r*k),.065+.556*r+.89*r*h,.255*z+z*r*k,tint(light,f)]
 })
}

function strawberry(g){
 const rows=[[-.266,0,0],[-.25,.143,.091],[-.211,.243,.151],
  [-.15,.306,.192],[-.065,.323,.208],[.035,.305,.196],
  [.142,.258,.171],[.237,.19,.137],[.313,.114,.086],[.361,.051,.044],[.373,0,0]];
 g.patch(28,rows.length-1,(u,v,i,j)=>{
  const [z,w,h]=rows[j],x=cos(T*u),y=sin(T*u);
  return [x*w,.214+y*h,z,berry(x,y,(z-.015)*2.86)]
 });
 // Each pip is seated in the same cross section as the surrounding flesh.
 for(const [j,pips] of [[4,[-.59,0,.59]],[5,[-.32,.32]],[6,[-.59,0,.59]],[7,[0]]]){
  const [z,w,h]=rows[j];
  for(const k of pips)g.ball(k*w,.211+h*sqrt(1-k*k),z,.015,.012,.024,0xffd08a,7,4)
 }
 for(const a of [-2.94,-2.18,-1.57,-.96,-.2]){
  const x=cos(a),z=sin(a),length=abs(x)>.94?.23:.182;
  g.patch(8,6,(u,v)=>{
   const s=sin(PI*u),k=cos(v*T),b=sin(v*T),w=.069*k*s;
   return [x*u*length-z*w,.386+.036*s+.022*b*s-.024*u,-.18+z*u*length+x*w,
    leaf(-z*k,.45+b,x*k-.4*u)]
  })
 }
 g.ball(0,.396,-.195,.051,.049,.052,leaf,10,6)
}

// A rounded crown, two shoulders and a square heel. The crust rolls
// around the cut face without adding a second topping or a label.
function toast(g){
 const side=[[0,-.371],[.121,-.366],[.227,-.347],[.305,-.309],[.351,-.253],
  [.365,-.188],[.355,-.139],[.325,-.105],[.294,-.089],[.289,-.065],
  [.29,.277],[.283,.317],[.26,.343],[.219,.352]];
 const rim=side.concat(side.slice(1).reverse().map(([x,z])=>[-x,z]));
 const rows=[[0,0,0x753629],[.925,0,0x843e2b],[.991,.026,0xa44d27],
  [1,.061,0xb55928],[1,.13,0xb65c27],[.984,.16,0xd98138],[.94,.176,0xf4ab55],
  [.878,.181,0xb65c29],[.846,.183,0xe7ac61],[.762,.19,0xffdd9b],[.39,.194,0xffe3ad],[0,.196,0xffe7b5]];
 g.patch(rim.length,rows.length-1,(u,v,i,j)=>{
  const [x,z]=rim[i%rim.length],[r,y,c]=rows[j];
  return [x*r,y,z*r,tint(c,1-.15*r*x-.086*r*z)]
 })
}

function egg(g){
 // A halved egg, slightly wider at the blunt end. The white has a
 // rounded warm edge and the yolk sits in a shallow depression.
 const rows=[[0,0,0x915539],[.45,.019,0xad714f],[.822,.08,0xc09276],
  [.965,.149,0xb78365],[1,.193,0xce9e75],[.988,.217,0xf4d4a3],
  [.927,.231,0xfffae7],[.72,.237,0xfff9eb],[.59,.234,0xfaecd5],[.45,.219,0xd39959],[0,.21,0xcc9056]];
 g.patch(32,rows.length-1,(u,v,i,j)=>{
  const [r,y,c]=rows[j],z=r*sin(T*u),x=r*cos(T*u)*(1+.172*z);
  return [.286*x-.123*z,y,.377*z+.095*x,tint(c,1-.076*x-.068*z)]
 });
 g.ball(-.018,.229,.046,.164,.084,.173,yolk,22,10)
}

// A blue storage jar lying on its side. The narrow neck, rolled foot
// and honey-coloured lid remain visible looking directly down.
function jar(g){
 const rows=[[-.383,0,0x734831],[-.383,.146,0x925733],[-.365,.183,0xf4c06f],
  [-.333,.185,0xecaf58],[-.311,.174,0xb26d36],[-.306,.142,0x714430],
  [-.284,.141,0x234970],[-.264,.148,0x6198bb],[-.25,.173],[-.221,.219],
  [-.18,.258],[-.113,.278],[.152,.279],[.26,.271],[.306,.251],
  [.316,.239,0x183452],[.336,.253,0x4780a9],[.366,.247,0x284a72],[.374,.212,0x203c5b],[.374,0,0x1d314b]];
 g.patch(24,rows.length-1,(u,v,i,j)=>{
  const [z,r,c]=rows[j],x=cos(T*u),y=sin(T*u);
  return [r*x,.274+.957*r*y,z,c===undefined?blue(x,y,z*1.64):tint(c,.86-.19*x+.19*y)]
 })
}

// Three continuous strands cross alternately above and below one
// another. Their width and separation taper together at both ends.
function plait(g){
 for(let n=0;n<3;n++)g.patch(36,12,(u,v)=>{
  const d=.976*(u-.5),a=T*(1.062*u+n/3),e=pow(max(0,sin(PI*u)),.46);
  const b=v*T,x=cos(b),y=sin(b),lift=sin(2*a);
  const w=e*(.113*sin(a)+.129*x),h=e*(.073*lift+.125*y);
  const light=chestnut(.55*x,y,.835*x+.32*cos(2*a));
  return [.835*d+.55*w,.198+h,-.55*d+.835*w,tint(light,.93+.07*lift)]
 })
}
const figures=[croissant,strawberry,toast,egg,jar,plait];
W.registerTokens('bakehouse',['牛角包','草莓','吐司','鸡蛋','蓝罐','编结面包'],(g,k)=>figures[k](g));
})(window.WindSpace);
