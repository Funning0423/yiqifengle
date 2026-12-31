/* A traveller's pocketful of small things. Each object has its own relief.
 * Sketches use x,z on the table and h above the table, in that order.
 * The final mesh is centred, seated and scaled once, before special effects.
 */
(function(W){
'use strict';
const {sin,cos,PI,hypot,abs,max,min,sqrt}=Math,T=PI*2;
const {mix,tint,clip}=W;
// Deep rim, local pigment, lit edge. Shadow colours include skylight.
const red=[0x771637,0xe81e44,0xff7960],leaf=[0x174634,0x60b61f,0xcbec49],
 blue=[0x191851,0x3445c2,0x8a9eff],ivory=[0x73648a,0xfff3d4,0xffffff],
 gold=[0x993b14,0xff9319,0xffeb79],teal=[0x094867,0x08bdbc,0x95fff0],
 white=[0x82779b,0xfffcf4,0xffffff],walnut=[0x381629,0x81402c,0xf19755],
 navy=[0x100d36,0x282a64,0x636caf],brass=[0x883b1e,0xe6972e,0xffed9e],
 jade=[0x073b34,0x1a8e41,0x93d939],ice=[0x214879,0x77d9ec,0xf0ffff],
 rose=[0x96203e,0xf84259,0xffac89],ink=0x211b3a;
const rotate=(x,z,a)=>[x*cos(a)-z*sin(a),x*sin(a)+z*cos(a)];
const point=(a,r=1)=>[r*cos(a),r*sin(a)];
const circle=(x,z,w,d,n=16,turn=0)=>Array.from({length:n},(_,i)=>[x+w*cos(turn+i*T/n),z+d*sin(turn+i*T/n)]);
const roundBox=(x,z,w,d,r,a=0)=>{
 const p=[];
 for(let k=0;k<4;k++)for(let j=0;j<=3;j++){
  const [u,v]=rotate((k===0||k===3?w-r:r-w)+r*cos((k+j/3)*PI/2),
   (k<2?d-r:r-d)+r*sin((k+j/3)*PI/2),a);
  p.push([u+x,v+z])
 }
 return p;
};
function star(x,z,n,r,b,a=-PI/2){
 return Array.from({length:n*2},(_,i)=>{const [u,v]=point(a+i*PI/n,i%2?b:r);return [x+u,z+v]})
}
function craft(g){
 const first=g.positions.length;
 // A soft glint on the lit cheek, cool occlusion below, warmer reflected light
 // on the lower right. A narrow dark roll keeps silhouettes legible at 38px.
 function lacquer(p,x,y,z,shine){
  const side=.57-.36*x-.27*z;
  const cap=clip(.47+.63*y-.24*x-.20*z),light=clip(.44*y-.35*x-.46*z);
  let c=mix(p[0],p[1],cap);
  c=mix(c,p[2],light**1.83*(.79+.07*side));
  c=mix(c,0xffb569,.22*clip(-y*1.75+.29*z));
  c=mix(c,p[0],.65*clip((.21-y-.125*z)*4));
  const gleam=clip(-.39*x+.836*y-.38*z)**42;
  return mix(c,0xfffbe0,min(1,shine*gleam))
 }
 function orb(x,z,h,w,d,b,p,a=0,n=12,m=7,shine=.72){
  const cs=cos(a),sn=sin(a);
  g.patch(n,m,(u,v)=>{
   const theta=T*u,phi=PI*(v-.5),r=cos(phi),y=sin(phi),s=r*cos(theta),t=r*sin(theta);
   const nx=cs*s-sn*t,nz=sn*s+cs*t;
   return [x+w*s*cs-d*t*sn,h+y*b,z+w*s*sn+d*t*cs,lacquer(p,nx,y,nz,shine)]
  })
 }
 // Tapered cast relief. Each ring follows the actual silhouette and bevel.
 function press(path,h,b,p,top=.78,centre){
  const n=path.length,[x,z]=centre||path.reduce(([x,z],[u,v])=>[x+u/n,z+v/n],[0,0]);
  const start=g.positions.length/3;
  for(const [k,v,tone] of [[.85,0,0],[1,.24,.09],[.998,.59,.26],[.937,.84,.85],[top,.965,1]]){
   for(let i=0;i<n;i++){
    const dx=path[i][0]-x,dz=path[i][1]-z,l=.49-(.31*dx+.27*dz)/(hypot(dx,dz)||1);
    let c=mix(p[0],p[1],clip(tone+.24*l-.083));
    c=mix(c,p[2],clip(l**2*(tone===1?.66:tone*.54)));
    g.v(x+dx*k,h+b*v,z+dz*k,c)
   }
  }
  const a=g.v(x,h,z,p[0]),q=g.v(x,h+b,z,mix(p[1],p[2],.22));
  for(let i=0;i<n;i++){
   const j=(i+1)%n;
   g.indices.push(a,start+i,start+j,q,start+4*n+j,start+4*n+i);
   for(let row=0;row<4;row++){
    const k=start+row*n;g.quad(k+i,k+j,k+n+j,k+n+i)
   }
  }
 }
 // A wheel-thrown profile with directional glints and a closed inner lip.
 function lathe(x,z,rows,n=20){
  g.patch(n,rows.length-1,(u,v,i,j)=>{
   const [w,h,c,d=w]=rows[j],a=T*u;
   const l=.89-.109*cos(a)-.082*sin(a)+.087*max(0,cos(a+2.48))**14;
   return [x+w*cos(a),h,z+d*sin(a),tint(c,l)]
  })
 }
 function wire(points,r,c,n=6){
  for(let i=1;i<points.length;i++){
   const [x,z,h]=points[i-1],[u,v,b]=points[i];
   g.tube([x,h,z],[u,b,v],Array.isArray(r)?r[i-1]:r,Array.isArray(r)?r[i]:r,c,n,1.08)
  }
 }
 function hoop(x,z,h,w,d,r,p,n=20,m=6,a=0){
  g.patch(n,m,(u,v)=>{
   let q=T*u,t=T*v,[ix,iz]=rotate((w+r*cos(t))*cos(q),(d+r*cos(t))*sin(q),a);
   return [x+ix,h+r*sin(t),z+iz,lacquer(p,cos(q+a)*cos(t),sin(t),sin(q+a)*cos(t),.59)]
  })
 }
 function fleck(x,z,h,w=.08,d=.043,a=-.51){
  orb(x,z,h,w,d,.023,white,a,7,4,0)
 }
 function stud(x,z,h,r,p=gold){orb(x,z,h,r,r,r*.67,p,0,9,5)}
 // A closed, folded leaf or feather. The underside meets the curled edge.
 function plume(x,z,h,a,l,w,rise,p,teeth=0){
  const pt=(u,t)=>{
   const veer=.108*w*sin(PI*u);
   const notch=teeth?1-.29*max(0,cos(T*teeth*u+.4*t))**13:1;
   const f=sin(u*PI)**.67*w,side=veer+f*t*notch;
   return [x+l*u*cos(a)-side*sin(a),z+l*u*sin(a)+side*cos(a),h+rise*u+f*(.53-.41*abs(t))]
  };
  const count=teeth?teeth*7:12;
  g.patch(count,8,(u,v)=>{
   const t=cos(T*v),[x,z,y]=pt(u,t),b=sin(T*v);
   const c=mix(p[0],p[1],clip(.21+.87*b-.23*t));
   return [x,y+(b-1)*sin(u*PI)*w*.19,z,mix(c,p[2],clip(.16+.42*b-.37*t-.36*u))]
  });
  wire(Array.from({length:9},(_,i)=>{let [x,z,y]=pt(i/8,0);return[x,z,y+.008]}),.017,p[2],4)
 }
 function finish(){
  const p=g.positions;
  let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity,y0=Infinity,y1=-Infinity;
  for(let i=first;i<p.length;i+=3){
   x0=min(x0,p[i]);x1=max(x1,p[i]);y0=min(y0,p[i+1]);y1=max(y1,p[i+1]);z0=min(z0,p[i+2]);z1=max(z1,p[i+2])
  }
  const scale=.786/max(x1-x0,z1-z0),height=y1-y0;
  const sy=clip(height*scale,.255,.517)/height;
  for(let i=first;i<p.length;i+=3){
   p[i]=(p[i]-(x0+x1)*.5)*scale;p[i+1]=(p[i+1]-y0)*sy;p[i+2]=(p[i+2]-(z0+z1)*.5)*scale
  }
 }
 return {orb,press,lathe,wire,hoop,fleck,stud,plume,finish}
}

W.registerTokens('cloud',['朝霞纸鸢','滑翔伞','观云镜','白云','晨阳','青羽'],(g,k)=>{
 const {orb,press,lathe,wire,hoop,fleck,stud,plume,finish}=craft(g);
 if(k===0){
  // The paper is stretched over a bent spar. Fold planes carry different light.
  const p=[[.064,-1.04,.49],[.89,-.213,.32],[.035,.73,.14],[-.89,-.18,.38]];
  const apex=[-.041,-.169,.858];
  press(p,.09,.238,red);
  for(let i=0;i<4;i++){
   const a=p[i],b=p[(i+1)%4],cs=[[0xff704d,0xff3443],[0xff2e48,0xc7093b],[0xe91945,0xff4c52],[0xff8770,0xf42839]][i];
   const j=g.v(a[0],a[2],a[1],cs[0]);g.v(b[0],b[2],b[1],cs[1]);g.v(apex[0],apex[2],apex[1],i%2?0xe31342:0xff5d4d);
   g.indices.push(j,j+1,j+2);
   wire([a,apex],.019,0xffc677);wire([a,b],.035,0x87213a)
  }
  wire([[.035,.68,.24],[.18,.89,.18],[.15,1.01,.12]],.035,0x74313b);
  for(let s of [-1,1])orb(.122+s*.15,.866,.236,.188,.099,.089,rose,s*-.37,9,5);
  stud(-.041,-.169,.883,.154,gold);stud(.114,.867,.28,.086);
 }else if(k===1){
  // Nine open ram-air cells form a continuous arch. Each has a raised
  // leading edge. The pilots' lines emerge below the trailing seam.
  for(let j=0;j<9;j++){
   g.patch(5,15,(u,v)=>{
    const a=((j+u)/9-.5)*2.961,t=T*v;
    const tuff=sin(u*PI),x=sin(a),z=-.471+.73*(1-cos(a));
    const w=(.491-.086*abs(x))*(.933+.067*tuff);
    const h=.514+.177*cos(a)+(.082+.183*tuff)*sin(t)-.054*cos(t);
    const c=j===1||j===7?0xb3e636:j===4?0x9ddd1d:0x61bd11;
    const albedo=mix(0x195b27,c,clip(.372+.525*sin(t)+.204*tuff-.133*cos(t)-.158*x));
    return [x+.128*cos(t)*sin(a),h,z+w*cos(t),mix(albedo,0xdff860,clip(.321*sin(t)+.163*tuff-.147*x-.16*cos(t)))]
   })
  }
  for(const side of [-1,1]){
   for(const u of [.376,.948])wire([[side*u,-.184+.636*u,.564],[side*.084,.694,.323]],[.012,.028],0x704226,5);
   orb(side*.103,.837,.218,.071,.137,.079,navy,-side*.228,7,4)
  }
  orb(0,.704,.291,.208,.229,.197,jade,0,10,6);
  stud(-.021,.617,.456,.15,gold)
 }else if(k===2){
  press(roundBox(0,.015,.697,.421,.15),.07,.49,navy);
  for(const s of [-1,1]){
   const x=s*.459;
   lathe(x,0,[[0,0,ink],[.358,0,ink],[.463,.262,0x1d2064],[.476,.599,0x464fd5],[.468,.63,0x989fff],[.45,.728,0x272889],[.396,.79,0x748cf9],[.345,.754,0x211955],[.33,.66,ink],[0,.66,ink]],18);
   orb(x,0,.72,.341,.341,.159,blue,.12,16,8,1.25);fleck(x-.118,-.115,.873,.117,.049);fleck(x+.112,.141,.857,.041,.036);
  }
  press(roundBox(0,.285,.145,.185,.068),.61,.17,brass);
  stud(0,.291,.797,.067,navy)
 }else if(k===3){
  const puff=[[-.564,.123,.34,.44,.491,.37],[.488,.154,.39,.489,.423,.438],[-.03,.291,.407,.567,.427,.464],
   [.291,-.254,.453,.456,.43,.367],[-.188,-.144,.584,.556,.575,.574]];
  for(const a of puff)orb(...a,white,0,15,9,.25);
  press(star(.51,.075,4,.186,.065,.06),.797,.13,gold);stud(.23,.358,.895,.057,gold)
 }else if(k===4){
  press(star(0,0,9,1,.639),.09,.37,gold,.67);
  hoop(0,0,.48,.586,.586,.074,brass);
  orb(0,0,.499,.588,.588,.466,gold,0,22,12,.8);
  fleck(-.225,-.242,.9,.156,.052,-.68);fleck(-.37,-.104,.866,.053,.043)
 }else{
  plume(-.676,.737,.19,-.824,2.035,.544,.249,teal,7);
  wire([[-.819,.893,.087],[-.662,.721,.203]], [.039,.043],0xffe290);
  for(let j=1;j<6;j++){
   const f=j/7,w=.433*sin(f*PI)**.74,x=-.676+1.384*f,z=.737-1.493*f,h=.217+.249*f+.29*sin(PI*f)**.67;
   for(const s of [-1,1]){
    const [a,b]=rotate(.102,s*w,-.824);
    wire([[x,z,h],[x+a,z+b,h-.139]],[.023,.008],0x9dfff1,5)
   }
  }
  stud(-.28,.494,.69,.098,ice);stud(-.095,.53,.631,.066,ice)
 }
 finish()
});

W.registerTokens('spring',['山茶花','竹泉','浴衣','浴巾','桧木桶','青瓷壶'],(g,k)=>{
 const {orb,press,lathe,wire,hoop,fleck,stud,plume,finish}=craft(g);
 if(k===0){
  // Overlapping, cupped petals, with a pinched centre and a loose crown of pollen.
  for(let j=0;j<2;j++)for(let i=0;i<5;i++){
   const a=T*i/5+.114+j*.487;
   g.patch(10,8,(u,v)=>{
    const t=T*v,q=sin(PI*u)**.57*(j?.313:.421),w=q*cos(t);
    const [x,z]=rotate((j?.627:.978)*u+.055,.14*u+w,a);
    const y=(j?.497:.262)+.252*u+q*.546*sin(t)-.072*cos(t);
    let c=mix(0x8f133c,j?0xff3047:0xe31c40,clip(.28+u*.44+.42*sin(t)-.23*cos(t)));
    return [x,y,z,mix(c,j?0xff9270:0xff5458,clip((u-.46)*1.15+.25*sin(t)-.34*x))]
   })
  }
  stud(0,0,.683,.248,brass);
  for(let j=0;j<8;j++){
   const [x,z]=point(j*T/8,.161);
   stud(x,z,.822+.027*cos(j*2.44),.071,gold)
  }
  stud(-.013,-.03,.859,.089,ivory)
 }else if(k===1){
  // A hollow bamboo spout tilted towards the player, two tight nodes, cut lip.
  function culm(x,z,a,len,w){
   g.patch(17,9,(u,v,i,j)=>{
    const [q,r,c]=[[-.54,.02,0x174737],[-.529,.84,0x205822],[-.459,.96,0x76b829],
     [-.34,.994,0xa2d938],[.281,.949,0x65af16],[.31,1.018,0x416821],[.35,1.013,0xc0dc41],
     [.498,1,0x85c819],[.501,.724,0xffe798],[.317,.716,0x244a31]][j];
    const s=sin(T*u),b=cos(T*u);
    const [X,Z]=rotate(q*len+(j>=7?.102*s:0),w*r*b,a);
    const l=clip(.39+.43*s-.14*b+.046*cos(5*T*u));
    return [x+X,.555+w*r*s-q*.144,z+Z,mix(0x154624,c,l)]
   });
   const [u,v]=rotate(.335*len,0,a);
   orb(x+u,z+v,.512,w*.25,w*.706,w*.697,jade,a,11,6)
  }
  culm(-.086,-.051,.894,1.698,.443);
  plume(-.464,-.6,.681,.074,1.18,.259,.181,leaf);
  plume(-.442,-.574,.728,-.333,.802,.24,.048,jade);
  stud(.489,.665,.378,.174,teal);stud(.67,.889,.206,.091,ice)
 }else if(k===2){
  const silk=[0x1c1d59,0x394ccb,0x839cff];
  // Sleeves overlap the main fold. The two pale edges cross left over right.
  for(const s of [-1,1]){
   press([[.31*s,-.921],[1.041*s,-.669],[.962*s,.303],[.568*s,.231],[.373*s,-.114]],.046,.392,silk);
   press([[.615*s,.039],[.977*s,.094],[.969*s,.193],[.595*s,.128]],.424,.047,ice);
   press(star(s*.741,-.31,5,.141,.084),.426,.048,ice);
  }
  press([[-.475,-.937],[.475,-.937],[.519,.166],[.636,.912],[-.636,.912],[-.519,.166]],.083,.568,blue);
  press([[-.285,-.938],[.285,-.938],[0,-.469]],.635,.056,navy);
  press([[-.386,-.91],[-.22,-.972],[.269,.113],[.082,.198]],.653,.067,ice);
  press([[.209,-.95],[.411,-.908],[-.268,.194],[-.421,.101]],.695,.067,white);
  press(roundBox(0,.215,.555,.162,.083),.622,.217,gold);
  wire([[-.48,.223,.85],[.514,.223,.85]],.028,0xab2f48);
  stud(.078,.213,.866,.09,red);
  for(let j=0;j<3;j++)press(star(.156+.155*j,.735-.11*j,5,.105,.063,.61*j),.641,.055,j%2?white:ice)
 }else if(k===3){
  // Soft terry folds and an indigo selvage, one end rolled over.
  const towel=[0x857694,0xfff2d4,0xfffef5];
  press(roundBox(0,.138,.864,.634,.184,.089),.034,.291,ivory);
  press(roundBox(-.021,.111,.887,.628,.189,.044),.26,.284,towel);
  press(roundBox(.037,.041,.892,.647,.178,-.03),.511,.237,white);
  orb(-.011,-.445,.733,.941,.336,.319,white,-.029,19,10,.16);
  for(let i=0;i<2;i++){
   const z=.363+i*.121;
   press(roundBox(.045,z,.831,i?.029:.051,.019,-.03),.733,.031,i?teal:blue)
  }
  for(let j=0;j<8;j++){
   const x=-.685+.193*j;
   wire([[x,.61,.689],[x+.024*sin(3*j),.799-.029*cos(8*j),.517]],[.033,.027],0xffedc8,5)
  }
  for(let i=0;i<3;i++){
   const x=.32+.127*i;
   orb(x,.131-.049*i,.766,.048,.101,.023,teal,.519,7,4)
  }
 }else if(k===4){
  // Individual staves change colour under the two hoops. The inside is
  // amber, with a narrow meniscus of reflected white light behind the scoop.
  lathe(0,0,[[0,0,0x853019],[.749,0,0x873414],[.849,.166,0xca5216],[.858,.24,0x6e331e],
    [.87,.304,0xffca4f],[.902,.593,0xff9416],[.923,.689,0x96471a],[.93,.766,0xe89e34],
    [.954,.863,0xffb431],[.909,.946,0xffe296],[.791,.92,0xffcd58],[.774,.522,0xb54b12],[0,.443,0xf1881b]],24);
  for(let j=0;j<14;j++){
   const [x,z]=point(T*j/14+.103);
   wire([[x*.863,z*.863,.286],[x*.934,z*.934,.713]],.015,0xb44e14,4);
   wire([[x*.796,z*.796,.922],[x*.91,z*.91,.942]],.011,0xca7522,4)
  }
  orb(-.063,.033,.543,.703,.667,.099,gold,.074,16,5,.17);
  press(roundBox(.043,.148,1.066,.119,.117,-.562),.925,.137,brass);
  orb(-.444,.415,1.044,.301,.252,.131,[0x9c4513,0xf2a12c,0xffcf72],-.56);
  stud(.253,-.294,.64,.114,white);stud(.486,-.192,.649,.074,ice)
 }else{
  // Celadon teapot. A tapering bent spout and handle enclose open space.
  hoop(.631,.015,.477,.459,.474,.114,teal,21,7);
  g.patch(13,7,(u,v)=>{
   const a=T*u,b=cos(a),s=sin(a),r=.269-.151*v+.062*v**7;
   return [-.446-.705*v,.467+.447*v**1.74+r*s,-.092-.39*v+r*b,lacquerSpout(s,b,v)]
  });
  function lacquerSpout(s,b,v){return mix(teal[0],v>.939?0xe7f5d2:0x30e1cc,clip(.376+.44*s+.29*v-.181*b))}
  orb(-1.152,-.482,.933,.082,.132,.129,navy,.293,8,5);
  orb(-.043,.074,.543,.741,.768,.541,teal,0,22,12);
  hoop(-.043,.046,.985,.438,.439,.049,brass,18);
  orb(-.043,.046,1.042,.42,.425,.168,teal,0,16,7);
  stud(-.043,.046,1.228,.16,teal);fleck(-.086,-.017,1.326,.041,.029)
 }
 finish()
});

W.registerTokens('fjord',['红屋','针织帽','青鳕','雪鸮','铜锚','玻璃浮标'],(g,k)=>{
 const {orb,press,lathe,wire,hoop,fleck,stud,plume,finish}=craft(g);
 if(k===0){
  // Painted wooden gable. Roof planes meet on the ridge, with a lit attic.
  press(roundBox(.504,-.517,.137,.406,.036),.074,.528,walnut);
  press(roundBox(.504,-.905,.183,.097,.028),.521,.112,ivory);
  press([[-.773,.791],[-.773,-.204],[0,-.858],[.773,-.204],[.773,.791]],.036,.652,red);
  for(const s of [-1,1]){
   press([[0,-1.04],[.986*s,-.238],[.883*s,-.043],[0,-.762]],.488,.357,navy);
   wire([[0,-.931,.855],[.47*s,-.576,.878],[.936*s,-.147,.852]],[.077,.066,.049],0xffefc4,7);
   press(roundBox(s*.484,.232,.157,.211,.038),.669,.062,ivory);
   press(roundBox(s*.484,.232,.113,.164,.019),.724,.068,gold);
   wire([[s*.374,.232,.801],[s*.598,.232,.801]],.02,0xad4d32)
  }
  press(roundBox(0,.459,.174,.328,.062),.684,.086,walnut);
  stud(.094,.448,.781,.041);
  hoop(0,-.303,.704,.156,.156,.046,ivory,14);
  orb(0,-.303,.709,.125,.125,.062,gold,0,10,5)
 }else if(k===1){
  const wool=[0x165540,0x73c925,0xd4f865];
  // Ribbed merino cap, sewn with a pair of cream zigzags.
  g.patch(36,12,(u,v)=>{
   const a=T*u,f=sin(v*PI)**.68,c=cos(a),s=sin(a);
   const l=f*(.739+.124*v)*(.985+.019*cos(a*12));
   let colour=mix(0x16462d,0x75cb22,clip(.51+.46*s-.23*c+.09*cos(a*12)));
   colour=mix(colour,0xd8fb57,.53*clip(s*.44-.27*c+.37-v*.5));
   return [.15*(1-v)+l*c,.478+.503*l*s,.734-1.56*(1-v),colour]
  });
  press(roundBox(0,.449,.858,.223,.171,-.015),.074,.764,wool);
  for(let i=-3;i<=3;i++){
   const x=i*.209;
   wire([[x-.093,.36,.849],[x,.498,.855],[x+.093,.352,.849]],[.023,.039,.023],0xffecad,5)
  }
  stud(.12,-.789,.593,.272,ivory);
  for(let j=0;j<6;j++){
   const [x,z]=point(j*T/6,.197);stud(.12+x,-.789+z,.665,.107,white)
  }
 }else if(k===2){
  // Deep blue cod. A foil flank and forked tail make its direction legible.
  const shoal=[0x112255,0x364dd3,0x92a9fb];
  press([[.392,-.106],[1.064,-.564],[.954,.04],[1.124,.606],[.436,.236]],.171,.312,blue,.698,[.762,.066]);
  for(const s of [-1,1]){
   press([[-.436,.092],[-.22,s*.686],[.343,s*.691],[.574,.167*s]],.116,.377,shoal);
   for(let j=0;j<3;j++)wire([[.593,.072,.505],[.967,s*(.106+.138*j),.5]],[.011,.023],0xa3c9ff,5)
  }
  g.patch(20,15,(u,v)=>{
   const q=T*u,b=cos(q),s=sin(q),r=sin(v*PI)**.629*(.698-.389*v);
   let c=mix(0x212256,0x3448cb,clip(.421+.63*s-.12*b));
   c=mix(c,0x9eb9ff,.49*clip(.55*s-v*.33-.55*b+.187));
   if(b>.674)c=mix(c,0xbef5ff,clip(2.19*(b-.674)));
   return [-1.077+1.898*v,.474+r*s*.747,.165*(v-.5)+r*b,c]
  });
  stud(-.693,-.147,.816,.151,white);stud(-.716,-.159,.886,.102,navy);fleck(-.755,-.183,.951,.035,.031);
  for(let j=0;j<3;j++){
   const x=-.166+.189*j;
   wire([[x,-.281,.796-j*.043],[x+.079,-.125,.842-j*.047],[x+.015,.041,.837-j*.054]],[.018,.03,.012],0x7896ff)
  }
 }else if(k===3){
  const snow=[0x766896,0xe8e4f3,0xffffff];
  for(const s of [-1,1]){
   stud(s*.251,.683,.212,.179,gold);
   orb(s*.524,.211,.412,.282,.592,.294,snow,-s*.236,11,7,.18);
   press([[s*.161,-.537],[s*.732,-.869],[s*.623,-.137]],.264,.328,ivory)
  }
  orb(0,.269,.414,.622,.674,.374,white,0,14,9,.14);
  orb(0,-.238,.54,.707,.552,.397,ivory,0,16,9,.18);
  for(const s of [-1,1]){
   orb(s*.285,-.247,.845,.338,.318,.159,white,s*.217,11,6,.15);
   stud(s*.276,-.224,.987,.172,brass);
   stud(s*.26,-.221,1.048,.124,navy);fleck(s*.259-.036,-.255,1.128,.039,.028);
   for(let j=0;j<2;j++){
    const x=(.132+.203*j)*s;
    wire([[x-.082,.452,.777-j*.052],[x,.532,.778-j*.054],[x+.08,.452,.776-j*.054]],.021,0xb5a7b9,4)
   }
  }
  press([[-.115,.013],[0,-.057],[.115,.013],[0,.21]],.891,.166,gold,.55)
 }else if(k===4){
  // Thick cast-bronze flukes, real shackle opening, a polished crown.
  hoop(0,-.687,.456,.221,.221,.117,gold,17,8);
  press(roundBox(0,.147,.139,.661,.119),.081,.611,gold);
  press(roundBox(0,-.173,.654,.117,.114),.194,.585,gold);
  for(const s of [-1,1]){
   const curve=Array.from({length:9},(_,i)=>[s*.776*sin(i*.165),.778-.62*(1-cos(i*.165)),.403]);
   wire(curve,Array.from({length:9},(_,i)=>.18-.054*i/8),0xffa721,10);
   wire(curve.map(([x,z,h],i)=>[x,z,h+.174-.055*i/8]),.027,0xffdd65,5);
   press([[s*.397,.272],[s*.905,.004],[s*.997,.546],[s*.721,.415]],.21,.448,gold,.66,[s*.767,.279])
  }
  stud(0,-.159,.803,.118,brass)
 }else{
  // Hand-blown fishing float with actual rope over its surface.
  hoop(.072,-.816,.482,.167,.212,.08,walnut,15);
  orb(0,.044,.752,.844,.849,.744,teal,0,24,14,1.15);
  function rope(a,r){
   const l=sqrt(1-r*r),p=[];
   for(let i=0;i<=12;i++){
    let q=.018+(PI-.036)*i/12;
    const [x,z]=rotate(r*.868,.866*l*cos(q),a);
    p.push([x,z+.044,.753+.761*l*sin(q)])
   }
   wire(p,.026,0xffde94,5)
  }
  for(const a of [-.695,.873])for(const r of [-.452,.452])rope(a,r);
  for(const a of [-.695,.873])for(const r of [-.452,.452]){
   const [x,z]=rotate(.868*r,.391,a);
   stud(x,z+.044,1.342,.062,brass)
  }
  fleck(-.159,-.118,1.49,.165,.072,-.667);fleck(.094,-.245,1.461,.047,.035)
 }
 finish()
});

W.registerTokens('falls',['红蝶','龟背竹','雨靴','白鹭','金伞','浪花'],(g,k)=>{
 const {orb,press,lathe,wire,hoop,fleck,stud,plume,finish}=craft(g);
 if(k===0){
  for(const s of [-1,1]){
   const wing=(path,h,colors)=>press(path.map(([x,z])=>[x*s,z]),h,.313,colors,.772);
   wing([[.071,.034],[.444,-.069],[.834,.253],[.741,.691],[.485,.818],[.361,.774],[.151,.412]],.127,rose);
   wing([[.042,.159],[.136,-.484],[.499,-.756],[.871,-.831],[.991,-.734],[.949,-.294],[.782,-.002],[.448,.164]],.334,red);
   orb(.529*s,-.327,.652,.347,.132,.035,rose,-s*.774,11,5);
   orb(.542*s,.424,.456,.137,.114,.055,navy,0,9,5);
   stud(.55*s,.42,.508,.066,gold);
   for(const [x,z,w] of [[.762,-.549,.074],[.732,-.226,.053],[.633,-.063,.042]])
    orb(s*x,z,.671,w,w,.034,ivory,0,7,4);
   wire([[s*.029,-.257,.69],[s*.09,-.54,.739],[s*.211,-.701,.765]],[.032,.022,.016],ink);
   stud(.211*s,-.701,.765,.033,gold)
  }
  orb(0,.09,.565,.108,.547,.169,navy,0,12,8);
  stud(0,-.31,.677,.142,navy)
 }else if(k===1){
  // Rainforest split leaf. Every cut is a true gap between the lobes.
  const rot=.645,side=(x,z)=>rotate(x,z,rot);
  for(const s of [-1,1])for(let i=0;i<5;i++){
   const l=[.351,.636,.801,.881,.682][i],span=[.302,.382,.413,.448,.563][i];
   const base=-.661+.311*i;
   g.patch(11,8,(u,v)=>{
    const t=T*v,f=sin(PI*u),w=span*(f**.47)*cos(t);
    let [x,z]=side(s*(u*l-.035),base+w*.5+(.149*i-.418)*u-.036*f);
    let h=.538-.263*u+.176*f-.169*abs(base)-w*.389+.117*sin(t)*f;
    let c=mix(0x074832,0x65b818,clip(.46+.462*sin(t)-.33*cos(t)-.196*s));
    return [x,h,z,mix(c,0xc7ed41,clip(.31+.313*sin(t)-.366*u-.241*s))]
   });
  }
  const stem=Array.from({length:9},(_,i)=>{const z=-.912+.252*i;return [...side(0,z),.557-.169*abs(z)]});
  wire(stem,[.013,.028,.034,.044,.046,.053,.067,.061,.056],0xb5de49,7);
  for(const [u,v,h,r] of [[.413,-.012,.616,.114],[.563,.13,.517,.059],[-.422,.215,.627,.084]]){
   const [x,z]=side(u,v);stud(x,z,h,r,ice);fleck(x-.024,z-.019,h+.063,r*.326,r*.206)
  }
 }else if(k===2){
  for(const s of [-1,1]){
   const x=s*.382,z=.098*s;
   press(roundBox(x,z+.099,.374,.815,.319,-s*.093),0,.169,navy);
   orb(x+.038*s,z+.346,.269,.36,.569,.252,blue,-s*.097,13,8);
   press(roundBox(x,z-.293,.358,.501,.256,-s*.093),.137,.516,blue);
   press(roundBox(x,z-.381,.357,.352,.213),.51,.31,blue);
   hoop(x,z-.374,.815,.294,.253,.063,ice,16,6);
   orb(x,z-.374,.799,.252,.221,.035,navy,0,11,5,.03);
   press(roundBox(x,z+.069,.306,.073,.045),.654,.048,gold);
   fleck(x-.103,z+.541,.497,.103,.059,-.243)
  }
 }else if(k===3){
  // White egret in flight. The lower wing is feathered with overlapping quills.
  for(const s of [-1,1]){
   for(let j=0;j<4;j++){
    const a=s<0?PI+j*.152:-.152*j;
    const x=s*(.423+.095*j),z=.365-.183*j;
    orb(x,z,.337+j*.064,.368,.153,.145,j?white:ivory,a,11,6,.16)
   }
   orb(.389*s,-.093,.526,.431,.299,.241,white,-s*.463,11,7,.151);
   wire([[s*.081,.516,.353],[s*.178,.888,.313]],[.037,.021],0xe6973e)
  }
  orb(-.029,.173,.414,.287,.547,.265,white,.083,12,8,.178);
  const neck=[[.007,.014,.557],[.141,-.223,.642],[.131,-.438,.756],[-.059,-.549,.794],[-.221,-.601,.818]];
  wire(neck,[.205,.154,.134,.147,.159],0xfff6e2,10);
  for(let j=1;j<4;j++)stud(...neck[j],.148,white);
  stud(-.226,-.606,.811,.194,white);stud(-.305,-.615,.924,.049,navy);
  wire([[-.329,-.722,.801],[-.584,-1.018,.799]],[.096,.008],0xffac24,7)
 }else if(k===4){
  // Lacquered parasol, scalloped paper stretched between raised spokes.
  const canopy=(q,r)=>{
   const d=r*(.92+.08*cos(q*8)),f=.035*cos(q*8)*r;
   return [d*cos(q),.225+.72*(1-r**1.57)+f+.166*d*sin(q),d*sin(q)]
  };
  g.patch(64,9,(u,v)=>{
   const a=T*u,p=canopy(a,v),k=max(0,.26-.23*cos(a)-.19*sin(a)+.165*cos(8*a));
   let c=mix(0xe76509,0xffca29,clip(.358+.714*k+.19*cos(8*a)-.473*v**9));
   if(v<.41)c=mix(c,0xffea84,.281);
   return [...p,c]
  });
  for(let j=0;j<8;j++){
   const a=T*j/8,p=[];
   for(let i=0;i<=4;i++){
    let [x,h,z]=canopy(a,i/4);p.push([x,z,h+.012])
   }
   wire(p,.017,0xffdf84,5);
   const [x,h,z]=canopy(a,1);stud(x,z,h,.043,brass)
  }
  stud(0,0,.934,.173,brass);stud(0,0,1.021,.084,red);
  wire([[0,0,.841],[0,.348,.23],[.024,1.031,.178],[.154,1.173,.216],[.293,1.116,.239],[.32,1.033,.289]],.069,0x793d28)
 }else{
  // Breaking lip, tapered at its end, with a streak of reflected light.
  const curve=t=>{
   const q=t*PI*1.728-.317,r=.887-.533*t;
   return [r*cos(q),r*sin(q)-.024,.416+.247*t,q]
  };
  g.patch(33,13,(u,v)=>{
   const [x,z,h,a]=curve(u),b=T*v,s=sin(b),c=cos(b),r=.076+.287*sin(PI*u)**.559;
   let col=mix(0x075276,0x08c7c4,clip(.47+.51*s-.194*c));
   col=mix(col,0x95ffef,clip(.126+.26*s-.26*c+.35*u));
   return [x+r*c*cos(a),h+r*s,z+r*c*sin(a),col]
  });
  for(let i=0;i<7;i++){
   const [x,z,h]=curve(1-i*.046),r=.091+i*.013;
   stud(x+.083*cos(i*3),z-.104,h+.051+.022*i,r,i%3===2?ice:white)
  }
  const stripe=[];
  for(let i=0;i<11;i++){
   const t=.065+i*.048,[x,z,h]=curve(t);
   stripe.push([x,z,h+.076+.287*sin(PI*t)**.559])
  }
  wire(stripe,.026,0xaffff8);
  for(const [x,z,r] of [[.572,-.664,.167],[.26,-.854,.11],[.468,-.96,.066]])stud(x,z,.637,r,ice)
 }
 finish()
});

W.registerTokens('skycity',['热气球','邮包','星罗盘','纸飞机','齿轮','云钥匙'],(g,k)=>{
 const {orb,press,lathe,wire,hoop,fleck,stud,plume,finish}=craft(g);
 if(k===0){
  // Lobed gores sewn around a horizontal aerostat. Two narrow cream gores
  // and a lower band catch the sun; almost the whole envelope stays crimson.
  g.patch(48,16,(u,v)=>{
   const a=T*u,c=cos(a),s=sin(a),q=cos(10*a),r=.85*sin(PI*v)**.581*(1.127-.372*v)*(.967+.033*q);
   let col=mix(0x881130,0xf42b3b,clip(.48+.52*s-.29*c+.096*q));
   col=mix(col,0xff8961,clip(.161+.32*s-.27*c+.097*q-.27*v));
   if(v===.75||v===.8125)col=mix(col,0xffcf61,.934);
   if(q<-.81&&v<.752&&v>.09)col=mix(col,0xffdfaf,.473);
   return [r*c,.556+.676*r*s,v*1.598-1.097,col]
  });
  press(roundBox(0,.372,.186,.096,.046),.258,.531,brass);
  for(let s of [-1,1])wire([[s*.236,.225,.658],[s*.152,.696,.511]],.025,0x57293b);
  press(roundBox(0,.774,.261,.186,.068),.183,.426,walnut);
  press(roundBox(0,.68,.275,.071,.039),.603,.082,brass);
  wire([[-.162,.823,.622],[.146,.823,.622]],.019,0xffbe61);
  fleck(-.327,-.542,1.009,.131,.049,-.717)
 }else if(k===1){
  const wrapping=[0x1a4a33,0x62bb1f,0xb8ed45];
  press(roundBox(0,.044,.872,.766,.168),0,.652,jade);
  press(roundBox(0,-.026,.911,.747,.133),.415,.414,wrapping);
  for(const p of [roundBox(0,0,.102,.782,.036),roundBox(0,.043,.922,.081,.035)])press(p,.797,.074,ivory);
  for(const s of [-1,1]){
   press([[0,-.03],[.197*s,-.104],[.446*s,.36],[.314*s,.302],[.258*s,.431]],.841,.056,brass,.671,[.216*s,.14]);
   hoop(.266*s,-.102,.91,.263,.127,.053,gold,15,6,-s*.46)
  }
  stud(0,0,.967,.168,gold);
  press(roundBox(.539,.418,.189,.119,.041,-.49),.821,.071,ivory);stud(.454,.459,.906,.042,red)
 }else if(k===2){
  // Star compass with agate enamel, a raised rose and a real spindle.
  lathe(0,0,[[0,0,ink],[.812,0,ink],[.947,.178,0x171748],[.99,.338,0x283d93],
   [.99,.45,0x2d337f],[.946,.503,0xe8aa46],[.885,.517,0xffdf76],[.824,.451,0x232263],[.732,.459,0x394dd4],[0,.489,0x3132a4]],24);
  for(let j=0;j<12;j++){
   const a=j*T/12,[x,z]=point(a,.716);
   wire([[x,z,.493],[x*.856,z*.856,.496]],[.021,.014],0x9ebeff,5)
  }
  press(star(0,0,4,.729,.147,-1.997),.478,.136,ice,.681);
  press(star(0,0,4,.719,.142,-1.212),.604,.146,brass,.752);
  stud(0,0,.758,.198,navy);stud(0,0,.865,.097,ice);
  fleck(-.038,-.032,.936,.028,.018)
 }else if(k===3){
  // A folded airmail glider, including the valley, folded tail and red stamps.
  const nose=[.894,-.975,.529],keel=[-.297,.206,.183];
  const corner=[[-.978,.037,.631],[.203,.993,.663]];
  const fold=[[-.408,-.054,.723],[-.051,.34,.693]];
  for(let j=0;j<2;j++){
   const shape=[nose,corner[j],fold[j],keel];
   for(let i=1;i<3;i++){
    const [a,b,c]=[shape[0],shape[i],shape[i+1]];
    const ix=g.v(a[0],a[2],a[1],0xfffdec);
    g.v(b[0],b[2],b[1],i===1?j?0xfff6df:0xffffff:0xc3d4eb);
    g.v(c[0],c[2],c[1],i===1?0xf8eedd:0x938ca5);g.indices.push(ix,ix+1,ix+2)
   }
   function between(a,b,t){return a.map((x,i)=>x+(b[i]-x)*t)}
   wire([nose,corner[j],fold[j],keel,nose],.031,0xb0abbe,5);
   wire([nose,fold[j]],[.022,.041],0xffffe8);
   for(let m=0;m<2;m++){
    let a=between(corner[j],nose,.112+.072*m),b=between(fold[j],nose,.124+.092*m);
    a[2]+=.026;b[2]+=.026;wire([a,b],m?.018:.035,m?0x559ab9:0xd95141)
   }
  }
  press([[.87,-.94],[-.78,.062],[-.25,.275],[.198,.816]],.112,.077,ivory,.799,[.036,.058])
 }else if(k===4){
  // Visible hole, dark machined root, polished faces. The ring and teeth
  // are one closed shell rather than boxes pasted around a coin.
  const profile=[[.35,.113,0x6e2712],[.703,.113,0xb24512],[.751,.247,0x994012],
   [.751,.443,0xeb720c],[.711,.547,0xffc143],[.438,.552,0xff9817],
   [.335,.58,0xffe06c],[.26,.494,0x9f4c17],[.26,.177,0x6c2b16],[.35,.113,0x6e2712]];
  g.patch(48,profile.length-1,(u,v,i,j)=>{
   const [r,h,c]=profile[j],a=T*u-.071,gear=i%6,n=gear>=2&&gear<=4?.243:0;
   const q=r+(j>=1&&j<5?n:0);
   return [q*cos(a),h,q*sin(a),mix(c,0xffef8c,clip(-.212*cos(a)-.284*sin(a)+.009))]
  });
  for(let i=0;i<4;i++){
   const [x,z]=point(i*PI/2+.716,.532);
   stud(x,z,.534,.079,walnut);stud(x,z,.576,.061,brass)
  }
 }else{
  // Ceramic sky key. The bow has a real aperture and two opposed fins.
  const dir=-.772,c=cos(dir),s=sin(dir),at=(u,v)=>[u*c-v*s,u*s+v*c];
  const [x,z]=at(-.598,0);
  hoop(x,z,.478,.414,.414,.159,teal,24,9);
  press(roundBox(...at(.454,0),.668,.146,.092,dir),.156,.542,teal);
  for(const [u,d] of [[.674,.332],[.996,.465]]){
   press(roundBox(...at(u,d*.5),.118,d*.5+.095,.044,dir),.189,.431,teal)
  }
  for(const a of [.006,.132]){
   press(roundBox(...at(a,0),.051,.224,.026,dir),.131,.586,a?teal:brass)
  }
  for(const side of [-1,1]){
   const [u,v]=at(-.908,.34*side);
   orb(u,v,.579,.263,.096,.109,ice,dir-side*.731,11,6)
  }
  stud(...at(-1.021,0),.628,.126,gold);
  wire([[...at(.216,-.066),.711],[...at(.992,-.066),.711]],[.019,.029],0xa2fff2)
 }
 finish()
});
})(window.WindSpace);
