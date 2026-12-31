/* Evening on the river. The playing deck is a moored, timber pontoon,
 * below the bridge. All reflections are ripples in water coordinates. */
(function(W){
'use strict';
const {Shape,mix,tint,rgb,clip,smooth,random}=W,{sin,cos,PI,pow,floor,min,max,sqrt,hypot,abs}=Math,T=PI*2;
const {line,tri,arc,drop,halo,flare,space,ridge}=W.riverside;
const roof=0x28233f,wall=0xba7363,red=0xc94734,beam=0x6d2934,dark=0x362037,brass=0xf28b3c,
 gold=0xffbd54,lit=0xffef99,moon=0xfffac7,blue=0x286784,water=0x203367,leaves=0x1a5a5c;
function lantern(g,x,y,z,r,peach=false,n=11){
 const c=peach?0xff8239:0xf84b28,v=peach?0xffc847:0xff8434;
 const p=[[0,-1.47,dark],[.493,-1.47,roof],[.525,-1.31,gold],[.823,-1.051,c],
  [1,-.499,v],[1.007,.056,peach?0xffef85:0xffae45],[.986,.574,v],[.79,1.117,c],[.541,1.223,c],[.526,1.334,brass],[.476,1.405,dark],[0,1.41,dark]];
 g.turned(x,y,z,p.map(([w,h,a])=>[w*r,h*r,a]),n);
 line(g,[x,y-1.36*r,z],[x,y-2.148*r,z],r*.061,gold,4)
}
function sky(o){
 const g=o.embers,r=random(7231);
 const x=-5.36,z=-42,y=9.49;
 // Warm moon above a separate, rolling silhouette of the outer river.
 g.ball(x,y,z,1.658,1.658,1.658,moon,32,16);
 halo(o.gleam,x,y,z+.139,6.81,6.81,0xffd475,.391);
 for(let j=0;j<138;j++){
  const a=T*r(),e=.069+.425*r(),h=61*sin(e),w=r()**2*.062+.018;
  const X=61*sin(a)*cos(e),Z=61*cos(a)*cos(e);
  if(w>.076)flare(g,X,h,Z,w+.049,0xffedc1,true);
  else g.ball(X,h,Z,w,w,w,r()>.42?0xffecd1:0x87bcff,5,3)
 }
 for(let i=0;i<6;i++){
  const x0=(i-2.5)*12,y0=4.166+(i%3)*1.69,z0=-48+1.345*i;
  const wisp=o.move('月下流云 '+i,(n,t)=>n.setPosition(x0+1.613*sin(t*.081+.73*i),y0,z0),true);
  for(let j=-2;j<=2;j++){
   const l=.44+j*.15;const a=.6+r()*.6,b=3.36+r()*3;
   wisp.patch(18,3,(u,v)=>[j*2.083+b*v*cos(u*T),l+a*sin(T*u)*v,0,tint(o.fog,1,.319*(1-v)**1.37)])
  }
 }
}
function river(o){
 const g=o.sea,r=random(6717),land=[-9,-6.7,-2.65,0,2.7,5.3,7.9];
 g.patch(132,158,(u,v)=>{
  const x=(u-.5)*103,z=(v-.5)*103;
  const n=.151*sin(.7*x+z*2.614)+.115*sin(3.625*z-.508*x)+.089*sin(x*1.234-z*.393);
  const w=smooth(1-abs(x+4.267+sin(z*4.35)*.368)/4.371);
  const tint0=mix(0x14183b,0x105280,clip(.415+.306*n+.27*sin(x*.716+z*.779)));
  const near=.12*smooth((z+11)/7);
  const lit=mix(tint0,0x18b1b7,near);
  return [x,-.498+.033*n,z,mix(lit,o.s===1?0xc46660:0x9e81bb,clip(w*(.305+.607*n)))]
 });
 for(let j=0;j<3;j++){
  const shimmer=o.move('水纹 '+j,(n,t)=>n.setPosition(.136*sin(.961*t+j),.008*sin(t*1.89+j),.053*cos(1.271*t+j)));
  for(let i=0;i<349;i++){
   let z=-24+34*r(),x=(r()-.5)*33,w=.026+.268*r()**2,H=.009+.016*r(),h=-.465;
   if(abs(x)<4.3&&abs(z)<4)continue;
   const c=r()>.649?0x5388b2:0x2a6997;
   shimmer.panel([x-w,h,z],[x+.03,h,z-H],[x+w,h,z],[x-.026,h,z+H],c,tint(c,.582))
  }
 }
 for(let i=0;i<3;i++){
  const g=o.move('灯影 '+i,(n,t)=>n.setPosition(.04*cos(1.44*t+i),.002*i,.055*sin(1.35*t+i)),true);
  for(let j=0;j<land.length;j++){
   const x=land[j],d=abs(x),z0=d<7?-11.3:-18;
   for(let k=0;k<44;k++){
    const t=(k+.49*r())/44,w=.068+r()**2*.376,X=x-.23*sin(1.631*k+i)-.078*d*t+.14*r(),Z=z0+t*(6.49+(d>7?9:0)),y=-.451;
    const c=tint([gold,0xff4823,0xff9427,0xffd870][(i+j+k)%4],1,(.153+.6*r())*(1-.727*t));
    // A soft mirrored stroke with a bright centre and feathered tips.
    const v=.017+.026*r();
    g.patch(4,2,(u,m)=>{
     const h=2*u-1;
     return [X+w*h,y,Z+v*(m*2-1)+h*.009,tint(c,1,c[3]*sin(PI*m)*(1-h*h))]
    })
   }
  }
 }
}
function span(o){
 const g=o.part('朱桥和弯拱'),glow=o.gleam,l=o.embers;
 const z=-14.758,curve=x=>.779+1.981*max(0,1-(x/9.73)**2);
 for(const side of [-1,1]){
  const Z=z+side*1.126;
  const vault=(u,w)=>[(5.243+w)*cos(PI*u),-.621+(2.824+w)*sin(PI*u),Z];
  for(let i=0;i<43;i++){
   const t=i/43,b=(i+1)/43,c=i%2?0x842533:0x983435;
   const a=vault(t,0),d=vault(b,0);
   g.panel(a,d,[d[0],curve(d[0]),Z],[a[0],curve(a[0]),Z],beam,c);
   g.panel(vault(t,.039),vault(b,.039),vault(b,.271),vault(t,.271),0xfb6333,red);
   g.panel(a,d,[d[0],d[1],z],[a[0],a[1],z],0x321731,0x291833)
  }
  for(let t of [-1,1]){
   for(let j=0;j<11;j++){
    const x=t*(5.22+.411*j),X=x+t*.411;
    g.panel([x,-.69,Z],[X,-.69,Z],[X,curve(X),Z],[x,curve(x),Z],0x30233f,0xa34138);
    line(g,[x,-.51,Z+.011],[x,curve(x),Z+.011],.084,beam,6)
   }
  }
  for(let j=0;j<3;j++){
   const y=[.028,.501,1.054][j];
   arc(g,t=>{let x=(t-.5)*19.622;return [x,curve(x)+y,Z]},34,j===0?.117:.073,j===1?0xc0432d:j===2?0xfa7231:0xf26f34,7)
  }
  for(let i=-10;i<=10;i++){
   const x=.963*i,Y=curve(x);
   g.turned(x,Y,Z,[[.125,-.063,beam],[.124,.121,red],[.084,.152,gold],[.077,1.101,red],[.133,1.125,gold],[.094,1.219,roof],[0,1.361,dark]],7);
   if(i%3===0&&side>0){
    g.box(x,Y+1.576,Z,.086,1.088,.086,dark);
    g.box(x,Y+2.036,Z+.144,.218,.062,.429,brass);
    lantern(l,x,Y+1.739,Z+.292,.184,i%2===0);
    halo(glow,x,Y+1.739,Z+.31,.666,.666,0xff761e,.557)
   }
  }
 }
 for(let i=0;i<42;i++){
  const x=(i-21)*.466;
  g.panel([x,curve(x),z-1.11],[x+.468,curve(x+.468),z-1.11],[x+.468,curve(x+.468),z+1.11],[x,curve(x),z+1.11],i%2?0xa35246:0xb75948)
 }
 const a0=t=>[(t-.5)*10,1.512+.816*sin(PI*t),z+1.282];
 arc(g,a0,32,.022,0xffae36,4);
 for(let i=0;i<25;i++){
  const [x,y,v]=a0(i/24);
  l.ball(x,y,v,.053,.071,.054,lit,6,4)
 }
}
function town(o){
 const g=o.part('河边商家和飞檐'),l=o.embers,r=random(72861);
 const eave=(x,y,z,w,d,h,c,fine)=>{
  const point=(t,u,v)=>{
   const b=.218*abs(t)**3+.083*v;
   return [x+t*w*(1-u*.314),y+h*u**1.65+b,z+v*d*(1-u)]
  };
  for(let v of [-1,1]){
   g.patch(fine?16:8,5,(s,u)=>{
    const t=s*2-1;
    return [...point(t,u,v),mix(c,0x747594,.068+.217*u+.097*sin(46*t))]
   });
   g.patch(14,1,(s,u)=>{const [X,Y,Z]=point(s*2-1,0,v);return [X,Y-.147*u,Z,u===1?beam:0x874345]});
   arc(g,t=>point(2*t-1,.032,v),10,.043,fine?0xc17357:0x494375,4);
   for(const f of [-1,1])arc(g,t=>point(f,t,v),5,.068,fine?0x7a6279:roof,4);
   if(fine&&v>0)for(let j=1;j<16;j++)arc(g,t=>point(j/8-1,t,v),4,.016,0x635577,4)
  }
 };
 function lodge(x,y,z,w,h,d,q){
  const b=q%4===2,c=q%2?0xcb7459:0x975251;
  g.box(x,y+h*.5,z,w,h,d,b?0xa15a56:c);
  const f=z+d*.5;
  eave(x,y+h,z,w*.623,d*.713,.729,roof,false);
  if(b)eave(x,y+h*.53,z,w*.57,d*.586,.534,roof,false);
  for(let j=0;j<(h>3?2:1);j++){
   const Y=y+h-.771-j*h*.46;
   g.box(x,Y,f,.86*w,.714,.076,roof);
   l.box(x,Y,f+.048,.813*w,.611,.055,q%3===0?0xf79e4b:0xffda84);
   for(let i=-2;i<=2;i++)g.box(x+i*w*.143,Y,f+.079,.046,.681,.054,beam);
   g.box(x,Y+.118,f+.088,.865*w,.038,.068,beam);
   g.box(x,Y-.44,f+.174,w,.096,.462,beam)
  }
  for(let a of [-1,1])g.box(x+a*w*.44,y+h*.5,f,.086,h,.164,dark);
  if(q%2){
   const X=x-w*.524;
   g.box(X,y+h-.75,f+.217,.114,1.44,.128,beam);
   lantern(l,X,y+h-.868,f+.415,.213,q%3>0,8);
   halo(o.gleam,X,y+h-.868,f+.512,.622,.622,0xff7420,.73)
  }
 }
 for(let side of [-1,1]){
  g.box(12*side,-.63,-14,8.129,1.571,36.851,0x35324b);
  for(let k=0;k<17;k++){
   const x=side*(8.01+r()*.537),z=1.41-k*1.92;
   g.ball(x,.023,z,.73,.662,1.749,0x304051,7,4);
   g.ball(x,.592,z,.977,.394,1.252,0x1e5960,7,4);
   if(k%2===0){
    g.turned(x,.248,z,[[.118,0,dark],[.09,.899,beam],[.141,.932,brass]],7);
    lantern(l,x,1.331,z,.151,k%4===0,8)
   }
  }
  for(let i=0;i<7;i++)lodge((9.481+r()*1.433)*side,0,.742-4.54*i,2.518+r(),2.257+r()*3,3.751,i);
  // Deep row of lower houses beyond the arch.
  for(let i=0;i<5;i++)lodge((.841+i*3.11)*side,-.661,-28.122+1.416*r(),2.221+r(),2.958+2.231*r(),3.661,i+4)
 }
 const x=4.276,z=-22.716;
 g.turned(x,-1.372,z,[[3.57,0,roof],[3.483,1.332,0x493654],[2.411,2.671,0x474155],[0,2.671,0x634146]],9);
 for(let i=0;i<3;i++){
  const w=1.787-.265*i,y=i*1.959+.964;
  g.box(x,y+.715,z,1.547*w,1.719,1.531*w,0x853242);
  const f=z+.779*w;
  l.box(x,y+.841,f,w*1.52,1.227,.138,i===2?0xffd77d:0xff904c);
  for(let j=-3;j<=3;j++)g.box(x+.217*w*j,y+.862,f+.116,.073,1.423,.046,beam);
  g.box(x,y+.33,f+.093,1.714*w,.168,.334,red);
  eave(x,y+1.622,z,w*1.331,w*1.196,.933,roof,true);
  for(const s of [-1,1])lantern(l,x+s*w*1.125,y+1.616,f+.153,.173,true,8)
 }
 g.turned(x,7.279,z,[[.166,0,brass],[.164,.421,roof],[.224,.632,gold],[.094,.669,gold],[.057,1.494,lit],[0,1.591,gold]],9)
}
function willow(o){
 const r=random(6899);
 for(let j=0;j<6;j++){
  const side=j%2===0?-1:1,x=side*(7.401+.368*r()),z=-6.1-floor(j*.5)*6.773;
  const g=o.part('垂柳 '+j);
  const limb=t=>[x-side*.918*t+.184*sin(T*t),4.918*t,z-.33*t];
  arc(g,limb,7,.217,0x31233b,7);
  for(let i=0;i<6;i++){
   const a=T*i/6,X=x-1.317*side+1.743*cos(a),Z=z+1.824*sin(a),y=4.24+.911*r();
   line(g,limb(.716),[X,y,Z],.106,0x292541,6);
   g.ball(X,y,Z,1.38,.725,1.17,[0x255162,0x21595a,0x2e616b][i%3],10,5)
  }
  const tips=o.move('柳丝 '+j,(n,t,v)=>{
   n.setPosition(x-side*1.269,4.126,z);
   n.setRotationFromEuler(2.2*sin(.98*t+j),3*sin(.33*t+j),1.627+3.046*cos(t*.789+j)+3.352*(v.pulse||0))
  });
  for(let k=0;k<29;k++){
   const a=k*T/29,d=2.322+.367*r(),h=.579+1.905*r();
   const p=t=>[d*cos(a)+.259*t,-t*h+.621,d*sin(a)+.22*t];
   line(tips,p(0),p(1),.012,leaves,4);
   const c=[0x356e67,0x206a58,0x205258][k%3];
   for(let n=0;n<11;n++){
    const [X,Y,Z]=p(.14+n*.085),s=n%2?1:-1;
    const a=[X,Y,Z],b=[X+.082*s,Y-.051,Z+.019],d=[X+.051*s,Y-.143,Z+.036];
    const tip=[X+.094*s,Y-.238,Z+.061];
    tips.panel(a,b,tip,d,c,tint(c,1.151))
   }
  }
 }
}
function raft(o){
 const g=o.hand,r=random(4149),X=4.338,Z=4.54;
 const goldwood=(x,z,i)=>{
  const edge=smooth((max(abs(x)/X,abs(z)/Z)-.629)/.403);
  const w=sin(.711*x+1.196*z+.31*sin(.623*z))*.138+.633+.124*cos(.513*z+.737*x);
  const grain=.026*sin(12.93*z+.766*sin(x*1.034))+.016*cos(21*z-.48*x);
  const light=clip(w+grain+.042*cos(i*2.3)-.18*edge);
  const drift=smooth(1-hypot(abs(x)-3.575,abs(z)-3.216)/2.688);
  const c=mix(0x734044,0xfcd694,light);
  return mix(c,0xffbd5a,.291*drift)
 };
 // Each bearing sits on an actual unbroken plank. Slightly uneven
 // plank widths avoid a regular painted board underneath the pieces.
 const widths=[-Z,-3.568,-2.491,-1.69,-.603,.524,1.637,2.535,3.512,Z];
 for(let k=1;k<widths.length;k++){
  const A=widths[k-1],B=widths[k];
  const end=z=>X-.12*smooth((abs(z)-3.47)/.985);
  g.patch(50,9,(u,v)=>{
   const bend=.028*sin(4.2*k+u*6.52);
   const z=A+(B-A)*v+.011*(1-2*v)+bend*sin(PI*v);
   const x=end(z)*(2*u-1);
   return [x,0,z,goldwood(x,z,k)]
  });
  for(let s of [-1,1]){
   const z=s>0?B-.011:A+.011,x=end(z);
   g.panel([-x,0,z],[x,0,z],[x,-.177,z],[-x,-.177,z],0xc58154,0x693744);
   const p=[[s*end(A),0,A],[s*end(B),0,B],[s*end(B),-.219,B],[s*end(A),-.219,A]];
   g.panel(...p,0xcf8049,0x673039);
   for(let m=0;m<2;m++){
    const x=s*(end(A)-.163),z=m?A+.128:B-.128;
    g.ball(x,.012,z,.04,.015,.04,dark,6,3);
    g.ball(x-.004,.021,z-.007,.029,.014,.027,brass,6,3)
   }
  }
  for(let j=0;j<27;j++){
   const x=-X+.38+r()*(X*2-.83),z=A+.132+r()*(B-A-.26),d=.087+r()*.297;
   const c=tint(goldwood(x,z,k),r()>.49?.934:1.052);
   g.panel([x-d,.003,z],[x,.003,z-.011],[x+d,.003,z+.013],[x,.003,z+.016],c)
  }
 }
 g.box(0,-.217,0,2*X-.121,.364,Z*2-.012,0x814532);
 for(let side of [-1,1]){
  g.box(0,-.16,side*Z,8.647,.291,.137,beam);
  g.box(0,-.086,side*Z,8.653,.03,.167,gold);
  g.box(0,-.129,side*(Z+.032),8.687,.024,.131,red);
  for(let j=-4;j<=4;j++){
   const x=j*.978;
   if(side===1)line(g,[x,-.398,-4.762],[x,-.398,4.751],.222,0x8c5736,9);
   const tip=(u,q)=>[x+.222*q*cos(T*u),-.398+.222*q*sin(T*u),side*(4.767+.011*(1-q))];
   g.patch(12,4,(u,q)=>[...tip(u,q),tint(q<.3?0x985a38:q<.9?0xb77846:0x50252e,.814+.167*sin(T*u))]);
   for(const z of [4.672,4.413])line(g,[x,-.399,side*z],[x,-.399,side*(z+.064)],.233,dark,9)
  }
  for(const v of [-1,1]){
   // A low box lantern at the two bow cleats, a tall standard at the stern.
   const x=side*(v>0?4.002:3.625),z=v*4.259;
   const k=v>0?.613:1,foot=v>0?.441:.828;
   g.turned(x,-.526,z,[[.241,0,roof],[.239,foot+.084,beam],[.267,foot+.112,brass],[.265,foot+.203,gold],[.213,foot+.256,beam],[.213,foot+.418,red],[0,foot+.424,dark]],11);
   g.box(x,foot,z,.48*k,.133*k,.48*k,dark);
   const lamp=foot+.35*k;
   o.embers.box(x,lamp,z,.357*k,.585*k,.357*k,0xffd865);
   for(let a of [-1,1])for(let b of [-1,1])g.box(x+a*.172*k,lamp,z+b*.172*k,.036*k,.63*k,.036*k,beam);
   g.turned(x,foot+.644*k,z,[[.449*k,0,roof],[.496*k,.107*k,red],[.177*k,.284*k,0x7a3440],[.113*k,.341*k,gold],[0,.415*k,gold]],4,PI/4);
   halo(o.gleam,x,lamp,z+.19*k,.841*k,.862*k,0xf89825,.615);
   drop(o.gleam,x,.016,z,.99,.847,0xffc857,.419);
   drop(o.ao,x+.023,.021,z,.486,.297,0x5d2941,.518)
  }
  // The forward rope is low enough to leave the playing deck and
  // the sandglass in full view. The other sides attach to the battens.
  const rope=t=>[side*4.019,.317-.279*sin(PI*t),3.963*(2*t-1)];
  arc(g,rope,27,.043,0xa86443);
  for(let i=0;i<20;i++){
   const [x,y,z]=rope(i/20);
   g.ball(x,y+.013,z,.052,.045,.052,0xe7aa5e,6,4)
  }
 }
 // Slips and spare rope travel in the shallow side bins beyond the guard ropes.
 for(let side of [-1,1]){
  const x=side*4.784;
  g.box(side*4.668,-.117,2.712,1.162,.217,1.516,beam);
  for(const r of [-1,1]){
   g.box(side*4.718,.059,2.712+r*.728,1.011,.211,.052,brass);
   g.box(side*(4.723+.481*r),.067,2.71,.04,.241,1.463,dark);
   line(g,[side*4.023,-.428,2.71+r*.493],[side*5.03,-.233,2.71+r*.493],.083,beam,7);
  }
  for(let j=0;j<3;j++){
   const a=side*(.35-.28*j),X=x+.052*(j-1),Z=2.926-.196*j;
   if(side<0){
    g.box(X,.035+.027*j,Z,.527,.036,.263,j===0?0xfe8c47:0xffda96,a);
    g.box(X-.172*cos(a),.056+.027*j,Z+.172*sin(a),.069,.018,.268,0xcc3854,a)
   }else{
    const p=t=>[X+.294*cos(t*T),.096+.034*j+.056*sin(t*T),Z+.198*sin(t*T)];
    arc(g,p,18,.035,j===0?0xe46e35:0x93452d);
    if(j===2)line(g,p(.05),[X-.389,.028,Z+.333],.032,0x803937)
   }
   drop(o.ao,X+.031,.015,Z,.386,.199,0x693241,.373)
  }
 }
}
function procession(o){
 const r=random(9213);
 for(let j=0;j<7;j++){
  const p=T*j/7+.571,sz=j%4===0?.875:.648;
  const ride=(n,t,s)=>{
   // Round the turns outside the playable lens. Longer straight reaches
   // put the two lanes on opposite sides of the pause and journal icons.
   const q=t*.083+p,c=cos(q),stretch=1.485-.485*c*c;
   n.setPosition(5.229*sin(q),-.352+.018*sin(t*1.453+p),-9.22+3.313*c*stretch);
   n.setScale(sz,sz,sz);
   n.setRotationFromEuler(2.31*sin(t+p),Math.atan2(3.313*sin(q)*(1.485-1.455*c*c),5.229*c)*180/PI,1.277*sin(t*1.25+p))
  };
  const g=o.move('漂灯船 '+j,ride);
  // Hand-folded paper hull, floating candle and lantern mast.
  g.turned(0,0,0,[[0,-.226,roof],[.619,-.184,0x8a3145,.239],[.81,.069,0xeb6636,.335],[.816,.108,gold,.328],[.689,.119,0x88313e,.281],[0,.072,beam]],10);
  for(let side of [-1,1])tri(g,[side*.492,.06,-.149],[side*.914,.291,0],[side*.492,.06,.149],red,gold,red);
  g.box(0,.449,0,.52,.711,.42,j%2?0xffac36:0xffda57);
  for(let a of [-1,1])for(let b of [-1,1])g.box(a*.26,.449,b*.216,.031,.776,.035,beam);
  g.box(0,.804,0,.598,.079,.476,red);
  g.box(0,.858,0,.451,.094,.362,gold);
  for(let k=-1;k<=1;k++)g.ball(.11*k,.452,.221,.053,.064,.016,0xfff7a8,7,4);
  const light=o.move('灯船倒影 '+j,ride,true);
  halo(light,0,.461,.236,1.037,1.097,0xff9c23,.596);
  for(let k=0;k<7;k++){
   const x=-.19+r()*.372,Z=.56+.215*k,w=.481*r()+.177;
   light.panel([x-w,-.103,Z],[x,-.103,Z-.074],[x+w,-.103,Z],[x,-.103,Z+.097],tint(0xffdc47,1,.593-.071*k),tint(0xff9047,1,.254))
  }
 }
 const Y=t=>2.827+.991*(2*t-1)**2+.066*sin(t*T),w=6.253;
 const cord=t=>[(t*2-1)*w,Y(t),-5.708+.119*sin(t*PI)];
 arc(o.hand,cord,32,.026,0x3f2c39,5);
 for(let s of [-1,1]){
   const c=cord(s===1?1:0);
   line(o.hand,[s*w,-1.383,c[2]],[c[0],c[1]+.43,c[2]],.104,0x713135,8);
   line(o.hand,[s*w,c[1]+.12,c[2]],[s*w,c[1]+.194,c[2]],.126,gold,8)
 }
 for(let j=0;j<11;j++){
  const [x,y,z]=cord((j+.5)/11),q=j*.43;
  const g=o.move('纸灯 '+j,(n,t,v)=>{
   n.setPosition(x,y,z);n.setRotationFromEuler(3*sin(t+q),0,4.47*cos(1.17*t+q)+6.41*(v?.pulse||0)*sin(t*5+j))
  });
  line(g,[0,0,0],[0,-.27,0],.019,dark);
  lantern(g,0,-.447,0,.188,j%3===1);
  halo(o.gleam,x,y-.416,z+.119,.626,.628,0xff6b1b,.398)
 }
}
function fireflies(o){
 const r=random(240);
 for(let j=0;j<3;j++){
  const g=o.move('水草与流萤 '+j,(n,t)=>{
   const q=t*.979+T*j/3;
   n.setPosition(.32*sin(q),.27*cos(q*1.29),.331*sin(q*.681));
   n.setRotationFromEuler(0,3*sin(q*.66),0)
  });
  for(let i=0;i<23;i++){
   const x=(i%2===0?1:-1)*(4.976+2.343*r());
   g.ball(x,.093+2.53*r(),-11.751+r()*14.68,.028,.036,.031,r()>.57?0xffe888:0xedff81,6,4)
  }
 }
 // Small volleys above the far bank. The first only blooms in the
 // panorama. Later ones respond to the actual victory before the pullback.
 // Keep clear of the moon and the ridge at all five harbour viewpoints.
 // Drooping willow, rose and a last blue spark, each at a different depth.
 const bursts=[[.47,7.232,-23.781,0xffbb4f,0],[3.28,7.403,-18.46,0xff5770,1],[1.317,8.58,-20.11,0x61edff,2]];
 for(const [x,y,z,c,j] of bursts){
  let wonAt=-1;
  const g=o.move('祭典礼花 '+j,(n,t,s)=>{
   const won=s.status==='won';
   if(won&&wonAt<0)wonAt=t;
   const v=won?t-wonAt+.417-.571*j:t*.91-.818-1.063*j;
   const f=clip(v/1.937),dim=1-smooth((f-.399)/.581);
   const k=.002+[.743,.713,.495][j]*(1-(1-f)**3);
   n.active=v>0&&dim>.005;
   g.opacity=dim*smooth(f/.052);
   n.setPosition(x,y-.873*f*f,z);n.setScale(k,k,k)
  },true);
  g.opacity=0;
  for(let i=0;i<29;i++){
   const a=i*2.39996,radius=1.296+.671*r(),u=2*r()-1;
   const p=t=>[radius*cos(a)*t,radius*sin(a)*t-.351*t**2,u*1.141*t];
   g.tube(p(.72),p(.976),.007,.027,mix(c,0xffdd86,r()*.431),4);
   g.ball(...p(1),.054,.053,.047,i%4===0?0xffffbc:c,6,3);
   g.ball(...p(.603),.027,.032,.025,lit,5,3)
  }
 }
}
W.locations.riverlight=stage=>{
 const o=space(stage,true);
 ridge(o);sky(o);river(o);town(o);span(o);willow(o);raft(o);procession(o);fireflies(o);
 const scenicFov=lip=>360/PI*Math.atan(Math.tan(21.5*PI/180)*422/(422-clip(lip,0,132)));
 return o.finish({scenicFov,aim:-4.624,distance:18.94,pitch:[12.44,11.98,11.33,12.59,11.41][o.k],
   yaw:[.832,1.662,-1.542,1.42,-1.184][o.k],playPitch:74.99})
};
})(window.WindSpace);
