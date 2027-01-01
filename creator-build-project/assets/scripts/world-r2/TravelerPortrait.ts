/**
 * B · 风过发梢. Coordinates are millimetres in her existing head joint's
 * frame, facing +Z. Surfaces are curved in both axes, including the eyelids.
 * No camera-facing decals. Eyelids change topology independently of gait.
 */
import {makeApricot} from './Apricot';
import {prepareHands} from './TravelerHands';
import {prepareDress} from './TravelerDress';
import {cutSleeves,stitch} from './Twill';
import {fitTailor,dyeBoots,beachBoots} from './Tailor';
import {Node,Mesh,MeshRenderer,Material,Color,utils,gfx,isValid,director,Director,Vec3} from 'cc';
type P=[number,number,number];
const {cos,sin,pow,exp,sqrt,PI,abs,min,max}=Math,tau=2*PI;
const clamp=(x:number)=>min(1,max(0,x));
const blend=(x:number)=>clamp(x)*clamp(x)*(3-2*clamp(x));
const rgb=(x:number):P=>[x>>16&255,x>>8&255,x&255];
const mix=(a:P,b:P,w:number):P=>[a[0]+(b[0]-a[0])*w,a[1]+(b[1]-a[1])*w,a[2]+(b[2]-a[2])*w];
const mul=(a:P,s:number):P=>[a[0]*s,a[1]*s,a[2]*s];
const ell=(x:number,y:number)=>exp(-x*x-y*y);
type V=[number,number,number,P];
export class Surface {
 positions:number[]=[]; colors:number[]=[];indices:number[]=[];
 patch(nx:number,ny:number,sample:(u:number,v:number,i:number,j:number)=>V){
  const off=this.positions.length/3;
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   const [x,y,z,c]=sample(i/nx,j/ny,i,j);
   this.positions.push(x*.001,y*.001,z*.001);
   this.colors.push(clamp(c[0]/255),clamp(c[1]/255),clamp(c[2]/255),1);
   if(i&&j){const a=off+j*(nx+1)+i;this.indices.push(a-nx-2,a-nx-1,a,a-nx-2,a,a-1);}
  }
 }
 bead(x:number,y:number,z:number,rx:number,ry:number,rz:number,c:P,n=10,m=6){
  this.patch(n,m,(u,v)=>{
   const t=u*tau,f=(v-.5)*PI,a=cos(f)*sin(t),b=sin(f),d=cos(f)*cos(t);
   return [x+rx*a,y+ry*b,z+rz*d,mul(c,.88+.14*b-.085*a+.08*d)];
  });
 }
}
/** Shape-preserving cubic through the mandibular, malar and cranial rings. */
const rings=[
 // elevation, radius, axis, depth
 [11,1,34,1],[13,13,43,19],[18,28,41,32],[28,41,30,48],
 [41,56,20,58],[57,68,12,69],[72,74,6,74],[91,76,0,78],
 [110,79,-1,81],[137,79,-4,85],[160,72,-7,77],
 [181,55,-9,60],[195,33,-11,38],[201,1,-11,1]
];
function curve(y:number,k:number,profile=rings){
 let i=1;while(i<profile.length-1&&profile[i][0]<y)i++;
 const a=profile[i-1],b=profile[i],d=b[0]-a[0],u=clamp((y-a[0])/d);
 const slope=(j:number)=>{if(j<=0||j>=profile.length-1)return 0;
  const p=profile[j-1],q=profile[j],r=profile[j+1],v=(q[k]-p[k])/(q[0]-p[0]),w=(r[k]-q[k])/(r[0]-q[0]);
  return v*w>0?2*v*w/(v+w):0;};
 return a[k]+(b[k]-a[k])*u*u*(3-2*u)+d*u*(1-u)*((1-u)*slope(i-1)-u*slope(i));
}
function feature(x:number,y:number):number {
 return 7.95*ell(x/9.6,(y-64)/7.5)+6.12*ell(x/8.64,(y-73)/18)+2*ell((abs(x)-6)/4,(y-61)/3.6)
     +4.2*ell((abs(x)-39)/19,(y-67)/16)-4.5*ell((abs(x)-32)/19,(y-91)/14)+2.8*ell((abs(x)-31)/22,(y-110)/10)
     +3.6*ell(x/17,(y-43)/5.3)-2.45*ell(x/14,(y-31)/4.8)+1.9*ell(x/11,(y-38)/2.6);
}
function skinZ(x:number,y:number){
 const w=curve(y,1);return curve(y,2)+curve(y,3)*sqrt(max(0,1-(x*x)/(w*w)))+feature(x,y);
}
function complexion(g:Surface){
 const rose=rgb(0xf98577),pale=rgb(0xffe2bd),dark=rgb(0xad5350),shadow=rgb(0xa44d49);
 g.patch(148,91,(u,v)=>{
  const a=(u-.5)*tau,c=cos(a),s=sin(a),y=12+189*pow(v,1.22),x=curve(y,1)*s,ax=abs(x);
  const z=curve(y,2)+curve(y,3)*c+clamp(c*2)*feature(x,y);
  const shade=.53*blend((y-101+abs(x)*.21)/21)+.24*blend((ax-46)/25)+.28*blend((49-y)/27);
  let col=mix(pale,dark,clamp(shade+.19*s+.24*(1-c)));
  col=mix(col,rose,.56*ell((ax-43)/19,(y-66)/13)+.19*ell(x/10,(y-64)/6));
  if(c>.05){
    const fringe=116+5.7*sin(.134*x+.89)-3.8*cos(.178*x);
    col=mix(col,rgb(0x9e5449),.117*blend((y-fringe+12)/17)*blend((133-y)/19));
    col=mix(col,rgb(0xfff0dc),.103*ell((x+34)/17,(y-69)/7));
  }
  col=mix(col,shadow,.31*ell((ax-32)/22,(y-101)/10)+.45*ell((x-2.4)/7.2,(y-59.2)/2.2)+.28*ell((x-6.4)/4,(y-68)/9)+.2*ell(x/10,(y-35)/3.2));
  col=mix(col,rose,.28*ell(x/13,(y-41)/4));
  col=mix(col,rgb(0xfff6df),.52*ell((x+2)/3.6,(y-65)/3)+.4*ell((x+3)/7,(y-38)/2)+.12*ell((x+24)/24,(y-76)/21));
  if(c>.01){
    const dx=(feature(x+1,y)-feature(x-1,y))*.5,dy=(feature(x,y+1)-feature(x,y-1))*.5;
    const light=(-dy*.56+dx*.79)/sqrt(1+dx*dx+dy*dy);
    const shade2=.94+.068*c+.105*light-.108*blend((.15-light)*3)*ell(x/17,(y-64)/16);
    col=mul(col,shade2);
  }
  return [x,y,z,col];
 });
 for(let dir of [-1,1]){
  let x=dir*5.3;g.bead(x,60,skinZ(x,60)+.14,.82,.56,.44,rgb(0xbe7862),8,4)
 }
 for(const side of [-1,1]){
  g.bead(side*76,70,-1,12.3,18,9,rgb(0xf0a282),14,9);
  g.bead(side*81,72,4,6,11,6,rgb(0xb05b51));
  g.bead(side*80,57,7,3,3,3,rgb(0xffda85));
  g.bead(side*80,52,7,2.4,4,2.4,rgb(0xb9eee9));
  for(let i=0;i<3;i++){
   const x=side*(37+i*5.5),y=67.5+(i%2?1:-1);
   g.bead(x,y,skinZ(x,y)+.25,.65,.77,.65,rgb(0xffebcc),6,4);
  }
 }
}
// Small reliefs wrap around the face itself. Keep the cheeks, nose and
// jaw fixed: the greeting changes the mouth corners and brow line.
function expression(joy:number){
 const g=new Surface();
 for(const side of [-1,1]){
  g.patch(22,2,(u,v)=>{
   const x=side*(14+35*u),y=114.8-2.3*u+4.9*sin(u*PI)+(v-.5)*(1.05+2.5*pow(sin(PI*u),.7))
    +joy*(1.9+1.87*sin(u*PI)-.4*side);
   return [x,y,skinZ(x,y)+.72,mix(rgb(0x60302e),rgb(0x351f24),v)];
  });
 }
 const bow=(t:number)=>41.6+(1.52+3.93*joy)*t*t+.44*t-.24*cos(2*PI*t);
 g.patch(32,4,(u,v)=>{
  const t=2*u-1,x=t*(13.55+3.73*joy),y=bow(t)+(v-.52)*(.38+(1.71+1.41*joy)*(1-t*t));
  return [x,y,skinZ(x,y)+.51+.12*sin(v*PI),mix(rgb(0xdb8171),rgb(0x793535),blend(v*1.39))];
 });
 g.patch(12,2,(u,v)=>{const x=-3.8+6.6*u,y=37.45+.84*sin(u*PI)*v-.48*joy;
  return [x,y,skinZ(x,y)+.49,rgb(0xffedd7)];});
 return g;
}

/** A shallow corneal dome. Both iris and highlights meet the moving lids. */
function gaze(open:number,focus=0):Surface{
 const g=new Surface();
 // The look towards the boat starts in her eyes. The same displacement
 // applies in head space to both irises, including the corneal glints.
 const shift=-3.42*focus,rise=1.51*focus;
 for(const side of [-1,1]){
  const loc=(x:number)=>{
   const a=(x-32)/19,r=pow(max(0,1-a*a),.68),b=84+1.58*a+1.64*a*a;
   return [b+open*(4.1+12.58*r),b+open*(4.1-10.15*r),a,r];
  };
  const z=(x:number,y:number)=>{
   const [t,b,a,r]=loc(x);
   return skinZ(x,y)+.58+4.94*max(0,r*r-.73*((y-89)/14)**2)*open;
  };
  if(open>.04){
   g.patch(32,8,(u,v)=>{
    const x=13+38*u,[t,b,a]=loc(x),y=b+(t-b)*v;
    const c=mix(rgb(0xfff7ed),rgb(0xaf8b92),.58*blend((v-.6)/.46)+.33*abs(a)**4);
    return [side*x,y,z(x,y),c];
   });
   const layers=[
    [0,0x1e171d],[.44,0x271920],[.49,0x321c26],[.53,0x6b3929],[.67,0x985231],[.78,0xc58143],[.86,0x974123],[.9,0x4e2b27],[1,0x321a1f]
   ];
   g.patch(42,layers.length-1,(u,v,i,j)=>{
    const [r,k]=layers[j],a=tau*u,x=31.1+side*shift+r*10.88*cos(a),[t,b]=loc(x),y=min(t,max(b,89.45+rise+r*12.44*sin(a)));
    const light=blend((96-y)/13),rim=rgb(0x281822),metal=1+.12*cos(19*a-.1)+.065*sin(33*a);
    const col=mix(rim,mul(rgb(k),j<3?1:metal),.14+.86*light);
    return [side*x,y,z(x,y)+.44,col];
   });
   function spark(dx:number,dy:number,w:number,h:number,c:P){
    const ax=31.1+side*(dx+shift),ay=89.45+dy+rise;
    g.patch(16,3,(u,v)=>{
     const x=ax+w*cos(u*tau)*v,[t,b]=loc(x),y=min(t,max(b,ay+h*sin(u*tau)*v));
     return [side*x,y,z(x,y)+.92,c];
    });
   }
   spark(-4.25,4.92,2.79,2.89,rgb(0xfffdf6));spark(4.3,2,1,1,rgb(0xffe6b2));
   spark(3.4,-6.6,1.63,1.24,rgb(0xffdc8a));spark(.3,-7.6,.87,.81,rgb(0xffc375));
  }
  g.patch(38,3,(u,v)=>{
   const x=12+44*u,a=min(51,max(13,x)),[t,b]=loc(a),tail=max(0,(x-51)/5);
   const y=t+tail*5.4+(v-.45)*((1-tail)*(1+4*pow(max(0,sin(PI*u*.87)),.76)*(.55+u*.67)));
   return [side*x,y,z(x,y)+1.39,mix(rgb(0x241923),rgb(0x4b2531),v*v*.71)];
  });
  g.patch(25,1,(u,v)=>{
   const x=15+36*u,[t,b]=loc(x),y=b+(v-.53)*(.43+.93*u);
   return [side*x,y,z(x,y)+1.15,mix(rgb(0xaa6251),rgb(0x3c2225),u)];
  });
  for(let i=0;i<2;i++)g.patch(5,1,(u,v)=>{
   const a=46+i*3, x=a+(3.7+i)*u;
   const y=loc(a)[0]+.46+(4+i*.2)*u+2.3*v*(1-u);
   return [side*x,y,z(x,y)+1.75,rgb(0x301e22)];
  });
 }
 return g;
}
/** Actual growth tangents at each sample. Kept separate from the
 * regular surface builder so a normal session allocates no extra arrays. */
class Fiber extends Surface {
 normals:number[]=[];
 patch(nx:number,ny:number,sample:(u:number,v:number,i:number,j:number)=>V,bendAt=0){
  const p=this.positions,off=p.length,stride=3*(nx+1);
  super.patch(nx,ny,sample);
  // Ease each lock around its return before taking the growth tangent.
  // The temple, the parting and the crown retain their original traces.
  if(bendAt>0){
   for(let col=0;col<stride;col++){
    for(let n=0;n<4;n++){
     const start=off+col+(bendAt-6)*stride;
     let prev=p[start];
     for(let j=1;j<=11;j++){
      const k=start+j*stride,a=p[k];
      const q=.244*blend((6-abs(6-j))*.39);
      p[k]=a+q*(prev+p[k+stride]-2*a);prev=a
     }
    }
   }
  }
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   const k=off+j*stride+3*i,a=k-(j?stride:0),b=k+(j<ny?stride:0);
   const x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2],d=Math.hypot(x,y,z);
   if(d<1e-8)this.normals.push(0,-1,0);
   else this.normals.push(x/d,y/d,z/d);
  }
 }
}
/** A tucked under bob, with a single soft sweep off the part.
 * The two continuous return curves turn below the nape and under the
 * fringe so they have a silhouette from both sides, including under the hat. */
function breezeBob(g:Fiber){
 const shade=rgb(0x101427),dye=rgb(0x333a56),pearl=rgb(0x858da5),edge=rgb(0x817999);
 function silk(a:number,h:number,s:number,u:number,t:number,catchLight=1){
  const day=.5+.5*cos(a+.56),under=blend((45-h)/29),canopy=blend((h-132)/38);
  const core=.31+.595*day+.135*s-.25*canopy-.39*under;
  const m=sin(6.2*u+.14*sin(t*3))+.48*sin(u*12.68+.61)+.47*cos(u*4.34);
  const line=118.2+10.2*cos(a*2+.69)+3.2*sin(6*a+1)+2*s+1.56*m;
  const glint=.71*ell((h-line)/14.4,0)+.29*ell((h-line)/7.34,0)+.36*ell((h-57-5*sin(a*4+2))/14.5,0);
  let c=mix(shade,dye,clamp(core));
  c=mix(c,pearl,glint*(.49+.51*day)*(.17+.124*s)*catchLight*(1+.08*m));
  c=mix(c,edge,.22*clamp(-sin(a))**3*clamp(.45+.56*s)*(1-under));
  return mul(c,.857+.15*s+.024*m);
 }
 const lobe=(t:number)=>.65*cos(t*15+.51*sin(t*5))+.27*cos(9*t+1.2)+.08*cos(26*t+2);
 const pear=[[0,48],[.24,88],[.44,107],[.604,114.8],[.71,115.5],[.81,110.7],[.919,92],[.973,72],[1,59]];
 // Use one swept surface from each temple to the centre back. The
 // cheek curl blends into the crown before the widest part of the bob.
 // Their tangents now share a seam, including at the tucked under ends.
 for(const side of [-1,1])g.patch(104,62,(u,t)=>{
  const v=min(1,t*62/52),back=clamp((t*62-52)/10),lock=min(1,u*2.56);
  const curl=blend((v-.68)/.32),j=blend((u-.101)/.283);
  const fade=(front:number,rear:number)=>front+(rear-front)*j;
  const w=sin(v*3.04*PI+1.73*lock+side*.34),sway=cos(1.64*PI*v-.3);
  const arc=(2.93*lock+.024*w+.024*cos(lock*10.27+.61))*tau;
  const luster=.5-.5*cos(arc),rib=(luster-.5)*2;
  const a0=side*(.896+(PI-.896)*u),tilt=sin(a0);
  const face=.583+.79*lock+.033*w+.253*v+.129*curl+.253*ell((v-.542)/.203,0)
    +.211*back+.041*(1-lock)**4*ell((v-.699)/.132,0)-.082*curl*(1-lock)**3
    +.054*blend((v-.92)/.08)*(1-lock)**2;
  const rear=a0+(.061*sin(3.3*PI*v+.36*cos(5*a0))+.124*blend((v-.71)/.27)-.116*(1-v))*tilt;
  // Tuck the far cheek curl behind the jaw. The profile needs negative
  // space below the tip of the nose as she turns back from the glass.
  const tuck=(side<0?.215:.051)*blend((v-.41)/.31)*(1-blend((lock-.025)/.52));
  const a=fade(side*(face+tuck),rear);
  const f=lobe(a0+.023*cos(PI*v*2+a)-.024*sway);
  const fh=185*(1-v)+v*(24.94+4.4*pow(1-lock,3)+1.03*side)+v**5*(2-2.22*luster)+22.3*back**1.38;
  const rh=199-177.1*v+pow(v,4)*(2.4*tilt*tilt-1.69*f+1.66*cos(a*7)) + 29*back**1.85;
  const h=fade(fh,rh);
  const radius=curve(.095+(.812+.053*lock)*v,1,pear);
  const b=radius+2.12*w+2.17*rib-14.5+16.1*lock-7.8*(1-lock)**3-31*(2*back-back**2)-3.6*(1-lock)**5*curl;
  const width=curve(v,1,pear)-29.5*(2*back-back**2)+(4.58*f+2.11*sin(7*a+.3))*sin(PI*v);
  // Continuous, curved bunches. Their ridges turn out over the ear
  // and tuck in under the jaw. Narrow valleys replace dark outlines.
  // Fade to the same shared nape and leave the cheek boundary alone.
  const band=blend((u-.016)/.064)*blend((.954-u)/.169)*blend((v-.178)/.216);
  const sweep=u+.030*sin(PI*2.31*v+2*u-.31*side)+.029*curl+.004*side;
  const phase=tau*(4.77*sweep+.179*sin(6.372*sweep-.4)+.236);
  const ridge=.5-.5*cos(phase),part=(1-ridge)**3;
  const root=blend((v-.216)/.424),turn=blend((v-.67)/.33);
  const wavelet=band*(1-back*.83);
  const sideLight=wavelet*root;
  const round=wavelet*(.623+.377*root)*(4.73*ridge-2.32*part+.711*turn);
  const under=wavelet*turn*(1.73+2.68*part-3.59*ridge+2.32*cos(12.4*sweep+.4*side));
  const x=(fade(b,width)+round)*sin(a);
  const z=fade(b*cos(a)+2.68*sin(PI*v)+1.08*curl+2.28*curl*(1-lock)**6,
    width*(.934-.064*cos(a))*cos(a)-6.4+2.7*v)+round*cos(a);
  const gloss=clamp(fade(.42+.564*luster,.62+.37*f)+wavelet*(.223*ridge-.347*part));
  const tint=silk(a,h+under,gloss,u*12.87+side*.49,v,1-.95*back);
  const bend=ell((h-102+11*cos(4.1*a)+7*ridge)/17.17,0);
  const gleam=wavelet*ridge*ridge*(.088*bend+.069*ell((h-48-3*ridge)/11,0));
  // The comb lines cross below the fringe at different heights.
  // Roll the stronger glint under its neighbour, leaving the exposed
  // crown and the curl unaltered. Both coordinates follow her head.
  const veil=side>0?
     .204*ell((u-.061)/.046,(v-.447)/.086)
    +0.139*ell((u-.207)/.049,(v-.219)/.068)
    -.115*ell((u-.144)/.029,(v-.465)/.066):
     .362*ell((u-.046)/.045,(v-.320)/.095)
    +0.244*ell((u-.319)/.067,(v-.156)/.074)
    -.095*ell((u-.168)/.034,(v-.368)/.096);
  const light=mix(mix(tint,pearl,gleam),shade,1.343*veil);
  return [x,h+under,z,mul(light,(1-.19*back)*(1-.112*sideLight*part))];
 },52);
 // The fringe sweeps over a close-fitting indigo crown. It must
 // cover the skin at both temples even as the hair sways under the hat.
 g.patch(94,16,(u,v)=>{
  const a=(u-.5)*tau;
  const h=201.6-v*(62.4+19*blend((abs(a)-.45)/.59)+20*blend((abs(a)-1.19)/.63));
  const dr=3.85+1.6*blend((181-h)/46);
  const x=sin(a)*(curve(h,1)+dr),z=cos(a)*(curve(h,3)+dr)+curve(h,2);
  return [x,h,z,silk(a,h,.27,a,v,.29)];
 });
 // A fan-shaped fringe. At the part the hair splits into an arc
 // over the brow and a lock that follows the temple. Fold the edge
 // underneath so that it still reads as hair from the door and below.
 const arc=[[-1.56,86],[-1.163,92],[-.826,93.4],[-.594,106],[-.402,121.3],
  [-.282,131.4],[-.186,125.8],[.02,121.4],[.246,117.2],[.408,118.1],
  [.53,116.7],[.715,103.68],[.93,95.65],[1.225,91.6],[1.56,87]];
 g.patch(126,24,(u,v)=>{
  const a=(u-.5)*3.12,t=min(v*24/20,1),hem=clamp((v*24-20)/4);
  const tip=curve(a,1,arc),heft=sin(PI*t),side=blend((abs(a)-.59)/.7);
  const fork=ell((a+.639-.106*(1-t))/.062,0)+ell((a-.711+.048*(1-t))/.079,0);
  const flow=a-(.251+.139*sin(2.41*a+.47))*heft-.153*(1-t)*cos(a);
  const wave=cos(15.32*a+1.27*t+.59*cos(a*8)),crest=cos(6.41*a-.58*t);
  const h=185*(1-t)+t*tip+(.69*wave+2.64*fork)*t**5+5.4*hem*hem;
  const r=90.7+2.84*side-23.3*((1-t)**2)+heft*5.7+1.46*wave+1.16*crest-3.18*t**6-10.8*hem-1.221*fork*t;
  const c=silk(flow,h,.53+.22*wave+.22*crest-.216*fork,5*a+.92*t,t,.84-.31*side);
  return [r*sin(flow),h,r*cos(flow)-4.2+3.3*side,mul(c,1-.16*hem)];
 });
 // Short curl swept to her own left. Edges meet the underlying fan
 // near the part and turn under at the tip above the eyebrow.
 g.patch(27,34,(u,q)=>{
  const t=1-(1-q)**1.51;
  const e=u*2-1,r=1-e*e,f=sin(t*PI*.5),tip=pow(t,3.94);
  const x=-23+55.42*t-11.85*sin(PI*t)+e*(19.12*(1-t**2.88)+5.54*sqrt(1-tip));
  const h=179-66.24*t+15.53*e*sin(PI*t)*t+tip*(1.57*e*e-.67*e);
  const z=sqrt(max(.01,1-(x/97)**2))*(92.83-24*(1-t)**2)
   +4.42*r*(1-tip)+5.3*sin(PI*t)-9.23*tip-2.41*e*e*(1-tip);
  return [x,h,z,silk(x/81,h,.37+.60*r,3.17*u+15,f,.93)];
 });

}

/** Asymmetric bob with a swept part. Separate ribbons meet at the crown
 * and catch narrow arcs of light, never painted on the forehead. */
function locks(g:Surface){
 // The crown and the individual locks share one indigo wash. Light
 // caught by the temple is pearly; keep the short hem blue in warm rooms.
 const deep=rgb(0x16162e),indigo=rgb(0x373863),glint=rgb(0x8688b0),rim=rgb(0x76688a);
 function tint(a:number,h:number,r:number,d:number,k:number) {
  const l=(cos(a+.39)+1)*.5,p=clamp(l*.8+.22*r-.18*k);
  let c=mix(deep,indigo,p);
  c=mix(c,glint,clamp((.47*r+.3)*ell((h-137-9*sin(3*a)-5*r)/14,0)*l));
  c=mix(c,glint,.19*ell((h-41)/12,0)*l*(1-k));
  c=mix(c,rim,.32*clamp(-sin(a))**5*(.15+r*.81)+.14*clamp((38-h)/23));
  return mul(c,.78+.2*r+.05*d);
 }
 // Outer shell starts behind her ears. Its hem curls under the jaw.
 g.patch(50,17,(u,v)=>{
  const a=(u-.5)*tau,cut=blend((abs(a)-.71)/.76);
  const h=201-(70+109*cut+(1-cut)*(5.61*sin(5*a+.94)+2.72*cos(9*a-.5)))*v;
  const w=(88+15*cut*pow(v,1.5))*sqrt(max(.01,1-((h-107)/110)**2))*(1+.125*cut*v);
  return [w*sin(a),h,w*1.09*cos(a)-9,tint(a,h,.27,0,0)];
 });
 for(let i=0;i<19;i++){
  const a0=1.349+(tau-2.698)*i/18,side=a0>PI?-1:1;
  const len=157+15*(.5+.5*sin(i*1.693))+(i%18===0?3:6);
  g.patch(8,19,(u,v)=>{
   const e=u*2-1,r=1-e*e,wave=sin(v*3.65+.34*i);
   const h=190-len*v+e*e*8*v*v;
   const a=a0+e*(.146+.067*(1-v))*(1-.69*pow(v,7))+side*(.071*wave+.086*v*v*v);
   const base=sqrt(clamp(1-((h-104)/116)**2));
   const w=(96+11*v+6*sin(v*2.5)+5*wave+5*r+4*sin(i*7))*base-12*pow(v,8);
   return [w*sin(a),h,w*cos(a)-6+5*v,tint(a,h,r,wave,.5+.49*cos(i*19))];
  });
 }
 // Temple strands and fringe.
 const fringe=[
   [-56,-79,32,12,-8,4],[58,78,28,12,8,5],[-53,-65,53,6,-11,6],[57,71,46,7,12,6],
   [-41,-72,102,19,-2,5],[46,68,92,17,2,4],[-28,-66,108,18,4,6],
   [-55,-74,64,3,-14,10],[58,75,68,3,14,9],[14,44,105,4,-2,11],[-33,-48,111,3,-7,14],
   [24,54,108,19,-4,7],[-21,-43,113,21,-7,5],[12,32,113,20,0,8],
   [-19,-28,104,12,-12,9],[-17,20,108,19,2,14],[-16,1,115,10,-6,17]
 ];
 for(const [x0,x1,y1,w,bend,depth] of fringe){
  const sign=x1<0?-1:1;
  g.patch(12,24,(u,v)=>{
   const t=v,e=u*2-1,r=1-e*e,tip=pow(t,3.6);
   const dy=y1<85?13:8;
   const y=181*(1-t)+y1*t+tip*dy*(e*e-sign*e*.48);
   const x=x0*(1-t)+x1*t+bend*sin(PI*t)+w*e*(1-.96*tip);
   const q=clamp((y-140)/65),rim=sqrt(max(.03,1-(x/94)**2));
   const z=(94-20*q*q)*rim+depth+4.4*r+5*sin(PI*t)-5-29*blend((144-y)/47)-19*blend((88-y)/74);
   return [x,y,z,tint(x/74,y,r,cos(t*PI),depth/20)];
  });
 }
}
function boater(g:Surface,trial=false){
 // A shallow rolled edge, a double stitched vermilion silk band, and the
 // single pear blossom on its port side are also readable in profile.
 const dark=rgb(trial?0xad5b2a:0xb0652d),honey=rgb(trial?0xe59d59:0xe7aa50);
 const pale=rgb(trial?0xffcd90:0xffda82),edge=rgb(trial?0xffe3ac:0xffe6ae);
 const red=rgb(trial?0xa72946:0xb52740),scarlet=rgb(trial?0xe44654:0xed4144);
 function sample(a:number,h:number,r:number,c:P,warp=1):V{
  const x=sin(a)*r,z=cos(a)*r*.956;
  const y=170+h*1.19-.068*x+.064*z+(5.4*cos(3*a+.51)+3.4*sin(2*a))*(r/192)**3*warp;
  return [x,y,z-8,mul(c,.91-.12*sin(a)+.057*cos(a))];
 }
 const brim:[number,number,P][]=[
  [81,-3,dark],[168,-7,honey],[187,-8,honey],[193,-7,dark],[195,-5,honey],[195,-2,pale],
  [194,-.4,edge],[191,-.7,honey],[188,-1,pale],[180,-1,honey],[176,-.8,pale],
  [141,3,pale],[127,4,honey],[118,4,dark],[115,9,red],[115,11,scarlet],
  [113,13,red],[109,31,scarlet],[109,33,red],[109,35,honey],
  [105,61,pale],[104,65,edge],[99,69,honey],[92,71,pale],[72,69,honey],[.05,73,pale]
 ];
 g.patch(84,brim.length-1,(u,v,i,j)=>{
  const [r,y,c]=brim[j];return sample(u*tau,y,r,mul(c,1+.018*sin(i*PI*.5)),j<13?1:.5);
 });
 if(trial){
  // Braided rows turn with the hat. Broad helical relief is readable in
  // a close-up; the far silhouette remains the same ochre straw.
  g.patch(138,22,(u,v,i,j)=>{
   const a=u*tau,h=35.2+25.65*v+.18*sin(a*17+v*16)+.17*sin(a*6+.5*j);
   const row=j%2,stalk=sin(a*57+j*1.65)*.034+sin(a*23+j*.53)*.023;
   const c=mix(honey,pale,.57+.23*row);
   return sample(a,h,109.74-4.16*v+.41*row+.13*stalk,mul(c,.955+.05*row+stalk));
  });
  g.patch(140,5,(u,v,i,j)=>{
   const a=u*tau,h=-5.14+4.87*v+.16*sin(18*a);
   const c=mix(honey,pale,.17+v*.65+.07*sin(37*a-v*7));
   return sample(a,h,195.35+.73*sin(v*PI),mul(c,1+.034*cos(58*a+v*3)));
  });
 }else for(let l=0;l<4;l++)g.patch(80,1,(u,v,i)=>{
  const a=u*tau,h=39+l*5.6+v*.8;
  return sample(a,h,109.18-(h-35)*.15,mix(honey,pale,v),.49);
 });
 const a=-1.26;
 for(const side of [-1,1])g.patch(14,7,(u,v)=>{
  const t=u*PI,da=side*(.34*sin(t)+.04),q=sin(t)*.6+.4;
  return sample(a+da,17+(v-.5)*q*38+3*cos(t),126+7*cos(t)+sin(v*PI)*2,mix(red,scarlet,.62+.33*sin(2*t+v*3)));
 });
 const [x,y,z]=sample(a,17,137,honey);
 for(let i=0;i<6;i++){
  const t=i*tau/6;
  g.bead(x-1,y+cos(t)*9.3,z+sin(t)*9.3,4.5,6,6,rgb(0xfff3ca),9,5);
 }
 g.bead(x-5,y,z,5,6.2,6.2,honey);
}
function isolateCostume(trial:boolean,body:MeshRenderer,fitHands?:ReturnType<typeof prepareHands>,fitDress?:ReturnType<typeof prepareDress>){
 // Keep the original skin, all hand/leg and collar vertices, joint maps,
 // authored correctives and animation clips. The old blob stays immutable.
 const m=body.mesh!,s=m.struct,data=new Uint8Array(m.data);
 if(s.vertexBundles.map(b=>b.view.count).join()!=='4779,4176,4176,701,336,1817'||data.length!==4040408)throw Error('Character B mesh version');
 for(const i of [0,3,5]){
  const v=s.primitives[i].indexView!;
  if(v.stride!==2)throw Error('Unexpected B indices');
  const f=new Uint16Array(data.buffer,v.offset,v.count);
  for(let j=0;j<f.length;j+=3)if(i!==0||f[j]>=188&&f[j]<=1054){
   if(!i&&[f[j+1],f[j+2]].some(k=>k<188||k>1054))throw Error('B facial island not isolated');
   f[j+1]=f[j+2]=f[j];
  }
 }
 const mesh=new Mesh();mesh.name=m.name;
 cutSleeves(m,data,trial);
 if(trial){
  // Warm, occluded bounce beneath the jaw on the five neck rings.
  const v=s.vertexBundles[0].view;
  if(v.stride!==68)throw Error('Neck layout changed');
  const p=new Float32Array(data.buffer,v.offset,v.length/4);
  for(let i=0;i<60;i++){
   const j=17*i;
   if(p[j+1]<1.365||p[j+1]>1.5||abs(p[j])>.043)throw Error('Neck ring moved');
   const x=p[j],y=p[j+1],z=p[j+2];
   const side=x/.034,front=(z+.008)/.035;
   // Pin the contact shadows to the actual collar and jaw rings. The
   // window side stays warm where reflected straw light reaches it.
   const under=blend((y-1.439)/.042),inner=blend((1.461-y)/.029);
   const jaw=under*(.83+.17*front),cuff=inner*(.61+.39*abs(side));
   const back=blend((.31-front)/1.14);
   const q=.118+.462*jaw+.182*cuff+.161*back+.101*side;
   const lift=(1-under)*(.064+.043*front-.058*side);
   p[j+14]=clamp(.991-.312*q+.146*lift);
   p[j+15]=clamp(.819-.396*q+.352*lift);
   p[j+16]=clamp(.714-.322*q+.139*lift);
  }
  // Preserve the chest attachment and woven edge. Shorten the tall
  // collar and let the overlapping centre dip as in the original dress.
  // Identical coordinates on the three coincident hems remain sewn.
  for(let i=60;i<188;i++){
   const j=17*i,x=p[j],y=p[j+1],z=p[j+2];
   if(y<1.391||y>1.453||abs(x)>.062)throw Error('Collar moved');
   const dip=z>.026?1-blend(abs(x)/.017):0;
   const lift=clamp((y-1.392)/.060);
   p[j+1]=y-.01432*lift-.00418*dip*lift;
    // The old band was bound at its original height, with 60% chest
    // left on the rolled edge. Follow the neck at the new stitch line
    // while keeping the base sewn to the chest. Copies at UV seams
    // use exactly the same weight. The shape is unchanged at rest.
    if(y>1.397){
     const expected=y>1.445?.40:y>1.428?.29:y>1.413?.14:.12;
     if(abs(p[j+11]-expected)>.011||abs(p[j+10]+p[j+11]-1)>.0001)throw Error('Neckband bind changed');
     const neck=y>1.445?.90:y>1.428?.777:.409;
     p[j+10]=1-neck;p[j+11]=neck;
    }
  }
 }
 dyeBoots(m,data);fitHands?.(m,data);fitDress?.(m,data);
 const fitted=trial?beachBoots(m,data):null;
 mesh.reset(fitted??{struct:{...s,compressed:false},data});
 mesh.initialize();body.mesh=mesh;
 return mesh;
}
/** Carry the warm key only as far as the porch. Per-character material
 * instances share one local falloff. There is no exposure or camera change. */
function porchLight(visual:Node,body:MeshRenderer,portrait:Material,trial=false){
 const dyes=[{ink:portrait,home:trial?[229,201,187]:[255,242,237],sun:[255,255,255],moon:[167,195,245],color:new Color()}];
 function add(ink:Material|null|undefined,home:number[],moon:number[],sun=[255,255,255]){
  if(ink?.effectName==='builtin-unlit'&&!dyes.some(d=>d.ink===ink))dyes.push({ink,home,sun,moon,color:new Color()});
 }
 add(body.getSharedMaterial(0),trial?[228,199,185]:[255,240,231],[167,195,245]);
 add(body.getSharedMaterial(1),trial?[214,184,166]:[237,217,199],[149,170,215],[255,253,248]);
 const hand=visual.getComponentsInChildren(MeshRenderer).find(r=>r.node.name==='TravelerHand.R');
 add(hand?.getSharedMaterial(0),[255,242,236],[186,203,245]);
 // Morph and skin rendering can fork a MaterialInstance after the
 // first pose. A later setProperty on the template will not reach it.
 const models:{r:MeshRenderer;index:number;slot:typeof dyes[number];last:Material|null}[]=[];
 const eligible=new Set(['LOD0_G2_BODY','LOD0_G2_DRESS','LOD0_G2_APRON','LOD0_G2_BOW']);
 for(const r of visual.getComponentsInChildren(MeshRenderer)){
  if(!eligible.has(r.node.name))continue;
  for(let index=0;index<r.sharedMaterials.length;index++){
   const slot=dyes.find(d=>d.ink===r.getSharedMaterial(index));
   if(slot)models.push({r,index,slot,last:null});
  }
 }
 let prev=-2;
 return (night:number,exterior:number)=>{
  const phase=night?Math.round(64*exterior):-1;
  const changed=prev!==phase;
  prev=phase;
  if(changed)for(const d of dyes){
   if(!isValid(d.ink,true))continue;
   const w=phase/64;
   const k=(i:number)=>night?Math.round(d.home[i]+w*(d.moon[i]-d.home[i])):d.sun[i];
   d.color.set(k(0),k(1),k(2),255);d.ink.setProperty('mainColor',d.color);
  }
  for(const binding of models){
   const m=binding.r.getRenderMaterial(binding.index);
   if(!changed&&m===binding.last)continue;
   binding.last=m;
   if(m&&m!==binding.slot.ink&&m.effectName==='builtin-unlit'&&binding.r.getSharedMaterial(binding.index)===binding.slot.ink){
    m.setProperty('mainColor',binding.slot.color);
   }
  }
 };
}
export function fitTraveler(visual:Node,passenger=false){
 const rs=visual.getComponentsInChildren(MeshRenderer),body=rs.find(b=>b.node.name==='LOD0_G2_BODY');
 const tree=[visual];for(let n=0;n<tree.length;n++)tree.push(...tree[n].children);
 const h=tree.find(n=>n.name==='head'&&n.parent?.name==='neck');
 if(!h||!body||!body.mesh)throw Error('Traveler B bind');
 const crown=new Node('风过发梢');crown.active=false;crown.setPosition(0,.003,.004);crown.setScale(1.125,1.1,1.102);crown.layer=visual.layer;h.addChild(crown);
 const mat=new Material(),owned:Mesh[]=[];
 // A warm ochre spun cotton, ivory linen and oiled leather. Keep the imported
 // albedo maps and roughness. Use instances so costumes in other previews
 // never inherit the lighting of this room.
 for(const r of rs){
   for(let i=0;i<r.sharedMaterials.length;i++){
    const k=r.sharedMaterials[i]?.name||'';
    const dress=k==='M_G2_DRESS', ivory=k==='M_G2_APRON'||k==='M_G2_BODY',skin=k==='M_G2_FACE';
    if(!dress&&!ivory&&!skin)continue;
    const m=r.getMaterialInstance(i);if(!m)continue;
    m.setProperty('albedoScale',dress?new Vec3(.423,.243,.38):ivory?new Vec3(1.07,1,.86):new Vec3(1,.81,.77));
    m.setProperty('roughness',.95);
    m.setProperty('emissive',dress?new Color(211,136,62):ivory?new Color(89,84,83):new Color(94,67,56));
   }
 }
 mat.initialize({effectName:'builtin-unlit',defines:{USE_VERTEX_COLOR:true},states:{rasterizerState:{cullMode:gfx.CullMode.NONE}}});
 const mesh=(s:Surface)=>{const m=utils.createMesh(s,undefined,{calculateBounds:true});owned.push(m);return m;};
 const add=(name:string,m:Mesh)=>{
  const n=new Node(name);n.layer=body.node.layer;crown.addChild(n);
  const r=n.addComponent(MeshRenderer);r.mesh=m;r.setSharedMaterial(mat,0);
  r.shadowCastingMode=MeshRenderer.ShadowCastingMode.OFF;r.receiveShadow=MeshRenderer.ShadowReceivingMode.OFF;
  return r;
 };
 const face=new Surface();
 // Only the explicit fitting-room link elects the alternate portrait.
 // Default games, stores and the native build keep the prior face.
 const trial=(globalThis as any).__windApricot===true;
 const study=trial?makeApricot(Surface,curve,crown):null;
 if(study){owned.push(study.mesh);add('光里的面颊',study.mesh).setSharedMaterial(study.skinMaterial,0);}
 else complexion(face);
 const hair=study?new Fiber():new Surface();
 boater(face,trial);if(hair instanceof Fiber)breezeBob(hair);else locks(hair);
 add('脸颊与草帽',mesh(face));
 const cut=add('短发',mesh(hair));
 if(study)cut.setSharedMaterial(study.hairMaterial,0);
 const lookAt=study?.gaze||gaze,emote=study?.expression||expression;
 const frames=[1,.79,.45,.17,0].map(k=>mesh(lookAt(k)));
 for(let i=1;i<=3;i++)frames.push(mesh(lookAt(1,i/3)));
 // Carry her fixation through the near-open part of each blink.
 // Three small prebuilt lids suffice. At full closure the iris is hidden.
 if(study)for(const k of [.79,.45,.17])frames.push(mesh(lookAt(k,.87)));
 if(study)frames.forEach((m,i)=>{m.name='杏色眼神-'+i});
 const eyes=add('眼神',frames[0]);
 const mouths=Array.from({length:9},(_,i)=>mesh(emote(i/8)));
 if(study)mouths.forEach((m,i)=>{m.name='杏色嘴角-'+i});
 const smile=add('眉梢与微笑',mouths[1]);
 let joy=.125,expressed=1;
 owned.push(isolateCostume(trial,body,prepareHands(visual,body,tree,study?.skinMaterial),prepareDress(visual,body,tree,mat)));crown.active=true;stitch(visual,body,tree,owned);fitTailor(visual,passenger);
 const lighting=porchLight(visual,body,mat,!!study);
 let t=0,blinkAt=3.68,phase=0,last=-1,amount=0,look=0,seat=0,attention=0;
 const lastP=h.worldPosition.clone(),diff=new Vec3(),facing=new Vec3();
 let chin=0;
 const sample=(dt:number)=>{
  if(!isValid(crown,true)){dispose();return;}
  if(!h.activeInHierarchy)return;
  if(dt<=0)return;
  t+=dt;
  const u=(t-blinkAt)/.176;
  const ix=u<0?0:u<.36?Math.round(4*blend(u/.36)):u<.48?4:u<1?Math.round(4*(1-blend((u-.48)/.52))):0;
  if(u>1){blinkAt=t+[3.82,3.48,.38,4.33,2.86,5.01][phase++%6];}
  Vec3.subtract(diff,h.worldPosition,lastP);lastP.set(h.worldPosition);
  const speed=min(1,Math.hypot(diff.x,diff.z)/dt);
  amount+=(speed-amount)*(1-exp(-dt*7));
  const rest=1-amount,drift=sin(1.5*t+.52)*.67;
  const welcome=passenger?undefined:(globalThis as any).__windCabin;
  const atHome=welcome?.home&&h.worldPosition.y<1.15;
  if(atHome)seat+=dt;else seat=0;
  const q=seat%13,glance=blend((q-1.69)/1.11)*(1-blend((q-6.65)/1.44))+.91*blend((q-9.54)/1.33)*(1-blend((q-11.65)/1.34));
  const sea=!!welcome?.responding;
  const lift=atHome&&(trial||!welcome?.touched)?blend((q-1.48)/.42)*(1-blend((q-6.52)/.56))+
   .75*blend((q-9.33)/.43)*(1-blend((q-11.52)/.64)):0;
  const watch=atHome&&sea?1:lift;
  attention+=(watch-attention)*(1-exp(-dt*14));
  const shift=Math.round(attention*3);
  const lid=ix>0?study&&ix<4&&shift>=2?7+ix:ix:shift>0?4+shift:0;
  if(lid!==last){eyes.mesh=frames[lid];last=lid;}
  const mood=atHome?(sea?1:.16+.65*glance):.082+.14*rest;
  joy+=(mood-joy)*(1-exp(-dt*(sea?9:4.3)));
  const frame=Math.round(joy*8);
  if(frame!==expressed){expressed=frame;smile.mesh=mouths[frame];}
  // The seat faces the open sea. Keep the same resting pose on
  // returning indoors. Let the eyes find the window before the chin.
  const desired=trial?(atHome?10.7-5.6*glance+(sea?1.2:0):0):atHome&&!welcome.touched?51-20*glance+(sea?3:0):0;
  look+=(desired-look)*(1-exp(-dt*(atHome?6.2:4.1)));
  if(trial){
   // Use the unmodified head basis. Carry the traveler's gaze to the
   // horizon during high chin phases without forcing her eyes up during
   // a nod. The hat, curls and skin all turn about the same pivot.
   Vec3.transformQuat(facing,facing.set(0,0,1),h.worldRotation);
   const pitch=Math.asin(max(-1,min(1,facing.y)))*180/PI;
   const angle=atHome?-2.84-3.28*glance-(sea?1.18:0):min(11.5,max(0,pitch-1.35)*.94)*blend((pitch+.5)/6.5);
   chin+=(angle-chin)*(1-exp(-dt*16));
  }
  crown.setRotationFromEuler(chin+.72*drift+rest*.84*sin(t*1.18)-look*.045,look+rest*(1.4*sin(t*.68)+1.9*sin(t*1.27)),rest*.88*drift+look*.051);
  cut.node.setRotationFromEuler(.22*drift+.57*amount*sin(8.4*t),.51*sin(t*1.68)+amount*sin(6*t),-.24*drift);
  const night=(globalThis as any).__windHost?.night?.()?1:0;
  const exterior=passenger?1:blend((h.worldPosition.z-.04)/3.46);
  study?.update(night,exterior);
  lighting(night,exterior);
 };
 const step=()=>sample(Math.min(.068,director.getDeltaTime()));
 // A paused fitting may replay the actual sitting controller from rest.
 // No angle, face, expression or hair pose is supplied by the camera.
 const inspect=trial&&!passenger&&/(?:^|[?&])qfHooks=1(?:&|$)/.test((globalThis as any).location?.search||'');
 if(inspect)(crown as any).studySeat=(frame:number)=>{
  if(!director.isPaused()||!Number.isInteger(frame)||frame<1||frame>780||
    !(globalThis as any).__windCabin?.home||(globalThis as any).__windCabin?.responding)throw Error('pause the seated fitting first');
  t=seat=amount=look=attention=chin=phase=0;
  blinkAt=3.68;joy=.125;expressed=last=-1;lastP.set(h.worldPosition);
  for(let j=0;j<frame;j++)sample(1/60);
  return {frame,seat,lid:last,smile:expressed}
 };
 let closed=false;
 const dispose=()=>{
  if(inspect)delete (crown as any).studySeat;
  if(closed)return;closed=true;director.off(Director.EVENT_AFTER_UPDATE,step);
  for(const m of owned)if(isValid(m,true))m.destroy();
  if(study&&isValid(study.skinMaterial,true))study.skinMaterial.destroy();
  if(study&&isValid(study.hairMaterial,true))study.hairMaterial.destroy();
  if(isValid(mat,true))mat.destroy();
 };
 crown.once(Node.EventType.NODE_DESTROYED,dispose);
 director.on(Director.EVENT_AFTER_UPDATE,step);
}
