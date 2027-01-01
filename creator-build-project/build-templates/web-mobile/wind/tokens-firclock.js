/* A cuckoo's workshop. The little weights on the chains use this
 * same turning profile. Use the material colour, never a black line. */
(function(W){
'use strict';
const {glaze,smooth,mix,tint}=W;
const {sin,cos,abs,min,max,sqrt,PI}=Math,T=2*PI;
const nut=glaze(0x994c27,0xea9d54,0x492b23,.14);
const cedar=glaze(0x25714b,0x93be69,0x194439,.15);
const scarlet=glaze(0xc33129,0xff7551,0x791b23,.18);
const warm=glaze(0x663b26,0xb47b46,0x432424,.09);
const sun=glaze(0xffbd35,0xffef9b,0xcd671d,.32);
const key=glaze(0x3068ac,0x6ec3e6,0x19346a,.44);
const pearl=glaze(0xf8f1e2,0xfffffc,0xa7b6bb,.18);
const coal=0x2b2131,amber=0xef9b26,umber=0x78432a,snow=0xfff7d9;
function cone(g){
 // A fluted wood turning. Four broad tiers are folded into a single
 // surface. The crest of each scallop runs into the next ribbon.
 g.patch(36,24,(u,v)=>{
  const a=u*T,s=sin(a),c=cos(a),row=v*4,b=cos(6*a+PI*row);
  const x=c*sqrt(max(0,1-(v*2-1)**2)),y=s*sqrt(max(0,1-(v*2-1)**2));
  const h=cos(T*row+.92*b),r=(.264-.076*v)*(.941+.084*h-.045*b);
  return [r*x,.185+y*.178*(.933+.061*h),v*.69-.312,tint(nut(x,y,2*v-1),.926+.145*h-.05*b)]
 });
 g.tube([0,.157,-.201],[0,.149,-.39],.055,.036,umber,10);
 g.ball(0,.149,-.39,.039,.038,.032,umber,9,5);
 g.tube([0,.164,-.286],[0,.164,-.343],.049,.046,amber,10)
}
function bird(g){
 // Carved red breast, two dark tail feathers and a single bright eye.
 g.patch(16,7,(u,v)=>{
  const s=cos(T*u),h=sin(T*u),w=sqrt(1-v**9);
  return [.114+.287*v+.023*s*w,.142+.045*w*h,.097*s*w-.172*v,warm(v,h,s)]
 });
 g.ball(.026,.168,.064,.288,.151,.249,scarlet,22,13);
 g.ball(-.151,.186,-.12,.161,.167,.158,warm,18,11);
 g.tube([-.241,.197,-.156],[-.421,.206,-.127],.086,.007,amber,12);
 g.ball(-.19,.34,-.139,.046,.018,.046,coal,13,6);
 g.ball(-.205,.355,-.159,.013,.007,.013,snow,7,4);
 g.patch(18,12,(u,v)=>{
  const a=T*u,x=2*v-1,h=sin(PI*v)**.711,s=h*sin(a),c=h*cos(a);
  return [.017+.281*v,.232+s*.081,-.016-.029*v+c*(.135-.045*v),warm(x,s,c)]
 })
}
function lantern(g){
 // Thick amber glass in a dark timber cap. A single bent bail
 // stays inside the recognisable silhouette of the roof.
 g.patch(16,6,(u,v)=>{
  const a=(u-1)*PI,b=T*v;
  return [(.097+.022*cos(b))*cos(a),.147+.022*sin(b),-.276+.107*sin(a),umber]
 });
 for(const side of [-1,1]){
  g.tube([side*.188,.119,-.16],[side*.169,.119,.24],.026,.032,umber,10)
 }
 g.patch(24,13,(u,v)=>{
  const a=T*u,h=sin(v*PI)**.37,x=h*cos(a),y=h*sin(a);
  return [.17*x,.168+.137*y,.04+.213*(2*v-1),sun(x,y,2*v-1)]
 });
 g.tube([-.2,.129,.264],[.2,.129,.264],.052,.052,0xb35821,13);
 g.tube([-.191,.155,.238],[.191,.155,.238],.022,.022,0xe4902d,10);
 g.ball(0,.147,-.312,.067,.064,.012,umber,14,6);
 g.ball(0,.147,-.141,.242,.105,.019,warm,17,7);
 g.patch(25,6,(u,v)=>{
  const a=T*u,s=sin(a),c=cos(a);
  return [(.067+.174*v)*c,.147+(.064+.041*v)*s,-.313+.17*v,tint(sun(c,s,v),.586+.387*v)]
 })
}
function fir(g){
 // Rounded branches, with a little of the dark underside showing
 // between the three whorls. The cut base is real from either side.
 g.tube([0,.123,-.17],[0,.122,.369],.04,.068,umber,13);
 g.ball(0,.123,.366,.068,.06,.031,warm,10,6);
 for(let i=0;i<3;i++){
  const tip=-.405+i*.131,r=.178+i*.055;
  g.patch(26,12,(u,v)=>{
   const a=u*T,x=cos(a),h=sin(a),roll=(1-cos(PI*v))*.5;
   const l=roll<.87?roll/.87:(1-roll)/.13;
   const w=r*l**.74;
   return [w*x,.134+w*h*.456,tip+roll*(.311+.041*i)-.038*l*(1-x*x),
    tint(cedar(x,h,-.45+.691*v),.692+.417*l-.055*i)]
  })
 }
}
function feather(g){
 // Two nicks at the edge and a raised central rachis, with the
 // ivory stem catching the same key light as the vane.
 const p=(x,y,z)=>[.851*x-.525*z,y,.525*x+.851*z];
 g.patch(20,27,(u,v)=>{
  const a=T*u,x=cos(a),h=sin(a);
  const notch=max(0,1-abs(27*v-(x<0?19:13)));
  const k=sin(PI*v)**.74,w=k*(.204-.077*v);
  return [...p(w*(x-.46*x**5*notch)+.042*sin(PI*v),.103+.051*h*k+.017*v,-.364+.642*v),
   tint(pearl(x,h,v),.913+.065*h+.08*x)]
 });
 g.patch(9,23,(u,v)=>{
  const a=T*u,h=sin(a),x=cos(a),r=.016+.007*v;
  return [...p(.042*sin(PI*min(1,.0732+v*1.077))+x*r,.106+.051*sin(PI*min(1,(.047+.691*v)/.642))**.74+.011*v+r*h,-.317+.691*v),
    tint(0xe0ac62,.848+.153*h-.067*x)]
 })
}
function winder(g){
 const p=(x,y,z)=>[x*.845+.535*z,y,z*.845-x*.535];
 for(const d of [-1,1]){
  g.patch(24,10,(u,v)=>{
   const a=T*u,k=T*v,x=cos(a),z=sin(a),w=.114+.055*cos(k);
   return [...p(.147*d+x*w,.079+.059*sin(k),-.179+z*w),key(x*cos(k),sin(k),z*cos(k))]
  })
 }
 g.tube(p(0,.078,-.148),p(0,.078,.349),.061,.062,0x28599b,12);
 g.tube(p(0,.078,-.046),p(0,.078,.018),.086,.091,amber,12);
 g.tube(p(0,.078,.306),p(.133,.077,.306),.073,.067,0x305d97,10);
 g.tube(p(0,.078,.149),p(.089,.077,.149),.052,.044,0x305d97,10)
}
const shapes=[cone,bird,lantern,fir,feather,winder];
W.belfryProps=Object.freeze({bird,cone,feather});
W.registerTokens('firclock',['松果坠','红胸鸟','琥珀灯','小杉树','白翎','发条钥匙'],(g,k)=>shapes[k](g));
})(window.WindSpace);
