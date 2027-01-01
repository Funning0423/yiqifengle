/* Cloud Bridge station. The dial, cap peak, jaws and grips are part of
   the same coloured solids on the paving and in the small goal icons. */
(function(W){
'use strict';
const {PI,sin,cos,hypot,pow,max,abs}=Math,T=PI*2;
const {tint,mix,smooth}=W;
function surface(shade,mid,light,glint=0){
 return (x,y,z)=>{
  const l=(-.492*x+.768*y-.411*z)/(hypot(x,y,z)||1);
  const c=mix(mix(shade,mid,smooth(.521+.89*l)),light,smooth((l-.335)*1.429));
  return mix(c,0xfff7d6,glint*pow(max(0,l),26))
 }
}
const indigo=surface(0x1e3555,0x4479a7,0x8fb9ce),
 brass=surface(0x874025,0xd79135,0xffd579,.42),
 steel=surface(0x233e49,0x59868b,0xc5dfd5,.42),
 enamel=surface(0x274e43,0x4b8961,0x9dc07c,.2),
 oak=surface(0x4e2e27,0x945332,0xdf9454,.12),
 iron=0x213c42;

function clock(g){
 // A deep painted case around a plain ivory dial. Four large batons
 // leave room for both hands without minute marks or printed numbers.
 const rows=[[0,0,0x142d34],[.33,0,0x172f35],[.374,.024,0x254244],
  [.391,.052,0x346766],[.395,.123,0x244949],[.388,.155,0x568580],
  [.365,.174,0x91aea0],[.342,.178,0x2a5653],[.325,.168,0x102d37],
  [.323,.145,0xb7a482],[.301,.146,0xf4e2bf],[.269,.15,0xfff7df],[0,.153,0xfff8e2]];
 g.patch(36,rows.length-1,(u,v,i,j)=>{
  const [r,h,c]=rows[j],x=cos(T*u),z=sin(T*u);
  return [r*x,h,r*z,tint(c,1-(j<9?.13:.038)*(x+.77*z))]
 });
 for(let i=0;i<4;i++){
  const a=i*PI*.5;
  g.box(.249*sin(a),.157,-.249*cos(a),.045,.025,.083,iron,a)
 }
 for(const [x,z,r,h] of [[-.143,-.082,.035,.182],[.166,-.129,.028,.191]]){
  g.tube([0,h,0],[x,h,z],r,r*.77,0x192e36,10);
  g.ball(x,h,z,r*.77,r*.76,r*.77,0x192e36,9,5)
 }
 g.ball(0,.207,0,.047,.032,.047,0xbf4534,12,6)
}

function cap(g){
 // The platform guard's hat. A soft crown carries one brass stud
 // directly over the narrow piping on a deep-blue leather peak.
 const profile=[
  [0,0,0x22374b],[.265,.006,0x253c58],[.278,.028,0x17263a],[.274,.047,0x203758],
  [.275,.058,0xb27336],[.277,.079,0xffd587],[.278,.093,0x223e61],[.279,.143,0x233e68],
  [.312,.153,0x203962],[.369,.194,0x335b84],[.38,.229,0x416997],
  [.361,.264,0x507eaa],[.321,.281,0x688db6],[.186,.296,0x6f99c3],[0,.302,0x79a7cc]];
 g.patch(40,profile.length-1,(u,v,i,j)=>{
  const [r,h,c]=profile[j],x=cos(T*u),z=sin(T*u);
  const top=j>7,w=top?.867:.795;
  return [r*x,h+(top?.143*r*z:0),w*r*z-(top?.042:0),tint(c,1-.174*x-.114*z)]
 });
 g.patch(24,14,(u,v)=>{
  const a=(u-.5)*PI,x=sin(a),z=cos(a),r=.158*(1+cos(T*v));
  return [.281*x,.032+.033*z+.029*z*sin(T*v),.096+z*(.062+r),
   tint(0x23334c,1+.621*sin(T*v)-.246*x)]
 });
 g.ball(0,.189,.278,.061,.071,.045,brass,14,8);
 const c=cos(.414),s=sin(.414),p=g.positions;
 for(let i=0;i<p.length;i+=3){
  const x=p[i],z=.818*p[i+2]-.575*p[i+1]-.022;
  p[i+1]=.818*p[i+1]+.575*p[i+2]+.123;
  p[i]=x*c+z*s;p[i+2]=z*c-x*s
 }
}
function punch(g){
 // Two solid grips curve away from a common pin. The short squared
 // jaws turn inwards, leaving daylight between the die and its anvil.
 for(const side of [-1,1]){
  const rows=[[-.344,.066,0,0],[-.338,.084,.055,.052],[-.316,.102,.079,.065],
   [-.247,.114,.066,.062],[-.223,.106,.042,.046],[-.162,.081,.05,.057],
   [-.096,.036,.069,.064],[-.054,.006,.083,.061],[.009,-.032,.061,.054],
   [.042,-.063,.054,.05],[.057,-.076,.066,.068],[.108,-.112,.069,.073],
   [.179,-.145,.071,.074],[.257,-.165,.075,.077],[.314,-.184,.075,.074],
   [.345,-.19,.061,.064],[.368,-.189,.036,.038],[.377,-.188,0,0]];
  g.patch(14,rows.length-1,(u,v,i,j)=>{
   const [z,x,w,h]=rows[j],a=T*u,k=side*cos(a),b=sin(a),metal=steel(k,b,z);
   const grip=mix(0x153940,0x38828a,smooth(.41+.51*b-.43*k));
   return [x*side+k*w,.095+.018*side+h*b,z,j<10?metal:mix(grip,metal,.12)]
  })
 }
 g.tube([-.062,.096,-.28],[.002,.096,-.28],.037,.029,0xf0bd66,10);
 g.ball(0,.166,-.066,.092,.038,.092,iron,18,6);
 g.ball(0,.194,-.066,.057,.029,.057,brass,16,6)
}

function flask(g){
 // A rounded cup-cap and an open D handle on the enamel flask.
 g.patch(20,8,(u,v)=>{
  const a=PI*(u-.5),r=.135+.041*cos(T*v),x=cos(a),z=sin(a);
  return [.164+r*x,.203+.041*sin(T*v),.061+z*(r+.021),enamel(x*cos(T*v),sin(T*v),z*cos(T*v))]
 });
 const rows=[[-.39,0,0x865432],[-.387,.099,0xc79963],[-.37,.141,0xffebca],
  [-.341,.157,0xfff1d4],[-.253,.16,0xedd6b2],[-.24,.152,0xa58059],
  [-.233,.139,0x335148],[-.204,.139,0x29423d],[-.196,.161,0xe9c078],
  [-.177,.172,0xfbe1a5],[-.154,.189],[-.116,.205],[-.074,.21],[.286,.21],
  [.31,.208],[.323,.212,0x204a3c],[.346,.211,0x3c6e52],[.369,.192,0x21453c],[.372,0,0x213c36]];
 g.patch(24,rows.length-1,(u,v,i,j)=>{
  const [z,r,c]=rows[j],x=cos(T*u),h=sin(T*u);
  return [x*r,.211+r*h,z,c===undefined?enamel(x,h,z-.15):tint(c,.898-.193*x+.159*h)]
 })
}

function handbell(g){
 // A tall walnut handle and a hollow spun skirt. The return surface
 // under the rolled rim frames the end of the moving clapper.
 const rows=[[-.408,0,oak],[-.404,.047,oak],[-.378,.079,oak],[-.344,.086,oak],
  [-.306,.072,oak],[-.278,.051,oak],[-.176,.05,oak],[-.136,.065,oak],
  [-.128,.075,brass],[-.105,.077,brass],[-.102,.107,brass],[-.075,.142,brass],
  [-.025,.171,brass],[.085,.193,brass],[.155,.224,brass],[.207,.276,brass],
  [.229,.311,brass],[.257,.319,brass],[.273,.305,brass],[.273,.267],
  [.245,.236],[.173,.167],[.087,0]];
 g.patch(28,rows.length-1,(u,v,i,j)=>{
  const [d,r,paint]=rows[j],x=cos(T*u),h=sin(T*u);
  const c=paint?paint(x,h,.29-d):mix(0x492724,0x955027,.41-.37*h+.18*x);
  return [r*x,.159+.256*d+.687*r*h,d-.196*r*h,j===17?mix(c,0xffed9a,.47):j===19?0x78371f:c]
 });
 g.tube([0,.201,.091],[0,.229,.313],.024,.026,0x844121,10);
 g.ball(0,.233,.317,.084,.075,.086,brass,16,8)
}

function signal(g){
 // One wide ivory hoist and a soft rolling fold in the red cloth.
 const silk=surface(0x843034,0xc3413c,0xf08058);
 function cloth(u,v,q=1){
  const a=T*v,b=sin(a),s=sin(T*u-.42),z=cos(a);
  const w=.226*(.93+.07*sin(PI*u)),h=.151+.075*s;
  const d=-.114+w*z*q+.056*s+.091*u,pole=-.24-.114*(d+.367)/.738;
  const c=silk(-.73*cos(T*u-.42),b,z*.58);
  return [pole+.009+.658*u,h+(.026*b+.011*z)*q,d,
   u<.146?mix(c,0xffebce,.902):c]
 }
 g.patch(20,12,(u,v)=>cloth(u,v));
 for(const end of [0,1])g.patch(12,1,(v,q)=>cloth(end,v,q));
 g.tube([-.24,.119,-.367],[-.354,.119,.371],.032,.045,0x8d5031,12);
 g.ball(-.24,.119,-.367,.051,.048,.051,brass,12,6);
 g.ball(-.354,.119,.371,.045,.045,.045,oak,12,6)
}

const figures=[clock,cap,punch,flask,handbell,signal];
W.registerTokens('cloudrail',['站钟','蓝帽','票钳','保温瓶','手铃','信号旗'],(g,k)=>figures[k](g));
})(window.WindSpace);
