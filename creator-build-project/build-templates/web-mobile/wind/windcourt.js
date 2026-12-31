/* 四季风庭 · Four stops in the same garden.
 * All distances are in metres. The worn bed, its wet edges and the pond
 * use the same height field. No screen-space drawing or texture assets. */
(function(W){
'use strict';
const {Shape,random,noise,clip,smooth,tint,mix}=W;
const {sin,cos,PI,hypot,sqrt,pow,exp,abs,min,max,atan2,round}=Math,T=PI*2,D=PI/180;
const brass=0xd88838,gilt=0xffd075,ivory=0xffedba,red=0xbb432d,beam=0x75413a,ink=0x263b52;
const ae=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z];
const pulse=s=>clip(s?.pulse||0);
const won=s=>s?.status==='won'?1:0;
const arc=(x,y,z,w,r,d=w)=>[x+w*cos(r),y,z+d*sin(r)];
function patch(g,a,b,c,d,A,B=A,C=A,E=A){
 const k=g.v(...a,A);g.v(...b,B);g.v(...c,C);g.v(...d,E);g.quad(k,k+1,k+2,k+3)
}
function tri(g,a,b,c,X,Y=X,Z=X){g.indices.push(g.v(...a,X),g.v(...b,Y),g.v(...c,Z))}
function line(g,fn,w,c,n=9,sides=5){
 let p=fn(0);
 for(let j=1;j<=n;j++){const q=fn(j/n);g.tube(p,q,w,w,c,sides);p=q}
}
function wash(g,x,y,z,w,d,c,strength,n=13){
 const k=g.v(x,y,z,tint(c,1,strength));
 for(let i=0;i<n;i++)g.v(...arc(x,y,z,w,T*i/n,d),tint(c,1,0));
 for(let i=0;i<n;i++)g.indices.push(k,k+1+i,k+1+(i+1)%n)
}
function glow(g,x,y,z,r,c,s=.47){
 for(let i=0;i<2;i++){
  const k=g.v(x,y,z,tint(c,1,s)),a=i?1.29:.684;
  for(let j=0;j<14;j++){
   const t=T*j/14;
   g.v(x+r*cos(t),y+r*sin(t)*cos(a),z-r*sin(t)*sin(a),tint(c,1,0));
   g.indices.push(k,k+1+j,k+1+(j+1)%14)
  }
 }
}
function garden(stage){
 const s=clip(stage?.ordinal||1,1,4)-1,parts=[],cells=[],r=random(17941);
 // Sky, haze, shaded water, reflection, stone, leaf shade/mid/sun,
 // flower, architectural accent and colour of the air in the shade.
 const [sky,fog,deep,water,stone,under,leaf,light,bloom,enamel,ambient]=[
  [0x69c3e8,0xffdfb9,0x176685,0x75d6c9,0xe6d8b5,0x824674,0xf39cb4,0xffdfca,0xff95b0,0x328e87,0xa8b3d3],
  [0x249ddd,0xc8f1ed,0x12567c,0x47cfc4,0xc0d8bb,0x155b5c,0x52a453,0xd2e967,0x958aff,0x27977e,0x739fbd],
  [0xea8b83,0xffdb98,0x335274,0x6eb4ae,0xe6c08d,0x873e4e,0xe65927,0xffc447,0xffb32c,0x3e8881,0xae8091],
  [0x293977,0xd299bd,0x153e75,0x66b6d0,0xc0cedc,0x1a4869,0x477b94,0xf5f5eb,0xfff9e5,0x336090,0x6174b1]
 ][s];
 function part(name,move=null,transparent=false){
  const g=new Shape();g.name=name;
  if(move)g.animate=move;
  if(transparent)g.transparent=true;
  parts.push(g);return g
 }
 function done(){
  // Aerial perspective is baked only into the earth and distant masses.
  const hue=W.rgb(fog),l=s===3?[.792,.873,.998]:s===2?[1.04,.949,.904]:s?[.985,1.027,.984]:[1.027,.996,.98];
  for(const g of parts)if(!g.animate&&!g.transparent&&!g.luminous){
   const p=g.positions,c=g.colors;
   for(let i=0,j=0;i<p.length;i+=3,j+=4){
    const x=p[i],z=p[i+2],h=p[i+1],d=hypot(x,z);
    const fade=.82*smooth((d-9)/39),k=.022*cos(1.653*x+z)+.019*sin(.71*z-x);

    for(let v=0;v<3;v++)c[j+v]=clip(c[j+v]*(l[v]+k+.008*min(2,h))*(1-fade)+hue[v]*fade)
   }
  }
  return {parts:parts.filter(g=>g.indices.length),cells,sky,fog,distance:17.26,aim:-4.18,pitch:13.37,yaw:[-8,8.1,-5.4,5.7][s]}
 }
 return {s,r,part,cells,done,sky,fog,deep,water,stone,under,leaf,light,bloom,enamel,ambient}
}

// Flattened masses with curled edges. Branches can be seen below the canopy.
function crown(g,x,y,z,w,h,d,low,mid,top,phase,n=10){
 g.patch(n,6,(u,v)=>{
  const a=T*u+phase,t=PI*(v-.5),C=cos(a),S=sin(a);
  const f=.58*cos(3*a+phase)+.24*sin(5*a)+.17*cos(7*a);
  const r=cos(t)*(1+.21*f),b=sin(t)+r*.097*sin(4*a+phase);
  const flux=clip(.46+.39*b-.21*C*r-.13*S*r+.117*f*r);
  const c=mix(mix(low,mid,smooth((flux-.01)*1.713)),top,smooth((flux-.521)/.548));
  return [x+w*(C*r-.192*b),y+h*b,z+d*(S*r+.029*b),c];
 })
}
function blade(g,p,a,w,d,h,c,tip){
 const A=cos(a),B=sin(a);
 g.patch(2,4,(u,v)=>{
  const bend=(2*u-1)*w*pow(max(0,sin(PI*v)),.681),t=v*d;
  const f=h*(v+.31*sin(v*PI))+.28*d*sin(PI*v);
  return [p[0]+A*t-B*bend,p[1]+f-.31*abs(bend),p[2]+B*t+A*bend,
   tint(mix(c,tip,smooth(v)),u===.5?1.086:u===0?.956:.766)]
 })
}
function blossom(g,p,a,r,c,petals=5){
 for(let j=0;j<petals;j++){
  const t=a+T*j/petals,A=cos(t),B=sin(t);
  const point=(k,w,h)=>ae(p,r*(A*k-B*w),r*h,r*(B*k+A*w));
  const b=point(.72,-.394,.42),d=point(.77,.398,.369),tip=point(1,0,.52),m=point(.56,0,.198);
  tri(g,p,b,m,mix(c,brass,.44),c,c);tri(g,p,m,d,c,c,mix(c,ivory,.42));
  patch(g,b,tip,d,m,c,mix(c,ivory,.61),mix(c,ivory,.3),c)
 }
 g.ball(...ae(p,0,r*.29,0),r*.235,r*.235,r*.239,gilt,6,3)
}

// A grove frames the open water without putting a tall trunk or low limb in
// front of the inspection camera. Trunks twist towards the open pond.
function tree(o,g,x,y,z,h,seed,full){
 const {s,under,leaf,light}=o,d=x>0?-1:1;
 const wood=s===3?0x42415a:0x714838;
 const trunk=[[x,y-.31,z],[x-.064*d*h,y+.25*h,z+.021*h],[x+.058*d*h,y+.482*h,z],
  [x+.042*d*h,y+.714*h,z-.029*h],[x+.107*d*h,y+.871*h,z]];
 for(let j=1;j<trunk.length;j++){
  g.tube(trunk[j-1],trunk[j],h*(.069-.011*j),h*(.057-.011*j),wood,7);
 }
 const count=full?8:4;
 for(let i=0;i<count;i++){
  const a=seed+2.39996*i,up=(i+.27)/count,r=(.308-.168*up)*h;
  const tip=[x+h*d*.061+cos(a)*r,y+h*(.56+.347*up+.073*sin(2*a)),z+sin(a)*r*.931];
  const root=trunk[up<.29?1:up<.79?2:3],elbow=[.391*root[0]+.609*tip[0],.785*root[1]+.215*tip[1],.51*(root[2]+tip[2])];
  g.tube(root,elbow,.033*h,.022*h,wood,6);g.tube(elbow,tip,.024*h,.01*h,wood,6);
  const w=h*(.18+.042*cos(4*a)+.027*up),hue=noise(seed,i);
  const green=s===0&&i===0,low=green?0x206e60:under,mid=green?0x6ca761:mix(leaf,light,.29*hue);
  crown(g,...tip,w,w*(.617+.246*up),w*.93,low,mid,green?0xb6d36e:light,a,full?11:8);
  if(s===3)crown(g,...ae(tip,-.044*w,.436*w,.083*w),.89*w,.454*w,.88*w,0x759abc,0xb4d8e7,0xfffcf5,a,8);
  if(full){
   for(let j=0;j<2;j++){
    const u=j*2.185+a;
    const P=ae(tip,w*.76*cos(u),w*(j?.184:-.13),w*.76*sin(u));
    crown(g,...P,w*.488,w*.429,w*.465,low,mid,light,u,7)
   }
   if(!s||s===2){
    for(let j=0;j<4;j++){
     const u=j*1.894+a,b=.279+.39*noise(j,i+seed);
     const p=ae(tip,w*b*cos(u),w*(.781-.266*b),w*b*sin(u));
     g.ball(...p,w*.079,w*.057,w*.087,s===0?0xffe9df:0xffbf39,5,3)
    }
   }
  }
 }
}

// Long ridges, secluded islands and the changing moon are real volumes.
// The low central pass keeps the rotor silhouetted against the far lake.
function skyline(o){
 const {part,r,s,sky,fog,ambient}=o,rock=part('山岚与水上的列岛'),mist=part('四时的天光',null,true);
 for(let j=0;j<3;j++){
  const z=-18.5-j*11.63;
  rock.patch(99,10,(u,v)=>{
   const x=(u-.5)*102,a=x*.249+j*2.23;
   const rise=3.99+2.34*j+1.68*sin(a)+1.311*cos(2.41*a)+.51*sin(5.61*a);
   const h=(.69+.31*smooth(abs(x-1.46*j)/8.71))*rise;
   const fold=.62*sin(3.24*a+3*v)+.39*cos(6.15*a+v);
   const base=s===3?0x345278:s===2?0x8a6b78:0x397d81;
   let c=mix(base,ambient,.33+.24*fold+.234*v);
   c=mix(c,fog,.204*j+.415*(1-v)**2);
   if(s===3)c=mix(c,0xfceada,smooth((v-.67+.08*fold)/.29)*.78);
   return [x,-1.42+v*(h+1.42),z+3.161*(1-v)+.72*fold,c]
  })
 }
 for(let k of [-1,1])for(let i=0;i<10;i++){
  const z=14-4.386*i,x=k*(14.92+2.49*r()+.251*i+11.4*smooth((z+6)/6)),h=3.3+4.2*r();
  crown(rock,x,-.38,z,3.85,h,4.15,0x214b6a,ambient,mix(ambient,fog,.439),i*1.303,13)
 }
 for(let i=0;i<13;i++){
  const x=(i%2?1:-1)*(4.46+i*.927),z=-14.17-3.8*r();
  crown(rock,x,-.529,z,3.22,1.17+1.24*r(),2.39,0x254f61,0x447564,0x85b178,i,11)
 }
 const sun=part(s===3?'天边的满月':'远处的太阳');sun.luminous=true;
 const cx=[-5.84,4.6,-4.73,3.92][s],cy=[8.45,9.39,8.18,8.761][s],cz=-30.49;
 const light=s===3?0xfaffed:0xffefac;
 sun.ball(cx,cy,cz,1.58,1.58,1.58,(x,y)=>mix(s===3?0xc6e7ff:0xff9f62,light,.57+.421*y),20,10);
 glow(mist,cx,cy,cz+1.37,4.31,light,.419);
 for(let i=0;i<7;i++){
  const x=(i-3)*6.84+1.17,z=-25.91-3.61*r(),y=7.63+r()*6.2;
  for(let j=0;j<5;j++){
   const u=j/4,k=sin(PI*u);
   crown(rock,x+(u-.5)*6.82,y+.379*k,z+sin(u*4),1.22+.981*k,.51+.869*k,1.53,ambient,fog,mix(fog,0xfff9dd,.76),j+i,9)
  }
 }
 if(s===3)for(let i=0;i<79;i++){
  const w=.019+r()*.041;
  sun.ball(r()*41-20,7.341+11*r(),-33.1,w,w*1.22,w,0xfff1d7,5,3)
 }
}

// In the shallows the current follows large curved seams in the limestone.
// All occupied points stay on the flat part of a shelf; the surface folds
// below the water between shelves. The channels never outline a square.
function shallows(o){
 const {s,cells,part,deep,water,stone}=o;
 const bed=part('水磨石滩'),pool=part('弯月池水'),shine=part('落在水里的霞光',null,true);
 const radiance=[0xf7c6ad,0xb9efcf,0xffb771,0xdbdbff][s];
 const seat=(x,z)=>hypot(x-clip(round(x),-3,3),z-clip(round(z),-3,3));
 function surface(x,z){
  const d=seat(x,z),r=hypot(x+.248*cos(z*.94),z-.217*sin(x*1.61));
  if(d<=.271)return 0;
  const a=atan2(z-.23,x+.188),g=.179*sin(3*a+.507*r)+.103*sin(1.61*x+.96*z);
  const band=max(0,cos((r+g)*3.916-.661))**1.43;
  const cross=max(0,cos(6*a+1.556*r+.48*sin(z*1.812)))**5;
  const shoal=smooth((r-3.384+.357*sin(3*a)+.187*cos(7*a+.78))/1.057);
  // Only the outlying stone shoulders broaden. Uneven wave-worn edges
  // keep a dark channel between them instead of a row of circular seats.
  const rim=smooth((r-3.052)/.923);
  const lip=rim*(.077+.022*sin(3*a+1.388*x)+.017*cos(2.33*z-.8*x));
  const width=smooth((d-.271-lip)/(.264+.045*rim)),groove=max(.718*band,.614*cross,shoal,.143*smooth((d-.459)/.21));
  return -.164*width*(groove+.025)-.157*smooth((d-1.027)/.568)
 }
 for(let z=-3;z<=3;z++)for(let x=-3;x<=3;x++)cells.push([x,0,z]);
 bed.patch(88,88,(u,v,i,j)=>{
  const x=(i-44)/8,z=(j-44)/8,y=surface(x,z);
  const chroma=.49+.15*sin(1.187*x-.82*z)+.16*cos(1.39*z+.11*x)+.069*sin(3.11*x+z*4.17);
  const dapple=.6+.235*cos(x*.89+z*.826)+.118*sin(3.55*x-1.762*z);
  let c=mix(s===3?0x669ab7:0x7dafab,stone,clip(.333+.717*chroma));
  const edge=smooth(-y/.052);
  c=mix(c,0xffe9b6,.225*max(0,1-abs(y+.023)/.017));
  const shoulder=smooth((hypot(x,z)-3.121)/.8)*smooth(1+y/.069);
  c=mix(c,s===3?0xd6ddec:0xffdea3,.31*shoulder);
  c=mix(c,0x307672,.46*edge);
  const moss=smooth((hypot(x,z)-2.63)/1.24)*clip(.35+.31*sin(3*x-.668*z));
  c=mix(c,s===3?0xcadce4:0x86ad6c,moss);
  return [x,y,z,tint(c,.91+.115*dapple+.041*noise(i,j))]
 });
 // The same water level continues through the lilies and under the viaduct.
 pool.patch(96,90,(u,v)=>{
  const x=32*(u-.5),z=29*v-16,h=.003*sin(2.73*x+5*z)+.003*cos(4.03*x-1.873*z);
  const r=hypot(x,z),shore=1-smooth((r-3.211)/3.97);
  const k=.422+.177*sin(1.55*x+.61*z)+.117*sin(.91*x-1.43*z)+.062*cos(6*z+.63*x);
  let c=mix(deep,water,clip(k+.18*shore));
  const gold=exp(-((x+.21*sin(3*z))**2)/2)*smooth((-z-1.11)/5.31);
  c=mix(c,radiance,gold*(.24+9*h));
  c=mix(c,0x164d63,.26*smooth((abs(x)-2.82)/2)*smooth((-z-4.226)/3.27));
  return [x,-.043+h,z,c]
 });
 // The play area is open to a larger body of water on the far shore.
 const far=part('彼岸的湖面');
 for(const [x,z,w,d] of [[0,-37,110,42],[-35.5,-1.5,39,29],[35.5,-1.5,39,29],[0,35,110,44]]){
  far.patch(11,9,(u,v)=>{
   const a=x+(u-.5)*(w+.23),b=z+(v-.5)*(d+.23);
   return [a,-.119,b,mix(deep,o.fog,.165+.51*smooth((hypot(a,b)-11.8)/23.6))]
  })
 }
 for(let j=0;j<2;j++){
  const r=random(4458+j*643),glints=part('水面的碎金',(node,t,st)=>{
   node.setPosition(.109*sin(t*.553+j*2.44),.0026*cos(t*.89+j),.045*sin(t*1.047+j)+.018*pulse(st));
  },true);
  for(let i=0;i<103;i++){
   const x=(r()-.5)*10.357,z=r()*14.18-8.25;
   if(surface(x,z)>-.073)continue;
   const l=.061+.323*r(),w=.008+.019*r(),y=-.026;
   const c=tint(z<-5.78?ivory:0xc1fff1,1,.23+.45*r());
   patch(glints,[x-l,y,z],[x,y,z-w],[x+l*.71,y,z-.015],[x+.051,y,z+w],tint(c,1,.01),c,tint(c,1,.01),c)
  }
 }
 // Sunlit veins are visible only in the damp hollows off the stone seats.
 for(let i=0;i<227;i++){
  const x=(noise(i,4)-.5)*8.446,z=(noise(i,41)-.5)*8.674,y=surface(x,z);
  if(seat(x,z)<.403||y<-.024)continue;
  const a=atan2(z,x)+PI*.5+.15*cos(1.63*x),dx=.081*cos(a),dz=.081*sin(a);
  tri(shine,[x-dx,y+.006,z-dz],[x+dx,y+.006,z+dz],[x-.1*dz,y+.007,z+.1*dx],
   tint(stone,1,.0),tint(0xf9f3d8,1,.15),tint(i%2?0x39545b:ivory,1,.51))
 }
 return {shine,surface}
}

// Paired fin strokes follow shallow arcs just beyond the last row. The dark
// tail and overlapping cream and vermilion patches are part of the same body.
function koi(o,side){
 const {part,s}=o;
 const track=(n,t,st)=>{
  const b=t*.483+1.74*side;
  n.setPosition(side*1.784+.573*sin(b),-.037+.008*sin(b*3.1),4.688+.328*cos(b));
  n.setRotationFromEuler(0,(atan2(.573*cos(b),-.328*sin(b))/D)+4*sin(2.98*t+side),2.6*sin(t*1.62+side))
 };
 const g=part('池畔的锦鲤',track);
 g.patch(14,15,(u,v)=>{
  const a=u*T,S=sin(a),C=cos(a),r=sin(PI*v)**.68*(.51+.73*v);
  const b=(v-.66)**2+(C*.166+.033)**2;
  const primary=side<0?0xeb572c:0xff9954;
  const scale=b<.021||v>.816||(.175<v&&v<.34&&C>.045)?primary:0xffedd9;
  return [C*r*.128+.032*(1-v)**2,S*r*.081,(v-.481)*.783,tint(scale,.66+.32*S-.066*C)];
 });
 for(let k of [-1,1]){
  g.ball(k*.068,.038,.272,.015,.021,.023,0x353447,6,3);
  tri(g,[k*.083,.028,.117],[k*.225,.026,-.089],[k*.077,.016,-.029],0xffbc77,0xffede3,0xffe2ba)
 }
 const tail=part('划开池水的尾鳍',(n,t,state)=>{
  track(n,t,state);
  const b=.483*t+1.74*side,u=atan2(.573*cos(b),-.328*sin(b))+4*D*sin(2.98*t+side);
  n.setPosition(side*1.784+.573*sin(b)-.343*sin(u),-.023,4.688+.328*cos(b)-.343*cos(u));
  n.setRotationFromEuler(0,u/D+(17+14*pulse(state))*sin(4.16*t),0);
 });
 for(let k of [-1,1])patch(tail,[0,.005,.051],[k*.126,.03,-.206],[k*.064,.038,-.162],[0,.009,-.107],0xff9d61,0xfff8da,0xffdd9c,0xd76934);
}

// A four-sail flower in a tilted bearing. The rotor turns in its OWN plane;
// the flywheel and masts stay in the same place through the camera move.
function windFlower(o,g,shine){
 const {part,s}=o,z=-7.231,y=2.197,tilt=-46*D;
 const base=[0,y,z],back=ae(base,0,.372*sin(tilt),-.372*cos(tilt));
 for(let k of [-1,1]){
  const foot=[k*.54,.344,z-.61],cap=ae(back,k*.11,-.11,-.093);
  g.tube(foot,cap,.118,.071,beam,10);
  g.tube(ae(foot,0,.026,.026),ae(cap,0,0,.03),.042,.025,gilt,6)
 }
 g.tube(ae(back,0,-.04,-.062),ae(base,0,.051,.051),.128,.109,brass,12);
 g.ball(...back,.244,.248,.247,ink,10,6);
 // A fixed bronze halo behind the translucent-looking enamel blades.
 const rimPoint=(a,r,d)=>[r*cos(a),y+r*cos(tilt)*sin(a)-d*sin(tilt),z+r*sin(tilt)*sin(a)+d*cos(tilt)];
 for(let j=0;j<4;j++){
  const a=j*PI*.5+.19;
  line(g,t=>rimPoint(a+t*1.204,1.374,-.21),.028,brass,17);
  line(g,t=>rimPoint(a+t*1.204,1.366,-.187),.015,ivory,17,4);
  for(let k=0;k<2;k++)g.ball(...rimPoint(a+1.204*k,1.36,-.196),.041,.047,.047,gilt,7,5);
  g.tube(rimPoint(a+.56,.223,-.283),rimPoint(a+.56,1.371,-.211),.025,.013,brass,5)
 }
 let rotation,phase=s*PI/2+.781,previous=0;
 const rot=part('一朵风花 · 四面彩帆',(node,t,state)=>{
  const dt=clip(t-previous,0,.094);previous=t;
  phase+=dt*(.321+.047*sin(t*.843)+pulse(state)*1.574+won(state)*.49);
  node.setPosition(...base);
  // Compose the constant bearing with the spin instead of precessing the axle.
  if(node.setRotation&&node.rotation?.clone){
   rotation ||= node.rotation.clone();
   const a=tilt*.5,b=phase*.5;
   rotation.x=sin(a)*cos(b);rotation.y=-sin(a)*sin(b);
   rotation.z=cos(a)*sin(b);rotation.w=cos(a)*cos(b);
   node.setRotation(rotation);
  }else node.setRotationFromEuler(tilt/D,0,phase/D)
 });
 rot.luminous=true;
 const palette=[
  [0x933b68,0xf57988,0xffdcbe],[0x087d79,0x46c4a2,0xc9f483],
  [0xc04730,0xff883f,0xffda71],[0x386395,0x7dcbe5,0xfffbee]
 ];
 for(let j=0;j<4;j++){
  const [shadow,color,tip]=palette[j],a=PI*j/2;
  const fn=(u,v,h=0)=>{
   const k=v*2-1,belly=max(0,sin(u*PI))**.525;
   const r=.116+1.23*u-(.055+.101*u)*k*k*belly;
   const angle=a-.794*u+k*(.205*(1-u)+.499*belly)+.054*sin(PI*v);
   return [r*cos(angle),r*sin(angle),.061+.267*belly*(.53-.66*k)+h];
  };
  for(const f of [-1,1])rot.patch(17,10,(u,v)=>{
   const l=.235+.667*max(0,sin(v*PI))+.126*sin(11*v-3*u);
   let c=mix(shadow,color,clip(l));
   c=mix(c,tip,smooth(u*.776+.24*(1-v)+.124*cos(5*PI*v)));
   const lift=.071*sin(PI*u)*sin(PI*v)*f;
   return [...fn(u,v,lift),f>0?c:tint(c,.66)];
  });
  for(const k of [0,1])line(rot,t=>fn(t,k),.022,k?0xe8a550:ivory,16);
  for(const v of [.24,.46])line(rot,t=>{
    const u=.13+.752*t;
    return fn(u,v,.071*sin(PI*u)*sin(PI*v)+.014);
   },v===.46?.019:.01,mix(tip,ivory,.64),13,4);
  // Glass studs catch the season's colour as the sails pass through the sun.
  const end=fn(.763,.742,.068);
  rot.ball(...end,.078,.077,.053,ivory,9,5);
  rot.ball(...ae(end,0,0,.042),.049,.049,.038,color,8,5);
 }
 const cap=(r,d,c)=>rot.ball(0,0,d,r,r,r*.48,c,19,9);
 cap(.328,.118,0x8d5337);cap(.299,.196,gilt);cap(.224,.268,0x26556a);
 cap(.177,.317,(x,y,z)=>mix(0x037889,0x95fcf4,clip(.64-.45*x+.32*y)));
 rot.ball(-.038,.083,.398,.057,.043,.017,0xffefaf,8,4);
 glow(shine,0,y+.23,z+.282,.392,0xffcd59,.15)
}

function chime(o,x,y,z,side){
 const {part,s}=o;
 const sway=part('迎风的琉璃铃',(n,t,state)=>{
  n.setPosition(x,y,z);
  const beat=pulse(state)*14;
  n.setRotationFromEuler(6*cos(t*1.77+side)+beat*.34,7*cos(t*2.24),(7+beat)*sin(t*2.39+side))
 });
 sway.luminous=true;
 const body=side<0?[0xff7854,0x45c9c2,0xff872a,0x71c8ff][s]:0xffad35;
 sway.tube([0,0,0],[0,-.355,0],.014,.015,brass,6);
 sway.turned(0,0,0,[[.042,-.264,brass],[.063,-.328,gilt],[.052,-.369,ink],[.127,-.421,body],
   [.152,-.531,ivory],[.153,-.607,body],[.176,-.628,brass],[.15,-.655,0x875229],[0,-.647,0x734334]],14);
 sway.ball(0,-.675,0,.057,.063,.057,gilt,7,5);
 sway.tube([0,-.682,0],[0,-.842,.072],.012,.01,brass,4);
 sway.patch(3,7,(u,v)=>{
  const x=(u-.5)*.151-.063*v;
  return [x,-.836-v*.456,.073+.172*v+.033*sin(v*PI*1.5),v>.813?gilt:u===0?ivory:body]
 })
}

function pavilion(o,shade){
 const {s,part,enamel}=o,g=part('听风回廊与琉璃瓦'),lights=part('灯火的倒影',null,true);
 const lamp=part('暮色里的纸灯');lamp.luminous=true;
 const curve=x=>-9.063+.0954*x*x;
 const height=x=>.633-.016*x*x;
 const blue=s===3?0x435b80:0x315b65;
 const drift=(x,t)=>s===3?.094+.043*cos(1.8*x+t*3):0;
 // A shallow bow bridge continues behind the flower. The bowed roof is
 // open at the centre so sky, vanes and the distant beacon remain visible.
 g.patch(72,4,(u,v)=>{
  const x=(u-.5)*10.01,y=height(x),z=curve(x);
  return [x,y,z+(v-.5)*1.227,mix(0xb56638,0xf7cf84,.45+.16*cos(x*16)+.26*v)]
 });
 for(let f of [-1,1]){
  g.patch(64,3,(u,v)=>{
   const x=(u-.5)*10.01;
   return [x,height(x)-.262*v,curve(x)+f*.612,v<.18?gilt:v<.7?red:beam]
  });
  line(g,t=>{const x=(t-.5)*10;return [x,height(x)+.41,curve(x)+f*.527]},.047,red,33);
  for(let i=-10;i<=10;i++){
   const x=i*.482,z=curve(x)+.527*f,y=height(x);
   g.tube([x,y,z],[x,y+.448,z],.042,.041,red,6);
   if(i%2===0)g.ball(x,y+.466,z,.061,.078,.062,gilt,7,4)
  }
 }
 for(let i=-4;i<=4;i++){
  const x=i*1.151,z=curve(x),y=height(x);
  for(let j of [-1,1])g.tube([x,-.37,z+.365*j],[x,y-.098,z+.365*j],.131,.098,beam,8);
  wash(shade,x,-.027,z,.661,.823,0x15374e,.68);
 }
 for(let side of [-1,1]){
  const eave=x=>2.09+.16*(x-2.95)**2+.29*max(0,x-3.57);
  for(const k of [1.735,3.11,4.19]){
   const x=k*side,z=curve(x);
   for(const d of [-1,1]){
    const q=z+.372*d;
    g.turned(x,0,q,[[.14,height(x),0x664b3b],[.118,height(x)+.241,brass],[.079,height(x)+.265,0xd0482c],
      [.075,eave(k)-.231,red],[.136,eave(k)-.129,gilt],[.146,eave(k)+.017,beam]],10);
    for(let dir of [-1,1])g.tube([x,eave(k)-.475,q],[x+.329*dir,eave(k),q],.035,.058,brass,6)
   }
  }
  const roof=(u,v)=>{
   const x=1.391+3.28*u,k=2*v-1,w=abs(k),h=eave(x)+.489*(1-w)**1.428+.088*w*w;
   return [side*x,h+drift(x,v),curve(x)+k*.997]
  };
  g.patch(42,16,(u,v)=>{
   const p=roof(u,v),c=s===3?mix(0x86a9c2,0xffeddb,.41+.287*v+.18*cos(u*11)):mix(blue,enamel,.44+.34*v+.177*cos(34*u));
   return [...p,tint(c,.893+.144*sin(PI*u)+.094*cos(21*PI*u))]
  });
  for(let i=0;i<=16;i++){
   const u=i/16;
   line(g,v=>roof(u,v),i%4?.019:.031,s===3?0xdce9e8:i%4?0x367677:brass,10)
  }
  for(let v of [0,.5,1]){
   line(g,u=>roof(u,v),.068,blue,18,7);
   line(g,u=>ae(roof(u,v),0,-.061,0),.039,gilt,18,5);
   if(v!==.5)line(g,u=>ae(roof(u,v),0,-.137,0),.081,beam,18,6)
  }
  for(const k of [1.72,3.618,4.302]){
   const x=side*k,z=curve(k)+.772,y=eave(k)-.399;
   lamp.tube([x,y,z],[x,y+.431,z],.017,.014,brass,5);
   lamp.turned(x,y,z,[[.046,-.223,beam],[.152,-.182,0xf49238],[.178,-.069,0xffdc6e],[.157,.09,ivory],
    [.098,.171,0xf37b41],[.084,.223,beam]],12);
   glow(lights,x,y-.045,z+.106,.422,0xffbc47,s===3?.63:.28);
   wash(lights,x,-.021,z,.244,1.13,0xffb946,s===3?.72:.37)
  }
  chime(o,side*2.382,eave(2.382),curve(2.382)+1.03,side)
 }
 g.turned(0,0,-7.61,[[1.13,-.262,0x245965,.839],[1.181,.056,0x88a59c,.846],[1.117,.13,0xf4d282,.792],
   [.997,.176,0x467a72,.736],[.942,.33,0x8aa78a,.688],[.851,.378,ivory,.637],[0,.382,0xd49743]],27);
 wash(shade,.27,-.026,-7.35,1.29,.978,0x183551,.65);
 windFlower(o,g,lights);
}

// Reminders of the journey, at real distances on the far shore. The balloon
// can cross the beacon during orbit but neither enters the playing square.
function harbour(o){
 const {part,s}=o,b=part('回望海边的灯塔'),x=2.597,z=-15.71;
 const signal=part('隔水的灯火',null,true),lantern=part('夜航的灯室');lantern.luminous=true;
 for(let j=0;j<9;j++){
  const a=T*j/9;
  crown(b,x+1.13*cos(a),.16,z+.777*sin(a),1.42,.814,1.24,0x243f56,0x41647a,0x729879,a)
 }
 b.turned(x,.353,z,[[1.105,0,0x4c6081],[.973,.44,0x7c8a81],[.766,.608,0x7daf67],[.627,.639,ivory],
  [.54,.722,blueStone],[.539,1.039,0xb75237],[.509,1.112,ivory],[.41,2.21,0xfff7d3],[.403,2.241,red],
  [.372,2.748,0xc35842],[.365,2.76,0xffe8bc],[.334,3.439,ivory],[.554,3.51,blueStone],
  [.564,3.623,0x5e7790],[.367,3.644,brass]],18);
 lantern.turned(x,3.995,z,[[.352,0,0xe58a42],[.352,.609,0xfff19e]],13);
 for(let j=0;j<8;j++){
  const a=j*T/8,p=arc(x,3.954,z,.348,a);
  b.tube(p,ae(p,0,.791,0),.038,.032,ink,5)
 }
 for(let j=0;j<3;j++){
  const a=.86+.57*j;
  b.ball(...arc(x,1.911+.681*j,z,.459-.047*j,a),.091,.169,.096,ink,7,5)
 }
 b.turned(x,4.59,z,[[.514,0,0x273c56],[.529,.076,0x286075],[.396,.216,0x3c8594],
   [.21,.454,0x529197],[.081,.497,brass],[0,.802,gilt]],17);
 glow(signal,x,4.28,z+.34,.979,0xffad3f,s===3?.835:.479);
 const balloon=part('从岛上飘来的信',(n,t,state)=>{
  n.setPosition((s%2?-4.6:-1.728)+.871*sin(t*.156),5.384+.271*sin(t*.283)+.101*pulse(state),-17.62+.683*cos(t*.211));
  n.setRotationFromEuler(0,11*sin(t*.173),4*sin(t*.583))
 });
 for(let i=0;i<12;i++){
  balloon.patch(3,10,(u,v)=>{
   const a=T*(i+u)/12,w=.928*(.17*(1-v)+sin(PI*v)**.701)*(.688+.463*v)*(.95+.061*sin(PI*u));
   const c=i%3===0?0x349494:i%3===1?0xffe5af:0xf07941;
   return [w*cos(a),2.322*v,w*sin(a),tint(c,.86-.126*cos(a)+.126*v+.074*sin(u*PI))]
  })
 }
 for(let i=0;i<4;i++)balloon.tube(arc(0,-.442,0,.18,i*PI*.5),arc(0,.153,0,.316,i*PI*.5),.019,.021,0x55423d,4);
 balloon.turned(0,-.706,0,[[.156,0,beam],[.219,.259,0xac6c3c],[.221,.307,gilt]],9)
}
const blueStone=0x405774;

// Lotus pads are rolled up a little on the sun-facing rim, with a cut from
// the edge down to the petiole. Separate nested cups hold the flowers.
function lotus(o,g,shade,x,z,w,seed,flower){
 const s=o.s,y=-.02;
 const color=s===3?0x5896a5:s===2?0x919136:0x459453;
 g.patch(16,3,(u,v)=>{
  const a=seed+u*(T-.347),k=w*v*(1+.06*sin(4*a));
  const h=y+.041*v*v+.007*sin(a*3);
  return [x+cos(a)*k,h,z+sin(a)*k*.881,mix(0x225b5a,color,.39+.387*v+.21*cos(a))]
 });
 wash(shade,x+.043,-.026,z+.078,w*1.22,w*1.096,0x14354d,.678);
 if(!flower)return;
 const p=[x+.179*w,.059,z-.134*w];
 if(s===3){
  const h=w*.79;
  for(let j=0;j<6;j++){
   const a=T*j/6;
   const tip=ae(p,.59*w*cos(a),h,.59*w*sin(a));
   tri(g,p,tip,ae(p,.21*w*cos(a+.57),.14,.21*w*sin(a+.57)),0x307b9c,0xe5fff4,0x74d8ff)
  }
 }else{
  for(let j=0;j<9;j++){
   const a=seed+2.398*j;
   const C=cos(a),S=sin(a);
   g.patch(4,4,(u,v)=>{
    const r=w*v*(j<5?.68:.463),b=w*(2*u-1)*.226*sin(v*PI);
    const c=mix(j<5?0xd8576b:0xff9d79,0xfff7ed,.224+.714*v);
    return [p[0]+r*C-b*S,.047+w*((j<5?.69:.93)*v-.142*sin(PI*v))+.23*abs(b),p[2]+r*S+b*C,c]
   })
  }
 }
 g.ball(...ae(p,0,w*.604,0),w*.18,w*.186,w*.18,0xffcf53,7,4);
}

function banks(o,m){
 const {r,s,part,leaf,under,light,bloom}=o;
 const woods=part('庭中的老树与水边花荫'),near=part('菖蒲、青苔与溪畔小石'),deck=part('浮叶和重瓣睡莲');
 for(let k of [-1,1]){
  for(let j=0;j<6;j++){
   const x=k*(4.625+j*1.4+1.2*r()),z=-7.97-4.83*r(),h=2.91+3.628*r();
   crown(woods,x,-.314,z,2.766,1.292,2.11,0x2a5366,0x5f9996,0x71975c,j);
   tree(o,woods,x,.36,z,h,2*j+k,j<2)
  }
  for(const [x,z,h,seed] of [[4.579,-6.897,3.931,3.2],[5.195,-5.971,2.836,1.56]]){
   crown(near,x*k,-.156,z,1.067,.573,1.22,ink,0x377668,0x7f9e61,seed);
   tree(o,woods,k*x,.221,z,h,3.4*k+seed,true)
  }
  for(let j=0;j<19;j++){
   const z=-6.25+.654*j,x=k*(4.69+.216*sin(j*.95)+.27*r()+.268*smooth((-z-2.48)/.68));
   const h=.36+.505*r();
   crown(near,x,-.195,z,1.034,h,.896,0x224859,0x568572,s===3?0xe2f0ee:0x9ead62,j,9);
   const w=.759+.51*r();
   crown(near,x+1.53*k,-.411,z,w*1.891,h+.41,w*1.362,0x1b5056,0x357972,s===3?0x9fc0d2:0x85ab58,j*.267,8);
   for(let i=0;i<6;i++)blade(near,[x-.41*k,.06,z],i*2.398+j,.059,.186+.253*r(),.179+.317*r(),0x1b6758,0x9cbd60);
   if(j%2===0){
    const a=x-.403*k;
    crown(near,a,.055,z,.351,.212,.299,0x204858,0x526b6d,s===3?0xd3e5ed:0x91a063,j,7);
    if(s!==3)blossom(near,[a,.249,z],j,.168,bloom,s===1?6:5)
   }
  }
  for(let j=0;j<6;j++){
   const x=k*(2.69+r()*.969),z=4.047+2.566*r();
   lotus(o,deck,m.shine,x,z,.242+.176*r(),r()*T,j%2===0)
  }
  for(let j=0;j<4;j++){
   const z=-5.961-.441*r(),x=k*(2.367+j*.412);
   lotus(o,deck,m.shine,x,z,.276+r()*.147,1.751*j,j%2===1)
  }
  koi(o,k)
 }
 // Low rocks encircle the pool at a distance, leaving the approach open.
 for(let j=0;j<25;j++){
  const x=(j-12)*.964,z=9.616+.326*sin(j*1.23);
  crown(near,x,-.426,z,1.634,.692+.31*r(),1.526,0x1e526c,0x468379,0x81a570,j,8)
 }
 for(let j=0;j<24;j++){
  const x=(j%2?1:-1)*(1.48+r()*1.923),z=4.112+.893*r();
  const w=(.039+.064*r())*(s===2?1.76:1);
  if(m.surface(x,z)<-.06)blade(deck,[x,-.02,z],T*r(),.426*w,w,.026,s===0?0xfd9ca2:s===1?leaf:s===2?0xcd4c2e:0xc9ebff,s===2?gilt:ivory)
 }
}

// Four local winds: petals, fireflies, fallen leaves and soft snow. Particles
// are scattered out beyond the goal strip. A gust follows the last match.
function seasons(o){
 const {s,part}=o,r=random(11237+s*705);
 for(let j=0;j<3;j++){
  const flight=part(['桃花吹雪','萤火与晚风','随风翻转的红叶','一庭新雪'][s],(node,t,state)=>{
   const strength=pulse(state),v=(t*(s===3?.118:.138)+j/3)%1;
   if(s===1){
    node.setPosition(.229*sin(t+j)+strength*.064,.252*cos(1.13*t+j),.207*sin(t*.672+2*j));
    const k=.62+.369*cos(t*1.21+j);
    node.setScale(1,k,1)
   }else{
    const k=smooth(v*7)*smooth((1-v)*7);
    node.setPosition(.712*sin(v*T+j)+v*.867+strength*.284,4.882-6.249*v,.236*cos(T*v-j));
    node.setRotationFromEuler(2.98*sin(7*v),4.8*sin(5*v+j),4.387*cos(4*v+j));
    node.setScale(1,k,1)
   }
  });
  for(let i=0;i<(s===3?42:17);i++){
   const x=13.2*r()-6.6,z=-7.034-3.542*r(),y=s===1?.614+2.461*r():1.129*r()-.441,w=.039+.046*r();
   if(s===1||s===3){
    const a=s===1?w*.519:w*.393;
    flight.ball(x,y,z,a,a*1.17,a,s===1?0xfff782:0xfffbec,5,3)
   }else blade(flight,[x,y,z],r()*T,w*.722,w*1.982,.052*sin(i),s===0?0xe36789:0xc92338,s?0xffbd31:0xfff0dd)
  }
 }
 // A pair of swallows keeps following the last balloon out of the garden.
 if(s<3)for(let k=0;k<2;k++){
  function wing(node,t,state,side){
   const a=t*.387+k*.291;
   node.setPosition(4.216*sin(a)-.123*k,4.738+.524*cos(a*3.349)+.48*k,-11.941+1.871*cos(a));
   node.setRotationFromEuler(4*cos(3*a),16*cos(a),side*(16+34*sin(t*10.6+.58*k)+7*pulse(state)))
  }
  for(let side of [-1,1]){
   const wingtip=part('燕子掠过花廊',(n,t,state)=>wing(n,t,state,side));
   tri(wingtip,[0,0,.112],[.217*side,.069,0],[0,0,-.091],ink,0x395e6f,ink);
   tri(wingtip,[.217*side,.069,0],[.404*side,.101,-.149],[0,0,-.091],0x395e6f,ink,ink);
   tri(wingtip,[0,0,.061],[.077*side,-.019,-.19],[0,0,-.097],ink)
  }
 }
 if(s>=2){
  const light=part('灯船在水上的倒影',null,true);
  const deck=part('许愿灯船',(n,t,st)=>n.setPosition(.156*sin(t*.475),.017*cos(1.461*t)+.018*pulse(st),.077*cos(t*.516)));
  deck.luminous=true;
  for(const [x,z] of [[-2.726,-6.05],[1.766,-6.38],[.567,4.83],[-2.482,5.917]]){
   deck.turned(x,0,z,[[.149,-.083,ink,.226],[.216,.011,0x9f4d35,.244],[.186,.071,gilt,.218],[0,.071,brass]],10);
   deck.turned(x,.065,z,[[.079,0,beam],[.103,.04,0xea7342],[.09,.221,0xffea8c],[.107,.248,0xffae4a],[.037,.261,beam]],8);
   deck.ball(x,.382,z,.023,.069,.023,ivory,7,4);
   glow(light,x,.241,z,.298,0xffb254,.56);
   wash(light,x,-.015,z+.071,.318,.591,0xff9a4a,.41)
  }
 }
 // The four-colour glints turn up near the water after a match. Their
 // radii expand around the flower, away from any movable or target item.
 const echo=part('风过花心',(n,t,state)=>{
  const u=1-pulse(state);
  const k=won(state)?1+.046*sin(3*t):.001+(1.18+.055*u)*smooth(u*2.7)*smooth((1-u)*3.7);
  n.setPosition(0,2.187,-7.23);
  n.setRotationFromEuler(-46,0,0);
  n.setScale(k,k,k)
 },true);
 for(let j=0;j<18;j++){
  const a=T*j/18,r=1.53+.25*rnd(j),w=.052+.081*rnd(j+11);
  const center=[r*cos(a),r*sin(a),.104],c=tint(j%2?0xffe499:0xfffae2,1,.684);
  for(let i=0;i<8;i++){
   const at=k=>ae(center,w*cos(k*PI/4)*(k%2?.217:.758),w*sin(k*PI/4)*(k%2?.233:1),-.034);
   tri(echo,center,at(i),at(i+1),c,tint(c,1,.07),tint(c,1,.07))
  }
 }
 function rnd(i){return noise(i,s+.389)}
}
W.locations ||= {};
W.locations.windcourt=function(stage){
 const o=garden(stage);
 skyline(o);harbour(o);
 const m=shallows(o);
 banks(o,m);pavilion(o,m.shine);seasons(o);
 return o.done()
};
})(window.WindSpace);
