/* The two drying prints share their scored edge. The camera travels
 * along a pier in the print. On the other side the very same relief
 * opens into the flats, the rocking bird and a turning paddle wheel. */
(function(W){
'use strict';
const {Bridge,seat,shoot}=W.JourneyBridge,{ease}=W.breakfast;
const {PI,sin,cos,hypot}=Math;
const B=W.contactBook,A=W.actorBook,c=W.studioPaper;
const frameline=[-.307,-.015,0],eye=[-.307,-.015,1.772],fov=36.12;
const mix=(a,b,t)=>a+(b-a)*t,point=(p,q,t)=>p.map((x,i)=>mix(x,q[i],t));
const put=(p,x,s)=>p.map((u,i)=>u+x[i]*s);
function drying(){
 const x=c.pusher[0],h=c.cord(x+c.page*B.width*.5)-.686*c.page;
 return [x,h,c.pusher[2]]
}
function turnPage(p,lane,pose,u){
 const letgo=ease(.034,.281,u),rise=sin(PI*letgo);
 const exact=put(p,[(lane-.5)*B.width,0,0],c.page);
 const settle=point(pose.pos,exact,letgo);
 settle[0]+=(lane?1:-1)*.128*rise;settle[1]-=.086*rise;settle[2]+=.372*rise;
 return {xyz:settle,angle:[pose.tilt*(1-letgo)*180/PI,0,(lane?1:-1)*2.394*rise]}
}
function arrival(u){
 const pages=ease(.233,.659,u),hop=ease(.514,.819,u);
 return {pages,hop,play:ease(.531,.945,u)}
}
// Near the paper a centimetre of travel moves the bow many more
// pixels than the same travel out above the table. Spend those last
// frames on the shared print, with no static hold or fade.
function brake(r){return r+r*(1-r)*(.323+.576*r)}
function leaveLens(a,p,u){
 const q=brake(ease(.028,.992,u)),s=ease(0,.625,u);
 const pos=point(a.eye,put(p,eye,c.page),q),at=point(a.focus,put(p,frameline,c.page),s);
 pos[0]+=1.167*sin(PI*q);
 return [pos,at,mix(a.fov,fov,q)]
}
function tableLens(a,u){
 const zoom=1-brake(1-ease(.008,.492,u)),land=ease(.661,1,u);
 const turn=ease(.013,.541,u),q=arrival(u);
 const focus=point(A.paper(frameline),[.583,2.708,-9.977],turn);
 const pos=point(A.paper(eye),[2.613,4.414,7.62],zoom);
 pos[0]-=2.83*sin(PI*zoom);
 // The perspective reveals separation between the paper edges.
 const look=ease(.413,.707,u)*(1-land);
 focus[0]+=1.127*look;focus[1]-=.535*q.hop*look;
 return [point(pos,a.eye,land),point(focus,a.focus,land),mix(mix(fov,47.133,zoom),a.fov,land)]
}
class OpenBook extends Bridge{
 constructor(v,to){
  super(v,to,'paper-theatre');
  try{
   const s=v.art.summer;
   this.origin=drying();
   this.prints=[0,1].map(i=>{
    const n=this.model('晾片 · '+(i?'木鸟':'轮渡'),B.centred(i));
    n.setScale(c.page,c.page,c.page);return n
   });
   this.release=()=>{
    s.sheetsAway=false;s.unclip=0;
    for(const {n,run}of v.moving)if(n.name.includes('相馆 · 送到窗边的相纸'))run(n,v.clock,v.state)
   };
   s.sheetsAway=true;
   for(const {n}of v.moving)if(n.name.includes('相馆 · 送到窗边的相纸'))n.active=false;
   this.leaves(s,0)
  }catch(e){this.dispose();throw e}
 }
 leaves(s,u){
  s.unclip=sin(PI*ease(.008,.304,u));
  this.coords=[];
  this.prints.forEach((n,i)=>{
   const q=turnPage(this.origin,i,s.printPose(i),u);
   n.setPosition(...q.xyz);n.setRotationFromEuler(...q.angle);
   this.coords.push(q.xyz)
  })
 }
 async depart(v){
  const a=seat(v),s=v.art.summer;
  await this.move(v,'drying-line',2384,u=>{
   this.leaves(s,u);
   shoot(v,...leaveLens(a,this.origin,u))
  });
  this.release=null
 }
 async arrive(v){
  const a=seat(v),s=v.art.summer;
  s.intro=arrival(0);
  // mount() populated every child in its open theatre pose. Fit the
  // closed paper and its wheel *before* swapping lenses: Cocos can
  // draw between this handoff and the next requestAnimationFrame.
  s.step(v.clock,v.state);
  for(const {n,run} of v.moving)run(n,v.clock,v.state);
  this.root.active=false;
  let call=false;
  try{
   await this.move(v,'raise-curtain',3946,u=>{
    s.intro=this.open=arrival(u);
    shoot(v,...tableLens(a,u));
    if(u>.62&&!call&&!this.fast){
     call=true;window.__windHost?.sceneAccent?.('playhouse',.252)
    }
   })
  }finally{s.intro=null}
  v.setLens(0)
 }
 note(){
  return {...super.note(),goods:'two-prints',delivery:this.coords,fold:this.open?.pages,hop:this.open?.hop}
 }
 dispose(){
  if(this.view?.running)this.release?.();
  this.release=null;super.dispose()
 }
}
W.paperCrossing=Object.freeze({eye,frameline,fov,drying,turnPage,leaveLens,tableLens,arrival});
W.openBook=(v,to)=>new OpenBook(v,to);
})(window.WindSpace);
