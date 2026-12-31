/* The south apron of a lakeside airfield. The grass beneath the pieces,
 * the meadow seen past the hangar, and the runway are a single landform.
 * +Z is the nose of the plane before it turns into the crosswind. */
(function(W){
'use strict';
const {Shape,clip,smooth,tint,mix,rgb,random,noise,brushSurface}=W;
const {PI,sin,cos,abs,exp,sqrt,hypot,floor,max,min,atan2,pow}=Math,T=PI*2,D=180/PI;
const {line,arc,tri,drop,halo,space}=W.riverside;
const {cumulus,shortLens}=W.upcountry;
const bone=0xfff4d2,salt=0xfffbee,red=0xdf3b27,fire=0xf35832,cherry=0x992a24,
  ochre=0xcc8f47,brass=0xe9ae47,ink=0x2f3441,denim=0x235372,teal=0x288282,
  sea=0x5cb1af,wheat=0xfbd585,cedar=0xb7743e,wall=0xfde5b3,moss=0x518342,
  roof=0x268583,deep=0x29555b,cool=0x5f9265;
const sky=[0x1155b6,0x1c78cd,0x1e4eaa,0x4a73c0,0x605c9b],
  mist=[0xb2ecee,0xcbeefa,0xa5e2f2,0xffe6bd,0xffbf8e];
const fade=(a,b,x)=>smooth((x-a)/(b-a));
const bell=(x,k=1)=>exp(-x*x*k);
const infield=(x,z)=>Math.max(abs(x)-3.61,abs(z)-3.65);
const waterLevel=-1.281;
// Two coves and a low tongue of grass below the western poplars.
// Leave the runway and the hangar slab untouched, even at the threshold.
function bankbend(x){
 const shore=1.938*sin(.474*x+.15)+1.06*sin(.661*x-1.12)+.27*cos(1.417*x+.38)
   +.071*sin(3.242*x+.28)+1.88*bell((x+19.48)/3.13);
 return fade(2.7,8.353,abs(x))*(.66+shore)+1.693*bell((x-.515)/4.72)
}
function ground(x,z){
 const R=hypot(.892*x,z+4.9);
 const roll=.83*sin(.389*x+.274*z)+.42*sin(.644*x-.31*z)+.19*cos(.925*x+.593*z);
 // The strip has a broad level end for the two real wheels. Its camber
 // continues to either side; there is no step around the seven rows.
 return -.006+(.299+.442*roll)*fade(6,12,abs(x))*fade(3.9,7,R)
   +(.112+.301*roll)*fade(.22,4.2,infield(x,z))*fade(-4.4,-.2,z)
   -fade(10.3,17.11,-z-bankbend(x))*(3.981+.38*roll)
   -fade(22.45,30.387,abs(x)-2.024*sin(z*.477)-.572*cos(1.451*z))*(4.265+.621*roll)
   -fade(23.85,31.86,z)*(4.12+.344*roll)
}
const trail=z=>-4.953+.618*sin(z*.624+.789)+.228*cos(1.3*z)+1.981*fade(-4.245,-10.45,z);
const width=z=>.562+.211*fade(-4.21,-11,z)+.039*cos(z*2.7);
function turf(x,z){
 const d=infield(x,z);
 const a=sin(1.494*z-.714*x+.314*sin(1.804*x))*.39+.294*sin(2.37*z-.23*x)
     +.155*cos(4.16*z-.82*x)+.141*sin(z*7.291+x*2.87);
 const b=.47+.22*sin(.624*x+.815*z+.493*sin(.963*x))+.156*sin(.752*x-.591*z)+.177*a;
 const drift=a+.693*sin(.812*x-.638*z);
 const lit=mix(0x8fb867,0xc6de80,smooth(b*1.06));
 const band=mix(0x439167,0x6eba6e,smooth(.461+b*.48));
 const gold=mix(band,lit,smooth(.318+1.121*b+.201*a));
 // Rounded shoulder of clipped turf. The colour and blade length
 // continue across it. Fine runs from the mower cross the playing area.
 const edgeDist=pow(pow(abs(x)*.994,7)+pow(abs(z),7),1/7)-3.704+.085*a+.036*drift;
 const comb=.031*sin(z*5.59+x*.282+.281*sin(x))+.011*a;
 const inner=mix(0xa5c679,0xd2e995,clip(.28+.353*b+.109*a+comb*2.7));
 let c=mix(gold,0x49975b,.38*bell((edgeDist-.223)*2.342));
 c=mix(c,inner,fade(.256,-.287,edgeDist)*.929);
 c=mix(c,0x78b455,.32*bell((z+8.03)/1.238));
 const track=abs(x-trail(z))+.039*a;
 const edge=fade(width(z)+.32,width(z)-.07,track);
 c=mix(c,mix(0xd8cf82,0xffedba,fade(-1.12,.8,a)),edge*.956);
 const rut=bell((track-.27)/.076)*.23;
 return mix(c,0xc4a565,rut)
}
function field(o){
 const g=o.hand;g.name='风跑过的草地';g.airbrush=0;
 // The grazing-angle view sees the far side of both banks. Both axes
 // must be below the lake at every boundary, including the four corners.
 g.patch(194,185,(u,v)=>{
  const h=(u-.5)*42.58,a=-18.2+v*39.33;
  const x=h+.198*Math.sign(h)*max(0,abs(h)-13.677)**2,z=a+.197*max(0,a-13.392)**2-.125*max(0,-a-10.14)**2;
  const y=ground(x,z),d=y-waterLevel;
  let c=turf(x,z);
  if(d<.856){
   c=mix(c,0x719561,fade(.799,.412,d+.079*sin(2*x+z)));
   c=mix(c,0xdfc899,fade(.498,.154,d+.106*sin(x-3*z)));
   c=mix(c,0x96765b,fade(.155,-.042,d))
  }
  return [x,y,z,c]
 });
 const grass=o.part('细穗随风'),white=o.part('小白花'),r=random(23129);
 grass.airbrush=1;
 // Strokes have their own roots and bend in three sections. Shorter
 // strokes and scattered flowering clover cross the edge of the mown part.
 const tuft=(x,z,h,j,bright)=>{
  const y=ground(x,z)-.009;
  const tilt=.21+r()*.474,jog=(r()-.5)*.029;
  const c=bright?mix(0xc0df5a,0xffffa1,r()):mix(0x488f4d,0xadcc49,.28+.62*r());
  const b=bright?0x7cad53:0x44894d;
  const w=.0031+h*(.021+.012*r());
  const first=grass.positions.length/3,angle=(.96*sin(j*1.493)+.254);
  const du=cos(angle),dv=sin(angle);
  for(let k=0;k<=3;k++){
   const f=k/3,a=h*f*(1.12-.138*f),
    dx=tilt*f*f*h+.06*a*sin(j*.582),q=w*(1.02-f*f),
    pigment=mix(b,c,.156+.844*f);
   pigment[3]=f;
   for(let s of [-1,1])grass.v(x+dx+du*q*s,y+a+s*q*.083,z+dv*q*s+f*jog,pigment);
   if(k>0){const u=first+k*2;grass.quad(u-2,u-1,u+1,u)}
  }
 };
 // A few sparse stubbles at every touch and longer tufts on the
 // shoulder. They react to the same wind and contact as the blades
 // outside, so a cancelled drag also lets them spring back in place.
 for(let i=0;i<49;i++)for(let k=0;k<13;k++){
  const x=i%7-3,z=floor(i/7)-3,a=T*r(),rad=.174+r()*.342;
  tuft(x+rad*cos(a),z+rad*sin(a),.038+.041*r(),i*31+k,r()>.532);
 }
 for(let j=0;j<136;j++){
  const a=T*(j+r())/136,d=(3.86+r()*.342)/pow(pow(abs(cos(a)),7)+pow(abs(sin(a)),7),1/7);
  const x=d*cos(a),z=d*sin(a),sun=r()>.367;
  for(let k=0;k<6;k++){
   tuft(x+(r()-.5)*.19,z+(r()-.5)*.092,.061+.084*r(),19*j+k,sun)
  }
 }
 for(let j=0;j<291;j++){
  const a=-10+r()*20,b=-12.7+r()*22.6,rise=.088+.118*r();
  const n=10+floor(r()*19),sun=r()<.58,slant=r()*.318-.188;
  for(let k=0;k<n;k++){
   const u=(r()-.5)*1.72,x=a+u+.08*r(),z=b+u*slant+(r()-.5)*.421+.058*sin(x*2.571);
   const d=infield(x,z);
   if(abs(x-trail(z))<width(z)+.008||d<-.61||(z<-5.15&&z>-9.75&&x>-3.31&&x<3.39&&r()<.824))continue;
   const h=.024+rise*(.372+r()*.628)*fade(-.63,1.386,d)*(1-.46*abs(u));
   tuft(x,z,h,j+k,sun);
   if(grass.positions.length>3*55800)break
  }
  if(grass.positions.length>3*55800)break
 }
 for(let j=0;j<296;j++){
  let x=-7.15+14.3*r(),z=-11.8+20.25*r();const d=infield(x,z);
  if(d<-.46||abs(x-trail(z))<width(z)+.04||z<-5.15&&z>-9.55&&abs(x)<3)continue;
  const n=2+floor(6*r());
  for(let k=0;k<n;k++){
   const X=x+(r()-.5)*.56,Z=z+(r()-.5)*.43,Y=ground(X,Z);
   const h=(.037+.111*r())*fade(-.66,.482,d),rad=.012+.188*h;
   const c=r()<.795?salt:0xffc632;
   if(h>.049)line(white,[X,Y-.021,Z],[X+.016,Y+h,Z],.004,0x558637,3);
   const u=white.v(X+.017,Y+h,Z,0xffbb35);
   for(let l=0;l<8;l++){
    const a=T*l/8,s=rad*(l%2?.583:1);
    white.v(X+.017+s*cos(a),Y+h+.012+.44*s*sin(a),Z+s*sin(a),c);
    white.indices.push(u,u+l+1,u+(l+1)%8+1)
   }
  }
 }
}

// One ruled volume per cloud. A wind-sheared longitudinal section with
// secondary lobes lets the light roll over the crown and shadow the base
// continuously. Both sides of each cloud close down towards their ends.
function sunCloud(g,x,y,z,r,k,seed,nx=77,ny=24){
 const n=random(4197+seed*159),lean=(n()-.5)*.61,phi=n()*T,hue=n();
 const far=mix(0x719dc9,0xa1cee0,.18+hue*.32);
 const low=mix(far,k>2?0x997da9:0xa4c2d9,k>2?.657:.64);
 const light=k>2?mix(0xffeed6,0xffc289,.18+.391*(k-3)):0xfffdf3;
 const lobes=[[-.763,.205,.17],[-.513,.274,.298],[lean,.394,.366+n()*.207],
               [lean+.211,.296,.337],[.386,.298,.26],[.703,.258,.196]];
 // Soft union of rounded transverse sections. Small side lobes
 // vary along the windward face, keeping the underside continuous.
 function hull(u,v){
  const f=u*2-1,a=v*T,b=sin(a),d=cos(a);
  const band=sqrt(max(0,1-f*f));
  const t=f+.046*d*band;
  let h=.034*band*band;
  for(let j=0;j<lobes.length;j++){
   const [p,w,b]=lobes[j],q=(t-p)/w;
   const c=b*b*(1-q*q)+.0096*cos(j*2.653+a*2+phi)*band;
   const gap=max(0,.022*band-abs(c-h));
   h=max(h,c)+gap*gap/max(.0001,.088*band)
  }
  const swirl=.61*sin(17*t+2.2*b+phi)*sin(6*b+3*d+phi)+.284*sin(32*t-4*d+2*phi)+.106*cos(57*t+3*b);
  const lip=min(1,band*2.16);
  const m=sqrt(max(0,h))*lip;
  const front=(m*.694+.106*band)*d;
  return [f-.047*m*b+.013*swirl*lip,
    (b>0?m*b:(.131*m+.034*band)*b)+(.053-.022*t)*band+.026*swirl*lip+.014*d*band,
    front+.132*lean*f+.026*swirl*lip]
 }
 g.patch(nx,ny,(u,v)=>{
  const [l,b,f]=hull(u,v);
  const side=cos(T*v),rise=sin(T*v);
  const grad=(hull(min(1,u+.013),v)[1]-hull(max(0,u-.013),v)[1])/.052;
  const edge=clip(.295+.453*rise-.117*side+.196*grad+.834*b+.057*sin(l*19.3+side*8.4+phi));
  let col=mix(low,light,.127+.873*fade(.079,.842,edge));
  col=mix(col,k>2?0xf8cda1:0xd0edf7,.162+.149*fade(.212,-.021,b));
  return [x+r*l,y+r*b,z+r*f,col]
 })
}
W.flightCloud=sunCloud;
function horizon(o){
 const {embers:g,sea:lake,k}=o,r=random(6703),h=mist[k],s=sky[k];
 g.name='雪山另一侧';lake.name='平静的湖面';
 const waterY=waterLevel;
 // Save the actual crest at each azimuth as pigment + height. The lake
 // samples this compact polar profile along a reflected eye ray. No extra
 // scene camera, animated geometry copies or per-frame texture uploads.
 const ridge=o.summer.ridge=new Uint8Array(512*4*4);
 for(let j=0;j<3;j++){
  const m=[0x5688b3,0x3a81a0,0x236a73][j],high=[0x7baacc,0x63a5bc,0x76b271][j];
  // Give each ridge a descending back slope. At a steep camera angle
  // the next valley must be visible below it, not a gap of open water.
  g.patch(512,22,(u,s)=>{
   const part=s*22-8,back=part<0,v=clip(back?-part/8:part/14);
   const a=T*u,range=47.8-j*8.7+(back?9.16:-5)*v+cos(a*6+j)+.61*cos(a*11+6*v);
   const angle=a-(v-.5)*.074*cos(7*a+.611*j);
   const t=(angle-PI)*3;
   const crest=sin(9*angle+.669*j)*.206+.174*cos(17*angle-3*j)+.073*cos(39*angle-j);
   const face=sin(72*angle+5*v)+.48*cos(152*angle-v*4)+.24*cos(289*angle+v*9);
   const A=.61+crest+.031*face;
   const snow=j===0?6.44*bell((t-.196)/.244)+3.74*bell((t-.597)/.167)+1.824*bell((t+.343)/.252):0;
   const crag=snow*(.928+.102*sin(57*angle)+.054*sin(108*angle)+.049*face);
   const y=(A*(6.353-j*1.424)+crag-.293*(j+1)+.25)*pow(1-v,.97)-1.425*v-.538;
   const slope=.44+.151*face+.142*sin(28*angle+7*v);
   let c=mix(m,high,clip(slope+.412*v));
   if(j===0){
    const flank=mix(0x9fc2dc,0xfffcf6,fade(.177,.782,slope-.064*face));
    c=mix(c,flank,fade(4.23,5.87,y+face*.692+.731*sin(63*a+v*13)))
   }
   c=mix(c,mist[k],(.234+.293*v)*(1-.269*j));
   if(k===4)c=mix(c,0x946884,.24);
   if(back){
    c=mix(c,j===2?0x377780:0x6092a8,fade(0,.491,v)*.61);
    if(!j)c=mix(c,mist[k],fade(.1,.741,v)*.82)
   }
   const Y=(y+1.82)*fade(.162,-.66,cos(a))-1.82;
   if(abs(part)<.0001&&u<1){
    const offset=4*(j*512+Math.round(u*512));
    for(let ch=0;ch<3;ch++)ridge[offset+ch]=Math.round(255*clip(c[ch]));
    ridge[offset+3]=Math.round(255*clip((Y-waterY)/15))
   }
   return [sin(a)*range,Y,cos(a)*range,c]
  })
 }
 lake.airbrush=2;
 // Fold extra samples into the near shoals, not the horizon. The alpha
 // channel carries submerged depth down to the actual surface of the field.
 function across(u){const x=(u-.5)*59;return x+Math.sign(x)*.381*max(0,abs(x)-20)**2}
 lake.patch(148,96,(u,v)=>{
   const x=across(u),a=-25+v*47,z=a-.462*max(0,-a-16.4)**2+.294*max(0,a-11)**2;
   const dep=waterY-ground(x,z),edge=clip(dep*.312);
   const c=mix(0x7acfc0,0x197e9e,fade(-.321,3.19,dep));
   c[3]=edge;
   return [x,waterY,z,c]
 });
 // Little groups of rounded stones, partially buried, on the low beach.
 const shore=random(1489);
 for(let j=0;j<22;j++){
   const base=(shore()-.5)*40;
   for(let l=0;l<5;l++){
     const x=base+1.746*(shore()-.5);
     let lo=6.69,hi=24;
     for(let m=0;m<10;m++){
       const z=(lo+hi)*.5;
       if(ground(x,-z)>waterY)lo=z;else hi=z
     }
     const z=-lo+.659*(shore()-.4),y=ground(x,z),w=.072+.286*shore();
     if(y>waterY-.186)g.ball(x,y-.017,z,w,w*.713,w*.77,mix(0x81785f,0xd7c6a5,shore()),6,4)
   }
 }
 const banks=[[-11.2,9.27,-39,8.44],[12.84,7.36,-38.3,9.15],[2.13,10.96,-50,3.85],
    [-24.8,5.83,-22.14,6.12],[21.91,5.19,-20.12,5.12],[-7.992,6.26,-31.7,2.86],
    [-2.13,7.57,-38.3,1.976],[3.16,9.66,-36.7,2.332]];
 for(const [j,[x,y,z,r0]] of banks.entries()){
   const cloud=o.move('阳光下的积云 '+j,(n,t)=>n.setPosition(1.474*sin(.068*t+j*.376),.092*sin(.053*t+.21*j),.219*cos(.086*t-j)));
   sunCloud(cloud,x,y,z,r0,k,j)
 }
}
// A line of poplars. Narrow spreading lobes at neighbouring heights
// break up the edge and leave pieces of sky between the branches.
// Wrap the brush marks around each crown. Using a single projected
// texture for the grove stretched diagonal bands across the tree line.
W.leafOnBough=(uv,s,t,seed,w,h)=>{
 const a=T*s;
 uv.push(seed*.827+s*max(1,Math.round(w*1.518))+.0271*sin(3.929*t+seed),
    .428*seed+(.354+.572*h)*t+.0256*cos(3*a+seed)+.0136*sin(a*6-5*t))
};
function grove(o){
 const paper=[];
 const r=random(1678),g=o.air,t=o.part('树冠下的光');
 function leaf(x,y,z,w,h,d,c,sun,seed,rough=1){
  t.patch(rough?13:9,rough?9:6,(s,q)=>{
   W.leafOnBough(paper,s,q,seed,w,h);
   const a=T*s,b=PI*(q-.5),f=cos(b),v=sin(b),u=f*cos(a),l=f*sin(a);
   const rest=sin(7*v-4*u+seed)*cos(9*l+v*2)+.47*sin(16*l+5*u+seed);
   const bulge=1+(.08+.04*rough)*rest-.047*v;
   const light=clip(.535+.486*v-.288*u-.172*l+.193*rest+.064*cos(12*l+7*v));
   let col=mix(0x195950,c,fade(.042,.556,light));
   col=mix(col,sun,.831*fade(.652,.927,light));
   return [x+w*u*bulge+.112*w*v,y+h*v*bulge,z+d*l*bulge,col]
  })
 }
 function root(x,z,R){
   o.ao.patch(15,3,(u,v)=>{
    const X=x+.267*R+v*1.216*R*cos(T*u),Z=z+.11*R+v*.733*R*sin(T*u);
    return [X,ground(X,Z)+.048,Z,tint(0x1b5549,1,.579*(1-v*v))]
   })
 }
 for(let i=0;i<109;i++){
  const flip=i%2?-1:1,z=8.72-r()*21.627,x=flip*(8.62+r()*6.19+2.013*smooth((z-.63)/5.91));
  const y=ground(x,z),h=.78+r()*2.053,a=r()*6.28,w=.24+h*.113;
  if(y<waterLevel+.324)continue;
  g.tube([x,y-.119,z],[x+.112,y+h*.692,z],.054,.034,0x624639,5);
  const c=mix(0x417b4b,0x659951,r()),l=mix(0x82ab51,0xc1ce5b,r());
  leaf(x+.083,y+h*.647,z,w*.842,h*.426,w*.789,c,l,a,0);
  for(let k=0;k<2;k++){
   const q=a+k*2.91;
   leaf(x+.086+cos(q)*w*.539,y+h*(.473+.087*k),z+sin(q)*w*.518,w*.631,h*.223,w*.69,c,l,q,0)
  }
  root(x,z,w*1.656)
 }
 for(let [x,z,r0] of [[-5.82,-9.461,1.37],[5.83,-8.989,1.587],[7.272,-4.871,1.196],[-7.862,-3.168,1.219]]){
  const y=ground(x,z);
  g.tube([x,y-.11,z],[x+.11,y+1.539*r0,z+.05],.136,.061,0x755039,8);
  for(let i=0;i<17;i++){
   const a=T*i/17,q=r0*(.084+.832*r()),p=[x+q*cos(a),y+r0*(2.108-.632*q+.327*r()),z+q*sin(a)];
   if(i%2===0)line(g,[x+.09,y+.927*r0,z],p,.047,0x775139);
   const s=r0*(.27+.419*r());
   leaf(...p,s,s*(.861+.263*r()),.916*s,mix(0x41834d,0x73a54b,r()),0xb6c950,i*.939)
  }
  root(x,z,r0*1.067)
 }
 // Low irregular clumps on the spit. No additional foreground fringe.
 for(const base of [-22.7,-18.8,-16.2,-9.96,-7.632,9.2,17.647,21.2]){
   const cover=random(8072+floor(base*614));
   for(let j=0;j<9;j++){
    const x=base+3.686*(cover()-.5),z=-12.44-bankbend(x)+cover()*2.415;
    const y=ground(x,z),q=.27+.594*cover();
    if(y<waterLevel+.224)continue;
    leaf(x,y+.119*q,z,q,.659*q,q*.8,0x45874f,0xabc668,base-j,0);
    if(j%3===0)root(x,z,q*1.154)
   }
 }
 W.brushSurface(t,'leaves');t.pigment='summer';t.uvs=paper
}
function shed(o){
 const g=o.part('湖边机库'),a=o.ao;
 const X=2.155,front=-10.116,rear=-14.136;
 const ridge=3.395,eaves=2.264,w=3.023,depth=front-rear;
 const section=(x,y,z)=>[X+x,y,front+z];
 g.box(X,.006,front-.5*depth,w*2+.126,.21,depth+.052,0xb39468);
 g.box(X,-1.476,front-.5*depth,w*2,2.956,depth,0x89785c);
 // Interior rafters continue all the way to the rear wall, visible through
 // the open sliding doors when the little panorama is turned sideways.
 g.box(X,1.048,rear,w*2,2.449,.114,0x34474c);
 // Morning passes through the windows at the back of the workshop.
 // Keep the inside cooler and darker than the cloth wings outside.
 const shadowWood=0x786353,shadeBlue=0x49696a;
 for(let j=0;j<18;j++){
  const x=X+(j-8.5)*.329;
  g.box(x,1.118,rear+.077,.323,2.182,.05,mix(0x3b5158,0x6a6760,.431+.25*sin(2.166*j)))
 }
 for(let i=0;i<2;i++){
  const x=X-1.37+1.85*i;
  g.box(x,1.405,rear+.121,1.536,.847,.069,shadowWood);
  for(let j=0;j<6;j++){
   const xx=x+.483*(floor(j/2)-1),lo=j%2?.995:1.383;
   const p=(dx,y)=>[xx+dx,y+lo,rear+.165];
   g.panel(p(-.211,.041),p(.211,.041),p(.211,.393),p(-.211,.393),j%2?0x467c80:0x85b2ae,j%2?0x86b4a7:0xffeac4);
   if(j%2)g.box(xx,.697,rear+.212,.413,.052,.101,shadeBlue)
  }
  g.box(x,.955,rear+.187,1.71,.072,.242,0x987654)
 }
 for(let j=0;j<4;j++){
  const z=rear+1.068*j+.21;
  g.box(X,2.079,z,w*1.956,.106,.114,0x906d43);
  const t=.57+j*.152,L=.72+.08*j;
  let p=(x,y)=>[X+x, y,z+.047];
  for(let a of [-1,1])line(g,p(a*(1.683+t),1.571),p(a*(1.683+t-L),2.142),.058,0x96603b,6)
 }
 const f0=front-.334;
 for(let a of [-1,1]){
  const d= a<0?X-2.31:X+1.196;
  g.box(d,1.124,f0,.146,2.125,.178,0x996d4d);
  g.box(d,.329,f0+.095,.136,.193,.023,0x5b706d)
 }
 // A bench and a pair of wheels of the same warm wood as the door.
 g.box(X-.491,.663,rear+.773,2.238,.095,.813,0x9f6238);
 for(let x of [-1.481,.466])g.box(X+x,.38,rear+1.012,.126,.613,.145,0x765134);
 for(let j=0;j<2;j++){
  const p=[X-.873+.595*j,.394,front-1.86+j*.314];
  g.patch(21,9,(t,v)=>{const a=t*T,b=v*T,r=.228+.072*cos(b);
   return [p[0]+r*cos(a),p[1]+r*sin(a),p[2]+.089*sin(b),tint(0x202e32,1+.28*sin(a))]})
 }
 g.panel([X-1.51,.118,rear+.183],[X-.423,.118,rear+.183],[X-1.251,.118,front-.031],[X-2.084,.118,front-.031],0x9c8063,0xf2ce95);

 for(let sign of [-1,1]){
  const x=X+sign*w;
  g.box(x,1.159,front-.5*depth,.187,eaves+.072,depth,wall);
  for(let j=0;j<6;j++)g.box(x+.096*sign,1.127,front-.802*j,.118,2.288,.112,cedar);
  g.box(x+.127*sign,.334,front-depth/2,.095,.449,depth,teal);
  // Clinker roof. Three simple panels of warm wood around the skylight.
  const slope=(u,z,lift)=>section(u*sign,ridge-u*.37+lift,z);
  const f=.339,b=-depth-.26;
  g.panel(slope(0,f,0),slope(3.337,f,0),slope(3.337,b,0),slope(0,b,0),sign<0?0x489f93:teal,sign<0?0x87c5a8:0x4ca296);
  g.panel(slope(0,f,-.118),slope(3.337,f,-.118),slope(3.337,b,-.118),slope(0,b,-.118),0x6a4131);
  for(let i=0;i<12;i++){
   const z=f-(f-b)*i/11;
   line(g,slope(.023,z,.017),slope(3.326,z,.017),.026,mix(roof,0x8dccb7,sign<0?.71:.26),6)
  }
  line(g,slope(3.322,f,0),slope(3.322,b,0),.091,deep,8);
  for(let z of [f,b]){
   g.panel(slope(0,z,.043),slope(3.36,z,.043),slope(3.36,z,-.124),slope(0,z,-.124),bone,0xc28549);
   line(g,slope(0,z,.073),slope(3.349,z,.073),.048,roof,9)
  }
  for(let k=0;k<4;k++){
   const z=-k*1.302-.039;
   line(g,slope(0,z,-.122),slope(w,z,-.121),.112,cedar,5);
   line(g,section(sign*w*.96,1.756,z),slope(w-.852,z,-.116),.092,cedar,5)
  }
  for(let j=0;j<2;j++){
   const xx=x+sign*.142,z=front-1.056-1.66*j;
   g.box(xx,1.495,z,.017,.747,1.159,deep);
   for(let i=0;i<4;i++)g.box(xx+.031*sign,1.476+.366*(i%2-.5),z+(floor(i/2)-.5)*.563,.024,.298,.479,0x8dc5c1)
  }
  const wide=sign===1?1.826:.724;
  const door=x-sign*wide*.5;
  g.box(door,1.119,front+.03,wide,2.187,.118,wall);
  const count=sign===1?11:4;
  for(let j=0;j<count;j++){
   const dx=door+((j+.5)/count-.5)*wide;
   g.box(dx,1.191,front+.093,wide/count-.01,1.961,.018,mix(wall,bone,.47+.32*cos(j*1.254)))
  }
  for(let d of [-1,1]){
   g.box(door+d*wide*.461,1.114,front+.136,.071,2.158,.08,cedar);
   line(g,[door+d*wide*.431,2.077,front+.144],[door-d*wide*.431,.155,front+.144],.051,cedar,4)
  }
  g.box(door,.212,front+.175,wide,.187,.038,red)
 }
 const zp=front+.188;
 for(let i=0;i<28;i++){
  const x=(i-13.5)*w*2/28,y=ridge-abs(x)*.371-.034;
  g.box(X+x,(2.102+y)/2,zp-.118,w*2/28-.009,y-2.102,.088,mix(wall,bone,.51+.35*sin(1.685*i)))
 }
 line(g,section(0,ridge+.072,.373),section(0,ridge+.072,-depth-.327),.087,teal,12);
 g.box(X,2.158,zp,6.347,.137,.139,cedar);
 for(let j=0;j<7;j++){
  const x=X+(.293*(j-3));
  g.box(x,2.477,zp,.31,.478,.103,cedar);
  g.box(x,2.472,zp+.068,.237,.35,.049,mix(0x467980,0xc1ede1,.301+.091*j))
 }
 // Small mailbag by the open door, two rolled canvas bundles inside.
 for(let j=0;j<3;j++){
  const x=X+.41+.445*(j===0?0:1),y=.345+floor(j/2)*.452,z=front-.871;
  g.box(x,y,z,.423,.442,.476,0xb4753b);g.box(x,y,z+.234,.397,.068,.036,ochre);
  g.box(x-.071,y,z+.245,.037,.405,.025,0x8a5431);
  g.box(x+.072,y+.064,z+.255,.139,.099,.017,bone,.046)
 }
 for(let j=0;j<2;j++)line(g,section(-1.58,.276+j*.291,-2.78),section(-1.64,.276+j*.291,-1.06),.184,0xd8b277,13);
 const p=X-1.54,z=front+.493;
 g.ball(p,.333,z,.265,.316,.229,varnish(0xd96737,0xfac765,0x7b3927),13,7);
 g.turned(p,.548,z,[[.181,0,cherry],[.179,.044,brass],[.096,.067,cedar],[.145,.134,red]],12);
 g.box(p,.364,z+.218,.228,.131,.024,bone);
 // The shadow sits on the exact apron, without a rectangular lawn insert.
 a.fade(X+.31,.022,front+.101,3.59,1.16,0x32474d,.457,29);
 a.fade(p,.012,z,.473,.288,ink,.544)
}

function varnish(col,bright,shade){
 return (a,b,d,l)=>mix(mix(shade,col,smooth(.15+l*1.14)),bright,.77*smooth((l-.697)*3.106))
}
function stripe(g,X,Y,Z,r,w,c){
 g.patch(28,4,(u,v)=>{
  const a=u*T,h=.504+.41*sin(a)-.198*cos(a),c0=.95+.05*sin(PI*v);
  return [X+r*c0*cos(a),Y+r*c0*sin(a),Z+w*(v-.5),tint(c,.677+.412*h)]
 })
}
// Tubular fuselage, two cambered wings, a raised cockpit with a rolled
// coaming, working prop shaft, streamlined struts and separate wheel hubs.
function biplane(g,prop){
 const belly=0xd3a267;
 const sections=[[-2.39,.028,.113,.697],[-2.25,.087,.122,.696],[-1.85,.116,.144,.711],
  [-1.32,.191,.194,.746],[-.69,.281,.277,.811],[-.285,.379,.337,.866],
  [.313,.432,.409,.884],[.676,.445,.426,.895],[.895,.43,.421,.896],[1.139,.416,.41,.895],[1.251,.345,.357,.895],[1.283,0,0,.895]];
 const fabric=(a,l=0)=>clip(.432+.46*sin(a)-.211*cos(a)+l);
 for(let j=1;j<sections.length;j++){
  const C=j>8?red:j===8?fire:bone;
  g.patch(32,1,(u,v,i)=>{
   const [z,rx,ry,y]=sections[j-1+v];const a=u*T;
   let c=mix(j>=8?cherry:0x965338,C,smooth(fabric(a)*1.413));
   c=mix(c,j>=8?0xff8657:salt,smooth((fabric(a)-.597)*2.657));
   if(j<8&&sin(a)>-.23&&sin(a)<.019&&j>1)c=red;
   return [rx*cos(a),y+ry*sin(a),z,c]
  })
 }
 stripe(g,0,.895,.68,.459,.047,ochre);
 stripe(g,0,.895,.712,.455,.024,bone);
 stripe(g,0,.895,1.171,.405,.019,cherry);
 for(let j=0;j<11;j++){
  const a=j*T/11;g.ball(.418*cos(a),.895+.419*sin(a),1.045,.026,.026,.034,0xbc382b,6,4)
 }
 // An open well with a low seat and wrap-around windscreen.
 g.turned(0,1.155,-.46,[[.232,-.123,0x884129,.368],[.28,.027,cedar,.342],[.264,.083,ochre,.322],[.206,.066,0x793731,.261],[.189,-.039,ink,.25],[0,-.041,ink]],22);
 g.ball(0,1.24,-.608,.191,.182,.083,varnish(0x803d26,cedar,ink),13,7);
 g.patch(16,6,(u,v)=>{
  const a=(u-.5)*PI,b=v*1.51;
  return [.241*sin(a)*cos(b),1.219+.223*sin(b),-.313+.168*cos(a)*cos(b),mix(0x3c94ac,0xccfcff,smooth(.423*sin(a)+.57*v+.263))]
 });
 arc(g,u=>[.242*sin(PI*(u-.5)),1.219+.223*sin(PI*u),-.313],12,.011,ochre);
 // Taper and curl the fabric at the tips instead of ending in boxes.
 function wing(y,z,w,c,dihedral){
  const tip=x=>sqrt(max(.003,1-pow(max(0,(abs(x)-.855)/.145),2)));
  for(let b of [-1,1]){
   g.patch(42,16,(u,v,i)=>{
    const x=b*u*w,edge=tip(u),a=v*T;
    const dome=.083*sin(a)*edge+.043*edge*sin(a)**2;
    const h=y+dihedral*u*u+dome;
    const pin=sin(PI*clip((u-.208)*1.33));
    let tone=u>.899?red:u>.865?bone:c;
    const rib=cos(2*PI*(u*10.5+.125));
    tone=tint(tone,.94+.124*sin(a)+.042*cos(a)-.058*pin+.032*rib-.286*smooth(-sin(a)*2.1));
    return [x,h,z+.495*cos(a)*edge-.133*u*u,tone]
   });
   // Trailing control surface and its two hinge tabs.
   if(w>1.35){
    line(g,[b*w*.48,y+.119+dihedral*.23,z-.398],[b*w*.833,y+.093+dihedral*.7,z-.458],.0099,0xc7935b,5);
    for(const j of [.53,.793])line(g,[b*w*j,y+.092+dihedral*j*j,z-.432],[b*w*j,y+.096+dihedral*j*j,z-.489],.018,ochre,5)
   }
  }
 }
 wing(.657,.136,2.282,0xf4d48a,.137);
 wing(1.635,.347,2.561,bone,.068);
 // Rudder and a cross of tail planes. The fin is painted vermilion.
 g.ball(0,.738,-1.963,.957,.05,.375,varnish(bone,salt,belly),23,6);
 g.ball(0,.953,-2.095,.057,.463,.368,varnish(red,fire,cherry),21,13);
 for(let b of [-1,1]){
  line(g,[b*.06,.873,-2.067],[b*.062,1.359,-2.177],.036,bone,7);
  for(let k of [-1,1]){
    const a=[b*1.609,.743,.106+k*.277],p=[b*1.817,1.672,.303+k*.306];
    line(g,a,p,.033,0x90492b,9);
    line(g,[b*.248,1.153,.206+k*.244],[b*.579,1.612,.359+k*.282],.026,0x754129,7);
    line(g,[b*.432,.655,.122+k*.233],p,.0096,0x614038,4);
    line(g,a,[b*.584,1.647,.362+k*.31],.0083,0x774632,4)
  }
  // Rubber tyres have an actual bore and small recessed hubs.
  const cx=.558*b,cy=.212,cz=.474;
  g.patch(23,10,(u,v)=>{
   const a=u*T,f=v*T,r=.157+.055*cos(f);
   return [cx+.069*sin(f),cy+r*sin(a),cz+r*cos(a),tint(ink,.87+.231*sin(a)+.178*sin(f))]
  });
  line(g,[cx-.051,cy,cz],[cx+.051,cy,cz],.116,ochre,17);
  g.ball(cx+b*.053,cy,cz,.029,.111,.111,bone,13,8);
  g.ball(cx+b*.084,cy,cz,.019,.053,.053,red,11,6);
  for(let s of [-1,1])line(g,[b*.199,.607,.482+s*.351],[cx,cy,cz],.042,0x824429,7)
 }
 line(g,[-.556,.212,.474],[.556,.212,.474],.032,ink,9);
 line(g,[0,.605,-2.058],[0,.116,-2.202],.048,0x975031,7);
 g.ball(0,.111,-2.202,.047,.111,.111,ink,12,9);
 g.ball(0,.111,-2.202,.056,.049,.049,ochre,9,5);
 // The handle is a real axle. Recess the centre of the blades behind it.
 line(g,[0,.895,1.19],[0,.895,1.429],.107,ink,12);
 for(let sign of [-1,1]){
  prop.patch(18,12,(u,v)=>{
   const a=u*T,r=sqrt(max(0,1-(2*v-1)**2));
   const breadth=.09*r*(.7+.49*v),yy=sign*(.026+.782*v);
   return [sign*(breadth*cos(a)+.054*sin(v*PI)),yy,.023*r*sin(a)-.045*sign*v*cos(a)*r,
     tint(v>.87?wheat:0x75402b,.946+.216*sin(a)+.116*cos(a))]
  })
 }
 prop.ball(0,0,.075,.147,.147,.142,varnish(brass,wheat,0x995532),17,8);
 prop.ball(-.041,.069,.194,.045,.026,.019,salt,7,4)
}

function hangFlight(o){
 const g=o.part('信天翁 · 双翼邮机'),prop=o.part('两片桨叶'),shade=o.part('翼影',true);
 const sock=o.part('风向袋'),pole=o.part('气象杆');
 const mains=o.part('双轮触地',true),tail=o.part('尾轮触地',true);
 const k=o.k,roll=o.summer;
 // A common metre scale for the body, propeller, wheels, their ground
 // contacts and touch volumes, including the 320 × 568 portrait.
 const span=roll.scale=.866;
 const heading=[-.683,-.573,-.724,-.649,-.532][k];
 const pivot=[[-.102,-6.678],[.185,-6.618],[-.068,-6.704],[.088,-6.631],[.296,-6.557]][k];
 const little=[-2.086,.0,-9.74],flag=2.522;
 line(pole,[little[0],0,little[2]],[little[0],flag+.069,little[2]],.031,0x7f5738,8);
 pole.ball(little[0],flag+.069,little[2],.076,.076,.076,brass,8,5);
 for(let j=0;j<6;j++){
  const x=little[0],z=little[2];line(pole,[x,j*.212,z],[x,j*.212+.214,z],.055,j%2?bone:red,7)
 }
 for(let s of [-1,1])line(sock,[0,0,0],[-.245,s*.162,0],.013,bone,6);
 for(let j=0;j<5;j++)sock.patch(17,4,(u,v)=>{
  const h=(v+j)/5,c=j%2?bone:red,r=.17-.081*h+.003*sin(10*PI*v);
  return [-.245-1.113*h,r*cos(u*T)-.182*h*h,r*sin(u*T)+.052*sin(5*h),tint(c,.882+.2*cos(u*T)+.039*sin(T*v))]
 });
 biplane(g,prop);
 // Contact shadows for both tyres and the tailwheel; a single wheel
 // cannot "stand in" for the other when the angle changes.
 for(let x of [-.558,.558])mains.fade(x+.021,.013,.012,.168,.25,ink,.778,24);
 tail.fade(.014,.012,.01,.102,.154,ink,.743,17);
 shade.fade(.303,.017,-.18,.597,1.915,0x273d36,.416,22);
 shade.fade(.692,.013,.264,2.74,.609,0x1e4639,.388,24);
 shade.fade(.66,.016,-1.948,1.019,.391,0x274537,.315,24);
 for(let part of [g,prop,shade,mains,tail]){
  const v=part.positions;
  for(let i=0;i<v.length;i++)v[i]*=span
 }
 let yaw=heading,elevation=0,spin=-.564,last=-1,charge=0,throttle=0,progress=0,unfold=.27;
 let start=-1,departure=-1;
 const pos=roll.position=[pivot[0],-.006,pivot[1]];
 function toWorld(x,y,z){
  x*=span;y*=span;z*=span;
  const h=y*cos(elevation)+z*sin(elevation),q=z*cos(elevation)-y*sin(elevation);
  return [pos[0]+x*cos(yaw)+q*sin(yaw),pos[1]+h,pos[2]+q*cos(yaw)-x*sin(yaw)]
 }
 function strike(ray,point,size){
  const dx=point[0]-ray.o.x,dy=point[1]-ray.o.y,dz=point[2]-ray.o.z;
  const l=dx*ray.d.x+dy*ray.d.y+dz*ray.d.z;
  return l>0&&hypot(dx-l*ray.d.x,dy-l*ray.d.y,dz-l*ray.d.z)<size*span
 }
 roll.touch=(ray,t,apply)=>{
  const hit=strike(ray,toWorld(0,.92,.977),.814)||strike(ray,toWorld(0,.812,-.276),.812)||
    strike(ray,toWorld(0,.726,-1.523),.613)||[-1.91,-1.27,-.66,.66,1.27,1.91].some(x=>strike(ray,toWorld(x,1.588,.316),.618));
  if(hit&&apply){start=t;roll.touches++;roll.lastTouch=t}
  return hit
 };
 // The short runway faces across the portrait. Track the real fuselage
 // through wheel release, easing out of the pan before the fly-past.
 // No change to the puzzle lens or saved orbit.
 roll.reset=(v,t)=>{
  if(departure<0&&v.turn!==0)return;
  start=departure=-1;last=t;
  roll.touches=0;throttle=charge=progress=0;spin=-.564;
  roll.power=roll.lift=0;roll.progress=0;
  pos[0]=pivot[0];pos[1]=-.006;pos[2]=pivot[1]
 };
 const duration=3.673;
 roll.begin=t=>{if(k===4&&departure<0&&!roll.reduced){start=t;departure=t;return duration*1000}return 0};
 roll.follow=view=>{
  const {eye,cam,cc}=view,from=eye.position;
  const x=from.x,y=from.y,z=from.z,lens=cam.fov;
  const a=atan2(x,z-view.aim),b=atan2(y-.52,hypot(x,z-view.aim));
  const aim=new cc.Vec3();
  const limit=(n,m,w)=>n<m-w?n:n>m+w?m:m-(m+w-n)**2/(4*w);
  return u=>{
   const blend=fade(.04,.48,u),lift=fade(.23,.937,u);
   const ex=x+.423*lift,ey=y-1.327*lift,ez=z+3.436*lift;
   const bearing=atan2(ex-pos[0],ez-pos[2]);
   const angle=a+(limit(bearing,.403,.215)-a)*blend;
   const height=atan2(pos[1]+span*.921-ey,hypot(ex-pos[0],ez-pos[2]));
   const pitch=b+(-limit(height,.093,.162)-b)*blend;
   eye.setPosition(ex,ey,ez);
   aim.set(ex-17*sin(angle)*cos(pitch),ey-17*sin(pitch),ez-17*cos(angle)*cos(pitch));
   eye.lookAt(aim);
   cam.fov=lens+3.91*lift;
   cam.camera?.update(true)
  }
 };
 g.animate=(n,t,s)=>{
  const dt=last<0?0:clip(t-last,0,.09);last=t;
  const keys=Object.keys(s.initialGoals||{}).filter(v=>s.initialGoals[v]>0);
  const work=keys.length?keys.reduce((q,v)=>q+1-clip((s.goals?.[v]??s.initialGoals[v])/s.initialGoals[v]),0)/keys.length:0;
  const boost=start<0?0:fade(2.58,.823,t-start);
  progress=s.reduced?work:progress+(work-progress)*(1-exp(-dt*2.44));
  const u=departure<0?0:clip((t-departure)/duration);
  const pressure=clip(progress+.76*s.pulse);
  charge=s.reduced?0:clip(max(boost,pressure,u*4));
  throttle+=(charge-throttle)*(1-exp(-dt*(charge>throttle?6.46:3.7)));
  spin+=dt*throttle*28.462;
  unfold=s.reduced?1:clip(.173+.287*progress+.687*throttle+.114*sin(t*1.762));
  const travel=.24*progress+23.918*pow(u,2.376);
  // A taildragger brings up its tail while both main wheels are
  // still rolling. Pitch about their actual axle before lift-off.
  const lift=max(0,travel-2.34);
  elevation=-.065*fade(.62,2.29,travel)+.389*fade(2.47,7.14,travel);
  const gain=.414*(lift>2.33?lift-1.165:lift*lift/4.66);
  yaw=heading-.036*progress;
  pos[0]=pivot[0]+sin(yaw)*travel;
  pos[1]=-.006+span*(.212*(1-cos(elevation))-.474*sin(elevation))+gain;
  pos[2]=pivot[1]+cos(yaw)*travel;
  n.setPosition(...pos);n.setRotationFromEuler(-D*elevation,yaw*D,0);
  roll.spin=spin;roll.hub=toWorld(0,.895,1.418);roll.power=throttle;roll.lift=lift;roll.yaw=yaw;
  roll.elevation=elevation;roll.progress=progress
 };
 prop.animate=(n,t,s)=>{
  n.setPosition(...roll.hub);
  if(n.setRotation){
   const a=-elevation/2,b=yaw/2,d=(s.reduced?t-start<.397&&start>=0?.219:-.564:spin)/2;
   // Local blade spin, then climb attitude, then heading. Rotating the
   // offset around the hub rather than the scene origin prevents wobble.
   const x=cos(b)*sin(a),y=sin(b)*cos(a),z=-sin(b)*sin(a),w=cos(b)*cos(a);
   n.setRotation(x*cos(d)+y*sin(d),y*cos(d)-x*sin(d),z*cos(d)+w*sin(d),w*cos(d)-z*sin(d))
  }else n.setRotationFromEuler(-D*elevation,D*yaw,D*spin)
 };
 for(const [part,y0,z0] of [[mains,.212,.474],[tail,.111,-2.202]]){
  part.opacity=.973;
  part.animate=n=>{
   const [x,y,z]=toWorld(0,y0,z0),h=ground(x,z),space=max(0,y-h-y0*span);
   part.opacity=.973*exp(-22.1*space);
   n.active=part.opacity>.004;
   n.setPosition(x+.323*space,h+.002,z+.076*space);
   n.setRotationFromEuler(0,D*yaw,0)
  }
 }
 shade.animate=n=>{
  // The light comes from well above the lake to the front-left.
  const h=pos[1]+.006;
  shade.opacity=.94*exp(-.823*h)*fade(3.497,1.727,h);n.active=shade.opacity>.004;
  const x=pos[0]+.424*h,z=pos[2]+.09*h;
  n.setPosition(x,ground(x,z)+.007,z);n.setRotationFromEuler(0,D*yaw,0)
 };
 shade.opacity=.94;
 sock.animate=(n,t,s)=>{
  const m=s.reduced?0:t;
  n.setPosition(little[0],flag,little[2]);
  n.setRotationFromEuler(4*sin(m*2.32),34+7*sin(m*1.44)+19*unfold,29-33*unfold);
  n.setScale(.813+.187*unfold,.765+.235*unfold,1)
 };
}


// Keep the sail, the landing flag, an airmail satchel and the little
// parcels distinct even when a goal is rendered at half token size.
W.mailSack=()=>{
 const g=new Shape();
 // The mouth folds back onto the turf. A low oblique letter remains
 // visible both under the playing lens and from beside the hangar.
 const cloth=[
  [ .404,.163,0,0,0x9d271e],[.383,.164,.212,.094,0xb93124],
  [ .306,.177,.337,.153,0xe74524],[.196,.199,.393,.194,0xed4927],
  [ .076,.221,.373,.219,0xfa5632],[-.061,.231,.333,.209,0xf5552c],
  [-.144,.249,.246,.159,0xe94426],[-.224,.243,.116,.102,0xbc2b20],
  [-.26,.251,.123,.091,0xbc2b20],[-.34,.267,.193,.119,0xef4729],
  [-.394,.278,.181,.072,0xff6e3f],[-.409,.267,0,0,0xce3025]
 ];
 g.patch(20,cloth.length-1,(u,v,i,j)=>{
  const [z,y,w,h,dye]=cloth[j],a=u*T,side=cos(a),up=sin(a);
  const f=(.026+.056*fade(.32,.73,v))*cos(5.0*a+.42*v);
  const X=w*side*(1+f)-.107*fade(.412,1,v);
  return [X,max(.008,y+up*h*(1+.63*f)),z+w*.047*sin(3*a),
   tint(dye,.832-.134*side+.193*up+.71*f)]
 });
 // Soft ochre drawstring at the pinch. No dark open hole from above.
 line(g,[-.19,.261,-.235],[.068,.257,-.243],.073,brass,10);
 g.ball(-.055,.32,-.231,.136,.064,.068,0xffcf53,12,6);
 const seal=(x,v)=>[x,.487-.111*v-.109*v*v-.043*(x/.259)**2,-.121+.452*v];
 g.patch(6,6,(u,v)=>[...seal((u-.5)*.528,v),mix(0xfffbe3,0xf9dc9b,v*.632)]);
 for(const b of [-1,1]){
  const p=u=>{const [x,y,z]=seal(.254*b*(1-u),u*.543);return [x,y+.009,z]};
  for(let i=0;i<3;i++)line(g,p(i/3),p((i+1)/3),.017,0xb86b33,6)
 }
 const [x,y,z]=seal(0,.537);
 g.ball(x,y+.025,z,.059,.037,.061,cherry,12,6);
 return g
};
W.airParcel=double=>{
 const g=new Shape(),h=double?.353:.246;
 for(let i=0;i<(double?2:1);i++)g.box(0,(i+.5)*h/(double?2:1),0,.755,h/(double?2:1)-.011,.699,i?0xdc9352:0xc07d43);
 g.box(0,h,.0,.784,.051,.738,0xf7d298);
 for(let s of [-1,1]){
  g.box(.399*s,h*.5,0,.029,h+.052,.066,red);
  g.box(-.124,h*.5,.374*s,.085,h+.053,.026,red)
 }
 g.box(0,h+.033,0,.802,.022,.066,red);
 g.box(-.124,h+.046,.0,.084,.03,.765,red);
 g.box(.154,h+.044,-.173,.223,.016,.187,bone,.117);
 g.box(.158,h+.06,-.181,.172,.015,.078,teal,.117);
 if(double)g.box(.0,h+.077,.146,.789,.043,.047,red);
 return g
};
W.fieldPennant=lane=>{
 const g=new Shape(),c=lane?denim:red;
 line(g,[-.165,.115,.339],[-.165,.26,-.369],.033,bone,8);
 const p=[-.163,.246,-.321];
 tri(g,p,[.32,.23,-.172],[-.163,.201,.022],c,fire,c);
 g.ball(-.165,.265,-.375,.066,.04,.065,brass,9,5);return g
};
W.wingPath=(cells,list,lane)=>{
 const g=new Shape(),mark=lane?0x246898:0xcd4824;
 for(let j=1;j<list.length;j++){
  const a=cells[list[j-1]],b=cells[list[j]],dx=b[0]-a[0],dz=b[2]-a[2];
  const p=(f,v,h)=>[a[0]+f*dx+v*dz,.028+h,a[2]+f*dz-v*dx];
  for(let i=0;i<4;i++){
   const t=.062+.25*i;
   line(g,p(t,0,.0),p(t+.151,0,.0),.035,bone);
   line(g,p(t-.039,0,.012),p(t+.062,0,.012),.029,mark,6);
  }
  for(let s of [-1,1])line(g,p(.429,.092*s,.029),p(.567,0,.029),.033,mark,6);
  if(j===list.length-1){
   const flag=W.fieldPennant(lane),n=g.positions.length/3;
   for(let i=0;i<flag.positions.length;i+=3)g.positions.push(b[0]+.381+flag.positions[i]*.671,b[1]+.227+flag.positions[i+1]*.631,b[2]-.218+flag.positions[i+2]*.662);
   g.colors.push(...flag.colors);for(const i of flag.indices)g.indices.push(i+n)
  }
 }
 return g
};
W.stratus=small=>{
 const g=new Shape();
 for(let i=0;i<7;i++){
  const a=T*i/7,c=mix(0xc1eafb,salt,.54+.419*sin(a));
  g.ball((small?.184:.313)*cos(a),.096+(small?.034:-.035),sin(a)*(small?.181:.307),
   .213,.102,.197,varnish(c,0xfaffff,0x6794ad),10,6)
 }
 if(small)g.ball(0,.202,-.022,.226,.146,.21,varnish(0xe9f7ff,salt,0x93bde1),15,8);
 return g
};
// An airfoil end slice. The low camber leaves enough room even for
// the folded wing, an hourglass and two digits at the same focus depth.
W.wingTray=()=>{
 const g=new Shape();
 g.patch(44,24,(u,t)=>{
  const a=t*T,x=(u-.5)*2.162,b=abs(x);
  const r=sqrt(max(0,1-pow(max(0,(b-.786)/.295),2)));
  const y=.075+.085*r*sin(a),z=.394*r*cos(a)-.044*b*b;
  const light=.76+.243*sin(a)-.051*cos(a);
  const color=b>.966?0xb6763e:b>.925?0xeab769:b>.87?0xc99a5b:0x2b5c62;
  return [x,y,z,tint(color,light)]
 });
 for(let s of [-1,1])g.ball(s*.943,.151,-.021,.037,.022,.039,bone,8,5);
 return g
};
W.summerLight=(cc,own,art,reduced)=>{
 if(!cc.EffectAsset||!cc.Texture2D)return null;
 let fx=cc.EffectAsset.get('qf-highfield');
 if(!fx){
  const def=W.fieldEffect();
  fx=new cc.EffectAsset(def.name);
  Object.assign(fx,{techniques:def.techniques,shaders:def.shaders});fx.onLoaded()
 }
 const tex=own(new cc.Texture2D()),n=128,paper=new Uint8Array(n*n*4),r=random(2912);
 for(let i=0;i<paper.length;i++)paper[i]=floor(256*r());
 tex.reset({width:n,height:n,format:cc.Texture2D.PixelFormat.RGBA8888});
 tex.setFilters(cc.Texture2D.Filter.LINEAR,cc.Texture2D.Filter.LINEAR);
 tex.setMipFilter(cc.Texture2D.Filter.NONE);
 tex.setWrapMode(cc.Texture2D.WrapMode.REPEAT,cc.Texture2D.WrapMode.REPEAT);
 tex.uploadData(paper);
 const shore=own(new cc.Texture2D());
 shore.reset({width:512,height:4,format:cc.Texture2D.PixelFormat.RGBA8888});
 shore.setFilters(cc.Texture2D.Filter.LINEAR,cc.Texture2D.Filter.LINEAR);
 shore.setMipFilter(cc.Texture2D.Filter.NONE);
 shore.setWrapMode(cc.Texture2D.WrapMode.REPEAT,cc.Texture2D.WrapMode.CLAMP_TO_EDGE);
 shore.uploadData(art.summer.ridge);
 const dyes=Array.from({length:3},(_,i)=>{
  const m=own(new cc.Material());
  m.initialize({effectAsset:fx,defines:{FOOTHILL:i===2}});m.setProperty('mainTexture',tex);
  if(i===2)m.setProperty('ridgeMap',shore);
  return m
 });
 const a=new cc.Vec4(),b=new cc.Vec4(),path=new cc.Vec4();
 // The whole extra state is two points and a release time. No canvas,
 // persistent mesh, or input callback outlives departure from the field.
 let down=false,release=-3,lastLevel=0;
 const prints=art.summer.grass={
  pressure:0,
  press(x,z,t){
   if(!down)path.set(x,z,x,z);
   path.z=x;path.w=z;down=true;
  },
  lift(t){
   if(down){down=false;release=t}
  }
 };
 let last=-1;
 function frame(_,t){
  const level=down?1:reduced?0:fade(.515,.006,t-release);
  if((last===t||reduced&&last>=0)&&lastLevel===level&&(!level||!down))return;
  lastLevel=level;prints.pressure=level;
  last=t;const f=art.summer,p=f.position;
  a.set(p[0],p[2],f.power??0,level);
  for(let i=0;i<dyes.length;i++){
   b.set(reduced?0:t,art.summer.k,i,0);
   dyes[i].setProperty('breeze',b);
   if(i===2)continue;
   dyes[i].setProperty('approach',a);
   if(level>0)dyes[i].setProperty('trail',path)
  }
 }
 return {dyes,frame,prints}
};
W.locations.airfield=stage=>{
 const o=space(stage);o.summer={k:o.k,touches:0,air:true};
 horizon(o);field(o);grove(o);shed(o);hangFlight(o);
 return o.finish({summer:o.summer,sky:sky[o.k],fog:mist[o.k],skySlope:1.441,
   scenicFov:shortLens,aim:-4.412,pitch:10.286,distance:18.348,
   yaw:[-3.516,3.972,2.114,-6.301,-3.292][o.k],playPitch:76.3})
};
})(window.WindSpace);
