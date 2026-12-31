/* 彩窗水城 · a market set on a limestone fondamenta.
 * Most of the reflected colour lives in the water mesh itself. Subtle moving
 * ribbons of sky and broken window light keep the vista calm on slow devices.
 * The playable stones belong to the same landing as the rope posts and steps.
 */
(function(W){
'use strict';
const {Shape,tint,mix,rgb,clip,smooth,random}=W;
const {sin,cos,PI,pow,sqrt,hypot,abs,floor,min,max,exp}=Math,T=2*PI;
const cream=0xfff1cd,white=0xfff9e9,honey=0xffb634,clay=0xc55337,
 rose=0xe94d45,copper=0x996343,oak=0x6b3c34,umber=0x492635,
 verdigris=0x24878c,juniper=0x185763,sea=0x137995,deep=0x193854;
const grey=0x786478,water=-.498,arch=-9.86;
function tri(g,p,q,r,a,b=a,c=a){g.indices.push(g.v(...p,a),g.v(...q,b),g.v(...r,c))}
function stick(g,p,q,s,c,n=6){g.tube(p,q,s,s,c,n)}
function string(g,fn,k,r,c){let p=fn(0);for(let j=1;j<=k;j++){const q=fn(j/k);stick(g,p,q,r,c,5);p=q}}
function disk(g,x,y,z,w,h,c,layers=12){
 g.patch(layers,1,(u,v)=>[x+w*v*cos(T*u),y+h*v*sin(T*u),z,c])
}
function context(stage){
 const level=stage.ordinal||1,i=level-1,parts=[];
 const colour=(...vals)=>vals[i],shadow=colour(.11,.05,.16,.28,.63);
 function part(name,animate=null,transparent=false){
   const g=new Shape();Object.assign(g,{name,animate,transparent});parts.push(g);return g
 }
 const spec={
   sky:colour(0x67cddf,0x42b0df,0x3fb4e2,0x588cca,0x354b92),
   fog:colour(0xfff2cf,0xc7f1f4,0xfff1c1,0xffc091,0xf2a69a),
   yaw:colour(-4,5,-1,4,-4),pitch:colour(11,12.3,10.5,11.25,11),
   aim:-4.63,distance:18.63,playPitch:74.25,parts,
   cells:Array.from({length:49},(_,j)=>[j%7-3,0,floor(j/7)-3])};
 const tone=(c,s=1)=>mix(tint(c,s),mix(tint(c,.6),0x283478,.54),shadow);
 const blue=colour(0x22bdd0,0x13b0cd,0x1fbacc,0x378fbc,0x306f9d);
 const ao=part('石沿阴影与潮痕',null,true),bloom=part('桥灯与暮光',null,true);
 return {level,i,colour,shadow,part,spec,tone,blue,ao,bloom}
}
function skyLine(o){
 const {tone,shadow,part,spec,i}=o,r=random(23054);
 let g=part('远山与外港');
 const hazy=(a,f=.27)=>mix(tone(a),spec.fog,f);
 for(let j=0;j<2;j++){
   const d=48-j*10;
   g.patch(92,1,(u,v)=>{const a=u*T,x=sin(a),z=cos(a);
    const h=(j?4:7)+2*sin(7*a+3*j)+1.1*cos(a*12+3.1)+.23*sin(34*a);
    return [d*x,v?h:-2,d*z-6,hazy(v?(j?0x639eb6:0x7db8c0):0xa9dddd,v?.43:.75)]})
 }
 for(let j=0;j<19;j++){
   let a=(j+.4*r())*T/19;
   const offshore=31+16*clip((cos(a)+.277)*1.84);
   const x=sin(a)*offshore,z=cos(a)*offshore-8,y=9+r()*4;
   for(let k=0;k<5;k++)g.ball(x+cos(a)*(k-2)*1.43,y+(k===2?1:.05),z-sin(a)*(k-2)*1.43,
     2.4,k===2?2.11:1.13,1.98,(nx,ny,nz)=>mix(hazy(0xc9c5d7,.4),mix(white,spec.fog,.43),clip(.6+ny*.72-nx*.23)),9,5)
 }
 for(let j=-12;j<=12;j++){
   const h=3.2+r()*1.62,x=j*1.86,z=-27.5+r()*1.52,c=hazy([0xeeaf7e,0xfdd987,cream,0xe4957a][abs(j)%4],.47);
   g.box(x,h*.5-.54,z,1.97,h,3,c);
   g.turned(x,h-.58,z,[[1.66,0,hazy(clay,.48)],[.2,.95,hazy(0xe2754e,.62)]],4,PI/4);
   for(let k=0;k<3;k++)g.box(x+(k-1)*.48,h-1.31,z+1.51,.28,.851,.07,hazy(deep,.6))
 }
 // A shallow loggia, a fluted drum and a lit campanile share the rear quay.
 const dusk=clip((shadow-.16)/.47),stone=hazy(cream,.17),sun=mix(stone,0xffdb97,.19+.42*dusk);
 const sand=hazy(0xffc48b,.17),cool=hazy(0x497c8a,.17),shade=hazy(0x755764,.23);
 const panes=i<3?hazy(0x367582,.13):mix(0xe69957,0xffba68,dusk);
 // A recessed arch with a rounded plaster reveal, no decal against the wall.
 function archway(x,y,z,w,h,lit){
   const glass=lit?panes:hazy(0x265469,.13);
   g.panel([x-w,y,z],[x+w,y,z],[x+w,y+h,z],[x-w,y+h,z],mix(glass,cool,.52),glass);
   g.patch(10,2,(u,v,k,j)=>{
     const a=u*PI,r=[0,w,w+.078][j];
     return [x+cos(a)*r,y+h+sin(a)*r,z+[0,0,.057][j],[glass,mix(glass,shade,.28),sun][j]];
   });
   for(const s of [-1,1])g.box(x+s*(w+.039),y+.5*h,z+.019,.078,h,.073,stone);
   g.box(x,y+h,z+.041,2*w+.193,.062,.084,stone);
   if(w>.28)g.box(x,y+.5*h,z+.028,.039,h,.053,cool);
 }
 // The tide line is stepped down to the water. The chapel and tower both
 // start on this bank rather than dropping straight into the canal.
 g.box(0,-.286,-19.932,5.34,.784,5.212,hazy(0x985b51,.16));
 g.box(0,.091,-19.892,5.38,.137,5.238,stone);
 for(let j=0;j<3;j++)g.box(-.85,-.014-.156*j,-17.18+.227*j,1.18+.186*j,.186,.255,mix(stone,cool,.23+j*.23));
 const dome=(x,y,z,w)=>{
   const f=z+1.887,top=y-2.65,wall=hazy(0xf3ad7f,.18);
   g.box(x,(top+.12)/2,z,3.292,top-.12,3.774,wall);
   g.box(x,.292,z,3.328,.295,3.896,sand);
   for(const d of [-1,0,1]){
     const a=x+d*1.067;
     archway(a,.423,f+.037,d?.312:.413,d?1.782:1.932,!!d);
     if(d){
       g.box(a,2.984,f+.036,.217,.218,.086,sun,0);
       g.box(a,2.98,f+.092,.125,.126,.046,mix(sand,cool,.35));
     }
   }
   disk(g,x,3.079,f+.03,.216,.216,sun);
   disk(g,x,3.079,f+.063,.167,.167,cool);
   for(let j=0;j<4;j++)disk(g,x+.078*cos(j*PI/2),3.079+.078*sin(j*PI/2),f+.078,.059,.059,panes,7);
   for(const d of [-1,1]){
     g.box(x+d*1.548,1.922,f+.042,.162,3.224,.128,stone);
     const a=x+.587*d;
     g.box(a,1.98,f+.117,.072,.49,.202,shade);
     g.turned(a,1.764,f+.229,[[.036,0,shade],[.092,.106,cool],[.103,.304,mix(sun,0xffea96,dusk)],[.132,.332,cool],[.018,.432,shade]],6);
     if(i>=3)o.bloom.patch(12,2,(u,v)=>[a+.41*v*cos(T*u),1.967+.49*v*sin(T*u),f+.366,tint(0xffad46,1,(.18+.22*dusk)*(1-v)**2)]);
   }
   g.box(x,top-.215,z,3.309,.093,3.89,stone);
   g.box(x,top-.075,z,3.328,.15,4.019,hazy(0xc66946,.11));
   const apothem=w*cos(PI/16);
   g.turned(x,0,z,[[w+.021,top,sand],[w+.025,top+.115,stone],[w,y-2.349,wall],
     [w,y-1.881,wall],[w+.073,y-1.85,sun],[w,y-1.752,stone],[w,y-.393,stone],
     [w+.085,y-.338,sand],[w+.11,y-.26,stone],[w+.123,y,stone]],16,-PI/16);
   for(let k=0;k<16;k++){
     const a=k*T/16,s=sin(a),c=cos(a),b=a+PI/16;
     g.box(x+(apothem+.009)*s,y-1.047,z+(apothem+.009)*c,.251,1.078,.067,k%3?cool:mix(cool,panes,.77),a);
     g.box(x+w*sin(b),y-1.072,z+w*cos(b),.111,1.375,.123,stone,b);
   }
   // One corrugated copper skin. Ribs are vertices of the skin itself.
   g.patch(72,11,(u,v,k)=>{
    const a=u*T,b=v*PI*.5,rib=k%6===0,s=cos(b)*(1.07-.07*v+(rib?.015:0));
    const patina=hazy(mix(0x185d71,0x5dcab6,clip(.5+.43*v-.55*cos(a))),.14);
    return [x+w*s*cos(a),y+w*1.16*sin(b),z+w*s*sin(a),rib?mix(patina,stone,.43):patina]
   });
   let t=y+w*1.16;
   g.turned(x,t,z,[[.33,-.13,hazy(verdigris)],[.32,0,hazy(white)],[.23,.5,hazy(cream)],[.33,.59,hazy(verdigris)],[0,1.05,honey]],9);
   g.ball(x,t+1.081,z,.095,.13,.095,honey,8,4)
 };
 dome(-.85,6.228,-19.916,1.63);
 let x=1.48,z=-20.72;
 const face=z+.635;
 g.box(x,4.079,z,1.26,7.871,1.27,hazy(0xe89167,.16));
 for(const d of [-1,1]){
   g.box(x+d*.565,4.036,face+.011,.099,7.766,.108,sand);
   g.box(x+d*.578,7.066,face+.055,.116,.932,.114,stone);
 }
 for(const y of [.416,3.346,5.42,7.58,7.941])g.box(x,y,z,1.372,.118,1.494,stone);
 for(let k=-1;k<=1;k++)g.box(x+k*.317,7.052,face+.029,.179,.819,.074,hazy(0x324153,.13));
 archway(x,3.649,face+.033,.138,.949,false);
 archway(x,.52,face+.032,.339,1.722,true);
 // Four cardinal marks leave the hands clear at about 26 screen pixels.
 disk(g,x,6.022,face+.036,.451,.451,shade,20);
 disk(g,x,6.022,face+.069,.398,.398,mix(stone,0xffdf9b,.32+.37*dusk),20);
 for(const d of [-1,1]){
   g.box(x+.317*d,6.022,face+.091,.077,.033,.052,cool);
   g.box(x,6.022+.317*d,face+.091,.033,.077,.052,cool);
 }
 stick(g,[x-.164,6.163,face+.123],[x,6.022,face+.123],.031,deep,5);
 stick(g,[x,6.022,face+.123],[x+.133,6.263,face+.123],.024,deep,5);
 disk(g,x,6.022,face+.175,.052,.052,honey,8);
 g.turned(x,8,z,[[1.024,0,hazy(0xb45345)],[.03,2.184,hazy(0xe29a5f)]],4,PI/4);
 g.ball(x,10.281,z,.121,.163,.111,honey,7,5);
 for(let j=0;j<3;j++){
   const bird=part('越过钟楼的白鸥'+j,(n,t)=>{
    const f=(t*.023+j*.058+.23)%1;
    n.setPosition(10-25*f,8.72-j*.412+.162*cos(6*f+j),-16.32+j*.41);
    n.setScale(1,.74+.32*sin(t*6+j*2),1);n.setRotationFromEuler(0,16,8*sin(t*1.76+j))
   });
   for(let d of [-1,1]){
     tri(bird,[0,0,0],[d*.25,.17,-.1],[d*.217,.07,.04],deep,cream,deep);
     tri(bird,[d*.217,.07,.04],[d*.25,.17,-.1],[d*.56,.19,.07],deep,cream,deep)
   }
 }
}
function canal(o){
 const {part,i,level,spec,colour,tone,blue,shadow}=o,r=random(1160);
 const g=part('大运河与拱桥的倒影');
 const reflect=colour(0xffdb94,0xe4ffff,0xffdf89,0xffc69a,0xffb764);
 g.patch(105,94,(u,v)=>{
   const x=u*24-12,z=-18+32*v,a=x+.055*sin(z*26+x)+.086*sin(z*11+.39*x);
   const bank=clip(1.46-(abs(a)-3.29)**2*.72);
   const bridge=clip((1-abs(z-arch)*.31)*1.37)*(.81-.32*exp(-x*x*.47));
   const edge=clip(1-(abs(z)-4.31)*.66);
   let c=mix(blue,tone(0x276477),clip(.5*bridge+.28*bank+.42*edge+.29*sin(x*.49+z*.87)));
   c=mix(c,0x65fff2,clip(.155+.116*sin(x*.663+z*.569))*(1-shadow));
   c=mix(c,reflect,clip(.28*bank+.37*exp(-((a-.97)**2)*2))*(.57+sin(z*8+a*1.27)*.14));
   return[x,water,z,tint(c,.987+.071*r())]
 });
 for(const side of [-1,1]){
   g.panel([side*12,water,-18],[side*44,water,-35],[side*44,water,30],[side*12,water,14],mix(blue,spec.fog,.37),blue)
 }
 g.panel([-44,water,13.9],[44,water,13.9],[44,water,39],[-44,water,39],tint(blue,.966),mix(blue,spec.fog,.61));
 g.panel([-44,water,-39],[44,water,-39],[44,water,-17.96],[-44,water,-17.96],mix(blue,spec.fog,.57),tint(blue,1.015));
 for(let k=0;k<4;k++){
   const waves=part('窗光碎片'+k,(n,t,s)=>{
    n.setPosition(.11*sin(t*.74+k),.002,.042*cos(t*.53+k));
    n.setScale(1+.008*sin(t*.46+k),1,1+.009*cos(t*.71+k))
   },true);
   for(let j=0;j<197;j++){
    let x=r()*15-7.5,z=(j%5<2?5.32:-4.23)+(j%5<2?1:-1)*r()*6;
    let w=.023+.21*r()**2,h=.008+.042*r()**2;
    const a=abs(x-1+.071*sin(z*18))<.35||
       (abs(abs(x)-2.79)<.232&&z<0)||abs(x+3.382)<.234;
    let c=a?reflect:[0xb6ffee,0xeafffd,0x2c7488,0x95e9e6][k];
    let y=water+.008+k*.003;
    const c0=tint(c,1,0),c1=tint(c,1,(a?.81:.19)+.16*r());
    waves.patch(3,2,(u,v,p,q)=>[x+(u-.5)*w*2,y,z+h*(2*v-1)+.013*sin(u*5+j),(p===1||p===2)&&q===1?c1:c0])
   }
 }
}
function flowerPot(g,x,y,z,s,r,tone,style=0){
 const pot=tone(style?verdigris:0xeb7044);
 g.turned(x,y,z,[[.177*s,0,pot],[.244*s,.273*s,pot],[.265*s,.28*s,cream],[.268*s,.32*s,pot],[.221*s,.34*s,pot],[0,.34*s,umber]],9);
 for(let j=0;j<7;j++){
   const a=T*j/7,b=r()*.089,h=(.441+b)*s,f=(.138+b)*s;
   let u=x+sin(a)*f,v=z+cos(a)*f;
   g.ball(u,y+h,v,.135*s,s*(.106+b),.101*s,tone(j%2?0x58a746:0x198458),6,4);
   if(j%2===0){
     let c=style?[0xf999ae,0xffdbc2,0xed5256]:[0xef363e,0xff6b52,0xffcf4d];
     g.ball(u,y+h+.14*s,v,.067*s,.061*s,.068*s,c[j%3],6,4);
     g.ball(u+.052*s,y+h+.119*s,v+.05*s,.056*s,.049*s,.057*s,c[j%3],5,3)
   }
 }
}
// Stone landing. Seams follow the masons' irregular running bond, not the
// puzzle pitch. Each slab absorbs a little colour from the canal near its edge.
function quay(o){
 const {part,blue,tone,shadow,ao,level}=o,r=random(7447);
 const g=part('潮湿的石码头'),edge=part('系缆柱与石阶');
 const north=-4.272,south=4.309;
 function limestone(x,z){
   let warm=.15+.1*sin(x*1.83+z)+.09*sin(z*2.47-x*1.34);
   const light=.5+.5*sin(x*.75+z*.33+.081*sin(z*1.6));
   const wet=clip((abs(z)-2.64+.14*cos(x*3.27))*.441)**1.5;
   return mix(mix(mix(0xd7b991,0xffedbc,warm+.31+light*.21),0x8897ad,shadow*.55),mix(0x8daca6,blue,.29),wet*.74)
 }
 // Support is a single solid continuous quay even in the fine joints.
 g.box(0,-.3225,.0185,20,.645,8.581,0xb4a183);
 g.patch(40,19,(u,v)=>{
   const x=u*20-10,z=north+v*(south-north);
   return [x,.001,z,tint(limestone(x,z),.91)]
 });
 let z=north;
 while(z<south-.0001){
   const z2=min(south,z+.462+.29*r());let x=-10;
   while(x<10){
     const x2=min(10,x+.649+r()*.796),grade=.971+.053*r();
     g.patch(3,2,(u,v)=>{
       const a=x+.008+(x2-x-.016)*u,b=z+.007+(z2-z-.014)*v;
       return[a,.0032,b,tint(limestone(a,b),grade+.014*r())]
     });
     if(x<5&&x2>-5){
       for(let j=0;j<7;j++){
         let a=x+r()*(x2-x),b=z+r()*(z2-z),c=tint(limestone(a,b),.91+.24*r()),d=.009+r()*.072;
         tri(g,[a,.0041,b],[a+d,.0041,b+.008],[a+d*.83,.0041,b+d*.396],c)
       }
     }
     x=x2
   }
   z=z2
 }
 for(let d of [-1,1]){
   const end=d<0?north:south;
   for(let k=0;k<3;k++){
     const h=-.145-k*.143;
     for(let j=-7;j<=7;j++)edge.box(1.22*j,h-.243,end+d*(.175+k*.357),1.209,.48,.369,tone(mix(0x97b5aa,0xe5cf9f,r()*.59),1-k*.083))
   }
   for(let j=0;j<64;j++){
     const x=r()*10-5,z=end-d*r()**2*.79,c=0x7eaea1;
     ao.fade(x,.007,z,.047+r()*.247,.036+r()*.08,c,.219,8)
   }
   for(let side of [-1,1]){
    let x=side*(d>0?3.23:3.361),z=end+d*.603;
    const y=-.36,h=d===1?.816:1.24;
    edge.turned(x,y,z,[[.149,0,deep],[.145,.266,oak],[.111,h-.09,copper],[.143,h-.05,juniper],[.133,h,verdigris],[0,h+.035,cream]],10);
    for(let k=0;k<4;k++){
     edge.patch(36,1,(u,v)=>{
       let a=3*T*u+k*.5*PI,rad=.143-u*.029;
       return [x+rad*cos(a),y+.133+(h-.354)*u+.052*v,z+rad*sin(a),k%2===1?tone(cream):tone(rose)]
     })
    }
    for(let l=0;l<3;l++)edge.ring(x,y+.437+.025*l,z,.167,.049,0xf4c686,12);
    edge.ball(x,y+h+.055,z,.095,.091,.095,honey,8,5);
    ao.fade(x+.121,-.277,z,.258,.195,deep,.51,14);
    const px=side*(d>0?4.297:3.586),pz=end-.195*d;
    flowerPot(edge,px,0,pz,.89+r()*.38,r,tone,d<0);
    ao.fade(px+.12,.009,pz+.06,.516,.319,deep,.44,15);
    for(let k=0;k<9;k++){
      let a=px-side*r()*.604,b=pz-d*r()*.48;
      edge.ball(a,.022,b,.027,.013,.039,[0xf5533c,0xffce75,0xdd6836,0xfff1dc][k%4],5,3)
    }
   }
 }
 // Edges of sunlit awnings cast leaf-soft patches. The centre remains open.
 for(let j=0;j<18;j++){
   const x=(j%2?1:-1)*(3.81+.849*r()),z=-4+r()*8;
   ao.fade(x,.0064,z,.537+r(),.518+r(),0x406981,.167,13)
 }
}
function market(o){
 const {part,level,tone,shadow,bloom,spec,colour}=o,r=random(724);
 const walls=part('彩灰泥和瓦檐'),glass=part('百叶窗与弧形玻璃'),hedge=part('花市阳台');
 const paint=[0xffb25d,0xe68b76,0xffdb87,0xefaf81,0xf0805d,0x90ccb9];
 function windowPane(g,x,y,z,s,c,shutter,style,bay){
   const w=.387*s,h=1.035*s,p=(u,v,t=.022)=>[x+w*u,y+h*v,z+t];
   g.panel(p(-1.18,-.06),p(1.18,-.06),p(1.18,1,.03),p(-1.18,1,.03),tone(0xc58763),tone(cream));
   g.panel(p(-.99,0,.046),p(.99,0,.046),p(.99,1,.046),p(-.99,1,.046),c,tint(c,.66));
   g.patch(12,1,(u,v)=>[x+w*(1+.22*v)*cos(u*PI),y+h+w*(1+.212*v)*sin(u*PI),z+.05,tone(v?cream:0xc28c66)]);
   g.patch(12,1,(u,v)=>[x+w*v*cos(u*PI),y+h+w*v*sin(u*PI),z+.048,tint(c,.71+.13*v)]);
   for(let k=0;k<3;k++){
     let a=PI*(k+1)/4;
     stick(g,p(0,1,.056),[x+w*cos(a),y+h+w*sin(a),z+.057],.016,cream,4)
   }
   for(let q of [1,.58])g.box(...p(0,q,.057),2*w,.034,.044,tone(cream));
   g.box(...p(0,.5,.061),.034,h,.046,tone(cream));
   g.box(...p(0,-.035,.083),2.68*w,.121,.27,tone(cream));
   if(shutter)for(const sign of [-1,1]){
     // Size the open leaf to its own bay, leaving air next to the stone pier.
     const inner=1.22*w,outer=bay*.5-.068;
     const middle=x+sign*(inner+outer)*.5;
     g.box(middle,y+.5*h,z+.079,outer-inner,h,.074,tone(shutter,.92));
     g.patch(1,8,(u,v,k,j)=>[x+sign*(inner+.01+u*(outer-inner-.02)),y+h*(.034+.933*v),
       z+(j%2?.148:.117),tone(shutter,j%2?1.42:.794)]);
   }
   if(style){
    let trans=0x65c9bb;
    for(let j=0;j<4;j++){
     const a=PI*.5*j;
     tri(g,p(0,.56,.087),p(.53*cos(a),.56+.206*sin(a),.086),p(.53*cos(a+PI*.5),.56+.206*sin(a+PI*.5),.086),cream,[honey,trans,rose,0x67aceb][j],trans)
    }
   }
 }
 function house(x,z,w,h,d,idx,n){
   const flat=tone(paint[idx]),creamCol=tone(cream),tile=tone(idx%2?0xe16b4c:0xbe4e38);
   const front=z+.006,ridge=z-d*.5,cover=.5*w,peak=h+.812;
   const plaster=tone(paint[idx],.72),sunlit=mix(tone(paint[idx],1.087),creamCol,.154);
   // One face of plaster, no nearly coplanar colour wash over a box.
   walls.panel([x-w/2,-.812,front],[x+w/2,-.812,front],[x+w/2,h,front],[x-w/2,h,front],plaster,sunlit);
   walls.panel([x-w/2,-.812,z-d],[x+w/2,-.812,z-d],[x+w/2,h,z-d],[x-w/2,h,z-d],plaster,flat);
   // The return walls are visible when looking up the canal from the quay.
   if(abs(x)<5&&z>-12){
     const side=-Math.sign(x),X=x+side*cover;
     for(const k of [-1,1]){
       const a=ridge+k*.746;
       walls.box(X+side*.027,3.56,a,.128,1.034,.662,creamCol);
       walls.box(X+side*.072,3.56,a,.114,.902,.553,tone(0x307281));
       for(let j=-1;j<=1;j++)walls.box(X+side*.13,3.56+j*.191,a,.056,.051,.536,tone(0x508e86));
       walls.box(X+side*.072,3.027,a,.235,.089,.86,creamCol);
     }
   }
   walls.box(x,.117,z+.058,w,.964,.23,tone(0xb57d66));
   for(const sign of [-1,1]){
    const X=x+sign*cover,light=sign<0?sunlit:flat;
    walls.panel([X,-.812,z-d],[X,-.812,front],[X,h,front],[X,h,z-d],plaster,light);
    walls.box(x+sign*(cover-.111),h*.5-.154,z+.014,.158,h-.22,.183,creamCol);
    tri(walls,[X,h,z-d-.282],[X,h,z+.282],[X,peak,ridge],light,tile,light);
   }
   for(const k of [2.38,h-.263,h-.114])walls.box(x,k,ridge,w,.133,d+.401,creamCol);
   // Preserve the market's seed order. Form the terracotta ridges in one
   // continuous pitched surface, closing the visible fascia at both eaves.
   const glaze=Array.from({length:18},()=>.957+.09*r());
   for(const side of [-1,1]){
    const e=ridge+(d/2+.282)*side;
    const lip=k=>h+(k%2?.034:0);
    walls.patch(36,1,(u,v,k)=>{
      const tinting=(k%2?1.057:.937)*glaze[min(17,floor(k/2))];
      return [x+(u-.5)*w,v?peak:lip(k),v?ridge:e,tint(tile,(side>0?1:.83)*tinting*(v?1.054:.932))];
    });
    walls.patch(36,1,(u,v,k)=>[x+(u-.5)*w,v?lip(k):h-.061,e,tint(tile,v?.955:.68)]);
    walls.panel([x-cover,h-.061,e],[x+cover,h-.061,e],[x+cover,h-.061,ridge],[x-cover,h-.061,ridge],tint(tile,.669))
   }
   walls.box(x-.741,h+.559,z-d*.51,.314,1.259,.37,tone(0xd98562));
   walls.box(x-.741,h+1.179,z-d*.51,.443,.137,.488,tone(cream));
   const step=(w-.295)/n,c=idx%2?0x298378:0x406d9b,balcony=min(1.31,step-.066);
   for(let j=0;j<n;j++){
     const a=x+(j-(n-1)*.5)*step;
     for(let f=0;f<=(h>6.33?2:1);f++){
       const y=2.79+f*(h>7.5?1.714:1.821);if(y>h-1.4)break;
       const s=min(.961,(step-.21)/1.19,(h-.439-y)/1.511);
       const lit=(level===5&&r()>.23)||(level===4&&r()>.53);
       windowPane(glass,a,y,z,s,lit?0xffd175:mix(deep,0x5aafc9,r()*.7),c,f===0&&j===0,step);
       if(!f&&(j+idx)%2===0){
         hedge.box(a,y-.106,z+.303,balcony,.124,.643,tone(cream));
         hedge.box(a,y+.293,z+.589,balcony,.044,.067,deep);
         for(let k=0;k<6;k++)hedge.box(a+(k-2.5)*balcony*.181,y+.107,z+.582,.034,.433,.036,deep);
         flowerPot(hedge,a-.079,y-.051,z+.362,.913,r,tone,idx%2)
       }
     }
     windowPane(glass,a,.128,z,1.249,level>3?0xffbb61:0x17445c,null,1)
   }
   if(idx%3!==1){
     let color=[rose,tone(0x3fa591),tone(0xde632e)][idx%3],y=2.201;
     const reach=.803;
     for(let k=0;k<12;k++){
       let l=x-w*.5+.035+(w-.07)*k/12,b=l+(w-.07)/12,col=k%2?cream:color;
       walls.panel([l,y,z+.023],[b,y,z+.023],[b,y-.329,z+reach],[l,y-.329,z+reach],tone(col,.81),col);
       walls.patch(6,1,(u,v)=>[l+(b-l)*u,y-.329-(.193+.063*sin(u*PI))*v,z+reach,tint(col,.96-.2*v)])
     }
   }
 }
 for(let d of [-1,1]){
   const x=d*5.23;
   walls.box(d*9.171,-.274,-15.435,13.12,1.575,11.91,tone(0xc2a28a));
   walls.box(d*9.17,.526,-15.43,13.164,.127,11.939,tone(cream));
   house(d*4.181,d<0?-11.456:-11.173,3.12,d<0?6.491:5.579,3.554,d<0?0:1,2);
   house(d*7.711,-10.689,3.921,d>0?7.91:5.827,4.287,d<0?4:2,3);
   house(d*4.354,-15.713,3.663,d>0?7.13:5.65,3.346,d<0?5:3,2);
   house(d*11.381,-11.185,3.398,6.873,5,d<0?2:0,2);
   for(let k=0;k<3;k++)flowerPot(hedge,d*(3.41+k*1.11),.579,-10.425,.87+r()*.44,r,tone,k%2)
 }
 const line=u=>[6.5*(u-.5),5.277-1.049*sin(u*PI)+u*.241,-11.221+.863*sin(u*PI)];
 string(hedge,line,21,.016,deep);
 const flags=part('风里的玻璃彩旗',(n,t)=>{n.setRotationFromEuler(1.2*sin(t*1.51),0,0);n.setPosition(0,-.223*sin(1.51*t),-.095*sin(t*1.51))});
 for(let j=0;j<15;j++){
   let u=(j+.5)/15,a=line(u-.0214),b=line(u+.0214),c=line(u),col=[rose,white,honey,0x39b6bd,cream][(j+level)%5];
   tri(flags,a,b,[c[0]+.126,c[1]-.406,c[2]+.089],col,col,tint(col,.79));
   if(level>3&&j%2===0)hedge.ball(c[0],c[1],c[2]+.01,.066,.081,.067,0xffe36f,7,4)
 }
}
function bridge(o){
 const {part,shadow,level,tone,bloom,ao}=o;
 const g=part('月洞石拱桥'),detail=part('雕石小柱与街灯');
 const point=(u,v,s)=>{
   const a=(.5-u)*PI,c=cos(a);
   return [v?(u-.5)*5.55:2.52*sin(-a),v?1.829-.963*(2*u-1)**2:water+1.928*c,arch+s*.637]
 };
 const rock=tone(0xf6c589),lime=tone(cream),shade=tone(0xb67456);
 for(let d of [-1,1]){
   g.patch(38,3,(u,v)=>{
     const a=point(u,0,d),b=point(u,1,d);
     return [a[0]+(b[0]-a[0])*v,a[1]+(b[1]-a[1])*v,a[2],mix(shade,rock,v)]
   });
   g.box(d*2.795,.149,arch,.622,1.422,1.375,rock);
   g.box(d*2.807,.737,arch,.743,.233,1.477,lime);
   for(let k=0;k<27;k++){
    const stone=mix(lime,rock,.31*(k%3)),width=k===13?.261:.179;
    g.patch(3,1,(u,v)=>{
      let a=PI*(k+.028+.953*u)/27;
      return [(2.519+v*width)*cos(a),water+(1.927+v*width)*sin(a),arch+d*(.655+.036*v),v?lime:stone]
    })
   }
   const top=u=>{const a=point(u,1,d);a[1]+=.479;a[2]-=d*.034;return a};
   string(detail,top,26,.074,lime);
   for(let j=0;j<=22;j++){
     const p=top(j/22);
     detail.turned(p[0],p[1]-.558,p[2],[[.067,.063,rock],[.072,.179,lime],[.033,.338,rock],[.071,.485,lime],[.054,.546,lime]],5)
   }
   for(let k=0;k<2;k++){
     let x=(k?1:-1)*2.544,z=arch+d*.575,y=1.065;
     detail.turned(x,y,z,[[.125,0,deep],[.096,.271,juniper],[.046,.309,deep],[.038,1.051,deep],[.173,1.142,juniper],[.17,1.21,deep],[.196,1.598,0xffcd67],[.244,1.631,juniper],[.074,1.821,deep],[.001,1.943,honey]],6);
     detail.ball(x,y+1.42,z,.203,.212,.208,level>3?0xffec8e:0xffefc4,7,5);
     if(level>3){
       bloom.patch(18,3,(u,v)=>[x+.676*v*sin(u*T),y+1.42+.676*v*cos(u*T),z+.242,tint(0xffc653,1,.39*(1-v)**2)])
     }
   }
 }
 g.patch(46,1,(u,v)=>[...point(u,0,v?1:-1),mix(0xa27767,0x704441,1-abs(u*2-1))]);
 g.patch(46,1,(u,v)=>[...point(u,1,v?1:-1),lime]);
 for(let j=0;j<=22;j++){
    const p=point(j/22,1,-1);g.box(p[0],p[1]+.006,arch,.017,.009,1.148,tone(0xcca488))
 }
 ao.fade(0,water+.02,arch+.06,3.694,1.216,0x143853,.627,28)
}
// Boats at the bridge are scenery. They never overlap a playable boat or
// the engraved watercourse in the plaza. Each has a corresponding destination.
function gondola(o,index){
 const {part,level,tone}=o;
 let home=-1,oldT=-1,previous=false,moored=0;
 const travel=(n,t,s)=>{
   let seen=!!(s?.docked?.[index]||s?.status==='won');
   if(!seen||t<oldT)home=-1;
   if(seen&&!previous)home=t;
   previous=seen;oldT=t;
   const u=s?.reduced?1:smooth((t-.23-index*.773)/2.085);
   const v=home<0?0:s?.reduced?1:smooth((t-home)/1.17);
   moored=v;
   const side=index?1:-1;
   let x=index?1.939+.141*sin(.384*t): -1.929+.139*sin(.351*t);
   if(level!==5)x=1.272*sin(.381*t+.756*level)+.346;
   const z=index?-7.596:-6.876;
   const a=x*u+(1-u)*(level===5?side*.956:.097);
   // Keep the landing short of the third step. Take the way off the
   // boat as the flag rises on the same side of the quay.
   const drift=(1-.76*v)*(s?.reduced?0:1);
   n.setPosition(a+v*(side*2.377-a),water+.097+.036*drift*sin(2.23*t+index),
    -(11.392+index*1.045)*(1-u)+z*u+v*(-6.027-z)+.078*drift*cos(.61*t));
   n.setRotationFromEuler(1.58*cos(2.316*t),-88+smooth((u-.21)/.79)*(90+side*9)+side*.69*sin(t)-v*side*5,1.771*sin(2.45*t+index))
 };
 const g=part('拱桥下的载客小船'+index,travel);
 // The pair off the bridge echo the gold-edged task boats. Reserve
 // white-and-blue awning stripes for the hand-held skiff at this stop.
 const pair=level===5,red=index?0x2763bf:0xde4333;
 const rail=(u,j,side)=>{
   const a=(2*u-1),k=abs(a),f=pow(k,4);
   return[a*(1.236+j*.119),-.138+.159*j+.326*f,(1-f)*(.159+.126*j)*side]
 };
 for(let side of [-1,1]){
   g.patch(26,3,(u,v)=>[...rail(u,v*2,side),mix(0x11344d,0x183444,v)]);
   string(g,u=>rail(u,2,side),18,.027,honey);
   let x=1.473*side;
   stick(g,[x-.118*side,.375,0],[x+.083*side,.712,0],.049,deep);
   g.ball(x+.063*side,.706,0,.079,.085,.068,honey,7,5);
   for(let s of [-1,1]){
      stick(g,[side*.587,.219,s*.292],[side*.587,.83,s*.292],.032,copper)
   }
 }
 g.patch(18,1,(u,v)=>[...rail(u,1.84,v?1:-1),tone(0xef9e48)]);
 for(let d of [-1,1]){
   g.box(d*.437,.268,0,.293,.168,.612,red);
   g.box(d*.191,.284,0,.114,.064,.708,cream)
 }
 const cuts=[0,.065,.123,.36,.64,.877,.935,1];
 for(let i=0;i<7;i++){
   const cloth=pair?(i===1||i===5?honey:red):i%2?cream:red;
   const across=u=>-.752+1.504*(pair?cuts[i]+u*(cuts[i+1]-cuts[i]):(u+i)/7);
   g.patch(1,11,(u,v)=>[across(u),.733+.328*sin(v*PI),.437*cos(PI*v),tint(cloth,.776+.255*sin(v*PI))]);
   for(let s of [-1,1])g.patch(7,1,(u,v)=>[across(u),.736-v*(.079+.072*sin(PI*u)),s*.437,cloth])
 }
 g.ball(.936,.455,.011,.091,.127,.085,0xffda72,8,5);
 if(level===5){
   const side=index?1:-1;
   const mark=part('到岸小旗'+index,(n,t,s)=>{
     const raised=smooth((moored-.49)*1.961);
     n.active=raised>.001;if(!n.active)return;
     n.setPosition(side*3.361,.862,-4.875);n.setScale(1,raised,1);
     n.setRotationFromEuler(0,s?.reduced?0:8*sin(t*2.8+index),0);
   });
   stick(mark,[0,0,0],[0,.683,0],.0235,oak);
   mark.ball(0,.684,0,.053,.062,.053,honey,8,5);
   // Folded pennant faces both the view along the water and the high lens.
   for(let j=0;j<2;j++){
    const strip=(u,v)=>[-side*u*.552,.623-.06*u-.324*v+.032*sin(PI*u*1.5),-.045*u+.192*v+.079*sin(PI*u)];
    const c=j?honey:red;
    mark.patch(8,1,(u,v)=>[...strip(u,j?.803+.197*v:.805*v),tint(c,.89+.116*cos(u*7))]);
   }
 }
 const ripple=part('船影'+index,travel,true);
 ripple.fade(0,-.04,.001,1.583,.643,deep,.877,29);
 for(let j=0;j<5;j++){
    ripple.patch(16,1,(u,v)=>[(1.34+.12*j)*cos(u*PI),-.032,(.396+.084*j+.032*v)*sin(u*PI),tint(0xb3f5ee,1,.63*sin(PI*u))])
 }
}
W.locations ||= {};
W.locations.canal=function(stage){
 const o=context(stage);skyLine(o);canal(o);quay(o);market(o);bridge(o);
 gondola(o,0);if(o.level===5)gondola(o,1);
 return o.spec
};
})(window.WindSpace);
