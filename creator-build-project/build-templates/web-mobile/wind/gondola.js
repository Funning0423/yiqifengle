/* Alpine mail line. +X forward, +Z toward the player.
 * W.gondola(o) returns the original cabin and luggage anchors. The cabin
 * hangs under the running head. Only the head follows the line gradient. */
(function(W){
'use strict';
const {PI,sin,cos,hypot,max,min,abs,sqrt,atan,exp}=Math;
const {tint,mix}=W,TAU=2*PI,both=[-1,1];
const ink=0x28464b,iron=0x456568,steel=0x88a098,wood=0x915634,oak=0x663f32;
const tea=0x38786f,jade=0x4a9786,mint=0x70b99f,foam=0xa1d3b5;
const vanilla=0xffedc8,shade=0xd7bd90,sun=0xfff7da,honey=0xeabd77,bronze=0xb57b49;
const floorY=-3.422,seatY=-2.966;
const lerp=(a,b,t)=>a+(b-a)*t;
const line=(g,p,q,r,c,n=9)=>g.tube(p,q,r,r,c,n);
// A rounded section can turn the corner of a pane as well as a painted
// body panel. Equal subdivisions keep the curved strips stitched.
function rect(w,h,r,k,n,m){
 const L=n+m,side=Math.floor(k/L),i=k%L;
 const x=side===0||side===3?1:-1,y=side<2?1:-1;
 const a=(side+min(i/n,1))*PI*.5,c=cos(a),s=sin(a);
 const u=max(0,(i-n)/m),t=1-2*u;
 return [x*(side%2?1:t)*(w-r)+r*c,y*(side%2?t:1)*(h-r)+r*s,c,s]
}
function shell(g,x,z,rows,n=6,m=4,entry=false){
 const cut=entry?rows.findIndex(r=>r[0]===floorY):-1;
 const count=4*(n+m),base=g.positions.length/3;
 for(let j=0;j<rows.length;j++){
  const [y,w,d,r,c]=rows[j];
  for(let k=0;k<count;k++){
   let [u,v,nx,nz]=rect(w,d,r,k,n,m);
   if(entry&&j>=cut){if(k===n+3)u=jamb;if(k===n+6)u=-jamb}
   const l=.946-.112*nx+.035*nz+.063*exp(-((u+.91)**2)*1.82);
   g.v(x+u,y,z+v,tint(c,l))
  }
  const b=base+j*count;
  if(j)for(let k=0;k<count;k++){
   if(entry&&j>cut&&k>=n+3&&k<n+6)continue;
   const q=(k+1)%count;
   g.quad(b+k-count,b+q-count,b+q,b+k)
  }
 }
 if(entry){
  // End grain of the two real cut jambs. Both reuse the punched tube's
  // boundary vertices instead of masking the former wall with a panel.
  for(const f of both){
   const c=g.v(f*jamb,-3.123,.982,wood),k=f>0?n+3:n+6;
   for(let j=cut;j<rows.length;j++){
    const next=j===rows.length-1?cut:j+1;
    g.indices.push(c,base+j*count+k,base+next*count+k)
   }
  }
 }
 // Append the caps after all rings, keeping the column stride constant.
 for(const j of [0,rows.length-1]){
  const [y,,,,c]=rows[j],b=base+j*count,center=g.v(x,y,z,c);
  for(let i=0;i<count;i++)g.indices.push(center,b+i,b+(i+1)%count)
 }
}
function bezel(g,point,w,h,rows,n=6,m=4,fill=false){
 const base=g.positions.length/3,N=4*(n+m);
 for(let j=0;j<rows.length;j++){
  const [inset,d,r,c]=rows[j];
  for(let k=0;k<N;k++){
   const [u,v,x,y]=rect(w-inset,h-inset,r,k,n,m);
   g.v(...point(u,v,d),tint(c,1+.066*y-.033*x))
  }
  const a=base+j*N;
  if(j)for(let k=0;k<N;k++){
   const b=(k+1)%N;
   g.quad(a-N+k,a-N+b,a+b,a+k)
  }
  if(fill&&j===rows.length-1){
   const v=g.v(...point(0,0,d),c);
   for(let k=0;k<N;k++)g.indices.push(v,a+k,a+(k+1)%N)
  }
 }
}
// Tapered lacquer over a continuous folded sill. Its last ring carries
// the wooden floor at the actual sole contact height.
function body(g){
 shell(g,0,0,[
  [-3.648,1.889,.857,.283,ink],[-3.626,1.955,.909,.321,iron],
  [-3.581,2.026,.971,.343,ink],[-3.539,2.064,.998,.361,tea],
  [-3.469,2.093,1.022,.365,0x378274],[floorY,2.1045,1.032,.368,jade],
  [-3.412,2.107,1.034,.369,jade],
  [-3.194,2.111,1.038,.367,0x5da993],[-3.033,2.111,1.038,.367,mint],
  [-2.986,2.109,1.037,.367,0x73b699],[-2.963,2.109,1.037,.367,0x68aa90],
  [-2.958,2.108,1.035,.366,tea],[-2.943,2.108,1.036,.364,bronze],
  [-2.938,2.113,1.041,.369,honey],[-2.924,2.113,1.041,.368,sun],
  [-2.917,2.112,1.041,.368,vanilla],[-2.864,2.112,1.04,.368,vanilla],
  [-2.839,2.106,1.036,.365,sun],[-2.821,2.088,1.026,.352,vanilla],
  [-2.815,2.052,.984,.333,shade],[-2.815,2.013,.945,.293,honey],
  [-2.829,2.002,.932,.282,wood],[-3.361,1.997,.922,.281,wood],
  [floorY,1.981,.913,.273,0xb07c51]],10,9,true);
 shell(g,0,0,[
  [-1.767,2.014,.953,.288,0xa97146],[-1.768,2.066,1.001,.326,shade],
  [-1.761,2.086,1.018,.336,0xead8b1],[-1.724,2.099,1.035,.342,vanilla],
  [-1.677,2.104,1.041,.347,vanilla],[-1.661,2.118,1.058,.357,shade],
  [-1.649,2.127,1.072,.364,tea],[-1.635,2.133,1.083,.372,ink],
  [-1.619,2.139,1.092,.381,tea],[-1.593,2.139,1.094,.383,jade],
  [-1.571,2.132,1.09,.383,foam],[-1.552,2.12,1.079,.387,0x91cead],
  [-1.505,2.076,1.032,.394,mint],[-1.463,1.996,.948,.387,0x79b698],
  [-1.424,1.844,.806,.354,0x83bfa4],[-1.393,1.529,.598,.283,foam],
  [-1.376,1.116,.329,.204,0x88b79a]],10,10)
}
// A recessed rubber seal, a rolled cream jamb and an inner pine reveal.
// The middle of each pane is nearly colourless. The top and shoulders
// catch the pale sky; the passenger window deliberately has no white bar.
const centerY=-2.293,halfH=.535;
function windowBay(g,glass,P,w,curve=false,door=false){
 const border=door?.029:.036;
 const profiles=[
  [0,-.051,.003,shade],[0,.003,.003,vanilla],[.006,.014,.011,sun],
  [border-.011,.014,.077,vanilla],[border-.005,.008,.085,shade],
  [border,-.003,.09,iron],[border,-.013,.09,tea],
  [border-.003,-.041,.087,wood],[0,-.051,.003,shade]
 ];
 bezel(g,P,w,halfH,profiles,6,curve?6:4);
 const a=w-border+.006,b=halfH-border+.006,r=.095;
 const at=(u,v)=>{
  const y=(2*v-1)*b,dy=max(abs(y)-b+r,0),x=(2*u-1)*(a-r+sqrt(max(0,r*r-dy*dy)));
  return [x,y]
 };
 glass.patch(curve?14:10,11,(u,v)=>{
  const [x,y]=at(u,v),rim=abs(2*u-1);
  const e=1-v,shoulder=curve?.074+.093*sin(PI*u):0;
  const alpha=.022+.105*rim**7+.167*v**7+.105*e**10+shoulder;
  return [...P(x,y,-.006),tint(mix(0x7cbaba,0xd5fff8,v),1,alpha)]
 });
 // Chamfered reflection near the eave, following the curvature of the glass.
 // All its vertices are in the pane plane and inside the rounded reveal.
 const streak=(lo,hi,start,end,k,fade)=>{
  glass.patch(5,8,(u,v)=>{
   const h=lerp(lo,hi,v),s=lerp(start,end,v)+(.5-u)*k;
   const [x,y]=at(s,h);
   return [...P(x,y,-.003),tint(0xf2fff2,1,fade*sin(PI*u)*sin(PI*v))]
  })
 };
 if(curve)streak(.08,.963,.273,.521,.241,.36);
 else if(door)streak(.337,.98,.246,.773,.238,.193);
 else streak(.708,.98,.088,.239,.138,.223)
}
function windows(g,glass){
 const A=1.746,B=.681,R=.314;
 for(const f of both){
  // Sides, end lights and four true quarter-cylinder corner windows.
  for(const s of both){
   for(const [lo,hi,isDoor] of [[.005,.59,true],[.59,A,false]]){
    if(f>0&&isDoor)continue;
    const w=(hi-lo)/2;
    windowBay(g,glass,(x,y,d)=>[s*((hi+lo)/2+x),centerY+y,f*(B+R+d)],w,false,isDoor)
   }
   windowBay(g,glass,(x,y,d)=>{
    const a=PI/4+x/R;
    return [s*(A+(R+d)*sin(a)),centerY+y,f*(B+(R+d)*cos(a))]
   },R*PI/4,true)
  }
  windowBay(g,glass,(x,y,d)=>[f*(A+R+d),centerY+y,x],B);
  if(f<0)g.box(0,centerY,.992*f,.013,1.067,.062,iron);
  // The opposite pair remains closed beside the return line.
  if(f<0)for(const h of both){
   const P=(x,y,d)=>[h*(.294+x),-3.142+y,f*(1.04+d)];
   bezel(g,P,.291,.33,[[0,-.024,.026,tea],[0,.005,.026,tea],
    [.009,.012,.026,0x356e63],[.02,.014,.025,0x67ae98],
    [.039,.016,.024,0x58a28d]],4,3,true);
   g.box(.291*h,-2.881,1.06*f,.569,.093,.026,vanilla);
   for(const y of [-2.901,-3.024])line(g,[.091*h,y,1.056*f],[.091*h,y,1.092*f],.017,bronze);
   line(g,[.091*h,-3.028,1.092*f],[.091*h,-2.9,1.092*f],.019,honey,12);
   g.ball(.091*h,-2.9,1.092*f,.019,.019,.019,vanilla,8,4)
  }
  // Small raised mail fold in the lacquer. No separate badge or lettering.
  const P=(x,y,d)=>[-1.173+x,-3.163+y,(1.042+d)*f];
  bezel(g,P,.181,.107,[[0,-.009,.018,tea],[0,.002,.018,bronze],
   [.009,.012,.012,shade],[.014,.014,.012,vanilla]],4,3,true);
  for(const k of both)line(g,P(0,-.024,.016),P(k*.166,.081,.016),.009,wood,7);
  g.ball(...P(0,-.023,.021),.027,.027,.013,0xb35e41,10,5)
 }
 // A pair of inset end lamps with a warm lens rather than a flat decal.
 for(const f of both){
  const y=-3.178,z=.522*f;
  line(g,[2.076,y,z],[2.128,y,z],.087,bronze,18);
  g.ball(2.128,y,z,.024,.073,.073,0xffe5a1,14,8)
 }
}
// The camera-facing pair plugs out before it travels sideways. This
// leaves the old rear doors, warm seals, seat and luggage shelf intact.
// A leaf and its curved glazing use the very same absolute pose, including
// when the route scrubs backwards or the next departure closes the doors.
const jamb=.58,lip=1.115;
function threshold(g){
 // Meet the existing floor and underbody exactly at the new cut, without
 // a black plane, transparent wall or raised step in the doorway.
 g.box(0,floorY-.052,1.014,2*jamb,.104,.202,wood);
 g.box(0,floorY-.045,1.076,1.22,.083,.077,bronze);
 g.box(0,-1.765,1.038,2.786,.036,.055,tea);
 g.box(0,-1.748,1.06,2.801,.025,.03,vanilla);
 for(const f of both){
  g.box(.593*f,-3.117,.951,.026,.609,.054,wood);
  g.box(.591*f,-2.289,.991,.025,1.064,.038,shade);
  g.box(.59*f,-3.108,1.028,.024,.601,.017,tea)
 }
}
function doors(o){
 for(const f of both){
  const ride=(n,t,s,progress,doors=0)=>{
   const p=W.clip(doors);
   const pull=W.smooth((p-.05)/.171);
   const travel=W.smooth((p-.221)/.748);
   n.setPosition(f*.732*travel,0,.048*pull)
  };
  const name='晚霞线 · '+(f<0?'左':'右')+'滑门';
  const metal=o.part(name,ride),glass=o.part(name+'玻璃',ride);
  metal.gondolaDoor=glass.gondolaDoor=f;
  glass.transparent=true;
  const P=(x,y,d)=>[f*(.287+x),-3.103+y,1.041+.66*d];
  // Flush, inset handles clear the embossed fold by five millimetres.
  bezel(metal,P,.286,.309,[[0,-.01,.009,tea],[0,.004,.014,tea],
   [.008,.012,.016,0x356e63],[.018,.014,.019,0x67ae98],
   [.042,.021,.028,0x58a28d]],4,4,true);
  metal.box(.287*f,-3.11,1.039,.57,.589,.012,0xa47249);
  metal.box(.287*f,-2.855,1.032,.571,.098,.039,vanilla);
  metal.box(.287*f,-2.807,1.017,.571,.018,.079,shade);
  metal.box(.287*f,-2.803,1.031,.571,.009,.044,sun);
  metal.box(.089*f,-2.977,1.055,.047,.148,.009,tea);
  metal.box(.089*f,-2.971,1.063,.028,.126,.009,honey);
  metal.box(.005*f,-2.295,.998,.01,1.016,.019,iron);
  metal.box(.002*f,-3.1,1.041,.004,.619,.012,tea);
  windowBay(metal,glass,(x,y,d)=>[f*(.287+x),centerY+y*.953,1.003+.625*d],.287,false,true)
 }
}
function fittings(g){
 const X=-1.188;
 // Stitched padded squab, with a flat load-bearing centre directly under
 // the real posed skirt. The backrest recedes slightly behind the shoulder.
 for(const f of both)g.box(X-.022,-3.274,f*.591,.379,.296,.097,oak);
 g.box(X,-3.136,0,.551,.067,1.531,wood);
 shell(g,X,0,[
  [-3.119,.257,.759,.069,oak],[-3.104,.282,.785,.072,wood],
  [-3.083,.289,.794,.081,0x944935],[-3.028,.289,.797,.091,0xc86e48],
  [-3.012,.287,.795,.091,0xf0b57a],[-3.003,.283,.794,.091,0xb36340],
  [-2.981,.265,.777,.094,0xd98856],[seatY,.231,.746,.087,0xe6a16d]],6,4);
 g.box(-1.562,-3.096,0,.069,.638,1.513,oak);
 shell(g,-1.531,0,[[-3.047,.056,.72,.037,oak],[-2.953,.079,.783,.052,wood],
  [-2.661,.083,.777,.062,0xad5a3b],[-2.569,.087,.774,.066,0xc67346],
  [-2.54,.083,.766,.066,honey],[-2.529,.077,.763,.06,0xbd6949],
  [-2.503,.048,.738,.042,0xdda071]],6,5);
 for(const f of both){
  // Preserve the parcel origins. The near parcel has a shallow wooden tray
  // whose top meets makeLading's bottom exactly at -2.622.
  const x=1.068,z=f*.623,base=-2.904,top=f>0?-2.652:-2.564;
  for(const h of both)g.box(x+.254*h,-3.178,z,.076,.488,.394,oak);
  g.box(x,-2.939,z,.673,.07,.475,wood);
  g.box(x,-3.277,z,.515,.091,.327,wood);
  shell(g,x,z,[[base,.277,.187,.027,oak],[base+.017,.299,.2065,.028,0xc4834e],
   [top-.027,.299,.2065,.028,0xd38e4c],[top,.285,.191,.027,0xf3b573]],4,3);
  const h=top-base;
  g.box(x,base+h/2,z,.041,h,.421,vanilla);
  g.box(x,base+.483*h,z,.609,.031,.42,0xf0d09d);
  if(f>0)shell(g,1.111,.62,[[top,.316,.211,.021,oak],
    [-2.633,.321,.216,.023,wood],[-2.622,.321,.216,.023,honey]],4,3)
 }
}
function disc(g,x,y,rows,n=24){
 const start=g.positions.length/3;
 g.patch(n,rows.length-1,(u,v,i,j)=>{
  const [z,r,c]=rows[j],a=TAU*u;
  return [x+r*cos(a),y+r*sin(a),z,c]
 });
 for(const j of [0,rows.length-1]){
  const [z,,c]=rows[j],id=g.v(x,y,z,c),k=start+j*(n+1);
  for(let i=0;i<n;i++)g.indices.push(id,k+i,k+i+1)
 }
}
function hanger(g){
 // The shoe is seated on a curved roof saddle. The wishbone terminates
 // behind the two visible pivot caps at the top of the hanger.
 shell(g,0,0,[[-1.447,1.038,.373,.113,tea],[-1.379,1.028,.348,.099,iron],
  [-1.355,.989,.325,.096,steel],[-1.328,.921,.286,.086,ink]],6,5);
 for(const f of both){
  g.tube([.774*f,-1.336,0],[.039*f,-.683,0],.058,.042,iron,12);
  g.tube([0,-1.412,.601*f],[0,-.832,.066*f],.052,.033,steel,10);
  g.box(.744*f,-1.305,0,.17,.091,.172,iron);
  disc(g,.744*f,-1.307,[[-.102,.046,bronze],[.102,.046,honey]],10)
 }
 g.turned(0,-.714,0,[[.123,-.632,ink],[.124,-.559,iron],[.08,-.498,steel],
  [.07,-.187,iron],[.091,-.114,ink],[.109,-.068,steel],[.1,.03,iron]],16);
 disc(g,0,-.636,[[-.154,.074,honey],[-.142,.109,bronze],[-.121,.128,ink],
  [.121,.128,iron],[.142,.106,bronze],[.154,.074,honey]],22);
 for(const f of both){
  g.tube([0,-.648,.044*f],[0,-.377,.14*f],.082,.057,iron,12);
  g.tube([0,-.382,.14*f],[0,-.011,.14*f],.057,.069,iron,12);
  g.ball(0,0,.14*f,.076,.087,.052,steel,12,6);
  // Two stub pins keep the centreline free for the rope.
  g.tube([0,0,.097*f],[0,0,.196*f],.051,.047,bronze,10);
  g.ball(0,0,.198*f,.041,.041,.012,honey,10,4)
 }
}
// The gold runner and its larger supporting cable are concentric only
// in Z. The central land rolls on the runner, the flanges straddle both.
const pitch=.133,step=.337,centre=pitch+.015;
const groove=[
 [0,pitch,ink],[.007,pitch,iron],[.011,.136,iron],[.014,.139,iron],
 [.016,.145,iron],[.018,.163,steel],[.021,.1698,steel],[.029,.1735,iron],
 [.039,.1815,ink],[.047,.1925,iron],[.055,.201,steel],[.062,.205,steel],
 [.077,.205,iron],[.085,.198,ink],[.087,.178,iron],[.087,.167,bronze],
 [.087,.156,honey],[.084,.148,bronze],[.077,.14,tea],[.078,.097,iron],
 [.084,.078,ink],[.079,.058,steel],[.076,.051,bronze]
];
function sheave(g){
 const profile=groove.slice(1).reverse().map(([z,r,c])=>[-z,r,c]).concat(groove);
 g.patch(52,profile.length-1,(u,v,i,j)=>{
  const [z,r,c]=profile[j],a=u*TAU;
  return [r*cos(a),r*sin(a),z,c]
 });
 disc(g,0,0,[[-.094,.041,honey],[-.072,.056,bronze],[.072,.056,bronze],[.094,.041,honey]],14)
}
// The camera clock supplies signed distance. Cancel the hanging body's
// roll and pitch in the running gear, so both grooves follow the wire.
// The carrier translates along y = slope * x. At the single crossing of
// x=0 keep the slope from the previous frame.
function runningHead(o){
 let angle=0,aligned=false;
 function align(x,roll=false){
  return (n,t,s,d)=>{
   const p=n.parent?.position,q=n.parent?.rotation;
   if(!aligned&&p&&abs(p.x)>1e-5)angle=atan(p.y/p.x);
   const a=cos(angle),b=sin(angle),h=roll?centre+.044*a:0;
   const X=x*a-h*b,Y=x*b+h*a;
   const turn=angle-(roll?d/pitch:0);
   if(!q||!n.setRotation){
    n.setPosition(X,Y,0);n.setRotationFromEuler(0,0,turn*180/PI);return
   }
   // Inverse carrier quaternion times the desired world-frame rotation.
   const k=sin(turn*.5),w=cos(turn*.5),u=q.x,v=q.y,z=q.z,r=q.w;
   n.setRotation(-u*w-v*k,-v*w+u*k,r*k-z*w,r*w+z*k);
   n.setPosition(X*(1-2*(v*v+z*z))+Y*2*(u*v+z*r),
    X*2*(u*v-z*r)+Y*(1-2*(u*u+z*z)),X*2*(u*z+v*r)+Y*2*(v*z-u*r))
  }
 }
 const jaw=o.part('晚霞线 · 握索器与轮架',align(0));
 jaw.box(0,-.099,0,.203,.041,.166,ink);
 const h=centre+.044/hypot(1,.139);
 for(const f of both){
  jaw.box(0,-.048,.07*f,.178,.097,.034,iron);
  jaw.tube([0,-.092,.065*f],[0,-.02,.108*f],.029,.038,bronze,10);
  for(const a of both){
   const x=a*step,z=f*.137;
   jaw.tube([0,0,z],[x,h,z],.047,.036,iron,12);
   jaw.tube([x,h,.081*f],[x,h,.165*f],.057,.051,ink,16);
   jaw.tube([x,h,.16*f],[x,h,.172*f],.039,.036,bronze,12);
   jaw.ball(x,h,.173*f,.035,.035,.009,honey,9,5)
  }
 }
 for(const f of both){
  const part=o.part('晚霞线 · '+(f>0?'前':'后')+'承重索轮',align(f*step,true));
  sheave(part)
 }
 // A fresh stop can start at the origin with no previous carrier pose.
 return slope=>{aligned=Number.isFinite(slope);if(aligned)angle=atan(slope)}
}
W.gondola=W.gondolaStop=function(o){
 const g=o.part('晚霞线 · 薄荷双门吊厢');
 const glass=o.part('晚霞线 · 转角弧窗');
 glass.transparent=true;
 // The seated head is 1.26 m above the timber. On the stride at
 // the threshold, the actual crown rises to 1.85 m. Increase the
 // glazed span, keep the window seals, platform and seat registered.
 body(g);windows(g,glass);threshold(g);
 const glassHead=p=>{
  const a=p.positions;
  for(let i=1;i<a.length;i+=3)a[i]+=.423*W.clip((a[i]+2.778)/.984)
 };
 glassHead(g);glassHead(glass);fittings(g);
 const m=g.positions.length;
 hanger(g);
 // A shorter yoke over the new saddle. Axles and wheel profiles
 // stay at the same cable pitch.
 for(let i=m+1;i<g.positions.length;i+=3)
  g.positions[i]+=.423*W.clip((-g.positions[i]-.603)/.626);
 const setLineGrade=runningHead(o);doors(o);
 for(const p of o.parts)if(p.gondolaDoor)glassHead(p);
 return {setLineGrade,lip,seat:[-1.188,seatY,.344],floorY,grip:[0,0,0],doors:[[0,floorY,-1.056],[0,floorY,1.056]]}
};
})(window.WindSpace);
