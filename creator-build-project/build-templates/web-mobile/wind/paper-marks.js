/* Marks belong to the emulsion or to the floor of the little theatre.
 * The larger versions hang in the goal clips, using the same shapes. */
(function(W){
'use strict';
const {PI,sin,cos}=Math,T=2*PI;
const {Shape,mix,tint}=W;
const {mount,slab,flower}=W.breakfast;
function shavings(up){
 const g=new Shape;
 for(let j=0;j<(up?3:6);j++){
  const a=j*T/(up?3:6)+.29,c=cos(a),s=sin(a);
  const dx=up?.204:.356,x=dx*c,z=dx*s;
  // Short open curls from a small block plane. A dark cut edge below
  // and one broad ribbon, so they stay legible against honey timber.
  g.patch(17,3,(u,v,i,k)=>{
   const q=u*7.43,l=(.108-.068*u)*(up?1.197:.968),w=(v-.5)*(.133-.041*u);
   const y=(.109-l*cos(q))*(up?1:.68),r=l*sin(q);
   return [x+r*s-w*c,.006+y,z-r*c-w*s,
    tint(mix(0xc4793b,0xffdfa1,.469+.381*sin(q)),k===0?.742:1)]
  })
 }
 return g
}
function frame(up){
 const g=new Shape;
 const base=up?.352:.441,edge=0xc17f3b;
 for(let k=0;k<4;k++){
  const u=PI*k/2,c=cos(u),s=sin(u);
  const at=(x,z)=>[c*x-s*z,.041,c*z+s*x];
  g.tube(at(base,base-.237),at(base,base-.024),.037,.037,edge,8);
  g.tube(at(base-.237,base),at(base-.024,base),.037,.037,edge,8);
  g.ball(...at(base,base),.048,.045,.048,0xffda80,7,5)
 }
 if(up){
  slab(g,0,0,0,.652,.086,.612,.059,0x984e31,0xffedc6,0x7b4931,.022);
  g.box(0,.09,0,.513,.026,.437,0x4a8f95);
  flower(g,0,.139,.017,.214,0xfff6d4,0xf5bb56,.367,.188)
 }
 return g
}
function lamp(up){
 const g=new Shape;
 const bases=up?[[0,0]]:[[.31,.318],[-.31,-.318],[-.31,.318],[.31,-.318]];
 for(const [x,z] of bases){
  const r=up?1:.397;
  g.turned(x,.014,z,[[.18*r,0,0x723a24],[.256*r,.039*r,0xad6136],[.217*r,.118*r,0xdd9f3e],
   [.177*r,.137*r,0xffdd71],[.14*r,.202*r,0xffed8e],[.003,.233*r,0xfffaac]],13);
  g.ball(x-.064*r,.198*r,z-.053*r,.058*r,.048*r,.057*r,0xfffdeb,7,5)
 }
 return g
}
function box(play){
 const g=new Shape;
 if(play){
  for(const k of [-1,1]){
   g.tube([k*.218,.044,-.251],[k*.218,.128,.236],.038,.039,0xc28e55,9);
   g.ball(k*.218,.124,.263,.057,.079,.059,0xffc359)
  }
  g.tube([-.268,.061,-.146],[.268,.061,-.146],.064,.069,0x2e756a,10)
 }else{
  g.tube([-.164,.153,-.143],[.154,.128,.136],.114,.077,0x367798,8);
  g.tube([-.159,.061,-.161],[.158,.044,.134],.087,.071,0x235c7a,8);
  g.ball(0,.208,0,.062,.026,.057,0xffc767)
 }
 return g
}
function mark(site,key,up){
 const drama=site==='playhouse';
 if(key==='moss'||key==='mist')return drama?shavings(up):W.beadDew(up);
 return drama?lamp(up):frame(up)
}
W.paperMarks={box,mark};
})(window.WindSpace);
