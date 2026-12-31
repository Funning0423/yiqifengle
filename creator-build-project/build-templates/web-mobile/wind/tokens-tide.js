/* Six small sculptures for the grotto. Keep a single large gesture and a
 * plain silhouette. The models themselves also supply the 22 px counters. */
(function(W){
'use strict';
const {PI,sin,cos,sqrt,max,min,abs,pow}=Math,T=2*PI;
const {mix,clip}=W;
const {throwForm}=W.carving;
// One sunlit side and one cool edge. No stippling or painted outlines.
function slip(base,light,shade){
 return (x,y,z)=>{
  const d=-.433*x+.764*y-.468*z;
  const c=mix(shade,base,W.smooth((d+.705)*.846));
  return mix(c,light,.737*W.smooth((d-.316)*1.422))
 }
}
const ink=0x352a42;
function dots(g,x,y,z,w){
 for(const s of [-1,1])g.ball(s*x,y,z,w,.021,w*1.112,ink,10,6)
}
function prawn(g){
 const vermilion=slip(0xda6252,0xffaa84,0x9d4146);
 const coral=slip(0xd65d51,0xf89579,0x963b47);
 // Single curved back, two simple paddle-shaped tail fins.
 g.patch(15,24,(u,v)=>{
  const q=T*u,a=-.423+3.264*v,r=.215+.016*sin(PI*v);
  const thickness=(.162-.079*v)*min(1,sin(PI*v)*6)**.54;
  return [-.019+(r+thickness*cos(q))*cos(a),.159+.043*(1-v)+thickness*.836*sin(q),
   -.063+(r+thickness*cos(q))*sin(a),vermilion(cos(q)*cos(a),sin(q),cos(q)*sin(a))]
 });
 for(const side of [-1,1]){
  const x=-.232+side*.058;
  throwForm(g,[[.102,-.22,.171,.006,.017,coral],[.033,-.21,.163,.061,.059,coral],
   [-.012,x,.163,.067,.063,vermilion],[-.083,x+.011*side,.171,.048,.042,vermilion],[-.106,x+.027*side,.164,0,0,vermilion]],12)
 }
 g.ball(.123,.209,-.097,.216,.209,.219,vermilion,21,13);
 for(const s of [-1,1]){
  g.ball(.117+s*.093,.204,-.299,.039,.039,.078,coral,9,6);
  g.ball(.117+s*.085,.401,-.091,.032,.025,.037,ink,10,6)
 }
}
function whelk(g){
 const jade=slip(0x5cad7e,0xbddf98,0x2e6a5e);
 const underside=slip(0x83b878,0xb7d996,0x38685c);
 throwForm(g,[[.345,-.071,.129,0,0,underside],[.314,-.068,.134,.125,.084,underside],
 [.194,-.059,.151,.171,.123,jade],[.054,-.043,.174,.203,.148,jade],[-.024,0,.171,.18,.093,jade]],18);
 g.ball(0,.208,-.067,.33,.204,.294,jade,24,15);
 // A single rounded ridge grows out of the shell. No rim or dotted edge.
 const ivory=slip(0xf5e9bc,0xfff6d3,0x9eb88e);
 g.patch(8,34,(u,v)=>{
   const a=-.412+v*2.278*PI,r=.026+.202*v,d=.032*min(1,sin(PI*v)*11)**.477,q=T*u;
   const h=.204*sqrt(max(0,1-(r/.329)**2));
   return [(r+d*cos(q))*cos(a),.211+h+d*sin(q),-.067+.886*(r+d*cos(q))*sin(a),ivory(cos(q)*cos(a),sin(q),cos(q)*sin(a))]
 })
}
function firelamp(g){
 const honey=slip(0xf0b145,0xffdd87,0xbb7633);
 const cedar=slip(0x9f5c3d,0xca8753,0x734135);
 g.patch(21,6,(u,t)=>{
  const a=PI*u,d=.121+.027*cos(T*t);
  return [cos(a)*d,.184+.023*sin(T*t),-.232-d*sin(a),cedar(cos(a),sin(T*t),-sin(a))]
 });
 throwForm(g,[[.344,0,.159,0,0,cedar],[.341,0,.174,.142,.091,cedar],[.305,0,.179,.191,.117,cedar],
 [.25,0,.196,.19,.113,cedar],[.221,0,.196,.214,.145,honey],[.161,0,.197,.261,.173,honey],
 [.049,0,.197,.277,.196,honey],[-.108,0,.198,.257,.177,honey],[-.177,0,.19,.19,.124,honey],
 [-.181,0,.19,.207,.126,cedar],[-.228,0,.186,.212,.131,cedar],[-.266,0,.179,.096,.073,cedar],
 [-.27,0,.179,0,0,cedar]],24);
 // A single warm drop in the glass reads as fire in a thumbnail.
 const flame=slip(0xffefb9,0xfffbdc,0xffda83);
 throwForm(g,[[.146,0,.368,0,0,flame],[.109,0,.376,.066,.023,flame],
  [.051,0,.382,.082,.03,flame],[-.003,.002,.382,.065,.025,flame],
  [-.119,.037,.367,0,0,flame]],13)
}
function ray(g){
 // Two smoothly joined wings, one broad rounded point. Closed contour
 // from above and below, even when the player looks back from the cave.
 const blue=slip(0x669bd6,0xa6dbed,0x415897);
 const milk=slip(0x9fc9df,0xe3f3ed,0x6b9ec9);
 g.patch(32,23,(u,v)=>{
  const a=u*T,d=PI*(v-.5),r=cos(d),x=r*cos(a),z=r*sin(a);
  const X=x*.421*(1-.174*abs(z)),Z=z*(.31-.187*abs(x))-.065*x*x;
  return [X,.174+.158*sin(d)*(1-.517*x*x)+.033*x*x,Z,sin(d)<-.15?milk(x,sin(d),z):blue(x,sin(d),z)]
 });
 throwForm(g,[[.392,0,.17,0,0,blue],[.357,0,.168,.027,.023,blue],[.264,0,.164,.048,.045,blue],[.119,0,.16,.068,.067,blue]],11);
 dots(g,.102,.324,-.044,.034)
}
function seal(g){
 const ivory=slip(0xfff3d9,0xfffcf0,0x9baec8);
 const flipper=slip(0xe9eee3,0xfffff2,0x8ca7c0);
 for(const s of [-1,1]){
  g.ball(s*.284,.137,.075,.108,.073,.074,flipper,15,9);
  g.ball(s*.069,.128,.257,.091,.066,.089,flipper,14,9)
 }
 g.ball(0,.218,-.016,.292,.212,.301,ivory,24,16);
 dots(g,.116,.411,-.055,.034);
 g.ball(0,.426,.032,.044,.022,.031,ink,14,8)
}
function anemone(g){
 const bloom=slip(0xa481bd,0xe6afcb,0x654c83);
 const stamen=slip(0xffcf76,0xffedba,0xbb8049);
 g.patch(60,16,(u,v)=>{
  const a=T*u,b=PI*(v-.5),lobes=cos(5*(a+PI*.5));
  const d=cos(b),r=.331+.068*lobes*d*d;
  return [r*d*cos(a),.156+.143*sin(b)+.054*d*d*lobes,r*d*sin(a),bloom(cos(a)*d,sin(b)-.162*(1-lobes)*d,sin(a)*d)]
 });
 g.ball(0,.295,0,.115,.064,.115,stamen,16,7)
}
const forms=[prawn,whelk,firelamp,ray,seal,anemone];
W.registerTokens('bluegrotto',['红虾','绿海螺','萤灯','蓝鳐','小海豹','紫海葵'],(g,k)=>forms[k](g));
})(window.WindSpace);
