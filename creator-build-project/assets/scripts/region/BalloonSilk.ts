import {Color,Material,Mesh,MeshRenderer,Node,Vec3,gfx,isValid,utils} from 'cc';
import {mountWicker} from './BalloonBasket';
import {boardSlip} from './SkyFooting';

/** Twelve tailored gores in the local space of balloon_envelope. The animated
 * parent still owns the throat pivot, compression, wind and suspension frame.
 * Lighting is baked per vertex, using the inflated profile's surface normals. */
type Geometry={positions:number[];colors:number[];indices:number[]};
type RGB=[number,number,number];
type Part={node:Node;mesh:Mesh;material:Material};
type Cloth='silk'|'welt'|'gold'|'ink'|'indigo'|'mouth'|'crown';
const {sin,cos,pow,abs,min,max,sqrt,PI}=Math,turn=2*PI,gores=12,arc=turn/gores;
const sat=(n:number)=>max(0,min(1,n));
function smooth(n:number){n=sat(n);return n*n*(3-2*n);}
function glide(n:number){n=sat(n);return n*n*n*(10+n*(6*n-15));}
function rgb(h:number):RGB{return [h>>16,(h>>8)&255,h&255];}
function mix(a:RGB,b:RGB,t:number):RGB{return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];}
function shape():Geometry{return {positions:[],colors:[],indices:[]};}
function vertex(g:Geometry,x:number,y:number,z:number,c:RGB,k=1){
 const i=g.positions.length/3;g.positions.push(x,y,z);
 g.colors.push(sat(c[0]*k/255),sat(c[1]*k/255),sat(c[2]*k/255),1);return i;
}
function quad(g:Geometry,a:number,b:number,c:number,d:number){g.indices.push(a,b,c,c,b,d);}
// Survey rings from BalloonDrape. Smoothing never widens the lower profile:
// the folded silk must pass inside the 0.50 m basket compression limit.
const radii=[.620,1,1.487,1.935,2.309,2.64,2.819,2.958,2.989,2.946,2.86,2.59,2.245,1.769,1.08,0];
function linear(y:number){const p=15*sat((y-3.05)/7.35),i=min(14,Math.floor(p));return radii[i]+(p-i)*(radii[i+1]-radii[i]);}
function radius(y:number){
 const r=linear(y);
 return min(r,.33*(linear(y-.19)+linear(y+.19))+.34*r);
}
const reds=[rgb(0x65233b),rgb(0xe44939),rgb(0xffae5e)];
const honey=[rgb(0x963938),rgb(0xff9238),rgb(0xffe698)];
const hot=rgb(0xffc25e),cream=rgb(0xffedac),blue=rgb(0x254e68),shade=rgb(0x201c3a);
const gild=rgb(0xffdb7c),bronze=rgb(0x9c4934),orange=rgb(0xff8c41);
function shadeAt(j:number,u:number,y:number,b:number,key:number,lift:number,kind:Cloth):RGB{
 const d=min(u,1-u),heat=1-smooth((y-3.35)/2.3);
 const light=sat(.33+.31*key+.19*lift+.28*b+.09*heat);
 if(kind==='welt'||kind==='gold'){
  const p=kind==='welt'?.13:.4;
  return mix(bronze,cream,sat(p+.58*light+.18*key+.2*heat));
 }
 if(kind==='ink')return mix(shade,blue,.34+.4*light);
 if(kind==='mouth')return mix(rgb(0x642631),hot,.19+.55*light+.14*b);
 if(kind==='crown'||kind==='indigo'){
  const deck=mix(rgb(0x211f42),rgb(0x347581),sat(.22+.56*light+.21*key-.07*cos(12*y)));
  return mix(deck,rgb(0xe7b770),kind==='crown'?.065:.035+.09*heat);
 }
 const p=(j&1)?reds:honey,swatch=.047*sin(j*5.12)+.027*cos(j*2.68);
 const t=sat(.05+.78*light+.20*b+.19*heat+swatch);
 let c=t<.66?mix(p[0],p[1],t/.66):mix(p[1],p[2],(t-.66)/.34);
 // Fire transmits through the lining. High facets catch the cool evening sky.
 c=mix(c,(j&1)?orange:hot,heat*(.26+.35*b));
 c=mix(c,rgb(0xf3c8bd),.19*smooth((y-8.15)/2.1));
 c=mix(c,cream,(.12+.16*lift)*pow(sat(key),5)*b);
 // Each seam has a double fold, a raised flax cord and a narrow gold catchlight.
 if(d<.014)return mix(bronze,gild,sat(.32+.6*light+.3*heat));
 return mix(mix(shade,bronze,.38+.26*heat),c,.48+.52*smooth((d-.023)/.11));
}
function silkGeometry(){
 const g=shape();
 // No coplanar overlays. Adjacent material rows share exactly the same hem.
 const sections:[Cloth,number[]][]=[
  ['welt',[3.05,3.082]],['gold',[3.082,3.124]],['indigo',[3.124,3.19,3.305]],
  ['gold',[3.305,3.36]],['mouth',[3.36,3.42,3.51]],['welt',[3.51,3.554]],
  ['silk',[3.554,3.66,3.81,4.03,4.26,4.52,4.76,5.01,5.23,5.5,5.71,5.90,6.042]],
  ['welt',[6.042,6.087]],['gold',[6.087,6.145]],['ink',[6.145,6.19]],
  ['indigo',[6.19,6.26,6.44,6.61,6.69]],['ink',[6.69,6.736]],['gold',[6.736,6.805]],['welt',[6.805,6.837]],
  ['silk',[6.837,6.97,7.19,7.46,7.69,7.95,8.12,8.29,8.44,8.65,8.78,8.93,9.08,9.24,9.42,9.55,9.706]],
  ['welt',[9.706,9.74]],['gold',[9.74,9.808]],['crown',[9.808,9.91,10.03,10.16]],
  ['gold',[10.16,10.213]],['ink',[10.213,10.31,10.4]]
 ];
 const us=[0,.011,.027,.052,.096,.15,.22,.305,.4,.5,.6,.695,.78,.85,.904,.948,.973,.989,1];
 for(let j=0;j<gores;j++){
  for(const [kind,ys] of sections){
   for(let row=0;row<ys.length;row++){
    const h=ys[row],sag=.104*smooth((h-5.48)/.55)*(1-smooth((h-6.84)/.58))+.046*smooth((h-9.36)/.32)*(1-smooth((h-9.81)/.39));
    for(let k=0;k<us.length;k++){
     const u=us[k],a=arc*(j+u),y=h+sag*cos(turn*u),s=max(0,sin(PI*u));
     const bulb=pow(s,.83),r0=radius(y),puff=.072*smooth((y-3.08)/1.15)*smooth((10.4-y)/.62);
     const cord=.0085*max(0,1-min(u,1-u)/.025)*smooth((y-3.08)/.40);
     const cinch=.074*smooth((h-5.52)/.64)*smooth((7.44-h)/.70);
     const r=(r0-cinch)*(1-puff*(1-bulb)+cord);
     const slope=(radius(y+.085)-radius(y-.085))/.17;
     const da=.83*PI*pow(max(.08,s),-.17)*cos(PI*u)*puff/arc;
     const inv=1/sqrt(1+slope*slope+da*da),nx=(sin(a)-cos(a)*da)*inv,nz=(cos(a)+sin(a)*da)*inv,ny=-slope*inv;
     const key=-.36*nx-.69*nz+.63*ny;
     const c=shadeAt(j,u,y,bulb,key,ny,kind);
     const i=vertex(g,r*sin(a),y,r*cos(a),c,1+.006*sin(18.8*h+u)+.003*sin(30*u+j));
     if(k&&row){
      const w=us.length;
      if(h===10.4)g.indices.push(i-w-1,i-w,i);
      else quad(g,i-w-1,i-w,i-1,i);
     }
    }
   }
  }
  // Convex, faceted compass roses are riveted through the dark woven belt.
  // Width is in metres, so fine points still separate in the long shot.
  const a=arc*(j+.5),sa=sin(a),ca=cos(a),y=6.44-.104,r=radius(y)-.074;
  const stud=(x:number,h:number,depth:number,c:RGB)=>{
   const z=r+depth+.265*h-.41*x*x-.12*h*h;
   return vertex(g,z*sa+x*ca,y+h,z*ca-x*sa,c);
  };
  const star=!(j&1),n=star?8:4,s=star?1:.62;
  const center=stud(0,0,.061,cream);
  const corners:number[]=[];
  for(let i=0;i<n;i++){
   const t=i*turn/n,f=star&&i%2?.33:1;
   corners.push(stud(s*f*.182*sin(t),s*f*.236*cos(t),.031,cos(t)>.3?cream:sin(t)<0?gild:rgb(0xca7a3f)));
  }
  for(let i=0;i<n;i++)g.indices.push(center,corners[(i+1)%n],corners[i]);
 }
 return g;
}

/** Low upholstered bench with matching footboard. The measured local seated
 * pelvis is at y=.502, both ankle centres at .081. The bench moves with them. */
function lookout(piston=false){
 const g=shape();
 function pad(y:number,z:number,xr:number,zr:number,rows:[number,number,number][]){
  for(let h=0;h<rows.length;h++){
   const [dy,s,c]=rows[h],col=rgb(c);
   for(let k=0;k<=24;k++){
    const a=k*turn/24,x=sin(a),v=cos(a);
    const i=vertex(g,Math.sign(x)*pow(abs(x),.45)*xr*s,dy+y,z+Math.sign(v)*pow(abs(v),.45)*zr*s,col,.9-.10*v);
    if(h&&k)quad(g,i-26,i-25,i-1,i);
   }
  }
 }
 if(piston){
  pad(0,-.17,.217,.26,[[0,1,0x543033],[.06,.99,0xab6432],[.115,.91,0xe0a95f],[.14,.84,0x583433],[.91,.84,0x975536],[.96,.97,0xe0b366],[1,.97,0x573033]]);
  return g;
 }
 pad(0,-.26,.36,.453,[[-.019,.001,0x522c2a],[-.019,.99,0x522c2a],[-.012,1,0xb77941],[-.004,1,0xe0b569],[.001,.98,0x936043],[.001,.001,0x724335]]);
 pad(0,0,.26,.145,[[0,.91,0x3c222a],[.345,.91,0x7b4436],[.36,1,0xd6a059],[.37,1,0xa74a30],[.405,.98,0x9e4639],[.426,.86,0xde8746],[.426,.001,0xc65a38]]);
 return g;
}
// A short wooden slip. The door-side edge lands on the road, the two bearers
// under the basket stay at the mooring when the craft takes off.
export const slipHeight=(z:number)=>-.172*sat((z-.84)/.91);
function slip(){
 const g=shape();
 function plank(x:number,w:number,z0:number,z1:number,y0:number,y1:number,depth:number,c:number){
  const col=rgb(c),ring=(z:number,y:number)=>{
   const a=vertex(g,x-w,y,z,col,.94),b=vertex(g,x+w,y,z,col,1);
   const d=vertex(g,x-w,y-depth,z,col,.44),e=vertex(g,x+w,y-depth,z,col,.55);
   quad(g,a,b,d,e);return [a,b,d,e];
  };
  const a=ring(z0,y0),b=ring(z1,y1);
  for(const [i,j] of [[0,1],[1,3],[3,2],[2,0]])quad(g,a[i],a[j],b[i],b[j]);
 }
 // A landing deck at the same height as the top of the slip. The
 // cross bearers carry the tongue of the ramp as well as the keel.
 for(const z of [-.564,.547])plank(0,.754,z-.107,z+.107,-.062,-.062,.168,0x87522d);
 for(const x of [-.567,.567])plank(x,.092,-.82,.821,-.056,-.056,.056,0x743c27);
 for(let i=0;i<9;i++){
  const a=-.819+i*.184,b=a+.179;
  const c=[0xba7b42,0xd39b5a,0xd9a465,0xc18b50][(3*i+1)%4];
  plank(0,.728,a,b,-.007,-.007,.064,c);
  plank(0,.725,b-.009,b,-.005,-.006,.004,0xecbb76);
  for(const x of [-.568,.568]){
   plank(x,.014,a+.08,a+.107,-.004,-.004,.005,0x704429)
  }
 }
 // No step up on the walking axis; both end pieces meet the old lip.
 plank(0,.372,.823,.841,-.007,0,.066,0xb77943);
 for(const x of [-.26,.26])plank(x,.058,.56,1.58,-.031,slipHeight(1.58)-.031,.068,0x70402b);
 for(let i=0;i<7;i++){
  const z0=.84+.13*i,z1=z0+.128;
  plank(0,.37,z0,z1,slipHeight(z0),slipHeight(z1),.036,i%2?0xc58a4b:0xd49e5f);
  for(const x of [-.286,.286]){
   const z=z0+.067;
   plank(x,.012,z-.012,z+.012,slipHeight(z-.012)+.004,slipHeight(z+.012)+.004,.005,0x674737);
  }
 }
 return g;
}
function find(n:Node,name:string):Node|null{
 if(n.name===name)return n;
 for(const child of n.children){const found=find(child,name);if(found)return found;}
 return null;
}
// Eight load lines end at radius .60, but the moored mouth has a
// radius of only .41. Roll the inner fold out with the silk. The
// outer hem stays on the yoke, in its own coordinates, until hidden
// inside the open throat. No new clock or per-frame mesh allocation.
function throatBinding(){
 const g=shape(),sides=32;
 for(let i=0;i<=sides;i++){
  const a=turn*i/sides,x=sin(a),z=cos(a),v=.94+.08*cos(a+.4);
  const k=vertex(g,.623*x,3.075,.623*z,rgb(0xe19749),v);
  vertex(g,.615*x,3.058,.615*z,rgb(0xffda81),v);
  vertex(g,.598*x,3.061,.598*z,rgb(0xcc713b),v);
  vertex(g,.39*x,3.086,.39*z,rgb(0x963832),v);
  if(i)for(let j=k;j<k+3;j++)quad(g,j-4,j-3,j+1,j);
 }
 const geo={positions:Float32Array.from(g.positions),colors:Float32Array.from(g.colors),
  indices16:Uint16Array.from(g.indices),minPos:new Vec3(-.63,3.05,-.63),maxPos:new Vec3(.63,3.10,.63)};
 const mesh=utils.MeshUtils.createDynamicMesh(0,geo,undefined,{
  maxSubMeshes:1,maxSubMeshVertices:geo.positions.length/3,maxSubMeshIndices:geo.indices16.length});
 let last=.39;
 function follow(s:number){
  const r=.58*s;
  if(abs(r-last)<.0002)return false;
  last=r;
  const p=geo.positions;
  for(let k=9;k<p.length;k+=12){p[k]=p[k-9]*r/.623;p[k+2]=p[k-7]*r/.623;}
  mesh.updateSubMesh(0,geo);return true;
 }
 return {mesh,follow};
}
export class BalloonSilk{
 private hem:ReturnType<typeof throatBinding>|null=null;
 private hemNode:Node|null=null;
 private bindThroat(){
  const frame=find(this.vehicle,'balloon_load_frame');
  if(!frame||this.hem)return;
  try{
   this.hem=throatBinding();
   this.hemNode=this.add(frame,'囊口 · 束带',shape(),this.hem.mesh);
  }catch(error){
   if(this.hem&&!this.parts.some(p=>p.mesh===this.hem?.mesh))this.hem.mesh.destroy();
   this.hem=null;console.warn('[BalloonSilk] binding unavailable',String(error));
  }
 }
 private readonly parts:Part[]=[];
 private rider:Node|null=null;
 private wicker:ReturnType<typeof mountWicker>=null;
 private x=0;private y=0;private z=0;private previous=-1;
 private bench:Node|null=null;
 private piston:Node|null=null;
 private step:Node|null=null;
 private releaseSlip:(()=>void)|null=null;
 private readonly ink=new Color(255,255,255,255);
 private constructor(private vehicle:Node,private original:MeshRenderer){}
 static mount(vehicle:Node):BalloonSilk|null{
  const envelope=find(vehicle,'balloon_envelope'),renderer=envelope?.getComponent(MeshRenderer);
  if(!envelope||!renderer||!renderer.enabled)return null;
  const silk=new BalloonSilk(vehicle,renderer);
  try{
   silk.add(envelope,'焰锦 · 十二瓣',silkGeometry());
   silk.bench=silk.add(vehicle,'升降座垫与脚踏',lookout());silk.bench.active=false;
   renderer.enabled=false;
   silk.wicker=mountWicker(vehicle);
   return silk;
  }catch(e){silk.dispose();console.warn('[BalloonSilk] Keeping original envelope',String(e));return null;}
 }
 /** At the windmill the dormant craft and gangway share one stationary
  * root. The travelling copy leaves its separate gangway at the jetty. */
 park(){
  this.bindThroat();
  if(!this.step)this.step=this.add(this.vehicle,'候风台 · 木踏桥',slip());
 }
 private add(parent:Node,name:string,g:Geometry,ready?:Mesh):Node{
  const node=new Node(name);node.layer=parent.layer;
  const material=new Material(),mesh=ready??utils.createMesh(g,undefined,{calculateBounds:true});
  this.parts.push({node,material,mesh});parent.addChild(node);
  material.initialize({effectName:'builtin-unlit',technique:0,defines:{USE_VERTEX_COLOR:true},
   states:{rasterizerState:{cullMode:gfx.CullMode.NONE}}});
  material.setProperty('mainColor',this.ink);
  const renderer=node.addComponent(MeshRenderer);renderer.mesh=mesh;renderer.setSharedMaterial(material,0);
  renderer.shadowCastingMode=MeshRenderer.ShadowCastingMode.OFF;renderer.receiveShadow=MeshRenderer.ShadowReceivingMode.OFF;
  return node;
 }
 // The authored compression cap tests the cut ring again after a floating
 // point transform. At a few instants that equality rounds past the rim.
 // Bound the cut directly on the cloth child, leaving frame and ropes alone.
 fold(envelope:Node){
  const sy=envelope.scale.y,mouth=3.05+envelope.position.y+3.05*sy;
  const h=3.05+(1.28-mouth)/max(.0001,sy);
  const limit=linear(min(6.97,h))+.01;
  const q=mouth>=1.28?1:min(1,.498/max(.0001,limit*envelope.scale.x));
  this.parts[0].node.setScale(q,1,q);
  if(this.hemNode&&this.hem){
   const s=envelope.scale.x;
   this.hemNode.active=s<.992;
   if(this.hemNode.active&&this.hem.follow(s))this.hemNode.getComponent(MeshRenderer)?.onGeometryChanged();
  }
 }
 moor(meadow:Node,at:readonly number[],yaw:number){
  if(this.step)return;
  this.bindThroat();
  this.step=this.add(meadow,'候风台 · 木踏桥',slip());
  this.step.setPosition(at[0],at[1],at[2]);this.step.setRotationFromEuler(0,yaw,0);
  this.releaseSlip=boardSlip(this.step,slipHeight);
  this.piston=this.add(this.vehicle,'升降座 · 柱',lookout(true));this.piston.active=false;
 }
 ready(at:readonly number[],u:number){
  this.releaseSlip?.();this.releaseSlip=null;
  if(!this.bench||this.rider)return;
  this.bench.setPosition(at[0],at[1],at[2]);this.bench.setScale(1,max(.002,glide(u)),1);
  this.bench.active=u>0;
 }
 board(rider:Node){
  const p=rider.position;
  // Leave alternate riders and the standing test path alone. In the live
  // rig y=0, yaw=180, the lowest central burner hardware is y=2.30.
  if(!this.bench||rider.parent!==this.vehicle||abs(p.x+.032)>.115||abs(p.z-.099)>.115||p.y<-.01||p.y>.13||rider.scale.y>1.17)return;
  this.rider=rider;this.x=p.x;this.y=p.y;this.z=p.z;
  this.bench.setPosition(this.x,this.y,this.z);this.bench.setScale(1,1,1);this.bench.active=true;
 }
 paint(night:boolean,t:number,land:number){
  const flame=smooth((t-.4)/.7)*smooth((land-t)/.7);
  const ember=Math.round(flame*(5+2*sin(5*t)+1.5*sin(18*t)));
  const code=(night?16:0)+ember;
  if(code!==this.previous){
   this.previous=code;
   this.ink.r=(night?238:247)+ember;this.ink.g=(night?216:245)+ember;this.ink.b=night?217:244;
   this.parts[0].material.setProperty('mainColor',this.ink);
   this.wicker?.paint(night,ember);
   if(this.hemNode?.active)this.parts.find(p=>p.node===this.hemNode)?.material.setProperty('mainColor',this.ink);
   if(this.step&&isValid(this.step,true)){
    const timber=this.parts.find(p=>p.node===this.step);
    timber?.material.setProperty('mainColor',night?new Color(148,156,187,255):this.ink);
   }
  }
  if(!this.rider||!this.bench)return;
  if(!isValid(this.rider,true)||this.rider.parent!==this.vehicle){this.unseat();return;}
  // The running clock begins at 1.8, not zero. Start at rest on the
  // floor, with a single displacement for seat, soles and support column.
  const y=this.y+.4*glide((t-1.8)/2.56)*glide((land-.28-t)/2.65);
  this.rider.setPosition(this.x,y,this.z);this.bench.setPosition(this.x,y,this.z);
  if(this.piston){
   this.piston.active=y>.019;this.piston.setPosition(this.x,0,this.z);
   this.piston.setScale(1,max(.001,y-.018),1);
  }
 }
 unseat(parked=false){
  if(this.rider&&isValid(this.rider,true)&&this.rider.parent===this.vehicle)this.rider.setPosition(this.x,this.y,this.z);
  this.rider=null;
  if(this.piston&&isValid(this.piston,true))this.piston.active=false;
  if(this.bench&&isValid(this.bench,true))this.bench.active=parked&&this.bench.active;
 }
 dispose(){
  this.releaseSlip?.();this.releaseSlip=null;
  this.unseat();this.wicker?.dispose();this.wicker=null;
  if(isValid(this.original,true))this.original.enabled=true;
  for(const p of this.parts){if(isValid(p.node,true))p.node.destroy();p.mesh.destroy();p.material.destroy();}
  this.parts.length=0;this.hem=null;this.hemNode=null;
 }
}
