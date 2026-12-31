/** Palm-sized carvings for the travel bag. Local +Y is up and +Z faces
 * the viewer. These use the same unlit enamel as the story buttons. */
type Point=[number,number,number];
type MeshData={positions:number[];colors:number[];indices:number[]};
type Row=[number,number,number];
const {cos,sin,PI,abs,hypot,min,max}=Math,tau=2*PI;
const brass=0xf0ab39,honey=0xffda73,cream=0xffefb7,walnut=0x86502b;

function vertex(g:MeshData,x:number,y:number,z:number,c:number,l=0){
 const i=g.positions.length/3;
 g.positions.push(x,y,z);
 const channel=(s:number,t:number)=>{
  const a=((c>>s)&255)/255;
  return a+(t-a)*min(1,abs(l));
 };
 g.colors.push(channel(16,l<0?.14:1),channel(8,l<0?.125:.981),channel(0,l<0?.175:.825),1);
 return i;
}
// A zero radius ends a profile at a single pole, never a degenerate ring.
function zip(g:MeshData,a:number,b:number,n:number,start=false,end=false){
 for(let i=0;i<n;i++){
  const j=(i+1)%n;
  if(!start)g.indices.push(a+i,a+j,end?b:b+i);
  if(!end)g.indices.push(start?a:a+j,b+j,b+i);
 }
}
function pot(g:MeshData,x:number,z:number,rows:Row[],n=16,depth=1){
 let prev=0;
 rows.forEach(([y,r,c],j)=>{
  const base=g.positions.length/3;
  for(let i=0;i<(r?n:1);i++){
   const a=tau*i/n,u=cos(a),v=sin(a),key=-.67*u+.74*v;
   const lit=r?-.089+.30*key+.25*max(0,key)**12:.08;
   vertex(g,x+r*u,y,z+depth*r*v,c,lit);
  }
  if(j)zip(g,prev,base,n,!rows[j-1][1],!r);
  prev=base;
 });
}
function oval(g:MeshData,x:number,y:number,z:number,w:number,h:number,d:number,c:number,angle=0,n=10){
 const a=cos(angle),b=sin(angle),m=6;
 let prev=0;
 for(let j=0;j<=m;j++){
  const v=-cos(j*PI/m),r=sin(j*PI/m),base=g.positions.length/3;
  for(let i=0;i<(j===0||j===m?1:n);i++){
   const u=r*cos(tau*i/n),q=r*sin(tau*i/n);
   const l=-.43*(u*a-v*b)+.68*(u*b+v*a)+.58*q;
   vertex(g,x+w*u*a-h*v*b,y+w*u*b+h*v*a,z+q*d,c,.42*l-.081+.25*max(0,l)**9);
  }
  if(j)zip(g,prev,base,n,j===1,j===m);
  prev=base;
 }
}
// Round stock, with the local normal following each bend.
function wire(g:MeshData,path:Point[],r:number,c:number,closed=false,n=6){
 const start=g.positions.length/3,m=path.length;
 path.forEach(([x,y,z],j)=>{
  const p=path[j?j-1:closed?m-1:0],q=path[j<m-1?j+1:closed?0:m-1];
  const dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2];
  const s=hypot(dx,dy),h=hypot(dx,dy,dz);
  const ax=s?-dy/s:1,ay=s?dx/s:0;
  const bx=-dz*ay/h,by=dz*ax/h,bz=s/h;
  for(let i=0;i<n;i++){
   const a=tau*i/n,u=cos(a)*ax+sin(a)*bx,v=cos(a)*ay+sin(a)*by,w=sin(a)*bz;
   vertex(g,x+r*u,y+r*v,z+r*w,c,-.04-.18*u+.38*v+.2*w);
  }
  if(j)zip(g,start+(j-1)*n,start+j*n,n);
 });
 if(closed)zip(g,start+(m-1)*n,start,n);
}
function ring(g:MeshData,x:number,y:number,z:number,w:number,h:number,r:number,c:number,n=18,dz=0){
 const p:Point[]=[];
 for(let i=0;i<n;i++){const t=tau*i/n;p.push([x+w*cos(t),y+h*sin(t),z+dz*cos(t)]);}
 wire(g,p,r,c,true);
}
function gleam(g:MeshData,x:number,y:number,z:number,r:number,n=4){
 const q=vertex(g,x,y,z+r*.39,0xfff7d3);
 for(let j=0;j<n*2;j++){
  const a=PI*j/n,k=r*(j%2?.42:1);
  vertex(g,x+sin(a)*k,y+cos(a)*k,z,j%2?0xffce54:cream,-.18*sin(a)+.24*cos(a));
  g.indices.push(q,q+1+j,q+1+(j+1)%(n*2));
 }
}
function base(g:MeshData){
 pot(g,0,0,[[-.64,0,walnut],[-.64,.61,0xaf7539],[-.596,.71,0xd59446],
  [-.54,.74,0xf6c878],[-.459,.72,0xffdb87],[-.40,.655,0xfff0be],
  [-.385,.62,cream],[-.38,.42,0xffeebb],[-.38,.21,0xd19d62],[-.38,0,0xae793e]],24);
}
function bell(g:MeshData){
 ring(g,0,.602,0,.099,.108,.034,walnut,12);
 oval(g,0,-.268,0,.136,.128,.12,brass);
 pot(g,0,0,[[-.23,.06,0x1f4459],[-.247,.447,0x193f5f],[-.238,.515,0x31618e],[-.186,.516,0x6dbaec],
  [-.096,.414,0x5299d9],[.07,.337,0x3579bb],[.344,.301,0x528dd5],
  [.487,.226,0x68a4e3],[.545,.14,0x94c5f5],[.553,0,0xd2f4fc]],20);
 pot(g,0,0,[[-.188,.505,0xd98729],[-.161,.50,honey],[-.145,.471,cream]],20);
 oval(g,-.181,.306,.248,.034,.106,.019,0xe8ffff,-.209,8);
}
function bottle(g:MeshData){
 pot(g,0,0,[[-.40,0,0x145362],[-.376,.257,0x13667a],[-.227,.411,0x17889c],
  [-.061,.461,0x2bb9bc],[.052,.458,0x5ce2cf],[.205,.404,0x57cfbf],
  [.325,.30,0x6bdbcb],[.396,.134,0x82e6d1],[.53,.134,0x379e9c],
  [.55,.157,0x66d2c5],[.609,.155,0x93ead2],[.62,.114,0xb3ead6],
  [.754,.118,0xe6942c],[.78,.097,honey],[.78,0,cream]],20);
 pot(g,0,0,[[-.043,.46,0x20aab7],[-.018,.47,0x7de9dd],[.009,.457,0xe9fff4]],20);
 gleam(g,.065,.017,.467,.131);
 oval(g,-.185,.237,.339,.045,.082,.023,0xeefff0,-.376,8);
 oval(g,-.245,.134,.367,.027,.03,.02,0xe6fff4,0,7);
 wire(g,[[.028,.519,.12],[.129,.504,.093],[.223,.413,.157],[.242,.326,.251]],.032,0xe76f36);
}
// A shallow scoop woven around a walnut rim. The shell sits behind
// the lower lip, so a small nod always shows the open end of the net.
function scoop(g:MeshData){
 const loop=(t:number,k:number):Point=>[-.12+.27*k+.388*(1-k*.65)*cos(t),
  .172-.16*k+.51*(1-k*.64)*sin(t),.228-.616*k+.176*(1-k*.65)*cos(t)];
 for(let j=0;j<10;j++)wire(g,[loop(j*tau/10,0),loop(j*tau/10,.62),loop(j*tau/10,1)],.014,0xc88433,false,4);
 for(const k of [0,.39,.74,1]){
  const line:Point[]=[];
  for(let j=0;j<20;j++)line.push(loop(j*tau/20,k));
  wire(g,line,k?.017:.055,k?0xe4ac51:0xb3622a,true,k?4:7);
 }
 wire(g,[loop(-.808,0),[.333,-.225,.289],[.496,-.242,.286],[.681,-.159,.234]],.07,walnut,false,8);
 oval(g,.681,-.159,.234,.079,.09,.09,brass);
 for(let i=-2;i<=2;i++){
  const t=i*.497;
  oval(g,-.167+.09*sin(t),-.183+.07*cos(t),.027,.057,.148,.064,i%2?0xf49140:0xf46135,-t,7);
 }
 oval(g,.079,-.154,-.03,.122,.161,.102,0x38c6bd,-.52,8);
 oval(g,-.547,-.237,.047,.093,.129,.092,0xe95533,0,9);
 pot(g,-.547,.047,[[-.278,.092,0xe4ddab],[-.239,.097,cream],[-.226,.09,0xfffee1]],9);
}
function seed(g:MeshData){
 for(let i=0;i<12;i++){
  const t=i*tau/12;
  oval(g,.488*cos(t),.356+.488*sin(t),-.2,.128,.05,.046,brass,t,7);
 }
 oval(g,0,.356,-.2,.409,.409,.088,0xf6a925,0,18);
 ring(g,0,.356,-.145,.313,.314,.025,honey);
 pot(g,0,0,[[-.39,0,0x93502b],[-.381,.313,0x8d4a27],[-.317,.227,0xce7c38],[-.28,0,0xe89646]],14);
 oval(g,0,-.03,.156,.215,.318,.187,0x4f3635,0,16);
 for(let k=-1;k<=1;k++){
  const stripe:Point[]=[];
  for(let i=0;i<7;i++){
   const t=1.21*(i-3)/3,u=k*.54;
   stripe.push([.224*sin(u)*cos(t),-.03+.32*sin(t),.156+.187*cos(u)*cos(t)]);
  }
  wire(g,stripe,.014,0xffedbf,false,5);
 }
 wire(g,[[.012,.22,.153],[.034,.344,.171],[.087,.436,.144],[.146,.516,.109]],.034,0x4b952d);
 oval(g,.229,.546,.108,.165,.067,.062,0x6abb32,.492);
 oval(g,.009,.58,.113,.144,.063,.045,0x4f9726,-.496);
}
function snips(g:MeshData){
 for(const d of [-1,1]){
  const z=d*.037;
  ring(g,-d*.285,-.177,z,.178,.164,.06,brass,18);
  wire(g,[[-d*.198,-.021,z],[-d*.077,.068,z],[0,.152,z]],.061,brass,false,8);
  // The dark folded back and the pale cutting bevel meet in a raised rib.
  const a=vertex(g,-.071*d,.127,z,0x8ea5ad),b=vertex(g,.105*d,.127,z,0x4a6b7b);
  const c=vertex(g,.296*d,.833,z,0xe2efea),u=vertex(g,.052*d,.357,z+.055,0xfff8e1);
  const e=vertex(g,.214*d,.529,z,0x5e7e91),f=vertex(g,.026*d,.337,z-.044,0xaac9cb);
  for(const [i,j] of [[a,b],[b,e],[e,c],[c,a]])g.indices.push(i,j,u,j,i,f);
 }
 oval(g,0,.141,.096,.107,.113,.076,0xb47226);
 gleam(g,0,.145,.17,.134,5);
 wire(g,[[.238,.671,.078],[.299,.683,.062],[.444,.645,.046],[.459,.597,.071]],.019,brass);
 gleam(g,.46,.505,.079,.112);
}
function casework(g:MeshData){
 // Each course is a solid cut to an octagonal footprint. A curved
 // lid and its two leather bindings run along X, across the planks.
 function course(x:number,y:number,z:number,w:number,h:number,d:number,c:number){
  const base=g.positions.length/3;
  const shape=[[-1,-.79],[-.89,-1],[.89,-1],[1,-.79],[1,.79],[.89,1],[-.89,1],[-1,.79]];
  for(const [dy,k,l] of [[-1,.93,-.31],[-.68,1,-.15],[.82,1,.039],[1,.93,.28]]){
   for(const [u,v] of shape)vertex(g,x+u*w*k,y+dy*h,z+v*d*k,c,l-.092*u+.091*v);
  }
  for(let j=0;j<3;j++)zip(g,base+8*j,base+8*(j+1),8);
  for(let i=1;i<7;i++)g.indices.push(base,base+i,base+i+1,base+24,base+25+i,base+24+i);
 }
 function arch(x:number,r:number,w:number,c:number){
  const a=g.positions.length/3,n=11;
  for(const d of [-1,1]){
   for(let i=0;i<n;i++){
    const t=PI*i/(n-1);
    vertex(g,x+d*w,.049+r*sin(t),r*cos(t),c,.315*sin(t)+.062*cos(t)-.138*d-.08);
   }
   vertex(g,x+d*w,.049,0,c,-.215*d-.11);
  }
  zip(g,a,a+n+1,n+1);
  for(let i=0;i<n-1;i++)g.indices.push(a+n,a+i,a+i+1,a+2*n+1,a+n+2+i,a+n+1+i);
 }
 for(let j=0;j<3;j++)course(0,-.44+.185*j,0,.709,.099,.433,j%2?0xba692b:0xd48938);
 arch(0,.443,.719,0xde8c36);
 course(0,.029,0,.739,.049,.469,walnut);
 for(const d of [-1,1]){
  arch(.441*d,.469,.063,walnut);
  course(.441*d,-.252,.431,.064,.282,.034,walnut);
  course(.711*d,-.252,.398,.033,.281,.042,brass);
  for(const y of [-.119,-.371])oval(g,.444*d,y,.468,.026,.03,.015,honey,0,6);
 }
 course(0,.026,.469,.103,.151,.039,brass);
 oval(g,0,.068,.507,.05,.053,.03,0x77dfc6,0,8);
 oval(g,0,-.058,.508,.024,.032,.018,walnut,0,7);
 oval(g,.255,.501,-.076,.065,.114,.034,0x91c350,-.586,8);
}
export function bagObject(kind:string,empty=false):MeshData|null{
 const g:MeshData={positions:[],colors:[],indices:[]};
 let yaw=0,pitch=.381;
 switch(kind){
  case 'windBell':bell(g);yaw=-.205;break;
  case 'tideBottle':bottle(g);yaw=.047;break;
  case 'tideNet':scoop(g);yaw=-.111;pitch=.303;break;
  case 'sunSeed':seed(g);yaw=-.125;break;
  case 'starShears':snips(g);yaw=.062;break;
  case 'chest':casework(g);yaw=-.586;pitch=.41;break;
  default:return null;
 }
 if(kind!=='chest')base(g);
 const v=g.positions,c=g.colors,hi=[-Infinity,-Infinity,-Infinity],lo=[Infinity,Infinity,Infinity];
 for(let i=0;i<v.length;i+=3){
  const x=v[i]*cos(yaw)+v[i+2]*sin(yaw),y=v[i+1],z=v[i+2]*cos(yaw)-v[i]*sin(yaw);
  v[i]=x;v[i+1]=y*cos(pitch)-z*sin(pitch);v[i+2]=y*sin(pitch)+z*cos(pitch);
  for(let k=0;k<3;k++){lo[k]=min(lo[k],v[i+k]);hi[k]=max(hi[k],v[i+k]);}
 }
 const scale=1.666/max(hi[0]-lo[0],hi[1]-lo[1]),depth=min(scale,1.232/(hi[2]-lo[2]));
 for(let i=0;i<v.length;i++)v[i]=(v[i]-(lo[i%3]+hi[i%3])*.5)*(i%3===2?depth:scale);
 // Empty tools retain a legible silhouette without looking like live stock.
 if(empty)for(let j=0;j<c.length;j+=4){
  const l=.27*c[j]+.59*c[j+1]+.14*c[j+2];
  // Cool stoneware. Hold dark edges against the warm glass after the
  // vertex-colour pass brightens the mid-tones on small screens.
  c[j]=.043+.327*l+.138*c[j];c[j+1]=.083+.307*l+.147*c[j+1];c[j+2]=.099+.293*l+.134*c[j+2];
 }
 return g;
}
