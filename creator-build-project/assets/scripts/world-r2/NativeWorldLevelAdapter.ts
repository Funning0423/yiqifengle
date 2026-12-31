import {isI4GardenSelection} from '../region/I4GardenProjection';
import {mainlineTide,nativeTide} from '../region/TideCoveProjection';
import {nativeMeadow,mainlineMeadow} from '../region/MeadowFieldProjection';
import {nativeSky,mainlineSky} from '../region/SkyStageMechanisms';
import { Node, director, Director, UIOpacity } from 'cc';
import { LevelBackgroundBinding, BACKGROUND_FADE_SECONDS } from './LevelBackground';
import type { LevelBackgroundFactory } from './LevelBackground';
import { ManagedMobileBoardUI as NativeBoardUI } from '../ManagedMobileBoardUI';
import {managedBoardViewport} from '../ui/ManagedBoardViewport';
import R4 from '../r4-cloud-compat/runtime/challenge-controller.js';
import Port from '../r4-cloud-compat/adapter/cocos-port.js';
import R5 from '../regional-r05/runtime/board-session-provider.js';
import type { LevelAdapter, LevelLease, Cancellation, Result } from '../world-r1/WorldFlowCore';
import { boardFadeOpacity } from '../world-r1/WorldFlowCore';
import { createManagedBoardSession } from './ManagedBoardSession';
import type { Selection, DisposableStores } from './ManagedBoardSession';
import type {Visit} from './JourneyVisit';
import { paintRegionalOverlay } from './RegionalOverlay';
import {LAKE_PLAY_FAILURE} from '../region/LakesidePlayFit';
import {armTransitionHold,noteTransitionHeavyFrames,holdTransitionShaders} from '../region/TransitionShaderWarm';
/** P2 full6: world boards resume a restored attempt on reveal (all regions). */
export const WORLD_BOARD_RESUMES_RESTORED=true;
/** Direct adapter to the ACTUAL NativeBoardUI with the managed-mode patch. No idealized boardFactory. */
export function createNativeWorldLevelAdapter(options:{
  uiParent:Node; select:(stageId:string)=>Selection; fixture:any;
  wardrobe?:{journey:()=>any;wear:(next:string|null,active?:(id:string|null)=>any)=>boolean};
  navigation:{exit:()=>Result;resume:()=>Result|undefined};
  stores?:DisposableStores;
  background?:LevelBackgroundFactory;
  visitFor?:(selection:Selection)=>Visit|null;
  onSession?:(session:any)=>void;
  mainlinePort?:any; r4Persistence?:any;
  r5Persistence?:{platform:any;journey:any;inspect:()=>any};
}):LevelAdapter {
  const stores=options.stores??{r4:new Map<string,string>(),r5:new Map<string,string>()};
  let active:LevelLease|null=null;let entering=false;
  return {enter:async(stageId:string,token:Cancellation)=>{
    token.check();if(active||entering)throw Error('Exit and dispose previous board before switching provider');
    const selection=options.select(stageId);if(selection.stageId!==stageId)throw Error('Provider selection changed requested stage');
    const practice=options.visitFor?.(selection);
    if((selection as any).practiceKey&&!practice)throw Error('Missing practice ports');
    const currentVisit=()=>{
      try{return !!practice&&options.visitFor?.(selection)===practice;}catch{return false;}
    };
    const navigation=practice?{
      exit:()=>currentVisit()?options.navigation.exit():{ok:false,reason:'cancelled'},
      resume:()=>currentVisit()?options.navigation.resume():{ok:false,reason:'cancelled'}
    }:options.navigation;
    entering=true;
    const root=new Node('ManagedNativeBoardHost');root.active=false;options.uiParent.addChild(root);
    const background=new LevelBackgroundBinding(Object.freeze({...selection}));
    const modalNodes:Node[]=[];let presentationPaused=true;
    const syncPaused=()=>background.setPaused(presentationPaused||modalNodes.some(node=>node.active));
    let ui:NativeBoardUI|null=null;
    let session:ReturnType<typeof createManagedBoardSession>|null=null,disposed=false,ownedLease:LevelLease|null=null;
    let revealWait:Promise<void>|undefined,revealResolve=()=>{},revealReject:(error:Error)=>void=()=>{};
    let stopWarm=()=>{},stopReveal=()=>{},stopFade=()=>{},hidden=false,retiring=false,wanted=false,presented=false,presentationEpoch=0;
    const owns=(epoch:number)=>!disposed&&epoch===presentationEpoch;
    const visible=(epoch:number)=>owns(epoch)&&!hidden&&!retiring;
    const stopPresentation=()=>{stopWarm();stopReveal();};
    // Bound *inactivity*, not total fade duration: a slow but still advancing frame
    // clock must draw all the alpha samples. Check positive progress over a watchdog
    // window without allocating a new timer on every frame.
    const drawUntil=(seconds:number,step:(dt:number)=>boolean,settle:()=>void,measure?:()=>number)=>{
      let live=true,timer:ReturnType<typeof setTimeout>|undefined,progress=0,sequence=0;
      const stop=()=>{if(!live)return;live=false;if(timer!==undefined)clearTimeout(timer);
        try{director.off(Director.EVENT_BEFORE_DRAW,tick);}catch{}if(stopFade===stop)stopFade=()=>{};settle();};
      const tick=()=>{if(!live)return;try{
        const elapsed=director.getDeltaTime(),dt=Number.isFinite(elapsed)?Math.min(.05,Math.max(0,elapsed)):0;
        const before=measure?.();const done=step(dt);
        if(measure?measure()!==before:dt>0)progress++;
        if(done)stop();
      }catch(error){console.warn('board fade frame failed',String(error));stop();}};
      const arm=()=>{const observed=progress,own=++sequence;timer=setTimeout(()=>{
        if(!live||own!==sequence)return;
        if(progress===observed){stop();return;}
        try{arm();}catch(error){console.warn('board fade watchdog failed',String(error));stop();}
      },Math.max(0,Number.isFinite(seconds)?seconds*1000:0)+1500);};
      stopFade=stop;
      try{director.on(Director.EVENT_BEFORE_DRAW,tick);arm();}
      catch(error){stop();throw error;}
    };
    const dispose=()=>{
      if(disposed)return;disposed=true;++presentationEpoch;stopPresentation();stopFade();revealReject(Error(LAKE_PLAY_FAILURE));
      // Node.destroy() may defer onDestroy until frame end. Surrender the old
      // entry request now, before another lease can attach to the shared loader.
      try{(ui as any)?.releaseEntryResources?.();}
      finally {
        try {
          try { for(const node of modalNodes)node.off(Node.EventType.ACTIVE_IN_HIERARCHY_CHANGED,syncPaused);modalNodes.length=0; }
          finally { background.dispose(); }
        } finally {
          try { session?.dispose(); }
          finally { try { options.onSession?.(null); } finally { try{root.destroy();}finally{if(active===ownedLease)active=null;} } }
        }
      }
    };
    try {
      // The board's whenInteractive timeout starts only AFTER background.load.
      // Bound this earlier callback too, so a missing resource callback cannot own input forever.
      let timer: ReturnType<typeof setTimeout> | undefined;
      try {
        await Promise.race([background.load(options.background,root,token),new Promise<never>((_,reject)=>{
          timer=setTimeout(()=>{console.error('[QF_BOARD_ENTRY_TIMEOUT] background',stageId);reject(Error('enter-level-not-ready'));},12000);
        })]);
      } finally { if(timer!==undefined)clearTimeout(timer); }
      token.check();
      const receiverAtEntry=background.boardPresentation,lensAtEntry=background.playLens;
      if(lensAtEntry){revealWait=new Promise<void>((resolve,reject)=>{revealResolve=resolve;revealReject=reject;});void revealWait.catch(()=>{});}
      // Provider initialization deliberately precedes native reveal: its saved
      // seed/IDs are the sole authoritative visual input. A failed reveal keeps
      // that attempt/any pre-existing progress; it never discards/rewrites it.

      const i4=isI4GardenSelection(selection),introBeach=selection.provider==='mainline'&&mainlineTide(stageId)&&!!receiverAtEntry;
      const mainland=selection.provider==='mainline'&&(mainlineMeadow(stageId)||mainlineSky(stageId))&&!!receiverAtEntry;
      if(i4||introBeach||mainland||selection.provider==='r5'&&(nativeSky(stageId)||nativeMeadow(stageId)||nativeTide(stageId))){
        const {width,height}=managedBoardViewport();
        if(!receiverAtEntry?.validateEntry?.(width,height))throw Error(i4?'i4-native-entry-not-admitted':introBeach||nativeTide(stageId)?'tide-native-entry-not-admitted':nativeMeadow(stageId)||mainlineMeadow(stageId)?'meadow-native-entry-not-admitted':'sky-native-entry-not-admitted');
      }
      const nativeOwnerCurrent=()=>!disposed&&!retiring&&!hidden&&presented&&background.boardPresentation===receiverAtEntry&&
        (!lensAtEntry||(background.playLens===lensAtEntry&&lensAtEntry.ready));
      const proof=lensAtEntry?.onDrawLost?lensAtEntry:receiverAtEntry?.onDrawLost?receiverAtEntry:null;
      if(practice&&!currentVisit())throw Error('Practice ended before entry');
      session=createManagedBoardSession(selection,{onNativeDrawLost:proof?.onDrawLost?(fn)=>proof.onDrawLost!(()=>{fn();(ui as any)?.invalidateNativeGesture?.();}):undefined,admitNativeAction:receiverAtEntry?(a)=>nativeOwnerCurrent()&&receiverAtEntry.canInput(stageId)&&(!receiverAtEntry.ownsAction||receiverAtEntry.ownsAction(a)):undefined,
        admitNativeRetry:receiverAtEntry?.presentedDraw?()=>nativeOwnerCurrent()&&!!receiverAtEntry.presentedDraw?.():undefined,R4:R4 as any,R5:R5 as any,port:Port,r5Persistence:practice?practice.lake:options.r5Persistence,mainlinePort:practice?practice.mainline:options.mainlinePort,r4Persistence:practice?undefined:options.r4Persistence},stores,navigation,paintRegionalOverlay);
      // Observe the existing presentation callback, never poll/clone controller snapshots each frame.
      // The view owns modal/pause state; the background owns only its presentation clock.
      receiverAtEntry?.bindAuthority?.(()=>session!.snapshot());
      const bind=session.binding.bind;let meadowVisualSerial=0;
      if(typeof bind==='function')session.binding.bind=(controller:any,view:any)=>bind(controller,{
        ...view,render:(snapshot:any)=>{
          presentationPaused=!!snapshot.readOnly||!(snapshot.state==='run.ready'||snapshot.state==='run.resolving');syncPaused();
          if(!disposed&&!retiring)background.boardPresentation?.render(snapshot);
          return view.render(snapshot);
        },
        animate:(visual:any,snapshot:any,done:()=>void)=>{
          const serial=++meadowVisualSerial,receiver=!disposed&&!retiring&&!hidden?background.boardPresentation:undefined;
          receiver?.start(visual,snapshot);return view.animate(visual,snapshot,()=>{
            // A resumed frame may deliberately reuse the unfinished token. Its old callback must not finish the new presentation.
            if((i4||introBeach||mainland||nativeMeadow(stageId)||nativeTide(stageId))&&serial!==meadowVisualSerial)return;
            if(!disposed&&!retiring&&!hidden&&receiver===background.boardPresentation)receiver?.finish(visual.token);
            done();
          });
        },
        cancelAnimations:()=>{meadowVisualSerial++;background.boardPresentation?.cancel();return view.cancelAnimations();},
      });
      ui=root.addComponent(NativeBoardUI);
      if(introBeach)ui.nativeIntroBeach=stageId;
      if(mainland)ui.nativeMainland=stageId;
      if(typeof (ui as any).initializeManaged!=='function')throw Error('Apply NativeBoardUI managed-mode patch before use');
      // Hold touches until WorldFlow reveals, after the shot and a finger-ready board. Test boards leave this unset.
      (ui as any).deferPresentation=true;
      if(proof&&receiverAtEntry?.presentedDraw)(ui as any).nativeInputReady=()=>nativeOwnerCurrent()&&!!receiverAtEntry.presentedDraw?.();
      if(receiverAtEntry?.atMotionEnd)(ui as any).nativeMotionComplete=()=>nativeOwnerCurrent()&&!!receiverAtEntry.atMotionEnd?.();
      if(receiverAtEntry?.gesture)ui.nativeGesture=(g)=>{
        if(!g){receiverAtEntry.gesture?.(null);return;}
        if(!nativeOwnerCurrent()||presentationPaused||modalNodes.some(n=>n.active)||!receiverAtEntry.canInput(stageId)){
          receiverAtEntry.gesture?.(null);return;
        }
        receiverAtEntry.gesture(g);
      };
      if(background.nativePick)(ui as any).nativeMeadowHit=(x:number,y:number)=>nativeOwnerCurrent()?background.nativePick?.(x,y)??-1:-1;
      if(lensAtEntry)(ui as any).ownedLakeLens=()=>!disposed&&background.playLens===lensAtEntry?lensAtEntry:null;
      // r4-prep: 风铃湖畔 is entered by landing from the journey; a restored attempt resumes on reveal (no 「暂停一下」 first).
      // P2 full6 (运镜bot decision, Mac full5 frame 815): every world board (island / meadow / skycity / lakeside) is entered by
      // walking or riding into it, so a restored attempt resumes on reveal everywhere; 「暂停一下」 stays for the pause button and
      // for returning from the background (boardWasHidden edge).
      (ui as any).resumeRestoredOnPresent=WORLD_BOARD_RESUMES_RESTORED;
      (ui as any).wardrobe=practice?undefined:options.wardrobe;
      (ui as any).practice=!!practice;
      (ui as any).initializeManaged(options.fixture,session.binding,background.frame,()=>background.diagnostics());token.check();
      // These existing local dialogs do not change the controller's run state.
      // Observe their active event once, so original boardTime also freezes for bag/restart dialogs.
      const canvasRoot=root.getChildByName?.('NativeBoardCanvas');
      for(const name of ['Backpack','RetryConfirm']){const panel=canvasRoot?.getChildByName(name);if(panel){modalNodes.push(panel);panel.on(Node.EventType.ACTIVE_IN_HIERARCHY_CHANGED,syncPaused);}}
      syncPaused();
      // r4.2 items 10/11: while the cover plays, the UI switches itself on hidden (a slice per frame); reveal then only toggles visibility.
      const event='director_after_draw' as any;
      const afterFrame=(go:()=>void)=>{
        let live=true;
        const stop=()=>{if(!live)return;live=false;try{director.off(event,run);}catch{}};
        const run=()=>{if(!live)return;stop();if(!disposed&&!hidden&&!retiring&&!token.cancelled)go();};
        stopWarm=stop;try{director.once(event,run);}catch{stop();}
      };
      const prewarm=(ui as any).prewarmPresentation;if(typeof prewarm==='function')prewarm.call(ui,afterFrame);
      try{background.primeScene();}catch{/* optional */}
      // Frame 0: allow scenery. Next drawn frame: present this exact, still-visible lease.
      // Hiding or replacing it withdraws callbacks AND releases the shader hold immediately.
      const schedulePresent=(fresh:boolean,epoch=presentationEpoch)=>{
        if(!visible(epoch)||presented)return;
        stopReveal();if(!visible(epoch)||presented)return;let live=true,held=false,left=24;
        let timeout:ReturnType<typeof setTimeout>|undefined;
        const stop=()=>{if(!live)return;live=false;if(timeout!==undefined)clearTimeout(timeout);try{director.off(event,tick);}catch{}
          if(held){held=false;try{holdTransitionShaders(false);}catch{}}};
        const fail=(error:unknown)=>{console.warn('board reveal failed',String(error));stop();revealReject(Error(LAKE_PLAY_FAILURE));};
        const present=()=>{if(!live||!visible(epoch)||presented)return;
          const f=(ui as any).presentForPlay;if(typeof f==='function')f.call(ui,fresh);
          if(!live||!visible(epoch))throw Error(LAKE_PLAY_FAILURE);
          presented=true;
          if(timeout!==undefined)clearTimeout(timeout);revealResolve();};
        const tick=()=>{if(!live)return;if(!visible(epoch)){stop();return;}
          if(!presented){try{if(lensAtEntry&&!lensAtEntry.stepOpen(director.getDeltaTime()))return;present();}catch(error){if(lensAtEntry)fail(error);else{stop();throw error;}}return;}if(--left<=0)stop();};
        stopReveal=stop;try{holdTransitionShaders(true);held=true;armTransitionHold(24);noteTransitionHeavyFrames(24);}catch{}
        try{if(lensAtEntry)timeout=setTimeout(()=>fail(Error('native camera did not complete reveal')),2500);
          director.on(event,tick);}
        catch(error){if(lensAtEntry)fail(error);else try{present();}finally{stop();}}
      };
      const awaitNativeFrame=(epoch:number)=>new Promise<void>((resolve,reject)=>{
        const receiver=receiverAtEntry!,start=Date.now();
        const field=i4?'garden':introBeach||nativeTide(stageId)?'tide':nativeMeadow(stageId)||mainlineMeadow(stageId)?'meadow':'sky';let latest=-1,live=true,timer:ReturnType<typeof setTimeout>|undefined,held=false;
        const finish=(ok:boolean,error?:unknown)=>{if(!live)return;live=false;try{director.off(event,tick);}catch{}if(timer!==undefined)clearTimeout(timer);
          if(held){held=false;try{holdTransitionShaders(false);}catch{}}if(stopReveal===stop)stopReveal=()=>{};
          if(ok)resolve();else reject(error??Error(field+'-native-first-draw-not-ready '+stageId));};
        const stop=()=>finish(false),tick=()=>{
          if(!live)return;if(!visible(epoch)||token.cancelled||background.boardPresentation!==receiver){finish(false);return;}
          if(receiver.entryDrawProgress){const at=receiver.entryDrawProgress();if(Number.isFinite(at)&&at>latest&&Date.now()-start<12000){latest=at;if(timer!==undefined)clearTimeout(timer);timer=setTimeout(()=>finish(false),Math.max(1,Math.min(2500,12000-(Date.now()-start))));}}if(!receiver.presentedDraw?.())return;
          try{const f=(ui as any).presentForPlay;if(typeof f!=='function')throw Error(field+'-native-ui-not-presentable '+stageId);
            f.call(ui,true);if(!visible(epoch)||!receiver.presentedDraw())throw Error(field+'-native-draw-revoked '+stageId);
            presented=true;finish(true);
          }catch(error){finish(false,error);}
        };
        stopReveal=stop;try{holdTransitionShaders(true);held=true;armTransitionHold(24);noteTransitionHeavyFrames(24);}catch{}
        // No generic after_draw fallback: if the selected camera never renders, return to the origin.
        try{director.on(event,tick);timer=setTimeout(()=>finish(false),2500);}catch(error){finish(false,error);}
      });
      const reveal=()=>{if(disposed||hidden||retiring||wanted)return;token.check();wanted=true;
        const epoch=++presentationEpoch;
        const check=()=>{token.check();if(!visible(epoch))throw Error('enter-level-not-ready');};
        // Cocos activation/visibility may synchronously replace this presentation.
        root.active=true;check();background.setVisible(true);check();
        if(receiverAtEntry?.presentedDraw)return awaitNativeFrame(epoch);
        schedulePresent(true,epoch);check();};
      let fading:Promise<void>|null=null;
      const lease:LevelLease={keepIslandExterior:(i4||introBeach||selection.provider==='r5'&&nativeTide(stageId))&&!!receiverAtEntry,whenRevealed:lensAtEntry?()=>revealWait!:undefined,restoreOnRetireFailure:!!lensAtEntry,requestExit:()=>disposed||retiring?{ok:false,reason:'disposed'}:session!.requestExit() as Result,
        hide:()=>{if(disposed||retiring||hidden)return;const epoch=++presentationEpoch;hidden=true;stopPresentation();lensAtEntry?.invalidateDraw();
          if(!owns(epoch))return;root.active=false;if(!owns(epoch))return;background.setPaused(true);if(!owns(epoch))return;
          try{session!.hide();}finally{if(owns(epoch))background.setVisible(false);}},
        showPaused:()=>{if(disposed||retiring)return;const epoch=++presentationEpoch;hidden=false;
          background.setPaused(true);if(!visible(epoch))return;
          try{session!.show();}finally{if(visible(epoch)){root.active=true;
            if(visible(epoch)){background.setVisible(true);if(visible(epoch)&&wanted&&!presented)schedulePresent(false,epoch);}
          }}},
        resume:()=>disposed||retiring?{ok:false,reason:'disposed'}:session!.resume() as Result,dispose,
        fadeOut:(seconds:number)=>{
          if(fading)return fading;if(disposed)return Promise.resolve();seconds=Math.max(0,Number.isFinite(seconds)?seconds:0);retiring=true;++presentationEpoch;stopPresentation();
          // Deny old board gestures now, while keeping the existing pixels for their fade.
          background.boardPresentation?.cancel();root.pauseSystemEvents?.(true);(ui as any)?.retirePresentation?.();
          fading=new Promise<void>(resolve=>{
            if(!root.active){resolve();return;}const op=root.getComponent(UIOpacity)||root.addComponent(UIOpacity),a0=op.opacity;let t=0;
            drawUntil(seconds,dt=>{t+=dt;op.opacity=boardFadeOpacity(a0,t,seconds);return t>=seconds;},resolve);
          }).then(()=>{
            if(disposed||!lensAtEntry||!root.active)return;
            // A positive director delta is NOT proof that the lens wrote or was
            // drawn. Stop on failed write, or on no actual camera progress for
            // a watchdog interval, and let the world revoke and restore ownership.
            return new Promise<void>((resolve,reject)=>{
              let complete=false;let failure:unknown=null;
              drawUntil(.40,dt=>{try{return complete=lensAtEntry.stepClose(dt);}catch(error){failure=error;return true;}},
                ()=>{if(disposed||complete)resolve();else reject(failure||Error(LAKE_PLAY_FAILURE));},
                ()=>lensAtEntry.fraction);
            });
          }).then(()=>{
            if(disposed)return;
            return background.fadeOut(BACKGROUND_FADE_SECONDS,(step,abandon)=>{
              drawUntil(BACKGROUND_FADE_SECONDS,step,abandon);
            });
          });
          return fading;
        },
        isSettledResult:()=>{const s=session!.snapshot();return !s.readOnly&&s.state==='result.saved'&&!!s.active&&(s.active.status==='won'||s.active.status==='lost');},
        whenPlayable:()=>typeof (ui as any).whenInteractive==='function'?(ui as any).whenInteractive():Promise.resolve(),
        reveal};
      // Host stays hidden so the island shot is what the player sees. r4.2: the background stays invisible (camera off, no sun/fog write)
      // until reveal; its scene is already active under the host by then, so the swap frame only turns its camera on.
      ownedLease=lease;active=lease;options.onSession?.(session);return lease;
    }catch(e){dispose();throw e;}finally{entering=false;}
  }};
}
