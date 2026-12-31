/* 逐风北线 | geometry in metres, +Y up, observer approaches from +Z.
   The model, the marked playing points and the motion pivots share this frame. */
(function(W){
'use strict';
W.locations ||= {};
const {Shape,mix,tint,clip,random,smooth,noise}=W;
const {sin,cos,pow,hypot,abs,sqrt,exp,min,max,PI,floor,round,atan2}=Math, T=2*PI, D=PI/180;
const lit=(c,f)=>f<0?mix(c,0x283352,-f):mix(c,0xffedbd,f);
const v=(g,p,c)=>g.v(p[0],p[1],p[2],c);
const off=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z];
function quad(g,a,b,c,d,ca,cb=ca,cc=ca,cd=ca){
 const k=v(g,a,ca);v(g,b,cb);v(g,c,cc);v(g,d,cd);g.quad(k,k+1,k+2,k+3);
}
function tri(g,p,q,r,a,b=a,c=a){
 const i=v(g,p,a);v(g,q,b);v(g,r,c);g.indices.push(i,i+1,i+2);
}
function link(g,a,b,n){
 for(let i=0;i<n;i++){const j=(i+1)%n;g.quad(a+i,a+j,b+j,b+i)}
}
// A tapered shadow at the base of a small object. One fan, with an
// extra colour stop on larger shadows so large soft banks stay smooth.
function softDisk(x,y,z,w,d,c,a=.38,n=14){
 const id=this.v(x,y,z,tint(c,1,a)),large=w>.417&&d>.16;
 const count=min(n,large?14:9);
 for(let j=large?1:2;j<=2;j++)for(let k=0;k<count;k++){
  const b=T*k/count,t=j===1?.51:1;
  this.v(x+w*cos(b)*t,y,z+d*sin(b)*t,tint(c,1,j===1?.424*a:0));
 }
 for(let i=0;i<count;i++)this.indices.push(id,id+i+1,id+1+(i+1)%count);
 if(large)link(this,id+1,id+1+count,count);
}
function studio(chapter,stage,seed,sky,fog,yaw,light){
 const s=stage.ordinal||1,R=random(seed+s*49403),parts=[],cells=[];
 function part(name,animate=null,transparent=false,glow=false){
  const g=new Shape();g.name=name;
  if(animate)g.animate=animate;
  if(transparent){g.transparent=true;g.fade=softDisk;}
  if(glow)g.glow=true;
  parts.push(g);return g;
 }
 function* paintAir(){
  let workload=0;
  // The distant ranges retain their own silhouette at free-camera angles.
  for(const g of parts){
   const p=g.positions,c=g.colors,a=!!g.animate;
   if(g.glow)continue;
   for(let i=0,j=0;i<p.length;i+=3,j+=4){
    const x=p[i],z=p[i+2],h=p[i+1],depth=a?0:hypot(x,z);
    const hazy=smooth((depth-9)/39)*.78;
    const air=hazy*(1-.1*clip(h*.13));
    const cross=a?0:sin(x*1.6+z*.8)*.012+.015*cos(z*2.3-x);
    const k=1+cross;
    c[j]=clip(c[j]*k*light[0]*(1-air)+air*((fog>>16)&255)/255);
    c[j+1]=clip(c[j+1]*k*light[1]*(1-air)+air*((fog>>8)&255)/255);
    c[j+2]=clip(c[j+2]*k*light[2]*(1-air)+air*(fog&255)/255);
   }
   if((workload+=p.length)>22500){workload=0;yield}
  }
  return {parts:parts.filter(g=>g.indices.length>0),cells,sky,fog,yaw};
 }
 function done(){return finishAll(paintAir())}
 return {s,R,part,cells,done,paintAir};
}
/** Open-bottom turned timber, fieldstone or metal shell. Rows [height,radius,colour,depth?,dx?,dz?]. */
function lathe(g,x,y,z,rows,n=9,phase=.3,warp=0){
 let last=0,diam=0;
 for(let j=0;j<rows.length;j++){
  const [h,w,c,d=w,dx=0,dz=0]=rows[j],start=g.positions.length/3;
  for(let i=0;i<n;i++){
   const a=T*i/n+phase,t=1+warp*(.47*sin(3*a+phase)+.34*cos(5*a)+.19*sin(11*a+1));
   const b=.83+.13*sin(a)-.174*cos(a);
   g.v(x+dx+w*cos(a)*t,y+h,z+dz+d*sin(a)*t,tint(c,b));
  }
  if(j)for(let i=0;i<n;i++){
   const a=last+i,b=last+(i+1)%n,q=start+i,r=start+(i+1)%n;
   if(diam)g.indices.push(a,q,b);
   if(w)g.indices.push(b,q,r);
  }
  last=start;diam=w;
 }
 if(diam)for(let i=1;i+1<n;i++)g.indices.push(last,last+i+1,last+i);
}
function stone(g,x,y,z,w,h,d,c,phase=.3){
 const lean=sin(phase)*w*.14;
 lathe(g,x,y,z,[[-.22*h,w*.81,lit(c,-.46),d*.81],[h*.22,w,lit(c,-.22),d],[h*.82,w*.83,c,d*.79,lean],[h,w*.5,lit(c,.23),.45*d,lean,.05*d]],7,phase,.24);
}
function roof(g,x,y,z,w,h,d,c,ridge=.064){
 // Eaves are thick enough to read from below. Ridge and seams are separate pieces.
 for(const side of [-1,1]){
  const p=[x,y+h,z-d],q=[x,y+h,z+d],u=[x+w*side,y,z+d],v=[x+w*side,y,z-d];
  const shade=side<0?.098:-.19;
  quad(g,p,q,u,v,lit(c,.15+shade),lit(c,.12+shade),lit(c,-.07+shade),lit(c,-.02+shade));
  g.box(x+w*side,y-.047,z,.084,.115,d*2.04,lit(c,-.25));
  for(let k=-1;k<=1;k+=2){
   tri(g,[x,y+h,z+d*k],[x+w*side,y,z+d*k],[x,y,z+d*k],lit(c,-.24),lit(c,-.04),lit(c,-.18));
   g.tube([x,y+h,z+k*d],[x+w*side,y,z+k*d],.047,.058,lit(c,.11),5);
  }
  for(let j=1;j<4;j++)g.tube([x,y+h,z+d*(.5*j-1)],[x+w*side,y,z+d*(.5*j-1)],.015,.019,lit(c,.17+shade),4);
 }
 g.tube([x,y+h,z-d-.07],[x,y+h,z+d+.071],ridge,ridge,c,7);
}
function line(g,a,b,c,r=.015,drop=.15,n=8){
 let last=a;
 for(let i=1;i<=n;i++){
  const f=i/n,p=[a[0]+f*(b[0]-a[0]),a[1]+f*(b[1]-a[1])-drop*4*f*(1-f),a[2]+f*(b[2]-a[2])];
  g.tube(last,p,r,r,c,4);last=p;
 }
}
// A soft volumetric light with three intersecting lobes, never a screen quad.
function orb(g,x,y,z,r,c,alpha=.23){
 for(let p=0;p<3;p++){
  const a=T*p/3,m=g.v(x,y,z,tint(c,1,alpha));
  for(let j=0;j<12;j++){
   const t=T*j/12;g.v(x+r*cos(a)*cos(t),y+r*sin(t),z+r*sin(a)*cos(t),tint(c,1,0));
   g.indices.push(m,m+1+j,m+1+(j+1)%12);
  }
 }
}
function rockFace(g,x,y,z,w,d,h,col,snow,seed){
 // Broad spurs break into a wind-cut, off-centre summit. Deliberately hard
 // facet normals on the rock, bright, ridged snow on the weather side.
 const n=13,shift=sin(seed*2.47)*w*.29,bands=[];
 for(let j=0;j<4;j++){
  let row=[];
  for(let i=0;i<n;i++){
   const a=T*i/n+seed,noise=.42*sin(a*3)+.24*cos(a*6.1)+.28*sin(9.7*a);
   const r=[1,.65,.375,.137][j]*(1+.25*noise);
   const e=[0,.32,.593,.865][j]+(j===0?0:.14*noise);
   row.push([x+e*shift+w*cos(a)*r,y+h*e,z+d*sin(a)*r+e*e*d*.12]);
  }
  bands.push(row);
 }
 const peak=[x+shift,y+h,z+d*.097];
 for(let i=0;i<n;i++){
  const a=seed+T*(i+.5)/n,t=-.33*cos(a)+.13*sin(a)+.12*cos(3*a+seed);
  const c=lit(col,t-.21),f=lit(snow,t-.075);
  for(let j=0;j<3;j++){
   const p=bands[j],q=bands[j+1],k=(i+1)%n;
   const cover=j===2&&sin(i*2.71+seed)>.01;
   tri(g,p[i],q[i],p[k],lit(c,.07*j),cover?f:lit(c,.11),lit(c,-.06));
   tri(g,p[k],q[i],q[k],cover?lit(f,-.14):c,cover?f:lit(c,.13),cover?lit(f,.075):lit(c,.097));
  }
  tri(g,bands[3][i],peak,bands[3][(i+1)%n],f,lit(f,.18),lit(f,-.071));
 }
}
// A long undulating ridge in silhouette, not another stack of pyramids.
// The small headlands have their own line of shade just above the ocean.
function headland(g,x,y,z,w,d,h,col,cap,seed){
 const n=32,maxh=h*.869+.193;
 const K=random(790112+floor(seed*3378));
 const up=K()*.496-.248;
 const rows=[[-.21,1],[.06,1.009],[.138,.889],[.263,.855],[.391,.668],[.584,.515],[.739,.364],[.862,.221],[.959,.131],[1,0]];
 g.patch(n,rows.length-1,(u,_,i,j)=>{
  const a=T*u,C=cos(a),S=sin(a),[t,r]=rows[j];
  const L=.139*sin(a*2+seed)+.088*sin(a*5-1.426*seed)+.046*cos(12*a+.56*t);
  const slope=.126*sin(a*3+seed)+.075*sin(4*a-.26*seed)+.041*cos(9*a+seed);
  const H=maxh*(t+r*(.091*sin(a*3+seed)+slope+.148*max(0,C)));
  const F=r*(1+L+.082*sin(3*a+seed*3.712+t*2.41));
  const litSide=-.237*C+.097*S+.066*sin(6*a)+.071*cos(2*a+seed*3);
  const layer=t<.124?mix(0x457585,col,.56):mix(col,cap,clip(.256+t*.64+litSide));
  const low=mix(layer,0xadc9c8,.324*clip(1-H/3));
  return [x+w*(C*F+t*up),y+H,z+d*(S*F+.157*t),mix(low,layer,.29+.469*clip(H*.721))];
 });
}
// Joined, wind-stretched cumulus. Close the underside under the blue
// shadow in one cross section, retaining only the larger lobes in silhouette.
function cumulus(g,x,y,z,w,h,peak,cloudBase){
 const K=random(77521+floor((x+z*2.168)*4531)),seed=K()*7;
 const lobes=[];
 for(let j=0;j<9;j++){
  const at=(j+.4+K()*.42)/9,r=.094+.071*K(),base=sin(PI*at);
  lobes.push([at,r,.121+.37*base+(K()*.385+.135)*base**1.91]);
 }
 function soft(a,b,k=.063){
  const h=max(k-abs(a-b),0)/k;
  return max(a,b)+h*h*k*.25;
 }
 g.patch(48,21,(u,v)=>{
  const a=T*v,A=cos(a),B=sin(a),e=max(0,4*u*(1-u)),f=e**.391;
  const p=sin(u*16.8+seed),q=cos(31.41*u+seed);
  let H=.216*f;
  for(const [centre,r,h] of lobes){
   const du=(u-centre)/r;
   H=soft(H,h*sqrt(max(0,1-du*du)),.041);
  }
  H*=smooth(min(u,1-u)*13)**.29;
  const wisp=.151*sin(3*a+seed+u*21)+.089*cos(a*5.0+u*31.78);
  const depth=.098+.147*H+.025*q;
  const r=(.935+.28*wisp)*B*f*depth;
  const crest=H*h,low=h*(.169+.037*q+.03*p)*f;
  const y0=(.16*H+.085)*f*h,Ht=A>0?y0+crest*A*(.9+.14*wisp):y0+low*A*(1+.29*wisp);
  const tint=clip(.135+.711*A+.267*H+.088*p-.139*r-.05*u+.312*max(0,A)*wisp);
  return [x+w*(u-.5+.025*f*A*H+.009*r),y+Ht-.094*h*f,z+w*r,mix(cloudBase,peak,tint)];
 });
}
function range(g,R,mode){
 const ice=mode===1,shore=mode===0;
 for(let j=0;j<2;j++)for(let i=0;i<8;i++){
  const x=(i-3.6)*9+R()*3,z=-42+j*15+R()*4,h=(ice?14:shore?6.5:9.7)*(.55+R()*.59)*(1-.287*j);
  const c=ice?(j?0x7f96b9:0x7581aa):shore?(j?0x598e9e:0x74809e):(j?0x826565:0x896373);
  (shore?headland:rockFace)(g,x,shore?-1.77:-1.7,z,7+R()*8,6+R()*5,h,c,ice?0xfff9fd:shore?0x82b0a7:0xb78974,i*.96+j);
 }
 for(let k=-1;k<=1;k+=2)for(let i=0;i<4;i++){
  (shore?headland:rockFace)(g,k*(16+i*4),-2,5-i*6,5+R()*5,7.3,(ice?10:7)*(R()*.6+.65),ice?0x657ea0:0x6c858e,ice?0xf0f5fa:0x93a18c,k*i*.52);
 }
}
function nimbus(g,x,y,z,w,h,c){
 for(let i=0;i<6;i++){
  const a=i*.2,p=sin(a*PI);
  g.ball(x+w*(a-.5),y+p*.19*h,z+sin(i*2.1)*w*.06,w*(.141+.126*p),h*(.28+.77*p),.24*w,
   (nx,ny,nz,l)=>mix(0x94afc7,c,clip(.54+.33*ny+.14*l)),9,4);
 }
}
function bog(g,x,y,z,s,c,seed){
 for(let j=0;j<5;j++){
  const a=seed+j*2.4,k=.63+.21*cos(j*4.41+seed),w=s*.105,h=s*(.55+.35*sin(a*3)),dx=cos(a)*s*k,dz=sin(a)*s*k;
  const p=[x-dz*.08,y,z+dx*.08],q=[x+dz*.08,y,z-dx*.08],b=[x+dx*.39,y+h*.55,z+dz*.39],tip=[x+dx,y+h,z+dz];
  const tilt=[b[0]+sin(a)*w,b[1]-.05*s,b[2]-cos(a)*w];
  tri(g,p,b,q,lit(c,-.53),c,lit(c,-.19));tri(g,p,tip,b,lit(c,-.16),lit(c,.29),c);tri(g,b,tip,tilt,c,lit(c,.21),lit(c,-.24));
 }
}
function gull(g,x,y,z,w,s){
 for(const side of [-1,1]){
  const a=[x,y,z],b=[x+w*.42*side,y+w*.226,z-.073*w],c=[x+w*side,y+w*s,z+w*.13];
  const d=[x+w*.45*side,y+w*.158,z+.15*w];
  tri(g,a,b,d,0xa9b3c4,0xfff9ee,0xf7ece1);tri(g,d,b,c,0xfdf5ee,0xfffdf3,0x62748b);
 }
}

/** Sea arch with a single contoured opening. All four feet extend below the
 * actual water surface, with undercut ribs, shore sand and foam at the join. */
// Differential erosion below a harder cap leaves thin ledges just above
// the high-water mark. Each block shares a foot with the rock behind it.
function stackRock(g,x,y,z,w,h,d,c,seed,green=false){
 const phase=seed*.717;
 const levels=[[-.24,.921,-.5],[.196,1,-.317],[.39,.939,-.207],[.434,1,-.072],[.539,.971,.015],[.804,.855,.05],[.921,.814,.19],[1,.539,.205]];
 const row=11;
 let prev=0;
 for(let i=0;i<levels.length;i++){
  const [H,f,l]=levels[i],st=g.positions.length/3;
  for(let j=0;j<row;j++){
   const a=j*T/row+phase,u=cos(a),v=sin(a);
   const wav=.126*sin(3*a+phase)+.063*cos(7*a-phase),r=f*(1+wav+.05*sin(9*a+phase+.627*i));
   const tilt=.063*sin(phase+a)+.038*cos(4*a+phase)+.074*u;
   const tone=l-.106*u+.082*v+.082*cos(3*a+phase)+.041*sin(5*a+phase);
   let col=lit(c,tone);
   if(i<3)col=mix(col,0x31677b,.239*(3-i));
   if(green&&i>=6)col=mix(col,i===7?0xa8bf58:0x719941,.83+.07*v);
   g.v(x+w*(r*u+.152*H*sin(phase)),y+h*(H+tilt),z+d*(r*v+.116*H*cos(phase)),col);
  }
  if(i)link(g,prev,st,row);
  prev=st;
 }
 const tip=g.v(x,y+h*1.028,z,green?0xadc670:lit(c,.244));
 for(let j=0;j<row;j++)g.indices.push(prev+j,tip,prev+(j+1)%row);
}
function arch(g,foam,green,hx,hz,R){
 // Two unequal stacks, their wave-cut notches and a surviving slab between
 // them. The inner opening, front ledges and far wall have different profiles.
 const opening=[[-.95,-.68],[-.956,-.038],[-.88,.06],[-.852,.511],[-.837,.607],[-.726,.646],[-.701,.799],[-.571,.939],[-.45,.984],[-.345,1.074],[-.149,1.073],[.058,1.177],[.208,1.133],[.34,1.082],[.523,1.044],[.552,.919],[.624,.868],[.719,.829],[.768,.639],[.778,.579],[.89,.527],[.93,.341],[.903,.151],[.953,-.061],[.977,-.655]];
 const rim=[[-1.956,-.719],[-2.002,.053],[-1.854,.317],[-1.838,.45],[-1.907,.731],[-1.761,.842],[-1.663,.914],[-1.554,1.53],[-1.312,1.607],[-1.178,1.841],[-.708,1.888],[-.565,2.103],[-.17,2.178],[.145,2.117],[.292,2.128],[.681,1.999],[.801,1.764],[1.223,1.664],[1.287,1.396],[1.442,1.223],[1.602,1.17],[1.698,.625],[1.856,.546],[1.833,.034],[1.798,-.696]];
 const points=[];
 for(let i=0;i<opening.length;i++){
  const [x,y]=opening[i],[u,v]=rim[i],a=.11*sin(2.843*i)+.039*cos(i*1.8),e=.066*sin(5.87*i+.14);
  const p=(t,d,f=0)=>[hx+x+(u-x)*t,y+(v-y)*t+f,hz+d+.097*sin(i*1.064)];
  points.push([p(.98,-.521,.031),p(.38,-.677),p(.02,-.521,-.06),p(.03,-.132,-.083),p(.003,.324),p(.216,.44+.348*a),p(.375,.487+a),p(.417,.563+a),p(.686,.581+e),p(.74,.516+e),p(.826,.587+e),p(.944,.462+e),p(1,.308+.534*a),p(1,-.166+a,.041)]);
 }
 const colors=[0x657a66,0x767166,0x3e535c,0x4e5260,0x70584a,0x927158,0x906f5b,0xb99676,0xb18d69,0x8d6f52,0xc29974,0xb8916a,0x81aa56,0x99c966];
 for(let j=0;j<points.length-1;j++)for(let i=0;i<colors.length;i++){
  const k=(i+1)%colors.length;
  const t=(m,q)=>{
   const h=points[m][q][1],c=colors[q];
   const shade=.112*cos(m*.876+.54)+.06*sin(m*1.5+.29*q)+.095*(12-m)/12;
   return mix(lit(c,shade),0x306581,.715*smooth((.58-h)/.72));
  };
  quad(g,points[j][i],points[j+1][i],points[j+1][k],points[j][k],t(j,i),t(j+1,i),t(j+1,k),t(j,k));
 }
 for(const [x,z,w,h,d,c] of [[-1.529,.354,.58,1.433,.338,0xa48365],[-1.325,.578,.341,.931,.371,0x926954],[-1.798,.263,.563,.777,.424,0x846859],[1.427,.408,.586,1.546,.411,0xb3946b],[1.271,.586,.344,1.108,.296,0x92725c],[1.618,.457,.441,.819,.449,0xb89a72]]){
  stackRock(g,hx+x,-.35,hz+z,w,h,d,c,x,true);
 }
 for(let k=0;k<12;k++){
  const x=hx+(k%2?1:-1)*(.979+R()*.953),z=hz+(R()-.5)*1.679,s=.195+.38*R();
  stackRock(g,x,-.45,z,s,s*(.747+.737*R()),.67*s,mix(0x57666a,0xaf9071,R()),k*.752);
  foam.fade(x,-.245,z+.08,s*1.28,s*.851,0x225a69,.81,10);
 }
 for(let i=0;i<13;i++){
  const x=-1.315+R()*2.552;
  let at=9;
  for(let k=7;k<19;k++)if(rim[k][0]<=x&&rim[k+1][0]>=x){at=k;break}
  const a=rim[at],b=rim[at+1],h=a[1]+(b[1]-a[1])*clip((x-a[0])/(b[0]-a[0]));
  const size=.109+.187*R(),depth=.106+.144*R();
  const c=i%3?0x578843:0x7ea54b;
  stackRock(green,hx+x,h-.166,hz+.081*sin(8*i),size*1.53,.246,depth,c,i,true);
  for(let j=0;j<3;j++)tuft(green,hx+x+.033*j,h+.009,hz+.051*j,.116+size*.573,c,i*.684+j,7);
  if(i%2){
   const n=3+i%6;
   for(let k=0;k<n;k++){
    const px=hx+x+.044*sin(.852*k),y=h-.034-k*.061,z=hz+.41+.058*k;
    const dir=(k%2?1:-1);
    quad(green,[px,y+.023,z-.161],[px+.091*dir,y-.009,z+.013],[px+.102*dir,y-.128,z+.011],[px-.036*dir,y-.054,z],0x45753c,0x6ea44b,0xaac854,0x689d46);
   }
  }
 }
 palm(green,hx-.33,2.064,hz,.999,.314,.28);
}
function tideRings(g,x,z,w,d,seed,R){
 for(let j=0;j<3;j++){
  g.patch(51,3,(u,t)=>{
   const a=u*T,wave=.106*sin(5*a+seed)+.045*sin(9*a)+.059*cos(16*a+seed),r=.93+j*.123+.165*t+wave;
   const alpha=clip(.28+.322*cos(8*a+seed-j)+.221*cos(14*a-j))*(1-j*.254)*sin(t*PI);
   return [x+w*cos(a)*r,-.18-.021*j+.012*sin(6*a+t),z+d*sin(a)*r,tint(0xfaffee,1,alpha)];
  });
 }
 for(let i=0;i<34;i++){
  const a=R()*T,r=.99+.33*R(),s=.023+.036*R();
  g.fade(x+w*r*cos(a),-.167,z+d*r*sin(a),s*1.94,s,0xeaffff,.793,5);
 }
}
// Broken lip of surf on each sunlit foot, independent of the far ripples.
function cleftWake(g,x,z,w,d,seed,R){
 const h=-.229,offset=seed*.717;
 for(let j=0;j<3;j++){
  const base=j===0?.862:j===1?1:1.151;
  const axis=sin(j*7+seed),alpha=R();
  g.patch(23,3,(u,v)=>{
   const a=T*u+offset,turn=.082*sin(3*a+offset)+.053*cos(7*a-offset)+.053*sin(a*10+seed)+.037*axis;
   const r=base+turn+v*(j===0?.272:.218);
   const f=sin(v*PI)*(.56+.44*cos(7*a+3*j+seed)+.07*sin(21*a));
   const A=clip(f)*(j===0?.626:j===1?.742:.417)*(.848+.152*alpha);
   return [x+w*cos(a)*r,h+.022*sin(4*a+seed)+.019*j,z+d*sin(a)*r,tint(j===0?0x98f2e9:0xfafff5,1,A)];
  });
 }
 for(let i=0;i<17;i++){
  const t=R()*T,r=1.019+.382*R(),s=.011+.042*R();
  g.fade(x+w*r*cos(t),h+.036,z+d*r*sin(t),s*1.51,s,i%4?0xf1fffc:0x8ee3df,.81,6);
 }
}
function beachLight(water,sea,g,x,z,S,n,R){
 // Moving caustic light, cloud shadows and shallows. The large wash ends
 // gradually inside the deeper water instead of leaving a horizontal band.
 for(let j=0;j<64;j++){
  const X=R()*18-9,Z=-5-R()*14,r=.72+R()*.924;
  water.fade(X,-.223,Z,r*1.23,r*.768,j%2?0xc1fff2:0x195f88,.057+R()*.139,11);
 }
 for(let j=0;j<229;j++){
  const X=R()*15-7.5,Z=-4-R()*12;
  const w=.094+R()*.683,d=.011+.024*R(),y=-.183+.013*sin(j*.2451);
  const A=tint(j%5?0xd4fff5:0xfef4c3,1,.146+R()*.295);
  const b=tint(A,1,0);
  quad(sea,[X-w*.71,y,Z],[X,y,Z-d],[X+w*.54,y,Z+.023],[X-.17*w,y,Z+d],b,A,b,A);
 }
 tideRings(g,x,z,2.302,1.617,.01,R);
 tideRings(g,-S*2.96,-12.47,1.884,.723,2,R);
 for(const side of [-1,1])tideRings(g,side*4.357,-5.01,1.264,1.017,2.73*side,R);
}
function headlandDress(g,shade,brush,lamps,x,z,S,b,R){
 // A dais of herbs, pale path gravel and wind-bent brush around the keeper's house.
 shade.fade(x+.131,b+.016,z+.143,.862,.687,0x332830,.65,18);
 shade.fade(x+.276,b+.01,z+.183,1.283,.612,0x594037,.32,18);
 shade.fade(x+S*1.022,b+.015,z+.252,.748,.498,0x362334,.56,17);
 shade.fade(x,b+.018,z+.792,.516,.431,0x574537,.57,16);
 for(let i=0;i<59;i++){
  const a=i*T/59,r=.77+.26*R(),dx=1.511*cos(a)*r,dz=1.043*sin(a)*r;
  if(abs(dx)<.38&&dz>0||abs(dx)<.673&&abs(dz)<.632)continue;
  if(S*dx>.653&&abs(dz)<.539)continue;
  const h=.085+R()*.133;
  const p=[x+dx,b-.044,z+dz];
  shade.fade(p[0]+.025,b+.012,p[2]+.035,h*1.74,h*1.186,0x294935,.507,8);
  if(i%5===0)stone(g,...p,h*1.03,h*.81,h*.78,0xad9569,i);
  else{
   g.ball(...p,h*1.316,h,h*.93,mix(0x31715e,0x9bbe4f,R()),7,4);
   seaCress(brush,...p,h*1.726,i%2?0x81b653:0x4c9458,i*.727);
   if(i%3)for(let j=0;j<3;j++){
    const m=off(p,h*.74*sin(5*j),h*(.78+.188*R()),h*.744*cos(6*j+.43));
    brush.ball(...m,.034,.046,.035,[0xffd365,0xffebe1,0xff916c][i%3],5,3);
   }
  }
 }
 // Tapered pilings reach the sea floor; on the water, the projected
 // shadow softens towards the shore. One line of bronze treads catches sun.
 for(let i=0;i<7;i++){
  const Z=z+.95+.277*i,k=.51*sin(i*.446),X=x-k*S;
  for(const j of [-1,1]){
   const x0=X+j*.249;
   g.tube([x0,-.58,Z],[x0,b-.072-.102*i,Z],.06,.045,0x79533c,7);
   g.tube([x0,b-.18-.102*i,Z],[x0,b-.133-.102*i,Z],.068,.068,0x493f3c,6);
   g.ball(x0,b-.049-.102*i,Z,.019,.018,.018,0x544331,5,2);
  }
  const a=i*.14;
  shade.fade(X+.156,-.177+.064*(i/6),Z+.122,.639,.429,0x295452,.47,13);
  for(let j=0;j<2;j++)g.box(X,b+.065-.102*i,Z-.054+j*.13,.512,.006,.014,j?0x926544:0xe3b880,S*.14);
 }
 for(const s of [-1,1]){
  const a=x+s*.258,u=z+.666;
  g.tube([a,b+.025,u],[a,b+.493,u],.025,.024,0x4a5b54,6);
  lamps.ball(a,b+.493,u,.046,.067,.046,0xffda69,6,4);
 }
}
// Broad coastal leaves curl toward the sun. Petioles sit below the lobes,
// so no single triangle points out at the player.
function seaCress(g,x,y,z,r,c,seed,n=7){
 const K=random(194713+floor(seed*3776));
 for(let j=0;j<n;j++){
  const a=seed+2.399*j,A=cos(a),B=sin(a),r0=r*(.63+.581*K()),w=r0*(.223+.139*K());
  const u=K(),k=r0*(.318+.648*u),l=r0*(.945-.43*u),side=(K()-.5)*.139;
  const deep=lit(c,-.328-.131*u),cool=mix(c,0x1e6453,.432*K()),top=mix(c,0xffeb68,.077+.237*u);
  let old=0;
  for(const t of [0,.44,.731,.893,1]){
   const U=w*pow(abs(sin(t*t*PI)),.59);
   const b=g.positions.length/3;
   for(const e of [-1,0,1]){
    const sw=side*r0*t+U*e;
    const h=k*t+.255*r0*sin(PI*t)-.196*r0*t*t*t*t*t+.146*abs(e)*U-.052*e*U;
    const tone=mix(e===0?c:cool,e===-1?lit(top,.124):top,clip((t-.221)*1.03));
    g.v(x+A*l*t-B*sw,y+h,z+B*l*t+A*sw,mix(deep,tone,clip(t*1.733)));
   }
   if(t){
    if(t===1)g.indices.push(old,b+1,old+1,old+1,b+1,old+2);
    else if(t===.44)g.indices.push(old+1,b,b+1,old+1,b+1,b+2);
    else{g.quad(old,b,b+1,old+1);g.quad(old+1,b+1,b+2,old+2)}
   }
   old=b;
  }
 }
}
function shoreGarden(g,shadow,shells,H,x0,z0,R,k){
 for(let i=0;i<25;i++){
  const x=x0+(R()-.5)*1.719,z=z0+(R()-.5)*1.096,y=H(x,z),r=.069+.264*R();
  if(abs(x)<3.53&&z<3.6)continue;
  if(i%3===0)stone(g,x,y-.052,z,r*1.17,r*.741,r,mix(0xb78256,0xd4b485,R()),i);
  else{
   const c=mix(0x27786c,0x9eb955,R());
   g.ball(x,y+.011,z,r,r*.742,r,c,7,3);
   seaCress(g,x,y+.032,z,r*1.611,lit(c,.014),i);
   if(i%3===1){
    for(let j=0;j<3;j++)fleabane(g,x+r*.417*cos(4*j),y,z+r*.405*sin(j*3.32),.07+r*(.881+.247*cos(j)),i*3.03+j,j===0?0xffbc4a:0xfff9d9);
   }
  }
  shadow.fade(x+.048,y+.034,z+.048,r*1.75,r*1.253,0x9f6747,.615,9);
 }
 for(let i=0;i<13;i++){
  const x=x0-k*(.77+R()*.754),z=z0+.73*(R()-.5),y=H(x,z)+.027,r=.043+R()*.129;
  if(z<3.765)continue;
  stone(shells,x,y-.036,z,r,r*.62,r*.631,mix(0xda9575,0x928177,R()),2.133*i);
  shadow.fade(x+.031,y-.003,z+.038,r*1.38,r*.917,0x9a4c32,.38,7);
 }
}

// COAST • Honey sandstone at low tide. The shapes are neighbouring cells of
// a weathered seam network. Their centroids and fracture lines do not form a tray.
function reefs(rock,sand,st,cells,R,tide){
 const stones=[];
 for(let j=-5;j<=5;j++)for(let i=-6;i<=6;i++){
  const x=i+(R()-.5)*.41,z=j+(R()-.5)*.44;
  stones.push([x,z,i,j]);

 }
 function shore(x){return 3.38+.54*sin(x*.66+st*.71)+.25*cos(x*1.65+st)+.08*sin(x*3.7)}
 function hill(x,z){return -.068+.023*sin(.78*z-.5*x+st)+.019*sin(.61*x+.42*z)+.16*smooth((z-3.37)/2)-.49*smooth((-z-3.49)/2)}
 sand.patch(68,54,(u,v)=>{
  const x=25*u-12.5,z=18*v-6.36,k=shore(x),d=abs(z-k);
  let c=mix(0xf9dca0,0xe6af79,smooth((k+1-z)/3));
  c=mix(c,0xd5935a,exp(-d*d/.11)*.32);
  c=mix(c,0x51bbbb,smooth((-z-2.86)/1.84));
  const slope=smooth(max(abs(x)-7.68,z-7.66)*.39+.12*sin(1.76*z+x));
  return [x,hill(x,z)-.69*slope,z,mix(lit(c,.065*sin(2.13*x+z*.92)+.03*sin(17*u-99*v)),0x46b6b8,slope)];
 });
 for(let k=0;k<stones.length;k++){
  const [x,z,ix,iz]=stones[k],inPlay=abs(ix)<=3&&abs(iz)<=3;
  if(!inPlay&&(iz>3&&iz>shore(x)+R()*.39||iz===-5&&R()<.74||iz===-4&&R()<.19||abs(ix)>=5&&R()<.52))continue;
  let poly=[[x-1,z-1],[x+1,z-1],[x+1,z+1],[x-1,z+1]];
  // Each rock meets the same fracture as its neighbours.
  for(let j=0;j<stones.length;j++){
   const [a,b]=stones[j];if(k===j||abs(a-x)>1.91||abs(b-z)>1.91)continue;
   const nx=a-x,nz=b-z,d=.5*(a*a+b*b-x*x-z*z),next=[];
   for(let t=0;t<poly.length;t++){
    const p=poly[t],q=poly[(t+1)%poly.length],u=p[0]*nx+p[1]*nz-d,w=q[0]*nx+q[1]*nz-d;
    if(u<=0)next.push(p);
    if((u<=0)!==(w<=0)){const f=u/(u-w);next.push([p[0]+f*(q[0]-p[0]),p[1]+f*(q[1]-p[1])]);}
   }
   poly=next;
  }
  const c0=.61*sin(x*.71+z*.38+st)+.221*sin(z*1.47-x)+.135*R();
  const y=inPlay?.025+.035*c0:.014+.165*(R()-.41)-.26*smooth((-z-3.5)/2);
  const path=st===2?exp(-pow(x+1.4-.4*z,2)):.0;
  const size=(1-.052*R()-.123*max(0,tide+.1-c0)-.063*path)*(inPlay?1:.82+.102*R());
  let c=mix(0xe3b181,0xffdf9d,clip(.26+.35*c0+.19*R()+.5*path));
  c=mix(c,0x87bcb3,clip((-z-1.28)*.13+.107*sin(2*x+z)+tide*.163));
  const n=poly.length*2,centre=rock.v(ix,y,iz,lit(c,.064));
  if(inPlay)cells.push([ix,y,iz]);
  // Cut back the corners, with chips along the exposed lip.
  for(let q=0;q<poly.length;q++)for(let side of [-1,1]){
   const a=poly[q],b=poly[(q+side+poly.length)%poly.length],f=.049+R()*.128;
   const dx=(a[0]+f*(b[0]-a[0])-ix)*size,dz=(a[1]+f*(b[1]-a[1])-iz)*size;
   const light=-.146*dx-.093*dz;
   rock.v(ix+.9*dx,y-.002-R()*.009,iz+.9*dz,lit(c,light));
   rock.v(ix+.99*dx,y-.024-R()*.025,iz+.99*dz,lit(c,light*1.76-.115));
   rock.v(ix+dx,y-.25,iz+dz,lit(c,light-.435));
  }
  for(let i=0;i<n;i++){
   const a=centre+1+3*i,b=centre+1+3*((i+1)%n);
   rock.indices.push(centre,a,b);rock.quad(a,a+1,b+1,b);rock.quad(a+1,a+2,b+2,b+1);
  }
  if(R()<.56){
   const mx=ix+(.26+.05*R())*(R()>.5?-1:1),mz=iz+.175*R();
   for(let i=0;i<3;i++){
    const dx=.028*R(),dz=.024*R(),a=.031*R()+.022;
    tri(rock,[mx+dx,y+.002,mz+dz],[mx+dx+a,y+.002,mz+dz-.006],[mx+dx+a*.6,y+.002,mz+dz+.021],
     lit(c,i===2?.22:-.08));
   }
  }
 }
 for(let i=0;i<340;i++){
  const x=R()*12-6,z=3.63+R()*3.28,y=hill(x,z);
  const r=R()*.055+.015,c=mix(0xc68e59,0xfff8d6,R());
  tri(sand,[x-r,y+.02,z],[x,y+.024,z-r*.58],[x+r,y+.022,z+.032],lit(c,.11),c,lit(c,-.09));
 }
 return hill;
}
// A coconut palm grows successive fans around the heart of the crown. Each
// frond has its own bowed rachis. The leaflets follow its local tangent and
// fold down on either side, so the fan has volume from above and below.
function palmFan(g,p,s,seed,count=12,steps=11){
 const K=random(411418+floor(seed*73373));
 for(let j=0;j<count;j++){
  const a=seed+2.39996*j+.132*sin(2.474*j),A=cos(a),B=sin(a),age=j/(count-1);
  const l=s*(.574+.428*sin(.484+age*2.581)+K()*.149),w=s*(.126+.058*K());
  const lift=s*(.612-.69*age+.062*sin(5.451*j)),curve=s*(.587+.195*K());
  const arch=.4+.063*K(),sideLean=.296*K()-.148;
  const spine=(t,bend=0,fall=0)=>{
   const r=l*t*(.763+.258*sin(PI*.79*t))+.018*s;
   const q=bend+l*sideLean*sin(2.46*t);
   return off(p,A*r-B*q,lift*t-curve*t**3*.813+arch*s*sin(t*PI*.78)+s*(.064-.134*age)-fall,B*r+A*q);
  };
  const dye=mix(0x185f56,0x8fbf4b,clip(.916-.747*age+.12*cos(2.47*j)-.131*A));
  const deep=mix(0x164648,dye,.42),tip=mix(dye,0xdbe869,.391-.153*age),ray=mix(dye,0xfbd97f,.44);
  const ribbon=(t,u,c)=>{
   const b=.015*s*(1-.628*t);
   return v(g,spine(t,u*b,u===0?-.0073*s:0),c);
  };
  let last=g.positions.length/3;
  for(let i=0;i<=steps;i++){
   const t=i/steps,id=g.positions.length/3;
   ribbon(t,-1,dye);ribbon(t,0,ray);ribbon(t,1,tip);
   if(i){g.quad(last,id,id+1,last+1);g.quad(last+1,id+1,id+2,last+2)}
   last=id;
  }
  for(let side of [-1,1])for(let k=0;k<steps;k++){
   const t=(k+.257)/steps,r=.107+sin(PI*t)**.55;
   const size=r*(.811+.22*K()),reach=w*size*(.98+.063*side);
   const delta=min(.995-t,(.162+.064*K())*r);
   const fall=(.421+.352*K()+.247*age)*reach;
   const tint=mix(dye,tip,t*.563+.262*K()),light=lit(tint,.162-.092*side*A);
   const h=1/steps*(.446+.232*K()),jitter=(K()-.5)*.026;
   const P=(u,v)=>spine(clip(t+delta*u+h*v+.281*u*jitter),side*reach*u,fall*(.256*u+.744*u*u)+v*s*.011);
   const root=g.positions.length/3;
   v(g,P(0,-h*steps),deep);v(g,P(.44,-.879),lit(tint,-.127));v(g,P(.938,-.324),light);
   v(g,P(1,.096),tip);v(g,P(.47,.85),tint);v(g,P(0,.967),tint);
   v(g,off(P(.572,0),0,.012*s,0),light);
   for(let m=0;m<6;m++)g.indices.push(root+m,root+(m+1)%6,root+6);
  }
 }
 for(let j=0;j<4;j++){
  const a=seed+T*j/4,r=.061+.023*K();
  g.ball(...off(p,.093*s*cos(a),(-.055-j*.044)*s,.093*s*sin(a)),r*s,r*s*1.136,r*s,j===0||j===3?0xc38c40:0x916035,8,4);
 }
}
function shadePalm(g,x,y,z,s,lean,seed){
 const start=g.positions.length;
 palm(g,x,y,z,s,lean,seed);
 // Trade wind flexes the upper trunk seaward. The fans on the
 // sheltered side curl back without a sliced or flat silhouette.
 for(let i=start;i<g.positions.length;i+=3){
  const dz=g.positions[i+2]-z;
  const v=smooth((g.positions[i+1]-y)/s);
  g.positions[i+2]-=v*(.146*s+.19*max(0,dz)*max(0,dz)/s);
 }
}
function palm(g,x,y,z,s,lean,seed){
 const rows=[],K=random(341532+floor(seed*6922));
 for(let i=0;i<=16;i++){
  const v=i/16,u=.23*v+.77*sin(PI*.5*v);
  const h=-.115+1.425*v,w=s*(.1-.053*v+.016*cos(3.142*2*v)),depth=.041*s*sin(PI*v);
  const c=mix(0x82503a,0xd4995d,.389+.446*K()-.286*v);
  rows.push([h*s,w,lit(c,-.241),w,lean*u,depth]);
  if(i<16)rows.push([(h+.024)*s,w*1.024,lit(c,.236),w,lean*(u+.017),depth],[(h+.041)*s,w*.947,c,w*.974,lean*(u+.022),depth]);
 }
 lathe(g,x,y,z,rows,10,seed,.021);
 palmFan(g,[x+lean,y+s*1.31,z],s,seed,s<1.2?10:12,s<1.2?8:11);
}
function beacon(g,a,x,z,b,col,roofColour){
 const ink=0x293d4c,plaster=0xffefd6;
 // Lantern room, meridian ribs, maintenance gallery, narrow cast-iron stair door.
 lathe(g,x,b,z,[[0,.642,0x605447],[.113,.659,0x947862],[.219,.591,0xc4a37c],[.252,.54,plaster],
 [.97,.455,plaster],[.974,.46,col],[1.38,.421,col],[1.382,.418,plaster],[2.03,.342,plaster],
 [2.132,.426,lit(col,-.2)],[2.18,.512,ink],[2.259,.516,ink],[2.274,.342,plaster],[2.381,.344,col]],20);
 lathe(a,x,b,z,[[2.38,.287,0xffb35c],[2.571,.284,0xffffac],[2.861,.283,0xffde72]],14);
 lathe(g,x,b,z,[[2.833,.371,ink],[2.896,.384,roofColour],[3.082,.189,roofColour],[3.163,.046,0xbf6444],[3.343,.012,0xf3c679]],16);
 for(let i=0;i<12;i++){
  const t=T*i/12,u=t+T/12,p=[x+.49*cos(t),b+2.27,z+.49*sin(t)];
  g.tube(p,off(p,0,.237,0),.014,.014,ink,4);
  g.tube(off(p,0,.218,0),[x+.49*cos(u),b+2.488,z+.49*sin(u)],.017,.017,ink,5);
  if(i%2===0)g.tube([x+.294*cos(t),b+2.342,z+.294*sin(t)],[x+.294*cos(t),b+2.879,z+.294*sin(t)],.024,.022,ink,5);
 }
 for(let j=0;j<3;j++){
  const p=[x-.045,b+.522+.585*j,z+.548-.072*j];
  g.box(...p,.174,j?.231:.416,.074,ink);
  a.box(p[0],p[1]+.013,p[2]+.036,.084,j?.15:.193,.016,j?0xffdd86:0x976345);
  g.box(p[0],p[1]+.157,p[2]+.041,.21,.043,.098,col);
 }
 // Putty reveals, a split wooden door, side windows and the copper drip
 // edge under the lantern. Keep them on the wall at every azimuth.
 lathe(g,x,b,z,[[.264,.542,0xe3b791],[.293,.54,0xffefcc]],22);
 lathe(g,x,b,z,[[2.02,.356,0xcc5733],[2.054,.389,0xa5472c],[2.075,.395,0xffb360]],22);
 lathe(g,x,b,z,[[2.847,.389,0x613630],[2.867,.4,0xffba67],[2.891,.398,0xb23623]],22);
 for(let i=0;i<12;i++){
  const angle=T*i/12;
  const p=(r,h)=>[x+cos(angle)*r,b+h,z+sin(angle)*r];
  g.tube(p(.385,2.902),p(.034,3.162),.009,.006,0xe46338,4);
  if(i%2===0)g.tube(p(.348,1.996),p(.494,2.181),.029,.041,0x444656,6);
 }
 for(let s of [-1,1]){
  for(let j of [0,1]){
   const dx=[.482,.391][j],h=[.735,1.619][j],k=x+s*dx;
   g.box(k,b+h,z,.077,.251,.174,0x353643);
   a.box(k+s*.041,b+h,z,.026,.184,.106,0xffe19b);
   g.box(k+s*.052,b+h+.01,z,.019,.018,.135,0x4b3c34);
   g.box(k+s*.008,b+h-.118,z,.114,.047,.224,0xb9623d);
  }
  g.box(x-.045+s*.088,b+.52,z+.567,.019,.389,.036,0x5e4131);
 }
 g.box(x-.046,b+.445,z+.583,.145,.198,.029,0x305252);
 g.ball(x+.002,b+.482,z+.612,.016,.018,.019,0xe3993e,6,3);
 g.box(x-.044,b+.337,z+.583,.163,.046,.034,0x713933);
 for(let j=0;j<4;j++)g.box(x,b+.16-.046*j,z+.608+.112*j,.41,.156,.155,0xb29b79);
}
function cottage(g,a,x,y,z,w,d,c,roofColor){
 g.box(x,y+.29,z,w,.633,d,c);g.box(x,y+.069,z,w+.061,.153,d+.041,0x796855);
 roof(g,x,y+.606,z,w*.563,.452,d*.586,roofColor,.051);
 g.box(x+w*.25,y+.86,z-d*.122,.198,.61,.2,lit(c,-.15));
 g.box(x+w*.25,y+1.174,z-d*.122,.257,.082,.243,0x5b4945);
 for(const side of [-1,1]){
  g.box(x+side*.245*w,y+.377,z+.503*d,.182,.22,.05,0x564540);
  a.box(x+side*.245*w,y+.377,z+.533*d,.157,.154,.013,0xffcc76);
  g.box(x+side*.245*w,y+.377,z+.551*d,.026,.182,.017,0x4f5c5c);
 }
 g.box(x,y+.244,z+.517*d,.166,.446,.061,0x385855);
 g.box(x,y+.29,z+.56*d,.119,.317,.036,0x406a63);
 g.box(x,y+.165,z+.593*d,.1,.078,.022,0x304841);
 g.ball(x+.036,y+.255,z+.603*d,.009,.011,.009,0xffcd5c,6,3);
 g.box(x,y+.468,z+.556*d,.197,.036,.111,0xb66c3c);

 for(let s of [-1,1]){
  const X=x+w*.5*s;
  g.box(X,y+.353,z,.039,.287,.245,0x754431);
  a.box(X+s*.028,y+.353,z,.022,.206,.174,0xffcf87);
  for(const dir of [-1,1])g.box(X,y+.394,z+d*.478*dir,.05,.419,.034,0x6e412c);
  g.box(x+s*.19,y+.224,z+d*.576,.229,.022,.076,0x834724);
  g.tube([x,y+1.039,z+.591*d],[x+w*.56*s,y+.598,z+.591*d],.036,.026,0x513c32,6);
  g.box(x+s*w*.568,y+.611,z,.032,.054,d*1.189,0x42615e);
  g.box(x+.213*s,y+.596,z+.547*d,.417,.043,.062,0x8e5536);
 }
}
function cockle(g,x,y,z,r,a,c){
 const k=g.v(x,y,z,c);
 for(let i=0;i<=10;i++){
  const b=a+(i/10-.5)*1.84,q=r*(i%2?.93:1);
  g.v(x+cos(b)*q,y+.048*r,z+sin(b)*q,lit(c,i%2?-.135:.15));
  g.v(x+cos(b)*q*.54,y+(.26+.09*(i%2))*r,z+sin(b)*q*.54,lit(c,i%2?.26:.11));
  if(i){const b=k+2*i;g.indices.push(k,b,b+2);g.quad(b-1,b,b+2,b+1);}
 }
}
function starfish(g,x,y,z,r,a){
 const c=g.v(x,y+.2*r,z,0xffc461);
 for(let i=0;i<10;i++){
  const q=i%2?.425:1,t=a+i*T/10;
  g.v(x+r*q*cos(t),y+.034,z+r*q*sin(t),i%2?0xc85237:0xf37348);
  g.indices.push(c,c+i+1,c+1+(i+1)%10);
 }
}
function crab(g,parts=null){
 g.ball(0,.102,0,.238,.142,.172,0xe85735,10,5);
 for(const side of [-1,1]){
  for(let i=0;i<3;i++){
   const k=[side*(.224+.064*cos(i*2.44)),.094,i*.09-.05];
   const leg=parts?parts.legs[Number((side>0)===(i%2===0))]:g;
   leg.tube([side*.15,.086,0],k,.026,.036,0xce482b,5);
   leg.tube(k,off(k,.08*side,-.098,.071),.031,.008,0xe96637,4);
  }
  g.ball(.12*side,.218,.125,.055,.065,.048,0xffefc0,6,4);
  g.ball(.118*side,.248,.157,.026,.028,.021,0x362f36,6,3);
  const claw=parts&&side===1?parts.claw:g;
  claw.tube([.142*side,.115,.12],[.304*side,.166,.16],.04,.033,0xff9347,5);
  claw.ball(.313*side,.188,.185,.091,.074,.076,0xf84d34,7,4);
  for(const k of [-1,1])claw.tube([.31*side,.19,.198],[side*(.342+.06*k),.263,.26],.054,.014,0xff7953,5);
 }
}
W.shoreCrab=crab;
// A single deterministic generator serves ordinary map visits and
// the crossing. Never attach a second camera or start the next board
// while the native game still owns the earlier result.
function finishAll(cursor){
 for(;;){const q=cursor.next();if(q.done)return q.value}
}
W.coastPass=function*(stage){
 const n=stage.ordinal||1,tide=[0,.42,.12,.31,.85,.71,.54,.89,.64,1][n],dusk=n>=5,mist=n===7;
 const [sky,fog,light]=mist?[0xb0c9dc,0xb6d1d2,[.82,.93,.98]]:
  n===9?[0x4d6293,0xd9878a,[.77,.77,.94]]:
  dusk?[0xe8a885,0xffcea4,[1.035,.844,.797]]:[0x297fc3,0x9be0e9,[1.014,.99,.968]];
 const {part,R,cells,paintAir}=studio('coast',stage,1258,sky,fog,n%2?14:-14,light);
 const s=[0,1,-1,1,-1,-1,1,1,-1,1][n];
 const land=part('晴岬与层叠海蚀崖'),reef=part('砂岩层理与浅潮沟'),sea=part('潟湖'),glass=part('潮光',null,true),houses=part('赤顶灯塔与守灯屋'),windows=part('守灯人的窗',null,false,true);
 const distant=part('远岛和积云');range(distant,R,0);
 yield;
 const clouds=part('迎风的白云',null,false,true);
 for(let j=0;j<5;j++)cumulus(clouds,-20+j*10,3.55+R()*2.637,-30-R()*7,7.879+R()*4,1.83+R()*1.812,
   dusk?(mist?0xf4f4ee:0xffe4bf):0xfffdf2,dusk?(n===9?0xba94a3:0xacb8c2):0x87bdd5);
 // Keep the crown below the top crop at 320x568. The gangway terminates
 // on the non-playable shoreline, about a third of a tile off the first row.
 const lighthouse=s*(1.272+.167*cos(n*4.68)),Z=-6.476+.072*sin(2.31*n),base=.706;
 const cobalt=dusk?0x445978:0x245988,turquoise=dusk?0x468890:0x33b8ae;
 yield;
 sea.patch(47,54,(u,v)=>{
  const x=58*u-29,z=52*v-43,l=smooth((-z-3.198)/10.7),h=.029*cos(x*.92+z*2.7)+.015*sin(x*4.2-z*3.1);
  return [x,-.303+h,z,mix(turquoise,cobalt,clip(l+.153*sin(.7*x+.21*z)+.075*cos(1.17*x-z*.67)))];
 });
 yield;
 const H=reefs(reef,land,n,cells,R,tide);
 yield;
 const shadow=part('海岸上的暖影',null,true),brush=part('矮竹与海滨小花');
 const froth=part('礁石边的浪花',(node,t,a)=>node.setPosition(.046*sin(t*1.43),.019*sin(t*2.06),.041*cos(t*1.21)),true);
 beachLight(glass,glass,froth,lighthouse,Z,s,n,R);
 const spray=random(391257+n);
 for(let j=0;j<17;j++){
  const dx=R()*3.4-1.7,z=Z+(R()-.5)*2.23;
  // Leave navigable water off the outer shoulder of the headland.
  const x=s*max(s*dx,-s*lighthouse+(z<Z-.37?.643:z<Z+.22?.296:-.377));
  const w=.54+R()*.517,h=.543+R()*.473,d=.614+R()*.688;
  stackRock(land,lighthouse+x,-.37,z,w,h,d,mix(0x837b72,0xbb9673,R()),j*3.4,j%5===3);
  if(abs(x)>1||abs(z-Z)>.618)cleftWake(froth,lighthouse+x,z,w,d,j*3.4,spray);
 }
 yield;
 lathe(land,lighthouse,-.44,Z,[[0,1.89,0x384d5d,1.46],[.46,1.89,0x665755,1.47],[.64,1.77,0x9e8069,1.34],[.687,1.756,0x514640,1.331],[.958,1.63,0xb69879,1.195],[1.077,1.57,0x718e4c,1.18],[1.145,1.455,0xb4bd62,1.06]],18,1.2,.19);
 beacon(houses,windows,lighthouse,Z,base,n===7?0xa94736:0xd64b36,0xbc3a28);
 cottage(houses,windows,lighthouse+s*1.02,.59,Z+.18,.84,.735,0xffdcab,0x357179);
 for(let i=0;i<7;i++){
  const z=Z+.95+.277*i,k=.51*sin(i*.446);
  houses.box(lighthouse-k*s,base-.102*i,z,.59,.126,.36,0x978574,s*.14);
  for(let a of [-1,1]){
   const x=lighthouse-k*s+.274*a;houses.tube([x,.5-.10*i,z],[x,.936-.103*i,z],.032,.032,0xb78452,5);
   if(i)houses.tube([x,.919-.1*i,z],[lighthouse-.51*s*sin((i-1)*.446)+.274*a,1.019-.1*i,z-.277],.024,.024,0xffdfa2,5);
  }
 }
 yield;
 headlandDress(land,shadow,brush,windows,lighthouse,Z,s,base,R);
 yield;
 const lamp=part('巡海的灯芒',(node,t,a)=>{
  node.setPosition(lighthouse,base+2.595,Z);
  node.setRotationFromEuler(0,(t*25.7+42*n)%360,0);
 },true,true);
 orb(lamp,0,0,0,.81,0xffcd69,dusk?.48:.281);
 for(let i=0;i<2;i++)lamp.patch(14,6,(u,w)=>{
  const q=T*u,r=.115+w*(i?.63:.91),h=i?-.25-4.1*w:.25+5.4*w;
  return [h,r*cos(q),r*sin(q),tint(0xffd890,1,(dusk?.173:.074)*(1-w)**2)];
 });
 yield;
 const islet=part('海蚀洞和远海礁群');
 for(let j=0;j<7;j++){
  const x=(R()-.5)*19,z=-12-R()*11;
  stackRock(islet,x,-.465,z,.823+R()*.717,.313+R()*1.18,.64+R(),0x69878a,11*j,j%3===1);
 }
 const hx=-2.99*s;
 yield;
 arch(islet,shadow,brush,hx,-12.47,R);
 for(let side of [-1,1])cleftWake(froth,hx+side*1.476,-12.362,.711,.885,n*side,spray);
 yield;
 const cove=part('椰荫、海星与贝壳');
 for(const sign of [-1,1]){
  yield;
  shoreGarden(brush,shadow,cove,H,sign*3.56,4.795,R,sign);
  for(let j=0;j<25;j++){
   const x=sign*(3.768+R()*.987),z=-4.351-.947*R(),r=.127+.243*R();
   land.ball(x,.255,z,r,.742*r,r,mix(0x206d5d,0x8bae5d,R()),7,4);
   seaCress(brush,x,.214,z,r*1.65,mix(0x29745c,0x9dbe5b,R()),j*.713);
  }
 }
 yield;
 for(let j=0;j<13;j++){
  const x=(R()-.5)*5.852,z=-4.41-R()*.257,r=.08+R()*.17;
  if(abs(x-lighthouse)<1.01)continue;
  stone(islet,x,-.212,z,r,r*(1.178+R()*.36),r*.824,0x866959,j);
  shadow.fade(x+.074,-.119,z+.023,r*1.66,r*.82,0x32727a,.55,11);
 }
 for(const side of [-1,1]){
  yield;
  for(let i=0;i<5;i++){
   const x=side*(3.8+.392*i),z=-4.7-.362*i;
   stone(land,x,-.19,z,.78,.412+.23*R(),.775,0x937f61,i*2.01);
   seaCress(cove,x,.178,z,.464,i%2?0x98b953:0x4f974f,i);
  }
  if(side!==s||n===3){
   shadePalm(cove,side*3.957,.133,-5.067,1.51+.31*R(),-side*.48,n*1.51);
   shadePalm(cove,side*4.61,.153,-5.566,2.05,-side*.09,n*.54);
  }
  yield;
  for(let i=0;i<15;i++){
   const x=side*(2.51+R()*2.4),z=4.23+R()*2.29;
   if(i%3===0)stone(cove,x,.071,z,.166+R()*.262,.185,.29,0xd2936d,2*i);
   seaCress(cove,x,H(x,z)-.021,z,.133+.398*R(),mix(0x38856e,0xadbd57,R()),i);
  }
 }
 for(let i=0;i<19;i++){
  const x=(R()-.5)*7.77,z=4.17+R()*2.57,Y=H(x,z)+.037;
  if(i%5===1)starfish(cove,x,Y,z,.162+.103*R(),i);
  else cockle(cove,x,Y,z,.126+.117*R(),T*R(),mix(0xf2a289,0xfff3cf,R()));
 }
 yield;
 const wash=part('流过礁缝的浅水',(node,t,state)=>node.setPosition(.05*sin(.73*t),.005*sin(1.29*t)+.002*(state.pulse||0),0),true);
 wash.patch(40,39,(u,v)=>{
  const x=14*u-7,z=16*v-11.37;
  const k=smooth((-z+.7+.71*sin(.92*x+1.73*n)+tide*1.49)/5);
  const f=.5+.5*sin(1.66*x-2.75*z+1.6*sin(x*1.76+1.032*z));
  return [x,-.084+.057*tide+.03*k+.011*f-.192*smooth((-z-3)/3),z,tint(mix(0x44b9bf,0xb5fff2,f),1,k*(.3+.216*f)*smooth(v/.28)*smooth(min(u,1-u)/.19))];
 });
 yield;
 for(let j=0;j<2;j++){
  const foam=part(j?'退潮的泡沫':'来潮的浪尖',(node,t,state)=>{
   node.setPosition(.074*cos(t*.46+j),.008+.01*cos(t*.72+j),.158*sin(t*1.07+j*2.7)+.072*(state.pulse||0));
  },true);
  for(let k=0;k<57;k++){
   const x=(R()-.5)*16,z=-4.21-.136*j-R()*6.1;
   const y=z< -6?-.211:-.138;
   const w=.063+R()*.61;
   foam.patch(4,2,(u,v)=>[x+w*u,y+.015*sin(PI*u),z+.047*sin(u*6+k)+v*.049,
    tint(0xebfff8,1,.72*sin(u*PI)*sin(v*PI))]);
  }
 }
 yield;
 const sailX=t=>-s*(1.614+.376*sin(t*.161+.532*n)+.057*cos(t*.59+2*n));
 const sailZ=t=>-7.954-.144*cos(t*.161+.532*n)+.088*sin(t*.416);
 const yaw=t=>s*(23+10*sin(t*.231+n)+3*cos(.532*t));
 const sail=part('回港的帆',(node,t)=>{
  node.setPosition(sailX(t),-.359+.028*sin(2*t),sailZ(t));
  node.setRotationFromEuler(3.6*cos(t),yaw(t),3.6*sin(t*1.51));
 });
 lathe(sail,0,0,0,[[0,.39,0x30506c,.12],[.146,.566,0xc16b43,.167],[.19,.582,0xffecd2,.18]],9);
 sail.tube([0,.194,0],[0,1.384,0],.025,.014,0x805036,5);
 for(const side of [-1,1]){
  const m=side>0?.442:-.373,H=side>0?1.32:1.07;
  for(let j=0;j<4;j++){
   const i=j/4,k=(j+1)/4,A=t=>[m*t+.033*side,.258,.098*sin(PI*t)],B=t=>[m*t+.033*side,H-(H-.291)*t,.04*sin(PI*t)];
   quad(sail,A(i),A(k),B(k),B(i),0xf3d7a9,0xfff6de,0xfffbea,0xffedb7);
  }
 }
 tri(sail,[0,1.39,0],[0,1.26,0],[.276,1.29,.036],0xf25b3a);
 const boatShade=part('帆影',(node,t)=>{
  node.setPosition(sailX(t),-.249,sailZ(t));node.setRotationFromEuler(0,yaw(t),0);
 },true);
 boatShade.fade(.11,0,.06,.803,.291,0x184860,.508,13);
 yield;
 const flock=part('掠潮的海鸥',(node,t)=>node.setPosition(2.57*sin(.18*t),.149*cos(.89*t),.2*cos(.233*t)));
 for(let i=0;i<7;i++)gull(flock,-s*(.78+.33*i),2.19+.154*i+.29*sin(1.7*i),-8.65-R()*5,.125+.119*R(),.18*cos(i));
 const crabs=n===4?3:1;
 for(let j=0;j<crabs;j++){
  const c=part('借过的小蟹',(node,t,a)=>{
   node.setPosition(-1.61+j*1.59+.41*sin(t*1.21+j)+.108*(a.pulse||0),.213,4.53+.31*j+.127*sin(.6*t+j));
   node.setRotationFromEuler(0,18*sin(.67*t+j),3.1*sin(7*t+j));
  });crab(c);
 }
 yield;
 const channel={packet:null,reply:-1};
 if(n===1||n===3||n===8||n===9)for(let side of n===3||n===1?[-s]:[-1,1]){
  const x=side*3.51,z=-4.47;
  houses.tube([x,.036,z],[x,1.39,z],.051,.041,0xa6734b,6);
  houses.tube([x+side*.15,1.33,z],[x-side*.54,1.33,z],.046,.034,0xc18455,6);
  const chime=part('贝壳风铃',(node,t,a)=>{
   const u=t-channel.reply-.195;
   const echo=channel.reply>=0&&u>0?21*sin(u*10.16)*Math.exp(-1.872*u):0;
   node.setPosition(x-side*.421,1.31,z);node.setRotationFromEuler(0,0,7*sin(t*2.68)+echo+17*(a.pulse||0));
  });
  chime.tube([0,0,0],[0,-.25,0],.011,.009,0x735736,4);
  lathe(chime,0,-.25,0,[[-.146,.137,0xa1e4d4],[0,.073,0x6acaba],[.041,.018,0xffec8d]],8);
  chime.box(0,-.541,0,.089,.282,.014,0xe45f4e,.23);
 }
 yield;
 const out=yield* paintAir();out.channel=channel;out.skySlope=dusk?4.32:5.32;out.sunTint=dusk?0xffb177:0xffe9bd;return out;
};
W.locations.coast=stage=>finishAll(W.coastPass(stage));

// Snowfields sweep down the shoulders in long tongues. Shared vertices carry
// both light and snow cover across a ridge instead of switching by triangle.
function snowSpur(g,x,y,z,w,d,h,seed,near){
 const drift=w*.24*sin(2.47*seed),wind=d*.19*cos(seed*1.64);
 g.patch(near?32:24,near?16:11,(u,t)=>{
  const a=T*u+seed+.13*sin(t*3.8+seed),C=cos(a),S=sin(a);
  const fold=.51*sin(3*a+seed)+.25*cos(7*a-3*t)+.24*sin(10*a+2*t);
  const hill=sin(t*PI),r=pow(1-t,.69)*(1+.24*fold+.07*cos(5*a-6*t));
  const p=x+drift*t+w*(C*r+.075*hill*sin(t*5+seed));
  const q=z+wind*t+d*S*r;
  const elevation=t+hill*(.12*fold+.047*cos(7*t+2*a));
  const sun=clip(.47-.34*C+.14*S+.18*fold-.155*cos(a*6-seed));
  const flake=sin(a*8+3*t+seed)*.066+.052*cos(13*a-4*t);
  const snowline=.596-.119*fold-.078*C+.067*sin(4*a+seed)+flake;
  const snow=smooth((elevation-snowline+.141)/.243);
  const stone=mix(near?0x536f94:0x8295b3,near?0x9ebac9:0xb9c5da,sun*.87+.1*t);
  const crest=mix(0x95b6d5,0xfff6df,clip(.036+.86*sun+.128*t));
  const haze=.19+.32*(1-t)*(1-t);
  const col=mix(mix(stone,crest,snow),0xd4e2eb,haze);
  return [p,y+h*elevation,q,mix(col,0xfff5e7,smooth((t-.79)/.21)*.47)];
 });
}
function winterRange(g,R,sign,s){
 for(let j=0;j<2;j++)for(let i=0;i<8;i++){
  const x=(i-3.6)*9+R()*3,z=-42+j*15+R()*4,h=14*(.55+R()*.59)*(1-.287*j);
  snowSpur(g,x,-1.7,z,7+R()*8,6+R()*5,h,i*.96+j,false);
 }
 for(let k of [-1,1])for(let i=0;i<4;i++){
  snowSpur(g,k*(16+i*4),-2,5-i*6,5+R()*5,7.3,10*(R()*.6+.65),k*i*.52,true);
 }
 snowSpur(g,-sign*3.25,-.65,-25,8.6,5.35,8.24,.86+s*.315,true);
 snowSpur(g,sign*4.41,-.66,-22,6.77,4.67,6.61,1.1+s*.36,true);
}
// Snow loads each branch differently. Sections are closed around the spine
// of the drooping bough, dark and green underneath, chalky on its shoulders.
function cedar(g,x,y,z,h,frost,seed,simple){
 const lean=.033*cos(seed*3),levels=simple?4:6;
 const stem=t=>[x+h*t*t*lean,y+h*t,z+.018*h*sin(seed+t*2.8)];
 g.tube([x,y-.39,z],stem(.89),h*.034,h*.009,0x624638,6);
 for(let j=0;j<levels;j++){
  const f=j/(levels-1),count=(simple?6:8)-floor(2.1*f);
  const t=.283+.598*f+.019*sin(6*seed+2.7*j),base=stem(t);
  const spread=h*(.249-.153*f+.017*cos(seed*3+j*1.7));
  for(let k=0;k<count;k++){
   const a=seed+j*1.753+T*(k+.131*sin(k*2.2+seed))/count,C=cos(a),S=sin(a);
   const phase=a*5.12+j*2.1,load=clip(.44*frost+.31+.24*cos(phase));
   const len=spread*(.97+.164*sin(phase)),width=len*(.58+.23*f);
   const thick=h*(.069-.032*f)*(.83+.34*load);
   const sun=clip(.56-.36*C+.21*S+.12*sin(phase+1));
   const needles=mix(0x173f53,0x528378,.18+.67*sun);
   const white=mix(0x99b4d1,0xfffbe8,.23+.73*sun);
   g.patch(simple?6:8,simple?4:5,(u,v)=>{
    const a=T*u-PI*.5,U=cos(a),V=sin(a);
    const f0=pow(max(0,sin(PI*v)),.62),w=f0*(.82+.28*v);
    const b=len*v,across=w*width*U+.089*len*v*v*cos(phase);
    const drop=(.29+.19*load+.069*sin(phase))*len;
    const axis=.031*h*sin(PI*v)-drop*pow(v,1.35)+.017*h*v*cos(phase);
    const face=clip(.5+.5*(S*U*.51+V*.73));
    const cover=smooth((V+.18*load+.16*sin(phase+2*v)-.25*v*v-.055)*2.14);
    const pine=tint(needles,.71+.39*face+.093*v);
    const cap=mix(0x6b92ad,white,clip(.11+.84*face+.11*v));
    const color=mix(pine,cap,cover*smooth((1-v)*5.7));
    return [base[0]+C*b-S*across,base[1]+axis+V*w*thick,base[2]+S*b+C*across,
     simple?mix(color,0xacc5d5,.22):color];
   });
  }
 }
 const cap=stem(.923);
 g.patch(10,6,(u,t)=>{
  const a=T*u,r=h*(.052+.006*sin(3*a+seed))*pow(max(0,sin(PI*t)),.65)*(1.17-.52*t);
  const light=clip(.57-.25*cos(a)+.14*sin(a)+.17*t);
  return [cap[0]+r*cos(a)+h*.018*t,cap[1]+(.151*t-.077)*h,
   cap[2]+r*sin(a),mix(0x2b5e62,mix(0xa4bfd7,0xfffae6,light),smooth(t*2.24))];
 });
}
// Rounded exposed granite and drifting powder are a single cross-section.
function snowBank(g,x,y,z,w,h,d,seed,rock=.28){
 const cap=1-rock;
 g.patch(14,8,(u,v,i,j)=>{
  const a=T*u+seed,C=cos(a),S=sin(a),f=.072*sin(3*a+seed)+.061*cos(5*a-2*seed);
  const r=[.76,.96,1,.962,.912,.791,.607,.32,0][j]*(1+f);
  const k=[-.38,.059,rock*.58,rock,rock+cap*.29,rock+cap*.55,rock+cap*.78,.954,1][j];
  const exposure=clip(.34+.76*k-.29*C*r-.118*S*r+.055*sin(3*a)*r);
  const granite=mix(0x475f76,0x92a2a7,exposure);
  const mantle=mix(0x88a8c5,0xfff9e8,smooth(exposure));
  return [x+w*(r*C-.152*k),y+h*(k+r*f*.72),z+d*(r*S-.047*k),mix(granite,mantle,smooth((j-2.4)*.654))];
 });
}
// Timber shelter with a rolled drift on the windward slope. The short exposed
// eaves and inset chimney give the roof a silhouette from above and below.
function snowLodge(g,lamp,fire,x,y,z){
 const cedar=0x925139,shade=0x593d38,trim=0xb85d38;
 g.box(x,y+.298,z,1.92,.604,1.74,cedar);
 g.box(x,y+.045,z,2.037,.167,1.808,0x775747);
 for(let j=0;j<5;j++){
  g.box(x,y+.153+j*.096,z+.873,1.88,.019,.028,0x763e32);
  for(let k of [-1,1])g.box(x+k*.956,y+.153+j*.096,z,.033,.016,1.746,shade);
 }
 for(let k of [-1,1]){
  for(let s of [-1,1])g.box(x+.897*k,y+.337,z+s*.852,.087,.557,.118,shade);
  const X=x+.459*k;
  g.box(X,y+.348,z+.889,.356,.279,.059,shade);
  lamp.box(X,y+.354,z+.921,.273,.208,.021,0xffd580);
  g.box(X,y+.354,z+.935,.027,.22,.019,cedar);
  g.box(X,y+.353,z+.936,.295,.026,.021,cedar);
  g.box(X,y+.191,z+.937,.387,.052,.124,shade);
  g.ball(X,y+.22,z+.961,.195,.041,.064,0xf7f6ee,9,4);
  lamp.box(x+.97*k,y+.352,z+.154,.031,.197,.242,0xffce73);
  g.box(x+.993*k,y+.353,z+.154,.028,.211,.025,shade);
  orb(fire,X,y+.351,z+.979,.24,0xffb54a,.143);
  tri(g,[x,y+1.057,z+.888*k],[x-1.034,y+.59,z+.888*k],[x+1.034,y+.59,z+.888*k],0x613a31,cedar,0x8f4938);
  g.box(x,y+.616,z+k*.889,2.096,.085,.087,shade);
  g.box(x+k*1.067,y+.563,z,.096,.112,2.085,trim);
  for(let side of [-1,1])g.tube([x,y+1.039,z+k*1.018],[x+side*1.094,y+.551,z+k*1.018],.074,.069,0x813f31,7);
  const slope=(v,u)=>[x+1.112*k*v,y+1.054-.486*v-.053*sin(PI*v),z+2.056*(u-.5)];
  g.patch(10,7,(u,v)=>[...slope(v,u),mix(0x783c36,0xb35a3a,.47+.28*cos(u*13)+.116*sin(v*17))]);
  // Wind-scoured timber peeks through the broken lower edge.
  g.patch(20,12,(u,t)=>{
   const edge=abs(2*u-1),tail=.896+.062*sin(11*u+k)+.062*cos(17*u+.9*k)+.035*sin(u*30);
   const v=t*tail,q=slope(v,u);
   const round=smooth((1-t)*6.1)*smooth((1-edge)*6.5);
   const drift=.027*cos(7*u+5*t)+.019*sin(13*u+t);
   const white=clip(.82-.194*k-.29*t+drift*3.46+.16*cos(3.1*u));
   const col=mix(0x7596b2,mix(0xa9cce3,0xfff8e2,white),.14+.86*round);
   return [q[0],q[1]+.01+round*(.116+drift),q[2]-.061*(u-.5),col]
  });
  for(let i=0;i<5;i++){
   const p=slope(.87+.053*cos(i*3.8+k),.114+i*.195);
   g.ball(...off(p,0,.029,0),.107,.074,.167,(a,b,c,l)=>mix(0x829dbb,0xfff7e6,l),9,5);
  }
 }
 g.box(x,y+.262,z+.895,.271,.476,.067,0x37565b);
 g.box(x,y+.747,z+.907,.263,.149,.072,shade);
 lamp.box(x,y+.747,z+.952,.174,.083,.024,0xffd375);
 g.ball(x+.071,y+.267,z+.94,.017,.019,.017,0xf5bd57,6,4);
 for(let j=0;j<2;j++)g.box(x,y+.068-.039*j,z+1.034+j*.101,.471,.07,.138,0x805037);
 const cx=x-.47,cz=z+.071;
 g.box(cx,y+1.035,cz,.239,.596,.273,0x975343);
 for(let j=0;j<3;j++)g.box(cx,y+1.073+j*.067,cz,.25,.024,.284,0x763d32);
 g.box(cx,y+1.331,cz,.327,.108,.339,0x733929);
 g.box(cx,y+1.393,cz,.178,.023,.198,0x423239);
 for(let k=0;k<8;k++)g.ball(cx+.121*cos(k*PI/4),y+1.392,cz+.127*sin(k*PI/4),.073,.052,.069,0xf4f4ed,7,4);
}
function snowMarks(lines,stone,powder,H,gx,gz,s,R){
 // Sample the same snow height as the playable surface. The soft inner
 // shadow and raised rim stay attached even where the route crosses a drift.
 function hollow(x,z,w,d,dir,shade){
  const c=cos(dir),b=sin(dir);
  lines.patch(12,4,(u,t,i,j)=>{
   const a=u*T,X=x+(c*cos(a)*w-b*sin(a)*d)*t,Z=z+(b*cos(a)*w+c*sin(a)*d)*t;
   return [X,H(X,Z)+.009,Z,tint(j===3?0xfffefa:0x4978a0,1,[.535,.49,.32,.29,0][j]*shade)];
  });
 }
 for(let j=0;j<16;j++){
  const z=6.68-j*.205;
  if(z<3.56)break;
  const x=-1.84+.217*(j%2)+.47*sin(1.15*z+s*.21);
  hollow(x,z,.065,.119,.14+.24*cos(z),.95);
  hollow(x+.023,z+.067,.052,.056,-.07,.81);
 }
 for(let j=0;j<9;j++){
  const z=-5.86+.262*j,x=gx+.323*cos(j*.432);
  const y=H(x,z);
  const k=.341+.108*R(),d=.15+.054*R();
  stone.fade(x+.021,y+.031,z+.086,k*1.41,d*1.22,0x4e7390,.52,11);
  const p=R()*.244;
  snowBank(powder,x,y-.016,z,k,.124+.036*R(),d,.71*j+p,.54);
 }
 for(let i=0;i<91;i++){
  const x=R()*8.1-4.05,z=R()*9.5-4.1,y=H(x,z);
  const w=.016+.048*R(),a=R()*T;
  if(abs(x-round(x))<.28&&abs(z-round(z))<.22)continue;
  const col=i%3?0xfff8d8:0x4482a3;
  const p=[x,y+.01,z];
  tri(lines,p,off(p,w*cos(a),.003,w*sin(a)),off(p,w*.61*cos(a+.665),.001,w*.51*sin(a+.665)),tint(col,1,.291+.39*R()));
 }
 for(const sign of [-1,1]){
  for(let i=0;i<21;i++){
   const x=sign*(1.284+R()*2.45),z=3.68+R()*2.58,y=H(x,z),r=.061+R()*.252;
   if(i%3===0){
    snowBank(powder,x,y-.027,z,r*1.42,r*.47,r,1.37*i,.16);
    lines.fade(x+.068,y+.009,z+.059,r*1.67,r*1.12,0x5791a6,.313,9);
   }
  }
 }
}
function winterBush(g,shadow,H,x,z,r,R){
 const y=H(x,z),bark=0x7c5443;
 shadow.fade(x+.08,y+.01,z+.086,r*1.23,r*.931,0x456987,.627,10);
 for(let i=0;i<7;i++){
  const a=T*i/7,w=r*(.4+.49*R()),h=r*(.386+.612*R());
  const base=[x+.41*w*cos(a),y-.039,z+.41*w*sin(a)],tip=off(base,.51*w*cos(a),h,.51*w*sin(a));
  const mid=off(base,.12*w*cos(a),h*.62,.149*w*sin(a));
  g.tube(base,mid,r*.051,r*.038,bark,5);g.tube(mid,tip,r*.037,.004,bark,4);
  for(let j=0;j<2;j++){
   const b=a+j*1.9,p=off(mid,.32*r*cos(b),.126*r,.32*r*sin(b));
   tri(g,mid,p,off(mid,.116*r,.121*r,.137*r),0x205659,0x327557,0x729660);
  }
  if(i%2){
   for(let j=0;j<3;j++)g.ball(...off(tip,.072*r*cos(j*2.18),.028*r,.09*r*sin(j*2.18)),.064*r,.072*r,.063*r,j===1?0xe35431:0xad3225,5,3);
  }else g.ball(...off(mid,0,.049*r,0),r*.265,.074*r,r*.196,0xe4f2f6,6,3);
 }
}
function driftwood(g,shade,powder,H,R,side,gx,gz){
 const corner=side*2.62,z=-4.614;
 let last;
 for(let j=0;j<=6;j++){
  const x=side*(1.17+j*.557),d=-4.97-.267*sin(j*.73)+.064*R();
  const base=[x,H(x,d),d],h=.376+.089*R();
  g.tube(off(base,0,-.058,0),off(base,0,h,0),.053,.043,0x704536,7);
  powder.ball(...off(base,0,h,0),.081,.048,.095,0xfff7e5,7,3);
  shade.fade(base[0]+.051,base[1]+.008,d+.051,.244,.156,0x3f6689,.552,7);
  if(last)for(let h of [.141,.292])line(g,off(base,0,h,0),off(last,0,h,0),0x735943,.017,.052,4);
  last=base;
 }
 for(let i=0;i<12;i++){
  const x=side*(.891+R()*3.51),z=-4.397-R()*1.05,y=H(x,z),w=.126+R()*.382;
  snowBank(powder,x,y-.028,z,w,w*.51,w*.701,i*.937,.14);
  shade.fade(x+.095,y+.015,z+.09,w*1.341,w*.714,0x456e95,.43,9);
 }
 for(let j=0;j<9;j++){
  const front=j>=5;
  const x=side*(front?2.24+.454*(j-5):1.12+j*.724);
  const z=front?4.391+R()*1.46:-4.628-.4*R();
  winterBush(g,shade,H,x,z,.257+.16*R(),R);
 }
 for(let i=0;i<2;i++){
  const x=side*(3.787+.466*i),z=-2.76-1.273*i,y=H(x,z);
  snowBank(powder,x,y-.061,z,.475,.413,.521,i*.73,.54);
 }
}

// SNOW • A wind-scoured pass above the timber line. A single drift runs
// from the travellers' boots to the stairs. Ice shows through in sinuous patches.
function ice(g,veins,n,R,cells){
 const melt=[0,.761,.64,.974,.542,.51,.85][n],x0=1.54*cos(n*2.31);
 const track=(x,z)=>x-x0-1.842*sin(.635*z+.34*n);
 const edge=(x,z)=>smooth((hypot(x*.82,z*.75)-2.82)/2.53);
 const depth=(x,z)=>clip(1.28-abs(track(x,z))*.395+.279*sin(z+1.65*x)+.19*cos(x*2.34-z*1.37)+melt-.67);
 const H=(x,z)=>.015+.019*sin(.92*x+.54*z)+.023*cos(1.082*z-.47*x)+.047*(1-depth(x,z))+.04*edge(x,z)+.23*smooth((abs(x)-3.67)/1.32)+.267*smooth((-z-3.67)/2.68);
 // Keep the original quarter-metre sample points around the toys. The
 // granular surface opens into a single continuous lee slope at the
 // foreground and both shoulders, even in a side view down the pass.
 const reach=t=>t*.25+.058*max(t,0)**2;
 g.patch(100,99,(u,v,i,j)=>{
  const x=Math.sign(i-50)*(8.5+reach(abs(i-50)-34)),z=8.25+reach(j-80);
  const d=depth(x,z),m=edge(x,z);
  const light=clip(.636+.154*sin(.74*x+1.33*z)+.146*cos(1.15*x+.71*z)+.044*sin(2.8*x-3.3*z));
  let c=mix(0x739fc3,0xfffae9,light);
  const wash=smooth((.49+cos(x*.87-.76*z)*.32+sin(.32*x+z*.3)*.24));
  const pond=mix(0x76aec6,0xc1e9e4,clip(light*.56+.14+.214*wash+.054*cos(z*2.7+.73*x)));
  c=mix(c,pond,d*smooth((1-m)*1.92)*(.621+.197*melt));
  c=mix(c,0x9cbbd9,m*clip(.19+.19*sin(x*1.69-z*1.07)));
  const edgeSlope=smooth(max((abs(x)-4.8)/4.2,(z-5.51)/3.56));
  const front=z+.38*x+.52*sin(.58*x+.28*z);
  const wave=.14*sin(.42*x-.27*z)+.53*cos(.73*front)+.18*sin(.93*front+.94);
  const low=clip(.44+.356*wave+.263*cos(front*.39)+.068*sin(z-x*.7));
  const gradient=mix(0x7fa8ca,0xfff6df,smooth(low));
  const glade=clip(.51+.44*cos(.813*x+.32*z+.77*cos(.6*z))+.09*sin(x*.23+1.1*z));
  const shadow=smooth((.28-glade)*2.9)*smooth((front-5.7)/5.81);
  c=mix(c,mix(gradient,0x5984ae,.47*shadow),edgeSlope);
  const undulation=.326*wave-.057*max(0,z-7.66)+.048*sin(2.26*front);
  return [x,H(x,z)-1.12*smooth((-z-9.96)/1.79)+edgeSlope*undulation,z,c];
 });
 for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++)cells.push([i,H(i,j),j]);
 // Fine trapped-air fissures, with a blue wall and the sunlit edge next to it.
 for(let i=0;i<28;i++){
  let x=R()*8-4,z=R()*8-4,a=R()*T;
  if(depth(x,z)<.3)continue;
  const m=3+floor(R()*6);
  for(let j=0;j<m;j++){
   a+=(R()-.5)*1.235;
   const len=.132+.334*R(),x1=x+cos(a)*len,z1=z+sin(a)*len;
   const w=(1-j/m)*.032;
   const p=[x,H(x,z)+.006,z],q=[x1,H(x1,z1)+.007,z1];
   for(let s of [-1,1]){
    const c=tint(s===1?0xffffff:0x4586a9,1,.412*(1-j/m));
    quad(veins,p,q,off(q,-s*w*.58*sin(a),.0004,s*w*.58*cos(a)),off(p,-s*w*sin(a),.0004,s*w*cos(a)),c,c,tint(c,1,0),tint(c,1,0));
   }
   x=x1;z=z1;
  }
 }
 return H;
}
function stoneLamp(g,lamp,fog,x,y,z,k){
 const grey=0x828f98;
 const r=[[0,.29,grey],[.076,.28,0x9e9e98],[.093,.18,grey],[.245,.118,0x7e8b8d],[.392,.146,0x929692],
 [.433,.254,grey],[.479,.265,0xacb0b0],[.561,.201,0x505a69]];
 lathe(g,x,y,z,r.map(([a,b,c])=>[k*a,b*k,c]),8);
 for(let i=0;i<4;i++){
  const a=T*i/4+PI*.25;
  const p=[x+cos(a)*.198*k,y+.529*k,z+sin(a)*.198*k];
  g.tube(p,off(p,0,k*.292,0),.029*k,.028*k,0x5a6c76,5);
 }
 lathe(lamp,x,y,z,[[.543*k,.157*k,0xffb84a],[.683*k,.168*k,0xffefb7],[.817*k,.157*k,0xffc466]],8);
 lathe(g,x,y,z,[[.799*k,.24*k,0x576375],[.846*k,.326*k,0x7d8f96],[.895*k,.335*k,0xcee2e6],
  [.951*k,.29*k,0xe3f1ee],[1.07*k,.095*k,0xfff9e9],[1.158*k,.044*k,0xb3ccd6],[1.177*k,0,0xfffbe7]],8);
 orb(fog,x,y+.68*k,z,.61*k,0xffbd54,.322);
}
function snowGate(M,x,z,H){
 const {part,s,R}=M,gate=part('山门与覆雪檐梁'),wood=s===2?0x8b3b30:0x944636,bronze=0x4f5453;
 const y=H(x,z),span=1.402;
 for(const sign of [-1,1]){
  const X=x+sign*span;
  lathe(gate,X,y-.084,z,[[0,.264,0x536973],[.201,.217,0x929591],[.287,.211,bronze],[.337,.186,0xe1b774],
   [.36,.16,wood],[2.41,.127,lit(wood,.06)],[2.49,.205,0x583c36],[2.589,.211,0xbb5d3c]],11);
  for(let j=0;j<3;j++){
   const h=[.54,1.812,2.19][j];
   lathe(gate,X,y+h,z,[[0,.154,0x353c41],[.074,.161,0x806959],[.086,.153,0xfac976]],10);
  }
  gate.tube([X,y+2.36,z],[X-sign*.53,y+2.03,z],.069,.065,lit(wood,-.15),6);
  gate.tube([X,y+1.76,z],[X+sign*.569,y+.08,z-.69],.072,.086,0x895942,6);
  const side=sign*1.764;
  gate.box(x+side,y+2.079,z,.107,.166,.331,0xf5c380);
  gate.tube([X,y+1.93,z],[x+side,y+2.074,z],.069,.047,0x703d2a,5);
 }
 gate.box(x,y+2.086,z,3.79,.138,.199,0xb36042);
 gate.box(x,y+2.369,z,3.316,.195,.257,wood);
 gate.box(x,y+2.271,z,3.48,.044,.276,0xd4955c);
 for(let j=0;j<15;j++){
  const h=(i)=>.19*pow(abs(i/15*2-1),3)+.013*sin(i*.967);
  const w=.283,a=x-2.122+j*w;
  const p=[a,y+2.418+h(j),z],q=[a+w,y+2.418+h(j+1),z];
  const L=[[0,-.26,0x382f33],[.144,-.172,0x4a5a60],[.281,.014,0xfff9ec],[.247,.196,0xe2edf0],[.149,.338,0xd1e1ec],[.034,.376,0x6a7886],[-.038,.339,0x393d42],[0,-.26,0x392d2c]];
  for(let k=1;k<L.length;k++){
   const [u,v,c]=L[k-1],[r,s,d]=L[k];
   quad(gate,off(p,0,u,v),off(q,0,u,v),off(q,0,r,s),off(p,0,r,s),c,c,d,d);
  }
  for(let k of (j===0?[0]:j===14?[1]:[])){
   const edge=k?q:p;
   for(let i=1;i<L.length;i++)tri(gate,edge,off(edge,0,L[i-1][0],L[i-1][1]),off(edge,0,L[i][0],L[i][1]),i<4?0xbaced4:0x5b453e);
  }
  if(j%3)gate.tube(off(p,.069,.117,.35),off(p,.074,-R()*.3,.356),.034,.005,0xb9e6ee,5);
 }
 line(gate,[x-span,y+2.211,z+.14],[x+span,y+2.211,z+.14],0xeac896,.024,.235,13);
 for(let j=0;j<5;j++){
  const u=(j-2)*.48,h=1.97+.069*abs(j-2);
  const ch=part('山口风铃·'+(j+1),(node,t,a)=>{
   const strike=(a.pulse||0)*(1.1+min(4,a.combo||0)*.13);
   node.setPosition(x+u,y+h,z+.139);
   node.setRotationFromEuler(4*sin(t*1.91+j),8*sin(t*.43+j),(.55+strike)*13.1*sin(t*3.393+j*.73));
  });
  const b=.352+.105*(2-abs(j-2));
  ch.tube([0,.065,0],[0,-.22,0],.017,.012,0x694838,5);
  lathe(ch,0,-.215,0,[[-b,.073,0x995735],[-b+.042,.08,0xffcf71],[-b+.069,.071,0x9e6848],[-.047,.072,0xe5ae68],[0,.046,0xffedbb]],8);
  ch.tube([0,-.196-b,0],[0,-.357-b,0],.009,.009,0x623e34,4);
  quad(ch,[-.056,-.351-b,.013],[.063,-.353-b,0],[.073,-.633-b,.081],[-.044,-.67-b,.082],j%2?0x387f8a:0xe94c37,0xf49461,j%2?0x91b9b6:0xf37551);
 }
}
function mitten(g,x,y,z,yaw){
 g.ball(x,y+.057,z,.13,.086,.187,0xd24037,9,5);
 g.ball(x+.117*yaw,y+.048,z+.03,.06,.057,.094,0xb33331,7,4);
 g.box(x,y+.065,z+.17,.243,.116,.084,0xffede1);
 for(let i=0;i<5;i++)g.box(x+.043*(i-2),y+.126,z+.17,.019,.014,.08,0xb2ced1);
 for(let i=0;i<3;i++)g.ball(x+(i-1)*.048,y+.135,z+.062,.024,.014,.023,0xffefbc,4,2);
}
W.locations.snow=function(stage){
 const s=stage.ordinal||1,blue=s===6,dusk=s===2,frost=s===5;
 const [sky,fog,light]=blue?[0x475987,0xacb5d2,[.683,.778,.94]]:dusk?[0xeaa78d,0xedcabc,[.997,.888,.859]]:
  frost?[0x7caabe,0xbed4df,[.852,.925,.98]]:[0x75bee1,0xc5dfe7,[1,.994,.985]];
 const M=studio('snow',stage,4146,sky,fog,s%2?15:-13,light);
 const {part,R,cells,done}=M,sign=s%2?1:-1;
 const plain=part('蓝冰与雪洼'),lines=part('冰中的气泡与细裂纹',null,true),mountains=part('风口群峰'),firs=part('山腰林海'),grove=part('山口雪杉'),lamp=part('松脂暖灯',null,false,true),fire=part('灯火的暖雾',null,true,true),stones=part('山路与积雪石灯');
 const H=ice(plain,lines,s,R,cells),powder=part('松软积雪与风压痕迹'),under=part('投在雪上的长影',null,true);
 mountains.patch(24,21,(u,v)=>{
  const x=u*45-22.5,z=v*20-26.8,k=smooth((abs(x)-2)/12);
  return [x,.024+1.32*k+.13*cos(x+z)+.22*sin(.49*x+.32*z),z,mix(0x85a8ba,0xe1eaed,.36+.38*cos(x*.64+z))];
 });
 winterRange(mountains,R,sign,s);
 const gx=-.45*sign+.23*sin(s*3.6),gz=-6.36+.38*cos(1.86*s),hx=sign*2.271;
 const trunks=[];
 for(let j=0;j<34;j++){
  const x=(R()-.5)*25,z=-10-R()*8,h=1.17+R()*2.97;
  const gap=smooth(abs(x-.44*gx)/3.21);
  cedar(firs,x,.052,z,h*(.612+.388*gap),.87,j,true);
 }
 for(let sign of [-1,1])for(let j=0;j<10;j++){
  let x=sign*(2.68+R()*4.6),z=-5.57-R()*5.24,h=1.72+R()*2.79;
  if(abs(x-hx)<1.18+.23*h&&abs(z+8.96)<1.96)x=hx+sign*(1.169+.243*h+.32*sin(j));
  if(abs(x-gx)<1.94+.213*h&&z>-7.77)x=gx+sign*(2.061+.218*h);
  cedar(grove,x,.13,z,h,s===3?.52:1.0,j*.76,j>5);
  trunks.push([x,z,h]);
 }
 for(let i=0;i<8;i++){
  const x=sign*(3.89+1.9*R()),z=-5.2+R()*2.65,y=H(x,z);
  snowBank(stones,x,y-.072,z,.562,.691,.398,1.89*i,.61);
 }
 snowGate(M,gx,gz,H);
 const hut=part('雪岭驿屋');
 const hz=-8.53-.864*R();
 snowLodge(hut,lamp,fire,hx,.379,hz);
 for(let k of [-1,1]){
  snowBank(powder,hx+.885*k,.32,hz+.768,.468,.283,.435,k,.09);
  fire.fade(hx+.459*k,.438,hz+1.066,.549,.426,0xffb956,blue?.459:.191,14);
 }
 snowMarks(lines,under,powder,H,gx,gz,s,R);
 const sn=part('山口婆娑的灌木和栅栏');
 for(const sign of [1,-1]){
  driftwood(sn,under,powder,H,R,sign,gx,gz);
  const x=gx+sign*1.402,y=H(x,gz);
  under.fade(x+.12,y+.046,gz+.102,.519,.362,0x3a6282,.65,13);
  under.fade(x+.37,y+.021,gz+.223,.727,.42,0x285379,.33,13);
 }
 // Directional cast under the crosspiece and both posts.
 under.patch(26,9,(u,t)=>{
  const x=gx+4.4*(u-.5)+.471,z=gz+.463+(t-.5)*.646;
  return [x,H(x,z)+.02,z,tint(0x446687,1,.357*pow(sin(PI*u),.43)*sin(PI*t))];
 });
 if(s===4)for(let j=0;j<8;j++){
  // The path emerges along a crooked seam, never under a playing point.
  const z=-3.53+j,x=1.52+.062*sin(j*1.62);
  stone(stones,x,H(x,z)-.029,z,.272,.071,.236,0x879a9e,.509*j);
 }
 for(const side of [-1,1]){
  for(let j=0;j<(dusk?3:2);j++){
   const x=gx+side*(1.93+.713*j),z=gz+.824+.501*j;
   stoneLamp(stones,lamp,fire,x,H(x,z)-.024,z,j?.78:1.16);
   under.fade(x+.084,H(x,z)+.037,z+.051,.43,.289,0x436287,.711,12);
  }
  for(let j=0;j<4;j++){
   const x=side*(3.75+.87*R()),z=4.733+.54*j;
   snowBank(stones,x,H(x,z)-.042,z,.567,.392+.091*cos(j*3.47),.637,j*.93,.37);
  }
  stoneLamp(stones,lamp,fire,side*3.362,H(side*3.362,5.47),5.47,.926);
  cedar(grove,side*5.82,H(side*5.82,4.47),4.47,1.451,1,side);
  trunks.push([side*5.82,4.47,1.451]);
 }
 // The shadow field belongs to the snow itself, with no transparent planes
 // hovering above the undulations. Stagger the boughs along the long cast.
 for(let i=0,j=0;i<plain.positions.length;i+=3,j+=4){
  const x=plain.positions[i],z=plain.positions[i+2];
  if(z>-1&&z<2.42)continue;
  const u=abs(x-hx-.368),v=abs(z-hz-.29);
  let opacity=.57*smooth((1.64-u)/.49)*smooth((1.44-v)/.43);
  for(const [tx,tz,h] of trunks){
   const a=x-tx,b=z-tz;
   if(abs(a)>1.44*h||abs(b)>1.16*h)continue;
   const t=(a*.81+b*.586)/(h*(dusk?1.33:.958)),q=abs(.586*a-.81*b)/h;
   const w=(.337-.237*t)*(.878+.151*sin(t*28+tx));
   const amount=smooth((t+.17)/.34)*smooth((1.12-t)/.34)*smooth((w-q+.037)/.216);
   opacity=max(opacity,.51*amount);
  }
  const k=opacity*(blue?.56:1);
  plain.colors[j]*=1-.47*k;plain.colors[j+1]*=1-.317*k;plain.colors[j+2]*=1-.115*k;
 }
 if(s===1||s===5){
  for(let j=0;j<2;j++){
   const x=-2.23+j*.32,z=4.27+j*.136;
   mitten(stones,x,H(x,z)+.02,z,j?1:-1);
   under.fade(x+.053,H(x,z)+.02,z+.048,.237,.216,0x3f6590,.72,11);
  }
 }
 if(s===6){
  const star=part('铃铛的星座',(node,t,a)=>node.setPosition(0,.051*sin(t*.77),0),true,true);
  let last;
  for(let j=0;j<9;j++){
   const p=[-6.5+j*1.6,5.36+1.04*cos(j*1.3),-14.1+.68*sin(j*1.76)];
   orb(star,...p,.435,0xffde93,.84);
   if(last)star.tube(last,p,.012,.012,tint(0xb2e2f6,1,.49),4);last=p;
  }
 }
 for(let k=0;k<3;k++){
  const snow=part('飞雪',(node,t,a)=>{
   const phase=(t/(7.5+.86*k)+k/3)%1;
   node.setPosition(.727*sin(t*.483+k*1.89),-2.81*phase,.16*cos(.69*t+k));
  },true);
  for(let j=0;j<(frost?101:42);j++){
   const x=R()*12-6,y=R()*6.9-.1,z=-3.94-8*R(),r=.013+.026*R();
   const c=tint(0xfffdf4,1,.41+.55*R());
   tri(snow,[x-r,y,z],[x+r,y,z+.024],[x,y+2*r,z-.018],c);
  }
 }
 const scene=done();scene.pitch=14.5;return scene;
};

// RAIL • The grade crossing runs well past the station and through the forest.
// Inset sleepers, the planked footpath and the stone edge share a height function.
function mapleLeaf(g,x,y,z,r,a,c,rise=0){
 const m=g.v(x,y+.099*r,z,lit(c,-.12));
 for(let j=0;j<14;j++){
  const t=(j-6)*PI/7,q=j%2?.403:j===6?1:j===0||j===12?.37:.798;
  const dx=cos(a+t)*q*r,dz=sin(a+t)*q*r;
  g.v(x+dx,y+dz*rise+r*(.121+.114*sin(3*t)),z+dz,lit(c,.123*cos(a+t)+.13*cos(t*2)));
  g.indices.push(m,m+j+1,m+1+(j+1)%14);
 }
 const dx=r*cos(a),dz=r*sin(a);
 tri(g,[x-dz*.073,y+.119*r,z+dx*.073],[x+dz*.063,y+.119*r,z-dx*.063],[x-dx*.87,y-.863*dz*rise,z-dz*.87],0x9b4d2e);
}
// All stems and leaves receive a coherent colour wash in local
// space, including the reverse when the player orbits the station.
function washCanopy(g,scale=1){
 g.leafWash=true;
 const p=g.positions,c=g.colors,uv=g.uvs=[];
 for(let i=0,k=0;i<p.length;i+=3,k+=4){
  const x=p[i],y=p[i+1],z=p[i+2];
  uv.push((x*.442+z*.313+.051*y)*scale,(y*.534-.235*z+.031*x)*scale);
  c[k]=clip(1.105*c[k]);c[k+1]=clip(1.178*c[k+1]);c[k+2]=clip(1.218*c[k+2]);
 }
}
// A single tier of autumn leaves. The high, sunlit shoulder turns down
// over the next bough. Irregular lips and little fans grow out from the
// actual edge, so a low or moving viewpoint sees the same silhouette.
function flames(g,p,w,h,d,col,phase,far){
 const count=far?12:20,K=random(197931+floor(phase*28409));
 const berry=col[0]-col[1]>.34;
 const under=mix(col,berry?0x542f42:0x704236,.57),mid=mix(col,0xfa7c32,berry?.09:.04);
 const top=mix(col,berry?0xff9f43:0xffdf70,berry?.42:.5),warm=mix(top,0xffec9b,.58);
 const tintAt=t=>t<.41?mix(under,mid,clip(t/.41)):t<.8?mix(mid,top,(t-.41)/.39):mix(top,warm,clip((t-.8)/.31));
 const shell=g.positions.length/3,shift=.108*cos(phase*.7);
 const q=(u,k)=>{
  const a=T*u+phase+.058*k,A=cos(a),B=sin(a);
  const slope=.095*cos(a*2+phase)+shift*A+.05*sin(a*5+.5);
  const flute=.12*sin(4*a+.27*phase)+.084*sin(7*a-phase*.18)+.041*cos(11*a+phase);
  const shoulder=[.54,1.02,.96,.59][k],f=shoulder*(1+flute+.074*sin(13*a+.38*k));
  const t=[-.596,-.154,.294,.67][k]+slope+.098*cos(a*6+phase)+.057*sin(a*9+phase+.968*k);
  const sun=-.106*A+.062*B+.131*sin(4*a+phase)+.052*cos(7*a+phase);
  const color=tintAt([.075,.219,.572,.842][k]+sun+.039*sin(9*a+1.3*k));
  return [off(p,w*(f*A-.136*t),h*t,d*(B*f+.096*t)),color];
 };
 for(let k=0;k<4;k++){
  for(let j=0;j<count;j++){const [p,c]=q(j/count,k);v(g,p,c)}
  if(k)link(g,shell+(k-1)*count,shell+k*count,count);
 }
 const last=shell+3*count,tip=v(g,off(p,-w*.137,h*.943,d*.09),top);
 const base=v(g,off(p,.14*w,-h*.77,-.04*d),under);
 for(let i=0;i<count;i++){
  const j=(i+1)%count;
  g.indices.push(last+i,last+j,tip,shell+j,shell+i,base)
 }
 // Group individual leaves in loose pairs and triplets. Broad ochre
 // notes stay in shade; sparse yellow tips break into the sky.
 for(let j=0;j<(far?10:33);j++){
  const row=j%3+1,idx=(j*7+floor(j/count)*3)%count;
  const [at]=q(idx/count,row),a=T*idx/count+phase+.058*row;
  const A=cos(a),B=sin(a),ex=far?.304:.265;
  const span=.71+.57*K(),tilt=.29+K()*.5-.68*(row===1),spray=far?2:3;
  const k=(row===1?.35:row===2?.686:.869)-.13*A+.29*(K()-.32);
  for(let f=0;f<spray;f++){
   const t=a+.915*(f-.5*(spray-1))+.316*(K()-.5),F=cos(t),G=sin(t);
   const l=w*ex*(.44+.57*K())*span,m=.385*l,up=(tilt+K()*.29)*l;
   const root=off(at,-.193*l*A,-up*.29,-.193*l*B);
   const left=off(root,F*.46*l-m*G,up*.81+.071*l,G*.46*l+m*F);
   const right=off(root,F*.57*l+m*G,up*.78-.104*l,G*.57*l-m*F);
   const end=off(root,F*l,up*.886,G*l),shade=tintAt(k+.195*(K()-.37));
   quad(g,root,left,end,right,tintAt(k-.17),shade,tintAt(k+.162),shade);
  }
 }
}
function maple(g,x,y,z,h,c,seed,R,far=false){
 const bark=0x684132,W=h*(.302+.055*R()),sway=.049*h*sin(seed);
 const ankle=[x+.038*h*sin(seed*3.19),y+h*.273,z-.017*h],split=[x+sway,y+.464*h,z+.063*h*cos(seed)];
 const dye=mix(c,0xaa635a,far?.264:.05);
 g.tube([x,y-(far?1.65:.39),z],ankle,h*.042,h*.028,0x533637,far?5:7);
 g.tube(ankle,split,h*.03,h*.024,bark,7);
 g.tube(split,[x-.044*h,y+h*.88,z],h*.023,h*.008,lit(bark,.073),6);
 if(!far)for(let i=0;i<4;i++){
  const a=T*i/4+seed;
  g.tube(ankle,[x+.128*h*cos(a),y+.043,z+.129*h*sin(a)],h*.027,h*.008,bark,5);
 }
 for(let i=0;i<(far?4:7);i++){
  const t=seed+T*i*.383,u=i===0?0:.571+.208*sin(i*1.68+seed);
  const H=i===0?.934:.872-.27*u+.084*sin(3.42*i+.4*seed);
  const q=[x+W*u*cos(t)-.127*W,y+h*H,z+.92*W*u*sin(t)];
  const w=W*(i===0?.69:.535+.133*cos(2.16*i)),d=lit(dye,.068*sin(i*2.727)-.193*u);
  const elbow=[(q[0]+split[0])*.5,y+h*(.487+.032*sin(t)),(q[2]+split[2])*.5];
  if(far)g.tube(split,q,h*.016,h*.005,0x684242,5);
  else{
   g.tube(split,elbow,h*.022,h*.014,bark,6);
   g.tube(elbow,q,h*.016,h*.006,lit(bark,.12),5);
   for(let k=0;k<2;k++){
    const az=t+(k===0?1:-1)*1.163;
    g.tube(elbow,off(q,w*.61*cos(az),-.127*w,w*.61*sin(az)),h*.008,h*.004,0x714539,5);
   }
  }
  flames(g,q,w,w*(i?.658:.729),w*.933,d,t,far);
  if(!far)for(let k=0;k<4;k++){
   // Retain the established seed sequence for the station and the rails.
   const a=k*2.41+t,L=w*R();
   const b=off(q,w*.713*cos(a),w*(.08+.193*cos(k*2.32)),w*.747*sin(a));
   for(let j=0;j<2;j++){
    const col=j?mix(d,0xffdb80,.46):lit(d,.058);
    mapleLeaf(g,b[0]+j*.1*L,b[1]+j*.07*L,b[2]-j*.12*L,.098*w+L*.082,a+j,col,.7*cos(a));
   }
  }
 }
}
function crossing(base,iron,studs,shade,cells,s,R){
 const obs=0x4e4140,ironSide=0x726365;
 const H=(x,z)=>.022+.017*sin(.91*z+.56*s)+.009*cos(.78*x+1.516*z);
 // Aged hardwood, small steps, knots and scattered cross-grain checks.
 function sleeper(x,z,w,d,c,vertical){
  const X=w/2-.006,Z=d/2-.008,a=R()*.053,b=R()*.067;
  const plan=[[-X,-Z+min(.019,a)],[-X+a*.39,-Z],[X-.016,-Z],[X,-Z+.02],[X,Z-b*.3],[X-.024,Z],[-X+.024,Z],[-X,Z-.019]];
  const m=base.positions.length/3;
  for(let j=0;j<3;j++)for(let i=0;i<8;i++){
   const p=plan[i],dx=p[0]*(j===2?.964:1),dz=p[1]*(j===2?.969:1);
   const f=j===0?-.128:j===1?-.019:0;
   base.v(x+dx,H(x+dx,z+dz)+f,z+dz,lit(c,j===2?(-.056*Math.sign(dx)-.044*Math.sign(dz)):j===1?-.19:-.476));
  }
  link(base,m,m+8,8);link(base,m+8,m+16,8);
  const top=base.v(x,H(x,z),z,lit(c,.062));
  for(let i=0;i<8;i++)base.indices.push(top,m+16+i,m+16+(i+1)%8);
  // The upper face is a faceted fan. Resolve the real timber plane at
  // each occupied centre, rather than sampling the continuous bed below.
  const P=base.positions;
  for(let j=max(-3,Math.ceil(z-Z));j<=min(3,floor(z+Z));j++)for(let i=max(-3,Math.ceil(x-X));i<=min(3,floor(x+X));i++){
   for(let a=0;a<8;a++){
    const q=3*(m+16+a),r=3*(m+16+(a+1)%8),A=P[q]-x,B=P[q+2]-z,C=P[r]-x,E=P[r+2]-z;
    const den=A*E-B*C,u=((i-x)*E-(j-z)*C)/den,v=((j-z)*A-(i-x)*B)/den;
    if(u>=-1e-7&&v>=-1e-7&&u+v<1.0000001){
     cells[(j+3)*7+i+3][1]=(1-u-v)*P[top*3+1]+u*P[q+1]+v*P[r+1];break;
    }
   }
  }
  for(let j=0;j<3;j++){
   const along=.298*(R()-.5),start=(R()-.5)*.395,l=.062+.36*R(),width=.012+.029*R();
   const at=(u,v)=>{
    const a=x+(vertical?v:u)*w,b=z+(vertical?u:v)*d;return [a,H(a,b)+.006,b];
   };
   const mid=at(start,along);
   tri(studs,at(start-l*.62,along-.007),at(start+l*.43,along+.004),at(start+.026,along+width),
    lit(c,-.011),lit(c,-.031),lit(c,j===2?.159:-.133));
   if(j===0&&R()<.22)studs.ball(...mid,vertical?.018:.047,.004,vertical?.04:.021,lit(c,-.218),5,2);
  }
 }
 // Different lines are in service on different visits; the remaining surface
 // is joined platform timber. No outer frame surrounds the seven playable rows.
 const tracks=s===3||s===6?[-2,1]:[s%2===1?-1:0];
 base.patch(30,36,(u,v)=>{
  const x=u*26-13,z=v*15-6.9;
  return [x,-.081+.021*sin(x*2+5*z),z,mix(0x674d40,0xba8647,.448+.19*cos(x*2+z)+.25*sin(9*z-x))];
 });
 for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)cells.push([j,H(j,i),i]);
 const timber=s===4?0xc7996f:s===2?0xbe895f:0xcea477;
 for(let row=-4;row<=4;row++){
  if(tracks.includes(row)){
   for(let i=-10;i<=10;i++){
    // A matched pair under the rail head, with a narrow expansion joint.
    for(let side of [-1,1]){
     const width=side<0?.584:.416;
     sleeper(i+side*(.5-width*.5),row,width,1.202,mix(0x87604a,0xdeaf78,.42+.49*R()),true);
    }
    if(abs(i)>5)continue;
    for(let side of [-1,1])for(let j=0;j<2;j++){
     const x=i+(j?-.263:.263),z=row+.321*side;
     studs.box(x,H(x,z)+.012,z,.068,.016,.12,obs);studs.ball(x,H(x,z)+.023,z,.034,.021,.028,0xa38d76,5,2);
    }
   }
  }else{
   const south=tracks.includes(row+1),north=tracks.includes(row-1);
   const cuts=[row-.5+(north?.107:0),row+.097+.04*cos(s+row),row+.5-(south?.107:0)];
   for(let j=0;j<2;j++){
    const d=cuts[j+1]-cuts[j],z=(cuts[j+1]+cuts[j])*.5;
    let a=-10.79;
    while(a<10){
     let w=1.32+1.847*R();
     if(abs(a+w-round(a+w))<.093)w+=.195;
     const x=a+w*.5;
     sleeper(x,z,w,d,lit(timber,.04+.17*(R()-.67)),false);a+=w;
    }
   }
  }
 }
 for(let row of tracks)for(let side of [-1,1]){
  const z=row+.49*side;
  for(let i=-10;i<10;i++){
   const a=H(i,z),b=H(i+1,z);
   quad(iron,[i,a+.022,z-.073],[i+1,b+.022,z-.073],[i+1,b+.022,z+.073],[i,a+.022,z+.073],obs,obs,ironSide,ironSide);
   quad(iron,[i,a+.059,z-.043],[i+1,b+.059,z-.043],[i+1,b+.059,z+.043],[i,a+.059,z+.043],0xf0d6ab,0xf8ddb1,0x887475,0x8c7974);
   for(let k of [-1,1])quad(iron,[i,a,z+.042*k],[i+1,b,z+.042*k],[i+1,b+.061,z+.042*k],[i,a+.061,z+.042*k],obs,obs,ironSide,ironSide);
  }
 }
 for(let i=0;i<118;i++){
  const x=R()*11-5.5,z=-4.47+9.4*R();
  if(abs(x)<3.37&&abs(z)<3.46&&R()<.68)continue;
  const y=H(x,z)+.017,a=R()*T;
  const r=.054+R()*.112;
  mapleLeaf(studs,x,y,z,r,a,[0xa83d24,0xf0b742,0xcd641c,0xe68b36][i%4]);
  if(i%2===0)shade.fade(x+.044,y-.007,z+.036,r,r*.65,0x723d2b,.357,7);
 }
 return H;
}
// Rolled weatherproof roofs. The subtle curvature, pressed seams and
// rain hoods are visible in the overhead camera as the train passes.
function coachRoof(g,x,y,w,r,cab){
 const path=[[-1,-.059,0x2a3742],[-1,.007,0x51606a],[-.919,.059,0x586472],[-.76,.106,0x697881],[-.516,.149,0x85969a],[-.2,.16,0x71848f],[.194,.16,0x5c7084],[.5,.141,0x556577],[.748,.103,0x434e60],[.91,.061,0x3e4e58],[1,.01,0x465965],[1,-.059,0x263948]];
 for(const side of [-1,1]){
  const end=x+side*w/2;
  let start=g.positions.length/3;
  for(const [a,b,col] of path)g.v(end,y+b,a*r,lit(col,-.276));
  for(let i=1;i<path.length-1;i++)g.indices.push(start,start+i,start+i+1);
  g.tube([x-w*.5,y-.026,r*side],[x+w*.5,y-.026,r*side],.023,.023,side<0?0xb97f45:0x765437,6);
 }
 for(let i=1;i<path.length;i++){
  const [z0,b,c]=path[i-1],[z1,q,m]=path[i];
  const aa=[x-w*.5,y+b,z0*r],bb=[x-w*.5,y+q,z1*r];
  quad(g,aa,off(aa,w,0,0),off(bb,w,0,0),bb,c,lit(c,-.06),m,lit(m,.045));
  const n=cab?2:5;
  for(let k=0;k<=n;k++){
   const u=.023+(w-.046)*k/n;
   const si=lit(c,k===0||k===n?.15:.042);
   quad(g,off(aa,u-.019,.005,0),off(aa,u+.014,.011,0),off(bb,u+.014,.011,0),off(bb,u-.019,.005,0),lit(si,-.17),si,si,lit(si,-.122));
  }
 }
 for(const sign of cab?[0]:[-1,1]){
  const dx=x+w*.21*sign;
  g.box(dx,y+.161,0,.298,.062,.349,0x364657);
  g.box(dx,y+.212,0,.27,.056,.309,0x36414a);
  for(let j=0;j<4;j++)g.box(dx+j*.059-.088,y+.217,0,.021,.054,.319,0x8a7351);
  g.box(dx,y+.251,0,.328,.041,.357,0x566776);
  g.box(dx,y+.272,0,.289,.015,.325,0x849599);
 }
}
function trainBody(g,light,steam,col,span){
 const steel=0x394452,trim=0xfcc869,cream=0xffe8bc,moss=lit(col,-.25);
 for(let j=0;j<span;j++){
  const x=-j*2.481,b=j===0&&steam;
  g.box(x,.322,0,2.372,.157,.994,steel);g.box(x,.421,0,2.386,.061,1.034,0xc44828);
  for(let side of [-1,1])for(let m=0;m<3;m++){
   const px=x+(m-1)*.757,p=[px,.201,.431*side];
   g.tube(p,off(p,0,0,.108*side),.203,.203,0x272e41,16);
   const face=off(p,0,0,.113*side);
   for(let k=0;k<16;k++){
    const a=T*k/16,q=T*(k+1)/16,P=(a,r,dp)=>off(face,r*cos(a),r*sin(a),side*dp);
    quad(g,P(a,.203,-.008),P(q,.203,-.008),P(q,.161,.011),P(a,.161,.011),lit(0x393741,.081*sin(a)),0x383747,0x9a6944,0x946247);
    tri(g,face,P(a,.164,.011),P(q,.164,.011),0x913126,0x692b23,0x6a2f26);
   }
   g.ball(...face,.068,.068,.03,trim,6,3);
  }
  if(b){
   g.tube([x-.55,.794,0],[x+1.058,.794,0],.382,.382,col,14);
   for(let i=0;i<4;i++)g.tube([x-.438+i*.448,.794,0],[x-.406+i*.448,.794,0],.391,.391,i===3?steel:trim,14);
   g.tube([x+1.039,.794,0],[x+1.179,.794,0],.397,.36,steel,12);
   g.ball(x+1.173,.794,0,.066,.348,.348,0x3a3b40,12,6);
   g.box(x-.818,.957,0,.706,1.107,1.039,col);coachRoof(g,x-.803,1.559,.938,.592,true);
   for(let side of [-1,1]){
    g.box(x-.826,1.124,.53*side,.478,.457,.053,trim);
    g.box(x-.826,1.124,.562*side,.396,.383,.03,0x34616a);
    g.box(x-.812,1.127,.594*side,.035,.39,.017,trim);
    g.box(x-.819,.785,.521*side,.644,.044,.06,trim);
    g.box(x-.817,.613,.526*side,.281,.146,.061,0x743a24);
    for(let i=-1;i<=1;i++)g.box(x-.817+.071*i,.613,.559*side,.034,.073,.012,0xffc569);
    g.tube([x-.305,.929,.391*side],[x+.886,.929,.391*side],.02,.021,0xad7649,7);
    for(let i of [-.294,.31,.881])g.tube([x+i,.927,.311*side],[x+i,.927,.392*side],.022,.024,0xf5b455,6);
    if(side>0)for(let i=0;i<6;i++){
     const a=i*T/6;
     g.ball(x+1.214,.796+.261*sin(a),.261*cos(a),.026,.028,.027,0xb7854f,5,3);
    }
    g.box(x+.029,.688,.467*side,1.488,.059,.083,trim);
    g.box(x+.83,.519,.497*side,.405,.203,.195,steel);
   }
   lathe(g,x+.728,1.095,0,[[0,.156,steel],[.246,.12,steel],[.413,.186,0x554d4c],[.467,.195,0xe4b45a],[.519,.182,steel]],10);
   lathe(g,x-.065,1.05,0,[[0,.161,trim],[.226,.168,0xd59b4c],[.286,.104,trim]],9);
   g.tube([x+.975,1.18,0],[x+1.233,1.18,0],.123,.135,0xbc7a33,13);
   g.tube([x+1.215,1.18,0],[x+1.246,1.18,0],.142,.136,0xffc665,13);
   light.ball(x+1.227,1.18,0,.062,.121,.121,0xffe9a4,12,7);
   lathe(g,x+.728,1.593,0,[[0,.138,0x35353b],[.028,.123,0x262937]],12);
   lathe(g,x+.317,1.19,0,[[-.062,.043,0xa76236],[.118,.039,0xefa649],[.126,.112,0x824024],[.146,.104,0xffc653],[.231,.062,0xe69942],[.24,.017,0xd77222]],8);
   g.tube([x+1.218,.795,0],[x+1.262,.795,0],.099,.095,0xf0a84e,12);
   g.ball(x+1.259,.794,0,.042,.092,.092,0xda5530,10,5);
   g.box(x+1.19,.332,0,.105,.153,1.1,0xb64227);
  }else{
   g.box(x,.768,0,2.19,.691,1.012,col);
   g.box(x,1.031,0,2.2,.501,1.028,cream);
   coachRoof(g,x,1.327,2.35,.589,false);
   for(let sign of [-1,1]){
    const z=sign*.53;
    g.box(x,.702,z,2.176,.035,.031,trim);
    g.box(x,.491,z,2.173,.021,.033,lit(col,-.39));
    for(let e of [-1,1]){
     g.box(x+e*1.018,.579,z,.063,.228,.033,lit(col,.1));
     g.box(x+e*1.106,.787,z-.244*sign,.04,.597,.064,0xa97046);
    }
    for(let i=0;i<5;i++){
     const px=x+(i-2)*.417;
     g.box(px,1.038,z,.345,.386,.03,0x493b33);
     light.box(px,1.039,z+.022*sign,.289,.311,.021,i%3?0xffdc8a:0xf4af5d);
     g.box(px+.019,1.096,z+.039*sign,.296,.024,.017,0x693d2b);
     g.box(px,.806,z+.046*sign,.365,.034,.063,0x8d5b3e);
     g.box(px,.595,z+.023*sign,.372,.129,.027,lit(col,.079));
    }
   }
   for(const dir of [-1,1]){
    const end=x+dir*1.109;
    g.box(end,.839,0,.055,.822,.447,0x263e3e);
    g.box(end+.032*dir,.831,0,.049,.745,.363,lit(col,-.12));
    g.box(end+.06*dir,1.027,0,.034,.336,.279,0x643c2b);
    light.box(end+.087*dir,1.027,0,.018,.266,.223,0xffc774);
    g.box(end+.077*dir,.729,.123,.052,.024,.098,0xfec564);
    for(const side of [-1,1]){
     g.box(end+.014*dir,1.02,side*.369,.063,.31,.161,0x393c44);
     light.box(end+.059*dir,1.02,side*.369,.035,.252,.111,0xffcf86);
     g.box(end+.069*dir,.622,.276*side,.044,.384,.018,0xf1af5c);
     if((dir<0&&j===span-1)||(dir>0&&j===0)){
      g.tube([end,.581,.397*side],[end+.064*dir,.581,.397*side],.081,.069,0x583237,10);
      light.ball(end+.073*dir,.581,.397*side,.031,.055,.055,dir===1?0xffe19d:0xff523b,8,4);
     }
    }
    g.box(end+.025*dir,.404,0,.133,.031,.493,0xaf905b);
   }
  }
  g.box(x-1.211,.251,0,.152,.132,.233,steel);
 }
}
// Front-facing painted enamel numerals would disappear at this distance.
// Use the same arrangement of twelve marks and two hands as the pocket watch.
function railwayClock(g,x,y,z){
 const n=40;
 function disk(radius,depth,col,shade){
  const j=v(g,[x,y,z+depth],col);
  for(let k=0;k<n;k++){
   const a=k*T/n;
   v(g,[x+radius*cos(a),y+radius*sin(a),z+depth],mix(shade,col,.41+.38*sin(a)-.165*cos(a)));
  }
  for(let k=0;k<n;k++)g.indices.push(j,j+1+k,j+1+(k+1)%n);
 }
 let lip=-1;
 for(const [radius,depth,col] of [[.446,-.085,0x573336],[.456,.019,0x3c352c],[.428,.053,0x916043],[.407,.047,0xe5b867],[.392,.06,0x594539],[.367,.012,0x483635]]){
  const next=g.positions.length/3;
  for(let k=0;k<n;k++){
   const a=k*T/n;
   v(g,[x+radius*cos(a),y+radius*sin(a),z+depth],lit(col,.18*sin(a)-.214*cos(a)));
  }
  if(lip>=0)link(g,lip,next,n);
  lip=next;
 }
 disk(.371,.014,0xfff3cb,0xe4c492);
 const point=(a,d,w,h)=>[x+d*sin(a)+w*cos(a),y+d*cos(a)-w*sin(a),z+h];
 for(let i=0;i<12;i++){
  const a=T*i/12,width=i%3?.011:.019,start=i%3?.291:.261;
  quad(g,point(a,start,-width,.017),point(a,.343,-width,.017),point(a,.343,width,.017),point(a,start,width,.017),0x523635);
 }
 for(const [a,length,t,h] of [[-1.036,.216,.032,.022],[1.088,.281,.024,.028]]){
  quad(g,point(a,-.046,0,h),point(a,.077,-t,h),point(a,length,0,h),point(a,.077,t,h),0x342937);
 }
 disk(.036,.032,0xc46836,0x9d4023);
}
function stationBaskets(g,x,y,z,w,seed){
 const K=random(seed);
 g.box(x,y,z,w,.133,.185,0x8a462c);
 g.box(x,y+.057,z,w+.034,.038,.21,0xcf7846);
 for(let side of [-1,1])g.box(x+w*.38*side,y-.074,z,.061,.066,.144,0x453738);
 for(let j=0;j<13;j++){
  const px=x+(K()-.5)*w,py=y+.061,pz=z+K()*.068,a=K()*T;
  const c=j%3?0x4d7750:0x678442;
  for(let k=0;k<5;k++){
   const b=a+k*2.399,A=cos(b),B=sin(b),r=.059+.089*K(),h=k?K()*.146:.194;
   const p=[px,py,pz],q=[px+A*r*.64,py+h*.88,pz+B*r*.64];
   quad(g,p,off(q,-B*.044,.016,A*.044),off(p,A*r,h-.043,B*r),off(q,B*.045,-.018,-A*.045),lit(c,-.41),lit(c,.154),lit(c,.215),c);
  }
  if(j%2===0){
   const hl=j%4?0xffc445:0xffeee0;
   const flower=[px,py+.136+.048*K(),pz+.032];
   for(let k=0;k<5;k++){
    const u=k*T/5+a;
    tri(g,flower,off(flower,.052*cos(u),.052*sin(u),.024),off(flower,.051*cos(u+.92),.046*sin(u+.92),.028),0xe48236,hl,hl);
   }
  }
 }
}
function station(g,lamp,x,z,w){
 const bx=x-.906,cream=0xffe1b1,beam=0x673c31,copper=0xc97949,green=0x2e675a;
 const front=z+1.025;
 g.box(x,.035,z,w+.22,.31,2.265,0x936e54);
 g.box(x,1.008,z,w,1.64,1.94,0xf7dcad);
 g.box(x,.455,z,w+.05,.548,2,0x95543c);
 for(let j=0;j<3;j++)g.box(x,.402+j*.138,z+1.003,w,.017,.014,0x693c33);
 g.box(x,.211,z,w+.186,.087,2.116,0x553831);
 for(let i=0;i<=8;i++){
  const px=x+w*(i/8-.5);
  g.box(px,.989,z+.977,i%2?.063:.103,1.623,.174,beam);
  if(!(i%2)){
   g.box(px,.274,front,.129,.171,.16,0x59433b);
   g.box(px,1.571,front,.124,.119,.193,copper);
   for(let dir of [-1,1]){
    if((i===0&&dir<0)||(i===8&&dir>0))continue;
    g.tube([px,1.41,front+.021],[px+dir*.306,1.681,front+.101],.047,.049,beam,5);
   }
  }
  if(i===8)continue;
  const dx=w/8,k=px+dx*.5,door=i===2;
  g.box(k,door?.851:1.073,z+.99,dx*.829,door?1.297:.731,.081,0x563833);
  lamp.box(k,1.103,front+.023,dx*.652,.534,.035,i%3?0xffdf9b:0xf9b763);
  g.box(k,1.196,front+.054,dx*.657,.033,.037,0x86533f);
  g.box(k,1.116,front+.056,.036,.559,.035,0x87543b);
  if(door){
   g.box(k,.514,front+.029,.365,.458,.081,0x38685b);
   g.box(k,.523,front+.081,.276,.308,.025,green);
   g.ball(k+.134,.703,front+.082,.033,.033,.033,0xffc96d,7,4);
   g.box(k,.213,front+.102,.717,.084,.234,0xcead84);
  }else g.box(k,.761,front+.017,.551,.054,.162,0x83482a);
 }
 for(let i of [1,5,7])stationBaskets(g,x+w*(i/8-.5),.654,front+.091,.989,1776+i);
 g.box(x,1.713,z+1.129,w+.276,.126,.213,0x613a2d);
 for(let i=0;i<17;i++)g.box(x+w*(i/16-.5),1.745,z+1.207,.079,.105,.366,i%2?0xac673f:0x88503c);
 for(let s of [-1,1]){
  const k=bx+s*.787,side=front+.217;
  g.tube([k,1.728,side],[k,1.454,side],.014,.015,0x503828,6);
  lathe(g,k,1.184,side,[[0,.037,beam],[.064,.08,0x82513b],[.226,.09,0x92624e],[.245,.125,green],[.327,.026,0x315253]],8);
  lamp.ball(k,1.33,side,.096,.115,.096,0xffcd75,8,5);
 }
 // The tile rows overlap just enough to catch the sun in the top view.
 const width=w*1.115,span=width/20;
 for(let side of [-1,1]){
  const a=[x-width*.5,1.806,z+side*1.357],b=off(a,width,0,0),d=[a[0],2.705,z],c=off(d,width,0,0);
  quad(g,a,b,c,d,0x2d514f,0x35595a,0x49887e,0x5e9889);
  g.box(x,1.787,a[2],width+.039,.118,.129,0x2f4948);
  g.box(x,1.811,a[2]+side*.069,width+.038,.038,.03,0x80ac8e);
  const K=random(419+side);
  const p=(u,v)=>[a[0]+u*span,1.807+.899*v,z+side*1.357*(1-v)];
  for(let j=0;j<20;j++){
   for(let k=0;k<7;k++){
    const v=k/7;
    const col=mix(0x305752,0x70a892,.58*v+.341*K());
    quad(g,off(p(j,v),0,.027,0),off(p(j+1,v),0,.027,0),off(p(j+1,v+.15),0,.005,0),off(p(j,v+.15),0,.005,0),lit(col,.056),col,lit(col,-.094),lit(col,-.073));
   }
  }
  for(let j=0;j<=20;j++)g.tube(off(p(j,0),0,.021,0),off(p(j,1),0,.021,0),j%4?.024:.038,.031,j%2?0x487365:0x578474,5);
  tri(g,[x+side*w*.5,1.715,z-1.24],[x+side*w*.5,1.715,z+1.24],[x+side*w*.5,2.697,z],0xaa6c3e,0x875135,0x5c5140);
  g.box(x+side*w*.5,1.074,z-.046,.148,.707,1.155,beam);
  for(let dir of [-1,1])lamp.box(x+side*(w*.5+.075),1.074,z-.046+dir*.268,.033,.538,.423,0xffcf7e);
 }
 g.tube([x-width*.523,2.693,z],[x+width*.523,2.693,z],.093,.093,0x396056,9);
 g.tube([x-width*.516,2.749,z],[x+width*.516,2.749,z],.031,.031,0x7caf93,6);
 const q=z+1.275;
 g.box(bx,2.371,z+.896,1.275,1.224,.753,0xffe2af);
 g.box(bx,1.862,q,.89,.092,.12,0x744032);
 g.box(bx,1.913,q,1.411,.094,.168,0xa96643);
 for(const s of [-1,1]){
  g.box(bx+s*.563,2.434,q,.11,1.056,.115,beam);
  g.tube([bx+s*.59,2.89,q+.069],[bx+s*.437,2.75,q+.071],.033,.04,0x8e5134,5);
  g.tube([bx+s*.59,2.017,q+.065],[bx+s*.395,2.213,q+.064],.042,.033,0x9c5b3d,5);
  for(let i=1;i<=4;i++)g.box(bx+s*(.16*i-.04),1.911,q+.11,.039,.053,.026,0xffc472);
 }
 roof(g,bx,2.981,z+.8,.793,.543,.665,0x40776a);
 tri(g,[bx-.681,2.926,z+1.472],[bx+.681,2.926,z+1.472],[bx,3.432,z+1.472],0xdfab71,0xd89c5e,cream);
 for(let side of [-1,1]){
  g.tube([bx,3.484,z+1.48],[bx+.777*side,2.969,z+1.48],.051,.066,0x683a2a,7);
  g.tube([bx,3.458,z+1.526],[bx+.756*side,2.951,z+1.526],.031,.032,0xeaa963,6);
 }
 g.box(bx,3.187,z+1.479,.072,.522,.061,0x844827);
 g.box(bx,2.926,z+1.411,1.353,.078,.225,beam);
 railwayClock(g,bx,2.434,z+1.352);
 const cx=x+w*.328,cz=z-.363;
 g.box(cx,2.557,cz,.41,1.329,.367,0xac6049);
 for(let i=0;i<7;i++){
  g.box(cx,2.46+.115*i,cz,.42,.013,.373,0xda9563);
  g.box(cx+.08*(i%2?1:-1),2.516+.115*i,cz+.183,.014,.112,.008,0xcd825a);
 }
 g.box(cx,3.029,cz,.482,.071,.426,0x8a4834);
 g.box(cx,3.21,cz,.533,.137,.458,0x673f33);
 g.box(cx,3.287,cz,.479,.058,.402,0xd78a54);
 g.box(cx,3.321,cz,.344,.039,.25,0x513432);
}
function steamPlume(g,wind){
 for(let i=0;i<6;i++){
  const s=(i+.4)/6,w=.082+.235*s;
  g.ball(-s*(.6+wind.part),s*.95+i*.026,.1*cos(i*1.79),w*1.27,w,w,
   (x,y,z,l)=>tint(mix(0xa59d98,0xfff1d7,l),1,clip(.733-.5*s-.172*abs(x))),8,4);
 }
}
function signal(g,x,z,side){
 const y=.016;
 lathe(g,x,y,z,[[0,.172,0x473b37],[.16,.174,0x875742],[.185,.082,0x626367],[.633,.071,0x735048],[.98,.064,0xeac572],[1.553,.062,0x654541],[1.669,.056,0xf1ca78]],7);
 g.box(x,1.442,z,.331,.68,.194,0x38434a);
 for(let j=0;j<2;j++){
  const h=1.29+.292*j;
  g.ball(x,h,z+.116,.111,.111,.059,0x342d35,10,5);
  g.box(x,h+.137,z+.14,.29,.049,.249,0x342e2c);
 }
 for(let n=0;n<4;n++)g.box(x+side*.121,.264+n*.227,z,.223,.028,.095,0x473738);
}
function fleabane(g,x,y,z,h,seed,petal){
 const A=cos(seed),B=sin(seed);
 const root=[x,y-.039,z],neck=[x+A*h*.215,y+h*.68,z+B*h*.185],tip=off(neck,A*h*.044,h*.32,B*h*.051);
 g.tube(root,neck,.009,.007,0x667638,4);
 g.tube(neck,tip,.008,.006,0x7f904c,4);
 const radius=(.042+.019*sin(seed*3.17)+.082*h),tilt=.637+.19*A;
 for(let i=0;i<9;i++){
  const angle=seed+.69813*i,P=(t,r,k)=>off(tip,radius*r*cos(angle+t),radius*(k+r*tilt*sin(angle+t)),radius*(-.746*r*sin(angle+t)+.788*k));
  const q=P(0,1,.29);
  quad(g,tip,P(-.346,.779,.123),q,P(.346,.788,.162),lit(petal,-.132),petal,lit(petal,.248),petal);
 }
 g.ball(...off(tip,0,radius*.153,radius*.079),radius*.324,radius*.274,radius*.331,0xee9626,6,3);
}
function tuft(g,x,y,z,s,c,seed,N=8){
 const K=random(67231+floor(39516*seed));
 for(let j=0;j<N;j++){
  const a=seed+j*2.398,A=cos(a),B=sin(a),r=s*(.248+.445*K()),h=s*(.445+.525*K());
  const w=s*(.059+.066*K()),root=[x+.16*r*A,y-.023,z+.16*r*B];
  const p=(u,q)=>off(root,A*r*u*u-B*w*q,h*(1.648*u-.673*u*u-.466*u**4*r/s),B*r*u*u+A*w*q);
  const d=lit(c,.28*(K()-.413));
  quad(g,p(0,-.29),p(.499,-.779),p(.5,.747),p(0,.29),lit(d,-.291),lit(d,.058),d,lit(d,-.377));
  quad(g,p(.499,-.779),p(.933,-.33),p(1,.112),p(.5,.747),lit(d,.055),lit(d,.267),lit(d,.33),d);
 }
}
function stationVerge(g,side,R,autumn){
 const bank=(x,z)=>{
  const u=abs(x)-1.687,v=z-4.408;
  const peak=(1+.23*sin(x*4.61+z*1.47)+.163*sin(z*8.275-x*2.82));
  return -.146+.416*peak*smooth(u*1.56)*smooth(v*2.3);
 };
 const K=random(89548+side);
 const gold=[0x7d8e43,0x97a84c,0xaf9b42,0xb5a64e,0xc59c4e,0xdfba58];
 g.patch(24,16,(u,v)=>{
  const x=side*(1.67+u*5.767),z=4.389+v*3.636;
  const d=bank(x,z);
  return [x,d,z,mix(0x774b33,0xb69e4b,clip(d*1.846+.177+.17*sin(z*4+x*5)))];
 });
 for(let j=0;j<14;j++){
  const x=side*(2.48+R()*2.74),z=4.626+1.92*R();
  const r=.257+R()*.26,size=.233+.443*R(),y=bank(x,z);
  if(j%3===2)stone(g,x,y-.182,z,r*.57,.246,.223,0x956044,j*.758);
  for(let k=0;k<5;k++){
   const dx=x+cos(k*1.91)*.207,dz=z+sin(k*1.516)*.209;
   const h=bank(dx,dz);
   tuft(g,dx,h-.016,dz,.142+size*K()*.469,gold[(j+3*k)%6],j*1.629+k*1.777);
   if((j+2*k)%4===1)fleabane(g,dx,h,dz,.255+.173*K(),j*.918+3.271*k,k%2?0xffbd36:0xfff0c6);
  }
  if(j%2===0)mapleLeaf(g,x,y+.025,z,.094,K()*T,autumn[j%6]);
 }
 for(let i=0;i<180;i++){
  const x=side*(1.77+K()*4.62),z=4.54+K()*2.429;
  const h=bank(x,z);
  if(h<-.045)continue;
  tuft(g,x,h-.027,z,.067+.163*K(),gold[i%6],x*z,4);
  if(i%8===3)fleabane(g,x,h,z,.153+.229*K(),x*.47+z*4.35,i%3?0xfdf3ca:0xfcb239);
 }
}
W.locations.rail=function(stage){
 const s=stage.ordinal||1,evening=s===6,amber=s===4||s===5;
 const [sky,fog,light]=evening?[0x8d7479,0xea9a77,[.895,.773,.81]]:amber?[0xc99a70,0xe7b782,[1.037,.913,.839]]:[0x84bfd6,0xffdab2,[1,.972,.94]];
 const {R,part,cells,done}=studio('rail',stage,9231,sky,fog,s%2?12:-12,light);
 const base=part('桧木道口与道床'),edge=part('铁轨'),studs=part('铆钉木纹与落枫'),shadow=part('疏影',null,true);
 const H=crossing(base,edge,studs,shadow,cells,s,R);
 const hills=part('秋谷'),trunks=part('红叶溪谷的远林'),tall=part('榉树与枫树'),carpet=part('菊丛与野草');
 range(hills,R,2);
 for(let i=0;i<5;i++)cumulus(hills,-23+i*11,5+R()*2,-27,8+R()*3,1+R(),0xffecd5,0xacb3c0);
 const hollow=(x,z)=>-.109+1.29*smooth((-z-6.23)/21)*(.88+.39*sin(.66*x)+.51*sin(z*1.96));
 hills.patch(42,23,(u,v)=>{
  const x=42*u-21,z=-6.23-21*v,h=hollow(x,z),r=noise(x,z);
  return [x,h,z,mix(0x72413b,0xd19549,clip(.43+.23*sin(2*x+z)+.27*r+.17*h))];
 });
 // Low drifts of ground cover where the platform gives way to the grove.
 const hedges=part('枫下的野菊和落叶'),K=random(772676+s);
 for(let i=0;i<158;i++){
  const x=(K()-.5)*21.56,z=-7.68-K()*5.1,y=hollow(x,z);
  if(abs(x-(s%2?1.27:-.612))<2.81&&z> -10.13)continue;
  const h=.147+.416*K(),c=mix(0x71492e,0xcc8932,K());
  hedges.ball(x,y+.084,z,h*1.478,h*.684,h,(u,v,f,l)=>mix(0x764327,c,clip(v+.66)),7,4);
  for(let k=0;k<2;k++)tuft(hedges,x+h*(k-.5),y+h*.34,z+.22*h,h,c,x+z+k,4);
  if(i%4===0)fleabane(hedges,x,y+.159,z+h*.236,h+.199,i*3.729,0xffdf89);
 }
 const autumn=[0xbb492f,0xce722f,0xdf8134,0xe2a23b,0xae3a29,0xeeae41,0x7a804a];
 for(let i=0;i<37;i++){
  const x=(R()-.5)*31,z=-9.87-R()*9;
  maple(trunks,x,hollow(x,z),z,2.84+R()*2.82,autumn[(i+s)%7],i*2.12,R,true);
 }
 washCanopy(trunks,.96);
 const house=part('枫见驿与站钟'),lights=part('车站窗口',null,false,true),posts=part('信号和架空线');
 const sx=s%2?1.27:-.612;
 station(house,lights,sx,-8.495,4.733);
 for(let i=0;i<9;i++){
  const x=(i-4)*1.22;
  house.box(x,.042,-6.926,1.209,.266,1.702,0xb39579);
  house.box(x,.172,-6.15,1.185,.034,.098,0xf3c57b);
  if(i%3===1&&i!==4){
   house.box(x,.456,-6.69,.922,.099,.314,0xa34931);
   house.box(x,.721,-6.857,.941,.243,.071,0xba6338);
   for(let sign of [-1,1])house.box(x+.352*sign,.296,-6.75,.063,.476,.159,0x4c4236);
  }
 }
 shadow.fade(sx+.194,.193,-7.42,2.793,.817,0x533934,.55,15);
 const serviceZ=-5.39;
 const sign=s===2||s===5?-1:1,steam=s!==2&&s!==4;
 const speed=steam?1.139:1.493,offset=[0,12.5,9.719,10.91,14.9,8.431,12.44][s],length=s===6||s===2?3:2;
 // One train runs the full length of the line. Progress is in metres.
 // Integrate the deceleration and the equal run-up on departure so that
 // the crank pin, window light, engine and shadow all slow to rest together.
 const dock=12+1.24*sign*sx*.34+1.239*(length-1),brake=2.386;
 const hold=speed*(2.6+.18*s),u0=dock-brake,u1=dock+brake,u2=u1+hold,u3=u2+brake*2;
 const loop=30+2*brake+hold;
 const initial=offset<=u0?offset:offset<dock?u1-2*sqrt(brake*(dock-offset)):offset<u1?u2+2*sqrt(brake*(offset-dock)):offset+2*brake+hold;
 const timetable={stop:sign*(dock-12),occupied:false,guard:1,resumeAt:null,local:[]};
 const phase=t=>timetable.resumeAt==null?(initial+t*speed)%loop:
  (21.711+2*brake+hold+max(0,t-timetable.resumeAt)*speed)%loop;
 function travel(t){
  const u=phase(t);
  if(u<u0)return u;
  if(u<u1)return dock-(u1-u)**2/(4*brake);
  if(u<=u2)return dock;
  if(u<u3)return dock+(u-u2)**2/(4*brake);
  return u-2*brake-hold;
 }
 const head=t=>sign*(travel(t)-12);
 const danger=t=>{if(timetable.occupied)return timetable.guard;const u=phase(t);return smooth((u-u0+1)*2)*smooth((u2-u-.583)*2.5)};
 for(let j=0;j<47;j++)edge.box((j-23)*.436,-.029,serviceZ,.234,.139,1.514,mix(0x59443d,0x9c6243,R()));
 for(const side of [-1,1]){
  edge.box(0,.061,serviceZ+side*.452,21.6,.089,.109,0x544949);
  edge.box(0,.104,serviceZ+side*.452,21.6,.026,.119,0xc9b5a4);
  for(let j=0;j<3;j++){
   let x=side*(3.63+j*1.711+R()*.42),z=-7.33-j*.637;
   maple(tall,x,hollow(x,z),z,3.291+1.24*R(),autumn[(j+2*s+(side>0?0:2))%7],j*2.47+s,R);
   shadow.fade(x+.22,hollow(x,z)+.035,z+.28,.894,.419,0x443543,.51,12);
  }
  signal(posts,side*3.357,serviceZ+.99,side);
  shadow.fade(side*3.357+.082,.089,serviceZ+1.11,.463,.366,0x59362d,.636,11);
  for(let j=0;j<17;j++){
   const x=side*(2.68+R()*1.65),z=-6.146+R()*2.532;
   if(abs(z-serviceZ)<.634)continue;
   const r=.13+.22*R();
   tuft(carpet,x,z<-5.84?.133:-.035,z,r*.794,mix(0x68753e,0xb6964d,R()),j*.76);
  }
  const lever=part('臂板信号',(node,t,state)=>{
   node.setPosition(side*3.35,1.332,serviceZ+1.18);
   node.setRotationFromEuler(0,0,side*(4+41*(1-danger(t))-.76*(state.pulse||0)));
  });
  lever.box(side*.34,0,0,.702,.124,.047,0xd23b28);lever.box(side*.452,0,0,.092,.141,.051,0xffefbb);
  stationVerge(carpet,side,R,autumn);
 }
 washCanopy(tall,1.21);
 for(let i=0;i<4;i++){
  const x=-11.125+i*7.5,z=-11.53;
  posts.tube([x,-.571,z],[x,3.094,z],.093,.048,0x7b5041,8);
  posts.box(x,2.952,z,.097,.075,.974,0x754636);
  for(const k of [-1,1]){
   const dz=.352*k;
   lathe(posts,x,2.984,z+dz,[[0,.038,0x463746],[.109,.053,0xa2b393],[.146,.042,0xe4e7d4]],7);
   if(i<3)line(posts,[x,3.127,z+dz],[x+7.5,3.127,z+dz],0x564951,.009,.394,12);
  }
 }
 for(const red of [true,false]){
  // Keep the dark unlit lenses in the signal casing. Move the live
  // coloured glass by a few centimetres to change the signal.
  const light=part(red?'道口停车灯':'道口通行灯',(node,t)=>{
   const show=danger(t)>=.5;
   node.setPosition(0,0,show===red?.016:-.069);
  },false,true);
  for(const side of [-1,1])light.ball(side*3.357,red?1.582:1.29,serviceZ+1.106,.106,.106,.055,red?0xff4022:0x76f0ad,10,5);
 }
 // Wheels run at railhead height. Wrap only after the back coach has
 // disappeared beyond both the station and the nearest trees.

 const ride=(node,t)=>{node.setPosition(head(t),.121,serviceZ);node.setRotationFromEuler(0,sign===1?0:180,0)};
 const car=part(steam?'蒸汽机车':'夕照列车',ride),windows=part('车厢里的光',ride,false,true);
 trainBody(car,windows,steam,[0,0x27504a,0xcf7033,0x36495a,0x873d34,0x2b5350,0x284852][s],length);
 const shadowCar=part('驶过铁轨的车影',ride,true);
 for(let i=0;i<length;i++){
  shadowCar.fade(-i*2.481+.322,.017,.078,1.728,.82,0x372b36,.596,16);
  shadowCar.fade(-i*2.481,.016,0,1.314,.61,0x251622,.726,16);
 }
 const rod=part('轮缘连杆',(node,t)=>{
  const a=(travel(t)-offset)/.203;
  node.setPosition(head(t)+sign*.116*cos(a),.121-.116*sin(a),serviceZ);
  node.setRotationFromEuler(0,sign===1?0:180,0);
 });
 for(const k of [-1,1]){
  rod.box(0,.201,k*.59,1.588,.044,.028,0xf7c374);
  for(let j=-1;j<=1;j++){
   rod.ball(.757*j,.201,k*.578,.047,.047,.046,0xf2a54e,8,4);
   rod.ball(.757*j,.201,k*.61,.025,.025,.029,0x624141,6,4);
  }
 }
 if(steam){
  const jet=part('烟囱口的热气',(node,t)=>{
   node.setPosition(head(t)+sign*.728,1.713,serviceZ);
   node.setRotationFromEuler(0,sign===1?0:180,0);
   node.setScale(1,.86+.175*cos(7.16*t),1);
  },true);
  jet.patch(10,5,(u,v)=>{
   const radius=.069+.061*v,shade=.497*pow(1-v,.981);
   return [-.116*v*v+radius*cos(T*u),.485*v,.03*sin(PI*v)+radius*sin(T*u),tint(0xfff0d5,1,shade)];
  });
 }
 if(steam)for(let i=0;i<2;i++){
  const plume=part('汽笛余烟',(node,t,state)=>{
   const k=(.45*t+i*.53)%1,q=sin(k*PI)*(.83+.17*i);
   const forward=clip((travel(t+.087)-travel(t))/(speed*.087));
   node.setPosition(head(t)+sign*(.738-k*k*(.463+.748*forward)),1.739+.715*k,serviceZ+.045*sin(t*3+i));
   node.setRotationFromEuler(0,sign===1?0:180,0);
   node.setScale(max(.001,q),max(.001,q),max(.001,q));
  },true);
  steamPlume(plume,{part:.162*i});
 }
 // Foreground handrail beyond the planking, with a forgotten leather case.
 for(const side of [-1,1])for(let j=0;j<4;j++){
  const x=side*(1.96+j*.714),z=4.781;
  posts.tube([x,-.121,z],[x,.691,z],.085,.069,0x76442e,6);
  posts.box(x,.687,z,.194,.08,.201,0xb8713f);
  if(j)for(let k of [0,1])posts.box(x-side*.357,.279+.246*k,z,.7,.098,.118,0x895a3a);
 }
 // The path bends below the raised timber crossing.
 for(let i=0;i<83;i++){
  const x=(R()-.5)*9,z=4.78+R()*2.416;
  const c=autumn[(i+2)%7],r=.037+.126*R();
  if(abs(x)<1.46&&R()<.81)continue;
  mapleLeaf(carpet,x,-.047,z,r,T*R(),c);
  if(i%4===0)stone(carpet,x,-.15,z,r,r*1.28,r*.768,0x92735e,i*.664);
 }
 for(let i=0;i<27;i++){
  const x=(R()-.5)*8,z=-4.46+R()*8.8;
  if(abs(x)<1.83)continue;
  const k=.09+R()*.43;
  shadow.fade(x,H(x,z)+.022,z,k*1.652,k*.74,0x815239,.114,8);
 }
 const luggage=part('留在站台的藤箱');
 const x=2.566*sign;
 luggage.box(x,.292,4.246,.789,.562,.387,0xae6935);
 luggage.box(x,.483,4.246,.802,.183,.423,0xd59148);
 for(let k of [-1,1]){
  luggage.box(x+k*.233,.298,4.246,.072,.574,.429,0x6f4133);
  luggage.box(x+k*.233,.421,4.466,.094,.081,.051,0xf5ba52);
  luggage.box(x+k*.108,.606,4.246,.033,.098,.051,0x4c3532);
 }
 luggage.box(x,.661,4.246,.236,.051,.04,0x805035);
 shadow.fade(x+.165,.061,4.319,.712,.287,0x624338,.54);
 for(let j=0;j<8;j++){
  const x=(R()-.5)*8,z=-6.07-R()*2.29;
  const leaf=part('随风落下的枫叶',(node,t,a)=>{
   const k=(t/(5.6+j*.331)+j*.4399)%1,s=max(.01,sin(k*PI));
   node.setPosition(x+1.28*k+.284*cos(14*k+j),3.32-3.04*k+.061*sin(2*t+j),z+.559*sin(5*k));
   node.setScale(s,s,s);
   node.setRotationFromEuler(42*cos(k*11),t*72+j*93,28*sin(t*2+j)+10*(a.pulse||0));
  });
  mapleLeaf(leaf,0,0,0,.112+.065*R(),0,autumn[(j+2)%7],.255);
 }
 const scene=done();scene.station=timetable;
 // The local service is held outside the station during a real arrival.
 for(const g of scene.parts)if(['蒸汽机车','夕照列车','车厢里的光','驶过铁轨的车影','轮缘连杆','烟囱口的热气','汽笛余烟'].includes(g.name))g.localService=true;
 scene.pitch=14.8;scene.skySlope=3.28;return scene;
};

})(window.WindSpace);
