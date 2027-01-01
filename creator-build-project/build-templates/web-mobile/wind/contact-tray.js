/* A shallow enamel tray with a real rolled rim. At a rigid edge the
 * reflected front uses the image source across that edge, hence the
 * crest runs back into the water rather than wrapping to the far side. */
(function(W){
'use strict';
const {min,max,sin,cos,abs,sqrt,exp,hypot,PI}=Math,T=PI*2;
const {mix,tint,clip,smooth}=W;
const {value,ease,slab}=W.breakfast;
const edge=3.559,velocity=5.04,life=1.339;
function pressure(o){
 const {s}=o;
 let waves=[],point=null,start=-100,last=-100,release=-100;
 function push(x,z,t,a){
  if(s.reduced)return;
  if(waves.length>=3)waves.shift();
  waves.push({x,z,t,a});last=t
 }
 // A crest, then a trough. Truncate before calling exp outside the
 // narrow band. Both height and the derivative vanish at the tail.
 const height=(d,front)=>{
  const d2=(d-front)*8.63;
  if(abs(d2)>3.91)return 0;
  const h=d2*d2;
  return (1-.872*h)*exp(-.63*h)
 };
 const wet={
  stamp:0,updates:0,held:false,bank:0,indent:0,returning:0,spread:0,
  clear(){
   this.stamp++;point=null;waves.length=0;release=last=start=-100;
   this.bank=this.indent=this.spread=this.returning=0;this.held=false
  },
  press(x,z,t){
   if(!Number.isFinite(x+z+t)||max(abs(x),abs(z))>edge+.001)return;
   if(!this.held){
    waves.length=0;push(x,z,t,1);start=t
   }else if(t-last>.073&&hypot(x-point.x,z-point.z)>.065)push(x,z,t,.453);
   point={x,z};this.stamp++;this.held=true
  },
  lift(t,kept){
   if(!kept||s.reduced){this.clear();return}
   if(!this.held)return;
   push(point.x,point.z,t,.642);this.stamp++;this.held=false;release=t
  },
  changing(t){return !this.held&&!!point&&t-release<life},
  pulsing(t){return t-last<life||!s.reduced&&t-start<.07},
  write(g,p,c,t){
   p.set(g.positions);c.set(g.colors);
   this.bank=this.indent=this.spread=this.returning=0;
   if(!point)return false;
   if(!this.held&&t-release>=life){this.clear();return false}
   const weight=this.held?1:1-ease(.009,.249,t-release);
   const packets=[];
   for(const w of waves){
    const age=t-w.t;
    if(age<0||age>=life)continue;
    const front=age*velocity,strength=w.a*(1-ease(.337,life,age))/(1+.349*front);
    const near=front+.461;
    packets.push([w.x,w.z,front,strength,false]);
    for(const k of [-edge,edge]){
     if(abs(k-w.x)<near)packets.push([k*2-w.x,w.z,front,.673*strength,true]);
     if(abs(k-w.z)<near)packets.push([w.x,k*2-w.z,front,.673*strength,true])
    }
   }
   for(let i=0,j=0;i<p.length;i+=3,j+=4){
    const x=p[i],z=p[i+2],a=x-point.x,b=z-point.z;
    const dent=weight*(1-ease(.004,.127,a*a+b*b));
    let surface=0,back=0;
    for(let k=0;k<packets.length;k++){
     const q=packets[k],dx=x-q[0],dz=z-q[1],r=q[2],d=dx*dx+dz*dz;
     if(d>(r+.461)*(r+.461)||r>.461&&d<(r-.461)*(r-.461))continue;
     const y=height(sqrt(d),r)*q[3];
     surface+=y;if(q[4])back+=y
    }
    if(!dent&&!surface)continue;
    this.returning=max(this.returning,abs(back));this.spread=max(this.spread,abs(surface));
    const y=s.reduced?0:clip(.0122*surface-.0093*dent,-.013,.016);
    this.bank=max(this.bank,y);this.indent=max(this.indent,-y);
    p[i+1]+=y;
    const glint=.27*surface,blue=.146*dent;
    c[j]=clip(c[j]+glint-blue);c[j+1]=clip(c[j+1]+.62*glint-.33*blue);
    c[j+2]=clip(c[j+2]+.475*glint+.111*blue)
   }
   return true
  }
 };
 return wet
}
function round(x,z,r){
 const a=abs(x),b=abs(z),inset=edge-r;
 const u=max(0,a-inset),v=max(0,b-inset);
 if(u*v===0)return [x,z];
 const k=max(u,v)/hypot(u,v);
 return [Math.sign(x)*(inset+k*u),Math.sign(z)*(inset+k*v)]
}
function tray(o){
 const {part,s,shift}=o;
 const tub=part('相馆 · 蓝边白搪瓷'),water=part('显影盘 · 窗格水影'),ao=part('搪瓷盘 · 软影',true);
 const rim=shift(0x318886,0x367689),light=shift(0xffefc9,0xfff5da),iron=0x264950;
 const shallow=shift(0x9dc8bd,0xa2c6c8),high=shift(0xf5f0cf,0xfff4dc);
 const outer=edge+.108,width=2*outer,R=.332;
 slab(tub,0,-.354,0,width,.279,width,R,rim,light,iron,.105,9);
 const sides=[[.063,-.202,iron],[.033,-.059,rim],[.003,.014,rim],[0,.051,iron],
  [.019,.081,rim],[.047,.095,0x6ab4ac],[.071,.085,rim],[.091,.062,light],
  [.105,.017,light],[.122,-.049,0x7faaa0],[.142,-.076,shallow]];
 tub.patch(56,sides.length-1,(u,v,i,j)=>{
  const [q,y,c]=sides[j],k=Math.floor(i/14)%4,a=(k+i%14/13)*PI/2;
  const l=outer-R;
  return [(k===1||k===2?-l:l)+(R-q)*cos(a),y,(k<2?l:-l)+(R-q)*sin(a),
    tint(c,.982-.168*cos(a)+.039*sin(a))]
 });
 for(const side of [-1,1]){
  tub.tube([side*(edge+.073),-.011,-.941],[side*(edge+.073),-.011,.941],.107,.098,rim,12);
  tub.tube([side*(edge+.083),.049,-.863],[side*(edge+.083),.049,.863],.041,.038,0x86c2b7,10)
 }
 // Soft, skew reflections of the window. The pressure solver works
 // directly on these vertices and restores their original values.
 water.handwork=true;
 water.patch(82,82,(u,v)=>{
  const [x,z]=round((2*u-1)*(edge+.009),(2*v-1)*(edge+.009),.219);
  const d=edge-max(abs(x),abs(z)),edgeMix=ease(.214,.017,d);
  const q=value(1.781*x,.913*z),streak=x-.42*z+.042*(q-.5);
  const block=(a,b,y)=>ease(a-.249,a+.231,y)*(1-ease(b-.198,b+.227,y));
  const glimmer=(block(-2.6,-1.59,streak)+block(-.971,.21,streak)+block(.813,2.611,streak))*block(-2.96,.214,z+.38*x);
  const base=mix(shallow,high,.324+.086*q+.144*glimmer+.066*sin(.691*z-1.774*x));
  const shade=mix(base,0x6e9591,.69*edgeMix);
  return [x,0,z,mix(shade,light,.597*ease(.032,.002,d))]
 });
 for(const d of [-1,1]){
  const side=edge+.148;
  ao.patch(12,4,(u,v)=>[side*(2*u-1),-.367,side*d+.4*d*(v-.7),tint(iron,1,(.54-.534*v)*sin(PI*u)**.328)]);
  ao.patch(12,4,(u,v)=>[side*d+.614*d*(v-.7),-.367,side*(2*u-1),tint(iron,1,(.48-.47*v)*sin(PI*u)**.322)])
 }
 s.prints=pressure(o);s.tray=water
}
W.contactTray={tray,edge,life,velocity};
})(window.WindSpace);
