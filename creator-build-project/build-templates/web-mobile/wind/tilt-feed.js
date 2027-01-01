/* Only the columns involved in gravity turn a tipping shoe or part
 * the stream. The actual model, including a special tile, rides it. */
(function(W){
'use strict';
const {PI,sin,cos,max,abs}=Math,T=2*PI;
const {Shape,clip,mix,tint}=W,{ease}=W.breakfast;
const bins=W.pantrySources??={};
const brick=0xb66636,honey=0xe3a142,wood=0xac6632,seal=0x28706b,ink=0x30505a;
const pin=[0,.267,-4.246];
const incline=Object.freeze({reach:.458,span:1.263,release:.173});
const cascade=Object.freeze({reach:.661,span:1.486,release:.034});
function pulley(b,col){
 if(b&&b.live&&b.top)for(const r of b.entries.values()){
  if(r.col===col&&!r.under&&r.j===0)return b.pull
 }
 return 0
}
function tilt(pull){return (-13.5+47.43*pull)*PI/180}
function pivot(a,h,d){
 return [pin[1]+h*cos(a)-d*sin(a),pin[2]+d*cos(a)+h*sin(a)]
}
function woodArc(b,k,u){
 const alpha=tilt(b.pull);
 const p=clip(u),a=sin(p*PI),s=ease(.096,.961,p);
 // As the hinge rocks back, the last of several births still
 // follows its moving floor. At the lip momentum takes over.
 const [h,z]=pivot(alpha,.047,-.55);
 const end=k.y+incline.release;
 const drop=.278*p+.722*s;
 const along=(k.edge-z)*p;
 const seat=h-along*sin(alpha)/cos(alpha);
 const fly=h+(end-h)*drop+.32*a;
 const level=seat+(fly-seat)*ease(.143,.365,p);
 return [k.x,level,z+along,alpha*180/PI*(1-s),.84*a,(k.col%2?-1:1)*6.15*a]
}
function feed(o){
 const {part,s}=o,axle=part('木斗 · 压在砖边的传动轴');
 for(const f of [-1,1]){
  const x=3.591*f;
  axle.turned(x,-.022,pin[2],[[.104,0,ink],[.085,.181,seal],[.093,.273,honey],[.088,.367,seal],[0,.402,honey]],14);
  axle.tube([x,.154,pin[2]],[x,.026,pin[2]-.339],.047,.06,wood,8)
 }
 axle.tube([-3.631,pin[1],pin[2]],[3.631,pin[1],pin[2]],.048,.048,ink,12);
 for(let j=0;j<7;j++){
  const x=j-3;
  const g=part('木斗 · 对应空位 '+j,false,(n,t,v)=>{
   const r=pulley(v?.supply,j);
   n.setPosition(x,pin[1],pin[2]);n.setRotationFromEuler(tilt(r)*180/PI,0,0)
  });
  const cap=x%2?0x618b80:0x5b8376;
  g.box(0,-.042,-.363,.832,.093,.824,wood);
  g.box(0,.017,-.358,.74,.028,.794,0xe7aa5f);
  g.box(0,.124,-.733,.826,.204,.07,cap);
  for(const d of [-1,1]){
   const u=.389*d;
   g.box(u,.068,-.375,.062,.104,.799,cap);
   g.tube([u,.12,-.778],[u,.12,.023],.027,.027,0xffe4ad,7);
   g.box(u,.127,-.686,.069,.169,.186,seal);
   g.tube([d*.397,0,0],[d*.46,0,0],.084,.071,brick,11);
   g.ball(d*.451,0,0,.021,.05,.05,honey,8,5)
  }
 }
 // This chain and both sheaves turn on the same pull. Nothing moves
 // for a cancelled swap or a refill entirely below a postal gate.
 const chain=part('木斗 · 链条的收放',false,(n,t,v)=>{
  const b=v?.supply;
  const u=b?.live&&b.top?b.pull:0;
  n.setPosition(3.638,.235,pin[2]-.663*u)
 });
 for(let i=0;i<13;i++){
  const z=i*.106-.546;
  chain.tube([-.011,.011,z],[.022,-.011,z+.109],.032,.025,i%2?ink:honey,8)
 }
}
// A real opening piece breaks the surface over the seed, turns once
// in the eddy, then meets the top of the same chute as a normal refill.
function germinate(k,u,stage){
 const b=k.spring,start=ease(-.99,-.03,stage);
 const a=start*3.56+u*2.723,r=(.193*start+.129*sin(PI*u))*(1-u);
 const t=ease(.012,1,u),q=sin(PI*u);
 return [b[0]+(k.x-b[0])*t+r*cos(a),b[1]+.023*start+.419*q+
  (k.y+cascade.release-b[1]-.023)*ease(.547,1,u),b[2]+(k.edge-b[2])*t+r*sin(a),
  14.91*q,204*start+156*t,8.17*sin(T*u)]
}
function race(k,u){
 const t=clip(u),a=sin(PI*t),lean=ease(.377,.948,t);
 return [k.x+.059*sin(T*t),k.y+cascade.release+.476*(1-lean)+.098*a,
  -5.002+(k.edge+5.002)*t,11.72*a,-4.38*a,8.17*sin(T*t)]
}
bins.boatlift=()=>({route:incline,timing:j=>j?j<2?476:407:572,animate(){},flight:woodArc});
bins.springsteps=(_v,socket)=>{
 const shape=new Shape();
 // A flash along each edge, leaving the centre clear over the stone.
 for(const d of [-1,1]){
  shape.patch(6,22,(u,v)=>{
   const z=-5.202+1.716*v,dz=clip((z+5.002)/1.341);
   const w=.21+.124*sin(PI*v);
   const h=W.springSlide?.height(z)??.441*(1-ease(.269,.873,dz));
   return [d*(w+.124*(u-.5)+.048*sin(9*v)),h+.013+.048*sin(PI*v)*sin(u*PI),
    z,tint(mix(0x92ebe3,0xfffdea,u),1,.654*sin(PI*u)*sin(PI*v))]
  })
 }
 const bits=Array.from({length:7},(_,j)=>socket('溢水的浅槽 '+j,shape,true));
 return {route:cascade,timing:j=>j===0?604:j===1?495:417,flight:(b,k,u)=>k.spring?germinate(k,u,b.progress):race(k,u),
  join(k){_v.art.summer.eddy?.(k.x,k.edge,_v.clock,k.j===0?.239:.117)},
  animate(b){
   for(let i=0;i<7;i++){
    const n=bits[i],u=pulley(b,i);
    n.active=u>.013;
    if(n.active){n.setPosition(i-3,0,0);n.setScale(.357+.693*u,1,1)}
   }
  }}
};
W.tiltFeed=Object.freeze({feed,woodArc,race,germinate,pin,tilt,pulley,pivot,incline,cascade});
})(window.WindSpace);
