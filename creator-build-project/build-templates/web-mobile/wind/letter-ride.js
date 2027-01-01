/* A letter travels on the strand which was visible from the garden.
 * Both shots use the same curved wire and wheel, with a single transfer
 * of the carriage into the window's local frame. */
(function(W){
'use strict';
const {sin,cos,min,max,hypot,PI}=Math,deg=180/PI;
const {ease}=W.breakfast,{Bridge,seat,shoot}=W.JourneyBridge;
const M=W.hourMail,B=W.birdHouse,{add,sub,turn,blend,local,packed,bearing}=M;
const portal=.641;
const line=(a,b,t)=>a+(b-a)*t;
const outlook=(p,q,fov)=>({eye:p,focus:q,fov});
const mix=(a,b,q)=>outlook(blend(a.eye,b.eye,q),blend(a.focus,b.focus,q),line(a.fov,b.fov,q));
function deck(t){
 const k=bearing(t),base=k.bottom;
 return {base,wheel:k.wheel,spin:k.spin,seat:i=>add(base,turn(packed(i).p,M.cartYaw))}
}
function wax(w){
 const wax=add(w.seat(1),turn([0,.137,.051],M.cartYaw+packed(1).a));
 return outlook(add(wax,turn([-.031,.409,.079],M.cartYaw)),wax,31.437)
}
function lift(a,u){
 const t=portal*ease(.17,1,u);
 const w=deck(t),p=add(w.base,[0,.461,0]);
 const height=.833+1.84*ease(.12,.54,u);
 const eye=add(p,turn([-1.441-.915*sin(PI*u),height,4.142-1.68*ease(.192,.711,u)],M.cartYaw));
 const chase=outlook(eye,add(p,[0,0,-.411*sin(PI*u)]),39.167);
 const camera=mix(mix(a,chase,ease(.011,.489,u)),wax(w),ease(.551,.94,u));
 return {w,camera,t}
}
function unpack(a,u){
 const t=line(portal,1,ease(.011,.439,u)),w=deck(t);
 const z=local(w.base)[2],q=ease(.034,.382,u);
 const tight=wax(w);
 // Approach the last metre from inside the window. The pair of
 // shutters stay behind the camera as the carrier clears the sill.
 const chase=outlook([2.63,2.824,-4.763],[2.683,local(w.base)[1]+.314,z+.162],43.289);
 const s=mix(outlook(local(tight.eye),local(tight.focus),tight.fov),chase,q);
 // Stay on the window axis until the letter has passed the jamb.
 // Pull back first, then pan towards the open beak.
 const take=outlook(blend(s.eye,[1.384,1.964,-1.968],ease(.438,.657,u)),
  blend(s.focus,[.778,1.212,-6.331],ease(.531,.645,u)),line(s.fov,39.548,ease(.448,.668,u)));
 const camera=mix(take,a,ease(.729,1,u));
 return {w,camera,t}
}
function pass(s,u){
 const a=B.original(1);
 const h=ease(.44,.784,u),c=ease(.44,.511,u);
 const p0=add(a.p,[.085*c,.376*c,.094*c]);
 const out=blend(p0,[2.68,1.691,-5.817],ease(.474,.552,u));
 const tip=B.beak(s);
 const dir=s.glance;
 const through=add(tip,turn([0,-.075,.207],dir));
 const up=ease(.535,.639,u),down=ease(.674,.784,u);
 const pose=blend(blend(out,through,up),B.desk,down);
 const bow=.21*sin(PI*up)+.111*sin(PI*down);
 pose[1]+=bow;
 return {p:pose,yaw:line(line(a.a,dir+PI,up),PI-.16,down),roll:6.4*sin(2*PI*h),tilt:7*sin(PI*c)-19*bow}
}
class Letter extends Bridge{
 constructor(v,to){
  super(v,to,'along-the-wire');
  this.car=this.model('索道上的木车',M.trolley());
  this.rim=this.model('咬住细索的轮子',M.roller());
  this.mail=[0,1].map(j=>this.model('山坡来的信 '+j,M.packet(j)))
 }
 note(){return {...super.note(),cable:this.distance,wheel:this.joint,paper:this.ink,picked:this.picked}}
 stage(w,t){
  this.distance=t;
  this.joint=this.world(w.wheel);
  this.car.setPosition(...w.base);this.car.setRotationFromEuler(0,M.cartYaw*deg,0);
  this.rim.setPosition(...w.wheel);this.rim.setRotationFromEuler(w.spin*deg,M.cartYaw*deg,0);
  for(let j=0;j<2;j++){
   const n=this.mail[j];
   n.setPosition(...w.seat(j));n.setRotationFromEuler(0,(M.cartYaw+packed(j).a)*deg,0)
  }
  this.ink=this.world(w.seat(1))
 }
 async depart(v){
  const a=seat(v),s=v.art.summer;
  s.postaway=true;
  const pose=u=>{
   const {camera,w,t}=lift(a,u);
   this.stage(w,t);
   if(!this.whistled&&u>.234&&!this.fast){
    this.whistled=true;window.__windHost?.sceneAccent?.('flowerclock',.169)
   }
   shoot(v,camera.eye,camera.focus,camera.fov)
  };
  pose(0);
  await this.move(v,'up-on-a-wire',3389,pose)
 }
 async arrive(v){
  this.bind(M.offset,M.yaw);
  const a=seat(v),s=v.art.summer;
  s.transit=true;
  const pose=u=>{
   const {w,t,camera}=unpack(a,u);
   this.stage(w,t);
   const q=ease(.34,.593,u)*(1-ease(.66,.832,u));
   s.override={peep:q};
   if(u>=.44){
    const p=pass(s,u),n=this.mail[1];
    this.ink=p.p;n.setPosition(...this.local(p.p));
    n.setRotationFromEuler(p.tilt,(p.yaw-M.yaw)*deg,p.roll)
   }
   if(!this.picked&&u>=.639){
    this.picked=true;
    if(!this.fast&&!v.reduced)window.__windHost?.sceneAccent?.('firclock',.061)
   }
   shoot(v,camera.eye,camera.focus,camera.fov)
  };
  try{
   pose(0);
   await this.move(v,'little-postman',5017,pose)
  }finally{
   s.override=null;s.transit=false
  }
 }
}
W.letterRide=Object.freeze({portal,deck,lift,unpack,pass,wax});
W.followLetter=(v,to)=>new Letter(v,to);
})(window.WindSpace);
