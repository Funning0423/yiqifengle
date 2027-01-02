/* The two villages share the last piece of rain. The cloth is carried
 * over the ridge. Water under the rim becomes the river at the calf's
 * feet. No result or inventory state lives on these rigs. */
(function(W){
'use strict';
const {sin,cos,PI,max,min,abs,exp,hypot}=Math,T=2*PI;
const {clip,Shape,mix,tint}=W,{ease,pulse,slab,mount}=W.breakfast,A=W.shelterTable;
const cast=(a,b,t)=>a+(b-a)*t,blend=(a,b,t)=>a.map((x,i)=>cast(x,b[i],t));
const cedar=0xab6336,wheat=0xe6ad57,husk=0x713924,frost=0xffefca,green=0x396459;
const seats=[[-1.936,.823,-6.442],[1.936,.823,-6.442]];
const nest=[0,.636,-6.592],top=[.117,4.526,-9.312],deg=180/PI;
const handle=[1.286,1.19,-6.562],sluice=[-1.24,1.091,-6.719];
const point=(bay,j)=>[(j?1:-1)*(bay?.454:.424),nest[1]+(bay?.063:.128),nest[2]];
const phases=[.262,.378,.522,.619,.778,1];
function hinged(s,share){
 const k=s.k;
 return cast(phases[k],phases[k+1],clip(share))
}
function start(o,bay){
 const {s}=o;
 s.bouquet=false;s.shelter=true;s.bambooyard=!bay;s.elephantbend=bay;
 s.prints=W.warmRain.brush(s,bay);
 if(!bay)W.rainMotion.silk(s);
 const light=bay?[.734,.788,.851,.921,1]:[.414,.492,.587,.653,.734];
 let from=light[s.k],to=from,changed=-10;
 s.riverLight=from;
 pulse(o,bay?sluice:handle,bay?null:[.145,2.217,-9.216]);
 const {step,reset,begin,touch,pulse:tap}=s;
 const lives=bay?[2.114,2.75,2.602,3.014,7.482]:[1.989,2.32,2.634,2.816,3.72];
 if(bay){
  s.breathTime=lives[4];
  // Read the destination before the reward card opens. Keep the
  // transferred object and the river alive while the camera rests.
  s.lastLook=()=>s.k===4?602:0
 }
 // A tap on a footprint is an invitation to the water, not a
 // wheel drag. The nearer crank wins on a shared line of sight.
 s.turnAt=(ray,t)=>touch(ray,t,false);
 s.touch=(ray,t,apply)=>touch(ray,t,apply)||!!(s.exitAt<0&&s.onWater?.(ray,t,apply));
 s.pulse=t=>{
  const sound=t-s.flash>.773;
  tap(t);
  if(sound&&!s.reduced)window.__windHost?.sceneAccent?.(bay?'elephantbend':'bambooyard',bay?-.18:.189)
 };
 s.reset=(v,t)=>{
  reset(v,t);s.rill?.clear();
  if(to!==light[s.k]){
   from=s.riverLight;to=light[s.k];changed=t
  }
  s.handover=s.final=s.worked=s.press=s.dew=s.tap=s.flutter=s.shove=0;
  s.shoreFov=0;
  s.bend=hinged(s,0);s.tinkle=false;s.outbound=false;s.guest=false;s.skiff=null;s.launch=false;
  s.wetting=null;s.accentAt=-4;s.nourish=0;
  s.silk?.pin(s.bend,0,0)
 };
 s.reset({},0);
 s.step=(t,v)=>{
  const dt=clip(t-s.ticked,0,.097);step(t,v);
  s.riverLight=s.reduced||t>=changed+1.46||t<changed?to:cast(from,to,ease(0,1.46,t-changed));
  const done=s.exitAt>=0;
  const share=done?1:clip(s.progress);
  if(s.reduced||t<s.ticked||done)s.worked=share;
  else s.worked+=(share-s.worked)*(1-exp(-11.775*dt));
  const q=s.final=done?s.reduced?1:clip((t-s.exitAt)/lives[s.k]):0;
  const age=max(0,t-s.flash),fade=1-ease(.016,.681,q);
  const a=s.tap=s.reduced?0:ease(0,.279,age)*(1-ease(1.217,2.072,age))*fade;
  const move=v?.supply?.top?v.supply:undefined;
  const push=s.press=move&&!s.reduced?(move.pull||0)*fade:0;
  // A runner pulls the inner joint of each rib. Do not scale the
  // outside of the canopy, and damp the twist before the next shot.
  const swing=s.reduced?0:sin(s.angle)*fade;
  s.shove=s.reduced?0:swing*.214+.309*sin(age*9.127)*exp(-1.5*age)*fade;
  s.bend=hinged(s,s.worked);
  const position=clip(s.bend+a*.132+push*.074);
  s.silk?.pin(s.arrivalOpen??position,s.shove,.49*a*sin(4.6*age));
  s.aperture?.();
  s.dew=ease(.36,.798,s.bend)*.19+.39*push+.32*a;
  if(!s.reduced&&s.k===4&&q>.53&&!s.tinkle){
   s.tinkle=true;window.__windHost?.sceneAccent?.(bay?'elephantbend':'bambooyard',bay?.237:-.192,bay?'chute':'slide')
  }
  s.flutter=s.reduced?0:sin(6.03*t)*.036;
  s.stir?.(t,v);s.skiff=skiff(s,t)
 };
 s.begin=t=>{begin(t);return lives[s.k]*1000};
 // Begin at calf height, on the open side of the split bamboo.
 // The butterfly then leads the eye back across to both leaves.
 if(bay)s.closingLens=v=>{
  if(s.k!==4)return;
  v.distance=13.882;v.yaw=-.719;v.pitch=11.536;v.aim=-7.96;
  s.finishX=-1.487;s.liftLens=.568;
  return 1806
 };
 s.follow=v=>{
  s.closingLens?.(v);
  const nearX=s.finishX,nearY=s.liftLens;
  const {yaw,pitch,distance,aim}=v,close=s.k>=3;
  return u=>{
   const q=ease(.013,.906,u),last=s.k===4,drift=last?ease(.377,.92,u):0;
   if(bay&&last){
    const zoom=ease(0.097,0.467,u),fall=ease(.441,.829,u),drift=turn(u);
    s.finishX=cast(nearX,-.531,zoom)+.531*fall+3.327*drift;
    s.liftLens=cast(nearY,.756,zoom)-1.52*fall;
    const around=ease(.461,.996,u),low=ease(.761,.992,u);
    v.yaw=cast(yaw,1.531,zoom)-90.974*around;
    // Follow from above the boom, over the shore and then align the
    // little wake with the real gap between the headlands.
    v.pitch=cast(pitch,21.14,zoom)+28.721*ease(.44,.754,u)-39.216*low;
    const rail=ease(.757,.907,u)*(1-ease(.911,.995,u));
    s.liftLens-=.304*low;
    s.finishX+=.944*rail;
    // Both hulls swing across the river together. Lead the cradle,
    // then keep their midpoint on the optical axis through the turn.
    // Ease back during the broadside so the nearer bow also clears.
    const broad=ease(.761,.881,u)*(1-ease(.92,1,u));
    v.pitch+=5.328*broad;
    v.distance=cast(distance,9.218,zoom)-4.516*fall-.312*low+.776*broad;
    const [X,,Z]=glide(drift),a=v.yaw/deg;
    const centre=Z+(s.finishX-X)*cos(a)/min(-.61,sin(a));
    v.aim=cast(cast(aim,-7.862,zoom)-1.8*fall+.807*drift,centre,
     ease(.762,.862,u)*(1-ease(.964,1,u)));
    // Resolve before setLens updates the reflected camera too.
    s.shoreFov=3.512*broad;v.setLens(0);return
   }
   s.finishX=q*(bay?close?.061:-.456:.051)+(bay?.591:.12)*drift;
   s.liftLens=q*(bay?1.231:1.567)+(bay?-.134:.789)*drift;
   v.yaw=cast(yaw,bay?-3.667:4.491,q);
   v.pitch=cast(pitch,bay?16.13:11.812,q)+(bay&&close?5.241:0)*q;
   v.distance=cast(distance,close?(bay?8.365:11.479):(bay?14.372:12.721),q);
   v.aim=cast(aim,close?(bay?-6.777:-8.427):(bay?-11.316:-9.418),q);
   v.setLens(0)
  }
 };
 return s
}
// Two equal arms keep the thin launch board horizontal all the way
// down. Water takes the weight from the tray, never from the tool slot.
const pier=[0,-1.016,-7.528],lift=nest[1]-pier[1],reach=nest[2]-pier[2];
const arcLength=hypot(lift,reach),angle0=Math.atan2(lift,reach),angle1=PI+.164;
const armAt=f=>cast(angle0,angle1,ease(.379,.822,f));
const lower=(a=angle1)=>[0,pier[1]+arcLength*sin(a),pier[2]+arcLength*cos(a)];
const turn=f=>ease(.784,1,f);
const glide=x=>[3.529*x,W.streamside.sea-.081,-9.414+.586*x-.152*sin(PI*x)];
function skiff(s,t){
 if(!s.elephantbend||s.k!==4||s.exitAt<0)return null;
 const a=armAt(s.final),plate=lower(a),q=turn(s.final),water=W.streamside;
 const [x,h,z]=glide(q);
 const height=(X,Z)=>h+.856*(water.wetHeight(X,Z,s.reduced?0:t,s.disturbance)-water.sea);
 const y=height(x,z);
 const on=plate[1]+.063;
 const away=1-ease(-.102,.011,on-y);
 const heading=-1.237*ease(.779,.939,s.final)-.267*q;
 const left=cos(heading),side=sin(heading);
 const at=(j,dh=0)=>{const d=j?.454:-.454;
  const X=x+d*left,Z=cast(plate[2],z,away)-d*side;
  return [X,max(height(X,Z),on)+dh,Z]
 };
 if(away>.97&&!s.launch){
  s.launch=true;
  if(!s.reduced)water.echo(s,x,z,t,false)
 }
 // The cradle does not leave a wake. Let the boats take their
 // weight first. The small trailing waves then follow their speed.
 const slide=clip((s.final-.784)/.216);
 const wash=away*(.923*ease(.52,1,away)+4*slide*(1-slide));
 return {a,plate,at,heading,away,q,X:x,Z:cast(plate[2],z,away),wash}
}
function hoist(o){
 const {part,s}=o;
 const beams=part('象湾 · 下水的轴架');
 for(const d of [-1,1]){
  const x=1.028*d;
  const g=part('象湾 · 升降竹臂 '+d,false,(n,t)=>{
   const active=s.skiff;
   const a=active?.a??angle0;
   n.setPosition(x,pier[1],pier[2]);
   n.setRotationFromEuler(-a*deg,0,0)
  });
  // One crank for both sides. The sliding collar constrains the
  // working platform to the horizontal, including during the dip.
  for(const u of [.039,arcLength]){
   g.tube([-.089,0,u],[.093,0,u],.092,.094,wheat,13);
   for(const k of [-1,1])g.ball(.095*k,0,u,.016,.058,.063,husk,9,6)
  }
  g.tube([0,0,.011],[0,0,arcLength],.067,.057,0x60816a,12);
  for(let j=0;j<4;j++){
   const u=.131+j*.467;
   g.tube([0,0,u],[0,0,u+.058],.072,.073,wheat,12)
  }
  const x0=1.252*d;
  beams.tube([x0,-1.21,pier[2]],[x0,-.285,pier[2]],.076,.067,husk,10);
  beams.tube([x0,pier[1],pier[2]],[x,pier[1],pier[2]],.069,.079,wheat,9)
 }
 const rope=part('象湾 · 并船竹扣',false,(n,t)=>{
  const b=s.skiff,f=ease(.033,.155,s.final);
  n.active=!!b&&f>.004;
  if(!n.active)return;
  const p=blend(b.at(0),b.at(1),.5);
  n.setPosition(...p);n.setScale(f,1,1);
  n.setRotationFromEuler(0,b.heading*deg,deg*Math.atan2(b.at(1)[1]-b.at(0)[1],.908))
 });
 for(const d of [-1,1]){
  rope.tube([-.377,.194,.143*d],[.403,.194,.143*d],.024,.024,wheat,8);
  for(let i=0;i<3;i++)rope.tube([-.196+.172*i,.194,.143*d],[-.153+.172*i,.194,.143*d],.029,.029,green,8)
 }
}
function parked(s,v,j){
 const rows=v?.docked;
 if(s.k<3||!rows?.length||s.k===3&&j===1)return seats[j];
 if(!rows[j])return;
 if(s.skiff)return s.skiff.at(j);
 const src=point(s.elephantbend,j);
 if(s.k!==3)return src;
 const t=ease(.061,.91,s.handover);
 if(t===1)return seats[j];
 const p=blend(src,seats[j],t);
 p[1]+=.996*sin(PI*t);
 return p
}
function floatTo(n,p,q,j,bay,enter){
 const arc=sin(PI*q),d=j?1:-1;
 p[0]+=d*(bay?.201:.173)*arc;
 p[1]+=(enter?1.172:1.024)*arc;
 n.setScale(1,1,1);n.setPosition(...p);
 n.setRotationFromEuler(arc*(bay?-16:9),d*arc*(bay?26:13),d*arc*5.12)
}
// The straight axle passes through the uprights. A curled bamboo lip
// hides the joint with the lashing without hiding the resting piece.
function winch(o,bay){
 const {part,s}=o,[x,y,z]=bay?sluice:handle;
 const g=part(bay?'象湾 · 竹筒轴座':'伞院 · 放线座');
 g.tube([x,.581,z],[x,y,z],.068,.049,husk,10);
 g.tube([x,y-.125,z],[x,y-.093,z],.064,.066,wheat,11);
 g.tube([x,y,z-.257],[x,y,z+.249],.038,.038,cedar,10);
 const tool=part(bay?'象湾 · 推水筒':'伞院 · 一团引线',false,(n,t)=>{
  n.setPosition(x,y,z);
  const base=s.reduced?0:(s.angle*.946+s.press*.712)*(1-ease(.216,.92,s.final));
  n.setRotationFromEuler(0,0,base*deg-(bay?22:0))
 });
 const r=bay?.168:.147,c=bay?0x547243:0xb03923;
 for(const d of [-1,1]){
  const z=.107*d;
  tool.tube([0,0,z],[0,0,z+.036*d],r,r,cedar,22);
  tool.tube([0,0,z+.024*d],[0,0,z+.043*d],r*.951,r*.92,wheat,22);
  tool.ball(0,0,z+.049*d,.054,.054,.038,husk,11,5)
 }
 for(let j=0;j<9;j++){
  const a=j*T/9,f=bay?.197:.129;
  if(bay){
   tool.tube([.114*sin(a),.114*cos(a),0],[f*sin(a),f*cos(a),0],.032,.027,husk,6);
   tool.tube([f*sin(a),f*cos(a),-.131],[f*sin(a),f*cos(a),.131],.032,.033,c,8)
  }else tool.tube([0,0,-.114+.025*j],[0,0,-.084+.025*j],.119,.111,c,18)
 }
 tool.tube([0,0,.152],[-.12,.064,.166],.029,.034,husk,9);
 tool.tube([-.12,.064,.149],[-.12,.064,.254],.046,.041,frost,12)
}
// The launch table bears on three spars. The openings between them
// are needed for the two arms to come through when both leaves are in.
function trestle(g,bay){
 const z=nest[2],h=.636;
 const beam=(x,width,d,n,finish)=>{
  const w=width/n;
  for(let j=0;j<n;j++){
   const X=x+(j+.5-n*.5)*w;
   const c=mix(bay?0x946746:0xb57745,finish,.427+.178*cos(2.47*j+4*x));
   const inset=Math.abs(j+.5-n*.5)/(n*.5);
   const depth=d-.218*inset**3;
   slab(g,X,h-.178,z,w-.007,.178,depth,.047,cedar,c,husk,.02,2);
   // Narrow curls of dark end-grain, following the length of each board.
   for(let k=0;k<3;k++){
    const a=7.342*j+k*5.78;
    const l=depth*(.134+.059*sin(2.36*a));
    const Z=z+depth*.228*cos(a-.4);
    g.patch(7,1,(u,v)=>{
     const bend=.022*sin(u*4.02+a)+.014*cos(1.11*u-a);
     return [X+w*(.233*cos(a)+bend)+.011*(2*v-1)*sin(PI*u),h+.002,Z+(2*u-1)*l,tint(c,k===1?1.069:.889)]
    })
   }
  }
  for(const d of [-1,1]){
   const row=z+d*.568;
   g.tube([x-width*.491,.436,row],[x+width*.491,.436,row],.063,.064,husk,8)
  }
 };
 if(bay){
  for(const d of [-1,1])beam(d*1.889,1.503,1.608,4,0xd2a95e);
  beam(0,1.835,1.57,5,0xbd8850)
 }else beam(0,5.327,1.629,13,0xecab67)
}
function perch(g,x,y,z,bay){
 const warm=bay?0x385d4b:0x8b4733;
 // A matching shallow coir pad stops a folded leaf sliding off. Its
 // braided rings sit below the contact height of the actual parcel.
 const rows=[[.0,-.189,husk],[.84,-.189,husk],[.976,-.104,cedar],
  [1,-.047,wheat],[.986,-.018,0xb98249],[.903,-.013,0xe4b063],
  [.861,-.03,0x7e4f30],[.822,-.019,warm],[.69,-.013,warm],[.42,-.004,tint(warm,.816)],[0,0,tint(warm,.703)]];
 g.patch(48,rows.length-1,(u,v,i,j)=>{
  const a=T*u,b=cos(a),d=sin(a),r=rows[j][0];
  const braid=j>=3&&j<=5;
  const q=braid?.976+.016*cos(i*PI+j):1;
  const light=braid?.917+.126*cos(i*PI-j)+.096*d:.969-.177*b+.049*d;
  return [x+.548*b*r*q,y+rows[j][1],z+.635*d*r*q,tint(rows[j][2],light)]
 });
 // Center land. A flat, continuous bearing surface rather than a hole.
 g.patch(28,3,(u,v)=>{
  const f=T*u,r=.486*v;
  return [x+.548*r*cos(f),y,z+.635*r*sin(f),mix(tint(warm,.668),tint(warm,.821),v)]
 })
}
function cradle(g,h,bay){
 const rim=bay?0xba8642:0xe0a558;
 // Alternate pale and shaded split cane. Dowel slots on the two
 // sides stay clear of the full footprint throughout the lift.
 for(const d of [-1,1]){
  const z=.346*d;
  slab(g,0,-.033,z,1.874,.061,.124,.03,husk,cedar,husk,.011,2);
  const x=d*.909;
  g.tube([x,h-.033,-.519],[x,h-.033,.521],.041,.041,rim,14);
  for(const i of [-1,1])for(let k=0;k<2;k++){
   const at=i*.342+.037*k;
   g.tube([x,h-.033,at],[x,h-.033,at+.027],.049,.049,i*(k*2-1)>0?husk:0xffdc8b,12)
  }
 }
 const n=bay?13:9,w=1.744/n;
 for(let i=0;i<n;i++){
  const x=(i-(n-1)*.5)*w;
  const c=mix(bay?0x315b53:0x965031,bay?0x659373:0xcd8244,.533+.203*cos(i*2.383));
  const depth=1.203-.123*(Math.abs(x)/.88)**5;
  slab(g,x,.014,0,w-.008,h-.014,depth,.027,tint(c,.756),c,husk,.011,2);
  for(const d of [-1,1]){
   const z=.379*d;
   g.tube([x-.032,h-.012,z],[x+.032,h-.012,z],.009,.01,rim,6)
  }
 }
}
function shelf(o,bay,low){
 const {part,s}=o;
 const bed=part(bay?'竹筏 · 舟架':'竹楼 · 裁纸案');
 trestle(bed,bay);
 for(let j=0;j<2;j++){
  const [x,y,z]=seats[j];
  perch(bed,x,y,z,bay);
  for(const h of [-1,1]){
   const zz=z-.135+h*.526;
   bed.tube([x,low,zz],[x,.522,zz],.114,.11,0x8f5935,12);
   bed.tube([x,.32,zz],[x,.391,zz],.133,.127,green,11);
   bed.tube([x,.035,zz],[x*.773,.493,zz],.043,.059,cedar,8)
  }
 }
 const tray=part(bay?'象湾 · 下水口':'伞院 · 伞巢',false,(n,t,v)=>{
  s.step(t,v);n.setPosition(...(s.skiff?.plate??nest));n.active=true
 });
 const h=point(bay,0)[1]-nest[1];
 cradle(tray,h,bay);
 for(const j of [0,1]){
  const name=bay?'象湾 · 叶舟 '+(j?'右':'左'):'伞院 · '+(j?'青':'赤')+'竹骨';
  const piece=part(name,false,(n,t,v)=>{
   const p=parked(s,v,j);
   n.active=!!p;
   if(p){n.setPosition(...p);n.setRotationFromEuler(0,(s.skiff?.heading||0)*deg,0)}
  });
  const model=A.dispatch(bay?'elephantbend':'bambooyard',!!j);
  if(bay&&!j)s.bow=model.bow;
  mount(piece,model,0,0,0,1)
 }
 s.receive=(v,t,f)=>{
  if(s.k<3||v.turn!==0||v.status!=='playing')return false;
  const lane=(v.postRoutes?.length?v.postRoutes:[v.postRoute]).findIndex(a=>a?.[0]===f.i);
  if(lane<0||!seats[lane])return false;
  const q=ease(.124+.085*lane,.789+.056*lane,t);
  floatTo(f.n,blend(seats[lane],[f.x,f.y,f.z],q),q,lane,bay,true);
  return true
 };
 s.freight=(n,u,j,x,y,z)=>{
  const q=ease(.099,.924,u),p=blend([x,y,z],point(bay,j),q);
  floatTo(n,p,q,j,bay,false);return [...p,1]
 };
 winch(o,bay);if(bay)hoist(o)
}
W.rainCraft=Object.freeze({start,shelf,parked,point,seats,nest,top,handle,sluice,phases,skiff,armAt,lower,pier,glide,arcLength});
})(window.WindSpace);
