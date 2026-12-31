/* The last garden's six handmade keepsakes. Built around +Y, looking
 * towards -Z. The common sculptor sets the footprint and contact height. */
(function(W){
'use strict';
const {glaze,mix,clip,tint}=W,{sin,cos,PI,abs,max,min,pow}=Math,T=2*PI;
const milk=[0xfff6e6,0xffffff,0xa46b54],snow=[0xfffcf6,0xffffff,0x88a6c8],
 white=[0xe8ffff,0xffffff,0x94cdec],ruby=[0xe71342,0xff7e54,0x7a1030],
 amber=[0xff9d12,0xffec59,0xb5520b],ink=[0x2b2744,0x564064,0x140f26],
 lime=[0x69c719,0xd5fa58,0x126648],leaf=[0x379253,0xa6dc43,0x174762];
function detail(g){
 function oval(x,y,z,w,h,d,palette,rot=0,n=12,m=7){
  const light=glaze(...palette,.86),C=cos(rot),S=sin(rot);
  g.patch(n,m,(u,v)=>{
   const a=u*T,b=PI*(v-.5),x0=cos(a)*cos(b),z0=sin(a)*cos(b),up=sin(b);
   return [x+C*x0*w-S*z0*d,y+h*up,z+S*x0*w+C*z0*d,light(C*x0-S*z0,up,S*x0+C*z0)];
  })
 }
 function bead(x,y,z,r,pal){
  oval(x,y,z,r,r*.874,r,pal,0,8,5)
 }
 function seam(points,w,c,n=5){
  for(let i=1;i<points.length;i++)g.tube(points[i-1],points[i],w[i-1]??w,w[i]??w,c,n)
 }
 return {oval,bead,seam}
}

// Lacquer carved with a five-lobed maple and finished with a plaited cord.
// The broad faces meet at a convex ridge. Amber veins follow its relief.
function lacquer(g){
 const {seam,bead}=detail(g),A=[0,.48,.235];
 const half=[[0,.377,-1],[.211,.342,-.575],[.292,.353,-.654],[.287,.279,-.256],
  [.764,.278,-.628],[.723,.243,-.294],[.946,.286,-.204],[.564,.191,.057],
  [.952,.174,.121],[.694,.175,.344],[.737,.162,.524],[.148,.204,.414],[0,.198,.512]];
 const p=half.concat(half.slice(1,-1).reverse().map(([x,y,z])=>[-x,y+.02*x,z]));
 for(let j=0;j<p.length;j++){
  const B=p[j],C=p[(j+1)%p.length],base=g.positions.length/3;
  for(let h=0;h<5;h++){
   const t=[0,.907,1,.943,0][h];
   for(const P of [B,C]){
    const x=P[0]*t,z=A[2]+(P[2]-A[2])*t,y=P[1];
    const light=clip(.53-.266*x-.336*z+.066*cos(j*2));
    const top=mix(0xd60734,0xff5940,light);
    const c=[0xf0112e,top,mix(0xc20a29,0xff955d,light*.79),0x8b1424,0x691429][h];
    g.v(x,[A[1],y+.061,y,.061,0][h],z,c);
   }
   if(h){const k=base+h*2;g.quad(k-2,k-1,k+1,k)}
  }
 }
 for(let j of [0,4,8,16,20]){
  const p1=p[j],tip=[p1[0]*.812,p1[1]+.101,A[2]+(p1[2]-A[2])*.812];
  seam([[0,.498,.213],tip],[.023,.009],j?0xffac50:0xffcc60);
 }
 seam([[0,.483,.169],[.007,.274,.483],[.118,.201,.712],[.219,.155,.787]],[.05,.059,.055,.035],0xa53529);
 bead(.147,.204,.738,.111,amber);bead(.274,.183,.789,.084,ruby);
}

// Folded swallow kite. A pale bamboo spar catches the light along both wings.
function swallow(g){
 const {oval,bead,seam}=detail(g);
 for(let d of [-1,1]){
  const wing=(u,v)=>{
   const high=-.343-.437*u+.132*sin(PI*u),low=.391-.453*u-.685*pow(u,3);
   const x=.064+.966*u-.156*v*sin(PI*u);
   return [d*x,.265+.301*u+.192*sin(PI*u)*sin(PI*v)-.125*v,high+(low-high)*v];
  };
  for(let s of [-1,1])g.patch(12,6,(u,v)=>{
   const [x,y,z]=wing(u,v),band=clip(.31+.74*u+.11*sin(8*v));
   const c=s<0?0x155538:v===1?0x176f43:mix(0x2eac35,0xc6ed30,band);
   return [x,y+.097*s*sin(PI*v)*sin(PI*u),z,c];
  });
  for(let i=0;i<2;i++){
   let a=wing(0,i);for(let j=1;j<=8;j++){
    const b=wing(j/8,i);g.tube(a,b,i?.032:.041,.024,i?0x157344:0xdaf965,5);a=b
   }
  }
  // Forks of the tail are curved, tapering sheets of green silk.
  for(let f of [-1,1])g.patch(7,4,(u,v)=>{
   const x=.078+.422*u+(.211-.192*u)*(v-.5);
   const y=.095+.116*(1-u)+.135*sin(PI*u)+f*.056*sin(PI*v);
   return [d*x,y,.091+.832*u,f<0?0x135444:mix(0x1a984c,0xbcf039,clip(.49*u+sin(v*PI)*.51))];
  });
  seam([[0,.198,.124],[.196*d,.321,.396],[.459*d,.174,.88]],[.042,.023,.015],0xf2df77,4);
  const mark=wing(.492,.373);mark[1]+=.078;
  oval(...mark,.162,.039,.076,milk,-.53*d,9,5)
 }
 oval(0,.312,-.04,.232,.304,.564,lime,0,14,8);
 oval(0,.438,-.411,.248,.199,.199,leaf,0,12,7);
 for(let s of [-1,1]){
  bead(.119*s,.587,-.444,.084,milk);
  bead(.129*s,.64,-.463,.049,ink)
 }
 g.tube([0,.497,-.528],[0,.514,-.747],.112,.009,0xffac33,6);
 oval(0,.579,.076,.137,.061,.221,[0xf1d846,0xffff83,0xd08014],0,10,6)
}

// A single five-pointed bellflower with recessed throat and folded tips.
function bellflower(g){
 const {seam,bead}=detail(g);
 for(let j=0;j<5;j++){
  const a=-PI/2+j*T/5,A=cos(a),B=sin(a);
  const blade=(u,v,f)=>{
   const q=2*v-1,b=.072+.941*u,w=.452*pow(max(0,sin(PI*u)),.708)*q;
   const r=b-.12*abs(q)*sin(PI*u);
   return [A*r-B*w,.152+.332*u+.267*sin(PI*u)*(1-.56*q*q)+f*.137*sin(PI*u)*sin(PI*v),B*r+A*w]
  };
  for(let side of [-1,1])g.patch(10,7,(u,v)=>{
   const p=blade(u,v,side),light=clip(.31-.31*p[0]-.257*p[2]+.49*sin(PI*v)+.058*cos(13*v));
   let c=mix(0x421d97,0x8d54ec,light);
   c=mix(c,0xd5b3ff,pow(u,2)*.35+.41*pow(sin(PI*v),18)*u);
   return [...p,side<0?0x47208d:mix(0x341a82,c,clip(2.2*u))];
  });
  const line=[.21,.38,.57,.733,.925].map(u=>{const p=blade(u,.5,1);p[1]+=.008;return p});
  seam(line,[.026,.021,.018,.011,.003],0xb587fa,4);
  const bud=[A*.157,.627,B*.157];
  g.tube([0,.368,0],bud,.022,.029,0xffebbc,5);bead(...bud,.067,amber)
 }
 g.ball(0,.188,0,.338,.174,.339,glaze(0x472587,0x7854ce,0x220d5a),12,5);
 bead(0,.558,0,.124,milk)
}

// A traditional snow rabbit made with two folded leaves and nandina berries.
function snowBun(g){
 const {oval,bead,seam}=detail(g);
 oval(0,.379,.133,.811,.452,.708,snow,0,22,13);
 for(let s of [-1,1]){
  for(let k of [-1,1])g.patch(10,6,(u,v)=>{
   const f=2*v-1,w=.21*sin(u*PI)**.81*f;
   const p=[s*(.184+.328*u+w),.718+.158*u-.101*f*f+.079*k*sin(PI*v),-.128-.695*u+.102*w];
   return [...p,k<0?0x144448:mix(0x146b4e,0x9fdb36,clip(.326+.25*u+.414*sin(PI*v)))];
  });
  seam([[s*.184,.784,-.128],[s*.355,.872,-.47],[s*.509,.924,-.819]],[.024,.017,.007],0xdded82,4);
  bead(s*.328,.776,.274,.122,ruby);
  bead(s*.349-.032,.865,.237,.034,milk);
  oval(s*.512,.711,.387,.102,.024,.059,[0xffb0a3,0xffefe2,0xed897e],0,9,4);
  oval(s*.271,.224,.751,.149,.131,.126,snow,0,9,5);
 }
 bead(0,.733,.535,.057,[0xb35050,0xf48670,0x5e2334]);
 for(let s of [-1,1])seam([[0,.721,.55],[s*.042,.684,.596],[s*.107,.683,.572]],.016,0x7d4646,5);
 oval(-.494,.687,-.07,.094,.034,.047,milk,-.66,9,4)
}

// Two golden fans joined at the stem, one folded behind the other.
function maidenhair(g){
 const {seam,bead}=detail(g);
 for(const s of [-1,1]){
  const point=(u,v,k)=>{
   const a=(u-.5)*1.995+s*.625;
   const dist=.198+v*(.834+.036*cos(7*T*u)-.136*max(0,cos(T*(u-.5)))**19);
   const h=.238+.096*s+.179*v+.053*v*cos(7*T*u)+.051*k*sin(PI*v);
   return [sin(a)*dist,h,.289-cos(a)*dist];
  };
  for(let k of [-1,1])g.patch(24,7,(u,v)=>{
   const p=point(u,v,k),fold=.53+.46*cos(7*T*u);
   let col=mix(0xc7530c,0xffb10c,clip(v*1.86));
   col=mix(col,0xffed61,clip((.43+.62*fold)*v));
   return [...p,k<0?0xba6112:col];
  });
  for(let j=1;j<7;j++){
   const pts=[.08,.41,.683,.916].map(v=>point(j/7,v,1));
   seam(pts,[.013,.012,.009,.004],0xffed77,4)
  }
 }
 seam([[.168,.194,.855],[.03,.186,.644],[0,.268,.34],[.134,.364,.112]],[.058,.046,.047,.037],0x9c5019);
 seam([[0,.246,.336],[-.155,.179,.093]],[.048,.032],0x9c5019);
 bead(.165,.259,.474,.194,amber);bead(-.188,.298,.526,.149,amber)
}

// A thick, curved rain bead with an internal caustic and a porcelain gleam.
function rain(g){
 const {oval,bead,seam}=detail(g);
 const light=glaze(0x009ecd,0x7bf6ff,0x094491,.94);
 function form(u,v){
  const a=T*u,r=pow(max(0,sin(v*PI)),.603)*(.388+.659*v);
  const x=1.033*r*cos(a)+.15*(1-v)*(1-v),y=.459+.659*r*sin(a),z=1.937*v-1;
  // The curved sides retain a pool of indigo in both pink and blue light.
  // The crown stays cyan. This is volume shading, not an outline decal.
  const facing=sin(a),edge=clip((.827-facing+.173*(v-.5))/.68);
  const c=light(cos(a),facing,2*v-1),t=clip((v-.724)/.235);
  return [x,y,z,mix(c,0x124194,clip(.725*edge**1.64+.551*t))];
 }
 g.patch(31,23,form);
 const band=[];
 for(let i=0;i<=10;i++){
  const t=i/10,p=form(.388-.282*t,.715+.158*sin(PI*t));p[1]+=.028;band.push(p.slice(0,3));
 }
 seam(band,[.006,.024,.044,.058,.061,.062,.059,.052,.033,.024,.005],0x93faff,6);
 const glint=(u,v)=>form(u,v).slice(0,3);
 oval(...glint(.316,.458),.083,.048,.197,white,.36,11,6);
 bead(...glint(.296,.312),.055,white);
 oval(...glint(.142,.64),.046,.035,.093,white,.144,8,4)
}
const models=[lacquer,swallow,bellflower,snowBun,maidenhair,rain];
W.registerTokens('windcourt',['枫叶','燕子风筝','桔梗','叶耳雪兔','金扇银杏','雨滴'],(g,k)=>models[k](g));
})(window.WindSpace);
