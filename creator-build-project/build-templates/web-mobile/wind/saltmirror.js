/* Two skies. Laguna on the high salt plain after an afternoon rain.
 * A single water level, mirrored world-space meshes and a thin mineral
 * crust. Turning the camera changes the parallax of both halves. */
(function(W){
'use strict';
const {Shape,clip,mix,smooth,random,tint,rgb}=W;
const {PI,sin,cos,sqrt,min,max,abs,floor,hypot,exp,pow}=Math,T=PI*2;
const {line,arc,tri,space}=W.riverside,{shortLens,cumulus,slab,arch}=W.upcountry;
const water=-.131;
const white=0xfffdf2,ice=0xd6f7fa,coral=0xf86655,red=0xb13235,deep=0x253967,blue=0x1581ac,
 moss=0x86b53b,lime=0xe3e762,warm=0xffbe46,oak=0xa9532d,chestnut=0x5d3032;
const skies=[0x2585bf,0x188eb9,0x287db9,0x528eb5,0x455b95],horizons=[0xbbeafa,0xb0e4ed,0xd0eeff,0xffe8cd,0xffb073];
function circlet(g,x,y,z,rx,rz,col,n=24,width=.014){
 g.patch(n,1,(u,v)=>{
  const a=T*u;
  return [x+(rx-width*v)*cos(a),y,z+(rz-width*v)*sin(a),col]
 })
}
function distant(o){
 const sky=skies[o.k],fog=horizons[o.k],g=o.air;
 g.name='风过远山';
 // Two unequal nested ranges with a snow line that descends into gullies.
 for(let j=0;j<2;j++){
  const col=j===0?0x557fc1:0x356da6,d=63-19*j;
  g.patch(216,8,(u,v,i,k)=>{
   const a=u*T,dx=sin(a),dz=cos(a);
   const y0=1.811+.94*sin(11*a-.46*j)+.633*cos(7*a-j)+.299*cos(33*a+j)+.161*sin(64*a+j);
   const land=dz>0?.919:.426+.4*smooth((.056+abs(dx))/.526);
   const cone=exp(-(((dx+.094)/.092)**2))*(dz<0?1:0);
   const r=d-6*(1-v)+1.16*cos(6*a+j)+1.404*sin(21*a-j+v*.51);
   const h=(y0+1.061)*land+(j?1.2:4.82)*cone;
   const lit=.34+.151*sin(9*a+2*v)+.128*cos(37*a-2*v)+.101*cos(a*67+v);
   let c=mix(col,fog,clip(.26+.123*(1-j)+.156*(1-v)-.285*lit));
   if(k===0||k===1)c=mix(c,0x87718e,k?.432:.318);
   if(k>6&&j===0)c=mix(c,ice,.116+lit*.896);
   return [r*dx,water+v*h*(j?.79:1.21),r*dz,c]
  })
 }
 const volcano=(x,y,z,w,h)=>{
  const stone=0x385d9b;
  const profile=[0,.041,.121,.217,.32,.44,.517,.656,.83,.985,1,1.019];
  g.patch(83,11,(u,v,i,j)=>{
   const a=T*u,t=profile[j],sx=cos(a),sz=sin(a);
   const r=j===11?.011:w*(.049+.961*max(0,1-t)**1.72+.058*(1-t));
   const crag=.093*sin(11*a+.56*t)+.083*cos(6*a-t)+.039*sin(28*a+5*t);
   const sash=.061*sin(9*a)+.08*cos(6*a)+.099*abs(sin(14*a+.221));
   const yy=h*(j===0?0:t+crag*.326+(j===6?sash:0));
   const k=clip(.51-.362*sx+.146*sin(13*a+.7*t)+.183*cos(31*a-t)+.103*cos(a*46+t*.45));
   const c=j<6?mix(stone,0x9894b2,k*.718+.082*t):mix(0x5c9ad9,j>7?white:ice,min(1,k+.018*j));
   return [x+r*sx*(1+crag)-.37*t,y+yy,z+r*sz*.637,mix(c,fog,.191)]
  })
 };
 volcano(-3.208,water,-31.08,14.562,5.215);
 volcano(7.142,water,-39.891,16.98,4.86);
 const r=random(4402);
 for(let j=0;j<7;j++){
  const [x,y,z,w]=[[-11.652,6.084,-32.4,4.076],[9.937,6.828,-41.3,5.829],[.814,10.891,-46.6,2.005],
   [-18.61,4.786,-16.78,5.25],[16.94,5.312,-12.466,4.215],[-8.52,3.814,-42.5,1.315],[3.16,3.349,-36.9,1.126]][j];
  const cloud=o.move('盐湖积云 '+j,(n,t)=>n.setPosition(.732*sin(t*.053+j),0,.215*cos(.077*t+j)));
  cumulus(cloud,x,y,z,w,fog,mix(0x759eda,fog,.21),o.s===5?0xffdbba:0xfffffd,182+j)
 }
 for(let j=0;j<69;j++){
  const x=r()*72-36,z=-28.731-23*r();
  g.ball(x,2.1+r()*1.743,z,.437+1.972*r(),.025+.065*r(),.225,mix(white,fog,.211+.142*r()),8,3)
 }
}
// Sufficient for a shoreline reflection. Only above-water solids participate.
// Drop the lowest steep faces rather than duplicate any of the playable
// objects, controls or the salt plate. No render target or second camera.
function mirror(s,colors=true){
 const g=new Shape(),p=s.positions,c=s.colors,b=s.indices;
 const below=[];
 g.name='倒影 · '+s.name;
 for(let i=0,j=0;i<p.length;i+=3,j+=4){
  const x=p[i],y=p[i+1],z=p[i+2];
  const shimmer=.011*sin(21.381*y+z*.53)*min(1,max(0,y-water)*2);
  const k=colors?clip(.223+.097*sin(.268*z)+.036*cos(16*y)):0;
  below.push(y<water-.03);
  g.v(x+shimmer,2*water-max(water,y),z+.009*sin(x*1.76+y*6.75),
   mix([c[j],c[j+1],c[j+2]],0x239adb,k))
 }
 for(let i=0;i<b.length;i+=3){
  const a=b[i],v=b[i+1],w=b[i+2];
  if(!below[a]||!below[v]||!below[w])g.indices.push(a,w,v)
 }
 if(s.animate)g.animate=s.animate;
 return g
}
// Raised brine crust. The crystalline breaks grow toward the water. They
// are independent of the seven rows. All 49 bases rest directly on the salt.
const rim=a=>4.026*pow(abs(cos(a))**6.9+abs(sin(a))**6.9,-1/6.9)*(1+.031*sin(6*a+.21)+.017*cos(11*a)+.012*sin(22*a));
function crust(o){
 const g=o.hand,r=random(173);g.name='天然盐台';
 const tone=[[0xb5deeb,0xfcf4ea,0x84c3da],[0xb9d5f4,0xfff5ec,0x90cfe2],[0xbee4ea,0xfff3d9,0x81c5d7],
  [0xd5d9eb,0xffefcd,0xc3aacb],[0xabc6e5,0xfed5bd,0xa89fc3]][o.k];
 g.patch(120,28,(u,v)=>{
  const a=T*u,d=rim(a)*v,x=d*cos(a),z=d*sin(a);
  const wide=.467+.18*sin(.861*x+z*1.242)+.116*cos(.529*x-.723*z)+.076*cos(2*a+1.452*z);
  const grain=clip(wide+.038*cos(4.62*x+3.271*z)+.031*r()-.04*(x>1.3));
  const edge=smooth((v-.774)/.224);
  const y=v>.915?-.047*edge+.016*sin(a*28.75)*edge:0;
  return [x,y,z,mix(mix(tone[0],tone[1],grain),tone[2],edge*.382)]
 });
 g.patch(120,4,(u,v,i,j)=>{
  const a=u*T,d=rim(a),k=[.995,1.003,1.008,1.021,1.046][j];
  const h=[-.038,-.02,-.051,-.099,-.223][j]+.017*sin(a*22)+.014*r();
  return [d*k*cos(a),h,d*k*sin(a),[tone[1],white,ice,tone[2],0x3396c3][j]]
 });
 const seams=o.part('盐花和晶缝',true),R=.83;
 // Deterministically jitter shared corners without opening holes between them.
 const warp=(x,z)=>[x+.109*sin(4.26*x+3.32*z),z+.109*cos(2.729*x-4.441*z)];
 for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){
  const x=(i+.5*(j&1))*sqrt(3)*R+.318,z=j*1.5*R-.31;
  for(let k=0;k<3;k++){
   const p=u=>warp(x+R*cos((k+.5+u)*PI/3),z+R*sin((k+.5+u)*PI/3));
   const [X,Z]=p(0),[Y,U]=p(1);
   if(hypot(X,Z)>rim(Math.atan2(Z,X))*1.096)continue;
   const dx=U-Z,dz=X-Y,b=1/hypot(dx,dz);
   seams.patch(9,3,(t,v,h,l)=>{
    const a=X+(Y-X)*t,c=Z+(U-Z)*t;
    const m=hypot(a,c)/rim(Math.atan2(c,a)),end=clip((m-.344)*1.83);
    const side=(v-.5)*(.042+.047*end)+.017*sin(19*t)*sin(t*PI);
    const alpha=m>.969?0:([.006,.41,.179,.001][l])*(.154+.75*end);
    return [a+dx*b*side,.003,c+dz*b*side,tint(l===2?0x558ab6:white,1,alpha)]
   })
  }
 }
 const edge=o.part('盐晶小岛');
 for(let i=0;i<169;i++){
  const a=r()*T,d=rim(a)+.15+pow(r(),3)*.516,x=d*cos(a),z=d*sin(a),w=.045+.207*pow(r(),2);
  if(abs(x)<1.01&&z>4.25||abs(x)<.718&&z<-4.1)continue;
  const h=r()*.174+.042,c=mix(0xafdfee,white,.318+.639*r());
  edge.turned(x,water-.023,z,[[.94*w,0,0x569bb8],[w,.38*h,c],[.747*w,.841*h,ice],[.38*w,h,white],[0,h,white]],6,a);
 }
 for(let i=0;i<180;i++){
  const a=r()*T,d=rim(a)*(.713+.211*r()),x=d*cos(a),z=d*sin(a),w=.011+.039*r();
  g.ball(x,.006,z,w,.008,w*.667,r()>.45?white:0xb4d9f2,6,3)
 }
}
function waterline(o){
 // More sky at eye level, pale blue mineral water looking down. The same
 // view pitch that drives the game lens changes the opacity of the film.
 const film=o.part('一层浅水',true,(n,t,s)=>{
  const h=clip(((s.viewPitch??13)-8)/67);
  film.opacity=.34+.592*smooth(h)
 });
 film.opacity=.424;film.cove='film';
 const hue=skies[o.k],middle=[0x258ed0,0x1c90cf,0x237fd8,0x569ec3,0x5855a6][o.k];
 film.patch(161,83,(u,v)=>{
  const a=u*T,d=72*v*v*v,x=d*cos(a),z=d*sin(a);
  const angle=clip((d-rim(a))/3.079),flow=.507+.24*sin(z*2.342+x*.236)+.141*cos(z*3.28-.932*x)+.073*sin(6*x+z*8);
  const c=mix(mix(0x2fbbcd,0xcefff3,clip(flow)),middle,clip(angle*.813+.112*sin(2.18*z+.51*x)+.073*sin(4.6*z-.66*x)));
  return [x,water,z,tint(mix(c,hue,.088+.095*sin(a*4.56)+.097*flow),1,.431+.257*(1-angle))]
 });
}
// Salt is dry at every playable coordinate. A skid pushes a fan of
// tilted flakes forward. On landing the spray is radial, with the same
// ballistic origin as the real piece. Nothing propagates to the shore.
function flakes(o){
 const R=random(4561);
 for(const [j,key] of ['touch','fall'].entries()){
  let id=-1,start=0;
  const g=o.part(j?'落子 · 盐晶':'交换 · 盐痕',true,(n,t,s)=>{
   const hit=s[key];
   if(!hit||s.reduced){n.active=false;return}
   if(id!==hit.id){
    id=hit.id;start=t;
    n.setPosition(hit.cell%7-3,.018,floor(hit.cell/7)-3);
    const angle=Math.atan2(-(hit.dz||0),hit.dx||1e-9);
    n.setRotationFromEuler(0,(j?.91*id:angle)*180/PI,0)
   }
   const u=clip((t-start)/(j?.617:.562));
   const r=.194+(1-(1-u)**3)*(j?.781:.875);
   n.active=u<1;g.opacity=.953*(1-smooth((u-.265)/.735));
   const lift=4.0*u*(1-u);
   n.setScale(r,.091+.909*lift,r)
  });
  g.opacity=0;
  const count=j?16:13;
  for(let i=0;i<count;i++){
   const a=j?T*(i+.33*R())/count:(R()-.5)*3.28;
   const w=.034+.026*R(),d=.468+R()*.193;
   const X=d*cos(a),Z=d*sin(a),Y=.067+.161*R();
   const tone=i%4?white:0xb4ddfa;
   // Tiny facets. The bottom of a grain stays darker than its sunlit crown.
   g.turned(X,Y,Z,[[.83*w,0,0x7497bf],[w,.65*w,tone],[.38*w,1.399*w,white],[0,1.499*w,white]],5,2.6*i);
   if(i%2)continue;
   const low=j?.337:.176;
   g.patch(6,2,(u,v)=>{
    const r=low+(d-low)*u,k=.025*(2*v-1)*sin(PI*u);
    return [r*cos(a)-k*sin(a),.008,r*sin(a)+k*cos(a),tint(v===1?white:0x8daac8,1,(v===1?.79:.25)*sin(PI*u))]
   })
  }
 }
}
function flamingo(g,q,facing,bent=false,near=true){
 const pale=0xffc4aa,pink=0xff6a72,deeper=0xe9365c,navy=0x261e38,leg=0xd53756;
 const p=(x,y,z)=>[q*x*facing,water+q*y,q*z];
 const tube=(a,b,w,c,d=w)=>g.tube(p(...a),p(...b),w*q,d*q,c,near?7:4);
 const soft=(x,y,z,a,b,d,c,n=12)=>g.ball(...p(x,y,z),q*a,q*b,q*d,c,n,near?7:4);
 // Long shin, backward tarsus and webbed toes, a slightly bent supporting leg.
 for(const side of [-1,1]){
  const knee=[.106+side*.042,.391,.075*side],foot=side<0&&bent?[.52,.043,-.072]:[-.018+.17*side,-.011,side*.076];
  tube([-.026,.864,.078*side],knee,.026,leg,.017);
  tube(knee,foot,.016,0xb7344c,.022);
  soft(...knee,.033,.048,.027,0xe44659,6)
 }
 // Wingtips and overlapping salmon flight feathers.
 const feather=(x,y,z,w,h,d,col,a)=>{
  const origin=g.positions.length;
  soft(x,y,z,w,h,d,col,near?13:8);
  const C=cos(a),S=sin(a),[X,Y]=p(x,y,z);
  for(let j=origin,arr=g.positions;j<arr.length;j+=3){
   const dx=arr[j]-X,dy=arr[j+1]-Y;
   arr[j]=X+C*dx-facing*S*dy;arr[j+1]=Y+facing*S*dx+C*dy
  }
 };
 feather(.361,.802,0,.342,.076,.146,navy,-.196);
 feather(.123,.879,0,.467,.234,.233,pink,-.156);
 soft(-.18,.869,.001,.293,.273,.223,0xff7b78);
 for(const s of [-1,1]){
  feather(.136,.894,s*.157,.397,.141,.108,deeper,-.206);
  feather(.158,.993,s*.148,.39,.109,.109,0xff9c92,-.136);
  if(near)for(let j=0;j<6;j++)feather(.411-.088*j,.99+.021*j,.227*s,.133,.047,.041,j%2?pink:0xff8782,-.384)
 }
 // Construed as sections normal to the S-curve. No billboards or image poses.
 const spline=bent?
  [[-.242,.941,.135],[-.446,1.023,.093],[-.598,.931,.074],[-.738,.732,.055],[-.764,.549,.046],
   [-.731,.389,.046],[-.664,.267,.054],[-.681,.201,.064],[-.744,.176,.081]]:
  [[-.223,.833,.221],[-.39,.897,.146],[-.536,.998,.098],[-.604,1.126,.072],
   [-.588,1.267,.061],[-.455,1.417,.057],[-.413,1.566,.055],[-.459,1.679,.058],
   [-.554,1.744,.064],[-.636,1.747,.079]];
 const extended=[spline[0],...spline,spline.at(-1)];
 const points=[];
 for(let i=1;i<extended.length-2;i++)for(let j=0;j<(near?3:1);j++){
  const t=near?j/3:0;
  points.push(extended[i].map((v,k)=>{
   const a=extended[i-1][k],w=extended[i+1][k],d=extended[i+2][k];
   return v+.5*t*(w-a+t*(2*a-5*v+4*w-d+t*(d-a+3*(v-w))))
  }))
 }
 points.push(spline.at(-1));
 g.patch(near?10:6,points.length-1,(u,v,i,j)=>{
  const [x,y,w]=points[j],a=u*T,s=points[max(0,j-1)],t=points[min(j+1,points.length-1)];
  const d=Math.atan2(t[1]-s[1],t[0]-s[0]);
  return [...p(x-w*sin(d)*cos(a),y+w*cos(d)*cos(a),w*sin(a)),tint(mix(pink,pale,.16+.5*v),.897+.124*sin(a)+.093*cos(a))]
 });
 const [x,y]=spline.at(-1);
 soft(x-.042,y,0,.142,.117,.108,0xffa495);
 for(const k of [-1,1]){
  soft(x-.079,y+.018,.092*k,.043,.04,.023,warm,8);
  soft(x-.087,y+.023,.11*k,.024,.025,.015,navy,8)
 }
 tube([x-.123,y-.008,0],[x-.245,y-.057,0],.071,pale,.065);
 tube([x-.241,y-.056,0],[x-.301,y-.148,0],.065,navy,.02)
}
function flock(o){
 const birds=[[-1.91,-6.479,1.019,-1,-13,false],[2.356,-6.835,.829,1,-26,true],
  [-.379,-13.244,.762,-1,15,false],[.946,-12.873,.639,-1,11,true],
  [-5.153,-12.56,.558,1,21,false],[-6.4,-13.6,.619,-1,28,true],
  [6.423,-12.087,.643,-1,3,false],[4.77,-10.46,.612,1,-18,true],
  [-9.247,-16.28,.521,1,17,false],[10.329,-6.825,.843,1,-64,false]];
 for(const [i,[x,z,h,s,yaw,drink]] of birds.entries()){
  const pose=(n,t,v)=>{
   const q=v.reduced?0:t;
   const gaze=i<2?(v.pulse||0)*(v.lastCell%7-3)*1.93:0;
   n.setPosition(x,0,z);n.setRotationFromEuler(0,yaw+2.178*sin(q*.46+i*.82)+gaze,0)
  };
  const g=o.part('盐滩火烈鸟 '+i,false,pose);flamingo(g,h,s,drink,i<4);
  o.ao.fade(x,water+.022,z,h*.697,.267*h,0x373f8a,.36,14);
 }
 for(let i=0;i<3;i++){
  const g=o.move('涉水的波纹 '+i,(n,t)=>{
   g.opacity=.452+.432*cos(2.8*t+i*T/3)
  },true);g.opacity=.786;
  for(const [x,z,h,s] of birds){
   const d=h*(.189+.223*i);
   circlet(g,x,water+.027,z,d*1.2,d,0xe5fffd,24,.016)
  }
 }
}
function lodge(o){
 const g=o.part('盐砖小屋与风马旗'),r=random(8);
 const cut=(x,y,z,w,h,d,c)=>{
  g.box(x,y+h*.5,z,w,h,d,c);
  g.box(x,y+h*.942,z,w+.02,.045,d+.02,0xfff9d1)
 };
 // Keep the house to one side of the reflected volcano, so there is an
 // unbroken eye-line to the far shore through the arch of the birds.
 const x=3.316,z=-16.368;
 g.turned(x,water,z,[[5.093,.002,0x8fa4a5,2.462],[4.677,.196,0xe2dfca,2.305],
  [4.115,.251,0xfff4cc,1.864],[.001,.257,white,.001]],24);
 for(let i=0;i<94;i++){
  const a=r()*T,b=3.665+r()*1.145,w=.122+r()*.288;
  g.ball(x+cos(a)*b,.069,z+sin(a)*.424*b,w,.169+r()*.213,w*.79,mix(0x477657,0x9cb764,r()),8,4)
 }
 function house(x,z,w,h){
  const y=.119,wide=w*.53,n=7;
  g.box(x,y+h*.5,z,w,h,w*.71,0xf6ebd5);
  for(let j=0;j<7;j++)for(let i=0;i<n;i++){
   const w1=w/n,d=w*.377;
   cut(x+(i-3+.149*(j%2))*w1,y+j*h/7,z+d,w1*.982,h/7-.014,.138,mix(0xf4c893,white,r()*.967))
  }
  const D=w*.481,Z=z+w*.377+.101;
  arch(g,x,y+.016,Z,.105*w,.65*h,0x956846,0x583f51);
  for(const i of [-1,1]){
   const X=x+i*.319*w;
   g.box(X,y+.482*h,Z,.163*w,.324*h,.071,0x26628b);
   for(let a of [-1,1])g.box(X+.1*w*a,y+.502*h,Z+.06,.086*w,.38*h,.033,0x328f9b);
   g.box(X,y+.491*h,Z+.051,.024,.361*h,.04,0xffefa7);
   g.box(X,y+.465*h,Z+.051,.171*w,.037,.046,0xffefa7);
   g.box(X,y+.28*h,Z+.076,.227*w,.112,.176,oak)
  }
  const roof=(u,v,side)=>{
   const fall=v**.861;
   return [x+(2*u-1)*(.377+.241*v)*w,y+h*(1.512-.569*fall)+.017*cos(55*u),z+side*D*v]
  };
  for(const s of [-1,1]){
   g.patch(38,8,(u,v,i,j)=>[...roof(u,v,s),tint(mix(0x8b4835,0xecad65,.65+.112*sin(T*17*u)),.96-.22*v+.086*cos(38*u))]);
   line(g,roof(0,1,s),roof(1,1,s),.062,oak);
   for(let i=0;i<=2;i++)line(g,roof(i/2,0,s),roof(i/2,1,s),.032,0xdb9941);
   tri(g,roof(.5+.5*s,0,1),roof(.5+.5*s,1,1),roof(.5+.5*s,1,-1),0xa96739)
  }
  line(g,roof(0,0,1),roof(1,0,1),.079,warm);
  g.box(x+w*.236,y+h*1.394,z-.147*w,.291,h*.683,.342,0xffebbd);
  g.box(x+w*.236,y+h*1.71,z-.147*w,.377,.126,.42,chestnut)
 }
 house(x,z,3.442,1.692);house(x+2.945,z-.978,2.221,1.169);
 const f=t=>[-.24+t*5.796,2.167-.495*sin(PI*t),z+1.938];
 for(const t of [0,1])line(g,[f(t)[0],.072,z+1.938],f(t),.037,oak);
 arc(g,f,17,.012,chestnut);
 for(let j=0;j<16;j++){
  const u=.032+j*.061,p=f(u),q=f(u+.047);
  tri(g,p,q,[(p[0]+q[0])*.5+.039,p[1]-.296,.12+p[2]],[0xd16a52,0x48898c,white][j%3])
 }
}
function outcrops(o){
 const g=o.part('盐花、垫草与浅汀'),r=random(721),mist=o.part('水线与银色涟漪',true);
 const shard=(x,y,z,w,h,lean)=>{
  const blue=mix(0x5cb7cc,0xc5d7f8,r());
  const rings=[[.918,.006],[1,.186],[.83,.767],[.035,1]];
  g.patch(5,3,(s,t,i,j)=>{
   const a=T*s+.318,[rad,lift]=rings[j];
   return [x+w*rad*cos(a)+lift*lean,y+h*lift,z+w*rad*sin(a)*.763,
    tint(mix(blue,white,.097+.897*lift),.943-.105*cos(a)+.067*cos(2*a))]
  })
 };
 const green=(x,y,z,w)=>{
  for(let v=0;v<7;v++){
   const a=T*.38199*v,h=.69+.37*r(),q=w*(.18+.41*r());
   g.ball(x+w*.561*cos(a),y+q*.38,z+w*.48*sin(a),q,q*h,.892*q,mix(0x3a9665,0xbece3c,r()),8,4);
   if(v%2){
    const X=x+w*.561*cos(a),Z=z+w*.48*sin(a);
    for(let k=0;k<4;k++)g.ball(X+.049*cos(k*PI*.5),y+q*1.302,Z+.049*sin(k*PI*.5),.049,.034,.044,white,5,3);
    g.ball(X,y+q*1.408,Z,.033,.031,.037,warm,5,3)
   }
  }
 };
 const stones=[
  [-3.697,-5.303,.641],[3.598,-5.51,.624],[3.822,4.118,.489],[-3.665,4.411,.396],
  [-11.422,-11.24,1.346],[9.45,-20.996,1.556],[-16.511,-23.276,2.165],
  [17.391,-9.51,2.133],[-7.391,-17.22,1.121],[-11.765,1.683,.711],
  [8.491,1.926,1.265],[1.976,12.041,1.017]
 ];
 for(const [j,[x,z,w]] of stones.entries()){
  const top=.102*w;
  g.turned(x,water-.068,z,[[w*.84,0,0x77b2d3,w*.695],[w,.098,0xd9e4e7,.669*w],
    [w*.746,top+.152,white,.537*w],[0,top+.168,white,0]],13,r());
  const y=water+top+.054;
  for(let i=0;i<12;i++){
   const a=T*i/12,d=.31+.599*r(),a1=T*r(),b=w*(.066+.211*r()),h=b*(.779+1.383*r());
   const p=x+cos(a)*d*w,q=z+sin(a)*d*.5*w;
   shard(p,y-.117,q,b,h,.244*b*sin(a1))
  }
  green(x+.22*w,y,z-.06*w,.497*w);
  for(let k=0;k<2;k++){
   const d=w*(1.15+.114*k);
   circlet(mist,x,water+.017,z,d,.748*d,tint(0xefffff,1,k?.351:.583),19,.026)
  }
  mist.fade(x+.084,water+.013,z+.21*w,w*1.357,.897*w,0x206993,.51,18)
 }
 // Sharp salt pyramids mark the path to the storehouse, in staggered rows.
 for(let j=0;j<6;j++){
  const x=-6.2+j*.721,z=-17.236+.274*cos(3*j),w=.423+.171*r(),h=.566+.315*r();
  g.turned(x,water-.021,z,[[w*1.38,0,0x8db4db],[w,.089,0xc9ddf4],[w*.394,h*.769,white],[.017,h,white]],9,.343*j);
  circlet(mist,x,water+.012,z,w*1.27,w*1.27,tint(0xf1fbff,1,.461),19,.026)
 }
 for(let j=0;j<3;j++){
  const spark=o.move('浮光 '+j,(n,t)=>{spark.opacity=.681*pow(.5+.5*cos(1.621*t+j*2.094),4)},true);
  spark.opacity=0;
  for(let k=0;k<6;k++){
   const a=T*r(),d=rim(a)+.306+3.756*r(),x=d*cos(a),z=d*sin(a),w=.042+.095*r();
   for(let side=0;side<4;side++){
    const P=(i,v)=>[x+cos(i*PI*.5)*v*w,water+.057,z+sin(i*PI*.5)*v*w*1.265];
    tri(spark,P(side,1),P(side-1,.17),P(side+1,.17),white)
   }
  }
 }
 if(o.s>=4){
  // Distant evening sun. Its position is reflected by the same water level.
  const x=o.s===4?-3.61:-4.842,y=o.s===4?9.124:7.756,z=-47.68;
  const disk=o.part('盐湖落日');
  disk.ball(x,y,z,1.263,1.263,1.263,0xffef9c,24,12);
  W.riverside.halo(o.gleam,x,y,z+1.261,4.694,4.694,0xffc44d,.372)
 }
}
// A salt-block light with a red cap. The same mesh sits on the rim of
// the active tile and in the counter. Positive z points towards the player.
function light(goal){
 const g=new Shape(),k=goal?1:.441,x=goal?0:-.318,z=goal?0:-.275,y=goal?.087:.338;
 if(!goal){
  g.ring(0,.136,0,.469,.079,0xb96236,36);
  g.ring(0,.164,0,.449,.05,0xfff695,36);
  for(const s of [-1,1])for(const t of [-1,1])if(t>0||s>0){
   const x=.339*s,z=.339*t;
   g.ball(x,.196,z,.076,.042,.076,0xf38c23,8,4);
   g.ball(x,.231,z,.048,.041,.048,0xfffd9f,8,4)
  }
 }
 // Form the light as a solid of revolution, then tip it toward the lens.
 const rows=[[.009,0,0x193e64],[.25,.007,0x29516c],[.236,.09,0x128ecc],[.195,.126,white],
 [.18,.239,white],[.18,.24,red],[.154,.382,coral],[.154,.383,white],[.137,.504,white],
 [.219,.523,0x43375e],[.211,.589,0x273e6b],[.145,.598,0xffb026],[.146,.777,0xfffe81],
 [.225,.79,0xbf351c],[.208,.83,0xff5031],[.02,.973,0xff7e2a]];
 g.patch(16,rows.length-1,(u,v,i,j)=>{
  const a=u*T,[r,h,c]=rows[j];
  return [x+k*r*cos(a),y+k*(.226+.795*r*sin(a)+.149*h),z+k*(.482-.96*h+.167*r*sin(a)),tint(c,.924-.204*cos(a)+.091*sin(a))]
 });
 for(const d of [-1,1]){
  const X=x+d*.157*k,Z=z-.181*k;
  g.panel([X,y+.339*k,Z-.019*k],[x+d*.432*k,y+.324*k,Z-.113*k],
   [x+d*.432*k,y+.324*k,Z+.101*k],[X,y+.339*k,Z+.021*k],0xffff89,0xffb524);
  g.tube([x+d*.127*k,y+.387*k,z-.062*k],[x+d*.118*k,y+.413*k,z-.233*k],.017*k,.017*k,0x513749,6)
 }
 g.ball(x-.039*k,y+.479*k,z-.154*k,.063*k,.032*k,.066*k,white,8,4);
 return g
}
W.saltLight=light;
function pool(goal){
 const g=new Shape();
 if(goal){
  const p=[[0,.043],[.206,.052],[.307,.127],[.337,.241],[.328,.327],[.218,.421],[.1,.466],[.013,.479]];
  g.patch(20,7,(u,v,i,j)=>{
   const [r,y]=p[j],a=u*T;
   return [cos(a)*r,y,.391+(.16-r)*.151-.752*v+.081*sin(a)*sin(v*PI),
    tint(mix(0x2e87ae,0x89e5e7,.347+.419*v+.199*sin(a)),.86+.197*sin(a)-.134*cos(a))]
  });
  g.ball(-.136,.331,.005,.062,.077,.072,white,9,4);
  circlet(g,.006,.089,.049,.412,.254,0x257eae,23,.046);
  circlet(g,0,.12,.092,.373,.221,0xb3feff,19,.034);
 }else{
  g.patch(31,7,(u,v,i,j)=>{
   const a=u*T,r=(.476+.017*sin(5*a)-.013*cos(7*a))*v;
   return [cos(a)*r,.028+.06*v*v,sin(a)*r,j===7?0x428ba5:mix(0x9cdedb,0x2b93b1,.29+.15*cos(a)+.152*sin(3*a))]
  });
  for(let j=0;j<3;j++)arc(g,t=>{
   const a=j*T/3+1.275*t,r=.436+.018*sin(5*a);
   return [cos(a)*r,.106,sin(a)*r]
  },7,.014,0xe4fff4,5);
  for(let i=0;i<3;i++)g.ball(.259+.089*i,.125+.052*(i%2),.398-.085*i,.047,.054,.045,i%2?white:0x6bc7d6,8,4)
 }
 return g
}
function tray(pale=false){
 const g=new Shape();
 // The counters rest in shallow marine-coloured dishes grown between
 // a few grains of salt. Irregular sides leave the water visible.
 const profile=[[.925,.353,.013,0x31507b],[1.032,.461,.089,0x5baeaf],[1.042,.443,.122,0xa0efe3],
   [1.041,.428,.151,0x256692],[.801,.349,.163,0x185b8c],[.09,.035,.166,0x225b7d],[0,0,.164,deep]];
 const f=t=>Math.sign(t)*abs(t)**.661;
 g.patch(50,profile.length-1,(u,v,i,j)=>{
  const [w,h,y,col]=profile[j],a=u*T,d=1+.037*sin(6*a)+.016*cos(11*a);
  const x=f(cos(a))*w*d,z=f(sin(a))*h*d;
  // A lighter seam of salt beneath the dark bicycle. Fade it into
  // the dish before the digits, leaving their contrast unchanged.
  const hue=pale?mix(col,0xd6ece0,smooth((.133-x)/.353)*smooth((y-.075)/.064)):col;
  return [x,y,z,tint(hue,.977-(pale?.077:.167)*cos(a)+.072*sin(4*a))]
 });
 for(let j=0;j<3;j++){
  const w=.059-.009*j;
  g.turned(.934+j*.034,.149,.191-.089*j,[[w,0,0x7cc4ed],[.866*w,.095+.018*j,ice],[.001,.135+.024*j,white]],5,j*.5)
 }
 return g
}
W.saltPool=pool;W.saltTray=tray;
W.locations.saltmirror=stage=>{
 const o=space(stage);distant(o);lodge(o);flock(o);waterline(o);crust(o);flakes(o);outcrops(o);
 const result=o.finish({brine:{k:o.k},lakeMirror:true,sky:skies[o.k],fog:horizons[o.k],skySlope:4.448,sunTint:0xffe4c6,scenicFov:shortLens,
  distance:18.862,aim:-5.682,pitch:[10.62,10.77,11.25,11.537,10.444][o.k],yaw:[1.4,-3.334,2.361,-1.721,3.557][o.k],playPitch:75.631});
 const copies=result.parts.filter(p=>p===o.air||p.name==='盐湖落日'||p.name.startsWith('盐花、')||p.name.startsWith('盐湖积云')||p.name.startsWith('盐砖小屋')||p.name.startsWith('盐滩火烈鸟')).map(g=>mirror(g));
 result.parts.push(...copies);
 return result
};
})(window.WindSpace);
