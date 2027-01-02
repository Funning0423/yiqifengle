/* A bamboo runner that tips towards the cloth, then the same current
 * carried on rolled leaves. The upper and lower trays pivot at opposite
 * ends. The load of each one comes from its own real spawn lane. */
(function(W){
'use strict';
const {min,max,sin,cos,hypot,PI,abs}=Math,T=2*PI,D=180/PI;
const {clip,mix,tint}=W,{ease,slab,mount}=W.breakfast;
const string=0x764123,cut=0xf2bc62,skin=0xba7e39,tip=0x486c69;
const slat=Object.freeze({span:1.389,reach:.632,release:.081}),
 leaf=Object.freeze({span:1.424,reach:.613,release:.109});
const pin=-4.231,bottom=.097,well=-5.123,stem=.361,blade=.961;
function head(plan,col){
 if(!plan?.top||!plan.live)return null;
 for(const e of plan.entries.values())if(e.col===col&&!e.under&&!e.j)return e;
 return null
}
// Stay open until the tail in a column is well clear of the hinge.
function tipBy(plan,col){
 const h=head(plan,col);
 if(!h)return 0;
 const p=plan.progress;
 if(p<0)return .833*ease(-.974,-.184,p);
 return (.833+.167*ease(.01,.173,p))*(1-ease(.592+.189*(h.n-1)/h.n,.986,p))
}
function pitch(plan,c,bay){
 const q=tipBy(plan,c);
 return bay?.04+.112*q+.023*q*sin(PI*clip((plan?.progress||0)*3)):.062+.236*q
}
function leafBend(g){
 // Two turned rims share their inside seam. The vein has a cool
 // illuminated side and a yellow-green return, with no opaque rim.
 for(const sign of [-1,1]){
  g.patch(11,21,(v,u)=>{
   const t=u*PI,c=(.291+.119*sin(t)+.014*sin(5*t+.437))*v;
   const y=.096*v*v*(.86+.14*sin(t))+.019*cos(T*u)*v;
   const tone=mix(0x639b53,0x398068,.61*v+.16*sin(t*4+2.624*v));
   return [sign*c,y,u*blade,tint(tone,.956+sign*.048+.127*v+.115*sin(PI*v))]
  });
  for(let i=0;i<5;i++){
   const d=.081+.153*i;
   g.tube([0,.012,d],[.318*sign,.054,d+.105],.0076,.0038,0xabc763,5)
  }
 }
 g.tube([0,.01,0],[0,.008,blade+.024],.026,.012,0xc5dc7f,7);
}
function stick(g){
 for(const sign of [-1,1]){
  const x=sign*.113;
  g.tube([x,0,-.831],[x,0,.026],.049,.038,skin,10);
  g.tube([x,0,-.736],[x,0,-.699],.056,.056,cut,10);
  g.tube([x,0,-.691],[x,0,-.668],.052,.052,string,9);
  g.tube([x,0,-.061],[x,0,.012],.047,.044,cut,10)
 }
 g.tube([-.147,.001,-.739],[.143,.001,-.739],.033,.03,tip,7);
 slab(g,0,-.084,-.72,.31,.076,.187,.016,string,cut,string,.012,4)
}
function mouths(o,bay){
 const g=o.part(bay?'象湾 · 藤架与一道流水':'伞院 · 七根活竹舌');
 const z=bay?well:pin,height=bay?stem:bottom;
 const cane=new W.Shape;
 if(bay)leafBend(cane);
 else stick(cane);
 slab(g,0,-.301,-4.679,7.398,.136,1.147,.093,string,bay?0x497667:0xbc8147,string);
 const axle=bay?.052:.041;
 g.tube([-3.651,height,z],[3.651,height,z],axle,axle,bay?0x985b32:skin,12);
 for(let i=0;i<8;i++){
  const x=i-3.5;
  g.tube([x,-.281,z],[x,height-.012,z],.054,.048,string,8);
  g.tube([x-.075,height,z],[x+.075,height,z],.074,.074,cut,11);
  for(const d of [-1,1])g.tube([x+.044*d,height,z],[x+.067*d,height,z],.077,.075,tip,10)
 }
 for(let j=0;j<7;j++){
  const a=o.part((bay?'象湾 · 芭蕉卷 ':'伞院 · 竹片 ')+j,false,(node,t,state)=>{
   const v=state?.supply;
   node.setPosition(j-3,height,z);node.setRotationFromEuler(pitch(v,j,bay)*D,0,0)
  });
  mount(a,cane,0,0,0,1);
  if(!bay){
   g.tube([j-3,-.173,-4.967],[j-3,.043,-4.967],.071,.055,cut,10);
   g.tube([j-3,.014,-4.967],[j-3,.048,-4.967],.079,.084,skin,10)
  }
 }
}
function thread(b,k,u){
 const t=pitch(b,k.col,false),a=.764*cos(t),d=pin-k.edge-a;
 const z=k.edge+d*(1-u),runner=max(0,pin-z);
 const rest=k.y+slat.release;
 const y=bottom+runner*Math.tan(t)+.058;
 const soon=ease(pin+.057,k.edge,z),flight=sin(PI*u);
 const on=t*D*(1-ease(pin-.069,pin+.485,z));
 return [k.x,y+(rest-y)*soon+.031*flight,z,on,9.82*(k.col%2?-1:1)*flight,0]
}
function curve(b,k,u){
 const t=pitch(b,k.col,true),r=sin(PI*u),z=well+.109+(k.edge-well-.109)*u;
 const y=stem-(z-well)*Math.tan(t)+.069;
 const a=ease(well+1.162,k.edge,z);
 const ride=t*D*(1-ease(well+1.091,k.edge,z));
 const show=k.type===4?.271:k.type===3?.112:.078;
 const h=y+(k.y+leaf.release-y)*a+r*show;
 const flutter=k.type===4?sin(2*T*u)*16*r:0;
 return [k.x+.033*sin(PI*2*u)*r,h,z,ride,(k.type===3?34:9)*r,flutter]
}
const source=W.pantrySources;
source.bambooyard=()=>({route:slat,flight:thread,timing:i=>i===0?606:i===1?475:412,animate(){}});
source.elephantbend=()=>({route:leaf,flight:curve,timing:i=>i===0?653:i===1?489:426,animate(){}});
W.shelterFeed=Object.freeze({mouths,thread,curve,tipBy,slat,leaf,blade,stem,well,bottom,pin,pitch});
})(window.WindSpace);
