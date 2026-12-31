import {bud,glow,loft,mesh,roll,tau,vertex,type Geo,type XYZ} from './GardenMesh';
import {anchors} from './SkyCourtData';
import {canopy,grove} from './SkyCourtCloudscape';

const X=anchors[24][0];
const {cos,sin,hypot,PI}=Math;
function rod(g:Geo,a:XYZ,b:XYZ,w:number,c:number,end=w){
 let x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];
 const length=hypot(x,y,z);if(length<.0001)return;
 x/=length;y/=length;z/=length;
 const d=hypot(z,x),u=d>.00001?z/d:1,v=d>.00001?-x/d:0;
 const start=g.positions.length/3;
 for(let i=0;i<6;i++){
  const co=cos(i*tau/6),s=sin(i*tau/6);
  const dx=u*co+y*v*s,dy=(z*u-x*v)*s,dz=v*co-y*u*s;
  const k=.88+.17*dy-.1*dx+.08*dz;
  vertex(g,a[0]+dx*w,a[1]+dy*w,a[2]+dz*w,c,k*.88);
  vertex(g,b[0]+dx*end,b[1]+dy*end,b[2]+dz*end,c,k*1.15);
  const p=start+2*i,q=start+2*((i+1)%6);
  g.indices.push(p,q,p+1,q,q+1,p+1);
 }
}
function pennant(g:Geo,x:number,y:number,z:number,r:number,red:number){
 const j=vertex(g,x-r,y,z,red,1.13);
 vertex(g,x+r,y,z,red,.96);
 vertex(g,x+.4*r,y-.95*r,z+1.68*r,red,1.04);
 g.indices.push(j,j+1,j+2);
}
function wing(g:Geo){
 // A lower blue fold, a white outer wing and a narrow vermilion
 // leading edge keep the miniature legible over the daylight clouds.
 const p=(x:number,y:number,z:number,c:number)=>vertex(g,1.12*x,1.14*y,1.16*z,c);
 for(const s of [-1,1]){
  const j=p(.248,0,0,0xfff1bc);
  p(-.161,-.027,s*.009,0x386f9c);
  p(-.214,.056,s*.156,s===1?0xa2c5dc:0xfffcf3);
  p(-.227,.064,s*.19,0xb63431);
  p(.145,.012,s*.042,0xf86742);
  p(-.173,-.118,0,0x1b5377);
  p(-.17,.008,s*.038,0xbcdbeb);
  p(-.14,.008,s*.037,0xf19b4c);
  p(.213,.007,s*.012,0xf05643);
  g.indices.push(j,j+1,j+6,j+6,j+2,j,j+2,j+3,j+4,j+2,j+4,j,
   j+5,j+6,j,j+1,j+5,j,j+1,j+7,j+8,j+5,j+2,j+6);
 }
}
function platform(g:Geo,x:number,y:number,z:number,r:number){
 loft(g,x,y,z,[[-.42*r,0,0,0x727c95],[-.27*r,.5*r,.31*r,0x748ca1],[-.11*r,r,.68*r,0xbca58a],[-.055*r,r,.68*r,0xebc983],
  [0,.924*r,.64*r,0xffe7af],[.032*r,.888*r,.618*r,0x7dbe7a],[.055*r,0,0,0xcfe284]],16,.34);
}

function gate(g:Geo,light:Geo,shade:Geo,wheel:Geo){
 const z=26.794,y=.69;
 platform(g,X,y,z,.592);
 glow(shade,X,y+.041,z+.033,.463,.225,0x31434a,.56);
 // Two limbs anchored into the island hold a brass star dial. Tilt
 // towards the walkway, retaining a readable circle from the high lens.
 for(const side of [-1,1]){
  loft(g,X+.292*side,y,z,[[0,.093,.093,0x926149],[.057,.094,.094,0xffdc86],[.074,.061,.061,0x9eaa9e],
    [.318,.039,.044,0xfdf4d2],[.338,.066,.061,0xc18c49],[.38,.061,.061,0xffd46a],[.418,0,0,0xffecaa]],8);
  grove(g,X+.414*side,y+.037,z-.046,.272,27*side);
 }
 for(let i=0;i<5;i++){
  const q=i/4;
  loft(g,X+.048*sin(q*3),.361,z+.121+q*.218,[[.006,.103,.051,0x5b6865],[.373-.174*q,.126,.054,0xb97b49],[.4-.174*q,.132,.047,0xffe1a7],[.4-.174*q,0,0,0xffffee]],9);
 }
 loft(wheel,0,0,0,[[0,0,0,0x174457],[.004,.304,.304,0x163957],[.073,.341,.341,0x74502d],[.094,.327,.327,0xfbd376],
  [.099,.271,.271,0xffec95],[.075,.25,.25,0x24818f],[.069,0,0,0x255676]],30);
 for(let j=0;j<12;j++){
  const a=j*tau/12;
  const dot=j%3===0?.037:.018;
  bud(wheel,.298*cos(a),.109,.298*sin(a),dot,dot,dot,j%3===0?0x2699a1:0xfff9c6,6);
 }
 for(let j=0;j<8;j++){
  const a=tau*j/8,r=j%2?.134:.225;
  const p=vertex(wheel,0,.153,0,0xffcf4d);
  vertex(wheel,r*cos(a),.096,r*sin(a),0xffeea2);
  for(const s of [-1,1])vertex(wheel,.076*cos(a+.602*s),.085,.076*sin(a+.602*s),s<0?0xbd7040:0xffe783);
  wheel.indices.push(p,p+1,p+2,p,p+3,p+1)
 }
 bud(wheel,0,.16,0,.043,.036,.043,0xffeb9b);
 glow(light,X,1.187,z+.049,.46,.328,0xf8ab43,.29,-.27);
}
function orchard(g:Geo,shade:Geo,petals:Geo){
 const rand=roll(1204),z=26.922,y=.634;
 platform(g,X,y,z,.67);
 glow(shade,X+.043,y+.044,z+.048,.48,.252,0x345861,.52);
 // Keep the pink crown behind the fork and leave the sunward limb exposed.
 const a:XYZ=[X+.036,y+.035,z+.216],b:XYZ=[X-.083,y+.31,z+.048],c:XYZ=[X-.071,y+.588,z-.174];
 rod(g,a,b,.076,0x6a4235,.052);rod(g,b,c,.054,0x985539,.039);
 for(let j=0;j<10;j++){
  const angle=j*2.4,r=j<7?.316:.132;
  const x=X-.056+r*cos(angle)*1.06,h=y+.517+.16*rand()+(j<7?0:.178),v=z-.198+r*sin(angle)*.67;
  const joint:XYZ=[X+(x-X)*.61,h-.17,v+.065];
  rod(g,j<7?b:c,joint,.035,0x784330,.024);
  rod(g,joint,[x,h,v],.026,0x854537,.01);
  const size=.8+.28*rand();
  canopy(g,x,h,v,.206*size,.165*size,.198*size,j<7?0x923c67:0xd36581,j<7?0xff91af:0xffd7ae,j+35);
  for(let k=0;k<5;k++){
   const u=tau*k/5,dx=.135*cos(u)*size,dz=.142*sin(u)*size;
   canopy(g,x+dx,h+.087+rand()*.041,v+dz,.073,.073,.065,0xd3567a,k%2?0xffe7bb:0xffacce,j*5+k);
   bud(g,x+dx,h+.167,v+dz,.019,.012,.018,k%2?0xfff6db:0xffcfcc,5)
  }
 }
 for(const k of [-1,1]){
  grove(g,X+.426*k,y+.039,z+.056,.269,k+5);
  const sprout:XYZ=[X+.243*k,y+.495,z+.12];
  rod(g,b,sprout,.025,0x825433,.011);
  for(let j=0;j<4;j++)bud(g,sprout[0]+.076*k*cos(j*2.4),sprout[1]+.032*j,sprout[2]+.051*sin(j*2.4),.058,.053,.048,j%2?0xd5426c:0xffbaaa,6);
 }
 for(let j=0;j<13;j++){
  const u=j*2.398;
  bud(petals,.604*cos(u),.138*rand(),.297*sin(u),.024,.012,.037,j%2?0xffddd0:0xf87099,5);
 }
}
function basket(g:Geo){
 const rows=[
  [.207,.119],[.299,.154],[.391,.243],[.479,.311],[.532,.339],
  [.553,.345],[.611,.35],[.643,.349],[.726,.326],[.803,.284],
  [.877,.206],[.915,.125],[.936,.053],[.936,0]
 ];
 const n=48;
 for(let j=0;j<rows.length;j++){
  const [h,r]=rows[j];
  for(let i=0;i<=n;i++){
   const a=tau*i/n,u=sin(a*6);
   const crest=1-.052*u*u;
   const w=r*crest,c=j>=5&&j<=6?0x354185:j===4||j===7||j===1?0xffd487:j===12?0xffdb77:i%8<4?0xf25937:0xff992d;
   const p=vertex(g,w*cos(a)+.085*h,h+(j===5?.016*u:0),w*sin(a),c,.746-.185*cos(a)+.31*h-.087*u*u);
   if(i&&j)g.indices.push(p-n-2,p-n-1,p,p,p-1,p-n-2);
  }
 }
 loft(g,0,0,0,[[0,.068,.068,0x623830],[.09,.094,.094,0xcd8836],[.103,.103,.103,0xffcb5d],[.108,.074,.074,0x986743],[.091,0,0,0x613435]],10);
 for(let j=0;j<6;j++){
  const a=tau*j/6;
  rod(g,[.08*cos(a),.104,.08*sin(a)],[.112*cos(a)+.021,.231,.112*sin(a)],.008,0x784939)
 }
 loft(g,.079,.935,0,[[0,.055,.055,0x78514b],[.028,.037,.037,0xffda62],[.031,0,0,0xffeed4]],12);
}
export function courtLandmark(index:number,g:Geo,light:Geo,shade:Geo){
 const moving=mesh();
 if(index===10)gate(g,light,shade,moving);
 else if(index===11)orchard(g,shade,moving);
 else if(index===12){
  platform(g,X,.469,27.075,.419);
  glow(shade,X+.017,.5,27.103,.305,.18,0x4b575d,.49);
  for(let j=0;j<3;j++){
   const x=X-.179+.19*j;
   rod(g,[x,.49,27.186],[x,.696,27.186],.011,0x875432);
   pennant(g,x+.031,.662,27.194,.05,j===1?0xffaa32:0xe05843)
  }
  basket(moving)
 }else wing(moving);
 return moving;
}
export function motionOnCourt(index:number,t:number,sweep:number,node:{setPosition:(x:number,y:number,z:number)=>void;setRotationFromEuler:(x:number,y:number,z:number)=>void}){
 // Keep each pivot local to the mesh. The native court's deck carries the
 // camera as well. Drifting by screen coordinates would break the parallax.
 if(index===10){
  node.setPosition(X,1.014,26.794);
  node.setRotationFromEuler(21,7*sin(t*.93)+sweep*45,-2);
 }else if(index===11){
  node.setPosition(X+.129*sin(.82*t),1.45+.113*sin(1.24*t),26.83+.068*sin(.83*t));
  node.setRotationFromEuler(0,13*t+35*sweep,9*sin(t));
 }else if(index===12){
  node.setPosition(X-.062+.087*sin(.7*t),.786+.089*sin(.92*t)+.102*sin(PI*sweep)**2,27.139+.042*sin(.91*t));
  node.setRotationFromEuler(-46+2.5*sin(.77*t),6*sin(.326*t),4.6*sin(t*.88));
 }else{
  const a=.68*t+1.2*sweep+.123;
  node.setPosition(X+1.693*sin(a),1.33+.146*sin(2*a),27.022+.259*cos(a));
  node.setRotationFromEuler(22*cos(a),Math.atan2(.259*sin(a),1.693*cos(a))*180/PI,8*sin(2*a));
 }
}
