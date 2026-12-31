/* 晨雾面包房 · twenty minutes before the ferry.
 * The oven, bench and the harbour visible through the opening are neighbours
 * in the same world. All profiles, including the sill at the spring of
 * the arch, are swept from one opening. No background or baked screen art. */
(function(W){
'use strict';
const {PI,sin,cos,sqrt,atan2,hypot,exp,pow,abs,min,max,floor}=Math,T=PI*2;
const {Shape,random,clip,smooth,tint,mix}=W;
const {morning,value,ease,mount,slab,bench,basket,bread,flower,spray,pulse}=W.breakfast;
const ROLLER=[2.446,.335,-6.23];
const interp=(a,b,v)=>a+(b-a)*v;
function arch(g,x,sill,z,r,spring,profile,n=36){
 const h=spring-sill;
 g.patch(n+2,profile.length-1,(u,v,i,j)=>{
  const [offset,p,c]=profile[j],a=PI*clip((i-1)/n),k=r+offset;
  const light=(i===0||i===n+2)?.846-.082*cos(a):.867-.061*cos(a)+.108*sin(a);
  return [x+k*cos(a),spring+k*sin(a)-(i===0||i===n+2?h:0),z+p,tint(c,light)]
 })
}
function vault(g,x,sill,z,r,spring,left,right,top,c){
 const h=top-sill;
 const plaster=(u,v)=>{
  const glow=ease(.687,9.68,u-x+5.97)*.12;
  return tint(c,.834+glow+.116*(v-sill)/h-.104*exp(-.228*(u-x+6.575)**2-.14*(v-4.28)**2)+.027*value(u,v))
 };
 for(const [a,b] of [[left,x-r],[x+r,right]]){
  g.patch(8,14,(u,v)=>{
   const i=interp(a,b,u),j=interp(sill,top,v);
   return [i,j,z,plaster(i,j)]
  })
 }
 g.patch(36,8,(u,v)=>{
  const i=x+r*cos(PI*u),j=interp(spring+r*sin(PI*u),top,v);
  return [i,j,z,plaster(i,j)]
 })
}
function aura(g,x,y,z,w,h,c,a){
 g.patch(24,6,(u,v)=>[x+v*w*cos(T*u),y+v*h*sin(T*u),z,tint(c,1,a*(1-smooth(v))**2)])
}
function skyline(o){
 const {s,part,mist,sun,sea,haze,shift,flax,core}=o;
 const coast=part('窗外 · 朝雾里的岛'),water=part('海湾 · 香槟色浪涌');
 const glow=part('海天薄雾',true),R=random(17669),Y=-1.083;
 const sx=-.658+sun*11.734,sy=6.452+sun*8.15;
 // The strip of sun is reflected through the gap at the breakwater.
 const pearl=shift(0xffd99c,0xfff9c6);
 glow.ball(sx,sy,-72,2.91,2.91,2.91,(x,y,z)=>tint(mix(pearl,0xfff5cb,.13+.47*clip(y+1)),1,.98),32,16);
 aura(glow,sx,sy,-68.53,15.54,15.54,pearl,.716-.266*sun);
 const ripples=part('航道上的反光',true,(n,t)=>{
  const a=s.reduced?0:t;
  n.setPosition(.128*sin(.796*a),.0024*sin(1.474*a),.107*sin(.524*a))
 });
 const swell=(u,v)=>.482*sin(13.247*v+13*u)+.24*sin(125*v)+.301*cos(17.293*u+46*v);
 // Travel on the actual two triangles of this cell. The distant glitter
 // and the skiff share the very same water surface at any display scale.
 function surface(x,z){
  const u=(x/154+.5)*68,v=(z+83)*61/70,i=floor(u),j=floor(v),a=u-i,b=v-j;
  const h=(r,f)=>water.positions[(f*69+r)*3+1];
  return (1-max(a,b))*h(i,j)+min(a,b)*h(i+1,j+1)+abs(a-b)*(a>b?h(i+1,j):h(i,j+1))
 }
 water.patch(68,61,(u,v)=>{
  const x=(u-.5)*154,z=-83+v*70;
  const glint=exp(-((x-.17*sx+.108*z)**2)/(.05*z*z+2.744));
  const q=swell(u,v);
  const base=mix(mist,mix(sea,0x307789,.39),.21+sqrt(v)*.848);
  return [x,Y-.13*v+.041*q,z,tint(mix(base,pearl,(.116+.348*glint)*(.696-.27*sun)),.987+.023*q)]
 });
 for(let i=0;i<360;i++){
  const a=R(),z=-59+a*40,x=R()*60-29.21;
  const mid=exp(-((x-.17*sx+.108*z)**2)/(.017*z*z+2.3));
  const y=.009+R()*.009,w=.17+R()*.943,h=.066+R()*.241;
  // Tiny brush-shaped glints with a single bright spine. From inside
  // the bakery even the nearest ones are only a few pixels across.
  ripples.patch(4,2,(u,v)=>{
   const a=u*2-1,crest=(1-a*a);
   const X=x+a*w,Z=z+crest*((v-.5)*h*1.329+.049*a);
   return [X,surface(X,Z)+y,Z,tint(mid>.26?pearl:0xf1fbec,1,(.189+mid*.798)*crest*(1-abs(2*v-1)))]
  })
 }
 for(const [x,z,h,r,c]of [[-18.68,-56,5.147,23.211,.533],[28.93,-62,8.43,24.923,.331],[20.083,-42,6.311,14.013,.572],[-13.3,-34,3.43,9.828,.794]]){
  const col=mix(haze,0x427974,c);
  coast.patch(32,16,(u,v)=>{
   const a=u*T,b=v*.5*PI;
   const l=(1+.083*sin(a*5.263+.731)+.051*cos(a*7))*r*cos(b);
   const X=x+l*cos(a),Z=z+.443*l*sin(a);
   return [X,Y-.266+h*sin(b)*(.899+.233*sin(.461*X+.35*Z)+.096*value(X*.5,Z*.5)),Z,
    tint(mix(mist,col,.78+.152*v),.984+.079*cos(2.87*a)+.048*v)]
  });
  coast.ball(x,Y-.213,z,r*1.053,.514,r*.512,mix(col,mist,.564),24,7)
 }
 const beacon=new Shape,trim=shift(0xae6146,0xd75d38),slate=shift(0x426373,0x286674);
 const X=0,Z=0;
 beacon.box(X+4,Y+.562,Z,13.945,1.281,2.182,slate);
 beacon.box(X+4,Y+1.18,Z,14.041,.276,2.259,flax);
 // A copper-coloured cupola seen beyond the rolled-up awning.
 const peach=shift(0xb26857,0xd68358),stone=shift(0xc49378,0xebbb85);
 beacon.turned(X,Y+1.29,Z,[[1.662,0,core],[1.638,.35,stone],[1.482,2.21,stone],[1.431,3.07,stone],
  [1.443,3.128,flax],[1.487,3.364,flax],[1.378,3.403,peach],[1.298,3.49,stone],
  [1.302,5.328,stone],[1.427,5.453,flax],[1.427,5.571,peach],
  [1.162,5.669,peach],[1.139,6.207,peach],[.943,6.75,peach],[.608,7.117,peach],[.216,7.268,shift(0x97624d,0xae6b4f)],
  [.13,7.897,flax],[0,8.184,slate]],24);
 for(let i=0;i<8;i++){
  const a=T*i/8,x=X+1.299*sin(a),z=Z+1.299*cos(a);
  beacon.box(x,Y+5.506,z,.498,1.074,.069,slate,a);
  beacon.ball(x,Y+6.043,z,.23,.264,.216,slate,9,5)
 }
 beacon.box(X,Y+2.043,Z+1.496,.666,1.52,.287,slate);
 for(let i=0;i<5;i++){
  const a=X+2.42+i*2.011,y=2.202+1.4*R(),w=2.154+.627*R();
  beacon.box(a,Y+1.154+y/2,Z-.328,w,y,2.112,i%2?stone:flax);
  beacon.box(a,Y+1.201+y,Z-.253,w+.177,.26,2.364,peach);
  for(let n=0;n<2;n++)beacon.box(a+(n?1:-1)*.464,Y+.039+y,Z+.773,.49,.876,.154,slate)
 }
 mount(part('防波堤的钟楼'),beacon,5.991,Y*(1-.675),-32.381,.675,-.252);
 const skiff=(n,t,hull)=>{
  const a=s.reduced?0:t,x=1.263+1.74*sin(.174*a+.164),z=-24.362;
  n.setPosition(x,surface(x,z)+(hull?.012+.023*sin(a*1.314):.018),z);
  n.setScale(.73,.73,.73);
  n.setRotationFromEuler(hull?1.67*sin(a*1.254):0,-19.3,hull?1.24*sin(1.03*a):0)
 };
 const trace=part('小船 · 吃水处的暗纹',true,(n,t)=>skiff(n,t,false));
 trace.fade(0,0,.088,2.648,1.266,0x15555e,.824,28);
 // Dark reflection of the cabin and a short blue-white break on the bow.
 for(const [x,z,r,d,c] of [[-.21,.491,1.204,.383,0x29606c],[-.688,1.043,.638,.182,0x945143]]){
  trace.fade(x,.002,z,r,d,c,.521,16)
 }
 for(const side of [-1,1]){
  trace.patch(28,3,(u,v)=>{
   const a=side*PI*u,r=1.251+.478*v+.041*cos(7*a);
   return [r*cos(a),.006,.316*r*sin(a),tint(0xb9efea,1,(1-v)*(.486+.233*sin(4*a)))]
  })
 }
 const boat=part('晨航渡船',false,(n,t)=>skiff(n,t,true));
 boat.turned(0,0,0,[[1.008,-.283,core,.291],[1.782,.337,trim,.658],[1.839,.433,flax,.692],[0,.439,flax]],19);
 boat.box(-.189,.78,0,1.774,.801,.889,flax);boat.box(-.189,1.192,0,2.012,.103,.99,slate);
 for(let i=-1;i<2;i++)boat.box(-.169+.503*i,.822,.476,.378,.347,.061,slate);
 boat.tube([-.496,1.17,0],[-.496,2.14,0],.147,.147,trim,12);
 boat.tube([.738,.465,0],[.738,2.483,0],.033,.033,slate,6);
 boat.panel([.727,2.462,.03],[.207,2.292,.03],[.225,2.173,.03],[.727,2.103,.03],trim);
 const clouds=part('朝霞镶边',true);
 for(const [x,y,z,r]of [[-22,6,-43,6.09],[23.2,13.86,-54,5.71],[5.819,19.67,-48,4.64]]){
  for(let j=0;j<7;j++){
   const u=j/6,b=.277+.582*sin(PI*u),cr=.73+R()*.376;
   clouds.ball(x+r*(u-.5)*3.9,y+b*r*.273,z+r*.22*R(),r*b*cr,r*b*.693,r*b*.864,tint(0xfff3d8,1,.764),14,8)
  }
 }
}
function windowBay(o){
 const {part,s,shift,wood,beam,core,chalk,flax,cool,teal,leaf,light}=o;
 const x=1.926,r=3.692,y=.414,z=-11.39,h=3.685,zz=z+.527;
 const wall=part('灰泥墙 · 向东的窗洞'),join=part('窗台、横梁与山墙');
 const gold=shift(0xd78e43,0xe4a251),white=shift(0xf5d798,0xffedba);
 vault(wall,x,y,z,r,h,-22,22,21,flax);
 wall.panel([-22,y,z],[-22,-3.355,z],[22,-3.355,z],[22,y,z],chalk,shift(0xb17d5b,0xc28554));
 arch(join,x,y,z,r,h,[[.304,0,beam],[.292,.08,wood],[.238,.128,white],[.131,.107,wood],
  [.012,.038,beam],[-.017,.012,core],[-.081,-.485,wood],[-.126,-.569,white],[-.124,-.832,core]]);
 slab(join,x,y-.268,z+.034,r*2+.978,.312,1.261,.118,beam,wood,core);
 join.box(x,y-.422,z+.009,2*r+.38,.166,.671,core);
 for(const sign of [-1,1]){
  const X=x+sign*(r+.426);
  join.box(X,-1.272,z+.149,.236,3.583,.54,beam);
  join.box(X,4.253,z+.124,.246,8.076,.543,beam);
  for(const dy of [-.432,3.884,8.518])join.box(X,dy,z+.237,.418,.129,.671,wood)
 }
 join.box(0,8.376,z+.159,44,.428,.571,beam);
 join.box(0,8.144,z+.246,44,.081,.632,wood);
 for(let j=-4;j<=4;j++)join.box(5.576*j+x,14.72,z+.156,.37,12.48,.561,beam);
 for(let j=-3;j<=3;j++){
  const X=x+5.576*j;
  join.tube([X+1.664,8.501,z+.31],[X,10.278,z+.31],.119,.143,wood,6);
  join.tube([X-1.664,8.501,z+.31],[X,10.278,z+.31],.119,.143,wood,6)
 }
 join.box(0,11.586,z+.253,44,.505,.615,beam);
 // The fan and the small opening windows have a common sill. No glass
 // quad is placed across the view, so dawn fog ends at the masonry.
 join.box(x,h-.068,z-.121,2*r,.13,.27,beam);
 join.box(x,h-.016,z+.034,2*r,.033,.117,wood);
 const peg=shift(0x946041,0x97623b);
 arch(join,x,h,z-.133,.607,h,[[.032,0,wood],[-.035,.068,peg],[-.073,-.015,core]],23);
 for(const a of [1,2,3,4].map(i=>PI*.2*i)){
  const p=t=>[x+t*cos(a),h+t*sin(a),z-.121];
  join.tube(p(.585),p(r),.051,.036,peg,7)
 }
 for(const side of [-1,1]){
  const d=x+side*(r-1.23);
  join.box(d,(y+h)*.5,z-.139,.123,h-y,.156,beam);
  join.box(d-.034,(y+h)*.5,z-.041,.021,h-y,.064,wood);
  const shutter=part(side===-1?'百叶 · 炉边':'百叶 · 海边',false,(n,t)=>{
   const a=s.reduced?1:ease(.15,2.88,t);
   n.setPosition(x+side*(r-.109),y+.074,z+.144);
   n.setRotationFromEuler(0,side*(34.8+61.7*a),0)
  });
  const len=1.239;
  for(const u of [.084,len-.05])shutter.box(-side*u,1.534,0,.123,3.081,.133,cool);
  for(const dy of [.084,1.505,2.987])shutter.box(-side*len*.5,dy,0,len,.139,.153,teal);
  for(let j=0;j<15;j++){
   const a=.266+.181*j;if(abs(a-1.51)<.16)continue;
   shutter.panel([-side*.131,a+.084,-.084],[-side*1.137,a+.084,-.084],[-side*1.137,a-.084,.081],[-side*.131,a-.084,.081],teal,cool)
  }
  for(const dy of [.418,2.594])shutter.box(-side*.125,dy,.09,.25,.089,.062,core)
 }
 const rail=part('抹布钩与窗前的香草');
 for(let j=0;j<3;j++){
  const X=x+r-.311-j*.437,B=j===1?.241:.17;
  rail.turned(X,y+.044,zz-.377,[[B*.73,0,core],[B,.313,cool],[B+.024,.319,teal],[B+.029,.394,teal],[B*.822,.423,cool],[0,.4,core]],14);
  for(let i=0;i<15;i++){
   const a=2.39996*i+j,f=.68+.29*sin(i*1.712);
   const x0=X+B*.673*cos(a),p=zz-.377+B*.673*sin(a);
   rail.tube([X,y+.43,zz-.376],[x0,y+.309+f,p],.014,.009,leaf,5);
   spray(rail,x0,y+.258+f,p,.31+.19*f,a,.327+.48*sin(i*.68),i%3===0?light:leaf,.423)
  }
 }
 const shade=part('窗棂的照影',true);
 shade.fade(x+r-.761,y+.062,zz-.33,1.33,.431,core,.412);
 for(const side of [-1,1]){
  join.box(x+side*(r+.55),-.328,z+.178,.327,1.192,.527,core);
  join.tube([x+side*(r+.55),-1.027,z+.224],[x+side*(r+.55),-.218,z+.658],.108,.107,wood,6)
 }
 W.brushSurface(join,'plank',.681);W.brushSurface(wall,'felt',.296)
}
function knead(o){
 const {part,s,shift,core,beam,wood,flax,chalk,cool,teal,shade}=o;
 const target=ROLLER.slice(),[x,y,z]=target,r=.274;
 pulse(o,target);
 // Screen displacement on this board section is 48.46 design
 // pixels per world unit. The wood rolls as far as the hand moved,
 // with an elastic stop at each end of the oval. No hidden winding
 // accumulates after a long drag against the end of the board.
 const grip=s.hand,spin=s.turnStep,limit=.967/r;
 s.hand=(op,h,v,t)=>{
  if(op==='move'&&s.held&&!s.reduced&&s.exitAt<0){
   const dt=clip(t-s.lastWhirl,.012,.099);
   const next=clip(s.angle+(h-s.x)/(48.464*r),-limit,limit);
   s.spin=clip(.46*s.spin+.54*(next-s.angle)/dt,-9,9);
   s.x=h;s.y=v;s.angle=next;s.lastWhirl=t;return
  }
  const releasing=op==='end'&&s.held&&s.exitAt<0&&!s.reduced;
  const tap=releasing&&hypot(h-s.startX,v-s.startY)<8;
  grip(op,h,v,t);
  if(!releasing)return;
  if(tap)s.spin=(s.angle>0?-1:1)*5.56;
  else if(abs(s.angle)>.984*limit&&s.angle*s.spin>=0)
   s.spin=-Math.sign(s.angle)*min(1.423,abs(s.spin)*.218)
 };
 s.turnStep=t=>{
  spin(t);
  if(abs(s.angle)>limit){
   s.angle=clip(s.angle,-limit,limit);
   s.spin=-s.spin*.124
  }
 };
 const support=part('面案 · 活页板与托架'),tableShade=part('案边 · 粉与光',true);
 slab(support,2.309,-.286,-6.864,3.989,.263,3.141,.199,beam,wood,core);
 for(const X of [.832,3.728]){
  support.box(X,-.401,-6.784,.17,.292,3.896,beam);
  support.tube([X,-3.173,-7.76],[X,-.39,-7.76],.226,.211,beam,9)
 }
 // Rising dough softly yields at the roller. Stop at the flour lip.
 const bank=part('面饼 · 麦芯');
 bank.turned(x,-.022,z,[[0,0,wood,.6],[1.209,.007,wood,.681],[1.29,.039,chalk,.698],
  [1.165,.081,flax,.632],[.514,.081,flax,.327],[0,.081,flax]],38);
 tableShade.fade(x,-.014,z,1.57,.914,shade,.37);
 const pin=part('擀杖 · 枫木圆芯',false,(n,t,v)=>{
  s.step(t,v);
  const disp=r*s.angle;
  s.roll=disp;target[0]=x+disp;s.beckon[0]=x+disp;
  n.setPosition(x+disp,y,z);
  n.setRotationFromEuler(0,0,-disp*180/(PI*r))
 });
 const ends=[[-1.453,.034,core],[-1.415,.123,cool],[-1.302,.14,teal],[-.982,.097,cool],
  [-.864,.093,core],[-.849,.227,beam],[-.78,.269,wood],[-.704,r,wood],[-.673,r,chalk],
  [-.617,r,beam],[-.591,r,wood],[0,r,wood]];
 for(let i=ends.length-2;i>=0;i--){const e=ends[i];ends.push([-e[0],e[1],e[2]])}
 pin.patch(26,ends.length-1,(u,v,i,j)=>{
  const [d,b,c]=ends[j],a=T*u;
  return [cos(a)*b,sin(a)*b,d,tint(c,.929+.098*sin(a)+.034*cos(9*a+d)+.017*sin(18*a+d*.35))]
 });
 const cast=part('案上柔影',true,(n,t)=>{
  n.setPosition(x+s.roll,y-r+.013,z);
  n.setScale(1-.126*min(1,abs(s.roll)),1,1)
 });
 cast.fade(.041,0,.032,.341,.826,core,.402,17);
 cast.fade(0,.002,0,.163,.742,core,.472,16);
 // Keep just the very short puff caused by rolling the pin.
 const flicker=part('面粉浮起',true,(n,t)=>{
  const m=s.reduced?0:1-ease(.108,.617,t-s.flash);
  n.active=m>.001;
  if(n.active){
   n.setScale(.937+.13*(1-m),.198+1.28*(1-m),.89);
   n.setPosition(x+s.roll,y-.173+.229*(1-m),z);
   flicker.opacity=.687*m
  }
 });flicker.opacity=0;
 const rng=random(8161);
 for(let i=0;i<29;i++){
  flicker.ball((i%2?1:-1)*(.35+rng()*.3),rng()*.404,1.341*(rng()-.5),.022,.027,.023,0xfff0cb,6,3)
 }
 W.brushSurface(support,'plank',.91);
 s.rollRadius=r
}
function stove(o){
 const {s,part,shift,core,wood,beam,chalk,flax,shade,cool}=o;
 const cx=-3.483,z=-8.802,deck=.325,r=1.693,h=1.048;
 const terracotta=shift(0xa64d31,0xc2653b),terra=shift(0xc66c37,0xe18743),heart=0x642a20;
 const house=part('穹窑 · 砖与白灰'),throat=part('拱顶深处'),cabinet=part('火下的柴龛');
 // A second, lower opening for firewood under the baking stone.
 const left=cx-2.266,right=cx+2.387,H=3.747;
 vault(house,cx,deck,z,r,h,left,right,H,chalk);
 for(const side of [-1,1]){
  const u=side===-1?left:right;
  house.box(u-side*.269,1.993,z-1.142,.511,H-.311,2.341,chalk);
  cabinet.box(u-side*.493,-1.409,z-.975,1.042,3.491,2.006,terracotta);
  for(let m=0;m<8;m++)cabinet.box(u-side*.515,-2.94+m*.399,z+.044,1.006,.37,.112,m%4===0?terra:terracotta)
 }
 slab(house,cx+.051,3.66,z-1.002,5.121,.321,2.611,.139,beam,wood,core);
 house.turned(cx-.514,3.954,z-1.12,[[1.847,0,chalk,.867],[1.981,.224,chalk,1.006],[1.667,.768,flax,.961],
  [1.17,1.25,chalk,.854],[.731,1.57,chalk,.671],[.644,2.698,chalk,.617]],26);
 house.box(cx-.514,12.79,z-1.12,1.363,14.374,1.243,flax);
 for(const a of [5.862,6.098,7.537,8.832,11.232])house.box(cx-.514,a,z-1.128,1.471,.235,1.363,terracotta);
 // Continuous return around the flue, then a course of separate voussoirs.
 arch(throat,cx,deck,z,r,h,[[.303,.037,beam],[.297,.091,terra],[.049,.052,core],
  [-.029,.027,heart],[-.082,-.607,0x8f3722],[-.154,-1.974,0x4e221f],[-.254,-2.175,heart]]);
 throat.box(cx,1.556,z-2.148,3.617,3.221,.096,heart);
 for(let i=0;i<13;i++){
  const a=PI*(i+.022)/13,end=PI*(i+.978)/13,c=mix(terra,terracotta,(i*1.3531)%1),l=i===6?.411:.353;
  const pts=[[0,.012,heart],[-.011,.159,terracotta],[.051,.184,c],[l-.026,.179,c],[l,.131,terra],[l,.006,terracotta]];
  house.patch(4,pts.length-1,(u,v,m,j)=>{
   const [d,b,f]=pts[j],q=interp(a,end,u);
   const e=r+d;
   return [cx+e*cos(q),h+e*sin(q),z+b+(i===6?.081:0),tint(f,.917+.063*sin(q)+.039*u)]
  });
  for(const q of [a,end])house.panel(...[0,.353].flatMap((d,j)=>(j?[.16,.013]:[.013,.16]).map(k=>[cx+(r+d)*cos(q),h+(r+d)*sin(q),z+k])),terracotta)
 }
 for(const side of [-1,1]){
  for(let j=0;j<3;j++)house.box(cx+side*(r+.153),deck+.12+.242*j,z+.044,.332,.228,.261,j===1?terra:terracotta)
 }
 const ash=part('窑口余光',true),logs=part('橡木柴与灰');
 const rng=random(269);
 cabinet.box(cx,-1.441,z-1.75,3.041,3.312,.183,core);
 // Split billets. The sharp bark belongs on the outside. Darken the
 // narrow gap between the split face and the next piece of oak.
 const split=random(4013);
 cabinet.box(cx,-3.124,z-.833,2.622,.121,1.694,core);
 let row=-3.064;
 for(let j=0;j<7;j++){
  const count=[5,6,5,5,6,5,3][j],height=[.398,.337,.413,.371,.344,.384,.288][j];
  const span=j===6?1.457:2.365+.092*sin(2.3*j);
  const offset=(j===6?-.219:.021*cos(4.32*j));
  const weights=Array.from({length:count},()=>.74+split()*.542);
  const sum=weights.reduce((q,b)=>q+b);let left=offset-.5*span;
  for(let i=0;i<count;i++){
   const w=span*weights[i]/sum,mid=cx+left+w*.5,y=row+height*.5;
   const b=z-.309+split()*.248,tilt=split()*.139-.076;
   const points=[[-.44,-.51],[.32,-.51],[.496,-.26],[.484,.25],
    [.27,.466],[-.157,.497],[-.481,.224],[-.5,-.25]];
   const woodEnd=mix(0x9a5632,0xf4bd75,.234+.422*split());
   const bark=mix(0x532e21,0x9c522d,.214+.321*split());
   const chip=(j*4+i*7)&7;
   const outline=points.map(([x,y],k)=>[
    x+(k===chip?.12:.039)*(split()-.5),y+.061*(split()-.5)
   ]);
   const pt=(k,inner,d)=>{
    const [u,v]=outline[k&7];return [mid+w*(u*inner+v*tilt),y+height*v*inner,b+d+.038*u]
   };
   for(let k=0;k<8;k++){
    const hull=tint(bark,.77+.242*sin(k*.785)+.08*cos(k+j));
    logs.panel(pt(k,.985,-1.29),pt(k+1,.985,-1.29),pt(k+1,.985,-.045),pt(k,.985,-.045),hull,bark);
    logs.panel(pt(k,.985,-.045),pt(k+1,.985,-.045),pt(k+1,.837,0),pt(k,.837,0),hull,tint(woodEnd,k>=3&&k<=5?.96:.76));
    const shade=(k===chip?.684:.912)+.118*cos(j*.544+k*.864);
    logs.panel(pt(k,.837,0),pt(k+1,.837,0),pt(k+1,.351,.008),pt(k,.351,.008),tint(woodEnd,shade),tint(woodEnd,shade*.886));
    const pivot=logs.v(mid-.02,y-.021,b+.012,tint(woodEnd,.913));
    logs.indices.push(pivot,logs.v(...pt(k,.351,.008),tint(woodEnd,.94)),logs.v(...pt(k+1,.351,.008),tint(woodEnd,1.02)))
   }
   left+=w
  }
  row+=height
 }
 slab(house,cx,deck-.33,z-.49,5.028,.331,3.69,.141,terracotta,terra,core);
 const stone=part('出炉石与面包铲');
 slab(stone,cx,deck+.012,z-.203,3.677,.131,2.91,.094,core,0x975134,heart);
 for(let j=0;j<4;j++){
  const a=cx-1.17+.771*j;
  logs.tube([a-.18,deck+.179,z-1.043],[a+.19,deck+.33,z-1.69],.192,.141,heart,7);
  ash.fade(a,deck+.36,z-1.046,.546,.735,0xff9027,.482)
 }
 // Oven bricks fan away from the lintel into shadow. The joints
 // follow the vault into the depth of the firebox on both sides.
 for(let k=0;k<4;k++){
  const n=12+(k%2);
  for(let i=0;i<n;i++){
   const a=(i+.019)*PI/n,b=(i+.976)*PI/n;
   const clay=mix(0x7a311e,0x482025,.174*k+.187*((i*73+k*47)%23)/23);
   throat.patch(3,3,(u,v,m,p)=>{
    const d=.021+.359*(v*.95+k),f=interp(a,b,u);
    const e=r-.035-d*.161+.018*abs(.5-u);
    const c=tint(clay,(1.119-.125*k)*(.884+.116*sin(u*PI))+.047*abs(cos(f)));
    return [cx+e*cos(f),h+e*sin(f),z-d-.041,mix(c,0xb34d26,clip(.383*sin(f)+.117*cos(3*f)+.09*v))]
   })
  }
 }
 // The hearth has a low layer of coals and dark fuel pieces. There is
 // room behind the peel for them, even at the start of its travel.
 for(let m=0;m<37;m++){
  const u=cx+1.362*(rng()*2-1),w=.037+rng()*.104;
  const hot=m%4===1?0xf07322:m%4===2?0x8e321e:0x441825;
  throat.ball(u,deck+.21+rng()*.092,z-1.187-.801*rng(),w,.062,w*.717,hot,7,4)
 }
 for(let i=0;i<3;i++){
  const Y=deck+.165,X=cx+.885*(i-1);
  const hot=part('炉火 · '+i,false,(n,t)=>{
   const power=(s.k===2||s.k===4)?.081+1.018*ease(0,.383,t-s.at[i])*(i<s.lit?1:0):.762+.233*s.progress;
   const j=s.reduced?0:t;
   n.setPosition(X+.028*sin(4.578*j+i),Y,z-1.534);
   const sway=2.166*sin(j*4.48+i*2)+2.464*sin(j*2.634+3*i);
   n.setRotationFromEuler(0,4.326*cos(j*3.13+i),sway);
   n.setScale(.827+.053*sin(3.266*j+i),power*(1+.063*cos(5.376*j+i*2)+.037*cos(j*9.462+i)),1)
  });
  // Layer two curving tongues around a small yellow core. Dark gaps
  // open at different heights, leaving the arch readable in silhouette.
  const flame=(x,z0,wide,high,fall,phase,pale)=>{
   hot.patch(10,13,(u,v)=>{
    const t=T*u,tip=1-v,mixIn=.172+.828*min(1.,v*5.91);
    const w=wide*pow(tip,.751)*mixIn*(1+.217*sin(6.631*v+phase));
    const lean=fall*smooth(v)+.079*v*sin(phase+v*5.947);
    const curl=.121*v*v*cos(phase+v*3.889);
    const f=clip(.171+.862*v-.129*sin(t)+.119*cos(4.292*v+phase));
    const body=pale?mix(0xfff3ad,0xff9a31,smooth(f)):mix(0xffaf31,0xc43d1e,smooth(f));
    return [x+w*cos(t)+lean,.049+high*v,z0+curl+w*sin(t)*.613,tint(body,1-.15*max(0,-sin(t)))]
   })
  };
  const j=i*1.351;
  flame(-.269,-.051,.291,.928+.216*sin(j+1),.118,j+.7,false);
  flame(.218,-.072,.334,1.169+.128*cos(j+2),-.141,j+.31,false);
  flame(-.444,.043,.137,.593+.184*sin(j+2),.083,j,false);
  flame(-.17,.136,.216,.699+.142*sin(j),-.142,j+.3,true);
  flame(.172,.134,.249,.849+.216*sin(j+2.389),-.098,j+.75,true);
  flame(.406,.107,.153,.554+.196*cos(j+1.914),.041,j+1.057,true);
  const l=part('烤炉映光 · '+i,true,(n,t)=>{
   l.opacity=(s.k===2||s.k===4)?.053+.938*(i<s.lit?ease(0,.51,t-s.at[i]):0):.842;
   if(!s.reduced)l.opacity*=.931+.054*sin(t*5.27+i)+.015*sin(t*7.117+i*1.451)
  });l.opacity=.86;
  aura(l,X,Y+.651,z-1.039,1.477,1.718,0xff7e34,.373);
  aura(l,X,Y+.316,z-1.013,.708,.736,0xffc55b,.612)
 }
 W.brushSurface(house,'felt',.691);W.brushSurface(logs,'plank',.601)
}
// Split the scored loaf once, in object space. Retain the original
// triangle colours at the cut so it closes without drawing a dark line.
// The moving end turns about its bottom crust. Both faces are watertight.
function cutRoll(g,z0,seed){
 const front=new Shape,base=new Shape,edge=[];
 const p=g.positions,c=g.colors;
 const point=i=>[p[3*i],p[3*i+1],p[3*i+2],...c.slice(4*i,4*i+4)];
 const tip=(o,a)=>o.v(a[0],a[1],a[2],a.slice(3));
 const share=[new Map(),new Map()];
 for(let i=0;i<g.indices.length;i+=3){
  const ids=g.indices.slice(i,i+3),at=ids.map(point);
  for(const [half,q] of [base,front].entries()){
   const a=[],lookup=share[half];
   for(let j=0;j<3;j++){
    const r=at[j],s=at[(j+1)%3],before=(r[2]>z0)===!!half;
    if(before){
     if(!lookup.has(ids[j]))lookup.set(ids[j],tip(q,r));
     a.push(lookup.get(ids[j]))
    }
    if(before!==((s[2]>z0)===!!half)){
     const u=(z0-r[2])/(s[2]-r[2]);
     const cut=r.map((v,k)=>k===2?z0:v+(s[k]-v)*u);
     a.push(tip(q,cut));
     if(!half)edge.push(cut)
    }
   }
   for(let h=2;h<a.length;h++)q.indices.push(a[0],a[h-1],a[h])
  }
 }
 const angle=v=>Math.atan2(v[1]-.168,v[0]);
 const rim=edge.sort((a,b)=>angle(a)-angle(b)).filter((a,i,v)=>!i||hypot(a[0]-v[i-1][0],a[1]-v[i-1][1])>.000001);
 for(const [side,v] of [base,front].entries()){
  const centre=v.v(0,.168,z0,0xffdf98);
  let last;
  for(const r of [0,.369,.712,.916,.971,1]){
   const ring=[];
   for(const a of rim){
    const x=a[0]*r,y=.168+(a[1]-.168)*r;
    const holes=value(x*13+.32*seed,32*y);
    const crumb=mix(0xe6a651,0xffedb7,.56+.386*holes);
    ring.push(r===0?centre:v.v(x,y,z0,mix(crumb,side?0xa95e33:0xbc692e,ease(.884,1,r))))
   }
   if(last)for(let k=0;k<rim.length;k++){
    const j=(k+1)%rim.length;
    const id=side?[last[j],ring[j],ring[k],last[k]]:[last[k],ring[k],ring[j],last[j]];
    if(last[k]===centre)v.indices.push(...id.slice(0,3));else v.quad(...id)
   }
   last=ring
  }
 }
 return [base,front]
}
// Wait until the door light reaches the heel of the loaf, then move
// alongside it. The cooling rack is higher than the baking stone.
function sendBread(o){
 const {s,k,part,beam,wood,core,cool,teal,flax,shade}=o;
 const x=-3.479,y=.475,z=-9.089;
 // The delivery pallet follows the same two clearances as the finale.
 // It stays short of the front lip of the rack. At the counter the blade
 // tips toward the baker; the front score opens under the very first slice.
 const trayPose=(pull,reel)=>{
  const a=ease(.02,.561,pull),b=ease(.46,1,pull);
  const X=x+.157*a+2.079*b,Y=y+.371*ease(.024,.581,a)+.137*sin(PI*a)-.064*b+.316*sin(PI*b);
  return [X,Y+.056*reel,z+1.934*a+.715*b,(-34.94*b+3.82*reel)*PI/180]
 };
 s.takeSlice=(i,p,q)=>{
  const [a,h,b,yaw]=trayPose(p,q),z=.287+.106*q;
  return [a+.81*i*cos(yaw)+z*sin(yaw),h+.329,b-.81*i*sin(yaw)+z*cos(yaw)]
 };
 const breadIn=part('出炉 · 榉木铲',false,(n,t,v)=>{
  if(s.transfer!=null){
   // Same shovel, same roll centres, across the lighting change.
   const a=s.transfer,[X,H,Z,theta]=trayPose(.89,0);
   const pivot=(p,q)=>p+(q-p)*a;
   n.setPosition(pivot(x+2.563,X),pivot(y+.307,H)+.037*sin(a*PI),pivot(z+2.805,Z));
   n.setRotationFromEuler(0,pivot(11.54,theta*180/PI),0);
   return
  }
  const job=v?.supply;
  if(job&&job.top&&s.exitAt<0&&job.pull>0){
   const [X,H,Z,turn]=trayPose(job.pull,job.serve);
   n.setPosition(X,H,Z);
   n.setRotationFromEuler(-5.68*job.serve,turn*180/PI,.951*job.serve);
   return
  }
  const u=s.exitAt>=0?s.reduced?1:clip((t-s.exitAt)/(k===4?4.34:k===3?3.64:2.98)):0;
  const q=ease(.182,.514,u),m=ease(.486,.755,u),rise=sin(PI*m)*.329;
  // Raise the outer corner before it passes the first slat. The
  // remaining 0.064 units are taken up only as the board levels out.
  const lift=.371*ease(.024,.581,q)+.137*sin(PI*q)-.064*m;
  s.baked=q;
  if(q>.12&&!s.called){s.called=true;window.__windHost?.sceneAccent?.('bakehouse',-.51)}
  n.setPosition(x+.157*q+2.406*m,y+lift+rise,z+1.934*q+.871*m);
  n.setRotationFromEuler(-1.43*sin(PI*q),m*11.54,1.31*sin(PI*m))
 });
 const peel=breadIn.holds={};
 slab(breadIn,0,0,0,2.628,.131,1.32,.246,beam,wood,core);
 // Carve the stem flat into the stock before rounding and lifting
 // the grip. Keep the underside of the handle off the hot stone
 // and off each of the slats, including when it is at an angle.
 breadIn.patch(12,29,(u,v)=>{
  const a=u*T,b=ease(.062,.692,v),heel=1-ease(.016,.273,v);
  const w=.086+.136*heel+.021*sin(PI*v);
  const h=.049+.039*b;
  return [w*cos(a),.066+.137*b+h*sin(a),.552+1.706*v,
   tint(mix(wood,beam,ease(.18,.97,v)),.826+.195*sin(a)-.074*cos(a)+.038*cos(5*a))]
 });
 breadIn.tube([0,.203,2.184],[0,.203,2.534],.118,.126,cool,12);
 breadIn.ball(0,.203,2.527,.126,.126,.091,teal,12,6);
 // Flour settles on the raised lips of two diagonal scores. Cut right
 // over the shoulder towards the viewer so the loaf still reads in
 // profile as the peel clears the arch. The base has a real flat sole.
 for(let j=-1;j<=1;j++){
  const roll=new Shape,turn=.093*j+.086,depth=.491+.016*j,wide=.375-.007*abs(j);
  const half=.42+.014*cos(1.814*j-1.475);
  roll.patch(54,25,(u,v,i,k)=>{
   const a=T*u,b=.5*PI*max(0,k-4)/21;
   const sy=sin(b),r=k<4?[0,.703,.829,.954][k]:cos(b);
   const x=r*cos(a),z=r*sin(a);
   const base=k<4?[0,0,.018,.080][k]:.136+(half-.136)*sy;
   const skew=x-.249*z+.033*j-.061*z*z;
   const d=abs(skew+.037)-.336;
   const f=abs(d+.028*sin(z*4.131+j));
   const edge=ease(.919,.623,abs(z-.163))*ease(.011,.621,sy);
   const bloom=edge*ease(.168,.057,f);
   const ear=edge*ease(.091,.016,abs(f-.182));
   const seed=value(9*x+17.3*j,13*z+29.1);
   const grain=value(22*x+4.2,27*z+5*j);
   const sun=clip(.524+.556*sy-.179*x-.286*z+.027*j+.186*(seed-.5));
   const top=mix(0x9c441f,0xf8b354,sun);
   const flour=clip(.019+.142*ease(.219,.83,sy)+.117*(grain-.5)+.055*ear);
   const crust=mix(mix(top,0xffe4af,flour),0xa94b1a,ear*.441);
   const crumb=mix(0xeb963d,0xffeaaa,clip(.46+.37*sy+.18*seed-.143*d));
   const c=mix(crust,crumb,bloom);
   const toast=clip(base/.127);
   const skin=mix(0x863518,c,.407+.593*toast);
   const swell=1.+.014*sy+.022*(seed-.5)+.014*sin(3*x+2*z+.41*j);
   return [x*swell,base-.039*bloom+.019*ear+.006*sy*(seed-.5),z*swell,
    tint(skin,.957+.073*grain+.032*sy-.047*max(0,z)-.086*(1-toast))]
  });
  // Tight contact on the board, broad soft shadow at the back.
  const footing=new Shape;
  footing.patch(24,5,(u,v)=>{
   const r=.353+.697*v,a=u*T;
   const strength=(1-smooth(v))*.812;
   return [r*cos(a),.00091+.0012*(1-v),r*sin(a),mix(wood,0x673020,strength)]
  });
  mount(breadIn,footing,.823*j,.131,0,wide,turn,1,depth);
  const edge=.334,hinge=edge*depth;
  const [heel,round]=cutRoll(roll,edge,j);
  mount(breadIn,heel,.823*j,.132,0,wide,turn,1,depth);
  const portion=part('新面包 · 第一片 '+j,false,(n,t,v)=>{
   const b=v?.supply;
   const open=b?.cut.has(j)?ease(-.29,.087,b.progress)*(1-ease(.33,.807,b.progress)):0;
   const turnOver=sin(open*1.571);
   n.setPosition(.823*j+sin(turn)*(hinge+open*.111),.132+.033*open,cos(turn)*(hinge+open*.111));
   n.setRotationFromEuler(39.4*turnOver,turn*180/PI,0)
  });
  portion.restOn=peel;
  mount(portion,round,0,0,-hinge,wide,0,1,depth)
 }
 const crumb=part('新出炉的热气',true,(n,t,v)=>{
  n.setPosition(...breadIn.pose);
  const r=sin(.841*t)*.035;
  n.setScale(1+r,.911+r,1);crumb.opacity=s.reduced?0:max(s.baked*.442,(v?.supply?.puff||0)*.684);
 });crumb.opacity=0;
 const move=breadIn.animate;
 breadIn.pose=[x,y,z];
 breadIn.animate=(n,t,v)=>{move(n,t,v);const p=n.position;breadIn.pose[0]=p.x;breadIn.pose[1]=p.y;breadIn.pose[2]=p.z};
 for(let j=0;j<3;j++)crumb.patch(8,14,(u,v)=>{
  const a=(u-.5)*.381;
  return [(j-1)*.667+.111*sin(v*6.26+2*j)+a,.532+1.276*v,.112*sin(7.031*v+j),
   tint(0xfff5d7,1,sin(PI*v)**1.39*sin(PI*u)**2)]
 });
 const rack=part('面包架 · 凉板');
 const X=-.916,Z=-6.284;
 // An open slatted trivet frames the sliding peel. Its top is 0.781
 // above the worktop, leaving the handle to rest in the middle gap.
 for(const sign of [-1,1]){
  const z0=Z+sign*.838;
  slab(rack,X,.468,z0,3.384,.181,.147,.066,beam,wood,core);
  for(const sx of [-1,1]){
   const x0=X+sx*1.377;
   rack.turned(x0,-3.155,z0,[[.126,0,core],[.127,.089,wood],[.102,.211,beam],[.143,3.641,beam],[.113,3.732,wood]],10);
   rack.box(x0,-1.57,Z,.129,.153,1.773,core)
  }
 }
 for(let i=-5;i<=5;i++){
  const u=X+.293*i;
  const pine=tint(wood,.913+.077*cos(2.37*i));
  slab(rack,u,.631,Z,.207,.151,2.068,.059,beam,pine,core,.024);
  for(const sign of [-1,1])rack.ball(u,.779,Z+sign*.829,.026,.003,.028,beam,6,4)
 }
 rack.box(X,-1.568,Z-.822,2.832,.172,.166,beam);
 W.brushSurface(rack,'plank',.877);
 const cast=part('长架落影',true);
 cast.fade(X,-3.161,Z,2.319,1.515,core,.493);
 for(let i=-5;i<=5;i++)cast.fade(X+.293*i+.066,-3.159,Z,.163,1.45,core,.32,8);
 s.endYaw=-3.59;
 s.follow=view=>{
  const {yaw,pitch,distance,aim}=view;
  return u=>{
   const focus=ease(.006,.323,u)*(1-ease(.728,1,u)),m=ease(.44,.761,u);
   const warm=ease(.15,.515,u);
   view.yaw=yaw+focus*(10.936-6.274*m);
   view.aim=interp(aim,z+.262+1.819*warm+.668*m,focus);
   view.distance=interp(distance,9.455-.323*warm,focus);
   view.pitch=interp(pitch,16.781+2.411*warm,focus);
   s.finishX=(-3.421+.187*warm+2.281*m)*focus;
   s.liftLens=(.586+.149*warm)*focus;
   view.setLens(0)
  }
 }
}
function shelves(o){
 const {part,s,beam,core,wood,flax,cool,teal,chalk,shift,leaf,light}=o;
 const pine=part('面包柜 · 窗下的抽屉'),back=part('釉碗 · 面粉筒'),tray=part('早餐 · 篮托'),shadow=part('百叶窗下的斑影',true);
 const R=random(431),red=shift(0xb6442f,0xe04c25),wheat=shift(0xe49740,0xff9436);
 const X=3.344,Z=-9.878;
 pine.box(X,-1.489,Z,9.617,3.316,2.238,beam);
 slab(pine,X,.111,Z,9.938,.234,2.68,.146,core,wood,beam);
 for(let j=0;j<4;j++)for(let i=0;i<5;i++){
  const u=X+(i-2)*1.877,v=-.342-j*.762;
  pine.box(u,v,Z+1.161,1.81,.716,.121,cool);
  pine.box(u,v,Z+1.221,1.58,.528,.042,mix(cool,teal,.372));
  pine.ball(u,v,Z+1.291,.111,.091,.093,wood,8,6)
 }
 const trough=part('折边纸袋 · 第二只篮');
 for(let i=0;i<2;i++){
  const x=.077+1.751*i,z=-9.789;
  if(i===1&&s.k>=3){
   const liner=part('送给花车 · 海蓝丝带',false,n=>{
    n.setPosition(x,.354,z);n.setScale(.866,.866,.866)
   });
   liner.parcel=true;W.breakfast.wicket(liner,false);
   const gift=part('待送的面包 · 1',false,(n,t)=>{
    const warm=s.delivered>i?(s.reduced?1:ease(0,.46,t-s.by[i])):0;
    n.setPosition(x,.354+.134*sin(PI*warm),z);n.setScale(.866,.066+.8*warm,.866)
   });
   gift.parcel=true;W.breakfast.wicket(gift,true,false);
   shadow.fade(x+.083,.361,z+.047,1.05,.77,core,.43);
   continue
  }
  basket(tray,x,.354,z,.866,0xb56432,0x723f28,wood);
  shadow.fade(x+.167,.361,z+.097,1.185,.827,core,.623);
  const g=part('待送的面包 · '+i,false,(n,t)=>{
   const served=s.delivered>i;
   const warm=s.k<3?s.progress*2-i:s.k===3?(i===0?s.gathered:0):
    served?(s.reduced?1:ease(0,.46,t-s.by[i])):0;
   const settle=s.transfer==null?0:ease(.134+.11*i,.902+.085*i,s.transfer);
   const u=clip(warm||0)*(1-settle);
   n.setPosition(x,.533+.192*u+.173*sin(PI*u),z);
   n.setScale(1,.107+.893*u,1)
  });
  for(let j=-1;j<=1;j++)bread(g,.39*j,0,-.014,.232,.361,.579,wheat,0x913d21,0xffebaa,.244+j*.267,j);
  const c=i?teal:red;
  for(let j=0;j<7;j++){
   const a=j*2.402;
   tray.ball(x+.086*cos(a),.649+.09*sin(a),z+.54,.069,.084,.042,c,8,5)
  }
  tray.ball(x,.641,z+.571,.064,.057,.041,0xffc755,8,4)
 }
 for(let i=0;i<4;i++){
  const x=4.447+i*.591,z=-10.121,h=.607+.446*R();
  const c=i%2?chalk:teal;
  const j=new Shape;
  j.turned(0,0,0,[[.185,0,beam],[.256,.091,c],[.273,h-.292,c],[.229,h-.131,c],[.164,h-.081,flax],
   [.176,h-.012,wood],[0,h,wood]],14);
  j.ball(0,h+.042,0,.071,.074,.074,beam,7,4);
  mount(back,j,x,.349,z,1);
  shadow.fade(x+.098,.352,z+.082,.372,.331,core,.553,11)
 }
 const flour=part('面筛与装黄油的小碟');
 for(let k=0;k<2;k++){
  const x=-3.369+.687*k,z=-4.96-.072*k,r=k?.277:.43;
  flour.turned(x,-.003,z,[[0,0,core],[r*.714,.013,core],[r,.167,wood],[r,.174,cool],[r,.241,teal],[r*.891,.254,flax],[r*.616,.063,flax],[0,.071,chalk]],20);
  if(k)slab(flour,x,.084,z,.303,.141,.232,.056,wood,0xffd95b,0xe5a240);
  else flour.ball(x,.146,z,.42,.156,.42,flax,19,6);
  shadow.fade(x+.102,.012,z+.026,r*1.254,r*.95,core,.56)
 }
 for(let j=0;j<3;j++){
  const a=.24+.413*j;
  const u=-3.789+.096*j,z=-4.182;
  const tip=[u+.24*cos(a),.038,z-.331*sin(a)];
  tray.tube([u-.198,.023,z+.112],tip,.018,.015,wood,5);
  for(let f=0;f<6;f++){
   const d=.033*f;
   tray.ball(tip[0]-d*cos(a),.061,tip[2]+d*sin(a)+(f%2?.031:-.033),.079,.042,.049,wheat,7,3)
  }
 }
 // Cool porcelain for the morning ingredients. The kingpin can pass
 // the upturned rim even at its leftmost stop.
 const dish=part('拌料碟 · 蓝边白瓷');
 dish.turned(.994,-.021,-7.266,[[0,0,core],[.285,.006,core],[.478,.114,cool],[.498,.168,teal],
  [.491,.194,chalk],[.453,.183,flax],[.412,.135,teal],[.384,.128,flax],[.261,.064,0xf1ce98],[0,.06,0xffdeae]],32);
 shadow.fade(1.018,-.018,-7.196,.553,.494,core,.493);
 // Folded paper bags at the far end of the counter.
 for(let j=0;j<2;j++){
  const x=3.343+j*.436,y=.347,z=-10.063+j*.404;
  trough.box(x,y+.482,z,.654,.961,.443,flax,.183);
  trough.box(x,y+.992,z,.707,.133,.459,wood,.183);
  trough.ball(x+.036,y+.501,z+.197,.149,.223,.061,red,12,6)
 }
 const pot=part('花架 · 小窗朝海');
 for(const side of [-1,1]){
  const x=side<0?-5.93:5.366,z=side<0?-5.994:-5.408;
  pot.turned(x,-3.172,z,[[.626,.03,core],[1.016,1.34,cool],[1.055,1.54,teal],[.88,1.548,core],[0,1.51,core]],18);
  for(let j=0;j<24;j++){
   const a=2.39996*j,y=-.947+.808*R(),u=x+R()*.548*cos(a),v=z+.647*R()*sin(a);
   pot.tube([x,-1.881,z],[u,y,v],.036,.017,leaf,5);
   spray(pot,u,y-.034,v,.447+.735*R(),a,.172+.509*sin(a*2.313),j%3?leaf:light);
   if(j%5===0)flower(pot,u,y+.123,v,.148,flax,0xffb53f,j,.702)
  }
  shadow.fade(x,-3.118,z,1.47,1.046,core,.621,18)
 }
 W.brushSurface(pine,'plank',.49)
}
function sunlight(o){
 const {s,part,beam,wood,core,chalk,cool,flax,shade,teal,shift}=o;
 const floorboard=part('砖红地面 · 窗光'),border=part('柜脚和浅色砖缝');
 const R=random(5050),grout=shift(0x965944,0xac7453);
 const Y=-3.17;
 const brick=shift(0xbf7652,0xd28856),lit=shift(0xffd8a8,0xffd492);
 // Project the opening and its stiles onto the tiles. The floor bends
 // below the building at the seaward steps. Keep the tile joints subtle.
 const tintAt=(x,z,a)=>{
  const p=x+.253*z-.246,r=hypot(p-2.21,max(z-3.517,0)*.519);
  const q=(1-ease(3.12,3.997,r))*ease(-6.948,-5.6,z);
  const shadow=(1-ease(0,1.1,abs(abs(p-2.21)-2.34)))*.38;
  const table=1-ease(3.21,5.677,max(abs(x+.572),abs(z*.8-.211)));
  const c=mix(brick,lit,q*(1-shadow)*.572);
  return tint(mix(c,shade,.22+.41*table+.133*ease(-4.56,-9.86,z)),.945+.104*a)
 };
 border.box(0,Y-.157,7.7,76,.244,53.074,grout);
 for(let j=-8;j<=18;j++){
  const z=1.591*j+.796;
  for(let i=-17;i<=17;i++){
   const x=i*1.748+.392*(j%2),a=R();
   // Keep the full mesh under the furniture and in the window light.
   // Distant floor tiles only need their four corners.
   const near=abs(x)<8.091&&z<14.731&&z>-10.93||abs(x+.253*z-2.46)<5.117;
   floorboard.patch(near?4:1,near?3:1,(u,v)=>{
    const X=x+(u-.5)*1.733,Z=z+(v-.5)*1.574;
    return [X,Y,Z,tintAt(X,Z,a)]
   })
  }
 }
 W.brushSurface(floorboard,'stone',.742);
 const soft=part('台脚的接触影',true);
 soft.fade(0,Y+.008,-.431,6.139,7.66,core,.61);
 for(const sign of [-1,1])for(const end of [-1,1]){
  soft.fade(3.223*sign,Y+.019,4.673*end,.884,.797,shade,.847)
 }
 soft.fade(-3.864,Y+.011,-7.589,3.357,2.714,core,.48);
 const bed=part('帆布 · 提篮下的桌巾');
 const fog=shift(0x548783,0x5e9a8c);
 // A cloth crosses only the outside corner, above and over the rim.
 bed.patch(44,52,(u,v)=>{
  const r=.124,move=v*2.099,theta=clip((move-.832)/(PI*.5*r))*PI*.5;
  const hang=max(0,move-.832-PI*r*.5),spill=ease(.801,1.632,move);
  const fold=.092*sin(10.44*u+.943)+.033*cos(24.347*u-.277);
  const x=1.009+1.286*u+.14*(v-.55)+.049*sin(u*3.16)*v;
  const z=4.388+min(.832,move)+r*sin(theta)+spill*(.136+fold);
  const y=.018-r*(1-cos(theta))-hang+.062*spill*sin(u*6+.482)+.009*cos(u*7.87+v*4.18);
  const stripe=i=>min(abs(i-.834),abs(i-.884))<.013;
  const warp=.97+.031*cos(37.71*u)-.016*cos(36.89*v);
  const pale=stripe(v)||abs(u-.14)<.022||abs(u-.23)<.014;
  return [x,y,z,tint(pale?flax:fog,(.931+.087*sin(u*10.24)-.144*spill)*warp)]
 });
 W.brushSurface(bed,'felt',.85);
 const basin=part('一束麦穗和一杯水');
 // The tied stems and flared tips all lie on the same fold.
 const ears=part('小麦 · 麦粒与芒');
 for(let j=-3;j<=3;j++){
  const a=.12*j-.423;
  const p=(d,f,y=.069+.005*j)=>[1.756+d*sin(a)+f*cos(a),y,4.947-d*cos(a)+f*sin(a)];
  const c=j%2?0xe09538:0xffcc61;
  ears.tube(p(-.261,0),p(.537,0),.009,.012,wood,5);
  for(let k=0;k<6;k++){
   const q=k%2?1:-1,at=.199+k*.056,r=.03+.016*sin(PI*k/6);
   ears.tube(p(at-.052,0,.081),p(at+.047,.044*q,.082),r*.68,r,c,6);
   ears.ball(...p(at+.052,.043*q,.082),r,r*.73,r*1.317,c,7,5);
   ears.tube(p(at+.05,.05*q,.082),p(at+.167,.071*q,.078),.008,.002,wood,4)
  }
 }
 ears.tube([1.794,.091,5.018],[1.745,.091,4.913],.092,.097,0xad5740,12);
 soft.fade(1.654,.042,4.764,.411,.552,core,.673,17);
 const cup=new Shape,x=-1.647,z=4.813;
 cup.turned(0,0,0,[[0,0,core],[.337,0,core],[.351,.121,cool],[.433,.597,teal],[.447,.678,flax],[.391,.681,teal],[.391,.532,core],[0,.501,0x753928]],22);
 cup.patch(18,7,(u,v)=>{
  const a=PI*u,r=.221+.052*cos(T*v);
  return [.386+r*sin(a),.352+r*cos(a),.052*sin(T*v),tint(cool,.917+.198*sin(T*v))]
 });
 mount(basin,cup,x,-.033,z,.855,0,.779,.855);
 soft.fade(x+.113,-.013,z+.016,.571,.426,core,.627);
 for(const sign of [-1,1]){
  const X=sign*6.228;
  border.box(X,8.817,-8.581,.321,23.96,.427,beam);
  border.box(X,-2.979,-8.581,.64,.368,.662,core)
 }
 border.box(0,8.357,-8.581,18.962,.537,.451,beam);
 border.box(0,8.082,-8.583,18.962,.092,.468,wood);
 for(const side of [-1,1]){
  const X=side*6.228;
  border.box(X,8.489,-9.947,.398,.527,3.117,beam);
  border.box(X,7.767,-8.581,.571,.528,.641,wood);
  border.tube([X,6.331,-8.643],[X-1.798*side,8.168,-8.611],.152,.116,beam,7)
 }
 const pane=part('炉旁 · 浮粉',true,(n,t)=>{
  const a=s.reduced?0:t;
  n.setPosition(.31*sin(a*.72),.31*cos(a*.631),.259*sin(a*.821));
  pane.opacity=(.455+.094*sin(a*.907))*(1-ease(.776,1.94,s.windowEye||0))
 });pane.opacity=.71;
 for(let j=0;j<71;j++){
  const r=.008+.024*R();
  pane.ball(R()*6.07-.771,.74+R()*5.247,-10.033+R()*4.668,r,r,r,0xffedab,5,3)
 }
}
// Project a soft slice of the real fanlight in room coordinates. The
// counter lies behind the pin and in front of the oven. It can receive
// light only when the ray clears the sill and both glazed timber stiles.
function daybreak(o){
 const {s,sun,list,part,core,shade,beam}=o;
 const slant=.057+.138*sun,alt=.194+.187*sun;
 const gate=(x,h,z)=>{
  const depth=z+11.39;
  const u=x+slant*depth-1.926,v=h+alt*depth;
  const softness=.17+.037*max(0,depth);
  const extent=hypot(u,max(v-3.685,0));
  const edge=(1-ease(3.558-softness,3.564+softness,extent))*ease(.427,.56+softness,v);
  if(edge<.003)return 0;
  const j=abs(abs(u)-2.462),above=v-3.685;
  const bar=1-ease(.089,softness*.84+.122,min(abs(above),j+max(0,above)));
  const rays=1-ease(.086,.089+softness,abs(sin(atan2(above,u)*5))*.239*extent);
  return edge*(1-.562*bar-.43*rays*ease(-.066,.63,above))
 };
 for(const g of list){
  if(g.animate||g.transparent||g.name.includes('穹窑')||g.name.includes('火下')||g.name.includes('抹布')||
     g.name.includes('窗台')||g.name.includes('地面')||g.name.includes('拱顶'))continue;
  const p=g.positions,c=g.colors;
  for(let j=0,i=0;j<p.length;j+=3,i+=4){
   const x=p[j],y=p[j+1],z=p[j+2];
   if(z< -11.39||y>2.433||z>6.61||abs(x)>8.66)continue;
   const hit=gate(x,y,z),heat=exp(-.347*(x+3.41)**2-.257*(y-.633)**2-.599*(z+8.291)**2);
   const l=.786+.072*sun+.245*hit+.091*ease(-2.184,.819,y);
   const contact=g.handwork?
     .067*exp(-3.1*(x-1.61)**2-2.83*(z-4.78)**2)+.092*exp(-2.36*(x+1.68)**2-4*(z-4.698)**2):0;
   const gain=[l+.058*hit+.153*heat-contact,l-.022*hit+.021*heat-contact,l-.096*hit-.139*heat+.071*(1-hit)-contact];
   for(let d=0;d<3;d++){
    c[i+d]=clip(c[i+d]*gain[d]);
    if(g.handwork)s.prints.grain[j+d]=clip(s.prints.grain[j+d]*gain[d])
   }
  }
 }
 const cast=part('碟沿、杯把与香草的影子',true);
 cast.fade(-1.799,-.019,4.922,.662,.394,core,.451);
 cast.fade(-3.411,-.018,-4.61,.568,.421,beam,.482);
 cast.fade(2.187,-.011,-5.957,1.399,.77,shade,.473);
 cast.fade(.678,.353,-9.466,1.571,.621,core,.352);
 for(let i=0;i<4;i++)cast.fade(4.223+i*.596,.352,-9.727,.368,.574,shade,.554)
}
// Cross walls are complete returns to the window wall. The near return
// lifts off as in an architectural model only when the eye is beyond it.
// All of the projecting furniture on that wall belongs to the same node.
function returns(o){
 const {s,part,wood,beam,core,cool,teal,leaf,flax,chalk,shift,light}=o;
 const width=9.481;
 for(const side of [-1,1]){
  const larder=side<0;
  const wall=part(larder?'储藏间 · 胡桃木架':'店门 · 玻璃柜',false,n=>{
   n.active=side*(s.windowEye||0)<width-2.44
  });
  const g=new Shape,accent=shift(0xb85439,0xc36d43),wine=shift(0x914635,0xb25335),ash=shift(0xb38a68,0xc1976c);
  // Model in the same joiner's coordinate system as the arch. The
  // inside of the plaster is the local positive Z face.
  const left=larder?-44:-11.402,end=larder?11.402:44;
  const plan=larder?1:-1;
  g.patch(16,24,(u,v)=>{
   const q=left+u*(end-left),y=-3.235+v*24.25;
   const warm=1-.123*ease(4.146,10.612,plan*q)-.195*ease(4.8,11.56,y);
   const c=mix(flax,0xe0c392,.211+.132*value(q*.457,y*.37));
   return [q,y,0,tint(c,warm*(.737+.146*ease(-3.331,.963,y)))]
  });
  const strips=[[-2.9,.366,.344,core],[.94,.222,.287,beam],[1.114,.114,.318,wood],[8.35,.514,.442,beam],[11.601,.379,.453,beam]];
  for(const [y,h,d,c] of strips)g.box((left+end)/2,y,.073,end-left,h,d,c);
  for(let j=-3;j<=1;j++){
   const x=plan*(2.974+5.602*j);
   g.box(x,8.916,.094,.347,24.17,.399,beam);
   g.box(x,7.947,.096,.617,.446,.514,wood);
   for(const a of [-1,1])g.tube([x,6.398,.19],[x+1.824*a,8.213,.19],.173,.141,beam,6);
   if(j>0||j< -1)continue;
   const p=x+2.809*plan;
   for(let i=0;i<12;i++){
    g.box(p+plan*(i-5.5)*.448,-1.056,.099,.423,3.696,.112,tint(cool,.817+.084*cos(i*7.71)))
   }
  }
  const R=random(larder?113:722);
  const p=plan*5.363;
  // Drawer shadows separate the worktop from the upright back.
  g.box(p,-1.499,.883,5.245,3.311,1.731,beam);
  slab(g,p,.143,.943,5.43,.269,1.982,.116,core,wood,beam);
  for(let i=-1;i<=1;i++)for(let k=0;k<3;k++){
   const x=p+i*1.666,y=-.488-k*1.036;
   g.box(x,y,1.791,1.601,.982,.219,cool);
   g.box(x,y,1.915,1.41,.793,.046,teal);
   g.ball(x,y,1.994,.104,.096,.104,wood,9,6)
  }
  if(larder){
   for(let j=0;j<3;j++){
    const y=2.123+j*1.431;
    slab(g,p,y,.618,5.128,.168,1.204,.08,core,beam,core);
    for(const i of [-1,1]){
     const u=p+2.119*i;g.tube([u,y-.731,.121],[u,y+.012,1.017],.091,.084,beam,6)
    }
    for(let i=-2;i<=2;i++){
     if((j===2&&i< -1)||(j===1&&i===1))continue;
     const x=p+i*.862,h=.711+.266*R(),y0=y+.168,b=j===1?teal:flax;
     if(j===2){
      for(let t=0;t<3;t++){
       g.turned(x,y0+t*.106,.608,[[.212,0,beam],[.391,.193,b],[.39,.211,wood],[.336,.223,flax],[.211,.094,flax],[0,.082,flax]],14)
      }
     }else{
      g.turned(x,y0,.611,[[.246,0,core],[.319,.109,b],[.359,h-.193,b],[.266,h-.125,b],[.254,h-.074,chalk],[.31,h-.063,ash],[.304,h,wood],[0,h,wood]],14);
      const c=i===0?wine:j===1?flax:accent;
      g.turned(x,y0,.611,[[.353,.253,c],[.368,.337,c],[.344,.379,b]],14);
      g.ball(x,y0+h,.611,.096,.086,.096,beam,8,6)
     }
    }
   }
  }else{
   // Closed green shutters: the alternating facets interrupt one
   // reflected band instead of painting a second harbour on the wall.
   g.box(p,3.211,.204,4.643,4.983,.45,core);
   for(const side of [-1,1]){
    const x=p+side*1.098;
    g.box(x,3.233,.454,2.142,4.712,.204,cool);
    for(let j=0;j<15;j++){
     const y=1.257+j*.27;
     g.panel([x-.884,y,.752],[x+.884,y,.752],[x+.884,y+.238,.577],[x-.884,y+.238,.577],teal,cool);
     g.box(x,y-.041,.679,1.781,.074,.17,core)
    }
    for(const t of [-1,1])g.box(x+side*.734,3.15+1.577*t,.813,.684,.109,.139,beam)
   }
   slab(g,p,5.718,.498,5.101,.237,1.012,.084,core,wood,beam);
   const d=p+5.47;
   g.box(d,.428,.142,4.23,7.198,.432,beam);
   g.box(d,.393,.419,3.783,7.121,.283,cool);
   for(const i of [-1,1]){
    g.box(d+i*.803,-1.326,.573,1.416,2.751,.146,teal);
    for(let j=0;j<2;j++)g.box(d+i*.803,1.084+j*1.636,.572,1.417,1.491,.131,0x9dc6c5)
   }
   g.ball(d+1.297,.148,.921,.219,.214,.18,wood,11,8)
  }
  for(const sx of [-1,1]){
   const u=p+(s.k===4?2.457:1.401)*sx;
   basket(g,u,.411,1.034,1.041,0xae673d,0x794238,wood,false);
   for(let i=-1;i<2;i++){
    const c=larder?shift(0xe69441,0xe59739):0x8e6647;
    if(larder)bread(g,u+.378*i,.648,1.045,.264,.347,.58,c,0x823f22,0xffcd77,.294+.385*i);
    else{
     const x=u+i*.343,y=1.59+R()*.57;
     g.tube([u,.624,1.041],[x,y,1.082],.031,.014,leaf,6);
     for(let j=0;j<4;j++)spray(g,x,1.269+.144*j,1.078,.424,j*2.5+i,.331,j%2?light:leaf);
     flower(g,x,y,1.092,.266,i?flax:accent,0xffb345,.122*i,.96)
    }
   }
  }
  mount(wall,g,side*width,0,0,1,-side*PI/2);
  W.brushSurface(wall,'plank',.63)
 }
}
W.locations.bakehouse=stage=>{
 const o=morning(stage,true);
 skyline(o);windowBay(o);bench(o);knead(o);stove(o);sendBread(o);shelves(o);sunlight(o);daybreak(o);returns(o);W.bakeLink?.(o);
 return {parts:o.list.filter(g=>g.indices.length),summer:o.s,
  cells:Array.from({length:49},(_,i)=>[i%7-3,0,floor(i/7)-3]),
  sky:o.shift(0x649dbc,0x319bc5),fog:o.mist,skySlope:3.94,sunTint:o.shift(0xffcd95,0xffefa4),
  pitch:10.694,aim:-5.334,yaw:.535,distance:20.41,playPitch:76.82,scenicFov:q=>47.16+.059*q}
};
})(window.WindSpace);
