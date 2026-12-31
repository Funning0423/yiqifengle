/* Two working waterscapes. The paddy contours and piles are part of each
 * landscape, including in the travel camera. No billboard, atlas or deck decal. */
(function(W){
'use strict';
const {Shape,clip,smooth,mix,tint,random,noise}=W;
const {sin,cos,sqrt,abs,max,min,round,floor,ceil,hypot,PI}=Math,T=2*PI;
const ivory=0xffefc4,cloud=0xfff9df,rope=0xe8ad5c,wood=0xa75b32,cedar=0x79402a,sepia=0x502c2b;
const blue=0x336a87,red=0xe44b31;
const tone=(a,l)=>l>1?mix(a,0xffedac,clip(l-1)):mix(a,0x293754,clip(1-l));
function scene(stage,seed){
 const k=clip(Number(stage.ordinal)||1,1,5),parts=[],cells=Array(49);
 const make=(name,transparent=false,animate)=>{
  const g=new Shape();g.name=name;g.transparent=transparent;if(animate)g.animate=animate;parts.push(g);return g
 };
 return {k,r:random(seed),cells,make,parts}
}
function line(g,p,q,r,c,n=6){g.tube(p,q,r,r,c,n)}
function cable(g,n,p,r,c,k=5){
 let a=p(0);for(let i=1;i<=n;i++){const b=p(i/n);line(g,a,b,r,c,k);a=b}
}
function along(g,x,z,X,Z,y,w,h,c){
 const a=Math.atan2(X-x,Z-z);
 g.box((x+X)/2,y,(z+Z)/2,w,h,hypot(X-x,Z-z),c,a)
}
function ellipse(g,x,y,z,w,d,c,n=14){
 const a=g.v(x,y,z,c);
 for(let i=0;i<n;i++){const b=i*T/n;g.v(x+w*cos(b),y,z+d*sin(b),c);g.indices.push(a,a+i+1,a+1+(i+1)%n)}
}
// Softly faceted rock. Distinct waterline, upper lip and a slightly pitched crown.
function stone(g,x,y,z,w,h,d,c,n=8){
 const a=x*7.52+z*2.71;
 g.patch(n,4,(u,v,i,j)=>{
  const t=u*T+a,s=cos(t),f=sin(t),q=noise(i%n+8*x,z),e=(.86+q*.24)*[.64,.94,1,.72,0][j];
  return [x+w*(s*e-.09*v),y+h*([-1,-.56,.19,.78,1][j]+(.17*q-.08)*e-.118*s*e),z+d*f*e,tone(c,.5+.54*v-.13*s-.075*f+.079*q)]
 })
}
function tuft(g,x,y,z,w,h,c,n=7){
 for(let i=0;i<n;i++){
  const a=i*2.41+x,l=w*(.42+.58*noise(i+x,z)),b=sin(a),f=cos(a),u=l*f,v=l*b,s=.18*w;
  const p=g.v(x-u*.05-s*b,y,z-v*.05+s*f,tone(c,.44));
  g.v(x-u*.05+s*b,y,z-v*.05-s*f,tone(c,.65));
  g.v(x+u,y+h*(.52+.54*noise(i+z,x)),z+v,tone(c,1.07+.21*f));g.indices.push(p,p+1,p+2)
 }
}
function cloudBank(g,x,y,z,w,h,c){
 for(let j=0;j<7;j++){
  const f=(j-3)/3,l=(1.15-.53*abs(f))*(.59+.56*noise(x,j));
  g.ball(x+w*f*.85,y+h*l*.5,z+.24*w*sin(j*2),w*(.34+.083*l),h*l,w*.36,(a,b,d)=>mix(c,cloud,clip(.44+.53*b-.23*a-.08*d)),9,5)
 }
}
// The folds on both flanks of a ridge are real. Keep the forested edges
// brightest in the distance as morning mist piles up below the summits.
function mountain(g,x,y,z,w,h,d,c,fog,seed=0,n=27){
 const a=seed*.3;
 g.patch(n,8,(u,v,i,j)=>{
  const b=T*u,A=cos(b),B=sin(b),k=noise(i%n,seed),l=noise(j+seed,i%n);
  const amp=(.94+.077*sin(5*b+a)+.083*sin(7*b-a)+.14*k+.064*l)*(1-v)**.68;
  const r=c===0?0:clip(.46-.32*A-.11*B+.31*k-.16*l+.063*sin(u*22+v*6));
  const col=mix(tone(c,.74),tone(c,1.14),r);
  return [x+w*(A*amp+.21*v*sin(seed)),y+h*(v+.045*l*sin(v*PI)),z+B*d*amp,mix(col,fog,.55*(1-v)**2)]
 })
}
function distant(s,fog,tropical){
 const g=s.make('海风尽头的群峰'),c=s.make('云积成塔');
 const r=random(tropical?319:857);
 for(let i=-4;i<=4;i++){
  cloudBank(c,i*13,6.8+r()*8,-43-r()*10,6+r()*6,1.243+r()*2.54,mix(fog,0xa3b8df,.18))
 }
 for(let i=-5;i<=5;i++){
  const x=i*10.4+r()*4,z=-46+r()*7,h=tropical?2+r()*4.1:6+r()*7;
  mountain(g,x,-2,z,9+r()*7,h,7+r()*6,mix(fog,tropical?0x468392:0x6888b2,.42),fog,33+i,22)
 }
 for(let i=-4;i<=4;i++){
  if(tropical&&i>=-1&&i<=1)continue;
  mountain(g,i*8.8,-1.9,-26-r()*7,6+r()*6,3.5+r()*(tropical?5:6.5),6+r()*4,tropical?0x579998:0x649b9e,fog,76+i,23)
 }
 for(let sign of [-1,1]){
  mountain(g,sign*23,-2,-8,10,9,19,tropical?0x549689:0x47847c,fog,26+sign);
  cloudBank(c,sign*41,8,-12,12,5,mix(fog,0xa3b8df,.2));
 }
}
// Project the solid geometry into an oblique sunlight depth field. Bake
// a hand-coloured penumbra only into nearby stationary vertices, once.
function sunlight(parts,gold){
 const w=323,h=402,d=17,u=gold?.84:.57,v=.46;
 const field=new Float32Array(w*h).fill(-21);
 for(const g of parts){
  if(g.animate||g.transparent||g.skipLight)continue;
  const p=g.positions,f=g.indices,a=new Float32Array(p.length);
  for(let i=0;i<p.length;i+=3){
   const y=p[i+1];a[i]=160+d*(p[i]+u*y);a[i+1]=262+d*(p[i+2]+v*y);a[i+2]=y
  }
  for(let i=0;i<f.length;i+=3){
   const A=f[i]*3,B=f[i+1]*3,C=f[i+2]*3,x=a[A],z=a[A+1],X=a[B],Z=a[B+1],m=a[C],n=a[C+1];
   const x0=max(0,ceil(min(x,X,m))),x1=min(w-1,floor(max(x,X,m))),z0=max(0,ceil(min(z,Z,n))),z1=min(h-1,floor(max(z,Z,n)));
   if(x0>x1||z0>z1)continue;
   const div=(Z-n)*(x-m)+(m-X)*(z-n);if(abs(div)<1e-6)continue;
   for(let j=z0;j<=z1;j++)for(let k=x0;k<=x1;k++){
    const ca=((Z-n)*(k-m)+(m-X)*(j-n))/div,cb=((n-z)*(k-m)+(x-m)*(j-n))/div;
    if(ca<0||cb<0||ca+cb>1)continue;
    const index=j*w+k;field[index]=max(field[index],ca*a[A+2]+cb*a[B+2]+(1-ca-cb)*a[C+2])
   }
  }
 }
 for(const g of parts){
  if(g.animate||g.transparent||g.skipLight)continue;
  const p=g.positions,c=g.colors;
  for(let i=0,j=0;i<p.length;i+=3,j+=4){
   const y=p[i+1],x=round(160+d*(p[i]+u*y)),z=round(262+d*(p[i+2]+v*y));
   if(x<2||x>=w-2||z<2||z>=h-2)continue;
   let mag=0;
   for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
    const diff=field[x+b+(z+a)*w]-y;mag+=diff>.24?1:diff>.086?.67:diff>.037?.22:0
   }
   if(!mag)continue;
   const q=mag/9*(g.shade??.30);
   c[j]+=q*(.103-c[j]);c[j+1]+=q*(.169-c[j+1]);c[j+2]+=q*(.334-c[j+2])
  }
 }
}
function ripple(g,x,y,z,w,d,c,a=0){
 g.patch(16,1,(t,v)=>{
  const b=T*t,r=.023*sin(b*2+a),k=1-v*.051;
  return [x+w*cos(b)*k,y,z+d*(sin(b)+r)*k,c]
 })
}
function flags(g,p,q,n,sag,fabric){
 const at=t=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t-sag*4*t*(1-t),p[2]+(q[2]-p[2])*t];
 cable(g,14,at,.012,sepia,4);
 for(let i=0;i<n;i++){
  const a=at((i+.1)/n),b=at((i+.88)/n),c=at((i+.49)/n),col=fabric[i%fabric.length];
  const j=g.v(...a,col);g.v(...b,tone(col,.86));g.v(c[0]+.118,c[1]-.322,c[2]+.138,tone(col,1.07));g.indices.push(j,j+1,j+2);
  threadHem(g,a,b);
 }
}
function threadHem(g,a,b){line(g,a,b,.017,ivory,4)}
function breeze(s,lagoon){
 const g=s.make(lagoon?'乘风的白燕':'迎光的田鹭',false,(n,t,state)=>{
  const q=t*.21;n.setPosition(4.1*sin(q),3.89+.16*sin(q*3)+.32*state.pulse,-11.8+.82*cos(q));
  n.setRotationFromEuler(0,6*sin(q*2),-6*cos(2*t))
 });
 for(let j=0;j<4;j++){
  const x=.61*j,y=sin(j)*.27,z=abs(1-j)*.4;
  g.ball(x,y,z,.145,.045,.063,cloud,7,4);
  for(let d of [-1,1])g.patch(4,1,(t,v)=>[x+.054*sin(t*PI)+v*(.145-.142*t)-.129*t,y+.144*sin(t*PI)-.037*t,z+d*.382*t,mix(0xfffee9,0xb2c5dc,t**3)])
 }
}
// A continuous crease, half sun and half sky light. The warm edge can
// read from above even when the far side is shaded by a roof.
function blade(g,p,q,width,c,rise=.1,n=4){
 const dx=q[0]-p[0],dz=q[2]-p[2],l=hypot(dx,dz)||1;
 g.patch(n,2,(t,v,i,j)=>{
  const k=(v*2-1)*width*sin(PI*t)**.7;
  return [p[0]+dx*t+dz/l*k,p[1]+(q[1]-p[1])*t+rise*sin(PI*t)-abs(k)*.47,p[2]+dz*t-dx/l*k,tone(c,[.64,1.17,.88][j]+(t-.55)*.26)]
 })
}
function bloom(g,x,y,z,r,c){
 const f=5;
 for(let i=0;i<f;i++){
  const a=i*T/f,u=cos(a),v=sin(a);
  const j=g.v(x,y,z,0xffca43);g.v(x+r*(u*.73-v*.47),y+r*.31,z+r*(v*.73+u*.47),c);
  g.v(x+u*r,y+r*.55,z+v*r,tone(c,1.42));g.v(x+r*(u*.73+v*.47),y+r*.26,z+r*(v*.73-u*.47),c);g.quad(j,j+1,j+2,j+3)
 }
 g.ball(x,y+r*.24,z,r*.26,r*.19,r*.26,0xffbf37,5,3)
}
function riceTree(g,x,y,z,s,hue=0x69a245,seed=0){
 const r=random(420+seed);
 g.tube([x,y-.27*s,z],[x+.21*s,y+1.54*s,z],.176*s,.084*s,cedar,7);
 for(let j=0;j<6;j++){
  const t=j*2.4,b=j===5?0:.61*s,bx=x+b*cos(t),bz=z+b*sin(t),by=y+(1.48+.58*j/6+.47*r())*s;
  g.tube([x+.114*s,y+.89*s,z],[bx,by,bz],.065*s,.04*s,cedar,5);
  const c=mix(hue,0xc0dc4d,j*.052);
  g.ball(bx,by,bz,s*(.72+.11*r()),s*(.533+.145*r()),s*(.612+.157*r()),(a,b,d)=>mix(0x154f54,c,clip(.58+.49*b-.24*a-.17*d)),8,5);
  for(let k=0;k<2;k++){
   const px=bx+(r()-.55)*s*.94,py=by+s*(.19+.24*r()),pz=bz+(r()-.48)*s*.8;
   g.ball(px,py,pz,.311*s,.242*s,.312*s,(a,b,d)=>mix(c,0xd5ed62,clip(.33+.39*b-.36*a-.16*d)*.67),6,4)
  }
 }
}

// 96–100. The shallow trough between two adjacent earthen ridges shares
// both curves. Only the paths under the actual stepping points are level.
const paddyY=j=>j>=-4?-j*.057:.228+min(-j-4,4)*.387+max(0,-j-8)*.156;
const bend=(x,j)=>{
 const q=smooth((abs(x)-2.89)/5.7),e=smooth((abs(j)-3.5)/4);
 return j+.013*cos(x*1.28+j)+q*(1.22*sin(.57*x+j*.21)+.82*cos(.86*x))+
 e*(1.14*sin(.6*x+.171*j)-.96*cos(.35*x-.13*j))
};
function bankWidth(x,j){
 const a=clip((3.75-abs(x))*2)*clip(4-abs(j));
 return (.23+.043*sin(1.37*x+j*.52))*(1-a)+(.347+.05*cos(T*x+.453*sin(j*7)))*a+.023*sin(x*4.1+j*2.63)+.011*cos(x*8+j)
}
function grain(g,x,y,z,s,col,ripe){
 const a=noise(x,z)*5,h=s*(.85+noise(z,x)*.46);
 for(let k=0;k<5;k++){
  const b=a+2.4*k,u=cos(b),v=sin(b),dx=s*(k===3?.086:.43),dy=k===3?1:.46+.39*noise(k+x,z),q=.044*s;
  const p=g.v(x-v*q,y,z+u*q,0x446146);
  g.v(x+v*q,y,z-u*q,tone(col,.71));
  g.v(x+dx*u+v*q*.77,y+dy*h,z+dx*v-u*q*.77,tone(col,1.11));
  g.v(x+dx*u*.48-v*q*.6,y+dy*h*.77,z+dx*v*.48+u*q*.6,tone(col,1.28));g.quad(p,p+1,p+2,p+3)
 }
 if(ripe){
  const p=g.v(x,y+h*.83,z,0x8a6931);
  g.v(x+s*.15,y+h*.97,z+s*.091,0xffec89);g.v(x+s*.42,y+h*.72,z+.17*s,0xfebd32);
  g.v(x+s*.28,y+h*.88,z-.05*s,0xf9df5d);g.quad(p,p+1,p+2,p+3)
 }
}
function terraces(s){
 const {k,cells,make,r}=s;
 const bed=make('含着水光的黄泥田埂'),foil=make('初晴浅水与小溪'),high=make('远村的梯田等高线');
 const reeds=make('稻田生长'),straw=make('田埂旁的水草和石子'),verge=make('中景稻浪');
 const mirror=make('沿埂流动的日光',true,(n,t)=>n.setPosition(sin(t*.42)*.052,0,0));
 const p=(k-1)*.25,gold=smooth((k-2)/3),leaf=mix(0x8ccf42,0xefd438,gold),grn=mix(0x789f3d,0xada041,gold);
 const earth=mix(0xc19969,0xc7955d,p),shallow=mix(0x70bdc1,0x6db9b2,p);
 bed.shade=.214;high.shade=.13;
 for(let j=-21;j<=12;j++){
  const near=j>=-6&&j<=6,play=abs(j)<=3;
  const count=near?play?140:88:54,Y=paddyY(j),dy=paddyY(j)-paddyY(j+1);
  const land=near?bed:high,water=near?foil:high;
  const X=u=>near?(u-.5)*14+Math.sign(u-.5)*9*smooth((abs(u-.5)-.355)/.145):(u-.5)*32;
  const ed=(x,i)=>bend(x,i);
  if(play)for(let i=-3;i<=3;i++)cells[(j+3)*7+i+3]=[i,Y,ed(i,j)];
  const height=[-.15,-.037,-.007,0,0,0,-.012,-.048,-dy-.13],span=[-1.27,-1.11,-.98,-.88,-.32,.85,.96,1.06,1.27];
  land.patch(count,8,(u,v,i,h)=>{
   const x=X(u),z=ed(x,j),w=bankWidth(x,j),a=play?1-smooth((abs(x)-3.4)/.64):0;
   const c=mix(grn,earth,a),base=[0x345f5a,0x63442b,mix(0xa58e42,leaf,.4),tone(c,.97),tone(c,1.17),c,tone(c,.9),mix(0x839942,0x926233,a),mix(0x517a52,0x665647,a)][h];
   const col=tone(base,.938+.13*noise(i,h+j)+.051*sin(x*4.76+j)+.042*cos(x*2-j));
   const end=mix(col,0x9bd4cc,clip((-j-8)*.051));
   return [x,Y+height[h],z+w*span[h],end]
  });
  // The water surface runs to the centre of both banks. Buried overlaps
  // leave no hole or sharp boundary on the low orbit.
  water.patch(count,4,(u,v,i,l)=>{
   const x=X(u),z=ed(x,j)*(1-v)+ed(x,j+1)*v;
   const c=mix(0x256971,shallow,.33+.58*sin(PI*v));
   const hue=mix(c,0xfffaab,.06+.12*sin(.88*x+j*.49)+.075*cos(x*1.1-j*.19));
   return [x,Y-dy-.055,z,mix(hue,0x90c9cb,clip((-j-7)*.05))]
  });
  const q=near?.327:.58;
  for(let x=-7.85;x<7.9;x+=q){
   const X=x+r()*.13,z=ed(X,j),w=bankWidth(X,j),past=play&&abs(X)<3.51;
   const up=Y-dy-.055;
   if(!past&&j<9&&j>-19){
    for(let side of [0,1]){
     if(!side&&r()<.35)continue;
     const h=(.236+.231*p)*(.71+.41*r()),vX=X+side*.063,vZ=z+(.345+.218*side)*(ed(X,j+1)-z);
     grain(near?reeds:verge,vX,up-.023,vZ,h,leaf,k>=4)
    }
    if(near&&r()<.24)tuft(straw,X,Y,z,.102,.128,leaf,5)
   }
   if(!near)continue;
   if(past){
    if(abs(X-round(X))>.281&&r()<.89){
     const Z=z+w*.92;
     tuft(straw,X,Y-.016,Z,.06,.072+.062*r(),leaf,4);
     if(k>=3&&r()>.67)bloom(straw,X+.026,Y+.056,Z,.036,k===5?cloud:0xffad40)
    }
    if(r()>.48){
     const a=Y+.004,Z=z+(r()>.5?1:-1)*w*(.64+.16*r());
     ellipse(straw,X,a,Z,.036+.019*r(),.011,0xb08251,5)
    }
   }
   if(r()<.4){
    const Z=(z+ed(X,j+1))*.5;
    ellipse(mirror,X,up+.006,Z,.047+r()*.08,.011+r()*.01,tint(0xfffed4,1,.57),7);
    if(!past&&r()<.17)ripple(mirror,X,up+.008,Z,.22,.102,tint(0xcef6d0,1,.63))
   }
  }
 }
 // A footpath curves onto the left bank and carries the irrigation flume.
 const bank=make('田野里拣来的溪石');
 for(let side of [-1,1])for(let j=0;j<38;j++){
  const z=-7.4+j*.38,x=side*(4.29+.46*sin(z*.83+.1*side)),y=paddyY(z)-.13;
  const w=.264+r()*.156;
  stone(bank,x,y,z,w,.182+.16*r(),.34,mix(0x776752,0xa4ae75,r()),6);
  if(j%2===1)grain(bank,x-.12*side,y+.104,z,.418+.22*p,leaf,k>3)
 }
 return leaf
}
function house(g,x,y,z,s,thatched=false){
 const dark=0x69412e,warm=0xc79151;
 const roof=thatched?0xbd7841:0x455f72;
 const beam=(u,v,t,w,h,d,c)=>g.box(x+u*s,y+v*s,z+t*s,w*s,h*s,d*s,c);
 beam(0,-.215,0,2.97,1.03,2.03,0x83775d);
 beam(0,.986,0,2.79,1.465,1.787,0xf6cf92);
 beam(0,.414,.976,3.01,.13,.442,warm);
 for(let u of [-1.382,-.625,.634,1.382]){
  beam(u,.98,.906,.102,1.56,.121,dark);beam(u,.98,-.906,.097,1.53,.116,dark)
 }
 beam(0,1.535,.924,2.87,.088,.12,cedar);beam(0,.58,.926,2.86,.076,.13,wood);
 beam(-.04,.926,.931,.994,1.176,.064,0x343c3f);
 for(let j=0;j<7;j++)beam(-.476+.143*j,.92,.977,.043,1.168,.044,0xa05330);
 for(let side of [-1,1]){
  beam(.989*side,1.016,.952,.553,.711,.083,0x3c4043);
  beam(.989*side,1.016,1.006,.451,.603,.038,0xfab448);
  for(let k of [-1,1])beam(.989*side+.105*k,1.016,1.033,.037,.65,.051,cedar);
  beam(.989*side,1.016,1.05,.518,.048,.044,cedar)
 }
 // Hipped roof: the ridge is narrower than the eaves on all four slopes.
 for(let d of [-1,1])for(let end of [0,1]){
  const at=(u,v)=>{
   const U=(u-.5)*2,W=(1.061+.652*v),V=1.248*v;
   return [x+s*(end?d*W:U*W),y+s*(2.61-1.075*v+.114*v**3+.099*U**4*v),z+s*(end?U*V:d*V)]
  };
  g.patch(end?8:23,7,(u,v,i,j)=>[...at(u,v),tone(roof,.75+.26*(1-v)+.17*(i%2)+.13*(j%2)-.086*d)]);
  for(let i=0;i<3;i++)line(g,at(i/3,1),at((i+1)/3,1),.068*s,thatched?rope:0x687b82,7);
  line(g,at(0,0),at(0,1),.052*s,warm);line(g,at(1,0),at(1,1),.052*s,warm)
 }
 beam(0,2.61,0,2.38,.105,.142,dark);
 for(let side of [-1,1])beam(1.03*side,2.658,0,.09,.261,.148,thatched?ivory:warm);
 for(let i=0;i<3;i++)beam(0,.336-i*.09,1.176+i*.179,.934,.18,.214,0xa98764)
}
function mill(s){
 const {make,k}=s;
 const g=make('山家水碓'),X=-.926,Y=1.791,Z=-5.827,R=1.406;
 const feet=make('水渠和闸床'),spray=make('木槽里溢出的泉水');
 const base=make('磨坊与石岸');base.shade=.166;
 for(let j=0;j<4;j++)for(let i=0;i<12;i++){
  const x=-3.49+i*.613,z=-8.43+j*.562;
  stone(base,x,.828,z,.554,.633,.57,mix(0x73844e,0xb8b86d,noise(x,z)),7);
  if(i<6)tuft(base,x+.14,1.25,z,.28,.477,0x86bf3f)
 }
 g.box(1.75,1.18,-7.18,3.24,.59,2.43,0x85684b);house(g,1.77,1.428,-7.24,1.02,true);
 millYard(s);
 for(let j=0;j<4;j++){
  const z=-5.145+j*.286;
  feet.box(X,.295,z,2.36,.128,.31,0x54bdc7);
  for(let h=0;h<2;h++)ellipse(feet,X+.71*sin(j*3+h*2),.364,z+.072*h,.176,.017,0xbaeee1);
  for(let side of [-1,1])stone(feet,X+1.264*side,.28,z,.199,.176,.208,0x89866b,7)
 }
 for(let dz of [-.58,.58]){
  // A-frame braces and a through axle, both independent of the rotating drum.
  for(let d of [-1,1]){
   line(g,[X+.71*d,.265,Z+dz],[X,Y+.09,Z+dz],.083,wood,8);
   line(g,[X+.62*d,.334,Z+dz],[X-.04*d,.581,Z+dz],.054,cedar)
  }
  g.box(X,Y,Z+dz,.392,.372,.172,cedar)
 }
 line(g,[X,Y,Z-1.26],[X,Y,Z+.814],.125,sepia,10);
 g.ball(X,Y,Z+.81,.116,.114,.046,0xe7a345,8,5);
 let phase=0,prev=0;
 const wheel=make('木桶水轮',false,(node,t,state)=>{
  phase+=(t-prev)*(9.2+1.09*k+min(3,state.combo)*state.pulse*12);prev=t;
  node.setPosition(X,Y,Z);node.setRotationFromEuler(0,0,phase%360)
 });
 for(let d of [-1,1]){
  wheel.patch(40,4,(u,v,i,j)=>{
   const a=T*u,r=R*[.812,.918,.944,.918,.812][j],z=d*[.228,.228,.282,.35,.35][j];
   const c=[sepia,wood,rope,0xd28747,cedar][j];
   return [r*cos(a),r*sin(a),z,tone(c,.91+.14*(i%3===0))]
  });
  for(let i=0;i<10;i++){
   const a=T*i/10,l=cos(a),b=sin(a);
   line(wheel,[l*.094,b*.094,d*.282],[l*R*.852,b*R*.852,d*.282],.062,wood,6);
   wheel.ball(l*R*.882,b*R*.882,d*.36,.046,.046,.027,0xfad476,6,3)
  }
 }
 for(let i=0;i<20;i++){
  const a=T*i/20,p=wheel.positions,m=p.length;
  wheel.box(0,R-.104,0,.086,.249,.737,0xaf5f30);
  wheel.box(.032,R+.011,0,.139,.047,.77,0xe1a159);
  for(let j=m;j<p.length;j+=3){const x=p[j],y=p[j+1];p[j]=x*cos(a)-y*sin(a);p[j+1]=x*sin(a)+y*cos(a)}
 }
 // A sluice reaches the leftmost upper buckets. The short vertical fall
 // hits real paddles before the droplets break into the channel.
 const a=-4.51,b=X-.899,h=Y+1.561;
 for(let side of [-1,1]){
  g.box((a+b)/2,h,Z+side*.27,b-a,.243,.084,wood);
  for(let x of [a+.26,b-.49]){
   g.box(x,(h+.281)*.5,Z+side*.267,.113,h-.1,.129,cedar);
   g.box(x,h-.064,Z+side*.267,.16,.074,.196,rope)
  }
 }
 g.box((a+b)*.5,h-.108,Z,b-a,.088,.536,cedar);
 spray.box((a+b)*.5,h+.006,Z,b-a,.091,.438,0x91ded7);
 spray.patch(8,10,(u,v,i,j)=>[b+.32*v,h+.061-.679*v*v,Z+(u-.5)*(.424+.134*v),i%3?mix(0x7bddda,0xe6ffdf,v):cloud]);
 for(let side of [-1,1]){
  const drops=make('溅起的水花',false,(n,t,state)=>{
   const a=((t*1.8+(side<0?.5:0))%1);
   n.setPosition(X-1.04-.48*a,.423+(.172+state.pulse*.122)*sin(PI*a),Z+.28+.114*a);n.setScale(1,1-.54*a,1)
  });
  for(let i=0;i<13;i++)drops.ball(sin(i*624)*.169,.124*sin(i*3.27),cos(i*12)*.181,.046,.061,.042,i%2?cloud:0x8fdfdf,5,3)
 }
}
function millYard(s){
 const {make,k}=s,g=make('磨坊的蓝布帘和小灯笼'),shrub=make('绣球花与溪岸蕨菜'),r=random(1159);
 const x=1.77,z=-6.09,y=1.428;
 for(let i=-2;i<=2;i++){
  const u=x+i*.224;
  g.box(u,y+1.301,z-.035,.212,.397,.032,0x2c5884);
  g.box(u,y+1.149,z-.013,.215,.042,.031,ivory);
  g.ball(u,y+1.346,z-.009,.049,.049,.014,0xf7ce68,8,4)
 }
 line(g,[x-.734,y+1.548,z],[x+.734,y+1.548,z],.035,wood);
 for(let sign of [-1,1]){
  const u=x+sign*1.21;
  line(g,[u,y+1.656,z],[u,y+1.264,z],.018,cedar);
  g.turned(u,y+1.239,z,[[.081,-.187,cedar],[.085,-.142,red],[.122,-.07,0xff5a2b],[.143,.052,0xffaa36],[.085,.171,0xff5730],[.072,.197,cedar]],12);
  line(g,[u,y+1.074,z],[u,y+.933,z],.023,rope);
 }
 // Sun-warmed wicker panels and overlapping battens across the thatch.
 for(let j=0;j<7;j++){
  const v=(j+.6)/7,h=y+1.02*(2.61-1.075*v+.114*v**3)+.005;
  for(let d of [-1,1]){
   const a=-7.24+d*1.248*v*1.02,l=(1.062+.654*v)*1.017;
   cable(g,8,t=>[x+l*(t*2-1),h+.104*v*(2*t-1)**4,a],.016,j%2?0x9c5b29:0xf1b262,4)
  }
 }
 for(let i=0;i<13;i++){
  const u=(i-6)/6;
  for(let d of [-1,1])cable(g,4,v=>[x+1.022*u*(1.061+.653*v),y+1.021*(2.61-1.075*v+.114*v**3+.099*u**4*v),-7.24+d*1.248*v*1.021],.016,i%3?0xc98548:0xe2a556,4)
 }
 const a=-7.59;
 g.box(2.76,3.81,a,.351,.854,.351,0x935942);g.box(2.76,4.19,a,.447,.129,.447,0x76504a);
 g.box(2.76,4.261,a,.236,.026,.236,0x483f49);
 const steam=make('灶烟',true,(n,t)=>n.setPosition(2.76+.052*sin(t),4.24,a));
 for(let j=0;j<7;j++)steam.ball(-j*j*.019,j*.183,0,.114+j*.04,.16+.019*j,.072+j*.024,tint(0xfff7e0,1,.412-.049*j),8,5);
 for(let j=0;j<5;j++){
  const X=[-3.03,-2.78,.816,3.262,3.721][j],Z=[-7.156,-6.548,-5.91,-6.121,-7.222][j];
  for(let i=0;i<5;i++){
   const u=X+.61*(r()-.5),v=Z+.512*(r()-.5),h=1.22+r()*.28;
   shrub.ball(u,h,v,.383,.412,.411,(a,b,d)=>mix(0x316754,0xaaca36,clip(.64+.411*b-.21*a-.12*d)),7,5);
   for(let q=0;q<3;q++)bloom(shrub,u+r()*.29-.16,h+.394,v+r()*.27-.16,.071,k>3?0xff6b4e:q%2?0x8cc1ff:0xebddff)
  }
 }
 for(let i=0;i<14;i++){
  const X=-3.24+.397*i,Z=-5.887;
  if(X>-.2&&X<.3||X>1.1&&X<2.22)continue;
  stone(shrub,X,.82,Z,.276,.61,.194,0x82945c,7);
  tuft(shrub,X,1.25,Z,.22,.386,0x91d03a)
 }
 for(let j=0;j<7;j++){
  const y=1.536-.153*j;
  g.box(1.82,y,-5.576+.154*j,.987,.18,.209,0xbd9565);
  g.box(1.82,(y+.294)/2,-5.576+.154*j,.916,y-.284,.177,0x78614d)
 }
}
function gates(s){
 const {k,make}=s;
 const g=make('分水的木闸');
 // The straight gate crossbars sit on field stones, clear of all 49 centres.
 const stations=[[-3.04,-4.66,1.16],[2.249,-4.67,1.25],[1.747,4.658,1.21]];
 for(let i=0;i<(k<3?1:3);i++){
  const [x,z,w]=stations[i],y=paddyY(z);
  for(let side of [-1,1]){
   const u=x+side*w*.5;
   stone(g,u,y-.054,z,.293,.228,.269,0xa29866,7);
   g.box(u,y+.386,z,.103,1.054,.117,wood);g.box(u,y+.862,z,.151,.059,.142,rope)
  }
  g.box(x,y+.775,z,w+.378,.116,.124,cedar);
  g.box(x,y+.843,z,w+.369,.056,.147,0xe7ac56);
  const sluice=make('水闸 · '+(i+1),false,(n,t,state)=>{
   const raised=state.hit>i||k===5;
   n.setPosition(x,y+.065+(raised?.244:0)+state.pulse*.118,z)
  });
  for(let j=0;j<3;j++)sluice.box(0,.112*j,0,w-.097,.109,.097,j%2?0xb9753e:0xc68b51);
  sluice.box(0,.406,0,.083,.882,.087,wood);sluice.box(0,.899,0,.271,.074,.099,red);
  for(let sign of [-1,1])sluice.box(sign*.318,.116,.06,.054,.36,.035,0x614431);
  for(let j=0;j<3;j++)ripple(g,x,y+.013,z+.184*j,w*.355,.082,0xc9ebe3,j)
 }
}
function threshing(s){
 const {k,make,r}=s;
 const g=make('田头晾晒');
 if(k>=2){
  // A real arched plank crossing towards the mill. Its underside and
  // uprights continue beneath the surface of the pond.
  const bridgeZ=5.774;
  for(let j=0;j<15;j++){
   const u=j/14,x=-3.29+u*3.73,y=-.086+.412*sin(u*PI),z=bridgeZ-.155*sin(u*PI);
   g.box(x,y,z,.275,.117,.99,j%2?0xd0793d:0xc66a37);
   for(let sign of [-1,1]){
    if(j%3===1){
     g.box(x,(y-.118)*.5,z+sign*.452,.102,y+1.19,.102,0x99482d);
     g.box(x,y+.57,z+sign*.452,.137,.084,.15,rope)
    }
    if(j>0){
     const P=t=>[-3.29+t*3.73,.327+.412*sin(t*PI),bridgeZ-.155*sin(t*PI)+sign*.452];
     line(g,P(u-1/14),P(u),.044,0xd94829)
    }
   }
  }
 }
 if(k>=4){
  const x=2.78,z=-5.353,y=.411;
  g.tube([x,y-.282,z],[x,y+1.35,z],.048,.06,cedar,8);
  const coat=make('稻草人举起旧衣袖',false,(n,t,state)=>{
   n.setPosition(x,y+1.115,z);n.setRotationFromEuler(0,sin(t*1.94)*6,3.5*sin(2.32*t)+10*state.pulse)
  });
  line(coat,[-.729,.084,0],[.726,.084,0],.043,wood);
  coat.turned(0,0,0,[[.28,-.531,blue],[.294,-.456,0x497bad],[.233,-.157,0x2a638a],[.213,.082,blue],[.071,.178,0x80aec1]],13);
  for(let sign of [-1,1]){
   coat.tube([.125*sign,.007,0],[.572*sign,-.062,.037],.126,.165,0x427eb0);
   coat.tube([.491*sign,-.051,.03],[.556*sign,-.062,.036],.175,.181,ivory);
   coat.tube([.068*sign,.146,.165],[0,-.131,.242],.021,.016,ivory,5)
  }
  coat.ball(0,.284,0,.199,.195,.173,0xf6c17d);
  for(let sign of [-1,1])coat.ball(sign*.079,.276,.157,.025,.029,.023,sepia,6,3);
  coat.turned(0,.389,0,[[0,0,cedar],[.395,.01,0x9b522a],[.395,.042,0xffb944],[.183,.153,0xee9f28],[0,.228,rope]],23);
  coat.ball(0,.122,.211,.093,.067,.052,red,8,5)
 }
 if(k>=5){
  flags(g,[-2.233,2.861,-5.828],[3.34,3.249,-6.57],16,.398,[0xffb127,0xfb7440,0xffecd6,blue]);
  for(let sign of [-1,1]){
   let x=sign*2.33,z=4.619;
   for(let b of [-1,1]){
    line(g,[x+b*.71,-.54,z-.28],[x+b*.71,.775,z],.049,wood);
    line(g,[x+b*.71,-.54,z+.28],[x+b*.71,.775,z],.049,wood)
   }
   line(g,[x-.993,.671,z],[x+.992,.671,z],.063,wood);
   for(let i=0;i<8;i++){
    const u=x+(i-3.5)*.216;
    g.turned(u,.236,z,[[.14,-.342,0x956323],[.136,-.247,0xf5a933],[.063,.317,0xf9d85b],[.101,.436,0xfcc23b],[.001,.491,ivory]],8);
    for(let j=0;j<4;j++)g.tube([u,.62,z],[u+(r()-.5)*.32,-.092+r()*.164,z+.138],.024,.012,r()<.5?0xffe165:0xefad32,4)
   }
  }
 }
}
function morning(s){
 const {make,k,r}=s,sky=mix(0x50aedb,0x98cfe4,(k-1)*.106),fog=mix(0xc9e9db,0xffdeb3,(k-1)*.214);
 distant(s,fog,false);
 const village=make('半山的屋脊与梯田'),grove=make('遮住院墙的香樟');
 for(let i=0;i<5;i++)house(village,[-6.5,4.7,1.36,-3.18,8.16][i],[2.294,2.327,2.868,3.011,2.677][i],[-11.9,-12.6,-14.88,-15.6,-14.1][i],.57+.24*r(),i%2===0);
 for(let i=0;i<16;i++){
  const a=i<5?-10-i*.42:-16.9+r()*3.62,x=(i<5?[-4.71,3.94,-6.3,6.47,-1.22][i]:(r()-.5)*25);
  riceTree(grove,x,paddyY(a)-.402,a,.576+r()*.66,mix(0x258064,0x7ead42,r()*.65),287+i)
 }
 for(let i=0;i<3;i++){
  const f=make('山脚浮雾',true,(n,t)=>n.setPosition(.393*sin(t*.236+i),0,-.218*sin(t*.21+i)));
  for(let j=0;j<9;j++){
   const x=(j-4)*4.4+(r()-.5)*3.02,z=-10.43-i*5.422-r()*.92,y=paddyY(z)+.95+r()*.812;
   f.ball(x,y,z,3+r()*4,.65+r()*.85,1.33+r()*2.84,(a,b,d)=>tint(fog,1,(.104+.069*(k===2))*(1-a*a)*(1-b*b)),10,5)
  }
 }
 const leaf=terraces(s);
 mill(s);gates(s);threshing(s);
 const bank=make('近岸的稻穗'),lotus=make('水边花草');
 for(let i=0;i<161;i++){
  const x=(r()-.5)*10,z=4.08+r()*2.93,y=paddyY(z)-.128;
  grain(bank,x,y,z,.184+r()*.417+.21*(k-1)/4,leaf,k>3);
  if(i%6===0)bloom(lotus,x,y+.157,z,.055+r()*.067,k<=2?cloud:0xff8446)
 }
 for(let sign of [-1,1])for(let j=0;j<4;j++){
  const x=sign*((j===3?7.67:j===2?6.74:4.91)+r()*1.061),z=-6.23+j*3.6;
  const size=(.66+.419*r())*(j===3?.66:j===2?.74:1);
  riceTree(bank,x,paddyY(z)-.05,z,size,mix(0x40a05e,0xb4ce37,.414),44+j*2+sign)
 }
 for(let j=0;j<21;j++){
  const x=(r()-.5)*6.85,z=3.986+r()*2.245,y=paddyY(round(z))+.034;
  ellipse(lotus,x,y,z,.168,.134,0x63a649,10);
  if(j%(k>1?3:7)===0)bloom(lotus,x,y+.074,z,.12,j%2?0xff8e9e:cloud)
 }
 const fly=make('红蜻蜓落向稻尖',false,(n,t,state)=>{
  const a=t*.86;
  n.setPosition(2.49*sin(a),.577+.074*sin(5*a)+.554*state.pulse,4.178+.37*cos(1.68*a));
  n.setRotationFromEuler(0,85*cos(a),9*sin(t*8))
 });
 fly.ball(0,0,0,.044,.057,.154,red,7,5);
 line(fly,[0,0,.047],[0,.019,.32],.026,red);
 for(let sign of [-1,1])for(let j=0;j<2;j++)blade(fly,[0,.019,0],[sign*(.316-.054*j),.083,-.083+j*.211],.043,0xffd28a,.016,4);
 const wave=make('清晨水纹',true,(n,t,state)=>{
  const cell=cellsAt(s,state);n.active=!!cell&&state.pulse>0;
  if(n.active){
   const u=1-state.pulse;n.setPosition(cell[0],cell[1]-.099,cell[2]+.491);n.setScale(.34+u*.94,1,.68+.28*u)
  }
 });
 for(let j=0;j<2;j++)ripple(wave,0,0,0,.328+.213*j,.084+.061*j,tint(0xe7f9f5,1,.59),j);
 breeze(s,false);
 return {sky,fog,yaw:-8,pitch:11.7,distance:17.64,aim:-3.08}
}
function cellsAt(s,state){return state.lastCell>=0?s.cells[state.lastCell]:undefined}
function finish(s,props,late){
 sunlight(s.parts,late);
 return {...props,cells:s.cells,parts:s.parts}
}
W.locations.paddy=stage=>{const s=scene(stage,105137);return finish(s,morning(s),s.k===5)};

// 101–105. Long cedar runs lead to the boathouse. The end grain breaks
// over real crossbeams; open walks at both sides still reveal the lagoon.
const tide=-.474;
function pile(g,x,y,z,r=.084,top=true){
 g.turned(x,0,z,[[r*.97,-1.996,0x28545a],[r*1.05,-.648,0x326563],[r,-.42,0x6b5345],[r,y-.044,wood],[r*.91,y,0xf2b566],[.001,y,0xffda83]],8);
 if(top){
  for(let j=0;j<2;j++)g.turned(x,y-.135+.032*j,z,[[r*1.04,0,0x83532e],[r*1.14,.015,0xd58a44],[r*1.04,.031,ivory]],9);
  g.ring(x,y+.002,z,r*.675,r*.138,0xbd7437,12)
 }
}
function pier(s){
 const {k,cells,make}=s,r=random(142411);
 const wet=make('潮水浸过的桩脚和斜撑'),top=make('风干的杉木跳板'),grainMarks=make('木纹与桐油钉'),slats=make('两岸的木排');
 const beams=make('纵梁和撑头'),loops=make('晾绳与渔网');
 const xAt=(x,z)=>x+.0123*sin(1.631*z+.787*x),zAt=(x,z)=>z+.013*cos(.81*x+z*1.13);
 const height=(x,z)=>.013*sin(.97*x+.42*z)+.017*cos(1.74*z-.49);
 top.shade=.257;grainMarks.shade=.26;
 // Three boards meet along each run. Each butt joint lands over one of the
 // beams at j ± .23. Keep the support plane flat around every playable centre,
 // flexing only in the space between two pieces. Side walks remain open.
 const stagger=[[-1.77,.77],[-.77,2.23],[-2.23,.23],[-.23,1.77],
                [-1.23,1.23],[-1.77,1.77],[-2.23,.77]];
 const seam=i=>i*.5+.25+.029*sin(i*2.35)+.024*cos(i*1.59)+(i%2?-.018:.018);
 function course(i){
  const kx=.5*i,lo=i===-7?-3.485:seam(i-1)+.0025,hi=i===7?3.485:seam(i)-.0025;
  const width=hi-lo,centre=(lo+hi)*.5;
  const back=kx>=1&&kx<=2?-3.431:-3.38-.049*noise(i,16);
  const front=3.386+.036*noise(i,17);
  const cuts=[back,...stagger[(i+7)%7],front];
  // Mitre the two left ends to the actual back edge of the slanted gangway.
  const landing=x=>3.565+(x+3.041)*Math.tan(.255)-.109/cos(.255)-.006;
  function deck(z){
   const row=clip(floor(z),-3,2),t=clip((z-row-.324)/.352);
   return height(kx,row)*(1-t)+height(kx,row+1)*t
  }
  for(let j=0;j<3;j++){
   const a=cuts[j]+(j?.004:0),b=cuts[j+1]-(j<2?.004:0);
   const seed=13*i+3*j+139,grain=noise(seed,4);
   const base=mix(k>=4?0xbd8152:0xc68f60,k>=4?0xf7c590:0xffdfa5,.355+.431*grain);
   const hue=mix(base,0xffecc1,.047+.069*cos(kx*1.421-.711));
   const e=.009+.004*noise(seed,28),thick=.101+.011*noise(seed,9);
   const spans=[a,a+.014];
   for(let row=-3;row<=3;row++)for(let q of [-.324,.324]){
    const z=row+q;if(abs(z)<3&&z>a+.016&&z<b-.016)spans.push(z)
   }
   spans.push(b-.014,b);
   const leftCut=j===2&&i<=-6;
   // A round-over above the cooler cut face, a low glint on the sunward
   // arris. The top between the bevels is level across the full width.
   const profile=[[lo,-thick,.51],[lo,-.011,.77],[lo+e,0,1.05],
                  [centre,0,1.014],[hi-e,0,.97],[hi,-.011,.79],[hi,-thick,.56]];
   const n=profile.length;
   let prev=-1;
   for(let m=0;m<spans.length;m++){
    const end=m===0||m===spans.length-1,nearEnd=m>=spans.length-2;
    const z=spans[m],idx=top.positions.length/3;
    for(let [x,dy,light] of profile){
     const zz=leftCut&&nearEnd?landing(x)+z-b:z;
     const fade=.009*cos(1.28*zz+.243*seed)-.019*sin(.96*zz-.86*kx);
     top.v(x,deck(zz)+dy-(end&&dy===0?.008:0),zz,tone(hue,light+fade-(end?.058:0)))
    }
    if(prev>=0)for(let u=0;u<n;u++){
     const v=(u+1)%n;top.quad(prev+u,idx+u,idx+v,prev+v)
    }
    if(end)for(let u=1;u<n-1;u++){
     if(m)top.indices.push(idx,idx+u+1,idx+u);
     else top.indices.push(idx,idx+u,idx+u+1)
    }
    prev=idx
   }
   // Follow each slope break so the hairline grain never dives under a
   // bent plank. Leave the bolt and end-grain cuts clear at both ends.
   const start=a+.119+.156*noise(seed,31),stop=b-.148-.167*noise(seed,37);
   if(stop>start+.33)for(let sign of [-1,1]){
    const hueMark=sign>0?tone(hue,.877):tone(hue,1.19);
    let head=-1;
    for(let z of [start,...spans.filter(q=>q>start&&q<stop),stop]){
     const u=(z-start)/(stop-start),bend=.061*sin(6.38*u+.614*seed);
     const x=centre+width*(sign*(.217+.053*sin(u*3.17+seed))+bend);
     const t=.001+.007*sin(PI*u);
     const at=grainMarks.v(x-t,deck(z)+.002,z,hueMark);
     grainMarks.v(x+t,deck(z)+.002,z,hueMark);
     if(head>=0)grainMarks.quad(head,head+1,at+1,at);
     head=at
    }
   }
   for(let sign of [-1,1]){
    const x=centre+sign*.187*width;
    const z=sign>0?(leftCut?landing(x):b)-.067:a+.067;
    ellipse(grainMarks,x,deck(z)+.0025,z,.019,.018,0x9a643c,7);
    ellipse(grainMarks,x-.003,deck(z)+.0035,z-.004,.011,.009,0xe8b779,5)
   }
   if(width>.34&&grain<.37){
    const z=round((a+b)*.5),x=centre-.071;
    grainMarks.ring(x,deck(z)+.003,z,.032,.011,tone(hue,.728),12,2.89);
    ellipse(grainMarks,x,deck(z)+.003,z,.009,.047,tone(hue,.81),7)
   }
  }
 }
 for(let i=-7;i<=7;i++)course(i);
 for(let j=-3;j<=3;j++){
  const Y=height(0,j),left=3.62+[.093,.954,.217,.635,.081,.968,.351][j+3],right=3.61+[.881,.087,.457,.754,.082,.039,.456][j+3];
  for(let z of [-.23,.23]){
   beams.box((right-left)*.5,Y-.155,j+z,right+left,.199,.113,0x864a2b);
   beams.box((right-left)*.5,Y-.238,j+z,right+left+.063,.026,.146,0x4c4a3d)
  }
  for(let i=-3;i<=3;i++)cells[(j+3)*7+i+3]=[xAt(i,j),height(i,j),zAt(i,j)];
  for(let d of [-1,1]){
   const w=(d===-1?left:right)-3.52;
   for(let a=-1;a<=1;a++)slats.box(d*(3.491+w*.5),Y-.051,j+.264*a,w,.1,.243,mix(0xd08441,0xffdf9b,r()*.841));
   const x=d*(3.71+(w>.5?w*.523:0));
   pile(wet,x,.13+.063*r(),j,.092);
   const next=j+1;
   if(next<=3&&d===(j%2===0?-1:1)){
    for(let a=0;a<3;a++)slats.box(d*(3.714+.18*a),Y-.045,j+.52,.172,.079,1.265,mix(0xe7ad62,0xfad590,r()));
    pile(wet,d*4.019,.216,j+.616,.076);
    cable(loops,7,q=>[d*(3.698+.291*q),.144+q*.06-.09*sin(PI*q),j+.615*q],.016,ivory)
   }
  }
  // Visible under the planks in the near and three-quarter cameras.
  for(let i=0;i<5;i++){
   const x=-3.25+i*1.625;
   pile(wet,x,Y-.081,j+.148,.087,false);
   for(let sign of [-1,1])line(wet,[x,-.763,j+.148],[x+.514*sign,Y-.098,j+.15],.041,0x785441)
  }
  // Short stringers tie successive pairs of beams below the cedar skin.
  if(j<3)for(let i of [[1.53,-2.47],[-.475],[2.50,-1.52],[.53,-2.46],[1.48],[-1.51,2.46]][j+3]){
   for(let a=-1;a<=1;a++)beams.box(i+a*.216,Y-.174,j+.496,.193,.11,1.108,a?0xc68c52:0xf4b96f)
  }
 }
 // Short landing, supported all the way to the boathouse door.
 for(let i=0;i<9;i++){
  const z=-3.544-i*.22,y=min(.237,.038*i);
  slats.box(1.468,y-.061,z,1.41,.129,.211,i%2?0xe49a57:0xeeb365);
  if(i===1||i===5)for(let sign of [-1,1])pile(wet,1.469+.713*sign,y+.368,z,.076)
 }
 // A branching mooring reaches back towards the viewer. Captive cords
 // attach to the heads of piles outside the last row.
 for(let i=0;i<14;i++){
  const x=-3.041-.066*i,z=3.565+.236*i;
  slats.box(x,-.062,z,1.076,.117,.218,mix(0xd28546,0xffdf9d,r()),-.255);
  if(i%4===1)for(let side of [-1,1])pile(wet,x+.505*side,.31,z,.088)
 }
 for(let j=0;j<3;j++)for(let side of [-1,1])cable(loops,6,u=>[-3.041-.066*(1+4*j+4*u)+.505*side,.23-.142*sin(u*PI),3.565+.236*(1+j*4+4*u)],.018,ivory);
 if(k>1)for(let j=0;j<4;j++)loops.ring(-3.287,.009+j*.017,4.75,.326-.041*j,.027,0xffdb9c,19,.74)
}
function reefIsland(g,x,y,z,w,d,h,seed,sand,rock){
 const n=29,base=tide-.034;
 function edge(a){return 1+.09*sin(3*a+seed)+.08*cos(5*a-seed*3)+.028*cos(9*a+seed)}
 g.patch(n,8,(u,v,i,j)=>{
  const a=T*u,b=cos(a),f=sin(a),q=noise(seed,i%n),D=edge(a);
  const l=[1.329,1.099,1,.891,.781,.683,.414,.201,0][j]*D;
  const Y=[-1.241,-.122,0,.129,.292,.37+h*.22,.43+h*.6,.41+h,.432+h][j];
  const c=[0x47aaaa,0x79d7c2,0xc0e6be,0xf5db9d,sand,rock,tone(rock,1.15),tone(rock,1.23),tone(sand,1.17)][j];
  return [x+w*b*l,base+Y+y+q*l*.072,z+d*f*l,tone(c,1.029+.062*q-.074*b-.061*f)]
 })
}
function tableCoral(g,x,y,z,w,c,n=12){
 const count=6;
 g.patch(n,count,(u,v,i,j)=>{
  const a=u*T,l=[.088,.134,.304,.98,1,.831,0][j]*(.94+.087*cos(5*a+x));
  const h=[-.55,-.23,-.04,.126,.2,.146,.039][j]+l*.067*sin(3*a);
  return [x+w*l*cos(a),y+w*h,z+w*l*sin(a),tone(c,[.33,.52,.66,.84,1.41,1.05,.87][j]-.08*cos(a)+.16*(i%2))]
 })
}
function fanCoral(g,x,y,z,h,c,t=.1){
 const root=[x,y,z];
 const P=(a,b)=>[x+h*a*cos(t),y+h*b,z+h*(a*sin(t)-.29*b)];
 for(let j=-2;j<=2;j++){
  const p=P(j*.16,.315),q=P(j*.259,.748-.065*abs(j)),k=P(j*.275,.984-.103*abs(j));
  g.tube(root,p,h*.087,h*.069,tone(c,.58),5);
  g.tube(p,q,h*.074,h*.053,c,5);
  g.tube(q,k,h*.061,h*.047,tone(c,1.19),5);
  g.tube(p,P(j*.277+.097,.656-.056*abs(j)),h*.041,h*.009,tone(c,1.11),5);
  g.ball(...k,h*.052,h*.074,h*.055,tone(c,1.32),5,3)
 }
}
function seaGarden(s){
 const {k,make,r}=s;
 const floorG=make('潮池的白沙和蓝洞'),reef=make('珊瑚石灰岩和沙岸'),wet=make('潮沟的倒影',true);
 const coral=make('水下的鹿角珊瑚'),porites=make('白礁间的桌珊瑚');
 const sparkle=make('水底的阳光'),foam=make('潮沫与薄波',true,(n,t)=>n.setPosition(.082*sin(1.27*t),.021*sin(1.002*t),.074*cos(.937*t)));
 const dusk=k>=4,ink=dusk?0x23568c:0x167ca4,shallows=dusk?0x3dbeb5:0x5eddd0;
 const X=u=>{const x=u*2-1;return x*12+Math.sign(x)*45*smooth((abs(x)-.791)/.209)};
 const Z=v=>{const z=v*2-1;return z*13.5+Math.sign(z)*44*smooth((abs(z)-.77)/.23)};
 const shoal=(x,z)=>clip(.35+.25*cos(x*1.11-z*.283)+.25*cos(.482*z)+.184*sin(z*2+x*.51));
 const bed=(x,z)=>-1.478+.354*shoal(x,z);
 floorG.patch(114,128,(u,v)=>{
  const x=X(u),z=Z(v),h=shoal(x,z),l=clip((hypot(x*.98,z*.761)-6.25)/8.22);
  const c=mix(dusk?0x1d7f93:0x238ca8,dusk?0x9be5b7:0xa7f4cf,h*.839);
  return [x,bed(x,z),z,mix(c,ink,l)]
 });
 // Above the coloured seabed, a continuous moving coast. Depth-tested piles,
 // shoals and fan coral can be seen through the shallows.
 wet.patch(101,110,(u,v)=>{
  const x=X(u),z=Z(v),h=shoal(x,z),w=clip((hypot(x,z*.817)-6.72)/10);
  const b=.53+.036*sin(z*7+x)+.022*sin(z*14-x*3)+.017*cos(z*4-x*9);
  return [x,tide+.01*sin(x*2.24+z*3.13),z,tint(mix(shallows,ink,clip(.14+.51*(1-h)+.45*w)),b+.53,.29+.13*h+.49*w)]
 });
 for(let j=0;j<342;j++){
  const x=(r()-.5)*18,z=(r()-.5)*21;
  if(abs(x)<3.45&&abs(z)<3.26&&j%5>0)continue;
  const w=.086+r()*.417,l=.018+r()*.041;
  sparkle.patch(4,1,(u,v)=>[x+w*(u-.5),bed(x,z)+.049,z+l*sin(T*u*.713)+v*.011,tint(0xc9fbdc,.83+r()*.16)]);
  if(j%2)foam.patch(5,1,(u,v)=>[x+w*(u-.5),tide+.04,z+l*sin(T*u*.708)+v*.021*sin(u*PI),tint(0xf5ffdd,1,.616)])
 }
 const islands=[[-5.42,-8.36,4.26,3.395,.438],[3.46,-10.33,4.52,3.16,.399],[4.725,6.466,3.973,2.391,.152],[-7.213,3.04,2.44,2.282,.184],[11.027,-.76,4.673,5.32,.214]];
 for(let i=0;i<islands.length;i++){
  const [x,z,w,d,h]=islands[i];
  reefIsland(reef,x,0,z,w,d,h,11+i,0xffe6ab,0xf0d79b);
  for(let j=0;j<17;j++){
   const a=T*j/17,u=x+cos(a)*w*(.52+.354*r()),v=z+sin(a)*d*(.522+.38*r()),L=.183+r()*.383;
   stone(reef,u,-.163,v,L,L*(.51+.728*r()),L*(.82+.77*r()),mix(0xb4b9a6,0xffedcf,.31+.61*r()),8)
  }
  for(let j=0;j<7;j++){
   const a=-1.4+r()*3;
   foam.patch(12,1,(u,v)=>{
    const t=a+.371*u;
    return [x+w*(1.11+.031*v)*cos(t),tide+.037,z+d*(1.12+.029*v)*sin(t),tint(cloud,1,.54*sin(u*PI))]
   })
  }
 }
 const gardens=[[-2.772,4.43],[-.792,5.623],[2.333,4.784],[3.931,2.12],[-3.68,-3.916],[-.392,-4.22],[-4.033,1.444],[3.261,-4.493],[-2.185,-6.991],[4.824,-6.317]];
 for(let i=0;i<gardens.length;i++){
  const [x,z]=gardens[i];
  for(let j=0;j<7;j++){
   const u=x+(r()-.5)*1.42,v=z+(r()-.5)*1.044;
   if(abs(u)<3.611&&abs(v)<3.65)continue;
   const d=.194+r()*.297,c=mix(0x68aaa6,0xd8eabd,r());
   stone(reef,u,-.968,v,d,.273+r()*.426,d*1.26,c,7);
   const hue=[0xff624d,0xf8aa43,0xea7996,0x996fc4,0xff9354,0xffe4ab][(j+3*i)%6];
   if(j%3===0)fanCoral(coral,u,-.77,v,.365+(k>1?.383:.189)*r(),hue,i*.93);
   else if(j<3||k>1){
    tableCoral(porites,u,-.576,v,d*(k>1?.968:.682),hue,11);
    if(k>1)tableCoral(porites,u+d*.33,-.468,v-.095,d*.57,tone(hue,1.29),11)
   }
  }
 }
 // Low branching lines of concentrated light follow the actual seabed.
 for(let i=0;i<54;i++){
  const X=-4.38+8.76*noise(21,i),Z=(i%2===0?1:-1)*(3.82+2.376*noise(i,37)),R=.105+.222*noise(i,19);
  for(let j=0;j<3;j++){
   const a=T*j/3+X*Z;
   sparkle.patch(3,1,(u,v)=>{
    const q=u*R,b=(v-.5)*(.01+R*.042)*(1.2-u)+.043*sin(PI*u);
    const x=X+cos(a)*q+sin(a)*b,z=Z+sin(a)*q-cos(a)*b;
    return [x,bed(x,z)+.046,z,mix(0xbef6d1,0x63cfca,u)]
   })
  }
 }
 for(let j=0;j<26;j++){
  const x=(r()-.5)*10,z=(r()-.5)*9.99;
  tuft(coral,x,bed(x,z)-.041,z,.274,.382,0x30ab8c)
 }
 // Separate, moving bands of reflected light. They stay below the plank faces.
 const sun=make('潟湖波光',true,(n,t)=>n.setPosition(.192*sin(t*.68),.023*sin(t*1.3),.088*sin(t*.94)));
 for(let i=0;i<298;i++){
  const x=(r()-.5)*23,z=-20+r()*28,w=.03+r()*.372;
  ellipse(sun,x,tide+.054,z,w,.009+r()*.018,tint(dusk?0xffeda4:0xe7ffff,1,.288+.432*r()),6)
 }
}
function palm(g,x,y,z,S,lean,a=0){
 const X=x+lean*S,Z=z+sin(a)*S*.29,Y=y+2.38*S;
 let p=[x,y-.47,z];
 for(let j=0;j<9;j++){
  const t=(j+1)/9,q=[x+lean*S*sin(t*1.39)/sin(1.39),y+2.38*S*t,z+(Z-z)*t*t];
  g.tube(p,q,S*(.136-.048*t),S*(.102-.043*t),j%2?0x9f5f39:0xbf8350,8);p=q
 }
 for(let j=0;j<12;j++){
  const b=j*2.398+a,A=cos(b),B=sin(b),l=S*(1.13+.515*noise(x,j)),w=l*(.087+.052*noise(j,z)),h=S*(.52-.089*(j%4));
  function pt(t,v){
   const k=w*v*sin(t*PI)**.647*(t>.31?.96+.126*sin(t*31+j):1),r=l*t+.076*S;
   return [X+A*r+B*k,Y+.294*S*t+h*sin(PI*t)-.866*S*t*t*(j%3)*.62-abs(k)*.57,Z+B*r-A*k]
  }
  const c=[0x339868,0x51ad4e,0x96c448,0x197f5e][j%4];
  g.patch(11,2,(t,v,i,h)=>[...pt(t,v*2-1),tone(c,[.724,1.114,.974][h]+.099*t+.073*(i%2)-.052*A)]);
  for(let i=2;i<8;i++)for(let d of [-1,1]){
   const u=i/9;
   const l=g.v(...pt(u,.47*d),c);g.v(...pt(u+.139,d*(1.08+.28*sin(j+i))),tone(c,1.17));g.v(...pt(u+.056,d*.88),tone(c,.68));g.indices.push(l,l+1,l+2)
  }
 }
 for(let i=0;i<5;i++){
  const b=2.51*i;g.ball(X+.139*cos(b)*S,Y-.142*S,Z+.115*sin(b)*S,.112*S,.154*S,.116*S,i%2?0xb37e24:0xc6bd34,7,4)
 }
}
function lagoonTrees(s){
 const {make,k}=s;
 const palmG=make('风中舒展的椰子叶'),plants=make('露兜树与朱槿'),isles=make('隔水的白色海蚀岩');
 palm(palmG,-3.637,.177,-7.96,1.14,.64,-.59);palm(palmG,-4.194,-.089,-6.71,.793,-.544,.18);
 palm(palmG,3.105,.104,-8.923,1.411,.41,.73);palm(palmG,4.593,.112,-9.261,1.05,-.41,1.68);
 palm(palmG,5.691,-.063,8.595,.769,-.416,.436);
 palm(palmG,-8.617,.003,3.022,.819,.108,.636);
 const r=random(577);
 for(let i=0;i<28;i++){
  const [x,y,z]=[[-3.48,.021,-7.355],[2.823,-.178,-8.717],[4.077,-.073,5.911],[-6.146,-.014,3.327]][i%4];
  const X=x+(r()-.5)*2.213,Z=z+(r()-.5)*1.064;
  for(let j=0;j<9;j++){
   const a=j*2.396+X,l=.29+.354*r();
   blade(plants,[X,y-.112,Z],[X+cos(a)*l,y+r()*.59,Z+sin(a)*l],.067+.076*r(),mix(0x16816e,0xacc633,r()),.194)
  }
  if(i%3)bloom(plants,X+.09,y+.38,Z+.105,.116+r()*.056,k>=4?0xff653b:0xffbd39)
 }
 // Crenellated coast receding behind the open sail channel.
 for(let i=0;i<11;i++){
  const u=i*.98-5.015;
  if(abs(u)<.808)continue;
  const x=u*2.752,z=-17.63-3.13*r(),H=.574+abs(u)*.826*r();
  reefIsland(isles,x,0,z,3.251,2.716,H,i*7,0xe3f2dc,0xdcd3ae);
  for(let q=0;q<7;q++)stone(isles,x+1.313*(r()-.5),H+.093,z+.836*(r()-.5),.59+r()*.617,.294+r()*.688,.721,mix(0x237f68,0x80b65b,r()),7)
 }
}
function boathouse(s){
 const {k,make}=s,g=make('潮汐邮亭'),roof=make('椰叶瓦与上翘的屋脊'),cloth=make('凉棚和木凳');
 const x=1.549,z=-6.81;
 const box=(a,b,c,w,h,d,col)=>g.box(x+a,b,z+c,w,h,d,col);
 for(let i=0;i<14;i++){
  const l=i*.215-1.396;
  box(0,.168,l,3.332+.095*sin(i*17),.138,.209,i%3?0xd69556:0xf7c27f)
 }
 for(let d of [-1,1]){
  box(d*1.216,.064,0,.143,.183,3.228,cedar);
  for(let w of [-1,0,1]){
   pile(g,x+1.416*d,.298,z+w*1.282,.096);
   line(g,[x+d*1.416,-.583,z+1.282*w],[x+d*.784,.083,z+1.282*w],.051,wood)
  }
 }
 box(0,.831,-.272,2.347,1.215,1.754,0xf5bf7a);
 for(let side of [-1,1]){
  for(let offset of [1.068,-1.084]){
   box(side*1.243,1.019,offset,.115,1.732,.126,0x9b4b2c);
   box(side*1.243,1.588,offset,.171,.057,.161,rope)
  }
  box(side*.782,.972,.634,.574,.649,.136,0x2c555d);
  box(side*.782,.979,.709,.456,.554,.077,k>=4?0xffb539:0x72c7cb);
  box(side*.782,.985,.746,.036,.556,.021,ivory);box(side*.782,.974,.75,.467,.037,.021,ivory);
  box(side*.782,.646,.741,.646,.064,.156,red)
 }
 box(.016,.832,.634,.811,1.189,.118,0x28787a);
 for(let i=-2;i<=2;i++)box(.01+i*.135,.829,.699,.04,1.129,.044,0x45a58c);
 box(0,1.524,0,2.774,.19,2.484,cedar);
 for(let j=0;j<12;j++)box(-1.149+j*.209,1.406,.692,.166,.14,.144,j%2?0x65a698:0x348586);
 // Individual lapped shingles turn blue-grey under the cross beam.
 for(let side of [-1,1]){
  const p=(u,v)=>{
   const a=(u-.5)*2;
   return [x+a*(.957+.543*v),2.888-1.415*v+.164*v**4+.217*(a**4)*v,z-.051+side*v*1.412]
  };
  roof.patch(25,8,(u,v,i,j)=>[...p(u,v),tone(0x237d7d,.882+.192*(i%2)-.184*v)]);
  for(let i=0;i<16;i++)for(let j=0;j<6;j++){
   const V=j/6;
   const color=mix(0x267f79,0x65c5a2,.221+.366*noise(i,j));
   roof.patch(3,1,(u,v)=>{
    const t=V+(v*(1.047+.094*sin(u*PI)))/6,[X,Y,Z]=p((i+.978*u)/16,t);
    return [X,Y+.032+.015*sin(u*PI)+.013*v,Z,tone(color,.854+.232*v-.051*side)]
   })
  }
  cable(roof,14,u=>p(u,1),.052,0xa56936,6);
  for(let i=0;i<26;i++){
   const P=p((i+.5)/26,1);roof.tube(P,[P[0]+.014,P[1]-.147-.071*noise(i,1),P[2]+.05*side],.042,.016,i%3?0xe9b95c:0xfbd97c,4)
  }
  const mid=(u,v)=>[x+side*(.963+.543*v),2.898-1.415*v+.164*v**4+.217*v,z-.051+1.412*(u*2-1)*v];
  roof.patch(12,5,(u,v,i,j)=>[...mid(u,v),tone(0xcb7f39,.821+.184*(i%2)+.104*(j%2))]);
  for(let j of [0,1])cable(roof,9,v=>mid(j,v),.044,0xfbc56a,6)
 }
 line(g,[x-1.178,2.92,z-.051],[x+1.178,2.92,z-.051],.079,0xbd7742,9);
 // The tide office keeps a small stitched shell on the sea-facing roof.
 const badge=(u,v)=>[x+u,2.973-1.415*v+.164*v**4,z-.051+1.412*v];
 for(let j=-3;j<=3;j++){
  const a=j*.365,C=j%2?0xffd880:ivory;
  const tip=badge(.286*sin(a),.644-.233*cos(a));
  roof.tube(badge(j*.018,.683),tip,.011,.052,C,6);
  roof.ball(...tip,.053,.048,.044,C,6,3)
 }
 roof.ball(...badge(0,.681),.077,.063,.071,rope,8,4);
 for(let d of [-1,1]){
  const A=x+1.411*d,B=z+.52;
  g.turned(A,.236,B,[[.131,0,cedar],[.18,.17,wood],[.149,.403,0xc47734],[.133,.427,rope],[.003,.427,0xa0542d]],11);
  for(let y of [.316,.563])g.turned(A,y,B,[[.167,0,sepia],[.172,.036,0x653e32]],11);
  for(let j=0;j<4;j++)blade(g,[A,.625,B],[A+sin(j*1.68)*.279,.745+.172*sin(j),B+cos(j*1.68)*.204],.073,0x67ac42,.131)
 }
 for(let side of [-1,1]){
  const a=x+side*1.164;
  g.ball(a,2.937,z-.051,.103,.113,.106,rope,8,5);
  const b=x+side*.914;
  cloth.box(b,.553,z+1.156,.592,.097,.264,red);
  for(let d of [-1,1])cloth.box(b+.221*d,.389,z+1.156,.052,.297,.101,cedar)
 }
 if(k>=2){
  // Three striped canvas lengths with a scalloped end hanging over the porch.
  for(let j=0;j<9;j++){
   const col=j%2?ivory:k>=4?red:0xf28b37;
   cloth.patch(4,5,(u,v)=>[x-1.294+.287*(j+u),1.664-.391*v-.136*sin(v*PI)-.03*sin(PI*u),z+1.007+.933*v,tone(col,.829+.17*v)]);
   cloth.patch(5,1,(u,v)=>[x-1.294+.287*(j+u),1.273-.031*sin(u*PI)-v*(.079+.038*sin(PI*u)),z+1.94,tone(col,.882)])
  }
  for(let sign of [-1,1])pile(cloth,x+1.284*sign,1.334,z+1.827,.048);
  line(cloth,[x-1.349,1.228,z+1.912],[x+1.349,1.228,z+1.912],.038,wood)
 }
 if(k>=3){
  const a=[x-1.436,1.874,z+1.28],b=[-3.755,1.735,-3.976];
  pile(cloth,b[0],b[1]+.033,b[2],.058);pile(cloth,a[0],a[1]+.044,a[2],.049);
  flags(cloth,a,b,14,.523,[red,ivory,0x37a49e,0xffc239])
 }
 if(k>=5){
  // Brass post box, a folded letter and a bright pennant at the landing.
  const u=x+.721,v=z+1.891;
  pile(g,u,.858,v,.087);
  g.box(u,.902,v,.539,.495,.419,red);
  g.box(u,1.171,v,.599,.128,.482,0xff904b);
  g.box(u,1.005,v+.219,.417,.081,.037,0x702638);
  g.box(u,.923,v+.294,.35,.198,.019,ivory);
  line(g,[u-.172,1.013,v+.307],[u,.919,v+.307],.009,0xb65a31,4);
  line(g,[u+.171,1.012,v+.307],[u,.919,v+.307],.009,0xb65a31,4)
 }
}
function canoe(s){
 const {k,make}=s;
 // Curved clinker planks rise front and aft. The windward outrigger is
 // braced to the deck. Canvas bulges towards the camera between the spars.
 const boat=make('白浪间的独木舟',false,(n,t,state)=>{
  const rock=t*1.866;
  n.setPosition(-1.582+.062*sin(.64*t),tide+.081+.035*sin(rock),-5.401+.14*cos(.65*t));
  n.setRotationFromEuler(2.81*sin(rock),-18+3.85*sin(t*.587),2.07*cos(rock)+3*state.pulse)
 });
 const hull=(t,v)=>{
  const a=2*t-1;
  const h=[-.268,-.153,-.031,.096,.156,.201,.195,.024][v],y=.255*(abs(a)**3);
  return [a*1.486,h+y,(.029+.397*(1-a*a)**.717)*[.051,.59,.852,1,1.026,1.061,.872,.694][v]]
 };
 for(let side of [-1,1]){
  boat.patch(20,7,(t,v,i,j)=>{
   const [x,y,z]=hull(t,j);return [x,y,z*side,tone([0x325b6d,0x178a96,0x25abaa,0xfce5aa,red,rope,0xffde91,wood][j],.91+.112*sin(PI*t)-.057*side)]
  });
  boat.patch(18,1,(t,v)=>{const [x,y,z]=hull(t,7);return [x,y,side*z*v,tone(wood,.782+.18*v)]});
  cable(boat,18,t=>{const [x,y,z]=hull(t,5);return [x,y,side*z]},.029,0xffe19b)
 }
 for(let d of [-1,1]){
  boat.box(.635*d,.145,0,.219,.083,.637,0xf4ad5b);
  line(boat,[d*.718,.172,-.166],[d*.718,.042,.826],.043,wood);
  boat.tube([.733*d,.007,.817],[1.052*d,.125,.817],.077,.014,0xe58239,7)
 }
 line(boat,[-.734,0,.817],[.734,0,.817],.077,0xe68937,9);
 const h=k<3?1.811:2.876,m=-.448;
 line(boat,[m,.029,0],[m,h+.171,0],.038,cedar,8);
 line(boat,[m-.122,.322,0],[1.09,.412,-.061],.037,wood,8);
 for(let d of [-1,1])line(boat,[m,h+.036,0],[d*1.367,.458,0],.008,ivory,4);
 const sail=(side,v,t)=>{
  const a=(1-v)**.832,w=side>0?1.447:.799,f=sin(t*PI)**.767*a;
  return [m+side*(w*a*t+.044),.378+v*(h-.378)+.208*t*a*(side<0?1:.23),-.067+.134*t+.465*f]
 };
 for(let sign of [1,-1]){
  const color=sign<0?ivory:k>=5?0xff702e:k>=3?0xe63230:0xf47729;
  boat.patch(14,18,(t,v,i,j)=>{
   const c=sign>0&&(j===3||j===4||j===13)?ivory:color;
   return [...sail(sign,v,t),tone(c,1.03-.219*(1-t)**2+.075*(i%4===0))]
  });
  cable(boat,18,v=>sail(sign,v,1),.013,rope,5)
 }
 // A pair of short curved reefing seams follows the wind-filled canvas.
 for(let side of [1,-1])for(let a of [.294,.762])cable(boat,10,u=>{
  const p=sail(side,a,u);p[2]+=.009;return p
 },.008,0xffce77,4);
 const p=boat.v(m,h+.072,0,red);boat.v(m,h+.387,0,red);boat.v(m+.539,h+.235,.07,0xffb33e);boat.indices.push(p,p+1,p+2);
 const ropework=make('泊舟的缆绳');
 cable(ropework,12,t=>[-.19+.965*t,-.052+.311*t-.181*sin(t*PI),-4.958+.521*t],.014,ivory)
}
function seaSigns(s){
 const {k,make}=s,g=make('琥珀色航标和潮池星砂'),haze=make('航灯柔光',true),r=random(9604);
 const moorings=[[-4.536,-2.336,.553],[5.055,1.664,.577],[2.921,6.02,.792],[-.481,6.593,.803]];
 for(let i=0;i<(k>=4?4:2);i++){
  const [x,z,H]=moorings[i];
  const on=k>=4,y=H+(on?.214:0);
  const q=i>1?.162:.119;
  pile(g,x,y,z,q);
  g.turned(x,y,z,[[q*1.01,-.434,red],[q*1.01,-.268,red],[q*1.01,-.253,ivory],[q*1.01,-.132,ivory],[q*1.01,-.119,red],[q*1.01,-.04,red]],11);
  g.turned(x,y,z,[[q*1.355,-.065,cedar],[q*1.355,0,rope],[q,.014,rope],[q,.288,ivory],[q*1.449,.303,0x157282],[q*.037,.402,0x48a69c]],12);
  for(let j=0;j<4;j++){
   const a=T*j/4;line(g,[x+q*cos(a),y,z+q*sin(a)],[x+q*cos(a),y+.308,z+q*sin(a)],.02,cedar,5)
  }
  if(on)for(let j=0;j<3;j++){
   const w=.224+j*.093;
   haze.ball(x,y+.136,z,w,w,w,tint(0xffca59,1,.23-.058*j),9,5)
  }
  if(!on)continue;
  const part=make('点亮航标 '+i,true,(n,t,state)=>{
   const u=.213+state.pulse*.245+.033*sin(t*2+i);
   n.setPosition(x,y+.167,z);n.setScale(u,u,u)
  });
  part.ball(0,0,0,1,1,1,tint(0xffdf6b,1,.433),11,7)
 }
 for(let i=0;i<13;i++){
  const x=-2.15+r()*5.68,z=4.109+r()*2.08,sz=.083+.081*r();
  if(i%2===0)continue;
  stone(g,x,-.956,z,sz*1.756,.587,sz*1.556,0xb8d5be,8);
  stone(g,x,-.563,z,sz*1.742,.18,sz*1.521,0xffedc9,7);
  for(let k=0;k<5;k++)g.tube([x,-.361,z],[x+sz*cos(i+T*k/5),-.367,z+sz*sin(i+T*k/5)],sz*.336,.009,0xfa7042,6);
  g.ball(x,-.356,z,.047,.041,.044,0xff9346,6,4)
 }
 if(k>=4){
  // Lash the cable at the stripe below the lantern. Both the string
  // and its warm beads use the posts themselves, even after a move.
  const at=i=>[moorings[i][0],moorings[i][2]+.072,moorings[i][1]];
  const p=at(3),q=at(2);
  cable(g,14,t=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t-.256*sin(t*PI),p[2]+(q[2]-p[2])*t],.012,0x866a4b);
  for(let i=0;i<10;i++){
   const t=(i+.5)/10,x=p[0]+(q[0]-p[0])*t,y=p[1]+(q[1]-p[1])*t-.256*sin(t*PI),z=p[2]+(q[2]-p[2])*t;
   g.ball(x,y-.054,z,.067,.098,.067,i%3?0xffd458:0xff7443,7,5);
   haze.ball(x,y-.064,z,.121,.142,.121,tint(0xffcd4e,1,.274),7,4)
  }
 }
}
function swimming(s){
 const {k,make}=s;
 for(let j=0;j<2;j++){
  const fish=make('一群礁鱼 '+j,false,(n,t,state)=>{
   const a=t*(.537+j*.16),d=3.7-1.22*j;
   n.setPosition(d*sin(a)-.546,-.798+.03*sin(3*a),j?4.893+.181*sin(a):-.031+2.7*cos(a));
   n.setRotationFromEuler(0,Math.atan2(j?-.15*cos(a):2.7*sin(a),d*cos(a))*180/PI,0)
  });
  for(let i=0;i<6;i++){
   const x=-i*.317,z=sin(4.7*i)*.149,y=.044*sin(2*i),c=[0x1b8099,0x1a78ba,0xffac33,0xffad3c,0x008599,0x42b7b3][i];
   fish.ball(x,y,z,.129,.062,.079,c,7,4);
   for(let sign of [-1,1])fish.tube([x-.082,y,z],[x-.191,y,z+sign*.075],.031,.006,c,4)
  }
 }
 const hoop=make('水中回声',true,(n,t,state)=>{
  const p=cellsAt(s,state);n.active=!!p&&state.pulse>0;
  if(n.active){
   const a=.21+1.72*(1-state.pulse);n.setPosition(p[0],tide+.047,p[2]);n.setScale(a,1,a)
  }
 });
 for(let j=0;j<2;j++)ripple(hoop,0,.014*j,0,.728+j*.254,.642+j*.236,tint(0xfffddb,1,.703),j);
 const skiff=make('远帆',false,(n,t)=>n.setPosition(4.4*sin(.09*t+.405),tide+.022*sin(1.16*t),-14.938));
 skiff.ball(0,0,0,.692,.123,.234,blue,10,5);
 line(skiff,[0,0,0],[0,1.487,0],.022,cedar);
 for(let sign of [-1,1]){
  const a=skiff.v(sign*.046,.173,0,0xffdb99);skiff.v(sign*.051,1.469,0,0xfff8d5);skiff.v(sign*.583,.193,.07,sign>0?0xffefdc:red);skiff.indices.push(a,a+1,a+2)
 }
 if(k>=5){
  const reply=make('潮池漂来的回信',false,(n,t,state)=>{
   const a=.644*sin(t*.594);n.setPosition(.179+a,tide+.186+.033*sin(2.091*t)+state.pulse*.247,4.284+.116*cos(t));
   n.setRotationFromEuler(0,11*sin(t),3.97*cos(t*2.14))
  });
  for(let j=-2;j<=2;j++)line(reply,[-.49,0,j*.16],[.49,0,j*.16],.083,0xe39947,9);
  for(let d of [-1,1])line(reply,[d*.37,.071,-.381],[d*.37,.071,.381],.016,sepia);
  reply.box(0,.108,0,.636,.077,.422,ivory);
  for(let d of [-1,1])line(reply,[d*.314,.151,-.203],[0,.151,.039],.012,0xd5804b);
  reply.ball(0,.162,.049,.077,.036,.082,red,10,6)
 }
}
function lagoon(s){
 const {k}=s;
 const sky=[0x419fdf,0x39adde,0x4cb4ee,0x658acc,0x6998d8][k-1],fog=[0xc3f0ee,0xc5f5ea,0xd8f5e9,0xffc391,0xffd9ab][k-1];
 distant(s,fog,true);seaGarden(s);pier(s);lagoonTrees(s);boathouse(s);canoe(s);seaSigns(s);swimming(s);breeze(s,true);
 return {sky,fog,yaw:-10,pitch:13.7,distance:17.83,aim:-3.729}
}
W.locations.lagoon=stage=>{const s=scene(stage,103912);return finish(s,lagoon(s),s.k>=4)};
})(window.WindSpace);
