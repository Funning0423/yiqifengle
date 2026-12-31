import { managedTools } from './ManagedTools';
import { registeredNext } from './EndingFlow';
import { openMainlineSession } from './MainlineHost';
import CampaignHost from '../regional-r05/runtime/campaign-host.js';
/** No cc imports. NativeBoardUI managed seam + unchanged R4 binder + selected real provider. */
export type Selection={provider:'r4'|'r5'|'mainline';stageId:string;seed:number};
export type Reply={ok:boolean;reason?:string;token?:string};
export type DisposableStores={r4:Map<string,string>;r5:Map<string,string>};
export type Dependencies={onNativeDrawLost?:(fn:()=>void)=>()=>void;admitNativeAction?:(action?:any)=>boolean;admitNativeRetry?:()=>boolean;R4:new(options:any)=>any;R5:new(options:any)=>any;port:any;mainlinePort?:any;r4Persistence?:any;r5Persistence?:{platform:any;journey:any;inspect:()=>any}};
const copy=(value:any)=>value==null?value:JSON.parse(JSON.stringify(value));
const BOARD_COMMANDS=new Set(['previewAction','cancelPreview','commitAction','pause','resume','requestExit','retrySave']);
/** Presentation only: retain intermediate frame state rather than leaking R5's final turn board. */
export class FramePresenter {
  private display:any=null;
  present(snapshot:any,edge:'before'|'after'='before'):any {
    if(snapshot.provider!=='regional-r05')return snapshot;
    const s=copy(snapshot),v=s.visual;
    if(!v||s.state!=='run.resolving')this.display=copy(s.active);
    else {
      if(!this.display)throw Error('R5 presenter requires the pre-commit stable snapshot');
      if(edge==='before'&&Array.isArray(v.before))this.display.board=copy(v.before);
      if(edge==='after'){
        if(Array.isArray(v.after))this.display.board=copy(v.after);
        else if(Array.isArray(v.board))this.display.board=copy(v.board);
        if(v.goalsAfter)this.display.goals=copy(v.goalsAfter);
        if(v.piecesAfter)this.display.regionPieces=copy(v.piecesAfter);
        for(const hit of v.wave?.obstacleHits||[]){
          if(hit.kind==='moss'&&hit.removed)this.display.moss=this.display.moss.filter((i:number)=>i!==hit.index);
          if(hit.kind==='roots')this.display.roots=this.display.roots.filter((r:any)=>r[0]!==hit.index).concat(hit.after>0?[[hit.index,hit.after]]:[]);
        }
        if(v.kind==='tool'){
          if(v.tool==='sunSeed'&&v.tile)this.display.board[v.index]=copy(v.tile);
          if(v.tool==='prismShift')this.display.regionPieces=this.display.regionPieces.map((p:any,j:number)=>j===v.relay?{...p,index:v.to,partner:v.from,shifted:true}:p);
          if(v.tool==='tideAnchor')this.display.scene={...this.display.scene,phase:v.phase,heldTurns:v.heldTurns};
        }
        if(v.kind==='scene')this.display.scene={...this.display.scene,phase:v.after,heldTurns:v.heldTurns,clock:s.active.scene.clock};
      }
      // A commit has consumed a move; do not show final score/goals/pieces until their visual frame.
      this.display.moves=s.active.moves;this.display.tool=copy(s.active.tool);
      s.active=copy(this.display);
    }
    // The visible board receives no stage catalogue. Resolve a missing
    // registered lake stage while the saved, unlock-checked rows still exist.
    if(s.state==='result.saved'&&!s.nextStageId)s.nextStageId=registeredNext(s);
    s.stages=[];s.regions=[];s.readOnly=!!s.readOnly||s.state==='error.readonly';
    const region=s.active?.region,names:any={tide:'潮汐小径',meadow:'花粉草甸',sky:'天空之城',lake:'风铃湖畔'};
    s.uiTitle=names[region]||'地区旅程';
    if(s.state==='result.session-saved'){
      s.uiResultTitle=s.active?.status==='won'?'本局完成':'再试一阵风';
      s.uiResultCaption=`${s.active?.score||0} 分 · 本局已保存，成绩未登记`;
      s.uiStatus='未接通关账本，不解锁、不发奖励';
    }else if(s.state==='run.unsaved'||s.state==='error.readonly'){
      s.uiResultTitle=s.state==='run.unsaved'?'保存待重试':'只读保护';
      s.uiResultCaption='保留当前记录，不开启新局';s.uiStatus=s.state==='run.unsaved'?'保存暂未完成 · 请重试':'记录保护 · 请返回检查';
    }else if(s.active){s.uiStatus=s.state==='run.paused'?'已暂停 · 请显式继续':`${names[region]} · ${String(s.active.scene?.phase)} · ${v?.kind||'ready'}`;}
    return s;
  }
}
// Only for an explicitly attached mainline receiver. The original durable provider
// and the legacy viewport fallback stay unchanged. One wrapper is shared by the view,
// public commands, submit and tool routes; no bypass via a retained unwrapped binding.
function islandMainlineAdmission(port:any, deps:Dependencies) {
  let raw:any=null, authority:any=null, pending:string|null=null, action:any=null, epoch=0, hidden=false, closed=false, off=()=>{};
  const reject=(reason:string)=>({ok:false,reason});
  const good=(a:any)=>{const e=epoch;try{return !closed&&!hidden&&!!deps.admitNativeAction?.(a)&&epoch===e&&!closed&&!hidden;}catch{return false;}};
  const revoke=()=>{++epoch;const old=pending;pending=null;action=null;if(old&&authority)authority.cancelPreview(old);};
  const wrapped=Object.create(port);
  wrapped.bind=(controller:any,view:any)=>{
    if(raw||closed)throw Error('island mainline world binding already claimed');
    authority=controller; raw=port.bind(controller,view);
    try{const h=deps.onNativeDrawLost?.(revoke);if(typeof h!=='function')throw Error('island native draw-lost subscription required');off=h;}
    catch(e){closed=true;raw.dispose();throw e;}
    return {
      refresh:()=>raw.refresh(),
      command:(name:string,...args:any[])=>{
        if(closed)return reject('disposed');
        if(name==='previewAction'){
          revoke();const a=Array.isArray(args[0])?args[0].slice():null;if(!a||!good(a))return reject('native-board-not-ready');const v=epoch;
          const r=raw.command(name,a);if(!r?.ok)return r;
          if(epoch!==v||!good(a)){authority.cancelPreview(r.token);return reject('native-board-not-ready');}
          pending=r.token;action=a;return r;
        }
        if(name==='commitAction'){
          if(!pending||pending!==args[0])return reject('stale-native-preview');
          if(!good(action)){revoke();return reject('native-board-not-ready');}
          pending=null;action=null;return raw.command(name,...args);
        }
        if(name==='pause'||name==='requestExit'||name==='discardActive'||name==='startStage')revoke();
        if(name==='cancelPreview'&&pending===args[0]){pending=null;action=null;}
        return raw.command(name,...args);
      },
      hide:()=>{hidden=true;revoke();return raw.hide();},
      show:()=>{const r=raw.show();if(r?.ok)hidden=false;return r;},
      dispose:()=>{if(closed)return {ok:true,duplicate:true};closed=true;off();revoke();return raw.dispose();}
    };
  };
  return wrapped;
}
export function createManagedBoardSession(selection:Selection,deps:Dependencies,stores:DisposableStores,navigation:{exit:()=>Reply;resume:()=>Reply|undefined},afterPaint:(s:any,cells:any[])=>void) {
  if(selection.provider==='mainline'){
    if(!deps.mainlinePort)throw Error('Mainline requires persistent port');
    const nativeIsland=!!deps.admitNativeAction&&/^mainline-(?:0[1-9]|1[0-2])$/.test(selection.stageId);
    if(nativeIsland&&typeof deps.onNativeDrawLost!=='function')throw Error('island native draw-lost subscription required');
    const session=openMainlineSession({port:nativeIsland?islandMainlineAdmission(deps.mainlinePort,deps):deps.mainlinePort,stageId:selection.stageId,seed:selection.seed,navigation});
    let bound:any=null,disposed=false;
    const originalBind=session.binding.bind;
    session.binding.bind=(c:any,v:any)=>bound=originalBind(c,v);
    session.binding.storageEntries=()=>deps.mainlinePort.inspect();
    return {binding:session.binding,controller:session.controller,selection,submit:session.binding.submit,
      command:(name:string,...args:any[])=>disposed?{ok:false,reason:'disposed'}:bound.command(name,...args),
      snapshot:session.snapshot,hide:()=>bound.hide(),show:()=>bound.show(),resume:()=>disposed?{ok:false,reason:'disposed'}:bound.command('resume'),
      requestExit:session.requestExit,dispose:()=>{if(disposed)return {ok:true,duplicate:true};disposed=true;return bound?.dispose();},
      claimMemento:()=>({ok:false,reason:'mainline-has-original-rewards'}),
    };
  }
  // R5 uses injected durable storage; only the existing demo fallback/R4 remains disposable.
  if(selection.provider==='r5'&&!deps.r5Persistence)throw Error('R5 requires persistent Cocos storage; Map fallback forbidden');
  const values=stores[selection.provider];
  const platform=selection.provider==='r5'&&deps.r5Persistence?deps.r5Persistence.platform:deps.r4Persistence?.platform??deps.port.createSynchronousStorage({getItem:(k:string)=>values.get(k)??null,setItem:(k:string,v:string)=>values.set(k,v)});
  const controller=selection.provider==='r4'?new deps.R4({platform,journey:deps.mainlinePort?.journey??deps.r4Persistence?.journey}):new deps.R5({platform,journey:deps.r5Persistence?.journey,stageId:selection.stageId,seed:selection.seed});
  if(selection.provider==='r4'){
    const s=controller.snapshot();let result:Reply;
    if(s.active){if(s.active.stageId!==selection.stageId)throw Error('Existing R4 attempt belongs to a different stage');result=controller.resumeActive();}
    else result=controller.startStage(selection.stageId,{seed:selection.seed});
    if(!result.ok)throw Error('R4 open failed: '+result.reason);
  }
  // Selecting a saved failed R5 stage is an explicit new attempt, not a restore loop.
  // Leave playing, unsaved, read-only and completed-win records untouched.
  if(selection.provider==='r5'){
    const s=controller.snapshot();
    if(s.state==='result.saved'&&s.active?.status==='lost'&&s.active.stageId===selection.stageId){
      const opened=controller.startStage(selection.stageId,{seed:selection.seed});
      if(!opened.ok)throw Error('R5 retry could not be saved; existing record retained: '+opened.reason);
    }
  }
  const initial=controller.snapshot();if(!initial.active||initial.active.stageId!==selection.stageId||initial.state==='error.readonly')throw Error('Provider refused selected stage; existing data retained');
  const presenter=new FramePresenter();presenter.present(initial);
  let host:any=null,view:any=null,disposed=false,epoch=0,closing=false,deferredResult=false;
  let nativeToken:string|null=null,nativeAction:any=null;
  // Draw proof revocation cancels only the in-memory R5 preview, never starts
  // a command, re-renders the host, discards the saved attempt or spends a move.
  const clearNative=()=>{const t=nativeToken;nativeToken=null;nativeAction=null;if(t)controller.cancelPreview(t);};
  const stopNative=deps.onNativeDrawLost?.(clearNative);
  const safeCommand=(name:string,...args:any[]):Reply=>{
    if(disposed)return {ok:false,reason:'disposed'};
    // Do not expose arbitrary stage navigation through the board UI. Retry only
    // the selected, durably saved loss using the provider's existing transaction.
    if(name==='retryStage'){
      const s=controller.snapshot();
      if(args.length||selection.provider!=='r5'||s.state!=='result.saved'||s.active?.status!=='lost'||s.active.stageId!==selection.stageId)
        return {ok:false,reason:'retry-not-available'};
      if(deps.admitNativeRetry&&!deps.admitNativeRetry())return {ok:false,reason:'native-board-not-ready'};
      return host.command('startStage',selection.stageId,{seed:s.active.seed??selection.seed});
    }
    if((name==='previewAction'||name==='commitAction')&&deps.admitNativeAction&&!deps.admitNativeAction(name==='previewAction'?args[0]:nativeAction)){
      clearNative();return {ok:false,reason:'native-board-not-ready'};}
    if(stopNative&&name==='commitAction'&&(!nativeToken||nativeToken!==args[0]))return {ok:false,reason:'stale-native-preview'};
    if(!BOARD_COMMANDS.has(name))return {ok:false,reason:'host-navigation-only'};
    const result=host.command(name,...args);
    if(stopNative&&name==='previewAction'&&result.ok){nativeToken=result.token;nativeAction=Array.isArray(args[0])?args[0].slice():null;if(!deps.admitNativeAction?.(nativeAction)){clearNative();return {ok:false,reason:'native-board-not-ready'};}}
    if(stopNative&&((name==='commitAction'&&result.ok)||((name==='cancelPreview')&&nativeToken===args[0]))){nativeToken=null;nativeAction=null;}
    return result;
  };
  const submit=(action:any):Reply=>{const preview=safeCommand('previewAction',action);return preview.ok?safeCommand('commitAction',preview.token):preview;};
  // Preview just the first wave. Never create a pending action or consume a
  // random number in order to show the child a move. Water chimes accept a
  // hit from their own cell or one orthogonal neighbour, once per wave.
  const lakeHint=()=>{
    if(disposed||selection.provider!=='r5'||controller.snapshot().state!=='run.ready')return null;
    const run=controller.session,e=run?.engine;
    if(!e||run.stage?.region!=='lake'||run.pending)return null;
    const targets=run.pieces.filter((p:any)=>!p.done);
    const dist=(a:number,b:number)=>Math.abs(a%7-b%7)+Math.abs(Math.floor(a/7)-Math.floor(b/7));
    let best=-Infinity,cells:number[]=[];
    for(const a of run.legalActions({tools:false})){
      if(!['swap','activate'].includes(a[0]))continue;
      const plan=a[0]==='swap'?e.planSwap(a[1],a[2]):e.planActivation(a[1]);
      if(!plan?.valid||!plan.wave)continue;
      const w=plan.wave;
      let score=w.removed.length*.035+(w.created?.length??0)*1.9;
      for(const target of targets){
        let near=14;
        for(const t of w.removed)near=Math.min(near,dist(target.index,t.index));
        if(near<=1)score+=14+(target.hits-target.progress>1?2:0);
        else score+=1/near;
      }
      for(const key of Object.keys(w.goalsDelta||{}))
        if(e.goals[key]>0)score+=Math.min(e.goals[key],w.goalsDelta[key])*(key==='roots'?5:key==='moss'?3:1);
      if(score>best){best=score;cells=a.slice(1);}
    }
    return cells.length?{cells}:null;
  };
  // A restart belongs to this paused attempt only. Keep the original seed,
  // including checkpoints made before a new opening was picked for the lake.
  const restartLake=():Reply=>{
    if(disposed||!host||selection.provider!=='r5')return {ok:false,reason:'not-bound'};
    const s=controller.snapshot(),a=s.active;
    if(!a||a.stageId!==selection.stageId||a.status!=='playing'||s.readOnly||s.hidden||
       s.state!=='run.paused'||!Number.isInteger(a.seed))return {ok:false,reason:'not-playing'};
    if(deps.admitNativeRetry&&!deps.admitNativeRetry())return {ok:false,reason:'native-board-not-ready'};
    clearNative();
    // Both durable operations are synchronous. Never display the provider's
    // intermediate book while it has no selected stage.
    const closed=controller.discardActive();
    if(!closed?.ok){host.refresh();return closed||{ok:false,reason:'save-failed'};}
    return host.command('startStage',selection.stageId,{seed:a.seed});
  };
  const binding={controller,restart:selection.provider==='r5'?restartLake:undefined,hint:selection.provider==='r5'?lakeHint:undefined,storageEntries:()=>selection.provider==='r5'&&deps.r5Persistence?deps.r5Persistence.inspect():deps.r4Persistence?.inspect()??Array.from(values),
    bind:(_controller:any,nativeView:any)=>{
      if(host)throw Error('Only one NativeBoardUI binding per session');view=nativeView;
      host=deps.port.bindChallengeController(controller,{
        render:(s:any)=>{
          // The port calls refresh synchronously after exit and again inside
          // dispose -> hide. Do not reconstruct a settled result under the
          // journey camera. Errors, resumes and active games must still draw.
          if(disposed)return;
          if(closing&&selection.provider==='r5'&&s?.state==='result.saved'&&
             !s.readOnly&&s.active?.status==='won'&&!s.visual){deferredResult=true;return;}
          view.render(Object.assign(presenter.present(s),selection.provider==='r5'?(CampaignHost as any).resultPresentation(s):{}));
        },
        animate:(v:any,s:any,done:()=>void)=>{const ownEpoch=epoch;let used=false;
          view.animate(v,presenter.present(s),()=>{
            if(used||disposed||ownEpoch!==epoch)return;used=true;
            // This presenter runs before the port's done callback, possibly on a later tick.
            try{view.render(presenter.present(s,'after'));done();}
            catch(error){
              controller.pause();
              try{host.refresh();}finally{view.onError?.(error);console.error('[QF_BOARD_PRESENTATION_ERROR]',String(error));}
            }
          });},
        cancelAnimations:()=>{epoch++;view.cancelAnimations();},
        onError:(error:Error)=>view.onError?.(error),
      });
      return {command:safeCommand,hide:()=>{epoch++;return host.hide();},show:()=>host.show(),dispose:()=>dispose()};
    },
    intercept:(name:string)=>name==='requestExit'?navigation.exit():name==='resume'?navigation.resume():undefined,
    submit,
    clearNotice:()=>{if(!disposed&&typeof controller.clearNotice==='function')controller.clearNotice();},
    tools:()=>managedTools(controller.snapshot()),
    useTool:(kind:string,index:number):Reply=>{
      const s=controller.snapshot(),tool=s.active?.tool;
      if(selection.provider!=='r5'||kind!==tool?.kind||!tool?.charges)return {ok:false,reason:'no-stage-tool'};
      if(tool.kind==='sunSeed'&&(!Number.isInteger(index)||index<0||index>48))return {ok:false,reason:'先选择播种格'};
      return submit(tool.kind==='sunSeed'?['tool',tool.kind,index]:['tool',tool.kind]);
    },afterPaint,
  };
  function dispose(){if(disposed)return {ok:true,duplicate:true};disposed=true;epoch++;stopNative?.();clearNative();return host?.dispose()||{ok:true};}
  return {binding,controller,selection,submit,command:safeCommand,snapshot:()=>controller.snapshot(),
    hide:()=>{epoch++;return host.hide();},show:()=>host.show(),dispose,
    resume:()=>controller.snapshot().state==='run.paused'?safeCommand('resume'):{ok:true},
    claimMemento:(region:string)=>disposed?{ok:false,reason:'disposed'}:host.command('claimMemento',region),
    requestExit:()=>{
      if(disposed||closing)return {ok:false,reason:disposed?'disposed':'busy'};
      let accepted=false;
      deferredResult=false;closing=true;
      try{
        const r=safeCommand('requestExit');accepted=!!r.ok;return r;
      }finally{
        closing=false;
        if(!accepted&&deferredResult&&!disposed)host?.refresh();
      }
    },
  };
}
