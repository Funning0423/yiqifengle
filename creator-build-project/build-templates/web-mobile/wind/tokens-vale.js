/* Local curios for the five waterside and garden chapters. Each miniature
 * has a real body under its highlights and is authored looking down the Y axis.
 * Negative Z is the top of the screen. No images or extra draw calls. */
(()=>{'use strict';
const W=window.WindSpace,{mix,tint,clip,glaze}=W;
const {PI,cos,sin,abs,min,max,sqrt,hypot}=Math,T=PI*2;
const ivory=glaze(0xffedcd,0xfffef9,0xb48975,.7),gold=glaze(0xf69319,0xffe876,0x9f420d,1.3);
const ruby=glaze(0xdf1437,0xff624f,0x8b0d2f),mint=glaze(0x16b8bc,0x71fff1,0x11527e);
const herb=glaze(0x51ae27,0xc3eb49,0x146035,.49),blue=glaze(0x3948bd,0x829aff,0x212258,1.14);
const add=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z];
const ray=(p,x,y,z,a)=>add(p,x*cos(a)-z*sin(a),y,x*sin(a)+z*cos(a));
const polar=(p,r,a,h=0)=>ray(p,r,h,0,a);
const orb=(g,p,r,paint,n=8,m=5)=>g.ball(...p,r,r,r,paint,n,m);
const dot=(g,p,r,c=0xfff8d8)=>g.ball(...p,r,r*.53,r*.88,c,6,4);
function eye(g,p,r){
 orb(g,p,r,0x47232d,8,5);dot(g,add(p,-r*.35,.829*r,-r*.115),r*.351,0xfffceb);
}
function line(g,pts,w,c,n=5,end=w){
 for(let j=1;j<pts.length;j++){
  const d=(end-w)/(pts.length-1);
  g.tube(pts[j-1],pts[j],w+(j-1)*d,w+j*d,c,n);
 }
}
function draw(g,n,fn,w,c,cap=w){
 line(g,Array.from({length:n+1},(_,i)=>fn(i/n)),w,c,5,cap);
}
function pod(g,p,w,h,d,a,paint,n=13,m=8){
 const ca=cos(a),sa=sin(a);
 g.patch(n,m,(u,v)=>{
  const b=PI*(v-.5),x=cos(T*u)*cos(b),y=sin(b),z=sin(T*u)*cos(b);
  return [...ray(p,w*x,h*y,d*z,a),paint(x*ca-z*sa,y,x*sa+z*ca)];
 });
}
function rim(g,p,w,d,r,paint,n=24,m=6,roll=0){
 g.patch(n,m,(u,v)=>{
  const a=u*T,x=cos(a),z=sin(a),v0=v*T,s=cos(v0),h=sin(v0);
  return [...ray(p,x*(w+r*s),h*r,z*(d+r*s),roll),paint(x*s,h,z*s)];
 });
}
function leaf(g,p,a,l,w,h,c=0xa6dc31,base=0x186032){
 g.patch(9,4,(u,v)=>{
  const t=2*v-1,f=sin(PI*u)**.78,b=w*f;
  const point=ray(p,l*u,h*u+b*(.68-.51*abs(t)),b*t,a);
  return [...point,mix(base,c,clip(.22+.47*u+.17*f-.22*t+(v===.5?.21:0)))];
 });
}
function facet(g,p,q,r,c,edge=c){
 const i=g.v(...p,c);g.v(...q,edge);g.v(...r,edge);g.indices.push(i,i+1,i+2);
}
// Normalise the model body only. The host adds special emblems afterwards.
function register(key,names,sculpt){
 W.registerTokens(key,names,(g,k)=>{
  const v=g.positions,b=v.length;
  sculpt(g,k);
  let x1=1e3,x2=-1e3,y1=1e3,y2=-1e3,z1=1e3,z2=-1e3;
  for(let i=b;i<v.length;i+=3){
   x1=min(x1,v[i]);x2=max(x2,v[i]);y1=min(y1,v[i+1]);y2=max(y2,v[i+1]);z1=min(z1,v[i+2]);z2=max(z2,v[i+2]);
  }
  const span=.788/max(x2-x1,z2-z1),height=min(span,.525/(y2-y1));
  for(let i=b;i<v.length;i+=3){
   v[i]=(v[i]-(x1+x2)*.5)*span;v[i+1]=(v[i+1]-y1)*height;v[i+2]=(v[i+2]-(z1+z2)*.5)*span;
  }
 })
}
register('oasis',['椰枣','仙人掌','靛釉水罐','沙漠玫瑰','黄铜油灯','绿松石'],(g,k)=>{
 if(k===0){
  // Three dates joined at their golden caps: ridged skins, deep crimson
  // folds on the shadow side, a sliver of light caught on each long fruit.
  const fruit=glaze(0xd81538,0xff6544,0x800d32,.55);
  for(let [x,y,z,a,w,d] of [[-.174,.161,-.042,2.13,.251,.147],[.17,.152,-.045,.937,.267,.155],[.014,.291,.089,1.78,.256,.153]]){
   const p=[x,y,z];
   g.patch(17,12,(u,v)=>{
    const t=T*u,f=sin(PI*v)**.76,b=f*(.981+.04*sin(t*7+v*1.6)),j=-cos(PI*v);
    const c=fruit(j*cos(a)-sin(t)*b*sin(a),cos(t)*f,j*sin(a)+sin(t)*b*cos(a));
    return [...ray(p,w*j,d*b*cos(t),d*b*sin(t),a),tint(c,.944+.071*sin(t*7+v))];
   });
   const top=ray(p,-w*.873,0,0,a);
   pod(g,top,.056,.092,.089,a,gold,8,5);
   g.tube(top,[.062,.216,-.349],.027,.019,0xbc701e);
   draw(g,4,t=>ray(p,w*(.056+.527*t),d*(.959-.168*t),d*.155,a),.016,0xffbea4,.008);
  }
  leaf(g,[.033,.227,-.31],3.03,.252,.073,.091,0xe4ca43);
  dot(g,[-.016,.453,.148],.021);
 }else if(k===1){
  // Broad prickly pear paddles and a small coral-red bud.
  const c=glaze(0x3ba325,0xb7ec4a,0x175733,.38);
  for(const [x,y,z,r,w,a] of [[-.098,.16,-.155,.237,.179,1.07],[.184,.139,-.042,.204,.144,2.03],[-.184,.143,.089,.217,.151,.47],[.036,.204,.123,.277,.211,1.406]]){
   const p=[x,y,z];
   pod(g,p,r,w*.821,w,a,c,14,8);
   for(let i=0;i<5;i++){
    const u=(i%3-1)*.481,v=(i>2?.44:-.26)+.1*(i%2),t=ray(p,r*u,w*.814*sqrt(1-u*u-v*v),w*v,a);
    dot(g,t,.016,0xe7fe7e);g.tube(t,add(t,-.011,.041,-.005),.009,.001,0xffffc6,4);
   }
  }
  for(let j=0;j<4;j++){
   const a=T*j/4;
   pod(g,polar([.241,.274,-.213],.043,a),.063,.066,.044,a,ruby,7,4);
  }
  dot(g,[.239,.331,-.213],.045,0xffce46);
 }else if(k===2){
  // A narrow-necked amphora lying toward the viewer. The blue belly is
  // interrupted by two gilt arcs, the handles are open right through.
  const cobalt=glaze(0x3542be,0x839fff,0x1b185e,.94);
  const bowl=(t,v)=>{
   const w=.264*sin(v*PI)**.561*(1.15-.343*v),j=2*v-1;
   return [w*cos(t),.216+w*.813*sin(t),.382-.64*v,cobalt(cos(t)*sin(v*PI),sin(t)*sin(v*PI),-j)];
  };
  g.patch(24,14,(u,v)=>bowl(u*T,v));
  for(let a of [.204,.784]){
   g.patch(24,1,(u,v)=>[...bowl(u*T,a+.034*v).slice(0,3).map((x,i)=>i===0?x*1.024:i===1?.216+(x-.216)*1.03:x),gold(cos(u*T),sin(u*T),0)]);
  }
  g.turned(0,.219,-.257,[[.128,-.122,0x30329a],[.136,.048,0x433fba],[.132,.126,0x6776e4],[.158,.14,0xf1a42f],[.158,.168,0xffe879],[.114,.171,0xfff4d3],[.095,.125,0x20164e],[0,.114,0x18143d]],18);
  for(let s of [-1,1]){
   draw(g,10,t=>[s*(.112+.201*sin(t*PI)),.236+.036*sin(t*PI),-.259+.333*t],.043,0x4559d1,.048);
   dot(g,[s*.307,.305,-.118],.022,0xfccd73);
  }
  draw(g,8,t=>[-.085+.169*t,.427-.026*(2*t-1)**2,.069+.021*sin(PI*t)],.019,0xc0d9ff,.011);
 }else if(k===3){
  // Gypsum crystals in two offset ranks around a warm rosette.
  for(let j=0;j<17;j++){
   const inner=j>=10,a=j*(inner?T/7:T/10)+.19,r=inner?.229:.396-.038*(j%3),w=inner?.099:.124;
   const p=[0,inner?.146:.034,0];
   const q=(x,y,z)=>ray(p,x*r,y*(inner?1.36:1),z*w,a);
   const m=q(.596,.171,0);
   const edge=[q(.09,.072,0),q(.45,.041,-.91),q(.883,.121,-.632),q(1,.16,0),q(.898,.118,.49),q(.427,.058,.884)];
   const face=[0xc77d69,0xf6c59e,0xfff9ed,0xffede0,0xeeb299,0xeb9574];
   for(let n=0;n<6;n++){
    const b=edge[n],e=edge[(n+1)%6];
    facet(g,m,b,e,face[n],n===1?0xe4a485:0xffeedb);
    facet(g,q(.45,-.021,0),b,e,0xb78968,0xe4b99b);
   }
  }
  orb(g,[0,.295,0],.089,gold,11,7);
 }else if(k===4){
  g.turned(0,0,0,[[0,0,0x984218],[.186,0,0xc76118],[.209,.041,0xffcd5e],[.149,.092,0xbe4e11],[.238,.146,0xeb7c0b],[.265,.222,0xffac18],[.238,.257,0xffe45e],[.166,.293,0xe88316],[.141,.32,0xfec142],[0,.339,0xffd04e]],24);
  rim(g,[0,.286,0],.187,.187,.024,gold);
  for(let j=0;j<10;j++){
   const a=T*j/10;
   pod(g,polar([0,.306,0],.117,a),.067,.034,.031,a,gold,8,4);
  }
  orb(g,[0,.39,0],.067,gold);
  draw(g,12,t=>[-.167-.282*t,.195+.147*t*t,-.038-.092*t],.118,0xf79512,.043);
  rim(g,[-.447,.332,-.13],.052,.05,.017,gold,15);
  draw(g,14,t=>[.184+.193*sin(PI*t),.234+.039*sin(PI*t),-.128+.283*t],.044,0xe78012,.035);
  draw(g,7,t=>[-.169*cos(t*1.31),.315,-.169*sin(t*1.31)],.013,0xfffaaf,.004);
 }else{
  // Turquoise cabochon, low gold bezel with four enamel claws.
  const gemstone=glaze(0x09babc,0x6affed,0x095082,1.73);
  const center=[0,0,0],columns=12;
  const contour=(t,r,h)=>ray(center,r*.368*cos(t),h,.283*r*sin(t),-.838);
  const rows=[[0,.028,0x5d352a],[.872,.022,0xa24c14],[1,.089,0xe4982a],[.976,.153,0xffdb67],[.919,.167,0xfff5a8],[.914,.207],[.791,.295],[.558,.348],[0,.37]];
  g.patch(columns,rows.length-1,(u,v,i,j)=>{
   const a=u*T,[r,h,c]=rows[j];
   return [...contour(a,r,h),c?tint(c,.961-.12*cos(a)):gemstone(r*cos(a),min(1,(h-.17)*5.4),r*sin(a))];
  });
  for(let j=0;j<columns;j++){
   const a=T*j/columns,m=contour(a,.557,.349);
   if(j%3===0)orb(g,contour(a,.938,.18),.042,gold);
   if(j%2===0)facet(g,m,contour(a+.52,.798,.298),contour(a-.011,.802,.298),0x57e1d1,0x157d9d);
  }
  dot(g,[-.072,.375,-.087],.044);
  dot(g,[-.132,.36,-.017],.021);
 }
});
register('harbor',['红珊瑚','青橄榄','蓝顶小屋','三角帆','香柠','飞鱼'],(g,k)=>{
 if(k===0){
  const coral=glaze(0xe51b2a,0xff6451,0x960933,1.05);
  function arm(points,r,t){
   const L=points.length-1;
   for(let j=0;j<=L;j++){
    const h=(t-r)/L,a=r+j*h,p=points[j];
    if(j)g.tube(points[j-1],p,a-h,a,0xed2a3e,9);
    orb(g,p,a,coral,9,5);
   }
  }
  arm([[.01,.103,.266],[-.066,.127,.132],[.013,.146,-.059],[-.022,.189,-.271]],.128,.079);
  arm([[-.037,.154,.066],[-.251,.164,-.021],[-.305,.193,-.203]],.103,.072);
  arm([[.016,.138,-.033],[.218,.166,-.133],[.263,.205,-.296]],.087,.067);
  arm([[.019,.127,.207],[.197,.135,.153],[.314,.191,.047]],.093,.077);
  arm([[-.021,.149,-.068],[-.118,.198,-.139]],.082,.059);
  for(const p of [[-.324,.269,-.21],[-.02,.271,-.278],[.242,.271,-.311],[.293,.27,.039]])dot(g,p,.022);
 }else if(k===1){
  g.tube([-.276,.193,.207],[.211,.234,-.326],.035,.014,0x745526);
  leaf(g,[.136,.23,-.243],3.412,.414,.123,.065,0xbbeb5d,0x1c6731);
  leaf(g,[.184,.204,-.269],1.12,.322,.082,-.021);
  for(const [x,y,z,t,a] of [[-.151,.172,.04,.211,2.23],[.131,.162,.142,.195,1.98]]){
   const p=[x,y,z];
   pod(g,p,.253,t*.838,t*.87,a,glaze(0x68a917,0xc6f146,0x315e1a,1.15),18,12);
   const q=ray(p,-.23,.014,0,a);g.tube(q,[.144,.216,-.248],.019,.011,0x7c6827);
   draw(g,5,u=>ray(p,.251*(u*.53-.117),t*(.845-.104*u),.041,a),.021,0xf2ffae,.009);
   dot(g,ray(p,-.08,t*.791,.044,a),.017);
  }
 }else if(k===2){
  const azure=glaze(0x233ed4,0x829bff,0x211a69,.69);
  g.box(-.043,.115,0,.538,.223,.578,0xffe6ba,-.095);
  g.box(.223,.079,.075,.234,.153,.435,0xf4cc91,-.095);
  g.box(.226,.158,.079,.237,.028,.445,0x3f5cbd,-.095);
  g.turned(-.042,0,-.037,[[.271,.151,0x202768],[.308,.19,0x213a9c],[.319,.226,0xfad893],[.276,.242,0x5368e2]],22);
  g.patch(28,10,(u,v)=>{
   const t=T*u,x=cos(t),z=sin(t),y=sin(v*PI*.5),w=cos(v*PI*.5);
   const r=.303*w*(.98+.022*cos(14*t));
   return [-.042+r*x,.231+.264*y,-.037+r*z,tint(azure(x*w,y,z*w),.89+.114*cos(t*14))];
  });
  orb(g,[-.042,.502,-.037],.037,gold,9,5);
  g.box(-.071,.077,.296,.143,.16,.021,0x1a427b);
  g.ball(-.071,.148,.292,.071,.077,.021,blue);
  for(let j=0;j<3;j++)g.box(-.07,.07-j*.025,.32+j*.024,.248,.029,.054,0xf3dfbb);
 }else if(k===3){
  const amber=glaze(0xa04022,0xe8a53b,0x451938,.34);
  pod(g,[0,.095,.184],.399,.103,.159,0,amber,19,8);
  g.tube([-.034,.129,.218],[-.038,.438,-.36],.024,.014,0x813d32);
  for(const s of [-1,1]){
   const base=s<0?.326:.371,side=s<0?-.163:-.312;
   // Two triangular cream sails, rolled at the foot and billowing apart.
   function sail(u,v){
    const q=sin(u*PI)*(1-v);
    return [-.033+s*(.019+u*base*(1-v)),.216+.206*v+.12*q,side*v+(.163+.064*u*u)*(1-v)-.048*q];
   }
   g.patch(11,11,(u,v)=>{
    const c=mix(0xdab99d,0xfffdf0,clip(.49+.648*sin(u*PI)+.312*v-.229*u));
    return [...sail(u,v),c];
   });
   draw(g,7,t=>sail(t,0),.021,0xe5c397,.017);
   draw(g,7,t=>sail(1,t),.014,0xfff8c9,.009);
  }
  facet(g,[-.033,.437,-.36],[-.197,.461,-.331],[-.033,.396,-.244],0xe42827,0xff7261);
  draw(g,12,t=>[-.342+.684*t,.177+.022*sin(PI*t),.258+.032*sin(PI*t)],.022,0xfdf3d4);
  for(let j=-1;j<=1;j++)dot(g,[j*.139,.173,.254],.029,0x16416a);
 }else if(k===4){
  const p=[-.024,.201,.033],a=-.711;
  const peel=glaze(0xfda318,0xffe447,0xb84618,.59);
  const citron=(u,v,h=0)=>{
   const t=T*u,q=PI*(v-.5),y=cos(q)*cos(t),z=cos(q)*sin(t),x=sin(q);
   const r=.259*(.991+.015*cos(t*8+v*3));
   return ray(p,.326*x+.029*x**9,r*y*.82+h,r*z,a);
  };
  g.patch(24,15,(u,v)=>{
   const t=T*u,q=PI*(v-.5),x=sin(q),z=cos(q)*sin(t);
   return [...citron(u,v),tint(peel(x*cos(a)-z*sin(a),cos(t)*cos(q),x*sin(a)+z*cos(a)),.984+.022*cos(8*t))];
  });
  for(let j=0;j<13;j++)dot(g,citron(.09*sin(j*2.427),.228+.5*(j%6)/6,.004),.008+.005*(j%3),j%3?0xffcc3f:0xe4801d);
  leaf(g,[.211,.231,-.172],3.61,.291,.111,.089);
  leaf(g,[.188,.169,-.168],.611,.182,.077,.057,0xaacd2e);
  g.tube([.181,.213,-.145],[.261,.317,-.244],.033,.017,0x703218);
  draw(g,7,t=>citron(.103,.382+t*.211,.009),.021,0xfffbb1,.007);
 }else{
  // The pectoral fins open like wings. Separate lobes leave a deep notch
  // in the tail, and the eye points towards the top of the board.
  const a=.184,p=[0,.135,-.057],q=(x,y,z)=>ray(p,x,y,z,a);
  for(let s of [-1,1]){
   const fin=(u,v)=>q(s*(.056+.298*v),.038+.07*sin(PI*v)*sin(PI*u),-.132+.264*v+.236*u*(1-.83*v));
   g.patch(9,7,(u,v)=>[...fin(u,v),mix(0x0b779b,0x5cf7f8,.272+.513*v+.181*cos(6*PI*u))]);
   for(let j=0;j<3;j++)draw(g,4,t=>fin(.12+.28*j,t),.012,0x97fff0,.005);
   pod(g,q(s*.101,.007,.331),.163,.058,.061,s*.681,glaze(0x059aab,0x67e9fc,0x144389),10,6);
  }
  pod(g,p,.296,.141,.161,a+PI/2,mint,20,11);
  for(let s of [-1,1]){
   const e=q(s*.084,.100,-.153);orb(g,e,.04,ivory,7,4);eye(g,add(e,0,.02,-.004),.027);
  }
  draw(g,8,t=>q((2*t-1)*.138,.069+.083*sin(t*PI),-.024+.068*sin(t*PI)),.017,0x99fff2);
 }
});

register('mossgarden',['红枫叶','苔团','绣球花','纸鹤','金折扇','青瓷兔'],(g,k)=>{
 if(k===0){
  const p=[-.036,.119,.081];
  // Saw-tooth lobes divide the blade into separate raised pleats.
  const tips=[[-.242,.159,.203],[-.373,.116,-.019],[-.273,.172,-.277],[.031,.113,-.389],[.324,.168,-.261],[.367,.143,.037],[.226,.177,.227]];
  const notch=[[-.075,.107,.145],[-.184,.131,.086],[-.178,.121,-.108],[-.068,.126,-.152],[.115,.144,-.124],[.181,.127,-.034],[.135,.132,.121],[.013,.126,.157]];
  for(let j=0;j<7;j++){
   const q=tips[j],a=notch[j],b=notch[j+1];
   for(let side=0;side<2;side++){
    const m=side?a:b;
    const pt=(u,v)=>{
     const x=(v<.4?v/.4:(1-v)/.6)*u*(.955+.045*cos(T*5*v)),dist=v-.4*x;
     const col=mix(0xc80b2d,side?0xff7240:0xff3830,.261+.54*v+.19*(1-u));
     return [p[0]+(q[0]-p[0])*dist+(m[0]-p[0])*x,.073+.062*dist+.174*sin(PI*v)*(1-.83*u),p[2]+(q[2]-p[2])*dist+(m[2]-p[2])*x,col];
    };
    g.patch(3,10,pt);

    if(!side)draw(g,6,t=>pt(0,.012+t*.841).slice(0,3),.012,0xffac57,.005);
   }
  }
  line(g,[[-.074,.044,.395],[-.091,.061,.214],[-.036,.076,.08]],.023,0x994021,6,.016);
 }else if(k===1){
  const mat=glaze(0x529920,0xd1e647,0x24491e,.176);
  g.ball(0,.117,.014,.309,.149,.283,mat,15,8);
  for(let j=0;j<10;j++){
   const t=T*j/10,p=polar([0,.129+.039*sin(2*j),.016],.241+.018*sin(3.4*j),t);
   const r=.129+.029*cos(j*2.365);
   g.ball(...p,r,r*1.19,r*.941,mat,9,6);
   if(j%2===0){
    dot(g,add(p,0,r*1.108,0),.029,0xe7fc7a);
    dot(g,add(p,-.045,r*1.012,.038),.013,0xecffa8);
   }
  }
  orb(g,[0,.176,.041],.193,mat,12,7);
  const base=[-.018,.334,-.086];
  g.tube([-.026,.239,.038],base,.026,.018,0x457414);
  leaf(g,base,3.666,.333,.138,.083,0xb7f44f);
  leaf(g,base,5.446,.289,.136,.096,0x7aee39);
  orb(g,[.166,.366,.04],.048,glaze(0x69b942,0xfeffbb,0x367530));
 }else if(k===2){
  const petals=[glaze(0x3948c9,0x828afa,0x281b6e,.38),glaze(0x364fd0,0xa59aff,0x252071,.34)];
  g.ball(0,.146,0,.299,.221,.296,blue,11,7);
  for(const a of [.33,2.149,4.214])leaf(g,[0,.093,0],a,.404,.174,.082,0x88c344);
  for(let j=0;j<9;j++){
   const a=j*2.4,r=.248*sqrt(j/8),h=.349-.136*(j/8);
   const p=polar([0,h,0],r,a);
   for(let k=0;k<4;k++){
    const b=k*PI/2+a;
    pod(g,polar(p,.064,b),.079,.047,.068,b,petals[(k+j)%2],6,3);
   }
   orb(g,add(p,0,.058,0),.031,j%3?0xffedb0:0xadf0ff,6,3);
  }
 }else if(k===3){
  // Paper crane: the two broad facets fold back under the leading edge.
  const breast=[.014,.147,.161],neck=[.017,.259,-.115],peak=[-.153,.382,-.292];
  const top=[-.012,.397,.018],heel=[.007,.042,.032];
  for(let s of [-1,1]){
   const tip=[s*.397,.345,.012+s*.101],elbow=[s*.18,.127,.194],base=[s*.094,.154,-.089];
   facet(g,breast,elbow,tip,0xcd8975,0xffe8be);
   // Wedge of dyed paper between a warm leading edge and its snowy fold.
   const crease=tip.map((v,i)=>v*.76+base[i]*.24);
   facet(g,base,elbow,crease,0xf5d5be,0xfffbeb);
   facet(g,crease,elbow,tip,0xd65b59,0xff8b67);
   facet(g,heel,base,tip,0x9a7256,0xf7dcaf);
   facet(g,breast,heel,elbow,0xaf8668,0xeebf96);
   facet(g,top,base,breast,s===1?0xffebb8:0xfff5dc,0xfffdf6);
   facet(g,top,base,neck,0xd59c90,0xffe5bb);
   const shoulder=[.087*s,.171,-.151],plume=[.139,.299,.388];
   facet(g,neck,shoulder,peak,0xfff8eb,s>0?0xcaa78d:0xffedc4);
   facet(g,shoulder,base,neck,0xffe3b2,0xfff9e4);
   facet(g,breast,base,plume,0xf6cfa2,0xfffbef);
   facet(g,heel,breast,plume,0xcca58a,0xf9dcbd);
  }
  facet(g,peak,[-.078,.266,-.191],[-.09,.217,-.347],0xe83a27,0xf87344);
  facet(g,peak,[-.19,.323,-.22],[-.09,.217,-.347],0xa41029,0xff6843);
  dot(g,[-.125,.361,-.277],.016,0x2f262c);
 }else if(k===4){
  const p=[-.021,.043,.283];
  const fold=(u,v,h=0)=>{
   const a=(u-.5)*2.152-1.472,r=.648*v;
   return polar(p,r,a,.083+.067*v+.041*v*cos(T*10*u)+h);
  };
  for(let [r0,r1,dark,light] of [[.193,.361,0x87380d,0xe59025],[.359,.847,0xe76807,0xffdf39],[.847,.903,0x921f0e,0xe44d13],[.903,.989,0xe88414,0xffec6e],[.988,1,0xae3a12,0xe5760d]]){
   g.patch(40,1,(u,v)=>[...fold(u,r0+(r1-r0)*v),mix(dark,light,.49+.39*cos(T*10*u)+.12*v)]);
  }
  for(let j=0;j<=10;j++)draw(g,3,t=>fold(j/10,.042+t*(j===0||j===10?.96:.857),.007),.012,0x973e13,.009);
  for(let j=0;j<4;j++){
   const q=fold(.261+.16*j,.624,.021);
   for(let i=0;i<5;i++)dot(g,polar(q,.035,T*i/5),.029,0xffef93);
   dot(g,add(q,0,.021,0),.012,0x9b3a23);
  }
  g.tube([-.031,.038,.36],fold(.5,.108),.024,.037,0x752610);
  orb(g,fold(.5,.084,.029),.042,gold);
 }else{
  // A celadon rabbit. The white areas are the glazed muzzle and the
  // inside of each ear, not two more beads at the edge of the silhouette.
  const jade=glaze(0x13b8c2,0x81fff2,0x105075,1.09);
  g.ball(0,.147,.081,.27,.151,.218,jade,16,8);
  for(let sign of [-1,1]){
   const p=[sign*.118,.218,-.216],a=1.571+sign*.299;
   pod(g,p,.222,.086,.096,a,jade,11,7);
   pod(g,add(p,0,.067,.004),.156,.023,.046,a,glaze(0x64dcdb,0xd4fff5,0x218d99),8,5);
   pod(g,[sign*.151,.113,.257],.103,.104,.081,1.42,jade,9,5);
  }
  g.ball(0,.244,.046,.305,.221,.244,jade,20,11);
  for(const s of [-1,1]){
   eye(g,[s*.139,.437,.063],.035);
   pod(g,[s*.046,.399,.191],.071,.039,.049,0,ivory,8,5);
   dot(g,[s*.194,.394,.125],.033,0xff9881);
  }
  dot(g,[0,.451,.164],.026,0x8e5033);
 }
});
register('summit',['朱漆茶壶','抹茶卷','靛花茶盏','雪山饭团','蜂蜜松饼','薄荷糖'],(g,k)=>{
 if(k===0){
  const tea=glaze(0xe11336,0xff5f50,0x770922,1.33);
  const lid=glaze(0xb91326,0xff4646,0x650c23);
  g.ball(0,.176,.016,.275,.18,.281,tea,21,11);
  g.turned(0,.012,.016,[[.206,.259,0x871121],[.216,.295,0xa71927],[.216,.318,0xffb93a],[.198,.325,0x95111f],[.155,.366,0xe42031],[.087,.39,0xff4843],[0,.396,0xf32229]],22);
  rim(g,[0,.395,.016],.068,.068,.016,gold,15);
  orb(g,[0,.445,.016],.073,lid,11,7);
  const spout=t=>[-.204-.203*t,.172+.182*t**2,-.037-.122*t];
  draw(g,10,spout,.122,0xd71a21,.056);
  rim(g,spout(1),.062,.062,.021,gold,15);
  dot(g,add(spout(1),0,-.012,0),.063,0x490a24);
  draw(g,13,t=>[.187+.213*sin(PI*t),.202+.065*sin(PI*t),-.15+.316*t],.042,0xcd192b,.042);
  for(let j=0;j<5;j++){
   const a=T*j/5;
   dot(g,polar([.014,.235,.256],.043,a),.029);
  }
  dot(g,[.014,.25,.256],.025,0xffbb19);
 }else if(k===1){
  // An upright slice of tea sponge with a hand-rolled spiral of cream.
  const tea=glaze(0x65ae26,0xb1ed47,0x255320,.32);
  g.turned(0,0,0,[[.288,.022,0x774221],[.343,.027,0x9b692d],[.37,.067,0x677c23],[.374,.272,0x7caa2b],[.34,.301,0xb3d147],[.287,.326,0x85b422],[.06,.332,0x84b42b],[0,.33,0x78ac25]],32);
  const curl=(u,v)=>{
   const t=-.574+T*1.621*u,r=.012+.275*u+.031*sin(T*v);
   return [r*cos(t),.326+.022*cos(T*v),r*sin(t),mix(0xe1bd77,0xfff7b1,.72+.279*cos(T*v))];
  };
  g.patch(45,6,curl);
  leaf(g,[.132,.345,-.115],-.212,.209,.083,.08,0x7bda2d,0x2c692f);
  leaf(g,[.105,.313,-.101],-1.72,.216,.076,.082);
  orb(g,[.141,.377,-.157],.046,tea);
  for(let j=0;j<13;j++){
   const a=j*2.411;dot(g,[.318*cos(a),.319,.316*sin(a)],.012,0x477718);
  }
 }else if(k===2){
  // Deep indigo glaze and six ivory brush marks around the rim.
  g.turned(-.033,0,.007,[[0,0,0x1a193d],[.145,.009,0x23175e],[.17,.05,0x191868],[.244,.077,0x343fbb],[.325,.178,0x4357e9],[.323,.295,0x526bec],[.297,.327,0xa7a4ff],[.271,.338,0xfff4c9],[.249,.317,0xf8e9d3],[.226,.282,0x5038a1],[.203,.205,0x2d215b],[0,.172,0x16123e]],23);
  draw(g,12,t=>[.176+.21*sin(t*PI),.213+.006*sin(PI*t),-.143+.294*t],.038,0x3346b5);
  rim(g,[-.033,.311,.007],.3,.3,.021,blue,22);
  // The inside is a pool of deep tea with two small window reflections.
  g.ball(-.033,.221,.007,.213,.036,.213,glaze(0x513031,0xc67f2b,0x1e1036,.46),20,7);
  for(let j=0;j<7;j++){
   const a=j*T/7+.21;
   pod(g,polar([-.033,.304,.007],.306,a),.041,.021,.024,a,ivory,7,5);
  }
  draw(g,7,t=>polar([-.033,.252,.007],.139,3.342+t*1.114),.016,0xffe599,.01);
  dot(g,[.017,.261,-.144],.018,0xffeda8);
 }else if(k===3){
  const p=[0,0,.046];
  const rice=(u,v)=>{
   const a=u*T-PI/2,b=v*PI,r=sin(b)**.61*(.309+.059*cos(a*3-PI/2)-.009*cos(6*a)),y=-.203*cos(b);
   return [...polar(p,r,a,y),ivory(cos(a)*sin(b),-cos(b),sin(a)*sin(b))];
  };
  g.patch(30,14,rice);
  for(let j=0;j<14;j++){
   const u=j*.382%1,v=.573+.17*((j*17)%5)/5,pt=rice(u,v).slice(0,3);
   if(pt[2]>.12&&abs(pt[0])<.148)continue;
   pod(g,pt,.032,.014,.02,u*4,ivory,6,4);
  }
  g.patch(9,9,(u,v)=>{
   const x=(u-.5)*.237,y=.194-.033*(2*u-1)**2-.123*v**2;
   return [x,y,.143+.18*v,mix(0x112332,0x365346,.4+.281*cos(u*23)+.15*v)];
  });
  g.box(0,-.021,.293,.237,.191,.063,0x1e3234);
  orb(g,[.014,.187,-.054],.074,ruby,10,6);
 }else if(k===4){
  const honey=glaze(0xe2670f,0xffbd23,0x9d3809,1.26);
  for(let j=0;j<3;j++){
   const r=.376-j*.017,dy=.042+j*.092;
   g.turned(.019*sin(j*2),dy,0,[[0,-.044,0x8e2c0a],[r-.066,-.049,0xbf5013],[r-.014,-.014,0xe07c1c],[r,.027,0xffc958],[r-.024,.054,0xf4ae34],[r-.037,.065,0xe36a10],[0,.083,0xf59b13]],25);
  }
  g.patch(30,5,(u,v)=>{
   const a=u*T,r=(.23+.038*sin(a*5+.291)+.035*cos(a*3))*v;
   return [r*cos(a),.323+.02*(1-v*v),r*sin(a),honey(v*cos(a),.9-.49*v,v*sin(a))];
  });
  for(let j=0;j<3;j++){
   const a=.53+j*.818;
   draw(g,6,t=>polar([0,.329-.221*t**2,0],.209+.168*sin(t*1.513),a),.049,0xe7760e,.027);
   orb(g,polar([0,.11,0],.37,a),.042,honey);
  }
  g.box(.002,.372,-.047,.255,.053,.192,0xffeb71,.351);
  g.box(.002,.403,-.047,.222,.014,.168,0xffef88,.351);
  dot(g,[-.197,.341,-.091],.022,0xfffbb9);
 }else{
  // A twisted mint drop. Each end is folded in eight blue-green flutes.
  const p=[0,.147,0],a=-.487;
  for(let s of [-1,1]){
   g.patch(24,5,(u,v)=>{
    const t=T*u+v*.707,b=.069+.132*v**1.6,r=b*(.76+.24*sin(t*8));
    const point=ray(p,s*(.277+.144*v+.023*sin(t*4)*v),r*cos(t)*.72,r*sin(t),a);
    return [...point,mix(0x076287,0x48ffee,.51+.38*sin(t*8)+.09*v)];
   });
   pod(g,ray(p,s*.27,0,0,a),.039,.083,.082,a,gold,9,5);
  }
  pod(g,p,.279,.193,.209,a,mint,20,11);
  for(let j=0;j<3;j++){
   const t0=T*j/3;
   g.patch(16,3,(u,v)=>{
    const t=t0+u*2.39+v*.43,r=.191*u,x=.259*u*cos(t),z=r*sin(t);
    return [...ray(p,x,.203*sqrt(max(0,1-.86*u*u)),z,a),mix(0x77ffde,0xe4fff1,v)];
   });
  }
  dot(g,[-.073,.346,-.031],.023,0xf6fffb);
 }
});
register('lakeside',['红锦鲤','荷叶','鸢尾花','小白鸭','莲蓬','水滴'],(g,k)=>{
 if(k===0){
  // The taper and sinuous dorsal stroke separate a koi from a sea fish.
  const scale=glaze(0xee1631,0xff4d41,0x990d2f,.42);
  const path=v=>[-.089*cos(v*PI*1.37)+.096*sin(v*PI*2.24),.148+.028*sin(v*PI),-.369+.639*v];
  const fish=(a,v)=>{
   const b=sin(PI*v)**.621*(1.457-1.044*v),x=cos(a),y=sin(a);
   const light=sin(a*3+v*15)*.08+v;
   const skin=(light>.412&&light<.494||light>.716&&light<.777)?ivory:scale;
   return [...add(path(v),b*.208*x,b*.148*y,0),skin(x*sin(PI*v),y*sin(PI*v),v*2-1)];
  };
  g.patch(22,18,(u,v)=>fish(T*u,v));
  for(const s of [-1,1]){
   const p=path(.249);
   pod(g,add(path(.44),s*.218,.009,.062),.154,.036,.08,s<0?2.502:.613,scale,11,5);
   g.patch(8,4,(u,v)=>{
    const a=path(1);
    return [...add(a,.141*u*s+.081*u*v,.061*sin(u*PI)+.039*v,.167*u-.099*u*v),mix(0xba1e28,0xff994e,v)];
   });
   const q=add(p,.136*s,.102,-.018);
   orb(g,q,.041,gold,7,4);eye(g,add(q,0,.024,-.001),.028);
  }
  draw(g,9,t=>fish(PI*.54,.441+.371*t).slice(0,3),.021,0xfc782d,.009);
 }else if(k===1){
  const p=[-.017,.039,.015];
  const pad=(u,v,h=0)=>{
   const a=.877+u*(T-.565),r=(.357+.016*sin(a*8)+.018*sin(3*a))*v;
   const y=.144*sin(v*2.76)+.025*v*cos(7*a)+.014*v*sin(a*4)+.063*v;
   return polar(p,r,a,y+h);
  };
  g.patch(42,9,(u,v)=>{
   const a=.877+u*(T-.565),l=clip(.19+.509*v+.179*sin(a*7)-.208*cos(a-.237));
   return [...pad(u,v),mix(0x127138,0x95e439,l)];
  });
  g.patch(42,1,(u,v)=>[...pad(u,1-v*.042,.004),mix(0xe2ed66,0x7cba29,v)]);
  for(let j=0;j<=8;j++)draw(g,6,t=>pad(j/8,.024+t*.911,.005),.013,0xbce555,.003);
  for(let [u,v,r] of [[.489,.541,.063],[.382,.742,.031],[.854,.67,.052]]){
   const q=pad(u,v,r*.643);
   orb(g,q,r,glaze(0x5bc97a,0xf7ffdb,0x06603e,1.37),9,6);dot(g,add(q,-r*.24,.932*r,-.137*r),.319*r);
  }
  g.tube([-.038,.004,.021],p,.041,.026,0x5e9732);
 }else if(k===2){
  const violet=glaze(0x5946c2,0x9d8dff,0x30205b,.46);
  for(let i=0;i<6;i++){
   const a=i*PI/3+.511,inner=i%2;
   const iris=(u,v)=>{
    const w=(inner?.119:.174)*sin(PI*v)**.551,r=(inner?.248:.336)*v,x=2*u-1,b=sin(v*PI);
    const frill=.023*cos(T*4*u+.59*i)*v**2;
    const q=ray([0,.137,0],r,.211*b+.057*v+(inner?.266*v:-.091*v)+frill-.119*b*x*x,w*x,a);
    const c=violet(cos(a)*v,.869-.41*x*x,sin(a)*v);
    return [...q,mix(c,0xc7c6ff,.021+.26*abs(x)+.17*v**7)];
   };
   g.patch(12,11,iris);
   if(!inner){
    draw(g,6,t=>iris(.5,.19+t*.476).slice(0,3),.033,0xffac26,.012);
    draw(g,6,t=>iris(.538,.216+t*.412).slice(0,3),.016,0xffec7d,.008);
   }
  }
  orb(g,[0,.208,0],.103,blue,10,6);
  for(let j=0;j<3;j++)dot(g,polar([0,.31,0],.077,T*j/3-.195),.033,0xffd354);
 }else if(k===3){
  const milk=glaze(0xffecc3,0xfffffa,0xbc804e,.693);
  const p=[-.034,.176,.079];
  pod(g,p,.342,.208,.244,-.39,milk,21,11);
  pod(g,[-.083,.273,.113],.216,.109,.141,-.313,ivory,15,8);
  g.tube([-.209,.199,.149],[-.39,.293,.214],.121,.019,0xffe4bb);
  const head=[.131,.344,-.107];
  orb(g,head,.196,milk,17,12);
  pod(g,[.281,.295,-.222],.144,.067,.092,-.57,gold,13,7);
  const a=-.701;
  for(let s of [-1,1]){
   const e=ray(head,.083,.107,s*.131,a);eye(g,e,.037);
  }
  draw(g,6,t=>[-.203+.205*t,.366+.024*sin(PI*t),.17-.039*t],.012,0xecc895,.006);
 }else if(k===4){
  const edge=glaze(0xec8e18,0xffda4f,0xa54516,.47);
  g.turned(0,0,0,[[.056,.009,0x895c1a],[.083,.07,0xb55b13],[.235,.131,0xe17a0c],[.354,.279,0xe6760b],[.366,.334,0xf29915],[.326,.369,0xffc432],[.179,.356,0xffb32d],[0,.344,0xf59617]],25);
  rim(g,[0,.339,0],.342,.342,.029,edge);
  for(let j=0;j<7;j++){
   const a=T*j/6+.314,p=polar([0,.364,0],j===6?0:.211,a);
   g.ball(...p,.092,.026,.085,0x9c4014,9,5);
   pod(g,add(p,0,.027,0),.067,.039,.06,a,glaze(0xffad29,0xffef89,0xac5112),8,5);
   dot(g,add(p,-.024,.061,-.007),.019,0xffef98);
  }
  g.tube([-.012,.023,.026],[-.15,.092,.349],.041,.038,0x7a972f);
 }else{
  const water=glaze(0x00bacd,0x74fff2,0x1740a3,1.326),p=[.017,.212,.044];
  const drop=(u,v,b=0)=>{
   const a=u*T,t=v*PI,x=cos(a),y=sin(a);
   const r=.306*(sin(t)**.813)*(1.279-.664*v);
   return [...ray(p,x*r,y*r*.773+b,(.51-v)*.697,-.36),water(x*sin(t),y*sin(t),.86-1.74*v)];
  };
  g.patch(29,17,(u,v)=>drop(u,v));
  draw(g,9,t=>drop(.36,.217+.291*t,.003).slice(0,3),.034,0xe4fff7,.011);
  draw(g,8,t=>drop(.118,.147+.273*t,.009).slice(0,3),.019,0x96fff3,.005);
  orb(g,[.264,.121,-.186],.091,water,11,7);
  dot(g,[.241,.216,-.194],.026);
  orb(g,[.19,.093,-.312],.052,water,9,6);
  dot(g,drop(.285,.487,.009).slice(0,3),.043);
 }
});
})();
