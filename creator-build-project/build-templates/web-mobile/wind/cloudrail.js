/* High above the lake. The station occupies the outside of the arc.
 * The running surface of each individual wheel has its own swept radius.
 * All child transforms below are given in the tangent frame of the stop.
 */
(function(W){
'use strict';
const {PI,atan2,asin,hypot,cos,sin,sqrt,min,max,exp,abs,floor,pow}=Math,T=2*PI,D=180/PI;
const {Shape,random,tint,mix,clip,smooth}=W;
const {morning,ease,mount,slab,basket,flower,pulse,value}=W.breakfast;
const R=22.7,Z=-6.79,railY=-1.078,G=.731;
const colour={steel:0x304349,iron:0x202f37,blade:0x7e9692,nickel:0xd4d1b6,
 jade:0x266461,cloud:0xf4e9ce,ocean:0x294652,ember:0xb04f37,honey:0xe0a65c};
const align=(x,y,z,a)=>[x*cos(a)+z*sin(a),y,z*cos(a)-x*sin(a)];
function arc(l,y=0,d=0,stop=true){
 const a=l/R;
 return [(R+d)*sin(a),y,(R+d)*cos(a)-R+(stop?Z:0)]
}
function lane(x,z){return hypot(x,z+R-Z)-R}
// Distance from the middle of the open van, axle spacing, rim radius,
// half-length over buffers, half-width. The passenger coach follows.
const consist=[
 {l:4.943,base:1.459,r:.554,sill:2.505,w:1.108},
 {l:0,base:1.219,r:.418,sill:2.081,w:1.089},
 {l:-4.803,base:1.253,r:.452,sill:2.302,w:1.103}
];
for(const car of consist){
 car.turn=asin(car.base/R);
 car.inset=R*(cos(car.turn)-1);
 car.center=arc(car.l,0,car.inset,false);
 car.angle=car.l/R
}
function stock(x,y,z,car){
 const p=align(x,y,z,car.angle);
 return [p[0]+car.center[0],y,p[2]+car.center[2]]
}
function revolve(x,y,z,l){
 const a=l/R;
 return [x*cos(a)+(R+z)*sin(a),y,Z+(R+z)*cos(a)-x*sin(a)-R]
}
function wheelSpec(car,end,side){
 const a=car.angle+end*car.turn;
 return {a,side,r:car.r,delta:(R+side*G)/(R*car.r),pin:car.r*.425,phase:side===1?-.55:PI*.5-.55,
    axis:arc(R*a,railY+car.r,side*G,false)}
}
function journal(w,l){
 const k=w.phase-w.delta*l;
 const d=align(w.pin*cos(k),w.pin*sin(k),w.side*.241,w.a);
 return [w.axis[0]+d[0],w.axis[1]+d[1],w.axis[2]+d[2]]
}
function shaft(g,z,w,h,r,phase=0){
 const N=r===.039?56:28;
 g.patch(N,1,(u,v)=>{
  const a=T*u+phase;
  return [w*cos(a),w*sin(a),v*z,tint(h,.82+.215*cos(a-1.76))]
 });
 // Narrow, bevelled rim rather than a filled polygon.
 for(const side of [0,1]){
  g.patch(N,1,(u,v)=>{
   const a=T*u+phase,d=w-v*r;
   return [d*cos(a),d*sin(a),side*z,tint(h,.98+.12*sin(a-.12))]
  });
 }
}
function wheels(o){
 const {s,part}=o,{steel,iron,nickel,ember,blade}=colour;
 const axles=part('枕梁下的轴承');axles.onDeck=true;
 // Two short drawbars attach to the centre of the buffer beams. Each
 // body has a different sill, so the pins use the common buffer height.
 for(let j=0;j<2;j++){
  const a=consist[j],b=consist[j+1],y=railY+.902;
  const p=stock(-a.sill+.258,y,0,a),q=stock(b.sill-.258,y,0,b);
  const along=d=>p.map((x,i)=>x+(q[i]-x)*d);
  axles.tube(p,q,.071,.071,steel,10);
  axles.tube(along(.412),along(.588),.093,.093,nickel,10);
  for(const t of [.075,.925]){
   const [x,,z]=along(t);
   axles.tube([x,y-.111,z],[x,y+.111,z],.069,.069,iron,8);
   axles.ball(x,y+.111,z,.081,.019,.081,nickel,8,4)
  }
 }
 for(const [id,car] of consist.entries()){
  for(const end of [-1,1]){
   const axis=side=>wheelSpec(car,end,side).axis;
   axles.tube(axis(-1),axis(1),.085,.085,iron,10);
   for(const side of [-1,1]){
    const u=axis(side);
    axles.ball(...u,.15,.137,.126,steel,11,6)
   }
  }
  // The pins run a quarter turn apart. A divided axle permits a different
  // rolling distance on the two rails without sliding the outer tyre.
  for(const side of [-1,1]){
   const pair=[];
   for(const end of [-1,1]){
    const w=wheelSpec(car,end,side),r=w.r;
    pair.push(w);
    const g=part((id?'挂车':'机车')+(side>0?'近侧':'远侧')+(end>0?'前轮':'后轮'),false,n=>{
     n.setPosition(...w.axis);
     n.setRotationFromEuler(0,w.a*D,(w.phase-w.delta*s.ride)*D)
    });
    g.onDeck=true;
    const lip=new Shape;
    shaft(lip,side*.132,r,blade,.039);
    shaft(lip,side*.134,r-.036,iron,.054);
    shaft(lip,side*.15,r-.081,id?steel:ember,.034);
    mount(g,lip,0,0,-side*.066,1);
    const hub=id?steel:ember;
    for(let j=0;j<10;j++){
     const a=T*j/10;
     g.tube([.053*cos(a),.006+.053*sin(a),.018*side],[(r-.099)*cos(a),(r-.099)*sin(a),.018*side],.042,.028,hub,6)
    }
    g.ball(0,0,.049*side,.125,.125,.067,hub,12,7);
    g.ball(0,0,.105*side,.067,.067,.053,nickel,10,5);
    if(!id){
     g.tube([0,0,.1*side],[w.pin,0,.112*side],.085,.067,ember,9);
     g.tube([w.pin,0,.098*side],[w.pin,0,.269*side],.048,.048,blade,9);
     g.ball(w.pin,0,.282*side,.067,.067,.046,steel,10,6)
    }
   }
   if(id)continue;
   const g=part('连杆 · '+(side>0?'近':'远'),false,n=>{
    const a=journal(pair[0],s.ride),b=journal(pair[1],s.ride),u=b[0]-a[0],v=b[2]-a[2];
    n.setPosition((a[0]+b[0])*.5,a[1],(a[2]+b[2])*.5);
    n.setRotationFromEuler(0,-D*atan2(v,u),0);
    n.setScale(hypot(u,v),1,1)
   });
   g.onDeck=true;g.box(0,0,0,1,.092,.051,nickel);
   g.box(0,.002,side*.026,.857,.04,.004,steel);
   for(const x of [-.5,.5])g.ball(x,0,0,.035,.108,.031,nickel,10,5)
  }
 }
}
// The track actually runs into two curved masonry bores. Their finished
// surfaces, ledges and trees are the same geometry in the lake frame.
function* ends(o,begin,end){
 const {part,shift,core}=o;
 const wall=part('高架线 · 双岬隧洞'),ridge=part('山口 · 云杉林与花岗岩');
 const bore=1.806,spring=railY+3.302,cap=spring+bore+.779;
 const dark=shift(0x25333b,0x20313c),ash=shift(0x685d58,0x73574c),grout=shift(0x947959,0xa28c71);
 const rye=shift(0xd0b184,0xf0d79b),white=shift(0xffdb99,0xffe6b9),brick=shift(0xb57959,0xbe835d);
 const cliff=shift(0x526b72,0x4b7077),vein=shift(0x939082,0xb8ad8d);
 const pine=shift(0x285a60,0x215d56),green=shift(0x67986c,0x7cb460);
 const grass=shift(0x8ca273,0xb7c665);
 for(const sign of [-1,1]){
  yield;
  const lip=(sign>0?end:begin)-sign*2.71;
  const p=(x,y,d)=>arc(lip+x*sign,y,d);
  const rs=random(7241+sign*719);
  const rim=(a,r,x=0)=>p(x,spring+r*sin(a),r*cos(a));
  // There is room for the locomotive above the swept top of the chimney.
  const lintel=2.872,foot=railY-.312;
  for(const side of [-1,1]){
   wall.patch(9,1,(u,v)=>[...p(2.726*u,foot+v*(spring-foot),side*bore),mix(ash,dark,ease(-.86,1.928,u*2.726))]);
   wall.panel(p(.005,foot,side*bore),p(.005,foot,side*lintel),p(.005,spring,side*lintel),p(.005,spring,side*bore),ash,grout);
   for(let i=0;i<6;i++){
    const y=foot+i*(spring-foot)/6,h=(spring-foot)/6-.024;
    const tone=mix(rye,white,rs()*.527);
    wall.panel(p(-.111,y,side*bore),p(-.111,y,side*(bore+.449)),p(-.111,y+h,side*(bore+.449)),p(-.111,y+h,side*bore),tint(tone,.85),tone);
    wall.panel(p(-.111,y,side*bore),p(0,y,side*bore),p(0,y+h,side*bore),p(-.111,y+h,side*bore),ash,grout)
   }
   wall.patch(6,1,(u,v)=>[...p(-.186,spring+.03-.219*v,side*(bore-.048+u*.69)),v?grout:rye]);
   for(const d of [lintel])wall.panel(p(0,foot,d*side),p(2.73,foot,d*side),p(2.73,spring,d*side),p(0,spring,d*side),tint(grout,.446),ash);
   // Amber light above the little side refuge.
   const [x,y,z]=p(.37,spring-.718,side*(bore-.067));
   wall.turned(x,y,z,[[.017,-.204,dark],[.123,-.124,core],[.112,-.081,0xf07433],[.089,.098,0xffda77],[.138,.135,white],[.02,.241,dark]],7)
  }
  wall.panel(p(0,cap,-lintel),p(0,cap,lintel),p(3.61,cap,lintel),p(3.61,cap,-lintel),brick,cliff);
  wall.patch(26,1,(u,v)=>{
   const a=PI*u;
   return [...p(.005,spring+bore*sin(a)+(cap-spring-bore*sin(a))*v,bore*cos(a)),mix(grout,brick,.53*v)]
  });
  wall.patch(24,8,(u,v)=>[...rim(u*PI,bore,v*2.726),mix(ash,dark,ease(-.8,1.47,v*2.7))]);
  for(let j=0;j<17;j++){
   const a=PI*(j+.017)/17,b=PI*(j+.983)/17,r=bore+(j===8?.594:.452);
   const tone=j===8?white:mix(rye,white,rs()*.584);
   wall.panel(rim(a,bore,-.109),rim(a,r,-.109),rim(b,r,-.109),rim(b,bore,-.109),tone,tint(tone,.94));
   wall.panel(rim(a,bore,-.109),rim(b,bore,-.109),rim(b,bore,.005),rim(a,bore,.005),ash,grout)
  }
  for(let i=0;i<2;i++){
   const x=.784+i*.913;
   wall.patch(22,1,(u,v)=>[...rim(u*PI,bore-.046,x+v*.144),mix(0x495458,dark,.511*i+.289*v)]);
   for(const side of [-1,1]){
    const d=(bore-.046)*side;
    wall.panel(p(x,foot,d),p(x+.144,foot,d),p(x+.144,spring,d),p(x,spring,d),tint(ash,.447),tint(ash,.582))
   }
  }
  wall.panel(p(2.697,foot,-bore),p(2.697,foot,bore),p(2.697,spring+bore,bore),p(2.697,spring+bore,-bore),0x17232b,0x19242e);
  wall.panel(p(0,-14,-lintel),p(0,-14,lintel),p(0,foot,lintel),p(0,foot,-lintel),cliff,ash);
  wall.box(...p(.27,cap-.01,0),.941,.236,lintel*2+.303,rye,lip/R);
  wall.box(...p(.26,cap-.19,0),.757,.124,lintel*2+.117,ash,lip/R);
  // Return the jamb into the slope instead of ending on a flat plane.
  for(const side of [-1,1])for(let j=0;j<13;j++){
   const d=side*(lintel-.088),h=.444,y=foot+h*j;
   wall.box(...p(.122,y+h*.485,d),.372,h-.026,.286+.147*(j%2),mix(rye,grout,.557+.18*sin(j*14)),lip/R)
  }
  for(const side of [-1,1])wall.panel(p(.005,spring,side*bore),p(.005,spring,side*lintel),p(.005,cap,side*lintel),p(.005,cap,side*bore),grout,brick);
  yield;
  const draw=(d,u)=>{
   const deep=abs(d),edge=ease(2.414,7.386,deep);
   const amount=cos(d*1.166+.89*sign)+.347*sin(d*2.84+u*3.714)+.294*cos(d*3.51+u*8.16);
   const slope=ease(5.4,10.43,deep-.388*amount);
   const x=.415-1.821*edge-.749*edge*amount+.767*slope;
   const y=cap+.578-.44*edge+amount*.21+3.031*ease(0,5.49,u*11)*ease(11,3.1,11*u)-2.846*edge-6.246*slope;
   return {x,y,slope,amount}
  };
  const brow=(d,u)=>{
   const q=draw(d,1);return q.x-.136+u*11.3
  };
  const terrain=(d,u)=>{
   const q=draw(d,u),sun=ease(-1.32,1.13,q.amount+.333*d);
   const x=brow(d,u),amp=.232+.146*sin(6.82*u+d);
   const y=q.y-11*ease(.717,1,u);
   const hue=mix(pine,grass,clip(.463+.223*sun+.281*cos(u*3.5+d*.56)+.227*amp));
   return [...p(x,y,d),hue]
  };
  yield* ridge.sheets(88,31,(u,v)=>terrain(21*(u-.5),v));
  yield;
  const front=(u,t)=>{
   const v=t>.999?1:t>.965?.968:t/.965*.932;
   const d=21*(u-.5),q=draw(d,0),y=-14+(q.y+14)*v;
   const z=abs(d),a=ease(2.119,3.226,z);
   const lipCut=1-ease(2.17,2.744,z);
   const x=brow(d,0)+3.31*lipCut*(1-ease(.968,1,v))-(3.174+.993*q.amount)*a*(1-v)-.296*a*sin(v*PI)*(2+sin(v*8+d));
   const dip=.347*d+sin(1.664*d+v)*.447;
   const seam=cos(y*2.638-dip)+.518*cos(5.76*y-1.14*d);
   const slope=sin(1.984*d+y*.71)+.342*sin(d*5.911+y*1.66);
   const ledge=value(d*.649-.144*y,1.73*y)+.304*seam+.228*slope;
   const ice=mix(cliff,vein,clip(.107+.076*q.amount+.146*v+.338*ledge));
   const mineral=mix(pine,ice,ease(-12.9,-11.74,y));
   const bush=ease(.703,.953,v+.111*ledge+.127*q.amount)*(.489+.214*ledge);
   const fold=.54*ledge*a*ease(.068,.51,v)*(1-ease(.731,1,v));
   return [...p(x-fold,y,d),mix(mineral,green,clip(bush))]
  };
  yield* ridge.sheets(88,36,front);
  yield;
  for(const side of [-1,1]){
   const end=side>0?1:0;
   ridge.patch(31,36,(u,v)=>{
    const [x,y,z,c]=terrain(10.5*side,u);
    const f=front(end,v),t=ease(0,.688,u);
    const [a,b,k]=terrain(10.5*side,0);
    const extent=sin(v*PI)*sin(u*PI)*.83*side;
    const p=v>.999?1:v>.965?.968:v/.965*.932;
    return [x+(1-t)*(f[0]-a)+extent,y*p-14*(1-p),z+(1-t)*(f[2]-k),
     mix(f[3],mix(cliff,c,p),clip(t+.86*p))]
   })
  }
  ridge.patch(88,36,(u,t)=>{
   const v=t>.999?1:t>.965?.968:t/.965*.932;
   const [x,y,z,c]=terrain(21*(u-.5),1);return [x,y*v-14*(1-v),z,mix(cliff,c,v)]
  });
  yield;
  for(let i=0;i<56;i++){
   if(i%16===0)yield;
   const u=.056+.687*rs(),d=rs()*17.56-8.78;
   if(u<.311&&abs(d)<2.9)continue;
   const [x,y,z]=terrain(d,u);
   const h=(.941+rs()*2.634)*(.7+.371*ease(.02,.32,u));
   const w=h*(.167+.104*rs());
   const coat=mix(pine,green,rs()*.531),light=mix(green,grass,rs()*.667);
   const rows=[[.064,-.24,.1],[.086,.244,.3],[1,.153,.207],[.737,.367,.722],[.349,.548,.458],
     [.78,.404,.341],[.494,.687,.723],[.132,.831,.527],[.48,.689,.368],[.011,1,.961]];
   ridge.patch(6,9,(a,b,k,j)=>{
    const [r,s,t]=rows[j],l=T*a+i*2.398,n=w*r*(1+.131*sin(l*3.0+j*1.72));
    return [x+cos(l)*n,y+h*(s+.032*cos(l*4)*r),z+sin(l)*n,mix(coat,light,clip(t+.275*sin(l)-.177*cos(l)))]
   })
  }
 }
}

function* bridge(o){
 const {part,shift,shade,flax,sun}=o,{iron,blade}=colour;
 const top=railY-.302,begin=-22.512,end=43.584;
 const run=part('高架线 · 两根钢轨'),sleep=part('高架线 · 栗木轨枕');
 const base=part('拱肩 · 山石贴面'),blocks=part('拱腹 · 琥珀色楔石'),rim=part('桥眉和伸缩缝');
 const shadow=part('枕底的投影',true),stone=shift(0xb69575,0xc5ab87),face=shift(0xdbba8c,0xf0cea0),arch=shift(0x706358,0x796259),key=0xf0d19f;
 // Contiguous strips share their longitudinal samples and follow the
 // surveyed radius. Top of steel is exactly railY in world space.
 function ribbon(g,n,y,h,u,v,a,b,c,lo=begin,hi=end){
  g.patch(n,1,(q,t)=>[...arc(lo+(hi-lo)*q,y,u+(v-u)*t),mix(a,b,t)]);
  for(const [j,k]of [[u,.8],[v,.94]])g.patch(n,1,(q,t)=>[...arc(lo+(hi-lo)*q,y-h*t,j),tint(c,k-.31*t)])
 }
 ribbon(base,260,top,.735,-1.636,1.636,tint(stone,.835),stone,face);
 for(const side of [-1,1]){
  yield;
  const u=side*1.671;
  ribbon(rim,260,top+.061,.163,u-.114,u+.114,stone,key,face);
  ribbon(rim,260,top-.556,.181,u-.09,u+.09,stone,flax,stone);
  const g=side*G;
  ribbon(run,482,railY-.13,.048,g-.103,g+.103,blade,iron,iron);
  ribbon(run,482,railY-.046,.085,g-.029,g+.029,iron,blade,blade);
  ribbon(run,482,railY,.051,g-.06,g+.06,0xf4dfbc,0xb2bbb2,blade)
 }
 yield;
 const rs=random(820);
 for(let l=begin+.17;l<end;l+=.62){
  const a=l/R;
  sleep.box(...arc(l,railY-.24),.252,.124,2.315,rs()>.41?0x6c5141:0x7d5c4a,a);
  for(const j of [-1,1]){
   sleep.box(...arc(l,railY-.183,j*.895),.1,.054,.086,iron,a);
   for(const b of [-.126,.126])shadow.panel(arc(l+b,top+.005,j*1.21),arc(l+b+.14,top+.005,j*1.21),
    arc(l+b+.14,top+.005,0),arc(l+b,top+.005,0),tint(shade,.83,.257),tint(shade,.74,.345))
  }
 }
 // A vault has an underside and two independent outer faces. Let the
 // vertical walls descend to the water instead of closing off the arch.
 const w=7.344,r=3.103,level=top-5.085,wall=top-.716,foot=-15.8;
 const ring=(l,x,y,d)=>arc(l+x,y,d);
 for(let j=0;j<9;j++){
  if(j%4===0)yield;
  const l=begin+w*(j+.5),m=30;
  const curve=(t,radius=r)=>[radius*cos(t),level+radius*sin(t)];
  base.patch(m,2,(u,v)=>{
   const [x,y]=curve(u*PI);
   return [...ring(l,x,y,(v-.5)*3.17),tint(arch,.56+.26*sin(PI*u)+.147*v)]
  });
  for(const side of [-1,1]){
   const depth=side*1.579;
   const ash=side>0?1:.762;
   base.patch(m,1,(u,v)=>{
    const [x,y]=curve(u*PI);
    return [...ring(l,x,v?wall:y,depth),tint(stone,ash*(.878+.153*sin(u*PI)-.135*v))]
   });
   for(let i=0;i<21;i++){
    const a=i*PI/21+.0039,b=(i+1)*PI/21-.004,h=i===10?.63:.404;
    const point=(ang,k,s=1)=>ring(l,...curve(ang,r+k),depth+.104*s*side);
    const c=i===10?key:mix(stone,face,rs()*.73+.263);
    const A=point(a,0),B=point(b,0),C=point(b,h),H=point(a,h);
    blocks.panel(A,B,C,H,tint(c,ash*.84),tint(c,ash));
    blocks.panel(A,point(a,0,0),point(b,0,0),B,arch,tint(stone,.82));
    blocks.panel(A,H,point(a,h,0),point(a,0,0),tint(stone,.88),arch)
   }
   const x=l+w*.5;
   const lo=l+r,hi=l+w-r;
   base.patch(4,2,(u,v)=>[...arc(lo+(hi-lo)*u,foot+(wall-foot)*v,depth),tint(stone,ash*(.586+.48*v))]);
   // The first half-pier closes against the uphill abutment.
   if(!j)base.panel(arc(l-r,wall,depth),arc(l-r,foot,depth),arc(begin,foot,depth),arc(begin,wall,depth),arch,stone);
   for(let i=0;i<6;i++){
    const a=l+(.5-(i+.5)/6)*w;
    rim.box(...arc(a,top-.332,side*1.656),w/6*(1+side*1.62/R)-.025,.308,.115,tint(face,.94+.054*rs()),a/R)
   }
   rim.box(...arc(x,level-.011,side*1.65),1.248,.24,.311,face,x/R)
  }
  for(const idx of [-1,1]){
   const x=l+r*idx;
   base.panel(arc(x,level,-1.582),arc(x,level,1.582),arc(x,foot,1.582),arc(x,foot,-1.582),arch,tint(stone,.62))
  }
  const b=l+w*.5;
  for(let i=0;i<3;i++)base.box(...arc(b,level-.417-.32*i),1.164+.191*i,.325,3.29+.049*i,stone,b/R);
  base.box(...arc(b,(level-1.198+foot)*.5),1.351,level-1.198-foot,3.389,tint(stone,.9),b/R);
  base.box(...arc(b,-12.93),1.946,1.412,3.836,tint(arch,1.15),b/R)
 }
 yield* ends(o,begin,end);
 W.brushSurface(base,'stone',.69);W.brushSurface(blocks,'stone',1.14)
}
// Hand-painted steel. Lathe along the boiler, plus a narrow reflected
// band of lake light on the underside and a strip of warm sky on top.
function barrel(g,x,y,z,rows,n=26){
 g.patch(n,rows.length-1,(u,v,i,j)=>{
  const a=T*u,t=sin(a),q=cos(a),[l,r,c]=rows[j];
  const hot=exp(-.5*((t-.675)/.102)**2)*max(0,q);
  const k=mix(tint(c,.91+.241*t+.076*q),0xfbe9ba,.151*hot);
  return [x+l,y+t*r,z+q*r,mix(k,0x678d99,.192*max(0,-t))]
 })
}
function archRoof(g,x,y,z,w,d,high,colour){
 // Shallow rolled edges over the glazing. No planes across the window.
 for(const side of [0,1]){
  g.patch(18,1,(u,v)=>{
   const a=(u-.5)*2,h=1-a*a;
   return [x+(v-.5)*w,y+h*high-side*.105,z+a*d*.5,tint(colour,side?.673:1.04-.142*a)]
  })
 }
 for(const tip of [-1,1]){
  g.patch(18,1,(u,v)=>{
   const a=2*u-1;
   return [x+tip*w*.5,y+(1-a*a)*high-.105*v,z+a*d*.5,tint(colour,.99-.35*v)]
  });
  g.box(x,y-.042,z+tip*(d*.5-.017),w,.136,.045,tint(colour,.928))
 }
}
function body(o,index,paint,wash,glass=false,after){
 const car=consist[index],src=new Shape;
 const g=o.part(['山雀号','雏菊车','山湖线'][index]+(glass?' · 玻璃':''),glass,after);
 g.onDeck=true;paint(src,car);mount(g,src,car.center[0],index===0?.286:index===2?.055:0,car.center[2],1,car.angle);
 if(wash)W.brushSurface(g,wash,.841);
 return g
}
function engine(o){
 const {s,shift,part,wood,beam,core,cool,shade}=o,
 {steel,iron,blade,jade,cloud,ocean,nickel,honey,ember}=colour;
 const sill=railY+.956,post=0x246160;
 for(let car=0;car<3;car++){
  body(o,car,(g,c)=>{
   const x=c.sill-.243,buffer=sill-.054-(car===0?.286:car===2?.055:0);
   g.box(0,sill-.018,0,2*x,.131,2*c.w-.14,steel);
   // Recess the bottom frame to clear the rolling circle.
   g.box(0,sill-.225,0,x*2,.235,1.017,iron);
   for(const u of [-1,1]){
    g.box(0,sill+.061,u*(c.w-.062),x*2,.093,.086,car===2?cloud:ember);
    for(const f of [-1,1]){
     const a=.55*f;
     g.tube([u*x,buffer,a],[u*(x+.213),buffer,a],.084,.094,steel,9);
     g.ball(u*(x+.213),buffer,a,.034,.184,.164,iron,10,7)
    }
    g.box(u*x,.5*(sill+buffer),0,.098,.153+sill-buffer,2*c.w,car===2?cloud:ember)
   }
   g.box(0,sill+.11,0,2*x+.035,.076,2*c.w-.112,car?wood:jade)
  })
 }
 body(o,0,g=>{
  const Y=1.027;
  g.box(.512,.236,0,2.903,.39,1.545,ocean);
  barrel(g,.372,Y,0,[[-1.14,.768,jade],[.895,.768,jade],[.948,.764,honey],
   [.962,.773,steel],[.99,.809,steel],[1.646,.809,ocean],[1.76,.743,iron],
   [1.797,.695,blade],[1.827,.67,steel],[1.85,.01,steel]],32);
  for(const x of [-.633,.106,.832,1.331]){
   barrel(g,x,Y,0,[[-.04,.762,steel],[-.029,.801,nickel],[.022,.801,honey],[.044,.769,core]])
  }
  // Front inspection hatch, hinge and a small star lamp.
  barrel(g,2.239,Y,0,[[-.025,.531,iron],[0,.522,0x667c79],[.044,.493,steel],[.088,.038,iron]]);
  g.box(2.298,Y,0,.041,.106,.873,blade);
  for(let i=0;i<8;i++){
   const a=T*i/8;g.ball(2.218,Y+.608*sin(a),.608*cos(a),.031,.043,.043,nickel,7,4)
  }
  g.ball(2.335,Y,0,.094,.128,.128,honey,10,6);
  g.box(2.01,1.889,0,.296,.379,.23,steel);
  barrel(g,2.087,2.113,0,[[-.212,.041,steel],[-.106,.242,steel],[.101,.239,steel],
   [.143,.231,honey],[.175,.201,0xfbc876],[.191,.02,0xffefad]],22);
  g.turned(1.326,1.737,0,[[.331,0,iron],[.352,.086,steel],[.231,.205,steel],[.263,.772,ocean],
   [.419,.913,steel],[.418,.995,iron],[.405,1.014,honey],[.4,1.065,honey],[.308,1.068,iron],[.279,.902,0x1d3039],[.009,.864,iron]]);
  g.turned(-.24,1.63,0,[[.333,.033,jade],[.367,.21,post],[.331,.246,honey],[.308,.444,post],[.264,.558,jade],[.159,.637,post],[.011,.665,jade]]);
  const bell=.571;
  g.turned(bell,1.766,0,[[.055,.002,core],[.046,.157,wood],[.192,.17,honey],[.179,.218,wood],[.116,.262,honey],[.114,.392,wood],[.013,.453,honey]],14);
  g.box(-1.448,.511,0,1.471,.967,2.005,jade);
  for(const j of [-1,1]){
   for(const x of [-2.099,-.793])g.box(x,1.816,j*.952,.152,1.695,.121,post);
   g.box(-1.454,1.789,.952*j,.091,1.664,.102,0x9c6544);
   g.box(-1.445,1.017,.995*j,1.566,.091,.138,honey);
   g.box(-1.445,2.533,.977*j,1.589,.238,.123,jade);
   g.box(-1.42,.891,1.017*j,1.52,.036,.027,cloud);
   g.tube([-.862,.693,1.022*j],[1.925,.693,1.022*j],.041,.041,honey,8);
   for(const x of [-.56,.512,1.58])g.tube([x,.693,j*.574],[x,.693,j*1.019],.035,.035,nickel,7);
   g.box(-1.439,.527,j*1.019,.491,.241,.042,ocean);
   g.ball(-1.446,.527,1.043*j,.128,.083,.026,honey,11,5)
  }
  g.box(-1.427,2.512,0,1.586,.223,2.046,jade);
  archRoof(g,-1.446,2.69,0,1.861,2.426,.222,ocean);
  g.box(-1.436,2.933,0,.745,.076,.761,steel);
  for(let i=0;i<7;i++){
   const k=(i-3)*.206;
   g.tube([2.282,-.081,k*1.23],[2.572,-.53,k],.044,.04,ember,6)
  }
  g.box(2.564,-.526,0,.064,.052,1.459,ember)
 });
 const glass=shift(0x839197,0x87b7b3);
 body(o,0,g=>{
  for(const side of [-1,1]){
   const x=-1.449+side*.674,z=side*.924;
   g.panel([-2.085,1.023,z],[-.799,1.023,z],[-.799,2.434,z],[-2.085,2.434,z],tint(steel,.678,.94),tint(glass,.966,.902));
   g.panel([x,1.023,-.913],[x,1.023,.913],[x,2.434,.913],[x,2.434,-.913],tint(steel,.78,.961),tint(glass,1,.84))
  }
 },null,true)
}
// This is the same posy that rides out of the top wicker basket.
// Its base, linen bow, five daisies and single red poppy travel as one.
// Close enough to see the light come through an individual petal.
// The petal curls back at both edges, with a shallow fold at the base.
function daisy(g,x,y,z,w,paint,honey,angle,tilt,n){
 const c=cos(tilt),s=sin(tilt);
 const at=(a,b,d)=>[x+w*a,y+w*(b*c-d*s),z+w*(d*c+b*s)];
 for(let i=0;i<n;i++){
  const a=angle+T*i/n,q=cos(a),p=sin(a);
  const length=.936+.062*cos(i*2.3+angle);
  g.patch(9,8,(u,v)=>{
   const face=sin(T*u),edge=cos(T*u),rise=sin(PI*v);
   const r=length*(.159+.871*v),cross=edge*sqrt(rise)*(.193+.113*v)*(7.6/n);
   const h=.106+.192*v*v+.086*face*rise+.09*edge*edge*rise+.064*cos(3*a)*v;
   const shade=.741+.222*v+.081*face+.036*cos(a-.41)-.052*rise*cos(edge*PI*2);
   return [...at(q*r-p*cross,h,p*r+q*cross),tint(paint,shade)]
  })
 }
 g.patch(18,8,(u,v)=>{
  const a=T*u,b=PI*(v-.5),r=.343*cos(b);
  return [...at(r*cos(a),.141+.221*sin(b),r*sin(a)),tint(honey,.789+.237*v+.08*cos(a-.57))]
 });
 for(let i=0;i<11;i++){
  const a=i*2.4,r=.223*sqrt(i/10);
  const p=at(r*cos(a),.359-.988*r*r,r*sin(a));
  g.ball(...p,.037*w,.036*w,.033*w,i%3?0xf5bb58:0xffd675,6,4)
 }
}
function posy(g,o){
 const {leaf,light,flax}=o,{honey,ember,jade}=colour;
 const stem=0x528156;
 for(let j=0;j<6;j++){
  const a=j*2.399,r=.119+.224*sqrt(j/5),x=r*cos(a),z=r*sin(a)*.756;
  const h=1.027+.087*sin(j*1.73)-r*.421;
  g.tube([0,.013,0],[x,h,z],.023,.016,stem,7);
  W.breakfast.spray(g,x*.656,h*.564,z*.618,.351,a+.19,.469,j%2?leaf:light,.327);
  daisy(g,x,h,z,.177+.046*cos(a),j===3?0xe05b42:0xfff7df,honey,a,1.126+.176*sin(j*3.17),j===3?6:8)
 }
 g.patch(28,6,(u,v)=>{
  const a=T*u,h=v*(.453+.143*sin(4*a+.571)),r=.069+.386*h;
  return [r*cos(a),.096+h,r*sin(a),tint(0xe5be86,.924+.117*cos(a+1.316)+.066*sin(5*a))]
 });
 g.turned(0,.193,0,[[.116,0,jade],[.132,.061,0x579388],[.131,.073,jade]],20);
 for(const dir of [-1,1]){
  g.patch(18,3,(u,v)=>{
   const a=T*u;
   return [dir*(.113-.116*cos(a)),.241+.056*sin(a)+.031*cos(a)+.046*(v-.5),
    .143+.041*cos(a),tint(0x589c95,.936+.171*v)]
  })
 }
 g.ball(0,.234,.174,.054,.058,.046,0x487a74,9,6)
}
function trainCoaches(o){
 const {wood,beam,core,flax,teal,shift}=o,{ocean,steel,jade,honey,nickel,ember,cloud}=colour;
 // A low-sided luggage van keeps the flower boxes visible to a small
 // child. The centre gate hinges down only on the platform side.
 body(o,1,g=>{
  for(const z of [-.947,.947]){
   for(const i of [0,1,2]){
    const y=.138+.194*i;
    if(z<0)g.box(0,y,z,3.644,.181,.116,tint(wood,1.084-.071*i));
    else for(const f of [-1,1])g.box(1.316*f,y,z,1.067,.181,.116,tint(wood,1.084-.071*i))
   }
   for(const u of [-1.764,-.819,.819,1.764]){
    g.box(u,.401,z,.105,.726,.172,jade);
    for(const y of [.144,.572])g.ball(u,y,z+.092,.038,.038,.017,honey,9,5)
   }
   for(const f of [-1,1])g.box(1.308*f,.674,z,1.087,.078,.149,core);
   if(z<0)g.box(0,.674,z,1.555,.078,.149,core)
  }
  for(const x of [-1.76,1.76]){
   g.box(x,.361,0,.124,.651,1.831,beam);
   g.box(x,.709,0,.146,.076,1.954,wood)
  }
  for(let i=0;i<14;i++){
   const x=(i-6.5)*.243;
   g.box(x,.038,0,.233,.032,1.72,tint(wood,.879+.049*sin(i*6.85)))
  }
  for(const q of [-1,1])basket(g,1.176*q,.053,-.019,.459,wood,beam,flax,false);
  // Socket below the tied bouquet.
  g.turned(0,.053,0,[[.215,0,jade],[.204,.123,jade],[.232,.167,honey],[.194,.177,flax],[.171,.011,ocean]],18)
 });
 const gate=o.part('行李车 · 翻板',false,(n,t)=>{
  const open=o.s.rackOpen||0;n.setPosition(0,.064,consist[1].inset+.948);
  n.setRotationFromEuler(93*open,0,0)
 });
 gate.onDeck=true;
 for(let j=0;j<3;j++)gate.box(0,.098+.19*j,0,1.459,.177,.112,tint(wood,1.064-.064*j));
 gate.box(0,.611,0,1.466,.076,.127,core);
 for(let q of [-1,1]){
  gate.box(q*.531,.292,.066,.086,.587,.041,jade);
  gate.tube([q*.539-.136,0,.03],[q*.539+.136,0,.03],.062,.062,nickel,12)
 }
 // Long, dark green passenger coach with real mullions and an open aisle.
 body(o,2,g=>{
  for(let f of [-1,1]){
   const z=f*.974;
   g.box(0,.473,z,4.067,.845,.128,jade);
   g.box(0,.194,z+f*.068,4.094,.103,.039,teal);
   g.box(0,.884,z,4.108,.163,.158,cloud);
   g.box(0,.779,z+.082*f,4.126,.058,.032,honey);
   g.box(0,2.183,z,4.097,.183,.145,cloud);
   for(let j=0;j<7;j++){
    const x=(j-3)*.664;
    g.box(x,1.53,z,.094,1.173,.096,cloud);
    g.box(x,1.504,z+f*.059,.043,1.149,.039,wood);
    if(j>0)g.box(x-.331,1.795,z,.624,.054,.059,core)
   }
   g.box(0,2.256,z,4.116,.068,.158,ember);
   const x=f*1.989;
   for(const d of [-1,1]){
    g.box(x,1.131,d*.617,.116,2.184,.728,jade);
    g.tube([x+d*.13,.193,d*.43],[x+d*.13,1.851,d*.43],.036,.039,honey,10)
   }
   g.box(x,2.056,0,.143,.339,1.919,jade);
   g.box(x,.879,0,.051,1.645,.537,core);
   for(const a of [-1,1])g.box(x,.283,a*.584,.221,.084,.721,steel)
  }
  archRoof(g,0,2.411,0,4.327,2.239,.351,ocean);
  for(let j=0;j<5;j++){
   const x=(j-2)*.714;
   for(const q of [-1,1]){
    g.box(x,.552,q*.546,.543,.237,.647,beam);
    g.box(x-.249,.845,q*.546,.089,.691,.655,core)
   }
  }
  for(const x of [-1.47,0,1.47]){
   g.box(x,2.768,0,.396,.149,.43,steel);
   g.box(x,2.858,0,.464,.07,.511,nickel)
  }
 });
 body(o,2,g=>{
  for(const f of [-1,1])for(let i=0;i<6;i++){
   const x=(i-2.5)*.664,z=f*.943;
   g.panel([x-.307,.951,z],[x+.307,.951,z],[x+.307,2.106,z],[x-.307,2.106,z],
    tint(0x447072,1,.57),tint(shift(0xd3b796,0xbedcce),1,.764))
  }
 },null,true)
}

// Arc-length courses are laid from the platform edge. They extend past the
// board on all four sides. The edge stones and the locomotive use this
// same datum, including through the turn.
// The cobalt insets are part of the platform. A cleared leaf never
// takes its piece of glazed stone with it, even after a cold resume.
function insets(o){
 const targets=o.k===1?[9,10,11,16,23,30,37,38,39]:o.k===3?[8,16,23,33,40]:[];
 if(!targets.length)return;
 const tiles=o.part('月台 · 落叶下面的青瓷花砖');
 const ink=0x396f83,white=0xf9edcf,sea=0x66a39c;
 for(const i of targets){
  const x=i%7-3,z=floor(i/7)-3;
  const dot=(a,r,y)=>[x+cos(a)*r,y,z+sin(a)*r];
  tiles.patch(32,3,(u,v)=>{
   const a=T*u,r=.441*(1-.101*cos(a*4));
   return [...dot(a,r*v,.006+.004*(1-v)),v===1?sea:white]
  });
  for(let j=0;j<4;j++){
   const a=PI*(.25+.5*j);
   tiles.panel(dot(a,.105,.012),dot(a-.337,.224,.012),dot(a,.421,.012),dot(a+.337,.224,.012),ink,sea)
  }
  tiles.ball(x,.012,z,.094,.003,.094,ink,10,4)
 }
}
function stoneLanding(o){
 insets(o);
 const {part,shift,flax,teal,shade,wood,cool,leaf,light}=o;
 const paving=part('月台 · 迎着阳光的浅石板'),wall=part('临谷一面 · 毛石承台'),
       capping=part('月台边缘 · 陶片路签'),ao=part('月台缝里的草',true);
 const L=9.675,F=1.568,B=14.435,rs=random(1351);
 const grout=shift(0xb99c85,0xc5b69d),marble=shift(0xe1c198,0xe7d6b2),
       dun=shift(0xb58165,0xc48c62),dusk=shift(0x6b594d,0x69645c);
 const a=(l,d,y)=>arc(l,y,d);
 function face(g,px,pz,qx,qz,y,z,b,t){
  const n=max(1,Math.ceil(abs(qx-px)*2.6));
  g.patch(n,1,(u,v)=>[...a(px+(qx-px)*u,pz+(qz-pz)*u,y+(z-y)*v),v?t:b])
 }
 for(const d of [F+.11,B-.03])face(wall,-L,d,L,d,-.502,-.048,tint(dun,.81),grout);
 for(const l of [-L,L])face(wall,l,F+.11,l,B-.03,-.502,-.05,dusk,grout);
 wall.patch(86,1,(u,v)=>[...a((2*u-1)*L,F+.111+(B-F-.151)*v,-.018),grout]);
 for(let i=0;i<26;i++){
  const l=2*L*(i+.5)/26-L;
  wall.box(...arc(l,-.981,1.915),.836,1.704,.435,tint(dun,.82+.21*rs()),l/R);
  if(i%4===0)wall.box(...arc(l,-1.031,1.977),.348,1.522,.59,tint(dun,.797),l/R)
 }
 const strip=(g,lo,hi,p,q,base,e=.013,h=0)=>{
  const nx=max(2,Math.ceil((hi-lo)*1.827));
  // Inset chip bevels catch the sunlight at the rim without a black joint.
  g.patch(nx+2,3,(u,v,i,j)=>{
   const l=i===0?lo:i===nx+2?hi:lo+e+(hi-lo-2*e)*(i-1)/nx;
   const d=[p,p+e,q-e,q][j],edge=j===0||j===3||i===0||i===nx+2;
   const t=edge?(j===0?.896:i===0?.947:1.027):1-.013*(v+u-1);
   return [...a(l,d,h-(edge?.011:0)),tint(base,t)]
  });
 };
 for(let i=0;i<27;i++){
  const x=-L+2*L*i/27,b=-L+2*L*(i+1)/27;
  const f=tint(flax,.872+.088*rs());
  strip(capping,x,b-.011,F,F+.451,f,.021,.009);
  face(capping,x,F,b-.009,F,-.144,.001,dun,marble);
  strip(capping,x,b-.008,F+.463,F+.544,i%3===1?flax:cool,.008);
  if(!(i%3)){
   const U=(x+b)/2;
   for(const r of [-1,1])for(const j of [-1,1]){
    const s=U+r*.133,d=F+.221;
    capping.panel(a(U,d,.012),a(s,d,.012),a(U,d+j*.131,.012),a(U,d,.012),teal,cool)
   }
  }
 }
 const rows=15;
 for(let i=0;i<rows;i++){
  const v=F+.551+i*(B-F-.551)/rows,w=F+.551+(i+1)*(B-F-.551)/rows;
  let l=-L;
  while(l<L-.06){
   let length=l===-L&&i%2?.571:1.072+rs()*.447;
   let r=min(L,l+length);if(r>L-.538)r=L;
   const d=sin(l*.46+v*.56),m=value(l*.215,v*.287);
   const f=.945+.059*m+rs()*.034+.021*d;
   const c=mix(marble,shift(0xc4a487,0xcebc94),.043+.104*rs());
   strip(paving,l,r-.005,v,w-.005,tint(c,f));
   l=r
  }
 }
 W.brushSurface(paving,'stone',.48);
 W.brushSurface(wall,'stone',.871)
}
// A turn of the flag never moves the switch points. The brass lever is
// out on the near platform. Only actual matches lift signals or load bags.
function whistle(o){
 const {part,s,wood,beam,core,flax,cool,teal,k,shift}=o;
 const {jade,steel,cloud,ember,ocean,nickel,honey}=colour;
 let head=0,release=-4;
 const trail=Array.from({length:9},()=>({x:0,z:0,t:-8}));
 function clear(){for(const p of trail)p.t=-8;head=0;release=-4}
 s.prints={stamp:0,held:false,indent:0,
  clear(){clear();this.held=false;this.stamp++},
  press(x,z,t){
   if(s.reduced||s.exitAt>=0)return;
   if(!this.held){this.clear();this.held=true}
   const p=trail[head];
   if(t-p.t<.076&&hypot(x-p.x,z-p.z)<.146)return;
   head=(head+1)%trail.length;
   Object.assign(trail[head],{x,z,t});this.stamp++
  },
  lift(t,kept){if(!kept||s.reduced){this.clear();return}if(!this.held)return;
   this.held=false;release=t;this.stamp++},
  changing(t){return t-release<.63&&!this.held}
 };
 const target=[-1.738,.849,4.481];
 pulse(o,target);
 const basic=s.reset,step=s.step,flip=s.pulse;
 const time=[2.16,2.36,2.49,3.246,5.373][k];
 const run=k===4?20.514:0;
 s.reset=(v,t)=>{
  basic(v,t);s.rackOpen=0;s.waved=0;s.hoist=0;s.railHorn=false;s.clearance=0;s.parked=true;s.rolling=0;
  s.inbound=null
 };
 s.reset({},0);
 s.pulse=t=>{flip(t);window.__windHost?.sceneAccent?.('cloudrail',.373)};
 const normal=q=>clip((q-.287)/.713);
 // Integral of a two-sided rounded acceleration profile. A full
 // shuttle cycle ends at rest above the landing out on the lake.
 function trip(q){
  const u=normal(q),a=.216,b=.221,top=1/(1-.5*(a+b));
  const area=(x,length)=>.5*(x-length/PI*sin(PI*x/length));
  return run*top*(u<a?area(u,a):u>1-b?1-.5*(a+b)-area(1-u,b):u-.5*a)
 }
 s.track=trip;s.length=run;
 s.cartFrame=n=>{
  n.setPosition(...arc(s.ride));n.setRotationFromEuler(0,s.ride/R*D,0)
 };
 s.step=(t,v)=>{
  step(t,v);
  const age=s.exitAt<0?-1:s.reduced?time:max(0,t-s.exitAt),q=clip(age/time);
  const motion=1-ease(.116,1.628,t-s.flash);
  s.waved=s.reduced?0:motion*sin((t-s.flash)*7.861);
  s.ride=s.inbound??trip(q);
  s.rolling=s.reduced?0:run*(trip(min(1,q+.0001))-trip(max(0,q-.0001)))/(.0002*time*max(run,1));
  s.parked=s.rolling<.001;
  s.hoist=ease(.125,min(1.926,.68*time),age);
  s.clearance=ease(.313,1.041,age);
  s.rackOpen=k===3?(1-ease(1.993,2.597,age))*ease(-.002,.573,age):0;
  if(!s.railHorn&&s.ride>.026){
   s.railHorn=true;window.__windHost?.sceneAccent?.('cloudrail',-.217)
  }
 };
 const leaving=s.begin;
 s.begin=t=>{leaving(t);return 1000*time};
 s.endYaw=-14.761;
 s.follow=view=>{
  const {yaw,pitch,aim,distance}=view;
  return q=>{
   const l=trip(q),[x,,z]=arc(l),h=smooth(q),p=sin(PI*h);
   const see=k===4?ease(0,.39,q):ease(.013,.78,q);
   // At unloading distance the frame belongs to the van. On the bend
   // the camera lags a little, then looks along the curve to the pier.
   s.finishX=x+.451*h;
   s.liftLens=.756*see+.197*p-.276*h;
   view.aim=aim+(Z-aim)*see+z-Z;
   view.distance=distance-(k===4?9.927:11.473)*see+(k===4?4.038:0)*h;
   view.pitch=pitch-3.629*see+2.583*p;
   view.yaw=yaw*(1-.713*see)+.752*l/R*D-3.8*p;
   view.setLens(0)
  }
 };
 // Pleated, two-sided signal cloth on a swivel, with a real hub.
 const [x,y,z]=target;
 const mast=part('发车旗 · 立轴和回位簧');
 mast.turned(x,0,z,[[.324,0,core],[.333,.047,steel],[.311,.106,jade],[.115,.117,cool]],18);
 let lift=0,stem=null,swivel=null,direction=0;
 const pose=()=>{
  if(!stem||!swivel)return;
  const height=.149+(y-.149)*lift;
  stem.setPosition(x,height-.061,z);
  swivel.setPosition(x,height,z);
  swivel.setRotationFromEuler(-90+lift*(51+direction*.184),
    lift*(19*sin(s.angle)-22+direction*.81),lift*(13*s.waved-4*s.hoist))
 };
 s.extendControl=q=>{lift=q;pose()};
 const sliding=part('发车旗 · 套管',false,n=>{stem=n;pose()});
 sliding.turned(0,0,0,[[.081,-.761,core],[.095,-.083,beam],[.102,-.049,honey],[.072,.02,wood]],13);
 sliding.ball(0,.021,0,.093,.091,.096,jade,9,6);
 const flag=part('发车旗 · 风从湖上吹来',false,(n,t,v)=>{
  s.step(t,v);swivel=n;
  direction=s.reduced?0:10*sin(t*1.871)+8*cos(t*2.61)+s.waved*31;pose()
 });
 flag.tube([0,-.213,0],[0,.514,0],.051,.039,wood,9);
 flag.ball(0,.529,0,.083,.083,.083,honey,10,7);
 flag.patch(17,9,(u,v)=>{
  const d=u*(.796-.166*(1-abs(v*2-1))),w=sin(T*u*.908+.677*v);
  return [.024+d,-.147+.592*v+.125*u+.056*w,.046*w+.071*u*u-.079*v,
   u<.143||v>.29&&v<.686&&u>.48&&u<.65?flax:tint(ember,1.071+.13*w)]
 });
 for(let i=0;i<trail.length;i++){
  const p=trail[i],a=i*2.3999;
  const fleck=part('月台 · 脚边的落叶 '+(i+1),false,(n,t)=>{
   const u=(t-p.t)/.571;
   n.active=!s.reduced&&u>=0&&u<1&&s.exitAt<0;
   if(!n.active)return;
   const d=.145+.324*u,w=1-ease(.533,1,u);
   n.setPosition(p.x+d*cos(a)+.221*u,.027+.146*sin(PI*u),p.z+d*sin(a));
   n.setScale(w,w,w);n.setRotationFromEuler(36*sin(u*PI),a*D+112*u,34*sin(T*u))
  });
  fleck.patch(4,4,(u,v)=>{
   const h=sin(PI*v),c=i%3?0xde9138:0xcdb951;
   return [(u-.5)*.119*h,.028*abs(2*u-1)*h+.035*v*v,(v-.5)*.197,tint(c,.84+.233*u+.174*v)]
  })
 }
}

// The fourth consignment goes in the centre socket. The last two line
// up with the baskets on the left and right. A moving board piece is
// handed over to the train only when the real post reaches its last cell.
function cargo(o,single,g){
 if(single){posy(g,o);return}
 const {steel,cloud,jade,honey}=colour;
 const {wood,beam,flax}=o;
 const crate=new Shape;
 slab(crate,0,0,0,.681,.428,.476,.079,0x81503b,0xbb7447,beam,.037,3);
 slab(crate,0,.349,0,.683,.073,.483,.044,0xa56842,0xc38355,beam,.012,3);
 for(const f of [-1,1]){
  crate.box(f*.204,.216,0,.063,.433,.492,flax);
  crate.box(f*.204,.337,.256,.061,.057,.029,honey);
  crate.ball(f*.099,.527,0,.041,.033,.033,jade,8,5);
  crate.box(f*.099,.462,0,.041,.133,.064,steel)
 }
 crate.tube([-.098,.531,0],[.098,.531,0],.033,.033,jade,8);
 crate.box(0,.239,.244,.162,.111,.022,cloud);
 crate.box(.042,.239,.257,.049,.046,.011,jade);
 mount(g,crate,0,0,0,1)
}
W.bridgeCargo=single=>{
 const g=new Shape();cargo(morning({ordinal:single?4:5},false),single,g);return g
};
W.stationSlot=lane=>lane<0?[0,.228,consist[1].inset-.008]:[(lane?1:-1)*1.176,.377,consist[1].inset-.019];
W.platformOrigin=l=>({xyz:arc(l),yaw:l/R});
function consignments(o){
 const {part,s,k,wood,beam,teal,core,flax}=o;
 const {cloud,steel,jade,honey,ember}=colour;
 const slot=W.stationSlot;
 const end=lane=>slot(k===3?-1:lane);
 s.socket=end;
 // The case clears the wooden side. Its proper scale is reached before
 // it touches down. For a bouquet this clears both wrapping and flowers.
 s.freight=(cart,p,lane,a,b,c)=>{
  const flower=k===3,q=end(lane),w=flower?.658:.858;
  const h=ease(.174,.844,p),up=ease(0,.368,p)*(1-ease(.663,1,p));
  const z=q[2]+Z;
  const height=b+(q[1]-b)*h+(flower?1.194:1.163)*up;
  cart.setPosition(a+(q[0]-a)*h,height,c+(z-c)*h);
  const f=w+(1-w)*ease(0,.443,p);
  cart.setScale(f,f,f);cart.setRotationFromEuler(5.1*sin(T*p)*up,-7*sin(PI*p),3.8*sin(PI*p));
  return [a+(q[0]-a)*h,height,c+(z-c)*h,f]
 };
 const packet=(i,single)=>{
  const src=part(single?'雏菊 · 在车窗下':'旅箱 · '+(i+1),false,(n,t,v)=>{
   n.active=!s.vanLift&&(single?k===4||k===3&&!!v?.docked?.[0]:k===4&&!!v?.docked?.[i]);
   if(n.active)n.setPosition(...slot(i))
  });
  src.onDeck=true;
  cargo(o,single,src)
 };
 if(k>=3)packet(-1,true);
 if(k===4){packet(0,false);packet(1,false)}
 // Mechanical semaphore arms start horizontal. When the third goal is
 // fulfilled, all three expose a pale signal face above the stop.
 const posts=part('站台 · 信号柱'),contact=part('发车信号的投影',true);
 for(let j=0;j<3;j++){
  const x=2.207+j*.741,y=1.394+.213*j,z=-4.795-.081*j;
  const frame=part('站台信号臂 '+(j+1),false,(n,t)=>{
   const lit=k===2||k===4;
   const a=lit?(s.lit<=j?0:s.reduced?1:ease(0,.433,t-s.at[j])):s.clearance;
   n.setPosition(x,y,z+.032);n.setRotationFromEuler(0,0,53*a+5.64*sin(a*PI))
  });
  posts.turned(x,0,z,[[.174,0,steel],[.166,.119,jade],[.09,.167,coolAt(j)],[.051,y+.144,flax],[.009,y+.176,honey]],10);
  posts.box(x,y-.226,z,.127,.096,.132,core);
  contact.fade(x-.29,.011,z+.082,.508,.167,core,.413,8);
  frame.box(.251,0,.058,.61,.162,.091,ember);
  frame.box(.382,0,.058,.123,.164,.094,cloud);
  frame.ball(0,0,.104,.108,.108,.049,steel,12,6);
  frame.ball(0,0,.141,.067,.067,.038,honey,10,6);
  frame.box(-.143,.003,.062,.104,.139,.096,jade);
 }
 function coolAt(i){return i===1?wood:teal}
 const bright=part('放行 · 琥珀玻璃灯',true,(n,t)=>{
  n.active=k===4?s.lit===3&&s.delivered===2:k===2?s.lit===3:s.exitAt>=0;
  if(!n.active)return;
  n.setPosition(3.686,2.125,-4.933);
  const w=s.reduced?1:1+.063*sin(t*3.441);
  n.setScale(w,w,w)
 });
 for(const r of [.092,.13,.194])
  bright.ball(0,0,0,r,r,r,r<.12?0xfff8bf:tint(0xffd758,1,.265),11,7);
 // Steam is left in the world at the chimney's earlier position. The
 // rear coach may run under an old puff. It never advances with the cab.
 const engine=consist[0],stack=stock(1.326,3.085,0,engine);
 for(let j=0;j<6;j++){
  const steam=part('烟囱 · 白汽 '+j,true,(n,t)=>{
   const clock=s.reduced?.013:t;
   const phase=clock*.593+j/6,u=phase-floor(phase);
   const age=u/.593,depart=s.exitAt<0?0:t-age-s.exitAt;
   const l=s.inbound!=null?s.ride:s.reduced?s.ride:s.track(clip(depart/5.373));
   const [x,y,z]=revolve(...stack,l);
   const w=(.15+.614*u)*(1-ease(.571,1,u))*ease(0,.061,u);
   n.active=w>.006;
   if(!n.active)return;
   n.setPosition(x-1.465*u-.296*u*u,y+.019+3.025*u,z-.63*u+.16*sin(2.516*u+j));
   n.setScale(w*1.047,w,w*.941);
   n.setRotationFromEuler(0,31.827*j,29*u)
  });
  steam.ball(0,0,0,1.1,.826,.804,tint(0xfff8df,1,.297),9,6);
  steam.ball(.541,.291,0,.673,.601,.601,tint(0xe7f3ef,1,.237),8,5)
 }
}
// The working jib is bolted to the offside of the van. It follows
// the actual case, never a copy; its line stays vertical while the
// boom telescopes. At rest it folds above the rear plank.
function winch(o){
 const {s,k,part,beam,core,flax}=o;
 if(k<3)return;
 const {jade,honey,steel,cloud,ocean}=colour;
 const z=consist[1].inset-.814,p=[-.009,2.817,z],tip=[1.253,2.642,z];
 let q=tip,tie=null;
 function fixed(name,animate){
  const g=part(name,false,animate);g.onDeck=true;return g
 }
 const beamHead=fixed('行李车 · 绞盘');
 beamHead.tube([p[0],.041,p[2]],p,.086,.056,jade,10);
 beamHead.tube([p[0],2.644,p[2]],p,.104,.104,honey,12);
 beamHead.ball(...p,.127,.107,.116,jade,12,8);
 for(let f of [-1,1]){
  beamHead.tube([f*.634,.317,z],[p[0],1.68,p[2]],.035,.03,beam,8)
 }
 const link=(n,b,c)=>{
  const x=c[0]-b[0],y=c[1]-b[1],z=c[2]-b[2],l=hypot(x,y,z);
  n.active=l>.012;if(!n.active)return;
  n.setPosition(...b);n.setRotationFromEuler(-atan2(y,hypot(x,z))*D,atan2(x,z)*D,0);
  n.setScale(1,1,l)
 };
 const pole=fixed('行李车 · 伸臂',n=>link(n,p,q));
 pole.tube([0,0,0],[0,0,.565],.065,.052,jade,10);
 pole.tube([0,0,.537],[0,0,.582],.067,.067,honey,9);
 pole.tube([0,0,.58],[0,0,1],.043,.031,steel,9);
 const wheel=fixed('行李车 · 滑轮',n=>n.setPosition(...q));
 wheel.ball(0,-.028,0,.084,.098,.064,honey,10,7);
 wheel.tube([0,-.022,-.084],[0,-.022,.084],.041,.041,steel);
 const rope=fixed('行李车 · 棉绳',n=>{
  if(tie)link(n,q,tie);else n.active=false
 });
 rope.tube([0,0,0],[0,0,1],.019,.019,flax,7);
 const hook=fixed('行李车 · 抓钩',n=>{
  n.active=!!tie;if(tie)n.setPosition(...tie)
 });
 hook.turned(0,0,0,[[.092,.014,honey],[.091,.062,jade],[.031,.112,steel],[.007,.116,flax]],12);
 const take=s.freight;
 s.freight=(cart,progress,lane,a,b,c)=>{
  const u=clip((progress-.26)/.549);
  const grasp=ease(.172,.261,progress)*(1-ease(.809,.928,progress));
  // The case arrives at the edge still in exactly the same state and
  // scale as on its last grid square. Return the empty hook afterwards.
  const [x,y,depth,w]=take(cart,u,lane,a,b,c);
  const out=ease(.004,.173,progress)*(1-ease(.921,1,progress));
  q=[tip[0]+(x-tip[0])*out,tip[1]+.176*out,tip[2]+(depth-Z-tip[2])*out];
  tie=grasp>0?[x,q[1]+(y+w*(k===3?1.07:.552)-q[1])*grasp,depth-Z]:null
 };
 // The same jib lifts the three bundles clear of the parapet at the lake.
 // The remote train is stopped, so head and catch are in carriage space.
 s.castOff=(top,catchAt,arrival,reeve)=>{
  q=tip.map((v,i)=>v+(top[i]-v)*arrival);
  tie=reeve>0?q.map((v,i)=>v+(catchAt[i]-v)*reeve):null;
  return {head:q,tie,anchor:p,park:tip}
 };
 const reset=s.reset;
 s.reset=(v,t)=>{q=tip;tie=null;reset(v,t)}
}

// Along the lake. The near cut on the outside of the curve carries the
// platform. Looking back from the line exposes the piers below it.
function* gorge(o){
 const {s,k,part,shift,shade,flax,sea,haze,leaf,light}=o;
 const rs=random(34978);
 const water=part('穿过桥洞的山湖'),wake=part('风里的细浪',true,(n,t)=>{
  n.setPosition(s.reduced?0:.243*sin(t*.373),0,s.reduced?0:.217*cos(t*.443))
 });
 const bed=part('露水 · 候车台下的苍石'),mist=part('清晨未散的云海'),far=part('云背后 · 两道雪岭');
 const crag=shift(0x51676b,0x48716f),grey=shift(0x8e897b,0x999d83);
 const pass=W.breakfast.highPass(o);
 const lake=-12.956;
 yield;
 yield* water.sheets(101,77,(u,v)=>{
  const x=(u-.5)*115,z=-67+v*109;
  const d=cos(.727*x+2.643*z)+.487*sin(1.89*z-1.043*x);
  const w=.373*value(.139*x+z*.021,z*.344)+.0394*d;
  const p=cos(.16*x-.932*z);
  return [x,lake+.048*d,z,tint(mix(mix(crag,sea,.43+w),haze,.078+.282*ease(21,53,hypot(x,z+15))),1+.036*p)]
 });
 yield;
 for(let j=0;j<361;j++){
  const x=38*rs()-11,z=-34+39*rs(),l=.346+rs()*2.03;
  const y=lake+.076;
  wake.panel([x-l,y,z],[x,y,z-.061],[x+l,y,z],[x,y,z+.062],tint(flax,1,.147),tint(0xe5f6e8,1,.424))
 }
 for(let i=0;i<3;i++){
  const profile=(theta,v)=>{
   const x=cos(theta),z=sin(theta);
   const step=i*9.14+.094;
   const nose=cos(theta*7.0+step)+.227*sin(theta*17+step)+.12*cos(theta*26+step);
   const fold=value(33*x+step,34*z)-.5+.231*sin(42*theta+step)+.116*cos(70*theta+step);
   const spur=i===1?3.37*exp(-(((theta-4.77)*6.914)**2))-3.03*exp(-(((theta-5.044)*8.84)**2)):
    i===2?2.753*sin(theta*8.0+.219)+.762*cos(17*theta):2.197*sin(14*theta+1.114)+1.714*cos(21*theta+1.81)
    +3.348*max(0,1-abs(theta-4.956)*10.94)+1.241*max(0,1-abs(theta-5.058)*22.671)
    +1.224*max(0,1-abs(theta-4.861)*18.642)-.538;
   const notch=i===1?-1.764*exp(-(((theta-4.853)*49.14)**2)):0;
   const top=spur+notch+[8.214,2.424,-.59][i]+(2.891-.554*i)*nose+(2.053-.273*i)*sin(theta*5.0-step)+(2.326-.487*i)*fold;
   const h=lake-1.84+(top-lake+1.84)*v;
   // The orbit stands on the same side as the station. Keep the near
   // half of all three rings behind the dolly, even at the last turn.
   const r=48.6-i*8.26+(20.7+5.13*i)*ease(-.35,.881,z)+13.08*v+1.253*cos(4*theta-step)+.731*sin(7*theta+v*2)+1.142*nose;
   return [x*r,h,z*r-18,pass.slope(i,theta,v,h,top,7.26)]
  };
  yield;
  const start=far.positions.length/3;
  const xs=Array.from({length:293},(_,i)=>{
   const a=T*i/292;
   return a-.609*cos(a)+.031*sin(2*a)
  });
  yield* far.sheets(292,19,(u,v,k)=>profile(xs[k],v));
  {
   yield;
   // Downward facets grow from the ridge. The thin edge of the fold
   // faces the sun, with a blue shadow on its longer sheltered face.
   const point=(a,v,d,h,paint)=>{
    if(a>xs[292])a-=T;
    let l=0,r=292;
    while(r>l+1){const k=(r+l)>>1;if(xs[k]>a)r=k;else l=k}
    const u=clip((a-xs[l])/(xs[l+1]-xs[l])),y=clip(v)*19,b=min(18,floor(y)),z=y-b;
    const k=start+293*b+l,j=k+(z>u?293:1);
    const f=(m,n,t)=>m[k*n+t]*(1-max(z,u))+m[j*n+t]*abs(z-u)+m[(k+294)*n+t]*min(z,u);
    const x=f(far.positions,3,0),p=f(far.positions,3,1),w=f(far.positions,3,2);
    const col=paint||[f(far.colors,4,0),f(far.colors,4,1),f(far.colors,4,2),1];
    return [x-d*cos(a),p+h,w-d*sin(a),col]
   };
   const brush=random(17881+i*97);
   const accent=(a,t,w,lean,height,shadow)=>{
    const col=i===0?(shadow?shift(0x94b1bf,0x84abc8):shift(0xffefdc,0xfffdf1)):shadow?shift(0x3c6483,0x30627b):i===1?shift(0x9cb8b0,0x9ac8b3):shift(0xb8c480,0xd0de8b);
    const spine=v=>a+lean*(1-v)+w*.147*sin(13*v+.41*a);
    const u0=shadow?.333:.743;
    far.patch(9,21,(u,v)=>{
     const r=t-height*(1-v);
     const inset=(i===0?.384:.142)+.154*ease(.06,.56,v);
     const theta=spine(v)+(u-u0)*w*(.08+.92*sin(PI*v));
     const [x,b,z,base]=point(theta,r,inset,-.019-.012*cos(u*5+v*2));
     return [x,b,z,mix(base,col,clip((.185+.594*v+.276*sin(v*PI))*(shadow?.69-.249*u:.842-.292*u)*(.41+.59*sin(PI*u))))]
    })
   };
   if(i===0){
    for(const line of [[4.953,.991,.054,-.124,.304,1],[4.956,.994,.053,.085,.341,0],
     [4.853,.988,.043,.071,.227,0],[5.053,.987,.053,.126,.268,1],
     [5.251,.984,.101,-.136,.428,1]])accent(...line);
    continue
   }
   const ss=i===1?[
    [4.697,.964,.117,-.091,.411,1],[4.773,.997,.061,.099,.277,0],
    [4.846,.942,.085,-.035,.306,1],[4.923,.996,.062,.111,.319,0],
    [5.037,.949,.084,.17,.267,1],[5.22,.992,.14,-.072,.37,0]
   ]:[
    [4.724,.977,.078,-.162,.254,0],[4.826,.975,.142,-.101,.372,1],
    [4.901,.951,.093,.187,.26,0],[5.033,.987,.078,-.087,.323,1],
    [5.233,.959,.146,.132,.358,0]
   ];
   for(const line of ss)accent(...line);
   yield;
   // Meadows roll into broken spruce stands, higher towards the crest.
   for(let j=0;j<19;j++){
    if(j%5===0)yield;
    const a=4.436+1.351*brush(),v=.836+.159*brush(),l=.043+brush()*.148;
    const dark=shift(0x32586e,0x265867),edge=shift(0x5d8485,0x5c9080);
    const base=mix(dark,edge,.327*brush());
    const height=.335+brush()*.396;
    for(let n=0;n<13;n++){
     const b=a+l*n/13,r=v-.035*sin(10*b+j)+.021*brush();
     if(i===1&&abs(b-4.855)<.024)continue;
     const y=min(.998,r),len=height*(.592+brush()*.648);
     const [x,h,z]=point(b,y,.093,-.091);
     const tone=mix(base,haze,(i===1?.44:.155)+.139*brush());
     const d=len*(.26+.16*brush());
     far.tube([x,h,z],[x,h+len,z],d,.008,tone,4)
    }
   }
   if(i===1){
    yield;
    for(let n=0;n<3;n++){
     const cc=[0x5a8699,0xc4e2df,0xe4eddf][n];
     const w=[.0096,.0062,.00198][n];
     far.patch(5,26,(u,v)=>{
      const d=.811+n*.073+.436*(1-v)+.327*sin(PI*v);
      const a=4.857-.0047*cos(v*8.194)-.009*(1-v)-n*.0026+(u-.5)*w*(1+.62*(1-v));
      return point(a,.381+.6*v,d,-.034,mix(0x80adb9,cc,.524+.319*v+.094*cos(33*v+u)))
     })
    }
   }
  }
 }
 yield;
 pass.vapour(mist,5981,9.14);
 // Keep the granite and its shade patches independent of the sky.
 for(let i=0;i<18*(3+7*3);i++)rs();
 // A stone shoulder under the landing, turning to grass at each side.
 const rim=(l,d)=>(.92*sin(l*.381+d*.667)+.18*cos(l*2.311)-.19*cos(l+d*1.882));
 const pasture=part('月台边 · 有风的金雀花');
 const bank=(l,d)=>{
  const e=ease(8.8,16,abs(l)),f=ease(14.36,19.84,d);
  const h=-.36-.537*e+e*rim(l,d)*.853+f*(.36+1.231*rim(l,d))-.841*ease(20,26,d);
  return h
 };
 yield;
 yield* bed.sheets(94,46,(u,v)=>{
  const l=(u-.5)*32,d=1.863+v*24.364;
  const q=.471+.212*cos(l*.65+.314*d)+.32*value(l*.24,d*.19);
  return [...arc(l,bank(l,d),d),mix(leaf,light,q)]
 });
 // At the quiet ends of the station let the flowers spill down the
 // bank in loose drifts. Neither the leaves nor their shadows extend
 // onto the playing plane.
 yield;
 const field=random(617);
 for(let i=0;i<37;i++){
  const l=(field()-.5)*20,d=14.89+field()*4.68;
  for(let j=0;j<8;j++){
   const a=l+field()*1.037-.478,b=d+.344*field();
   const [x,y,z]=arc(a,bank(a,b)-.066,b);
   const r=field()*.084+.119;
   const bud=i%3===1?0xffdc71:0xfff3c9;
   const lit=mix(0x70a053,0xc1d662,field());
   for(const f of [-1,1]){
    pasture.patch(4,2,(u,v)=>{
     const q=sin(u*PI)*(v-.5)*.899*r;
     return [x+u*f*r+q*.752+u*u*r*.47,y+r*(1.21*u+.61*sin(u*PI)-.076*v),z+q*f-.281*r*u,
      mix(0x487644,lit,.171+u*.82)]
    })
   }
   if((j+i)%4===0){
    pasture.tube([x,y,z],[x+.112,y+2*r,z],.014,.008,0x789348,4);
    for(let b=0;b<5;b++){
     const u=T*b/5;
     pasture.ball(x+.112+.266*r*cos(u),y+2*r-.107*r*sin(u),z+.273*r*sin(u),.224*r,.151*r,.228*r,bud,4,3)
    }
    pasture.ball(x+.112,y+2.123*r,z,.18*r,.157*r,.18*r,0xe7a13b,5,3)
   }
  }
 }
 for(const edge of [-1,0,1]){
  yield;
  bed.patch(77,18,(u,v)=>{
   const top=v**.588,side=edge===0;
   const l=side?32*u-16:edge*(16+.98*(1-v));
   const d=side?1.88:1.881+24.352*u;
   const h=lake-.45+top*(.141-lake);
   const r=1.144+1.21*sin(l*.714+d+.894*v)+.27*cos(d*2.33-l*1.817+v*4);
   const a=side?l:l+edge*r*(1-v),b=side?d-.091-(1-v)*r:d;
   return [...arc(a,h-.34,b),mix(crag,grey,top*(.562+.144*r+.17*cos(l*2.31+d)))]
  })
 }
 W.brushSurface(bed,'stone',.53)
}

// The luggage cart stops beside a half-roofed shelter. Its clock shares
// the broad ivory dial and railway-blue cap of the two first counters.
function* shelter(o){
 const {s,k,beam,core,flax,teal,wood,part,shade,cool,light,leaf,shift}=o;
 const {jade,steel,ocean,nickel,honey,ember,cloud}=colour;
 const rs=random(80),tiles=part('檐下 · 贴着青瓦的候车亭'),joinery=part('候车亭 · 榫卯与山墙'),
  rim=part('月台 · 山风里的花箱'),garden=part('月台 · 雏菊和鼠尾草'),shadows=part('月台 · 午后细影',true);
 const X=-7.747,Z=-4.038;
 const beamX=(x,y,z,w,h,d,c)=>joinery.box(X+x,y,Z+z,w,h,d,c);
 const peak=(x,z)=>3.937-.731*abs(x)-.041*z;
 for(const side of [-1,1]){
  const x=1.246*side;
  for(const z of [-1.572,1.537]){
   beamX(x,1.492,z,.177,2.985,.192,beam);
   beamX(x,.237,z,.282,.466,.276,core);
   beamX(x,.512,z,.215,.113,.215,honey);
   beamX(x,2.681,z,.247,.343,.243,jade);
   joinery.tube([X+x,2.271,Z+z],[X+x*.466,2.913,Z+z],.083,.083,wood,5)
  }
  beamX(x,2.797,0,.217,.192,3.836,wood);
  beamX(x,2.63,0,.211,.122,3.659,core);
  beamX(0,2.917,side*1.537,2.694,.153,.187,wood);
  beamX(0,3.125,side*1.537,.125,.441,.131,jade);
  for(let j=0;j<16;j++){
   const z=(j-7.5)*.253;
   const c=tint(jade,.771+.354*rs());
   tiles.patch(4,4,(u,v)=>{
    const x=(u*1.662)*side,w=z+.264*(v-.5);
    return [X+x,peak(x,w)+.049*sin(v*PI),Z+w,mix(c,cool,.146+.231*sin(v*PI))]
   });
   const e=1.653*side;
   tiles.tube([X+e,peak(e,z)-.02,Z+z-.127],[X+e,peak(e,z)-.02,Z+z+.127],.073,.073,cool,7);
   if(j===0||j===15){
    const d=z+(j?.134:-.134);
    tiles.tube([X,peak(0,d),Z+d],[X+e,peak(e,d),Z+d],.098,.096,flax,8)
   }
  }
 }
 tiles.tube([X,peak(0,-2),Z-2],[X,peak(0,2),Z+2],.118,.114,teal,9);
 shadows.fade(X-.077,.009,Z+.337,2.373,2.918,shade,.418,16);
 for(let j=0;j<3;j++){
  const y=.557+j*.196;
  beamX(-.923,y,0,.094,.167,2.273,wood);
  beamX(-.763+j*.175,.455,0,.164,.082,2.357,tint(wood,1-.117*j))
 }
 for(const d of [-.876,.876]){
  beamX(-.731,.214,d,.107,.418,.121,jade);
  beamX(-.469,.214,d,.097,.412,.101,jade)
 }
 // A double-faced enamel clock, canted towards the luggage van.
 const O=[X+.984,2.224,Z+.155];
 const dial=new Shape;
 dial.tube([0,0,-.145],[0,0,.145],.668,.668,ocean,32);
 dial.tube([0,0,.141],[0,0,.163],.629,.648,honey,32);
 dial.tube([0,0,.163],[0,0,.182],.591,.591,flax,34);
 for(let j=0;j<12;j++){
  const a=j*T/12;
  dial.ball(.496*sin(a),.496*cos(a),.184,j%3?.026:.048,j%3?.026:.048,.024,ocean,7,4)
 }
 for(const [angle,L] of [[.455*PI,.406],[-.289*PI,.284]])
  dial.tube([0,0,.221],[sin(angle)*L,cos(angle)*L,.221],.034,.029,ocean,8);
 dial.ball(0,0,.257,.067,.067,.029,ember,9,5);
 mount(joinery,dial,...O,1,.986);
 W.brushSurface(joinery,'plank',.681);
 const f=shift(0xedcd96,0xfce3ab),bright=shift(0xffd88c,0xffedbd);
 for(const side of [-1,1]){
  for(let row=0;row<3;row++){
   yield;
   const x=side*(row===2?5.268:5.533),z=(side===1?-2.693:1.221)+row*2.153;
   const y=.362;
   rim.box(x,y*.57,z,.659,y,1.974,core);
   for(let i=0;i<3;i++)rim.box(x,y*(.249+.32*i),z,.714,.108,2.035,tint(wood,.875+i*.077));
   for(const w of [-1,1]){
    rim.box(x,.25,z+.808*w,.756,.435,.091,jade);
    rim.box(x,.478,z+.808*w,.759,.035,.094,honey)
   }
   shadows.fade(x-.22,.014,z+.047,.756,1.315,shade,.512);
   for(let j=0;j<14;j++){
    const a=j*2.4,p=x+.219*sin(a),q=z+.862*cos(a*1.348),h=.547+.163*rs();
    garden.ball(p,h-.106,q,.186,.147,.269,mix(leaf,light,.641*rs()),7,4);
    if(j%3===1)continue;
    garden.tube([p,.416,q],[p-.1,h+.142,q],.015,.011,leaf,5);
    flower(garden,p-.118,h+.14,q,.123+rs()*.071,j%5?bright:ember,honey,a,.637,6)
   }
  }
 }
 // Three wicker lamp hoods above the window edge. Keep the open apron
 // of the platform, the trays, and the aisle to the flag clear.
 for(let i=0;i<3;i++){
  const x=5.591,z=-2.557+i*2.236;
  rim.turned(x,.417,z,[[.098,0,core],[.117,.26,beam],[.073,.561,wood],[.211,.622,jade],
   [.176,.864,f],[.239,.923,jade],[.113,1.078,cool],[.029,1.127,honey]],12)
 }
 W.brushSurface(rim,'plank',.531)
}
// In the packet view the eye has descended from the heights. Map the
// actual line into the landing frame, including the same nine arches,
// carriages, end buffers and rail gauge. The two lakes are level.
W.lineAtLake=o=>W.finishScenery(W.lakeLine(o));
W.lakeLine=function*(o){
 const far=morning({ordinal:5},false);
 const stop=20.514,angle=-stop/R,h=11.706;
 const map=(l,y=0,d=0)=>{const [x,,z]=arc(l-stop,y,d);return [x-12,y+h,z-Z-24]};
 yield* bridge(far);yield;
 const [cx,cy,cz]=map(0,0,-R);
 const [dx,,dz]=align(0,0,R-Z,angle);
 for(const g of far.list){
  const p=g.positions;
  for(let j=0;j<p.length;j+=3){
   const [x,y,z]=align(p[j],p[j+1],p[j+2],angle);
   p[j]=x+cx+dx;p[j+1]=y+cy;p[j+2]=z+cz+dz
  }
  g.name='云桥 · '+g.name;
  o.list.push(g)
 }
 const link={},stack=stock(1.326,3.085,0,consist[0]);
 far.list.length=0;
 far.s.ride=stop;
 const train=o.part('山湖线 · 弯桥上的停靠点',false,n=>{
  const l=o.s.remoteLine??stop;
  far.s.ride=l;n.setPosition(...map(l));n.setRotationFromEuler(0,(l-stop)/R*D,0)
 });
 train.holds=link;
 train.box(0,-.137,consist[1].inset,.317,.143,.748,colour.iron);
 yield;
 engine(far);yield;
 trainCoaches(far);yield;
 wheels(far);winch(far);
 for(const g of far.list){
  if(!g.indices.length)continue;
  g.onDeck=false;g.restOn=link;o.list.push(g)
 }
 const from=(l,q)=>{
  const [dx,dy,dz]=align(...q,(l-stop)/R),[x,y,z]=map(l);
  return [x+dx,y+dy,z+dz]
 };
 const origin=map(stop),local=p=>p.map((v,i)=>v-origin[i]);
 const hoist=({top,catchAt,arrival,reeve})=>far.s.castOff(local(top),local(catchAt),arrival,reeve);
 return {stop,map,from,hoist,stack:l=>from(l,stack),inset:consist[1].inset,
  endA:map(-22.512,-12.956),endB:map(43.584,-12.956)}
};
W.locations.cloudrail=stage=>W.finishScenery(W.approaches.cloudrail(stage));
W.approaches.cloudrail=function*(stage){
 const o=morning(stage,false);o.s.bouquet=false;o.s.cloudrail=true;
 whistle(o);yield* bridge(o);yield;
 stoneLanding(o);yield;
 W.northernLanding(o,true);W.orchardWire(o,true);W.rackAtStop(o,true);yield;
 wheels(o);yield;
 engine(o);yield;
 trainCoaches(o);yield;
 consignments(o);winch(o);yield;
 yield* gorge(o);yield;
 yield* shelter(o);
 return {parts:o.list.filter(g=>g.indices.length),summer:o.s,
  cells:Array.from({length:49},(_,i)=>[i%7-3,0,floor(i/7)-3]),
  sky:o.shift(0x478fc1,0x1a88c8),fog:o.shift(0xc0e2e2,0x9ae0ed),skySlope:4.96,sunTint:o.shift(0xffd495,0xffe5a0),
  pitch:17.762,aim:-2.357,yaw:-13.167,distance:28.919,playPitch:76.17,scenicFov:q=>46.903+.028*q}
};
})(window.WindSpace);
