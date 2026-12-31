import {Batch, clamp, random, tau, type P} from './SailHarbourCraft';
/** Limestone at sea level. All three landmarks have their own silhouette;
 * the light comes from the same side. +Z is the face seen from the sail. */
export function carveHeadland(stone:Batch,surf:Batch,kind:number){
 const rnd=random(1939+kind*539);
 const {sin,cos,PI}=Math;
 function dome(x:number,y:number,z:number,rx:number,ry:number,rz:number,colors:number[],steps=10,skew=0){
  const offset=rnd()*2,base=stone.positions.length/3;
  for(let k=0;k<5;k++){
   const r=[.67,.99,.91,.63,.21][k],dy=[-.64,-.06,.44,.81,.97][k];
   for(let j=0;j<steps;j++){
    const a=tau*j/steps+offset,side=cos(a),dir=sin(a),s=r*(.94+.092*sin(3*a+.55)+.07*cos(4*a+k*.3));
    const f=.94+.04*sin(3*a)-.116*side+.04*dir+.022*k+.033*rnd();
    stone.v(x+rx*(side*s+dy*skew),y+ry*(dy+.058*r*cos(3*a)),z+rz*dir*s,colors[k],f);
    if(k){
     const i=base+steps*(k-1)+j,q=base+steps*(k-1)+(j+1)%steps;
     stone.quad(i,q,q+steps,i+steps)
    }
   }
  }
  for(let k=1;k<steps-1;k++){
   stone.indices.push(base,base+k+1,base+k);
   const a=base+4*steps;stone.indices.push(a,a+k,a+k+1);
  }
 }
 function ripple(x:number,z:number,rx:number,rz:number){
  surf.disc(x,.039,z,rx*1.85,rz*1.83,0x42dacc,.76);
  for(let k=0;k<2;k++){
   const base=surf.positions.length/3,n=29;
   for(let i=0;i<=n;i++){
    const a=i*tau/n,b=.105*sin(3*a)+.045*cos(5*a-.5),d=1.06+.26*k+b;
    const pulse=clamp(.69+.41*cos(4*a+1)+.17*sin(9*a)-k*.32);
    for(let s=0;s<2;s++){
     const r=d+s*(.067+.098*pulse);
     surf.v(x+rx*r*cos(a),.063-.011*k,z+rz*r*sin(a),0xf6ffff,1,pulse*(1-.57*s));
    }
    if(i){const a=base+2*i;surf.quad(a-2,a-1,a+1,a)}
   }
  }
 }
 function stack(x:number,z:number,w:number,h:number,d:number,bank=false){
  ripple(x,z,w,d);
  dome(x,.01,z,w,h,d,bank?[0x3b7877,0x54898a,0xa99d79,0x6aae58,0xb8d868]:[0x3d777d,0x699091,0xafac8d,0xe4c79c,0xf3dfb5],11,-.126);
 }
 function grove(x:number,y:number,z:number,r:number){
  const leaf=[0x104d45,0x126f52,0x459a50,0x89bb4c,0xb3d85f];
  const a:P=[x,y-.16*r,z],b:P=[x-.166*r,y+.72*r,z+.07*r],c:P=[x+.29*r,y+1.57*r,z-.09*r];
  stone.rod(a,b,.108*r,0x583d2a,7,.092*r);stone.rod(b,c,.094*r,0x765432,7,.049*r);
  stone.rod(b,[x-.57*r,y+1.22*r,z],.081*r,0x775131,6,.04*r);
  dome(x-.51*r,y+1.22*r,z,.57*r,.385*r,.53*r,leaf,8);
  dome(x+.76*r,y+1.46*r,z,.62*r,.43*r,.6*r,leaf,8);
  dome(x+.23*r,y+1.68*r,z,.782*r,.52*r,.673*r,leaf,9,.12)
 }
 if(kind>=3&&kind<6){
  // Old transit pebbles: stay within the original swept clearance
  // envelope next to the boat and grow the moss back over the upper face.
  const w=[1.19,.744,1.854][kind-3],d=[.974,.683,1.432][kind-3],h=[.87,.59,1.04][kind-3];
  const face=[0x34707b,0x547f86,0x799690,0xcab595,0xf5ddab];
  const cap=[0x387275,0x528052,0x76ae43,0xa1c955,0xc3d983];
  ripple(.02*w,.023*d,1.086*w,1.127*d);
  dome(0,.005,0,w,h*.91,d,face,13,-.107);
  dome(-.143*w,.558*h,-.038*d,.79*w,.455*h,.805*d,cap,11,-.166);
  dome(.739*w,0,.483*d,w*.423,h*.541,d*.518,face,10);
  dome(-.868*w,0,.16*d,w*.405,h*.413,d*.392,face,9);
  for(let i=0;i<8;i++){
   const a=i*2.089,p=(.13+.11*rnd())*w;
   const u=w*(.41*cos(a)-.255),v=d*.471*sin(a);
   dome(u,.762*h,v,p,p*(.4+.244*rnd()),p*.826,cap,7,.226);
   if(i%2===0)stone.pebble(u,.902*h,v,p*.148,.046,.048,0xfff4a3);
  }
  return;
 }
 if(kind>=6){
  // Atmospheric perspective is painted into the receding island chain.
  const land=[0x387d96,0x5e9ea4,0x74a7a5,0x8bb790,0xa6cb99];
  const ridge=[0x4b889c,0x539097,0x73a29c,0x7cb79c,0x96c7a2];
  const canopy=[0x287680,0x34817d,0x438e79,0x58a276,0x80b47b];
  const w=[6.77,4.92,8.546][kind-6],h=[2.47,1.91,4.024][kind-6];
  ripple(0,0,w*1.081,w*.557);
  dome(-.253*w,.01,0,w*.792,h*.815,w*.516,land,14,-.14);
  dome(.414*w,.01,-.017*w,.655*w,h*.519,w*.466,land,13,.11);
  dome(-.149*w,.18*h,-.209*w,.533*w,h*1.016,w*.41,ridge,12,.23);
  for(let i=0;i<6;i++){
   const left=i<4;
   dome(w*(i*.236-.695),h*(left?.52:.38),w*.145,.236*w,h*(.264+.493*rnd()),.186*w,canopy,8,.188);
  }
  if(kind===8){
   dome(.022*w,1.13*h,-.146*w,w*.25,h*.344,w*.203,canopy,9,.16);
   dome(.202*w,1.046*h,-.149*w,w*.227,h*.619,w*.226,canopy,9,-.192);
  }
  return;
 }
 if(kind===0){
  // An undercut arch. The opening is part of the mesh and stays open
  // when the camera crosses the stacks, including the far silhouette.
  const n=19,m=12,base=stone.positions.length/3;
  for(let i=0;i<=n;i++){
   const a=PI*(i/n),s=sin(a),c=cos(a);
   const cx=-2.42*c+.27*s,cy=4.33*s-.61,cz=.18*cos(2*a);
   const radius=1.37-.72*s-.147*c+.083*cos(5*a+.73);
   for(let j=0;j<m;j++){
    const v=tau*j/m,k=cos(v),l=sin(v);
    const shape=1+.075*cos(3*v+2.2*a)+.08*sin(4*a-.45*v);
    const x=cx-radius*c*k*shape,y=cy+radius*s*k*shape,z=cz+1.33*radius*l;
    const f=.798+.11*c*k+.146*s*k+.083*l;
    const ink=y<.061?0x508189:y<.27?0x7ca198:k<-.68?0xa08a70:k<-.24?0xd6b98d:k>.52&&s>.73?0x85bf57:k>.75&&s>.48?0xf1d6a2:0xffe0b1;
    stone.v(x,y,z,ink,f);
    if(i){
     const p=base+(i-1)*m+j,q=base+(i-1)*m+(j+1)%m;
     stone.quad(p,q,q+m,p+m)
    }
   }
  }
  ripple(-2.4,-.03,1.55,1.72);ripple(2.46,-.12,1.26,1.55);
  stack(-3.58,.55,1.48,1.29,1.25,true);stack(-4.85,.74,.68,.61,.77);
  stack(3.27,.6,1.01,1.16,1.14);stack(4.45,.36,.72,.52,.61);
  dome(-.11,4.174,-.21,1.06,.46,.93,[0x60933a,0x74a944,0x98c754,0xc8df72,0xe8f18e],11);
  grove(-.26,4.47,-.17,.89);
 }else if(kind===1){
  stack(-.65,.07,3.36,2.38,2.03,true);stack(2.03,.64,1.53,1.18,1.04,true);
  stack(-3.15,1.04,1.11,.95,.9);stack(3.83,.86,.63,.44,.67);
  grove(-1.21,2.19,.25,1.28);grove(.26,1.68,.2,.94)
 }else{
  stack(-2.84,-.48,1.65,2.07,1.31);stack(.49,-.13,2.21,3.97,1.81,true);
  stack(1.69,.8,1.77,1.47,1.39);stack(-1.44,.31,.86,.87,1.21);
  stack(3.76,.58,.69,.7,.91);grove(-.02,3.64,-.12,.701)
 }
}


/** Side marks of the narrow berth, in metres relative to mean sea level.
 * Keep the red can and the green cone different in silhouette as well. */
export function carveBuoy(g:Batch,red:boolean){
 const shade=red?0xb23827:0x0f7064,face=red?0xe55334:0x1a9d70;
 const white=0xffefd2,rail=0x604136,brass=0xe89c47;
 const lathe=(a:number,b:number,ra:number,rb:number,c:number,n=14)=>
  g.rod([0,a,0],[0,b,0],ra,c,n,rb);
 lathe(-.2,.055,.284,.421,0x355259);
 lathe(.053,.165,.427,.456,shade);
 lathe(.158,.207,.456,.433,white);
 lathe(.205,.291,.435,.323,face);
 lathe(.282,.341,.323,.302,rail);
 lathe(.326,.423,.304,.281,shade);
 lathe(.419,.734,.281,red?.253:.211,face);
 lathe(.731,.89,red?.254:.213,red?.248:.176,white);
 lathe(.887,1.107,red?.25:.18,red?.214:.086,face);
 lathe(1.081,1.169,.245,.235,shade);
 lathe(1.162,1.218,.239,.197,brass);
 lathe(1.211,1.424,.117,.129,0xffdf83,10);
 for(let j=0;j<5;j++){
  const a=j*tau/5,x=.148*Math.cos(a),z=.148*Math.sin(a);
  g.rod([x,1.203,z],[x,1.451,z],.0164,rail,5);
 }
 lathe(1.427,1.472,.198,.18,rail);
 lathe(1.459,1.538,.179,.069,brass);
 lathe(1.53,1.602,.038,.041,rail);
 lathe(1.58,red?1.754:1.839,red?.107:.157,red?.109:.006,face,9);
}
