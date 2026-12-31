import {filmInset} from '../ui/FilmInset';
import { Node, UITransform, Graphics, Color, Label, Layers, UIOpacity, isValid } from 'cc';
import { ManagedToolArt } from '../ManagedToolArt';
import { BoardArt } from '../ui/BoardArt';
import { PopupStack } from '../ui/PopupKit';
import { openBag, openSettings, openUpdate } from '../ui/CommonPanels';
import { UpdatePromptGate } from '../ui/UpdatePromptCore';
import { CHAPTERS, openRest } from '../ui/IslandPanels';
import { openPocketBook, openPocketPage } from '../ui/PocketPages';
import { allowsPassage, type Stop, type Book, type Passage } from './PocketRoute';
import { setLastRegion } from '../ui/UiPrefs';
import { warmButton } from '../WarmButton';
import { boardSafeInsets } from '../ui/BoardLayout';
import { applyJourneyNavigationSkin, type JourneyNavigationRole } from '../ui/JourneyNavigationSkin';
import { emitPropTap, type PropTapTarget } from './IslandPropTaps';
import { propButtonLayout } from './IslandPropsLayout';
const TAP_TARGET:Record<string,PropTapTarget>={bag:'bag',journal:'book',settings:'settings'};

type Options={prewarm?:(region:string)=>void;invoke:(fn:()=>any)=>void;mainlineStatus:()=>any;wearCharm?:(next:string|null)=>boolean;gates:()=>any;continueJourney:()=>any;enterRegion:(id:string)=>any;enterR4:()=>any;enterSkycity:()=>any;returnHome:()=>any;toggleDayNight:()=>any;dayNight:()=>any};
type Page='bag'|'journal'|'settings'|'rest'|'update'|'tide'|'meadow'|'sky'|'lake';
export { CHAPTERS };
/** Island presentation only. Closed: three compact utilities (bag / journey book / full settings). Regions are chapters
 * in the journey book, never a second wall of island buttons. The island rest opens from the cabin (openRest).
 * Every dialog is a lite popup (ui/PopupKit); providers retain every gate and write. */
export class IslandJourneyOverlay {
 private root:Node;private dock:Node;private layer:Node;private popups:PopupStack;private toolArt:ManagedToolArt;private lastMs=0;
 private buttons:Node[]=[];private turnInset=-1;private width=0;private height=0;private enabled=false;private dead=false;private page:Page|null=null;private deferred=false;private serial=0;private shown:Page|null=null;private safe:any=null;private safeKey='';
 private updateGate=new UpdatePromptGate();private propMode=false;
 constructor(parent:Node,private options:Options){
  this.root=this.box('IslandJourneyOverlay',parent,0,0,1,1);this.root.active=false;
  this.dock=this.box('IslandUtilityDock',this.root,0,0,1,1);
  for(const [role,name] of [['bag','行囊'],['journal','旅程册'],['settings','设置']] as [JourneyNavigationRole,string][]){
   const n=this.box('Island-'+role,this.dock,0,0,64,64),surface=warmButton(n,64,64,true),l=this.text(n,name,0,-20,12,60);surface.addContent(l.node);applyJourneyNavigationSkin(n,role,64,64);
   // T9: press/confirm for IslandPropTaps (click sounds, T0 marks); the action itself is unchanged.
   const target=TAP_TARGET[role],blocked=()=>!this.enabled||this.dead||!!this.page;n.on(Node.EventType.TOUCH_START,()=>emitPropTap(target,'press',blocked()));
   surface.bind(()=>{const b=blocked();emitPropTap(target,'confirm',b);if(b)return false;this.open(role as Page);});this.buttons.push(n);
  }
  this.layer=this.box('IslandPopups',this.root,0,0,1,1);
  this.popups=new PopupStack(this.layer,()=>({width:this.width||1,height:this.height||1,safeInsets:this.safe||undefined}));/* r5 P3: region pages clear the safe area + capsule (insets cached per size, see sync) */
  this.toolArt=this.root.addComponent(ManagedToolArt);this.toolArt.initialize(()=>{});void BoardArt.shared().load('popup');void BoardArt.shared().load('r2');void BoardArt.shared().load('r3');
 }
 sync(width:number,height:number,enabled:boolean){
  if(this.dead||!isValid(this.root,true))return;const lip=filmInset(),resized=width!==this.width||height!==this.height||lip!==this.turnInset;this.turnInset=lip;this.enabled=enabled;this.root.active=enabled;
  if(!enabled){this.updateGate.tick(0,null,{islandHome:false,popupOpen:false,board:true,transition:true});this.close();return;}
  const now=Date.now(),dt=this.lastMs?Math.min(.1,(now-this.lastMs)/1000):0;this.lastMs=now;this.popups.update(dt);if(this.page&&!this.popups.any()&&!this.deferred)this.page=null;if(!this.page&&!this.dock.active)this.dock.active=true;
  // System-panels §3: update popup only at a quiet island-home moment (overlay enabled = island, not board/transition/busy).
  const upd=(globalThis as any).__qfUpdate;if(this.updateGate.tick(dt,upd,{islandHome:true,popupOpen:!!this.page||this.popups.any(),board:false,transition:false}))this.open('update');
  this.width=width;this.height=height;if(!resized)return;{const k=width+'x'+height;if(k!==this.safeKey){this.safeKey=k;try{this.safe=boardSafeInsets(width,height);}catch{this.safe=null;}}}/* once per size, never per frame */this.root.getComponent(UITransform)!.setContentSize(width,height);const portrait=width<height,bottom=portrait?34:20,gap=Math.min(100,(width-48)/3);
  if(this.propMode)this.layoutProps();else this.buttons.forEach((n,i)=>n.setPosition(portrait||width<568?(i-1)*gap:width/2-56+(i-2)*84,-height/2+bottom+38,0));
  this.layer.getComponent(UITransform)!.setContentSize(width,height);this.popups.layout();
 }
 isOpen(){return !this.dead&&this.page!==null;}
 /** True once the host has enabled the overlay for an island frame (open() is a no-op before that). */
 ready(){return !this.dead&&this.enabled&&isValid(this.root,true);}
 /** The page whose panel is actually on screen (set in the same callback that builds it; cleared on close). This is the real
  *  panel-open signal for tests/hooks: it covers the deferred journey_ui bundle load and the enabled gate. */
 shownPage(){return !this.dead&&this.page!==null&&this.popups.any()?this.shown:null;}
 /** Public open for hooks: false when the overlay is not ready or another page is open (never queues). */
 openPage(page:Page){if(!this.ready()||this.page)return false;this.open(page);return true;}
 /** 海岛小憩: opened by tapping the cabin (Boot / IslandHomeInteraction). */
 openRest(){if(this.dead||!this.enabled||this.page)return false;this.open('rest');return true;}
 /** T9: true while the three utilities are on screen (the 3D props follow this). */
 dockVisible(){return !this.dead&&this.enabled&&this.page===null&&isValid(this.dock,true)&&this.dock.active&&this.root.active;}
 /** The models replace their flat captions without changing the hit targets. */
 setPropMode(on:boolean){
  if(this.dead||on===this.propMode)return;this.propMode=on;
  this.buttons.forEach(n=>{const o=n.getComponent(UIOpacity)||n.addComponent(UIOpacity);o.opacity=on?0:255;if(!on)n.getComponent(UITransform)!.setContentSize(64,64);});
  const w=this.width,h=this.height;this.width=0;this.height=0;if(this.enabled&&w>0&&h>0)this.sync(w,h,true);
 }
 private layoutProps(){
  const L=propButtonLayout(this.width,this.height);
  L.slots.forEach((s,i)=>{const n=this.buttons[i],t=n.getComponent(UITransform)!;if(t.width!==s.hit.width||t.height!==s.hit.height)t.setContentSize(s.hit.width,s.hit.height);n.setPosition(s.hit.x,s.hit.y,0);
  });
 }
 close(){this.deferred=false;this.page=null;this.shown=null;this.serial++;this.popups?.clear();if(isValid(this.dock,true))this.dock.active=true;}
 private open(page:Page){if(this.dead||!this.enabled)return;this.page=page;this.serial++;this.dock.active=false;this.root.setSiblingIndex(this.root.parent!.children.length-1);this.paint();}
 private dispatch(fn:()=>any){if(!this.enabled||this.dead||!this.page)return;this.close();this.options.invoke(fn);}
 private safeRead(fn:()=>any){try{return fn();}catch{return null;}}
 private paint(){
  if(!this.page||this.dead)return;const page=this.page,serial=++this.serial,live=()=>!this.dead&&this.enabled&&serial===this.serial;
  const done=()=>{if(serial===this.serial&&!this.popups.any()){this.page=null;this.dock.active=true;}};
  if(page==='bag'){const status=this.safeRead(this.options.mainlineStatus);openBag(this.popups,status?.journey,'island',this.toolArt,undefined,undefined,this.options.wearCharm).options.onClose=done;}
  else if(page==='settings')openSettings(this.popups,{onClose:done});
  else if(page==='update'){const upd=(globalThis as any).__qfUpdate;openUpdate(this.popups,()=>{try{upd?.apply?.();}catch(e){console.warn('[UPDATE] apply',String(e));}},()=>this.updateGate.later()).options.onClose=done;}
  else if(page==='rest'){const night=this.safeRead(this.options.dayNight)?.mode==='night';openRest(this.popups,night,()=>{if(live())this.dispatch(this.options.toggleDayNight);}).options.onClose=done;}
  else if(page==='journal'){
   const book=this.safeRead(this.options.gates)?.book;
   if(!book){this.close();return;}
   this.shown='journal';
   openPocketBook(this.popups,book,id=>{if(live())this.chapter(id);},this.boarding).options.onClose=done;
  }else this.chapter(page);
 }
 private boarding=(id:Stop,act:Passage)=>{
  if(this.dead||!this.enabled||!this.page)return;
  // Re-read at the actual release, not when the page turned. An interrupted
  // attempt and a pending journal receipt can change the onward route.
  const g=this.safeRead(this.options.gates);
  if(!allowsPassage(g?.book,id,act))return;
  if(act==='story')this.dispatch(this.options.continueJourney);
  else if(act==='oldTide')this.dispatch(this.options.enterR4);
  else if(act==='cloudWalk')this.dispatch(this.options.enterSkycity);
  else if(act==='challenge'){setLastRegion(id);this.dispatch(()=>this.options.enterRegion(id));}
 };
 private chapter(region:string){
  if(this.popups.find('ChapterPanel'))return;
  const book:Book|undefined=this.safeRead(this.options.gates)?.book;
  const row=book?.rows.find(r=>r.id===region);
  if(!book||!row){if(!this.popups.any())this.close();return;}
  if(row.open){try{this.options.prewarm?.(region);}catch{}}
  this.shown=region as Page;
  const serial=this.serial;
  openPocketPage(this.popups,row,book.readOnly,this.boarding).options.onClose=()=>{
   if(serial===this.serial)this.shown=this.popups.find('JourneyPanel')?'journal':null;
  };
 }
 private box(name:string,parent:Node,x:number,y:number,w:number,h:number){const n=new Node(name);n.layer=Layers.Enum.UI_2D;parent.addChild(n);n.setPosition(x,y,0);n.addComponent(UITransform).setContentSize(w,h);return n;}
 private text(parent:Node,value:string,x:number,y:number,size:number,w:number,color='#355f53'){const n=this.box('Text',parent,x,y,w,size+10),l=n.addComponent(Label);l.string=value;l.fontSize=size;l.lineHeight=size+4;l.color=new Color(color);l.horizontalAlign=Label.HorizontalAlign.CENTER;l.verticalAlign=Label.VerticalAlign.CENTER;l.overflow=Label.Overflow.SHRINK;return l;}
 dispose(){if(this.dead)return;this.dead=true;this.close();if(isValid(this.root,true))this.root.destroy();}
}




