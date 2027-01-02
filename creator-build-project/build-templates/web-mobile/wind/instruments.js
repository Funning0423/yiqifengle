/* Physical counters and touch props. Meshes live in the active Cocos scene.
 * x points right along the shelf, z towards its front lip; one unit is one tile. */
(()=>{'use strict';
const W=window.WindSpace,{Shape,tint,mix}=W,{sin,cos,PI,max,min}=Math;
const paths={
 0:'2,0 5,0 7,2 7,10 5,12 2,12 0,10 0,2 2,0',
 1:'1,3 4,0 4,12 M1,12 7,12',
 2:'0,2 2,0 5,0 7,2 7,4 0,11 0,12 7,12',
 3:'0,1 2,0 5,0 7,2 7,4 5,6 2,6 M5,6 7,8 7,10 5,12 2,12 0,11',
 4:'6,12 6,0 5,0 0,8 8,8',
 5:'7,0 1,0 .5,5 5,5 7,7 7,10 5,12 2,12 0,11',
 6:'6,0 4,0 1,3 0,6 0,10 2,12 5,12 7,10 7,7 5,5 2,5 0,7',
 7:'0,0 7,0 7,1 2,12',
 8:'2,6 0,4 0,2 2,0 5,0 7,2 7,4 5,6 2,6 0,8 0,10 2,12 5,12 7,10 7,8 5,6',
 9:'1,12 3,12 6,9 7,6 7,2 5,0 2,0 0,2 0,5 2,7 5,7 7,5',
 tick:'-3,6 2,11 11,1'
};
function bead(g,p,r,c){g.ball(...p,r,r,r,c,7,4)}
function stroke(g,p,q,r,c){g.tube(p,q,r,r,c,8,1);bead(g,p,r,c);bead(g,q,r,c)}
function numeral(n,done){
 const g=new Shape(),text=done?['tick']:String(n).split(''),u=text.length>2?.033:.041;
 for(let j=0;j<text.length;j++){
  const off=(j-(text.length-1)*.5)*11.8*u;
  for(const line of paths[text[j]].split(' M')){
   const ps=line.split(' ').map(s=>s.split(',').map(Number));
   for(const [y,r,c] of [[.016,1.5,0x492f24],[.071,1.31,done?0xcaff85:0xfff9de]]){
    const start=g.positions.length/3;
    let prev;
    for(const [x,z] of ps){
     const p=[off+(x-3.5)*u,y,(z-6)*u];if(prev)g.tube(prev,p,u*r,u*r,c,8);bead(g,p,u*r,c);prev=p
    }
    // These tubes lie flat on the inlay. Their lit face is local +Y,
    // independent of stroke direction. Leave the sculpted sides warm.
    if(y>.05)for(let k=start;k<g.positions.length/3;k++){
     const ny=(g.positions[3*k+1]-y)/(r*u);
     const f=.78+.22*min(1,max(0,ny*1.6+.08)),colour=tint(c,f);
     for(let j=0;j<3;j++)g.colors[k*4+j]=colour[j];
    }
   }
  }
 }
 return g
}
// Each pair of counters is carved out of material found at the location.
// Tiny ornaments sit at the ends only. Keep the numeral lane completely clear.
function localPlinth(site){
 const recipes={
  paddy:[0x385a29,0x8fbc49,0xffdd78,'shoot'],lagoon:[0x155c74,0x3ba6a6,0xfff0c7,'shell'],
  clocktown:[0x824027,0xc07242,0xffcd76,'brick'],lavender:[0x503a66,0x9870a8,0xffd6ae,'herb'],
  mirrorice:[0x254b76,0x74acd4,0xdbfafa,'ice'],bamboo:[0x1c5946,0x6d993f,0xffde87,'cane'],
  postwood:[0x892d27,0xb74924,0xffdfa0,'rail'],windcourt:[0x266656,0x538579,0xfad886,'leaf'],
  canal:[0x145569,0x238d95,0xffcf62,'shell'],bistro:[0x813d32,0xdd754a,0xffeca6,'herb'],
  citrus:[0x185850,0x368868,0xffdd7b,'herb'],library:[0x3a5268,0x286783,0xffd674,'rail'],
  skycity:[0x315373,0x7cabbc,0xffdc91,'sky'],
  lakeside:[0x126356,0x57a664,0xfeea9c,'lily']
 };
 const r=recipes[site];if(!r)return null;
 const [hue,side,edge,kind]=r,g=new Shape();
 const round=['shell','lily','sky'].includes(kind),wood=['cane','shoot','herb'].includes(kind);
 const levels=[[.007,.89,.375,tint(side,.39)],[.056,1.019,.442,tint(side,.71)],[.124,1.058,.451,side],[.154,1.023,.412,tint(hue,1.24)],[.162,.896,.392,hue],[.162,0,0,tint(hue,1.09)]];
 const power=x=>Math.sign(x)*Math.abs(x)**(round?.68:kind==='ice'?.39:.43);
 const adjust=(a,j,i)=>kind==='ice'?1+.038*sin(9*a+.1*j):wood?1+.014*cos(5*a+j*.34):1+.025*cos(3*a);
 g.patch(kind==='ice'?13:28,levels.length-1,(u,v,i,j)=>{
  const [y,rx,rz,c]=levels[j],a=u*PI*2,b=adjust(a,j,i),x=power(cos(a))*rx*b;
  return [x,y,power(sin(a))*rz*b+(round?.038*x*x:.009)*cos(x+v),tint(c,1-.098*sin(a)-.115*cos(a))];
 });
 const leaf=(x,y,z,dx,dz,c,w=.076)=>{
  g.patch(6,2,(u,v)=>[x+u*dx+(v-.5)*2*w*sin(u*PI)*dz/.23,
     y+.068*sin(u*PI*1.02)+u*.032+.025*sin(v*PI),
     z+u*dz-(v-.5)*2*w*sin(u*PI)*dx/.23,tint(c,.67+v*.55+.21*u)]);
 };
 if(kind==='ice'||kind==='sky'){
  for(let s of [-1,1])for(let i=0;i<3;i++){
   const x=s*(kind==='sky'?1.031-.028*i:.998-.019*i),z=s*(.077+.083*i);
   if(kind==='ice')g.turned(x,.15,z,[[.064,0,0x578ed4],[.058,.085,0x79d3f1],[.001,.147+cos(2*i)*.049,edge]],5);
   else g.ball(x,.104,z,i===1?.115:.085,.091,.104,i===1?0xfff4de:0xd7eafa,8,5);
  }
 }else if(kind==='brick'){
  for(let s of [-1,1]){
   g.tube([s*.89,.174,-.284],[s*.89,.174,.284],.024,.024,0xd78b55,6);
   for(let k of [-1,1])g.ball(.88*s,.19,.247*k,.049,.026,.047,edge,8,5)
  }
 }else if(kind==='shell'){
  for(let i=-2;i<=2;i++){
   const a=i*.366;
   g.tube([-.909,.159,-.065],[-.939+.189*sin(a),.249,-.09-.205*cos(a)],.019,.059,i%2?0xffbb80:edge,7)
  }
  for(let i=0;i<3;i++)g.ball(.916+.039*i,.162,.155-.12*i,.059-i*.007,.055,.062,edge,8,5)
 }else{
  if(kind==='cane')for(let s of [-1,1]){
    g.tube([.927*s,.064,-.385],[.919*s,.064,.402],.073,.09,0x486522);
    for(let j of [-1,1])g.tube([s*(.922+.05*j),.173,-.371],[s*(.919+.05*j),.169,.366],.027,.025,j===1?0xb8903d:edge,6)
  }
  for(let j=0;j<4;j++){
   const ang=.78+j*.81;
   leaf(-.886,.128,-.047,.26*cos(ang),-.34*sin(ang),j%2?0x94d051:0x69a843);
   leaf(.974,.115,.067,-.084*cos(ang),.24*sin(ang),j%2?0x81b949:0x549051);
  }
  if(kind==='herb'||kind==='shoot'){
   for(let i=0;i<6;i++)g.ball(.916+i*.021,.174+i*.006,.181-i*.068,.044,.037,.042,kind==='herb'?(i%2?0x9775ec:0xcda5fb):i%2?0xffb533:0xffdf60,7,5)
  }else if(kind==='lily'){
   for(let i=0;i<5;i++)g.ball(.908+.105*cos(i*1.257),.186,.12+.091*sin(i*1.257),.084,.047,.091,0xffc7ca,7,5);
   g.ball(.914,.215,.126,.078,.064,.078,0xffe988,8,5)
  }
 }
 return g
}
function bank(site,pale=false){
 if(site==='dawnvale')return W.dawnTray();
 if(site==='saltmirror')return W.saltTray(pale);
 if(site==='cliffmarket')return W.marketTray();
 if(site==='bluegrotto')return W.coveTray();
 if(site==='atoll')return W.atollTray();
 if(site==='airfield')return W.wingTray();
 if(W.atDesk?.(site))return W.deskRest(site);
 if(site==='glowwood')return W.woodRest();
 if(site==='glasshouse'||site==='whitesail'||site==='reedbank')return W.rainTray(site==='whitesail');
 if(site==='millrace')return W.wheelTray();
 if(site==='kitehouse')return W.kiteTray();
 const local=localPlinth(site);if(local)return local;
 const g=new Shape(),sand=['beach','coast','oasis','harbor'].includes(site),frost=['snow','skycity','cloud','fjord'].includes(site),leaf=['meadow','island','mossgarden','lakeside','falls'].includes(site);
 const wood=frost?0x35617b:leaf?0x754423:sand?0x98512b:0x824831;
 // Two split pieces of wood with a rough edge; recessed seam, end grain and nail heads.
 for(let k=0;k<2;k++){
  const z=(k-.5)*.374;
  const a=k?.962:1.038,b=k?1.054:.981;
  g.patch(16,8,(u,v,i,j)=>{
    const h=[.052,.025,.006,.026,.107,.146,.151,.144,.052][j];
    const t=[.20,.11,-.13,-.18,-.20,-.164,-.103,.155,.20][j];
    const v0=(.973+.049*cos(i*1.9+j*.15))*(j===5?1.16:j<5||j===8?.66:.99);
    const x=(u*(a+b)-a)*(1-.008*cos(j*2+k));
    return [x,h+.011*sin(4*u+k),z+t+.014*sin(7*u+k),tint(wood,v0)]
  });
  // splintered ends
  for(const s of [-1,1])g.ball((s<0?-a:b)*.974,.081,z,.069,.075,.198,tint(wood,.93),8,4);
 }
 for(let i=0;i<4;i++){
  const x=-.59+.39*i,z=(i%2?.307:-.314);
  g.tube([x,.155,z],[x+.148,.157,z-.022],.012,.004,tint(wood,1.39),4)
 }
 for(let j=0;j<4;j++){
   const z=(j%2?1:-1)*.276,x=(j<2?-1:1)*.907;
   g.ball(x,.148,z,.041,.026,.043,0xeda958,8,4)
 }
 // A small cluster of genuinely raised debris connects the two ends to the scenery.
 for(const side of [-1,1]){
  const x=side*.95,z=.28*side;
  for(let j=0;j<3;j++){
   const c=frost?0xe5f4fa:leaf?[0x66ae35,0x93bb34,0x46872f][j]:sand?[0xffc677,0xdc9762,0xffe49c][j]:0xda7834;
   const p=[x+side*(.026+j*.054),.097+j*.026,z+(j-1)*.105];
   g.ball(...p,.125,.076,.108,c,9,5)
  }
  if(leaf||frost){
   for(let j=0;j<3;j++){
    const p=[x+.08*side,.13,z],q=[x+(.074+j*.058)*side,.265+.068*j,z-.27+j*.225];
    g.tube(p,q,.073,.014,leaf?[0x7d9e34,0xc5dc49,0x58a253][j]:0xb8e1ed,6)
   }
  }
 }
 if(sand){
  for(let i=0;i<5;i++){const a=i*PI*.4+.3;g.tube([-1.02,.217,-.22],[-1.02+.163*cos(a),.203,-.22+.165*sin(a)],.07,.012,0xff7035)}
  g.ball(-1.02,.25,-.22,.051,.038,.053,0xffc747);
 }
 if(frost)for(let j=0;j<7;j++)g.ball(-.83+j*.19,.172,-.336,.14,.035,.058,0xeafaff);
 return g
}
// 117 asks for both thawing a cell and collecting loose snowflakes.
// The thicker counter comes from the same two chipped slabs as the cell.
// One uninterrupted fault is still legible at 20 pixels on the shelf.
W.thinIce=up=>{
 const g=new Shape(),high=up?.241:.116,low=up?.092:.034;
 // z, outer banks, fault centre and separation. Clipped corners leave
 // air between neighbouring sheets, even on the little lesson models.
 const banks=[
  [-.433,-.302,.294,.167,.059],[-.359,-.438,.376,.095,.037],
  [-.204,-.463,.421,-.032,.033],[.007,-.459,.463,-.174,.044],
  [.014,-.458,.462,.104,.045],[.239,-.424,.451,-.061,.029],
  [.376,-.386,.362,-.128,.032],[.443,-.273,.229,-.148,.038]
 ];
 const wall=(a,b,u,d,h=high,l=low)=>g.panel([a[0],h,a[1]],[b[0],h,b[1]],[b[0],l,b[1]],[a[0],l,a[1]],u,d);
 const layer=up?.94:1;
 for(const left of [true,false]){
  const side=left?-1:1;
  const rows=banks.map(([z,x,v,t,w])=>[left?x:v,t+side*w,z]);
  g.patch(3,rows.length-1,(_,v,i,j)=>{
   const [x,k,z]=rows[j],rim=i===0||i===3;
   const c=i===0?0xf3ffff:i===3?left?0x378dc0:0xfffff4:
    mix(left?0xa6f7ff:0xabedff,left?0x42b7e2:0x53c9ef,Math.min(1,.823*v+.129*i));
   return [layer*[x,x+(k-x)*Math.min(.27,.052/Math.abs(x-k)),k+(x-k)*Math.min(.27,.044/Math.abs(x-k)),k][i],high-(rim?.009:0),z*layer,c]
  });
  const pt=([x,k,z],n)=>[(n?k:x)*layer,z*layer];
  const edge=(a,b)=>wall(a,b,0x52b7d5,0x15619a,high-.009);
  edge(pt(rows[0]),pt(rows[0],1));
  edge(pt(rows.at(-1)),pt(rows.at(-1),1));
  for(let j=1;j<rows.length;j++){
   edge(pt(rows[j-1]),pt(rows[j]));
   wall(pt(rows[j-1],1),pt(rows[j],1),0x276186,0x184a77,high-.009)
  }
 }
 // A darker bed in the split keeps the crack visible against snow.
 g.patch(1,banks.length-1,(u,v,i,j)=>{
  const [z,,,x,q]=banks[j];return [layer*(x+(2*i-1)*q),low+.012,z*layer,0x185583]
 });
 return g
};
function piece(k,site){
 if(W.atDesk?.(site)){
  if(k==='beacons'||k==='moss')return W.deskMark(k,site,true);
  if(k.startsWith('deliveries'))return W.deskDispatch(site,k==='deliveriesScope'||k==='deliveriesLoaf'||k==='deliveriesFlowers'||k==='deliveriesSeeds'||k==='deliveriesLetter'||k==='deliveriesPaper'||k==='deliveriesMate')
 }
 if(site==='glowwood'){
  if(k==='beacons')return W.treeLantern(true);
  if(k==='moss')return W.beadDew(true);
  if(k.startsWith('deliveries'))return W.moonLetter()
 }
 if(k==='roots'&&site==='dawnvale')return W.dawnTie(1,true);
 if(k==='moss'&&site==='airfield')return W.stratus(true);
 if(k==='moss'&&(site==='glasshouse'||site==='whitesail'||site==='reedbank'))return W.rainPuddle(site==='whitesail',true);
 if(k==='beacons'&&site==='whitesail')return W.bayBeacon(true);
 if(k==='moss'&&site==='millrace')return W.waterGrass(true);
 if(k==='moss'&&site==='atoll')return W.foreshorePool(true);
 if(k==='moss'&&site==='bluegrotto')return W.shorePool(true);
 if(k==='beacons'&&site==='bluegrotto')return W.starLantern(true);
 if(k==='moss'&&site==='saltmirror')return W.saltPool(true);
 if(k==='beacons'&&site==='saltmirror')return W.saltLight(true);
 if(k==='beacons'&&site==='riverlight'&&W.lotusLamp)return W.lotusLamp();
 if(['parcels','deliveries','deliveriesPair','deliveriesBlue'].includes(k)||site==='windcourt'&&k==='roots')return W.localGoal(k,site);
 if(/^type[0-5]$/.test(k))return W.gem(+k[4],null,site);
 const g=new Shape();
 if(k==='return'){
  // A fingertip-sized replica of the board. Rounded wood grains catch
  // the light separately, with a run of three in the local glaze colour.
  const glaze=W.theme[site]?.[2]||0x329e99;
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
   const x=i*.318,z=j*.318,c=i===j?mix(glaze,0x37bda5,.51):0xffedac;
   const ix=g.positions.length/3,n=16;
   for(const [r,y,k] of [[.131,.004,.38],[.145,.043,.63],[.145,.107,.87],[.124,.144,1.08]]){
    for(let a=0;a<n;a++){
     const b=PI*2*(a+.5)/n,sc=t=>Math.sign(t)*Math.pow(Math.abs(t),.45);
     const v=g.v(x+r*sc(cos(b)),y,z+r*sc(sin(b)),tint(y<.1?0xd78141:c,k*(1-.12*sin(b))));
     if(v>=ix+n){const next=v+(a===n-1?1-n:1);g.quad(v-n,next-n,next,v)}
    }
   }
   const m=g.v(x,.160,z,tint(c,1.1));
   for(let a=0;a<n;a++)g.indices.push(m,m-n+a,m-n+(a+1)%n)
  }
 }else if(k==='roots'){
  for(const dir of [-1,1])for(const side of [-1,1]) {
   const p=[side*.37,.105,side*dir*.37],q=[-side*.04,.203,side*dir*.023];
   g.tube(p,q,.086,.056,dir===1?0xffc467:0xff9b38);
   g.tube(p,[p[0],.112,p[2]*.44],.059,.022,0xffb83b);
   for(const j of [-1,1])g.ball(side*.33,.17,side*dir*.27+j*.082,.071,.06,.08,0xaddf34)
  }
 }else if(k==='moss'&&site==='mirrorice'){
  return W.thinIce(true);
 }else if(k==='moss'&&['falls','paddy','lagoon','windcourt','canal','citrus','glassbay','saltmirror'].includes(site)){
  for(let j=0;j<3;j++)stroke(g,[-.28,.155,.18*(j-1)],[.21+.1*(j%2),.155,.18*(j-1)],.063,0xb4ffff)
 }else if(k==='moss'||k==='blooms'){
  g.ball(0,.08,0,.379,.114,.39,0x398a29);
  for(let j=0;j<8;j++){const a=j*PI*.25;g.ball(.255*cos(a),.18,.27*sin(a),.151,.14,.141,j%2?0x8bd032:0x54af35)}
  if(k==='blooms')g.ball(0,.238,0,.14,.12,.14,0xffc143)
 }else if(k==='chimes'){
  // Face the tabletop lens. Match the flared brass lip, red striker
  // and jade saddle of the bell on a cell, including in silhouette.
  const rows=[[-.356,0,0xfffcbe],[-.316,.137,0xffd24b],[-.219,.212,0xffc32e],
   [-.062,.235,0xf69912],[.063,.271,0xe77f13],[.097,.334,0xffd847],
   [.155,.351,0xfff2a0],[.201,.316,0xe98b17],[.218,0,0x91451b]];
  g.ball(0,.141,.183,.39,.093,.188,0x0f6d62,17,6);
  g.ball(0,.195,-.354,.069,.06,.086,0xffe27e);
  g.patch(22,rows.length-1,(u,v,i,j)=>{
   const a=2*PI*u,[z,r,c]=rows[j];
   return [r*cos(a),.204+r*.626*sin(a),z+.053*sin(a),tint(c,.924-.16*cos(a)+.074*sin(a))]
  });
  g.ball(-.109,.353,-.194,.056,.027,.088,0xfffaac);
  g.ball(0,.262,.279,.082,.084,.099,0xf14723);
  stroke(g,[-.037,.357,.237],[.026,.321,.349],.033,0xff9754)
 }else if(k==='beacons'){
  g.box(0,.09,0,.57,.102,.65,0xc6452a);
  for(let j=0;j<4;j++){const a=PI*.5*(j+.5);g.ball(.35*cos(a),.196,.36*sin(a),.113,.087,.105,0xffdb82)}
  g.ball(0,.21,0,.217,.166,.226,0xfffbab);
 }else if(k==='pearls'||k==='shells'){
  for(let j=-4;j<=4;j++)g.tube([0,.075,.31],[.406*sin(.31*j),.159,.112-.49*cos(.31*j)],.043,.103,j%2?0xff9974:0xffddac);
  g.ball(0,.231,0,.16,.14,.16,0xffffff)
 }else if(k==='lines'||k==='relays'){
  stroke(g,[-.37,.112,0],[.37,.112,0],.067,0xffdd38);
  for(const d of [-1,1])for(const j of [-1,1])stroke(g,[.392*d,.112,0],[.235*d,.112,.168*j],.06,0xfff09b)
 }else if(k==='specials'){
  for(let j=0;j<5;j++)g.tube([0,.16,0],[.43*sin(1.257*j),.16,-.43*cos(1.257*j)],.165,.029,0xffd644)
 }else return W.charm(k,site);
 return g
}
// The count rises from the inlay and settles. Growing both pieces
// in the plane of the wood let the tool eat into the first digit.
function settle(a,f){
 a.factor=f;
 const d=a.has?max(0,f-1):0,s=f-.827*d,k=s*a.iconSize;
 a.icon.setScale(k,k,k);a.number?.setScale(s,s,s);
 if(!a.has)return;
 a.icon.setPosition(a.iconX,.187+.693*d,.076);
 a.number?.setPosition(.388,.187+.835*d,.022)
}
function tally(key,count){
 if(count==null)return '';
 return count===0&&!['sand','rainVeil','sunSeed'].includes(key)?'tick':String(count)
}
class Instruments {
 constructor(cc,camera,site,layer){
  this.cc=cc;this.cam=camera;this.site=site;this.layer=layer;this.solid=W.paint(cc);this.soft=W.paint(cc,true);
  this.buffers=new Map();this.slots=new Map();this.root=this.node(cc.director.getScene(),'Coastal·instruments');
 }
 node(parent,name){const a=new this.cc.Node(name);a.layer=this.layer;parent.addChild(a);return a}
 mesh(key,make){if(!this.buffers.has(key))this.buffers.set(key,this.cc.utils.createMesh(make(),undefined,{calculateBounds:true}));return this.buffers.get(key)}
 put(parent,key,make,x,y,z,scale=1,mat=this.solid){
  const n=this.node(parent,key),r=n.addComponent(this.cc.MeshRenderer);
  r.mesh=this.mesh(key,make);r.setSharedMaterial(mat,0);
  n.setPosition(x,y,z);n.setScale(scale,scale,scale);return n
 }
 // A short move within this very room keeps the physical instruments.
 // Park every carrier first. Never keep input, animation or layout state
 // from a completed board. A change of site destroys the whole assembly.
 stow(){
  this.root.active=false;
  this.data=null;
  for(const a of this.slots.values()){
   a.base.active=false;
   a.born=a.size=0;
   a.armed=a.down=false;
   settle(a,1)
  }
 }
 // Construct separate buffers on separate draws. Both layout() and
 // fast-forward use these exact keys, even halfway through a counter.
 *cut(key,count){
  if(count!=null){
   const salt=this.site==='saltmirror'&&key==='type3';
   const face=salt?'Salt vein':'Jetty';
   if(!this.buffers.has(face)){this.mesh(face,()=>bank(this.site,salt));yield}
   const tag=tally(key,count);
   if(!this.buffers.has('Amount-'+tag)){
    this.mesh('Amount-'+tag,()=>numeral(count,tag==='tick'));yield
   }
  }
  if(!this.buffers.has('Figure-'+key)){
   this.mesh('Figure-'+key,()=>piece(key,this.site));yield
  }
 }
 prepare(id,key,count){
  const a=this.slots.get(id);
  if(!a||a.key!==key){
   this.slot(id,key,count).base.active=false;
   return
  }
  // Buffer only. Creator needs an active renderer for the actual swap.
  if(count==null)return;
  const tag=tally(key,count);
  if(tag!==a.value)this.mesh('Amount-'+tag,()=>numeral(count,tag==='tick'))
 }
 slot(id,key,count){
  const has=count!=null;
  let item=this.slots.get(id);
  if(!item||item.key!==key){
    if(item){item.base.active=false;item.base.destroy()}
    const base=this.node(this.root,id),face=this.node(base,'Face');
    this.put(face,has?'wisp':'footprint',()=>{
      const g=new Shape();
      g.fade(.05,0,.079,has?1.33:.585,has?.614:.47,0x382239,.57,22);
      g.fade(.022,.01,.053,has?1.13:.472,has?.494:.31,0x39182b,.43,18);return g
    },0,0,0,1,this.soft);
    if(has){
     const salt=this.site==='saltmirror'&&key==='type3';
     this.put(face,salt?'Salt vein':'Jetty',()=>bank(this.site,salt),0,.023,0)
    }
    const shore=has&&(this.site==='atoll'||this.site==='kitehouse'||this.site==='airfield'||this.site==='millrace'||this.site==='glasshouse'||this.site==='whitesail'||this.site==='reedbank'||this.site==='glowwood'||W.atDesk?.(this.site));
    const iconX=has?(this.site==='airfield'?-.504:shore?-.527:-.554):0;
    const icon=this.put(face,'Figure-'+key,()=>piece(key,this.site),iconX,has?.187:.054,has?.076:.043,has?(this.site==='airfield'?.882:shore?1.023:1.09):1);
    this.slots.set(id,item={base,face,key,icon,iconX,iconSize:icon.scale.x,has,value:'',factor:1});
  }
  item.base.active=true;
  const tag=tally(key,count);
  if(tag!==item.value){
   if(!item.number)item.number=this.put(item.face,'Amount-'+tag,()=>numeral(count,tag==='tick'),.388,.187,.022);
   else {
    item.number.getComponent(this.cc.MeshRenderer).mesh=this.mesh('Amount-'+tag,()=>numeral(count,tag==='tick'));
    item.number.name='Amount-'+tag;
    item.born=Date.now();
   }
   item.value=tag
  }
  return item
 }
 // Unproject only at settlement. The planks, numbers and their cargo
 // have independent depth in the same render pass as the physical tiles.
 anchor(a,x,y,s,w,h,depth=0,roll=0){
  const c=this.cam,eye=c.node,f=h*.5/Math.tan(c.fov*PI/360);
  const u=(x-w*.5)/f,v=(h*.5-y)/f,z=depth||max(c.near*5,1.32);
  const p=new this.cc.Vec3(u*z,v*z,-z),q=eye.worldRotation,b=a.base;
  this.cc.Vec3.transformQuat(p,p,q);p.add(eye.worldPosition);
  b.setWorldPosition(p);b.setWorldRotation(q);
  const r=s*z/f;a.size=r;b.setScale(r,r,r);
  const angle=Math.atan(v)*180/PI,tilt=depth?(this.data?.pitch||74.5):80+angle;
  a.face.setRotationFromEuler(tilt,roll,0);
  a.face.setScale(1,1,depth?1:1/Math.sqrt(1+v*v));
 }
 arrive(t){
  for(const a of this.slots.values()){
   if(!a.base.active||!a.size)continue;
   const u=max(0,min(1,a.has?t*1.08:(t-.055)*1.066));
   const k=a.size*(.014+.986*u*u*(3-2*u)+.172*sin(PI*u)**2);
   a.base.setScale(k,k,k)
  }
 }
 layout(data){
  const {w,h,px,py,x,y,goals,moves,away}=data;
  this.data=data;
  const count=goals.length+(away?0:1),pitchX=data.plot?2.67:2.48,
    s=data.plot?min(32,w*.70/(count*pitchX)):min(40,(w-22)/(count*pitchX));
  const pitch=(data.pitch||74.5)*PI/180,f=h*.5/Math.tan(this.cam.fov*PI/360);
  // The shelf rests on the actual foreground geometry at this site.
  const near=away?(this.cam.node.worldPosition.y-(data.shelf||.235))/(sin(pitch)-(h*.5-y)/f*cos(pitch)):0;
  for(const a of this.slots.values())a.base.active=false;
  // Creator 3.8 updates an existing renderer model only while enabled.
  // Reopen the empty rack first. slot() enables each carrier before
  // changing its mesh, including the first frame after a won-board retry.
  this.root.active=true;
  for(let i=0;i<count;i++){
    const [k,v,figure]=i<goals.length?goals[i]:['sand',moves];
    // A clear channel down the middle for the paddle steamer, then
    // a low arch with the middle count to starboard, clear of the stern.
    const lock=this.site==='boatlift'&&away&&count>1&&count<=3;
    const xx=lock?x+(count===3?[-123,49,137][i]:(i-.5)*246):x+(i-(count-1)*.5)*s*pitchX;
    const anchorY=lock?y+(i===1&&count===3?11:-8):y+((i%2)*2-1)*2;
    const plane=lock?(this.cam.node.worldPosition.y-(data.shelf||.235))/(sin(pitch)-(h*.5-anchorY)/f*cos(pitch)):near;
    this.anchor(this.slot(k,figure||k,v),xx,anchorY,s,w,h,away?plane:0,(i%2?1:-1)*2.7)
  }
  this.anchor(this.slot('pause','pause'),px,py,41,w,h);
  if(away){
   const lower=h-66-(data.inset||0),edge=data.track?38:47;
   this.anchor(this.slot('guide','guide'),w-px,py,46,w,h);
   this.anchor(this.slot('explore','explore'),edge,lower,51,w,h);
   this.anchor(this.slot('hint','hint'),w-edge,lower,48,w,h);
   this.anchor(this.slot('sand','sand',moves),w/2-(data.tool&&!data.track?49:0),lower,40,w,h,0,-2.2);
   if(data.tool)this.anchor(this.slot('tool',data.tool,data.charges),w/2+(data.track?82:49),lower,40,w,h,0,2.2)
  }
 }
 returnModel(){
   if(!this.root.active){
     for(const a of this.slots.values())a.base.active=false;
     this.root.active=true
   }
   this.anchor(this.slot('return','return'),195,778-(this.data?.inset||0),51,390,844,0,-5)
 }
 pulse(id,down){
  const a=this.slots.get(id);if(!a)return;
  a.down=down;
  if(!down)a.born=Date.now()
 }
 tick(reduce=false){
  const now=Date.now();
  for(const a of this.slots.values()){
   if(!a.base.active)continue;
   const t=(now-(a.born||0))/395,f=a.down?.82:a.armed?1.18:reduce||t>1?1:1+.116*sin(PI*t);
   if(f!==a.factor)settle(a,f)
  }
 }
 dispose(){
  if(this.cc.isValid(this.root,true)){this.root.active=false;this.root.destroy()}
  for(const b of this.buffers.values())b.destroy();this.solid.destroy();this.soft.destroy();
  this.buffers.clear();this.slots.clear()
 }
}
// A narrow display crops a different strip of the design view. The
// hit layer, the carved counters and the occlusion test use these same
// anchors. Resolve a single delivery before building its 3D miniature.
function goalKey(s,key,frame){
 if(key!=='deliveries')return key;
 if(s.region==='canal'||s.region==='cliffmarket')return W.boatGoal?.(s,frame)??key;
 return W.dispatchFigure?.(key,s,frame)??key
}
function rowGoals(s,frame){
 return s.targets.map(({key,remaining})=>[key,frame?.goalsAfter?.[key]??remaining,goalKey(s,key,frame)])
}
function railSpace(s,inset){
  const room=['dawnvale','saltmirror','cliffmarket','bluegrotto','atoll','kitehouse','airfield','millrace','glasshouse','whitesail','reedbank','glowwood','kilnyard','starcape','bakehouse','flowercart','cloudrail','steamer','darkroom','playhouse','boatlift','springsteps','flowerclock','firclock','beegarden','dyebrook','bambooyard','elephantbend'].includes(s.region)?Math.min(17,Math.max(0,(inset-36)*.455)):0;
  const track=['cloudrail','steamer','darkroom','playhouse','boatlift','springsteps','flowerclock','firclock','beegarden','dyebrook','bambooyard','elephantbend'].includes(s.region);
  return {room,track,floorInset:inset-room}
}
W.playCounters=Object.freeze({goalKey,rowGoals,railSpace,settle});
W.Instruments=Instruments;
W.goalFigure=piece;
W.reliefNumber=numeral;
})();
