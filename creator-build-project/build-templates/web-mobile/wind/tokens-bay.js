/* Small keepsakes from the keeper's garden, the tideline and the windmill. */
(()=>{'use strict';
const W=window.WindSpace,{glaze,mix,tint}=W,{PI,sin,cos,sqrt,abs}=Math;
const T=2*PI,ink=0x382231,ivory=0xffedc3,blue=0x256087;
function button(g,x,y,z,r,col=ink){
 g.ball(x,y,z,r,.65*r,r,col,9,5);
 if(col===ink)g.ball(x-.24*r,y+.55*r,z-.31*r,r*.36,r*.14,r*.36,0xfff8ed,7,4)
}
function twig(g,x,z,x1,z1,h,w,c){g.tube([x,h,z],[x1,h,z1],w,w*.72,c,8)}
function leaf(g,x,z,b,l,w,c,h=.11,r=.09,curve=0){
 g.patch(10,6,(u,v)=>{
  const t=v*2-1,p=l*u,q=w*t*sin(u*PI)**.74+curve*sin(u*PI);
  const high=sin(u*PI),k=.77+.3*high+.1*t+.06*u;
  return [x+p*cos(b)-q*sin(b),h+r*high-.056*abs(t)*high,z+p*sin(b)+q*cos(b),tint(c,k)]
 })
}
W.registerTokens('beach',['小红蟹','裙带菜','紫海胆','信封','海星','漂流瓶'],(g,k)=>{
 if(k===0){
  const red=glaze(0xed3025,0xff6c50,0x98192e,.4);
  for(const s of [-1,1]){
   for(let j=0;j<3;j++){
    const x=.342-j*.032,z=.023+.088*j;
    twig(g,s*.14,.011+j*.034,s*x,z,.12,.047,0xd12826);
    twig(g,s*x,z,s*(x-.036),z+.078,.12,.038,0xf04a2b)
   }
   twig(g,s*.16,.03,s*.293,-.156,.119,.057,0xcf2527);
   g.ball(.296*s,.216,-.142,.12,.093,.108,red,12,6);
   for(let i=0;i<2;i++)leaf(g,.306*s,-.133,-PI*.5+s*(i?.48:-.46),.185,.062,0xff482c,.226,.056);
  }
  g.ball(0,.204,.04,.273,.178,.221,red,21,11);
  for(const s of [-1,1]){
   button(g,s*.102,.346,-.054,.061,ivory);button(g,s*.104,.39,-.043,.032);
   button(g,s*.169,.353,.068,.028,0xff9270)
  }
  for(let j=-1;j<2;j++)twig(g,.036*j,.062-.009*j*j,.036*(j+1),.062-.009*(j+1)**2,.378,.009,ink);
 }else if(k===1){
  for(const s of [-1,1])for(let j=0;j<3;j++){
   const b=-1.57+s*(.28+j*.543);
   leaf(g,0,.24-j*.028,b,[.585,.493,.36][j],.104,j===0?0x95c735:j===1?0x5cb73c:0x3c983d,.088,.09,-s*.052);
  }
  g.tube([0,.123,.347],[.01,.215,-.289],.036,.018,0xd6da6b);
  for(const s of [-1,1]){
   g.ball(.047*s,.199,.195,.122,.088,.126,glaze(0x63a529,0xc7dd46,0x22572d),10,6);
   button(g,s*.076,.277,.16,.022,0xe9f68b)
  }
 }else if(k===2){
  for(let i=0;i<20;i++){
   const a=i*T/20,r=.372+.035*sin(i*7);
   g.tube([.192*cos(a),.149,.192*sin(a)],[r*cos(a),.194+.072*cos(5*a),r*sin(a)],.073,.013,i%2?0x514ec6:0x393697,6)
  }
  g.ball(0,.21,0,.299,.201,.291,glaze(0x4234b1,0x8875f7,0x261f63),16,10);
  for(const s of [-1,1]){
   button(g,.09*s,.398,.019,.041);button(g,.155*s,.37,.083,.03,0xeb8995)
  }
  for(let j=0;j<8;j++)button(g,.18*cos(j*T/15+PI),.368,.13*sin(j*T/15+PI)-.059,.021,0xb6bcff)
 }else if(k===3){
  g.box(0,.117,0,.704,.146,.48,0xc88549,-.145);
  const p=(x,z,h=.209)=>[x*.99-z*.144,h,x*.144+z*.99];
  g.panel(p(-.344,-.231),p(.344,-.231),p(.344,.231),p(-.344,.231),0xf9e7c6,0xfff8ec);
  for(const s of [-1,1])g.tube(p(.331*s,.211,.212),p(0,-.059,.212),.008,.01,0xc99762,6);
  g.panel(p(-.342,-.236,.231),p(.342,-.236,.231),p(0,.074,.251),p(0,.074,.251),0xfffdf4,0xf1c993);
  button(g,0,.261,.02,.085,0xb22e26);button(g,0,.299,.02,.054,0xf64f3b);button(g,0,.339,.02,.023,ivory)
 }else if(k===4){
  const outline=(a,h)=>.297+.096*cos(a*5)+.025*cos(a*10);
  g.patch(60,9,(u,v)=>{
   const a=T*u+.08,r=outline(a)*v;
   return [r*sin(a),.065+.215*(1-v*v)+.056*cos(5*a)*sin(v*PI),-r*cos(a),mix(0xffda4d,0xea6414,.21+.55*v-.19*cos(5*a))]
  });
  for(let j=0;j<5;j++){
   const a=T*j/5;
   for(let i=1;i<4;i++)button(g,.086*i*sin(a),.349-i*.042,-.086*i*cos(a),.032-.002*i,0xffea8b)
  }
  button(g,0,.298,0,.06,0xfff198)
 }else{
  g.ball(-.043,.196,.042,.267,.199,.29,glaze(0x12b7c4,0x93f8ee,0x115189),18,11);
  const p=(v)=>[.112+v*.49,.2,-.111-v*.65];
  g.tube(p(.06),p(.295),.127,.098,0x62dcd7,14);
  g.tube(p(.228),p(.283),.135,.134,0xd3ffff,14);
  g.tube(p(.283),p(.396),.09,.081,0xc17636,10);
  g.tube([-.202,.353,-.019],[.058,.361,.153],.056,.055,0xffe6b0);
  g.tube([-.094,.356,.053],[-.057,.361,.079],.061,.064,0xc54732);
  button(g,-.148,.36,-.094,.042,0xedffff)
 }
});
W.registerTokens('meadow',['虞美人','甜豆荚','小风车','绵羊','麦穗','牛奶壶'],(g,k)=>{
 if(k===0){
  for(let i=0;i<5;i++){
   const a=i*T/5;
   g.patch(14,7,(u,v)=>{
    const b=(u-.5)*1.78,h=.096+.263*v+.029*cos(19*u)*v;
    const w=.396*v*(.7+.28*cos(2*b));
    return [w*cos(a+b),h-.129*b*b,w*sin(a+b),mix(0x951535,0xff4130,.18+v*.82)]
   })
  }
  button(g,0,.332,0,.123,ink);
  for(let j=0;j<10;j++)button(g,.114*cos(j*T/10),.392,.114*sin(j*T/10),.022,0xffbd28)
 }else if(k===1){
  // A split sugar snap. Keep the pale cotyledons above the deep green
  // fold so the little crescent is legible even in a row of grass.
  const shell=(x,y,z)=>[.916*x-.401*z,y,.401*x+.916*z];
  const fold=(t)=>.063-.232*t*t;
  g.patch(24,14,(u,v)=>{
   const t=2*u-1,p=sin(PI*u)**.60,a=T*v,c=cos(a),s=sin(a);
   const lip=.89+.11*cos(6*PI*u);
   const y=.172+.133*t*t+.106*s*p+.045*p*c*c;
   const base=mix(0x0b5031,0x299447,.52-.42*s);
   const col=mix(base,0x9dd944,Math.max(0,c)**2*(.9-.41*s));
   return [...shell(.435*t,y,fold(t)+.223*c*p*lip),col]
  });
  for(const s of [-1,1]){
   g.patch(22,4,(u,v)=>{
    const t=2*u-1,p=sin(PI*u)**.64;
    const rim=.16+.175*t*t+p*(.063+.066*v-.016*s);
    return [...shell(.435*t,rim,fold(t)+s*p*(.189-.026*v)),
     mix(s===1?0x168044:0x0f5a30,s===1?0xbcf24c:0x8be043,v*v)]
   })
  }
  const fruit=glaze(0x8acc33,0xf5fc83,0x297b28,.85);
  for(const s of [-1,0,1]){
   const [x,y,z]=shell(s*.233,s===0?.308:.318,fold(.536*s)-.016);
   const r=s===0?.137:.124;
   g.ball(x,y,z,r,r*.991,r,fruit,14,9)
  }
  leaf(g,-.297,-.214,-.84,.152,.061,0x57a72a,.263,.10);
  twig(g,-.29,-.23,-.341,-.335,.272,.032,0x2c8742);
 }else if(k===2){
  for(let j=0;j<4;j++){
   const a=j*PI*.5+.1,p=(x,y,z)=>[x*cos(a)-z*sin(a),y,x*sin(a)+z*cos(a)];
   g.panel(p(0,.196,0),p(-.158,.164,-.327),p(.139,.204,-.337),p(.142,.28,-.193),0x292987,0x786cee);
   g.panel(p(.139,.204,-.337),p(.106,.323,-.153),p(0,.342,0),p(0,.281,0),0xbdb9ff,0x434fc3)
  }
  button(g,0,.34,0,.082,0xffca48)
 }else if(k===3){
  for(let i=0;i<9;i++){
   const a=i*T/9;g.ball(.235*cos(a),.17,.165*sin(a)-.048,.142,.182,.162,glaze(0xfff3e1,0xfffbed,0xb5805a),10,6)
  }
  g.ball(0,.244,-.061,.248,.167,.212,0xffefdf,13,8);
  for(let s of [-1,1])g.ball(.188*s,.238,.183,.099,.061,.066,0x845653);
  g.ball(0,.253,.191,.179,.119,.162,0x56343a,14,8);
  for(let s of [-1,1]){button(g,s*.073,.369,.186,.037,ivory);button(g,s*.073,.394,.197,.024)}
  for(let i=-1;i<2;i++)button(g,i*.076,.362,.081,.077,0xfffbef)
 }else if(k===4){
  twig(g,-.17,.33,.094,-.14,.148,.041,0xb96c22);
  for(let j=0;j<4;j++)for(let s of [-1,1]){
   const x=-.155+j*.083,z=.213-j*.12;
   leaf(g,x,z,-1.038+.99*s,.266,.08,0xf8a719,.135+j*.024,.11);
   leaf(g,x,z,-.992+.99*s,.194,.037,0xffde51,.179+j*.024,.09)
  }
  leaf(g,.109,-.133,-1.134,.262,.089,0xffc534,.218,.086);
  twig(g,-.257,.184,-.063,.292,.245,.021,0xd2472b)
 }else{
  g.ring(.236,.278,.021,.162,.058,0x28798b,20,1.12);
  g.ring(.236,.293,.021,.147,.033,0x93e7e9,20,1.12);
  g.turned(-.044,.015,0,[[.22,0,blue],[.286,.068,0x167f96],[.304,.21,0x29bac5],[.246,.317,0x60e3e1],[.207,.394,0x8deff6],[.201,.42,blue],[.176,.432,0xeafafa],[.166,.397,0xfffde9],[.001,.394,0xfff7dd]],18);
  leaf(g,-.118,.004,-.6,.184,.044,0xffca75,.408,.014)
 }
});
})();
