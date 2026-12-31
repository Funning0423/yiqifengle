/* Objects collected along the irrigation channel and the coral walk.
 * All contours, inlays and reflections are part of the solid itself. */
(function(W){
'use strict';
const {PI,sin,cos,hypot,min,max,abs,pow}=Math,T=2*PI;
const {mix,tint,clip,glaze}=W;
const cream=0xffefc0,glint=0xffffef,ink=0x312240,rust=0x783024,rope=0xffbc46;
const red=glaze(0xe62742,0xff7951,0x8b1233,.76),green=glaze(0x50bb33,0xc8ec56,0x104b4a,.53);
const blue=glaze(0x4251ce,0x899cfc,0x251559,.76),ice=glaze(0x1bbed1,0x9cfff5,0x143377,.96);
const honey=glaze(0xf99b14,0xffdf58,0x98391f,.8),white=glaze(0xfff6db,0xfffffe,0x91617d,.65);
function spin(g,start,a,x=0,z=0){
 const p=g.positions,c=cos(a),s=sin(a);
 for(let i=start;i<p.length;i+=3){const dx=p[i]-x,dz=p[i+2]-z;p[i]=x+c*dx-s*dz;p[i+2]=z+s*dx+c*dz}
}
function install(id,rows){
 W.registerTokens(id,rows.map(r=>r[0]),(g,k)=>{
  const [,sculpt,a]=rows[k],p=g.positions,j=p.length;sculpt(g);spin(g,j,a);
  const lo=[9,9,9],hi=[-9,-9,-9];
  for(let i=j;i<p.length;i++){let n=i%3;lo[n]=min(lo[n],p[i]);hi[n]=max(hi[n],p[i])}
  const s=.79/max(hi[0]-lo[0],hi[2]-lo[2]),h=min(s,.522/(hi[1]-lo[1]));
  for(let i=j;i<p.length;i+=3){
   p[i]=(p[i]-(hi[0]+lo[0])/2)*s;p[i+1]=(p[i+1]-lo[1])*h;p[i+2]=(p[i+2]-(hi[2]+lo[2])/2)*s
  }
 })
}
function ellipse(g,x,y,z,a,b,d,c,ang=0,n=10,m=6){
 const j=g.positions.length;g.ball(x,y,z,a,b,d,c,n,m);if(ang)spin(g,j,ang,x,z)
}
function bud(g,x,y,z,r,c=glint,n=6){g.ball(x,y,z,r,r*.88,r,c,n,4)}
function pupil(g,x,y,z,r){bud(g,x,y,z,r,0x211838,9);bud(g,x-r*.22,y+r*.68,z-r*.38,r*.38)}
function thread(g,p,q,r,c,n=6){g.tube(p,q,r,r,c,n)}
function rim(g,x,y,z,w,d,r,h,c,n=22,m=6){
 g.patch(n,m,(u,v)=>{
  const a=u*T,b=v*T,l=cos(b);
  return [x+cos(a)*(w+r*l),y+h*sin(b),z+sin(a)*(d+r*l),c(cos(a)*l,sin(b),sin(a)*l)]
 })
}
// A curved tube whose profile and shading follow the centre line in the XZ plane.
function sweep(g,pts,finish,n=9,flatten=1){
 g.patch(n,pts.length-1,(u,v,i,j)=>{
  const [x,y,z,w]=pts[j],p=pts[max(0,j-1)],q=pts[min(j+1,pts.length-1)];
  const a=Math.atan2(q[2]-p[2],q[0]-p[0]),nx=cos(T*u)*sin(a),nz=-cos(T*u)*cos(a),ny=sin(T*u);
  return [x+nx*w,y+ny*w*flatten,z+nz*w,finish(nx,ny,nz,j)]
 })
}
function dragonfly(g){
 // Vermilion at the leading edges, light amber at the trailing edges.
 for(const side of [-1,1])for(const rear of [0,1]){
  function at(t,u){
   const w=sin(PI*t)**.56*(rear?.093:.106);
   const x=side*(.027+(.438-rear*.078)*t+.046*u*sin(t*PI));
   const z=-.108+.106*rear+(rear?.265:-.098)*t+u*w;
   return [x,.195+.108*t+.035*(1-u*u)*sin(PI*t),z]
  }
  g.patch(11,5,(t,v,i,j)=>{
   const e=j===0||j===5||t>.96;
   return [...at(t,v*2-1),e?0x9f1237:t>.79?0xffcb63:mix(0xe7183c,0xff7b53,v*.79)]
  });
  let a=at(.1,-.5);
  for(let i=1;i<=4;i++){const b=at(.1+.185*i,-.5);thread(g,a,b,.009,0xffad6b,4);a=b}
  const p=at(.65,.1);bud(g,p[0],p[1]+.008,p[2],.02,cream)
 }
 sweep(g,[[0,.19,-.08,.061],[0,.181,.028,.061],[0,.16,.12,.034],[0,.149,.23,.038],[0,.145,.36,.034],[0,.142,.399,.018]],red,10);
 for(let i=0;i<3;i++)ellipse(g,0,.15,.156+i*.078,.036,.036,.016,i===2?0x7a1c38:0xfa8543,0,7,4);
 ellipse(g,0,.222,-.077,.103,.104,.16,red);
 ellipse(g,0,.231,-.206,.142,.085,.087,red);
 for(const s of [-1,1]){
  bud(g,s*.093,.264,-.227,.059,0x49304c,9);
  pupil(g,s*.096,.295,-.233,.042);
  g.tube([s*.037,.21,-.254],[s*.081,.246,-.334],.012,.005,ink,5)
 }
 ellipse(g,-.024,.32,-.094,.017,.012,.056,cream)
}
function seedlings(g){
 // Two curled leaves, a folded spear and a cut bundle of nursery roots.
 ellipse(g,0,.088,.184,.171,.093,.13,0x843f26,0,11,5);
 for(let i=-2;i<=2;i++)g.tube([i*.034,.099,.24],[i*.072,.159,.063],.035,.041,0x79ae21,7);
 for(let i=0;i<3;i++)rim(g,0,.111+i*.024,.185-i*.017,.119,.08,.022,.023,honey,13,4);
 const leaves=[[-.38,-.217,.15,.29],[.373,-.187,.151,.255],[-.018,-.413,.093,.385],[-.295,.034,.103,.17],[.298,.065,.09,.201]];
 for(const [dx,dz,width,h] of leaves){
  const a=Math.atan2(dz-.139,dx);
  const at=(t,v)=>{
   const w=sin(PI*t)**.78*width;
   return [dx*t-v*w*sin(a),.147+h*sin(2.14*t)+.073*t-.061*abs(v)*sin(t*PI),.145+(dz-.145)*t+v*w*cos(a)]
  };
  g.patch(9,4,(t,u,i,j)=>[...at(t,u*2-1),tint([0x16784b,0x42b736,0xc1ed4e,0x67c82c,0x0e7044][j],.72+.36*t)]);
  for(let j=0;j<4;j++)g.tube(at(j*.235,0),at((j+1)*.235,0),.012,.007,0xd9ee64,4)
 }
 bud(g,-.236,.466,-.08,.044,ice,8);bud(g,-.25,.499,-.092,.015)
}
function wheel(g){
 // A pegged indigo mill wheel with twelve deep scoops. The spaces are open.
 for(let i=0;i<12;i++){
  const a=i*PI/6,x=cos(a),z=sin(a),p=g.positions.length;
  g.box(.343,.182,0,.115,.213,.095,0x3547c1);
  g.box(.357,.299,0,.087,.027,.1,0x7688fa);
  if(i%2===0)g.box(.17,.196,0,.282,.108,.068,0x5163e0);
  spin(g,p,a);
  if(i%2===1)bud(g,.291*x,.316,.291*z,.022,rope)
 }
 rim(g,0,.104,0,.29,.29,.047,.041,blue,24,5);
 rim(g,0,.274,0,.292,.292,.054,.055,blue,28,7);
 rim(g,0,.317,0,.27,.27,.009,.011,ice,24,4);
 g.turned(0,0,0,[[.12,.056,0x22184e],[.127,.29,0x29246e],[.111,.332,0x6d80fe],[.09,.34,cream],[.073,.369,rope],[0,.369,rope]],14);
 bud(g,0,.363,0,.052,0xa64d29)
}
function hat(g){
 // Fine straw, ladder stitches and a short crimson chin braid.
 const n=44;
 g.patch(n,8,(u,v,i,j)=>{
  const a=T*u,r=[.012,.364,.399,.404,.394,.348,.266,.122,.001][j];
  const h=[.044,.041,.065,.086,.104,.123,.188,.302,.369][j];
  const c=[0x815244,0xba7751,0xd69754,0xffdb91,0xfff1c0,0xfff6e0,0xfff5dc,0xfffacf,0xffdf97][j];
  return [r*cos(a),h+.016*sin(3*a+.7)*r/.4,r*sin(a),tint(c,.995-.093*cos(a+.6)-(i%2)*.052)]
 });
 for(let i=0;i<22;i++){
  const a=T*i/22;
  g.tube([cos(a)*.041,.351,sin(a)*.041],[cos(a)*.363,.116+.014*sin(3*a+.7),sin(a)*.363],.005,.006,i%2?0xf5de99:0xfffeec,4);
  if(i%2)bud(g,.327*cos(a),.142+.012*sin(3*a+.7),.327*sin(a),.011,0xc57a47,5)
 }
 rim(g,0,.306,0,.118,.118,.019,.022,red,22,5);
 g.turned(0,.306,0,[[.107,0,0xe14a32],[.073,.074,0xffba54],[0,.083,0xfff5cf]],11);
 for(let s of [-1,1]){
  g.tube([.086,.282,.106],[.151+.045*s,.128,.317],.016,.028,0xd32a3c,7);
  ellipse(g,.096+.041*s,.311,.086,.055,.025,.028,red,s*.61,8,4)
 }
}
function rice(g){
 // Three arcing panicles with alternating individual kernels, tied with cotton.
 for(let p=-1;p<=1;p++){
  const x=t=>p*(.037+.156*t)+t*t*.068,z=t=>.25-.579*t+.077*abs(p)*t;
  const y=t=>.127+.158*t+.049*sin(3.65*t);
  for(let i=0;i<5;i++)g.tube([x(i/5),y(i/5),z(i/5)],[x((i+1)/5),y((i+1)/5),z((i+1)/5)],.021,.014,0xe78917,5);
  for(let i=0;i<9;i++){
   const t=.29+.073*i,s=i%2?1:-1,ang=s*.69+p*.22+t*.12;
   const X=x(t)+.046*s,Y=y(t),Z=z(t);
   ellipse(g,X,Y,Z,.049,.058,.088,honey,ang,7,4);
   g.tube([X,Y,Z],[X+.078*sin(ang),Y+.027,Z-.136],.012,.001,0xffcf4d,4)
  }
 }
 for(let p of [-1,1])ellipse(g,.118*p,.138,.132,.043,.039,.194,0xb8ad20,.75*p,8,4);
 ellipse(g,0,.162,.144,.103,.061,.049,red,0,9,4);
 bud(g,-.034,.21,.15,.041,red);
}
function scoop(g){
 // Lacquered hinoki handle, brass ferrule and a pool in the enamel bowl.
 g.turned(-.066,0,-.078,[[0,.012,0x214a6a],[.154,.012,0x126c8b],[.231,.086,0x1797b1],[.268,.255,0x22cbd1],[.264,.294,0x88fff3],[.231,.299,0xd5fff1],[.216,.26,0x1885af],[.202,.173,0x175e97],[.177,.115,0x149db9],[0,.105,0x52e4df]],26);
 rim(g,-.066,.284,-.078,.252,.252,.018,.021,ice);
 ellipse(g,-.066,.188,-.078,.207,.021,.208,glaze(0x1493af,0x62edee,0x0d4279,.16),0,18,6);
 const A=[.037,.129,.058],B=[.297,.243,.382];
 g.tube(A,B,.053,.073,0x0ba8b2,10);
 g.tube([.236,.214,.305],[.27,.228,.348],.073,.075,rope,9);
 g.tube([.097,.155,.133],[.152,.179,.204],.067,.069,rope,10);
 bud(g,.296,.243,.381,.068,ice,9);
 bud(g,.293,.283,.402,.027,ink);
 for(let k=0;k<5;k++)bud(g,-.088-.118*cos(k*.246),.21,-.072-.115*sin(k*.246),.018-.002*k)
}
install('paddy',[['蜻蜓',dragonfly,-.21],['秧苗',seedlings,-.055],['水车',wheel,.19],['草笠',hat,-.22],['稻穗',rice,.576],['水瓢',scoop,-.06]]);
function coral(g){
 // A fan coral with narrowing branches, forks and tiny lemon-coloured polyps.
 const point=(a,r,h=.155)=>[r*sin(a),h+.039*(1-cos(6*r+a)),.244-r*cos(a)];
 const angles=[-1.16,-.78,-.4,0,.41,.77,1.19],ends=[.406,.503,.568,.612,.556,.492,.363];
 for(let i=0;i<7;i++){
  const a=angles[i],l=ends[i],s=i%2?-1:1,A=point(a,.072),B=point(a-.056*s,l*.61),C=point(a+.029*s,l);
  g.tube(A,B,.071,.043,0xf02c46,7);
  g.tube(B,C,.052,.036,0xff4044,8);
  thread(g,[B[0]-.018,B[1]+.042,B[2]],[C[0]-.009,C[1]+.034,C[2]],.008,0xff975c,4);
  bud(g,...B,.051,red,6);bud(g,...C,.039,red,7);
  const D=point(a+s*.18,l*.894);
  g.tube(B,D,.037,.028,0xff4940,6);bud(g,...D,.032,red,6);
  if(!(i%2))bud(g,C[0]-.011,C[1]+.029,C[2]-.008,.015,0xffcb82,5);
  if(i<6)thread(g,B,point(angles[i+1]+.056*s,ends[i+1]*.61),.018,0xff5960,5)
 }
 ellipse(g,0,.145,.209,.132,.105,.143,red,0,11,6);
 for(let i=-1;i<=1;i++)ellipse(g,i*.069,.159,.296,.057,.063,.075,i?0xc3183d:0xf7483e,.29*i,7,4);
}
function seahorse(g){
 const P=[[-.012,.202,-.247,.061],[-.091,.196,-.205,.077],[-.126,.18,-.128,.09],[-.095,.182,-.057,.123],[-.051,.181,.051,.14],[-.055,.176,.14,.093],[-.083,.17,.23,.057],[-.045,.163,.302,.046],[.041,.162,.33,.041],[.12,.165,.293,.037],[.129,.165,.229,.034],[.078,.163,.205,.031],[.055,.164,.244,.014]];
 sweep(g,P,green,15,.85);
 for(let i=1;i<7;i++){
  const [x,y,z,w]=P[i];
  g.tube([x,y,z],[x-w*1.54,y+.038,z+.044],.71*w,.011,0x12815d,7);
  bud(g,x-.31*w,y+.81*w,z,w*.194,0xd6ff75,6)
 }
 for(let i=0;i<4;i++)ellipse(g,-.113+.031*i,.166,-.237,.035,.048,.091,0x73d637,-.86+i*.23,7,4);
 ellipse(g,.013,.207,-.232,.154,.129,.137,green);
 g.tube([.078,.207,-.214],[.253,.209,-.16],.073,.045,0x8bdb37,10);
 bud(g,.25,.211,-.161,.046,green,7);
 pupil(g,.072,.319,-.238,.046);
 ellipse(g,.022,.264,.022,.081,.056,.123,glaze(0xb2dc36,0xfffc7c,0x448d27),-.34,10,6);
 ellipse(g,-.145,.266,.007,.044,.029,.094,0x35b56b,-.68,8,4)
}
function divingMask(g){
 // A split pane, violet rubber cuffs and a bent snorkel.
 rim(g,-.04,.114,-.027,.316,.193,.054,.079,blue,28,7);
 g.box(-.044,.17,-.01,.217,.122,.179,0x271f6e);
 for(let s of [-1,1]){
  const x=-.036+s*.153;
  ellipse(g,x,.182,0,.193,.098,.183,0x211552,.13*s,12,6);
  ellipse(g,x,.25,0,.153,.047,.134,glaze(0x434ae0,0x97c7ff,0x212376,1),0,16,8);
  rim(g,x,.275,.001,.147,.139,.029,.038,blue,18,6);
  ellipse(g,x-.036,.297,-.031,.017,.013,.073,0xd2faff,.61,7,4);
  ellipse(g,x+.013,.298,-.013,.009,.014,.045,0x93d6ff,.61,7,4)
 }
 ellipse(g,-.035,.271,.099,.057,.049,.077,blue);
 g.box(-.037,.29,-.094,.075,.028,.049,0xfea634);
 sweep(g,[[.164,.171,.173,.047],[.284,.167,.191,.047],[.361,.181,.122,.045],[.374,.195,.031,.041],[.354,.282,-.266,.041]],blue,9);
 g.tube([.354,.282,-.266],[.344,.311,-.351],.048,.047,0xf89823,10);
 thread(g,[.361,.255,-.163],[.359,.27,-.208],.045,cream,9)
}
function clam(g){
 // A fluted, double-lipped shell with a pearl tucked into the iridescent fold.
 for(let lid=0;lid<2;lid++){
  g.patch(48,10,(u,v)=>{
   const a=(u-.5)*2.74,s=sin(a),c=cos(a),f=(1+cos(8*a*2))/2;
   const R=(.503+.121*c+.033*f)*v,h=sin(v*PI)**.58*(.13+f*.055);
   const x=s*R*.765,z=.271-c*R;
   const y=lid?.086+.156*v+h:.072+.064*v-.071*sin(v*PI);
   const col=lid?mix(0xc4829d,0xfffcef,.18+.80*f):mix(0x8e5378,0xf492ad,v);
   return [x,y,z,tint(col,.968+.068*c-.092*s)]
  })
 }
 g.patch(48,2,(u,v)=>{
  const a=(u-.5)*2.74,c=cos(a),f=(1+cos(16*a))/2,r=.503+.121*c+.033*f;
  return [sin(a)*r*.765,.134+.11*v,.271-c*r,mix(0xb56584,0xffedcc,v)]
 });
 for(let s of [-1,1])ellipse(g,s*.148,.094,.227,.111,.072,.079,white,-s*.21,8,4);
 ellipse(g,0,.154,.166,.115,.071,.096,glaze(0xe3d4ff,0xfffefb,0x9174a4),0,11,7);
 bud(g,-.029,.212,.124,.023)
}
function clownfish(g){
 // The two narrow charcoal edges follow each pearl stripe around the body.
 const bands=[[-.344,.003,ink],[-.303,.098,0xf88615],[-.2,.166,0xff8910],[-.182,.17,ink],[-.171,.179,cream],[-.117,.192,glint],[-.109,.197,ink],[-.096,.202,0xff8d13],[.031,.187,0xff9609],[.045,.181,ink],[.053,.177,cream],[.114,.148,glint],[.123,.141,ink],[.136,.135,0xff8611],[.207,.078,0xf88615],[.213,.079,ink],[.231,.081,cream],[.25,.069,cream],[.262,.044,ink]];
 g.patch(20,bands.length-1,(u,v,i,j)=>{
  const [x,r,C]=bands[j],a=T*u,n=sin(a),b=cos(a),wave=(j===10||j===11?.02:.012)*b;
  return [x+wave,.195+n*r*.78,b*r,tint(C,.71+.28*n-.214*b)]
 });
 function fin(x,y,z,l,w,a,tail=false){
  const j=g.positions.length;
  g.patch(13,4,(u,v,i,k)=>{
   const h=(u-.5)*1.86,r=.028+v*l;
   return [x+r*cos(h),y+.034*sin(v*PI)+.021*cos(h),z+sin(h)*w*(.32+.68*v),k===4?ink:k===3&&tail?cream:i%2?0xff7d0f:0xffad18]
  });spin(g,j,a,x,z)
 }
 fin(.208,.185,0,.161,.169,-.021,true);
 fin(-.054,.289,.057,.155,.087,.917);
 fin(-.057,.137,-.166,.168,.103,-.26);
 pupil(g,-.229,.282,-.049,.048);
 ellipse(g,-.31,.211,.045,.023,.018,.043,0x96212b,.06,7,4)
}
function floatMark(g){
 // A harbour marker with a squat lantern cage and four brass feet.
 g.turned(0,0,0,[[0,0,ink],[.205,0,0x13517d],[.325,.093,0x0586a5],[.357,.164,0x16babe],[.34,.206,0x92fff2],[.313,.228,0x12bfc5],[.197,.281,0x0292ab],[.184,.308,0x115684],[0,.301,0x115684]],22);
 rim(g,0,.155,0,.35,.35,.045,.052,ice,26,7);
 for(let i=0;i<4;i++){
  const j=g.positions.length;
  g.box(.232,.261,0,.094,.044,.052,0xffe398);
  g.tube([.159,.282,0],[.134,.452,0],.015,.018,0x97521d,7);
  spin(g,j,PI*(i*.5+.25))
 }
 ellipse(g,0,.369,0,.136,.133,.136,glaze(0xffc441,0xfffead,0xd34816),0,14,7);
 g.turned(0,.433,0,[[.097,0,0x134471],[.108,.02,0x147d93],[.104,.046,0x3ee0df],[.046,.08,0x55ebe1],[.005,.092,0xe6feee]],17);
 bud(g,0,.529,0,.041,honey,8);
 for(let i=0;i<7;i++)bud(g,-.337*cos(.6+i*.111),.204,-.337*sin(.6+i*.111),.012,cream,5);
 for(let s of [-1,1])rim(g,.36*s,.15,0,.058,.064,.018,.019,glaze(0xc07027,0xffdd80,0x80372a),11,4)
}
install('lagoon',[['珊瑚',coral,.072],['海马',seahorse,.098],['潜水镜',divingMask,-.215],['砗磲',clam,.235],['小丑鱼',clownfish,-.256],['浮标',floatMark,.165]]);
})(window.WindSpace);
