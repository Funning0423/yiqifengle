/* Mountain lake steamer. The rescue ring has an open centre and a
   grab line. The hinged port has a closed, blue glass face. */
(function(W){
'use strict';
const {cos,sin,PI,pow,abs,hypot,max}=Math,T=2*PI;
const {mix,tint,smooth}=W;
function surface(shadow,mid,lit,glint=0){
 return (x,y,z)=>{
  const l=(-.463*x+.779*y-.423*z)/(hypot(x,y,z)||1);
  const c=mix(mix(shadow,mid,smooth(.53+.88*l)),lit,smooth((l-.34)*1.425));
  return mix(c,0xfff8e0,glint*pow(max(0,l),25))
 }
}
const orange=surface(0x913821,0xd96c26,0xffac56,.1),
 cotton=surface(0xab7c58,0xf6e5c4,0xffffe9),
 brass=surface(0x79452d,0xca8743,0xffdc84,.37),
 cedar=surface(0x753e28,0xc27a3d,0xf9c775,.08),
 pine=surface(0x143c3c,0x32685b,0x71a18b,.12),
 oxblood=surface(0x712730,0xb44338,0xea7850,.23);

function buoy(g){
 // Three broad canvas sleeves hold the line. Between them it stands
 // clear of the float, so the eye can follow the rope around the rim.
 for(let k=0;k<3;k++){
  const a=T*k/3-PI*.5;
  for(const [lo,hi,n,paint] of [[-.312,.312,7,cotton],[.312,T/3-.312,16,orange]]){
   g.patch(n,12,(u,v)=>{
    const t=a+lo+(hi-lo)*u,x=cos(t),z=sin(t),b=cos(T*v),h=sin(T*v);
    const w=.101+(paint===cotton?.006*sin(PI*u):0),r=.239+w*b;
    return [r*x,.111+w*h,r*z,paint(x*b,h,z*b)]
   })
  }
 }
 g.patch(60,6,(u,v)=>{
  const a=T*u,b=T*v,x=cos(a),z=sin(a),k=cos(b),h=sin(b);
  const r=.341+.039*pow(sin(1.5*(a+PI*.5)),2)+.02*k;
  return [r*x,.109+.02*h,r*z,tint(cotton(x*k,h,z*k),.821)]
 })
}

function ticket(g){
 // A folded ferry ticket. The split in each long edge lines up with
 // the fold, and the short counterfoil turns back down to the planks.
 const rows=[[-.397,.201,.038,0x285446],[-.37,.237,.04,0x427b60],
  [-.331,.237,.05,0x8cc790],[-.307,.237,.058,0x9ace9d],[-.297,.237,.061,0x396f5b],
  [-.255,.237,.074,0x396f5b],[-.243,.237,.078,0x94c493],[.024,.237,.165,0x81b88b],
  [.051,.222,.175,0xa7cea0],[.081,.169,.186,0xb9d799],[.096,.163,.183,0x46715a],
  [.112,.169,.173,0x295c4f],[.152,.219,.142,0x457e63],[.178,.237,.121,0x568b6d],
  [.202,.237,.102,0xf2da9d],[.277,.237,.045,0xffeac0],[.293,.237,.034,0x488060],[.321,.204,.014,0x326452]];
 const edge=[[-1,-.001,.52],[-1,.029,.67],[-.973,.046,.92],[-.89,.049,1],
  [.89,.049,.95],[.973,.046,.85],[1,.029,.67],[1,-.001,.56],[-1,-.001,.52]];
 function point(i,j){
  const [x,w,h,c]=rows[j],[k,y,s]=edge[i],z=w*k;
  return [.953*x+.302*z,h+y,.953*z-.302*x,tint(c,s)]
 }
 g.patch(edge.length-1,rows.length-1,(u,v,i,j)=>point(i,j));
 for(const j of [0,rows.length-1])g.patch(edge.length-1,1,(u,v,i)=>{
  if(v)return point(i,j);
  const [x,,y,c]=rows[j];return [.953*x,y+.02,-.302*x,tint(c,.64)]
 });
 // A single round embossed seal in the broad panel.
 g.patch(18,6,(u,v)=>{
  const a=T*u,b=PI*(v-.5),x=.084*cos(a)*cos(b)-.108,z=.084*sin(a)*cos(b);
  return [.953*x+.302*z,.209+.327*x+.012*sin(b),.953*z-.302*x,tint(0xffe8a4,.937+.054*sin(b))]
 })
}

function paddle(g){
 // One carved shaft, broad blade and a transverse palm grip. A high
 // centre ridge runs down the blade to a dipped green tip.
 const rows=[[-.487,0,0],[-.469,.052,.045],[-.421,.058,.049],[-.39,.049,.045],
  [-.134,.051,.045],[-.098,.059,.048],[-.069,.068,.049],[-.04,.072,.049],
  [.019,.102,.053],[.081,.144,.058],[.157,.159,.062],[.321,.157,.059],
  [.343,.157,.057],[.359,.157,.056],[.432,.152,.052],[.465,.147,.045],[.483,.12,.036],[.5,0,0]];
 const axis=(t,w,h,c)=>[.71*t-.704*w,.07+h,.704*t+.71*w,c];
 g.patch(18,rows.length-1,(u,v,i,j)=>{
  const [t,r,h]=rows[j],x=cos(T*u),y=sin(T*u),rib=max(0,1-3*abs(x))*smooth((t+.12)*5);
  const paint=j===12?()=>0xffdda1:j>=13||j===5||j===6?pine:cedar;
  return axis(t,r*x,h*y*(1+.45*rib),paint(-.704*x-.41*rib,y,.71*x+.37*t))
 });
 g.patch(14,10,(u,v)=>{
  const a=T*u,b=PI*(v-.5),x=cos(a)*cos(b),y=sin(a)*cos(b),z=sin(b);
  return axis(-.465+.05*x,.162*z,.055*y,pine(x,y,z))
 })
}

function port(g){
 // An inset lens rather than an open ring. The brass hinge and dog
 // project beyond opposite sides of the dark metal frame.
 g.box(-.298,.113,0,.104,.112,.252,0x87502d);
 g.tube([-.359,.153,-.135],[-.359,.153,.135],.049,.049,0xc89152,12);
 for(const s of [-1,1])g.ball(-.359,.153,.135*s,.049,.049,.036,brass,12,6);
 g.box(.313,.127,0,.125,.107,.131,0x73422b);
 g.ball(.366,.166,0,.063,.071,.081,brass,14,8);
 const rim=[[0,0,0x183642],[.286,0,0x213c40],[.313,.026,0x2e554f],
  [.33,.079,0x456d64],[.328,.135,0x273f42],[.31,.163,0xb27d44],
  [.286,.189,0xffdc8d],[.264,.19,0x9e673c],[.249,.169,0x192e3e],[.246,.136,0x223c58]];
 g.patch(32,rim.length-1,(u,v,i,j)=>{
  const [r,h,c]=rim[j],x=cos(T*u),z=sin(T*u);
  return [x*r,h,z*r,tint(c,.954-.15*x-.09*z)]
 });
 g.patch(32,12,(u,v)=>{
  const r=.246*v,x=r*cos(T*u),z=r*sin(T*u);
  const band=pow(max(0,1-abs(z+.125-.29*x)*13),1.48);
  const glass=mix(0x1b4866,0x6ba5c3,smooth(.73-1.84*z-.48*x-.4*v*v));
  return [x,.136+.047*(1-v*v),z,mix(glass,0xd7f4ed,band*.76*(1-v*v))]
 })
}

function whistle(g){
 // A short cast valve feeds the horizontal horn. The flared red
 // casting curls around a brass lip and returns into the dark throat.
 const rows=[[-.39,0],[-.382,.075],[-.35,.122],[-.281,.142],[-.231,.141],
  [-.218,.152],[-.185,.152],[-.171,.096],[-.089,.09],[.023,.107],[.124,.14],
  [.204,.187],[.26,.242],[.275,.262],[.305,.274],[.329,.262],[.33,.219],
  [.281,.182],[.195,.13],[.071,.064],[.028,0]];
 g.patch(28,rows.length-1,(u,v,i,j)=>{
  const [d,r]=rows[j],a=T*u,w=cos(a),h=sin(a);
  const paint=j===5||j===6||j===14||j===15?brass:oxblood;
  const c=j<16?paint(.66*d-.46*w,h,.83*w):mix(0x3b2026,0x943b31,.32-.31*h+.15*w);
  const x=.86*d-.309*r*h;
  return [.879*x-.477*r*w,.166+.236*d+.835*r*h,.477*x+.879*r*w,c]
 });
 g.tube([-.197,.115,-.096],[-.254,.111,.134],.072,.068,0x985634,12);
 g.tube([-.25,.111,.108],[-.266,.111,.164],.104,.104,0xd69c53,14);
 g.ball(-.266,.111,.164,.104,.103,.04,brass,14,8)
}

function mug(g){
 // The enamel lining continues down the inner wall. A wide navy
 // rolled lip separates the pale inside from the cream outer wall.
 g.patch(22,9,(u,v)=>{
  const a=PI*(u-.5),x=cos(a),z=sin(a),k=cos(T*v),h=sin(T*v);
  const q=.48+.52*smooth(4*x);
  return [.129+(.176+.045*k)*x,.227+.045*h*q-.057*z,.009+(.114+.043*k*q)*z,
   mix(cotton(k*x,h,k*z),0xd7ebdc,.16)]
 });
 const rows=[[0,0,0x314658],[.204,0,0x304858],[.228,.014,0x253f58],[.243,.044,0xb88561],
  [.254,.111,0xe5c69b],[.267,.304,0xffebc8],[.275,.338,0xfff7da],
  [.285,.344,0x1d3d56],[.291,.366,0x1e4566],[.286,.386,0x457699],[.268,.397,0x284e68],
  [.248,.391,0x152d4a],[.244,.368,0xc8aa82],[.229,.231,0xf7e4bd],[.194,.089,0xe0c69f],
  [.147,.075,0xffefcf],[0,.075,0xffefd2]];
 g.patch(32,rows.length-1,(u,v,i,j)=>{
  const [r,h,c]=rows[j],x=cos(T*u),z=sin(T*u),d=j<12?-1:1;
  return [-.106+x*r,h,.11-.484*h+z*r,tint(c,.941+d*(.151*x+.112*z))]
 })
}
const figures=[buoy,ticket,paddle,port,whistle,mug];
W.registerTokens('steamer',['橙白浮圈','折票','短桨','舷窗','汽笛','搪瓷杯'],(g,k)=>figures[k](g));
})(window.WindSpace);
