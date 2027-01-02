/* Dawn dispatch. The flour on the pastry slab and the willow splits
 * under the flowers are continuous geometry, including between rows.
 * A press on either table affects just one short strip of its surface. */
(function(W){
'use strict';
const {abs,sin,cos,floor,PI,hypot,min,max,sqrt,exp}=Math,T=2*PI;
const {mix,tint,random,clip,smooth,Shape}=W;
const ease=(a,b,x)=>smooth((x-a)/(b-a));
function morning(stage,pastry,daylight){
 const k=clip((stage?.ordinal|0)-1,0,4);
 const sun=(daylight||(pastry?[.039,.231,.437,.711,.917]:[.185,.395,.61,.84,1]))[k];
 const shift=(a,b)=>mix(a,b,sun);
 const list=[],part=(name,transparent=false,animate=null)=>{
  const g=new Shape;g.name=name;g.transparent=transparent;
  if(animate)g.animate=animate;list.push(g);return g
 };
 const s={pastry,bouquet:!pastry,k,sun,reduced:false};
 return {s,k,part,list,sun,shift,
  beam:shift(0x8e5743,0xa65c36),core:shift(0x58383b,0x703e2d),wood:shift(0xdaa16e,0xf2b667),
  cool:shift(0x477778,0x3d8279),teal:shift(0x83b8ae,0x8cc5ab),
  chalk:shift(0xe4cdac,0xffe5bc),flax:shift(0xefdfc4,0xffefd0),
  sea:shift(0x6a9dac,0x45aec1),mist:shift(0xe9cdbc,0xd9ebe2),haze:shift(0xd7c6bd,0xaad3d2),
  shade:shift(0x4a3c4c,0x523d38),leaf:shift(0x467766,0x4f8055),light:shift(0x98ac71,0xb9c870)}
}
function value(x,z){
 const a=floor(x),b=floor(z),u=smooth(x-a),v=smooth(z-b);
 const f=(i,j)=>W.noise((a+i)*3.457+55,(b+j)*2.219+31);
 return ((1-u)*f(0,0)+u*f(1,0))*(1-v)+((1-u)*f(0,1)+u*f(1,1))*v
}
function mount(g,src,x,y,z,w,a=0,h=w,d=w){
 const k=g.positions.length/3,p=src.positions,r=cos(a),s=sin(a);
 for(let i=0;i<p.length;i+=3)g.positions.push(x+w*p[i]*r+d*p[i+2]*s,y+h*p[i+1],z+d*p[i+2]*r-w*p[i]*s);
 for(const c of src.colors)g.colors.push(c);
 for(const v of src.indices)g.indices.push(k+v)
}
// Seat contact runs at the exact same clock rate as the level.
// The grain array is the darker timber directly under this flour, or
// the sign of a bent strip at each crossing of the wicker surface.
function slide(s){
 const path=Array.from({length:11},()=>({x:0,z:0})),N=path.length;
 let head=0,n=0,lift=-5;
 const flour=s.pastry;
 const memory={path,stamp:0,held:false,updates:0,indent:0,bank:0,grain:[],
  clear(){
   this.held=false;head=n=0;lift=-5;this.stamp++
  },
  press(x,z,t){
   if(!Number.isFinite(x+z+t)||max(abs(x),abs(z))>4.37)return;
   if(!this.held){head=0;n=1}
   else if(hypot(path[head].x-x,path[head].z-z)>.091){
    head=(head+1)%N;n=min(n+1,N)
   }
   path[head].x=x;path[head].z=z;this.stamp++;this.held=true
  },
  lift(t,kept){
   if(!kept||s.reduced){this.clear();return}
   if(!this.held)return;
   this.held=false;this.stamp++;lift=t
  },
  changing(t){return !this.held&&n>0&&t>=lift&&t-lift<(flour?.893:.515)},
  write(g,p,c,t){
   p.set(g.positions);c.set(g.colors);this.indent=this.bank=0;
   if(!n)return false;
   const a=this.held?1:1-ease(.02,flour?.893:.515,t-lift);
   if(!a){n=0;return false}
   const tip=path[head];
   let x0=tip.x,x1=tip.x,z0=tip.z,z1=tip.z;
   for(let i=0;i<n;i++){
    const pt=path[i];x0=min(x0,pt.x);x1=max(x1,pt.x);z0=min(z0,pt.z);z1=max(z1,pt.z)
   }
   const rest=this.grain;
   for(let i=0,m=0,b=0;i<p.length;i+=3,m+=4,b+=3){
    const x=p[i],z=p[i+2];
    if(x<x0-.69||x>x1+.69||z<z0-.694||z>z1+.694)continue;
    const dx=x-tip.x,dz=z-tip.z,d=hypot(dx,dz);
    let u=d,dist=d;
    if(flour){
     for(let r=1;r<n;r++){
      const v=path[(head+N-r)%N],w=path[(head+N+1-r)%N];
      const j=v.x-w.x,l=v.z-w.z,along=clip(((x-w.x)*j+(z-w.z)*l)/max(.00001,j*j+l*l));
      const m=hypot(x-w.x-j*along,z-w.z-l*along);
      if(m<dist){dist=m;u=dist+.0035*(r+along)}
     }
    }else{
     const f=rest[b];
     u=hypot(dx*(1.02-.398*f),dz*(1.02+.398*f))
    }
    if(u>.503)continue;
    const press=flour?.708+.292*(1-ease(.046,.49,d)):.489+.511*(1-ease(.049,.349,d));
    const dust=flour?(W.noise(x,z)-.5)*1.7:0;
    const depth=(1-ease(.071,.262+.022*dust,u))*press;
    const rim=1-ease(.006,.111,abs(u-(flour?.309+.024*dust:.341)));
    const amount=a*(s.reduced?0:1)*((flour?.021:.017)*rim-depth*(flour?.053:.064));
    this.bank=max(this.bank,amount);this.indent=max(this.indent,-amount);p[i+1]+=amount;
    if(flour){
     // Warm wood is disturbed along the route. The strongest pressure
     // stays immediately below the piece, including colour-only motion.
     const scrub=a*ease(.02,.978,depth)*(.67+.33*(1-ease(.026,.245,d)));
     for(let j=0;j<3;j++){
      const f=c[m+j];
      c[m+j]=clip(f+(rest[b+j]-f)*scrub+a*rim*(.08+.18*(1-f))*(1+.46*dx))
     }
    }else{
     // Vary the normal along the split without sliding its anchor.
     const brightness=1+a*(.091*rim-.18*depth-.39*depth*dz+.23*rim*dx);
     for(let j=0;j<3;j++)c[m+j]=clip(c[m+j]*brightness)
    }
   }
   return true
  }
 };
 return memory
}
// Rounded corners are part of the solid wood. The pale bands at the
// curved end are exposed end-grain, never a frame round the play area.
function slab(g,x,y,z,w,h,d,r,mid,top,foot,bevel=.051,n=5){
 const f=min(bevel,r*.78,h*.42),A=w*.5,B=d*.5;
 const profile=[[f,0,foot],[.18*f,.38*f,tint(mid,.74)],[0,f,mid],
  [0,h-f,mid],[.25*f,h-.279*f,tint(top,.952)],[f,h,top]];
 g.patch((n+1)*4,profile.length+1,(u,v,i,j)=>{
  if(j===0||j>profile.length)return [x,y+(j?h:0),z,j?top:foot];
  const [inset,dy,c]=profile[j-1];
  const m=floor(i/(n+1))%4,t=(m+i%(n+1)/n)*PI/2;
  const tx=[1,-1,-1,1][m],tz=m<2?1:-1;
  const light=.897-.193*cos(t)-.065*sin(t);
  return [x+tx*(A-r)+(r-inset)*cos(t),y+dy,z+tz*(B-r)+(r-inset)*sin(t),
   j===profile.length?top:tint(c,light)]
 })
}
function bench(o){
 const {s,part,shift,beam,core,wood,shade,flax}=o;
 const pastry=s.pastry;
 const wheat=shift(0xe5cbaa,0xffe5be),honey=shift(0xc48955,0xd99250),oak=shift(0x9c6141,0xaf6e45);
 const g=part(pastry?'枫木面案 · 轻粉':'柳编花席 · 压纹');
 g.handwork=true;g.uvs=[];g.pigment=pastry?'felt':'plank';g.onDeck=!pastry;
 const brush=s.prints=slide(s),hist=brush.grain;
 // The coordinates are independent of camera tilt. Reserve 0.66 units
 // outside every end row so a drag beyond a pawn still moves the surface.
 const width=pastry?4.109:4.041,depth=pastry?5.31:4.348,corner=.38;
 const rows=pastry?146:150,cols=pastry?114:142;
 g.patch(cols,rows,(u,v)=>{
  const z=depth*(2*v-1),shave=max(0,abs(z)-depth+corner);
  const x=(2*u-1)*(width-corner+sqrt(max(0,corner*corner-shave*shave)));
  const d=abs(z)>depth-corner?min(depth-abs(z),width-abs(x)):width-abs(x);
  const pool=value(.55*x+141,.693*z),t=exp(-.36*((x+1.633)**2+(z+1.29)**2));
  const off=ease(3.16,4.13,abs(x)),sun=1+.057*t-.034*off+.026*sin(x*.73-.92*z)-.157*ease(.147,0,d);
  const c=value(.52*x+59,4.86*z),v2=value(x*2.07+.61,z*15.12),fine=W.noise(x*.638,z*.4531);
  let color,h=0;
  if(pastry){
   const thread=.51*c+.26*v2+.122*sin(3.3*c+z*43)+.112*fine;
   const grain=tint(mix(oak,honey,.317+.396*thread),sun*(1+.037*cos(8*z-.26*x)));
   const dust=min(1,clip(.711+.523*(pool-.43)+.286*(v2-.5)+.179*(fine-.5)));
   const edge=smooth((4.488-.194*c+.11*sin(4*z)+.062*cos(13*z)-abs(x))/.877)*
    smooth((4.681+.347*pool+.374*sin(x*2.1)-abs(z))/.912);
   const level=.186+.76*edge*(.27+.73*dust);
   const sift=tint(mix(wheat,flax,.439+.267*pool),sun*(.968+.056*fine));
   color=mix(grain,sift,level);
   h=-.034*ease(3.57,3.998,max(abs(x),abs(z)));
   hist.push(grain[0],grain[1],grain[2])
  }else{
   // Alternate over and under with the light confined to the crest
   // of a real split. Desynchronise the weave from the 7 x 7 lattice.
   const j=(x+.017*sin(1.81*z+.96))*3.669+.614,l=(z+.009*cos(.879*x))*3.553+.243;
   const m=cos(PI*l)*cos(PI*j),f=cos(T*j),q=cos(T*l);
   const wx=(1+f)*.5,wz=(1+q)*.5;
   const axis=smooth(.5+.59*(wx-wz)+.854*m);
   const face=axis*wx+(1-axis)*wz;
   const j0=axis*W.noise(floor(j+.5),2)+(1-axis)*W.noise(floor(l+.5),121);
   const edge=ease(.48,.027,d);
   h=.006*(face-1)-.009*edge;
   color=tint(mix(wood,wheat,.206+.313*j0+.184*c),sun*(.863+.123*face+.039*sin(T*l)*m-.114*edge+.026*fine));
   hist.push(2*axis-1,face,j0)
  }
  g.uvs.push(x*.139+z*.04,z*.204+.05*x);
  return [x,h,z,color]
 });
 brush.grain=new Float32Array(hist);
 const frame=part(pastry?'案边与斗榫':'车板 · 榫与横木');
 frame.onDeck=!pastry;
 slab(frame,0,-.447,0,2*width+.052,.362,2*depth+.046,.392,beam,honey,core,.058);
 const lip=pastry?-.191:-.112;
 const side=part(pastry?'枫木侧纹':'柳条收口');side.onDeck=!pastry;
 side.patch(52,5,(u,v,i,j)=>{
  const n=floor(i/13)%4,t=(n+(i%13)/12)*PI/2;
  const r=corner+[-.069,0,.034,.024,.004,-.088][j];
  const light=.973-.112*sin(t)-.15*cos(t);
  return [(n===0||n===3?1:-1)*(width-corner)+r*cos(t),
   [lip-.053,lip,-.087,-.034,pastry?-.023:-.005,pastry?-.041:-.026][j],
   (n<2?1:-1)*(depth-corner)+r*sin(t),tint([core,oak,beam,wood,honey,oak][j],light)]
 });
 const underside=part('承重横木');underside.onDeck=!pastry;
 for(const sign of [-1,1]){
  underside.box(sign*3.273,-.603,0,.42,.438,depth*2-.252,core);
  underside.box(0,-.788,sign*(depth-.614),7.588,.276,.416,beam);
  if(!pastry)continue;
  for(const sx of [-1,1]){
   const x=sx*3.22,z=sign*(depth-.64);
   frame.turned(x,-3.162,z,[[.23,0,core],[.244,.105,wood],[.198,.197,beam],[.29,1.754,beam],
    [.332,1.826,wood],[.293,1.929,core],[.302,2.729,beam]],10)
  }
 }
 W.brushSurface(frame,'plank',.711);
 return g
}
// Both baskets travel on deck. The front rim covers the foot
// of its contents, with the back of each handle clear of the crown.
function basket(g,x,y,z,R,cane,trim,high,bow=true){
 const t=new Shape;
 t.turned(0,0,0,[[0,0,trim],[.644,0,trim,.451],[.832,.158,cane,.574],
  [.903,.371,cane,.621],[.972,.607,cane,.69],[.967,.67,high,.699],
  [.905,.694,high,.651],[.806,.641,cane,.581],[.573,.152,trim,.393],[0,.134,trim]],22);
 for(let j=0;j<3;j++)t.turned(0,0,0,[
  [.856+.058*j,.163+.166*j,trim,.58+.054*j],[.877+.058*j,.195+.166*j,high,.597+.054*j],
  [.862+.058*j,.23+.166*j,cane,.587+.054*j]],24);
 for(let j=0;j<13;j++){
  const a=(j+.19)*T/13;
  t.tube([.751*cos(a),.129,.52*sin(a)],[.957*cos(a),.615,.692*sin(a)],.021,.022,high,5)
 }
 if(bow)t.patch(23,6,(u,v)=>{
  const a=PI*u,r=.863+.062*cos(v*T);
  return [cos(a)*r,.574+sin(a)*r,-.062+.064*sin(v*T),tint(cane,.96+.14*sin(v*T)-.136*cos(a))]
 });
 mount(g,t,x,y,z,R)
}
function bread(g,x,y,z,w,h,d,c,brown,cut,twist=0,seed=0){
 const t=new Shape;
 t.patch(25,16,(u,v)=>{
  const a=u*T,lat=(v-.5)*PI,sy=sin(lat),cs=cos(lat),a0=cs*cos(a),b=cs*sin(a);
  let chip=0;
  if(sy>.07){
   const dist=abs((a0-.27*b+1.83)*2.09-floor((a0-.27*b+1.83)*2.09)-.5);
   chip=(1-ease(.041,.177,dist))*ease(.27,.763,sy)
  }
  const face=clip(.426+.55*sy-.27*a0-.27*b);
  const crust=mix(mix(brown,c,face),cut,.16*ease(.58,1,face)+.73*chip);
  return [a0,.773+max(-.773,sy)-.091*chip,b,tint(crust,.98+.032*W.noise(a0+seed,b))]
 });
 mount(g,t,x,y,z,w,twist,h,d)
}
// One model follows the order, from the counter through the louvres
// and onto the wagon. The bakehouse can still fill the liner separately.
function wicket(g,loaves=true,liner=true){
 if(liner){
  basket(g,0,0,0,1,0xc27739,0x844828,0xf4ba72);
  // Blue linen collar. A folded five-petal knot is visible from either
  // side of the pass. It belongs to the basket, not the camera.
  g.turned(0,0,0,[[.943,.377,0x285f62,.667],[.973,.421,0x64a7a3,.686],
   [.983,.526,0x549694,.699],[.949,.539,0x357373,.674]],26);
  for(const f of [-1,1]){
   const x=.177*f,y=.453,z=.683*f;
   for(const i of [-1,1]){
    const q=x+.156*i;
    g.panel([x,y,z],[q-.061,y-.189,z+f*.026],[q+.027*i,y-.251,z+f*.02],[x+.043*i,y,z+f*.023],0x308b91,0x7dc8bf)
   }
   for(let j=0;j<5;j++){
    const a=T*j/5+.27;
    g.ball(x+.114*cos(a),y+.114*sin(a),z+f*.031,.096,.092,.066,0x94d6e6,9,5)
   }
   g.ball(x,y,z+f*.081,.093,.086,.064,0xffbf38,10,6)
  }
  g.tube([-.106,1.436,-.061],[.106,1.436,-.061],.082,.082,0x347875,12);
 }
 if(loaves)for(let j=-1;j<=1;j++){
  // Mini bâtards, sitting inside the oval liner. Score the shoulder
  // in the dough itself. The cuts lie above the rim, not on its face.
  const seed=j*.936,H=j===0?1.152:j<0?1.063:1.028;
  const tilt=j*.126-.058;
  const surface=(a,v)=>{
   const x=sin(a),z=cos(a);
   const side=abs(j),powder=.041*cos(4*a+.38*seed)*sin(PI*v);
   const r=(1+powder)*Math.pow(max(0,sin(PI*v)),.312);
   const h=.309+(H-.309)*v;
   const forward=max(0,z),m=max(0,-z);
   const angle=abs(z);
   const delta=min(...[.486,.65,.805].map(u=>abs(v-u-.083*x+.013*cos(seed))));
   const laceration=(1-ease(.017,.047,delta))*ease(.383,.857,angle);
   const depth=1-.152*laceration;
   const crust=clip(.18+.734*v+.13*cos(2*a)-.16*x+.207*cos(a)-.094*side);
   const color=mix(mix(0x984321,0xffb958,crust),0xffefa4,.893*laceration);
   return [.441*j+(h-.631)*tilt+(.232-side*.037)*r*x*depth,
    h+.011*cos(seed)*v+.018*r*x, .04+j*.013+.041*v+.334*r*z*depth,
    tint(color,1-.09*side+.037*sin(a*3+v*7)+.136*Math.pow(forward,7)*v+.115*m*v)]
  };
  g.patch(34,40,(u,v)=>surface(u*T,v))
 }
}
function flower(g,x,y,z,w,hue,core,turn=0,a=.49,petals=6){
 for(let i=0;i<petals;i++){
  const u=T*i/petals+turn;
  g.patch(6,4,(k,b)=>{
   const r=.523+.507*sin(b*PI)*cos(T*k),q=.34*sin(b*PI)*sin(T*k);
   const dx=cos(u)*r-sin(u)*q,dz=cos(u)*q+sin(u)*r;
   const dy=.162*(2*b-1)+.296*r*r;
   return [x+w*dx,y+w*(dy*cos(a)-dz*sin(a)),z+w*(dz*cos(a)+dy*sin(a)),tint(hue,.84+.174*b+.046*r-.03*dx)]
  })
 }
 g.ball(x,y+.198*w,z+.17*w,.367*w,.31*w,.32*w,core,9,5)
}
function spray(g,x,y,z,w,angle,rise,hue,flare=0){
 const a=cos(angle),b=sin(angle);
 g.patch(6,4,(u,v)=>{
  const f=sin(PI*(.057+.914*u)),h=f*(v-.5)*.566;
  return [x+w*(a*u-b*h),y+w*(rise*u+f*.112+h*flare-.094*f*abs(v-.5)),z+w*(u*b+a*h),
   tint(hue,.742+u*.247+.133*sin(PI*v)-b*.077)]
 })
}
function pulse(o,target,second=null){
 const {s,k}=o;
 W.driveDesk(s,target,s.pastry?.76:.93,s.pastry?2.49:2.27,second);
 s.reset=(v,t)=>{
  s.prints.clear();s.exitAt=-1;s.hitCount=0;s.spin=0;s.angle=0;s.flash=-11;
  s.held=false;s.released=-10;s.ticked=t;s.lastWhirl=t;
  s.delivered=s.clean=s.lit=s.gathered=s.ride=s.sway=s.roll=s.loaves=0;
  s.finishX=s.liftLens=0;s.at=[-20,-20,-20];s.by=[-20,-20];s.recent=-15;
  s.goals=v?.initialGoals||{};s.peak=s.progress=s.baked=0;s.called=false
 };
 s.reset({},0);
 s.step=(t,v)=>{
  s.turnStep(t);
  const a=v?.goals,b=s.goals; if(!a)return;
  const left=key=>clip((b[key]||0)-(a[key]||0),0,b[key]||0);
  const lit=left('beacons'),served=left('deliveries');
  for(let j=s.lit;j<lit;j++)s.at[j]=t;
  for(let j=s.delivered;j<served;j++)s.by[j]=t;
  s.lit=lit;s.delivered=served;
  s.clean=left('moss')/max(1,b.moss||0);
  const first=Object.keys(b).find(k=>/^type/.test(k));
  const share=first?left(first)/max(1,b[first]):0;
  if(share>s.gathered)s.recent=t;
  s.gathered=share;
  s.progress=s.k===0?share:s.k===1?s.clean:s.k===2?s.lit/3:s.delivered/max(1,b.deliveries||0)
 };
 s.begin=t=>{
  s.exitAt=t;s.prints.clear();s.held=false;s.spin=0;
  return k===4?4340:k===3?3640:2980
 };
}
// Clear morning over the pass. Broad shadows sink toward the low
// water, with separate sunward rock faces, wooded folds and snow.
function highPass(o){
 const {shift}=o;
 const mist=shift(0xbed6d9,0xaadee1);
 const cloud=shift(0xffedce,0xfffcef),shade=shift(0xabbace,0x92cadf);
 const dark=[shift(0x506c98,0x4a6294),shift(0x445d7e,0x386288),shift(0x275067,0x245565)];
 const light=[shift(0x9ebbc5,0x7eb7c8),shift(0x8bafad,0x85bca9),shift(0x6ba588,0x82b876)];
 function slope(r,a,v,h,peak,frost){
  // Folds below the snow catch light from the carriage side. The line
  // shifts laterally as it descends, like a spur off the parent ridge.
  const c=cos(a),d=sin(a),k=r*19+4.73;
  const low=value(13*c+2.94*v+k,13*d+3.09*v);
  const gully=value(37*c-4.36*v,37*d+3.1*v+k);
  const n=value(62*c+2.47*v,66*d+4.7*v-k)-.5;
  const crown=sin(11*a+2.37*v-k)+.61*sin(21*a+4.804*v+k)+.443*cos(35*a-4.8*v+1.97*k)+.412*sin(74*a+9*v-3*k)+.181*cos(146*a-5.94*v+1.1*k);
  const shelf=-.41*c+.216*d+.824*crown+.736*low-.041-.457*gully;
  const lightEdge=ease(-.254,.269,shelf),crease=ease(-.91,.812,shelf);
  const sun=.064+.314*crease+.338*lightEdge+.187*low+.15*n;
  let base=mix(dark[r],light[r],clip(sun));
  if(r===0){
   const drift=h-frost+2.27*gully+.713*crown+.96*cos(36*a-v*4.37)+.974*n;
   const snow=ease(.326,1.154,drift);
   base=mix(base,mix(shade,cloud,(.144+.65*lightEdge+.104*n)*(.714+.286*ease(.2,2,h-frost))),snow)
  }else{
   const timber=ease(.264,.723,low+.138*sin(27*a-2.16*v)+.207*gully+.226*n-.075);
   const summer=mix(shift(0x699685,0x629577),shift(0xccbd8e,0xcadb79),.717*crease+.112*gully+.083);
   const terrace=ease(.655,.893,v-.09*low+.031*n);
   base=mix(base,summer,clip((.79-.581*timber)*terrace*(.234+.795*lightEdge)*(r===2?1:.584)));
   base=mix(base,dark[r],.389*timber*(1-.504*lightEdge))
  }
  const veil=ease(.8,.32,v+.085*low-.079*gully);
  return mix(base,mist,clip([.336,.182,.063][r]+.264*veil+.317*(1-v)**1.1+.037*low,.02,.897))
 }
 function vapour(g,seed,level){
  const rs=random(seed);
  for(let i=0;i<10;i++){
   const a=T*(i+.218+rs()*.378)/10,c=cos(a),d=sin(a);
   const r=46+rs()*5+19*ease(-.19,.37,d);
   const x=c*r,z=d*r-14,y=level+rs()*5;
   const width=3.64+rs()*6.73,size=.94+rs()*2.2;
   const edge=mix(shade,mist,.31+.266*rs());
   const puff=(w,b,h,depth,reach=0)=>{
    const xx=x+w*width*d+reach*c,zz=z-w*width*c+reach*d;
    g.patch(16,9,(u,v)=>{
     const a=T*u,p=PI*(v-.5),nx=cos(a)*cos(p),nz=sin(a)*cos(p),ny=sin(p);
     const billow=1+.054*cos(4*a+3*p)*cos(p)+.039*sin(5*a-2*p)*cos(p);
     const side=nx*width*b*billow,far=nz*depth*billow;
     const up=size*h*(ny>0?ny*billow:ny*.157);
     const lit=ease(-.19,.61,ny*.927-.29*nx+.092*nz);
     return [xx+side*d+far*c,y+up,zz-side*c+far*d,mix(edge,cloud,lit*(.71+.27*h))]
    })
   };
   puff(.07,1,.322,1.714);
   puff(-.31,.383,.39+rs()*.22,1.651,-.56);
   puff(.083,.488,.762+rs()*.3,1.814);
   puff(.559,.315,.353+rs()*.181,1.182,-.62);
   if(i%3===0)puff(-1.357,.332,.16,.818)
  }
 }
 return {slope,vapour}
}
W.breakfast={highPass,wicket,morning,value,ease,mount,slab,bench,basket,bread,flower,spray,pulse};
})(window.WindSpace);
