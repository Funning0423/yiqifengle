/* High country. Play lives on the up-facing surfaces of the lookout's
 * granite flags and the actual cedar joinery inside the tea house. */
((W)=>{
'use strict';
const {Shape,random,tint,mix,clip,smooth}=W,{sin,cos,PI,abs,max,min}=Math,T=PI*2;
function highlands(stage,tea){
 const n=stage.ordinal||1,r=random(26166+n*947),dusk=n===4,wet=!tea;
 const sky=tea?[0x688dd0,0x7795c4,0x5579ab,0x433966][n-1]:[0x91bbc5,0x51abcd,0x5dabc5,0x3988b4][n-1];
 const fog=tea?(dusk?0xffb28d:0xffe4c6):0xc7e6e4;
 const parts=tea?WindLandmarks.summit():WindLandmarks.falls();
 const cells=[];
 const part=(name,alpha=false)=>{let g=new Shape();g.name=name;g.transparent=alpha;parts.push(g);return g};
 for(let g of parts){
  const {motion,pivot,axis,period,amplitude,phase}=g;
  const p=g.positions,c=g.colors;
  const ctr=pivot||[0,0,0],s=motion==='sway';
  for(let i=0,j=0;i<p.length;i+=3,j+=4){
   let x=p[i],y=p[i+1],z=p[i+2];
   const d=clip((-z-9)/20),near=1-d;
   let l=1+.06*sin(x*1.6+.85*z+.4*n)-.04*abs(x/6)+.055*cos(z-.6*x);
   if(tea){
    const shaft=smooth((1.45-abs(x+.47*z+1.31-.64*n))*2)*near;
    l+=shaft*.092;
    c[j]=clip(c[j]*(l+.032*n)+.054*shaft);c[j+1]=clip(c[j+1]*l);
    c[j+2]=clip(c[j+2]*(l-.023*n)+.036*(1-shaft));
   }else{
    l+=.12*(n-2)*.33-.25*max(0,sin(.71*x+z))**6;
    c[j]=clip(c[j]*l);c[j+1]=clip(c[j+1]*(.78*l+.226));c[j+2]=clip(c[j+2]*(.63*l+.39))
   }
   if(s){p[i]-=ctr[0];p[i+1]-=ctr[1];p[i+2]-=ctr[2]}
  }
  if(motion)g.animate=(node,t,state)=>{
    const q=sin(T*(t/period+phase))*amplitude*(1+state.pulse*(s?1.96:.46));
    if(s){node.setPosition(...ctr);node.setRotationFromEuler(0,axis[1]*q*57,axis[2]*q*57)}
    else node.setPosition(axis[0]*q,axis[1]*q,axis[2]*q);
  };
 }
 const land=parts[0];
 // Extract the centres by ray/triangle interpolation from the final meshes.
 for(let row=0;row<7;row++)for(let col=0;col<7;col++){
  let x=col-3,z=row-3,y=-99,p=land.positions,ix=land.indices;
  for(let i=0;i<ix.length;i+=3){
   const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3,dx=p[b]-p[a],dz=p[b+2]-p[a+2],ex=p[c]-p[a],ez=p[c+2]-p[a+2],det=dx*ez-ex*dz;
   if(abs(det)<1e-8)continue;
   const bx=x-p[a],bz=z-p[a+2],u=(bx*ez-bz*ex)/det,v=(bz*dx-bx*dz)/det;
   if(u>=-1e-6&&v>=-1e-6&&u+v<=1.000001)y=max(y,p[a+1]*(1-u-v)+p[b+1]*u+p[c+1]*v)
  }
  if(abs(y)>.035)throw Error('无地面 '+col+' / '+row);
  cells.push([x,y,z])
 }
 let h=part('山脊与远林');
 h.box(0,-4,0,96,.33,96,wet?0x386c68:0x849cb3);
 for(let j=0;j<3;j++){
  const color=tea?mix(0x5e7496,0xa3c1d2,j*.39):mix(0x347d79,0x88c2c9,j*.39);
  const z=-16-j*10,high=wet?6.4:5.4;
  h.patch(84,6,(u,v)=>{
   let x=(u-.5)*87,a=high+1.55*j+1.6*cos(8*u+j)+2.05*sin(25*u+j)+2.14*sin(42*u+.3*j)+r()*.31+.84*cos(u*150);
   if(wet){
    // Offset the three skylines. A cooler cut in each slope reads as a
    // ravine instead of one solid face behind the narrow cataract.
    x*=.53+1.88*(u-.5)**2; // Spend the existing subdivisions near the saddle.
    const p=.53*x+2.37*j+.62*v,q=1.33*x+1.47*j-.84*v;
    const peak=4.69+1.49*j+.56*cos(p)+.36*sin(q)+.145*cos(x*2.67-j)+.045*(a-high);
    const fold=.65*sin(p+1.04)+.35*cos(q-.27);
    const upper=mix(0x2d7776,0x96ba86,.53+.4*fold);
    const shade=mix(0x1e5e72,upper,v*v);
    return [x,-4+(peak+4)*v,z+4.8*(1-v)+.81*fold,mix(shade,fog,.13+.243*j+.16*(1-v))];
   }
   let l=.6+v*.25+.07*cos(u*23)+.19*sin(u*40);
   const col=mix(tint(color,l),fog,.16+.19*j+.35*(1-v));
   return [x,-4+(a+4)*v,z+8*(1-v)+.72*sin(u*61),tea&&v===1?mix(col,0xffe9c1,.75):col]
  });
 }
 for(let side of [-1,1]){
  // The high trees recede into the side valleys. Across the open approach
  // only a low bank remains, below both the terrace and the window sill.
  h.patch(24,15,(u,v)=>{
   const z=-14+31*u,x=side*(4.6+22*v);
   const fold=cos(1.26*x+.46*z)+.63*sin(1.28*z-.65*x)+.31*cos(2.38*x);
   const rim=smooth((abs(x)-4.6)/2.5);
   const y=-3.57+rim*(2.076+.27*fold)-.92*v;
   const shade=mix(wet?0x29595a:0x375c6c,wet?0x72a26c:0x699288,.43+.18*fold);
   return [x,y,z,mix(shade,fog,.08+v*.36)];
  });
  for(let j=0;j<7;j++){
   const z=-11+j*3.1,out=max(0,z+4.84),recede=1.47*out;
   const x=side*(8.7+2*r()+recede),haze=smooth(recede/17)*.54;
   h.ball(x,-1.14,z,3.28,3.79+2.9*r(),2.85,mix(wet?0x588477:0x8199b0,fog,haze),10,6);
   for(let q=0;q<10;q++)h.ball(x-1.08*side+r(),1.67+r()*1.16,z+r(),.7,.77,.89,mix(wet?0x4d8c51:0x30574f,fog,haze),8,5)
  }
 }
 const floor=part(tea?'窗棂与木纹':'湿润岩痕',true);
 for(let i=0;i<455;i++){
  const x=r()*8.8-4.4,z=r()*8.99-4.38,w=r()*(tea?.288:.118)+.015,y=.0027;
  let c=tint(i%2?(tea?0x8e502a:0x274a42):0xfff6d6,1,.068+r()*.16);
  floor.panel([x,y,z],[x+w*.43,y,z-.008],[x+w,y,z],[x+w*.72,y,z+.009],c)
 }
 if(wet){
  for(let i=0;i<49;i++){
   const [x,y,z]=cells[i];if(x+r()>.96)floor.fade(x-.1,y+.005,z+.06,.32,.4,0x55aeb7,.22,11)
  }
  // Low, scattered crowns overlap the saddle without closing its skyline.
  for(const [x,y,z,w] of [[-4.11,3.45,-13.21,1.33],[-2.72,3.01,-12.82,.82],[-1.86,2.96,-13.24,.68],[.56,2.81,-13.21,.79],[2.14,3.24,-12.54,1.26],[4.23,3.78,-13.81,1.45]]){
   h.turned(x,y,z,[[1.36*w,-2.58-y,0x295767,1.64*w],[1.16*w,-.42,0x437371,1.24*w],[.92*w,-.14,0x5e896e,w],[.7*w,.05,0x78a071,.78*w],[0,.09,0x79a175]],8,x);
   for(let k=0;k<5;k++){
    const a=2.4*k+x,dx=.64*cos(a);
    h.ball(x+dx*w,y+(.27+.21*sin(a))*w,z+.49*sin(a)*w,.52*w,(.68-.18*k/5)*w,.56*w,mix(0x467f68,0x90af73,.48-.31*dx+.17*sin(a)),8,4);
   }
  }
  let mist=part('池底薄雾',true);
  for(let i=0;i<46;i++)mist.fade(r()*5.5-2.87,-1.522+r()*.084,-7.09-r()*1.74,.61,.31,0xdffff8,.24,14);
  mist.animate=(node,t,s)=>node.setPosition(.092*sin(t*.6),.062*sin(t)+s.pulse*.11,.17*cos(.72*t));
  for(let j=0;j<5;j++){
   const spray=part('溅起的水珠');for(let k=0;k<38;k++){
    let x=r()*4.71-2.52,y=-1.19+r()**2*.84,z=(x>1.58?-7.84:-8.79)+r()*1.03;
    spray.ball(x,y,z,.015,.039,.02,0xf6ffff,5,3)
   }
   spray.animate=(node,t,s)=>{let p=(t*.94+j*.2)%1;node.setPosition(.17*sin(p*4+j),p*(1-p)*2.68-.44+s.pulse*.38,p*.73)}
  }
  if(n>=3){
   const rainbow=part('水雾中的虹彩',true);
   for(let [k,c]of [0xff856e,0xffbc72,0xfff7a2,0x83edc1,0x79ceeb,0x8795ef].entries()){
    rainbow.patch(50,1,(u,v)=>{let a=u*PI,r=3.12-(k+v)*.067;return [.1+cos(a)*r,-1.3+sin(a)*r,-7.4+.16*sin(3*a),tint(c,1,sin(PI*u)*.29)]})
   }
   rainbow.animate=(node,t,s)=>node.setPosition(.13*sin(t*.29),s.pulse*.146,.045*cos(.51*t));
  }
 }else{
  // Paper screens cast a lattice of long, coloured shadows on the boards.
  for(let i=-6;i<=6;i++){
   const x=i*.74+.33;
   floor.panel([x,.007,-5.68],[x+.124,.007,-5.68],[x+2.21,.007,3.77],[x+2.11,.007,3.77],tint(0x48293a,1,.24),tint(0x5f4561,1,0))
  }
  const teaSet=part('茶盘与梅枝影',true);
  teaSet.fade(.22,.011,-4.55,2.22,.702,0x432237,.49);
  for(let i=0;i<88;i++){
   let x=sign(i)*(2.82+r()*1.7),z=r()*9.5-4.2;
   if(abs(x)<3.59&&abs(z)<3.59)continue;
   teaSet.fade(x,.016,z,.18,.078,0x682c34,.22,8)
  }
  function sign(i){return i%2?1:-1}
  for(let j=0;j<3;j++){
   let petals=part('窗外花瓣');
   for(let i=0;i<15;i++)petals.ball(r()*8-4,1.2+r()*2,-9+r()*2,.058,.019,.036,n===4?0xffab79:0xffcbc0,5,3);
   petals.animate=(node,t,s)=>{let f=(t*.112+j*.333)%1;node.setPosition(1.7*f-.81+s.pulse*.24,.4-1.13*f,.27*sin(f*T));node.setRotationFromEuler(0,3*sin(7*f),4*cos(8*f))}
  }
 }
 return {parts,cells,sky,fog,yaw:tea?8:-13,pitch:tea?12:16,distance:tea?12.52:14.3,aim:tea?-4.12:-4.97}
}
W.locations.falls=s=>highlands(s,false);W.locations.summit=s=>highlands(s,true);
})(window.WindSpace);
