/* The letter, the two plugs of wax and the part of the cotton which
 * stays white have the same five-petal relief. The cut follows the joint
 * right through the central seed. Each half can travel on its own. */
(function(W){
'use strict';
const {sin,cos,PI,max,abs}=Math,T=2*PI;
const {mix,tint,Shape}=W,{mount,slab}=W.breakfast;
const honey=0xf19a2c,cedar=0x8d4429,shade=0x572e26,cut=0xd8914b;
const pine=0x326154,linen=0xfff5cf,navy=0x204864;
const dye=site=>site==='dyebrook';
const yaw=.53,radius=.445,half=.263;
function bisect(g,src,x,y,z,side){
 // Clip actual triangles. Flattening every outside vertex to the middle
 // would leave a raised fin between the two shells when seen edge-on.
 const p=src.positions,c=src.colors,A=src.indices,out=new Map,cut=new Map;
 const value=(i)=>p[3*i]*side;
 const add=i=>{
  if(!out.has(i))out.set(i,g.v(x+p[3*i],y+p[3*i+1],z+p[3*i+2],c.slice(4*i,4*i+4)));
  return out.get(i)
 };
 function meet(a,b){
  if(value(a)===0)return add(a);
  if(value(b)===0)return add(b);
  if(b<a)[a,b]=[b,a];
  const tag=a*p.length+b;
  if(!cut.has(tag)){
   const t=p[3*a]/(p[3*a]-p[3*b]);
   const between=i=>p[3*a+i]*(1-t)+p[3*b+i]*t;
   cut.set(tag,g.v(x,y+between(1),z+between(2),
    mix(c.slice(4*a,4*a+4),c.slice(4*b,4*b+4),t)))
  }
  return cut.get(tag)
 }
 for(let i=0;i<A.length;i+=3){
  const ids=[];
  for(let j=0;j<3;j++){
   const a=A[i+j],b=A[i+(j+1)%3];
   if(value(a)>=0)ids.push(add(a));
   if(value(a)*value(b)<0)ids.push(meet(a,b))
  }
  if(ids.length>=3)g.indices.push(ids[0],ids[1],ids[2]);
  if(ids.length===4)g.indices.push(ids[0],ids[2],ids[3])
 }
}
function flower(g,x,y,z,r,c=linen,bud=honey,side=0,slope=.22){
 if(side){
  const relief=new Shape;
  flower(relief,0,0,0,r,c,bud,0,slope);
  return bisect(g,relief,x,y,z,side)
 }
 // Each petal has its own curved lip. Enlarge the notch towards the tip.
 for(let n=0;n<5;n++){
  const a=yaw+n*T/5,s=sin(a),d=cos(a);
  g.patch(10,10,(u,v)=>{
   const k=u*2-1,h=.353*k*(.069+.931*sin(PI*v)**.47);
   const l=.027+.973*v-.086*max(0,1-3*k*k)*v**8;
   const px=(l*s+h*d),pz=(-l*d+h*s);
   const height=slope*r*(.35+.63*v*v-.237*sin(PI*v)+.092*k*k);
   return [x+r*px,y+height,z+r*pz,
    tint(mix(bud,c,.72+.28*sin(PI*v*.53)),.971+.072*k-.043*s)]
  })
 }
 const base=y+r*.222*slope;
 g.patch(18,8,(u,v)=>{
  const a=T*u,b=PI*(v-.5);
  const h=.253*r*cos(b);
  return [x+h*cos(a),base+slope*r*(.16+.81*sin(b)),z+h*sin(a),
   mix(0xd67721,bud,.159+.819*v)]
 })
}
function plug(right=false,carve){
 const g=new Shape(),d=right?1:-1;
 // Flat mating faces, rounded outer corners. No groove bisects the flower.
 const join=-d*half;
 g.patch(22,7,(u,v,i,j)=>{
  const a=PI*(u-.5),ri=[0,.906,.993,1,1,.971,.891,0][j];
  const y=[0,0,.024,.075,.147,.184,.206,.206][j];
  const x=join+d*.518*(i===0||i===22?0:cos(a))*ri,z=.478*sin(a)*ri;
  const color=[shade,shade,cedar,cut,0xd97a1e,0xffc842,0xea9626,0xc4601e][j];
  return [x,y,z,tint(color,1-.104*sin(a)-.067*d*cos(a))]
 });
 // Close the mating plane to every bevel, including the widest ring.
 const rows=[0,0,.024,.075,.147,.184,.206,.206],depth=[0,.906,.993,1,1,.971,.891,0];
 for(let i=1;i<6;i++){
  const L=(j,s)=>[join,rows[j],.478*depth[j]*s];
  g.panel(L(i,d),L(i,-d),L(i+1,-d),L(i+1,d),0xb16128,0xd59137)
 }
 if(carve){
  const relief=new Shape;
  carve(relief);bisect(g,relief,join,.205,0,d)
 }else flower(g,join,.205,0,radius,0xfff9db,0xf68722,d,.246);
 return g
}
function shuttle(right=false){
 const g=new Shape,thread=right?0xcc502c:0x165f75;
 for(const d of [-1,1]){
  g.patch(22,12,(u,v)=>{
   const x=2*u-1,a=T*v,w=1-x*x;
   return [.472*x,.129+.123*w**.4*sin(a),d*(.235*w+.072*w**.3*cos(a)),
    mix(cedar,cut,max(0,.61+.301*sin(a)-.244*d*cos(a)))]
  });
  g.tube([d*.16,.121,0],[d*.423,.121,0],.024,.045,shade,8)
 }
 g.tube([-.216,.14,0],[.216,.14,0],.172,.172,thread,14);
 for(let j=0;j<9;j++){
  const x=.04*(j-4);
  g.tube([x-.02,.14,0],[x+.018,.14,0],.189,.18,tint(j===1||j===7?linen:thread,1.33),12)
 }
 for(const d of [-1,1])g.ball(d*.336,.207,.037,.028,.029,.028,0xffcd77,8,4);
 // The raw receiver and the playable piece share a flat local base.
 let foot=Infinity;
 for(let i=1;i<g.positions.length;i+=3)foot=Math.min(foot,g.positions[i]);
 for(let i=1;i<g.positions.length;i+=3)g.positions[i]-=foot;
 return g
}
function crate(site,tied=false){
 const g=new Shape,side=dye(site)?navy:cedar,top=dye(site)?0x418192:0xd38032;
 slab(g,0,0,0,.793,.393,.781,.072,side,top,shade,.029,4);
 slab(g,0,.393,0,.834,.093,.816,.063,cedar,cut,shade,.022,4);
 for(const d of [-1,1]){
  g.box(.291*d,.479,0,.059,.079,.817,side);
  for(const k of [-1,1]){
   g.box(.291*d,.248,.393*k,.054,.452,.023,side);
   g.ball(.291*d,.521,.31*k,.027,.013,.027,linen,7,4)
  }
 }
 if(tied){
  for(const k of [-1,1])g.tube([k*.318,.535,-.363],[-k*.318,.541,.363],.036,.039,linen,7);
  g.ball(0,.537,0,.079,.052,.084,side,10,5)
 }else flower(g,0,.487,0,.228,linen,side,0,.187);
 return g
}
function mark(key,site,held=false){
 const g=new Shape,blue=dye(site);
 if(key==='mist'||key==='moss'){
  // Wax shavings have straight sides. Foam has an open crescent of
  // bubbles, allowing the child to see the entire silhouette above it.
  const n=held?5:9;
  for(let j=0;j<n;j++){
   const a=T*j/n+.371,r=(held?.211:.386)+.032*sin(j*13.41);
   const x=r*sin(a),z=r*cos(a),h=.061+.073*(held?1:.349)*cos(a)**2;
   if(blue){
    const size=(held?.159:.101)+.038*sin(a*3);
    g.ball(x,h,z,size,.823*size,.981*size,W.glaze(0xb6dfe6,0xffffff,0x51849c,.53),11,7);
    g.ball(x-size*.32,h+size*.681,z-size*.193,.029,.021,.03,0xfffeec,6,4)
   }else{
    g.tube([x,h-.047,z],[x-.026,h+.043,z],.119,.101,0xad5b28,6);
    g.tube([x-.026,h+.043,z],[x-.034,h+.046,z-.012],.101,.092,j%3?0xffeb8b:0xffbc3d,6)
   }
  }
  return g
 }
 const r=held?.358:.424;
 if(blue){
  if(held){
   slab(g,0,0,0,.775,.093,.78,.127,navy,0x226a89,shade);
   flower(g,0,.093,0,r,linen,honey,0,.339)
  }else{
   for(let j=0;j<5;j++){
    const a=j*T/5+yaw;
    g.patch(19,4,(u,v)=>{
     const b=T*u,l=r+(.094+.061*v)*cos(b),w=.156*sin(b);
     const h=.029+.032*v+.047*sin(PI*v);
     return [sin(a)*l+cos(a)*w,h,-cos(a)*l+sin(a)*w,mix(0xf6faf1,0xbcdee4,v)]
    })
   }
  }
 }else{
  const h=held?.173:.067;
  for(let d of [-1,1]){
   g.box(d*r,h,0,.104,.088,2*r,cedar);
   g.box(0,h,-r*d,2*r+.091,.085,.112,d<0?pine:cedar);
   if(held){
    slab(g,d*.158,.061,0,.289,.097,.581,.029,cedar,pine,shade);
    g.ball(.091*d,.183,.061,.045,.038,.042,0xffc756,8,5)
   }
   g.ball(d*r,h+.062,-r,.058,.041,.051,0xfdd35f,8,5)
  }
 }
 return g
}
function track(site,cells,list,lane){
 const g=new Shape,blue=dye(site),stripe=blue?(lane?0xffae6d:0xfff3ce):(lane?0xaf4a21:pine);
 for(let j=1;j<list.length;j++){
  const [x,y,z]=cells[list[j-1]],[u,v,w]=cells[list[j]];
  const p=(t,r,h=.041)=>[x+(u-x)*t+(w-z)*r,y+(v-y)*t+h,z+(w-z)*t-(u-x)*r];
  if(blue){
   for(const d of [-1,1])for(let l=0;l<3;l++){
    g.patch(8,5,(a,b)=>{
     const t=(l+.082+a*.817)/3,f=sin(a*PI);
     return [...p(t,.069*d+.023*cos(T*b),.037+.032*f+.019*sin(b*T)),tint(stripe,.907+.179*sin(b*T))]
    })
   }
  }else{
   g.tube(p(0,0),p(1,0),.041,.043,stripe,7);
   g.tube(p(0,0,.078),p(1,0,.078),.011,.011,0xffec95,5)
  }
  for(const k of [-1,1])g.tube(p(.421,.144*k,.069),p(.581,0,.069),.033,.049,stripe,7);
  if(j===list.length-1)mount(g,crate(site,false),u+.299,v+.091,w-.318,.476,.107)
 }
 return g
}
function rest(site){
 const g=new Shape;
 if(dye(site)){
  // A folded, dyed band. Two narrow warm selvedges at the short ends.
  g.patch(34,22,(u,v)=>{
   const t=T*v,h=.094+.087*cos(t),e=2*u-1;
   return [e+.024*sin(2*t),h+.029*sin(5*u+v)*e*e,.466*sin(t),
     tint(abs(e)>.934?cut:navy,.941+.106*cos(t))]
  });
  for(const d of [-1,1])g.tube([d*.998,.097,-.41],[d*.998,.097,.409],.087,.081,cut,11)
 }else{
  slab(g,0,0,0,1.998,.174,.893,.193,shade,0x65412a,shade,.058);
  for(const d of [-1,1]){
   g.tube([d*.893,.163,0],[d*.893,.197,0],.067,.059,0xffc254,6);
   g.ball(d*.912,.198,-.013,.024,.012,.026,linen,6,4)
  }
 }
 return g
}
const stamp=right=>({p:[half*(right?1:-1),0,0],a:0});
function joined(carve){
 const g=new Shape;
 for(const d of [false,true])mount(g,plug(d,carve),...stamp(d).p,1);
 return g
}
W.loomBank=Object.freeze({flower,plug,stamp,joined,shuttle,crate,mark,track,rest,
 dispatch:(site,second)=>dye(site)?shuttle(second):plug(second)});
})(window.WindSpace);
