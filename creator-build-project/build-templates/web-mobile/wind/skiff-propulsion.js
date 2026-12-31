/* The lake boat is a little side-wheeler. +X is forward, +Z is the
 * starboard bank. One shaft and one phase for the two paddle boxes.
 * Install W.skiffDrive(o,g,a) in skiff() in place of both oarlocks. */
(function(W){
'use strict';
const {sin,cos,sqrt,acos,abs,min,max,PI}=Math,{tint,smooth}=W;
const TAU=2*PI,rad=180/PI;
const pine=0xe9b87b,heart=0xbb7d4e,oak=0x8c583b,cream=0xf4dfb3;
const enamel=0x578c7e,light=0x86ad97,shadow=0x2c514f,iron=0x354a48;
const copper=0xcb9157,honey=0xefbe7c,washer=0x875939;
const sides=[-1,1],blades=6;
const radius=.427,cut=.159,half=.017,reach=.386;
const inner=.789,outer=1.049,flange=.318,hub=1.082;
// Lathe the bearing collars and narrow open rings about the Z axis.
// Use a fixed sky highlight on stationary pieces only.
function turn(g,x,y,side,rows,n=20,fixed=false){
 g.patch(n,rows.length-1,(u,v,i,j)=>{
  const [z,r,c]=rows[j],a=u*TAU;
  return [x+r*cos(a),y+r*sin(a),side*z,fixed?tint(c,.917+.155*sin(a)-.044*cos(a)):c]
 })
}
// A tapered spoke or a plank with a bevel on both long, wet edges.
// Rows describe radial coordinate, half thickness, and wood colour.
function timber(g,f,a,z0,z1,rows){
 const x=sin(a),y=-cos(a),P=(j,b,z)=>{
  const [r,w]=rows[j];return [r*x-b*w*y,r*y+b*w*x,f*z]
 };
 const last=rows.length-1;
 for(let j=0;j<last;j++){
  const k=j+1,c=rows[j][2],d=rows[k][2];
  g.panel(P(j,-1,z1),P(j,1,z1),P(k,1,z1),P(k,-1,z1),c,d);
  g.panel(P(j,-1,z0),P(j,1,z0),P(k,1,z0),P(k,-1,z0),tint(c,.81),tint(d,.81));
  for(const b of sides){
   const l=b<0?.668:.866;
   g.panel(P(j,b,z0),P(j,b,z1),P(k,b,z1),P(k,b,z0),tint(c,l),tint(d,l))
  }
 }
 for(const j of [0,last])g.panel(P(j,-1,z0),P(j,1,z0),P(j,1,z1),P(j,-1,z1),rows[j][2])
}
function rotor(g,f){
 // Each real float runs between two spiders, with a thin copper shoe.
 for(let i=0;i<blades;i++){
  const a=i*TAU/blades;
  timber(g,f,a,inner,outer,[[radius-cut,.011,oak],[.284,half,heart],
   [.398,half,pine],[.417,.016,honey],[radius,.01,heart]]);
  for(const z of [inner-.008,outer+.012]){
   timber(g,f,a,z-.016,z+.016,[[.061,.029,heart],[.117,.024,pine],
    [.284,.017,pine],[flange+.019,.019,heart],[flange+.037,.012,copper]]);
   if(z>1){
    const x=flange*sin(a),y=-flange*cos(a);
    g.tube([x,y,f*(z+.013)],[x,y,f*(z+.023)],.013,.012,washer,7);
    g.ball(x,y,f*(z+.024),.0125,.0125,.005,honey,7,4)
   }
  }
 }
 for(const z of [inner-.016,outer+.019]){
  turn(g,0,0,f,[[z-.014,.306,shadow],[z-.014,.334,shadow],[z,.338,light],
   [z+.014,.333,enamel],[z+.014,.303,enamel],[z+.008,.299,shadow],[z-.014,.306,shadow]],36)
 }
 turn(g,0,0,f,[[.748,.055,iron],[.771,.088,copper],[.801,.089,heart],
  [.828,.068,oak],[1.016,.068,oak],[1.033,.09,copper],[hub,.09,heart],
  [hub+.011,.083,honey],[hub+.014,.062,honey],[hub+.017,.057,shadow],
  [hub+.018,.035,enamel],[hub+.029,.03,copper],[hub+.029,0,honey]]);
 // Off-centre key on the hub gives a once-per-turn cue at low speeds.
 g.ball(.053,0,f*(hub+.017),.009,.009,.006,cream,7,4)
}
function engine(g,x,y){
 // Engine hatch behind the aft parcel, visible through the open canopy.
 g.box(x,.432,0,.282,.182,.94,shadow);
 g.box(x,.568,0,.26,.122,.93,enamel);
 g.box(x,.625,0,.279,.019,.951,copper);
 for(let i=-2;i<=2;i++)g.box(x,.638,.165*i,.266,.021,.157,i%2?pine:0xd6a370);
 for(const f of sides){
  // Sealed stern bearing enters the hull below the narrow engine hatch.
  g.tube([x,y,f*.357],[x,y,f*.757],.049,.048,iron,14);
  turn(g,x,y,f,[[.459,.139,shadow],[.589,.132,enamel],[.608,.123,light],
   [.616,.104,shadow],[.644,.101,shadow],[.672,.096,enamel],[.678,.081,copper],
   [.721,.077,washer],[.728,.067,honey],[.728,.048,iron]],24,true);
  g.box(x,.405,f*.553,.237,.305,.189,shadow);
  g.box(x,.429,f*.647,.212,.221,.035,enamel);
  for(let j=0;j<3;j++)g.box(x,.396+j*.05,f*.669,.145,.02,.014,iron);
  // Two stationary cheek braces and a raised lip tie each guard to its bearing.
  for(const sign of sides){
   const P=[x+sign*.303,y+.347,f*.724];
   g.tube([x+sign*.059,y+.044,f*.693],P,.027,.022,shadow,9);
   g.tube([P[0],P[1],f*.708],[P[0],P[1],f*.823],.026,.026,copper,9)
  }
  const hood=[
   [.716,.459,shadow],[.716,.478,shadow],[.75,.487,enamel],
   [.815,.488,light],[1.046,.486,enamel],[1.069,.488,cream],
   [1.099,.486,copper],[1.111,.477,honey],[1.111,.462,heart],
   [1.103,.451,shadow],[.746,.451,shadow],[.716,.459,shadow]
  ];
  const edge=1.073;
  function point(a,j){
   const [z,r,c]=hood[j];
   return [x+r*sin(a),y+r*cos(a),f*z,tint(c,.827+.234*cos(a)-.105*sin(a))]
  }
  g.patch(24,hood.length-1,(u,v,i,j)=>point(edge*(2*u-1),j));
  for(const sign of sides){
   const a=edge*sign,Q=j=>point(a,j).slice(0,3);
   const k=g.v(x+.467*sin(a),y+.467*cos(a),.906*f,shadow);
   for(let j=0;j<hood.length;j++){
    const i=g.v(...Q(j),shadow);
    if(j)g.indices.push(k,i-1,i)
   }
   g.tube(Q(1),Q(7),.012,.013,copper,10)
  }
 }
}
// Invert just the Y row of the carrier transform. When the boat pitches
// the two streams still leave the lake, not a fixed point in the air.
function water(n,x,z,line){
 const base=n.parent,q=base?.rotation;
 if(!q||!base.position)return line;
 const yx=2*(q.x*q.y+q.z*q.w),yz=2*(q.y*q.z-q.x*q.w);
 const yy=1-2*(q.x*q.x+q.z*q.z);
 return (line-base.position.y-yx*x-yz*z)/max(.9,yy)
}
function spray(o,x,y,f,line){
 // Two beads only when a plank emerges, three small lifts per revolution.
 // The hull's longer wake belongs to ways.js. No water effect at rest.
 const z=1.055*f,r=.401;
 const drops=o.part('望湖船 · '+(f>0?'右':'左')+'轮水珠',(n,t,s,d)=>{
  const speed=abs(s),flow=smooth((speed-.09)/4.6);
  if(!flow){if(n.active!==false)n.active=false;return}
  const sign=s<0?-1:1;
  const sea=water(n,x-.323*sign,z,line);
  const theta=acos(min(1,max(-1,(y-sea)/r)));
  const offset=(d*sign/reach-theta)*3/TAU;
  const u=offset-Math.floor(offset);
  const scale=flow*smooth(u/.136)*smooth((1-u)/.345);
  if(n.active!==true)n.active=true;
  n.setScale?.(scale,scale,scale);
  n.setPosition(x-sign*(r*sin(theta)+.128*u),sea+flow*.48*u*(1-u),
   z+f*(.02+.126*u))
 });
 drops.transparent=true;
 drops.ball(0,0,0,.024,.032,.021,tint(0xe1f9ed,1,.89),7,4);
 drops.ball(-.026,-.022,.039*f,.013,.016,.013,tint(0xc3ecdf,1,.78),6,3)
}
W.skiffDrive=function(o,g,a){
 const x=a.stern[0]+.566,y=a.waterline+.214;
 engine(g,x,y);
 const wheel=o.part('望湖船 · 贯轴双明轮',(n,t,s,d)=>{
  n.setPosition(x,y,0);
  n.setRotationFromEuler(0,0,-d*rad/reach)
 });
 wheel.tube([0,0,-.78],[0,0,.78],.044,.044,iron,12);
 for(const f of sides){
  rotor(wheel,f);
  spray(o,x,y,f,a.waterline-.009)
 }
 return {axis:[x,y,0],radius,reach,inner,outer,blades}
};
})(window.WindSpace);
