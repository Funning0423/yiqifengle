/* 萤灯树谷 · hollow alder, wet moss and an evening creek.
 * The entire slope is one height field. No scenic plates or board plane.
 * Coordinates in metres: +Z faces the player, the room opens toward +Z. */
(function(W){
'use strict';
const {PI,sin,cos,min,max,abs,exp,sqrt,hypot,pow,atan2,floor}=Math,TAU=2*PI;
const {Shape,random,tint,mix,clip,smooth}=W;
const lerp=(a,b,t)=>a+(b-a)*t,fade=(a,b,t)=>smooth((t-a)/(b-a));
const hash=(x,z)=>W.noise(5*x+7,3*z+2);
function wash(x,z){
 const i=floor(x),j=floor(z),u=smooth(x-i),v=smooth(z-j);
 return lerp(lerp(hash(i,j),hash(i+1,j),u),lerp(hash(i,j+1),hash(i+1,j+1),u),v)
}
const sample=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
const blend=(a,b,c,t)=>sample(sample(a,b,t),sample(b,c,t),t);
function cat(q,t){
 const f=clip(t)*(q.length-1),i=min(q.length-2,floor(f)),x=f-i;
 const a=q[max(0,i-1)],b=q[i],c=q[i+1],d=q[min(q.length-1,i+2)];
 return b.map((v,n)=>v+.5*x*(c[n]-a[n]+x*(2*a[n]-5*v+4*c[n]-d[n]+x*(3*(v-c[n])+d[n]-a[n]))))
}
function stroke(g,path,count,around,colour,oval=1){
 let p,axis,next;
 g.patch(around,count,(u,v,i,j)=>{
  if(!i){
   p=cat(path,v);
   const a=cat(path,v-.012),b=cat(path,v+.012),d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]];
   const len=hypot(...d)||1,X=d[0]/len,Y=d[1]/len,Z=d[2]/len;
   const f=axis??(abs(Y)>.86?[1,0,0]:[0,1,0]),dot=X*f[0]+Y*f[1]+Z*f[2];
   axis=[f[0]-X*dot,f[1]-Y*dot,f[2]-Z*dot];const h=hypot(...axis)||1;
   axis=axis.map(n=>n/h);next=[Y*axis[2]-Z*axis[1],Z*axis[0]-X*axis[2],X*axis[1]-Y*axis[0]]
  }
  const a=u*TAU,c=cos(a),s=sin(a),x=axis[0]*c+next[0]*s,y=axis[1]*c+next[1]*s,z=axis[2]*c+next[2]*s;
  const v0=max(.0001,p[3]),v1=1-(1-oval)*y*y;
  return [p[0]+v0*x,p[1]+v0*v1*y,p[2]+v0*z,colour(x,y,z,u,v,p)]
 })
}
function leaf(g,x,y,z,a,h,l,w,root,tip,fold=.24){
 const f=cos(a),s=sin(a);
 // Keep the central rib and share the two sharp ends. Avoid six
 // coincident points and collapsed triangles on every little leaf.
 const start=g.v(x,y,z,root),full=l>.432,n=full?3:2;
 for(let i=1;i<=n;i++){
  const v=i/(n+1),r=w*sin(PI*v)**.71;
  for(let b=-1;b<=1;b++)g.v(x+f*l*v-s*r*b,y+h*v+r*(.42-abs(b)*fold)+.095*l*sin(PI*v),
    z+s*l*v+f*r*b,mix(root,tip,smooth(v+.18-.16*abs(b))));
  const j=start+1+(i-1)*3;
  for(let b=j;b<=j+1;b++)if(i===1)g.indices.push(start,b+1,b);else g.quad(b-3,b-2,b+1,b)
 }
 const end=g.v(x+f*l,y+h,z+s*l,tip);
 g.indices.push(end-3,end-2,end,end-2,end-1,end)
}
function soft(g,x,y,z,w,h,c,alpha,n=14){
 g.patch(n,4,(u,r)=>[x+cos(TAU*u)*w*r,y+sin(TAU*u)*h*r,z,tint(c,1,alpha*(1-r)**2)])
}
function append(g,src,x,y,z,scale,turn=0){
 const start=g.positions.length/3,c=cos(turn),s=sin(turn);
 for(let j=0;j<src.positions.length;j+=3){
  const X=src.positions[j]*scale,Z=src.positions[j+2]*scale;
  g.positions.push(x+c*X+s*Z,y+scale*src.positions[j+1],z-s*X+c*Z)
 }
 for(const c of src.colors)g.colors.push(c);
 for(const i of src.indices)g.indices.push(start+i)
}
function setting(stage){
 const k=clip((stage?.ordinal|0)-1,0,4),night=[0,.19,.38,.7,.89][k],s={grove:true,k,night,reduced:false};
 const parts=[],part=(name,transparent=false,animate)=>{
  const g=new Shape();g.name=name;if(transparent)g.transparent=true;
  if(animate)g.animate=animate;parts.push(g);return g
 };
 const ink=(a,b)=>mix(a,b,night);
 const pale=ink(0xaccab1,0x658ea3),moss=ink(0x94b971,0x578b73),shadow=ink(0x326963,0x254c5a);
 const bark=ink(0x715040,0x514048),rim=ink(0xc78a4e,0x9c7458),wood=ink(0x443738,0x352e40);
 const pond=ink(0x327879,0x245468),air=ink(0xffefd1,0x79acbb);
 const light=0xffce66;
 return {k,s,night,ink,parts,part,pale,moss,shadow,bark,rim,wood,pond,air,light}
}
function grain(g,land=false){
 const p=g.positions,c=g.colors,tex=g.uvs=[];
 for(let i=0,j=0;i<p.length;i+=3,j+=4){
  const x=p[i],y=p[i+1],z=p[i+2];
  if(land)tex.push(.238*x+.044*z,z*.27+x*.033);
  else tex.push(.129*x+.092*z+.059*y,.105*y-.032*z+.038*x);
  c[j]=clip(c[j]*1.044);c[j+1]=clip(c[j+1]*1.035);c[j+2]=clip(c[j+2]*1.057)
 }
 g.pigment=land?'felt':'dapple'
}

// Pressure deforms the actual support grid. Returning vertices are assigned
// their saved values, never integrated from the last frame. UVs stay sewn
// along the four edges. Buffers are local to a single live ChapterSpace.
function spring(s){
 const marks=Array.from({length:7},()=>({x:0,z:0,age:-100,dx:0,dz:0,weight:0}));
 // Final pointer moves can be shorter than a pixel when the piece
 // reaches its travel limit. Weight follows the contact, not the event rate.
 const pressure=new Float32Array(49*49);
 let head=-1,due=-1;
 const brush={
  held:false,stamp:0,marks,depth:0,
  clear(){
   head=-1;due=-1;this.held=false;this.depth=0;this.stamp++;
   for(const p of marks)p.age=-100
  },
  press(x,z,t){
   const a=this.held?marks[head]:null,dx=a?x-a.x:0,dz=a?z-a.z:0,len=hypot(dx,dz);
   if(!a||len>.077){
    if(a)a.age=t;
    head=(head+1)%marks.length
   }
   const q=marks[head];q.x=x;q.z=z;q.age=t;
   if(!a){q.dx=0;q.dz=0}
   else if(len>.007){q.dx=dx/len;q.dz=dz/len}
   this.held=true;due=t+.52;this.stamp++
  },
  lift(t,accept=false){
   if(!this.held)return;
   marks[head].age=t;this.held=false;due=t+(accept?.37:.52);this.stamp++
  },
  apply(src,pos,col,t){
   pos.set(src.positions);col.set(src.colors);this.depth=0;
   pressure.fill(0);let any=false;
   for(let j=0;j<marks.length;j++){
    const p=marks[j],hold=this.held&&j===head;
    const wait=max(0,t-p.age);
    const a=hold?1:s.reduced||t>=due?0:(1-smooth(wait/.424))*(this.held?.73:.96);
    p.weight=a;if(a<=.0008)continue;
    any=true;
    const L=max(1,21+floor(p.x*6)),R=min(47,27+floor(p.x*6));
    const A=max(1,21+floor(p.z*6)),B=min(47,27+floor(p.z*6));
    for(let row=A;row<=B;row++)for(let i=L;i<=R;i++){
     const id=row*49+i,k=id*3,m=id*4;
     const x=src.positions[k]-p.x,z=src.positions[k+2]-p.z,d=x*x+z*z;
     if(d>.232)continue;
     const f=a*(1-smooth(d/.232))*(1-1.72*d);
     if(f<=pressure[id])continue;
     pressure[id]=f;
     const deep=(s.reduced?0:.048)*f;
     pos[k+1]=src.positions[k+1]-deep;
     const r=deep*1.41;pos[k]=src.positions[k]+r*p.dx;pos[k+2]=src.positions[k+2]+r*p.dz;
     const l=1+f*(-.315+.13*(x*.743-z*.72));
     col[m]=src.colors[m]*l;col[m+1]=src.colors[m+1]*l;col[m+2]=src.colors[m+2]*(.66+.34*l);
     this.depth=max(this.depth,deep)
    }
   }
   return any
  }
 };
 return brush
}
W.mountMoss=function(view,g,mat,parent){
 const {cc}=view,b=view.art.summer.prints;
 if(!cc.utils?.MeshUtils?.createDynamicMesh)return view.draw(g.name,g,mat,parent);
 const positions=new Float32Array(g.positions),colors=new Float32Array(g.colors);
 const geo={positions,colors,uvs:new Float32Array(g.uvs),indices16:new Uint16Array(g.indices),
  minPos:new cc.Vec3(-4.12,-.69,-4.12),maxPos:new cc.Vec3(4.12,.72,4.12)};
 const mesh=view.own(cc.utils.MeshUtils.createDynamicMesh(0,geo,undefined,{
  maxSubMeshes:1,maxSubMeshVertices:positions.length/3,maxSubMeshIndices:geo.indices16.length}));
 const node=view.draw(g.name,mesh,mat,parent),render=node.getComponent(cc.MeshRenderer);
 let active=false,stamp=-1;
 b.updates=0;
 view.moving.push({n:node,run:(n,t)=>{
  if(stamp===b.stamp&&(!active||b.held&&b.marks.every(p=>t-p.age>.45)))return;
  stamp=b.stamp;active=b.apply(g,positions,colors,t);
  mesh.updateSubMesh(0,geo);render.onGeometryChanged();b.updates++
 }});
 return node
};

// A rounded bend in a single stream. Both banks, the saturated moss
// and the water use this distance field in the same local metric.
function river(x,z){
 const a=-z-5.79+.31*sin(x*.76)+.12*sin(x*1.32),b=x-5.34+.28*cos(.91*z)+.11*sin(.49*z);
 return .5*(a+b+sqrt((a-b)*(a-b)+1.36))
}
function pathX(z){return -4.35+3.42*(1-fade(-8.35,-3.22,z))+.36*sin(z*1.071)}
const edge=(x,z)=>fade(3.47,4.65,max(abs(x),abs(z)));
function bed(x,z){
 const creek=abs(river(x,z));
 const hill=.14+.25*wash(.62*x,.58*z)+.076*sin(2.3*x-z)+.044*cos(x*1.4+2*z);
 const dist=hypot(x,z*.79),soft=fade(5.76,15.4,dist);
 const swell=wash(x*.124+.18*z,.13*z)*.54+wash(.091*x+.102*z,z*.07)*.46;
 const mound=lerp(wash(x*.312,z*.283),swell,soft);
 const rough=fade(5.63,13.31,abs(x))*(.39+.927*mound)+fade(10.5,19.4,-z)*(.96+1.31*swell)
  +fade(5.61,13.53,z)*(.041+.611*swell);
 const h=(.32-.27*soft)*hill+rough+.113*fade(4.6,7.4,-z);
 return edge(x,z)*lerp(-.48-.12*wash(x,z),h,fade(.218,1.11,creek))
}
function ground(o){
 const {ink,part,moss,shadow,pale,rim,night,s}=o;
 const field=part('苔坡 · 林泉'),R=random(532042);
 const burnt=ink(0xa88860,0x6c675a),sand=ink(0xe3c591,0xbca57a);
 const warm=ink(0xd1ce72,0x92ad6a),cold=ink(0x417762,0x235964);
 const lichen=ink(0x568960,0x367164),clay=ink(0x866444,0x514951);
 const light=(x,z)=>{
  const d1=(x+.31*z+.57),d2=(x-.53*z-1.18);
  return clip(.14+.82*exp(-.129*d1*d1-.086*(z+.4)**2)+.28*exp(-.66*d2*d2-.26*(z-2.1)**2))
 };
 function colour(x,z,H){
  const distant=fade(6,15.3,hypot(x,z*.86));
  const broad=wash(.218*x-.123*z,z*.275);
  const t=lerp(wash(.52*x-.21*z,z*.77),broad,.843*distant);
  const d=lerp(wash(x*1.45+z*.98,z*1.74),.452+.113*broad,distant),e=lerp(wash(4.3*x,4.1*z),.5,distant);
  const b=edge(x,z),v=river(x,z),bank=abs(v);
  let patch=light(x,z)*.64+t*.26+d*.1;
  const shade=fade(3.73,7.87,hypot(x*.91,z*.707))*.41;
  const rays=fade(.32,.77,.71*t+.29*d);
  const glade=clip(.253+.551*patch+.105*rays-.189*b-shade);
  const spots=smooth((.47*t+.42*d+.11*e-.38)*3.8);
  let c=mix(shadow,moss,glade);
  c=mix(c,warm,.051+.096*spots+.112*patch*rays+.19*b*rays);
  c=tint(c,.981+.059*e-.045*t+.016*sin(z*14+.6*d));
  const path=fade(.78,.32,abs(x-pathX(z))+.22*d+.06*e-.08);
  c=mix(c,mix(burnt,sand,.39+.36*t+.21*d),path*fade(-9.31,-7.66,z)*fade(1.41,-2.11,z)*fade(.72,1.11,bank));
  c=mix(c,mix(clay,cold,.51+.45*d),1-fade(.41,.99+.145*t,bank));
  c=mix(c,lichen,.25*fade(.69,1.19,bank)*fade(2.41,1.33,bank));
  const pools=fade(.328,.724,broad*.71+.29*wash(.072*x,.106*z));
  c=mix(c,mix(cold,mix(moss,pale,.28),pools),distant*.69*fade(.9,1.71,bank));
  const root=exp(-.316*(x+.57)**2-.353*(z+8.59)**2);
  c=mix(c,mix(0xe29143,0xffdb73,t),root*.71);
  return c
 }
 // Six samples per metre through the 49 cells, with an irregular relief of
 // moss around them. The outer edges are hidden under the river banks.
 // These strips are cut along existing vertex rows of the same surface.
 // Only the vertices that can bend under a finger go in the dynamic buffer.
 // Less tessellation in the distance. Shared boundary coordinates
 // also feed the distant fan, so this does not leave a T-junction.
 const coordinate=i=>i< -36?-6+(i+36)/3:i>36?6+(i-36)/3:i/6;
 function area(g,x0,x1,z0,z1){
  g.patch(x1-x0,z1-z0,(u,v,i,j)=>{
   const x=coordinate(i+x0-54),z=coordinate(j+z0-63),h=bed(x,z);
   return [x,h,z,colour(x,z,h)]
  })
 }
 area(field,0,108,0,39);area(field,0,108,87,114);
 area(field,0,30,39,87);area(field,78,108,39,87);
 const heart=part('会回弹的苔藓');area(heart,30,78,39,87);
 heart.soil=true;
 for(const g of [field,heart])grain(g,true);
 // A distant sloping floor carries the cedar trunks beyond this grove.
 const apron=part('远苔坡');
 function wing(side){
  // Continue all four boundaries of the fine triangulation. Longer
  // faces start only beyond the garden, with common corner vertices.
  const lateral=side%2;
  apron.patch(lateral?114:108,22,(u,v,i)=>{
   const q=v*(.128+.872*v),w=12+q*42,a=-15-39*q,b=11+43*q;
   const x=lateral?(side===1?w:-w):lerp(-w,w,(coordinate(i-54)+12)/24);
   const z=lateral?lerp(a,b,(coordinate(i-63)+15)/26):(side===0?a:b);
   const y=bed(x,z),c=colour(x,z,y);
   return [x,y,z,mix(c,ink(0x5d9584,0x4d7e7a),.753*smooth(q))]
  })
 }
 for(let i=0;i<4;i++)wing(i);
 grain(apron,true);
 const tufts=part('细苔芽'),flower=part('草间星点');
 for(let i=0;i<1080;i++){
  const x=R()*16-8,z=R()*17-9.7,h=bed(x,z),b=edge(x,z);
  if(abs(river(x,z))<.876||h<-.062)continue;
  const d=hypot(x-Math.round(x),z-Math.round(z));
  if(!b&&d<.416||b&&z<0&&abs(x-pathX(z))<.392)continue;
  const t=wash(x*1.51,z*1.37),M=R();
  if(!b&&(M<.761||t<.472)||b&&t<.34)continue;
  const a=-.56+R()*1.2,w=(.016+R()*.035)*(1+b*1.39);
  const low=mix(cold,moss,.29),tip=mix(moss,warm,.29+.68*R());
  const n=b&&t>.675?3:2;
  for(let j=0;j<n;j++)leaf(tufts,x,h-.012,z,a+j*2.03,w*(.65+R()*.72),w*(.41+R()*.71),w*.367,low,tip);
  if(b>.8&&t>.585&&M>.48)flower.ball(x,h+w*.75,z,w*.45,w*.38,w*.47,R()>.65?0xffd07b:0xe2edc0,5,3)
 }
}

function creek(o){
 const {ink,part,night,shadow,moss,pale,pond,s}=o,R=random(21119);
 const lake=part('淙淙 · 树谷溪流'),water=ink(0x589e9b,0x338589),foam=ink(0xb6d7b4,0x87c7b9);
 const stone=part('青岩和溪石'),high=ink(0xa8aa84,0x6a8d88),dark=ink(0x374f4b,0x344453);
 const Y=-.192;
 // Sample an open L-shaped strip in two patches. Its full outer edges
 // disappear under the bank. Rock faces intersect the actual water level.
 const sheet=(a,b,c,d,n,m)=>lake.patch(n,m,(u,v)=>{
   const x=lerp(a,b,u),z=lerp(c,d,v),f=abs(river(x,z)),k=wash(.74*x,1.53*z);
   const tint1=mix(pond,water,clip(.24+.62*k+.09*cos(1.7*x+z)));
   const reflection=(1-fade(.36,1.94,abs(x+.84+sin(z*4.1)*.142)))*(.24+.072*cos(z*26))*night;
   const c0=mix(tint1,0xffc97a,reflection);
   const wet=mix(c0,foam,.61*fade(.274,.696,f)+.07*wash(6*x,11*z));
   return [x,Y,z,wet]
  });
 sheet(-54,-12,-7.61,-3.43,34,8);sheet(3,7.06,10.67,54,8,37);
 sheet(-12,3.0,-7.49,-3.52,97,28);sheet(3,7.06,-7.49,10.67,27,108);
 function boulder(x,z,w,d,h,base){
  const a=R()*TAU,k=R()*.21+.79;
  stone.patch(w>.25?9:7,w>.25?5:3,(u,v)=>{
   const angle=u*TAU+a,l=sin(PI*(.06+.87*v))*(1+.09*sin(3*angle+a));
   const X=cos(angle)*l,Z=sin(angle)*l;
   const lit=clip(.143+.74*v-.25*X-.12*Z);
   return [x+w*X,base+h*(v-.29+X*.08-Z*.07),z+d*Z,tint(mix(dark,high,lit),k)]
  })
 }
 for(let i=0;i<142;i++){
  const z=lerp(-7.41,8.37,R()),x=lerp(-9.6,7,R()),d=abs(river(x,z));
  if(d<.39||d>1.5||z< -3.5&&abs(pathX(z)-x)<.77)continue;
  const r=.08+R()*.27;
  for(let j=0;j<4;j++){
   const X=x+R()*.59-.29,Z=z+R()*.44-.22;
   boulder(X,Z,r,r*(.61+R()*.33),r*(.67+.34*R()),max(Y-.065,bed(X,Z)))
  }
 }
 const walkway=part('山涧苔石');
 // Low stepping stones rather than a handrail over the back row.
 for(let j=0;j<6;j++){
  const z=-4.47-j*.477,x=pathX(z),y=.09+.088*sin(j*.53);
  boulder(x,z,.531+.061*R(),.253,.57,y-.389);
  walkway.patch(13,2,(u,v)=>{
   const a=TAU*u,r=v*(.96+.049*sin(3*a+j));
   return [x+.467*r*cos(a),y+.013-.047*v*v,z+.204*r*sin(a),
    mix(ink(0xbfc298,0x84aa9f),high,.66*v)]
  })
 }
 const bright=ink(0xf9f7c6,0xd4f0c3);
 for(let j=0;j<3;j++){
  const g=part('涧光 · '+j,true,(n,t,v)=>{
   const a=t*.79+j*TAU/3;
   const k=s.reduced?0:sin(a);
   n.setPosition(.071*k,0,.067*k);
   g.opacity=s.reduced?.58:.55+.33*cos(a+.29)
  });
  g.opacity=.67;
  for(let i=0;i<141;i++){
   const lower=R()<.43,u=R()*14-10.04;
   let x=lower?5.34-.28*cos(u*.91)+(R()-.5)*.927:u,z=lower?u+6:-5.79+.31*sin(.76*x)+(R()-.5)*.96;
   if(abs(river(x,z))>.56||x>6.4||z>9)continue;
   const a=(lower?1.21:.21)+.12*sin(x),w=R()*.241+.071;
   g.patch(3,1,(u,v)=>{
    const L=w*(u-.5),B=(v-.5)*(.009+sin(u*PI)*.024);
    return [x+cos(a)*L-sin(a)*B,Y+.012+.001*j,z+sin(a)*L+cos(a)*B,tint(bright,1,sin(PI*u)*.94)]
   })
  }
 }
}

const AX=-.53,AZ=-11.43,FZ=-9.03;
function hollow(o){
 const {s,k,ink,part,wood,rim,bark,moss,light,night,shadow}=o;
 const g=part('老赤杨 · 树洞'),pool=part('树洞投下的暖光',true),R=random(11733);
 const archHeight=1.668,doorRadius=1.083,top=archHeight+doorRadius;
 const crown=y=>clip((max(y,0)-archHeight)/doorRadius);
 const half=y=>Math.acos(crown(y))*.287+.103*sqrt(1-crown(y)**2);
 function point(u,y){
  const fade=exp(-y*.481),foot=2.036+.76*fade+.14*cos(y*.807);
  const a=half(y)+(TAU-2*half(y))*u;
  const flute=.107*sin(a*8+.24*y)+.056*sin(a*17-.44*y)+.023*cos(28*a+.7*y);
  const r=foot+flute+.112*sin(3*a+.71*y)+.28*fade*sin(a*5);
  const X=r*sin(a)+.25*sin(.421*y)-.16*sin(.31*y);
  const Z=r*cos(a)+.27*cos(.37*y)-.19;
  const honey=1-fadeIn(0,1.84,hypot(X*.744,y-1.44));
  let c=mix(wood,bark,.24+.61*(.54-.43*sin(a)+.07*cos(a))+.143*sin(.742*y-a*7)+.67*flute);
  c=mix(c,rim,(.26+.11*sin(y*2.6+a*3.41))*smooth(flute*4+.47)+.18*honey);
  if(y<1.16)c=mix(c,moss,.27*fadeIn(1.16,.08,y)*smooth(.49+flute*3));
  return [AX+X,y,AZ+Z,c]
 }
 function fadeIn(a,b,v){return smooth((v-a)/(b-a))}
 const height=v=>v<=.44?-.25+(top+.25)*(1-(1-v/.44)**1.55):top+12.65*(v-.44)/.56;
 g.patch(96,52,(u,v)=>point(u,height(v)));
 // Dressed wood lines the genuine opening and turns into the recess.
 const arch=(sign,a,y,z=FZ)=>[AX+sign*a,y,z];
 function jamb(u,side){
  const v=u<.54?-.13+1.798*u/.54:archHeight+doorRadius*sin(.5*PI*(u-.54)/.46);
  return arch(side,doorRadius*sqrt(1-crown(v)**2),v)
 }
 for(const side of [-1,1]){
  g.patch(28,3,(u,v)=>{
   const pos=jamb(u,side),a=point(side<0?1:0,pos[1]);
   return [...sample(a,pos,v),mix(a[3],wood,smooth(v))]
  });
  g.patch(28,5,(u,v)=>{
   const p=jamb(u,side);return [p[0],p[1],p[2]-.92*v,mix(bark,0x502c27,v)]
  });
  const knots=Array.from({length:10},(_,i)=>[...jamb(i/9,side),.096+.014*sin(i*2.818)]);
  stroke(g,knots,32,12,(x,y,z,u,v)=>mix(bark,0xf3bc63,clip(.29-.18*x+.29*y+.43*z+.05*sin(v*33))));
 }
 // Round loft light. The sill returns into the curved bark. The four
 // panes sit behind a lip rather than on the forward rim.
 const loft=part('树梢的小窗'),cx=AX-.101,cy=5.283,cz=FZ-.253;
 const lamp=(u,r,depth)=>[cx+r*cos(TAU*u),cy+r*sin(TAU*u),cz+depth];
 const edge=[[.724,-.96,wood],[.728,-.08,wood],[.683,.062,bark],[.646,.136,rim],
             [.562,.146,0xc78d51],[.533,.114,0x90572d],[.518,.001,0x794127]];
 loft.patch(38,edge.length-1,(u,v,i,j)=>{
  const [r,z,c]=edge[j];
  return [...lamp(u,r,z),tint(c,.931+.22*sin(TAU*u)-.11*cos(TAU*u))]
 });
 loft.patch(38,5,(u,v)=>{
  const p=lamp(u,.519*v,.014+.023*(1-v*v));
  return [...p,mix(ink(0xffe6a0,0xfff0a2),ink(0xed9739,0xec8c36),.51*v*v+.218*(p[1]-cy)+.132)]
 });
 const inset=(x,y)=>[cx+x,cy+y,cz+.067];
 loft.tube(inset(-.526,.054),inset(.526,.054),.041,.038,0xc99149,8);
 loft.tube(inset(-.072,-.525),inset(-.072,.527),.039,.041,0xbc8343,8);
 loft.box(cx,cy-.674,cz-.081,1.66,.126,.601,bark);
 for(const sign of [-1,1]){
  for(let i=0;i<5;i++){
   leaf(loft,cx+sign*.646,cy-.612,cz+.122,sign<0?2.78-.218*i:.32+.226*i,
    .141+.268*sin(.81*i),.44-i*.042,.128,shadow,mix(moss,0xb7c371,.013+i*.154))
  }
 }
 soft(pool,cx,cy,cz+.094,1.49,1.434,0xffb439,.173+.43*night);
 soft(pool,cx,cy,cz+.157,2.43,2.478,0xffb542,.131*night);
 const back=part('灯火里的门厅');
 back.patch(30,9,(u,v)=>{
  const x=2*u-1,t=archHeight+doorRadius*sqrt(1-x*x);
  return [AX+doorRadius*x,-.11+(t+.11)*v,FZ-.873,mix(0x814226,0xffe795,clip(.782+.174*v-.659*x*x-.157*cos(2.44*v)-.092*cos(x*5.24)))]
 });
 back.box(AX,.075,FZ-.17,2.32,.177,1.53,0xab6a38);
 // The first mailbox already sits inside the return of the jamb.
 // Light falls along the floor and the small shelf as the doors swing.
 const letterbox=part('门后的信笺架');
 const shelfZ=FZ-.638;
 for(const dx of [-.533,.533]){
  letterbox.box(AX+dx,.527,shelfZ,.081,.756,.374,0x995028);
  letterbox.box(AX+dx,.957,shelfZ,.105,.126,.333,0x9a4921)
 }
 letterbox.box(AX,.861,shelfZ,1.3,.116,.467,0xab6134);
 letterbox.box(AX,.377,shelfZ,1.075,.078,.263,0xc98842);
 for(let j=0;j<3;j++){
  const y=.442+.074*j;
  letterbox.box(AX-.147,y,shelfZ,.58,.077,.301,j%2?0xf8dc95:0x83997b,-.18*j)
 }
 append(letterbox,W.treeLantern(),AX+.253,.91,shelfZ,1.141);
 soft(pool,AX+.255,1.176,shelfZ+.33,.743,.77,0xffd65a,.73);
 letterbox.tube([AX-.293,.949,shelfZ],[AX-.38,1.434,shelfZ-.024],.056,.009,0x7b5b39);
 for(let j=0;j<3;j++)leaf(letterbox,AX-.328,1.057+j*.084,shelfZ,j%2?.26:2.77,.179,.28,.103,0x626535,0xb0b055);
 letterbox.turned(AX-.312,.915,shelfZ,[[.081,0,0x50534c],[.147,.145,0x477c78],[.086,.217,0x8ca578]],12);
 for(let j=0;j<3;j++){
  const w=1.29+.14*j,y=.157-j*.054,z=FZ+.24+j*.39;
  back.box(AX,y,z,w*2,.194,.43,ink(0xc38c55,0xa87047));
  for(const v of [-1,1])back.ball(AX+v*(w-.077),y+.095,z,.036,.018,.034,0x513c2b)
 }
 for(const sign of [-1,1]){
  const name=sign<0?'左扉':'右扉';
  const panel=part(name,false,(node,t,v)=>{
   const end=s.exitAt<0?0:s.reduced?1:fade(.4,2.07,t-s.exitAt);
   const hint=s.tapped<0?0:sin(PI*clip((t-s.tapped)/2.4))*.038;
   s.open=k===4?end:0;
   const angle=sign*(2.86+night*3.2+77*s.open+(s.reduced?0:43*hint));
   node.setPosition(AX+sign*(doorRadius-.024),0,FZ-.089);
   node.setRotationFromEuler(0,angle,0)
  });
  for(let j=0;j<5;j++){
   const d=doorRadius/5;
   const X=u=>-sign*(j+.03+.94*u)*d;
   const H=x=>archHeight+doorRadius*sqrt(max(0,1-(1-abs(x)/doorRadius)**2))-.04;
   panel.patch(6,9,(u,v)=>{
    const x=X(u),y=lerp(.185,H(x),v);
    let c=mix(wood,ink(0x968353,0x886443),.52+.203*sin(j*6.9)+.057*sin(u*9+.49*v));
    c=mix(c,0xffad46,.29*smooth((abs(x)-.52)*1.61));
    return [x,y,.051+.019*sin(u*PI),c]
   });
   panel.panel([X(0),.185,.04],[X(1),.185,.04],[X(1),H(X(1)),.04],[X(0),H(X(0)),.04],wood)
  }
  for(const y of [.53,1.68]){
   panel.box(-sign*.274,y,.083,.51,.074,.048,0x4f3f32);
   panel.ball(-sign*.469,y,.117,.043,.04,.028,0xc19953,9,6)
  }
  panel.ball(-sign*.892,1.161,.124,.071,.071,.081,0xebae52,12,8);
 }
 pool.fade(AX,.229,FZ+1.073,1.53,.776,light,.41,26);
 for(const v of [-1,1])soft(pool,AX+.47*v,1.72,FZ+.125,1.43,1.87,0xffab46,.23);
 W.brushSurface(g,'plank',.39)
}

function roots(o){
 const {s,part,bark,wood,rim,moss,shadow,ink,k}=o;
 const g=part('裸根和青藤'),green=part('林下的蕨叶'),R=random(99105);
 const tap=(x,y,z,u,v,p)=>mix(mix(wood,bark,clip(.54+.52*y-.27*x+.12*sin(39*u+v*4))),moss,
   .75*smooth((y-.59)*3+.25*cos(18*v+2*u))+.15*smooth(v));
 const root=(side,w,zz,X,Z,bias)=>{
  const q=[[AX+side*1.29,3.71,AZ+1.116,1.01],
   [AX+side*1.843,1.65,AZ+1.514,w*.89],
   [AX+side*2.512,.678,zz,w*.63],
   [X*.83,bed(X*.83,Z-.58)+.094,Z-.58,w*.303],
   [X,bed(X,Z)-.106,Z,w*.052]];
  stroke(g,q,25,15,tap,.86);
  const arm=cat(q,.57);
  stroke(g,[arm,[arm[0]+1.5*side,arm[1]*.63,arm[2]-.48,.36],
   [arm[0]+3.1*side,.151,arm[2]-1.2,.213],[arm[0]+4.1*side,.07,arm[2]-.43,.03]],17,9,tap);
  for(let i=0;i<3;i++){
   const r=cat(q,.39+.113*i);
   const curve=[];
   for(let j=0;j<6;j++){
    const p=cat(q,.09+.119*j),t=bias+.68*i+.42*sin(1.31*j);
    curve.push([p[0]+p[3]*side*cos(t)*1.023,p[1]+sin(t)*p[3]*.83,p[2]+p[3]*cos(t)*.39,.091*(1-j*.166)])
   }
   stroke(g,curve,16,5,(x,y,z)=>mix(wood,rim,.52+.345*y))
  }
 };
 root(-1,1.35,-8.99,-5.62,-7.50,.977);
 root(1,1.42,-8.86,4.707,-7.38,1.18);
 const high=ink(0xc1ce78,0x639875);
 function fern(x,z,size){
  const y=bed(x,z),l=5+floor(R()*3);
  if(y<-.05)return;
  for(let i=0;i<l;i++){
   const a=i*TAU/l+R()*.8;
   leaf(green,x,y-.04,z,a,size*(.31+R()*.37),size*(.36+R()*.61),size*(.119+.055*R()),shadow,mix(moss,high,R()),.52)
  }
 }
 for(let i=0;i<146;i++){
  const sign=R()<.5?-1:1,z=R()*13.55-8.98,x=sign*(4.21+R()*2.51);
  if(abs(pathX(z)-x)<.58&&z<0||abs(river(x,z))<.84)continue;
  fern(x,z,min((abs(x)-3.71)*.641,.236+.542*R()))
 }
 for(let side of [-1,1]){
  for(let i=0;i<12;i++)fern(AX+side*(1.64+R()*2.63),-9.01+R()*1.79,.42+R()*.63)
 }
 // Broad-leaf understory stays below the lowest orbit sightline.
 const lower=part('坡沿的圆叶'),bloom=part('野草莓花'),tuft=random(12791);
 for(let i=0;i<125;i++){
  const a=tuft()*TAU,r=5.864+tuft()*8.44;
  const x=r*sin(a),z=r*cos(a),c=bed(x,z),b=abs(river(x,z));
  if(b<1.05||z<-5||z<1&&abs(x-pathX(z))<.48)continue;
  const depth=fade(5.64,12.5,r);
  const offset=.28+.26*depth,spread=.221+.55*depth;
  for(let j=0;j<4;j++){
   const X=x+spread*sin(j*2.531)*tuft(),Z=z+spread*cos(j*2.531)*tuft(),Y=bed(X,Z);
   if(Y<-.05||abs(river(X,Z))<.984||hypot(x,z)<5.77)continue;
   const q=.43+.81*tuft(),size=offset*q,light=mix(moss,high,.73*tuft());
   for(let n=0;n<3;n++){
    const dir=a+2.27*n+tuft()*.591;
    leaf(lower,X,Y-.029,Z,dir,size*(.46+.202*tuft()),size*(.67+.353*tuft()),size*.278,mix(shadow,moss,.217),light,.34)
   }
   if(j===1&&tuft()<.66){
    const y=Y+size*.61;
    bloom.tube([X,Y-.042,Z],[X,y,Z],.018,.021,moss,5);
    for(let h=0;h<5;h++){
     const s=sin(h*TAU/5),c=cos(h*TAU/5);
     bloom.panel([X,y,Z],[X+c*.068+s*.046,y+.012,Z+s*.068-c*.046],
       [X+c*.106,y+.032,Z+s*.106],[X+c*.068-s*.046,y+.012,Z+s*.068+c*.046],0xd6dfba,0xfff5cf)
    }
    bloom.ball(X,y+.019,Z,.034,.025,.035,0xffbe51,5,3)
   }
  }
 }
 W.brushSurface(g,'plank',.48);grain(green);grain(lower)
}
function canopy(o){
 const {part,s,night,ink,shadow,pale,moss,wood,rim,bark}=o;
 const air=ink(0xaed1c0,0x608890),blue=ink(0x396e6a,0x23455d),gold=ink(0xe0d273,0x8da365);
 const R=random(2224),forest=part('山谷 · 林间的光'),branches=part('老赤杨 · 分枝');
 const leaves=part('赤杨的树冠'),curtain=part('垂落的藤叶'),glass=part('枝隙的斜光',true);
 const sun=ink(0xf5e0a1,0x97d1c6);
 function clump(g,x,y,z,r,h,d,a,b,level){
  g.patch(level,g.name==='新叶'?3:level<10?4:5,(u,v)=>{
   const t=u*TAU,p=(v-.5)*PI,f=cos(p)*(1+.145*sin(3*t+1.3*y)+.085*cos(5*t+x)),n=sin(p);
   const X=cos(t)*f,Z=sin(t)*f;
   const l=clip(.564+.391*n-.24*X-.154*Z+.082*sin(5*t+1.323*z));
   return [x+X*r,y+h*(n+.069*f*sin(t*4.32+z*3))+r*X*.174,z+Z*d,mix(a,b,smooth(l))]
  })
 }
 // Counter-rotated groups of distant trunks form parallax through the gaps.
 for(let j=0;j<3;j++)for(let i=0;i<22;i++){
  const t=(i+R()*.85)*TAU/22,r=(cos(t)<.106?43.3:24.7)+j*6.9+R()*3.8,X=r*sin(t),Z=-r*cos(t),w=.34+R()*.91;
  const shade=clip(.14+.205*j+.14*R()),low=mix(blue,air,shade),high=mix(shadow,air,shade+.096);
  const h=10.7+R()*11;
  stroke(forest,[[X,-1,Z,w*1.43],[X-.64,7,Z,w],[X+R()*4-2,h+1,Z+1,w*.264]],5,7,
   (x,y,z,u,v)=>tint(low,.939+.106*cos(6*u)+.127*v));
  clump(forest,X,1.23,Z,4.7,1.81+2.9*R(),3.1,high,mix(moss,air,.41+shade*.55),7);
  clump(forest,X+.7,h,Z,5.9,3.45,5.55,low,high,8);
  clump(forest,X+2,19.8,Z,6.46,6.367,5.37,low,high,8);
  if(j===0)clump(forest,X,6.45+2.1*R(),Z,3.4,2.12,3.16,mix(blue,shadow,.27),moss,8)
 }
 const boughs=part('枝间 · 柔光'),tips=part('新叶'),bud=random(2333);
 // Lower, distant thicket across the gaps in the canopy. Leave a
 // narrow passage of daylight between the contrasting foliage masses.
 for(let j=0;j<22;j++){
  const t=(j+.237*bud())*PI/21-.5*PI;
  const x=19.86*sin(t),z=-17.45*cos(t)-3.912,h=1.87+1.13*bud(),d=bud();
  const base=mix(shadow,air,.27+.056*d),top=mix(moss,air,.53);
  clump(forest,x,h,z,2.23+bud()*.71,2.24+bud(),2.63,base,top,9);
  if(j%2===0)clump(forest,x+.54,h+1.48+d,z+.34,1.31,1.68,1.29,mix(base,air,.091),top,8)
 }
 const branchColour=(x,y,z,u,v)=>mix(mix(wood,bark,.57+.382*y),rim,.14+.193*cos(39*u+v*3));
 for(const side of [-1,1]){
  for(let j=0;j<5;j++){
   const x=side*(7.68+j*.73+.65*R()+3.21*fade(2,-.16,j)),z=-5.949-2.881*j-R()*1.73-2.918*fade(2,-.16,j);
   const w=.56+.38*R(),height=12+3*R(),lean=side*R();
   const leader=[[x,-1,z,w*1.93],[x+.318,1.7,z,w],[x+lean,height*.39,z+.52,w*.702],[x-lean,height-.56,z-.52,w*.16]];
   const haze=.123+.079*j;
   const stemColour=(a,b,c,u,v)=>mix(mix(wood,blue,.39),air,haze+.096*cos(u*13+v*4)+.113*v+.074*b);
   stroke(branches,leader,13,9,stemColour);
   clump(boughs,x-lean,height-.56,z-.52,3.312+bud(),3.41,4.21,blue,mix(moss,air,.363),10);
   for(let r=0;r<4;r++){
    const p=cat(leader,.441+r*.113),a=bud()*.775+1.615*r+(j%2?1.525:0);
    const px=p[0]+(1.765+bud()*1.76)*cos(a),py=p[1]+1.424+bud()*1.579,pz=p[2]+2.6*sin(a);
    const stem=[...p];stem[3]*=.772;
    const turn=[lerp(p[0],px,.621),lerp(p[1],py,.39),lerp(p[2],pz,.628),p[3]*.447];
    stroke(branches,[stem,turn,[px,py,pz,.102]],7,7,stemColour);
    const q=1.617+bud()*.83;
    const bottom=mix(blue,shadow,.31+bud()*.48),top=mix(moss,air,.213+.61*haze);
    clump(boughs,px,py+.333,pz,q*1.326,q*.879,q*1.13,bottom,top,10);
    clump(boughs,px-.776,py+1.3,pz+.515,q,.751*q,q,mix(bottom,shadow,.31),mix(top,gold,.19),10);
    if(j<3)for(let m=0;m<5;m++){
      const angle=a+.249*m,ex=px+q*1.095*cos(angle),ez=pz+q*.907*sin(angle),ey=py-.16+.321*bud();
      clump(tips,ex,ey,ez,.306,.277,.47,bottom,mix(top,gold,.218),6)
    }
   }
   for(let r=0;r<3;r++){
    const q=2.17*R()+1.83;
    clump(leaves,x-side*(R()-.017),height*.53+r,z-2.13+R()*1.978,q,1.84,q,blue,mix(shadow,moss,.688),11)
   }
   for(let p=0;p<4;p++){
    const q=.59+R()*.771;
    clump(leaves,x+side*(R()*2-1),.393+.92*R(),z-.662+R()*1.443,q,q*.81,q*.73,blue,mix(moss,pale,.304),9)
   }
  }
  for(let l=0;l<3;l++){
   const h=5.304+2.49*l+(side>0?1.031:-.11);
   const path=[[AX+side*.98,h-.91,AZ+.036,.986],
      [AX+side*2.72,h+.1,AZ-.23+R(),.617],[AX+side*4.24,h+.79,AZ-1+R()*3.82,.392],
      [AX+side*(5.7+R()*2.3),h+2.92,AZ+R()*3.21,.122]];
   stroke(branches,path,16,11,branchColour);
   for(let p=0;p<7;p++){
    const t=p/7,a=cat(path,.48+.47*t),x=a[0]+1.82*(R()-.5),y=a[1]+1.44*R(),z=a[2]+2.12*(R()-.41),r=1.21+R();
    clump(leaves,x,y,z,r*1.3,r*.74,r,blue,shadow,13);
    clump(leaves,x+.56,y+.5,z+.54,r,.74*r,r,mix(blue,shadow,.5),mix(moss,gold,.25),10);
    if(p%2===0)for(let m=0;m<4;m++){
     const t=.35+m*.62,r1=.274+.239*bud(),Y=y-.126+bud()*.54;
     clump(tips,x+1.128*r*cos(t),Y,z+.951*r*sin(t),r1*1.52,r1,r1*1.093,shadow,mix(moss,gold,bud()*.37),7)
    }
   }
   for(let j=0;j<4;j++){
    const p=cat(path,.313+j*.146),len=1.1+R()*2.51,sw=R()*.289;
    const pt=t=>[p[0]+sin(1.5*PI*t+p[2])*sw,p[1]-len*t,p[2]+sin(t*3.54)*sw];
    for(let h=0;h<10;h++){
     const u=h/10,a=pt(u),b=pt(u+.1);
     curtain.tube(a,b,.022-.011*u,.018-.011*u,shadow,5);
     const L=.236-.107*u;
     leaf(curtain,...b,(h%2?0:PI)+.35,-L,L,L*.46,shadow,mix(moss,gold,R()*.57))
    }
   }
  }
 }
 // Crown of the old tree. Shield the cut ends in all permitted orbits
 // and join the two main boughs with overlapping, sunlit leaf masses.
 for(let i=0;i<16;i++){
  const a=TAU*i/16,r=R()*4.25,y=10.122+R()*5.37,w=2.424+R()*1.48;
  const x=AX+r*cos(a),z=AZ+r*.72*sin(a);
  clump(leaves,x,y,z,w,2.752,w*.913,blue,mix(shadow,moss,.52),13);
  clump(leaves,x-.54,y+1.06,z+.441,w*.75,2.15,w*.79,shadow,mix(moss,gold,.351),11)
 }
 for(let j=0;j<13;j++){
  const a=TAU*j/13,d=1.12+1.63*R();
  clump(leaves,AX+d*cos(a),8.662+R()*.927,AZ+d*sin(a)+1.22,1.42,1.39,1.54,blue,mix(moss,gold,.17),10)
 }
 // The thin planes are a transparent volume of dusty, slanting sunlight.
 // Kept wholly beyond the last playable row.
 for(let i=0;i<4;i++){
  const x=-5.87+1.29*i,z=-8.72-i*2.84;
  glass.patch(7,9,(u,v)=>{
   const f=.51+.4*v,alt=4+9*v;
   return [x-3.1*v+(u-.5)*f*3.83,alt-3.41,z-2.38*v+(u-.5)*.83,tint(sun,1,.128*(sin(PI*u)**2)*sin(PI*v))]
  })
 }
 grain(leaves);grain(boughs);
 W.brushSurface(branches,'plank',.21)
}
// The same little objects sit on the moss and in the count shelf.
W.beadDew=held=>{
 const g=new Shape();
 if(held){
  const bead=W.gem(3,null,'glowwood');
  append(g,bead,.023,.081,-.043,.846);
  leaf(g,-.287,.044,.124,.084,.032,.598,.215,0x286757,0x97d77c)
 }else{
  // A lens of water along the ground. It may never rise above the piece.
  for(let j=0;j<2;j++){
   const scale=j?.291:1;
   g.patch(32,5,(u,v)=>{
    const a=u*TAU,r=scale*.496*(.93+.032*sin(3*a)+.026*sin(5*a))*v;
    const c=mix(0x238c9d,0x98f0e6,.26+.52*v+.14*sin(a-1.41));
    return [(j?-.326:0)+cos(a)*r,.006+.015*(1-v*v),(j?-.276:0)+r*sin(a),c]
   })
  }
  for(let n=0;n<3;n++){
   const a=n*2.105-.76;
   g.patch(11,1,(u,v)=>{
    const t=a+.76*u,r=.433-v*(.018+.017*sin(PI*u));
    return [r*sin(t),.023,r*cos(t),0xe3ffff]
   })
  }
 }
 return g
};
W.treeLantern=(down=false)=>{
 const g=new Shape();
 g.turned(0,0,0,[[0,0,0x543a26],[.16,.005,0x66432b],[.19,.062,0xae6239],[.145,.132,0x7d4727],[0,.129,0x733d21]],18);
 g.ball(0,.238,0,.203,.196,.202,(x,y,z)=>mix(0xff9127,0xfffbbb,clip(.74-y*.62-x*.42)),16,10);
 g.turned(0,0,0,[[.18,.373,0x5e4021],[.216,.397,0x65432a],[.138,.448,0xa3733e],[.052,.467,0x714629],[0,.469,0x995327]],17);
 stroke(g,[[-.046,.46,0,.021],[-.07,.544,0,.021],[0,.597,0,.021],[.073,.544,0,.021],[.051,.46,0,.021]],10,5,()=>0xda9b44);
 leaf(g,0,.489,0,.079,.029,.266,.106,0x365f3c,0xc8db64);
 // In a bird’s-eye view a hanging lantern reads as a brown lid. Set
 // the very same lantern in its cradle, with its lens towards the eye.
 g.ball(-.066,.291,.183,.035,.063,.016,0xfffeeb,8,6);
 if(down){
  const p=g.positions;
  for(let i=0;i<p.length;i+=3){
   const h=p[i+1];p[i]*=1.48;p[i+1]=.257+p[i+2]*1.091;p[i+2]=.348-1.368*h-p[i+1]*.135
  }
 }
 return g
};
W.lightBud=()=>{
 const g=new Shape();
 g.turned(0,0,0,[[.48,.01,0xb0752d],[.475,.051,0xb4762b],[.446,.068,0xffef9e],[.412,.053,0xf5b047],[.396,.007,0xac6d25]],36);
 for(let j=0;j<3;j++){
  const a=j*TAU/3+.502;
  g.ball(.463*cos(a),.121,.463*sin(a),.063,.063,.063,0xfff6b4,9,6)
 }
 return g
};
W.moonLetter=()=>{
 const g=new Shape(),paper=0xffedc4;
 g.box(0,.061,0,.731,.122,.506,0xd7ad68);g.box(0,.134,0,.712,.057,.497,paper);
 function face(x,z,X,Z,c){g.panel([x,.166,z],[X,.166,Z],[.014,.255,.091],[-.013,.255,.091],c,paper)}
 face(-.356,.246,.356,.246,0xffddab);
 face(-.356,-.246,-.356,.246,0xe1b675);face(.356,.246,.356,-.246,0xfff0ca);
 face(.356,-.246,-.356,-.246,0xfff7d7);
 for(const edge of [-1,1]){
  g.tube([edge*.342,.17,-.234],[0,.255,.088],.013,.024,0xad7441,6);
  g.tube([edge*.343,.17,.239],[edge*.094,.23,.049],.008,.013,0xe9bc7f,5)
 }
 g.turned(0,0,.083,[[.104,.233,0x284555],[.115,.269,0x22635e],[.103,.299,0x328376],[.089,.304,0x27524f],[0,.304,0x285f5e]],19);
 g.patch(17,1,(u,v)=>{const a=PI*(.326+1.487*u),r=.076-v*.045*sin(u*PI);return [r*cos(a),.31,.083+r*sin(a),0xffdf81]});
 return g
};
W.moonRoot=(cells,list,lane=0)=>{
 const g=new Shape(),core=lane?0xe79c43:0x84d2a7,low=lane?0x7a4429:0x355a3d;
 for(let k=1;k<list.length;k++){
  const [x,y,z]=cells[list[k-1]],[X,Y,Z]=cells[list[k]];
  const dx=X-x,dz=Z-z,pt=(t,w,h)=>[x+t*dx+w*dz,y+h,z+t*dz-w*dx];
  g.patch(11,6,(u,v)=>{
   const f=2*v-1,d=.078*f+.006*sin(u*TAU);
   return [...pt(u,d,.006+.012*(1-f*f)),mix(low,core,clip(.91-abs(f)+.13*sin(6*u+.39*f)))]
  });
  for(const s of [-1,1])g.panel(pt(.405,s*.116,.023),pt(.496,s*.121,.025),pt(.635,0,.027),pt(.531,0,.027),0xffdfa0,0xfff9cf);
  if(k===list.length-1)append(g,W.treeLantern(true),X+.312,Y+.25,Z-.296,.546)
 }
 return g
};
W.woodRest=()=>{
 const g=new Shape();
 // A split alder branch rather than an outlined plaque.
 g.patch(36,5,(u,v)=>{
  const a=u*TAU,n=cos(a),x=1.051*n+Math.sign(n)*.16*(1-abs(n)),z=sin(a)*.466;
  const d=.944+.044*sin(v*PI*.81),h=.039+.132*v;
  return [x*d,h,z*d,mix(0x5e3c2b,0xaa683b,.207+.63*v+.057*sin(a*19))]
 });
 g.patch(36,6,(u,v)=>{
  const a=u*TAU,c=cos(a);
  return [v*(1.051*c+Math.sign(c)*.16*(1-abs(c)))*.963,.171+.02*(1-v*v),v*sin(a)*.451,mix(0x7f4c2b,0xa1663d,.44+.26*sin(a*2+v*13))]
 });
 for(const i of [-1,1])for(let j=0;j<2;j++)leaf(g,i*.861,.149,-.03,i<0?PI+j*.74:-.41+j*.95,.138,.32,.112,0x3b6c42,0xa5bc5c);
 return g
};
function play(o){
 const {s,k}=o;
 s.prints=spring(s);s.tapped=-10;s.exitAt=-1;s.hitCount=0;s.sent=0;s.lamps=0;
 s.beckon=[1.712,1.409,-7.186];
 s.reset=(save,t)=>{
  s.prints.clear();s.exitAt=-1;s.open=0;s.liftLens=0;s.tapped=-10;s.hitCount=0;
  s.count=save.initialGoals?.deliveries??0;s.sent=0;s.lamps=0;
  s.lampCount=save.initialGoals?.beacons??0;
  s.wet=save.initialGoals?.moss??0;
  s.lastWake=-11;s.buds=0;s.bloom=[-1,-1,-1];s.soaked=0;s.fallAt=-10;s.letterAt=[-10,-10]
 };
 s.reset({},0);
 s.touch=(ray,t,apply)=>{
  const p=s.beckon,{o,d}=ray;
  const x=p[0]-o.x,y=p[1]-o.y,z=p[2]-o.z;
  const r=(x*d.x+y*d.y+z*d.z)/max(1e-7,d.x*d.x+d.y*d.y+d.z*d.z);
  if(r<=0||hypot(x-r*d.x,y-r*d.y,z-r*d.z)>.789)return false;
  if(apply&&t-s.tapped>.26&&s.exitAt<0){s.tapped=t;s.hitCount++}
  return true
 };
 // The lowest lamp wakes with the first mushroom. The rain and the
 // moon letter carry its light away. The next stage always inherits the
 // previous doorway, even when entered directly or after a cold restart.
 s.wick=j=>{
  if(k===0)return j===0&&s.buds>=.31;
  if(k===1)return j===0&&(!s.wet||s.soaked<s.wet);
  if(k===2)return j<s.lamps;
  if(k===3)return j===2||!s.sent;
  return j===2||j<s.lamps
 };
 s.begin=t=>{
  s.exitAt=t;s.prints.clear();s.open=k===4&&s.reduced?1:0;
  return k===4?3850:2600
 };
 s.follow=view=>{
  const {yaw,pitch,distance,aim}=view,last=k===4;
  return u=>{
   const rise=fade(0,.41,u),pause=1-fade(.68,1,u),zoom=rise*pause;
   view.distance=distance-(last?10.03:8.1)*zoom;
   view.aim=aim+(-7.73-aim)*zoom;
   view.pitch=pitch+(last?-5.21:-2.51)*zoom;
   s.liftLens=zoom*((last?1.23:.92)+.57*fade(.426,.713,u));
   view.yaw=yaw+(last?-8.3:6.4)*fade(.07,.53,u)*pause;
   view.setLens(0)
  }
 };
 s.step=(t,v)=>{
  const goals=v?.goals;
  if(!goals)return;
  const wet=s.wet-(goals.moss??s.wet);
  const sent=clip(s.count-(goals.deliveries??s.count),0,s.count);
  const lamps=clip(s.lampCount-(goals.beacons??s.lampCount),0,s.lampCount);
  if(wet>s.soaked)s.fallAt=t;
  if(lamps>s.lamps)s.lastWake=t;
  for(let j=s.sent;j<sent;j++)s.letterAt[j]=t;
  s.sent=sent;s.lamps=lamps;s.soaked=wet;
  const mushrooms=v?.initialGoals?.type0??0;
  s.buds=mushrooms?clip(1-(goals.type0??mushrooms)/mushrooms):0;
  for(let i=0;i<3;i++){
   if(s.bloom[i]<0&&s.buds>=(i+1)*.31)s.bloom[i]=t
  }
 }
}
function lanterns(o){
 const {s,part,k,night,wood,rim,ink}=o,R=random(17938);
 const hook=part('悬灯的弯枝'),softRing=part('树下的微光',true);
 const pod=W.treeLantern(),p=s.beckon;
 const path=[[2.08,2.06,-9.06,.27],[2.391,2.414,-8.22,.171],[2.062,2.56,-7.38,.117],[1.485,2.528,-7.128,.067]];
 stroke(hook,path,17,10,(x,y,z)=>mix(wood,rim,.31+.34*y+.23*z));
 hook.tube([p[0],2.546,p[2]],[p[0],1.938,p[2]],.027,.022,rim,5);
 const handle=part('引路的萤灯',false,(n,t,v)=>{
  s.step(t,v);
  const dt=t-s.tapped;
  const a=s.reduced?0:sin(t*1.87)*1.84+sin(dt*8.17)*24.1*exp(-2.014*max(0,dt));
  n.setPosition(p[0],1.968,p[2]);n.setRotationFromEuler(0,0,a)
 });
 append(handle,pod,0,-1.01,0,1.706);
 const field=part('胸口一点亮',true,(n,t,v)=>{
  const v0=s.reduced?0:.076*sin(t*2.14),tap=fade(.97,.061,abs(t-s.tapped-.3));
  field.opacity=clip(.67+v0+.404*tap);n.setPosition(...p)
 });
 field.opacity=.715;
 soft(field,0,.003,.12,1.16,1.33,0xffb82b,.72,21);
 field.fade(0,.01,0,1.14,1.18,0xffce53,.42,22);
 softRing.fade(p[0],.304,p[2],1.514,1.21,0xffbb52,.56,24);
 // Three lamps climb beside the entrance. Their state belongs to this
 // play, including when resuming with an already lit lamp.
 for(let j=0;j<3;j++){
  const sign=j===1?-1:1,pos=[AX+sign*(1.592-.19*j),1.63+1.127*j,-8.603-.286*j];
  hook.tube([pos[0],pos[1]+.52,pos[2]],[pos[0],pos[1]+.68,pos[2]-.741],.046,.079,wood);
  hook.tube([pos[0],pos[1]+.56,pos[2]],[pos[0],pos[1]+.281,pos[2]],.017,.016,0xab6c32);
  if((k===1&&j===0)||(k===3&&j<2)){
   const carried=part('随信与露水飞走的光 '+j,true,(n,t)=>{
    const then=k===3?s.letterAt[0]:s.soaked===s.wet?s.fallAt:-10;
    const u=clip((t-then-.07*j)/(k===1?1.28:1.762));
    n.active=!s.reduced&&u>0&&u<1;
    if(!n.active)return;
    const p0=blend(pos,[1.62-2.47*j,k===1?2.93:4.11,-6.125],k===1?[.936,-.13,-5.48]:[AX-.101,5.283,FZ-.057],smooth(u));
    n.setPosition(p0[0]+.119*sin(u*6*PI),p0[1],p0[2]);
    carried.opacity=1-fade(.76,1,u)
   });
   carried.opacity=.036;
   carried.ball(0,0,0,.075,.089,.073,0xfff2a7,8,5);
   soft(carried,0,.01,.067,.496,.431,0xffcb55,.79,10);
   carried.fade(0,0,0,.532,.412,0xffdf74,.544,11)
  }
  const lit=part('林灯 '+j,false,(n,t)=>{
   const on=s.wick(j);
   const risen=s.tapped>=0&&t-s.tapped>.27+j*.24&&t-s.tapped<1.23+.24*j;
   const wake=!s.reduced&&(risen||j===s.lamps-1&&t-s.lastWake<.52);
   const q=wake?.93+.14*sin(10*t):.875;
   n.active=!!(on||risen);
   n.setPosition(...pos);n.setScale(q,q,q)
  });
  append(lit,pod,0,-.197,0,1.342);
  const aura=part('林灯光晕 '+j,true,(n,t)=>{
   const on=s.wick(j);
   const signal=t-s.tapped-.17-.23*j;
   aura.opacity=clip((on?.794:0)+.69*sin(PI*clip(signal/1.266)));n.active=aura.opacity>.01
  });
  aura.opacity=.51;
  soft(aura,pos[0],pos[1]+.048,pos[2]+.26,1.201,1.27,0xffb343,.69,16);
  // The same glass and acorn cap remain visible when the wick is out.
  const dark=part('熄灯 '+j,false,(n,t)=>{
   const on=s.wick(j);
   n.active=!on&&!(s.tapped>=0&&t-s.tapped>.27+j*.24&&t-s.tapped<1.23+.24*j);
   n.setPosition(...pos);n.setScale(.875,.875,.875)
  });
  append(dark,pod,0,-.197,0,1.342);
  for(let i=0;i<dark.positions.length/3;i++){
   const a=i*4,y=dark.positions[3*i+1],col=dark.colors;
   if(y>-.045&&y<.307&&col[a]>.72){
    const v=col[a+2];col[a]=.183+v*.614;col[a+1]=.291+.531*v;col[a+2]=.243+.379*v
   }else{col[a]*=.831;col[a+1]*=.878;col[a+2]*=.891}
  }
 }
 for(let j=0;j<2;j++){
  const signal=part('月光信 · 第'+(j+1)+'封',false,(n,t)=>{
   const on=s.sent>j; n.active=on;
   const f=s.reduced?1:fade(0,.76,t-s.letterAt[j]);
   const g=fade(.77,1.782,t-s.exitAt)*(k===4&&s.exitAt>=0?1:0);
   const v=(.38+.447*f)*(1-g);n.setScale(v,v,v);
   n.setPosition(AX+(.39-.771*j),.687+.382*j+sin(PI*f)*.41,FZ+.153+(1-f)*.884);
   n.setRotationFromEuler(69,0,j?-13:11)
  });
  append(signal,W.moonLetter(),0,-.071,0,1)
 }
}
function fireflies(o){
 const {part,s,k,ink,night}=o,R=random(81813);
 const cap=W.gem(0,null,'glowwood'),M=part('一路小红伞');
 for(let i=0;i<6;i++){
  const sign=i%2?1:-1,x=sign*(2.34+R()*.7),z=-7.792+R()*.32;
  append(M,cap,x,bed(x,z)-.03,z,.315+.342*R(),R()*TAU)
 }
 for(let group=0;group<3;group++){
  const x0=-2.67-1.02*group,z0=-7.52+.23*group;
  const patch=part('破土的小红伞 '+group,false,(n,t)=>{
   const seed=s.bloom[group],when=seed>=0?seed:s.exitAt;
   const u=k?1:when<0?0:s.reduced?1:clip((t-when-group*.062)/.716);
   const lift=.461+.539*smooth(u)+.114*sin(PI*u)**2*smooth(u);
   n.setPosition(x0,bed(x0,z0)-.04,z0);n.setScale(lift,lift,lift);
  });
  append(patch,cap,0,0,0,1.136);
  append(patch,cap,.335,.014,.193,.671,1)
 }
 const rip=part('露水落进小溪',true,(n,t)=>{
  const u=clip((t-s.fallAt-.41)/1.364);
  n.active=k===1&&u>0&&u<1&&!s.reduced;
  const q=.1+.87*smooth(u);
  n.setPosition(.936,-.181,-5.48);n.setScale(q,1,q);rip.opacity=1-u
 });
 rip.opacity=0;
 rip.ring(0,0,0,.64,.044,0xffeda4,33);rip.ring(0,.003,0,.48,.023,0xc1e4cc,29);
 if(k===1){
  const bead=part('一滴露',false,(n,t)=>{
   const u=clip((t-s.fallAt)/.453);
   n.active=u>0&&u<1&&!s.reduced;n.setPosition(.936,1.294-u*u*1.498,-5.48)
  });append(bead,W.gem(3,null,'glowwood'),0,0,0,.531)
 }
 // Warm points are displaced in world space in mixed phase groups,
 // keeping a 3.6 m exclusion around all of the picked cells.
 for(let j=0;j<5;j++){
  const a=.61+R()*1.12,dx=.42+R()*.43,dz=.23+R()*.37;
  const haze=part('林间飞光 '+j,true,(n,t,v)=>{
   const w=s.reduced?0:t*a;
   n.setPosition(dx*cos(w*.502+j),.341*sin(w*.56+j*1.17),dz*sin(w*.82+j));
   haze.opacity=clip(.63+.12*night+.24*sin(w+j))
  });
  haze.opacity=.8;
  for(let i=0;i<11;i++){
   const x=R()*13-6.5,z=-6.67-R()*6.97,y=.783+R()*5.73,r=.119+R()*.23;
   const c=i%4===0?0xe4f58f:0xffec75;
   haze.ball(x,y,z,r*.129,r*.148,r*.128,0xfffcaa,6,4);
   haze.fade(x,y+.028,z,r*.689,r*.644,c,.34,9);
   soft(haze,x,y,z+.017,r,r,c,.76,9)
  }
 }
 for(let j=0;j<4;j++){
  const a=.014+.091*j;
  const fire=part('萤火回巢 '+j,true,(n,t)=>{
   const progress=(s.exitAt>=0?t-s.exitAt:t-s.tapped-.041)/2.57-a;
   const u=clip(progress);
   n.active=progress>0&&progress<1&&!s.reduced;
   const p=blend(s.beckon,[1.31-1.06*j,1.63+sin(PI*u),-6.77],[AX-.5+.336*j,s.exitAt>=0&&k===4?6.5:3.18,FZ+.1],smooth(u));
   n.setPosition(p[0]+.1*sin(TAU*(j+1)*u),p[1]+.12*sin(8*u+j),p[2]);
   fire.opacity=fade(0,.12,u)*fade(1,.8,u)
  });
  fire.opacity=.1;fire.ball(0,0,0,.082,.089,.081,0xfffdac,7,5);
  soft(fire,0,0,.021,.535,.536,0xffc645,.93,11);
  fire.fade(0,.011,0,.405,.414,0xffce47,.72,10)
 }
 if(k===3||k===4){
  const wing=part('月蛾',false,(n,t,v)=>{
   const q=s.reduced?.67:(v.turn?sin(t*.916)*.5+.5:.614+.36*sin(t*.48));
   n.setPosition(-3.67+6.26*q,1.77+.58*cos(8.46*q),-7.4-.282*sin(q*6.28));
   n.setScale(1,.76+.24*cos(q*7),1);
   n.setRotationFromEuler(-54+6*sin(5.333*q),21*sin(8.01*q),12*sin(27.21*q))
  });append(wing,W.gem(5,null,'glowwood'),0,-.084,0,.694)
 }
}
W.locations.glowwood=stage=>{
 const o=setting(stage);
 play(o);ground(o);creek(o);hollow(o);roots(o);canopy(o);lanterns(o);fireflies(o);
 return {parts:o.parts.filter(g=>g.indices.length),summer:o.s,
  cells:Array.from({length:49},(_,i)=>[i%7-3,0,floor(i/7)-3]),
  sky:o.ink(0x83b5b9,0x243860),fog:o.ink(0xfce5af,0x568b96),skySlope:1.92,
  sunTint:o.ink(0xffedb6,0x99c4da),pitch:15.1,aim:-4.25,yaw:-4.61,distance:19.4,playPitch:76.97,
  scenicFov:q=>50.24+.061*q};
};
})(window.WindSpace);
