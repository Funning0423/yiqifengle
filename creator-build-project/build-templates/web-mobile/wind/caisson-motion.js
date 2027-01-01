/* Elevation of the two water caissons. The concrete apron, turning
 * arms, gears, sluices and the boat all read this one coordinate system.
 * Looking up the channel is -Z. Downstream gate leaves slide left/right. */
(function(W){
'use strict';
const {PI,sin,cos,abs,min,max,hypot,atan2}=Math,D=180/PI;
const {clip}=W;
const X=1.038,Z=-14.811,water=-.725,R=3.817,axle=water+R;
const gate=3.018,lip=1.597,door=1.241,drift=5.463,curve=3.639;
const bend=drift+curve*PI/2,start=bend+5.681;
// Quintic easing gives the landing zero velocity and zero acceleration.
const ease=(a,b,t)=>{const u=clip((t-a)/(b-a));return u*u*u*(10+u*(6*u-15))};
const toWorld=(caisson,p)=>[X+caisson.x+p[0],caisson.y+p[1],Z+p[2]];
function rail(s){
 if(s<=drift)return [0,s,0];
 const a=min(PI/2,(s-drift)/curve);
 return [curve*(cos(a)-1)-max(0,s-bend),drift+curve*sin(a),a]
}
function pocket(a,i){
 const d=i?-1:1;
 // Numerical world-up basis, independent of the parent arm.
 return {x:d*R*sin(a),y:axle-d*R*cos(a),bearing:-a,deck:0,index:i}
}
function shot(t,crank=0){
 t=clip(t);
 const leave=ease(.771,1,t);
 const close=ease(.015,.147,t),open=ease(.712,.767,t);
 // Optional hand input only rocks a sealed wheel, never the gate joints.
 const turn=ease(.166,.697,t);
 const excursion=clip(crank,-1,1)*(1-ease(.001,.121,t));
 const tilt=PI*turn+Math.sign(excursion)*.277*ease(.284,.976,abs(excursion));
 const pull=(1-close)*(1-ease(0,.253,abs(excursion)));
 const upper=open;
 const A=pocket(tilt,0),B=pocket(tilt,1);
 const s=-8.462*leave;
 const boat=toWorld(A,[0,0,s]);
 return {tilt,A,B,pull,upper,boat,station:s,leave,turn}
}
W.caisson=Object.freeze({X,Z,R,water,axle,gate,lip,door,drift,curve,bend,start,D,ease,rail,shot,pocket,toWorld});
})(window.WindSpace);
