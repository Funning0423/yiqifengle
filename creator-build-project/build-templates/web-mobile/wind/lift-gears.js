/* Twin wet caissons. The big ivory ends turn but the pools keep the
   same waterline relative to their bearings. Every aperture is open
   through both cheeks, including the passage for the little boat. */
(function(W){
'use strict';
const {tint,mix,smooth,clip,Shape}=W,{PI,sin,cos,min,max,abs,sqrt,hypot}=Math,T=2*PI;
const C=W.caisson,{X,Z,R,water,axle,gate,lip,door}=C;
const iron=0x214753,ink=0x1c3547,rail=0x387579,seal=0x216266;
const gold=0xe9a345,shine=0xffd388,coral=0xc16642,milk=0xffebc4;
const seat=1.764,rim=2.091,plate=gate-.298,span=plate-.252;
const map=(p,q,v)=>p.map((x,i)=>x+v*(q[i]-x));
function hoop(g,x,y,z,profile,n=52){
 g.patch(n,profile.length-1,(u,v,i,j)=>{
  const a=u*T,c=cos(a),s=sin(a),[r,h,dye,l]=profile[j];
  return [x+c*r,y+s*r,z+h,tint(dye,l??(.954+.112*s-.106*c))]
 })
}
function brassHub(g,x,y,z,r,depth){
 const rings=[[r,0,ink],[r,depth*.21,rail],[.892*r,depth*.52,seal],[.697*r,depth*.63,ink],
  [.632*r,depth*.57,gold],[.56*r,depth*.852,shine],[.295*r,depth,coral],[0,depth,coral]];
 hoop(g,x,y,z,rings,24)
}
function cheek(g,side,o){
 const z=plate*side,ivory=o.flax,shadow=o.shift(0x838987,0x82a6a6);
 const at=b=>b.map(([r,h,d])=>[r,side*h,d]);
 for(const dir of [-1,1]){
  const y=dir*R;
  hoop(g,0,y,z,at([[seat,-.19,iron],[rim-.026,-.19,shadow],[rim,.127,shadow],
   [rim-.049,.202,ivory],[seat+.107,.21,ivory],[seat+.039,.171,shadow],
   [seat,.122,iron],[seat,-.19,seal]]),68);
  hoop(g,0,y,z,at([[rim-.083,.208,0x8db8ae],[rim-.114,.211,o.cool]]),68);
  // Tapered web. Its neck stops on the outside rim of the aperture.
  const point=(a,u,h)=>{
   const w=.413+.17*u+.739*u*u;
   const x=w*a,b=R-sqrt(rim*rim-x*x)+.089;
   return [x,dir*b*u,z+h*side]
  };
  for(const [h,dye]of [[-.174,shadow],[.171,ivory]]){
   g.patch(18,10,(u,v)=>[...point(u*2-1,v,h),tint(dye,.87+u*.128+.123*sin(v*PI))])
  }
  for(const k of [-1,1])g.patch(3,13,(u,v)=>[...point(k,v,u*.345-.174),mix(shadow,ivory,u*u)]);
  const start=point(0,.34,.184),end=point(0,.872,.184);
  g.tube(start,end,.051,.031,gold,9);
  for(let j=0;j<5;j++){
   const a=j*T/5+.437,r=rim-.158;
   const p=[r*cos(a),y+r*sin(a),z+.218*side];
   g.ball(...p,.048,.049,.031,0xad8055,10,5)
  }
 }
 brassHub(g,0,0,z+side*.107,.66,.537*side)
}
// Only the pins rotate under the railings. The counter-rotation of
// each boat cradle is applied to the entire loaded assembly.
function wheel(o){
 const {part,s}=o;
 const rigid=part('水梯 · 中轴和两侧的象牙白轮臂',false,n=>{
  n.setPosition(X,axle,Z);
  n.setRotationFromEuler(0,0,s.stop.tilt*C.D)
 });
 rigid.tube([0,0,-plate],[0,0,plate],.365,.365,rail,28);
 for(const side of [-1,1])cheek(rigid,side,o);
 const right=part('水梯 · 轴座与桥头灯');
 for(const face of [-1,1]){
  const z=Z+face*(gate+.704);
  right.tube([X,axle,Z+face*plate],[X,axle,z],.263,.263,iron,24);
  brassHub(right,X,axle,z,.56,face*.316);
  for(const k of [-1,1]){
   // Split the bridge pier above the lower channel.
   const base=[X+k*3.55,-2.681,z];
   const end=[X+k*.094,axle,z];
   right.tube(base,end,.47,.303,o.chalk,19);
   right.tube(map(base,end,.29),map(base,end,.35),.49,.473,seal,16);
   const p=map(base,end,.571);
   right.turned(p[0],p[1],z,[[.171,0,seal],[.131,.27,rail],[.123,.54,shine],[.175,.57,rail],[0,.673,iron]],13)
  }
 }
 return rigid
}
function caissons(o){
 const {part,s}=o;
 for(let i=0;i<2;i++){
  const name=i===0?'下槽':'上槽',frame={};
  const tray=part('水梯 · '+name+'的水平船床',false,n=>{
   const q=i?s.stop.B:s.stop.A;
   n.setPosition(...C.toWorld(q,[0,0,0]));
   n.setRotationFromEuler(0,0,(s.stop.tilt+q.bearing)*C.D)
  });
  tray.holds=frame;
  tray.box(0,-.493,0,lip*2,.196,gate*2-.014,ink);
  for(const dir of [-1,1]){
   const x=dir*(door+lip)/2;
   tray.box(x,-.094,0,lip-door,.637,gate*2-.011,rail);
   tray.box(x,.204,0,lip-door+.031,.058,gate*2+.009,o.flax);
   tray.box(x,.119,0,lip-door+.003,.051,gate*2,0x72aeac);
   for(let j=0;j<6;j++){
    const z=(j-2.5)*.902;
    tray.tube([x,.23,z],[x,.513,z],.025,.021,ink,8);
    tray.ball(x,.52,z,.045,.042,.047,gold,10,5);
    if(j>0)tray.tube([x,.521,z],[x,.521,z-.902],.021,.021,rail,7)
   }
  }
  // The glassy patches on the surface are part of the caisson; they
  // are always horizontal and stay inside its pilasters.
  tray.patch(25,47,(u,v)=>{
   const a=.536+.126*sin(24*u+v*17)+.116*cos(75*v+2.7*cos(8*u));
   const shade=smooth(8*min(u,1-u))*smooth(7*min(v,1-v));
   return [(2*u-1)*door,0,(2*v-1)*gate,mix(0x236070,o.shift(0x79d3c8,0x8fd2be),a*shade)]
  });
  for(let j=0;j<24;j++){
   const x=.79*sin(j*8.81),z=2.813*sin(j*7.038);
   tray.box(x,.006,z,.051+.241*sin(11*j)**2,.008,.014,0x82c4b8)
  }
  // Both jambs stand just outside the moving bearing. The long leaves
  // slide in front of the steel lip, never into the side wall. The
  // empty cradle is sealed for this trip and rides as a single mesh.
  for(const face of [-1,1])for(const side of [-1,1]){
   const hz=face*(gate+.057);
   tray.box(side*(lip+door)*.5,-.098,face*gate,lip-door,.536,.056,iron);
   if(i){
    tray.box(side*door*.5,-.096,hz,door,.641,.074,seal);
    tray.box(side*door*.5,.217,hz,door,.067,.097,gold);
    continue
   }
   const gateRoot=part('水梯 · '+name+'闸扇 '+face+'/'+side,false,n=>{
    const open=face>0?s.stop.pull:s.stop.upper;
    n.setPosition(side*(.5*door+door*open),-.096,hz);
   });
   gateRoot.restOn=frame;
   gateRoot.box(0,0,0,door,.641,.074,seal);
   gateRoot.box(0,.312,0,door,.067,.106,gold);
   gateRoot.box(side*(.041-door*.5),-.009,0,.067,.527,.078,iron);
   gateRoot.box(0,.181,face*.037,door-.104,.032,.008,o.flax)
  }
 }
}
W.liftGears=Object.freeze({wheel,caissons,hoop,brassHub,seat,rim,plate,span});
})(window.WindSpace);
