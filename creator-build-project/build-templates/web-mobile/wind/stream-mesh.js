/* Moving cloth and animals share the board's clock and disposable mesh
 * pool. No offscreen pass. A changed pose costs one stream update.
 * A still canopy, or an idle scene in reduced motion, costs none. */
(function(W){
'use strict';
const {abs,sin,cos,PI,max,min,sqrt,hypot}=Math;
const {smooth,clip,Shape}=W;
const D=180/PI;
// A warm crossing can upload the stream ahead of time. Only a mounted
// node may evaluate an animation, advance the clock or emit a splash.
function stream(cc,g,print){
 const r=g.flex;
 const [lo,hi]=r.bounds;
 const positions=new Float32Array(g.positions),colors=new Float32Array(g.colors);
 const data={positions,colors,indices16:new Uint16Array(g.indices),
   minPos:new cc.Vec3(...lo),maxPos:new cc.Vec3(...hi)};
 if(print&&r.print)r.print(colors);
 const mesh=cc.utils.MeshUtils.createDynamicMesh(0,data,undefined,{
   maxSubMeshes:1,maxSubMeshVertices:positions.length/3,maxSubMeshIndices:data.indices16.length
 });
 return {mesh,data}
}
function rig(view,g,mat,parent){
 const {cc}=view,s=view.art.summer,r=g.flex;
 if(!cc.utils?.MeshUtils?.createDynamicMesh)return view.draw(g.name,g,mat,parent);
 const prepared=view.landingMeshes?.motion?.(g);
 const {mesh,data}=prepared??stream(cc,g,mat&&mat===s.printSilk);
 const {positions,colors}=data;
 const node=view.draw(g.name,prepared?g:view.own(mesh),mat,parent),renderer=node.getComponent(cc.MeshRenderer);
 let key=Infinity;
 const run=(n,t,v)=>{
  const next=r.frame(t,v,view);
  if(next===key)return;
  r.paint(positions,colors,next,t,v,view);
  mesh.updateSubMesh(0,data);renderer.onGeometryChanged();key=next
 };
 run(node,0,view.state);view.moving.push({n:node,run,streamGroup:r.group});
 return node
}
// On a match cut the new camera can present a frame before its
// first tween tick. Flush only the incoming group on the current
// clock, and let each stream's normal key suppress duplicate work.
function present(view,group){
 if(!group)return;
 for(const r of view.moving)if(r.streamGroup===group)r.run(r.n,view.clock,view.state)
}
const canopyBounds=[[-3.58,-3.76,-3.58],[3.58,.28,3.58]];
function parasol(at,orient,s){
 const P=W.parasol,cover=new Shape,bars=new Shape,handle=new Shape;
 const mark=P.sheetIndex(cover,W.weftPath.petals),staff=P.carve(bars);
 cover.name='布角里的白花';bars.name='伞骨与滑套';handle.name='伞柄';
 const frame=()=>s.silk.pulse;
 cover.flex={bounds:canopyBounds,group:s.silk,frame,print(c){
  // Use open cloth coordinates throughout. A fold can obscure the mark,
  // but never moves it away from its material point.
  let a=0;
  for(let i=0;i<P.count;i++)for(const v of P.stitches)for(let j=0;j<P.panels;j++){
   const w=cover.positions;
   c[4*a]=.5+w[3*a]/7.1;c[4*a+1]=.5+w[3*a+2]/7.1;c[4*a+2]=v;
   const crease=abs(2*j/P.panels-1);
   c[4*a+3]=.717+.074*crease+.039*cos(P.span*(i+j/P.panels)-.426);
   a++
  }
 },paint(b){P.slit(b,mark,s.silk.pose)}};
 bars.flex={bounds:canopyBounds,group:s.silk,frame,paint(b){P.bones(b,staff,s.silk.pose)}};
 handle.turned(0,0,0,[[0,-3.838,0x512c1d],[.124,-3.838,0x774027],
   [.152,-3.781,0xb75f33],[.137,-3.561,0xbc6634],[.116,-3.398,0xd69f50],
   [.077,-3.348,0x744026],[.074,-.216,0xe5b364],[.18,-.202,0x793925],
   [.196,-.073,0x903521],[.19,-.038,0xfbb83f],[.197,.031,0x9e3e22],
   [.162,.086,0xe79529],[.075,.094,0x995224],[.052,.176,0xd39755],[0,.184,0x64321f]],24);
 for(const g of [cover,bars,handle]){
  g.animate=(node,t)=>{
   node.setPosition(...at);
   node.setRotationFromEuler(orient[0]+s.silk.lean,orient[1],orient[2])
  }
 }
 return [cover,bars,handle]
}
function silk(s){
 const P=W.parasol;
 const o=s.silk={pose:P.open(.54),turn:0,opening:.54,lean:0,pulse:0};
 o.pin=(open,rotate,drift=0)=>{
  o.lean=drift;
  if(abs(o.turn-rotate)<.00005&&abs(o.opening-open)<.00005)return;
  o.opening=open;o.turn=rotate;o.pose=P.open(open,rotate);o.pulse++
 };
 return o
}

// Disturb the actual waterline at the first intersection of the wet
// trunk with the stream. A three-ring wake then stays in the water's
// coordinates even when the head turns or the animal raises its trunk.
const elephantBox=[[-1.373,-.347,-1.983],[1.373,2.783,4.113]];
function sip(path){
 const E=W.coveElephant,y=E.water;
 for(let k=7;k<path.length;k+=7){
  if(path[k+1]>y||path[k-6]<y)continue;
  const f=(y-path[k-6])/min(-1e-7,path[k+1]-path[k-6]);
  return [path[k-7]+f*(path[k]-path[k-7]),y,path[k-5]+f*(path[k+2]-path[k-5])]
 }
}
function boundary(t,path,d){
 const E=W.coveElephant;
 let a=t-.216,b=t+.209;
 for(let i=0;i<18;i++){
  const c=(a+b)*.5;E.chain(path,c,false);
  const inside=!!sip(path);
  if(d===inside)b=c;else a=c
 }
 return d?b:a
}
function waterTimes(){
 const E=W.coveElephant,path=new Float64Array(45*7);
 let enter,end,on=false;
 for(let i=0;i<=100;i++){
  const t=i*E.cycle/100;
  E.chain(path,t,false);const hit=!!sip(path);
  if(hit&&!on)enter=boundary(t,path,true);
  if(!hit&&on)end=boundary(t,path,false);
  on=hit
 }
 const trace=t=>{
  E.chain(path,t,false);
  return {when:t,point:sip(path)}
 };
 return [trace(enter),trace(enter+.46*(end-enter)),trace(end)]
}
const map=(at,yaw,scale,p)=>[at[0]+scale*(cos(yaw)*p[0]+sin(yaw)*p[2]),
 at[1]+scale*p[1],at[2]+scale*(cos(yaw)*p[2]-sin(yaw)*p[0])];
// A single dynamic mesh for the brief shower in the last shot.
// Birth positions come from the exact 30 Hz trunk pose at release.
// Scrubbing, backgrounding or jumping to the end adds no particles.
function sneeze(s,at,yaw,size){
 const E=W.coveElephant,g=new Shape,parts=[],path=new Float64Array(315);
 const age=q=>q*s.breathTime;
 const source=p=>map(at,yaw,size,p);
 const rotate=p=>map([0,0,0],yaw,1,p);
 const time=t=>Math.floor(t*30+1e-6)/30;
 const show=()=>s.elephantbend&&s.k===4&&!s.reduced&&!s.outbound&&s.final>.098&&s.final<.194;
 for(let i=0;i<17;i++){
  const start=g.positions.length;
  const angle=2.4*i,edge=Math.sqrt((i+.25)/17);
  const r=.015+.027*(.5+.5*cos(4.63*i));
  g.ball(0,0,0,r,r*1.151,r,i%4?0xa6e8f5:0x71bee1,7,5);
  if(i%3)g.ball(-r*.263,r*.641,r*.625,r*.54,r*.473,r*.54,0xfff7dc,5,3);
  parts.push({start,end:g.positions.length,q:.1+.018*((i*7)%17)/16,
   speed:3.581+.527*sin(2.16*i),side:edge*cos(angle)*.246,lift:edge*sin(angle)*.227,
   life:.405+.152*cos(.934*i),p:null})
 }
 const base=new Float32Array(g.positions);
 let tick=-1;
 function fill(){
  tick=s.exitAt;
  for(const m of parts){
   const u=time(tick+age(m.q)+(s.calfLag||0));
   E.chain(path,u,true,undefined,E.breath(m.q));
   const k=44*7,cx=path[k+3],sx=path[k+4],cy=path[k+5],sy=path[k+6];
   m.p=source(E.tip(path));
   const v=rotate([sx+m.side*cx,-cy*cx+m.lift*sy+m.side*cy*sx,sy*cx+m.lift*cy-m.side*sy*sx]);
   m.v=v.map(x=>x*m.speed)
  }
 }
 g.name='象湾 · 鼻尖的一点雨';
 g.animate=n=>{n.active=show()};
 g.flex={bounds:[[-6,-.87,-8.9],[.22,3.19,-3.28]],frame(){return show()?s.final:0},
  paint(p,c,q){
   if(!q)return;
   if(tick!==s.exitAt)fill();
   for(const m of parts){
    const a=Math.max(0,age(q-m.q)),b=a/m.life;
    const r=smooth(clip(a/.028))*(1-smooth(clip((b-.54)/.46)));
    const x=m.p[0]+m.v[0]*a,y=m.p[1]+m.v[1]*a-4.905*a*a,z=m.p[2]+m.v[2]*a;
    for(let k=m.start;k<m.end;k+=3){
     p[k]=x+base[k]*r;p[k+1]=y+base[k+1]*r;p[k+2]=z+base[k+2]*r
    }
   }
  }};
 return g
}
function makeElephant(s,calf,at,angle,size){
 const E=W.coveElephant,g=new Shape,r=E.herd(g,calf);
 const world=p=>map(at,angle,size,p),time=t=>Math.floor(t*30+1e-6)/30;
 const skin=calf?'小象':'母象';
 g.name=skin;
 g.animate=n=>{n.setPosition(...at);n.setRotationFromEuler(0,D*angle,0);n.setScale(size,size,size)};
 g.flex={bounds:elephantBox,frame(t){return s.reduced?0:time(t+(calf?s.calfLag||0:0))},paint(p,c,key){r.run(p,key,calf&&s.elephantbend&&s.k===4&&!s.reduced?s.final:0)}};
 if(calf){
  const touch=r.calf.foot;
  const [x,,z]=E.calfStep(2.57);
  s.printGround={foot:world([x+touch.x,0,z+touch.z]),r:size*.221,height:at[1],
    centre:world([touch.x,0,touch.z]),size,angle,at,time};
 }else{
  s.sipping=waterTimes().map(hit=>({t:hit.when,point:world(hit.point)}));
 }
 return g
}

W.rainMotion=Object.freeze({rig,stream,present,silk,parasol,sip,waterTimes,makeElephant,sneeze,map});
})(window.WindSpace);
