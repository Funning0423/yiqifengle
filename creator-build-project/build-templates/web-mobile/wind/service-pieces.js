/* Special pieces use the same local Y-up convention as the movable
 * souvenirs. The host owns their transforms, shadows and lifetime. */
(function(W){
'use strict';
const {Shape,mix,tint,clip}=W,{PI,cos,sin,pow,max,min,hypot,abs}=Math,T=2*PI;
const cord=0xffe6a0,gilt=0xffc43d,brass=0xcd7322,bronze=0x8e411c,
 deep=0x503034,cream=0xfff6da,red=0xe93425,marine=0x116f79;
function face(g,p,q,r,s,a,b=a,c=b,d=a){
 const i=g.v(...p,a);g.v(...q,b);g.v(...r,c);g.v(...s,d);g.quad(i,i+1,i+2,i+3)
}
function rod(g,p,q,w,c,n=6){g.tube(p,q,w,w,c,n)}
// Profile from the bottom pole to the top pole. Use full rings only
// where the section has width. Vertices at the seam are shared.
function body(g,n,rows,point){
 let a=[];
 for(let j=0;j<rows.length;j++){
  const b=[],count=j===0||j+1===rows.length?1:n;
  for(let k=0;k<count;k++){
   const t=T*k/n;
   b.push(g.v(...point(cos(t),sin(t),rows[j],j)));
  }
  if(j)for(let k=0;k<n;k++){
   const l=(k+1)%n;
   if(a.length===1)g.indices.push(a[0],b[k],b[l]);
   else if(count===1)g.indices.push(a[k],b[0],a[l]);
   else g.quad(a[k],b[k],b[l],a[l])
  }
  a=b;
 }
}

// A wide lacquered gold hull with a high prow, open amber well and
// curled brass ferro. Unlike a striped launch it lies across the screen.
function gondola(blue=false){
 const g=new Shape();g.name=blue?'水城 · 蓝篷金舟':'水城 · 朱篷金舟';
 const hull=[[0,0,deep],[.461,.002,0x713325],[.729,.041,0xb15313],[.941,.118,0xee861b],
  [1,.162,0xffc228],[.975,.197,0xffe482],[.867,.199,0xffb322],[.821,.163,0xb7561e],
  [.742,.114,0x743631],[.586,.106,0x8f4432],[0,.104,0x673032]];
 body(g,36,hull,(x,z,[r,h,c],j)=>{
  const flare=pow(abs(x),4)*r*r;
  const w=.273-.033*x-.107*x*x;
  const bounce=clip(.267-.259*x-.283*z+.078*flare);
  const col=mix(c,0xffef93,bounce*bounce*(j<3 ? .482:1));
  return [.414*x*r,h+flare*(x>0 ? .124:.071),w*z*r,col]
 });
 // A little gilded pennon is also the prow. Its volume survives the
 // nearly vertical game camera and the smaller illustrated lesson.
 rod(g,[.173,.111,0],[.176,.419,0],.033,brass,7);
 rod(g,[.379,.272,0],[.388,.372,0],.028,gilt,7);
 const pennon=[[.131,.398,-.174],[.446,.379,0],[.131,.398,.174]];
 const crown=[.222,.49,0],shadow=[.224,.34,0];
 for(let j=0;j<3;j++){
  const a=pennon[j],b=pennon[(j+1)%3];
  const low=p=>[p[0],p[1]-.03,p[2]];
  face(g,a,b,low(b),low(a),0xffdb52,0xf9ad26,0x984425,0x99401d);
  g.indices.push(g.v(...a,gilt),g.v(...b,j===0?0xffef8b:0xffc333),g.v(...crown,0xfff8ca));
  g.indices.push(g.v(...low(b),brass),g.v(...low(a),brass),g.v(...shadow,bronze))
 }
 g.ball(-.379,.279,0,.044,.049,.058,gilt,9,5);
 for(const x of [-.258,.186]){
  const d=x<0 ? .139:.157;
  rod(g,[x,.172,-d],[x,.172,d],.025,brass,7)
 }
 // The canopy arches over the seats. Its hems follow the fabric surface
 // instead of laying an image over a block.
 const cloth=[[-.214,0x972224],[-.198,0xffcf56],[-.179,0xffed97],[-.163,red],
  [-.099,0xf44125],[.003,0xdb171d],[.061,0xf3261f],[.076,0xffcb42],
  [.093,0xffef9d],[.107,0x981b21]];
 const arch=(x,t,h=0)=>{
  const a=t*PI;
  return [x,.228+(.206+h)*sin(a),(.221+h)*cos(a)]
 };
 g.patch(cloth.length-1,14,(u,v,i)=>{
  const [x,base]=cloth[i];
  const c=blue?[0x113482,0xffce4c,0xffee86,0x2455d9,0x439bff,0x0c46bb,0x1566ec,0xffd14d,0xffef95,0x143a8e][i]:base,shine=clip(.13+.75*sin(v*PI)-.315*cos(v*PI)-.261*u);
  return [...arch(x,v),mix(tint(c,.716+.274*shine),blue?0xaffaff:0xffac60,.236*shine**4)]
 });
 for(let i of [0,cloth.length-1]){
  const x=cloth[i][0];
  g.patch(14,1,(u,v)=>{
   const p=arch(x,u);
   return [p[0],v ? .206:p[1],p[2],mix(0x4b2832,0x92342b,.8*(1-v))]
  });
  for(let d of [-1,1])rod(g,[x,.137,d*.147],[x,.235,d*.22],.016,brass,6)
 }
 for(let d of [-1,1]){
  rod(g,[-.214,.224,d*.221],[.107,.224,d*.221],.019,0xffbc33,7);
  g.ball(.101,.205,d*.219,.031,.044,.032,gilt,8,5)
 }
 // Broad glint on the lacquered port side.
 for(let i=0;i<7;i++){
  const edge=t=>{
   const x=cos(t),z=sin(t);
   return [.386*x,.202+.095*x**4,.223*z*(1-.151*x-.367*x*x)]
  };
  rod(g,edge(.881+i*.205),edge(.881+(i+1)*.205),.009,0xffeb93,5)
 }
 // Both tiny model views use the identical port and starboard profiles.
 // The blue ferry points to the left quay. The red one points right.
 if(blue){
  for(let i=0;i<g.positions.length;i+=3)g.positions[i]=-g.positions[i];
  for(let i=0;i<g.indices.length;i+=3){
   const n=g.indices[i];g.indices[i]=g.indices[i+1];g.indices[i+1]=n
  }
 }
 return g
}

// A single warm brass knob over cool silver enamel. A second course adds
// a deep turquoise collar and a pair of catches spaced across the front.
function cloche(twin){
 const g=new Shape();g.name=twin?'云顶 · 双层餐罩':'云顶 · 单层餐罩';
 const w=twin ? .792:1,h=twin ? .108:0;
 const rows=twin?[
  [0,0,0x414654],[.339,.001,0x394755],[.415,.033,0x345a65],[.431,.054,0xeda839],
  [.425,.081,0xffe595],[.409,.096,0x215962],[.397,.143,0x09858b],
  [.374,.174,0x14acaa],[.339,.181,0x6ce0cf],[.314,.176,0x175860]
 ]:[];
 // Keep the lower profile of the single-course lid broad. The twin-course
 // lid sits above a visible stepped shoulder, even under the top-down lens.
 const lid=[[0,0,0x594144],[.321,.001,0x4f515a],[.374,.017,0x627478],
  [.403,.042,0x86a7a9],[.409,.063,0xf0cf85],[.389,.087,0xffedbe],
  [.358,.089,0x617d8a],[.354,.116,0x82a9b6],[.331,.17,0xadc5c5],
  [.283,.231,0xceeeec],[.214,.284,0xefeee2],[.131,.318,0xfff9dc],
  [.073,.322,0xe3cfaa],[0,.319,0xa37740]];
 for(let j=twin?5:0;j<lid.length;j++){
  const [r,y,c]=lid[j];rows.push([r*w,y+h,c])
 }
 body(g,32,rows,(x,z,[r,y,c])=>{
  const d=clip(.56-.37*x-.314*z);
  let paint=mix(tint(c,.793+.183*d),0xffffe3,.101*d+.135*d**8);
  if(y>h+.099){
   const glint=pow(max(0,-.829*x-.559*z),12);
   paint=mix(paint,0xfffffa,glint*.637);
   paint=mix(paint,0x82b5c4,clip(.201*x+.156*z))
  }
  return [r*x,y,r*z,paint]
 });
 const knob=[[0,.309,bronze],[.107,.316,bronze],[.114,.335,0xda892a],
  [.101,.349,0xffd571],[.052,.361,0x82431c],[.051,.394,0xad5e22],
  [.104,.414,0xf1a126],[.118,.447,0xd97613],[.093,.478,0xffbf26],
  [.046,.492,0xffe688],[0,.494,0xffc236]];
 body(g,18,knob,(x,z,[r,y,c])=>{
  const light=clip(.42-.415*x-.328*z);
  return [x*r,y+h,z*r,mix(tint(c,.799+.214*light),cream,.487*light**7)]
 });
 for(const a of twin?[-.681,.681]:[0]){
  const p=(r,y,x)=>[r*sin(a)+x*cos(a),y,r*cos(a)-x*sin(a)];
  const catch0=twin?[[.43,.081],[.416,.161],[.324,.215],[.252,.284],[.199,.368]]:
   [[.401,.059],[.391,.107],[.337,.192],[.244,.279]];
  g.patch(4,catch0.length-1,(u,v,i,j)=>{
   const [r,y]=catch0[j],w=twin ? .068:.076;
   return [...p(r+.015*sin(PI*u),y+.015*sin(PI*u),w*(2*u-1)),
    [bronze,0xffbd46,0xffed8e,0xf4a125,bronze][i]]
  });
  const [r,y]=catch0[catch0.length-1];
  g.ball(...p(r,y,0),.064,.046,.065,0xbe6b21,9,5);
  g.ball(...p(r,y+.026,0),.036,.024,.035,cord,8,4)
 }
 if(twin)for(let i=1;i<g.positions.length;i+=3)g.positions[i]*=.925;
 return g
}
// The straps are removable game pieces. The number left can be read from
// the top view, and the binding or fruit still reads in the side view.
function orchardCrate(twin){
 const g=new Shape(),pine=0xd98c3e,light=0xffce75,teal=0x18828d;
 g.box(0,.07,0,.801,.12,.647,0x86371a);
 for(const s of [-1,1]){
  for(let j=0;j<2;j++){
   g.box(s*.375,.115+j*.155,0,.07,.137,.63,j?light:pine);
   g.box(0,.115+j*.155,s*.295,.778,.137,.058,j?0xeea948:0xb95c29);
  }
  for(const k of [-1,1]){
   g.box(s*.353,.19,k*.291,.112,.36,.11,pine);
   g.ball(s*.347,.363,k*.29,.044,.021,.036,0xffe596,7,4)
  }
 }
 for(const [x,z,o] of [[-.213,-.11,0],[-.036,.119,1],[.176,-.097,1],[.202,.112,0]]){
  const cy=o?.29:.241;
  g.ball(x,cy,z,.154,.145,.15,(u,y,v)=>mix(0xa23705,o?0xffb104:0xff6517,clip(.52+.63*y-.29*u-.18*v)),12,7);
  g.ball(x-.058,cy+.122,z-.04,.046,.022,.042,0xffe880,7,4);
  g.ball(x+.036,cy+.143,z-.038,.081,.034,.047,0x5baf25,9,4)
 }
 for(const z of twin?[-.129,.145]:[.021]){
  for(const s of [-1,1])g.box(s*.404,.25,z,.029,.322,.074,teal);
  g.patch(14,4,(u,v)=>{
   const a=(u-.5)*PI;return [.411*sin(a),.377+.129*cos(a),z+(v-.5)*.088,[teal,0x70ebd2,0x079ca8,0x008091,0x143243][Math.round(v*4)]]
  });
  g.box(0,.515,z,.115,.033,.125,0xffd255)
 }
 return g
}
function folio(twin){
 const g=new Shape(),cloth=0x127674,twine=0xe9453a;
 g.box(0,.139,0,.593,.187,.74,0xeec884);
 for(let j=0;j<4;j++)g.box(.011,.075+.044*j,0,.59,.033,.75,0xfff4d2);
 for(const y of [.05,.236])g.box(0,y,0,.661,.064,.808,cloth);
 for(const z of [-.303,.303])g.box(-.308,.152,z,.126,.292,.045,gilt);
 g.tube([-.317,.156,-.4],[-.317,.156,.4],.129,.129,0x23435d,14);
 for(const z of [-.32,.303])g.tube([-.318,.156,z-.017],[-.318,.156,z+.017],.131,.131,gilt,14);
 for(const k of [-1,1]){
   g.box(.031,.272,k*.328,.48,.017,.023,cord);
   g.box(.027+k*.238,.273,0,.019,.016,.672,gilt)
 }
 g.box(.029,.291,-.163,.186,.023,.186,0xffcf55,PI/4);
 g.ball(.03,.304,-.16,.053,.031,.051,0xfff5ce,8,5);
 for(const z of twin?[-.156,.163]:[.139]){
  g.box(0,.288,z,.691,.046,.098,twine);
  g.box(.323,.159,z,.043,.249,.098,twine);
  g.box(-.447,.159,z,.018,.234,.098,twine);
  for(let d of [-1,1]){
   g.patch(10,5,(t,u)=>{
    let a=t*PI*2,b=u*2*PI;
    const l=.058-.013*cos(a)+.021*cos(b);
    return [.019+d*(.096+.089*cos(a)),.368+.042*cos(a)+.025*sin(b),z+l*sin(a),
     tint(twine,1-.2*sin(a)+.19*sin(b))]
   })
  }
  g.ball(.017,.36,z,.064,.059,.061,0xffbc48,9,6)
 }
 return g
}
// Keep the visible route, HUD, pause help and teaching hands tied to the
// same board pair. A later cascade can dock the other boat in the same turn.
W.boatSign=(red,blue)=>red===blue?'deliveriesPair':blue?'deliveriesBlue':'deliveries';
W.boatGoal=(state,frame)=>{
 const lanes=state?.postRoutes,board=frame?.after||state?.board;
 if(!['canal','cliffmarket'].includes(state?.region)||!lanes?.[1]?.length||!Array.isArray(board))return 'deliveries';
 const open=lanes.map(lane=>lane.some(i=>board[i]?.post==='cart'));
 return W.boatSign(open[0],open[1])
};
function twins(fruit=false){
 const pair=new Shape();
 for(const q of [-1,1]){
  const a=fruit?hamper(true,false,q>0):gondola(q>0),n=pair.positions.length/3;
  for(let i=0;i<a.positions.length;i+=3){
   const p=a.positions;
   pair.positions.push(p[i]*.699+q*.135,p[i+1]*.781+(q>0?.053:0),p[i+2]*.649+q*.207)
  }
  for(const color of a.colors)pair.colors.push(color);
  for(const i of a.indices)pair.indices.push(n+i)
 }
 return pair
}
// The votive boat is the same geometry in the gutter, in the objective,
// and in the hands-on lesson. The reddish paper has a pale lit centre.
function lightboat(){
 const g=new Shape();
 const jade=0x008b9c;
 const hull=(u,v)=>{
  const a=u*T,x=cos(a),z=sin(a),r=[.591,.897,1,1,.978,.796,0][v];
  const y=[.013,.042,.146,.183,.212,.222,.186][v];
  const p=abs(x)**4*.118;
  const c=[0x2d3549,0x0b615e,jade,0xf7ab31,0xffdd65,0x844336,0x582d43][v];
  return [r*x*.476,y+p*r,.329*r*z*(1-.331*abs(x)),tint(c,.938-.131*x-.105*z)]
 };
 g.patch(24,6,(u,v,i,j)=>hull(u,j));
 for(let side of [-1,1]){
  const x=.406*side;
  g.tube([x,.268,0],[x*1.146,.37,0],.032,.018,gilt,7);
  g.ball(x,.221,.113,.036,.052,.039,0xff7339,7,4)
 }
 for(let z of [-1,1]){
  for(let i=-2;i<=2;i++)g.ball(.115*i,.15,.32*z*(1-.071*abs(i)),.021,.026,.026,cord,6,4)
 }
 const rim=[[.133,.207,0x592137],[.143,.243,gilt],[.172,.251,0xec3a33],[.187,.303,0xff8537],
    [.191,.386,0xffff98],[.177,.436,0xffe668],[.16,.475,0xf4562b],[.132,.49,0xc12836],[.132,.511,gilt],[0,.516,0xfece36]];
 for(const x of [-.115,.131]){
  const y=x<0?-.012:-.047,z=x<0?-.029:.017;
  const f=x<0?.853:.617;
  const start=g.positions.length;
  g.turned(x,y,z,rim.map(([r,h,c])=>[r*f,h,c]),12);
  // Narrow flame, paper lantern sides tilted to the viewer.
  for(let j=start;j<g.positions.length;j+=3){
   const yp=g.positions[j+1]-y-.19;
   g.positions[j+2]-=.248*yp;
  }
  for(let i=0;i<6;i++){
   const a=i*T/6,X=x+.186*f*cos(a),Z=z+.186*f*sin(a);
   g.tube([X,y+.264,Z-.018],[X,y+.454,Z-.065],.007,.007,0xf58439,4)
  }
  g.ball(x,y+.543,z-.084,.046,.074,.042,0xffffb3,7,5);
  g.ball(x-.006,y+.591,z-.092,.026,.05,.022,0xfffbf5,6,4)
 }
 // The high prow and stern stay visible from the playing angle.
 for(const side of [-1,1]){
  g.panel([.47*side,.294,-.066],[.462*side,.301,.021],[.318*side,.199,.191],[.155*side,.191,.229],gilt,0xe04b29)
 }
 const near=[[-.476,.323,0],[-.26,.22,.196],[0,.218,.236],[.26,.22,.196],[.476,.323,0]];
 for(let j=1;j<5;j++){
  const a=near[j-1],b=near[j];
  g.panel(a,b,[b[0],b[1]-.104,b[2]*1.364+.091],[a[0],a[1]-.104,a[2]*1.364+.091],0x1a7181,0x132e53);
  g.tube(a,b,.022,.022,0xffbd46,7)
 }
 g.ball(0,.19,.303,.052,.05,.055,0xffe87e,8,5);
 return g
}
function lotus(g,x,y,z,s){
 for(let i=0;i<8;i++){
  const a=T*i/8;
  g.patch(6,3,(u,t)=>{
   const w=(u-.5)*.264*sin(PI*t),d=.081+t*.294;
   return [x+s*(d*cos(a)-w*sin(a)),y+s*(.037+.146*t**2+.038*cos(u*T)),z+s*(d*sin(a)+w*cos(a)),mix(0xffec99,0xff7741,t)]
  })
 }
 g.ball(x,y+.137*s,z,.13*s,.121*s,.13*s,0xffd745,11,6);
 g.ball(x,y+.232*s,z,.074*s,.084*s,.074*s,0xffffca,9,5)
}
W.placeLotus=lotus;
W.lotusLamp=()=>{const g=new Shape();lotus(g,0,0,0,1);return g};
function lanternRoute(cells,list){
 const g=new Shape();g.name='萤川 · 漂灯的水道';
 for(const [j,i]of list.entries()){
  const [x,y,z]=cells[i];
  g.turned(x,y,z,[[.211,.007,0x134459],[.211,.012,0x266c83],[0,.017,0x58d6ce]],18);
  if(j===list.length-1){
   g.ring(x,y+.201,z,.473,.047,0xffdc5b,26);
   lotus(g,x+.276,y+.464,z-.286,.686);
   continue
  }
  const [X,H,Z]=cells[list[j+1]],a=X-x,b=Z-z;
  g.patch(9,5,(u,v)=>{
   const m=(v-.5)*.362;
   const c=v<.15||v>.85?0x3a5258:mix(0x238394,0x76ebdf,.252+.236*cos(T*u)+.39*v);
   return [x+a*u+b*m,y+.012+(H-y)*u,z+b*u-a*m,c]
  });
  for(let k of [-1,1]){
   g.tube([x+.543*a,y+.057,z+.543*b],[x+.42*a+k*.111*b,y+.054,z+.42*b-k*.111*a],.036,.028,0xffffbb,6);
   g.tube([x+.155*a+k*.183*b,y+.012,z+.155*b-k*.183*a],[x+.845*a+k*.183*b,H+.012,z+.845*b-k*.183*a],.013,.013,0xfcac42,5)
  }
 }
 return g
}
// Cliff Market. The split basket is carried on a wooden yoke. Two bright
// cotton straps mean two hits, one means one. The small knots sit on the
// outside so a raised lid never hides the final strap in the overhead view.
function hamper(carried,twin=false,blue=false){
 const g=new Shape(),paint=blue?0x286886:0xad4828,light=blue?0x99c7ce:0xf5aa6d;
 const shape=(u,y,w,h)=>[w*Math.sign(cos(u))*abs(cos(u))**.72,y,h*Math.sign(sin(u))*abs(sin(u))**.72];
 const p=[[.26,0,0x793a21],[.274,.019,0x90421f],[.34,.113,0xb96e40],[.369,.268,0xd39556],[.397,.274,0x9d4622],[.393,.328,0xffdfa0],[.357,.335,0xdca969],[.313,.279,0x933a16],[.03,.198,0x683422]];
 g.patch(32,p.length-1,(u,v,i,j)=>{
  const [w,y,c]=p[j],a=u*T;
  return [...shape(a,y,w,w*.883),tint(c,.912-.101*cos(a)+.056*cos(a*16))]
 });
 for(let j=0;j<3;j++)g.patch(36,1,(u,v)=>{
   const a=u*T,r=.316+.023*j+.008*v;
   return [...shape(a,.077+.072*j+.024*v,r,r*.89),tint(j===1?0xd5a361:0xf0c38b,.89+.131*sin(18*a))]
 });
 for(let j=0;j<8;j++){
  const a=T*(j+.5)/8;
  rod(g,shape(a,.018,.271,.243),shape(a,.289,.391,.346),.016,0xad5526,6)
 }
 if(carried){
  // Two rounded pears under a raised bail. The full-colour ribbon
  // belongs to the destination, never to a matching fruit piece.
  g.ball(-.126,.342,-.042,.146,.126,.151,0x99b860,14,9);
  g.ball(.119,.36,-.044,.14,.121,.137,0xeda346,14,9);
  g.ball(0,.398,.107,.141,.129,.143,0xf6cb5f,14,9);
  g.patch(32,3,(u,v)=>{
   const a=u*T;
   return [...shape(a,.279+.062*v,.399-.003*v,.358-.005*v),tint(paint,.923-.15*cos(a))]
  });
  for(const s of [-1,1]){
    rod(g,[s*.354,.309,.05],[s*.263,.532,-.196],.029,paint);
    rod(g,[s*.358,.298,-.108],[s*.263,.532,-.196],.022,deep);
    g.ball(s*.267,.529,-.198,.053,.057,.042,light,8,5);
    rod(g,[s*.293,.041,.115],[s*.287,.073,.267],.036,deep)
  }
  g.box(0,.537,-.197,.613,.086,.068,paint);
  g.ball(0,.481,.117,.112,.066,.111,paint,13,8);
 }else{
  for(let j=-2;j<=2;j++){
   const z=j*.114;
   g.box(0,.331+.009*cos(j),z,.667-.035*abs(j),.033,.121,j%2?0xedbf76:0xfad394)
  }
  for(const x of twin?[-.154,.154]:[0]){
   g.box(x,.329,0,.094,.085,.652,paint);
   g.box(x-.014,.372,0,.017,.004,.611,light);
   for(let z of [-.327,.327])g.box(x,.196,z,.087,.293,.045,paint);
   for(const s of [-1,1]){
    rod(g,[x,.388,.014],[x+.104*s,.41,-.077],.038,paint,8);
    rod(g,[x+.104*s,.41,-.077],[x,.41,-.052],.029,light,7);
    rod(g,[x,.375,.014],[x+.072*s,.392,.154],.023,paint,6)
   }
   g.ball(x,.423,-.021,.046,.041,.048,0xffcb58,8,5)
  }
 }
 return g
}
function ropeway(cells,list,lane){
 const g=new Shape(),blue=lane===1,paint=blue?0x296e8e:0xb74c31;
 const [x,y,z]=cells[list[0]],[X,H,Z]=cells[list.at(-1)];
 // The rope and its lever stand proud of the timber and lead directly to
 // the arrival pennant. No extra strip or opaque cell lives under them.
 for(const s of [-1,1]){
  rod(g,[x,y+.039,z+s*.072],[X,H+.039,Z+s*.072],.029,0x83563c);
  rod(g,[x,y+.052,z+s*.072],[X,H+.052,Z+s*.072],.017,0xe5b671);
 }
 for(const [i,k] of list.entries()){
  const [a,b,c]=cells[k];
  if(i===list.length-1){
   // Set the stop in the top of the desk, with the pennant pointing
   // outward in the gutter. Even the tallest token keeps its profile.
   const dir=blue?-1:1;
   g.ring(a,b+.089,c,.472,.054,paint,40);
   g.ring(a,b+.101,c,.419,.016,0xffe5a4,40);
   const px=a+dir*.42;
   face(g,[px,b+.113,c-.146],[a+dir*.594,b+.113,c],
          [px,b+.113,c+.146],[a+dir*.454,b+.113,c],paint);
  }else{
   const s=blue?-1:1;
   for(const t of [-1,1]){
    rod(g,[a+s*.542,b+.091,c],[a+s*.449,b+.091,c+t*.115],.04,paint,7);
   }
  }
 }
 return g
}
// A cedar skiff with a single enamel light and a silk pennant. Its hull
// curves up at both ends, so its silhouette differs from a lamp collectible.
function starSkiff(){
 const g=new Shape();
 const shape=[[.51,.012,0x401e34],[.738,.06,0x932d29],[.976,.149,0xe3522b],[1,.201,0xff9652],
 [.994,.241,0xffe291],[.844,.243,0xf3732a],[.746,.163,0x6d3542],[.012,.16,0x853127]];
 g.patch(28,shape.length-1,(u,v,i,j)=>{
  const [r,y,c]=shape[j],a=T*u,x=cos(a),z=sin(a);
  return [r*.467*x,y+.109*r*abs(x)**4,.268*z*r*(1-.386*abs(x)),tint(c,.942-.154*x+.097*z)]
 });
 for(let i=0;i<2;i++){
  const x=i?.11:-.24;
  g.box(x,.222,0,.08,.036,.369,0xca7048)
 }
 rod(g,[-.29,.229,.076],[-.206,.44,-.276],.018,0x603552);
 face(g,[-.207,.44,-.278],[-.396,.438,-.201],[-.218,.386,-.117],[-.243,.424,-.207],0xe9fcff,0x30bcbe);
 for(const x of [-.274,.269]){
  const dx=x<0?-1:1;
  rod(g,[x,.272,-.041],[x-.138*dx,.311,.33],.021,gilt,6);
  g.ball(x-.138*dx,.315,.34,.046,.019,.066,0xf99b36,8,5)
 }
 W.grottoLight(g,.034,.209,0,.537);
 return g
}
function tideLane(cells,list){
 const g=new Shape();
 for(const [j,i]of list.entries()){
  const [x,y,z]=cells[i];
  g.turned(x,y,z,[[.161,.012,0x0d446e],[.153,.017,0x60e4f3],[.001,.018,0x1397b7]],17);
  if(j===list.length-1){
   g.ring(x,y+.18,z,.468,.037,0xffb132,29);
   g.ring(x,y+.192,z,.413,.015,cream,31);
   W.grottoLight(g,x-.277,y+.388,z-.29,.399);continue
  }
  const [a,b,c]=cells[list[j+1]],dx=a-x,dz=c-z;
  for(const h of [-1,1]){
   rod(g,[x,y+.037,z+h*.008],[a,b+.036,c+h*.008],.039,0x1e689a,6);
   const pos=(s,m,dy)=>[x+dx*s+dz*m,y+.085+dy,z+dz*s-dx*m];
   rod(g,pos(.574,0,0),pos(.432,.12*h,0),.039,0x23b8eb,6);
   rod(g,pos(.574,0,.032),pos(.432,.12*h,.032),.027,0xf7fff8,6)
  }
  for(const l of [.235,.756])g.ball(x+dx*l,y+.071,z+dz*l,.043,.031,.043,0x9effff,7,4)
 }
 return g
}
W.servicePiece=function(tile,site){
 if((site==='bambooyard'||site==='elephantbend')&&tile?.post==='box')return W.shelterTable.crate(site,tile.layers>=2);
 if((site==='beegarden'||site==='dyebrook')&&tile?.post==='box')return W.loomBank.crate(site,tile.layers>=2);
 if(W.atDesk?.(site)&&tile?.post==='cart')return W.deskDispatch(site,!!tile.scope);
 if(site==='airfield'&&tile?.post==='box')return W.airParcel(tile.layers>=2);
 if(site==='airfield'&&tile?.post==='cart')return W.mailSack();
 if(site==='glasshouse'&&tile?.post==='cart')return W.cloudBead();
 if(site==='glowwood'&&tile?.post==='cart')return W.moonLetter();
 if(site==='reedbank'&&tile?.post==='cart')return W.reedLetter();
 if(site==='whitesail'&&tile?.post==='cart')return W.raisedSail();
 if(site==='millrace'&&tile?.post==='cart')return W.leafFerry();
 if(site==='kitehouse'&&tile?.post==='box')return W.paperPacket(tile.layers>=2);
 if(site==='kitehouse'&&tile?.post==='cart')return W.letterGlider();
 if(site==='atoll'&&tile?.post==='cart')return W.redSail();
 if(site==='cliffmarket'&&tile?.post)return tile.pair?twins(true):hamper(tile.post==='cart',tile.layers>=2,tile.blue);
 if(site==='bluegrotto'&&tile?.post==='cart')return starSkiff();
 if(site==='riverlight'&&tile?.post==='cart')return lightboat();
 if(site==='citrus'&&tile?.post==='box')return orchardCrate(tile.layers>=2);
 if(site==='library'&&tile?.post==='box')return folio(tile.layers>=2);
 if(site==='canal'&&tile?.post==='cart')return tile.pair?twins():gondola(tile.blue);
 if(site==='bistro'&&tile?.post==='box')return cloche(tile.layers>=2);
 return null
};

// Water-coloured stone inlay below the shared token shadows. Quadratic
// elbows keep the two banks of a turning passage from crossing each other.
// Warm and cool rails carry the two teaching routes through a full row
// of pieces. The inlay is still water. Only the lips catch the sunlight.
const banks=[
 [-.336,.004,0xb35027,0x174585],[-.312,.01,0xffac32,0x2788ff],
 [-.277,.012,0xffdc69,0x65ceff],[-.245,.011,0xfff2ac,0xb6f3ff],
 [-.227,.009,0x58c8ba,0x45c6da],[-.157,.008,0x348489,0x18649e],
 [.062,.008,0x188b92,0x137bc0],[.188,.009,0x42aca5,0x209ab8],
 [.232,.01,0x5ed0b7,0x4bc8d2],[.254,.012,0xffe683,0xbdecff],
 [.306,.009,0xffad39,0x44baff],[.336,.004,0xa54e24,0x15497c]
];
const along=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
function passage(g,points,blue){
 const path=[],sections=banks.map(([w,h,warm,cool])=>[w,h,blue?cool:warm]);
 function station(p,dx,dz){
  const length=hypot(dx,dz);
  path.push({p,u:dx/length,v:dz/length})
 }
 for(let j=0;j<points.length;j++){
  const p=points[j],a=points[max(0,j-1)],b=points[min(j+1,points.length-1)];
  const ax=p[0]-a[0],az=p[2]-a[2],bx=b[0]-p[0],bz=b[2]-p[2];
  if(abs(ax*bz-az*bx)<.319)station(p,ax+bx,az+bz);
  else{
   const before=along(p,a,.458),after=along(p,b,.458);
   for(let k=0;k<=9;k++){
    const t=k/9,q=along(before,p,t),r=along(p,after,t);
    station(along(q,r,t),r[0]-q[0],r[2]-q[2])
   }
  }
 }
 const N=sections.length;
 path.forEach(({p,u,v},j)=>{
  for(let k=0;k<N;k++){
   const [w,y,c]=sections[k];
   const index=g.v(p[0]-w*v,p[1]+y,p[2]+w*u,c);
   if(j&&k)g.quad(index-N-1,index-N,index,index-1)
  }
 });
 for(const end of [0,1]){
  const i=end?path.length-1:0,{p,u,v}=path[i],sign=end?1:-1;
  // Continue the cross-section over a short semicircle at each landing.
  for(let k=0;k<N-1;k++){
   const a=sections[k],b=sections[k+1];
   const tip=(f,r)=>[p[0]+sign*.199*u*f-v*r[0],p[1]+r[1],p[2]+sign*.199*v*f+u*r[0]];
   const curve=q=>Math.sqrt(max(0,1-(q[0]/.336)**2));
   face(g,tip(0,a),tip(0,b),tip(curve(b),b),tip(curve(a),a),a[2],b[2],b[2],a[2])
  }
 }
 for(let j=1;j<points.length;j++){
  const a=points[j-1],b=points[j],dx=b[0]-a[0],dz=b[2]-a[2],l=hypot(dx,dz);
  const pos=(t,w,h)=>{
   const [x,y,z]=along(a,b,t);
   return [x-w*dz/l,y+h,z+w*dx/l]
  };
  // A clear chevron in each gap, and short ivory caustics on the banks.
  for(const d of [-1,1]){
   face(g,pos(.411,.131*d,.03),pos(.482,.153*d,.033),pos(.601,0,.036),pos(.503,0,.033),
    blue?0x78dfff:0xffb831,blue?0xc5f4ff:0xffef82,cream,blue?0x8befff:0xffc338);
   face(g,pos(.259,d*.181,.012),pos(.421,d*.162,.012),
    pos(.59,d*.204,.012),pos(.419,d*.201,.012),0x94ddd1,0xf0ffef,0x90dad4,0xc2f5dd)
  }
 }
 const finish=path[path.length-1];
 pennant(g,finish.p,finish.u,blue)
}
function pennant(g,[x,y,z],dx,blue){
 // The mast is on the outgoing side of the last cell. Both left- and
 // right-bound flags point inward and stay clear of the neighbouring row.
 const dir=dx<-.5?-1:1;
 const at=(a,h,b)=>[x+dir*a,y+h,z+b];
 g.turned(...at(.373,0,-.238),[[.067,0,bronze],[.079,.044,brass],[.061,.138,gilt],[.026,.165,bronze]],9);
 g.tube(at(.373,.116,-.238),at(.373,.676,-.238),.036,.023,bronze,8);
 rod(g,at(.353,.137,-.222),at(.359,.669,-.228),.01,0xffd07d,5);
 g.ball(...at(.373,.693,-.238),.054,.053,.054,gilt,9,5);
 const bands=[0,.143,.232,.364,.503,.726,.895,1];
 const flag=(u,v)=>{
  const h=(v-.5)*(1-.83*u),a=.364-.381*u+.014*max(0,2*v-1)*u**5;
  return at(a,.573+.179*h+.036*sin(T*u),-.232-.302*h+.031*cos(T*u))
 };
 g.patch(bands.length-1,4,(u,v,i)=>{
  const t=bands[i],c=blue?[0x0b48bd,0x56a2fb,cream,cord,0x0b4acf,0x1659ce,0x438fff,0x2643bc][i]:[red,0xff5541,cream,cord,red,0xef251e,0xff5334,0xce1d2b][i];
  return [...flag(t,v),tint(c,.849+.108*v+.113*sin(PI*t))]
 });
 for(let i=1;i<bands.length;i++)rod(g,flag(bands[i-1],1),flag(bands[i],1),.01,0xffba3c,5)
}
W.serviceTrack=function(cells,list,site,lane=0){
 if(W.atDesk?.(site)&&list?.length>1)return W.deskTrack(site,cells,list,lane);
 if(site==='airfield'&&list?.length>1)return W.wingPath(cells,list,lane);
 if(site==='glowwood'&&list?.length>1)return W.moonRoot(cells,list,lane);
 if(site==='reedbank'&&list?.length>1)return W.reedCord(cells,list,lane);
 if((site==='whitesail'||site==='glasshouse')&&list?.length>1)return W.rainTrack(cells,list,lane,site==='whitesail');
 if(site==='millrace'&&list?.length>1)return W.lilyPath(cells,list,lane);
 if(site==='kitehouse'&&list?.length>1)return W.foldLine(cells,list,lane);
 if(site==='atoll'&&list?.length>1)return W.shallowLane(cells,list);
 if(site==='cliffmarket'&&list?.length>1)return ropeway(cells,list,lane);
 if(site==='bluegrotto'&&list?.length>1)return tideLane(cells,list);
 if(site==='riverlight'&&Array.isArray(list)&&list.length>=2)return lanternRoute(cells,list);
 if(site!=='canal'||!Array.isArray(cells)||!Array.isArray(list)||!list.length)return null;
 const g=new Shape();g.name='水城 · 碧波镶嵌航道与终点旗';
 for(const route of Array.isArray(list[0])?list:[list]){
  if(!Array.isArray(route)||route.length<2)continue;
  const points=route.map(index=>cells[index]);
  if(points.some(p=>!p||p.length!==3||!p.every(Number.isFinite)))continue;
  if(points.some((p,j)=>{
   if(!j)return false;
   const a=points[j-1],b=points[j+1],d=hypot(p[0]-a[0],p[2]-a[2]);
   return d<.75||d>1.251||(b&&hypot(b[0]-a[0],b[2]-a[2])<.75)
  }))continue;
  passage(g,points,lane++>0)
 }
 return g.indices.length?g:null
};
})(window.WindSpace);
