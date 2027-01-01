/* Small things that live at the lip of the playable surface. These
 * are mesh emitters, with no material copies, timers, event listeners or
 * spare pawns. Reuse the same few nodes for every cascade on a board. */
(function(W){
'use strict';
const {Shape,clip,smooth,tint,mix}=W;
const {cos,sin,PI,hypot,floor,abs,max,min,pow,sqrt,atan2}=Math,T=2*PI,D=180/PI;
const rooms=W.pantrySources??={};
const e=(a,b,x)=>smooth((x-a)/(b-a)),line=(a,b,t)=>a+t*(b-a);
const sun=0xf9c960,butter=0xffeba7,rice=0xfff5d7,wood=0xc17c46,wheat=0xe7ae67,oak=0x7c4333;
const brick=0xbe5440,plum=0x713c46,jade=0x367066,mint=0x88c8ad,sprout=0x9caf4d;
const glass=0x88dbdf,azure=0x4daebe,foam=0xdff5e9,denim=0x384872,night=0x2a3553,violet=0x7a66aa;
const point=(p,q,u)=>[line(p[0],q[0],u),line(p[1],q[1],u),line(p[2],q[2],u)];
const bud=(g,x,y,z,r,c)=>g.ball(x,y,z,r,r,r,c,8,5);
function leaf(g,b,angle,r,h,w,color){
 const a=cos(angle),s=sin(angle);
 g.patch(7,4,(u,v)=>{
  const k=sin(u*PI),d=(v-.5)*w*k,l=r*u;
  return [b[0]+a*l-s*d,b[1]+h*u+.33*abs(h)*k+.47*abs(d),b[2]+s*l+a*d,tint(color,.688+.36*u+.093*sin(PI*v))]
 })
}
function petal(g,x,y,z,r,c,crown=sun,num=5){
 for(let j=0;j<num;j++){
  const a=T*j/num+.237;
  g.ball(x+r*.537*cos(a),y,z+r*.533*sin(a),.415*r,.146*r,.388*r,c,7,4)
 }
 g.ball(x,y+.173*r,z,.372*r,.217*r,.368*r,crown,8,5)
}
function weave(g,x,y,z,size,hue=wheat,hem=oak){
 g.turned(x,y,z,[[.338*size,0,hem],[.554*size,.391*size,hue],[.544*size,.445*size,rice],
  [.446*size,.437*size,hue],[.394*size,.287*size,hem],[0,.245*size,hem]],17);
 for(let i=0;i<2;i++)g.turned(x,y,z,[[size*(.432+i*.071),size*(.122+i*.113),hue],
  [size*(.443+i*.077),size*(.154+i*.116),hem]],18)
}
function twine(g,p,q,w,c=rice){g.tube(p,q,w,w*.927,c,6)}
function fringe(g,count,r,wide,tone,h=.08){
 for(let i=0;i<count;i++){
  const a=T*(i+.12*sin(i*7))/count,R=r*(.63+.224*sin(i*14.26));
  const y=h*sin(i*3.792),q=wide*(.776+.287*sin(1.372*i));
  g.ball(R*cos(a),y,R*sin(a),q,q*1.282,q,i%3?tone:rice,6,4)
 }
}
function curves(g,r,w,hue,f=.782,y=.023){
 g.patch(48,4,(u,v)=>{
  const a=T*u,R=r*(1+.047*cos(a*3)+.03*cos(a*7))-v*w;
  return [R*cos(a),y+.032*sin(v*PI),R*sin(a)*f,tint(hue,1,.79*sin(PI*v)*(.59+.41*sin(3*a+1.2)))]
 })
}
function put(n,x,y,z,r,rx=0,ry=0,rz=0,w=r,d=r){
 if(!(n.active=r>.004))return;
 n.setPosition(x,y,z);n.setScale(r,max(.003,w),max(.003,d));n.setRotationFromEuler(rx,ry,rz)
}
function sockets(socket){
 const nodes=[];
 return {
  mesh(label,build,blend=false){
   const g=new Shape;
   build(g);const n=socket(label,g,blend);
   nodes.push(n);return n
  },
  hide(){for(const n of nodes)n.active=false}
 }
}
// Room- and lane-specific values are made once at the start of the wave.
// The rear centre is reserved for the real goals. A large object works
// from a shoulder and feeds columns in order, never through a goal.
function hint(b){
 if(b.well)return b.well;
 const cells=b.view.cells;
 let side=0,start=6,end=0,sum=0,i=0;
 for(const c of b.entries.values())if(!c.under){
  sum+=c.col-3;start=min(start,c.col);end=max(end,c.col);i++
 }
 side=sum!==0?(sum>0?1:-1):b.index%2?1:-1;
 const x=side<0?cells[0][0]:cells[6][0],p=cells[side<0?0:6],mid=cells[3];
 return b.well={side,x,avg:sum/max(1,i),y:p[1],z:p[2],first:start,last:end,mid}
}
function pulse(b){
 const t=b.progress;
 const rise=e(-.967,-.033,t);
 const q=e(.152,.868,t);
 const presence=(.712+.288*rise)*(1-q)*e(-1,-.601,t);
 return {t,rise,q,presence,lift:sin(PI*e(-.35,.739,t)),wind:sin(PI*e(-.746,.58,t)),sweep:e(-.7,.611,t)}
}
function device(key,setup,first=509,again=378){
 rooms[key]=(v,socket)=>{
  const a=sockets(socket),{animate,flight}=setup(a.mesh,v);
  return {
   animate(b){
    if(!b||!b.live||!b.top||b.progress>=.923){a.hide();return}
    animate(b,hint(b),pulse(b))
   },flight,
   timing(i,big){return max(326,(i===0?first:again)+(big?8:0)-min(3,max(0,i-1))*14)}
  }
 }
}
function path(k,u,p,h,bend=0,twist=0,pitch=0,depth=0){
 const s=sin(PI*u),d=1-u;
 return [line(p[0],k.x,u)+s*bend,line(p[1],k.y+.082,u)+s*h,
   line(p[2],k.edge,u)+s*depth,pitch*s,twist*d,twist*.397*s]
}
function pad(b,k,away=1.739){
 const p=b.view.cells[k.col];return [p[0],p[1]+.045,p[2]-away*k.step]
}
function plume(mesh,theme,width,depth,colors){
 return mesh(theme,g=>{
  g.patch(25,8,(u,v)=>{
   const q=(u-.5)*width,shiver=.09*cos(8*u+.4)+.061*sin(16*u),f=sin(PI*v);
   const c=v>.413&&v<.746?colors[1]:mix(colors[0],colors[1],.8*f);
   return [q,.138*f+.051*sin(6*u)*f+.011,depth*(v-.48)+shiver,tint(c,1,.715*f*sin(PI*u))]
  });
  for(let i=1;i<14;i++){
   const q=i/14-.5;
   g.ball(q*width,.16+.087*sin(q*17),depth*.118+.064*sin(i*1.54),.037+i%4*.021,.042,.054,tint(colors[1],1,.774),6,4)
  }
 },true)
}


// A moving breaker, a waterfall's stationary plunge and the backlit
// current in a limestone cavern have different sources of energy.
device('falls',mesh=>{
 const mist=plume(mesh,'白虹 · 瀑后的小水珠',4.717,1.457,[0x71c9cd,foam]);
 const burst=mesh('掬住飞瀑',g=>{
  for(let i=0;i<14;i++){
   const a=i*2.398,d=.459+.68*abs(sin(i*4.17)),h=.213+.426*(.5+.5*sin(i*7.818));
   g.patch(8,2,(u,v)=>{
    const r=d*u,x=r*cos(a),z=r*sin(a);
    return [x+.036*v,h*sin(PI*u)+.041+.047*v,z,tint(foam,1,.72*sin(v*PI)*sin(u*PI))]
   });
   bud(g,d*.731*cos(a),h*.791+.047,d*.731*sin(a),.047,foam)
  }
 },true);
 return {
  animate(b,m,f){
   const x=clip(m.avg,-2.04,2.04);
   put(mist,x,m.y+.094,m.z-1.224+.539*f.sweep,f.presence,0,-4*m.side,0,.511+.437*f.lift);
   put(burst,x,m.y+.082,m.z-1.01,f.wind,0,10*f.sweep,0,.814+.266*f.lift)
  },
  flight(b,k,u){const [x,y,z]=pad(b,k,1.823);return path(k,u,[.72*x+.28*hint(b).avg,y+.11,z],.51+.143*k.lane,-.175*sin(k.col*3),12,-24)}
 }
},473);
device('atoll',mesh=>{
 const froth=plume(mesh,'松开贝壳的潮边',6.177,.981,[0x77dad9,0xfffbdc]);
 const arc=mesh('回浪沫',g=>{
  for(let j=0;j<17;j++){
   const x=(j-8)*.33,r=.034+.054*abs(cos(j*1.74)),z=.19*sin(j*3.716);
   g.ring(x,.014,z,r,.016,tint(foam,1,.843),12,.851)
  }
 },true);
 return {
  animate(b,m,f){
   const p=.762*m.avg;
   put(froth,p,m.y+.026,m.z-1.386+.621*f.sweep,f.presence,0,3.863*m.side,0,f.lift+.277);
   put(arc,p,m.y+.032,m.z-1.047+.224*f.sweep,f.presence,0,-4*m.side)
  },
  flight(b,k,u){
   const p=pad(b,k,1.342+.143*(k.col%2));p[0]+=.337*cos(4.6*k.col);
   return path(k,u,p,.133,-.113*hint(b).side,18*(k.col%2?1:-1),-13,.212)
  }
 }
},445,358);
device('bluegrotto',mesh=>{
 // A chain of little air bells rolls out of the deep blue. Stay off the
 // sky pass. The actual live surface handles the reflected landing ring.
 const curls=mesh('潮眼 · 折光',g=>{
  curves(g,.873,.078,0x98fff5,.810);
  curves(g,1.167,.047,0x56c9e3,.79,.013);
  g.fade(0,.009,0,1.125,.729,0x3ed5ed,.113,26)
 },true);
 const pearls=mesh('冷泉 · 气泡群',g=>{
  for(let j=0;j<14;j++){
   const a=T*j/14+.36*sin(j*4.161),r=.531+.326*sin(j*16.765);
   const x=r*cos(a),z=.717*r*sin(a),y=.196+.25*(1+sin(j*7.472));
   const s=.045+.085*abs(sin(j*1.999));
   g.ball(x,y,z,s,s*1.069,s,(dx,dy,dz,l)=>{
    const film=.863*pow(abs(l-.6),1.6);
    return tint(mix(0x3086be,0xbefbf8,clip(.58+.384*dy-.18*dz)),1,.12+film)
   },11,8);
   bud(g,x-s*.346,y+s*.74,z+.424*s,.225*s,tint(0xddfff5,1,.759))
  }
 },true);
 return {
  animate(b,m,f){
   const x=clip(m.avg,-2.702,2.702),z=m.z-1.106;
   put(curls,x,m.y+.051,z,(.436+.852*f.sweep)*f.presence,0,-34*f.sweep);
   put(pearls,x,m.y+.058,z+.246*f.sweep,f.presence,0,26*f.sweep+15*b.index,0,(.115+1.09*f.lift)*f.presence)
  },
  flight(b,k,u){
   const m=hint(b),s=sin(PI*u),x=line(k.x,clip(m.avg,-2.702,2.702),.576);
   const curl=(k.lane-1)*.276;
   return [line(x+curl,k.x,u)+.195*sin(u*T)*s,k.y+.082-.228*pow(1-u,3)+.464*s,
    line(m.z-1.106+.062*k.lane,k.edge,u)-.161*s,13*s,curl*91*s,-8*sin(T*u)]
  }
 }
},507,381);
device('lagoon',mesh=>{
 const bed=mesh('潮池 · 珠母',g=>{
  g.turned(0,0,0,[[0,0,denim],[.496,.047,0x80769c,.436],[.592,.154,0xf1bfc6,.488],
   [.563,.193,0xffdfcd,.486],[.415,.129,rice,.391],[0,.082,0xf7a7af]],19);
  fringe(g,9,.76,.055,butter)
 });
 const top=mesh('开贝',g=>{
  g.patch(38,9,(u,v)=>{
   const a=(u-.5)*1.688,r=(.801+.059*cos(u*12*PI))*v;
   return [r*sin(a),.234*v*(1-v)+.066*sin(.5*u*24*PI)*v, r*cos(a),
    mix(0xf0a99b,0xffedcd,.28+.273*v+.306*cos(u*12*PI))]
  })
 });
 return {
  animate(b,m,f){
   const x=m.avg*.937,y=m.y+.043,z=m.z-1.17;
   const t=e(-.766,-.061,f.t)*(1-e(.202,.795,f.t));
   put(bed,x,y,z,f.presence);
   put(top,x,y+.153*f.presence,z-.341*f.presence,f.presence,-134*t)
  },
  flight(b,k,u){const m=hint(b);return path(k,u,[.937*m.avg+.183*(k.lane-1),m.y+.21,m.z-1.153],.687,.283*(k.lane-1),15,8)}
 }
});
device('glasshouse',mesh=>{
 const drops=mesh('檐槽的雨水',g=>{
  for(let j=-1;j<=1;j++){
   const x=.361*j,y=.246*cos(j*2.752),r=j?.069:.113;
   g.turned(x,y,0,[[.004,0,0x449ea9],[r,.097,0x85dbd3],[r*.681,.187,0xd2fced],[0,.341,foam]],9);
   bud(g,x-r*.391,y+.15,r*.743,r*.266,rice)
  }
 });
 const fresh=mesh('嫩芽承雨',g=>{
  for(let i=0;i<7;i++)leaf(g,[0,0,0],i*2.6,.736-.042*i,.075+.183*abs(cos(i*1.47)),.342,i%2?mint:0x609857);
  petal(g,0,.11,.024,.22,rice)
 });
 const wash=mesh('湿木涟漪',g=>{curves(g,.742,.062,0xd9f9f3);curves(g,.549,.04,glass)},true);
 return {
  animate(b,m,f){
   const x=.876*m.avg,y=m.y+.041,z=m.z-1.117,drop=e(-.945,-.134,f.t);
   const y0=1.711*(1-drop*drop);
   put(drops,x,y+y0+.116,z,e(-1,-.811,f.t)*(1-e(-.211,-.028,f.t)));
   put(fresh,x,y,z,f.presence,0,16*f.lift,0,.353+.793*f.lift);
   put(wash,x,y+.046,z,e(-.096,.39,f.t)*(1-e(.457,.83,f.t)))
  },
  flight(b,k,u){const m=hint(b);return path(k,u,[m.avg*.876+.44*(k.lane-1),m.y+.136,m.z-1.18],.399+.112*k.lane,.11*(k.lane-1),0,22)}
 }
},466);


// The paper and willow boats belong to different waters. Canal cargo
// arrives over the gunwale, the reed skiff rocks under a tied leaf,
// and the reef sail snaps taut before a gust lifts the line.
function hull(g,x,hue){
 g.patch(22,8,(u,v)=>{
  const q=u*2-1,angle=PI*v,beam=sin(PI*u);
  return [x*q,.25+.29*q*q-.29*sin(angle)*beam,.369*cos(angle)*beam,
   mix(hue,wood,.32*abs(q)+.55*sin(angle))]
 });
 for(const side of [-1,1])g.patch(22,1,(u,v)=>{
  const q=u*2-1;
  return [x*q,.236+.29*q*q+v*.063,side*.372*sin(PI*u),v?rice:wheat]
 })
}
device('canal',mesh=>{
 const gondola=mesh('花市 · 接舷',g=>{
  hull(g,1.22,denim);
  for(const i of [-1,1]){
   twine(g,[1.14*i,.453,0],[1.29*i,.748,0],.038,denim);
   bud(g,1.29*i,.747,0,.067,sun)
  }
  for(let j=-1;j<=1;j++)g.box(j*.485,.233,0,.197,.084,.544,wood);
  petal(g,-.706,.342,0,.221,brick)
 });
 const wake=plume(mesh,'水巷 · 尾流',2.819,1.46,[azure,foam]);
 return {
  animate(b,m,f){
   const x=m.side*(2.983-1.081*f.sweep);
   put(gondola,x,m.y+.056,m.z-2.554+.192*f.lift,.883*f.presence,11*f.wind,-14*m.side*f.sweep,5*sin(f.sweep*T));
   put(wake,x+.364*m.side,m.y+.037,m.z-2.241,f.presence,0,-13*m.side)
  },
  flight(b,k,u){const m=hint(b),x=m.side*2.164+.421*(k.lane-1);return path(k,u,[x,m.y+.321,m.z-2.312],.844,0,-17*m.side,-22,.238)}
 }
});
device('reedbank',mesh=>{
 const blade=mesh('苇叶 · 载来一滴水',g=>{
  g.patch(19,10,(u,v)=>{
   const a=u*PI,f=sin(a),s=(v-.5)*2;
   return [(u-.5)*1.84,.391-.302*f+.154*s*s*f,.476*s*f,mix(0x658135,0xcbd765,.94*v)]
  });
  for(const j of [-1,1]){
   leaf(g,[.15*j,.177,0],.717*j,.569*j,.368,.147,mint);
   twine(g,[-.211*j,.011,-.374],[-.193*j,.019,.383],.024,wood)
  }
  g.ball(.15,.181,.128,.104,.095,.118,glass)
 });
 const wet=mesh('苇席 · 水纹',g=>{curves(g,1.248,.122,mint,.461);fringe(g,8,1.414,.053,foam)},true);
 return {
  animate(b,m,f){
   const x=clip(m.avg,-2.35,2.35);
   put(wet,x,m.y+.041,m.z-1.881+.422*f.sweep,f.presence);
   put(blade,x,m.y+.121+.262*f.wind,m.z-2.113+.938*f.sweep,f.presence,-17*f.lift,14-32*f.sweep,17*sin(f.sweep*T))
  },
  flight(b,k,u){const m=hint(b);return path(k,u,[clip(m.avg,-2.35,2.35)+(k.lane-1)*.377,m.y+.502,m.z-1.448],.263,.181*sin(k.col*4),39,-12)}
 }
},486);
device('whitesail',mesh=>{
 const canvas=mesh('白帆 · 迎风张开',g=>{
  g.patch(18,12,(u,v)=>{
   const w=1-.931*v,arc=sin(PI*u)*w;
   return [w*(u-.601)*1.496,.11+1.632*v,.388*arc+.161*sin(v*PI),
    mix(u<.046||u>.958||v<.07?brick:rice,foam,.29*arc)]
  });
  twine(g,[0,0,0],[0,1.791,.012],.039,oak);
  twine(g,[-.951,.042,0],[.703,.052,0],.048,wheat);
  g.panel([0,1.572,0],[.533,1.67,.064],[.519,1.687,.037],[0,1.77,0],brick,0xf7845a)
 });
 const wind=mesh('海风兜住缆绳',g=>{
  for(let i=0;i<3;i++)g.patch(22,1,(u,v)=>{
   const f=sin(u*PI);
   return [(u-.5)*2.41,.675+.137*i+.122*f+v*.047*f,(.245-i*.217)+.283*sin(T*u+.491*i),tint(foam,1,.716*f)]
  })
 },true);
 return {
  animate(b,m,f){
   const x=m.side*(2.676-.543*f.sweep);
   put(canvas,x,m.y+.12,m.z-2.351,f.presence,10+24*f.lift,57*m.side*(1-f.sweep),m.side*11*f.wind,f.presence,.29+.773*f.wind);
   put(wind,x*.689,m.y+.091,m.z-1.789+.624*f.sweep,f.lift,-9,22*m.side)
  },
  flight(b,k,u){const m=hint(b);return path(k,u,[m.side*2.263+.14*(k.lane-1),m.y+.78,m.z-1.935],.46,-.312*m.side,58*m.side,-27,.259)}
 }
});
device('millrace',mesh=>{
 const bucket=mesh('磨坊 · 溪水小斗',g=>{
  for(let i=0;i<8;i++){
   const a=T*i/8,c=cos(a),s=sin(a);
   for(const z of [-.223,.223]){
    twine(g,[0,0,z],[.637*c,.637*s,z],.034,wood);
    twine(g,[.548*c,.548*s,z],[.548*cos(a+PI/4),.548*sin(a+PI/4),z],.067,wheat)
   }
   const corner=(r,b,d)=>[r*c-b*s,r*s+b*c,d];
   g.panel(corner(.488,0,-.287),corner(.691,0,-.287),corner(.691,0,.287),corner(.488,0,.287),oak,wheat);
   g.panel(corner(.688,0,-.291),corner(.686,.073,-.291),corner(.686,.073,.291),corner(.688,0,.291),wood,oak)
  }
  twine(g,[0,0,-.313],[0,0,.323],.133,jade)
 });
 const current=plume(mesh,'木叶的碎浪',2.242,1.421,[0x61c8ba,foam]);
 return {
  animate(b,m,f){
   const x=m.x*.879;
   put(bucket,x,m.y+.483,m.z-1.871,.882*f.presence,24,-17*m.side,-m.side*(101*f.sweep+45*b.index));
   put(current,x*.814,m.y+.062,m.z-1.627+.376*f.sweep,f.presence,0,-24*m.side)
  },
  flight(b,k,u){
   const m=hint(b),s=sin(PI*u),p=m.x*.879;
   const angle=PI*min(1,u*2.4);
   return [line(p,k.x,u)-m.side*.383*sin(angle),line(m.y+.615,k.y+.082,u)+.382*s,
    line(m.z-1.779,k.edge,u)+.286*s,20*s,-22*m.side*s,-43*s*m.side]
  }
 }
},498);
device('paddy',mesh=>{
 const grass=mesh('稻田 · 秧苗梳',g=>{
  for(let j=-3;j<=3;j++){
   const x=j*.195;
   leaf(g,[x,0,.023],1.541-.47*j,.183,.496+.15*cos(j*2.531),.126,j%2?0x88b949:0xc4d756);
   leaf(g,[x,0,0],3.752+j*.551,.223,.425+.084*sin(j),.108,mint)
  }
  g.box(0,.024,0,1.471,.091,.134,wheat)
 });
 const beads=mesh('禾尖 · 露珠',g=>{
  for(let i=-4;i<=4;i++)bud(g,i*.163,.469+.163*sin(7.47*i),0,.047+.021*cos(i*1.27),foam)
 });
 return {
  animate(b,m,f){
   const x=clip(m.avg,-2.428,2.428);
   put(grass,x,m.y+.051,m.z-1.011,f.presence,-21*f.lift,0,17*f.wind*m.side);
   put(beads,x,m.y+.136+.232*f.lift,m.z-.989,f.wind,-12*f.lift,0,14*f.wind*m.side)
  },
  flight(b,k,u){const m=hint(b);return path(k,u,[clip(m.avg,-2.428,2.428)+(k.lane-1)*.332,m.y+.482,m.z-1.121],.48,.11*m.side,-11,35)}
 }
},457);

// Room mechanisms. The source accelerates during the clear, releases
// one cohort only, and uses the after-swing to reset itself.
device('clocktown',mesh=>{
 const bells=mesh('报时 · 旋转铜铃',g=>{
  g.turned(0,0,0,[[0,.044,oak],[.361,.033,oak],[.416,.046,sun],[.429,.132,wheat],
   [.298,.171,sun],[.222,.481,wheat],[.156,.53,butter],[0,.552,sun]],24);
  g.turned(0,.155,0,[[.333,0,oak],[.306,.044,wheat]],20);
  twine(g,[0,.403,0],[0,.666,0],.063,oak);
  bud(g,0,.658,0,.102,sun)
 });
 const cam=mesh('正午 · 星轮',g=>{
  g.turned(0,0,0,[[0,0,oak],[.693,.02,oak],[.741,.111,wood],[.732,.139,wheat],[.562,.15,oak],[.511,.15,denim],[0,.146,night]],18);
  for(let j=0;j<12;j++){
   const a=T*j/12;
   g.box(.756*cos(a),.067,.756*sin(a),.263,.151,.157,sun,-a);
   bud(g,.601*cos(a),.159,.601*sin(a),.043,butter)
  }
 });
 return {
  animate(b,m,f){
   const x=m.x*.896,z=m.z-1.896;
   put(cam,x,m.y+.09,z,f.presence,13,-121*f.sweep*m.side);
   put(bells,x,m.y+.292+.132*f.lift,z,f.presence,29+22*f.wind,0,36*m.side*sin(T*f.sweep))
  },
  flight(b,k,u){const m=hint(b);return path(k,u,[m.x*.896+.161*(k.lane-1),m.y+.607,m.z-1.871],.534,-m.side*.332,m.side*84,-18,.376)}
 }
},496,383);
device('bamboo',mesh=>{
 const hatch=mesh('鸣竹 · 鹿威',g=>{
  for(let i=0;i<5;i++){
   const x=-.422+i*.183;
   g.tube([x,.061,0],[x+.197,.104,0],.164,.167,i===2?wheat:0x678746,12);
   g.tube([x+.132,.092,0],[x+.157,.101,0],.179,.176,0xb4bf62,12)
  }
  g.ball(.521,.133,0,.04,.146,.146,oak,11,6);
  leaf(g,[-.27,.078,0],-.534,.597,.176,.289,sprout);
  twine(g,[0,-.24,.273],[0,.052,.273],.066,jade)
 });
 const water=mesh('落入小渠',g=>{
  for(let j=0;j<7;j++){const a=T*j/7;bud(g,.391*cos(a),.068*j,.12*sin(a),.061,glass)}
 });
 return {
  animate(b,m,f){
   const side=m.side,x=m.x*.87,y=m.y+.293,z=m.z-2.051;
   put(hatch,x,y,z,f.presence,0,side<0?-63:-124,18-45*f.wind);
   put(water,x-.261*side,y-.078,z+.525,f.lift,24,-33*side)
  },
  flight(b,k,u){const m=hint(b);return path(k,u,[m.x*.798,m.y+.283,m.z-1.547],.387,-.116*m.side,9,41,-.019)}
 }
});
device('postwood',mesh=>{
 const envelope=mesh('邮袋 · 开封的信',g=>{
  g.box(0,.016,0,1.122,.112,.689,0xedd49f);
  g.panel([-.56,.081,.327],[.551,.081,.327],[.421,.112,-.279],[-.417,.113,-.279],0xffebc6,rice);
  for(let f of [-1,1]){
   twine(g,[.558*f,.09,.333],[0,.115,-.063],.019,wheat);
   twine(g,[.556*f,.107,-.339],[.063*f,.148,-.063],.014,wood)
  }
  g.turned(0,.137,-.04,[[.156,0,brick],[.139,.046,0xea7953],[.098,.051,brick],[0,.055,brick]],12);
  petal(g,0,.192,-.04,.094,butter)
 });
 const stamp=mesh('火漆 · 轻印',g=>{
  g.turned(0,0,0,[[0,0,oak],[.229,.021,plum],[.231,.163,wheat],[.147,.213,sun],
   [.082,.262,oak],[.079,.392,wood],[.207,.493,brick],[.186,.637,brick],[0,.684,0xea7553]],15)
 });
 return {
  animate(b,m,f){
   const x=m.x*.842,z=m.z-1.772,y=m.y+.104;
   put(envelope,x,y,z,f.presence,9+16*f.lift,-18*m.side);
   const strike=e(-.859,-.313,f.t)*(1-e(-.264,.164,f.t));
   put(stamp,x+.265*m.side*f.lift,y+.23+.59*(1-strike),z-.339*(1-strike),f.presence*(1-e(.023,.344,f.t)),12,0,17*m.side*(1-strike))
  },
  flight(b,k,u){
   const m=hint(b);return path(k,u,[m.x*.842+.287*(k.lane-1),m.y+.251,m.z-1.74],.55,-m.side*.159,42*m.side,-49,.221)
  }
 }
},514);
device('windcourt',mesh=>{
 // Exactly seven pleats. A full garden opens one fan rather than
 // forty-nine independent swirls fighting over the same centre.
 const panes=[-1,0,1].map(i=>mesh('四季 · 风页 '+i,g=>{
  g.patch(16,4,(u,v)=>{
   const a=(u-.5)*.829,r=.106+.955*v;
   const c=v>.84?butter:i===-1?0x84bea1:i===0?0xffdaa2:0xd67f56;
   return [r*sin(a),.051*cos(u*8*PI)+.549*v+.031*i,-r*cos(a),tint(c,.877+.129*cos(u*8*PI))]
  });
  for(const s of [-1,1])twine(g,[0,0,0],[s*.426,.547,-.973],.023,wood);
  if(i===0)bud(g,0,.073,0,.137,sun)
 }));
 return {
  animate(b,m,f){
   const open=e(-.941,.073,f.t)*(1-e(.203,.877,f.t));
   for(let i=0;i<3;i++)put(panes[i],.476*m.avg,m.y+.128,m.z-.867,f.presence,13,44*open*(1-i),0)
  },
  flight(b,k,u){
   const m=hint(b),a=(k.col-3)*.365,r=.876;
   return path(k,u,[m.avg*.476+r*sin(a),m.y+.547,m.z-.867-r*cos(a)],.357,.207*sin(a),a*D,-21,.213)
  }
 }
},483,362);
device('bistro',mesh=>{
 const platter=mesh('云尖 · 釉盘',g=>{
  g.turned(0,0,0,[[0,0,oak],[.42,0,wood],[.731,.112,rice],[.766,.153,wheat],[.651,.171,rice],
   [.577,.124,0xd5ddc8],[0,.11,0xfff3d1]],20);
  leaf(g,[.371,.21,0],.692,.316,.071,.164,sprout)
 });
 const lid=mesh('云尖 · 开罩',g=>{
  g.turned(0,0,0,[[0,0,oak],[.531,0,wood],[.613,.06,wheat],[.607,.111,butter],[.519,.137,0x80a39d],
   [.482,.296,0x81afaf],[.353,.461,0xb9d1c8],[.134,.558,foam],[0,.572,foam]],21);
  bud(g,0,.617,0,.113,sun)
 });
 const heat=mesh('香草热气',g=>{
  for(let j=-1;j<=1;j++)g.patch(12,4,(u,v)=>{
   const a=(.076+.03*j)*sin(T*(u+.37*j));
   return [a+.233*j+.163*(v-.5),.621*u,-u*.277,tint(rice,1,.604*sin(PI*u)*sin(PI*v))]
  })
 },true);
 return {
  animate(b,m,f){
   const x=m.x*.866,z=m.z-2.179,y=m.y+.043;
   const open=e(-.711,.012,f.t);
   put(platter,x,y,z,f.presence,12);
   put(lid,x+.479*m.side*open,y+.184+.624*open,z-.528*open,f.presence*(1-e(.011,.54,f.t)),6+40*open,10,33*m.side*open);
   put(heat,x,y+.179,z-.137,f.lift)
  },
  flight(b,k,u){const m=hint(b);return path(k,u,[m.x*.866+(k.lane-1)*.272,m.y+.221,m.z-2.1],.396,.167*m.side,12,-18)}
 }
});


// Wind through plants, paper and fabric. No leaf is a stand-in for a
// pawn. It stays behind, bent by the weight that just left it.
device('lavender',mesh=>{
 const bunches=[-1,1].map(side=>mesh('薰衣草 · 分梳 '+side,g=>{
  for(let i=0;i<4;i++){
   const p=[(i-1)*.193,0,.06*i],f=[p[0]+side*.28,.617+.141*cos(i*4),-.361];
   twine(g,p,f,.021,jade);
   for(let j=0;j<4;j++)g.ball(f[0]+.034*j*side,f[1]+.052*j,f[2]-.043*j,.079,.075,.072,mix(violet,0xcdaced,.228*j),7,4);
   leaf(g,p,PI*i*.416,.229,.35,.133,sprout)
  }
 }));
 return {
  animate(b,m,f){
   for(let i=0;i<2;i++){
    const s=2*i-1;
    put(bunches[i],clip(m.avg,-2,2)+.41*s,m.y+.018,m.z-1.216,f.presence,24,11,-s*(12+38*f.wind))
   }
  },
  flight(b,k,u){
   const m=hint(b),s=k.lane?1:-1;
   return path(k,u,[clip(m.avg,-2,2)+.577*s,m.y+.364,m.z-1.31],.721,.298*s,41*s,-9,-.146)
  }
 }
});
device('citrus',mesh=>{
 const spray=mesh('橘梢 · 含苞',g=>{
  twine(g,[-1.114,0,.01],[.867,.242,.014],.048,oak);
  for(let i=-3;i<=3;i++){
   const b=[.259*i,.147+.026*i,0];
   leaf(g,b,i*2.741,.489,.122,.356,i%2?0x7cab42:jade);
   if(i%2)petal(g,b[0],b[1]+.089,-.097,.178,rice)
  }
  for(let j of [-1,1])bud(g,j*.481,.312,.116,.174,0xffac47)
 });
 const blossom=mesh('橙花 · 飘落',g=>{
  for(let j=-2;j<=2;j++)g.ball(j*.324,.09*cos(2*j),.207*sin(j),.083,.041,.12,rice,8,5)
 });
 return {
  animate(b,m,f){
   const side=m.side,x=m.x*.862,z=m.z-1.671;
   put(spray,x+.216*side*f.wind,m.y+.56-.31*f.wind,z,.927*f.presence,14,-27*side,8*side+17*sin(T*f.sweep));
   put(blossom,x-.322*f.sweep*side,m.y+.566-.382*f.sweep,z+.62*f.sweep,.963*f.lift,22,59*side*f.sweep)
  },
  flight(b,k,u){
   const m=hint(b),s=sin(PI*u);
   return path(k,u,[m.x*.897+.317*(k.lane-1),m.y+.568,m.z-1.499],.269,-.142*m.side,28*m.side,52,.121*s)
  }
 }
},471);
device('glowwood',mesh=>{
 const cap=mesh('树谷 · 萤伞',g=>{
  g.turned(0,0,0,[[.135,.003,wheat],[.073,.274,rice],[.182,.353,wood],[.542,.341,sun],
   [.568,.38,0xffca4a],[.436,.534,0xf29136],[.253,.671,0xd05b3e],[0,.71,0xe37d31]],21);
  for(let j=0;j<7;j++)bud(g,.374*cos(T*j/7),.565,.374*sin(T*j/7),.055,butter);
  for(let i=0;i<5;i++)leaf(g,[0,.006,0],i*T/5,.558,.196,.251,i%2?sprout:mint)
 });
 const stars=mesh('从伞褶里飞出的小灯',g=>{
  for(let i=0;i<10;i++){
   const a=2.4*i,r=.317+.211*sin(a*17);
   const x=r*cos(a),y=.372+.681*r,z=r*sin(a);
   bud(g,x,y,z,.041,tint(0xffff95,1,.97));g.fade(x,y,z,.202,.217,0xffed55,.462,11)
  }
 },true);
 return {
  animate(b,m,f){
   const x=clip(m.avg,-2.265,2.265),y=m.y+.083,z=m.z-1.481;
   put(cap,x,y,z,f.presence,-5,12,-9*m.side*f.wind,f.presence*(1-.448*f.wind+.366*f.lift));
   put(stars,x,y+.732*f.sweep,z+.242*f.sweep,f.wind*1.459,2,102*f.sweep)
  },
  flight(b,k,u){
   const m=hint(b),p=[clip(m.avg,-2.265,2.265)+.276*cos(k.order*2.41),m.y+.586,m.z-1.382];
   return path(k,u,p,.63,.374*cos(k.order*3.16),31,-11,.241*sin(T*u))
  }
 }
},501);
device('library',mesh=>{
 const book=mesh('旧书 · 封底',g=>{
  g.box(0,.083,0,1.471,.094,.963,jade);
  for(let j of [-1,1]){
   g.box(.343*j,.184,0,.679,.132,.873,rice);
   g.box(.343*j,.223,0,.691,.026,.897,wheat)
  }
  g.box(-.134,.269,.371,.151,.026,.73,brick)
 });
 const sheets=[-1,1].map(s=>mesh('旧书 · 翻页 '+s,g=>{
  g.patch(14,7,(u,v)=>[s*.727*u,.111*sin(u*PI),.896*(v-.5),
   mix(0xdea776,rice,.549+.36*sin(PI*u)+.04*cos(v*13))])
 }));
 return {
  animate(b,m,f){
   const x=clip(m.avg,-2.043,2.043),z=m.z-1.487,y=m.y+.064;
   put(book,x,y,z,f.presence);
   for(let i=0;i<2;i++)put(sheets[i],x,y+.256*f.presence,z,f.presence,0,0,(i?1:-1)*(82-75*f.rise+23*f.lift))
  },
  flight(b,k,u){
   const m=hint(b),s=k.lane===1?-1:1;
   return path(k,u,[clip(m.avg,-2.043,2.043)+s*.274,m.y+.342,m.z-1.429],.587,.201*s,61*s,-33,-.107)
  }
 }
});
device('kitehouse',mesh=>{
 const wings=[-1,1].map(s=>mesh('纸折 · 风翼 '+s,g=>{
  const nose=[0,.116,.747],p=[0,.02,-.624],x=[s*.951,.042,-.483],c=[s*.181,.224,-.344];
  g.panel(nose,c,x,[s*.216,.103,.513],0x88b8c9,foam);
  g.panel(nose,p,c,c,denim,0xbcd9de);
  g.panel([s*.903,.057,-.453],c,[s*.177,.241,-.243],[s*.776,.078,-.308],brick,rice)
 }));
 return {
  animate(b,m,f){
   const x=clip(m.avg,-2.447,2.447),fold=e(-.931,-.216,f.t);
   for(let i=0;i<2;i++)put(wings[i],x+.36*f.lift*m.side,m.y+.346+.177*f.lift,m.z-2.671+1.426*f.sweep,
    f.presence,31*(1-f.sweep),17*m.side,(i?1:-1)*(114*(1-fold)+16*f.wind))
  },
  flight(b,k,u){
   const m=hint(b);return path(k,u,[clip(m.avg,-2.447,2.447)+.234*(k.lane-1),m.y+.52,m.z-1.648],.111,-.226*m.side,23,-38,.196)
  }
 }
},443);
device('airfield',mesh=>{
 const canopy=mesh('副伞 · 迎风',g=>{
  g.patch(36,9,(u,v)=>{
   const a=T*u,b=PI*v*.474,r=.653*cos(b)*(1+.083*cos(8*a));
   return [r*cos(a),.621+.526*sin(b)+.036*cos(8*a),r*sin(a),tint(floor(8*u)%2?0xf07a4c:rice,.842+.144*sin(b)+.079*cos(8*a))]
  });
  for(let i=0;i<8;i++)twine(g,[.083*cos(T*i/8),0,.083*sin(T*i/8)],[.69*cos(T*i/8),.641,.69*sin(T*i/8)],.011,wheat);
  g.box(0,.051,0,.359,.154,.276,oak);g.box(0,.079,0,.103,.145,.296,wheat)
 });
 const shade=mesh('绸伞落影',g=>g.fade(0,0,0,.767,.511,0x395135,.331),true);
 return {
  animate(b,m,f){
   const x=clip(m.avg,-2.62,2.62),z=m.z-1.534+.301*f.sweep;
   put(canopy,x+.361*sin(PI*f.sweep),m.y+.197+1.319*(1-f.rise),z,.92*f.presence,0,0,17*sin(T*f.sweep));
   put(shade,x-.19,m.y+.027,z,.781*f.presence)
  },
  flight(b,k,u){
   const m=hint(b);return path(k,u,[clip(m.avg,-2.62,2.62)+.202*(k.lane-1),m.y+.369,m.z-1.344],.217,.235*m.side,29,-7)
  }
 }
},467);

// Light makes a route without adding a second copy of a token.
device('starcape',(mesh,v)=>{
 const scope=mesh('镜尾 · 聚起一颗星',g=>{
  for(let i=0;i<4;i++){
   const a=PI*i/2,l=i%2?.438:.284;
   const p=[l*cos(a),.044,l*sin(a)];
   g.panel(p,[.077*cos(a+PI/2),.097,.077*sin(a+PI/2)],[0,.163,0],p,butter,rice);
   g.panel(p,[-.077*cos(a+PI/2),.097,-.077*sin(a+PI/2)],[0,.163,0],p,sun,rice)
  }
  bud(g,0,.124,0,.117,rice)
 });
 const beam=mesh('星图 · 一束星芒',g=>{
  for(let i=-2;i<=2;i++){
   const x=.129*i;
   twine(g,[0,0,0],[x,.009,-1],.012,tint(butter,1,.692));
   bud(g,x,.014,-1,.032,foam)
  }
 },true);
 const focus=()=>{
  const a=v.art.summer?.angle??.762;
  return [2.63-.834*sin(a),1.357,-5.85-.814*cos(a)]
 };
 return {
  animate(b,m,f){
   const [x,y,z]=focus(),dx=m.avg*.556-x,dz=m.z-1.564-z;
   put(scope,x,y+.116,z,f.presence,0,73*f.sweep);
   put(beam,x,y+.121,z,f.wind,-18,-atan2(dx,dz)*D+180,0,f.wind,(.412+.76*f.sweep)*hypot(dx,dz))
  },
  flight(b,k,u){
   const p=focus(),a=.261*k.lane;
   // A bright ray leaves the eyepiece at its current bearing.
   return path(k,u,p,.047,-.17*sin(a),46,-23,.126)
  }
 }
},512);
device('kilnyard',(mesh,v)=>{
 const slip=mesh('青瓷 · 釉弦',g=>{
  curves(g,.764,.169,0xefffb6,.961,.037);
  curves(g,.482,.073,0x8cf2da,.973,.082)
 },true);
 const stamps=mesh('青瓷 · 旋起的釉滴',g=>{
  for(let i=0;i<12;i++){
   const a=T*i/12,r=.692+.084*sin(7*i);
   g.ball(r*cos(a),.068+.112*sin(11*i),r*sin(a),.047,.088,.057,i%2?rice:mint,7,4)
  }
 });
 return {
  animate(b,m,f){
   const a=(v.art.summer?.angle??0)*D;
   put(slip,2.65,.667,-6.242,f.presence,0,a-123*f.sweep);
   put(stamps,2.65,.823+.213*f.lift,-6.242,f.wind,0,a+137*f.sweep)
  },
  flight(b,k,u){
   const a=(v.art.summer?.angle??0)+k.lane*.769+.648;
   return path(k,u,[2.65+.39*cos(a),.877,-6.242-.39*sin(a)],.239,.188*sin(a),87,-14,.287)
  }
 }
},489);
device('glassbay',mesh=>{
 const chimes=[-1,0,1].map(i=>mesh('风铃 · 回身 '+i,g=>{
  const c=[0x40b7bc,0xf3bc59,0x85c49e][i+1];
  twine(g,[0,.097,0],[0,-.814,.042],.013,oak);
  g.turned(0,-.303,0,[[.221,0,c],[.238,.058,foam],[.207,.195,c],[.094,.28,c],[0,.311,rice]],14);
  bud(g,0,-.376,0,.059,sun);
  g.box(0,-.641,.047,.124,.364,.027,rice);
  g.box(0,-.607,.069,.129,.047,.013,c)
 }));
 return {
  animate(b,m,f){
   for(let i=0;i<3;i++){
    const swing=sin((f.sweep-.037*m.side*i)*T),x=clip(m.avg,-2.185,2.185);
    put(chimes[i],x+.567*(i-1),m.y+1.01,m.z-1.637+.114*(i%2),f.presence,23*abs(swing)+11,0,m.side*swing*22)
   }
  },
  flight(b,k,u){const m=hint(b);return path(k,u,[clip(m.avg,-2.185,2.185)+.56*(k.lane-1),m.y+.51,m.z-1.617],.269,.218*m.side,-26,-17)}
 }
},464);
device('riverlight',mesh=>{
 const lantern=mesh('花灯 · 莲瓣',g=>{
  for(let i=0;i<7;i++){
   const a=T*i/7;
   leaf(g,[0,0,0],a,.723,.267,.297,i%2?0xf89174:0xffbf88)
  }
  g.turned(0,0,0,[[.274,.035,plum],[.252,.127,sun],[.194,.28,rice],[0,.291,butter]],12);
  g.turned(0,.283,0,[[.041,0,sun],[.084,.062,rice],[0,.226,sun]],11)
 });
 const gleam=mesh('花灯 · 漫光',g=>{g.fade(0,.037,0,1.168,.733,0xffb23a,.741);curves(g,.967,.06,sun)},true);
 return {
  animate(b,m,f){
   const x=clip(m.avg,-2.24,2.24)+.411*m.side*f.lift,z=m.z-1.943+.772*f.sweep;
   put(gleam,x,m.y+.055,z,f.presence);
   put(lantern,x,m.y+.079+.086*f.lift,z,f.presence,0,49*f.sweep)
  },
  flight(b,k,u){
   const m=hint(b),a=k.lane*2.4;
   return path(k,u,[clip(m.avg,-2.24,2.24)+.36*cos(a),m.y+.247,m.z-1.432+.275*sin(a)],.683,.228*sin(a),42,-22,.183)
  }
 }
},516);
device('dawnvale',mesh=>{
 const float=mesh('赤岩 · 信风气球',g=>{
  g.patch(28,12,(u,v)=>{
   const a=T*u,r=.531*pow(max(0,sin(PI*v)),.56)*(.812+.28*v);
   return [r*cos(a),.491+1.119*v,r*sin(a),tint(floor(u*8)%2?butter:brick,.791+.216*v+.167*cos(3.92*u))]
  });
  for(let i=0;i<4;i++){const a=PI*i*.5;twine(g,[.164*cos(a),.116,.162*sin(a)],[.24*cos(a),.596,.24*sin(a)],.014,oak)}
  weave(g,0,0,0,.43)
 });
 return {
  animate(b,m,f){
   const x=m.x*.901+.31*f.sweep;
   put(float,x,m.y+.198+.391*(1-f.wind),m.z-2.471+.382*f.sweep,.867*f.presence,28*f.lift,0,-11*m.side)
  },
  flight(b,k,u){const m=hint(b);return path(k,u,[m.x*.907+.17,m.y+.229,m.z-2.144],.258,.253*m.side,17,-19,.168)}
 }
},468);
device('mirrorice',mesh=>{
 const glint=mesh('冰面 · 雪晶',g=>{
  for(let i=0;i<6;i++){
   const a=T*i/6,P=(r,b=0)=>[r*cos(a)+b*sin(a),.007,r*sin(a)-b*cos(a)];
   twine(g,P(.018),P(.693),.023,foam);
   for(const d of [-1,1])twine(g,P(.377),P(.533,d*.143),.014,glass);
   bud(g,...P(.686),.043,rice)
  }
 });
 const sheen=mesh('细冰 · 踏痕',g=>{
  for(let i=0;i<4;i++)g.patch(19,1,(u,v)=>{
   const x=(u-.5)*2.461;
   return [x,.017,.19*x*x+.026*v+.091*i,tint(0xa2fdff,1,.62*sin(u*PI))]
  })
 },true);
 return {
  animate(b,m,f){
   const x=clip(m.avg,-2.217,2.217),z=m.z-1.311;
   put(glint,x,m.y+.073,z,f.presence,0,-92*f.sweep);
   put(sheen,x,m.y+.039,z+.429*f.sweep,f.wind,0,-19*m.side)
  },
  flight(b,k,u){const m=hint(b);return path(k,u,[clip(m.avg,-2.217,2.217)+.24*(k.lane-1),m.y+.036,m.z-1.254],.018,.156*m.side,-54*m.side,4,.257)}
 }
},433,355);

device('summit',mesh=>{
 const pot=mesh('茶室 · 温盏',g=>{
  g.turned(0,0,0,[[0,0,oak],[.245,0,plum],[.411,.166,brick],[.436,.338,brick],[.274,.501,brick],[.306,.551,wheat],[.108,.624,brick],[0,.634,brick]],24);
  bud(g,0,.678,0,.091,sun);
  g.tube([.226,.193,0],[.687,.479,0],.172,.073,brick,11);
  for(let i=0;i<13;i++){
   const p=t=>[-.316-.306*sin(PI*t/13),.297+.221*cos(PI*t/13),0];
   twine(g,p(i),p(i+1),.049,wood)
  }
 });
 const cup=mesh('山居 · 清茶',g=>{
  weave(g,0,0,0,.623,foam,jade);
  g.turned(0,.196,0,[[.263,.035,sprout],[0,.038,0xd39e45]],12);
  leaf(g,[0,.243,0],.853,.164,.031,.087,jade)
 });
 const pour=mesh('沏茶',g=>twine(g,[0,0,0],[0,-1,0],.039,0xfcc553));
 const lip=[0,0,0];
 return {
  animate(b,m,f){
   const left=-m.side,x=m.x*.883,y=m.y+.449+.399*f.wind,z=m.z-2.089;
   const angle=(12-49*f.wind)/D;
   lip[0]=x+left*(.687*cos(angle)-.479*sin(angle))*f.presence;
   lip[1]=y+(.687*sin(angle)+.479*cos(angle))*f.presence;
   lip[2]=z;
   put(pot,x,y,z,f.presence,0,left<0?180:0,angle*D);
   put(cup,x+left*.799,m.y+.041,z,f.presence);
   const flow=e(-.432,-.17,f.t)*(1-e(.011,.257,f.t));
   put(pour,...lip,flow,0,0,0,max(.01,(lip[1]-m.y-.27)*flow))
  },
  flight(b,k,u){const m=hint(b);return path(k,u,[m.x*.883-m.side*.799,m.y+.283,m.z-2.081],.583,.071*m.side,14,-26,.177)}
 }
},496);
device('saltmirror',mesh=>{
 const edge=mesh('星砂 · 晶面',g=>{
  for(let i=-2;i<=2;i++){
   const r=.172+.091*cos(13.53*i),y=.36+.13*sin(7.181*i);
   g.turned(i*.26,0,.139*cos(11*i),[[r,0,0x9494b7],[r*.821,y*.689,0xf1dfd9],[0,y,i%2?foam:0xf7ddff]],5,.116*i)
  }
 });
 const salt=mesh('盐花 · 六角涟漪',g=>{
  for(const f of [1,1.339]){
   for(let i=0;i<6;i++){
    const a=T*i/6,c=T*(i+1)/6;
    twine(g,[f*cos(a),.009,.621*f*sin(a)],[f*cos(c),.009,.621*f*sin(c)],.016,tint(rice,1,.837))
   }
  }
 },true);
 return {
  animate(b,m,f){
   const x=clip(m.avg,-2.272,2.272),y=m.y+.043,z=m.z-1.442;
   put(edge,x,y,z,f.presence,0,11*m.side,0,(.716+.457*f.wind)*f.presence);
   put(salt,x,y-.021,z,f.wind,0,-6*f.sweep)
  },
  flight(b,k,u){
   const m=hint(b),d=k.lane-1;return path(k,u,[clip(m.avg,-2.272,2.272)+d*.314,m.y+.09,m.z-1.232],.189,.21*d,d*54,-19,.178)
  }
 }
},459);
device('cliffmarket',mesh=>{
 // Lift the light pan of an actual beam balance. The second pan
 // stays in the scene as counterweight until the last parcel leaves.
 const post=mesh('果市 · 秤砣',g=>{
  g.turned(0,0,0,[[.343,0,oak],[.381,.072,wood],[.133,.172,wheat],[.043,.824,oak],[0,.862,oak]],13);
  bud(g,0,.841,0,.091,sun)
 });
 const beam=mesh('果市 · 铜梁',g=>{
  g.box(0,0,0,1.396,.063,.073,wheat);
  for(let i of [-1,1]){
   for(let j of [-1,1])twine(g,[.619*i,0,0],[.619*i+.187*j,-.398,0],.014,oak);
   g.turned(.619*i,-.507,0,[[0,0,wood],[.288,.144,wheat],[.236,.154,butter],[0,.077,wood]],16)
  }
 });
 return {
  animate(b,m,f){
   const x=m.x*.81,y=m.y+.091,z=m.z-2.131;
   put(post,x,y,z,f.presence);
   put(beam,x,y+.841*f.presence,z,f.presence,11,0,m.side*(13-36*f.wind+7*f.lift))
  },
  flight(b,k,u){
   const m=hint(b);
   return path(k,u,[m.x*.81-m.side*.611,m.y+.761,m.z-2.102],.471,.178*m.side,14*m.side,-21,.232)
  }
 }
},487);
// Permanent receiving equipment is part of the set. When the short
// routing clock stops the closing lid hides the belt; no spare pawn.
W.northernLanding=(o,station)=>{
 const g=o.part(station?'月台 · 两只滚筒井':'码头 · 提篮的绞座');
 if(!station)pulley(o);
 const sides=station?[-1,1]:[-1];
 for(const d of sides){
  const [x,y,z]=station?counter(d):pivot;
  if(station){
   const screen=o.part('行包 · 滚筒井的翻板',false,(n,t,v)=>{
    const b=v?.supply;
    const fold=b&&b.key==='cloudrail'&&b.top&&opened(hint(b),d)?uncover(b.progress):0;
    n.setPosition(x,y+.02,z-.317);n.setRotationFromEuler(-100*fold,0,0)
   });
   screen.box(0,0,.317,1.181,.062,.633,0x2b7167);
   for(let j=-1;j<=1;j+=2)screen.box(j*.451,.037,.317,.052,.017,.633,wheat);
   for(let j=-1;j<=1;j+=2)screen.box(j*.079,.038,.329,.237,.024,.057,butter,j*-.602)

   g.box(x,.013,z,1.276,.026,.714,0x3c5454);
   for(let j=-1;j<=1;j+=2){
    g.box(x+j*.618,.054,z,.049,.093,.754,oak);
    g.box(x,.032,z+j*.348,1.284,.041,.057,wheat);
    for(let i=0;i<2;i++)bud(g,x+j*.616,.096,z+(i-.5)*.566,.031,butter)
   }
   for(let i=0;i<6;i++){
    const l=z-.268+.108*i;
    g.tube([x-.596,.037,l],[x+.596,.037,l],.051,.051,i%2?0x78978a:0x9caf9d,9)
   }
  }else{
   for(const u of [-.633,.633]){
    g.box(x+u,.098,z+.092,.158,.187,.366,oak);
    g.box(x+u,.203,z,.092,.184,.177,jade);
    bud(g,x+u,.287,z,.069,wheat)
   }
   g.tube([x-.719,y,z],[x+.719,y,z],.056,.056,0x416064,9);
   for(const u of [-.695,.695])bud(g,x+u,y,z,.068,sun)
  }
 }
};
const counter=side=>[side*2.772,.114,-4.373],pivot=[-2.672,.221,-5.059];
const opened=(m,d)=>d<0?m.first<=2||m.side<0:m.last>=4||m.side>0;
const uncover=t=>e(-.966,-.054,t)*(1-e(.596,1,t));
device('cloudrail',mesh=>{
 const gates=[-1,1].map(d=>{
  const roll=mesh('行包 · 滚筒上的传送带',g=>{
   for(let j=0;j<5;j++){
    const z=j*.108-.216;
    g.tube([-.547,0,z],[.547,0,z],.015,.015,0xffdea3,8)
   }
  });
  return {d,roll}
 });
 return {
  animate(b,m,f){
   for(const {d,roll} of gates){
    if(!opened(m,d)){roll.active=false;continue}
    const [x,,z]=counter(d),running=e(-.28,-.062,f.t)*(1-e(.482,.75,f.t));
    put(roll,x,.095,z-.05+.108*((f.sweep*7)%1),running)
   }
  },
  flight(b,k,u){
   const d=k.col===3?hint(b).side:k.col<3?-1:1,[x,y,z]=counter(d);
   const start=[x+.30*(k.lane-1),y+.063,z+.04];
   // Run forward over the sill first, then fan towards the empty columns.
   const s=e(.077,1,u),lift=sin(PI*u);
   return [line(start[0],k.x,s),line(start[1],k.y+.082,u)+lift*(.166+.024*k.lane),
    line(start[2],k.edge,u),-23*lift,d*9*lift,d*4*lift]
  }
 }
},517,382);
// The rudder of the supply tender is also its scoop. The winch
// lives at the left edge of the quay, clear of the passenger gangway.
// Rest position keeps the rim just below the water. It rolls over the
// shaft only after it has cleared the edge. Same curve for net and cargo.
function scoop(b){
 const t=b?.progress??-1,[x,y,z]=pivot;
 const pull=e(-1,.021,t)*(1-e(.604,.979,t));
 const turn=e(-.169,.096,t)*(1-e(.528,.753,t));
 const back=e(.53,.864,t);
 return [x,y-1.676+1.787*pull+.212*turn,
  z-.587-.247*sin(PI*pull)+.624*turn,turn,back]
}
function pulley(o){
 const [x,y,z]=pivot;
 const pose=v=>scoop(v?.supply?.key==='steamer'&&v.supply.top?v.supply:null);
 const basket=o.part('提篮 · 细绳与竹沿',false,(n,t,v)=>{
  const [a,h,b,r]=pose(v);
  n.setPosition(a,h,b);n.setRotationFromEuler(-7+36*r,0,0)
 });
 const curve=(a,u)=>[.563*cos(a)*(.44+.56*u),-.233*(1-u*u),.37*sin(a)*(.44+.56*u)];
 for(let i=0;i<16;i++){
  const a=T*i/16;
  for(let j=0;j<3;j++){
   const p=curve(a,j/3),q=curve(a,(j+1)/3);
   twine(basket,p,q,.011,j===2?oak:rice);
   twine(basket,q,curve(a+T/16,(j+1)/3),j===2?.043:.013,j===2?wheat:butter)
  }
 }
 // Braced cables follow both ends, even on a one-frame cascade.
 for(const side of [-1,1]){
  const arm=o.part('提篮 · 夹臂',false,(n,t,v)=>{
   const [a,h,b]=pose(v),dy=h-y,dz=b-z;
   n.setPosition(x+side*.566,y,z);
   n.setScale(1,hypot(dy,dz),1);
   n.setRotationFromEuler(D*atan2(dz,dy),0,0)
  });
  arm.tube([0,0,0],[0,1,0],.027,.022,0x386870,8);
  arm.tube([0,.91,0],[0,1,0],.038,.038,sun,8)
 }
}
device('steamer',mesh=>{
 const sheet=mesh('笊篱 · 刚刚出水的水帘',g=>{
  for(let i=0;i<9;i++){
   const a=T*i/9;
   g.ball(.467*cos(a),-.127-.109*(i%3),.269*sin(a),.028,.079,.036,i%2?foam:0x82dcd9,7,4)
  }
 },true);
 const flecks=mesh('笊篱 · 向后洒下的水',g=>{
  for(let i=0;i<14;i++){
   const a=T*i/14,r=.311+.287*abs(cos(a*1.77));
   bud(g,r*cos(a),.068+.129*sin(i*4.21),r*sin(a),.028+.019*abs(cos(i)),i%2?foam:0x96dddd)
  }
 });
 return {
  animate(b,m,f){
   const [x,y,z,tilt]=scoop(b),u=e(-.171,.415,f.t),arc=sin(PI*u);
   const drip=e(-.819,-.227,f.t)*(1-e(-.016,.234,f.t));
   put(sheet,x,y-.015,z,drip,0,9*tilt,0,drip*(1+.591*tilt));
   put(flecks,x,y+.261*arc-.238*u,z-.363*u,arc*(.7+.655*u),7,-21*u)
  },
  flight(b,k,u){
   const [x,y,z]=scoop(b);
   // Leave the moving weave from left to right, cross the edge of the
   // landing at full scale, line up with the column before contact.
   const a=e(0,1,u),w=sin(PI*u),d=k.lane-1;
   return [line(x+.326*d,k.x,a),line(y+.107,k.y+.082,u)+w*(.21+.029*k.lane),
    line(z+.141,k.edge,u)+.121*w,-16*w,9*d*w,12*w]
  }
 }
},571,406);
})(window.WindSpace);
