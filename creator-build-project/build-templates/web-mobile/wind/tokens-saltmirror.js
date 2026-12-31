/* Salt-flat miniatures. One strong gesture per silhouette and enough
 * contrast to pick them against pale salt in either lighting mode. */
(function(W){
'use strict';
const {PI,cos,sin,sqrt,max,min,abs}=Math,T=2*PI;
const {glaze,mix,tint,clip}=W;
const {throwForm,eye,dot,disc,rotate,path,cream,black,milk,gold}=W.carving;
function flamingo(g){
 const rose=glaze(0xdc4554,0xff857d,0x9f384d,.149);
 const blush=glaze(0xe26559,0xffb09a,0xb83943,.136);
 const leg=0xac4551;
 path(g,[[.076,.17,.046],[.068,.151,.234],[.092,.127,.403],[.019,.125,.414]],.026,leg,7);
 path(g,[[.004,.163,.061],[-.116,.144,.217],[.05,.13,.29]],.024,leg,6);
 g.tube([.096,.22,.026],[.365,.192,.086],.097,.022,0xad4252,12);
 g.ball(.057,.212,.032,.228,.18,.152,rose,20,14);
 g.ball(.114,.341,.041,.155,.056,.085,blush,17,9);
 // Wrapped neck with a black-tipped beak. Each successive ring follows
 // the tangent so the S reads even when the board is foreshortened.
 const knots=[[-.046,.108,.11],[-.147,.038,.077],[-.157,-.056,.059],[-.096,-.152,.051],[-.099,-.237,.062],[-.18,-.274,.063]];
 g.patch(11,knots.length-1,(u,v,i,j)=>{
  const [x,z,r]=knots[j],p=knots[max(0,j-1)],q=knots[min(knots.length-1,j+1)],a=Math.atan2(q[1]-p[1],q[0]-p[0]);
  const b=u*T;
  return [x-r*sin(a)*cos(b),.244+.051*v+r*sin(b),z+r*cos(a)*cos(b),blush(cos(b)*(-sin(a)),sin(b),cos(a)*cos(b))]
 });
 g.ball(-.218,.311,-.246,.11,.095,.104,blush,16,10);
 eye(g,-.222,.405,-.243,.021);
 throwForm(g,[[-.22,-.289,.333,.055,.043,0xfff3c9],[-.17,-.321,.35,.054,.044,0xffa43e],[-.142,-.323,.35,.044,.036,0x4a2136],[-.088,-.294,.335,.013,.02,0x321b30]],9);
 rotate(g,-.039)
}
function cushion(g){
 const l=glaze(0x66a853,0xb9d579,0x25735b,.113);
 const d=glaze(0x438952,0x9abd63,0x216554,.086);
 // Soft trefoil silhouette with a central blossom.
 g.ball(0,.191,-.127,.205,.184,.204,l,20,11);
 g.ball(-.158,.181,.106,.192,.173,.18,d,19,10);
 g.ball(.154,.181,.106,.193,.173,.18,l,19,10);
 g.ball(0,.209,.052,.146,.154,.137,l,14,8);
 for(let i=0;i<5;i++){
  const a=T*i/5-.306;
  g.ball(.062*cos(a),.371,.062*sin(a),.044,.023,.045,0xfff6d6,10,6)
 }
 g.ball(0,.389,0,.044,.026,.044,0xed9f37,11,6);rotate(g,-.247)
}
function strawHat(g){
 const amber=0xe4a23a,high=0xffdf78,low=0xaa5c23;
 // A loose woven brim rising on the right, and a silk ribbon around the crown.
 g.patch(36,11,(u,v,i,j)=>{
  const a=T*u,x=cos(a),s=sin(a),r=.209+.211*v;
  const lift=(.026*sin(2*a)+.041*max(0,x)**3)*v**2;
  return [x*r,.084+lift,.047+.769*s*r,tint(mix(amber,high,.42+.33*v),.959+.017*cos(j*PI)-.072*x)]
 });
 g.patch(36,2,(u,v)=>{
  const a=T*u,x=cos(a),s=sin(a);
  return [.42*x,.084+.026*sin(2*a)+.041*max(0,x)**3-.036*v,.047+.323*s,v>.5?low:0xe4ac45]
 });
 const rolls=[[.213,.071,.178],[.239,.089,.191],[.228,.122,.19],[.207,.139,.188],[.192,.254,.16],[.127,.306,.096],[.002,.318,.002]];
 g.patch(29,rolls.length-1,(u,v,i,j)=>{
  const [r,h,d]=rolls[j],a=u*T,x=cos(a),s=sin(a);
  return [r*x,h,.019-.128*v+s*d,tint(j===1?0x9d3e2a:j===2||j===3?0xc95332:j>=5?high:amber,.957-.146*x-.064*s)]
 });
 rotate(g,.13)
}
function bicycle(g){
 const tire=0x2d5686,frame=0x4286b9;
 for(const sign of [-1,1]){
  const x=.228*sign;
  g.patch(26,10,(u,v)=>{
   const a=u*T,b=v*T,r=.152+.039*cos(b);
   return [x+cos(a)*r,.157+.039*sin(b),.099+sin(a)*r,tint(tire,.88+.244*sin(b)-.089*cos(a))]
  });
  g.ball(x,.198,.099,.049,.045,.049,frame,10,6)
 }
 // A clean open triangle and a single sweeping fork. At 22 px a spoke
 // would be smaller than a pixel. Keep the wheels visibly separate.
 const axle=[-.023,.216,.084],head=[.141,.224,-.088],post=[-.116,.219,-.088];
 path(g,[axle,head,post,[-.228,.209,.099],axle,post],.03,frame,9);
 path(g,[[.228,.204,.099],head,[.108,.234,-.188],[.182,.239,-.196]],.032,tire,9);
 path(g,[post,[-.143,.235,-.172]],.029,frame,9);
 g.ball(-.143,.243,-.168,.09,.046,.041,tire,12,8);
 g.ball(...axle,.053,.043,.052,frame,12,7);
 rotate(g,-.071)
}
function alpaca(g){
 const fleece=glaze(0xf8f0dc,0xfffcee,0xb69583,.115);
 const nose=glaze(0xe6b790,0xfcd8af,0xba8369,.086);
 for(const s of [-1,1]){
  const x=s*.168;
  g.ball(x,.185,-.204,.079,.077,.167,fleece,11,8);
  g.ball(x,.247,-.238,.035,.019,.083,0xe29882,8,5)
 }
 g.ball(0,.149,.238,.193,.133,.106,fleece,13,6);
 g.ball(0,.164,.231,.222,.123,.059,0x518883,14,6);
 g.ball(0,.201,.023,.294,.202,.239,fleece,21,13);
 for(let i=-1;i<=1;i++)g.ball(i*.102,.269,-.139+.025*i*i,.106,.097,.087,fleece,11,7);
 for(let s of [-1,1])g.ball(s*.132,.388,.039,.03,.025,.04,0x3f2d36,10,6);
 g.ball(0,.38,.128,.101,.069,.078,nose,14,8);
 g.ball(0,.445,.113,.036,.018,.023,0x503037,9,5)
}
function crystal(g){
 const white=0xffeeff,blue=0x554683,lavender=0xc89cde,purple=0x895eae;
 function pillar(x,y,z,r,h,a,phase){
  const w=sin(a),s=cos(a),p=(u,t,b)=>[x+r*u*s+h*t*w,y+r*b+.147*t,z+r*u*w-h*t*s];
  const vertex=(j,k)=>{
   const a=T*j/5+phase;
   return p(cos(a)*(k?.963:.739),k?.738+.084*sin(a):.025,sin(a));
  };
  const point=p(.037,1,0);
  for(let i=0;i<5;i++){
   const k=sin(T*(i+.5)/5+phase);
   const l=mix(blue,purple,clip(.551+.4*k)),v=mix(0x9971b9,lavender,clip(.31+.53*k-.36*cos(T*i/5+phase)));
   const A=vertex(i,0),B=vertex(i+1,0),C=vertex(i+1,1),D=vertex(i,1);
   g.panel(A,B,C,D,l,v);
   const cap=mix(v,white,clip(.286+.37*k));
   g.indices.push(g.v(...C,v),g.v(...D,cap),g.v(...point,white));
   if(k>.35)g.tube(C,point,.007,.001,0xfcecfd,4)
  }
 }
 g.ball(0,.125,.219,.289,.137,.085,glaze(0x745598,0xc093d4,0x493975),12,6);
 pillar(.013,.131,.245,.143,.641,.069,.13);
 pillar(.103,.141,.227,.126,.432,.754,.47);
 pillar(-.107,.146,.235,.123,.449,-.657,.24);
 rotate(g,.08)
}
const forms=[flamingo,cushion,strawHat,bicycle,alpaca,crystal];
W.registerTokens('saltmirror',['火烈鸟','绿垫草','黄草帽','蓝单车','白羊驼','紫水晶'],(g,k)=>forms[k](g));
})(window.WindSpace);
