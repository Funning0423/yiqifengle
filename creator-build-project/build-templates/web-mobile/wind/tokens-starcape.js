/* Objects from the observatory desk. Keep the silhouette large enough
   for the 22 px goal counter. One contour, one fold or a single inset. */
(function(W){
'use strict';
const {PI,cos,sin,hypot,max,min,abs,pow,sqrt}=Math,T=PI*2;
const {mix,tint,smooth}=W;
function paint(shade,body,light,gleam=0){
 return (a,b,c)=>{
  const d=hypot(a,b,c)||1,u=(-.43*a+.786*b-.466*c)/d;
  return mix(mix(mix(shade,body,smooth(.5+u)),light,.98*smooth((u-.22)*1.24)),0xfffae4,gleam*pow(max(0,u),28))
 }
}
const gilt=paint(0xb5652e,0xebad48,0xffda77,.45),flame=paint(0xc5402c,0xf76f43,0xffad67,.25),
 wing=paint(0xae927f,0xeadfc3,0xfffee8),violet=paint(0x442c67,0x8559a3,0xd8a6d0,.34),
 tin=paint(0x154553,0x33868c,0x94dee2,.42),tube=paint(0x234f42,0x509766,0x9cce7d,.38);
// Generate both surfaces of the crescent. The notch is empty, not painted.
function moon(g){
 g.patch(38,16,(u,v)=>{
  const a=(2*u-1)*2.209,b=(2*u-1)*1.25;
  const ox=-.399*cos(a),oz=.399*sin(a),r=.399*sin(2.209)/sin(1.25);
  const ix=r*cos(1.25)-.399*cos(2.209)-r*cos(b),iz=r*sin(b);
  const i=cos(v*T),j=sin(v*T),x=.5*(ix+ox+i*(ix-ox))+.056,z=.5*(iz+oz+i*(iz-oz));
  const U=.5*((1+i)*cos(b)-(1-i)*cos(a)),V=.5*((1-i)*sin(a)-(1+i)*sin(b));
  return [.867*x-.498*z,.152+.14*j*pow(max(0,sin(PI*u)),.653),.498*x+.867*z,
   gilt(.867*U-.498*V,1.23*j,.498*U+.867*V)]
 })
}
// A folded swan for Cygnus. Its arched neck stays clear of the breast
// when projected from the playing camera, even at goal-counter size.
function swan(g){
 const silk=0xfffae5,lit=0xffffed,cool=0x7386a4,shade=0x534873;
 const tri=(a,b,c,p,q=p,r=p)=>{const i=g.v(...a,p);g.v(...b,q);g.v(...c,r);g.indices.push(i,i+1,i+2)};
 const tail=[-.412,.337,-.049],stern=[-.252,.146,.296],foot=[.025,.024,.349],breast=[.307,.189,.196],
  shoulder=[.246,.203,.037],fold=[-.031,.347,.083],crest=[-.275,.319,-.088],keel=[-.05,.01,.063];
 tri(foot,breast,fold,silk,lit,cool);tri(foot,fold,stern,silk,lit,cool);
 tri(stern,fold,tail,cool,silk,lit);tri(fold,tail,crest,lit,cool,lit);
 tri(crest,shoulder,fold,silk,cool,silk);tri(fold,breast,shoulder,cool,silk,lit);
 tri(keel,tail,stern,shade,silk,cool);tri(keel,stern,foot,shade,cool,lit);
 tri(keel,foot,breast,shade,cool,silk);tri(keel,breast,shoulder,cool,lit,silk);
 tri(keel,shoulder,crest,shade,cool,silk);tri(keel,crest,tail,shade,silk,lit);
 const neck=[[.154,.224,.148,.115],[.262,.251,.029,.08],[.257,.262,-.059,.073],
  [.135,.302,-.163,.065],[.128,.322,-.235,.067],[.174,.333,-.292,.079],[.253,.347,-.298,.079],[.292,.33,-.268,.062]];
 g.patch(6,neck.length-1,(u,v,i,j)=>{
  const [x,y,z,r]=neck[j],a=neck[max(0,j-1)],b=neck[min(neck.length-1,j+1)];
  const d=b[0]-a[0],w=b[2]-a[2],h=hypot(d,w),s=cos(u*T),l=sin(u*T);
  return [x+r*s*w/h,y+r*l,z-r*s*d/h,mix(cool,lit,.504+.472*l)]
 });
 g.ball(.22,.33,-.285,.104,.073,.085,wing,9,6);
 g.tube([.266,.347,-.27],[.403,.328,-.179],.063,.007,0xf67440,7);
 g.ball(.246,.412,-.256,.019,.014,.019,0x443439,8,5)
}
function compass(g){
 const edge=0x21626e;
 g.turned(0,0,0,[[0,0,edge],[.281,0,edge],[.362,.08,0x24879d],[.375,.142,0x46adb5],
   [.341,.209,0x9cdccb],[.322,.207,0x7ad2cd],[.309,.165,0x285d7b],[0,.165,0x327494]],24);
 g.ball(0,.167,0,.291,.032,.291,tin,20,5);
 for(let j=0;j<4;j++){
  const a=j*PI*.5+.562,x=sin(a),z=-cos(a),r=j%2?.197:.32;
  const p=[x*r,.214,z*r],q=[.1*z,.21,-.1*x],s=[-.1*z,.21,.1*x];
  g.panel(p,q,[0,.287,0],s,j===0?0xe75337:0xfff8d4,j===0?0xf26941:0xe6ceac)
 }
 g.ball(0,.289,0,.054,.042,.054,gilt,9,5)
}
function star(g){
 g.patch(40,12,(u,v)=>{
  const a=T*u-PI*.5,d=v*PI-PI*.5,x=cos(a),z=sin(a);
  const f=pow(.5+.5*cos(4*a),2.34),r=(.163+.273*f)*cos(d);
  return [r*x,.165+.149*sin(d),r*z,flame(x*cos(d),sin(d),z*cos(d))]
 });
 g.ball(0,.303,0,.059,.023,.059,gilt,11,5)
}
function lens(g){
 const x=.707107,z=-x;
 g.patch(23,13,(u,v,i,j)=>{
  const [h,r,c]=[[-.411,0,gilt],[-.411,.127,gilt],[-.362,.13,gilt],[-.33,.095,tube],[-.181,.098,tube],
   [-.17,.151,gilt],[-.113,.148,gilt],[-.112,.14,tube],[.21,.196,tube],[.213,.213,gilt],
   [.334,.223,gilt],[.35,.204,gilt],[.332,.179,tin],[.361,0,tin]][j];
  const a=u*T,b=cos(a),w=sin(a);
  return [x*h+z*r*b,.199+.19*h+r*w*.98,z*h-x*r*b,c(z*b,w,-x*b)]
 });
 g.ball(-.049,.047,.071,.118,.061,.127,0x245241,10,5)
}
function shell(g){
 g.patch(40,16,(u,v)=>{
  const a=(u-.5)*2.444,r=sin(PI*v),z=cos(PI*v);
  const f=pow(.5+.5*cos((5*u+.5)*T),.744);
  const d=.034+v*(.512+.078*f+.082*cos(a));
  return [d*sin(a)*(.734+.046*z),.105+r*(.103+.093*f),.303-d*cos(a),
    violet(sin(a),.321+.669*f,-.41*cos(a)-.4*z)]
 });
 g.patch(40,10,(u,v)=>{
  const a=(u-.5)*2.444,f=pow(.5+.5*cos((5*u+.5)*T),.744),d=.034+v*(.512+.078*f+.082*cos(a));
  return [d*sin(a)*(.734+.046*cos(PI*v)),.105-.103*sin(PI*v)*cos(a),.303-d*cos(a),0x744777]
 });
 for(const a of [-1.222,1.222])g.patch(16,1,(v,h)=>{
  const d=.034+v*(.512+.082*cos(a));
  return [d*sin(a)*(.734+.046*cos(PI*v)),.105+sin(PI*v)*(h?.103:-.103*cos(a)),.303-d*cos(a),0x814772]
 });
 g.ball(0,.134,.277,.138,.092,.074,0xd99dc8,13,7)
}
const models=[moon,swan,compass,star,lens,shell];
W.registerTokens('starcape',['月牙','纸天鹅','罗盘','四芒星','望远镜','贝壳'],(g,k)=>models[k](g));
})(window.WindSpace);
