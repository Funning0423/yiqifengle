import {loft,roll,tau,vertex,type Geo} from './GardenMesh';

// env_sky_static_palette local coordinates. The original meshes stay in place.
// All of this geometry uses SkyVerge's dusk tint, layer, draw call and disposal.
type Land=(x:number,z:number)=>number;
type Vec=[number,number,number];
type Contact=(x:number,z:number,rx:number,rz:number,angle:number,alpha:number)=>void;
const {cos,sin,PI,max,min}=Math;

// x,z, upper and lower rail centres, post crown, rail direction.
// The 2 m gate between the diagonal run ending at z=12 and the straight
// run beginning at z=14 remains open. Only the far cheek of post 3 survived.
const east=-Math.atan2(.5,7);
const posts=[
 [-9.5,14,.763,.376,.989,PI/2],[-9.5,16.25,.835,.417,1.057,PI/2],
 [-9.5,18.5,.908,.458,1.151,PI/2],
 [15.833,4.333,.844,.423,1.064,east],[18.167,4.167,.867,.388,1.082,east],
 [20.5,4,.89,.353,1.103,east],
];
// x,z, circumscribed radius of existing 12-sided footing.
const arcade=[
 [-8.81,22.607,.676],[-5.6,19,.61],[5.6,19,.61],
 [-5.6,13,.61],[5.6,13,.61],[-5.51,7.04,.52],[5.6,7,.61],
];
// Existing bench centres and long axes in the ground plane.
const benches=[[-6,24,PI/3],[6.5,24.5,-PI/3],[-3,-1.5,PI/2]];

// A flush cross-dowel. Its short tail goes *into* the post. This is only
// a round end grain with a pale top bevel, not a spike on the path.
function pin(g:Geo,x:number,y:number,z:number,r:number,a:number){
 const c=cos(a),s=sin(a),n=6,m=g.positions.length/3;
 for(let i=0;i<n;i++){
  const t=tau*i/n+.2,u=cos(t)*.029,v=sin(t)*.029;
  vertex(g,x+s*(r-.014)+c*u,y+v,z-c*(r-.014)+s*u,0x65442e);
  vertex(g,x+s*(r+.006)+c*u*.85,y+v*.85,z-c*(r+.006)+s*u*.85,0xc6955f,.97+.12*sin(t));
  const j=m+2*i,k=m+2*((i+1)%n);
  g.indices.push(j,k,j+1,j+1,k,k+1);
  if(i>0&&i<n-1)g.indices.push(m+1,j+1,k+1);
 }
}
function railing(g:Geo,h:Land){
 for(let i=0;i<posts.length;i++){
  const [x,z,high,low,crown,a]=posts[i],y=h(x,z);
  if(!Number.isFinite(y))continue;
  const theta=a+PI/8,w=i===2?.133:.12;
  // Set the stone in the slope, then sink the wood into its socket.
  loft(g,x,y,z,[
   [-.064,.18,.18,0x415b54],[.071,.176,.176,0x778981],
   [.116,.154,.154,0xbfc4a7],[.119,.124,.124,0x828a6c],
   [.119,0,0,0x68755e],
  ],8,theta);
  loft(g,x,0,z,[
   [y+.083,w,w,0x644335],[y+.187,w,w,0x905e42],
   [high-.08,w,w,0x986a4a],[crown-.059,w,w,0xa27753],
   [crown-.016,w*.79,w*.79,0xcf9d67],
   [crown,w*.58,w*.58,0xdeb17a],[crown+.002,0,0,0xc89762],
  ],8,theta);
  pin(g,x,high,z,w*.924,a);pin(g,x,low,z,w*.924,a);
 }
}
// A narrow reveal under the existing marble cylinders covers the places
// where the grass falls away. Its outer radius stays inside the original.
function footing(g:Geo,h:Land){
 for(const [x,z,r] of arcade){
  let mn=h(x,z);
  for(let i=0;i<12;i++)mn=min(mn,h(x+.96*r*cos(i*PI/6),z+.96*r*sin(i*PI/6)));
  if(!Number.isFinite(mn)||mn>=-.006)continue;
  const w=r*.985;
  loft(g,x,0,z,[[mn-.035,w,w,0x406059],[-.007,w,w,0x798e87],[.013,w,w,0x829991]],12,0);
 }
}

// Original shrub centre, half spans, ground-to-tip, level of detail,
// warm or cool flowers. The old dark core supplies the interior shade.
const shrubs=[
 [-3.494,15.78,1.369,1.463,1.898,2,0],
 [7.299,12.188,.98,.954,1.357,2,1],
 [4.763,19.602,1.008,1.005,1.394,2,0],
 [-11.365,.743,.912,.894,1.178,1,0],
 [-11.43,26.638,1.387,1.42,1.836,1,1],
 [-13.087,26.361,1.366,1.474,1.876,0,1],
 [-16.856,16.803,1.171,1.276,1.704,1,1],
 [-17.126,15.286,1.218,1.264,1.695,0,1],
 [-19.237,-8.851,1.34,1.43,1.868,0,0],
 [10.261,8.773,1.175,1.236,1.538,0,1],
];
// A few cupped cinquefoils pressed into the sloping face of a leaf mass.
// Bases sink below the supporting face and the tips curl towards the sun.
function flower(g:Geo,p:Vec,r:number,a:number,color:number,angle:number){
 const c=cos(a),s=sin(a),x=p[0],y=p[1],z=p[2];
 const m=vertex(g,x+.005*c,y+.008,z+.005*s,0xffcb61);
 for(let i=0;i<10;i++){
  const u=tau*i/10+angle,scale=i%2?.65:1;
  const w=r*scale*cos(u),v=r*scale*sin(u);
  const k=i%2?.93:1.02;
  vertex(g,x-s*w+c*v*.67,y-v*.74,z+c*w+s*v*.67,color,k);
  g.indices.push(m,m+i+1,m+(i+1)%10+1);
 }
}
// Each crown has three wrinkled rings and two shared poles. The pale
// shoulders catch the warm light from above and to the left of the path.
function crown(g:Geo,x:number,y:number,z:number,rx:number,ry:number,rz:number,
 a:number,tone:number,seed:number,bloom:number,near:boolean){
 const n=near?7:6,phase=.44*sin(seed*32),ca=cos(a),sa=sin(a);
 const pole=vertex(g,x,y-ry,z,0x24544a);
 const base=[0x267452,0x39834f,0x558c46][tone];
 const leaf=[0x469a54,0x62af51,0x82be50][tone];
 const rim=[0x83c764,0xa3d96b,0xc6df71][tone];
 const colors=[base,leaf,rim];
 const cap:Vec=[x+rx*(.15*ca+.08),y+ry,z+rz*.17*sa];
 const top=vertex(g,...cap,rim);
 let edge:Vec=cap,next:Vec=cap;
 for(let j=0;j<3;j++){
  const h=j===0?-.53:j===1?.11:.71;
  const w=j===0?.82:j===1?1:.69;
  for(let k=0;k<n;k++){
   const t=a+phase+k*tau/n+(j===1?.13:0),u=cos(t),v=sin(t);
   const rr=w*(1+.095*sin(3*t+seed)+.05*sin(5*t-j));
   const p:Vec=[x+rx*(u*rr+.09*j*ca),y+ry*(h+.073*cos(3*t+seed*7)),z+rz*(v*rr+.1*j*sa)];
   const bright=.91-.119*u+.083*v+.046*cos(2*t+seed)+.033*j;
   const i=vertex(g,...p,colors[j],bright),b=k===n-1?i-n+1:i+1;
   if(j===0)g.indices.push(pole,b,i);
   else g.indices.push(i-n,i,b-n,b-n,i,b);
   if(j===2){
    g.indices.push(i,top,b);
    if(k===0)edge=p;
    if(k===n-1)next=p;
   }
  }
 }
 if(bloom){
  // Place on an actual crown triangle, with a second smaller bloom
  // sharing its stem. The pair stays connected even on a steep pitch.
  const mid:Vec=[(cap[0]+edge[0]+next[0])/3,(cap[1]+edge[1]+next[1])/3,(cap[2]+edge[2]+next[2])/3];
  const r=min(.089,rx*.225);
  flower(g,mid,r,a,bloom,seed);
  if(near){
   const p:Vec=[.65*edge[0]+.35*cap[0],.65*edge[1]+.35*cap[1],.65*edge[2]+.35*cap[2]];
   flower(g,p,r*.74,a,bloom,seed+1.72);
  }
 }
}
function shrubbery(g:Geo,h:Land){
 for(let b=0;b<shrubs.length;b++){
  const [x,z,w,d,H,detail,cool]=shrubs[b],y=h(x,z);
  if(!Number.isFinite(y))continue;
  const rand=roll(263+1347*b),turn=rand()*tau;
  const near=detail===2;
  // Unequal, overlapping tiers break up the old faceted ball. Preserve
  // dark hollows at ground level, especially beside the low stone path.
  for(let tier=0;tier<3;tier++){
   const count=tier===2?2:tier===1?4+detail:5+2*detail;
   for(let k=0;k<count;k++){
    const a=turn+(k+.13*(rand()-.5))*tau/count+tier*.62;
    const dist=tier===0?.81:tier===1?.578:.235;
    const wide=(tier===0?.36:tier===1?.422:.528)*(1.14-.24*rand());
    const tall=(tier===0?.281:tier===1?.292:.218)*H*(.86+.29*rand());
    const up=(tier===0?.33:tier===1?.657:.796)+.12*(rand()-.5);
    const u=x+w*dist*cos(a),v=z+d*dist*sin(a);
    const tone=tier===0?(rand()<.82?0:1):tier===1?(rand()<.27?2:1):k%2+1;
    const bloom=detail>0&&tier===1&&k%2===0?(cool?(k===2?0xe1e7ff:0xbacffd):(k===0?0xffdfba:0xfff4d6)):0;
    // The departing view looks southwest across the blue shrub in front
    // of S3. Keep the near shoulder below the line to her far boot.
    const edge=b===1?max(0,min(1,(7.59-u)*1.56)):0;
    crown(g,u+.12*edge,y+H*up-.147*edge,v,w*wide*(1-.08*edge),tall*(1-.16*edge),d*wide*(.91+.18*rand()),a,tone,rand()*tau,bloom,near);
   }
  }
 }
}

export function promenade(g:Geo,height:Land,orchardActive=false){
 railing(g,height);
 footing(g,height);
 if(!orchardActive)shrubbery(g,height);
}

// Optional transparent pass. Project each ellipse onto soil.height,
// using x+rx*cos(u)*cos(a)-rz*sin(u)*sin(a), z+rx*cos(u)*sin(a)+rz*sin(u)*cos(a).
// The verge already bakes a broad ambient pool under green canopies.
export function promenadeShadows(emit:Contact){
 for(const [x,z] of posts)emit(x+.018,z+.012,.286,.242,0,.225);
 for(const z of [12,20.75,23])emit(-9.48,z,.26,.22,0,.18);
 for(const [x,z,r] of arcade)emit(x+.068,z+.026,r*1.75,r*1.53,.31,.23);
 for(const [x,z,a] of benches){
  emit(x+.055,z+.02,1.36,.56,a,.215);
  for(const t of [-.85,.85])emit(x+t*cos(a),z+t*sin(a),.245,.468,a,.162);
 }
 for(const [x,z,rx,rz] of shrubs)emit(x+.085,z+.032,1.48*rx,1.32*rz,.17,.174);
}


