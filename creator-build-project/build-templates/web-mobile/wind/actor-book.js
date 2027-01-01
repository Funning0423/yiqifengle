/* The same cut paper from the drying line, in stage units. A double
 * crease opens the flats. The wing rotates around the pin on the print.
 * No string is anchored to a fixed point on the screen. */
(function(W){
'use strict';
const {Shape,tint,clip}=W,{PI,sin,cos,hypot,abs,max,min}=Math,T=2*PI,D=180/PI;
const {mount,ease}=W.breakfast;
const book=W.contactBook,oak=W.playhouseBird;
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const scale=(a,n)=>[a[0]*n,a[1]*n,a[2]*n];
const mix=(a,b,t)=>a+(b-a)*t;
const spin=([x,y,z],a)=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),z];
const coord=([x,h,d])=>[x,-d,h];
const pivot=coord(oak.pin),seat=book.foot;
const place=[0,2.684,-12.46],size=3.092;
const paper=p=>add(place,scale(p,size));
const top=paper([0,seat,0])[1];
const hinge=[[-.524,.002,0],[.524,.002,0],[0,.007,-.184],[0,.007,.184]];
const pins=[[-.162,.155,-.267],[.319,.139,.06],[.012,.077,.292]].map(coord);
function movingWing(){
 const g=new Shape,src=new Shape;
 oak.wing(src);book.vertical(g,src,-pivot[0],-pivot[1],-pivot[2],1);
 return g
}
// The convex lower edge supports every small bow. Derive it from the
// actual wood so feet remain on the stage at the extreme inclinations.
function rocker(g){
 const points=[],p=g.positions;
 for(let i=0;i<p.length;i+=3)if(p[i+1]<-.158)points.push([p[i],p[i+1]]);
 points.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 const hull=[];
 for(const q of points){
  if(hull.length&&q[0]===hull[hull.length-1][0])continue;
  while(hull.length>1){
   const a=hull[hull.length-2],b=hull[hull.length-1];
   if((b[0]-a[0])*(q[1]-b[1])>(b[1]-a[1])*(q[0]-b[0]))break;
   hull.pop()
  }
  hull.push(q)
 }
 return a=>{
  const c=cos(a),s=sin(a);let v=0;
  for(const [x,y]of hull)v=min(v,x*s+y*c);
  return -v
 }
}
const foot=rocker(book.sparrow(true));
// The puppeteer lifts the bird as the camera climbs. Apply the same
// hinge to the wooden body, the wing pin and each end of a thread.
// Express Rx(-rise) Rz(roll) in the Creator node's Y-Z-X order.
function suspension(n,rise,roll){
 if(!rise){n.setRotationFromEuler(0,0,roll*D);return}
 const c=cos(rise),s=sin(rise),a=cos(roll),b=sin(roll);
 n.setRotationFromEuler(-D*Math.atan2(s,c*a),D*Math.atan2(s*b,a),D*Math.asin(c*b))
}
function pose(at,t,signal={},intro=1){
 const fold=book.fold(at),{point}=fold;
 const grab=clip(signal.held||0),skew=signal.steer||0;
 const ring=signal.ring||0,angle=signal.bow||0,flight=signal.flight||0;
 const wave=signal.wave||0,bow=clip(angle+.117*ring+.236*grab+.043*skew,-.119,.449);
 const beat=ease(0,.89,intro),spring=beat===1?0:sin(PI*beat);
 const lean=(bow+.096*skew-.032*wave)*beat-.267*spring;
 const wing=(.142+.154*wave+.482*grab+.41*ring+.76*flight)*beat+.913*spring;
 const radius=mix(.674,.941,beat);
 const lifted=clip(signal.lift||0)*beat,rise=1.112*lifted;
 const raised=([x,y,z])=>[x,y*cos(rise)+z*sin(rise),z*cos(rise)-y*sin(rise)];
 const y=seat+radius*foot(lean)+lifted*(.069+.048*grab);
 const near=[.766+skew*.238-.147*ring,y+.228*flight, .747+.081*flight-.12*lifted];
 const stance=book.perch.map((a,i)=>mix(a,near[i],beat));
 stance[1]+=.237*spring;
 const part=p=>add(stance,raised(spin(scale(p,radius),lean)));
 const tip=part(pivot),feather=p=>add(tip,raised(spin(scale(p,radius),lean+wing)));
 const arm=lean*.604+ring*.039,delta=-skew*.241;
 const head=[stance[0]-.069*skew-lifted*(.346+.103*skew),1.242+.173*grab+.227*spring,stance[2]+.157];
 const opening=min(1,beat*6);
 const tips=hinge.map(([x,y,z])=>add(head,spin([(x*cos(delta)+z*sin(delta))*opening,y,(z*cos(delta)-x*sin(delta))*opening],arm)));
 const hooks=[part(pins[0]),part(pins[1]),part(pins[2]),feather([.237,.012,-.053])];
 const lines=hooks.map((p,i)=>[p,tips[i]]);
 const u=ease(.071,.875,at);
 const rock=.045*sin(t*1.071)*u;
 const centre=add(book.ship,[u*.124*sin(.611*t)+(signal.leaving||0),.014*sin(t*1.384)*u,0]);
 const wheel=add(centre,spin(book.wheel,rock));
 // On the camera move the open spread comes to the player's end of
 // the table. All four leaves, the hinge, the rig and its cargo use
 // the same reference point on the front edge. Keep it on the wood.
 const model=size*(1-.491*lifted);
 const offset=lifted*.654,fore=mix(place[2],-7.171-book.levels[3]*model,lifted);
 const base=top-seat*model;
 const world=q=>[offset+q[0]*model,base+q[1]*model,fore+q[2]*model];
 const holding=[(2.245-offset)/model,(9.068-base)/model,(-6.245-fore)/model].map((x,i)=>x-fold.planes[3][i]);
 return {fold,world,model,holding,stance,wing,rise,feather,lean,tip,radius,head,arm,delta,lines,centre,wheel,rock,beat,part,point,opening,
  sail:signal.sail||0,paddle:signal.paddle||0}
}
function crossbar(){
 const g=new Shape();
 for(let i=0;i<4;i+=2)g.tube(hinge[i],hinge[i+1],.029,.032,0x924529,9);
 for(const p of hinge)g.ball(...p,.04,.035,.038,0xe8b051,10,6);
 g.turned(0,.009,0,[[.056,.005,0x546557],[.051,.052,0x1c6d68],[.022,.082,0xffc274]],10);
 return g
}
function tie(n,[a,b],reach=1,radius=1){
 const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];
 n.active=reach>.001;
 if(!n.active)return;
 n.setPosition(...a);
 n.setRotationFromEuler(-Math.atan2(y,hypot(x,z))*D,Math.atan2(x,z)*D,0);
 n.setScale(radius,radius,hypot(x,y,z)*reach)
}
// A pair of interleaved cut-paper breakers. The wheel drops behind the
// pale lip and rides in front of the darker strip. The last section
// unfolds under the bow when the passenger hands the sails to the ship.
function breakers(j){
 const g=new Shape();
 const shore=j?0x478982:0x30666d,foam=j?0xb0e3cd:0x87c5c1;
 const rim=u=>(.414-.083*j+.036*sin(11*PI*u+j*1.1)+.011*sin(22*PI*u-j))*
  (.136+.864*Math.sqrt(ease(0,.091,min(u,1-u))));
 const pt=(u,v,z)=>[u*2.186,v*rim(u),z];
 for(const z of [0,-.024]){
  g.patch(99,6,(u,v)=>[...pt(u,v,z),tint(shore,.608+.472*v+.029*sin(31*u+j))]);
  g.patch(99,1,(u,v)=>[...pt(u,.947+.053*v,z+(z?-.001:.001)),foam])
 }
 g.patch(99,1,(u,v)=>[...pt(u,1,-.024*v),foam]);
 for(const u of [0,1])g.panel(pt(u,0,0),pt(u,0,-.024),pt(u,1,-.024),pt(u,1,0),shore,foam);
 return g
}
function theatre(o){
 const {s,part}=o;
 const front={};
 for(let layer=0;layer<4;layer++){
  const frame=layer===3?front:{};
  const m=part(['开本 · 湖水','开本 · 山影','开本 · 圆拱','开本 · 纸浪'][layer],false,n=>{
   const f=s.pose.fold;
   n.setPosition(...s.pose.world(f.planes[layer]));
   const d=s.pose.model;n.setScale(d,d,d);n.setRotationFromEuler(f.tilt*D,0,0);
   n.active=!s.sheetsAway
  });
  m.holds=frame;
  for(const side of [0,1]){
   if(layer===3)continue;
   const shape=[book.base,book.foothills,book.arches][layer](side);
   mount(m,shape,0,0,[0,.009,.041][layer],1)
  }
  if(layer>0){
   const pleat=part('小剧场 · 折痕 '+layer,false,n=>{
    n.active=!s.sheetsAway&&s.pose.fold.reach>.011;
    const ratio=s.pose.fold.reach/book.levels[3];
    const edge=book.levels[layer]-book.levels[layer-1];
    n.setScale(1,1,ratio*edge);
    n.setPosition(0,seat,-edge*ratio)
   });
   pleat.restOn=frame;
   pleat.box(0,-.011,.5,book.width*2,.021,1,layer%2?0xbf8146:0xd79b5c)
  }
 }
 function actor(name,shape,run,parent=front){
  const g=part('小剧场 · '+name,false,(n,t,v)=>run(n,s.pose,t,v));
  g.restOn=parent;
  mount(g,shape,0,0,0,1);
  return g
 }
 const base=part('小剧场 · 前沿的纸浪',false,n=>{
  n.active=s.pose.fold.reach>.038;
  n.setPosition(0,seat,0);n.setScale(1,1,s.pose.fold.reach/book.levels[3])
 });
 base.restOn=front;
 base.box(0,-.019,.492,book.width*2,.037,.984,0xc68447);
 // The hinge group needs an actual mesh. A thin return below the
 // lower margin of the paper travels with the last fold.
 const frontPiece=o.list.find(g=>g.holds===front);
 frontPiece.box(0,seat-.018,-.009,book.width*2,.031,.027,0x995229);
 for(let j=0;j<2;j++){
  actor('木浪 · '+(j?'近岸':'远岸'),breakers(j),(n,p,t,v)=>{
   const show=ease(.223,.901,p.fold.reach);
   n.active=show>.001;
   if(!n.active)return;
   const x=v?.reduced||s.reduced?0:.03*sin(1.712*t+j*PI);
   const extra=max(0,p.centre[0]-book.ship[0]-.15);
   n.setPosition(-1.989+x,seat,j?.297:.066);
   n.setScale(1+(extra+.034*j)/2.186,show*(1+.052*sin(p.paddle*3+j)),1)
  })
 }
 actor('汽船',book.littleBoat(),(n,p)=>{
  n.setPosition(...p.centre);n.setRotationFromEuler(0,0,p.rock*D)
 });
 actor('船舷的水轮',book.paddle(),(n,p)=>{
  n.setPosition(...p.wheel);n.setRotationFromEuler(0,0,(p.paddle+p.rock)*D)
 });
 actor('白桦木鸟',book.sparrow(true),(n,p)=>{
  n.setPosition(...p.stance);suspension(n,p.rise,p.lean);
  n.setScale(p.radius,p.radius,p.radius)
 });
 actor('木鸟 · 翅根铜钉',movingWing(),(n,p)=>{
  n.setPosition(...p.tip);suspension(n,p.rise,p.lean+p.wing);
  n.setScale(p.radius,p.radius,p.radius)
 });
 const shaft={},seatPin=new Shape;
 seatPin.ball(0,0,0,.037,.027,.037,0x80472c);
 actor('提线 · 横轴',seatPin,(n,p)=>{
  n.active=p.beat>.019;
  n.setPosition(...p.head);
  n.setRotationFromEuler(0,0,D*p.arm)
 }).holds=shaft;
 actor('提线 · 十字木',crossbar(),(n,p)=>{
  n.setScale(p.opening,1,p.opening);
  n.setRotationFromEuler(0,p.delta*D,0)
 },shaft);
 for(let j=0;j<4;j++){
  const wire=new Shape;
  wire.tube([0,0,0],[0,0,1],.0041,.0046,j%2?0x784a35:0x9c6643,6);
  actor('提线 · '+(j+1),wire,(n,p)=>{
   const rise=ease(.061,.3,p.beat);
   tie(n,p.lines[j],1,rise);n.active=rise>.019
  })
 }
 const slip=new Shape;
 slip.tube([0,0,0],[0,0,1],.007,.007,0x784128,6);
 actor('提线 · 从吊杆到十字木',slip,(n,p)=>{
  tie(n,[p.head,p.holding],1,ease(0,.22,p.beat));
  n.active=p.beat>.021
 });
 const shade=part('小剧场 · 木浪下的影子',true,n=>{
  const p=s.pose;
  const rise=ease(.223,.901,p.fold.reach);
  n.active=rise>.001;
  if(!n.active)return;
  const ext=max(0,p.centre[0]-book.ship[0]-.15);
  n.setScale(1+ext/2.186,1,rise);
  n.setPosition(-.934+.5*ext,seat+.006,.241)
 });
 shade.restOn=front;
 shade.fade(0,0,0,1.411,.236,0x7c4125,.594);
 const g=part('小剧场 · 木鸟脚边的影子',true,n=>{
  const {stance,beat}=s.pose;
  n.active=beat>.17;
  n.setPosition(stance[0],seat+.009,stance[2]+.091+.107*s.pose.rise);
  n.setScale(beat,1,beat)
 });
 g.fade(0,0,0,.416,.163,0x733720,.516);g.restOn=front
}
W.actorBook=Object.freeze({place,paper,size,top,pose,hinge,foot,coord,pivot,tie,suspension,movingWing,crossbar,theatre});
})(window.WindSpace);
