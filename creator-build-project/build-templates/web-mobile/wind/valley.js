/* The belfry and the lavender farm. One metre between adjacent picks.
 * Ground, shadows, architecture and moving pieces share the same coordinate
 * system from the first view over the roofs to the last move on the ground. */
(function(W){
'use strict';
const {Shape,random,tint,mix,clip,smooth,noise}=W;
const {PI,sin,cos,abs,pow,sqrt,max,min,floor,hypot,exp,atan2}=Math,T=2*PI;
const lerp=(a,b,t)=>a+(b-a)*t;
const at=(p,q,t)=>p.map((v,i)=>lerp(v,q[i],t));
const off=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z];
const polar=(p,w,a,d=w,h=0)=>off(p,w*cos(a),h,d*sin(a));
const response=s=>clip(s?.pulse||0);
function scene(stage,seed){
 const level=clip(floor(+stage?.ordinal||1),1,5),parts=[],cells=[],r=random(seed);
 function group(name,transparent=false,animate){
  const g=new Shape();g.name=name;
  if(transparent)g.transparent=true;
  if(animate)g.animate=animate;
  parts.push(g);return g;
 }
 function finish(sky,fog,yaw,pitch,distance,aim){
  return {parts:parts.filter(g=>g.indices.length),cells,sky,fog,yaw,pitch,distance,aim};
 }
 return {level,group,parts,cells,r,finish};
}
function tri(g,p,q,r,c,d=c,e=d){
 const i=g.v(...p,c);g.v(...q,d);g.v(...r,e);g.indices.push(i,i+1,i+2);
}
function cord(g,p,q,bow,r,c,n=12){
 let u=p;
 for(let i=1;i<=n;i++){
  const t=i/n,v=off(at(p,q,t),0,-4*bow*t*(1-t),0);
  g.tube(u,v,r,r,c,4);u=v;
 }
}
function route(g,p,q,width,c,d=c){
 const v=[q[0]-p[0],q[2]-p[2]],k=width/(hypot(...v)||1),x=v[1]*k,z=-v[0]*k;
 g.panel(off(p,x,0,z),off(p,-x,0,-z),off(q,-x,0,-z),off(q,x,0,z),c,d);
}
// A continuous skyline of rounded ridges and folds. Faces turning away
// from the sun pick up the blue of the valley instead of going grey.
function backcountry(A,fog,rural){
 const g=A.group(rural?'远山与河谷':'城外的丘陵'),r=random(rural?7667:533);
 for(let j=0;j<3;j++){
  const d=[57,42,29][j],h=[10,7.2,4.9][j],seed=13.8*j+.943;
  const low=mix(fog,rural?0x7468ac:0x598390,.14+.137*j);
  const shade=mix(fog,rural?0x625b91:0x467b91,.46+.1*j);
  const lit=mix(fog,j===2?0x9ba768:0x7ebac0,.4+.086*j);
  g.patch(96,9,(u,v)=>{
   const a=PI*(u-.5)*1.47,o=a*4.63+seed,z=sin(o)*.19+sin(3.62*o+.3)*.082+cos(8.31*o+.9)*.036;
   const l=d+4.4*sin(2.1*o)+1.7*cos(4*o+.5)+19*(v-1)+sin(v*PI)*2.8*cos(2.4*o);
   const w=clip(.41+.33*cos(o*2.77+.4*v)+.2*sin(o*7)+.2*v);
   const y=-3+(3+h*(.93+z))*sin(PI*v*.488);
   return [l*sin(a),y,-6-l*cos(a),mix(low,mix(shade,lit,w),smooth(v+.09))];
  });
 }
 const sky=A.group('天边的积云',false,(n,t)=>n.setPosition(.76*sin(t*.054),.09*cos(t*.08),0));
 for(let j=0;j<10;j++){
  const a=(j-4.6)*.34,z=-52*cos(a),x=52*sin(a),h=8.8+r()*6.6;
  for(let i=0;i<5;i++){
   const side=(i-2)*2.71,w=2.41+2.5*r(),d=1.28+r();
   crown(sky,x+side*cos(a),h+r()*1.37,z+side*sin(a),w,d*(1.63-.3*abs(i-2)),d+1,
    mix(fog,0xd4ceea,.43),mix(fog,0xfff4d8,.8),0xfffcea,r()*12,10);
  }
 }
}
// Silhouettes follow a perturbed sphere. Discrete light planes retain a
// painterly edge at a distance. Floral groups use the same volume model.
function crown(g,x,y,z,w,h,d,dark,mid,light,a,n=8){
 g.patch(n,5,(u,v)=>{
  const b=T*u,c=sin(v*PI),dy=-cos(PI*v),dx=c*cos(b),dz=c*sin(b);
  const s=1+.096*c*sin(3*b+a)+.072*c*cos(5*b-v*3+a)+.06*sin(7*v+a);
  const l=clip(.44+.56*dy-.32*dx-.13*dz+.108*sin(b*3+a)*c);
  const k=mix(dark,mid,smooth(l*1.84)),color=mix(k,light,smooth((l-.536)*2.3));
  return [x+w*dx*s+.067*w*dy*sin(a),y+h*dy*s,z+d*dz*s,tint(color,.98+.057*dy)];
 });
}
const herb=[0x295954,0x65924f,0xbacc66],olive=[0x305555,0x688b62,0xb9c880],cedar=[0x224b4d,0x396f5a,0x719855];
function shrub(g,x,y,z,s,seed,palette=herb,count=5){
 crown(g,x,y+.39*s,z,s,.58*s,.8*s,...palette,seed);
 for(let i=0;i<count;i++){
  const a=i*2.4+seed,b=.48+.12*sin(i*4+seed);
  crown(g,x+.612*s*cos(a),y+s*(.32+.27*sin(i+seed)),z+.51*s*sin(a),b*s,b*s,.86*b*s,...palette,seed+i,7);
 }
}
function cypress(g,x,y,z,h,seed,c=cedar){
 g.tube([x,y-.12,z],[x+.04,y+h*.85,z],.047*h,.01*h,0x805041);
 g.patch(10,10,(u,v)=>{
  const a=u*T,dx=cos(a),dz=sin(a),r=h*.148*(1+.1*sin(4*a+seed)+.072*cos(23*v+seed))*pow(sin(PI*v),.53)*(1.26-.63*v);
  const b=clip(.5+.19*v-.24*dx-.152*dz+.091*cos(a*3+v*13));
  return [x+r*dx+.052*h*v*v*sin(seed),y+h*(.15+.85*v),z+r*dz,
   mix(mix(c[0],c[1],smooth(b*1.7)),c[2],smooth((b-.52)*2))];
 });
 for(let j=0;j<6;j++){
  const a=j*2.41+seed,k=j/6;
  crown(g,x+h*.082*cos(a),y+h*(.34+.40*k),z+h*.082*sin(a),h*.074,h*(.17-.04*k),h*.074,...c,a,6);
 }
}
function bunch(g,p,s,c,seed,n=5){
 for(let i=0;i<n;i++){
  const q=polar(p,s*.61,i*T/n+seed,s*.56,.025*s*sin(i));
  g.ball(...q,s*.52,s*.41,s*.51,c,5,3);
 }
 g.ball(p[0],p[1]+s*.29,p[2],.39*s,.35*s,.37*s,0xffc552,5,3);
}
function garland(g,p,q,c,n,seed){
 for(let i=0;i<n;i++){
  const u=(i+.35)/n,a=seed+2.4*i,b=at(p,q,u),s=.083+.062*noise(seed,i);
  crown(g,b[0]+s*.38*sin(a),b[1]+s*.43*cos(a),b[2],s,.85*s,s,...herb,a,6);
  if(i%3===1)bunch(g,off(b,.024,.067,.072),.081,c,a);
 }
}
function lantern(g,glow,x,y,z,s){
 const p=[x,y,z],roof=0x624138;
 const lamp=[[-.34,.058,roof],[-.30,.187,roof],[-.231,.127,0xff8c34],[.117,.158,0xffef89],[.179,.169,0xfff8bd],[.204,.174,0xffc158],[.279,.119,0xfff299],[.319,.059,0xffe07d],[.326,.069,roof],[.36,.029,roof]];
 g.turned(...p,lamp.map(([d,r,c])=>[s*r,d*s,c]),8);
 for(let k=0;k<4;k++){
  const a=k*T/4+.68;
  const shoulder=polar(p,.17*s,a,.17*s,.18*s);
  g.tube(polar(p,.132*s,a,.132*s,-.277*s),shoulder,.012*s,.016*s,roof,4);
  g.tube(shoulder,off(p,0,.339*s,0),.014*s,.009*s,0xb66d37,4);
 }
 g.ball(x,y+.378*s,z,.047*s,.058*s,.047*s,0xf0b160,6,4);
 // A tiny warm veil only around the light source, never on the ground plane.
 glow.patch(14,4,(u,v)=>[x+.532*s*v*cos(T*u),y+.109*s+.453*s*v*sin(T*u),
  z+.106*s-.389*s*v*sin(T*u),tint(0xffb445,1,.33*(1-v*v)**2)]);
 glow.fade(x,y+.364*s,z,.535*s,.461*s,0xffc850,.34,13);
}
function puff(A,name,x,y,z,k){
 for(let i=0;i<3;i++){
  const g=A.group(name+(i+1),true,(n,t)=>{
   const u=(i/3+t*.16)%1,s=k*(.16+.37*u)*(1-.8*smooth((u-.73)/.27));
   n.setPosition(x+k*u*(.9+.165*sin(4*u+t)),y+1.83*k*u,z-.38*k*u);
   n.setScale(s,s*.8,s);
  });
  g.ball(0,0,0,1,.87,.92,(x,y,z)=>tint(0xfff8e5,1,.18+.12*y),9,5);
 }
}
// Timber and clay roofing. The ridge runs along X for the street houses.
// The farm cottage faces the viewer with its gable instead.
function roof(g,x,y,z,w,d,rise,clay,detail=false,front=false){
 const p=(u,v,h)=>front?[x+v*w,y+h,z+u*d]:[x+u*w,y+h,z+v*d];
 const end=front?w:d,length=front?d:w;
 const lip=mix(0x56333b,clay,.18);
 for(const sign of [-1,1]){
  const face=(u,v,h=0)=>p(u,sign*v,rise*(1-v)+h);
  g.panel(face(-1,0),face(1,0),face(1,1),face(-1,1),tint(clay,1.15),tint(clay,.81));
  g.panel(face(-1,1),face(1,1),face(1,1,-.113),face(-1,1,-.113),lip);
  for(const i of [-1,1])g.panel(face(i,0),face(i,1),face(i,1,-.094),face(i,0,-.094),tint(clay,.92),lip);
  if(!detail)continue;
  const n=Math.ceil(length*9),m=Math.ceil(end*4);
  for(let j=0;j<m;j++){
   const a=j/m,b=(j+1)/m;
   g.patch(2*n,2,(u,v,i,k)=>{
    const t=lerp(a,b,v),h=.024+.029*v+.031*(i%2);
    const c=tint(clay,(sign===-1?1.065:1)*(.89+.172*noise(floor(i/2)+x,j+z)+.081*(i%2)+.06*v));
    return [...face(2*u-1,t,h),c];
   });
   g.panel(face(-1,b,.059),face(1,b,.059),face(1,b,.023),face(-1,b,.023),tint(clay,.77));
  }
 }
 g.tube(p(-1,0,rise+.043),p(1,0,rise+.043),detail?.098:.074,detail?.098:.074,tint(clay,1.18),7);
}
function cottageBlock(g,x,y,z,w,h,d,c,tile,windowColor,detail=false){
 g.box(x,y+h*.5,z,2*w,h,2*d,c);
 for(const sign of [-1,1])tri(g,[x+sign*w,y+h,z-d],[x+sign*w,y+h,z+d],[x+sign*w,y+h+.65*d,z],tint(c,sign>0?.66:1));
 roof(g,x,y+h,z,w+.17,d+.15,.68*d,tile,detail);
 const panes=detail?3:2;
 for(let k=0;k<panes;k++){
  const px=x+((k+.5)/panes*2-1)*w;
  g.box(px,y+h*.65,z+d+.02,.28*w,.31*h,.049,windowColor);
  if(detail){
   g.box(px,y+h*.493,z+d+.092,.38*w,.072,.18,0xf8d495);
   g.box(px,y+h*.66,z+d+.057,.036,.31*h,.054,0xe4a974);
  }
 }
}

// 106–110. Octagonal terra-cotta pavers run right under the stalls.
// Small coloured tesserae fill the cut corners, not the centres of the picks.
function sunSquare(A){
 const g=A.group('长街 · 陶砖嵌花'),wall=A.group('广场尽头的石阶'),L=A.level;
 const stone=[0xdba47b,0xd0a085,0xe2ae83,0xd6a57c,0xd39473][L-1];
 const enamel=[0x368585,0xa74538,0x598449,0x65649b,0x197e86][L-1];
 const y=(x,z)=>.013*sin(.41*x+.53*z)+.005*cos(1.78*x+.82*z);
 // Cast only colour. The tower flank, roof and pinnacle leave a long
 // stepped outline across the brick without moving a single receiver.
 const shadow=(x,z)=>{
  const t=z+6.28,axis=.39*t-.28+.175*(L-3);
  const width=t<4.88?1.44:t<6.37?1.08:t<8.42?1.29*(8.42-t)/2.05:.056;
  return smooth((width+.33-abs(x-axis))/.47)*smooth((9.21-t)*3.7);
 };
 const paint=(x,z,c)=>{
  const k=shadow(x,z),h=smooth((abs(x)-3.17)/1.7)*(.25+.53*noise(floor(x),floor(z)));
  const d=max(k,h);
  return mix(c,mix(tint(c,.72),0x705e89,.49),.57*d);
 };
 g.patch(25,27,(u,v)=>[32*u-16,-.078,31*v-18,0x976b58]);
 const outline=[[-.39,-.493],[.39,-.493],[.493,-.39],[.493,.39],[.39,.493],[-.39,.493],[-.493,.39],[-.493,-.39]];
 for(let iz=-8;iz<=9;iz++)for(let ix=-9;ix<=9;ix++){
  const b=ix>=-3&&ix<=3&&iz>=-3&&iz<=3;
  const z=iz+.011*sin(1.37*ix+.71*iz),x=ix+.009*cos(iz*2.3-ix*.751),h=y(x,z);
  if(b)A.cells.push([x,h,z]);
  const n=noise(ix+31,iz-1),c=mix(stone,n>.54?0xffd297:0xb56852,.083+.26*abs(n-.54));
  const top=paint(x,z,c),v=g.v(x,h,z,top);
  for(let i=0;i<8;i++){
   const [dx,dz]=outline[i],q=noise(ix*9+i,iz)*.009;
   const shade=paint(x+dx,z+dz,tint(c,.984-.036*dx+.019*dz));
   g.v(x+dx*(.935+q),h-.003,z+dz*(.935+q),shade);
   g.v(x+dx*.986,h-.014,z+dz*.986,tint(shade,.954-.126*dz-.062*dx));
   g.v(x+dx*.992,h-.093,z+dz*.992,tint(shade,.58));
  }
  for(let i=0;i<8;i++){
   const a=v+1+i*3,c=v+1+(i+1)%8*3;
   g.indices.push(v,a,c);g.quad(a,c,c+1,a+1);g.quad(a+1,c+1,c+2,a+2);
  }
  if(abs(ix)===9||iz===9)continue;
  if(b||n<.41)for(let i=0;i<2;i++){
   const xx=x+.13*noise(ix+i,iz)-.2,zz=z-.43+noise(ix,iz+i)*.044;
   route(g,[xx,h+.0003,zz],[xx+.031+.1*n,h+.0003,zz+.013],.009,tint(top,i?1.034:.9));
  }
  const cx=ix+.5,cz=iz+.5,H=y(cx,cz);
  const inlay=paint(cx,cz,mix((ix+iz)%2===0?enamel:0xffe7bb,c,.233));
  // Worn four-colour diamonds, every other one glazed.
  for(let j=0;j<4;j++){
   const a=j*PI/2,b=a+PI/2,p=[cx,H-.01,cz];
   tri(g,off(p,0,.012,0),polar(p,.129,a),polar(p,.129,b),tint(inlay,1.16),tint(inlay,.94-.116*sin(a)));
  }
 }
 // The ochre stair opens out towards the square. Uneven stone lengths
 // are intentionally uncorrelated with the paving courses below.
 for(let j=0;j<7;j++){
  const z=-3.99-.332*j,x=-.22,w=2.16-.092*j,h=.111*(j+1);
  wall.box(x,h*.5-.036,z,2*w,h+.065,.381,0xb88166);
  wall.box(x,h,z+.013,2*w+.05,.065,.367,tint(0xe7bb8c,.976+.039*cos(j*8)));
  wall.box(x,h+.027,z+.178,2*w+.05,.027,.041,0xffdca4);
  for(let i=1;i<5;i++)wall.box(x-w+(i+.37*(j%2)+.17*sin(i*7+j*4))*w*.41,h+.034,z,.018,.004,.341,0xb98a6e);
  for(const sign of [-1,1]){
   const X=x+sign*(w+.145);
   wall.box(X,h*.5+.057,z,.34,h+.21,.365,0xc98860);
   wall.box(X,h+.2,z,.404,.126,.395,0xffdfa5);
  }
 }
 wall.box(-.22,.37,-8.2,8.16,.845,4.69,0xe8bb8d);
 return y;
}
// The opening goes all the way through, including a vaulted inner return,
// the staggered half-column on each jamb and separate wedge stones.
function arch(g,x,y,z,w,height,depth,r,spring,c,detail=true){
 const u=y+spring,front=z+depth*.5,back=z-depth*.5;
 const thick=r*.24;
 for(const side of [-1,1]){
  g.box(x+side*(w+r)*.5,y+height*.5,z,w-r,height,depth,c);
  if(detail){
   const px=x+side*(r+thick*.5);
   for(let j=0;j<4;j++)g.box(px,y+spring*(j+.5)/4,front+.041,thick,spring/4-.009,.103,tint(0xf8ce94,j%2===0?1:.94));
   g.box(px,u,front+.066,thick+.122,.106,.16,0xffdfac);
   g.box(px,y+.137,front+.071,thick+.125,.274,.15,0xdc9e6b);
  }
 }
 const p=(a,l,d=0)=>[x+l*cos(a),u+l*sin(a),front+d];
 for(let i=0;i<15;i++){
  const a=i*PI/15,b=(i+1)*PI/15;
  const one=p(a,r),two=p(b,r),lo=p(a,r,-depth),hi=p(b,r,-depth);
  const A=off(one,0,y+height-one[1],0),B=off(two,0,y+height-two[1],0);
  g.panel(one,two,B,A,tint(c,.673),tint(c,.85));
  g.panel(lo,hi,off(B,0,0,-depth),off(A,0,0,-depth),tint(c,.67));
  g.panel(one,two,hi,lo,0xa9765b,0x5b4a4a);
  if(detail){
   const key=i===7,outer=r+thick+(key?.08:0),f=key?.116:.07;
   const col=i%2===0?0xffe2ad:0xeeb982;
   g.panel(p(a+.007,r-.019,f),p(b-.007,r-.019,f),p(b-.007,outer,f),p(a+.007,outer,f),tint(col,.89),col);
   g.panel(p(a,r,0),p(b,r,0),p(b,r-.019,f),p(a,r-.019,f),0x976046,0xb78265);
   g.panel(p(a,outer,0),p(b,outer,0),p(b,outer,f),p(a,outer,f),0xb47c57,0xffdbab);
  }
 }
 g.box(x,y+height+.047,z,2*w+.122,.138,depth+.201,0xf6d39a);
}
function timepiece(A,x,y,z){
 const frame=A.group('彩釉钟面'),a=.472,C=cos(a),S=sin(a);
 // The keeper tilted the enamel face out on two little corbels.
 const p=(h,v,w)=>[x+h,y+v*C+w*S,z-v*S+w*C];
 const pt=(r,u,l)=>p(r*sin(u),r*cos(u),l);
 const rows=[[0,-.096,0x493648],[.782,-.096,0x704240],[.811,-.027,0xca7244],[.8,.028,0xf5bf60],[.772,.046,0xffe193],[.718,.047,0x37576b],[.69,.049,0x14535b],[.665,.051,0xe69042],[.646,.053,0xffedac],[0,.058,0xfff4cc]];
 frame.patch(48,rows.length-1,(u,v,i,j)=>{
  const [r,b,c]=rows[j];return [...pt(r,u*T,b),tint(c,1+.087*cos(T*u+.81))];
 });
 for(let j=0;j<12;j++){
  const a=j*T/12;frame.tube(pt(j%3?.535:.482,a,.072),pt(.603,a,.072),j%3?.024:.038,j%3?.024:.039,0x533c42,5);
 }
 for(const s of [-1,1])frame.tube(p(s*.39,-.492,-.062),[x+s*.437,y-.89,z-.35],.055,.066,0x71402f);
 for(const short of [false,true]){
  const g=A.group(short?'钟楼 · 时针':'钟楼 · 分针',false,(n,t,state)=>{
   const hour=short?(-57+1.4*A.level):(31+4*A.level),speed=short?.009:.108;
   const chime=(state.hit||0)-response(state)**2;
   n.setPosition(...p(0,0,short?.089:.122));
   n.setRotationFromEuler(-a*180/PI,0,-hour-speed*t-(short?2.5:30)*chime);
  });
  const length=short?.37:.511;
  g.tube([0,-.084,0],[0,length,0],.056,.026,0x234055,7);
  g.ball(0,length-.026,0,.048,.076,.044,0x214055,9,4);
 }
 frame.ball(...p(0,0,.177),.074,.066,.075,0xd77329,9,6);
}
function hangingBell(A,x,y,z,s,phase){
 const g=A.group('檐下的铜铃',false,(n,t,state)=>{
  const beat=(1-response(state))*.74;
  n.setPosition(x,y,z);
  n.setRotationFromEuler(0,0,sin(t*1.72+phase)*4+sin(beat*12)*response(state)*36);
 });
 const profile=[[0,0,0x754337],[.061,-.082,0xde8930],[.063,-.189,0xffce52],[.166,-.241,0x9e5322],[.204,-.313,0xfcb536],[.244,-.58,0xd78528],[.326,-.705,0xffd458],[.317,-.76,0x9c4f1f],[.291,-.773,0xffdb76],[0,-.721,0x7b3c1f]];
 g.turned(0,0,0,profile.map(([r,h,c])=>[r*s,h*s,c]),17);
 g.ball(0,-.805*s,0,.081*s,.112*s,.078*s,0xa95322,8,6);
}
function gatehouse(A,glow){
 const g=A.group('圣米色的钟楼与拱廊'),lace=A.group('灰泥与屋檐'),L=A.level;
 const x=-.22,z=-7.34,y=.775,c=0xefba85,roofRed=0xd26440;
 arch(g,x,y,z,1.4,3.843,1.99,.774,1.18,c);
 for(const side of [-1,1]){
  const j=x+side*1.24;
  g.box(j,y+2,z+.991,.19,3.99,.112,0xffda9d);
  for(let i=0;i<7;i++)g.box(j,y+.283+.529*i,z+1.072,.259,.105,.116,0xe69968);
  for(let i=0;i<4;i++){
   const cx=x+side*(2.48+i*2.16);
   arch(g,cx,.062,z,1.08,2.39,1.49,.697,1.317,side>0?0xf0c98b:0xf4bd89,i<2);
   roof(lace,cx,2.548,z,1.087,.93,.52,roofRed,i<2);
   if(i<2){
    const f=side>0?0x42765c:0xb84935;
    lace.box(cx,.793,z-.43,1.391,1.632,.14,0x674e42);
    lace.box(cx,.848,z-.335,1.173,1.251,.09,f);
    lace.box(cx,1.552,z-.249,1.32,.079,.117,0xf5d49b);
    if(i===0){
     lace.box(cx,.878,z+.425,1.313,.341,.373,0x825536);
     garland(lace,[cx-.63,1.063,z+.61],[cx+.63,1.063,z+.61],L%2?0xda495e:0xffc038,13,4+side);
    }
   }
  }
  const pointX=x+side*1.037;
  g.tube([pointX,2.286,-6.19],[pointX,2.286,-5.81],.05,.038,0x5f3934);
  g.tube([pointX,2.292,-5.81],[pointX,2.085,-5.81],.024,.022,0x4f3030,5);
  lantern(g,glow,pointX,1.904,-5.814,.655);
 }
 g.box(x,2.693,-6.13,1.11,.104,.155,0x674039);
 g.box(x,2.924,-6.194,2.72,.12,.247,0xffdaa1);
 hangingBell(A,x,2.659,-6.034,1.11,0);
 timepiece(A,x,3.796,-5.958);
 g.box(x,4.74,z,2.91,.107,2.138,0x984a35);
 // Open lookout below the curved oxidised cap. Nothing sealed behind glass.
 for(let side of [-1,1])for(let t of [-1,1]){
  const p=[x+1.029*side,4.74,z+.702*t];
  g.turned(...p,[[.225,.004,0xb48b64],[.211,.115,0xffdea2],[.134,.166,0xe4a565],[.123,.59,0xffdea8],[.187,.64,0xe6b579],[.199,.764,0xf8c980]],8,PI/8);
 }
 g.box(x,5.49,z,2.563,.127,1.848,0xf3c17d);
 const cap=[[1.58,5.514,0x294653],[1.58,5.593,0x4b8b86],[1.335,5.703,0x488780],[.961,5.838,0x3f756d],[.433,6.293,0x76ae96],[.116,6.422,0x86bea2],[0,6.463,0x388288]];
 g.patch(24,cap.length-1,(u,v,i,j)=>{
  const [b,h,col]=cap[j],dx=cos(u*T),dz=sin(u*T);
  const curve=t=>Math.sign(t)*abs(t)**.429;
  return [x+curve(dx)*b,h,z+curve(dz)*b*.715,tint(col,1-.14*dx+.065*(i%2))];
 });
 for(let i=0;i<8;i++){
  const a=i*PI/4,p=([b,h])=>[x+Math.sign(cos(a))*abs(cos(a))**.429*b,h+.006,z+Math.sign(sin(a))*abs(sin(a))**.429*b*.715];
  for(let j=2;j<cap.length;j++)g.tube(p(cap[j-1]),p(cap[j]),.021,.017,0xa9c9a5,4);
 }
 g.tube([x,6.39,z],[x,7.14,z],.049,.021,0x88513c);
 g.ball(x,6.557,z,.124,.122,.122,0xffbf52,8,5);
 const flag=A.group('迎风的三角旗',false,(n,t,s)=>{n.setPosition(x,7.074,z);n.setRotationFromEuler(0,6+18*sin(t*1.5)+response(s)*12,-5+5*sin(t*2.41))});
 flag.patch(8,2,(u,v)=>[u*.916,-v*.421*(1-u),.094*sin(u*6),tint(0xe54237,1+.156*sin(7*u))]);
 return x;
}
function neighbours(A,clocktown){
 const r=random(clocktown?411:773);
 const plaster=[0xfad498,0xe7ba96,0xffdea3,0xe5aba1,0xe6b784],clay=[0xc86f54,0xb9705a,0xde895a,0xc7704e];
 for(let row=0;row<2;row++){
  const g=A.group((clocktown?'城外的旧街':'山脚的小村')+(row+1));
  for(let i=-7;i<=7;i++){
  if(!clocktown&&row===0&&i%3)continue;
  const x=i*3.78+r()+row*1.77,z=-17-6.6*row-2*r()-(clocktown?0:1.7),h=.58+1.41*row;
  const y=clocktown?h+sin(i*1.04)*.71:hill(x,z)+.203,scale=clocktown?.82:.71;
  const p=mix(plaster[floor(r()*plaster.length)],0xb3d1cd,.203+.19*row);
  const rc=mix(clay[floor(r()*clay.length)],0xa1b8bd,.157+.28*row);
  const w=scale*(1.53+r()*.681),height=scale*(2.71+r()*1.94);
  cottageBlock(g,x,y-1,z,w,height,1.26,p,rc,0x60827f);
  const chimney=y-1+height+.41;
  g.box(x-.57*w,chimney,z-.134,.364,1.59,.427,mix(rc,0xffc695,.48));
  g.box(x-.57*w,chimney+.74,z-.134,.449,.108,.51,rc);
  cypress(g,x+1.379,y-.92,z+1.074,2.91+r()*2.09,r()*8,olive);
  shrub(g,x-1.63,y-.9,z+1.55,1.182,r()*17,olive,3);
 }
 }
 if(clocktown)for(const s of [-1,1]){
  const g=A.group('转角商铺');
  for(let i=0;i<4;i++){
   // Both ends of the side street turn away from the clock. Keep
   // the eaves clear of the market even at the tightest quarter turn.
   const near=i>=2,x=s*(near?12.61+(i-2)*4.76:7.89+.78*sin(i)),z=near?-1.42+(i-2)*4.28:-8.08+4.75*i;
   cottageBlock(g,x,-.3,z,2.31,near?3.66:4.79+.77*sin(i+1),2.02,plaster[i],clay[i],0x396567,true);
  }
 }
}
function pot(g,x,y,z,s,seed,fruit=false){
 const base=[[.17,0,0x693c34],[.203,.054,0xa04e31],[.309,.348,0xe67f43],[.251,.407,0xcb5933],[.319,.461,0xffab69],[.295,.502,0xe2905b],[.236,.491,0x7c402d],[0,.44,0x603c32]];
 g.turned(x,y,z,base.map(([r,h,c])=>[r*s,h*s,c]),11);
 if(fruit){
  g.tube([x,y+.373*s,z],[x,y+1.566*s,z],.061*s,.043*s,0x895331,7);
  shrub(g,x,y+1.071*s,z,s*.647,seed,herb,7);
  for(let i=0;i<13;i++){
   const a=i*2.413+seed,r=.52*s;
   g.ball(x+r*cos(a),y+(1.399+.255*cos(1.8*i))*s,z+r*sin(a),.102*s,.108*s,.104*s,i%3?0xffb042:0xfd8539,7,5);
  }
 }else{
  shrub(g,x,y+.487*s,z,s*.361,seed,herb,4);
  for(let i=0;i<4;i++)bunch(g,[x+.251*s*cos(i*2.4),y+.72*s,z+.207*s*sin(i*2.4)],s*.132,i%2?0xff5b54:0xffd887,seed+i);
 }
}
function awning(g,x,y,z,w,d,col){
 const n=9;
 for(let i=0;i<n;i++){
  const c=i%2?0xffe0a4:col;
  const p=(u,v)=>[x+w*((i+u)*2/n-1),y+.042*sin(u*PI)-.467*v-.106*sin(v*PI),z+d*v];
  g.patch(4,4,(u,v)=>[...p(u,v),tint(c,.89+.11*sin(PI*u)+.081*v)]);
  g.patch(6,1,(u,v)=>[...off(p(u,1),0,-v*(.093+.166*sin(PI*u)),0),tint(c,.86-.17*v)]);
 }
 for(let s of [-1,1])g.tube([x+s*(w-.102),.015,z+d-.171],[x+s*(w-.102),y-.37,z+d-.171],.046,.039,0x985841,6);
}
function breadBasket(g,x,y,z,w,s=1){
 g.turned(x,y,z,[[.71*w,0,0x6e3823,.225*s],[w,.288*s,0xc4833a,.347*s],[w+.023,.327*s,0xf9ca75,.373*s],[w,.371*s,0xbb762f,.368*s],[0,.274*s,0x794331,0]],13);
 for(let i=0;i<4;i++){
  const a=x+(i-1.5)*w*.452;
  g.ball(a,y+.353*s,z+.039*sin(6.2*i),w*.222,.163*s,.288*s,i%2?0xf39e34:0xffc665,9,6);
  for(let j=-1;j<2;j++)g.tube([a-.062*s,y+.486*s,z+.101*j*s],[a+.067*s,y+.493*s,z+(.101*j-.032)*s],.018,.008,0xffe5a2,4);
 }
}
// Keep the round ivory dove for the movable token. These slender blue-grey
// birds bob along the stall and the stair cap, well beyond the pick area.
function pigeon(A,shade,x,y,z,k,a,perched=false){
 const g=A.group('啄食的灰斑鸽',false,(n,t,s)=>{
  const f=sin(1.19*t+a),h=sin(PI*response(s)),pace=perched?.011:.033;
  n.setPosition(x+pace*f,y+k*(.071+.015*abs(sin(3*t))+.42*h),z+pace*cos(.97*t+a));
  n.setRotationFromEuler(11*sin(t*4+a)+11*h,a*180/PI+6*f,-6*h);
  n.setScale(k,k,k)
 });
 shade.fade(x+.016,y+.014,z+.013,.333*k,.298*k,0x372333,.42);
 g.ball(0,.206,0,.13,.15,.228,0x8eabc0,10,7);
 g.ball(0,.292,-.123,.107,.101,.103,0x447e87,8,5);
 g.ball(0,.361,-.162,.1,.104,.107,0x5c728c,9,6);
 g.tube([0,.364,-.223],[0,.341,-.359],.051,.005,0xe99755,6);
 for(let s of [-1,1]){
  g.ball(s*.076,.386,-.235,.017,.02,.017,0x342638,6,3);
  g.ball(s*.109,.214,.036,.058,.093,.18,0xaac0cc,8,5);
  g.tube([s*.06,.131,0],[s*.071,-.069,0],.02,.019,0xb6552d,5);
  g.ball(s*.042,.177,.242,.062,.054,.152,0x58678b,7,4);
 }
}
function market(A,glow,ground){
 const g=A.group('烘焙铺与橘树'),shade=A.group('柱脚与树荫',true),L=A.level;
 const fabric=[0xcf4735,0x347d83,0x699847,0x8464a2,0xd84739][L-1],red=0xb54844;
 for(const s of [-1,1]){
  const x=4.27*s;
  awning(g,x,2.19,-6.36,1.197,1.37,s>0?fabric:0x2b8079);
  g.box(x,.386,-5.372,1.87,.771,.651,0x8e5541);
  g.box(x,.77,-5.328,2.013,.114,.762,0xdb9059);
  breadBasket(g,x+.18,.82,-5.26,.61,.833);
  pot(g,x-s*.726,.83,-5.46,.544,.32);
  pot(g,s*3.114,-.014,-4.43,.968,2.7+s,true);
  pot(g,s*2.685,-.013,-4.127,.768,1.568+s);
  shade.fade(s*3.245,.026,-4.173,.796,.544,0x472d37,.47);
  for(let j=0;j<3;j++){
   const px=s*(4.924+.201*j),z=-2.8+j*2.896;
   g.box(px,.198,z,.916,.423,1.637,0xb07554);
   g.box(px,.435,z,.968,.105,1.7,0xe1ac74);
   shrub(g,px,.44,z,.641,j+12*s,herb,6);
   garland(g,[px-.19,.826,z-.542],[px-.19,.826,z+.524],s>0?0xff776c:0xffdf87,8,j+12);
  }
  shade.fade(s*3.896,.036,6.828,1.186,.93,0x513341,.42);
  pot(g,s*3.955,0,6.927,1.017,2*s,true);
  pot(g,s*3.39,0,6.536,.775,19+s);
  for(let j=0;j<28;j++){
   const x=s*(3.67+noise(j,7)*1.06),z=-3.62+7.5*noise(j,25);
   const d=.036+.037*noise(j,55);
   g.ball(x,ground(x,z)+.011,z,d,.014,d*.479,j%2?0xffbe65:0x8ba451,5,3);
  }
 }
 // A different corner of the square comes to life each day.
 if(L===1){
  const f=A.group('清晨的面包摊');
  // Four posts carry the roof clear of the two baskets. Even at the
  // hanging hem the canvas stays above the tallest loaf.
  const canopy=1.881;
  awning(f,-1.954,canopy,7.011,1.192,1.264,red);
  for(const side of [-1,1]){
   const x=-1.954+side*1.086;
   f.tube([x,-.043,7.034],[x,canopy-.01,7.034],.049,.046,0x875538,8);
   f.tube([x,canopy-.03,7.017],[x,canopy-.473,8.253],.036,.035,0xae7849,7);
   f.tube([x,canopy-.328,7.036],[x,canopy-.192,7.418],.024,.025,0x815635,6)
  }
  f.tube([-3.075,canopy-.028,7.041],[-.835,canopy-.028,7.041],.04,.04,0x986145,8);
  shade.fade(-1.884,.03,7.733,1.594,.992,0x693740,.39);
  f.box(-1.954,.33,7.433,1.974,.608,.869,0xac6649);
  breadBasket(f,-1.393,.641,7.412,.38,.91);breadBasket(f,-2.228,.641,7.45,.435,1.1);
  breadBasket(f,-.55,.019,6.528,.36);
  breadBasket(f,-.544,.019,7.471,.325,.763);
 }else if(L===3){
  const f=A.group('苔井 · 石砌水池'),x=-1.37,z=5.36;
  f.turned(x,.02,z,[[1.12,0,0x675f5c],[1.154,.157,0xd4956f],[1.054,.204,0xb67f57],[1.091,.374,0xfbc693],[.95,.42,0xffdb9c],[.903,.342,0x4a8477],[0,.348,0x72cfcc]],14);
  f.turned(x,.321,z,[[.274,0,0x5a8074],[.141,.32,0xe2a56f],[.414,.514,0xffc782],[.416,.644,0xe0b890],[0,.649,0x81d4c5]],12);
  const spray=A.group('喷泉水柱',false,(n,t,state)=>{
   n.setPosition(x,.962,z);n.setScale(1,1+.07*sin(4*t)+.29*response(state),1)
  });
  for(let i=0;i<7;i++){
   let p=[0,0,0];
   for(let j=1;j<=7;j++){
    const t=j/7,q=polar([0,.73*t-1.172*t*t,0],.68*t,i*T/7);
    spray.tube(p,q,.021,.018,0xb3f1df,4);p=q;
   }
   spray.ball(...p,.08,.055,.065,0xf3fce9,7,4);
   shrub(f,x+.992*cos(i),.251,z+.945*sin(i),.272,i,herb,3);
  }
 }else if(L===4){
  const f=A.group('攀上廊柱的蔷薇');
  for(const s of [-1,1]){
   for(let i=0;i<4;i++){
    const x=s*(2.433+.319*i),z=-5.034+.125*cos(i);
    garland(f,[x,.986,z],[x,2.43+.363*cos(i),z-.19],i%2?0xff776e:0xffc7db,11,s+i);
    pot(f,s*(.875+i*.761),0,5.574+.29*sin(i*2.4),.795+.173*sin(i),1+s*i);
   }
   garland(f,[s*1.367,2.846,-6.016],[s*3.855,2.331,-5.911],0xef5a72,17,s+3);
  }
 }else{
  const f=A.group('点亮长街的灯笼');
  for(const s of [-1,1]){
   for(let j=0;j<3;j++){
    const px=s*(1.029+j*.758),z=6.687+.537*j,h=1.018+.293*j;
    f.turned(px,.008,z,[[.216,0,0x694331],[.17,.166,0xce7f46],[.067,.254,0x795040],[.049,h,0x623e38]],7);
    lantern(f,glow,px,h+.067,z,.914+.088*j);
    glow.fade(px,.037,z,.699,.587,0xffb035,.357);
   }
  }
 }
 if(L===2||L===5){
  for(let s of [-1,1]){
   const p=[s*1.39,3.597,-6.17],q=[s*5.738,3.316,-4.677];
   cord(g,p,q,.526,.022,0x724630,16);
   for(let i=1;i<8;i++){
    const t=i/8,h=.526*4*t*(1-t),a=off(at(p,q,t),0,-h,0);
    if(L===2||i%2===0)lantern(g,glow,a[0],a[1]-.186,a[2],.554);
    else tri(g,off(a,-.199,0,0),off(a,.199,0,0),off(a,.031,-.505,.074),i%3?red:0x258c87,0xffcb63);
   }
  }
 }
 if(L===5){
  const b=A.group('节日彩带',false,(n,t,state)=>n.setPosition(0,.012*sin(t*2.2),.041*sin(t*2.17)+.053*response(state)));
  const p=[-3.942,1.825,5.154],q=[3.95,1.79,5.51];
  cord(b,p,q,.454,.019,0x6b423b,18);
  for(let i=0;i<15;i++){
   const t=(i+.5)/15,h=1.816*t*(1-t),a=off(at(p,q,t),0,-h,0);
   tri(b,off(a,-.231,0,0),off(a,.23,0,0),off(a,.073,-.476,.213),[0xffc75b,0xf05142,0x459a9d][i%3],0xffe6b0);
  }
 }
 // Crumbs spill off the edge of the basket. The pair face one another
 // and keep a clear landing even on fountain and lantern days.
 const bx=L===3?.033:-.238;
 pigeon(A,shade,bx,ground(bx,4.466),4.466,.566,-2.111);
 pigeon(A,shade,bx+.456,ground(bx+.456,4.71),4.71,.486,1.106);
 for(const [u,v,r] of [[.204,4.641,.039],[.264,4.563,.032],[.157,4.634,.023],[.161,4.71,.031]]){
  const px=bx+u;
  g.ball(px,ground(px,v)+.018,v,r,.019,r*.719,0xe09746,6,4)
 }
 const j=4;
 pigeon(A,shade,-.22-(2.16-.092*j+.145),.111*(j+1)+.263,-3.99-.332*j,.501,2.544,true);
}
W.locations.clocktown=function(stage){
 const A=scene(stage,106),L=A.level,fog=L===5?0xffcd9f:0xb9e1e3;
 backcountry(A,fog,false);neighbours(A,true);
 const glow=A.group('廊下的暖光',true),ground=sunSquare(A);
 gatehouse(A,glow);market(A,glow,ground);
 const h=A.group('城墙脚下');
 h.patch(18,8,(u,v)=>[(u-.5)*81,-.476+2.09*v,-9.92-v*26,v>.6?0x77956c:0xbda074]);
 // A winding stair glimpsed through the arch, with cypresses and the
 // deep shade of a side court beyond. Break the silhouette of the keep.
 const lane=A.group('石拱门后的长巷');
 for(let s of [-1,1]){
  for(let i=0;i<5;i++){
   const X=s*(1.281+i*.662),Z=-10.134-.479*i;
   cypress(lane,X,.219,Z,2.007+.405*sin(i+2)+i*.49,12+i+5*s,i%2?olive:cedar);
   shrub(lane,X,.373,Z+.48,.772,.46+i,olive,4);
  }
  for(let j=0;j<3;j++){
   const xx=s*(2.227+.59*j),zz=-9.537+.04*j;
   gablePlant(lane,xx,zz,s,j);
  }
 }
 for(let j=0;j<7;j++){
  const x=-.234+.064*j,z=-7.11-.494*j;
  lane.box(x,.79+.014*j,z,1.529,.058,.472,j%2?0xdba883:0xffcb90);
 }
 function gablePlant(g,x,z,s,j){
  const col=j%2?herb:olive;
  shrub(g,x,.886,z+.16,.92,22+s*3+j,col,4);
  if(j===1)cypress(g,x+.72*s,.409,z+.06,4.13,19+2*s);
 }
 if(L===2||L===5)for(const g of A.parts)if(!g.transparent&&!/铜铃|针|钟面|积云/.test(g.name)){
  const colors=g.colors;
  for(let i=0;i<colors.length;i+=4){
   const f=L===5?.16:.092;
   colors[i]*=1-f*.49;colors[i+1]*=1-f*1.05;colors[i+2]=min(1,colors[i+2]*(1-.21*f)+.16*f);
  }
 }
 return A.finish(L===5?0x7995bf:0x4da6dc,fog,[-6,7,-8,5,-3][L-1],17.65,20.14,-4.31);
};

// 111–115. The shallow longitudinal furrows are cut out of a single hill.
// The crown of each bed is almost flat so the actual contact shadows have
// room to land. Beyond the crop the furrows slope down at different lengths.
const soilY=(x,z)=>-.021*z+.008*sin(1.7*x+.439*z)+.004*cos(.68*x+1.79*z);
function hill(x,z){
 const c=smooth((abs(x)-3.38)/5.3),l=smooth((-z-3.52)/10.55),m=smooth((-z-10.2)/12);
 return soilY(x,z)-.132+c*(.73+.48*sin(.46*z+.851*x))+
  l*(1.327+.43*cos(x*.47+z*.119)) + m*(.77+.63*cos(x*.3+z*.159));
}
const flowers=[
 [0x433866,0x7154ac,0xc5a6f3],
 [0x494685,0x806ac0,0xe7b8fc],
 [0x384488,0x7764cd,0xcac2ff],
 [0x673e7e,0x995ea8,0xf4bce2],
 [0x413866,0x6b5f9b,0xc3adf7]
];
function hillside(A){
 const earth=A.group('坡地上的草甸与松土'),low=A.group('田埂的苜蓿和小花'),fields=A.group('远坡的花穗');
 const r=random(118),hues=flowers[A.level-1];
 const posX=(c,z)=>c+.012*sin(z*2.241+c*.765);
 for(let i=0;i<49;i++){
  const z=floor(i/7)-3,x=posX(i%7-3,z);
  A.cells.push([x,soilY(x,z),z]);
 }
 // A common height field from the doorway to the foreground. No transverse
 // cuts in the earth. The x displacement preserves the exact planted centres.
 function bed(x,z){
  const near=smooth((3.878-abs(x))/.527)*smooth((4.241-abs(z))/.925);
  const path=x+.073*sin(1.432*z+x*.516)+.034*cos(2.413*z-.879*x);
  const lane=abs(path-floor(path)-.5);
  const furrow=smooth((.23-lane)/.218)*near;
  const sweep=.49+.24*sin(1.42*x+.567*z)+.164*cos(z*1.948+x*.692)+.093*sin(x*4.45-z*1.84);
  const out=max(smooth((-z-7.81)/3.78),smooth((abs(x)-4.67)/2.46));
  const ripple=x*.779+.528*sin(.23*z+.178*x)+.21*cos(x*.348-z*.281);
  const band=smooth(.35+.683*cos(ripple*T)+.113*sin(x*3.79-z*3.28))*out;
  const y=(near===1?soilY(x,z):lerp(hill(x,z)-.01,soilY(x,z),near))-.022*furrow*(.59+.41*sweep)+band*.095;
  return {y,furrow,sweep,band,out,near};
 }
 const spans=(a,b,n)=>Array.from({length:n},(_,i)=>lerp(a,b,i/n));
 const X=[...spans(-30,-16,15),...spans(-16,-5,32),...Array.from({length:100},(_,i)=>i/10-5),...spans(5,16,32),...spans(16,30,15),30];
 const Z=[...spans(-31,-19,15),...spans(-19,-5,48),...Array.from({length:90},(_,i)=>i/9-5),...spans(5,15,17),15];
 earth.patch(X.length-1,Z.length-1,(u,v,i,j)=>{
  const z=Z[j],x=posX(X[i],z),{y,furrow,sweep,band,out,near}=bed(x,z);
  const tooth=.54*sin(x*9.5+z*5.8)+.46*cos(z*7.8-x*5.251);
  const warm=clip(.37+.37*sweep+.13*tooth+.1*sin(x*2-z*3.7));
  const loam=mix(0xac7753,0xe6bc81,warm);
  const blades=mix(0x538354,0xbacf67,clip(.31+.636*sweep+.092*tooth));
  // Ochre scuffs break through the sward in long patches. Vary soil colour
  // independently of row crests to avoid repeating a highlight at each pick.
  const meadow=smooth(.54+.44*sin(x*1.852-z*.944)+.251*cos(z*2.983+x*.493)+.196*tooth);
  const lane=smooth((abs(x+.569+.135*sin(3*z))-.44)/.734);
  const verge=1-smooth((abs(z)-3.45)/.72)*(1-lane);
  const tuft=clip(lerp(.91,.156+.622*meadow,near)+.198*furrow)*verge;
  let c=mix(loam,blades,tuft);
  c=mix(c,0x607744,.36*furrow*(.69+.31*meadow));
  const purple=mix(hues[1],hues[2],.237+.18*tooth);
  c=mix(c,mix(0x789150,purple,band),out*.838);
  c=mix(c,0xc1cddd,.456*smooth((-z-10)/17));
  return [x,y,z,tint(c,.974+.061*noise(i,j)+.018*tooth)];
 });
 // Narrow, low clover sprays. Round the ends and keep the centres open.
 function leaf(g,p,a,len,width,rise,base,tip){
  const c=cos(a),s=sin(a);
  g.patch(3,1,(u,v,i)=>{
   const h=(2*v-1)*width*[.14,.83,1,.34][i],b=len*u;
   return [p[0]+b*c-h*s,p[1]+rise*(.675*sin(2.187*u)+.316*u),p[2]+b*s+h*c,
    tint(mix(base,tip,u),.959+.079*v)];
  });
 }
 for(let i=0;i<152;i++){
  const x=(r()-.5)*7.37,z=(r()-.5)*7.46;
  const w=.117+.197*r(),phase=r()*T,field=bed(x,z);
  const dx=x-Math.round(x),dz=z-Math.round(z);
  if(hypot(dx,dz)<.349)continue;
  const count=3+floor(r()*4+2*field.furrow);
  for(let j=0;j<count;j++){
   const xx=x+w*(r()-.5),zz=z+1.29*w*(r()-.5);
   if(hypot(xx-Math.round(xx),zz-Math.round(zz))<.384)continue;
   const p=[xx,bed(xx,zz).y+.001,zz],a=phase+2.41*j;
   const light=r();
   leaf(low,p,a,.066+r()*.068,.019+r()*.021,.026+r()*.028,0x4e7547,light>.57?0xc6ce69:0x96b75e);
   if(j===1&&r()>.47){
    const top=off(p,0,.059,0);
    for(let petal=0;petal<4;petal++)leaf(low,top,petal*PI*.5+a,.045,.019,.017,0xffdc75,light>.26?0xfff7df:0xe0c2ff);
    low.ball(...top,.019,.027,.019,0xfbc75c,5,3);
   }
  }
 }
 // Short brushed marks parallel to the slope are irregular in both length
 // and spacing. A round head keeps them out of the piece silhouettes.
 for(let i=0;i<249;i++){
  const x=(r()-.5)*7.456,z=(r()-.5)*7.472;
  const p=[x,bed(x,z).y+.005,z],d=.026+.045*r(),a=1.14+.75*r();
  leaf(low,p,a,d,.009+.008*r(),.004,i%2?0xb59a59:0x839955,i%2?0xffdb92:0xc8d36d);
 }
 // Lavender florets on the distant ridges. Both their heights and their
 // pigment follow the actual hillside underneath, including the side view.
 for(let j=0;j<1320;j++){
  const x=(r()-.5)*28,z=-8.617-r()*14.713;
  const {y,band}=bed(x,z);
  if(band<.146&&r()>.385)continue;
  const px=.061+.084*r(),h=.042+.065*r();
  const tip=mix(band>.26?hues[2]:0xc1dc80,0xb8d4d7,.215+(-z-8)*.012);
  const c=mix(band>.26?hues[1]:0x6f9954,tip,.291);
  fields.patch(4,2,(u,v)=>{
   const a=.42*j+T*u,w=v===1?.155:v===0?.61:1;
   return [x+px*w*cos(a),y+(v===1?h:v===0?-.029:.529*h),z+.83*px*w*sin(a),tint(mix(c,tip,v),1-.106*cos(a))];
  });
 }
}
// Tufts are planted in short, overlapping runs. The lower foliage stays
// still; stalks bend from their own local ground line. One travelling wave
// moves from left to right through all runs, including the foreground.
function lavenderRows(A){
 const base=A.group('草垄和花穗的暗面'),r=random(1064),buckets=new Map(),L=A.level;
 function stems(x,z,y){
  const bx=Math.round(x/1.35),bz=Math.round(z/5.3),key=bx+':'+bz;
  if(!buckets.has(key)){
   const ox=1.35*bx,oz=5.3*bz,oy=hill(ox,oz)+.13;
   const group=A.group('沿坡吹来的风 '+key,false,(n,t,state)=>{
    const gust=response(state),phase=t*1.944-.677*ox-.258*oz;
    const f=sin(phase)+.39*sin(phase*1.7-.76);
    n.setPosition(ox,oy,oz);
    n.setRotationFromEuler(1.39*cos(phase*.788),0,-3.3-4.13*f-4.42*gust);
   });
   buckets.set(key,{group,ox,oy,oz});
  }
  const {group,ox,oy,oz}=buckets.get(key);
  return [group,[x-ox,y-oy,z-oz]];
 }
 function row(p,q,w,bulge,count,green=false){
  const v=[q[0]-p[0],q[1]-p[1]],d=hypot(...v);
  const D=(u,t)=>{
   const off=bulge*sin(PI*u)+w*t*(.67+.33*sin(u*PI));
   return [p[0]+u*v[0]-v[1]*off/d,p[1]+u*v[1]+v[0]*off/d]
  };
  const hue=green?[0x265b51,0x619447,0xc6cd60]:flowers[L-1];
  base.patch(8,Math.ceil(d*6),(u,v,i,j)=>{
   const [x,z]=D(v,2*u-1),k=sin(u*PI)**.61*(.76+.24*sin(v*PI));
   const h=k*(.372+.061*sin(j*2.719+i*.62));
   let c=mix(0x395c4d,hue[0],smooth(.97*k+.051));
   c=mix(c,hue[1],.49*smooth((k-.41)*1.52));
   return [x,hill(x,z)+h-.078,z,tint(c,.96-.18*(u-.5)+.073*cos(j*4.14+i))];
  });
  for(let j=0;j<count;j++){
   const t=1.79*(r()-.5),[x,z]=D((j+.77*r())/count,t),y=hill(x,z)+.018;
   const [g,a]=stems(x,z,y),h=.398+.252*r()-.069*abs(t);
   const d=.064+.061*r(),b=off(a,r()*.134-.044,h,r()*.119-.065);
   g.tube(a,b,.018,.008,j%2?0x6a914c:0x90a443,4);
   for(let k=0;k<2;k++){
    const o=at(a,b,.28+.148*k),an=2.46*k+.63*j;
    tri(g,polar(o,.046,an+1.56),polar(o,.033,an-1.56),polar(o,.146,an,.131,.169),0x365d50,0x517d4b,j%2?0x9fbb55:0x78ad69);
   }
   const col=mix(hue[1],hue[2],r()*.76),top=mix(hue[2],0xffebc6,.081+.145*r());
   // Tapered, tiered flower spikes with a glint on the sunward side.
   g.patch(5,4,(u,v,i,k)=>{
    const radius=[.1,.65,.81,.566,.01][k]*d,a=u*T;
    const c=k===0?hue[0]:k===4?top:mix(col,top,clip(v-.43*cos(a)-.21));
    return [b[0]+radius*cos(a)+v*.024,b[1]+(v-.33)*d*2.39,b[2]+radius*sin(a),tint(c,1-.14*cos(a)+.107*(k%2)-.071*sin(a))];
   });
  }
 }
 for(const s of [-1,1]){
  row([s*4.016,-4.141],[s*4.093,4.682],.526,.093*s,139);
  row([s*5.129,-4.4],[s*5.771,6.724],.491,-.082*s,57,L===2);
  row([s*3.852,4.146],[s*1.914,7.024],.487,.199*s,56,L===2);
  row([s*2.903,4.19],[s*1.051,7.215],.512,.177*s,76,L===4);
  row([s*3.793,-9.573],[s*4.791,-5.69],.492,.19*s,46);
  row([s*4.886,-6.352],[s*2.219,-4.427],.39,-.191*s,42);
 }
 row([-.798,5.747],[-2.184,4.218],.414,.135,39,L===2);
 row([2.519,-4.772],[.971,-4.019],.353,-.064,32);
}
function lintelGarden(A,glow){
 const g=A.group('花田小屋 · 石灰墙与瓦檐'),v=A.group('百叶窗和蔷薇'),r=random(407);
 const x=-1.071,y=.51,z=-7.876,front=z+1.511,w=1.927,h=2.501;
 const wall=0xf5d7a3,shutter=A.level===2?0x3f8461:0x398887;
 g.box(x,.107,z,w*2+.245,.889,3.214,0xb78466);
 g.box(x,y+h*.5,z,w*2,h,3.022,wall);
 for(const s of [-1,1])tri(g,[x-w,y+h,z+s*1.511],[x+w,y+h,z+s*1.511],[x,y+h+1.435,z+s*1.511],tint(wall,.845),tint(wall,.864),tint(wall,.632));
 roof(g,x,y+h+.093,z,w+.263,1.854,1.425,0xce6345,true,true);
 for(let s of [-1,1]){
  g.tube([x+s*(w+.168),y+h+.1,front+.349],[x,y+h+1.53,front+.349],.089,.084,0xffad75,8);
  for(let i=0;i<6;i++){
   g.box(x+s*(w-.149),y+.211+i*.401,front+.021,.34+.108*cos(i*2),.367,.113,i%2===0?0xd49367:0xf5bd85);
  }
 }
 // A chimney bound in two courses of stone, with a hollow flue on top.
 const cx=x-1.18,cz=z-.44;
 g.box(cx,y+3.711,cz,.498,1.823,.513,0xe2ae7a);
 for(let j=0;j<3;j++)g.box(cx,y+4.286+j*.165,cz,.586,.097,.564,j===2?0xfcb584:0xb96648);
 g.box(cx,y+4.685,cz,.342,.021,.306,0x654337);
 puff(A,'炉边的炊烟',cx,y+4.692,cz,.815);
 // Uneven masonry returns. The exposed stonework lives on the actual wall.
 for(let j=0;j<6;j++)for(let i=0;i<8;i++){
  const u=x+(i-3.49)*.41+.116*(j%2);
  if(r()>.574)continue;
  g.box(u,y+.221+j*.408,front+.013,.27+.104*r(),.142+.093*r(),.076,j%3?0xeabf86:0xf7d6a1);
 }
 // The bowed top course of the door is real arch geometry. Each plank
 // extends to the arch soffit and catches a streak of the low sunlight.
 const door=x+.146;
 for(let i=0;i<9;i++){
  const t=(i-4)*.093,b=1.324+sqrt(max(0,.432**2-t**2));
  g.box(door+t,y+.5*b,front+.095,.091,b,.154,tint(shutter,.872+.179*noise(i,7)));
 }
 for(let j=0;j<11;j++){
  const p=(a,r)=>[door+r*cos(a),y+1.317+r*sin(a),front+.224];
  const a=j*PI/11,b=a+.272;
  g.panel(p(a,.412),p(b,.412),p(b,.57),p(a,.57),0xb87d56,j%2?0xf5d69f:0xffe1a4);
  g.panel(p(a,.57),p(b,.57),off(p(b,.57),0,0,-.189),off(p(a,.57),0,0,-.189),0xf2c581,0xbb875e);
 }
 for(let sign of [-1,1]){
  g.box(door+sign*.483,y+.659,front+.117,.146,1.346,.219,0xefb978);
  g.box(door,y+.556+sign*.313,front+.201,.808,.087,.066,tint(shutter,.73));
 }
 g.ball(door+.263,y+.681,front+.238,.059,.062,.058,0xffc761,8,5);
 function shutterWindow(px,py,pz,s,top=false){
  v.box(px,py,pz,.742*s,1.068*s,.143,0x754738);
  v.box(px,py,pz+.076,.638*s,.911*s,.081,A.level===5?0xffc65b:0x3a6571);
  v.box(px,py,pz+.133,.051*s,.954*s,.059,0xf9dba4);
  for(const a of [-1,1]){
   v.box(px,py+a*.161*s,pz+.149,.686*s,.043,.051,0xffe1aa);
   if(!top){
    v.box(px+a*.527*s,py,pz+.072,.271*s,1.062*s,.11,shutter);
    for(let i=0;i<5;i++)v.box(px+a*.527*s,py+(i-2)*.175*s,pz+.138,.249*s,.056,.026,tint(shutter,1.174));
   }
  }
  v.box(px,py-.534*s,pz+.186,.873*s,.112,.331,0xf8bc7f);
  if(!top){
   v.box(px,py-.482*s,pz+.297,.81*s,.206,.226,0xa75035);
   garland(v,[px-.412*s,py-.374*s,pz+.399],[px+.412*s,py-.374*s,pz+.399],0xff675c,9,py*12);
  }
 }
 for(let s of [-1,1])shutterWindow(x+s*1.133,y+1.332,front+.103,.878);
 shutterWindow(x,y+h+.223,front+.161,.822,true);
 // Three exposed rafter tails on each side, carried by paired brackets.
 for(let j=0;j<5;j++)for(let s of [-1,1]){
  const x1=x+s*(w+.129),z1=z+(j-2)*.714;
  g.tube([x1-.251*s,y+2.092,z1],[x1,y+2.536,z1],.061,.076,0x865033,5);
 }
 // Rooted just above the shutter. The main stem hugs the masonry,
 // then runs along the pitch of the eave. Leaves meet the stem in pairs.
 const ivy=t=>[x-w+.161+t*.985,y+h-.241+t*1.092+.087*sin(5*t),front+.074+.014*sin(8*t)];
 for(let i=1;i<=14;i++){
  const a=ivy((i-1)/14),b=ivy(i/14);
  v.tube(a,b,.021,.017,0x53703a,5);
  for(const sign of [-1,1]){
   const f=sign*(.056+.028*sin(5.123*i)),p=off(b,f,-.44*f,.021);
   v.ball(...p,.083,.06,.044,i%3?0x71994a:0x98b257,7,4);
  }
  if(i===4||i===8||i===12){
   const end=off(b,.094,-(.248+.11*sin(i)),.011);
   v.tube(b,end,.013,.011,0x608245,4);
   for(let k=0;k<5;k++){
    const p=off(at(b,end,k/5),k%2?.037:-.021,.011,.025);
    v.ball(...p,.054-.004*k,.053,.045,k%2?0xaa7ddd:0xdfbaff,6,4);
   }
  }
 }
 for(let i=0;i<5;i++){
  const z1=front+.352+.365*i,h1=y-.073-i*.095;
  g.box(door+.085*i,h1-.202,z1,1.294+.127*i,.402,.431,0xc0926f);
  g.box(door+.085*i,h1,z1,1.314+.125*i,.044,.448,0xf9daa1);
 }
 for(let s of [-1,1]){
  pot(v,door+.997*s,.058,front+.874,.812,.432+s);
  if(A.level===5)lantern(v,glow,door+s*.621,y+1.368,front+.518,.613);
 }
}

function hive(g,x,y,z,k,col,roofColor){
 const plank=(a,b,c,w,h,d,color)=>g.box(x+a*k,y+b*k,z+c*k,w*k,h*k,d*k,color);
 for(let s of [-1,1])plank(.36*s,.141,0,.098,.281,.76,0x7f5438);
 plank(0,.231,.084,1.056,.094,.981,0xb97541);
 for(let j=0;j<3;j++){
  plank(0,.373+j*.233,0,.896,.219,.738,j%2?0xffd87f:col);
  plank(0,.374+j*.233,.388,.325,.048,.043,0x845031);
 }
 plank(0,.304,.395,.602,.069,.096,0x4c3939);
 plank(0,.976,0,1.042,.085,.868,0xffe4a2);
 roof(g,x,y+1.068*k,z,.57*k,.488*k,.316*k,roofColor,true,true);
 for(let s of [-1,1]){
  g.tube([x+s*.572*k,y+1.104*k,z+.489*k],[x,y+1.419*k,z+.489*k],.048*k,.052*k,0xffdd9d,6);
  plank(.391*s,.609,.388,.081,.661,.072,0xc1773a);
 }
 plank(0,.229,.512,.638,.042,.221,0xfab960);
 tri(g,[x-.449*k,y+1.034*k,z+.401*k],[x+.449*k,y+1.034*k,z+.401*k],[x,y+1.327*k,z+.401*k],0xfcbb4f,0xe99e3c,0xffda71);
}
function farmyard(A){
 const g=A.group('低矮的石墙与养蜂人家'),plants=A.group('丝柏与迷迭香'),shade=A.group('墙脚和篱笆的树荫',true),r=random(443);
 for(let s of [-1,1]){
  for(let i=0;i<5;i++){
   const x=s*(3.524+i*.61),z=-7.747-.83*cos(i*1.83);
   cypress(plants,x,hill(x,z)-.076,z,3.078+r()*2.355,r()*7,i%2?olive:cedar);
   shrub(plants,x-.203,.378,z+.88,1.093,i+s,herb,6);
  }
  for(let i=0;i<6;i++){
   const x=s*(5.305+.298*cos(i*.41)),z=-3.648+1.554*i;
   shrub(plants,x,hill(x,z)+.089,z,.693+.38*r(),13+i*7,olive,4);
  }
 }
 for(let j=0;j<3;j++){
  const x=1.23+.988*j,z=-5.728+.428*cos(j*2.83);
  const y=hill(x,z)+.012;
  hive(g,x,y,z,j===1?1.202:.84,[0xf8a73e,0xf4b039,0xffdc74][j],[0xc55b41,0x509782,0xc45037][j]);
  shade.fade(x+.16,y+.114,z+.067,.834,.662,0x513440,.44,12);
 }
 for(let k=0;k<10;k++){
  const x=.77+.442*k,z=-6.317-.068*k,y=hill(x,z);
  if(k%2===0)g.box(x,y+.573,z,.12,1.295,.135,0xd79752);
  if(k<9)for(let s of [-1,1]){
   const p=[x,y+.612+s*.237,z],q=[x+.442,hill(x+.442,z-.068)+.612+s*.237,z-.068];
   g.tube(p,q,.065,.063,0xd79460,5);
  }
 }
 for(let i=-11;i<=11;i++){
  const x=(i+.41)*.41,z=-4.431-.13*cos(i*.574);
  if(x>-1.631&&x<.51)continue;
  const y=hill(x,z);
  for(let j=0;j<3;j++){
   const c=[0xc18964,0xdfb881,0xf4d6a3][floor(3*r())];
   const px=x+(j%2)*.135;
   g.box(px,y+.089+j*.165,z,.384+.017*r(),.15,.343,c,.02+.059*sin(i*7));
   if(j===2)g.box(px,y+.498,z,.421,.055,.362,0xf9d798);
  }
  if(i%2===0)shrub(plants,x,y+.439,z-.186,.338,r()*4,herb,3);
 }
 // A low timber gate to the lane, with paired rails and splayed braces.
 for(let x of [-1.792,.704]){
  g.box(x,.597,-4.481,.194,1.267,.207,0xb67a4e);
  g.box(x,1.252,-4.481,.239,.096,.251,0xffcc86);
 }
 // All bees fly behind the top row. Their response to a move opens into
 // slightly larger loops over the apiary rather than circling the tokens.
 const bees=A.group('蜂箱前的蜜蜂',false,(n,t,s)=>{
  const e=response(s),a=sin(t*1.441);
  n.setPosition(2.121+.31*a,1.156+.131*cos(2.692*t)+.304*sin(e*PI),-5.227+.294*cos(t*1.049));
  n.setRotationFromEuler(8*cos(t*2.057),t*31,6*sin(t*4.31));
  n.setScale(1+.172*e,1,1+.172*e);
 });
 for(let j=0;j<6;j++){
  const a=j*2.399,p=[.863*cos(a),.35*cos(9.37*j),.567*sin(a)];
  bees.ball(...p,.09,.069,.063,0xffbd32,7,4);
  bees.ball(...off(p,.067,0,0),.044,.062,.052,0x59363a,7,4);
  bees.ball(...off(p,-.027,0,0),.018,.072,.069,0x6a3b39,6,4);
  for(const s of [-1,1])bees.ball(...off(p,-.008,.061,s*.046),.042,.037,.063,0xfffbd7,6,3);
 }
}
function bouquet(g,x,y,z,s,phase){
 for(let j=0;j<9;j++){
  const a=phase+j*2.37,w=.59+rnd(j,phase)*.294;
  const p=[x+s*.131*sin(a),y,z+s*.117*cos(a)],q=[x+s*.254*sin(a),y+w*s,z+.213*s*cos(a)];
  g.tube(p,q,.016*s,.011*s,0x608547,4);
  g.ball(...q,.068*s,.162*s,.069*s,j%3?0x8f72ce:0xcb96e5,6,4);
 }
 g.turned(x,y,z,[[.06*s,.304*s,0xd59045],[.094*s,.328*s,0xffd079],[.059*s,.383*s,0xa76530]],8);
 function rnd(j,p){return noise(j+p,71)}
}
function basket(g,x,y,z,scale,herbs=false){
 const s=scale;
 g.turned(x,y,z,[[.38,0,0x88552f],[.479,.084,0xa06638],[.55,.28,0xe09751],[.576,.305,0xd17b36],[.592,.372,0xffc470],[.528,.392,0xedb367],[.489,.301,0x7c4a37],[0,.189,0x80522e]].map(([a,b,c])=>[a*s,b*s,c,a*s*.758]),18);
 for(let j=0;j<10;j++){
  const arc=a=>[x+.529*s*cos(a),y+s*(.335+.634*sin(a)),z];
  g.tube(arc(j*PI/10),arc((j+1)*PI/10),.047*s,.047*s,0xd7914a,6);
 }
 for(let j=0;j<3;j++){
  const a=x+.251*s*(j-1),b=z+.096*s*cos(4*j);
  if(herbs)shrub(g,a,y+.355*s,b,.301*s,j,herb,4);
  else bouquet(g,a,y+.212*s,b,.71*s,j);
 }
}
function kettle(g,x,y,z,k){
 const p=[x,y,z],scale=(a,b,c)=>off(p,a*k,b*k,c*k);
 g.turned(...p,[[.297,0,0x2d6469],[.322,.052,0x4d9892],[.306,.116,0x78c4a4],[.287,.446,0x4fa687],[.3,.464,0xb3d17c],[.29,.487,0xa1d28a],[.241,.496,0x2d716e],[.211,.404,0x28626b],[0,.403,0x458995]].map(([a,b,c])=>[a*k,b*k,c]),16);
 g.tube(scale(.224,.142,0),scale(.813,.657,.06),.08*k,.045*k,0x6eac82);
 g.tube(scale(.759,.611,.057),scale(.882,.724,.061),.046*k,.124*k,0xd4a059);
 g.ball(...scale(.876,.733,.064),.109*k,.055*k,.108*k,0xffdb8c,8,4);
 for(let i=0;i<9;i++){
  const arm=t=>scale(-.249-.29*sin(t),.262+.241*cos(t),.016);
  g.tube(arm(PI*i/9),arm(PI*(i+1)/9),.041*k,.041*k,0x4b8574);
 }
}
function wagon(g,x,y,z){
 g.box(x,y+.456,z,1.756,.141,.908,0x9d653f);
 for(let side of [-1,1]){
  g.box(x+.784*side,y+.642,z,.102,.35,.908,0xe4a96b);
  g.box(x,y+.673,z+.403*side,1.667,.251,.077,0xb9703f);
  const centre=[x-.112,y+.362,z+.536*side];
  g.ball(...centre,.095,.095,.129,0x734536,9,5);
  for(let j=0;j<12;j++){
   const rim=a=>off(centre,.347*cos(a),.348*sin(a),0);
   const p=rim(T*j/12);g.tube(centre,p,.027,.027,0x754735,5);
   g.tube(p,rim(T*(j+1)/12),.053,.051,0x995935,6);
  }
  g.tube([x+.546,y+.451,z+.356*side],[x+1.652,y+.132,z+.266*side],.055,.041,0xd5984e,6);
 }
 for(let j=0;j<5;j++)bouquet(g,x-.591+.308*j,y+.5,z+.071*sin(j*2),.976,1.312*j);
}
function harvest(A,glow){
 const g=A.group('矮篱旁的农具'),L=A.level;
 const y=(x,z)=>hill(x,z)+.02;
 if(L===1){
  basket(g,-.564,y(-.564,5.31),5.31,1.161);
  g.turned(.373,y(.373,4.846),4.846,[[0,.02,0xb57832],[.564,.044,0xf5cb69],[.574,.13,0xe5a740],[.464,.092,0xffd46c],[.316,.086,0xf5c052],[.308,.227,0xa54458],[.267,.261,0xe4605c],[.235,.367,0xffdb80],[0,.379,0xffe5a1]],19);
 }else if(L===2){
  kettle(g,-.458,y(-.458,4.726),4.726,1.184);
  basket(g,1.056,y(1.056,4.883),4.883,.765,true);
  // Line-dried cloths lift gently at the bottom in the same prevailing wind.
  const wash=A.group('晾着的围裙',false,(n,t,s)=>{
   n.setPosition(.778,2.633,-6.713);n.setRotationFromEuler(5+5*cos(1.74*t)+5*response(s),0,0);
  });
  cord(g,[.754,2.661,-6.713],[3.894,2.906,-6.686],.312,.019,0xb28064);
  g.tube([3.894,.068,-6.686],[3.894,3.026,-6.686],.053,.051,0x91644a);
  for(let j=0;j<4;j++)wash.patch(9,5,(u,v)=>{
   const x=.15+.735*j+u*.576,t=x/3.14;
   return [x,.031+t*.243-1.248*t*(1-t)-v*(.724-.137*(j%2))-.051*sin(3*u),.123*v+.068*sin(u*11+j+v),tint([0xffead7,0x79bba5,0xffdf8c,0xe88b86][j],.9+.102*sin(u*11+j+v))];
  });
 }else if(L===3){
  hive(g,-.783,y(-.783,6.178),6.178,1.132,0xffb330,0xd27040);
  for(let j=0;j<3;j++){
   const x=.302+.437*j,z=5.73+.218*(j%2);
   g.turned(x,y(x,z),z,[[.172,0,0xb76513],[.182,.053,0xffb838],[.168,.319,0xea8c10],[.123,.369,0xffea86],[.151,.373,0x704130],[.142,.446,0xffcb6c],[0,.449,0xf4c555]],12);
  }
  hive(g,3.647,.197,-4.479,.799,0xf1b344,0x4e9770);
 }else if(L===4){
  wagon(g,-.574,y(-.574,5.927),5.927);
  for(let j=0;j<3;j++)bouquet(g,1.283+j*.215,.053,-4.246,.789,j+.166);
 }else{
  basket(g,.393,y(.393,5.328),5.328,.913);
  for(let s of [-1,1]){
   for(let i=0;i<5;i++){
    const x=s*(.87+.612*i),z=4.328+.311*i,m=.92+.128*sin(i);
    const base=y(x,z);
    g.tube([x,base,z],[x,base+.483*m,z],.04,.033,0x825241,6);
    lantern(g,glow,x,base+.671*m,z,.823);
    glow.fade(x,base+.08,z,.561,.412,0xffc14b,.426);
   }
   for(let i=0;i<3;i++){
    const x=s*(.804+.981*i)+(s<0?-.697:.064),z=-4.342-.098*i;
    lantern(g,glow,x,.832,z,.792);
   }
   lantern(g,glow,s<0?-1.793:.704,1.573,-4.481,.933);
  }
 }
}
// Dry-stone edging and small flowers soften the seam between the tended
// beds and open ground. Shadows conform to the local contour of the hill.
function hedges(A){
 const g=A.group('田角的香草与野雏菊'),shade=A.group('农舍与花篮的软影',true),r=random(9227);
 const dark=(x,z,w,d,a)=>{
  shade.patch(16,4,(u,v)=>{
   const X=x+w*v*cos(T*u),Z=z+d*v*sin(T*u);
   return [X,hill(X,Z)+.039,Z,tint(0x45283c,1,a*(1-v*v)**2)];
  });
 };
 dark(-.67,-5.476,3.383,1.82,.55);
 dark(2.363,-5.23,1.689,1.701,.55);
 dark(-.329,4.893,1.19,.678,.46);
 dark(.644,4.758,.849,.532,.41);
 for(let i=0;i<6;i++){
  const x=1.23+.468*i,z=-7.379+.267*sin(i*2.31);
  shrub(g,x,hill(x,z),z,.656+r()*.288,i+1.341,olive,3);
 }
 for(let s of [-1,1]){
  dark(2.438*s,4.672,1.12,.972,.42);
  for(let j=0;j<5;j++){
   const x=s*(1.634+.245*j),z=4.239+.044*cos(j*1.492);
   shrub(g,x,hill(x,z),z,.246+.073*r(),r()*8,herb,2);
  }
 }
 for(let j=0;j<90;j++){
  const s=j%2?1:-1,z=j<49?4.265+1.574*r():-4.019-.122*r();
  const x=s*(1.275+2.13*r()),y=hill(x,z)+.049;
  const p=[x,y,z],k=.089+.055*r();
  for(let i=0;i<4;i++){
   const a=i*2.41+j;
   tri(g,polar(p,.046,a+1.43),polar(p,.05,a-1.39),polar(p,k,a,k,.035+.77*k),0x569153,0x3e7864,0xbdc760);
  }
  if(j%7===0)bunch(g,off(p,.014,k,.021),.076,j%3?0xffe2a0:0xf88158,j);
 }
 for(let i=0;i<4;i++){
  const x=-.594+.284*(i%3),z=-3.99+.149*sin(i*5.201);
  g.ball(x,hill(x,z)+.065,z,.17,.059,.109,0xeac397,8,4);
 }
}
function visitor(A){
 // The butterfly stays in the flower margin. Its wings hinge at the
 // thorax, and both motions use the same path so their roots stay joined.
 const path=(n,t,s)=>{
  const up=sin(PI*response(s)),side=s.lastCell>0?(s.lastCell%7-3)*.046:0;
  n.setPosition(-.97+.893*sin(t*.66)+side*up,.724+.113*cos(2.814*t)+.34*up,4.174+.238*cos(t*.829));
 };
 const body=A.group('飞过的粉蝶',false,path);
 body.ball(0,0,0,.021,.021,.126,0x69443c,6,4);
 for(const side of [-1,1]){
  const w=A.group('蝶翼',false,(n,t,s)=>{
   path(n,t,s);n.setRotationFromEuler(0,0,side*(31+26*sin(t*12.729)));
  });
  w.patch(12,4,(u,v)=>{
   const a=u*T;
   return [side*(.104+.101*cos(a)*v-.031*sin(a)*v),v*.023,.146*sin(a)*v,tint(v<.77?0xffe676:0xf18338,1+.08*sin(a))];
  });
 }
}
W.locations.lavender=function(stage){
 const A=scene(stage,111),L=A.level,fog=L===5?0xffc396:0xc1dfe5;
 backcountry(A,fog,true);neighbours(A,false);hillside(A);lavenderRows(A);
 const glow=A.group('花间灯晕',true);
 lintelGarden(A,glow);farmyard(A);harvest(A,glow);hedges(A);visitor(A);
 // Warm reflected light at sunset. Windows and lanterns are left luminous.
 if(L===5)for(const g of A.parts)if(!g.transparent&&!/百叶窗|积云|农具/.test(g.name)){
  for(let i=0;i<g.colors.length;i+=4){
   const k=clip(.18+.088*cos(.39*g.positions[i/4*3]));
   g.colors[i]*=.913-.19*k;
   g.colors[i+1]*=.924-.641*k;
   g.colors[i+2]=min(1,g.colors[i+2]*.921+.249*k);
  }
 }
 return A.finish(L===5?0x737da8:0x5eace1,fog,[7,-8,11,-6,6][L-1],15.412,18.924,-4.661);
};
})(window.WindSpace);
