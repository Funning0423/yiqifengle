/* 陶窑小镇 · from the quay to the climbing kiln. No panorama, no background
 * image. Heights in local units; the clay wheel is centred at (0,0,0).
 * The little throwing wheel has its own pivot. The game wheel never spins. */
(function(W){
'use strict';
const {PI,sin,cos,sqrt,atan2,pow,abs,floor,max,min,hypot,exp}=Math,T=PI*2;
const {Shape,smooth,tint,clip,random,mix}=W;
const ease=(a,b,v)=>smooth((v-a)/(b-a)),lerp=(a,b,t)=>a+(b-a)*t;
function grain(x,z){
 const a=floor(x),b=floor(z),u=smooth(x-a),v=smooth(z-b),q=(i,j)=>W.noise(81+(i+a)*5,39+(j+b)*6);
 return lerp(lerp(q(0,0),q(1,0),u),lerp(q(0,1),q(1,1),u),v)
}
function scene(stage){
 const k=clip((stage?.ordinal|0)-1,0,4),night=[.01,.095,.32,.58,.89][k];
 const ink=(a,b)=>mix(a,b,night),list=[],s={kiln:true,k,night,reduced:false};
 const part=(name,transparent=false,animate)=>{
  const g=new Shape;g.name=name;if(transparent)g.transparent=true;
  if(animate)g.animate=animate;list.push(g);return g
 };
 return {s,k,night,part,list,ink,
  cedar:ink(0x965b3c,0x623b38),heart:ink(0x60392f,0x372b34),maple:ink(0xe4ae6c,0xbb7452),
  lime:ink(0xffe9bd,0x93868a),paper:ink(0xfcf0d6,0xcac5b0),glaze:ink(0x67a08c,0x457b7b),
  eaves:ink(0x416976,0x2e4152),sea:ink(0x64b5ba,0x264765),mist:ink(0xdbe9cf,0x455c79),
  brick:ink(0xc66d48,0xa1513d),earth:ink(0xcc9b75,0x715562),sun:0xffc36c}
}
function append(g,src,x,y,z,r,theta=0,ky=r,depth=r){
 const start=g.positions.length/3,a=cos(theta),b=sin(theta),p=src.positions;
 for(let i=0;i<p.length;i+=3)g.positions.push(x+r*p[i]*a+depth*p[i+2]*b,y+ky*p[i+1],z+depth*p[i+2]*a-r*p[i]*b);
 for(const c of src.colors)g.colors.push(c);
 for(const i of src.indices)g.indices.push(start+i)
}
function haze(g,x,y,z,w,h,c,alpha=1,n=20){
 g.patch(n,4,(u,v)=>[x+w*v*cos(u*T),y+h*v*sin(u*T),z,tint(c,1,alpha*(1-smooth(v))**2)])
}
function hoop(g,x,y,z,r,h,c,n=36){
 g.patch(n,6,(u,v)=>{
  const p=T*u,q=T*v,a=r+h*cos(q);
  return [x+a*cos(p),y+h*sin(q),z+a*sin(p),tint(c,.86+.12*sin(q)-.13*cos(p+.23))]
 })
}

// Each raised lip and the dark trough between them are in the same surface
// under the tile. A short sweep of wet slip moves sideways. Keep the last
// six segments, rather than allocating a brush node for every pointer event.
function clayFinger(s){
 const path=Array.from({length:7},()=>({x:0,z:0,t:-20})),N=path.length;
 let next=0,off=-20,touched=-20;
 return {path,stamp:0,held:false,updates:0,indent:0,bank:0,
  clear(){
   this.held=false;for(const k of path)k.t=-20;
   next=0;off=touched=-20;this.stamp++
  },
  press(x,z,t){
   if(!Number.isFinite(x+z+t)||hypot(x,z)>4.88)return;
   if(!this.held){this.clear();next=0}
   const p=path[next],advance=this.held&&hypot(x-p.x,z-p.z)>.058;
   if(advance)next=(next+1)%N;
   const q=path[next];q.x=x;q.z=z;q.t=t;
   this.held=true;this.stamp++;touched=t
  },
  lift(t,accept){
   if(!this.held)return;
   this.held=false;this.stamp++;
   if(s.reduced||!accept){this.clear();return}
   off=t
  },
  changing(t){return !this.held&&t>=off&&t<off+.673},
  write(g,p,c,t){
   const depth=s.reduced?0:.061,opacity=this.held?1:1-ease(.032,.647,t-off);
   this.indent=0;this.bank=0;p.set(g.positions);c.set(g.colors);
   if(!opacity||touched<0)return false;
   const tail=path[next],items=[];
   let x0=10,z0=10,x1=-10,z1=-10;
   for(let j=0;j<N;j++){
    const e=path[(next-j+N)%N];
    if(e.t<0)break;
    items.push(e);x0=min(x0,e.x);z0=min(z0,e.z);x1=max(x1,e.x);z1=max(z1,e.z)
   }
   for(let i=0,m=0;i<p.length;i+=3,m+=4){
    const x=p[i],z=p[i+2];
    if(x<x0-.52||x>x1+.52||z<z0-.52||z>z1+.52)continue;
    const tip=hypot(x-tail.x,z-tail.z);
    let dist=tip;
    for(let j=1;j<items.length;j++){
     const a=items[j-1],b=items[j],u=b.x-a.x,v=b.z-a.z;
     const l=clip(((x-a.x)*u+(z-a.z)*v)/max(.000001,u*u+v*v));
     dist=min(dist,hypot(x-a.x-l*u,z-a.z-l*v)+.014*(j-1+l))
    }
    if(dist>.516)continue;
    const pressure=.441+.559*(1-ease(.021,.356,tip));
    const trough=(1-ease(.057,.302,dist))*pressure,rim=(1-ease(0,.167,abs(dist-.333)))*(.698+.302*pressure);
    const height=opacity*depth*(.43*rim-trough);
    const towards=(.66*(x-tail.x)+.74*(z-tail.z));
    p[i+1]+=height;this.indent=max(this.indent,-height);this.bank=max(this.bank,height);
    const glimmer=opacity*max(0,1-abs(dist-.262)*11)*clip(.67+1.69*towards);
    for(let j=0;j<3;j++)c[m+j]=clip(c[m+j]*(1+opacity*(.245*rim-.364*trough))+.257*glimmer)
   }
   return true
  }
 }
}
// This foot-powered wheel stands beyond the play surface. Pick the jar
// in world space, from the actual camera; do not use a screen-space button.
const WHEEL=[2.65,.341,-6.242];
function mechanics(o){
 const {s,k}=o;
 s.prints=clayFinger(s);W.driveDesk(s,WHEEL);
 s.reset=(save,t)=>{
  s.prints.clear();s.exitAt=-1;s.hitCount=0;s.spin=0;s.angle=.68;s.flash=-11;
  s.held=false;s.released=-10;s.ticked=t;s.lastWhirl=t;s.liftLens=0;
  s.washed=s.delivered=s.burning=s.fired=0;s.litAt=[-10,-10,-10];
  s.doneAt=[-10,-10,-10];s.cupAt=[-10,-10,-10];s.dropAt=-10;
  s.lightCount=save.initialGoals?.beacons??0;s.lanes=save.initialGoals?.deliveries??0;
  s.slip=save.initialGoals?.moss??0;s.jugs=save.initialGoals?.type0??0
 };
 s.reset({},0);
 s.step=(t,v)=>{
  s.turnStep(t);
  const goal=v?.goals;if(!goal)return;
  const lights=clip(s.lightCount-(goal.beacons??0),0,3);
  const sent=clip(s.lanes-(goal.deliveries??0),0,2);
  const washed=clip(s.slip-(goal.moss??0),0,s.slip);
  const count=s.jugs?clip(floor(3*(1-(goal.type0??0)/s.jugs)+.32),0,3):0;
  for(let i=s.fired;i<count;i++)s.cupAt[i]=t;
  for(let i=s.burning;i<lights;i++)s.litAt[i]=t;
  for(let i=s.delivered;i<sent;i++)s.doneAt[i]=t;
  if(washed>s.washed)s.dropAt=t;
  s.fired=count;s.washed=washed;s.burning=lights;s.delivered=sent
 };
 s.begin=t=>{
  s.exitAt=t;s.prints.clear();s.held=false;s.spin=0;
  return k===4?3940:k===3?3410:2680
 };
 if(k>=3)s.endYaw=-10.81;
 s.follow=view=>{
  const {yaw,pitch,distance,aim}=view;
  return u=>{
   const come=ease(.015,.413,u),away=1-ease(.672,1,u),q=come*away;
   // Keep the stars, both bowls and the hearth on the same axis.
   // Move just beyond the wheel, drifting a little as the clay catches light.
   const settle=ease(.186,.701,u);
   view.yaw=yaw+q*(k>=3?-28.86-4.75*settle:-8.7);
   view.aim=lerp(aim,k>=3?-6.599:-7.83,q);
   view.distance=distance-(k>=3?11.62+1.093*settle:8.28)*q;
   view.pitch=pitch+q*(k>=3?4.21-1.03*settle:-4.62);
   s.finishX=k>=3?(-2.347+.119*settle)*q:0;
   s.liftLens=q*(k>=3?.948-.254*settle:.82+.49*ease(.376,.675,u));
   view.setLens(0)
  }
 }
}

// The work surface is a single gridded disc. A continuous square-to-disc
// map avoids a polar pinwheel at its centre, even with a moving dent.
function throwing(o){
 const {k,part,ink,cedar,maple,heart,paper}=o;
 const g=part('湿陶 · 指尖下的泥'),stand=part('拉坯台 · 厚榉木'),wash=part('桌下的风',true);
 const R=4.957;
 g.handwork=true;g.uvs=[];
 const clay=ink(0xcf9f74,0xbb8663),wet=ink(0x926150,0x805348);
 // Very shallow turning lines. Concentrate contrast at the wheel's edge;
 // the child's search area gets the broad, quiet part of the slip.
 g.patch(112,112,(a,b)=>{
  const i=2*a-1,j=2*b-1,x=R*i*sqrt(1-.5*j*j),z=R*j*sqrt(1-.5*i*i);
  const r=hypot(x,z),u=atan2(z,x),cloud=grain(.47*x+2,.81*z);
  const e=ease(3.79,4.96,r),corner=ease(4.6,4.965,r);
  const line=sin(r*19.13+.27*u+.77*sin(2*u)+.73*cloud)+.51*cos(r*33.736+.8*cloud);
  const slip=clip(.27+.39*cloud+.29*grain(.15*x,.193*z));
  let c=mix(clay,ink(0xf1c997,0xf3b777),.67*slip);
  c=mix(c,wet,(.16+.61*corner+.021*line)*(.87-.27*cos(u+1.47)));
  const glint=pow(max(0,cos(u-3.86)),6)*e;
  const a0=.965+.019*line*(.67+1.15*e)+.086*sin(.421*x-.61*z)+.046*(grain(x*3,z*3)-.5);
  c=mix(tint(c,a0),0xffe6bf,glint*max(0,.17+.12*line));
  g.uvs.push(x*.203+z*.034,z*.265);
  return [x,.025*corner*cos(6*u+.73)-.037*corner,z,c]
 });
 g.pigment='felt';
 stand.turned(0,0,0,[[0,-.698,heart],[4.71,-.698,heart],[4.96,-.57,cedar],[4.972,-.438,maple],[4.989,-.41,heart],
  [4.995,-.24,cedar],[4.987,-.163,maple],[5.01,-.142,wet],[4.98,-.102,wet],[4.941,-.009,clay],[4.802,-.047,clay]],90);
 stand.turned(0,0,0,[[3.14,-1.12,heart],[3.44,-.924,cedar],[3.452,-.812,maple],[3.312,-.763,cedar],[3.25,-.654,heart]],48);
 stand.turned(0,0,0,[[.69,-2.41,heart],[.766,-2.314,cedar],[.69,-.863,heart]],22);
 const frame=part('架木与脚踏轮');
 for(const side of [-1,1]){
  for(const x of [-3.15,3.15]){
   frame.tube([x*1.097,-2.792,side*3.457],[x,-.658,side*2.961],.246,.219,cedar,8);
   frame.box(x,-1.207,side*2.96,.486,.327,.571,heart);
   frame.box(x,-1.167,side*2.96,.499,.109,.59,maple)
  }
  frame.box(side*3.18,-1.24,0,.434,.492,7.17,cedar);
  frame.box(0,-1.651,side*3.14,7.413,.296,.249,cedar);
  frame.box(0,-1.575,side*3.14,7.393,.11,.266,maple)
 }
 frame.turned(0,0,0,[[0,-2.214,heart],[2.46,-2.214,heart],[2.59,-2.129,cedar],[2.595,-1.921,maple],[2.586,-1.889,cedar],[0,-1.889,cedar]],32);
 frame.box(0,-1.95,3.32,1.686,.14,.69,maple);
 for(const i of [-1,1])frame.tube([i*.741,-1.942,3.423],[i*.736,-1.974,1.39],.088,.083,heart,7);
 wash.fade(.24,-2.599,.275,5.81,5.337,0x452632,.53);
 // Swept woodgrain around the circumference without a hard circle laid
 // over the cells. A few slip marks on the side where the real fingers end.
 for(let j=0;j<14;j++){
  const a=j*2.407+.29,r=4.712+.161*sin(j*23.1),w=.017+.012*W.noise(j,3),l=.118+.59*W.noise(9,j);
  wash.patch(16,1,(t,v)=>{
   const q=a+l*t,h=r+w*v*sin(t*PI),s=ease(4.6,4.965,h);
   return [h*cos(q),.009+.025*s*cos(6*q+.73)-.037*s,h*sin(q),tint(paper,1,sin(t*PI)*.49)]
  })
 }
}

// Revolved profiles. Glazed interiors, a thin bare rim, and an unglazed
// foot give a readable opening when the play camera looks down at the jar.
function pot(g,x,y,z,r,c,kind=0,h=r){
 const low=mix(c,0x402e36,.65),white=mix(c,0xfff8dd,.74),glint=0xfff4c7;
 const section=kind===1?
  [[.01,.0,low],[.32,.0,low],[.376,.09,0xbe8058],[.63,.165,c],[.94,.47,c],[1,.83,c],
  [1,.877,white],[.94,.886,glint],[.91,.85,c],[.88,.56,low],[.58,.27,c],[.1,.232,white],[0,.229,white]]:
  [[0,0,low],[.53,0,low],[.54,.083,0xc37b44],[.56,.099,white],[.79,.316,c],[.97,.59,c],
  [1,.84,c],[.95,1.06,c],[.723,1.367,c],[.489,1.467,white],[.476,1.571,c],[.549,1.608,c],
  [.551,1.724,c],[.524,1.745,glint],[.435,1.747,white],[.424,1.704,c],[.402,1.458,low],
  [.65,1.246,low],[.73,.72,low],[.43,.22,low],[0,.19,low]];
 g.patch(r<.3?14:30,section.length-1,(a,b,i,j)=>{
  const [rr,hh,col]=section[j],q=a*T,xn=cos(q),zn=sin(q);
  const o=kind===1?j>=8:j>=14,l=(o?1:-1)*(.273*xn+.072*zn);
  const gleam=pow(max(0,(o?-1:1)*(.84*zn-.54*xn)),43)*ease(.09,.59,hh)*.62;
  return [x+rr*r*xn,y+hh*h,z+rr*r*zn,mix(tint(col,.909+l+.097*b),0xfffae8,gleam)]
 })
}
function miniature(o){
 const {s,part,heart,cedar,maple,ink,glaze,night}=o;
 const [x,y,z]=WHEEL,h=y-.653;
 const station=part('脚蹬与木杆');
 const spin=part('转盘 · 掌下的青釉',false,(n,t,v)=>{
  s.step(t,v);n.setPosition(x,h,z);n.setRotationFromEuler(0,57.29578*s.angle,0);
 });
 station.turned(x,h,z,[[.639,-2.34,heart],[.719,-2.25,cedar],[.591,-2.147,maple],[.418,-2.057,cedar],[.25,-.734,heart],
   [.633,-.683,cedar],[.716,-.641,maple],[.73,-.6,cedar],[.13,-.58,heart],[.115,-.067,heart]],15);
 for(const side of [-1,1]){
  station.tube([x+.48*side,-2.73,z+.64],[x+.38*side,h-.382,z+.291],.076,.053,cedar);
  station.tube([x+.38*side,h-.382,z+.291],[x+.38*side,h-.382,z-.566],.07,.061,maple)
 }
 spin.turned(0,0,0,[[0,-.322,heart],[.703,-.322,heart],[.809,-.218,cedar],[.839,-.146,maple],[.812,-.126,heart],[.79,-.066,cedar],
  [.79,-.008,maple],[.758,0,0xf2c391],[0,0,0xeec797]],32);
 hoop(spin,0,.008,0,.677,.017,cedar);hoop(spin,0,.003,0,.543,.015,ink(0xb4754d,0xab6c48));
 for(let i=0;i<4;i++){
  const a=T*i/4;
  spin.ball(.749*cos(a),.008,.749*sin(a),.044,.019,.044,heart,8,4)
 }
 pot(spin,0,.021,0,.539,ink(0x529e8e,0x366c79),2,.707);
 // A small plum spray turns with the surface. The window reflection stays
 // on the light-facing side; it has its own slight response to eccentricity.
 for(let j=0;j<3;j++){
  const a=j*T/3,u=cos(a),v=sin(a);
  for(let i=0;i<5;i++){
   const q=i*T/5;
   spin.ball(.511*u-.089*v*cos(q),.743+.097*sin(q),.511*v+.089*u*cos(q),.062,.066,.063,0xffedbe,7,5)
  }
  spin.ball(.528*u,.743,.528*v,.041,.05,.041,0xe4ad55,7,4)
 }
 const ray=part('釉光',true,(n,t)=>{
  n.setPosition(x,h,z);n.setRotationFromEuler(0,s.reduced?0:4.1*sin(s.angle),0);
  ray.opacity=clip(.416+.136*cos(s.angle*3)+.48*(1-ease(.01,.583,t-s.flash)))
 });
 ray.opacity=.38;
 ray.patch(7,9,(u,v)=>{
  const a=2.21+.098*(u-.5)+.121*v,r=.512+.036*sin(PI*v);
  return [cos(a)*r,.455+v*.341,sin(a)*r,tint(0xfffee6,1,sin(PI*u)*sin(PI*v))]
 });
 const glimmer=part('陶碗水光',true,(n,t)=>{
  const u=clip((t-s.flash)/.736);
  n.active=u<1&&t>=s.flash;n.setPosition(x,y+.633,z);n.setScale(1+u*.84,1,1+u*.84);
  glimmer.opacity=(1-smooth(u))*.91
 });
 glimmer.opacity=0;glimmer.ring(0,0,0,.298,.022,0xd4ffd9,26)
}


// The kilns stand on a bank with a view across the bay. A vertical
// cross-section keeps the terrace intact when viewed from the shore.
const Y=-2.625,OX=.48,OZ=-10.1;
function hill(x,z){
 const ridge=ease(-8.9,-2.7,x),dune=max(0,-z-9.67)*ridge,path=ease(6.3,14,hypot(x*.88,z*.45));
 return Y+min(8.3,dune*.408)+path*(1.67*(grain(x*.175,z*.18)-.44)+.39*sin(x+z*.37))-
  14.51*ease(12.1,19.86,hypot((x+2)*.91,(z+.8)*(.958-.369*ridge)))
}
function foreshore(o){
 const {part,ink,night,sea,mist,earth,heart}=o;
 const g=part('海湾 · 远山'), R=random(87439);
 g.patch(53,36,(u,v)=>{
  const x=146*(u-.5),z=128*(v-.58),q=grain(x*.14,z*1.9);
  return [x,-7.53+.031*sin(x+z*1.8),z,mix(ink(0x278fa6,0x243456),mist,.11*q+.25*ease(23,68,hypot(x,z)))]
 });
 const mirror=ink(0xfffad5,0xfcdfb5);
 for(let i=0;i<176;i++){
  const x=R()*102-57,z=R()*81-48,w=.171+R()*2.8;
  const wax=.18+exp(-abs(x+9+.52*z)*.13)*.54;
  g.panel([x,-7.436,z],[x+w*.85,-7.436,z+.11],[x+w,-7.436,z+.14],
   [x-w*.24,-7.436,z+.125],mix(sea,mirror,wax))
 }
 // Closed island ridges and a hazy inlet between the distant rows.
 for(let l=0;l<2;l++){
  const a=l?59:43;
  g.patch(119,11,(u,v)=>{
   const q=T*u,h=cos(q),z=sin(q),f=grain(6*h+1,8*z+l);
   const t=pow(sin(PI*v),.63);
   const cap=(l?13.8:10)+f*6+1.8*cos(q*13+l)+1.8*sin(q*5)
    -(l?5.24:9.3)*ease(.29,.86,-.49*h-.86*z);
   const b=mix(ink(0x4d8d7a,0x26375b),mist,l?.66:.21);
   return [(a+v*21+3*f)*h,-13.4+t*cap,(a+v*21+3*f)*z,
    mix(b,mist,.45*(1-t)+.11*grain(11*h+v,11*z)+.13*v)]
  })
 }
 // A low bank of cloud, with the heads joining in the updraught.
 // The base and its long leeward tail share one continuous surface.
 const cloud=part('远山上的云'),lo=ink(0x91c2d6,0x2a4063),ice=ink(0xd6ebea,0x415c7d);
 const sun=ink(0xfff5dd,0x7784a1),drift=ink(0xa2d1dc,0x364a6b);
 for(let i=0;i<9;i++){
  const q=T*i/9-.468,x=sin(q)*56,z=-cos(q)*56,y=i?6.49+R()*14:8.64;
  const breeze=R(),weight=R(),A=cos(q),B=sin(q),phase=(breeze+.886*weight)*T;
  const knots=[.782,1.907,3.953,3.414,2.031,1.788,1.021];
  const humps=knots.map((h,j)=>[.095+j*.123+R()*.048,h*(.663+.591*R()),.068+.024*h]);
  const relief=[];
  const length=22.76+breeze*6.11,dim=.991-night*.409;
  for(let j=0;j<=72;j++){
   const u=j/72;
   let h=0;
   for(const [l,r,s] of humps){
    const h0=(u-l)/s;
    const billow=r*sqrt(max(0,1-h0*h0));
    const m=max(0,.311-abs(h-billow));
    h=max(h,billow)+.803*m*m
   }
   const crest=h,root=pow(max(0,sin(PI*u)),.423);
   relief.push([length*(u-.447),dim*(.364*root+crest*(.967+.276*weight)),
    dim*root*(1.16+.54*crest),.223*sin(7.13*u+phase)+.077*cos(19.71*u+phase)])
  }
  cloud.patch(72,12,(u,v,j)=>{
   const a=v*T,light=sin(a),n=cos(a),[l,h,r,t]=relief[j];
   const wet=pow(.5+.5*light,1.23);
   const billow=1+.022*sin(33*u+3*a+phase)+.015*sin(76*u+2*a+phase);
   const d=r*n*billow+.543*t;
   const tone=clip(.133+wet+.063*cos(27*u+a)+.109*sin(12*u+phase)-.087*n);
   const day=mix(lo,ice,ease(.07,.63,tone));
   const c=mix(day,sun,(.791-.501*night)*ease(.493,.945,tone));
   return [x+l*A-d*B,y+h*wet*billow-.083*r+t,z+l*B+d*A,mix(c,drift,.19*(1-tone))]
  })
 }
 if(night>.2){
  for(let i=0;i<92;i++){
   const a=R()*T,r=.032+.063*R();
   cloud.ball(58*cos(a),3+R()*47,58*sin(a),r,r,r,mix(mist,0xfff9cf,.88*night),5,3)
  }
 }
 const land=part('小镇 · 黄土台地');
 land.patch(74,81,(u,v)=>{
  const x=u*54-27,z=v*72-40,y=hill(x,z),f=grain(.41*x,.56*z),d=hypot(x,z);
  const p=clip(.38+.26*cos(x*.32+z*.14)+.31*f+.12*sin(z));
  const grass=mix(ink(0x658c63,0x303e46),ink(0xb8bf67,0x5d6154),p);
  const stone=mix(earth,ink(0xf6dcad,0xa77867),.28*f+.084*sin(x*.8));
  const meadow=ease(7.8,11.65,d+.79*sin(z*.68)+1.79*(f-.4)-3.48*ease(-5,-9,z)*ease(6,2,abs(x)));
  const shade=.231*ease(5,9,-z)*ease(7,0,abs(x-.4))+.239*ease(5.4,9,x)*ease(5.6,2.84,abs(z+4));
  return [x,y,z,mix(tint(mix(stone,grass,meadow),.937+.096*f-shade),heart,.43*ease(-4,-12,y))]
 });
 W.brushSurface(land,'stone',.58);
 const yard=part('乱石 · 铺地'), cool=part('遮阴 · 窑前',true);
 cool.fade(.88,Y+.011,-9.43,4.63,2.19,0x552730,.59);
 cool.fade(2.71,Y+.012,-6.2,1.42,.97,0x562c30,.5);
 cool.fade(-2.58,Y+.013,-6.76,2.89,1.41,0x422332,.55);
 for(let i=0;i<93;i++){
  const a=T*R(),r=4+4.8*R(),x=cos(a)*r,z=sin(a)*r;
  if(x*x+z*z*.37>32)continue;
  yard.ball(x,Y+.004,z,.038+R()*.177,.012+R()*.035,.048+R()*.109,
   tint(earth,.91+.39*R()),6,4)
 }
 // Uneven stone footings follow the level edge of the terrace.
 for(let i=0;i<53;i++){
  const a=i*T/53,x=cos(a)*(8.77+.345*sin(a*15)),z=sin(a)*(9.57+.49*sin(a*13));
  if(abs(x)<5.2&&z<0||abs(x)<2&&z>0||i%8>5)continue;
  const y=hill(x,z),h=R()*.198+.13;
  yard.ball(x,y-.119,z,.47+.27*R(),h+.09,.45+.24*R(),tint(ink(0x9d977a,0x544d55),.77+.31*R()),8,4)
 }
}


// Three barrel-vaulted chambers rise behind one another on a clay bank.
// Outer shell, radial bricks, soot-dark reveal and hearth are concentric;
// the opening goes all the way into the first chamber.
function climbing(o){
 const {part,s,k,night,ink,brick,earth,heart,lime,maple,eaves,cedar}=o;
 const wall=part('登窑 · 夯土'),blocks=part('耐火砖 · 拱券'),R=random(6196);
 
 const ash=ink(0x6d4640,0x392936),white=ink(0xffdeb0,0xb17767),coal=ink(0x442124,0x251e28);
 const arc=(x,y,z,r,q,d)=>[x+r*cos(q),y+r*sin(q),z-d];
 const y0=.11,inside=1.43,base=-1.33,reveal=[];
 function chamber(x,y,z,r,w,i){
  const b=i===0?inside:.495;
  const mortar=tint(brick,.716),chalk=mix(lime,earth,i===1?.843:i===2?.641:.577);
  // Lime wash darkens toward the soot deposits. Spring lines of the side
  // walls are level even though the next chamber is further up the hill.
  wall.patch(50,8,(u,v)=>{
   const a=u*PI,h=b+(r-b)*v,m=sin(a),p=arc(x,y,z,h,a,0);
   const q=grain(p[0]*1.421,p[1]*1.548);
   const sky=(.712+.184*m-.209*cos(a)+q*.069)*(1-.36*ease(1.281,3.36,p[1]-y));
   const stain=(1-ease(.08,.409,v))*(.398+.4*pow(m,5));
   return [...p,mix(tint(chalk,sky),ash,stain)]
  });
  wall.patch(40,12,(u,v)=>{
   const a=PI*u,p=arc(x,y,z,r,a,w*v);
   const c=tint(earth,.705-.22*cos(a)+.29*sin(a)+.073*grain(9*u,3*v));
   return [...p,mix(c,ash,.19*ease(.45,1,v))]
  });
  wall.patch(36,1,(u,v)=>[...arc(x,y,z,r*v,u*PI,w),tint(earth,.52+.27*v)]);
  for(const side of [-1,1]){
   wall.box(x+side*(b+r)*.5,y-2.8,z-w*.5,r-b,5.6,w,tint(chalk,side<0?1.05:.917));
   wall.box(x+side*(r-.182),y-1.421,z-w*.5,.48,2.71,w+.075,mortar);
   wall.box(x+side*(r+.031),y-.08,z-w*.5,.166,.21,w+.136,ash);
   // Low buttresses in dark clay with sun-struck stone caps.
   for(let p=0;p<2;p++){
    const u=x+side*(r+.128),d=z-.364-p*(w-.873);
    wall.box(u,y-1.613,d,.715,3.576,.572,tint(earth,.96));
    wall.box(u,y+.204,d,.746,.152,.634,white)
   }
   // Jamb brick rhythm continues into the arch.
   for(let j=0;j<(i?3:5);j++){
    const e=b+(i?.161:.324);
    blocks.box(x+side*e,y-(j+.51)*.324,z+.074,i?.329:.654,.307,.431,tint(brick,.944+R()*.394))
   }
  }
  // A deeper rim at the front and back makes the two silhouettes legible.
  for(let row=0;row<2;row++){
   const n=row?29:i?9:17,l=row?r-.19:b-.021,h=row?r+.051:b+(i?.31:.622);
   for(let j=0;j<n;j++){
    const c=tint(row?mix(brick,ash,.429):mix(brick,0xdb743f,.168),(.895+.33*R())*(1.02-.266*cos((j+.5)*PI/n)));
    const a=(j+.016)*PI/n,f=(j+.984)*PI/n;
    const d=row?.078:i?.154:.25+.046*R();
    const outer=h+(row?.015*R():j===(n>>1)?.168:0);
    if(!row&&!i)reveal.push([a,f,d,outer]);
    const point=(p,q,t)=>arc(x,y,z,p,q,-t);
    const p=point(l,a,d),q=point(l,f,d),b0=point(outer,f,d),a0=point(outer,a,d);
    const a1=point(outer,a,-.08),b1=point(outer,f,-.08);
    const bright=tint(c,1.18+.1*sin(a));
    blocks.panel(p,q,b0,a0,tint(c,.83),c);
    blocks.panel(a0,b0,b1,a1,bright,tint(c,.95));
    blocks.panel(a0,p,point(l,a,-.081),a1,tint(c,.86),ash);
    blocks.panel(b0,q,point(l,f,-.081),b1,tint(c,.78),ash);
    blocks.panel(point(outer-.046,a,d+.006),point(outer-.046,f,d+.006),b0,a0,bright)
   }
  }
  if(i){
   wall.box(x,y-1.504,z-.271,b*2,2.72,.37,ash);
   wall.patch(16,1,(u,v)=>[...arc(x,y,z,b*v,u*PI,.17),coal]);
   wall.box(x,y-.716,z-.094,b*2,1.45,.06,coal);
   wall.box(x,y-.772,z,b*2+.54,.184,.32,white)
  }
  // Curved tile rows straddle the summit, with two projecting end caps.
  for(let j=0;j<6;j++){
   const d=z+.07-j*.167*w;
   wall.tube([x,y+r+.021,d],[x,y+r+.021,d-.174*w],.158,.113,eaves,9)
  }
  wall.ball(x,y+r+.045,z+.092,.174,.173,.11,eaves,9,6)
 }
 chamber(OX,y0,OZ,3.329,4.647,0);
 chamber(OX+1.34,y0+1.768,OZ-4.462,3.057,4.4,1);
 chamber(OX+2.93,y0+3.362,OZ-8.691,2.801,3.95,2);
 wall.box(OX,base-.816,OZ-1.473,7.164,1.596,5.491,ash);
 wall.box(OX,base-.108,OZ-1.407,7.148,.191,5.409,earth);
 for(const sign of [-1,1]){
  for(let l=0;l<4;l++){
   const d=sign*(3.119-l*.736),h=base-.241-.016*R();
   blocks.box(OX+d,h,OZ+.798,.716,.457,1.156,tint(brick,1.039+.213*R()));
   blocks.box(OX+d,h-.448,OZ+.798,.719,.417,1.071,tint(ash,1.296+.226*R()))
  }
 }
 for(let i=0;i<4;i++){
  wall.box(OX,base-.171-.319*i,OZ+1.016+.321*i,3.97+.31*i,.333,.552,ash);
  wall.box(OX,base+.006-.319*i,OZ+1.036+.321*i,4.012+.31*i,.086,.584,mix(earth,white,.32))
 }
 // The space seen between the reveals is a deep glowing chamber, not an
 // emissive face on the facade. The darkest layer faces the chimney.
 const fire=part('火膛 · 还原焰'), ember=ink(0xdc5736,0xf86933);
 const r=inside-.03;
 fire.patch(44,13,(u,v)=>{
  const a=u*PI,d=v*3.71-.316;
  const c=mix(tint(ember,.92+.15*sin(a)),coal,.33+.52*pow(v,.52));
  return [...arc(OX,y0,OZ,r,a,d),c]
 });
 for(const h of [-1,1]){
  fire.patch(12,5,(u,v)=>[OX+r*h,lerp(base,y0,v),OZ+.312-3.782*u,mix(ember,coal,.158+.385*u+.27*v)])
 }
 fire.patch(17,15,(u,v)=>{
  const y=lerp(base,y0+r,v),x=u*2-1;
  return [OX+x*1.601,y,OZ-3.112,mix(ember,coal,clip(.134+.446*x*x+.83*v))]
 });
 fire.patch(10,8,(u,v)=>[OX+3.14*(u-.5),base+.019,OZ+.679-v*3.73,
  mix(ash,ember,.76*ease(0,.39,v)*sin(PI*u))]);
 // Paired sawn logs and small coals retain a dark reference in the fire.
 for(let j=0;j<14;j++){
  const x=OX-.971+1.943*R(),h=base+.092+R()*.035,d=OZ-R()*.711;
  fire.tube([x,h,d+.41],[x-.056,h+.32*R(),d-2.12],.084,.163,mix(coal,ember,R()*.35),9);
  fire.ball(x,h,d+.41,.105,.096,.035,mix(ash,ember,.18+.27*R()),10,5)
 }
 // The sweep of the three flames is offset in both time and depth.
 for(let j=0;j<3;j++){
  const x=OX+(j-1)*.808,z=OZ-.621-abs(j-1)*.293;
  const wick=part('窑心 · '+j,false,(n,t)=>{
   const a=power(j,t),u=s.reduced?0:.104*sin(t*4.13+j)+.061*cos(t*6.836+j)+.032*sin(t*9.67+.35*j);
   n.setPosition(x,base+.165,z);n.setScale(.994+u*.49,(.082+a*(1.182+u))*(1+.092*cos(2.4*j)),1);
   n.setRotationFromEuler(-4.82,0,-1.98-u*23)
  });
  const veil=part('火光 · '+j,true,(n,t)=>{
   const a=power(j,t);n.setPosition(x,base+.391,z+.486);
   veil.opacity=clip(.089+.488*a+(s.reduced?0:.049*sin(t*6.3+j)))
  });
  veil.opacity=.63;haze(veil,0,.389,.214,1.37,1.902,0xff942c,.648);
  // A sheet of flame curls around each log. The brightest part is
  // inside the fold and low on the fuel. Separate tips lean in the
  // draught, then taper to vermilion without a row of round bottoms.
  for(let i=0;i<6;i++){
   const a=i*2.4+j*.927,b=(i?.353:.061)*cos(a),d=i?.287*sin(a):-.17;
   const h=(i?.512+.724*R():1.537)*(j===1?1.014:.893);
   const width=i?.172+.028*cos(4.538*a):.292;
   wick.patch(13,15,(u,v)=>{
    const q=u*T,t=sin(q),tip=pow(1-v,.719);
    const f=v*6.475+a;
    const side=cos(q),spread=width*tip*(1.07+.227*sin(f)+.46*sin(v*PI));
    const sweep=(.135*sin(7.144*v+3.95*a+.39)+.057*cos(v*12.796-a))*v+.123*v*v*cos(a*2.687)+.031*t*sin(PI*v)+.091*v;
    const y=(h-.082)*v-.043+v*.11*sin(q*2.+a)*sin(v*PI);
    const depth=.722*t*spread+.087*sin(v*3.4+a)*v;
    const hue=clip(.067+.932*v+.081*cos(a)+.108*sin(q+f)+.192*side*side);
    const skin=mix(0xffdf78,0xe6411e,ease(.209,.906,hue));
    const heat=(1-ease(.011,.596,hue))*(.767+.16*t);
    return [b+spread*side+sweep,y,d+depth,mix(skin,0xfffada,heat)]
   })
  }
 }
 function power(j,t){
  const p=k===2||k===4?(j<s.burning?.07+.93*ease(0,.68,t-s.litAt[j]):.041):
    [.627,.379,0,.771,0][k];
  return max(.022,p-.053*abs(j-1))
 }
 const light=part('窑火的反照',true,(n,t)=>{
  const l=(power(0,t)+power(1,t)+power(2,t))/3;
  light.opacity=clip((.26+night*.56)*l*(s.reduced?1:1+.096*cos(4.83*t)))
 });
 light.opacity=.62;haze(light,OX,y0+.123,OZ+.413,3.064,2.971,0xff9f40,.31,28);
 // Spill warm light along the real brick faces and into their
 // recesses. Nothing is added beyond the radius of the arch.
 for(const [a,b,d,edge] of reveal){
  light.patch(4,4,(u,v)=>{
   const q=lerp(a,b,u),r=lerp(inside-.022,edge,v);
   const power=pow(1-v,2.69)*(.49+.209*sin(q*1.29)+.061*cos(3.44*q));
   return [...arc(OX,y0,OZ,r,q,-d-.005),tint(mix(0xffbe55,0xff612b,v),1,power)]
  });
  light.patch(4,2,(u,v)=>{
   const q=lerp(a,b,u),r=inside-.026;
   return [...arc(OX,y0,OZ,r,q,lerp(-d-.005,.122,v)),tint(0xff8142,1,.481+.249*v)]
  })
 }
 for(const sign of [-1,1])for(let j=0;j<5;j++){
  light.patch(4,1,(u,v)=>[OX+sign*(inside+.63*u),y0-(j+.516)*.324+.298*(v-.5),OZ+.292,
   tint(0xff983c,1,(.54-.16*abs(2-j))*pow(1-u,2))])
 }
 light.fade(OX,base+.067,OZ+.344,2.33,1.13,0xffb54e,.94);
 for(let i=0;i<4;i++)light.fade(OX,base+.065-.319*i,OZ+1.03+.321*i,1.941+.126*i,.302,0xffac47,.93-i*.212);
 light.fade(OX,Y+.053,OZ+2.851,2.811,1.452,0xff963e,.41);
 // A tapered chimney above the last roof. The flue remains open.
 {
  const x=OX+.609,z=OZ-11.86,h=9.907,angle=.74;
  const brick2=ink(0xab5a43,0x674051);
  wall.turned(x,h,z,[[1.151,-8.25,brick2],[.706,-.69,brick2],[.817,-.61,ash],[.829,-.498,brick2],
   [.872,-.373,maple],[.879,-.21,ash],[.951,-.18,brick2],[.962,.016,brick2],[.542,.014,ash],[.51,-.862,coal]],4,angle);
  for(let j=0;j<6;j++){
   const r=.749+.052*j,y=h-1.276-j*1.135;
   blocks.turned(x,y,z,[[r,-.06,ash],[r+.029,0,brick2],[r+.024,.093,mix(brick2,white,.23)],[r-.024,.094,brick2]],4,angle)
  }
  wall.turned(x+2.096,h-2.152,z-.382,[[.734,-5.386,brick2],[.549,-.244,brick2],[.602,-.181,ash],[.616,.016,brick2],[.41,.016,coal],[.401,-.66,coal]],4,angle);
  for(let i=0;i<2;i++){
   const steam=part('海风里的炊烟 '+i,true,(n,t)=>{
    const f=s.reduced?0:t*(i?.75:.541);
    n.setPosition(x,h-.031,z);n.setRotationFromEuler(0,7.341*cos(f),1.033*sin(f));
    n.setScale(.964+.096*cos(f+2.12*i),.968+.101*sin(f+i),1);
    steam.opacity=(.55-.22*night)*(.825+.155*cos(f))*(.346+.837*power(1,t))
   });
   steam.opacity=.312;
   steam.patch(39,12,(u,v)=>{
    const q=v*T,w=.189+.42*u+.368*sin(PI*u*2.7)**2+.47*i*u;
    const f=u*u*(9.316-i*.956)+u*.359;
    const a=(1-ease(.22,1,u))*(.081+.164*abs(sin(q)));
    return [-f+w*cos(q)+.328*sin(u*9.36)*u,
      4.116*u+1.121*u*u+.921*w*cos(q)*u+.091*i+.17*u*sin(12.7*u),
      w*sin(q)+2.65*u*u,tint(0xffefdf,1,a)]
   })
  }
 }
 W.brushSurface(blocks,'stone',.89);
 W.brushSurface(wall,'stone',.697);
}

// Slats cast narrow contact shadows. The little vessels are put here
// only after the corresponding change in real puzzle state.
function shelves(o){
 const {s,k,part,ink,heart,cedar,maple,paper,brick,glaze,lime,night}=o;
 const x=-2.582,y=.07,z=-6.547;
 const g=part('晾架 · 榉木'),wares=part('匣钵 · 青瓷'),cool=part('晾架的影子',true);
 const wood=ink(0xd89960,0xb27358),inside=ink(0x54342c,0x3c2932);
 const span=3.661;
 for(const a of [-1,1]){
  for(const b of [-1,1]){
   const u=x+1.48*a,d=z+b*.352;
   g.box(u,-1.354,d,.181,2.777,.152,cedar);
   g.box(u,-2.477,d,.201,.255,.194,heart);
   g.box(u,-.294,d,.202,.223,.183,maple);
   g.tube([u,-.826,d],[u-.642*a,-.227,d],.076,.061,heart)
  }
  g.box(x,-.205,z+a*.349,3.357,.193,.127,heart);
  g.box(x+a*1.482,-.244,z,.189,.139,1.248,cedar)
 }
 for(let i=0;i<4;i++){
  const d=z+(i-1.5)*.286;
  g.box(x,y-.083,d,span,.16,.282,tint(wood,.93+.086*W.noise(31,i)));
  g.box(x,y-1.219,d,3.28,.133,.273,cedar);
  if(i===3)g.box(x,y-.027,d+.137,span+.008,.054,.024,maple)
 }
 for(let i=0;i<5;i++){
  const u=x+(i-2)*.571,d=z+(i%2?.143:-.098);
  const rad=.227+.037*cos(i*37.485);
  for(let j=0;j<=i%3;j++)pot(wares,u,y-1.15+.087*j,d,rad,i%3?tint(earthTone(i),.74):glaze,1)
 }
 function earthTone(i){return mix(brick,ink(0xe5a674,0x975450),.31+.36*sin(i*6.89))}
 function arrive(n,t,t0,x,z,y=h,scale=.96){
  const land=s.reduced?1:ease(0,.548,t-t0);
  if(!(n.active=land>.004))return;
  n.setPosition(x,y+.73*(1-land),z+.349*sin(PI*land));const r=scale*(.256+.744*land);
  n.setScale(r,r,r);n.setRotationFromEuler(0,-31.541*(1-land),0);
 }
 const h=y+.014;
 const line=(g,x,y,z,w,depth,shade)=>{g.box(x,y,z,w+.029,.162,depth+.036,shade);g.box(x,y+.061,z,w+.024,.036,depth+.044,wood)};
 if(k<3){
  for(let i=0;i<3;i++){
   const u=x+(i-1)*1.087,d=z+.127*sin(i*3.7);
   if(k)cool.fade(u,y+.017,d,.615,.31,inside,.43);
   if(k===0){
    const jug=part('朱砂壶 · '+i,false,(n,t)=>{
     if(i>=s.fired){n.active=false;return}
     arrive(n,t,s.cupAt[i],u,d,h+.036,1.18)
    });
    append(jug,W.gem(0,null,'kilnyard'),0,0,0,1,.32-i*.219,1.32);
    const mark=part('壶底拾影 '+i,true,(n,t)=>{
     mark.opacity=clip(i<s.fired?ease(.318,.525,t-s.cupAt[i]):0)
    });
    mark.opacity=0;mark.fade(u,y+.048,d,.517,.302,inside,.57);
    // Each dry mat has a reed joint and two crossed threads.
    g.turned(u,y+.005,d,[[.455,0,heart,.424],[.457,.024,maple,.425],[.412,.031,0xf5d28a,.385],[0,.033,0xcf964b]],18);
    g.ring(u,y+.041,d,.414,.022,cedar,21,.938)
   }else if(k===1){
    const clean=part('洗坯 · 青釉 '+i,false,(n,t)=>{
     const poured=clip(3*s.washed/max(1,s.slip)-i);
     const a=clip(s.reduced?poured:poured*(.771+.229*ease(0,.435,t-s.dropAt)));
     n.active=a>.005;
     if(n.active){
      n.setScale(1,max(.002,a),1);
      n.setPosition(u,h+.631*(1-a),d)
     }
    });
    pot(wares,u,h,d,.439,earthTone(i),1,.701);
    // A collar unrolls down the biscuit rim in order of cleaning.
    clean.patch(26,8,(a,b)=>{
     const r=.463-.192*pow(1-b,1.923);
     return [r*cos(a*T),b*.501+.109,r*sin(a*T),mix(tint(glaze,.628+.51*b-.175*cos(a*T)),paper,.235*ease(.74,.963,b))]
    })
   }else{
    const kiln=part('火种 · '+i,true,(n,t)=>{
     const a=i<s.burning?ease(0,.396,t-s.litAt[i]):0;
     n.setPosition(u,h+.126,d);
     kiln.opacity=a*(.894+(s.reduced?0:.087*cos(t*7+i)))
    });
    kiln.opacity=.01;pot(wares,u,h,d,.428,ink(0x448277,0x47716c),1,.355);
    kiln.fade(0,.197,0,.349,.34,0xffd268,.98);
    haze(kiln,0,.393,.063,.391,.624,0xffb145,.92);
    kiln.ball(0,.282,0,.101,.228,.106,0xffef8c,10,6)
   }
  }
 }else{
  // Open crate. The raised slats surround the two bowls but never cover
  // their opening. The right-hand side stays free for the pierced lamp.
  const u=x-.554;
  g.box(u,y+.076,z,2.161,.142,1.062,cedar);
  // Two straw nests inside the crate, clear when it is still empty.
  for(let n=0;n<4;n++)g.box(u,y+.15,z-.347+n*.231,1.994,.016,.216,tint(cedar,.912+.078*sin(n*2.38)));
  for(let a of [-1,1]){
   line(g,u+a*1.026,y+.19,z,.031,1.048,cedar);
   line(g,u,y+.19,z+a*.491,2.04,.046,cedar)
  }
  for(let i=0;i<2;i++){
   const v=u+(i-.5)*.97;
   cool.fade(v,y+.162,z,.472,.427,heart,.78);
   hoop(g,v,y+.169,z,.298,.035,tint(maple,.79),23);
   hoop(g,v,y+.165,z,.362,.018,cedar,23);
   const bowl=part('入匣 · '+i,false,(n,t)=>{
    if(i>=s.delivered){n.active=false;return}
    arrive(n,t,s.doneAt[i],v,z,y+.161,1)
   });
   pot(bowl,0,0,0,.453,paper,1,.647);
   hoop(bowl,0,.487,0,.442,.025,0x416783,22);
   hoop(bowl,0,.181,0,.243,.018,0x35648d,22)
  }
  pierce(o,wares,cool,x+1.166,h,z)
 }
 W.brushSurface(g,'plank',.904);
}
function pierce(o,g,cool,x,y,z){
 const {k,ink,part,s,brick,heart,maple,night}=o;
 const c=ink(0xce6943,0xcd6347);
 cool.fade(x,y+.002,z,.619,.539,heart,.74);
 const center=part('陶灯 · 星孔',true,(n,t)=>{
  const f=k===4&&s.delivered===2?
   (s.reduced?1:.68+.31*ease(.03,1.037,t-s.doneAt[1])):.106;
  center.opacity=clip(f+(!s.reduced?.033*sin(6*t):0));n.setPosition(x,y,z)
 });
 center.opacity=.156;
 W.lanternCore(center);
 W.lantern(g,x,y,z,c,heart,maple,center);
 // A reflection can reach the outside of only the nearer bowl.
 // Follow its own foot so the light cannot hang in an empty nest.
 if(k===4){
  const rim=part('灯旁的瓷光',true,(n,t)=>{
   const u=s.delivered<2?0:s.reduced?1:ease(.44,.61,t-s.doneAt[1]);
   n.active=u>0;if(!n.active)return;
   rim.opacity=clip((s.reduced?.766:.751+.036*cos(4.32*t))*u);
   n.setPosition(x-1.235,y+.147,z)
  });
  rim.opacity=0;
  const wall=[[.63,.165],[.94,.47],[1,.83],[1,.877]];
  rim.patch(30,3,(u,v,i,j)=>{
   const [r,a]=wall[j],q=T*u,l=pow(max(0,cos(q)),2.473);
   return [(.453*r+.004)*cos(q),.647*a,(.453*r+.004)*sin(q),
    tint(mix(0xff9c3a,0xffdf8b,v),1,l*(.518+.361*sin(v*PI)))]
  })
 }
 center.fade(0,.008,0,.953,.676,0xffc45e,.815,24);
 haze(center,0,.647,.51,.738,.83,0xffbb50,.424);
 for(let i=0;i<3;i++){
  const a=PI+(i-1)*.584,d=.72+.034*i;
  center.patch(20,1,(u,v)=>{
   const r=v*(.083+.043*cos(u*5*T));
   return [d*cos(a)+r*cos(T*u),.018,d*sin(a)+r*sin(T*u),tint(0xffde88,1,.91-v*.71)]
  })
 }
}

// A separate timber shelter protects the firing mouth from rain. The
// ceramic tiles follow the slight upward sweep of each rafter at the eave.
function shelter(o){
 const {part,s,k,ink,night,heart,cedar,brick,eaves,lime,earth,paper,glaze,maple}=o;
 const roof=part('黑瓦 · 斜脊'),posts=part('木棚 · 榫梁'),store=part('柴火 · 旧木筐');
 const shade=part('柴棚 · 树影',true),R=random(2371);
 const teal=ink(0x477575,0x3b5261),low=ink(0x264956,0x242b3e),high=ink(0x6a988c,0x4e6c80);
 
 const roofTile=(x,y,z,w,h,d,base,simple=false)=>{
  const edge=(u,v,a=0)=>{
   const f=abs(u),s=f*f;
   return [x+u*w,y-h*f+.154*s*s+.084*cos(PI*2*v)*s+a,z-d*v+.273*s*s]
  };
  const n=simple?12:22;
  for(const side of [-1,1]){
   roof.patch(n,9,(u,v)=>{
    const q=grain(u*17,v*6),stripe=.5-.45*cos(n*PI*u);
    return [...edge(u*side,v),tint(mix(low,base,clip(.71+.132*q+.073*stripe)),(side>0?.916:1.097)+.097*u+.052*v)]
   });
   roof.patch(n,1,(u,v)=>[...edge(side*u,0,-.154*v),mix(cedar,heart,v)]);
   roof.patch(n,1,(u,v)=>[...edge(side*u,1,-.137*v),mix(cedar,heart,v)]);
   roof.patch(8,1,(u,v)=>[...edge(side,u,-.184*v),mix(base,low,v)]);
   const layers=simple?5:11;
   for(let j=0;j<=layers;j++){
    const a=j/layers,va=side*a;
    roof.tube(edge(va,0,.005),edge(va,1,.005),.049,.053,side<0?high:teal,6);
    const p=edge(va,0,.006);roof.ball(...p,.053,.053,.057,low,7,4)
   }
   for(let i=0;i<8;i++){
    const u=i/8,v=(i+1)/8;
    for(const l of [0,.43,.92])posts.tube(edge(side*u,l,-.192),edge(side*v,l,-.192),.091,.099,side>0?heart:cedar,7);
    if(!simple)posts.tube(edge(side*u,.033,-.108),edge(side*v,.033,-.108),.029,.028,maple,6)
   }
  }
  const p=edge(0,0,.116);
  roof.tube(p,edge(0,1,.116),.134,.149,base,12);
  roof.ball(...p,.136,.135,.156,high,12,6);roof.ball(p[0],p[1],p[2]+.124,.077,.083,.063,low,9,6)
 };
 const X=OX,Z=OZ+.262;
 roofTile(X,4.237,Z,4.64,1.991,5.413,teal);
 roofTile(OX+1.34,5.931,OZ-4.324,3.74,1.721,4.851,tint(teal,.938),true);
 roofTile(OX+2.93,7.437,OZ-8.65,3.55,1.754,4.391,low,true);
 // Both upper lean-tos have a tie beam and two knees resting on the
 // barrel vault. The purlins sit in saddles on the masonry shoulders.
 for(const [cx,cz,apex,span,h,run,cy,r] of [
  [OX+1.34,OZ-4.324,5.931,3.74,1.721,4.851,1.878,3.057],
  [OX+2.93,OZ-8.65,7.437,3.55,1.754,4.391,3.472,2.801]]){
  const half=r*.864,rise=cy+sqrt(r*r-half*half),level=apex-h*half/span-.226;
  for(const m of [-1,1]){
   const xx=cx+half*m;
   posts.box(xx,level,cz-.5*run,.211,.217,run+.151,cedar);
   for(const z of [cz-.026,cz-.833*run]){
    posts.box(xx,.5*(level+rise)-.06,z,.173,level-rise+.219,.27,heart);
    posts.box(xx,rise+.059,z,.236,.28,.38,ink(0x976c50,0x654143));
    posts.tube([xx,.5*(rise+level),z],[xx+m*.687,level-.12,z],.066,.067,cedar)
   }
  }
  posts.box(cx,cy+r+.116,cz+.015,3.732,.157,.172,cedar);
  posts.box(cx,(apex+cy+r-.093)*.5,cz+.012,.196,apex-cy-r-.031,.201,heart);
  for(let m of [-1,1])posts.tube([cx+.948*m,cy+r+.122,cz+.04],[cx,apex-.259,cz+.04],.057,.059,cedar)
 }
 for(const side of [-1,1]){
  const x=X+3.899*side;
  for(let i=0;i<2;i++){
   const z=Z+.068-i*4.42;
   posts.box(x,.118,z,.217,5.554,.268,cedar);
   posts.box(x,2.034,z,.34,.067,.32,maple);
   posts.box(x,2.157,z,.349,.21,.381,heart);
   posts.box(x,1.946,z,.283,.078,.261,heart);
   posts.box(x,-2.252,z,.543,.923,.468,ink(0x807466,0x524048));
   posts.box(x,-1.793,z,.496,.073,.451,ink(0xbfb396,0x6c5b61));
   posts.tube([x,1.347,z],[x-.897*side,2.829,z],.092,.086,cedar,6)
  }
  posts.box(x,2.316,Z-2.191,.292,.234,5.821,cedar);
  posts.box(x,2.322,Z+.741,.276,.208,.065,maple);
  posts.box(x,2.334,Z+.788,.083,.079,.063,heart);
  // The front corners hold split pine. Cut ends vary in depth.
  for(let layer=0;layer<5;layer++){
   for(let i=0;i<5-layer;i++){
    const a=X+side*(2.236+.263*i+.142*layer),h=-1.163+.221*layer;
    const z=OZ+1.171+R()*.278,r=.121+.016*R();
    store.tube([a,h,z],[a,h+.21*R(),z-1.251],r,r*1.06,tint(heart,1.186+.186*R()),7);
    store.ball(a,h,z,r,r,.037,cedar,7,3);
    store.ball(a,h,z+.026,r*.816,r*.817,.027,tint(maple,.807+.187*R()),8,4)
   }
  }
  shade.fade(x,Y+.023,Z+.392,.844,.882,0x47282f,.57);
 }
 // A shaded wooden lintel above the keystone. Its braces stop short
 // of the flue rather than crossing through the opening.
 posts.box(X,2.336,Z+.199,7.946,.257,.249,heart);
 posts.box(X,2.473,Z+.214,8.173,.067,.287,cedar);
 for(const side of [-1,1]){
  posts.tube([X+side*1.317,2.401,Z+.211],[X,3.479,Z+.164],.064,.068,cedar);
  for(const dx of [.411,.839,1.76,2.56]){
   const a=dx/4.64;
   const top=dx<1.3?3.479-1.078*dx/1.317:4.237-1.991*a+.154*a**4+.084*a*a-.187;
   const u=dx<1.3?Z+.183:Z+.018;
   posts.box(X+side*dx,(2.462+top)*.5,u,.089,top-2.462,dx<1.3?.102:.204,cedar)
  }
 }
 posts.box(X,3.242,Z+.119,.19,1.605,.183,heart);
 // Workshop to the west, open drying bays looking out toward the water.
 const build=(x,y,z,w,h,d,paint,colour)=>{
  posts.box(x,y+h*.468,z,w,h*1.066,d,paint);
  posts.box(x,y-1.651,z,w+.106,3.37,d+.09,ink(0x786958,0x352839));
  posts.box(x,y+.083,z,w+.348,.395,d+.249,ink(0x877669,0x473b48));
  posts.box(x,y+h-.06,z,w+.067,.24,d+.161,heart);
  posts.patch(2,1,(u,v)=>[x+w*(u-.5),y+h+.366*w*(1-abs(2*u-1))*v,z+d*.499,mix(heart,paint,.31*v)]);
  roofTile(x,y+h+.349*w,z+d*.5+.45,w*.627,w*.402,d+1.013,colour,true);
  const front=z+d*.5+.089;
  for(let i=0;i<4;i++){
   const u=x+(i-1.5)*w*.246;
   posts.box(u,y+h*.523,front,.816*w*.25,h*.506,.198,low);
   for(let j=0;j<3;j++)posts.box(u+(j-1)*w*.059,y+h*.502,front+.109,w*.043,h*.429,.024,
    ink(tint(0x658480,.71+.137*R()),tint(0xffca70,.794+.258*R())));
   posts.box(u,y+h*.512,front+.139,w*.207,.091,.043,heart);
   posts.box(u,y+h*.261,front+.131,w*.221,.125,.183,cedar)
  }
  for(let i=0;i<5;i++)posts.box(x+w*(i/4-.5),y+h*.5,front,.13,h,.157,cedar)
 };
 build(-6.32,-2.71,-12.75,4.73,4.216,5.093,ink(0xffe6b4,0x8b7869),ink(0x506774,0x293f4d));
 build(7.92,-1.153,-12.477,4.572,4.037,5.563,ink(0xf0c195,0xa37360),teal);
 for(let i=0;i<5;i++){
  const x=-8.274+R()*2.188,y=-2.466-.126*R(),z=-8.451+3.32*R();
  pot(store,x,y,z,.331+.347*R(),[glaze,brick,earth,teal,paper][i],0,.832)
 }
 W.brushSurface(posts,'plank',.729)
}

// A single summer tree frames the village. Foliage is layered on actual
// branches. Keep the near half of the wheel clear even during a free orbit.
function courtyard(o){
 const {part,ink,s,night,heart,cedar,glaze,brick,paper,eaves,maple}=o;
 const stem=part('梧桐 · 枝干'),leaf=part('梧桐 · 风里的树荫'),shade=part('檐下 · 地影',true);
 const lo=ink(0x224c46,0x172839),mid=ink(0x458464,0x245058),sun=ink(0xbcd552,0x699176);
 const R=random(3519),dark=ink(0x442336,0x1f192c);
 function cluster(x,y,z,r,t=0){
  const body=(a,b,d)=>mix(lo,mid,clip(.395+.487*b-.416*a+.122*d));
  leaf.ball(x,y,z,r,r*.642,r*.827,(a,b,d)=>mix(body(a,b,d),sun,.579*clip(b-.382*a+.17*t)),10,7);
  for(let j=0;j<9;j++){
   const q=j*2.399,x1=cos(q),z1=sin(q),w=(.268+.374*R())*r,h=(.54*R()-.166)*r,l=.765*r;
   leaf.ball(x+x1*l,y+h,z+z1*l*.775,w,.669*w,.874*w,(a,b,d)=>
    mix(body(a,b,d),sun,clip(.138+.488*b-.216*a+.077*R()+.243*t+.283*h/r-.089*x1)),8,5)
  }
 }
 function leafTip(g,x,y,z,q,l,w,r,c){
  const a=cos(q),b=sin(q);
  g.patch(6,2,(u,v)=>{
   const side=v*2-1,m=sin(PI*u),t=pow(max(0,m),.641)*(1.153-.248*u);
   const dx=side*w*t+.087*w*sin(T*u);
   const h=y+u*r+.226*l*m+.162*w*t*(1-abs(side))+.035*w*side*m;
   const col=tint(c,.693+.303*u+.081*m-.048*side);
   return [x+a*l*u-b*dx,h,z+b*l*u+a*dx,col]
  })
 }
 const trunk=[[-5.437,-2.88,-7.387,.456],[-5.327,.676,-7.38,.359],[-5.616,2.731,-7.39,.268],[-5.243,4.312,-7.349,.201],[-5.266,6.206,-7.139,.132],[-4.776,7.12,-7.086,.086]];
 for(let j=1;j<trunk.length;j++)stem.tube(trunk[j-1],trunk[j],trunk[j-1][3],trunk[j][3],heart,9);
 for(let i=0;i<5;i++){
  const q=T*i/5,a=cos(q),b=sin(q);
  stem.tube([-5.4,-1.51,-7.376],[-5.405+a*.918,Y-.064,-7.4+b*.877],.246,.087,cedar,7)
 }
 const tops=[[-6.027,5.154,-6.266,1.817,2],[-5.093,6.251,-7.44,1.89,3],[-3.134,5.64,-7.7,1.331,3],
  [-3.584,7.696,-6.66,1.947,4],[-5.4,8.877,-7.539,2.264,4],[-2.067,8.616,-6.524,1.429,5]];
 // Only the outer leaf clusters flutter. The tree's shadow remains
 // registered to its root and the supporting trunk does not slide.
 const wisps=part('树梢',false,(n,t)=>{
  n.setPosition(-5.246,4.29,-7.334);
  if(!s.reduced)n.setRotationFromEuler(.346*cos(t*1.081),.524*sin(t*1.746),.734*cos(1.246*t)+.396*sin(3.615*t))
 });
 for(let i=0;i<tops.length;i++){
  const [x,y,z,r,k]=tops[i],p=trunk[k],q=[.45*p[0]+.55*x,y-1.089,.5*p[2]+.5*z];
  stem.tube(p,q,.116,.091,heart,7);
  stem.tube(q,[x,y,z],.112,.053,cedar,7);
  cluster(x,y,z,r,i/6);
  for(let j=0;j<61;j++){
   const a=R()*T,d=1.092*R()*r,t=R()*2.412-.672;
   const h=.376*cos(.644*j)-.474*(d/r)+.263;
   const u=x+cos(a)*d,v=z+sin(a)*d+.343;
   leafTip(wisps,u+5.246,y-4.29+h*r,v+7.334,t,.221+.253*R(),.074+.066*R(),-.167+.253*R(),
    mix(mid,sun,.32+.438*R()+.115*sin(j*42.328)))
  }
 }
 for(const [x,z,r]of [[-7.53,-4.23,1.32],[6.03,-7.629,.891],[5.9,-6.95,1.188],[-6.547,3.762,.917],
  [-4.199,6.172,.716],[4.081,6.369,.915],[5.928,4.546,1.06],[-4.196,-8.876,.693]]){
  cluster(x,hill(x,z)+r*.307,z,r,-.462)
 }
 // Shade from the pergola and a few sun-flecks on the tamped earth.
 shade.fade(-4.365,Y+.029,-4.64,5.203,4.362,dark,.37,22);
 shade.fade(4.501,Y+.036,-5.421,3.86,4.552,dark,.339,20);
 for(const x of [-3.455,3.455])for(const z of [-3.457,3.457]){
  shade.fade(x,Y+.042,z,.638,.763,dark,.562,12)
 }
 for(let i=0;i<112;i++){
  const x=R()*11-5.5,z=-5.689+R()*14;
  if(hypot(x,z)<4.73||abs(x)<1.673)continue;
  const d=.35+.418*R();
  shade.fade(x,hill(x,z)+.04,z,d*1.387,d*.687,dark,.088+.157*R(),9)
 }
 const bush=part('石钵 · 白花'),clay=ink(0xbb7252,0x925047);
 for(const [x,z,r]of [[-4.149,-5.42,.474],[4.171,-5.639,.466],[4.213,-6.24,.331],[-3.211,6.982,.419],[3.151,7.132,.427]]){
  const h=hill(x,z);
  bush.turned(x,h-.136,z,[[r*.61,0,heart],[r*.684,.17,clay],[r*.93,r*1.424,clay],[r,r*1.463,maple],[r,r*1.597,brick],
   [r*.883,r*1.608,clay],[r*.769,r*1.346,heart],[0,r*1.343,heart]],16);
  const y=h+r*1.253;
  for(let j=0;j<27;j++){
   const a=j*2.399963,b=R()*r;
   leafTip(bush,x,y,z,a,.329+.661*r+.427*b,.12+.112*R(),.712*r-.581*b,mix(mid,sun,.246+R()*.427))
  }
  for(let j=0;j<7;j++){
   const a=j*2.4,d=r*(.337+.526*R()),u=x+d*cos(a),v=z+d*sin(a),f=y+.189+r*(1.102-.692*R());
   bush.tube([x,y,z],[u,f,v],.023,.019,mid,4);
   for(let i=0;i<5;i++){
    const q=T*i/5;
    bush.ball(u+.063*cos(q),f+.039*sin(q),v+.056*sin(q),.073,.063,.066,paper,5,3)
   }
   bush.ball(u,f+.064,v+.053,.048,.052,.052,0xffad38,6,4)
  }
  shade.fade(x,h+.043,z,.989,.862,dark,.619,12)
 }
 // Split indigo noren hung on two real hooks at the drying room.
 const X=-5.624,Y0=1.159,Z=-9.853;
 stem.tube([X-1.841,Y0,Z],[X+1.839,Y0,Z],.047,.046,cedar,8);
 for(const a of [-1,1])stem.tube([X+a*1.294,Y0+.418,Z-.306],[X+a*1.294,Y0,Z],.028,.026,heart,7);
 const cloth=part('窑场 · 布帘',false,(n,t)=>{
  n.setPosition(X,Y0,Z);
  n.setRotationFromEuler(s.reduced?-5.1:-7+3.381*cos(t*1.624)+.768*sin(3.24*t),0,0)
 });
 const blue=ink(0x386374,0x284659);
 for(let j=0;j<3;j++){
  const px=(j-1)*1.068;
  const pt=(u,v,d=0)=>[px+u*1.021+.031*v*v*sin(7*u),-1.302*v-.034*cos(6*u)*v+.043,
   .071*cos(9*u+.211*j)+.048*sin(11*u+v)+.071*v*v+d];
  cloth.patch(13,7,(u,v)=>[...pt(u-.5,v),tint(blue,.836+.243*v+.113*sin(7*u))]);
  cloth.patch(13,1,(u,v)=>[...pt(u-.5,.892+.051*v,.013),ink(0xe9dbb4,0xb1a28b)]);
  if(j===2){
   cloth.patch(14,5,(u,v)=>{
    const a=u*PI,r=.318*(1-v);
    return [...pt(r*cos(a),.385+.219*r*sin(a)*3,.017),paper]
   });
   cloth.patch(11,1,(u,v)=>[...pt(.515*(u-.5),.32+.036*v,.017),paper])
  }
 }
 W.brushSurface(stem,'plank',.867);
 W.brushSurface(leaf,'leaves',.417);
}
W.locations.kilnyard=stage=>{
 const o=scene(stage);
 mechanics(o);throwing(o);miniature(o);foreshore(o);climbing(o);shelves(o);shelter(o);courtyard(o);
 return {parts:o.list.filter(g=>g.indices.length),summer:o.s,
  cells:Array.from({length:49},(_,i)=>[i%7-3,0,floor(i/7)-3]),
  sky:o.ink(0x318fc7,0x19335b),fog:o.ink(0xa3dede,0x79627c),skySlope:3.3,
  sunTint:o.ink(0xffecb4,0xffb478),pitch:10.89,aim:-5.26,yaw:13.24,distance:21.57,playPitch:76.6,
  scenicFov:q=>50+.061*q};
};
})(window.WindSpace);
