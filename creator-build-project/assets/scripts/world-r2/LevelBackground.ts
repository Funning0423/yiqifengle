import type { Node } from 'cc';
import type {KitGrid} from '../ui/BoardKit';
import type { Cancellation } from '../world-r1/WorldFlowCore';
import type { Selection } from './ManagedBoardSession';
/** The composition root must supply verified region art and framing. No fallback island, loading art or solid fill. */
/** board: optional 2D grid rect (BoardLayout.grid, centre x/y and side, top-left px) so a 3D background can align to it. */
export type LevelBackgroundFrame=Readonly<{width:number;height:number;boardTop:number;board?:Readonly<{x:number;y:number;size:number}>}>;
export interface NativePlayLens {
  castOff?():null|{
   start:Readonly<{position:readonly number[];target:readonly number[];fovVerticalDeg:number}>;
   sail(eye:[number,number,number],aim:[number,number,number],angle:number):boolean;
   close():void;
  };
  onDrawLost?(fn:()=>void):()=>void;
  readonly ready:boolean;readonly supported:boolean;readonly grid:KitGrid|null;
  readonly fraction:number;invalidateDraw():void;
  stepOpen(dt:number):boolean;stepClose(dt:number):boolean;
}
export type BoardGesture=Readonly<{index:number;target:number;dx:number;dy:number;pointer:number;attempt:string}>;
export interface NativeBoardPresentation {
  gesture?(contact:BoardGesture|null):void;
  /** Optional physical source clock. A wall timer cannot skip an in-flight real scene animation. */
  atMotionEnd?():boolean;
  /** Monotone entry progress from the owner camera’s completed pipeline frames, not wall time. */
  entryDrawProgress?():number;
  /** Hidden native resource/viewport preflight. Invoked before making a durable provider. */
  validateEntry?(width:number,height:number):boolean;
  /** True only after this visible native camera's own frame was rendered. */
  presentedDraw?():boolean;
  onDrawLost?(fn:()=>void):()=>void;
  bindAuthority?(snapshot:()=>any):void;
  canInput(stageId:string):boolean;
  /** Recheck the current visible physical targets on both preview and durable commit. */
  ownsAction?(action:any):boolean;
  render(snapshot:any):void;
  start(visual:any,snapshot:any):void;
  finish(token:string):void;
  cancel():void;
}
export interface LevelBackgroundLease {
  /** Optional native scene sink for the presenter's intermediate (not post-turn) board. */
  readonly boardPresentation?:NativeBoardPresentation;
  readonly playLens?:NativePlayLens;
  readonly nativePick?:(framebufferX:number,framebufferY:number)=>number;
  frame(portrait:boolean,layout?:LevelBackgroundFrame):void;
  setVisible(visible:boolean):void;
  /** Optional: activate heavy 3D scene early while the board camera stays off (spreads reveal cost). */
  primeScene?():void;
  /** Presentation clock only. Pausing must not hide the last rendered scenery. */
  setPaused?(paused:boolean):void;
  diagnostics?():Readonly<Record<string,unknown>>;
  /** Optional node-board camera. Leases that omit it keep the single regional pose. */
  setAnchor?(pose:Readonly<{position:readonly [number,number,number];target:readonly [number,number,number];fovVerticalDeg:number}>):void;
  /** cand8: optional presentation fade, alpha 1 (full) → 0 (gone). Leases that cannot blend keep drawing until alpha reaches 0. */
  setFade?(alpha:number):void;
  dispose():void;
}
/** cand8: board 3D background fade-out length (Grok Bot: 0.3 s, not an instant switch-off on dispose). */
export const BACKGROUND_FADE_SECONDS=0.3;
/** Pure: eased (smoothstep) alpha at t seconds into a fade of the given length. Monotone, 1 at t≤0, 0 at t≥seconds. */
export function backgroundFadeAlpha(t:number,seconds:number=BACKGROUND_FADE_SECONDS):number{
  if(!(seconds>0))return 0;const u=Math.min(1,Math.max(0,t/seconds));return 1-u*u*(3-2*u);
}
/** Mount under parent, initially hidden. Check token before async writes; release partial resources on failure.
 * Use dedicated background rendering behind UI (priority < 50), never mutate the world camera or Flow layers. */
export type LevelBackgroundFactory=(context:{parent:Node;selection:Readonly<Selection>;token:Cancellation})=>Promise<LevelBackgroundLease|null>|LevelBackgroundLease|null;
export type LevelBackgroundStatus=Readonly<{state:'missing-provider'|'loading'|'ready'|'error'|'disposed';stageId:string;error?:string;rendering?:Readonly<Record<string,unknown>>}>;
/** Owns exactly one stage's background, including late async completion after cancellation. */
const frameKey=(p:boolean,l?:LevelBackgroundFrame):string=>(p?'P':'L')+JSON.stringify(l??null);
export class LevelBackgroundBinding {
  private lease:LevelBackgroundLease|null=null;
  private disposed=false;
  private started=false;
  private paused=true;
  private portrait:boolean|undefined;
  private layout:LevelBackgroundFrame|undefined;
  private state:LevelBackgroundStatus;
  private selection:Readonly<Selection>;
  constructor(selection:Readonly<Selection>){this.selection=selection;this.state={state:'missing-provider',stageId:selection.stageId};}
  diagnostics():LevelBackgroundStatus{return {...this.state,...(this.lease?.diagnostics?{rendering:this.lease.diagnostics()}:{} )};}
  async load(factory:LevelBackgroundFactory|undefined,parent:Node,token:Cancellation):Promise<void>{
    token.check();if(this.disposed)throw Error('Background already disposed');if(this.started)throw Error('Background already initialized');this.started=true;
    if(!factory){console.warn('LEVEL_BACKGROUND_MISSING_PROVIDER '+this.selection.stageId);return;}
    this.state={state:'loading',stageId:this.selection.stageId};
    // The extra continuation releases a provider which ignores cancellation and resolves late.
    const pending=Promise.resolve().then(()=>{token.check();return factory({parent,selection:this.selection,token});}).then(lease=>{
      if(this.disposed||token.cancelled){lease?.dispose();token.check();throw Error('Background disposed during load');}
      if(!lease){this.state={state:'missing-provider',stageId:this.selection.stageId};console.warn('LEVEL_BACKGROUND_MISSING_PROVIDER '+this.selection.stageId);return;}
      this.lease=lease;
      lease.setVisible(false);
      lease.setPaused?.(this.paused);
      if(this.portrait!==undefined){lease.frame(this.portrait,this.layout);this.framed=frameKey(this.portrait,this.layout);}
      this.state={state:'ready',stageId:this.selection.stageId};
    });
    try{await token.wait(pending);token.check();}
    catch(error){if(!this.disposed)this.state={state:'error',stageId:this.selection.stageId,error:String(error)};throw error;}
  }
  /** full9c (Mac diag 3e2cb080: MULTI=3 at skycity/lakeside board-background arrival — the UI layout passes call frame() 3× in one
   *  frame with the same layout): the board-background camera is re-posed only when portrait/layout actually change. */
  private framed='';
  frame=(portrait:boolean,layout?:LevelBackgroundFrame):void=>{if(this.disposed)return;this.portrait=portrait;this.layout=layout;if(!this.lease)return;const k=frameKey(portrait,layout);if(k===this.framed)return;this.framed=k;this.lease.frame(portrait,layout);};
  get nativePick(){return this.disposed||this.fading?undefined:this.lease?.nativePick;}
  get playLens():NativePlayLens|undefined{return this.disposed||this.fading?undefined:this.lease?.playLens;}
  get boardPresentation():NativeBoardPresentation|undefined{return this.disposed||this.fading?undefined:this.lease?.boardPresentation;}
  setVisible(visible:boolean):void{if(this.disposed)return;this.lease?.setVisible(visible);}
  primeScene():void{if(this.disposed)return;this.lease?.primeScene?.();}
  setPaused(paused:boolean):void{if(this.disposed)return;this.paused=paused;this.lease?.setPaused?.(paused);}
  /** cand8: fade the background out over `seconds` (default 0.3 s) on the caller's frame clock, then dispose it.
   *  tick(dt) is called once per drawn frame; resolves after the frame on which alpha reached 0. Never a blank frame:
   *  the lease keeps drawing (setVisible untouched) until it is disposed at alpha 0. */
  fadeOut(seconds:number=BACKGROUND_FADE_SECONDS,onFrame:(tick:(dt:number)=>boolean,abandon:()=>void)=>void):Promise<void>{
    if(this.fadePromise)return this.fadePromise;
    if(this.disposed||!this.lease){this.dispose();return Promise.resolve();}
    const lease=this.lease;let t=0;
    this.fadePromise=new Promise<void>((resolve,reject)=>{
      this.fading=true;this.endFade=error=>error===undefined?resolve():reject(error);
      // Abandoning an owner is cleanup, not a rendered alpha-zero frame.
      const end=()=>{try{this.dispose();}catch(error){reject(error);}};
      try{onFrame(dt=>{
        if(this.disposed)return true;
        t+=Math.min(.05,Math.max(0,Number.isFinite(dt)?dt:0));
        const a=backgroundFadeAlpha(t,seconds);try{lease.setFade?.(a);}catch{}
        if(a<=0){end();return true;}return false;
      },end);}catch(error){this.endFade=null;try{this.dispose();}finally{reject(error);}}
    });
    return this.fadePromise;
  }
  get isFading():boolean{return this.fading;}
  private fading=false;private fadePromise:Promise<void>|null=null;private endFade:((error?:unknown)=>void)|null=null;
  dispose():void{
    if(this.disposed)return;this.disposed=true;this.fading=false;
    const lease=this.lease,finish=this.endFade;this.lease=null;this.endFade=null;this.state={state:'disposed',stageId:this.selection.stageId};
    try{lease?.dispose();}catch(error){finish?.(error);throw error;}finish?.();
  }
}
