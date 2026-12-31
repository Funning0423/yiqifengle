/* Six keepsakes from the lighthouse. A token and its goal miniature share
 * one opaque mesh. The host handles fit, shadows and all special emblems. */
(function(W){
'use strict';
const {glaze,mix,clip,tint}=W,{PI,sin,cos,abs,min}=Math,T=2*PI;
const brass=glaze(0xffb616,0xffef6a,0xab4314,.57),
 ivory=glaze(0xfffbf1,0xffffff,0x9686a4,.56),
 indigo=glaze(0x252140,0x554879,0x251329,.18),
 violet=glaze(0x901be2,0xd987ff,0x411581,.78);
function spin(g,a){
 const c=cos(a),s=sin(a),p=g.positions;
 for(let i=0;i<p.length;i+=3){
  const x=p[i],z=p[i+2];p[i]=x*c-z*s;p[i+2]=x*s+z*c
 }
}
function line(g,points,r,c,n=6){
 for(let j=1;j<points.length;j++)g.tube(points[j-1],points[j],r[j-1]??r,r[j]??r,c,n)
}
function skin(g,n,rows,fn){
 let old;
 for(let j=0;j<=rows;j++){
  const ring=[],count=j===0||j===rows?1:n;
  for(let i=0;i<count;i++)ring.push(g.v(...fn(i*T/n,j/rows,j,i)));
  if(j)for(let i=0;i<n;i++){
   const next=(i+1)%n;
   if(j===1)g.indices.push(old[0],ring[next],ring[i]);
   else if(j===rows)g.indices.push(old[i],old[next],ring[0]);
   else g.quad(old[i],old[next],ring[next],ring[i])
  }
  old=ring
 }
}
function tri(g,a,b,c,u,v=u,w=u){g.indices.push(g.v(...a,u),g.v(...b,v),g.v(...c,w))}

// Coral calfskin, a rolled spine, individual gilded page edges, and a
// compass rose stamped in relief. Both the head and foot have brass corners.
function book(g){
 function block(cx,w,d,r,rows){
  skin(g,24,rows.length-1,(a,t,j,i)=>{
   const [y,b,h]=rows[j],corner=(i/6)|0,phi=corner*PI/2+(i%6)*PI/10;
   const x=b*((corner===0||corner===3?w-r:r-w)+r*cos(phi)),z=b*((corner<2?d-r:r-d)+r*sin(phi));
   return [cx+x,y,z,mix(h,0xffc491,clip(.102-.088*x-.11*z+.05*cos(phi+2)))]
  })
 }
 block(.034,.663,.717,.081,[
  [.077,0,0x96221d],[.082,.951,0xbf5b2f],[.125,1,0xffd390],[.176,1,0xffe6aa],
  [.192,1,0xcc8044],[.218,1,0xffebb4],[.263,1,0xf4c173],[.275,.99,0xd1813f],
  [.297,1,0xffdb97],[.355,1,0xffedc5],[.366,.985,0xca642d],[.374,0,0xffe597]
 ]);
 for(let j=0;j<2;j++){
  const b=j?.354:0;
  block(.018,.718,.786,.123,[
   [b,0,0x9e1328],[b,.935,0x99112c],[b+.028,1,0xbf0d20],
   [b+.081,1,0xec1e23],[b+.118,.957,0xff5543],[b+.127,.904,0xf32121],
   [b+.139,.29,0xf51124],[b+.139,0,0xef1326]
  ])
 }
 const back=t=>[-.647,.245,t];
 line(g,[back(-.786),back(-.747),back(.751),back(.788)],[.071,.147,.147,.051],0xd5172d,12);
 for(const u of [-.567,.542]){
  line(g,[back(u),back(u+.061)],.151,0xffb92d,12);
  const x=.567,w=.086,z=u<0?-.658:.658;
  tri(g,[x-w,.486,z],[x+w,.486,z],[x+w,.486,z+(u<0?.157:-.157)],0xffaf27,0xffec84,0xffcf42)
 }
 // The embossed line of the joint catches the same light as the spine.
 line(g,[[-.506,.485,-.684],[-.506,.496,-.283],[-.506,.496,.309],[-.506,.483,.684]],.022,0xad1122);
 const x=.081,z=-.027;
 g.ring(x,.502,z,.309,.026,0xffae23,24);
 for(let i=0;i<8;i++){
  const a=i*PI/4,w=i%2?.182:.381,m=[x,.574,z];
  const P=(r,q)=>[x+r*cos(a)-q*sin(a),.506,z+r*sin(a)+q*cos(a)];
  tri(g,m,P(.041,.091),P(w,0),0xffdd51,0xffa627,0xfff2a7);
  tri(g,m,P(.041,-.091),P(w,0),0xfffbd0,0xffe958,0xffa328)
 }
 g.ball(x,.567,z,.072,.049,.072,brass,10,5);
 g.patch(3,3,(u,v)=>[.235+.182*u+.036*v,.251-.138*v*v,.671+.291*v-.092*min(u,1-u)*v,
  mix(0xf68c14,0xffdf57,.23+.77*sin(PI*u))]);
 spin(g,-.198)
}

// A writing quill. A long exposed ferrule, ink slit, unequal vanes
// and angled cuts read even at the 32 px width used in the book.
function quill(g){
 const stations=[0,.069,.121,.185,.202,.246,.31,.329,.405,.451,.539,.553,.61,.682,.703,.771,.849,.93,.976,1];
 const center=t=>[-.208+.534*t-.174*sin(PI*t),.239+.207*sin(PI*t)+.168*t*t,.349-1.371*t];
 const vane=(a,b,j)=>{
  const t=stations[j],p=center(t),u=cos(a),v=sin(a),s=sin(PI*t)**.693;
  const split=(u>0?[3,10]:[6,13]).includes(j),wide=u>0?.35:.492;
  const w=u*s*wide*(1.28-.57*t)*(split?1-.82*u*u:1);
  const curl=.184*abs(w)+.068*s*u*u;
  const h=s*(.139*v-.092*u*u-.056*u+.01*sin(21*t+4*u));
  const l=clip(.409+.44*v-.259*u+.132*t+.08*sin(26*t+u*3));
  const tint=mix(0x075034,0x1cba42,l);
  return [p[0]+w,p[1]+h,p[2]+.24*w-curl,mix(tint,0xbaf66d,clip((l-.602)*1.96))];
 };
 skin(g,18,stations.length-1,vane);
 const at=(j,k)=>{const [x,y,z]=vane(Math.acos(k),0,j);return [x,y+.014,z]};
 const rib=stations.map((_,j)=>at(j,0));
 line(g,rib,stations.map(t=>.051-.047*t),0xfff7ae,6);
 for(const s of [-1,1])for(const j of (s<0?[1,7,11]:[4,8,12]))
  line(g,[at(j,0),at(j+1,.38*s),at(j+2,.813*s)],[.015,.009,.003],s===1?0x51d849:0xd6fc99,4);
 // A folded, gold-plated nib with a distinct opening and a dark tip.
 const neck=[-.264,.212,.49],heel=[-.287,.19,.571];
 line(g,[heel,neck,center(0),at(1,0)],[.079,.076,.065,.047],0xffe69c,9);
 g.tube([-.245,.226,.444],[-.277,.201,.531],.096,.101,0xffbf32,12,1.08);
 const nib=[[-.475,.071,1.017],[-.417,.126,.839],[-.343,.168,.663],heel];
 line(g,nib,[.017,.097,.184,.083],0xf49714,12);
 line(g,[[-.478,.091,1.011],[-.418,.231,.836],[-.352,.348,.663]],[.016,.018,.021],0x673435,6);
 g.ball(-.344,.349,.669,.049,.026,.05,indigo,9,5);
 g.ball(-.475,.079,1.019,.031,.034,.045,indigo,8,4);
 spin(g,.393)
}

// A small reading lamp. The off-centre shade keeps the stem, pull cord,
// bulb and the oval foot legible even from the steep gameplay camera.
function lamp(g){
 const shade=[[0,.546,0xca5109],[.51,.552,0xe68e0c],[.668,.591,0xf19409],[.689,.647,0xffd72d],
  [.652,.684,0xffb90c],[.49,.841,0xffda21],[.367,1.049,0xffe335],[.348,1.086,0xffbc07],
  [.341,1.111,0xffee76],[.267,1.118,0xffc11c],[.251,1.076,0xe98a09],[.191,1.033,0xffee69],[0,1.035,0xfff395]];
 skin(g,36,shade.length-1,(a,t,j)=>{
  const [w,h,c]=shade[j],f=cos(12*a),v=cos(a),z=sin(a),q=w*(1+.03*f);
  const l=clip(.159-.284*v-.14*z+.139*f);
  return [-.16+q*v,h+(j===2||j===3?.027*f:0)-.091*q*z,-.42+q*z*.838,
    mix(tint(c,.97-.062*v+.047*f),0xfffc95,l)]
 });
 const foot=[[0,0,0xb34d05],[.46,.018,0xaa4512],[.528,.08,0xe87600],[.538,.152,0xffbc0d],
  [.476,.198,0xffd91d],[.366,.239,0xffe859],[.21,.258,0xf39609],[0,.289,0xffcc14]];
 skin(g,22,foot.length-1,(a,t,j)=>{
  const [w,h,c]=foot[j];return [.184+w*cos(a),h,.657+.616*w*sin(a),mix(c,0xfff29c,clip(.159-.287*cos(a)-.21*sin(a)))]
 });
 const elbow=[[.193,.229,.697],[.208,.374,.664],[.168,.472,.511],[.048,.481,.37],[-.125,.524,.164],[-.109,.707,-.262]];
 line(g,elbow,[.128,.111,.082,.091,.11,.124],0xe88808,9);
 line(g,elbow.map(([x,y,z])=>[x-.061,y+.054,z]),.019,0xffec69);
 g.ball(-.11,.587,-.088,.236,.201,.233,ivory,12,7);
 g.ball(.181,.463,.522,.104,.087,.103,brass,9,5);
 g.ball(-.161,1.064,-.423,.139,.106,.128,brass,11,5);
 const pull=[[.346,.637,-.086],[.406,.431,.114],[.473,.242,.32]];
 line(g,pull,.02,0x9a4a15,5);
 g.ball(...pull[2],.085,.091,.085,brass,9,5);
 spin(g,-.134)
}

// A cobalt cut-glass inkwell. Facets travel from the broad belly to a
// narrow open mouth filled with dark ink beneath an enamelled rolled rim.
function inkwell(g){
 const rings=[
  [0,0,.111,0x123070],[.523,.026,.123,0x091f5b],[.728,.104,.142,0x164ac6],
  [.8,.214,.161,0x1588e8],[.848,.397,.147,0x073ebf],[.815,.544,.113,0x0a50dd],
  [.698,.712,.043,0x1474fb],[.54,.826,-.087,0x249bf7],[.352,.864,-.193,0x173fbb],
  [.319,.912,-.236,0x10329c],[.326,.973,-.264,0x4479fc],[.414,1.014,-.263,0x123ab6],
  [.43,1.117,-.263,0x3288ff],[.371,1.173,-.263,0x75cbff],[.29,1.174,-.263,0x3b90fc],
  [.246,1.106,-.263,0x122475],[.236,1.062,-.263,0x071340],[.222,1.067,-.263,0x141457],[0,1.081,-.263,0x182987]
 ];
 skin(g,36,rings.length-1,(a,t,j)=>{
  const [r,h,cz,c]=rings[j],x=cos(a),z=sin(a),cut=j>1&&j<9;
  const f=cut?cos(12*a):0,b=r*(1+.047*f);
  const l=clip(-.261*x-.192*z+.109*f+.036);
  return [x*b,h,cz+z*b*(cut?.88:1),mix(c,j>14?0x3d5aa3:0x91e7ff,l**1.46)]
 });
 // Follow the actual facets of the flask so the enamel cannot sink into
 // its shoulder at the widest part of the drop.
 const surface=(row,col)=>{
  const i=col|0,j=row|0,u=col-i,v=row-j;
  const a=3*(1+36*(j-1)+i),p=g.positions;
  const sample=k=>(1-v)*((1-u)*p[a+k]+u*p[a+k+3])+v*((1-u)*p[a+k+108]+u*p[a+k+111]);
  return [sample(0),sample(1),sample(2)]
 };
 skin(g,16,9,(a,t)=>{
  const r=1.972*sin(t*PI)**.607*(.576+t*.77),v=cos(a),w=sin(a);
  const [x,y,z]=surface(8.16-2.983*t,9+r*v),h=.022+.049*w*r;
  return [x,y+h,z+h,mix(0x52a6ff,0xf5fdff,clip(.39+.55*w-.35*v))]
 });
 line(g,[[-.598,.565,-.203],[-.587,.681,-.045],[-.536,.754,.128],[-.481,.772,.184]],
  [.019,.058,.069,.009],0xc2f9ff,7);
 g.ball(-.356,.764,.401,.071,.04,.065,ivory,8,5);
 g.ball(-.128,1.086,-.327,.079,.017,.035,ivory,8,4);
 line(g,[[.518,.667,.471],[.584,.586,.433],[.677,.446,.443]],[.008,.036,.013],0x36a7ff,5);
 spin(g,.116)
}

// A very young gull sitting with both feet out. Its folded slate-tipped
// wings, two little crown feathers and beak all have separate silhouettes.
function gull(g){
 const shell=glaze(0xfffdf5,0xffffff,0x83778d,.11),down=glaze(0xfff5d9,0xffffff,0xa99691,.19);
 const coat=glaze(0xc4d8ee,0xf0f9ff,0x535b81,.31);
 g.ball(0,.452,.104,.615,.456,.61,down,17,10);
 for(const s of [-1,1]){
  // Folded, tapering wings. The coloured tips point away from the viewer.
  skin(g,11,11,(a,t)=>{
   const q=sin(PI*t)**.571*(1.24-.496*t),v=cos(a),w=sin(a);
   return [s*(.502+.173*q+.18*q*v),.451+.072*t+.225*q*w,.437-1.007*t-.066*q*v,
    t>.79?mix(0x2d365a,0x687697,clip(.51+.473*w)):coat(v*s,w,1-2*t)]
  });
  g.ball(s*.284,.127,.626,.225,.127,.183,brass,9,5);
  g.ball(s*.395,.116,.716,.112,.091,.125,brass,7,4)
 }
 g.ball(.018,.794,-.191,.626,.557,.547,shell,20,11);
 for(const s of [-1,1]){
  const x=.018+.265*s;
  g.ball(x,1.279,-.069,.085,.079,.088,indigo,10,6);
  g.ball(x-.017,1.347,-.086,.025,.021,.023,0xffffff,6,4);
  g.ball(.018+s*.363,1.175,.039,.103,.044,.056,0xff9b74,8,4)
 }
 // Upper and lower mandibles meet at a honey-coloured edge.
 skin(g,12,7,(a,t)=>{
  const b=sin(PI*t)**.666*(1.38-.714*t),u=cos(a),v=sin(a);
  return [.017+.179*b*u,1.213+.083*b*v-.007*t,.043+.381*t,
   v<-.12?mix(0xd4580c,0xf7920c,t):brass(u,v,-t)]
 });
 for(let j=0;j<2;j++){
  skin(g,8,6,(a,t)=>{
   const r=.108*sin(t*PI)**.645;
   return [-.079+j*.138-.19*t+r*cos(a),1.057+.133*t+r*sin(a),-.53-(j?.348:.249)*t,
    ivory(cos(a),sin(a),-t)]
  })
 }
 spin(g,-.107)
}

// The two loops are ribbons bent right round to the knot. A coloured hem
// travels with the curve. The fishtails tuck under the cup of each loop.
function bow(g){
 for(const s of [-1,1]){
  const loop=(t,v)=>{
   const a=PI*t,q=sin(a),b=sin(2*a);
   const x=.029+.912*q+.051*q*v*v,y=.302+.119*q+.235*b+.066*q*v*v+.037*cos(v*PI*2)*b;
   const z=-.074-.129*q+v*(.137+.358*q)+.053*b+.062*v*v;
   const fold=.53+.401*b-.209*v-.197*s+.115*cos(v*PI*2)+.063*sin(3*a);
   const color=mix(0x3c1071,0xae35ee,clip(fold));
   const shine=clip(.376+.671*b-.261*v+.104*cos(v*PI*2)-.246*s);
   const c=mix(color,0xe39bff,.751*shine**4);
   return [s*x,y,z,abs(v)>.988?mix(c,0x6a1eb8,.39):c]
  };
  g.patch(19,11,(u,v)=>loop(u,v*2-1));
  for(const sign of [-1,1]){
   const points=[.056,.166,.257,.353,.456,.55,.648,.77,.876,.966].map(t=>loop(t,sign).slice(0,3));
   line(g,points,.016,sign<0?0xbc6cef:0x7a1ac7,5)
  }
  const path=[.121,.146,.184,.231,.283].map(t=>{
   const [x,y,z]=loop(t,-.415);return [x,y+.012,z]
  });
  line(g,path,[.004,.021,.03,.021,.003],0xf6c6ff,5);
  const tail=(t,v)=>{
   const q=sin(PI*t),b=v*(.123+.13*t);
   const scallop=.18*t**6*(1-abs(v));
   const x=.089+.429*t+.128*t*t+b+.064*q;
   return [x*s,.156-.116*t+.068*q+.039*cos(1.57*v)-.061*q*v,
    -.047+.944*t-.422*b-scallop,mix(0x46157e,0xbf42fa,clip(.45+.244*v+.378*t-.244*q))]
  };
  g.patch(7,6,(u,v)=>tail(u,v*2-1));
  line(g,[-1,0,1].map(v=>tail(1,v).slice(0,3)),.019,0x8d2ac5,5)
 }
 g.ball(0,.444,-.054,.242,.269,.303,violet,16,9);
 line(g,[[-.119,.639,-.197],[-.068,.682,-.172],[.006,.697,-.165],[.07,.674,-.176]],
  [.007,.028,.029,.003],0xf7c9ff,6);
 spin(g,.093)
}
const shapes=[book,quill,lamp,inkwell,gull,bow];
W.registerTokens('library',['珊瑚红精装书','绿羽毛笔','黄台灯','蓝墨水瓶','小白鸥','紫色蝴蝶结'],(g,k)=>shapes[k](g));
})(window.WindSpace);
