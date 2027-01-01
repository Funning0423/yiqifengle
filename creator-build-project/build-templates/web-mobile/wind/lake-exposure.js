/* Projection for the last ferry and the first sheet of paper. Capture
 * the outgoing *world only* in a 3:2 target for just one exposure. Both
 * meshes are viewed on axis while the old terrain is released. */
(function(W){
'use strict';
const {atan,tan,sin,cos,PI,min}=Math;
const {smooth,createNode}=W;
const {focus,aperture:[w,h]}=W.fieldGlass;
const D=180/PI,blend=(a,b,t)=>a+(b-a)*t;
const shotLength=42.895,edge=.944;
const bearing=-.446,altitude=.0985;
const ray=[sin(bearing)*cos(altitude),sin(altitude),cos(bearing)*cos(altitude)];
// The vessel waits for the player at the last real stop. Start again
// from that exact mooring and ease the blades to rest at the shutter.
const coastAt=15.73*(1-.389/2),pauseAt=20.634,seconds=1.812;
function onward(t){
 const x=W.clip(t),r=.181;
 const run=x<r?x*x/(2*r):x<1-r?x-r/2:1-r-(1-x)*(1-x)/(2*r);
 const speed=(pauseAt-coastAt)*min(1,x/r,(1-x)/r)/((1-r)*seconds);
 return {l:coastAt+(pauseAt-coastAt)*run/(1-r),speed}
}
const {fov,image}=focus(shotLength);
function measure(ratio){
 if(!(ratio>0))throw Error('底片比例');
 // Set the same angular projection on both sides of the glass.
 const crop=min(edge,(w-.095)/(h*ratio)),f=2*D*atan(crop*h/(2*image));
 const z=shotLength*tan(f/(2*D)),dw=ratio*image*tan(f/(2*D));
 return {f,crop,z,dx:dw,dy:crop*h*.5,visible:[z*ratio,z],
  negative:[w*shotLength/(2*image),h*shotLength/(2*image)]}
}
function negative(frame,ratio){
 const {f}=measure(ratio);
 const at=[frame.x-.41,frame.y+1.812,frame.z];
 const pos=at.map((a,i)=>a+ray[i]*shotLength);
 return {pos,at,fov:f,full:fov}
}
function follow(start,o,f,u,ratio){
 const t=W.clip(u+.197*u*(1-u));
 const b=negative(f,ratio),a=.5-.5*cos(PI*t),v=smooth(t);
 const d=[f.x-o.x,f.y-o.y,f.z-o.z];
 const drift=(p,q,t)=>p.map((y,i)=>blend(y+d[i],q[i],t));
 return {pos:drift(start.eye,b.pos,a),at:drift(start.focus,b.at,v),fov:blend(start.fov,b.fov,a)}
}
function dolly(u,ratio){
 const {f}=measure(ratio);
 // First pull straight back. Delay yaw until the entire gate is visible.
 const offset=smooth((u-.33)/.67),enter=smooth(u);
 return {eye:[-offset*1.339,.846*offset,image+3.284*enter],
  focus:[0,-.218*offset,-.35*offset],fov:blend(f,43.65,enter)}
}
function size(height){
 const y=height<676?576:864;
 return [y*3/2,y]
}
function target(owner,view,picture,height){
 const {cc}=view;
 const [width,hh]=size(height);
 const tex=owner.keep(new cc.RenderTexture());
 tex.reset({width,height:hh});tex.setFilters?.(2,2);
 const node=createNode(cc,owner.root,'湖面 · 快门');
 const cam=node.addComponent(cc.Camera);
 cam.enabled=false;
 cam.targetTexture=tex;cam.priority=view.cam.priority-2;
 cam.projection=cc.Camera.ProjectionType.PERSPECTIVE;
 cam.fovAxis=cc.Camera.FOVAxis.VERTICAL;
 cam.near=view.cam.near;cam.far=view.cam.far;
 cam.visibility=view.cam.visibility;
 cam.clearFlags=cc.Camera.ClearFlag.SOLID_COLOR;
 cam.clearColor=view.cam.clearColor;
 node.setPosition(...picture.pos);node.lookAt(new cc.Vec3(...picture.at));
 cam.fov=picture.full;
 // The water uses a planar reflection already owned by the scene.
 // It must be drawn before the plate, and it must not contain the plate.
 const mirrors=view.root.getComponentsInChildren(cc.Camera).filter(c=>c!==cam&&c.targetTexture);
 const prev=mirrors.map(c=>c.priority);
 let closed=false,done=false;
 const stop=()=>{
  if(closed)return;
  closed=true;cam.enabled=false;cam.targetTexture=null;
  for(let i=0;i<mirrors.length;i++)if(mirrors[i].isValid)mirrors[i].priority=prev[i]
 };
 const receipt=()=>{stop();done=true};
 const shoot=()=>{
  if(closed||cam.enabled)return;
  for(const c of mirrors)c.priority=cam.priority-1;
  cc.director.once(cc.Director.EVENT_AFTER_DRAW,receipt);
  cam.enabled=true
 };
 return {
  tex,shoot,get ready(){return done},
  close(){cc.director.off(cc.Director.EVENT_AFTER_DRAW,receipt);stop()},
  get pixels(){return width*hh}
 }
}
W.plateSight={onward,seconds,follow,measure,negative,dolly,size,target,shotLength,edge,image,fov};
})(window.WindSpace);
