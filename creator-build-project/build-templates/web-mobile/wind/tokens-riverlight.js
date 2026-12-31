/* Souvenirs from the summer boat procession. Carving detail is kept
 * on the objects themselves so the icons, goal and live board agree. */
(function(W){
'use strict';
const {glaze,clip,tint,mix}=W,{PI,sin,cos,abs,min,max,sqrt}=Math,T=2*PI;
const lacquer=glaze(0x8a3533,0xe3702b,0x3e1638,.3);
const sun=glaze(0xfdaa15,0xfff38b,0xb84b27,.82);
const ink=glaze(0x1d132b,0x433557,0x100e2b,.45);
const rice=glaze(0xfffaf8,0xfffffa,0xb99ab3,.45);
const mint=glaze(0x338646,0xbff96e,0x093b39,.58);
function tilt(g,a){
 const c=cos(a),s=sin(a);
 for(let i=0,p=g.positions;i<p.length;i+=3){
  const x=p[i],z=p[i+2];p[i]=x*c-z*s;p[i+2]=x*s+z*c
 }
}
function glint(g,x,y,z,r){g.ball(x,y,z,r,r*.661,r*.833,0xffffff,6,4)}
function bead(g,x,y,z,r,c,n=7){g.ball(x,y,z,r,r,r,c,n,5)}
function path(g,m,fn,r,c,n=5){
 let a=fn(0);
 for(let i=1;i<=m;i++){
  const b=fn(i/m);g.tube(a,b,r,r,c,n);a=b
 }
}
function fish(g){
 const red=glaze(0xf91f26,0xff5535,0x99133c,.94);
 // Three separate, rippled lobes of veil tail. Split red rays and
 // light edges preserve the tail against the dark blue of the river.
 for(let s of [-1,1,0]){
  g.patch(9,9,(u,t)=>{
   const k=u*2-1;
   const x=.147+.511*t-.053*abs(k)**2-.044*(s===0);
   const z=s*.302*t**1.48+.164*k*(.38+.78*t);
   const c=mix(0xe41326,0xff9555,clip(.14+.14*sin(22*u)+.521*t));
   return [x,.193+.052*cos(4.8*t+s)+.026*sin(18*u)*t,z,mix(c,0xffefb2,clip(8*(t-.906)))]
  })
 }
 for(let s of [-1,1]){
  g.patch(9,6,(u,v)=>[.1-.187*u+.063*v,.172+.059*sin(PI*u),s*(.117+v*(.212+.051*sin(PI*u))),mix(0xd72730,0xff9761,v)]);
 }
 g.ball(-.122,.237,0,.43,.251,.306,red,23,13);
 for(let s of [-1,1]){
  const z=.169*s;
  bead(g,-.399,.353,z,.089,rice,9);
  bead(g,-.414,.406,z,.072,ink,9);
  glint(g,-.44,.461,z-.014,.022)
 }
 for(let i=0;i<3;i++)g.ball(-.117+.103*i,.46-.014*i,.044*(i-1),.082,.03,.064,i===1?rice:sun,8,5);
 g.ball(-.519,.253,0,.083,.086,.065,0xf4424d,8,5);
 glint(g,-.237,.473,-.041,.039);
 tilt(g,-.392)
}
function copter(g){
 // A bamboo propeller: opposite, pitched blades and a single
 // turned spindle. A yellow cap keeps the crossing easily readable.
 const blades=[1,-1];
 for(const s of blades){
  const point=(t,u,v)=>{
   const q=.183*(1+.319*t)*(.65+.35*sin(2.68*t))*(1-.99*max(0,(t-.83)/.17)**2);
   return [s*(.041+t*.631),.24+.084*u-.047*t+v*.03,s*(q*u+.019*sin(PI*t))]
  };
  for(const v of [-1,1]){
   g.patch(17,8,(t,h)=>{
    const u=2*h-1;
    let c=mix(0x31aa35,0xcfff6d,.14+.641*h+.148*sin(6*t));
    if(t>.688&&t<.776)c=0xffde44;
    return [...point(t,u,v),v>0?c:tint(c,.66)]
   })
  }
  for(let i of [-1,1])g.patch(17,1,(t,u)=>[...point(t,i,u*2-1),0x30833e]);
  path(g,8,t=>point(.916*t,0,1.2),.009,0xb8f45a,4)
 }
 g.tube([0,.19,0],[0,.036,.624],.058,.041,0xe1a036,10);
 g.tube([0,.065,.491],[0,.032,.647],.053,.047,0x3b932a,9);
 bead(g,0,.062,.634,.055,mint);
 g.ball(0,.288,0,.151,.104,.149,sun,14,7);
 bead(g,0,.382,0,.067,0xe83623);
 glint(g,-.031,.431,-.014,.018);
 tilt(g,-.38)
}
function lantern(g){
 const section=(a,t)=>{
  const r=(.303+.124*sin(PI*t))*(1+.023*cos(18*PI*t));
  const x=cos(a),y=sin(a);
  return [x*r,.25+r*.598*y,(t-.5)*.716];
 };
 g.patch(21,45,(u,t)=>{
  const a=u*T,p=section(a,t),n=sin(PI*t),lit=clip(.17+.66*n+.15*sin(a)-.165*cos(a));
  let c=mix(0xe04c11,0xffca1a,lit);
  c=mix(c,0xffed63,.51*n*max(0,sin(a)));
  c=mix(c,0xa7361c,.31*max(0,cos(18*PI*t)));
  return [...p,c]
 });
 for(let s of [1,-1]){
  let z=s*.373;
  g.ball(0,.241,z,.296,.171,.084,lacquer,13,6);
  g.ball(0,.26,z,.286,.153,.047,sun,12,6);
  g.tube([-.254,.337,z], [.254,.337,z],.037,.037,0x8f362b,8)
 }
 path(g,9,u=>[.203*cos(u*PI),.232,-.363-.235*sin(u*PI)],.019,0x793428);
 g.tube([0,.195,.354],[0,.149,.567],.012,.011,0x7a3427);
 bead(g,0,.184,.495,.061,0xf2431e);
 for(let j=-2;j<=2;j++)g.tube([.014*j,.17,.512],[.038*j+.03,.106,.67-.03*abs(j)],.016,.025,0xed421b,4);
 tilt(g,.136)
}
function fan(g){
 const pt=(t,u)=>{
  const a=(t-.5)*3.652,b=.933+.029*cos(26*PI*t);
  const x=sin(a)*b*u*.713,z=.247-b*u*cos(a)*.82;
  return [x,.163+.084*u+.054*(1-u)*u+.087*abs(x)+.019*cos(26*PI*t)*u,z]
 };
 g.patch(52,9,(t,u)=>{
  const c=mix(0x1756c4,0x65d8ff,clip(.53+.301*cos(26*PI*t)+.16*sin(PI*t)));
  return [...pt(t,u),u>.94?0x102f78:c]
 });
 for(let j=0;j<=13;j++){
  const t=j/13;
  g.tube([0,.178,.259],pt(t,.87),.013,.006,0xb3e5ff,4);
  g.tube([0,.164,.243],pt(t,.302),.017,.01,0xe9ac46,5)
 }
 path(g,24,u=>pt(u,1),.015,0x274899,5);
 g.tube([0,.19,.175],[0,.097,.631],.072,.052,0xb95d28,9);
 g.ball(0,.228,.216,.122,.057,.094,sun,12,5);
 const flower=(x,z,r)=>{
  for(let k=0;k<5;k++){
   const a=k*T/5;
   g.ball(x+r*cos(a),.325,z+r*sin(a),r*.734,.021,r*.74,rice,6,3)
  }
  bead(g,x,.328,z,r*.486,sun,5)
 };
 flower(-.192,-.121,.083);flower(.116,-.331,.047);flower(.235,.003,.063);
 tilt(g,.357)
}
function rabbit(g){
 for(let s of [-1,1]){
  const ear=(w,d,h,c)=>{
   g.patch(13,8,(u,t)=>{
    const x=cos(T*u)*sin(PI*t),z=cos(PI*t),y=sin(T*u)*sin(PI*t);
    return [s*(.214+.084*z)+x*w,h+.091*y-.045*z,-.297-z*d,c(x,y,z)]
   })
  };
  ear(.134,.346,.189,rice);
  ear(.071,.263,.224,glaze(0xf36187,0xffb7a3,0xcc3262,.43))
 }
 g.ball(0,.236,.144,.47,.243,.376,rice,21,13);
 for(let s of [-1,1]){
  g.ball(s*.194,.449,.136,.046,.044,.079,ink,8,5);
  glint(g,s*.19-.015,.487,.106,.016);
  g.ball(s*.303,.398,.213,.093,.033,.047,0xf6828c,8,5);
  path(g,6,t=>[s*(.023+.093*t),.473-.042*t,.281+.044*sin(PI*t)],.01,0x9e4144)
 }
 g.ball(0,.465,.231,.052,.039,.041,0xf04456,9,5);
 for(let j=0;j<5;j++){
  const a=j*T/5;bead(g,.323+.071*cos(a),.355,-.096+.071*sin(a),.053,0xe92c4b,6)
 }
 bead(g,.321,.386,-.095,.046,sun);tilt(g,-.177)
}
function blossom(g){
 for(const s of [-1,1]){
  g.patch(10,6,(u,t)=>[s*(.192+.369*t+.145*(u-.5)),.075+sin(u*PI)*.08,
   .053+.414*t-.362*(u-.5)*sin(PI*t),mix(0x21823f,0x94df26,u)]);
 }
 const rim=t=>.551-.062*cos(5*t);
 g.patch(45,13,(u,t)=>{
  const a=u*T,m=.5+.5*cos(5*a),r=.063+rim(a)*t;
  const h=.061+.379*t**.533+.058*sin(5*a)*t-.075*t**7;
  const c=mix(0x5116bc,0xdf69ff,clip(.282+.47*t-.358*m-.189*cos(a)));
  const light=clip(1.67-2.762*t+.383*m**8);
  return [r*cos(a),h,-.045+r*sin(a),mix(c,0xfffbfc,light)]
 });
 // Curled back lip keeps the flower dimensional in the low establishing shot.
 g.patch(45,4,(u,t)=>{
  const a=u*T,r=(rim(a)+.063)*(1-.45*t);
  return [r*cos(a),.365+.058*sin(5*a)*(1-t)-.22*t,-.045+r*sin(a),mix(0xae3be3,0x44118c,t)]
 });
 g.ball(0,.123,-.045,.134,.072,.134,0x7b30b8,12,5);
 for(let i=0;i<5;i++)bead(g,.058*cos(i*T/5),.234,-.045+.058*sin(i*T/5),.04,sun,6)
}
const forms=[fish,copter,lantern,fan,rabbit,blossom];
W.registerTokens('riverlight',['红金鱼','绿竹蜻蜓','橙纸灯','蓝团扇','白兔面具','紫牵牛'],(g,k)=>forms[k](g));
})(window.WindSpace);
