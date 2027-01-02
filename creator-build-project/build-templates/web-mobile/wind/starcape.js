/* 海上观星台 · summer night on an island below Cygnus.
 * One camera and a mirrored half-resolution sea. Geometry only. */
(function(W){
'use strict';
const {PI,abs,sin,cos,hypot,atan2,sqrt,pow,exp,min,max,floor,round}=Math,T=2*PI;
const {Shape,random,clip,tint,smooth,mix}=W;
const SEA=-2.27,AX=1.49,AZ=-14.73,FLOOR=-1.43;
const ROCK=[AX,AZ,4.196,3.884],LUNA=[-19,6.65,-60,2.54],SCOPE=[2.63,.605,-5.85];
const fade=(a,b,x)=>smooth((x-a)/(b-a)),blend=(a,b,t)=>a+(b-a)*t;
function work(stage){
 const k=clip((stage?.ordinal|0)-1,0,4),night=[.327,.542,.711,.838,.994][k],parts=[];
 const s={k,night,cape:true,reduced:false,sea:SEA};
 const ink=(c,n)=>mix(c,n,night);
 const part=(name,transparent=false,animate)=>{
  const g=new Shape();g.name=name;g.transparent=transparent;
  if(animate)g.animate=animate;
  parts.push(g);return g
 };
 return {s,k,night,parts,ink,part,ivory:ink(0xfce9c5,0xdce5ea),limestone:ink(0xb58171,0x707591),
  ochre:ink(0xeeae63,0xde9057),wood:ink(0x956041,0x66473f),dark:ink(0x4f3138,0x25213c),
  aqua:ink(0x4e9696,0x3c7989),brass:ink(0xf9be69,0xf7b45b),slate:ink(0x38485f,0x262d50),
  deep:ink(0x352944,0x13192e),teal:ink(0x244963,0x273659),cream:0xffda91,
  rock:ink(0x837172,0x414969),sky:ink(0x5682c6,0x101e49),fog:ink(0xfcc188,0x405985)}
}
function veil(g,x,y,z,w,h,c,a,n=23){
 g.patch(n,7,(u,v)=>[x+w*v*cos(u*T),y+h*v*sin(u*T),z,tint(c,1,a*pow(1-smooth(v),2.32))])
}
function ring(g,x,y,z,r,h,c,n=39){
 g.patch(n,6,(u,v)=>{
  const a=u*T,b=v*T,d=r+h*cos(b);
  return [x+d*cos(a),y+h*sin(b),z+d*sin(a),tint(c,.947-.172*cos(a)+.135*sin(b)-.113*sin(a))]
 })
}
function flare(g,x,y,z,r,p,a=1){
 g.patch(24,2,(u,v)=>{
  const q=u*T,d=r*v*(.203+.797*pow(.5+.5*cos(4*q),3.28));
  return [x+d*cos(q),y+d*sin(q)*1.28,z,tint(p,1,a)]
 })
}
function axis(g,p,q,r,c,n=9){g.tube(p,q,r,r,c,n)}
function lay(g,src,x,y,z,h=1,a=0){
 const m=g.positions.length/3,u=cos(a),v=sin(a),p=src.positions;
 for(let i=0;i<p.length;i+=3)g.positions.push(x+h*(u*p[i]+v*p[i+2]),y+h*p[i+1],z+h*(u*p[i+2]-v*p[i]));
 for(const b of src.colors)g.colors.push(b);
 for(const t of src.indices)g.indices.push(t+m)
}
function heights(x,z){
 const a=atan2(z-AZ,x-AX);
 return hypot((x-AX)/ROCK[2],(z-AZ)/ROCK[3])-.037*cos(5*a)-.023*sin(9*a)
}

// Seamless, compact normal detail generated from a finite family of
// deep-water waves. Reuse data across visits, release the GPU texture.
let spray;
function crests(){
 const size=96,R=random(25753),N=26;
 const dirs=Array.from({length:N},(_,j)=>{
  const a=R()*2.031-.566,r=3+R()*32;
  return [round(r*cos(a)),round(r*sin(a)),T*R(),.52+.433*R()]
 });
 const data=new Uint8Array(4*size*size);
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  let x=0,z=0,h=0;
  for(const [a,b,c,r] of dirs){
   const w=T*(a*i+b*j)/size+c,l=r*cos(w);
   x+=l*a;z+=l*b;h+=r*sin(w)
  }
  const k=(i+j*size)*4;
  data[k]=floor(255*clip(.5+x*.00496));data[k+1]=floor(255*clip(.5+z*.00517));
  data[k+2]=floor(255*clip(.5+h*.081));data[k+3]=255
 }
 return data
}
W.capeWater=(cc,own,art,reduced)=>{
 if(!cc.EffectAsset||!cc.Texture2D)return null; // pinhole projection harness has no GPU
 let fx=cc.EffectAsset.get('qf-moonwake');
 if(!fx){
  const def=W.moonwakeEffect();
  fx=new cc.EffectAsset(def.name);Object.assign(fx,{techniques:def.techniques,shaders:def.shaders});fx.onLoaded()
 }
 const s=art.summer,water=own(new cc.Material());
 water.initialize({effectAsset:fx});
 const tex=own(new cc.Texture2D());
 tex.reset({width:96,height:96,format:cc.Texture2D.PixelFormat.RGBA8888});
 tex.setFilters(cc.Texture2D.Filter.LINEAR,cc.Texture2D.Filter.LINEAR);
 tex.setMipFilter(cc.Texture2D.Filter.NONE);
 tex.setWrapMode(cc.Texture2D.WrapMode.REPEAT,cc.Texture2D.WrapMode.REPEAT);
 tex.uploadData(spray||(spray=crests()));
 water.setProperty('swellMap',tex);
 const shore=s.openSea;
 if(shore?.bend)water.setProperty('riverShift',new cc.Vec4(...shore.bend));
 const leaves=s.elephantbend&&!reduced?new cc.Vec4():null;
 const height=shore?s.sea:SEA,light=shore?s.sun:s.night;
 water.setProperty('disk',new cc.Vec4(...(shore?shore.sun:LUNA)));
 const bank=new cc.Vec4(...(shore?shore.bank:ROCK));
 water.setProperty('island',bank);
 const tide=new cc.Vec4(0,s.riverLight??light,.2,height),echo=new cc.Vec4(0,0,-10,0);
 let last=-2,prev=-3,ringTime=-1;
 function frame(n,time,v){
  const phase=reduced?0:s.disturbance?.phase||0;
  const t=reduced?0:time+phase,f=sin((v.viewPitch??14.54)*PI/180);
  const wash=s.riverLight??light;
  if(t!==last||f!==prev||wash!==tide.y){
   tide.set(t,wash,f,height);last=t;prev=f;water.setProperty('tide',tide)
  }
  if(s.packet){
   const hull=s.shipFrame(time);
   if(bank.x!==hull.x||bank.y!==hull.z||bank.z!==-.5-s.engine||bank.w!==-3-s.paddleAngle){
    bank.set(hull.x,hull.z,-.5-s.engine,-3-s.paddleAngle);water.setProperty('island',bank)
   }
  }
  // One transient uniform for the pair. The tide and the board's
  // independent contact ring keep their own clock and origin.
  if(leaves){
   const b=s.skiff,strength=b?.wash||0;
   if(strength||leaves.w){
    if(strength)leaves.set(b.X,b.Z,b.heading,strength);
    else leaves.set(0,0,0,0);
    water.setProperty('twinHull',leaves)
   }
  }
  const ring=s.disturbance;
  if(ringTime!==ring.t+phase){
   ringTime=ring.t+phase;echo.set(ring.x,ring.z,ringTime,reduced?0:.919);
   water.setProperty('echo',echo)
  }
 }
 return {water,frame}
};
function water(o){
 const g=o.part('观测台 · 月潮');
 // Near the tower the patch is denser. The horizon remains a single
 // connected grid with no junction between the ocean and its reflection.
 const spread=(v,r)=>{const a=2*v-1;return (18+(r-18)*a*a)*a};
 g.patch(110,110,(u,v)=>[spread(u,82),SEA,spread(v,86)-11,0xffffff]);
 g.cove='water'
}

function sky(o){
 const {k,night,part,s,ink,sky,fog,ivory,cream,aqua,deep}=o;
 const R=random(7089);
 const g=part('星空 · 海上的弦月'),glow=part('晕光 · 清辉',true);
 g.celestial=true;
 const [x,y,z,r]=LUNA;
 const crescent=ink(0xffe4ac,0xfff5d9);
 // A softly modelled lunar limb, a warm rim and a single halo. The
 // light travels from this world-space point also used by Moonwake.
 g.ball(x,y,z,r,r,r,(a,b,c)=>{
  const phase=a*.3+.41*b+.847*c;
  return mix(ink(0xf6a66b,0x92bbdd),crescent,clip(.642+.351*phase))
 },42,28);
 veil(glow,x,y,z+.64,r*4.95,r*4.93,ink(0xffbf72,0x85c9ff),.378,38);
 veil(glow,x,y,z+.773,r*2.21,r*2.216,ink(0xffc786,0xfff9ce),.428,32);
 // Two sparse banks of stars around the darker gap of the Milky Way.
 // They lie on a sphere concentric with the sky, not on a plane.
 for(let j=0;j<648;j++){
  const a=R()*T,b=.071+R()*1.38,q=.019+.099*pow(R(),3.2);
  const X=63*cos(b)*sin(a),Y=63*sin(b),Z=-63*cos(b)*cos(a);
  if(hypot(X-x,Y-y,Z-z)<4.78)continue;
  const colour=mix(sky,ink(0xffe1b4,0xfffbf1),(.169+.482*night)*(.328+.751*R())+.186*(q/.118));
  g.ball(X,Y,Z,q,q,q,colour,4,2)
 }
 for(let l=0;l<3;l++){
  const v=part('星辉 · '+l,true,(n,t)=>{
   const f=s.reduced?0:t;
   v.opacity=(.576+.273*sin(1.461*f+l*2.327))*(.544+.548*night)
  });v.opacity=.75;
  for(let j=0;j<54;j++){
   const X=-41+R()*74,Y=5+R()*31,Z=-60+R()*6,q=.041+.134*pow(R(),2.818);
   if(hypot(X-x,Y-y)<5.351)continue;
   flare(v,X,Y,Z,q*1.873,j%2?0xc5dffc:0xffeaab);
   if(q>.126)veil(v,X,Y,Z,.741,.671,0xcde8ff,.576,10)
  }
 }
 // Folded ridgelines. The gap to the left is kept low for moonrise.
 const mountains=part('海岬 · 远山');
 const range=(a,j,v)=>{
  const radius=j?43:54,X=sin(a),Z=-cos(a);
  const q=cos(6*a+j)+.493*sin(21*a+1.618*j)+.191*sin(46*a+.6);
  const opening=1-fade(.09,.578,hypot(X+.252,Z+.962));
  const top=SEA+(1.85+2.31*q+(j?1.24:2.566))*(1-.735*opening)-2.619*opening;
  const h=blend(-3.396,top,pow(sin(PI*v),.89)),r=radius+v*6.481-.89*q;
  const mist=ink(0xcca392,0x53688e);
  return [r*X,h,r*Z,mix(j?ink(0x60577b,0x1f3153):ink(0x98828e,0x3d4c77),mist,
   .08+.21*sin(PI*v)+.061*q+.065*sin(19*a+v*.41))]
 };
 for(let j=0;j<2;j++)mountains.patch(192,11,(u,v)=>range(T*u,j,v));
 // Orange windows always belong to the sea-facing side of an actual
 // house. Use vertices of the near headland to ground each foundation.
 for(let i=0;i<192;i+=3){
  if(R()<.52)continue;
  const a=T*i/192,b=sin(a),d=-cos(a);
  if(b<-.03&&b>-.61&&d<0)continue;
  const [x,h,z]=range(a,1,2/11);
  if(h<SEA+.056||h>SEA+1.782)continue;
  const w=.47+.44*R(),Y=h+.228;
  mountains.box(x,h-.241,z,w+.334,.59,.933,ink(0x875a57,0x323859),-a);
  mountains.box(x,Y,z,w,.484,.719,ink(0xc58054,0x575b76),-a);
  mountains.box(x,Y+.284,z,w+.142,.144,.864,ink(0x725367,0x242943),-a);
  mountains.ball(x-b*.369,Y,z-d*.369,.13,.154,.132,0xffce81,7,4);
  veil(glow,x-b*.408,Y,z-d*.408,.678,.534,0xffbe62,.37,10)
 }
}
// In the open view the water is a receiver. Intersect the sea itself;
// the chart, lamps, gangway, tower and its apron occlude a tap.
function wave(ray,s,t,trail){
 if(trail||s.exitAt>=0||s.reduced||s.held||t-s.disturbance.t<.192)return false;
 const {o,d}=ray;
 if(d.y>=-.045)return false;
 let u=(SEA-o.y)/d.y,x=o.x+u*d.x,z=o.z+u*d.z;
 if(u<=0||x*x+z*z>1156)return false;
 // Refine the hit on the moving surface, with the same three waves as
 // the vertex program. The first far crests are below the touch limit.
 for(let j=0;j<3;j++){
  const h=(.047*sin(.387*x+1.69*z-.994*t)+.023*sin(-.898*x+1.479*z-.774*t)
   +.009*sin(1.718*x+2.81*z+.874*t))*(1-fade(18,42,hypot(x-AX,z-AZ)));
  u=(SEA+h-o.y)/d.y;x=o.x+u*d.x;z=o.z+u*d.z
 }
 if(heights(x,z)<1.372)return false;
 const at=h=>{const q=(h-o.y)/d.y;return [o.x+d.x*q,o.z+d.z*q]};
 const [X,Z]=at(FLOOR);
 if(abs(X)<6.082&&abs(Z)<6.987||abs(x)<6.082&&abs(z)<6.987)return false;
 const [p,q]=at(.29);
 if(abs(p)<4.51&&abs(q)<4.31)return false;
 for(let i=0;i<=15;i++){
  const [a,b]=at(SEA+i*.686);
  if(b< -6.547&&b> -12.49&&abs(a-.39+.152*(b+6.961))<1.173&&i<5)return false;
  if(heights(a,b)<(i<3?1.251:i<=11?.847:.723))return false;
  if(i<6&&hypot(abs(a)-2.633,b+5.85)<1.181)return false
 }
 s.disturbance.x=x;s.disturbance.z=z;s.disturbance.t=t;
 return true
}

// The linen is pinned at its four edges. The warp and weft stretch
// toward the actual moving token; no old path is embossed into cloth.
function linen(s){
 let x=-10,z=-10,dx=0,dz=0,release=-20;
 return {held:false,stamp:0,updates:0,indent:0,bank:0,
  clear(){this.held=false;x=z=-10;dx=dz=0;release=-20;this.stamp++},
  press(u,v){
   if(!Number.isFinite(u+v)||max(abs(u),abs(v))>3.64)return;
   if(this.held){
    dx=clip(.46*dx+.54*(u-x),-.26,.26);dz=clip(.46*dz+.54*(v-z),-.26,.26)
   }else dx=dz=0;
   x=u;z=v;this.held=true;this.stamp++
  },
  lift(t,accept){
   if(!this.held)return;
   if(!accept||s.reduced){this.clear();return}
   this.held=false;release=t;this.stamp++
  },
  changing(t){return !this.held&&t>=release&&t<release+.644},
  write(g,p,c,t){
   p.set(g.positions);c.set(g.colors);
   this.indent=this.bank=0;
   const dt=this.held?0:t-release;
   if(dt>.637||x< -8)return false;
   const settle=(1-fade(.025,.626,dt))*(.89+.11*cos(16.12*dt));
   const spring=s.reduced?0:settle;
   const a=atan2(dz,dx),b=cos(a),d=sin(a),speed=min(1,hypot(dx,dz)*6.61);
   const span=g.step,count=g.count,half=count/2;
   const i0=max(0,floor((x-.91)/span+half)),j0=max(0,floor((z-.91)/span+half));
   const i1=min(count,floor((x+.91)/span+half)),j1=min(count,floor((z+.91)/span+half));
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
    const i3=3*(i+j*(count+1)),k=4*(i+j*(count+1));
    const u=p[i3]-x,v=p[i3+2]-z,r=hypot(u,v);
    if(r>.891)continue;
    const pin=1-fade(3.476,3.784,max(abs(p[i3]),abs(p[i3+2])));
    const front=u*b+v*d,cross=v*b-u*d;
    const fold=sin(25*cross+2.72*front)*exp(-21.44*cross*cross)*fade(.16,.415,-front)*(1-fade(.43,.85,-front));
    const trough=exp(-23.993*r*r),hem=exp(-68*(r-.335)**2);
    const twist=speed*fold*.109;
    const h=pin*(.351*hem-.944*trough+twist);
    const rise=spring*.057*h;
    p[i3+1]+=rise;
    const pull=spring*pin*(1-fade(.212,.859,r));
    p[i3]+=pull*(-.164*u+.221*dx);
    p[i3+2]+=pull*(-.164*v+.221*dz);
    this.indent=max(this.indent,-rise);this.bank=max(this.bank,rise);
    const shade=pin*settle*(.479*h+hem*(.192+.363*u-.17*v)+twist*1.414);
    for(let k0=k;k0<k+3;k0++)c[k0]=clip(c[k0]*(1+shade)+settle*.047*pin*hem)
   }
   return true
  }
 }
}
function motion(o){
 const {s,k}=o;
 s.prints=linen(s);
 W.driveDesk(s,SCOPE,.587,2.479);
 s.splash=(ray,t,trail)=>wave(ray,s,t,trail);
 s.disturbance={x:0,z:0,t:-21};
 s.reset=(v,t)=>{
  s.prints.clear();s.exitAt=-1;s.hitCount=0;s.spin=0;s.angle=.762;s.flash=-11;
  s.disturbance.t=-21;s.held=false;s.released=-10;s.ticked=t;s.lastWhirl=t;s.liftLens=0;s.yawShift=0;
  s.risen=0;s.lit=0;s.dispatched=0;s.dry=0;s.litAt=[-8,-8,-8,-8];s.deliveredAt=[-20,-20];
  s.initial=v.initialGoals??{};s.folded=0;s.hatch=.386;s.turnClock=0;
  s.mapStar=0;s.startGap=s.destination=-1;s.since=-10;s.sight=0
 };
 s.reset({},0);
 s.step=(t,v)=>{
  s.turnStep(t);
  const elapsed=t-s.flash;
  s.sight=fade(0,.106,elapsed)*(1-fade(.324,1.245,elapsed));
  s.turnClock=s.reduced?0:t;
  const g=v?.goals,initial=s.initial;
  if(g){
   const lit=clip((initial.beacons||0)-(g.beacons||0),0,4);
   for(let i=s.lit;i<lit;i++)s.litAt[i]=t;
   const sent=clip((initial.deliveries||0)-(g.deliveries||0),0,2);
   for(let i=s.dispatched;i<sent;i++)s.deliveredAt[i]=t;
   s.dispatched=sent;s.lit=lit;
   s.dry=initial.moss?clip(1-(g.moss||0)/initial.moss):0;
   s.folded=initial.type1?clip(1-(g.type1||0)/initial.type1):0
  }
  const out=s.exitAt>=0?fade(0,1.476,t-s.exitAt):0;
  const sent=i=>s.dispatched>i?(s.reduced?1:fade(0,.807,t-s.deliveredAt[i])):0;
  const p=[.45+.157*s.folded,.39+.213*s.dry,.32+.102*s.lit,.57+.289*sent(0),.085+.237*sent(0)+.216*sent(1)][k];
  if(p!==s.destination&&k<=2){
   s.startGap=s.destination<0?p:s.hatch;s.since=t;s.destination=p
  }
  const gap=k>=3||s.reduced?p:blend(s.startGap,p,fade(0,.403,t-s.since));
  s.hatch=blend(gap,k===4?1:.71,out);
  s.mapStar=out;
  s.yawShift=s.reduced?0:.374*(sin(s.angle)-sin(.762))
 };
 s.begin=t=>{s.exitAt=t;s.prints.clear();s.held=false;s.spin=0;return k===4?4140:3070};
 s.follow=view=>{
  const {aim,pitch,distance,yaw}=view;
  return u=>{
   const v=fade(.014,.443,u)*(1-fade(.716,.999,u));
   // These are points at celestial distance. Track between them and
   // the turning telescope rather than circling behind the headland.
   const stars=k>=2,sail=fade(.19,.72,u);
   view.yaw=yaw+v*(stars?2.349+.361*sail:-9.59);
   view.pitch=pitch+v*(stars?-3.615:1.96);
   view.distance=distance-(stars?4.216+1.18*sail:9.396)*v;
   view.aim=blend(aim,stars?-14.466:-12.751,v);
   s.finishX=stars?(1.028+.157*sail)*v:0;
   s.liftLens=(stars?5.301+.418*sail:3.145)*v;
   view.setLens(0)
  }
 }
}

// One cloth panel shares its last row of positions with the hanging
// selvedge. Free ends drop over the edge, warped around the brass pins.
function desk(o){
 const {part,k,ink,night,ivory,brass,wood,ochre,deep,teal,slate,dark,aqua,s}=o;
 const g=part('星幕 · 经纬'),rail=part('海图桌 · 榫架'),border=part('垂落的星图'),shine=part('星图 · 余光',true);
 const N=104,L=3.794;
 const cotton=ink(0x457697,0x365679),inkblue=ink(0x26466a,0x213758),blue=ink(0x479795,0x3a7894);
 g.handwork=true;g.count=N;g.step=2*L/N;g.uvs=[];g.pigment='felt';
 // The great circle is dyed in the yarn. Its imprint deforms with
 // the surface, not an extra mesh passing through the lifted tile.
 const colour=(x,z)=>{
  const r=hypot(x+.197,z-.42),a=atan2(z-.42,x+.197);
  const f=.45+.139*cos(1.657*x-.48*z)+.135*cos(r*2.14+.688*a)+.22*sin(.681*z);
  const shade=.111*sin(x*.368+z*.751)+.41*fade(3.23,3.86,max(abs(x),abs(z)));
  const body=tint(mix(cotton,blue,.12+.261*f),1-shade);
  const arc=exp(-(.018+abs(r-3.034))*20)+.46*exp(-abs(r-2.706)*23);
  const glint=clip(.126*arc+.085*pow(max(0,cos(6*a)),31)*fade(2.54,3.21,r));
  return mix(body,0xcce2dc,glint)
 };
 g.patch(N,N,(u,v)=>{
  const x=L*(2*u-1),z=L*(2*v-1);
  g.uvs.push(x*.405+.062*z,z*.428);
  return [x,0,z,colour(x,z)]
 });
 const chartEdge=(x,b,w)=>[x,-.081*w*w,b*(L+.246*sin(w*1.517))];
 for(const b of [-1,1]){
  border.patch(74,6,(u,v)=>{
   const x=L*(2*u-1);return [...chartEdge(x,b,v),mix(colour(x,b*L),inkblue,smooth(v))]
  });
  const drop=(u,v)=>{
   const x=L*(2*u-1),h=.448+.072*cos(3.845*x)+.222*cos(1.761*x+.556*b)+.049*sin(12.263*x);
   const f=sin(4.341*x+.218*b)*.128+.062*cos(8.241*x);
   return [x+.043*v*cos(2.81*x),-.081-v*h,b*(L+.246+.161*v+v*f)]
  };
  border.patch(71,10,(u,v)=>{
   const [x,y,z]=drop(u,v),f=.533+.143*sin(x*6.594+.64*v)+.156*sin(9.159*x);
   return [x,y,z,mix(inkblue,cotton,f)]
  });
  for(let i of [.67,.81])border.patch(71,1,(u,v)=>{
   const [x,y,z]=drop(u,i+v*.043);return [x,y,z+b*.009,tint(brass,.76+.146*sin(8.951*x))]
  });
  // Makers' marks in the unoccupied margins only.
  for(let i=0;i<39;i++){
   const x=(i-19)*.181,j=i%4===0?.085:.036;
   const p=(u,v)=>[x+u,.013,b*(3.692+v)];
   border.panel(p(-.008,0),p(.008,0),p(.008,-j),p(-.008,-j),0x8cb2b4,brass)
  }
  rail.box(0,-.386,3.243*b,7.538,.412,.218,wood);
  rail.box(0,-.557,3.243*b,7.569,.063,.241,ochre);
  rail.box(b*3.654,-.385,0,.194,.521,7.626,wood);
  for(const a of [-1,1]){
   const x=3.414*a,z=3.406*b;
   rail.turned(x,-1.48,z,[[.244,0,dark],[.257,.146,wood],[.171,.251,ochre],[.162,.834,wood],[.22,.874,brass],
    [.231,.937,wood],[.198,1.34,dark]],11);
   rail.tube([x,-.986,z],[x-.686*a,-.275,z],.069,.078,wood,6);
   shine.fade(x,FLOOR+.008,z,.642,.564,0x1e192d,.482,12)
  }
  // Weighted rulers along the two sides anchor the linen.
  const x=b*(L+.061);
  rail.tube([x,.044,-3.988],[x,.044,3.988],.099,.099,wood,14);
  for(const a of [-1,1]){
   rail.tube([x,.044,a*3.711],[x,.044,a*4.087],.134,.115,brass,14);
   rail.ball(x,.044,a*4.084,.118,.106,.11,ochre,12,6);
   rail.ball(x,.024,a*3.567,.126,.092,.097,0x30455a,9,6)
  }
 }
 rail.box(0,-.189,-.009,7.678,.169,7.834,wood);
 for(let i=0;i<34;i++){
  const a=i*2.4,r=2.551+.972*W.noise(i,7);
  const x=cos(a)*r,z=sin(a)*r;
  if(max(abs(x%1),abs(z%1))<.38)continue;
  const w=.019+.021*W.noise(i,11);
  shine.ring(x,.012,z,w,w,tint(0xffebbb,1,.391),6)
 }
 shine.fade(0,FLOOR+.029,.326,5.691,5.481,0x101829,.726,32);
 W.brushSurface(rail,'plank',.78)
}

// Brass drawtube with two optical surfaces. All rings are coaxial. The
// short eyepiece is the near end. The objective faces up toward the target.
function telescope(g,x,y,z,r,n=19){
 const metal=0xbc7846,lip=0xffd68a,low=0x583e42,body=0x315879,glass=0x64dee5;
 const sections=[[-1.41,0,0x17354c],[-1.407,.174,0x204864],[-1.494,.194,low],[-1.496,.259,metal],[-1.453,.265,lip],
  [-1.29,.261,metal],[-1.27,.213,low],[-.868,.205,body],[-.848,.287,metal],[-.784,.294,lip],[-.739,.254,metal],
  [-.132,.248,0x2e526d],[-.123,.291,lip],[.194,.298,metal],[.21,.279,low],[.757,.32,body],[.76,.387,metal],[.855,.408,lip],
  [.936,.411,metal],[1.391,.405,metal],[1.401,.453,lip],[1.509,.451,metal],[1.52,.411,lip],[1.502,.37,low],
  [1.427,.366,0x152c45],[1.461,.278,0x1b4d74],[1.516,.172,0x258fa0],[1.531,0,glass]];
 const pt=(w,v,t)=>[x+r*w,y+r*(.791*v+.612*t),z+r*(.612*v-.791*t)];
 g.patch(n,sections.length-1,(u,v,i,j)=>{
  const [t,d,c]=sections[j],a=u*T;
  const k=.841-.218*cos(a)+.183*sin(a),gleam=.261*pow(max(0,cos(a-2.129)),18);
  return [...pt(d*cos(a),d*sin(a),t),mix(tint(c,k),j>23?0xc5ffff:0xffedcf,gleam)]
 });
 const a=pt(0,.327,.437),b=pt(0,.331,-.162);
 g.tube(a,b,.095*r,.073*r,low,9);g.ball(...a,.094*r,.109*r,.072*r,0xffdb95,9,4);
 for(const s of [-1,1]){
  g.tube(pt(s*.216,.0,.042),pt(s*.439,.0,.042),.128*r,.137*r,lip,10);
  g.ball(...pt(s*.439,0,.042),.039*r,.101*r,.107*r,body,12,5)
 }
}
function finder(o){
 const {part,ink,night,dark,brass,s,teal,wood}=o,[x,y,z]=SCOPE;
 const footing=part('黄铜镜架'),halo=part('镜架的影子',true);
 const base=y-.188;
 for(let i=0;i<3;i++){
  const q=i*T/3-.391,a=cos(q),b=sin(q),u=x+.798*a,v=z+.79*b;
  footing.tube([u,FLOOR-.039,v],[x+.172*a,base-.137,z+.172*b],.087,.095,wood,8);
  footing.tube([u,FLOOR+.012,v],[u-.072*a,FLOOR+.203,v-.074*b],.11,.105,brass,8);
  footing.tube([x+.612*a,-.861,z+.612*b],[x,-.777,z],.037,.043,brass,6);
  halo.fade(u,FLOOR+.012,v,.377,.391,0x121736,.49)
 }
 footing.turned(x,base,z,[[.221,-.71,teal],[.227,-.561,brass],[.111,-.526,teal],[.144,-.35,brass],[.513,-.254,teal],
  [.531,-.211,brass],[.467,-.178,wood],[.439,-.073,teal],[.229,-.039,brass],[0,-.037,dark]],24);
 const scope=part('掌心的望远镜',false,(n,t,v)=>{
  s.step(t,v);n.setPosition(x,y,z);n.setRotationFromEuler(0,s.angle*57.29578,0)
 });
 telescope(scope,0,0,0,.722,23);
 for(const d of [-1,1])scope.tube([d*.211,-.261,0],[d*.301,.022,0],.057,.068,brass,9);
 const flareUp=part('寻星镜 · 星芒',true,(n,t)=>{
  const u=s.angle,q=.873;
  n.setPosition(x+q*sin(u),y-.568,z+q*cos(u));
  n.setRotationFromEuler(0,u*57.29578,0);
  const l=.537+.569*s.sight;
  n.setScale(l,l,l);flareUp.opacity=.162+.822*s.sight
 });
 flareUp.opacity=.39;flare(flareUp,0,0,.027,.247,0xe8fff9);
 veil(flareUp,0,.012,.044,.61,.57,0x9aeaf5,.884);
 const align=part('星光入镜',true,(n,t)=>{
  n.setPosition(x-.834*sin(s.angle),y+.752,z-.814*cos(s.angle));
  n.setRotationFromEuler(73,s.angle*57.29578,0);
  const f=clip((t-s.flash)/.698),r=s.reduced?.95:.763+f*.739;
  n.setScale(r,r,r);align.opacity=s.sight*(1-.895*f)
 });
 align.opacity=0;align.ring(0,0,0,.392,.029,0xffe3a2,36)
}

// A real slot in the dome. Two curved shutter segments travel over the
// shell and nest behind the meridian ribs. No black stripe on the roof.
function dome(o){
 const {part,ink,night,k,s,ivory,aqua,wood,teal,brass,slate,deep,limestone}=o;
 const Y=5.223,R=2.815;
 // The lips slide on separate tracks. Even at the trailing edge
 // keep both the return flange and the bottom trim above the main ribs.
 const half=.519;
 const wall=ink(0x98c9ca,0x6c9cbe),lip=ink(0xf4edcf,0xe2edee),shade=ink(0x416689,0x305279);
 const body=(g,start,stop,r,pieces,shutter=false)=>{
  // The longitudinal coordinate is a rotation about the polar axis.
  // A positive local Z always faces along the optical slit.
  const pt=(a,b,l)=>[l*sin(a)*cos(b),l*sin(b),l*cos(a)*cos(b)];
  const colour=(q,p,edge)=>{
   const x=sin(q)*cos(p),y=sin(p),z=cos(q)*cos(p);
   const soft=.346-.392*x+.436*y-.296*z;
   const sky=pow(max(0,-.71*x+.68*y+.117*z),4);
   const salt=clip(.5+soft*.981);
   const c=mix(shade,shutter?lip:wall,clip(.108+.843*soft+.354*sky));
   return mix(c,lip,.026+.194*sky+.139*edge*salt)
  };
  g.patch(pieces*5,14,(u,v)=>{
   const q=blend(start,stop,u),a=PI*.5*v,b=cos(u*pieces*T);
   return [...pt(q,a,r),tint(colour(q,a,.5+.5*b),.966+.034*b)]
  });
  for(let i=0;i<=pieces;i++){
   const q=blend(start,stop,i/pieces),width=i===0||i===pieces?.026:.009;
   g.patch(3,19,(u,v)=>{
    const a=v*PI*.5,f=(u-.5)*2;
    return [...pt(q+f*width,a,r+.026*(1-f*f)+.004),i===0||i===pieces?mix(wood,brass,.239+.43*u+.23*sin(a)):tint(colour(q,a,.4),.86+.24*u)]
   })
  }
  for(const a of [start,stop]){
   g.patch(17,1,(u,v)=>{
    const p=PI*.5*u;
    return [...pt(a,p,r-(shutter?.052:.117)*v),mix(wood,deep,v)]
   })
  }
  g.patch(pieces*4,1,(u,v)=>[...pt(blend(start,stop,u),0,r-(shutter?.047:.159)*v),deep])
 };
 const rotate=(n,delta=0)=>{
  n.setPosition(AX,Y,AZ);
  n.setRotationFromEuler(0,(-.735+s.yawShift+delta)*57.29578,0)
 };
 const drum=part('回转穹顶 · 开缝',false,n=>rotate(n));
 body(drum,half,T-half,R,15);
 drum.ball(0,R,0,.262,.129,.262,brass,17,6);
 // Below the rim a separate drum supports the bearing and the tube.
 drum.turned(0,0,0,[[2.427,-.46,deep],[2.942,-.415,slate],[2.982,-.287,brass],[2.986,-.233,teal],
  [2.891,-.102,teal],[2.918,-.099,brass],[2.924,-.031,brass],[2.843,.0,slate],[2.452,0,deep]],58);
 for(let v=0;v<30;v++){
  const a=T*v/30;
  drum.ball(2.946*cos(a),-.181,2.946*sin(a),.044,.042,.046,v%5?0xd79e61:lip,7,4)
 }
 for(const side of [-1,1]){
  const door=part('弧形滑盖 '+side,false,n=>{
   rotate(n,side*half*(.009+.986*s.hatch))
  });
  body(door,side>0?0:-half,side>0?half:0,R+.133,3,true)
 }
 // Axle and two brackets. The front lens has a physical rim with enough
 // clearance for the closed leaves during the descent.
 drum.turned(0,0,.638,[[.692,-.71,deep],[.803,-.26,wood],[.708,.194,teal],[.399,.504,brass]],19);
 const slide=n=>{
  // Do not stretch the brass eyepiece. Translate the whole barrel up
  // the bearing once the rotating shutter has cleared its radius.
  rotate(n);const e=.973*fade(.606,.947,s.hatch),q=-.735+s.yawShift;
  n.setPosition(AX+sin(q)*.752*e,Y+.659*e,AZ+cos(q)*.752*e)
 };
 const barrel=part('主镜 · 赤纬轴',false,n=>slide(n));
 const stations=[[.039,.421,deep],[.193,.458,teal],[.358,.473,brass],[.442,.492,wood],
  [1.362,.494,shade],[1.412,.605,teal],[1.589,.612,lip],[1.624,.599,brass],[1.731,.632,lip],
  [1.731,.521,wood],[1.621,.469,deep],[1.69,.333,0x286793],[1.743,.146,0x5096ae],[1.763,0,0x91e7da]];
 barrel.patch(36,stations.length-1,(u,v,i,j)=>{
  const [d,w,c]=stations[j],q=T*u;
  const h=.923*d+.752*w*sin(q),p=d*1.052-.659*w*sin(q);
  return [w*cos(q),h,p,mix(tint(c,.831-.271*cos(q)+.14*sin(q)),lip,.214*pow(max(0,cos(q-2.326)),18))]
 });
 const lens=part('主镜的辉光',true,(n,t)=>{
  slide(n);
  lens.opacity=clip(.21+.32*s.mapStar+.55*s.sight+.117*cos(3.14*s.turnClock))
 });
 lens.opacity=.011;veil(lens,0,1.649,1.889,.631,.586,0x82e8ff,.862);
 flare(lens,-.188,1.763,1.874,.223,0xc8fbff);
 // The interior visible through the shutter is painted deep blue.
 const inner=part('内穹 · 夜蓝',false,n=>rotate(n));
 inner.ball(0,-.071,0,2.743,.144,2.743,deep,34,5);
 inner.patch(46,12,(u,v)=>{
  const a=half+u*(T-2*half),b=v*PI*.5,r=(R-.114);
  return [sin(a)*cos(b)*r,sin(b)*r,cos(a)*cos(b)*r,tint(deep,.83+.286*sin(a))]
 })
}

// Lime plaster, bent copper flashing and the shaded gallery below the dome.
function tower(o){
 const {part,s,k,ink,night,cream,ivory,slate,limestone,teal,brass,deep,wood,ochre,dark}=o;
 const body=part('观测塔 · 海边的白墙'),rail=part('回廊 · 蓝漆扶栏'),windows=part('观测塔 · 窗棂');
 const haze=part('拱窗 · 暖光',true);
 const colour=(a,h)=>{
  const c=cos(a),x=sin(a);
  const light=clip(.393+.504*c-.471*x+.074*sin(h));
  const shade=1-.439*fade(2.381,3.582,h)-.217*(1-fade(-.236,.573,h));
  const window=pow(max(0,cos(10*(a+.119))),4);
  const amber=.196*window*exp(-1.752*(h-2.08)**2)*night;
  return tint(mix(mix(ink(0xad7c6a,0x485680),ivory,light*.943),cream,amber),shade)
 };
 const rad=h=>2.566-.059*h;
 body.patch(67,23,(u,v)=>{
  const q=u*T,y=v*5.978-.904,r=rad(y);
  return [AX+r*sin(q),y,AZ+r*cos(q),colour(q,y)]
 });
 body.turned(AX,0,AZ,[[2.951,-1.112,slate],[2.872,-.173,limestone],[2.884,-.131,ochre],[2.91,.013,ivory],
  [2.581,.073,limestone],[2.484,.091,limestone],[2.262,3.48,deep],[2.411,3.503,0x647189],[2.967,3.652,deep],[3.231,3.746,slate],[3.217,3.849,ivory],[3.106,3.946,ochre],
  [2.441,3.95,teal],[2.272,4.75,slate],[2.436,4.853,ivory],[0,4.857,deep]],60);
 // Round-topped openings with real radial reveals, a lintel, mullion
 // and deep sill. Light fades away from each opening into the plaster.
 function arch(a,h,r,door){
  const H=door?1.569:.796;
  const P=(x,y,z,w=1)=>{
   const d=rad(y+h)+z;
   return [AX+sin(a)*d+cos(a)*x,h+y,AZ+cos(a)*d-sin(a)*x]
  };
  const color=mix(ink(0xffcd76,0xffae48),0xfff3ce,.39+.21*night);
  const C=door?wood:teal;
  const q=.031;
  windows.patch(22,2,(u,v)=>{
   const a=u*PI;
   return [...P(v*r*cos(a),H+v*r*sin(a),q),door?brass:color]
  });
  windows.panel(P(-r,0,q),P(r,0,q),P(r,H,q),P(-r,H,q),door?dark:0xfc9650,door?wood:color);
  for(let j=0;j<12;j++){
   const a=PI*j/12,b=PI*(j+1)/12;
   const A=d=>P(d*cos(a),H+d*sin(a),.153),B=d=>P(d*cos(b),H+d*sin(b),.153);
   const c=door?limestone:ivory;
   windows.panel(A(r),B(r),B(r+.138),A(r+.138),tint(c,.721),tint(c,.919));
   windows.panel(A(r),B(r),P(r*cos(b),H+r*sin(b),.029),P(r*cos(a),H+r*sin(a),.029),C,dark)
  }
  for(const side of [-1,1]){
   axis(windows,P(side*r,-.064,.116),P(side*r,H,.116),.091,ivory,7);
   axis(windows,P(side*(r-.062),0,.063),P(side*(r-.062),H,.063),.061,C)
  }
  axis(windows,P(-r-.049,H,.101),P(r+.049,H,.101),.052,C);
  axis(windows,P(0,.008,.083),P(0,H+r,.083),.032,C);
  axis(windows,P(-r-.103,-.022,.134),P(r+.103,-.022,.134),.103,limestone);
  if(door){
   const knob=P(.184,.846,.17);
   windows.ball(...knob,.071,.075,.068,brass,9,6);
   for(let j=-2;j<=2;j++)axis(windows,P(.16*j,0,.058),P(.16*j,H,.058),.017,ochre);
   for(let i=0;i<5;i++)body.box(AX-.31,.03-i*.122,AZ+2.731+i*.247,1.633+.153*i,.159,.433,ivory)
  }else{
   windows.patch(3,1,(u,v)=>[...P(.55*(u-.5),.443+.019*v,.089),wood]);
   haze.patch(17,6,(u,v)=>{
    return [...P(.968*cos(u*T)*v,.539+1.247*v*sin(u*T),.185),
     tint(0xffac4c,1,(.21+.476*night)*pow(1-smooth(v),1.667))]
   })
  }
 }
 for(let i=0;i<10;i++)arch(-.119+i*T/10,i===0?.119:1.382,i===0?.609:.313,i===0);
 // Shadow under the rail and a shallow copper flashing above the lintels.
 ring(rail,AX,3.492,AZ,2.415,.047,teal,54);
 ring(rail,AX,.128,AZ,2.584,.051,limestone,54);
 for(let i=0;i<24;i++){
  const q=T*i/24,x=sin(q),z=cos(q);
  rail.tube([AX+x*3.098,3.924,AZ+z*3.098],[AX+x*3.101,4.683,AZ+z*3.101],.052,.041,slate,6);
  if(i%3===0)rail.ball(AX+x*3.101,4.711,AZ+z*3.101,.072,.071,.072,brass,9,5);
  if(i%2===0)rail.tube([AX+2.256*x,2.931,AZ+2.256*z],[AX+3.082*x,3.685,AZ+3.082*z],.071,.086,teal)
 }
 ring(rail,AX,4.683,AZ,3.104,.051,slate,48);
 ring(rail,AX,4.315,AZ,3.104,.027,teal,48);
 W.brushSurface(body,'stone',.386)
}

// The round island is separate from the observation deck. A narrow
// timber walk crosses the water between real piles, leaving a clear
// moonlit channel in the west and open sky above the far platform.
function landing(o){
 const {part,ink,k,s,night,ivory,rock,deep,brass,teal,ochre,limestone,wood,slate,dark}=o;
 const island=part('岛岸 · 凝灰岩'),deck=part('观星台 · 码头'),path=part('海上引桥'),R=random(499);
 const green=ink(0x82a07c,0x41717a),pool=ink(0x4a586a,0x252e50);
 const shadow=part('塔身下的暗影',true);
 island.patch(72,14,(u,v)=>{
  const a=u*T,r=.07+.978*pow(sin(v*PI*.506),.672);
  const b=r*(1+.036*cos(5*a)+.023*sin(9*a));
  const h=-.535-2.183*pow(v,5.61)+.125*cos(7*a)*fade(.48,.674,v);
  return [AX+b*ROCK[2]*cos(a),h,AZ+b*ROCK[3]*sin(a),mix(tint(rock,.976-.191*cos(a)),pool,fade(-.969,-2.127,h))]
 });
 island.turned(AX,0,AZ,[[2.862,-1.477,pool],[3.498,-.774,rock,3.192],[3.368,-.53,limestone,3.127],[0,-.524,rock]],34);
 shadow.fade(AX+.141,-.502,AZ-.011,3.821,3.631,deep,.892,36);
 // Wind-scoured shelves, broad at their foot. Break the uniform band
 // of round stone at the waterline with coves cut into three strata.
 for(let j=0;j<51;j++){
  const a=T*(j+.351*R())/51,q=(.362+.812*R())*(.82+.219*cos(7*a)+.126*sin(15.82*a)),r=.937+.153*R()+.069*sin(4*a);
  const x=AX+ROCK[2]*cos(a)*r,z=AZ+ROCK[3]*sin(a)*r;
  if(z>AZ&&abs(x-1.128)<1.237)continue;
  const r1=.381+.516*q,r2=.267+.36*q,kink=T*R(),h1=.177+.8*q;
  island.patch(10,6,(u,v)=>{
   const b=T*u,p=b+kink;
   const h=SEA-.302+h1*(1.342*v-.101)+.104*sin(p+.112)*sin(PI*v);
   const j=(.839+.122*cos(3*b)+.064*sin(5*b))*pow(sin(PI*v),.318);
   const shade=.73+.16*v-.273*cos(b)+.094*cos(p);
   return [x+r1*j*cos(b)+.096*v,h,z+r2*j*sin(b),tint(mix(pool,rock,fade(SEA-.02,SEA+.467,h)),shade)]
  });
  if(q<.5||j%3!==0)continue;
  for(let n=0;n<3;n++){
   const b=a+n*.109,h=q*(.349+.116*R())+.071;
   island.ball(AX+3.294*cos(b),-.639,AZ+3.131*sin(b),q*.457,h,.334*q,
    (u,v,w,l)=>mix(pool,tint(green,.819+.236*l),fade(-.681,.748,v)),9,5)
  }
 }
 // A curved sea wall supports the deck; each board has a full edge.
 for(let j=0;j<26;j++){
  const z=-6.664+j*.526,u=Math.max(0,abs(z)-4.39);
  const width=5.981-.269*u*u;
  deck.box(0,FLOOR-.119,z,width*2,.231,.516,tint(wood,.831+.184*R()));
  for(const x of [-width+.276,width-.276]){
   deck.ball(x,FLOOR+.003,z,.048,.018,.053,dark,7,3)
  }
 }
 for(const a of [-1,1]){
  deck.box(0,FLOOR-.338,a*6.154- .149,10.084,.289,.318,dark);
  deck.box(a*5.134,FLOOR-.306,0,.343,.286,11.96,dark)
 }
 for(let i=0;i<11;i++){
  const a=T*i/11;
  deck.tube([4.836*cos(a),SEA-.86,5.89*sin(a)],[4.836*cos(a),FLOOR-.153,5.89*sin(a)],.228,.246,dark,9)
 }
 const pier=f=>[.375+.805*f+.14*sin(PI*f),blend(FLOOR,-.509,f)+sin(f*PI)*.128,-6.961-5.269*f];
 for(let j=0;j<14;j++){
  const f=j/13,[x,y,d]=pier(f);
  path.box(x,y-.073,d,1.807,.154,.412,tint(wood,.916+.19*R()),-.141);
  if(j%3!==0&&j!==13)continue;
  for(const a of [-1,1]){
   const u=x+.816*a;
   path.tube([u,SEA-.865,d],[u,y+.834,d],.132,.087,wood,9);
   path.ball(u,y+.819,d,.11,.048,.106,brass,9,5);
   if(j<13){
    const [X,Y,D]=pier(min(1,(j+3)/13));
    axis(path,[u,y+.827,d],[X+.816*a,Y+.827,D],.044,teal,7);
    axis(path,[u,y-.174,d],[X+.816*a,Y-.174,D],.123,dark,8)
   }
  }
 }
 W.brushSurface(island,'stone',.529);
 W.brushSurface(deck,'plank',.691);W.brushSurface(path,'plank',.782)
}
// The terracotta night light from the last kiln room, and the two
// places where objects coming off the chart are put down.
function shelf(o){
 const {s,k,part,night,ink,wood,ochre,brass,dark,teal,ivory,slate}=o;
 const base=part('信架 · 海边的榉木'),shade=part('信架的影子',true);
 const x=-2.758,y=.009,z=-5.872,dx=k<3?0:k===3?.443:.629;
 const w=k<3?1.346:k===3?2.26:2.625;
 for(const d of [-1,1])for(const e of [-1,1]){
  const a=x+dx+d*(w*.5-.168),b=z+e*.409;
  base.tube([a,FLOOR-.021,b],[a,y-.126,b],.091,.103,teal,8);
  base.turned(a,y-.394,b,[[.093,0,dark],[.119,.024,ochre],[.106,.089,brass]],10);
  shade.fade(a,FLOOR+.009,b,.322,.285,dark,.642,10)
 }
 base.box(x+dx,y-.243,z,w-.071,.182,.984,teal);
 base.box(x+dx,y-.106,z,w,.164,1.19,wood);
 base.box(x+dx,y-.014,z,w-.033,.028,1.131,ochre);
 shade.fade(x+dx,FLOOR+.013,z,w*.684,.889,slate,.652,20);
 const lamp=part('星孔陶灯 · 窑衣'),ceramic=new Shape(),scale=.869;
 shade.fade(x,y+.001,z,.58,.562,dark,.65);
 const light=part('山下的陶灯',true,(n,t)=>{
  n.setPosition(x,y,z);n.setScale(scale,scale,scale);
  const j=s.dispatched>0?t-s.deliveredAt[s.dispatched-1]:31;
  light.opacity=clip(.599+.31*night+.12*s.mapStar+.156*s.sight+
   (s.reduced?0:.028*sin(4.119*t)+.256*fade(0,.43,j)*(1-fade(.43,1.54,j))))
 });
 W.lanternCore(light);light.opacity=.68;
 W.lantern(ceramic,0,0,0,ink(0xc76548,0xb85439),dark,ink(0xffba72,0xeea35c),light,.176);
 lay(lamp,ceramic,x,y,z,scale,.176);
 light.fade(0,.007,0,.912,.914,0xff933d,.54,21);
 veil(light,.077,.583,.51,.766,.822,0xffb96a,.321);
 if(k<3)return;
 for(let i=0;i<(k===3?1:2);i++){
  const scope=k===3,scale=scope?.952:.82;
  const X=x+(scope?1.048:.903)+i*.748;
  const target=part((scope?'归架镜 · ':'星图回信 · ')+i,false,(n,t)=>{
   if(i>=s.dispatched){n.active=false;return}
   const f=s.reduced?1:fade(0,.71,t-s.deliveredAt[i]);
   n.active=f>.001;if(!n.active)return;
   const q=scale*(.363+.637*f);
   n.setPosition(X,y+.023+.889*(1-f),z+.016+.583*(1-f));
   n.setScale(q,q,q);n.setRotationFromEuler(0,(i?4:-5)-59*(1-f),0)
  });
  const size=scope?.88:.708;
  base.box(X,y+.009,z,size,.023,scope?.915:.721,mix(wood,slate,.36));
  for(const side of [-1,1]){
   base.box(X+side*(size/2-.022),y+.051,z,.044,.071,.711,wood);
   base.ball(X+side*(size/2-.022),y+.094,z+.25,.031,.013,.032,brass,8,4)
  }
  base.box(X,y+.076,z-.369,size,.146,.062,wood);
  lay(target,W.deskDispatch('starcape',scope),0,scope?.005:-.011,0,1)
 }
 W.brushSurface(base,'plank',.387)
}
// Form the little sailing constellation gradually. These are four
// real sky points discovered in order at the third observation stop.
function rigging(o){
 const {s,k,night,part,ink}=o;
 const P=[[-14.91,10.398,-57.52],[-11.733,14.226,-58.6],[-11.787,10.293,-59.36],[-8.313,10.412,-58.91]];
 const dust=part('帆影 · 远星',true);dust.celestial=true;
 const chords=[[0,1],[1,2],[2,0],[1,3],[2,3]];
 const awake=i=>k===2?i<s.lit:k===3?i<s.lit*2:k===4&&s.mapStar>.102;
 for(let i=0;i<4;i++){
  const [x,y,z]=P[i];
  flare(dust,x,y,z,.127,0xc4deff,.494);
  const star=part('船帆星 · '+i,true,(n,t)=>{
   const reached=awake(i),a=k===2?s.litAt[i]:k===3?s.litAt[floor(i/2)]:s.exitAt;
   const pulse=(.621+.084*sin(s.turnClock*2+i*2))*(s.reduced?0:s.sight);
   const intensity=reached?(s.reduced?1:k===4?fade(.14+i*.124,.37+i*.145,s.mapStar):fade(0,.366,t-a)):0;
   star.opacity=clip(.948*intensity+pulse+.393*s.mapStar)
  });
  star.celestial=true;star.opacity=0;
  flare(star,x,y,z,.416,i===1?0xffd993:0xfff6cb);
  veil(star,x,y,z+.042,1.52,1.386,0x94e1ff,.791,14);
  for(const [a,b] of chords){
   if(max(a,b)!==i)continue;
   const line=(p,q,v)=>p+(q-p)*v,d=P[a],e=P[b],dx=e[0]-d[0],dy=e[1]-d[1];
   const w=.079/hypot(dx,dy);
   star.patch(11,4,(u,v)=>{
    const j=(v*2-1)*w;
    return [line(d[0],e[0],u)-dy*j,line(d[1],e[1],u)+dx*j,line(d[2],e[2],u),
     tint(0xa4dfff,1,.661*sin(PI*v)*(.659+.341*sin(PI*u)))]
   })
  }
 }
}
W.locations.starcape=stage=>{
 const o=work(stage);motion(o);water(o);sky(o);desk(o);finder(o);landing(o);tower(o);dome(o);shelf(o);rigging(o);
 return {parts:o.parts.filter(g=>g.indices.length),summer:o.s,
  cells:Array.from({length:49},(_,i)=>[i%7-3,0,floor(i/7)-3]),
  sky:o.sky,fog:o.fog,skySlope:3.268,sunTint:o.ink(0xffbd84,0x8ea8cb),
  pitch:14.54,aim:-5.26,yaw:8.87,distance:23.7,playPitch:75.114,
  scenicFov:q=>52.3+.057*q};
};
})(window.WindSpace);
