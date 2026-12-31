/** Near-field botanical details for the path from the dial to the basket.
 * One static group in the animated deck's own frame. Only the selected
 * quads are omitted from SkyVerge's private, reversible index stream. */
import {mesh,roll,tau,vertex,type Geo} from './GardenMesh';

const {cos,sin,abs,hypot}=Math;
type Field=(x:number,z:number)=>number;
type Rand=()=>number;
const pink=0xf78fa6,cream=0xfff4d4,sky=0x94bffa,violet=0xb494eb;

// An actual triangular stalk, so the plants keep their colour at grazing angles.
function stalk(g:Geo,x:number,y:number,z:number,X:number,Y:number,Z:number,r:number,c:number){
 const k=g.positions.length/3;
 for(let i=0;i<3;i++){
  const a=tau*i/3,dx=r*cos(a),dz=r*sin(a);
  vertex(g,x+dx,y,z+dz,c,.72-i*.024);
  vertex(g,X+dx*.71,Y,Z+dz*.71,c,.86+i*.103);
  const b=k+i*2,n=k+(i+1)%3*2;
  g.indices.push(b,n,b+1,b+1,n,n+1);
 }
}

// Two bevels at the shoulder and a curved central vein. Negative rise
// folds the pillowy leaves of a trailing shoot back down over the stone.
function leaf(g:Geo,x:number,y:number,z:number,a:number,reach:number,rise:number,w:number,c:number,light:number){
 const u=cos(a),v=sin(a),arch=w*(rise>0?1.04:.79);
 const point=(n:number,side:number,bend:number,value:number)=>{
  const t=reach*n,b=w*side;
  return vertex(g,x+u*t-v*b,y+n*rise+arch*bend,z+v*t+u*b,c,value*light);
 };
 const k=point(0,0,0,.61);
 point(.39,-.91,.48,.79);point(.46,.08,1.09,1.08);point(.33,.90,.51,.88);
 point(.75,-.68,.44,.95);point(.79,.17,.79,1.15);point(.78,.71,.36,.99);
 point(1,.16,.13,1.1);
 g.indices.push(k,k+1,k+2, k,k+2,k+3, k+1,k+4,k+2,k+2,k+4,k+5,
  k+2,k+5,k+3, k+3,k+5,k+6, k+4,k+7,k+5, k+5,k+7,k+6);
}

// Five spoon-shaped, softly joined petals. The seeds rise from the
// centre of the cup. A shaded calyx closes its underside to the stalk.
function flower(g:Geo,x:number,y:number,z:number,r:number,c:number,a:number,pitch:number){
 const u=cos(a),v=sin(a),p=cos(pitch),q=sin(pitch);
 const point=(t:number,d:number,h:number,colour:number,light:number)=>{
  const b=cos(t)*r*d,w=sin(t)*r*d,l=w*p+h*r*q;
  return vertex(g,x+u*b-v*l,y+h*r*p-w*q,z+u*l+v*b,colour,light);
 };
 const base=vertex(g,x,y-r*.27,z,0x9e8053),core=point(0,0,.24,0xffe97f,1);
 for(let i=0;i<5;i++){
  const a=tau*i/5,vary=.94-.07*cos(a)+.05*sin(a);
  const j=point(a,.31,.076,0xf2a331,1);
  point(a,.59,.15,c,.88*vary);
  point(a+.401,.985,.38,c,1.09*vary);
  point(a+.841,.978,.32,c,1.14*vary);
  const n=core+1+(i+1)%5*4;
  g.indices.push(core,j,n, j,j+1,j+2, j,j+2,n, n,j+2,j+3,n,j+3,n+1,
    base,j+2,j+1, base,j+3,j+2, base,n+1,j+3);
 }
}

function bouquet(g:Geo,x:number,y:number,z:number,h:number,tile:number,rand:Rand,near:boolean){
 const grass=tile<3||tile===13,lupin=tile===8||tile===9,blue=tile===12;
 const a=tau*rand(),n=grass?(near?6:5):near?5:3;
 // Skew each spray in its own little pocket of wind.
 for(let j=0;j<n;j++){
  const b=a+2.40*j,t=h*(.43+rand()*.26),c=tile===2?0xdac26d:
   (j%3===0?0x5f9c69:j%3===1?0x8abb55:0xabca64);
  leaf(g,x,y,z,b,t*(.52+rand()*.77),t*(grass?1.32:.83),t*(.14+rand()*.098),c,.9+rand()*.11);
 }
 if(grass&&tile!==13&&tile!==2)return;
 const heads=grass?2:blue?4:near?3:2;
 for(let j=0;j<heads;j++){
  const b=a+2.39*j,t=h*(.99-j*.135+.12*rand()),d=h*(.21+.19*rand());
  const X=x+cos(b)*d,Y=y+t,Z=z+sin(b)*d,r=h*(.128+.031*rand())*(grass?.48:blue?.93:1);
  const c=tile===4?pink:tile===5?0xffcd56:tile===7||blue?sky:tile===8?violet:tile===9?0xf68a77:
   tile===10?[cream,pink,0xffdda1][j%3]:tile===2?0xffd579:cream;
  stalk(g,x,y,z,X,Y,Z,h*.021,0x83a850);
  if(!grass&&near)leaf(g,(X+x)*.5,(Y+y)*.5,(Z+z)*.5,b+.98,h*.23,h*.136,h*.065,0x9cc661,.98);
  const tilt=.43+rand()*.51;
  flower(g,X,Y,Z,r,c,b,tilt);
  if(lupin&&j===0){
   // Lower rosette intersects the stem, never a loose floating flower.
   flower(g,x+(X-x)*.82,y+t*.82,z+(Z-z)*.82,r*.93,c,b+2,.91);
  }
 }
}

// The first centimetres are embedded in the measured cornice. Keep
// individual shoots separate, and let the sun warm their outside edges.
function willow(g:Geo,x:number,y:number,z:number,angle:number,spread:number,drop:number,count:number,rand:Rand){
 const u=cos(angle),v=sin(angle);
 for(let j=0;j<count;j++){
  const side=(j-(count-1)*.5)*spread,b=angle+(rand()-.5)*.29;
  const baseX=x-v*side,baseZ=z+u*side;
  const n=5+Math.floor(3*rand()),length=drop*(.57+.43*rand());
  let X=baseX-u*.133,Y=y+.043,Z=baseZ-v*.133;
  for(let i=0;i<=n;i++){
   const t=i/n,rock=.064*sin(4*t+j),rim=.074+.083*sin(t*3.3);
   const px=baseX+u*rim-v*rock,py=y-length*t,pz=baseZ+v*rim+u*rock;
   stalk(g,X,Y,Z,px,py,pz,.015-.008*t,0x6f9251);
   for(let k=0;k<2;k++){
    const s=1-.57*t+.08*rand(),a=b+(k?-1:1)*(.91+.54*rand());
    const c=(i+j+k)%4===0?0xa8cb69:k?0x64ad71:0x86b858;
    leaf(g,px,py,pz,a,s*(.148+.101*rand()),-s*(.141+.12*rand()),s*.105,c,1-.096*t);
   }
   X=px;Y=py;Z=pz;
  }
 }
}

export class SkyBlooms{
 readonly group=mesh();
 private lastX=Infinity;
 private lastZ=Infinity;
 private lastTile=-1;
 private readonly uv:Float32Array;
 private readonly height:Field;
 private readonly distance:Field;
 private readonly feet:number[]=[];
 constructor(uv:Float32Array,height:Field,distance:Field){
  this.uv=uv;this.height=height;this.distance=distance;
 }

 private ivy(x:number,z:number,top:number,rand:Rand){
  // Restrict the treatment to the actual sight lines. Match geometry,
  // not face ordinals, so an exporter can sort the UV islands anew.
  const here=(a:number,b:number,y:number)=>abs(x-a)<.03&&abs(z-b)<.03&&abs(top-y)<.03;
  if(here(5.10,7,4.838)||here(-5.10,19,4.838)){
   const a=x>0?2.86:-.26,r=.652;
   willow(this.group,Math.sign(x)*5.6+r*cos(a),4.947,Math.round(z)+r*sin(a),a,.18,1.18,3,rand);
  }else if(here(-8.814,22.607,5.301)){
   willow(this.group,-8.218,5.427,22.785,.295,.19,.96,3,rand);
  }else if(here(7.13,-8.013,4.581)){
   // The wall between (6.059,-7.746) and (8.113,-8.624).
   willow(this.group,7.13,4.461,-8.204,1.167,.294,1.43,5,rand);
  }else if(here(-11.099,-33.102,3.326)){
   // The hanging card stopped 66 cm short of its circular stone canopy.
   // Start inside the 4.001 m soffit and leave headroom to the basket.
   willow(this.group,-11.79,3.99,-33.52,-1.62,.21,.81,4,rand);
  }else return false;
  return true;
 }

 // The old underskirt projected above its own turf when looking back
 // from the basket. These five quads have their upper edge at -0.212.
 // Anchor short shoots inside the measured deck lip, including the
 // inset of the neighbouring floor seal at the two eastern positions.
 private lip(x:number,z:number,tile:number,rand:Rand){
  const edge=[
   [-12.073,-41.707,15,-12.32,-40.82,-1.86],
   [-13.242,-41.400,11,-13.21,-40.46,-1.88],
   [-16.106,-40.534,15,-16.08,-40.20,-1.95],
   [-17.707,-39.959,11,-17.56,-39.67,-1.99],
   [-19.204,-39.371,15,-19.22,-39.02,-2.02],
  ];
  for(const [cx,cz,key,X,Z,a] of edge){
   if(key!==tile||abs(x-cx)>.014||abs(z-cz)>.014)continue;
   willow(this.group,X,-.205,Z,a,.214,.69+.305*rand(),3,rand);
   return true;
  }
  return false;
 }

 // Append soft ground contacts only after the private mesh is active.
 addShadows(g:Geo){
  const p=this.feet;
  if(g.positions.length/3+p.length/4*9>65535)return;
  for(let j=0;j<p.length;j+=4)this.shadow(g,p[j],p[j+1],p[j+2],p[j+3]);
 }
 private shadow(g:Geo,x:number,y:number,z:number,h:number){
  const c=vertex(g,x,y+.008,z,0x285c50,1,.337);
  for(let i=0;i<8;i++){
   const a=tau*i/8,X=x+(.71*cos(a)+.08)*h,Z=z+(.54*sin(a)-.02)*h,H=this.height(X,Z);
   vertex(g,X,(Number.isFinite(H)?H:y)+.007,Z,0x285c50,1,0);
   g.indices.push(c,c+1+i,c+1+((i+1)%8));
  }
 }

 replace(four:Set<number>,x0:number,x1:number,y0:number,y1:number,z0:number,z1:number){
  const x=(x0+x1)*.5,z=(z0+z1)*.5;
  if(y0>5.4||y1>5.5||this.group.positions.length>30000*3)return false;
  const vine=y1>1.86,edge=abs(y1+.212)<.009&&y0< -2.6&&x< -10&&x> -21&&z< -38;
  const basket=x< -16.7&&x> -18.2&&z< -35.45&&z> -36.9;
  if(!vine&&!edge&&(y1<-.06||y0>.45||y0<-.46||x< -15&&!basket||x>12||z< -40||z>41))return false;
  let u=0,v=0;
  // SkyVerge stores POSITION offsets rather than vertex numbers.
  for(const offset of four){const j=offset/3*2;u+=this.uv[j];v+=this.uv[j+1];}
  if(!(abs((u%1)-.5)<.024&&abs((v%1)-.5)<.024))return false;
  const tile=Math.floor(u)+4*Math.floor(v);
  const seed=Math.imul(Math.round(x*991),172973)^Math.imul(Math.round(z*937),5279);
  if(edge)return this.lip(x,z,tile,roll(seed));
  if(vine)return tile===11&&this.ivy(x,z,y1,roll(seed));
  if(tile===3||tile===11||tile>13)return false;
  const d=this.distance(x,z);
  // These beds are beyond the footpath radius, but lie on the return
  // camera's sight lines. Keep the distant meadows and the tall canopy.
  const garden=(x>6.42&&x<11.98&&z> -6.56&&z<1.78)||
   (x>2.9&&x<3.23&&z>6.05&&z<6.58)||(x>9&&x<11.07&&z>10.9&&z<14.6);
  const root=(z> -11.65&&z< -10.09&&((x>6.5&&x<6.95)||(x>-.65&&x<-.39)))||
   (z> -34.42&&z< -32.71&&x>-.41&&x<6.6);
  const seam=x> -5.11&&x< -4.93&&z< -33.84&&z> -34.4;
  if(d>3.18&&!basket&&!garden&&!root)return false;
  // Two landfall cards had their roots between the walk and the
  // stone at (5.04,36.28). Move them together onto the east lawn.
  const pier=z>36.2&&z<36.4&&x>4.8&&x<5.12;
  // Two grass cards sat across the border of the seal. Seat both on
  // the west lawn, a little apart, outside the walkable shoulder.
  const X=pier?x+.61:seam?x-.52:x,Z=pier?z+(x<5?.19:-.12):z;
  const y=this.height(X,Z);
  if(!Number.isFinite(y)||abs(y-y0)>.19||hypot(x,z-30)<6.88)return false;
  // A single rooted group takes the place of both crossed quads.
  if(this.lastTile===tile&&hypot(x-this.lastX,z-this.lastZ)<.046)return true;
  this.lastX=x;this.lastZ=z;this.lastTile=tile;
  const near=d<2.05||basket,drift=garden&&d>3.18;
  const h=Math.min(.52,Math.max(.23,(y1-y0)*.54))*(d<.76?.61:basket?.79:drift?.88:1);
  const petal=basket&&tile===13?6:drift&&tile===4&&(seed&3)!==0?10:tile;
  this.feet.push(X,y,Z,h);
  bouquet(this.group,X,y-.022,Z,h,petal,roll(seed),near);
  return true;
 }
}

