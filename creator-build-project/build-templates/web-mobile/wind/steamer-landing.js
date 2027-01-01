/* A stationary landing, independent of the steamer's roll. Only the
 * gangway toe and the bights bridge those two frames. Metres, +Z shoreward.
 * Call after s.steamer = W.makeLakeSteamer(o). See sample(t) for poses. */
(function(W){
'use strict';
const {PI,sin,cos,hypot,max,min,atan2,abs,floor,exp}=Math,T=2*PI,D=180/PI;
const {mix,tint,smooth,clip}=W;
const lerp=(a,b,t)=>a+(b-a)*t,ease=(a,b,t)=>smooth((t-a)/(b-a)),both=[-1,1];
const X=4.524,wing=-9.367,water=-1.25;
const courses=[-5.115,-4.785,-4.288,-3.745,-3.28,-2.722,-2.311,-1.75,-1.257,-.69,-.264,
 .284,.728,1.264,1.748,2.286,2.718,3.294,3.746,4.209,4.74,5.252];
const last=courses.length-1;
const rope=0xedce96,oak=0x945431,heart=0xb47342,honey=0xefba75,cream=0xfff0ca;
const tar=0x51443b,green=0x275553,mint=0x538e7b,brass=0xd9994d,metal=0x476463;
const rod=(g,a,b,r,c,n=8)=>g.tube(a,b,r,r,c,n);
const mix3=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
function seam(z){
 let k=0;
 for(let j=1;j<courses.length;j++)if(abs(courses[j]-z)<abs(courses[k]-z))k=j;
 return courses[k]
}
function pad(g,x,z,r,y=.005,a=.26){
 g.fade(x,y,z,r*1.09,r*.87,0x743f2b,a,18)
}
// Grain follows the plank length all the way from the apron to both edges.
// Only the last 17 mm turn into the joint. The tongue closes the bottom
// of the joint, including at grazing angles from the waterline.
function* boards(o,shadow){
 const {part}=o;
 const top=part('浮桥 · 蜜木实板'),arm=part('浮桥 · 接缆侧廊'),end=part('浮桥 · 收水板与端纹');
 const shift=o.shift||((a,b)=>mix(a,b,.47));
 const maple=shift(0xf2ca96,0xffd596),light=shift(0xffdfac,0xffe1a6);
 top.handwork=true;
 for(const g of [top,arm]){g.uvs=[];g.pigment='plank'}
 function plank(g,j,a,b,cols,segments){
  const u=courses[j],v=courses[j+1],k=.321+.163*cos(3.81*j)+.063*sin(j*6.24);
  const wood=mix(maple,light,k),edge=j===0||j===last-1;
  g.patch(cols,segments+4,(s,t,i,r)=>{
   const x=lerp(a,b,s);
   const z=r===0?u:r===1?u+.009:r===segments+4?v:r===segments+3?v-.008:
    lerp(u+.019,v-.018,(r-2)/segments);
   const gap=min(z-u,v-z),bevel=gap<.016;
   const tone=gap<.004?.857:bevel?(z-u<v-z?.96:1.024):1;
   const long=sin(.737*x+2.06*j),band=cos(.333*x+1.68*j+.11*sin(z*13.31));
   const shade=.951+.024*long+.019*band+.016*sin(z*53+.707*x)+.006*cos(z*88-2.1*x);
   const rim=.033*(1-smooth((X-abs(x))/.862))+(edge?.027:0);
   g.uvs.push(.128*x+.271*j,.241*z+.581*j+.004*sin(1.73*x+j));
   return [x,bevel?(gap<.004?-.013:-.003):0,z,tint(wood,(shade-rim)*tone)]
  });
  // Closed load-bearing plank below the narrow top bevel.
  const q=(u+v)*.5,l=v-u;
  end.box((a+b)*.5,-.103,q,b-a,.178,l-.002,tint(heart,.9+.09*cos(3.92*j)));
  for(const f of both){
   if(j<3&&(g===top?f<0:f>0))continue;
   const x=f<0?a:b;
   end.panel([x,-.021,u],[x,-.021,v],[x,0,v-.018],[x,0,u+.019],heart,mix(honey,wood,.72))
  }
 }
 for(let j=0;j<last;j++){
  if(j%4===0)yield;
  plank(top,j,-X,X,106,6);
  if(j<3)plank(arm,j,wing,-X,28,3)
 }
 // Plug pairs only at the real edge beams. No rivet grid under the pawns.
 for(const f of both)for(let j=0;j<last;j++){
  const x=f*(X-.115),z=lerp(courses[j],courses[j+1],.49);
  end.turned(x,0,z,[[.033,.001,heart],[.024,.003,brass],[0,.004,honey]],8)
 }
 return top
}
function framework(o){
 const g=o.part('浮桥 · 龙骨与浮筒');
 for(const x of [-4.131,-2.08,0,2.08,4.131]){
  g.box(x,-.313,.069,.251,.263,10.332,oak);
  for(const z of [-4.645,-1.541,1.662,4.811])g.box(x,-.51,z,.348,.123,.382,tar)
 }
 for(const z of [-4.645,-1.541,1.662,4.811]){
  g.box(0,-.469,z,8.987,.18,.254,heart);
  for(const f of both)g.box(4.43*f,-.469,z,.185,.19,.285,oak)
 }
 // Short pontoon sections sit below the real waterline. Curved bows and
 // broad straps remain visible from the paddle-height camera.
 for(const x of [-3.695,0,3.695]){
  const span=[[-5.003,.204,green],[-4.909,.351,mint],[-4.694,.435,green],
    [4.812,.435,green],[5.036,.351,mint],[5.134,.202,green]];
  g.patch(16,span.length-1,(u,v,i,j)=>{
   const [z,r,c]=span[j],a=T*u;
   return [x+r*cos(a),water+.19+r*.972*sin(a),z,tint(c,.853+.255*sin(a))]
  });
  for(const f of both){
   const z=f<0?-5.003:5.134;
   g.ball(x,water+.19,z,.204,.198,.071,green,12,6)
  }
  for(const z of [-4.56,-1.541,1.662,4.628]){
   g.box(x,-.602,z,.481,.122,.268,oak);
   rod(g,[x,water+.19,z-.062],[x,water+.19,z+.062],.45,metal,14)
  }
 }
 for(const z of [-4.95,-3.996])g.box(-6.895,-.331,z,4.924,.3,.217,oak);
 for(const x of [-8.838,-6.597,-4.237]){
  g.box(x,-.509,-4.412,.338,.205,1.426,heart);
  g.turned(x,water,-4.442,[[.363,-.372,green],[.448,-.189,metal],[.448,.441,mint],
   [.436,.482,green],[.392,.576,metal],[.333,.658,tar],[0,.658,tar]],14)
 }
 // Hanging laminated fenders only at the ends of the berth.
 for(const x of [-8.431,-5.127,3.841]){
  g.box(x,-.529,-5.125,.229,.992,.129,woodTint(x));
  for(const y of [-.232,-.813])g.box(x,y,-5.207,.246,.092,.059,green)
 }
 function woodTint(x){return tint(heart,.94+.062*sin(x))}
 W.brushSurface(g,'plank',.52)
}
// A damp brush trail follows the actual hand, never a preview or the next
// random match. When a bead meets a groove it divides along the plank.
function contact(o){
 const {s}=o,trail=[];
 let released=-5,crossed=-5,lane=0,at=0,lastPoint=null;
 const wet={
  stamp:0,held:false,updates:0,indent:0,bank:0,spread:0,
  clear(){
   trail.length=0;lastPoint=null;this.held=false;this.spread=0;
   crossed=released=-5;this.stamp++
  },
  press(x,z,t){
   if(!Number.isFinite(x+z+t)||max(abs(x),abs(z))>4.39)return;
   if(!this.held){trail.length=0;crossed=-5;lastPoint=null}
   const old=lastPoint;
   if(old){
    const dz=z-old.z;
    for(let j=1;j<last;j++){
     const edge=courses[j];
     if((old.z-edge)*(z-edge)<=0&&abs(dz)>.0005){
      at=lerp(old.x,x,clip((edge-old.z)/dz));lane=edge;crossed=t
     }
    }
   }
   const closest=seam(z);
   // One divide per groove. While the finger is still on the
   // plank the two beads stay attached to its wet seam. A slow
   // swipe must never miss the split or restart it every .25 s.
   if(abs(z-closest)<.086&&(crossed<0||lane!==closest)){
    at=x;lane=closest;crossed=t
   }
   const point={x,z};
   if(!old||hypot(old.x-x,old.z-z)>.036)trail.push(point);
   else trail[trail.length-1]=point;
   if(trail.length>9)trail.shift();
   lastPoint=point;this.stamp++;this.held=true
  },
  lift(t,kept){
   if(!kept||s.reduced){this.clear();return}
   if(!this.held)return;
   this.held=false;this.stamp++;released=t
  },
  changing(t){return !this.held&&trail.length>0&&t-released<.703},
  split(t){
   if(crossed<0||t<crossed||s.reduced||(!this.held&&t-released>=.462))return null;
   const age=(this.held?t:released)-crossed;
   const spread=.647*(1-exp(-max(0,age)*6.94));
   const u=this.held?spread:lerp(spread,1,ease(0,.462,t-released));
   return {x:at,z:lane,u}
  },
  write(g,p,c,t){
   p.set(g.positions);c.set(g.colors);this.spread=0;
   if(!trail.length)return false;
   const strength=this.held?1:1-ease(.028,.703,t-released);
   if(!strength){trail.length=0;lastPoint=null;return false}
   let x0=at,x1=at,z0=lane,z1=lane;
   if(crossed<0||!this.held&&t-released>.646){x0=x1=lastPoint.x;z0=z1=lastPoint.z}
   for(const q of trail){
    x0=min(x0,q.x);x1=max(x1,q.x);z0=min(z0,q.z);z1=max(z1,q.z)
   }
   // No board height change. The film recedes to the precise dry colour.
   for(let i=0,j=0;i<p.length;i+=3,j+=4){
    const x=p[i],z=p[i+2];
    if(x<x0-.59||x>x1+.59||z<z0-.456||z>z1+.456)continue;
    let d=1,age=0;
    for(let h=0;h<trail.length;h++){
     const a=trail[h],b=trail[h+1]||a,dx=b.x-a.x,dz=b.z-a.z;
     const v=clip(((x-a.x)*dx+(z-a.z)*dz)/max(.0001,dx*dx+dz*dz));
     const r=(x-a.x-dx*v)**2+(z-a.z-dz*v)**2;
     if(r<=d){d=r;age=(h+v+1)/trail.length}
    }
    const throat=1-ease(.004,.062,abs(z-lane)),wetEdge=throat*(1-ease(.19,.61,abs(x-at)))*
     (crossed<0?0:this.held?1:1-ease(.292,.64,t-released));
    const track=(1-ease(.011,.102,d))*(.43+.57*age);
    const dark=strength*max(.83*wetEdge,track);
    const gleam=strength*(1-ease(.004,.038,abs(d-.064)))*(.18+.82*age);
    if(!dark&&!gleam)continue;
    this.spread=max(this.spread,wetEdge*strength);
    c[j]=clip(c[j]*(1-.203*dark)+.029*gleam);
    c[j+1]=clip(c[j+1]*(1-.117*dark)+.093*gleam);
    c[j+2]=clip(c[j+2]*(1-.036*dark)+.151*gleam+.064*dark)
   }
   return true
  }
 };
 for(const f of both){
  const g=o.part('浮桥 · 沿板缝散开的水珠',true,(n,t)=>{
   const v=wet.split(t);
   if(!v){n.active=false;return}
   const a=v.u,r=(1-ease(.47,1,a))*(.86+.14*sin(PI*a));
   n.active=true;n.setScale(r,r,r);
   n.setPosition(v.x+f*(.073+.523*(2*a-a*a)),.018,v.z)
  });
  g.ball(0,0,0,.083,.038,.035,tint(0x79c8d2,1,.691),9,5);
  g.ball(-.016,.029,-.011,.037,.012,.009,tint(0xfffce8,1,.924),7,4);
  g.ball(f*.111,-.005,.013,.026,.019,.021,tint(0xfffbdf,1,.743),7,4)
 }
 s.prints=wet;
 return wet
}
function furniture(o,posts,lights,shadows){
 const {s}=o,g=o.part('浮桥 · 牵引栓与灯座');
 for(const [x,,z]of posts){
  pad(shadows,x,z,.481);
  g.turned(x,0,z,[[.269,0,tar],[.26,.052,green],[.204,.079,mint],
   [.143,.111,green],[.126,.313,green],[.149,.345,metal],[.184,.369,brass],
   [.184,.415,honey],[.156,.445,green],[.094,.453,mint],[0,.453,mint]],20);
  for(let j=0;j<4;j++){
   const a=PI*(.25+.5*j);
   g.ball(x+.222*cos(a),.067,z+.222*sin(a),.022,.023,.022,honey,7,4)
  }
 }
 for(let i=0;i<3;i++){
  const [x,y,z]=lights[i];
  pad(shadows,x,z,.415);
  g.turned(x,0,z,[[.181,0,tar],[.185,.031,oak],[.166,.077,brass],[.136,.097,honey],
   [.132,.368,heart],[.13,.486,oak],[.139,.508,metal],[.167,.543,green],
   [.171,.583,mint],[.119,.604,brass],[.124,.634,brass],[.114,.663,0x7ea69c],
   [.114,.86,0x8bad9b],[.13,.897,green],[.206,.901,green],[.206,.921,brass],
   [.157,.952,mint],[.047,1.034,green],[.027,1.071,brass],[0,1.082,honey]],16);
  for(let j=0;j<4;j++){
   const a=(.125+j*.5)*PI,v=x+.142*cos(a),w=z+.142*sin(a);
   rod(g,[v,.593,w],[v,.906,w],.012,green,6)
  }
  let lit=-1;
  const lamp=o.part('浮桥 · 第'+(i+1)+'盏航灯',false,(n,t)=>{
   const on=(s.lamps||0)>i;
   n.active=on;
   if(!on){lit=-1;return}
   if(lit<0||t<lit)lit=t;
   const a=s.reduced?1:ease(0,.271,t-lit);
   n.setPosition(x,y,z);n.setScale(1,.033+.967*a,1)
  });
  lamp.turned(0,0,0,[[.119,-.124,0xffa14e],[.131,-.084,0xffd063],
   [.133,.012,0xfff2aa],[.129,.087,0xffffcf],[.12,.119,0xffdf69]],17);
  const bloom=o.part('浮桥 · 岸灯暖光',true,(n,t)=>{
   n.active=(s.lamps||0)>i;
   if(!n.active)return;
   const a=s.reduced?1:ease(.021,.35,t-lit);
   n.setPosition(x,0,z);n.setScale(.4+.6*a,1,.4+.6*a)
  });
  bloom.ball(0,y,0,.243,.257,.245,tint(0xffdb74,1,.127),10,6);
  bloom.fade(0,.009,0,.797,.669,0xffde79,.302,18)
 }
}
// The boat uses R_x(roll) R_z(pitch). Transform only attachment points.
// A stationary board cell is never parented to this frame.
function transform(f,p){
 const u=cos(f.pitch),v=sin(f.pitch),c=cos(f.roll),s=sin(f.roll);
 const x=p[0]*u-p[1]*v,y=p[0]*v+p[1]*u;
 return [f.x+x,f.y+y*c-p[2]*s,f.z+y*s+p[2]*c]
}
function angle(a,b){
 const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];
 return {pitch:atan2(y,hypot(x,z)),yaw:atan2(-x,-z),length:hypot(x,y,z)}
}
function applied(n,p,j,l=1,thick=1){
 n.setPosition(...p);
 n.setRotationFromEuler(j.pitch*D,j.yaw*D,0);
 n.setScale(1,thick,j.length/l)
}
// A section hanging along -Z, turned by pitch around X and then yaw around Y.
function local(a,j,x,y,u){
 const w=-j.length*u,c=cos(j.pitch),s=sin(j.pitch),z=y*s+w*c;
 return [a[0]+x*cos(j.yaw)+z*sin(j.yaw),a[1]+y*c-w*s,
  a[2]-x*sin(j.yaw)+z*cos(j.yaw)]
}
function motion(o,berth){
 const {s}=o,{hinge,posts}=berth;
 const boat=s.steamer||{gate:[3.68,1.25,1.47],moor:[[5.58,1.52,.92],[-5.73,1.52,1.23]]};
 const landing=boat.gate.slice();landing[2]-=.023;
 const schedule=[[.24,.35,.452,.49],[.17,.29,.386,.43]];
 let previous=null;
 return function sample(t){
  const f=s.shipFrame(t);
  const q=clip(f.leave||0);
  if(previous&&previous.leave===q&&previous.frame.x===f.x&&previous.frame.y===f.y&&
    previous.frame.z===f.z&&previous.frame.roll===f.roll&&previous.frame.pitch===f.pitch)return previous;
  const toe=transform(f,landing);
  const rise=ease(.006,.22,q);
  const ramp=angle(hinge,toe);
  ramp.pitch=lerp(ramp.pitch,77*PI/180,rise);
  ramp.yaw*=1-rise;ramp.length=lerp(ramp.length,1.976,rise);
  ramp.tip=local(hinge,ramp,0,0,1);
  const lines=posts.map((post,i)=>{
   const m=boat.moor[i],[a,b,c,d]=schedule[i],bit=transform(f,m);
   const up=ease(a,b,q),pull=ease(b,c,q),settle=ease(c,d,q);
   const eye=mix3(post,bit,pull);
   // The loop clears the brass head before any horizontal pull. Keep the
   // opening wide until the loop is below the ship's own flared cap.
   eye[1]+=(1-pull)*.419*up+pull*.271*(1-settle)+.115*sin(PI*pull);
   const radius=.222-.061*pull-.056*ease(.47,1,settle);
   const sign=i?-1:1;
   const from=transform(f,[m[0]+sign*.061,m[1]-.006,m[2]+.064]);
   const to=[eye[0]+radius*sign*.689,eye[1],eye[2]+radius*.725];
   const joint=angle(from,to);
   return {bit,eye,up,pull,settle,radius,from,to,joint,reeled:q>=d}
  });
  previous={frame:{x:f.x,y:f.y,z:f.z,roll:f.roll,pitch:f.pitch},leave:q,
   gate:transform(f,boat.gate),toe,rise,ramp,tip:ramp.tip,lines,clear:q>=.49};
  return previous
 }
}
function mooring(o,berth){
 const {sample}=berth;
 for(let i=0;i<2;i++){
  const name=i?'艉':'艏';
  const eye=o.part('浮桥 · '+name+'缆绳眼',false,(n,t)=>{
   const p=sample(t),l=p.lines[i];
   const a=l.settle*p.frame.roll/2,b=l.settle*p.frame.pitch/2;
   n.setPosition(...l.eye);
   if(n.setRotation)n.setRotation(sin(a)*cos(b),-sin(a)*sin(b),cos(a)*sin(b),cos(a)*cos(b));
   else n.setRotationFromEuler(2*a*D,0,2*b*D);
   n.setScale(l.radius,.92,l.radius)
  });
  eye.patch(30,8,(u,v)=>{
   const a=T*u,b=T*v,r=1+.123*cos(b),band=sin(a*12+b*2);
   return [r*cos(a),.027*sin(b),r*sin(a),tint(rope,.889+.143*sin(b)+.07*band)]
  });
  const line=o.part('浮桥 · '+name+'缆与八股绞线',false,(n,t)=>{
   const p=sample(t),l=p.lines[i],len=l.joint.length;
   n.active=!l.reeled&&len>.036;
   if(n.active)applied(n,l.from,l.joint,1,.32+.68*smooth(len/2.6))
  });
  line.patch(8,42,(u,v)=>{
   const a=T*u,r=.027+.0012*cos(4*a+21*T*v),dip=.117*4*v*(1-v);
   const c=v<.057||v>.92?heart:rope;
   return [r*cos(a),r*sin(a)-dip,-v,tint(c,.894+.153*sin(a)+.086*cos(2*a+19*T*v))]
  })
 }
}
function gangway(o,berth,shadow){
 const {sample,hinge}=berth,[x,y,z]=hinge;
 const sockets=o.part('浮桥 · 绞轴与支座');
 const ramp=o.part('浮桥 · 登船梯与扶手',false,(n,t)=>applied(n,hinge,sample(t).ramp,2));
 // The bronze tongue ends on the actual deck sill. The deep stringers
 // stop shy of both landings so the toe can rise without cutting the deck.
 for(let j=0;j<10;j++){
  const v=-.101-j*.189;
  ramp.box(0,.003,v,1.161,.074,.184,tint(honey,.9+.079*sin(4.12*j)))
 }
 // The shore hinge is horizontal but the sill rolls with the vessel. A
 // separate articulated lip beds its whole leading edge on that sloping
 // sill. As the gangway rises the lip nests back against the stringers.
 const lip=o.part('浮桥 · 门槛浮动压板',false,(n,t)=>{
  const {frame:f,ramp:j,rise}=sample(t);
  const a=sin(f.pitch),b=atan2(-a*sin(f.roll),cos(f.pitch));
  const yaw=lerp(b,j.yaw,rise),bank=(1-rise)*Math.asin(a*cos(f.roll));
  n.setPosition(...j.tip);n.setRotationFromEuler(j.pitch*D,yaw*D,bank*D)
 });
 const section=[[0,0,brass],[.014,.001,honey],[.021,.015,cream],
  [.062,.133,honey],[.057,.162,honey],[.037,.162,brass],[.028,.092,oak]];
 const foot=(f,j)=>[.573*f,section[j][0],section[j][1]];
 for(let j=0;j<section.length;j++){
  const k=(j+1)%section.length;
  lip.panel(foot(-1,j),foot(1,j),foot(1,k),foot(-1,k),section[j][2],section[k][2])
 }
 for(const f of both){
  const v=lip.v(.573*f,.031,.068,brass);
  for(let j=0;j<section.length;j++){
   const a=lip.v(...foot(f,j),brass);
   lip.v(...foot(f,(j+1)%section.length),brass);
   lip.indices.push(v,a,a+1)
  }
 }
 for(const f of both){
  const w=f*.583;
  ramp.box(w,-.049,-.992,.071,.116,1.746,green);
  ramp.box(w,.052,-.982,.057,.037,1.844,cream);
  for(const u of [-.166,-.94,-1.762]){
   rod(ramp,[w,.025,u],[w,.618,u],.023,green,8);
   ramp.turned(w,0,u,[[.045,.031,green],[.041,.098,mint],[.026,.115,brass]],9)
  }
  rod(ramp,[w,.329,-.166],[w,.329,-1.762],.011,metal,6);
  rod(ramp,[w,.618,-.166],[w,.618,-1.762],.035,honey,10);
  for(const u of [-.166,-1.762])ramp.ball(w,.619,u,.038,.037,.038,brass,8,5);
  const axis=x+f*.685;
  pad(shadow,axis,z+.151,.256);
  sockets.box(axis,-.15,z+.064,.153,.383,.281,green);
  sockets.box(axis,-.233,z-.068,.182,.374,.172,metal);
  rod(sockets,[x+f*.543,y,z],[x+f*.788,y,z],.071,green,12);
  sockets.ball(x+f*.784,y,z,.024,.056,.056,brass,10,5);
  const foot=[axis,-.336,z-.154];
  sockets.ball(...foot,.078,.079,.079,brass,10,5);
  rod(ramp,[f*.548,-.067,-.817],[f*.705,-.067,-.817],.037,metal,8);
  ramp.ball(f*.685,-.067,-.817,.052,.052,.052,honey,9,5);
  const pin=o.part('浮桥 · 客梯升降顶杆',false,(n,t)=>{
   const end=local(hinge,sample(t).ramp,.685*f,-.067,.817/2);
   applied(n,foot,angle(foot,end))
  });
  rod(pin,[0,0,0],[0,0,-1],.026,metal,10);
  rod(pin,[0,0,-.041],[0,0,-.577],.046,green,12);
  rod(pin,[0,0,-.532],[0,0,-.587],.052,brass,12)
 }
}
W.steamerLanding=o=>W.finishScenery(W.pierAtLake(o));
W.pierAtLake=function*(o){
 const berth={
  cells:Array.from({length:49},(_,i)=>[i%7-3,0,floor(i/7)-3]),
  hinge:[1.30,.044,-5.10],
  posts:[[4.07,.228,-4.68],[-8.86,.228,-4.68]],
  lights:[[-4.17,.76,-4.31],[-.31,.76,-4.38],[3.07,.76,-4.31]],
  water,seam,edges:courses.slice()
 };
 const shadow=o.part('浮桥 · 贴地软影',true);
 berth.deck=yield* boards(o,shadow);yield;
 framework(o);
 berth.contact=contact(o);berth.sample=motion(o,berth);
 furniture(o,berth.posts,berth.lights,shadow);yield;
 gangway(o,berth,shadow);mooring(o,berth);
 return berth
};
})(window.WindSpace);
