/* Kite-maker's bench. The same six solids supply the sunlit board, the
 * small counters and the journal. +Y is up and the far edge is -Z. */
(function(W){
'use strict';
const {PI,sin,cos,abs,max,min,pow,sign}=Math,T=2*PI;
const {mix,smooth,clip}=W;
function dye(body,lit,cool){
 return (x,y,z)=>{
  const d=-.461*x+.736*y-.484*z;
  const ground=mix(cool,body,smooth((d+.648)*.977));
  return mix(ground,lit,.811*smooth((d-.358)*1.53))
 }
}
const red=dye(0xe54238,0xff9672,0x962c42);
const amber=dye(0xeda321,0xffec78,0x974520);
const jade=dye(0x21955d,0x91d972,0x12554f);
const cream=dye(0xfaf5ed,0xfffef5,0x8895b1);
const plum=dye(0x8846bd,0xe596e4,0x4d2b76);

// The mouth is a rolled hoop with a shaded interior. Wind bends the
// body up towards the fork, lifting both ends of the cloth together.
function carp(g){
 const rings=[
  [-.195,0,0,0x6b2133],[-.236,.104,.072,0x792337],[-.338,.146,.112,0x8f2736],
  [-.358,.156,.124,0xffc56a],[-.359,.182,.149,0xffdc86],
  [-.331,.191,.157,0xe24235],[-.242,.213,.172],[-.157,.206,.164],
  [-.102,.193,.154],[-.091,.19,.151,0xffd39b],[-.061,.184,.149,0xffd39b],
  [-.048,.181,.146],[.033,.164,.134],[.105,.131,.103],[.19,.098,.082],
  [.232,.098,.072],[.263,.126,.074],[.296,.176,.069],[.308,.182,.043],
  [.298,.17,0,0xba273d]
 ];
 g.patch(24,rings.length-1,(u,v,i,j)=>{
  const [x,w,h,c]=rings[j],a=T*u,Y=sin(a),Z=cos(a);
  const mouth=1-smooth((x+.34)*4),tail=smooth((x-.202)*10);
  const bend=.066*cos(6.46*x+.52)-.082*x;
  const C=red(clip(x+.52)*1.52-.78,Y,Z);
  const color=c===undefined?C:mix(c,0x842836,.312*(1-Y));
  return [x+(j ? .053*mouth*Y : 0)+tail*.109*abs(Z)**1.36+.17*w*Z*Z,
   .214+.066*x+h*Y,bend+w*Z,color]
 });
 // One large windsock eye, with a single light reflected in the pupil.
 g.ball(-.216,.369,.026,.087,.033,.09,cream,16,8);
 W.carving.eye(g,-.229,.397,.024,.049);
 W.carving.rotate(g,-.135)
}

// Tilt the spool so both the turned end and the open bore can be read.
// Three wide winds of green thread fit between the darker wooden cheeks.
function spool(g){
 const wood=0x256446,rim=0x65ad53,light=0xa4d967;
 const rows=[
  [-.242,.081,0x173f3b],[-.297,.081,wood],[-.314,.104,rim],
  [-.314,.259,rim],[-.305,.291,light],[-.279,.306,rim],[-.222,.301,wood],
  [-.204,.281,wood],[-.201,.192,0x114d42],[-.184,.21],[-.13,.222],[-.076,.218],
  [-.062,.208],[-.043,.222],[0,.224],[.046,.219],[.065,.209],[.081,.221],
  [.132,.222],[.18,.211],[.202,.193,0x114d42],[.203,.28,wood],
  [.217,.3,rim],[.272,.306,light],[.302,.295,rim],[.312,.272,wood],
  [.312,.112,rim],[.306,.092,0xf3c477],[.289,.079,0x724322],
  [.215,.081,0x153f39],[-.242,.081,0x173f3b]
 ];
 g.patch(24,rows.length-1,(u,v,i,j)=>{
  const [z,r,c]=rows[j],a=T*u,X=cos(a),Y=sin(a),h=r*.743*Y;
  const y=.285+z*.218+h*.976;
  const thread=jade(X,Y,.24);
  const shade=c===undefined?mix(0x137456,thread,smooth((r-.2)*44)):
   mix(c,0x103f38,clip(.21+.174*X-.202*Y));
  return [r*X,y,z*.976-h*.218,shade]
 });
 W.carving.rotate(g,-.385)
}

// The two blades close against each other and end in a rounded nose.
// Wide finger holes and a dark hinge stay separate from the honey mat.
function scissors(g){
 for(const s of [-1,1]){
  const y=.136+.015*s;
  g.patch(24,10,(u,v)=>{
   const a=T*u,b=T*v,X=cos(a),Z=sin(a),q=.048*cos(b);
   const r=.109+q;
   return [s*.156+X*r+.014*s*Z,y+.052*sin(b),.205+(.13+q)*Z,
    amber(X*cos(b),sin(b),Z*cos(b))]
  });
  g.tube([s*.082,y,.119],[-s*.046,y,-.062],.049,.042,0xd57d1d,10);
  const blade=[[.034,.043,.028],[-.037,.061,.059],[-.113,.059,.059],
   [-.286,.052,.05],[-.344,.048,.043],[-.375,.036,.035],
   [-.391,.021,.019],[-.398,0,0]];
  g.patch(16,blade.length-1,(u,v,i,j)=>{
   const a=T*u,[z,w,h]=blade[j],X=cos(a),Y=sin(a);
   const base=amber(s*X,Y,.62-v),shade=clip((.23-X)*.544);
   return [s*(max(.04,w*.914)+X*w),y+h*Y,z,mix(base,0x9b5124,shade)]
  })
 }
 g.ball(0,.197,-.041,.084,.035,.084,0x9b492b,15,6);
 g.ball(0,.224,-.041,.054,.028,.054,amber,14,6);
 W.carving.rotate(g,.568)
}

// Two broad wings, one centre fold. The rolled blue edge continues
// around the back so the plane has a solid silhouette during a swap.
function glider(g){
 for(const s of [-1,1]){
  const sun=s<0?0x72b9ff:0x538fef,wing=s<0?0x367ce0:0x315cca;
  const row=[
   [0,.081,.311,0x223877],[.017,.138,.26,0x254596],
   [.062,.313,.142,0x477fda],[.081,.337,.136,0x8fcafb],
   [.099,.337,.141,sun],[.156,.31,.174,wing],[.316,.242,.279,wing],
   [.357,.231,.304,sun],[.363,.205,.311,0x2e56af],[.352,.177,.295,0x20377c],
   [.119,.243,.154,0x29479b],[.081,.241,.152,0x283d88],
   [.034,.049,.293,0x1e317b],[0,.043,.316,0x1d305e],[0,.081,.311,0x223877]
  ];
  g.patch(row.length-1,6,(u,t,i)=>{
   const [x,y,z,c]=row[i],bend=.036*sin(PI*t);
   return [s*x*t,.241+(y-.241)*t+bend,-.401+(z+.401)*t,
    mix(c,0x91d5ff,.31*(1-t)**2)]
  });
  // Close the thin folded rear edge between corresponding sides.
  const b=g.positions.length/3-row.length;
  for(const [i,j,k,l] of [[0,1,12,13],[1,2,11,12],[3,4,10,11],[5,6,9,10],[6,7,8,9]])
   g.quad(b+i,b+j,b+k,b+l);
  g.indices.push(b+2,b+3,b+11,b+4,b+5,b+10)
 }
 W.carving.rotate(g,-.607)
}

// Two folded ears rise behind an ivory paper face. The blush is the
// visible inside of each ear; a single soft crease defines the cheeks.
function rabbit(g){
 for(const s of [-1,1]){
  const ear=[[.066,.055,.046],[-.018,.103,.078],[-.117,.106,.084],
   [-.234,.087,.072],[-.327,.057,.045],[-.38,.022,.021],[-.395,0,0]];
  g.patch(16,ear.length-1,(u,v,i,j)=>{
   const [z,w,h]=ear[j],a=u*T,X=cos(a),Y=sin(a);
   const pink=smooth((Y-.744)*5.4)*sin(PI*v)**.43;
   return [s*(.105-.331*z)+w*X,.16-.114*z+h*Y,z,
    mix(cream(X,Y,.24-v),0xf28e83,pink)]
  })
 }
 const rows=[[.359,0,0],[.344,.076,.051],[.298,.188,.11],[.237,.269,.151],
  [.175,.299,.169],[.079,.278,.154],[.009,.216,.104],
  [-.039,.157,.08],[-.053,0,0]];
 g.patch(20,rows.length-1,(u,v,i,j)=>{
  const a=T*u,X=cos(a),Y=sin(a),[z,w,h]=rows[j];
  const fold=smooth((abs(X)-.669)*4.13);
  const c=mix(cream(X,Y,.92-2*v),0xa7aec2,.376*fold);
  return [w*sign(X)*abs(X)**.789,.172+h*Y,z,c]
 });
 for(const s of [-1,1])W.carving.eye(g,s*.12,.326,.132,.031);
 g.ball(0,.338,.215,.036,.022,.023,0xe37670,10,6)
}

// Round, cupped plum petals with a visible valley at every join.
function blossom(g){
 for(let i=0;i<5;i++){
  const a=i*T/5-PI/2,X=cos(a),Z=sin(a);
  g.patch(16,11,(u,t)=>{
   const q=u*T,c=cos(q),h=sin(q),b=sin(t*PI)**.514;
   const w=.167*b*(.68+.56*t)*c,d=.016+.374*t;
   const y=.111+.113*b*h+.098*t*t+.047*b*c*c;
   const base=plum(-Z*c+X*(2*t-1),h,X*c+Z*(2*t-1));
   return [X*d-Z*w,y,Z*d+X*w,mix(0x562b80,base,.56+.44*smooth(t*2))]
  })
 }
 g.ball(0,.206,0,.106,.067,.106,amber,18,9)
}
const forms=[carp,spool,scissors,glider,rabbit,blossom];
W.registerTokens('kitehouse',['红鲤鱼旗','绿线轴','金剪刀','蓝纸飞机','折纸兔','紫梅花'],(g,k)=>forms[k](g));
})(window.WindSpace);
