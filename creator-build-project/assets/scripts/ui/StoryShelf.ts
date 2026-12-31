import {Camera, Color, director, Director, Graphics, isValid, Material, Mesh, MeshRenderer, Node, Rect, RenderTexture, Size, Sprite, SpriteFrame, UITransform, utils} from 'cc';
import {keepsakeInk,wind} from '../region/StageKeepsakes';
import {storyObject} from './StoryObjects';
import {bagObject} from './BagObjects';
import {pocketIsland} from './PocketIslands';
import {reducedMotion} from './UiPrefs';
import type {PopupPanel} from './PopupKit';

/** One small orthographic pass for the visible dialog. The models are
 * rendered side by side so that a second button needs no extra camera.
 * The pass sleeps when the objects have settled. No capture of the game
 * view, delayed image requests or separate pointer handlers. */
const types=['home','next','restart','play','bag','gear','accept','decline'];
const names:Record<string,string>={
 AudioMusic:'notes',AudioSound:'sound',BagHandle:'bag',RestartSign:'restart',Stay:'decline',Restart:'accept',
 Home:'home',Next:'next',Replay:'restart',Resume:'play',Accept:'accept',GotIt:'accept',
 'Tile-重来':'restart','Tile-行囊':'bag','Tile-设置':'gear',
};
const size=144,layer=1<<15;
type Figurine={node:Node;texture:SpriteFrame;age:number;pressed:number};
const shelves=new WeakMap<PopupPanel,Shelf>();
// Panel roots can coexist during a modal transition. Their orthographic
// lenses sit on the same render layer. Give each live shelf its own row,
// including the frames before a closing panel is actually destroyed.
const rows=new Set<number>();
function reserveRow(){
 let i=0;while(rows.has(i))i++;rows.add(i);return i;
}
class Shelf{
 private stage=new Node('SeatOfTheWind');
 private row=-1;
 private paint:Material;
 private camera:Camera;
 private strip:RenderTexture;
 private meshes:Mesh[]=[];
 private active=new Map<string,Figurine>();
 private sprites:Sprite[]=[];
 private quiet=reducedMotion();
 private warm=0;
 private settled=false;
 private live=false;
 private disposed=false;
 private off=()=>{if(this.live){director.off(Director.EVENT_BEFORE_DRAW,this.render);this.live=false;}};
 constructor(private panel:PopupPanel){
  try{
   const scene=director.getScene();if(!scene)throw Error('Missing scene');
   const stage=this.stage;stage.active=false;stage.layer=layer;
   this.row=reserveRow();scene.addChild(stage);stage.setPosition(7000,6100+this.row*6,-7500);
   this.paint=keepsakeInk();
   const cn=new Node('CabinetLens');cn.layer=layer;stage.addChild(cn);
   cn.setPosition(types.length-1,0,5);
   const c=this.camera=cn.addComponent(Camera);c.enabled=false;c.usePostProcess=false;
   c.projection=Camera.ProjectionType.ORTHO;c.priority=36;c.visibility=layer;
   c.clearColor=new Color(0,0,0,0);c.clearFlags=Camera.ClearFlag.SOLID_COLOR;
   c.near=.1;c.far=8;c.orthoHeight=1;
   const rt=this.strip=new RenderTexture();rt.reset({width:size*types.length,height:size});rt.setFilters(2,2);
   c.targetTexture=rt;stage.active=true;
   // The bag stays mounted, hidden, while the child rehearses. A release
   // can coincide with hiding it, leaving the final tilt frame undrawn.
   if(['BagPanel','JourneyPanel','ChapterPanel'].includes(panel.options.name))panel.onTick(()=>{
    if(!this.disposed&&!this.live&&!this.settled&&panel.root.activeInHierarchy)this.wake();
   });
   panel.root.once(Node.EventType.NODE_DESTROYED,this.close);
   director.once(Director.EVENT_BEFORE_SCENE_LAUNCH,this.close);
  }catch(err){this.close();throw err}
 }
 private render=()=>{
  if(this.disposed||!isValid(this.panel.root,true)||!isValid(this.camera,true)){this.close();return;}
  if(!this.panel.root.activeInHierarchy||this.settled){
   this.camera.enabled=false;this.off();return;
  }
  let playing=++this.warm<3;
  const dt=Math.max(0,Math.min(.056,director.getDeltaTime()));
  for(const [kind,k] of this.active){
   k.age+=dt;
   const t=this.quiet?1:Math.min(1,k.age/.46);
   const settle=(1-t)**2*Math.cos(6.5*t);
   if(t<1)playing=true;
   if(kind.startsWith('goal-'))continue;
   if(kind.startsWith('palm-')){
    k.node.setRotationFromEuler(5*settle-6*k.pressed,8*settle+8*k.pressed,2*settle);
    continue;
   }
   const rest=kind==='home'?-10:kind==='bag'?7:-3;
   k.node.setRotationFromEuler(-3+settle*18-k.pressed*9,rest-settle*28,(kind==='home'?0:-1)+settle*7+k.pressed*4);
  }
  this.camera.enabled=true;this.settled=!playing;
 };
 private wake(){
  if(this.disposed)return;
  this.settled=false;this.warm=0;
  if(!this.live){this.live=true;director.on(Director.EVENT_BEFORE_DRAW,this.render);}
 }
 add(face:Node,kind:string,width:number,figure?:NonNullable<ReturnType<typeof storyObject>>){
  let f=this.active.get(kind);
  if(!f){
   const geo=figure||storyObject(kind);if(!geo?.indices.length||this.active.size>=types.length)return false;
   if(!figure&&this.panel.options.name==='SettingsPanel'&&(kind==='notes'||kind==='sound')){
    // On pale glass, use the same silhouette in dark turquoise enamel.
    for(let i=0;i<geo.colors.length;i+=4){
     const c=geo.colors,q=.48*c[i]+.36*c[i+1]+.16*c[i+2];
     c[i]=.049+.134*q;c[i+1]=.109+.328*q;c[i+2]=.14+.314*q;
    }
   }
   const mesh=utils.createMesh(geo,undefined,{calculateBounds:true});this.meshes.push(mesh);
   const n=new Node('Carving-'+kind);n.layer=layer;this.stage.addChild(n);
   // First free slot, including up to four goal figures beside restart and home.
   const i=this.active.size;
   n.setPosition(2*i,0,0);
   const r=n.addComponent(MeshRenderer);r.mesh=mesh;r.setSharedMaterial(this.paint,0);
   r.shadowCastingMode=MeshRenderer.ShadowCastingMode.OFF;r.receiveShadow=MeshRenderer.ShadowReceivingMode.OFF;
   const tex=new SpriteFrame();tex.reset({texture:this.strip,rect:new Rect(size*i,0,size,size),originalSize:new Size(size,size)});tex.packable=false;
   f={node:n,texture:tex,age:0,pressed:0};this.active.set(kind,f);
  }
  const n=new Node('StoryObject');n.layer=face.layer;face.addChild(n);
  const ui=n.addComponent(UITransform),sprite=n.addComponent(Sprite);
  sprite.sizeMode=Sprite.SizeMode.CUSTOM;sprite.spriteFrame=f.texture;ui.setContentSize(width,width);
  this.sprites.push(sprite);
  this.panel.tint.sprite(sprite,'ui');
  if(!this.quiet&&!figure){
   const on=()=>{if(this.disposed)return;f!.pressed=1;this.wake();};
   const off=()=>{if(!f!.pressed||this.disposed)return;f!.pressed=0;this.wake();};
   const b=face.parent!;
   b.on(Node.EventType.TOUCH_START,on);b.on(Node.EventType.TOUCH_CANCEL,off);
   b.on(Node.EventType.TOUCH_END,off);
  }
  this.wake();return true;
 }
 grip(kind:string,down:boolean){
  if(this.disposed||this.quiet)return;
  const f=this.active.get(kind);
  if(f&&f.pressed!==Number(down)){f.pressed=Number(down);this.wake();}
 }
 private close=()=>{
  if(this.disposed)return;
  this.disposed=true;this.off();shelves.delete(this.panel);rows.delete(this.row);this.row=-1;
  director.off(Director.EVENT_BEFORE_SCENE_LAUNCH,this.close);
  if(isValid(this.camera,true)){this.camera.enabled=false;this.camera.targetTexture=null;}
  for(const s of this.sprites)if(isValid(s,true))s.spriteFrame=null;
  if(isValid(this.stage,true)){this.stage.active=false;this.stage.destroy();}
  for(const o of this.active.values())o.texture.destroy();
  for(const m of this.meshes)m.destroy();
  this.paint?.destroy();this.strip?.destroy();
 };
}
/** Bag handle + five tools + at most two chest slots use one existing
 * strip. Feedback comes from pressable's owner, including its cancel path.
 * Two boxes can share a page without responding to each other's pointer. */
export function seatBagObject(p:PopupPanel,holder:Node,kind:string,w:number,empty=false,slot=0,y=0):((down:boolean)=>void)|undefined{
 if(!isValid(holder,true))return;
 try{
  const figure=bagObject(kind,empty);
  if(!figure)return;
  let shelf=shelves.get(p);
  if(!shelf){shelf=new Shelf(p);shelves.set(p,shelf);}
  const id='palm-'+kind+'-'+slot;
  if(!shelf.add(holder,id,w,figure))return;
  holder.getChildByName('StoryObject')!.setPosition(0,y,0);
  return down=>shelf!.grip(id,down);
 }catch(e){console.warn('[bag] miniature fallback',String(e));return;}
}
/** On the island the four map pins are tiny landscapes. The figure is
 * the press surface itself. No 2D input is projected from the 3D strip. */
export function seatPostcard(p:PopupPanel,holder:Node,key:string,w:number,locked=false):((down:boolean)=>void)|undefined{
 if(!isValid(holder,true))return;
 try{
  const id='palm-log-'+key;
  let shelf=shelves.get(p);
  if(!shelf){shelf=new Shelf(p);shelves.set(p,shelf);}
  const figure=storyObject(key)??pocketIsland(key,locked);
  if(!shelf.add(holder,id,w,figure))return;
  return down=>shelf!.grip(id,down);
 }catch(e){console.warn('[book] relief fallback',String(e));return;}
}
/** The lost-round figures occupy unused cells of this same popup strip.
 * Match the top-down view of the instruments without moving game pieces.
 * Their holder never installs a button or borrows the board's camera. */
export function seatObjective(p:PopupPanel,holder:Node,site:string,key:string):boolean{
 if(!site||!key||!isValid(holder,true))return false;
 try{
  const g=wind()?.goalFigure?.(key,site);
  if(!g?.indices.length)return false;
  const positions:number[]=[],lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
  const v=g.positions;
  for(let i=0;i<v.length;i+=3){
   // X is right, Y goes up out of the board, +Z goes towards the player.
   const x=v[i],y=v[i+1],z=v[i+2];
   positions.push(x,.29*y-.957*z,.957*y+.29*z);
   for(let a=0;a<3;a++){
    lo[a]=Math.min(lo[a],positions[i+a]);
    hi[a]=Math.max(hi[a],positions[i+a]);
   }
  }
  const scale=1.71/Math.max(hi[0]-lo[0],hi[1]-lo[1]);
  if(!Number.isFinite(scale))return false;
  for(let j=0;j<positions.length;j++)positions[j]=(positions[j]-(hi[j%3]+lo[j%3])*.5)*scale;
  let shelf=shelves.get(p);
  if(!shelf){shelf=new Shelf(p);shelves.set(p,shelf);}
  return shelf.add(holder,'goal-'+site+'-'+key,96,{positions,indices:g.indices,colors:g.colors});
 }catch(e){console.warn('[journey] goal illustration fallback',String(e));return false;}
}
/** The sprite holder still owns the staggered fall and the reflow. */
export function seatStar(p:PopupPanel,holder:Node,on:boolean,h:number):boolean{
 try{
  let shelf=shelves.get(p);
  if(!shelf){shelf=new Shelf(p);shelves.set(p,shelf);}
  const kind=on?'litStar':'duskStar',model=storyObject(kind);
  return !!model&&shelf.add(holder,'goal-'+kind,h*1.18,model);
 }catch(error){console.warn('[journey] star fallback',String(error));return false;}
}
export function seatObject(p:PopupPanel,button:Node,h:number):boolean{
 // Board Home is the historic requestExit handle. It restores the local
 // scene. Keep the cabin carving for actions that actually go indoors.
 const local=button.name==='Home'&&(p.options.name==='PausePanel'||p.options.name==='ResultPanel');
 const kind=local?'return':names[button.name],face=kind&&button.getChildByName('Face');
 if(!kind||!face||!isValid(face,true)||h<=0)return false;
 const grand=kind==='next'||kind==='play',tile=button.name.startsWith('Tile-');
 const wide=h*(p.options.name==='PausePanel'?(tile?1.022:grand?1.115:1.001):p.options.scenic?(grand?1.38:1.151):tile?.949:grand?.883:.844);
 let n=face.getChildByName('StoryObject');
 if(!n){
  try{
   let shelf=shelves.get(p);
   if(!shelf){shelf=new Shelf(p);shelves.set(p,shelf);}
   if(!shelf.add(face,kind,wide))return false;
   n=face.getChildByName('StoryObject')!;
  }catch(e){console.warn('[journey] carving fallback',String(e));return false;}
 }
 n.getComponent(UITransform)!.setContentSize(wide,wide);n.setPosition(0,.023*h,0);
 for(const q of face.children)if(q!==n&&q.name!=='RaisedGlass')q.active=false;
 // Contact shadow remains on the surface while a model nods on press.
 let shade=face.getChildByName('CarvingShade');
 if(!shade){
  shade=new Node('CarvingShade');shade.layer=face.layer;face.addChild(shade);shade.setSiblingIndex(Math.min(1,n.getSiblingIndex()));
  const g=shade.addComponent(Graphics);
  p.tint.shape(g,(a,_night,alpha)=>{
   for(let j=0;j<6;j++){
    a.fillColor=new Color(57,43,17,Math.round((tile?11:8)*alpha));
    a.ellipse(.018,-.335,.16+.035*j,.026+.009*j);a.fill();
   }
  });
 }
 shade.active=true;shade.setScale(wide,wide,1);
 return true;
}
