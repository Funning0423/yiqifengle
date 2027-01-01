/* The same basin receives light, fingertips, pieces and the overflow.
 * One repeatable texture encodes fine surface slopes, the projected
 * density on the limestone bed, and dry inclusions in the rock. */
(function(W){
'use strict';
const {PI,sin,cos,max,min,floor,round,abs}=Math;
const {clip,random}=W,T=2*PI,N=128,mask=N-1;
function crystal(){
 const data=new Uint8Array(N*N*4),rays=new Float32Array(N*N),rng=random(583311);
 // Integer windings make both derivatives continuous across the tile.
 const cords=[[2,-1,.063],[1,3,.041],[3,3,.064],[1,-5,.027],[5,2,.047],[4,-6,.022],
  [3,8,.019],[9,-3,.025],[7,7,.017],[12,1,.012],[3,-13,.008],[5,14,.007]];
 const map=cords.map(([x,y,h])=>{
  const px=new Float32Array(N),py=new Float32Array(N),qx=new Float32Array(N),qy=new Float32Array(N);
  const a=T*rng();
  for(let i=0;i<N;i++){
   px[i]=cos(T*(i+.5)*x/N+a);py[i]=sin(T*(i+.5)*x/N+a);
   qx[i]=cos(T*(i+.5)*y/N);qy[i]=sin(T*(i+.5)*y/N)
  }
  return {px,py,qx,qy,x:x*h,y:y*h}
 });
 const index=(i,j)=>(i&mask)+(j&mask)*N;
 const byte=x=>round(255*clip(x));
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  let x=0,y=0;
  for(let k=0;k<map.length;k++){
   const m=map[k],h=m.px[i]*m.qx[j]-m.py[i]*m.qy[j];x+=m.x*h;y+=m.y*h
  }
  // Reverse the tip of each refracted ray into the four nearest bins.
  const u=i-9.714*x,v=j-9.714*y,a=floor(u),b=floor(v),p=u-a,q=v-b;
  rays[index(a,b)]+=(1-p)*(1-q);
  rays[index(a+1,b)]+=p*(1-q);
  rays[index(a,b+1)]+=(1-p)*q;
  rays[index(a+1,b+1)]+=p*q;
  const o=index(i,j)*4;
  data[o]=byte(.5+.512*x);data[o+1]=byte(.5+.512*y);
  data[o+3]=byte(.28+.417*rng()+.088*cos(T*(i+3*j)/N+1.99*y)+.089*sin(T*(8*i-2*j)/N+x*6.2))
 }
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const k=index(i,j);
  const c=.476*rays[k]+.131*(rays[index(i-1,j)]+rays[index(i+1,j)]+rays[index(i,j-1)]+rays[index(i,j+1)]);
  data[k*4+2]=byte(.341*c)
 }
 return data
}
function make(cc,own,n,repeat){
 const t=own(new cc.Texture2D()),F=cc.Texture2D.Filter,mode=cc.Texture2D.WrapMode;
 t.reset({width:n,height:n,format:cc.Texture2D.PixelFormat.RGBA8888});
 t.setFilters(F.LINEAR,F.LINEAR);t.setMipFilter(F.NONE);
 const edge=repeat?mode.REPEAT:mode.CLAMP_TO_EDGE;
 t.setWrapMode(edge,edge);return t
}
function material(cc,own,art,reduced,{contactField}){
 const s=art.summer,R=W.springRock;
 let fx=cc.EffectAsset.get('qf-spring-water');
 if(!fx){
  const def=W.springEffect();
  fx=new cc.EffectAsset(def.name);Object.assign(fx,{techniques:def.techniques,shaders:def.shaders});fx.onLoaded()
 }
 const water=own(new cc.Material());
 water.initialize({effectAsset:fx});
 const light=make(cc,own,N,true);light.uploadData(crystal());
 water.setProperty('crystal',light);
 const tide=make(cc,own,reduced?1:W.springTide.N,false);
 const solver=W.springTide.tide(!reduced,bytes=>tide.uploadData(bytes));
 water.setProperty('displacementMap',tide);
 const contacts=contactField(cc,own,water);
 const events=['fall','clearWater','touch'].map(key=>({key,id:-1}));
 const day=new cc.Vec4(),drop=new cc.Vec4();
 let prev=-1,pitch=-1,seen=-1;
 const excite=solver.excite;
 // The visible water plane of each pool has its own height. Resolve
 // the nearest wet point. A gesture in the board cannot open a spring.
 s.splash=(ray,t,trail=false)=>{
  const {d,o}=ray;
  if(d.y>=-.019)return false;
  let target=null,l=Infinity,x=0,z=0;
  for(let i=-1;i<5;i++){
   const bowl=i===-1?R.main:R.bowls[i];
   const k=(bowl.y-o.y)/d.y;
   if(k<=0||k>=l)continue;
   const u=o.x+d.x*k,v=o.z+d.z*k;
   if(abs(u-bowl.x)>bowl.w+.47||abs(v-bowl.z)>bowl.d+.47||R.inset(bowl,u,v)<.01)continue;
   target=bowl;l=k;x=u;z=v
  }
  if(!target)return false;
  if(target===R.main)return excite(x,z,trail?.158:.48,t,trail);
  return !trail&&s.source?.(target,x,z,t)===true
 };
 s.eddy=(x,z,t,w=.136)=>excite(x,z,w,t);
 s.eraseRipples=()=>{
  solver.clear();
  if(seen>=0){seen=-1;drop.set(0,-6,-4,0);water.setProperty('trickle',drop)}
 };
 function frame(_,time,state){
  const t=reduced?0:time,p=(state.viewPitch??13.72)*PI/180;
  if(t!==prev||p!==pitch){
   day.set(t,s.sun,sin(p),0);water.setProperty('sunTime',day);
   prev=t;pitch=p
  }
  if(reduced)return;
  const source=s.headSpring;
  if(source&&seen!==source.id){
   seen=source.id;
   drop.set(source.x,source.z,source.t,source.y);
   water.setProperty('trickle',drop)
  }
  for(let h of events){
   const e=state[h.key];
   if(!e||e.id===h.id||!art.cells[e.cell])continue;
   h.id=e.id;
   const [x,,z]=art.cells[e.cell];
   excite(x,z,h.key==='fall'?.233:h.key==='touch'?.128:.192,t)
  }
  solver.advance(t)
 }
 return {water,waves:reduced?null:solver,contacts,frame}
}
W.springMaterial=material;
W.springLens=Object.freeze({N,crystal});
})(window.WindSpace);
