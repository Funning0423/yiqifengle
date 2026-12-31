/* The colours follow the order on the loom. Pieces are carved all the way
 * around, so a piece travelling to a goal can turn in the air. Y is height. */
(function(W){
'use strict';
const {PI,sin,cos,abs,sqrt,max,min}=Math,T=2*PI;
const {glaze,clip,tint,mix}=W;
const black=glaze(0x281832,0x4d3c46,0x17172b,.43);
const cream=glaze(0xfff2cf,0xfffffa,0xcb856a,.16);
const milk=glaze(0xfffcf4,0xffffff,0xaca0ba,.22);
const gold=glaze(0xffb210,0xffed62,0xc94b18,.52);
const dot=(g,x,y,z,r,c=0xfff6d9)=>g.ball(x,y,z,r,r*.57,r,c,6,3);
function eye(g,x,y,z,r=.037){
 g.ball(x,y,z,r,r*.66,1.2*r,black,9,6);
 dot(g,x-r*.235,y+r*.585,z-r*.32,r*.311,0xfff9e9)
}
function rotate(g,a,first=0){
 const p=g.positions,c=cos(a),s=sin(a);
 for(let i=first;i<p.length;i+=3){
  const x=p[i],z=p[i+2];p[i]=x*c-z*s;p[i+2]=s*x+c*z
 }
}
// A profile is described from its bottom to its top in the frontal plane.
// Padded ears, pottery and baskets all have thickness along their length.
function throwForm(g,profiles,n=14){
 g.patch(n,profiles.length-1,(u,v,i,j)=>{
  const [z,x,y,w,h,col]=profiles[j],a=u*T;
  return [x+w*cos(a),y+h*sin(a),z,typeof col==='function'?col(cos(a),sin(a),1-2*v):tint(col,.806+.236*sin(a)-.151*cos(a))];
 })
}
function path(g,points,r,c,n=6){
 for(let i=1;i<points.length;i++)g.tube(points[i-1],points[i],r,r,c,n)
}
function disc(g,x,y,z,r,c,h=.85,n=9){g.ball(x,y,z,r,r*.73,r*h,c,n,5)}
W.carving={rotate,eye,throwForm,path,dot,disc,black,cream,milk,gold};
function fox(g){
 const fur=glaze(0xed3d25,0xff7140,0x9d1326,.33);
 // Swept ears are part of the silhouette, with sunlit inner folds.
 for(const s of [-1,1]){
  throwForm(g,[[.032,s*.214,.17,.062,.02,fur],[-.112,s*.222,.215,.15,.101,fur],
   [-.223,s*.273,.225,.093,.074,fur],[-.328,s*.316,.222,.038,.048,0x942237],
   [-.371,s*.327,.208,.002,.004,0x6b2233]],11);
  throwForm(g,[[-.083,s*.203,.286,.105,.014,0xd34129],[-.139,s*.23,.311,.081,.019,0xffb28b],
   [-.263,s*.296,.285,.005,.009,0xffdb94]],9)
 }
 g.ball(0,.175,.005,.346,.209,.263,fur,19,11);
 for(const s of [-1,1]){
  g.ball(.151*s,.242,.136,.176,.099,.12,cream,12,7);
  throwForm(g,[[.177,s*.189,.245,.089,.073,cream],[.104,s*.272,.242,.081,.071,cream],
   [.04,s*.363,.193,.021,.024,cream],[.023,s*.378,.178,.004,.005,cream]],6);
  eye(g,.137*s,.368,.04,.043);
  g.ball(.116*s,.383,-.063,.043,.018,.018,0xffbb7c,7,4)
 }
 g.ball(0,.267,.118,.101,.104,.155,fur,10,7);
 g.ball(0,.293,.238,.113,.086,.082,cream,10,6);
 g.ball(0,.379,.227,.056,.037,.037,black,10,5);
 dot(g,-.012,.41,.211,.014);rotate(g,-.094)
}
function cactus(g){
 const lime=glaze(0x7bc529,0xcaf555,0x19723c,.37);
 const stem=glaze(0x48af49,0x91e441,0x0f6544,.55);
 // Prickly pear pads, pairs of amber tufts and a single scarlet flower.
 const pad=(x,z,w,h,a,col,high)=>{
  const m=g.positions.length;
  g.ball(0,high,0,w,.122,h,col,13,8);
  for(const [u,v] of [[-.45,-.19],[.32,-.32],[-.1,.17],[.4,.3],[-.18,-.62]]){
   const y=high+.122*sqrt(1-u*u-v*v);
   dot(g,u*w,y,v*h,.013,0xfff9a2)
  }
  rotate(g,a,m);for(let i=m;i<g.positions.length;i+=3){g.positions[i]+=x;g.positions[i+2]+=z}
 };
 pad(-.206,-.009,.126,.169,-.76,stem,.169);
 pad(.212,-.013,.122,.156,1.111,stem,.183);
 pad(.027,-.18,.139,.168,.264,lime,.198);
 pad(-.005,.045,.157,.181,-.221,lime,.221);
 throwForm(g,[[.399,0,.168,.082,.016,0x7e2c28],[.383,0,.17,.116,.069,0x9d4129],[.244,0,.172,.157,.091,0xf67936],[.226,0,.179,.178,.111,0xffc264],[.185,0,.185,.18,.104,0xfd6d34],[.18,0,.181,.132,.052,0x91311e]],13);
 for(let i=0;i<5;i++)disc(g,.111+.047*cos(i*T/5),.276,-.315+.04*sin(i*T/5),.044,0xff423c,.97,7);
 disc(g,.111,.303,-.315,.033,gold);
 rotate(g,.119)
}
function balloon(g){
 // Eight bulging gores, a chevron of cream bunting and a real underslung
 // basket. The geometry repeats the balloon that ascends from the terrace.
 const profile=[[.237,.066],[.163,.108],[.103,.167],[.036,.232],[-.071,.285],[-.158,.29],[-.235,.266],[-.312,.201],[-.366,.118],[-.383,0]];
 g.patch(40,18,(u,v,i,j)=>{
  const k=j>>1,m=min(k+1,9),f=.5*(j%2);
  const z=profile[k][0]*(1-f)+profile[m][0]*f;
  const a=u*T,r=(profile[k][1]*(1-f)+profile[m][1]*f)*(1-.043*cos(8*a));
  const y=sin(a),x=cos(a);
  let c=(i%10===0||i%10>5)?0xffc813:0xff9304;
  c=mix(c,0xffec42,clip(.34-.33*x+.22*y));
  c=mix(c,0xb23311,.32*(1-y)+.13*cos(8*a));
  if(j===6||j===7)c=j===6?rgbGold(x):mix(0xfff3b2,0xffb24f,.45*x+.42);
  return [r*x,.273+.774*y*r,z+((j===6||j===7)?.028*cos(8*a):0),tint(c,.902+.157*y-.088*x)];
 });
 function rgbGold(x){return mix(0xff730b,0xe72a12,.36+.25*x)}
 for(const s of [-1,1])g.tube([s*.059,.26,.201],[s*.068,.26,.314],.012,.014,0x8f401d);
 throwForm(g,[[.4,0,.258,.064,.03,0x692922],[.395,0,.26,.079,.061,0xbb4b1c],[.317,0,.26,.087,.064,0xff8b27],[.313,0,.26,.1,.072,0xa83c24],[.29,0,.26,.095,.079,0xffcc54],[.29,0,.26,.007,.005,0x753527]],9);
 g.ball(-.105,.473,-.186,.039,.012,.056,0xfffa9c,9,4);
 rotate(g,.124)
}
function ewer(g){
 const cobalt=glaze(0x147ccc,0x60d3ff,0x192965,.79);
 const china=glaze(0x219ef2,0xb6f6ff,0x1643a9,.83);
 const handle=[];
 for(let j=0;j<=15;j++){
  const a=-2.27+j*4.66/15;
  handle.push([.19+.163*cos(a),.172+.062*cos(a),.008+.146*sin(a)])
 }
 path(g,handle,.035,0x2264be,8);
 // Long swan neck with the mouth and lip visible from the board camera.
 throwForm(g,[[.138,-.142,.154,.072,.045,cobalt],[.078,-.234,.157,.102,.085,china],
  [.009,-.301,.17,.059,.063,china],[-.1,-.375,.217,.034,.048,cobalt],
  [-.139,-.413,.247,.057,.044,0xfdd26a],[-.16,-.421,.25,.05,.033,china],
  [-.157,-.421,.252,.019,.011,0x12284c]],12);
 throwForm(g,[[.239,0,.19,.069,.026,0x212766],[.221,0,.197,.146,.079,0x14318a],
  [.177,0,.195,.194,.132,0x1156ac],[.084,0,.194,.251,.18,cobalt],
  [-.011,0,.194,.246,.182,china],[-.101,0,.197,.217,.163,cobalt],
  [-.139,0,.197,.142,.104,0x112d6a],[-.158,0,.2,.174,.117,0xffc154],
  [-.177,0,.2,.18,.124,0xffed95],[-.228,0,.203,.092,.077,cobalt],[-.23,0,.2,0,0,cobalt]],19);
 disc(g,0,.208,-.254,.055,gold,1);
 for(let j=0;j<6;j++){
  const a=j*T/6;
  disc(g,.067*sin(a),.37-.012*sin(a)**2,.033+.066*cos(a),.034,0xfff3e2,1,6)
 }
 disc(g,0,.38,.033,.028,gold,1,7);
 for(let i=2;i<g.positions.length;i+=3)g.positions[i]*=1.154;
 rotate(g,.101)
}
function dove(g){
 // A curved silhouette in flight: one open fan, a shorter folded wing
 // against the body and the leaf in its beak, legible at 35 pixels.
 const feather=glaze(0xeee5f4,0xffffff,0x8279a5,.26);
 for(let j=0;j<3;j++){
  const z=.056+.049*j;
  throwForm(g,[[z+.122,.266+.028*j,.168,.061,.022,0x9e97bc],[z+.062,.258,.176,.095,.031,feather],[.067,.133,.183,.086,.046,milk]],8)
 }
 for(let j=0;j<5;j++){
  const x=.025+.072*j,h=-.395+.054*j;
  throwForm(g,[[.081,.041,.148,.114,.055,feather],[-.016,.042+.026*j,.193,.121,.073,milk],
    [h+.111,x-.052,.23,.078,.043,feather],[h+.044,x,.253,.042,.031,milk],
    [h,x+.017,.263,.009,.01,0xf7faff]],9)
 }
 g.ball(.003,.199,.087,.257,.157,.168,milk,18,10);
 g.ball(-.202,.239,-.001,.141,.124,.145,milk,16,8);
 for(let j=0;j<3;j++){
  const x=.012+.054*j;
  throwForm(g,[[.175,.035,.303,.051,.019,0xbfc0dc],[.104,x-.049,.349,.09,.027,0xc1c3e0],
   [.036,x,.369,.073,.026,milk],[-.062+.027*j,x+.101,.337,.048,.016,milk],[-.071+.022*j,x+.135,.325,.011,.004,0xb6b1d2]],9)
 }
 eye(g,-.226,.362,-.016,.03);
 g.tube([-.297,.262,.002],[-.424,.269,.037],.058,.006,0xff8d13,10,1.2);
 path(g,[[-.398,.285,-.016],[-.352,.312,.107],[-.32,.319,.265]],.014,0x4b8b38,5);
 g.ball(-.378,.313,.146,.063,.028,.086,0x89bc37,10,6);
 g.ball(-.292,.322,.179,.071,.028,.063,0x369849,9,5);
 path(g,[[-.358,.343,.136],[-.291,.351,.19]],.009,0xc4f56e,4);
 rotate(g,.125)
}
function grapes(g){
 const grape=glaze(0x8039c9,0xbf73ff,0x3b0b78,.57);
 const blush=glaze(0x982fb7,0xe07dfa,0x46216c,.48);
 for(const [x,z,y,h] of [[0,.329,.125,1],[-.098,.178,.153,0],[.094,.178,.166,0],
  [-.164,.033,.157,1],[.172,.008,.168,0],[-.194,-.117,.159,0],[.013,-.132,.17,0],[.197,-.133,.154,1],
  [.019,.17,.278,0],[-.072,-.031,.285,0],[.105,-.034,.302,1]]){
  g.ball(x,y,z,.115,.116,.119,h?blush:grape,12,8)
 }
 path(g,[[0,.192,-.095],[-.069,.211,-.25],[.014,.226,-.37]],.022,0x875223,6);
 g.patch(8,6,(u,v)=>{
  const r=.091*sin(PI*u)**.47*(2*v-1);
  return [-.043+.285*u,.271+.051*sin(u*3.32)-.32*abs(r),-.234-.116*u+r,mix(0x328451,0xb1d947,clip(.4+.58*u-2*r))]
 });
 path(g,[[-.041,.29,-.246],[.071,.328,-.276],[.154,.318,-.314]],.009,0xc4e868,4);
 rotate(g,.192)
}
const models=[fox,cactus,balloon,ewer,dove,grapes];
W.registerTokens('dawnvale',['朱狐','绿仙人掌','金气球','蓝茶壶','衔枝白鸽','紫葡萄'],(g,k)=>models[k](g));
})(window.WindSpace);
