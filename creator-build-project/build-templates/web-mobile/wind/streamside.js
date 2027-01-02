/* One rain catchment, in metres. The two summer tables change origin
 * on the open bamboo gutter. Their riverbed, high trees, sun, cloud,
 * cut banks and the channel itself keep one world-space position. */
(function(W){
'use strict';
const {min,max,cos,sin,sqrt,exp,abs,pow,hypot,PI,atan2,floor}=Math,T=2*PI,D=180/PI;
const {clip,mix,tint,random,Shape}=W,{ease,value,mount,slab}=W.breakfast;
const sea=-.866,delta=[21.638,0,-2.573],air=W.valleyAir;
const shift=(p,k)=>[p[0]+k*delta[0],p[1],p[2]+k*delta[2]];
const local=(p,bay)=>bay?shift(p,-1):p;
const world=(p,bay)=>bay?shift(p,1):p;
const adult=[2.325,sea-1.364*.095,-12.65],angle=-.734,size=1.364;
const cub=[-3.003,sea+.172,-9.672],yaw=.416,little=.821;
const call=p=>W.rainMotion.map(cub,yaw,little,p);
const foot=call([.391+.074,0,.944+.527]);
const brown=0x80462a,sun=0xead38a,cedar=0xb06a3e,back=0x265f54;
const curve=(x,z,r)=>exp(-(x*x+z*z)/(r*r));
const creek=x=>-17.938-1.912*cos(.352*x-1.92)+1.157*sin(.143*x-.634);
// Smooth shelves, not planes laid over an exposed cut. The ground
// under both soles is part of the river bank. The pebbles and mud
// change colour at the waterline even in the quiet version.
function depth(x,z){
 const X=x-delta[0],Z=z-delta[2],a=x*.405,b=z*.294;
 const u=sin(.898*a+1.026*b),r=cos(a*.899-b*1.671),c=sin(b*3.871-a*.733);
 const meander=creek(x),relief=.818*u+.377*r+.168*c;
 const canal=abs(z-meander)-(3.862+relief*.836);
 const hollow=hypot(.779*(X-1.52),.768*(Z+6.067))-11.174+.284*u+.196*c;
 const bend=8.436-X+1.164*sin(.477*Z);
 // At the second bend the two reed banks spread out, exposing a
 // narrow slice of the sea when we come around behind the leaf boats.
 const mouth=ease(8.819,42.6,X);
 const reach=max(bend,abs(Z+8.566+.771*cos(.221*X))-2.511-relief*.71-mouth*(12.717+.451*max(0,X-28)));
 const away=max(0,-z-21.952);
 const m=min(canal,hollow,reach);
 const elevation=.512*min(1.1,m)+.482*ease(.322,3.327,m);
 const slope=clip((m-1.171)/3.438)*(.817+relief+max(0,m-3.721)*(.026+.057*u));
 let y=sea+elevation+slope+away*(.124+.086*u)*ease(.21,3.313,m);
 // Keep the tea banks below the real mountain folds. A noisy high
 // back edge of this mesh used to be mistaken for a row of pinnacles.
 const join=ease(26,54,-z);
 const tintBank=1.51+.587*sin(.117*x+.064*z)+.426*cos(.142*z-.218*x);
 y+=join*(tintBank+.376*relief-y);
 y+=ease(39,61,-z)*(sea-2.14-y);
 if(X>10)y+=ease(10,39,X)*(1-ease(1.5,3.333,reach))*(sea-2.33-y);
 // A packed-earth yard skirts the first, raised trestle.
 const flat=1-ease(5.991,9.437,max(abs(x),abs(z+3.191)*.641));
 y+=(-1.087+.023*u+.016*c-y)*flat;
 const yard=(1-ease(5.417,8.167,abs(x)))*(1-ease(8.231,12.761,abs(z+2.184)));
 y+=(sea+.372+.159*sin(a+b)+.041*c-y)*yard;
 // Grade only the cutting yard. Both short trestles need the same
 // dry footing. Keep the approach stones just above the waterline.
 const floor=(1-ease(4.716,6.134,abs(x)))*(1-ease(4.84,6.74,abs(z)));
 y+=(sea+.147+.009*u+.006*c-y)*floor;
 // Steps turn from green to tea-coloured stone at the water.
 y+=(sea+.462+.074*r-y)*curve(x-.43,z+10.129,3.514);
 // The path through the yard descends into a clearing below the
 // last rail, then rejoins the natural hillside under the rear trees.
 const clearing=(1-ease(5.61,16.224,abs(x+.56)))*ease(3.67,7.021,z)*(1-ease(14.23,22.1,z));
 y+=(.069+.162*u+.095*r+.051*c-y)*clearing;
 const mud=hypot((X-cub[0]+.028)*.653,(Z-cub[2]-.003)*.609);
 y+=(cub[1]+.002-y)*(1-ease(1.121,1.614+.063*r+.043*u,mud));
 const stand=hypot((X-adult[0])*.419,(Z-adult[2])*.417);
 y+=(adult[1]+.002-y)*(1-ease(.966,1.397,stand));
 return max(sea-3.081,y)
}
function ground(x,z){
 const y=depth(x,z),d=y-sea;
 const noise=value(x*.781,z*.637),m=value(x*.242+8.41,z*.265);
 const a=.144+.517*m+.286*noise+.111*sin(.344*x-z);
 const earth=mix(0xa66d3e,0xf2cd83,.671*m+.257*noise);
 let tone=mix(0x388068,0xbed85d,a);
 const walk=abs(x-(.467+1.312*sin(.406*z)))-1.162;
 const trail=(1-ease(-.237,.524,walk+.353*noise))*ease(-14.613,-9.64,z);
 tone=mix(tone,earth,trail);
 tone=mix(mix(0x365e5b,earth,ease(-.523,.192,d)),tone,ease(.17,.461+.069*a,d));
 const shelter=(1-ease(3.796,4.811,abs(x)))*(1-ease(3.944,4.775,abs(z)));
 const trestle=1-ease(.183,.542,hypot(abs(x)-2.546,abs(z)-3.986));
 const pool=curve((x-delta[0]-cub[0])*1.137,z-delta[2]-cub[2],1.067);
 const dark=mix(0x325e67,0xc38b57,ease(-1.34,.144,d));
 tone=mix(dark,tone,ease(-.284,.18,d));
 if(shelter>0)tone=mix(tone,0x443329,.478*shelter+.217*trestle);
 return [x,y,z,tint(tone,(1-.287*pool)*(.891+.117*noise+.061*m+.082*cos(x*.218+z*.612)))]
}
function knots(rows){
 const a=[];
 for(let i=1;i<rows.length;i++){
  const [b,n]=rows[i],l=rows[i-1][0];
  for(let j=0;j<n;j++)a.push(l+(b-l)*j/n)
 }
 a.push(rows[rows.length-1][0]);return a
}
const cols=knots([[-83],[-21,8],[-9,14],[7,35],[16,15],[26,46],[34,17],[53,12],[99,7]]);
const rows=knots([[-77],[-26,9],[-18,11],[-15,11],[-10,25],[-3,19],[11,18],[46,13],[74,3]]);
// Put small flowers and the visible ends of the tree roots on the same
// triangulation as the shoreline, even on the coarser back slope.
function landSurvey(y){
 const bracket=(p,x)=>{
  let i=0,j=p.length-1;
  while(j-i>1){
   const m=(i+j)>>1;
   if(p[m]<x)i=m;else j=m
  }
  return i
 };
 return (x,z)=>{
  const i=bracket(cols,x),j=bracket(rows,z),m=cols.length,k=j*m+i;
  const a=clip((x-cols[i])/(cols[i+1]-cols[i])),b=clip((z-rows[j])/(rows[j+1]-rows[j]));
  if(a>b)return (1-a)*y[k]+(a-b)*y[k+1]+b*y[k+m+1];
  return (1-b)*y[k]+(b-a)*y[k+m]+a*y[k+m+1]
 }
}
// The ordinal 5 → 1 crossing shares one immutable bank. Do not borrow
// renderers, materials, live animations or any transform from the old
// scene. A cancelled trip owns only the translated position arrays.
function* carry(o,key,build){
 const shapes=o.upstream?.[key];
 if(!shapes){
  const start=o.list.length;
  yield* build;
  if(o.cuts)o.cuts[key]=o.list.slice(start);
  return
 }
 for(const source of shapes){
  const v=source.positions,p=new Array(v.length);
  for(let i=0;i<v.length;i+=3){
   p[i]=v[i]-delta[0];p[i+1]=v[i+1];p[i+2]=v[i+2]-delta[2]
  }
  o.list.push(Object.assign(new Shape,source,{positions:p}));
  o.s.bankReuse++;
  yield
 }
}
// Across the gap is the *next* landing. Metres in the original river
// coordinates, looking downstream along +X. The destination uses this
// same pivot, arms and net; there is no horizon card or second sky.
const headwater=[55.24,sea,-10.26];
function headlands(g,at){
 const hill=(x,z,wx,wz,h,hue,fog,tag)=>{
  g.patch(30,13,(u,v)=>{
   const a=u*T,c=cos(a),s=sin(a);
   const k=(1+.072*sin(a*3+tag)+.063*cos(a*6-tag))*(1-v*v)**.63;
   const ledge=.065*cos(a*8+tag)*sin(PI*v);
   const X=k*c+(.18+ledge)*v,Z=k*s-.24*v*v;
   const r=sin(v*PI*.5),y=h*(-.12+1.12*r+.049*k*r*sin(7*a+1.316*v));
   const mist=.36+.181*Z-.117*X+.116*r+.055*cos(7*X+Z);
   return [...at(x+wx*X,y,z+wz*Z),mix(hue,fog,clip(mist))]
  })
 };
 hill(24.317,-19.162,9.126,8.592,8.843,0x68a3b4,0xbed9db,.44);
 hill(24.93,6.217,6.133,7.906,3.719,0x68a3b4,0xbed9db,1.18);
 hill(16.11,-13.415,5,4.161,3.026,0x44999a,0x98cabb,3.6);
 hill(14.43,10.782,6.148,8.516,6.261,0x448991,0xadd3c0,5.1);
 hill(11.72,-12.613,4.11,3.268,.743,0x38897a,0x9abf72,1.395);
 for(let i=0;i<7;i++){
  const z=-13.754+i*.603,h=1.227+.942*cos(i*.97)**2,x=9.299+.578*sin(2.124*i);
  const tip=at(x,.42+h,z+.56*cos(i*1.33));
  g.tube(at(x,.14,z),tip,.079,.036,0x4d7c75,6);
  for(let j=0;j<7;j++){
   const a=j*2.397+i*1.373;
   g.patch(4,2,(u,v)=>{
    const w=.161*sin(PI*u)*(2*v-1),r=u*(.68+.264*cos(a));
    return [tip[0]+r*cos(a)-w*sin(a),tip[1]+.244*sin(PI*u)-.192*u*u-abs(w),
     tip[2]+r*sin(a)+w*cos(a),j%2?0x5d9c72:0x488980]
   })
  }
 }
 // One bank of cumulus, behind the silhouette. Leave breathing room
 // above the four springing bamboo arms.
 for(let j=0;j<9;j++){
  const h=1.02+2.763*exp(-.31*(j-5.61)**2)+.413*cos(2.74*j);
  g.ball(...at(26+.158*j,7.103+.387*h,1.739+j*1.583),2.26,h*.712,2.686,
   (nx,ny,nz)=>mix(0xa4c2d5,0xfff7d9,clip(.57+ny*.51+nz*.15)),10,8)
 }
}
function liftNet(g,at){
 const oak=0x7b5333,reed=0xc9914e,cord=0x776246,cream=0xf4dba1;
 const deck=.638,z=1.473;
 for(let i=0;i<13;i++){
  const y=deck-.012*sin(i*3.742);
  g.box(...at(0,y,.722+(i+.5)*.368),2.698,.135,.354,i%3?0xb0834b:0xd89d56)
 }
 for(const d of [-1,1]){
  const x=d*1.048;
  for(const a of [1.015,3.375,5.032]){
   g.tube(at(x,-1.363,a),at(x,.989,a),.134,.109,oak,8);
   g.tube(at(x,.798,a),at(x,.908,a),.126,.126,cream,7)
  }
  g.tube(at(x,.493,.591),at(x,.493,5.645),.106,.11,oak,7);
  g.tube(at(x,.299,2.897),at(.123*d,2.349,z),.067,.071,reed,7);
  g.tube(at(x,.4,1.003),at(.123*d,2.629,z),.073,.058,oak,7)
 }
 g.tube(at(-.43,2.542,z),at(.43,2.542,z),.089,.089,oak,8);
 const pivot=at(0,2.542,z),top=at(0,4.863,-1.816),tail=at(0,.758,3.999);
 g.tube(tail,top,.108,.081,reed,10);
 g.tube(pivot,at(0,2.716,1.224),.122,.108,cord,9);
 for(let i=0;i<4;i++){
  const x=(i-1.5)*.123,a=top,b=at(x,4.553,-1.816);
  g.tube(a,b,.025,.021,cord,5)
 }
 // An open weave lets the water and the far bank show through. The
 // centres of all four sides hang below their attached corners.
 const node=(u,v)=>{
  const x=2*u-1,a=2*v-1,m=1-(1-x*x)*(1-a*a);
  return at(2.542*x-.873*a,.036+.486*m+.456*x*x*a*a,-1.816+2.542*a+.873*x)
 };
 const crown=at(0,4.561,-1.816);
 for(let i of [0,1])for(let j of [0,1]){
  const b=node(i,j);
  let p=crown;
  for(let k=1;k<=14;k++){
   const q=k/14,a=1.472*sin(q*PI),t=crown.map((f,n)=>f+(b[n]-f)*q);
   t[1]+=a;g.tube(p,t,.054-.023*q,.052-.023*q,k%3?reed:oak,7);p=t
  }
  g.ball(...b,.076,.103,.082,cream,7,4)
 }
 for(let d=0;d<2;d++)for(let i=0;i<=10;i++){
  const edge=i===0||i===10,r=edge?.031:.011;
  let p;
  for(let j=0;j<=8;j++){
   const t=d?node(i/10,j/8):node(j/8,i/10);
   if(j)g.tube(p,t,r,r,edge?0xae8e61:0xb4b39a,4);
   p=t
  }
 }
 // A single red tail is legible from upstream even before the boat
 // turns. Tie it to the real yardarm instead of floating a map pin.
 g.tube(top,at(0,5.303,-1.816),.028,.025,oak,6);
 g.patch(7,2,(u,v)=>[...at(.121*sin(6.63*u),5.292-.407*v-.314*u+.123*sin(6.43*u),-1.816+.893*u),v<.5?0xf18b47:0xd7523b]);
 for(let j=0;j<5;j++){
  const b=at(-1.437,.037,1.773+.509*j);
  g.ball(...b,.143,.133,.163,j===2?0xe78642:cream,8,5)
 }
}
function* estuary(o,bay){
 const at=(x,y,z)=>local([x+headwater[0],y+headwater[1],z+headwater[2]],bay);
 const ridge=o.part('海口 · 晴云与青屿');
 ridge.farMountain=true;headlands(ridge,at);yield;
 const rig=o.part('海口 · 一架竹弓');
 liftNet(rig,at);yield
}
function* land(o,bay){
 const s=o.s,[ox,,oz]=bay?delta:[0,0,0];
 s.disturbance={x:0,z:0,t:-21,phase:0,dx:ox-delta[0],dz:oz-delta[2]};s.sea=sea;
 s.openSea={bend:[s.disturbance.dx,s.disturbance.dz,1,0],bank:[sea,0,1,-2],sun:[-18.79-ox,19.24,-49.566-oz,2.189]};
 yield* carry(o,'land',bedrock(o,ox,oz));
 if(o.upstream)s.terrain=o.upstream.terrain;
 if(o.cuts)o.cuts.terrain=s.terrain;
 // A continuous five-board run keeps the yard's original light.
 // Rebuild only the mist-coloured ridge when that light differs.
 const far=ridges(o,ox,oz);
 if(o.upstream&&o.upstream.sun!==s.sun)yield* far;
 else yield* carry(o,'ridge',far);
 yield* carry(o,'estuary',estuary(o,bay))
}
function* bedrock(o,ox,oz){
 const {part,s}=o;
 const bed=part('一条溪 · 茶石和溪滩');bed.alluvium=true;
 const positions=[];
 yield* bed.sheets(cols.length-1,rows.length-1,(u,v,i,j)=>{
  const p=ground(cols[i],rows[j]);positions.push(p[1]);
  p[0]-=ox;p[2]-=oz;return p
 });
 s.terrain=landSurvey(positions);
 const water=part('雨径 · 倒映的溪岸');water.cove='water';water.noSolar=true;
 yield* water.sheets(cols.length-1,rows.length-1,(u,v,i,j)=>{
  const x=cols[i],z=rows[j],h=sea-positions[i+j*cols.length],brim=ease(.016,1.634,h);
  return [x-ox,sea,z-oz,[clip(.135+.292*h),.319+.451*value(.617*x,.539*z),.163+.538*brim,1]]
 });
}
function* ridges(o,ox,oz){
 const start=o.list.length;
 yield* air.mountains(o,-8,true,true);
 for(const g of o.list.slice(start)){
  const p=g.positions;
  for(let i=0;i<p.length;i+=3){p[i]+=delta[0]*.5-ox;p[i+2]-=oz}
 }
}
// Flat blades have an arched midrib, a softer back edge, and one
// clean silhouette. Short growth always follows the local slope.
function leaf(g,o,length,bearing,lift,hue,width=.14,low=false){
 const f=cos(bearing),k=sin(bearing),side=.131*sin(3*bearing);
 g.patch(low?2:6,low?4:10,(u,v)=>{
  const a=2*u-1,t=sin(PI*v),w=width*length*a*max(0,t)**.732;
  const x=length*v,z=w+side*v*v*length;
  const y=length*(lift*v+.236*sin(2.821*v)-.062*v*v-.059*abs(a)*t)+w*.382;
  return [o[0]+x*f-z*k,o[1]+y,o[2]+x*k+z*f,
   tint(hue,.819+.301*v+.067*cos(PI*u)+.044*t-.142*abs(a)+.069*cos(bearing+.31))]
 })
}
function clump(g,p,seed,h,detail){
 const [x,y,z]=p;
 const leafHi=0x99c052,leafLo=0x2a7960;
 for(let j=0;j<7;j++){
  const a=seed+j*2.406;
  const r=h*(.216+.121*sin(2.158*j+seed)),k=.057*cos(a+.461);
  const l=h*(.842+.213*sin(1.132*a));
  const at=t=>[x+(r*.611+r*t)*cos(a),y+l*t,z+(r*.611+r*t)*sin(a)];
  const c=mix(0x5d8437,0xa4b94b,.621+.331*sin(3.762*a));
  const w=h*(.0094+.0023*sin(a*5.32));
  g.tube(at(0),at(.936),w,w*.726,c,7);
  for(let b=0;b<8;b++){
   const f=.096+.103*b;
   if(detail)g.tube(at(f),at(f+.006),w*1.097,w*.998,b%2?0xb4be56:0x456539,7);
   if(b<4||!detail&&b%2)continue;
   const angle=a+1.139+3.043*b;
   const pt=at(f),l=h*.164*(1+.317*sin(seed+8.343*b));
   const end=[pt[0]+l*cos(angle),pt[1]+.6*l,pt[2]+l*sin(angle)];
   g.tube(pt,end,w*.503,w*.196,c,5);
   for(let e=-1;e<=1;e++){
    const n=e+1,fi=angle+.756*e;
    leaf(g,end,(detail?.72:.962)*l,fi,k+.318*sin(n*1.582+b),mix(leafLo,leafHi,f*.64+n*.061),.112,true)
   }
  }
 }
}
// A canopy follows the spreading, almost horizontal bough of a rain
// tree. Forks are legible between the lobes, especially from the raft.
// All brush marks are in river space, including across the camera cut.
function shadeFan(g,cx,cy,cz,r,h,seed,lo,hi,near,lit,brush=false){
 const n=near?(brush?20:17):(brush?16:11),rings=[];
 const tone=t=>mix(lo,hi,ease(.087,.993,t));
 const skirted=sin(seed*4.713)*.13;
 const glaze=brush?.058:0;
 for(let i=0;i<n;i++){
  const a=T*i/n+seed,u=cos(a),v=sin(a);
  const dip=.154*sin(3*a-seed)+.082*cos(a*6.1)+.055*cos(10*a+seed);
  const reach=1+.132*cos(a*3+seed)+.099*sin(a*5-seed)+.081*sin(a*7+seed)+glaze*cos(11*a+.914*seed);
  const sun=lit-.138*u+.072*v+.116*cos(3*a+seed)+.067*sin(9*a+seed);
  const ridge=.16*dip+skirted*u-.053*v+.112*cos(4*a+seed);
  rings.push(g.positions.length/3);
  for(let k=0;k<4;k++){
   const f=(k===0?.546:k===1?.995:k===2?.941:.599)*reach+glaze*cos(2.51*k+7*a);
   const y=(k===0?-.55:k===1?-.185:k===2?.372:.789)+ridge+(1.09-.17*k)*dip+glaze*sin(seed+5*a+1.771*k);
   g.v(cx+(f*u-.136*y)*r,cy+y*h,cz+f*v*r*.857,tone(sun+(k===0?.01:k===1?.178:k===2?.687:.917)+glaze*1.72*sin(8.12*a+2.619*k)))
  }
  // Small brush-like crowns break the hard rim. Grow them out of a
  // real facet, so the same edge catches light from the next bank.
  if(brush&&i%4!==2&&v>-.629){
   const p=3*(rings[i]+2),x=g.positions[p],y=g.positions[p+1],z=g.positions[p+2];
   const w=r*(.207+.133*sin(a*4.713+seed)**2);
   const H=h*(.11+.19*cos(a*2+seed)**2);
   const R=r*(.083+.086*cos(5*a+seed));
   const k=sun+.483+.142*sin(17*a+seed);
   const P=(along,out,dy,c)=>g.v(x+out*u*R-along*v*w,y+dy*H,z+out*v*R+along*u*w,tone(c));
   const A=P(-.96,-.41,.02,k-.126),B=P(-.491,1.13,.154,k+.087);
   const C=P(.046,1.52,-.03,k+.182),D=P(1.07,-.73,-.31,k-.057);
   const E=P(.081,-1.29,1.02,k+.277),F=P(.027,-.178,-1.158,k-.433);
   g.indices.push(A,B,E,B,C,E,C,D,E,B,A,F,C,B,F,D,C,F);
  }
  if(!near||i%5===0)continue;
  // The last leaves curl out of the lip, in little alternating pairs.
  const p=3*(rings[i]+(i%3===1?1:2)),x=g.positions[p],y=g.positions[p+1],z=g.positions[p+2];
  const low=i%3===1;
  for(let j=-1;j<=1;j+=2){
   const f=a+j*(.543+.146*cos(i+seed)),F=cos(f),G=sin(f);
   const d=r*(.172+.06*sin(4*i+seed*j)),lift=d*(low?-.36:.571)+h*.227*sin(i+j);
   const k=sun+(low?.414:.849)+.124*j,c=tone(k);
   g.panel([x-.137*u*d,y-.061*lift,z-.137*v*d],
    [x+d*(.49*F-.281*G),y+.575*lift+.105*d,z+d*(.49*G+.281*F)],
    [x+d*F,y+lift,z+d*G],
    [x+d*(.54*F+.261*G),y+.493*lift,z+d*(.54*G-.261*F)],tone(k-.179),c)
  }
 }
 const root=g.v(cx,cy-.736*h,cz,tone(lit)),peak=g.v(cx-.203*r,cy+.95*h,cz,tone(.916+lit));
 for(let i=0;i<n;i++){
  const first=rings[i],next=rings[(i+1)%n];
  g.indices.push(root,first,next,peak,next+3,first+3);
  for(let k=0;k<3;k++)g.quad(first+k,first+k+1,next+k+1,next+k);
 }
}
function rainTree(g,base,h,seed,mist,brush){
 const near=mist<.31,broad=.326+.102*sin(1.218*seed);
 const [x,y,z]=base;
 const fog=0xc2e2d5;
 const bark=mix(0x594337,0x86b4a1,.12+mist);
 const lower=mix(mix(0x154850,0x186453,.568+.371*sin(3.816*seed)),fog,mist);
 const upper=mix(mix(0x549859,0xa3c459,.525+.43*cos(4.26*seed)),fog,.885*mist);
 const trunk=[x+.033*h*cos(seed),y+h*.377,z-.032*h*sin(seed)];
 const shoulder=[x+.112*h*cos(seed),y+h*.593,z+.018*h*sin(seed)];
 g.tube(base,trunk,h*.031,h*.018,bark,6);
 g.tube(trunk,shoulder,h*.023,h*.014,bark,6);
 const n=near?6:4;
 for(let i=0;i<n;i++){
  const a=seed+2.389*i,b=i===0?0:.164+.157*(.5+.5*sin(a*3.751));
  const f=cos(a),k=sin(a),height=1-b-.065*(i%2);
  const A=trunk,B=[x+h*b*f,y+h*height,z+h*b*k];
  const C=[x+.137*h*b*f+.047*h*k,y+h*(height-.126),z+.284*h*b*k];
  if(near){
   g.tube(i%2?A:shoulder,C,h*.012,h*.009,bark,5);
   g.tube(C,B,h*.009,h*.005,bark,5)
  }else g.tube(shoulder,B,h*.012,h*.006,bark,5);
  const size=h*broad*(i===0?.831:.597+.154*cos(a*1.728));
  const v=.054-.371*b-.075*f+.074*cos(1.271*seed+i);
  shadeFan(g,...B,size,size*(.48+.138*sin(a*2.12)),seed+a,lower,upper,near,v,brush)
 }
}
// The sheltered part of the approach is open. Leave a walking width
// between the low plants and the pale steps, especially on a short phone.
function* verges(o,bay,at){
 const {part,s}=o,K=random(621509),Y=s.terrain;
 const path=z=>.467+1.312*sin(.406*z);
 const g=part('河弯 · 雨后进院的小径'),joints=part('河弯 · 石缝边的野姜花');
 const warm=[0xe0b17c,0xffd381,0xe49b45,0xf1cb8e];
 const flatten=(x,y,z)=>local([x,y,z],bay);
 for(let j=0;j<7;j++){
  const z=4.634+.85*j,x=path(z)+.133*sin(j*4.711)-.021;
  const shade=mix(0x99856d,0xb1ad87,.749*K());
  const w=.639+K()*.277,h=.305+.14*K(),bend=.318*sin(j+2.321);
  g.patch(14,5,(u,v,k,m)=>{
   const a=T*u+.34*j,b=cos(a),c=sin(a);
   const f=(m===0||m===5?0:m===1?.879:m===2?1:m===3?.935:.834)*(1+.073*sin(3*a)+.082*cos(5*a));
   const X=x+w*f*b+h*bend*c*f,Z=z+h*f*c-w*b*bend*f*.48;
   const lift=[-.081,-.056,.025,.056,.068,.082][m];
   const tone=tint(shade,[.53,.69,.804,1.031,1.,1.019][m]+.068*cos(a+1.16));
   return [...flatten(X,Y(X,Z)+lift,Z),tone]
  })
 }
 for(let j=0;j<119;j++){
  const z=4.024+7.927*K(),x=path(z)+(K()-.5)*5.63;
  const q=x-path(z);
  if(abs(q)<1.036&&K()>.214)continue;
  const a=T*K(),l=.063+.175*K(),p=at(x,z,abs(q)<.95?.098:.014);
  const shape=K()>.431?warm[j%4]:mix(0x55772e,0xa4c058,K());
  leaf(g,p,l,a,.017,shape,.298,true)
 }
 yield;
 for(let j=0;j<28;j++){
  const z=4.227+7.659*K(),x=path(z)+(j%2?1:-1)*(1.321+K()*2.082);
  const P=at(x,z,-.026),h=(.193+.223*K())*(abs(x)<2?.712:1);
  for(let i=0;i<9;i++){
   const size=h*(.66+.576*K()),a=2.4*i+j;
   leaf(joints,P,size,a,.164+.515*K(),mix(0x357761,0xafc338,.291+.607*K()),.168,true)
  }
  if(j%3===2)continue;
  const p=[P[0]+.052,P[1]+h*.818,P[2]+.042];
  joints.tube(P,p,.012,.009,0x6b8933,5);
  W.breakfast.flower(joints,...p,.064+.036*K(),j%4?0xfff6d1:0xe8ba38,0xe59625,2.47*j,-.71+.15*K(),5);
  if(j%7===6)yield
 }
 yield
}
// A few broken bands of low understory keep the riverbank visible
// between the trunks. All feet are taken from the triangle at that x,z.
// They are built once in catchment coordinates for both cameras.
function* thickets(o,bay,at){
 const K=random(8726512);
 const behind=o.part('河弯 · 背阴的山茶');
 const forest=o.part('河弯 · 姜丛与湿根');
 for(let j=0;j<68;j++){
  const x=-11.118+j*.711+.729*K();
  const z=creek(x)-(j%2?5.228:7.059)-K()*2.951;
  if(o.s.terrain(x,z)<sea+.323)continue;
  const [X,Y,Z]=at(x,z,-.263);
  const trough=ease(.261,6.284,min(abs(x),abs(x-19.996)));
  const radius=.98+K()*.824+.477*trough,h=radius*(.476+.313*K());
  const cool=mix(0x21534e,0x427565,K()),bright=mix(0x65a856,0xabc669,K()*.73);
  shadeFan(behind,X,Y+.421*h,Z,radius,h,6.28*K(),cool,bright,false,-.061,trough<.806);
  if(j%3===1){
   const small=radius*.618,dx=.628*radius;
   const A=at(x+dx,z+.707);
   shadeFan(behind,A[0],A[1]+small*.24,A[2],small,.791*small,7*K(),cool,bright,false,.037,trough<.806)
  }
  if(j%11===6)yield
 }
 // Broad ginger leaves emerge from the wet edge in little, uneven
 // groups. Never under a foot, or in front of the cradle, or above a roof.
 for(let j=0;j<32;j++){
  const x=-8.224+1.321*j+.322*K(),z=creek(x)-4.133-1.205*K();
  const [X,Y,Z]=at(x,z,-.113);
  if(Y<sea-.095||x>15&&x<27&&z> -19.912)continue;
  const count=5+j%4,lit=K(),height=.438+.474*K();
  const tone=mix(0x326e48,0x90aa41,.243+.612*lit);
  for(let i=0;i<count;i++){
   const u=2.417*i+.478*x,span=height*(.694+.713*K());
   leaf(forest,[X,Y,Z],span,u,.23+.617*K(),tint(tone,.87+.234*K()),.24,true)
  }
  if(j%4===1){
   const p=[X-.037,Y+.883*height,Z];
   forest.tube([X,Y,Z],p,.02,.015,0x63945d,5);
   W.breakfast.flower(forest,...p,.112+.037*K(),0xfff0cb,0xe0ab56,2.32*j,-.896+.456*K(),5)
  }
 }
 yield
}
function* backBank(o,bay,at,rng){
 const {part}=o;
 yield* verges(o,bay,at);
 yield* thickets(o,bay,at);
 // Thornless young bamboo on the bank. Keep the centre of the path
 // open all the way from the first roof to the young animal's tracks.
 const clumps=[[-6.444,-8.151,6.923],[-7.126,-13.212,5.644],[7.216,-14.837,7.195],
  [4.573,-14.894,5.283],[17.115,-17.337,6.791],[26.515,-18.893,7.96],
  [13.133,-3.477,6.061],[-12.415,3.256,7.37],[36.106,-7.189,6.724]];
 for(let j=0;j<clumps.length;j++){
  const [x,z,h]=clumps[j],near=min(abs(x),abs(x-delta[0]))<9;
  if(!near&&j%2)continue;
  const g=part('溪岸 · 竹荫 '+j);
  clump(g,at(x,z,-.742),j*2.721,h,near);
  yield
 }
 // A ravine between the two groves lets the sun in behind the parasol.
 // The trunks sit on the actual opposite bank, clear of both verandas.
 for(let j=0;j<8;j++){
  const g=part('河弯 · 午后的树影 '+j);
  g.pigment='distant';
  for(let i=0;i<10;i++){
   const x=-18.1+j*7.325+i*.711+2.667*(rng()-.5);
   const bank=creek(x)-5.14,layer=i%3;
   const z=bank-layer*6.19-1.27*rng()-1.32*sin(x*.68);
   if(depth(x,z)<sea+.198)continue;
   const lobe=ease(.981,7.61,min(abs(x-.882),abs(x-delta[0]+1.413)));
   const crown=1.916+.537*layer+lobe*2.827+rng()*2.298;
   const h=crown*(.772+.208*rng());
   const mist=.047+.261*layer+.047*rng();
   const foot=at(x,z,-.653),seed=713*rng();
   rainTree(g,foot,h,seed,mist,lobe<.714);
   if(layer===0){
    const [x0,y0,z0]=foot;
    const P=[x0+.019*h*cos(seed),y0+.839,z0-.017*h*sin(seed)];
    for(const d of [-1,0,1]){
     const a=seed+2.14*d;
     const root=at(x+.563*cos(a),z+.512*sin(a),-.253);
     g.tube(P,root,.115,.044,0x635641,6)
    }
   }
   if(i%4===2)yield
  }
  if(!g.positions.length)continue;
  const uv=g.uvs=[],p=g.positions;
  for(let i=0;i<p.length;i+=3){
   const [x,y,z]=world([p[i],p[i+1],p[i+2]],bay);
   uv.push(x*.231+z*.17+y*.037,y*.243-z*.178+.043*x)
  }
  yield
 }
}
function* woods(o,bay){
 const {part}=o,at=(x,z,y=0)=>local([x,o.s.terrain(x,z)+y,z],bay);
 const rng=random(741086);
 let draws=0;
 yield* carry(o,'grove',backBank(o,bay,at,()=>{draws++;return rng()}));
 // Local plantains must match a cold entry, including their leaf tilt.
 if(o.upstream)for(let i=0;i<o.upstream.draws;i++)rng();
 if(o.cuts)o.cuts.draws=draws;
 // A few bold plantain leaves curve down to the surface in the
 // foreground. No grass spikes over the tray or rigid hedge at its edge.
 const shrub=part('象湾 · 芭蕉低垂');
 const groups=bay?[[-5.507,-7.246,2.087],[5.442,-4.86,1.673],[5.267,-12.877,2.221],
  [-5.34,4.858,1.513],[4.528,6.12,1.122],[-4.86,-13.464,1.873]]:
  [[-4.747,-4.934,1.842],[4.916,2.931,1.379],[-4.824,3.479,1.089],[6.142,-8.672,2.008]];
 for(const [x,z,h] of groups){
  const [X,,Z]=world([x,0,z],bay),p=at(X,Z,-.147);
  const root=max(p[1]+.111,sea+.063),n=8;
  for(let j=0;j<n;j++){
   const a=T*j/n+1.21*x,q=.123+.33*rng(),u=cos(a),v=sin(a);
   const H=root+h*(.147+.37*rng());
   const tip=[x+h*q*u,H,z+h*q*v];
   const length=h*(.453+.358*rng());
   shrub.tube(p,tip,.026*h,.011*h,mix(0x528354,0xdbc252,rng()*.85),7);
   leaf(shrub,tip,length,a,.124+.705*rng(),mix(0x227b61,0x9cc24b,rng()*.81),.223);
   if(j===1||j===5){
    const [xx,hh,zz]=tip;
    shrub.tube([xx,hh,zz],[xx,hh+.294,zz+.071],.018,.014,0x8aaa45,7);
    shrub.ball(xx,hh+.313,zz+.083,.067,.143,.076,0xf69438,9,5)
   }
  }
 }
 yield;
 yield* carry(o,'rocks',shoal(o,bay,at))
}
function* shoal(o,bay,at){
 const {part}=o,stones=random(815292);
 const rocks=part('溪岸 · 茶色浅石');
 for(let j=0;j<414;j++){
  const x=-13+51*stones(),z=-24+30*stones(),y=depth(x,z);
  if(y>sea+.548||y<sea-.405||hypot(x-delta[0],z-delta[2]+11.254)<5.348||
    max(abs(x),abs(z+4.152)*.619)<6.055||max(abs(x-delta[0]),abs(z-delta[2]+2.407)*.783)<5.31)continue;
  const r=.116+.69*(stones()**2),p=at(x,z,-r*.253);
  const c=mix(0x3d6d6a,0xcaae74,stones()*.892);
  rocks.ball(...p,r*1.244,r*.801,r,c,10,6);
  if(r>.412)rocks.ball(p[0]+r,p[1],p[2]-.437*r,r*.586,r*.615,r*.784,mix(0x987557,0xd4be7d,stones()),9,5)
 }
 yield
}
// The rest level alone can put a wave off by several animation frames.
// Follow the three displacements of the material at this world point.
// A departing ring stays behind at the place where it began.
function wetHeight(x,z,t,r){
 const X=x+(r?.dx||0),Z=z+(r?.dz||0),T=t+(r?.phase||0);
 const u=.047*sin(X*.387+1.69*Z-.994*T)+.023*sin(-.898*X+1.479*Z-.774*T)+.009*sin(1.718*X+2.81*Z+.874*T);
 const age=t-(r?.t??-10);
 const d=age>=0&&age<1.51?hypot(x-r.x,z-r.z)-2.101*age:0;
 return sea+u+((age>=0&&age<1.51)?.042*.919*cos(7.3*d)*exp(-3.57*abs(d))*(1-ease(.2,1.51,age)):0)
}
function atSurface(path,t,r){
 const [x0,y0,z0]=adult,c=cos(angle)*size,a=sin(angle)*size;
 let d0=1,xA=0,zA=0;
 for(let k=0;k<path.length;k+=7){
  const x=x0+path[k]*c+path[k+2]*a,z=z0+path[k+2]*c-path[k]*a;
  const d=y0+path[k+1]*size-wetHeight(x,z,t,r);
  if(d<=0&&d0>0){
   const u=d0/(d0-d);
   return [xA+(x-xA)*u,zA+(z-zA)*u]
  }
  xA=x;zA=z;d0=d
 }
}
function echo(s,x,z,t,volume){
 if(s.reduced)return;
 const r=s.disturbance;
 r.x=x;r.z=z;r.t=t;
 if(volume&&t-s.accentAt>.849){
  s.accentAt=t;
  window.__windHost?.sceneAccent?.('elephantbend',clip(x*.138,-.54,.54),'chute')
 }
}
function drink(s){
 const path=new Float64Array(315),E=W.coveElephant;
 let active=false,last=null,wave=0,age=0,seen=-1;
 s.sipTime=-11;
 return t=>{
  if(s.reduced||s.intro){active=false;last=null;seen=-1;return}
  if(seen===t)return;seen=t;
  const time=floor(t*30+1e-6)/30,phase=time%E.cycle;
  if(phase<1.751||phase>5.751){active=false;last=null;return}
  E.chain(path,time,false);
  const pos=atSurface(path,t,s.disturbance);
  if(!active&&pos)wave=0;
  const change=!active&&pos||active&&!pos&&last||pos&&wave===1&&t-age>1.171;
  if(change&&t-s.disturbance.t>.625&&t-s.accentAt>.614){
   echo(s,...(pos||last),t,wave===0);
   wave++;age=t;s.sipTime=t
  }
  active=!!pos;if(pos)last=pos
 }
}
function pad(o){
 const {s,part}=o,E=W.coveElephant;
 const [x,y,z]=s.printGround.foot,r=s.printGround.r;
 const track=part('象湾 · 湿泥上的足印');
 // A thin darker collar stays just outside the reach of the sole.
 // The pale sky is still visible after the animal moves on.
 const local=(a,h,r)=>[r*sin(a),h,r*cos(a)];
 track.patch(44,9,(u,v)=>{
  const a=T*u,l=r*(.874+v*.57+.039*sin(4*a)),w=local(a,.007+.022*sin(PI*v),l);
  const c=mix(0x61412f,0xca9157,ease(.1,.991,v));
  return [x+w[0],y+w[1],z+w[2],tint(c,.963+.061*cos(3*a-.46))]
 });
 for(const e of [-1,0,1]){
  const a=yaw+.659*e;
  track.ball(x+sin(a)*r*1.44,y+.012,z+cos(a)*r*1.44,r*.24,.018,r*.21,0x935c39,9,5)
 }
 const dip=part('象湾 · 深一点的泥窝');
 dip.ball(x,y+.003,z,r*.982,.009,r*.972,0x674131,27,7);
 s.markTime=-7;
 const water=part('象湾 · 脚窝里的一片云',false,(n,t)=>{
  const moment=s.reduced?7:floor((t+(s.calfLag||0))*30+1e-6)/30%E.stepTime;
  const arrive=(1-ease(1.132,1.955,moment)),rise=ease(3.171,4.277,moment);
  const f=clip(max(rise,arrive,1-ease(0,.539,t-s.markTime)));
  s.filled=f;
  n.setPosition(x,y+.014,z);n.setScale(.037+f,.17+.831*f,.037+f);
  n.active=f>.007
 });
 water.patch(41,7,(u,v)=>{
  const a=T*u,lit=.48+.36*sin(a+.51)*v+.15*v;
  return [...local(a,.007-.006*v*v,r*.937*v),mix(0x26616a,0x8ec7ca,lit)]
 });
 water.ball(-r*.391,.007,r*.241,.042,.011,.031,0xffecbf,10,5);
 water.ball(-r*.113,.008,r*.333,.048,.01,.024,0xf8f6db,11,6);
 for(let k=0;k<2;k++){
  const g=part('象湾 · 泥边漾开 '+k,true,(n,t)=>{
   const phase=floor((t+(s.calfLag||0))*30+1e-6)/30%E.stepTime;
   const stamped=phase-1.953;
   const u=(min(stamped<0?40:stamped,max(0,t-s.markTime))-.124*k)/.841;
   n.active=!s.reduced&&u>0&&u<1;
   if(!n.active)return;
   const a=.184+.383*u,b=sin(PI*u);
   n.setScale(a,.117+.883*b,a);
   n.setPosition(x,y+.039,z);g.opacity=b*.932
  });
  g.opacity=0;
  g.patch(32,3,(u,v)=>{
   const a=T*u,r=1-.092*v;
   return [r*sin(a),.008*sin(v*PI),r*cos(a),tint(0xeaf4c3,.963,sin(PI*v)*(.632+.163*cos(5*a)))]
  });
  g.noReflection=true
 }
}
function dab(s){
 s.pressPrint=(t,apply)=>{
  if(s.exitAt>=0)return false;
  if(apply&&t-s.markTime>.439&&!s.reduced){
   s.markTime=t;
   if(t-s.accentAt>.562){
    s.accentAt=t;window.__windHost?.sceneAccent?.('elephantbend',-.282,'slide')
   }
  }
  return true
 };
 return (ray,t,apply)=>{
  if(!s.elephantbend||ray.d.y>=-.003)return false;
  const x=ray.o.x,z=ray.o.z,h=ray.o.y;
  const p=(cub[1]-h)/ray.d.y;
  const q=hypot(x+p*ray.d.x-foot[0],z+p*ray.d.z-foot[2]);
  if(p>0&&q<.573)return s.pressPrint(t,apply);
  const k=(sea-h)/ray.d.y,X=x+ray.d.x*k,Z=z+ray.d.z*k;
  if(k<0||Z> -8.136&&abs(X)<4.985||Z< -19.227||abs(X)>8.1||Z>7.52)return false;
  const bank=world([X,0,Z],true);
  if(depth(bank[0],bank[2])>sea-.106)return false;
  if(apply&&t-s.disturbance.t>.279)echo(s,X,Z,t,true);
  return true
 }
}
function* family(o,bay){
 const {s,list,part}=o;
 const F=W.rainMotion;
 const grown=F.makeElephant(s,false,world(adult,!bay),angle,size);
 list.push(grown);
 yield;
 const kid=F.makeElephant(s,true,world(cub,!bay),yaw,little);
 list.push(kid);
 yield;
 if(!bay)return;
 list.push(F.sneeze(s,cub,yaw,little));
 const blot=part('象湾 · 泥地的柔影',true);
 blot.fade(cub[0],cub[1]+.01,cub[2],.659,.932,0x452e2e,.415,33);
 for(const p of [[.422,0,-.528],[-.422,0,-.341],[-.391,0,.694]]){
  const [x,y,z]=call(p);blot.fade(x,y+.013,z,.245,.217,0x49292f,.581,18)
 }
 const shadow=part('象湾 · 水下的影子',true);
 shadow.fade(adult[0],sea+.049,adult[2],1.61,1.614,0x245468,.412,37);
 shadow.noReflection=true;blot.noReflection=true;
 pad(o);s.onWater=dab(s);
 const sip=drink(s);
 s.stir=t=>sip(t);
 yield
}
W.streamside=Object.freeze({land,woods,carry,headlands,liftNet,headwater,leaf,local,world,depth,ground,delta,sea,creek,angle,size,adult,little,cub,yaw,foot,family,wetHeight,atSurface,echo});
})(window.WindSpace);
