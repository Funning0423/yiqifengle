/* Souvenirs of the boat lift. A single broad contour per tool, cream
   ceramic on the light side, lake blue on the side facing the water. */
(function(W){
'use strict';
const {mix,tint,glaze,smooth}=W;
const {sin,cos,sqrt,abs,PI,min,max}=Math,T=2*PI;
const porcelain=0xffefcf,teal=0x206368,blue=0x4269a0,brass=0xf2b343,ink=0x303451;
const lake=glaze(0x1d7278,0x54b8af,0x133d49,.26);
const honey=glaze(0xfcc132,0xffe990,0xac591b,.37);
const coal=glaze(0x28374d,0x688da3,0x1f222f,.3);
const moss=glaze(0x449950,0x9dcb6c,0x214b34,.2);
// Rounded edges use their actual normals. The inside of a ring takes
// a quiet secondary bounce without filling the opening.
function rim(g,x,z,y,r,w,dye,n=30,depth=1,start=0,arc=T){
 g.patch(n,10,(u,v)=>{
  const a=start+arc*u,b=v*T,s=sin(a),c=cos(a),k=cos(b),h=sin(b);
  return [x+c*(r+w*k),y+h*w,z+s*(r+w*k)*depth,dye(c*k,h,s*k)]
 })
}
function marker(g){
 // Profile of a tide gauge resting on a red enamel buoy.
 const red=glaze(0xd54232,0xff8362,0x8c2924,.31);
 g.patch(30,13,(u,v)=>{
  const a=T*u,b=(v-.5)*PI,x=cos(a)*cos(b),y=sin(a)*cos(b),z=sin(b);
  const r=.298*(1-.235*z);
  return [x*r,.149+y*.128,.074+z*.284,z<-.318&&z>-.7?tint(porcelain,.876+.115*y-.147*x):red(x,y,z)]
 });
 g.tube([0,.143,-.132],[0,.143,-.329],.076,.051,0x7f3933,13);
 g.ball(0,.148,-.335,.083,.066,.068,honey,15,8);
 g.tube([-.198,.177,.299],[.198,.177,.299],.034,.034,0x802e23,11);
 g.ball(-.143,.256,-.016,.029,.013,.055,0xffeabc,9,6)
}
function helm(g){
 for(let i=0;i<6;i++){
  const a=PI*i/3+.037,s=sin(a),c=cos(a);
  const p=u=>[c*u,.082,s*u];
  g.tube(p(.029),p(.332),.032,.026,teal,9);
  g.ball(...p(.365),.052,.055,.052,lake,12,6)
 }
 rim(g,0,0,.082,.259,.052,lake,36);
 g.turned(0,.029,0,[[.11,0,teal],[.119,.09,teal],[.102,.111,0x40a19a],[.101,.113,brass],[.061,.14,0xffcf65],[0,.147,porcelain]],18)
}
function mainsail(g){
 // The two bows curve away from the spar. The fabric comes up above
 // the deck, leaving an open slot between the jib and the main.
 g.tube([-.062,.13,.227],[-.062,.138,-.366],.018,.014,0x774530,9);
 g.ball(-.062,.14,-.358,.032,.036,.032,honey,10,6);
 for(const side of [-1,1]){
  g.patch(12,13,(u,v)=>{
   const l=side===1?.364:.236,w=(1-v)*l,t=sin(PI*u);
   const x=-.061+side*(.027+w*u);
   const h=.139+.139*sqrt(max(0,1-v))*t+.02*(1-u);
   const z=.119-.025*u-v*(side===1?.431:.331);
   const dye=side===1?mix(0xd3b994,0xfff9dd,smooth(1.064-u)):mix(0xe5ba76,0xffe7a8,.18+.79*t);
   return [x,h,z,tint(dye,.932+.106*t+.051*v)]
  });
  g.tube([-.061+side*.027,.141,.119],[-.061+side*(side>0?.391:.263),.14,.094],.017,.011,0xb66a32,9)
 }
 g.patch(21,12,(u,v)=>{
  const p=u*2-1,c=cos(T*v),h=sin(T*v),k=sqrt(max(0,1-p*p));
  return [.407*p*(.884+.116*c),.081+.066*h*k,.287-.069*c*k-.057*p*p,tint(c>.45?teal:0xc35832,.932+.178*h-.126*p)]
 });
 g.box(.008,.083,.197,.702,.095,.089,0xa25b2c);
 g.box(.012,.112,.161,.663,.087,.019,0xffbe59)
}
function duck(g){
 g.ball(.057,.149,.147,.293,.146,.188,honey,23,12);
 g.tube([.177,.107,.112],[.379,.146,.013],.133,.01,0xffbf29,15);
 g.ball(-.096,.18,-.119,.196,.171,.193,honey,21,13);
 g.ball(.099,.267,.138,.137,.049,.094,glaze(0xffcc57,0xffef96,0xec8d1c,.18),15,8);
 g.ball(-.294,.204,-.083,.105,.085,.064,glaze(0xff8332,0xffb935,0xc54b1e,.17),13,8);
 g.ball(-.169,.339,-.134,.031,.021,.031,ink,11,6);
 g.ball(-.181,.352,-.146,.009,.007,.009,porcelain,8,5)
}
function boot(g){
 // A continuous last from rolled cuff to heel, arch and toe.
 // The pale strip on the boot is a single folded band, not laces.
 g.patch(40,22,(u,v)=>{
  const a=T*u,s=sin(a),c=cos(a),t=max(0,min(1,(v-.451)/.274));
  const toe=smooth(t)*(v>.728?sqrt(max(0,1-((v-.728)/.272)**2)):1);
  const heel=sqrt(max(0,1-max(0,(v-.89)/.11)**2));
  const l=-.118-(.143+.021*cos(2.74*v))*heel-.012*sin(PI*v);
  const r=-.118+.146*heel+.335*toe;
  const k=(r-l)*.5,d=.119*(1.014-.044*sin(PI*v))*min(1,heel*2);
  const q=-.306+.629*v;
  return [(l+r)*.5+c*k,.124+s*d,q,v<.106?tint(0xf3c969,.925+.107*s):moss(c,s,.36*(v-.591))]
 });
 g.tube([-.207,.11,.325],[.28,.11,.325],.041,.041,0x2d5e4d,16);
 for(const x of [-.207,.28])g.ball(x,.11,.325,.044,.044,.041,0x2d5e4d,10,8);
 g.ball(-.121,.121,-.316,.16,.115,.067,glaze(0x39824a,0x87bf69,0x214332,.11),18,8);
 g.ball(-.126,.156,-.339,.122,.075,.053,coal,16,9)
}
function spanner(g){
 const indigo=glaze(0x43649d,0x8bb4ca,0x263866,.24);
 // Open jaws and a hole through the handle, with no outline stroke.
 g.tube([-.199,.08,.18],[.143,.08,-.135],.079,.068,blue,16);
 g.tube([-.177,.124,.16],[.125,.124,-.119],.044,.041,0x5983b3,11);
 rim(g,-.213,.21,.087,.09,.047,indigo,20);
 const a=.178,b=1.393*PI;
 rim(g,.143,-.139,.091,.148,.069,indigo,28,1,a,b);
 for(const u of [a,a+b]){
  const p=[.143+.148*cos(u),.091,-.139+.148*sin(u)];
  const q=[p[0]+.044+(u===a?.023:-.009),.091,p[2]-.048+(u===a?.014:-.014)];
  g.tube(p,q,.068,.054,0x567eaa,13);
  g.ball(...q,.05,.049,.049,indigo,13,6);
  g.ball(...p,.066,.064,.066,indigo,11,6)
 }
}
const figures=[marker,helm,mainsail,duck,boot,spanner];
W.lockProps=Object.freeze({helm,mainsail,rim,marker,duck});
W.registerTokens('boatlift',['红浮标','舵轮','白帆','小黄鸭','水手靴','扳手'],(g,k)=>figures[k](g));
})(window.WindSpace);
