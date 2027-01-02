/* The working tables share a hand-operated prop and a flexible receiver.
 * A moving piece has priority over any sound from the coasting prop. */
(function(W){
'use strict';
const {PI,cos,sin,pow,abs,max,min}=Math,T=PI*2;
const {Shape,tint,mix,clip,smooth}=W;
const shelter=site=>site==='bambooyard'||site==='elephantbend';
const wax=site=>site==='beegarden'||site==='dyebrook';
const clocks=site=>site==='flowerclock'||site==='firclock';
const nursery=site=>site==='boatlift'||site==='springsteps';
const paperStage=site=>site==='darkroom'||site==='playhouse';
W.atDesk=site=>shelter(site)||wax(site)||clocks(site)||nursery(site)||paperStage(site)||site==='kilnyard'||site==='starcape'||morningSite(site)||alpine(site);
// Keep the two-lane variant keyed to the original route. A lone second
// parcel after the first dock is not a new one-route mission.
function cargoRole(site,count,second=false){
 if(shelter(site)||wax(site))return second?'deliveriesMate':null;
 if(paperStage(site))return second?'deliveriesPaper':null;
 if(site==='flowerclock')return second||count===1?'deliveriesLetter':null;
 if(count!==1)return null;
 return nursery(site)?'deliveriesSeeds':site==='starcape'?'deliveriesScope':site==='bakehouse'?'deliveriesLoaf':alpine(site)?'deliveriesFlowers':null
}
W.cargoRole=cargoRole;
W.dispatchFigure=(k,v,frame)=>{
 if(k!=='deliveries')return k;
 const lanes=v?.postRoutes,board=frame?.after||v?.board;
 const n=v?.initialGoals?.deliveries??lanes?.length??(v?.postRoute?.length?1:0);
 const second=lanes?.length===2&&Array.isArray(board)&&
    !lanes[0].some(i=>board[i]?.post==='cart')&&lanes[1].some(i=>board[i]?.post==='cart');
 return cargoRole(v?.region,n,second)??k
};
function mount(g,m,x,y,z,r,turn=0,up=r){
 const start=g.positions.length/3,a=cos(turn),b=sin(turn),p=m.positions;
 for(let i=0;i<p.length;i+=3)g.positions.push(x+r*(p[i]*a+p[i+2]*b),y+up*p[i+1],z+r*(p[i+2]*a-p[i]*b));
 for(const c of m.colors)g.colors.push(c);
 for(const i of m.indices)g.indices.push(start+i)
}
function grain(g,a,b,r,c,n=7){g.tube(a,b,r,r,c,n)}
function fire(g,x,h,z,r){
 // A tapered, split tongue with a smaller pale core. Keep its silhouette
 // beside the target when the counter is viewed from nearly overhead.
 for(let i=0;i<3;i++){
  const c=i===2?0xffd037:0xc63319,b=i===1?.62:i===2?.536:.89;
  g.patch(15,18,(u,v)=>{
   const a=T*u,w=pow(sin(PI*v),.59)*(.446-.382*v)*(i===1?.628:i===2?.657:1);
   const f=i===1?.206+.092*v:i===2?.084-.027*v:-.036+.17*v-.096*sin(4.61*v);
   const d=(i===2?.394:.208)-v*b;
   return [x+r*(w*cos(a)+f),h+r*((i===2?.337:.218)+w*.442*sin(a)+.122*v),
    z+r*d,mix(c,i===2?0xfff3a1:0xfa5e25,.263+.523*v-.183*cos(a))]
  })
 }
}
const alpine=k=>k==='cloudrail'||k==='steamer';
function stationMark(key,site,held){
 const g=new Shape,station=site==='cloudrail';
 const brass=0xf1b04d,linen=0xffefcf,blue=0x285d6b;
 const vec=(x,z,r,a,y)=>[x+r*cos(a),y,z+r*sin(a)];
 if(key==='moss'||key==='mist'){
  if(station){
   const leaf=(x,z,r,f,a,b)=>{
    g.patch(13,5,(u,v)=>{
     const p=(u-.476)*1.862*r,q=(v*2-1)*sin(PI*pow(u,.947))*.622*r;
     const h=held?.145+.188*u+.083*cos(PI*u):.023;
     return [x+p*cos(f)-q*sin(f),h+.023*sin(PI*v)+.028*pow(2*u-1,2),z+p*sin(f)+q*cos(f),mix(a,b,.7*v+.28*u)]
    });
    const pos=d=>vec(x,z,d*r,f,held?.23+.059*d:.047+.024*d*d);
    g.tube(pos(-1.23),pos(.751),held?.022:.014,.007,0x965325,6)
   };
   if(held)leaf(0,0,.472,-.674,0xcf6c24,0xf6be39);
   else{
    g.patch(15,2,(u,v)=>[...vec(0,0,.481*v,T*u,.017),v?0xc08239:0xf3b850]);
    for(let j=0;j<3;j++){
     const a=.412+T*j/3;
     leaf(.364*cos(a),.364*sin(a),.283,a+1.181,j===2?0xb95228:0xd37c1f,j===2?0xf59937:0xffcc3d)
    }
   }
  }else{
   const bead=(x,z,r,h)=>{
    g.turned(x,0,z,[[.01,.021,0x35818c],[r*.89,.022,0x2f8d9e],[r,h*.35+.022,0x6ecdcf],
     [r*.668,h*.81+.022,0x71cdd1],[r*.223,h*.967+.022,0xb1e8db],[0,h+.022,0xc9e8dd]],15);
    g.ball(x-r*.29,h*.891+.03,z+r*.24,r*.223,h*.079,r*.206,0xfff8df,8,4)
   };
   if(held)bead(0,0,.354,.546);
   else{
    g.patch(26,2,(u,v)=>[...vec(0,0,(.456+.031*cos(T*3*u))*v,T*u,.014),v?0x428796:0xa6e6da]);
    bead(-.347,.285,.149,.089);bead(.32,-.273,.176,.069);bead(.153,-.401,.062,.05)
   }
  }
  return g
 }
 const arm=(x,z,s)=>{
  const a=station?-.288:0,c=station?0xcb5238:blue;
  g.turned(x,0,z,[[s*.142,.023,blue],[s*.089,.123*s,blue],[s*.056,.431*s,blue],
   [s*.104,.465*s,brass],[s*.064,.506*s,linen],[0,.519*s,linen]],10);
  if(station){
   for(const [d,l,hue] of [[.092,.526,c],[.226,.082,linen]]){
    g.box(x+cos(a)*s*d,.384*s,z-sin(a)*s*d,s*l,.161*s,.083*s,hue,a)
   }
   g.ball(x,.388*s,z+.071*s,.061*s,.061*s,.042*s,brass,8,6)
  }else{
   g.turned(x,0,z,[[s*.179,.089*s,blue],[s*.176,.16*s,brass],[s*.157,.24*s,0xffab34],
    [s*.147,.417*s,0xffef91],[s*.191,.424*s,blue],[s*.217,.47*s,blue],[0,.607*s,0x5e9690]],12)
  }
 };
 if(held)arm(station?-.09:0,0,1.196);
 else{
  arm(-.362,-.32,.662);
  for(let j=0;j<4;j++)g.patch(9,1,(u,v)=>{
   const a=j*T/4+.167+1.119*u;
   return [...vec(0,0,.452-.068*v*sin(PI*u),a,.046),v?brass:station?0xbd4b30:blue]
  })
 }
 return g
}
const morningSite=site=>site==='bakehouse'||site==='flowercart';
// Whole loaves go on the board first. The basket appears on both sides
// of the cut to the sea road. Each stem has its own contact with paper.
function dispatch(site,single){
 const g=new Shape(),{mount,basket,bread,flower,spray}=W.breakfast;
 if(site==='bakehouse'){
  if(single){
   const p=new Shape;
   W.breakfast.slab(g,0,0,.032,.742,.12,.628,.125,0x5c8980,0x82bfb1,0x483633);
   bread(p,0,0,0,.418,.236,.281,0xf5ad4a,0x7e3421,0xffdd97);
   mount(g,p,0,.12,0,1,-.441)
  }else{
   basket(g,0,0,0,.418,0xab5a32,0x72402b,0xfbcb76);
   for(let j=-1;j<=1;j++)bread(g,j*.189,.176,.027,.125,.144,.256,0xffbf55,0xb1642d,0xffefac,-.343+j*.233,j);
   g.ball(-.193,.18,.265,.112,.079,.051,0x287c70,10,6)
  }
 }else{
  g.patch(16,4,(u,v)=>{
   const t=(u-.5)*2.336,r=.089+.652*v;
   return [r*sin(t)*.582,.09+.084*sin(PI*u),.328-r*cos(t),tint(0xffda9c,.834+.17*u)]
  });
  for(const j of [-1,0,1]){
   const x=.196*j,z=-.231+.099*abs(j),y=.289-.042*abs(j);
   grain(g,[.017*j,.059,.417],[x,y,z],.023,0x468661,6);
   spray(g,.082*j,.144,.037,.32,-PI*.5+j*1.18,.118,0x6ca943);
   flower(g,x,y,z,.183,j===0?0xfff4cd:j===1?0xcd463a:0x526db5,0xffbd3f,.062,.338,6)
  }
  for(const j of [-1,1])g.ball(j*.094,.208,.159,.099,.055,.08,0x258e8d,9,6);
  g.ball(0,.234,.165,.061,.056,.063,0xffdc79,9,6);
  g.ball(0,.052,.143,.081,.052,.092,0x597545,8,5)
 }
 return g
}
function marking(key,site,held){
 const flour=site==='bakehouse',g=new Shape(),{flower,spray}=W.breakfast;
 if(key==='moss'||key==='mist'){
  const lip=flour?0xd39b72:0x9b632d,body=flour?0xfff3e1:0xffca48;
  if(held){
   g.ball(0,.074,.173,.446,.089,.172,lip,18,7);
   // Rounded base, high centre and a few grains. The silhouette stays
   // distinct from an egg even at the true size of a two-digit target.
   g.patch(25,9,(u,v)=>{
    const a=u*T,r=.426*(1-v)*(.961+.069*cos(5*a));
    return [r*cos(a)-.078*v,.148+.452*v+r*.248*sin(a),.171-.523*v+r*.449*sin(a),
     tint(body,.93+.08*v-.158*cos(a)*(1-v)-.15*sin(a))]
   });
   for(let i=0;i<3;i++)g.ball(.241+.067*i,.166,-.14-.114*(i%2),.052,.054,.055,body,8,5)
  }else{
   g.patch(48,8,(u,v)=>{
    const a=T*u,r=.512*(.992+.034*sin(5*a)+.03*cos(9*a))*(1-v);
    return [r*cos(a),.008+.031*(1-(1-v)**2),r*sin(a),mix(flour?0xac7142:lip,body,smooth(v*(flour?3.94:4.82)))]
   });
   for(let i=0;i<14;i++){
    const a=i*2.4,r=.412+.039*sin(5*a);
    g.ball(r*cos(a),.029,r*sin(a),.048,.026,.046,body,6,4)
   }
  }
 }else{
  const bud=(x,h,z,r)=>{
   for(const j of [-1,1]){
    spray(g,x,h+.024,z+.16*r,.289*r,j>0?.27:2.85,.437,0x5da34b)
   }
   flower(g,x,h+.103*r,z,.324*r,0xf79a9b,0xffda5e,.197,.227)
  };
  if(held){
   if(flour)fire(g,-.037,.03,.069,.881);
   else bud(0,.036,-.042,1.25)
  }else{
   for(const j of [-1,1]){
    if(flour)fire(g,j*.306,.048,j*.331,.49);
    else bud(j*.325,.021,j*.333,.561)
   }
   for(let j=0;j<4;j++)g.patch(12,1,(u,v)=>{
    const a=j*PI*.5+.231+u*1.089,r=.471-.041*v*sin(PI*u);
    return [r*cos(a),.048,r*sin(a),v?0xffec9f:flour?0xaf442e:0x5c8746]
   })
  }
 }
 return g
}
// Low, open inlays leave the piece's main silhouette readable.
function inlay(site,key,held){
 const g=new Shape,plant=site==='flowerclock';
 if(key==='mist'||key==='moss'){
  if(plant)return W.beadDew(held);
  // Curled shavings. Sawdust stays in the corners of the felt.
  for(let j=0;j<(held?4:7);j++){
   const a=T*j/(held?4:7)+.317,rad=held?.15:.37;
   const x=rad*cos(a),z=rad*sin(a);
   g.patch(12,3,(u,v)=>{
    const b=u*PI*1.817-1.65;
    const r=.086+.058*u,h=r*sin(b);
    return [x+.12*cos(a)*(v-.5)-cos(b)*r*sin(a),.094+.611*h,
     z+.12*sin(a)*(v-.5)+cos(b)*r*cos(a),mix(0xbe6630,0xffdd90,v*.54+.43*u)]
   })
  }
  return g
 }
 const y=held?.163:.041,r=held?.341:.441;
 if(plant){
  for(let j=0;j<8;j++){
   const a=j*PI*.25+.11;
   g.ball(r*cos(a),y,r*sin(a),.111,.052,.107,j%2?0xfff6c3:0xffbb35,8,5)
  }
  if(held)g.ball(0,y,0,.238,.103,.244,0xdc5c37,12,7)
 }else{
  for(let d of [-1,1]){
   g.box(d*r,y,0,.101,.104,.822,0x914429);g.box(0,y,r*d,.861,.097,.101,0xedab55);
   g.ball(r*d,y+.05,-r,.074,.053,.071,0xffeaa9,9,5);
   if(held)g.box(d*.163,y-.032,0,.279,.086,.532,0x317468)
  }
  if(held)g.ball(.006,y+.061,.036,.096,.061,.098,0xffc74e,10,5)
 }
 return g
}
W.deskMark=(key,site,held=false)=>{
 if(shelter(site))return W.shelterTable.mark(key,site,held);
 if(wax(site))return W.loomBank.mark(key,site,held);
 if(clocks(site))return inlay(site,key,held);
 if(nursery(site))return W.nursery.mark(site,key,held);
 if(paperStage(site))return W.paperMarks.mark(site,key,held);
 if(alpine(site))return stationMark(key,site,held);
 if(morningSite(site))return marking(key,site,held);
 const kiln=site==='kilnyard',g=new Shape();
 if(key==='moss'||key==='mist'){
  if(!kiln)return W.beadDew(held);
  // The clay wash lies on the work face, with a wet, uneven rim.
  const r=held?.399:.471;
  g.patch(38,8,(u,v)=>{
   const a=T*u,d=r*v*(1+.045*cos(5*a+.53)+.049*sin(3*a));
   return [d*cos(a),(held?.144:.036)*(1-v*v)+.007,d*sin(a)*(held?.804:1),
    mix(0x793734,0xd78857,clip(.82-v*.62+.12*sin(2*a)))]
  });
  for(let i=0;i<3;i++){
   const a=i*2.22-1.737;
   g.patch(13,1,(u,v)=>{
    const q=a+u*.998,d=r*(.842-.097*v*sin(PI*u));
    return [d*cos(q),held?.103:.032,d*sin(q)*(held?.804:1),0xffc384]
   })
  }
  if(held)g.ball(.184,.159,-.083,.138,.154,.113,0xd78756,12,7)
 }else if(key.startsWith('beacon')){
  if(held){
   if(kiln){
    fire(g,-.04,.028,.106,.826)
   }else{
    mount(g,W.gem(3,null,'starcape'),0,.094,.015,.963,.35);
    g.ball(-.27,.23,-.24,.059,.046,.058,0xffebb5,9,5)
   }
  }else{
   const core=kiln?0xff8035:0xfce27c,light=kiln?0xffebb6:0xfffae4;
   for(const sign of [-1,1]){
    const x=sign*.344,z=sign*.324;
    g.ball(x,.042,z,.137,.043,.146,kiln?0x9b462f:0x6a8294,13,6);
    if(kiln)fire(g,x,.067,z+.085,.495);
    else mount(g,W.gem(3,null,'starcape'),x,.068,z,.434,.106,.266)
   }
   for(let j=0;j<4;j++)g.patch(15,1,(u,v)=>{
    const a=PI*.5*j+.25+1.093*u,r=.472-.048*v*sin(PI*u);
    return [r*cos(a),.028,r*sin(a),v?light:core]
   })
  }
 }
 return g
};
W.deskDispatch=(site,scope=false)=>{
 if(shelter(site))return W.shelterTable.dispatch(site,scope);
 if(wax(site))return W.loomBank.dispatch(site,scope);
 if(site==='flowerclock')return W.hourMail.packet(scope?1:0);
 if(site==='firclock')return W.woodBird.travellingCone();
 if(nursery(site))return W.nursery.load(scope);
 if(paperStage(site))return W.studioPaper.small(scope?1:0);
 if(alpine(site)){
  const g=new Shape,small=site==='cloudrail'?(scope?.658:.858):(scope?.657:.864);
  mount(g,W.bridgeCargo(scope),0,0,0,small);return g
 }
 if(morningSite(site))return dispatch(site,scope);
 const g=new Shape(),kiln=site==='kilnyard';
 if(kiln){
  // Blue-and-white bowl on its small timber carrier. Its two handles
  // extend beyond the rim of a regular celadon match piece.
  const blue=0x35668a;
  g.box(0,.046,0,.738,.092,.589,0x87482d);
  g.box(0,.087,0,.831,.063,.55,0xc07e4e);
  for(const m of [-1,1]){
   g.box(m*.372,.154,0,.083,.123,.544,0xe5b975);
   g.ball(m*.376,.218,.019,.083,.039,.112,0x864532,9,5)
  }
  g.turned(0,.115,0,[[.119,0,blue],[.137,.033,0xffeabe],[.208,.065,blue],[.296,.14,0xffffda],
   [.32,.226,0xfff7d8],[.33,.264,blue],[.309,.277,0xa1c8cc],[.283,.239,0x80b0b9],[.206,.111,0xf6e7c3],[0,.091,0xfff7de]],26);
  for(let i=0;i<5;i++)g.ball(.091*cos(i*T/5),.262,.091*sin(i*T/5),.053,.036,.063,blue,9,5)
 }else if(scope){
  g.box(0,.041,0,.6,.081,.563,0x596b7f,.73);g.box(.012,.118,.04,.552,.083,.531,0xd1a05c,.73);
  const a=[-.259,.213,.229],b=[.217,.342,-.253],f=[.233,.361,-.27];
  g.tube(a,b,.116,.198,0x376780,16);grain(g,b,f,.226,0xffd693,18);
  g.ball(...f,.114,.126,.113,0x98ede4,11,6);
  g.ball(...a,.108,.097,.113,0xffc26d,10,6)
 }else{
  const x=.396,z=.273;
  g.box(0,.105,0,x*2,.173,z*2,0xeac185);
  g.panel([-x,.192,-z],[x,.192,-z],[x,.192,z],[-x,.192,z],0xffe8bc,0xe9c38a);
  const t=(a,b,c,d)=>{let p=g.v(...a,d);g.v(...b,d);g.v(...c,d);g.indices.push(p,p+1,p+2)};
  t([-x,.202,-z],[x,.202,-z],[0,.207,.184],0x975742);
  t([-x,.213,-z],[x,.213,-z],[0,.218,.133],0xfff6d7);
  g.ball(0,.236,.061,.146,.042,.143,0x393e68,14,6);
  mount(g,W.gem(3,null,site),0,.269,.066,.313,.17,.185)
 }
 return g
};
W.deskBox=site=>{
 if(shelter(site))return W.shelterTable.crate(site,false);
 if(wax(site))return W.loomBank.crate(site,false);
 if(site==='flowerclock')return W.nursery.crate('springsteps');
 if(site==='firclock'){
  const g=new Shape;
  W.breakfast.slab(g,0,0,0,.821,.328,.809,.083,0x7f3f23,0xbc7540,0x724029,.031,4);
  for(let d of [-1,1]){
   g.box(d*.303,.326,0,.073,.065,.819,0x774233);
   g.box(0,.319,d*.373,.831,.067,.069,0xffcd74)
  }
  g.ball(0,.349,.218,.083,.04,.067,0xffe491,8,5);return g
 }
 if(nursery(site))return W.nursery.crate(site);
 if(paperStage(site))return W.paperMarks.box(site==='playhouse');
 const g=new Shape();
 if(alpine(site)){
  const wood=site==='cloudrail'?0x995335:0x28656d;
  g.turned(0,0,0,[[.278,0,wood],[.302,.061,wood],[.143,.094,0xf4bb52],[.126,.279,wood],
   [.244,.296,0xffdfa1],[.241,.389,wood],[.101,.422,0xf2a946],[0,.423,0xffe693]],15);
  return g
 }
 if(morningSite(site)){
  if(site==='bakehouse')W.breakfast.basket(g,0,0,0,.426,0xad6a3a,0x714131,0xffc758,false);
  else{
   g.turned(0,0,0,[[.186,0,0x275969],[.336,.208,0x358c81],[.308,.394,0x7ec1a8],[.244,.432,0x94d2b5],[.233,.392,0x397b73],[0,.166,0x214b51]],18);
   g.turned(0,0,0,[[.33,.241,0xf9e1a9],[.323,.288,0xffca5b]],18)
  }
  return g
 }
 if(site==='kilnyard'){
  g.box(0,.083,0,.679,.143,.574,0x9d5633);
  for(let a of [-1,1]){
   g.box(a*.322,.169,0,.069,.281,.59,0xac6439);
   g.box(0,.162,a*.251,.621,.233,.064,0xeaaf62)
  }
  g.box(0,.22,0,.541,.059,.427,0x653b32);
  g.box(0,.264,.258,.112,.089,.085,0x614538)
 }else{
  g.turned(0,0,0,[[.276,0,0x46718a],[.349,.131,0x82caca],[.338,.181,0xf8d070],[.295,.184,0x25415c],[0,.175,0x345e74]],18);
  mount(g,W.gem(3,null,site),0,.184,.008,.664,.23,.493)
 }
 return g
};
W.deskTrack=(site,cells,list,lane=0)=>{
 if(shelter(site))return W.shelterTable.track(site,cells,list,lane);
 if(wax(site))return W.loomBank.track(site,cells,list,lane);
 const g=new Shape(),kiln=site==='kilnyard';
 const ground=site==='bakehouse'?(lane?0xab4c33:0x37716b):site==='flowercart'?(lane?0x316c77:0xb13c36):kiln?(lane?0x974e39:0x3c7461):(lane?0xb78c5f:0x60abb2);
 for(let j=1;j<list.length;j++){
  const [x,y,z]=cells[list[j-1]],[X,Y,Z]=cells[list[j]];
  const dx=X-x,dz=Z-z,p=(u,v,h)=>[x+u*dx+v*dz,y+h,z+u*dz-v*dx];
  if(clocks(site)){
   const colour=lane?0xb54c25:site==='flowerclock'?0x1d6556:0x673134;
   const light=lane?0xffbc52:0xffeac2;
   if(site==='flowerclock'){
    g.tube(p(0,0,.044),p(1,0,.044),.027,.028,colour,8);
    for(const d of [-1,1]){
     g.patch(6,3,(u,v)=>{
      const w=sin(u*PI);
      return [...p(.658-.334*u,d*(.166*u+.14*(v-.5)*w),.043+.023*w),mix(colour,light,v**4)]
     })
    }
   }else{
    const rope=lane?0xc37e3a:0xa46742,glint=lane?0xffcb66:0xf3d4a1;
    for(let i=0;i<2;i++){
     g.patch(16,6,(u,v)=>{
      const a=T*u,b=T*v;
      return [...p(.25+i*.5+(.27+.03*cos(b))*cos(a),(.086+.027*cos(b))*sin(a),.046+.026*sin(b)),
       mix(rope,glint,.464+.293*sin(b)-.192*cos(a))]
     })
    }
   }
   for(let d of [-1,1])g.tube(p(.398,.116*d,.088),p(.556,0,.084),.023,.019,colour,7);
   if(j===list.length-1)g.turned(...p(1,.041,.017),[[0,.006,colour],[.16,0,colour],[.152,.066,light],[.106,.063,colour],[0,.059,colour]],14);
   continue
  }
  if(nursery(site)){
   const lift=site==='boatlift',colour=lane?0xa54926:0x1a5d65,light=lane?0xffdc83:0xa3e1da;
   if(lift){
    // Mooring rope with two strands crossing at the pickup.
    for(const d of [-1,1])g.patch(26,6,(u,v)=>{
     const a=T*v,b=smooth(u)*T*2;
     return [...p(u,d*.024*cos(b)+.019*cos(a),.039+d*.016*sin(b)+.017*sin(a)),d>0?colour:light]
    })
   }else{
    // A curved train of pebbles just breaking through the shallow water.
    for(let i=0;i<4;i++){
     const w=.047+.008*i,u=.084+.252*i;
     g.ball(...p(u,.057*sin(u*T),.021),w,.027,w,colour,9,5);
     g.ball(...p(u,.057*sin(u*T),.046),w*.622,.013,w*.647,light,8,4)
    }
   }
   for(const d of [-1,1])g.tube(p(.378,.121*d,.062),p(.546,0,.062),.025,.023,colour,7);
   if(j===list.length-1){
    const end=p(1,.086,.032);g.turned(...end,[[.148,0,colour],[.146,.067,light],[.124,.081,colour],[0,.079,colour]],15)
   }
   continue
  }
  if(paperStage(site)){
   const sound=site==='playhouse',ink=lane?0xb04c37:0x216875;
   if(sound){
    g.tube(p(0,0,.029),p(1,0,.029),.028,.028,ink,8);
    for(const d of [-1,1])g.tube(p(.357,.098*d,.029),p(.568,0,.029),.022,.022,ink,6)
   }else{
    for(let i=0;i<4;i++)g.tube(p(i*.25,.0,.029),p(i*.25+.162,0,.029),.023,.023,ink,6);
    g.ball(...p(1,0,.029),.066,.029,.063,ink,10,5)
   }
  }else if(alpine(site)){
   const rail=site==='cloudrail',shade=lane?(rail?0xb05e38:0x9f5031):0x387171;
   if(rail){
    for(const sign of [-1,1])g.tube(p(0,.062*sign,.016),p(1,.062*sign,.016),.017,.017,shade,5);
    for(let i=0;i<4;i++)g.tube(p(.125+.25*i,.091,.009),p(.125+.25*i,-.091,.009),.014,.014,shade,5)
   }else{
    g.tube(p(0,0,.022),p(1,0,.022),.044,.044,shade,8);
    for(let i=0;i<5;i++)g.tube(p(i*.2+.027,-.036,.039),p(i*.2+.094,.036,.039),.014,.014,0xffdaa1,5)
   }
   g.ball(...p(1,0,.023),.067,.032,.067,shade,8,3)
  }else if(morningSite(site)){
   // Narrow, woven ribbon on the cart. Flour pushed to either side
   // of a rounded runner on the breadboard.
   if(site==='flowercart'){
    g.patch(9,4,(u,v)=>[...p(u,.121*(v-.5),.016+.014*sin(PI*v)),tint(ground,.803+.284*sin(PI*v)+.083*cos(T*u))]);
    g.ball(...p(1,0,.021),.063,.011,.063,ground,7,3)
   }else{
    g.patch(7,6,(u,v)=>[...p(u,.163*(v-.5),.009+.011*abs(v-.5)),mix(ground,0xffebbd,abs(v-.5)**4*14)]);
    g.ball(...p(1,0,.013),.083,.011,.083,ground,7,3)
   }
  }else if(kiln){
   // Slip-pressed guides with twin raised ridges.
   for(const b of [-1,1])g.patch(10,2,(u,v)=>{
    const a=sin(PI*v);return [...p(u,b*(.061+.049*v),.009+.011*a),mix(ground,0xf4c186,a*.41)]
   })
  }else{
   grain(g,p(.12,0,.023),p(.88,0,.023),.023,ground,6);
   g.ball(...p(1,0,.025),.097,.024,.097,0xffde85,8,4)
  }
  for(const a of [-1,1])g.panel(p(.398,.123*a,.042),p(.47,.132*a,.042),p(.634,0,.043),p(.55,0,.043),kiln?0x935338:ground,0xffebb9);
  if(j===list.length-1)mount(g,W.deskBox(site),X+.291,Y+.163,Z-.314,.591)
 }
 return g
};
// The numbers and cargo are separate small meshes. The upper face
// below their feet stays level, even on the folded edges of the leaf.
function gardenLeaf(){
 const g=new Shape;
 const point=(u,v,back=false)=>{
  const x=(u-.5)*2.187,side=2*v-1,width=.511*pow(max(0,sin(PI*u)),.526);
  const z=width*side+.079*sin(T*u)*.441-.172*(1-u)**8;
  const y=.153-.067*side*side+.061*(1-u)**5-.051*back+.012*sin(PI*v);
  const tone=mix(0x285741,0x548047,.681*(1-v)+.279*cos(u*.867));
  const sun=.919+.075*sin(PI*u)+.067*cos(PI*(.097+v))+.171*pow(1-u,4);
  return [x,y,z,tint(tone,back?.713:sun)]
 };
 g.patch(26,10,(u,v)=>point(u,v));
 g.patch(26,4,(u,v)=>point(u,v,true));
 for(let e=0;e<2;e++)g.patch(26,1,(u,v)=>point(u,e,v));
 g.tube([1.154,.079,-.066],[.763,.169,.039],.043,.013,0x8caa52,8);
 g.tube([-1.037,.211,-.115],[-.842,.158,.018],.008,.023,0x92b550,7);
 g.ball(-.912,.215,-.042,.064,.066,.067,0x9ed9b5,10,6);
 g.ball(-.924,.266,-.061,.021,.022,.022,0xfffbee,7,4);
 return g
}
function clockBlock(){
 const g=new Shape;
 W.breakfast.slab(g,0,0,0,2.026,.162,.899,.161,0x77442c,0x764129,0x482a24,.04,6);
 // The same brass wedges which fasten the clock. Etched end grain,
 // no outline around the face or the projected numeral.
 for(let d of [-1,1]){
  g.ball(d*.914,.168,.038,.047,.031,.049,0xe2ab59,9,5);
  for(let j=0;j<3;j++)g.patch(9,1,(u,v)=>{
   const a=PI*(u-.5);
   return [d*(.812+.052*j+.091*cos(a)),.164+.001*j,.261*sin(a)+.018*v,
    tint(0xa8603a,.783+.101*cos(a))]
  })
 }
 return g
}
W.deskRest=site=>{
 if(shelter(site))return W.shelterTable.rest(site);
 if(wax(site))return W.loomBank.rest(site);
 if(clocks(site))return site==='flowerclock'?gardenLeaf():clockBlock();
 const g=new Shape(),kiln=site==='kilnyard';
 const a=morningSite(site)?0x664133:kiln?0x614033:0x264366,
  b=site==='boatlift'?0x315b59:site==='springsteps'?0x30797b:site==='playhouse'?0x6d3931:site==='darkroom'?0x346773:alpine(site)?0x365e5e:site==='bakehouse'?0x4f7166:site==='flowercart'?0x466369:kiln?0x557567:0x3b637e,
  lip=morningSite(site)?0xe0b16b:kiln?0x8eb299:0x84a6ac;
 g.patch(50,10,(u,v)=>{
  const h=T*u,r=.971+.024*cos(2*h)+.009*sin(4*h);
  const side=v<.31,s=side?.916+.083*sin(v*4.512):1-(v-.31)/.69;
  const x=cos(h),k=sin(h),p=x+.214*x*abs(k);
  return [p*s*r,side?.184*v/.31:.184-.048*(1-s),k*s*.466,mix(side?a:b,lip,side?.32*v/.3+.141*sin(h):.211*pow(s,8))]
 });
 if(!kiln)for(const n of [-1,1])g.ball(n*.968,.187,.063,.042,.039,.041,0xf3c880,8,5);
 return g
};
W.mountHandwork=(view,g,mat,parent)=>{
 const {cc}=view,brush=view.art.summer.prints;
 if(!cc.utils?.MeshUtils?.createDynamicMesh)return view.draw(g.name,g,mat,parent);
 const positions=new Float32Array(g.positions),colors=new Float32Array(g.colors);
 const geo={positions,colors,indices16:new Uint16Array(g.indices),
   minPos:new cc.Vec3(-5.53,-.87,-5.53),maxPos:new cc.Vec3(5.53,.28,5.53)};
 if(g.uvs)geo.uvs=new Float32Array(g.uvs);
 const mesh=view.own(cc.utils.MeshUtils.createDynamicMesh(0,geo,undefined,{
   maxSubMeshes:1,maxSubMeshVertices:positions.length/3,maxSubMeshIndices:geo.indices16.length
 }));
 const node=view.draw(g.name,mesh,mat,parent),renderer=node.getComponent(cc.MeshRenderer);
 let stamp=-1,busy=false;
 view.moving.push({n:node,run:(n,t)=>{
   if(stamp===brush.stamp&&!busy)return;
   stamp=brush.stamp;
   busy=brush.write(g,positions,colors,t)&&(!brush.held||brush.pulsing?.(t));
   mesh.updateSubMesh(0,geo);renderer.onGeometryChanged();brush.updates++
 }});
 return node
};

// The same fired lantern travels to the next headland. Five pierced
// leaves share their meridians. The edge of each hole has a real return.
W.lantern=(g,x,y,z,c,base,rim,glow=null,spin=0)=>{
 const R=.502,n=5,w=PI*R/n,h=.304,center=.516;
 g.turned(x,y,z,[[.489,0,base],[.541,.051,rim],[.517,.077,c],[R,.128,c],[R,center-h,c]],40);
 g.turned(x,y,z,[[R,center+h,c],[.518,.856,rim],[.502,.889,c],[.364,1.04,c],[.234,1.104,c],
  [.206,1.153,rim],[.155,1.152,base],[.151,1.018,base]],40);
 for(let j=0;j<n;j++){
  const q=j*T/n+PI*.5;
  const at=(a,b,t)=>[x+t*cos(q+a/R),y+center+b,z+t*sin(q+a/R)];
  const angles=[];
  for(let i=0;i<10;i++)angles.push((i-2.5)*PI/5);
  // Four corner samples keep the rectangular strip watertight even
  // where a star point and the corner lie in different meridians.
  const first=-.5*PI;
  for(let a of [-w,w])for(let b of [-h,h]){
   let p=Math.atan2(b,a);if(p<first)p+=T;angles.push(p)
  }
  angles.sort((a,b)=>a-b);angles.push(first+T);
  const radial=a=>{
   const t=(a-first)*5/PI,u=t-Math.floor(t),m=Math.floor(t)%2;
   const ra=m?.247:.121,rb=m?.121:.247;
   return ra*rb*sin(PI*.2)/(ra*sin(u*PI*.2)+rb*sin((1-u)*PI*.2))
  };
  for(let i=1;i<angles.length;i++){
   const a=angles[i-1],b=angles[i];
   const point=(u,v,inside)=>{
    const p=a+u*(b-a),C=cos(p),S=sin(p);
    const r=radial(p),out=min(w/max(.0001,abs(C)),h/max(.0001,abs(S)));
    const d=inside?r:r+v*(out-r),f=q+d*C/R;
    return [...at(d*C,d*S,R-(inside?.061*v:0)),tint(c,inside?.611-.321*v+.125*S:.937-.229*cos(f)+.061*v+.042*S)]
   };
   g.patch(4,2,(u,v)=>point(u,v,false));g.patch(4,1,(u,v)=>point(u,v,true));
   if(glow){
    // Back-light the actual return as the wick catches. The dark
    // return is still present when the lantern is standing empty.
    const amber=(u,v,reveal)=>{
     const p=a+u*(b-a),r=radial(p),f=q-spin;
     const k=r+(reveal?-.003:.032*v);
     const d=R+(reveal?.001-.062*v:.002);
     const theta=f+k*cos(p)/R;
     const hot=reveal?mix(0xffaf52,0xffffb6,v):0xffbc53;
     return [d*cos(theta),center+k*sin(p),d*sin(theta),
      tint(hot,1,reveal?.661+.298*v:.41*(1-v))]
    };
    glow.patch(4,1,(u,v)=>amber(u,v,true));
    glow.patch(4,1,(u,v)=>amber(u,v,false))
   }
  }
 }
};
// A luminous core does not inherit the exterior's sun-facing tint.
W.lanternCore=g=>g.turned(0,0,0,[[.338,.135,()=>0xff7c35],[.412,.454,()=>0xfff4ad],[.418,.831,()=>0xffde73],
 [.175,1.009,0xffca6e],[0,1.048,0xfff5b4]],29);

// The small object has its own axis. A press on a cell, a button or
// a different finger must never start or finish a rotation.
W.driveDesk=(s,target,drag=1,friction=1.91,second=null)=>{
 const {hypot,exp,abs}=Math,ease=(a,b,v)=>W.smooth((v-a)/(b-a));s.beckon=target.slice();
 s.pulse=t=>{s.flash=t;s.hitCount++};
 const near=({o,d},p)=>{
  const dx=p[0]-o.x,dy=p[1]-o.y,dz=p[2]-o.z;
  const u=(dx*d.x+dy*d.y+dz*d.z)/max(1e-6,d.x*d.x+d.y*d.y+d.z*d.z);
  return u>0&&hypot(dx-u*d.x,dy-u*d.y,dz-u*d.z)<=.947
 };
 s.touch=(ray,t,apply)=>{
  if(s.exitAt>=0||!near(ray,target)&&!(second&&near(ray,second)))return false;
  if(apply&&t-s.flash>.17){
   s.pulse(t);s.spin=s.reduced?0:(5.83*drag);s.released=t
  }
  return true
 };
 s.hand=(op,x,y,t)=>{
  if(op==='cancel'||s.exitAt>=0){s.held=false;s.spin=0;return}
  if(op==='start'){
   s.held=true;s.spin=0;s.startX=s.x=x;s.startY=s.y=y;s.lastWhirl=t;return
  }
  if(!s.held)return;
  if(op==='move'){
   const dt=clip(t-s.lastWhirl,.012,.084);
   const d=clip(drag*((x-s.x)*.026-(y-s.y)*.009),-.69,.69);
   if(!s.reduced){s.angle+=d;s.spin=clip(.49*s.spin+.51*d/dt,-9,9)}
   s.lastWhirl=t;s.x=x;s.y=y;return
  }
  const tap=hypot(x-s.startX,y-s.startY)<8;
  s.spin=s.reduced?0:tap?(5.83*drag):s.spin*(1-ease(.034,.19,t-s.lastWhirl));
  s.held=false;s.released=t;s.pulse(t)
 };
 s.turnStep=t=>{
  const dt=clip(t-s.ticked,0,.074);s.ticked=t;
  if(s.reduced)s.spin=0;
  if(!s.held){
   s.angle+=s.spin*dt;
   s.spin*=exp(-friction*dt);
   if(abs(s.spin)<.013)s.spin=0
  }

 };
};
})(window.WindSpace);
