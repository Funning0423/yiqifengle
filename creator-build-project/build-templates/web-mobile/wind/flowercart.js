/* The breakfast wagon. The axis of the cobbled bend, both axles and the
 * four wheel tracks share one circle in world space. A wheel rotates by
 * its own arc length. The deck cannot move while any pawn is selectable.
 * The flower heads, cloth and ribbon take the breeze, never the axle. */
(function(W){
'use strict';
const {PI,abs,atan2,ceil,cos,exp,floor,hypot,max,min,pow,sin,sqrt}=Math,T=2*PI,D=180/PI;
const {Shape,random,clip,smooth,tint,mix}=W;
const {morning,value,ease,mount,slab,bench,basket,bread,flower,spray,pulse}=W.breakfast;
const ROAD=-3.319,SEA=-8.741,R=28.94,RAD=1.234,Y=ROAD+RAD,AX=3.731,AZ=2.817;
const BOBBIN=[2.45,.543,-5.994];
const at=(d,y,l)=>[R-(R-d)*cos(l/R),y,-(R-d)*sin(l/R)];
const lerp=(a,b,t)=>a+t*(b-a);
function motion(o){
 const {s,k,part}=o;
 const travel=[5.33,6.706,7.945,9.232,12.831][k];
 const pressed=()=>window.__windHost?.sceneAccent?.('flowercart',.436);
 pulse(o,BOBBIN.slice());
 const light=s.pulse;
 s.pulse=t=>{light(t);pressed(t)};
 const run=s.step,len=k===4?4.34:k===3?3.64:2.98;
 const roll=q=>{
  // Integral of a symmetrical trapezoidal pace, with half-cosine ramps
  // to keep both hands free during the last parcel.
  const r=.264;
  const rise=t=>(t-r*sin(PI*t/r)/PI)*.5;
  return (q<r?rise(q):q>1-r?1-r-rise(1-q):q-r*.5)/(1-r)
 };
 const track=q=>travel*roll(ease(.092,.928,q)*.42+.58*clip((q-.092)/.836));
 s.step=(t,v)=>{
  run(t,v);
  const q=s.exitAt<0?0:s.reduced?1:clip((t-s.exitAt)/len);
  s.ride=s.inbound??track(q);
  s.sway=s.reduced?0:.418*sin(t*1.716)+.26*sin(t*2.686+.744)+sin(PI*q)*.54*sin(.619*s.ride);
  s.wind=s.reduced?0:1-ease(.19,1.816,t-s.flash);
  s.ribbon=.85+.245*sin(.648*s.angle);
  if(s.ride>.021&&!s.called){s.called=true;window.__windHost?.sceneAccent?.('flowercart',-.297)}
 };
 s.cartFrame=(n,t)=>{
  const a=s.ride/R;
  n.setPosition(R*(1-cos(a)),0,-R*sin(a));
  n.setRotationFromEuler(0,-a*D,0)
 };
 s.endYaw=23.642;
 s.follow=view=>{
  const {yaw,pitch,aim,distance}=view;
  return q=>{
   const l=track(q),a=l/R,h=smooth(q);
   const lift=sin(PI*h),turn=ease(.47,1,q);
   view.aim=aim-R*sin(a)+2.56*h;
   view.distance=distance+2.421*lift+2.843*h;
   view.pitch=pitch+5.65*lift-2.681*h;
   view.yaw=yaw+7.46*h-.482*a*D;
   // Back away along the camera's horizontal sightline. The three-
   // quarter view remains balanced when the curve turns toward us.
   // The front shelf projects beyond the wheelbase on the exit bend.
   // Lead the entire vehicle by its actual progress, including a skip.
   s.finishX=R*(1-cos(a))+2.56*h*Math.tan(view.yaw/D)-.102*turn-.06*lift+.962*smooth(l/travel);
   s.liftLens=-.58*lift+.534*turn;
   view.setLens(0)
  }
 };
 s.length=travel;s.track=track;
 o.deck=(name,clear=false,animate=null)=>{const g=part(name,clear,animate);g.onDeck=true;return g}
}
// A pair of iron tyres on steerable wooden axles. The ochre edge and
// the off-centre plug make the physical wheel angle readable in motion.
function undercarriage(o){
 const {s,deck,wood,beam,core,cool,teal,shade,flax,shift}=o;
 const running=deck('花车 · 轮架与角铁'),shadow=deck('花车 · 轮底与落影',true);
 const tyre=shift(0x4a4241,0x564239),pine=shift(0xbc7645,0xcf8547);
 shadow.fade(-.27,ROAD+.022,.811,5.83,7.181,shade,.46,32);
 shadow.fade(-.34,ROAD+.024,.497,4.889,5.89,shade,.717,28);
 for(let j=-1;j<=1;j++)shadow.fade(-.43+j*2.356,ROAD+.025,.621,1.872,6.1,shade,.366,23);
 for(const row of [-1,1]){
  const z=row*AZ;
  running.tube([-AX,Y,z],[AX,Y,z],.158,.158,core,11);
  running.box(0,-.943,z,6.507,.403,.55,beam);
  for(const side of [-1,1]){
   const x=side*AX,h=side*2.956;
   running.box(h,-1.523,z,.317,1.47,.438,cool);
   running.box(h,-1.197,z,.453,.17,.521,teal);
   running.box(h,-2.016,z,.395,.392,.496,tyre);
   running.tube([h,Y+.111,z-.033],[h,-.727,z-row*1.443],.084,.102,pine,6);
   const angle=atan2(z,R-x),dist=hypot(R-x,z);
   const wheel=deck('木轮 · '+(side<0?'左':'右')+(row<0?'前':'后'),false,n=>{
    n.setPosition(x,Y,z);
    n.setRotationFromEuler(-D*s.ride*dist/(R*RAD),angle*D,0)
   });
   const ring=[
    [-.146,RAD-.213,core],[-.141,RAD-.068,pine],[-.116,RAD-.036,core],
    [-.122,RAD-.017,tyre],[-.077,RAD,tyre],[.076,RAD,tyre],[.122,RAD-.014,tyre],
    [.118,RAD-.038,tyre],[.141,RAD-.069,pine],[.152,RAD-.111,wood],[.144,RAD-.208,beam],
    [.118,RAD-.224,core],[-.13,RAD-.223,core],[-.146,RAD-.213,core]];
   wheel.patch(48,ring.length-1,(u,v,i,j)=>{
    const a=T*u,[dx,r,c]=ring[j];
    return [side*dx,r*cos(a),r*sin(a),tint(c,.817+.158*cos(a)+.062*cos(12*a))]
   });
   for(let j=0;j<12;j++){
    const a=j*T/12,F=(t,d=0)=>[side*d,cos(a)*t,sin(a)*t];
    wheel.tube(F(.177),F(RAD-.133),.094,.069,j%3?pine:wood,7);
    wheel.ball(...F(RAD-.144,.151),.021,.031,.03,core,5,4)
   }
   for(const [a,b,r,f,c] of [[-.221,.214,.282,.336,cool],[.205,.258,.336,.323,flax],[.242,.306,.253,.213,teal],[.279,.35,.157,.11,wood]])
    wheel.tube([a*side,0,0],[b*side,0,0],r,f,c,16);
   wheel.ball(side*.33,0,0,.045,.136,.136,beam,11,7);
   shadow.fade(x,ROAD+.009,z,.396,.936,core,.941,17);
   shadow.fade(x,ROAD+.017,z,.236,.467,shade,.93,14);
   shadow.fade(x-.246,ROAD+.023,z+.458,.891,1.543,shade,.372,17)
  }
 }
 const body=deck('花车 · 青漆木箱');
 for(const side of [-1,1]){
  body.box(side*3.133,-.695,0,.179,.592,7.955,core);
  body.box(side*3.344,-.552,0,.162,.288,8.195,teal);
  body.box(side*3.68,-.47,0,.764,.478,8.07,cool);
  body.box(side*3.987,-.416,0,.186,.178,7.952,teal);
  body.box(0,-.677,side*3.69,6.83,.584,.274,cool);
  body.box(0,-.489,side*3.842,6.94,.173,.153,teal);
  for(let j=-2;j<=2;j++)body.ball(4.092*side,-.395,j*1.634,.046,.061,.061,wood,7,4)
 }
 for(const x of [-2.047,2.047]){
  body.tube([x,-.797,3.784],[x,-1.483,5.596],.135,.125,beam,8);
  body.tube([x,-1.419,5.436],[x,-1.534,5.74],.153,.153,wood,8);
  body.ball(x,-1.533,5.751,.154,.137,.131,core,8,5)
 }
 body.tube([-2.047,-1.467,5.556],[2.047,-1.467,5.556],.106,.108,wood,10);
 slab(body,0,-.35,-5.599,7.598,.298,2.803,.316,cool,wood,core);
 for(const x of [-2.68,2.68]){
  body.box(x,-.557,-5.133,.281,.493,3.211,beam);
  body.tube([x,-1.793,-2.893],[x,-.552,-6.158],.077,.104,beam,9)
 }
 // Two thin wraps protect the edge of the willow mat.
 for(const side of [-1,1]){
  for(let j=0;j<2;j++){
   const x=side*(3.907+j*.072),z=side*(4.182+j*.072);
   body.tube([x,-.01,-3.937],[x,-.013,3.937],.034,.034,j?wood:beam,6);
   body.tube([-3.638,-.009,z],[3.642,-.013,z],.034,.034,j?wood:beam,6)
  }
 }
 W.brushSurface(body,'plank',.791);W.brushSurface(running,'plank',.558)
}
// A spindle in a shallow socket, a breakfast basket, two deep buckets
// and three changing buds. No taller arrangement lives on a puzzle cell.
function ribbons(o){
 const {s,k,deck,flax,core,wood,beam,cool,teal,leaf,light,shift}=o;
 const coral=shift(0xd85e49,0xe56b4e),silk=shift(0xe48865,0xef9d70),blue=shift(0x639cbb,0x6596bd);
 const [x,y,z]=BOBBIN;
 const spindle=deck('花车 · 旋转缎带',false,(n,t,v)=>{
  s.step(t,v);
  n.setPosition(x,y,z);
  n.setRotationFromEuler(0,s.angle*D,0)
 });
 spindle.turned(0,0,0,[[.13,-.537,core],[.627,-.499,core],[.658,-.443,wood],[.662,-.361,wood],[.614,-.332,flax],
  [.504,-.313,coral],[.499,.21,coral],[.508,.258,silk],[.608,.263,core],[.679,.277,beam],[.678,.352,wood],
  [.637,.397,flax],[.519,.423,cool],[.123,.426,teal],[.09,.401,core],[.067,.338,core]],28);
 for(let i=0;i<8;i++){
  const a=T*i/8+.14;
  for(let j=0;j<5;j++){
   const b=a+.122*j,r=.204+.064*j;
   spindle.ball(r*cos(b),.436,r*sin(b),.057,.026,.062,i===0?coral:flax,7,4)
  }
 }
 spindle.ball(0,.411,0,.119,.081,.12,wood,13,8);
 const tray=deck('花车 · 晨间早餐'),shade=deck('花车 · 丝绒下的影子',true);
 tray.turned(x,-.052,z,[[.357,0,beam],[.363,.047,core],[.304,.063,wood],[0,.062,wood]],18);
 shade.fade(x-.133,-.042,z+.072,.951,.783,core,.791);
 const S=deck('花车 · 轻绸',false,(n,t)=>{
  const a=s.reduced?0:t;
  n.setPosition(x-.376,y-.091,z-.194);
  n.setRotationFromEuler(5*sin(.917*a)+6*s.wind,-8+s.sway*6.23-8.3*s.wind,-3*s.wind);
  n.setScale(s.ribbon,.933+.1*s.wind,1)
 });
 S.patch(39,7,(u,v)=>{
  const r=sin(PI*u),rise=.321*sin(7.53*u+.412)*r;
  return [-1.982*u,.084+.225*sin(u*7.723)-.157*u+.16*r+.176*(v-.5)+.032*cos(PI*v),
   .218*cos(9.882*u)+.127*u+.073*rise+.331*(v-.5),tint(v>.92||v<.067?flax:silk,.84+.09*cos(8*u)+.13*v)]
 });
 // Wicker and bread arrive from the counter on the last island.
 const X=-2.496,Z=-5.851;
 const gift=deck('花车 · 蓝结面包篮',false,n=>{
  n.setPosition(X,-.048,Z);n.setScale(.866,.866,.866)
 });
 gift.parcel=true;
 W.breakfast.wicket(gift);
 const mat=deck('花车 · 篮底',true);
 mat.parcel=true;mat.fade(X-.077,-.041,Z+.062,1.108,.733,core,.781);
 for(let j=0;j<3;j++){
  const u=-1.025+j*.85,w=-5.432+.17*cos(j*PI);
  tray.turned(u,-.051,w,[[.211,0,beam],[.241,.157,core],[.289,.41,cool],[.319,.427,teal],[.341,.516,teal],
   [.272,.523,core],[0,.446,core]],15);
  shade.fade(u-.139,-.041,w+.16,.513,.462,core,.61);
  const reply=v=>{
   const b=v?.supply;
   if(!b||j>=b.top)return 0;
   const q=clip((b.progress+.683-.137*j)/1.29);
   return sin(PI*q)*sin(q*4.67)
  };
  const green=deck('花车 · 蓝铃 '+j,false,(n,t,v)=>{
   const call=reply(v);
   const open=k===2||k===4?j<s.lit?(s.reduced?1:ease(0,.676,t-s.at[j])):0:k===1?s.clean:s.gathered;
   const reach=k===2||k===4?.17+.83*open:.679+.321*open;
   n.setPosition(u,.447,w);
   n.setScale(.57+reach*.43,.389+.671*reach,.57+reach*.43);
   n.setRotationFromEuler(-4+3.2*s.sway,12.66*j,7.712*cos(2.28*j)+s.sway*6.9-9.835*s.wind+19.1*call)
  });
  green.tube([0,-.068,0],[0,.746,0],.033,.023,leaf,7);
  for(let h=0;h<4;h++)spray(green,0,.176*h,0,.352+.124*sin(j+h),j+h*2.41,.195+.117*h,h%2?leaf:light,-.611);
  const bell=deck('花车 · 花苞 '+j,false,(n,t,v)=>{
   const ready=(k===2||k===4)?j<s.lit:1;
   const a=ready?(s.reduced?1:ease(.032,.589,t-s.at[j])):0;
   const f=.27+.73*a+.121*sin(PI*a)+.241*abs(reply(v));
   n.setPosition(...green.tip);n.setScale(f,.761+.239*a,f);
   n.setRotationFromEuler(-6-5.18*s.wind,8*s.sway+7.422*j,1.873*s.sway)
  });
  green.tip=[u,1.21,w];
  (s.blossoms??=[])[j]=green.tip;
  const sprout=green.animate;
  green.animate=(n,t,v)=>{
   sprout(n,t,v);
   // Reuse the node quaternion for the stem end, including its lean.
   const q=n.rotation,h=.743*n.scale.y;
   green.tip[0]=u+2*(q.x*q.y-q.z*q.w)*h;
   green.tip[1]=.447+(1-2*(q.x*q.x+q.z*q.z))*h;
   green.tip[2]=w+2*(q.y*q.z+q.x*q.w)*h
  };
  flower(bell,0,0,0,.388,j===1?flax:blue,0xffb643,.312*j,.864,6);
 }
 const blooms=deck('花车 · 两只长花桶');
 for(let i=0;i<2;i++){
  const sx=i?1:-1,u=sx*4.268,w=-.179;
  blooms.tube([sx*3.487,-.558,w],[u,-1.323,w],.073,.081,beam,8);
  blooms.turned(u,-1.493,w,[[.417,0,core],[.539,.144,cool],[.612,1.241,cool],[.671,1.278,teal],[.667,1.411,flax],
   [.541,1.426,cool],[0,1.23,core]],19);
  const haul=deck('花车 · 送达花束 '+i,false,(n,t)=>{
   const active=k===4?s.delivered>i:k===3?i===0&&s.delivered:k===1?s.clean>.783:s.gathered>.676;
   if(k<3&&!active)s.by[i]=-20;
   if(k<3&&active&&s.by[i]<0)s.by[i]=t;
   const amount=active?(s.reduced?1:ease(0,.589,t-s.by[i])):0;
   const r=.363+.637*amount;
   n.setPosition(u,-.291,w);n.setScale(.712+.288*r,.653+.347*r,.717+.283*r);
   n.setRotationFromEuler(-1+s.sway*2,0,-sx*(21.216+5*s.sway+2.71*s.wind))
  });
  for(let j=0;j<9;j++){
   const a=2.39996*j,b=.343+.234*sin(1.48*j+.37),h=.712+.353*sin(.162+1.961*j+2.297*i);
   const x=b*cos(a),z=b*sin(a);
   haul.tube([x*.417,-.113,z*.448],[x,h,z],.024,.018,leaf,5);
   spray(haul,x*.771,h*.692,z*.793,.476,a,.371,j%3?leaf:light,.682);
   flower(haul,x,h,z,.248,j%3?flax:coral,0xffb136,a,.795+.514*cos(a),j%2?5:7)
  }
 }
 // The flowers at the back of the cart are a low swag, clear of all
 // five tool sockets on narrow as well as long screens.
 const swag=deck('花车 · 小雏菊与青枝');
 for(let j=0;j<26;j++){
  const a=-3.309+j*.263,b=-.677+.213*cos(a*1.938),c=4.316;
  swag.tube([a,b,c],[a+.27,-.677+.213*cos((a+.27)*1.938),c],.043,.039,leaf,5);
  spray(swag,a,b,c,.386,1.571+.783*sin(j*2.363),.818*cos(j*3.144),j%2?leaf:light,.369);
  if(j%3===1)flower(swag,a,b,c+.178,.235,j===13?coral:flax,0xffb449,.593*j,1.38,7)
 }
 for(const x0 of [-3.344,-1.272,1.268,3.345])swag.tube([x0,-.271,3.928],[x0,-.734,4.321],.031,.031,beam,6)
}
// The cut flowers are a single part of the float after the last match.
// Three sizes of open heads, all held by the same low willow trug.
// Never create extra collectibles or wait for a second scoring event.
function parcel(o){
 const {s,k,deck,shift,leaf,light,core}=o;
 const ivory=shift(0xffedbe,0xfff7de),yellow=shift(0xf8a237,0xffb434);
 const corn=shift(0x48849a,0x538db2),sky=shift(0x74acbf,0x81b8ce);
 const coral=shift(0xca603f,0xde6649);
 const moss=shift(0x325d40,0x32745e);
 const curl=(start,end,flower=false)=>(n,t)=>{
  const a=s.exitAt<0?0:s.reduced?1:ease(start,end,t-s.exitAt);
  n.active=a>.0001;
  if(!n.active)return;
  const u=flower?.33+.67*a:a;
  const size=u+.055*sin(PI*a);
  n.setPosition(.186,.021+(flower?1.073*(1-a):0),.313);
  n.setRotationFromEuler(0,7.21,0);
  n.setScale(size,a,size)
 };
 const base=deck('花车 · 编好的花篮',false,curl(0,.639));
 basket(base,0,0,0,2.18,0xb06b3c,0x783d2d,0xebb572,false);
 base.ball(0,1.147,0,1.855,.589,1.171,moss,21,8);
 const shadow=deck('花篮 · 席面上的细影',true,curl(0,.639));
 shadow.fade(-.135,0,.191,2.894,1.978,core,.578,24);
 shadow.fade(0,.008,.028,1.922,1.307,core,.742,21);
 for(let j=0;j<24;j++){
  const a=j*2.39996,d=.851+.136*sin(1.731*j);
  const h=1.721+.084*sin(a*2.17);
  const x=1.653*d*cos(a),z=1.05*d*sin(a);
  base.tube([x*.64,.756,z*.654],[x,h,z],.069,.052,moss,6);
  spray(base,x,h,z,.937+.149*cos(2*a),a+.372*sin(a*4),.185+.395*sin(j*1.939),j%3===0?light:leaf,.677);
  spray(base,x,h+.037,z,.697,a-.563,.434,tint(leaf,.926+.243*d),-.428)
 }
 // A ribbon in the same apricot silk as the reel, bound at the lip.
 for(const side of [-1,1]){
  base.patch(21,4,(u,v)=>{
   const f=(v-.5)*.291,a=T*u;
   return [.211+side*(.409-.393*cos(a)+.164*f),1.234+.216*sin(a)+f*(.41+.51*sin(a)),
    1.663+.137*sin(a)+.163*f-.057*cos(a),tint(coral,.918+.107*sin(a)+.171*v)]
  });
  base.patch(13,4,(u,v)=>{
   const t=u*(.821+.097*side),w=.233*(v-.5);
   return [.182+.519*t*side+w,1.258-t+.111*side*w,1.639+.129*sin(t*4)+.042*sin(v*PI),
    tint(coral,.733+.197*sin(u*3.71)+.252*v)]
  })
 }
 base.ball(.21,1.266,1.738,.221,.159,.143,0xf29060,10,5);
 const stems=[deck('花车 · 铺底的雏菊',false,curl(.285,.923,true)),
  deck('花车 · 枝上的蓝铃',false,curl(.418,1.17,true))];
 if(k===4){
  // The dispatch posy rests on a hollow willow neck, clear of the
  // garland. The same bundle can be lifted through the two forks.
  base.turned(0,1.475,0,[[.111,0,moss],[.083,.977,0x865137],[.102,1.056,0xb97944],
   [.181,1.135,0xdfaa68],[.212,1.238,0xcb8954],[.221,1.238,0xeec77d],[.221,1.278,0xeec77d],
   [.173,1.278,0x91603a],[.123,1.146,0x65402c],[.021,1.141,moss]],16);
  const at=curl(.285,.923,true);
  const head=deck('花车 · 送上山的雏菊',false,(n,t)=>{
   at(n,t);
   n.active=n.active&&!s.posyLift;
   if(n.active){
    const u=s.reduced?1:ease(.285,.923,t-s.exitAt),r=.33+.67*u;
    n.setPosition(.186,2.774+.624*(1-u),.313);
    n.setRotationFromEuler(0,0,0);n.setScale(r,r,r)
   }
  });
  mount(head,W.bridgeCargo(true),0,0,0,1)
 }
 for(let j=k===4?1:0;j<13;j++){
  const a=j*2.39996+.182,r=sqrt(j/12),x=1.872*r*cos(a),z=1.316*r*sin(a);
  const y=(k===4?2.133-.321*r*r:2.826-.965*r*r)+.069*cos(a*3);
  const g=stems[j%2],size=(k===4?.461:.641)-.087*r+.063*cos(a);
  const c=j===0?ivory:(j===6||j===11)?coral:
   (j%3===1||j===9)?(k===4&&j%2?corn:sky):ivory;
  g.tube([x*.76,1.131,z*.783],[x,y,z],.047,.033,moss,6);
  flower(g,x,y,z,size,c,yellow,.648*j,.647+.537*sin(a)*r,c===ivory?8:5)
 }
}
const lip=l=>-8.721+.424*sin(.791*l)+.213*cos(1.384*l)+.433*sin(.233*l);
const shoulder=l=>5.286+.159*sin(l*.882)+.193*cos(.523*l);
const hill=(d,l)=>{
 const f=max(0,d-shoulder(l)),r=ease(4.353,6.87,abs(d));
 const m=.067*sin(.719*d+.29*l)+.093*cos(1.384*l+.173*d)+.064*value(.47*d,.171*l);
 if(d<0)return ROAD+r*(m-.26*ease(-6.686,lip(l),d));
 const base=f*(.47+.17*sin(l*.21));
 const crest=ease(7.11,11.354,d)*ease(32.07,17,l);
 return ROAD+r*m+lerp(base,1.788,crest)+max(0,d-17)*(.679+.214*cos(l*.314))
};
const verge=(d,l,up=0)=>at(d,hill(d,l)+up,l);
function drive(o){
 const {part,shift,flax,shade,leaf,light,core,cool,beam,wood}=o;
 const pebble=part('海崖 · 旧石路'),hedge=part('苔与百里香'),cliff=part('海蚀崖 · 三层石灰岩'),shelf=part('潮边 · 湿石');
 const N=210,start=-38,end=64,R0=random(8712);
 const jade=shift(0x839d69,0x95b766),chalk=shift(0xdab390,0xe8c894),land=shift(0x83a165,0x8cb960);
 const patina=shift(0x806356,0x947352),basalt=shift(0x455268,0x42636b);
 // A single level lane. Keep the rolling arc flat, then let herb
 // roots and thin slivers of beach rock interrupt the two margins.
 const lanes=[-1,-.951,-.894,-.816,-.724,-.674,-.63,-.584,-.546,-.43,-.34,-.21,-.07,0,.069,.17,.281,.391,.479,.566,.615,.649,.69,.732,.784,.854,.92,1];
 pebble.patch(lanes.length-1,N,(u,v,i)=>{
  const l=lerp(start,end,v),a=lanes[i],f=sin(l*.267);
  const d=a*7.282+.169*f*ease(.517,.927,abs(a));
  const A=value(l*.44,d*.39),B=value(d*2.817,l*1.916);
  const bend=ease(2.263,3.876,abs(d))*(1-ease(3.952,4.938,abs(d)));
  const soft=clip(.318+.42*A+.157*B+.041*cos(l*2.811)-bend*.133);
  const rock=tint(mix(chalk,flax,soft),.897+.064*A+.022*f-.039*bend);
  const grass=tint(mix(land,jade,B),.881+.154*A+.111*B);
  const edge=ease(4.433,5.271,abs(d)+.392*B+.111*sin(.477*l));
  return [...verge(d,l),mix(rock,grass,edge)]
 });
 // The joint vertices at the edge are taken from the same lane.
 for(const side of [-1,1])hedge.patch(side<0?3:35,N,(u,v)=>{
  const l=lerp(start,end,v),inset=side*7.282+.169*sin(l*.267);
  const d=lerp(inset,side===-1?lip(l):27.818,u);
  const A=value(.184*d,.226*l),B=value(d*.633,l*.789);
  const pasture=mix(leaf,jade,.131+.681*A+.16*B);
  const w=(.885+.177*B+.071*A)*(.912+.086*sin(d*.591-.17*l));
  const f=value(l*.44,d*.39),m=value(d*2.817,l*1.916);
  const join=tint(mix(land,jade,m),.881+.154*f+.111*m);
  return [...verge(d,l),mix(join,tint(pasture,w),ease(0,.19,u))]
 });
 const strata=[[0,0,0xaebb6b],[.144,.068,0x93865a],[.283,.183,0xbe9966],[.547,.285,0xe0b175],
  [.841,.294,0xcf9864],[1.156,.219,0xab764c],[1.336,.337,0xa97b59],[1.48,.418,0xca9863],
  [2.223,.788,0xbe8d67],[3.112,.813,0x9b7760],[3.499,.586,0x7f695f],[4.018,.858,0x967867],
  [5.442,1.351,0x776258],[6.29,1.081,0x5b5451],[7.26,1.596,basalt],[8.973,2.334,cool]];
 cliff.patch(N,strata.length-1,(u,v,i,j)=>{
  const l=lerp(start,end,u),b=lip(l),[dy,relief,c]=strata[j];
  const f=value(l*.47,v*1.744),lump=.614+.851*f;
  const d=b-relief*lump;
  const y=hill(b,l)-dy+.44*sin(.531*l+v)*sin(PI*v);
  return [...at(d,y,l),tint(mix(c,patina,.276),.746+.271*f+.077*cos(l*1.367))]
 });
 o.wet=[];
 for(let i=0;i<71;i++){
  const l=start+R0()*(end-start),r=.661+R0()*1.532;
  const d=lip(l)-1.045-R0()**2*4.29,h=SEA-.122;
  const [x,y,z]=at(d,h,l),ry=.37+.74*R0(),rz=r*(.641+.273*R0());
  o.wet.push([x,z,r,rz]);shelf.ball(x,y,z,r,ry,rz,mix(basalt,patina,R0()*.652),8,4)
 }
 W.brushSurface(cliff,'stone',.553);W.brushSurface(pebble,'stone',.364);W.brushSurface(hedge,'felt',.353);
 // The tiny limestone flakes stop before the two iron wheel tracks.
 const grit=part('路面 · 细石与压痕');
 for(let j=0;j<493;j++){
  const l=R0()*53-15,d=(R0()-.5)*9.202;
  if(abs(abs(d)-AX)<.62||abs(d)>4.309)continue;
  const a=.042+.152*R0(),b=.047+.097*R0(),h=ROAD+.004+.007*R0();
  const color=tint(mix(chalk,flax,R0()),.761+.217*R0());
  grit.panel(at(d-a,h,l),at(d+.003,h,l+.613*b),at(d+a*.651,h,l),at(d-.024,h,l-b),color)
 }
 // Block seams vary slightly, but each course is seated on the one
 // below. The parapet bends with the approach to the viaduct.
 const wall=part('海侧 · 拱桥石矮墙'),foot=part('墙脚下的冷影',true);
 const stone=shift(0xc29265,0xe2b57b),white=shift(0xffdb9c,0xffebbd);
 const block=(l,d,y,w,h,b,c)=>{
  const a=l/R,spot=at(d,y,l);
  wall.box(...spot,b,h,w,c,-a)
 };
 for(let j=-19;j<30;j++){
  const l=j*1.762;
  if((j>=7&&j<=8)||j===14||j===15)continue;
  const d=-5.872,scale=1-d/R,w=1.762*scale;
  const A=ROAD+.272+.067*cos(l*.733),c=mix(stone,white,.242+R0()*.458);
  block(l,d,A,w+.053,.807,.783,tint(c,.793));
  block(l-.474,d,ROAD+.769,w*.464,.431,.742,tint(c,.873));
  block(l+.397,d,ROAD+.769,w*.532,.431,.738,tint(c,.939));
  block(l,d,ROAD+1.037,w-.025,.164,.911,c);
  if(j%4===1){
   block(l,d,ROAD+.66,.813,1.573,.886,stone);
   block(l,d,ROAD+1.434,.932,.223,.997,white)
  }
  foot.fade(...verge(d,l,.027),1.187,1.664,core,.418,11)
 }
 W.brushSurface(wall,'stone',.567)
}
const END=10.472,BANK=-33.921,SPAN=6.888,N=8;
function ocean(o){
 const {s,part,sun,shift,flax,sea,haze,mist,light}=o;
 const lamp=[-23.85,5.698+7.749*sun,-57.6,2.946];
 s.sea=SEA;s.openSea={sun:lamp,bank:[R,0,R,-1]};
 s.disturbance={x:0,z:0,t:-15};
 const cloud=part('风向 · 远云'),sunrise=part('海天 · 离岸的太阳',true);
 const day=shift(0xffdf9b,0xffefb9);
 const [sx,sy,sz,r]=lamp;
 sunrise.ball(sx,sy,sz,r,r,r,(x,y,z)=>tint(mix(day,0xfffaec,.39+.36*y),1,.954),26,13);
 sunrise.patch(28,7,(u,v)=>[sx+v*14.731*cos(T*u),sy+v*14.731*sin(T*u),sz+3.2,
  tint(day,1,(1-smooth(v))**2*(.661-.228*sun))]);
 // Far banks of cumulus sit well behind the towers and
 // in front of the upper vapour. Break up the horizon with low,
 // sunlit scallops and leave space around the crest of the bridge.
 const R0=random(4177);
 const ice=shift(0xffe9d5,0xfffff4),lower=shift(0xb5bacc,0x99c3de);
 for(const [x,y,z,w] of [[-42,13.23,-31,6.448],[-6,12.928,-55,5.46],[23,14,-48,8.131],[39,7.33,-33,6.35],[-39,12,27,3.68]]){
  for(let j=0;j<8;j++){
   const u=j/7,b=.28+.642*sin(PI*u),t=R0();
   cloud.ball(x+(u-.5)*3.61*w,y+w*.36*t,z+w*(t-.5),w*b*(.682+.523*t),w*b*(.431+.394*t),w*b*.673,
    (a,b,c,l)=>mix(lower,ice,smooth(.324+.53*b-.104*a+.321*l+.201*value(2*a+4*x,b*4.04))),14,8)
  }
 }
 const streamer=part('桥外 · 薄云',true);
 for(const [x,y,z,r,h] of [[-27.3,8.46,-51.82,10.43,.384],[-15.04,9.33,-54.91,6.49,.284],
  [-12.65,6.397,-54.16,13.23,.764],[1.5,7.419,-46.15,5.81,.212],[-43.1,5.719,-32.69,13.396,.398]]){
  streamer.patch(41,4,(u,v)=>{
   const dx=(2*u-1),a=sin(PI*u),lift=.185*cos(5.45*u)+.084*sin(u*12.617);
   const f=.27+.791*value(x+u*8.67,y)+.309*value(x+22.4*u,y);
   const c=mix(shift(0xffd6b7,0xc9ebec),ice,.21+.71*v);
   return [x+dx*r,y+lift+h*a*f*(v*1.71-.464),z+.336*cos(u*3.268),
    tint(c,1,a*(.244+.193*f)*sin(v*PI)**.47)]
  })
 }
 // Staggered island shoulders. Compute broad sky and sun values on
 // each slope in world space. Keep the distant rock pale and legible
 // through the arches. The upper surface closes at a single summit.
 const hazeBank=part('桥外 · 青山与古海岸');
 const early=shift(0xf9d5af,0xffefca),blue=shift(0x597492,0x4c8392);
 for(const [x,z,r,h,lit] of [[-61.941,-8.046,13.286,4.451,.47],
  [-46.091,-49.938,12.072,10.394,.442],[-29.34,-59.16,20.327,10.41,.549],[-3.466,-61.36,22.41,13.371,.627],
  [29.25,-47.26,17.943,17.47,.463],[-61.649,24.62,13.226,6.441,.593],
  [-17.84,-46.983,13.481,7.116,.29]]){
  const green=mix(0x32677a,mix(haze,0x7cafa5,.61),lit);
  hazeBank.patch(46,12,(u,v)=>{
   const a=T*u,t=v*PI/2,m=cos(t)*(1+.092*cos(5*a+.42)+.139*sin(2*a));
   const X=x+r*m*cos(a),Z=z+r*.631*m*sin(a);
   const f=.40*X+.138*Z,b=.611*X-.237*Z;
   const slope=.921+.153*sin(f)+.152*(value(.253*X,.168*Z)-.5)+.081*sin(b);
   const y=SEA-1.512+h*sin(t)*slope;
   const dx=h*(.0612*cos(f)+.04949*cos(b))*sin(t)-.75*m*cos(a);
   const dz=h*(.0211*cos(f)-.01919*cos(b))*sin(t)-.98*m*sin(a);
   const facing=clip((.463+.278*dx+.629*dz)/hypot(dx,dz,1));
   const wing=smooth((facing-.172)*1.418)*(.27+.73*sin(t));
   const cool=mix(blue,green,.732);
   const warm=mix(mix(green,light,.322),early,.304);
   const ridge=mix(cool,warm,.129+.686*wing);
   const distance=.066+.326*lit+.41*(1-smooth((y-SEA)/6.34));
   const atmospheric=mix(ridge,mix(mist,0x97d1de,.48),distance);
   return [X,y,Z,tint(atmospheric,.914+.12*value(.367*X,.18*Z)+.082*wing)]
  })
 }
 const water=part('花节 · 桥下潮水');
 water.cove='water';
 // Find the signed distance to submerged rock and bridge feet in world
 // space once. The fragment shader follows this shore at every angle.
 const gap=(x,z)=>{
  const dx=R-x,a=atan2(-z,dx),l=R*a,d=R-hypot(dx,z);
  let q=12;
  if(l>=-38&&l<=64){
   const lump=.614+.851*value(l*.47,.934*1.744);
   q=lip(l)-1.62*lump-d
  }
  if(abs(z-BANK)<9&&x<END+5&&x>END-SPAN*N-7){
   const u=(END-x)/SPAN,b=clip(Math.round(u),0,N),h=SPAN*abs(u-b);
   q=min(q,hypot(max(0,h-.866),max(0,abs(z-BANK)-1.48))-.227)
  }
  for(const [X,Z,w,f] of o.wet){
   if(abs(x-X)>6||abs(z-Z)>6)continue;
   const d=hypot((x-X)/w,(z-Z)/f);
   q=min(q,(d-1)*min(w,f))
  }
  return q
 };
 const stretched=(u,a,b,r)=>a+r*u+(b-r)*u*u*u;
 water.patch(101,92,(u,v)=>{
  const x=stretched(2*u-1,-10.77,95,28.39),z=stretched(2*v-1,-18.322,116,30.687);
  const d=gap(x,z),h=1-.536*exp(-.336*(z-BANK-1.72)**2)*ease(14,10,x)*ease(-43,-36,x);
  return [x,SEA,z,[clip((d+1.6)/12),value(x*.238,z*.187),h*(.576+.424*ease(.395,4.52,d)),1]]
 })
}
// The viaduct has a continuous soffit. There is open air and sea
// through every arch, all the way to the mountains.
function viaduct(o){
 const {part,shift,core,wood,light,leaf}=o;
 const g=part('远方 · 拱桥'),q=part('桥下 · 拱腹与分水石');
 const stone=shift(0xae9180,0xb8aa8a),ivory=shift(0xdbb589,0xf3d4a1),deep=shift(0x6d6b6e,0x776c60);
 const y=-4.711,h=-.689,z=BANK,r=SPAN*.411,f=1.198;
 for(let i=0;i<=N;i++){
  const x=END-i*SPAN;
  g.box(x,SEA+(y-SEA)*.5-.291,z,1.219,y-SEA+.778,2.448,stone);
  g.box(x,SEA+.368,z,1.973,1.924,2.934,deep);
  g.box(x,SEA+1.398,z,2.033,.333,3.133,stone);
  g.box(x,y-.332,z,1.447,.253,2.69,ivory);
  if(i===N)continue;
  const center=x-SPAN*.5;
  // Keystone faces, inner barrel and a stone course on each spandrel.
  q.patch(26,4,(u,v)=>{
   const a=PI*u;
   return [center+r*cos(a),y+3.12*sin(a),z+(2*v-1)*f,
    tint(deep,.562+.353*abs(2*v-1)+.06*cos(a))]
  });
  for(const sign of [-1,1]){
   const Z=z+sign*f;
   g.patch(26,3,(u,v)=>{
    const a=PI*u;
    return [center+r*cos(a),lerp(y+3.12*sin(a),h,v),Z,tint(stone,.817+.211*v+.05*cos(a))]
   });
   for(const side of [-1,1])g.panel([center+side*r,y,Z],[center+side*SPAN*.5,y,Z],
    [center+side*SPAN*.5,h,Z],[center+side*r,h,Z],tint(stone,.791),stone);
   g.patch(24,2,(u,v)=>{
    const a=PI*u;
    return [center+(r+.288*v)*cos(a),y+(3.12+.316*v)*sin(a),Z+.086*sign,
     mix(ivory,stone,.167+.243*cos(a)*cos(a))]
   })
  }
  g.box(center,h,z,SPAN+.012,.371,2.981,ivory);
  g.box(center,h+.313,z,SPAN+.016,.416,2.697,stone);
  for(const sign of [-1,1])g.box(center,h+.63,z+sign*1.174,SPAN,.269,.283,ivory)
 }
 W.brushSurface(g,'stone',.532)
}
function hamlet(o){
 const {part,flax,shade,wood,beam,core,leaf,light,cool,teal,chalk,shift}=o;
 const terracotta=shift(0xa7543f,0xc86644),trim=shift(0xbb7052,0xd57b54),eave=shift(0x773e33,0x95472f);
 const village=part('山坡 · 送花人的家'),distant=part('彼岸 · 有红屋顶的小镇');
 const R0=random(2584);
 // Local +Z looks out to sea. The right branch of the lane rises
 // under the garden, so the basement continues below the front step.
 function cottage(dest,x,y,z,ch,angle,mood){
  const g=new Shape();
  g.box(0,1.619,0,5.121,4.732,3.753,flax);
  g.box(0,.088,0,5.229,.368,3.825,chalk);
  for(const s of [-1,1]){
   g.panel([s*2.56,3.977,-1.876],[s*2.56,5.331,0],[s*2.56,5.331,.002],[s*2.56,3.977,1.876],
    tint(flax,s===1?.648:.788));
   g.tube([s*2.487,4.441,0],[s*2.613,4.441,0],.223,.219,cool,12);
   g.ball(s*2.6,4.441,0,.037,.156,.156,core,10,7);
   const a=s*2.211;
   g.panel([-2.843,5.37,0],[-2.843,3.953,a],[2.843,3.953,a],[2.843,5.37,0],
    tint(trim,s===1?.873:1.141),tint(terracotta,s===1?.94:1.13));
   g.panel([-2.843,3.953,a],[-2.843,3.743,a],[2.843,3.743,a],[2.843,3.953,a],eave);
   for(const q of [-1,1]){
    g.panel([q*2.84,5.37,0],[q*2.84,3.953,a],[q*2.84,3.747,a],[q*2.84,5.221,0],eave);
    g.box(2.621*q,3.718,s*1.768,.411,.214,.227,beam)
   }
   if(!mood)for(let j=-12;j<=12;j++){
    g.tube([j*.225,5.347,0],[j*.225,3.942,a],.067,.082,j%4?terracotta:trim,6)
   }
   for(let i=0;i<2;i++){
    const X=1.657*s,v=1.364+1.394*i;
    g.box(X,v,1.915,.933,1.242,.147,cool);
    g.box(X,v,1.977,.791,1.016,.154,0x344451);
    if(!mood){
     g.box(X,v,2.056,.048,1.046,.081,wood);
     g.box(X,v-.084,2.056,.817,.044,.081,wood)
    }
    for(const b of [-1,1])g.box(X+.647*b,v,1.961,.34,1.116,.171,teal,-b*.323);
    g.box(X,v-.621,1.98,1.219,.14,.331,chalk);
    if(i&&!mood){
     g.box(X,v-.581,2.171,1.126,.274,.339,beam);
     for(let j=-1;j<2;j++){
      g.ball(X+.377*j,v-.438,2.295,.242,.171,.222,leaf,7,4);
      flower(g,X+.38*j,v-.339,2.491,.172,j?flax:0xff9578,0xeabc42,.63*j,1.178,5)
     }
    }
   }
  }
  g.tube([-2.926,5.364,0],[2.926,5.364,0],.146,.146,trim,10);
  g.box(-1.531,4.996,-.784,.636,1.986,.652,flax);
  g.box(-1.531,5.98,-.784,.862,.237,.889,eave);
  g.box(.137,1.412,1.977,1.344,2.926,.226,chalk);
  g.box(.127,1.259,2.084,1.119,2.518,.268,cool);
  g.box(.127,1.784,2.252,.918,.829,.119,teal);
  g.ball(.502,1.062,2.249,.081,.085,.063,wood,9,6);
  g.box(.167,2.961,2.124,1.762,.207,.891,terracotta);
  g.box(.183,-.112,2.281,1.624,.405,.982,wood);
  g.box(.183,-.362,2.711,1.799,.424,.847,chalk);
  mount(dest,g,x,y,z,ch,angle)
 }
 for(const [d,l,c]of [[15.913,6.897,1.137],[14.053,18.274,.947],[14.281,31.533,1.106],[19.723,-5.497,.899]]){
  cottage(village,...verge(d,l,.026),c,-PI*.5-l/R,0)
 }
 W.brushSurface(village,'felt',.39);
 // The final arch is tied to an abutment with a foundation, not a
 // patch of sky. The far village sits above it on the same knoll.
 for(const side of [-1,1]){
  const far=side<0,X=far?END-SPAN*N:END;
  const pier=far?-1.183:-1.682;
  const width=far?10.852:6.24;
  const rock=shift(0x88736d,0x8b8e75),lime=shift(0xbf9880,0xcbb18c);
  const ranges=[[1.12,SEA-1.248,rock],[1.03,SEA+.501,0x637076],[.966,SEA+1.971,rock],
   [.982,pier-3.47,lime],[.858,pier-.364,rock],[.818,pier-.19,leaf],[.794,pier,light],[.646,pier+.249,leaf],[0,pier+.321,light]];
  distant.patch(39,ranges.length-1,(u,v,i,j)=>{
   const [r,h,c]=ranges[j],a=T*u;
   const f=1+.063*cos(8*a+.27)+.072*sin(3*a+.55*v);
   return [X+side*width*.742+width*r*f*cos(a),
    h+.4234*sin(4.93*a+.517)*sin(PI*v),
    BANK+width*.739*r*f*sin(a),tint(c,.847+.126*sin(a)-.082*cos(a)+.059*sin(a*9.571))]
  });
  distant.box(X+side*1.777,-4.811,BANK,3.73,8.865,3.986,lime);
  distant.box(X+side*1.766,-.631,BANK,3.843,.643,4.173,flax);
  if(far){
   for(const [x,z,k]of [[-4.203,-2.463,.73],[-10.387,-2.97,.991],[-8.211,1.96,.615],[-12.32,1.03,.56]]){
    cottage(distant,X+x,pier+.352,BANK+z,k,.183+R0()*.751,1)
   }
  }else cottage(distant,X+3.975,pier+.26,BANK+.166,.791,-.711,1)
 }
 W.brushSurface(distant,'stone',.377);
 const trees=part('坡地 · 柏树与月桂');
 function cypress(x,y,z,r){
  trees.tube([x,y-.41,z],[x,y+1.404*r,z],.179*r,.109*r,beam,8);
  const top=shift(0x618957,0x81a351),base=shift(0x295552,0x24735c);
  trees.patch(11,13,(u,v)=>{
   const a=u*T;
   const w=r*.838*pow(max(0,sin(pow(v,.613)*PI)),.693)*(.926+.16*sin(a*5+.122)+.137*R0());
   const g=smooth(.14+.24*sin(a)+.66*v-.217*cos(a)+.13*sin(v*23+a));
   return [x+w*cos(a)+r*.17*v*v,y+r*(.514+5.252*v),z+w*.866*sin(a),mix(base,top,g)]
  })
 }
 for(const [d,l,w] of [[12.691,-4.371,.967],[13.53,-1.86,.743],[10.516,12.369,.846],[9.817,14.625,1.34],[11.423,22.581,1.162],
  [12.451,24.774,1.627],[10.797,28.672,.739],[7.776,35.32,1.184],[9.417,36.974,1.594],[14.67,43.78,1.151]])cypress(...verge(d,l,-.25),w);
 for(const dx of [-4.192,-7.042,-13.154])cypress(END-SPAN*N+dx,-.971,BANK+1.984,.823+R0()*.548);
 for(const dx of [2.35,5.527])cypress(END+dx,-1.424,BANK-2.149,.713+R0()*.288);
 const orange=part('海风 · 橘树');
 for(const [d,l,r]of [[8.12,16.456,.956],[8.685,24.191,.829],[13.843,-.832,.842],[-6.713,18.334,.671]]){
  const [x,y,z]=verge(d,l);
  orange.tube([x,y-.286,z],[x+.155,y+2.849*r,z],.196*r,.114*r,core,10);
  for(let i=0;i<7;i++){
   const a=i*2.39996,ri=(i+1)/7*r*1.478;
   const X=x+.119+ri*cos(a),Z=z+ri*sin(a),Y=y+3.833*r-ri*.649;
   orange.tube([x+.126,y+1.79*r,z],[X,Y,Z],.079*r,.043*r,beam,7);
   const W=r*(.839+.231*R0());
   orange.ball(X,Y,Z,W*1.24,W,W,
    (dx,dy,dz,n)=>mix(0x2e604b,0x8aaf47,smooth(.016+.811*n+.13*sin(4.173*dx+5.32*dz)+.18*(value(14*dx,12*dz)-.5))),11,7);
   for(let j=0;j<2;j++){
    const phi=R0()*T;orange.ball(X+W*1.114*cos(phi),Y-.396*W,Z+.916*W*sin(phi),.143*r,.142*r,.143*r,0xf1aa43,8,5)
   }
  }
 }
}
// The morning sun reaches the far side of the road first. Use the
// projected crown of each orange tree and the lee of the low stone wall
// for quiet shadows on the verge. The contact areas beneath the tyres
// travel separately with the cart.
function gardens(o){
 const {s,part,flax,wood,shift,shade,leaf,light,sun}=o;
 const R0=random(432465),gold=shift(0xf5a03a,0xffc04a);
 const garden=part('海崖 · 雏菊坡'),brick=part('海崖 · 小阶梯');
 for(let i=0;i<9;i++){
  const d=5.613+i*.529,y=ROAD+.214+i*.191,l=5.67-i*.131;
  const X=at(d,y-.214,l);
  brick.box(...X,.631,.427,1.987,tint(wood,.662+.08*R0()),i*.022-l/R);
  brick.box(X[0],y-.022,X[2],.724,.123,2.063,tint(flax,.867+.08*R0()),i*.022-l/R)
 }
 // Herb drifts grow from the same continuous surface as the lane.
 // Keep the mass very low and build soft shadows into the bare gaps.
 const hue=shift(0x79a464,0x7aaa52);
 for(let i=0;i<97;i++){
  const l=37*R0()-7,side=i%3?1:-1;
  const d=side*(5.276+R0()*(side>0?3.771:2.217));
  if(d>0&&abs(l-5.98)<1.671)continue;
  const a=R0()*T,r=.218+.163*R0(),w=.528+.617*R0();
  for(let j=0;j<6;j++){
   const b=a+2.4*j,col=mix(leaf,hue,.33+.587*R0());
   const u0=d+.48*w*cos(b),v0=l+.426*w*sin(b);
   garden.patch(4,2,(u,v)=>{
    const h=sin(u*PI),reach=.57*u*w,q=h*(v-.5)*.309;
    const U=u0+reach*cos(b)-q*sin(b),V=v0+reach*sin(b)+q*cos(b);
    const lift=r*(.691*h+.491*u)-.086+.04*sin(v*PI);
    return [...verge(U,V,lift),tint(col,.69+.363*u+.113*h*sin(v*PI))]
   })
  }
  for(let j=0;j<3;j++){
   const m=R0()*T,f=.071+.074*R0();
   const [x,y,z]=verge(d+.421*w*cos(m),l+.47*w*sin(m),r*.63+.061*R0());
   const c=i%5===0?gold:flax;
   garden.patch(10,2,(u,v,m)=>{
    const b=T*u+a,t=f*v*((m%2)?.549:1.145);
    return [x+t*cos(b),y+.041*v-.483*t*sin(b),z+.783*t*sin(b),v===0?gold:tint(c,.88+.17*v)]
   })
  }
 }
 const petals=part('花瓣落在弯路',true);
 for(let j=0;j<29;j++){
  const side=j%2?1:-1;
  const x=side*(1.333+R0()*3.166),z=-8.495+(R0()-.5)*4.14;
  const a=R0()*T;
  if(R-hypot(x-R,z)< -4.34)continue;
  const dx=cos(a),dz=sin(a),c=j%9?0xfff4d8:0xf9ae58;
  petals.fade(x-.023,ROAD+.017,z+.064,.176,.132,shade,.597,8);
  petals.patch(7,3,(u,v)=>{
   const p=(u-.46)*.286,f=.092*sin(PI*u)*(2*v-1);
   return [x+p*dx-f*dz,ROAD+.021+.041*u*u+.012*sin(v*PI),z+p*dz+f*dx,tint(c,.941+.074*u)]
  })
 }
 const umbra=part('风从树冠穿过',true);
 for(const [d,l,r] of [[8.12,16.456,.956],[8.685,24.191,.829],[13.843,-.832,.842]]){
  const [X,Y,Z]=verge(d,l);
  for(let i=0;i<57;i++){
   const a=R0()*T,b=R0()**.613*r*2.343,f=.791+R0()*.651;
   const x=X-5.306+1.22*sun+b*cos(a),z=Z+.473+b*sin(a)*.813;
   if(abs(R-hypot(R-x,z))>4.212)continue;
   umbra.fade(x,ROAD+.008,z,f*.736,.552*f,0x505975,.084+.145*R0(),8)
  }
 }
 for(let i=0;i<87;i++){
  const l=-9+.57*i;
  if(l>10&&l<14.3||l>23.4&&l<28)continue;
  umbra.fade(...at(-4.869,ROAD+.019,l),.691,1.242,shade,.127,9)
 }
}
W.locations.flowercart=stage=>{
 const o=morning(stage,false);
 bench(o);motion(o);ribbons(o);parcel(o);if(o.k===4)W.orchardWire(o,false);undercarriage(o);drive(o);hamlet(o);gardens(o);viaduct(o);ocean(o);
 return {parts:o.list.filter(g=>g.indices.length),summer:o.s,
  cells:Array.from({length:49},(_,i)=>[i%7-3,0,floor(i/7)-3]),
  sky:o.shift(0x3086ba,0x197ebc),fog:o.shift(0xabdbdf,0x9ce1ec),skySlope:3.51,sunTint:o.shift(0xffd395,0xffefb7),
  pitch:16.91,aim:.935,yaw:21.41,distance:28.236,playPitch:77.812,scenicFov:q=>49.154+.0197*q}
};
})(window.WindSpace);
