/* A mahogany field camera built about its ground glass. The traveller
 * looks down -Z. The plate stays on Z=0 while the front standard travels.
 * All three views share these meshes: the last quay, the studio, and the
 * little folding stage. No photographs are read from the device. */
(function(W){
'use strict';
const {PI,cos,sin,max,min,hypot,sqrt,atan}=Math,D=180/PI,T=2*PI;
const {Shape,tint,mix,smooth,clip}=W;
const {slab,mount,ease}=W.breakfast;
const oak=0x95542e,stain=0x683926,wheat=0xe3a561,cream=0xffeabf;
const leather=0x233e48,teal=0x3e6e73,brass=0xd39647,honey=0xffd47b;
const aperture=[2.076,1.384],focal=1.487,park=.879,maxDraw=2.141;
function flange(g,x,y,z,r,d,c,inner=.78){
 g.patch(22,5,(u,v,i,j)=>{
  const a=T*u,l=.892+.181*sin(a-.672),p=[1,1,.92,inner,inner,.994][j];
  const w=r*p,h=d*[0,.711,1,1,.024,0][j];
  return [x+w*cos(a),y+w*sin(a),z+h,tint(c,l*[.795,.915,1.087,.952,.592,.712][j])]
 })
}
function wood(g,x,y,z,w,h,d,r,mid,face){
 const b=new Shape();slab(b,0,0,0,w,d,h,r,mid,face,tint(mid,.641),min(d*.26,.031),4);
 const v=b.positions;
 for(let i=0;i<v.length;i+=3){const t=v[i+1];v[i+1]=-v[i+2];v[i+2]=t-d/2}
 mount(g,b,x,y,z,1)
}
function gate(g,z,w,h,p,d,c=oak){
 wood(g,0,h/2+p/2,z,w+2*p,p,d,.035,stain,c);
 wood(g,0,-h/2-p/2,z,w+2*p,p,d,.035,stain,c);
 for(const k of [-1,1]){
  wood(g,k*(w/2+p/2),0,z,p,h,d,.032,stain,tint(c,k>0?.886:1.024));
  for(const j of [-1,1]){
   const a=k*(w/2+p*.43),b=j*(h/2+p*.44);
   g.ball(a,b,z+.5*d,p*.196,p*.196,.013,brass,9,4)
  }
 }
}
function lensboard(){
 const g=new Shape;
 wood(g,0,0,0,1.691,1.344,.138,.131,stain,0xad6e40);
 wood(g,0,.027,-.104,1.445,1.187,.124,.096,oak,stain);
 for(const side of [-1,1]){
  g.box(side*.719,-.689,0,.099,.432,.168,brass);
  g.box(side*.71,-.869,0,.231,.162,.484,stain);
  if(side>0)g.ball(side*.834,-.761,.038,.113,.152,.152,brass,16,9)
 }
 g.tube([0,0,-.379],[0,0,.052],.417,.463,leather,32);
 flange(g,0,0,-.196,.496,.061,brass,.859);
 flange(g,0,0,-.299,.453,.103,teal,.897);
 flange(g,0,0,-.431,.431,.151,oak,.806);
 flange(g,0,0,-.44,.404,.047,brass,.832);
 g.ball(0,0,-.361,.351,.351,.131,(x,y,z)=>mix(0x132d43,0x5db4b8,smooth(.513-.43*x-.437*y+.28*z)),24,13);
 g.ball(-.14,.15,-.468,.073,.059,.009,0xc7f5e6,9,5);
 return g
}
function bellows(){
 const g=new Shape;
 // Alternating leather folds share vertices at all four corners.
 for(let side=0;side<4;side++){
  const corner=[[1,1],[-1,1],[-1,-1],[1,-1],[1,1]];
  const [a,b]=corner[side],[c,d]=corner[side+1];
  g.patch(5,22,(u,v,i,j)=>{
   const fold=j%2?.053:-.029;
   const w=1.118-.39*v+fold,h=.736-.132*v+fold;
   const color=mix(leather,teal,.122+.463*(1-v)+.042*cos(4.34*j));
   return [w*(a+(c-a)*u),h*(b+(d-b)*u),-v,tint(color,(j%2?1.081:.59)*[1.16,1.024,.723,.862][side])]
  })
 }
 return g
}
// Twelve teeth engage at half pitch when the standard is parked.
const drive=.147,teeth=12,pitch=T*drive/teeth,first=park-9.5*pitch;
const lift=1.505,axle=.052,rollerR=.082;
function woodwork(){
 const g=new Shape,[w,h]=aperture;
 gate(g,-.04,w,h,.198,.248,0xbc7543);
 gate(g,.073,w-.025,h-.021,.046,.036,wheat);
 // A velvet collar protects the dark slide as it leaves the gate.
 for(let j of [-1,1]){
  g.box(j*1.158,.004,.09,.073,1.358,.039,brass);
  g.box(j*1.156,.506,.118,.164,.242,.05,stain);
  g.ball(j*1.163,.508,.146,.049,.043,.021,honey);
  g.box(j*.71,-1.026,-1.072,.152,.123,2.612,0x654231);
  g.box(j*.71,-.967,-1.072,.053,.034,2.573,honey);
  g.box(j*1.15,-.936,.02,.133,.277,.116,brass)
 }
 slab(g,0,-1.29,-.965,2.568,.217,2.885,.146,stain,oak,leather,.046,5);
 g.box(0,-1.162,.439,1.017,.103,.086,stain);
 g.box(0,-1.164,.493,.887,.062,.031,brass);
 g.box(0,-.976,-1.108,.143,.083,2.194,0x645041);
 for(let j=0;j<28;j++)g.box(0,-.918,-first-j*pitch,.135,.041,.027,brass);
 return g
}
function shade(){
 const g=new Shape;
 // The linen pulls out from the top. Keep a fixed upper hem while the
 // lower rail travels. The leather dark slide sits inside the camera.
 g.patch(30,6,(u,v)=>{
  const x=2.111*(u-.5),w=.014*sin(5*T*u+.931)+.009*sin(9*T*u+.37);
  return [x,-v,.013*v*w+.026*w,tint(0x26515e,.949+.163*v-.194*cos(5*T*u)+.053*sin(13*T*u))]
 });
 return g
}
function hem(){
 const g=new Shape;
 wood(g,0,0,0,2.167,.058,.075,.022,0x653c2b,0xbf7c38);
 wood(g,0,-.027,.027,.354,.07,.089,.027,stain,brass);
 return g
}
function roller(){
 const g=new Shape;
 g.tube([-1.197,0,0],[1.197,0,0],.082,.082,teal,24);
 g.tube([-1.156,0,.072],[1.156,0,.072],.013,.013,wheat,8);
 for(const d of [-1,1]){
  g.tube([1.096*d,0,0],[1.184*d,0,0],.096,.096,brass,16);
  g.ball(d*1.203,0,0,.043,.101,.101,brass,14,7)
 }
 return g
}
function gear(){
 const g=new Shape;
 const r=drive;
 g.tube([-.846,0,0],[.811,0,0],.037,.037,leather,12);
 g.tube([-.088,0,0],[.088,0,0],.131,.131,stain,24);
 g.tube([-.946,0,0],[-.733,0,0],r*.83,r*.83,stain,17);
 for(let i=0;i<teeth;i++){
  const a=T*i/teeth;
  g.tube([-.086,r*cos(a),r*sin(a)],[.086,r*cos(a),r*sin(a)],.022,.022,brass,8);
  g.tube([-.972,r*cos(a),r*sin(a)],[-.877,r*cos(a),r*sin(a)],.026,.027,brass,7)
 }
 g.ball(-.976,0,0,.057,.143,.143,brass,18,9);
 g.ball(-1.028,.072,.004,.021,.03,.029,leather,8,5);
 return g
}
function stand(ground=-3.57){
 const g=new Shape;
 // The nearest leg splits away from both rails of the sliding front.
 g.turned(0,-1.576,-.731,[[.134,-.182,stain],[.214,0,leather],[.42,.086,brass],
  [.483,.106,oak],[.467,.259,stain],[.383,.289,0xd79656]],18);
 g.tube([0,-1.513,-.731],[0,-2.089,-.731],.053,.065,leather,12);
 g.ball(0,-2.089,-.731,.089,.064,.089,brass);
 for(let j=0;j<3;j++){
  const a=T*j/3-PI*.5,p=[.188*cos(a),-1.514,-.731+.188*sin(a)],q=[1.17*cos(a),ground+.066,-.731+1.17*sin(a)];
  const at=k=>p.map((v,i)=>v+(q[i]-v)*k);
  g.tube(p,q,.093,.071,0xb0693a,11);
  g.tube([0,-2.089,-.731],at(.422),.031,.024,stain,8);
  g.tube(at(.39),at(.45),.096,.094,brass,10);
  g.tube(at(.672),at(.753),.092,.091,brass,10);
  g.ball(...q,.083,.066,.079,leather,11,6)
 }
 return g
}
function glassSheet(){
 const g=new Shape(),[w,h]=aperture;
 g.panel([-w/2,-h/2,0],[w/2,-h/2,0],[w/2,h/2,0],[-w/2,h/2,0],0xfff6de);
 g.uvs=[0,0,1,0,1,1,0,1];
 return g
}
function focus(distance){
 // Both distances measured from the centre of the lens.
 const nearest=focal*maxDraw/(maxDraw-focal);
 const object=max(nearest,distance);
 const image=focal*object/(object-focal);
 return {object,image,fov:2*D*atan(aperture[1]*.5/image)}
}
function pose(draw,open){
 const d=min(maxDraw,max(park,draw));
 const shift=clip(open);
 return {
  body:[[0,0,0]],stand:[[0,0,0]],seat:[[0,0,-d]],
  cloth:[[0,0,-.159],[1,1,d-.222]],
  pinion:[[0,-.762,-d],null,[(park-d)*D/drive,0,0]],
  dark:[[0,.838,.134],[1,1.586-lift*shift,1]],
  hem:[[0,-.748+lift*shift,.156]],
  roll:[[0,.838,axle],null,[-shift*lift*D/rollerR,0,0]],
  ground:[[0,0,0]]
 }
}
function frameSet(floor){
 return {body:woodwork(),stand:stand(floor),seat:lensboard(),cloth:bellows(),
  pinion:gear(),dark:shade(),roll:roller(),hem:hem(),ground:glassSheet()}
}
function aim(t,length){
 const f=focus(length),extension=ease(.054,.508,t),lock=ease(.532,.773,t);
 const d=min(maxDraw,park+extension*(f.image-park)+.189*extension*(1-lock));
 const aperture=ease(.19,.491,t),shutter=ease(.753,.793,t)*(1-ease(.82,.874,t));
 return {...f,draw:d,pieces:pose(d,aperture),aperture,shutter}
}
function set(n,[p,size,angles]){
 n.setPosition(...p);
 if(size)n.setScale(...size);
 if(angles)n.setRotationFromEuler(...angles)
}
W.fieldGlass={frameSet,aperture,focal,park,maxDraw,focus,aim,pose,set,gear:{drive,pitch,first,teeth,lift,rollerR}};
})(window.WindSpace);
