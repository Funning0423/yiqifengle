/* Objects from the lighthouse station, bell pass, little railway and island.
 * Geometry, including the enamel, stitching and fittings, shares one mesh.
 * The viewpoint is above and in front. +z is the near edge of a tile. */
(()=>{'use strict';
const W=window.WindSpace,{tint,mix,clip}=W;
const {sin,cos,sqrt,pow,abs,PI,min,max,sign}=Math,tau=2*PI;
const ink=0x28213f,violet=0x332e6d,shell=0xfff4d4,gleam=0xfffeed,lemon=0xffdf72,brass=0xe99032,oak=0x753831;
const paint=(...v)=>W.glaze(...v);
const white=()=>paint(0xfff6e1,0xfffef6,0x77668b,.56);
const gold=()=>paint(0xf3a521,0xffea77,0x91331f,.96);
const green=()=>paint(0x63bc36,0xd1f157,0x134d41,.48);
const jade=()=>paint(0x13bfc3,0x83fff2,0x103b73,.77);
const scarlet=()=>paint(0xec2341,0xff795c,0x760f36,.64);
const navy=()=>paint(0x3c4cc3,0x9eabff,0x231745,.72);
const qpow=(x,e)=>sign(x)*pow(abs(x),e);
function rot(g,i,a,x=0,z=0){
 const p=g.positions,c=cos(a),s=sin(a);
 for(;i<p.length;i+=3){const u=p[i]-x,v=p[i+2]-z;p[i]=x+u*c-v*s;p[i+2]=z+u*s+v*c;}
}
// Fit the finished silhouette, including projecting handles, to a single cell.
function finish(g,i,a,w=.776){
 if(a)rot(g,i,a);
 const p=g.positions,lo=[9,9,9],hi=[-9,-9,-9];
 for(let j=i;j<p.length;j+=3)for(let n=0;n<3;n++){
  lo[n]=min(lo[n],p[j+n]);hi[n]=max(hi[n],p[j+n]);
 }
 const sx=w/max(hi[0]-lo[0],hi[2]-lo[2]),sy=min(sx,.521*w/.802/(hi[1]-lo[1]));
 for(let j=i;j<p.length;j+=3){
  p[j]=(p[j]-(lo[0]+hi[0])*.5)*sx;p[j+1]=(p[j+1]-lo[1])*sy;p[j+2]=(p[j+2]-(lo[2]+hi[2])*.5)*sx;
 }
}
function register(id,models){
 W.registerTokens(id,models.map(v=>v[0]),(g,k)=>{
  const [,angle,sculpt,w]=models[k],i=g.positions.length;sculpt(g);finish(g,i,angle,w);
 });
}
function oval(g,x,y,z,w,h,d,c,a=0,n=12,m=7){
 const i=g.positions.length;g.ball(x,y,z,w,h,d,c,n,m);if(a)rot(g,i,a,x,z);
}
function dot(g,x,y,z,r=.024,c=gleam){g.ball(x,y,z,r,r*.66,r,c,7,4);}
function eye(g,x,y,z,r=.035){
 g.ball(x,y,z,r,r*.73,r*1.08,0x281533,9,5);dot(g,x-r*.24,y+r*.61,z-r*.31,r*.4,0xffffff);
}
function wire(g,pts,r,c,n=6,end=r){
 for(let i=1;i<pts.length;i++)g.tube(pts[i-1],pts[i],r,i===pts.length-1?end:r,c,n);
}
// A continuous round bead, optionally oval. Normals stay in tile space.
function bead(g,x,y,z,r,w,h,finish,n=24,m=7,d=1){
 g.patch(n,m,(u,v)=>{
  const a=tau*u,b=tau*v,ca=cos(a),sa=sin(a),cb=cos(b);
  return [x+ca*(r+w*cb),y+h*sin(b),z+sa*(d*r+w*cb),finish(ca*cb,sin(b),sa*cb,a,b)];
 });
}
// A bevelled sheet-metal or leather outline. Rows are [height,scale,glaze].
function cushion(g,x,z,w,d,rows,e=.29,n=20){
 g.patch(n,rows.length-1,(u,v,i,j)=>{
  const [h,s,c]=rows[j],a=tau*u,b=qpow(cos(a),e),f=qpow(sin(a),e);
  return [x+w*s*b,h,z+d*s*f,tint(c,.97-.087*b-.048*f)];
 });
}
const line=(g,p,q,r,c,n=6)=>g.tube(p,q,r,r,c,n);
function buoy(g){
 const red=scarlet(),iv=white(),warm=gold();
 // Hemp wound on four short canvas sleeves. Keep a genuine hole in the ring.
 bead(g,0,.137,0,.356,.019,.019,warm,44,5);
 for(let j=0;j<4;j++){
  for(const [s,t,cloth] of [[-.236,.236,true],[.236,PI/2-.236,false]]){
   g.patch(cloth?5:13,10,(u,v)=>{
    const a=j*PI/2+s+(t-s)*u,b=tau*v,ca=cos(a),sa=sin(a),cb=cos(b);
    const radius=(cloth?.116:.109)+.003*sin(PI*u),r=.241+radius*cb;
    const c=(cloth?iv:red)(ca*cb,sin(b),sa*cb);
    return [ca*r,.132+radius*sin(b),sa*r,cloth?mix(c,0xe49745,.17*abs(u*2-1)):c];
   });
  }
  const a=j*PI/2;oval(g,.355*cos(a),.156,.355*sin(a),.037,.027,.046,iv,a,7,4);
 }
 dot(g,-.173,.243,-.176,.022);
}
function turtle(g){
 const skin=paint(0x62ba42,0xd1f478,0x135047,.43);
 for(const s of [-1,1]){
  oval(g,.262*s,.114,-.102,.089,.072,.192,skin,-.57*s,10,6);
  oval(g,.202*s,.097,.211,.072,.061,.114,skin,-.5*s,8,5);
 }
 oval(g,0,.179,-.29,.143,.115,.138,skin);
 for(const s of [-1,1])eye(g,.080*s,.264,-.316,.026);
 const car=green();
 // A segmented green carapace, with a raised honey-coloured edge.
 bead(g,0,.148,.049,.233,.026,.039,gold(),26,5,1.14);
 g.patch(36,10,(u,v)=>{
  const a=u*tau,b=v*PI/2,r=cos(b),l=sin(b),x=cos(a)*r,z=sin(a)*r;
  const cut=abs(v-.5)<.012||v<.5&&abs(sin(a*3))<.02;
  const c=cut?0x216638:car(x,l,z);
  return [x*.246,.14+.223*l-(cut?.009:0),.049+z*.284,mix(c,0xd9f560,!cut&&v>.5?.085:0)];
 });
 // Close the shell below the rolled edge.
 g.ball(0,.126,.047,.222,.085,.254,0x426d36,12,5);
 dot(g,-.06,.356,-.022,.022,0xebffb9);
}
function whale(g){
 const p=navy(),fin=paint(0x3042b7,0x7586ff,0x24154d,.55);
 // Root of the flukes is lifted above the rounded head.
 g.patch(16,12,(u,v)=>{
  const a=tau*u,s=sin(a),c=cos(a),r=pow(sin(v*PI),.51)*(.332-.135*v),x=r*c;
  const y=.188+.15*pow(v,4)+.76*r*s;
  return [x,y,.365-.664*v,s<-.22?mix(0x7978a9,0xe9f6ff,.53+.43*c):p(c,s,.62-v)];
 });
 for(const side of [-1,1]){
  oval(g,.12*side,.325,-.292,.145,.053,.08,fin,-.48*side,10,6);
  oval(g,.239*side,.143,.018,.125,.054,.07,fin,-.42*side,10,5);
  eye(g,.156*side,.322,.216,.031);
 }
 // Crescent winking along the forehead.
 oval(g,-.082,.381,.104,.027,.015,.06,0xceebff,.39,8,4);
 line(g,[-.042,.329,-.091],[.037,.329,-.091],.015,ink);
}
function gull(g){
 const plumage=white(),slate=paint(0x544b75,0x8493c0,0x232249,.35);
 for(const s of [-1,1]){
  // Two banks of flight feathers around a thick, bent leading edge.
  g.patch(12,10,(u,v)=>{
   const a=tau*u,l=sin(PI*v)**.52,w=(.167-.067*v)*l;
   const z=-.117*sin(4*v)+.068*v+.009*cos(a)*sin(16*v);
   const c=(v>.76?slate:plumage)(s*v,sin(a),cos(a));
   return [s*(.039+.376*v),.169+.071*sin(v*4.1)+sin(a)*w*.55,z+w*cos(a),c];
  });
  oval(g,s*.059,.124,.203,.057,.046,.136,plumage,-s*.39,8,5);
 }
 oval(g,0,.174,.035,.112,.112,.221,plumage);
 oval(g,0,.272,-.173,.123,.109,.137,plumage);
 g.tube([0,.259,-.247],[0,.236,-.381],.066,.016,0xffae23,8);
 for(const s of [-1,1])eye(g,s*.063,.35,-.201,.022);
}
function wheel(g){
 const honey=gold(),spoke=paint(0xcf6117,0xffda51,0x6a271b,.69);
 for(let j=0;j<8;j++){
  const a=tau*j/8,x=cos(a),z=sin(a),at=(r,h=.13)=>[r*x,h,r*z];
  g.tube(at(.07),at(.326),.043,.026,0xe58b24,7,1.24);
  oval(g,...at(.34),.058,.036,.035,honey,a,9,5);
 }
 bead(g,0,.138,0,.253,.048,.052,spoke,36,9);
 bead(g,0,.18,0,.254,.012,.012,honey,32,4);
 oval(g,0,.154,0,.117,.101,.117,honey);
 oval(g,0,.236,0,.064,.048,.064,0x783129,0,10,5);
 dot(g,-.007,.28,-.008,.032,lemon);
}
function scallop(g){
 const sea=jade();
 // Ribbed fan with a continuous pearl lip. Grid follows the centre of each rib.
 for(const top of [1,-1])g.patch(54,top>0?11:4,(u,v)=>{
  const a=(u-.5)*2.38,flute=.5-.5*cos(9*tau*u),r=.622+.052*flute;
  const x=sin(a)*r*v*.686,z=.312-cos(a)*r*v;
  const b=(.12+.184*sin(PI*v)**.73)*sin(PI*u)**.54;
  let color=sea(.54*sin(a)+.45*sin(tau*9*u),.51+.45*flute,.63-v);
  color=mix(color,0x075688,.51*(1-flute)*v**.53);
  color=mix(color,0xffebcc,.71*(1-v)**3);
  if(v>=.998)color=top>0?0x9cfced:0x10375c;
  return [x,.134+top*(top>0?b:.105)*sin(PI*v)**.64+.039*v*flute*sin(v*PI)**.44,z,top>0?color:0x097b93];
 });
 for(const s of [-1,1])oval(g,.104*s,.139,.23,.121,.041,.064,sea,-.25*s,8,5);
 bead(g,0,.169,.282,.05,.016,.013,gold(),12,4,.65);
}
register('coast',[
 ['救生圈',-.54,buoy,.76],['海龟',-.48,turtle],['蓝鲸',.36,whale],['海鸥',.24,gull,.795],['船舵',.12,wheel,.792],['扇贝',-.24,scallop]
]);

function mitten(g){
 const red=paint(0xc1493a,0xff9779,0x78233c,.33);
 // Thumb opening gathers at the palm. The rib knit turns back over itself.
 cushion(g,-.043,-.063,.241,.304,[
  [.019,.28,0x802344],[.044,.88,0x791031],[.101,.989,0x9b333d],
  [.169,1,0xbf423e],[.233,.92,0xdc4e44],[.286,.71,0xea6952],[.312,.42,0xf57866],[.318,0,0xff8b72]
 ],.69,26);
 oval(g,.206,.155,.06,.105,.103,.162,red,.545);
 cushion(g,-.038,.266,.227,.103,[
  [.026,0,0x581437],[.064,1,0x841337],[.129,1,0x983041],[.237,.982,0xa83b44],[.269,.87,0xd4554e],[.274,0,0xe5755c]
 ],.4);
 for(let j=-3;j<=3;j++)oval(g,j*.056-.038,.256,.269,.021,.026,.075,red,0,7,4);
 for(let i=0;i<4;i++){
  const x=.107*cos(PI*i/4),z=.107*sin(PI*i/4);
  line(g,[x-.043,.319,z-.092],[-x-.043,.319,-z-.092],.015,shell);
  dot(g,x-.043,.319,z-.092,.019,shell);dot(g,-x-.043,.319,-z-.092,.019,shell);
 }
 dot(g,-.043,.336,-.092,.03,lemon);
}
function fir(g){
 oval(g,0,.077,.265,.074,.065,.123,0x874025,0,9,5);
 // Stacked skirts bend away from the viewer so the tiers read in plan.
 for(let i=0;i<3;i++){
  const y=.054+.124*i,z=.196-.172*i,r=.395-.076*i;
  const lo=[0x173e40,0x155447,0x30734e][i],hi=[0x439571,0x6aad74,0x90c570][i];
  g.patch(40,8,(u,v,k,j)=>{
   const a=tau*u,flute=.5+.5*cos(5*a+i*.143);
   const b=(1-pow(v,1.32))*(.853+.147*flute**.65);
   const h=y+.194*v+.024*(1-flute)*(1-v);
   const green=mix(lo,hi,clip(.23+.22*flute+.61*v-.21*cos(a)-.18*sin(a)));
   const c=j===0?lo:j===1&&i!==1&&flute>.47?0xe4f9ea:j>=7&&i===2?gleam:green;
   return [cos(a)*r*b,h,z+sin(a)*b*r*.47-.214*v,c];
  });
 }
 for(const [x,y,z] of [[-.14,.134,.177],[.21,.108,.253],[-.096,.241,.015],[.072,.302,-.053]]){
  dot(g,x,y,z,.035,shell);
 }
}
function goggles(g){
 for(const s of [-1,1]){
  // Wide canvas tabs and the little brass sliders.
  g.box(.345*s,.09,0,.087,.111,.182,0x3e2b72);
  g.box(.362*s,.146,0,.031,.022,.176,0xfac15f);
 }
 const rows=[[0,.078,0x180f37],[.89,.052,0x251536],[.995,.109,0x241c59],[1,.193,0x29395e],[.96,.243,0x6175b4],[.847,.271,0x24224b],[.812,.225,0x121d59],[.716,.249,0x35548c],[.47,.286,0x4c74ab],[0,.302,0x86abdb]];
 // One compound curved visor with a physical notch above the bridge.
 function surface(a,r,h){
  const x=.354*qpow(cos(a),.79)*r,z=.229*qpow(sin(a),.74)*r;
  const notch=.127*max(sin(a),0)**11*r;
  return [x,h-.031*(x/.36)**2,z-notch];
 }
 g.patch(36,rows.length-1,(u,v,i,j)=>{
  const a=tau*u,[r,h,col]=rows[j],p=surface(a,r,h);
  const k=clip(.33-.44*cos(a)-.49*sin(a));
  return [...p,j>5?mix(col,0xadcce3,k*k*.64):tint(col,.94+.14*k)];
 });
 // Short silver-blue reflections on the glass.
 for(const s of [-1,1]){
  oval(g,.151*s,.291,-.074,.025,.01,.071,0xc3edff,.58,8,5);
  oval(g,.151*s+.062,.286,-.073,.011,.009,.04,0xa5c3ff,.58,7,4);
 }
}
function snowhare(g){
 const powder=paint(0xfff8e7,0xfffffc,0x977788,.28);
 oval(g,0,.156,.06,.241,.163,.26,powder,0,16,9);
 oval(g,0,.249,-.046,.216,.147,.193,powder,0,16,9);
 for(const s of [-1,1]){
  const a=s*.385;
  oval(g,s*.115,.254,-.246,.087,.065,.164,powder,a,10,7);
  oval(g,s*.124,.306,-.258,.041,.024,.12,0xf8aba6,a,10,5);
  oval(g,s*.126,.171,.243,.074,.061,.101,powder,-s*.16,8,5);
  oval(g,s*.104,.368,.023,.027,.02,.036,0x52283c,0,9,5);
  dot(g,s*.104-.006,.386,.019,.009);
  oval(g,s*.136,.331,.083,.033,.011,.019,0xf8a598,0,7,4);
 }
 dot(g,0,.355,.099,.021,0xb6676a);
 wire(g,[[-.028,.335,.128],[0,.35,.112],[.027,.335,.128]],.007,oak,5);
}
function bell(g){
 const metal=paint(0xe29a35,0xffeb91,0x904029,.73),ribbon=paint(0xb64435,0xff8d60,0x722630,.26);
 // A tilted bell: the crown falls away, the clapper peeks below a flared skirt.
 g.patch(26,11,(u,v)=>{
  const a=tau*u,ca=cos(a),sa=sin(a),r=.11+.165*pow(v,.7)+.038*v**7-.061*max(1-4*v,0)**2;
  const c=metal(ca,sa,v-.47);
  return [ca*r,.205+sa*r*.65,-.294+v*.486, v<.13?0x9a4c24:v>.89?mix(c,0xfab54a,.37):c];
 });
 oval(g,0,.202,.19,.288,.142,.105,0x80391c);
 oval(g,0,.207,.26,.095,.089,.105,metal);
 bead(g,0,.241,-.303,.073,.022,.026,metal,16,6);
 for(const s of [-1,1])oval(g,.105*s,.315,-.229,.125,.041,.068,ribbon,-s*.24,9,5);
 dot(g,0,.335,-.219,.053,0xf04a30);
 // Rolled brass mouth, tipped forward with the bell itself.
 g.patch(23,6,(u,v)=>{
  const a=tau*u,b=tau*v,r=.303+.031*cos(b);
  return [cos(a)*r,.203+.606*r*sin(a),.189+.035*sin(b),metal(cos(a)*cos(b),sin(a)*cos(b),sin(b))];
 });
}
function frost(g){
 const ice=paint(0x2796b9,0x9aedf8,0x274d77,.53);
 // Prismatic ridges, little opposing branches and a faceted frozen heart.
 for(let j=0;j<6;j++){
  const a=j*tau/6;
  const xy=(r,w,h)=>[cos(a)*r-sin(a)*w,h,sin(a)*r+cos(a)*w];
  function facet(p,q,w){
   const dx=q[0]-p[0],dz=q[1]-p[1],d=Math.hypot(dx,dz);
   const f=(t,x,h)=>xy(p[0]+dx*t-x*dz/d,p[1]+dz*t+x*dx/d,h);
   g.patch(6,3,(u,v,i,k)=>{
    const b=u*tau,r=k<3?w:0,x=r*cos(b);
    const h=.152+.8*r*sin(b);
    return [...f([0,.57,.87,1][k],x,h),k===3?0xbbffff:ice(cos(a+b),sin(b),sin(a+b))];
   });
  }
  facet([.014,0],[.392,0],.061);
  for(const s of [-1,1])facet([.137,0],[.26,s*.119],.037);
 }
 g.turned(0,0,0,[[.142,.094,0x175584],[.147,.194,0x2082b2],[.119,.247,0x53bdd7],[.061,.281,0x9dfdf3],[0,.305,0xe0ffff]],6,PI/6);
}
register('snow',[
 ['连指手套',-.19,mitten],['雪松',.069,fir,.786],['护目镜',-.113,goggles],['雪兔',-.089,snowhare],['金铃',.151,bell],['冰晶',.115,frost,.795]
]);

function locomotive(g){
 const i=g.positions.length;
 const red=scarlet();
 // Lacquered toy engine. Tip the axle towards the camera, keeping both
 // wheel rims round and the boiler, smoke stack and cab in true volume.
 g.box(0,.145,0,.75,.085,.327,0x842137);
 g.box(-.2,.277,0,.296,.315,.295,0xe51932);
 g.box(-.2,.461,0,.352,.065,.366,0xc81132);
 g.box(-.2,.489,0,.319,.028,.331,0xfb4648);
 oval(g,.132,.251,0,.284,.142,.149,red,0,16,8);
 for(const s of [-1,1]){
  g.box(-.2,.336,.151*s,.193,.135,.018,0xffdc73);
  g.box(-.2,.332,.163*s,.153,.106,.014,0x273357);
  g.box(-.2,.329,.174*s,.019,.106,.008,lemon);
  for(const x of [-.231,.011,.231]){
   const z=.18*s;
   oval(g,x,.112,z,.11,.112,.038,0x2c1834,0,12,6);
   oval(g,x,.112,z+.024*s,.074,.074,.022,red,0,8,5);
   dot(g,x,.113,z+.051*s,.033,lemon);
  }
 }
 g.turned(.22,0,0,[[.067,.32,0x45172f],[.059,.412,0xc6262a],[.104,.466,0xeb2933],[.101,.49,0xffbe45],[.08,.502,0xff9434],[0,.48,ink]],10);
 oval(g,.023,.392,0,.054,.053,.06,gold(),0,9,5);
 g.box(.37,.135,0,.099,.086,.427,0xfb3630);
 dot(g,.375,.314,0,.059,lemon);
 const p=g.positions,co=cos(.893),si=sin(.893);
 for(let j=i;j<p.length;j+=3){
  const y=p[j+1],z=p[j+2];p[j+1]=y*co+z*si;p[j+2]=z*co-y*si;
 }
}
function suitcase(g){
 const tab=0xd8974e,khaki=0x7a4b25;
 // Curved green leather panels, two contrast straps, corner caps and a handle.
 cushion(g,0,0,.365,.234,[
  [.02,.1,0x173727],[.025,.935,0x184638],[.057,.995,0x104638],[.139,1,0x247638],
  [.147,1,0x25392b],[.162,1,0x148439],[.223,.974,0x2f9f42],[.245,.914,0x66c64a],
  [.259,.673,0x81d14c],[.27,0,0x93da53]
 ],.285,28);
 wire(g,[[-.11,.128,-.211],[-.102,.139,-.317],[.102,.139,-.317],[.11,.128,-.211]],.03,oak,8);
 for(const s of [-1,1]){
  const x=s*.208;
  cushion(g,x,0,.035,.235,[[.033,.96,khaki],[.197,1,khaki],[.247,.938,tab],[.266,.813,tab],[.268,0,tab]],.2,16);
  g.box(x,.272,.084,.098,.022,.089,lemon);
  g.box(x,.284,.084,.057,.019,.047,oak);
  g.box(x,.292,.05,.015,.014,.059,lemon);
  for(const t of [-1,1])oval(g,.311*s,.176,.193*t,.049,.066,.042,0xbf883c,0,7,5);
 }
 // Foil station tag tied to the buckle.
 g.box(.087,.277,-.086,.111,.018,.082,shell,.36);
 g.box(.091,.289,-.086,.051,.01,.015,0xe04735,.36);
}
function conductor(g){
 const blue=navy();
 oval(g,0,.098,.15,.303,.052,.195,0x171531,0,20,6);
 oval(g,0,.122,.111,.289,.043,.182,0x373074,0,18,7);
 oval(g,0,.189,0,.301,.112,.229,ink,0,18,6);
 g.patch(32,10,(u,v)=>{
  const a=tau*u,b=(v-.5)*PI,x=cos(a),z=sin(a),m=pow(cos(b),.59);
  const y=.264+.108*sin(b)-.092*z*m;
  return [.367*x*m,y,-.075+.282*z*m,blue(x*cos(b),sin(b),z*cos(b))];
 });
 const chain=[];
 for(let j=0;j<=13;j++){
  const a=.24+2.66*j/13;chain.push([.301*cos(a),.156,.036+.217*sin(a)]);
 }
 wire(g,chain,.019,0xfed263,5);
 for(const s of [-1,1]){
  dot(g,.283*s,.169,.077,.036,brass);
  for(let k=0;k<3;k++)oval(g,(.091+.021*k)*s,.301-.012*k,.059-.034*k,.078,.02,.022,0xffc83b,-s*.23,7,4);
 }
 oval(g,0,.316,.047,.074,.035,.071,gold(),0,9,6);
 dot(g,0,.344,.047,.036,0xfe6656);
}
function watch(g){
 const metal=gold();
 g.tube([0,.154,-.246],[0,.154,-.33],.054,.052,0xab642b,10);
 bead(g,0,.142,-.348,.092,.024,.024,metal,16,6);
 g.turned(0,0,0,[[0,0,oak],[.268,.018,0x6c3728],[.319,.069,0xa55824],[.322,.15,0xe08a38],[.297,.196,0xffcc5d],[.278,.184,ink],[.268,.183,0xd6cabe],[.22,.194,shell],[.065,.208,gleam],[0,.208,0xfff2cd]],32);
 for(let i=0;i<12;i++){
  const a=i*PI/6,at=r=>[sin(a)*r,.206,-cos(a)*r];
  line(g,at(i%3?.212:.184),at(.244),i%3?.01:.016,i===0?0xc92526:ink,5);
 }
 g.tube([0,.223,0],[-.136,.222,-.089],.029,.012,ink,8);
 g.tube([0,.227,0],[.16,.218,-.128],.021,.009,ink,7);
 g.tube([.032,.235,-.032],[-.153,.226,.141],.009,.006,0xd9212d,5);
 dot(g,0,.241,0,.037,0xcc5425);
}
function ginkgo(g){
 const fan=(u,v,h)=>{
  const a=(u-.5)*2.57,r=.527+.016*cos(16*PI*u)-.082*pow(max(0,cos(tau*(u-.5))),44);
  const d=.058+v*r,fl=cos(9*tau*u),y=.107+.119*v+.042*fl*v+.027*cos(2*a)+.071*sin(PI*v);
  return [sin(a)*d*.758,y+h,.246-d*cos(a)];
 };
 for(const side of [-1,1])g.patch(36,10,(u,v)=>{
  const warm=mix(0xcc4c15,0xffb612,clip(v*.87+.16*cos(u*9*tau)));
  const c=mix(warm,0xffec6e,clip(.25*v+.26*v*cos(u*9*tau)-.19*(u-.5)));
  return [...fan(u,v,side*.023*sin(PI*v)**.47*sin(PI*u)**.31),side===1?c:0xa84b16];
 });
 for(let j=0;j<5;j++){
  const path=[];
  for(let q=0;q<7;q++){const v=.055+q*.146,u=.111+j*2/9;path.push(fan(u,v,.023*sin(PI*v)**.47*sin(PI*u)**.31+.001));}
  wire(g,path,.006,lemon,4,.002);
 }
 wire(g,[[.11,.054,.407],[.049,.097,.29],[0,.135,.198]],.025,0x844521,7,.014);

}
function ticket(g){
 // Cyan pasteboard, semicircular ticket punches at either end, tear-off
 // perforations and a raised winged rail emblem. No typography or decals.
 const rows=[[0,.05,0x0e4057],[.022,.95,0x09435b],[.058,1,0x094a69],[.14,1,0x08899c],[.163,.984,0x74fceb],[.171,.936,0x10738e],[.181,.899,0x14c8c9],[.192,.68,0x43ded5],[.201,0,0x79ece0]];
 const rim=[];
 for(const s of [1,-1]){
  rim.push([s*.298,-s*.229],[s*.349,-s*.211],[s*.366,-s*.176]);
  for(let j=0;j<=8;j++)rim.push([s*(.366-.072*sin(j*PI/8)),s*(-.076*cos(j*PI/8))]);
  rim.push([s*.366,s*.176],[s*.349,s*.211],[s*.298,s*.229]);
 }
 g.patch(rim.length,rows.length-1,(u,v,i,j)=>{
  const [h,r,c]=rows[j],[x,z]=rim[i%rim.length];
  return [x*r,h,z*r,tint(c,1-.27*x-.26*z)];
 });
 for(let k=-3;k<=3;k++)line(g,[.173,.202,k*.055-.012],[.173,.202,k*.055+.012],.008,0x075c76,5);
 for(let s of [-1,1]){
  for(let j=0;j<3;j++){
   const l=.118-.025*j;
   line(g,[-.071+s*.039,.211,-.034+j*.037],[-.071+s*(.049+l),.205,-.062+j*.042],.014,0xf2fff0,6);
  }
 }
 g.turned(-.071,0,0,[[.095,.201,0x07677c],[.086,.217,shell],[.053,.231,0xffec88],[0,.258,brass]],4,0);
}
register('rail',[
 ['蒸汽机车',-.16,locomotive,.799],['皮箱',.21,suitcase],['列车长帽',-.26,conductor],['怀表',.37,watch],['银杏',.24,ginkgo],['车票',-.39,ticket]
]);

function mushroom(g){
 const red=scarlet();
 // Curved stem nearly hidden beneath the dome; pale flecks sit on the
 // actual cap surface, rather than floating on a separate plane.
 g.turned(0,0,.165,[[0,.009,0x9b5533],[.135,.01,0xbc774a],[.152,.077,0xffc67b],[.122,.155,0xffedb6],[.133,.22,0xffe6a7],[.114,.242,0xffd498],[0,.26,0xe79f66]],18);
 const cap=(x,z,h=0)=>{
  const b=sqrt(max(0,1-x*x-z*z)),w=1+.024*sin(6*x+1.21)*sin(8*z);
  return [.345*x*w-.029*b,.184+.277*b+.03*x-.065*z+h,-.076+.266*z*w-.044*b];
 };
 g.patch(28,10,(u,v)=>{
  const a=tau*u,t=cos(PI*v*.5),x=t*cos(a),z=t*sin(a);
  return [...cap(x,z),v<.01?0x780f28:red(x,sin(PI*v*.5),z)];
 });
 g.patch(28,3,(u,v)=>{
  const a=tau*u,p=cap(cos(a),sin(a));
  return [p[0]*v,.175+(p[1]-.175)*v-.033*sin(PI*v),p[2]*v+.035*(1-v),v>.98?0xa0352d:0xf0ab67];
 });
 for(const [x,z,r] of [[-.19,-.36,.161],[.41,-.234,.127],[.084,.205,.173],[-.618,.119,.119],[.659,.335,.128],[-.362,.677,.083]]){
  g.patch(10,3,(u,v)=>{
   const h=.025-.013*v;
   return [...cap(x+cos(tau*u)*r*v,z+sin(tau*u)*r*v,h),v===1?0xffdda5:0xfffee4];
  });
 }
}
function frog(g){
 const leaf=green();
 for(const s of [-1,1]){
  oval(g,s*.232,.097,.117,.115,.089,.178,leaf,-s*.63,10,6);
  oval(g,s*.161,.126,.208,.065,.049,.119,leaf,-s*.24,8,5);
  for(let i=0;i<3;i++)dot(g,s*(.147+i*.044),.103,.312-abs(i-1)*.02,.028,0xffb53f);
 }
 oval(g,0,.146,.134,.189,.119,.138,0xffef97,0,10,6);
 oval(g,0,.219,-.03,.304,.147,.231,leaf,0,16,8);
 for(const s of [-1,1]){
  const x=.16*s;
  oval(g,x,.28,-.187,.129,.104,.141,leaf);
  oval(g,x,.358,-.182,.084,.059,.094,white(),0,10,6);
  oval(g,x-.006,.413,-.161,.047,.023,.063,ink,0,9,5);
  dot(g,x-.018,.434,-.18,.016,0xffffff);
  oval(g,.174*s,.331,.04,.046,.016,.026,0xff7965,0,7,4);
 }
 wire(g,[[-.091,.36,.023],[-.049,.361,.045],[0,.35,.059],[.049,.361,.045],[.091,.36,.023]],.009,0x355025,5);
}
function dragonfly(g){
 const body=navy();
 for(const s of [-1,1])for(const back of [false,true]){
  // Blue glass between dark costa and trailing edge. Each wing is a closed
  // section with a routed midrib and a tiny pale pterostigma near the tip.
  const span=back?.324:.369,bend=back?.122:-.173,width=back?.117:.103;
  const wing=(v,c,b)=>{
   const k=sin(v*PI)**.63;
   return [s*(.016+v*span),.168+.129*v+.064*k*b,-.049+bend*v+(back?.04:-.018)+k*c*width];
  };
  g.patch(12,12,(u,v)=>{
   const a=tau*u,b=sin(a),c=cos(a);
   const col=abs(b)<.13||v>.94?0x291a62:mix(0x3422a9,0x8da6ff,clip(.45*b+.36*v+.21*c));
   return [...wing(v,c,b),col];
  });
  const vein=[];
  for(let j=0;j<=5;j++)vein.push(wing(.041+.173*j,-.25,1.02));
  wire(g,vein,.009,0x292081,4,.003);
  const [x,y,z]=wing(.817,-.5,.96);oval(g,x,y,z,.027,.009,.014,0xb5ecff,s*bend,7,4);
 }
 g.tube([0,.153,.032],[0,.192,.391],.048,.021,0x312068,8);
 for(let i=0;i<5;i++){
  const r=.042-.003*i;oval(g,0,.165+.009*i,.101+.063*i,r,r,.038,body,0,7,4);
 }
 oval(g,0,.19,-.049,.084,.083,.149,body,0,10,6);
 oval(g,0,.237,-.196,.105,.081,.083,0x231455,0,9,6);
 for(const s of [-1,1]){
  oval(g,.067*s,.265,-.214,.056,.064,.06,paint(0x5045c5,0x7aaaff,ink),0,8,5);
  dot(g,.067*s-.014,.326,-.234,.013);
 }
}
function sandwich(g){
 // Two slices of soft milk bread. Rounded corner arcs and the blade-cut
 // face are part of the loaf. Lettuce peeks out between the two crusts.
 const rim=[];
 for(let i=0;i<3;i++){
  const a=i*tau/3-PI/2;
  for(let j=0;j<5;j++){
   const t=a+(j/4-.5)*tau/3;
   rim.push([.346*cos(a)+.066*cos(t),.288*sin(a)+.065*sin(t)]);
  }
 }
 const rows=[
  [.008,.78,0xb1643a],[.035,.994,0xe39046],[.096,1,0xffc26b],[.116,.976,0xfff5d6],
  [.128,.976,0xaf251d],[.155,1.018,0xf75536],[.176,1.084,0x548531],[.192,1.09,0xa6d741],
  [.21,1.018,0xdda221],[.224,1.043,0xffe879],[.23,.984,0xffedbd],
  [.287,.998,0xffbf5e],[.306,.99,0xd78631],[.32,.942,0xffebc2],[.331,.728,0xffffef],[.333,0,0xfff7e3]
 ];
 g.patch(rim.length*2,rows.length-1,(u,v,i,j)=>{
  const a=i>>1,p=rim[a%rim.length],q=rim[(a+1)%rim.length];
  const x=i%2?(p[0]+q[0])*.5:p[0],z=i%2?(p[1]+q[1])*.5:p[1];
  const [h,r,c]=rows[j],leaf=j===6||j===7,rimLight=j>12?1.013:1;
  return [x*r,h-.276*z+(leaf?.011*cos(9*u*tau):0),z-.543*(h-.2),tint(c,rimLight-.13*x-.25*z)];
 });
 for(const [x,z] of [[-.135,.07],[-.084,.045],[.134,.094],[.063,-.124]]){
  oval(g,x,.34-.276*z,z-.072,.012,.007,.021,0xebbb67,.51,6,4);
 }
 for(const d of [-1,1])oval(g,.035*d,.359,-.124,.057,.023,.028,green(),d*.41,9,5);
 dot(g,0,.384,-.103,.044,0xfe5a28);
}
function honeyPot(g){
 const nectar=gold();
 // Glazed ochre crock: the shoulder faces the player and the neck is
 // biased away, leaving visible space for a honey drip and striped wand.
 const rows=[
  [.11,.054,.127,0x86401e],[.184,.063,.119,0x914627],[.266,.112,.077,0xbc5517],
  [.309,.181,.053,0xe2770d],[.319,.245,.042,0xffa019],[.287,.313,.023,0xffc135],
  [.209,.364,-.046,0xffde6c],[.217,.392,-.07,0x953618],[.239,.415,-.086,0xf98915],
  [.224,.448,-.086,0xffeb8b],[.176,.439,-.086,0xfcc142],[.163,.408,-.086,0x873111],[0,.411,-.086,0xe9860e]
 ];
 g.patch(24,rows.length-1,(u,v,i,j)=>{
  const [r,h,z,c]=rows[j],a=tau*u;
  return [r*cos(a),h,z+.8*r*sin(a),tint(c,.948-.164*cos(a)-.116*sin(a))];
 });
 oval(g,.106,.394,.142,.042,.032,.118,nectar,-.31,9,6);
 dot(g,.14,.377,.222,.037,0xffe14a);
 const a=-.55,p=(d,h)=>[d*cos(a),h,-.023+d*sin(a)];
 line(g,p(-.28,.428),p(.381,.507),.029,0xca792d,9);
 for(let i=0;i<4;i++)oval(g,...p(-.266+.047*i,.445+.005*i),.039,.073,.091,nectar,a,10,6);
 oval(g,...p(.367,.506),.043,.03,.037,0xfeb54d,a,8,5);
 dot(g,-.126,.433,-.118,.026,gleam);
}
function snail(g){
 const p=jade(),body=paint(0x35cfc5,0x94ffe5,0x176489,.71);
 // A light-coloured moving foot and a spiral of turquoise enamel.
 oval(g,.017,.105,.132,.368,.092,.107,body,.082);
 oval(g,.251,.212,.104,.129,.148,.134,body);
 for(let i=0;i<2;i++){
  const x=.184+.135*i,z=-.056-.063*i;
  line(g,[.221+i*.043,.248,.079],[x,.284,z],.018,0x16658a);
  eye(g,x,.29,z,.041);
 }
 oval(g,-.101,.229,-.021,.259,.196,.253,p,0,20,11);
 function at(u,h=0){
  const a=u*1.64*tau+.86,r=.208*(1-.91*u);
  return [-.101+r*cos(a),.229+.196*sqrt(1-(r/.255)**2)+h,-.021+r*sin(a)];
 }
 for(const [r,h,c] of [[.026,.002,0x135a8b],[.015,.024,0x89fff2]]){
  for(let j=0;j<28;j++)line(g,at(j/28,h),at((j+1)/28,h),r*(1-.41*j/28),c,5);
 }
 dot(g,-.207,.414,-.122,.038,0xbefffc);
 dot(g,-.148,.434,-.128,.017);
}
register('island',[
 ['红伞菇',-.17,mushroom],['树蛙',.086,frog],['蓝蜻蜓',-.355,dragonfly,.794],['野餐三明治',.12,sandwich],['蜜罐',-.18,honeyPot],['露珠蜗牛',.14,snail]
]);
})();
