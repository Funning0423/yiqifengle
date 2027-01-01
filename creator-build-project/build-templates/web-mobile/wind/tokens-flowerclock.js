/* Small things from a gardener's pocket. The same six silhouettes
 * go into the carved counters, the sprouts, the album and the field. */
(function(W){
'use strict';
const {mix,tint,glaze,clip,smooth}=W;
const {PI,sin,cos,abs,sqrt,max}=Math,T=2*PI;
const edge=0x664335,ink=0x44303b,pollen=0xf4b032,ivory=0xfff1cf;
const lime=glaze(0x65a53d,0xafcf57,0x27583f,.22);
const thyme=glaze(0x328353,0x84bf68,0x185041,.16);
const milk=glaze(0xfff2d7,0xfffee9,0xbca98c,.16);
const ruby=glaze(0xd43b3c,0xff7962,0x852431,.2);
const sky=glaze(0x276eb4,0x77cde7,0x263a68,.32);
const violet=glaze(0x7556a3,0xb099d4,0x472b6b,.23);
const sun=glaze(0xf0a52a,0xffdb66,0xb45d26,.32);
function bud(g){
 // Three rounded notches cut from one continuous cup, gradually
 // curling inward. The green collar touches the base of the cup.
 g.tube([0,.087,.346],[0,.092,-.157],.031,.029,0x418342,10);
 for(const side of [-1,1])g.patch(14,10,(u,v)=>{
  const a=T*u,h=sin(v*PI)**.82,x=cos(a)*h,y=sin(a)*h;
  return [side*(.312*v+.071*x),.077+.046*y+.024*v,.338-.283*v+.095*x,
   (side>0?lime:thyme)(side*x,y,x)]
 });
 g.patch(40,17,(u,v)=>{
  const a=T*u,c=cos(a),s=sin(a);
  const turn=smooth((v-.81)/.19),h=sqrt(max(0,1-(v-1)**2));
  const x=c*h*(.867+.171*sin(PI*v));
  const tip=.064*cos(PI*c*2.13);
  const z=.14-v*(.451+tip*v*v);
  const d=s*h*(1-turn);
  const dye=ruby(c*h,s*h,(1-2*v)*.547);
  return [.306*x,.173+.154*d,z,tint(dye,.968+tip*2.07*v-.091*turn)]
 });
}
function butterfly(g){
 // Separate pairs of wings meet the body. No painted outline.
 for(const side of [-1,1]){
  for(let l=0;l<2;l++){
   const wide=l?.259:.367,bend=l?.21:-.206;
   g.patch(17,11,(u,v)=>{
    const c=cos(T*u),s=sin(T*u),e=sin(v*PI)**.687;
    const n=.025+wide*v,w=e*c;
    const a=(l?.146:.156)*w;
    const x=side*(n-(l?.055:-.061)*w);
    return [x,.087+.103*v+.067*e*s,.012+bend*v+a,tint(milk(side*(2*v-1),s*e,w),.741+.276*smooth(v*1.48))]
   })
  }
  g.tube([0,.178,-.155],[side*.091,.213,-.344],.014,.009,edge,6);
  g.ball(side*.094,.213,-.344,.022,.018,.022,edge,9,4)
 }
 g.ball(0,.123,.034,.053,.064,.245,sun,14,8);
 g.ball(0,.164,-.161,.061,.072,.065,ink,11,7)
}
function clock(g){
 // A lilac twin-bell clock, permanently showing the time when the
 // letter arrived. No animated countdown competes with the puzzle.
 for(const side of [-1,1]){
  g.tube([side*.14,.123,.148],[side*.211,.094,.345],.034,.039,edge,8);
  g.tube([side*.102,.122,-.095],[side*.223,.112,-.297],.029,.026,edge,8);
  g.patch(15,9,(u,v)=>{
   const a=u*T,s=sin(a)*sin(PI*v),c=cos(a)*sin(PI*v),z=cos(PI*v);
   return [side*(.229+.119*c-.041*z),.127+.076*s,-.264+.071*z+.084*c,violet(side*c,s,z)]
  })
 }
 g.ball(0,.152,.021,.298,.142,.292,violet,26,14);
 g.turned(0,.212,.021,[[.219,0,0x51346c],[.225,.029,0x9778b4],[.207,.06,0xfff7d7],[0,.074,0xfff7d7]],26);
 for(const t of [-.75,.98]){
  const r=t<0?.105:.164;
  g.tube([0,.291,.02],[sin(t)*r,.291,.02-cos(t)*r],.018,.016,ink,10)
 }
 g.ball(0,.298,.02,.028,.016,.028,0xc86f44,10,6)
}
function bee(g){
 // A round, sleepy bee with just two broad stripes, facing left.
 for(const side of [-1,1]){
  g.patch(15,9,(u,v)=>{
   const a=T*u,h=sin(PI*v),x=h*cos(a),y=h*sin(a);
   return [side*.165*v+.118*x,.183+.076*y,-.023-.322*v,milk(x,y,1-2*v)]
  })
 }
 g.patch(16,21,(u,v,i,j)=>{
  const c=cos(T*u),s=sin(T*u),h=sqrt(max(0,1-(2*v-1)**2)),z=.198*c*h;
  const x=2*v-1,y=h*s;
  const body=j===9||j===10||j===15||j===16;
  return [.019+.358*x,.187+.165*y,.074+z,body?tint(ink,1+.26*y):sun(x,y,h*c)]
 });
 g.ball(-.210,.331,.049,.034,.019,.036,ink,10,6);
 g.ball(-.222,.344,.032,.011,.008,.01,ivory,7,4);
 g.tube([-.256,.177,-.031],[-.363,.186,-.104],.017,.012,ink,6);
 g.ball(-.365,.187,-.103,.029,.028,.026,ink,9,6)
}
function spade(g){
 // Forged blue scoop, concave on top with the wood passing through
 // its ferrule. The diagonal avoids the upright stem of the tulip.
 const angle=-.53,c=cos(angle),s=sin(angle);
 const p=(x,y,z)=>[c*x+s*z,y,c*z-s*x];
 g.tube(p(0,.128,-.073),p(0,.117,.344),.051,.075,0xc48048,14);
 g.ball(...p(0,.197,.39),.028,.011,.028,ink,11,5);
 g.ball(...p(0,.118,.388),.082,.077,.082,0xb27241,13,7);
 g.tube(p(0,.119,.047),p(0,.119,.186),.061,.068,0x235a83,13);
 g.tube(p(0,.119,.174),p(0,.119,.211),.069,.071,pollen,13);
 g.patch(34,17,(u,v)=>{
  const a=T*u,x=cos(a),y=sin(a);
  const w=(.82+.18*v)*(1-smooth((v-.66)/.34))**.671*smooth(v/.142)**.46,f=w*x;
  const z=.049-v*.503-abs(x)*.021*(1-v)-.062*v*v*(1-f*f);
  return [...p(.247*f,.092+.126*f*f+.039*y*w,z),tint(sky(x*.42,y,-.63+.91*v),.813+.089*w+.281*f*f)]
 })
}
function clover(g){
 const yaw=.346;
 g.tube([0,.07,0],[.119,.074,.331],.038,.026,0x327148,11);
 for(let i=0;i<3;i++){
  const a=yaw+T*i/3,c=cos(a),s=sin(a);
  for(const side of [-1,1]){
   g.patch(18,11,(u,v)=>{
    const h=sin(PI*v)**.677,x=h*cos(T*u),y=h*sin(T*u);
    const l=.366*v,dx=side*(.114*v+.017)+.123*x;
    const colour=(side===1?lime:thyme)(x*c+s*(2*v-1),y,x*s-c*(2*v-1));
    return [c*dx+s*l,.103+.085*y+.042*v,s*dx-c*l,colour]
   })
  }
 }
 g.ball(0,.139,0,.051,.042,.051,0xeff3a0,12,7)
}
const figures=[bud,butterfly,clock,bee,spade,clover];
W.flowerTools=Object.freeze({bud,bee,butterfly,clover});
W.registerTokens('flowerclock',['红郁金香','小白蝶','紫闹钟','小蜜蜂','蓝花铲','苜蓿叶'],(g,k)=>figures[k](g));
})(window.WindSpace);
