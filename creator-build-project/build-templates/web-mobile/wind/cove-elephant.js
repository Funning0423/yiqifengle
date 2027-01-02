/* Elephant cove. +z is the direction of travel, y is up. The trunk is
 * a constant arc-length sweep. Its last ring, not an animation marker,
 * tells the stream when and where it should move. */
(function(W){
'use strict';
const {sin,cos,PI,max,min,abs,sqrt,exp,hypot,floor}=Math,T=PI*2;
const {clip,Shape,tint,mix,smooth}=W;
const ink=0x2c3651,soft=0x495475,back=0x8394a0,bounce=0xca9983;
const dark=0x2e2530,foot=0xc3aaa0,light=0xffe8b9;
const ease=(a,b,x)=>smooth((x-a)/(b-a));
const sides=16,rings=44,length=1.977,step=length/rings;
const water=.095,cycle=15.4;
const cosine=Float64Array.from({length:sides+1},(_,i)=>cos(T*i/sides));
const sine=Float64Array.from({length:sides+1},(_,i)=>sin(T*i/sides));
function lead(t,small){
 if(small)return .377+.105*sin(1.76*t)+.097*cos(2.82*t+.73);
 const x=((t%cycle)+cycle)%cycle;
 const before=.44+.057*sin(T*x*3/cycle-.47);
 const lift=ease(4.312,7.397,x),put=ease(9.437,13.084,x);
 return before*(1-ease(.584,3.194,x)+put)+lift*(1-put)
}
function radius(u){
 const a=.084+.068*(1-u)+.107*(1-u)**4;
 return a+.007*ease(.924,1,u)+.0033*sin(T*8*u-.35)*sin(PI*u)
}
// The trunk unfurls on the inhale. The tip turns first, then
// a short recoil travels back towards the forehead. Keep every
// segment the same length during both phases.
function breath(q){
 const draw=ease(.013,.106,q)-ease(.128,.227,q);
 const flick=ease(.094,.109,q)-ease(.112,.141,q);
 const lids=ease(.076,.096,q)-ease(.126,.153,q);
 const flap=ease(.091,.12,q)-ease(.12,.169,q);
 return {draw,flick,lids,flap}
}
function chain(out,t,small,pose=lead(t,small),puff){
 const p=pose,near=sin(PI*p);
 const start=.323,end=-.058-3.542*p;
 const a=.463406+.498637*p+.529*near,b=.242418+.19061*p;
 const side=small?.169*sin(t*1.359+.58)+.09*cos(t*2.213):
  (.043*sin(t*1.32)+.021*cos(t*2.73))*(.245+.755*near)*(1-p);
 let x=0,y=1.76,z=1.818;
 for(let i=0;i<=2*rings;i++){
  const u=i/(2*rings);
  let q=start+(end-start)*u+a*sin(PI*u)+b*sin(T*u);
  let j=side*(.027+.973*sin(.754*PI*u));
  if(puff){
   const k=puff.draw;
   q+=k*(start+1.817*u+1.051*sin(PI*u)+.153*sin(T*u)-q)+puff.flick*.324*u*u;
   j+=k*(-.752*sin(2.431*u)-j)
  }
  const sy=sin(q),cy=cos(q),sx=sin(j),cx=cos(j);
  if(i%2){
   x+=sx*step;y-=cy*cx*step;z+=sy*cx*step;
  }else{
   const k=i/2*7;
   out[k]=x;out[k+1]=y;out[k+2]=z;out[k+3]=cx;
   out[k+4]=sx;out[k+5]=cy;out[k+6]=sy
  }
 }
 return out
}
function tip(path){
 const k=rings*7;
 return [path[k],path[k+1],path[k+2]]
}
// Keep a continuous orthogonal frame, including when the trunk points
// straight down. Lateral sways never shorten a ring or stretch its tip.
function point(p,index,path,i,x,h,r){
 const k=i*7,cx=path[k+3],sx=path[k+4],cy=path[k+5],sy=path[k+6];
 p[index]=path[k]+cx*x+h*sx;
 p[index+1]=path[k+1]+sy*r+cy*(sx*x-h*cx);
 p[index+2]=path[k+2]+cy*r+sy*(h*cx-sx*x)
}
function tone(s,a,young=false){
 const c=mix(soft,young?0x8598a3:back,clip(.39+.79*s));
 const base=mix(c,ink,.36*clip(-s)*clip(1-a));
 return mix(base,light,.261*ease(.623,1.27,s))
}
function nose(g,young){
 const path=new Float64Array((rings+1)*7),mark=g.positions.length;
 const rim=[];
 g.patch(sides,rings,(u,v,i,j)=>{
  const q=cosine[i],r=sine[i];
  const f=.92+.08*v;
  const c=tone(.42-.49*q-.226*r-.22*v,r,young);
  return [q*radius(v),0,r*radius(v)*f,tint(mix(c,bounce,.206*ease(.76,1,v)),.961+.038*sin(v*17*PI)+.034*cos(v*31*PI-.24)*clip(1-.722*v))]
 });
 const end=g.positions.length;
 g.patch(sides,2,(u,v,i)=>[radius(1)*cosine[i]*v,.006*(1-v),radius(1)*sine[i]*v,v===1?0x9f8e8b:0xbe9386]);
 for(const d of [-1,1])g.ball(d*.042,.009,0,.027,.009,.04,0x432e36,8,5);
 // One upper lip, tapering to a small, forward-curled finger.
 g.patch(10,6,(u,v)=>{
  const w=.037-.026*v,ang=T*u;
  return [w*cos(ang),.079*v-.022,.071+w*.535*sin(ang)-.024*v*v,mix(0x847a80,0xd19b87,v)]
 });
 const shape=new Float32Array(g.positions.slice(mark));
 const radii=Array.from({length:rings+1},(_,i)=>{
  const a=radius(i/rings);
  rim.push((.92+.08*i/rings)*a);
  return a
 });
 const run=(buf,t,pose,puff)=>{
  chain(path,t,young,pose,puff);
  let a=mark;
  for(let k=0;k<=rings;k++)for(let j=0;j<=sides;j++){
   point(buf,a,path,k,radii[k]*cosine[j],0,rim[k]*sine[j]);a+=3
  }
  for(let j=end-mark;j<shape.length;j+=3)point(buf,mark+j,path,rings,shape[j],shape[j+1],shape[j+2])
 };
 run(g.positions,0);
 return {run,path,mark,end}
}

// Cubic stations for the barrel and forehead. A single surface across
// both cheeks keeps the shape clean when seen from below the falls.
function station(list,t){
 const n=list.length-1,f=n*t,i=min(n-1,floor(f)),k=f-i,w=1-k;
 const a=list[max(0,i-1)],b=list[i],c=list[i+1],d=list[min(n,i+2)];
 return b.map((v,j)=>v+(c[j]-v)*k*k*(1+2*w)+.5*k*w*(w*(c[j]-a[j])-k*(d[j]-v)))
}
const backLine=[
  [-1.553,.008,1.34,1.436],[-1.51,.346,.993,1.864],
  [-1.269,.586,.743,2.162],[-.831,.722,.675,2.327],
  [-.315,.764,.68,2.39],[.216,.747,.719,2.351],
  [.683,.681,.802,2.278],[.978,.538,.975,2.217],
  [1.272,.373,1.213,2.06],[1.462,.041,1.651,1.692]];
 function trunkLight(v,c,s,small){
  const [z,w,lo,hi]=station(backLine,v);
  const x=c*w,y=(lo+hi)*.5+(hi-lo)*.5*s;
  const f=-.48*c+.627*s+.134*cos(v*PI)+.074;
  const shade=1-.202*ease(.317,1.252,z)-.105*clip(1-abs(abs(x)-.64)/.336)*ease(1.72,1.05,y);
  const sun=clip(f+.037*sin(y*5.143-6*z));
  return tint(mix(tone(f,c,small),light,.12*ease(.73,.951,sun)),shade)
}
function hide(g,small){
 g.patch(24,32,(u,v)=>{
  const [z,w,lo,hi]=station(backLine,v),c=cos(u*T),s=sin(u*T);
  const x=c*w,y=(lo+hi)*.5+(hi-lo)*.5*s;
  return [x,y,z,trunkLight(v,c,s,small)]
 });
}
const profile=[
 [1.276,.13,1.279,1.545],[1.334,.286,1.126,1.636],
 [1.483,.408,.99,1.78],[1.659,.505,.874,1.934],
 [1.849,.538,.836,1.972],[2.077,.527,.899,1.923],
 [2.269,.456,1.056,1.823],[2.393,.339,1.198,1.69],
 [2.463,.161,1.326,1.546],[2.47,.001,1.44,1.444]];
function face(g,small){
 g.patch(36,28,(u,v)=>{
  const [h,r,lo,hi]=station(profile,v),nx=cos(T*u),nz=sin(T*u);
  const w=r*(small?1.058:1),x=nx*w;
  const top=ease(2.162,2.45,h);
  // The profile of an Asian elephant has two rounded forehead domes.
  const y=h+top*( .036*(exp(-(((x-.18)/.193)**2))+exp(-(((x+.18)/.193)**2)))-.021*exp(-((x/.14)**2)));
  const center=(hi+lo)*.5,f=(hi-lo)*.5;
  const z=center+f*nz+.057*ease(.814,.99,nz)*(1-smooth(abs(h-1.853)/.361));
  const shade=ease(1.56,1.902,y);
  const cheek=ease(.566,.715,nz)*(1-ease(.786,.928,nz))*(1-smooth(abs(y-1.707)/.212));
  const skin=tone(.381-.461*nx-.161*nz+.557*top-.561*(1-shade),nx,small);
  return [x,y,z,tint(mix(skin,bounce,(small?.39:.344)*cheek),.787+.213*ease(-.442,.173,nz))]
 });
 // The little opening behind the trunk receives the tip at the
 // end of the lift. There are no tusks on these two animals.
 g.patch(16,3,(u,v)=>{
  const [y,r,l,f]=station(profile,.181-(.028+.018*v)*sin(PI*u));
  const a=.679+(PI-1.358)*u;
  const R=r*(small?1.058:1)+.004;
  return [R*cos(a),y,(f+l)*.5+((f-l)*.5+.005)*sin(a),mix(soft,dark,.731*sin(PI*v))]
 });
 g.ball(0,1.302,1.475,.173,.061,.14,0x575d70,16,8);
 g.patch(20,1,(u,v)=>[.135*v*cos(T*u),1.278,1.412+.136*v*sin(T*u),0x445060])
}
function nail(g,x,z,r,a){
 const X=x+sin(a)*r,Z=z+cos(a)*r;
 g.patch(6,4,(u,v)=>{
  const q=(u-.5)*.617;
  const d=q*(1-.287*v*v),c=sin(a+d),s=cos(a+d);
  const y=.014+.063*v*cos(q*3.618);
  const R=r+.003+.009*sin(v*PI)+.003*cos(d*4);
  return [X+r*(c-sin(a))+c*(R-r),y,Z+r*(s-cos(a))+s*(R-r),
   tint(foot,.692+.296*v-.127*c)]
 })
}
function leg(g,side,front,small){
 const sign=side,x=(front?.391:.422)*side;
 const z=(front?.794:-.952)+(front?.125:-.128)*side;
 const w=small?1.05:1;
 const rings=[
  [0,.186,.025],[.027,.207,.025],[.092,.207,.021],[.144,.19,.016],
  [.226,.17,0],[.382,.168,front?-.026:-.092],[.51,.183,front?-.018:-.138],
  [.586,.197,front?.005:-.096],[.817,.244,front?-.043:.007],
  [1.024,.247,front?-.074:.086],[1.322,.295,front?-.016:.129],[1.591,.219,front?-.024:.088]];
 g.patch(18,rings.length-1,(u,v,i,j)=>{
  const [h,r,d]=rings[j],c=cos(u*T),s=sin(u*T);
  const X=x+c*r*w-sign*.051*v,Y=h,Z=z+d+s*r*(front?1.046:1.104);
  const sun=.237-.427*c-.22*s+.052*v;
  const fold=j===3?.076:j===7?.045:0;
  const shadow=.688+.302*ease(.06,.632,h)-fold;
  const local=tint(tone(sun,c,small),shadow*(.86+.14*clip(.72+c*side)));
  let lo=0,hi=1;
  for(let j=0;j<9;j++){
   const u=(lo+hi)*.5;
   if(station(backLine,u)[0]<Z)lo=u;else hi=u
  }
  const ratio=(lo+hi)*.5,[,W,L,H]=station(backLine,ratio);
  const nx=clip(X/W,-1,1),ny=clip((2*Y-L-H)/(H-L),-1,1);
  const k=Math.max(.01,hypot(nx,ny));
  return [X,Y,Z,mix(local,trunkLight(ratio,nx/k,ny/k,small),ease(.501,.992,h))]
 });
 g.patch(16,1,(u,v)=>[x+.187*v*cos(u*T)*w,.001,z+.025+.193*v*sin(u*T),ink]);
 for(let j=-1;j<=1;j++)nail(g,x,z+.025,.209*w,.601*j+.112*side);
 return {x,z:z+.025}
}

function eye(g,s,small){
 const w=small?1.357:1.111,start=g.positions.length,endPose=[];
 const P=(a,b,d)=>{
  const [h,r,lo,hi]=station(profile,.446+b/2.11);
  const ang=.889-a/.538,c=cos(ang),sn=sin(ang);
  const z=lo*.5+hi*.5+(hi-lo)*.5*sn+.057*ease(.814,.99,sn)*(1-smooth(abs(h-1.853)/.361));
  return [s*(r*(small?1.058:1)+d)*c,h,z+sn*d]
 };
 // Curl the upper lids. The iris and glints slide under the skin
 // during a blink, instead of sparkling through a flattened pupil.
 const mark=(x,y,d,c,lid)=>{
  const bow=.015-.023*(x/.093)**2;
  const y1=bow+(lid?.rise??y*.102);
  endPose.push(...P(x*w,w*y1,lid?.depth??-.014));
  return [...P(x*w,w*(y+.051*x),d),c]
 };
 // All five layers conform to the forehead profile, including the
 // far eye when looking almost along the muzzle.
 g.patch(20,3,(u,v)=>{
  const a=T*u,r=.109*v;
  return mark(cos(a)*r,sin(a)*r*.708,.018-.017*v*v,
   mix(0x45475a,0x72828d,.15+.85*v))
 });
 g.patch(24,4,(u,v)=>{
  const a=T*u,x=.081*v*cos(a),y=v*sin(a)*(.056+.003*cos(a));
  const f=.032-.013*v*v;
  return mark(x,y,f,tint(y<0?0x80574d:0x4a3841,1-.28*v))
 });
 for(let j=0;j<3;j++)g.patch(16,2,(u,v)=>{
  const a=T*u,R=[.05,.035,.015][j]*v;
  const x=-.012+R*cos(a)-Number(j===2)*s*.017,y=.004+R*sin(a)+Number(j===2)*.019;
  return mark(x,y,.039+.008*j-.004*v,[y<0?0x6b4136:0x402830,0x231c2a,0xfffbf3][j])
 });
 g.patch(12,3,(u,v)=>{
  const x=(u-.5)*.181;
  return mark(x,(.049+.022*v)*sin(PI*u)-.004,.033-.009*v,
   mix(0x352f3a,0x596275,v*v),
   {rise:.018*(v-.5)*sin(PI*u),depth:.018+.003*sin(PI*v)})
 });
 const original=g.positions.slice(start);
 return (p,t,puff)=>{
  const a=(t+(small?2.817:.512))%5.923;
  const blink=.99*max(puff?.lids||0,ease(.048,.133,a)-ease(.147,.278,a));
  for(let i=0;i<original.length;i++)p[start+i]=original[i]+(endPose[i]-original[i])*blink
 }
}
function ear(g,s,small){
 const start=g.positions.length;
 const form=[[1.336,.046,1.149],[1.436,.218,1.237],[1.542,.348,1.176],
  [1.759,.498,1.052],[2.026,.597,.994],[2.197,.541,1.023],
  [2.276,.306,1.14],[2.242,.021,1.236]];
 const scale=small?1.202:1.129;
 const pins=[];
 for(const rev of [false,true])g.patch(9,16,(u,v)=>{
  const [y,w,z]=station(form,v);
  const R=(w+.015*sin(T*3*v)*sin(PI*v))*scale;
  const off=R*u,base=.299+.111*sin(v*PI);
  const x=s*(base+off),Y=y+(.022*sin(T*u-.62)-.092*(1-u))*sin(PI*v);
  const bulge=.175*sin(PI*u)*sin(PI*v)-.132*u*v;
  const Z=z+.105*(1-u)+bulge-(rev?.093:0)*sin(PI*u)*sin(PI*v);
  const f=clip(.38+v*.471-.211*s-.224*cos(PI*u));
  const flesh=mix(soft,back,clip(f+.067*sin(4.7*u)-.247*ease(.717,.99,u)));
  const c=mix(flesh,bounce,rev?.027:(.16+.316*v)*(1-ease(.541,1,u))*ease(.011,.42,u));
  pins.push(off);
  return [x,Y,Z,tint(c,.77+.321*v-.081*rev+.258*ease(.906,1,u)+.086*sin(12.33*v+u)*u)]
 });
 const rest=g.positions.slice(start);
 return (p,t,puff)=>{
  const a=t*(small?1.823:1.223)+s*.216;
  const wave=sin(a)+.322*sin(3.076*a-.443);
  const fan=-.006+.291*wave+.237*cos(a*.217)+.264*(puff?.flap||0);
  for(let j=0;j<pins.length;j++){
   const i=j*3,b=fan*(.869+.332*(2.08-rest[i+1]));
   const d=pins[j];
   p[start+i]=rest[i]+s*d*(cos(b)-1);
   p[start+i+1]=rest[i+1]+.035*d*wave;
   p[start+i+2]=rest[i+2]+d*sin(b)
  }
 }
}
function tail(g,small){
 const start=g.positions.length;
 const line=u=>[0,1.762-1.186*u,-1.366-.242*(1-exp(-6*u))-.077*sin(PI*u)];
 let p=line(0);
 for(let i=1;i<=12;i++){
  const t=i/12,q=line(t);
  g.tube(p,q,.038-.019*(t-1/12),.038-.019*t,soft,7);
  p=q
 }
 g.ball(...line(1),.053,.139,.06,ink);
 const q=g.positions.slice(start);
 return (buf,t)=>{
  const a=t*(small?2.233:1.857);
  for(let k=0;k<q.length;k+=3){
   const u=clip((1.762-q[k+1])/1.186);
   const bend=sin(a-1.343*u);
   buf[start+k]=q[k]+u*u*.361*bend;
   buf[start+k+1]=q[k+1]+.071*u*u*bend*bend;
   buf[start+k+2]=q[k+2]
  }
 }
}

// The cool core and warm leaf light belong to the elephant, not a
// full-screen colour grade. They move with the ears and the calf.
function dapple(g,small){
 const p=g.positions,c=g.colors;
 for(let i=0,k=0;i<p.length;i+=3,k+=4){
  const x=p[i],y=p[i+1],z=p[i+2];
  const pelt=ease(.16,.348,c[k+2]);
  const cheek=clip((z-.26)*.751)*(1-ease(2.092,2.37,y));
  const ray=.49*cos(5.31*y+1.56*z+.61*x)+.322*sin(4.029*x-5.913*z+1.82*y);
  // Broken sunlight in the canopy. Two broad connected notes of
  // warmth on the crown and shoulder, a cooler bounce from the river.
  const leaf=clip(.485+.494*cos(3.641*z+4.04*y+2.372*x+.912*ray));
  const hue=ease(1.615,2.49,y+.252*x+.403*ray)*(.49+.282*ray+.255*leaf)*pelt;
  const contact=pelt*(.103*ease(.133,.007,y)+.083*(1-ease(.77,1.12,y)));
  c[k]*=1-contact;c[k+1]*=1-contact;c[k+2]*=1-contact*.771;
  const fill=.112*ease(1.081,.14,y)*pelt;
  const w=(small?.036:0)+.048*cheek;
  c[k]=clip(c[k]+.276*hue+.247*fill+.54*w*pelt);
  c[k+1]=clip(c[k+1]+.207*hue+.561*fill+.103*w*pelt);
  c[k+2]=clip(c[k+2]+.102*hue+.463*fill+.045*w*pelt)
 }
}
function calfBody(p,k){
 for(let i=k;i<p.length;i+=3){
  const z=p[i+2],y=p[i+1];
  if(z<.43)p[i+2]=.43+(z-.43)*.819;
  if(z<1.078){
   const inside=ease(1.078,.706,z);
   p[i]+=p[i]*.056*inside*ease(.154,1.238,y);
   p[i+1]-=.103*inside*ease(.21,1.683,y)
  }
 }
}

const stepTime=10.767;
function calfStep(t){
 const a=t%stepTime;
 const reach=ease(.841,1.963,a)-ease(3.144,4.361,a);
 const lift=sin(PI*reach);
 return [reach*.074,lift*.181,reach*.527]
}
function foreleg(g,small){
 const mark=g.positions.length,foot=leg(g,1,true,small);
 const rest=g.positions.slice(mark);
 const run=(buf,t)=>{
  const p=calfStep(t);
  for(let i=0;i<rest.length;i+=3){
   const x=rest[i],y=rest[i+1],z=rest[i+2];
   const w=1-ease(.319,1.392,y),k=sin(PI*w);
   buf[mark+i]=x+p[0]*w;
   buf[mark+i+1]=y+w*p[1]+.047*k*p[2];
   buf[mark+i+2]=z+p[2]*w+.127*k*p[1]
  }
 };
 return {run,foot}
}
function herd(g,small=false){
 hide(g,small);
 if(small)calfBody(g.positions,0);
 const endRibs=g.positions.length,ribs=new Float32Array(g.positions);
 const breathe=new Float32Array(endRibs);
 for(let i=0;i<endRibs;i+=3){
  const x=ribs[i],y=ribs[i+1],z=ribs[i+2];
  const w=ease(.767,1.434,y)*ease(-1.338,-.716,z)*ease(.94,.198,z);
  breathe[i]=.022*x*w;breathe[i+1]=.018*(y-1.296)*w;breathe[i+2]=.007*w*(z+.14);
 }
 face(g,small);
 const changes=[],trunk=nose(g,small);
 const ears=[],eyes=[];
 let calf;
 for(const s of [-1,1]){
  ears.push(ear(g,s,small)); eyes.push(eye(g,s,small));
  const mark=g.positions.length;
  leg(g,s,false,small);
  if(small)calfBody(g.positions,mark);
  if(small&&s===1)calf=foreleg(g,small);
  else leg(g,s,true,small)
 }
 const tailStart=g.positions.length;
 changes.push(...ears,...eyes,tail(g,small));
 if(calf)changes.push(calf.run);
 const run=(buf,t,ending=0)=>{
  const puff=small&&ending>.013&&ending<.227?breath(ending):null;
  const a=t*(small?2.471:1.569),swell=.691*sin(a)+.234*sin(2*a-.68)+.084*cos(1.716*a);
  for(let i=0;i<endRibs;i++)buf[i]=ribs[i]+breathe[i]*swell;
  trunk.run(buf,t,undefined,puff);
  for(const f of changes)f(buf,t,puff);
  if(small)calfBody(buf,tailStart);
  return trunk.path
 };
 dapple(g,small);run(g.positions,0);
 return {run,small,trunk,calf,ear:ears}
}

W.coveElephant=Object.freeze({herd,breath,lead,tip,calfStep,stepTime,chain,radius,point,cycle,water});
})(window.WindSpace);
