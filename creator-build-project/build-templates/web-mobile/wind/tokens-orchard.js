/* The six wares of the cliff market. Z points down the worktop. Their
 * profiles, including the dial and the fig's inset, survive a small HUD. */
(function(W){
'use strict';
const {PI,sin,cos,sqrt,max,min,pow}=Math,T=2*PI;
const {mix,smooth}=W;
const {throwForm,path,rotate}=W.carving;
function paint(body,sun,cool){
 return (x,y,z)=>{
  const k=-.449*x+.726*y-.449*z;
  return mix(mix(cool,body,smooth((k+.668)*.825)),sun,.863*smooth((k-.345)*1.446))
 }
}
const red=paint(0xbf3e3e,0xf77660,0x89303a),stem=0x744832;
const green=paint(0x8db94e,0xd8ea82,0x498653);
const honey=paint(0xeeb439,0xffef8f,0xb7762f);
const ivory=paint(0xf7f1d9,0xfffcf3,0xb6a494);
const blue=paint(0x437eac,0x9aced8,0x294b72);
const mauve=paint(0x76509d,0xc496d2,0x503d76);
// One folded leaf. Split the lit and shaded sides at its spine.
function leaf(g,x,y,z,a,len){
 g.patch(12,4,(u,v)=>{
  const h=sin(PI*u),r=(v-.5)*h*len*.635,b=cos(a),c=sin(a);
  return [x+u*b*len-c*r,y+.083*h-r*r*4,z+u*c*len+b*r,mix(0x317257,0x8ebd5e,.647*v+.248*h)]
 })
}
function pomegranate(g){
 // A closed, round fruit with a single, deeply notched calyx.
 g.ball(0,.224,.04,.329,.222,.291,red,26,17);
 g.patch(30,6,(u,v)=>{
  const a=u*T,tooth=.5+.5*cos(6*a);
  const x=cos(a),y=sin(a),r=.081+.078*v*v;
  return [x*r,.219+.72*r*y,-.178-v*(.101+.108*tooth),red(x,y,.491-v)]
 });
 g.ball(0,.217,-.272,.09,.067,.025,0x933b35,12,6);
 rotate(g,-.145)
}
function pear(g){
 const rows=[[.357,0,0],[.344,.109,.078],[.299,.201,.149],[.22,.267,.189],[.131,.293,.213],
 [.054,.292,.213],[-.018,.264,.196],[-.105,.201,.152],[-.173,.156,.125],[-.241,.129,.099],
 [-.276,.094,.082],[-.292,.053,.043],[-.298,0,0]];
 throwForm(g,rows.map(([z,w,h])=>[z,.027*max(0,-z)*3,.221,.911*w,h,green]),24);
 path(g,[[.021,.202,-.263],[.028,.223,-.339],[.067,.234,-.405]],.024,stem,8);
 leaf(g,.021,.246,-.341,.154,.291);rotate(g,-.315)
}
function bananas(g){
 // Smooth, concentric crescents share a short stem.
 for(let j=0;j<2;j++){
  const point=(u,q)=>{
   const a=-1.063+2.232*u,x=-.327+.631*u;
   const d=(.633+.355*j),z=-.203+d*(cos(a)-cos(1.063))*.662+.041*j+.026*u;
   const h=2.232*d*.662*sin(a),inv=1/sqrt(h*h+.631*.631);
   const w=(.039+.052*pow(max(0,sin(PI*u)),.615))*min(1,18*u,18*(1-u));
   return [x+h*inv*w*cos(q),.137+.042*j+w*sin(q),z+.631*inv*w*cos(q),
    honey(h*inv*cos(q),sin(q),.631*inv*cos(q))]
  };
  g.patch(16,25,(v,u)=>point(u,T*v));
  const [x,y,z]=point(.977,0);g.ball(x-.017,y,z-.006,.037,.047,.026,stem,9,6)
 }
 g.tube([-.278,.162,-.139],[-.347,.169,-.276],.065,.046,0x93a044,10);
 g.ball(-.347,.169,-.277,.048,.035,.029,stem,10,5);rotate(g,.221)
}
function scale(g){
 const indigo=0x284968;
 throwForm(g,[[.329,0,.159,0,0,blue],[.319,0,.16,.282,.107,blue],[.277,0,.166,.312,.152,blue],
 [.222,0,.17,.289,.155,blue],[-.087,0,.17,.239,.132,blue],[-.21,0,.167,.087,.061,blue]],20);
 // Enamel pan and a single hand: no numbers, printed ticks or slogans.
 throwForm(g,[[-.159,0,.172,.107,.075,indigo],[-.201,0,.18,.214,.111,blue],
 [-.253,0,.199,.312,.123,blue],[-.294,0,.204,.343,.116,blue],[-.327,0,.205,.34,.107,0xa1cfda],
 [-.34,0,.204,.292,.071,blue],[-.346,0,.204,0,0,blue]],24);
 g.turned(0,.218,.052,[[.247,0,indigo],[.259,.068,0x376b96],[.24,.113,0x6cabc6],[.213,.124,indigo],
 [.191,.129,0xfff1ce],[0,.129,0xfffcde]],28);
 g.tube([0,.365,.052],[.095,.365,-.066],.031,.014,0xc34429,9);
 g.ball(0,.369,.052,.044,.023,.044,indigo,13,6)
}
function littleBag(g){
 const rows=[[.315,0,0],[.312,.233,.144],[.296,.295,.181],[.256,.333,.198],[.168,.343,.214],
 [.052,.319,.199],[-.038,.267,.177],[-.115,.172,.115],[-.159,.101,.083],[-.194,.105,.073],
 [-.251,.188,.112],[-.314,.217,.113],[-.337,.182,.096],[-.343,0,0]];
 throwForm(g,rows.map(([z,w,h])=>[z,0,.214,w,h,ivory]),24);
 g.ball(0,.227,-.169,.161,.115,.047,paint(0x388375,0x84b4a1,0x295856),18,9);
 path(g,[[.083,.294,-.155],[.182,.347,-.116],[.229,.345,-.077]],.031,0x34786a,8);
 rotate(g,.047)
}
function fig(g){
 // A single cut fig, with a luminous pearly rim under the dark rind.
 const rows=[[.345,0,0],[.316,.161,.081],[.252,.243,.138],[.143,.305,.179],[.051,.319,.198],
 [-.036,.299,.192],[-.117,.24,.167],[-.20,.148,.128],[-.266,.081,.074],[-.35,.061,.049],[-.358,0,0]];
 throwForm(g,rows.map(([z,w,h])=>[z,0,.207,w,h,mauve]),24);
 const flesh=paint(0xbd566c,0xf79395,0xa0465d);
 g.patch(28,12,(u,v,i,j)=>{
  const a=T*u,z=sin(a),x=cos(a);
  const k=j<10?j/10:j===10?1:j===11?.99:.904;
  const d=.228*k*(.839+.272*z);
  const y=.421-.049*k*k-(j===12?.134:j===11?.031:0);
  return [x*d,y,.045+z*k*.24,j>=9?(j===12?0xd19082:0xffdbad):flesh(x*k,1-k*.29,z*k)]
 });
 rotate(g,.78)
}
const forms=[pomegranate,pear,bananas,scale,littleBag,fig];
W.registerTokens('cliffmarket',['红石榴','绿梨','香蕉串','蓝台秤','白布袋','无花果'],(g,k)=>forms[k](g));
})(window.WindSpace);
