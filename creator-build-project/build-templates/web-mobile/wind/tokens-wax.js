/* Objects from the apiary and the dyer's washing frame. Local axes have
 * the working surface below the object (+y toward the player). The wings
 * hinge from the same two roots on the flying and the resting bee. */
(function(W){
'use strict';
const {sin,cos,max,min,abs,PI,sqrt}=Math,T=2*PI;
const {mix,tint,clip}=W;
// A long spindle's axial coordinate is not a lighting normal. Keep the
// response bounded even at the notched tips of the clothespin and petals.
function glaze(...inks){
 const lit=W.glaze(...inks);
 return (x,y,z)=>{
  const d=1/max(1,Math.hypot(x,y,z));return lit(x*d,y*d,z*d)
 }
}
const cream=glaze(0xfff4db,0xfffffe,0x827392,.16);
const honey=glaze(0xf1a320,0xffe471,0xa74b24,.43);
const tea=glaze(0x553025,0xa15d33,0x271e28,.09);
const sugar=glaze(0xe2fbff,0xfffffa,0x81b3cf,.21);
const green=glaze(0x43944b,0xadd857,0x204937,.12);
const blue=glaze(0x2377b5,0x77cfeb,0x1c3662,.55);
const scarlet=glaze(0xd82734,0xfa6755,0x771d36,.36);
const iris=glaze(0x704c9d,0xb38bd8,0x412557,.16);
const grain=glaze(0xc58241,0xf6c475,0x6f392a,.18);
const ink=0x321e29,dew=0xfffadb,thread=0xe2bc73;
function path(g,f,count,r,col,sides=7){
 let q=f(0);
 for(let i=1;i<=count;i++){
  const p=f(i/count);g.tube(q,p,r,r,col,sides);q=p
 }
}
function bee(g,wings=true){
 g.patch(18,20,(u,v)=>{
  const k=2*v-1,h=sin(PI*v)**.64,x=cos(T*u)*h,y=sin(T*u)*h;
  const w=.208-.045*k;
  return [x*w,.181+.175*y,-.09+.448*v,(v>.35&&v<.51||v>.71&&v<.831?tea:honey)(x,y,k)]
 });
 g.ball(0,.181,-.126,.167,.158,.136,tea,15,10);
 for(const d of [-1,1]){
  const a=[d*.102,.194,-.206],b=[d*.156,.22,-.333];
  g.tube(a,b,.018,.013,ink,6);
  g.ball(...b,.03,.032,.029,ink,7,4);
  g.ball(d*.072,.316,-.181,.024,.021,.023,dew,7,5);
  if(wings)wing(g,d)
 }
}
function wing(g,d,turn=.19){
 g.patch(14,9,(u,v)=>{
  const l=.363*v,w=sin(PI*v)**.58,s=w*sin(T*u),c=w*cos(T*u);
  const a=l-.033*c,b=.057*s;
  return [d*(.065+a*cos(turn)-b*sin(turn)),.285+a*sin(turn)+b*cos(turn),.013-.158*v+.132*c,
    mix(sugar(v*d,s,c),0xfffbcc,.62*(1-v)**3)]
 })
}
function pail(g){
 // One folded rim, dark hollow and a single wooden grip.
 g.patch(24,8,(u,v)=>{
  const a=u*T,x=cos(a),y=sin(a),r=.209+.106*v;
  return [x*r,.142+y*r*.486,.323-.441*v,
   v>.93?cream(x,y,-.1):blue(x,y,-.1)]
 });
 // Rolled enamel foot with a recessed base. The underside faces the
 // viewing camera when the player leans down to see the valley.
 const foot=[[.209,.323,0x2674ae],[.211,.333,0x55aec7],[.198,.343,0x85c6d6],
             [.179,.343,0x357fb2],[.164,.334,0x234979],[0,.334,0x356593]];
 g.patch(24,foot.length-1,(u,v)=>{
  const [r,z,c]=foot[Math.round(v*(foot.length-1))],a=T*u;
  return [r*cos(a),.142+r*.486*sin(a),z,tint(c,.947-.112*cos(a)*r/.21+.15*sin(a)*r/.21)]
 });
 g.ball(0,.14,-.124,.313,.148,.054,cream,22,9);
 g.ball(0,.143,-.152,.266,.109,.056,0x204872,22,8);
 const arch=t=>[-.282*cos(PI*t),.22+.039*sin(PI*t),-.071-.333*sin(PI*t)];
 path(g,arch,14,.019,0x704633);
 g.tube(arch(.37),arch(.63),.043,.043,thread,10)
}
function blossom(g,count=5,c=cream,mid=honey,a=.53){
 for(let i=0;i<count;i++){
  const t=i*T/count+a;
  g.patch(14,12,(u,v)=>{
   const h=sin(PI*v)**.54*(.63+.55*v),x=h*cos(T*u),y=h*sin(T*u);
   const s=x*(count===5?.165:.206),l=.389*v-.038*max(0,1-x*x*5)*v**8;
   return [cos(t)*s+sin(t)*l,.123+.093*y+.089*v*v-sin(PI*v)*.046,sin(t)*s-cos(t)*l,
    mix(c(cos(t)*x,y,-cos(t)*v+sin(t)*x),0xe9922a,.67*(1-v)**2)]
  })
 }
 g.ball(0,.217,0,.112,.09,.112,mid,13,8)
}
function leaf(g){
 const p=(x,y,z)=>[.833*x-.553*z,y,.553*x+.833*z];
 g.patch(24,21,(u,v)=>{
  const a=T*u,w=sin(PI*v)**.71,x=w*cos(a),y=w*sin(a);
  const ribs=.025*sin(PI*8*v-3.4*abs(x));
  return [...p(.271*x*(.75+.5*v),.092+.078*y+.103*abs(x)+.101*(1-v)**3,-.403+.71*v),
    tint(green(.95*x,y,v*2-1),1+ribs+.096*cos(a))]
 });
 path(g,t=>p(0,.101+.077*sin(t*PI)**.71+.101*(1-t)**3,-.403+.71*t),12,.012,0xcde36b,5);
 g.tube(p(0,.088,.287),p(0,.067,.438),.032,.023,0x457238,7)
}
function berry(g){
 for(const d of [-1,1]){
  const z=.103+.071*d;
  g.tube([.049,.184,-.274],[.195*d,.185,z],.018,.025,0x5e7432,9);
  g.ball(.191*d,.193,z,.201,.189,.2,scarlet,22,14);
  g.ball(.191*d-.072,.354,z-.068,.033,.021,.043,dew,10,6)
 }
 g.patch(12,9,(u,v)=>{
  const h=sin(PI*v)**.761;
  return [.079-.316*v,.201+.049*sin(T*u)*h,-.275-.041*v+.093*cos(T*u)*h,
   green(-v,sin(T*u),cos(T*u))]
 })
}
function drop(g){
 // Back light through a bead of syrup, darkening where it is thickest.
 g.patch(36,26,(u,v)=>{
  const w=sin(PI*v)**.54*(.291+1.124*v),x=cos(T*u),y=sin(T*u),z=v*2-1;
  const col=honey(x*w,y*w,z);
  const base=mix(col,0xba490c,.52*clip(y)*sin(v*PI));
  const rim=(1-clip(y))**2;
  const glint=clip(1-((x+.564)**2*19+(v-.474)**2*56))*clip(y*2);
  return [.298*x*w,.229+.221*w*y-.143*(1-v)**4,-.444+.812*v,
    mix(mix(base,0xffec64,rim*.62+.31*v*v),0xfffcd1,glint)]
 })
}
function yarn(g){
 g.ball(0,.25,0,.323,.248,.329,iris,27,18);
 // Overlapping strands follow the dome instead of crossing the air.
 for(const d of [-1,0,1]){
  const turn=.638,b=d*.087,R=sqrt(1-(b/.323)**2);
  g.patch(9,24,(u,v)=>{
   const r=.031,x=b+r*cos(T*u),t=(v-.5)*PI*1.117;
   const y=(R*.241+r*sin(T*u))*cos(t),z=(R*.325+r*sin(T*u))*sin(t);
   return [x*cos(turn)+z*sin(turn),.25+y,-x*sin(turn)+z*cos(turn),
    mix(iris(cos(T*u),sin(T*u)*cos(t),sin(t)),0xd3acd9,.29)]
  })
 }
 g.tube([.24,.139,.033],[.341,.057,.263],.028,.029,0x754a93,8);
 g.tube([.341,.057,.263],[.411,.057,.266],.029,.027,0x754a93,8);
 g.ball(.411,.057,.266,.027,.024,.026,0x754a93,6,4)
}
function fish(g){
 for(const d of [-1,1])g.patch(13,10,(u,v)=>{
  const w=sin(PI*v)**.76;
  return [.14+.259*v+.019*w*cos(T*u),.137+.075*w*sin(T*u),.118*w*cos(T*u)+d*.207*v,
   mix(cream(v,sin(T*u),d*cos(T*u)),0xffbe61,.45*v)]
 });
 g.patch(24,21,(u,v)=>{
  const a=T*u,h=sin(PI*v)**.58*(1.24-.57*v);
  const z=h*cos(a),y=h*sin(a);
  return [-.398+.649*v,.136+.128*y,.226*z,
   v>.292&&v<.416?honey(v,y,z):mix(cream(2*v-1,y,z),0x70aed3,.36*abs(z)**3)]
 });
 g.ball(-.236,.242,-.074,.049,.038,.048,ink,14,6);
 g.ball(-.252,.275,-.087,.014,.009,.013,dew,7,4)
}
function pin(g){
 const p=(x,y,z)=>[x*.848-z*.53,y,x*.53+z*.848];
 for(const d of [-1,1]){
  g.patch(14,27,(u,v)=>{
   const a=T*u,k=2*v-1;
   const r=(1-abs(k)**18)**.32,x=cos(a)*r,y=sin(a)*r;
   const s=.089+.117*max(0,k)**1.76+.042*max(0,-k)**4+.071*max(0,1-((k+.58)*7)**2);
   const w=.088+.029*max(0,k);
   return [...p(d*s+w*x,.128+.119*y,.446*k),
    mix(green(x,y,k),0x068174,clip(.41-.36*k))]
  })
 }
 g.ball(...p(0,.209,0),.11,.068,.111,grain,15,8);
 g.ball(...p(0,.239,0),.059,.061,.061,0x395245,12,6);
 g.tube(p(-.213,.232,-.012),p(.213,.232,-.012),.027,.027,thread,8)
}
const indigo=glaze(0x488ecb,0xa7dfef,0x164372,.251);
const wool=glaze(0xb33e3c,0xf98063,0x68213d,.069);
function pot(g){
 g.patch(28,24,(u,v)=>{
  const k=2*v-1,a=T*u,s=sin(a),c=cos(a);
  const r=(.311+.061*k)*sin(PI*v)**.47+.084*(1-v)**7;
  const l=.023*sin(a*4+.63);
  const bell=max(.004,sin(PI*v));
  const dz=-(.122*bell**.47+(.311+.061*k)*.47*PI*cos(PI*v)*bell**(-.53)-.588*(1-v)**6)/.621;
  return [r*c,.179+.584*r*s,-.307+.621*v,
   tint(indigo(c,s/.584,dz),1+.067*k+l)]
 });
 g.ball(0,.189,-.251,.233,.129,.13,indigo,24,13);
 g.ball(0,.227,-.292,.21,.113,.101,cream,18,11);
 g.ball(0,.244,-.31,.169,.097,.094,0x193b5a,18,10);
 g.ball(0,.138,.259,.223,.133,.061,indigo,18,8)
}
function spool(g){
 const p=(x,y,z)=>[.95*x+.312*z,y,-.312*x+.95*z];
 g.patch(24,24,(u,v)=>{
  const a=T*u,r=.216+.026*(2*v-1)**2;
  return [...p(r*cos(a),.236+.974*r*sin(a),-.279+.558*v),
    tint(wool(...p(cos(a),sin(a)/.974,-.1864*(2*v-1))),1-.055*cos(PI*12*v+sin(a)))]
 });
 for(const d of [-1,1]){
  g.patch(22,9,(u,v)=>{
   const t=T*u,r=.292*sin(PI*v)**.163;
   return [...p(r*cos(t),.23+.798*r*sin(t),d*(.252+.084*v)),grain(cos(t),sin(t),d)]
  })
 }
 const eye=[[.123,.313,0x874728],[.114,.36,0xa55d35],[.101,.369,0xc17e4a],
            [.074,.369,0xb16b3e],[.064,.356,0x653423],[.061,.337,0x4c2d28],[0,.3365,0x442722]];
 g.patch(18,eye.length-1,(u,v)=>{
  const [r,z,c]=eye[Math.round(v*(eye.length-1))],a=T*u;
  return [...p(r*cos(a),.223+r*sin(a),z),tint(c,1+.137*sin(a)*r/.123-.06*cos(a)*r/.123)]
 })
}
const apiary=[bee,pail,blossom,leaf,berry,drop];
const brook=[yarn,fish,g=>blossom(g,4,honey,tea,PI*.258),pin,pot,spool];
W.registerTokens('beegarden',['园蜂','蓝提桶','白蜡花','薄荷叶','双红莓','琥珀蜜'],(g,k)=>apiary[k](g));
W.registerTokens('dyebrook',['紫线团','溪白鱼','金蕊花','青布夹','靛陶罐','红线轴'],(g,k)=>brook[k](g));
W.waxObjects=Object.freeze({bee,wing,drop,blossom,leaf,pin,spool});
})(window.WindSpace);
