/* Six hands' tools and six riverside silhouettes. Angles use the player's
 * view of the surface. A handle and the holes in a button are open even
 * when viewed from below. No texture cards or extra outline geometry. */
(function(W){
'use strict';
const {sin,cos,PI,min,max,abs,hypot,sqrt,sign}=Math,T=2*PI;
const {tint,mix,clip}=W;
function glaze(...c){
 const apply=W.glaze(...c);
 return (x,y,z)=>{
  const r=1/max(1,hypot(x,y,z));
  return apply(x*r,y*r,z*r)
 }
}
const wine=glaze(0xc63832,0xff7a52,0x742432,.109);
const milk=glaze(0xfff4d7,0xfffff9,0xa3826b,.16);
const sun=glaze(0xf2a926,0xffeb6d,0xbb5719,.213);
const teal=glaze(0x068db7,0x60c5dc,0x183a69,.16);
const grass=glaze(0x479634,0xaed949,0x195638,.081);
const brass=glaze(0xde7d21,0xffdc6f,0x873326,.33);
const violet=glaze(0x8f50bc,0xce9fe3,0x4e275e,.23);
const wax=0xffefba,coal=0x422731;
const turn=a=>(x,y,z)=>[x*cos(a)+z*sin(a),y,z*cos(a)-x*sin(a)];
function loop(g,p,x,y,z,w,r,h,b,col,nu=24,nv=9){
 g.patch(nu,nv,(u,v)=>{
  const a=T*u,s=sin(a),c=cos(a),k=cos(T*v),l=sin(T*v);
  return [...p(x+c*(w+r*k),y+h*l,z+s*(b+r*k)),col(...p(c*k,l,s*k))]
 })
}
// Blunt rounded tips. A closed knuckle at the same pin joins the blades.
function scissors(g){
 const p=turn(-.494);
 for(const d of [-1,1]){
  loop(g,p,d*.169,.094,.239,.112,.049,.054,.134,glaze(0xefa65d,0xffedb1,0x84322b,.21),26,10);

  g.patch(10,18,(u,v)=>{
   const a=T*u,c=cos(a),s=sin(a),r=sin(PI*v)**.32;
   const x=d*(-.212+.321*v),z=-.406+.582*v;
   const y=.096+.031*d;
   const w=.014+.046*(.2+min(1,1.65*v))+.016*sin(PI*v);
   const mat=v>.819?0xa06536:c<-.21?0xfffcde:0x647681;
   return [...p(x+c*w*r*.935,y+.033*s*r,z-d*c*w*r*.482),
     tint(mat,.833+.152*s-.198*c+.073*v)]
  })
 }
 g.ball(...p(.004,.159,-.032),.062,.039,.064,brass,16,8)
}
// A single fold over a thicker blue selvedge. Broad light and one edge
// only, so the card of linen reads at thirty pixels.
function swatch(g){
 const p=turn(-.199);
 // Bias-cut cotton, one turned corner. Follow a rounded crease, then
 // double back over the right side. Top and underside share the turn.
 const w=.642,fold=.226,bend=.052;
 const cloth=glaze(0x1e64ae,0x669dd1,0x182854,.052);
 function point(x,z,l){
  const u=(x-z-fold)/Math.SQRT2;
  let y=.043+.051*cos(x*6+.415)*cos(z*5-.91)+.047*l;
  if(u<=0)return [...p(x,y,z),l];
  const a=min(PI,u/bend),q=bend-.021*l;
  const back=q*sin(a)-max(0,u-PI*bend),s=(back-u)/Math.SQRT2;
  const H=.043+.051*cos((x+s)*6+.415)*cos((z-s)*5-.91);
  y=H+.026*l+bend-q*cos(a)+.416*max(0,u-PI*bend);
  return [...p(x+s,y,z-s),l*cos(a)]
 }
 const steps=21;
 for(const l of [1,-1])g.patch(steps,steps,(u,v,i,j)=>{
  const x=w*(u-.5),z=w*(v-.5),[a,b,c,d]=point(x,z,l);
  const h=min(i,j,steps-i,steps-j);
  let color=l<0?0xa3ddd6:cloth(2*u-1,.62*d,2*v-1);
  if(h===1)color=l>0?0x568dd1:0xe4eff1;
  if(h===0)color=l>0?0x22517e:0x5288ba;
  return [a,b,c,tint(color,.889+.118*cos(5*x-6*z)+.071*d)]
 });
 for(let i=0;i<4;i++)g.patch(steps,1,(u,v)=>{
  const x=(i<2?u:i-2)*w-w/2,z=(i<2?i:u)*w-w/2;
  const [a,b,c]=point(x,z,2*v-1);return [a,b,c,v?0x195378:0x162f55]
 })
}
// Two holes share an exact centreline seam. Each side runs up the
// inside of the hole and down around one half of the outer bead.
function button(g){
 const p=turn(.641),d=.125,r=.252,m=24,n=10;
 for(const side of [-1,1]){
  const tiers=[[1,.034,0x64417b],[.17,.034,0x603466],[.086,.043,0x492850],
    [0,.059,0x341c43],[0,.13,0x352242],[.038,.147,0x6b397c],[.158,.157,0xb57ed4],[1,.157,0xa773c4]];
  g.patch(m+n,tiers.length-1,(a,b,i,j)=>{
   const [v,y,c]=tiers[j],A=PI*(i/m-.5);
   const q=i>=m?[0,r*(1-2*(i-m)/n)]:[r*cos(A),r*sin(A)];
   const u=q[0]-d,len=hypot(u,q[1]),s=v+(1-v)*.072/len;
   const x=side*(d+s*u),z=q[1]*s;
   return [...p(x,y,z),tint(c,1-.232*x-.275*z)]
  })
 }
 const ring=[[r,.157,0xa773c4],[.285,.16,0x9863b9],[.311,.181,0xb671dc],
    [.337,.198,0xd39ce4],[.361,.19,0xc284e0],[.384,.152,0x9255b7],
    [.387,.104,0x794493],[.374,.061,0x6d417b],[.326,.034,0x64417b],[r,.034,0x64417b]];
 g.patch(m*2,ring.length-1,(u,v,i,j)=>{
  const [w,y,c]=ring[j],x=w*cos(T*u),z=w*sin(T*u);
  return [...p(x,y,z),tint(c,1-.232*x-.275*z)]
 })
}

// Unfurled leaf, a single broad fold along the centre vein.
function blade(g,a,b,w,col,lean=.069){
 const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=hypot(dx,dz);
 g.patch(14,17,(u,t)=>{
  const h=sin(t*PI)**.84,k=cos(T*u),x=k*h*w;
  const y=h*(.041*sin(T*u)+.043*k*k+lean);
  const pale=Math.abs(k)<.12&&sin(T*u)>.21;
  const c=col(k,.691*sin(T*u),t*2-1);
  return [a[0]+t*dx+x*dz/len,a[1]+t*dy+y,a[2]+t*dz-x*dx/len,pale?mix(c,wax,.24):c]
 })
}
function sprig(g){
 blade(g,[-.032,.088,.174],[-.347,.218,-.343],.142,grass,.019);
 blade(g,[.022,.065,.155],[.38,.219,-.195],.154,grass,.012);
 const base=[[0,.025,0x723f27],[.144,.027,0x9a643a],[.202,.071,0xb38b39],[.177,.16,0xd9903b],[.148,.209,0xf2d168],[.078,.273,0xa2c647],[0,.315,0x73bf46]];
 g.patch(22,6,(u,v,i,j)=>{
  const [r,y,c]=base[j],x=cos(T*u),z=sin(T*u);
  return [.01+x*r,y-.076*z*r,.155+(y-.123)*-.571+z*r*.943,tint(c,.883-.171*x-.119*z+.084*j/6)]
 })
}
function bobbin(g){
 const p=turn(.983);
 const wool=glaze(0xe99723,0xffe460,0x99331e,.043);
 const discs=[[0,.36,0x915733],[.128,.361,0x99552f],[.184,.357,0xe9b15a],
              [.243,.339,0xfdf7b7],[.249,.309,0xf4c980],[.243,.277,0xb46739],
              [.138,.262,0x944128],[0,.262,0x6f381e]];
 for(const d of [-1,1])g.patch(19,discs.length-1,(u,v,i,j)=>{
  const [r,z,c]=discs[j],a=T*u;
  return [...p(r*cos(a),.249+sin(a)*r,d*z),tint(c,.903-.187*cos(a)+.159*sin(a))]
 });
 g.patch(20,27,(u,v)=>{
  const a=T*u,c=cos(a),s=sin(a),bend=.022*cos(5*T*v+.9*s);
  const r=.237-.012*cos(2*T*v)+bend*.41;
  return [...p(c*r,.247+s*r,v*.558-.279),tint(wool(...p(c,s,v-.59)),.962+bend*5)]
 });

}
function tassel(g){
 const p=turn(.203);
 loop(g,p,0,.143,-.3,.069,.023,.024,.098,brass,18,7);
 g.ball(...p(0,.146,-.162),.113,.104,.116,wine,16,12);
 g.patch(40,21,(u,v)=>{
  const a=T*u,s=sin(a),c=cos(a),w=.087+.176*v-.038*v*(1-v);
  const r=(.973+.027*cos(10*a))*w*min(1,sqrt(28*(1-v)));
  const color=wine(...p(c,s,.12-.39*v));
  return [...p(c*r,.168+s*r*.609,-.087+.488*v-.024*c*c*v*min(1,14*(1-v))),tint(color,.95+.107*cos(10*a-.4))]
 });
 const top=[[0,-.127,0x854520],[.119,-.132,0xffdf81],[.136,-.094,0xd07522],[.115,-.062,0xffbf38],[0,-.058,0xeb9234]];
 g.patch(21,top.length-1,(u,v,i,j)=>{
  const a=T*u,[r,z,c]=top[j];return [...p(r*cos(a),.16+r*.835*sin(a),z),tint(c,.863+.186*sin(a))]
 })
}
const craft=[scissors,swatch,button,sprig,bobbin,tassel];
W.registerTokens('bambooyard',['线剪','蓝布角','紫扣','竹芽','黄丝线','朱穗'],(g,k)=>craft[k](g));

// The same folded leaf and the butterfly are used by the water's edge.
function fruit(g){
 const p=turn(-.603),skin=glaze(0xf2bd27,0xffeb6a,0xac561b,.137);
 for(const d of [-1,1])g.patch(17,25,(u,v)=>{
  const t=T*u,c=cos(t),s=sin(t),k=2*v-1,round=sin(PI*v)**.586;
  const r=round*(.11-.018*k+.005*cos(5*t))+.024*min(1,v*55,(1-v)*55);
  const x=-.108+.242*k*k+.096*d*round;
  const color=v<.079||v>.922?0x875326:skin(c,s,k);
  return [...p(x+c*r,.14+.028*d+s*r,-.353*k+.39*c*k*r),
    tint(color,.967-.055*d+.036*cos(t*5))]
 });
 g.tube(p(.062,.152,-.297),p(.208,.202,-.42),.068,.047,0x788f3b,9);
 g.ball(...p(.211,.205,-.418),.045,.052,.047,0x595223,10,5)
}
function bamboo(g){
 const p=turn(.408);
 // Two pale joints and a bevel into the hollow end of the culm.
 const rings=[[0,-.338,0x623527],[.131,-.34,0x89a651],[.162,-.331,0x6f8d3c],
   [.164,-.299,0x24785e],[.154,-.246,0x399365],[.175,-.222,0xc1c56c],[.177,-.204,0xe6d788],
   [.162,-.181,0x438950],[.154,.104,0x1f936b],[.164,.131,0x7ca54b],[.18,.145,0xf4de87],
   [.172,.173,0xb7b950],[.165,.191,0x216c4e],[.164,.313,0x328e61],[.156,.354,0xf2e5a2],
   [.12,.354,0xf7cd6c],[.097,.326,0x7d5a33],[.089,.226,0x493926],[0,.22,0x493926]];
 g.patch(24,rings.length-1,(u,v,i,j)=>{
  const [r,z,c]=rings[j],a=T*u;
  return [...p(.019+r*cos(a),.177+r*sin(a),z+.093*r*sin(a)),
   tint(c,.918+.216*sin(a)-.116*cos(a)+.076*cos(a*3+.683))]
 });
 blade(g,p(.152,.17,.138),p(.391,.238,-.246),.079,grass,.099)
}
// Heart-shaped taro with two round lobes. The central rib shades
// each side independently and the dew is a real bead above the vein.
function taro(g){
 const p=turn(-.521);
 function leaf(u,v,h){
  const a=T*u,t=sin(a),c=cos(a);
  const x=.389*v*t*(1-.353*c);
  const z=.438*v*c+.238*v*(1-abs(t)**.72)*max(0,-c)**4;
  const y=.103+h+.068*abs(x)*2+.106*z+.077*v*v-.104*v*c;
  return p(x,y,z)
 }
 for(const d of [-1,1])g.patch(36,11,(u,v)=>{
  const a=T*u,x=sin(a),z=cos(a),l=d*.037*min(1,(1-v)*9);
  const col=grass(.762*x,(.86-.4*abs(x))*d,z*v);
  const c=abs(x)<.06&&v<.968?mix(col,0xf4eca7,.37):col;
  return [...leaf(u,v,l),tint(c,1.06-.209*v+.041*cos(a*5+v))]
 });
 g.tube(p(.0,.097,-.064),p(.018,.062,-.385),.038,.029,0xbdc454,10);
 const [x,y,z]=leaf(.139,.444,.065);
 g.ball(x,y,z,.069,.051,.076,glaze(0x60ceac,0xe0ffd0,0x2a8664,.97),13,9);
 g.ball(x-.018,y+.042,z-.034,.016,.009,.017,wax,8,4)
}
function orange(g){
 const peel=glaze(0xdf5324,0xff993b,0xa72f26,.096);
 g.patch(28,18,(u,v)=>{
  const a=T*u,k=cos(PI*v),b=sin(PI*v),r=.336*b**.85;
  const x=cos(a),y=sin(a);
  const color=peel(x*b,y*b,k);
  return [r*x,.272+.261*b*y,.058+.289*k,tint(color,1+.019*cos(6*a)*cos(PI*v*2))]
 });
 blade(g,[-.046,.293,-.198],[-.304,.349,-.409],.112,grass,.068);
 g.ball(-.049,.32,-.216,.054,.067,.057,0x667a32,9,6);
 g.ball(-.121,.491,-.034,.029,.024,.039,0xffda87,10,5)
}
function wing(g,d,rise=.331){
 for(const upper of [true,false]){
  const yaw=upper?-.522:.878;
  const r=upper?.491:.291;
  g.patch(15,17,(u,v)=>{
   const a=T*u,c=cos(a),s=sin(a);
   const w=sin(PI*v)**(upper?.493:.436)*(.51+.585*v);
   const q=c*w*(upper?.183:.171),h=.04*s*w,l=r*v;
   const X=l*cos(yaw)-q*sin(yaw),Z=l*sin(yaw)+q*cos(yaw);
   const ink=upper?0x12508c:0x433e88;
   const gleam=teal(c*d,s,2*v-1);
   let color=mix(ink,gleam,clip(w*1.862+.27*v-.073));
   if(s>.37&&v>.626&&v<.791&&abs(c)<.217)color=0xf5f4c1;
   return [d*(.017+X*cos(rise)-h*sin(rise)),.078+(upper?.046:0)+X*sin(rise)+h*cos(rise),Z+(upper?-.026:.043),color]
  })
 }
}
function butterfly(g,wings=true){
 g.ball(0,.112,.021,.049,.052,.231,coal,12,9);
 g.ball(0,.12,-.144,.067,.056,.082,coal,10,7);
 for(const d of [-1,1]){
  g.tube([d*.027,.135,-.151],[d*.086,.18,-.307],.011,.009,coal,6);
  g.ball(d*.086,.18,-.307,.017,.018,.016,coal,7,4);
  if(wings)wing(g,d)
 }
}
function lotus(g){
 const flesh=glaze(0xffcfbe,0xfffcf4,0x914568,.16);
 for(let j=0;j<8;j++){
  const a=j*PI*.25,d=j%2,r=d?.338:.417;
  const p=turn(a+.303);
  g.patch(10,12,(u,v)=>{
   const w=sin(PI*v)**.752,s=sin(T*u),c=cos(T*u);
   return [...p(.161*w*c,.081+.116*d*v+.181*v*v+w*s*.049,.025+r*v),
     mix(flesh(c,s,v-.493),0xfff9e1,v<.79?.108+.37*v:.015)]
  })
 }
 g.ball(0,.157,0,.153,.136,.147,brass,18,11)
}
const cove=[fruit,bamboo,taro,orange,butterfly,lotus];
W.registerTokens('elephantbend',['山芭蕉','青竹筒','芋叶','溪橘','蓝蝶','白睡莲'],(g,k)=>cove[k](g));
W.shelterObjects=Object.freeze({blade,scissors,button,swatch,fruit,taro,wing,butterfly,lotus});
})(window.WindSpace);
