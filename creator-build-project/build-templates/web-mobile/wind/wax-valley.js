/* A single bend of the stream. Coordinates below are measured from the
 * honey press. On the opposite bank the whole valley is translated,
 * including the bridge, the laundry and the cable-house on the ridge. */
(function(W){
'use strict';
const {abs,PI,cos,sin,exp,sqrt,min,max,hypot,atan2}=Math,T=2*PI;
const {mix,tint,Shape,clip,random}=W,{slab,ease,mount,value}=W.breakfast;
const air=W.valleyAir,gilt=0xecab45,wheat=0xffd877,reed=0xaab75a,alder=0x497554;
const ink=0x523329,cedar=0x99532a,honey=0xcd8442,cream=0xffedbd;
const bath=[-20.137,0,-7.361],sea=-1.925,span=19.115;
const local=(p,b)=>b?[p[0]-bath[0],p[1],p[2]-bath[2]]:p.slice();
const world=(p,b)=>b?[p[0]+bath[0],p[1],p[2]+bath[2]]:p.slice();
const channel=z=>-10.561+1.018*sin(z*.294-.25)+.431*cos(z*.469);
const spot=(x,z)=>exp(-x*x-z*z);
const north=[11.151,-40.95],M=W.hourMail,H=W.flowerHill;
const home=[north[0],6.731,north[1]+W.firHome.wall];
const toMeadow=p=>[home[0]-p[0],home[1]+p[1],home[2]-p[2]];
const fromMeadow=p=>[home[0]-p[0],p[1]-home[1],home[2]-p[2]];
const gardenRoot=toMeadow(M.offset),axis=M.yaw-PI;
const toGarden=(x,z)=>M.turn([x-gardenRoot[0],0,z-gardenRoot[2]],-axis);
const fromGarden=p=>M.add(gardenRoot,M.turn(p,axis));
const bank=x=>-19.748+4.674*sin(x*.254+.341)+1.172*cos(x*.416-1.203);
function depth(x,z){
 const field=abs(x-channel(z))-2.881-.527*sin(z*.493)+.272*sin(.337*x+z*.712);
 const inlet=5.013+1.043*sin(x*.263-z*.394)+.774*sin(z*.21)-abs(z-bank(x));
 const far=min(field,-inlet);
 const near=7.51+1.467*sin(x*.391)-z;
 const east=11.693+1.734*sin(z*.332)-x+12.63*ease(20.219,38.712,-z);
 const shore=min(near+9.31*ease(1.55,3.69,abs(x+10.3)),min(far,east));
 const rear=1-ease(5.2,11.92,-z-18.14);
 const terrace=1.86*spot((x-.26)/7.643,(z+9.83)/3.184);
 const raised=5.38*spot((x-north[0])/10.538,(z-north[1])/8.767)
  +4.89*spot((x-11.67)/5.311,(z+15.28)/6.861)+2.72*spot((x+30.721)/6.73,(z+19.37)/7.649);
 const hum=.118*sin(.71*x+.27*z)+.145*cos(z*.521-.05*x)+.268*(value(x*.48,z*.401)-.5);
 const hill=.919+hum+.311*sin(.31*x-.233*z)+raised+.489*(1-rear);
 const bend=ease(10.16,15.51,-x)*ease(15.7,21,-z);
 const hollow=sin(x*1.49+.276*z)+.38*cos(2.37*x+.63*z);
 const water=ease(-1.4-.526*bend,.92+.843*bend,
  shore+.283*sin(x*.818+z*.658)+bend*.483*hollow);
 let y=sea-.962-.291*sin(.267*z)+(hill+1.044+terrace*.441)*water;
 // Footings bear on the bank, never above a raised tabletop. Keep
 // water in front of the posts leading to the second river bend.
 const corner=max(abs(x),abs(z)),nearBench=1-ease(4.736,6.974,corner);
 const cotton=max(abs(x-bath[0]),abs(z-bath[2]));
 y=min(y,-.788-.158*nearBench+9.882*(1-nearBench));
 y=min(y,-.912+9.671*ease(4.677,7.961,cotton));
 // Leave a dry run of earth under the hive legs.
 const path=1-ease(1.287,3.763,hypot((x-.747)*.259,z+10.15));
 y+=path*(.141+.061*cos(x*.571)-y)*.717;
 // A small grass knoll grows out to meet the last hive.
 const grassy=hypot((x-7.882)*.803,z+14.374);
 y+=(1.038+.084*cos(.671*z+x*.314)-y)*(1-ease(1.426,4.996,grassy));
 // Keep the former dial and both endpoints of the wire at their
 // measured elevation. Never push the flower up through the cable.
 const d=hypot(x-7.21,z+23.622);
 if(d<9.43){
  const [a,,b]=toGarden(x,z);
  const h=H.height(a,b)+gardenRoot[1];
  y+=(h-y)*(1-ease(3.799,9.43,d))
 }
 const ridge=max(abs(x-home[0])*.988,abs(z-home[2])*.622);
 y+=(home[1]-2.438+hum*.48-y)*(1-ease(5.414,11.38,ridge));
 if(bend){
  // A dip through the valley, then two sunlit shoulders rather than a straight shelf.
  const t=bend*ease(26.74,40.11,-z);
  const slope=1.349+1.012*sin(.482*x+.095*z)+.477*cos(.513*z+.192*x);
  y+=t*slope*water
 }
 y-=(6.273+max(0,y))*ease(53,65,-z);
 return y
}
function terrain(x,z){
 const y=depth(x,z),a=value(x*.483,z*.614),b=value(x*.156,z*.131);
 const band=.278*sin(x*.834+z*.541+.76*sin(z*.931));
 const sun=clip(.061+.571*a+.401*b+band);
 const brush=ease(13.2,18.903,-x)*ease(13.09,21.374,-z);
 const spring=mix(0x467354,0xaec852,sun);
 const mint=mix(0x3c7960,0xb2c44c,.38*sun+.293+.224*sin(.738*x+.919*z+.73*a));
 const track=clip((1-ease(.271,.792,abs(z+4.369+.32*sin(x*.642))))*ease(2.743,4.121,abs(x))*(1-ease(5.461,10.764,abs(x+10.743))));
 const c=mix(mix(spring,mint,.916*brush),0xecd18d,track*.832);
 const clay=mix(0x537f76,0xd6b879,ease(-.82,.087,y-sea));
 const meadow=mix(clay,c,ease(.013,.582,y-sea));
 return [x,y,z,tint(meadow,.941+.082*a+.124*b)]
}

// Both banks see the same scalloped waterline. The gravel follows the
// triangles which the renderer actually uses. A height-function sample
// alone leaves stones hovering above a sloped bank near the bend.
function riverBed(g,dyed){
 const p=g.positions,n=139;
 const z=i=>p[i*n*3+2]+(dyed?bath[2]:0);
 return (x,t)=>{
  const u=(x+38)*(138/66),i=Math.floor(u),a=u-i;
  let l=0,h=128;
  while(l+1<h){const j=(l+h)>>1;if(z(j)>t)h=j;else l=j}
  const b=(t-z(l))/(z(h)-z(l)),k=3*(l*n+i)+1;
  const e=p[k],f=p[k+n*3+3];
  return a>=b?e*(1-a)+p[k+3]*(a-b)+f*b:e*(1-b)+p[k+n*3]*(b-a)+f*a
 }
}
function* watermeadow(o,bank,dyed){
 const ground=riverBed(bank,dyed),g=o.part('溪畔 · 蓝布后面的浅滩');
 const r=random(404817),near=(x,y,z)=>local([x,y,z],dyed);
 const bloom=o.part('花期 · 水岸的碎金和白芹');bloom.noSolar=true;
 let j=0;
 const pebble=(x,y,z,w,d,h)=>{
  const c=mix(0x87a698,0xd8b986,r()),seed=r()*T;
  g.patch(10,6,(u,v)=>{
   const t=u*T,f=cos(t*3+seed)*.058+cos(5*t+1.901*seed)*.046;
   const lat=PI*(v-.5),Y=y+h*(sin(lat)+f),b=cos(lat)*(1+f);
   const shade=mix(0x3d6a64,c,ease(sea-.093,sea+.177,Y));
   return [...near(x+w*b*cos(t),Y,z+d*b*sin(t)),
    tint(shade,.787+.226*v-.09*cos(t)+.184*ease(.622,.854,v))]
  })
 };
 // A few irregular groups let the river show between them, especially
 // in the opening beneath the first length of rolled-up cotton.
 for(let i=0;i<=58;i++){
  const x=bath[0]-8.56+.269*i+.139*r();
  let hi=bath[2]-13.34,lo=bath[2]-22.911;
  if(ground(x,hi)>sea||ground(x,lo)<sea)continue;
  for(let n=0;n<12;n++){
   const t=(hi+lo)/2;
   if(ground(x,t)>sea)lo=t;else hi=t
  }
  const z=.5*(lo+hi),cluster=sin(x*1.712+.84*cos(4*x));
  if(cluster<-.764)continue;
  const size=.139+.182*r()+.121*cluster;
  if(cluster>-.24||r()>.71)pebble(x,sea-.057,z+.021,size*1.282,size*.866,size*(.69+.31*r()));
  if(i%2===0||cluster>.411){
   const t=z-.456-.841*r(),y=ground(x,t),b=.123+r()*.187;
   const hue=mix(0x628946,0xabc649,r());
   // Bent grass, rising from the turf in brushes only a few pixels
   // tall. No flat, horizontal blades facing the player's camera.
   for(let k=0;k<6;k++){
    const dx=(r()-.5)*.397,dz=(r()-.5)*.338,L=(.55+.57*r())*b;
    const root=ground(x+dx,t+dz);
    bloom.patch(2,4,(u,v)=>{
     const w=(u-.5)*(.032+.048*(1-v))*Math.sqrt(1-v);
     return [...near(x+dx+w+L*v*v*.416,root-.032+L*v,t+dz+.068*v*(k/3-1)),mix(0x426749,hue,v)]
    })
   }
   if(i%3===0||cluster>.584){
    const w=.067+.051*r(),top=y+b+.063;
    bloom.tube(near(x,y-.03,t),near(x+.021,top,t),.015,.01,alder,5);
    bloom.patch(20,2,(u,v)=>{
     const a=T*u,r=w*v*(.844+.19*cos(5*a));
     return [...near(x+.021+r*cos(a),top+r*sin(a)*.662+.034*v*v,t+r*sin(a)*.774),
      v<.5?0xf2b342:i%3?0xfff6d0:0xffdc71]
    })
   }
  }
  if(++j%9===0)yield
 }
 yield
}
// A worn place to stand where the press meets the bank. Sparse clover
// runs only around the feet and the outside of the board. Keep the
// space between the looking glass, turn clock and lamp open.
function* doorgrass(o,bank,dyed){
 const ground=riverBed(bank,dyed),g=o.part('溪畔 · 脚边的酢浆草');
 const r=random(71429),at=(x,y,z)=>local([x,y,z],dyed);
 g.noSolar=true;
 for(const blue of [true,false]){
  const [x0,,z0]=world([0,0,0],blue);
  for(const side of [-1,1]){
   // Some tufts catch a fleck of warm light from the cotton or wax.
   const petal=blue?0xfff5e6:0xffdf73;
   for(let k=0;k<27;k++){
    const u=r(),a=r()*T,back=k>16;
    const x=x0+side*(back?4.93+r()*1.35:1.371+3.692*u);
    const z=z0+(back?4.233-(k-16)*.807:4.957+.328*cos(u*5.347+side*.92)+.691*r()+1.83*(k%5===1));
    const y=ground(x,z);
    if(y<sea+.087)continue;
    const s=.044+.078*r(),c=mix(blue?0x558857:0x6f9543,0xa4c850,r());
    // Root and tip follow the same two ground triangles as the shelf.
    for(let l=0;l<3;l++){
     const q=a+T*l/3,C=cos(q),S=sin(q),R=s*(.74+r()*.31);
     const h=max(ground(x+R*C,z+R*S),y);
     const tip=mix(c,0xffeba1,.09+.17*max(0,-C-S));
     g.patch(4,4,(u,v)=>{
      const lane=2*u-1,lobes=sin(PI*v);
      const d=R*v*(.914+.158*sin(abs(lane)*PI)-.097*lane*lane);
      const W=lane*R*(lobes*.357+.152*v)*v**.387;
      const H=y+(h-y)*v-.016+.036*v+R*v*(.772-.247*v+.211*abs(lane));
      return [...at(x+d*C-S*W,H,z+d*S+C*W),mix(tint(c,.79),tip,v*(1-.153*abs(lane)))]
     })
    }
    if(k%4===1){
     const radius=s*.46,H=y+s*1.146;
     g.tube(at(x,y-.055,z),at(x,H,z),.009,.004,alder,4);
     g.patch(20,3,(u,v)=>{
      const t=T*u,b=v*radius*(.845+.157*cos(5*t));
      return [...at(x+cos(t)*b,H+b*(.196-.52*sin(t)),z+.91*sin(t)*b),v<.51?0xe9a037:petal]
     })
    }
    if(k%9===8)yield
   }
  }
 }
}
function* flood(o,dyed){
 const {s,part}=o;
 const x0=dyed?bath[0]:0,z0=dyed?bath[2]:0;
 const bank=part('溪畔 · 从蜂园到晒场');
 yield* bank.sheets(138,128,(u,v)=>{
  const x=66*u-38,z=59*v-43-24*max(0,1-3.5*v)**2;
  const p=terrain(x,z);p[0]-=x0;p[2]-=z0;return p
 });
 yield* watermeadow(o,bank,dyed);
 yield* doorgrass(o,bank,dyed);
 s.disturbance={x:0,z:0,t:-21};s.sea=sea;
 s.openSea={bank:[sea,0,1,-2],sun:[-19-x0,14,-52-z0,2.21]};
 const water=part('溪畔 · 回流的浅湾');water.cove='water';
 // Match the inner water vertices in both scenes. Extend the lake
 // outside the camera crop without repeating the mountains.
 yield* water.sheets(103,93,(u,v)=>{
  const edge=t=>Math.sign(t)*max(0,(abs(t)-.86)/.14)**3;
  const x=-8+65*(u-.5)+54*edge(2*u-1),z=-12+57*(v-.5)+53*edge(2*v-1);
  const low=sea-depth(x,z);
  return [x-x0,sea,z-z0,[clip(.163+.277*low),.368+.384*value(.47*x,.391*z),.258+.564*ease(.03,1.28,low),1]]
 });
 return riverBed(bank,dyed)
}

const path=[-11.097,-.879,-4.386],bridgeX=8.246;
function cross(t){
 const y=.887*sin(t*PI);
 return [path[0]+(t-.5)*bridgeX,path[1]+y,path[2]+.236*sin(t*PI)]
}
function* bridge(o,dyed){
 const g=o.part('溪畔 · 蜂箱和布架之间的木桥');
 const point=(t,y=0,z=0)=>local(M.add(cross(t),[0,y,z]),dyed);
 const grain=random(3409);
 for(let j=0;j<23;j++){
  const q=(j+.5)/23,P=point(q,.027,.044*sin(1.972*j));
  const dx=bridgeX/23;
  g.box(...P,dx-.014,.119,1.527+.06*grain(),mix(0xa55630,0xffc16e,.226+.643*grain()));
  for(const d of [-1,1])g.ball(...point(q,.096,.512*d),.025,.019,.025,ink,6,4)
 }
 for(const d of [-1,1]){
  const z=.664*d,step=(q,y)=>point(q,y,z);
  for(let j=0;j<=8;j++){
   const a=j/8;
   if(j%2===0){
    const p=step(a,.81);
    g.tube(step(a,j%4?-.38:-1.43),p,.08,.075,ink,8);
    g.tube(step(a,.806),step(a,.873),.086,.097,honey,8);
    g.tube(step(a,.871),step(a,.946),.097,.067,wheat,8)
   }
   if(!j)continue;
   for(const [r,h,c]of [[.091,-.09,ink],[.058,.687,cedar],[.027,.32,honey]]){
    g.tube(step(a-.125,h),step(a,h),r,r,c,8)
   }
  }
 }
 yield
}

function* highPost(o,dyed){
 const g=o.part('上游 · 寄信来的钟屋');
 const loft=W.firHome.shell(),z=W.firHome.wall-.564;
 for(const [a,l,c] of [[.466,.818,0xab472d],[2.117,.5,0x235948]]){
  loft.tube([0,4.907,z],[l*sin(a),4.907+l*cos(a),z-.012],.047,.072,c,8)
 }
 mount(g,loft,...local(home,dyed),1,PI);
 yield;
 const bank=new Shape,cradle=M.pitch;
 const pivot=H.pin;
 const H0=H.height(cradle[0],cradle[2]);
 const mark=(a,h)=>H.face(1.271,a,h);
 for(let j=0;j<36;j++){
  const a=T*j/36,P=mark(a,.057);
  if(!(j%3)){
   const col=j%9?cream:wheat;
   for(let i=0;i<5;i++){
    const p=H.face(1.264+.103*sin(i*T/5),a+.083*cos(i*T/5),.108);
    bank.ball(...p,.113,.137,.115,col,7,4)
   }
   bank.ball(...mark(a,.21),.093,.072,.098,honey,7,4)
  }
  bank.tube(P,mark(a+T/36,.067),.066,.066,alder,6)
 }
 bank.ball(...pivot,.167,.228,.191,gilt,10,7);
 bank.tube(pivot,H.face(1.152,2.37,.193),.047,.073,0xbb4d28,6);
 bank.tube([cradle[0],H0-.31,cradle[2]],M.foot,.127,.083,ink,8);
 for(let i=0;i<65;i++){
  const sample=k=>M.track(M.first+(M.last-M.first)*k/65);
  bank.tube(sample(i),sample(i+1),.017,.017,ink,7)
 }
 const guide=o.part('上游 · 花钟跟缆绳');
 guide.noSolar=true;
 mount(guide,bank,...local(gardenRoot,dyed),1,axis)
}

function* otherSide(o,dyed){
 const Wp=W.weftPath;
 yield* W.honeyFlight.house(o,dyed?local(W.waxReel.gate,true):null);
 if(dyed)yield* Wp.clothes(o);
 else{
  const stakes=o.part('对岸 · 青竹上的棉布');
  const f=new Shape;f.noSolar=true;
  for(const row of Wp.racks){
   const rig={row:[...world(row,true).slice(0,3),...row.slice(3)]};
   Wp.stand(stakes,rig.row,o.s.sea);
   Wp.print(f,rig);Wp.ripple(f,rig,f.positions,f.colors,{reduced:true,flash:-12,swing:0,unroll:0},0);
   yield
  }
  mount(stakes,f,0,0,0,1)
 }
}
function* benches(o,dyed){
 const stands=o.part('溪畔 · 木台下交叉的支脚');
 for(const blue of [true,false]){
  const p=(x,y,z)=>local(world([x,y,z],blue),dyed);
  const c=blue?0x904733:cedar;
  for(const d of [-1,1]){
   const z=d*3.767;
   for(const a of [-1,1]){
    stands.tube(p(3.862*a,-3.561,z),p(3.862*a,-.471,z),.157,.127,ink,8);
    stands.tube(p(3.862*a,-1.616,z),p(a*2.862,-.476,z),.086,.103,c,7);
    stands.tube(p(3.862*a,-3.532,z-d*.359),p(3.862*a,-.507,z-d*.359),.157,.133,c,8)
   }
   stands.box(...p(0,-.705,z),8.237,.158,.459,cedar);
   stands.box(...p(3.847*d,-.723,0),.281,.216,8.015,c)
  }
  if(blue!==dyed){
   slab(stands,...p(0,-.304,0),8.836,.588,8.731,.146,c,blue?0x69a4b7:0xd59241,ink);
   slab(stands,...p(0,.493,-6.886),5.46,.204,1.621,.168,cedar,honey,ink);
   for(const d of [-1,1])for(const j of [-1,1])stands.box(...p(d*2.229,-1.503,-6.638+j*.487),.225,4.025,.21,ink)
  }
  yield
 }
}

// A narrow, gravity-fed flume runs off the back of the shelf. Both
// bends are circular and tangent to the straight run over the brook.
// Parameter t is measured in arc length, so the tray never jumps a bend.
const pressX=6.634,turnA=1.722,turnB=3.181;
const P0=W.waxReel.pan,firstTurn=turnA*PI*.5;
const X1=P0[0]-turnA,Z1=P0[2]-turnA;
const endX=bath[0]+pressX,lastX=endX+turnB;
const straightEnd=firstTurn+X1-lastX,len=straightEnd+PI*.5*turnB;
const width=1.312,finalRise=.364;
const station=Z1-turnB-bath[2];
const basins=[station-2.953,station-5.844];
const transfer=.622;
function slip(t){
 const d=t*len;
 let x=X1,z=Z1,a=PI/2;
 if(d<firstTurn){
  a=d/turnA;
  x+=turnA*cos(a);
  z=P0[2]-turnA*sin(a)
 }else if(d<straightEnd)x-=d-firstTurn;
 else{
  a=PI*.5-(d-straightEnd)/turnB;
  x=lastX-turnB*cos(a);
  z=Z1-turnB*(1-sin(a))
 }
 const y=P0[1]+(finalRise-P0[1])*ease(.193,.673,t);
 const u=clip((t-.193)/.48);
 const slope=atan2((finalRise-P0[1])*6*u*(1-u),len*.48);
 return {p:[x,y,z],yaw:a,slope}
}
const rail=(t,x,y=0)=>{
 const w=slip(t);
 return M.add(w.p,M.turn([x,y,0],w.yaw))
};
function* flume(o,dyed){
 const g=o.part('水渠 · 浮过溪水的蜡盘');
 const r=(t,x,y)=>local(rail(t,x,y),dyed);
 const wood=[[0,-.319,ink],[.153,-.319,cedar],[.153,.177,cedar],[.136,.209,honey],
   [.024,.209,wheat],[.012,.184,honey],[0,.164,honey],[0,-.319,ink]];
 for(let d of [-1,1]){
  g.patch(121,wood.length-1,(u,v,i,j)=>{
   const [x,y,c]=wood[j];
   return [...r(u,d*(width+x),y),tint(c,.908+.096*value(u*119,v))]
  });
  for(let j of [0,.178,.33,.547,.719,.86,.998]){
   const top=r(j,d*(width+.075),-.074);
   g.tube([top[0],-3.635,top[2]],top,.088,.073,ink,8);
   g.tube(r(j,d*(width+.072),-.221),r(j,d*(width+.072),.226),.122,.117,0x74422a,8)
  }
 }
 const glass=o.part('水渠 · 浅浅的蓝绿色');
 glass.noSolar=true;
 yield* glass.sheets(147,24,(u,v)=>{
  const x=2*v-1,foam=abs(x)**9,glint=value(u*51.7,x*12.36);
  const b=sin(24*u+9*x+sin(23*x-47*u))*.098;
  const tone=mix(0x28756c,0x87d2aa,.196+.593*glint+b);
  return [...r(u,x*width,-.029+.007*b+.009*foam),mix(tone,0xe1f0c8,foam*.887)]
 });
 g.patch(96,1,(u,v)=>[...r(u,(v*2-1)*width,-.313),0x7d4328]);
 for(let t of [.081,.193,.449,.556,.637,.812,1]){
  const p=r(t,-1.473,-.282),q=r(t,1.473,-.282);
  g.tube(p,q,.079,.097,ink,7)
 }
 const end=slip(1).p;
 // A soft landing. The cloth can only descend when the nose reaches
 // the two round bumpers. Leave the water open at the middle.
 for(const x of [-.657,.657]){
  const p=local(end,dyed);
  g.tube([p[0]+x,p[1]-.309,p[2]-.762],[p[0]+x,p[1]+.183,p[2]-.762],.096,.089,cedar,8)
 }
 const run=o.part('水渠 · 随流的高光',false);
 run.noSolar=true;
 for(let i=0;i<51;i++){
  const t=.051+i*.0173,x=(i%2?1:-1)*(.859+.355*sin(i*7.192));
  run.patch(5,2,(u,v)=>[...r(t+.018*u,(v-.5)*.067*sin(u*PI)+x,-.018),0xcdedd0])
 }
 yield
}

// Two wooden tuns at the end of the flume, with separate dye and
// washing water. The stamp shoe lowers only after the tray has docked.
const waterline=.641,poleY=2.739;
function* dyehouse(o,dyed){
 const g=o.part('染花溪 · 两只木桶');
 const Y=waterline,at=(x,y,z)=>local(world([pressX+x,y,z],true),dyed);
 for(let i=0;i<2;i++){
  const z=basins[i],c=at(0,Y,z),wood=i?0xc07741:0x884429;
  const [x,,zz]=c;
  const stave=(j,y,h,r)=>[x+r*cos((j+h)*T/24),y,zz+r*sin((j+h)*T/24)];
  for(let j=0;j<24;j++){
   const c=mix(wood,0xf4b554,.193+.127*sin(j*2.341));
   g.patch(1,5,(u,v,k,l)=>{
    const [yy,r,col]=[[-1.03,1.168,ink],[.139,1.354,c],[.743,1.268,c],
     [.81,1.248,cream],[.796,1.161,wheat],[-.227,1.126,ink]][l];
    return [...stave(j,yy,.006+.988*u,r),col]
   });
   for(const [y,r,col]of [[.612,1.279,ink],[.538,1.29,cedar],[.09,1.351,ink],[-.497,1.301,cedar]]){
    g.tube(stave(j,y,0,r),stave(j,y,1,r),.036,.036,col,7)
   }
  }
  const vat=o.part(i?'染花溪 · 漂洗':'染花溪 · 靛蓝');
  vat.patch(56,14,(u,v)=>{
   const t=T*u,r=v*1.223;
   const light=.468+.087*sin(7*t+33*v)+.143*cos(43*v+sin(t*5))-.288*v**7;
   const c=i?mix(0x348c92,0xb4e7cb,light):mix(0x12204c,0x386ca0,light);
   return [...at(r*cos(t),Y+.007*sin(31*v+v*2.711*sin(3*t)),z+r*sin(t)),mix(c,i?0xccf5cb:0x788aba,v**14)]
  });
  yield
 }
 const pier=o.part('染花溪 · 桥尾浸在水里的栈台');
 for(let j=0;j<16;j++){
  const h=station+.722-j*.534;
  slab(pier,...at(0,-1.222,h),3.882,.196,.529,.048,cedar,mix(cedar,honey,.521+.262*cos(4.117*j)),ink,.032,2)
 }
 for(const d of [-1,1]){
  pier.box(...at(d*1.435,-1.351,station-3.214),.274,.257,8.514,ink);
  for(let j=0;j<3;j++){
   const z=station+.311-3.641*j;
   pier.tube(at(1.429*d,-3.584,z),at(1.429*d,-1.331,z),.185,.159,ink,8)
  }
 }
 const beam=o.part('染花溪 · 卷布的吊架');
 for(const j of [-1,1]){
  const x=j*1.511;
  for(const z of [station+.386,basins[1]-.619]){
   beam.tube(at(x,-3.582,z),at(x,poleY+.177,z),.119,.088,cedar,8);
   beam.tube(at(x,poleY-.31,z),at(x,poleY-.147,z),.115,.116,honey,8)
  }
  beam.box(...at(x,poleY,(station+basins[1])*.5-.106),.166,.154,7.491,ink);
  beam.box(...at(x,poleY+.087,(station+basins[1])*.5-.106),.154,.032,7.385,gilt)
 }
 beam.tube(at(-1.721,poleY+.171,basins[1]-.615),at(1.731,poleY+.171,basins[1]-.615),.088,.088,honey,9)
}

// All random choices use valley coordinates, including the opposite
// bank. Let groups of dogwood open a view down to the water.
function* orchard(o,dyed,ground){
 const {part}=o;
 const loc=(x,z,h=0)=>local([x,ground(x,z)+h,z],dyed);
 const a=random(8702);
 const rows=[
  [[-7.73,-12.658,3.867],[-7.08,-12.227,4.955],[-6.83,-13.637,3.371],
   [9.433,-9.621,4.783],[10.067,-9.021,3.154],[11.481,-9.14,4.16]],
  [[-34.113,-12.612,6.843],[-33.416,-12.542,4.832],[-31.699,-11.383,3.724],
   [-34.562,-9.095,5.428],[-32.477,-10.593,5.771]]
 ];
 for(const row of rows){
  const trees=part('溪边 · 一小簇杨树');
  for(const [x,z,h] of row)if(ground(x,z)>sea+.16)air.copse(trees,...loc(x,z),h,a()*T,true,true);
  yield
 }
 const ridges=part('枞林 · 落在背风处的树群');
 for(let k=0;k<84;k++){
  const t=k/84,up=k%2===1;
  const x=up?-4-31.432*a():-5+26.331*a();
  const z=up?-23.57-16.433*a():-19.073-19.946*a();
  const h=ground(x,z);
  if(h<sea+.47||hypot(x-6,z+23)<4.46||
      abs(x-8.411)<1.531||abs(x-11.4)<4.822&&z<-34.23)continue;
  const size=1.193+a()*2.124+max(0,-z-30)*.271;
  if(up&&t<.621)air.copse(ridges,...loc(x,z),size,t*97,k%5!==2);
  else air.spruce(ridges,...loc(x,z),size,t*117);
  if(k%9===0)yield
 }
 yield;
 // Sunlit clumps leave the undergrowth around the bridge quiet.
 const flank=part('溪边 · 灌木在桥脚分开'),stems=part('花期 · 春黄菊和小白花');
 stems.noSolar=true;
 const {spray}=W.breakfast;
 for(let k=0;k<174;k++){
  const blue=k%3===0;
  const x=blue?bath[0]+(a()-.5)*22.943:(a()-.5)*20.13;
  const z=blue?bath[2]-2.663-6.898*a():-6.157-7.491*a(),h=ground(x,z);
  const far=abs(x-(blue?bath[0]:0));
  if(h<sea+.102||far<2.972&&z>(blue?bath[2]-8.162:-10.863)||
     far<4.461&&z>(blue?bath[2]-5.761:-5.835))continue;
  const r=.173+.276*a(),hi=mix(0x80b254,0xb6d64e,a());
  const p=loc(x,z,-.037);
  air.crown(flank,...p,r*1.128,r*1.066,r,k,0x23604e,hi);
  if(k%3!==2){
   const size=r*.392+.018;
   const P=loc(x,z,r*.978),colour=k%6===3?0xffc241:0xfff6d4;
   const phase=a()*T;
   stems.patch(20,3,(u,v)=>{
    const theta=u*T,c=cos(theta),s=sin(theta);
    const r=size*v*(.853+.208*cos(5*theta+phase));
    const light=.902+.131*v+.041*s;
    return [P[0]+r*c,P[1]+.287*r-s*.611*r,P[2]+s*r*.811,tint(v>.4?colour:0xea922a,light)]
   });
   if(k%5===0)for(const d of [-1,1])spray(flank,p[0],p[1],p[2],r*1.279,phase+d,.62,hi)
  }
  if(k%17===0)yield
 }
 const rim=part('溪畔 · 水边捡得到的鹅卵石');
 for(let i=0;i<169;i++){
  const sign=i%2?1:-1,z=-17.115+23.416*a();
  const x=channel(z)+sign*(2.341+1.253*a()),h=ground(x,z);
  if(h<sea-.193||h>sea+.627||abs(z+4.32)<.842)continue;
  const r=.138+a()*.329,Y=.211+.207*a(),s=sin(i*2.986);
  const P=loc(x,z,.035);
  rim.ball(...P,r*1.287,Y,r,mix(0x517876,0xefd699,a()*.746),9,5);
  if(r>.321)rim.ball(P[0]+sign*r,P[1]+.079,P[2]+s*r*.746,r*.704,Y*.812,r*.743,0xd1b982,8,4)
 }
 yield
}
function* skyline(o,dyed){
 const start=o.list.length;
 yield* air.mountains(o,-5,true);
 if(dyed)for(const g of o.list.slice(start)){
  const p=g.positions;
  for(let i=0;i<p.length;i+=3){p[i]-=bath[0];p[i+2]-=bath[2]}
 }
}

function* create(stage,dyed){
 const o=W.breakfast.morning(stage,false),s=o.s;
 W.waxReel.start(o,dyed);
 yield* W.waxHollows.surface(o,dyed);
 yield* benches(o,dyed);
 const standing=yield* flood(o,dyed);
 yield* bridge(o,dyed);
 yield* flume(o,dyed);
 yield* dyehouse(o,dyed);
 W.waxRoute.parked(o,dyed);
 if(dyed)W.waxDrift.reels(o);
 else W.waxDrift.cup(o);
 yield* otherSide(o,dyed);
 yield* highPost(o,dyed);
 yield* skyline(o,dyed);
 yield* orchard(o,dyed,standing);
 s.sunField=yield* W.valleySun.gather(o);
 const cells=Array.from({length:49},(_,i)=>[i%7-3,.008,Math.floor(i/7)-3]);
 return {parts:o.list.filter(g=>g.indices.length),summer:s,cells,
  // Aim at the middle of the valley from both shores. Keep the same
  // world-space sun (and shell) when moving the origin to the dye press.
  skyCentre:local([bath[0]*.5,0,bath[2]*.5],dyed),
  sky:o.shift(0x6392cc,0x3079bd),fog:o.shift(0xfde3bb,0xbfe8e6),skySlope:2.864,
  sunTint:o.shift(0xffd398,0xfff3d1),pitch:dyed?22.242:22.761,yaw:dyed?-5.611:5.217,
  distance:dyed?24.126:25.954,aim:dyed?-7.446:-7.263,
  playPitch:76.62,scenicFov:()=>dyed?46.28:46.61}
}
W.waxValley=Object.freeze({world,local,channel,sea,bath,depth,terrain,toMeadow,fromMeadow,home,gardenRoot,fromGarden,axis,cross,rail,slip,len,pressX,station,basins,transfer,poleY,waterline});
for(const key of ['beegarden','dyebrook']){
 W.approaches[key]=stage=>create(stage,key==='dyebrook');
 W.locations[key]=stage=>W.finishScenery(W.approaches[key](stage))
}
})(window.WindSpace);
