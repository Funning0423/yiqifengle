/* The two red/blue parcels have distinct bindings, both in the hand
 * and after they reach the runner or the stream. A leaf curls from
 * both sides. The joining midrib never sits on a rectangular plate. */
(function(W){
'use strict';
const {abs,sin,cos,PI,min,max,pow}=Math,T=2*PI;
const {Shape,tint,mix}=W,{mount,slab}=W.breakfast;
const wood=0xa85d33,bark=0x66382c,cream=0xffeab2,amber=0xf8b542;
const shoot=0x58863a,down=0x195543,sky=0x227991,red=0xc54830;
const yard=site=>site==='bambooyard';
function seat(g){
 let low=Infinity;
 const p=g.positions;
 for(let i=1;i<p.length;i+=3)low=min(low,p[i]);
 for(let i=1;i<p.length;i+=3)p[i]-=low;
 return g
}
function stick(second){
 const g=new Shape,c=second?sky:red;
 // Split stock. Two little bamboo dowels pin the plate to its pair.
 for(const side of [-1,1]){
  const x=.089*side;
  const A=(t,h=.128)=>[x*(1.083-.342*t),h,.498-t*.996];
  g.tube(A(0),A(1),.074,.053,0xf6bf62,10);
  g.tube(A(0,.113),A(.032,.117),.077,.084,bark,10);
  for(const edge of [0,1])g.ball(...A(edge),edge?.055:.074,.074,edge?.026:.035,edge?0xe3b66a:bark,10,6);
  for(const [a,b]of [[.048,.319],[.823,.964]]){
   g.tube(A(a),A(b),a<.1?.101:.079,a<.1?.097:.087,c,13);
   g.tube(A(b-.047),A(b-.013),.103,.097,cream,13)
  }
 }
 g.turned(0,.125,0,[[0,0,wood],[.081,0,wood],[.192,.023,wood],[.188,.116,amber],
   [.127,.171,cream],[.097,.172,amber],[.097,.192,wood],[0,.198,wood]],16);
 const bound=new Shape;
 mount(bound,g,0,0,0,.965,-.609,1);
 return seat(bound)
}
function leaf(g,second){
 const band=second?sky:red;
 let bow;
 const base=(u,v)=>{
  const t=u*2-1,q=abs(t),b=v===0||v===1?0:sin(PI*v),l=2*v-1,w=.353*pow(b,.674);
  const roll=.167*pow(abs(l),8);
  return [t*w,.047+.243*q*q*pow(b,.315)+.216*l*l-.049*l+roll*(1-.623*q*q*b**.11),.468-.934*v]
 };
 for(const d of [-1,1]){
  g.patch(16,21,(u,v)=>{
   const p=base(u,v),side=abs(u*2-1);
   p[1]+=.019*d;
   const lit=.067+.321*side+.177*v+.089*cos(9.23*v-1.413*side);
   const c=mix(d<0?0x235743:0x357339,d<0?shoot:0xafce49,lit);
   return [...p,side>.937?0x9ac858:tint(c,1+.049*sin(u*8+v*5)+.058*cos(35*v-3.842*side))]
  });
  g.patch(21,1,(v,k)=>{
   const p=base(d<0?0:1,v);p[1]+=k?.019:-.019;
   return [...p,0xc8dd77]
  });
  for(const v of [.25,.451,.649]){
   for(let j=0;j<6;j++){
    const vein=k=>{
     const q=k/6,p=base(.5+d*.42*q,v+.179*q);
     p[1]+=.02;return p
    };
    g.tube(vein(j),vein(j+1),.016-.002*j,.014-.002*j,0x9abf53,6)
   }
  }
 }
 const seam=j=>{const p=base(.5,j/14);p[1]+=.024;return p};
 for(let j=0;j<14;j++)g.tube(seam(j),seam(j+1),.025,.022,0xe9ec87,7);
 for(const v of [.074,.926]){
  // Wrap the folded ends like a pandan leaf, with the fastening
  // returning over both rims. No solid peg goes through the wall.
  const sign=v>.5?-1:1;
  const trim=(u,t,d)=>{
   const p=base(u,v+sign*(t*.111-.002)),side=u*2-1;
   p[0]-=side*.008*d;
   p[1]+=(d>0?.031:.026)*d;
   const lit=.87+.187*d+.15*side*side+.069*cos(4*t);
   return [...p,tint(t>.861?0xf9ca73:band,lit)]
  };
  for(const d of [-1,1]){
   g.patch(12,5,(u,t)=>trim(u,t,d));
   g.patch(4,5,(q,t)=>{
    const u=(d+1)/2,a=PI*q,[x,y,z,c]=trim(u,t,cos(a));
    return [x+d*.029*sin(a),y,z,c]
   })
  }
  const p=base(.5,v);
  g.turned(0,p[1]+.023,p[2],[[.024,0,band],[.035,.042,band],[.036,.062,cream],[.023,.087,wood]],9);
  for(let k=0;k<5;k++){
   const a=T*k/5+1.46;
   g.ball(.038*cos(a),p[1]+.101,p[2]+.038*sin(a),.033,.025,.036,k===2?0xffcb59:0xffe793,8,4)
  }
  g.ball(0,p[1]+.127,p[2],.045,.05,.045,amber,12,6);
  if(v>.5)bow=[p[0],p[1]+.177,p[2]]
 }
 return bow
}
function dispatch(site,second=false){
 if(yard(site))return stick(second);
 const g=new Shape,m=new Shape;
 const bow=leaf(g,second),w=.951,angle=-.506;
 mount(m,g,0,0,0,w,angle);
 const y=m.positions[1];seat(m);
 m.bow=[w*bow[2]*sin(angle),w*bow[1]+m.positions[1]-y,w*bow[2]*cos(angle)];
 return m
}
function crate(site,thick){
 const g=new Shape,b=yard(site);
 const robe=b?0x21637b:0x376843;
 slab(g,0,0,0,.771,.338,.721,.116,wood,0xefba63,bark,.043);
 slab(g,0,.334,0,.817,.102,.772,.143,bark,0xe4a351,wood,.032);
 for(const d of [-1,1]){
  const x=.21*d;
  g.box(x,.245,0,.091,.432,.787,robe);
  g.tube([x,.178,.415],[x,.261,.415],.044,.044,amber,9)
 }
 const hues=[b?0x6ca1b2:0x8aa947,robe];
 for(const d of [-1,1])slab(g,0,.428,.176*d,.732,.041,.318,.053,robe,hues[+(d>0)],robe,.019);
 if(thick){
  for(const d of [-1,1])g.tube([-.286,.499,d*.297],[.286,.499,-d*.297],.038,.044,cream,8);
  g.ball(0,.53,0,.073,.047,.071,bark,10,6)
 }else{
  g.turned(0,.442,0,[[.116,0,bark],[.106,.068,amber],[.07,.079,cream],[0,.079,amber]],12)
 }
 return g
}
function droplet(g,x,y,z,r){
 const water=W.glaze(0x27a4b6,0x92edf3,0x0c4d78,.595);
 g.patch(25,23,(u,v)=>{
  const a=T*u,edge=pow(v,.812)*1.939-.962;
  const w=pow(sin(PI*v),.796)*(.637+.582*v);
  return [x+r*cos(a)*w,y+r*(.651+.576*sin(a)*w),z+r*edge*1.162,
   water(w*cos(a),w*sin(a),edge)]
 });
 g.ball(x-r*.281,y+r*1.165,z+r*.221,.192*r,.084*r,.227*r,0xffffef,12,7)
}
function mark(key,site,held=false){
 const g=new Shape,b=yard(site),r=held?.261:.391;
 if(key==='moss'||key==='mist'){
  if(b){
   for(let j=0;j<(held?3:8);j++){
    const a=T*j/(held?3:8)+.366,h=held?.102:.05;
    const p=k=>[r*sin(a)+k*cos(a),h,-r*cos(a)+k*sin(a)];
    const t=held?.19:.132,th=held?.099:.055;
    g.tube(p(-t),p(t),th*.68,th,0xfff1c9,7);
    for(const d of [-1,1])g.ball(...p(d*t),th*.792,th*.733,th*.835,0xfff1c9,8,4);
    g.tube(p(t*.72),p(t*.91),th*1.02,th*1.06,0xe4b16a,7)
   }
  }else{
   const brown=W.glaze(0x875544,0xe2a266,0x5f402b,.117);
   if(held)g.ball(0,.111,.098,.368,.097,.275,brown,24,11);
   else g.patch(32,6,(u,v)=>{
    const a=T*u,f=.428+v*.084+.026*sin(a*7);
    return [f*sin(a),.032+.051*sin(v*PI),f*.939*cos(a)+.016,tint(0x905e38,.886+.271*v)]
   });
   for(let j=-1;j<=1;j++){
    const a=j*.706;
    g.ball((.317+(held?0:.121))*sin(a),held?.116:.064,-(held?.301:.463)*cos(a),.107,.064,.089,brown,10,6)
   }
  }
  return g
 }
 // One empty cup per catch. An unfilled well leaves the centre free
 // for the player to read the piece resting in it.
 if(held){droplet(g,0,.012,.02,.387);return g}
 for(let i=0;i<3;i++){
  const a=i*T/3+.263;
  g.patch(23,7,(u,v)=>{
   const k=a+u*1.849,r=.382+.139*v;
   return [sin(k)*r,.045+.042*sin(v*PI),-cos(k)*r,mix(0x25889b,0xfff6ca,v*v)]
  })
 }
 droplet(g,.377,.058,-.288,.143);
 return g
}
function track(site,cells,list,lane=0){
 const g=new Shape,b=yard(site);
 const top=lane?0x34697b:0xb6452e;
 for(let j=1;j<list.length;j++){
  const [x,y,z]=cells[list[j-1]],[u,v,w]=cells[list[j]];
  const p=(t,e=0,h=.056)=>[x+(u-x)*t+(w-z)*e,y+(v-y)*t+h,z+(w-z)*t-(u-x)*e];
  if(b)for(let l=0;l<4;l++){
   const t=l*.25;
   g.tube(p(t+.026),p(t+.192),.031,.029,top,7);
   g.tube(p(t+.021,0,.091),p(t+.157,0,.091),.012,.006,cream,5)
  }else{
   g.patch(19,4,(s,r)=>{
    const e=.159*(r-.5)+.022*sin(T*s);
    return [...p(s,e,.035+.01*sin(PI*r)),mix(down,0x76c5a9,1-abs(r*2-1))]
   })
  }
  for(const d of [-1,1]){
   g.tube(p(.424,.121*d,.089),p(.561,0,.089),.034,.043,top,8)
  }
  if(j===list.length-1){
   if(b)g.turned(u+.263,v+.061,w-.295,[[.221,0,wood],[.186,.193,wood],
    [.128,.267,amber],[.063,.309,cream],[.062,.201,bark],[0,.201,bark]],18);
   else mount(g,dispatch(site,lane===1),u+.256,v+.051,w-.305,.481,-.917)
  }
 }
 return g
}
function rest(site){
 // Split the bamboo lengthwise. Its curved side is underneath. The
 // flattened face sits below both the ivory count and its dark relief.
 const g=new Shape,flat=yard(site);
 if(flat){
  slab(g,0,0,0,2.019,.126,.893,.183,bark,0x753a28,bark,.044);
  slab(g,0,.109,0,2.015,.051,.874,.177,0x984724,0x723c2d,0x5f372e,.018);
  // Two short knots tie off the end. Keep the sewing line away from
  // the thinnest part of a 1 and the lower curve of a 9.
  for(const x of [-.928,.928]){
   for(const z of [-.214,.214]){
    g.tube([x-.023,.164,z-.053],[x+.023,.164,z+.053],.013,.013,0xe2ad5b,7)
   }
  }
 }else{
  const green=0x235747;
  // Softly cambered, as if a leaf were laid across the cut face.
  for(const z of [-.329,.329]){
   g.tube([-.992,.025,z],[.983,.025,z],.106,.094,0x526938,14);
   for(const j of [-1,1])g.ball(j*.987,.025,z,.028,.106,.105,0xc99654,10,6)
  }
  slab(g,0,.019,0,1.995,.135,.876,.122,0x305237,green,0x364325,.043);
  for(const d of [-1,1]){
   const x=d*.933;
   for(const j of [-1,1]){
    g.tube([x-.025*j,.166,-.398],[x+.025*j,.166,.395],.013,.013,0xcbb16a,7);
    for(const z of [-.403,.403])g.tube([x-.025*j,.16,z],[x-.025*j,.025,z*1.077],.014,.013,0xac884e,6)
   }
  }
 }
 return g
}
W.shelterTable=Object.freeze({dispatch,crate,mark,track,rest,leaf,droplet});
})(window.WindSpace);
