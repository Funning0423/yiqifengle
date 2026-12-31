/* Winter correspondence — an ice station in the north and a bamboo halt in
 * the hills. Local metres. The camera, pick points, scenery and pieces share
 * one space. The moving groups are rebuilt only when a new chapter is loaded. */
(function(W){
'use strict';
const {Shape,clip,tint,mix,smooth,random,noise}=W;
const {sin,cos,sqrt,PI,abs,hypot,atan2,max,min,round,pow}=Math,T=PI*2;
const lamp=0xffdb79,flame=0xfff3ba,cedar=0x8e5338,umber=0x552f30,birch=0xe5ae69;
const paper=0xfff5dc,slate=0x244859,black=0x172b37,red=0xcd4028;
const snow=0xf4f7ff,shade=0x7ca1b9,ice=0xc7e5ec,ink=0x295677;
function wire(g,pts,width,c,n=5){
 for(let j=1;j<pts.length;j++)g.tube(pts[j-1],pts[j],width[j-1]??width,width[j]??width,c,n)
}
function edge(g,a,b,c,d,u,v=u,w=u,t=v){
 const k=g.v(...a,u);g.v(...b,v);g.v(...c,w);g.v(...d,t);g.quad(k,k+1,k+2,k+3)
}
function petal(g,a,b,c,u,v=u,w=u){
 const i=g.v(...a,u);g.v(...b,v);g.v(...c,w);g.indices.push(i,i+1,i+2)
}
function loop(g,a,b,n){for(let i=0;i<n;i++){const j=(i+1)%n;g.quad(a+i,b+i,b+j,a+j)}}
function cast(g,x,y,z,w,d,c=0x284253,alpha=.42,n=12){
 const k=g.v(x,y,z,tint(c,1,alpha));
 for(let i=0;i<n;i++)g.v(x+w*cos(i*T/n),y,z+d*sin(i*T/n),tint(c,1,0));
 for(let i=0;i<n;i++)g.indices.push(k,k+1+i,k+1+(i+1)%n)
}
function shop(stage,opt){
 const parts=[],cells=[],s=min(5,max(1,stage.ordinal||1)),r=random(opt.seed);
 function part(name,animate=null,glass=false,glow=false){
  const g=new Shape();g.name=name;
  if(animate)g.animate=animate;
  if(glass)g.transparent=true;
  if(glow)g.emissive=true;
  parts.push(g);return g
 }
 function finish(){
  // Warm western side light, a cooler upward bounce on the dark side, and
  // increasing sky scatter into the mountains. Keep emissive glass clear.
  const sky=W.rgb(opt.fog);
  for(const g of parts){
   if(g.emissive)continue;
   const p=g.positions,c=g.colors;
   for(let i=0,j=0;i<p.length;i+=3,j+=4){
    const x=p[i],y=p[i+1],z=p[i+2],d=hypot(x,z);
    let air=g.animate?0:smooth((d-9)/44)*opt.haze;
    const edge=g.animate?0:.031*sin(x*.6-z*.413)+.021*cos(x*1.65+.57*z);
    for(let k=0;k<3;k++){
     const v=c[j+k]*(opt.light[k]+edge)+opt.lift[k]*(1-c[j+k])*.15;
     c[j+k]=clip(v*(1-air)+sky[k]*air)
    }
   }
  }
  return {parts:parts.filter(g=>g.indices.length),cells,sky:opt.sky,fog:opt.fog,
   yaw:opt.yaw,pitch:opt.pitch,distance:opt.distance,aim:opt.aim};
 }
 function progress(state,key,total){
  if(state.status==='won')return total;
  const count=stage.initialGoals?.[key]??total;
  const left=state.goals?.[key]??stage.goals?.[key]??count;
  return total*clip(1-left/count)
 }
 return {part,cells,s,r,finish,opt,progress}
}
// Full ridged mountain forms. Adjacent slopes meet at different snow lines,
// and the little side gullies keep their blue while summits catch the sun.
function ranges(o,winter){
 const {r,part,opt}=o,g=part(winter?'积雪的远峰与冰斗':'隔溪的青山');
 const foot=winter?0x4b819a:0x529688,face=winter?0x94b6c7:0x86b8a3;
 for(let tier=0;tier<2;tier++)for(let j=0;j<17;j++){
  const a=(j+.26*tier)*T/17+(.08*r()-.04),R=46-15*tier+5*r();
  const x=sin(a)*R,z=-cos(a)*R,w=11+7*r(),h=(.67+.55*r())*(winter?11.7:9.3)*(1-.34*tier);
  const drift=(r()-.5)*w*.51;
  const n=13;
  for(let k=0;k<n;k++){
   function point(i,t){
    const b=i*T/n,cut=.64+.14*cos(3*b+j)+.064*cos(7*b+tier);
    const u=t===0?0:t===1?.31:t===2?cut-.073:t===3?cut:1;
    const l=w*(1-u)**.9*(.96+.17*cos(5*b)+.09*cos(3*b+.73*j));
    const shade0=clip(.54-.47*cos(b)-.21*sin(b)+.16*cos(5*b));
    const base=mix(foot,face,shade0);
    const col=winter&&t>2?mix(0xb5d7ea,0xfff5de,shade0):mix(base,winter?0xb1d3ec:0xbbd8b3,u*.38);
    return [[x+l*cos(b)+drift*u,h*u-1.1,z+l*sin(b)*.847],tint(col,.68+.35*u)]
   }
   for(let m=0;m<4;m++){
    let [a,c]=point(k,m),[b,d]=point(k+1,m),[e,f]=point(k+1,m+1),[s,v]=point(k,m+1);
    const sun=1+.06*cos(k*5+j);
    if(m===3)petal(g,a,b,e,tint(c,sun),tint(d,sun),f);
    else edge(g,a,b,e,s,c,d,f,v)
   }
  }
 }
 // Soft, irregular, three-dimensional cumulus beyond the near ranges.
 const clouds=part('越岭的云团',(n,t)=>n.setPosition(1.37*sin(t*.039),.2*sin(t*.089),0),false,true);
 for(let j=0;j<7;j++){
  let x=-41+j*13,z=-45-r()*8,y=(winter?8.8:7.8)+3.3*sin(j*1.63);
  for(let k=0;k<5;k++){
   const h=1.1+r()*2.6;
   clouds.ball(x+2.58*k,y+.31*h,z+1.82*r(),4.1,h,3.45,
    (u,v,w)=>mix(opt.fog,winter&&o.s===5?0x687b9f:0xfff8eb,clip(.34+.5*v-.17*u)),8,4)
  }
 }
}
// Irregular worn slabs. Each has a horizontal contact surface, a thin bright
// lip, worn cut corners and deeper faces with cold bounce light.
function ledge(g,x,y,z,rx,rz,h,col,seed,cobbled=false){
 const n=cobbled?10:13,A=seed*.85,outline=[];
 for(let j=0;j<n;j++){
  const a=T*j/n+A*.12,b=cos(a),d=sin(a);
  const bump=.93+.103*noise(j,seed),k=cobbled?.77:.46;
  outline.push([rx*pow(abs(b),k)*Math.sign(b)*bump,rz*pow(abs(d),k)*Math.sign(d)*bump,
    clip(.47-.27*b-.23*d+.14*sin(j*2.7+seed))])
 }
 const start=g.positions.length/3;
 for(let i=0;i<3;i++){
  for(const [a,b,t] of outline){
   const q=i===0?.978:i===1?1:.927-.064*(1-t);
   const level=i===0?y-h:i===1?y-min(.074,h*.54):y;
   const u=i===0?mix(0x193348,col,.36+.29*t):i===1?mix(col,0x3a5262,.61-.51*t):mix(col,0xfff0d4,.21*t);
   g.v(x+q*a,level,z+q*b,u)
  }
  if(i)loop(g,start+(i-1)*n,start+i*n,n)
 }
 const p=g.v(x,y,z,col);
 for(let j=0;j<n;j++)g.indices.push(p,start+2*n+j,start+2*n+(j+1)%n)
}
function stone(g,x,y,z,w,h,d,c,seed=0){
 const r=seed*1.251;
 g.patch(8,4,(u,v)=>{
  const a=u*T+r,b=PI*(v-.5),l=cos(b)*(.978+.103*cos(3*a+v*4)+.113*sin(5*a));
  const s=clip(.48+.48*sin(b)-.32*cos(a)*l-.125*sin(a)*l);
  return [x+w*l*cos(a),y+h*sin(b),z+d*l*sin(a),mix(tint(c,.58),c,s)]
 })
}
function specks(g,x,y,z,w,d,col,r,n=4){
 for(let i=0;i<n;i++){
  const u=x+(r()-.5)*w,v=z+(r()-.5)*d,k=.009+r()*.043;
  petal(g,[u,y,v],[u+.66*k,y+.001,v+.307*k],[u-k,y+.002,v+.47*k],col)
 }
}
function lightPool(g,x,y,z,k,col=lamp){
 cast(g,x,y,z,.71*k,.61*k,col,.4,16);
 cast(g,x,y+.002,z,.25*k,.26*k,flame,.49)
}
// Stars are tiny four-pronged solids, free to turn on their own vertical axes.
function star(g,x,y,z,w,h,c){
 const a=[x,y,z+w*.22],b=[x,y,z-w*.22];
 const p=i=>[x+w*cos(i*PI/4)*(i%2?.254:1),y+h*sin(i*PI/4)*(i%2?.254:1),z];
 for(let i=0;i<8;i++){petal(g,a,p(i),p(i+1),flame,c,c);petal(g,b,p(i),p(i+1),c,flame,c)}
}
function bell(o,x,y,z,r,name){
 let rung=0,when=-10;
 const g=o.part(name,(n,t,state)=>{
  const score=o.progress(state,'chimes',2);
  if(score>rung){when=t;rung=score}
  const since=t-when,swing=25*sin(since*12.8)*Math.exp(-since*2);
  n.setPosition(x,y,z);n.setRotationFromEuler(4*sin(2*t),0,(4+5*(state.pulse||0))*sin(3.87*t)+swing)
 },false,true);
 g.tube([0,0,0],[0,-.68*r,0],r*.109,r*.091,umber);
 g.turned(0,0,0,[[0,-.52*r,bronze],[.55*r,-.63*r,0xeab85d],[.82*r,-1.34*r,0xd1792d],[r,-1.66*r,0xffc451],[.96*r,-1.83*r,0x9a5030],[0,-1.83*r,0x673936]],12);
 g.ball(0,-1.91*r,0,.31*r,.29*r,.32*r,0x59322c,7,4);
 g.tube([0,-1.91*r,0],[0,-3.18*r,.19*r],.07*r,.083*r,red,5);
 g.ball(0,-3.27*r,.2*r,.17*r,.32*r,.17*r,red,6,4)
}
const bronze=0x925035;

// The margin of the lake is higher than the ice. It runs behind the boat
// shed in the north, winds in beside the jetty, and opens up to the south.
function shore(a){return 13.9+1.5*cos(3*a)+1.32*sin(2*a)+.6*cos(8*a)-3.23*cos(a)**3}
function spruce(g,x,y,z,h,r,close){
 const n=close?13:10,shift=r()*.44-.22;
 g.tube([x,y-.84,z],[x+shift,y+h*.959,z],h*.039,h*.012,0x544049,6);
 const green=mix(0x17485a,0x366969,r());
 const count=close||noise(x,z)<.43?5:4,step=.564/(count-1);
 for(let k=0;k<count;k++){
  const size=k===count-1?6:5,t=k/(count-1),phase=noise(x+k,z)*T,start=g.positions.length/3;
  const base=.167+step*k+.033*(noise(x,z-k)-.5);
  const extent=h*(.214-.101*t)*(.92+.13*noise(x+k*2,z));
  // Whole whorls sag under the snow. Keep both the underside and a
  // rounded sunward shoulder for the reverse view across the lake.
  for(let j=0;j<n;j++){
   const a=j*T/n+phase,tip=.54*cos(4*a+phase)+.46*sin(3*a-x);
   const drift=noise(j+17*k,x+9*z)-.5;
   const light=clip(.53-.37*cos(a)-.19*sin(a)+.21*drift+.094*t);
   const edge=base-.031*tip+.069*drift;
   const w=extent*(.94+.19*tip+.122*drift);
   const snowLight=mix(0x80acc9,0xfff8e9,light);
   function knot(v,q,c){g.v(x+v*shift+w*q*cos(a),y+h*v,z+w*q*sin(a),c)}
   knot(base+.03,.11,tint(green,.59));
   knot(edge,.996,tint(green,.81+.38*light));
   knot(edge+.031,.941,mix(green,0x78a4b9,.15+.36*light));
   knot(edge+.059+.026*tip,.912,mix(0x88acc8,snowLight,.34+.63*light));
   knot(base+.124+.021*drift,.683-.137*tip,mix(snowLight,0xfff7ed,.24));
   if(size===6)knot(.966+.019*drift,.319+.068*tip,mix(snowLight,0xfff7ed,.42))
  }
  const peak=g.v(x+shift*(base+.263),y+h*(k===count-1?1.027:base+step+.109),z,mix(ice,0xfffbf2,.65));
  for(let j=0;j<n;j++){
   const a=start+size*j,b=start+size*((j+1)%n);
   for(let i=0;i<size-1;i++)g.quad(a+i,a+i+1,b+i+1,b+i);
   g.indices.push(a+size-1,peak,b+size-1)
  }
 }
}
function woods(o){
 const {part,r}=o,g=part('杉林下的层雪'),b=part('湖边矮树与碎冰');
 g.patch(112,8,(u,v)=>{
  const a=T*u,R=shore(a)+v*24;
  const y=-.37+sqrt(v)*3.87+v*1.26*sin(a*8+v*10)+.5*sin(10*a+v*7)*v+.52*(1-v)*sin(a*11)**4;
  return [sin(a)*R,y,-cos(a)*R,mix(0x6a9eb8,0xfff9ed,clip(.31+v+.2*sin(4*a)+.26*cos(a*22+v*6)))]
 });
 for(let i=0;i<85;i++){
  const a=(i+r()*.64)*T/85,R=shore(a)+.68+r()**2*8;
  spruce(g,sin(a)*R,-.34+sqrt((R-shore(a))/24)*3,-cos(a)*R,2.3+4.4*r(),r,false)
 }
 for(let i=0;i<44;i++){
  const a=(i+r()*.7)*T/44,R=shore(a),x=sin(a)*R,z=-cos(a)*R;
  stone(b,x,-.01,z,1.73,.42+.72*r(),1.54,ice,i)
 }
 for(const side of [-1,1]){
  for(let i=0;i<14;i++){
   const z=-10+i*1.31,x=side*(5.66+2*r()+.58*cos(i*1.22)+2.59*smooth((z+3.6)/4.6)),h=.32+.28*r();
   // One wind-packed bank, rooted below the ice. Two offset snow shells
   // used to expose sharp blue wedges on the side facing the shore.
   const first=b.positions.length/3;
   for(let j=0;j<4;j++)for(let k=0;k<12;k++){
    const a=k*T/12+i*1.251,t=[-.59,.025,.51,1.035][j];
    const w=cos(t)*(1+.056*sin(a*3+t)+.029*cos(5*a));
    const lit=clip(.49+.43*sin(t)-.17*cos(a)*w-.13*sin(a)*w);
    const c=mix(0x467694,0xa3c6d6,clip(.21+lit));
    b.v(x-.076+1.49*w*cos(a),-.046+(h+.04)*sin(t)+.094*w*sin(i+a*2),
      z+1.26*w*sin(a),mix(c,snow,smooth((lit-.29)*1.84)))
   }
   for(let j=0;j<3;j++)loop(b,first+12*j,first+12*(j+1),12);
   const crown=b.v(x-.076,h-.006,z,snow);
   for(let k=0;k<12;k++)b.indices.push(crown,first+36+k,first+36+(k+1)%12);
   if(i<7||i%3===0)spruce(b,x,.13,z,2.4+1.24*r(),r,true);
   for(let j=0;j<3;j++){
    const w=.108+r()*.361;
    stone(b,x-side*(1.13+.53*r()),-.116,z+.67*r(),w,.29*w,.8*w,ice,i+j)
   }
  }
 }
}
function lake(o,shade,lit){
 const {s,r,part,cells,opt}=o,g=part('冰封的浅湖与压入冰层的玄武岩'),l=part('冰层下的气泡与裂隙'),m=part('倒映的灯影',null,true,true);
 g.patch(72,72,(u,v,i,j)=>{
  const x=(u-.5)*35,z=(v-.5)*35,k=clip(.44+.19*sin(x*1.2+z*.32)+.112*cos(4*z+x*.38)+.21*noise(i,j));
  const c=mix(0x266989,0x99d6e3,k);
  return [x,-.116,z,mix(c,lit,.268*clip(1-.28*abs(x+1.2))*clip((1-z)*.37))]
 });
 for(let i=0;i<185;i++){
  const x=(r()-.5)*20,z=(r()-.51)*20,w=.04+.94*r()**3,k=abs(x)<3.7&&abs(z)<3.7;
  if(k)continue;
  const color=mix(0x5898b2,0xc6f7f6,r());
  petal(l,[x-w,-.111,z],[x+.64*w,-.111,z-.047],[x+w,-.111,z],color);
  if(i%3)specks(l,x,-.109,z,.52,.45,ice,r,6)
 }
 // Thin, refracting seams in the open ice. A single ridge joins the two
 // faces along every bend. They taper to a point before the stepping stones.
 function rift(path,width=.018){
  let row;
  for(let i=0;i<path.length;i++){
   const [x,z]=path[i],p=path[max(0,i-1)],q=path[min(i+1,path.length-1)];
   const dx=q[1]-p[1],dz=p[0]-q[0],last=i===path.length-1;
   const tip=i===0||last;
   const k=color=>mix(0x94c8d7,color,tip ? .088 : width>.012 ? .65 : .44);
   const d=width*sin(PI*i/(path.length-1))/hypot(dx,dz);
   const j=l.v(x,-.104,z,k(0x81b3cf));
   if(!tip){
    l.v(x+dx*d,-.107,z+dz*d,k(0xd9fbff));
    l.v(x-dx*d,-.107,z-dz*d,k(0x4481a9))
   }
   if(!i){row=j;continue}
   if(i===1)l.indices.push(row,j,j+1,row,j+2,j);
   else if(last)l.indices.push(row,j,row+1,row,row+2,j);
   else {l.quad(row,j,j+1,row+1);l.quad(row,row+2,j+2,j)}
   row=j
  }
 }
 for(const side of [-1,1])for(let j=0;j<4;j++){
  const x=side*(5.4+r()),z=j*2-3.5,u=side*(4.5+.26*r()),v=z+.47*sin(j*4+side);
  rift([[x,z],[u,v],[u-.31*side,v+.18],[3.56*side,v+.11+.31*cos(j)]],.013)
 }
 rift([[-4.38,-6.77],[-3.73,-5.42],[-3.22,-5.18],[-3.15,-4.73],[-2.24,-4.11],[-2.11,-3.63]]);
 rift([[-3.15,-4.73],[-3.62,-4.16],[-3.84,-4.12]],.01);
 rift([[.03,-3.58],[.79,-4.31],[1.21,-4.34],[1.82,-4.91],[2.07,-5.66],[3.62,-6.33]],.016);
 rift([[1.82,-4.91],[2.78,-4.74],[3.06,-4.19],[3.82,-3.84]],.011);
 rift([[-4.57,5.83],[-3.28,5.69],[-2.96,5.31],[-1.89,4.94],[-1.62,4.41],[-1.01,4.18],[-.76,3.65]]);
 rift([[-1.89,4.94],[-1.24,5.06],[-.69,5.64],[.34,6.13]],.011);
 rift([[1.67,3.53],[1.76,4.08],[2.34,4.85],[2.22,5.23],[2.59,5.7],[2.55,6.19],[3.47,6.87]],.018);
 rift([[2.34,4.85],[3.16,4.68],[3.59,4.07]],.01);
 // Frost on the raised, chipped rim is more reflective than the centres.
 for(let i=0;i<49;i++){
  const x=i%7-3,z=(i/7|0)-3,y=.005*sin(x*1.32-z*.72),tone=mix(shade,lit,r()*.18+.05);
  ledge(g,x,y,z,.474+r()*.011,.477+r()*.012,.167,tone,i,true);
  cells.push([x,y,z]);
  specks(g,x-.19,y+.003,z-.208,.24,.145,mix(tone,ice,.64),r,3);
  const q=x-.21+.18*r(),w=.14+r()*.14;
  petal(g,[q-w*.44,y+.002,z-.322],[q+w*.6,y+.002,z-.302],[q+.3*w,y+.002,z-.345],ice,tone,ice)
 }
 for(let i=0;i<34;i++){
  const u=i*T/34,x=sin(u),z=cos(u),R=(4.21+1.97*r())/max(abs(x),abs(z)),w=.139+.316*r();
  if(i%3===1||z<-.55)continue;
  // Small blue floes have fractured faces and split in groups.
  for(let j=0;j<3;j++){
   const a=x*R+(r()-.5)*w*1.952,b=z*R+(r()-.5)*w*1.63,v=w/(j+1);
   const h=.107+.626*v;
   stone(g,a,-.168,b,v,h,.786*v,mix(0x97cde3,0xe2f7ff,r()),i+j);
   cast(m,a+v*.41,-.089,b+.021,v*1.57,v*.92,0x285f86,.49);
   g.ball(a-v*.18,h-.206,b-.079*v,v*.672,h*.423,v*.583,ice,7,3);
   specks(l,a,-.084,b,v*2.7,v*2.63,paper,r,3)
  }
 }
 for(const [x,z,w] of [[-.55,-5.24,.51],[.52,-5.62,.32],[-2.79,-4.73,.27],[2.98,-4.65,.23]]){
  for(let j=0;j<10;j++){
   const zz=z+j*.133,u=x+.114*sin(4.6*j+x);
   cast(m,u,-.092,zz,w*(.42+r()),.082,lamp,(s>3?.72:.34)*(1-j/11))
  }
 }
 // Specular streaks follow the broad plane of the lake, never the counters.
 const glint=part('冰晶的反光',(n,t,state)=>n.setPosition(.056*sin(.57*t),.004*cos(.72*t),0),true,true);
 for(let j=0;j<74;j++){
  const x=(r()-.5)*16,z=(r()-.5)*16;
  if(abs(x)<3.72&&abs(z)<3.72)continue;
  cast(glint,x,-.08,z,r()*.64+.08,.015+r()*.043,0xeafaff,.65,8)
 }
 return m
}

function boathouse(o,m){
 const {part,s,r}=o,g=part('红屋的鱼箱、斜撑与叠雪'),lit=part('壁炉透进木窗的光',null,false,true);
 const x=-.52,z=-8.44,w=1.84,F=z+1.21,h=2.33;
 // Timbers of the landing continue underneath the shed. The line of
 // weathered boards doglegs to the signal bell near the water.
 for(let i=0;i<23;i++){
  const zz=-10.47+i*.268,u=i<15?-.56:-1.42,b=i<15?5.38:2.63;
  g.box(u,.18,zz,b+r()*.089,.154,.255,mix(0x76433a,0xdf985b,r()*.54+.12));
  if(i%3===0)g.box(u-.34,.267,zz,b*.47,.025,.135,ice)
 }
 for(let side of [-1,1])for(let i=0;i<4;i++){
  const zz=-9.66+i*1.62,u=side*(i<3?2.66:1.21)-(i<3?.57:1.39);
  g.turned(u,0,zz,[[.16,-.26,umber],[.126,.57,cedar],[.143,.61,umber],[.154,.66,ice],[.12,.709,snow],[0,.731,snow]],9);
  g.ring(u,.565,zz,.148,.03,birch,10)
 }
 cast(m,-.31,-.073,-6.92,4.56,4.12,ink,.82);
 g.box(x,1.29,z,w*2,2.1,2.41,0x963e32);
 for(let j=0;j<13;j++){
  g.box(x,.354+j*.154,F,2*w,.142,.076,mix(0xb13c2d,0xf47343,.19+.36*r()))
 }
 for(let d of [-1,1]){
  const f=z+1.2*d;
  petal(g,[x-w,h,f],[x+w,h,f],[x,3.92,f],0x753a33,0xc24b2e,0x9e3e2d);
  g.box(x,2.25,f,w*2+.25,.18,.23,umber);
  for(let side of [-1,1])g.box(x+side*(w-.08),1.31,f,.147,2.17,.163,0x6f362b);
 }
 // Split rafters, scalloped eaves and the glaze of fresh powder above.
 for(let side of [-1,1]){
  const u=x+side*(w+.34),a=z-1.574,b=z+1.68;
  const side0=side<0?snow:0xc8deeb;
  for(const [k,c] of [[-.21,umber],[-.036,0x723735],[.031,0x8bb0bf],[.226,side0]]){
   edge(g,[x,3.976+k,a],[x,3.976+k,b],[u,2.023+k,b],[u,2.023+k,a],tint(c,1.08),c,tint(c,.983),c)
  }
  for(let f of [a,b]){
   edge(g,[x,3.766,f],[x,4.189,f],[u,2.249,f],[u,1.813,f],umber,side0,side0,umber);
   g.tube([x,3.847,f],[u,1.885,f],.11,.117,cedar,6);
   g.tube([x,4.107,f],[u,2.154,f],.114,.112,side0,7)
  }
  edge(g,[u,1.813,a],[u,1.813,b],[u,2.248,b],[u,2.248,a],cedar,umber,ice,side0);
  for(let j=0;j<10;j++){
   const f=a+j*.329+.137;
   g.ball(u,2.22,f,.174,.121,.245,side0,6,3);
   if(j%2===0)g.tube([u,2.161,f],[u+.02,1.83-.33*r(),f],.072,.006,ice,6)
  }
  for(let j=0;j<6;j++){
   const b=.17+r()*.72;
   g.ball(x+side*b*2.173,4.17-b*1.955,z+(r()-.5)*2.75,.095,.112,.133+r()*.346,side0,6,3)
  }
 }
 g.tube([x,4.16,z-1.69],[x,4.16,z+1.74],.133,.15,snow,9);
 const chimney=x+.978;
 g.box(chimney,3.55,z-.272,.54,1.74,.5,0x8e4639);
 for(let i=0;i<6;i++)g.box(chimney,3.49+.15*i,z-.272,.549,.025,.506,0xe0a37c);
 g.box(chimney,4.322,z-.272,.695,.182,.718,umber);
 g.box(chimney,4.413,z-.272,.63,.137,.66,ice);
 g.box(chimney,4.481,z-.272,.41,.023,.43,0x3a3041);
 for(let j=0;j<3;j++){
  const smoke=part('炉烟 '+j,(n,t)=>{
   const f=(t*.217+j/3)%1,h=.13+.352*f,k=h*min(1,(1-f)*6);
   n.setScale(k,k,k);n.setPosition(chimney-.92*f+.11*sin(f*7),4.48+f*1.93,z-.272+.37*f)
  },true);
  smoke.ball(0,0,0,1,.913,.94,tint(0xfff0e3,1,.42),8,5)
 }
 const glow=s>=4?0xffc035:0xffdb7c;
 for(let j of [-1,1]){
  const u=x+1.127*j;
  g.box(u,1.365,F+.034,1.04,1.18,.094,umber);
  edge(lit,[u-.439,.852,F+.09],[u+.439,.852,F+.09],[u+.439,1.87,F+.09],[u-.439,1.87,F+.09],glow,glow,flame,flame);
  for(let k of [-1,0,1])g.box(u+k*.43,1.36,F+.116,.064,1.105,.087,cedar);
  g.box(u,1.33,F+.127,.997,.068,.081,cedar);
  g.box(u,.79,F+.139,1.11,.116,.28,cedar);
  g.ball(u,.867,F+.194,.55,.076,.113,snow,9,4);
  lightPool(m,u,.279,F+.45,.85,glow)
 }
 for(let j of [-1,1])g.box(x+.48*j,1.178,F+.063,.145,1.852,.17,0x763b2a);
 g.box(x,1.146,F+.087,.842,1.796,.114,0x28686b);
 g.box(x,1.638,F+.147,.595,.62,.063,umber);
 lit.box(x,1.638,F+.176,.486,.521,.038,glow);
 g.ball(x+.316,1.083,F+.163,.06,.056,.063,bronze,8,4);
 g.box(x,.282,F+.318,1.22,.137,.472,cedar);
 // A small round attic window under the peak.
 g.ball(x,2.90,F+.022,.434,.434,.109,umber,14,9);
 lit.ball(x,2.90,F+.093,.344,.344,.063,flame,13,8);
 g.box(x,2.9,F+.169,.059,.713,.042,cedar);
 g.box(x,2.9,F+.167,.713,.059,.045,cedar);
 for(let i=0;i<2;i++){
  const a=-2.31+i*.192,zs=-6.75-i*.058;
  g.tube([a,.261,zs],[a+.279,1.974,zs-.24],.086,.088,i?red:0x275669,5);
  g.tube([a+.279,1.974,zs-.24],[a+.285,2.064,zs-.135],.088,.047,red,5);
  g.box(a+.13,.851,zs-.014,.158,.15,.102,umber)
 }
 // The wood rack hangs off the edge of the main dock on two driven piers.
 for(let u of [1.489,2.786]){
  for(let f of [-7.912,-6.717])g.box(u,.33,f,.157,1.044,.158,umber);
  g.box(u,.236,-7.301,.137,.213,1.529,cedar)
 }
 g.box(2.104,.237,-7.366,1.502,.14,1.327,cedar);
 for(let j=0;j<3;j++){
  const u=1.72+j*.416;
  for(let i=0;i<4-j;i++){
   const v=.443+i*.251;
   g.tube([u,v,-7.804],[u,v,-6.871],.142,.141,cedar,8);
   g.ball(u,v,-6.855,.129,.133,.022,birch,7,4);
   g.ball(u,v,-6.833,.065,.069,.011,bronze,6,3)
  }
 }
 g.tube([1.417,1.461,-6.842],[2.867,.912,-6.842],.077,.077,umber,5);
 edge(g,[1.403,1.514,-8.032],[2.866,.968,-8.032],[2.866,.968,-6.833],[1.403,1.514,-6.833],snow,ice,ice,snow);
 // A rope tied off at the mooring posts and a hanging signal bell.
 for(let d of [-1,1]){
  g.box(-1.65+d*.48,1.049,-4.91,.118,1.63,.123,cedar);
  g.box(-1.65+d*.48,.45,-4.91,.206,.321,.204,umber);
  g.tube([-1.65+d*.48,1.47,-4.91],[-1.65+d*.19,1.758,-4.91],.052,.052,cedar,5)
 }
 g.box(-1.65,1.89,-4.91,1.434,.178,.242,cedar);
 g.ball(-1.65,1.982,-4.91,.743,.117,.165,snow,10,4);
 bell(o,-1.65,1.83,-4.91,s===1?.284:.209,'雪岸铜铃');
 wire(g,[[-.18,.58,-4.8],[.14,.269,-5.12],[.82,.306,-5.88],[1.96,.584,-6.413]],.027,0xfac675);
 for(let j=0;j<2;j++){
  const u=-2.77+j*.324;
  g.turned(u,.28,-5.864,[[.143,0,umber],[.198,.146,cedar],[.174,.332,birch],[0,.332,0x624034]],9)
 }
}

function skate(o,m){
 const {s,part}=o,x=1.951,z=-4.836;
 const k=part('双冰刀帆橇',(n,t)=>{
  const travel=s===3?.396*sin(t*.515):0;
  n.setPosition(x+travel,-.109,z-.049*travel);n.setRotationFromEuler(0,8,0)
 });
 for(let side of [-1,1]){
  const j=side*.345;
  wire(k,[[-1.13,.154,j],[-1.055,.033,j],[1.009,.033,j],[1.122,.19,j]],.036,0xabbcc3);
  for(const u of [-.68,.78])k.box(u,.14,j,.127,.247,.095,0x3b5969);
  k.patch(13,4,(u,v)=>{
   const a=u*2-1,l=sin(u*PI)**.71;
   return [a*1.307,.152+v*.298+.244*a**4,side*(.308+.124*v)*l,v<.26?umber:v<.6?red:v>.8?birch:0x194957]
  })
 }
 k.patch(14,2,(u,v)=>[(u*2-1)*1.312,.446+.244*(u*2-1)**4,(v-.5)*sin(u*PI)**.71*.851,cedar]);
 for(const a of [-.67,-.18,.52])k.box(a,.493,0,.162,.076,.647,birch);
 cast(m,x,-.077,z,1.924,.543,ink,.77);
 if(s===3||s===5){
  k.tube([.33,.487,0],[.33,2.627,0],.06,.034,birch,7);
  k.tube([.32,.768,0],[-1.109,.731,.116],.038,.033,umber,7);
  for(let j=0;j<5;j++){
   k.patch(6,2,(u,v)=>{
    const f=(v+j)/5,c=(j===1||j===4)?0xf35035:j===0?0x3c98aa:paper;
    return [.285-1.285*(1-.964*f)*u,.794+f*1.66-.057*u*(1-f),.067+.224*sin(PI*u)*(1-.77*f),
      tint(c,.816+.23*sin(u*2.78+.14))]
   })
  }
  k.tube([.351,2.463,0],[1.18,.625,0],.013,.013,umber,4);
  petal(k,[.341,2.605,0],[.341,2.375,0],[-.289,2.492,.094],red,0xf04324,0xff9916)
 }else{
  k.box(.321,.652,0,.551,.338,.457,red);
  k.box(.303,.823,0,.578,.073,.497,birch);
  k.box(.3,.84,0,.123,.08,.517,umber);
  k.tube([-1.296,.653,.291],[1.036,.604,-.12],.034,.047,birch,6);
  k.ball(-1.119,.656,.24,.321,.066,.112,0xa44332,7,4)
 }
}
// A real socket and handle on each shore lamp stay when its light is out.
// Turning on a lamp brings out an additional star drifting into the night.
function signals(o,m){
 const {s,part,r}=o,g=part('引航灯架'),nights=s>=4;
 for(let side of [-1,1]){
  for(let j=0;j<4;j++){
   const x=side*(4.01+.085*sin(j*2+.4)+1.877*smooth(j/2.5)),z=-4.42+j*2.596,h=1.031-.125*j;
   g.tube([x,-.17,z],[x,h,z],.104,.082,cedar,7);
   g.turned(x,h,z,[[.217,-.084,umber],[.246,.012,bronze],[.164,.062,bronze],[.173,.359,slate],[.257,.38,bronze],[.19,.477,ice],[0,.581,snow]],8);
   for(let a of [-1,1])g.box(x+.155*a,h+.199,z+.071,.042,.377,.035,umber);
   cast(m,x+.174,-.072,z,.533,.36,ink,.45);
   if(nights||j===0){
    const rank=j*2+(side===1?1:0);
    const lights=part('引航星 '+rank,(n,t,state)=>{
     const progress=o.progress(state,'beacons',s===4?4:3);
     const active=rank<2||(s===4?progress>=(j===3?4:j+(j===2&&side===1?1:0)):progress>=j);
     const k=active?1+.026*sin(t*1.9+rank)+.073*(state.pulse||0):.001;
     n.setPosition(x,h+.202,z);n.setScale(k,k,k)
    },false,true);
    lights.turned(0,0,0,[[.18,-.149,0xff8511],[.197,-.052,lamp],[.19,.12,flame],[.168,.151,lamp]],8);
    if(nights)star(lights,0,.642,0,.141,.231,0xffd049);
    if(rank<3)lightPool(m,x,-.073,z,.92)
   }
  }
 }
 if(s===1||s===3){
  const flag=part('铃架上的两色风标',(n,t)=>{
   n.setPosition(-2.11,2.22,-4.91);n.setRotationFromEuler(0,14+16*sin(t*2.66),4*sin(t*3.14))
  });
  flag.tube([0,-.45,0],[0,.762,0],.041,.029,cedar);
  for(let i=0;i<6;i++)flag.patch(2,3,(u,v)=>{
   const f=(u+i)/6;
   return [-1.16*f,.529+.078*sin(f*6.38)+.388*(v-.5)*(1-f*.48),.092*sin(f*5.11),i%2===0?red:paper]
  })
 }
 if(s===2){
  for(let j=0;j<3;j++){
   const fog=part('松林中消散的冻雾 '+j,(n,t,state)=>{
    n.setPosition((1.87+o.progress(state,'moss',7)*1.26)*(j%2?1:-1)+.88*sin(t*.175+j),.197*sin(.37*t+j),.24*cos(.18*t+j))
   },true,true);
   for(let i=0;i<8;i++){
    const w=.73+.57*r();
    fog.ball((i-4)*3,.427+j*.38,-5.78-3.19*j+.27*r(),2.65,.71*w,1.03*w,(a,b,c)=>tint(0xe4f5f9,1,.126*max(0,1-a*a-b*b)),9,5)
   }
  }
 }
 if(s===5){
  const aurora=part('北天的极光',(n,t)=>n.setPosition(1.3*sin(.078*t),.34*sin(.11*t),0),true,true);
  for(let j=0;j<2;j++)aurora.patch(56,4,(u,v,i,b)=>{
   const f=u*8.24+2.77*j;
   return [(u-.5)*81,8.23+v*8.92+1.35*cos(f)+.7*sin(2.14*f+j),-41+6.89*cos(f*.9),
    tint(mix(0x4affc9,0x9095fa,v),1,[0,.66,.34,.15,0][b]*sin(u*PI)*(.84+.16*sin(13*f)))]
  });
  const stars=part('北斗和碎星',null,false,true);
  for(let i=0;i<74;i++){
   const x=(r()-.5)*46,y=8.9+r()*13,w=.029+.07*r();
   star(stars,x,y,-35.5,w,w*1.5,lamp)
  }
 }
 if(s!==2&&s!==3)for(let j=0;j<3;j++){
  const snowdrift=part('湖面的飘雪 '+j,(n,t)=>{
   const f=(t*.145+j*.333)%1;n.setPosition(.62*sin(t*.432+j),-6.8*f,.187*sin(2*f))
  },true,true);
  for(let i=0;i<36;i++){
   const x=(r()-.5)*16,y=3.31+5*r(),z=-4.27-r()*6.71,w=.014+.031*r();
   snowdrift.ball(x,y,z,w,1.16*w,w,tint(snow,1,.77),4,2)
  }
 }
}
W.locations.mirrorice=function(stage){
 const s=clip(stage.ordinal||1,1,5);
 const [sky,fog,light,shade,lit]=[
  [0x76b5de,0xffdebc,[1.024,.954,.942],0x73a4be,0xe1f1ec],
  [0x87b4d4,0xdae9e7,[.879,.972,1.014],0x659cb4,0xc9dfec],
  [0x489adf,0xc3ecff,[.958,1.022,1],0x6d9cbd,0xd8eff3],
  [0x886cac,0xffc891,[1.042,.833,.879],0x879ebe,0xfbdab1],
  [0x0e184a,0x3d6387,[.457,.614,.812],0x80b7cc,0xc7e0f6]
 ][s-1];
 const o=shop(stage,{seed:271752,sky,fog,haze:.665,light,lift:[.182,.32,.51],distance:17.97,pitch:12.5,yaw:-8.2,aim:-3.29});
 ranges(o,true);woods(o);
 const m=lake(o,shade,lit);
 boathouse(o,m);skate(o,m);signals(o,m);
 return o.finish()
};

// A narrow-gauge line crosses behind the old flagstones. All distances along
// the track are in a common frame, from the portals to the wheel flanges.
const yaw=-.201,ax=cos(yaw),az=-sin(yaw),rz=-6.92;
const onRail=(u,y,d)=>[ax*u-az*d,y,rz+az*u+ax*d];
const bark=0x465940,reed=0x8fb843,jade=0x407650,moss=0x86aa48,deep=0x244f4d;
const rust=0xd14e2f;
function blade(g,x,y,z,a,w,h,len,c,tip){
 const dx=cos(a)*len,dz=sin(a)*len,bx=sin(a)*w,bz=-cos(a)*w;
 const start=[x,y,z],end=[x+dx,y+h,z+dz];
 const mid=[x+dx*.51,y+h*.61+.11*len,z+dz*.51],l=[mid[0]+bx,mid[1]-w*.44,mid[2]+bz],p=[mid[0]-bx,mid[1]-w*.68,mid[2]-bz];
 edge(g,start,l,end,mid,c,c,tip,tip);edge(g,start,mid,end,p,tint(c,.7),tint(tip,.94),tip,tint(c,.75))
}
function fan(g,x,y,z,a,h,r){
 const c=mix(jade,moss,r());
 for(let i=0;i<7;i++){
  const f=(i-3)*.57+a;
  blade(g,x,y,z,f,h*(.067+.077*r()),h*(.62+.38*r()),h*(.47+.52*r()),c,mix(0x82b449,0xe5de77,r()))
 }
}
function verdure(o){
 const {r,part}=o,land=part('溪谷与竹根边坡'),back=part('竹林深处'),front=part('带节的孟宗竹与新叶');
 const canopy=part('风过竹梢',(n,t)=>n.setPosition(.074*sin(t*.87),.051*sin(t*.56),.051*cos(t*.84)));
 land.patch(58,61,(u,v)=>{
  const x=(u-.5)*63,z=(v-.5)*66,k=smooth((-z-8.56)/8)+smooth((abs(x)-6.7)/9);
  const h=k*(1.92+.42*cos(x*1.83)+.51*sin(.663*z+x*.843));
  return [x,-.54+h,z,mix(0x234947,0x95b456,clip(.48+.31*sin(z*.509+x*.677)+.24*cos(3*x+z)))]
 });
 for(let j=0;j<3;j++)for(let i=0;i<32;i++){
  const x=(i-16)*1.38-.56+r(),z=-12.48-j*4.94-r()*2.28;
  const h=3.42+r()*5.03,w=.54+r()*.89,lean=r()-.5;
  const col=mix(0x266760,0xa2c473,r()*.74);
  back.tube([x,.01,z],[x+lean,h,z],w*.083,w*.06,col,5,1.14);
  back.ball(x+lean,h,z,w*1.72,w*.996,w*1.51,
    (a,b,c,l)=>mix(tint(col,.62),mix(col,0xe6ed9e,.45),l),9,5);
  back.ball(x,h*.76,z,w*1.27,w*.891,w*1.2,col,7,4);
  if(j===0)for(let k=0;k<4;k++){
   const a=k*T/4+.267*i;
   stone(back,x+lean+cos(a)*w*1.194,h+.372*sin(i+k),z+w*1.356*sin(a),
    .82*w,.63*w,.94*w,mix(col,0xe4eb8a,.124+.181*noise(i,k)),i+k)
  }
 }
 function pole(x,y,z,H,rt,side){
  const margin=z>-5.16;
  const d=margin?side*(.44*r()-.21):.39*(r()-.5)-side*H*(.054+.136*r()),e=r()-.5;
  const point=f=>[x+d*f*(.63+.37*f),y+H*f,z+e*f];
  const B=mix(0x458655,0xacb341,r()),n=6;
  const base=front.positions.length/3,N=8;
  for(let j=0;j<=N;j++)for(let k=0;k<3;k++){
   const t=(j+.043*k)/N,R=rt*(1-.266*t-.593*t**5)*(k===1?1.13:1);
   const [u,v,w]=point(t);
   for(let i=0;i<n;i++){
    const a=i*T/n,C=mix(k===0?deep:k===1?B:jade,k===1?0xe6e69c:0xc4ce59,clip(.43-.52*cos(a)+.14*t));
    front.v(u+R*cos(a),v,w+R*sin(a),tint(C,k===0?.7:.84+.15*t))
   }
   if(j||k)loop(front,base+(j*3+k-1)*n,base+(j*3+k)*n,n)
  }
  // Slender top shoots bend back into the crown. The main culms end inside
  // the leaves instead of a row of bare chopped tips against the sky.
  const [tx,ty,tz]=point(1);
  for(let i=0;i<4;i++){
   const a=.498*x+T*i/4,spread=margin?.486:.824;
   const u=tx+spread*cos(a),v=ty+.186+.364*noise(i,x),w=tz+spread*sin(a);
   front.tube([tx,ty-.34,tz],[u,v,w],.035,.014,jade,4);
   for(let k=0;k<5;k++){
    const h=noise(k+x,i+z);
    blade(canopy,u-.16*cos(a),v-.079,w-.158*sin(a),a+(k-2)*.664,.077+.088*h,.03-.362*h,
      spread*(.693+.682*h),mix(deep,jade,h),mix(0x6fad42,0xc0d572,h))
   }
  }
  // Offset clusters leave patches of mist between the stems.
  for(let i=0;i<3;i++){
   const d=(i%2?1:-1)*(margin?.344+.371*r():.63+.72*r()),f=.499+.172*i;
   const [u,v,w]=point(f);
   const x1=u+d,y1=v+.36+r()*.4,z1=w+.35*(r()-.5);
   front.tube([u,v,w],[x1,y1,z1],rt*.329,.024,B,5);
   for(let k=0;k<6;k++){
    const a=PI*(k*.347+.05*r()),l=margin?.32+.358*r():.461+.645*r();
    blade(canopy,x1-.39*d*(k%2),y1-.24*(k%2),z1,a,.086+l*.056,.196-r()*.583,l,mix(deep,jade,r()),mix(0x7eae46,0xd4db74,r()))
   }
  }
 }
 for(let i=0;i<16;i++){
  const x=i*1.143-9.14+r()*.5,z=-9.986-.818*r()+.132*x;
  pole(x,-.54,z,5.9+r()*4.28,.094+.127*r(),x>0?1:-1);
  stone(land,x,-.14,z,.877,r()*.693+.728,1.45,mix(deep,moss,r()),i);
  fan(land,x,.34,z+.49,.5,r()*.413+.653,r)
 }
 for(let side of [-1,1]){
  for(let i=0;i<9;i++){
   const z=-4.21+1.28*i+.66*r(),x=side*(5.62+1.318*r()+4.294*smooth((z+5.02)/5.66));
   const h=.31+r()*.735;
   stone(land,x,-.26,z,1.675,h,1.647,mix(deep,moss,r()),i);
   if(i<6)pole(x,h-.61,z,4.27+r()*4.68,.138+r()*.115,side);
   else pole(x+.74*side,h-.61,z,3.29+r()*4.11,.157,side);
   for(let k=0;k<3;k++)fan(land,x-side*(1.45*r()),h*.551-.27,z+r()-.5,PI*.5,.356+r()*.646,r)
  }
 }
}
function platform(o){
 const {s,r,part,cells}=o,g=part('老站台的拼花石板与盲沟'),plants=part('苔藓、矢车菊和蕨草');
 const soft=part('雨檐下的散射光',null,true),wet=s===2||s===4;
 const face=wet?0x668084:0x83928b,top=wet?0xbed5c5:0xf2d4ae;
 // Keep the level platform under the playable stones. Beyond it the
 // embankment descends just ahead of each tread and blends into the valley.
 const terrace=(x,z)=>{
  const side=smooth((abs(x)-3.52)*.52);
  let h=-.092-.224*side;
  for(let j=0;j<4;j++)h-=.119*smooth((z-3.731-.938*j)/.851);
  return h-.083*smooth((z-7.058)/.584)
 };
 g.patch(29,40,(u,v,i,j)=>{
  const f=j/32,x=(u-.5)*12.86,z=10.7*f-4.916+.164*x*max(0,1-f)**6;
  const k=smooth((abs(x)-3.52)*.52)+smooth((z-3.86)*.591);
  const earth=mix(0x444e4b,0x92aa56,clip(.211+k*.71+.113*sin(x*1.325-z)));
  const fern=mix(0x427050,0x9db455,clip(.39+.18*sin(x*3.32+z)+.187*cos(2.08*z-x*1.583)));
  return [x,terrace(x,z),z,mix(earth,fern,.65*smooth((z-3.486)*1.259))]
 });
 for(let i=0;i<49;i++){
  const x=i%7-3,z=(i/7|0)-3,y=.004*sin(1.54*x+.53*z);
  const patina=.14+r()*.31+.086*cos(2.31*x+z*.743);
  const c=mix(face,top,patina),j=i+100;
  cells.push([x,y,z]);
  ledge(g,x,y,z,.49,.481,.144,c,j);
  // Chiselled nicks and pale flecks are low enough to miss the landing pad.
  if(i%4!==1){
   const u=x-.32+r()*.12,v=z+.253+r()*.084;
   petal(g,[u-.128,y+.002,v],[u+.237,y+.002,v+.031],[u+.071,y+.002,v+.028],mix(c,top,.58),c,top);
   specks(g,x+.23,y+.002,z-.23,.247,.211,tint(c,.763),r,3)
  }
  if(r()<.47){
   for(let k=0;k<4;k++){
    const u=x-.346+.095*r(),v=z-.31+r()*.119;
    g.ball(u,y+.003,v,.024+.049*r(),.014,.022+.045*r(),mix(0x527837,0xb2bc50,r()),5,2)
   }
  }
  if(wet&&i%3!==0)cast(soft,x+.091,y+.005,z-.263,.214,.069,0xacdfdc,.47)
 }
 // The cutoff stones change shape along the boundary and carry on behind
 // the shelter. Rainwater falls through the grids to a lower culvert.
 for(let i=0;i<11;i++){
  const x=i*1.23-6.13,h=-.025-.108*smooth(abs(x)-3);
  ledge(g,x,h,-4.099+.023*sin(i*3.73),.627,.56,.231,mix(face,top,.28+.42*r()),i+88);
  ledge(g,x,h-.042,-4.83+.129*x,.629,.428,.264,mix(face,top,.24+.46*r()),i+79);
  if(i<2||i>8)continue;
  g.box(x,-.056,-3.557,1.193,.039,.162,black);
  for(let j=0;j<10;j++)g.box(x-.55+.12*j,-.018,-3.557,.057,.037,.173,0x53665b);
  g.box(x,-.012,-3.646,1.217,.047,.028,0x809287);
  g.box(x,-.012,-3.469,1.217,.047,.028,0x8b9280)
 }
 // Four short flights of the village path. Adjacent treads share their
 // cut line but are dressed back from it, including the bump in ledge().
 // Positions are also used by the litter, moss and reflected sky below.
 const steps=[];
 function tread(i,j,col,seed){
  const pitch=[1.116,1.169,1.203,1.235][j],shift=[.016,-.147,.103,-.064][j];
  const cut=n=>(n+.5)*pitch+shift+.084*sin(n*2.07+j*3.85);
  const a=cut(i-1),b=cut(i),x=(a+b)*.5;
  const z=4.006+.938*j+.018*sin(2.723*i+.977*j);
  const y=-.028-.119*j-.0018*abs(i)+.003*sin(1.62*i-.76*j);
  const w=.471*(b-a),d=.427-.011*noise(i,j);
  const patina=mix(col,wet?0x6b9690:0x92a364,.043+.093*noise(seed,11));
  ledge(g,x,y,z,w,d,.262,patina,seed);
  if(abs(i)>2)return;
  steps[7*j+i+3]={x,y,z,w,d};
  // Rain pools sit entirely on the upper face of a worn stone.
  if(wet&&noise(seed,7)>.43){
   cast(soft,x+.058,y+.004,z-.084,w*.512,.103,0xa4d6d5,s===4?.27:.41,10)
  }
  if(noise(i,j+9)<.535){
   const sign=i%2?1:-1;
   for(let n=0;n<3;n++){
    const u=x+sign*w*(.64-.099*n),v=z+.176+.018*sin(n*3.84+seed);
    const h=.024+noise(i,n+j)*.027;
    plants.ball(u,y+.003,v,h,.013,h*.725,mix(0x56803d,0xb5ba5e,noise(seed,n)),6,2)
   }
  }
 }
 for(let i=-5;i<=5;i++){
  tread(i,0,mix(face,top,.36+r()*.5),i+118);
  if(abs(i)<4){
   tread(i,1,mix(face,top,.12+.48*r()),i+91);
   tread(i,2,mix(face,top,.14+.3*r()),i+154);
   tread(i,3,mix(face,top,.33+.15*sin(i*6.67)),i+186)
  }
 }
 for(let side of [-1,1])for(let i=0;i<9;i++){
  const x=side*(3.896+.064*r()),z=-3.043+i*1.01,w=.29+r()*.26;
  const y=-.051-.06*r(),col=mix(face,moss,r()*.48);
  if(z<3.48)ledge(g,x,y,z,.427,.516,.234,col,174+i);
  const u=x+side*(z<3.48?.239:.685);
  stone(plants,u,-.129,z,w,.157+r()*.197,w*.853,mix(0x315e48,0xb6bd4b,r()),i);
  fan(plants,u,.031,z,r()*T,.31+.27*r(),r);
  if(i%3===0)for(let j=0;j<5;j++){
   const xc=u+(r()-.5)*.466,zc=z+(r()-.5)*.658,h=.28+r()*.217;
   plants.tube([xc,.03,zc],[xc,h,zc],.014,.012,moss,4);
   plants.ball(xc,h,zc,.062,.052,.062,j%2?0x99bffa:0xeecced,5,3);
   plants.ball(xc,h+.056,zc,.022,.016,.017,lamp,5,2)
  }
 }
 for(let i=0;i<89;i++){
  const a=T*r(),R=(3.749+r()*1.71)/max(abs(cos(a)),abs(sin(a))),x=R*sin(a),z=R*cos(a);
  const y=abs(x)>3.49?-.059:z>3.6?-.078:-.01;
  const d=r()*T,w=.106+r()*.192;
  const colour=mix(0x7c812f,0xdc8926,r());
  if(z<3.49)blade(plants,x,y,z,d,w*.142,.016,w,colour,0xf8ca58)
 }
 // Close chamfered steps and spill leaf litter down into the bamboo walk.
 // Keep the clumps well below the level of the hand in the entry view.
 for(let side of [-1,1]){
  for(let i=0;i<9;i++){
   const x=side*(4.038+.206*sin(i*2.52)+.22*r()),z=4.32+i*.347;
   const y=-.216-.117*(z-4);
   stone(plants,x,y,z,.453,.241+.088*r(),.562,mix(jade,moss,r()),i);
   fan(plants,x,y+.157,z,r()*T,.252+.236*r(),r);
   if(!(i%2))fan(plants,x-side*.292,y+.165,z+.278,r()*T,.267,r)
  }
 }
 for(let j=0;j<23;j++){
  const tier=j%4,bay=(j*3)%5-2,p=steps[7*tier+bay+3];
  const x=p.x+(r()-.5)*p.w*.67,z=p.z+(r()-.5)*p.d*.609;
  const len=.138+r()*.172,a=r()*T,dx=.5*len*cos(a),dz=.5*len*sin(a);
  blade(plants,x-dx,p.y+.005,z-dz,a,len*.16,.006,len,0x9d913e,j%3?0xedb13f:0x7cab39);
  cast(soft,x+.008,p.y+.002,z+.009,.041+abs(dx),.033+abs(dz),0x403924,.31,8)
 }
 return soft
}

function tracks(o,m){
 const {r,part,s}=o,g=part('双轨、枕木与竹林隧道'),portal=part('券石、隧道苔与垂蔓');
 const rb=(u,y,d,w,h,l,c)=>g.box(...onRail(u,y,d),w,h,l,c,yaw);
 rb(0,-.287,0,42,.396,2.716,0x52625d);
 for(let i=0;i<218;i++){
  const u=-7.2+16*r(),d=(r()-.5)*2.622,k=.038+r()*.147;
  const [x,y,z]=onRail(u,-.074,d);
  g.ball(x,y,z,k,k*.57,k*.73,mix(0x48564e,0xab967c,r()),5,2)
 }
 for(let j=-24;j<=28;j++)rb(.471*j,-.025,0,.186,.126,1.864,mix(umber,cedar,r()*.734));
 for(let d of [-1,1]){
  rb(0,.094,d*.675,33,.131,.091,0x4f4847);
  rb(0,.153,d*.675,33,.047,.127,0xa4b8ad);
  rb(0,.181,d*.675,33,.011,.044,0xf9e3b4)
 }
 // The opening has a deep interior built out of a segmented horseshoe.
 const P=(u,a,R)=>onRail(u,1.65+R*sin(a),R*cos(a));
 for(let d of [-1,1]){
  rb(-8.316,.68,1.51*d,8.17,2.01,.332,0x183c3b);
  for(let i=0;i<5;i++){
   rb(-4.346,.127+i*.34,1.569*d,.481,.331,.546,mix(0x43635e,0xa9946f,.64*r()));
   rb(-4.277,.129+i*.34,1.523*d,.524,.31,.45,mix(0x7e8270,0xbbb293,r()))
  }
  const [x,y,z]=onRail(-4.966,1.01,2.527*d);
  stone(portal,x,y,z,1.247,1.86,1.297,deep,d);
  stone(portal,x,2.162,z,1.56,1.021,1.21,moss,d+2)
 }
 for(let i=0;i<16;i++){
  const a=i*PI/16,b=(i+1)*PI/16,c=mix(0x69746c,0xbfb699,.36+r()*.64);
  edge(portal,P(-4.025,a,1.3),P(-11.487,a,1.3),P(-11.487,b,1.3),P(-4.025,b,1.3),0x334043,black,black,0x25353a);
  edge(portal,P(-4.032,a,1.83),P(-11.484,a,1.83),P(-11.484,b,1.83),P(-4.032,b,1.83),jade,deep,deep,jade);
  edge(portal,P(-4.027,a,1.29),P(-4.027,b,1.29),P(-4.027,b,1.845),P(-4.027,a,1.845),0x344742);
  edge(portal,P(-4.007,a+.004,1.32),P(-4.007,b-.004,1.32),P(-4.009,b-.004,1.819),P(-4.009,a+.004,1.819),tint(c,.71),c,c,tint(c,.85))
 }
 rb(-11.366,1.27,0,.24,3.5,2.82,black);
 for(let i=0;i<11;i++){
  const [x,y,z]=onRail(-4.829-r()*.567,3.22+r()*.218,(i-5)*.398);
  stone(portal,x,y-.27,z,1.252,.43+.387*r(),.858,mix(jade,moss,r()),i);
  fan(portal,x+.693,y+.174,z,r()*T,.29+.731*r(),r);
  if(i%2===0){
   const l=.45+r()*.68;
   portal.tube([x+1.07,y,z],[x+1.15,y-l,z],.024,.017,jade,5);
   for(let j=0;j<6;j++)blade(portal,x+1.12,y-l*j/6,z,j%2?1.32:-1.4,.056,-.226,.228,jade,reed)
  }
 }
 for(let i=0;i<2;i++){
  const u=i===0?-3.615:5.49;
  rb(u,2.269,-1.414,.172,5.23,.183,0x604b3b);
  rb(u,4.568,-.568,.134,.109,2.01,0x41352c);
  g.tube(onRail(u,3.679,-1.394),onRail(u,4.553,-.508),.047,.04,black,6);
  for(let j=0;j<3;j++){
   const [x,y,z]=onRail(u,4.647,-1.292+.584*j);
   g.turned(x,y,z,[[.049,0,black],[.091,.077,ice],[.064,.129,ice],[.066,.172,black]],7)
  }
 }
 for(let k=0;k<3;k++){
  const d=-1.292+.584*k;
  for(let j=-1;j<=1;j++)for(let i=0;i<8;i++){
   const p=v=>onRail(-3.615+9.105*(j+v),4.806-.235*sin(v*PI),d);
   g.tube(p(i/8),p((i+1)/8),.017,.017,0x39382f,4)
  }
 }
 for(let i=0;i<8;i++){
  const [x,y,z]=onRail(i*.971-3.41,-.059,0);
  cast(m,x,y,z,1.14,1.22,black,.46)
 }
}
function localTrain(o){
 const {s,part}=o;
 let depart=-1;
 function position(n,t,state){
  if(s===5&&state.status==='won'&&depart<0)depart=t;
  const f=clip(t/1.75),run=depart<0?0:clip((t-depart)/3.2);
  const d=3.109-7.34*(1-f)**2+13.7*run*run;
  return d
 }
 const body=part('竹影慢车 · 到站停车',(n,t,state)=>{
  const d=position(n,t,state);
  n.setPosition(ax*d,0,rz+az*d);n.setRotationFromEuler(0,yaw*180/PI,0)
 });
 const g=body,dark=0x173e44,roof=0xdcd6be,light=0xf8e9ba,glass=s>=4?0xe6a54b:0x35778c;
 const paint=s===1?0xe35232:s===2?0x168486:s===3?0xee7f2b:s===4?0x176860:0xcb473d;
 const length=6.182;
 // Rounded cross sections of the car run longitudinally, including the
 // coloured belt, underbody skirt and two shoulders of the cream roof.
 const profile=[
  [.772,.535,0x333735],[.957,.621,paint],[.986,.789,paint],[.993,1.035,paint],
  [.995,1.089,light],[.987,1.139,light],[.983,1.176,paint],[.975,1.289,paint],
  [.962,1.312,0xe9d7aa],[.941,2.176,light],[.933,2.319,light],[.983,2.342,paint],
  [1.019,2.398,paint],[1.031,2.435,dark],[1.018,2.514,roof],[.919,2.612,roof],
  [.753,2.697,roof],[.395,2.759,roof],[0,2.788,roof]
 ];
 for(const sign of [-1,1]){
  g.patch(8,profile.length-1,(u,v,i,j)=>{
   const [w,h,c]=profile[j];
   const start=[-length,-length+.028,-length+.11,-length+.245,-length*.5,-.238,-.106,-.033,0][i];
   const q=[.736,.854,.958,1,1,1,.96,.86,.746][i];
   return [start,h,w*q*sign,tint(c,(.796+.19*q)*(sign<0?.977:.94)+.058*v)]
  });
  for(const f of [0,-length]){
   for(let j=1;j<profile.length;j++){
    const [w,h,c]=profile[j],[w0,h0,c0]=profile[j-1];
    edge(g,[f,h0,0],[f,h0,sign*w0*.736],[f,h,sign*w*.736],[f,h,0],c0,c0,c,c)
   }
  }
  // Reflective bevels and an interior sill give each window depth.
  for(let j=0;j<6;j++){
   const x=-.648-j*.963,door=j===1||j===5,w=door?.575:.745;
   if(door){
    g.box(x,1.469,sign*.985,w+.154,1.635,.048,paint);
    g.box(x,.982,sign*1.017,w,.502,.032,tint(paint,.827));
    g.box(x,.639,sign*1.043,w+.128,.102,.172,0x4f615a);
    g.box(x,1.157,sign*1.046,.157,.038,.038,birch)
   }
   const d=sign*(door?1.022:.973),side=.5*w;
   g.box(x,1.769,d,w+.065,.848,.074,0x35504d);
   const f=d+sign*.042;
   edge(g,[x-side,1.407,f],[x+side,1.407,f],[x+side,2.127,f],[x-side,2.127,f],
    s>=4?0xd5833f:0x296875,glass,s>=4?0xffed8e:0x94bfc4,s>=4?0xffdf7d:0x80b2be);
   g.box(x,1.959,f+sign*.018,w,.043,.027,0x45695e);
   petal(g,[x-side+.037,1.471,f+sign*.012],[x-.092,2.107,f+sign*.012],[x+.128,2.107,f+sign*.012],
    glass,s>=4?0xffe783:0xc5dfd8,glass);
   if(door)g.box(x,1.496,f+sign*.033,.039,1.521,.033,umber)
  }
  for(const x of [-.746,-1.526,-4.664,-5.446]){
   g.ball(x,.409,.676*sign,.235,.23,.12,black,11,6);
   g.ball(x,.41,.786*sign,.141,.141,.044,0x9ea699,8,4);
   g.ball(x,.41,.83*sign,.066,.066,.026,slate,6,3)
  }
  g.box(-3.16,.819,sign*.996,1.532,.056,.028,0xf8c756);
  g.ball(-3.157,.863,sign*1.022,.186,.186,.045,light,10,6);
  g.ball(-3.157,.867,sign*1.061,.114,.114,.021,paint,10,5);
  for(let f of [0,-length]){
   const u=f===0?1:-1,v=.358*sign;
   g.box(f+u*.018,1.785,v,.071,.887,.636,dark);
   g.box(f+u*.063,1.793,v,.024,.753,.541,glass);
   g.box(f+u*.009,.704,v,.098,.219,.557,0x5c5650);
   g.ball(f+u*.051,1.181,v*1.34,.116,.138,.139,dark,8,4);
   g.ball(f+u*.121,1.181,v*1.34,.081,.104,.103,f===0?flame:red,9,5)
  }
 }
 g.box(-length*.5,.444,0,4.39,.262,1.34,0x384946);
 g.box(.043,.468,0,.316,.195,.419,black);
 g.box(.063,2.268,0,.049,.173,.723,dark);
 g.box(.089,2.27,0,.022,.086,.567,lamp);
 for(const x of [-.94,-4.97]){
  g.box(x,2.82,0,.834,.194,1.194,0x888f85);
  for(let i=0;i<6;i++)g.box(x-.331+.131*i,2.926,0,.052,.044,1.02,0x485d58)
 }
 // The spring collector is folded under the tunnel and opens only after
 // its rear brace clears the final ring of the arch.
 const c=part('出隧道后张开的菱形集电弓',(n,t,state)=>{
  const d=position(n,t,state),open=smooth((d-.072)/1.53);
  n.setPosition(ax*d,2.796,rz+az*d);n.setRotationFromEuler(0,yaw*180/PI,0);
  n.setScale(1,.042+.958*open,1)
 });
 for(const side of [-1,1]){
  const z=side*.31;
  g.box(-3.27,2.797,z,.503,.113,.126,0x3d4944);
  wire(c,[[-3.177,.02,z],[-2.446,.957,z],[-3.136,1.741,z]],.041,black,5);
  wire(c,[[-3.387,.02,z],[-4.021,.94,z],[-3.136,1.741,z]],.041,dark,5)
 }
 c.box(-3.136,1.77,0,.183,.066,1.321,black);
 c.box(-3.136,1.862,0,.117,.152,.126,black);
 c.tube([-3.255,.053,-.372],[-3.255,.053,.372],.049,.049,slate,6);
 c.tube([-4.021,.94,-.349],[-4.021,.94,.349],.039,.039,black,6);
 g.box(.062,2.402,0,.199,.077,1.467,paint)
}

function shelter(o,m){
 const {part,r,s}=o,g=part('站舍、漆木长凳与雨链'),lit=part('旧钟的珐琅表盘与站灯',null,false,true);
 // Keep the near eave clear of the three objective cards on a 390px lens.
 const x=-2.54,z=-5.225,w=1.414;
 g.box(x,-.161,z,2.784,.271,1.281,0x637369);
 for(let i=0;i<6;i++)g.box(x-1.155+.462*i,-.023,z,.444,.064,1.252,0xabb39b);
 for(const sign of [-1,1]){
  const u=x+1.06*sign;
  g.box(u,1.017,z-.18,.139,2.209,.147,cedar);
  g.box(u,.141,z-.18,.251,.355,.25,slate);
  g.box(u,1.952,z,.164,.122,1.371,cedar);
  for(let d of [-1,1]){
   g.tube([u,1.434,z-.184],[u,1.948,z+d*.578],.062,.06,cedar,5);
   g.tube([u,1.412,z-.18],[u+d*.47,1.972,z-.18],.06,.058,cedar,5)
  }
 }
 g.box(x,2.063,z-.18,2.724,.211,.179,0x704430);
 // Individual half-round tiles curl up along the edge of the short canopy.
 for(let d of [-1,1]){
  const b=z+d*.787,f=d>0?0x365e65:0x547d79;
  edge(g,[x-w,2.574,z],[x+w,2.574,z],[x+w,2.097,b],[x-w,2.097,b],f,f,0x29494c,0x29494c);
  g.box(x,2.074,b,2*w+.055,.172,.13,cedar);
  for(let i=0;i<19;i++){
   const a=x-w+2*w*i/18;
   g.tube([a,2.56,z],[a,2.124,b],.064,.071,mix(f,0x99b9b1,.19+.326*r()),6);
   g.ball(a,2.131,b,.067,.068,.067,0x516f6d,6,3)
  }
  g.tube([x+d*w,2.58,z],[x+d*w,2.08,b],.079,.084,cedar,5);
  petal(g,[x+d*w,2.08,z-.787],[x+d*w,2.08,z+.787],[x+d*w,2.567,z],0x845638,cedar,0x53362c)
 }
 g.tube([x-w-.083,2.62,z],[x+w+.083,2.62,z],.099,.099,0x6c9690,9);
 g.tube([x-w,2.019,z+.851],[x+w,2.019,z+.851],.054,.046,0x465e51,6);
 const drop=x-w+.114;
 for(let j=0;j<10;j++){
  g.turned(drop,1.853-j*.176,z+.831,[[.025,-.07,bronze],[.081,.046,0x975341],[.078,.076,birch],[.039,.053,umber]],7)
 }
 g.turned(drop,0,z+.831,[[.183,-.154,slate],[.257,.113,0x446b66],[.235,.165,0x769089],[0,.163,0x357789]],11);
 cast(m,x,.009,z,1.772,.938,0x194244,.46);
 for(let j=0;j<3;j++){
  g.box(x,.441,z-.18+j*.144,1.82,.064,.131,birch);
  g.box(x,.558+j*.15,z-.237,1.82,.137,.059,mix(0x98512e,birch,j*.236))
 }
 for(let d of [-1,1])g.box(x+d*.682,.2,z,.128,.473,.438,umber);
 const bag=x-.524;
 g.box(bag,.699,z,.618,.422,.328,0xc57235);
 g.box(bag,.824,z,.642,.074,.339,birch);
 for(let d of [-1,1])g.box(bag+d*.171,.7,z,.049,.477,.36,umber);
 wire(g,[[bag-.11,.93,z],[bag-.1,1.027,z],[bag+.103,1.027,z],[bag+.114,.94,z]],.024,umber);
 // A curled station cat, asleep in the dry part of the bench.
 const u=x+.311,f=z+.019;
 g.ball(u,.629,f,.364,.201,.183,0xf4bc6b,10,6);
 g.ball(u+.227,.751,f+.046,.162,.161,.149,paper,10,6);
 for(let sign of [-1,1]){
  g.tube([u+.22+sign*.091,.82,f+.069],[u+.219+sign*.143,.989,f+.068],.081,.007,0xcf6b2d,6);
  g.ball(u+.22+sign*.061,.771,f+.186,.033,.012,.009,black,5,2)
 }
 g.ball(u+.217,.729,f+.194,.019,.011,.011,rust,5,2);
 wire(g,[[u-.27,.66,f],[u-.333,.549,f+.17],[u-.104,.534,f+.214],[u+.018,.55,f+.19]],[.062,.082,.076,.039],0xd5762c);
 // Clock pavilion with two visible hands and a station bell.
 const cx=-1.456,cy=1.675,F=z+.716;
 g.box(cx,1.912,F,.103,.341,.118,umber);
 g.ball(cx,cy,F,.321,.321,.083,0x193e40,16,8);
 lit.ball(cx,cy,F+.062,.26,.26,.039,0xffefb8,14,8);
 for(let i=0;i<12;i++){
  const a=T*i/12;
  g.ball(cx+.216*cos(a),cy+.216*sin(a),F+.111,.014,.018,.008,black,4,2)
 }
 g.tube([cx,cy,F+.12],[cx-.121,cy+.083,F+.12],.021,.018,black,5);
 const hand=part('站钟的秒针',(n,t)=>{
  n.setPosition(cx,cy,F+.125);n.setRotationFromEuler(0,0,-6*t)
 },false,true);
 hand.tube([0,-.044,0],[0,.194,0],.012,.008,red,5);
 hand.ball(0,0,0,.032,.034,.014,red,6,3);
 bell(o,-2.593,1.954,z+.465,s===3?.246:.163,'发车铃');
 for(let i=0;i<2;i++){
  const u=-3.33+2*i;
  lit.box(u,2.006,z-.067,.218,.096,.446,flame)
 }
 if(s===2){
  for(let j=0;j<2;j++){
   const drips=part('檐下的雨滴 '+j,(n,t)=>n.setPosition(drop,1.994-1.96*((t*1.067+j*.5)%1),z+.909),true,true);
   drips.ball(0,0,0,.028,.079,.034,tint(0xccf6f6,1,.78),6,3)
  }
 }
}
function stationPost(o,m){
 const {part,s}=o,g=part('站台信筒与回程信号灯'),lit=part('守候的暖光',null,false,true);
 const x=3.356,z=-4.114;
 cast(m,x+.189,.012,z,.755,.419,0x25453a,.47);
 g.turned(x,0,z,[[.32,-.184,deep],[.269,.141,black],[.157,.212,0x673432],[.159,.416,red],
  [.302,.461,0x872d29],[.326,.519,0xf15a38],[.322,1.277,0xda3226],[.383,1.293,0xa32223],
  [.371,1.383,0xe73326],[.319,1.465,0xfa5836],[.174,1.517,0xff8c4b],[0,1.532,0xffb95c]],14);
 g.box(x,1.145,z+.314,.436,.131,.052,0x642423);
 g.box(x,1.177,z+.361,.442,.043,.093,0x942320);
 g.box(x,1.115,z+.349,.324,.042,.037,black);
 g.box(x,.808,z+.324,.321,.228,.037,paper);
 for(let sign of [-1,1])g.tube([x,.762,z+.347],[x+sign*.147,.894,z+.347],.018,.016,red,4);
 const u=3.564,v=-4.848;
 g.box(u,1.284,v,.141,2.625,.144,0x4a4241);
 g.box(u,.256,v,.246,.582,.251,slate);
 g.box(u,2.392,v,.411,.854,.23,black);
 for(let j=0;j<2;j++){
  const h=2.223+.351*j;
  g.ball(u,h,v+.118,.163,.164,.091,0x34565b,10,6);
  g.box(u,h+.163,v+.177,.401,.064,.321,0x293e41);
  lit.ball(u,h,v+.161,.12,.12,.068,((s===5)===(j===0))?(j?0xff5630:0x53f792):0x2c5659,9,5)
 }
 if(s===5){
  const letter=part('站长夹在信筒口的回信',(n,t,state)=>{
   const p=state.status==='won'?1:0,q=.43*(state.pulse||0);
   n.setPosition(x-.42*q-.721*p,1.223+.064*sin(1.97*t)+.82*q+1.254*p,z+.391+.049*cos(1.42*t));
   n.setRotationFromEuler(-24-19*sin(t*1.17),-14*cos(.713*t),9+12*sin(t*1.864))
  },false,true);
  letter.box(0,0,0,.583,.374,.028,paper);
  petal(letter,[-.283,.179,.018],[.283,.179,.018],[0,-.044,.021],0xfffae9,paper,0xecaf69);
  letter.ball(0,-.018,.034,.057,.063,.029,red,7,4)
 }
 if(s>=4){
  const u=-.994,z0=-4.877,d=2.54,width=3.664;
  for(let side of [0,1])g.box(u+side*width,d*.5,z0,.084,d,.092,cedar);
  for(let i=0;i<10;i++){
   const P=f=>[u+width*f,d-.314*sin(PI*f),z0];
   g.tube(P(i/10),P((i+1)/10),.017,.018,umber,5);
   if(i%2===0)continue;
   const [a,h,b]=P(i/10);
   g.tube([a,h,b],[a,h-.166,b],.021,.021,umber,5);
   const points=i===1||i===9?0:(i-1)/2;
   g.turned(a,h-.298,b,[[.061,-.161,bronze],[.121,-.11,0x905838],[.14,0,0xd08a4f],[.121,.11,0xba7541],[.078,.15,bronze]],9);
   const shade=part('点亮的候车灯 '+i,(n,t,state)=>{
    const k=o.progress(state,'beacons',3)+.001>=points?1+.017*sin(t*1.712+i):.001;
    n.setPosition(a,h-.298,b);n.setScale(k,k,k)
   },false,true);
   shade.turned(0,0,0,[[.068,-.164,bronze],[.131,-.112,0xff9d21],[.15,0,flame],[.13,.111,lamp],[.08,.154,bronze]],9);
   if(points===0)lightPool(m,a,.011,b,.923)
  }
 }
}
function bambooWind(o){
 const {r,part,s}=o;
 for(let j=0;j<3;j++){
  const leaves=part('月台两端的飞叶 '+j,(n,t,state)=>{
   const q=(t*.154+.333*j)%1;
   n.setPosition(.47*cos(t*.75+j)+.086*(state.pulse||0),3.68-4.61*q,.287*sin(t*.56+j));
   const k=min(1,q*8,(1-q)*8);n.setScale(1,k,1)
  });
  for(let i=0;i<(s===1?21:10);i++){
   const x=15*r()-7.5,z=abs(x)<4.54?-4.31-r()*3.28:-5+8*r();
   blade(leaves,x,2.51*r(),z,T*r(),.031,-.041,.135+r()*.187,reed,s===1?0xffdd40:0xc6cd41)
  }
 }
 if(s===2)for(let j=0;j<3;j++){
  const rain=part('雨幕 '+j,(n,t)=>{
   const q=(t*1.384+.334*j)%1;n.setPosition(.48*q,-7.5*q,0)
  },true,true);
  for(let i=0;i<78;i++){
   const x=(r()-.5)*17,z=abs(x)<4.62?-4.79-r()*5.56:-6+r()*12,y=4.4+r()*6;
   petal(rain,[x,y,z],[x-.016,y,z],[x-.034,y+.257+r()*.254,z],tint(0xd9f2ff,1,.21),tint(0xdaedfc,1,.44),tint(0xb7d4e2,1,.01))
  }
 }
 if(s>=4)for(let j=0;j<3;j++){
  const sparks=part('竹间流萤 '+j,(n,t)=>{
   n.setPosition(.157*sin(.94*t+j),.351*cos(.76*t+2*j),.162*sin(.53*t+j))
  },false,true);
  for(let i=0;i<17;i++){
   const x=(r()-.5)*13,z=abs(x)>4.22?-6.25+r()*8.73:-4.176-r()*4.17,w=.014+.021*r();
   sparks.ball(x,r()*3.58+.372,z,w,w,w,0xf6f374,5,3)
  }
 }
}
W.locations.bamboo=function(stage){
 const s=clip(stage.ordinal||1,1,5);
 const [sky,fog,light]=[
  [0x65badd,0xfff1bb,[1.039,1.073,.949]],
  [0x7294a3,0xc9dfd9,[.826,.966,.977]],
  [0x589bd6,0xffedb5,[1.076,1.012,.867]],
  [0x243963,0x60838a,[.518,.704,.791]],
  [0x807bbc,0xffc191,[1.056,.823,.809]]
 ][s-1];
 const o=shop(stage,{seed:47971,sky,fog,light,lift:[.182,.274,.339],haze:.9,pitch:11.8,yaw:12.35,distance:18.63,aim:-3.71});
 ranges(o,false);verdure(o);
 const m=platform(o);
 tracks(o,m);localTrain(o);shelter(o,m);stationPost(o,m);bambooWind(o);
 return o.finish()
};
})(window.WindSpace);
