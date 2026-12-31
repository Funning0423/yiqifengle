import { EventTouch, Game, Input, game, input, Camera, Color, Director, Graphics, Layers, Material, Mesh, MeshRenderer, Node, UITransform, Vec3, director, geometry, gfx, isValid, utils } from 'cc';
import { regionBoardSource } from '../region/RegionBoardLanding';
import { walkGrid } from '../region/RegionWalkable';

// Small carved objects in the *world* camera. Input remains on the original
// two UITransforms. No additional raycasters, colliders, cameras or listeners
// on the controls. Model units are relative to a one-unit mast.
type V=[number,number,number];
const {PI,sin,cos,min,max,pow,hypot}=Math,T=2*PI;
const dark=0x4d2a31,wood=0xa64e2d,oak=0x71332a,honey=0xf4a348,gold=0xffcf63,light=0xfff4cb;
const cream=0xffe3a6,bark=0x71302a,red=0xea4134,coral=0xff7043,teal=0x197777;
class Carving{
 positions:number[]=[];colors:number[]=[];indices:number[]=[];
 v(x:number,y:number,z:number,c:number,s=1,a=1){
  const i=this.positions.length/3;this.positions.push(x,y,z);
  this.colors.push(min(1,(c>>16)*s/255),min(1,((c>>8)&255)*s/255),min(1,(c&255)*s/255),a);return i;
 }
 patch(n:number,m:number,fn:(a:number,b:number,i:number,j:number)=>number){
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const k=fn(i/n,j/m,i,j);if(i&&j)this.indices.push(k-n-2,k-n-1,k,k,k-1,k-n-2);
  }
 }
 pane(a:V,b:V,c:V,d:V,low:number,high=low){
  const i=this.v(...a,low);this.v(...b,low);this.v(...c,high);this.v(...d,high);
  this.indices.push(i,i+1,i+2,i,i+2,i+3);
 }
 block(x:number,y:number,z:number,w:number,h:number,d:number,c:number){
  const k=this.positions.length/3;
  for(const s of [-1,1])for(const j of [-1,1])for(const i of [-1,1])
   this.v(x+i*w/2,y+j*h/2,z+s*d/2,c,.86+.14*j-.07*i+.043*s);
  for(const f of [[0,1,3,2],[4,5,7,6],[0,4,6,2],[1,5,7,3],[0,4,5,1],[2,6,7,3]])this.indices.push(k+f[0],k+f[1],k+f[2],k+f[0],k+f[2],k+f[3]);
 }
 ball(x:number,y:number,z:number,w:number,h:number,d:number,c:number,n=9,m=6){
  this.patch(n,m,(u,v)=>{
   const t=T*u,b=PI*(v-.5),dx=cos(t)*cos(b),dy=sin(b),dz=sin(t)*cos(b);
   return this.v(x+w*dx,y+h*dy,z+d*dz,c,.79+.22*dy-.17*dx+.135*dz);
  });
 }
 tube(p:V,q:V,r:number,c:number,n=7,r1=r){
  const x=q[0]-p[0],y=q[1]-p[1],z=q[2]-p[2],l=hypot(x,y,z)||1,b=hypot(x,z);
  const u=b?z/b:1,w=b?-x/b:0;
  this.patch(n,1,(a,v)=>{
   const d=v?r1:r,t=cos(T*a)*d,s=sin(T*a)*d;
   return this.v(p[0]+v*x+t*u+s*y*w/l,p[1]+v*y+s*(z*u-x*w)/l,p[2]+v*z+t*w-s*y*u/l,c,.84+.19*cos(T*a+2));
  });
 }
}
function skiff(){
 const g=new Carving();
 // Plank bands follow the sheer line and meet at a pointed bow to the right.
 const hull=(u:number,v:number,s:number):V=>{
  const width=.088+.22*v;
  return [-.647+1.21*u+v*(.37*u-.136),.03+.265*v+(.04*pow(1-u,4)+.143*pow(u,4))*(.65+.35*v),
   s*width*(.43*(1-u)+.77*pow(sin(PI*u),.66))];
 };
 const rows:[number,number][]=[[0,dark],[.155,oak],[.19,red],[.39,0xc93f28],[.42,honey],[.53,0xffd77a],[.55,0x103f51],[.82,0x287a82],[.85,oak],[1,0xffbd57]];
 for(const s of [-1,1]){
  g.patch(28,rows.length-1,(u,_v,_i,j)=>{
   const [h,c]=rows[j];return g.v(...hull(u,h,s),c,.88+.18*sin(u*PI)-.15*u*u);
  });
  for(let i=0;i<23;i++)g.tube(hull(i/23,1,s),hull((i+1)/23,1,s),.02,0xffd780,5);
  for(const d of [.24,.43,.62]){
   const [x,y,z]=hull(d,.686,s);
   g.ball(x,y,z,.042,.042,.012,0xffd77d,9,5);
   g.ball(x,y,z+.009*s,.027,.027,.011,0x16384a,8,5);
  }
 }
 g.patch(28,1,(u,v)=>g.v(...hull(u,.948,v?1:-1),v?0x9d542e:0xffbf62));
 g.pane(hull(0,0,1),hull(0,0,-1),hull(0,1,-1),hull(0,1,1),dark,wood);
 for(const x of [-.54,-.257,.102,.366])g.block(x,.312,0,.066,.036,.36,honey);
 g.tube([-.127,.31,0],[-.127,1.245,0],.027,oak,10,.018);
 g.tube([-.145,.33,.013],[-.145,1.237,.013],.009,0xffcb62);
 g.ball(-.127,1.245,0,.046,.046,.046,gold);
 // A cut of cream canvas and a coral flying jib. The luffs are secured to
 // the spars, the middle sections gather and belly out towards the light.
 for(const s of [-1,1]){
  const point=(u:number,v:number):V=>{
   const q=s>0?.742:.596,b=sin(PI*u)*sin(PI*v);
   return [-.127+s*(.023+u*q*(1-.948*v)+.074*sin(PI*v)),.39+.089*u*u+(s>0?.639:.758)*v-.079*v*u*u,
    .005+.186*pow(max(0,b),.72)+.071*sin(PI*u)*(1-v)];
  };
  g.patch(16,18,(u,v,i,j)=>{
   let c=s<0?light:coral;
   if(j<2)c=s<0?0x298c91:cream;
   else if(j===2||j===15)c=s<0?0xefbc60:0xffd173;
   else if(s>0&&j>11)c=0xffedb8;
   if(i===0||i===16)c=s<0?0xd89355:0xd33e2e;
   return g.v(...point(u,v),c,.87+.18*sin(PI*u)+.05*v-.088*u+.026*cos(6*PI*u));
  });
  for(let j=0;j<8;j++)g.tube(point(j/8,0),point((j+1)/8,0),.014,oak,5);
 }
 g.tube([-.133,1.154,-.04],[-.724,.35,-.042],.008,cream,5);
 g.tube([-.123,1.102,-.03],[.761,.382,-.04],.008,cream,5);
 g.patch(10,2,(u,v)=>g.v(-.113+.398*u,1.155+.038*sin(PI*u)+.126*(v-.5)*(1-u),.066*sin(T*u),v?0xff542f:0xc6202a));
 // Small water curls at the keel.
 for(let j=0;j<11;j++){
  const t=j/10;g.ball(-.684+1.39*t,.04,.09+.073*sin(t*PI),.12,.035+.02*sin(t*11),.064,j%3?0x61cbca:light,7,4);
 }
 return g;
}
function cottage(){
 const g=new Carving();
 g.block(0,.063,0,1.115,.106,.778,0x71422f);
 g.block(0,.128,0,1.078,.046,.774,0xe29954);
 g.block(0,.415,0,.93,.576,.686,0xffdc96);
 for(const s of [-1,1]){
  const z=.347*s;g.pane([-.464,.661,z],[.464,.661,z],[0,1.075,z],[0,1.075,z],cream,0xffac59);
  for(const x of [-.427,.427])g.block(x,.41,z,.055,.55,.047,wood);
 }
 for(const y of [.206,.355,.514,.644])g.block(0,y,.349,.87,.011,.014,0xc9824c);
 // Glazed red pantiles, with overlapping courses and a curled verge.
 for(const s of [-1,1]){
  const r=(u:number,v:number):V=>[s*(.599*v),1.116-.482*v+.07*v*v+.026*(.5+.5*cos(T*u*11)),-.484+.97*u];
  g.patch(44,18,(u,v,i,j)=>{
   let c=j%4===0?0xb62924:(i%4===0?0xfe7445:0xe94936);
   return g.v(...r(u,v),c,(s<0?1.07:.894)-.108*v+.04*cos(T*u*3));
  });
  for(const z of [-.485,.486]){
   g.pane([0,1,z],[s*.605,.642,z],[s*.6,.719,z],[0,1.13,z],0x81252a,0xf04c30);
   g.tube([0,1.132,z],[s*.607,.718,z],.029,coral,9);
   g.tube([0,1.015,z],[s*.593,.618,z],.016,0xffc56e,6);
  }
  g.tube([.599*s,.721,-.5],[.599*s,.721,.496],.046,0xc73022,10);
 }
 g.tube([0,1.141,-.508],[0,1.141,.498],.046,coral,10);
 g.block(.271,1.059,-.164,.155,.365,.155,0xb64b31);
 g.block(.271,1.24,-.164,.196,.063,.19,0xffc581);
 g.block(.271,1.289,-.164,.214,.06,.209,0xa73a27);
 g.block(.271,1.32,-.164,.129,.011,.117,dark);
 // Door, brass latch, lintel and porch steps.
 g.block(-.147,.37,.381,.255,.476,.048,oak);
 g.block(-.147,.355,.413,.196,.436,.026,teal);
 g.block(-.147,.60,.404,.302,.049,.085,honey);
 g.block(-.147,.444,.432,.137,.119,.021,gold);
 g.block(-.147,.437,.444,.035,.132,.022,wood);
 g.ball(-.091,.317,.441,.024,.023,.019,gold);
 for(let j=0;j<2;j++)g.block(-.147,.104-.062*j,.452+.097*j,.343,.065,.121,j?wood:honey);
 // A pair of amber panes and the round attic window.
 for(const x of [.225,-.277]){
  const side=x<0;
  const start=g.positions.length;
  g.block(x,.419,.376,.29,.257,.046,oak);
  g.block(x,.419,.403,.247,.217,.026,0xffb834);
  g.block(x,.426,.421,.216,.194,.017,0xfff49b);
  g.block(x,.409,.442,.254,.027,.026,wood);
  g.block(x,.423,.442,.025,.228,.026,wood);
  g.block(x,.282,.427,.316,.042,.096,wood);
  if(side)for(let i=start;i<g.positions.length;i+=3){
   const u=g.positions[i];g.positions[i]=-.114-g.positions[i+2];g.positions[i+2]=u+.26;
  }
 }
 g.ball(0,.807,.362,.098,.098,.028,oak);
 g.ball(0,.807,.386,.074,.074,.022,0xffdc67);
 g.block(0,.81,.409,.023,.144,.014,wood);
 for(const s of [-1,1])for(let i=0;i<4;i++){
  const x=s*(.42+.073*i),z=.364-.104*i;
  g.ball(x,.127,z,.141,.104+.083*sin(i),.118,i%2?0x71aa40:0x3e8753);
  g.ball(x-.023,.182,z+.078,.073,.056,.063,0xb4d758);
  if(i<2)g.ball(x+.021,.206,z+.125,.035,.037,.037,light);
 }
 return g;
}
function glint(g:Carving,x:number,y:number,z:number,w:number,h:number,c:number,strength:number,flat=false){
 g.patch(28,5,(u,v)=>{
  const t=T*u;return g.v(x+cos(t)*v*w,flat?y:y+sin(t)*v*h,flat?z+sin(t)*v*h:z,c,1,strength*pow(1-v,1.63));
 });
}
type Part={n:Node;m:Mesh;mat:Material};
type Slot={host:Node;control:Node;buttonFace:Node|null;restore:()=>void;scale:number;lift:number;shadow:Node;turn:number};
/** The dock sits downhill from the traveller. Cache the rigid journey transform
 * once, then interpolate the model's baked heights with no per-frame allocations. */
// Landing shot only. Observe a short tap on the real hanging bell.
// No UI overlay, event cancellation, action routing or persistent state.
function hillsideTouch(cam:Camera,dock:Node,knot:Node){
 const point=new Vec3();
 let owner:number|null=null,x=0,y=0;
 const cancel=()=>{owner=null};
 const hit=(e:EventTouch)=>{
  if(!dock.activeInHierarchy||!isValid(knot,true)||!knot.activeInHierarchy||!cam.enabledInHierarchy)return false;
  const lens=cam.camera;if(!lens||!(knot.layer&cam.visibility))return false;
  lens.worldToScreen(point,knot.worldPosition);
  const p=e.getLocation(),s=lens.width/390;
  return s>0&&hypot((p.x-point.x)/s,(p.y-point.y)/s+9)<30
 };
 const down=(e:EventTouch)=>{
  if(owner!==null||e.getAllTouches().length!==1||!hit(e)){cancel();return}
  const p=e.getLocation();x=p.x;y=p.y;owner=e.getID()
 };
 const track=(e:EventTouch)=>{
  if(owner===null)return;
  const p=e.getLocation();
  if(e.getID()!==owner||e.getAllTouches().length>1||hypot(p.x-x,p.y-y)>11*cam.camera.width/390)cancel()
 };
 const up=(e:EventTouch)=>{
  track(e);const tap=owner!==null&&hit(e);cancel();
  if(tap)knot.parent?.emit('qf-bell-touch')
 };
 const T=Input.EventType;
 input.on(T.TOUCH_START,down);input.on(T.TOUCH_MOVE,track);input.on(T.TOUCH_END,up);
 input.on(T.TOUCH_CANCEL,cancel);game.on(Game.EVENT_HIDE,cancel);
 return ()=>{
  cancel();game.off(Game.EVENT_HIDE,cancel);input.off(T.TOUCH_CANCEL,cancel);
  input.off(T.TOUCH_END,up);input.off(T.TOUCH_MOVE,track);input.off(T.TOUCH_START,down)
 }
}
function meadowGround(){
 const map=regionBoardSource('meadow')?.map;if(!map)return null;
 const o=map.toJourney([0,0,0]),a=map.toJourney([1,0,0]),b=map.toJourney([0,0,1]),g=walkGrid('meadow');
 const xx=a[0]-o[0],xz=a[2]-o[2],zx=b[0]-o[0],zz=b[2]-o[2];
 return (x:number,z:number)=>{
  const dx=x-o[0],dz=z-o[2],u=(xx*dx+xz*dz-g.x0)/g.c-.5,v=(zx*dx+zz*dz-g.z0)/g.c-.5;
  const i=Math.floor(u),j=Math.floor(v),k=i+j*g.W,p=u-i,q=v-j;
  if(i<0||i+1>=g.W||j<0||j+1>=g.H)return NaN;
  const h=g.h;
  return o[1]+(1-q)*((1-p)*h[k]+p*h[k+1])+q*((1-p)*h[k+g.W]+p*h[k+g.W+1]);
 };
}
export class DockKeepsakes{
 private readonly all:Part[]=[];
 private readonly slots:Slot[]=[];
 private readonly ray=new geometry.Ray();
 private readonly vec=new Vec3();
 private dead=false;
 private constructor(private cam:Camera,private actor:Node,private root:Node){}
 private offBell:(()=>void)|null=null;
 private bank:ReturnType<typeof meadowGround>=null;
 static mount(cam:Camera,actor:Node,journey:Node,home:Node,meadow=false){
  const scene=director.getScene();if(!scene)return null;
  const root=new Node('DockKeepsakes');root.active=false;scene.addChild(root);
  const dock=new DockKeepsakes(cam,actor,root);
  try{
   if(meadow){
    dock.bank=meadowGround();
    scene.walk(node=>{
     if(!dock.offBell&&node.name==='bell_01'&&node.activeInHierarchy)dock.offBell=hillsideTouch(cam,root,node)
    })
   }
   dock.add(journey,false);dock.add(home,true);
   dock.align();director.on(Director.EVENT_BEFORE_DRAW,dock.align,dock);
   return dock;
  }catch(e){dock.dispose();console.warn('[DockKeepsakes] keeping original navigation',String(e));return null;}
 }
 private model(parent:Node,name:string,g:Carving,mode=0){
  const n=new Node(name);n.layer=Layers.Enum.DEFAULT;parent.addChild(n);
  const m=utils.createMesh({positions:g.positions,indices:g.indices,colors:g.colors},undefined,{calculateBounds:true});
  const mat=new Material();this.all.push({n,m,mat});
  mat.initialize({effectName:'builtin-unlit',technique:mode,defines:{USE_VERTEX_COLOR:true},
   states:{rasterizerState:{cullMode:gfx.CullMode.NONE},depthStencilState:{depthTest:true,depthWrite:!mode}}});
  mat.setProperty('mainColor',new Color(255,255,255,255));
  const mr=n.addComponent(MeshRenderer);mr.mesh=m;mr.setSharedMaterial(mat,0);
  mr.shadowCastingMode=MeshRenderer.ShadowCastingMode.OFF;mr.receiveShadow=MeshRenderer.ShadowReceivingMode.OFF;
  return n;
 }
 private add(control:Node,house:boolean){
  const host=new Node(house?'Porch':'Departure');this.root.addChild(host);
  const body=new Node('Carved');host.addChild(body);body.setRotationFromEuler(0,house?19:-8,0);
  this.model(body,house?'红瓦小屋':'鼓帆小船',house?cottage():skiff());
  const shadows=new Carving();
  glint(shadows,0,.007,0,house?.86:1.06,house?.66:.49,0x211932,.61,true);
  glint(shadows,.039,.012,.029,house?.62:.81,house?.46:.31,0x201728,.71,true);
  const shadow=this.model(body,'接地柔影',shadows,3);
  if(house){
   const warmth=new Carving();glint(warmth,.226,.465,.461,.349,.32,0xff993b,.38);glint(warmth,0,.816,.445,.183,.178,0xffc760,.34);
   this.model(body,'窗里灯火',warmth,2);
  }
  // The root stays active for WarmButton.inside()/hitTest. Its private
  // sprite can finish an asynchronous bake while its visual child is hidden.
  const base=control.getComponent(Graphics),enabled=base?.enabled;
  const children=control.children.filter(n=>['WarmButton3DSurface','WarmButtonFace','LabelPlate'].includes(n.name)&&n.active);
  const face=control.getChildByName('WarmButtonFace');
  this.slots.push({host,control,buttonFace:face,scale:house?52:57,lift:house?.57:.543,shadow,turn:house?19:-8,restore(){
    if(base&&isValid(base,true))base.enabled=!!enabled;
    for(const node of children)if(isValid(node,true))node.active=true;
  }});
  if(base)base.enabled=false;for(const child of children)child.active=false;
 }
 // Intersect a ray through the real control centre with the local floor.
 // Solve distance and world-units-per-pixel together, so the point INSIDE
 // the model at lift height is projected onto that centre after every move.
 private align(){
  if(this.dead)return;
  const cc=this.cam.camera;
  if(!cc||!isValid(this.actor,true)||!isValid(this.cam,true)||!this.cam.node.activeInHierarchy){this.root.active=false;return;}
  const canvas=this.slots[0].control.parent?.getComponent(UITransform);
  if(!canvas||!(canvas.height>0&&canvas.width>0))return;
  cc.update();
  const width=cc.width,height=cc.height;
  const forward=this.cam.node.forward,side=this.cam.node.right;
  const yaw=Math.atan2(-side.z,side.x)*180/PI;
  const ref=this.actor.worldPosition,ground=ref.y+.016;
  const zoom=Math.abs(cc.matProj.m05);
  if(!(width>0&&height>0&&zoom>.0001))return;
  for(const s of this.slots){
   const p=s.control.position;
   cc.screenPointToRay(this.ray,width*(.5+p.x/canvas.width),height*(.5+p.y/canvas.height));
   const {o,d}=this.ray;
   const press=s.buttonFace?.position.y===0?.91:1;
   const unit=2*s.scale*press/(canvas.height*zoom)*Vec3.dot(d,forward);
   const denom=d.y-s.lift*unit;
   let distance=(ground-o.y)/denom;
   const subject=Vec3.distance(o,ref);
   // Solve against the bank along each existing button's centre ray. The host
   // changes depth, so the button geometry and touch rectangles stay aligned.
   if(this.bank&&denom<-.18)for(let pass=0;pass<4;pass++){
    const floor=this.bank(o.x+d.x*distance,o.z+d.z*distance);
    // The walk grid includes a small foot clearance. Set the carving into the
    // grass by 18 mm, then align only the soft shadow with the slope.
    const hit=(floor-.018-o.y)/denom;
    if(!Number.isFinite(hit)||hit<this.cam.near*2||hit>max(subject*1.5,4))break;
    const delta=hit-distance;distance+=.82*delta;
    if(Math.abs(delta)<.003)break;
   }
   if(!Number.isFinite(distance)||distance<this.cam.near*2||distance>max(subject*1.5,4))distance=max(this.cam.near*4,subject*.71);
   const scale=unit*distance;
   this.vec.set(o.x+d.x*distance,o.y+d.y*distance-scale*s.lift,o.z+d.z*distance);
   s.host.setWorldPosition(this.vec);s.host.setRotationFromEuler(0,yaw,0);s.host.setScale(scale,scale,scale);
   if(this.bank){
    const x=this.vec.x,z=this.vec.z,t=(yaw+s.turn)*PI/180,a=cos(t),b=sin(t);
    const gx=this.bank(x+.5,z)-this.bank(x-.5,z),gz=this.bank(x,z+.5)-this.bank(x,z-.5);
    if(Number.isFinite(gx+gz)&&hypot(gx,gz)<.55)
     s.shadow.setRotationFromEuler(-Math.atan(b*gx+a*gz)*180/PI,0,Math.atan(a*gx-b*gz)*180/PI);
    else s.shadow.setRotationFromEuler(0,0,0);
   }
  }
  this.root.active=true;
 }
 dispose(){
  if(this.dead)return;this.dead=true;
  this.offBell?.();this.offBell=null;
  director.off(Director.EVENT_BEFORE_DRAW,this.align,this);
  for(const s of this.slots)s.restore();
  if(isValid(this.root,true)){this.root.active=false;this.root.destroy();}
  for(const p of this.all){p.m.destroy();p.mat.destroy();}
 }
}
