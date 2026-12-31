/* Mountain bistro. Miniatures for the shared sculptor, seen from +Y.
 * The table surface, contact shadows and special emblems belong to the host. */
(function(W){
'use strict';
const {mix,clip,glaze}=W,{sin,cos,sqrt,PI,pow,max,min,abs,hypot}=Math,T=2*PI;
const enamel=glaze(0x1062d0,0x65c2ff,0x103775,.82),
 white=glaze(0xfff8e6,0xffffff,0xb78b79,.56),
 brass=glaze(0xf6a626,0xffef95,0x9e4613,.97),
 green=glaze(0x43b12e,0xc3ed3b,0x0a593a,.45),
 fruit=glaze(0xe81628,0xff613d,0x910f26,.64),
 grape=glaze(0x7024be,0xb384ff,0x32195e,.63);
function stroke(g,line,width,c,n=5){
 for(let i=1;i<line.length;i++)
  g.tube(line[i-1],line[i],width[i-1]??width,width[i]??width,c,n)
}
function turn(g,a){
 const c=cos(a),s=sin(a),p=g.positions;
 for(let j=0;j<p.length;j+=3){
  const x=p[j],z=p[j+2];p[j]=x*c-z*s;p[j+2]=z*c+x*s
 }
}
// A closed surface between two single poles, with shared profile rings.
function skin(g,n,last,sample){
 let prev=[];
 for(let j=0;j<=last;j++){
  const cur=[],count=j===0||j===last?1:n;
  for(let i=0;i<count;i++)cur.push(g.v(...sample(T*i/n,j/last,j)));
  if(j)for(let k=0;k<n;k++){
   const next=(k+1)%n;
   if(j===1)g.indices.push(prev[0],cur[next],cur[k]);
   else if(j===last)g.indices.push(prev[k],prev[next],cur[0]);
   else g.quad(prev[k],prev[next],cur[next],cur[k])
  }
  prev=cur;
 }
}

// Five slightly unequal lobes curve into a dimple around a green calyx.
function tomato(g){
 const shape=(a,t)=>{
  const b=(t-.5)*PI,v=sin(b),r=max(0,cos(b))**.813;
  const bump=cos(5*a+.33*t)+.177*cos(3*a);
  const w=r*(.953+.044*bump+.071*v);
  const x=cos(a)*w,z=sin(a)*w;
  const y=.59+.603*v+.033*bump*r-.181*max(0,v)**10;
  const pigment=fruit(cos(a)*r,v,sin(a)*r);
  const c=mix(pigment,0xa80e1b,.314*clip((v-.3)*(1-bump)));
  return [x+.022*v,y,z*.936+.073-.079*v,c]
 };
 skin(g,35,17,shape);
 for(let i=0;i<5;i++){
  const a=T*i/5-.46,length=.464+.071*sin(i*7);
  skin(g,8,8,(p,t)=>{
   const s=sin(PI*t)**.61,w=.112*s*cos(p)+.062*t*t,L=t*length;
   const height=1.055+.082*t+.066*s*sin(p)-.021*t*t;
   return [L*cos(a)-w*sin(a),height,L*sin(a)+w*cos(a),
    mix(0x0f5d32,0x97d024,clip(.42+.285*sin(p)+.316*t-.16*cos(a)))]
  })
 }
 stroke(g,[[0,1.01,0],[-.027,1.18,-.063],[-.137,1.251,-.169]],
  [.092,.076,.052],0x34842c,8);
 g.ball(-.138,1.249,-.169,.052,.042,.052,green,7,4);
 const p=shape(-2.633,.752),q=shape(-2.224,.727);
 g.ball(p[0],p[1]+.012,p[2],.096,.039,.069,white,10,5);
 g.ball(q[0],q[1]+.011,q[2],.041,.026,.041,white,7,4)
}

// Basil leaves have a fleshy, furrowed midrib and raised lateral veins.
// The two low leaves meet under the taller central one.
function basil(g){
 const root=[.036,.173,.315];
 const leaves=[[-2.81,1.106,.394,.241],[-.339,1.012,.357,.167],[-1.706,1.399,.484,.475]];
 for(const [angle,length,width,lift] of leaves){
  const u=cos(angle),v=sin(angle);
  function face(t,f,k){
   const w=sin(t*PI)**.726*(1.221-.487*t),spread=width*w*f;
   const axis=t*length+.061*w-.073*f*f*w;
   const b=spread+.092*t*t;
   const y=root[1]+lift*t+w*(.267+.193*k-.134*f*f-.089*(1-abs(f))**5);
   const x=root[0]+u*axis-v*b,z=root[2]+v*axis+u*b;
   const l=clip(.443-.192*x-.151*z+.31*k+.076*cos(13*t+3*abs(f)));
   return [x,y,z,mix(0x096538,0x89df28,l)];
  }
  skin(g,16,15,(p,t)=>face(t,cos(p),sin(p)));
  const at=(t,f)=>{const p=face(t,f,sqrt(max(0,1-f*f)));return [p[0],p[1]+.009,p[2]]};
  stroke(g,[.009,.135,.277,.417,.538,.68,.802,.956].map(t=>at(t,0)),
   [.05,.041,.037,.031,.027,.021,.013,.004],0xb7e550,5);
  for(const side of [-1,1])for(const t of [.259,.457]){
   stroke(g,[at(t,0),at(t+.069,.333*side),at(t+.195,.793*side)],
    [.019,.016,.004],0x9cdb44,4)
  }
 }
 stroke(g,[[.038,.174,.246],[.126,.149,.495],[.326,.095,.697]],
  [.091,.077,.052],0x37812c,8);
 g.ball(.326,.095,.697,.054,.048,.055,green,7,4)
}

// A cut from a round wheel. The holes are depressions in the cheese itself;
// the darker far wall, pale lip and rounded rind are part of the same mesh.
function cheese(g){
 const eyes=[[-.269,-.046,.164],[.312,-.24,.171],[.279,.224,.206],[.63,.001,.089]];
 function top(u,v){
  const q=2*v-1;
  const x=-.915+u*(1.788-.222*q*q)-.067*(1-u)*sqrt(max(0,1-q*q));
  const z=q*(.056+.724*u);
  let y=.541-.035*x+.019*z;
  let color=mix(0xffbe11,0xffed5b,clip(.55-.28*x-.424*z));
  for(const [a,b,r] of eyes){
   const dx=(x-a)/r,dz=(z-b)/r,d=hypot(dx,dz);
   if(d>1.25)continue;
   const depth=clip((1.023-d)*2.04);
   y-=depth*r*.692;
   const bounce=clip(.515+.358*dx+.324*dz);
   color=mix(color,mix(0xad4c0c,0xff9d17,bounce),clip((1.05-d)*3.21));
   color=mix(color,0xffff91,clip(.58-abs(1.045-d)*3.27));
  }
  return [x,y,z,color]
 }
 g.patch(34,27,top);
 const edges=[t=>top(t,0),t=>top(1,t),t=>top(1-t,1),t=>top(0,1-t)];
 const center=g.v(0,0,0,0xb55713);
 for(const [id,edge] of edges.entries()){
  const n=id%2?27:34;
  const rows=[[1,0,0xffda2c],[1.037,.094,0xffbd0a],[1.03,.77,0xffa50d],
   [1.026,.894,0xe7730c],[.973,1,0xb55713]];
  g.patch(n,rows.length-1,(u,v,i,j)=>{
   const [x,y,z,c]=edge(u),[w,d,p]=rows[j];
   const l=clip(.15-.107*x-.159*z);
   return [x*w,y*(1-d),z*w,j?mix(p,0xffef78,l):c];
  });
  const end=g.positions.length/3-n-1;
  for(let i=0;i<n;i++)g.indices.push(end+i,end+i+1,center)
 }
 turn(g,.315)
}

// A rounded blue enamel pot. The upward spout has a rolled lip and a
// recessed opening, and the curved handle leaves a clear gap beside the lid.
function pot(g){
 const body=[[0,0,0x132d60],[.411,.019,0x154998],[.551,.091,0x113e9a],
  [.608,.226,0x0756b0],[.621,.395,0x075ad5],[.562,.572,0x1086e2],
  [.453,.678,0x1a64bf],[.394,.71,0x103474],[.406,.751,0xffe8b5],
  [.425,.788,0xfff5ca],[.414,.816,0x2379e7],[.331,.881,0x197adf],
  [.166,.924,0x0c5eb5],[0,.939,0x124890]];
 skin(g,27,body.length-1,(a,t,j)=>{
  const [r,h,c]=body[j],x=cos(a),z=sin(a);
  return [x*r,h,z*r,mix(c,0xd2f6ff,clip(-.24*x-.218*z+.084)**1.47)];
 });
 g.ball(0,.972,0,.148,.122,.148,brass,13,7);
 const mouth=[[-.25,.231,.007,0,0x185694],[-.424,.287,.004,.239,0x1140b0],
  [-.652,.364,-.011,.217,0x1458c7],[-.794,.521,-.052,.168,0x0377dc],
  [-.855,.67,-.093,.153,0x319af3],[-.926,.758,-.121,.183,0x2ba2fa],
  [-.96,.805,-.126,.192,0xffd98c],[-.967,.837,-.131,.172,0xfff4d4],
  [-.963,.838,-.128,.135,0x13377c],[-.942,.771,-.119,.11,0x10285c],
  [-.894,.699,-.106,0,0x13254e]];
 skin(g,16,mouth.length-1,(a,t,j)=>{
  const [x,y,z,r,c]=mouth[j],s=sin(a),u=cos(a);
  const k=1.14-.73*min(1,t*1.84);
  return [x+r*u*cos(k),y+r*u*sin(k),z+r*s,mix(c,0xe0fffd,clip(.07-.18*s+.102*u))];
 });
 g.patch(21,9,(u,v)=>{
  const a=(u-.5)*PI*1.235,r=.103+.027*cos(2*a),s=sin(a),c=cos(a);
  const b=T*v,y=sin(b),z=cos(b);
  return [.552+c*(.487+r*z),.402+.108*c+y*r,s*(.411+r*z),enamel(c*z,y,s*z)]
 });
 const h=body.slice(4,7).map(([r,y])=>[-r*.736,y-.006,-r*.692]);
 stroke(g,h,[.011,.039,.009],0xc4faff,6);
 turn(g,.206)
}

// A chilled milk bottle, angled to show the shoulder, narrow neck and
// crimped strawberry-red cap. A single sky-blue band lies under the glass.
function bottle(g){
 const lift=.316,f=sqrt(1-lift*lift);
 const at=(t,x,v)=>[x,.623+t*lift+v*f,-t*f+v*lift];
 const rim=[[-.946,0,0xa6ccce],[-.93,.37,0x70b3c8],[-.871,.442,0x98cdde],
  [-.782,.47,0xd7f5f4],[-.69,.476,0xfff8dc],[-.548,.476,0xfffbeb],
  [-.52,.477,0x3eaacc],[-.406,.477,0x4abadb],[-.383,.476,0xfff7df],
  [.181,.462,0xfffae8],[.269,.44,0xfffef9],[.381,.388,0xf5f9f0],
  [.492,.288,0xe2eef1],[.584,.243,0xfff7ee],[.734,.246,0xc8edf4],
  [.759,.287,0x9cc9df],[.812,.289,0xefffff],[.823,.301,0xb4342a],
  [.912,.299,0xe93232],[.957,.28,0xff7162],[.977,.221,0xf23232],[.981,0,0xdf2743]];
 skin(g,24,rim.length-1,(a,u,j)=>{
  const [t,r,c]=rim[j],x=cos(a),v=sin(a),rib=j===18 ? .014*cos(12*a):0;
  const l=clip(.47+.378*v-.28*x+(j>=17 ? .092:0));
  const edge=j>=17?0x822639:0x637eb4;
  let paint=mix(edge,c,clip(.225+.964*l));
  paint=mix(paint,0xffffff,(j>=17 ? .3:.69)*l**7);
  return [...at(t,x*(r+rib),v*(r+rib)),paint];
 });
 const shine=[[-.696,.478],[-.217,.471],[.19,.461],[.351,.398]].map(([t,r])=>at(t,-.31*r,.951*r));
 stroke(g,shine,[.005,.028,.027,.007],0xffffff,6);
 turn(g,.453)
}

// Fluted shortcrust, a rim of custard and a mound of dark bilberries.
// The fruit is built into the same mesh and has real volume under each glint.
function tart(g){
 const shell=[[0,.012,0xbd5c13],[.694,.018,0x9b4112],[.778,.089,0xdb721d],
  [.837,.265,0xf29528],[.846,.343,0xffb737],[.803,.407,0xffcd62],
  [.757,.429,0xffe68a],[.701,.375,0xffefba],[.651,.382,0xfff9d6],
  [.592,.369,0x92215c],[.471,.378,0x702576],[0,.384,0x671861]];
 skin(g,48,shell.length-1,(a,t,j)=>{
  const [r,h,c]=shell[j],flute=cos(12*a),crust=j>0&&j<8;
  const u=cos(a),v=sin(a),w=r+(crust ? .038*flute:0);
  const paint=mix(c,0xa64012,crust?clip(.165-.175*flute+.109*u+.066*v):0);
  return [u*w,h+(crust ? .019*flute:0),v*w,paint]
 });
 for(let i=0;i<7;i++){
  const a=i*T/6+.253,x=i===6?0:.429*cos(a),z=i===6?0:.429*sin(a),
   y=i===6 ? .696:.477+.026*cos(3*a),r=i===6 ? .268:.225+.012*sin(a);
  const pigment=i===2?fruit:grape;
  skin(g,12,8,(p,v)=>{
   const b=(v-.5)*PI,f=cos(b),u=cos(p)*f,w=sin(p)*f,h=sin(b);
   return [x+u*r,y+h*r*.945,z+w*r,pigment(u,h,w)]
  });
  g.ball(x-.34*r,y+.812*r,z-.296*r,.227*r,.137*r,.211*r,white,7,4);
  if(i===6||i===0||i===3){
   skin(g,10,3,(p,t)=>{
    const w=t===0||t===1?0:r*(.21+.061*cos(5*p));
    return [x+w*cos(p),y+r*(.951+.03*t),z+w*sin(p),t===1?0x582375:0x411257]
   })
  }
 }
 for(const d of [-1,1]){
  skin(g,8,8,(a,t)=>{
   const s=sin(PI*t),u=cos(a),v=sin(a);
   return [-.137-(.259+.124*d)*t+.105*s*u,.603+.094*t+.075*s*v,
    -.211-(.279-.152*d)*t-.102*s*u,green(u,v,-u)]
  })
 }
 turn(g,-.136)
}
const models=[tomato,basil,cheese,pot,bottle,tart];
W.registerTokens('bistro',['番茄','罗勒','芝士','蓝壶','牛奶','莓果挞'],(g,k)=>models[k](g));
})(window.WindSpace);
