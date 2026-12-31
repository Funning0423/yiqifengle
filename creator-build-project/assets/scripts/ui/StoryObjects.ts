/** Hand-coloured solids for the story controls. Local +Z faces the reader.
 * No cameras, assets or material instances belong to the pattern library. */
type Model={positions:number[];colors:number[];indices:number[]};
type Point=[number,number,number];
type Corner=[number,number,number?];
type XY=[number,number];
type Paint=[number,number,number]; // turned edge, local colour, sunlit plane
const {sin,cos,PI,min,max,hypot,abs}=Math,TAU=2*PI;
const apricot:Paint=[0xa75526,0xf4a43b,0xffe49a];
const sea:Paint=[0x1d5365,0x2b94a0,0x97e2d5];
const jade:Paint=[0x276341,0xc2f174,0xfffacc];
const ivory:Paint=[0x94755c,0xf2d6a4,0xfff4d6];
const clay:Paint=[0x813332,0xd7523d,0xff9361];
const wood:Paint=[0x653926,0x9d5530,0xdb944c];
const straw:Paint=[0x91532d,0xcd8e45,0xffce7a];
const teal:Paint=[0x294c51,0x287a79,0x66b9a7];
const milk:Paint=[0x607f83,0xe4e5d7,0xfff6da];
function wash(a:number,b:number,t:number){
 t=max(0,min(1,t));
 const channel=(k:number)=>Math.round(((a>>k)&255)*(1-t)+((b>>k)&255)*t);
 return channel(16)*65536+channel(8)*256+channel(0);
}
function tint(c:Paint,t:number){
 return t<.5?wash(c[0],c[1],t*2):wash(c[1],c[2],2*t-1);
}
function vertex(g:Model,x:number,y:number,z:number,c:number){
 const k=g.positions.length/3;
 g.positions.push(x,y,z);g.colors.push((c>>16)/255,(c>>8&255)/255,(c&255)/255,1);
 return k;
}
function stitch(g:Model,a:number,b:number,n:number){
 for(let i=0;i<n;i++){
  const j=(i+1)%n;
  g.indices.push(a+i,a+j,b+j,a+i,b+j,b+i);
 }
}
const turn=(a:XY,b:XY,c:XY)=>(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);
function roundCorners(path:Corner[]){
 const pts:XY[]=[],n=path.length;
 for(let i=0;i<n;i++){
  const [x,y,r=0]=path[i],a=path[(i+n-1)%n],b=path[(i+1)%n];
  if(!r){pts.push([x,y]);continue;}
  const p=min(.48,r/hypot(x-a[0],y-a[1])),q=min(.48,r/hypot(x-b[0],y-b[1]));
  const count=r>.11?7:4;
  for(let j=0;j<=count;j++){
   const t=j/count,k=p*(1-t)*(1-t),l=q*t*t;
   pts.push([x+k*(a[0]-x)+l*(b[0]-x),y+k*(a[1]-y)+l*(b[1]-y)]);
  }
 }
 let area=0;
 pts.forEach(([x,y],i)=>{const b=pts[(i+1)%pts.length];area+=x*b[1]-y*b[0];});
 return area<0?pts.reverse():pts;
}
// Clip the actual concave silhouette so the opening in the return arrow
// stays transparent when the object turns. Both ends share the same cut.
function ends(g:Model,p:XY[],rear:number,front:number){
 const left=p.map((_,i)=>i);
 while(left.length>2){
  const n=left.length;
  let clipped=false;
  for(let j=0;j<n;j++){
   const a=left[(j+n-1)%n],b=left[j],c=left[(j+1)%n];
   if(turn(p[a],p[b],p[c])<=1e-10)continue;
   if(left.some(i=>i!==a&&i!==b&&i!==c&&turn(p[a],p[b],p[i])>=-1e-10&&
    turn(p[b],p[c],p[i])>=-1e-10&&turn(p[c],p[a],p[i])>=-1e-10))continue;
   g.indices.push(front+a,front+b,front+c,rear+c,rear+b,rear+a);
   left.splice(j,1);clipped=true;break;
  }
  if(!clipped)throw Error('Invalid story object silhouette');
 }
}
/** Plane, shoulder, edge, reflected underside. The shoulder is wider
 * toward the light. All profile stations are part of the same solid. */
function carve(g:Model,path:Corner[],back:number,face:number,r:number,pigment:Paint){
 const pts=roundCorners(path),n=pts.length,start=g.positions.length/3;
 const normals=pts.map(([x,y],i)=>{
  const b=pts[(i+1)%n],dx=b[0]-x,dy=b[1]-y,s=1/hypot(dx,dy);
  return [dy*s,-dx*s];
 });
 const stations=[[0,back],[.83,back+r*.43],[1,back+r],[1,face-r],[.74,face-.32*r],[0,face]];
 stations.forEach(([off,z],j)=>{
  pts.forEach(([x,y],i)=>{
   const a=normals[(i+n-1)%n],b=normals[i],u=a[0]+b[0],v=a[1]+b[1];
   const s=1/max(.5,u*b[0]+v*b[1]),sun=(-.56*u+.82*v)/hypot(u,v);
   const glow=.15*y-.135*x;
   const t=[.09,.12+.063*sun,.195+.14*sun,.27+.21*sun,.5+.34*sun,.66+glow][j];
   let c=tint(pigment,t);
   if(j===1||j===2)c=wash(c,0xffb45d,.085*(1-sun));
   vertex(g,x+r*off*s*u,y+r*off*s*v,z,c);
  });
  if(j)stitch(g,start+(j-1)*n,start+j*n,n);
 });
 ends(g,pts,start,start+(stations.length-1)*n);
}
function block(g:Model,x:number,y:number,w:number,h:number,back:number,front:number,r:number,e:number,c:Paint){
 const l=x-w*.5+e,b=y-h*.5+e,u=x+w*.5-e,t=y+h*.5-e;
 carve(g,[[l,b,r],[u,b,r],[u,t,r],[l,t,r]],back,front,e,c);
}
// A lathed body with broad, diffuse highlights. Profiles run back to front.
function wheel(g:Model,x:number,y:number,rows:number[][],n=32){
 const start=g.positions.length/3;
 rows.forEach(([z,r,col,contrast=.09],j)=>{
  const ring=start+j*n;
  for(let i=0;i<n;i++){
   const a=TAU*i/n,u=cos(a),v=sin(a),s=(-u*.55+v*.83)*contrast;
   const color=wash(col,s>0?0xfff6d8:0x334954,abs(s));
   vertex(g,x+r*u,y+r*v,z,color);
   if(j){
    const k=ring+i,q=ring+(i+1)%n;
    if(rows[j-1][1])g.indices.push(k-n,q-n,k);
    if(r)g.indices.push(k,q-n,q);
   }
  }
 });
}
function stud(g:Model,x:number,y:number,z:number,s:number,c:Paint){
 wheel(g,x,y,[[z-s*.44,0,c[0],0],[z-.17*s,s,c[0]],[z+.16*s,.91*s,c[1],.31],
  [z+.45*s,.52*s,c[2]],[z+.5*s,0,c[2],0]],14);
}
// Bent leather or twisted cotton. Ends of every run tuck into the object.
function cord(g:Model,points:Point[],r:number,c:Paint,n=9){
 const start=g.positions.length/3;
 points.forEach(([x,y,z],j)=>{
  const a=points[max(0,j-1)],b=points[min(points.length-1,j+1)];
  const dx=b[0]-a[0],dy=b[1]-a[1],s=1/hypot(dx,dy);
  for(let i=0;i<n;i++){
   const t=i*TAU/n,u=cos(t)*dy*s,v=-cos(t)*dx*s,w=sin(t);
   vertex(g,x+r*u,y+r*v,z+r*w,tint(c,.48-.19*u+.29*v+.16*w));
  }
  if(j)stitch(g,start+j*n,start+(j-1)*n,n);
 });
}
function handle(g:Model,x:number,y:number,z:number,w:number,h:number,r:number,c:Paint){
 const p:Point[]=[];
 for(let i=0;i<=20;i++){
  const a=PI*i/20;
  p.push([x-w*cos(a),y+h*sin(a),z+.025*sin(a)]);
 }
 cord(g,p,r,c,10);
}

function home(g:Model){
 // Chalk render, an arched sea-green door and a glazed attic light.
 carve(g,[[-.592,-.62,.055],[.592,-.62,.055],[.592,.19,.04],[0,.681,.05],[-.592,.19,.04]],-.374,.362,.039,ivory);
 block(g,-.383,.50,.204,.397,-.148,.078,.022,.018,ivory);
 block(g,-.383,.68,.269,.102,-.182,.111,.023,.013,clay);
 carve(g,[[-.79,.104,.048],[0,.72,.047],[.79,.104,.048],[.79,.245,.035],
  [0,.85,.061],[-.79,.245,.035]],-.453,.464,.034,clay);
 // Overlapping, gently curved courses. The eaves remain a continuous
 // solid beneath the tiles, including at the far end of the ridge.
 for(const d of [-1,1])for(let j=0;j<3;j++){
  const x=j*.249,h=.874-.766*x,y=x+.266;
  carve(g,[[d*x,h-.031],[d*y,h-.236],[d*y,h-.188,.023],[d*x,h+.018,.02]],
    -.448,.45,.012,j%2?[0x983c2b,0xcd4734,0xff955a]:clay);
 }
 block(g,0,.854,.136,.108,-.49,.5,.043,.016,clay);
 carve(g,[[-.203,-.587,.014],[.203,-.587,.014],[.203,-.06,.105],[.09,.037,.068],
  [-.09,.037,.068],[-.203,-.06,.105]],.354,.404,.019,teal);
 stud(g,.121,-.337,.416,.039,apricot);
 wheel(g,0,.279,[[.353,0,0x92502c,0],[.372,.113,0xa46c40],[.399,.116,0xffe8ac],
  [.407,.079,0x408989],[.408,0,0x1d616a,0]],18);
 // Side light cut into the right wall.
 const from=g.positions.length;
 block(g,.004,-.137,.352,.403,.595,.658,.032,.018,wood);
 block(g,.004,-.137,.268,.313,.64,.675,.018,.01,apricot);
 block(g,0,-.137,.038,.32,.669,.685,.006,.005,ivory);
 for(let i=from;i<g.positions.length;i+=3){
  const x=g.positions[i];g.positions[i]=g.positions[i+2];g.positions[i+2]=-x;
 }
}
function restart(g:Model){
 const path:Corner[]=[];
 // A broad counterclockwise sweep with a cutout large enough to survive
 // at thumb size. The arrowhead grows directly from the curved shaft.
 for(let i=0;i<=34;i++){
  const a=(224+284*i/34)*PI/180;
  path.push([.661*cos(a),.661*sin(a),i===0 ? .065 : 0]);
 }
 path.push([-.791,.413,.062],[-.63,-.116,.086],[-.179,.124,.058]);
 for(let i=34;i>=0;i--){
  const a=(224+284*i/34)*PI/180;
  path.push([.468*cos(a),.468*sin(a),i===0 ? .064 : 0]);
 }
 carve(g,path,-.114,.105,.047,sea);
}
function returnToScene(g:Model){
 // A leftward trail with one soft elbow. The open tail and a solid
 // arrowhead stay readable beside the circular restart at thumbnail size.
 const p:Corner[]=[[-.773,.131,.117],[-.154,.631,.092],[-.154,.289,.071],[.154,.289]];
 for(let i=1;i<=16;i++){
  const a=.5*PI*(1-i/16);
  p.push([.154+.562*cos(a),-.273+.562*sin(a)]);
 }
 p.push([.716,-.513,.103],[.408,-.513,.103],[.408,-.273]);
 for(let i=1;i<=16;i++){
  const a=.5*PI*i/16;
  p.push([.154+.254*cos(a),-.273+.254*sin(a)]);
 }
 p.push([-.154,-.019,.066],[-.154,-.371,.093]);
 carve(g,p,-.114,.124,.051,[0x173a59,0x266197,0x7ec6dc]);
}
function next(g:Model){
 // A single flight feather sitting partly under the shaft.
 carve(g,[[-.303,.014,.026],[-.652,.119,.041],[-.824,.193,.032],[-.694,.248],
  [-.855,.409,.022],[-.943,.565,.043],[-.65,.53,.055],[-.459,.43,.047],[-.29,.162,.053]],
   -.117,.016,.019,[0x457f7d,0xc3e5ce,0xfff7d5]);
 cord(g,[[-.889,.51,-.008],[-.687,.41,.03],[-.537,.309,.048],[-.396,.161,.032],[-.32,.074,-.01]],
  .018,[0x518e88,0x76b6a7,0xffecb0],7);
 carve(g,[[-.578,-.147,.084],[.096,-.147,.083],[.096,-.48,.094],[.795,0,.139],
   [.096,.48,.094],[.096,.147,.083],[-.578,.147,.084]],-.116,.134,.055,apricot);
}
function sound(g:Model){
 carve(g,[[-.661,-.238,.082],[-.399,-.238,.018],[-.028,-.51,.104],[-.028,.506,.101],
   [-.399,.238,.016],[-.661,.238,.065]],-.156,.146,.067,apricot);
 block(g,-.627,.001,.179,.594,-.189,.184,.063,.026,ivory);
 for(let j=0;j<2;j++){
  const pts:Point[]=[],r=.367+j*.335;
  for(let i=0;i<=15;i++){
   const a=(i/15-.5)*1.36;
   pts.push([-.111+r*cos(a),r*sin(a),.127]);
  }
  cord(g,pts,.062,milk);for(const p of [pts[0],pts[15]])stud(g,...p,.062,milk);
 }
}
function notes(g:Model){
 for(let j=0;j<2;j++){
  const x=-.414+.744*j,y=-.47+.15*j;
  const a:Paint=[0xcd701f,0xffc046,0xfff2ab];
  block(g,x+.176,y+.482,.144,1.059,-.105,.096,.04,.027,a);
  wheel(g,x,y,[[-.147,0,a[0]],[-.103,.224,a[0]],[.061,.239,a[1]],[.164,.144,a[1]],[.183,0,a[2]]],18);
  stud(g,x-.048,y+.076,.164,.041,ivory);
 }
 carve(g,[[-.279,.353,.034],[.535,.516,.04],[.535,.706,.051],[-.279,.536,.044]],-.091,.137,.028,ivory);
}
function play(g:Model){
 carve(g,[[-.577,-.735,.186],[.733,0,.202],[-.577,.735,.186]],-.137,.139,.083,apricot);
}
function decline(g:Model){
 // A single rounded silhouette avoids a ridge at the intersection.
 carve(g,[[-.589,-.413,.114],[-.415,-.585,.106],[0,-.177,.051],[.418,-.591,.109],
  [.586,-.417,.108],[.173,0,.055],[.586,.417,.108],[.418,.591,.109],[0,.177,.051],
  [-.415,.585,.106],[-.589,.413,.114],[-.177,0,.054]],-.089,.117,.057,clay);
}
function accept(g:Model){
 carve(g,[[-.708,-.035,.123],[-.563,.128,.098],[-.192,-.201,.091],[.57,.602,.099],
  [.724,.455,.097],[-.084,-.482,.113],[-.201,-.566,.109],[-.3,-.49,.109]],
  -.095,.116,.055,jade);
}
function bag(g:Model){
 // Waxed canvas, a rolled leather handle and a single broad clasp.
 handle(g,0,.354,.031,.322,.342,.077,wood);
 block(g,0,-.109,1.395,1.06,-.368,.298,.176,.057,wood);
 block(g,0,-.146,1.328,.95,.212,.408,.149,.04,straw);
 block(g,.677,-.21,.206,.565,-.249,.192,.079,.033,straw);
 block(g,.672,.034,.231,.177,-.262,.212,.057,.026,wood);
 for(const d of [-1,1]){
  block(g,d*.415,-.332,.127,.564,.39,.435,.044,.015,wood);
  block(g,d*.415,-.45,.125,.062,.416,.458,.026,.012,straw);
 }
 const flap:Corner[]=[[-.664,.327,.103],[-.61,-.092,.092],[-.435,-.192,.143],[0,-.253,.18],
  [.435,-.192,.143],[.61,-.092,.092],[.664,.327,.103],[.495,.43,.113],[-.495,.43,.113]];
 carve(g,flap,.244,.439,.049,[0x834429,0xc8853c,0xfcca76]);
 block(g,0,-.133,.232,.414,.43,.485,.085,.021,wood);
 block(g,0,-.168,.275,.222,.47,.522,.058,.016,apricot);
 block(g,0,-.167,.177,.109,.514,.538,.037,.01,teal);
 stud(g,.011,-.147,.54,.031,ivory);
}

// A small enamel gear with a genuine opening. Each tooth has a soft shoulder
// and a rolled crest. Only the inner chamfer catches a warm brass reflection.
function gear(g:Model){
 const tooth=[
  [-.50,.553],[-.35,.556],[-.289,.576],[-.23,.722],[-.166,.764],
  [.166,.764],[.23,.722],[.289,.576],[.35,.556],
 ];
 // Each ring runs once around the full silhouette, then across the front,
 // through the bore and back to the original ring on the underside.
 const ring=[
  [-.123,1,-.048,0x23585c,.09],[-.078,1,-.006,0x206269,.13],
  [.051,1,0,0x347e7c,.22],[.101,1,-.022,0x94ceaf,.44],
  [.121,1,-.059,0x7bceb4,.27],[.125,0,.434,0x40a49b,.20],
  [.129,0,.346,0x3d9389,.15],[.151,0,.320,0xffcc73,.21],
  [.155,0,.277,0xffe5aa,.17],[.119,0,.245,0x995b30,.12],
  [-.086,0,.245,0x214451,.14],[-.123,0,.285,0x315764,.16],
 ];
 const base=g.positions.length/3,n=8*tooth.length;
 ring.forEach(([z,m,b,col,contrast],j)=>{
  for(let i=0;i<8;i++)for(const [t,r0] of tooth){
   const a=(i+t+.5)*PI/4,x=cos(a),y=sin(a),r=r0*m+b;
   const light=(-.55*x+.835*y)*(j===9||j===10?-1:1)*contrast;
   vertex(g,x*r,y*r,z,wash(col,light>0?0xfffce0:0x123b53,abs(light)));
  }
  if(j)stitch(g,base+(j-1)*n,base+j*n,n);
 });
 stitch(g,base+(ring.length-1)*n,base,n);
}
function compass(g:Model){
 // Unglazed porcelain case and a short cord loop. The needle is the only
 // high-contrast shape on the face. No lettering or raised metal bezel.
 handle(g,0,.611,-.041,.126,.215,.044,wood);
 block(g,0,.639,.244,.132,-.127,.059,.034,.019,ivory);
 wheel(g,0,0,[[-.192,0,0x53787a,0],[-.188,.544,0x60888a],[-.122,.671,0x669390,.16],
  [-.013,.714,0xadc6bc,.32],[.071,.702,0xe5e3cd,.23],[.126,.658,0xfff7dc],
  [.144,.611,0xfcf1d6],[.126,.582,0xa5c4bd],[.089,.566,0xdadbc8],[.097,0,0xfff8df,0]],44);
 for(let j=0;j<4;j++){
  const u=cos(j*PI/2),v=sin(j*PI/2),s=g.positions.length/3;
  vertex(g,.53*u-.046*v,.53*v+.046*u,.0905,0x8db5ac);
  vertex(g,.53*u+.046*v,.53*v-.046*u,.0905,0x8db5ac);
  vertex(g,.379*u,.379*v,.0928,0x619a94);
  g.indices.push(s,s+2,s+1);
 }
 wheel(g,0,0,[[.082,0,0x567a79],[.086,.064,0x608485],[.201,.067,0xd7af68],[.206,0,0xd7af68]],12);
 for(const d of [-1,1]){
  const a=d*.313,b=d*.452,x=-.128*d,y=.089*d;
  const t=g.positions.length/3;
  const high=d>0?0xf8654e:0x3c92b6,low=d>0?0xb72f32:0x1e4670;
  vertex(g,a,b,.148,high);vertex(g,x,y,.133,high);
  vertex(g,0,0,.236,high);vertex(g,-x,-y,.133,low);
  vertex(g,a,b,.115,low);vertex(g,0,0,.11,low);
  for(const i of [0,1,2,0,2,3,1,0,4,4,0,3,4,3,5,5,1,4,1,5,2,2,5,3])g.indices.push(t+i);
 }
 stud(g,0,0,.23,.104,ivory);
}

/** Face the viewer with a slight three-quarter turn baked into the vertices.
 * Re-centre all three bounds after turning. Keep headroom in the 2x2 cell. */
// Little hand-blown stars. The five ridges catch sunlight before the
// hollow between the points; the underside picks up the blue of the sea.
function starShell(g:Model,on:boolean){
 const path:Corner[]=[];
 for(let i=0;i<10;i++){
  const t=PI*.5+i*PI/5,r=i%2?.41:.88;
  path.push([r*cos(t),r*sin(t),i%2?.088:.195]);
 }
 const ring=roundCorners(path),n=ring.length;
 const honey:Paint=on?[0xba5222,0xffb31d,0xfff7ad]:[0x214353,0x528490,0xace5db];
 const layers=[
  [.75,-.181,.025],[.968,-.122,.09],[1,.026,.28],[.974,.118,.55],
  [.855,.184,.743],[.50,.272,.68],[.235,.309,.779]
 ];
 for(let u=0;u<layers.length;u++){
  const [r,z,light]=layers[u],start=g.positions.length/3;
  for(let i=0;i<n;i++){
   const [x,y]=ring[i],a=ring[(i+n-1)%n],b=ring[(i+1)%n];
   const dx=b[0]-a[0],dy=b[1]-a[1],sun=(-.546*dy-.838*dx)/hypot(dx,dy);
   const s=light+sun*[.063,.115,.196,.241,.195,.126,.051][u]+y*.076-x*.061;
   let paint=tint(honey,s);
   if(s>.94)paint=wash(paint,0xfffff2,(s-.94)*5.1);
   const h=z+(u>3?(hypot(x,y)-.575)*.105:0);
   vertex(g,r*x,r*y,h,paint);
  }
  if(u)stitch(g,start-n,start,n);
 }
 const back=vertex(g,0,0,-.226,honey[0]),middle=vertex(g,-.019,.016,.327,tint(honey,.84));
 const k=back-n;
 for(let j=0;j<n;j++){
  const next=(j+1)%n;
  g.indices.push(back,next,j,middle,k+j,k+next);
 }
}
export function storyObject(kind:string):Model|null{
 const g:Model={positions:[],colors:[],indices:[]};
 let yaw=-.112,pitch=.125,roll=0;
 switch(kind){
  case 'litStar':starShell(g,true);yaw=-.074;pitch=.091;break;
  case 'duskStar':starShell(g,false);yaw=-.074;pitch=.091;break;
  case 'home':home(g);yaw=-.34;pitch=.169;break;
  case 'restart':restart(g);yaw=-.18;pitch=.14;break;
  case 'return':returnToScene(g);yaw=.163;pitch=.107;break;
  case 'next':next(g);pitch=.115;break;
  case 'notes':notes(g);yaw=-.139;pitch=.152;break;
  case 'sound':sound(g);yaw=.034;pitch=.038;break;
  case 'play':play(g);yaw=-.226;pitch=.102;break;
  case 'bag':bag(g);yaw=-.309;pitch=.176;roll=-.041;break;
  case 'gear':gear(g);yaw=-.131;pitch=.115;roll=-.018;break;
  case 'compass':compass(g);yaw=.149;pitch=.239;roll=-.078;break;
  case 'decline':decline(g);yaw=.128;pitch=.128;break;
  case 'accept':accept(g);yaw=-.128;pitch=.13;break;
  default:return null;
 }
 const p=g.positions,lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
 const cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch),cr=cos(roll),sr=sin(roll);
 for(let i=0;i<p.length;i+=3){
  const x=p[i]*cy+p[i+2]*sy,z=p[i+2]*cy-p[i]*sy;
  const y=p[i+1]*cp-z*sp;
  p[i+2]=p[i+1]*sp+z*cp;p[i]=x*cr-y*sr;p[i+1]=x*sr+y*cr;
  for(let j=0;j<3;j++){lo[j]=min(lo[j],p[i+j]);hi[j]=max(hi[j],p[i+j]);}
 }
 const s=1.61/max(hi[0]-lo[0],hi[1]-lo[1]),depth=min(s,1.17/(hi[2]-lo[2]));
 for(let i=0;i<p.length;i++){
  const axis=i%3;
  p[i]=(p[i]-.5*(lo[axis]+hi[axis]))*(axis===2?depth:s);
 }
 return g;
}
