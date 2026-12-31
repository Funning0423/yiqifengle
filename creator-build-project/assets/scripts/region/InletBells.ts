import type {Surface} from './LakesideInlet';

type Point3=[number,number,number];
export type InletPeg={index:number;tip:Point3;scale:number};
type ReadMark={attemptId:string;stageId:string;regionPieces?:{index:number;progress:number;done:boolean}[]};

/** The upper water is a physical courtyard. Every hook belongs to one of
 * the existing chimes. Hit order, retries and star count stay with the port. */
export function chimeWharf(g:Surface,lightPool:Surface,chapter:number){
 const pegs:InletPeg[]=[];
 const wood=0x874734,oak=0xc8844c,cream=0xffdfa6,iron=0x295b5e;
 const {cos,sin,abs}=Math;
 const post=(x:number,z:number,h:number,r=.056,base=-.17)=>{
  const p=(y:number):Point3=>[x,y,z];
  g.bar(p(base),p(h),r*1.126,r,wood,8);
  g.bar(p(base<0?.012:base),p(base<0?.201:base+.118),r*1.31,r*1.17,iron,8);
  for(const v of [h-.12,h-.055])g.bar(p(v),p(v+.028),r*1.103,r*1.104,cream);
  g.bar(p(h),p(h+.056),r*1.287,r*1.15,0xe49338);
  g.ball(p(h+.06),r*1.19,r,r*1.19,0xc98336,0xffde62,7,3);
  if(base<0)lightPool.veil([x,.024,z],r*3.2,r*2.9,0x295b5e,.48);
 };
 const rod=(a:Point3,b:Point3,r=.046,c=wood)=>g.bar(a,b,r,r,c,7);
 function mark(index:number,x:number,y:number,z:number,scale=1){
  pegs.push({index,tip:[x,y,z],scale});
  g.ball([x,y-.017,z],.061,.058,.057,0x913f26,0xffcd63,7,4);
 }
 const float=(x:number,z:number,w:number,d:number,h:number)=>{
  const n=Math.ceil(w/.227);
  for(let j=0;j<n;j++)g.box([x+w*((j+.5)/n-.5),h+.006*cos(9*j),z],w/n-.01,.087,d+.037*cos(5*j),[0xc98e5f,0xe5a671,0xd9975d,0xd69461][j%4]);
  for(const s of [-1,1]){
   g.box([x,h-.09,z+s*d*.332],w+.043,.119,.077,wood);
   g.box([x,h-.013,z+s*d*.505],w+.037,.07,.042,cream);
  }
  lightPool.veil([x,.015,z],w*.78,d*.92,0x15495d,.58);
 };
 // Two pitched clay slopes with a warm timber fascia. Continuous narrow
 // eave highlights survive at phone size without the corrugated tube silhouette.
 const eaves=(x:number,z:number,y:number,w:number,depth:number,red:boolean)=>{
  const low=red?0x9a4332:0x224757,wall=red?0xc35939:0x235e71;
  const top=red?0xf18e54:0x66aca3,crest=red?0xffc073:0x9dd2bb;
  const point=(u:number,v:number,h=0,lip=0):Point3=>{
   const end=u*u*u*u;
   return [x+u*w*(.889+.111*abs(v)),y+h+(.039+.086*abs(v))*end-.223*abs(v)+.044*v*v,z+v*depth+lip];
  };
  for(let k=0;k<12;k++){
   const a=(k-6)/6,b=(k-5)/6;
   g.pane(point(a,-1),point(b,-1),point(b,0),point(a,0),low,wall);
   g.pane(point(a,0),point(b,0),point(b,.611),point(a,.611),low,k%3===2?wall:top);
   g.pane(point(a,.611),point(b,.611),point(b,1),point(a,1),k%3===2?wall:top,wall);
   g.pane(point(a,1),point(b,1),point(b,1,-.086),point(a,1,-.086),wood,low);
   rod(point(a,1,-.039,.015),point(b,1,-.039,.015),.022,cream);
   rod(point(a,0,.021),point(b,0,.021),.038,low);
   rod(point(a,-.019,.057),point(b,-.019,.057),.015,crest);
   if(k%2===1){
    rod(point(a,0,.004),point(a,.611,.012),.016,wall);
    rod(point(a,.611,.012),point(a,1,.013),.016,wall);
   }
  }
  for(const s of [-1,1]){
   const end=point(s,0,.071);
   for(const side of [-1,1])rod(end,point(s,side),.038,wood);
   g.ball(end,.053,.076,.054,0xc4723e,0xffdb7f,7,4);
   rod(point(.985*s,1,-.089),[x+s*w*.765,.739,z+depth-.072],.039,oak);
  }
 };
 if(chapter===0){
  // The first pair hangs from the central bridge posts, facing the lake.
  for(const side of [-1,1]){
   const x=.6075*side,z=5.26+.044*x,h=.219+.54*(1-(x/2.43)**2);
   rod([x,h+.31,z+.34],[x,h+.343,z+.711],.036);
   mark(side===-1?23:25,x,h+.318,z+.668,1.07);
  }
 }
 if(chapter===1){
  // Two sheltered landings, aligned to the individual shores.
  for(const s of [-1,1]){
   const x=2.16*s,z=5.276+s*.104;
   float(x,z,1.763,.725,.257);
   float(x+s*.497,z+.337,.728,.488,.235);
   for(const t of [-1,1]){
    post(x+s*t*.735,z+.267,1.154,.066);
    post(x+s*t*.735,z-.292,.54,.067);
   }
   rod([x-.886,1.109,z+.271],[x+.886,1.109,z+.271],.063);
   for(const t of [-1,1]){
    const px=x+t*s*.349;
    mark((s<0?14:20)+(t<0?14:0),px,1.067,z+.489,1.058);
    rod([px,1.111,z+.211],[px,1.12,z+.488],.042,wood);
   }
   eaves(x,z,1.377,.972,.393,false);
   // A life ring faces the water on each jetty, almost flush with the stanchion.
   for(let j=0;j<12;j++){
    const p=(a:number):Point3=>[x+s*.756+.131*cos(a),.697+.139*sin(a),z+.356];
    rod(p(j*.523599),p((j+1)*.523599),.038,j%3?0xff592c:0xffedbb);
   }
  }
 }
 if(chapter===2){
  // A broken stepping-stone path with wet shelves and little irises
  // clustered by depth, instead of a chain of floating green balls.
  for(let j=0;j<10;j++){
   const x=(j-4.5)*.571+.051*cos(11*j),z=4.907+.285*cos(1.65*x)+.113*sin(4*j);
   const r=.231+.068*sin(5*j)+.076*(j%3===1?1:0),d=r*(.74+.23*sin(9*j));
   const y=.077+.033*sin(22*j+1.2);
   g.ball([x,y-.067,z],r,.114,d,0x356168,0x9ca799,7,4);
   g.ball([x-.012,y+.024,z],r*.88,.044,d*.911,0x829590,j%2?0xe7cf9e:0xc2c2a4,7,3);
   lightPool.veil([x,.011,z],r*1.66,r*1.13,0x194964,.58);
   if(j%3===0||j===5){
    for(let k=0;k<9;k++){
     const px=x+.128*cos(k*3.721+j)+.114,pz=z+.127*sin(k*3.721+j)-.164;
     const h=.178+.247*(.51+.49*cos(k*2.13+j));
     const dx=.168*cos(k*4.31),q=.091*sin(k*7);
     g.pane([px-.041,.017,pz],[px+.059,.012,pz],[px+dx+.02,h,pz+q],[px+dx-.018,h-.018,pz+q],0x327861,k%3?0xc7d45c:0x92c06e);
     if(k%3===1){
      const a=px+dx,b=pz+q;
      for(let f=0;f<4;f++)g.ball([a+.062*cos(f*1.57),h+.026,b+.066*sin(f*1.57)],.066,.042,.069,0xca818a,j%2?0xffe3c6:0xfff5df,5,3);
      g.ball([a,h+.05,b],.047,.042,.041,0xdc651d,0xffcc53,5,3);
     }
    }
   }
  }
  for(const s of [-1,1]){
   const p=(u:number):Point3=>[s*(.44+1.617*u),.913+.346*(u-.52)**2,5.774-.125*u];
   post(s*.44,5.774,1.09,.048);
   post(s*2.057,5.649,1.09,.048);
   for(let i=0;i<9;i++){
    const a=p(i/9),b=p((i+1)/9);rod(a,b,.031,0x955436);
    if(![0,1,4,7].includes(i))continue;
    const [x,y,z]=a,d=i%3?.094:.14;
    g.pane([x-.029,y,z],[x+.032,y+.053,z],[x+d,y+.133,z+.17],[x+.151,y+.086,z+.218],0x38755d,0xcdd85e);
   }
   for(const t of [0,1]){
    const [x,y,z]=p(.256+t*.502);
    mark((s===-1?16:18)+14*t,x,y-.013,z,.926);
   }
  }
 }
 if(chapter===3){
  // A shallow roof keeps the far eaves clear of the three status markers.
  for(const s of [-1,1]){
   const x=1.851*s;
   float(x,5.123,1.99,.653,.244);
   float(1.084*s,5.159,.535,.795,.211);
   for(const t of [-1,1]){
    const z=t<0?4.896:5.409;
    for(const end of [-1,1])post(x+s*end*.869,z,1.095,.066);
    rod([x-1.077,.971,z],[x+1.077,.971,z],.068);
   }
   eaves(x,5.126,1.225,1.118,.391,true);
   for(let i=0;i<3;i++){
    const q=x+s*.566*(i-1);
    rod([q,.98,5.412],[q,.946,5.781],.036,wood);
    mark((s<0?[3,0,42]:[45,6,48])[i],q,.965,5.762,.968);
   }
  }
  for(let i=0;i<9;i++){
   const x=-.955+.23875*i;
   g.box([x,.318-.071*x*x,5.177],.231,.078,.432,0xcc9a6b);
  }
  for(const edge of [-1,1])for(let k=-4;k<4;k++){
   const p=(i:number):Point3=>[i*.239,.538-.00433*i*i,5.179+.224*edge];
   rod(p(k),p(k+1),.026,wood);
   if(k%2===0)post(k*.239,5.179+.224*edge,.582-.00433*k*k,.032,.296-.00433*k*k);
  }
  lightPool.veil([0,.013,5.214],1.337,.41,0x245767,.539);
 }
 if(chapter===4){
  // A single clothesline from the two far posts. Small cloth knots keep
  // the empty places legible; the returned bells hang free over open water.
  for(const s of [-1,1]){
   float(s*2.63,5.078,.778,.688,.241);
   post(s*2.39,5.38,1.543,.084);
   post(s*2.409,4.80,.466,.061);
   rod([s*2.473,1.128,5.354],[s*2.972,.262,5.163],.06);
  }
  const point=(u:number):Point3=>[2.39*u,1.015+.387*u*u,5.38+.209*(1-u*u)];
  for(let k=0;k<24;k++){
   const a=point(k/12-1),b=point((k+1)/12-1);
   rod(a,b,.022,0x8c4a34);
   if((k+2)%4!==0)continue;
   const [x,y,z]=a;

   const c=[0xff673e,0x35c8bc,0xffb033,0xffe9ba,0xff643b,0x26b7a8][(k-2)/4];
   const tail=k%8===2?.351:.301;
   const tip:Point3=[x+.104,y-tail,z+.145];
   g.pane([x-.156,y,z],[x+.153,y,z],[x+.209,y-.064,z+.02],[x-.083,y-.106,z+.052],c,c);
   g.pane([x-.083,y-.106,z+.052],[x+.209,y-.064,z+.02],tip,tip,c,0xffc66b);
  }
  for(let k=-2;k<=2;k++){
   const [x,y,z]=point(k/3);
   mark(k+24,x,y,z,1.12);
  }
 }
 if(chapter===5){
  // The engraved six-bell arch. Its keystone bears the same leaf shape as
  // the traveller's journal. Span the carved lintel over the water, with
  // clear space underneath for the family of ducks.
  for(let i=0;i<27;i++){
   const a=.194+.102*i,b=a+.102;
   const p=(r:number,u:number,z:number):Point3=>[2.51*r*cos(u),.805*r*sin(u)-.056,z+.083*cos(u)];
   g.pane(p(.813,a,5.633),p(.813,b,5.633),p(1,b,5.633),p(1,a,5.633),0x974c31,i%2?0xf0b561:0xffca7c);
   rod(p(.821,a,5.664),p(.821,b,5.664),.036,cream);
  }
  const y=(x:number)=>.219+.54*(1-(x/2.43)**2);
  for(let i=0;i<6;i++){
   const x=(i-2.5)*.713,h=y(x)+.45,z=5.635+.044*x;
   post(x,5.596+.044*x,h+.022,.042,h-.45);
   rod([x,h-.038,z-.172],[x,h,z+.205],.046,oak);
   mark([36,29,23,25,33,40][i],x,h-.017,z+.179,.946);
  }
  g.box([0,.806,5.68],.398,.374,.119,0x583e34);
  g.box([0,.807,5.753],.354,.318,.043,iron);
  for(const s of [-1,1]){
   g.pane([0,.711,5.782],[.157*s,.816,5.782],[.121*s,.911,5.782],[.035*s,.865,5.782],0xf09045,0xffedaa);
  }
 }
 for(const a of pegs)lightPool.veil([a.tip[0],.016,a.tip[2]+.11],.129,.25,0xfab55c,.286,10);
 return pegs;
}

/** One shared mesh. Each recovered bell is supported by its own pivot. */
export function recoveredBell(g:Surface){
 g.bar([0,0,0],[0,-.121,0],.018,.017,0x954f2b);
 const profile=[[0,-.375,0x5f3829],[.146,-.375,0x914222],[.162,-.335,0xf8ae43],[.156,-.302,0xffeb82],
  [.122,-.286,0xc97c21],[.111,-.179,0xfabb3d],[.067,-.113,0xffdb52],[0,-.103,0xffffb2]];
 g.net(12,profile.length-1,(t,_v,i,j)=>{
  const [r,y,c]=profile[j],a=t*2*Math.PI,k=.87+.126*Math.cos(a-.33);
  g.v([r*Math.cos(a),y,r*Math.sin(a)],[(c>>16)*k/255,((c>>8)&255)*k/255,(c&255)*k/255]);
 });
 g.ball([-.045,-.195,.106],.028,.048,.023,0xffdc6f,0xffffef,6,3);
 g.ball([0,-.395,0],.057,.052,.059,0xae3d19,0xfe7532,7,4);
 g.pane([-.048,-.431,0],[.046,-.431,0],[.076,-.589,.052],[-.011,-.624,.043],0xdf4224,0xffb959);
}

/** Read actual pieces, not animation timings. A restored attempt starts
 * with the correct bells on the hooks, without replaying their arrival. */
export function returnChimes(stageId:string,pegs:InletPeg[],hang:(i:number,p:Point3)=>{
 active:boolean;setScale:(x:number,y:number,z:number)=>void;setRotationFromEuler:(x:number,y:number,z:number)=>void
},still:boolean){
 const hooks=pegs.map(({index,tip,scale})=>{
  const node=hang(index,tip);
  node.active=false;
  return {index,node,scale,age:2,lit:false};
 });
 let ticket='';
 function sync(state?:ReadMark){
  if(!state||state.stageId!==stageId||!Array.isArray(state.regionPieces))return;
  const reset=ticket!==state.attemptId;ticket=state.attemptId;
  for(const hook of hooks){
   const on=!!state.regionPieces.find(o=>o.index===hook.index)?.done;
   if(!reset&&on===hook.lit)continue;
   hook.lit=hook.node.active=on;hook.age=!on||still||reset?2:0;
   if(on)pose(hook,0);
  }
 }
 function pose(h:typeof hooks[number],t:number){
  const u=h.age,b=still?0:Math.exp(-3*u)*Math.sin(12*u);
  const size=h.scale*(u>=.42?1:1-.88*Math.pow(Math.max(0,1-u/.214),2)+.162*b*(1-u/.42));
  h.node.setScale(size,size,size);
  h.node.setRotationFromEuler(-17,3,still?0:4.5*Math.sin(2.08*t+h.index*.245)+28*b);
 }
 function sway(t:number,dt:number){
  if(still)return;
  for(const h of hooks)if(h.lit){
   h.age=Math.min(2,h.age+dt);
   pose(h,t);
  }
 }
 return {sync,sway};
}


