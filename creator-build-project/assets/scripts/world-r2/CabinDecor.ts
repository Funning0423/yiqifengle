/**
 * A lighthouse keeper's reading corner. All geometry is model-space (+Y up, metres).
 * Measured against static_seat_preview/room/room_no_original_chair.glb and its
 * 3.8.8 Web meshes @9d3d0 (arch & shelf), @baef1 (shell), @25895 (tea table).
 * Construct after imported-renderer classification. No scene lighting, picks,
 * physics, camera state or imported resources are modified.
 */
import {rehangDoor} from '../render/CedarDoor';
import {Vec3,Node,Camera,Mesh,MeshRenderer,Color,Material,gfx,utils,director,Director,isValid} from 'cc';
type P=[number,number,number];
type Vertex=[P,number,number,number?];
type Pattern=(x:number,y:number,z:number)=>P;
const {PI,cos,sin,pow,exp,hypot,abs,min,max,sqrt}=Math,T=2*PI;
const clamp=(x:number)=>min(1,max(0,x));
const lerp=(a:P,b:P,t:number):P=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const add=(a:P,b:P,s=1):P=>[a[0]+s*b[0],a[1]+s*b[1],a[2]+s*b[2]];
const normal=(a:P):P=>{const f=1/max(1e-9,hypot(...a));return [a[0]*f,a[1]*f,a[2]*f];};
const cross=(a:P,b:P):P=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const identity:Pattern=(x,y,z)=>[x,y,z];
// Front-left shelf corner, with positive depth coming into the room.
const shelf:Pattern=(u,y,z)=>[.7921+.88235*u-.47059*z,y,-4.7333+.47059*u+.88235*z];
// Same basis as the 20-degree turn of the open journal on the tea table.
const page:Pattern=(x,y,z)=>[.25+.93969*x+.34202*z,y,-4.67-.34202*x+.93969*z];
const wall:Pattern=(angle,y,h)=>[(2.425-h)*sin(angle),y,-2.65-(2.425-h)*cos(angle)];
class Paint {
 positions:number[]=[];colors:number[]=[];indices:number[]=[];
 patch(w:number,h:number,fn:(u:number,v:number,i:number,j:number)=>Vertex){
  const start=this.positions.length/3;
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
   const [p,c,k,alpha=1]=fn(i/w,j/h,i,j);
   this.positions.push(...p);
   this.colors.push(clamp((c>>16&255)*k/255),clamp((c>>8&255)*k/255),clamp((c&255)*k/255),alpha);
   if(i&&j){const a=start+j*(w+1)+i;this.indices.push(a-w-2,a-w-1,a,a-w-2,a,a-1);}
  }
 }
 line(a:P,b:P,r:number,c:number,n=5){
  const d=normal(add(b,a,-1)),u=normal(cross(d,abs(d[1])<.95?[0,1,0]:[1,0,0])),v=cross(d,u);
  this.patch(n,1,(s,t)=>{
   const h=cos(s*T),k=sin(s*T);return [add(add(lerp(a,b,t),u,h*r),v,k*r),c,.86+.17*h-.12*k];
  });
 }
 bead(p:P,rx:number,ry:number,rz:number,c:number,m=10,n=6){
  this.patch(m,n,(u,v)=>{
   const f=PI*(v-.5),x=cos(f)*sin(T*u),y=sin(f),z=cos(f)*cos(T*u);
   return [add(p,[x*rx,y*ry,z*rz]),c,.87+.17*y-.11*x+.09*z];
  });
 }
 tile(frame:Pattern,x:number,y:number,z:number,w:number,h:number,c:number,k=1){
  this.patch(1,1,(u,v)=>[frame(x+(u-.5)*w,y+(v-.5)*h,z),c,k*(.90+.10*v+.035*(1-u))]);
 }
 // Feathered pigment on the actual floor, wall or lamp plane. Radial samples
 // share a fixed model-space plane; they never turn to face the camera.
 wash(plane:Pattern,x:number,y:number,z:number,w:number,h:number,c:number,opacity:number){
  this.patch(20,6,(u,v)=>[plane(x+v*w*cos(T*u),y+v*h*sin(T*u),z),c,1,opacity*pow(1-v*v,2.8)]);
 }
}
function library(g:Paint,shade:Paint){
 // Hand-planed oak facing, with a rounded lower lip and separate growth lines.
 const edge=[[1.746,.0005,0x522e29],[1.749,.007,0x84452c],[1.755,.009,0xbb7241],[1.759,.009,0x733b28],[1.783,.009,0xac5a32],[1.79,.008,0xe99f5c],[1.794,.003,0xffc47b],[1.794,-.034,0xce8449]];
 g.patch(18,edge.length-1,(u,v,i,j)=>{
  const [y,z,c]=edge[j];return [shelf(.73*u,y,z),c,.92+.056*cos(u*5)+.019*sin(39*u+j*.27)];
 });
 for(let k=0;k<3;k++)g.patch(18,1,(u,v)=>[shelf(.004+.72*u,1.764+k*.006+.002*sin(T*u*1.6+k*.53)+.0018*v,.0096),k===1?0xc77748:0x89432a,1]);
 // The original book spines are 63 mm wide and share a slightly raised label strip.
 const books=[[.1155,1.985,0x28736f,0xb9dbb5],[.1945,2.035,0xf1d7a1,0x9e623c],[.2695,2.01,0xaa4535,0xfac979],[.3385,1.975,0x385875,0xefc180]];
 for(let i=0;i<books.length;i++){
  const [x,top,base,ink]=books[i],h=top-1.795;
  const spine:Pattern=(u,y,z)=>shelf(x+u,y,-.058-.010*pow(u/.032,2)+z);
  g.patch(8,5,(u,v)=>[spine((u-.5)*.064,1.795+h*v,0),base,.77+.19*sin(PI*u)+.085*v+.09*cos(PI*u)]);
  for(const y of [1.809,1.82,top-.022,top-.029])g.patch(8,1,(u,v)=>[spine((u-.5)*.061,y+.0038*v,.0014),ink,.9+.13*v]);
  const cy=1.80+.59*h;
  for(const sign of [-1,1]){
   g.line(spine(0,cy+.018,.002),spine(sign*.012,cy,.0017),.0019,ink);
   g.line(spine(0,cy-.018,.002),spine(sign*.012,cy,.0017),.0019,ink);
  }
  g.bead(spine(0,cy,.003),.004,.006,.004,ink,6,4);
 }
 for(const x of [.115,.615]){
  g.line(shelf(x,1.61,-.101),shelf(x,1.744,-.024),.011,0x91502f,8);
  g.bead(shelf(x,1.768,.010),.0072,.0072,.0072,0xeaaa5c,8,4);
 }
 // Two glazed bands on the terracotta pot.
 for(const [y,rad,h,c] of [[1.902,.072,.015,0xc77b50],[1.898,.073,.004,0xf0b870],[1.868,.064,.006,0xe4aa61]]){
  g.patch(20,1,(u,v)=>[shelf(.585+rad*sin(T*u),y+h*v,-.125+rad*cos(T*u)),c,.78+.23*cos(T*u)-.10*sin(T*u)]);
 }
 shade.wash(wall,.52,1.698,.005,.173,.183,0x522535,.43);
 shade.wash(wall,.498,2.20,.005,.165,.137,0x673740,.24);
 for(const y of [2.254,2.665])for(const x of [.052,.678])g.bead(shelf(x,y,-.135),.007,.007,.007,0xe3ae5e,8,4);
}
// The existing recess is 660 by 444 mm. The old relief projects 8 mm
// from its fabric, the outer timber rail 29 mm. Fit the new card inside
// that same rectangle and keep the picking pivot on the live spindle.
const roseCentre=shelf(.365,2.46,-.1659);
const roseYaw=-Math.atan2(.47059,.88235)*180/PI;
const spindle=.039;
function compass(frame:Paint,pin:Paint,shade:Paint){
 const px=(x:number,y:number,z:number):P=>shelf(.365+x,2.46+y,-.1659+z);
 // A softly lit paper ground with a shadow where it meets the rebate.
 frame.patch(34,22,(u,v)=>{
  const x=.611*(u-.5),y=.386*(v-.5);
  const d=min(.297-abs(x),.185-abs(y));
  const grain=.0028*sin(147.*u+4.41*sin(7*v))+.0027*cos(83.*v-7.2*u);
  return [[x,y,.0107],0xfff0d5,.974+.016*v-.027*u+grain-.091*exp(-120*max(0,d))];
 });
 // Quarter-sawn alder. The long surface is flat and matt, with one
 // short bevel on each edge. Grain follows the mitres of all four rails.
 const section=[
  [.333,.225,.012,0x442b21],[.333,.225,.0295,0x664534],
  [.331,.223,.031,0x73503d],[.328,.220,.0333,0xae7c52],
  [.325,.217,.0336,0x976b49],[.324,.216,.0336,0x9a7451],
  [.320,.212,.0337,0x966846],[.317,.209,.0337,0x996e4b],
  [.313,.205,.0337,0x986e50],[.309,.201,.0337,0x99714f],
  [.303,.195,.0337,0x906242],[.302,.194,.033,0x986f4f],
  [.299,.191,.032,0xaf7f54],[.297,.189,.0282,0x5f3d2e],
  [.294,.186,.0198,0x684431],[.291,.183,.0109,0x71482e]
 ];
 for(let side=0;side<4;side++){
  const from=(t:number,i:number):P=>{
   const [x,y,z]=section[i];
   return side===0?[x*t,y,z]:side===1?[x,-y*t,z]:side===2?[-x*t,-y,z]:[-x,y*t,z];
  };
  const shine=[1.044,.918,.963,1.01][side];
  frame.patch(34,section.length-1,(u,v,i,j)=>{
   const grain=.031*cos(u*5.76+side*1.97)+.052*sin(29.8*v+side+1.32*sin(u*7.32))+.025*sin(68.29*v+cos(26*u));
   return [from(2*u-1,j),section[j][3],shine+grain];
  });
 }
 for(const x of [-1,1])for(const y of [-1,1]){
  frame.bead([.312*x,.203*y,.0339],.0053,.0053,.0029,0x734e36,9,5);
  frame.bead([.312*x,.203*y,.0357],.0049,.0049,.0024,0xce9e60,9,5);
 }
 // Eight inlaid points, each cut on two planes. The bearing marks
 // are separate incisions in the paper, with no metal ring or disc.
 function point(g:Paint,a:number,l:number,w:number,z:number,h:number,one:number,two:number,edge:number){
  const x=sin(a),y=cos(a);
  const pos=(r:number,b:number,d:number):P=>[x*r+y*b,y*r-x*b,d];
  const ridge=pos(l*.235,0,z+h);
  for(const f of [-1,1]){
   const A=pos(l,0,z+h*.143),B=pos(l*.243,f*w,z+.0007),C=pos(0,0,z+h*.56);
   g.patch(1,1,(u,v)=>[v?(u?B:C):(u?A:ridge),f===1?one:two,v?.958:1.01]);
   g.patch(1,1,(u,v)=>[u?pos(l,0,z+v*h*.143):pos(l*.243,f*w,z+.0007*v),edge,.75+.23*v]);
  }
 }
 for(let i=0;i<8;i++){
  const a=i*T/8,major=i%2===0,reach=!major?.079:i%4?.141:.126;
  const l=major?0x9b714b:0xc59d6b,r=major?0xe3c17e:0xe8d1a8;
  point(frame,a,reach,major?.024:.0138,.0111,major?.009:.0042,cos(a)+sin(a)>0?l:r,cos(a)+sin(a)>0?r:l,0x765541);
  shade.patch(2,3,(u,v,i,j)=>{
    const along=reach*(.28+.72*v),b=(1.19*u+.06)*(major?.024:.014)*(1.13-.94*v);
    return [px(along*sin(a)+b*cos(a)+.003,along*cos(a)-b*sin(a)-.003,.01086),0x795027,1,(1-u)*.243];
  })
 }
 for(let i=0;i<24;i++){
  const a=i*T/24,r=i%6?.144:.157,main=i%6===0;
  const p=(v:number):P=>[v*sin(a),v*cos(a),.0113];
  frame.line(p(r),p(r+(main?.014:.0076)),main?.0023:.00154,main?0x866141:0xac895c,6);
 }
 // The only enamel is the moving north tip. Both facets end at the
 // spindle; their back edge clears the highest point of the inlay.
 point(pin,0,.153,.0161,-.013,.0093,0x164653,0x497679,0x1c3f43);
 point(pin,PI,.119,.0142,-.013,.0091,0xfcd795,0x9e6440,0x75452e);
 pin.bead([0,0,-.012],.0204,.0204,.008,0x704527,20,7);
 pin.bead([0,0,-.004],.0172,.0172,.009,0xbd8143,20,8);
 pin.bead([0,0,.003],.0117,.0117,.0044,0xf4cf8d,16,7);
 pin.bead([-.001,.001,.0064],.0056,.0056,.003,0x935831,14,6);
}
function keepsake(g:Paint,shade:Paint){
 // A clipped travel study, hung from the shelf support by waxed string.
 const card:Pattern=(x,y,z)=>shelf(.143+.9968*x+.0799*y,1.434+.9968*y-.0799*x,-.12+z+.13*x);
 const nail=shelf(.115,1.614,-.087);
 for(const s of [-1,1])g.line(nail,card(.069*s,.082,.002),.0017,0x75412b);
 g.bead(nail,.007,.007,.007,0xffcd75,8,4);
 shade.wash(wall,.395,1.408,.009,.068,.169,0x713735,.34);
 g.tile(card,0,-.002,-.003,.188,.206,0xa06840);
 g.tile(card,0,0,0,.187,.201,0xffecc0);
 const sky=[0x47788a,0x70bcbc,0xfcd6a2,0xffb575,0xdd8467,0x7c899f];
 g.patch(4,5,(u,v,i,j)=>[card((u-.5)*.163,(v-.5)*.160+.008,.0012),sky[j],.984+.025*u]);
 g.patch(20,1,(u,v)=>[card(-.029+.023*v*cos(T*u),.044+.023*v*sin(T*u),.0024),0xffebb0,1]);
 g.patch(16,1,(u,v)=>{
  const y=.006+.006*cos(6.5*u)+.008*sin(11*u);
  return [card((u-.5)*.163,-.028+v*(y+.028),.0032),0x8b737e,.86+.14*v];
 });
 g.patch(12,1,(u,v)=>[card((u-.5)*.163,-.072+.070*v,.004),v?0x56acb0:0x275774,.95+.06*cos(PI*u)]);
 for(let i=0;i<5;i++){
  const x=-.036+.006*sin(i*2.1);
  g.tile(card,x,-.011-.008*i,.0047,.017+.015*cos(1.3*i),.0026,0xffdd91);
 }
 g.patch(10,1,(u,v)=>{
  const y=-.028+.028*sin(PI*u*.68)+.005*sin(8*u);
  return [card(-.006+.0875*u,-.056+v*(y+.056),.005),0x294454,.84+.16*v];
 });
 // The painted beacon is tapered, just like the one outside.
 g.patch(1,1,(u,v)=>[card(.039+(u-.5)*(.024-.012*v),-.01+.055*v,.006),0xffdda2,.72+.28*(1-u)]);
 g.tile(card,.039,.037,.0068,.022,.009,0x8c4638);
 g.tile(card,.039,.046,.0069,.011,.01,0xffdf74);
 g.patch(1,1,(u,v)=>[card(.039+(u-.5)*.024*(1-v),.051+.01*v,.007),0x4b3143,1]);
 g.tile(card,-.014,.096,.0075,.063,.023,0xd9a767);
 g.tile(card,-.014,.102,.008,.061,.003,0xffda93);
}
function greens(g:Paint,shade:Paint){
 // A single trailing vine with two branches. Leaves are folded around their veins.
 function leaf(o:P,angle:number,size:number,width:number,seed:number){
  const dir=sin(angle),down=cos(angle);
  // The midrib and the lamina share a single curved surface. Two
  // straight segments through this arch only appeared as broken dots.
  const colors=[0x548962,0x80a458,0x488373,0x9ab757,0x68954a];
  const dye=colors[seed%5],twist=sin(seed*4.725+.32);
  const frame=[-1,-.58,-.074,0,.074,.58,1];
  g.patch(6,9,(u,v,i)=>{
   const bow=sin(PI*v);
   const taper=pow(max(0,sin(PI*pow(v,.753))),.762);
   const l=size*v+.0043*bow*bow*twist;
   const a=frame[i],w=width*taper*a+.0064*bow*twist;
   const rib=pow(1-abs(a),20)*(1-v*v);
   const z=.009*v+.017*bow+taper*((.003+.003*twist)*a-.0076*abs(a)+.00097*rib);
   const p=shelf(o[0]+dir*l+down*w,o[1]-down*l+dir*w,o[2]+z);
   const k=.94-.104*a+.102*bow+.041*twist*a*bow+.213*rib;
   return [p,dye,k];
  });
 }
 const vine=(i:number,t:number):P=>i===0?
  [.579-.232*min(1,t*2.75)+.032*sin(t*10),1.923-.59*pow(t,1.27),-.111+.151*clamp(t*4.4)+.014*sin(t*9)]:
  [.59-.054*t+.048*sin(t*8),1.93-.405*pow(t,1.34),-.11+.136*clamp(t*3.5)];
 for(let k=0;k<2;k++){
  let prev=vine(k,0);
  for(let i=1;i<=21;i++){
   const b=vine(k,i/21);
   g.line(shelf(...prev),shelf(...b),.0033,0x4d6933);prev=b;
  }
  const count=k?6:9;
  for(let i=0;i<count;i++){
   const t=(i+.66)/(count-.34),s=i%2?1:-1,p=vine(k,t);
   const q:P=[p[0]+.019*s,p[1]-.013,p[2]+.007];
   g.line(shelf(...p),shelf(...q),.0022,0x769744);
   const scale=.67+.33*sin(PI*t*.92);
   leaf(q,s*(.81+.33*sin(i*2.52))-.19,.096*scale,.032*scale,i+2*k);
  }
 }
 for(let i=0;i<6;i++)leaf([.59,1.91,-.107],PI*(.54+.16*i),.101+.028*sin(i*1.8),.022,i);
 shade.wash(wall,.52,1.57,.01,.079,.319,0x523529,.20);
}
function table(g:Paint,shade:Paint){
 const floor:Pattern=(x,z,y)=>[x,y,z];
 shade.wash(floor,.274,-4.774,.0023,.36,.31,0x4b2030,.50);
 shade.wash(floor,.28,-4.8,.0027,.216,.204,0x301625,.58);
 shade.wash(floor,.47,-4.175,.0024,.45,.359,0x452035,.44);
 shade.wash(floor,.395,-4.22,.0026,.261,.247,0x4e2426,.46);
 // Varnish and a narrow brass pinstripe around the tea table.
 const edge=[[.632,.249,0x693327],[.637,.251,0x874432],[.644,.252,0xb96a43],[.650,.252,0x9f5831],[.654,.252,0xffcb7d],[.660,.252,0xd88a4b],[.665,.248,0xe7a155],[.665,.239,0xbd7240]];
 g.patch(48,edge.length-1,(u,v,i,j)=>{
  const [y,r,c]=edge[j];return [[.28+r*sin(u*T),y,-4.8+r*cos(u*T)],c,.91+.12*cos(T*u+.37)];
 });
 const top:Pattern=(x,z,y)=>[x,y,z];
 for(const [x,z,r] of [[.18,-4.87,.1],[.365,-4.735,.074]])shade.wash(top,x,z,.6657,r,r*.76,0x4e2824,.50);
 // Page ruling is intentionally sparse at the actual room lens.
 for(const s of [-1,1]){
  g.patch(5,3,(u,v)=>[page(s*(.005+.116*u),.6904+.0035*sin(PI*u),-.076+.152*v),0xffebbf,.95+.047*u-.055*cos(u*2*PI)]);
  for(let i=0;i<4;i++)g.patch(5,1,(u,v)=>{
   const t=.135+u*(.65+.10*sin(i*7.2));
   return [page(s*(.005+.116*t),.6911+.0035*sin(PI*t),-.042+i*.022+.002*v),0xb88c69,1];
  });
 }
 g.patch(3,10,(u,v)=>[page(.015+.013*u+.011*sin(4*v),.695-.014*pow(v,7),-.066+.179*v),0x9d3f39,1-.13*u]);
}
const hook:P=[.688,1.785,-4.924];
/** The masonry curves away behind a planar timber frame at -4.975.
 * Set the roll just ahead of BOTH surfaces. A shallow return beds the
 * crown into the curved plaster. Leave the old glazing and opening alone. */
function limestoneReveal(){
 const positions:number[]=[],normals:number[]=[],colors:number[]=[],uvs:number[]=[],indices:number[]=[];
 // radius, distance towards the room from the plaster, ambient occlusion.
 // Before the rebate and behind the wall use the original absolute Z.
 const profile=[
  [.675,-5.43,.78],[.675,-5.341,.92],[.675,-5.142,.89],
  [.675,-.011,.82],[.675,.007,.77],[.6758,.010,.765],
  [.677,.0121,.864],[.6795,.0133,.945],[.683,.0136,.994],
  [.700,.0136,1],[.707,.0136,.986],[.710,.013,.952],
  [.7127,.0116,.925],[.715,.0091,.886],[.7161,.006,.84],
  [.7165,.002,.79],[.7165,-.006,.74],[.7165,-.046,.72],
  [.785,-5.181,.77],[.790,-5.222,.86],[.790,-5.425,.94],
  [.7875,-5.429,.964],[.783,-5.43,.959],[.679,-5.43,.958],[.675,-5.43,.87]
 ];
 const N=96,L=8,B=18;
 const rings=profile.length;
 const edges=N+2*L+B;
 const vertex=(i:number,k:number):P=>{
  const [r,d]=profile[k];
  let x:number,y:number;
  const extension=(r-.675)/.115;
  if(i<L){
   x=.05+r;y=1.18-.115*extension+(.945+.115*extension)*i/L;
  }else if(i<=L+N){
   const a=PI*(i-L)/N,frac=(i-L)%(N/24);
   // Seat the first few millimetres exactly on the 24 wood segments.
   const join=.675*(1-cos(PI/48)/cos((frac-N/48)*PI/N));
   const radius=r-join*clamp((.684-r)/.009);
   x=.05+radius*cos(a);y=2.125+radius*sin(a);
  }else if(i<=2*L+N){
   x=.05-r;y=2.125-(.945+.115*extension)*(i-L-N)/L;
  }else{
   x=.05-r+2*r*(i-2*L-N)/B;y=1.18-.115*extension;
  }
  const wall=-2.65-sqrt(2.425*2.425-x*x);
  if(d<-1)return [x,y,d];
  // A C1 fillet where the round wall meets the timber plane. The
  // visible cross section is identical on the two jambs and the arch,
  // and its back still runs into the real wall at every angle.
  const spring=-4.982,blend=.027;
  const l=max(0,blend-Math.abs(wall-spring));
  const bed=max(wall,spring)+l*l/(4*blend);
  return [x,y,(k>=16?wall:bed)+d];
 };
 for(let k=0;k<rings;k++){
  const shade=profile[k][2];
  for(let i=0;i<edges;i++){
   const a=vertex(i,k),prev=vertex((i+edges-1)%edges,k),next=vertex((i+1)%edges,k);
   const A=add(a,vertex(i,max(0,k-1)),-1),B=add(vertex(i,min(rings-1,k+1)),a,-1);
   const tangent=add(normal(A),normal(B)),direction=add(normal(add(a,prev,-1)),normal(add(next,a,-1)));
   const n=normal(cross(tangent,direction));
   const h=shade*(.996+.004*sin(11.13*i+2.56*k)+.003*sin(3.72*i+.444*k));
   positions.push(...a);normals.push(...n);uvs.push(i/edges,k/(rings-1));colors.push(h,h*.962,h*.875,1);
   if(k){const end=k*edges+i,last=k*edges+(i+1)%edges;
    indices.push(end-edges,end,last,end-edges,last,last-edges);
   }
  }
 }
 return utils.createMesh({positions,normals,colors,uvs,indices},undefined,{calculateBounds:true});
}
function rebuildReveal(model:Node){
 const r=model.getComponentsInChildren(MeshRenderer).find(q=>q.node.name==='env_rear_window_detail');
 const whole=r?.mesh,s=whole?.struct,dye=r?.getSharedMaterial(0);
 if(!r||!whole||!s||!dye||s.primitives.length!==6||s.vertexBundles[0]?.view.count!==402||
    s.primitives[0]?.indexView?.count!==648||s.primitives[0]?.vertexBundelIndices[0]!==0||!whole.data?.length)return null;
 const temporary=limestoneReveal(),changed=new Mesh(),stone=new Material();
 const remove=()=>{
  if(isValid(r,true)&&r.mesh===changed){
   r.mesh=whole;r.setSharedMaterial(dye,0);
  }
  if(isValid(changed,true))changed.destroy();
  if(isValid(stone,true))stone.destroy();
 };
 try{
  // Replace just primitive zero. Keep all the other five bundles and
  // their material slots intact; no second rim hiding the old one.
  const start=(whole.data.length+3)&~3,bytes=new Uint8Array(start+temporary.data.length);
  bytes.set(whole.data);bytes.set(temporary.data,start);
  const incoming=temporary.struct,b=incoming.vertexBundles[0],p=incoming.primitives[0];
  const bundles=s.vertexBundles.slice(),prims=s.primitives.slice();
  bundles[0]={...b,view:{...b.view,offset:start+b.view.offset}};
  prims[0]={...prims[0],indexView:{...p.indexView!,offset:start+p.indexView!.offset}};
  changed.reset({struct:{...s,compressed:false,vertexBundles:bundles,primitives:prims},data:bytes});
  changed.name='木拱外的浅色石灰';changed.initialize();
  stone.initialize({effectName:'builtin-standard',defines:{USE_VERTEX_COLOR:true},states:{rasterizerState:{cullMode:gfx.CullMode.NONE}}});
  stone.setProperty('mainColor',new Color(255,254,248));stone.setProperty('roughness',.91);
  stone.setProperty('albedoScale',new Vec3(1.53,1.412,1.299));
  r.mesh=changed;r.setSharedMaterial(stone,0);
  return remove;
 }catch(error){remove();console.warn('Window fitting',String(error));return null;}
 finally{temporary.destroy();}
}
function windowDetail(g:Paint,shade:Paint,light:Paint){
 // Bullnose on the existing sill and a fine inlay along the arch's inner rim.
 const sill=[[1.096,-4.867,0x4f2a23],[1.101,-4.858,0x70412a],[1.111,-4.856,0xa6613c],[1.119,-4.861,0x7c4023],[1.148,-4.86,0x995030],[1.155,-4.855,0xe3984f],[1.164,-4.86,0xffc779],[1.165,-4.935,0xb47645]];
 g.patch(24,sill.length-1,(u,v,i,j)=>{
  const [y,z,c]=sill[j];return [[-.815+1.73*u,y,z],c,.87+.084*cos(u*T*1.8)+.05*sin(u*32+.6*v)];
 });
 for(let j=0;j<3;j++) g.patch(35,1,(u,v)=>[[-.805+1.715*u,1.125+.008*j+.002*v+.0027*sin(u*19+j*.65),-4.8585],j===2?0xbb7445:0x86482a,1]);
 const rim=(r:number,t:number,z:number):P=>[.05+r*cos(PI*t),2.125+r*sin(PI*t),z];
 g.patch(48,3,(u,v,i,j)=>[rim(.645+.016*v,u,-4.971+.003*sin(v*PI)),[0x613e2c,0x714929,0x795333,0x5d3a28][j],.96+.08*sin(u*T)]);
 for(const s of [-1,1])g.patch(3,10,(u,v,i,j)=>[[.05+s*(.645+.016*u),1.166+.96*v,-4.971+.003*sin(u*PI)],[0x61432e,0x72492a,0x795333,0x5d3a28][i],.91+.1*v]);
 // A short wall bracket carries the wind bell independently of the window.
 g.line([.697,1.785,-4.982],hook,.009,0x966034);
 g.bead(hook,.015,.015,.015,0xf2b861,8,4);
 // Soft amber pool behind the existing hanging lamp and reflected on the stone.
 light.wash(identity,0,2.54,-3.77,.342,.318,0xffb04c,.33);
 light.wash(identity,0,2.54,-3.766,.136,.138,0xffd47c,.50);
 light.wash(wall,.457,2.48,.009,.22,.78,0xffb658,.20);
 light.wash(wall,.345,1.493,.012,.12,.36,0xffb764,.15);
 shade.wash(wall,.155,1.055,.003,.214,.154,0x463038,.33);
}
function charm(g:Paint){
 // Small brass wind bell: closed dome, rolled rim, dark recess, hanging bead and silk tag.
 g.line([0,0,0],[0,-.115,0],.0031,0x875027);
 for(const [y,r,c] of [[-.042,.009,0xeab667],[-.061,.012,0x49a096],[-.082,.007,0xf6d391],[-.108,.011,0x934f2d]])g.bead([0,y,0],r,r,r,c,8,4);
 const ring=[[.001,-.109,0x784023],[.021,-.115,0xedb55d],[.033,-.127,0xffda83],[.039,-.144,0xc87932],[.040,-.151,0x99532b],[.041,-.156,0xffca72],[.043,-.174,0xb86831],[.049,-.183,0xecaa4b],[.052,-.188,0xffdd84],[.05,-.193,0x9c5226],[.042,-.19,0x73351e],[.001,-.172,0x522722]];
 g.patch(24,ring.length-1,(u,v,i,j)=>{
  const [r,y,c]=ring[j],a=T*u;
  return [[r*sin(a),y,r*cos(a)],c,.83+.12*cos(a)-.12*sin(a)+.28*pow(max(0,cos(a+.47)),20)];
 });
 for(let i=0;i<5;i++){
  const a=T*i/5;
  g.bead([.041*sin(a),-.165,.041*cos(a)],.004,.005,.004,0xffd581,6,4);
 }
 g.line([0,-.17,0],[0,-.248,0],.0021,0x875027);
 g.bead([0,-.207,0],.011,.013,.011,0xbb662f,9,5);
 g.bead([0,-.247,0],.008,.008,.008,0xfbc66a,8,4);
 const tag=(u:number,v:number,z:number):P=>[(u-.5)*.032-.013*sin(v*4),-.25-.123*v+.006*abs(2*u-1)*v,.003+.011*sin(v*5)+.007*u*v+z];
 g.patch(3,9,(u,v)=>[tag(u,v,0),0x328b89,.84+.18*sin(5*v)+.14*u]);
 for(const y of [.04,.91])g.patch(3,1,(u,v)=>[tag(u,y+.025*v,.001),0xffde93,1]);
 for(const s of [-1,1])g.patch(1,1,(u,v)=>[tag(.5+s*.32*u*(1-v),.42+.14*v,.0013),0xffebbb,1]);
}
/** Distant headlands are closed ridges in the sea's own coordinate system.
 * The window, dock and orbit all see the same fishing village. */
// Only claimed souvenirs hang in the room. Both stand on the original timber,
// sharing its scale and exposure. A small amount of transparent glass sits
// behind an opaque rim, so the sea and leaded window remain visible.
const breezeHook:P=[.535,1.807,-4.902];
function glassPendant(frame:Paint,glass:Paint){
 const rim=[[.002,-.119],[.019,-.124],[.033,-.136],[.041,-.152],[.043,-.168],[.042,-.179],[.036,-.193],[.033,-.195]];
 glass.patch(24,rim.length-1,(u,v,i,j)=>{
  const [r,y]=rim[j],a=T*u,shine=pow(max(0,cos(a+.55)),38);
  return [[r*sin(a),y,r*cos(a)],j<2?0xebffff:j<5?0x70dfe4:0x258aaa,.89+.2*cos(a),.29+.35*v+.27*shine];
 });
 frame.line([0,0,0],[0,-.214,0],.0019,0x4c6978);
 for(const [y,r,c] of [[-.045,.0085,0x57b3ca],[-.067,.006,0xffca6e],[-.114,.01,0xf6bb69],[-.203,.012,0x205275],[-.217,.0066,0xffc677]]){
  frame.bead([0,y,0],r,r,r,c,8,5);
 }
 frame.patch(24,5,(u,v)=>{
  const a=u*T,b=v*T,r=.033+.0034*cos(b);
  return [[r*sin(a),-.194+.0034*sin(b),r*cos(a)],0x4aa2ad,.84+.26*cos(a)+.24*sin(b)];
 });
 for(let i=0;i<6;i++){
  const a=i*T/6;
  frame.bead([.042*sin(a),-.177,.042*cos(a)],.004,.0045,.004,0xe0fff4,5,3);
 }
 frame.bead([-.018,-.146,.033],.005,.009,.003,0xeeffff,7,4);
 frame.line([0,-.216,0],[0,-.232,0],.0017,0x604738);
 const tag=(u:number,v:number):P=>[.015*sin(v*3.5)+.032*(u-.5),-.23-.096*v,.006*sin(v*6)+.005*(u-.5)];
 frame.patch(4,8,(u,v)=>[tag(u,v),0xdd5234,.87+.16*sin(v*T)+.1*u]);
 frame.patch(4,1,(u,v)=>[add(tag(u,.8+.061*v),[0,0,.0007]),0xffc965,1]);
 frame.bead(add(tag(.48,.33),[0,0,.002]),.006,.007,.002,0xffe5ae,6,3);
}
const shipBase:P=[.245,1.1654,-4.894];
function ferry(hull:Paint,shade:Paint,paper:Paint,flame:Paint){
 const deck:Pattern=(x,z,y)=>[x,y,z];
 shade.wash(deck,0,0,.0003,.145,.039,0x39190d,.66);
 // Angled ends and an open lip. The boat is only as wide as the sill.
 hull.bead([0,.006,0],.065,.007,.027,0x804733,16,4);
 const folds=[[.069,.011,.006,0x842d22],[.089,.015,.021,0xb23a1f],[.117,.038,.032,0xe1582b],[.122,.043,.033,0xffcd71],[.123,.049,.033,0x952c25],[.116,.048,.028,0x982e1e],[.070,.018,.01,0x672531]];
 for(const s of [-1,1]){
  hull.patch(20,folds.length-1,(u,v,i,j)=>{
   const [len,y,z,c]=folds[j],x=2*u-1,bow=pow(abs(x),3);
   return [[len*x,y+.025*bow*(.5+.5*v),s*z*(1-x*x)],c,.92+.09*cos(x*3)+.07*x];
  });
  for(let i=-1;i<=1;i++){
   const x=.028*i;
   hull.line([x-.009,.03,s*.028],[x,.034,s*.031],.0021,0xffd881);
   hull.line([x,.034,s*.031],[x+.009,.03,s*.028],.0021,0xffd881);
  }
 }
 for(const s of [-1,1])hull.line([.038*s,.026,0],[.038*s,.131,0],.0036,0x783824);
 hull.line([-.052,.131,0],[.052,.131,0],.0043,0x994627);
 hull.bead([0,.137,0],.009,.009,.009,0xfeba50,9,5);
 // Faceted oiled paper, red bamboo ribs, and a local reflected glow.
 const rings=[[.017,.044],[.029,.059],[.032,.079],[.03,.102],[.019,.122]];
 const lamp=(a:number,j:number,d=0):P=>[(rings[j][0]+d)*sin(a),rings[j][1],(rings[j][0]+d)*cos(a)];
 paper.patch(12,4,(u,v,i,j)=>[lamp(u*T,j),[0xff8235,0xffb641,0xffe891,0xffcb4c,0xf5752b][j],.92+.11*cos(u*T)]);
 for(let k=0;k<6;k++)for(let j=0;j<4;j++)hull.line(lamp(k*T/6,j,.0008),lamp(k*T/6,j+1,.0008),.0013,0xb74224,4);
 for(const y of [.046,.121])hull.bead([0,y,0],.023,.004,.023,0xb23920,10,4);
 flame.wash(identity,0,.082,.035,.108,.113,0xffac32,.36);
 flame.wash(deck,0,0,.001,.135,.038,0xffb73c,.77);
}
function farCoast(g:Paint,foam:Paint,sail:Paint,lamps:Paint){
 let state=2711;
 const rand=()=>{state=Math.imul(state,1664525)+1013904223|0;return (state>>>0)/4294967296};
 const sea=-.91;
 const place:Pattern=(x,y,z)=>[.965*x+.263*z,y,.263*x-.965*z];
 function headland(x:number,z:number,w:number,d:number,h:number,tones:number[],count:number){
  const crag=(a:number)=>1+.11*sin(3*a+z)+.079*sin(7*a+x)+.027*sin(15*a);
  g.patch(49,8,(u,v,i,j)=>{
   const a=T*u,q=crag(a),radius=(1-pow(v,1.26))*q;
   const peak=1+.11*sin(3*a-z)+.06*sin(7*a)+.041*cos(17*a+.3*j);
   const t=sin(v*PI/2);
   return [place(x+w*(radius*cos(a)-.22*v),sea-.36+h*t*(peak*(1-v)+v),z+d*radius*sin(a)),
    tones[j===0?0:j<3?1:j<6?2:3],.931-.083*cos(a-.18)+.029*sin(a*14)+.05*v]
  });
  for(let i=0;i<count;i++){
   const t=rand()*.93,a=T*rand(),r=(.46+rand()*.51)*(1-t)*crag(a);
   const size=(.033+rand()*.072)*w;
   g.bead(place(x+w*(r*cos(a)-.22*t),sea+h*sin(t*PI*.5)-.06,z+d*r*sin(a)),size,size*(.85+rand()),size*.88,tones[rand()>.43?2:3],7,4);
  }
 }
 const hill=[0x79c5c1,0x70a9a8,0x6fa698,0x92c2a3],far=[0x92cfcc,0x82b8c3,0x9bcacc,0xafdbd7];
 for(let j=0;j<12;j++)headland(-104+j*20,90+rand()*20,21+6*rand(),14,8+10*rand(),far,0);
 for(let [x,z,r,h] of [[-29,62,23,12],[-14,75,17,8.8],[19,66,15,6.8],[31,58,18,12],[52,72,20,16],[-64,66,23,15]])
  headland(x,z,r,r*.52,h,hill,37);
 const shrubs=[0x9ab6a3,0x788f82,0x518e79,0xa2be5d];
 headland(-15.8,36,8,4.85,4.4,shrubs,54);
 headland(16,43,9.1,5.7,3.8,shrubs,66);
 headland(22,40,4,3.7,2.4,shrubs,24);
 // Stucco cottages with hipped clay roofs. Warm windows stay lit after sunset.
 for(let i=0;i<12;i++){
  const x=(i<5?-16.6:9.6)+i%7*1.22,z=(i<5?31:37.9)+(i%3)*.55,y=sea+.24+.22*(i%3);
  const h=.61+rand()*.48;
  const p=(u:number,v:number,a:number)=>place(x+u,y+v,z+a);
  for(const s of [-1,1]){
   g.patch(1,1,(u,v)=>[p(s*.53,h*v,u-.5),0xe4d0aa,.73+.11*v]);
   g.patch(1,1,(u,v)=>[p(u*1.06-.53,h*v,s*.5),0xffe1ae,.78+.22*v]);
   g.patch(2,1,(u,v)=>[p((u-.5)*1.36,h+.53*v,s*.66*(1-v)),i%3?0xc6694a:0x647691,.78+.27*v]);
  }
  g.line(p(-.27,h*.44,-.513),p(-.27,h*.79,-.513),.081,0x516977);
  lamps.bead(p(-.27,h*.65,-.55),.123,.151,.121,0xffdb70,6,3);
 }
 // Very pale strands on the receding water and the windward sides of the rocks.
 for(let i=0;i<530;i++){
  const x=rand()*55-27,z=rand()*81-23,w=.11+rand()**2*1.35;
  if(z<17&&abs(x)<11&&z>-16)continue;
  foam.patch(5,1,(u,v)=>[place(x+(u-.5)*w,sea+.078,z+.041*sin(u*6)+.102*v*sin(u*PI)),0xe2ffff,1,.17+rand()*.45])
 }
 // Cumulus, with broad cool undersides and a narrow bright edge.
 for(const [x,y,z,r] of [[-28,13.7,79,8],[13,13.4,71,6],[34,20,81,9],[-8,19,103,5],[2,15,101,2]]){
  for(let i=0;i<14;i++){
   const dx=rand()*2-1,k=(.14+.51*rand())*(1-.57*abs(dx))*r;
   g.patch(12,7,(u,v)=>{
    const t=(v-.5)*PI,a=T*u,b=sin(t),c=cos(t);
    return [place(x+dx*r+k*c*cos(a),y+k*(.23+b*(b<0?.38:.8)),z+k*c*sin(a)),
     b<-.25?0xafd5e2:b<.23?0xe2ece5:0xfff7de,.976+.047*b-.03*cos(a)]
   })
  }
 }
 // A small lateen rig on a deep-green hull, its sail catches the breeze.
 sail.patch(18,3,(u,v)=>[[1.46*cos(u*T)*(.64+.36*v),-.12+.44*v+.1*cos(u*T)**6,.41*sin(u*T)],v<.7?0x244961:0xbc6142,1]);
 sail.line([0,.16,0],[0,3.08,0],.038,0x74472f);
 for(let s of [-1,1])sail.patch(8,7,(u,v)=>[[s*(.05+u*(s===1?1.18:.89)*(1-v)),.45+v*(s===1?2.4:1.81)+u*.11,.31*sin(PI*u)*(1-v)],s>0?0xffefcb:0xf0d197,.85+.14*sin(u*PI)]);
 sail.patch(1,1,(u,v)=>[[-.7*u,3.06-.28*v*(1-u),0],0xbd4735,1]);
}

export class CabinDecor {
 private headland:Node;
 private windows:Node;
 private sail:Node;
 private salt:Material;
 private mist:Material;
 private root:Node;
 private bell:Node;
 private glassBell?:Node;private bracket?:Node;
 private boat?:Node;private lamplight?:Node;private lastGifts=-1;
 private needle:Node;
 private pivotScreen=new Vec3(); private lastYaw=0;private settle=14;
 private bounds={x:0,y:0,visible:false};
 private amber:Node;
 private meshes:Mesh[]=[];
 private colors:Material[]=[];
 private ink:Material;
 private releaseReveal:(()=>void)|null=null;
 private releaseDoor:ReturnType<typeof rehangDoor>=null;
 finishDoor(leaf:Node){if(!this.releaseDoor)this.releaseDoor=rehangDoor(leaf);}
 private enabled=false;
 private night:boolean|null=null;
 private disposed=false;
 private time=0;
 constructor(model:Node,private camera:Camera) {
  this.root=new Node('窗边的旅行纪念');this.root.layer=model.layer;this.root.active=false;model.addChild(this.root);
  this.ink=this.dye(false);
  const shade=this.dye(true),warm=this.dye(true);
  const body=new Paint(),shadows=new Paint(),light=new Paint(),wind=new Paint();
  this.releaseReveal=rebuildReveal(model);
  library(body,shadows);keepsake(body,shadows);greens(body,shadows);table(body,shadows);
  windowDetail(body,shadows,light);charm(wind);
  this.draw('木纹与枝叶',body,this.ink);
  const far=new Paint(),sea=new Paint(),lamp=new Paint(),skiff=new Paint();
  farCoast(far,sea,skiff,lamp);
  this.salt=this.dye(false);this.mist=this.dye(true);
  this.headland=this.draw('岬角与渔村',far,this.salt);
  this.headland.setParent(model);
  this.windows=this.draw('渔火',lamp,this.dye(false));this.windows.setParent(this.headland);
  this.draw('波纹',sea,this.mist).setParent(this.headland);
  this.sail=this.draw('归航',skiff,this.salt);this.sail.setParent(this.headland);this.sail.setPosition(11,-.89,-15);
  this.headland.active=false;
  const star=new Paint(),pin=new Paint();
  compass(star,pin,shadows);
  this.draw('窗台与桌脚阴影',shadows,shade);
  const rose=this.draw('窗畔海图',star,this.ink);
  rose.setPosition(...roseCentre);rose.setRotationFromEuler(0,roseYaw,0);
  this.needle=this.draw('海蓝指针',pin,this.ink);this.needle.setParent(rose);
  this.needle.setPosition(0,0,spindle);
  this.bell=this.draw('风铃',wind,this.ink);
  this.bell.setPosition(...hook);
  this.amber=this.draw('室灯暖光',light,warm);this.amber.active=false;
  this.root.once(Node.EventType.NODE_DESTROYED,this.dispose,this);
  director.on(Director.EVENT_AFTER_UPDATE,this.tick,this);
 }
 private dye(alpha:boolean){
  const m=new Material();
  m.initialize({effectName:'builtin-unlit',technique:alpha?3:0,defines:{USE_VERTEX_COLOR:true},
   states:{rasterizerState:{cullMode:gfx.CullMode.NONE}}});
  this.colors.push(m);return m;
 }
 private draw(title:string,g:Paint,dye:Material){
  const n=new Node(title);n.layer=this.root.layer;this.root.addChild(n);
  const mesh=utils.createMesh(g,undefined,{calculateBounds:true});this.meshes.push(mesh);
  const r=n.addComponent(MeshRenderer);r.mesh=mesh;r.setSharedMaterial(dye,0);
  r.receiveShadow=MeshRenderer.ShadowReceivingMode.OFF;r.shadowCastingMode=MeshRenderer.ShadowCastingMode.OFF;
  return n;
 }
 setView(interior:boolean,night:boolean,horizon=false,exterior=false){
  if(this.disposed)return;
  this.enabled=interior;
  this.releaseDoor?.visible(interior||exterior);
  this.headland.active=horizon;
  if(this.night!==night){
   this.night=night;this.amber.active=night;
   if(this.lamplight)this.lamplight.active=night;
   this.windows.active=night;
   this.salt.setProperty('mainColor',night?new Color(55,73,129):new Color(251,253,255));
   this.mist.setProperty('mainColor',night?new Color(134,168,234,118):new Color(255,255,255));
   this.ink.setProperty('mainColor',night?new Color(246,224,203):new Color(255,253,249));
  }
  this.sync();
 }
 private displayGifts(){
  const mask=Number((globalThis as any).WindAtlas?.sill||0)&3;
  if(mask===this.lastGifts)return;
  this.lastGifts=mask;
  if((mask&1)&&!this.glassBell){
   const hookArm=new Paint(),frame=new Paint(),glass=new Paint();
   hookArm.line(hook,breezeHook,.005,0x91532a,6);
   hookArm.line([.692,1.884,-4.936],breezeHook,.0021,0xd3a25b);
   hookArm.bead(breezeHook,.01,.012,.011,0xffbf74,9,5);
   this.bracket=this.draw('风铃横梁',hookArm,this.ink);
   glassPendant(frame,glass);
   this.glassBell=this.draw('海风双铃',frame,this.ink);
   this.glassBell.setPosition(...breezeHook);
   this.draw('青玻璃',glass,this.dye(true)).setParent(this.glassBell);
  }
  if((mask&2)&&!this.boat){
   const hull=new Paint(),paper=new Paint(),flame=new Paint(),shade=new Paint();
   ferry(hull,shade,paper,flame);
   this.boat=this.draw('回家灯船',hull,this.ink);this.boat.setPosition(...shipBase);
   this.draw('油纸灯',paper,this.dye(false)).setParent(this.boat);
   this.draw('船影',shade,this.dye(true)).setParent(this.boat);
   this.lamplight=this.draw('灯芯余晖',flame,this.dye(true));
   this.lamplight.setParent(this.boat);this.lamplight.active=!!this.night;
  }
  if(this.glassBell&&this.bracket)this.bracket.active=this.glassBell.active=!!(mask&1);
  if(this.boat)this.boat.active=!!(mask&2);
 }
 private sync(){
  const cp=this.camera?.node;
  let visible=false;
  if(this.enabled&&cp&&isValid(cp,true)&&cp.activeInHierarchy){
   const p=cp.worldPosition;
   visible=p.z<.24&&p.y<4.1&&p.x*p.x+(p.z+2.65)*(p.z+2.65)<8.42;
  }
  if(this.root.active!==visible)this.root.active=visible;
 }
 private tick(){
  if(!isValid(this.root,true)){this.dispose();return;}
  if(!this.enabled&&!this.headland.activeInHierarchy)return;
  this.time+=min(.068,director.getDeltaTime());
  const t=this.time;
  if(this.headland.activeInHierarchy){
   const x=5.4+5.5*sin(t*.044);
   this.sail.setPosition(.965*x+6.55,-.88+.065*sin(t*1.42),.263*x-24.125);
   this.sail.setRotationFromEuler(3*sin(t*1.11),-16,3.8*sin(t*1.8))
  }
  this.bounds.visible=false;
  if(!this.enabled)return;
  this.sync();if(!this.root.activeInHierarchy)return;
  this.displayGifts();
  if(this.glassBell?.active)this.glassBell.setRotationFromEuler(1.1*sin(t*1.24),5.1*sin(t*.95),3.4*sin(t*1.68-.62)+1.2*sin(t*2.31));
  if(this.boat?.active&&this.lamplight?.active)this.lamplight.setScale(1+.048*sin(t*5.2),1+.057*sin(t*4.6),1);
  // A slight damped settling action in the compass's own frame.
  const view=this.camera.node.forward;
  this.settle+=Math.max(-1.45,Math.min(1.45,(view.x-this.lastYaw)*19))-.068*(this.settle-13.4);
  this.lastYaw=view.x;
  this.needle.setRotationFromEuler(0,0,-this.settle+.73*sin(t*1.44));
  const lens=this.camera.camera,proj=this.pivotScreen;
  if(lens&&lens.width&&lens.height){
   lens.worldToScreen(proj,this.needle.worldPosition);
   this.bounds.x=proj.x/lens.width;this.bounds.y=1-proj.y/lens.height;
   this.bounds.visible=proj.z>=0&&proj.z<1&&this.bounds.x>.05&&this.bounds.x<.95&&this.bounds.y>.05&&this.bounds.y<.95;
   (globalThis as any).__windCompass=this.bounds
  }
  this.bell.setRotationFromEuler(.8*sin(t*1.42),4.3*sin(t*.93),2.5*sin(t*1.68)+.79*sin(t*2.24));
 }
 dispose(){
  if(this.disposed)return;this.disposed=true;
  director.off(Director.EVENT_AFTER_UPDATE,this.tick,this);
  this.releaseReveal?.();this.releaseReveal=null;
  this.releaseDoor?.remove();this.releaseDoor=null;
  this.root.off(Node.EventType.NODE_DESTROYED,this.dispose,this);
  if(isValid(this.headland,true))this.headland.destroy();
  if(isValid(this.root,true))this.root.destroy();
  for(const m of this.meshes)if(isValid(m,true))m.destroy();
  for(const c of this.colors)if(isValid(c,true))c.destroy();
 }
}
