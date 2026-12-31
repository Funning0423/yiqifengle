/* 云顶餐厅 · the bakehouse at the upper cable station.
 * The terrace, restaurant, trestles, rope and car share one world.
 * No canvas, textures or extra cameras. +Z is the front edge of the table. */
(function(W){
'use strict';
const {Shape,tint,mix,rgb,clip,smooth,random}=W;
const {PI,sin,cos,sqrt,hypot,pow,abs,max,min,exp,atan2}=Math,T=2*PI;
const ivory=0xffedc6,cream=0xfff9e3,toast=0xe4a256,butter=0xffda7b,
 oak=0x975735,walnut=0x623938,bark=0x482d35,tile=0xc44028,scarlet=0xed482b,
 brass=0xd08634,shade=0x18394a,juniper=0x185b5a,mint=0x63b094,steel=0x325b66;
const floor=-1.24,back=-4.812,front=4.627;
const won=state=>state?.status==='won',pulse=state=>clip(state?.pulse||0);
function tri(g,p,q,r,a,b=a,c=a){
 g.indices.push(g.v(...p,a),g.v(...q,b),g.v(...r,c))
}
function face(g,p,q,r,s,a,b=a,c=b,d=a){
 const k=g.v(...p,a);g.v(...q,b);g.v(...r,c);g.v(...s,d);g.quad(k,k+1,k+2,k+3)
}
function rod(g,a,b,w,c,n=5){g.tube(a,b,w,w,c,n)}
function run(g,fn,w,c,n=9,facets=5){
 let p=fn(0);
 for(let j=1;j<=n;j++){const q=fn(j/n);rod(g,p,q,w,c,facets);p=q}
}
function wash(g,x,y,z,w,d,c=0x452738,a=.48,n=16){
 const k=g.v(x,y,z,tint(c,1,a));
 for(let j=0;j<n;j++){
  const t=T*j/n;
  g.v(x+cos(t)*w,y,z+sin(t)*d,tint(c,1,0));g.indices.push(k,k+1+j,k+1+(j+1)%n)
 }
}
function flare(g,x,y,z,r,c,opacity){
 for(const a of [.49,1.22]){
  const k=g.v(x,y,z,tint(c,1,opacity));
  for(let j=0;j<12;j++){
   const u=T*j/12;
   g.v(x+r*cos(u),y+r*sin(u)*cos(a),z-r*sin(u)*sin(a),tint(c,1,0));
   g.indices.push(k,k+1+j,k+1+(j+1)%12)
  }
 }
}
function context(stage){
 const s=clip(stage?.ordinal|0,1,5),cells=[],parts=[];
 // Morning buns, lunch boxes, a clear late breakfast, the four-o'clock
 // bell and a golden supper. Ambient colours do not affect the tokens.
 const [sky,fog,sun,fill,cloth,car]=[
  [0x5fbce8,0xffe5b8,[1.026,.99,.95],0x859dc9,0xd54a36,0xec3a29],
  [0x229bdd,0xcdeee7,[1,1.029,1.02],0x6794ca,0x1e9095,0xff5433],
  [0x5fb9ee,0xf5f2d7,[1.045,1.025,.975],0x729fc1,0x5488c5,0xe43927],
  [0xe88773,0xffd78e,[1.126,.915,.812],0x8882bf,0xc54636,0x219e95],
  [0x4856a1,0xffb482,[.941,.807,.872],0x666bba,0x9965a3,0xd53f36]
 ][s-1];
 const part=(name,move=null,alpha=false,lit=false)=>{
  const g=new Shape();g.name=name;
  if(move)g.animate=move;if(alpha)g.transparent=true;if(lit)g.lit=true;
  parts.push(g);return g
 };
 const ao=part('窗边和餐具下的软影',null,true);
 const lamps=part('面包房的炉光与餐灯',null,false,true);
 const halos=part('暖灯散进高山薄雾的光',null,true,true);
 function done(){
  const air=rgb(fog),bounce=rgb(fill);
  for(const g of parts){
   if(g.lit||g.transparent)continue;
   const p=g.positions,c=g.colors;
   for(let i=0,j=0;i<p.length;i+=3,j+=4){
    const x=p[i],y=p[i+1],z=p[i+2],radius=g.animate?0:hypot(x,z);
    const f=.71*smooth((radius-9)/47);
    const k=g.animate?0:.017*cos(1.56*x-.62*z)+.014*sin(2.11*z+.33*x+y);
    for(let b=0;b<3;b++){
     const v=c[j+b],light=v*(sun[b]+k)+bounce[b]*(1-v)*(s===5 ? .133:.071);
     c[j+b]=clip(light*(1-f)+air[b]*f)
    }
   }
  }
  return {parts:parts.filter(g=>g.indices.length),cells,sky,fog,playPitch:74.5,
   aim:-4.08,yaw:[6.1,1.8,7.2,4.3,3.7][s-1],pitch:[12.6,13.3,12.2,13.1,12.7][s-1],distance:18.88}
 }
 return {s,cells,part,ao,lamps,halos,cloth,car,done}
}

// Rounded, uneven contours. The underside is cooled by the valley, the
// top catches warm light. Used for banks of cumulus and mixed foliage.
function clump(g,x,y,z,w,h,d,shade0,mid,tip,seed=0,n=8){
 const rows=[[.014,-.96],[.79,-.619],[1,.02],[.852,.581],[.43,.929],[.007,1.01]];
 g.patch(n,5,(u,v,i,j)=>{
  const a=T*u+.22*j+seed,C=cos(a),S=sin(a),[r,b]=rows[j];
  const f=r*(1+.11*sin(3*a+seed)+.057*cos(5*a-.33*j));
  const up=b+r*.12*cos(3*a-.41*seed),l=clip(.422+.499*up-.28*C*f-.164*S*f);
  const c=mix(mix(shade0,mid,smooth(l*1.79)),tip,smooth((l-.45)*1.86));
  return [x+w*(C*f+.094*b),y+h*up,z+d*S*f,c]
 })
}
function pine(g,x,y,z,h,seed){
 rod(g,[x,y-.33,z],[x+.03*h,y+h*.91,z],.041*h,0x46433f,5);
 for(let j=0;j<3;j++){
  const b=y+h*(.33+.225*j),r=h*(.207-.037*j);
  const low=j===2?0x17666a:0x15455a;
  const top=j===2?0x9dbd5e:0x649951;
  clump(g,x+.02*h*j,b,z,r,.226*h,r*.88,low,0x307670,top,seed+j*.47,6)
 }
}
function mountains(o){
 const {s,part}=o,r=random(44037),g=part('云海深处的花岗岩山脊与积雪沟');
 // Concentric, eroded ridges, each closed around the camera. The snow
 // starts at an irregular altitude and follows the folded rock faces.
 for(let k=0;k<3;k++){
  const R=[55,36,23][k],n=168,phase=[.24,-.056,.13][k];
  const stone=[0x5e80a3,0x466990,0x296880][k],sunny=[0xb5c4ce,0xaec4cb,0x87a971][k];
  const peaks=k===1?[[.006,9.13,.226],[.268,6.58,.195],[-.397,6.53,.176],[.607,5.14,.191]]:[];
  g.patch(n,14,(u,v,i,j)=>{
   const a=T*u+phase,ca=cos(a),sa=sin(a);
   const x=atan2(sa,ca);
   const vein=sin(13*a+.41*k)+.603*sin(23*a+.154*j)+.417*cos(39*a+.073*j);
   let crest=[8.2,3.1,1.707][k]+[2.31,1.31,.74][k]*sin(5*a+2*k)+.853*vein;
   for(const [center,h,w] of peaks)crest=max(crest,h*pow(max(0,1-abs(x-center)/w),.686)+.314*vein);
   if(k===2)crest-=3.21*exp(-3.69*x*x);
   const y=-14+(crest+14)*v,rad=R+(v-1)*R*.294+2.068*vein+1.749*cos(6*a+.58*k);
   const light=clip(.427-.161*vein+.274*cos(18*a+j*.097)+.23*sin(7*a-k));
   let c=mix(stone,sunny,light*.923);
   if(k<2){
    const line=[6.99,4.46][k]+1.68*sin(11*a-.24*k)+.83*cos(28*a)+.478*sin(39*a-j*.7);
    const snow=smooth((y-line)*1.71);
    c=mix(c,mix(s>=4?0xc1b0cf:0xaed1e4,s>=4?0xffdfa4:0xfffced,light),snow)
   }else c=mix(c,0x185468,clip(.45-y*.143));
   return [rad*sa,y,-rad*ca,c]
  })
 }
 // The lower clouds part at the centre, so the ridge remains legible.
 const clouds=part('背风面的云瀑');
 for(let j=0;j<23;j++){
  const a=j*2.399,R=20+13*r(),x=sin(a)*R,z=-cos(a)*R,y=-2.62+2.651*r();
  for(let q=0;q<4;q++){
   const w=1.89+2.641*r();
   clump(clouds,x+q*1.88,y+1.06*r(),z+.41*q,w,.217*w+r()*1.91,w*.61,
    0x7394b9,0xcadfe7,0xfff8df,a+q,8)
  }
 }
 for(let j=0;j<16;j++){
  const x=j*2.03-16.2,y=4.34+.995*sin(.74*j)+1.23*r();
  if(x>-6&&x<4)continue;
  clump(clouds,x,y,-32.6+r()*3.857,2.802,.471+.77*r(),1.99,
   0xb3c3de,0xf2ecdf,0xfff9e7,j,8)
 }
 const wisp=part('越过下方山鞍的薄云',(n,t)=>n.setPosition(1.901*sin(.083*t),.136*cos(.177*t),0));
 for(let j=0;j<6;j++)clump(wisp,1.299+j*1.572,.472+.342*cos(4*j),-16.653-.394*j,2.39,
  .451+.292*cos(2*j),1.119,0x9ab3ce,0xe0e8e6,0xfff8e7,j,8);
 const green=part('山脊的云杉和向阳草坡');
 const soil=(x,z)=>-7.03+.164*abs(x)+1.67*sin(x*.31+.131*z)-.956*cos(.491*z)+.66*cos(.67*x);
 green.patch(52,34,(u,v)=>{
  const x=u*47-23.5,z=18-39*v,h=soil(x,z);
  return [x,h,z,mix(0x185366,0x99b64d,clip(.58+.122*h-.183*sin(.527*x-1.28*z)))]
 });
 for(let j=0;j<48;j++){
  const x=-18+36*r(),z=-10.23-r()*7.961;
  pine(green,x,soil(x,z)-.42,z,2.49+2.806*r(),r()*T)
 }
}

// The terrace extends under the serving hatch. It is separate from the
// kitchen table and continues underneath the splayed oak trestles.
function terrace(o){
 const {part,s,ao}=o,g=part('山岩上的悬挑露台和登山步道'),r=random(119);
 g.box(-.51,floor-.332,.741,19.05,.381,16.601,walnut);
 for(let i=0;i<28;i++){
  const x=(i-14)*.68-.178;
  const c=mix(0x8b5043,0xc68450,r()*.61);
  g.box(x,floor-.079,.741,.669,.157,16.586,c);
  for(let j=0;j<6;j++){
   const z=-6.895+2.37*j+.51*r(),a=x+r()*.43-.251;
   tri(g,[a,floor+.002,z],[a+.033,floor+.002,z+.68],[a,floor+.002,z+1.7],c,tint(c,.765),c)
  }
 }
 for(const x of [-9.644,-5.54,-1.91,1.5,4.88,8.589]){
  g.box(x,floor-.67,.71,.437,.427,16.99,walnut);
  for(const z of [-6.327,-.828,3.88,8.472]){
   g.box(x,-5.835,z,.494,8.541,.512,0x593c36);
   g.box(x,-2.357,z,.575,.211,.597,0x29404b);
   for(const d of [-1,1])rod(g,[x,-3.761,z],[x+d*1.674,-1.733,z],.16,oak,6)
  }
 }
 // Low back rail and side rails. No high post or branch in front of the lens.
 for(const [a,b,n] of [
  [[-.417,-5.853],[8.772,-5.853],8],
  [[8.772,-5.853],[8.772,8.931],10],
  [[-9.74,-4.031],[-9.74,8.931],9],
  [[-9.74,8.931],[8.772,8.931],13]]){
  const at=(i,h)=>[a[0]+(b[0]-a[0])*i/n,h,a[1]+(b[1]-a[1])*i/n];
  for(const h of [-.771,-.216])rod(g,at(0,h),at(n,h),h<-.4 ? .055:.096,oak,6);
  for(let i=0;i<=n;i++){
   g.box(...at(i,-.659),.135,1.328,.132,walnut);
   g.box(...at(i,.019),.192,.1,.197,toast);
   if(i<n)for(const d of [-1,1])rod(g,at(d<0?i:i+1,-1.022),at(i+.5,-.448),.037,woodTone(s),4)
  }
 }
 for(const d of [-1,1]){
  const z=d*5.753;
  for(const x of [-5.148,5.079]){
   // Tall-backed cafe chairs stay beyond the playable centreline.
   for(const sx of [-1,1])for(const sz of [-1,1]){
    const stem=sz===d ? .86:.413;
    g.box(x+.532*sx,floor+stem,z+sz*.465,.122,stem*2,.133,oak)
   }
   g.box(x,floor+.811,z,1.274,.111,1.11,toast);
   for(let j=0;j<2;j++)g.box(x,.408-.326*j,z+d*.461,1.258,.191,.122,j?oak:juniper);
   wash(ao,x,floor+.012,z,1.18,.899,0x322135,.53);
  }
 }
 // Blue alpine gentian and buttercups on the outer lip of the deck.
 for(let i=0;i<16;i++){
  const z=7.129+r()*2.461,x=-8.482+i*1.104;
  clump(g,x,-.731,z,1.08,.439+.392*r(),.776,0x164f52,0x42834e,0x9aba4b,i,8)
 }
}
function woodTone(s){return s>=4?0xbe7643:0xc78a52}

function kitchenTable(o){
 const {s,part,ao,cells}=o,g=part('长餐台 · 榆木拼板和榫接桌架'),r=random(8019);
 for(let j=0;j<49;j++)cells.push([j%7-3,0,(j/7|0)-3]);
 // Wide boards run from the kitchen to the open end of the table. Short
 // joints, if any, are outside the puzzle area. No grid or cell markings.
 const left=-7.8,right=6.384;
 const edges=[back,-3.658,-2.458,-1.287,-.487,.691,1.49,2.438,3.691,front];
 const v=.257+.061*s;
 function sunlight(x,z){
  const a=x+.719*z+(s-3)*.77,b=z-.272*x;
  const shadow=(t,w)=>exp(-(t*t)/(w*w));
  const mullion=.995*shadow(a+2.722,v)+.718*shadow(a-1.343,v*.873)+.526*shadow(b+1.836,v*.827);
  const frame=smooth((a+6.223)/1.91)*(1-smooth((a-3.976)/1.789));
  const branches=.551*cos(2*x+z)+.447*sin(x-2*z)+.245*cos(4*x-1.826*z);
  const flutter=.105*clip((abs(x)+abs(z)-2.724)*.443)*clip(.42+branches);
  return clip(.586+.47*frame-.277*mullion-flutter-.202*max(0,abs(z)-3.822));
 }
 const plane=(x,z,w)=>{
  const sunlight0=sunlight(x,z),cool=s===5?0x805566:0x986a57,sun=s===5?0xe4a056:0xe5b377;
  const c=mix(cool,sun,sunlight0),fire=s>=4 ? .047*exp(-.36*(x*x+(z+3.22)**2)):0;
  return tint(c,w+.018*sin(.635*x+1.32*z)+fire)
 };
 // The deep backing prevents any gaps when the table is seen edge-on.
 g.box((left+right)*.5,-.153,(back+front)*.5,right-left,.234,front-back,0x9c6045);
 for(let i=1;i<edges.length;i++){
  const a=edges[i-1],b=edges[i],l=.953+.06*r();
  g.patch(91,9,(u,v,k,j)=>{
   const x=left+(right-left)*u,z=a+(b-a)*v;
   const light=j===0 ? .835:j===9 ? .933:j===1?1.038:1;
   return [x,0,z,plane(x,z,l*light+.012*cos(x*.617+j*4.77))]
  });
  for(let j=0;j<13;j++){
   const x=left+.171+r()*(right-left-1.63),z=a+(.13+.717*r())*(b-a),len=.472+1.076*r(),dry=.907+r()*.172;
   const grain=(u,d)=>[x+u*len,.002,z+.02*sin(PI*u)*sin(1.33*x)+d];
   const c=plane(x,z,l);
   tri(g,grain(0,0),grain(.59,.014+.026*r()),grain(1,0),c,tint(c,dry),plane(x+len,z,l))
  }
  if(i%2===1){
   const x=i%4===1?4.746:-4.433,z=(a+b)*.5;
   g.patch(22,2,(u,v)=>{
    const a=T*u;
    return [x+(.234+.118*v)*cos(a),.003,z+(.046+.039*v)*sin(a),plane(x,z,v===.5 ? .835:l)]
   })
  }
 }
 for(const z of [front,back]){
  const d=z>0?1:-1;
  face(g,[left,0,z],[right,0,z],[right,-.045,z+d*.012],[left,-.045,z+d*.012],
   0xffdb90,0xe9ad65,0xc07549,0xc17b48);
  face(g,[left,-.045,z+d*.012],[right,-.045,z+d*.012],[right,-.254,z],[left,-.254,z],
   0xad6630,0xbd773d,0x784036,0x82412c);
  g.box(-.7,-.361,z-d*.407,13.034,.26,.159,walnut);
 }
 for(const x of [left,right])g.panel([x,0,back],[x,0,front],[x,-.153,front],[x,-.153,back],toast,oak);
 for(const x of [-6.15,-3.357,3.38,5.7]){
  g.box(x,-.341,-.03,.279,.231,8.971,oak);
  for(const d of [-1,1]){
   const h=d>0?front-.212:back+.212,z=h+d*.29;
   rod(g,[x,-.233,h],[x,floor+.046,z],.187,oak,8);
   rod(g,[x,-.844,h+d*.179],[x,-.29,h-.768*d],.09,walnut,5);
   g.box(x,floor+.097,z,.421,.208,.395,walnut);
   g.box(x,floor+.166,z,.432,.077,.412,brass);
   wash(ao,x,floor+.009,z,.673,.471,0x482336,.621)
  }
 }
 wash(ao,-.24,floor+.009,-.117,8.721,6.152,0x3c233e,.517,26);
 // The checked napkin is pinned at the front corners by real crockery.
 // It bends and gathers at the edge, never entering a playable landing.
 gingham(o,g,-4.312,-1.962,3.663,o.cloth);
 gingham(o,g,2.094,4.193,3.803,s===3?0xd56546:0x409583)
}
function gingham(o,g,left,right,start,ink){
 const nx=12,ny=8;
 const point=(u,v)=>{
  const roll=max(0,v-.604)/.396,x=left+(right-left)*u;
  const fold=.029*cos(26*u+.26*sin(9*u))+.017*sin(11*u+roll);
  const y=.018+.006*sin(7*u+3*v)-roll*(.496+.122*cos(8*u)+.067*(2*u-1));
  const z=roll?front+.034+.059*sin(2.14*roll)+fold*roll:start+(front+.034-start)*v/.604;
  return [x+.067*sin(v*PI)*(2*u-1),y,z]
 };
 const rows=[0,.121,.242,.363,.484,.604,.727,.864,1];
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
  const a=i/nx,b=(i+1)/nx,v=rows[j],w=rows[j+1];
  const c=mix(0xfff1d5,ink,.033+.406*((i&1)+(j&1)));
  const at=(t,h)=>tint(c,1.013-.19*h-.115*max(0,h-.604)*cos(26*t));
  face(g,point(a,v),point(b,v),point(b,w),point(a,w),at(a,v),at(b,v),at(b,w),at(a,w))
 }
}

// An open serving window, with its own counter, oven and room behind it.
// The long side wing becomes visible only when the player turns uphill.
function bakehouse(o){
 const {part,s,lamps,halos}=o,g=part('红瓦山屋的烘焙窗口、百叶与木构架');
 const x=-3.359,z=-7.267,plaster=0xffdfa3;
 const L=-6.3,R=-.415,rear=-12.22;
 g.box(-4.62,floor-.51,-9.419,9.43,1.164,6.723,0x845651);
 g.box(x,-.595,-9.581,5.998,1.206,4.864,oak);
 g.box(x,1.443,rear,6.119,3.257,.276,0x895641);
 g.box(x,2.632,z,5.938,1.131,.241,plaster);
 for(const X of [L,R]){
  g.box(X,1.037,-9.701,.223,4.476,4.947,0xac6246);
  g.box(X,1.021,z+.127,.234,4.533,.249,walnut);
  g.box(X,2.795,z+.128,.394,.623,.462,oak);
  g.box(X,-.757,z+.114,.351,.999,.437,0x884f3a)
 }
 for(const [a,b] of [[L,-5.017],[-.979,R]]){
  g.box((a+b)*.5,1.052,z,b-a,2.116,.308,plaster);
  for(let k=0;k<3;k++)g.box(a+(b-a)*(.21+.313*k),.514,z+.155,.077,1.024,.112,oak)
 }
 for(const X of [-5.012,-3.921,-.975]){
  g.box(X,1.09,z+.186,.159,2.178,.181,walnut);
  g.box(X,1.862,z+.221,.204,.249,.229,toast)
 }
 // The oven is set back from the timber wall. Its arch is solid brick.
 g.box(-2.691,.861,-9.691,2.394,1.747,1.56,0x9b4733);
 g.box(-2.691,.409,-8.875,1.925,.751,.123,bark);
 g.ball(-2.691,.718,-8.819,.89,.652,.068,0x492636,14,7);
 for(let k=0;k<11;k++){
  const a=k*PI/11,b=(k+1)*PI/11-.024;
  const pt=(t,r)=>[-2.691+r*cos(t),.592+r*.843*sin(t),-8.718];
  face(g,pt(a,.888),pt(b,.888),pt(b,1.101),pt(a,1.101),0xa65f39,0xb37242,0xffad63,0xffbe79)
 }
 for(let j=0;j<5;j++){
  const X=-3.311+.301*j;
  lamps.ball(X,.332,-8.62,.193,.272+.143*sin(3.683*j),.117,j%2?0xff852e:0xffb642,8,5)
 }
 flare(halos,-2.643,.631,-8.576,.918,0xffa42b,s>=4 ? .601:.31);
 for(const h of [0,1.974,2.099,3.127]){
  g.box(x,h,z+.171,6.227,.131,.303,h===0?toast:walnut)
 }
 g.box(-2.965,.039,-6.913,4.585,.181,.923,oak);
 g.box(-2.965,.141,-6.913,4.644,.065,.973,0xeab97c);
 for(let j=0;j<4;j++)g.box(-4.752+j*1.097,-.334,-6.982,.133,.718,.476,walnut);
 // Louvered shutters and a recessed double-glazed round window.
 tri(g,[L,3.164,z],[R,3.164,z],[x,5.612,z],0xe9a772,plaster,0xffedbb);
 tri(g,[L,3.164,rear],[R,3.164,rear],[x,5.612,rear],oak,toast,walnut);
 for(const d of [-1,1]){
  rod(g,[x+d*2.957,3.144,z+.172],[x,5.618,z+.172],.125,walnut,6);
  rod(g,[x+d*1.654,3.171,z+.147],[x+d*1.116,4.468,z+.147],.084,oak,6);
  const corner=x+d*1.524;
  g.box(corner,3.654,z+.191,.423,.889,.14,juniper);
  for(let j=0;j<6;j++)g.box(corner,3.303+j*.143,z+.271,.385,.082,.079,mint)
 }
 g.ball(x,4.032,z+.153,.821,.814,.185,walnut,22,8);
 g.ball(x,4.032,z+.199,.733,.738,.181,toast,22,8);
 lamps.ball(x,4.032,z+.239,.642,.645,.17,s>=4?0xffbc53:0x438e98,22,8);
 for(const d of [-1,1]){
  g.box(x+.247*d,4.032,z+.424,.061,1.213,.066,walnut);
  g.box(x,4.032+d*.236,z+.421,1.188,.051,.068,walnut)
 }
 if(s>=4)flare(halos,x,4.01,z+.449,1.186,0xffad4c,.39);
 // Barrel-tiled roof. Projecting rafter tails, curved clay courses and
 // a shadowed underside give the eaves thickness from above and below.
 const cap=part('覆瓦、烟囱和烤炉排气口');
 const roof=(d,u,v,lip=0)=>{
  const w=u*3.457,Y=5.79-.864*w+.088*u*u;
  return [x+d*w,Y+lip,-12.748+6.318*v]
 };
 for(const d of [-1,1]){
  const rows=12;
  for(let j=0;j<rows;j++){
   cap.patch(3,65,(u,v,i,k)=>{
    const r=(j+u)/rows,b=.029*cos(13*T*v),warm=clip(.487+.175*sin(.931*j)+.133*cos(T*v*2.428)-.082*d);
    let col=mix(0xa62b28,0xfd6432,warm);
    col=tint(col,[.772,.981,1.04,1.092][i]+b*2.202);
    return [...roof(d,r,v,.012+.043*u+b),col]
   });
   // Close the underside of the terracotta lips so the deck never
   // shines through a seam when looking down on the baked clay.
   if(j+1<rows)cap.patch(1,65,(u,v)=>[
    ...roof(d,(j+1)/rows,v,.012+.043*u+.029*cos(13*T*v)),
    tint(0x9c3926,.84+.286*u)
   ])
  }
  face(cap,roof(d,0,0,-.165),roof(d,1,0,-.165),roof(d,1,1,-.165),roof(d,0,1,-.165),
   walnut,bark,bark,oak);
  for(const v of [0,1])face(cap,roof(d,0,v,.062),roof(d,1,v,.062),roof(d,1,v,-.166),roof(d,0,v,-.166),
   0xd45027,tile,walnut,walnut);
  face(cap,roof(d,1,0,.076),roof(d,1,1,.076),roof(d,1,1,-.166),roof(d,1,0,-.166),tile,scarlet,walnut,oak);
  for(let j=0;j<11;j++)rod(cap,roof(d,.65,.03+.095*j,-.173),roof(d,1,.03+.095*j,-.173),.063,oak,5);
  rod(cap,roof(d,0,1.012,-.085),roof(d,1,1.012,-.085),.071,0x85382c,7)
 }
 rod(cap,[x,5.818,-12.79],[x,5.818,-6.401],.127,0xda522c,8);
 const chimney=[-1.886,5.651,-8.951];
 cap.box(chimney[0],4.879,chimney[2],.582,2.511,.561,0xaa5133);
 for(let j=0;j<6;j++)cap.box(chimney[0],4.961+j*.201,chimney[2],.594,.042,.587,0xf5a86a);
 cap.box(chimney[0],6.141,chimney[2],.778,.171,.707,walnut);
 cap.turned(chimney[0],6.222,chimney[2],[[.237,0,steel],[.204,.323,steel],[.301,.378,shade],[.034,.491,steel]],10);
 // Side wing weatherboarding and its lean-to roof.
 g.box(-7.853,.441,-8.883,3.238,3.491,5.827,oak);
 g.box(-7.927,2.277,-8.941,3.779,.231,6.422,tile);
 for(let i=0;i<9;i++)g.box(-7.935,-1.109+i*.353,-5.947,3.289,.233,.131,0xb2784b);
 for(let i=0;i<2;i++){
  const X=-8.612+i*1.433;
  g.box(X,.673,-5.811,1.153,1.936,.211,walnut);
  for(let j=0;j<4;j++)lamps.box(X+(j%2-.5)*.532,.674+((j>>1)-.5)*.828,-5.683,
   .469,.766,.066,s>=4?0xffb94c:0x5ca3a4)
 }
 // Scalloped butter-yellow awning over the hatch. Off-white underside
 // reflects the oven glow at dusk.
 for(let j=0;j<13;j++){
  const a=-5.274+j*.354,col=j%2?ivory:0xe7a732;
  g.patch(5,6,(u,v)=>{
   const y=2.629-.813*v+.171*v*v+.03*sin(u*PI);
   return [a+.354*u,y,-7.236+1.416*v,tint(col,.932+.074*sin(PI*u)+.029*v)]
  });
  g.patch(5,1,(u,v)=>[a+.354*u,1.987+.03*sin(u*PI)-v*(.132+.114*sin(PI*u)),-5.818+.043*v,tint(col,1-.184*v)])
 }
 for(const X of [-5.279,-.667]){
  rod(g,[X,1.263,-7.163],[X,1.981,-5.824],.047,walnut);
  rod(g,[X,2.611,-7.231],[X,1.967,-5.817],.044,oak)
 }
 for(const X of [-4.704,-2.791,-1.238]){
  // Suspend from the underside of the canvas. A taller hook cut three
   // black slots through the striped fabric from the board camera.
   const f=(X+5.274)/.354%1,t=.876/1.416;
   const hang=2.629-.813*t+.171*t*t+.03*sin(f*PI);
   rod(g,[X,hang-.011,-6.36],[X,1.594,-6.36],.019,shade);
  g.turned(X,1.487,-6.36,[[.288,0,juniper],[.217,.091,mint],[.082,.209,juniper]],11);
  lamps.ball(X,1.447,-6.36,.142,.157,.145,0xffe789,9,5);
  flare(halos,X,1.424,-6.329,.618,0xffb344,s>=4 ? .529:.171)
 }
 for(let q=0;q<3;q++){
  const puff=part('屋脊上飘远的柴火烟',(n,t)=>{
   const a=(t*.166+q/3)%1,k=.019+sin(PI*a)**.711;
   n.setPosition(chimney[0]+a*.863,6.674+1.726*a,chimney[2]-.334*a);
   n.setScale(k,k,k)
  },true);
  puff.ball(0,0,0,.278+q*.046,.248,.257,tint(0xfff7ef,1,.206),9,5)
 }
}

// Cable geometry and pulley motion share exactly the same catenary sample.
// The carrier's origin is the point where the rollers meet the track rope.
function lift(o){
 const {part,s,car,ao,lamps,halos}=o,g=part('山脊吊厢索道的钢架和到站木梯');
 const A=[-.162,3.578,-6.678],B=[10.437,4.947,-8.741],C=[21.321,6.083,-15.426];
 const span=(a,b,h)=>u=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-4*h*u*(1-u),a[2]+(b[2]-a[2])*u];
 const cable=span(A,B,.396),extension=span(B,C,.534);
 const yaw=atan2(A[2]-B[2],B[0]-A[0])*180/PI;
 for(const line of [cable,extension]){
  run(g,line,.031,shade,24,5);
  run(g,u=>{const [x,y,z]=line(u);return [x,y+.289,z-.37]},.018,steel,20,4)
 }
 for(const [x,h,z] of [A,B,C]){
  const base=x<1?-4.613:-8.268;
  // Both feet descend to bedrock. The cross-beam carries a pair of
  // sheaves directly under the cable rather than a floating wire.
  for(const d of [-1,1]){
   rod(g,[x+d*.411,base,z-.241],[x+d*.201,h-.32,z-.241],.13,steel,7);
   g.box(x+d*.411,base,z-.241,.591,.637,.649,0x6f7d76);
   g.ball(x+.224*d,h-.117,z,.152,.152,.105,shade,10,5);
   g.ball(x+.224*d,h-.114,z+.075,.091,.094,.052,brass,9,4);
  }
  const steps=x<1?6:10;
  for(let j=0;j<steps;j++){
   const t=j/steps,d=j%2?1:-1,a=base+(h-.544-base)*t,b=base+(h-.544-base)*(j+1)/steps;
   rod(g,[x+(.411-.21*t)*d,a,z-.241],[x-(.411-.21*t)*d,b,z-.241],.056,0x527580)
  }
  g.box(x,h-.304,z-.241,1.018,.252,1.274,juniper);
  g.box(x,h-.181,z-.277,.811,.087,.853,brass);
  g.box(x,h+.014,z-.405,.147,.559,.133,steel);
  g.ball(x,h+.247,z-.396,.092,.093,.069,walnut,8,5)
 }
 g.box(.491,1.226,-7.162,3.437,.228,2.102,woodTone(s));
 g.box(.488,1.114,-6.145,3.441,.155,.165,walnut);
 for(const X of [-.922,1.931]){
  for(const Z of [-7.813,-6.379]){
   g.box(X,-1.773,Z,.241,5.948,.264,walnut);
   rod(g,[X,-.553,Z],[X+.917*(X<0?1:-1),1.113,Z],.088,oak,6)
  }
  g.box(X,1.719,-7.806,.133,.818,.154,oak)
 }
 g.box(.531,2.132,-7.804,3.182,.118,.147,toast);
 // Steps descend along the side of the restaurant, behind the rail.
 for(let j=0;j<11;j++){
  const X=2.352+j*.291,h=1.326-.232*(j+1);
  g.box(X,h-.101,-6.673,.322,.211,1.265,oak);
  g.box(X,h+.019,-6.673,.347,.055,1.356,toast)
 }
 for(const Z of [-7.285,-6.076])rod(g,[2.186,1.087,Z],[5.455,-1.499,Z],.155,walnut,6);
 // Small lit signal on the station side, clear of the gondola's travel.
 g.box(-.361,2.26,-6.057,.306,.774,.22,shade);
 for(let j=0;j<2;j++)lamps.ball(-.359,2.081+j*.324,-5.931,.109,.109,.061,j?0xea6141:0x90ffc3,9,5);
 flare(halos,-.359,2.08,-5.908,.286,0x76ffe9,.283);
 wash(ao,.242,1.349,-6.671,1.574,.599,0x26192f,.63);
 let finish=-1;
 const stop=.138;
 function pose(n,t,state){
  const arriving=stop+(.632-stop)*(1-clip(t/2.41))**2;
  if(won(state)){if(finish<0)finish=t}else finish=-1;
  const exit=finish<0?0:smooth((t-finish)/2.04);
  const u=arriving+(.823-arriving)*exit;
  const [x,y,z]=cable(u),sway=.683*sin(1.811*t)+.36*pulse(state)*sin(t*5.12)+2.14*sin(exit*T);
  n.setPosition(x,y,z);n.setRotationFromEuler(.409*sin(t*1.293),yaw,sway)
 }
 const body=part('往返索道的山莓红吊厢',pose);
 const glass=part('缆车车窗的天光与旅人剪影',pose,false,true);
 // A soft, rounded four-cornered car, with a projecting glazed upper half.
 const section=[[.737,.445,-2.072,0x803631],[.931,.567,-1.962,car],
  [.994,.591,-1.499,car],[1.011,.6,-1.428,ivory],[.985,.578,-1.327,cream],
  [.949,.547,-.807,steel],[.983,.599,-.732,cream],[.954,.576,-.658,car],
  [.771,.452,-.563,car],[.422,.291,-.533,0x842c28],[.003,.003,-.533,walnut]];
 const corner=(x,n)=>Math.sign(x)*pow(abs(x),n);
 body.patch(28,section.length-1,(u,v,i,j)=>{
  const a=T*u,[w,d,y,c]=section[j],x=corner(cos(a),.445),z=corner(sin(a),.445);
  return [x*w,y,z*d,tint(c,.95-.119*x-.054*z+.089*max(0,-z))]
 });
 body.box(0,-2.011,0,1.471,.155,.852,shade);
 for(const x of [-.666,.664])body.box(x,-2.079,0,.083,.111,.954,steel);
 // Roof skylight and the articulated hanging yoke.
 body.box(0,-.55,0,1.217,.071,.636,ivory);
 body.box(0,-.507,0,.998,.079,.531,juniper);
 for(const d of [-1,1]){
  body.box(0,-.46,d*.279,1.159,.041,.053,brass);
  rod(body,[d*.426,-.499,0],[d*.083,-.091,0],.052,shade,7);
  body.ball(d*.133,.078,0,.088,.084,.053,steel,9,5);
  body.ball(d*.133,.079,.043,.046,.046,.022,brass,8,4);
  body.box(d*.134,-.022,.056,.057,.227,.04,steel);
  rod(body,[d*.373,-.529,-.219],[d*.063,-.112,0],.039,steel);
  for(let j=-1;j<=1;j++){
   const X=j*.524,Z=.593*d;
   face(glass,[X-.239,-.818,Z],[X+.239,-.818,Z],[X+.239,-1.372,Z],[X-.239,-1.372,Z],
    s>=4?0xffeb99:0xc1f5ef,s>=4?0xffbf73:0x6bc3d8,
    s>=4?0xe37851:0x195682,s>=4?0xb86844:0x2f7f9c);
   body.box(X-.253,-1.089,d*.596,.049,.608,.047,car);
   const x=X+.078*j;
   glass.ball(x,-1.154,.613*d,.097,.105,.027,0x29536a,7,5);
   glass.ball(x,-1.319,.61*d,.141,.091,.024,0x285366,8,4);
   tri(glass,[X-.212,-.839,Z*1.043],[X-.121,-.839,Z*1.043],[X-.221,-1.028,Z*1.043],
    0xe5fafa,0xb4e6ee,0x7dbbca)
  }
  body.box(.783,-1.086,.59*d,.064,.633,.066,car);
  body.box(0,-1.391,.612*d,1.68,.065,.056,ivory);
  body.box(.977*d,-1.087,0,.053,.553,.68,s>=4?0xffb158:0x71c1da);
  body.box(.999*d,-1.081,0,.056,.623,.061,car);
  body.ball(0,-1.711,d*.592,.153,.157,.028,ivory,10,5);
  tri(body,[-.115,-1.78,d*.625],[.099,-1.78,d*.625],[-.01,-1.604,d*.625],juniper,mint,juniper)
 }
 body.box(0,-.093,0,.409,.123,.161,steel)
}

// A few real leaves and geraniums near the rail soften the edge of the
// platform. The nearest flowers grow below the tabletop, not over it.
function sprig(g,p,a,len,h,w,c){
 const x=cos(a),z=sin(a);
 const pt=(t,b)=>[p[0]+x*t*len-z*b,p[1]+h*t+.39*w*sin(t*PI)-.366*abs(b),p[2]+z*t*len+x*b];
 const m=g.v(...pt(0,0),0x255d44);
 g.v(...pt(.536,-w),tint(c,.798));g.v(...pt(.569,0),tint(c,1.174));
 g.v(...pt(.55,w),tint(c,.887));g.v(...pt(1,0),c);
 g.indices.push(m,m+1,m+2,m,m+2,m+3,m+1,m+2,m+4,m+2,m+3,m+4)
}
function flowers(g,x,y,z,size,r,c){
 for(let j=0;j<12;j++){
  const a=T*j/12+r()*.377;
  sprig(g,[x,y,z],a,size*(.57+.622*r()),size*(.137+.713*r()),size*.228,
   j%3===1?0xaabb36:j%2?0x479447:0x2e8064)
 }
 for(let j=0;j<5;j++){
  const a=j*2.4,h=y+size*(.66+r()*.328),X=x+cos(a)*size*.614,Z=z+sin(a)*size*.614;
  rod(g,[x,y,z],[X,h,Z],.016,0x638438,4);
  const rr=size*(.227+.112*r()),mid=[X,h,Z];
  const outer=t=>[X+rr*cos(t),h+rr*(.309-.655*sin(t)),Z+rr*.774*sin(t)];
  for(let i=0;i<6;i++){
   const b=i*T/6+.138;
   tri(g,mid,outer(b),outer(b+1.135),0xffbb4a,c,i%2?c:mix(c,ivory,.56))
  }
  g.ball(X,h+.019,Z+.018,.054,.044,.052,butter,5,3)
 }
}
function kitchenGarden(o){
 const {part,s,ao}=o,r=random(24753),g=part('小栏杆上的天竺葵和山地香草');
 const colors=[0xed434a,0xffcc45,0xffebe5,0xf47342,0xffad50];
 for(const [x,y,z,n,size] of [[-3.382,-.361,-5.547,4,.371],[3.731,-.352,-5.541,4,.366],
  [-4.703,3.211,-6.928,3,.297],[-2.014,3.211,-6.928,3,.297],
  [-3.256,-.639,6.813,3,.369],[3.628,-.629,6.718,4,.367]]){
  const length=.479*n;
  g.box(x,y-.174,z,length,.382,.488,oak);
  for(const d of [-1,1])g.box(x,y-.116*d,z+.257,length+.068,.093,.098,d>0?walnut:toast);
  g.box(x,y+.021,z,length-.066,.076,.392,0x483832);
  if(y>2){
   for(const d of [-1,1])rod(g,[x+d*.477,2.658,z-.282],[x+d*.477,3.091,z+.226],.044,steel)
  }else for(const d of [-1,1])g.box(x+d*.313*length,(y+floor)*.5,z,.117,y-floor,.171,walnut);
  for(let j=0;j<n;j++)flowers(g,x+.459*(j-(n-1)*.5),y+.037,z,size,r,j%3===1?ivory:colors[s-1]);
  if(y<0)wash(ao,x,floor+.009,z,length*.931,.584)
 }
 for(const d of [-1,1])for(let j=0;j<4;j++){
  const x=d*(6.625+1.921*r()),z=-10.47-4.241*r(),h=1.71+1.162*r();
  clump(g,x,-5.42,z,3.28,3.749,3.86,0x1b4959,0x46835e,0xbdd055,j,10);
  for(let i=0;i<3;i++)pine(g,x+i-1,-3.195,z+.317*i,2.84+h*r(),i*2.47)
 }
 for(const d of [-1,1]){
  const X=d*7.20,z=-4.79;
  rod(g,[X,-1.409,z],[X-.056*d,2.638,z-.149],.193,walnut,7);
  for(let j=0;j<7;j++){
   const a=j*2.4,x=X+1.39*cos(a),Z=z+1.06*sin(a),y=2.726+.524*sin(a*3);
   rod(g,[X,.674,z],[x,y,Z],.088,oak,5);
   clump(g,x,y,Z,1.341,1.374,1.283,0x104b50,0x4f9b46,0xdde64e,a,9)
  }
  for(let j=0;j<5;j++)clump(g,d*(6.56+r()*1.39),-.596,z+1.36+j*.599,.91,.618,.957,
   0x135062,0x3a8e56,0xadc745,j,8)
 }
}

function plate(g,x,y,z,w,d){
 g.turned(x,y,z,[[.57*w,0,0x658d91,d*.57],[.84*w,.021,0xe3c695,d*.84],
  [w,.067,ivory,d],[.993*w,.084,0x35858a,d*.993],[.884*w,.093,cream,d*.884],
  [.717*w,.062,0xd3c8a6,d*.717],[0,.056,ivory,0]],20)
}
function roll(g,x,y,z,r,a){
 const at=(w,h,d)=>[x+r*(cos(a)*w-sin(a)*d),y+r*h,z+r*(sin(a)*w+cos(a)*d)];
 function crust(u,v){
  const t=PI*u,w=cos(t),f=sin(t)**.624,b=T*v;
  const h=.329+.369*f*sin(b),d=.552*f*cos(b);
  return [w,h,d]
 }
 g.patch(14,12,(u,v)=>{
  const [w,h,d]=crust(u,v);
  const c=mix(0x9b401b,0xffb438,clip(.117+1.039*h-.194*d-.14*w));
  return [...at(w,h,d),c]
 });
 for(const X of [-.52,-.046,.423]){
  g.patch(6,1,(u,v)=>{
   const w=X+.19*(u-.5)+v*.087;
   const b=1.571+(u-.5)*1.731,f=sin(Math.acos(w))**.624;
   return [...at(w,.338+.369*f*sin(b),.552*f*cos(b)),v?0xffe5a2:0xffcf67]
  })
 }
}
function berry(g,x,y,z,r,color){
 g.ball(x,y,z,r,r*.939,r,color,8,6);
 g.ball(x-.351*r,y+.813*r,z-.212*r,.221*r,.13*r,.179*r,ivory,6,3)
}
function jar(g,x,y,z,h,c){
 g.turned(x,y,z,[[.184*h,0,steel],[.214*h,.063*h,0xb5ddd6],[.217*h,.547*h,c],
  [.207*h,.616*h,c],[.128*h,.761*h,c],[.123*h,.887*h,c],[.147*h,.911*h,tile],
  [.143*h,.974*h,scarlet],[0,h,0xff7350]],11)
}
function cup(g,x,y,z,r){
 g.turned(x,y,z,[[r*.61,0,steel],[r*.792,r*.179,ivory],[r,r*1.142,cream],
  [r*.927,r*1.181,0xffdc8b],[r*.861,r*1.044,0xab784d],[0,r*1.051,0x553530]],15);
 run(g,t=>[x+r*(.831+.697*sin(t*PI)),y+r*(.628+.379*cos(t*PI)),z],r*.094,ivory,6,5)
}
function pie(g,x,y,z,r){
 g.turned(x,y,z,[[.743*r,0,0x9c5429],[.96*r,.24*r,0xfcae39],[r,.332*r,0xffdfa4],
  [.827*r,.431*r,0xfff6da],[.62*r,.418*r,0x6e2e61],[0,.408*r,0x7d243f]],16);
 for(let i=0;i<7;i++){
  const a=T*i/7;
  berry(g,x+.493*r*cos(a),y+.524*r,z+.493*r*sin(a),.21*r,i%3?0x672d92:0xef3a4e)
 }
 berry(g,x,y+.647*r,z,.292*r,0xd72341)
}
function bell(o,g,x,y,z){
 g.turned(x,y,z,[[.33,0,walnut],[.378,.066,bark],[.372,.116,oak],[.342,.151,brass],
  [.316,.169,0x764126],[.326,.234,0xcc6312],[.269,.368,0xfcb332],
  [.164,.449,butter],[.068,.461,0x992f1d],[0,.464,brass]],19);
 const top=o.part('开餐铃的按帽',(n,t,state)=>{
  const p=pulse(state),w=won(state) ? .025*(1+sin(t*15)):0;
  n.setPosition(x,y+.442-.088*p*p-w,z)
 });
 top.turned(0,0,0,[[.033,.012,walnut],[.038,.131,walnut],[.109,.141,brass],
  [.107,.193,butter],[0,.207,ivory]],11);
 const echo=o.part('烤箱出炉的铃声',(n,t,state)=>{
  const a=1-pulse(state),b=won(state) ? .859+.101*sin(5*t):sin(PI*a);
  n.setPosition(x,y+.412+a*.101,z);n.setScale(.017+b,.017+b,.017+b)
 },false,true);
 for(const d of [-1,1])for(let j=0;j<2;j++){
  const f=u=>[d*(.391+j*.16+.081*sin(PI*u)),.051+.204*cos(PI*u),.051+.347*cos(PI*u)];
  run(echo,f,.033,0xffeb99,6,5)
 }
}
function letter(o,x,z){
 let accepted=-1;
 const g=o.part('收好寄回灯塔的家书',(n,t,state)=>{
  if(!won(state))accepted=-1;else if(accepted<0)accepted=t;
  const k=accepted<0?0:smooth((t-accepted)*1.9);
  n.setPosition(x,.046+.013*pulse(state)+k*(.063+.027*cos(3*t)),z);
  n.setRotationFromEuler(0,-8,0)
 });
 g.box(0,.026,0,1.149,.043,.709,0xfff4ce);
 tri(g,[-.571,.056,.347],[.572,.056,.347],[0,.058,-.057],0xf8cd91,0xffe6b0,0xffebc3);
 tri(g,[-.566,.061,-.353],[.563,.061,-.353],[0,.061,.121],cream,ivory,0xffd496);
 for(const d of [-1,1])rod(g,[d*.562,.067,-.342],[0,.067,.121],.015,0xc38043,4);
 g.ball(0,.079,.096,.12,.064,.119,0xcd342a,11,5);
 sprig(g,[.008,.147,.105],-.84,.081,0,.034,butter)
}
function service(o){
 const {part,s,ao,lamps,halos}=o,g=part('高山餐桌的松软面包、果挞和早餐篮');
 const y=.182;
 // The breakfast shelf is dressed from both sides of the window.
 g.box(-4.396,y+.119,-6.743,.945,.229,.502,oak);
 for(let j=0;j<4;j++){
  const X=-4.683+.191*j;
  const g0=g.positions.length;
  roll(g,X,y+.423,-6.756,.505+.047*sin(4*j),0);
  const a=.825+.123*j,c=cos(a),q=sin(a),v=g.positions;
  for(let i=g0;i<v.length;i+=3){
   const x=v[i]-X,h=v[i+1]-y-.423;
   v[i]=X+x*c-h*q;v[i+1]=y+.423+x*q+h*c
  }
 }
 for(const X of [-3.623,-3.027]){
  plate(g,X,y,-6.866,.321,.294);roll(g,X,y+.078,-6.89,.28,X+.35)
 }
 jar(g,-1.237,y,-6.802,.798,cream);
 jar(g,-1.577,y,-6.811,.672,0xffae32);
 cup(g,-1.927,y,-6.814,.137);
 for(const X of [-4.462,-1.822,-3.051]){
  wash(ao,X,.182,-6.802,.743,.373)
 }
 // A larger brass service bell on the sill reacts to every match.
 bell(o,g,-2.485,y,-6.812);
 if(s>=4){
  for(const d of [-1,1]){
   const X=d*3.482;
   g.turned(X,.029,4.006,[[.142,0,walnut],[.119,.264,oak],[.149,.303,brass]],9);
   lamps.ball(X,.248,4.006,.086,.207,.086,0xffecac,8,5);
   flare(halos,X,.211,4.006,.711,0xff9f33,.505)
  }
 }
 const left=-2.814,right=2.791,z=4.143;
 for(const X of [left,right])wash(ao,X,.041,z,.759,.46,0x5d343b,.435);
 plate(g,left,.032,z,.53,.389);
 if(s===5)pie(g,left,.124,z,.321);
 else if(s===4){
  roll(g,left,.111,z,.349,-.17);
  berry(g,left+.223,.193,z+.181,.112,0xc62737)
 }else if(s===3){
  roll(g,left-.141,.132,z,.259,-.752);roll(g,left+.149,.144,z,.248,-.714)
 }else{
  roll(g,left,.121,z,.424,-.194);
  for(let d=0;d<2;d++)berry(g,left+.103+.154*d,.162,z+.138-d*.017,.095,0xd52d1d);
  sprig(g,[left+.156,.248,z+.137],2.56,.232,.026,.077,0x459441)
 }
 if(s===1||s===3||s===4){
  if(s===3){
   jar(g,right-.18,.046,z,.674,0xfff9df);
   cup(g,right+.207,.047,z+.066,.173)
  }else if(s===4)pie(g,right,.057,z,.374);
  else{
   plate(g,right,.049,z,.48,.346);cup(g,right,.124,z,.241)
  }
 }else if(s===2){
  g.box(right,.121,z,.947,.201,.657,oak);
  g.box(right,.225,z,.895,.018,.593,0xffeab9);
  for(let d=0;d<2;d++)roll(g,right+.146,.242,z-.149+d*.271,.219,-.129);
  for(let d=0;d<3;d++)berry(g,right-.242+.059*(d%2),.298,z+.149*(d-1),.108,d===1?0xdb4437:0x723492);
  g.box(right,.26,z+.336,.976,.109,.066,toast);
  g.box(right,.26,z-.336,.976,.109,.066,toast)
 }else letter(o,right,z);
 // Steam stays over the far counter, never crossing a landing or the HUD.
 for(let j=0;j<2;j++){
  const steam=part('从窗台上升起的一缕热气',(n,t,state)=>{
   const u=(t*.566+.5*j)%1,a=.011+sin(PI*u)**.79;
   n.setPosition(-1.927+.068*sin(u*T),.368+.589*u+.087*pulse(state),-6.814);
   n.setScale(a,a,a)
  },true);
  steam.ball(0,0,0,.079,.136,.086,tint(0xffface,1,.286),7,4)
 }
}
W.locations ||= {};
W.locations.bistro=function(stage){
 const o=context(stage);
 mountains(o);terrace(o);bakehouse(o);lift(o);
 kitchenGarden(o);kitchenTable(o);service(o);
 return o.done()
};
})(window.WindSpace);
