/* Six small souvenirs of the canal market. +Y faces the sky, -Z the quay.
 * The same opaque vertex colours are used in the journal and on the stone. */
(function(W){
'use strict';
const {mix,clip,glaze}=W,{sin,cos,PI,abs,max,min,pow,sqrt}=Math,T=2*PI;
const chalk=glaze(0xfff4dc,0xffffff,0xbe9071,.53),
 pearl=glaze(0xe4fffa,0xffffff,0x98bec4,1.04),
 honey=glaze(0xf49c24,0xffed84,0x9e3e15,.87),
 emerald=glaze(0x12c05d,0x80f971,0x07565a,.83),
 cobalt=glaze(0x0e63d4,0x70cfff,0x17255b,.63);

function point(g,p,r,paint,n=8){
 g.ball(p[0],p[1],p[2],r,.83*r,r,paint,n,5)
}
function thread(g,ps,w,col,n=5){
 for(let j=1;j<ps.length;j++)g.tube(ps[j-1],ps[j],w[j-1]??w,w[j]??w,col,n)
}
// Profile rings can meet a single pole at either end, or close back on
// themselves. A closed loop is useful for both the mask and the gunwale.
function loft(g,n,last,fn,loop=false){
 let first,prev;
 for(let j=0;j<=last;j++){
  const tip=!loop&&(j===0||j===last),ids=[];
  if(loop&&j===last)ids.push(...first);
  else for(let i=0;i<(tip?1:n);i++)ids.push(g.v(...fn(T*i/n,j,i)));
  if(j)for(let k=0;k<n;k++){
   const l=(k+1)%n;
   if(prev.length===1)g.indices.push(prev[0],ids[l],ids[k]);
   else if(tip)g.indices.push(prev[k],prev[l],ids[0]);
   else g.quad(prev[k],prev[l],ids[l],ids[k]);
  }
  if(!j)first=ids;
  prev=ids;
 }
}
function turn(g,a){
 const c=cos(a),s=sin(a),p=g.positions;
 for(let j=0;j<p.length;j+=3){const x=p[j],z=p[j+2];p[j]=x*c-z*s;p[j+2]=z*c+x*s}
}

// A mooring post seen obliquely. The cap and two turns of hemp stand out
// from the painted wood even from the nearly vertical play camera.
function bollard(g){
 const lean=.43,f=sqrt(1-lean*lean);
 const at=(t,u,v)=>[u,.566+t*lean+v*f,-t*f+v*lean];
 const red=0xec2331,pale=0xfff4dc;
 const rim=[[-.734,0,0x992329],[-.722,.282,0x9c1a23],[-.673,.348,0xc22029],
  [-.57,.353,red],[-.365,.359,red],[-.341,.36,pale],[-.201,.36,pale],
  [-.179,.361,red],[.168,.363,red],[.19,.363,pale],[.331,.365,pale],
  [.355,.365,red],[.544,.371,0xcf1129],[.559,.389,0x951d2a],
  [.583,.433,0xe62327],[.705,.436,red],[.754,.405,0xff5034],
  [.788,.286,0xf52a31],[.801,0,0xff5036]];
 loft(g,24,rim.length-1,(a,j)=>{
  const [t,r,c]=rim[j],u=cos(a),v=sin(a);
  const light=clip(.36-.41*u+.434*v+(j>=16 ? .19:0));
  let paint=mix(0x732035,c,.42+.58*light);
  paint=mix(paint,0xffefbe,.38*pow(light,6));
  return [...at(t,r*u,r*v),paint];
 });
 // A single thick continuous cable with a loose tail, shaded around its lay.
 const cord=(t,a,r)=>at(-.626+.266*t,r*cos(a),r*sin(a));
 const a0=PI*1.52;
 g.patch(45,7,(u,v)=>{
  const a=a0-T*1.65*u,b=T*v,r=.394+.057*cos(b);
  const p=cord(u,a,r),y=.057*sin(b);
  p[1]+=lean*y;p[2]-=f*y;
  const l=clip(.39+.37*cos(b)*sin(a)-.29*cos(a)*cos(b)+.16*sin(b)+.066*cos(17*T*u+2*b));
  return [...p,mix(0x964324,0xffdf8e,l)];
 });
 const p=cord(1,a0-T*1.65,.394);
 thread(g,[p,[.44,.48,.47],[.59,.315,.384],[.633,.165,.219],[.556,.097,.127]],
  [.059,.062,.061,.053,.036],0xd59445,8);
 point(g,[.559,.107,.134],.054,honey);
 const shine=[-.146,.051,.171,.273].map(t=>at(t,-.121,.35));
 thread(g,shine,[.007,.028,.02,.003],0xffad89,5);
 turn(g,-.423)
}

// Murano-like coloured glass. A plump, left-facing body, a forked tail
// and one large eye remain legible without relying on transparency.
function fish(g){
 const body=(u,v)=>{
  const a=T*u,r=pow(max(0,sin(PI*v)),.659)*(1.13-.295*v);
  const x=-.94+1.405*v,y=sin(a)*r,z=cos(a)*r;
  const c=emerald(v*1.93-.94,y,z);
  const bounce=clip(.74*z+.27*v-.154);
  return [x,.37+.377*y,.535*z-.074*sin(v*PI),mix(c,0xb5ff70,bounce)];
 };
 loft(g,22,18,(a,j)=>body(a/T,j/18));
 // The glassmaker draws two lobes out of a shared narrow neck.
 for(const s of [-1,1]){
  loft(g,12,10,(a,j)=>{
   const v=j/10,f=sin(v*PI)**.636;
   const x=.195+.743*v,z=s*(.031+.354*v*v+.19*f*cos(a));
   const h=.311+.181*f*sin(a)+.043*v;
   const c=glazeTail(cos(a)*s,sin(a),v);
   return [x,h,z,c]
  });
 }
 function glazeTail(z,y,v){
  return mix(0x036b60,0x6eff75,clip(.31+.35*y+.312*v-.179*z));
 }
 for(const s of [-1,1]){
  loft(g,10,8,(a,j)=>{
   const t=j/8,f=sin(t*PI)**.6,y=sin(a),z=cos(a);
   return [-.398+.714*t,.31+.157*f*y,.36*s+s*(.234*t+.135*f*z)-.083,
    mix(0x006d55,0x65ea4e,clip(.44+.32*y-.18*s*z))]
  })
 }
 const arc=[];
 for(let j=0;j<=8;j++){
  const t=j/8,p=body(.136+.037*sin(t*PI),.302+.433*t);
  p[1]+=.012;arc.push(p.slice(0,3));
 }
 thread(g,arc,[.004,.017,.025,.034,.036,.033,.024,.016,.004],0xcbff8f);
 const eye=body(.257,.235);
 point(g,[eye[0],eye[1]-.018,eye[2]],.135,chalk,12);
 point(g,[eye[0]-.02,eye[1]+.049,eye[2]-.012],.092,0x102a38,11);
 point(g,[eye[0]-.045,eye[1]+.114,eye[2]-.041],.032,pearl);
 const spark=body(.306,.428);
 g.ball(spark[0],spark[1]+.003,spark[2],.146,.044,.056,pearl,10,5);
 point(g,body(.298,.588),.042,pearl);
 turn(g,.29);
}

// Hammered gold carnival mask. Both eye openings continue all the way
// through the curved cheekpieces, including the dark inside bevel.
function mask(g){
 for(const s of [-1,1]){
  const rows=[[0,.019,0x60211c],[.018,.167,0x8f3514],[.07,.234,0xffa526],
   [.29,.269,0xffd61f],[.69,.226,0xffc70c],[.928,.153,0xffad09],
   [1,.099,0xef7912],[.994,.006,0x994119],[.878,-.073,0x833014],[.06,-.038,0x8f3915]];
  loft(g,28,rows.length,(a,j)=>{
   const [t,h,c]=rows[j],u=cos(a),v=sin(a),tip=max(0,u)**4;
   const ix=.415+.235*u,iz=.047+.136*v-.091*u;
   const ox=.446+.49*u+.126*tip,oz=.524*v-.289*tip-.092*u+.035;
   const x=ix+(ox-ix)*t,z=iz+(oz-iz)*t;
   const y=.162+h+.24*(1-x)+.053*v+.054*tip;
   const light=clip(.58-.26*s*x-.383*z+.128*cos(3*a));
   const color=mix(c,0xfff597,light**2*(j===5 ? .887:j>1&&j<6 ? .669:.185));
   return [s*x,y,z,color]
  },true);
 }
 const nose=[[-.357,.519,0],[-.258,.541,.152],[-.103,.552,.197],
  [.126,.572,.171],[.341,.582,.14],[.521,.505,.083],[.584,.455,0]];
 loft(g,12,nose.length-1,(a,j)=>{
  const [z,y,w]=nose[j],u=cos(a),v=sin(a);
  return [w*u,y+w*1.1*v,z,mix(0xb94708,0xffdf31,clip(.48+.434*v-.28*u))];
 });
 point(g,[0,.696,-.171],.099,cobalt,10);
 turn(g,-.079)
}

// High bow and a dark, open well. The broad indigo and sailcloth stripes
// arch over the aft seats, with bare wooden thwarts showing at the prow.
function skiff(g){
 const profile=[[0,.032,0x12295f],[.594,.039,0x142b79],[.892,.126,0x1641b4],
  [.986,.3,0x0078e8],[1,.344,0x3199ff],[.986,.387,0x58d5fc],[.927,.396,0xd3fafa],
  [.876,.376,0x1658bb],[.827,.312,0x1745ae],[.701,.165,0x103479],[0,.155,0x102b6d]];
 loft(g,36,profile.length-1,(a,j)=>{
  const [r,h,c]=profile[j],x=cos(a),z=sin(a)*(.49-.163*x-.076*x*x);
  const y=h+r*(.117*x*x+.049*x);
  return [x*r,y,z*r,mix(c,0xeffffb,clip(.087-.114*z-.091*x))];
 });
 // Thick sailcloth bars and an open navy cockpit distinguish the
 // diagonal toy skiff from either of the horizontally travelling ferries.
 const roof=[[-.831,0x073a91],[-.811,0x2175ec],[-.744,0x246deb],[-.73,0xfffdf0],
  [-.558,0xfffffb],[-.546,0x0841b0],[-.346,0x135ed2],[-.333,0xfffbeb],
  [-.164,0xf6ffff],[-.149,0x115ad1],[-.067,0x2689ed],[-.045,0x0945ac]];
 g.patch(roof.length-1,16,(u,v,i)=>{
  const [x,c]=roof[i],a=T*v,f=sin(a),z=cos(a);
  const w=.492-.102*(x/.81)**2,base=.346-.052*x;
  const shade=t=>mix(0x12367a,c,clip(.622+.48*t-.105*z));
  return [x-.032*f,base+max(0,f)*.279+min(0,f)*.05,z*w,shade(f)];
 });
 for(const x of [-.831,-.045]){
  const w=.492-.102*(x/.81)**2,base=.346-.052*x;
  g.patch(8,1,(u,v)=>{
   const a=u*PI,f=sin(a);
   return [x-.032*f*(1-2*v),base+.279*f*(1-v)-.05*f*v,w*cos(a),
    mix(0x172e75,0x1e86f6,1-v)]
  })
 }
 thread(g,[[.294,.375,-.362],[.294,.375,.362]],.069,0xecfcff,9);
 thread(g,[[.702,.436,-.203],[.702,.436,.203]],.044,0x8bdafb,8);
 point(g,[.902,.509,0],.068,chalk);
 turn(g,-.735)
}

// The lobes of the shell emerge gradually from the hinge. At the lip,
// a scalloped coral edge folds underneath a warm pearlescent fan.
function scallop(g){
 const fan=(u,v,side)=>{
  const a=(u-.5)*2.373,fold=.5-.5*cos(7*T*u),lip=.094*fold;
  const r=.112+(1.261+lip)*v;
  const arch=sin(PI*v)**.767,round=sin(PI*u)**.705;
  const y=.144+.103*v+.139*round+side*(.16*arch+.041+.138*arch*fold)+v*lip*.37;
  const x=sin(a)*r,z=.726-r*cos(a);
  let c=mix(0xe78273,0xffedd4,clip(.28+.77*fold-.14*x));
  c=mix(c,0xfffefa,clip(.14+.41*fold+.44*arch-.18*x));
  if(v>.85)c=mix(c,0xff8860,clip((v-.85)*4.35-.14*fold));
  return [x,y,z,side>0?c:mix(0x974657,0xe69a7e,fold)];
 };
 for(const side of [-1,1])g.patch(35,10,(u,v)=>fan(u,v,side));
 // Close the curved lip, hinge and outer flutes.
 for(const i of [0,1]){
  g.patch(35,1,(u,v)=>fan(u,i,1-2*v));
  g.patch(10,1,(u,v)=>fan(i,u,1-2*v));
 }
 for(const d of [-1,1]){
  g.ball(.293*d,.183,.489,.279,.127,.196,
   glaze(0xf37558,0xffd581,0x86354a,.43),10,5);
 }
 g.ball(0,.293,.608,.223,.139,.176,honey,12,6);
 point(g,[0,.427,.552],.113,pearl,10);
 turn(g,.144)
}

// Three velvet falls with yellow throats, three paler upright standards.
// Each petal curls back on itself and has a different radius and cupping.
function iris(g){
 for(let j=0;j<3;j++){
  const a=PI/2+T*j/3+.127;
  for(const tall of [false,true]){
   const b=a+(tall?1.018:0),U=cos(b),V=sin(b);
   const petal=(u,v)=>{
    const p=cos(T*v),k=sin(T*v),s=sin(PI*u)**.632;
    const wave=.064*sin(9*p+.41*j)*u*u;
    const w=p*(tall ? .254:.411)*s*(.65+.56*u);
    const r=tall ? .072+.462*u+.149*s:.043+(.925+.055*cos(5*j))*u+wave;
    const y=tall ? .378+.547*u+.18*s:.338+.362*sin(PI*u+.274)-.04*u;
    const h=y+s*(k*(tall ? .094:.131)+p*p*.129)+wave;
    const x=U*r-V*w,z=V*r+U*w;
    const light=clip(.466+.279*k-.154*x-.191*z+.063*sin(9*p));
    let c=mix(0x411381,tall?0xce86ff:0x9345ee,light);
    c=mix(c,0xe9bdff,clip((u-.694)*1.34+abs(p)*.171));
    if(!tall)c=mix(c,0xfff5d7,clip(1.51-abs(p)*2.63-1.77*u)*clip(k*2));
    return [x,h,z,c];
   };
   loft(g,12,12,(t,i)=>petal(i/12,t/T));
   if(!tall){
    const ps=[.08,.21,.335,.481,.591].map(t=>{
     const p=petal(t,.25);p[1]+=.017;return p.slice(0,3)
    });
    thread(g,ps,[.021,.051,.067,.049,.006],0xffb527,6);
   }
  }
 }
 const green=glaze(0x268b4d,0xa6e341,0x175552,.35);
 for(const d of [-1,1])loft(g,9,9,(a,j)=>{
  const t=j/9,r=.203*sin(PI*t)**.81;
  return [d*(.713*t+r*cos(a)*.61),.185+.216*t+.622*r*sin(a),.551*t-r*cos(a)*.81,
   green(d*cos(a),sin(a),-cos(a))]
 });
 point(g,[0,.39,0],.238,0x631495,11);
}
const models=[bollard,fish,mask,skiff,scallop,iris];
W.registerTokens('canal',['红白系船桩','绿玻璃鱼','金面具','蓝条船','扇贝扇','紫鸢尾'],(g,k)=>models[k](g));
})(window.WindSpace);
