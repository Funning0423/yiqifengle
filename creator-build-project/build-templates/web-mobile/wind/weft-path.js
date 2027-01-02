/* The three drying lines are in the same coordinate system as the
 * working cloth. Integrate a free-hanging chain down each warp thread,
 * so the wind cannot stretch the fine blue borders or unpin the header. */
(function(W){
'use strict';
const {abs,max,min,sin,cos,floor,sqrt,PI,hypot,pow,exp}=Math,T=2*PI,D=180/PI;
const {clip,tint,mix,Shape}=W,{ease,mount,slab}=W.breakfast;
const R=W.waxReel,cedar=0x945938,chestnut=0x6c402a,bamboo=0xdba656,shade=0x163a56;
const flax=0xfff2cb,cream=0xfff5dc,blue=0x246398,steel=0x679fa8,amber=0xffb343;
const pole=[.091,4.427,-10.23];
// x y z span length heading delay colour-pattern
const racks=[
 [...pole,3.574,3.726,0,0,0],
 [-4.781,3.654,-11.816,2.987,3.464,.531,.42,1],
 [-8.343,3.862,-12.764,3.436,3.791,.03,.97,2],
 [5.261,3.231,-12.041,3.797,3.427,-.362,.74,3],
 [7.065,3.569,-15.723,3.097,3.962,-.905,1.29,1],
 [-11.38,3.34,-16.433,3.127,3.228,.842,1.51,3]
];
const place=(r,x,y,z=0)=>[r[0]+x*cos(r[5])+z*sin(r[5]),r[1]+y,r[2]+z*cos(r[5])-x*sin(r[5])];
// Analytic form of the two stamped wax halves. Negative space is left
// by the dye. The ochre centre and the little notch are the letter's.
function petals(x,y){
 const r=hypot(x,y);
 if(r<.251)return 2;
 if(r>1.02)return 0;
 for(let i=0;i<5;i++){
  const a=.53+T*i/5,l=x*sin(a)+y*cos(a),h=abs(x*cos(a)-y*sin(a));
  if(l<=.026||l>1)continue;
  const k=clip((l-.027)/.973),w=.353*(.069+.931*sin(PI*k)**.47);
  if(h<w&&l<1-.08*max(0,1-3*h*h/(w*w)))return 1
 }
 return 0
}
function stencil(i,x,y){
 const r=hypot(x,y);
 if(i===0){
  const n=petals(x/.596,y/.596);
  if(n)return n;
  // The lintel and the twelve pale stitches under the arch.
  const top=sqrt(max(0,.71*.71-x*x));
  if(abs(x)<.745&&((y>0&&abs(r-.711)<.034)||(y<=0&&y>-.741&&abs(abs(x)-.71)<.033)))return 1;
  if(abs(x)<.752&&abs(y+.741)<.036)return 1;
  if(r>.576&&r<.687&&cos(12*Math.atan2(x,y))>.752)return 1;
  if(y>.542&&y<.872&&abs(x)<.04&&y<top)return 1;
  return 0
 }
 if(i===1){
  const l=abs(x)+abs(y);
  return l<.7&&l>.57||l<.303?1:0
 }
 if(i===2)return petals(x*1.294,y*1.294)===1?1:0;
 return abs(y-.32*sin(PI*x))<.136||abs(y+.32*sin(PI*x))<.136?1:0
}
function print(g,rig){
 const r=rig.row,i=r[7],start=g.positions.length/3;
 const n=rig.n=i===0?52:15,m=rig.m=i===0?54:17;
 rig.base=start;
 g.patch(n,m,(u,v)=>{
  const x=2*u-1,y=1-2*v,k=stencil(i,x,y);
  const trim=min(1-abs(x),1-abs(y));
  const swatch=[blue,steel,flax,0x21496b][i],ink=i===2?blue:cream;
  const edge=trim<.024||trim>.064&&trim<.105;
  let c=k===2?amber:k===1||edge?ink:swatch;
  const b=.903+.084*sin(5.15*u+v)+.066*cos(13.797*u+v*2.57);
  c=tint(c,b*(.974+.017*sin(76*x+43*y)));
  return [...place(r,x*r[3]*.5,-v*r[4],.042),c]
 })
}
function ripple(g,rig,p,c,s,time,resist=false){
 const {row:r,base,n,m}=rig;
 const main=r[7]===0,flat=s.reduced;
 const phase=flat?0:time,lag=r[6],late=time-s.flash-lag*.667;
 const open=main ? .162+.838*s.unroll : 1;
 const sail=flat?0:ease(0,.276,late)*(1-ease(.56,1.987,late))+.163*abs(s.swing);
 const y0=r[1],d=r[4]/m,C=cos(r[5]),S=sin(r[5]);
 const gust=flat?0:.658*sail+.241*sin(1.481*phase-.962*lag)+.133*sin(2.391*phase+lag*3.04);
 const loose=main?ease(.867,1,open):1;
 for(let i=0;i<=n;i++){
  const u=i/n,left=(u-.5)*r[3];
  const x0=r[0]+C*left,z0=r[2]-S*left;
  const fold=sin(T*u*1.68+3.14*lag+.97*phase),beam=0.983+0.017*cos(T*u+.71);
  const flutter=flat?0:gust*(.531+loose*(beam-.531))+0.015*loose*sail*sin(T*u+phase*4);
  let y=y0,z=.039;
  for(let j=0;j<=m;j++){
   const k=base+j*(n+1)+i,v=j/m;
   // The concealed rows still exist. Roll the full-length strips into
   // a spiral behind the free edge, without squeezing the print.
   const air=flat?0:clip( .074+0.042*loose*fold*cos(PI*v)+flutter*(.288+1.15*v)+
       (.067+.211*sail)*v*sin(4.271*phase-5.081*v+0.524*u*loose-lag),-.472,1.09);
   const hidden=max(0,(v-open)*r[4]-.5*d);
   const angle=air-hidden/(.226-.0127*hidden);
   if(j){z+=d*sin(angle);y-=d*cos(angle)}
   p[k*3]=x0+z*S;p[k*3+1]=y;p[k*3+2]=z0+z*C;
   const light=1-.09*cos(T*u*1.68+.97*phase+3.14*lag)*v-.162*(1-v)**3+.056*sin(angle)-.198*ease(.042,.343,hidden);
   const q=k*4;
   if(resist){
    // Reuse the stream already resident on the GPU. The four corners
    // of a moving quad agree on pattern index; no extra UV texture.
    c[q]=u;c[q+1]=1-v;c[q+2]=(.913+.065*fold+.038*cos(13.797*u+v*2.57))*light/1.32;c[q+3]=(r[7]+.5)*.25
   }else{
    for(let b=q;b<q+3;b++)c[b]=min(1,g.colors[b]*light);
    c[q+3]=1
   }
  }
 }
}

// All six panels share a single dynamic draw. The moving vertex data never
// changes the hit surface of the puzzle and is disposed with its own scene.
function rigging(view,g,mat,parent){
 const {cc}=view,site=view.art.summer;
 if(!cc.utils?.MeshUtils?.createDynamicMesh)return view.draw(g.name,g,mat,parent);
 const positions=new Float32Array(g.positions),colors=new Float32Array(g.colors);
 const data={positions,colors,indices16:new Uint16Array(g.indices),
    minPos:new cc.Vec3(-14,-1.15,-19),maxPos:new cc.Vec3(12,5.2,-6.437)};
 const mesh=view.own(cc.utils.MeshUtils.createDynamicMesh(0,data,undefined,{
  maxSubMeshes:1,maxSubMeshVertices:positions.length/3,maxSubMeshIndices:data.indices16.length
 }));
 const node=view.draw(g.name,mesh,mat,parent),renderer=node.getComponent(cc.MeshRenderer);
 let last=-9,still=false,flag=-1;
 const run=(n,t,state)=>{
  const r=site.reduced,player=view.ready&&!view.studying;
  if(still&&r&&flag===site.unroll)return;
  // Gentle breeze by the board. Close shots, release and the reveal
  // follow the same director clock as the shutters, with no timer.
  if(!r&&!still&&player&&t-site.flash>3.67&&!site.held&&t-last<.041)return;
  for(const f of g.weft)ripple(g,f,positions,colors,site,t,!!mat&&mat===site.handDye);
  if(site.dyebrook){
   // Lend the travel lens the real centre vertex. A cloth in the breeze
   // can move more than the diameter of the close shot.
   const f=g.weft[0],i=3*(f.base+(f.n+1)*(f.m>>1)+(f.n>>1));
   const centre=site.resistAt??=[0,0,0];
   for(let j=0;j<3;j++)centre[j]=positions[i+j]
  }
  mesh.updateSubMesh(0,data);renderer.onGeometryChanged();
  last=t;still=r;flag=site.unroll
 };
 run(node,0,view.state);view.moving.push({n:node,run});
 return node
}
function stand(g,r,waterline){
 const half=r[3]*.5,wide=half+.317,at=(x,y,z)=>place(r,x,y,z);
 const post=(x,base)=>g.tube(at(x,base,-.16),at(x,.273,-.16),.097,.072,chestnut,10);
 for(const d of [-1,1]){
  const x=d*wide;
  post(x,-r[1]-3.581);
  // Mark the wet part of the bamboo only. Low-cut lashings meet the
  // water and keep the foot readable down the length of the pole.
  const y=waterline-r[1];
  g.tube(at(x,y-.264,-.16),at(x,y+.138,-.16),.101,.099,0x394338,11);
  g.tube(at(x,y+.138,-.16),at(x,y+.22,-.16),.11,.108,0xb27334,11);
  g.tube(at(x,y+.22,-.16),at(x,y+.256,-.16),.108,.11,0xeed28b,11);
  for(let i=0;i<4;i++){
   const h=.121-i*.053;
   g.tube(at(x,h,-.16),at(x,h-.047,-.16),.113,.113,i===2?flax:bamboo,8)
  }
  g.tube(at(x,-1.391,-.16),at(x-.291*d,-.011,-.16),.051,.051,cedar,7);
  g.tube(at(x,-1.911,-.16),at(x,-r[1]-3.437,.94),.061,.11,chestnut,7);
  g.tube(at(x-.143*d,-.198,-.163),at(x-.143*d,.164,.001),.046,.041,bamboo,7);
  g.tube(at(x,-.042,-.161),at(x,-.042,.119),.087,.082,cedar,9)
 }
 g.tube(at(-wide-.123,0,-.053),at(wide+.123,0,-.053),.092,.092,bamboo,14);
 for(let i=-2;i<=2;i++){
  const x=i*half*.462;
  g.tube(at(x,-.081,.059),at(x,.145,.008),.036,.056,i%2===0?chestnut:cedar,7);
  g.tube(at(x,-.086,.067),at(x,-.054,.056),.043,.043,0xd7964a,7)
 }
}
// Keep the cord on the spindle and guide it up to the brass eyes on
// the end of the beam. No separate on-screen prompt or target circle.
function spool(o){
 const {s,part}=o;
 const g=part('染花溪 · 引线的横担'),P=R.spindle;
 const eye=place(racks[0],-2.067,.173,-.124),h=[P[0]-.354,P[1],P[2]-.16];
 g.tube(eye,h,.019,.019,0xffe1ad,7);
 g.tube([P[0],P[1],P[2]-.234],[P[0],-3.543,P[2]-.234],.106,.129,chestnut,8);
 g.tube(P,[P[0],P[1],P[2]-.291],.063,.063,bamboo,9);
 const crank=part('染花溪 · 卷布的小轮',false,(n,t)=>{
  n.setPosition(...P);
  const a=s.reduced?0:s.angle*.784+2.931*s.swing+T*2.044*s.unroll;
  n.setRotationFromEuler(0,0,a*D)
 });
 const h2=0xffcf67;
 for(let i=0;i<22;i++){
  const a=T*i/22,b=T*(i+1)/22,c=t=>[.364*cos(t),.364*sin(t),-.074];
  crank.tube(c(a),c(b),.052,.052,i%2?bamboo:cedar,7);
  if(i%4===0&&i<20)crank.tube([0,0,-.077],c(a),.052,.035,bamboo,7)
 }
 crank.tube([0,0,-.144],[0,0,.063],.121,.098,chestnut,12);
 crank.ball(0,0,.071,.073,.073,.027,h2,10,6);
 crank.tube([.314,.003,-.068],[.313,.003,.186],.049,.066,cedar,7);
 crank.ball(.312,.003,.182,.084,.084,.064,h2,10,6);
}
function* clothes(o){
 const {s,part}=o;
 const timber=part('染花溪 · 晾晒的青竹'),g=part('染花溪 · 晚风里的手染棉');
 g.noSolar=true;g.weft=[];
 for(const row of racks){
  const rig={row};
  stand(timber,row,s.sea);
  print(g,rig);g.weft.push(rig);
  yield
 }
 const p0=g.positions.slice(),c0=g.colors.slice();
 for(const f of g.weft)ripple(g,f,p0,c0,s,0);
 g.positions=p0;
 spool(o)
}
W.weftPath=Object.freeze({racks,pole,place,stencil,petals,ripple,print,stand,clothes,rigging});
})(window.WindSpace);
