/* Seven small overflows in a continuous natural sill. Only an open
 * chute receives a tongue of water, while the stone stays in place. */
(function(W){
'use strict';
const {PI,sin,cos,min,max,abs}=Math;
const {mix,tint,clip}=W,{ease,value}=W.breakfast;
function height(z){
 const p=clip((z+5.002)/1.341);
 return .479-.498*ease(.273,.885,p)+.021*sin(PI*p)
}
function cuts(o){
 const rock=o.part('泉 · 水磨过的小缺口');
 for(let j=0;j<7;j++){
  const x=j-3;
  const g=o.part('泉 · 溢水 '+j,false,(n,t,v)=>{
   const q=W.tiltFeed.pulley(v?.supply,j);
   n.active=q>.016;
   if(n.active){n.setPosition(x,0,0);n.setScale(.381+.661*q,1,1)}
  });
  g.cove='water';g.noReflection=true;
  g.patch(13,27,(u,v)=>{
   const z=-5.184+v*1.649,top=height(z);
   const dz=(height(z-.006)-height(z+.006))/.012;
   const w=.253+.063*sin(PI*v)+.022*sin(13*v+.913*j);
   return [(u*2-1)*w+.026*sin(8*v+2.91*j),top-.039*(1-ease(.046,.185,v))-.017*(2*u-1)**2,z,
    [u,clip(dz/1.54),v,.5]]
  });
  rock.patch(16,25,(u,v)=>{
   const p=u*2-1,z=-5.076+v*1.264+.147*cos(j*2.11)*sin(PI*v),x0=x+p*(.385+.068*sin(PI*v))+.059*sin(6.913*v+j);
   const dip=.173*ease(.126,.571,v)*(1-ease(.917,1,v));
   const y=height(z)+.063*abs(p)**4-.052-dip;
   const tinting=1-.149*abs(p)+.137*value(3*x0,z*16);
   return [x0,y-.113*(1-ease(.064,.177,v))-.183*ease(.83,1,v),z,tint(mix(0x8bc2bd,0xfff1d5,ease(.074,.898,abs(p))),tinting)]
  });
  if(j<6){
   const b=x+.486;
   // The low ridges between neighbouring chutes are fused onto
   // the limestone; these remain visible even with all seven open.
   rock.patch(18,27,(u,v)=>{
    const p=2*u-1,z=-5.064+v*1.232+.134*sin(3.321*j+v*2.17);
    const xx=b+p*(.125+.037*sin(PI*v))+.041*sin(5.862*v+3.415*j);
    const m=sin(3.765*j+12*v);
    const lens=sin(PI*v)**2*(.47+.28*cos(j*2.52+v*4.57)+.14*m);
    const y=height(z)+(.011+.048*lens)*(1-p*p)-.158*p*p-.077*ease(.442,.73,v)+.008*m-.146*ease(.64,.937,v)-.073*(1-ease(.067,.391,v));
    return [xx,y,z,mix(0x62968f,0xffefd0,.721+.162*lens-.386*p*p+.103*m)]
   })
  }
 }
 rock.noReflection=false
}
W.springSlide=Object.freeze({cuts,height});
})(window.WindSpace);
