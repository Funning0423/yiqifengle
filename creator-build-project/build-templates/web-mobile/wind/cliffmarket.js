/* High above the water, the sorting bench is the front of the fruit
 * market. Planks, clipped canvas, wire and the carved pears all turn
 * under the same perspective. No photograph or viewport-aligned board. */
(function(W){
'use strict';
const {Shape,clip,smooth,random,rgb,mix,tint}=W;
const {PI,sin,cos,abs,pow,sqrt,min,max,hypot,floor,exp}=Math,T=PI*2;
const {line,arc,tri,drop,halo,space}=W.riverside;
const {shortLens,cumulus,slab,poplar}=W.upcountry;
const milk=0xfff1d8,burnt=0x825344,brick=0xaf6446,cedar=0xac754f,deep=0x5d4338,umber=0x77533e,oak=0xcf9259,
 tea=0xcf9a51,gilt=0xf3c576,peel=0xffda81,fruit=0xa7bc62,scarlet=0xda6440,
 moss=0x285b52,green=0x76a468,fern=0x45845d,young=0xa6be72,tile=0x427170,peacock=0x478a82,blue=0x3e7189;
const skies=[0x269ad2,0x2d9ccf,0x399dca,0x49a2c9,0x4f9cc3],mist=[0xe5f4eb,0xe7f4eb,0xe5f3ed,0xffebc7,0xffdeb1];
function horizon(o){
 const g=o.embers,s=o.k,fog=mist[s],cloud=mix(0xfffeef,0xffe1ba,s===4?.319:.017);
 g.name='山影与海峡';
 for(let [i,[x,y,z,w]] of [[-15,8.3,-37,4.47],[11.83,6.48,-46,4.81],[3.66,4.38,-44,1.547],
  [31.2,8.2,-32,5.6],[-35,6.242,-17,6.77],[28.7,5.3,-14,2.41],[-5.84,5.366,-41,1.729]].entries()){
  const p=o.move('海上积云 '+i,(n,t)=>n.setPosition(1.225*sin(.073*t+i*.54),.061*cos(t*.137+i),.335*cos(.049*t-i)));
  cumulus(p,x,y,z,w,fog,mix(0x6096b2,0xdead9b,s*.103),cloud,i*81+19)
 }
 // The evening light sits behind the actual ridges. Only the last
 // two visits have the sun low enough to enter this lens.
 if(s>2){
  const X=-2.252,Y=s===3?4.537:1.958,Z=-54.6;
  g.ball(X,Y,Z,1.164,1.164,1.164,(u,v)=>mix(0xfff2bd,0xfffcea,.53+.42*v),32,26);
  o.gleam.patch(56,20,(u,v)=>{
   const r=.968+v*8.571;
   return [X+r*cos(u*T),Y+r*sin(u*T),Z+.23-.076*r,tint(0xffdb8b,1,.621*pow(1.-v,4.21))]
  })
 }
 // Draw the trough of each layered headland at a different angle so the
 // eye follows the channel out, past the ferry, to an unbroken horizon.
 for(let j=0;j<3;j++){
  const c=[0x789caf,0x44878e,0x336c72][j];
  g.patch(448,10,(u,v)=>{
   const a=T*u,x=sin(a),z=-cos(a),d=59-9*j+4*sin(a*6+j)+v*3;
   const mid=[-.045,.073,-.031][j],gap=smooth((abs(x-mid)-.022-j*.055)*[5.162,3.878,3.821][j]);
   const peak=-4.29+gap*(7.041-j*1.509+1.89*cos(12*a+2*j)+1.068*sin(23*a+j)+.447*sin(37*a+3*j)
             +.496*cos(64*a+j)+.234*sin(89*a+4*j)+.127*cos(156*a-2*j))+.637*cos(18*a+.81*j);
   const h=peak-v*(peak+6.1),wash=.121*sin(55*a+j*5+v*1.24)+.093*cos(31*a+v*3.42)+.042*cos(119*a+v*2.2);
   const hue=mix(c,0xa3c9d0,clip(.28-.109*j+wash));
   return [x*d,h,z*d,mix(hue,mix(fog,0xdbe9e8,.582),clip(.162-.056*j+.127*v+.198*smooth(v*2-.164)+.335*wash))]
  })
 }
 const sea=o.sea;sea.name='望见白船的海峡';
 sea.patch(97,102,(u,v)=>{
  const x=(u-.5)*124,z=(v-.5)*124,d=hypot(x,z);
  const a=sin(x*1.87+z*3.48)*cos(z*2.67)+.57*sin(x*.88-z*2.07);
  const base=mix(0x48b9b2,0x357fa1,smooth((d-6.8)/23+.061*a));
  return [x,-3.882,z,mix(base,fog,.581*smooth((d-18)/43)+.06*a)]
 });
 sea.cove='water';
 const ship=o.strait={k:s,x:0,z:0,heading:0};
 // The turning ferry and its wake use the very same position and
 // heading. The near leg runs between the cliffs, beyond the ropes.
 const boat=o.move('一班白色渡轮',(n,t)=>{
  const a=.096*t-.372+o.k*.055;
  const x=1.495*sin(a),z=-23.124-10.466*cos(a);
  const heading=Math.atan2(-10.466*sin(a),1.495*cos(a));
  ship.x=x;ship.z=z;ship.heading=heading;
  n.setPosition(x,-3.886+.029*sin(1.31*t),z);
  n.setScale(.816,.893,.816);
  n.setRotationFromEuler(1.32*sin(t*.86),180/PI*heading,2.25*cos(1.68*t))
 });
 boat.turned(0,0,0,[[1.083,0,0x812728,.371],[1.431,.243,brick,.473],[1.525,.399,milk,.487],[0,.401,0xffca62,0]],18);
 boat.box(-.164,.541,0,1.667,.345,.653,milk);boat.box(.167,.786,0,.844,.247,.619,0xfff1bf);
 for(let s of [-1,1])for(let j=0;j<5;j++)boat.box(-.79+.283*j,.562,.332*s,.214,.138,.024,0x19618c);
 boat.box(.187,.925,0,.967,.063,.763,tile);
 boat.box(.245,.978,0,.437,.051,.418,peacock);
 for(const i of [-1,1]){
  line(boat,[-1.127,.427,.339*i],[.922,.427,.339*i],.027,0xf29f54,6);
 }
 boat.turned(-.924,.447,0,[[.169,0,0xf58d33],[.161,.027,scarlet],[.101,.041,0xfac074],[.094,.036,milk],[0,.021,0xdac98f]],13);
 boat.tube([-.662,.65,0],[-.696,1.122,0],.158,.151,brick,9);
 line(boat,[.389,.904,0],[.389,1.68,0],.016,deep);tri(boat,[.389,1.675,0],[.017,1.583,0],[.389,1.469,0],scarlet)
}
function stack(g,x,y,z,w,h,d,seed,grass=true){
 const r=random(seed),m=.123+.096*r(),f=v=>Math.sign(v)*abs(v)**.68;
 const profile=[[0,.986,0x397e88],[.116,1,0x48999b],[.132,1,0xb3a581],[.46,.91,0xbc9677],[.797,.951,0xb59073],[.913,.924,0xd8b98d],[.963,.895,grass?green:0xeabb7d],[1,.796,grass?young:0xfaeca9],[1,0,grass?0x94ba70:0xeab671]];
 g.patch(25,profile.length-1,(u,v,i,j)=>{
  const a=u*T,b=cos(a),q=sin(a),[t,size,c]=profile[j],k=size*(1+.059*sin(5*a+seed)+.057*sin(7*a+t));
  const wash=.784-.205*b-.109*q+.084*sin(12*a+seed)+.065*cos(4*a+v)+.051*t;
  return [x+w*(k*f(b)+m*(1-t)),y+h*(t+.029*k*sin(3*a+seed)),z+d*(k*f(q)-m*.39*(1-t)),tint(c,wash)]
 })
}
function headlands(o){
 const r=random(921);
 for(const s of [-1,1]){
  const g=o.part(s<0?'香草山丘':'白墙红瓦的果园');
  for(let i=0;i<12;i++){
   const z=-5.4-i*1.91,x=s*(7.715+.439*i+2.36*sin(i*.84)),h=(i>3?6.27:4.96)+1.043*sin(i*.93+s);
   stack(g,x,-5.101,z,3.33+.484*r(),h,2.657,318+i*7+s);
   for(let j=0;j<3;j++){
    const X=x+1.739*(r()-.5),Z=z+(r()-.5)*1.79,y=h-5.248;
    if(i>3&&j===0){
      const l=.86+r()*.75;
      g.box(X,y+.37*l,Z,1.31*l,.83*l,1.05*l,milk);
      for(const a of [-1,1])g.panel([X-.751*l,y+1.12*l,Z],[X+.751*l,y+1.12*l,Z],[X+.751*l,y+.716*l,Z+a*.624*l],[X-.751*l,y+.716*l,Z+a*.624*l],0xb67b59,burnt);
      for(const a of [-1,1])g.box(X+a*.312*l,y+.486*l,Z+.533*l,.227*l,.326*l,.043*l,tile)
    }else poplar(g,X,y-.18,Z,.971+r()*2.53,j===1?fern:moss)
   }
  }
  W.brushSurface(g,'stone',.172)
 }
 // The central gap is left open to the sea below. The worktop is
 // anchored on two cliffs, not across a wall in front of the horizon.
 for(const s of [-1,1]){
  stack(o.hand,s*3.359,-4.776,-6.34,1.861,4.69,2.531,31+s);
  stack(o.hand,s*4.158,-4.951,-2.71,1.88,4.735,2.704,12+s);
  stack(o.hand,s*3.387,-4.651,3.1,2.798,4.4,3.29,18+s)
 }
}
function leaf(g,x,y,z,a,w,b,c=green){
 const p=(t,s)=>{
  const k=w*.201*sin(PI*t)*s;
  return [x+cos(a)*w*t-sin(a)*k,y+w*(b*t+.142*sin(PI*t)-.057*abs(s)*sin(PI*t)),z+sin(a)*w*t+cos(a)*k]
 };
 g.patch(2,4,(u,v,i,j)=>[...p(v,u*2-1),mix(moss,c,.62*v+(i===1?.353:.188))])
}
function pear(g,x,y,z,h,c=fruit,n=10,detail=true){
 const body=[[.061,-.958],[.693,-.906],[.998,-.51],[.996,-.116],[.721,.398],[.551,.896],[.317,1.028],[.021,1.054]];
 g.patch(n,body.length-1,(u,v,i,j)=>{
  const [w,t]=body[j],a=u*T;
  const light=clip(.54-.293*cos(a)-.128*sin(a)+.379*t);
  return [x+h*(w*cos(a)*.772+.093*t),y+t*h,z+h*.724*w*sin(a),mix(0x65814c,mix(c,0xffef70,v*.46),light)]
 });
 if(detail){
  g.tube([x+.05*h,y+.977*h,z],[x+.332*h,y+1.35*h,z-.089*h],h*.072,h*.056,deep,5);
  leaf(g,x+.224*h,y+1.24*h,z,2.99,.846*h,-.071,fern);
  g.ball(x-.568*h,y+.24*h,z+.156*h,.121*h,.127*h,.098*h,milk,6,3)
 }
}
function tree(o,x,y,z,h,seed){
 const g=o.part('挂着熟梨的枝叶 '+seed),r=random(seed),crown=y+h*.694;
 g.tube([x,y-.12,z],[x+.107*h,crown,z],.074*h,.031*h,umber,9);
 for(let j=0;j<6;j++){
  const a=T*j/6,l=h*(.169+r()*.206),X=x+cos(a)*l,Z=z+sin(a)*l,Y=crown+(j%3)*h*.123;
  const p=[x+.073*h,y+.413*h,z],q=[X*.7+.3*x,Y-.12*h,Z*.7+.3*z];
  g.tube(p,q,h*.037,.019*h,cedar,6);g.tube(q,[X,Y,Z],.021*h,.016*h,umber,6);
  const w=h*(.186+r()*.064),root=[moss,fern,0x527e59][j%3];
  const cap=(u,b,c,l)=>mix(moss,mix(root,young,.14+.36*l),smooth(.551+.437*b-.179*u+.063*sin(12*u+5*c)));
  g.ball(X,Y,Z,w,w*.831,w*.944,cap,17,12);
  // Small lobes along the crown turn with the tree and catch a warmer
  // crest of light. Let most of the bough read as a single colour.
  for(let i=0;i<9;i++){
   const b=T*i/9+.315*j,f=sin(4*b)*.401,m=w*sqrt(1-f*f);
   const Bx=X+m*.786*cos(b),By=Y+w*f,Bz=Z+m*.781*sin(b);
   const size=w*(.216+.115*r());
   g.ball(Bx,By,Bz,size,.86*size,.938*size,(u,h,c,l)=>cap(u*.32+cos(b)*.61,h*.541+f,c*.53,l),10,6);
   if(i%2)leaf(g,Bx,By+size*.707,Bz,b,size*.976,.231,green)
  }
  for(let k=0;k<3;k++){
   const b=.33+1.311*k+.325*r(),X0=X+.94*w*cos(b),Z0=Z+.947*w*sin(b),Y0=Y-w*(.266+r()*.615);
   line(g,[X0,Y0,Z0],[X+.853*w*cos(b),Y,Z+.853*w*sin(b)],.012,umber);
   pear(g,X0,Y0,Z0,h*.048,k===2?0xe3b374:fruit,8,k<2)
  }
 }
 drop(o.ao,x,y+.012,z,1.26,.849,0x133130,.463)
}
function bin(g,x,y,z,w,c,n=3){
 const d=w*.688;
 g.box(x,y+.142*w,z,w,.29*w,d,umber);
 for(let i=0;i<2;i++){
  const l=y+w*(.09+.176*i);
  for(const s of [-1,1]){
   g.box(x,l,z+s*(d*.5+.016*w),w,.144*w,w*.059,i?oak:cedar);
   g.box(x+s*.484*w,l,z,w*.068,.155*w,d,oak)
  }
 }
 for(let a of [-1,1])for(let b of [-1,1])g.box(x+.475*w*a,y+.209*w,z+.471*d*b,.065*w,.376*w,.071*w,0xe9b67e);
 for(let i=0;i<n;i++)for(let j=0;j<2;j++){
  const X=x+w*((.5+i)/n-.5)*.914,Y=y+w*(.338+.036*sin(i+4*j)),Z=z+(.53-j)*.298*w;
  if(c===fruit)pear(g,X,Y+.034*w,Z,.148*w,fruit,8,true);
  else{
    g.ball(X,Y,Z,w*.424/n,w*.392/n,w*.411/n,(u,v,k,l)=>mix(0x93251a,mix(c,0xffee88,.42*l**3),l*.77+.23),8,5);
    leaf(g,X,Y+.341*w/n,Z,.467+i, .144*w,-.041)
  }
 }
}
function roof(g,x,y,z,w,d,colour){
 for(let s of [-1,1]){
   const f=(u,v)=>[x+w*u,y-.662*v+.094*v*v,z+d*s*v];
   g.panel(f(-1,0),f(1,0),f(1,1),f(-1,1),colour,tint(colour,.856));
   for(let i=-6;i<=6;i++){
    const p=f(i/6,0),q=f(i/6,1);
    g.tube(p,q,.046,.069,i%2?colour:mix(colour,0xffe5bb,.074),6);
   }
   for(let i=1;i<=4;i++)line(g,f(-1,i/4),f(1,i/4),.023,tint(colour,.852));
   line(g,f(-1,1),f(1,1),.075,deep);
   tri(g,[x+s*w,y-.58,z-d],[x+s*w,y,z],[x+s*w,y-.58,z+d],0xb98054,0xefcb91,milk)
 }
 line(g,[x-w-.047,y,z],[x+w+.047,y,z],.085,colour,8)
}
function canopy(g,x,y,z,w,c){
 for(let i=0;i<9;i++){
  const X=x-w*.5+i*w/9,q=w/9,col=i%2?milk:c;
  g.patch(5,8,(u,v)=>{
   const b=sin(PI*u);
   return [X+q*u,y-.552*v+.048*b-.132*sin(PI*v),z+1.159*v,tint(col,.9+.134*b+.064*sin(v*T))]
  });
  g.patch(7,3,(u,v)=>{
    const b=sin(PI*u);
    return [X+q*u,y-.548-.137*v+.047*b-.158*b*v,z+1.152+.046*v,tint(col,.815+.119*b-.062*v)]
  })
 }
 for(const s of [-1,1]){
  const a=x+s*(w*.5-.088);
  line(g,[a,.017,z+1.09],[a,y-.47,z+1.09],.052,umber,7);
  line(g,[a,1.32,z+1.097],[a,y-.018,z],.029,cedar,6)
 }
 line(g,[x-w*.5-.042,y-.57,z+1.096],[x+w*.5+.042,y-.57,z+1.096],.052,deep)
}
function shop(o,s){
 const g=o.part(s<0?'浅松绿果摊':'海雾色秤铺'),x=s*3.214,z=-7.179;
 g.box(x,-.079,z+.178,3.653,.167,3.492,cedar);
 g.box(x,1.004,z-.282,2.673,2.036,1.81,s<0?0xf3d8ad:0xffecd2);
 for(let t of [-1,1]){
  const X=x+1.273*t;
  g.box(X,1.088,z+.619,.128,2.267,.174,cedar);
  g.box(X+.075*t,1.025,z-.389,.099,.919,.814,tile);
  g.box(X+.136*t,1.023,z-.389,.106,.763,.653,0x245069);
  for(let a of [-1,0,1])g.box(X+.206*t,1.023,z-.389+a*.347,.06,.856,.051,milk);
  for(let a of [-1,0,1])g.box(X+.212*t,1.023+a*.422,z-.389,.068,.054,.739,milk);
  g.box(X+.218*t,.583,z-.389,.22,.08,.887,0x855d40);
  for(let b of [-1,1])g.box(X+.191*t,.877+.189*b,z-.39,.02,.029,.843,milk)
 }
 g.box(x,1.12,z+.65,2.192,1.22,.084,0x49372f);
 for(let i=0;i<3;i++){
  g.box(x,.784+i*.35,z+.726,2.268,.074,.237,cedar);
  for(let j=0;j<6;j++){
    const X=x+.336*(j-2.5),Y=.836+i*.35;
    g.turned(X,Y,z+.71,[[.088,0,deep],[.095,.164,[0x905039,peacock,oak][(i+j)%3]],[.075,.196,tea],[0,.196,gilt]],7)
  }
 }
 roof(g,x,2.604,z-.242,1.56,1.223,s<0?0x4f827d:0x598684);
 g.box(x+s*.566,2.457,z-.624,.373,1.059,.418,0xffebce);
 g.box(x+s*.566,2.978,z-.624,.469,.137,.488,burnt);
 canopy(g,x,2.063,z+.697,2.88,s<0?0x88b4a5:0xa4c1ae);
 const b=o.part(s<0?'石榴和甜梨':'青李和红桃');
 g.box(x,.294,z+1.341,2.51,.57,.727,cedar);
 for(let j=0;j<7;j++)g.box(x+.348*(j-3),.31,z+1.709,.321,.547,.065,j%2?oak:cedar);
 for(let i=-1;i<=1;i++)bin(b,x+.77*i,.577,z+1.33,.729,[scarlet,fruit,0xe9af58][i+1]);
 drop(o.ao,x,.015,z+1.336,1.8,.816,deep,.78);
 for(let j=0;j<3;j++){
  const X=x+s*.443*(j-1),Z=-4.777+.186*j;
  bin(b,X,.004,Z,.632,j===1?fruit:scarlet);drop(o.ao,X,.017,Z,.47,.341,deep,.68)
 }
}
function cable(o,stage){
 const g=o.part('跨海缆绳与滑轮'),q=stage?.initialGoals?.deliveries??stage?.goals?.deliveries??stage?.config?.post?.routes?.length??0;
 const hook=(u,i)=>[1.838*(2*u-1),2.635-.484*sin(u*PI)+.047*u-.693*i,-6.021+.116*i-.069*sin(PI*u)];
 for(let s of [-1,1]){
  const x=1.852*s,z=-6.015;
  g.tube([x,-.031,z],[x,2.682,z],.111,.076,cedar,9);
  g.box(x,2.729,z,.357,.074,.331,deep);
  g.turned(x,2.729,z,[[.22,0,brick],[.171,.068,burnt],[.027,.21,peel]],7);
  g.ball(x,2.961,z,.065,.077,.065,gilt,9,5);
  for(let h of [.18,.323,1.407,2.435])g.turned(x,h,z,[[.122,0,deep],[.121,.048,tea]],9);
  line(g,[x,.31,z],[x+s*.438,.026,z+.473],.068,umber);
  line(g,[x,2.468,z],[x+s*.431,1.694,z+.291],.046,umber);
  for(let j=0;j<(q>1?2:1);j++){
   const y=hook(s<0?0:1,j)[1];
   g.ball(x,y,z+.117,.116,.116,.064,deep,10,6);
   g.ball(x,y,z+.168,.066,.066,.033,gilt,10,6)
  }
 }
 for(let i=0;i<(q>1?2:1);i++){
  arc(g,u=>hook(u,i),28,.024,deep,6);
  arc(g,u=>{let p=hook(u,i);p[1]+=.022;return p},28,.009,tea,4);
  const h=o.part(i?'去往西岸的吊篮':'去往东岸的吊篮',false,(n,t,v={})=>{
    const time=v.reduced?0:t;
    const tran=v.travel?.[i],progress=tran??(q?0:.5+.397*sin(time*.417+o.k*.522+1.136*i));
    const u=.106+.788*(i?1-progress:progress),[x,y,z]=hook(u,i);
    n.setPosition(x,y,z);n.setRotationFromEuler(0,0,2.171*sin(.931*time+6.711*u))
  });
  const paint=i?blue:brick;
  h.ball(0,0,0,.073,.073,.048,deep,10,5);h.ball(0,0,.043,.039,.039,.022,gilt,8,5);
  for(let k of [-1,1])for(let j of [-1,1])line(h,[0,-.011,.01],[.207*k,-.341,.12*j],.014,deep);
  h.turned(0,-.528,0,[[.172,0,burnt,.105],[.214,.027,oak,.131],[.252,.149,0xe3b374,.172],[.268,.163,paint,.189],[.268,.201,paint,.189],[.051,.205,cedar,.053]],16);
  for(let j=0;j<3;j++)pear(h,.119*(j-1),-.29,j===1?.042:-.037,.087,i?0xd56844:fruit,7,false)
 }
}
function scales(o,x,z){
 const g=o.hand;
 g.turned(x,.011,z,[[.343,0,deep,.31],[.365,.09,tile,.354],[.337,.19,peacock,.322],[.206,.218,blue,.23],[.164,.697,0x486774,.194]],16);
 const face=(r,w,c)=>g.tube([x,.456,z+.22],[x,.456,z+.22+w],r,r,c,24);
 face(.272,.068,0x155368);face(.237,.076,peel);face(.207,.081,milk);
 for(let i=0;i<=8;i++){
  const a=-.617*PI+i*.15425*PI;
  line(g,[x+.174*sin(a),.45+.174*cos(a),z+.311],[x+.141*sin(a),.45+.141*cos(a),z+.311],.011,deep)
 }
 line(g,[x,.46,z+.323],[x+.107,.566,z+.323],.015,scarlet);
 g.turned(x,.664,z,[[.161,0,cedar],[.453,.096,tea],[.44,.146,gilt],[.133,.051,oak]],16);
 pear(g,x-.089,.909,z,.169,fruit);pear(g,x+.116,.877,z-.071,.133,peel);
 drop(o.ao,x,.022,z,.549,.469,deep,.527)
}
function bench(o){
 const g=o.part('分拣台 · 被阳光晒浅的榉木'),r=random(8573);
 // Keep the full contact patch of every token off the radiused edge.
 // A narrow bevel covers the seam all the way to the next plank.
 const step=.571,start=-5.354;
 g.box(0,-.244,.186,8.781,.311,11.18,0x955e3b);
 for(let j=0;j<20;j++){
  const z=start+(j+.5)*step,w=4.416+.122*r(),light=r(),m=mix(0xc09061,0xf8d8a1,.445+light*.275);
  g.box(0,-.112,z,w*2,.161,step*.999,0xb87549);
  g.patch(80,9,(u,v,i,k)=>{
   const x=(u*2-1)*w,edge=k===0||k===9;
   const wash=sin(.861*x+z*.399)*sin(.236*x-z*.638);
   const stripe=sin(16*v+sin(1.09*x)+.128*x+z);
   const col=mix(m,0xffedc8,.12+.056*stripe+.089*wash+.119*smooth(1-abs(x)*.21));
   const shadow=clip(.813+.113*cos(.665*x-.938*z)+.031*sin(v*19.1+x*1.33)+.062*wash);
   const u0=abs(x),end=smooth((-z-2.711)/2.596);
   const scallop=.117*sin(12*x+6*z)+.079*cos(19*z-4*x);
   const fringe=smooth((u0-3.241+scallop+.547*end)*1.24);
   const eaves=smooth((u0-1.437)*1.65)*smooth((-z-4.051+.201*sin(2.95*x))*1.32);
   const cold=mix(col,0x745244,.079+.44*fringe+.309*eaves);
   return [x,edge?-.009:0,z+(v-.5)*step,tint(cold,(.829+.176*shadow)*(edge?.913:1))]
  });
  for(let k=0;k<12;k++){
   const xa=(r()-.5)*7.11,h=(r()-.5)*.391,d=.069+.598*r(),c0=r()>.59?0xd8b28a:0xe7c594;
   const c=mix(c0,0x795436,.092+.4*smooth((abs(xa)-3.019)*1.13));
   const P=(u,a)=>[xa+(2*u-1)*d,.004,z+h+.027*sin(3*u+h*5)+sin(PI*u)*a];
   g.patch(5,1,(u,v)=>[...P(u,v?.009:-.009),c])
  }
  for(const s of [-1,1])g.ball(s*(w-.281),-.012,z,.039,.018,.034,0x81634e,7,4);
 }
 // The worktop continues behind the frontmost row to meet the crate and
 // scale. There is no perimeter, spacing line or square painted on it.
 for(let s of [-1,1]){
   g.box(s*3.837,-.555,-6.042,.237,1.024,2.181,deep);
   for(let z of [-5.102,2.611,5.162])g.box(s*4.067,-2.328,z,.32,4.55,.274,umber);
   g.box(s*4.027,-.531,.18,.293,.412,11.793,cedar);
   g.box(s*3.211,-.143,-5.292,3.682,.238,1.179,oak);
 }
 for(let j=0;j<2;j++){
  const x=j?2.056:-3.519,z=j?5.146:-4.492;
  bin(g,x,.033,z,j?.839:1.152,j?fruit:scarlet);
  drop(o.ao,x,.023,z,.921,.664,deep,.635)
 }
 cloth(o,-1.945,5.251);scales(o,-1.913,5.231);
 for(let j=0;j<8;j++){
  const x=(j<4?-1:1)*(3.584+.182*r()),z=3.701+1.417*r();
  leaf(g,x,.024,z,T*r(),.34+.37*r(),-.012,j%2?green:young)
 }
 // The lip and the front legs are visible from the side.
 for(let i=0;i<2;i++)g.box(0,-.243-i*.221,6.013,8.584,.203,.217,i?cedar:oak);
 for(let s of [-1,1])for(let j=0;j<5;j++){
  let X=s*(2.213+j*.267),Z=6.478+.316*r(),h=.127+.096*r();
  pear(g,X,-.433,Z,h,fruit,8,false)
 }
 g.box(0,-.604,6.951,8.481,.186,2.67,cedar);
 for(let j=0;j<10;j++)g.box((j-4.5)*.842,-.472,6.913,.835,.113,2.553,j%2?oak:0xbf8555);
 W.brushSurface(g,'plank',.971)
}
// Supporting beams and shadowed rock strata are readable when a player
// swings around the stalls, even with the nearest counter edge end-on.
function undercroft(o){
 const g=o.part('木榫与托架'),rock=o.part('崖边层理和碎石'),bush=o.part('果市 · 风里的嫩藤'),r=random(33503);
 for(const side of [-1,1]){
  const a=side*1.577,Z=-5.436,X=side*4.047;
  g.box(side*2.921,-.189,Z-.083,2.82,.306,.271,umber);
  for(const z of [-5.552,-7.697]){
   g.box(a,-1.97,z,.217,3.954,.279,umber);
   g.tube([a,-1.372,z],[a+.981*side,-.174,z],.104,.11,cedar,6);
   g.tube([a,-1.463,z-.091],[a,-.162,z-.841],.103,.111,cedar,6);
   for(const y of [-.267,-1.513])g.box(a,y,z,.263,.119,.327,0x53312f)
  }
  for(let z=-4.197;z<5.757;z+=2.032){
   g.box(X,-1.942,z,.283,3.833,.293,0x743d2d);
   for(const d of [-1,1])g.tube([X,-1.245,z],[X,-.236,z+.98*d],.113,.11,cedar,6)
  }
  g.box(X,-.404,.397,.297,.327,11.173,0x753727);
  for(let j=0;j<7;j++){
    const x=side*(1.533+.86*r()),z=-6.286-.763*r(),w=.428+.171*r();
    slab(rock,x,-3.84+j*.419,z,w*1.42,.583,w*2.611,mix(0x826066,0xeab97d,r()),j)
  }
  for(let j=0;j<56;j++){
   const near=j<34,z=near?-4.728+10.82*r():-8.839+.601*r(),x=side*(near?4.602+1.043*r():1.686+2.481*r());
   const h=near?-.157:-.038,y=h+.05*r(),radius=.148+r()*.356;
   if(j%3===2){
    slab(rock,x,y-.112,z,radius*1.61,radius*.861,radius*2.295,mix(0xa87d5e,0xf2d498,r()),j);
    continue
   }
   bush.ball(x,y,z,radius*1.527,radius,radius*1.273,(u,v,t,l)=>mix(moss,mix(fern,young,.737*l),smooth(l*1.16)),8,5);
   for(let k=0;k<6;k++){
    const a=T*r(),X=x+radius*cos(a),Z=z+radius*sin(a);
    leaf(bush,X,y+radius*.511,Z,a,.23+.214*r(),.35*r(),k%2?green:young);
    if(k===2||k===3)bush.ball(X,y+radius*.86,Z,.05,.055,.05,j%2?milk:peel,6,3)
   }
  }
  // Creepers over the timber and roof break up straight architectural seams.
  for(let j=0;j<7;j++){
   let X=side*(1.681+.247*j),Y=-.055+.043*r(),z=-5.301;
   const drop=.397+1.196*r();
   let prev=[X,Y,z];
   for(let k=0;k<7;k++){
    let q=[X+.043*sin(j+k),Y-k*drop/6,z+.051*cos(k*.81)];
    line(bush,prev,q,.019,moss);
    leaf(bush,...q,k%2?.39:2.816,.148+.1*r(),-.744,green);
    prev=q
   }
  }
  // A peg rail keeps the work surface from reading as a floating board.
  for(let j=0;j<5;j++){
   const z=-4.571+j*2.391;
   g.box(4.36*side,.134,z,.126,.418,.155,cedar);
   g.box(4.36*side,.352,z,.155,.038,.18,tea);
   if(j<4){
    arc(g,t=>[4.36*side,.236-.139*sin(t*PI),z+t*2.391],10,.032,0xb88555,5)
   }
  }
 }
 W.brushSurface(rock,'stone',.471);
 W.brushSurface(g,'plank',1.217)
}
function cloth(o,x,z){
 const g=o.part('海风格纹包袱');
 g.patch(21,12,(u,v,i,j)=>{
  const w=.866*(2*u-1),d=.429*(2*v-1);
  const X=x+.949*w-.31*d,Z=z+.311*w+.949*d;
  const high=i%3===1,wide=j%3===1;
  const c=high&&wide?0x5e9483:high||wide?0xb6c4aa:0xffeacc;
  return [X,.028+.015*sin(w*9+d*11),Z,tint(c,.97+.03*sin(13*w-7*d))]
 });
 for(let j=0;j<8;j++){
   const X=x-.788-.239*(j/7-.5),Z=z-.577+j*.095;
   line(g,[X,.026,Z],[X-.081,.023,Z-.029],.017,milk,4)
 }
}
function marketTray(){
 const g=new Shape(),lo=0x714732;
 g.box(0,.073,0,1.864,.142,.713,lo);
 for(let j=-1;j<=1;j++){
  g.box(0,.133,j*.247,1.909,.093,.248,j===0?0x704730:0x80573f)
 }
 for(const s of [-1,1]){
  g.box(.949*s,.106,0,.141,.178,.821,oak);
  for(let j of [-1,1])g.ball(.948*s,.209,j*.311,.033,.013,.031,brassColor,6,4)
 }
 leaf(g,-.858,.193,.285,2.514,.266,.024,green);
 leaf(g,-.84,.184,.311,-2.914,.258,.062,young);
 return g
}
const brassColor=0xffc65e;
W.marketTray=marketTray;
W.locations.cliffmarket=stage=>{
 const o=space(stage);
 horizon(o);headlands(o);bench(o);
 for(let j of [-1,1]){
  tree(o,4.574*j,-.128,-5.147,3.283+o.s*.081,31+6*j);
  tree(o,5.526*j,-.165,-7.981,4.517,43+j);
  shop(o,j)
 }
 cable(o,stage);undercroft(o);
 W.brushSurface(o.hand,'stone',.471);o.hand.name='两岸的支墩';
 return o.finish({strait:o.strait,scenicFov:shortLens,sky:skies[o.k],fog:mist[o.k],skySlope:4.106,sunTint:0xffecd9,distance:18.841,
 aim:-5.661,pitch:[12.231,12.07,12.468,12.606,11.853][o.k],yaw:[1.747,-2.541,1.936,-2.198,1.084][o.k],playPitch:75.421})
};
})(window.WindSpace);
