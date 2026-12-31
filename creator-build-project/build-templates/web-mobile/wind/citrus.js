/* 柑橘山墙 · the orchard above a sunlit inlet.
 * Native WindSpace geometry, in metres. +Z faces the open grove.
 * Everything, from the limestone cuts to the distant village, has depth. */
(function(W){
'use strict';
const {Shape,tint,mix,rgb,smooth,clip,random}=W;
const {sin,cos,PI,abs,min,max,sqrt,pow,hypot,exp,floor}=Math,T=PI*2;
const plaster=0xfff0c9,chalk=0xffffeb,lemon=0xffdf38,gold=0xffab27,
 rind=0xed771b,clay=0xc65234,salmon=0xf17b46,iron=0x20515b,marine=0x176da0,
 indigo=0x243c71,blue=0x429ec2,spruce=0x1c674e,jade=0x32937f,
 oak=0xa96034,umber=0x603435,bronze=0x9a4c23,sea=-1.846;
const pulse=state=>clip(state?.pulse||0);
const victory=state=>state?.status==='won';
function tri(g,p,q,r,a,b=a,c=a){g.indices.push(g.v(...p,a),g.v(...q,b),g.v(...r,c))}
function face(g,p,q,r,s,a,b=a,c=b,d=a){
 const i=g.v(...p,a);g.v(...q,b);g.v(...r,c);g.v(...s,d);g.quad(i,i+1,i+2,i+3)
}
function beam(g,p,q,w,c,n=5){g.tube(p,q,w,w,c,n)}
function bend(g,f,r,c,n=8){
 let p=f(0);for(let i=1;i<=n;i++){const q=f(i/n);beam(g,p,q,r,c);p=q}
}
function glow(g,x,y,z,w,h,c,a=.6,tilt=0,n=14){
 const m=g.v(x,y,z,tint(c,1,a));
 for(let j=0;j<n;j++){
  const t=T*j/n,u=h*sin(t);
  g.v(x+w*cos(t),y+u*sin(tilt),z+u*cos(tilt),tint(c,1,0));
  g.indices.push(m,m+1+j,m+1+(j+1)%n)
 }
}
// Joined profile rings avoid the pole/seam duplication on distant trees.
function solid(g,n,m,fn){
 let prev;
 for(let j=0;j<=m;j++){
  const ring=[],pole=j===0||j===m;
  for(let i=0;i<(pole?1:n);i++)ring.push(g.v(...fn(T*(i+.217*j)/n,j/m,j)));
  if(j)for(let i=0;i<n;i++){
   const k=(i+1)%n;
   if(j===1)g.indices.push(prev[0],ring[k],ring[i]);
   else if(pole)g.indices.push(prev[i],prev[k],ring[0]);
   else g.quad(prev[i],prev[k],ring[k],ring[i])
  }
  prev=ring;
 }
}
function seed(g,x,y,z,w,h,d,base,tip,n=7,m=4){
 solid(g,n,m,(a,u)=>{
  const t=(u-.5)*PI,b=sin(t),p=cos(a)*cos(t),q=sin(a)*cos(t);
  return [x+p*w,y+b*h,z+q*d,mix(base,tip,clip(.495+.458*b-.391*p-.19*q))]
 })
}
function studio(stage){
 const i=clip((stage?.ordinal|0)-1,0,4),parts=[],lowMotion=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const [sky,fog,seaBlue,local,shade,fruit,skin,light]=[
  [0x62c4ea,0xffe7bf,0x199fb6,[1.056,1.014,.96],0x59999d,0xffb009,0xebb631,0xffefae],
  [0x29acdf,0xc4eee9,0x078cac,[1.01,1.043,1.01],0x416d84,0xf38b16,0x19a6a4,0xfff6ca],
  [0x4abadf,0xe6f3cb,0x109dba,[1.02,1.03,.947],0x577b94,0xe5cc0a,0xe6643b,0xffeda3],
  [0xe58e69,0xffcb81,0x317fa3,[1.083,.945,.866],0x8378a5,0xf8660f,0xfab03c,0xffc05d],
  [0x304b94,0xf39c8c,0x286d9c,[.852,.838,.971],0x6258a2,0xff9e11,0x36acb7,0xffb943]
 ][i];
 const cells=Array.from({length:49},(_,j)=>[j%7-3,0,floor(j/7)-3]);
 function part(name,animate=null,transparent=false,lit=false){
  const g=new Shape();g.name=name;
  if(animate)g.animate=animate;
  if(transparent)g.transparent=true;
  if(lit)g.lit=true;
  parts.push(g);return g
 }
 const ao=part('柑橘树荫与石砌接缝',null,true),shine=part('花窗、海面和萤火的微光',null,true,true);
 const amber=part('铜灯和榨汁机的暖色反光',null,false,true);
 function finish(){
  const air=rgb(fog),cool=rgb(shade);
  for(const g of parts){
   if(g.transparent||g.lit)continue;
   const p=g.positions,c=g.colors;
   for(let j=0,k=0;j<p.length;j+=3,k+=4){
    const x=p[j],y=p[j+1],z=p[j+2];
    const f=g.animate?0:.698*smooth((hypot(x,z)-9)/45);
    const warm=g.animate?0:.014*cos(1.27*x+.66*z-y)+.016*sin(.632*z-x);
    for(let a=0;a<3;a++){
     const v=c[k+a],b=v*(local[a]+warm)+cool[a]*(1-v)*(i===4 ? .17:.073);
     c[k+a]=clip(b*(1-f)+air[a]*f)
    }
   }
  }
  return {cells,parts:parts.filter(p=>p.indices.length),sky,fog,
    yaw:[-2.9,3.5,-5.1,2.4,-1.4][i],aim:-4.338,distance:18.96,
    pitch:[12.22,13.2,11.84,12.67,12.04][i],playPitch:74.5}
 }
 return {i,part,ao,shine,amber,fruit,skin,light,shade,seaBlue,finish,lowMotion}
}

// High ground behind a low island. Each crag is a folded rock volume with
// overhanging limestone shoulders, not a layer of mountain-shaped quads.
function cape(g,x,z,w,d,h,c,e,j,n=13){
 const rows=[[.1,-3.7],[.928,-2.74],[1,-1.346],[.932,-.571],[.733,.16],[.408,.695],[.054,1]];
 solid(g,n,6,(a,t,k)=>{
  const [r,top]=rows[k],u=cos(a),v=sin(a);
  const f=r*(1+.147*sin(3*a+j)+.088*cos(6*a-.71*j));
  const y=k<3?top:k<4?top+.194*cos(a*2.1):(.131+.887*top)*h+f*.354*sin(a*3+.57*j);
  const stone=mix(c,e,clip(.271-.27*u-.144*v+.386*t+.135*cos(a*5)));
  return [x+w*(f*u-.127*t),y,z+d*v*f,k<4?stone:mix(stone,0x719962,clip(.21+t-.42*u))]
 })
}
function distant(o){
 const {part,i,seaBlue,lowMotion}=o,r=random(41592),g=part('海湾、风蚀岩屿和背后的山村');
 // The sea extends beyond the entire camera arc. The exposed edge of the
 // orchard slopes through it so grazing views cannot see under a shelf.
 g.patch(36,28,(u,v)=>{
  const x=124*u-62,z=119*v-65,w=.539+.167*sin(.287*x-.449*z)+.105*cos(.153*x+z);
  const water=mix(seaBlue,0x54d4ca,clip(w-.19));
  return [x,sea,z,mix(water,0x25558c,smooth((-z-24)/41))]
 });
 for(let j=0;j<14;j++){
  const a=j*.448+.142,x=51*sin(a),z=-52*cos(a);
  cape(g,x,z,13+r()*7,8+r()*7,2.58+5.4*r(),0x4d7e9b,0x96b6bb,j,10)
 }
 cape(g,10.72,-28,10.634,6.276,6.237,0x426d8b,0xd6c59f,6,17);
 cape(g,-15.13,-31.44,9.774,5.146,4.463,0x35758f,0xd1be93,1,16);
 cape(g,-5.94,-25.68,2.43,2.115,1.192,0x476f80,0xffdeab,4,12);
 cape(g,-18.98,-16.41,7.111,6.73,3.488,0x4a6678,0xdfaa68,5);
 for(let j=0;j<14;j++){
  const x=j<7?-16.837+1.712*j:3.258+(j-7)*1.894;
  const z=(j<7?-29:-25)-2.85*r(),base=-1.427;
  const h=2.279+.321*(7-abs(3.6-(j%7)))+.487*r()+(j<7?0:.631);
  const tint0=[plaster,0xffda8a,0xffe7ca,0xf6a46a][j%4];
  g.box(x,base+h*.5,z,1.468,h,1.548,tint0);
  g.turned(x,base+h,z,[[1.229,0,clay],[.346,.547,salmon],[0,.547,clay]],4,PI/4);
  for(const d of [-1,1])g.box(x+.329*d,base+h-.64,z+.784,.246,.729,.035,j%3?iron:indigo)
 }
 const clouds=part('从海峡吹来的积云');
 for(let j=0;j<14;j++){
  const a=j*T/14+.031,x=sin(a)*36.452,z=-cos(a)*36.452,y=5.52+3.815*r();
  for(let k=0;k<4;k++){
   const w=1.777+1.98*r();
   seed(clouds,x+(k-1.5)*2.039,y+.54*sin(1.362*k),z+.228*k,w,.738+.448*w*sin(k*PI/3),w*.718,
    0xc3bfd1,0xfff6e5,8,5)
  }
 }
 // Broken highlights are cut into shallow wavelets, not a second sea.
 const glints=part('风过海面',lowMotion?null:(node,t)=>node.setPosition(.215*sin(.717*t),0,.078*cos(t*.53)),true,true);
 for(let j=0;j<245;j++){
  const x=(r()-.5)*39,z=-9.22-r()*29.276,w=.065+r()*.531;
  const hue=i>=3?0xffdd8d:0xf0ffef,alpha=.13+.62*r();
  face(glints,[x-w,sea+.03,z],[x+.016,sea+.032,z+.063],[x+w,sea+.03,z],[x,sea+.031,z-.017],
   tint(hue,1,0),tint(hue,1,alpha),tint(hue,1,0),tint(hue,1,alpha*.77))
 }
 for(let j=0;j<(i>=2?2:1);j++){
  const ship=part('湾口的三角帆 '+j,(node,t)=>{
   const a=lowMotion?0:t*.101;
   node.setPosition(-3.203+j*3.011+2.085*sin(a+j*.62),sea+.019+.052*sin(9*a),-19.847-j*3.846);
   node.setRotationFromEuler(0,j?159:-18,3*sin(11*a+j))
  });
  solid(ship,12,4,(a,t,k)=>{
   const r=[0,.688,1,.944,0][k];
   return [1.029*cos(a)*r,.322*t+.089*cos(a)**4*r,.337*r*sin(a),[iron,indigo,clay,plaster,oak][k]]
  });
  beam(ship,[-.152,.211,0],[-.152,2.613,0],.032,umber);
  for(const d of [-1,1])ship.patch(6,7,(u,v)=>{
   const w=(1-v)*u;
   return [-.152+d*(.054+w*(d>0?1.097:.738)),.491+1.924*v+.147*w,.237*sin(PI*u)*sin(PI*v),
    tint(d<0?plaster:j?0xff8056:chalk,.908+.113*sin(PI*u)+.027*v)]
  });
  tri(ship,[-.149,2.59,0],[-.149,2.32,0],[.323,2.469,.107],clay,salmon,gold)
 }
}

// One piece of ground. The centre is walkable and absolutely planar, the
// rest falls away into the inlet. No plate, tiled receiver or square border.
function height(x,z){
 const edge=-8.763+.451*cos(.71*x)+.11*sin(1.479*x);
 const erosion=smooth((edge-z)/1.73);
 const sides=smooth((abs(x)-9.5)/6.34),near=smooth((z-9)/6);
 return -3.856*max(erosion,sides,near)
}
function floorTint(x,z,i){
 const r=hypot(x+.164*sin(z),z*.982+.18*cos(x*.89));
 const green=clip(.28*sin(1.179*x+1.52*z)+.373*cos(z*1.96-.382*x)+.19*sin(3*x-z)+.494);
 const edge=smooth((r-3.245+.696*sin(.988*x-.698*z)+.244*cos(1.256*z))/2.488);
 const leaf=.499+.186*sin(1.26*z+1.164*x)+.114*cos(2.136*x-.933*z);
 const light=clip(.522+.301*cos(.686*x-.351*z+i*.492)+.137*sin(2.09*x+1.556*z)+.063*cos(4.868*x-2.733*z));
 const grove=mix(0x629349,0xc5cc60,clip(leaf+.328*light-.091));
 const dust=mix(0xc7a26c,0xf3d699,.214+.477*light+.253*green);
 const path=smooth((x-3.409+.287*cos(z*1.3))/.81)*smooth((6.021-x+.47*sin(1.7*z))/.77);
 const cover=clip(.075+.916*edge+.09*green*green-.695*path);
 const c=mix(dust,grove,cover);
 const patch=clip(.326+.234*sin(3.647*x-1.701*z)+.297*cos(2.628*z+x)+.234*cos(.816*z-4.673*x));
 const penumbra=clip((.878-light)*(.44*edge+.251)+patch*edge*.327);
 return mix(c,0x406e68,penumbra*.674)
}
function leaf(g,p,a,l,h,w,c){
 const x=cos(a),z=sin(a),V=(u,v)=>[p[0]+l*u*x-v*z,p[1]+h*u+w*.33*sin(u*PI)-.31*abs(v),p[2]+l*u*z+v*x];
 const m=g.v(...p,tint(c,.63));
 g.v(...V(.45,-w),tint(c,.79));g.v(...V(.55,0),tint(c,1.164));
 g.v(...V(.473,w),tint(c,.936));g.v(...V(1,0),c);
 g.indices.push(m,m+1,m+2,m,m+2,m+3,m+1,m+4,m+2,m+2,m+4,m+3)
}
function field(o){
 const {part,i}=o,r=random(16128),g=part('林下的金褐色软土、苔草和斑驳日影');
 const coords=[-17,-14,-12,-10,-9.43,-8.823,-8.47,-8.103,-7.67,-7.23,-6.767,-6.44,-6.15];
 for(let j=0;j<=44;j++)coords.push((j-22)*.2727);
 coords.push(6.323,6.693,7.31,8.194,9.134,10.87,12.8,14.211,16.7);
 const n=coords.length-1;
 g.patch(n,n,(u,v,a,b)=>{
  const x=coords[a],z=coords[b],y=height(x,z),c=floorTint(x,z,i);
  return [x,y,z,y<-.08?mix(c,0xc7915b,smooth(.631-y)):c]
 });
 // A few pale petals and seed heads appear between landings. Shadows
 // still come from the existing per-piece contact meshes in ChapterSpace.
 for(let j=0;j<178;j++){
  const x=10.837*r()-5.517,z=10.29*r()-5.022;
  const R=hypot(x,z),d=hypot(x-Math.round(x),z-Math.round(z));
  if(R<3.95&&d<.449)continue;
  const length=R<3.95 ? .039+.045*r():.067+.116*r();
  leaf(g,[x,.006,z],r()*T,length,.006,length*.329,
   j%4===1?0xfff0b6:mix(floorTint(x,z,i),0x78923e,.395))
 }
 // A winding footpath runs past the outside of the orchard. Nothing
 // large or vertical grows between the camera and the first seven fruit.
 const garden=part('香草、百里香花和脚边的石灰岩');
 for(let j=0;j<102;j++){
  const a=T*r(),D=4.76+r()*2.366,x0=D*cos(a),z=.976*D*sin(a);
  if((abs(x0)<3.608&&z>-5.927&&z<4.037)||(x0>3.761&&x0<5.176&&z<2))continue;
  // Keep the low patch where ChapterSpace projects the delivery symbols
  // clear of seed heads, including the half-width of a flower.
  const x=z< -2.418&&z> -6.21?(x0<0?min(-4.617,x0):max(5.382,x0)):x0;
  const w=.123+.311*r(),h=w*(.194+.429*r());
  seed(garden,x,.37*h,z,w,h,w*.632,0x8c7257,j%4?0xe9c589:plaster,6,3);
  if(j%2===1)continue;
  for(let k=0;k<7;k++){
   const c=k%3===0?0xa9c842:k%3===1?0x4b9438:0x79ac46;
   leaf(garden,[x+.112,0,z-.071],k*2.4,w*r()+.122,.081+w*.611,w*.238,c)
  }
  for(let k=0;k<3;k++){
   const x1=x+.183*sin(k*2.094),z1=z+.187*cos(k*2.094);
   const y=h+.097+r()*.084,col=k%2?0xffcb37:i===2?0xe9909e:plaster;
   tri(garden,[x,.004,z],[x1+.028,y,z1],[x1-.017,y,z1],spruce,0x83aa39,0x69a447);
   for(let e=0;e<5;e++){
    const point=p=>[x1+.068*cos(p),y+.023,z1+.07*sin(p)];
    tri(garden,[x1,y,z1],point(e*T/5),point(e*T/5+1.035),gold,col,col)
   }
  }
 }
}

// The eastern garden climbs three real stone terraces cut into the ridge.
// The gable and the citrus roots sit on the corresponding level surfaces.
const edge=(x,j)=>-8.342-3.996*j+.126*sin(1.073*x+j*.636)+.188*cos(.5*x-j)+.462*min(1,max(-1,(x-6)*.412));
function terraces(o){
 const {part,ao}=o,r=random(50396),g=part('三层柑园的干砌石坎和引水渠');
 for(let j=0;j<3;j++){
  const X=-.416+j*.317,Y=1.135+j*1.327,H=j?1.327:1.135;
  const rim=x=>edge(x,j),last=19;
  const n=23;
  for(let b=0;b<n;b++){
   const x=X+(last-X)*b/n,y=X+(last-X)*(b+1)/n;
   const a=rim(x),c=rim(y),z=edge(x,j+1),v=edge(y,j+1);
   const sun=clip(.517+.38*cos(x*2.71+j));
   const base=mix(0xc79969,0xffde9e,sun),grass=mix(0x789641,0xcfd35c,.213+.481*sun);
   face(g,[x,Y,a],[y,Y,c],[y,Y,v],[x,Y,z],grass,grass,tint(grass,.751),tint(grass,.819));
   face(g,[x,Y,a],[y,Y,c],[y,Y-H-.17,c],[x,Y-H-.17,a],base,base,0x94755f,0xad814b);
   for(let k=0;k<(j===2?2:3);k++){
    const h=Y-k*H/(j===2?2:3),low=h-H/(j===2?2:3)+.029;
    const u=x+.025+.037*r(),w=y-.024-.063*r(),dz=.032+.085*r();
    const m=tint(base,.841+.191*r());
    face(g,[u,h-.023,a+dz],[w,h-.023,c+dz],[w-.031,low,c+dz],[u+.037,low,a+dz],
     tint(m,1.104),m,tint(m,.879),tint(m,.813));
    face(g,[u,h,a-.062],[w,h,c-.066],[w,h-.023,c+dz],[u,h-.023,a+dz],0xf9d998,base,base,0xf9d998)
   }
   if(j===0)glow(ao,x+.413,.007,a+.124,.791,.626,0x292c45,.288)
  }
  for(const x of [X,last]){
   const a=rim(x),b=edge(x,j+1);
   face(g,[x,Y,a],[x,Y,b],[x,-3.36,b],[x,-3.36,a],0xf9e2aa,0xd8af7c,0x82665a,0xbd855b)
  }
  // Continue the retaining wall through the waterline at the point.
  g.panel([X,Y-H,rim(X)],[last,Y-H,rim(last)],[last,-3.78,rim(last)],[X,-3.78,rim(X)],0xb58764,0x71595a);
  if(j===2)g.panel([X,Y,edge(X,3)],[last,Y,edge(last,3)],[last,-3.96,edge(last,3)],[X,-3.96,edge(X,3)],oak,umber)
 }
 for(let j=0;j<6;j++){
  const y=.189*(j+1);
  g.box(4.379,y*.5,-6.441-.346*j,1.307,y,.418,j%2?0xd7ad73:0xddb77f);
  g.box(4.379,y,-6.43-.346*j,1.389,.049,.454,0xf1d198)
 }
}

// Leaf masses, fruit and branches are modelled at three fixed distances.
// The closest trees keep individual waxy leaves; the farthest keep the
// coloured fruitlets inside their silhouettes, with no alpha foliage.
function orchard(o){
 const {part,ao,i,fruit}=o,r=random(57041),trees=part('向阳的柑橘树、花苞和枝杈');
 const far=part('上层的果园和丝柏林');
 const canopy=(g,x,y,z,w,h,d,phase,detail)=>{
  solid(g,detail?9:7,detail?6:4,(a,t)=>{
   const b=(t-.5)*PI,s=sin(b),u=cos(a),v=sin(a),p=.157*sin(3*a+phase)+.097*cos(5*a-phase);
   const f=cos(b)*(1+p),c=clip(.391+.441*s-f*(.237*u+.19*v)+.75*p);
   const mid=mix(0x1f7860,0x679c39,c);
   const col=mix(mix(0x164f52,mid,smooth(c*2.041)),0xd5dc4b,smooth((c-.448)*1.813));
   return [x+w*(u*f-.111*s),y+h*(s+.572*f*p),z+d*v*f,col]
  })
 };
 function tree(x,y,z,h,level,k){
  const g=level===2?trees:far,s=h/3.623,a=1.382*k,lean=.23*sin(a);
  const trunk=[x+lean*s,y+h*.511,z-.082*s],root=[x,y-.095,z];
  g.tube(root,trunk,.196*s,.111*s,0x714327,level===2?8:5);
  if(level===2){
   for(let d=0;d<4;d++){
    const t=d*1.571+a;
    g.tube([x+.441*s*cos(t),y+.007,z+.441*s*sin(t)],[x,y+.26*s,z],
     .032*s,.14*s,0x865235,5)
   }
   glow(ao,x+.453,y+.013,z+.221,2.073*s,1.581*s,0x162e39,.397);
   glow(ao,x+.085,y+.016,z,.512*s,.409*s,0x352b39,.601)
  }
  const n=level===2?6:level===1?4:3;
  for(let j=0;j<n;j++){
   const ang=(j+1)*2.39996+a,u=cos(ang),v=sin(ang),top=j===n-1;
   const w=(.825+.296*r())*s,b=top ? .14*s:.851*s;
   const X=trunk[0]+b*u,Y=y+h*(top ? .928:.689+.087*sin(ang*4)),Z=z+b*v;
   if(!top||level===2)g.tube([x+.182*s*lean,y+h*.36,z],[X,Y,Z],.106*s,.051*s,0x703b2a,5);
   canopy(g,X,Y,Z,w,w*(top ? .845:.796),w*.873,ang,level===2);
   if(level===2)canopy(g,X+.414*w*u,Y+.30*w,Z+.41*w*v,.708*w,.543*w,.661*w,ang+1.36,false);
   for(let f=0;f<(level===2?4:level===1?2:1);f++){
    const az=ang+f*2.137,l=.7+.252*r();
    const xx=X+w*cos(az)*l,yy=Y+.594*w*(r()-.754),zz=Z+.831*w*sin(az)*l;
    const close=level===2;
    const radius=s*((close ? .153:.181)+r()*.05);
    const shade0=f===2?0xf9891c:fruit;
    seed(g,xx,yy,zz,radius,radius*1.097,radius,0xc25514,mix(shade0,0xffef54,.42),close?7:5,close?4:3);
    if(close){
     const base=[xx,yy+.816*radius,zz];
     leaf(g,base,az+.868,.261*s,.146*s,.085*s,f%2?0x439332:0x6ba833);
     leaf(g,base,az-1.538,.28*s,.068*s,.11*s,0xb5c935);
     if(f===1)seed(g,xx-.047*s,yy+.057*s,zz+.124*s,.043*s,.036*s,.037*s,0xffbc37,0xffefae,5,2);
     for(let q=0;q<2;q++){
      const t=az+q*.711;
      leaf(g,[X+w*.756*cos(t),Y-.208*w,Z+w*.717*sin(t)],t+.711,
       .416*s,.342*(r()-.373)*s,.128*s,q?0x80b838:0x488c35)
     }
    }
   }
  }
 }
 // Framing branches stay behind the delivery strip. A broken hedge
 // along either side of the path keeps the first orbit clear.
 tree(-4.345,0,-6.991,3.828,2,3);
 tree(5.837,0,-6.478,3.119,2,1);
 tree(-6.659,0,-3.561,3.746,1,4);
 tree(7.407,0,-3.276,3.841,1,2);
 for(let j=0;j<3;j++){
  const y=1.135+1.327*j;
  for(let k=0;k<(j?6:4);k++){
   const x=(j?1.694:6.127)+2.418*k;
   tree(x,y,edge(x,j)-1.861,2.349+.631*r(),j===0?1:0,j*7+k);
  }
 }
 // Long slim cypresses are built from uneven, overlapping skirts.
 for(const [x,y,z,h] of [[-.132,1.135,-11.206,4.525],[5.755,1.135,-11.74,4.686],
  [-7.559,0,-7.392,4.873],[-6.407,0,-7.193,3.878],[10.791,2.462,-15.04,4.923],
  [4.857,3.789,-18.22,3.625],[7.411,3.789,-18.15,4.632]]){
  beam(far,[x,y-.273,z],[x,y+.31*h,z],.113,umber,5);
  for(let j=0;j<3;j++)canopy(far,x+.028*j,y+h*(.371+.181*j),z,.535-j*.107,.265*h,.514-j*.114,4.6*j,true)
 }
 // The approaching end of the clearing stays sparse and low.
 for(let j=0;j<26;j++){
  const side=j%2?1:-1,x0=side*(4.39+2.942*r()),z=-3.723+r()*10.973;
  if(side>0&&x0<5.26&&z<2.73)continue;
  const near=z>1.48,x=z< -1.32?side*max(5.511,abs(x0)):near?x0+side*(1.3+.22*z):x0;
  const size=near?.61:1;
  canopy(trees,x,near?.076:.161,z,(.712+.387*r())*size,(.389+r()*.428)*size,.731*size,j,false)
 }
}
function facade(o){
 const {part,i,amber,shine}=o,g=part('海蓝百叶与柑橘山墙的白灰房');
 const x=1.912,z=-9.346,y=1.135,w=1.876,ledge=3.89,tip=5.773;
 // Solid shell, limewashed gable, blue shutters and recessed arched door.
 g.box(x,(ledge+y)*.5,z-1.259,w*2,ledge-y,2.518,0xffedbc);
 for(const Z of [z,z-2.518])tri(g,[x-w,ledge,Z],[x+w,ledge,Z],[x,tip,Z],0xf8cb87,plaster,0xfff6d5);
 for(let d of [-1,1]){
  const at=(a,b,h=0)=>[x+d*2.164*a,tip-2.092*a+.185*a*a+h,z+.317-b*3.16];
  face(g,at(0,0,-.122),at(0,1,-.122),at(1,1,-.122),at(1,0,-.122),0xa3472c,clay,umber,oak);
  g.patch(10,38,(u,v,k)=>{
   const ridge=cos(2*PI*9*v);
   return [...at(u,v,.046*ridge),tint(k%2?clay:salmon,1.012-.066*d-.163*ridge)]
  });
  for(const v of [0,1]){
   g.patch(10,1,(u,t)=>[...at(u,v,t ? .071:-.143),t?chalk:0xe7c199])
  }
  face(g,at(1,0,.066),at(1,1,.066),at(1,1,-.143),at(1,0,-.143),salmon,salmon,umber,bronze);
  bend(g,t=>at(t,-.012,.089),.053,clay,7);
  const X=x+1.16*d;
  g.box(X,2.885,z+.032,.701,.961,.077,0xa17253);
  const panes=i>=3?amber:g;
  for(const q of [-1,1]){
   panes.box(X+q*.149,2.869,z+.084,.269,.777,.068,i>=3?0xffcf6e:0x438798);
   g.box(X+q*.422,2.886,z+.127,.202,.874,.134,indigo);
   for(let k=0;k<4;k++)g.box(X+q*.423,2.562+.203*k,z+.194,.17,.131,.046,marine)
  }
  g.box(X,2.386,z+.122,.994,.096,.356,plaster);
  g.box(X,2.553,z+.226,.862,.211,.236,0xb0522c);
  for(let k=0;k<9;k++){
   const X1=X+(k-4)*.0866,Y=2.681+.043*sin(k*3.741),Z=z+.294;
   leaf(g,[X1,Y-.062,Z],k*2.4,.151,.132,.071,k%2?spruce:0x7fae43);
   seed(g,X1,Y+.036,Z,.062,.071,.068,i===2?0xd54572:0xc9254f,k%3?0xff7e96:plaster,5,3)
  }
  if(i>=3)glow(shine,X,2.968,z+.234,.918,.886,0xffab39,.41,1.417)
 }
 beam(g,[x,tip+.102,z+.361],[x,tip+.102,z-2.879],.099,clay,8);
 const door=(t,r)=>[x+r*cos(t*PI),2.54+r*sin(t*PI),z+.107];
 const centre=[x,2.526,z+.094];
 g.box(x,1.85,z+.07,1.033,1.431,.173,marine);
 for(let j=0;j<16;j++){
  tri(g,centre,door(j/16,.534),door((j+1)/16,.534),indigo,blue,marine);
  beam(g,door(j/16,.596),door((j+1)/16,.596),.068,0xfff4d8,5)
 }
 for(const d of [-1,1])g.box(x+.588*d,1.861,z+.142,.142,1.39,.148,chalk);
 for(let j=-3;j<=3;j++)g.box(x+.131*j,1.89,z+.174,.121,1.198,.048,j%2?marine:0x1d7ab1);
 seed(g,x+.262,1.923,z+.251,.059,.061,.066,bronze,gold,7,4);
 // A ceramic orange-slice rosette cast into the gable.
 const Y=4.268,Z=z+.061;
 seed(g,x,Y,Z,.563,.561,.133,marine,blue,16,6);
 seed(g,x,Y,Z+.047,.487,.483,.142,0xffbd4e,chalk,16,6);
 for(let j=0;j<8;j++){
  const p=t=>[x+.388*cos(t),Y+.389*sin(t),Z+.216];
  tri(g,[x,Y,Z+.223],p(j*T/8+.088),p((j+1)*T/8-.088),lemon,rind,j%2?gold:0xffc821)
 }
 // Limestone steps continue up the garden to a little wine cellar.
 const shed=part('上层石砌果窖和赤陶屋瓦');
 const X=6.94,H=2.46,A=-12.973;
 shed.box(X,H+1.088,A-1.614,3.749,2.176,3.218,0xe9b274);
 shed.box(X,H+2.259,A-1.441,4.127,.231,3.719,clay);
 for(let j=0;j<3;j++)shed.box(X+(j-1)*.912,H+1.127,A,.532,1.537,.127,iron)
}

// A single limestone trough with a scooped-out waterline. The water
// leaves the terracotta spout above it and arcs down to the splash point.
function trough(o){
 const {part,i,ao,lowMotion}=o,g=part('白石槽、陶管与蓝釉龙嘴');
 const x=-2.161,z=-6.961,w=1.218,d=.663;
 const profile=[[.867,-.044,0x986c4a],[.951,.061,0xaf8261],[.952,.428,0xd29f6c],
  [1,.511,0xffdd9b],[.998,.64,0xffeab2],[.849,.673,0xfff0c1],[.768,.621,0xcaa373],
  [.763,.43,0x698d71],[.648,.162,0x50736d],[.01,.149,0x50736d]];
 const round=(t,r)=>Math.sign(t)*pow(abs(t),r);
 g.patch(32,profile.length-1,(u,v,k,j)=>{
  const a=T*u,[r,h,c]=profile[j],X=round(cos(a),.616),Z=round(sin(a),.631);
  return [x+w*r*X,h+.011*sin(7*a),z+d*r*Z,tint(c,.986-.122*X-.075*Z+.022*cos(11*a))]
 });
 glow(ao,x+.194,.012,z+.116,1.698,1.017,0x322934,.674);
 const surface=.537;
 g.patch(30,5,(u,v)=>{
  const a=T*u,X=round(cos(a),.61)*v,Z=round(sin(a),.62)*v;
  const shine=clip(.531-.412*X+.188*Z+.216*cos(21*X+3*Z));
  return [x+.816*X*w,surface,z+.814*Z*d,mix(0x086f89,0x83e6cd,shine)]
 });
 const X=x-.197;
 g.turned(X,0,z-.649,[[.334,-.079,oak],[.337,.816,0xe8b671],[.432,.826,0xf5cd82],
  [.318,.943,plaster],[.296,1.471,plaster],[.347,1.51,blue],[.321,1.687,marine],
  [.195,1.844,blue],[.032,1.873,chalk]],12);
 seed(g,X,1.423,z-.373,.22,.226,.109,indigo,blue,10,6);
 beam(g,[X,1.429,z-.344],[X,1.429,z-.075],.108,clay,9);
 beam(g,[X,1.429,z-.146],[X,1.429,z-.054],.128,salmon,10);
 seed(g,X,1.43,z-.039,.098,.097,.022,iron,marine,8,4);
 const water=part('石槽的细流',(n,t,state)=>{
  const k=.972+.193*pulse(state)+(lowMotion?0:.066*sin(8.1*t));
  n.setPosition(X,surface,z-.041);n.setScale(k,1,1)
 });
 water.patch(13,7,(u,v)=>{
  const a=v*T,r=.075-.041*u;
  return [r*cos(a),.898*(1-u*u)+r*sin(a)*u,.389*u+r*sin(a)*(1-u),
   mix(0x23a9bf,0xe8ffeb,clip(.537-.469*cos(a)+.099*sin(4*v)))]
 });
 const hit=part('落水处的圆波',(n,t,state)=>{
  const k=.853+.297*pulse(state)+(lowMotion?0:.117*cos(t*4.174));
  n.setPosition(X,surface+.012,z+.294);n.setScale(k,1,k)
 },true,true);
 for(let j=0;j<2;j++){
  hit.patch(19,1,(u,v)=>{
   const t=T*u,r=.126+.116*j+.024*v;
   return [1.768*r*cos(t),.003,r*.776*sin(t),tint(0xd4ffff,1,.611-.184*j)]
  })
 }
 glow(hit,0,.005,0,.192,.128,0xfff7dd,.822);
 // A small blue ceramic bowl of loose fruit on the raised lip.
 g.turned(x+.712,.626,z+.384,[[.201,0,indigo],[.306,.161,marine],[.308,.229,blue],[.243,.243,chalk],[0,.118,iron]],12);
 for(let j=0;j<5;j++){
  const a=j*T/5;
  seed(g,x+.712+.156*cos(a),.861+.06*sin(2*a),z+.384+.133*sin(a),.111,.113,.113,0xd96315,i===2?lemon:gold,7,4)
 }
}
function medallion(g,x,y,z,r){
 seed(g,x,y,z,.98*r,.973*r,.145*r,bronze,0xffd15b,15,6);
 seed(g,x,y,z+.06*r,.893*r,.889*r,.139*r,lemon,plaster,16,6);
 for(let j=0;j<8;j++){
  const p=t=>[x+.792*r*cos(t),y+.79*r*sin(t),z+.236*r];
  const a=j*T/8;
  tri(g,[x,y,z+.233*r],p(a+.088),p(a+.695),lemon,j%2?gold:rind,gold);
  tri(g,[x,y,z+.233*r],p(a+.646),p(a+.844),plaster,plaster,plaster)
 }
}
function lamp(o,g,x,y,z,r){
 const {amber,shine,i}=o;
 g.turned(x,y,z,[[r*.739,-r*.981,bronze],[r,-r*.833,umber],[r,r*.856,oak],[r*.5,r*1.232,bronze],[0,r*1.342,umber]],8);
 seed(amber,x,y,z,r*1.037,r*1.093,r*1.037,0xff8524,0xfff5ad,8,5);
 glow(shine,x,y,z+r,.61*r*4,.627*r*4,0xffb039,i===4 ? .516:.243,1.279)
}
function crate(g,x,z,n,c,a){
 const w=.717*n,d=.484*n;
 const p=(u,y,v)=>[x+u*cos(a)-v*sin(a),y*n,z+v*cos(a)+u*sin(a)];
 g.box(x,.083*n,z,1.97*w,.166*n,1.961*d,umber,-a);
 for(const s of [-1,1]){
  for(const k of [-1,1])g.box(...p(w*s,.262,d*k),.094*n,.524*n,.094*n,bronze,-a);
  for(const h of [.222,.431]){
   g.box(...p(0,h,d*s),2.123*w,.153*n,.067*n,h>.3?0xe4a75d:0xc37e37,-a);
   g.box(...p(w*s,h,0),.076*n,.163*n,1.968*d,oak,-a)
  }
 }
 for(let j=0;j<8;j++){
  const X=(j%4-1.5)*.311*n,Z=(j<4?-1:1)*.192*n;
  const pos=p(X,.485+.053*cos(j*2.43),Z);
  seed(g,...pos,.166*n,.181*n,.172*n,rind,c,6,3);
  if(j%3===1)leaf(g,[pos[0],pos[1]+.152*n,pos[2]],2.12*j,.252*n,.07*n,.094*n,0x54a13b)
 }
}
function press(o){
 const {part,ao,i,skin,fruit,lowMotion}=o;
 const g=part('木轮榨汁车、铜漏斗和海蓝漆抽屉');
 const x=.955,z=-6.811;
 glow(ao,x+.118,.012,z+.111,1.987,.968,0x33252b,.71);
 g.box(x,.546,z,2.706,.237,1.024,umber);
 g.box(x,.828,z,2.631,.432,.944,jade);
 for(let k=0;k<6;k++){
  const X=x+(k-2.5)*.427;
  g.box(X,.832,z+.477,.408,.41,.063,k%2?0x31836f:0x398f74)
 }
 for(const d of [-1,1]){
  g.box(x+d*1.304,.789,z,.086,.563,1.014,bronze);
  for(const q of [-1,1]){
   const X=x+d*1.018,Z=z+q*.577;
   beam(g,[X,.433,z],[X,.433,Z],.086,iron,7);
   // Broad wheel rim with eight spokes. Both axles rest on the ground.
   if(q>0){
    g.patch(18,6,(u,v)=>{
     const a=T*u,b=T*v,r=.365+.071*cos(b),h=sin(a)*r;
     return [X+r*cos(a),.439+h,Z+.087*sin(b),tint(oak,.926+.196*sin(b)+.256*h)]
    });
    for(let k=0;k<4;k++){
     const a=k*PI/4;
     beam(g,[X-.34*cos(a),.437-.34*sin(a),Z],[X+.34*cos(a),.437+.34*sin(a),Z],.035,0xd89042,5)
    }
    seed(g,X,.437,Z+.073,.131,.129,.076,umber,gold,8,4)
   }else seed(g,X,.422,Z,.42,.42,.089,umber,oak,10,4);
   glow(ao,X,.016,Z,.449,.253,0x342330,.573)
  }
 }
 g.box(x,1.067,z,2.859,.103,1.172,oak);
 g.box(x,1.146,z,2.93,.097,1.223,0xefbe78);
 medallion(g,x,.796,z+.531,.29);
 for(let j=0;j<2;j++){
  const Z=z-.314+j*.461;
  beam(g,[x+1.271,.683,Z],[x+2.089,1.042,Z],.065,oak,7);
  beam(g,[x+1.967,.99,Z],[x+2.159,1.068,Z],.079,bronze,7)
 }
 // The receiver sits to the left of the screw press, under its projecting lip.
 const X=x+.091,Y=1.202,Z=z+.011;
 g.turned(X,Y,Z,[[.464,0,iron],[.431,.108,jade],[.252,.179,iron],[.165,.38,iron],
  [.281,.424,bronze],[.476,.561,0xc1732d],[.468,.641,gold],
  [.331,.682,0xe39324],[.278,.721,0xffcb54],[0,.712,plaster]],17);
 for(const d of [-1,1]){
  const a=X+.437*d;
  g.turned(a,Y,Z,[[.141,0,bronze],[.097,.274,oak],[.088,1.333,0xcd7628],[.124,1.411,bronze],[0,1.513,0xffce5c]],10);
  g.box(a,Y+1.312,Z,.206,.188,.245,iron)
 }
 g.box(X,Y+1.419,Z,1.136,.197,.302,jade);
 g.box(X,Y+1.543,Z,1.196,.059,.309,0xffd076);
 seed(g,X,Y+.746,Z,.271,.276,.269,rind,lemon,12,7);
 g.turned(X,Y+.747,Z,[[.286,.075,plaster],[.279,.21,skin],[.116,.291,bronze],[.057,.322,iron],[.072,.735,iron]],12);
 for(let j=0;j<4;j++)g.turned(X,Y+1.063+.066*j,Z,[[.084,0,bronze],[.081,.033,gold]],8);
 const lip=X-.764;
 beam(g,[X-.281,Y+.536,Z+.221],[lip,Y+.479,Z+.328],.076,bronze,7);
 g.tube([lip,Y+.479,Z+.328],[lip,Y+.434,Z+.328],.089,.046,gold,8);
 const glass=part('榨汁车上的杯口与盛满的橙汁');
 const rimY=Y+.289;
 glass.turned(lip,Y,Z+.329,[[.169,0,marine],[.126,.052,blue],[.187,.281,0xffd377],
  [.184,.326,plaster],[.172,.339,chalk],[.153,.28,lemon],[0,.289,gold]],13);
 const stream=part('压汁机的果蜜',(n,t,state)=>{
  const k=.001+smooth(pulse(state)*1.278)+(victory(state) ? .683:0);
  n.setPosition(lip,rimY,Z+.328);n.setScale(k,1,k)
 });
 stream.turned(0,0,0,[[.072,-.006,gold],[.035,.024,lemon],[.028,.147,gold],[.052,.173,lemon]],8);
 // A horizontal bearing carries the crank. Its axle enters the machine
 // behind the wheel; wheel, handle and spokes form one rigid rotating mesh.
 const crankX=X+.794,crankY=1.954,crankZ=z+.671;
 beam(g,[X+.396,crankY,Z],[crankX,crankY,Z],.079,bronze,7);
 beam(g,[crankX,crankY,Z],[crankX,crankY,crankZ],.106,iron,8);
 let last=0,angle=27+17*i;
 const wheel=part('黄铜手摇轮与胡桃木握把',(node,t,state)=>{
  const dt=clip(t-last,0,.08);last=t;
  if(!lowMotion)angle=(angle-dt*(16+235*pulse(state)+(victory(state)?137:0)))%360;
  node.setPosition(crankX,crankY,crankZ);node.setRotationFromEuler(0,0,angle)
 });
 wheel.patch(24,7,(u,v)=>{
  const a=T*u,b=T*v,r=.429+.069*cos(b),c=clip(.482+.323*sin(b)-.189*cos(a));
  return [r*cos(a),r*sin(a),.077*sin(b),mix(0x9c431f,0xffda60,c)]
 });
 for(let k=0;k<6;k++){
  const a=k*T/6;beam(wheel,[0,0,0],[.409*cos(a),.409*sin(a),0],.046,bronze);
  seed(wheel,.428*cos(a),.428*sin(a),.075,.039,.039,.028,gold,plaster,5,2)
 }
 seed(wheel,0,0,.052,.142,.146,.106,bronze,gold,9,4);
 beam(wheel,[.422,0,0],[.422,0,.268],.054,umber,6);
 seed(wheel,.422,0,.267,.111,.112,.189,umber,0xe88739,8,5);
 // Whole oranges and pressed halves on the counter are local to the cart.
 for(let j=0;j<6;j++){
  const p=[x-1.176+(j%3)*.237,1.337+.126*(j>3),z-.331+.257*(j>2)];
  seed(g,...p,.163,.169,.171,rind,i===2?lemon:gold,7,4);
  if(j>3)leaf(g,[p[0],p[1]+.142,p[2]],.267*j,.272,.136,.118,0x4b903c)
 }
}

// Soft tapered sun shafts pass through the branches. Several low-poly
// lobes form a volume so the light is still visible at both orbit extremes.
function afternoon(o){
 const {i,part,shine,amber,light,lowMotion}=o,r=random(1376),g=part('蓝陶水瓶、收果木箱与暮色花灯');
 const sun=part('穿过树冠的柑橘色日光',null,true,true);
 const dust=part('桔花里的花粉和细小萤火',(n,t,state)=>{
  const u=lowMotion?0:t;
  n.setPosition(.062*cos(1.213*u),.115*sin(.873*u)+.135*pulse(state),.062*sin(u*.78))
 },false,true);
 for(const [x,z,l,w] of [[-3.35,-6.876,5.542,.473],[-2.875,-6.197,4.911,.173],[3.443,-7.119,5.122,.413]]){
  const point=(v,c,s)=>[x-2.247*v+w*(1.74-v)*c,.083+v*l,z-.876*v+w*(1.23-v*.47)*s];
  sun.patch(9,8,(u,v)=>{
   const a=u*T,b=cos(a);
   const alpha=(i===4 ? .024:i===3 ? .083:.056)*pow(max(0,sin(PI*v)),.699);
   return [...point(v,b,sin(a)),tint(light,1,alpha)]
  });
  glow(shine,x,.019,z,w*2.13,w,light,.167);
  for(let j=0;j<10;j++){
   const p=point(r()*.714,(r()-.5)*1.461,(r()-.5)*1.235),a=.013+r()*.029;
   seed(dust,...p,a,a*.922,a*.897,gold,chalk,5,2)
  }
 }
 // The harvest becomes an evening stall over five visits. Keep all
 // merchandise beyond the goal strip or beyond the two front corners.
 if(i===0||i===3||i===4){
  crate(g,-3.562,4.371,.724,o.fruit,.265);
  glow(o.ao,-3.442,.019,4.42,.912,.611,0x33243b,.506)
 }
 if(i>=1){
  crate(g,3.113,-6.41,.822,i===2?lemon:gold,-.197);
  glow(o.ao,3.123,.017,-6.352,1.014,.587,0x39302a,.506)
 }
 if(i===1||i===2||i===4){
  const X=3.644,Z=4.469;
  g.turned(X,0,Z,[[.172,.001,indigo],[.278,.104,marine],[.344,.358,blue],
    [.262,.556,marine],[.152,.604,indigo],[.178,.711,chalk],[.126,.713,iron],[0,.611,indigo]],14);
  bend(g,t=>[X+.168+.288*sin(PI*t),.389+.224*cos(t*PI),Z],.046,marine,7);
  for(let j=0;j<6;j++){
   const a=2.39*j;
   leaf(g,[X,.61,Z],a,.247+.133*r(),.192+.109*r(),.108,j%2?0x78ae2b:spruce)
  }
  glow(o.ao,X,.009,Z,.481,.369,0x322037,.59)
 }
 if(i===2||i>=3){
  const point=t=>[-4.651+5.316*t,3.867-.642*sin(PI*t)-.221*t,-7.328-.973*t];
  bend(g,point,.018,0x71513b,14);
  for(let j=0;j<9;j++){
   const [x,y,z]=point(.093+j*.101);
   if(i>=3&&j%2===1){
    beam(g,[x,y,z],[x,y-.293,z],.018,umber,4);
    lamp(o,g,x,y-.397,z,.156)
   }else{
    const c=j%3===0?o.skin:j%2?plaster:0x24b19b;
    // Two joined faces give each folded pennant depth at grazing angles.
    const bottom=[x+.069,y-.361,z+.137];
    tri(g,[x-.174,y,z],[x,y-.036,z+.056],bottom,c,tint(c,1.166),c);
    tri(g,[x,y-.036,z+.056],[x+.161,y,z-.068],bottom,tint(c,1.13),tint(c,.818),tint(c,.926))
   }
  }
 }
 if(i===4){
  for(let d of [-1,1]){
   const X=d*3.849,Z=-6.491;
   beam(g,[X,0,Z],[X,1.876,Z],.067,oak,6);
   lamp(o,g,X,1.944,Z,.221)
  }
  for(let j=0;j<18;j++){
   const X=6*r()-3,Y=2.41+r()*2.43,Z=-9.714+r()*3;
   seed(amber,X,Y,Z,.021,.023,.019,0xffdd6a,plaster,4,2);
   glow(shine,X,Y,Z,.099,.104,0xffb536,.397,1.27,8)
  }
 }
 // A few pitched leaves trace the final breeze over the equipment,
 // well behind the goal strip. No particles or nodes are created per tick.
 let start=-1;
 const petals=part('装好最后一筐时的橙花',(n,t,state)=>{
  if(victory(state)){if(start<0)start=t}else start=-1;
  const u=start<0?0:clip((t-start)/2.337);
  n.active=u>0&&u<1&&!lowMotion;
  if(!n.active)return;
  n.setPosition(.752*sin(u*PI),3.166-2.519*u,-6.868);
  n.setRotationFromEuler(4*sin(9.467*u),13*cos(u*5.083),.67*sin(4*u));
  const s=smooth(5*u)*smooth((1-u)*4.914);n.setScale(1,s,1)
 });
 for(let j=0;j<23;j++){
  const a=2.399*j;
  leaf(petals,[5.746*r()-3.152,r()*1.747,.717*r()-.289],a,
   .101+r()*.097,.059*cos(13*a),.063,j%3?plaster:lemon)
 }
}

W.locations ||= {};
W.locations.citrus=function(stage){
 const o=studio(stage);
 distant(o);field(o);terraces(o);orchard(o);facade(o);
 trough(o);press(o);afternoon(o);
 return o.finish()
};
})(window.WindSpace);
