/* Late summer letter on the reed flats. World-space metre units, shore at
 * -Z. Reeds, the raft and the boathouse all meet one rising waterline.
 * Only the pinned, tightly laced surface supports game moves. */
(function(W){
'use strict';
const {sin,cos,sqrt,exp,max,min,abs,hypot,floor,PI}=Math,T=PI*2;
const {Shape,mix,tint,smooth,clip,random}=W,{line,arc,tri}=W.riverside;
const lake=-.318;
const jasper=0x275956,mist=0x92b5bf,chalk=0xfff3d4,tea=0xbd7b48,oak=0x714738,
 root=0x43372f,rope=0xd9ae72,petrol=0x376366,sage=0x738f55,warm=0xefa75b;
const glaze=(dark,light)=>(x,y,z,n)=>mix(dark,light,smooth(n));
const within=(x,a,b)=>smooth((x-a)/(b-a));
const sq=a=>a*a;
function at(g,p,q,r,c,N=7){g.tube(p,q,r,r,c,N)}
function beam(g,x,y,z,w,h,d,c){
 g.box(x,y,z,w,h,d,c);
 // Narrow lit flank. Place it on the beam itself, at the arris.
 if(h>1)g.box(x-w*.476,y,z+d*.497,w*.049,h*.997,.006,tint(c,1.32))
}
function post(g,x,z,h=.59,r=.114){
 const up=lake+h;
 g.turned(x,up,z,[
  [r*1.04,-h-.69,0x374639],[r*1.026,-h-.04,0x374239],
  [r,-h+.077,0x604332],[r,-h+.136,0x895839],[r,-.021,0xb97846],
  [r*.913,0,0xe7b178],[r*.037,0,0xb17d55],[0,0,0x976336]
 ],11,.21+x);
 for(let j=0;j<3;j++)g.turned(x,up-.099-j*.034,z,
   [[r,-.022,0x6d4730],[r+.016,-.011,0xc78e55],[r+.013,.005,0xf5d392],[r,.009,0xae794d]],12)
}
function braid(g,p,q,sag,r=.019,col=rope){
 const fn=t=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t-4*t*(1-t)*sag,p[2]+(q[2]-p[2])*t];
 arc(g,fn,13,r,col,6)
}
function banks(o){
 const {s,k,layer,sea}=o,rnd=random(96415);
 const hill=layer('水尽处的青山',null,true);
 const depths=layer('沉在水下的河石','bed');
 sea.patch(100,75,(u,v)=>{
  const x=T*u,d=77*v**1.643;
  return [sin(x)*d,lake,-cos(x)*d,0x60acab]
 });
 const banks=[0x789ebc,0x5a99a9,0x417d7c],haze=[0xc6dfdf,0x9bc9c5,0x86baa4];
 for(let j=0;j<3;j++){
  const d=[69,52,33][j];
  hill.patch(214,4,(u,v)=>{
   const a=u*T,r=d+3.29*sin(5*a+2*j)+2*v+.87*cos(19*a);
   const h=.5+.41*sin(3*a+j+.32)*sin(11*a+j*.64)+.131*sin(17*a+2.8*j)+.053*cos(41*a);
   const col=mix(haze[j],banks[j],smooth(.071+v*.96-.35*h));
   const centre=1-.304*within(cos(a+.191*j),.67,1);
   return [r*sin(a),lake-.947+(.634+max(.068,h))*[12.84,8.187,4.231][j]*centre*v,-r*cos(a),
    tint(col,1+.023*sin(a*37+j)*v+.011*sin(a*12))]
  })
 }
 // Towering over the high bank: broad, flattened cloud bases catch
 // the valley haze, round upper rolls catch warm light from the west.
 const clouds=layer('远峰上飘来的云',null,true);
 const puff=(x,z,y,w,h,stretch=1)=>{
  clouds.patch(22,11,(u,v)=>{
   const a=T*u,b=(v-.5)*PI,haze=sin(b),tilt=cos(a)*cos(b),
    top=y+h*haze,glow=.54+.39*haze-.161*tilt+.077*sin(a*3)*cos(b);
   const rise=smooth((top-8.84)/5.781);
   const color=mix(0xa0bed9,0xfffde9,smooth(.6*glow+.65*rise));
   const d=(1+.053*sin(5*a+.131*top))*cos(b);
   return [x+cos(a)*w*d,top+.121*cos(3*a)*cos(b),z+sin(a)*w*stretch*d,
    tint(color,.986+.021*glow)]
  })
 };
 for(const [x,y,z,w,h] of [[4.1,10.2,-72.1,9.31,1.04],[1.2,10.94,-69.11,3.77,1.427],
  [5.261,12.43,-69.261,3.77,3.684],[2.313,11.47,-68.64,2.596,2.04],
  [8.24,11.934,-70.047,3.01,2.663],[11.366,10.966,-68.494,3.08,1.714],
  [15.728,10.64,-70.73,4.136,.694],[-11.32,12.651,-62,4.967,.619],[-13.93,13.18,-61.44,2.09,1.414],
  [-11.901,13.279,-62.76,1.592,1.212],[-7.466,12.653,-62.45,1.726,.436],
  [-42.311,13.1,-38.3,9.7,2.4],[-44.31,16.5,-39.7,6.7,5.93],[38.5,12.64,-46.2,8.737,1.573],
  [35.147,13.88,-45.2,3.113,2.643],[41.1,14.52,-47.651,5.62,4.541],
  [44.431,13.09,-44.271,3.748,2.59],[29.747,12.98,-46.16,3.184,.687]]){
   puff(x,z,y,w,h,.646)
 }
 // Taller, overlapping backs of willow stands in front of the distant hills.
 for(let i=0;i<122;i++){
   const a=T*i/122,r=26.1+rnd()*2.8,h=.89+1.7*rnd()+.52*cos(a*17);
   hill.ball(sin(a)*r,lake+.118,-r*cos(a),1.316+1.01*rnd(),h,1.78,
    glaze(0x426f68,mix(0x6c9673,0x8db17e,rnd())),7,4)
 }
 // A continuous bank rolls on under the water. The grass and the wet
 // fringe share vertices; the margin wanders in and out around stones.
 const turf=layer('青绿的软岸','bank',true),slate=layer('芦间的汀石','patina',true),
       seedheads=layer('堤边的细草','leaf',true),grove=layer('林子向远处延伸','bank',true);
 const bankSeed=random(173246);
 const reach=(u,h)=>6.286+1.021*sin(6.58*u+1.77*h)+.742*sin(u*13.86)+.417*cos(21.17*u+1.5*h)
  +.193*sin(37.37*u+h*.132)+.161*cos(47.48*u-h*2.3)+.094*cos(99.6*u+1.217*h);
 for(const h of [-1,1]){
  const r=bankSeed;
  const p=(u,v)=>{
    const depth=reach(u,h)+v,z=-26+47.3*u+.164*sin(21*u);
    const tide=1-exp(-.68*max(0,v));
    const hilly=1.24*tide+.226*sin(12*u+1.61*v)+.113*sin(47*u-1.18*v);
    const crest=tide*(.214*cos(1.044*v+23*u)+.93*within(v,4,14)*sin(u*13.32+1.129*h));
    return [h*depth,lake-.008+.924*min(0,v)+.051*sin(46*u)+hilly*(.272+.66*tide)+crest,z]
  };
  const fade=(u,v,y)=>{
    const texture=.348+.227*cos(u*18+.97*v)+.17*sin(9*u+.691*v)+.239*smooth(y*.76);
    const green=mix(0x438358,0xc2cd65,clip(texture));
    const earth=mix(0x53786a,0xd3b36f,within(y-lake,-.54,.094));
    return mix(earth,green,within(y-lake+.043*sin(87*u+v*1.22),.047,.313))
  };
  turf.patch(164,35,(u,t)=>{
    const v=t<.26?-1.37+6.383*t:.289+19.8*((t-.26)/.74)**1.538;
    const [x,y,z]=p(u,v);
    return [x,y,z,fade(u,v,y)]
  });
  // Rounded gneiss outcrops appear in small groups, partly buried.
  for(let j=0;j<17;j++){
    const U=.113+.791*r(),D=r()*.59-.31,L=.24+.634*r();
    for(let i=0;i<5;i++){
      const u=U+(r()-.5)*L*.069,v=D+.782*(r()-.51);
      const [x,y,z]=p(u,v),w=L*(.207+.754*r()),off=r()*T;
      const color=mix(0x9b9c85,0xd7c5a9,r());
      slate.patch(9,5,(u,v)=>{
       const a=u*T,b=(v-.5)*PI,k=cos(b)*(1+.126*sin(4*a+off)+.073*cos(a*7+b));
       const rise=sin(b),sx=w*cos(a)*k,sz=w*sin(a)*k;
       const c=mix(0x485956,color,smooth(.31+.618*rise-.166*cos(a)));
       return [x+.861*sx,y-.086+.59*w*rise+.08*sx,z+sz*1.137,c]
      })
    }
  }
  // Groundcover is low enough never to break the horizon. Its lean
  // and the hanging willow branches share the same wind.
  for(let j=0;j<82;j++){
    const U=.263+.619*r(),V=.514+5.34*r()**2,H=.128+.247*r();
    for(let i=0;i<8;i++){
      const u=U+.039*(r()-.5),v=V+.631*(r()-.5),[x,y,z]=p(u,v);
      const col=mix(0x68a846,0xd6d967,.118+.728*r());
      const lean=.027+.126*r(),stem=H*(.526+.56*r()),width=.011+.017*r(),tilt=(r()-.5)*.213;
      seedheads.patch(1,3,(u,t)=>{
        const f=(u-.5)*width*(1.-.85*t);
        return [x+f+lean*t*t,y-.067+stem*t,z+.63*f+tilt*t*t,
         tint(mix(0x53845a,col,t),.867+.221*t,.221+.412*t)]
      })
    }
    if(j%3===0){
     const [x,y,z]=p(U,V);
     for(let n=-1;n<=1;n++){
      const size=.035+r()*.038;
      slate.ball(x+n*.174,y+H*.428,z+.296*sin(n*3.552),size,size*.684,size,n?0xfff5bd:0xeac054,6,4)
     }
    }
  }
  // One undulating mass for each cluster. End both poles in the same
  // tone, so the upper surface never reads as a radial fan of wedges.
  const forms=random(439+h);
  function cluster(x,y,z,a,b,c,phase,color,n){
    const shade=mix(0x244e45,0x326b60,clip(.49+phase*.012));
    grove.patch(n,n===19?8:5,(u,t)=>{
      const theta=u*T,d=(t-.5)*PI;
      const s=cos(d),dx=s*cos(theta),dz=s*sin(theta),dy=sin(d);
      const r=1+.096*sin(3.2*dx+4.6*dz+phase)*cos(4.9*dy+phase)
             +.088*cos(6.423*dx+1.142*dy+phase)*sin(4.187*dz-2.02*dy);
      const q=smooth(.432+.408*dy-.267*dx-.086*dz+.86*(r-1));
      return [x+a*dx*r,y+b*(dy*r-.166*dx),z+c*dz*r,
       tint(mix(shade,color,q),.977+.07*q,.228)]
    })
  }
  for(let j=0;j<43;j++){
    const u=j/43+.023*r(),w=1.89+1.148*r(),[x,y,z]=p(u,6.19+7.86*r()),B=1.21+1.962*r();
    const warm=mix(0x548971,0xb1c563,.78*r());
    cluster(x,y-.462,z,w,B,1.312*w,j,warm,19);
    for(let k=0;k<2;k++){
      const angle=2.71*k+forms()*1.958,w2=w*(.344+.376*forms());
      const light=mix(warm,0xbccd68,.223*forms());
      cluster(x+w*.712*cos(angle),y-.381+B*forms()*.698,z+w*.849*sin(angle),
        w2,B*(.472+.144*forms()),w2*1.136,forms()*15.95,light,9);
    }
  }
 }
 depths.patch(58,68,(u,v)=>{
  const x=(u-.5)*52,z=(v-.5)*57;
  const f=.53+.19*sin(.546*x-.749*z)+.141*cos(1.57*x+.975*z)+.09*sin(3.41*x-3.76*z);
  return [x,lake-1.34+.727*f,z,mix(0x446e68,0xc7b578,f)]
 });
 const smoothStone=glaze(0x4c685d,0xc8bea0);
 for(let i=0;i<161;i++){
  const a=rnd()*T,r=(4+.471*rnd()+6.8*rnd()**2)/max(abs(sin(a)),abs(cos(a)));
  const x=r*sin(a),z=r*cos(a),w=.103+.35*rnd()**2;
  depths.ball(x,lake-.94+.27*sin(1.57*x+.975*z),z,w,w*.644,w*.71,smoothStone,7,4)
 }
}

function boathouse(o){
 const planks=o.layer('船棚 · 杉木与灰泥','patina',true),
       roof=o.layer('青瓦和铜脊','patina',true),
       bridge=o.layer('晒篙台与栈桥','patina',true);
 const x=-1.81,z=-12.471,door=z+2.204,top=3.255,base=.451;
 // The arch faces the water. The open boat well has an back opening,
 // piles and a sill, on both sides of the narrow boarding pontoon.
 const g=planks;
 const rear=z-2.118;
 // The lake is visible behind the open well, under its shaded lintel.
 g.box(x,2.671,rear,4.73,.89,.114,0x895235);
 for(const h of [-1,1]){
   g.box(x+h*1.676,1.338,rear,1.304,2.354,.125,0x9b6236);
   beam(g,x+h*1.032,1.24,rear,.126,2.81,.145,0x78472d);
   at(g,[x+h*1.049,1.676,rear+.12],[x+h*.417,2.226,rear+.12],.094,0x694834);
 }
 for(let i=0;i<4;i++)g.box(x,2.532,z-1.61+i*.87,4.617,.151,.141,0x764327);
 for(const side of [-1,1]){
  const dx=x+side*2.303;
  g.box(dx,1.797,z,.139,2.67,4.273,0xffdfaa);
  for(let i=0;i<=4;i++){
   const az=door-i*1.1;
   beam(g,dx,1.23,az,.214,3.822,.213,tea);
   g.box(dx,base-.192,az,.27,.124,.249,oak);
   if(i<4)g.box(dx+side*.078,1.75,az-.56,.038,1.038,.775,jasper);
  }
  g.box(dx,2.951,z,.332,.213,4.776,oak);
  const frame=x+1.673*side;
  g.box(frame,1.27,door-.051,1.321,2.39,.17,0xedcd96);
  for(let j=0;j<9;j++)g.box(frame+side*(j-4)*.146,.64,door+.027,.136,.864,.041,
   mix(0x77462c,0xab673e,.56+.32*cos(j*17.8)));
  g.box(frame,1.73,door+.033,.91,1.015,.091,petrol);
  for(let a of [-1,1])for(let b of [-1,1])
   g.box(frame+a*.187,1.705+b*.202,door+.087,.343,.363,.021,b>0?0x94c9be:0xffcf75);
  g.box(frame,1.147,door+.075,1.066,.119,.27,tea);
  g.box(frame,2.302,door+.031,.999,.076,.198,oak);
  beam(g,x+side*1.059,1.18,door+.091,.186,3.752,.198,tea);
  g.box(x+side*1.065,.592,door+.101,.211,.09,.219,0xe1aa62);
  at(g,[dx,1.945,door+.114],[x+side*.971,2.951,door+.114],.093,oak);
  at(g,[x+side*1.083,2.21,door+.075],[x+side*.417,2.879,door+.075],.102,tea);
  // Worn planking extends alongside the submerged piles, not across
  // the opening. A few holes between the boards show the water beneath.
  for(let i=0;i<27;i++)
   bridge.box(x+side*1.783,base-.258,door+.825-i*.223,1.56,.134,.214,tint(0xd79859,.96+.074*cos(i*11)));
  bridge.box(x+side*1.779,base-.45,door+.897,1.748,.24,.157,oak);
  for(let r of [1.12,2.495])post(bridge,x+side*r,door+.82,.997,.121)
 }
 g.box(x,2.71,door,4.725,.645,.151,chalk);
 g.box(x,2.411,door+.055,4.778,.181,.234,tea);
 g.box(x,3.018,door+.052,5.238,.249,.294,oak);
 const peak=4.951;
 for(const side of [-1,1]){
  const dz=z+side*2.233;
  tri(g,[x-2.478,top-.247,dz],[x+2.478,top-.247,dz],[x,peak,dz],0xf6ddab,0xedcb96,0xfff3ce);
  for(let i=-3;i<=3;i++){
   const w=.54*i,y=peak-.856*abs(w)-.071;
   g.box(x+w,(y+3.056)*.5,dz+.044*side,.075,y-3.05,.081,tea)
  }
 }
 const pane=door+.124;
 g.box(x,3.631,pane,1.03,.922,.15,oak);
 g.box(x,3.633,pane+.081,.906,.803,.043,jasper);
 for(let i=-1;i<=1;i++){
   g.box(x+i*.272,3.62,pane+.11,.228,.653,.021,i===1?0xffcf69:0xffeab0);
   g.box(x+i*.298,3.668,pane+.126,.264,.034,.028,tea)
 }
 // Two overlapping slopes with a slightly turned eave, irregular
 // ribbons of glazed tile, and a low plastered ridge cap.
 const r=random(653);
 for(const h of [-1,1]){
  const fold=(u,v,l=0)=>[x+h*u*2.967,peak+.123-u*2.25+.239*u**4+.086*(2*v-1)**4+l,z-2.962+5.924*v];
  roof.patch(20,12,(u,v)=>[...fold(u,v),mix(0x2b4949,0x456c69,u)]);
  for(let j=0;j<25;j++){
    const c=mix(0x316363,0x609993,r());
    roof.patch(12,4,(u,v)=>[...fold(u,(j+v)/25,.044+.042*cos(v*T)),tint(c,.91+.087*cos(v*T)+.14*u)])
  }
  for(const t of [0,1]){
   arc(roof,u=>fold(u,t,-.055),12,.115,oak,7);
   arc(roof,u=>fold(u,t,.037),12,.08,0x315452,8);
   arc(roof,u=>fold(u,t,-.092),12,.059,tea,7)
  }
  arc(roof,u=>fold(1,u),8,.077,0x1e4545,7)
 }
 roof.box(x,peak+.139,z,.28,.198,6.198,0x487670);
 for(const h of [-1,1])roof.ball(x,peak+.149,z+h*3.07,.149,.191,.154,0x79a596,11,7);
 // A dry strip for the boat. The piles continue into the river bed.
 const start=[x+1.78,door+.77],end=[2.638,-5.537];
 for(let i=0;i<19;i++){
  const u=i/18,dx=start[0]+(end[0]-start[0])*u,dz=start[1]+(end[1]-start[1])*u;
  bridge.box(dx,.124+.079*(1-u),dz,1.573,.133,.241,tint(0xe5ae74,1+.066*sin(i*43)),.536);
  if(i%6===0){
    for(const sign of [-1,1])post(bridge,dx+sign*.674,dz-sign*.402,sign>0?.937:.736,.088);
    if(i>0)braid(bridge,[dx-.866+.674,.464,dz-1.315-.402],[dx+.674,.464,dz-.402],.131)
  }
 }
 for(const sign of [-1,1])at(bridge,[start[0]+sign*.51,.026,start[1]-sign*.304],[end[0]+sign*.51,-.017,end[1]-sign*.304],.104,oak);
 return {x,z}
}

// A carpet woven around a floating bed of full-length reed bundles.
// Height zero is the upper envelope of the weave, in the same reference
// as the centres used by the ray picker. Only the ends break the line.
function ferry(o){
 const {s,layer,soil}=o,rnd=random(335);
 const hold=layer('浮排 · 青竹底梁','patina',true),side=layer('苇筏 · 麻绳和芦秆','patina',true);
 for(const g of [hold,side,soil])g.onDeck=true;
 soil.name='晒暖的苇席';soil.wash='wood';soil.outside=false;
 const ends=()=>.087+.101*rnd();
 // Air-filled culms below the mat meet the water at -318 mm.
 for(let i=0;i<29;i++){
  const x=(i-14)*.248,a=3.577+ends(),b=3.622+ends();
  const c=mix(0x718357,0xbc9e52,rnd());
  hold.tube([x,-.245,-a],[x,-.245,b],.141,.139,c,10);
  for(const z of [-a,b]){
    const h=Math.sign(z);
    hold.patch(10,3,(u,v,j,k)=>{
     const r=[.141,.127,.087,.071][k];
     return [x+r*cos(u*T),-.245+r*sin(T*u),z+h*[0,.009,.013,-.051][k],
      [c,0xe3bd75,0xb5914b,0x424731][k]]
    })
  }
 }
 for(let i=0;i<66;i++){
  const z=(i-32.5)*.111,x0=-3.506-ends(),x1=3.506+ends(),c=mix(0xbe995b,0xdbc477,rnd());
  side.tube([x0,-.077,z],[x1,-.077,z],.072,.072,c,8);
  for(let h of [-1,1]){
   const x=h>0?x1:x0;
   side.tube([x,-.077,z],[x+h*.012,-.077,z],.069,.034,0xf0d28c,8);
   side.tube([x+h*.012,-.077,z],[x-h*.044,-.077,z],.034,.027,0x916534,7);
  }
 }
 for(const h of [-1,1])for(const d of [1.226,2.841]){
   at(hold,[h*d,-.126,-3.854],[h*d,-.126,3.875],.085,oak,8);
   for(const end of [-1,1])for(let j=-1;j<=1;j++){
    const x=h*d+.054*j;
    arc(side,u=>[x,-.208+.176*cos(T*u),end*(3.543+.196*sin(T*u))],12,.031,rope,6)
   }
 }
 // A thin rush binding overlaps the cut ends. Leave a small fringe,
 // then wind the binding under and over the outside stems.
 for(const d of [-1,1]){
  for(let n=0;n<2;n++){
   const k=n?-.059:.0;
   const tone=n?0xc2904e:0xe7c575;
   arc(side,u=>[d*(3.568+k+.012*sin(22*u)),.004+.007*sin(u*89),-3.62+u*7.24],48,.028,tone,6);
   arc(side,u=>[u*7.072-3.536,.004+.007*cos(72*u),d*(3.608+k+.021*sin(16*u))],48,.029,tone,6);
  }
  for(let i=0;i<23;i++){
   const u=(i+.549)/23,dx=d*3.567,az=-3.578+u*7.156;
   const cord=i%5===0?0x768267:0xeacc8a;
   arc(side,u=>[dx+.103*cos(u*T),-.059+.103*sin(u*T),az+.136*(u-.5)],8,.021,cord,6);
   arc(side,u=>[az+.136*(u-.5),-.085+.139*sin(u*T),d*3.591+.135*cos(u*T)],8,.022,cord,6)
  }
 }
 const shade=glaze(0x947144,0xffebaf);
 for(const a of [-1,1]){
  // A few loose ends and knots on the outside of the last playable column.
  for(let j=-1;j<=1;j++)for(const h of [-1,1]){
   const z=h*(3.11+.058*j);
   arc(side,u=>[a*(3.523+.132*cos(T*u)),-.121+.154*sin(T*u),z],9,.034,rope,6);
   if(!j)side.ball(3.549*a,.028,z,.072,.043,.096,shade,8,6)
  }
 }
 soil.patch(46,48,(u,v)=>{
  const x=2*u-1,z=2*v-1,edge=abs(x)**12,rim=abs(z)**12;
  const dx=.026*sin(z*13)+.019*sin(z*32+.48)+.037*sin(z*5+1.3);
  const dz=.034*sin(x*21)+.02*sin(x*47)+.039*sin(x*8+2.9);
  const y=-within(abs(x),.89,1)*(.023+.012*cos(32*z))-within(abs(z),.89,1)*(.031+.007*sin(13*x));
  return [x*3.514+edge*dx,y,z*3.643+rim*dz,mix(0xc8ab62,0xe8ce87,.46+.139*sin(7*x+4*z)+.171*cos(6*z-5*x))]
 });
 // The mat is secured before the first figure descends. Store the real
 // current mooring position when a player enters from the moving map.
 s.moor={height:0,at:-1,travel:0,hit:0,departure:-1};
 s.reset=(save,t)=>{
  s.touches=0;s.tiedAt=-8;s.touchedAt=-8;s.loaded=0;
  const m=s.moor;m.at=t;m.saved=m.travel;m.hit=0;m.departure=-1;
 };
 s.begin=t=>{s.moor.departure=t;return s.k===4?5380:3170};
 s.follow=view=>{
   const yaw=view.yaw,pitch=view.pitch,start=view.aim,distance=view.distance,last=s.k===4;
   return u=>{
     const one=within(u,.007,.336),open=1-within(u,.652,.998);
     const step=one*open*(last?1:.83), arc=within(u,.074,.346)*(1-within(u,.424,.705));
     const trail=within(u,.311,.776);
     view.yaw=yaw+(last?12.61:7.3)*arc;
     view.pitch=pitch+(last?16.47:12.34)*step-6.193*step*trail;
     view.aim=start+(-.224-(last?5.55:3.41)*trail)*step;
     s.trackX=-1.762*step;
     s.liftLens=-.238*step;
     view.distance=distance-(last?11.865:10.43)*step;
     view.setLens(0)
   }
 };
}
function barge(o){
 const {s,layer}=o,m=s.moor;
 const bollard=[.236,.312,-4.632];post(o.block,bollard[0],bollard[2],.79,.123);
 const hull=layer('苇荡来信 · 靠岸的乌篷船','patina',true,(n,t,v)=>{
  const q=v.reduced?0:t;
  s.progress=s.work(v);
  s.sun=.717+.156*s.progress;
  let b=v.reduced?1:within(t,.02,4.46);
  if(m.at>=0)b=max(b,m.saved+(1-m.saved)*(v.reduced?1:within(t-m.at,0,.825)));
  // At the end of the visit the bow comes round in open water.
  // It must be facing upstream before entering the span between piles.
  const e=m.departure<0?-1:v.reduced?9:t-m.departure;
  const finish=s.k===4;
  const leaving=e>=0;
  const u=leaving?within(e,finish?1.347:.744,finish?5.264:3.122):0;
  if(leaving)b=1-within(e,finish?1.16:.564,finish?1.525:.875);
  m.travel=b;
  const quiet=m.at<0?1:1-within(t-m.at,0,.444);
  m.height=v.reduced?0:quiet*(.024*sin(1.316*q)+.016*sin(.851*q+1.012));
  const elapsed=clip((t-s.tiedAt)/1.618);
  const tug=v.reduced?0:sin(3*PI*elapsed)*sin(PI*elapsed)**2;
  m.tug=tug;
  const bearing=leaving?-3+92.55*within(e,finish?1.495:.841,finish?2.95:1.856):-86+83*within(b,.383,1);
  const a=(bearing+.817*sin(.739*q)+3.87*tug)*PI/180;
  const x=(leaving?-1.606-.204*within(e,.197,1.602): -1.79+.184*b-.086*sin(PI*b))+.082*tug;
  const z=(leaving?-5.426-(finish?11.096:6.672)*u:-11.647+6.221*b)-.037*tug;
  const y=lake+.041*sin(1.572*q+.741)+.052*tug;
  n.setPosition(x,y,z);
  n.setRotationFromEuler(.744*sin(1.53*q),a*180/PI,.84*sin(q*1.91));
  m.x=x;m.z=z;m.a=a;m.y=y;
 });
 const P=(a,r,h)=>[1.348*cos(a)*r,.314*abs(cos(a))**3+h,.45*sin(a)*r*(1-.511*cos(a)**2)];
 const strakes=[[-.183,.417,0x363930],[-.043,.724,0x413d37],[.059,.867,0x8f5032],[.211,.986,0xbe7242],[.285,1,0x7f442f],[.338,1.032,0xcf9a52],[.356,.948,0xede1ad],[.283,.913,0x855235],[.04,.714,0x653d2b],[.034,0,0x5a3929]];
 hull.patch(42,strakes.length-1,(u,v,i,k)=>{
   const [y,r,c]=strakes[k];return [...P(T*u,r,y),tint(c,.91+.146*cos(T*u+.317))]
 });
 for(let i=0;i<5;i++)hull.box(-.859+i*.406,.264+.059*abs(i-2),0,.187,.063,i===2?.739:i%2?.621:.407,0xf2c17e);
 // The stitched canvas sits on four ash hoops. Leave the bow open
 // so that the paper and seal can still be seen from the quay.
 const span=u=>.434-.166*(1-u)**2.62-.013*u;
 const rib=(u,v,raise=0)=>{
   const a=(v-.5)*2.804,b=sin(3*PI*u)**2,h=.313+.087*(1-u)**3;
   return [-.864+u*1.071,h+(.911-h-.015*b+raise)*cos(a),
     (span(u)-.009*b+raise)*sin(a)]
 };
 hull.patch(39,24,(u,v)=>{
   const a=(v-.5)*2.804,b=sin(3*PI*u)**2;
   const dye=mix(0x224b4d,0x78a48d,.163+.715*cos(a-.294));
   return [...rib(u,v),tint(dye,.907+.074*b+.045*sin(u*81.3)+.043*cos(u*19.8))]
 });
 for(let i=0;i<4;i++){
   const u=i/3;
   arc(hull,v=>rib(u,v,.004),22,.019,0xc58d54,7);
   arc(hull,v=>rib(u,v,.019),22,.008,0xf1cc8b,5);
   for(const v of [0,1]){
     const [x,y,z]=rib(u,v);
     line(hull,[x,y+.014,z],[x,.276+.126*(1-u)**2,z*.93],.021,oak,7)
   }
 }
 for(const side of [0,1])arc(hull,u=>rib(u,side),18,.015,oak,7);
 // A shallow bamboo tray with two separate slots.
 hull.box(.488,.338,0,.593,.041,.51,0xb17b4e);
 for(const side of [-1,1])hull.box(.488,.361,side*.251,.593,.033,.024,0xf2bc71);
 line(hull,[.824,.386,0],[.824,.91,0],.019,oak,8);
 const lamp=[[0,-.192,oak],[.054,-.176,oak],[.065,-.153,tea],[.086,-.148,root]];
 for(let i=0;i<=12;i++){
   const u=i/12,r=.066+.075*Math.pow(sin(PI*u),.6),h=-.128+.271*u;
   lamp.push([r,h,mix(0xe66835,0xffe399,.22+.754*sin(PI*u))]);
   if(i<12)lamp.push([r-.003,h+.004,mix(0xb25632,0xe79d4c,sin(PI*u))])
 }
 lamp.push([.087,.151,oak],[.081,.173,0xffcc78],[.086,.183,oak],[.056,.201,root],[.025,.217,tea],[0,.219,oak]);
 hull.turned(.824,.746,0,lamp,18);
 arc(hull,v=>[.824+.045*cos(v*PI),.933+.079*sin(v*PI),0],10,.008,oak,6);
 // As each letter reaches the skiff, it becomes a physical object
 // lashed to the foredeck, visible after the figures leave the mat.
 const count=s.k===4?2:s.k===3?1:0;
 s.loaded=0;
 for(let i=0;i<count;i++){
  const panel=layer('乌篷船 · 第'+(i+1)+'封回信','patina',true,(n,t,v)=>{
   s.loaded=clip(count-(v.goals?.deliveries??count),0,count);
   n.active=i<s.loaded;
   if(!n.active){
     n.setPosition(0,0,0);n.setRotationFromEuler(0,0,0);return
   }
   n.setPosition(m.x,m.y,m.z);
   const q=v.reduced?0:t;
   n.setRotationFromEuler(.744*sin(1.53*q),m.a*180/PI,.84*sin(q*1.91))
  });
  const letter=W.reedLetter(),d=count===1?0:i?1:-1,theta=.129*d-.035;
  for(let j=0;j<letter.positions.length;j+=3){
    const x=.444*letter.positions[j+2],z=-.536*letter.positions[j];
    panel.positions.push(.477+.138*d+x*cos(theta)-z*sin(theta),.354+.342*letter.positions[j+1],
      .016*d+x*sin(theta)+z*cos(theta));
  }
  panel.colors.push(...letter.colors);panel.indices.push(...letter.indices)
 }
 const lanyard=layer('船头 · 系往岸桩的绳','patina',true,n=>{
  const b=clip((m.travel-.912)/.088);
  n.active=b>.002;
  if(!n.active)return;
  const x=m.x+1.286*cos(m.a),z=m.z-1.286*sin(m.a),y=m.y+.595;
  const dx=bollard[0]-x,dz=bollard[2]-z;
  const dy=bollard[1]-y,d=hypot(dx,dz);
  n.setPosition(x,y,z);n.setScale(b*hypot(d,dy),min(1,b),1);
  n.setRotationFromEuler(0,-Math.atan2(dz,dx)*180/PI,Math.atan2(dy,d)*180/PI)
 });
 braid(lanyard,[0,0,0],[1,0,0],.127,.022,0xe7bf77);
}

function reeds(o){
 const r=random(3884),pale=[0x68895b,0x91ab67,0xb1bc68,0x639265,0x6a9c66];
 const tree=o.layer('柳叶垂进水中','leaf',true),wood=o.layer('水边的柳根','patina',true);
 const left=o.layer('左岸的蒲草','leaf',true),right=o.layer('右岸的苇花','leaf',true);
 function cane(g,x,z,h,c){
  const a=.143+h*.078;
  // Two broad, slightly translucent slopes meet at the midrib.
  // Let the crown take most of the wind; keep roots pinned below water.
  for(let j=0;j<4;j++){
   const theta=j*2.402+.62*r(),b=.261+r()*.42,H=h*(.52+.39*r()),w=.041+r()*.037;
   g.patch(2,5,(u,v)=>{
    const q=w*(2*u-1)*(.112+.888*sin(PI*v)**.61),s=b*v*v,curl=.043*sin(v*PI)*sin(u*PI);
    return [x+a*v+s*cos(theta)+q*sin(theta),lake-.18+(H+.19)*v-.28*v**5+curl,
     z+s*sin(theta)-q*cos(theta),tint(mix(0x365d48,c,v),.861+.227*(1-u)+.074*v,v)]
   })
  }
  if(r()>.43)return;
  const f=(v,w)=>[x+a*v+w,lake-.19+(h+.186)*v,z+sin(v*1.512)*.184];
  g.patch(1,6,(u,v)=>[...f(v,.015*(u*2-1)),tint(0x839346,.811+.16*v,v)]);
  const color=mix(0xb3844b,0xffdd88,r());
  g.patch(6,5,(u,v)=>{
    const w=(.015+.033*sin(v*PI)**.58);
    const [X,y,Z]=f(.86+.283*v,w*cos(T*u));
    return [X,y,Z+w*sin(T*u),tint(color,.806+.24*v+.096*sin(u*T),.86+.14*v)]
  })
 }
 for(const h of [-1,1]){
   const g=h<0?left:right;
   for(let k=0;k<17;k++){
    const near=k<8;
    const x=h*(near?4.493+r()*.51:4.94+r()*2.78),z=near?-8.108+14.943*k/7:-13.596+r()*17.568;
    // Keep the foreground low. From the far end of the orbit, a
    // single tall head beside a corner can hide the last counter.
    const fore=within(z,-1.86,3.12);
    const H=(near?.501+r()*.665:1.176+r()*.546)*(1-.294*fore);
    for(let j=0;j<(near?4:8);j++){
     cane(g,x+h*.712*fore+.55*r()-.283,z+.9*r()-.477,H*(.633+.51*r()),pale[floor(r()*pale.length)])
    }
   }
 }
 // Reeds in the shallows only. Keep the water in front of the
 // centre and the boat lane open in the playing view.
 for(const [x,z,h,n] of [[-3.99,-7.268,1.256,8],[-3.762,-6.652,.916,6],
  [4.052,-7.337,1.271,11],[3.787,-7.9,1.58,8],[4.31,-6.537,1.01,6],
  [-3.29,5.1,.57,6],[3.498,5.361,.871,8],[3.395,5.885,.61,6],[-3.906,5.71,.92,7]]){
   for(let i=0;i<n;i++)cane(x<0?left:right,x+.558*(r()-.5),z+.54*(r()-.5),h*(.681+.556*r()),pale[floor(r()*pale.length)])
 }
 // Several fine sprays come off each leeward branch. Darker leaves
 // always face the tree, keeping the silhouette light at the tips.
 const flood=random(817),pools=[[5.96,-12.827,4.946,-1],[-6.67,-15.517,4.593,1],[9.461,-6.288,4.311,-1]];
 for(const [x,z,H,side] of pools){
  const rootY=lake-.27,stem=v=>[x+side*(.54*sin(v*3.54)-.47*v),rootY+v*H,z-.6*v];
  for(let j=0;j<9;j++)wood.tube(stem(j/9),stem((j+1)/9),.323-j*.024,.299-j*.024,tint(0x594837,.896+.17*flood()),8);
  // Fan out the base where the trunk enters the ground. The roots
  // end below the lowest strand, including during a rising tide.
  for(let k=0;k<7;k++){
    const a=.913*k+.294*side,b=stem(.276+.047*sin(3.7*k)),reach=.531+.092*sin(5.7*k);
    const p=[x+cos(a)*reach,lake+.273+.158*cos(k*2.72),z+sin(a)*reach];
    const q=[x+cos(a)*(reach+.428),lake-.319,z+sin(a)*(reach+.449)];
    wood.tube(b,p,.121,.154,0x624936,7);
    wood.tube(p,q,.153,.053,0x4e4236,7)
  }
  const light0=0xc6d871,light1=0x7ba557,shade=0x246653;
  for(let j=0;j<12;j++){
   const a=j*2.399+.126*r(),l=.56+1.936*r(),q=stem(.31+r()*.475);
   const dx=x+cos(a)*l+side*.613,dz=z+sin(a)*l,y=rootY+H+.624*cos(a*.37)+.753*r()-.26*l;
   const c=mix(light1,light0,.313+.286*r()-.238*cos(a));
   const mid=[q[0]*.54+.46*dx,.627*q[1]+.373*y,.54*q[2]+.46*dz];
   wood.tube(q,mid,.169,.113,0x654638,7);
   wood.tube(mid,[dx,y,dz],.118,.041,0x604b38,7);
   // An undulating hood with distinct lobes, broad enough to gather
   // the leaflets into one mass when seen from the opposite shore.
   const w=1.12+.45*r(),height=.775+.34*r();
   tree.patch(22,8,(u,v)=>{
     const a=u*T,j=(v-.5)*PI;
     const lobes=.099*cos(5*a+1.45*v+l)+.126*sin(3*a-1.23*v);
     const radius=w*cos(j)*(1.+lobes+.085*sin(9*a+1.34*v));
     const tintA=clip(.491+.514*sin(j)+cos(j)*(.094*sin(4*a+1.34*v)-.116*cos(a)));
     return [dx+radius*cos(a),y+height*(sin(j)+cos(j)*lobes),dz+.88*radius*sin(a),
       tint(mix(shade,c,smooth(tintA)),.98+.067*cos(5*a-2.83*v)*cos(j),.4+.273*v)]
   });
   const sprays=H<4.5?5:11;
   for(let k=0;k<sprays;k++){
    const a=(k+.548*flood())*T/sprays,D=.576+.323*flood(),length=1.12+1.933*flood(),
     bend=.075+.205*flood(),tintY=flood(),green=mix(0x518054,c,.226+.613*tintY);
    const tip=v=>{
      const spread=w*(D+.476*(1-exp(-6*v)))+.09*sin(8.6*v+a);
      return [dx+spread*cos(a)+bend*v*v,y+.419*height-length*v,dz+spread*sin(a)*.908+.141*sin(4.72*v+a)]
    };
    // A curved, tapered twig carries pairs of small blades.
    let point=tip(0);
    for(let j=1;j<=7;j++){
      const t=j/7,p=tip(t),g=mix(green,c,.21+.351*t);
      for(let h=-1;h<=1;h+=2){
        const s=tip(t-.12),angle=a+h*.853+.57*sin(j*2.3);
        const len=(.302+.229*flood())*(1.071-.249*t),width=(.035+.048*flood())*(1.11-.528*t);
        const dx1=h*.113*sin(angle)+.073, dz1=h*.133*cos(angle);
        const end=[s[0]+dx1,s[1]-len,s[2]+dz1],mv=[s[0]+dx1*.697,s[1]-.436*len,s[2]+dz1*.648];
        const axis=[width*cos(angle),width*sin(3*a)*.241,-width*sin(angle)];
        const sideA=mv.map((x,i)=>x+axis[i]),sideB=mv.map((x,i)=>x-axis[i]);
        const col=tint(g,.945+.111*cos(a*2+t*3.7),.206+.721*t);
        const ia=tree.v(...sideA,col),ib=tree.v(...sideB,col);
        tree.indices.push(tree.v(...s,col),ia,ib,ia,tree.v(...end,tint(c,.897+.141*t,.199+.74*t)),ib)
      }
      const dx1=.028*(1-.53*t)*sin(a),dz1=.028*(1-.53*t)*cos(a);
      const back=tree.v(...point,g),fore=tree.v(...p,g);
      tree.indices.push(back,fore,tree.v(point[0]+dx1,point[1],point[2]+dz1,g),fore,back,tree.v(p[0]+dx1,p[1],p[2]+dz1,g));point=p
    }
   }
  }
 }
}
function heron(o){
 const {s}=o;
 const x=2.964,z=-4.571,h=1.025;
 post(o.block,x,z,h,.173);
 const ash=glaze(0xabb9ad,0xfffbe8),bill=0xeea84a,feet=0x624d34;
 const w=o.layer('芦间的白鹭 · 立在桩上','patina',true);
 for(const side of [-1,1]){
  const q=x+side*.057,t=z+.061*side;
  at(w,[q,lake+h,t],[q-.019,lake+h+.248,t],.02,feet);
  at(w,[q-.019,lake+h+.248,t],[q+.041,lake+h+.547,t],.024,feet);
  for(const k of [-1,1])at(w,[q,lake+h+.012,t],[q-.093,lake+h+.012,t+.039*k],.013,feet)
 }
 const base=lake+h+.558;
 w.ball(x,base,z,.407,.246,.235,ash,16,10);
 for(const side of [-1,1])w.ball(x+.115,base+.048,z+.126*side,.407,.184,.134,ash,16,9);
 const neck=o.layer('白鹭 · 低头听水','patina',true,(n,t,v)=>{
  const idle=v.reduced?0:t,age=clip((t-s.touchedAt)/1.04);
  s.touchLevel=sin(PI*age)**2;
  const bow=v.reduced?0:(.036*sin(1.035*t)+.031*cos(1.942*t)+.29*exp(-sq(((t+4.6)%11.97-6.031)*1.484))+.682*s.touchLevel);
  n.setPosition(x-.175,base+.079,z);n.setRotationFromEuler(0,-14+4.7*sin(idle*.663)+22*(v.reduced?0:s.touchLevel),bow*51)
 });
 const knots=[[0,0,0,.142],[-.141,.119,0,.119],[-.165,.241,0,.091],[-.061,.461,0,.083],[-.078,.601,0,.078],[-.205,.672,0,.077]];
 for(let i=1;i<knots.length;i++){
  const a=knots[i-1],b=knots[i];neck.tube(a,b,a[3],b[3],0xfff8df,10);
  neck.ball(b[0],b[1],b[2],b[3],b[3],b[3],ash,8,5)
 }
 neck.ball(-.202,.679,0,.169,.124,.133,ash,13,9);
 neck.tube([-.316,.671,0],[-.648,.634,0],.052,.003,bill,10);
 for(const k of [-1,1]){
  neck.ball(-.277,.708,.109*k,.025,.025,.018,0x282932,10,7);
  neck.tube([-.149,.77,k*.063],[.108,.758,k*.045],.032,.002,0xfff4d6,7)
 }
 s.touchLevel=0;s.touchedAt=-8;s.tiedAt=-8;s.touches=0;
 s.perch=[x,base+.26,z];
 s.touch=(ray,now,apply)=>{
  const v=ray.d,reach=(p,h,w,d)=>{
   const u=ray.o.x-p[0],y=ray.o.y-p[1],z=ray.o.z-p[2],a=-(u*v.x+y*v.y+z*v.z);
   return a>=0&&sq((u+a*v.x)/w)+sq((y+a*v.y)/h)+sq((z+a*v.z)/d)<1
  };
  const m=s.moor;
  if(reach(s.perch,.928,.794,.66)){
    if(apply){s.touchedAt=now;s.touches++}
    return true
  }
  if(m.travel>.986&&reach([m.x,m.y+.43,m.z],.876,1.391,.681)){
    if(apply){s.tiedAt=now;s.touches++}
    return true
  }
  return false
 };
}

// Folded paper and wax, large enough to recognise once the basket
// reaches the far end of the mat. It has one press mark, no lettering.
W.reedLetter=()=>{
 const g=new Shape(),ivory=0xfff7db;
 const soft=x=>Math.sign(x)*abs(x)**.237;
 const profile=[[.85,.022,0x91542f],[1,.067,0xb5763c],[1,.167,0xd8a764],[.952,.207,0xf9e7b9],[0,.207,ivory]];
 g.patch(36,profile.length-1,(u,v,i,j)=>{
  const [d,h,c]=profile[j];
  return [.394*d*soft(cos(u*T)),h,.274*d*soft(sin(u*T)),tint(c,.963+.039*cos(T*u))]
 });
 const L=[-.364,.221,-.223],R=[.364,.221,-.223],B=[0,.224,.079];
 for(const side of [-1,1])at(g,[.341*side,.209,.22],[.114*side,.211,-.016],.018,0xe4b27c);
 tri(g,L,R,B,ivory,ivory,0xffda9a);
 for(const p of [L,R])at(g,p,B,.019,0xbd7545);
 g.ball(.004,.241,.048,.114,.044,.109,glaze(0x903526,0xe87038),16,7);
 // Only one side of the quill escapes the wafer.
 const down=[.044,.257,.026],tip=[.273,.276,-.18];
 const bend=[.141,.284,-.122];
 tri(g,down,bend,tip,ivory,0x8fbda6,ivory);
 tri(g,down,[.217,.284,-.038],tip,0xffe6b3,ivory,ivory);
 at(g,[-.04,.287,.099],[.248,.289,-.149],.015,0x688675,7);
 return g
};
W.reedLanding=()=>{
 const g=new Shape();
 // A little skiff at the receiving end of each line.
 g.patch(22,6,(u,v)=>{
  const x=cos(u*T),z=sin(u*T),b=.614+.386*v;
  return [x*.417*b,.022+.164*v+.129*v*x*x,z*.189*b,
    v>.74?0xf6cc78:v>.55?0xb78348:0x267460]
 });
 g.ball(0,.154,0,.335,.066,.132,0x735137,15,6);
 for(const h of [-1,1])at(g,[.131*h,.211,-.167],[.131*h,.211,.167],.032,0xffdc88,7);
 return g
};
W.reedCord=(cells,list,lane)=>{
 const g=new Shape(),edge=lane?0x914626:0x325342,base=lane?0xc56238:0x267e6d;
 for(let k=1;k<list.length;k++){
  const [x,y,z]=cells[list[k-1]],[X,Y,Z]=cells[list[k]];
  const dx=X-x,dz=Z-z,pt=(u,w,h)=>[x+dx*u+dz*w,y+h,z+dz*u-dx*w];
  // The guide lies flat on the mat. A round cord tall enough to read
  // from the side can break through the vanes of a quill. Weave its
  // broad face under the pieces, with arrows between adjacent centres.
  g.patch(12,6,(v,u)=>{
   const d=.074*(2*u-1),profile=1-(2*u-1)**2;
   const bright=(.91+.16*sin(11*PI*v+5*u)+.067*profile);
   return [...pt(v,d,.006+.006*profile),tint(mix(edge,base,smooth(profile)),bright)]
  });
  g.ball(x,y+.007,z,.074,.006,.074,base,9,5);
  for(const h of [-1,1]){
    const A=pt(.402,h*.087,.015),B=pt(.556,0,.017),C=pt(.448,h*.1,.016),D=pt(.618,0,.017);
    tri(g,A,B,C,0xffedbd);tri(g,C,B,D,0xffe1a1)
  }
  if(k!==list.length-1)continue;
  const mark=W.reedLanding(),i=g.positions.length/3;
  for(let j=0;j<mark.positions.length;j+=3){
   g.positions.push(X+.252+.646*mark.positions[j],Y+.277+.646*mark.positions[j+1],Z-.254+.646*mark.positions[j+2])
  }
  g.colors.push(...mark.colors);g.indices.push(...mark.indices.map(j=>j+i))
 }
 return g
};

W.locations.reedbank=stage=>{
 const o=W.reedFlat(stage);
 banks(o);boathouse(o);ferry(o);barge(o);reeds(o);heron(o);
 return o.finish({scenicFov:q=>50.346+.065*q,sky:0x2586c3,skySlope:2.939,fog:0xfff1c6,aim:-5.293,
  pitch:13.127,distance:19.086,yaw:3.146,playPitch:76.784});
};
})(window.WindSpace);
