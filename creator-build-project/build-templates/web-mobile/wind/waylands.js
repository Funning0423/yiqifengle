/* The way between two boards. All dimensions are world units. The
 * line, viaduct and the far bank stay put. Only the carriage, wind,
 * wake and lens advance. There is no sampled frame of either place. */
(function(W){
'use strict';
const {Shape,tint,mix,smooth,clip,random}=W;
const {PI,sin,cos,max,min,abs,pow,sqrt,hypot,atan2,exp,round,floor}=Math;
const line=(a,b,t)=>a+(b-a)*t,e=(a,b,u)=>smooth((u-a)/(b-a));
const T=PI*2,D=180/PI;
const butter=0xffe8ba,cream=0xfff3cd,spice=0xb65635,red=0xcd553d,wood=0xb26c43,oak=0x694333;
const night=0x293354,ochre=0xd49a55,gold=0xe7af53,brass=0xb5763e,honey=0xf7d15b,ream=0xfafff7,glaze=0x739f95,deep=0x123b4c;
const slate=0x3c5064,sea=0x33767d,teal=0x438476,ink=0x293442,glass=0x86c3be,leaf=0x769949;
// sunlight, reflected shade, ground, deep water, shallow water, stone
const ranges={
 tidal:[0xfff1bd,0x52888d,0x8fbc72,0x147792,0x71d7c9,0xd6bd92],
 frost:[0xfff6de,0x7595aa,0xe1eeee,0x295479,0x9eced3,0x9eadb4],
 sky:[0xfff4d4,0x6a9db4,0xa2cb97,0x277c98,0x8ad3ca,0xd8ccac],
 maple:[0xffcf73,0x765655,0xe99f4b,0x476776,0x88b7a2,0xc28c62],
 bloom:[0xffe7cc,0x64847a,0xf3b9a2,0x407d87,0x99cab1,0xdebe9a],
 sand:[0xffdea2,0xb37558,0xe8b866,0x438d84,0xa6d4ba,0xc58856],
 forest:[0xd7e9a0,0x345d52,0x80a950,0x245f6b,0x7dbaa2,0x988c70],
 jade:[0xf6e5a3,0x488578,0x96bd53,0x1e7578,0x83ceb0,0xcbb992],
 wheat:[0xffda70,0x68865e,0xcbb850,0x458887,0xb3d7a4,0xb69465],
 brick:[0xffe7b6,0x965e47,0xc77052,0x376c77,0x80c1b1,0xcf9865],
 mauve:[0xffe6cc,0x60557f,0xb299c5,0x485b7a,0x94b9c6,0xa99793],
 lemon:[0xffea99,0x60814f,0xa4b24c,0x387685,0x8cc9a0,0xc1a16f],
 honey:[0xffe6b1,0x996345,0xe9ac5a,0x3e6b7d,0x7ab7b0,0xce9351],
 dusk:[0xffc08b,0x584966,0xbe7882,0x373563,0x8786b7,0x986869],
 rose:[0xffdcad,0x9b6272,0xec9c73,0x725883,0xd3a7b1,0xd69a7f],
 opal:[0xfff6da,0x7298a4,0xddd6bd,0x78afae,0xc9d6b5,0xd6b999],
 grotto:[0xabe4da,0x183a53,0x357584,0x082e66,0x28bebd,0x395765],
 night:[0xf3cd83,0x253450,0x415770,0x1a2949,0x4c7488,0x564963]
};
function rod(g,a,b,r,c,s=7){g.tube(a,b,r,r,c,s)}
function dot(g,x,y,z,r,c,n=7){g.ball(x,y,z,r,r,r,c,n,5)}
function puffs(g,x,y,z,w,h,d,c,l,s=1,detail=13){
 g.patch(detail,7,(u,v)=>{
  const a=u*T,b=(v-.5)*PI,ny=sin(b),nx=cos(b)*cos(a),nz=cos(b)*sin(a);
  const grain=.063*sin(a*4+ny*3+s)+.032*cos(a*5-ny*7+s);
  const crease=clip(.374+.66*ny-.337*nx-.127*nz+.72*grain);
  const r=1+grain*cos(b);
  return [x+w*nx*r,y+h*(ny+.337*grain*cos(b)),z+d*nz*r,
   tint(mix(c,l,smooth(crease)*.864),.797+.241*crease+.059*grain)]
 })
}
function fir(g,x,y,z,h,shadow,pigment,dusted=false){
 for(let i=0;i<4;i++){
  const a=.08+i*.182,d=.278-.036*i;
  g.patch(13,4,(u,v)=>{
   const t=T*u,r=h*d*(1-v*.943)*(1+.065*sin(t*6+i));
   const q=.69+.23*v+.1*cos(t+.13)-.071*sin(t*2);
   return [x+r*cos(t),y+h*(a+.377*v)+.066*h*sin(7*t+a)*.536*(1-v),z+r*sin(t),
    tint(mix(shadow,pigment,e(dusted?.065:.073,dusted?.321:.972,v)),q+.17*i/4)]
  })
 }
 rod(g,[x,y-.086,z],[x,y+.211*h,z],.033*h,oak,6)
}
function crown(g,x,y,z,h,tone,seed,fruity=false){
 const a=.062*sin(seed),w=h*.275,main=tone[2],dark=tone[1],bark=mix(dark,oak,.45);
 const f=[x+a*h,y+h*.618,z];
 g.tube([x,y-.133,z],f,.057*h,.024*h,bark,8);
 for(let j=0;j<4;j++){
  const phi=j*2.397+seed;
  const w2=j===3?0:w*.668,dx=w2*cos(phi),dz=w2*sin(phi);
  const q=[f[0]+dx,y+h*(j===3?.82:.608+.053*j),z+dz];
  g.tube([x+.33*a*h,y+.342*h,z],q,.023*h,.009*h,bark,6);
  puffs(g,...q,w*.93,w*.836,w*.91,mix(dark,main,.37+.073*j),mix(main,tone[0],.186),seed+j,10);
  if(fruity)for(let k=0;k<3;k++){
   const b=2.214*k+seed;
   dot(g,q[0]+.736*w*cos(b),q[1]+.459*w*sin(b),q[2]+w*.762,.038*h,k===1?gold:0xee8b32,6)
  }
 }
}
function grove(g,x,y,z,h,s,kind){
 const green=kind==='palm'?0x659c65:leaf;
 if(kind==='palm'){
  const end=[x+.129*h*sin(s),y+h,z+.041*h*cos(s)];
  g.tube([x,y-.172,z],end,.057*h,.035*h,brass,10);
  for(let j=0;j<10;j++){
   const a=s+T*j/10;
   g.patch(9,4,(u,v)=>{
    const d=.186*h*sin(PI*u)*(v-.5),r=.476*h*u;
    return [end[0]+r*cos(a)+d*sin(a),end[1]+h*(.148-.017*j)*sin(u*PI)-.117*h*u-.56*abs(d),
     end[2]+r*sin(a)-d*cos(a),tint(j%2?green:teal,.836+.357*u+.058*v)]
   })
  }
 }else for(let j=-2;j<=2;j++){
  const height=h*(.869+.133*cos(j*3.11+s)),m=.054*h*j;
  const tip=[x+1.83*m,y+height,z+.242*sin(s+j)];
  for(let k=0;k<8;k++){
   const a=k/8,b=a+.125,at=t=>[x+m+.83*m*t,y+t*height,z+.242*t*sin(s+j)];
   rod(g,at(a),at(b),.0116*h,k%2?teal:0x62905c,6);
   dot(g,...at(a),.0126*h,leaf,6);
   if(k>=4){
    const [X,Y,Z]=at(a),d=cos(k+j*77+s)>0?1:-1;
    g.panel([X,Y,Z],[X+d*h*.081,Y+.123*h,Z+.061],[X+d*.169*h,Y+.107*h,Z+.132],[X+d*.081*h,Y+.064*h,Z+.084],teal,0x9aba64)
   }
  }
 }
}
// A cumulus is a single rising column with a broad, level vapour base.
// Joined shoulders share one silhouette, rather than a stack of globes.
// Each section has a warm, narrow sunward edge and a cool, flattened foot.
function cotton(g,x,y,z,w,h,d,c,cream,seed,detail=42){
 const a=.355+.084*cos(seed*.53),b=.699+.096*sin(seed*1.64);
 const pull=.19*sin(seed*2.16),chill=mix(c,0x99c6de,.322);
 const top=(u,k,r)=>sqrt(max(0,1-((u-k)/r)**2));
 g.patch(detail,14,(u,v)=>{
  const angle=v*T,sv=sin(angle),cv=cos(angle),t=2*u-1;
  const r=sqrt(max(0,1-t*t)),start=Math.max(.674*top(u,a,.259),.813*top(u,b,.216));
  const middle=top(u,.463+pull,.286)*(.961+.11*sin(seed));
  const flank=max(.486*top(u,.164,.148),.462*top(u,.829,.172));
  const thin=.147*r*(1+.091*cos(seed+u*33));
  const swell=r*max(start,middle,flank,.175);
  const tuft=r*(.037*sin(44*u+seed+.67*cv)+.019*cos(68*u+2.7*cv+seed));
  const crown=thin+(swell+tuft)*max(0,sv),depth=sqrt(max(.001,crown*r));
  const bright=smooth(.236+.617*sv-.147*cv+.094*sin(18*u+seed)*cv+.131*middle);
  const lit=mix(chill,cream,bright);
  const color=mix(lit,0xfffbeb,.45*e(.866,1,sv)+.113*e(-.19,.33,sv));
  return [x+w*t+.123*h*sv*sv*r,y+h*(min(0,sv)*thin*1.327+max(0,sv)*crown-.046*r+.043*t),
   z+d*cv*(.66*r+.324*depth)+.233*sin(4*u+seed)*r,
   tint(color,.934+.062*bright+.012*cos(47*u+seed+cv))]
 })
}
// Long ochre eaves and a dark stone plinth carry the outlying buildings.
// The bearing masonry must continue into the slope even on the valley side.
function foundation(g,x,y,z,w,deep,wall){
 g.patch(18,7,(u,v)=>{
  const a=T*u,r=1.673-.838*v+.074*cos(5*a+v*4+x)+.096*cos(a*3+z);
  const q=cos(a),l=sin(a);
  const k=mix(0x486664,mix(wall,0x78a46f,.67),e(.36,1,v));
  return [x+w*q*r,y-deep*(1-v)-(.231+.194*sin(7*a))*(1-v),
   z+w*l*r,tint(k,.814+.14*v-.092*q+.049*sin(a*5))]
 });
 g.ball(x,y-.104,z,w*.949,.185,w*.915,mix(0x5a8c6d,wall,.164),19,6);
}
function stand(g,x,y,z,h,c,roof,detail=false){
 const r=.741*h,board=mix(oak,c,.73),frame=0x895334,seaLight=0x64949c;
 g.box(x,y-.151*h,z,.748*h,.374*h,.688*h,tint(board,.79));
 g.box(x,y+.382*h,z,r,.77*h,.673*h,c);
 const rail=(u,v,k,a,b,d,hue)=>g.box(x+u*h,y+v*h,z+k*h,a*h,b*h,d*h,hue);
 // Eaves turn down at the fascia. The woodwork casts the narrow warm
 // line below the roof, leaving plenty of unbroken light wall.
 rail(0,.046,0,.768,.066,.701,board);
 rail(0,.731,0,.768,.041,.695,mix(c,frame,.352));
 rail(0,1.003,0,.071,.037,.874,roof);
 for(const a of [-1,1]){
  g.panel([x,y+h,z-.419*h],[x,y+h,z+.419*h],[x+a*.446*h,y+.744*h,z+.419*h],[x+a*.446*h,y+.744*h,z-.419*h],tint(roof,1.166),tint(roof,a>0?.864:1.031));
  rod(g,[x,y+h,z+.419*h],[x+a*.446*h,y+.744*h,z+.419*h],.018*h,frame,7);
  rail(a*.442,.738,0,.032,.045,.852,frame);
  rail(a*.343,.403,.341,.026,.662,.019,mix(board,frame,.455));
  for(const m of [.244,.568]){
   rail(.19*a,m,.337,.177,.206,.033,frame);
   rail(.19*a,m,.358,.142,.17,.013,m>.35?butter:seaLight);
   rail(.19*a,m,.367,.009,.176,.011,cream);
   if(detail){
    rail(.19*a,m+.025,.369,.148,.009,.013,cream);
    rail(.19*a,m-.103,.356,.212,.017,.078,frame);
    rail(.19*a,m-.119,.344,.18,.017,.022,board);
    rail(a*.372,m,-.096,.024,.213,.242,frame);
    rail(a*.388,m,-.096,.012,.172,.211,seaLight);
    rail(a*.399,m,-.096,.011,.018,.213,butter)
   }
  }
  if(detail)for(let j=1;j<5;j++){
   const u=j*.086,v=1-u*.574;
   rod(g,[x+a*u*h,y+v*h,z-.412*h],[x+a*u*h,y+v*h,z+.421*h],h*.0053,tint(roof,.857),5)
  }
 }
 g.panel([x-.37*h,y+.735*h,z+.344*h],[x+.37*h,y+.735*h,z+.344*h],[x,y+.993*h,z+.344*h],[x-.37*h,y+.735*h,z+.344*h],c,cream);
 if(!detail)return;
 rail(-.224,.919,-.179,.114,.369,.116,mix(c,spice,.49));
 rail(-.224,1.108,-.179,.142,.048,.144,spice);
 rail(-.224,1.135,-.179,.082,.009,.098,oak);
 rail(0,.391,.34,.754,.033,.023,frame);
 rail(0,.184,.372,.131,.282,.059,oak);
 rail(0,.188,.407,.102,.252,.018,teal);
 for(let i=0;i<3;i++)rail(0,.053-.027*i,.43+i*.074,.174+.029*i,.074,.131,tint(board,1.15-.063*i));
 g.ball(x,y+.851*h,z+.356*h,.051*h,.051*h,.013*h,oak,12,6);
 g.ball(x,y+.851*h,z+.37*h,.04*h,.04*h,.008*h,seaLight,12,6)
}
function arcade(g,offset,span,ground,spring,depth,tile,block,sky,stone){
 const a=span*.5,point=(k,height,d,angle)=>[offset+k*cos(angle),spring+height*sin(angle),depth+d];
 for(let j=0;j<18;j++){
  const u=PI*j/18,v=PI*(j+1)/18;
  const h=j===8||j===9?.117:.01,r=a+block+h;
  const c=tint(tile,1+.103*cos(j*4.862));
  const p=point(a,a,0,u),q=point(a,a,0,v),l=point(r,r,.071,u),m=point(r,r,.071,v);
  g.panel(p,q,m,l,tint(c,.78),c);g.panel(p,q,point(a,a,-2.628,v),point(a,a,-2.628,u),stone,sky);
  g.panel(p,l,point(r,r,-.072,u),point(a,a,-.072,u),tint(c,.663))
 }
 for(let sign of [-1,1]){
  const x=offset+sign*(a+.5*block),h=spring-ground;
  g.box(x,ground+h/2,depth-.774,block+.074,h,1.602,tile);
  g.box(x,spring-.086,depth-.767,block+.229,.26,1.852,stone);
  g.box(x,ground+.165,depth-.802,block+.198,.33,1.842,stone);
  for(let k=0;k<h-.328;k+=.638)g.box(x,spring-k-.269,depth+.036,block+.078,.047,.076,tint(tile,.56))
 }
}
function create(p,r){
 const {kind,left,right,top,call,grade}=p,palette=ranges[left],landing=ranges[right];
 const wet=kind==='sail'||kind==='skiff',high=kind==='plane'||kind==='lift',rail=kind==='train',sky=kind==='plane';
 const cloud=top==='bank',cave=top==='lagoon'||top==='limestone',arc=['arches','gallery','arcade','haven','tailgate'].includes(top);
 const seq=Object.keys(W.roadLetters).indexOf(p.from);
 const R=random(0x11211+seq*71295);
 const L=rail?21.6:sky?22.42:wet?(kind==='sail'?17.21:15.66):kind==='lift'?17.85:19.68;
 const slope=p.from==='snow'?0:grade*(rail?.024:sky?.092:high?.139:wet?0:.045);
 const height=x=>slope*x,terminal=kind==='lift'?15.72:0;
 const colour=(x,i,phase=0)=>mix(palette[i],landing[i],e(-L*.627,L*.577,x+phase));
 const hill=high?-5.66:wet?-.179:-.178;
 const parts=[],moving=[];
 function layer(label,blend=false,move=null){
  const g=new Shape();g.name=label;
  if(blend)g.transparent=true;
  if(move)g.run=move;
  parts.push(g);return g
 }
 // A shoulder rises behind the moving vehicle, at a fixed distance
 // from the line. The ridge is continuous below the lowest sight ray.
 const distant=layer('背光的山肩',high);
 const crest=(x,u)=>hill+height(x)+
  (sky?28.129:high?26.172:cave?15.973:16.497)*(1-e(.298*L,.752*L,abs(x)))+
  1.184+.461*sin(.787*x+seq)+.654*cos(.509*x)-.389*cos(.722*x+seq)+.093*sin(2.415*x+u);
 const face=(x,u)=>{
  const R=crest(x,u);
  const k=clip((u-.421)*1.727);
  const y=line(hill+height(x)-23,R,u);
  const a=.324*sin(x*1.318+y*.377)+.124*sin(x*2.717+y*.3)+.284*sin(x*.447+y*.883+seq);
  const z=-8.44+1.647*cos(x*.184+seq)*u+a-.834*y*.089;
  const dark=colour(x,1),mid=colour(x,cave||arc||wet?5:2),lit=colour(x,0);
  if(high){
   // Clear air between the cloud banks, sky blue overhead and warm
   // apricot below. A few tiny variations give the horizon depth.
   const past=[left,right].map((key,j)=>{
    const dawn=key==='dusk'||key==='rose';
    const high=dawn?0x8278a2:key==='frost'?0x4d96bd:0x389dc6;
    const mist=dawn?0xffc09c:key==='frost'?0xfcecd2:0xc3ebe1;
    const lit=e(-3.744,8.441,y-height(x)+.571*cos(.214*x)+.384*a);
    return mix(mist,high,sqrt(lit))
   });
   const hue=mix(past[0],past[1],e(-.759*L,.763*L,x));
   // The outermost wisps of this bank are translucent. The centre
   // remains fully dense until the two lenses have finished exchanging.
   // Measure distance to the real irregular edge in world units.
   const band=abs(x)/L,edge=e(0,8.514,R-y)*e(.784,.346,band);
   const haze=(1-edge)*(.434+.072*a);
   return [x,y,z,tint(mix(hue,mix(ream,colour(x,0),.201),haze),.998+.015*a,edge)]
  }
  const shade=mix(dark,mid,.12+.67*e(-1.283,7.484,y)+.159*a);
  const shape=cloud?mix(colour(x,1),ream,.547+.433*k):cave?mix(mid,dark,.43+.099*sin(x*.96)-.099*a):
    mix(shade,lit,.094*e(3.953,10,y));
  return [x,y,z,tint(shape,.838+.114*k+.071*a+.036*sin(x*5+y*4))]
 };
 // The river gate has its own fully modelled relief and bridge piers.
 // Do not allocate the roadside tree belt and rocks across the arches.
 const river=p.from==='lakeside';
 if(!river)distant.patch(high?182:118,high?60:29,(u,v)=>face((u-.5)*2.716*L,v));

 // Use the shape of each pass to carry the eye. Overlapping cloud
 // crowns, worn stone, moss and tiled eaves all have different scales.
 // The lower ridges are separate folds in the valley. Their crowns lie
 // well in front of the pass. A blue, snow-lit hollow divides the folds.
 if(high){
  const range=layer('云脚下的两道山梁'),drift=layer('低空卷云');
  for(let i=0;i<2;i++){
   const near=i===1,dist=near?-4.631:-5.969;
   range.patch(147,13,(u,v)=>{
    const x=(u-.5)*2.853*L,m=x/L;
    const altitude=sin(.513*x+.362*seq+2*i)+.361*sin(1.31*x+2.9*i)+.284*cos(.853*x-2*seq)+.139*cos(3.644*x);
    const cap=height(x)+hill+(near?.362:1.905)+altitude*(near?.573:1.157)+(near?.173:1.347)*(1-e(.34,.76,abs(m)));
    const y=cap-(1-v)*6.974;
    const z=dist+1.621*(1-v)+.263*sin(x*.666+v*2)+.224*sin(x*1.424-v*1.737+seq);
    const snow=e(.713,.96,v+.068*altitude+.06*cos(6.374*x-2.7*v));
    const shade=mix(colour(x,1),0x6ea6b5,.553);
    const low=mix(0x54878d,colour(x,2),.346),cold=left==='frost'||right==='frost';
    const ridge=near?mix(shade,low,v):mix(shade,cold?0xf3f3e9:0xccdeda,(cold?.862:.44)*snow);
    const paint=mix(ridge,0xb2dbdc,(near?.052:.392)+.357*(1-v));
    return [x,y,z,tint(paint,.964+.052*sin(.971*x+2.2*v)+.04*cos(2.33*x+v))]
   })
  }
  for(let j=-4;j<=4;j++){
   const x=(j+.254*sin(3*j+seq))*L*.192,h=height(x);
   const a=1.18+.647*cos(j*2.29+seq),w=2.722+.982*sin(j*3.961+seq);
   const tint=mix(colour(x,1),0xbcd7e3,.721),light=mix(0xfffff7,colour(x,0),.152);
   const top=hill+h+(cloud?5.187:4.092)+sin(j*2.48+seq)*1.837;
   if(abs(j)<4)cotton(drift,x,top,-5.917+.39*cos(j),w,a,1.07,tint,light,j*.94+seq);
   cotton(drift,x-.534,h+hill+.212+.551*sin(j*1.64),-3.867,w*1.242,.433+.389*cos(j),.786,tint,light,j*4.31,32)
  }
 }
 const far=layer('山脊与云根'),colors=layer('近岸的交叠轮廓');
 const edge=(x,z)=>height(x)+hill+(.327+.111*sin(.93*x+.33*z))*min(1,abs(z)/4);
 if(!river){
 for(let j=0;j<25;j++){
  const x=L*(j/12-1),y=crest(x,1),d=face(x,1)[2];
  const dark=colour(x,1),pale=colour(x,0),rock=colour(x,5),green=colour(x,2);
  if(!high&&y>hill+1.08){
   if(cloud){
    cotton(far,x,y-.733,d+.168,2.338,1.894,1.366,mix(dark,ream,.546),ream,j,24)
   }else if(cave||arc||top==='salt'||top==='fjord'){
    puffs(far,x,y-.834,d+.971,1.836,1.681,.931,mix(dark,rock,.436),mix(rock,pale,.281),j);
    for(let h=0;h<2;h++){
     const b=edge(x,-5.894),H=max(.18,y-b-1.517),w=.91+R()*.61;
     const low=mix(dark,rock,.283),peak=cave?mix(dark,rock,.73):mix(rock,green,.242);
     far.patch(10,9,(u,v)=>{
      const a=u*T,Q=1-.23*e(.732,1,v)+.143*sin(3*a+v*7+j)+.156*cos(a*4+v*3);
      const m=sin(7*u+8*v+j)+.46*cos(17*u+3*v+j);
      const rise=H*(h?.661:.973)*v;
      return [x+w*cos(a)*Q+.47*h+.217*sin(rise+j),b-.681+rise+.28*m,
       d+.27+2.224*h+.719*Q*sin(a),tint(mix(low,peak,e(.026,.943,v)),.94-.11*cos(a)+.062*m)]
     })
    }
   }else{
    puffs(far,x,y-.651,d+.672,1.862,1.388,1.131,dark,green,j);
    if(j%2===0)puffs(far,x+.247,y-.51,d+1.671,1.306,1.056,1.392,mix(dark,green,.451),mix(green,pale,.263),j)
   }
  }
 }
 if(!cloud){
  far.patch(113,10,(u,v)=>{
   const x=(u-.5)*2.82*L,z=-10.11+v*6.21+.422*sin(x*1.628+seq);
   const b=hill+height(x)+.227+.312*cos(x+.65)+1.281*(1-v);
   return [x,b-2.736*e(.78,1,v),z,mix(colour(x,1),colour(x,cave||top==='salt'?5:2),.67-.257*v+.103*cos(x+v*3))]
  })
 }
 if(arc){
  for(let i=-1;i<=1;i++){
   const x=5.539*i,y=height(x),tone=colour(x,5),dark=colour(x,1),b=y-1.277;
   arcade(colors,x,4.971,b,y+2.763,-4.792,tone,.554,dark,oak,mix(tone,dark,.466));
   colors.box(x,y+5.847,-5.631,5.598,.211,2.235,dark);
   colors.box(x,y+5.986,-5.637,5.624,.177,2.373,mix(tone,butter,.39));
   const X=x-2.716;
   for(let k=0;k<7;k++){
    const l=X+k*.871;colors.box(l,y+6.39,-5,.107,.824,.112,wood)
   }
   colors.box(x,y+6.813,-5,5.792,.11,.146,oak)
  }
 }
 if(cloud){
  for(let j=0;j<11;j++){
   const x=(j/10-.5)*L*1.742,y=height(x)+hill-.238+sin(x*.478)*.794;
   const dark=mix(colour(x,1),0x98c9e1,.627);
   cotton(colors,x,y,-1.697+.548*sin(x),3.273+1.117*cos(j*5.489),.751+R()*1.277,1.619,dark,ream,j*.77,36)
  }
 }else for(let j=0;j<=28;j++){
  const x=L*1.982*(j/14-1)/1.392+R()*.722,y=edge(x,-5.44),z=-5.887+R()*.849;
  const region=x<-1?left:right,tone=ranges[region],h=1.807+3.847*R(),inner=abs(x)<5.67;
  if(arc&&abs(x)<8.883)continue;
  if(cave||top==='salt'||top==='fjord'||top==='cataract'){
   const m=cave?2:1.25;
   puffs(colors,x,y-.576,z+.647,.846+h*.258,m*(.681+.246*h),1.154,tone[1],mix(tone[5],tone[0],top==='fjord'?.48:.19),j*.51,9);
   if(cave){
    const light=mix(tone[3],tone[4],.622);
    puffs(colors,x-.543,y-.446,z+1.717,1.496,.473,.78,deep,light,j*.223,9)
   }
  }else if(top==='terrace'||top==='haven'){
   if(high)foundation(colors,x,y-.117,z,.498*h,6.94,tone[5]);
   stand(colors,x,y-.152,z,h*.739,mix(0xfff2d5,tone[0],.452),j%3?teal:0xb56848)
  }else if(top==='reeds'||(top==='grove'&&region==='forest')){
   if(j%3===1)grove(colors,x,y,z,h*.821,j,'reed');
   puffs(colors,x,y-.212,z+.473,1.65,.872,.991,tone[1],tone[2],j,9)
  }else if(top==='pines'||region==='frost'||(region==='night'&&j%3)){
   fir(colors,x,y-.233,z,h*(inner?1.52:1.082),tone[1],tone[2],region==='frost')
  }else if(region==='sand'||region==='tidal'&&top==='headland'){
   if(j%2)grove(colors,x,y,z,h,j,'palm');
   puffs(colors,x,y-.221,z,1.342,.623,1.298,tone[5],tone[0],j,10)
  }else crown(colors,x,y-.073,z,h*(inner?1.471:.956),tone,j,region==='lemon')
 }
 if(top==='cataract'||call==='falls'){
  const flood=layer('峡涧 · 瀑布');
  const white=layer('瀑布 · 水汽',true,(n,t)=>n.setPosition(.109*sin(t*7),-.224*(t*2%1),.148*cos(6*t)));
  for(let i=0;i<4;i++){
   const a=(call==='falls'?.36*L:0)+.421*(i-2),tall=height(a)+hill+6.427+1.277*sin(i+1);
   flood.patch(8,14,(u,v)=>{
    const X=a+(u-.5)*.532*(.717+.294*v)+.128*sin(v*3);
    return [X,line(tall,hill-1.883,v),-5.64+sqrt(v)*1.877+.042*sin(T*u*3),mix(0x70b8c6,ream,.399+.269*sin(17*u+54*i)+.215*v)]
   });
   for(let h=0;h<19;h++){
    const Y=line(tall,hill-.734,R());
    white.ball(a+(R()-.5)*.69,Y,-3.571,.046,.392,.093,tint(ream,1,.304),5,4)
   }
   puffs(flood,a,hill+.122,-4.036,1.258,.871,.671,glass,ream,i)
  }
 }
 }
 // Far foreground uses open spans. No sheet of scenery between
 // a traveller and the camera. Keep a long, clear view of the seat.
 const stock=layer('足下的路'),ground=layer('斜阳与水色');
 const halo=layer('近处投影',true);
 if(wet){
  const pool=(x,z)=>.462+.178*cos(x*.833+.583*z)+.087*sin(x*1.54-z*1.382)+.108*cos(3.76*z+.345*x);
  ground.patch(133,59,(u,v)=>{
   const x=(u-.5)*3.6*L,z=-14.443+35.708*v;
   const deepSide=colour(x,3),shoal=colour(x,4);
   const stripe=.74*e(-6.62,1.927,z)+.067*sin(2.34*x+3.933*z);
   const base=clip(.008+.44*stripe+.533*pool(x,z),.03,.948);
   const y=-.012+.024*sin(.271*x+z*3.745)*sin(.658*x-z*1.82);
   return [x,y,z,tint(mix(deepSide,shoal,base),.77+.283*e(-5.282,.15,z)+.038*sin(1.31*x+z*8.918))]
  });
  for(let m=0;m<3;m++){
   const light=layer('粼光 '+m,true,(n,t)=>{
    const u=.843*t+m*3.091;n.setPosition(.316*sin(u),.016+.021*cos(1.468*u),.306*cos(u*.53))
   });
   for(let j=0;j<126;j++){
    const x=(R()-.5)*2.36*L,z=-4.057+14.1*R(),h=.013+R()*.027;
    const r=.189+R()*.739,c=mix(colour(x,4),ream,.567+.422*R()),a=.185+.397*R();
    light.patch(6,1,(u,v)=>[x+r*u,h+.006*sin(PI*2*u),z+.024*sin(PI*3*u+j)+.038*v*sin(PI*u),tint(c,1,a*sin(PI*u))])
   }
  }
  if(!river)for(let j=0;j<94;j++){
   const x=(R()-.5)*2.13*L,z=-4.129-.729*R();
   const c=mix(colour(x,1),colour(x,5),R()*.642);
   stock.ball(x,-.146,z,.371+.487*R(),.354+.605*R(),.533+.251*R(),c,8,5);
   halo.fade(x-.223,.03,z+.322,.786,.593,deep,.483,12);
  }
 }else if(high){
  ground.patch(93,21,(u,v)=>{
   const x=(u-.5)*L*3.762,z=-10+36*v;
   const y=height(x)+hill-2.317+.888*cos(.378*x+v*4)+1.14*cos(7.142*v+x*.094);
   const colour1=cloud?mix(0x68a1bb,mix(0xbbdbe6,colour(x,4),.139),.653+.208*cos(x*.535+z*.513)):
    mix(mix(colour(x,1),0x437874,.358),mix(colour(x,2),0x729c76,.642),.55+.167*sin(x*.326+28*u*v));
   return [x,y,z,tint(colour1,.847+.184*cos(.88*x+v*17))]
  });
  for(let j=0;j<32;j++){
   const x=(R()-.5)*2.59*L,z=-3.687+12.887*R(),b=height(x)+hill-1.617;
   const w=.816+1.941*R(),c=colour(x,1);
   if(cloud){
    if(j%2===0)cotton(stock,x,b+.17,z,w*1.654,.427+R()*.916,w*.631,mix(c,0xabc9e7,.655),ream,j,32)
   }else{
    const m=2.769+1.784*R();
    if(j%2===0)for(let k=0;k<7;k++){
     const U=x+.673*w*cos(k*1.746),H=height(U)+hill-3.529,Z=z+.522*w*sin(k*3.24+.432);
     fir(stock,U,H,Z,m*(.582+.367*R()),mix(c,0x3d7367,.444),mix(colour(x,2),0x4e9281,.555),left==='frost'||right==='frost')
    }
   }
  }
  if(!sky){
   const end=terminal-3.75,from=-terminal-2.97;
   const cables=layer('接站的钢索');
   for(const z of [0,-1.742]){
    rod(cables,[from,height(from)-.026,z],[end,height(end)-.026,z],.051,ink,12);
    if(!z)rod(cables,[from,height(from)+.044,z],[end,height(end)+.044,z],.015,gold)
   }
   for(const h of [-.606,.436]){
    const x=h*L,y=height(x),z=-1.718;
    foundation(stock,x,y-6.642,z,1.861,7.21,colour(x,2));
    stock.box(x,y-6.593,z,1.841,.315,.849,0x697873);
    stock.box(x,y-6.405,z,1.926,.143,.918,0xadbfaa);
    for(let r of [-1,1]){
     stock.box(x+r*.513,y-6.231,z,.481,.25,.516,slate);
     stock.box(x+r*.513,y-6.093,z,.522,.058,.56,brass)
    }
    for(const s of [-1,1])rod(stock,[x+s*.652,y-11,z],[x+s*.263,y+.194,z],.144,tint(slate,1.118),8);
    for(let j=0;j<6;j++){
     const w=.263+.037*j;
     for(const a of [-1,1])rod(stock,[x+a*w,y-j-.16,z],[x-a*(w+.037),y-j-1.161,z],.044,slate,7);
     rod(stock,[x+w,y-j-.164,z],[x-w,y-j-.164,z],.061,slate,7)
    }
    stock.box(x,y+.223,-1.32,1.166,.162,2.051,slate);
    for(const k of [-1,1])dot(stock,x+.356*k,y+.024,z,.226,brass)
   }
  }
 }
 else{
  const path=rail?1.522:2.357,bed=rail?-.116:0;
  const loam=(x,b)=>height(x)+bed-.059*e(path-.227,path+.044,b)-.112*e(path,path+1,b)+.076*e(path,path+.9,b)*sin(1.18*x+b)+.464*e(path+1,path+3.7,b)*cos(x*.516+b*.62);
  ground.patch(147,49,(u,v)=>{
   const x=(u-.5)*L*3.431,z=(v-.39)*23,b=abs(z),y=loam(x,b);
   const close=e(path-.17,path+.473,b+.049*sin(x*.937)+.082*cos(x*3.14));
   const rut=rail?0:exp(-((b-.919)**2)*34);
   const soil=mix(colour(x,5),butter,rail?.076:.436);
   const green=mix(colour(x,2),colour(x,1),.15+.067*sin(2.8*z+x)*cos(.76*x));
   return [x,y,z,tint(mix(soil,green,close),.986-.087*rut+.027*cos(1.581*x+3.178*z)+.026*sin(4.223*x+.318*z))]
  });
  if(rail){
   const a=-1.442*L,b=1.442*L;
   for(let s of [-1,1]){
    const z=r.gauge*.5*s;
    for(const [y,h,w,c]of [[-.078,.062,.159,ink],[-.046,.069,.061,tint(slate,.786)],[-.011,.021,.11,0xb6c5bd]]){
     stock.panel([a,height(a)+y-h/2,z+w/2],[b,height(b)+y-h/2,z+w/2],[b,height(b)+y+h/2,z+w/2],[a,height(a)+y+h/2,z+w/2],ink,c);
     stock.panel([a,height(a)+y+h/2,z-w/2],[b,height(b)+y+h/2,z-w/2],[b,height(b)+y+h/2,z+w/2],[a,height(a)+y+h/2,z+w/2],c,tint(c,.923))
    }
   }
   for(let x=a;x<=b;x+=.584){
    stock.box(x,height(x)-.14,0,.219,.103,1.826,tint(oak,.7+R()*.45));
    for(let s of [-1,1])stock.box(x,height(x)-.075,s*.729,.087,.046,.079,ink)
   }
  }else{
   // Broken wheel tracks, never a parallel strip extending to the edge.
   for(let j=0;j<326;j++){
    const x=(R()-.5)*2.427*L,z=(R()-.5)*path*1.843;
    const r=.016+.046*R();
    stock.ball(x,height(x)-.012,z,r*1.577,r*.513,r,tint(R()>.433?butter:colour(x,5),.918+.091*R()),5,3)
   }
  }
  const details=layer('草叶和风里一两枝花');
  for(let j=0;j<382;j++){
   const s=R()>.37?1:-1,x=(R()-.5)*2.42*L,z=s*(path+.184+R()*2.237);
   const y=loam(x,abs(z))-.018,a=R()*T;
   const q=colour(x,2),c=colour(x,1);
   const winter=(x<0?left:right)==='frost';
   for(let k=-1;k<=1;k++){
    const X=x+.147*k,h=.112+R()*.239,b=.021+R()*.016;
    const d=sin(a+k*.64)*.098+.057;
    const mid=[X+.294*d,y+.59*h,z+.046],start=[X,y-.083,z];
    const top=mix(q,butter,winter?.28:.566);
    details.panel([X-b,start[1],z],[X+b,start[1],z],[mid[0]+.77*b,mid[1],mid[2]],[mid[0]-.77*b,mid[1],mid[2]],tint(c,1.069),q);
    details.panel([mid[0]-.77*b,mid[1],mid[2]],[mid[0]+.77*b,mid[1],mid[2]],[X+d+.002,y+h,z+.114],[X+d-.002,y+h,z+.114],q,top);
    if(k===0&&R()<.336)dot(details,X+d,y+h,z+.107,.044+R()*.029,R()>.183?cream:honey,5)
   }
  }
  for(let j=0;j<69;j++){
   const x=(R()-.5)*2.212*L,z=-path-.774-R()*1.116,h=loam(x,-z);
   puffs(stock,x,h-.095,z,.483+.429*R(),.164+.593*R(),.453,colour(x,1),colour(x,2),j,7)
  }
  const fence=layer('坡下短栏');
  for(let k of [-1,1]){
   const z=-(path+.51),at=(x,v)=>[x,loam(x,-z)+v,z];
   for(let j=0;j<=7;j++){
    const x=k*(L*.416+j*1.454);
    const [,h]=at(x,.238);
    fence.box(x,h,z,.104,.944,.117,wood);
    fence.box(x,h+.445,z,.143,.06,.155,ochre);
    if(j>0)for(let y of [.239,.552])rod(fence,at(x,y),at(x-1.454*k,y),.049,y<.34?oak:wood,6)
   }
  }
 }
 const label=layer('下一站 · '+call);
 const X=L*.433,Y=height(X),Z=high?-4.293:-3.566,base=Y+(wet?-.146:high?-6.274:-.243);
 if(high&&['mail','bell','tea','awning','windsock','palm','steam','flag'].includes(call)){
  foundation(label,X+(call==='palm'?1.904:0),base,Z-.296,
   call==='palm'?3.032:call==='windsock'?1.616:2.911,5.68,landing[5]);
 }
 // Signals stand on the destination side, before its main landmark
 // has come into view. They are landmarks rather than instructions.
 if(['mail','clock','awning','bell','steam','tea'].includes(call)){
  const h=high?3.647:2.772;
  stand(label,X,base,Z-1.146,h,butter,call==='awning'?spice:teal,true);
  if(call==='clock'){
   const y=base+h*.664,z=Z-.047;
   label.ball(X,y,z,.541,.541,.097,night,20,9);label.ball(X,y,z+.073,.495,.495,.061,butter,20,9);
   rod(label,[X,y,z+.156],[X-.243,y+.174,z+.156],.031,ink);
   rod(label,[X,y,z+.156],[X+.221,y+.335,z+.156],.024,ink)
  }else if(call==='awning'){
   for(let i=-4;i<=4;i++){
    const a=X+.337*i,c=i%2?cream:spice;
    label.panel([a-.172,base+2.05,Z-.187],[a+.172,base+2.05,Z-.187],[a+.172,base+1.516,Z+1.33],[a-.172,base+1.516,Z+1.33],c,tint(c,.79));
    label.ball(a,base+1.471,Z+1.323,.172,.166,.054,c,9,6)
   }
  }else if(call==='mail'){
   label.turned(X+.443,base,Z+.611,[[.186,0,ink],[.124,.422,ink],[.297,.436,red],[.326,1.166,red],[.362,1.183,red],[0,1.433,spice]],13);
   label.box(X+.443,base+1.031,Z+.923,.311,.092,.097,ink)
  }else{
   const chimney=X-.224*h,smokeZ=Z-1.146-.179*h;
   if(call==='bell'){
    const w=base+h*1.172;
    for(const i of [-1,1])rod(label,[X+i*.226,w-.992,Z],[X+i*.226,w+.151,Z],.034,oak);
    label.box(X,w+.12,Z,.716,.064,.53,teal);
    label.turned(X,w-.31,Z,[[.192,0,oak],[.217,.063,brass],[.154,.14,honey],[.126,.32,brass],[.069,.375,gold]],17);
    dot(label,X,w-.329,Z,.061,oak,8)
   }
   if(call==='tea'||call==='steam')for(let j=0;j<4;j++){
    const puff=layer('新炊 '+j,true,(n,t)=>{
     const u=(.362*t+j/4)%1,f=sin(u*PI);
     n.setPosition(chimney-u*.861,base+1.125*h+u*1.493,smokeZ);
     n.setScale(.001+f,f+.001,f+.001)
    });
    puff.ball(0,0,0,.26,.201,.21,tint(cream,1,.443),9,5)
   }
  }
 }else if(call==='kites'||call==='windsock'||call==='flag'){
  rod(label,[X,base,Z],[X,Y+3.85,Z],.049,oak);dot(label,X,Y+3.86,Z,.086,honey);
  for(let j=0;j<(call==='kites'?2:1);j++){
   const U=X-j*1.866,H=Y+3.713-j*.676;
   if(call==='kites'){
    rod(label,[X,Y+.41,Z],[U-.51,H,Z],.012,butter);
    for(const i of [-1,1])for(const f of [-1,1]){
     label.panel([U-.51,H,Z+.07],[U-.51+f*.611,H,Z],[U-.51,H+(i>0?.555:-.896),Z],[U-.51,H,Z+.07],i===f?red:cream,gold)
    }
   }else{
    const banner=layer('陆风',false,(n,t)=>{
     n.setPosition(U,H,Z);n.setRotationFromEuler(1.64*cos(3*t),7.622*sin(t*2),8.236+6.651*sin(t*3.7))
    });
    if(call==='windsock')for(let i=0;i<5;i++){
     const b=i*.321;banner.tube([-b,.09*sin(b*3),0],[-b-.321,.09*sin((b+.321)*3),0],.233-i*.024,.209-i*.024,i%2?cream:spice,12)
    }else banner.patch(12,4,(u,v)=>[-1.355*u,-v*.695-.144*u+.077*cos(T*u),.221*sin(7*u+.17*v),v>.3?red:gold])
   }
  }
 }else if(['sheaves','bamboo','palm','citrus','tulips'].includes(call)){
  for(let j=0;j<4;j++){
   const x=X+j*1.484;
   if(call==='citrus')crown(label,x,base,Z,2.784,landing,j,true);
   else if(call==='tulips')for(let k=0;k<7;k++){
    const x1=x-.617+.193*k,y=base+.749+.243*sin(2.7*k),z=Z+.474*cos(2.47*k);
    rod(label,[x1,base,z],[x1+.107,y,z],.021,leaf);
    label.turned(x1+.107,y,z,[[.013,0,spice],[.126,.074,red],[.103,.229,k%2?red:honey],[0,.179,spice]],8)
   }
   else grove(label,x,base,Z,call==='sheaves'?1.562:3.851,j*1.113,call)
  }
 }else if(call==='balloon'){
  for(let k=-1;k<=1;k++){
   const x=X+k*2.616,y=Y+(k===0?1.728:.143);
   label.ball(x,y,Z,.911,1.081,.911,(a,b,c,l)=>tint(cos(5*atan2(c,a))>.116?spice:cream,.775+.378*l),30,12);
   for(let f of [-1,1])rod(label,[x+f*.5,y-.779,Z],[x+f*.17,y-1.508,Z],.026,brass);
   label.box(x,y-1.668,Z,.431,.316,.451,wood)
  }
 }
 if(['sparks','fireflies','stars','lanterns'].includes(call)){
  for(let j=0;j<3;j++){
   const lights=layer('一点暖光 '+j,false,(n,t)=>n.setPosition(.347*sin(1.614*t+j),.073+.248*cos(2.023*t+j*3),.214*cos(t+j)));
   const glow=layer('光晕 '+j,true,(n,t)=>n.setPosition(.347*sin(1.614*t+j),.073+.248*cos(2.023*t+j*3),.214*cos(t+j)));
   for(let i=0;i<27;i++){
    const x=2+R()*.838*L,y=height(x)+.321+4.932*R(),z=-4.183+4.282*R(),r=.021+.043*R();
    dot(lights,x,y,z,r,honey,6);dot(glow,x,y,z,r*2.431,tint(honey,1,.19),6)
   }
  }
  if(call==='lanterns')for(let i=0;i<8;i++){
   const x=X+.842*i,y=Y+.614+R()*.412,z=Z+.139;
   rod(label,[x,base,z],[x,y,z],.017,oak);
   label.ball(x,y,z,.173,.251,.171,i%2?spice:honey,11,7);
   dot(label,x,y+.197,z,.076,brass)
  }
 }
 if(['snowfall','blossoms','maple','petals'].includes(call)){
  const snow=call==='snowfall',c=snow?ream:call==='petals'?0xc8adc9:call==='maple'?0xdd7532:0xffceca;
  for(let j=0;j<4;j++){
   const petals=layer('风信 '+j,false,(n,t)=>{
    const k=(t*.246+j*.25)%1,q=.001+e(0,.19,k)*(1-e(.844,1,k));
    n.setPosition(3.714*(.5-k)+.574*sin(t*2+j),4.646-6.243*k,-.246*cos(t*3+j));n.setScale(1,q,1)
   });
   for(let i=0;i<27;i++){
    const x=.117*L+R()*L,y=height(x)+3.73*R(),z=-3.696+5.48*R();
    const r=snow?.026+.012*R():.036+.066*R();
    petals.ball(x,y,z,r,.632*r,r*.882,i%3?c:cream,6,3)
   }
  }
 }
 if(['egret','flock','gull'].includes(call)){
  for(let j=0;j<(call==='egret'?1:3);j++){
   const bird=layer('顺风飞的水鸟 '+j,false,(n,t)=>{
    const x=X+7.742-.413*j-t*(1.697+j*.199);
    n.setPosition(x,height(x)+2.593+.647*j+.216*cos(t*2+j),-2.743-.629*j);
    n.setRotationFromEuler(12*sin(t*3.22+j),11*cos(1.346*t+j),-8+4.3*j)
   });
   const hue=call==='flock'?0xf5a990:ream;
   bird.ball(0,0,0,.236,.081,.102,hue);
   bird.ball(-.189,.056,0,.114,.091,.09,hue);
   bird.tube([-.212,.063,0],[-.41,.073,0],.047,.006,gold,7);
   for(const side of [-1,1])bird.patch(7,3,(u,v)=>[.256*u*u+(v-.41)*.26*sin((u+.37)*2.271),
    .229*sin(PI*u)+.057*v,side*.867*u,u>.79?slate:hue])
  }
 }
 const meta={parts:parts.filter(g=>g.indices.length),height,slope,wet,sky,high,L,seq,crest};
 if(terminal){
  // Clouds keep their rounded crests. Preserve every mast on its
  // surveyed footing. The valley floor alone descends near the sill.
  meta.terminal=terminal;
  for(const g of meta.parts){
   if(!['斜阳与水色','山脊与云根','云脚下的两道山梁'].includes(g.name))continue;
   const a=g.positions;
   for(let i=0;i<a.length;i+=3){
    const x=a[i],z=a[i+2],t=e(8.21,15.681,abs(x)+.542*sin(z*.952)+.316*cos(x*.281-z*.516));
    a[i+1]-=t*6.118
   }
  }
 }
 if(p.from==='snow')return W.splitAtMaple(meta);
 if(p.from==='lakeside'){
  W.outletBanks(meta);
  return W.cutReef(meta)
 }
 if(p.to==='atoll')return W.cutReef(meta);
 return meta
}
W.channelGeometry=create;
})(window.WindSpace);
