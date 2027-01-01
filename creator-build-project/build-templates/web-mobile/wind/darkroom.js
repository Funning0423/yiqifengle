/* On one shore, a bellows camera, on the other the ferry. Keep the
 * lens, paper, hawsers and table in the same metric as the touching
 * plane of the enamel dish. +Z is towards the photographer. */
(function(W){
'use strict';
const {sin,cos,min,max,abs,floor,PI,sqrt,hypot,atan2}=Math,D=180/PI,T=2*PI;
const {Shape,mix,tint,random,smooth,clip}=W;
const {morning,value,ease,mount,slab,pulse,flower}=W.breakfast;
const book=W.contactBook,glass=W.fieldGlass;
const oak=0x955431,walnut=0x5e3930,birch=0xe9af6a,gold=0xcb8c36;
const cream=0xffefca,brass=0xf1bc5a,ink=0x233d43;
const pinch=[-1.567,.43,4.492],top=-.379,sea=-1.281;
const bell=[-3.192,3.191,-5.962],ferryZ=-22.418,angle=-.3191;
const dock=[2.481,sea,ferryZ],scale=.837;
const pusher=[2.377,3.63,-5.833],cord=x=>pusher[1]-.253+.0147*(x-pusher[0])**2;
const rig={pos:bell,scale:1,yaw:angle};
const turn=(p,a)=>[p[0]*cos(a)+p[2]*sin(a),p[1],p[2]*cos(a)-p[0]*sin(a)];
const add=(p,v)=>p.map((a,i)=>a+v[i]);
const lerp=(p,q,u)=>p.map((a,i)=>a+(q[i]-a)*u);
function bulb(o){
 const {s,part}=o;
 // The rubber bulb rests in a shallow socket while the drawer is
 // closed. Inflation lifts its nose, with the hose held in the socket.
 let rubber=null,rise=0,press=0;
 const seat=()=>{
  if(!rubber)return;
  const depth=.489+rise*(.511-.307*press);
  const swell=1+.071*rise*press;
  rubber.setScale(swell,depth,swell);
  rubber.setPosition(pinch[0],-.056+.468*depth,pinch[2]);
  rubber.setRotationFromEuler(2-21*rise*(1-.59*press),-42,0)
 };
 s.extendControl=q=>{rise=q;s.viewing=q;seat()};
 const g=part('相馆 · 按下快门球',false,(n,t,v)=>{
  s.step(t,v);rubber=n;
  press=s.held?1:s.reduced?0:1-ease(0,.334,t-s.flash);
  seat()
 });
 const lip=part('相馆 · 球座与气管');
 lip.turned(pinch[0],top,pinch[2],[[0,0,walnut],[.657,.001,walnut],
  [.682,.133,oak],[.624,.236,birch],[.492,.277,walnut],[.394,.338,ink],[.213,.387,ink],[.074,.389,walnut]],19);
 const rows=[[-.73,.126,ink],[-.617,.151,brass],[-.511,.139,walnut],[-.464,.196,gold],[-.381,.255,0xf4bd47],
  [-.297,.364,0xf5ad25],[-.239,.428,0xffd361],[-.04,.499,0xfaca46],[.163,.491,0xe9a631],
  [.292,.448,0xfcc34a],[.391,.371,0xf4b333],[.471,.227,0xdf8b20],[.492,.038,0xcb741e]];
 g.patch(28,rows.length-1,(u,v,i,j)=>{
  const a=T*u,[z,r,c]=rows[j],l=.921+.126*sin(a)-.113*cos(a)+.039*v;
  return [r*cos(a),.802*r*sin(a),z,tint(c,l)]
 });
 g.ball(-.218,.312,.048,.099,.043,.171,0xffedb5);
 const p=add(pinch,turn([0,-.224,-.693],-42/D));
 const q=add(bell,turn([-1.141,-1.108,.184],angle));
 const path=[p,[p[0]+.18,.018,p[2]-.294],[-1.573,-.306,3.936],[-3.846,-.314,4.012],
  [-4.355,-.26,3.531],[-4.452,-.282,1.732],[-4.412,-.279,-3.371],[-4.567,-.271,-4.867],
  [-4.467,-.272,-5.785],[-4.337,.217,-5.627],q];
 for(let i=1;i<path.length;i++){
  lip.tube(path[i-1],path[i],.055,.055,0x504236,8);
  lip.ball(...path[i],.056,.056,.056,0x504236,8,4)
 }
 lip.ball(...q,.077,.069,.078,gold)
}
function tripod(o){
 const {s,part}=o;
 const link={},screen={},cover={};
 s.tripod=rig;
 const frame=glass.frameSet(top-bell[1]);
 const root=part('相馆 · 木制大画幅相机',false,n=>{
  n.setPosition(...bell);n.setRotationFromEuler(0,angle*D,0)
 });
 root.holds=link;mount(root,frame.body,0,0,0,1);mount(root,frame.stand,0,0,0,1);
 const ids={seat:'镜座',cloth:'折叠皮腔',pinion:'对焦齿轮',dark:'布帘',hem:'卷帘下沿',roll:'卷筒',ground:'对焦玻璃'};
 for(const [id,name] of Object.entries(ids)){
  const piece=part('相馆 · '+name,false,n=>glass.set(n,s.pieces[id]));
  mount(piece,frame[id],0,0,0,1);piece.restOn=link;
  if(id==='ground'){
   piece.uvs=frame[id].uvs.slice();piece.colors.fill(1);
   piece.holds=screen
  }
 }
 // With direct entry the creased keepsake is already in the holder.
 // A crossing places the real outgoing texture in its place.
 const card=part('山影 · 上一张底片',false,n=>{n.active=!s.installed});
 card.restOn=link;card.holds=cover;
 mount(card,book.centred(0,false),0,0,.005,.986,0,.978,.118);
 s.installPrint=(v,tex)=>{
  if(!screen.anchor||s.installed)throw Error('照相馆 · 底片未就位');
  const cc=v.cc;
  let fx=cc.EffectAsset.get('qf-contact-print');
  if(!fx){
   const def=W.contactPrintEffect();
   fx=new cc.EffectAsset(def.name);
   Object.assign(fx,{techniques:def.techniques,shaders:def.shaders});fx.onLoaded()
  }
  const mat=v.own(new cc.Material());
  mat.initialize({effectAsset:fx});mat.setProperty('plate',tex);
  const renderer=screen.anchor.getComponent(v.cc.MeshRenderer);
  renderer.setSharedMaterial(mat,0);cover.anchor.active=false;s.installed=true
 }
}
function actions(o){
 const {s,k}=o;
 const length=[2.858,2.937,3.141,3.529,4.513][k];
 pulse(o,pinch);
 const {step,begin,reset,pulse:pop}=s;
 const focused=W.plateSight.image;
 s.reset=(v,t)=>{
  reset(v,t);s.sheetsAway=false;s.unclip=0;s.shutter=0;s.squeeze=0;s.exposureAge=-11;
  s.reveal=1;s.revealing=false;s.final=0;s.firstPrint=-1;
  s.disturbance={x:0,z:0,t:-11};
  s.draw=focused;s.pieces=glass.pose(focused,1);
  s.paddleAngle=0;s.lineSwing=0;s.played=-18
 };
 s.reset({},0);
 s.pulse=t=>pop(t);
 s.step=(t,v)=>{
  step(t,v);
  const u=s.reduced?0:t;
  const a=s.exitAt<0?-1:s.reduced?1:clip((t-s.exitAt)/length);
  s.final=max(0,a);
  const shot=a>=0?a*length:t-s.flash;
  const beat=clip(shot/1.221);
  if(s.firstPrint<0&&(s.hitCount||s.gathered>.014))s.firstPrint=t;
  const focus=s.reduced?0:s.held?.714+.171*sin(s.angle):sin(PI*ease(.02,.834,beat));
  s.shutter=s.reduced?0:ease(.633,.741,beat)*(1-ease(.786,.924,beat));
  s.draw=focused+focus*(.416-.179*ease(.011,.626,beat))-.076*s.shutter;
  s.pieces=glass.pose(s.draw,1-.921*s.shutter);
  s.exposureAge=shot;
  s.lineSwing=(s.reduced?0:.031*sin(u*1.703)+.221*focus)-(k<3?.298:0)*(s.viewing||0);
  s.paddleAngle=.046*sin(u*1.37)+.673*focus+T*s.final;
  const next=s.exitAt>=0?s.exitAt:s.flash;
  if(next>=0&&next>s.played&&shot>.79){
   s.played=next;
   if(shot<1.16&&!s.reduced)window.__windHost?.sceneAccent?.('darkroom',.162)
  }
 };
 s.begin=t=>{begin(t);return length*1e3};
 s.endYaw=-6.9;
 s.follow=v=>{
  const {yaw,pitch,distance,aim}=v;
  return q=>{
   const b=ease(0,.909,q),arc=sin(PI*b);
   const photo=k>=2;
   s.finishX=b*(photo?pusher[0]:bell[0]);
   s.liftLens=(photo?2.476:2.286)*b+.284*arc;
   v.pitch=pitch+((photo?8.961:8.421)-pitch)*b;
   v.yaw=yaw+(photo?-7.253-yaw:angle*D-yaw)*b+4.37*arc;
   v.distance=distance+((photo?15.74:13.183)-distance)*b;
   v.aim=aim+((photo?pusher[2]:bell[2])-aim)*b;
   v.setLens(0)
  }
 }
}
// Each print on the path is also its own eventual stage backdrop. The
// rear edge of a card starts on Y=0 and pivots into a real spring clip.
const postal=.363,page=1.013,back=.047;
function small(side){
 const src=book.centred(side),g=new Shape,p=src.positions;
 for(let i=0;i<p.length;i+=3)g.positions.push(postal*p[i],postal*(p[i+2]+back),-postal*p[i+1]);
 for(const c of src.colors)g.colors.push(c);
 for(const i of src.indices)g.indices.push(i);
 return g
}
function hanging(s,lane,count){
 const x=pusher[0]+(lane-(count-1)*.5)*page*book.width;
 const y=cord(x),z=pusher[2];
 const tilt=s.lineSwing;
 const h=page*.686;
 return {pos:[x,y-h*cos(tilt),z-h*sin(tilt)],tilt}
}
function fetch(s,side,x,y,z,u){
 const a=ease(.16,.947,u),b=ease(.287,.869,u);
 const {pos,tilt}=hanging(s,side,s.k===3?1:2);
 const r=ease(.47,.986,u),scale=postal+(page-postal)*r;
 const aim=lerp([x,y,z],pos,a),l=sin(PI*a);
 aim[1]+=1.012*l;aim[2]+=.371*l;
 // Offset back to the stamped side of the card. Its lower face was
 // normalised onto the tray, not through the middle of the paper.
 const d=scale*back*ease(.226,.997,u),pitch=b*(PI/2+tilt);
 return {pos:[aim[0],aim[1]-d*cos(pitch),aim[2]-d*sin(pitch)],scale:scale/postal,
   rotation:[D*pitch,0,(side?1:-1)*6.543*l]}
}
function peg(g,x,y,z,col){
 for(const sign of [-1,1]){
  g.tube([x,y-.151,z+sign*.077],[x,y+.268,z+sign*.103],.073,.057,col,8);
  g.tube([x,y-.146,z+sign*.077],[x,y-.174,z+sign*.032],.077,.043,col,8)
 }
 g.tube([x-.09,y+.039,z],[x+.09,y+.039,z],.069,.069,brass,12)
}
function line(o){
 const {s,k,part}=o;
 const line=part('相馆 · 晾片杆');
 const [cx,cy,cz]=pusher;
 for(let j=0;j<2;j++){
  const x=cx+(2*j-1)*2.713;
  line.turned(x,top,cz,[[.404,0,walnut],[.398,.096,oak],[.187,.23,gold],
   [.076,.269,oak],[.071,cy+.129,oak],[.081,cy+.291,gold],[.066,cy+.557,birch],[.002,cy+.621,birch]],11);
  line.tube([x,cord(x),cz],[x,cord(x),-8.562],.056,.053,0xbb874f,6)
 }
 const knot=j=>{const x=cx+(j/24-.5)*5.426;return [x,cord(x),cz]};
 for(let j=0;j<24;j++)line.tube(knot(j),knot(j+1),.021,.021,0x865235,7);
 const count=k===3?1:k===2?3:2;
 for(let lane=0;lane<count;lane++){
  const width=k===2?.617:page;
  const x=cx+(lane-(count-1)*.5)*width*book.width;
  const y=cord(x);
  const clamp=part('相馆 · 晾片夹 '+lane,false,(n,t,v)=>{
   const lift=k===2?lane<s.lit:k>=3&&v?.docked?.[lane];
   n.setPosition(x,y+(lift?.053:0)+.093*s.unclip,cz);n.setRotationFromEuler((lift?-6:0)-27*s.unclip,0,lift?-4:2)
  });
  peg(clamp,0,0,0,lane%2?0x42838a:0x2d7193);
  if(k<2&&lane)continue;
  // Keep the top edge on the clamp while the paper flutters. A wet
  // print has barely any relief, unlike the pop-up cards on the last
  // two stages. The developer film and the print share one transform.
  const hang=n=>{
   const d=.686*width,a=s.lineSwing;
   n.setPosition(x,y-d*cos(a),cz-d*sin(a));
   n.setRotationFromEuler(D*a,0,0);n.setScale(width,width,width)
  };
  const print=part('相馆 · 送到窗边的相纸 '+lane,false,(n,t,v)=>{
   n.active=!s.sheetsAway&&(k<3||!!v?.docked?.[lane]);
   if(!n.active)return;
   hang(n)
  });
  mount(print,book.centred(lane%2),0,0,0,1,0,1,k<3?.093:1);
  if(k<3){
   const blind=part('相馆 · 显出的船影 '+lane,true,(n,t)=>{
    const seen=k===2?lane<s.lit:k===1?s.clean>.013:s.hitCount>0||s.gathered>.014;
    blind.opacity=seen?s.reduced?0:k===1?1-s.clean:1-ease(0,.79,t-(k===2?s.at[lane]:s.firstPrint)):1;
    n.active=!s.sheetsAway&&blind.opacity>.012;
    hang(n)
   });
   // A single skin of emulsion. A solid card hid the image and then
   // popped out on the last frame, and two faces double-darken the ink.
   blind.opacity=1;
   blind.patch(5,9,(u,v)=>[(u-.5)*(book.width+.022),(v-.5)*(book.height+.152)-.034,
     .0348,tint(mix(0xf1deb9,0xfff5da,v),.982+.018*sin(PI*u))])
  }
 }
 s.freight=(n,u,lane,x,y,z)=>{
  const xform=fetch(s,lane,x,y,z,u),r=xform.scale;
  n.setPosition(...xform.pos);n.setScale(r,r,r);n.setRotationFromEuler(...xform.rotation);
  return [...xform.pos,r]
 };
 s.printPose=lane=>hanging(s,lane,count)
}
// Across the water you can still count the openings on the keepsake.
// Use the surveyed station arc, with a reduced cross-section beyond
// the landing. There is water, not a dark quad, under every vault.
function* backdrop(o,bank,fir){
 const {part,shift}=o,stone=part('湖弯 · 旧线的九孔石桥');
 const w=7.344,r=3.103,scale=.496,run=9*w,top=-1.38,spring=top-5.085;
 const z0=W.platformOrigin(0).xyz[2],x0=4.47,z1=-39.406;
 const arch=(l,y,d=0)=>{
  const {xyz,yaw}=W.platformOrigin(l+.894);
  const [x,,z]=turn([xyz[0]+d*sin(yaw),0,xyz[2]-z0+d*cos(yaw)],-.193);
  return [x0+scale*x,sea+scale*(12.956+y),z1+scale*z]
 };
 const pale=shift(0xfde2b9,0xf4dba3),side=shift(0xc9aa83,0xd0b491),ink=shift(0x5f777a,0x516976);
 const cold=mix(ink,0x93bfc2,.25);
 for(let j=0;j<9;j++){
  if(!(j%3))yield;
  const l=(j-4)*w;
  const n=(a,d,t)=>arch(l+(r+d)*cos(a),spring+(r+d)*sin(a),t);
  stone.patch(19,2,(u,v)=>[...n(PI*u,0,(v-.5)*3.158),mix(ink,cold,.53*v+.32*sin(u*PI))]);
  for(const f of [-1,1]){
   const d=1.579*f,base=f>0?side:mix(ink,side,.39);
   stone.patch(19,3,(u,v,i,k)=>{
    const a=PI*u;
    if(k<3)return [...n(a,k===2?.376:k*.272,d),k===0?mix(ink,side,.57):k===1?mix(side,pale,.582+.392*(i%2)):base];
    return [...arch(l+(r+.376)*cos(a),top-.63,d),mix(ink,base,.812)]
   });
   for(const m of [-1,1]){
    const edge=k=>l+m*k;
    const at=(x,y)=>arch(edge(x),y,d);
    const vault=mix(ink,base,m*f>0?.823:.967);
    stone.panel(at(r,-14),at(w/2,-14),at(w/2,spring),at(r,spring),mix(ink,cold,.43),vault);
    const band=(x,y)=>arch(edge(x),y,d+.078*f);
    stone.panel(band(r-.047,spring-.24),band(w/2,spring-.24),band(w/2,spring+.024),band(r-.047,spring+.024),vault,pale);
    stone.panel(at(r+.376,spring),at(w/2,spring),at(w/2,top-.63),at(r+.376,top-.63),base,mix(ink,base,.812));
    const pt=(h,q)=>arch(edge(r),h,q);
    if(f>0)stone.panel(pt(-14,-d),pt(-14,d),pt(spring,d),pt(spring,-d),mix(ink,cold,.16),cold)
   }
  }
 }
 for(const f of [-1,1]){
  const p=(u,y,d)=>arch((u-.5)*run,y,d);
  stone.patch(110,2,(u,v,i,k)=>[...p(u,top-.692+.692*v,1.636*f),k===2?pale:k===1?side:ink]);
  stone.patch(110,1,(u,v)=>[...p(u,top,v*1.636*f),side]);
  stone.patch(110,1,(u,v)=>[...p(u,top+.22*v,.731*f),ink])
 }
 // Both abutments actually enter the slope. Stagger the groups of
 // firs; leave a break in the middle to keep the lake visible.
 const roll=random(19263);
 for(let k=0;k<4;k++){
  const [x,,z]=arch([-run/2,run/2,0,-w*3.15][k],0);
  const h=[8.444,9.713,3.096,7.414][k],radius=[7.814,6.735,11.848,6.985][k];
  const place=(u,v)=>{
   const a=u*T,r=v*radius*(1+.073*cos(5*a+v*2.8)+.05*sin(7*a-k));
   const p=x+r*cos(a)+[-1.528,0,0,-2.812][k],q=z+r*sin(a)*.91+(k===2?-9.173:k===3?.681:0);
   const crest=1-smooth(v+.056*v*sin(a*4-k)+.038*v*sin(9*a+3*k));
   return [p,sea-.536+(h+.147)*crest+.493*value(.51*p,.36*q),q]
  };
  yield;
  const start=bank.positions.length/3;
  bank.patch(75,19,(u,v)=>{
   const p=place(u,v),a=T*u;
   const vein=value(p[0]*.943,p[2]*.63+p[1]);
   const light=clip(.468-.212*cos(a-.539)+.147*sin(6*a+k)+.464*(vein-.5)+.061*sin(a*13+v*8));
   const grey=mix(0x467076,0xbdc5a2,light);
   const green=mix(0x416e67,0xa0c27a,clip(.25+.59*light+.181*sin(3*a-1.3*v)));
   const box=ease(.817,.613,v+.071*sin(6*a-k)+.097*(vein-.5));
   return [...p,mix(0x437a80,mix(grey,green,box),ease(sea-.035,sea+.534,p[1]))]
  });
  const count=[37,48,61,77][k];
  for(let i=0;i<count;i++){
   if(!(i%24))yield;
   const u=roll(),v=.129+.711*roll(),p=place(u,v);
   if(k===3&&p[0]>-4.5&&p[2]<-42.1)continue;
   const h=.527+(1.318+.373*(k!==2))*roll();
   W.lakeHouses.fir(fir,[p[0],p[1]-.139*h,p[2]],h,0x325e66,0x8aaa74,roll()*T);
   // Paint the contact and short lee shadow into the sampled slope,
   // including duplicate vertices on the closed circumferential seam.
   const end=min(19,floor(v*19)+4),begin=max(0,floor(v*19)-3);
   for(let j=begin;j<=end;j++)for(let m=0;m<76;m++){
    const n=start+76*j+m,dx=bank.positions[3*n]-p[0]-.16*h;
    const dz=bank.positions[3*n+2]-p[2]+.079*h;
    const q=(dx*dx+1.518*dz*dz)/(.178+.374*h*h);
    if(q<1){
     const a=.383*(1-q)**2;
     for(let b=0;b<3;b++){
      const i=4*n+b,c=[.165,.324,.348][b];bank.colors[i]+=a*(c-bank.colors[i])
     }
    }
   }
  }
  if(k>1)for(let j=0;j<34;j++){
   const p=place(.017+.46*j/34,.85+.122*roll()),b=.281+.447*roll();
   const tint=mix(0x4e6b6a,0x929b83,.691*roll());
   bank.ball(...p,1.124*b,.624*b,b,tint,7,4)
  }
 }
}
// A few deep, lit lobes with flattened undersides. The whole cloud
// turns with the viewpoint, including the shelf behind the sunlit rim.
function* summerSky(fluff,shift){
 const roll=random(77136),shell=shift(0xffe8c8,0xfffced),shadow=shift(0xacbdcd,0x91c1d1);
 for(let i=0;i<9;i++){
  const a=T*(i+.132+roll()*.213)/9-(i===7?.137:0),c=cos(a),d=sin(a);
  const far=39.72+5*roll()+14*ease(-.19,.37,d);
  const width=5.71+roll()*3.457,size=2.512+roll()*1.397;
  const y=i===6?14.406:i===7?12.487:13.52+roll()*4.2;
  const colours=mix(shadow,0xf9efe3,.106+roll()*.157);
  yield;
  for(const [l,r,h,b,q] of [[0,1,.414,2.12,0],[-.22,.331,1.13,1.776,.643],[.178,.449,.842,2.161,.031],
     [-.567,.267,.597,1.39,-.78],[.55,.28,.546,1.714,-.82],[-.102,.293,.586,1.804,-1.102],[.983,.271,.146,.672,.751]]){
   fluff.patch(15,10,(u,v)=>{
    const t=T*u,p=PI*(v-.5),m=cos(p),x=cos(t)*m,z=sin(t)*m,f=sin(p);
    const billow=1+m*(.079*cos(4*t+3*p+l)+.042*sin(5*t-2*p+r)+.033*cos(t*7+5*p-l));
    const k=(l+x*r*billow)*width,n=far+q+z*b*billow;
    const bright=ease(-.218,.731,.844*f-.39*x-.133*z+.094*cos(4*t+3*p)*m);
    const level=y+size*(h*(f>0?f*billow:f*.177)+.024*x+.082*(1-l*l));
    return [n*c+k*d,level,n*d-k*c-14,mix(colours,shell,.051+.917*bright)]
   })
  }
 }
}
// The window is a hole through the wall. There is no painted view.
// Keep the previous ship's local coordinates and sockets unchanged.
function* farWater(o){
 const {s,part,shift}=o;
 s.sea=sea;s.openSea={bank:[dock[0],ferryZ,-.5,-3],sun:[-13,19,-64,2.82]};
 const boat=s.steamer=yield* W.shipAtLake(o);yield;
 for(const [i,p] of [boat.flower,...boat.luggage].entries()){
  const item=part(i?'船头 · 行李 '+i:'窗下 · 雏菊');
  mount(item,W.bridgeCargo(!i),...p,1);
  item.onDeck=true
 }
 s.shipFrame=t=>{
  const u=s.reduced?0:t;
  const depart=s.k===4?s.final:0;
  return {x:dock[0]+5.427*ease(.312,1,depart),y:sea+.0191*sin(1.235*u),z:ferryZ,
    pitch:.0043*sin(1.358*u),roll:.012*sin(1.784*u)}
 };
 s.cartFrame=(n,t)=>{
  const f=s.shipFrame(t);
  n.setPosition(f.x,f.y,f.z);n.setScale(scale,scale,scale);
  n.setRotationFromEuler(f.roll*D,5.79,f.pitch*D)
 };
 const shore=part('湖岸 · 山影和雪脊'),fir=part('山影 · 远岸与云杉'),fluff=part('山顶 · 风吹白云');
 const pass=W.breakfast.highPass(o);
 for(let j=0;j<3;j++){
  yield;
  yield* shore.sheets(292,21,(u,v)=>{
   const a=T*u-.467*cos(T*u),x=cos(a),z=sin(a);
   const m=sin(7*a+j*6.8+.614)+.47*sin(14*a-j)+.201*cos(27*a+5.34*j)+.092*sin(51*a-j*.98);
   const rough=value(x*17+2*z,8*z-v*3.8);
   const h=17.438-j*6.477+(4.953-j*.759)*m+2.18*sin(a*3+j)+2.904*(rough-.5);
   const y=sea-3.527+(h-sea+3.527)*v;
   const r=65.75-10.624*j+6.214*m+8.33*v+3.772*sin(a*6+v*.7)+1.83*rough;
   return [x*r,y,z*r-13,pass.slope(j,a,v,y,h,15.344)]
  })
 }
 yield* summerSky(fluff,shift);
 const R=random(44367);
 const bank=part('对岸 · 湖廊'),log=part('湖廊 · 赤陶小屋');
 for(let k=0;k<4;k++){
  const [x,z,r,h]=[[-14,-26,8.461,5.219],[20,-33,9.2,7.314],[-35,5,12.47,8],[34,8,7.685,4.159]][k];
  const at=(a,u)=>{
   const w=r*u*(1+.078*sin(4*a+k)+.047*cos(7*a+u*7));
   const y=sea-.457+(h+.741)*(1-smooth(u))+.184*sin(5*a+u);
   return [x+w*cos(a),y,z+.763*w*sin(a)]
  };
  yield;
  bank.patch(58,14,(u,v)=>{
   const a=T*u,p=at(a,v);
   const shade=mix(0x406e74,0x7fac80,ease(.845,.37,v));
   return [...p,tint(shade,.931-.16*cos(a)+.107*value(.531*p[0],.444*p[2]))]
  });
  for(let j=0;j<35;j++){
   const p=at(T*R(),.22+.57*R());
   W.lakeHouses.fir(fir,p,1.2+3.15*R(),0x2f5960,0x7da071,R()*T)
  }
 }
 yield* backdrop(o,bank,fir);
 W.lakeHouses.boathouses(log,[-9.291,0,-18.65],.496,o);
 const hamlet=new Shape;
 W.lakeHouses.boathouses(hamlet,[0,0,0],0,o);
 mount(log,hamlet,11.583,sea*.29,-32.57,.71,-.628);
 const water=part('湖面 · 木屋和船的倒影');
 yield;
 yield* water.sheets(81,83,(u,v)=>{
  const x=(2*u-1)*71,z=(2*v-1)*66-13;
  const d=min(hypot(x+14,(z+26)*1.308)-8.461,hypot(x-20,(z+33)*1.308)-9.2);
  const shade=.164+.836*ease(-.1,4,min(d,max(abs(x)-12.157,abs(z+1.12)-8.216)));
  return [x,sea,z,[ease(-1,9,d),.233+.67*value(x*.182,z*.139),shade,1]]
 });
 water.cove='water'
}
// A hinged lodge window over the ferry slip. The counter and its sill
// share the same piles. The open centre is kept clear for the camera.
function veranda(o,z,wall,trim,dark){
 const {part,s,shift}=o,mint=shift(0x357c74,0x306362),cream=shift(0xffefc9,0xffd89a);
 const slat=part('水榭 · 百叶与格扇'),tie=part('水榭 · 挂绳与转轴');
 const roof=part('水榭 · 亚麻篷布',false,n=>{
  const r=.192*(s.viewing||0);
  n.setScale(1,1,1-r);n.setPosition(0,0,(z-.647)*r)
 });
 const wells=part('水榭 · 撑木的阴影',true);
 const sun=shift(0xedc686,0xfabb69);
 // Bend the two ends of the front lintel into the side piers.
 const shoulder=part('水榭 · 窗楣的榫接');
 const cornice=(x,h,u,y,t,dye)=>shoulder.box(0,h,z+u,x,y,t,dye);
 cornice(24.356,9.531,.23,.411,.902,walnut);
 cornice(24.743,9.755,.282,.122,1.108,sun);
 cornice(24.781,9.833,.232,.119,1.131,mint);
 cornice(14.783,8.72,.371,.185,.551,0x90572c);
 cornice(14.856,8.813,.417,.046,.637,0xffdb86);
 // Separate shutter blades catch the dawn. No extra gauges or printed text.
 for(const side of [-1,1]){
  const x=side*9.217;
  for(let i=0;i<21;i++){
   const y=1.158+i*.315;
   slat.panel([x-1.437,y,z+.535],[x+1.437,y,z+.535],[x+1.437,y+.319,z+.302],[x-1.437,y+.319,z+.302],
    tint(mint,.713+.012*i),tint(mint,1.053+.009*i));
   slat.box(x,y,z+.547,2.897,.049,.136,tint(mint,1.26))
  }
  for(const e of [-1,1]){
   slat.box(x+e*1.562,4.437,z+.496,.24,7.21,.359,0x215554);
   slat.box(x+e*1.562,4.437,z+.621,.131,7.152,.169,mint);
   slat.box(x,4.437+e*3.457,z+.539,3.034,.281,.299,mint);
   slat.box(x,4.437+e*3.338,z+.701,3.067,.061,.042,0x77b29b)
  }
  for(let j=0;j<5;j++){
   const a=j*.077;
   const p=[side*(7.018+a),8.554,z+.279];
   const e=[side*(5.666+a),8.554,z+.279];
   shoulder.tube([p[0],7.212,p[2]],e,.134,.134,j===0?birch:oak,9);
  }
  // Turned uprights vanish below the waterline, never a loose raft.
  for(const a of [-8.84,-1.74,6.891]){
   const X=11.492*side;
   dark.turned(X,sea-1.658,a,[[.348,0,ink],[.326,2.122,walnut],[.46,2.206,walnut],[.38,2.551,oak],
    [.307,2.663,walnut],[.286,2.819,oak],[.184,2.93,oak],[.049,2.93,gold]],17)
  }
  const sling=part('水榭 · 靠过道的系缆 '+side);
  for(let j=0;j<24;j++){
   const p=u=>[11.512*side,.023-.852*sin(PI*u),-8.812+15.714*u];
   sling.tube(p(j/24),p((j+1)/24),.039,.04,0xaa7140,6)
  }
  const brace=side*11.912;
  trim.tube([brace,6.766,z+.269],[brace,9.329,z+4.733],.129,.132,birch,9);
  trim.box(brace,9.09,z+2.641,.357,.566,5.684,oak);
  for(const s of [-1,1])tie.turned(side*(7.136+.231*s),.297,z+.457,
   [[.228,0,walnut],[.235,.093,oak],[.188,.516,0x9c5825],[.072,.646,birch]],11);
  wells.patch(13,5,(u,v)=>[side*(5.9+u*6.016),-.919,6.897-v*15.487,
    tint(0x492934,1,(.124+.22*ease(.38,.98,v))*ease(0,.31,u))])
 }
 // The front of the awning curls back on itself. Its broad stripes
 // are sewn as surface colour. The cast shadow lies on the wood below.
 const w=1.306;
 for(let i=0;i<19;i++){
  const dye=i%2===0?mint:cream;
  roof.patch(19,10,(u,v)=>{
   const x=(i+u-9.5)*w,p=sin(PI*u);
   const h=10.326-v-.048*sin(PI*v)-.089*p*smooth(v);
   return [x,h,z-.647+5.978*v,tint(dye,.719+.167*v+.104*p)]
  });
  roof.patch(19,6,(u,v)=>{
   const x=(i+u-9.5)*w,p=sin(PI*u);
   const h=9.326-.089*p-(.197+.38*p**.797)*v;
   const d=z+5.331+.065*sin(PI*v)-.051*(1-p)*v;
   return [x,h,d,tint(v>.83?cream:dye,.872+.135*p-.083*v)]
  })
 }
 roof.tube([-12.263,9.04,z+5.111],[12.263,9.04,z+5.111],.092,.093,0x94582d,12);
 W.brushSurface(shoulder,'plank',.438);
 W.brushSurface(trim,'plank',.632);
 W.brushSurface(dark,'plank',.663)
}
function room(o){
 const {s,part,shift}=o;
 const floor=part('相馆 · 榉木地台'),table=part('窗下 · 蜂蜜木工作台');
 const dark=part('相馆 · 榫头和暗面'),trim=part('相馆 · 榉木细边');
 const wall=part('相馆 · 奶油灰泥和窗间壁'),wood=shift(0xc4864e,0xf3b566);
 // The young player's board sits in the dish. The tabletop continues
 // under it, the drying rack and the back feet of the camera.
 for(let j=0;j<15;j++){
  const z=-8.26+.954*j;
  slab(table,0,top-.341,z,12.269,.341,.954,.051,oak,mix(0xc68953,0xefba79,.439+.207*sin(2.849*j)),walnut,.016,2)
 }
 W.brushSurface(table,'plank',.351);
 for(let side of [-1,1]){
  for(let k of [-1,1])dark.box(side*5.647,-1.356,k*6.372-1.379,.348,1.732,.337,walnut);
  trim.box(side*5.856,-.692,-1.578,.523,.382,14.171,oak)
 }
 dark.box(0,-.811,5.394,12.125,.461,.222,walnut);
 trim.box(0,-.722,5.502,12.18,.166,.112,birch);
 // The veranda has an open front. The horizontal rail at the back
 // never intersects the long lens or its shadow.
 for(let j=0;j<31;j++){
  floor.box((j-15)*.788,-1.56,-1.119,.785,1.226,16.478,mix(oak,wood,.441+.079*sin(4.23*j)))
 }
 W.brushSurface(floor,'plank',.364);
 const z=-9.274,jamb=7.042,tall=8.426,lintel=.263;
 for(let side of [-1,1]){
  wall.box(side*(jamb+2.428),4.232,z,4.856,10.382,.49,0xeacda4);
  dark.box(side*jamb,tall*.5,z,.516,tall+.891,.579,walnut);
  trim.box(side*(jamb-.156),tall*.5,z+.31,.316,tall+.576,.144,wood);
  dark.box(side*11.918,4.151,z,.379,10.313,.643,oak);
  for(let y of [1.165,6.445])trim.box(side*8.955,y,z+.232,3.354,.144,.263,birch)
 }
 wall.box(0,-.43,z,jamb*2,1.176,.387,0xffead0);
 dark.box(0,.023,z,jamb*2,.457,.589,walnut);
 trim.box(0,lintel,z,jamb*2+.279,.217,1.257,wood);
 trim.box(0,lintel+.084,z+.517,jamb*2+.318,.124,.269,birch);
 dark.box(0,tall,z,14.48,.36,.631,walnut);
 wall.box(0,tall+.722,z,14.08,1.137,.566,0xf4d8aa);
 trim.box(0,tall+.016,z+.317,14.53,.229,.307,birch);
 veranda(o,z,wall,trim,dark);
 // The same downward shadow crosses several boards, interrupted by
 // whichever leg receives it. No shadow plane over the playing water.
 const cast=part('相馆 · 脚架、窗和图夹落影',true);
 for(let j=0;j<3;j++){
  const a=T*j/3-PI*.5;
  const [x,,z]=add(bell,turn([1.17*cos(a),0,-.731+1.17*sin(a)],angle));
  cast.fade(x,top+.009,z,.33,.214,walnut,.764,14)
 }
 for(const x of [pusher[0]-2.713,pusher[0]+2.713])cast.fade(x+.173,top+.009,pusher[2],.759,.481,walnut,.576,17);
 cast.patch(17,4,(u,v)=>[-6.019+12.021*u,top+.002,-8.633+4.612*v,tint(ink,1,.474*(1-v)**1.578)]);
 const props=part('窗台 · 插花和底片木匣');
 for(let i=0;i<2;i++){
  const x=-5.252,z=-3.023+.986*i;
  slab(props,x,top,z,1.162,.557,.886,.095,oak,wood,walnut);
  props.box(x,top+.238,z+.441,.384,.156,.033,gold);
  props.box(x,top+.227,z+.463,.251,.069,.021,walnut)
 }
 const x=5.981,y=.386,v=-9.14;
 props.turned(x,y,v,[[.318,0,ink],[.414,.109,0x2d6a71],[.463,.57,0x448891],[.31,.782,0x74a69c],[.288,.918,0x31656c], [.311,.968,0x356371]],22);
 for(let j=0;j<7;j++){
  const p=[x+.613*cos(j*2.4),y+1.456+.529*sin(j*1.63)**2,v+.419*sin(j*2.4)];
  props.tube([x,y+.71,v],p,.024,.018,0x577650,5);
  flower(props,...p,.245+.054*cos(j),cream,0xffab34,j,1.07+.479*sin(j),8)
 }
}
W.locations.darkroom=stage=>W.finishScenery(W.approaches.darkroom(stage));
W.approaches.darkroom=function*(stage){
 const o=morning(stage,false),s=o.s;
 s.bouquet=false;s.darkroom=true;
 bulb(o);W.contactTray.tray(o);yield;
 W.paperFeed.machine(o);actions(o);tripod(o);yield;
 room(o);yield;
 line(o);yield;
 yield* farWater(o);
 const cells=Array.from({length:49},(_,i)=>[i%7-3,0,floor(i/7)-3]);
 return {parts:o.list.filter(g=>g.indices.length),summer:s,cells,
  sky:o.shift(0x68a9c0,0x328ebd),fog:o.shift(0xb2dddd,0xcdede6),skySlope:4.81,
  sunTint:o.shift(0xffdbad,0xffefcd),pitch:16.834,aim:-2.313,yaw:-2.837,distance:28.868,
  playPitch:76.24,scenicFov:q=>47.91+.091*q}
};
W.studioPaper=Object.freeze({rig,pinch,small,fetch,hanging,postal,page,back,pusher,cord});
})(window.WindSpace);
