/* Workshop shelf. The glaze is shaded into the original 3D meshes once.
   Same spout, ear and petal outlines on the wheel and on the objective. */
(function(W){
'use strict';
const {cos,sin,hypot,PI,abs,max,pow}=Math,T=PI*2;
const {mix,tint,smooth}=W;
function porcelain(low,body,lit,shine=.58){
 return (x,y,z)=>{
  const n=hypot(x,y,z)||1,u=x/n,v=y/n,w=z/n;
  const e=-.58*u+.714*v-.392*w;
  const glaze=pow(max(0,-.435*u+.837*v-.329*w),32);
  const light=mix(mix(low,body,smooth(.611+e*.912)),lit,.841*smooth((e-.287)*1.439));
  return mix(light,0xfffbdd,shine*glaze)
 }
}
const brick=porcelain(0x712332,0xc5342e,0xff6d4b),
 oxide=porcelain(0x601e2b,0xa92a29,0xe05a43),
 jade=porcelain(0x1e5b4a,0x438964,0x85c78b),
 yolk=porcelain(0xaa551e,0xe89c32,0xffda73,.35),
 cream=porcelain(0xbe9875,0xf6e1bb,0xfff9df),
 cobalt=porcelain(0x21375f,0x346cb0,0x80bada),
 plum=porcelain(0x533865,0x985e9d,0xda94c2),
 walnut=porcelain(0x613c2c,0x99633d,0xcd9457,.13),
 ink=0x392d34;
function ball(g,x,y,z,w,h,d,c,n=14,m=8){g.ball(x,y,z,w,h,d,c,n,m)}
// Tube in the plane of the worktop. The successive stations are the
// centre and thickness. Join both cut ends to the clay body.
function line(g,n,c,point){
 g.patch(n,9,(u,v)=>{
  const [x,y,z,r]=point(u),a=point(u-.0005),b=point(u+.0005);
  const dx=b[0]-a[0],dz=b[2]-a[2],l=hypot(dx,dz)||1;
  const i=dz*cos(v*T)/l,j=sin(v*T),k=-dx*cos(v*T)/l;
  return [x+r*i,y+r*j,z+r*k,c(i,j,k)]
 })
}
function pot(g){
 line(g,19,oxide,t=>[.216+.145*cos(PI*(t-.5)*1.244),.204+.018*cos(PI*t),.19*sin(PI*(t-.5)*1.244),.043]);
 line(g,12,brick,t=>[-.149-.206*t,.136+.169*t,-.041-.123*t*t,.083-.084*t+.049*t*t*t]);
 ball(g,-.351,.303,-.165,.057,.039,.05,oxide,13,6);
 ball(g,-.366,.331,-.173,.032,.011,.025,0x753326,10,5);
 g.turned(0,0,0,[[.133,0,0x874439],[.16,.037,0xba603e],[.172,.01,0x8e432d]],17);
 ball(g,0,.19,.014,.269,.188,.287,brick,23,12);
 g.turned(0,0,.012,[[.162,.319,0x76312c],[.183,.352,0xffbe77],[.164,.369,0x973627]],21);
 ball(g,0,.365,.012,.162,.054,.165,brick,19,6);
 ball(g,0,.442,.012,.054,.049,.055,yolk,12,8)
}
function bowl(g){
 // One watertight turned profile including the foot, rolled lip and
 // interior. The warm clay remains visible at the thin edge of the glaze.
 const rows=[[0,0,0x927443],[.145,0,0x826e47],[.166,.025,0xa67246],
 [.155,.059,0xf5d898],[.21,.072,0x205847],[.284,.133,0x268161],
 [.345,.207,0x4eaa7f],[.371,.296,0x90c997],[.374,.326,0xe9e6b3],
 [.365,.347,0xfff5ca],[.329,.341,0xc4e1ad],[.322,.315,0x429565],
 [.305,.29,0x347456],[.28,.251,0x317759],[.243,.207,0x509b66],
 [.195,.178,0x76ba7b],[.123,.156,0x9bd38d],[0,.152,0xb4d89b]];
 g.patch(32,rows.length-1,(u,v,i,j)=>{
  const [r,y,c]=rows[j],a=T*u,x=cos(a),z=sin(a),inner=j>=11;
  const q=(inner?1:-1)*(.15*x+.104*z);
  const flare=inner?pow(max(0,.86*x+.51*z),17)*.51*smooth((j-10)/4):0;
  return [r*x,y,z*r*.904+(inner?-.015:0),mix(tint(c,.981+q),0xfff4cd,flare)]
 });
 line(g,10,()=>[.959,.977,.787,1],t=>[.254*cos(.26+.67*t),.229,.228*sin(.26+.67*t)-.008,.008+.006*sin(PI*t)])
}
function whistle(g){
 // A pear-shaped clay whistle with one black finger hole and a short beak.
 line(g,10,yolk,t=>[-.101-.224*t,.163+.084*t,.08+.127*t,.15-.173*t+.111*t*t]);
 ball(g,-.322,.243,.213,.051,.045,.068,walnut,10,5);
 ball(g,-.062,.201,.088,.264,.201,.249,yolk,18,10);
 ball(g,.11,.241,-.114,.214,.208,.207,yolk,18,10);
 line(g,6,oxide,t=>[.242+.156*t,.282-.031*t,-.173-.034*t,.093-.086*t]);
 ball(g,-.077,.375,.112,.16,.056,.143,cream,16,6);
 ball(g,-.111,.428,.129,.041,.011,.046,0x834e29,10,6);
 ball(g,.149,.43,-.134,.035,.022,.036,ink,11,6);
 ball(g,.142,.451,-.141,.011,.006,.01,0xfffbde,8,4)
}
function brush(g){
 const stations=[[-.548,.0,0x5c3429],[-.49,.065,0x70402a],[-.398,.127,0xb47442],
 [-.291,.142,0xe3b567],[-.205,.12,0xf8d087],[-.177,.117,0xa26a2e],
 [-.143,.115,0xffd57b],[-.119,.106,0x8d603d],[-.105,.14,0x1b4870],
 [.308,.117,0x326bb6],[.352,.122,0x1f4f92],[.386,.126,0xc1e4ee],[.413,.119,0x235485],
 [.469,.096,0x3375bd],[.49,.07,0x6597cc],[.509,0,0x306ca6]];
 g.patch(20,stations.length-1,(u,v,i,j)=>{
  const [t,r,c]=stations[j],a=T*u,w=cos(a),h=sin(a),p=t<-.2?.016:0;
  const l=.81+.267*h+.191*w;
  return [(-t+w*r)*.7071,.144+r*h+p,(t+w*r)*.7071,mix(tint(c,l),0xeef4d8,.693*pow(max(0,.946*h-.324*w),32))]
 });
 ball(g,-.32,.201,.32,.038,.029,.037,cobalt,10,6)
}
function bunny(g){
 const ivory=porcelain(0xa46c56,0xf6dabe,0xfff9ed,.471);
 // Long ears grow out behind the forehead. Its face reads from above too.
 for(const side of [-1,1]){
  const ear=(x,y,z,w,h,d,c)=>{
   const first=g.positions.length;
   ball(g,x,y,z,w,h,d,c,14,8);
   for(let j=first;j<g.positions.length;j+=3)g.positions[j]-=(g.positions[j+2]-z)*.229*side
  };
  ear(.137*side,.155,-.182,.097,.083,.22,ivory);
  ear(.143*side,.228,-.219,.049,.018,.139,0xd5796a)
 }
 ball(g,0,.172,.107,.295,.172,.252,ivory,20,12);
 for(const side of [-1,1]){
  ball(g,side*.13,.326,.106,.024,.022,.032,ink,12,6);
  ball(g,side*.187,.298,.163,.041,.015,.019,0xec977b,11,5)
 }
 ball(g,0,.327,.192,.031,.013,.02,0x96544b,11,5)
}
function blossom(g){
 // Five petals around a short handle; the stamp relief is on the clay face.
 g.turned(0,0,0,[[0,0,0x845741],[.14,0,0x754e41],[.126,.068,0xb9835a],[.14,.157,0xb28b51]],16);
 for(let i=0;i<5;i++){
  const a=T*i/5-PI/2,u=cos(a),v=sin(a);
  ball(g,.216*u,.183,.216*v,.176,.117,.176,plum,14,8)
 }
 ball(g,0,.206,0,.182,.115,.182,plum,14,8);
 ball(g,0,.309,0,.106,.048,.106,yolk,13,7)
}
const figures=[pot,bowl,whistle,brush,bunny,blossom];
W.registerTokens('kilnyard',['朱砂壶','青釉碗','陶鸟哨','青花笔','白瓷兔','花形印'],(g,k)=>figures[k](g));
})(window.WindSpace);
