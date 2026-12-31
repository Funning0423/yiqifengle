import {glow,loft,mesh,ramp,tau,vertex,type Geo} from './GardenMesh';
import {anchors} from './SkyCourtData';

const X=anchors[24][0],{cos,sin,abs,sqrt,max,PI}=Math;
const sat=(x:number)=>Math.min(1,max(0,x));
function mix(a:number,b:number,q:number){
 const t=sat(q),s=1-t;
 return Math.round((a>>16)*s+(b>>16)*t)*65536+
  Math.round((a>>8&255)*s+(b>>8&255)*t)*256+Math.round((a&255)*s+(b&255)*t);
}
function join(g:Geo,k:number,n:number){
 g.indices.push(k,k-1,k-n-1,k-1,k-n-2,k-n-1);
}

/** The horizon recedes BELOW the eastern basalt shelf. At the old pitch the
 * high point of the backdrop cut a straight line across that garden. */
export function courtSky(){
 const g=mesh(),n=22,m=20;
 const sky=[0x2c80bd,0x5bbddd,0xb4dde3,0xffdeab,0xf2dce0,0x9bbbd9];
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  const u=i/n,v=j/m,x=(2*u-1)*3.14;
  const z=23.75+3.75*v+.028*x*x*(1-v);
  const y=.104+1.93*Math.pow(1-v,2.59);
  const f=5*v,slot=Math.min(4,Math.floor(f));
  const c=mix(sky[slot],sky[slot+1],ramp(f-slot));
  const glow=ramp(1-abs((x+1.09)/2.4))*ramp(1-abs((v-.48)/.31));
  const k=vertex(g,X+x,y,z,mix(c,0xffe9c5,.39*glow));
  if(i&&j)join(g,k,n);
 }
 return g;
}

// The sections of a cumulus are a soft union of broad, off-axis lobes.
// Adjacent lobes share one skin. The underside curves back under the cloud
// and the rim remains soft even when the camera sees its leading edge.
function vapor(g:Geo,x:number,y:number,z:number,w:number,h:number,d:number,tilt:number,seed:number,depth:number){
 const n=w>1.13?34:28,m=12;
 const banks=[
  [-.66,.34,.64+.12*sin(seed)],
  [-.31+.087*cos(seed),.39,.81+.17*cos(seed)],
  [.012+.096*sin(seed),.452,1.03+.102*sin(1.35*seed)],
  [.414+.058*cos(2*seed),.344,.826+.163*sin(seed+.69)],
  [.708,.292,.598+.148*cos(seed+.4)]
 ];
 const shadow=mix(0x7586b6,0x8badcf,depth),half=mix(0xb6bcdd,0xaecce3,depth);
 const sun=mix(0xffefd8,0xffe4cd,depth*.64);
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  const a=tau*j/m,V=sin(a),U=cos(a),t=.73*(2*i/n-1)-.27*cos(PI*i/n);
  let section=-2;
  for(const [origin,r,weight] of banks){
   const q=(t-origin)/r,b=weight*weight*(1-q*q);
   const f=max(0,.255-abs(section-b));
   section=max(section,b)+f*f/1.02;
  }
  const radius=i===0||i===n?0:sqrt(max(.0001,section));
  const bend=.214*sin(3.6*t+seed)+.144*sin(5.8*t+seed*.7);
  const lip=radius*(1+.067*sin(3*a+seed+4*t)+.051*cos(5*a-2*t));
  const px=x+t*w+.042*lip*w*(V-.29*U);
  const py=y+h*(lip*V+.106*sin(5.7*t+seed)+.162*radius);
  const pz=z+tilt*t+d*(lip*U+bend);
  const direct=sat(.34+.55*V-.295*U-.142*t+.07*sin(7*t+seed+2*U));
  const tint=mix(shadow,half,ramp(direct*1.29+.152));
  const bright=mix(tint,sun,ramp((direct-.427)/.62));
  const k=vertex(g,X+px,py,pz,bright,.922+.073*radius+.047*depth);
  if(i&&j)join(g,k,n);
 }
}

/** Leave two different openings in the moving banks. The bridge arrives
 * through the left one and the last steps vanish into the lower one. */
export function courtVapour(still:Geo,moving:Geo){
 vapor(still,-2.16,.823,25.75,1.21,.294,.427,.11,.42,.93);
 vapor(still,-.99,.623,26.066,1.26,.291,.369,.221,2.76,.81);
 vapor(still,.856,.314,25.897,1.151,.202,.37,-.155,4.11,.81);
 vapor(still,2.549,.754,25.45,1.016,.246,.311,-.192,3.286,.86);
 vapor(still,-2.016,.223,26.825,1.159,.427,.511,.163,5.217,.48);
 vapor(still,-.038,.212,26.721,1.216,.348,.48,-.202,1.79,.47);
 vapor(still,1.963,.216,26.893,1.427,.357,.503,.136,6.2,.56);
 vapor(moving,-1.969,.153,27.086,.91,.279,.365,.117,2.815,.29);
 vapor(moving,.519,.142,27.155,.862,.263,.344,.057,5.53,.32);
 vapor(moving,2.231,.196,27.063,.817,.317,.437,-.227,1.24,.24);
 vapor(still,-2.118,.197,32.41,1.407,.461,.588,-.164,3.35,.56);
 vapor(still,-.49,.17,32.768,1.176,.383,.536,.184,1.34,.5);
 vapor(still,.868,.205,32.637,1.178,.348,.573,-.138,4.86,.44);
 vapor(still,2.183,.217,32.501,1.061,.447,.52,.274,6.25,.54);
 vapor(moving,-1.067,.23,33.364,1.687,.517,.511,-.151,.954,.39);
 vapor(moving,1.62,.166,33.315,1.385,.42,.658,.251,3.636,.34);
 vapor(moving,-.893,.132,32.156,.943,.264,.296,.191,2.035,.38);
 vapor(moving,1.425,.15,32.009,.864,.258,.282,-.114,.86,.29);
}

/** Low spreading boughs, with the undersides lit by the blue cloud sea. */
export function canopy(g:Geo,x:number,y:number,z:number,w:number,h:number,d:number,ink:number,sun:number,s:number){
 const small=max(w,d)<.115,n=small?7:8,m=small?4:5;
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  const a=i*tau/n+s,b=(j/m-.5)*PI,C=cos(a),S=sin(a);
  const r=cos(b)*(1+.103*sin(3*a+s)+.059*cos(5*a-s));
  const v=sin(b),p=sat(.436+.42*v-.193*C*r-.138*S*r+.095*cos(3*a)*r);
  const c=mix(ink,sun,ramp(p));
  const k=vertex(g,x+w*(C*r-.119*v),y+h*(v+.094*r*sin(4*a)),z+d*S*r,c,.94+.066*p);
  if(i&&j)join(g,k,n);
 }
}

export function grove(g:Geo,x:number,y:number,z:number,h:number,s:number){
 const w=.069*h,q=.082*cos(s)*h;
 loft(g,x,y,z,[[-.058*h,w,w,0x715540],[.438*h,.786*w,.714*w,0x966841,1,q,0],
  [.709*h,.389*w,.37*w,0x946c4e,1,q*1.84,.066*h]],6);
 for(let j=0;j<4;j++){
  const a=s+2.434*j,r=(j===3?.051:.262)*h,cx=x+q+r*cos(a),cz=z+r*sin(a);
  const tone=[0x429582,0x8eb66b,0x67b694,0xbfd872][j];
  canopy(g,cx,y+(.526+.103*j)*h,cz,(.309+.043*cos(a))*h,.255*h,.278*h,0x216865,tone,a);
 }
}

// Broken ledges, basalt footings and grass overlap at the foot of the tower.
// The bridge's last tread runs onto the flat sill, clear of both trees.
function terrace(g:Geo,x:number,y:number,z:number,size:number,s:number){
 const n=24;
 const profile=[
  [-.557,.123,0x606c98],[-.417,.438,0x736d94],[-.266,.741,0x797fa1],
  [-.223,.817,0xaaa2a5],[-.179,.798,0x8a8a96],[-.094,.976,0xb39d8e],
  [-.046,1,0xe0b380],[.002,.991,0xffdf9e],[.019,.948,0x539570],[.054,.85,0x8bbf73],
  [.054,.537,0x8ac48a],[.054,0,0xc8d77c]
 ];
 for(let j=0;j<profile.length;j++)for(let i=0;i<=n;i++){
  const [py,r,c]=profile[j],a=tau*i/n,C=cos(a),S=sin(a);
  const fold=.061*sin(3*a+s)+.034*cos(7*a)+.043*cos(4*a-s);
  const d=r*(1+fold),base=max(0,-py);
  const l=.939-.175*C*r+.074*S*r+.068*sin(5*a+s)*r;
  const k=vertex(g,x+size*(.541*d*C+.203*base),y+size*(py+max(0,.068-py)*fold*1.08),
    z+size*(.364*d*S+.131*base),c,l);
  if(i&&j)join(g,k,n);
 }
}

function tower(g:Geo,lamps:Geo,shade:Geo,x:number,y:number,z:number,s:number){
 const stone=(rows:number[][],n=14)=>{
  loft(g,x,y,z,rows.map(([h,w,c])=>[h*s,w*s,w*s,c]),n,.27);
 };
 glow(shade,x+.032*s,y+.007*s,z+.043*s,.236*s,.143*s,0x3f5647,.69);
 stone([[0,.181,0xb88a5b],[.036,.179,0xe5b672],[.043,.153,0xffecb4],[.131,.142,0xe5ab70],
  [.156,.129,0xffdc9c],[.411,.116,0xffecc4],[.423,.145,0xc19969],[.449,.163,0xffda8b],
  [.482,.141,0x84624d],[.494,.104,0xd69043],[.645,.104,0xffe887],[.664,.172,0x324f67]],16);
 // Tall recessed doors with round arches, aligned to the masonry.
 for(let k=0;k<5;k++){
  const a=PI*.5+k*tau/5;
  const face=(off:number,h:number)=>{
   const r=(.134-.038*(h-.16))*s;
   return vertex(g,x+r*cos(a+off),y+h*s,z+r*sin(a+off),h>.267?0xffc161:0x326578);
  };
  const m=face(-.213,.157);face(.213,.157);face(.213,.292);face(-.213,.292);
  g.indices.push(m,m+1,m+2,m,m+2,m+3);
  for(let i=0;i<5;i++){
   const f=PI*i/5,b=f+PI/5;
   const u=face(.213*cos(f),.292+.049*sin(f));
   face(0,.292);face(.213*cos(b),.292+.049*sin(b));
   g.indices.push(u,u+1,u+2);
  }
 }
 for(let j=0;j<8;j++){
  const a=tau*j/8;
  loft(g,x+.118*s*cos(a),y+.469*s,z+.118*s*sin(a),
   [[0,.012*s,.012*s,0x7b624d],[.043*s,.014*s,.014*s,0xffd58b],[.19*s,.009*s,.009*s,0x755a4b]],5);
 }
 // Copper ribs break up the patina, their light falling on the eaves.
 const rows=[[.651,.184],[.679,.18],[.692,.169],[.721,.146],[.794,.117],[.838,.067],[.871,.026]];
 for(let j=0;j<rows.length;j++)for(let i=0;i<=36;i++){
  const [h,r]=rows[j],a=tau*i/36;
  const c=j===0?0x835749:j===1?0xf4bd60:mix(0x165873,0x69cfc4,.29+.26*j/6-.27*cos(a)+.128*sin(a*6));
  const k=vertex(g,x+r*s*cos(a),y+h*s,z+r*s*sin(a),c,i%6?1:.78);
  if(i&&j)join(g,k,36);
 }
 stone([[.846,.039,0xd69248],[.879,.036,0xffde7d],[.913,.013,0xffbc66],[1.091,.01,0xfaca72],[1.111,0,0xffe6a6]],8);
 const f=vertex(g,x,y+1.089*s,z,0xffd37c);
 vertex(g,x,y+.958*s,z,0xd76343);
 vertex(g,x+.133*s,y+.941*s,z-.067*s,0xff8250);
 vertex(g,x+.133*s,y+1.057*s,z-.067*s,0xffc14b);
 vertex(g,x+.28*s,y+.973*s,z-.107*s,0xe86343);
 g.indices.push(f,f+1,f+2,f,f+2,f+3,f+2,f+3,f+4);
 glow(lamps,x,y+.586*s,z+.102*s,.221*s,.136*s,0xffbc4b,.61,-.93);
 glow(lamps,x,y+.578*s,z+.111*s,.139*s,.084*s,0xffe7a2,.54,-.93);
}

export function observatories(g:Geo,lamps:Geo,shade:Geo){
 const gardens=[
  [-1.27,.775,26.877,1.056],
  [1.218,.653,26.21,1.31],
  [1.789,1.056,26.44,.65]
 ];
 for(const [px,y,z,s] of gardens){
  const x=X+px;
  terrace(g,x,y,z,s,px*3.67);
  const trees=px>1.62?[[-.207,-.078,.241],[.309,-.061,.214]]:[
   [-.343,.013,.22],[-.261,.051,.339],[-.161,-.054,.207],[.306,-.114,.221]];
  for(const [a,b,h] of trees){
   const xx=x+a*s,zz=z+b*s;
   grove(g,xx,y+.044*s,zz,h*s,xx*12+zz);
   glow(shade,xx+.03*s,y+.061*s,zz+.036*s,.124*s,.071*s,0x286552,.42);
  }
  if(px<0||px>1.62)tower(g,lamps,shade,x+.115*s,y+.054*s,z,s);
  else{
   // A lower, open rotunda echoes the city gate above the plaza.
   loft(g,x,y+.048*s,z,[[0,.213,.213,0xad906a],[.062,.185,.185,0xf8d89e],[.069,0,0,0xffe9bd]],12);
   for(let i=0;i<6;i++){
    const a=i*tau/6;
    loft(g,x+.138*cos(a),y+.119,z+.138*sin(a),
     [[0,.028,.028,0x997657],[.041,.026,.026,0xf7e1af],[.23,.017,.017,0xffefce],[.248,.031,.031,0xffcf74]],7);
   }
   loft(g,x,y+.359,z,[[0,.227,.227,0x98563e],[.027,.231,.231,0xe79c51],
    [.064,.193,.193,0xcb7346],[.153,.134,.133,0xd6844f],[.189,.048,.048,0xffc378],[.242,0,0,0xf8db83]],14);
   glow(shade,x+.052,y+.073,z+.072,.24,.12,0x325d53,.58);
  }
 }
 // A stepped approach ties the raised eastern beacon into the lower garden.
 for(let j=0;j<8;j++){
  const u=j/7,x=X+1.323+.393*u,z=26.422+.127*sin(u*2.094),h=.732+.363*u;
  loft(g,x,.564,z,[[0,.056,.087,0x937e74],[h-.621,.078,.088,0xd4a266],
   [h-.58,.089,.102,0xffdfad],[h-.564,0,0,0xfbe2b0]],9,.14);
 }
}
