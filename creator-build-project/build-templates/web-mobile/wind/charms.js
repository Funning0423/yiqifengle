/* Travelling tools. +Y faces the player, -Z is up the page. Each object
 * is one indexed opaque mesh. Its landing shadow belongs to the host. */
(()=>{
'use strict';
const W=window.WindSpace;
const {cos,sin,PI,min,max,hypot,abs,sqrt}=Math,T=2*PI;
const clip=t=>max(0,min(1,t));
const ink=c=>typeof c==='number'?[(c>>16&255)/255,(c>>8&255)/255,(c&255)/255,1]:c;
function blend(c,d,t){
 c=ink(c);d=ink(d);t=clip(t);
 return [c[0]+(d[0]-c[0])*t,c[1]+(d[1]-c[1])*t,c[2]+(d[2]-c[2])*t,1];
}
function shade(under,color,lit,shine=0){
 return (x,y,z)=>{
  const d=.57*y-.48*x-.46*z,w=clip(.37+.64*d+.29*y);
  let c=blend(under,color,.23+.74*y-.13*x+.11*z);
  c=blend(c,lit,w*w);
  c=blend(c,0xffb75a,.23*clip(-.61*y+.47*x+.49*z));
  return blend(c,0xfffce1,shine*clip(-.41*x+.834*y-.367*z)**21);
 };
}
const brass=shade(0x732f16,0xe28114,0xffdc63,1.18);
const porcelain=shade(0x985d3c,0xffdfaa,0xfff9ec,.65);
const sky=shade(0x185079,0x24c7e8,0xbcf6ff,1.01);
const wood=shade(0x682c14,0xaf5519,0xffbd53,.24);
const teal=shade(0x111f39,0x126264,0x64d7bb,.82);
const accent={island:0x138f88,tide:0x108785,meadow:0x619120,sky:0x447ac7,lakeside:0x098590,lake:0x098590,
 coast:0x078691,snow:0x1968aa,rail:0xc34626,cloud:0x784da2,spring:0x9e462b,fjord:0x2c518e,
 oasis:0x138980,harbor:0x2659b1,mossgarden:0x418249,falls:0x197ca4,summit:0xb73a19,
 paddy:0x387a44,lagoon:0x077e9f,clocktown:0x984e30,lavender:0x754a99,mirrorice:0x306298,bamboo:0x28705a,postwood:0xa43322,windcourt:0x136b69};
const add=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z];
const from=(p,v,s)=>add(p,v[0]*s,v[1]*s,v[2]*s);
const unit=v=>v.map(x=>x/(hypot(...v)||1));
const across=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function spot(g,p,r,c=0xfff8dc){
 g.ball(...p,r,r*.594,r*.83,c,7,4);
}
// Sweep a round, tapered cord, keeping the normal continuous through turns.
function cord(g,points,w,c,end=w,n=6){
 const sides=points.map((p,j)=>{
  const a=points[max(0,j-1)],b=points[min(points.length-1,j+1)];
  const d=unit(b.map((x,i)=>x-a[i])),side=unit([d[2],0,-d[0]]);
  return [side,across(d,side)];
 });
 g.patch(n,points.length-1,(u,v,i,j)=>{
  let [a,b]=sides[j],r=w+(end-w)*v;
  const x=cos(T*u),y=sin(T*u),normal=from(a.map(t=>t*x),b,y);
  const color=typeof c==='function'?c(...normal):blend(c,0x331923,.23*clip(.42-normal[1]));
  return [...from(points[j],normal,r),color];
 });
}
function stroke(g,n,fn,w,c,end=w){
 cord(g,Array.from({length:n+1},(_,j)=>fn(j/n)),w,c,end);
}
function hoop(g,x,y,z,w,d,r,c,n=28){
 g.patch(n,7,(u,v)=>{
  const a=u*T,b=v*T,q=r*cos(b);
  return [x+cos(a)*(w+q),y+r*sin(b),z+sin(a)*(d+q),c(cos(a)*cos(b),sin(b),sin(a)*cos(b))];
 });
}
function slab(g,x,y,z,w,h,d,r,lower,body,light){
 const corners=[];
 for(let j=0;j<4;j++){
  let sx=j===0||j===3?1:-1,sz=j<2?1:-1;
  for(let k=0;k<=3;k++){
   const a=j*PI/2+k*PI/6;
   corners.push([sx*(w/2-r),sz*(d/2-r),cos(a),sin(a)]);
  }
 }
 const lip=min(.036,r*.525,h*.29);
 const start=g.positions.length/3;
 const rows=[[r-lip,0,lower],[r,h*.31,lower],[r,h*.72,body],[r-lip,h,light]];
 g.patch(corners.length,rows.length-1,(u,v,i,j)=>{
  const [r0,t,c]=rows[j],[a,b,nx,nz]=corners[i%corners.length];
  return [x+a+nx*r0,y+t,z+b+nz*r0,blend(c,lower,.21*clip(nx+nz))];
 });
 const top=start+(corners.length+1)*(rows.length-1);
 const base=g.v(x,y,z,lower),center=g.v(x,y+h,z,body);
 for(let i=0;i<corners.length;i++)g.indices.push(base,start+i+1,start+i,center,top+i,top+i+1);
}
function hourglass(g,empty=false){
 // Circular glass body. The sand, menisci and highlights all follow its
 // curved surface. The neck remains visible at a 32-pixel display size.
 const radius=z=>{
  const v=clip(abs(z)/.294);
  return .042+.199*(.5-.5*cos(v*PI))**.639;
 };
 const glass=(z,t,h=0)=>{
  const r=radius(z);
  return [(r+h)*sin(t),.206+(.707*r+h)*cos(t),z];
 };
 g.patch(20,22,(u,v)=>{
  const z=(v-.5)*.612,t=T*u;
  let c=sky(sin(t),cos(t),-.213*sin(z*14));
  c=blend(c,0x106185,.31*abs(sin(t)));
  return [...glass(z,t),c];
 });
 for(const s of [-1,1]){
  const bed=(u,v)=>{
   const z=s*(s<0?.019+.16*v:empty?.107+.195*v:.052+.251*v);
   const t=(u-.5)*2.34*(s<0?.83:.18+.81*v);
   return glass(z,t,.011);
  };
  if(!empty||s>0){
   g.patch(13,7,(u,v)=>[...bed(u,v),blend(0xe6800c,0xffe052,.89-.55*u+.25*v)]);
   stroke(g,10,t=>bed(t,1),.012,0xffe388);
  }
  stroke(g,12,t=>glass(s*(.062+.196*t),-.91-.097*t,.015),.013,0xfefeff,.021);
  stroke(g,10,t=>glass(s*(.109+.154*t),1.13-.071*t,.012),.009,0x93fff5,.013);
  const x=s*.286;
  g.tube([x,.186,-.336],[x,.186,.336],.018,.02,0xb7621a,8);
  for(const sign of [-1,1]){
   const z=sign*.286;
   g.tube([x,.192,z],[x,.192,sign*.351],.029,.038,0xf6ad3d,8);
  }
 }
 if(!empty)stroke(g,6,t=>glass(-.025+.141*t,.012,.018),.013,0xff9e14,.009);
 for(let s of [-1,1]){
  const z=s*.344;
  slab(g,0,.031,z,.697,.297,.116,.05,0x502224,0xb0531a,0xeb922f);
  slab(g,0,.261,z,.627,.081,.058,.028,0x9a4319,0xffb036,0xffdc77);
  for(let sign of [-1,1])spot(g,[sign*.272,.344,z],.036,brass);
 }
}
function pause(g){
 // Separate sun-bleached driftwood uprights, cut end grain, knots and
 // hand-bound amber bands. No disc or connecting backing.
 for(const s of [-1,1]){
  const cx=s*.206;
  const grain=(u,v,y=0)=>{
   const z=(v-.5)*.739;
   return [cx+u*.098+.008*sin(6*v+s),.282+.038*(1-u*u)+y,z];
  };
  slab(g,cx,.016,0,.247,.257,.811,.071,0x62221a,0xb9601c,0xe9942e);
  g.patch(10,14,(u,v)=>{
   const a=2*u-1,t=sin(22*u+v*3+s+.671*cos(7*v));
   const edge=clip(.23+.61*(1-a*a)-.215*a+.07*t);
   return [...grain(a,v,-.023*abs(2*v-1)**9),blend(0xbc5411,0xffdd67,edge)];
  });
  for(let j=0;j<3;j++){
   const a=(j-1)*.563;
   stroke(g,13,t=>grain(a+.084*sin(5*t+j*.846+s),.123+t*.752,.002),j===1?.006:.009,j===2?0xd0701e:0xffe490,.003);
  }
  for(let v of [.09,.91]){
   const z=.739*(v-.5);
   slab(g,cx,.186,z,.242,.144,.058,.027,0x723219,0xaf5516,0xc97621);
   stroke(g,6,t=>grain(2*t-1,v,.021),.012,brass);
  }
  const c=grain(.124,.536+.103*s);
  hoop(g,c[0],c[1]+.009,c[2],.022,.045,.006,wood,12);
 }
}
function diary(g,enamel){
 // Sheets curl into a dark gutter; the ink hook follows the curved page.
 const height=x=>.19+.092*sin((abs(x)+.006)*PI/.411)**.76;
 for(const s of [-1,1]){
  slab(g,s*.208,.018,0,.437,.091,.676,.054,0x3e2222,enamel,0xc58d46);
  const pt=(u,v,t=0)=>{
   const z=(v-.5)*.589,x=s*(.007+.377*u-.012*(v-.5)**4);
   return [x,height(x)+t,z+.017*u];
  };
  for(let j=0;j<3;j++){
   const dy=-.045*j;
   g.patch(10,1,(u,v)=>[...pt(u,v,dy),blend(j?0xd6984e:0xd5a564,j?0xffda92:0xfff7d7,clip(.33+u*2))]);
   for(const edge of [0,1])g.patch(10,1,(u,v)=>[...pt(u,edge,dy-.042*v),blend(0xffeeb5,0xa56232,v)]);
   g.panel(pt(1,1,dy),pt(1,0,dy),pt(1,0,dy-.042),pt(1,1,dy-.042),0xffe1a1,0xbd7a46);
  }
 }
 // A red cloth marker protrudes below the cover. The question mark is
 // enamel inlay, including its round stop and highlight.
 g.panel([-.339,.215,.251],[-.252,.217,.25],[-.241,.159,.408],[-.334,.159,.394],0xa9242b,0xff5144);
 g.tube([0,.157,-.304],[0,.162,.307],.024,.022,0x995329,7);
 for(const s of [-1,1])for(const row of [-.174,-.098,.088,.166]){
  stroke(g,4,t=>{
   const x=s*(.224+(.093+.026*sin(17*row+s))*t);return [x,height(x)+.004,row+.011*t];
  },.006,0xdcbd80,.004);
 }
 const hook=[];
 for(let j=0;j<=16;j++){
  const a=PI+PI*1.316*j/16,x=.139*cos(a),z=-.094+.121*sin(a);
  hook.push([x,.327+.013*sin(a),z]);
 }
 hook.push([.026,.324,.037],[.007,.324,.07],[.007,.324,.099]);
 cord(g,hook,.048,0x163b46,.043,10);
 spot(g,hook[0],.048,0x163b46);
 g.ball(.006,.313,.202,.057,.042,.054,0x183740,12,7);
}
function light(g){
 const glass=shade(0xbc4c12,0xffaf13,0xffef72,1.04),p=[0,.224,-.083];
 g.ball(...p,.297,.224,.294,glass,24,16);
 // A bright filament lies just below the cap and curls into its base.
 const wire=(x,z,h=0)=>[x,.224+.225*sqrt(max(0,1-(x/.297)**2-((z+.083)/.294)**2))+h,z];
 for(const s of [-1,1]){
  stroke(g,9,t=>wire(s*(.045+.071*t),.191-.287*t,.009),.016,0xffef95,.02);
  stroke(g,7,t=>wire(s*(.116-.116*t),-.096+.048*sin(t*PI),.009),.022,0xffffd9,.015);
 }
 stroke(g,10,t=>wire(-.209*cos(t*1.129),-.083-.209*sin(t*1.129),.01),.026,0xfffdcc,.014);
 // Brass screw thread, dark jade collar and rounded contact.
 g.ball(0,.196,.347,.092,.079,.089,teal,12,7);
 g.tube([0,.216,.16],[0,.213,.357],.179,.11,0x206977,16);
 for(let j=0;j<3;j++){
  const r=.149-.017*j,z=.208+.062*j;
  stroke(g,14,t=>[r*cos(PI*t),.214+.747*r*sin(PI*t),z+.021*t],.022,brass);
 }
 for(const a of [-.196,.621,1.571,2.521,3.338]){
  const emit=t=>[cos(a)*t,.236,-.083-sin(a)*t];
  g.tube(emit(.324),emit(.434),.03,.012,0xffd22c,7);
  spot(g,emit(.338),.029,0xfff697);
 }
}
// A brass draw telescope. Rings are perpendicular to the barrel, and the
// convex objective leans up towards the camera to show the blue glass.
function telescope(g,enamel){
 const axis=unit([.716,.406,.576]),right=unit([-.576,0,.716]),up=unit(across(right,axis));
 const anchor=[.003,.177,-.018];
 const q=(l,x,y)=>from(from(from(anchor,axis,l),right,x),up,y);
 const bands=[
  [-.507,0,0x382027],[-.495,.121,0x472820],[-.462,.133,0xaa4c0e],[-.432,.128,0xffd352],[-.412,.095,0x733420],
  [-.334,.101,0x69361a],[-.32,.137,0xffda58],[-.292,.138,0xc77418],[-.28,.132,0xd98314],[-.142,.131,0xffba28],
  [-.128,.174,0x8c4716],[-.102,.175,0xffcd44],[-.09,.17,0x672915],[-.077,.17,enamel],[.149,.18,enamel],
  [.16,.188,0x773210],[.172,.189,0xffd84f],[.219,.19,0xe2760d],[.272,.193,0xfbb135],
  [.29,.245,0x853a19],[.317,.255,0xf59423],[.365,.251,0xffdd60],[.387,.226,0xffec88],
  [.389,.18,0x985019],[.373,.174,0x11263f],[.358,.16,0x113950]
 ];
 g.patch(26,bands.length-1,(u,v,i,j)=>{
  const c=cos(u*T),s=sin(u*T),[z,r,p]=bands[j];
  const reflection=clip(.39+.42*s-.136*c),shine=clip(.887*s-.383*c)**13;
  let color=blend(0x4f211f,p,.37+.59*reflection);
  color=blend(color,0xfff2ae,shine*.519);
  return [...q(z,c*r,s*r),color];
 });
 // Polished sky glass and reflection.
 const lens=(a,r,depth=0)=>q(.366+.062*(1-r*r)+depth,.172*r*cos(a),.172*r*sin(a));
 g.patch(24,7,(u,v)=>[...lens(T*u,v),blend(0x08326b,0x50fafa,clip(.431+.424*v*sin(T*u)-.312*v*cos(T*u)))]);
 stroke(g,7,t=>lens(1.928+t*.975,.697,.006),.017,0xd1ffed,.008);
 spot(g,lens(1.36,.64,.01),.028);
 for(let j=0;j<3;j++){
  const a=1.57+j*.396;
  spot(g,q(.031,.177*cos(a),.177*sin(a)),.019,brass);
 }
}
function storm(g){
 const cotton=shade(0x325f96,0xb9eaff,0xfffaf2,.318);
 const edge=shade(0x255287,0x64bfea,0xf5fffc,.625);
 g.ball(0,.15,-.061,.383,.147,.188,edge,16,8);
 for(const [x,y,z,r,d] of [[-.243,.175,-.119,.186,.169],[.244,.174,-.083,.173,.151],[.14,.186,-.182,.184,.176],[-.069,.214,-.196,.224,.226]]){
  g.ball(x,y,z,r,r*.888,d,cotton,14,8);
 }
 for(let j=0;j<3;j++){
  const x=(j-1)*.248,z=j===1?.096:.073;
  g.patch(13,9,(u,v)=>{
   const s=sin(v*PI)**.76,r=.084*s*(.51+.754*v),a=T*u;
   return [x+r*cos(a)+.069*(.5-v),.154+.864*r*sin(a),z+.294*v,sky(s*cos(a),s*sin(a),v-.5)];
  });
  spot(g,[x-.032,.216,z+.157],.025);
 }
}
function cup(g,enamel){
 // A warm porcelain bell with an open ear handle, a rolled rim, and
 // a small pour of heart-shaped milk foam following the coffee surface.
 const ceramic=shade(0x66422f,enamel,0xffd175,.72);
 stroke(g,19,t=>[.187+.224*sin(t*PI),.205+.037*sin(t*PI),-.154+.313*t],.057,ceramic);
 stroke(g,16,t=>[.193+.214*sin(t*PI),.251+.041*sin(t*PI),-.153+.305*t],.019,porcelain);
 const cx=-.073;
 g.turned(cx,0,0,[[0,0,0x47241a],[.189,.009,0x674028],[.197,.045,0xa65722],[.236,.059,0xdb893c],[.312,.16,enamel],[.354,.256,enamel],[.358,.337,0xc76122],[.352,.361,0xffb84e],[.328,.373,0xffedb2],[.291,.36,0xffeaba],[.275,.289,0xc47d36],[.236,.162,0x61351d],[0,.145,0x361b16]],26);
 hoop(g,cx,.353,0,.313,.313,.037,porcelain,28);
 const coffee=shade(0x3b170d,0x733215,0xc46827,.326);
 g.ball(cx,.281,0,.291,.037,.291,coffee,26,9);
 hoop(g,cx,.306,0,.261,.261,.014,shade(0x9f4f1e,0xf4b668,0xffdf9d),26);
 function heart(t){
  return [cx+.162*sin(t)**3,.323,-.011*(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))-.034];
 }
 g.patch(36,3,(u,v)=>{
  const [x,y,z]=heart(u*T);
  return [cx+(x-cx)*v,y+.013*(1-v),z*v,blend(0xfffce3,0xffdda1,v)];
 });
 stroke(g,9,t=>[cx-.214*cos(t*1.315),.316,-.214*sin(t*1.315)],.013,0xffdea0,.006);
 spot(g,[cx+.177,.323,.079],.019,0xfde7aa);
}
const makers={sand:g=>hourglass(g),lastSand:g=>hourglass(g,true),pause,guide:diary,hint:light,explore:telescope,rainVeil:storm,sunSeed:cup};
const spans={sand:.903,lastSand:.903,pause:.889,guide:.871,hint:.92,explore:.92,rainVeil:.904,sunSeed:.876};
W.charm=function charm(kind,region){
 if(!Object.prototype.hasOwnProperty.call(makers,kind))throw Error('Unknown charm '+kind);
 const g=new W.Shape(),v=g.positions;
 makers[kind](g,accent[region]||0x14857d);
 let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity;
 for(let i=0;i<v.length;i+=3){
  x0=min(x0,v[i]);x1=max(x1,v[i]);y0=min(y0,v[i+1]);y1=max(y1,v[i+1]);z0=min(z0,v[i+2]);z1=max(z1,v[i+2]);
 }
 const s=spans[kind]/max(x1-x0,z1-z0),height=min(s,.425/(y1-y0));
 for(let i=0;i<v.length;i+=3){
  v[i]=(v[i]-(x0+x1)*.5)*s;v[i+1]=.044+(v[i+1]-y0)*height;v[i+2]=(v[i+2]-(z0+z1)*.5)*s;
 }
 return g;
};
})();
