/* Mobile host for the new routes. No game time advances through a cut.
 * The only synchronization points are the active journey and its owner. */
(()=>{'use strict';
const doc=document,tag=(kind,id,txt)=>{const n=doc.createElement(kind);n.id=id;if(txt)n.textContent=txt;doc.body.appendChild(n);return n};
const travel=tag('button','wind-atlas-launch'),skip=tag('button','wind-passage'),curtain=tag('div','wind-veil');
travel.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="m3 7 9-3 9 3 8-3v21l-8 3-9-3-9 3Z" fill="#fff4c8" stroke="#f6ca72" stroke-width="1.4" stroke-linejoin="round"/><path d="M12 4v21l9 3V7" fill="#e5c591"/><path d="M6 20q2-8 6-4t11 0" stroke="#00817f" stroke-dasharray="2.5 2" fill="none" stroke-width="2.2"/><path d="M18 11a5 5 0 1 1 10 0q-.1 3-5 8-4.9-5-5-8" fill="#cc4b30"/><circle cx="23" cy="10.5" r="2" fill="#fff"/></svg>';
const arrows='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4 4 6 6-6 6m7-12 6 6-6 6" stroke="currentColor" stroke-width="2" fill="none"/></svg>';
const paceIcon=fast=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(fast?'M7 5 18 12 7 19Z':'M3 6 11 12 3 18Z M13 6 21 12 13 18Z')+'" stroke="currentColor" stroke-linejoin="round" stroke-width="1.6" fill="currentColor"/></svg>';
skip.innerHTML=arrows;skip.type=travel.type='button';
skip.hidden=travel.hidden=true;
curtain.innerHTML='<svg viewBox="0 0 100 100"><path d="m12 52 78-24-36 49-11-15-5 13-5-16z" fill="#fff7de"/><path d="m33 59 57-31-47 34-5 13Z" fill="#dcae6e"/><path d="m43 62 47-34-36 49z" fill="#fff"/></svg>';
travel.setAttribute("aria-label","远行地图");skip.setAttribute("aria-label","跳过动画");let busy=false;
const exitStates=new Set(['standing','turning-out','walking-out','opening-door','crossing-out','walking-home','crossing-in','closing-door','walking-to-seat','sitting']);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function veil(change){
 if(busy)return;busy=true;skip.hidden=travel.hidden=true;
 curtain.classList.remove('past');curtain.classList.add('on');
 try{
  await wait(218);
  await change(); await wait(82);
 }finally{
  curtain.classList.add('past');curtain.classList.remove('on');await wait(318);
  curtain.classList.remove('past');busy=false;refresh();
 }
}
let once=false,afterLake=null;
const query=new URLSearchParams(location.search),route=query.get('voyage');
const sample=Number(query.get('sample'));
let port=null,unwatch=null,offered=null,down=null,icon='';
function bindPace(next){
 if(next===port)return;
 unwatch?.();port=next;offered=down=null;
 unwatch=port?.watch?.(()=>{
  // Invalidate the old hit immediately, including when the lake's native
  // skip takes over. Read the next state after the owner's current tick.
  skip.hidden=true;offered=null;Promise.resolve().then(refresh);
 });
}
function offer(s,okay){
 const home=okay&&exitStates.has(s.state);
 const p=okay&&!home&&port?.read?.();
 const mode=home?'walk':p?(p.fast?'normal':'fast'):'';
 offered=home?{key:'walk',state:s.state}:p?{key:'pace'+p.id,id:p.id,port}:null;
 skip.hidden=!offered;
 if(!offered||icon===mode)return;
 icon=mode;skip.toggleAttribute('data-door',home);skip.innerHTML=home?arrows:paceIcon(p.fast);
 skip.setAttribute('aria-label',home?'跳过动画':p.fast?'恢复正常速度':'快进旅程');
 if(home)skip.removeAttribute('aria-pressed');else skip.setAttribute('aria-pressed',String(p.fast));
}
function refresh(){
 const host=window.__windHost,a=window.__worldIntegration;
 bindPace(host?.pace);
 if(!host||!a||busy||doc.hidden){offered=null;skip.hidden=travel.hidden=true;return}
 const s=a.snapshot(),open=window.WindAtlas?.visible;
 const okay=!s.hidden&&!s.needsResume&&!s.error&&!open;
 if(okay)window.WindSpace?.tideAhead?.(s.journey?.region==='lakeside');
 offer(s,okay);
 const ready=okay&&!offered&&(s.state==='home'&&window.__windCabin?.finished||s.state==='island'&&a.props()?.entrance>.98)&&host.available();
 const dial=window.__windCompass;
 const onWall=s.state==='home'&&dial?.visible;
 travel.hidden=!ready||!window.WindAtlas||s.state==='home'&&!onWall;
 if(onWall){
  travel.style.cssText='opacity:0;left:calc('+dial.x*100+'% - 48px);top:calc('+dial.y*100+'% - 48px);width:96px;height:96px;right:auto';
  travel.setAttribute('aria-label','墙上指南针，打开远行地图')
 }else if(travel.style.cssText){travel.style.cssText='';travel.setAttribute('aria-label','远行地图')}
 if(afterLake&&ready&&window.WindAtlas){
   const intent=afterLake;afterLake=null;once=true;travel.hidden=true;
   window.WindAtlas.open('coast',intent);return
 }
 if(!once&&ready&&route&&window.WindAtlas){
   once=true;
   // A preview link belongs to the sandbox, even on a browser that
   // already has a saved crossing. The normal voyage entry resumes it.
   const preview=Number.isInteger(sample)&&sample>0?{trial:true,sample}:undefined;
   window.WindAtlas.open(route,preview)
 }
}
const poll=setInterval(refresh,156);
window.addEventListener('pagehide',e=>{bindPace(null);if(!e.persisted)clearInterval(poll)});
doc.addEventListener('visibilitychange',()=>{down=null;refresh()});
skip.addEventListener('pointerdown',e=>{e.stopPropagation();down=e.isPrimary===false?null:offered});
skip.addEventListener('pointercancel',()=>{down=null});
skip.addEventListener('click',e=>{
 e.stopPropagation();
 const action=down||offered;down=null;
 if(!action||busy||skip.hidden)return;
 refresh();
 if(!offered||offered.key!==action.key)return;
 if(action.port){
  if(action.port===port&&port.toggle(action.id))window.__windHost?.fx?.('sfx_ui_click',.55);
  refresh();return;
 }
 veil(()=>{
  const a=window.__worldIntegration,s=a?.snapshot();
  if(s&&!s.hidden&&!s.needsResume&&!doc.hidden&&!window.WindAtlas?.visible&&exitStates.has(s.state))return window.__windHost?.finishWalk();
 });
});
travel.addEventListener('click',()=>{if(!travel.hidden){travel.hidden=true;window.WindAtlas?.open()}});
window.WindCrossing={veil,refresh,async prepareLake(info){
 const host=window.__windHost;
 if(busy||!host?.lakeTicket?.()||!window.WindAtlas?.prepareLake)return null;
 busy=true;travel.hidden=skip.hidden=true;
 try{
  const handle=await window.WindAtlas.prepareLake(info);
  if(handle){once=true;afterLake=null}
  return handle
 }finally{busy=false;refresh()}
},forward(trial){afterLake={trial,fromLake:true}}};
})();
