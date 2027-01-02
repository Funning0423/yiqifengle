/* The travel chapters share Creator's scene and GPU context. A chapter
 * owns its resources until dispose. All positions of the playing field,
 * including the touch map, come from one physical 7x7 plane. */
(()=>{'use strict';
const W=window.WindSpace,{Shape,tint,mix,rgb,clip,smooth,theme,createNode,noise,random}=W;
const {sin,cos,abs,min,max,sqrt,hypot,PI,pow}=Math,TAU=2*PI,RAD=PI/180;
const keyOf=t=>t.post?t.post+':'+t.layers:t.type+':'+(t.special||'');
const cOut=t=>1-(1-t)**3;
const bounce=t=>1+(t-1)**2*(2.44*(t-1)+1.44);
/** Pigment breakup on the curved crowns. A single 256px seamless
 * swatch per garden. No camera-facing foliage cards or sky image. */
function leafWash(cc,own,kind='leaves'){
 if(!cc.Texture2D||typeof document==='undefined')return own(W.paint(cc));
 const canvas=document.createElement('canvas');
 const grove=kind==='distant',size=grove?64:256;
 canvas.width=canvas.height=size;
 const c=canvas.getContext('2d',{alpha:false,willReadFrequently:true}),R=random(8075323);
 if(!c)return own(W.paint(cc));
 const tex=own(new cc.Texture2D());
 // Distant leaves need low-frequency colour. Painting at their visual
 // scale avoids flicker while orbiting, without a screen-space blur.
 if(grove)c.scale(.25,.25);
 c.fillStyle=grove?'#e7e4ea':'#e4d6ce';c.fillRect(0,0,256,256);
 function dab(x,y,a,w,h,col){
  const dx=cos(a)*w,dz=sin(a)*w,f=sin(a)*h,t=cos(a)*h;
  c.fillStyle=col;
  const d=w+h;
  // Wrap the stroke at tile boundaries.
  for(let i=x<d?-1:0;i<=(x>256-d?1:0);i++)for(let j=y<d?-1:0;j<=(y>256-d?1:0);j++){
   const X=x-i*256,Y=y-j*256;
   c.beginPath();c.moveTo(X-dx,Y-dz);
   c.quadraticCurveTo(X-f-.22*dx,Y+t-.22*dz,X+dx,Y+dz);
   c.quadraticCurveTo(X+f+.32*dx,Y-t+.32*dz,X-dx,Y-dz);
   c.fill();
  }
 }
 if(kind==='felt'||kind==='dapple'){
  const fleck=kind==='felt';
  c.fillStyle=fleck?'#eff2e6':'#ebeee4';c.fillRect(0,0,256,256);
  for(let i=0;i<(fleck?1300:660);i++){
   const x=R()*256,y=R()*256,r=(fleck?2.8:6.2)*(.26+R());
   c.globalAlpha=(fleck?.35:.48)*(.5+.5*R());
   dab(x,y,.075*sin(y*.1)+R()*(fleck?2.64:1.92),r*1.15,r*(.27+R()*.51),
    R()<.51?'#ccd8c2':'#fffde6')
  }
  c.globalAlpha=1;
 }else if(kind==='stone'||kind==='plank'){
  const stone=kind==='stone';
  c.fillStyle=stone?'#dfdfeb':'#f6efed';c.fillRect(0,0,256,256);
  const palette=stone?['#b2b7d7','#c2c6e4','#c6d2ee','#d3e0eb','#e8eef9','#f5efff','#fcfdff']:
   ['#ceb7a1','#e6ceba','#e8dbd0','#f1e7df','#fff9f6','#fffdfa','#ffffff'];
  // The two materials share the sampler and lifetime. Rock uses broken
  // blue-violet brushwork. Wood gets narrow, wandering end-grain strokes.
  for(let pass=0;pass<3;pass++)for(let i=0;i<(pass===0?122:pass===1?634:1651);i++){
   const x=R()*256,y=R()*256,k=R()*(pass===0?31:pass===1?12:4.7)+1;
   const a=stone?.063*sin(y*.046)-.21+R()*.24:-.008+.012*cos(x*.05+y*.03);
   c.globalAlpha=stone?.69:.47;
   dab(x,y,a,k*(stone?1.15:1.82),stone?k*(.113+.36*R()):.31+.036*k,palette[Math.floor(7*R())]);
  }
  c.globalAlpha=1;
 }else{
 const palette=grove?['#cccfd3','#d3d3d4','#d9d8dc','#e2dfe0','#e6e3e1','#eeecea','#f3f2ec']:kind==='summer'?['#d1b9a8','#d9c0b5','#e6cdc6','#e0d7d3','#e9e2d5','#f8eade','#fff5ee']:
  ['#c29d9b','#cfb1a5','#e6cdc2','#ecdcd2','#f8eee4','#fff9f2','#fffefa'];
 for(let k=0;k<2;k++)for(let i=0;i<(grove?(k?60:26):(k?233:77));i++){
  const x=R()*256,y=R()*256,v=R()*Math.PI*2,r=grove?(k?14:28):(k?5:17),color=R()*5;
  for(let j=0;j<(k?9:8);j++){
   const a=v+2.4*j,b=R()*2.29*r;
   const h=r*(.56+.856*R()),tone=Math.max(0,Math.min(6,Math.floor(color+3*R()-.48)));
   dab(x+cos(a)*b,y+sin(a)*b,v*.35-.52+sin(a)*1.21,h,h*(.52+R()*.357),palette[tone]);
  }
 }
 }
 tex.reset({width:size,height:size,format:cc.Texture2D.PixelFormat.RGBA8888});
 tex.setFilters(cc.Texture2D.Filter.LINEAR,cc.Texture2D.Filter.LINEAR);
 tex.setMipFilter(cc.Texture2D.Filter.NONE);
 tex.setWrapMode(cc.Texture2D.WrapMode.REPEAT,cc.Texture2D.WrapMode.REPEAT);
 const data=c.getImageData(0,0,size,size).data;
 tex.uploadData(new Uint8Array(data.buffer));
 canvas.width=canvas.height=1;
 return own(W.paint(cc,false,tex));
}
function rounded(g,x,y,z,w,h,r,c,lip){
 const corners=4,d=[];
 for(let k=0;k<4;k++)for(let j=0;j<=corners;j++){
  const a=PI*.5*(k+j/corners),dx=cos(k*PI*.5+PI/4)>0?1:-1,dz=sin(k*PI*.5+PI/4)>0?1:-1;
  d.push([x+dx*(w-r)+r*cos(a),z+dz*(h-r)+r*sin(a),a]);
 }
 const mid=g.v(x,y,z,c);
 let k=mid+1;
 for(let [a,b,theta] of d){
  const m=.952-.06*sin(theta+.52);
  g.v(a,y,b,tint(c,m));g.v(x+(a-x)*1.037,y-.029,z+(b-z)*1.037,tint(lip,.95-.27*sin(theta+.62)));
 }
 for(let i=0;i<d.length;i++){
  let a=k+2*i,b=k+2*((i+1)%d.length);
  g.indices.push(mid,a,b);g.quad(a,a+1,b+1,b)
 }
}
// Directional chisel marks and cut corners catch the sun. A thin
// breathing gap keeps every socket readable even in a dusk palette.
// The objects in the goal holder and on the sorting desk use the same
// geometry. One knot per remaining tie. The cart is the only object that
// advances along the post line and the letter always faces the player.
function mail(tile){
 const g=new Shape(),blue=0x237d79,red=0xdc4031,paper=0xffefd3,gold=0xffc64a,wood=0x81402a;
 if(tile.post==='cart'){
  for(let s of [-1,1])for(let k of [-1,1]){
   g.tube([s*.232,.138,k*.214],[s*.389,.138,k*.214],.133,.123,0x333337,12);
   g.tube([s*.386,.138,k*.214],[s*.397,.138,k*.214],.072,.053,gold,10)
  }
  g.box(0,.179,0,.652,.108,.738,wood);
  rounded(g,0,.219,0,.362,.384,.098,gold,wood);
  g.box(0,.322,-.012,.619,.209,.631,blue);
  rounded(g,0,.446,-.012,.342,.364,.081,0x218d87,0x08494c);
  g.box(0,.422,.253,.327,.057,.192,red);
  for(let s of [-1,1])g.ball(s*.266,.426,.301,.064,.056,.076,gold,10,6);
  rounded(g,0,.519,-.018,.282,.199,.027,paper,wood);
  for(let s of [-1,1])g.tube([s*.267,.522,-.203],[0,.522,.018],.019,.02,0xad6d46,6);
  g.ball(0,.54,.01,.077,.05,.069,red,10,6);
  g.tube([-.33,.42,-.22],[-.33,.59,-.22],.032,.031,wood);
  g.panel([-.33,.592,-.277],[-.089,.592,-.277],[-.09,.592,-.427],[-.33,.592,-.427],red,0xff6242)
 }else{
  const n=tile.layers||1;
  g.box(0,.148,0,.686,.296,.622,0xba6736);
  rounded(g,0,.298,0,.386,.349,.046,0xf7ac52,wood);
  rounded(g,0,.338,0,.376,.341,.043,0xffd581,0xee9f52);
  g.box(0,.352,.012,.761,.035,.075,red);
  for(let x of n===1?[0]:[-.151,.151]){
   g.box(x,.354,0,.078,.044,.69,red);
   for(let s of [-1,1]){
    g.box(x,.174,s*.332,.074,.343,.035,0xbf302a);
    const edge=t=>[x+s*.126*sin(PI*t),.374+.071*sin(t*PI),.016+.072*sin(2*PI*t)];
    for(let i=0;i<9;i++)g.tube(edge(i/9),edge((i+1)/9),.025,.027,i>4?0xd82924:0xff5537,6)
   }
   g.ball(x,.426,.01,.048,.043,.049,gold,8,4)
  }
  g.box(.245,.366,.201,.147,.022,.184,paper,.173);
  g.ball(.246,.383,.197,.049,.021,.046,blue,9,4)
 }
 return g;
}
function seasonSeal(n){
 const g=new Shape(),spring=0x85c949;
 // Outer pair of leaves, pair of ice flowers and the last red silk knot.
 // All three states have a different silhouette as well as colour.
 for(let s of [-1,1]){
  for(let j=0;j<8;j++){
   const p=t=>[s*.436*sin(1.455*t),.142+.056*sin(PI*t),.419*cos(1.455*t)];
   g.tube(p(j/8),p((j+1)/8),.045,.047,j%3===1?0xe84c3c:0xc63321,7)
  }
  if(n>=2){
   let x=.348*s,z=-.336;
   for(let j=0;j<6;j++){
    let a=j*TAU/6;
    g.tube([x,.212,z],[x+.156*cos(a),.223,z+.156*sin(a)],.036,.024,0xc4ffff,6)
   }
   g.ball(x,.187,z,.112,.061,.109,0x3398bb,9,5);
   g.ball(x,.247,z,.06,.036,.061,0xf8ffff,8,4)
  }
  if(n===3){
   for(let j=0;j<3;j++){
    let z=.174-j*.142;
    g.ball(.383*s,.194,z,.105,.052,.142,j%2?spring:0x409154,9,5);
    g.ball(.379*s,.23,z-.037,.043,.024,.073,0xcbe65b,7,4)
   }
  }
 }
 for(let i=0;i<n;i++){
  let x=(i-(n-1)*.5)*.141;
  g.ball(x,.206,.398,.079,.074,.079,0xb03c2d,8,5);
  g.ball(x,.266,.413,.061,.057,.052,0xffdb68,9,5)
 }
 return g
}
function localPost(tile,site){return W.servicePiece?.(tile,site)??mail(tile)}
W.localGoal=(k,site)=>k==='roots'?seasonSeal(3):localPost({post:k==='parcels'?'box':'cart',layers:1,blue:k==='deliveriesBlue',pair:k==='deliveriesPair'},site);
function creaseAngle(lanes,cell){
 if(lanes)for(let lane of lanes){
  const j=lane.indexOf(cell);if(j<0||lane.length<2)continue;
  const k=min(j,lane.length-2),a=lane[k],b=lane[k+1];
  return (.538-Math.atan2(b%7-a%7,Math.floor(a/7)-Math.floor(b/7)))/RAD
 }
 return 0
}
W.creaseAngle=creaseAngle;
function mailTrack(cells,list){
 const g=new Shape(),umber=0x784129,tin=0x545563;
 for(let i=1;i<list.length;i++){
  const [x,y,z]=cells[list[i-1]],[u,h,v]=cells[list[i]],dx=u-x,dz=v-z;
  const p=(t,a,height)=>[x+dx*t-dz*a,y*(1-t)+h*t+height,z+dz*t+dx*a];
  for(let t of [.17,.5,.83])g.tube(p(t,-.343,.027),p(t,.343,.027),.048,.048,umber,5);
  for(let s of [-1,1]){
   g.tube(p(0,.227*s,.065),p(1,.227*s,.065),.038,.038,tin,7);
   g.tube(p(0,.227*s,.097),p(1,.227*s,.097),.014,.014,0xb7b4a0,5);
   g.tube(p(.421,.1*s,.097),p(.56,0,.097),.03,.03,0xffe082);
  }
 }
 const [x,y,z]=cells[list[list.length-1]];
 // A tall mast is visible in orbit. The pennant turns inward and
 // occupies the gap one half-cell behind the terminus in the play view.
 g.tube([x+.362,y,z-.18],[x+.362,y+.546,z-.18],.041,.03,umber);
 g.ball(x+.362,y+.571,z-.18,.059,.059,.059,0xffcb47,9,5);
 g.panel([x+.337,y+.54,z-.342],[x-.072,y+.53,z-.35],[x+.049,y+.42,z-.162],[x+.337,y+.405,z-.11],0xff493c,0xc61716);
 g.tube([x+.329,y+.528,z-.344],[x-.072,y+.52,z-.35],.018,.017,0xffcf6c);
 g.tube([x+.211,y+.48,z-.312],[x+.164,y+.453,z-.232],.029,.035,0xffecbd);
 return g
}
function chimeLine(pt){
 const g=new Shape();let p=pt(0);
 for(let i=1;i<=22;i++){
  const q=pt(i/22);
  g.tube(p,q,.029,.029,0x994d31,6);
  g.tube([p[0],p[1]+.022,p[2]],[q[0],q[1]+.022,q[2]],.018,.018,0xffda74,6);p=q;
 }
 for(const u of [0,.5,1]){
  const [l,h,k]=pt(u);
  g.ball(l,h,k,.073,.061,.073,0xbc5829,8,4);
  g.ball(l,h+.032,k,.057,.056,.057,u===.5?0x39f2e5:0xffed8e,8,5)
 }
 return g
}
function mark(kind,site){
 if(W.atDesk?.(site)&&(kind==='mist'||kind.startsWith('beacon')))return W.deskMark(kind,site);
 if(site==='dawnvale'&&/^root[123]$/.test(kind))return W.dawnTie(+kind[4]);
 if(site==='glowwood'){
  if(kind==='mist')return W.beadDew(false);
  if(kind.startsWith('beacon'))return W.lightBud()
 }
 if(site==='bluegrotto'&&kind.startsWith('beacon'))return W.starLantern(false);
 if(site==='airfield'&&kind==='mist')return W.stratus(false);
 if((site==='glasshouse'||site==='whitesail'||site==='reedbank')&&kind==='mist')return W.rainPuddle(site==='whitesail');
 if(site==='whitesail'&&kind.startsWith('beacon'))return W.bayBeacon(false);
 if(site==='millrace'&&kind==='moss')return W.waterGrass(false);
 if(site==='atoll'&&kind==='mist')return W.foreshorePool(false);
 if(site==='bluegrotto'&&kind==='mist')return W.shorePool(false);
 if(site==='saltmirror'&&kind==='beacon6')return W.saltLight(false);
 if(site==='saltmirror'&&kind==='mist')return W.saltPool(false);
 if(/^seal[123]$/.test(kind))return seasonSeal(+kind[4]);
 const g=new Shape(),r=random(101);
 if(/^root[123]$/.test(kind)){
  const n=kind==='root1'?1:2;
  if(kind==='root3'){
   // Gold binding and three visible buds mark a third layer without covering the fruit.
   g.ring(0,.111,0,.445,.043,0xe9a645,28);
   for(const x of [-.145,0,.145]){
    g.ball(x,.254,.382,.069,.078,.065,0x792e1d,8,5);
    g.ball(x,.297,.394,.045,.047,.042,0xffdd75,8,4)
   }
  }
  for(let j=0;j<n;j++)for(let s of [-1,1])for(let i=0;i<7;i++){
   function p(t){const x=(t-.5)*.77,z=s*(.414-.18*(2*t-1)**4)+.021*sin(12*t+s);return j?[z,.206+x*.096,x]:[x,.158-x*.084,z]}
   g.tube(p(i/7),p((i+1)/7),.052,.049,i%2?0x985026:0xb2622b,7);
   if(i===1||i===5){let q=p(i/7);g.ball(q[0],q[1]+.018,q[2],.07,.053,.074,0xffb74c,7,4)}
  }
 }else if(kind==='mist'){
  // A broken ring of vapour follows the relief under each token.
  for(let j=0;j<9;j++){
   const a=j*TAU/9,q=.76+.24*sin(4*a);
   g.ball(.352*cos(a),.076,.336*sin(a),.167*q,.043,.168*q,j%2?0x7bc7da:0xaedee4,10,5);
  }
  for(let j=0;j<3;j++)for(let i=0;i<13;i++){
   function ripple(t){let a=(j+t)*TAU/3;return [cos(a)*.437,.137+.016*sin(5*a),sin(a)*.436]}
   const u=i/14;
   g.tube(ripple(u),ripple((i+1)/14),.012+.044*sin(u*PI),.018+.041*sin(u*PI),i%3?0xc7f6fb:0xfaffef,6)
  }
 }else if(kind==='rime'){
  return W.thinIce(false);
 }else if(kind==='moss'){
  g.ball(.018,.063,.009,.449,.033,.42,0x619434,13,5);
  for(let i=0;i<16;i++){
   const a=i*PI/8,x=cos(a)*(.381+.047*sin(6*a)),z=sin(a)*(.386+.042*cos(5*a));
   g.ball(x,.129,z,.083,.053,.079,i%2?0x73be38:0x46822d,7,4);
   if(i%3===0)g.ball(x-.015,.167,z,.044,.026,.038,0xc8df59,6,3)
  }
 }else if(kind.startsWith('bell')){
  const left=max(1,min(5,Number(kind.slice(4))||1));
  const c=[0,0x8df2f2,0xffca48,0xff8558,0xff88a4,0xbda3ff][left];
  // The same little bell on the goal and on the corner of the token.
  // A vertical bell showed only its pin from the playing angle.
  g.ring(0,.172,0,.443,.049,c,32);
  const bell=W.goalFigure('chimes'),start=g.positions.length/3;
  for(let i=0;i<bell.positions.length;i+=3){
   const [x,y,z]=bell.positions.slice(i,i+3);
   g.positions.push(.268+.483*x,.546+.55*y,-.225+.476*z);
  }
  g.colors.push(...bell.colors);
  for(let i=0;i<bell.indices.length;i++)g.indices.push(start+bell.indices[i]);
  // The polished cord follows the outer arc, opposite the bell.
  // Keep the last bead in place. Each strike loses one from the tail.
  for(let i=0;i<left;i++){
   const a=3.99-.43*i,x=.412*cos(a),z=.412*sin(a);
   g.ball(x,.39,z,.091,.074,.091,0x205351,10,5);
   g.ball(x-.004,.442,z-.009,.067,.059,.067,0xfff1a5,10,5);
  }
 }else if(kind.startsWith('beacon')){
  const c=W.inks[+kind.slice(6)]??0xfff4a1;
  if(site==='riverlight'&&W.placeLotus){
   // Same folded petals on the plank, the HUD, and the little lesson.
   g.ring(0,.113,0,.452,.039,0xc45929,32);
   g.ring(0,.149,0,.441,.036,0xffdf78,32);
   W.placeLotus(g,.289,.513,-.278,.612);
   return g
  }
  for(let i=0;i<4;i++){
   let a=PI*(.5*i+.25),x=cos(a)*.506,z=sin(a)*.506;
   g.ball(x,.22,z,.103,.063,.106,c,8,4);
   g.ball(x,.259,z,.061,.04,.061,0xfff8c7,8,4);
  }
  g.ring(0,.128,0,.483,.06,0xffffb1,36);g.ring(0,.148,0,.461,.038,c,36);
 }
 return g
}

// Stand the carved pieces on edge for the looking-glass. This is a rigid
// rotation in world space, independent of orbit, with no camera-facing yaw.
// Hold each foot on the original surface and centre its footprint in its row.
// Cargo and magic arrows keep their standing orientation along the route.
function restProfile(p,angle,size){
 const points=new Float32Array(p.length/3*2);
 for(let i=0,j=0;i<p.length;i+=3){points[j++]=p[i+1];points[j++]=p[i+2]}
 return {points,angle,size,t:-1}
}
function setRest(ref,h,t,scale){
 if(h.t!==t){
  h.t=t;h.deg=t*h.angle;
  if(!t){h.lift=h.depth=0}
  else{
   const sn=sin(h.deg*RAD),cs=cos(h.deg*RAD),p=h.points;
   let base=Infinity,front=-Infinity,back=Infinity;
   for(let i=0;i<p.length;i+=2){
    const y=p[i],z=p[i+1],q=y*sn+z*cs;
    base=min(base,y*cs-z*sn);front=max(front,q);back=min(back,q)
   }
   h.lift=-base*scale;h.depth=-.5*(front+back)*scale;
  }
 }
 ref.n.setPosition(ref.x,ref.y+h.lift,ref.z+h.depth);
 ref.n.setRotationFromEuler(h.deg,0,0)
}
// The hats, leaves and open shells rest nearly horizontal. Faces, handles
// and shaped cutouts stand higher. Values follow the six local models.
const carved={
 coast:[27,24,40,37,44,35],snow:[24,52,31,51,43,29],rail:[47,42,23,28,32,23],
 cloud:[41,38,33,17,43,31],spring:[25,36,47,32,18,38],fjord:[49,39,41,48,24,30],
 oasis:[22,47,46,25,42,30],harbor:[46,24,51,51,24,42],mossgarden:[23,26,33,35,48,45],
 falls:[35,25,45,50,41,34],summit:[44,35,30,42,19,24],paddy:[32,42,47,16,44,28],
 lagoon:[47,49,28,24,47,40],clocktown:[20,42,50,49,47,30],lavender:[39,41,50,18,40,39],
 mirrorice:[34,31,49,27,48,39],bamboo:[22,46,48,22,50,47],
 postwood:[49,22,25,52,21,42],windcourt:[28,41,32,51,47,33],canal:[50,45,51,33,38,43],
 bistro:[22,32,24,46,49,16],citrus:[23,26,23,41,22,34],library:[37,26,51,44,48,39],
 glassbay:[47,32,51,52,37,45],riverlight:[37,28,48,35,54,31],
 dawnvale:[51,49,54,44,31,24],saltmirror:[42,17,24,43,39,22],
 cliffmarket:[25,19,38,22,27,25],bluegrotto:[25,21,33,22,25,11],
 atoll:[28,27,37,26,22,14],kitehouse:[23,23,14,19,34,10],
 airfield:[33,28,16,29,7,23],millrace:[26,31,17,20,9,20],
 glasshouse:[11,8,17,22,13,17],whitesail:[5,8,10,7,17,13],reedbank:[9,7,13,12,5,12],glowwood:[2,10,11,7,3,5],kilnyard:[3,14,7,4,6,6],starcape:[5,9,6,4,9,8],
 bakehouse:[3,7,4,8,9,6],flowercart:[6,5,4,12,5,13],cloudrail:[13,8,7,8,11,5],steamer:[10,6,12,10,12,7],darkroom:[8,5,6,9,8,11],playhouse:[11,5,7,9,6,12],
 boatlift:[10,7,9,6,8,5],springsteps:[6,11,8,10,4,7],flowerclock:[3,9,6,8,6,11],firclock:[9,6,8,8,3,7],
 beegarden:[11,12,9,10,9,16],dyebrook:[6,11,11,9,12,9],
 bambooyard:[12,7,13,9,8,13],elephantbend:[9,7,8,10,13,8]};
// Fold a little farther for taller objects. Only affects the low-angle
// view. Resting contact, playing size and touch centres stay together.
const keepsakeSize={beegarden:[.62,.572,.64,.65,.61,.622],dyebrook:[.52,.605,.624,.633,.525,.53],
 bambooyard:[.54,.594,.618,.619,.632,.56],elephantbend:[.581,.55,.631,.656,.58,.602]};

// Project the local, *solid* triangles down the direction of the window.
// The silhouettes live in a single scene-owned 192 x 96 atlas. No extra
// render target, camera, readback or texture update on idle/drag frames.
function shadeProof(shape,slot,rgba,n=48){
 const offset=(slot>>2)*n*n*4+(slot&3)*n;
 const raw=new Float32Array(n*n),blur=new Float32Array(n*n);
 // A little extra padding leaves room for both the light and its penumbra.
 const px=n/1.42,middle=.5*n-.5;
 if(shape){
  const v=shape.positions,index=shape.indices,p=new Float32Array(v.length);
  let low=Infinity;
  for(let j=1;j<v.length;j+=3)low=min(low,v[j]);
  for(let j=0;j<p.length;j+=3){
   const h=max(0,v[j+1]-low);
   p[j]=middle+px*(v[j]+.194*h);
   p[j+1]=middle+px*(v[j+2]+.236*h);
   p[j+2]=h
  }
  for(let i=0;i<index.length;i+=3){
   const a=3*index[i],b=3*index[i+1],c=3*index[i+2];
   const l=p[a],t=p[a+1],dx=p[b]-l,dz=p[b+1]-t,ex=p[c]-l,ez=p[c+1]-t;
   const det=dx*ez-dz*ex;
   if(abs(det)<1e-6)continue;
   const x0=max(0,Math.ceil(min(l,p[b],p[c]))),x1=min(n-1,Math.floor(max(l,p[b],p[c])));
   const z0=max(0,Math.ceil(min(t,p[b+1],p[c+1]))),z1=min(n-1,Math.floor(max(t,p[b+1],p[c+1])));
   for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
    const u=((x-l)*ez-(z-t)*ex)/det,k=((z-t)*dx-(x-l)*dz)/det;
    if(u<0||k<0||u+k>1)continue;
    const h=(1-u-k)*p[a+2]+u*p[b+2]+k*p[c+2];
    raw[z*n+x]=max(raw[z*n+x],.561+.439/(1+8*h))
   }
  }
 }else{
  for(let z=0;z<n;z++)for(let x=0;x<n;x++){
   const a=(x-middle)/px-.042,b=(z-middle)/px-.075;
   raw[z*n+x]=.871*clip(1-4.817*a*a-5.97*b*b)
  }
 }
 // A small soft contact core and a broader pool of bounced light.
 const row=new Float32Array(n*n);
 for(let k=0;k<5;k++){
  for(let z=0;z<n;z++)for(let x=1;x<n-1;x++){
   const i=z*n+x;
   row[i]=(.5*raw[i]+.25*(raw[i-1]+raw[i+1]))
  }
  for(let z=1;z<n-1;z++)for(let x=1;x<n-1;x++){
   const i=z*n+x;
   raw[i]=.5*row[i]+.25*(row[i-n]+row[i+n]);
   if(!k)blur[i]=raw[i]
  }
 }
 for(let z=0;z<n;z++)for(let x=0;x<n;x++){
  const i=z*n+x,r=4*(offset+4*n*z+x),edge=clip(min(x,z,n-1-x,n-1-z)*.47);
  rgba[r]=rgba[r+1]=rgba[r+2]=255;
  rgba[r+3]=Math.round(255*edge*(.179*blur[i]+.821*raw[i]))
 }
}
// Bake one contact silhouette per advance during the earned departure.
// Skip can use the partially filled atlas. The next board consumes it
// once and owns the GPU texture. An abandoned stop holds no cache.
function softPage(key){
 const n=48;
 let pixels=new Uint8Array(n*n*32),cursor=0;
 return {
  get count(){return cursor},
  advance(){
   if(pixels&&cursor<7){
    shadeProof(cursor<6?W.gem(cursor,null,key):null,cursor,pixels,n);cursor++
   }
   return !pixels||cursor===7
  },
  take(site){
   if(site!==key||!pixels)return;
   while(!this.advance()){}
   const page=pixels;pixels=null;return page
  },
  close(){pixels=null}
 }
}
function stageShade(view){
 const {cc,cells}=view,n=48,total=cells.length;
 const rgba=view.landingMeshes?.contacts?.take(view.key)??softPage(view.key).take(view.key);
 const tex=view.own(new cc.Texture2D());
 tex.reset({width:n*4,height:n*2,format:cc.Texture2D.PixelFormat.RGBA8888});
 tex.setFilters(cc.Texture2D.Filter.LINEAR,cc.Texture2D.Filter.LINEAR);
 tex.setMipFilter(cc.Texture2D.Filter.NONE);
 tex.setWrapMode(cc.Texture2D.WrapMode.CLAMP_TO_EDGE,cc.Texture2D.WrapMode.CLAMP_TO_EDGE);
 tex.uploadData(rgba);
 const pigment=view.own(W.paint(cc,true,tex)),v=new Shape;
 const damp=['darkroom','whitesail','glasshouse','reedbank','saltmirror'].includes(view.key);
 for(let i=0;i<total;i++)v.patch(1,1,(u,t)=>[u-.5,0,t-.5,damp?0x25294a:0x421b22]);
 const positions=new Float32Array(v.positions),uvs=new Float32Array(8*total),colors=new Float32Array(v.colors);
 const base=cells[0][1],geo={positions,colors,uvs,indices16:new Uint16Array(v.indices),
  minPos:new cc.Vec3(-10,base-.05,-12),maxPos:new cc.Vec3(10,base+.16,10)};
 const mesh=view.own(cc.utils.MeshUtils.createDynamicMesh(0,geo,undefined,{
  maxSubMeshes:1,maxSubMeshVertices:positions.length/3,maxSubMeshIndices:geo.indices16.length}));
 const node=view.draw('落地软影',mesh,pigment),render=node.getComponent(cc.MeshRenderer);
 const prev=new Int32Array(total*7);prev.fill(-2147483647);
 let prior=total;
 const apply=tokens=>{
  if(!node.active)return;
  let i=0,dirty=false;
  for(const f of tokens.values()){
   const body=f.n,p=body.position,sz=body.scale;
   if(!body.active||sz.x<.003||sz.z<.003)continue;
   const kind=f.key.charCodeAt(0)-48;
   const tile=kind>=0&&kind<6&&f.key[1]===':'?kind:6;
   const rest=view.studying?(view.rest.get(f.key)?.lift||0):0;
   const y=max(0,p.y-f.y-rest),h=cells[f.i][1],k=7*i;
   if(i>=total)throw Error('Extra projection slot');
   const x=Math.round(p.x*1024),z=Math.round(p.z*1024),a=Math.round(h*1024),b=Math.round(y*1024);
   const c=Math.round(sz.x*1024),d=Math.round(sz.z*1024);
   if(prior>i&&prev[k]===x&&prev[k+1]===z&&prev[k+2]===a&&prev[k+3]===b&&prev[k+4]===c&&prev[k+5]===d&&prev[k+6]===tile){i++;continue}
   prev[k]=x;prev[k+1]=z;prev[k+2]=a;prev[k+3]=b;prev[k+4]=c;prev[k+5]=d;prev[k+6]=tile;
   const opacity=(damp?.392:.493)*min(1,min(sz.x,sz.z)*2)/(1+3.453*y);
   const scale=1.42+.212*y;
   for(let j=0;j<4;j++){
    const ix=i*4+j,u=j&1,t=j>>1;
    positions[3*ix]=p.x+.194*y+scale*sz.x*(u-.5);
    positions[3*ix+1]=h+.016;
    positions[3*ix+2]=p.z+.236*y+scale*sz.z*(t-.5);
    uvs[ix*2]=((tile&3)+u)*.25;
    uvs[ix*2+1]=((tile>>2)+t)*.5;
    colors[ix*4+3]=opacity
   }
   dirty=true;i++
  }
  if(i<prior){
   for(let j=i*4;j<prior*4;j++)colors[j*4+3]=0;
   dirty=true
  }
  prior=i;
  if(dirty){mesh.updateSubMesh(0,geo);render.onGeometryChanged()}
 };
 return {node,apply}
}
// A single soft footprint mesh follows the real pieces. Disappearing
// pieces must not leave a dark hole where a collectible used to sit.
// All slots share an index buffer. A settled board needs no uploads.
function groundLight(view){
 const {cc,cells}=view;
 const dynamic=cc.utils.MeshUtils?.createDynamicMesh;
 const base=cells[0][1],planar=cells.every(c=>abs(c[1]-base)<.018);
 if(!dynamic||!planar)return null;
 if(cc.Texture2D&&view.art?.summer?.hand&&carved[view.key])return stageShade(view);
 const g=new Shape(),count=cells.length,salt=view.key==='saltmirror';
 const tint=salt?0x384064:0x402037;
 for(let j=0;j<count;j++)g.fade(0,0,0,1,1,tint,1,12);
 const positions=new Float32Array(g.positions),colors=new Float32Array(g.colors);
 const geo={positions,colors,indices16:new Uint16Array(g.indices),
  minPos:new cc.Vec3(-9,base-.054,-12),maxPos:new cc.Vec3(9,base+.16,10)};
 const mesh=view.own(cc.utils.MeshUtils.createDynamicMesh(0,geo,undefined,{
  maxSubMeshes:1,maxSubMeshVertices:positions.length/3,maxSubMeshIndices:geo.indices16.length}));
 const node=view.draw('落地软影',mesh,view.glass),render=node.getComponent(cc.MeshRenderer);
 const old=new Int32Array(count*6),size=positions.length/(3*count);
 old.fill(-2147483647);
 const res=1024;
 let previous=count;
 const apply=tokens=>{
  if(!node.active)return;
  let dirty=false,i=0;
  for(const f of tokens.values()){
   const n=f.n;if(!n.active||n.scale.x<=.003||n.scale.z<=.003)continue;
   const p=n.position,w=n.scale;
   const ground=cells[f.i][1],k=i*6;
   const right=Math.round(p.x*res),front=Math.round(p.z*res),level=Math.round(ground*res);
   const rise=Math.round(max(0,p.y-f.y-(view.studying?(view.rest.get(f.key)?.lift||0):0))*res);
   const rx=Math.round(w.x*res),rz=Math.round(w.z*res);
   const start=size*i++;
   if(k>=old.length)throw Error('Too many pieces on a single receiver');
   if(right===old[k]&&front===old[k+1]&&rise===old[k+2]&&rx===old[k+3]&&rz===old[k+4]&&level===old[k+5])continue;
   old[k]=right;old[k+1]=front;old[k+2]=rise;old[k+3]=rx;old[k+4]=rz;old[k+5]=level;
   const y=rise/res,a=.602*min(1,min(abs(w.x),abs(w.z))*2)/(1+3.17*y);
   const x=p.x+.054+.156*y,z=p.z+.082+.275*y;
   const xw=(.478+.219*y)*w.x,zw=(.404+.188*y)*w.z;
   for(let j=start;j<start+size;j++){
    const ix=j*3,vx=(j-start)*3;
    positions[ix]=x+g.positions[vx]*xw;
    positions[ix+1]=ground+.016;
    positions[ix+2]=z+g.positions[vx+2]*zw;
    colors[4*j+3]=a*g.colors[(j-start)*4+3]
   }
   dirty=true
  }
  if(i<previous){
   for(let j=i*size;j<previous*size;j++)colors[j*4+3]=0;
   old.fill(-2147483647,i*6,previous*6);
   dirty=true
  }
  previous=i;
  if(!dirty)return;
  mesh.updateSubMesh(0,geo);render.onGeometryChanged()
 };
 return {node,apply}
}
// Incremental, local CPU work only. No second camera or chapter root
// is alive during the approach. A skipped ride consumes the same arrays.
function skyDome(art,palette){
  const g=new Shape(),sky=art.sky??0x4b9ee2,fog=art.fog??palette[1];
  // The canal ridges extend 88.2 units from the world origin. The
  // previous 84-unit shell clipped them into a pair of hard wedges.
  const radius=art.summer?.boatlift||art.summer?.springsteps||art.summer?.horology||art.summer?.waxValley||art.summer?.shelter?94:84;
  const [ox,oy,oz]=art.skyCentre??[0,0,0];
  g.patch(50,30,(u,v)=>{
   let a=u*TAU,b=(v-.5)*PI,r=radius*cos(b);
   let lit=clip((art.lakeMirror?abs(sin(b)):sin(b))*(art.skySlope??1.85)),col=mix(fog,sky,Math.sqrt(lit));
   const light=clip(-cos(a+.72)*.87-sin(b)*.22);
   return [ox+r*sin(a),oy+radius*sin(b),oz+r*cos(a),mix(col,art.sunTint??palette[5],light**9*.34)]
  });
  return g
 }
// The receivers never move relative to their floor. Measure the narrow
// strip for the two counters in the approach, on the same bounded turns
// as the skyline. No extra camera, renderer, texture or interval.
function rackScan(art,pitch,row){
 const p=pitch*RAD,si=sin(p),co=cos(p),f=422/Math.tan(14.5*RAD),d=f/49.58;
 const low=422-row-52,high=422-row+61;
 let y=.235,part=0,start=0;
 function finish(until){
  while(part<art.parts.length){
   const g=art.parts[part],v=g.positions;
   if(g.animate||g.transparent||!v?.length||g.worldRack===false){part++;continue}
   // A single patch can carry 26,000 vertices. Resume inside it.
   let end=min(v.length,start+3*1536);
   for(let i=start;i<end;i+=3){
    const h=v[i+1];
    if(h+.175<=y)continue;
    const z=v[i+2]+1.48;
    if(z>-.1||z<-9||abs(v[i])>4.85)continue;
    const depth=d-h*si-z*co;if(depth<1)continue;
    const above=(h*co-z*si)*f/depth;
    if(above<low||above>high||abs(v[i])*f/depth>189)continue;
    y=max(y,h+.175)
   }
   if(end===v.length){part++;start=0}else start=end;
   if(until&&performance.now()>=until)break
  }
  return part>=art.parts.length
 }
 return {pitch,row,finish,get value(){return min(6,y)}}
}
function skyline(art,aim){
  const bins=new Float32Array(151*23),near=new Float32Array(211*23);
  let i=0;
  const finish=until=>{
   while(i<art.parts.length){
    const body=art.parts[i++];
    observe(body);
    if(until&&performance.now()>=until)break
   }
   return i>=art.parts.length
  };
  function observe(body){
   if(body.animate||body.transparent||body.celestial)return;
   // Only world-space terrain can fix the skyline. In both stops
   // the rolling stock and boat are built at their own origin, then
   // carried by a moving parent behind the last rank of the board.
   // Treating e.g. the whistle as a tree at (0,0) forced a 40° lens.
   if((art.summer?.packet||art.summer?.cloudrail||art.summer?.darkroom||art.summer?.playhouse||art.summer?.boatlift||art.summer?.springsteps||art.summer?.horology||art.summer?.waxValley||art.summer?.shelter)&&(body.onDeck||body.restOn))return;
   const p=body.positions;
   for(let i=0;i<p.length;i+=3){
    const y=p[i+1],w=p[i+2],z=w-aim;
    // The player sits inside the theatre. Its high trusses are above
    // every orbit and dolly. The lower gallery still blocks a ray.
    if(body.vaultBase!=null&&y>=body.vaultBase)continue;
    if(y<1.12||w<-.8)continue;
    const x=p[i],rr=x*x+z*z;
    // A second profile starts at the centre cell. A camera centred
    // on a tall landmark can see the landmark and still lose the board.
    const range=x*x+w*w;
    if(range>11.56&&range<529){
      const a=Math.round(Math.atan2(x,w)/RAD)+105;
      const r=Math.sqrt(range),b=a*23+Math.min(22,r|0);
      if(a>=0&&a<=210)near[b]=Math.max(near[b],Math.atan((y+.21)/r)/RAD);
    }
    if(z<2.7||y<1.52)continue;
    if(rr<16||rr>529)continue;
    const a=Math.round(Math.atan2(x,z)/RAD)+75;
    if(a<0||a>150)continue;
    const r=Math.sqrt(rr),b=a*23+Math.min(22,r|0);
    bins[b]=Math.max(bins[b],Math.atan((y+.41)/r)/RAD);
   }
  }
  return {finish,aim,bins,near};
 }
// Assemble GPU buffers in small batches. The four long optical matches
// also prepare detached nodes, without a second scene, camera or clock.
// A node acquires its real material before it enters the player scene.
// Cocos creates the submodels and pipeline bindings when the renderer
// becomes active in the scene, not when the mesh bytes are uploaded.
// Prepare only earned crossings to the canal. There is no second lens,
// update loop or render pass. Never choose a layer visible to a live camera.
function chapterWater(cc,own,art,reduced){
 const s=art.summer;
 if(s?.cape||s?.openSea)return W.capeWater(cc,own,art,reduced);
 if(art.blue||art.strait||art.brine||art.sand||s?.stream||s?.springsteps)return W.azurite(cc,own,art,reduced);
 return null
}
function reserveBank(cc,art){
 const site=art.summer,scene=cc.director?.getScene?.();
 if(!(site?.springsteps||site?.boatlift||site?.horology||site?.waxValley||site?.shelter)||!scene||!cc.Material||!cc.EffectAsset)return;
 const visible=scene.getComponentsInChildren(cc.Camera)
  .filter(cam=>cam.enabled&&cam.node.activeInHierarchy).reduce((mask,cam)=>mask|cam.visibility,0);
 const layer=[15,14,13,12].map(bit=>1<<bit).find(bit=>!(bit&visible));
 if(!layer)return;
 const stack=[],own=a=>{stack.push(a);return a};
 const storage=createNode(cc,scene,'Wind·过闸前的零件');
 storage.layer=layer;storage.setPosition(0,-512,0);
 const m={};let taken=false;
 function* paints(){
  m.solid=own(W.paint(cc));m.glass=own(W.paint(cc,true));
  yield;
  m.cove=chapterWater(cc,own,art,false);
  yield;
  m.valley=W.valleySun.shade(cc,own,art,m.cove?.water);
  if(site.shelter&&art.parts.some(g=>g.pigment==='distant')){
   yield;
   m.pigment=new Map([['distant',leafWash(cc,own,'distant')]])
  }
 }
 const tasks=paints();
 let ready=false;
 return {
  prepare(){return ready||(ready=tasks.next().done)},
  store(n,g){
   const wash=m.pigment?.get(g.pigment);
   if((g.pigment&&!wash)||g.leafWash||Number.isFinite(g.opacity))return;
   const mat=wash??bankPigment(m.valley,site,g)??m.cove?.[g.cove]??(g.transparent?m.glass:m.solid);
   if(mat){
    n.layer=layer;
    n.getComponent(cc.MeshRenderer).setSharedMaterial(mat,0);
    storage.addChild(n)
   }
  },
  take(view){
   if(taken||!ready)return;
   taken=true;
   for(const r of stack)view.own(r);
   stack.length=0;
   return m
  },
  close(){
   tasks.return?.();
   if(storage.isValid!==false){storage.active=false;storage.destroy()}
   for(let i=stack.length-1;i>=0;i--)if(stack[i].isValid!==false)stack[i].destroy();
   stack.length=0
  }
 }
}
function bankPigment(valley,site,g){
 if(!valley||g.farMountain||g.transparent||g.cove||g.pigment)return null;
 if(site?.wetBank&&g.alluvium)return site.wetBank;
 if(site?.cutWood&&g.timber)return site.cutWood;
 if(site?.greenFelt&&g.baize)return site.greenFelt;
 if(g.flex?.print&&site?.printSilk)return site.printSilk;
 if(g.weft&&site?.handDye)return site.handDye;
 if(g.handwork&&site?.workLight)return site.workLight;
 return g.sailprint&&site.paperLight?site.paperLight:valley
}
function tideMeshes(cc,art,budget=5242880,earned=false,nextKey=''){
 const contacts=earned&&cc.Texture2D&&art.summer?.hand&&carved[nextKey]?softPage(nextKey):null;
 const river=earned&&art.summer?.shelter;
 const made=new Map(),dry=new Map(),parts=river?art.parts.slice():art.parts;
 const motions=river&&cc.utils?.MeshUtils?.createDynamicMesh&&cc.Node&&cc.MeshRenderer?new Map():null;
 const light=art.summer?.shelter||art.summer?.waxValley?'workshop':art.summer?.horology?'horology':art.summer?.playhouse?'playhouse':art.summer?.darkroom?'darkroom':art.summer?.springsteps?'springsteps':art.summer?.boatlift?'boatlift':null;
 const horizon=light?skyline(art,art.aim??-3.6):null;
 const tray=light?rackScan(art,art.playPitch??74.5,art.summer?.flowerclock?240:light==='darkroom'?234:light==='boatlift'||light==='springsteps'||light==='horology'||light==='workshop'?218:254):null;
 let mapped=!light,height=!tray,dome=null;
 let ended=false,index=0,bytes=0,warmed=0;
 const bank=earned?reserveBank(cc,art):null;
 return {
  art,cc,contacts,
  get length(){return made.size},
  get readyNodes(){return dry.size},
  get expected(){return parts.length},
  get streams(){return motions?.size??0},
  motion(g){return motions?.get(g)},
  get warmed(){return warmed},
  pigments(view){return bank?.take(view)},
  get bytes(){return bytes},
  get complete(){return ended||mapped&&height&&index>=parts.length&&(!light||!!dome)&&(!contacts||contacts.count===7)},
  horizon,tray,get dome(){return dome},
  advance(){
   if(ended)return;
   const at=performance.now();
   if(!mapped){
    mapped=horizon.finish(at+3.51);
    if(!mapped||performance.now()-at>3.51)return
   }
   if(!height){
    height=tray.finish(at+3.51);
    if(!height||performance.now()-at>3.51)return
   }
   if(light&&!dome){
    dome=skyDome(art,theme[nextKey]??theme[light]);
    if(river){
     dome.name='天穹散射';dome.farMountain=true;
     parts.unshift(dome)
    }
    if(performance.now()-at>3.51)return
   }
   if(bank&&(!bank.prepare()||performance.now()-at>=3.5))return;
   if(contacts&&contacts.count<7&&(!contacts.advance()||performance.now()-at>=3.5))return;
   while(index<parts.length){
    const g=parts[index++];
    if(!g.positions?.length||g.positions.length>65535*3||made.has(g))continue;
    if((g.flex&&(!motions||!bank||dry.size>=144))||g.weft||g.handwork&&art.summer?.prints||g.soil&&art.summer?.grove)continue;
    // Cocos 3.8.8 createMesh writes uint16 indices for these bounded
    // river meshes. Count the actual packed payload under the same cap.
    const weight=4*(g.positions.length+g.colors.length+(g.uvs?.length||0))+(river?2:4)*g.indices.length;
    if(weight>2097152||bytes+weight>budget)continue;
    const stream=g.flex?W.rainMotion.stream(cc,g,!!art.summer.printSilk):null;
    const mesh=stream?.mesh??cc.utils.createMesh(g,undefined,{calculateBounds:true});
    if(stream)motions.set(g,stream);
    made.set(g,mesh);bytes+=weight;
    if(light&&cc.Node&&cc.MeshRenderer&&dry.size<144){
     const n=new cc.Node('Wind·'+(g.name||light));
     dry.set(g,n);n.layer=1<<16;
     n.addComponent(cc.MeshRenderer).mesh=mesh;
     bank?.store(n,g);if(n.parent)warmed++
    }
    if(performance.now()-at>=4)break
   }
  },
  attach(g,mat,parent,own){
   const n=dry.get(g);
   if(!n||ended)return;
   const render=n.getComponent(cc.MeshRenderer);
   if(!n.parent||render.getSharedMaterial(0)!==mat)render.setSharedMaterial(mat,0);
   if(n.parent){n.setParent(parent);n.layer=1<<16}
   else parent.addChild(n);
   own(made.get(g));made.delete(g);dry.delete(g);motions?.delete(g);
   return n
  },
  take(g){
   if(ended)return;
   const node=dry.get(g);
   if(node){node.destroy();dry.delete(g)}
   const m=made.get(g);
   if(m){made.delete(g);motions?.delete(g)}
   return m
  },
  close(){
   if(ended)return;
   ended=true;
   for(const n of dry.values())if(n.isValid!==false)n.destroy();
   dry.clear();bank?.close();contacts?.close();
   for(const m of made.values())if(m.isValid!==false)m.destroy();
   made.clear();motions?.clear();dome=null
  }
 }
}
// Only an earned onward route may use the end-of-level camera time.
// One destination, one use, no second scene and no independent clock.
// A skipped trip continues from the last finished strip, never from zero.
function nextStop(cc,row,previous){
 let jobs=W.approaches[row.region](row,previous),art=null,rack=null;
 previous=null;
 let ticks=0,steps=0,peak=0;
 const build=()=>{
  const q=jobs.next();steps++;
  if(q.done){art=q.value;jobs=null}
 };
 return {
  advance(){
   const at=performance.now();ticks++;
   if(jobs){
    do{build()}while(jobs&&performance.now()-at<3.7);
   }else{
    rack??=tideMeshes(cc,art,11*1024*1024,true,row.region);
    rack.advance()
   }
   peak=max(peak,performance.now()-at);
   return !!rack?.complete
  },
  take(s){
   if(s.stageId!==row.id||s.region!==row.region||s.ordinal!==row.ordinal||!art&&!jobs)return null;
   const ready=!!art;
   while(jobs)build();
   const delivery={art,rack,stats:{ticks,steps,ready,peak:Math.round(peak*10)/10,
    bankReuse:art.summer?.bankReuse??0,streams:rack?.streams??0,pools:rack?.contacts?.count??0,count:rack?.length??0,nodes:rack?.readyNodes??0,warmed:rack?.warmed??0,total:rack?.expected??art.parts.length,bytes:rack?.bytes??0}};
   rack=art=null;
   return delivery
  },
  close(){
   jobs?.return?.();rack?.close();
   jobs=art=rack=null
  }
 }
}
class ChapterSpace{
 static tideMeshes(cc,art){return tideMeshes(cc,art)}
 static async load(key,stage,reserve=0,shared=null,prepared=null,berth=null){
  const cc=shared||await System.import('cc');
  const art=prepared??W.locations[key](stage);
  const scene=cc.director.getScene();
  if(!scene)throw Error('世界还未就绪');
  const view=new ChapterSpace(cc,key);
  view.reserve=reserve;view.state.trim=reserve;
  const rack=berth?.art===art&&berth.cc===cc?berth:null;
   if(rack)view.landingMeshes=rack;
   try{view.mount(scene,art);return view}catch(error){view.dispose();throw error}
   finally{if(rack){view.landingMeshes=null;rack.close()}}
 }
 constructor(cc,key){
  this.cc=cc;this.key=key;this.palette=theme[key];this.resources=[];this.original=[];this.meshes=new Map();
  this.rest=new Map();this.tokens=new Map();this.stock=[];this.ornaments=[];this.guide=[];this.moving=[];this.clouds=[];this.sparks=[];
  this.rng=random(7908);this.state={turn:0,pulse:0,lastCell:-1,phase:0,combo:0,hit:0,status:"playing"};this.clock=0;this.last=performance.now();this.ready=false;this.stop=false;this.pending=null;
  this.state.reduced=this.reduced=!!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  this.run=this.run.bind(this)
 }
 own(o){this.resources.push(o);return o}
 mesh(g){return this.own(this.landingMeshes?.take(g)??this.cc.utils.createMesh(g,undefined,{calculateBounds:true}))}
 cache(name,make){let a=this.meshes.get(name);if(!a){a=this.mesh(make());this.meshes.set(name,a)}return a}
 draw(name,g,mat=this.solid,parent=this.root){
  const dry=this.landingMeshes?.attach(g,mat,parent,m=>this.own(m));
  if(dry)return dry;
  const n=createNode(this.cc,parent,'Wind·'+name),renderer=n.addComponent(this.cc.MeshRenderer);
  renderer.setSharedMaterial(mat,0);renderer.mesh=g.positions?this.mesh(g):g;
  return n;
 }
 mount(scene,art){
  const cc=this.cc,key=this.key;
  this.original=scene.getComponentsInChildren(cc.Camera).filter(c=>c.enabled&&c.node.activeInHierarchy);
  this.root=createNode(cc,scene,'WindChapter·'+key);
  const pivot=this.eye=createNode(cc,this.root,'TravelLens');
  const cam=this.cam=pivot.addComponent(cc.Camera);
  cam.priority=991;cam.fovAxis=cc.Camera.FOVAxis.VERTICAL;cam.near=.08;cam.far=146;cam.visibility=pivot.layer;
  cam.projection=cc.Camera.ProjectionType.PERSPECTIVE;
  cam.clearFlags=cc.Camera.ClearFlag.SOLID_COLOR;
  const tint0=this.palette[1];cam.clearColor=new cc.Color(tint0>>16,tint0>>8&255,tint0&255,255);
  const stored=this.landingMeshes?.pigments?.(this);
  this.solid=stored?.solid??this.own(W.paint(cc));
  this.glass=stored?.glass??this.own(W.paint(cc,true));
  this.cells=art.cells;this.art=art;
  if(art.cells.length!==49||art.cells.some(row=>row.length!==3||row.some(a=>!Number.isFinite(a))))throw Error('地形缺失');
  this.yaw=art.yaw??-12;this.pitch=art.pitch??18;this.distance=art.distance??16.45;this.aim=art.aim??-3.6;
  this.clearance=this.measureCanopy(art);
  this.buildSky(art);
  const pigment=stored?.pigment??new Map();
  if(art.summer)art.summer.reduced=this.reduced;
  const rain=this.rain=art.summer?.rainlight?W.rainPass(this):null;
  const sun=art.paper?W.sunlitBench(cc,v=>this.own(v),art,this.reduced):
   art.summer?.air?W.summerLight(cc,v=>this.own(v),art,this.reduced):null;
  const cove=stored?.cove??chapterWater(cc,v=>this.own(v),art,this.reduced);
  const valley=stored?stored.valley:W.valleySun?.shade(cc,v=>this.own(v),art,cove?.water);
  if(cove?.water){
   this.reflection=W.cavernMirror(cc,this,cove.water);
   this.pawnLight=cove.pawn;this.tideField=cove.waves;this.surfaceContact=cove.contacts;this.sand=cove.prints;
   this.sky.layer=this.reflection.layer
  }
  for(const part of art.parts){
   if(!part.positions?.length)continue;
   if(part.positions.length>65535*3)throw Error(key+' 场景单件超过网格上限');
   // Independent fade on rare translucent meshes such as fireworks. Never
   // write alpha to the shared water/glass material or allocate per frame.
   const fades=part.transparent&&Number.isFinite(part.opacity);
   const brushed=rain?.dyes[part.wash]??sun?.dyes[part.washi??part.airbrush];
   const wash=brushed?null:part.leafWash?'leaves':part.pigment;
   if(wash&&!pigment.has(wash))pigment.set(wash,leafWash(cc,o=>this.own(o),wash));
   const lit=bankPigment(valley,art.summer,part);
   const mat=lit?lit:brushed?brushed:(cove&&part.cove)?cove[part.cove]:wash?pigment.get(wash):fades?this.own(W.paint(cc,true)):part.transparent?this.glass:this.solid;
   // The rail, boom, deck and cloth leave under one rigid transform.
   // Tokens remain on the ordinary picking plane until the last pickup.
   const parent=part.restOn?.anchor??(part.onDeck?(this.hullRoot??=createNode(cc,this.root,art.summer?.cloudrail?'高架线 · 车组':art.summer?.bouquet?'花车 · 车架':'出航 · 船体')):this.root);
   const n=part.flex?W.rainMotion.rig(this,part,mat,parent):
           part.weft?W.weftPath.rigging(this,part,mat,parent):
           part.handwork&&art.summer?.prints?W.mountHandwork(this,part,mat,parent):
           part.soil&&art.summer?.grove?W.mountMoss(this,part,mat,parent):this.draw(part.name||key,part,mat,parent);
   if(part.localService)art.station.local.push(n);
   if(part.holds)part.holds.anchor=n;
   if(part.parcel)(art.summer.parcels??=[]).push(n);
   if(rain&&part.outside)n.layer=rain.layer;
   if(this.reflection&&part.cove!=='water'&&(part.cove!=='bed'||part.reflectBank)&&!part.noReflection)n.layer=this.reflection.layer;
   if(part.animate){
    let run=part.animate;
    if(fades){
     const rgba=new cc.Color(255,255,255,255);let prev=-1;
     run=(node,t,v)=>{
      part.animate(node,t,v);
      const a=Math.round(255*clip(part.opacity));
      if(prev!==a){prev=a;rgba.a=a;mat.setProperty('mainColor',rgba)}
     }
    }
    if((art.paper||art.sand)&&!part.name?.startsWith('浅潮 · ')){
     // Freeze ambient motion only. Live turn counters and the two
     // distinct flight paths still advance in reduced motion mode.
     const pose=run;run=(node,t,state)=>pose(node,state.reduced?0:t,state)
    }
    run(n,0,this.state);this.moving.push({n,run})
   }
  }
  if(cove){
   cove.frame(this.root,0,this.state);
   this.moving.push({n:this.root,run:cove.frame});
   if(this.reflection)this.moving.push({n:this.root,run:this.reflection.capture})
  }
  if(this.hullRoot){
   const body=art.summer;
   const launch=(node,t=this.clock)=>body.cartFrame?body.cartFrame(node,t):node.setPosition(0,body.moor?.height||0,-(body.way||0));
   launch(this.hullRoot);this.moving.push({n:this.hullRoot,run:launch})
  }
  if(art.summer?.grove||art.summer?.hand&&!art.summer?.springsteps)this.grass=art.summer.prints;
  if(rain){this.grass=rain.prints;rain.frame(this.root,0,this.state);this.moving.push({n:this.root,run:rain.frame})}
  if(sun){this.grass=sun.prints;sun.frame(this.root,0);this.moving.push({n:this.root,run:sun.frame})}
  const feet=cove?.contacts?null:groundLight(this);
  if(cove?.contacts)this.ao=createNode(cc,this.root,'水面接触');
  else if(feet){this.ao=feet.node;this.surfaceContact=feet.apply}
  else{
   const shade=new Shape();
   for(let [x,y,z] of art.cells){
    shade.fade(x+.063,y+.013,z+.054,.454,.398,0x412332,.46,16);
    shade.fade(x+.006,y+.016,z+.039,.279,.223,0x180d20,.52,13);
   }
   this.ao=this.draw('地面软影',shade,this.glass)
  }
  this.ao.active=false;
  for(let i=0;i<2;i++){
   let rim=new Shape();
   if(rain||art.blue||art.summer?.hand){
    // The wet surface is the feedback. Let light catch the two physical
    // tokens only on their corners so the trail underneath stays readable.
    for(let j=0;j<4;j++){
     const a=PI*(.25+.5*j),c=i?0xd58e35:0xfff6c3;
     const p=(u,r)=>[r*cos(a+u),art.summer?.hand ? .057 : .137,r*sin(a+u)];
     for(let k=0;k<6;k++){
      const hand=art.summer?.hand,step=hand?.057:.116;
      const u=(k-3)*step,thick=k=>hand?.009+.026*sin(PI*k/6):art.blue?.014+.021*sin(PI*k/6):.009+.012*sin(PI*k/6);
      const reach=hand?.548:.463;
      rim.tube(p(u,reach),p(u+step,reach),thick(k),thick(k+1),c,7)
     }
    }
   }else{
    rim.ring(0,.144,0,.48,.048,i?0xffb732:0xfff49b,36);
    rim.ring(0,.162,0,.418,.013,0xffffff,36);
   }
   let n=this.draw('Focus '+i,rim);n.active=false;this.guide.push(n)
  }
  W.fitPantry(this);
  this.playPitch=art.playPitch??74.5;
  // Leave a clear opening above row one. The rack is a lintel over the
  // moving feeder, with the same projected size as before. Do not move
  // targets when the feeder opens or when a second cascade starts.
  // On the lake, leave the full sweep of both oars above the
  // counters, and the whole first row's touch height below them.
  this.shelfRow=key==='bluegrotto'?279:key==='rail'?286:key==='playhouse'?254:key==='flowerclock'?240:key==='boatlift'||key==='springsteps'||key==='firclock'||key==='beegarden'||key==='dyebrook'||key==='bambooyard'||key==='elephantbend'?218:key==='bakehouse'||key==='flowercart'||key==='cloudrail'||key==='steamer'||key==='darkroom'?234:224;
  const lip=max(...this.cells.slice(0,7).map(p=>p[1]));
  this.shelf=max(lip+2.217,this.shelfHeight(art));
  this.setLens(0);
  for(const camera of this.original)camera.enabled=false;
  this.running=true;
  this.frame=requestAnimationFrame(this.run)
 }
 buildSky(art){
  this.sky=this.draw('天穹散射',this.landingMeshes?.dome??skyDome(art,this.palette))
 }
 // The foreground differs on every shore. Bin only the visible static
 // canopy in camera space once, before the first orbit. Its silhouette
 // sets a soft lower bound for the eye, including during the board dolly.
 measureCanopy(art){
  const prepared=this.landingMeshes?.horizon;
  const h=prepared&&prepared.aim===this.aim?prepared:skyline(art,this.aim);
  h.finish();this.boardHorizon=h.near;
  return h.bins
 }
 clearTilt(yaw,distance){
  const bounds=this.clearance;
  if(!bounds)return 10;
  let need=10;
  const limit=Math.min(22,Math.ceil(distance+1));
  // The survey spans −75° … +75°. A story camera can turn past
  // either edge (the leaf boats sail due east). Use just the overlap
  // of the 30° cone and the survey. Never clamp the actual bearing.
  const low=max(0,Math.floor(yaw)+60),high=min(150,Math.ceil(yaw)+90);
  for(let a=low;a<=high;a++){
   const offset=Math.abs(a-yaw-75);
   if(offset>15)continue;
   const weight=1-smooth((offset-3)/12);
   for(let r=4;r<=limit;r++){
    const deg=bounds[a*23+r];
    if(deg<10)continue;
    const w=1-smooth((r-distance+2.6)/3.7);
    need=Math.max(need,10+(Math.min(deg+2,40)-10)*weight*w)
   }
  }
  if(this.boardHorizon){
   // Project the real eye onto the cell's horizon. Re-evaluate once
   // after lifting it: a taller shot moves the eye inward.
   const rad=yaw*RAD;
   for(let j=0;j<2;j++){
    const length=cos(need*RAD)*distance,xx=sin(rad)*length,zz=this.aim+cos(rad)*length;
    const az=Math.atan2(xx,zz)/RAD+105,range=Math.hypot(xx,zz);
    let angle=0;
    for(let i=max(0,Math.floor(az)-11);i<=min(210,Math.ceil(az)+11);i++){
     const weight=1-smooth((abs(i-az)-3)/8);
     for(let s=3;s<=min(22,Math.ceil(range)+1);s++){
      const value=this.boardHorizon[i*23+s];
      if(value<=10)continue;
      const factor=1-smooth((s-range+1.2)/2.8);
      angle=max(angle,10+(value-10)*weight*factor);
     }
    }
    const lift=(Math.tan(min(angle+1,48)*RAD)*range-.32)/distance;
    need=max(need,Math.asin(clip(lift,0,.69))/RAD)
   }
  }
  return need
 }
 orbit(yaw,pitch,distance){
  // Do not clamp the mountain lens from 31.74 or 28.919 to 22
  // on the first pointer move (or the first frame of an arrival).
  const s=this.art.summer;
  const limit=s?.packet||s?.cloudrail||s?.darkroom||s?.playhouse||s?.boatlift||s?.springsteps||s?.horology||s?.waxValley||s?.shelter?this.art.distance+2:s?.bouquet?30.5:s?.cape?24:22;
  this.yaw=clip(yaw,-56,56);this.pitch=clip(pitch,10,61);this.distance=clip(distance,12.5,limit);
  this.setLens(0);this.returnModel?.()
 }
 setLens(t){
  const basin=this.studying&&this.art.blue;
  // Spend the longer part of the crane move turning towards the light,
  // then let the last part glide to the boat. Both ends have zero speed.
  const x=smooth(basin?t-.367*t*(1-t):t);
  // The counterweight drops before the near row meets the horizon.
  // Hand controls are upright only when the player can touch them.
  if(this.art.summer?.extendControl)this.art.summer.extendControl(smooth((x-.61)/.339));
  // The telescope orbits the lantern boat. Elevation reveals the
  // neighbouring pools. Never pass through the tokens during a swipe.
  const yaw=this.yaw*RAD*(basin?.631*pow(1-x,2.16):1-x);
  // Collapse to the exact stored endpoint. A previous orbit must not
  // change even the last projected bit of any of the 49 touch centres.
  // On the banks keep the viewer over the creek. The mill stays in the
  // upper third and the forward bank no longer fills the lower frame.
  const reserve=this.studying&&!(basin||this.art.sand||this.art.paper||this.art.summer);
  const glass=this.art.summer?.rainlight&&!this.art.summer?.sail&&!this.art.summer?.reed;
  const runway=this.art.summer?.air;
  // Out on the far bank the bamboo breaks over a blind bend. Give the
  // canopy room to pass the corner, without lifting the head-on shot.
  const shoulder=this.studying?smooth(clip((abs(this.yaw)-20)/32)):0;
  const lateralRise=reserve||glass?smooth(clip((abs(this.yaw)-3)/42)):0;
  const reed=this.art.summer?.reed;
  const grove=this.studying&&this.art.summer?.grove?smooth(clip((abs(this.yaw)-6.3)/40)):0;
  const side=this.studying&&(this.art.summer?.stream||reed)?smooth(clip((abs(this.yaw)-8.5)/32)):0;
  const bend=side*(1-x);
  // Ease above the low gunwale on lateral approaches to the sail.
  // Lead the clearance gently and preserve the view from the stern.
  const gunwale=this.studying&&this.art.summer?.sail?smooth(clip((abs(this.yaw)-8)/23.6)):0;
  const morning=this.art.summer?.pastry||this.art.summer?.bouquet||this.art.summer?.shelter;
  // Ease over the bollards and treetops while rounding the quay.
   // Keep the arrival lens at its original height, even at orbit entry.
   const bankView=this.studying&&this.art.summer;
   const sideTilt=bankView?.boatlift?15.31+6.62*smooth((32-this.distance)/10)+13.03*smooth((abs(this.yaw)-14)/21):
     bankView?.shelter||bankView?.waxValley?12.65+6.71*smooth((23-this.distance)/11)+15.61*smooth((abs(this.yaw)-15)/28):
     bankView?.firclock?14.18+10.76*smooth((abs(this.yaw)-7)/23):
     bankView?.flowerclock?11.831+14.32*smooth((abs(this.yaw)-16)/23):
     bankView?.springsteps?10+14.41*smooth((abs(this.yaw)-24.7)/17):
     this.art.summer?.cloudrail?14.31+25.8*smooth((-this.yaw-16)/31)+14.977*smooth((this.yaw-22)/31):
     this.art.summer?.packet?11.021+9.32*smooth((-this.yaw-32)/23):0;
   // At the lowest orbit, look over the cup rim nearest the viewer.
   // The opening shot remains at the height of the ferry in the window.
   const ledge=this.studying&&this.art.summer?.pastry?max(0,20.628-this.pitch):0;
   const orbitPitch=max(this.pitch,sideTilt)+ledge+grove*max(0,21.4-this.pitch)+side*max(0,(reed?28.9:25.9)-this.pitch)
    +gunwale*max(0,18.62-this.pitch)+(reserve?max(0,21.96+lateralRise*5.66+(this.key==='bamboo'?5.03*shoulder:0)-this.pitch):glass?max(0,10+lateralRise*16.78-this.pitch):runway?max(0,10+13.63*shoulder-this.pitch):0);
  // A portrait crop cannot follow a window deep in the room and a
   // table at the viewer's feet from the same side angle. Orbit around
   // the table as the viewer turns sideways, then glide back on centre.
   const inward=this.studying&&morning?smooth((abs(this.yaw)-1.1)/43):0;
   const aim=reserve?this.aim*0.45:this.aim+(reed?2.374:.984)*side+2.12*grove+(-.868-this.aim)*inward;
  // Remain above the near pieces until the water between them and the
  // boat has passed into the foreground. The final two poses are exact.
  const swing=basin?1-pow(1-x,3.14):x;
  const p=x===1?this.playPitch:orbitPitch+(this.playPitch-orbitPitch)*swing;
  const pitch=(basin||p>43?p:max(p,this.clearTilt(yaw/RAD,this.distance)))*RAD;
  // A shorter phone crops the two ends of the portrait canvas. Widen
  // just the scenic lens by its real cut-off. The final pitch, projection
  // and every touch coordinate on the playing plane remain unchanged.
  let panorama=this.art?.scenicFov?.(this.reserve||0)??43;
  // In the looking-glass the nearest row can travel under the return
  // carving in a diagonal view. Fit its contact plane to the visible
  // portrait, without moving the anchor or changing the play projection.
  if(basin){
   const u=clip((this.reserve||0)/92);
   panorama=54.81+1.8*u
  }
  if(this.studying&&(reserve||this.art.strait||this.art.brine||this.art.sand||this.art.paper||this.art.summer)&&x<1){
   const p=orbitPitch*RAD,u=this.yaw*RAD;
   const near=3.415*(abs(sin(u))+cos(u))-aim*cos(u);
   const high=near*sin(p)+.54*cos(p);
   const ratio=high/max(.51,this.distance-near*cos(p)+.54*sin(p));
   const space=max(154,775-(this.reserve||0)-422-43);
   const need=2*Math.atan(422*ratio/space)/RAD;
   const h=need-panorama;
   if(h>-2)panorama+=min(78-panorama,h>=2?h:(h+2)*(h+2)/8)
  }
  const fov=29+(panorama-29)*(basin?pow(1-x,1.68):1-x),f=422/Math.tan(fov*.5*RAD);
  let d=(1-x)*this.distance+x*f/49.58;
  let target=aim*(1-x)-1.48*x,lateral=0,focusY=.52*(1-x)+1.852*bend;
  if(grove)focusY+=1.249*grove*(1-x);
  // Aim down the diagonal between the pool and the clock window, but
  // keep the meadow centred. No lateral offset in play or side view.
  if(this.art.summer?.flowerclock&&x<1&&abs(this.yaw)<32)
   lateral+=target*Math.tan(yaw)*(1-smooth((abs(this.yaw)-11)/21))*(1-x);
  if(reed){lateral+=(this.art.summer.trackX||0)*(1-x);focusY-=.304*bend}
  // These are world-space tracks for the final moment at the workbench.
  // Always resolve to the same exact centre at the play end of the move.
  if(this.celebrating&&this.art.summer?.finishX)lateral+=this.art.summer.finishX*(1-x);
  if(this.art.summer?.liftLens)focusY+=this.art.summer.liftLens*(1-x);
  if((this.art.sand||this.art.summer)&&!this.art.summer?.shelter&&this.studying&&x<1){
   // Solve the actual frustum at each point on the dolly. Fading the
   // distance constraint before the last turn hid the outer two pieces.
   const c=cos(yaw),s=sin(yaw),cs=cos(pitch),sn=sin(pitch);
   const below=309-(this.reserve||0)+90*x;
   const above=411-(this.reserve||0);
   let fit=0;
   for(const i of [-3.482,3.482])for(const j of [-3.482,3.482]){
    const across=abs(i*c-(j-target)*s),front=i*s+(j-target)*c;
    const height=.784-focusY;
    const base=front*cs-focusY*sn,top=front*cs+height*sn;
    fit=max(fit,across*f/186+top,base+(front*sn+focusY*cs)*f/below,top+(height*cs-front*sn)*f/above)
   }
   d=max(d,fit)
  }
  if((reserve||this.art.paper||this.art.summer?.shelter)&&this.studying&&x<1){
   // Fit the sheet in camera space, including the tilted relief. Centring
   // about the paper rather than the window keeps the far column visible
   // without zooming out to show most of the cabin. A sideways dolly in
   // the camera's right vector has no effect on depth or vertical framing.
   const rho=(182.75+8*x)/f;
   const bottom=307-(this.reserve||0)*(1-x);
   const c=cos(yaw),s=sin(yaw),cs=cos(pitch),sn=sin(pitch);
   let left=1e3,right=-1e3,rise=0;
   for(const i of [-3.543,3.543])for(const j of [-3.543,3.543]){
    const u=i*c-(j-target)*s;
    const ahead=i*s+(j-target)*c;
    const depth=ahead*cs+(.821-focusY)*sn;
    left=min(left,u-rho*depth);right=max(right,u+rho*depth);
    const foot=ahead*cs-focusY*sn;
    rise=max(rise,foot+f*(ahead*sn+focusY*cs)/max(194,bottom))
   }
   const h=(left+right)*.5;
   lateral+=h*c;target-=h*s;
   d=max(d,(right-left)*.5/rho,rise)
  }
  if(basin&&x<1){
   const quay=this.state.travel?.[0]??.364,boat=this.art.blue.course(quay);
   const lift=smooth(clip((this.pitch-11)/24));
   const reach=3.788+1.116*quay+lift*.923+.023*(this.distance-18.832);
   // The near oar sweeps toward the return carving when turning
   // across the first pier. Frame above the cropped edge on short
   // screens, tapering the adjustment once the lens looks down.
   const hem=clip((this.reserve||0)/72);
   const waterline=.753-.494*lift-(.093+.079*(1.-.47*lift))*hem;
   // Interpolate the travel of the lantern on screen and its apparent
   // size separately. Reconstruct the eye along the principal ray. A
   // linear focus distance would rush over the last two rows at the end.
   const lead=.23,near=this.pitch*RAD,far=this.playPitch*RAD;
   const farF=422/Math.tan(14.5*RAD),endZ=boat.z+1.48;
   const outset=farF/(farF/49.58-lead*sin(far)-endZ*cos(far));
   const inlet=422/Math.tan(panorama*.5*RAD)/(reach+(waterline-lead)*sin(near));
   const scale=outset*pow(inlet/outset,pow(1-x,1.24));
   const across=x*boat.x*outset/scale;
   // Bring the lantern towards the centre before moving down to the
   // waterline. Keep yaw and magnification independent of this lift.
   const deck=(1-x)*(1+.976*x);
   const liftFrame=((1-deck)*outset*(lead*cos(far)-endZ*sin(far))+deck*inlet*(lead-waterline)*cos(near))/scale;
   d=f/scale;
   focusY=lead-liftFrame*cos(pitch);
   lateral=boat.x-across*cos(yaw)+sin(yaw)*sin(pitch)*liftFrame;
   target=boat.z+across*sin(yaw)+cos(yaw)*sin(pitch)*liftFrame
  }
  this.state.viewPitch=pitch/RAD;
  const cam=this.cam,at=new this.cc.Vec3(lateral,focusY,target);
  this.eye.setPosition(lateral+sin(yaw)*cos(pitch)*d,at.y+sin(pitch)*d,target+cos(yaw)*cos(pitch)*d);
  this.eye.lookAt(at);cam.fov=fov;
   if(this.art.summer?.pastry)this.art.summer.windowEye=this.eye.position.x;
  cam.camera?.update(true);
  if(this.rain){
   const v=this.eye.position;
   this.rain.show(v.x,v.y,v.z,fov,at,pitch/RAD)
  }
  if(this.reflection){
   const v=this.eye.position;
   this.reflection.show(v.x,v.y,v.z,fov,at,pitch/RAD)
  }
  if(this.studying&&this.rest.size){
   const dial=bankView?.flowerclock||bankView?.firclock||bankView?.waxValley||bankView?.shelter;
   const progress=dial?smooth(1-x):smooth(clip((.86-x)/.81));
   // The flower lawn and the clock workshop can be viewed nearly edge-on.
   // Fold to miniature scale as we leave the playing camera. Keep the feet
   // planted and each object rigid, including the taller delivery parcels.
   for(const f of this.tokens.values()){
    const h=this.rest.get(f.key);
    const miniature=bankView?.shelter||bankView?.waxValley?(h?.size??.406):bankView?.flowerclock?(h ? .645 : .399):(h ? .675 : .439);
    const scale=dial?1-(1-miniature)*progress:1;
    if(dial)f.n.setScale(scale,scale,scale);
    if(h)setRest(f,h,progress,scale)
   }
  }
  if(t>=1)this.mapBoard();
 }
 // Look through the final lens at the strip behind the target counters.
 // A bridge, lantern or flower pot may be taller than the ground; position
 // the carrier above those solids, independently of the model's footprint.
 shelfHeight(art){
  const a=this.landingMeshes?.art===art&&this.landingMeshes.tray;
  const measure=a&&a.pitch===this.playPitch&&a.row===this.shelfRow?a:rackScan(art,this.playPitch,this.shelfRow);
  measure.finish();return measure.value
 }
 mapBoard(){
  const cam=this.cam.camera,p=new this.cc.Vec3();
  let tight=99,area=[];
  const px=(x,y,z)=>{
   cam.worldToScreen(p,new this.cc.Vec3(x,y+.162,z));
   return [p.x/cam.width*390,844-p.y/cam.height*844]
  };
  for(let i=0;i<49;i++){
    let [u,v]=px(...this.cells[i]);
    if(!Number.isFinite(u+v))throw Error('相机还未完成投影');
    for(let [s,t] of area){let a=abs(s-u),b=abs(t-v);tight=min(tight,(a*a+b*b)/(a+b))}
    area.push([u,v]);
  }
  if(this.art.summer?.bindCentre){
   const [x,y,z]=W.flowerHill.pin;
   this.art.summer.bindCentre(...px(x,y-.162,z))
  }
  const stamp=this.art.summer;
  if(stamp?.elephantbend&&stamp.printGround){
   const [x,y,z]=stamp.printGround.foot;
   stamp.touchCentre=px(x,y-.162,z)
  }
  this.points=area;this.hitSize=tight;
 }
 near(x,y){
  if(!this.points||!this.ready)return -1;
  let best=33.8,idx=-1;
  this.points.forEach(([s,t],i)=>{let d=hypot(x-s,y-t);if(d<best){best=d;idx=i}});
  return idx;
 }

 slot(tile,pool=this.stock,prepare=false){
  const blue=(this.key==='canal'||this.key==='cliffmarket')&&tile.post==='cart'&&tile.id===this.blueId;
  const scope=tile.post==='cart'&&!!W.cargoRole(this.key,this.state.initialGoals?.deliveries,tile.id===this.blueId);
  const k=keyOf(tile)+(blue?':blue':scope?':scope':'');
  const mesh=this.cache('tile '+k,()=>{
   const g=tile.post?localPost(blue||scope?{...tile,blue,scope}:tile,this.key):W.gem(tile.type,tile.special,this.key),p=g.positions;
   let y=Infinity;for(let i=1;i<p.length;i+=3)y=min(y,p[i]);
   for(let i=1;i<p.length;i+=3)p[i]-=y;
   if(this.pawnLight)W.grottoNormals(g);
   const tilt=carved[this.key]?.[tile.type];
   if(tilt&&!tile.special&&!tile.post)this.rest.set(k,restProfile(p,tilt,keepsakeSize[this.key]?.[tile.type]));
   return g
  });
  if(prepare)return mesh;
  let n=pool.pop();
  if(!n){
   n=this.draw('Token '+tile.id,mesh,this.pawnLight||this.solid);
   if(this.reflection)n.layer=this.reflection.layer;
   return n
  }
  // Creator refreshes bounds only while enabled, including reused slots.
  n.active=true;n.name='Wind·Token '+tile.id;
  const r=n.getComponent(this.cc.MeshRenderer);
  if(r.mesh!==mesh){r.mesh=mesh;r.setSharedMaterial(this.pawnLight||this.solid,0)}
  return n;
 }
 sync(board,keep=false){
  let use=new Set(board.filter(Boolean).map(t=>t.id));
  for(let [id,ref] of this.tokens)if(!use.has(id)){
   ref.n.active=false;this.stock.push(ref.n);this.tokens.delete(id)
  }
  for(let [i,t] of board.entries())if(t){
   let ref=this.tokens.get(t.id);
   if(ref&&ref.key!==keyOf(t)){ref.n.active=false;this.stock.push(ref.n);ref=null}
   if(!ref){
    ref={n:this.slot(t),key:keyOf(t),id:t.id};this.tokens.set(t.id,ref)
   }
   ref.n.active=true;
   let [x,y,z]=this.cells[i];ref.i=i;ref.y=y+(t.post==='cart'?(this.key==='canal'||this.key==='riverlight'||this.key==='bluegrotto'||this.key==='atoll'||this.key==='millrace'||this.key==='glasshouse'||this.key==='whitesail'||this.key==='reedbank'||this.key==='glowwood'||W.atDesk?.(this.key) ? .018 : .095):0);ref.x=x;ref.z=z;
   if(!keep){ref.n.setPosition(x,ref.y,z);ref.n.setScale(1,1,1);ref.n.setRotationFromEuler(0,t.post==='cart'&&this.crease?creaseAngle(this.crease,i):0,0)}
  }
  this.board=board;
 }
 // Glass thread follows the real gutter between two rows / columns.
 // Only the travelling bead rises above the pieces; no hit geometry.
 tieBells(pieces,concealed=false){
  if(!this.strands){
   const pairs=pieces.filter(p=>p.mate!=null&&p.mate>p.index);
   if(!pairs.length)return;
   const bead=this.cache('courier of light',()=>{
    const g=new Shape();
    g.ball(0,0,0,.119,.102,.119,0xffac38,10,6);
    g.ball(-.009,.055,-.008,.085,.079,.085,0xffffd9,10,5);
    for(let a of [0,PI*.5,PI,1.5*PI])g.tube([0,.073,0],[cos(a)*.202,.062,sin(a)*.202],.048,.003,0xffeb8d,5);
    return g
   });
   this.strands=pairs.map(({index:a,mate:b})=>{
    const [x,y,z]=this.cells[a],[xx,yy,zz]=this.cells[b],horizontal=abs(xx-x)>abs(zz-z);
    const pt=u=>{
     const f=sin(PI*u),edge=.438+.059*f;
     return [x+(xx-x)*u+(horizontal?.108:edge),y+(yy-y)*u+.164-.065*f,z+(zz-z)*u-(horizontal?edge:.121)]
    };
    const g=chimeLine(pt);
    const cord=this.draw('铃线 '+a+' '+b,g);
    const star=this.draw('风信 '+a+' '+b,bead);star.active=false;
    return {a,b,pt,cord,star};
   })
  }
  for(const f of this.strands){
   f.cord.active=!concealed&&pieces.some(p=>!p.done&&p.index===f.a);
   f.star.active=false;
  }
 }
 relay(f,t,reverse){
  const u=reverse?1-t:t,[x,y,z]=f.pt(u),q=max(.001,pow(max(0,sin(PI*u)),.43));
  f.star.active=f.cord.active&&t>.001&&t<.999;
  if(f.star.active){
   f.star.setScale(q,q,q);f.star.setPosition(x,y+.407+q*.133,z);
   f.star.setRotationFromEuler(0,108*u,0)
  }
 }
 trimKeys(v){
  let names=[...[...(v.rootsAfter??v.roots??[])].map(([i,l])=>[i,(this.key==='windcourt'?'seal':'root')+l]),
    ...(v.mossAfter??v.moss??[]).map(i=>[i,['falls','paddy','lagoon','windcourt','canal','citrus','glassbay','saltmirror','bluegrotto','atoll','airfield','glasshouse','whitesail','reedbank','glowwood','kilnyard','starcape','bakehouse','flowercart','cloudrail','steamer','darkroom','playhouse','boatlift','springsteps','flowerclock','firclock','beegarden','dyebrook','bambooyard','elephantbend'].includes(this.key)?'mist':this.key==='mirrorice'?'rime':'moss']),
    ...(v.piecesAfter??v.regionPieces??[]).filter(t=>!t.done).map(t=>[t.index,'bell'+max(1,t.hits-t.progress)])];
  let b=('beaconTargetAfter' in v)?v.beaconTargetAfter:v.beaconTarget;
  if(b&&b.index>=0&&b.index<49)names.push([b.index,'beacon'+(b.type??6)]);
  return names
 }
 trims(v){
  const pieces=v.piecesAfter??v.regionPieces??[];
  if(this.strands||pieces.some(t=>t.mate!=null))this.tieBells(pieces);
  const names=this.trimKeys(v);
  names.forEach(([i,name],j)=>{
   let n=this.ornaments[j],m=this.cache(name,()=>mark(name,this.key));
   if(!n){n=this.ornaments[j]=this.draw('Obstacle',m)}
   else{
    n.active=true;
    let mr=n.getComponent(this.cc.MeshRenderer);
    if(mr.mesh!==m){mr.mesh=m;mr.setSharedMaterial(this.solid,0)}
   }
   n.setPosition(...this.cells[i]);n.windCell=i
  });
  for(let i=names.length;i<this.ornaments.length;i++)this.ornaments[i].active=false
 }
 focus(a=-1,b=-1){
  [a,b].forEach((v,i)=>{
   const n=this.guide[i];n.active=Number.isInteger(v)&&v>=0&&v<49;
   if(n.active){n.setPosition(...this.cells[v])}
  })
 }
 // Project from the current scenic lens onto the lagoon. A dry tap
 // high on the ceiling cannot produce an impulse outside the inlet.
 stopWheel(){
  const s=this.art?.summer;if(!s?.hand)return;
  s.hand('cancel',0,0,this.clock);
  if(this.turning)window.__windHost?.turn?.(this.key,0);
  this.turning=false
 }
 summerAt(x,y,apply,wheelOnly=false){
  const touch=this.art?.summer?.touch;
  if(!touch||this.stop||!this.running)return false;
  const c=this.cam.camera;if(!c)return false;
  const s=this.art.summer;
  // The stream and the wheel nearly touch at the top-left of a short
  // phone. Reserve the patch under the print before the round handle.
  // Its centre comes from the same projection as the actual toes.
  if(this.ready&&!this.studying&&s.touchCentre&&s.pressPrint&&
     max(abs(s.touchCentre[0]-x),abs(s.touchCentre[1]-y))<27){
   return !wheelOnly&&s.pressPrint(this.clock,apply)
  }
  const ray=this.tideRay??(this.tideRay=new this.cc.geometry.Ray());
  c.screenPointToRay(ray,x*c.width/390,(1-y/844)*c.height);
  const turn=s.turnAt;
  return wheelOnly&&turn?turn(ray,this.clock):touch(ray,this.clock,apply)
 }
 beachAt(x,y){
  const friend=this.art.sand?.greeter;
  if(!friend||this.stop||!this.running)return false;
  const c=this.cam.camera;if(!c)return false;
  const ray=this.tideRay??(this.tideRay=new this.cc.geometry.Ray());
  c.screenPointToRay(ray,x*c.width/390,(1-y/844)*c.height);
  if(ray.d.y>=-.006)return false;
  const k=(friend.y+.117-ray.o.y)/ray.d.y;
  return k>0&&friend.touch(ray.o.x+k*ray.d.x,ray.o.z+k*ray.d.z,this.clock)
 }
 rippleAt(x,y,trail=false,play=false){
  const splash=this.art.summer?.splash;
  if((!splash&&!this.tideField)||this.stop||!this.running)return;
  const c=this.cam.camera;if(!c)return;
  const ray=this.tideRay??(this.tideRay=new this.cc.geometry.Ray());
  c.screenPointToRay(ray,x*c.width/390,(1-y/844)*c.height);
  if(!trail&&this.art.sand&&this.beachAt(x,y))return;
  if(splash)return splash(ray,this.clock,trail,play);
  if(this.art.blue?.touch)return this.art.blue.touch(ray,this.tideField,this.clock,trail);
  if(ray.d.y>=-.014)return;
  const k=-(ray.o.y+(this.art.summer?.stream||this.art.summer?.rainlight?0:.059))/ray.d.y;
  if(k<=0)return;
  const X=ray.o.x+ray.d.x*k,Z=ray.o.z+ray.d.z*k;
  if(Math.abs(X)>3.66||Z< -8.811||Z>6.441)return;
  this.tideField.excite(X,Z,trail?.133:.451,this.clock,trail)
 }
 drag(i,u,v){
  if(!this.ready||!this.board[i]||this.board[i].post)return;
  const f=this.tokens.get(this.board[i].id);if(!f)return;
  const q=1/max(1,hypot(u,v)/.58);f.n.setPosition(f.x+u*q,f.y+.182,f.z+v*q);
  (this.grass??this.sand)?.press(f.x+u*q,f.z+v*q,this.clock);
  this.tideField?.excite(f.x+u*q,f.z+v*q,(u||v) ? .097 : .176,this.clock,!!(u||v));
  f.n.setScale(1.08,1.08,1.08);f.n.setRotationFromEuler(13*v*q,0,-14*u*q)
 }
 resetPointer(accept=false){(this.grass??this.sand)?.lift(this.clock,accept);if(!this.celebrating&&this.board)this.sync(this.board);this.focus()}
 // A miniature shares the target's actual mesh. Its arc and endpoint
 // live in the tilted world, so an inset or a crop cannot displace it.
 carry(i,slot,delay=0){
  if(this.reduced||this.celebrating||!this.cells[i]||!slot?.icon?.activeInHierarchy)return false;
  const renderer=slot.icon.getComponent(this.cc.MeshRenderer);
  if(!renderer?.mesh)return false;
  const group=this.pickups??(this.pickups=[]);
  let f=group.find(q=>!q.go);
  if(!f){
   if(group.length>=9)return true; // Already dense; no further signal needed.
   f={n:this.draw('拾取',renderer.mesh)};
   group.push(f)
  }else{
   const r=f.n.getComponent(this.cc.MeshRenderer);
   f.n.active=true;
   if(r.mesh!==renderer.mesh){r.mesh=renderer.mesh;r.setSharedMaterial(this.solid,0)}
  }
  const [x,y,z]=this.cells[i];
  const p=slot.icon.worldPosition;
  const scale=slot.icon.worldScale.x;
  Object.assign(f,{slot,x,y:y+.34,z,toX:p.x,toY:p.y,toZ:p.z,scale,start:this.clock+delay,go:true});
  f.n.name='Wind·拾取 '+slot.key;
  f.n.active=false;return true
 }
 advancePickups(t){
  for(const f of this.pickups){
   if(!f.go)continue;
   if(this.celebrating||this.studying||!f.slot.icon?.isValid||!f.slot.icon.activeInHierarchy){
    f.n.active=f.go=false;continue
   }
   const u=clip((t-f.start)/.428),q=clip((u-.047)/.866),v=smooth(q),arc=sin(PI*q);
   f.n.active=u>0;
   const w=f.x<0?-1:1;
   f.n.setPosition(f.x+(f.toX-f.x)*v+.197*arc*w,f.y+(f.toY-f.y)*v+.823*arc,f.z+(f.toZ-f.z)*v-.071*arc);
   f.n.setRotationFromEuler(-14.6*arc,15.2*w*arc,4.86*arc);
   const scale=(.365+.119*arc+v*v*(min(.85,f.scale)-.365))*smooth(5.48*u);
   f.n.setScale(scale,scale,scale);
   if(u>=1)f.n.active=f.go=false
  }
 }
 burst(i,type=0,count=6){
  if(this.reduced)return;
  const [x,y,z]=this.cells[i];
  for(let j=0;j<count;j++){
   let p=this.sparks.find(v=>v.left<0);
   if(!p){
    if(this.sparks.length>=66)break;
    let g=new Shape();
    g.turned(0,0,0,[[0,-.09,0xff7c2c],[.054,-.02,0xffe471],[.068,.01,0xffffd8],[.002,.127,0xfffcce]],5);
    p={n:this.draw('Stardust',this.cache('spark',()=>g))};this.sparks.push(p)
   }
   let a=(j+this.rng()*.72)*TAU/count,speed=1.13+this.rng()*1.1;
   p.n.active=true;p.n.setPosition(x,.45,z);p.n.setScale(.18,.18,.18);
   Object.assign(p,{x,z,ground:y,u:cos(a)*speed,v:sin(a)*speed,y:1+this.rng()*2,dur:.29+this.rng()*.3});
   p.left=p.dur
  }
 }
 stepJob(job){
  const t=clip((this.clock-job.start)/job.length);
  try{job.fn(t);if(t===1){this.pending=null;job.ok(true)}}catch(e){this.pending=null;job.no(e)}
 }
 prepareStop(row){
  this.clearStop();
  if(this.disposed||this.reduced||!row||this.key===row.region||!W.approaches?.[row.region])return;
  const source=this.key==='bambooyard'&&row.region==='elephantbend'?this.art:null;
  this.nextStop=nextStop(this.cc,row,source);this.preparing=true
 }
 clearStop(){
  this.nextStop?.close();this.nextStop=null;this.preparing=false
 }
 takeStop(s){
  try{return this.nextStop?.take(s)}
  finally{this.clearStop()}
 }
 run(time){
  if(!this.running)return;
  const dt=clip((time-this.last)/1000,0,.053);this.last=time;
  if(!document.hidden&&!this.stop&&(!this.captain||this.captain.onstage())){
   this.clock+=dt;let t=this.clock;
   this.state.pulse=max(0,this.state.pulse-dt*1.36);
   // Move the food and its carrier on the same clock. Other animations
   // keep their existing camera and reflection update order.
   const job=this.pending,serving=!!(this.state.supply||this.art.summer?.exposure||this.art.summer?.intro);
   if(job&&serving)this.stepJob(job);
   this.platform?.update(t,this.state);
   for(let {n,run} of this.moving)run(n,t,this.state);
   const s=this.art.summer;
   if(s?.hand){
    const speed=this.ready?clip(abs(s.spin??0)/8)*(s.held?1-smooth((t-s.lastWhirl-.055)/.093):1):0;
    if(speed>0||this.turning)window.__windHost?.turn?.(this.key,speed,s.beckon?clip(s.beckon[0]/5.7,-.577,.577):.43);
    this.turning=speed>0
   }
   if(!this.reduced){
    this.clouds.forEach((n,i)=>n.setPosition(sin(t*.29+1.2*i)*.59,sin(t*.83+i*.85)*.242,cos(t*.31+i)*.42));
    for(let n of this.guide)if(n.active){let s=.975+.041*cos(t*7);n.setScale(s,1,s)}
   }
   for(let p of this.sparks)if(p.left>=0){
    p.left-=dt;let k=p.dur-p.left,s=max(0,sin(PI*k/p.dur));
    p.n.setPosition(p.x+p.u*k,p.ground+.32+k*(p.y-6.7*k),p.z+p.v*k);
    p.n.setScale(s,s*1.25,s);p.n.setRotationFromEuler(k*463,0,-p.u*32);
    if(p.left<0)p.n.active=false
   }
   if(job&&!serving)this.stepJob(job);
   if(this.pickups)this.advancePickups(t);
   this.surfaceContact?.(this.tokens);
   this.sand?.advance(t);
   if(this.preparing){
    try{this.preparing=!this.nextStop.advance()}
    catch(err){this.clearStop();console.warn('提前准备下一站失败',err)}
   }
  }
  this.frame=requestAnimationFrame(this.run);
 }
 tween(ms,fn){
  if(!this.running)return Promise.resolve(false);
  if(this.pending)throw Error('不能同时播放两个落子动作');
  return new Promise((ok,no)=>{
   fn(0);
   this.pending={start:this.clock,length:(this.reduced?min(94,ms):ms)*.001,fn,ok,no}
  })
 }
 showRoutes(board){
  if(!this.tracks)return;
  this.state.reduced=this.reduced;
  const travel=this.state.travel??(this.state.travel=[]);
  this.state.docked=this.tracks.map(({lane,node},j)=>{
   const k=lane.findIndex(i=>board[i]?.post==='cart');
   travel[j]=k<0?1:k/max(1,lane.length-1);
   node.active=k>=0;
   return !node.active
  })
 }
 updateState(s){
  if(this.art.summer?.horology&&Number.isInteger(s.petals))this.state.hit=s.petals;
  Object.assign(this.state,{turn:s.turn,status:s.status,phase:s.scene.phase,goals:s.goals,tool:!!s.tool?.kind,initialGoals:s.initialGoals,reduced:this.reduced});
 }
 // At the far end of a bridge the board is still empty, but its own
 // room, lighting and mesh pool are live. Prepare one missing mesh or
 // one hidden token at a time. Walk backwards so sync() pops the right
 // mesh for each cell. No game state, idle callbacks or spare pools.
 *stageFreight(next){
  if(next.region!==this.key||next.ordinal!==1||this.tokens.size||this.stock.length||
     this.board||!next.board?.length||next.board.some(t=>t?.post))return;
  const spare=[];
  for(let i=next.board.length-1;i>=0;i--){
   const tile=next.board[i];if(!tile)continue;
   if(!this.running||this.reduced||this.board||this.tokens.size)return;
   if(!this.meshes.has('tile '+keyOf(tile))){
    this.slot(tile,spare,true);yield
   }
   if(!this.running||this.reduced||this.board||this.tokens.size)return;
   const n=this.slot(tile,spare);
   n.active=false;
   this.stock.push(n);yield
  }
 }
 // Use the short move within a single place to line up the already
 // hidden tokens. Do not touch a live renderer, or dequeue or create
 // board nodes during the trip. Skipping is safe at any yield point.
 *lineUp(next){
  const cc=this.cc;
  const available=new Map();
  for(const n of this.stock){
   const m=n.getComponent(cc.MeshRenderer).mesh;
   if(!available.has(m))available.set(m,[]);
   available.get(m).push(n)
  }
  const order=[];
  for(const t of next.board)if(t){
   if(t.post){order.push(null);continue}
   const k='tile '+keyOf(t);
   let mesh=this.meshes.get(k);
   if(!mesh){mesh=this.slot(t,this.stock,true);yield}
   order.push(available.get(mesh)?.pop())
  }
  const free=[];
  for(const v of available.values())free.push(...v);
  if(this.stock.length>=order.length){
   for(let i=0;i<order.length;i++)if(!order[i])order[i]=free.pop();
   this.stock.length=0;
   this.stock.push(...free,...order.reverse())
  }
  // The next strand connects different cells, even when its two bells
  // look the same. Prepare a single hidden pair while the lens returns.
  // Enter() remains valid after every yield or when the trip is skipped.
  const pieces=next.regionPieces??[];
  if(pieces.some(t=>t.mate!=null)){
   this.tieBells(pieces,true);yield
  }
  for(const [j,[,name]] of this.trimKeys(next).entries()){
   let mesh=this.meshes.get(name);
   if(!mesh){mesh=this.cache(name,()=>mark(name,this.key));yield}
   if(!this.ornaments[j]){
    const n=this.ornaments[j]=this.draw('Obstacle',mesh);
    n.active=false;yield
   }
  }
 }
 turnAtBank(next){
  const land=this.art,s=land.summer;
  if(next.region!==this.key||!s||(!s.boatlift&&!s.springsteps&&!s.horology&&!s.waxValley&&!s.shelter)||s.k+2!==next.ordinal)
   throw Error('景点的关卡顺序不一致');
  // Only per-board cues retire. Tokens use the existing stock. Reset
  // both ends of a chime and all lanes before indexing the next board.
  for(const {cord,star} of this.strands||[]){cord.destroy();star.destroy()}
  for(const a of this.tracks||[])a.node.destroy();
  this.strands=this.tracks=null;
  for(const a of this.ornaments)a.active=false;
  this.sync([]);this.updateState(next);
  Object.assign(this.state,{docked:[],travel:[],pulse:0,lastCell:-1,hit:0,combo:0,supply:null});
  this.yaw=land.yaw;this.pitch=land.pitch;this.distance=land.distance;this.aim=land.aim;
  s.k=next.ordinal-1;
  s.reset(next,this.clock);s.step(this.clock,this.state);
  this.setLens(0)
 }
 async enter(s,fast=false,approach){
  this.updateState(s);
  this.art.summer?.reset?.(s,this.clock);
  if(this.art.summer?.bouquet)this.aim=this.art.aim;
  if(this.art.paper)this.crease=(s.postRoutes||[s.postRoute]).filter(Boolean);
  this.celebrating=false;this.ready=false;this.resetPointer();
  // On the bamboo line the train finishes braking at 1.75 seconds. Count
  // the time already spent looking around on the map before starting the dolly.
  if(this.key==='bamboo'&&this.clock<1.79){
    if(this.reduced||fast){this.clock=1.79;for(const {n,run} of this.moving)run(n,this.clock,this.state)}
    else if(!await this.tween((1.79-this.clock)*1000,()=>{}))return false;
  }
  if(this.key==='canal'||this.key==='cliffmarket'||this.key==='darkroom'||this.key==='playhouse'||this.key==='flowerclock'||this.key==='beegarden'||this.key==='dyebrook'||this.key==='bambooyard'||this.key==='elephantbend')this.blueId=s.board[s.postRoutes?.[1]?.find(i=>s.board[i]?.post==='cart')]?.id;
  this.sync(s.board);this.trims(s);
  if(!this.tracks){
   const lanes=s.postRoutes||[s.postRoute];
   this.tracks=lanes.filter(l=>l?.length).map((lane,index)=>{
     const shape=W.serviceTrack?.(this.cells,lane,this.key,index)??mailTrack(this.cells,lane);
     return {lane,node:this.draw((this.key==='cliffmarket'?'缆绳':this.key==='canal'||this.key==='riverlight'||this.key==='bluegrotto'||this.key==='atoll'||this.key==='millrace'?'水路':this.key==='glasshouse'?'木槽':this.key==='whitesail'?'升帆索':this.key==='bakehouse'?'面包架':this.key==='cloudrail'?'行李轨':this.key==='steamer'?'系缆':this.key==='darkroom'?'晾片线':this.key==='playhouse'?'提线轨':this.key==='boatlift'?'闸绳':this.key==='springsteps'?'水脉':this.key==='flowerclock'?'花径':this.key==='firclock'?'钟链':this.key==='beegarden'?'蜡盘':this.key==='dyebrook'?'水槽':this.key==='bambooyard'?'伞线':this.key==='elephantbend'?'雨沟':this.key==='flowercart'?'缎带':this.key==='starcape'?'星轨':this.key==='kilnyard'?'装匣路线':this.key==='glowwood'?'寄信的树根':this.key==='reedbank'?'苇绳':this.key==='kitehouse'?'试飞路线':'邮路')+index,shape)}
   });
  }
  this.showRoutes(s.board);
  if(this.reduced){
   // A direct cut, rather than a rapid dolly with bare markers.
   this.setLens(1);this.ao.active=this.ready=true;return true
  }
  // The beacon belongs to a token. Bring its halo in under that
  // specific piece, never alone in the open water before touchdown.
  const staged=this.art.blue||this.art.strait||this.art.brine||this.art.sand||this.art.paper||this.art.summer;
  let appearAt;
  if(staged){
   appearAt=new Float32Array(49);
   for(const a of this.tracks)a.node.active=false;
   for(const a of this.ornaments)if(a.active)a.setScale(.001,.001,.001)
  }
  const seed=this.seedOrder;this.seedOrder=null;
  if(fast)seed?.end();
  const incoming=fast?null:seed??W.arrivingOrder?.(this,s);
  this.entering=false;
  const served=this.art.summer?.transfer!=null;
  if(served)this.art.summer.transfer=null;
  const start=served?0:.145,finish=served?.606:.663;
  const born=seed?clip(seed.progress+1):0;
  if(incoming)incoming.stage(served?1:born);
  const active=await this.tween(fast?391:1440,t=>{
   const poured=clip((t-start)/(finish-start));
   if(incoming){
    if(t<start)incoming.stage(born+(1-born)*t/start);
    else incoming.send(poured)
   }
   if(!fast&&!this.reduced&&this.strands&&s.turn===0)for(const f of this.strands)this.relay(f,clip((t-.55)/.45),false);
   const lens=fast?1:incoming?smooth(clip(t/.91)):.02+.98*min(1,t/.886);
   this.setLens(lens);this.ao.active=fast||t>.622;
   for(const f of this.tokens.values()){
    if(!fast&&s.board[f.i]?.post==='cart'&&this.art.summer?.receive?.(s,t,f)){
     if(staged)appearAt[f.i]=1;
     continue
    }
    if(incoming&&incoming.place(f,poured,poured,poured,1,0)){
     if(staged)appearAt[f.i]=smooth((poured-.727)/.273);
     continue
    }
    let p=clip((t-(fast?0:.42)-(.032*(f.z+3)+.011*abs(f.x)))/(fast?.63:.332));
    const q=max(.001,bounce(p));
    f.n.setPosition(f.x,f.y+(1-p)**2*.981,f.z);
    f.n.setScale(q,q,q);
    if(staged)appearAt[f.i]=p
   }
   approach?.(t,lens>=1);
   if(staged){
    for(const a of this.ornaments)if(a.active){
     const r=max(.001,smooth((appearAt[a.windCell]-.27)/.42));
     a.setScale(r,r,r)
    }
    for(let i=0;i<this.tracks.length;i++){
     const track=this.tracks[i];track.node.active=!this.state.docked[i]&&t>(fast?.19:.561)
    }
   }
  });
  incoming?.end();
  if(active){
   this.setLens(1);this.sync(s.board);this.ready=true;
   if(staged)for(const a of this.ornaments)a.setScale(1,1,1)
  }
  return active;
 }
 async recoil(a,b){
  this.resetPointer();this.ready=false;
  let f=this.tokens.get(this.board[a]?.id),k=this.tokens.get(this.board[b]?.id);
  if(!f){this.ready=true;return}
  await this.tween(266,t=>{
   let q=.293*sin(PI*t);
   if(k){
    let x=(k.x-f.x)*q,z=(k.z-f.z)*q;
    f.n.setPosition(f.x+x,f.y+.67*q,f.z+z);k.n.setPosition(k.x-x,k.y,k.z-z)
   }else f.n.setPosition(f.x+.28*q*sin(4*PI*t),f.y,f.z)
  });this.ready=true
 }

 async play(out,observer){
  this.ready=false;this.resetPointer();
  let combo=0;
  const orders=W.orderBatches(this,out.frames);
  try{
  for(const frame of out.frames){
   const order=orders.get(frame);
   if(!this.running)return false;
   const {before,after,kind}=frame;
   this.sync(before);
   if(kind==='clear'){
    let byId=new Map(frame.wave.removed.map(g=>[g.id,g]));
    combo++;let sprayed=false;
    const flowing=this.art?.summer?.rill?.start(frame.wave,before);
    let loosen=[],sweeping=frame.wave.effects?.some(e=>e.kind==='season-wind')||frame.events?.some(e=>e.kind==='spring-open');
    for(let h of frame.wave.postHits||[])if(h.kind==='box'){
     let id=before[h.index]?.id;if(!h.after)byId.set(id,h);
     else if(this.tokens.has(id))loosen.push(this.tokens.get(id))
    }
    const items=Array.from(this.tokens.values()).filter(f=>byId.has(f.id));
    const relays=[];
    if(this.strands&&!this.reduced){
     const events=frame.events||[];
     for(const f of this.strands){
      const rings=e=>e.index===f.a||e.index===f.b;
      if(!f.cord.active||!events.some(e=>e.kind==='chime-rang'&&rings(e)))continue;
      const echo=events.find(e=>e.kind==='wind-echo'&&rings(e));
      relays.push([f,echo?.from===f.b])
     }
    }
    await this.tween(flowing?flowing.ms:sweeping?663:relays.length?427:combo===1?252:205,t=>{
     flowing?.draw(t);
     order?.stage(t);
    if(relays.length)for(const [f,r] of relays)this.relay(f,clip((t-.09)/.85),r);
     let q=min(1,t*1.31),s=max(.002,1+.27*sin(q*PI*1.19)-smooth((q-.39)/.61));
     if(!sprayed&&(flowing?t>.121:q>.45)){
      sprayed=true;Object.assign(this.state,{pulse:1,hit:this.state.hit+1,combo,lastCell:items[0]?.i??-1});
      if((this.key==='bluegrotto'||this.art.summer?.stream||this.art.summer?.springsteps)&&!this.reduced&&items.length)
       this.state.clearWater={id:this.state.hit,cell:items[items.length>>1].i};
      for(let f of items)if(!sweeping&&!flowing){
       if(this.sand)this.sand.settle(f.x,f.z,this.clock);
       this.burst(f.i,before[f.i]?.type)
      }
      observer?.('wave',frame,combo)
     }
     for(let f of loosen){
      f.n.setPosition(f.x,f.y+.16*sin(q*PI),f.z);
      f.n.setRotationFromEuler(0,8*sin(q*PI*3),-13*sin(q*PI))
     }
     for(let f of items){
      if(flowing){
       const w=flowing.fall(f.i,t),h=sin(w*PI);
       if(w>.39&&!f.wet){this.burst(f.i,before[f.i]?.type,3);f.wet=true}
       const m=max(.002,1+.114*h-smooth((w-.292)/.708));
       f.n.setPosition(f.x,f.y+.192*h,f.z);
       f.n.setRotationFromEuler(14*h,32*w,(f.i%2?-1:1)*18*h);
       f.n.setScale(m,m,m)
      }else if(sweeping){
       const radius=hypot(f.i%7-3,Math.floor(f.i/7)-3),v=clip((t-.114*radius)*1.93);
       if(v>.35&&!f.wind){f.wind=true;this.burst(f.i,5,2)}
       const b=sin(PI*v),m=max(.002,1+.16*b-smooth((v-.25)/.75));
       f.n.setPosition(f.x+v*.502+.137*b,f.y+.459*b,f.z-.356*v);
       f.n.setScale(m,m,m);f.n.setRotationFromEuler(b*39,94*v,14*b)
      }else{
       f.n.setPosition(f.x,f.y+.25*sin(q*PI),f.z);
       f.n.setScale(s,s*(1+.22*sin(q*PI)),s);
       f.n.setRotationFromEuler(0,(f.i%2?-1:1)*q*33,0)
      }
     }
    })
   }else if(kind==='post'){
    const a=frame.from,b=frame.to,leave=frame.delivered;
    // The distant basket or skiff travels with the actual piece. During
    // playback the current snapshot still precedes this specific step.
    const line=this.tracks?.findIndex(({lane})=>lane.includes(a)&&lane.includes(b))??-1;
    const lane=line>=0?this.tracks[line].lane:null,step=lane?lane.indexOf(a):0;
    const [x,y,z]=this.cells[a],[u,h,v]=this.cells[b],cart=this.tokens.get(before[a].id),parcel=this.tokens.get(before[b].id);
    const from=this.crease?creaseAngle(this.crease,a):0;
    const turn=this.crease?((creaseAngle(this.crease,b)-from+540)%360)-180:0;
    let arrived=false;
    const freight=leave&&line>=0&&this.art.summer?.freight;
    await this.tween(freight?(this.key==='steamer'?2092:1917):leave?547:394,t=>{
     const p=smooth(min(1,t*(freight?5.834:leave?1.35:1))),hop=sin(PI*p),q=leave&&!freight?max(.002,1-smooth((t-.68)/.32)):1;
     if(lane&&this.state.travel)this.state.travel[line]=(step+p)/max(1,lane.length-1);
     if(freight)freight(cart.n,t,line,x+(u-x)*p,y+(h-y)*p+.018+.075*hop,z+(v-z)*p,this.clock);
     else{
      cart.n.setPosition(x+(u-x)*p,y+(h-y)*p+(this.key==='canal'||this.key==='riverlight'||this.key==='bluegrotto'||this.key==='atoll'||this.key==='millrace'||this.key==='glasshouse'||this.key==='whitesail'||this.key==='reedbank'||this.key==='glowwood'||W.atDesk?.(this.key) ? .018 : .095)+.075*hop+(leave?.4*p:0),z+(v-z)*p);
     cart.n.setScale(q,q*(1+.062*sin(PI*p*3)),q);
     cart.n.setRotationFromEuler(6*(v-z)*hop,from+turn*smooth((p-.35)/.62),-6*(u-x)*hop);
     }
     if(!leave)parcel.n.setPosition(u+(x-u)*p+.26*(v-z)*hop,h+(y-h)*p+.786*hop,v+(z-v)*p-.26*(u-x)*hop);
     if(!arrived&&(freight?t>.964:p>.84)){
       arrived=true;if(!freight)this.burst(b,0,leave?17:6);if(leave)observer?.('delivered',frame,combo)
     }
    });
    if(leave){this.showRoutes(after);if(freight)cart.n.active=false}
   }else if(kind==='action'||kind==='drop'||kind==='shuffle'){
    const old=new Map(before.map((g,i)=>[g?.id,i]));
    let maxDrop=1,moves=[];
    this.sync(after);
    // Spawn over the highest empty socket of each column. The first
    // token in the column travels the same distance as its siblings.
    let top=new Map(),under=new Map((frame.changes?.spawned||[]).filter(t=>t.belowPost).map(t=>[t.id,t.from]));
    for(let [i,g] of after.entries())if(g&&!old.has(g.id)&&!under.has(g.id))top.set(i%7,(top.get(i%7)||0)+1);
    for(let [i,g] of after.entries())if(g){
     let j=old.get(g.id);if(j===i)continue;
     let [toX,toY,toZ]=this.cells[i],start=j===undefined?[toX,toY+.24,toZ-(top.get(i%7)||1)*((this.cells[42+i%7][2]-this.cells[i%7][2])/6)]:this.cells[j];
     let hidden=under.has(g.id);
      if(hidden){let [x,y,z]=this.cells[under.get(g.id)];start=[x,y+.026,z+.447]}
      const dt=abs(start[2]-toZ);
     maxDrop=max(maxDrop,dt);
     moves.push({hidden,f:this.tokens.get(g.id),start,sprout:j===undefined,toX,toZ,side:j<i?1:-1})
    }
    const fall=kind==='drop',swap=kind==='action';
    const brine=this.key==='saltmirror';
    let touch=null,impact=0;
    if((brine||this.key==='bluegrotto'||this.art.summer?.stream||this.art.summer?.springsteps)&&!this.reduced&&moves.length&&(fall||swap)){
     // Choose the sliding half of a swap or the piece that fell the
     // furthest. Match dry salt to the actual squash / settling frame.
     const span=a=>abs(a.toZ-a.start[2]);
     const score=m=>span(m)+(brine&&fall?((m.sprout?0:8)+.01*m.toZ):0);
     touch=moves.reduce((a,b)=>score(b)>score(a)?b:a);
     if(brine&&swap)touch=moves.find(a=>a.side<0)||touch;
     impact=brine?(fall?.78/1.08+abs(touch.toX)*.022:.883):(fall?.769:.338)
    }
    const duration=fall?246+min(maxDrop,7)*35:swap?203:425;
    await this.tween(order?order.duration(duration):duration,t=>{
     order?.send(t);
     if(touch&&t>=impact){
      const key=fall?'fall':'touch';
      this.state[key]={id:(this.state[key]?.id||0)+1,cell:touch.f.i,dx:touch.toX-touch.start[0],dz:touch.toZ-touch.start[2]};
      touch=null
     }
     for(let {hidden,f,start,sprout,toX,toZ,side} of moves){
      let p=fall?clip((t-abs(toX)*.022)*1.08):t;
      let q=fall?(p<=.78?(p/.78)**1.68:1-.046*sin((p-.78)*PI/.22)):smooth(p);
      let x=start[0]+(toX-start[0])*q,z=start[2]+(toZ-start[2])*q;
      let scale=hidden?max(.002,bounce(clip((z-start[2])*1.9))):sprout?max(.002,smooth(1+(z-this.cells[f.i%7][2])*1.683)):1;
      let h=f.y*q+start[1]*(1-q)+sin(PI*p)*(swap?(side===1?.57:.055):fall?.12:.6);
      if(swap){
       const drift=.186*sin(PI*q);
       x+=(toZ-start[2])*drift;
       z-=(toX-start[0])*drift;
       if(side<0)this.sand?.slip(x,z,this.clock);
      }
      const press=fall?.12*max(0,1-abs(p-.78)*12):0;
      if(sprout&&order?.place(f,t,p,q,scale,press))continue;
      f.n.setPosition(x,h,z);f.n.setScale(scale*(1+press),scale*(1-press),scale*(1+press));
      f.n.setRotationFromEuler(0,side*sin(p*PI)*(fall?8:swap?18:41),0)
     }
    })
    order?.end();
   }else if(kind==='tool'){
    const cells=frame.cells||[frame.index];this.focus(cells[0]);
    for(let i of cells)if(i!=null)this.burst(i,5,11);
    await this.tween(194,()=>{});this.focus()
   }else if(kind==='scene'){
    this.scenePhase=frame.phaseAfter
   }
   if(!this.running)return false;
   if((this.key==='bluegrotto'||this.art.sand||this.art.paper||this.art.summer)&&frame.goalsAfter)this.state.goals=frame.goalsAfter;
   this.sync(after);this.trims(frame);observer?.('frame',frame,combo)
  }
  if(!this.running)return false;
  }finally{
   this.art?.summer?.rill?.clear();
   this.state.supply=null;this.pantry?.animate(null)
  }
  this.updateState(out.after);this.showRoutes(out.after.board);this.sync(out.after.board);this.trims(out.after);this.ready=true;return true
 }
 async finish(){
  this.ready=false;
  for(let i of [3,7,13,29,33,45])this.burst(i,0,9);
  // Let the destination respond before the gift appears. The puzzle
  // shares the same camera as the town throughout the pullback.
  this.celebrating=true;
  // The top-down lens is yaw independent. Reuse the artist's opening
  // composition after a free orbit so a successful crossing stays in view.
  this.yaw=this.art.summer?.endYaw??this.art.yaw??-12;this.pitch=this.art.pitch??18;this.distance=this.art.distance??16.45;
  const reveal=this.art.summer?.closingLens?.(this)??987;
  await this.tween(reveal,u=>{
    // Keep the little bounce on its own clock when the tracking shot
    // has further to travel. Do not stretch the last move.
    const t=clip(u*reveal/987);
    if(!this.reduced)this.setLens(1-smooth((u-.114)/.886));
    if(t>.39)this.ao.active=false;
    for(let f of this.tokens.values()){
     const q=clip(t*2.86-.095*hypot(f.x,f.z)),s=max(.001,1-smooth((q-.35)/.65));
     f.n.setPosition(f.x,f.y+.315*sin(PI*q),f.z);f.n.setScale(s,s,s)
    }
    if(t>.49){
      for(const f of this.ornaments)f.active=false;
      for(const a of this.tracks||[])a.node.active=false;
      for(const f of this.strands||[])f.cord.active=f.star.active=false
    }
  });
  this.setLens(0);this.ao.active=false;
  for(const f of this.tokens.values())f.n.active=false;
  const goodbye=this.art.summer?.begin?.(this.clock);
  if(goodbye&&this.running){
    const follow=this.art.summer.follow?.(this);
    if(!this.reduced){
     const linger=this.art.summer.lastLook?.()||0;
     const draw=follow??(()=>{});
     await this.tween(goodbye+linger,linger?u=>draw(min(1,u*(goodbye+linger)/goodbye)):draw)
    }
    else if(follow){
     // On a direct cut the lens and its subject must reach exactly the
     // same endpoint before drawing the results, including on a retry.
     for(const {n,run} of this.moving)run(n,this.clock,this.state);
     follow(1)
    }
  }
 }
 dispose(){
  if(this.disposed)return;this.disposed=true;this.running=this.ready=false;this.clearStop();
  this.seedOrder?.end();this.seedOrder=null;
  this.platform?.release();this.stopWheel();this.rain?.close();this.rain=null;
  this.reflection?.close();this.reflection=null;this.pawnLight=null;this.tideField=null;this.sand=null;this.grass=null;this.tideRay=null;this.surfaceContact=null;
  cancelAnimationFrame(this.frame);if(this.pending){this.pending.ok(false);this.pending=null}
  if(this.root?.isValid){this.root.active=false;this.root.destroy()}
  for(let c of this.original)if(c?.isValid)c.enabled=true;
  const resources=this.resources.splice(0).reverse(),cc=this.cc;
  const release=()=>{for(let r of resources)if(r&&r.isValid!==false)r.destroy?.()};
  if(cc.director.getScene())cc.director.once(cc.Director.EVENT_AFTER_DRAW,release);else release();
  this.pickups=null;this.pantry=null;this.art=null;this.moving.length=0;this.meshes.clear();this.rest.clear();this.tokens.clear();this.stock.length=0;
 }
}
W.chimeLine=chimeLine;
W.cellMark=mark;
W.ChapterSpace=ChapterSpace;
})();
