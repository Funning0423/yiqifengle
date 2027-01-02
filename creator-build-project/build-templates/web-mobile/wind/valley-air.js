/* Beyond the aqueduct. A summer valley seen from the two ends of
 * the water ladder. All ridges, trees and cumulus banks have depth.
 * Haze lives on the far slopes, never on the puzzle or the tokens. */
(function(W){
'use strict';
const {PI,sin,cos,min,max,hypot,abs,sqrt,pow}=Math,T=2*PI;
const {mix,tint,random,clip}=W,{ease,value}=W.breakfast;
const high=0xfdf7e4,skyline=0xa7d7e2;
function cloud(g,x,y,z,w,h,r,seed){
 const haze=mix(0x87a4c8,0xa9c6da,.243+.172*seed);
 g.patch(21,12,(u,v)=>{
  const a=T*u,c=cos(a),s=sin(a);
  const bottom=sin(PI*(v-.5)),round=cos(PI*(v-.5));
  const p=round*(1+.054*sin(a*4.0+v*4+seed)+.046*cos(a*3.0-v*1.9));
  const height=bottom*(bottom<0?.448:1)+(.044*cos(5*a+seed)+.051*sin(4*a+2*v))*p;
  const side=.096*sin(2*a+.327*seed-2.31*v)*p;
  const light=.343-.349*c*p+.611*bottom-.108*s*p+side;
  const alabaster=mix(0xe6eef1,0xfffcf0,ease(.289,.696,light));
  const roll=.19*value(2.737*c*p+seed,4.131*bottom+1.749*s*p);
  const colour=mix(haze,alabaster,ease(.014,.564,light+roll-.078));
  return [x+w*c*p,y+h*height,z+r*s*p,colour]
 })
}
function* mountains(o,centre,wideBend=false,estuary=false){
 const {part,shift}=o;
 const sky=shift(0xd1e5e6,0xa6d9e5);
 const hills=part('远岸 · 日光翻过山脊'),vapour=part('远岸 · 从水谷升起的白云');
 hills.noReflection=false;hills.farMountain=vapour.farMountain=true;
 const shade=[0x6689ac,0x4e8296,0x3b716e],bright=[0xa4c5d8,0x91b5b2,0x9cbd83];
 for(let i=0;i<3;i++){
  yield;
  // Smooth only the skyline in angular space. The original lower folds
  // and diagonal brush strokes keep the three ridges distinct.
  const ridge=Array.from({length:287},(_,j)=>{
   const u=j/287;
   const a=T*u-.317*cos(T*u),c=cos(a),s=sin(a);
   const ink=value(c*6.56-i*5.21,s*6.89+21.32*i);
   const line=value(c*22.934+4.903*i,s*22.615+14.71);
   const left=sin(3*a+1.17*i)+.626*cos(7*a+i*1.577)-.345*cos(11*a+.458*i);
   return {h:10.216-i*2.416+3.681*left+3.486*(ink-.291)+1.824*(line-.319)+.419*cos(31*a+i),a,c,s,ink,line,left}
  });
  for(let j=0;j<287;j++){
   const v=n=>ridge[(j+n+287)%287].h;
   ridge[j].crest=(v(-3)+6*v(-2)+15*v(-1)+20*v(0)+15*v(1)+6*v(2)+v(3))/64
  }
  yield* hills.sheets(287,19,(u,v)=>{
   const {a,c,s,ink,line,left,crest, h}=ridge[Math.round(u*287)%287];
   let high=crest+.082*(h-crest)-.326*cos(i*PI*.5);
   if(estuary){
    const headland=.82*left+.097*cos(3*a-.716);
    high=.611*high+1.483-.297*i+.369*headland;
    const cut=ease(.727,.92,c)*(1-ease(.122+i*.018,.363+.03*i,abs(s+.068)));
    high+=(-3.59-high)*cut
   }
   const y=-6.4+(high+6.4)*v;
   const radius=67.126-i*11.737+2.937*left+2.527*line+2.841*ink+1.243*sin(5*a-v*.9)+1.373*v;
   const x=c*radius,z=s*radius+centre;
   // Draw broad diagonals of sun and shadow in the folds. The
   // narrowest bands of colour live just beneath the skyline.
   const m=value(x*.173+v*2.41+23,z*.171-v*1.64);
   const n=value(x*.446-v*4.91,z*.469+v*7.78);
   const facing=cos(9*a-i*1.29-.128*v)+.486*sin(21*a+v+i);
   const lit=clip(.157+.574*m+.293*n+.138*facing);
   const soft=mix(shade[i],bright[i],.757*ease(.27,.87,lit)+.143*lit);
   const harvest=ease(.713,.972,v+.134*m-.099*line)*ease(.561,.832,lit);
   // Distant snow catches the sky on its upper edge. Keep the
   // reflected blue of the valley in the hollows below the snowline.
   const snow=ease(.84,.965,v+.061*(m-.33)+.077*sin(11*a+v*2.87)+.024*facing);
   const glow=estuary?mix(soft,0xffedbf,.157*harvest+.064*snow):
    mix(soft,i===0?0xfff9e4:0xece9bd,i===0?.275*harvest+.53*snow:.277*harvest);
   const haze=clip(.062+.104*(2-i)+.489*(1-ease(.144,.841,v+.231*n)));
   return [x,y,z,mix(glow,sky,haze)]
  })
 }
 const rng=random(812906);
 const leads=[[-9.714,14.036,-48.1,.783],[17.08,16.763,-48.2,.645],
  [-29,14.87,-39.17,.891],[33.5,11.93,-29.6,1.162],
  [-47.8,10.87,-21,1.14],
  // Both workshops look at the same western cloud. Keep the whole
  // bank beyond the furthest orbit of the downriver table.
  wideBend?[-57.667,14.218,27.633,.813]:[-46,13.79,17,.813],[52,12.19,2,.792]];
 for(const [x,y,z,w] of leads){
  yield;
  for(let i=0;i<9;i++){
   const t=(i-4)*.251,reach=1-t*t;
   const b=w*(1.078+2.971*rng()+reach*1.817),size=w*(1.071+reach*(1.036+4.413*rng()));
   cloud(vapour,x+t*10.273*w,y+reach*.877+rng()*.628-(estuary?2.614:0),z+rng()*3.58,b,estuary?.685*size:size,w*2.721,rng())
  }
 }
}
// Interlocking masses, a cooler face underneath, and a slender fork
// of the actual trunk. One crown is never copied by axis scaling.
function crown(g,x,y,z,w,h,r,seed,lo,hi,detail=false){
 const u=detail?14:9,k=detail?9:6;
 g.patch(u,k,(a,b)=>{
  const q=T*a,c=cos(q),s=sin(q);
  const v=sin((b-.5)*PI),equator=cos((b-.5)*PI);
  const plumes=.168*cos(seed+q*4+b*5.1)+.141*sin(3*q-4*b+seed)
        +.086*cos(8*q+v*2.961+seed);
  const rim=equator*(1+plumes*.857);
  const noise=.214*cos(4*q+b*8+seed)+.11*sin(7*q-b*7);
  const normal=.494*v-.298*c*rim+.063*s*rim;
  const p=clip(.383+normal+.622*noise);
  const colour=mix(lo,hi,.25*p+.75*ease(.133,.816,p));
  return [x+c*rim*w+.084*w*v,y+(v+.181*plumes*equator)*h,z+s*rim*r,tint(colour,.945+.057*plumes+.052*p)]
 })
}
// Uneven drooping fans of the firs below the eaves. Each shoot starts
// underneath the next layer. A few broad gaps admit the sky and light.
function spruce(g,x,y,z,h,seed){
 const low=mix(0x174949,0x1b5f50,.49+.417*sin(seed*2.16));
 const high=mix(0x679345,0xa4ba67,.415+.326*cos(seed));
 const bend=h*.033*sin(seed*2.41);
 g.tube([x,y-.124*h,z],[x+bend*.625,y+.734*h,z],.024*h,.012*h,0x68482c,6);
 for(let i=0;i<5;i++){
  const m=.173+i*.142+.026*cos(seed+i*2.36);
  const r=h*(.205-.031*i)*(.941+.122*sin(seed+1.74*i));
  const top=i===4?1.014:.321+m;
  const rot=seed+i*2.115;
  g.patch(16,4,(u,v)=>{
   const a=T*u+rot,c=cos(a),s=sin(a);
   const curl=.17*sin(7*a+rot)+.106*cos(4*a-2*rot)+.096*sin(3*a+seed);
   const w=r*pow(1.-v,.916)*(1.+curl+.093*sin(2*a+4.56*v));
   const f=clip(.289+.196*i/4+.299*sin(v*PI)-.328*c+.43*curl+.041*s);
   const k=m+(top-m)*v-.271*curl*w/h;
   return [x+bend*k+c*w,y+h*k,z+.937*s*w,mix(low,high,f*f)]
  })
 }
}
function copse(g,x,y,z,h,seed,slender=false,detail=false){
 const r=h*(slender?.107:.329);
 const lo=mix(0x194d52,0x2d695a,.387+.323*cos(seed*2.714)),
   hi=mix(slender?0x609870:0x81a950,slender?0x80b477:0xc8d66c,.449+.343*sin(seed));
 const dx=.027*h*sin(seed+.416),dz=.039*h*cos(seed);
 const rise=slender?.561:.694;
 g.tube([x,y-h*.159,z],[x+dx,y+h*rise,z+dz],.028*h,.014*h,0x694c31,6);
 if(slender){
  g.patch(12,16,(u,v)=>{
   const a=T*u,b=sin(v*PI)**.743,c=cos(a),s=sin(a);
   const q=.134*cos(5*a-6*v+seed)+.086*sin(8*a+v*3.57)+.044*sin(3*a+13*v);
   const w=r*b*(1.372-.783*v+q);
   const f=clip(.36+.434*v-.394*c*b+.64*q);
   return [x+w*c+v*dx*1.63,y+h*(.107+v*.893)+q*w*.352,z+w*s+v*dz,mix(lo,hi,f*f)]
  });
  // The wind peels little fans off the sheltered side of a cypress.
  // Keep them inside the silhouette except at a handful of branch tips.
  if(detail)for(let i=0;i<7;i++){
   const a=seed+i*2.396,v=.203+i*.098;
   const w=r*(1.32-.743*v)*sin(v*PI)**.743;
   const u=x+v*dx*1.63+.638*w*cos(a),b=z+v*dz+.704*w*sin(a);
   const radius=w*(.476+.094*cos(seed+i*.662));
   crown(g,u,y+h*(.107+.893*v),b,radius,radius*1.978,radius*.931,seed+i,
    mix(lo,hi,.06+v*.152),mix(lo,hi,.514+v*.321))
  }
 }else{
  crown(g,x+dx,y+h*.659,z+dz,r,h*.336,r*.979,seed,lo,hi,detail);
  for(let i=0;i<(detail?4:2);i++){
   const a=i*2.398+seed,bx=x+cos(a)*r*.871,bz=z+sin(a)*r*.843,
    by=y+h*(.473+.167*sin(2.384*a));
   const size=r*(.655+.144*cos(6*seed+a));
   if(detail)g.tube([x,y+h*.276,z],[bx,by,bz],h*.015,h*.009,0x765334,6);
   crown(g,bx,by,bz,size,size*.879,size*.921,seed+a+1,lo,hi,false)
  }
 }
}
W.valleyAir=Object.freeze({mountains,crown,copse,spruce});
})(window.WindSpace);
