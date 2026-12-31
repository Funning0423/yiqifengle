/* The chapter owns the nodes. The provider owns every piece, including the
 * queue behind a post. Only a top-of-column handoff is drawn here. */
(function(W){
'use strict';
W.pantrySources??={};
const {Shape,tint,smooth,clip}=W;
const {PI,sin,cos,abs,min,max,round}=Math,T=2*PI;
const cream=0xffedc4,oak=0x80513a,cedar=0xc68851,brass=0xe5ae62,iron=0x394552;
const lerp=(a,b,u)=>a+(b-a)*u;
const ease=(a,b,u)=>smooth((u-a)/(b-a));
const flank=(b,c)=>c<3?-1:c>3?1:b.mean<0?-1:1;
const fan=(b,k)=>k.col-3-1.5*flank(b,k.col);
const mean=b=>clip((b.mean||0)/3,-1,1);
const gate=(s,k)=>s*(1.47+.44*abs(k.col-3));
const arch=(a,b,c,u)=>lerp(lerp(a,b,u),lerp(b,c,u),u);
function firstRing(art,name,n,fallback){
 const p=art.parts?.find(g=>g.name===name)?.positions;
 if(!p||p.length<3*n)return fallback;
 let x=0,y=0,z=0;
 for(let j=0;j<n;j++){x+=p[j*3];y+=p[j*3+1];z+=p[j*3+2]}
 return [x/n,y/n,z/n]
}
function pose(n,x,y,z,size=1,rx=0,ry=0,rz=0){
 n.setPosition(x,y,z);n.setRotationFromEuler(rx,ry,rz);n.setScale(size,size,size)
}
function install(key,first,again,build){
 W.pantrySources[key]=(view,socket)=>{
  const nodes=[];
  function part(name,glass=false,side=0){
   const g=new Shape();
   return {g,move(fn){
    const n=socket(name,g,glass);
    n.active=false;nodes.push({n,side,fn})
   }}
  }
  const flight=build(view.art,part,view.cells);
  return {
   timing(i,full){
    // Batch.duration adds up to another 50 ms to a many-column refill.
    return (i===0?first:i===1?again:again-32)-(full?0:14)
   },
   animate(b){
    const p=b?.progress;
    if(!b||b.live===false||!b.top||!Number.isFinite(p)||p<=-1||p>=1){
     for(const a of nodes)if(a.n.active)a.n.active=false;
     return
    }
    let bits=0;
    if(b.entries?.values)for(const k of b.entries.values()){
     if(!k.under)bits|=flank(b,k.col)<0?1:2;
     if(bits===3)break
    }
    if(!bits)bits=3;
    const load=ease(-1,-.05,p),leave=ease(.69,.99,p),show=load*(1-leave);
    for(const a of nodes){
     const on=show>.001&&(!a.side||!!(bits&(a.side<0?1:2)));
     if(on)a.fn(a.n,b,p,show,load,leave);
     if(a.n.active!==on)a.n.active=on
    }
   },
   flight(b,k,u,d){
    if(u>=1)return [k.x,k.y+.082,k.edge,0,0,0];
    const q=flight(b,k,clip(u),d);
    // The centre column enters under the end of the goal shelf. Turn
    // onto the apron before coming inwards. Neighbouring queues take
    // the outer curve so a full refill remains readable.
    if(k.col===3){
     const side=flank(b,3),turn=ease(.075,.396,u)*(1-ease(.531,.983,u));
     const reach=ease(.375,.683,u),brake=1-ease(.706,1,u);
     q[0]=lerp(q[0],side*1.267,turn);
     q[1]=lerp(q[1],k.y+.082,reach);
     q[2]=lerp(q[2],k.edge+.105*brake,reach)
    }else if(abs(k.col-3)===1){
     const side=k.col-3,turn=ease(.12,.48,u)*(1-ease(.55,1,u));
     q[0]=lerp(q[0],side*max(1.79,q[0]*side),turn)
    }
    return q
   }
  }
 }
}
// Two breaking shoulders follow the wet channel on either side of the
// lighthouse landing. The catch first rides the white lip, then rolls
// inland with the backwash. The middle channel stays open for the steps.
install('coast',486,393,(art,part)=>{
 const [beacon]=firstRing(art,'赤顶灯塔与守灯屋',20,[1.27,0,-6.47]);
 const x=s=>s*(s*beacon>0?2.45:1.934);
 for(const s of [-1,1]){
  const {g,move}=part('Breakwater'+s,true,s);
  g.patch(22,8,(u,v)=>{
   const a=2*u-1,r=1-a*a,c=.5-.5*cos(PI*v),fold=sin(PI*v);
   return [.99*a,.04+.414*r*fold+.041*sin(a*9)*fold,
    .68*c-.49+.126*fold-.155*a*a,
    tint(v>.58?0xf7ffec:v>.34?0x91eee1:0x39b6b2,1,(.43+.5*fold)*r)]
  });
  for(let i=0;i<14;i++){
   const a=(i-6.5)/7,r=.036+.031*(.5+.5*sin(i*17));
   g.ball(a*.823,.449*(1-a*a)+.041,.079-.093*a*a,r,.041,r*.75,tint(0xf3ffed,1,.91),5,3)
  }
  move((n,b,p,w,a,h)=>{
   n.setPosition(x(s),-.281+.112*w,-5.244+.558*a+.118*clip(p)+.227*h);
   n.setScale(.96,.08+1.11*w,w);n.setRotationFromEuler(-4*w,s*8,0)
  })
 }
 return (b,k,u)=>{
  const s=flank(b,k.col),a=fan(b,k),curl=sin(PI*u),q=ease(.13,.97,u);
  return [lerp(x(s)+a*.393,k.x,q)+s*.122*curl,
   lerp(.345-.045*a*a,k.y+.082,u)+.189*curl,
   lerp(-4.612,k.edge,u)+.235*curl,24*(1-u)-32*curl,s*19*curl,-s*9*curl]
 }
});
// A pair of shallow runners leave the real gate. The slatted platform
// brakes at the foot of the pass, the parcels keep sliding on the ice.
install('snow',509,403,(art,part)=>{
 const origin=firstRing(art,'山门与覆雪檐梁',11,[-1.82,.22,-6.36]);
 const gx=origin[0]+1.402,gz=origin[2],base=origin[1]+.084;
 const runner=part('SnowRunner'),g=runner.g;
 for(const s of [-1,1]){
  const x=s*.497;
  g.tube([x,0,-.417],[x,0,.334],.035,.037,iron);
  g.tube([x,0,.334],[x,.115,.463],.038,.029,brass);
  for(const z of [-.29,.24])g.tube([x,0,z],[x,.151,z],.037,.033,oak,5);
  g.box(x,.211,0,.061,.093,.764,oak)
 }
 for(let i=0;i<5;i++)g.box(0,.148,i*.147-.294,1.222,.077,.136,i%2?cedar:0xe2b47d);
 g.box(0,.287,-.36,1.122,.258,.066,0xae4637);
 g.box(0,.402,-.36,1.142,.044,.087,cream);
 const X=b=>gx+.298*mean(b),Z=gz+.688;
 runner.move((n,b,p,w,a,h)=>{
  pose(n,lerp(gx,X(b),w),base-.045*a-.52*(1-w),gz+.688*w,w,2+7*sin(PI*a),11*mean(b)*w)
 });
 const frost=part('RunnerPowder',true);
 for(const s of [-1,1])for(let i=0;i<7;i++){
  const d=(i+1)/8;
  frost.g.ball(s*(.455+.16*d),.042+.113*sin(d*PI),-.146-d*.441,
   .091,.114*d,.121,tint(0xfaffff,1,.85-.6*d),6,3);
 }
 frost.move((n,b,p,w)=>pose(n,X(b),base+.069,Z+.018,max(.001,w*(1-ease(.22,.68,p)))));
 return (b,k,u)=>{
  const s=flank(b,k.col),side=gate(s,k),open=ease(0,.535,u),glide=ease(.56,.995,u);
  return [lerp(lerp(X(b)+(k.col-3)*.144,side,open),k.x,glide),
   lerp(base+.159,k.y+.082,u)+.063*sin(2*PI*u),
   lerp(Z+.133,k.edge,u*(1.27-.27*u)),-8*(1-u),s*32*sin(T*u)*(1-u),4*sin(T*u)]
 }
});
// Service tracks are centred at -5.39. Stay on the platform in front
// of the coach and inside the two semaphore posts at ±3.357.
install('rail',475,382,(art,part,cells)=>{
 const y=cells[3][1]+.031;
 for(const s of [-1,1]){
  const car=part('LuggagePorter'+s,false,s),g=car.g;
  for(const a of [-1,1])for(const f of [-1,1]){
   const x=.48*a,z=.239*f;
   g.tube([x,.109,z-.046],[x,.109,z+.046],.114,.114,iron,10);
   g.tube([x,.109,z],[x,.109,z+f*.058],.053,.047,brass,8)
  }
  g.box(0,.208,0,1.383,.101,.589,0x386b66);
  for(let j=-3;j<=3;j++)g.box(j*.183,.275,0,.17,.045,.537,j%2?0xc98958:0xd4a36a);
  for(const x of [-.656,.656])g.box(x,.329,0,.057,.168,.571,0x995c32);
  for(const f of [-1,1])g.tube([s*.64,.28,.22*f],[s*.76,.52,.22*f],.025,.021,iron,6);
  g.tube([s*.76,.52,-.22],[s*.76,.52,.22],.028,.028,brass);
  g.box(0,.388,-.269,1.333,.21,.036,0x935737);
  car.move((n,b,p,w,a,h)=>pose(n,s*(2.17+1.78*(1-w)),y,-4.287,min(1,2*w),-9*sin(PI*clip(p/.49)),0,s*1.7*sin(PI*a)))
 }
 return (b,k,u)=>{
  const s=flank(b,k.col),kick=sin(PI*u),p=ease(.11,.94,u);
  return [lerp(2.17*s+fan(b,k)*.321,k.x,p),
   lerp(y+.314,k.y+.082,u*u)+.071*sin(T*u),
   lerp(-4.233,k.edge,1-(1-u)**3),-15*kick,s*8*kick,s*5*sin(T*u)]
 }
});
// The belfry changes its offset on the three staggered crossings.
// Breath from its hanging bells parts into two feathered cloud banks.
// The two banks skirt the rope bridge rather than covering its walkway.
install('cloud',501,401,(art,part)=>{
 const L=round(((art.yaw??-10.439)+12.7)/2.261);
 const bell=L===2?-.754:L===4?.724:L===7?-1.2:0;
 const x=s=>2.031*s+.32*bell;
 const chime=part('BellBreath',true);
 for(const s of [-1,1])for(let j=0;j<2;j++){
  chime.g.patch(17,1,(u,v)=>{
   const q=sin(PI*u);
   return [(x(s)-bell)*u,(-1.41+.13*j)*u+.182*q+.045*q*v,
    1.027*u-.126*q+.06*j*u+.048*q*v,tint(j?0xfde6a3:0xfffdf0,1,.72*q)]
  })
 }
 chime.move((n,b,p,w)=>pose(n,bell,1.801,-6.161,max(.001,w*(1-ease(.19,.62,p)))));
 for(const s of [-1,1]){
  const bank=part('LeewardCloud'+s,true,s);
  for(const d of [-1,1,0]){
   bank.g.ball(.486*d,-.047*d*d,-.08*d*s,.486,.17+.075*(1-d*d),.32,
    (x,y,z,l)=>tint(y<-.21?0xbab1c5:0xffe9ce,.85+.16*l,.962),9,5)
  }
  bank.g.patch(15,1,(u,v)=>[s*(u-.5)*1.75,.094+.033*v,.112+.064*sin(u*PI),
   tint(0xfffbe2,1,.812*sin(PI*u))]);
  bank.move((n,b,p,w,a,h)=>pose(n,x(s)+s*.18*h,.134-1.056*(1-w),-5.158+.316*clip(p),
   w,-5,s*(9+5*sin(PI*clip(p)))))
 }
 return (b,k,u)=>{
  const s=flank(b,k.col),q=sin(PI*u),a=fan(b,k);
  return [lerp(x(s)+.389*a,k.x,ease(.17,1,u))+.308*s*q,
   lerp(.303,k.y+.082,u)+q*(.332+.089*cos(PI*u)),
   lerp(-5.142,k.edge,1-(1-u)**2)+.049*q,11*q,s*27*q,-19*s*q]
 }
});
// Two thermal vents are already visible on the mineral pool. The first
// bubbles break at the existing bamboo counterweight's nominal splash
// point. The return plume sits at the other authored steam source.
install('spring',493,398,(art,part)=>{
 const dir=Math.sign(art.yaw)||1,L=round((abs(art.yaw||8.717)-8)/.717);
 const x=s=>s===dir?dir*2.234:-dir*max(1.679,(L===4?1.72:2.649)-.679);
 const z=s=>s===dir?-4.818:-4.874;
 for(const s of [-1,1]){
  const vent=part('HotSpring'+s,true,s),g=vent.g;
  // The fourth bamboo spillway is closer to the goal shelf. Draw
  // actual runoff from the old spout to the open side of its basin.
  if(L===4&&s!==dir)g.patch(12,1,(u,v)=>[
   dir*.638*(1-u),.054+.103*sin(PI*u),.085*(v-.5)+.047*sin(T*u),
   tint(0xd7ffeb,1,.84*sin(PI*u))
  ]);
  for(let j=0;j<3;j++)g.ring(0,j*.007,0,.263+.194*j,.027-.004*j,tint(0xe2fff2,1,.83-.193*j),21,.637);
  for(let i=0;i<11;i++){
   const a=i*2.4,h=.156+(i%4)*.126;
   g.ball(.47*cos(a),h,.224*sin(a),.046,.064,.041,tint(0xc3f6ed,1,.68),5,3)
  }
  for(let j=0;j<3;j++)g.patch(11,3,(u,v)=>{
   const q=sin(PI*u),r=sin(PI*v);
   return [(j-1)*.232+.127*sin(u*T+j)+.332*(v-.5),.109+u*.791,
    -.077-u*.301+.093*cos(u*PI),tint(0xfaf5dc,1,.27*q*r)]
  });
  vent.move((n,b,p,w,a,h)=>{
   const swell=sin(PI*clip((p+.25)/.75));
   n.setPosition(x(s),-.069,z(s));
   n.setScale(.487+.514*w+.176*h,.022+w*(.493+.451*swell),.58+.418*w)
  })
 }
 return (b,k,u)=>{
  const s=flank(b,k.col),burst=sin(PI*u),push=ease(.24,.99,u),a=fan(b,k);
  return [lerp(x(s)+a*.292,k.x,push)+.113*sin(T*u)*s,
   lerp(-.147,k.y+.082,u)+.769*burst*(1.38-.72*u),
   lerp(z(s),k.edge,ease(.13,.98,u))+.132*burst,
   -17*burst,15*s*sin(T*u),9*cos(PI*u)*burst]
 }
});
// Only the outboard side of the jetty is free when the walk moves
// east or west. A bent ash hoop pivots from the landing, with the net
// dipping behind it. Both the mesh and the actual catch use that pivot.
install('fjord',512,402,(art,part)=>{
 const side=Math.sign(art.yaw)||1,L=round((abs(art.yaw||5.51)-5)/.51);
 const walk=L===1?.613:L===2?1.651:1.038;
 const x=s=>s*(s===side?max(1.973,walk+1.376):2.125);
 const angle=w=>(-41+65*w)*PI/180;
 for(const s of [-1,1]){
  const net=part('FjordHaul'+s,false,s),g=net.g;
  g.ring(0,0,-.777,.542,.046,0xb58458,24,.708);
  g.ring(0,.013,-.777,.536,.017,0xf6d8a3,24,.708);
  for(const d of [-1,1]){
   g.tube([0,0,0],[d*.37,0,-.523],.044,.024,cedar,7);
   for(let i=-2;i<=2;i++){
    const a=.153*i,c=.498*Math.sqrt(1-(a/.498)**2);
    const pt=t=>[d===1?t*c:a,-.109*(1-t*t),-.777+.693*(d===1?a:t*c)];
    g.tube(pt(-1),pt(0),.012,.013,0xddc6a2,4);
    g.tube(pt(0),pt(1),.013,.012,0xddc6a2,4)
   }
   g.tube([d*.407,.016,-.729],[d*.16,.269,-.257],.013,.013,0xa5886b,5)
  }
  g.tube([-.175,.271,-.257],[.175,.271,-.257],.022,.022,brass,7);
  net.move((n,b,p,w)=>pose(n,x(s),-.411+.49*w,-3.621,min(1,w*1.86),angle(w)*180/PI))
 }
 return (b,k,u)=>{
  const s=flank(b,k.col),rise=sin(PI*u),a=angle(1);
  return [lerp(x(s)+fan(b,k)*.284,k.x,ease(.197,.97,u)),
   lerp(.055+.777*sin(a),k.y+.082,u)+.196*rise,
   lerp(-3.621-.777*cos(a),k.edge,1-(1-u)**2)+.121*rise,
   24*(1-u)-15*rise,s*9*rise,s*17*sin(T*u)*(1-u)]
 }
});
// The green courtyard's fountain moves by as much as a metre between
// markets. Sample only its fixed outlet transform, like the existing
// southern daylight bake. Never animate the original node from here.
install('oasis',503,397,(art,part)=>{
 let cx=0,cz=-6.086;
 const spill=art.parts?.find(g=>g.name==='泉水跌落与涟漪');
 spill?.animate?.({setPosition(x,y,z){cx=x;cz=z},setScale(){}},0,{});
 const spurt=(s,t)=>[s*(.38+.766*t),.21+.606*sin(PI*t)+.046*t,.576+.591*t];
 for(const s of [-1,1]){
  const arc=part('FountainFan'+s,true,s),g=arc.g;
  for(let j=-1;j<=1;j++){
   g.patch(14,1,(u,v)=>{
    const [x,y,z]=spurt(s,u),a=sin(PI*u),k=.037+.043*a;
    return [x+(v-.5)*k+.135*j*u,y-.091*j*j*a,z-.055*j*a,
     tint(j?0x88e3d9:0xe4fff3,1,(1-u**4)*(j?.71:.955))]
   });
   for(let i=0;i<3;i++){
    const [x,y,z]=spurt(s,.664+.099*i);
    g.ball(x+j*.161,y+.098*sin(i+j),z+.052*j,.027,.045,.035,tint(0xf4fff1,1,.828),5,3)
   }
  }
  arc.move((n,b,p,w,a,h)=>{
   n.setPosition(cx,.199*(1-w),cz);
   n.setScale(1,max(.003,w*(1+.069*sin(T*clip(p)))),1)
  })
 }
 const gleam=part('BrassReflections',true);
 for(let i=0;i<2;i++)gleam.g.ring(0,.004*i,0,.673+.299*i,.031,tint(0xffffdb,1,.89-i*.25),20,.474);
 gleam.move((n,b,p,w)=>pose(n,cx,.208,cz,w));
 return (b,k,u)=>{
  const s=flank(b,k.col),a=fan(b,k),Q=spurt(s,clip(u/.59)),c=sin(PI*u);
  const q=ease(.26,.99,u),jet=ease(.58,1,u);
  return [lerp(cx+Q[0]+.262*a,gate(s,k),q)*(1-jet)+k.x*jet,
   lerp(Q[1]+.079,k.y+.082,jet)+.148*sin(PI*jet),
   lerp(cz+Q[2],k.edge,jet),-19*sin(T*u),s*14*c,s*13*c]
 }
});
// The central gap between the white quays is the boat stair. A linen
// sling winds up from the last tread. The spindle takes in the fall
// before the sling tips, and the load skips up the terrace two steps.
install('harbor',514,405,(art,part)=>{
 const a=Math.sign(art.yaw)||1,X=-a*.19*sin(.45*3),z=-5.692;
 const frame=part('QuaysideGallows'),g=frame.g;
 for(const d of [-1,1]){
  const x=.82*d;
  g.box(x,.426,0,.077,1.102,.129,0x836042);
  g.box(x,.888,.019,.106,.098,.159,brass);
  g.tube([x,-.076,.447],[x,.572,0],.056,.049,oak,6);
  g.tube([x,.706,0],[x-d*.24,.971,0],.041,.046,0xaf7b49,6)
 }
 g.box(0,1.019,0,1.943,.103,.133,0x356279);
 g.box(0,1.079,0,1.959,.023,.151,cream);
 const size=w=>min(1,w*1.82),hinge=w=>-.351+.84*size(w);
 frame.move((n,b,p,w)=>pose(n,X,-.351,z-.18,size(w)));
 const axle=part('HalyardWheel'),drum=axle.g;
 drum.tube([-.897,0,0],[.893,0,0],.049,.049,iron);
 for(const side of [-1,1]){
  const x=side*.594;
  drum.tube([x-.096,0,0],[x+.096,0,0],.13,.13,0xd5a66c,12);
  for(const f of [-1,1])drum.tube([x+.096*f,0,0],[x+.121*f,0,0],.163,.163,brass,12);
  for(let j=0;j<4;j++){
   const a=j*PI/2,r=.124;
   drum.tube([x-.09,r*sin(a),r*cos(a)],[x+.09,r*sin(a),r*cos(a)],.017,.017,oak,5)
  }
 }
 axle.move((n,b,p,w)=>pose(n,X,hinge(w),z-.159,size(w),-261*w));
 const sling=part('DockSling'),canvas=sling.g;
 canvas.patch(13,6,(u,v)=>{
  const x=u-.5,z=v-.5;
  return [1.424*x,-.308+.41*x*x+.24*z*z,.159+z*.566,v<.1||v>.91?0x42778f:0xe5c99e]
 });
 for(const side of [-1,1])for(const f of [-1,1]){
  canvas.tube([.66*side,-.178,.159+f*.268],[side*.594,0,0],.022,.017,0xe2bd83,6)
 }
 // The cloth and its stays pivot about the same rolling axle. Stretch
 // the fall towards the stairs as the wheel pays out, keeping both
 // knots on the spindle at every frame, even as the frame folds away.
 sling.move((n,b,p,w)=>{
  const r=size(w);
  n.setPosition(X,hinge(w),z-.159);
  n.setRotationFromEuler(12*sin(PI*clip(p/.417)),0,0);
  n.setScale(r,r*(1+2.064*(1-w)),r)
 });
 return (b,k,u)=>{
  const s=flank(b,k.col),lift=sin(PI*ease(0,.546,u)),step=sin(PI*ease(.5,.998,u));
  return [lerp(lerp(X+.173*(k.col-3),gate(s,k),ease(.02,.472,u)),k.x,ease(.611,1,u)),
   lerp(.288,k.y+.082,u)+.248*lift+.242*step,
   lerp(z+.129,k.edge,u)-.156*lift,-14*lift-9*step,11*s*lift,-8*s*step]
 }
});
// A pad grows at each side of the vermilion footbridge. The pads pivot
// outwards on the waterline, then the opened petals release their load.
install('mossgarden',504,404,(art,part)=>{
 const dir=Math.sign(art.yaw)||1;
 const X=s=>s===dir?dir*2.113:-dir*1.878;
 const Z=s=>s===dir?-5.036:-5.28;
 for(const s of [-1,1]){
  const pad=part('BridgeLotus'+s,false,s),g=pad.g;
  g.patch(18,4,(u,v)=>{
   const a=.288+(T-.44)*u,h=.036*v*v+.028*sin(a*4)*v;
   return [.743*v*cos(a),h,.506*v*sin(a),v>.9?0xa6bd76:u<.42?0x47785e:0x679b68]
  });
  for(let j=0;j<9;j++){
   const a=j*T/9+.346,cs=cos(a),sn=sin(a);
   g.patch(4,7,(u,v)=>{
    const x=(u-.5)*.281*sin(v*PI),r=.43*v+.033;
    const h=.078+.151*v*v+.065*abs(u-.5)*sin(PI*v)+.029*cos(4*a);
    return [r*cs-x*sn,h,.879*(r*sn+x*cs),v<.33?0xedab97:v>.81?0xffeee0:0xf7cfc4]
   })
  }
  g.ball(0,.106,0,.122,.073,.115,0xf5d083,9,4);
  pad.move((n,b,p,w,a,h)=>{
   const push=sin(PI*clip(p/.645));
   n.setPosition(X(s),-.248+.098*w-.047*push,Z(s)+.081*push);
   n.setRotationFromEuler(5+9*push,s*(19+24*w),-s*8*push);
   n.setScale(w,.23+1.115*w+.583*push,w)
  })
 }
 return (b,k,u)=>{
  const s=flank(b,k.col),a=fan(b,k),rise=sin(PI*u),flutter=sin(T*u);
  return [lerp(X(s)+a*.28,k.x,ease(.27,.971,u))+s*.279*rise,
   lerp(.085,k.y+.082,u)+.632*rise+.092*flutter,
   lerp(Z(s),k.edge,ease(.153,1,u))+.056*flutter,
   15*flutter,s*59*rise,-s*17*flutter]
 }
});
})(window.WindSpace);
