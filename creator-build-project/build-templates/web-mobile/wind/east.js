/* Twenty-four stops, modelled at one metre per playable interval.
   Direct light, bounce, wet edges and aerial perspective are baked into
   the meshes. Nothing here owns a camera, texture, clock or input target. */
(function (W) {
'use strict';
const {Shape, random, clip, smooth, mix, tint, noise}=W;
const {sin,cos,abs,PI,max,min,sqrt,floor,exp,hypot}=Math, TAU=2*PI;
W.locations ||= {};
const rgba=(c,a)=>tint(c,1,a);
const q=(x,o=0)=>x-floor(x)+o;
const pt=(x,y,z,r,a,d=r)=>[x+r*cos(a),y,z+d*sin(a)];
const add=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z];
const lerp=(p,r,k)=>p.map((a,i)=>a+(r[i]-a)*k);
function atelier(st,seed){
 const level=clip(Math.floor(+st?.ordinal||1),1,8),r=random(seed+level*41357),parts=[],cells=[];
 function group(name,transparent=false,animate){
  const g=new Shape();g.name=name;
  if(transparent)g.transparent=true;
  if(animate)g.animate=animate;
  parts.push(g);return g;
 }
 function field(fn){
  for(let i=0;i<49;i++){
   const a=i%7-3,b=floor(i/7)-3;
   cells.push(fn(a,b,i));
  }
 }
 function done(sky,fog,yaw){
  return {parts:parts.filter(g=>g.indices.length),cells,sky,fog,yaw}
 }
 return {group,r,level,field,done};
}
const beat=s=>clip(s?.pulse||0);
// A bevelled, irregular closed contour. Each successive course can taper,
// shift its centre and receive a different amount of reflected light.
function ledge(g,x,y,z,w,d,rows,n,seed,round=1,wobble=.12,rot=0){
 const ca=cos(rot),sa=sin(rot);
 const bend=u=>Math.sign(u)*abs(u)**round;
 g.patch(n,rows.length-1,(u,v,i,j)=>{
  const [radius,h,c,dx=0,dz=0]=rows[j];
  const a=u*TAU,b=radius*(1+wobble*(.59*sin(a*3+seed)+.29*cos(a*5-seed)+.24*sin(a*7+.6*seed)));
  const U=b*bend(cos(a))*w,V=b*bend(sin(a))*d;
  const k=radius?1-.092*cos(a-.4)-.036*sin(a*3+seed):1;
  return [x+dx+ca*U+sa*V,y+h,z+dz+ca*V-sa*U,tint(c,k)];
 });
}
function boulder(g,x,y,z,w,h,d,c,seed=0,moss=null,n=9){
 const lo=mix(0x24283c,c,.49),mid=mix(lo,c,.65),top=moss||mix(c,0xf4ebe0,.135);
 ledge(g,x,y,z,w,d,[
  [.72,-h*.37,lo],[1,0,mid],[.97,h*.34,c],[.71,h*.82,top,.12*w,-.04*d],[.28,h,top,.17*w,-.1*d],[0,h*1.02,top,.17*w,-.1*d]
 ],n,seed,.86,.19,seed*.38);
}
function cable(g,p,b,sag,r,c,n=12){
 let last=p;
 for(let j=1;j<=n;j++){const u=j/n,a=lerp(p,b,u);a[1]-=sag*4*u*(1-u);g.tube(last,a,r,r,c,4);last=a}
}
function arc(g,p,w,h,r,theta,c,n=22){
 let last;
 for(let i=0;i<=n;i++){
  const a=i*TAU/n,k=cos(a)*w,P=add(p,k*cos(theta),h*sin(a),k*sin(theta));
  if(i)g.tube(last,P,r,r,c,5);last=P;
 }
}
// Folded leaves with a lighter midrib and a tapered tip.
function frond(g,x,y,z,a,l,w,h,c,roll=0,steps=5){
 const A=cos(a),B=sin(a);
 g.patch(2,steps,(u,t)=>{
  const s=sin(t*PI),v=(u*2-1)*w*s**.66,k=l*t;
  const light=.61+.43*t+(u===.5?.16:u===0?.06:-.02);
  return [x+k*A-v*B,y+t*h+l*.175*s+(u===.5?w*.37*s:roll*v),z+k*B+v*A,tint(c,light)];
 });
}
function tuft(g,p,k,c1,c2,seed=0,n=7){
 for(let j=0;j<n;j++){
  const b=noise(seed+j,5),a=j*2.39996+seed;
  frond(g,...p,a,k*(.38+.55*b),k*(.064+.046*b),k*(.8-.78*b),mix(c1,c2,b),.35*sin(a),3);
 }
}
function petals(g,p,s,c,n=5,angle=0){
 for(let i=0;i<n;i++){
  const t=TAU*i/n+angle;
  frond(g,...p,t,s,s*.355,s*(.2+.1*cos(t)),c,.27,3);
 }
 g.ball(...add(p,0,.23*s,0),s*.32,s*.31,s*.32,0xffbf46,6,3)
}
function ripple(g,x,y,z,rx,rz,start,length,w,c,n=18){
 g.patch(n,1,(u,v)=>{const a=start+length*u,d=sin(PI*u)*w*v;
  return [x+(rx+d)*cos(a),y,z+(rz+d)*sin(a),c]});
}
function halo(g,x,y,z,w,h,c,a=.32){
 // Stacked, radiating colour over curved shells. The inside and outside
 // faces fall off together, including when the visitor orbits the lamp.
 for(let j=0;j<3;j++){const u=(j+1)/3;
  g.ball(x,y,z,w*u,h*u,w*u,()=>rgba(c,a*(1-u*.72)**2*.47),10,5)}
}
function lintel(g,x,y,z,w,h,d,c,lip){
 g.box(x,y,z,w,h,d,c);
 g.box(x,y+.37*h,z,w*1.02,h*.23,d*1.06,lip);
}
function pennons(g,p,q,count,sag,colors){
 cable(g,p,q,sag,.013,0x92594f,14);
 const pos=t=>{let a=lerp(p,q,t);a[1]-=sag*4*t*(1-t);return a};
 for(let i=0;i<count;i++){
  const u=(i+.5)/count,b=pos(u-.33/count),c=pos(u+.33/count);
  const d=add(pos(u),.048,-.19-.12*(i%2),.127),e=add(lerp(b,c,.5),0,-.016,.037);
  g.panel(b,e,d,b,colors[i%colors.length]);g.panel(e,c,d,e,tint(colors[i%colors.length],.8));
 }
}
function veil(g,x,y,z,w,h,d,shade,sun,seed=0){
 g.patch(13,7,(u,v)=>{
  const a=u*TAU,b=(v-.5)*PI,t=cos(b),nx=cos(a)*t,nz=sin(a)*t,ny=sin(b);
  const l=clip(.47+.43*ny-.22*nx-.085*nz),warp=1+.044*sin(5*a+seed)*t;
  return [x+w*nx*warp,y+h*ny,z+d*nz*warp,mix(shade,sun,smooth(l))];
 });
}
function crown(g,x,y,z,w,h,d,shadow,mid,shine,seed){
 // A broad, scalloped canopy: irregular dark underside, a broken line
 // of light and little sprays reaching past the main silhouette.
 g.patch(15,8,(u,v,i,j)=>{
  const a=u*TAU,b=(v-.5)*PI;
  const n=.64*cos(a*5.0+seed+v*.71)+.41*sin(a*8.0-seed*1.07-1.89*v);
  const shift=cos(b)*(1+.171*n+.081*sin(a*3+v*5.8));
  const U=cos(a)*shift,V=sin(a)*shift,T=sin(b)+n*.24*cos(b);
  const sun=clip(.57*T-.23*U-.086*V+n*.124+.45);
  const c=sun>.657?mix(mid,shine,.32+1.93*(sun-.657)):mix(shadow,mid,.14+sun*1.265);
  return [x+w*U,y+h*T,z+d*V,c];
 });
 for(let i=0;i<6;i++){
  const a=i*1.04719+seed,f=noise(seed,i);
  const p=pt(x,y+h*(.28+f*.396),z,w*(.652+.24*f),a,d*.764);
  const ink=mix(mid,shine,clip((1-.49*cos(a))*f));
  frond(g,...p,a,w*(.18+.24*f),w*.112,h*(.11+.14*f),ink,.46,2);
  frond(g,...p,a+1.149,w*(.16+.11*f),w*.081,h*.158,ink,-.12,2);
 }
}
function pine(g,x,y,z,H,kA,kB,snow,seed){
 const tip=mix(kB,snow||0xe3d88c,snow?.55:.19);
 g.tube([x,y,z],[x+.028,y+H,z],H*.051,H*.008,0x443841,6);
 // Fir silhouettes have uneven branches and lit snow caps on one edge.
 // The pockets of deep shade between tiers are intentionally blue.
 for(let j=0;j<5;j++){
  const f=j/5,w=H*(.224-.145*f),b=H*(.16+.163*j),c=mix(kA,kB,.2+.65*f),s=seed+j*.919;
  g.patch(13,5,(u,v,i,t)=>{
   const a=u*TAU+s,h=cos(5*a+seed)+.45*sin(7*a-.22*j),k=clip(.4-.45*cos(a)-.28*sin(a)+.18*h);
   const length=[.12,1,.91,.51,.27,0][t]*(1+.182*h)*w;
   const dy=H*[.03,0,.047,.116,.178,.253][t]+(t===1?-.033:t===2?-.017:0)*H*h;
   const low=mix(kA,c,.87*k),bright=snow?mix(kB,snow,.68+.24*k):mix(c,tip,.34+.56*k);
   const col=t<2?low:t===2?mix(low,bright,.17*k):t===3?mix(low,bright,.85*k):bright;
   return [x+length*cos(a),y+b+dy,z+.91*length*sin(a),col];
  });
 }
}
// Ridge profiles extend well outside the forward frustum. Snowlines are
// cut separately for every shoulder rather than painted on a distant plane.
function crag(g,x,y,z,w,H,d,base,face,cap,seed,n=14){
 g.patch(n,7,(u,v,i,j)=>{
  const a=TAU*u,b=sin(3*a+seed)+.61*sin(5*a-seed*.28),nick=.11*b+.037*cos(7*a+2*seed);
  const fs=[0,.21,.42,.62,.65,.82,.94,1],ws=[1.1,.98,.73,.47,.45,.26,.113,.0];
  const f=fs[j]+(j>0&&j<7?nick*(j===3||j===4?.72:.43):0),s=ws[j]*(1+.14*b);
  const k=clip(.49-.38*cos(a)-.057*sin(a)+.13*b),light=.24+.65*k;
  let c=mix(base,face,light*(.53+.47*f));
  if(j>=4&&cap)c=mix(face,cap,.39+.51*k);
  return [x+w*(s*cos(a)+.26*f*sin(seed)),y+H*f,z+d*s*sin(a),c];
 });
}
function distance(g,r,z,palette,H,snow){
 const [a,b,c]=palette;
 for(let i=-7;i<=7;i++){
  const s=r(),x=i*5+r()*2;
  crag(g,x,-3,z-r()*4,3.7+2.2*s,H*(.5+.67*r()),4.6,a,b,snow?c:null,r()*10);
 }
}
function moteGroup(A,name,n,w,z0,z1,c,amp,h=1.1){
 const r=A.r;
 for(let j=0;j<2;j++){
  const g=A.group(name,true,(node,t,s)=>{
   node.setPosition(sin(t*.41+j)*amp,amp*.52*cos(t*.72+3*j)+beat(s)*.085,amp*.71*sin(t*.29+1.3*j));
  });
  for(let k=0;k<n;k++){
   const x=(r()-.5)*w,y=r()*h,z=z0+r()*(z1-z0),size=.013+r()*.024;
   g.ball(x,y,z,size,size*1.34,size,rgba(c,.52+.48*r()),5,3)
  }
 }
}

// DAWN. The causeway breaks into seven hanging ribs of tufa. The path
// continues on both sides, out to the belfry and down into the cloud bank.
function cloudBell(A,x,y,z,s,phase){
 const g=A.group('晨钟与风笺',false,(n,t,state)=>{
  const p=beat(state),w=sin(t*2.52+phase)+p*1.42*cos(10*t+phase);
  n.setPosition(x,y,z);n.setRotationFromEuler(4*cos(t*1.53+phase),10*sin(t*.71),w*8);
 });
 const brass=0xffbe4c;
 g.tube([0,0,0],[0,-.28,0],.024,.02,0xa84d45,6);
 const R=[[.3,0,0x844037],[.3,.04,brass],[.236,.078,0xffda73],[.195,.227,0xcf7831],[.182,.309,brass],[.124,.383,0xffedaa],[.04,.4,0xb05e34],[.004,.44,brass]];
 g.turned(0,-.25-.434*s,0,R.map(([w,h,c])=>[w*s,h*s,c]),14);
 const b=-.25-.434*s;
 g.ball(0,b-.015,0,.083*s,.09*s,.083*s,0x7e3e36,9,4);
 g.tube([0,b,0],[.056,b-.28*s,.015],.018,.017,0xd85449,6);
 const c=phase%2?0xf45d57:0x39aeaa;
 g.patch(2,7,(u,v)=>[.056+s*((u-.5)*.16+.3*v*v),b-s*(.26+.52*v),.017+.065*sin(v*6.1+phase)+.034*u,jade(c,v,u)]);
 function jade(col,v,u){return v>.88||v>.23&&v<.31?0xffd784:tint(col,.86+.23*u)}
}
function windTree(g,x,y,z,h,seed=1,flower=false){
 const a=[x,y,z],b=add(a,h*.085,h*.47,h*.03),d=add(a,-h*.107,h*.79,h*.05);
 g.tube(a,b,h*.066,h*.044,0x806063,8);
 g.tube(b,d,h*.045,h*.025,0x915953,7);
 for(let j=0;j<5;j++){
  const angle=j*2.4+seed,w=h*(.31-.036*j),p=pt(x,y+h*(.56+j*.109),z,w,angle,w*.73),v=lerp(b,d,min(1,j*.36));
  g.tube(v,p,h*.034,h*.014,0x8e6052,6);
  crown(g,...p,h*.311,h*.171,h*.248,flower?0x914b76:0x194c62,flower?0xe77f87:0x458c73,flower?0xffd0a8:0xc7da76,seed+j);
  const c=add(p,-.126*h,.064*h,.078*h);
  crown(g,...c,h*.193,h*.109,h*.173,flower?0xb25072:0x265d5d,flower?0xf39d96:0x71b064,flower?0xffdfb2:0xd9e98b,j);
 }
}
function cloudRock(g,x,y,z,w,d,h,seed,c){
 ledge(g,x,y,z,w,d,[
  [0,-h,0x755986,.18*w,-.08*d],[.27,-h*.68,0x8c6792],[.63,-h*.54,0xb77586,-.1*w],[.91,-h*.25,0xda967f],[.975,-.17,0x905d7a],[1,-.07,0xc78973],[.986,0,c],[.74,0,tint(c,1.06)],[0,0,tint(c,.98)]
 ],12,seed,.94,.139,seed*.26);
}
function observatory(g,x,y,z,s){
 const gold=0xfeb557,pearl=0xffdcab,lapis=0x488492;
 const cone=(h,R,n)=>g.turned(x,y+h*s,z,R.map(([u,v,c])=>[s*u,s*v,c]),n,PI/8);
 cone(0,[[.897,0,0xa36a65],[.892,.108,pearl],[.799,.19,0xe3a477],[.771,.234,0xffdf9f],[0,.234,0xffefbc]],12);
 for(let j=0;j<8;j++){
  const a=TAU*(j+.5)/8,p=pt(x,y+.231*s,z,.618*s,a);
  g.turned(...p,[[.1*s,0,0xad574c],[.1*s,.103*s,gold],[.067*s,.14*s,pearl],[.06*s,1.05*s,0xe9ae8e],[.098*s,1.11*s,gold],[.11*s,1.16*s,pearl]],7);
 }
 cone(1.38,[[.78,0,0x8a4560],[.91,.08,gold],[1.04,.136,0xfce4b3],[1.03,.169,lapis],[.786,.27,0x477392],[.666,.472,0x619a9f],[.5,.698,0x4d8d97],[.23,.892,0x85d3bf],[.098,.945,gold],[.05,1.03,0xffe8ad]],16);
 for(let j=0;j<8;j++){
  const a=TAU*j/8;let p;
  for(const [radius,h] of [[1.032,1.56],[.79,1.662],[.68,1.85],[.51,2.08],[.236,2.28],[.09,2.34]]){
   let v=pt(x,y+h*s,z,radius*s,a);
   if(p)g.tube(p,v,s*.022,s*.022,0xffcb70,5);
   p=v;
  }
 }
 g.ball(x,y+2.46*s,z,.11*s,.13*s,.11*s,gold,9,5);
 g.tube([x,y+2.46*s,z],[x,y+2.89*s,z],s*.047,s*.003,0xffe994,6);
}
function dawnSail(A,x,y,z,size,phase){
 const g=A.group('曦光帆艇',false,(n,t,state)=>{
  n.setPosition(x+sin(.2*t+phase)*.78,y+.27*sin(t*.61+phase)+.08*beat(state),z+.39*cos(t*.29+phase));
  n.setRotationFromEuler(3*sin(t*.7+phase),8*sin(t*.4),3*cos(t*.58+phase));
 });
 const rose=phase>2?0xf97059:0x56bca9,ink=0x985455;
 const envelope=[[.12,.43],[.22,.64],[.42,.88],[.519,1.16],[.50,1.38],[.38,1.55],[.21,1.642],[0,1.69]];
 g.patch(48,envelope.length-1,(u,v,i,j)=>{
  const a=TAU*u,[w,h]=envelope[j],b=w*size*(.941+.059*abs(sin(a*6)));
  const co=j===0||j===5?0xec9a51:floor((i+.5)/4)%2?0xffecba:rose;
  return [b*cos(a),h*size,b*sin(a),tint(co,.87+.14*v-.17*cos(a))];
 });
 g.turned(0,0,0,[[.119*size,0,ink],[.152*size,.164*size,0xe38144],[.166*size,.183*size,0xffc652],[0,.19*size,ink]],8);
 for(let j=0;j<4;j++)g.tube(pt(0,size*.172,0,.136*size,j*PI/2),pt(0,size*.685,0,.241*size,j*PI/2),.011,.01,ink,4);
 g.ball(0,size*.302,0,size*.078,size*.102,size*.074,0xffec83,7,4);
}
W.locations.cloud=function(stage){
 const A=atelier(stage,25801),{level:L,r,group}=A;
 const plum=L===6,high=L>=7,cool=L===4||plum,side=L%2?1:-1;
 const sky=plum?0x343573:high?0x4498c7:0x5a76bc,fog=plum?0xeb8069:high?0xeab597:0xdc8c75;
 const cloudLo=plum?0x3b356d:cool?0x5b5292:0x65659e,cloudHi=plum?0xff9774:high?0xffe2ac:0xffceb2;
 const skyline=group('曙色天柱群');
 distance(skyline,r,-43,[0x615286,0x9976a7,0xf1a988],10,true);
 distance(skyline,r,-32,[0x4c4b84,0x825b8b,0xcb7e86],8.51,true);
 for(let i=0;i<15;i++){
  const x=(i%2?1:-1)*(3+r()*13),z=-9-r()*19,h=4.3+r()*6.1;
  crag(skyline,x,-4,z,1.66+r()*1.829,h,2.12,0x433b75,0xa76279,0xf0a075,r()*TAU,14);
  if(i%2===0)crag(skyline,x-1,-4,z+1.8,1.968,h*.72,1.629,0x303d73,0x645781,null,i,12);
 }
 const X=side*(high?2.47:3.59),Y=plum?2.94:high?6.012:4.84;
 skyline.ball(X,Y,-29,2.117,2.117,2.117,(nx,ny)=>mix(0xff6846,0xffffbe,.5+.5*ny),24,12);
 const skyGlow=group('日晕',true);
 halo(skyGlow,X,Y,-29,6.3,6.3,0xffc076,.28);
 // The undulating lower deck of condensed vapour stays below the
 // travelling banks even during their largest displacements.
 skyline.patch(60,49,(u,v)=>{
  const x=(u-.5)*63,z=-37+54*v;
  const a=.46*sin(.81*x+.16*z)+.28*cos(.43*z+sin(.74*x))+.261*sin(.64*z+.63*x);
  const c=mix(cloudLo,0xb886a6,.41+.24*a);
  return [x,-3.76+a*.66,z,mix(c,0x9d729d,.43*smooth((-z-7)/22))];
 });
 for(let layer=0;layer<3;layer++){
  const cloud=group(['下层云涌','游云','晨雾'][layer],false,(n,t,s)=>{
   n.setPosition((1+layer*.21)*sin(.114*t+layer*1.7),.112*cos(t*.29+layer)+beat(s)*.047,.16*sin(.23*t+layer));
  });
  const far=layer===2;
  // An actual volume below the causeway, with a second, travelling layer
  // of rounded sunlit crests. The cliff undersides remain visible on entry.
  for(let i=0;i<(far?32:49);i++){
   const x=(r()-.5)*(far?45:25),z=far?-11-r()*23:-13+(i%8)*3.1+r()*1.34;
   const h=far?1.68+r()*1.61:layer===1?.64+r()*.63:1.38+r()*.9;
   const base=far?-2.21+r()*1.698:layer===0?-3.47:-2.071+r()*.429;
   const w=h*(1.51+r()*.764);
   // Allow for both lobes and their full drift before raising the distant bank.
   const reach=-z-1.014*w-.16;
   const y=far?min(base,-.73+4.12*smooth((reach-11.86)/5.26)-h):base;
   const light=mix(cloudLo,cloudHi,layer===0?.704:.899+.091*cos(2.16*i));
   veil(cloud,x,y,z,w,h,w*.9,mix(cloudLo,cloudHi,layer*.028),light,i);
   if(layer>0)veil(cloud,x+.52*w,y+.166*h,z+.42*w,.72*w,h*.753,.56*w,mix(cloudLo,cloudHi,.092),mix(light,cloudHi,.47),i+2)
  }
 }
 const cause=group('白石天路与金线');
 const low=cool?0x624569:0x685170,top=plum?0xc58e81:high?0xf2cb8b:0xe3ae80;
 // The limestone is continuous across several receivers at a time. Shared
 // perimeter points keep even the narrowest joints closed above the cloud sea.
 const height=(x,z)=>.035*sin(.87*x+.41*L)+.042*cos(.74*z+.5*L);
 const stone=(x,z,warm)=>{
  const patina=.082+.26*smooth((abs(x)-1)/2)+.052*cos(z*.95+L);
  const rock=mix(mix(top,0xf9cc93,warm),0x6da69b,patina);
  return tint(rock,1.016-.012*x+.014*cos(1.9*z)+.019*sin(2*x+.67*z));
 };
 const span=(x,z)=>{
  const row=z<-1?0:z<1?1:2;
  // Wide, staggered courses narrow at the run of cedar treads.
  const cuts=L===3?[-1.5,-.5,.5,1.5]:[[-1.5,1.5],[-2.5,.5],[-.5,2.5]][row];
  return row*10+cuts.filter(v=>x>v).length;
 };
 // Broader rock shoulders feed the two flower gardens and the bridge.
 // Every adjoining top and side sample uses this same continuous contour.
 const lobe=(p,c,w)=>1-smooth(abs(p-c)/w);
 function rim(x,z){
  const outX=abs(x)===3.5,outZ=abs(z)===3.5;
  const dx=outX?Math.sign(x)*(.232+.081*cos(2*z+x)+.25*lobe(z,-1.91+x*.22,1.58)+.34*lobe(z,1.7-x*.31,1.42)):
   (L===3&&abs(x)<2?.012:.091)*sin(1.37*x+2.43*z+.6*L);
  const lip=z<0?.141+.63*lobe(x,-2.39,1.47)+.52*lobe(x,2.18,1.52):
   .196+.58*lobe(x,-2.97,1.43)+.52*lobe(x,2.94,1.31);
  const dz=outZ?Math.sign(z)*(lip+.054*sin(2*x-z)+.042*cos(4*x)):
   .083*cos(.93*z-2.51*x+.49*L);
  return [x+dx,height(x,z),z+dz];
 }
 A.field((a,b,i)=>{
  const x=a+.013*sin(3*b+i),z=b+.012*cos(a*4.4),y=height(a,b);
  const waist=.493+.037*r(),seed=i*4.3;
  const c=tint(stone(x,z,.188*r()),.985+.03*r());
  const bridge=L===3&&abs(a)===1;
  const depth=bridge?.29:.914+1.27*r();
  // Individual hanging piers still silhouette against the lower vapour.
  ledge(cause,x,y,z,waist,waist,[
   [0,-depth,low,.074,-.03],[.52,-depth*.63,0x8c6485,.14,.071],
   [.87,-.205,0xb37c79],[1,-.124,0xe4a27e],[.99,-.082,c],[0,-.082,c]
  ],12,seed,.57,.068,.035*sin(i));
  const center=[x,y,z],course=span(a,b);
  for(const [dx,dz] of [[0,-1],[1,0],[0,1],[-1,0]]){
   const outer=abs(a+dx)>3||abs(b+dz)>3;
   const cut=outer||course!==span(a+dx,b+dz);
   cause.patch(2,4,(u,v,k,j)=>{
    const sx=a+.5*dx-(u-.5)*dz,sz=b+.5*dz+(u-.5)*dx;
    const p=rim(sx,sz),h=p[1],base=stone(sx,sz,.1);
    const edge=abs(sx)===3.5||abs(sz)===3.5,t=[0,.72,.939,.972,1][j];
    const P=lerp(center,p,t);
    if(j<2)P[1]=y;
    let tone=mix(c,base,t);
    if((cut||edge)&&j===3)tone=mix(base,0xffebbb,edge?.125+.2*smooth(sin(2.17*sx+1.85*sz)):.14);
    if((cut||edge)&&j===4){
     P[1]=h-(edge?.04:k===1?.009:0);
     tone=mix(base,edge?0xe2a168:0x87677a,edge?.31:.28);
    }
    return [...P,tone];
   });
   if(outer){
    // Return the pale upper stratum into the shadow of the hanging piers.
    cause.patch(2,4,(u,v,k,j)=>{
     const sx=a+.5*dx-(u-.5)*dz,sz=b+.5*dz+(u-.5)*dx,p=rim(sx,sz);
     const k0=[0,.026,.118,.55,1][j],drift=sin(2*sx+1.63*sz);
     const base=stone(sx,sz,.1);
     return [p[0]+(.86*sx-p[0])*k0,p[1]-[.04,.097,.186,.368,.671][j]+.103*k0*drift,p[2]+(.86*sz-p[2])*k0,
      [mix(base,0xe2a168,.31),mix(base,0xffd897,.16+.36*smooth(drift)),mix(base,0xab786a,.71),mix(low,0xc38773,.46+.16*drift),low][j]];
    });
   }
  }
  if(bridge){
   for(let j=-1;j<2;j++)cause.box(x,y+.006,z+j*.331,.954,.028,.319,j?0xc18b68:0xdd9a63,.008*cos(i));
  }else if(abs(a)===3&&(b+L)%2===0){
   const p=[x+.318*Math.sign(a),y+.009,z];
   ripple(cause,...p,.103,.139,-1.23,4.76,.025,mix(c,low,.39),13);
   cause.ball(...p,.051,.017,.048,(i%2)?0xffda81:0x6b9894,8,3);
  }else if(i%5===L%5){
   // Fine mineral veins, warm on one edge and cool in the crevice.
   const vein=z+(cos(i)<0?-1:1)*(.107+.087*abs(cos(i)));
   for(let j=0;j<2;j++){
    const t=mix(c,j?0x698780:0xfff8c7,j?.21:.41);
    cause.patch(8,1,(u,v)=>[x-.296+u*.605,y+.006,vein+.05*sin(3*u+i)+.013*(j+v)*sin(PI*u),t]);
   }
  }
  return [x,y+(bridge?.02:0),z]
 });
 const isles=group('浮岩和天台回廊'),flora=group('风拂花树');
 const jade=0x29646d,gold=0xf5a743,pearl=0xffd797;
 for(let j=0;j<10;j++){
  const x=(j%2?1:-1)*(4.96+r()*5.2),z=-4.3-r()*13,y=r()*2.2;
  cloudRock(isles,x,y,z,1.3,1,2.6+r()*3,j,0xb4b974);
  if(j%3===1)observatory(isles,x,y,z,.71);else windTree(flora,x,y,z,1.48,j,j%4===0);
 }
 const belfryX=L===2?-.754:L===4?.724:L===7?-1.2:0,Z=-6.93;
 cloudRock(isles,belfryX,.081,Z,3.11,1.764,3.4,7,0x91ae78);
 const shadow=group('风铃与树影',true);
 shadow.fade(belfryX+.203,.126,Z+.249,2.41,.741,0x344560,.61,23);
 // Sun-shaped floor dial set into the windswept grass. A matched pair
 // of small sky gardens continues behind the roofline.
 isles.turned(belfryX,.107,Z+.319,[[1.486,0,0x88575a,1.159],[1.458,.029,0xffbf6a,1.121],[1.356,.037,0xce8467,.998],[1.26,.043,0xffd48e,.942],[.4,.043,0xb77258,.284],[0,.043,0xf7bd65]],27);
 for(let k=0;k<12;k++){
  const a=k*PI/6,p=pt(belfryX,.158,Z+.319,.392,a,.281);
  const tip=pt(belfryX,.158,Z+.319,1.138,a,.891);
  isles.tube(p,tip,.049,.002,0xefbd75,4);
 }
 for(const k of [-1,1]){
  const X=3.07*k,Z1=-9.871+.483*k;
  cloudRock(isles,X,.327,Z1,1.814,1.232,2.164,k,0x729665);
  if(k===side)observatory(isles,X,.334,Z1,.845);
  else windTree(flora,X,.34,Z1,1.39,k,true);
  const pin=belfryX+2.317*k;
  shadow.fade(pin+.19,.114,Z+.31,.717,.625,0x243a45,.622,15);
  for(let i=0;i<7;i++){
   const p=[belfryX+k*(1.491+.196*i),.106,Z+.612-.063*i+.152*sin(i*5)];
   tuft(flora,p,.292+.246*r(),0x1b6262,0xd4c267,i,5);
   if(i%2===0)petals(flora,add(p,0,.184,0),.114,0xffdfaa,5,i);
  }
 }
 // Timber lap over the stone apron, with hanging side cords. The same
 // centreline keeps the rails attached on the three offset approaches.
 const walk=u=>[belfryX*u,.063+.084*sin(PI*u),-3.672-1.974*u];
 for(let j=0;j<9;j++){
  const [x,y,z]=walk(j/8),grain=.027*sin((j+L)*1.612);
  isles.box(x,y-.065,z,1.553+grain,.126,.228,0x9f5e45);
  isles.box(x,y+.006,z,1.492+grain,.025,.212,j%3?0xeaa373:0xd99a68);
  for(const d of [-1,1]){
   isles.box(x+d*.66,y+.026,z,.061,.018,.178,0xfac389);
   isles.ball(x+d*.598,y+.029,z,.028,.017,.03,0x895346,6,3);
  }
 }
 for(const d of [-1,1]){
  const upright=(t,h)=>[belfryX*t+.79*d,h,-3.672-1.974*t];
  const rail=t=>.556+.099*t-.19*4*t*(1-t);
  for(let m=0;m<2;m++)cable(isles,upright(0,rail(0)-.142*m),upright(1,rail(1)-.142*m),.19,.029-m*.01,m?0xc59059:0x9a5638,14);
  for(const t of [.25,.5,.75])isles.tube(upright(t,rail(t)),upright(t,walk(t)[1]-.113),.015,.02,0xffd694,5);
  for(const j of [0,1]){
   const [x,,z]=upright(j,0),y=rail(j);
   isles.turned(x,0,z,[[.097,-.13,0x5a3b4b],[.082,.09,jade],[.082,.132,gold],[.061,.151,0x86503e],[.065,y-.08,0x724530],[.093,y-.071,gold],[.093,y+.018,jade],[.099,y+.061,pearl],[0,y+.114,gold]],9);
  }
 }
 // Pools of soft moss grow over the outer stone lip only. Keep the
 // rows, glyphs and hit planes exactly where the level designer put them.
 for(const d of [-1,1]){
  for(const edge of [-1,1]){
   for(let i=0;i<13;i++){
    const x=d*(1.134+i*.168),p=rim(x,3.5*edge);
    const k=.063+.175*(.5+.5*sin(1.72*i+.75*L+edge))**2;
    const y=p[1]-.027,z=p[2]+edge*.034;
    const c=mix(0x42917d,0xc2ca65,.64+.31*cos(i*.811));
    flora.ball(x,y,z,.191,k*.39,k,c,9,4);
    if(i%3===0){
     const start=[x,y+.014,z];
     tuft(flora,start,.31+.31*k,0x347571,0xbfd572,i+edge,6);
     petals(flora,add(start,.037,.152,.035),.092+k*.168,i%2?0xffcf67:0xfffbe0,5,i);
    }
    if(i%4===1){
     const end=[x+.21*d,y-.421,z+edge*.256];
     cable(flora,[x,y,z],end,.102,.014,0x658465,6);
     for(let h=1;h<4;h++){
      const s=h*.248;
      flora.ball(x+.21*d*s,y-.421*s-.408*s*(1-s),z+edge*.256*s,.097,.044,.08,0x839e61,6,3);
     }
    }
   }
  }
 }
 const sx=L===5?2.31:L===7?1.23:1.71;
 if(L===8)observatory(isles,0,.106,Z-.22,1.47);
 else{
  for(const k of [-1,1]){
   let x=belfryX+sx*k;
   isles.turned(x,.1,Z,[[.314,0,low],[.32,.13,pearl],[.246,.18,gold],[.223,.283,jade],[.169,.308,pearl],[.141,2.07,0xe2ac88],[.157,2.12,gold],[.195,2.208,pearl],[.22,2.306,jade],[.14,2.37,pearl],[.019,2.6,gold]],9);
   for(let h of [.52,1.82,2.386])isles.ring(x,h,Z,.196,.064,gold,16);
   if(L===4||k===-side)windTree(flora,belfryX+2.28*k,.15,Z+.19,1.52+r()*.82,4+k,L!==4);
  }
  lintel(isles,belfryX,2.356,Z,2*sx+.57,.195,.224,jade,gold);
  for(const k of [-1,1]){
   const at=belfryX+k*sx;
   isles.tube([at,1.809,Z],[at-.56*k,2.347,Z],.081,.064,0x98734a,7);
   isles.ball(at,2.648,Z,.177,.209,.177,0xffba50,8,5);
   shadow.fade(at+.166,.098,Z+.29,.524,.411,0x415760,.55,12);
  }
  // Cantilever roof with a shallow arc and hammered seams.
  for(let j=-1;j<=1;j++){
   const span=sx+.452;
   isles.patch(26,3,(u,v)=>{
    const h=(u-.5)*2;
    return [belfryX+h*span,2.551+.224*h**6+.076*cos((v-.5)*PI)-.062*abs(j),Z+.194*(j+v-.5),j?0x37727c:0x529790];
   });
  }
 }
 if(L===2||L===6||L===8){
  pennons(isles,[belfryX-1.76,2.231,Z+.19],[belfryX+1.76,2.231,Z+.19],10,.38,[0xe55557,0xffbd62,0x2ea9aa]);
 }
 const count=L===5?5:L===3?2:L===8?3:1;
 for(let j=0;j<count;j++){
  const u=count>1?j/(count-1)-.5:0;
  const cx=belfryX+u*(count===5?3.69:1.66),cy=L===8?1.98:2.25;
  isles.tube([cx,cy+.1,Z],[cx,cy,Z+.769],.046,.037,0xb8894e,7);
  cloudBell(A,cx,cy,Z+.769,count===1?1.368:.892,u*6+L);
 }
 if(L===7||L===8){
  const ring=group('转动的日晷',false,(n,t,s)=>{n.setPosition(belfryX+2.15,1.69,Z-.215);n.setRotationFromEuler(-19,8*sin(.51*t),t*9)});
  arc(ring,[0,0,0],.901,.901,.053,0,gold,26);
  arc(ring,[0,0,0],.724,.724,.021,0,pearl,20);
  for(let j=0;j<8;j++)ring.tube([0,0,0],[.873*cos(j*.785398),.873*sin(j*.785398),0],.012,.031,gold,4);
  ring.ball(0,0,0,.164,.164,.164,0xffc953);
 }
 const near=group('云阶与垂花');
 for(let j=0;j<5;j++){
  const x=sin(j*.803)*.27+side*j*.16;
  const z=3.993+j*.824,y=-.142*j;
  ledge(near,x,y,z,1.009,.391,[[0,-1.24,low],[.76,-.52,low],[.97,-.12,0xc07b54],[1,-.034,0xfac176],[.937,0,top],[0,0,mix(top,0xffd692,.4)]],14,j,.492,.034,.065*cos(j));
  for(const k of [-1,1])near.box(x+.659*k,y+.004,z,.051,.011,.486,0xfbdd99);
 }
 for(const d of [-1,1]){
  const x=d*3.03;
  cloudRock(near,x,-.093,4.746,1.18,.899,2.08,1.5,0xa7c184);
  for(let i=0;i<8;i++){
   const p=[x+(r()-.5)*1.39,-.06,4.33+r()*.82];
   tuft(near,p,.395+.354*r(),0x377770,0xadce72,i+L);
   if(i%2===0)petals(near,add(p,0,.314,0),.17,i%4?0xffeee0:0xff8786,5,i);
  }
  for(let j=0;j<4;j++){
   const p=add(rim(d*3.5,-3+j*2),-d*.052,-.047,0);
   tuft(near,p,.292,0x588979,0xe9ce75,j,5);
   if(L===4||L===7)cable(near,p,add(p,d*.13,-.92,.82),.29,.039,0x518a6a,8);
  }
 }
 dawnSail(A,L===2?2.58:-2.68,1.152,-7.21,1.24,2+L);
 if(high||L===3)dawnSail(A,2.13,2.1,-12.5,.82,2);
 moteGroup(A,'飞旋的云笺',19,8,-8.78,-3.9,0xffefae,.57,2.4);
 return {...A.done(sky,fog,-12.7+L*2.261),pitch:14.83,distance:17.019,aim:-4.11};
};

// Broad brush strokes of reflected colour are carried by the water mesh.
// A different crest crosses the inlets, river stone and jetty piles.
function inlet(A,key,night){
 const {group,r,level:L}=A,polar=key==='fjord';
 const water=group(polar?'冰蓝潮汐':'矿物泉脉');
 const base=polar?-.323:-.115;
 const deep=polar?0x10345a:night?0x194b60:0x23717b;
 const low=polar?0x235673:night?0x277580:0x459f93;
 const sky=polar?0x6199ae:night?0x559e99:0xb8e2be;
 const fog=polar?0x7799ae:night?0x8499a2:0x9fbfb2;
 const heights=(x,z)=>.007*cos(5*x-7*z)+.01*sin(3.87*z+.35*sin(x*4));
 water.patch(50,44,(u,v)=>{
  const x=(u-.5)*84,z=22-69*v;
  return [x,base-.114+heights(x,z),z,mix(deep,fog,smooth((-12-z)/34)*.83)]
 });
 water.patch(66,66,(u,v,i,j)=>{
  const x=(u-.5)*28,z=12-30*v;
  const wav=sin(x*1.87+z*.7)+.73*cos(3.2*z+sin(x)-.4*x)+.61*sin(.8*x-5*z);
  const basin=clip(.5+.15*wav+.22*sin(x*1.16-z*.7));
  const glint=noise(i,j);
  let c=mix(deep,low,basin);
  c=mix(c,sky,clip(.099*wav+.16*glint+.065*cos(2*x+4*z)));
  if(!polar)c=mix(c,0x92c7a5,.31*clip(1-Math.hypot(x*.14,z*.11))*(night?.4:1));
  if(polar)c=mix(c,0x5fb8ad,(.17+.08*wav)*smooth((abs(z)-2.5)/3.2));
  c=mix(c,deep,.37*smooth((max(abs(x),abs(z))-10)/2.3));
  return [x,base+heights(x,z),z,c]
 });
 for(let k=0;k<(polar?462:329);k++){
  const x=(r()-.5)*(polar?19:13),z=-10+18*r();
  if(polar&&abs(x)<3.51&&abs(z)<3.44)continue;
  const w=.036+r()**2*(polar?.57:.24),h=.009+r()*.018;
  const c=mix(low,sky,.35+r()*.58),y=base+.023;
  water.panel([x-w,y,z],[x+.28*w,y,z-h],[x+w,y,z+.012],[x-.15*w,y,z+h],c,mix(c,low,.33));
 }
 // Two independently displaced glint fronts across the outer basin.
 for(let i=0;i<2;i++){
  const foam=group('波面碎光',true,(n,t,state)=>{
   n.setPosition(.083*sin(t*.75+i*2),.008*sin(t*2.39+i),.047*cos(t*1.31+i)+beat(state)*.031);
  });
  for(let j=0;j<68;j++){
   const x=(r()-.5)*10.9,z=-7.72+14.641*r();
   if(abs(x)<3.53&&abs(z)<3.53)continue;
   const w=.044+r()**2*.40,h=.009+r()*.019,y=base+.041;
   const c=rgba(polar?0x8be3d3:0xd7ffe6,.19+r()*.43);
   foam.panel([x-w,y,z],[x,y,z-h],[x+w,y,z+.008],[x+.06,y,z+h],c,rgba(c,.11));
  }
 }
 return {water,base};
}
function reflections(g,x,y,z,w,d,c,seed){
 // Sparse, broken strokes. Each mirrored source loses both luminance
 // and width toward the viewer, with uneven spacing on the same wave train.
 for(let j=0;j<34;j++){
  const b=noise(seed,j),f=(j+.81*b)/34,dz=f*d;
  const k=w*(.102+.674*noise(j,7+seed))*(1.031-f*.481);
  const dx=w*(.54*sin(17.74*f+seed)+.41*sin(42*f+1.5*seed)+.42*(b-.5));
  const h=min(.033,d*.047)*(.33+.84*b),nx=x+dx,nz=z+dz;
  const alpha=(1-f)*(.28+.49*noise(j,seed+2));
  g.patch(4,1,(u,v)=>[nx+k*(2*u-1),y+.004*b,nz+.018*sin(3*u+j)+h*(v-.5)*sin(PI*u),rgba(c,alpha*(.43+.57*sin(PI*u)))]);
 }
}
function chop(g,x,y,z,c,w,d,seed){
 for(let j=0;j<4;j++){
  const k=1+.053*j;
  ripple(g,x,y,z,w*k,d*k,seed+j*1.8,1.3+.74*sin(seed+1.13*j),.013+.006*(j%2),c,11)
 }
}
// Small lapped rows of sun-bleached boards, used on the changing porch
// and on the narrow approach to the fishing pier, never a flat play mat.
function walkway(g,x,y,z,w,l,n,light,dark,seed=2){
 for(let i=0;i<n;i++){
  const f=(i+.5)/n,h=z+(f-.5)*l,c=mix(light,dark,noise(i,seed)*.56);
  g.box(x,y-.079,h,w+.038*sin(i+seed),.154,l/n-.026,c);
  if(i%2===0)for(const side of [-1,1])g.ball(x+side*(w*.5-.09),y,h,.021,.006,.021,dark,5,2)
 }
 for(const side of [-1,1])g.box(x+side*w*.38,y-.218,z,.117,.23,l,dark);
}
function ember(g,x,y,z,s,warm,frame,shade,n=8){
 const R=[[.154,-.223,frame],[.164,-.164,frame],[.145,-.156,0xf8ad57],[.143,.131,warm],[.19,.164,frame],[.219,.206,frame],[.052,.334,shade],[.02,.351,shade]];
 g.turned(x,y,z,R.map(([w,h,c])=>[w*s,h*s,c]),n,PI/n);
 for(let k=0;k<4;k++){
  const a=(.5+k)*PI/2;
  g.tube(pt(x,y-.175*s,z,.151*s,a),pt(x,y+.147*s,z,.151*s,a),.013*s,.014*s,frame,4)
 }
 g.ball(x,y+.365*s,z,.044*s,.06*s,.044*s,0xf2b975,7,4)
}
function mist(A,p,s,num=3){
 const {r}=A;
 for(let j=0;j<num;j++){
  const g=A.group('泉烟',true,(node,t,state)=>{
   const h=.28*t+j/num,u=h-floor(h),w=sin(PI*u);
   node.setPosition(p[0]+.29*s*u*sin(.75*t+j)+.47*u,p[1]+s*u*1.92,p[2]+.055*cos(t+.71*j));
   const a=s*w*(.37+.84*u)*(1+.12*beat(state));node.setScale(a,a*.91,a)
  });
  for(let i=0;i<4;i++){
   const d=.29+.28*i;
   g.ball(.19*cos(j+i),.22*i,.148*sin(3*i),d,.48,d*.76,(a,b,c)=>rgba(0xfff7df,(.029+.033*(1-b*b))*(1-.1*i)),9,5)
  }
 }
}

// HOT SPRING. A little inn built into the upper lip of a mineral pool.
// Water passes between every pair of exposed basalt steps.
function maple(g,x,y,z,H,seed,warm,night){
 const root=[x,y,z],p=add(root,-H*.076,H*.423,H*.037),c=add(root,H*.114,H*.74,H*.038);
 g.tube(root,p,H*.069,H*.046,0x593c35,7);
 g.tube(p,c,H*.047,H*.026,0x744c38,7);
 for(let j=0;j<7;j++){
  const a=j*2.39996+seed,f=j/7;
  const tip=pt(x,y+H*(.56+.48*f),z,H*(.282-.108*f),a);
  g.tube(lerp(p,c,f),tip,H*.027,.018,0x643d31,6);
  const b=warm?0x9d3b35:0x184e47,t=warm?0xe97c3d:0x789743;
  const e=warm?0xffb951:0xc0c66c,d=H*(.273-.067*f);
  const lo=night?mix(b,0x153952,.45):b;
  const high=night?mix(t,0x293653,.34):t;
  crown(g,...tip,d*1.178,d*.597,d*.94,lo,high,night?mix(t,e,.315):e,j+seed);
  crown(g,...add(tip,-d*.39,d*.29,d*.253),d*.71,d*.377,d*.641,lo,high,night?mix(t,e,.33):e,seed+j);
  for(let k=0;k<5;k++){
   const angle=a+k*2.1,h=pt(...tip,d*.72,angle,d*.65);
   const l=add(h,0,d*(.21+.24*noise(j,k)),0);
   frond(g,...l,angle,.18*d,.083*d,d*.09,k%2===0?high:e,.13,2)
  }
 }
}
function roof(g,x,y,z,w,d,c,ridge,shade,seed){
 // Shallow sag across the span and turned-up hips. The narrow tile rolls
 // cross the eaves at the same slope as the rain-dark ceramic beneath.
 const line=(u,v)=>{
  const t=u*2-1;
  return [x+w*t*(.84+.16*v),y+d*(.5*(1-v)**1.52+.133*t**6*v**2),z+v*d]
 };
 for(const side of [-1,1]){
  const at=(u,v)=>{const p=line(u,v);p[2]=z+side*(p[2]-z);return p};
  const count=Math.floor(w*14);
  g.patch(count,6,(u,v,i,j)=>[...at(u,v),mix(shade,c,.43+.28*(1-v)+.147*noise(seed,i))]);
  for(let i=0;i<=count;i++){
   const f=i/count;let last=at(f,0);
   for(let j=1;j<=4;j++){
    let p=at(f,j/4);
    if(i%2===0||side===1)g.tube(last,p,.024,.031,mix(c,ridge,.17*noise(i,seed)),4);
    last=p;
   }
   if(i){
    const a=at(f-1/count,1),b=at(f,1);
    g.panel(a,b,add(b,0,-.108,0),add(a,0,-.108,0),ridge,shade);
   }
  }
 }
 const left=line(0,0),right=line(1,0);
 g.tube(add(left,-.117,0,0),add(right,.117,0,0),.088,.088,ridge,8);
 for(const p of [left,right])g.ball(...p,.058,.134,.097,ridge,7,4);
}
function springInn(g,glow,x,y,z,w,H,night,seed,upper){
 const wood=night?0x633c35:0x9b5940,frame=night?0x402f38:0x654138;
 const ochre=night?0xe99c4e:0xf6bc6b,cream=night?0xffdc8d:0xffe8af;
 const tile=night?0x34556a:0x537b7e;
 const count=upper?3:5,d=upper?.72:1.04;
 g.box(x,y+H*.42,z,w*1.84,H*.84,d*1.72,wood);
 const pz=z+d*.887;
 for(let i=0;i<count;i++){
  const dx=w*1.75/count,cx=x+(i-(count-1)*.5)*dx;
  const post=cx-.5*dx;
  g.box(post,y+.401*H,pz,.093,.817*H,.116,frame);
  if(i===count-1)g.box(cx+.5*dx,y+.401*H,pz,.093,.817*H,.116,frame);
  if(!upper&&i===2){
   g.box(cx,y+H*.4,pz,dx*.86,H*.76,.093,0x352f3c);
   for(let j=0;j<3;j++){
    const K=(j-1)*dx*.285;
    g.patch(3,5,(u,v)=>[cx+K+(u-.5)*dx*.268,y+H*(.756-v*.405),pz+.072+.045*sin(v*5+seed+j)+.016*cos(u*6),mix(0x28526a,0x5e9390,.4*u+.47*v)]);
   }
   continue;
  }
  const level=y+H*.504;
  g.panel([cx-dx*.445,level-H*.279,pz],[cx+dx*.445,level-H*.279,pz],[cx+dx*.445,level+H*.279,pz],[cx-dx*.445,level+H*.279,pz],ochre,cream);
  for(let k=-1;k<=1;k++)g.box(cx+k*dx*.209,level,pz+.022,.024,H*.57,.028,frame);
  for(let k=-1;k<=1;k++)g.box(cx,level+k*H*.14,pz+.027,dx*.91,.022,.028,wood);
 }
 for(let h of [.186,.813])g.box(x,y+H*h,pz+.031,w*1.89,.092,.102,frame);
 roof(g,x,y+.841*H,z-d*.145,w*1.048,d*1.098,tile,night?0x749292:0x648684,0x293746,seed);
 if(!upper){
  for(let i=0;i<2;i++){
   const dx=(i?1:-1)*w*.624;
   const lamp=[x+dx,y+H*.568,pz+.473];
   g.tube(add(lamp,0,.14,0),add(lamp,0,.539,0),.017,.017,frame,4);
   g.turned(...lamp,[[.08,-.22,frame],[.14,-.19,0xd4553a],[.166,-.113,0xf18549],[.167,.109,0xffb86d],[.124,.188,0xe85d34],[.08,.21,frame]],10);
   for(let j=-2;j<=2;j++)g.ring(lamp[0],lamp[1]+j*.064,lamp[2],.172,.013,0xcf593c,12);
   halo(glow,...lamp,.683,.681,0xffb258,night?.46:.17);
  }
 }
}
function mapleLeaf(g,p,d,seed){
 const c=mix(0xe76635,0xfdb33e,noise(seed,13));
 for(let j=-2;j<=2;j++){
  let a=seed+j*.82,w=d*(j===0?1:abs(j)===1?.829:.62);
  frond(g,...p,a,w,.222*d,.01,c,.12,2);
 }
 g.tube(p,pt(...p,-d*.51,seed),d*.04,.003,0xca5036,3);
}
function spout(A,g,x,y,z,dir,water){
 const bamboo=0xb2b462,rim=0xf5d887,ink=0x51693d;
 const pivot=[x,y,z],a=add(pivot,-.448*dir,.487,0);
 for(let j=0;j<2;j++){
  const p=add(pivot,0,0,(j===1?1:-1)*.095);
  g.tube(add(p,0,-.79,0),add(p,0,.082,0),.056,.053,bamboo,8);
  g.tube(add(p,-.073,.006,0),add(p,.072,.006,0),.045,.045,ink,6);
 }
 g.tube(add(a,-.63*dir,0,0),a,.105,.087,bamboo,10);
 g.tube(add(a,-.06*dir,0,0),a,.111,.11,rim,10);
 g.tube(add(a,-.93*dir,-1.39,0),add(a,-.93*dir,.23,0),.083,.073,bamboo,9);
 const tip=A.group('竹筒添水',false,(node,t,state)=>{
  const cycle=q(t*.205),down=smooth((cycle-.62)/.11)*(1-smooth((cycle-.76)/.204));
  node.setPosition(...pivot);node.setRotationFromEuler(0,0,dir*(9-31*down+beat(state)*2))
 });
 const f=dir*1.04;
 tip.tube([-f*.51,0,0],[f*.683,0,0],.108,.086,bamboo,11);
 for(let j of [-.51,.17,.659])tip.tube([f*j,0,0],[f*(j+.035),0,0],.119,.119,j<0?rim:ink,11);
 tip.tube([f*.69,0,0],[f*.705,0,0],.091,.081,0x4d603d,10);
 const fall=A.group('滴水',true,(n,t)=>{
  const k=q(t*.205),down=smooth((k-.62)/.11)*(1-smooth((k-.76)/.204));
  n.setPosition(...a);n.setScale(1,1-.297*down,1)
 });
 fall.tube([.022*dir,-.051,0],[.05*dir,-.534,0],.036,.018,rgba(0xc8fff1,.83),6);
 const splash=add(pivot,dir*.679,water+.031-y,0);
 chop(g,...splash,0xb7d9be,.176,.154,1.8)
}
W.locations.spring=function(stage){
 const A=atelier(stage,52389),{group,level:L,r}=A,night=L===8;
 const red=L>=6||L===1,cold=night||L===5,dir=[0,1,-1,1,-1,-1,1,-1,1][L];
 const sky=night?0x203955:cold?0x779798:0x7dafad,fog=night?0x8491a1:cold?0xbcd0b6:0xffdeaf;
 const back=group('远山与层林');
 distance(back,r,-41,[night?0x32455e:0x74a1a0,mix(fog,sky,.61),fog],15,false);
 distance(back,r,-26,[night?0x1e3e54:0x376b74,night?0x426278:0x6c9281,fog],11,false);
 for(let j=0;j<22;j++){
  const x=(j-11)*1.37,z=-10.81-r()*7,h=1.455+r()*3.478;
  crag(back,x,-1,z-1.5,2.69,h*.86,2.84,night?0x15364e:0x244851,night?0x386270:0x628769,null,j+12,10);
  pine(back,x,.32,z,h,night?0x102443:0x0d4248,night?0x49716e:0x5c9075,null,13+j);
 }
 // The far side is a real wooded valley wall. The level surface of the
 // mineral pool ends under the rear of the inn, well before the first peak.
 back.patch(35,19,(u,v)=>{
  const x=(u-.5)*44,z=-7.29-v*18.1+1.051*sin(1.33*x);
  const k=.4*sin(1.43*x+v*3.4)+.24*cos(v*21+x*.79)+.18*sin(7*x+v*2.21);
  const h=-.428+v*(4.2+k*1.427)+.453*smooth(v*7)+.346*k;
  const c=mix(night?0x163249:0x25504b,night?0x376368:0x648951,clip(.39+.36*k+v*.14));
  return [x,h,z,mix(c,fog,v*.49)];
 });
 const ridgeMist=group('杉林浮岚',true);
 for(let j=0;j<15;j++){
  const x=(r()-.5)*26,z=-13.042-r()*7,h=1.632+r()*1.828;
  veil(ridgeMist,x,h,z,2.481+r()*2.4,.38+r()*.617,1.106,rgba(fog,.032),rgba(fog,.209),j);
 }
 const {water,base}=inlet(A,'spring',night),banks=group('温泉池岸'),rocks=group('玄武岩汀步');
 const shadow=group('水中石影',true),gold=night?0xffcb75:0xffdfa3;
 A.field((a,b,i)=>{
  const x=a+.016*sin(a+2*b+.2*L),z=b+.016*cos(a*4.9-.46*L);
  const y=.033*sin(.61*a+.57*b+L)+.027*cos(1.237*b+.55*L);
  const w=.454+.032*r(),d=.428+.049*r(),t=11*i+L*.41;
  const peat=night?0x213f52:0x356262;
  const wet=night?0x447081:0x639587;
  const c=L===2?mix(0xaeb99e,0xddcaa9,r()):night?mix(0x739099,0xb6b0a0,r()):mix(0xb5b397,0xd9c89e,.36+r()*.64);
  const shade=mix(peat,c,.47),rim=mix(c,0xffedbc,.29),k=.86+r()*.19;
  ledge(rocks,x,y,z,w,d,[
   [.84,-.58,peat],[1.035,-.193,peat],[1.026,-.131,wet],[1,-.091,shade],[.927,-.048,c],[.854,-.018,rim],[.737,-.003,tint(c,.99)],[0,0,c]
  ],13,t,k,.092,cos(t)*.58);
  shadow.fade(x+.061,base+.031,z+.083,w*1.35,d*1.41,0x063c4c,.64,12);
  if(i%3!==1)chop(water,x,base+.043,z,night?0x83beb4:0xbdeace,w*1.01,d,2.7*t);
  if((i+L)%3===0){
   // Soft moss on the lee side. The pale mineral vein catches a sliver of light.
   const h=.75*PI+i;
   for(let j=0;j<5;j++){
    const a=h+j*.156,bx=x+.81*w*cos(a),bz=z+.81*d*sin(a);
    rocks.ball(bx,y-.015,bz,.067,.038,.068,j%2?0x72864c:0x91a960,6,3);
   }
  }
  for(let j=0;j<4;j++){
   const a=j*1.343+t;
   const p=pt(x,y+.003,z,w*(.52+.215*r()),a,d*.642),sc=.011+.017*r();
   rocks.ball(...p,sc,.008,sc*.78,j%2?mix(c,peat,.21):rim,5,2);
  }
  return [x,y,z];
 });
 // Completely exposed water and uneven boulders between the steps and the inn.
 for(let i=0;i<54;i++){
  const k=i*TAU/54,dx=cos(k),dz=sin(k);
  const x=Math.sign(dx)*abs(dx)**.43*(4.65+.47*r());
  const z=Math.sign(dz)*abs(dz)**.56*(dz<0?6.25:6.849)+.58*(r()-.5);
  const h=r()*.72+.17;
  if(z< -4.56&&abs(x-dir*(L===2?2.22:L===4?2.078:L===3?-.57:1.02))<3.035)continue;
  boulder(banks,x,-.137,z,.53+r()*.572,h,.44+r()*.367,night?0x405466:0x696950,i,night?0x42736a:0x799450);
  if(i%3===1)tuft(banks,[x,.78*h,z],.424+r()*.38,0x18524d,0xbac466,i);
 }
 const inn=group('汤屋和竹篱');
 const spill=group('纸灯余晖',true);
 const buildingX=dir*(L===2?2.22:L===4?2.078:L===3?-.57:1.02),buildingZ=L===5?-8.25:-7.76;
 const width=L===7?2.913:L===1?2.16:1.963;
 walkway(inn,buildingX,.209,buildingZ+1.22,width*2.389,2.053,11,night?0xaa6e50:0xd79863,0x734435);
 springInn(inn,spill,buildingX,.23,buildingZ,width,1.766,night,L,false);
 if(L===1||L===5||L===7||night)springInn(inn,spill,buildingX+.22*dir,2.048,buildingZ-.145,1.322,1.102,night,L,true);
 for(let i=0;i<4;i++)inn.box(buildingX,.173-.084*i,buildingZ+2.28+i*.197,1.169,.11,.231,i%2?0x986340:0xae7445);
 for(let i=0;i<4;i++){
  const x=buildingX+(i-1.5)*.83;
  reflections(spill,x,base+.054,buildingZ+2.36,.214,1.47,0xffc074,i+4);
 }
 // A small painted bath sign hangs at the end of the veranda.
 const sign=group('暖帘',false,(node,t,s)=>{
  node.setPosition(buildingX-dir*width*.902,1.901,buildingZ+1.38);
  node.setRotationFromEuler(6*sin(1.86*t)+6*beat(s),4*sin(t),2.6*sin(t*.4));
 });
 sign.tube([-.374,.015,0],[.374,.015,0],.027,.027,0x784439,6);
 for(let j=0;j<2;j++)sign.patch(4,9,(u,v)=>[(j-1)*.327+u*.318,-v*.729,.063*sin(v*5+.8*j)*v,tint(0xa94036,.85+u*.27)]);
 for(let j=0;j<3;j++){
  let last;
  for(let k=0;k<=6;k++){
   const v=.231+k*.039,P=[(j-1)*.136+sin(5.76*k/6)*.023,-v,.106];
   if(last)sign.tube(last,P,.014,.018,0xffdfb0,4);
   last=P;
  }
 }
 const farX=-dir*3.598;
 if(L===3||L===7){
  // A woven bamboo screen and its sill form the west wall of the pool.
  for(let j=0;j<27;j++){
   const x=farX*.759+j*.125-1.48,z=-6.276-.041*j;
   const h=1.492+.146*sin(1.33*j);
   inn.tube([x,0,z],[x,h,z],.063,.06,j%3?0xa49252:0xbfad6d,7);
   inn.tube([x,h-.1,z],[x,h-.039,z],.068,.07,0x85643d,7);
  }
  for(let h of [.34,.99])inn.tube([farX*.759-1.58,h,-6.161],[farX*.759+2.01,h,-7.32],.075,.075,0x795239,7);
 }
 const cedars=group('泉谷林荫');
 for(let j=0;j<17;j++){
  const span=5.768+r()*3.14,z=-9.191+r()*10.61;
  const x=(j%2?1:-1)*(span+3.275*smooth((z+5.354)/6.154));
  pine(cedars,x,-.32,z,1.921+r()*2.76,night?0x0c243c:0x113c39,night?0x265665:0x508a65,null,j*1.89);
 }
 for(let j=0;j<5;j++){
  const x=j<2?farX+(j-.5)*1.25:(j-3)*3.18,z=j<2?-6.18-j*1.798:-10.58;
  maple(cedars,x,0,z,1.844+1.063*r()+.178*(j%2),L+j,j===0||j===4||red,night);
 }
 // The stone basin is fed from a bamboo counterweight and an upper fall.
 const basin=-dir*(L===4?1.72:2.649);
 for(let j=0;j<9;j++){
  const a=j*2.39996,h=.43+.61*r(),x=basin+.69*cos(a),z=-5.459+.359*sin(a);
  boulder(banks,x,-.167,z,.487,h,.45,0x515f5f,1.2*j,0x89a45b);
 }
 spout(A,inn,basin,.659,-4.874,dir,base);
 if(L===4||L===5||L===8){
  const hot=group('泉瀑',true,(node,t,s)=>{node.setPosition(basin,-.225+sin(t*3)*.018,-5.37);node.setScale(1+.05*cos(t)+.22*beat(s),1,1)});
  hot.patch(13,11,(u,v)=>[(u-.5)*.543*(1+.69*v),1.099-v*v*1.137,.892*v+.02*sin(u*16),rgba(mix(0xe0fce4,0x6ebeb9,noise(u,1)*.78),.64+.25*sin(u*PI))]);
  for(let k=0;k<5;k++)chop(water,basin,base+.044,-4.292,0xc3e7dd,.217+.081*k,.149+.069*k,k);
 }
 mist(A,[basin,.078,-4.45],L===5?1.549:.876,3);
 mist(A,[dir*2.234,.047,-4.818],L===5?1.268:.761,2);
 const edge=group('汤桶与石灯');
 for(const d of [-1,1]){
  const x=d*3.488,z=d===dir?6.185:5.982;
  boulder(edge,x,base,z,.992,.521,.782,night?0x32445a:0x70745e,d,0x628252);
  boulder(edge,x+d*.443,base,z-.448,.746,.294,.457,0x576052,4+d,0x789353);
  for(let i=0;i<7;i++){
   const P=[x+cos(i*.898)*.707,.144,z+sin(i*.898)*.566];
   tuft(edge,P,.352+r()*.279,0x184d49,0x97b652,i);
   if(i%3===0)petals(edge,add(P,0,.234,0),.148,0xffedd0,5,i);
  }
  if(d===dir){
   edge.turned(x,.226,z,[[.367,0,0x41434a],[.289,.108,0x818163],[.144,.181,0x5f6d5f],[.133,.392,0x576356],[.278,.414,0x767769],[.263,.466,0x99a284]],8);
   ember(edge,x,.846,z,1.088,gold,0x47453e,0x99a782,6);
   halo(spill,x,.899,z,.907,.833,0xffbc5d,night?.71:.45);
   reflections(spill,x,base+.056,z+.481,.33,1.481,0xffc45d,41);
  }else maple(edge,x,.11,z+.879,1.52,L,true,night);
 }
 // A floating cypress pail with two bands of dark cord and a folded towel.
 const pail=group('木盆与白巾',false,(node,t,s)=>{
  node.setPosition(-dir*1.653+.184*sin(.438*t),base+.016*cos(1.94*t)+.041*beat(s),4.659+.185*cos(t*.328));
  node.setRotationFromEuler(2.343*sin(1.72*t),15*sin(.42*t),3*cos(t*1.26));
 });
 const staves=[[.427,-.156,0x8f523d],[.464,.02,0xba7a42],[.479,.259,0xdf995a],[.48,.28,0xf6d293],[.419,.28,0xeebe7d],[.402,.247,0xb46a39],[.395,.05,0xa56946],[0,.06,0x4d8d82]];
 pail.turned(0,0,0,staves,20);
 for(let i=0;i<16;i++)pail.tube(pt(0,.003,0,.462,i*PI/8),pt(0,.257,0,.479,i*PI/8),.005,.007,0x825035,3);
 for(let y of [.06,.201])pail.turned(0,y,0,[[.487,0,0x573c31],[.487,.027,0x845030]],24);
 pail.patch(9,9,(u,v)=>[-.362+.417*u,.331-.239*max(0,v-.474)*1.78+.023*sin(11*u)+.025*cos(4*v),.127+.361*sin(v*1.726),mix(0xe2d4bb,0xfff3da,abs(sin(7*u)))]);
 const leaves=group('漂叶',false,(n,t)=>{n.setPosition(.076*sin(.54*t),.013*sin(2*t),.064*cos(t*.73))});
 for(let j=0;j<(red?21:9);j++){
  const x=(r()-.5)*7.839,z=(j%2?-1:1)*(3.714+1.356*r());
  mapleLeaf(leaves,[x,base+.055,z],.108+.079*r(),j+L);
 }
 if(L===6||night)moteGroup(A,night?'萤火':'枫雨',21,8,-7.78,-4.1,night?0xffdf7a:0xf9994b,.315,2.47);
 return {...A.done(sky,fog,dir*(8+L*.717)),pitch:14.7,aim:-4.431,distance:17.37};
};

// FJORD. End joints are on joists, not at every receiver. Each uninterrupted
// board carries a shallow camber and a few tapering lines of weathered grain.
function sawn(g,left,right,back,front,b,level,tone,seed){
 const x0=left+.003,x1=right-.003,z0=back+.004,z1=front-.004;
 const H=x=>.012*sin(b*1.247+level)+.008*cos(x*1.42);
 const xs=[x0,x0+.016];
 for(let x=Math.ceil(x0);x<x1-.04;x+=.5)xs.push(x);
 xs.push(x1-.016,x1);
 const zs=[z0,z0+.019,z0+(z1-z0)*(.36+.18*noise(seed,1)),z1-.021,z1];
 const nx=xs.length-1,ny=zs.length-1;
 const dark=0x352d43,grain=noise(seed,4)-.5;
 const finish=x=>mix(tone(x),grain>0?0xfbae70:0x46729c,.055+.19*abs(grain));
 const point=(i,j)=>{
  const bevel=i===0||j===0||i===nx||j===ny;
  return [xs[i],H(xs[i])-(bevel?.019:0),zs[j]];
 };
 g.patch(nx,ny,(u,v,i,j)=>{
  const p=point(i,j),c=finish(p[0]),f=.034*sin(p[0]*2.13+seed+j);
  const edge=j===0||i===0||i===nx||j===ny;
  const a=edge?mix(c,dark,.31):j===1?mix(c,0xffcd96,.145):c;
  return [...p,tint(a,1.015+f-.052*v)];
 });
 for(let j of [0,ny])for(let i=0;i<nx;i++){
  const p=point(i,j),q=point(i+1,j);
  g.panel(p,q,add(q,0,-.132,0),add(p,0,-.132,0),mix(finish(p[0]),dark,.28),dark);
 }
 for(let i of [0,nx]){
  const p=point(i,0),q=point(i,ny);
  g.panel(p,q,add(q,0,-.132,0),add(p,0,-.132,0),mix(finish(p[0]),dark,.42),dark);
  for(let j of [.24,.76]){
   const x=i?x1-.084:x0+.084,z=z0+(z1-z0)*j;
   g.ball(x,H(x)+.002,z,.018,.008,.02,0x493d47,6,2);
  }
 }
 for(let k=0;k<5;k++){
  const x0g=x0+.08+noise(k,seed)*.68*(x1-x0),length=min(x1-x0g-.066,(x1-x0)*(.19+.52*noise(k+1,seed)));
  let z=z0+.071+(z1-z0-.142)*noise(seed,k+15);
  // Keep the slight relief away from the point where a piece settles.
  if(Number.isInteger(b)&&abs(z-b)<.094)z=b+(z<b?-.094:.094);
  const tone=mix(finish(x0g),k%2?dark:0xffd5a6,.179);
  g.patch(7,1,(u,v)=>{
   const x=x0g+length*u;
   return [x,H(x)+.0027,z+.016*sin(3*x+k)+.016*v*sin(u*PI),tone]
  });
 }
 if(noise(seed,3)<.31){
  const x=left+.5,z=Number.isInteger(b)?b+((z0+z1)/2<b?-.096:.096):(z0+z1)/2;
  for(let k=0;k<2;k++)ripple(g,x,H(x)+.003,z,.076+.057*k,.024+.016*k,seed,5.72,.012,mix(finish(x),dark,.35),11)
 }
}
function trawler(A,water,foam,x,z,scale,yaw,phase,red=true){
 const g=A.group('潮中渔艇',false,(n,t,state)=>{
  n.setPosition(x+.052*cos(.64*t+phase),-.317+.043*sin(1.31*t+phase)+.054*beat(state),z+.068*cos(t*1.18+phase));
  n.setRotationFromEuler(3.8*sin(t+phase),yaw+3.2*sin(t*.4),2.45*cos(t*1.44+phase));
 });
 const hull=red?0xb84136:0x327575,inside=0x985841,lip=0xf0bc78;
 const layers=[[.025,-.17,0x152a44],[.885,.065,hull],[1,.233,hull],[1,.279,0xffdfb1],[.896,.296,lip],[.768,.069,inside],[0,.032,0x543039]];
 const at=(u,v,k,side)=>{
  const t=u*2-1,[w,h]=layers[k],d=(.966-.215*t)*sin(u*PI)**.741;
  return [scale*t*1.19,scale*(h+.16*t**4+.04*t),side*.479*scale*w*d];
 };
 for(const k of [-1,1])g.patch(19,layers.length-1,(u,v,i,j)=>[...at(u,v,j,k),tint(layers[j][2],k<0?.81:1)]);
 for(let a of [-.584,0,.462])g.box(scale*a,.218*scale,0,scale*.191,.074*scale,scale*(.778-.46*abs(a)),0xc88f5b);
 // A pair of varnished oars and the cabin light nested below the bow.
 for(const side of [-1,1]){
  const p=[-.764*scale,.31*scale,side*.218*scale],b=[.459*scale,.39*scale,-side*.216*scale];
  g.tube(p,b,.026*scale,.022*scale,0xf0ba70,6);
  g.tube(p,lerp(p,b,.28),.066*scale,.04*scale,0xbe6b37,7);
 }
 ember(g,.819*scale,.422*scale,0,.621*scale,0xffdb82,0x64393b,0xc77f4f);
 const ringRadius=.13*scale;
 for(let j=0;j<3;j++)g.ring(-.286*scale,.127*scale+.028*j,.087*scale,ringRadius,.042*scale,0xc2905f,14);
 const angle=yaw*PI/180;
 for(let d of [-1,1])for(let k=0;k<3;k++){
  const r=.54+.074*k;
  foam.patch(17,1,(u,v)=>{
   const a=(u-.5)*2.479;
   const X=scale*1.3*sin(a),Z=scale*(r+.029*v*sin(PI*u))*d*cos(a);
   return [x+X*cos(angle)+Z*sin(angle),-.263,z+Z*cos(angle)-X*sin(angle),rgba(0x88dbd6,.45-.107*k)];
  });
 }
}
function wharfHouse(g,glass,x,y,z,s,red,open,label){
 const wall=red?0xa0423e:0x336078,shade=red?0x5e3041:0x22324e;
 const peak=0xc1dad7,tile=0x2f405c,paint=0xd0956f;
 const P=(a,b,c)=>[x+a*s,y+b*s,z+c*s];
 const box=(a,b,c,w,h,d,color)=>g.box(...P(a,b,c),w*s,h*s,d*s,color);
 for(let i of [-1,1]){
  for(let j of [-1,1])box(.692*i,-.267,j*.557,.156,.61,.175,shade);
 }
 box(0,.033,0,1.931,.156,1.64,0x6b4542);
 box(0,.64,0,1.733,1.26,1.377,wall);
 // Narrow painted cladding with alternating cool and warm edge accents.
 for(let i=-6;i<=6;i++)box(i*.13,.695,.697,.117,1.206,.024,tint(wall,.94+.084*sin(i+label)));
 for(const d of [-1,1]){
  g.panel(P(-.869,1.25,d*.676),P(.869,1.25,d*.676),P(0,2.106,d*.676),P(-.869,1.25,d*.676),wall,shade);
  for(let j=0;j<2;j++){
   const a=j*.045;
   g.panel(P(0,2.17+a,-.886),P(1.011*d,1.211+a,-.886),P(1.011*d,1.211+a,.886),P(0,2.17+a,.886),j?peak:tile,j?0x82a8bd:tile);
  }
  g.tube(P(0,2.165,.905),P(1.046*d,1.178,.905),s*.066,s*.067,0xffd49c,6);
  box(.852*d,.653,.697,.084,1.318,.072,paint);
  for(let j=0;j<5;j++)box(.847*d,.724,-.515+.249*j,.079,1.013,.188,tint(wall,.71+.049*j));
 }
 // A broken leeward edge sheds snow under a warmer chimney.
 for(let j=0;j<9;j++){
  const f=noise(label,j),side=j%2?1:-1,u=(j+.42)/9;
  const p=P(side*(u*.925+.04),2.24-u*.914,(f-.54)*1.31);
  g.ball(...p,s*.079,s*.049,s*(.103+.227*f),0xb1cdcf,7,3);
 }
 const light=open?0xffdf81:0xbd753f;
 for(const dx of [-.512,.512]){
  box(dx,.761,.743,.446,.568,.064,shade);
  g.panel(P(dx-.183,.53,.783),P(dx+.183,.53,.783),P(dx+.183,.987,.783),P(dx-.183,.987,.783),0xf79647,light);
  box(dx,.761,.791,.035,.497,.02,shade);
  box(dx,.761,.797,.39,.044,.02,shade);
  box(dx,.495,.789,.477,.061,.128,peak);
  halo(glass,...P(dx,.724,.818),s*.576,s*.571,0xffac64,open?.514:.32);
 }
 box(0,.547,.736,.398,.941,.087,0x462b35);
 box(0,.781,.796,.277,.276,.046,light);
 box(.479,1.879,-.371,.253,.864,.267,shade);
 box(.479,2.31,-.371,.321,.091,.326,peak);
 g.tube(P(0,1.63,.684),P(0,1.63,.704),s*.112,s*.112,0xe7b176,10);
 g.ball(...P(0,1.63,.707),s*.089,s*.089,s*.024,light,8,4);
}
function northernLights(A,film){
 const {r,level:L}=A;
 // The bands are ruled between sinuous 3D splines. They rise behind the
 // inner cliffs, in front of the most distant peaks. Gaps reveal the stars.
 for(let i=0;i<3;i++){
  const g=A.group('舞动的极光',true,(n,t,state)=>{
   n.setPosition(1.172*sin(.124*t+i),.434*cos(.238*t+i*2.31)+.192*beat(state),-24-i*5);
   n.setRotationFromEuler(.82*cos(t*.37+i),3.92*sin(t*.178+i),1.35*sin(t*.32+i));
  });
  const c=i===0?0x33ff9b:i===1?0x16cfca:0xb765f9;
  g.patch(120,9,(u,v,k)=>{
   const x=(u-.5)*42,phase=x*.338+L*.373+i*2.841;
   const f=sin(phase)+.46*sin(phase*2-.75*i)+.193*cos(phase*4.33);
   const bottom=3.684+i*.481+f*.947;
   const t=v*PI,h=v*(3.69+1.111*cos(phase*1.52));
   const y=bottom+h,z=sin(phase)*1.86+cos(2*phase)*.67+.392*v;
   const glow=(sin(t)**.718)*(1.049-.764*v)*(.58+.42*noise(k+7,i))*smooth(6*u)*smooth(6*(1-u));
   return [x+h*.312,y,z,rgba(mix(c,i===0?0xdeffb5:0xaac5fa,(1-v)**3),clip(glow*(L===3?1.244:1.067)))];
  });
 }
 for(let i=0;i<6;i++){
  const c=i%3?0x76f4be:0xc3abfc;
  const x=3.731*sin(i*1.22+.62*L);
  reflections(film,x,-.267,-10.846,.617,6.63,c,i+2);
 }
}
W.locations.fjord=function(stage){
 const A=atelier(stage,6078),{group,level:L,r}=A,side=L%2?1:-1;
 const twilight=L===1||L===2||L===6;
 const sky=twilight?0x1b345a:0x0a1332,fog=twilight?0x546b88:0x305072;
 const ridge=group('雪线与近海岩壁'),bay=group('林岸与渔村');
 const {water,base}=inlet(A,'fjord',true),film=group('流光与倒影',true);
 for(let j=0;j<118;j++){
  const x=(r()-.5)*57,y=r()*12+3.26,z=-31.426-9*r(),s=.019+.048*r();
  if(r()>.825)ridge.ball(x,y,z,s*.337,s*1.913,s*.39,0xe4efe6,4,2);
  ridge.ball(x,y,z,s,s,s,j%3?0xe5f6d7:0x9ce1e4,5,3);
 }
 ridge.ball(-side*5.38,6.835,-33,1.18,1.18,1.18,(x,y)=>mix(0xe3dbb4,0xfff6d2,.52+y*.44),20,10);
 halo(film,-side*5.38,6.835,-33,4.368,4.38,0xffefd3,.212);
 distance(ridge,r,-43,[0x264169,0x4c6990,0x9bbac7],7.59,true);
 distance(ridge,r,-33,[0x213759,0x48598b,0x9bb5cd],6.2,true);
 for(const d of [-1,1]){
  for(let i=0;i<10;i++){
   const z=-28+2.66*i,x=d*(11.32-.477*i+Math.max(0,i-7)*1.11)+sin(i*2.2);
   const h=(6.9+r()*6.218)*(i===9?.74:1);
   crag(ridge,x,-1.87,z,3.968,h,3.69,0x152344,0x3a5271,i>7?null:0x97b1c9,i+L,13);
  }
  for(let j=0;j<11;j++){
   const z=-24+j*1.28,x=d*(3.771+.069*j+.824*sin(.214*j));
   const h=1.348+1.568*r();
   // Low ridges break the distant blue water line into overlapping coves.
   crag(ridge,x,-.617,z,1.727+r(),h,2.33,0x17304a,0x315774,0x6890a6,j+L,10);
   if(j>5)pine(bay,x,.72,z,1.074+.26*r(),0x12304a,0x184761,0x86a7b5,j);
  }
  for(let i=0;i<14;i++){
   const z0=-12.56;
   const rise=r(),z=z0+r()*12.48,x=d*(5.48+rise*2.168+3.24*smooth((z+5.7)/5.25));
   boulder(bay,x,-.473,z,1.32+r(),1.42+r()*1.239,1.294,0x253851,i,0x8299b4);
   pine(bay,x,.617,z,1.633+r()*3.13,0x10233d,0x24515b,0x8fb2c0,i);
  }
 }
 northernLights(A,film);
 const landing=group('老码头和承重梁'),ropes=group('桩头与缆绳');
 // The same stringers which carry the plank seams can be seen from
 // the side during the approach. The landing narrows into a real pier.
 for(let j=-3;j<=4;j++)landing.box(j-.5,-.198,0,.128,.183,7.031,0x49384b);
 for(let j of [-3.3,-1.622,.124,1.67,3.31])landing.box(0,-.268,j,7.25,.17,.165,0x352b3f);
 const ash=[],weather=[];
 A.field((a,b)=>{
  const x=a,z=b,y=.012*sin(b*1.247+L)+.008*cos(a*1.42);
  const amber=twilight?0xc08e6f:0xac8067;
  const c=mix(L===6?0x597474:0x5d5362,amber,.27+.29*r()+.21*cos(a*.514)*cos(b*.682));
  ash.push(c);
  if((abs(a)===3||abs(b)===3)&&r()<.634){
   const u=abs(a)===3?(a>0?.408:-.408):r()-.5;
   const v=abs(b)===3?(b>0?.409:-.409):r()-.5;
   for(let k=0;k<3;k++){
    const e=abs(a)===3?0:.143*(k-1),f=abs(a)===3?.147*(k-1):0;
    weather.push([x+u+e,z+v+f,.045+.037*r(),.046+.028*r()]);
   }
  }
  return [x,y,z];
 });
 const strips=[-3.517,-3.19,-2.69,-2.24,-1.81,-1.36,-.78,-.31,.17,.62,1.22,1.59,2.18,2.63,3.17,3.517];
 const laps=[[-.5],[-1.5,1.5],[.5],[-.5,1.5],[-1.5],[-1.5,.5],[1.5]];
 for(let j=1;j<strips.length;j++){
  const back=strips[j-1],front=strips[j],mid=(back+front)/2,b=Math.round(mid);
  const row=back<b&&b<front?b:mid;
  const joints=[-3.526,...laps[(j+L)%laps.length],3.526];
  const tone=x=>{
   const t=clip(x+3,0,6),s=floor(t),k=(b+3)*7;
   return mix(ash[k+s],ash[k+min(6,s+1)],t-s)
  };
  for(let k=1;k<joints.length;k++){
   sawn(landing,joints[k-1],joints[k],back,front,row,L,tone,j*17+k+L*.441);
  }
  for(const [x,z,w,d] of weather)if(z>=back&&z<front){
   const y=.012*sin(row*1.247+L)+.008*cos(x*1.42);
   landing.ball(x,y+.006,z,w,.014,d,L===6?0x7b9b63:0xb0bec5,6,3);
  }
 }
 // Stand alone lanterns, tied round dowels, are kept clear of all four
 // playable corners. Tapered approaches let the water return either side.
 for(const d of [-1,1]){
  for(let j=0;j<6;j++){
   const z=-3.579+1.421*j,x=d*3.952,s=.785+.134*r(),lamp=j===0||j===5;
   ropes.turned(x,-.827,z,[[.135,0,0x243144],[.131,1.052*s,0x7d5550],[.141,1.09*s,0xb78154],[.153,1.16*s,0x865e4e],[.13,1.24*s,0x46343f],[.099,1.27*s,0x9c806b],[0,1.27*s,0x765e52]],10);
   const h=-.827+1.27*s;
   if(j<5)cable(ropes,[x,h-.074,z],[x,.197,z+1.421],.094,.029,0xbc8a66,8);
   if(lamp){
    ember(ropes,x,h+.215,z,.791,0xffdf8d,0x502f37,0x8d6a5d);
    halo(film,x,h+.215,z,.248,.452,0xffaa59,.586);
    film.fade(x,.028,z,.428,.421,0xffae54,.127,12);
    reflections(film,x,-.269,z+.23,.218,1.269,0xf49f54,j+3);
   }else ropes.ball(x,h+.011,z,.115,.036,.121,0xb8cbd1,7,3);
   for(let k=0;k<3;k++)ropes.turned(x,h-.181+.036*k,z,[[.155,0,0xaa7758],[.16,.017,0xe7b673],[.156,.028,0xc48c62]],9);
   chop(water,x,-.27,z,0x468795,.233,.221,j);
  }
 }
 const walkX=side*(L===1?.613:L===2?1.651:1.038);
 walkway(landing,-walkX,-.04,5.866,2.09,4.744,13,0x9b7460,0x5b4142);
 walkway(landing,walkX,.015,-5.124,1.586,3.232,11,0xa87759,0x543c43);
 const cottages=group('红屋渔灯');
 const light=group('岸灯与窗光',true);
 const X=walkX,Z=-7.278;
 for(let j=0;j<9;j++){
  const x=X+(j-4)*.83;
  pine(bay,x,.44,-8.79-r()*.54,1.23+r()*2.05,0x0d2b46,0x276064,0x85a9c3,.673*j);
 }
 for(let j=0;j<10;j++){
  const x=X+(j-4.5)*.694,z=Z-.771+.343*sin(7*j);
  boulder(bay,x,base,z,.819,.634+.34*r(),1.15,0x394860,4+j,0xb1c6d4);
 }
 if(L!==7){
  const s=L===2?1.433:1.071;
  wharfHouse(cottages,light,X,.243,Z-.24,s,true,true,L);
  if(L===8||L===2)wharfHouse(cottages,light,X+side*1.868,.177,Z-1.57,.819,false,false,L);
  if(L===4)pine(bay,X-side*1.33,.179,Z,2.518,0x14243b,0x2a5862,0xc6d5d7,1.615);
  // A single upstairs pane catches light after a win.
  const pane=group('阁楼夜灯',false,(node,t,s)=>{
   const on=s?.status==='won'||s?.status==='win';node.setPosition(X,.243+1.63*(L===2?1.433:1.071),Z-.24+.725*(L===2?1.433:1.071));node.setScale(on?1:.001,on?1:.001,on?1:.001)
  });
  pane.ball(0,0,0,.116,.116,.057,0xfff4c2,10,6);
 }else{
  const dark=0x692d37,red=0xb54b48,snow=0xd6ddcf;
  cottages.turned(X,.06,Z,[[.799,0,0x453e4c],[.799,.18,0x778395],[.618,.22,snow],[.527,1.14,snow],[.526,1.15,red],[.453,1.731,red],[.452,1.74,snow],[.37,2.491,snow],[.529,2.556,dark],[.579,2.695,red],[.386,2.762,dark],[.356,3.269,0xffd77e],[.477,3.31,dark],[.511,3.36,red],[.013,3.779,dark]],15);
  for(let i=0;i<8;i++)cottages.tube(pt(X,2.773,Z,.367,i*PI/4),pt(X,3.39,Z,.347,i*PI/4),.031,.031,dark,5);
  halo(light,X,3.053,Z,.919,.809,0xffdd89,.783);
  const sweep=group('巡海灯束',true,(n,t,s)=>{n.setPosition(X,3.069,Z);n.setRotationFromEuler(0,39*t+5*beat(s),0)});
  sweep.patch(18,6,(u,v)=>[.39+3.561*v,(.077+.39*v)*cos(u*TAU),(.166+.59*v)*sin(u*TAU),rgba(0xffe6a3,.246*(1-v)**2)]);
 }
 for(let j=0;j<8;j++){
  const x=(j%2?1:-1)*(3.932+r()*4.639),z=-10.24-r()*7.2;
  if(j%3)wharfHouse(cottages,light,x,.237,z,.583+r()*.483,j%2===0,r()>.51,j);
  pine(bay,x+.619,.028,z,1.462+2.133*r(),0x0d2643,0x264e5a,0x9bb7c6,j+1.11);
  reflections(light,x,-.272,z+.662,.349,2.529,0xf8ba74,j)
 }
 for(let i=0;i<3;i++)reflections(light,X+.462*(i-1),-.265,Z+1.142,.38,2.61,0xffb660,i+7);
 // Snow-capped anchor rocks, cove buoys, berry bushes and a rowing boat.
 const strand=group('寒莓石岸');
 const north=-side;
 for(let i=0;i<6;i++){
  const x=north*(2.354+.431*i),z=-7.811+1.182*sin(i*.77);
  boulder(strand,x,base,z,.781,.519+.38*r(),1.036,0x3e546a,i,0xbcd0d8);
  if(i%2)pine(strand,x,.173,z,1.669+.91*r(),0x172f4d,0x32706d,0xc0d9d8,i)
 }
 for(let j=0;j<6;j++){
  let x=north*(2.516+2.177*r()),z=4.75+r()*1.231;
  boulder(strand,x,-.354,z,.847,.411+r()*.379,.837,0x3c4f64,j,0xc2ced4);
  tuft(strand,[x,.198,z],.438,0x26424a,0x579187,j);
  for(let k=0;k<6;k++)strand.ball(x+.23*cos(k),.475+.087*sin(12.3*k),z+.223*sin(k),.064,.067,.065,k%2?0xdf6450:0xb04245,6,3);
 }
 // Wound mooring rope and a life ring hang from the outside of the approach.
 const buoy=group('漆木浮标',false,(node,t,s)=>{
  const u=.14*beat(s);node.setPosition(north*1.619,-.253+.052*sin(1.46*t)+u,-5.029);
  node.setRotationFromEuler(3.18*sin(.78*t),19,5.72*cos(1.17*t));
 });
 buoy.turned(0,0,0,[[.103,-.25,0x304463],[.253,.036,0xb84c3f],[.247,.12,0xeeddac],[.161,.247,0xc24535],[.074,.29,0xb63930],[.038,.691,0x624a4a],[.011,.723,0xffcf65]],12);
 ember(buoy,0,.788,0,.697,0xffd684,0x734433,0x947255);
 chop(water,north*1.619,-.265,-5.029,0x64ada9,.359,.367,1.086);
 let last;
 for(let i=0;i<=66;i++){
  const a=i*.328,r=.32-.003*i;
  const p=pt(-walkX+.553,.033+.002*i,4.336,r,a,.927*r);
  if(i)strand.tube(last,p,.031,.031,i%3?0xdbad71:0xebc47f,5);
  last=p;
 }
 for(let d of [-1,1]){
  // Rope bollards flank the approach. Shorter than the frontmost fruit.
  for(let k=0;k<4;k++){
   const x=walkX+d*.774,z=-4.027-k*.826;
   ropes.turned(x,-.536,z,[[.09,0,0x303048],[.09,.716,0x804632],[.099,.769,0xa87954],[.091,.819,0xb4cacc],[0,.821,0xd3ded0]],8);
   if(k<3)cable(ropes,[x,.183,z],[x,.183,z-.826],.098,.021,0xcd9053,6);
  }
 }
 
 trawler(A,water,film,side*1.977,4.84,1.083,side*21,.643,true);
 if(L===1||L===3||L===5||L===8)trawler(A,water,film,north*2.693,-5.17,.775,30*side,2.61,false);
 const bellX=walkX+.766*side;
 ropes.tube([bellX,.18,-5.64],[bellX,1.376,-5.64],.054,.052,0x7c4834,6);
 ropes.tube([bellX,1.324,-5.64],[bellX+.478*side,1.324,-5.64],.041,.047,0xbf8249,6);
 const bell=group('栈桥风铃',false,(n,t,s)=>{
  n.setPosition(bellX+.408*side,1.32,-5.64);
  n.setRotationFromEuler(4.522*cos(t*1.8),0,5.217*sin(2.54*t)+14.019*beat(s));
 });
 bell.tube([0,0,0],[0,-.169,0],.012,.011,0x5b373a,5);
 bell.turned(0,-.43,0,[[.167,0,0x944822],[.171,.036,0xffc34c],[.128,.074,0xe8a14c],[.098,.213,0xd48432],[.018,.278,0xffcf69]],10);
 bell.ball(0,-.443,0,.04,.068,.04,0xd5573c,6,4);
 if(L===3||L===7||L===8)moteGroup(A,'霜雪',31,11,-10.31,-4.32,0xd2eff4,.319,3.18);
 return {...A.done(sky,fog,side*(5+L*.51)),pitch:13.4,distance:17.91,aim:-4.28};
};

})(window.WindSpace);
