/* Only the near water belongs to this lens. Never include an old stop,
 * another reflection, foreground spray or the HUD in its reflection. */
(function(W){
'use strict';
const bank=1<<13;
const levels={night:.124,dusk:.45,rose:.741,grotto:.176};
W.ferryLens=(road,nodes)=>{
 const {land,story:p,cc}=road;
 if(!cc.EffectAsset||(land.wet&&!cc.RenderTexture))return null;
 const own=x=>road.keep(x);
 let effect=cc.EffectAsset.get('qf-ferry');
 if(!effect){
  const spec=W.ferryEffect();effect=new cc.EffectAsset(spec.name);
  Object.assign(effect,{techniques:spec.techniques,shaders:spec.shaders});effect.onLoaded()
 }
 const caustics=W.waveSpectrum(cc,own);
 const entrance=+(p.left==='grotto'),exit=+(p.right==='grotto');
 const fromLake=p.from==='lakeside';
 const light=fromLake&&window.__windHost?.night?.()?levels.night:levels[p.left]??1;
 const times=new cc.Vec4(light,levels[p.right]??1,entrance+exit,0);
 const inlet=new cc.Vec4(land.L,entrance,exit,p.gift==='chart'||p.gift==='glint'?1:0);
 const make=(stone,wash=false)=>{
  const m=own(new cc.Material());
  const spec={effectAsset:effect,defines:{CHALK:stone,WASH:wash}};
  if(!stone&&!wash&&land.shallows){
   const B=cc.gfx.BlendFactor;
   spec.states={blendState:{targets:[{blend:true,blendSrc:B.SRC_ALPHA,blendDst:B.ONE_MINUS_SRC_ALPHA,
    blendSrcAlpha:B.ONE,blendDstAlpha:B.ONE_MINUS_SRC_ALPHA}]}};
  }
  m.initialize(spec);
  m.setProperty('mainTexture',caustics);
  m.setProperty('sunshine',times);
  // A daylight hill, never the small wet-rock grain used at the pier.
  // Reserve the chart flag only on the stone pass of this single route.
  m.setProperty('inlet',stone&&fromLake?new cc.Vec4(land.L,entrance,exit,-1):inlet);
  return m
 };
 const wash=make(false,true),value=new cc.Vec4();
 const surface=land.wet?make(false):null;
 // Depth-only overlays see *through* the overlapping surface. Discard
 // the buried part of the relief in lake as well as the limestone
 // passage, before the surface alpha blends with the native camera.
 const cliff=land.wet&&(entrance+exit||land.shallows)?make(true):null;
 const share=n=>{
  n.layer=bank;for(const c of n.children)share(c)
 };
 if(land.wet)share(road.carrier);
 for(const [g,n]of nodes){
  const mat=n.getComponent(cc.MeshRenderer);
  if(land.wet&&g.name==='斜阳与水色'){
   mat.setSharedMaterial(surface,0);continue
  }
  if(g.transparent)continue;
  if(cliff&&['背光的山肩','山脊与云根','近岸的交叠轮廓','足下的路','旧纤道 · 吃水的拱脚','潮口外的两道山岬','海冲石与旧路的桥台'].includes(g.name))mat.setSharedMaterial(cliff,0);
  else if(g.normals)mat.setSharedMaterial(wash,0);
  if(land.wet)n.layer=bank
 }
 const time=s=>{
  value.set(s.t,s.travel[0],s.travel[2],s.speed);
  wash.setProperty('swellClock',value)
 };
 if(!land.wet)return {draw:time,pause(){},close(){}};
 const tex=own(new cc.RenderTexture());tex.reset({width:224,height:485});tex.setFilters?.(2,2);
 const shadow=road.node('水面映出的岸线');
 const cam=shadow.addComponent(cc.Camera);cam.enabled=false;cam.targetTexture=tex;
 cam.priority=road.cam.priority-1;cam.projection=cc.Camera.ProjectionType.PERSPECTIVE;
 cam.near=.052;cam.far=113;cam.fovAxis=cc.Camera.FOVAxis.VERTICAL;
 cam.visibility=bank;cam.clearFlags=cc.Camera.ClearFlag.SOLID_COLOR;
 const color=cam.clearColor=new cc.Color(151,203,213,255);
 road.cam.visibility|=bank;surface.setProperty('mirrorMap',tex);
 const aim=new cc.Vec3();
 let shown=false;
 return {
  shoal(portion){
   times.w=portion;surface.setProperty('sunshine',times);cliff?.setProperty('sunshine',times)
  },
  draw(s){
   const {travel,t,eye:v,aim:q}=s;
   time(s);
   surface.setProperty('swellClock',value);cliff?.setProperty('swellClock',value);
   const h=W.smooth(.5+.741*travel[0]/land.L),lit=times.x+(times.y-times.x)*h;
   color.set(39+125*lit,65+151*lit,84+136*lit,255);cam.clearColor=color;
   shadow.setPosition(v[0],-v[1],v[2]);aim.set(q[0],-q[1],q[2]);
   shadow.lookAt(aim);cam.fov=s.fov;
   if(!shown){cam.enabled=true;shown=true}
   cam.camera?.update(true)
  },
  pause(){shown=false;cam.enabled=false},
  close(){this.pause();cam.targetTexture=null}
 }
};
})(window.WindSpace);
