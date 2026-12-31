/* 柑橘山墙 · picked fruit, garden tools and pollinators.
 * All six are opaque solids. The common sculptor centres them and sets
 * the final contact height for both the board and the journal counter. */
(function(W){
'use strict';
const {mix,glaze,clip}=W,{PI,cos,sin,abs,max,pow}=Math,T=PI*2;
const light=glaze(0xfff7cb,0xffffff,0xf4c488,.738);
const leafGreen=glaze(0x399735,0xa7df35,0x0a5946,.328);
const honey=glaze(0xfc9c16,0xffed54,0xb95109,.688);
const white=glaze(0xfaffff,0xffffff,0x94bacd,.67);
const blue=glaze(0x0b66d4,0x6fcbff,0x103983,.739);
const amethyst=glaze(0x6738ad,0xce83fa,0x331054,.597);
const cocoa=glaze(0x542d4d,0xa56776,0x231339,.35);

function turn(g,a){
 const p=g.positions,c=cos(a),s=sin(a);
 for(let i=0;i<p.length;i+=3){
  const x=p[i],z=p[i+2];p[i]=c*x-s*z;p[i+2]=s*x+c*z
 }
}
function cord(g,ps,w,col,n=5){
 for(let i=1;i<ps.length;i++)g.tube(ps[i-1],ps[i],w[i-1]??w,w[i]??w,col,n)
}
function facet(g,p,q,r,c,d=c,e=d){
 g.indices.push(g.v(...p,c),g.v(...q,d),g.v(...r,e))
}
// Each latitude shares a seam and meets a single vertex at either tip.
function lathe(g,n,m,f){
 let prev;
 for(let j=0;j<=m;j++){
  const ring=[],cap=!j||j===m;
  for(let i=0;i<(cap?1:n);i++)ring.push(g.v(...f(T*i/n,j/m,j)));
  if(j)for(let i=0;i<n;i++){
   const k=(i+1)%n;
   if(j===1)g.indices.push(prev[0],ring[i],ring[k]);
   else if(cap)g.indices.push(prev[i],ring[0],prev[k]);
   else g.quad(prev[i],ring[i],ring[k],prev[k])
  }
  prev=ring;
 }
}
function bead(g,p,w,h,d,c,n=9,m=5){
 lathe(g,n,m,(a,t)=>{
  const b=PI*(t-.5),x=cos(a)*cos(b),y=sin(b),z=sin(a)*cos(b);
  return [p[0]+w*x,p[1]+h*y,p[2]+d*z,c(x,y,z)]
 })
}
// Thick curled leaves with a raised central vein running to the point.
function leaf(g,p,a,l,w,h,vein=true){
 const c=cos(a),s=sin(a);
 function blade(q,t){
  const r=sin(t*PI)**.758,f=cos(q),k=sin(q),u=l*t,v=w*(r*f+.246*t*t);
  const y=p[1]+h*t+w*r*(.253+.318*k-.235*f*f);
  const col=leafGreen(c*t-s*f,k,s*t+c*f);
  return [p[0]+c*u-s*v,y,p[2]+s*u+c*v,mix(col,0xb4d941,.173*t)]
 }
 lathe(g,10,10,blade);
 if(vein){
  const line=[.041,.217,.45,.683,.893].map(t=>{
   const v=blade(PI/2,t);v[1]+=.007;return v.slice(0,3)
  });
  cord(g,line,[.024,.018,.015,.012,.004],0xc8e655,4)
 }
}

// The mandarin is broader than it is tall. A deep red rind, a puckered
// stem socket and one large glossy leaf distinguish it from a tomato.
function mandarin(g){
 const peel=glaze(0xe62117,0xff6931,0x92102c,.538);
 function fruit(a,t){
  const b=(t-.5)*PI,y=sin(b),r=max(0,cos(b))**.847,
   v=sin(a)*r,u=cos(a)*r,lobe=.024*cos(8*a+.397)*(.455+.49*y*y);
  const dimple=(max(0,y)**14)*.139;
  const h=.603+.602*y-dimple+lobe*r;
  let paint=peel(u,y,v);
  paint=mix(paint,0xff9d28,clip(.246*v+.094*u-.021));
  paint=mix(paint,0xaa1411,.446*clip(1-4.123*r));
  return [.856*u*(1+lobe),h,.796*v*(1+lobe)+.085-.097*y,paint]
 }
 lathe(g,32,18,fruit);
 cord(g,[[0,1.04,-.035],[.015,1.179,-.144],[-.063,1.228,-.223]],
  [.069,.062,.044],0x754727,7);
 bead(g,[.014,1.113,-.093],.105,.079,.096,leafGreen,9,5);
 leaf(g,[.026,1.149,-.143],-.826,.971,.263,-.142);
 const a=fruit(-2.642,.774),b=fruit(-2.963,.701);
 bead(g,a,.117,.043,.078,light,10,5);bead(g,b,.042,.023,.041,light,7,4);
 // Two short trails of pores catch light only on the sunny shoulder.
 for(let j=0;j<6;j++){
  const p=fruit(-.561+.289*j,j%2 ? .695:.748);
  bead(g,p,.023,.016,.02,honey,5,3)
 }
}

// A fresh half-moon wedge. The broad cut faces the light. Juicy lobes
// sit proud of the white membrane and meet a thick curved green rind.
function lime(g){
 const at=(t,r,h)=>[r*cos(t),h-.16*r*sin(t),r*sin(t)];
 const rings=[[0,.084,0x085214],[.421,.086,0x0c6634],[.791,.218,0x289421],
  [.971,.411,0x24a418],[1,.58,0x3fc414],[.981,.704,0x67d211],
  [.943,.733,0xa3e52b],[.884,.745,0xf6ffad],[.816,.749,0xf4ffbe],
  [.736,.754,0xdfffc1],[.094,.755,0xf0ffc0],[0,.758,0xfff5c6]];
 g.patch(32,rings.length-1,(u,v,i,j)=>{
  const a=u*PI,[r,h,c]=rings[j];
  return [...at(a,r,h),mix(c,0xffffb7,.132*(1-cos(a)))]
 });
 for(const a of [0,PI]){
  for(let j=1;j<rings.length;j++){
   const [r,h,c]=rings[j-1],[s,y,d]=rings[j];
   facet(g,[0,.469,0],at(a,r,h),at(a,s,y),0x6fa526,c,d)
  }
 }
 for(let k=0;k<6;k++){
  const a=k*PI/6;
  g.patch(7,6,(u,v)=>{
   const wave=sin(v*PI),angle=a+.043+u*(PI/6-.086),pad=pow(abs(u*2-1),3);
   const r=.091+.737*v-.053*pad*v+.041*(1-v)*pad;
   const shine=clip(.478+.32*sin(PI*u)+.173*wave-.206*cos(angle)+.097*cos(11*u+k));
   const h=.764+wave*(.045+.085*sin(PI*u))+.029*v-.012*pad;
   let c=mix(0x108324,0x94e71a,shine);
   c=mix(c,0xe2ff36,clip(.258+.593*wave-.671*v-.127*pad));
   return [...at(angle,r,h),c]
  });
  if(k===1||k===4){
   const v=at(a+.258,.534,.884);
   bead(g,v,.041,.022,.068,light,7,4)
  }
 }
 // A wet edge running along the outside, on the peel rather than a frame.
 const pts=[.483,.586,.713,.887,1.012].map(t=>at(t*PI*.6,.986,.674));
 cord(g,pts,[.003,.015,.018,.012,.002],0xcaef48,4);
 turn(g,.552)
}

// A citron with a pinched blossom end and a slightly asymmetric neck.
// Its solid yellow silhouette runs opposite to the open lime wedge.
function citron(g){
 const lemon=glaze(0xffce08,0xfff354,0xcf6b0b,.377);
 const profile=[[-1.118,0],[-1.104,.093],[-1.046,.144],[-.937,.177],
  [-.824,.308],[-.669,.481],[-.47,.612],[-.237,.672],[.018,.694],
  [.26,.652],[.513,.572],[.712,.442],[.838,.308],[.901,.217],[.997,.152],[1.087,.11],[1.126,0]];
 function body(a,t,j){
  const [x,r]=profile[j],y=sin(a),z=cos(a);
  const h=.532+.742*y*r+.06*x*x,w=r*(1+.014*cos(5*a+.37*t));
  let c=lemon(clip(x*.96,-1,1),y*r*1.38,z*r*1.392);
  c=mix(c,0xffaf07,.169*abs(x)+.086*(1-y));
  return [x,h,w*z-.081*x*x+.022*x,c]
 }
 lathe(g,25,profile.length-1,body);
 leaf(g,[-.991,.635,-.019],-1.024,.374,.119,.162,false);
 for(const [a,j,r] of [[2.016,6,.136],[2.088,8,.059],[1.927,5,.047]]){
  const p=body(a,j/16,j);
  bead(g,p,r,.039,.526*r,light,9,5)
 }
 for(let j=0;j<8;j++){
  const a=.806+.459*sin(j*2.432),k=7+(j%6),p=body(a,k/16,k);
  bead(g,p,.018,.017,.018,honey,5,3)
 }
 turn(g,-.705)
}

// Powder-blue gardener's can. An open top, a high tubular handle and
// the gold perforated rose read even when the spout is only a few pixels.
function wateringCan(g){
 const pail=[[0,.007,0x14336b],[.479,.015,0x123679],[.562,.068,0x226bcd],
  [.583,.109,0x2b89e9],[.562,.147,0x1654b6],[.543,.719,0x1474ec],
  [.53,.801,0x3d94ff],[.549,.838,0x1941a1],[.552,.897,0x68c6ff],
  [.456,.914,0x8ae5ff],[.428,.86,0x1243a3],[.407,.693,0x0b3983],
  [.391,.658,0x097bcc],[0,.663,0x2ba5e8]];
 lathe(g,24,pail.length-1,(a,t,j)=>{
  const [r,h,c]=pail[j],u=cos(a),v=sin(a),l=clip(.126-.114*v-.28*u);
  return [u*r+.041,h,v*r*1.092+.071,mix(c,0xbeffff,.663*l)]
 });
 // A single continuous rolled handle curves over the opening.
 g.patch(17,9,(u,v)=>{
  const a=(u-.5)*PI*1.132,p=T*v,q=sin(p),r=cos(p),h=.086;
  const loop=.527+h*q;
  return [.044+loop*sin(a),.79+.344*cos(a)+h*r,.023-.441*cos(a)-.064*q*cos(a),
   blue(q*sin(a),r,-q*cos(a))]
 });
 // Rear hand grip with an unobstructed, generous opening.
 g.patch(17,8,(u,v)=>{
  const a=(u-.5)*PI*1.364,b=T*v,c=cos(a),s=sin(a),w=.08;
  return [.621+c*(.363+w*cos(b)),.476+.037*s+w*sin(b),
   .089+s*(.394+w*cos(b)),blue(c*cos(b),sin(b),s*cos(b))]
 });
 // Taper and upsweep into the tilted rose, lit across its brass rim.
 const profile=[[-.255,.226,-.064,.01,0x2144a3],[-.434,.309,-.127,.186,0x154daf],
  [-.617,.448,-.197,.136,0x1585e1],[-.839,.724,-.358,.097,0x3c9bf4],
  [-.912,.827,-.41,.116,0x113795],[-.944,.856,-.427,.172,0x963e16],
  [-.992,.929,-.455,.241,0xd47a1d],[-1.011,.967,-.468,.238,0xffc62e],
  [-1.003,.982,-.471,.196,0xffee86],[-1.016,.991,-.481,0,0xffc545]];
 function face(a,r,h=0){
  const u=cos(a)*r,v=sin(a)*r;
  return [-1.006+.865*u-.247*v-.427*h,.986+.471*u+.316*v+.827*h,-.47+.917*v-.087*u-.365*h]
 }
 lathe(g,16,profile.length-1,(a,t,j)=>{
  const [x,y,z,r,c]=profile[j],q=face(a,r);
  return [q[0]+x+1.006,q[1]+y-.986,q[2]+z+.47,mix(c,0xfff5c5,clip(.13-.169*sin(a)))]
 });
 for(let j=0;j<5;j++)bead(g,face(j*T/5,.126,.024),.022,.023,.023,cocoa,6,3);
 bead(g,face(0,0,.014),.034,.029,.037,cocoa,6,3);
 // A pale reflection inside the open rim.
 cord(g,[[-.23,.68,.017],[-.18,.68,-.096],[-.057,.679,-.179],[.082,.675,-.188]],
  [.007,.024,.033,.003],0x91f7ff,5);
 turn(g,.337)
}

// White orange blossom, with five cupped petals and a sun-yellow centre.
// Dark leaves show in just two of the valleys between the petals.
function blossom(g){
 leaf(g,[.009,.152,-.015],-.691,1.033,.263,.165,false);
 leaf(g,[-.12,.112,.095],2.294,.927,.239,.184,false);
 const petal=(a,t,p,j)=>{
  const s=sin(t*PI),v=cos(p),k=sin(p),U=cos(a),V=sin(a);
  const w=pow(s,.581)*(.291+.167*t),q=w*v+.044*t*t;
  const r=.061+t*(.921+.047*cos(3*j))+.049*s-.058*s*v*v;
  const h=.238+.136*t+.195*s+.097*v*v*s+.168*pow(s,.639)*k;
  const x=U*r-V*q,z=V*r+U*q;
  const cool=clip(.518+.403*k-.192*x-.116*z-.157*abs(v));
  let c=mix(0x789cbe,0xfff7e4,cool);
  c=mix(c,0xffffff,clip(.21+.526*t+.138*k-.079*z));
  c=mix(c,0xffd373,.751*clip(1-3.692*t));
  return [x,h,z,c]
 };
 for(let i=0;i<5;i++){
  const a=-1.734+i*T/5;
  lathe(g,14,13,(p,t)=>petal(a,t,p,i));
 }
 bead(g,[0,.304,0],.361,.246,.357,honey,13,7);
 for(let i=0;i<8;i++){
  const a=T*i/8,x=.228*cos(a),z=.221*sin(a),h=.657+.044*sin(a*3);
  g.tube([.39*x,.473,.39*z],[x,h,z],.035,.026,0xffac27,5);
  bead(g,[x,h,z],.074,.071,.073,honey,7,4)
 }
 bead(g,[0,.647,0],.128,.103,.126,glaze(0xffbd19,0xffed67,0xc16106,.42),11,6)
}

// Purple orchard butterfly. The upper pair has broad lilac shoulders;
// smaller lower wings turn into two apricot-tipped tails.
function butterfly(g){
 for(const d of [-1,1]){
  for(const upper of [true,false]){
   const wing=(p,t)=>{
    const q=cos(p),k=sin(p),f=pow(sin(PI*t),.627),w=(upper ? .482:.299)*f*q;
    const b=upper ? .128-.611*t-.176*t*t:.197+.418*t;
    const x=.022+(upper ? .969:.762)*t+w*(upper ? .107:-.027);
    const z=b+w;
    const y=.247+(upper ? .272:.132)*t+.111*f+.137*f*k+.067*f*q*q;
    const edge=clip(1.89*abs(q)-1.284+3.116*max(0,t-.797));
    const shine=clip(.461+.344*k-.126*d-.151*z+.07*cos(11*q));
    let c=mix(upper?0x5416a5:0x6712a4,upper?0xba68ff:0xe26be7,shine);
    c=mix(c,0x391072,clip(edge+.422*max(0,-k)));
    c=mix(c,0xe4b1ff,clip(4.7*(.31-t))*.373);
    return [d*x,y,z,c]
   };
   lathe(g,14,13,wing);
   // A single dot on each upper wing and an amber lower eye.
   const pos=wing(1.249,upper ? .628:.595);pos[1]+=.018;
   bead(g,pos,upper ? .129:.084,.038,upper ? .093:.086,upper?white:honey,8,4);
   if(upper){
    const blink=wing(2.085,.717);blink[1]+=.007;
    bead(g,blink,.071,.033,.057,light,7,4)
   }
  }
  cord(g,[[d*.374,.373,.469],[d*.462,.306,.672],[d*.612,.315,.817]],
   [.115,.078,.037],0x571889,7);
  bead(g,[d*.612,.315,.816],.057,.047,.063,honey,7,4);
  cord(g,[[.067*d,.466,-.412],[.127*d,.495,-.639],[.227*d,.503,-.731]],
   [.032,.027,.017],0x3c2453,5);
  bead(g,[.227*d,.506,-.734],.056,.046,.051,honey,7,4)
 }
 bead(g,[0,.319,.108],.147,.184,.571,amethyst,13,9);
 bead(g,[0,.428,-.357],.177,.181,.194,cocoa,12,7);
 for(const d of [-1,1]){
  bead(g,[.081*d,.563,-.401],.055,.051,.061,white,8,4);
  bead(g,[.079*d,.605,-.403],.028,.027,.028,cocoa,7,3)
 }
 turn(g,.134)
}
const models=[mandarin,lime,citron,wateringCan,blossom,butterfly];
W.registerTokens('citrus',['红橘','青柠','黄柠檬','蓝色浇水壶','白橙花','紫蝴蝶'],(g,k)=>models[k](g));
})(window.WindSpace);
