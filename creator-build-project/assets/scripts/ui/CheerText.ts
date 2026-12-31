/** Compact, wordless combo sparks. GameAudio remains the sole event source.
 * The legacy class / observer names and diagnostic word are retained for QA.
 * Nothing here plays sound, participates in input or starts another clock. */
import {_decorator,Component,Node,Graphics,UITransform,Color,Layers,Vec3,director,Director,isValid} from 'cc';
import {GameAudio} from '../audio/GameAudio';
import {ManagedMobileBoardUI} from '../ManagedMobileBoardUI';
import {CHEER_STYLES,CHEER_TOTAL_S,decide,poseAt,removedIndexes,clampToSafe,tierOf} from './CheerTextModel';
const {ccclass}=_decorator;
type Slot={node:Node;g:Graphics;hw:number;hh:number;tier:number;alpha:number;inks:Color[]};
const palette=['#71392b','#E37825','#FFD34B','#FFF9CD','#5D3330','#FC8560'];
function point(g:Graphics,x:number,y:number,r:number,c:Color){
 g.fillColor=c;g.circle(x,y,r);g.fill();
}
function star(g:Graphics,x:number,y:number,r:number,tips:number,c:Color){
 g.fillColor=c;
 for(let i=0;i<tips*2;i++){
  const a=i*Math.PI/tips,t=i%2?r*(tips===5?.57:.396):r;
  if(!i)g.moveTo(x,y+r);else g.lineTo(x+Math.sin(a)*t,y+Math.cos(a)*t);
 }
 g.close();g.fill();
}
/** Graphics does not reliably inherit parent UIOpacity in Creator 3.8.8.
 * Repaint only during the existing fade and when a faded slot is reused. */
function paint(s:Slot,alpha:number){
 const a=Math.round(255*alpha);if(s.alpha===a)return;s.alpha=a;
 const g=s.g,inks=s.inks,t=s.tier,r=13.5+t*.84;
 g.clear();if(!a)return;
 for(const c of inks)c.a=a;
 const [rim,amber,yellow,ivory,brown,coral,tone,pastel]=inks;
 // Satellites grow in number with the audio tier. Empty gaps between
 // them keep the falling pieces visible behind the effect.
 for(const side of [-1,1]){
  const x=side*(r+7),y=side>0?5:1;
  const size=t>=2||t===1&&side>0?6.5:4.7;
  star(g,x,y,size+1,4,tone);star(g,x,y+.4,size-.35,4,ivory);
  if(t>0)point(g,x-side*4,y+9,1.75,pastel);
  if(t>1){point(g,x+side*5,y-8,1.95,tone);point(g,x+side*5-.4,y-7.6,1,ivory);}
  if(t===3){star(g,x+side*8.6,y+7,4.5,4,tone);star(g,x+side*8.6,y+7.4,3.1,4,pastel);}
 }
 star(g,0,-.8,r+1.9,5,rim);
 star(g,0,-.35,r+1.04,5,amber);
 star(g,0,.65,r,5,yellow);
 // Warm lower bevel and two little facets on the upper points.
 g.fillColor=ivory;g.moveTo(-.3,r-.1);g.lineTo(-4.2,5.3);g.lineTo(-.8,6.7);g.close();g.fill();
 g.moveTo(-r*.8,r*.28);g.lineTo(-4.3,3.9);g.lineTo(-6.1,2);g.close();g.fill();
 for(const side of [-1,1]){
  point(g,side*3.55,.48,1.33,brown);point(g,side*5.95,-1.66,1.23,coral);
 }
 g.lineWidth=1.13;g.strokeColor=brown;g.moveTo(-1.99,-1.87);g.bezierCurveTo(-1,-4.44,1,-4.44,1.99,-1.87);g.stroke();
}
@ccclass('CheerTextHost')
export class CheerTextHost extends Component {
 static instance:CheerTextHost|null=null;
 private off:(()=>void)|null=null;private board:ManagedMobileBoardUI|null=null;private layer:Node|null=null;private slots:Slot[]=[];
 private active=-1;private age=0;private x=0;private y=0;private readonly pose={scale:1,dy:0,alpha:1,done:true};private readonly tmp=new Vec3();
 static ensure(){try{const a=GameAudio.ensure();if(!a.node.getComponent(CheerTextHost))a.node.addComponent(CheerTextHost);}catch(e){console.warn('[CheerText] mount failed (gameplay unaffected)',e);}}
 onLoad(){CheerTextHost.instance=this;this.off=GameAudio.onCheer((level,visual)=>{try{this.show(level,visual);}catch(e){console.warn('[CheerText] show failed (gameplay unaffected)',e);}});}
 onDestroy(){this.off?.();this.off=null;this.hideAll();if(this.layer&&isValid(this.layer,true))this.layer.destroy();this.layer=null;this.slots=[];if(CheerTextHost.instance===this)CheerTextHost.instance=null;}
 private findBoard():ManagedMobileBoardUI|null{if(this.board&&isValid(this.board,true)&&isValid(this.board.node,true))return this.board;
  const s=director.getScene();this.board=s?s.getComponentsInChildren(ManagedMobileBoardUI).find(b=>isValid(b,true)&&isValid(b.node,true))||null:null;return this.board;}
 /** Pool lives under the board canvas (same UI camera as the cells), built once per canvas. */
 private ensureLayer(root:Node):boolean{if(this.layer&&isValid(this.layer,true)&&this.layer.parent===root)return true;
  if(this.layer&&isValid(this.layer,true))this.layer.destroy();
  this.layer=new Node('CheerTextLayer');this.layer.layer=Layers.Enum.UI_2D;root.addChild(this.layer);this.layer.addComponent(UITransform);this.slots=[];
  CHEER_STYLES.forEach((st,tier)=>{
   const node=new Node('Cheer-'+tier);node.layer=Layers.Enum.UI_2D;this.layer!.addChild(node);
   const hw=[29,32,34,41][tier],hh=21;node.addComponent(UITransform).setContentSize(hw*2,hh*2);
   const g=node.addComponent(Graphics);node.active=false;
   const inks=[...palette,st.outline,st.fill].map(c=>new Color(c));
   this.slots.push({node,g,tier,hw,hh,alpha:-1,inks});
  });
  this.active=-1;return true;}
 /** Returns what happened (used by the T0 GB_MARK observer). */
 show(level:number,visual?:any):{tier:number;word:string;decision:string;source:string;x:number;y:number;replaced:number}{
  const tier=tierOf(level),word=CHEER_STYLES[tier]?.word??'?';const d=decide(this.active,this.age,tier);const res={tier,word,decision:d as string,source:'-',x:0,y:0,replaced:-1};
  if(d==='skip')return res;const board=this.findBoard();const root:Node|null=board?(board as any).root:null;if(!board||!root||!isValid(root,true)){res.decision='no-board';return res;}
  this.ensureLayer(root);const info=(board as any).layoutInfo,rt=root.getComponent(UITransform);let x=0,y=0,source='center';
  const idx=removedIndexes(visual),cells:Node[]=(board as any).cells||[];
  if(idx.length&&rt){let sx=0,sy=0,n=0;for(const i of idx){const c=cells[i];if(!c||!isValid(c,true))continue;rt.convertToNodeSpaceAR(c.worldPosition,this.tmp);sx+=this.tmp.x;sy+=this.tmp.y;n++;}if(n){x=sx/n;y=sy/n;source='clear';}}
  if(source==='center'&&info?.boardCenter){x=info.boardCenter.x;y=info.boardCenter.y;}
  const s=this.slots[tier],w=info?.width??rt?.width??390,h=info?.height??rt?.height??844,safe=info?.safe??{top:0,bottom:0,left:0,right:0};
  const p=clampToSafe(x,y,s.hw,s.hh,w,h,safe);if(this.active>=0&&this.active!==tier){this.slots[this.active].node.active=false;res.replaced=this.active;}
  this.active=tier;this.age=0;this.x=p.x;this.y=p.y;this.layer!.setSiblingIndex(root.children.length-1);s.node.active=true;this.apply(s,0);
  res.source=source;res.x=Math.round(p.x);res.y=Math.round(p.y);return res;}
 private apply(s:Slot,t:number){const q=poseAt(t,this.pose);s.node.setScale(q.scale,q.scale,1);s.node.setPosition(this.x,this.y+q.dy,0);paint(s,q.alpha);return q.done;}
 update(dt:number){if(this.active<0)return;const s=this.slots[this.active];if(!s||!isValid(s.node,true)){this.active=-1;return;}
  this.age+=Math.min(dt,0.1);if(this.apply(s,this.age)){s.node.active=false;this.active=-1;}}
 private hideAll(){for(const s of this.slots)if(isValid(s.node,true))s.node.active=false;this.active=-1;}
 diagnostics(){return {active:this.active,age:this.age,word:CHEER_STYLES[this.active]?.word??null,pool:this.slots.length,totalS:CHEER_TOTAL_S,font:null,bitmapSlots:0,visual:'star'};}
}
director.once(Director.EVENT_AFTER_SCENE_LAUNCH,()=>CheerTextHost.ensure());
