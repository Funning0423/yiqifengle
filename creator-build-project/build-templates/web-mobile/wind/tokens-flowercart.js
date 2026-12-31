/* Tools and blooms on the willow mat. Open finger loops, the ribbon
   core and both handles on the can are holes through the actual mesh. */
(function(W){
'use strict';
const {PI,sin,cos,hypot,max,pow,abs}=Math,T=2*PI;
const {mix,tint,smooth}=W;
function finish(shadow,body,light,shine=0){
 return (x,y,z)=>{
  const l=(-.53*x+.756*y-.384*z)/(hypot(x,y,z)||1);
  const hue=mix(mix(shadow,body,smooth(.56+.87*l)),light,smooth((l-.29)*1.377));
  return mix(hue,0xfff6d5,shine*pow(max(0,l),22))
 }
}
const red=finish(0x793730,0xc94f40,0xf79465,.14),
 steel=finish(0x364658,0x718b99,0xd8e5de,.28),
 linen=finish(0x9c7569,0xf0d6ad,0xfffdeb),
 ochre=finish(0x975022,0xe49a37,0xffda70),
 sage=finish(0x1d5148,0x3f865f,0x91b977,.17),
 iris=finish(0x393461,0x595fa8,0xa2aeef);
function loop(g,x,y,z,w,d,r,paint){
 g.patch(22,8,(u,v)=>{
  const a=T*u,b=T*v,i=cos(a),k=sin(a),s=cos(b),h=sin(b);
  return [x+(w+r*s)*i,y+r*h,z+(d+r*s)*k,paint(i*s,h,k*s)]
 })
}

function shears(g){
 // The blade bevels come to a round cap, with a clear gap at the tips.
 const blade=[[.035,0,.039],[-.043,.018,.068],[-.118,.052,.067],
  [-.244,.127,.057],[-.342,.184,.045],[-.373,.202,.038],
  [-.389,.206,.027],[-.398,.209,0]];
 for(const s of [-1,1]){
  const y=.078+.021*s;
  loop(g,s*.159,y,.219,.111,.132,.049,red);
  g.tube([s*.098,y,.121],[0,y,-.026],.051,.046,0xbc473d,12);
  g.patch(14,blade.length-1,(u,v,i,j)=>{
   const [z,d,r]=blade[j],x=cos(T*u),h=sin(T*u);
   return [-s*(d+r*x),y+.57*r*h,z,steel(-s*x,h,.27*x-.43*v)]
  })
 }
 g.ball(0,.126,-.024,.073,.039,.074,0x544339,14,6);
 g.ball(0,.157,-.024,.048,.028,.048,ochre,12,6)
}

function daisy(g){
 // Eight cupped petals around a domed centre. The darker rolled edge
 // keeps the cream petals distinct from the pale weave between them.
 for(let i=0;i<8;i++){
  const a=i*PI/4,x=cos(a),z=sin(a);
  g.patch(12,9,(u,v)=>{
   const d=.061+.338*v,p=pow(max(0,sin(PI*v)),.59)*(.8+.42*v);
   const k=cos(T*u),h=sin(T*u),w=.095*p*k;
   return [d*x-z*w,.086+.066*p*h+.036*v+.037*p*k*k,d*z+x*w,
    linen(-z*k,h-.31+.25*v,x*k+.25-.51*v)]
  })
 }
 g.ball(0,.139,0,.151,.119,.151,ochre,20,10)
}

function ribbon(g){
 // Two wide turns of rose satin, an exposed paper core and a tail
 // unrolling along the right tangent, with a V cut into the free end.
 const rows=[[.099,.016,0x704036],[.266,.016,0x6d2b42],[.284,.04,0x9d374f],
  [.285,.19,0xb94d66],[.28,.213,0xf29394],[.257,.217,0xd46274],
  [.224,.214,0xb6405f],[.214,.212,0x963149],[.21,.216,0xef8788],
  [.18,.215,0xc54e69],[.147,.214,0xb03b59],[.135,.215,0xf6cba0],
  [.104,.213,0xffdab0],[.099,.195,0x9b6349],[.099,.033,0x623934],[.099,.016,0x704036]];
 g.patch(32,rows.length-1,(u,v,i,j)=>{
  const [r,y,c]=rows[j],x=cos(T*u),z=sin(T*u);
  const glint=pow(abs(.944*x+.33*z),8);
  return [-.092+r*x,y,-.056+r*z,tint(c,.933-.102*x-.061*z+.128*glint)]
 });
 g.patch(14,8,(u,v)=>{
  const w=2*v-1,t=u+.167*abs(w)*pow(u,4),a=1.46*smooth(1.3*t);
  const x=.186+.104*t*t-.093*w*sin(a),y=.116-.066*t+.093*w*cos(a)+.025*sin(T*t);
  const c=mix(0xa53250,0xfa9b9d,.21+.5*pow(.5+.5*cos(8*t-1.34*w),2)+.25*pow(abs(w),6));
  return [x,y,-.096+.389*t+.033*w*sin(a),c]
 })
}

function bellflower(g){
 // The calyx hangs from a short, arched stem. A rolled five-lobed
 // mouth returns inside the bell, leaving a shaded hollow at its lip.
 g.patch(14,8,(u,v)=>{
  const a=PI*(.94*u+.061),r=.147+.028*cos(T*v);
  return [.14+r*cos(a),.173+.028*sin(T*v),-.202-r*sin(a),sage(cos(a)*cos(T*v),sin(T*v),-sin(a)*cos(T*v))]
 });
 for(const s of [-1,1])g.patch(12,8,(u,v)=>{
  const p=sin(v*PI),x=cos(T*u),y=sin(T*u);
  return [s*(.013+.195*v-.031*p*x),.18+.051*p*y,-.215+.155*v+.061*p*x,sage(-s*x,y,x)]
 });
 const rows=[[-.214,0],[-.191,.091],[-.146,.143],[-.075,.184],[.023,.201],
  [.106,.218],[.167,.26,.53],[.203,.304,.91],[.237,.307,1],
  [.249,.282,1],[.23,.242,.93],[.184,.203,.55],[.125,.155],[.04,0]];
 g.patch(40,rows.length-1,(u,v,i,j)=>{
  const [d,r,f=0]=rows[j],a=T*u,x=cos(a),h=sin(a),l=cos(5*a+PI*.5);
  const w=r*(1+.102*f*l),b=d+.052*f*l;
  const color=iris(x,h-.19*l,.32+.28*l);
  const lip=j===8||j===9;
  return [w*x,.195+.235*b+.741*w*h,b-.242*w*h,
   lip?mix(color,0xb0b8f2,.53):j>9?mix(color,0x352858,.67):color]
 });
 g.tube([0,.209,.081],[0,.271,.31],.025,.019,0xf2b85e,8);
 g.ball(0,.27,.308,.043,.039,.046,ochre,12,7)
}

function wateringCan(g){
 loop(g,.252,.155,.067,.146,.151,.042,sage);
 loop(g,.037,.162,-.144,.144,.136,.036,sage);
 g.tube([-.098,.16,.159],[-.352,.16,-.146],.081,.036,0x438966,12);
 g.tube([-.325,.16,-.12],[-.4,.16,-.203],.036,.102,0x306e59,12);
 // A broad brass sprinkler rose, with an oblong, rounded edge.
 g.patch(16,8,(u,v)=>{
  const b=PI*(v-.5),w=cos(T*u)*cos(b),h=sin(T*u)*cos(b),d=sin(b);
  return [-.399+.084*w+.035*d,.16+.101*h,-.205-.075*w+.038*d,ochre(.75*w+.67*d,h,.75*d-.67*w)]
 });
 const rows=[[-.17,.0,0],[-.17,.189,.139],[-.157,.212,.161],[-.13,.214,.164],
  [-.113,.196,.153],[.136,.217,.166],[.151,.232,.173],[.181,.23,.172],
  [.195,.207,.156],[.195,0,0]];
 g.patch(24,rows.length-1,(u,v,i,j)=>{
  const [d,w,r]=rows[j],x=cos(T*u),y=sin(T*u);
  const c=sage(x,y,d*1.9);
  return [.045+x*w,.175+y*r,d+.066,j===2||j===6?mix(c,0xe8f6ce,.32):j===4||j===8?tint(c,.73):c]
 })
}

function strawHat(g){
 // A shallow oval brim, a raised crown and a wide blue-green hatband.
 // The crown leans away from the player to show the band from above.
 const rows=[[0,0,0x74452c],[.313,.012,0x946036],[.388,.019,0xab6932],
  [.405,.044,0xc88946],[.396,.059,0xffda89],[.372,.063,0xeaa647],
  [.333,.069,0xf6c665],[.276,.085,0xefaf53],[.241,.101,0xa36331],
  [.238,.108,0x1c4b46],[.231,.181,0x35756a],[.222,.192,0x184745],
  [.216,.198,0xdd9140],[.207,.243,0xf2b455],[.18,.286,0xfcd382],
  [.111,.31,0xffdc8a],[0,.315,0xf8c869]];
 g.patch(32,rows.length-1,(u,v,i,j)=>{
  const [r,y,c]=rows[j],x=cos(T*u),z=sin(T*u),crown=smooth((y-.085)*4.3);
  return [x*r,y+.032*r*x*x,.808*r*z-.087*crown,tint(c,.97-.15*x-.09*z)]
 });
 for(const s of [-1,1])g.ball(.159+.049*s,.168,.125-.027*s,.058,.038,.049,sage,12,7);
 g.ball(.159,.186,.125,.036,.038,.036,ochre,10,6)
}
const figures=[shears,daisy,ribbon,bellflower,wateringCan,strawHat];
W.registerTokens('flowercart',['花剪','雏菊','缎带卷','风铃草','花壶','草帽'],(g,k)=>figures[k](g));
})(window.WindSpace);
