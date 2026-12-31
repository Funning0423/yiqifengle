/** Tiny, painted reliefs in the island logbook. The meshes lie in +Y up,
 * +Z facing the reader and use the same sleeping camera as the satchel. */
type V=[number,number,number];
type Mesh={positions:number[];indices:number[];colors:number[]};
const {PI,cos,sin,min,max,hypot}=Math;
const white=0xfff7d5,milk=0xfffbea,red=0xd84931,honey=0xffbc39,ink=0x26505c,wood=0x8b4b2e,oak=0xc98041;
const spruce=0x21795b,moss=0x6aac39,lime=0xc0d951,gold=0xffda69,sea=0x30b4c2,foam=0xaff4e7;
const tau=2*PI;
function vertex(g:Mesh,x:number,y:number,z:number,c:number,f:number){
 const i=g.positions.length/3;g.positions.push(x,y,z);
 const mix=(d:number,shade:number,hi:number)=>{
  const n=((c>>d)&255)/255;
  return n+(f<0?shade-n:hi-n)*min(1,Math.abs(f));
 };
 g.colors.push(mix(16,.07,1),mix(8,.14,1),mix(0,.22,.8),1);return i;
}
function part(g:Mesh,fn:()=>void,origin:V,roll=0,yaw=0,pitch=0){
 const p=g.positions,start=p.length;
 fn();const c=cos(roll),s=sin(roll),h=cos(yaw),k=sin(yaw),u=cos(pitch),v=sin(pitch);
 for(let i=start;i<p.length;i+=3){
  const x=p[i]*c-p[i+1]*s,y=p[i]*s+p[i+1]*c,w=p[i+2]*h-x*k;
  p[i]=origin[0]+x*h+p[i+2]*k;
  p[i+1]=origin[1]+y*u-w*v;p[i+2]=origin[2]+y*v+w*u;
 }
}
function ring(g:Mesh,x:number,y:number,z:number,rows:[number,number,number,number][],color:number,n=16,start=0){
 let last=-1,flat=false;
 for(const [dy,rx,rz,lit]of rows){
  const pole=rx===0&&rz===0,base=g.positions.length/3;
  if(pole)vertex(g,x,y+dy,z,color,lit);
  else for(let i=0;i<n;i++){
   const a=tau*i/n+start;
   vertex(g,x+rx*cos(a),y+dy,z+rz*sin(a),color,lit-.235*cos(a)+.08*sin(a)-.14);
  }
  if(last!==-1)for(let i=0;i<n;i++){
    const j=(i+1)%n;
    if(!flat)g.indices.push(last+i,pole?base:base+i,last+j);
    if(!pole)g.indices.push(flat?last:last+j,base+i,base+j);
  }
  last=base;flat=pole;
 }
}
function globe(g:Mesh,x:number,y:number,z:number,a:number,b:number,c:number,col:number,n=12){
 ring(g,x,y,z,[[-b,0,0,-.56],[-b*.63,a*.78,c*.78,-.32],[0,a,c,0],[b*.62,a*.8,c*.8,.13],[b*.92,a*.4,c*.4,.29],[b,0,0,.43]],col,n);
}
function turn(g:Mesh,x:number,y:number,z:number,r:number,h:number,col:number,top=r,n=14){
 ring(g,x,y,z,[[0,0,0,-.5],[0,r*.96,r*.96,-.29],[h*.12,r,r,-.03],[h*.95,top,top,.04],[h,0,0,.33]],col,n);
}
function plank(g:Mesh,x:number,y:number,z:number,w:number,h:number,d:number,col:number,k=0){
 const r=w*.7071,t=d*.7071;
 part(g,()=>ring(g,0,0,0,[[-h*.5,0,0,-.4],[-h*.5,r,t,-.16],[h*.5,r,t,.12],[h*.5,0,0,.35]],col,4,PI/4),[x,y,z],k);
}
function oakTree(g:Mesh,x:number,y:number,z:number,l:number,c:number){
 turn(g,x,y,z,.082*l,.7*l,wood,.05*l,9);globe(g,x,y+l*.74,z,l*.37,l*.52,l*.41,c);
 globe(g,x-.145*l,y+l*.69,z+l*.12,l*.24,l*.36,l*.24,c);
}
function raise(g:Mesh,col:number){
 globe(g,0,-.46,0,.9,.27,.65,0xb3854a);
 globe(g,-.02,-.335,0,.956,.196,.69,col,24);
 for(let i=0;i<9;i++){
  const a=i*.345+.22;
  globe(g,.88*cos(a),-.371+.029*sin(i*72),.59*sin(a),.108,.089+.04*sin(i*11),.115,i%3===0?col:moss,10);
 }
}
function isle(g:Mesh){
 globe(g,0,-.49,0,.986,.235,.73,sea,24);
 globe(g,.04,-.356,-.028,.803,.224,.522,0xf3d684,20);
 globe(g,0,-.284,-.069,.731,.185,.44,moss,20);
 for(let i=0;i<3;i++){
  const x=-.58+.43*i;globe(g,x,-.451+(i%2)*.044,.558+.08*i,.19,.031,.046,foam,12);
 }
 oakTree(g,-.52,-.248,-.16,.52,0x36914f);oakTree(g,-.7,-.295,.07,.368,lime);
 const x=-.169,z=-.037;
 turn(g,x,-.224,z,.274,.095,0x446873,.274);
 for(let i=0;i<5;i++)turn(g,x,-.134+i*.18,z,.238-.016*i,.195,(i&1)?red:white,.222-.016*i,18);
 turn(g,x,.738,z,.261,.09,ink,.258,18);
 turn(g,x,.816,z,.177,.273,gold);
 for(let i=0;i<6;i++)turn(g,x+.18*cos(tau*i/6),.809,z+.18*sin(tau*i/6),.018,.271,ink,.018,7);
 turn(g,x,1.05,z,.274,.214,red,.045,18);globe(g,x,1.277,z,.055,.077,.055,honey);
 plank(g,x,-.027,.197,.121,.21,.048,wood);
 for(let i=0;i<2;i++)globe(g,x,.296+i*.338,.164-i*.033,.059,.07,.037,ink);
 plank(g,.397,-.039,.009,.458,.32,.484,white);
 for(const s of [-1,1])plank(g,.398+s*.147,.178,.02,.396,.091,.621,0x1c7e85,-.568*s);
 plank(g,.301,-.047,.259,.114,.214,.048,wood);
 plank(g,.5,-.016,.259,.108,.115,.05,honey);
 globe(g,.655,-.214,.207,.194,.18,.159,lime);
}
function field(g:Mesh){
 raise(g,0x9bce43);
 oakTree(g,.617,-.309,-.197,.642,0x479944);oakTree(g,.788,-.352,.048,.387,lime);
 turn(g,-.08,-.214,0,.404,.103,wood,.394);
 turn(g,-.08,-.149,0,.357,.902,white,.226,18);
 turn(g,-.08,.7,0,.384,.424,0xb3562a,.033,16);turn(g,-.08,1.092,0,.041,.129,honey,.011);
 plank(g,-.08,-.043,.335,.174,.27,.064,wood);
 globe(g,-.08,.075,.335,.088,.102,.043,wood);
 for(let i=0;i<4;i++)part(g,()=>{
  plank(g,0,.39,0,.052,.806,.068,0x814629);
  plank(g,-.078,.506,0,.161,.576,.051,0xfef1c3);
  plank(g,-.149,.5,.013,.024,.596,.033,oak);
  for(const y of [.27,.548,.795])plank(g,-.073,y,.041,.212,.024,.031,0xe29d44);
 },[-.08,.621,.412],.63+i*PI/2);
 globe(g,-.08,.621,.463,.132,.132,.082,wood);
 globe(g,-.085,.632,.521,.084,.084,.075,honey);
 for(const [x,y,z]of [[-.67,-.246,.213],[.575,-.259,.266],[-.487,-.309,.419],[.374,-.309,.46]])globe(g,x,y,z,.069,.073,.067,x>0?gold:red,8);
}
function court(g:Mesh){
 ring(g,0,-.22,.03,[[-.626,0,0,-.46],[-.302,.535,.438,-.16],[-.163,.802,.513,0],[.02,.878,.555,.16],[.052,0,0,.12]],0x8d8c91,11);
 globe(g,0,-.193,.02,.88,.159,.545,0x6fbb7c);
 for(let i=0;i<3;i++){
  plank(g,-.038,-.107+.089*i,.196-i*.111,1.066-.083*i,.117,.563,white);
 }
 for(const x of [-.389,.318]){
  turn(g,x,.118,.024,.137,.119,oak,.122);
  turn(g,x,.207,.024,.096,.613,milk,.079,12);
  turn(g,x,.787,.024,.157,.107,white,.145);
  turn(g,x,.856,.024,.154,.054,honey);
  turn(g,x,.899,.024,.151,.112,0x378ba0,.085);
 }
 for(let i=0;i<9;i++){
  const a=(i+.5)*PI/9;
  plank(g,.353*cos(a)-.038,.832+.338*sin(a),.018,.153,.138,.229,i%2?milk:0xfbe4b7,a-PI/2);
 }
 turn(g,-.038,.623,.013,.018,.536,oak,.023,8);
 turn(g,-.038,.491,.012,.137,.184,honey,.073,12);
 globe(g,-.038,.477,.013,.039,.052,.048,red);
 for(const [x,y,z,r]of [[-.698,-.33,.15,.281],[-.866,-.314,.19,.173],[-.475,-.384,.32,.175],[.647,-.229,.31,.249],[.857,-.258,.227,.201],[.373,-.34,.515,.183],[.056,-.419,.51,.146],[-.697,.505,-.37,.166],[-.845,.459,-.29,.11]]){
  globe(g,x,y,z,r*1.12,r*.726,r*.86,0xeeffff);
 }
}
function sunset(g:Mesh){
 globe(g,0,-.387,0,.96,.18,.725,0x46adbb,22);
 for(const [x,z,r]of [[-.55,.45,.199],[-.162,.54,.182],[.403,.469,.273],[.633,.173,.206]]){
  globe(g,x,-.273,z,r,.023,.049,foam);
 }
 globe(g,.373,.442,-.421,.393,.393,.076,0xffba46,20);
 globe(g,-.595,-.243,-.172,.334,.174,.395,moss);
 for(const [x,y,z]of [[-.706,-.232,-.136],[-.456,-.195,-.246]]){
  oakTree(g,x,y,z,x<-.5?.919:.704,x<-.5?0xe36f37:0xffb536);
 }
 for(const x of [-.32,.294]){
  turn(g,x,-.432,.078,.069,1.212,wood,.066);
  turn(g,x,.734,.078,.097,.104,honey,.064);
 }
 plank(g,-.014,.637,.067,1.012,.11,.206,red);
 plank(g,-.013,.753,.067,1.168,.128,.307,ink);
 plank(g,-.013,.526,.071,.957,.044,.11,wood);
 turn(g,.01,.242,.094,.019,.37,wood);
 turn(g,.01,.109,.101,.136,.177,honey,.064);
 globe(g,.009,.075,.094,.046,.06,.044,red);
 for(let i=0;i<6;i++)plank(g,-.02,-.177,.066+i*.099,.708,.072,.09,oak);
 globe(g,.53,-.134,.38,.283,.082,.136,red);
 plank(g,.472,.075,.381,.023,.46,.022,wood);
 ring(g,.553,.013,.378,[[-.012,0,0,-.2],[0,.152,.058,.043],[.306,.015,.033,.19],[.326,0,0,.21]],milk,8);
}
export function pocketIsland(site:string,locked=false){
 const g:Mesh={positions:[],indices:[],colors:[]},fn=site==='tide'?isle:site==='meadow'?field:site==='sky'?court:sunset;
 part(g,()=>fn(g),[0,0,0],0,site==='sky'?-.144:-.214,.213);
 const p=g.positions,lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
 for(let i=0;i<p.length;i++){const j=i%3;lo[j]=min(lo[j],p[i]);hi[j]=max(hi[j],p[i]);}
 const s=1.84/max(hi[0]-lo[0],hi[1]-lo[1]);
 for(let i=0;i<p.length;i++)p[i]=(p[i]-(lo[i%3]+hi[i%3])*.5)*s;
 if(locked)for(let i=0;i<g.colors.length;i+=4){
   const c=g.colors,d=.29*c[i]+.5*c[i+1]+.21*c[i+2];
   c[i]=.087+.386*c[i]+.402*d;c[i+1]=.137+.386*c[i+1]+.362*d;c[i+2]=.17+.375*c[i+2]+.301*d;
 }
 return g;
}
