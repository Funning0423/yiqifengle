import {filmInset} from './ui/FilmInset';
import {Node,UITransform,Label,Layers,Color,EventTouch,isValid,director} from 'cc';
import {trailGlyph} from './ui/TrailGlyph';
import {reducedMotion} from './ui/UiPrefs';
import {AudioUnlock} from './audio/AudioUnlock';
import {uiNightWeight} from './ui/NightTint';
/** Night text rule shared with the glass sign (cine/night-glass-r4): no backing, warm text, darker warm outline. Day stays 33,45,45,170. */
export const ROOM_HINT_OUTLINE={day:[33,45,45,170],night:[38,24,12,230]} as const;
import {ORBIT_FEEL} from './region/FreeOrbit';
const wrap=(angle:number)=>angle-360*Math.floor((angle+180)/360);
// At yaw -183° the handle is just to the right of centre, with room for the door leaf.
// Ease the last part of the first guided sweep, without a hard limit on free orbit.
export function foyerSweep(turn:number){
 const reach=.54,span=.13;
 return turn<=reach?turn*242:242*(reach+span*(1-Math.exp(-(turn-reach)/span)));
}
type RoomView={angles?:{yaw:number;pitch:number};enabled:boolean;settling:boolean;door:{visible:boolean;x:number;y:number;direction:number}};
type GlassSignTap={busy?:()=>boolean;tap:(x:number,y:number)=>boolean;hit:(x:number,y:number)=>boolean};
type Commands={roomView:(aspect:number)=>RoomView;lookRoom:(dx:number,dy:number)=>boolean;leaveHome:()=>unknown};
/** Plain scene-linked copy: no Button, panel, extra camera, asset load, timer or global input hook.
 * Audio (GGbot 2026-10-11): this full-screen surface swallows every room touch, so it forwards the gesture to GameAudio itself,
 * synchronously, on touch start/end (room-swipe) and before leaving through the door (door-tap). The global first-touch
 * unlock lives in audio/AudioUnlock.ts (wx/canvas/cocos layers); these calls are the in-handler backup. */
export class RoomExploreOverlay {
 private root:Node;private prompt:Label;private guide:Label;private pointer:number|null=null;private start={x:0,y:0};private last={x:0,y:0};private dragged=false;private blocked=false;private width=1;private height=1;private disposed=false;private rect={x:0,y:0,w:0,h:0};private handle={x:0,y:0,visible:false};private outlineQ=-1;
 private startedOn:'sign'|'door'|null=null;private windowId=-1;
 private swipe!:Node; private tick=0;private gentle=false;private guided=false;private approached=false;private settle=0;private firstLook=true;
 private leave:()=>void;
 constructor(parent:Node,private commands:()=>Commands|null,private allowed:()=>boolean,leave:()=>void,private sign:()=>GlassSignTap|null=()=>null){
  this.leave=()=>{AudioUnlock.gesture('door-tap','leave');leave();};
  this.root=new Node('RoomExploreSurface');this.root.layer=Layers.Enum.UI_2D;parent.addChild(this.root);this.root.addComponent(UITransform);this.root.active=false;
  this.prompt=this.text('DoorHandleInvitation','',18,152);this.guide=this.text('RoomLookGuide','',16,260);
  this.swipe=trailGlyph(this.guide.node,'swipe');trailGlyph(this.prompt.node,'touch');this.gentle=reducedMotion();
  this.root.on(Node.EventType.TOUCH_START,this.down,this);this.root.on(Node.EventType.TOUCH_MOVE,this.move,this);this.root.on(Node.EventType.TOUCH_END,this.up,this);this.root.on(Node.EventType.TOUCH_CANCEL,this.cancel,this);
 }
 private text(name:string,text:string,size:number,width:number){const n=new Node(name);n.layer=Layers.Enum.UI_2D;this.root.addChild(n);n.addComponent(UITransform).setContentSize(width,48);const l=n.addComponent(Label);l.string=text;l.fontSize=size;l.lineHeight=size+5;l.color=new Color('#fff2cf');l.horizontalAlign=Label.HorizontalAlign.CENTER;l.verticalAlign=Label.VerticalAlign.CENTER;l.enableOutline=true;l.outlineColor=new Color(33,45,45,170);l.outlineWidth=1;return l;}
 sync(width:number,height:number){if(this.disposed||!isValid(this.root,true))return;this.width=width;this.height=height;this.root.getComponent(UITransform)!.setContentSize(width,height);
  const c=this.commands();let v=c?.roomView(width/height);const enabled=!!v?.enabled&&this.allowed();this.root.active=enabled;
  if(!enabled){this.cancel();this.settle=0;this.firstLook=true;return;}
  if(this.pointer===null&&this.settle&&c&&!this.sign()?.busy?.()){
   const step=this.settle*(1-Math.exp(-Math.min(.05,director.getDeltaTime())/.095));
   this.settle-=step;if(Math.abs(this.settle)<.05)this.settle=0;
   if(!c.lookRoom(step/ORBIT_FEEL.yawPerScreen,0))this.settle=0;
   v=c.roomView(width/height);
  }
  this.handle={x:v!.door.x*width,y:v!.door.y*height,visible:v!.door.visible};
  this.prompt.node.active=v!.door.visible;this.guide.node.active=((globalThis as any).__windCabin?.finished??true)&&!v!.door.visible&&!this.sign()?.busy?.();this.nightOutline();
  if(v!.door.visible){const w=Math.min(152,width-32),h=48;this.prompt.node.getComponent(UITransform)!.setContentSize(w,h);const x=Math.max(w/2+16,Math.min(width-w/2-16,this.handle.x)),y=Math.max(84+filmInset(),Math.min(height-100-filmInset(),this.handle.y+42));
   // Position the fingertip by the projected handle. Only the forgiving
   // invisible tap box needs the old wide text margins.
   const finger=Math.max(21,Math.min(width-21,this.handle.x));
   this.prompt.node.setPosition(finger-width/2,y-height/2,0);
   this.rect={x:x-w/2,y:y-h/2,w,h};}
  else {const dir=v!.door.direction>0?1:-1;
   this.tick+=Math.min(.05,director.getDeltaTime());
   const phase=(this.tick%2.15)/2.15,delta=this.gentle?0:Math.cos(Math.PI*Math.min(1,Math.max(0,(phase-.16)*1.9)))*22;
   this.swipe.setScale(dir,1,1);this.swipe.setPosition(dir*(26+delta),0);
   this.guide.node.active=this.guide.node.active&&this.pointer===null&&this.firstLook&&(this.gentle||phase<.88);
   // On short phones the cropped foreground puts the leftward arrow on the
   // forward shoe. Keep its whole sweep in the open floor between the boots and stool.
   const edge=filmInset(),short=Math.min(1,Math.max(0,(edge-19)/34));
   this.guide.node.setPosition(dir*Math.min(51,.13*width)*short,-height/2+54+edge-15*short,0);this.rect={x:0,y:0,w:0,h:0};}
 }
 private nightOutline(){const w=uiNightWeight(),q=Math.round(w*255);if(q===this.outlineQ)return;const first=this.outlineQ<0;this.outlineQ=q;if(first&&q===0)return;const D=ROOM_HINT_OUTLINE.day,N=ROOM_HINT_OUTLINE.night,c=new Color(...[0,1,2,3].map(i=>Math.round(D[i]+(N[i]-D[i])*w)) as [number,number,number,number]);for(const l of [this.prompt,this.guide])if(isValid(l,true))l.outlineColor=c;}
 private down(e:EventTouch){
  AudioUnlock.gesture(this.onDoor(e)?'door-tap':'room-swipe','touchstart');
  if(!this.root.active||!this.allowed()||this.sign()?.busy?.())return;
  const id=e.getID();if(id===null)return;
  if(this.pointer!==null||e.getAllTouches().length>1){this.blocked=true;return;}
  this.settle=0;const p=e.getUILocation(),s=e.getLocation();
  this.pointer=id;this.windowId=e.windowId;this.start={x:p.x,y:p.y};this.last={...this.start};this.dragged=false;
  this.startedOn=this.sign()?.hit(s.x,s.y)?'sign':this.onDoor(e)?'door':null;
  this.guided=this.firstLook&&!this.handle.visible;
  this.approached=!this.handle.visible;
 }
 private move(e:EventTouch){
  if(e.getID()!==this.pointer||this.blocked)return;
  const c=this.commands();if(e.windowId!==this.windowId||!this.allowed()||!c?.roomView(this.width/this.height).enabled){this.cancel();return;}
  const p=e.getUILocation();
  if(!this.dragged){
   if(Math.hypot(p.x-this.start.x,p.y-this.start.y)<=8)return;
   this.dragged=true;this.firstLook=false;
   this.guided=this.guided&&this.start.x-p.x>Math.abs(this.start.y-p.y);
  }
  const dx=this.guided?(foyerSweep((this.start.x-this.last.x)/this.width)-foyerSweep((this.start.x-p.x)/this.width))/ORBIT_FEEL.yawPerScreen:(p.x-this.last.x)/this.width;
  c.lookRoom(dx,(p.y-this.last.y)/this.height);
  this.last={x:p.x,y:p.y};
 }
 private up(e:EventTouch){
  AudioUnlock.gesture(this.onDoor(e)?'door-tap':'room-swipe','touchend');
  if(e.getID()!==this.pointer){if(e.getAllTouches().length===0)this.cancel();return;}
  const p=e.getUILocation(),s=e.getLocation(),v=this.commands()?.roomView(this.width/this.height);
  const valid=!this.blocked&&e.windowId===this.windowId&&this.allowed()&&v?.enabled&&!this.sign()?.busy?.();
  const still=valid&&!this.dragged&&Math.hypot(p.x-this.start.x,p.y-this.start.y)<=8;
  const target=this.startedOn;
  if(valid&&this.dragged&&this.approached&&v?.angles&&Math.abs(p.x-this.start.x)>Math.abs(p.y-this.start.y)){
   const gap=wrap(-183-v.angles.yaw);
   if(Math.abs(gap)<22)this.settle=gap;
  }
  this.cancel();
  if(!still)return;
  if(target==='sign'&&this.sign()?.tap(s.x,s.y)){AudioUnlock.gesture('door-tap','leave');return;}
  if(target==='door'&&this.handle.visible&&this.onDoor(e)&&!this.sign()?.hit(s.x,s.y))this.leave();
 }
 /** Same door-handle hit area as up(): rect or within 28 px of the handle, door on screen. */
 private onDoor(e:EventTouch){try{const p=e.getUILocation(),r=this.rect,g=e.getLocation();if(this.sign()?.hit(g.x,g.y))return true;return this.handle.visible&&((p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h)||Math.hypot(p.x-this.handle.x,p.y-this.handle.y)<=28);}catch{return false;}}
 private cancel(){this.startedOn=null;this.pointer=null;this.dragged=false;this.blocked=false;}
 diagnostics(){return {visible:this.root.active,doorVisible:this.handle.visible,prompt:this.prompt.string,handle:{...this.handle},rect:{...this.rect},dragging:this.dragged,buttonless:true};}
 dispose(){if(this.disposed)return;this.disposed=true;this.cancel();if(isValid(this.root,true)){this.root.off(Node.EventType.TOUCH_START,this.down,this);this.root.off(Node.EventType.TOUCH_MOVE,this.move,this);this.root.off(Node.EventType.TOUCH_END,this.up,this);this.root.off(Node.EventType.TOUCH_CANCEL,this.cancel,this);this.root.destroy();}}
}

