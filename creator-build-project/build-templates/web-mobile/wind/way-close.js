/* Short turns within a single place. A moving camera passes behind a
 * tangible part of that place. Its two ends have different weather and
 * often different terrain. Meet at the same point, slope and lens.
 * World units. No screen quad, capture of the previous frame or CSS. */
(function(W){
'use strict';
const {Shape,tint,mix,clip,smooth,random}=W;
const {Bridge,seat,shoot}=W.JourneyBridge;
const {cos,sin,pow,PI,abs,max,min,hypot,sqrt}=Math,T=2*PI;
const wood=0x9f512d,bark=0x613728,chestnut=0xbc7046,oat=0xf8ce80,milk=0xfff5dc,
 salt=0xfffcf2,pea=0x8cbb70,fern=0x478970,river=0x296d71,water=0x68b9b8,
 turnip=0xcc5540,auburn=0x8f372c,peach=0xff9260,lantern=0xe9974a,ink=0x3f4d63;
const settings={
 coast:['canvas','palm',milk,turnip,water],snow:['fir','cloud',0xe6f6fa,0x749fab,0x345975],
 rail:['station','maple',0x4b8c73,0xe7bb69,0xac5136],cloud:['cloud','canvas',milk,0x68a9ce,0x3176a4],
 spring:['blossom','cloud',0xffe1dd,0xd98488,fern],fjord:['canvas','sea',0xf2e9d4,0x367995,0x75a6ac],
 oasis:['palm','shade',0xf1c04d,0xad5539,0x45896c],harbor:['station','canvas',0x568b8b,milk,0xb45231],
 mossgarden:['fern','blossom',0xc2d982,0x83b67e,0x33706b],falls:['sea','fern',0xcff4e3,0x65bdc0,0x1d7491],
 summit:['fern','cloud',0xf2f6cb,0x79b77c,0x539162],paddy:['herb','mill',oat,0xc99335,0x70964c],
 lagoon:['sea','canvas',0x90dcd1,0x188d9c,0x134870],clocktown:['station','mill',0x548682,oat,wood],
 lavender:['herb','blossom',0xede0ff,0x9279be,0x4d5773],mirrorice:['sea','fir',0xddf4ff,0x84b8d7,0x386488],
 bamboo:['fern','palm',0xdcec8b,0x94ba63,0x2b795a],postwood:['maple','station',turnip,lantern,wood],
 windcourt:['canvas','maple',milk,0x9c6146,0x2a8591],canal:['canvas','shade',0xfef1d8,0xb54e39,0x447874],
 bistro:['shade','bread',0xffeed5,0x379087,wood],citrus:['blossom','palm',milk,lantern,fern],
 library:['books','station',0x547486,oat,wood],glassbay:['canvas','sea',0xf8f6da,0x338895,0x60b4c4],
 riverlight:['station','sea',0x695567,0xffac5f,0x5b4147],dawnvale:['cloud','canvas',0xffefcf,0xd2815c,0x827996],
 saltmirror:['sea','cloud',0xf4e8cf,0xb4d4d9,0x90b5c7],cliffmarket:['shade','palm',0xffedcb,0x4d9381,0x82936c],
 bluegrotto:['cave','sea',0x83e1e8,0x225a69,0x123549],atoll:['palm','canvas',0xfff5d9,0xe0783e,0x549969],
 kitehouse:['canvas','station',0xffedbb,0xcd533a,0x237b83],airfield:['cloud','mill',milk,0xd06742,0x4584a4],
 millrace:['mill','maple',0xd69b5a,0xc57443,0x6d4735],glasshouse:['blossom','fern',0xfff5c7,0xe58155,0x54977b],
 whitesail:['canvas','sea',milk,0x327e93,0x1e7480],reedbank:['herb','canvas',oat,0xaf8c50,0x628468],
 glowwood:['fern','cave',0xf8c957,0x407c67,0x254854],kilnyard:['mill','station',0xcc7152,0xedb169,0x723e30],
 starcape:['station','cave',0x265774,0xf6c871,0x304762],bakehouse:['bread','shade',0xffe8b5,0xbc6635,0x9a4434],
 flowercart:['blossom','shade',0xfff4cd,0xe87655,0x588667],
 cloudrail:['station','cloud',0xffdf9a,0x297282,0xc26137],
 steamer:['canvas','sea',0xffead0,0x378188,0xb65030],
 darkroom:['prints','bellows',0xffbc57,0x31646a,0xc07a45],
 playhouse:['velvet','stars',0xffcf69,0x25696b,0x903e35]
};
function line(g,a,b,d,c,n=9){g.tube(a,b,d,d,c,n)}
function bend(g,fn,count,w,h,n=8){
 let p=fn(0);
 for(let i=1;i<=count;i++){const q=fn(i/count);line(g,p,q,w,h,n);p=q}
}
function bloom(g,x,y,z,a,w,c){
 for(let i=0;i<5;i++){
  const q=a+T*i/5;
  g.ball(x+.511*w*cos(q),y+.547*w*sin(q),z+.063*w*sin(q)*2,.446*w,.402*w,.278*w,c,10,6)
 }
 g.ball(x,y,z+w*.259,.253*w,.249*w,.211*w,0xfab04d)
}
function sail({g,loose,a,b,c,seed,kind}){
 const awning=kind==='shade';
 const curve=(x,y)=>{
  const Q=.32*x+.19*sin(y*2.121+seed),rise=.113*cos(y*.98);
  return [.977*x+rise+.071*y,y+.059*x,.33*(1-x*x)+.132*cos(3.17*x-.761*y+seed)-.153*y+.016*sin(11*x+Q)]
 };
 g.patch(94,49,(u,v)=>{
  const x=(u-.5)*2.318,y=(v-.5)*4.12+.172*x,edge=abs(x);
  let dye=edge>1.031||y< -1.693?b:edge>.987?a:edge>.953?c:a;
  if(awning){
   const stripe=abs(x-.037*sin(2.446*y+seed))% .672;
   dye=stripe<.241?mix(a,b,.861):stripe<.269?b:a
  }
  const sun=.866+.072*cos(3.071*x-y*.644)+.053*sin(y*1.663+x*.937)+.017*cos(x*21.311-y);
  return [...curve(x,y),tint(dye,sun)]
 });
 for(const x of [-1.164,-.776,0,.774,1.164]){
  bend(g,t=>{const [u,v,w]=curve(x,4*(t-.5));return [u,v,w+.009]},28,abs(x)>1?.018:.0056,mix(a,wood,.381));
 }
 for(const v of [-.746,-.716,1.014]){
  bend(g,t=>{const [x,y,z]=curve((t-.5)*2.31,v+.176*(t-.5));return [x,y,z+.013]},24,v===-.716?.009:.021,mix(a,b,.758))
 }
 const X=-1.272;
 g.tube([X-.128,-2.19,.05],[X+.228,2.34,-.119],.071,.054,wood,15);
 for(let i=0;i<7;i++){
  const y=(i-3)*.537,x=X+.047+.077*y;
  const point=curve(-1.152,y);line(g,[x,y,.02],point,.019,oat);
  g.ball(x,y,.007,.083,.026,.078,oat);
 }
 if(awning){
  const anchor=y=>curve(1.139,y);
  for(let j=0;j<3;j++){
   const [x,y,z]=anchor(1.031+j*.339);
   line(loose,[x,y,z],[x+.226,y-.35,z+.079],.012,mix(b,wood,.656));
   loose.ball(x+.229,y-.42,z+.079,.057,.074,.057,oat,12,7);
   loose.tube([x+.206,y-.493,z+.079],[x+.206,y-.613,z+.076],.023,.065,b,9)
  }
 }else{
  bend(loose,t=>[1.84-.78*t,.98-2.17*t,.092-.218*t],14,.018,0xab7847);
  for(let i of [0,1])loose.ball(1.522,.042+i*.124,.076,.046,.09,.044,i?oat:b);
 }
}

// Veins run from stem to tip, following a bent midrib. The camera moves
// through the gaps in the small leaves and under the broad outer one.
function leaf(g,x,y,z,w,l,theta,lime,deep,j){
 const h=cos(theta),k=sin(theta),bend=.073*sin(j*14.31);
 const at=(s,t,d=0)=>{
  const q=(2*t-1),r=pow(max(0,sin(PI*t)),.693),v=w*s*r,u=q*l;
  const a=v+.096*u*u*k+bend*q;
  return [x+h*a-k*u,y+h*u+k*a,z+d+.077*u+.223*r*(1-.684*abs(s))+.121*sin(4*q+1.407*j)*s]
 };
 g.patch(14,19,(u,v)=>{
  const s=2*u-1;
  const shade=.476+.356*v-.261*s+.057*sin(u*7.421+v*4.4)+.037*cos(17.145*v+3.68*s);
  return [...at(s,v),mix(deep,lime,clip(shade))]
 });
 const n=w>.42?14:6;
 bendStroke(g,t=>at(0,.863*t,.011),n,.014*min(1,w+.316),mix(deep,lime,.876));
 function bendStroke(g,F,n,m,c){
  let a=F(0);
  for(let i=1;i<=n;i++){const b=F(i/n);g.tube(a,b,m*(1-(i-1)/n),m*(1-i/n),c,5);a=b}
 }
 if(w>.583)for(let side of [-1,1])for(let i=0;i<5;i++){
  const v=.093+i*.138;
  bendStroke(g,t=>at(side*.937*t,v+t*(.117+.041*t),.007),10,.0086,mix(deep,lime,.712))
 }
}
function branch({g,loose,a,b,c,kind,seed,R,key}){
 const cold=kind==='fir',red=kind==='maple',blossom=kind==='blossom';
 const dark=cold?mix(c,b,.348):red?mix(b,wood,.281):mix(c,river,.429);
 const bud=cold?a:red?mix(b,oat,.617):blossom?mix(pea,a,.257):kind==='palm'?mix(pea,c,.125):mix(pea,a,.331);
 const lean=(R()-.5)*.191;
 const trunk=mix(dark,bark,.67);
 g.tube([-.419,-2.416,-.137],[.774,2.368,-.231],.339,.137,trunk,15);
 for(const side of [1,-1]){
  for(let j=0;j<6;j++){
   const y=-1.73+.607*j,x=.183*y;
   g.tube([x,y,-.168],[x+side*1.683,y+.8,-.57],.075,.016,trunk,10);
   const hue=mix(dark,bud,.246+.362*R());
   leaf(g,x+side*(.901+.272*R()),y+.343,-.379+.201*R(),.289+.293*R(),.678+.448*R(),-side*(.463+R()),hue,dark,j+seed+side);
   if(blossom||kind==='herb')bloom(loose,x+side*(.844+.654*R()),y+.431,.323,seed+side+j,.164+.149*R(),j%3===0?b:a);
   if(cold){
    g.ball(x+side*.767,y+.633,.003,.637,.243,.353,(x,y)=>mix(b,a,.732+.264*y),16,9)
   }
  }
 }
 leaf(g,0,0,.016,.887,2.27,lean,bud,dark,seed);
 for(let j=0;j<4;j++){
  const side=j%2?1:-1;
  leaf(loose,.928*side,j<2?-.783:1.161,.366+.163*j,.286+.125*R(),.681+.316*R(),side*(.618+.483*R()),mix(bud,a,.143),dark,j);
 }
 if(blossom){
  for(let i=0;i<6;i++){
   const x=.781-.174*i+.113*sin(i*3.717),y=.619+i*.103;
   bloom(loose,x,y,.84+.028*i,i*.693,.179+.078*R(),i%3===0?b:a)
  }
 }else if(kind==='herb'||red||cold){
  for(let i=0;i<9;i++){
   const r=i/9,x=-.597-.158*sin(3*r+i),y=-.318+.876*r;
   loose.ball(x,y,.734,.078,.104,.081,cold?turnip:red?lantern:b);
   loose.ball(x-.024,y+.042,.808,.021,.031,.014,0xffe6aa)
  }
 }
 if(key==='citrus'||key==='cliffmarket'||key==='oasis'){
  for(let i=0;i<3;i++){
   const x=i*.249-.517,y=-.139-.156*sin(i*2);
   loose.ball(x,y,.641,.241,.216,.206,lantern,18,12);
   leaf(loose,x+.051,y+.194,.842,.072,.163,-1.144,pea,fern,i)
  }
 }
}

function stone({g,loose,a,b,c,kind,seed,R}){
 const snow=kind==='cloud',cave=kind==='cave';
 const sky=snow?mix(a,0xbcdce7,.342):a;
 const hill=cave?mix(c,0x16293a,.364):snow?mix(0xb4d0d9,c,.223):c;
 const at=(s,t)=>{
  const x=s*1.121+.173*sin(3.611*t+seed)+.087*cos(6.28*t+3.85*s);
  const wave=.148*cos(5.82*t+s*2.734+seed)+.082*sin(4.712*s+t*3.267);
  return [x,t*1.827+.12*x,.396*(1-s*s)+wave+.108*sin(s*4.211+t)]
 };
 g.patch(35,43,(u,v)=>{
  const s=u*2-1,t=v*2-1,[x,y,z]=at(s,t);
  const f=sin(x*3.16+y*1.73+seed),stripe=sin(6.733*y+.417*f+x*.857),light=clip(.382*z+.363*v+.147*f+.073*stripe+.273);
  let hue=cave?mix(hill,b,light*.649):mix(hill,sky,light*.679+.24);
  return [x,y,z,hue]
 });
 if(cave){
  for(let i=0;i<34;i++){
   const x=(R()-.5)*2.962,y=(R()-.5)*3.334,h=.219+.883*R(),w=.211+.311*R();
   const z=.128+.421*R()-.23*x*x;
   g.patch(11,8,(u,v)=>{
    const t=T*u,f=sin(PI*v)**.424;
    const m=.866+.165*sin(5*t+v*2.81);
    return [x+f*w*m*cos(t),y+(2*v-1)*h,z+f*w*sin(t),
     mix(c,mix(b,0x76bbc8,.382),.132+.327*cos(t+.328)+.25*R())]
   });
   if(i%3){
    const size=.017+.041*R();
    const X=x+.109,Y=y+.413,Z=z+.484;
    loose.ball(X,Y,Z,size,.681*size,.813*size,a);
    loose.ball(X,Y,Z-.031,.147,.076,.06,(x,y,z)=>mix(c,b,.46+.29*z),11,6)
   }
  }
 }else{
  for(let i=0;i<32;i++){
   const x=(R()-.5)*2.77,y=1.11*sin(7*x+seed)+.234*sin(i)+.731*(R()-.5);
   const w=.253+.436*R(),h=snow?.673:.322;
   const fog=mix(sky,snow?milk:0xe0ffed,.674);
   const deep=mix(hill,sky,.488+.24*R());
   const z=.421*R()+.096-.19*x*x;
   g.ball(x,y,z,.823*w,w*h,w*.623,(x,y,z)=>mix(deep,fog,clip(.767+.286*y-.162*x-.167*z)),19,12);
  }
  for(let i=0;i<18;i++){
   const x=(i%2?1:-1)*(.29+1.48*R()),y=sin(4.25*x+seed)+.468*(R()-.5);
   const w=.029+.106*R();
   loose.ball(x,y,.706,w*(snow?2.317:1),w*.915,w,snow?a:0xd3f5f8,10,7);
   if(!snow)loose.ball(x-.328*w,y+.368*w,.706+w*.897,w*.133,w*.133,w*.097,salt)
  }
 }
}
function paintwood(g,x,y,z,w,h,c,seed){
 g.box(x,y,z-.112,w,h,.213,c);
 g.patch(22,19,(u,v)=>{
  const grain=sin(u*17.413+seed+.719*sin(7*v+u*21))*.027;
  const k=.916+.051*sin(8.88*u+1.214*v)+.106*v+grain;
  return [x+(u-.5)*w,y+(v-.5)*h,z+.009*sin(PI*u),tint(c,k)]
 })
}
function post({g,loose,a,b,c,seed,R,kind,key}){
 if(kind==='books'){
  for(let i=0;i<7;i++){
   const x=(i-3)*.489,y=.2*sin(i*1.616),z=.091*cos(7.216*i),color=[wood,river,a,0xb65138,0xe3aa57,fern,ink][i];
   g.patch(15,7,(u,v)=>[x-.247*cos(u*PI),y+(v-.5)*4.04,z+.169*sin(u*PI),tint(color,.89+.105*sin(u*PI)+.035*v)]);
   for(const y1 of [-1,-.817,.454,.514,1.23])
    g.patch(13,1,(u,v)=>[x-.243*cos(u*PI),y+y1+.027*v,z+.016+.169*sin(u*PI),tint(oat,.87+.121*sin(u*PI))]);
  }
  for(const h of [-1,1])loose.tube([0,.22,.236],[h*.14,.096,.238],.022,.024,oat);
  return
 }
 const rail=key==='rail'||key==='airfield';
 const vat=kind==='mill';
 const low=mix(c,wood,.361),high=vat?mix(a,wood,.462):a;
 for(let i=0;i<6;i++)paintwood(g,(i-2.5)*.346,0,.223,.348,4.101,mix(low,high,.719+R()*.21),seed+i);
 for(const x of [-1,1]){
  paintwood(g,x*1.014,0,.289,.087,4.108,low,seed);
  g.tube([x*1.076,-2,.019],[x*1.076,2,.061],.062,.063,brass(),12);
  for(let i=0;i<3;i++)g.ball(x*.813,-.934+i*.863,.439,.047,.047,.029,0x9b6b4c)
 }
 for(let j=0;j<2;j++){
  const y=1.61*j-.929;
  g.box(0,y,.294,2.013,.155,.064,mix(low,b,.377));
  g.box(0,y+.082,.323,2.03,.018,.023,oat)
 }
 if(vat){
  const col=mix(c,0x2c4747,.617);
  g.patch(68,6,(u,v)=>{const f=u*T,r=.681+.146*v;return [r*cos(f),r*sin(f),.357+.048*sin(v*PI),tint(col,.931+.174*sin(f))]});
  for(let i=0;i<7;i++){
   const x=.741*cos(i*T/7),y=.741*sin(i*T/7);
   g.tube([0,0,.344],[x,y,.349],.052,.081,low,11);
   loose.ball(x,y,.416,.044,.044,.036,oat)
  }
  g.tube([0,0,.299],[0,0,.517],.205,.103,low,16);
  g.ball(0,0,.518,.087,.086,.041,brass());
  return
 }
 const shade=key==='riverlight'||key==='starcape'?0xf5b550:rail?oat:milk;
 const x=rail?-1.174:.71;
 g.box(x,.79,.454,.63,.073,.449,wood);
 line(g,[x,.79,.583],[x,.376,.593],.024,bark);
 loose.turned(x,.14,.582,[[.012,-.367,c],[.115,-.286,c],[.077,-.234,oat],[.201,-.205,shade],[.215,.073,shade],[.119,.151,oat],
 [.247,.159,c],[.061,.305,wood],[0,.346,wood]],21);
 for(let i of [-1,1])line(loose,[x+i*.115,-.086,.704],[x+i*.116,.292,.712],.012,bark);
 function brass(){return 0xbd8848}
}

function pannier({g,loose,a,b,c,seed}){
 // Under the handle, behind a basket of small loaves on its wooden rail.
 const at=(x,y,d)=>[x*(1.177+y*.096),y,.279-.346*x*x+d];
 g.patch(42,22,(u,v)=>{
  const x=u*2-1,y=3.692*(v-.5);
  return [...at(x,y,0),tint(b,.87-.141*x+.084*sin(54.374*x+seed))]
 });
 for(let j=0;j<30;j++){
  const y=(j-14.5)*.125;
  g.patch(88,6,(u,v)=>{
   const x=u*2-1,t=T*u*9+j*PI;
   const p=.142*(v-.5);
   return [...at(x,y+p,.077+.037*sin(t)+.027*sin(v*PI)),
    mix(mix(wood,b,.438),a,.274+.247*v+.077*sin(t)-.204*x*x)]
  })
 }
 for(let j=0;j<18;j++){
  const x=(j-8.5)/9;
  bend(g,t=>at(x,3.744*(t-.5),.073),10,.033,mix(oat,b,.625),7)
 }
 for(const side of [-1,1]){
  bend(g,u=>at(side,3.81*(u-.5),.109),14,.077,wood);
  bend(g,u=>at((u-.5)*2,.745*side,.146),14,.059,tint(b,.94));
 }
 for(let j=0;j<5;j++){
  const x=(j-2)*.493,y=1.043+.126*sin(j*2.653),z=.321-.132*x*x;
  loose.ball(x,y,z,.326,.341,.283,(u,v,w)=>mix(b,a,clip(.667+.167*v-.311*u+.117*w)),20,16);
  for(const k of [-1,0,1]){
   const stripe=t=>[x+k*.101-.092+.117*t,y+.121+.116*t,z+.258-.083*t-.034*(k*k)];
   bend(loose,stripe,5,.017,milk)
  }
 }
}

// The print rack and the velvet wings pass physically between the
// two viewpoints. Each shift uses the same surface on both sides.
function proof({g,loose,kind,seed,a,b,c}){
 const {mount}=W.breakfast;
 if(kind==='bellows'){
  g.box(0,0,0,2.047,3.635,.107,0x5b312d);
  for(let j=-7;j<=7;j++){
   const x=j*.127;
   g.patch(6,11,(u,v)=>{
    const t=.112*sin(PI*u),y=v*3.547-1.773;
    return [x+.128*(u-.5),y,.054+t,tint(0x724332,.71+t*3.122+.166*(u-.5)+.079*v)]
   })
  }
  for(const d of [-1,1]){
   g.box(d*.999,0,.047,.143,3.647,.344,b);
   g.box(d*1.044,0,.237,.054,3.648,.037,c);
   loose.box(1.001*d,.294,.279,.176,.728,.063,0xba7239);
   for(const q of [-1,1])loose.ball(d,.286+q*.24,.328,.039,.039,.032,a,10,6)
  }
  return
 }
 if(kind==='prints'){
  g.box(0,0,-.064,2.816,3.682,.118,0xe8cba1);
  for(let k=-1;k<=1;k++){
   const x=.497*sin(k*7.13+seed);
   mount(g,W.contactBook.centred((k+1+seed)%2),x,k*1.214,.066,.794);
   loose.tube([x-.561,k*1.214+.514,.297],[x-.511,k*1.214+.722,.299],.063,.064,b,8);
   loose.ball(x-.553,k*1.214+.603,.375,.041,.048,.036,a,10,6)
  }
  return
 }
 const velvet=kind==='velvet';
 const profile=(u,v)=>{
  const x=2.768*u-1.384,t=T*(u*5+.07*sin(v*4.622)),y=3.648*(v-.5);
  return [x,y,.19*cos(t)+.042*cos(t*2),tint(velvet?b:c,.782+.174*cos(t-.817)+.047*cos(2*t)+.151*v)]
 };
 g.patch(66,31,profile);
 for(let d of [-1,1]){
  for(let j=0;j<26;j++)line(g,profile(d===1?0:1,j/26).slice(0,3),profile(d===1?0:1,(j+1)/26).slice(0,3),.037,a)
 }
 if(velvet){
  for(let j=0;j<3;j++){
   const p=i=>[i/26*2.632-1.316,.214*j+.423-.506*sin(i*PI/26),.332];
   for(let i=0;i<26;i++)line(loose,p(i),p(i+1),.026,a)
  }
  loose.turned(.007,-.724,.385,[[.241,0,wood],[.113,.306,a],[.064,.468,oat],[.071,.744,a]],14)
 }else{
  const pin=new Shape;
  W.playhouseBird.star(pin);
  for(let i=-1;i<=1;i++){
   const y=.541-i*i*.714;
   line(g,[i*.754,1.816,.286],[i*.754,y,.286],.013,a);
   W.contactBook.vertical(loose,pin,i*.754,y,.36,i?.427:.686)
  }
 }
}
const farm={prints:proof,velvet:proof,stars:proof,bellows:proof,bread:pannier,books:post,station:post,mill:post,shade:sail,canvas:sail,cloud:stone,sea:stone,cave:stone};
function piece(key,number,ordinal){
 const choice=settings[key];if(!choice)return null;
 const seed=(number*971+ordinal*2617)%571,R=random(73017+seed);
 const [first,next,a,b,c]=choice;
 const kind=ordinal%2?next:first;
 const plan={g:new Shape(),loose:new Shape(),key,kind,a,b,c,seed,R};
 (farm[kind]||branch)(plan);
 plan.sign=ordinal%4<2?-1:1;
 plan.parallax=['canvas','bread','sea','shade','cloud'].includes(kind)?.362:.832;
 plan.span=kind==='books'||kind==='station'?3.101:kind==='mill'?3.403:3.94;
 plan.depth=kind==='station'?2.857:2.638;
 plan.speed=kind==='cloud'?1040:kind==='canvas'||kind==='sea'?922:991;
 return plan
}
function route(p,k){
 const u=.5-.5*cos(k*PI),l=p.sign*p.span;
 const x=l*(1-2*u);
 const w=sin(PI*k)**2;
 const sway=sin(2*PI*k);
 return {x,z:-p.depth-.314*(1-w),tilt:(.433+.523*sin(p.seed))*sway*5,
  drift:.073*sway,y:.123*sway,forward:.636*w,arc:.063*sin(PI*2*u),c:w}
}
const f=43.81;
W.localTurnProfile={piece,route,f};
class Reach extends Bridge{
 constructor(v,s,p){
  super(v,s.region,'turn/'+p.kind);
  try{
   this.p=p;this.opening=seat(v);
   this.core=this.model('沿途 · '+p.kind,p.g);
   this.swing=this.model('风里 · '+p.kind,p.loose);
   this.start=this.reference(v,this.opening);
   this.place(v,this.start,0,true)
  }catch(e){this.dispose();throw e}
 }
 reference(v,A){
  const {cc}=this;
  const Q=v.eye.worldRotation.clone();
  const axis=(x,y,z)=>{
   const b=new cc.Vec3(x,y,z);cc.Vec3.transformQuat(b,b,Q);return [b.x,b.y,b.z]
  };
  const X=axis(1,0,0),Y=axis(0,1,0),Z=axis(0,0,1);
  this.root.setRotation(Q);
  return {A,at:(v,x,y,z)=>v.map((d,i)=>d+x*X[i]+y*Y[i]+z*Z[i])}
 }
 place(v,{A,at},k,from){
  const p=this.p,m=route(p,k),field=A.fov+(f-A.fov)*m.c;
  const follow=p.kind==='cloud'?.11:.041;
  const dx=((from?1:-1)*p.sign*p.span-m.x)*p.parallax;
  const y=.166*m.c+m.arc,dz=m.forward;
  const eye=at(A.eye,dx,y,-dz);
  const aim=at(A.focus,dx*(1-follow),y*1.072,-dz);
  // At the crossing point the axis is parallel on both sides, including
  // forecourt closeups whose original eye was not on the map orbit.
  const target=aim.map((a,j)=>a+(eye[j]+A.focus[j]-A.eye[j]-a)*m.c);
  shoot(v,eye,target,field);
  this.root.setPosition(...at(eye,m.x,m.y,m.z));
  this.core.setRotationFromEuler(0,m.tilt*.341,m.tilt);
  this.swing.setRotationFromEuler(m.tilt*.131,m.tilt*.341,m.tilt*1.347);
  this.swing.setPosition(m.drift,.65*m.drift,.013);
  this.root.active=k>.013&&k<.989;
  this.where=k
 }
 async depart(v){
  await this.move(v,'around',this.p.speed*.5,u=>this.place(v,this.start,u*.5,true))
 }
 async arrive(v){
  const r=this.reference(v,seat(v));
  await this.move(v,'next',this.p.speed*.5,u=>this.place(v,r,.5+.5*u,false));
  v.setLens(0)
 }
 note(){return {...super.note(),k:this.where}}
}

// Look along the counter towards the warm peel while its end pivots
// from the last scoring stroke onto the guide for the next tray.
class SecondBatch extends Bridge{
 constructor(v){
  super(v,v.key,'counter/roll');
  this.opening=seat(v);
  this.pivot=[-.939,1.28,-5.48];
  this.close=[-.242,3.672,8.544]
 }
 point(v,A,x){
  const q=smooth(x),blend=(p,r)=>p.map((a,i)=>a+(r[i]-a)*q);
  const tray=v.art.summer;
  tray.transfer=this.leg==='serve'?smooth(x):1;
  shoot(v,blend(A.eye,this.close),blend(A.focus,this.pivot),A.fov+(40.391-A.fov)*q)
 }
 async depart(v){
  await this.move(v,'serve',539,u=>this.point(v,this.opening,u))
 }
 async arrive(v){
  const end=seat(v);
  await this.move(v,'receive',397,u=>this.point(v,end,1-u));
  v.setLens(0)
 }
 note(){return {...super.note(),shovel:this.view?.art.summer?.transfer}}
}
// Same mooring, same body of water. The board changes while the actual
// boat / spring and its camera, animated surface and light field stay put.
// The little seed sack is still on its deck (or islet) after the pivot.
function junction(key,k){
 const lock=key==='boatlift';
 const [eye,focus,fov,ms,leg]= (key==='bambooyard'?[
  [[-1.771,3.379,-3.029],[.191,1.685,-8.949],43.514,1356,'mark-the-selvedge'],
  [[2.228,3.461,-3.296],[.376,1.041,-7.264],44.2,1436,'pick-a-rib'],
  [[1.164,2.13,-3.184],[-.34,2.373,-8.913],45.899,1617,'wake-the-runner'],
  [[-1.562,2.526,-3.248],[-.357,1.123,-6.543],42.61,1726,'thread-a-bow']
 ]:key==='elephantbend'?[
  [[1.527,3.818,-2.817],[-.497,.931,-12.617],43.72,1401,'a-ripple-on-the-water'],
  [[-1.947,3.979,-3.042],[1.432,.911,-11.898],43.219,1623,'mud-on-your-toes'],
  [[.485,2.987,-3.417],[-1.383,1.349,-10.411],45.036,1578,'raise-the-water'],
  [[1.382,2.754,-3.692],[.199,.773,-6.461],43.814,1804,'draw-our-leaves-close']
 ]:key==='beegarden'?[
  [[-2.474,3.641,-3.151],[.768,1.684,-9.547],44.724,1392,'wings-in-line'],
  [[2.269,3.094,-3.387],[.481,1.983,-9.527],42.17,1421,'wipe-the-resin'],
  [[-2.63,4.631,-3.117],[.419,1.615,-9.681],42.17,1557,'under-the-eaves'],
  [[-.911,2.656,-3.581],[-1.513,.941,-6.716],43.482,1672,'borrow-the-seal']
 ]:key==='dyebrook'?[
  [[2.144,3.396,-2.483],[-1.671,1.317,-7.814],42.409,1291,'drop-the-fold'],
  [[-2.334,3.376,-3.392],[-.377,1.198,-8.257],42.731,1476,'turn-the-indigo'],
  [[.847,2.879,-2.894],[.57,2.273,-9.731],44.267,1548,'among-the-flowers'],
  [[.514,2.821,-3.121],[-1.421,1.027,-6.664],43.812,1678,'cross-the-warp']
 ]:key==='flowerclock'?[
  [[-2.15,4.081,-.813],[.03,1.176,-7.728],42.523,1324,'one-more-bud'],
  [[2.04,3.29,-.19],[.99,.68,-5.437],38.354,1366,'dew-before-noon'],
  [[-3.21,5.532,2.139],[.975,1.12,-9.53],43.126,1601,'water-and-flowers'],
  [[1.51,4.972,-2.644],[2.825,2.09,-7.12],41.462,1814,'stamp-the-letter']
 ]:key==='firclock'?[
  [[2.139,2.937,-1.341],[.486,1.012,-6.46],45.09,1247,'under-the-ledge'],
  [[-2.331,1.878,-1.636],[-1.114,.827,-6.274],41.12,1379,'pull-the-rope'],
  [[-.376,1.864,-.992],[-.149,1.473,-7.12],39.521,1472,'the-third-window'],
  [[-.737,2.137,-.982],[-1.663,1.19,-6.71],42.245,1797,'save-the-cone']
 ]:lock?[
  [[-4.911,6.759,6.683],[.261,1.933,-13.374],39.44,1077,'watch-the-wheel'],
  [[4.422,3.739,.915],[3.052,1.198,-11.476],38.437,1221,'reset-the-locks'],
  [[-4.89,4.513,4.226],[-.285,.421,-7.541],42.19,1254,'under-the-sails'],
  [[3.784,3.149,-.918],[.078,.187,-6.69],37.622,1836,'stow-the-seed']
 ]:[
  [[-3.466,6.184,2.93],[-.624,1.243,-12.774],38.608,1316,'through-the-falls'],
  [[-4.532,4.026,-.511],[-1.173,.722,-7.883],40.228,1331,'dew-on-a-leaf'],
  [[2.237,4.734,-1.122],[1.079,.758,-7.372],40.164,1490,'three-corks'],
  [[2.617,3.298,-3.188],[1.188,.981,-7.214],41.014,1512,'by-the-water']
 ])[k];
 return {eye,focus,fov,ms,leg}
}
class Waterside extends Bridge{
 constructor(v,to){
  const s=v.art.summer,p=junction(v.key,s.k);
  super(v,v.key,p.leg);
  this.stay=true;this.shot=p;this.next=to;this.land=v.root;this.step=s.k;
  this.previous=seat(v)
 }
 sight(v,a,b,u){
  const t=smooth(u),mix=(l,r)=>l+(r-l)*t;
  const at=(p,q)=>p.map((n,i)=>mix(n,q[i]));
  const eye=at(a.eye,b.eye);
  eye[1]+=1.036*sin(PI*t);
  shoot(v,eye,at(a.focus,b.focus),mix(a.fov,b.fov))
 }
 async depart(v){
  const s=v.art.summer,p=this.shot;
  let cue=false;
  await this.move(v,'tend',p.ms,t=>{
   this.sight(v,this.previous,p,t);
   s.handover=smooth(clip((t-.382)/.614));
   if(!cue&&t>.627&&!this.fast){
    cue=true;window.__windHost?.sceneAccent?.(v.key,s.springsteps?.166:-.27)
   }
  })
 }
 async arrive(v,rack){
  const p=this.shot,s=v.art.summer;
  v.turnAtBank(this.next);
  const end=seat(v);
  if(!this.fast){
   if(s.boatlift&&s.k===3)s.whistle=v.clock;
   if(s.springsteps&&s.k===2)s.source(W.springRock.bowls[0],s.beckon[0],s.beckon[2],v.clock)
  }
  let line=v.lineUp?.(this.next),work=false;
  try{
   await this.move(v,'downstream',Math.ceil(.681*p.ms),t=>{
    this.sight(v,p,end,t);
    if(this.fast||t>.96)return;
    // Do not build a goal and an obstacle together. Leave the first
    // return frame free for the deck reset and camera change.
    if(t<.052)return;
    if(rack&&(!line||work)){
     if(rack.next().done)rack=null;
     work=false
    }else if(line){
     if(line.next().done)line=null;
     work=true
    }
   })
  }finally{line?.return?.();rack?.return?.()}
  v.setLens(0)
 }
 note(){
  const s=this.view?.art.summer;
  return {...super.note(),sameRoot:this.land===this.view?.root,slot:s?.k,
   seed:this.step===3,handed:s?.handover,time:this.view?.clock}
 }
}
W.waterRoute={junction};
W.roundTheBend=(v,s)=>{
 if(v.key===s.region&&(s.region==='boatlift'||s.region==='springsteps'||s.region==='flowerclock'||s.region==='firclock'||s.region==='beegarden'||s.region==='dyebrook'||s.region==='bambooyard'||s.region==='elephantbend')&&s.ordinal===v.art.summer.k+2)
  return new Waterside(v,s);
 if(s.region==='bakehouse'&&v.key===s.region)return new SecondBatch(v);
 if(v.key!==s.region)return null;
 const p=piece(s.region,s.number,s.ordinal);
 return p?new Reach(v,s,p):null
};
})(window.WindSpace);
