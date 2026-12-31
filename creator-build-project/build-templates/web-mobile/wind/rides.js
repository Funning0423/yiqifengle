/* A short trip between two places. Each model is independent of the
 * chapter scene, resolution, input and save state. +X advances along
 * the route, +Z faces the lens. Attach all parts to one moving root.
 *
 * part.ride(node, seconds, signedSpeed, signedDistance) takes the same
 * clock as the camera. No accumulated angles or private animation loop.
 * Seat points are the top of the cushion. A seated passenger faces +X.
 * Rail heads, water and road are at y=0. For the cable car that plane
 * goes through the grip. For the plane it grazes the belly.
 */
(function(W){
'use strict';
const {Shape,tint,mix,clip}=W;
const {PI,sin,cos,sqrt,hypot,exp,abs,max,min,atan2}=Math,TAU=2*PI,DEG=180/PI;
const sides=[-1,1];
const cream=0xffedc4,bone=0xfff5db,sun=0xffd577,ochre=0xd7984b,brass=0xeab461,
      russet=0xac4a33,red=0xe05e3e,honey=0xecac62,wood=0xb66d3f,oak=0x773f2e,
      leather=0x864a33,ink=0x293844,iron=0x405664,steel=0x94a7a5,
      spruce=0x275658,teal=0x40887f,eau=0x68b3a4,rope=0xe5bf85,midnight=0x202d37;
const lerp=(a,b,t)=>a+(b-a)*t;
function assembly(kind){
 const parts=[];
 function part(label,ride){
  const p=new Shape();
  p.name='沿途 · '+label;
  if(ride)p.ride=ride;
  parts.push(p);return p
 }
 return {kind,parts,part}
}
// Profiles have local axial offset, outside radius, colour and an
// optional second radius. Rolled lips and undercuts catch reflected sky.
function lathe(g,axis,x,y,z,rows,n=20){
 g.patch(n,rows.length-1,(u,v,i,j)=>{
  const [p,r,c,d=r]=rows[j],a=u*TAU,h=sin(a),w=cos(a),k=axis==='y' ? .86-.16*w-.048*h:
   .902+.184*h+.041*w+.081*exp(-((h-.68)**2)*52);
  const col=tint(c,k);
  if(axis==='x')return [x+p,y+r*h,z+d*w,col];
  if(axis==='y')return [x+r*w,y+p,z+d*h,col];
  return [x+r*w,y+d*h,z+p,col]
 })
}
// A soft rectangular cross-section with a coloured edge, viewed from
// above. Rows: height, full length, full breadth, corner radius, tint.
function slab(g,x,z,rows,n=4,cap=true){
 const base=g.positions.length/3,N=(n+1)*4;
 for(const [y,w,d,r,c] of rows){
  for(let side=0;side<4;side++){
   const sx=side===0||side===3?1:-1,sz=side<2?1:-1;
   for(let i=0;i<=n;i++){
    const a=(side+i/n)*PI/2;
    g.v(x+sx*(w/2-r)+r*cos(a),y,z+sz*(d/2-r)+r*sin(a),tint(c,.97-.095*cos(a)+.022*sin(a)));
   }
  }
 }
 for(let i=0;i<N;i++){
  const k=(i+1)%N;
  for(let j=1;j<rows.length;j++){
   const a=base+(j-1)*N;
   g.quad(a+i,a+k,a+k+N,a+i+N)
  }
 }
 for(const j of cap?[0,rows.length-1]:[0]){
  const [y,,,,c]=rows[j],center=g.v(x,y,z,c),a=base+N*j;
  for(let i=0;i<N;i++)g.indices.push(a+i,a+(i+1)%N,center)
 }
}
function seat(g,x,y,z,w,d,paint=leather){
 // Closed squab with piping. Position is shared by the animation anchor.
 slab(g,x,z,[[y-.161,w-.081,d-.094,.081,oak],[y-.126,w,d,.095,paint],
  [y-.049,w,d,.095,paint],[y-.038,w+.008,d+.008,.096,honey],
  [y-.024,w,d,.095,paint],[y,w-.062,d-.071,.081,tint(paint,1.18)]]);
 return [x,y,z]
}
function arch(g,x,y,z,w,d,h,col,edge){
 // A roof rising over the centre line has an underside and rolled ends.
 const p=(u,v,s)=>[x+w*(v-.5),y+h*(1-u*u)-s*.089,z+d*u*.5];
 for(let s=0;s<2;s++){
  g.patch(18,1,(u,v)=>[...p(2*u-1,v,s),tint(col,s ? .62:1.08-.128*u)]);
  g.patch(18,1,(u,v)=>[...p(2*u-1,s,v),tint(edge,1.13-.391*v)])
 }
 for(const f of sides)g.box(x,y-.037,z+f*d/2,w+.014,.101,.046,edge);
}
function lamp(g,x,y,z,r){
 lathe(g,'x',x,y,z,[[-r,0,iron],[-.67*r,.77*r,iron],[-.14*r,r,brass],
  [.19*r,.99*r,brass],[.224*r,.801*r,cream],[.352*r,.54*r,0xfff9d3],[.423*r,0,bone]],16)
}
function parcel(g,x,y,z,w,h,d){
 g.box(x,y+h/2,z,w,h,d,0xd28e51);
 g.box(x,y+h*.49,z,w+.016,.051,d+.016,rope);
 g.box(x,y+h*.5,z,.047,h+.017,d+.016,cream);
 g.box(x+.12*w,y+h+.009,z-.196*d,w*.344,.016,d*.342,bone,.134)
}
// Small stamped envelope, repeated on the vehicles that carry mail.
// The two folds sit on a thin brass plate and stay legible in motion.
function mark(g,x,y,z,s,w){
 const h=w*.63;
 g.box(x,y,z,w+.04,h+.04,.035,brass);
 g.box(x,y,z+s*.022,w,h,.034,bone);
 for(const a of sides)g.tube([x+w*.47*a,y+.43*h,z+s*.039],[x,y-h*.098,z+s*.04],.013,.013,russet,6);
 g.ball(x,y-h*.096,z+s*.053,.045,.044,.016,red,8,4)
}

// Flowers gathered on the way. Buds, rounded leaves and open daisies
// overlap in small, asymmetrical clusters, with no transparent cards.
function flowers(g,x,y,z){
 const stems=[[-.325,.512,.02],[-.153,.633,-.077],[.038,.436,.142],[.19,.619,.063],[.34,.511,-.086]];
 for(const [i,[u,h,v]] of stems.entries()){
  const a=x+u,b=y+h,c=z+v;
  g.tube([x+u*.49,y,z+v*.71],[a,b,c],.018,.009,0x5b894e,5);
  for(const s of sides)g.ball(a+s*.079,b-.14,c+s*.03,.116,.069,.066,s===1?0x8fb85b:0x658947,6,4);
  if(i===2||i===4)g.ball(a,b,c,.113,.123,.111,0xee7847,9,5);
  else{
   for(let k=0;k<6;k++){
    const q=TAU*k/6+i*.39;
    g.ball(a+.092*cos(q),b+.079*sin(q),c-.047*sin(q),.071,.061,.047,bone,6,4)
   }
   g.ball(a,b+.026,c+.036,.069,.07,.067,0xf8bd4f,8,5)
  }
 }
}
function tyre(g,z,s,r,col){
 const rows=[[-.209,.457,ink],[-.254,.694,ink],[-.238,.859,iron],[-.183,.973,ink],[-.11,1,midnight],
  [.108,1,ink],[.188,.972,ink],[.237,.855,0x3a4850],[.244,.724,midnight],[.245,.646,cream],
  [.25,.57,cream],[.251,.521,col],[.20,.471,col],[.20,.219,col],[.297,.171,brass],[.319,0,sun]];
 lathe(g,'z',0,0,z,rows.map(([l,k,c])=>[s*r*l,k*r,c]),64);
 lathe(g,'z',0,0,z,[[s*r*-.211,0,ink],[s*r*-.211,r*.458,ink]],22);
 for(let i=0;i<5;i++){
  const a=TAU*i/5;
  g.ball(.355*r*cos(a),.355*r*sin(a),z+s*.207*r,.072*r,.072*r,.045*r,brass,7,4);
 }
}
function cart(o){
 const g=o.part('山风邮车 · 花箱与驾驶席'),r=.421,axles=[-1.341,1.38];
 g.box(0,.467,0,4.23,.218,1.376,ink);
 slab(g,0,0,[[.52,4.316,1.515,.129,spruce],[.624,4.419,1.616,.171,teal],[.683,4.419,1.616,.171,eau]]);
 for(const x of axles){
  g.tube([x,r,-.901],[x,r,.901],.083,.083,ink,9);
  const wheels=o.part('山风邮车 · '+(x<0?'后轮':'前轮'),(n,t,v,d)=>{
   n.setPosition(x,r,0);n.setRotationFromEuler(0,0,-d/r*DEG)
  });
  for(const f of sides){
   tyre(wheels,f*.919,f,r,eau);
   const lip=(u,l,z)=>[x+l*cos(u*PI),r+l*sin(u*PI),f*z];
   g.patch(24,1,(u,v)=>[...lip(u,.519,.731+.369*v),tint(teal,.87+.32*sin(PI*u))]);
   g.patch(24,1,(u,v)=>[...lip(u,.519-.062*v,1.1),tint(eau,1.13-.43*v)]);
   g.patch(24,1,(u,v)=>[...lip(u,.457,.731+.369*v),spruce])
  }
 }
 for(const f of sides){
  g.box(.016,.438,.898*f,1.571,.077,.34,spruce);
  g.box(.016,.477,.898*f,1.524,.031,.301,wood)
 }
 // Engine bonnet, radiator and two butter-yellow headlamps.
 slab(g,1.441,0,[[.668,1.514,1.404,.146,spruce],[.926,1.56,1.423,.171,teal],
  [1.248,1.44,1.379,.207,teal],[1.303,1.382,1.332,.236,eau],[1.35,1.21,1.182,.231,0x91c2a8]]);
 g.box(2.201,.923,0,.077,.647,.848,brass);
 g.box(2.256,.927,0,.041,.585,.766,ink);
 for(let j=-4;j<=4;j++)g.box(2.282,.925,j*.078,.033,.546,.022,steel);
 g.box(2.289,.595,0,.135,.121,1.878,steel);
 g.box(-2.189,.56,0,.112,.137,1.811,iron);
 for(const f of sides){
  lamp(g,2.112,1.099,.661*f,.158);
  for(let j=0;j<5;j++)g.box(1.372+j*.094,1.092,.708*f,.038,.193,.03,spruce);
  // A completely open cab, with a low brass-edged windscreen frame.
  g.tube([.873,1.29,.679*f],[.692,1.951,.762*f],.036,.03,spruce,8);
  g.box(.092,.802,.783*f,1.026,.296,.093,teal);
  g.box(.092,.957,.783*f,1.033,.053,.099,eau);
  g.tube([.861,1.372,.674*f],[1.023,1.48,.936*f],.017,.021,ink,7);
  g.ball(1.023,1.48,.936*f,.038,.076,.055,steel,9,6)
 }
 g.tube([.692,1.951,-.78],[.692,1.951,.78],.027,.027,brass,8);
 g.box(-.062,.838,0,.496,.297,1.373,oak);
 const p=seat(g,-.062,1.129,0,.59,1.42,0x9a5537);
 g.box(-.381,1.189,0,.147,.653,1.367,leather);
 g.box(-.381,1.507,0,.141,.071,1.371,honey);
 const steering=W.mailSteering?.(g);
 if(!steering){
  g.tube([.844,1.071,.262],[.606,1.465,.262],.033,.033,iron,9);
  function steer(a,r=.179){return [.606+.714*r*sin(a),1.465+.7*r*sin(a),.262+r*cos(a)]}
  for(let j=0;j<16;j++)g.tube(steer(j*TAU/16),steer((j+1)*TAU/16),.02,.021,oak,6);
  for(let j=0;j<3;j++)g.tube(steer(0,0),steer(TAU*j/3),.014,.014,brass,6);
 }
 // Rear load. Slats rest on the guards and retain the parcels.
 g.box(-1.284,.82,0,1.697,.233,1.63,wood);
 for(const f of sides){
  for(let j=0;j<3;j++)g.box(-1.291,.99+j*.157,.777*f,1.719,.144,.082,j===2?honey:0xc5814d);
  for(const a of sides)g.box(-1.29+a*.779,1.122,.833*f,.102,.584,.079,oak);
  g.box(-1.284,1.409,.781*f,1.711,.048,.105,honey);
  mark(g,-1.316,1.169,.83*f,f,.444);
  const x=-1.293+f*.831;
  for(let j=0;j<3;j++)g.box(x,.995+j*.157,0,.065,.146,1.484,wood)
 }
 parcel(g,-1.807,.939,-.315,.435,.617,.626);
 parcel(g,-1.854,.939,.374,.355,.511,.541);
 g.turned(-1.138,.935,.021,[[.289,0,oak],[.383,.455,wood],[.417,.504,honey],[.37,.534,wood],[.016,.502,oak]],14);
 flowers(g,-1.127,1.37,.103);flowers(g,-1.249,1.486,-.151);
 return {seat:[p[0],p[1],.262],steering,floorY:.683,axles,radius:r,track:1.838,cargo:[-1.28,1.425,.047]}
}

function hull(g,skiff){
 // A keel, curved laps, a continuous boot stripe, and an inward
 // returning coaming. Stations meet the deck at a common height.
 const L=skiff?2.47:2.412,Y=.342;
 const breadth=q=>(skiff ? .886:.927)*(q<0?1-(skiff ? .62:.54)*q*q:1-.987*q*q);
 const rim=q=>.485+(q<0 ? .126:.258)*q*q;
 const rows=[
  [0,0,oak],[.48,.091,0x8a4938],[.722,.213,russet],[.813,.313,red],
  [.851,.363,cream],[.882,.405,cream],[.928,.513,skiff?0x915232:spruce],
  [.963,.661,skiff?0xac633d:0x2e7470],[.957,.661,skiff?0x85472e:spruce],
  [.997,.797,skiff?0xbe7241:teal],[.987,.797,skiff?0xa45934:0x34746a],
  [1,.912,skiff?0xd2864a:teal],[1,.954,cream],[1.033,.963,oak],[1.033,1,honey],
  [.903,1,0xf1bc77],[.886,.953,wood],[.872,-1,oak]
 ];
 function just(q,f,j){
  const [w,h,c]=rows[j],low=-.294+.184*q*q;
  return [L*q,h===-1?Y:lerp(low,rim(q),h),breadth(q)*w*f,
   tint(c,(f===1?1.04:.91)*(.978+.059*q-.141*q*q))]
 }
 for(const f of sides){
  g.patch(48,rows.length-1,(u,v,i,j)=>just(2*u-1,f,j));
  for(const q of sides){
   const y=Y-.138,c=q<0?oak:wood,k=g.v(q*L,y,0,c);
   for(let j=0;j<rows.length;j++){
    const a=g.v(...just(q,f,j).slice(0,3),tint(c,.721+j*.021));
    if(j)g.indices.push(k,a-1,a)
   }
   const a=g.v(q*L,Y,0,c);g.indices.push(k,a-1,a)
  }
  // Triangular king plank narrows into the stem.
  g.patch(48,6,(u,v,i,j)=>{
   const q=2*u-1;
   return [L*q,Y+.0023*sin(v*PI*6),f*v*.872*breadth(q),j%2?0xd49358:0xc28554]
  })
 }
 for(let j=1;j<12;j++){
  const q=-1+j/6;
  g.box(L*q,Y+.002,0,.012,.006,1.739*breadth(q),0x9e603b)
 }
 for(const f of sides){
  const q=f<0?-.894:.821;
  g.tube([q*L,Y,0],[q*L,rim(q)+.093,0],.077,.062,oak,10);
  g.tube([q*L-.112,rim(q)+.084,0],[q*L+.112,rim(q)+.084,0],.04,.041,honey,8)
 }
 return {floorY:Y,waterline:0,bow:[L,rim(1),0],stern:[-L,rim(-1),0],beam:breadth(0)*2}
}
function ropeRing(g,x,y,z,r){
 for(let j=0;j<3;j++)lathe(g,'y',x,y+.026*j,z,[[-.019,.696*r,wood],[-.017,.898*r,rope],
  [0,r,honey],[.017,.899*r,cream],[.019,.693*r,rope],[.006,.643*r,wood],[-.019,.696*r,wood]],16)
}
function jack(g,x,y,z,r,f){
 // Four splices wrap the buoy. The ring is open all the way through.
 for(let i=0;i<4;i++){
  const section=(a,b,c)=>g.patch(10,8,(u,v)=>{
   const t=lerp(a,b,u)+i*PI/2,l=v*TAU,w=r*(.795+.205*cos(l));
   return [x+cos(t)*w,y+sin(t)*w,z+f*.205*r*sin(l),tint(c,.901+.13*sin(t)*cos(l)+.132*sin(l))]
  });
  section(-.258,.258,red);section(.258,PI/2-.258,bone)
 }
 for(const a of sides)g.tube([x+a*r*.57,y+r*.67,z],[x+a*r*.69,y+.319,z-f*.11],.015,.015,rope,6)
}
function boom(o,x,y,z,l,paint){
 // A thin fabric pennant with an attached luff and slight twist.
 const p=o.part('邮路旗',(n,t,s)=>{
  const w=.148+.189*clip(abs(s)/3);
  n.setPosition(x,y,z);n.setRotationFromEuler(0,(-.204+w*sin(4.3*t))*DEG,0)
 });
 p.patch(10,2,(u,v)=>[-l*u,(.5-v)*l*.512*(1-u)+.042*sin(4.4*u),
  .052*sin(PI*2.44*u)*u,tint(paint,.951+.131*sin(TAU*u+.67*v))])
}
function sail(o){
 const g=o.part('南风号 · 龙骨与帆具'),a=hull(g,false);
 const post=.436,top=4.365;
 g.box(-1.099,.514,0,.473,.342,1.319,wood);
 const p=seat(g,-1.099,.816,0,.582,1.31,0x975332);
 g.box(-1.762,.496,0,.404,.298,.954,0xc77a3e);
 g.box(-1.762,.646,0,.417,.061,1.016,honey);
 g.tube([-2.401,-.224,0],[-2.401,.738,0],.053,.058,oak,8);
 g.tube([-2.401,.728,0],[-1.611,.956,.168],.047,.039,honey,8);
 parcel(g,-.552,.351,-.397,.421,.391,.463);
 ropeRing(g,1.138,.379,0,.253);
 for(const f of sides){
  jack(g,-.026,.288,1.014*f,.264,f);
  g.tube([post,top-.519,0],[.372,.503,.866*f],.012,.014,rope,6);
  g.tube([.372,.426,.865*f],[.372,.563,.866*f],.029,.023,brass,7)
 }
 g.tube([post,.347,0],[post,top,0],.074,.044,wood,10);
 g.ball(post,top,0,.076,.079,.076,brass,10,6);
 for(const y of [.395,1.57,3.883,4.254]){
  g.tube([post,y,0],[post,y+.068,0],.082,.082,y>2?brass:oak,9)
 }
 // Both sails are cut from strips on the same curved surface. The
 // lower seam follows the spar and clears a standing hat in the aft seat.
 const tack=[post-.061,1.582,-.042],clew=[-2.024,2.349,-.298],head=[post-.054,4.043,-.016];
 const fore=[post+.086,1.023,.057],tip=[2.198,.897,.027],peak=[post+.075,3.786,.018];
 function cloth(A,B,C,main){
  const panel=(a,b,c,d,col)=>g.patch(14,6,(u,v)=>{
   const k=lerp(a,b,u),q=lerp(c,d,v),r=k*(1-q),s=(1-k)*(1-q);
   const billow=4*k*(1-k)*(1-q),t=main ? .414:.346;
   return [A[0]*s+B[0]*r+C[0]*q,A[1]*s+B[1]*r+C[1]*q-.061*billow,
    A[2]*s+B[2]*r+C[2]*q+t*billow+.017*sin(v*PI)*(1-q),
    mix(tint(col,1.028-.066*k-.081*cos(PI*k)-.046*q+.061*sin(v*PI)),main?0x93acaa:0x7195a0,.115*(1-q))]
  });
  const bands=main?[0,.081,.328,.547,.746,.925,1]:[0,.064,.352,.604,.839,1];
  for(let j=1;j<bands.length;j++)panel(0,1,bands[j-1],bands[j],
   j===1?(main?0xdb7444:0xdf9656):j%2?0xfff4d0:0xffe9b9)
 }
 cloth(tack,clew,head,true);cloth(fore,tip,peak,false);
 g.tube(tack,clew,.046,.036,wood,9);
 g.tube(head,clew,.014,.019,rope,5);
 g.tube(peak,[2.331,.662,0],.016,.014,rope,6);
 g.tube(tip,[2.246,.532,.031],.023,.022,oak,6);
 g.tube(clew,[-2.134,.523,-.326],.013,.014,rope,6);
 g.tube([post,top-.128,0],[-1.784,.611,-.542],.011,.014,rope,6);
 boom(o,post,top-.156,0,.686,red);
 return {...a,seat:[p[0],p[1],.262],mast:[post,top,0]}
}

function skiff(o){
 const g=o.part('望湖船 · 竹篷与行李'),a=hull(g,true);
 const roof=(u,v,h=0)=>{
  const theta=u*PI,pr=.997+.019*cos(v*TAU*4);
  return [-2.068+v*1.764,.667+(1.338+h)*sin(theta)*pr,(.672+.136*v+h)*cos(theta)*pr]
 };
 // Woven bands curve over their battens. The open ends remain visible
 // from the landing and are in shadow all the way to the passenger seat.
 for(let j=0;j<8;j++)g.patch(26,4,(u,v)=>{
  const l=sin(u*PI);
  return [...roof(u,(v+j)/8),tint(j%2?0xbf8750:0xd39958,.848+.258*l-.051*cos(v*TAU))]
 });
 g.patch(26,14,(u,v)=>[...roof(u,v,-.061),tint(0x4f3628,.97-.286*sin(u*PI))]);
 for(const x of [0,1]){
  g.patch(26,1,(u,v)=>[...roof(u,x,-.061*v),oak]);
  for(const side of [0,1]){
   const [p,b,d]=roof(side,x);
   g.tube([p,b,d],[p,.359,d*.61],.052,.066,oak,9)
  }
 }
 for(let j=0;j<=4;j++){
  const v=j/4;
  g.patch(26,8,(u,q)=>{
   const r=.043*cos(q*TAU),k=roof(u,v,.012+.041*sin(q*TAU));
   return [k[0]+r,k[1],k[2],tint(j===0||j===4?oak:wood,.872+.18*sin(q*TAU))]
  })
 }
 for(const f of sides){
  g.tube([-2.081,.667,.689*f],[-.294,.667,.824*f],.054,.054,wood,8);
  g.tube([-2.034,.41,.459*f],[-.302,.412,.716*f],.057,.052,oak,9)
 }
 for(const [x,z] of [[-.669,-.223],[-1.421,.143]])parcel(g,x,.361,z,.601,.452,.537);
 // A small folding lantern hung from the near eave.
 const A=roof(.215,.783,.061);
 g.tube(roof(.215,.783,-.02),A,.02,.021,brass,7);
 g.tube(A,[A[0],A[1],A[2]+.301],.027,.023,oak,8);
 const q=o.part('望湖船 · 舱灯',(n,t,s,d)=>{
  n.setPosition(A[0],A[1],A[2]+.284);n.setRotationFromEuler(0,0,3.7*sin(3.4*t)+3.4*sin(TAU*d/3.42))
 });
 q.tube([0,0,0],[0,-.136,0],.015,.015,iron,6);
 lathe(q,'y',0,-.357,0,[[-.24,0,iron],[-.223,.096,oak],[-.186,.124,brass],
  [-.143,.158,russet],[-.09,.179,red],[0,.191,0xff9551],[.096,.178,red],[.154,.149,russet],[.19,.107,oak],[.23,0,brass]],14);
 q.tube([0,-.559,0],[0,-.722,0],.018,.043,red,8);
 g.box(.821,.507,0,.471,.323,1.094,oak);
 const p=seat(g,.821,.796,0,.554,1.089,0x87472e);
 ropeRing(g,1.677,.371,0,.231);
 return {...a,seat:[p[0],p[1],.104],drive:W.skiffDrive(o,g,a)}

}

function train(o){
 const g=o.part('茶山线 · 机车与煤水车'),gauge=1.14,r=.462,crank=.184;
 const drive=[-.375,.706,1.787],axles=[[-3.202,.324],[-2.079,.324],...drive.map(x=>[x,r]),[3.021,.314]];
 const phase=(s,d)=>(s>0?-.818:PI/2-.818)-d/r;
 // All wheels on an axle share a single journal. The left and right
 // crank pins are quartered. The rail surface is the running radius.
 for(const [x,w] of axles){
  const powered=w===r,m=powered?11:8;
  g.tube([x,w,-gauge*.5],[x,w,gauge*.5],.074,.074,iron,9);
  const pair=o.part(x< -1?'煤车轮对':powered?'动轮对':'导轮对',(n,t,v,d)=>{
   n.setPosition(x,w,0);n.setRotationFromEuler(0,0,-DEG*d/w)
  });
  for(const s of sides){
   const hub=gauge*.5*s,mask=powered?0xc05339:iron;
   const rings=[[-.084,w-.086,iron],[-.081,w-.014,iron],[-.071,w,steel],[.049,w,steel],
    [.068,w-.018,steel],[.071,w-.039,ink],[.076,w-.063,mask],[.063,w-.093,mask],[-.082,w-.086,iron]];
   lathe(pair,'z',0,0,hub,rings.map(([z,b,c])=>[s*z,b,c]),64);
   for(let j=0;j<m;j++){
    const a=TAU*j/m,l=w-.084;
    pair.tube([.046*cos(a),.046*sin(a),hub],[l*cos(a),l*sin(a),hub],.04,.024,mask,6)
   }
   pair.ball(0,0,hub+.036*s,.113,.113,.065,mask,10,5);
   pair.ball(0,0,hub+.097*s,.061,.061,.028,steel,9,5);
   if(powered){
    const a=phase(s,0),u=crank*cos(a),v=crank*sin(a);
    pair.tube([0,0,hub+.071*s],[u,v,hub+.084*s],.071,.051,mask,8);
    pair.tube([u,v,hub+.07*s],[u,v,s*(x===drive[2] ? .348:.244)+hub],.04,.039,iron,8);
    pair.ball(u,v,hub+s*(x===drive[2] ? .349:.251),.047,.047,.019,brass,9,5)
   }
  }
 }
 // The coupling bar stays horizontal. The connecting rod pivots at
 // its front crankpin and drives a slider constrained to the cylinder.
 const reach=.846,slideX=(a)=>drive[2]+crank*cos(a)+sqrt(reach*reach-(crank*sin(a))**2);
 for(const s of sides){
  const bar=o.part('茶山线 · 联动杆',(n,t,v,d)=>{
   const a=phase(s,d);n.setPosition(crank*cos(a),r+crank*sin(a),.764*s)
  });
  bar.box(drive[1],0,0,2.169,.077,.048,steel);
  for(const x of drive)bar.ball(x,0,0,.076,.079,.049,0xabb9b2,9,6);
  const arm=o.part('茶山线 · 主连杆',(n,t,v,d)=>{
   const a=phase(s,d),x=drive[2]+crank*cos(a),y=crank*sin(a);
   n.setPosition(x,r+y,.872*s);n.setRotationFromEuler(0,0,atan2(-y,slideX(a)-x)*DEG)
  });
  arm.box(reach/2,0,0,reach,.064,.041,0xced3bd);
  arm.ball(0,0,0,.077,.077,.044,steel,10,6);
  arm.ball(reach,0,0,.059,.059,.048,steel,8,6);
  const slide=o.part('茶山线 · 滑块',(n,t,v,d)=>n.setPosition(slideX(phase(s,d)),r,.872*s));
  slide.box(0,0,0,.12,.118,.059,iron);
  slide.tube([0,0,0],[.609,0,0],.031,.031,steel,8);
  g.box(3.187,.754,.794*s,.296,.516,.158,iron);
  lathe(g,'x',3.184,r,.872*s,[[-.291,0,iron],[-.288,.128,brass],[-.247,.16,iron],[.18,.16,iron],
   [.21,.162,brass],[.246,.154,brass],[.269,.14,steel],[.28,0,ink]],18);
 }
 for(const [x,w,d] of [[1.193,4.745,1.671],[-2.685,2.115,1.565]]){
  g.box(x,.831,0,w-.19,.29,.898,ink);
  g.box(x,.979,0,w,.084,d,iron);
  g.box(x,1.024,0,w+.003,.046,d+.036,x<0?honey:red);
  for(const f of sides){
   g.box(x+f*(w/2-.048),.86,0,.107,.237,d,x<0?teal:russet);
   for(const a of sides){
    const e=x+f*(w/2-.01);
    g.tube([e,.817,a*.55],[e+f*.131,.817,a*.55],.063,.076,steel,9);
    g.ball(e+f*.14,.817,a*.55,.042,.107,.116,iron,10,6)
   }
  }
 }
 g.box(-1.402,.876,0,.67,.093,.161,iron);
 // The short tender has a raised bunker and piles of faceted coal.
 g.box(-2.694,1.348,0,1.896,.591,1.411,spruce);
 for(const s of sides){
  g.box(-2.694,1.516,s*.712,1.935,.625,.079,teal);
  g.box(-2.694,1.828,s*.712,1.968,.073,.092,oak);
  g.box(-2.694+s*.927,1.51,0,.067,.654,1.41,spruce);
  mark(g,-2.694,1.503,s*.761,s,.543)
 }
 for(let j=0;j<4;j++)for(let i=0;i<6;i++){
  const a=i*32.64+j*18.1;
  g.ball(-3.419+i*.29+.035*sin(a),1.701+.083*sin(a+2)+.068*sin(i*.609),-.48+j*.319+.04*cos(a),
   .189,.149,.191,i%3===1?0x384650:0x283744,7,4)
 }
 // Boiler and smokebox. The hot lip is open at the steam attachment.
 const y=1.788;
 g.box(1.783,1.243,0,2.962,.357,1.191,spruce);
 lathe(g,'x',0,y,0,[[.17,.65,spruce],[.254,.674,teal],[2.28,.674,teal],[2.326,.688,brass],
  [2.411,.687,iron],[3.042,.689,ink],[3.126,.672,iron],[3.197,.614,steel],[3.212,.559,ink],[3.222,0,ink]],28);
 for(const x of [.475,1.12,1.931,2.348,2.946]){
  lathe(g,'x',x,y,0,[[-.045,.67,oak],[-.026,.701,x>2.5?iron:brass],[.03,.701,x>2.5?iron:honey],[.044,.67,oak]],26)
 }
 lathe(g,'x',3.224,y,0,[[0,.491,iron],[.035,.456,steel],[.05,.433,ink],[.077,0,iron]]);
 g.box(3.303,y,0,.046,.061,.807,steel);
 lamp(g,3.347,y,0,.14);
 for(let j=0;j<8;j++){
  const a=j*TAU/8;
  g.ball(3.266,y+.464*sin(a),.464*cos(a),.027,.039,.039,brass,7,4)
 }
 for(const f of sides){
  g.tube([.292,1.795,.743*f],[3.119,1.795,.743*f],.026,.026,brass,8);
  for(const x of [.484,1.949,2.964])g.tube([x,y,.617*f],[x,y,.739*f],.021,.021,iron,7);
  lamp(g,3.408,1.181,.691*f,.129)
 }
 lathe(g,'y',1.249,2.381,0,[[0,.29,oak],[.089,.321,brass],[.148,.267,honey],[.356,.267,honey],
   [.44,.241,brass],[.493,.166,brass],[.526,0,cream]],20);
 lathe(g,'y',2.704,2.36,0,[[0,.26,ink],[.138,.282,iron],[.211,.168,ink],[.46,.204,iron],
  [.587,.324,iron],[.665,.342,brass],[.702,.338,iron],[.723,.327,iron],[.723,.263,ink],[.438,.162,midnight],[.399,0,midnight]]);
 // Cab windows are open through both sides. Narrow waist rails leave
 // the seat visible. The cap curves down past the corner posts.
 const cx=-.476;
 g.box(cx,1.229,0,.503,.369,1.373,oak);
 const p=seat(g,cx,1.51,0,.548,1.356,0x8a5036);
 for(const s of sides){
  g.box(cx,1.333,s*.769,1.296,.576,.092,spruce);
  g.box(cx,1.621,s*.764,1.334,.052,.097,brass);
  g.box(cx,2.673,s*.758,1.381,.131,.102,teal);
  g.box(cx+.627*s,1.453,0,.083,.812,1.468,teal);
  g.box(cx+.627*s,2.63,0,.083,.167,1.469,teal);
  for(const f of sides){
   g.box(cx+.606*f,2.123,.743*s,.108,1.167,.102,teal);
   g.box(cx+.607*f,2.117,.687*s,.102,.991,.041,honey)
  }
 }
 g.box(.174,2.154,0,.12,.867,1.098,spruce);
 arch(g,cx,2.787,0,1.706,1.948,.241,spruce,brass);
 return {seat:[p[0],p[1],.317],floorY:1.047,stack:[2.704,3.083,0],gauge,axles,drive,crank,reach}
}

function lift(o){return W.gondola(o)}
function plane(o){
 const g=o.part('风信号 · 单翼邮机'),hub=[2.213,.659,0];
 // Fuselage sections: station, centre height, vertical radius, lateral
 // radius, opening angle. A real hole in the loft forms the cockpit.
 const rows=[[-2.462,.486,0,0,0],[-2.347,.486,.113,.089,0],[-1.838,.509,.166,.148,0],
  [-1.346,.554,.309,.282,0],[-1.073,.589,.424,.44,0],[-.916,.612,.519,.509,.396],
  [-.764,.628,.593,.554,.929],[-.501,.639,.621,.621,1.023],[-.061,.654,.654,.639,1.029],
  [.271,.659,.659,.641,.916],[.389,.659,.659,.642,.665],[.451,.659,.659,.642,0],
  [1.182,.659,.659,.642,0],[1.389,.659,.646,.63,0],[1.494,.659,.609,.625,0],
  [1.93,.659,.609,.621,0],[2.055,.659,.521,.532,0],[2.094,.659,0,0,0]];
 const skin=(i,u)=>{
  const [x,y,h,d,b]=rows[i],a=lerp(b,TAU-b,u),r=cos(a);
  const warm=i>=14?0xe14e37:i===13?ochre:cream;
  let c=mix(tint(warm,.869+.161*r+.054*sin(a)),bone,.205*exp(-((r-.539)**2)*111));
  if(i<13&&r<.054&&r>-.151)c=red;
  return [x,y+h*r,d*sin(a),c]
 };
 for(let j=1;j<rows.length;j++)g.patch(40,1,(u,v)=>skin(j+v-1,u));
 for(let side=0;side<2;side++){
  const guide=(j)=>skin(4+j,side).slice(0,3);
  for(let j=0;j<7;j++){
   const a=guide(j),b=guide(j+1);
   g.tube(a,b,.038,.038,leather,8);
   g.ball(...b,.04,.044,.043,oak,8,4)
  }
  g.patch(7,1,(u,v,j)=>{
   const [x,y,z]=guide(j);
   return [lerp(x,lerp(-.802,.362,u),v),lerp(y,.15,v),lerp(z,(side?-1:1)*.377,v),v?ink:oak]
  })
 }
 for(const [j,x] of [[4,-.802],[11,.362]]){
  const a=g.v(...skin(j,0).slice(0,3),leather);
  g.v(x,.15,-.377,ink);g.v(x,.15,.377,ink);g.indices.push(a,a+1,a+2)
 }
 g.box(-.217,.127,0,1.188,.049,.767,ink);
 g.box(-.368,.325,0,.495,.358,.653,oak);
 const p=seat(g,-.368,.602,0,.529,.732,leather);
 g.box(-.661,.764,0,.127,.52,.741,leather);
 g.patch(18,6,(u,v)=>{
  const a=PI*(u-.5),k=1-.232*v;
  return [.195+.322*cos(a)*k,1.066+.394*v*cos(a),.489*sin(a),
   mix(0x5497ac,0xe4f9ea,clip(.33+.3*v-.3*sin(a)+.217*cos(3.7*a)))]
 });
 for(let i=0;i<16;i++){
  const point=j=>[.195+.247*cos((j/16-.5)*PI),1.066+.394*cos((j/16-.5)*PI),.489*sin((j/16-.5)*PI)];
  g.tube(point(i),point(i+1),.017,.017,brass,6)
 }
 for(let f of sides){
  // The thickness of both the leading edge and trailing tabs falls
  // to zero at the rounded wing tips. A narrow red cuff frames each.
  for(const [span,x,y,l,h,rake,rise,paint] of [
    [3.429,.662,.331,.744,.126,.314,.187,0xffdf95],
    [1.345,-2.046,.546,.467,.061,.11,.042,cream]]){
   const point=(u,v)=>{
    const a=v*TAU,c=cos(a),q=sin(a),round=sqrt(max(0,1-clip((u-.816)/.184)**2));
    const root=1-.24*u;
    const col=u>.911?red:u>.859?bone:paint;
    return [x+round*l*c*root-rake*u*u,y+rise*u*u+round*h*(q*(.815+.224*c)+.251)*root,f*lerp(span>3 ? .477:0,span,u),
     tint(col,.892+.159*q-.019*c+.034*cos(TAU*(12*u+.14)))]
   };
   g.patch(36,22,point);
   if(span>3){
    for(const a of [17,18,19,20,21,22,23,24,25,26,27,28]){
     const A=point(a/36,.377),B=point((a+1)/36,.377);
     g.tube(A.slice(0,3),B.slice(0,3),.009,.009,0xb88043,5)
    }
   }
  }
  // A pair of exhausts and landing struts.
  g.tube([1.733,.422,.521*f],[1.164,.418,.697*f],.072,.069,iron,10);
  g.tube([1.236,.418,.678*f],[1.158,.418,.697*f],.037,.053,ink,9);
  for(const tip of sides)g.tube([.694+.519*tip,.278,.479*f],[.696,-.4,.867*f],.043,.054,iron,8)
 }
 const wheels=o.part('风信号 · 起落架',(n,t,v,d)=>{
  n.setPosition(.696,-.4,0);n.setRotationFromEuler(0,0,-DEG*d/.267)
 });
 for(const f of sides)tyre(wheels,.868*f,f,.267,red);
 g.tube([.696,-.4,-.868],[.696,-.4,.868],.043,.043,iron,8);
 g.tube([-1.817,.412,0],[-2.236,-.521,0],.058,.044,iron,9);
 const tail=o.part('风信号 · 尾轮',(n,t,v,d)=>{
  n.setPosition(-2.236,-.521,0);n.setRotationFromEuler(0,0,-DEG*d/.146)
 });
 for(const f of sides)tyre(tail,.031*f,f,.146,iron);
 // Tapered fin and a three-colour cap on the vertical rudder.
 g.patch(26,22,(u,v)=>{
  const r=sqrt(max(0,1-(v*2-1)**2)),a=u*TAU;
  const c=v>.846?red:v>.739?bone:0xd74b32;
  return [-1.871-.387*v+.478*cos(a)*r,.357+1.326*v,.081*sin(a)*r,tint(c,.82+.19*sin(a)+.094*v)]
 });
 for(const f of sides)g.ball(-2.097,1.086,.079*f,.119,.116,.011,cream,12,5);
 lathe(g,'x',0,.659,0,[[1.416,.629,russet],[1.459,.654,brass],[1.511,.654,honey],[1.532,.607,russet]],28);
 lathe(g,'x',2.067,.659,0,[[0,.52,red],[.047,.491,russet],[.053,.441,ink],[.067,.141,ink],[.131,.124,iron]],28);
 for(let j=0;j<9;j++){
  const a=TAU*j/9;
  g.ball(2.136,.659+.33*sin(a),.33*cos(a),.029,.056,.062,steel,8,5)
 }
 const prop=o.part('风信号 · 木桨',(n,t,s,d)=>{
  n.setPosition(...hub);n.setRotationFromEuler(DEG*(17.24*t+1.14*d),0,0)
 });
 for(const f of sides)prop.patch(14,17,(u,v)=>{
  const a=TAU*u,b=sqrt(max(0,1-(2*v-1)**2)),w=cos(a)*b;
  return [.037*sin(a)*b-.041*f*w,.041*f+1.067*v*f,.113*f*w+.059*sin(v*PI)*f,tint(v>.835?sun:oak,.887+.184*sin(a))]
 });
 lathe(prop,'x',0,0,0,[[-.084,.126,iron],[.011,.211,brass],[.122,.171,red],[.192,.114,red],[.23,0,cream]],22);
 return {seat:p,floorY:.1515,hub,groundY:-.667,wingSpan:6.858,tail:[-2.172,1.583,0]}
}

// Conservative swept bounds in model units, including rowing and the
// propeller tips. Height is the highest y, not the vertical extent.
// Use spanY / center for framing, especially for the hanging cabin.
const volume={
 cart:[-2.245,2.357,0,2.259,1.1],
 sail:[-2.459,2.412,-.294,4.444,1.069],
 skiff:[-2.47,2.47,-.307,2.081,1.28],
 train:[-3.915,3.738,0,3.083,1.034],
 lift:[-2.14,2.153,-3.648,.466,1.118],
 plane:[-2.581,2.443,-.667,1.768,3.429]
};
W.journeyRide=function(kind){
 if(!Object.prototype.hasOwnProperty.call(volume,kind))throw Error('未识别的沿途交通工具 '+kind);
 const [tail,nose,minY,height,side]=volume[kind],o=assembly(kind);
 const fittings={cart,sail,skiff,train,lift,plane}[kind](o);
 return {kind,parts:o.parts,length:nose-tail,width:side*2,height,minY,spanY:height-minY,
  center:[(tail+nose)/2,(minY+height)/2,0],bounds:[[tail,minY,-side],[nose,height,side]],...fittings}
};
})(window.WindSpace);
