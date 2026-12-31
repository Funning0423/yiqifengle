import {isWakeInk} from './LakeFootprints';
import {reducedMotion} from '../ui/UiPrefs';
import {chimeWharf,recoveredBell,returnChimes} from './InletBells';
import {Color,director,Director,gfx,isValid,Material,Mesh,MeshRenderer,Node,utils} from 'cc';

/** Native board-local geometry in metres. At the fitted angle, the landmark
 * bridge projects above the upper frame edge. Its low, nearer garden crossing
 * is visible through the gap between the score plate and the lotus buoys.
 * All opaque additions stay outside the authored 7 x 7 water and its rope. */
type V=[number,number,number];
type Tone=number|V;
const {PI,sin,cos,abs}=Math,TAU=PI*2;
const sat=(v:number)=>Math.min(1,Math.max(0,v));
const smooth=(t:number)=>{const u=sat(t);return u*u*(3-2*u);};
const tone=(c:Tone):V=>typeof c==='number'?[(c>>16)/255,((c>>8)&255)/255,(c&255)/255]:c;
const mix=(a:Tone,b:Tone,v:number):V=>{
 const p=tone(a),q=tone(b);return [p[0]+(q[0]-p[0])*v,p[1]+(q[1]-p[1])*v,p[2]+(q[2]-p[2])*v];
};
const light=(c:Tone,v:number):V=>{const p=tone(c);return [sat(p[0]*v),sat(p[1]*v),sat(p[2]*v)];};
const shift=(p:V,x:number,y:number,z:number):V=>[p[0]+x,p[1]+y,p[2]+z];
const polar=(p:V,w:number,t:number,d=w):V=>shift(p,w*cos(t),0,d*sin(t));
const unit=(p:V):V=>{const h=Math.hypot(...p)||1;return [p[0]/h,p[1]/h,p[2]/h];};
const cross=(a:V,b:V):V=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const offset=(p:V,q:V,t:number):V=>[p[0]+q[0]*t,p[1]+q[1]*t,p[2]+q[2]*t];
export class Surface {
 positions:number[]=[]; colors:number[]=[]; indices:number[]=[];
 v(p:V,col:Tone,opacity=1){
  const c=tone(col),n=this.positions.length/3;
  this.positions.push(...p);this.colors.push(c[0],c[1],c[2],opacity);return n;
 }
 quad(a:number,b:number,c:number,d:number){this.indices.push(a,b,c,a,c,d);}
 pane(a:V,b:V,c:V,d:V,col:Tone,e=col){
  this.quad(this.v(a,col),this.v(b,col),this.v(c,e),this.v(d,e));
 }
 net(n:number,m:number,emit:(u:number,v:number,i:number,j:number)=>void){
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const k=this.positions.length/3;emit(i/n,j/m,i,j);
   if(i&&j)this.quad(k-n-2,k-n-1,k,k-1);
  }
 }
 bar(p:V,q:V,a:number,b:number,c:Tone,n=6){
  const d=unit([q[0]-p[0],q[1]-p[1],q[2]-p[2]]);
  const u:V=abs(d[1])>.99?[1,0,0]:unit([d[2],0,-d[0]]);
  const v=unit(cross(d,u));
  this.net(n,1,(f,t)=>{
   const r=t?b:a,theta=f*TAU;
   this.v(offset(offset(t?q:p,u,r*cos(theta)),v,r*sin(theta)),light(c,.852+.167*cos(theta+.77)));
  });
 }
 ball(p:V,w:number,h:number,d:number,low:Tone,high:Tone,n=8,m=4){
  this.net(n,m,(u,v)=>{
   const a=TAU*u,b=PI*(v-.5),k=cos(b),nx=cos(a)*k,ny=sin(b),nz=sin(a)*k;
   this.v(shift(p,nx*w,ny*h,nz*d),mix(low,high,sat(.47+.38*ny+.321*nx-.142*nz)));
  });
 }
 box(p:V,w:number,h:number,d:number,c:Tone){
  const corner=(x:number,y:number,z:number)=>shift(p,x*w*.5,y*h*.5,z*d*.5);
  const a=corner(-1,1,-1),b=corner(1,1,-1),f=corner(1,1,1),e=corner(-1,1,1);
  const A=corner(-1,-1,-1),B=corner(1,-1,-1),F=corner(1,-1,1),E=corner(-1,-1,1);
  this.pane(a,b,f,e,light(c,1.05),c);this.pane(e,f,F,E,light(c,.919),light(c,.739));
  this.pane(f,b,B,F,c,light(c,.77));this.pane(a,e,E,A,light(c,.74),light(c,.571));
  this.pane(b,a,A,B,light(c,.71));this.pane(A,B,F,E,light(c,.46));
 }
 veil(p:V,w:number,d:number,c:Tone,alpha:number,n=16){
  const centre=this.v(p,c,alpha);
  for(let j=1;j<=3;j++){
   const k=this.positions.length/3,a=j===1?.71:j===2?.234:0;
   for(let i=0;i<n;i++){
    this.v(polar(p,w*j/3,TAU*i/n,d*j/3),c,alpha*a);
    const b=k+i,e=k+(i+1)%n;
    if(j===1)this.indices.push(centre,b,e);else this.quad(b-n,e-n,e,b);
   }
  }
 }
 glow(p:V,size:number,c:Tone,opacity:number){
  for(let i=1;i<=3;i++){
   const s=i*size/3;
   this.net(7,4,(u,v)=>{
    const b=(v-.5)*PI;
    this.v(polar(shift(p,0,s*sin(b),0),s*cos(b),TAU*u),c,opacity*(1-i*.24)**2*.53);
   });
  }
 }
 stroke(x:number,y:number,z:number,w:number,h:number,c:Tone,opacity:number,k:number){
  // A tapered ribbon. A soft shoulder, a curved centre and a transparent
  // perimeter avoid the hard, one-pixel pinpricks of solid wave triangles.
  this.net(7,2,(u,v,i,j)=>{
   const taper=Math.max(0,sin(PI*u)),lift=.018*sin(u*4.2+k)+.009*cos(u*6.81-k);
   this.v([x+(2*u-1)*w,y,z+lift+(v-.5)*h*(.35+.65*taper)],c,j===1?opacity*taper:0);
  });
 }
}
function loft(g:Surface,p:V,w:number,d:number,rows:Array<[number,number,Tone]>,n:number,seed:number,irregular=.08){
 g.net(n,rows.length-1,(u,v,i,j)=>{
  const a=TAU*u,[r,h,c]=rows[j],s=r*(1+irregular*(sin(3*a+seed)+.58*cos(a*5-seed)));
  g.v(polar(shift(p,0,h,0),s*w,a,s*d),light(c,1+s*(.086*cos(a)-.049*sin(a))));
 });
}
function grass(g:Surface,p:V,a:number,w:number,l:number,h:number,c:Tone){
 const x=cos(a),z=sin(a);
 g.net(2,3,(u,t)=>{
  const f=sin(t*PI),k=(u*2-1)*f*w;
  g.v(shift(p,l*t*x-z*k,h*t+f*l*.26+(u===.5?w*.23:0),l*t*z+x*k),light(c,.58+.435*t+(u===.5?.113:0)));
 });
}
function stone(g:Surface,p:V,r:number,seed:number){
 loft(g,p,r,r*.811,[[.86,-.17,0x25566b],[1,.033,0x587883],[.83,.274*r,0x88908a],[.624,.588*r,0xc4b599],[0,.643*r,0xdccba9]],8,seed,.129);
}
function fir(g:Surface,p:V,h:number,seed:number){
 g.bar(p,shift(p,0,h*.947,0),h*.048,h*.017,0x654237);
 for(let j=0;j<4;j++){
  const radius=h*(.237-.033*j);
  g.net(h<1?8:11,4,(u,v,i,k)=>{
   const a=u*TAU+seed+j*.673,noise=.191*cos(5*a-seed)+.078*sin(7*a+2*j);
   const r=radius*[.14,1,.82,.51,0][k]*(1+noise);
   const dy=h*(.138+.182*j+[.064,.009,.051,.161,.316][k]-noise*(k===1?.193:.027));
   const low=mix(0x245265,0x488578,j*.213),high=mix(0x619779,0xd9c670,.19+j*.113);
   g.v(polar(shift(p,0,dy,0),r,a),mix(low,high,sat(.13*k+.259*cos(a-.8)+noise-.088)));
  });
 }
}
function crown(g:Surface,p:V,h:number,seed:number,amber:boolean){
 const low=amber?0x93483f:0x256374,mid=amber?0xcf7543:0x5c995e,top=amber?0xffc970:0xbfce66;
 const small=h<.175;
 g.net(small?8:12,small?4:6,(u,v)=>{
  const a=TAU*u,b=PI*(v-.5),n=.16*sin(a*4+seed)+.091*sin(7*a+v*2.3),d=h*cos(b)*(1+n);
  const k=sat(.43+.317*sin(b)+.33*cos(a-.63)*cos(b)+n*.83);
  g.v(polar(shift(p,0,h*(.741*sin(b)+.496*n*cos(b)),0),d,a),k>.63?mix(mid,top,sat((k-.63)*3.163)):mix(low,mid,k*1.357));
 });
 for(let j=0;j<(small?3:7);j++){
  const a=j*2.39996+seed;
  grass(g,polar(shift(p,0,.344*h,0),h*.811,a),a+.36,h*.118,h*.387,.083*h,j%2?top:mid);
 }
}
function maple(g:Surface,p:V,h:number,seed:number,amber:boolean){
 const b=shift(p,.127*h,.483*h,-.081*h);
 g.bar(p,b,.063*h,.041*h,0x614135,7);
 for(let j=0;j<5;j++){
  const branch=polar(shift(b,0,(.114+j*.077)*h,0),(.26-.038*j)*h,j*2.39996+seed);
  g.bar(b,branch,.031*h,.012*h,0x835237);
  crown(g,branch,(.238-.011*j)*h,seed+.73*j,amber);
 }
}
function lantern(g:Surface,f:Surface,p:V,r:number){
 loft(g,p,r,r,[[.671,-r,0x502f32],[.848,-.72*r,0xd58540],[.954,-.386*r,0xff9b48],[.935,.392*r,0xffd579],[.7,.708*r,0xffe298],[.64,.821*r,0x8d5433],[.21,.922*r,0xf1a450]],10,0,0);
 f.glow(p,r*3.44,0xffc36b,.364);
}
function cottage(g:Surface,f:Surface,x:number,z:number,w:number,h:number,seed:number){
 const wall=0xf3d39d,frame=0x844733,eave=0x533844;
 const p:V=[x,h,z],c=(u:number,v:number,t:number)=>shift(p,u*w,v*w,t*w);
 const post=(u:number,v:number,t:number,a:number,b:number,d:number,col:Tone)=>g.box(c(u,v,t),w*a,w*b,w*d,col);
 post(0,.473,0,1.69,.962,1.154,wall);
 post(0,.043,.024,1.96,.139,1.49,frame);
 for(let j=-2;j<=2;j++)post(j*.391,.509,.601,.061,.886,.079,frame);
 for(const j of [-1,1]){
  const dx=.424*j;
  post(dx,.538,.624,.552,.478,.032,0x54333b);
  g.pane(c(dx-.248,.339,.647),c(dx+.248,.339,.647),c(dx+.248,.738,.647),c(dx-.248,.738,.647),0xff9f50,0xffe4a0);
  for(let k=-1;k<=1;k++)post(dx+.145*k,.53,.661,.024,.411,.029,frame);
  post(dx,.548,.666,.484,.032,.031,frame);
  f.glow(c(dx,.43,.794),.36*w,0xffb860,.17);
 }
 for(let k of [.167,.844])post(0,k,.628,1.739,.071,.116,frame);
 // Fired ceramic roof, gently upturned at the ends; each rib catches
 // the warm side light while its opposite facet picks up the lake sky.
 for(const d of [-1,1]){
  const roof=(u:number,t:number)=>c((2*u-1)*(.88+.149*t),1.283-.441*t+.164*t**3+.119*(2*u-1)**6*t,.696*t*d);
  g.net(26,4,(u,v,i)=>g.v(roof(u,v),mix(eave,seed>0?0xd87343:0x6c8190,.467+.113*cos(i*1.93)+.268*u)));
  for(let j=0;j<14;j++){
   for(let k=0;k<3;k++)g.bar(roof(j/13,k/3),roof(j/13,(k+1)/3),.018*w,.023*w,seed>0?0xa74b35:0x445b70,4);
   if(j){
    const a=roof((j-1)/13,1),b=roof(j/13,1);
    g.pane(a,b,shift(b,0,-.082*w,0),shift(a,0,-.082*w,0),0xe8b46f,eave);
   }
  }
 }
 g.bar(c(-.97,1.291,0),c(.97,1.291,0),.059*w,.059*w,0x6e3935,7);
 for(const d of [-1,1]){
  g.bar(c(d*.812,.866,.637),c(d*.812,.866,.903),.022*w,.029*w,frame);
  lantern(g,f,c(d*.812,.718,.871),.117*w);
 }
}
// A low stone footbridge between the two fishing hamlets. The carved stone
// underside and the rail actually arch over the channel, leaving the water open.
function crossing(g:Surface,f:Surface,glints:Surface){
 const n=24,L=2.43,Z=5.26;
 const deck=(x:number,y=0,z=0):V=>[x,.219+.54*(1-(x/L)**2)+y,Z+z+.044*x];
 for(let j=0;j<n;j++){
  const a=L*(2*j/n-1),b=L*(2*(j+1)/n-1),c=mix(0xaaa390,0xf4d6a4,.58+.068*sin(j*1.57)+.133*cos(j*.641));
  const footing=(x:number)=>-.173-.288*(x/L)**6;
  g.pane(deck(a,footing(a),-.348),deck(b,footing(b),-.348),deck(b,footing(b),.348),deck(a,footing(a),.348),0x48606a,0x706463);
  g.pane(deck(a,0,-.344),deck(b,0,-.344),deck(b,0,.344),deck(a,0,.344),light(c,.961),c);
  g.pane(deck(a,.003,-.344),deck(a+.012,.003,-.344),deck(a+.012,.003,.344),deck(a,.003,.344),0xb19c7e);
  for(const s of [-1,1]){
   const rim=s*.348,stoneColor=j%3?0xac8460:0xb58e68;
   g.pane(deck(a,0,rim),deck(b,0,rim),deck(b,footing(b),rim),deck(a,footing(a),rim),stoneColor,0x52545b);
   g.bar(deck(a,.016,rim),deck(b,.016,rim),.054,.054,0xe4c598,5);
   g.bar(deck(a,.273,rim),deck(b,.273,rim),.036,.036,0xb76242,5);
   g.bar(deck(a,.128,rim),deck(b,.128,rim),.02,.02,0x914833,4);
   if(j%3===0){
    const end=j===0;
    g.box(deck(a,.141,rim),.087,.357,.084,0x8e402d);
    g.box(deck(a,.349,rim),.103,.056,.102,0xe89f50);
    if(j===6||j===18||end)lantern(g,f,deck(a,.455,rim),end?.095:.081);
   }
  }
 }
 for(const s of [-1,1]){
  for(const d of [-1,1]){
   const x=s*L,sill=deck(x,0,d*.346);
   g.box(shift(sill,0,-.057,0),.213,.584,.223,0xb29574);
   if(s>0){
    g.box(shift(sill,0,.141,0),.087,.357,.084,0x8e402d);
    lantern(g,f,shift(sill,0,.455,0),.095);
   }
  }
  for(let k=1;k<5;k++)g.box(deck(s*(L+.116*k),.11*k-.075,0),.154,.093,.68,0xbcb08f);
  // The arch meets the water at the two stone piers. The lanterns leave
  // short broken paths in the reflection. Keep the open channel cool.
  f.veil([s*L,.011,Z+.36+s*.101],.572,.48,0x134761,.456,12);
  for(const x of [L,L*.5]){
   const start=Z+.38+s*.044*x;
   f.veil([s*x,.013,start+.183],.226,.463,0xffbc5e,.167,12);
   for(let k=0;k<5;k++){
    const wave=sin(k*1.971+x);
    glints.stroke(s*x+.051*wave,.018,start+.089*k+.013*wave,.142+.071*wave,.083-.006*k,0xffda89,.411-.065*k,k+.56*x);
   }
  }
 }
 f.veil([0,.009,Z+.105],2.7,.97,0x154762,.438);
 f.veil([-.181,.011,Z+.374],2.036,.469,0x306374,.233);
}
// The arrival lens looks past the crests onto the far side of LK_lake.
// Sink the foot of this sky arc into the hidden rear slope. Its light, the
// clouds and the hills use the same daylight grade and opaque depth pass.
function summerSky(g:Surface,chapter:number){
 const levels=[-.54,1.15,2.09,2.83,3.69,4.81,6.68,9.74,13.68,18.97];
 const warmth=[.33,.16,.05,.19,.49,.72][chapter];
 const horizon=mix(0xfff6d4,0xffdeb8,warmth);
 const blue=mix(0x77c8eb,0x99c3e7,warmth);
 g.net(26,levels.length-1,(u,v,i,j)=>{
  const a=(u-.5)*1.12,y=levels[j],r=Math.sqrt(34.8**2-(y+.54)**2);
  const x=r*sin(a),z=-.44+(31.64-r*cos(a))*smooth((y-.38)/1.69);
  const lift=smooth((y-1.06+.17*cos(.67*x))*.211);
  const glow=1/(1+.085*(x+4.4)**2+.063*(y-3.86)**2);
  const sky=mix(mix(horizon,blue,lift),0x519ad1,.68*smooth((y-5.23)/9.2));
  g.v([x,y,z],mix(sky,0xffecd0,.27*glow));
 });
 // Slim billows with a cool underside. These are closed, rounded volumes
 // at two distances, with their bases partly concealed by the saddles.
 const cloud=(p:V,w:number,h:number,flip:number)=>{
  g.net(20,8,(u,v)=>{
   const a=TAU*v,s=sin(a),cap=Math.sqrt(Math.max(0,4*u*(1-u)));
   const lobe=(c:number,r:number)=>Math.exp(-(((u-c)/r)**2));
   const crest=cap*(.12+.51*lobe(.29,.106)+.88*lobe(.492,.148)+.34*lobe(.71,.096));
   const dx=(2*u-1)*w*flip,dy=h*(crest*Math.max(0,s)+.202*cap*Math.min(0,s)+.064*sin(u*9));
   const col=mix(0xc5dee6,0xfffae4,sat(.562+.424*s-.081*dx+.083*cos(u*14)));
   g.v(shift(p,dx,dy,.57*h*cap*cos(a)),col);
  });
 };
 cloud([-2.49,3.61,-2.27],1.58,.552,1);
 cloud([2.63,2.858,-1.86],1.267,.402,-1);
}
// Follow the shore in depth. Beyond the village the slopes overlap like
// brush strokes, with a cool valley behind the sunlit bank. Each is a solid
// bank with a submerged foot. The first row of firs sits on the front one.
function ridge(g:Surface){
 const bands=[
  // z, depth, profile, sine scales, colours at foot, shoulder and crest
  [-.48,1.91,2.76,.61,1.43,0xc0e3df,0x9ccdd4,0xf4ecd1],
  [.47,1.69,2.43,.48,2.41,0x97cece,0x72adba,0xcbe1c2],
  [1.46,1.36,1.76,.38,.87,0x679fad,0x56988e,0xb9d699],
  [2.36,1.05,1.08,.32,3.87,0x397487,0x448b77,0xa6c570],
 ];
 for(let i=0;i<bands.length;i++){
  const [z,d,h,spread,t,low,mid,high]=bands[i];
  g.net(58,11,(u,v,k,j)=>{
   const x=-8.8+u*17.6;
   const summit=h+spread*(.78*sin(x*1.21+t)+.31*cos(x*2.19+t*3.7)+.098*sin(x*4.58-t))+.14*abs(x);
   const bend=.21*cos(x*1.36+t)+.11*sin(x*2.18-t*3);
   // The light follows the folds of the hills, not vertical screen bands.
   // Warm rims go hazier towards the far shore. Keep a little reflected
   // sky at the toes of the hills, particularly directly behind the bridge.
   const a=v*PI,reach=sin(a),slope=x+.768*reach+.172*bend;
   const lit=smooth(.472+.355*cos(slope*1.581-t)+.133*sin(slope*3.44+t));
   const fold=.334+.383*lit+.07*cos(2.86*slope+3.16*reach);
   const cool=mix(low,mid,smooth(.11+reach*1.226));
   const col=mix(cool,high,smooth((reach-.54)*2.204)*fold);
   const pos:V=[x+.041*sin(k*.77+t+j*.714),-.14+(summit+.14)*reach,z+bend+d*cos(a)];
   const air=.126*(1-smooth((reach-.041)*2.02))+.141*(3-i)/3;
   g.v(pos,mix(light(col,.954+.087*lit),0xbae5e1,air));
  });
 }
 for(let j=0;j<34;j++){
  const x=-6.04+j*.365,z=3.293+.175*cos(x*1.36+3.87)+.097*sin(x*2.18-3.87*3);
  const h=.31+.147*(1+cos(j*2.152))+.165*sin(j*.865)+.054*abs(x);
  fir(g,[x,.052,z],h,j);
 }
 for(let i=0;i<10;i++){
  const side=i%2===0?1:-1,x=side*(1.46+.547*(i>>1)),z=3.24+.112*sin(i*2.83);
  maple(g,[x,.035,z],.426+.135*cos(i+1.31),2.03*i,i%3!==0);
 }
}
function banks(g:Surface,f:Surface,glints:Surface){
 for(const s of [-1,1]){
  const left=s<0,p:V=[s*3.981,0,left?4.39:4.288];
  loft(g,p,1.728,1.563,[[.934,-.283,0x254f63],[1,.017,0x41676a],[.982,.148,0x927559],
   [.97,.207,0xc5ab78],[.949,.25,0x829855],[.858,.275,0xa4b962],[.461,.308,0x87a957],[0,.326,0x718e4b]],24,s,.042);
  f.veil(shift(p,0,.01,.096),2.342,2.036,0x154c5d,.648);
  f.veil(shift(p,-s*.229,.012,1.414),1.319,.668,0x27978e,.263);
  for(let j=0;j<19;j++){
   const a=PI*(j+.171)/19*s+PI*(s<0?1:0),q=polar(p,1.702,a,1.54);
   if(abs(q[0])>4.941)continue;
   if(abs(q[2]-5.26)<.486&&abs(q[0])<3.047)continue;
   const r=.124+.087*(1+sin(j*1.96+s*11));
   stone(g,q,r,j);
   if(j%2===0)stone(g,polar(q,.193,a+.696),r*.584,j+1);
   for(let k=0;k<4;k++)grass(g,polar(shift(q,0,.182,0),-.213,a),k*1.594+j,.049,.153,(k+2)*.068,k%2?0xb7c959:0x76a346);
   if(j%3===0){
    const bud=polar(shift(q,0,.379,0),-.197,a);
    g.ball(bud,.057,.057,.057,0xd35258,0xffca73,6,3);
    g.ball(shift(bud,.081,-.017,.045),.046,.057,.041,0xffcb62,0xffeabc,6,3);
   }
   const crest=polar(q,.293,a);
   f.veil(shift(q,.029,.012,.036),r*1.42,r*1.123,0x1c4a60,.502,10);
   if(j%2===0)glints.stroke(crest[0],.022,crest[2],.216+.045*cos(j*7),.083,0xb5fff6,.334,j);
  }
  if(left){
   fir(g,[-3.831,.27,3.605],1.67,1.047);
   cottage(g,f,-3.528,4.403,.84,.348,1);
   maple(g,[-4.216,.24,5.221],1.49,2.381,true);
   maple(g,[-2.774,.237,3.518],.918,.911,false);
  }else{
   fir(g,[4.107,.23,3.706],1.58,.75);
   cottage(g,f,3.58,3.978,.691,.346,-1);
   maple(g,[3.932,.275,5.123],1.365,.777,false);
   maple(g,[2.827,.274,4.292],.917,.235,true);
  }
  const lightpost:V=[s*3.272,.248,5.497];
  g.bar(lightpost,shift(lightpost,0,.83,0),.042,.03,0x663c2b);
  g.bar(shift(lightpost,.091*s,.797,0),shift(lightpost,-s*.291,.857,0),.033,.026,0x774032);
  lantern(g,f,shift(lightpost,-s*.219,.691,0),.128);
  for(let k=0;k<6;k++){
   const t=k/6;
   glints.stroke(s*3.052+.079*sin(k*2.41),.023,5.958+k*.11,.227-.103*t,.068+.018*cos(k*1.632),0xffd88d,(1-t)*.472,k*.57);
  }
 }
}
function leaf(g:Surface,f:Surface,p:V,r:number,seed:number,bloom:boolean){
 const edge=seed+.447;
 g.net(17,4,(u,v)=>{
  const a=edge+u*(TAU-.411),size=r*v*(.951+.067*sin(a*4.72+seed));
  const h=.029*v+.024*sin(3*a)*v*v+.011*cos(a);
  const c=mix(0x205e65,0x9bc054,.294+.176*cos(2*a)+.293*v);
  g.v(polar(shift(p,0,h,0),size,a,.867*size),light(c,.911+.104*cos(a)+.076*(u*17%2)));
 });
 f.veil([p[0],.014,p[2]],r*1.254,r*1.052,0x12465e,.547,14);
 if(!bloom)return;
 const bud=shift(p,0,.062,0);
 for(let i=0;i<13;i++){
  const a=i*2.39996+seed,h=.127+.127*i/13,l=.209-.109*i/13;
  g.net(3,5,(u,v)=>{
   const diameter=.08*sin(v*PI),q=polar(shift(bud,0,h*v-.048*sin(PI*v),0),l*(.16+v),a);
   const color=mix(i%2?0xef7983:0xf99486,0xffefc6,Math.pow(v,.711));
   g.v(polar(shift(q,0,.022*abs(u-.5),0),(2*u-1)*diameter,a+PI*.5),light(color,1-.196*abs(u-.5)));
  });
 }
 g.ball(shift(bud,0,.172,0),.091,.081,.079,0xf58838,0xffef76);
}
function lotus(g:Surface,f:Surface,chapter:number){
 const group:number[][]=[
  [-3.79,17.46,.455],[-3.238,17.741,.337],[-3.791,18.332,.519],[-2.809,18.574,.532],[-3.52,19.174,.578],[-2.132,19.103,.261],
  [3.756,17.557,.51],[3.116,18.093,.466],[3.783,18.675,.397],[2.911,19.006,.37],[2.329,19.593,.456],[3.417,19.919,.516]
 ];
 group.push([-3.28,6.31,.41],[-2.803,6.393,.323],[-2.285,6.611,.366],[-2.063,6.141,.227],
  [-1.721,6.51,.244],[-3.066,7.061,.44],[-3.654,7.057,.351],
  [3.321,6.704,.385],[2.884,6.376,.258],[3.916,7.496,.396],[3.497,7.325,.294],
  [-4.327,10.37,.373],[4.475,12.607,.42],[-4.433,14.092,.243]);
 // Local stage changes do not relocate any pad near an authored slot.
 const flowers=[[3,7,14,17,19],[2,8,12,14,20],[1,3,9,13,16,21],
  [3,6,8,13,15,20],[2,5,7,10,14,16,19],[1,3,7,9,12,14,17,20]][chapter];
 group.forEach(([x,z,r],i)=>leaf(g,f,[x,.039,z],r,i*1.521,flowers.includes(i)));
 for(const s of [-1,1]){
  for(let i=0;i<12;i++){
   const a=i*2.4,h=.357+.296*sin(i*1.818);
   grass(g,[s*(3.68+.116*sin(i*8)),.024,s>0?18.986:19.67],a,.081,.595+.261*cos(i),h,i%2?0xc4ac54:0x89a64d);
  }
 }
}
function bird(g:Surface,wake:Surface,x:number,z:number,r:number,young=false){
 const p:V=[x,0,z],b=(u:number,v:number,t:number)=>shift(p,r*u,r*v,r*t);
 const down=young?0xe09b42:0xa98668,ivory=young?0xffeb91:0xfff6d7;
 g.ball(b(0,.291,0),1.193*r,.654*r,.738*r,down,ivory,12,6);
 for(const d of [-1,1]){
  g.ball(b(-.237,.458,.434*d),.712*r,.352*r,.348*r,young?0xf0ab4a:0xcd9f72,ivory,9,4);
  if(!young)g.ball(b(-.449,.614,.518*d),.457*r,.204*r,.193*r,0xb68459,0xf0d29a,8,4);
 }
 g.ball(b(.794,.984,0),.577*r,.563*r,.548*r,down,ivory,11,6);
 for(const d of [-1,1]){
  g.ball(b(1.042,1.206,.431*d),.094*r,.093*r,.084*r,0x382331,0x5a4036,6,4);
  if(!young)g.ball(b(1.063,1.275,.461*d),.029*r,.029*r,.031*r,0xe3d4a1,0xfffbdd,5,3);
 }
 g.ball(b(1.458,.961,0),.387*r,.145*r,.282*r,0xc25326,0xffbd4a,8,5);
 g.bar(b(-.694,.531,0),b(-1.325,.799,0),.344*r,.049*r,ivory,7);
 // A shallow reflected patch plus a pair of tapering bow waves. The wake
 // turns with the swimmer and never draws an opaque white outline.
 wake.veil([x,.01,z],r*1.679,r*1.134,0x164f64,.492,12);
 wake.veil([x+.736*r,.011,z+.414*r],.881*r,.674*r,young?0xffc368:0xffe4ab,.28,10);
 for(let j=0;j<(young?1:2);j++){
  const radius=r*(1.494+.513*j);
  wake.net(16,2,(u,v,i,k)=>{
   const a=(u-.5)*PI*1.507,pad=r*(.195+.036*j)*(2*v-1);
   const q=polar([x-.356*r,.016,z],radius+pad,a,radius*.668+pad);
   const turn=.357+.643*abs(sin(a));
   wake.v(q,0xc5fff3,k===1?(j?.301:.461)*turn*Math.max(0,sin(u*PI)):0);
  });
 }
}
function valley(chapter:number){
 const land=new Surface(),lights=new Surface(),glints=new Surface(),ducks=new Surface(),wake=new Surface();
 const young=new Surface(),trails=new Surface();
 ridge(land);banks(land,lights,glints);
 if(chapter===0||chapter===5)crossing(land,lights,glints);
 const hooks=chimeWharf(land,lights,chapter);
 lotus(land,lights,chapter);
 summerSky(land,chapter);
 bird(ducks,wake,0,0,.176);
 bird(young,trails,.301,-.031,.096,true);
 bird(young,trails,-.047,.068,.082,true);
 bird(young,trails,-.372,-.047,.085,true);
 // The water shader carries the moving colour. A few longer, translucent
 // ribbons pick up the high sky near the pads. Never cross into a cell.
 let seed=20170514;
 const random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
 for(let j=0;j<18;j++){
  const back=j<8,x=(random()-.5)*(back?7.63:7.925),z=back?5.907+random()*1.619:16.811+random()*2.836;
  const col=j%4?0xb2eef3:0xfaf4be;
  for(let k=0;k<(j%3===0?3:2);k++){
   const w=(.239+random()*.417)*(1-k*.218);
   glints.stroke(x+(random()-.5)*.584,.017,z+k*.119,w,.062+random()*.046,col,.147+.206*random(),j*1.372);
  }
 }
 return {land,lights,glints,ducks,wake,young,trails,hooks};
}
// Same closed path for both generations. The ducklings arrive at each turn
// a little later than the adult. The bill always follows the tangent.
function swim(body:Node,wake:Node,a:number,t:number,young:boolean){
 const u=sin(a),v=cos(a),x=.178+1.075*u,z=6.937-.558*v;
 const heading=-Math.atan2(.558*u,1.075*v)*180/PI;
 const bob=young?sin(2.862*t+.728):sin(2.13*t);
 body.setPosition(x,.012+.009*bob,z);
 body.setRotationFromEuler(1.431*sin(1.873*t+(young?.86:0)),heading,1.53*bob);
 wake.setPosition(x,0,z);wake.setRotationFromEuler(0,heading,0);
}

/** This branch belongs to the native play lease only. No land, water or
 * lighting asset in the shared journey or the legacy panorama is edited. */
export function mountLakesideInlet(parent:Node,layer:number,night:boolean,stageId=''){
 const chapter=Number(/^r0[45]-lake-0([1-6])$/.exec(stageId)?.[1]||1)-1;
 const start=chapter*1.021/.179;
 const root=new Node('MapleInlet');
 root.layer=layer;root.active=false;
 const materials:Material[]=[],meshes:Mesh[]=[];
 const contacts:Array<{r:MeshRenderer;src:Material}>=[];
 let dead=false,running=false,time=start;
 let shadow:Material|undefined,wet:Material|undefined;
 let tick=()=>{};
 const animate=(on:boolean)=>{
  on=on&&!dead;
  if(on===running)return;
  running=on;
  if(on)director.on(Director.EVENT_BEFORE_DRAW,tick);
  else director.off(Director.EVENT_BEFORE_DRAW,tick);
 };
 const dispose=()=>{
  if(dead)return;
  dead=true;animate(false);
  for(const {r,src} of contacts){
   if(isValid(r,true)&&isValid(src,true)&&r.sharedMaterials[0]===shadow)r.setSharedMaterial(src,0,true);
  }
  if(isValid(root,true)){root.active=false;root.destroy();}
  for(const a of meshes)if(isValid(a,true))a.destroy();
  for(const a of materials)if(isValid(a,true))a.destroy();
 };
 const material=(alpha:boolean,instanced=false)=>{
  const m=new Material();materials.push(m);
  m.initialize({effectName:'builtin-unlit',technique:alpha?1:0,defines:{USE_VERTEX_COLOR:!instanced,USE_INSTANCING:instanced},states:{rasterizerState:{cullMode:gfx.CullMode.NONE}}});
  return m;
 };
 const attach=(name:string,data:Surface,mat:Material)=>{
  const n=new Node(name);n.layer=layer;root.addChild(n);
  const mesh=utils.createMesh({positions:data.positions,colors:data.colors,indices:data.indices},undefined,{calculateBounds:true});
  meshes.push(mesh);
  const renderer=n.addComponent(MeshRenderer);
  renderer.mesh=mesh;renderer.setSharedMaterial(mat,0,true);
  renderer.shadowCastingMode=MeshRenderer.ShadowCastingMode.OFF;
  renderer.receiveShadow=MeshRenderer.ShadowReceivingMode.OFF;
  return n;
 };
 try{
  const data=valley(chapter),rock=material(false),lamp=material(true),foam=material(true),down=material(false);
  attach('RidgeAndVillage',data.land,rock);attach('PaperLanterns',data.lights,lamp);
  const glints=attach('LightOnWater',data.glints,foam);
  const bronze=new Surface();recoveredBell(bronze);
  const bell=utils.createMesh({positions:bronze.positions,colors:bronze.colors,indices:bronze.indices},undefined,{calculateBounds:true});
  meshes.push(bell);
  const returned=returnChimes(stageId,data.hooks,(i,p)=>{
   const n=new Node('HangingBell'+i);n.layer=layer;root.addChild(n);n.setPosition(...p);
   const r=n.addComponent(MeshRenderer);r.mesh=bell;r.setSharedMaterial(down,0,true);
   r.shadowCastingMode=MeshRenderer.ShadowCastingMode.OFF;r.receiveShadow=MeshRenderer.ShadowReceivingMode.OFF;
   return n;
  },reducedMotion());
  const birds=attach('MallardFamily',data.ducks,down),wake=attach('MallardWake',data.wake,foam);
  const young=attach('MallardChicks',data.young,down),trails=attach('ChickWake',data.trails,foam);
  // The legacy flat contacts use a single colour. Preserve both vertex hue
  // and opacity on travelling wakes. Only one material is shared by the 49 slots.
  for(const child of parent.children)if(child.name.startsWith('SHD_')){
   const r=child.getComponentsInChildren(MeshRenderer)[0],src=r?.sharedMaterials[0];
   if(src&&isWakeInk(src))wet=src;
   else if(src&&r.sharedMaterials.length===1)contacts.push({r,src});
  }
  if(contacts.length===49){
   shadow=material(true,true);
   for(const {r} of contacts)r.setSharedMaterial(shadow,0,true);
  }
  let graded:boolean|undefined;
  const grade=(dark:boolean)=>{
   if(dead||graded===dark)return;
   graded=dark;
   // Lamps stay warm when the valley cools. The 49 original receivers
   // stay translucent so the water and the touch pulse show through.
   const hour=[.23,.056,0,.107,.367,.599][chapter];
   rock.setProperty('mainColor',dark?new Color(82,116,178,255):new Color(Math.round(247+12*hour),Math.round(253-8*hour),Math.round(255-24*hour),255));
   lamp.setProperty('mainColor',dark?new Color(255,228,182,252):new Color(252,246,231,199));
   foam.setProperty('mainColor',dark?new Color(218,227,250,196):new Color(248,254,251,215));
   down.setProperty('mainColor',dark?new Color(202,221,246,255):new Color(255,252,246,255));
   wet?.setProperty('mainColor',dark?new Color(180,226,255,231):new Color(255,255,255,253));
   shadow?.setProperty('mainColor',dark?new Color(10,37,68,132):new Color(13,69,89,105));
  };
  const pose=()=>{
   const t=time,a=.043+.179*t+.046*sin(1.131*t);
   swim(birds,wake,a+1.138,t,false);swim(young,trails,a,t,true);
   glints.setPosition(.063*sin(t*.779),0,.035*sin(t*1.227));
  };
  tick=()=>{
   if(dead||!running||!isValid(root,true)||!root.activeInHierarchy)return;
   const dt=Math.max(0,Math.min(.08,director.getDeltaTime()));time+=dt;pose();returned.sway(time,dt);
  };
  grade(night);pose();
  parent.addChild(root);root.active=true;
  return {animate,grade,dispose,sync:returned.sync,clock:()=>time,continueAt:(t:number)=>{if(!dead&&Number.isFinite(t)){time=t;pose();}}};
 }catch(error){dispose();throw error;}
}

// When the basket is finally over dry ground the camera no longer sees
// the mouth of the channel. Build the playable inlet behind it, before
// the lens turns back. No static board, tokens, or stale duck poses.
let landingClock:(()=>number)|null=null;
export function lakesideInletClock(){return landingClock?.()}
export function mountWalkingInlet(model:Node,dark:boolean){
 const layer=model.layer;
 const holder=new Node('WaterWalk');holder.layer=layer;model.addChild(holder);
 // Separate root: the journey's hidden sample tiles never receive wakes.
 let v:ReturnType<typeof mountLakesideInlet>;
 try{v=mountLakesideInlet(holder,layer,dark,'r04-lake-01');}
 catch(err){holder.destroy();throw err;}
 landingClock=v.clock;v.animate(true);
 let gone=false;
 return {
  grade:v.grade,
  visible:(on:boolean)=>{if(!gone)v.animate(on);},
  dispose:()=>{
   if(gone)return;gone=true;
   if(landingClock===v.clock)landingClock=null;
   v.dispose();
   if(isValid(holder,true))holder.destroy();
  }
 };
}
