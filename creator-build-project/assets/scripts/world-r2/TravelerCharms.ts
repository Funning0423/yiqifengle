/** B's mementos. Like TravelerPortrait, all pattern measurements are in
 * millimetres. The hat and the bodice each own their own moving frame. */
import {Color,Material,Mesh,MeshRenderer,Node,gfx,isValid,utils} from 'cc';
import {localNight,onDayNightChange} from '../world-r1/DayNightContract';

type P=[number,number,number];
type Frame=(x:number,y:number,z:number)=>P;
type Sample=[number,number,number,number,number?];
const {sin,cos,PI,min,max,abs}=Math, tau=2*PI;

// The boater in TravelerPortrait replaces the imported hat. Pin to its
// actual oval and crown taper, on the side opposite the pear blossom.
function hat(angle:number,height:number,paper=false):Frame{
 return (x,y,z)=>{
  const h=height+y/1.19,a=angle+x/112;
  const silk=109+min(6,max(0,(31-h)*2/9));
  // Wide folds of stiff paper are tangent to the straw. Bending the tips
  // around its radius would bury the middle of the straight leading edge.
  const r=(silk-min(5,max(0,h-35)*.154)+.8+z)/(paper?cos(x/112):1);
  const X=r*sin(a),Z=r*.956*cos(a);
  const ripple=(5.4*cos(3*a+.51)+3.4*sin(2*a))*(r/192)**3*.5;
  return [X,170+h*1.19-.068*X+.064*Z+ripple,Z-8];
 };
}
// Chest origin y=1297.948. On the ivory panel at x=41 the front is
// z=95 at y=35. Keep the pin below the collar and inside the armhole.
const bodice:Frame=(u,v,h)=>{
 const x=41+u,y=34+.924*v+.38*h;
 const surface=95.2-.385*(y-34)-.122*u-.0034*u*u-.36*max(0,y-45);
 return [x,y,surface+2.2+h*1.08];
};

class Silk {
 positions:number[]=[];colors:number[]=[];indices:number[]=[];
 private readonly frame:Frame;
 constructor(f:Frame){this.frame=f;}
 point(x:number,y:number,z:number,c:number,k=1){
  const [X,Y,Z]=this.frame(x,y,z),i=this.positions.length/3;
  this.positions.push(.001*X,.001*Y,.001*Z);
  this.colors.push(min(1,(c>>16)*k/255),min(1,(c>>8&255)*k/255),min(1,(c&255)*k/255),1);
  return i;
 }
 patch(n:number,m:number,sample:(u:number,v:number)=>Sample){
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const p=this.point(...sample(i/n,j/m));
   if(i&&j)this.indices.push(p-n-2,p-n-1,p,p-n-2,p,p-1);
  }
 }
 panel(c:number,...points:P[]){
  const i=this.positions.length/3;
  for(const p of points)this.point(...p,c);
  for(let j=2;j<points.length;j++)this.indices.push(i,i+j-1,i+j);
 }
 // Slightly undercut along the edge so a fold reads from the side too.
 fold(c:number,edge:number,depth:number,...front:P[]){
  const back=front.map(([x,y,z]):P=>[x,y,z-depth]);
  this.panel(edge,...back);this.panel(c,...front);
  for(let j=0;j<front.length;j++){
   const k=(j+1)%front.length;
   this.panel(edge,back[j],back[k],front[k],front[j]);
  }
 }
 bead(x:number,y:number,z:number,w:number,h:number,d:number,c:number,n=9,m=5){
  this.patch(n,m,(u,v)=>{
   const t=tau*u,f=PI*(v-.5),a=sin(t)*cos(f),b=sin(f),e=cos(t)*cos(f);
   return [x+w*a,y+h*b,z+d*e,c,.84+.18*b+.11*e-.105*a];
  });
 }
 pearl(x:number,y:number,z:number,s:number){
  this.bead(x,y,z,s,s,.52*s,0xf2ae43,12);
  this.bead(x,y+.05*s,z+.29*s,.78*s,.76*s,.49*s,0x168f99,12);
  this.bead(x-.22*s,y+.31*s,z+.69*s,.26*s,.21*s,.097*s,0xe7fff2,7,4);
 }
}

function tabs(g:Silk,s:number){
 for(const side of [-1,1]){
  g.patch(8,6,(u,v)=>{
   const t=2*v-1,x=side*s*(6+8*u+(5.1+4*u)*t+4*u*u);
   const y=s*(1-32*u+6.4*u*u*(1-abs(t))+.8*t);
   const z=2.05+s*(1.4*sin(u*PI)+.86*t*t+.44*t);
   return [x,y,z,abs(t)>.84?0x115563:t<-.21?0x248e91:0x31b8ad,.9+.13*t+.1*sin(PI*u)];
  });
 }
}
function bow(g:Silk,red=false){
 const s=red ? .58 : 1,base=red?17:4;
 for(const side of [-1,1]){
  g.patch(12,12,(u,v)=>{
   const t=v*tau,fold=sin(PI*u),w=cos(t);
   const x=side*s*(3.7+32*u+2.3*u*w);
   const y=base+s*(6.6*u+(3.4+9.6*u+2.8*fold)*w);
   const z=6.2+s*((2+3.4*fold)*sin(t)+.9*u);
   const color=red?(w<-.4?0xa93830:0xe4553d):(w<-.56?0x16566d:side<0?0x25b8af:0x169c9a);
   return [x,y,z,color,.91+.24*w+.19*sin(t)+.05*u];
  });
  // A turned hem picks up a thin, warm thread near the rim.
  g.patch(2,9,(u,v)=>{
   const t=PI*v,w=cos(t),x=side*s*(34.4+1.5*u+2.25*w);
   return [x,base+s*(6.6+12.96*w),6.2+s*(1.36+2.96*sin(t)),red?0xfa9a54:0x91e2c6];
  });
 }
 g.pearl(0,base+1,8.2,red?5.15:9.36);
}
function ribbon(g:Silk){
 g.bead(0,5,1.6,5.6,5.3,5.2,0x94643c);
 tabs(g,1);bow(g);
}

function plane(g:Silk){
 const tip:P=[42,29,6],left:P=[-42,5,4],fold:P=[-20,-5,9];
 const keel:P=[-17,-19,5],ridge:P=[-10,-3,13],wing:P=[13,-26,4.5];
 g.fold(0xfff4d6,0xd78838,1.8,left,tip,fold);
 g.fold(0x7cabb8,0x47667b,1.5,fold,tip,keel);
 g.fold(0x426882,0x374b65,1.3,keel,tip,ridge);
 g.fold(0xfffdf0,0xe7a03e,1.9,ridge,tip,wing);
 // Put the ink just above the folded paper, including the two coral tips.
 const lerp=(a:P,b:P,k:number,lift=.55):P=>[
  a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k+lift];
 g.panel(0xe56c49,lerp(left,tip,.12),lerp(left,tip,.19),lerp(left,fold,.66),lerp(left,fold,.39));
 g.panel(0xe67446,lerp(wing,tip,.12),lerp(wing,tip,.21),lerp(wing,ridge,.34),lerp(wing,ridge,.2));
 g.panel(0x9ccdd2,lerp(ridge,wing,.25),lerp(ridge,tip,.78),lerp(ridge,wing,.36));
 g.bead(-7,7,1.25,4.6,3.61,5.1,0xa77239);
}
function bells(g:Silk){
 g.bead(0,17,2.5,4.5,4.2,5.6,0x995531);
 for(const side of [-1,1]){
  const x=14.7*side,y=side===1?-1:-5;
  // Woven suspension loop inside the knot.
  g.patch(7,6,(u,v)=>{
   const t=tau*v;
   return [x*sin(PI*u*.5)+1.75*cos(t),19+(y+9-19)*u*u,6.1+3*u+1.75*sin(t),0xbe5241];
  });
  const rows=[
   [12,0,0xe69c38],[10.6,5.5,0xffdd7a],[7.8,8.6,0xffbd46],[2.7,10.3,0xe58628],
   [-4.8,11.2,0xffc444],[-7.4,13.3,0xc16221],[-8.1,13.8,0xffdc74],
   [-9.8,13.6,0xffb53b],[-10.9,12.1,0x9b4825],[-9.8,10.7,0x7c4227],[-6.6,0,0x6c402c]
  ];
  g.patch(14,rows.length-1,(u,v)=>{
   const [h,r,c]=rows[Math.round(v*(rows.length-1))],t=tau*u;
   return [x+r*sin(t),y+h,10.83+.67*r*cos(t),c,.89+.12*cos(t)-.16*sin(t)];
  });
  g.bead(x,y-11,11.92,3.32,3.45,2.8,0xf1a638);
  g.bead(x-4.4,y+4.8,16.62,1.95,3.48,1.28,0xfff2ae,7,4);
 }
 bow(g,true);
}
function crown(g:Silk){
 g.bead(0,-5,1.4,5.5,5.4,5.2,0x956537);
 const top:P=[0,27,5.5],centre:P=[0,-9,9];
 for(const side of [-1,1]){
  const point:P=[side*30,16,3.6],notch:P=[side*14,5.6,7.4],foot:P=[side*21,-13,3.4];
  g.fold(side<0?0xffe378:0xf5ad35,0xb4732a,2,centre,top,notch);
  g.fold(0xffc641,0xa7602c,2,centre,notch,foot);
  g.fold(side<0?0xffee9c:0xffd563,0xab5c2d,2,foot,notch,point);
  g.bead(side*30,16,4.56,4.06,4.06,3.6,0xffdd7d,8,4);
 }
 g.pearl(0,25,6,4.88);
 // A crescent of soft enamel clouds in front of the three points.
 for(const [x,y,r] of [[-24,-8,10.7],[23,-6.8,11.9],[-10,-5,14.8],[7,-4.6,15.25]]){
  g.patch(12,7,(u,v)=>{
   const t=tau*u,f=PI*(v-.5),l=cos(f)*sin(t),w=sin(f),d=cos(f)*cos(t);
   return [x+r*l,y+.82*r*w,8.8+.56*r*d,w<-.32?0x83a8b8:w<0?0xc5e5dd:0xfff9e2,
    .92+.079*w-.075*l+.097*d];
  });
 }
 g.bead(0,-16,12.6,23.4,4.91,4.3,0xf9bc43,14);
 g.pearl(0,-15,15.5,5.73);
}
function star(g:Silk){
 g.bead(0,2,3,6.7,5.6,8.6,0x94613d);
 tabs(g,.87);
 const ring=[0xffcb43,0xfff2a0,0xe9912b,0xffca4a,0xf0a43a,
  0xffc03e,0xffdc69,0xfff0b2,0xf2ad32,0xffe798];
 const ray=(i:number):P=>{
  const t=tau*i/10,r=i%2?11.9:26.4;
  return [r*sin(t),2+r*cos(t),i%2?5.8:4.08];
 };
 for(let i=0;i<10;i++)g.fold(ring[i],0xad5e32,2.45,[0,2,11.8],ray(i),ray(i+1));
 g.pearl(0,2,11,7.15);
}
const patterns={
 seaRibbon:{title:'海风缎带',frame:hat(1.02,44),cut:ribbon},
 paperPlane:{title:'纸飞机',frame:hat(.94,43,true),cut:plane},
 pairedBells:{title:'双铃铛',frame:hat(1.06,37),cut:bells},
 cloudCrown:{title:'云朵冠',frame:hat(.84,53),cut:crown},
 starBrooch:{title:'星光胸针',frame:bodice,cut:star},
};
type Charm=keyof typeof patterns;
type Wardrobe={set:(charm:string|null)=>void;dispose:()=>void;watch:(fn:Watcher)=>()=>void};
type Watcher=(id:Charm|null)=>void;
const wearers=new WeakMap<Node,Wardrobe>();

function pin(actor:Node,id:Charm){
 const tree:Node[]=[actor];
 for(let i=0;i<tree.length;i++)tree.push(...tree[i].children);
 const body=tree.find(n=>n.name==='LOD0_G2_BODY');
 const root=id==='starBrooch'?tree.find(n=>n.name==='chest'&&n.parent?.name==='spine'):
  tree.find(n=>n.name==='head'&&n.parent?.name==='neck')?.getChildByName('风过发梢');
 if(!root||!body||!isValid(root,true)||!isValid(body,true))return null;
 const pattern=patterns[id],shape=new Silk(pattern.frame);
 pattern.cut(shape);
 const node=new Node('随风纪念 · '+pattern.title);
 let mat:Material|null=null,mesh:Mesh|null=null,freed=false,unsubscribe=()=>{};
 const release=()=>{
  if(freed)return;
  freed=true;unsubscribe();
  if(mesh&&isValid(mesh,true))mesh.destroy();
  if(mat&&isValid(mat,true))mat.destroy();
  mesh=null;mat=null;
 };
 const remove=()=>{
  if(isValid(node,true)){
   node.active=false;node.removeFromParent();node.destroy();
  }
  release();
 };
 try{
  node.active=false;node.layer=body.layer;
  node.once(Node.EventType.NODE_DESTROYED,release);
  mat=new Material();
  mat.initialize({effectName:'builtin-unlit',defines:{USE_VERTEX_COLOR:true},
    states:{rasterizerState:{cullMode:gfx.CullMode.NONE}}});
  const tint=(night:boolean)=>mat?.setProperty('mainColor',night?new Color(240,224,213):new Color(255,253,249));
  tint((globalThis as any).__windHost?.night?.()??localNight(new Date()));
  unsubscribe=onDayNightChange(mode=>tint(mode==='night'));
  mesh=utils.createMesh(shape,undefined,{calculateBounds:true});
  const r=node.addComponent(MeshRenderer);r.mesh=mesh;r.setSharedMaterial(mat,0);
  r.shadowCastingMode=MeshRenderer.ShadowCastingMode.OFF;
  r.receiveShadow=MeshRenderer.ShadowReceivingMode.OFF;
  root.addChild(node);node.active=true;
  return {node,id,remove};
 }catch(error){remove();throw error;}
}

/** Call after bindVisual. Nothing is built until the saved selection arrives.
 * The existing joint (including the boater's secondary motion) drives the
 * entire piece. No animation clock or modification to the actor materials. */
export function mountTravelerCharms(actor:Node):Wardrobe{
 const previous=wearers.get(actor);if(previous)return previous;
 let current:ReturnType<typeof pin>=null,desired:Charm|null=null;
 const observers=new Set<Watcher>();
 let closed=false,changing=false;
 function set(value:string|null){
  if(closed)return;
  desired=value&&Object.prototype.hasOwnProperty.call(patterns,value)?value as Charm:null;
  if(changing)return;
  changing=true;
  try{
   while(!closed){
    const id=desired;
    if(current&&current.id===id&&isValid(current.node,true))break;
    const old=current;current=null;old?.remove();
    if(closed||!isValid(actor,true))break;
    if(id!==desired)continue;
    if(!id)break;
    const next=pin(actor,id);
    if(closed)next?.remove();else current=next;
    if(id===desired)break;
   }
  }catch(error){console.warn('[TravelerCharms] pin left off',String(error));}
  finally{
   changing=false;
   for(const sync of observers)sync(current?.id??null);
  }
 }
 function watch(fn:Watcher){
  if(closed)return ()=>{};
  observers.add(fn);fn(current?.id??null);
  return ()=>{observers.delete(fn);};
 }
 function dispose(){
  if(closed)return;
  closed=true;desired=null;wearers.delete(actor);
  for(const sync of observers)sync(null);
  observers.clear();
  if(isValid(actor,true))actor.off(Node.EventType.NODE_DESTROYED,dispose);
  const old=current;current=null;old?.remove();
 }
 const result={set,dispose,watch};
 if(isValid(actor,true)){
  actor.once(Node.EventType.NODE_DESTROYED,dispose);wearers.set(actor,result);
 }else closed=true;
 return result;
}

/** Board cameras draw a frozen copy. It must own its pin, since replacing
 * the original pin also releases its private mesh and material. Call after
 * morph/material synchronisation, so renderer ordering is still identical. */
export function mirrorTravelerCharms(source:Node,copy:Node):()=>void{
 const queue=[source];
 let owner:Wardrobe|undefined;
 for(let i=0;i<queue.length;i++){
  owner=wearers.get(queue[i]);if(owner)break;
  queue.push(...queue[i].children);
 }
 if(!owner)return ()=>{};
 for(const r of copy.getComponentsInChildren(MeshRenderer)){
  const n=r.node;
  if(!n.name.startsWith('随风纪念 · '))continue;
  n.active=false;n.removeFromParent();n.destroy();
 }
 const guest=mountTravelerCharms(copy);
 const detach=owner.watch(guest.set);
 let done=false;
 function stop(){
  if(done)return;done=true;detach();guest.dispose();
  if(isValid(copy,true))copy.off(Node.EventType.NODE_DESTROYED,stop);
 }
 copy.once(Node.EventType.NODE_DESTROYED,stop);
 return stop;
}
