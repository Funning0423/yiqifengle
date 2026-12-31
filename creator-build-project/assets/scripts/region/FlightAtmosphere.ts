// World geometry for both legs of the hot-air-balloon journey.
// There is no camera-facing scenery. The far sky follows the existing
// world yaw at the flight file's coordinate rebase, not the look direction.
import {Color,EffectAsset,Material,Mesh,MeshRenderer,Node,gfx,isValid,utils} from 'cc';
type Shape={positions:number[];colors:number[];indices:number[]};
type Layer={node:Node;mesh:Mesh;mat:Material;ink:Color};
const rad=Math.PI/180,tau=2*Math.PI,sin=Math.sin,cos=Math.cos;
const sat=(v:number)=>v<0?0:v>1?1:v;
function ease(a:number,b:number,t:number){const q=sat((t-a)/(b-a));return q*q*(3-2*q);}
function shape():Shape{return {positions:[],colors:[],indices:[]};}
function point(g:Shape,x:number,y:number,z:number,c:number,a=1,k=1){
 const i=g.positions.length/3;
 g.positions.push(x,y,z);g.colors.push(sat((c>>16)*k/255),sat(((c>>8)&255)*k/255),sat((c&255)*k/255),a);
 return i;
}
function cell(g:Shape,n:number,w:number){g.indices.push(n,n-w,n-w-1,n,n-w-1,n-1);}
function randomizer(seed:number){return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);}
export function airlight(night:boolean){
 const g=shape(),n=47;
 // Elevation, daylight and moonlight, from nadir to zenith.
 const rows=[
  [-90,0x467ca9,0x273452],[-48,0x6cabc8,0x32486b],[-27,0x91cbd8,0x425775],
  [-14,0xabd7e4,0x536688],[-5,0xf8ead2,0x7f798c],[0,0xffebcc,0x83768a],
  [4,0xffe2bb,0x676689],[9,0xa6d8ea,0x40567d],[14,0x7cccea,0x344c77],
  [23,0x51b6dd,0x1c3766],[37,0x298cc4,0x11234b],[62,0x176eac,0x0d2042],[90,0x0e5793,0x0e1b34]
 ];
 for(let j=0;j<rows.length;j++)for(let i=0;i<=n;i++){
  const a=i/n*tau,e=rows[j][0],el=rad*(e+(.51*sin(2*a)+.36*cos(a*5))*(1-Math.abs(e)/90)),r=224;
  const b=.919+.082*cos(a-.35)*cos(el);
  const q=point(g,r*sin(a)*cos(el),r*sin(el),r*cos(a)*cos(el),rows[j][night?2:1],1,b);
  if(i&&j)cell(g,q,n+1);
 }
 return g;
}
// Broad hazy ridge lines with individually folded shoulders and summit snow.
// Each row sits at its own distance and height. A gentle fog band closes the base.
function ranges(){
 const g=shape();
 for(let row=0;row<3;row++){
  const n=492,s=row*1.721,r=193-19*row;
  const col=[0xbac9d6,0x789cb7,0x49879e][row];
  for(let i=0;i<=n;i++){
   const a=i/n*tau,u=a+s;
   const fold=.31*sin(5*u)+.27*cos(11*u)+.183*sin(17*u+.41)+.095*cos(29*u)+.066*sin(53*u+1.19);
   const peak=(.023-.047*row+.119*fold+.003*cos(57*a+row)+.002*cos(43*a))*r;
   const depth=r*(1+.045*sin(9*a+s)+.013*sin(26*a));
   for(let k=0;k<5;k++){
    const dr=[0,2,8,14,16][k],rr=depth-dr;
    const side=a+.0023*k*sin(19*a+s);
    const elevation=[peak,peak-1.98-.77*sin(21*a),peak-7.46,peak-18.46,peak-35][k];
    const c=k===0&&peak>3.5?0xffefd5:k===4?0xacd9df:col;
    const brightness=.95+(.094-.021*k)*cos(28*a+s)+.051*sin(11*a);
    const id=point(g,rr*sin(side),elevation,rr*cos(side),c,[.73,.91,.79,.48,0][k],brightness);
    if(i&&k)cell(g,id,5);
   }
  }
 }
 return g;
}
/** The sun and moon are actual luminous globes; the halo consists of
 * concentric shells with alpha falling continuously to zero. */
function luminary(){
 const g=shape(),r=184,az=4.4*rad,el=12.7*rad;
 const x=r*sin(az)*cos(el),y=r*sin(el),z=r*cos(az)*cos(el);
 for(let j=0;j<=12;j++)for(let i=0;i<=22;i++){
  const a=tau*i/22,b=Math.PI*(j/12-.5),q=3.245;
  const m=point(g,x+q*cos(a)*cos(b),y+q*sin(b),z+q*sin(a)*cos(b),0xfffffa,.989,.972+.028*sin(b));
  if(i&&j)cell(g,m,23);
 }
 for(let j=0;j<5;j++)for(let i=0;i<=36;i++){
  const a=tau*i/36,q=[3.17,5.21,8.4,21.41,40.37][j];
  const m=point(g,x+q*cos(a)*cos(az),y+q*sin(a)*cos(el),z-q*cos(a)*sin(az)-q*sin(a)*sin(el),0xffecb3,[.65,.39,.224,.086,0][j]);
  if(i&&j)cell(g,m,37);
 }
 return g;
}
/** Continuous rolling cloud banks with more than one ridge in depth.
 * No individual puff spans the centre of the view, and both edges of a
 * bank feather out before meeting a neighbour. */
// Rounded sunlit heads rise from the vapour at different radii. Each
// shoulder has a curved top, shaded face and a soft foot returning into
// the bank below it. Keep the folds at their own depth as the view turns.
// A sunward cap and its blue underside share a curved volume in the
// same moving air layer. The turbulent foot dissolves into the next bank.
function sunCap(g:Shape,a:number,R:number,top:number,w:number,h:number,seed:number,alpha:number){
 const n=16,ca=cos(a),sa=sin(a);
 for(let j=0;j<=5;j++)for(let i=0;i<=n;i++){
  const u=i/n*tau,r=[1,.938,.782,.627,.31,0][j];
  const d=r*cos(u),v=r*sin(u);
  const flex=1+.078*cos(u*5+seed)*r+.054*sin(u*3-.64-seed)*r+.028*sin(u*8+seed)*r;
  const x=w*(d+.103*v)*flex,y=top+h*(v*flex+.097*d-.186*d*d-.126*Math.abs(d));
  const z=R-w*.481*Math.sqrt(1-r*r);
  const light=sat(.387+.63*v+.26*d+.097*(1-r));
  const nl=ease(.096,.863,light);
  const c=point(g,z*sa+x*ca,y,z*ca-x*sa,0xffffff,alpha*(j===0?.027:1)*ease(-.869,-.246,v+.028));
  g.colors[4*c]=.469+.531*nl;
  g.colors[4*c+1]=.632+.354*nl;
  g.colors[4*c+2]=.783+.161*nl;
  if(i&&j)cell(g,c,n+1)
 }
}
function lightBanks(g:Shape,band:number,R:number){
 const roll=randomizer(7284+band*17);
 const n=band===3?15:18;
 for(let i=0;i<n;i++){
  const a=(i+.274*roll())*tau/n+band*2.29;
  const depth=R*(.876-.065*roll());
  const h=R*(.030+.047*roll()),w=h*(1.163+.326*roll());
  const y=R*(-.084-.103*band+.053*cos(4*a+band)+.065*(roll()-.55));
  const strength=.857-.058*band-.263*roll();
  sunCap(g,a,depth,y,w,h,a,strength);
  sunCap(g,a-w*.758/depth,depth*.977,y-.31*h,w*.834,h*.691,a+.54,strength);
  sunCap(g,a+w*.765/depth,depth*.945,y-.419*h,w*.791,h*.695,a-.46,strength*.884)
 }
}
function cumulus(g:Shape,band:number,R:number){
 const n=346,seed=2.61*band,near=band/3;
 const plume=(a:number,N:number,phase:number)=>{
  const t=a*N+phase;
  // Vary both the breadth of the lobes and the height of their valleys.
  const v=.5+.5*cos(t+.46*sin(12*a+seed)+.26*sin(21*a+phase));
  return Math.sqrt(.072+.928*v)
 };
 for(let i=0;i<=n;i++){
  const a=tau*i/n,b=a+seed;
  const drift=cos(3*b+.91)+.276*cos(11*b)+.471*sin(7*b-.6);
  const head=plume(a,19+band*2,seed),roll=plume(a,36+band*3,1.77+seed);
  const p=plume(a,57+band*4,seed+.665);
  const relief=.018+.072*head+.049*roll+.029*p;
  const tail=.037*cos(b*5-.4)+.022*sin(13*b)+.038*drift;
  const h=R*(-.183-.126*band-.022*near+tail+relief);
  const depth=R*(.971-.037*sin(7*b)-.021*drift);
  const light=.85+.083*cos(a-.52)+.029*sin(b*17)+.026*p;
  const veil=.256+.471*ease(-.57,.61,drift+sin(b*8)*.33+.31*cos(b*15));
  for(let j=0;j<9;j++){
   const t=j/8,f=(1-cos(Math.PI*t))*.5,arc=sin(Math.PI*t);
   const dr=R*(.076*arc+.057*f)*(.68+1.7*relief);
   const r=depth-dr;
   const y=h-f*R*(.124+relief*1.16);
   const side=a+.006*arc*cos(a*15+seed);
   const c=[0xfffdf2,0xfff7df,0xffeed3,0xfdf1e4,0xe3edf0,0xb1d2e3,0x8ab9d5,0x87bbd3,0x90bed2][j];
   const q=[.06,.69,.91,.94,.89,.788,.593,.244,0][j];
   const k=light+.07*(1-f)+(.043+.049*arc)*head-.018*near;
   const id=point(g,r*sin(side),y,r*cos(side),c,veil*q,k);
   if(i&&j)cell(g,id,9)
  }
 }
}
function windbank(band:number){
 const g=shape(),n=166,m=9,s=band*3.76;
 const R=[143,125,103,88][band];
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  const a=i/n*tau,u=a+s,v=j/m;
  const ruffle=.27*cos(9*u)+.161*sin(15*u)+.131*cos(26*u)+.126*sin(41*u)+.052*sin(59*u);
  const peak=.46+.31*cos(3*u)+.228*sin(6*u+1.09)+ruffle;
  const fold=sin(v*Math.PI);
  const radius=R*(1-.172*v-.053*fold-.023*sin(9*u)-.014*ruffle);
  const y=R*(-.096-.094*band+.121*peak-v*(.23+.02*band)+.045*fold+.014*sin(v*9+u*13)*fold);
  const c=[0xfff4d1,0xfff1d8,0xffebd1,0xf5f7f1,0xc8e2ee,0xaecee0,0x88b9cf,0x6facc5,0x72b0cd,0x98cadb][j];
  const k=1+.046*sin(13*u+v*4)+.062*cos(u*6)-.049*ruffle;
  const opacity=[0,.22,.535,.722,.741,.715,.645,.469,.251,0][j];
  const id=point(g,radius*sin(a),y,radius*cos(a),c,opacity,k);
  if(i&&j)cell(g,id,n+1);
 }
 cumulus(g,band,R);lightBanks(g,band,R);
 return g;
}
/** Takeoff-only stratus above sea level. It stops the water cutting a ruler-
 * straight line through the night horizon. Terrain still writes depth. */
function coastStratus(){
 const g=shape(),n=67;
 for(let j=0;j<9;j++)for(let i=0;i<=n;i++){
  const a=tau*i/n;
  const r=[2,12,22,38,52,65,85,124,172][j];
  const y=[-.1,0,.04,.21,.57,.96,1.73,3.8,6.93][j]*(1+.314*sin(7*a+.11*j)+.12*cos(14*a));
  const c=[0x578fa5,0x6696a5,0x759eac,0x85a9b2,0xa3bfd2,0xb2c2cf,0xa2bdd4,0xbac9d6,0xd3d7d0][j];
  const q=point(g,r*sin(a),y,r*cos(a),c,[0,0,.027,.213,.47,.73,.84,.69,0][j],1+.043*cos(8*a+2.3*j));
  if(i&&j)cell(g,q,n+1);
 }
 return g;
}
/** Mist curled around the actual animated city, below the visitor paths.
 * The nearest flight key is at local Z 43.8. Fog near +Z is capped at
 * y -14 so no part of the basket is inside the bank at touchdown. */
function foamingCrags(){
 const g=shape(),roll=randomizer(8019);
 // Keep the light vapour below the boat. Breaking the waist into
 // staggered puffs leaves sky between them when seen along a tangent.
 const n=74;
 for(let i=0;i<n;i++){
  const a=tau*(i+.313*roll())/n;
  const t=a+roll()*.468;
  const r=43.73+5.7*roll(),h=2.71+3.98*roll();
  const y=-20.91-h*.39-4.81*roll()+3.286*cos(7*a)+1.92*sin(3*a);
  sunCap(g,a,r,y,h*1.54,h,t,.68);
  sunCap(g,a-.055,r-.18*h,y-6.12,h*1.91,h*.782,t,.48)
 }
 return g;
}
function curtainFall(){
 const g=shape();
 // Cross-section of the imported cascade, at the east lip of the island.
 for(let k=0;k<5;k++)for(let j=0;j<=18;j++)for(let i=0;i<3;i++){
  const t=j/18,u=(k+.5)/5,d=(u-.5)*2;
  const x=37.92+6.47*t+.433*cos(k*5.62)+.21*cos(13*t+5*u);
  const z=3.91+(d+(i-1)*.201)*(1.834+4.27*t)+.166*sin(k*5+8*t);
  const k0=point(g,x,-.48-61.52*t,z,k%2?0xd2f9ee:0x98d5df,(i===1?.62:.03)*ease(0,.06,t)*(1-ease(.28,.716,t)));
  if(i&&j)cell(g,k0,3);
 }
 return g;
}
function starlight(){
 const g=shape(),roll=randomizer(80811);
 for(let i=0;i<128;i++){
  const a=(roll()-.5)*3.3,e=.042+.83*Math.pow(roll(),1.19),r=157;
  const x=r*sin(a)*cos(e),y=r*sin(e),z=r*cos(a)*cos(e);
  const c=i%5?0xc2ddff:0xffdaa8,b=i%13===0?.48:.105+.145*roll();
  const k=point(g,x,y,z,c,i%5?.78:1);
  for(let j=0;j<8;j++){
   const p=j*tau/8,t=j%2?.49:1,u=b*t*cos(p),v=b*t*sin(p);
   point(g,x+cos(a)*u-sin(a)*sin(e)*v,y+cos(e)*v,z-sin(a)*u-cos(a)*sin(e)*v,c,0);
   g.indices.push(k,k+1+j,k+1+(j+1)%8);
  }
 }
 return g;
}
function vapour(){
 // Soft wind filaments in the middle distance.
 const g=shape(),roll=randomizer(50255);
 for(let i=0;i<42;i++){
  const a=(roll()-.5)*3.4,e=(i%4===0?.04:-.10)-roll()*.22;
  const r=104+roll()*27,x=r*sin(a)*cos(e),y=r*sin(e),z=r*cos(a)*cos(e);
  const w=8+roll()*14,h=.89+roll()*2.53,c=i%3?0xffedca:0xd2f1f9;
  const k=point(g,x,y,z,c,.31+.31*roll());
  for(let j=0;j<12;j++){
   const f=j/12*tau,u=cos(f)*w,v=sin(f)*h*(.67+.51*roll());
   point(g,x+cos(a)*u,y+v-.2,z-sin(a)*u,c,0);
   g.indices.push(k,k+1+j,k+1+(j+1)%12);
  }
 }
 return g;
}
function dust(){
 // Two narrow wakes on either side of the basket. Keeping the entire
 // centre clear prevents a sparkle on the passenger's face in close-up.
 const g=shape(),roll=randomizer(19577);
 for(let i=0;i<21;i++){
  const side=i%2===0?1:-1,x=side*(1.25+roll()*1.99),y=-.82+roll()*4.37,z=roll()*1.84-.93;
  const c=i%4?0xffd594:0xfffbe3,r=.031+.046*roll();
  const k=point(g,x,y,z,c,.77+.21*roll());
  for(let j=0;j<8;j++){
   const t=j*tau/8,l=j%2?.42:1.2;
   point(g,x+l*r*cos(t),y+l*r*sin(t),z,c,0);
   g.indices.push(k,k+1+j,k+1+(j+1)%8);
  }
  const h=point(g,x-.22*r,y,z,c,.39);
  point(g,x+.22*r,y,z,c,.35);point(g,x+side*.053,y+.181,z,c,0);
  g.indices.push(h,h+1,h+2);
 }
 return g;
}
function tint(layer:Layer,c:number,a:number){
 const alpha=Math.round(sat(a)*255);
 if(layer.node.active!==(alpha>0))layer.node.active=alpha>0;
 if(!alpha)return;
 const ink=layer.ink,r=c>>16,g=(c>>8)&255,b=c&255;
 if(ink.r===r&&ink.g===g&&ink.b===b&&ink.a===alpha)return;
 ink.r=r;ink.g=g;ink.b=b;ink.a=alpha;layer.mat.setProperty('mainColor',ink);
}
export class FlightAtmosphere{
 private readonly anchor:Node;
 private readonly layers:Layer[]=[];
 private readonly banks:Layer[]=[];
 private day!:Layer;private night!:Layer;private ranges!:Layer;private lamp!:Layer;
 private stars!:Layer;private belt!:Layer;private specks!:Layer;
 private shelf:Layer|null=null;private spray:Layer|null=null;private stream:Layer|null=null;
 private dead=false;
 private readonly parent:Node;
 private readonly lake:boolean;
 private readonly heading:number;
 private constructor(parent:Node,lake:boolean,heading:number){
  this.parent=parent;this.lake=lake;this.heading=heading;
  this.anchor=new Node('FlightAtmosphere');this.anchor.layer=parent.layer;this.anchor.active=false;parent.addChild(this.anchor);
 }
 static mount(parent:Node,lake=false,heading=90,island?:Node|null):FlightAtmosphere|null{
  if(!EffectAsset.get('builtin-unlit'))return null;
  const sky=new FlightAtmosphere(parent,lake,heading);
  try{sky.prepare(island);return sky;}
  catch(e){sky.dispose();console.warn('[FlightAtmosphere] original weather retained',String(e));return null;}
 }
 private layer(name:string,g:Shape,priority:number,add=false,parent=this.anchor):Layer{
  const node=new Node(name);node.active=false;node.layer=this.parent.layer;parent.addChild(node);
  const mesh=utils.createMesh(g,undefined,{calculateBounds:true});
  const mat=new Material(),ink=new Color(255,255,255,0);
  const layer={node,mesh,mat,ink};this.layers.push(layer);
  mat.initialize({effectName:'builtin-unlit',technique:add?2:3,defines:{USE_VERTEX_COLOR:true},
   states:{rasterizerState:{cullMode:gfx.CullMode.NONE},depthStencilState:{depthTest:true,depthWrite:false}}});
  mat.setProperty('mainColor',ink);
  const r=node.addComponent(MeshRenderer);r.mesh=mesh;r.setSharedMaterial(mat,0);
  r.shadowCastingMode=MeshRenderer.ShadowCastingMode.OFF;r.receiveShadow=MeshRenderer.ShadowReceivingMode.OFF;
  r.priority=priority;return layer;
 }
 private prepare(island?:Node|null){
  this.day=this.layer('朝晖',airlight(false),-110);
  this.night=this.layer('夜空',airlight(true),-110);
  this.stars=this.layer('星河',starlight(),-109,true);
  this.lamp=this.layer('长空明月',luminary(),-108);
  this.ranges=this.layer('雾中山影',ranges(),-107);
  for(let i=0;i<4;i++)this.banks.push(this.layer('卷云层'+i,windbank(i),-106+i));
  this.belt=this.layer('风过薄霭',vapour(),-101);
  if(!this.lake)this.shelf=this.layer('海上晨霭',coastStratus(),-99);
  if(island){
   this.stream=this.layer('云间水帘',curtainFall(),-98,true,island);
   this.spray=this.layer('浮岛下的云岫',foamingCrags(),-97,false,island);
  }
  this.specks=this.layer('乘风的微光',dust(),4,true,this.parent);
 }
 // Use the flight file's existing pose. No changes to the vehicle, its
 // hierarchy, world camera or hand-off timing. No vertex uploads during play.
 update(cam:Node,vehicle:Node,seconds:number,progress:number,night:boolean,yaw=0,pose?:readonly number[]){
  if(this.dead||!isValid(cam,true)||!isValid(vehicle,true))return;
  const p=sat(progress),liftIn=ease(this.lake?.015:.003,this.lake?.24:.096,p);
  const weight=liftIn*(1-ease(this.lake?.76:.904,.998,p));
  // On approach only the clouds should part. The receiving sky uses the
  // same airlight mesh and is muted right up to the basket handoff.
  // Returning to the lake has its own horizon and keeps its fade.
  const skyWeight=this.lake?weight:liftIn;
  if(skyWeight<=.0005){
   this.anchor.active=false;this.specks.node.active=false;
   if(this.stream)this.stream.node.active=false;
   if(this.spray)this.spray.node.active=false;
   return;
  }
  const eye=cam.worldPosition,base=vehicle.worldPosition,t=seconds;
  const x=pose?pose[0]:eye.x,y=pose?pose[1]:eye.y,z=pose?pose[2]:eye.z;
  this.anchor.setWorldPosition(x,y,z);this.anchor.setWorldRotationFromEuler(0,this.heading+yaw,0);
  if(!this.anchor.active)this.anchor.active=true;
  tint(this.day,0xffffff,night?0:skyWeight);
  tint(this.night,0xffffff,night?skyWeight:0);
  tint(this.stars,0xfff8e8,night?weight*(.84+.13*sin(t*1.36)):0);
  tint(this.lamp,night?0xfffbe2:0xfff7d2,(night?.95:.995)*weight);
  tint(this.ranges,night?0x59668d:0xfffbf8,weight);
  const wind=this.lake?ease(.14,.33,p)*(1-ease(.39,.62,p)):ease(7.23,10.83,t)*(1-ease(12.31,16.39,t));
  const arc=this.lake?0:ease(6.18,9.4,t)*(1-ease(14.16,20.55,t));
  const skyShade=night?0x536b97:0xfffdfa;
  for(let j=0;j<this.banks.length;j++){
   const b=this.banks[j];
   const lift=wind*(14.3+j*2.47)+arc*4.4;
   b.node.setRotationFromEuler(0,(t*.411+j*.177*t)%360,0);
   b.node.setPosition(1.54*sin(t*.08+j),lift+sin(.291*t+1.27*j)*.852-.52*j,-1.33*cos(t*.1+j*2));
   // Reveal the settlement under the approach, while retaining the cloud shelf above it.
   const part=this.lake ? 1-.71*ease(.075,.29,p)*(1-ease(.73,.945,p)):1;
   tint(b,skyShade,weight*(.97+.03*wind)*part);
  }
  this.belt.node.setRotationFromEuler(0,t*.72,0);
  this.belt.node.setPosition(0,3.28*sin(.28*t)+wind*15,0);
  tint(this.belt,night?0x7393b8:0xfff0df,(.347+.429*wind)*weight*(this.lake?.32:1));
  if(this.shelf){
   this.shelf.node.setPosition(0,.694-y,0);
   tint(this.shelf,night?0x6587ab:0xf1ffff,weight*(1-ease(8.3,10.66,t)));
  }
  const cityFade=weight*ease(11.62,14.32,t);
  if(this.stream){
   this.stream.node.setPosition(0,-.32+.28*cos(4*t),.063*sin(1.74*t));
   tint(this.stream,night?0x89c6fe:0xe2fffb,.71*cityFade);
  }
  if(this.spray){
   this.spray.node.setPosition(0,.739*sin(.739*t),0);
   this.spray.node.setRotationFromEuler(0,3.92*sin(.217*t),0);
   tint(this.spray,night?0x667cab:0xfff8f2,cityFade);
  }
  const distance=Math.hypot(x-base.x,y-base.y,z-base.z);
  this.specks.node.setWorldPosition(base.x+.36*sin(.89*t),base.y+.47*sin(1.44*t),base.z);
  this.specks.node.setWorldRotation(cam.worldRotation);
  const size=1+.49*ease(19,53,distance);
  this.specks.node.setScale(size,size,1);
  tint(this.specks,night?0xffdfa2:0xffebce,weight*(night?.73:.51)*ease(4,9,distance)*(.8+.17*sin(t*2.21)));
 }
 dispose(){
  if(this.dead)return;
  this.dead=true;
  for(const layer of this.layers){
   if(isValid(layer.node,true)){layer.node.active=false;layer.node.destroy();}
   if(isValid(layer.mesh,true))layer.mesh.destroy();
   if(isValid(layer.mat,true))layer.mat.destroy();
  }
  if(isValid(this.anchor,true)){this.anchor.active=false;this.anchor.destroy();}
  this.banks.length=this.layers.length=0;
 }
}
