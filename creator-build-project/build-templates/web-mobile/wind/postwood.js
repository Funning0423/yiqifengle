/* Forest post route. The long sorting dock carries the game itself. A
 * narrow-gauge mail trolley runs on its own embankment behind the dock.
 * All geometry, including the distant wooded ridge, is three dimensional. */
(function(W){
'use strict';
const {Shape,tint,mix,clip,smooth,random,noise,rgb}=W;
const {sin,cos,PI,min,max,abs,sqrt,hypot,pow,atan2}=Math,T=2*PI;
const cream=0xffeec7,paper=0xfff9e4,ink=0x243340,coal=0x353342,bronze=0xa66535,
 brass=0xf5aa43,light=0xffe392,glow=0xfff8bd,red=0xda3527,clay=0x9f3b2a,
 oak=0x9d5c36,bark=0x603837,sill=0xd99451,wood=0x834c30,teal=0x297874,
 seam=0x195059,leaf=0x5ca148;
function quad(g,p,q,r,s,a,b=a,c=b,d=a){
 const i=g.v(...p,a);g.v(...q,b);g.v(...r,c);g.v(...s,d);g.quad(i,i+1,i+2,i+3)
}
function tri(g,p,q,r,a,b=a,c=a){
 const i=g.v(...p,a);g.v(...q,b);g.v(...r,c);g.indices.push(i,i+1,i+2)
}
function rail(g,p,q,w,c,n=5){g.tube(p,q,w,w,c,n)}
function cable(g,p,q,sag,c,w,n=12){
 const at=t=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t-4*sag*t*(1-t),p[2]+(q[2]-p[2])*t];
 for(let i=0;i<n;i++)rail(g,at(i/n),at((i+1)/n),w,c,4);
 return at
}
function shadow(g,x,y,z,w,d,a=.46,c=0x283332,n=12){
 const m=g.v(x,y,z,tint(c,1,a));
 for(let i=0;i<n;i++){
  const b=i*T/n;
  g.v(x+w*cos(b),y,z+d*sin(b),tint(c,1,0));
  g.indices.push(m,m+1+i,m+1+(i+1)%n)
 }
}
function context(stage){
 const s=clip(stage.ordinal|0,1,4),parts=[],cells=[];
 const [sky,fog,sun,lift]=[
  [0x5aaeda,0xffefcb,[1.032,1.008,.942],[.14,.23,.38]],
  [0x379dd6,0xd9f5e3,[1.046,1.071,1.004],[.13,.33,.38]],
  [0xba749a,0xffbc81,[1.139,.857,.748],[.32,.186,.4]],
  [0x182454,0x777b9d,[.516,.608,.774],[.118,.207,.535]]
 ][s-1];
 function part(name,animate=null,transparent=false,lit=false){
  const g=new Shape();g.name=name;
  if(animate)g.animate=animate;if(transparent)g.transparent=true;if(lit)g.emissive=true;
  parts.push(g);return g
 }
 function finish(){
  const blue=rgb(fog);
  for(const g of parts){
   if(g.emissive)continue;
   const a=g.positions,c=g.colors;
   for(let j=0,i=0;j<c.length;j+=4,i+=3){
    const x=a[i],y=a[i+1],z=a[i+2],range=hypot(x,z);
    const air=g.animate?0:smooth((range-8)/43)*.866;
    const dapple=g.animate?0:.018*sin(x*.82+z*1.67)*cos(z*.65-y*.5)+.016*cos(x*1.43-z);
    for(let k=0;k<3;k++){
     const v=c[j+k]*(sun[k]+dapple)+lift[k]*(1-c[j+k])*.136;
     c[j+k]=clip(v*(1-air)+blue[k]*air)
    }
   }
  }
  return {parts:parts.filter(g=>g.indices.length),cells,sky,fog,
   yaw:[-9.4,10.4,-13.7,6.7][s-1],pitch:[13.1,14.2,12.5,13.6][s-1],
   aim:-3.95,distance:18.46,playPitch:74.5}
 }
 return {part,cells,s,finish,fog}
}

// Curved curtains of leaves, with deep blue-green occlusion underneath.
function crown(g,x,y,z,w,h,d,low,high,seed,n=8){
 const layers=[[.28,-.85,0],[.86,-.5,.05],[1,.01,.39],[.84,.57,.7],[.39,.916,.95],[.01,1,.99]];
 g.patch(n,5,(u,v,i,j)=>{
  const [r,t,k]=layers[j],a=u*T+.37*j+seed;
  const m=r*(1+.105*sin(a*3+.41*seed)+.077*cos(a*5-seed+j));
  const sun=clip(k-(.36*cos(a)+.18*sin(a))*r+.086*sin(a*3.0+j+seed));
  return [x+m*w*cos(a),y+h*(t+.157*r*cos(3*a+seed)),z+m*d*sin(a),mix(low,high,sun)]
 })
}
function fir(g,x,y,z,h,c,seed,layers=3){
 g.tube([x,y-.41,z],[x+.17,y+h*.88,z],.054*h,.014*h,0x455249,5);
 for(let j=0;j<layers;j++){
  const r=(.228-.109*j/layers)*h,base=y+h*(.186+.195*j),top=y+h*(.595+.443*(j+1)/layers);
  const k=g.positions.length/3;
  for(let i=0;i<8;i++){
   const a=i*T/8+seed+j*.29,u=cos(a),w=sin(a),d=r*(.885+.167*sin(a*3.17+1.412*j));
   const col=clip(.476+.112*j-.36*u-.19*w);
   g.v(x+d*u,base+.31*d*sin(3*a),z+d*w,mix(0x143c45,c,.48*col+.12));
   g.v(x+.49*d*u,.52*base+.48*top,z+.49*d*w,mix(0x214c4b,c,col));
   const l=k+2*i,m=k+2*((i+1)%8);g.quad(l,l+1,m+1,m);g.indices.push(l+1,m+1,k+16);
  }
  g.v(x+.027*h,top,z+.013*h,tint(c,1.134))
 }
}
function hills(o){
 const {part,s,fog}=o,r=random(1832),g=part('溪谷对岸的山脊与林海');
 // Two belts with non-intersecting ridgelines. Valley gaps alternate so
 // the ridge remains legible when viewed from either end of the track.
 for(let k=0;k<2;k++){
  const far=!k,radius=far?45:29,n=92;
  g.patch(n,8,(u,v,i,j)=>{
   const a=(u-.5)*T*1.017,m=sin(3*a+1.1*k)*1.82+sin(8*a+4*k)*1.55+cos(17*a+k)*1.21;
   const H=(far?14.6:9.9)+m+(r()-.5)*1.35;
   const R=radius+8.6*v-6.1*cos(5*a+1.48*k)+1.75*sin(12*a+v*2)+(r()-.5)*1.43;
   const X=R*sin(a),Z=-R*cos(a),Y=-6+v*(H+6);
   const sun=clip(.38+.33*sin(5*a+v*2)+.1*cos(14*a)+.21*v);
   const c=mix(far?0x487898:0x236263,far?0xa0cdd1:0x75aca1,sun);
   return [X,Y,Z,mix(c,0xf1dbac,clip((v-.88)*5)*.47*sun)]
  });
 }
 for(let i=0;i<125;i++){
  const a=(i+.25*r())*T/125,R=20.2+2.82*r()+11.16*smooth((-cos(a)+.04)*1.7);
  const x=sin(a)*R,z=-cos(a)*R,h=3.5+2*r()+1.4*cos(5*a)+1.23*sin(8*a);
  crown(g,x,h-5.13,z,3.7,6.57,3.48,0x245864,0x67ad91,i,6);
  if(z<-.8)fir(g,x,h-1.07,z,1.82+2.5*r(),i%3?0x498875:0x78a880,i,2)
 }
 // A sign of a second village through the saddle on either side.
 for(let k=0;k<13;k++){
  const x=(k%2?-1:1)*(6.2+r()*14),y=1+2.4*r(),z=-18.5+4.8*r();
  const w=.75+.91*r(),h=.92+.46*r(),d=1.225+r();
  g.box(x,y-1.6,z,w,h+3.2,d,0xecc592);
  for(const q of [-1,1]){
   const e=y+h*.5;
   g.panel([x,e+.49,z-d*.6],[x,e+.49,z+d*.6],[x+q*w*.6,e,z+d*.6],[x+q*w*.6,e,z-d*.6],k%2?clay:seam,0x754444);
  }
 }
 const cloud=part('树冠上方流过的积云',(n,t)=>n.setPosition(1.63*sin(t*.037),.35*sin(t*.053),0));
 for(let j=0;j<11;j++){
  const a=(j-5)*.32+.101,x=45*sin(a),z=-45*cos(a),y=12.8+r()*10.6;
  const hue=s===3?0xffcc98:s===4?0x98a5cb:0xfffbe6;
  for(let i=-2;i<=2;i++){
   const R=2.7-.61*abs(i)+r();
   crown(cloud,x+i*2.09,y-.64*abs(i),z-r(),R*1.55,R,R*1.1,mix(fog,0x7389ac,.21),hue,j*i,7)
  }
 }
 if(s===4){
  const star=part('窗外的夏夜',null,false,true);
  for(let i=0;i<104;i++){
   const a=(r()-.5)*3.59,x=sin(a)*57,z=-cos(a)*57,y=13+32*r(),d=.024+.057*r();
   star.ball(x,y,z,d,d*1.48,d,i%2?0xffedb3:0xbddffe,4,2)
  }
 }
}
function undercroft(o){
 const {part,s}=o,g=part('狭谷的青石和蕨岸'),r=random(25883);
 // A meandering creek runs underneath the sorting dock. All its surfaces
 // sit well below the trestle and can be seen through the open sides.
 g.box(0,-5.42,1,52,.56,46,0x3c7e7c);
 const water=part('溪水映着天光');
 water.patch(32,22,(u,v)=>{
  const x=u*43-21.5,z=v*25-13,y=-2.12+.027*sin(x*2.41-z*1.03);
  return [x,y,z,mix(0x218482,0x7ac7b9,.23+.58*noise(x,z))]
 });
 const glint=part('溪流涟漪',(n,t)=>n.setPosition(.38*sin(t*.69),.003*sin(t*2),.19*sin(t*.53)));
 for(let j=0;j<137;j++){
  const x=(r()-.5)*39,z=r()*14-4.3,y=-2.07;
  tri(glint,[x,y,z],[x+r()*.704+.137,y,z+.003],[x+.27,y,z+.074],0xc6eacc,0x5ab7b6,0x8ad4c4)
 }
 g.box(0,-2.48,-11,29,4.279,13.14,0x3d6861);
 for(let j=0;j<70;j++){
  const x=r()*31-15.5,z=-6.98-r()*12.1,h=.67+2.3*r();
  if(abs(x)<5&&z> -12.8)continue;
  crown(g,x,h*.16-1,z,2.4,h,2.29,0x1b4949,0x609655,j*.132,7)
 }
 for(let j=0;j<30;j++){
  const x=14.6*(j%2?1:-1)*(1-r()*.35),z=(r()-.5)*18-2;
  crown(g,x,-1.9,z,1.88,2.31,2.06,0x245a55,0x659256,j*.36,8)
 }
 for(let j=0;j<49;j++){
  const x=(j%2?1:-1)*(4.85+r()*10.7),z=-8.432-r()*8.7,h=4.01+r()*5.62;
  if(j%3)fir(g,x,.049,z,h,j%2?0x477e57:0x68a464,.22*j,4);
  else{
   const top=.58*h;
   g.tube([x,-.52,z],[x-.22,top,z],.328,.106,bark,6);
   for(let i=0;i<5;i++){
    const u=x+cos(i*2.4)*1.4,w=z+sin(i*2.4)*1.48;
    rail(g,[x-.104,top*.58,z],[u,top,w],.094,wood,5);
    crown(g,u,top+.34*sin(i),w,1.69,1.57,1.58,0x245b55,i%2?0x8dbe55:0x68a84b,i,7)
   }
  }
 }
 for(let j=0;j<13;j++){
  const x=2*r()-1,z=-12.9-r()*5.3;
  fir(g,x*5.16,.08,z,5.78+r()*3.61,j%2?0x4b854f:0x589973,j,3)
 }
 for(let q of [-1,1]){
  for(let i=0;i<22;i++){
   const x=q*(5.42+1.9*r()),z=-4.04+9.64*r(),y=-1.93+.45*r();
   crown(g,x,y,z,1.01+r()*.77,.745+r(),1.133+.81*r(),0x265454,0x779575,i,7)
  }
 }
}

function letter(g,x,y,z,w,c=cream,a=0){
 const u=cos(a),v=sin(a),at=(i,j,b)=>[x+w*(i*u+j*v),y+b*w,z+w*(j*u-i*v)];
 g.box(x,y+.053*w,z,w,.081*w,.63*w,c,a);
 tri(g,at(-.49,-.309,.11),at(.49,-.309,.11),at(0,.13,.119),paper,cream,0xe6b977);
 for(let s of [-1,1])rail(g,at(s*.47,-.301,.114),at(0,.121,.12),.018*w,0xaa6336,4);
 g.ball(...at(0,.082,.136),.079*w,.027*w,.079*w,red,7,3)
}
function parcel(g,x,y,z,d,a,c=0xc88949){
 g.box(x,y+d*.293,z,d,.585*d,d*.714,c,a);
 g.box(x,y+d*.296,z,d*1.009,d*.606,d*.064,cream,a);
 g.box(x,y+d*.298,z,d*.06,d*.613,d*.728,0xffdc88,a);
 g.box(x+.21*d,y+.597*d,z-.128*d,d*.244,.023*d,d*.155,paper,a+.1);
 g.ball(x,y+.638*d,z,.075*d,.053*d,.074*d,red,7,4)
}
function bunch(g,x,y,z,h,r,s){
 const blade=(a,len,w,bend,deep,high)=>{
  const u=cos(a),v=sin(a);
  const X=t=>x+len*u*t,Z=t=>z+len*v*t;
  const Y=t=>y+bend*t+.22*len*sin(PI*t);
  const m=g.v(x,y,z,deep);
  g.v(X(.47)+w*v,Y(.47),Z(.47)-w*u,deep);
  g.v(X(.51),Y(.51)+w*.46,Z(.51),high);
  g.v(X(.45)-w*v,Y(.45),Z(.45)+w*u,mix(deep,high,.44));
  g.v(X(1),Y(1),Z(1),high);
  g.indices.push(m,m+1,m+2,m,m+2,m+3,m+1,m+2,m+4,m+2,m+3,m+4)
 };
 const theta=T*r();
 for(let i=0;i<9;i++){
  const a=i*2.39996+theta;
  blade(a,h*(.57+.58*r()),h*(.104+.14*r()),h*(.23+.71*r()),i%2?0x317044:0x18624e,i%3?0x91bf4c:0xd1db55)
 }
 for(let i=0;i<4;i++){
  const a=i*2.4+theta,dx=.52*h*cos(a),dz=.5*h*sin(a),rr=h*(.128+.097*r());
  const X=x+dx,Y=y+h*(.78+.4*r()),Z=z+dz;
  rail(g,[x,y,z],[X,Y,Z],.01,leaf,4);
  const hue=i%3?([0xffedd4,0xee6471,0xffc247,0xe38dbd][s-1]):cream;
  for(let k=0;k<5;k++){
   const tip=(k+.25)*T/5,tip2=(k+1.12)*T/5;
   tri(g,[X,Y,Z],[X+rr*cos(tip),Y+.23*rr,Z+rr*sin(tip)],[X+rr*cos(tip2),Y+.46*rr,Z+rr*sin(tip2)],brass,hue,hue)
  }
 }
}
function sortingDock(o){
 const {part,cells,s}=o,r=random(7611),g=part('分拣驿台的杉木长板与燕尾榫'),ao=part('托架和信篮下的光影',null,true);
 for(let z=-3;z<=3;z++)for(let x=-3;x<=3;x++)cells.push([x,0,z]);
 // Cross-braced piers extend into the creek. The same ash boards run
 // from the luggage cages to the letter racks, underneath the entire game.
 for(let x of [-5.31,-2.83,.08,2.78,5.27]){
  g.box(x,-.355,.95,.275,.378,10.718,wood);
  for(let z of [-3.77,.51,5.66]){
   g.box(x,-1.55,z,.32,2.73,.34,bark);
   g.box(x,-1.75,z,.435,.235,.437,seam);
   g.box(x,-.63,z,.496,.116,.511,coal);
   for(let q of [-1,1])rail(g,[x,-1.691,z],[x,-.417,z+1.36*q],.119,oak,5)
  }
 }
 for(let z of [-4.04,.69,5.84])g.box(0,-.507,z,11.88,.34,.314,bark);
 g.box(0,-.21,1.01,11.74,.227,10.53,0x4d3730);
 // Non-repeating board lengths and joints. Every landing centre remains
 // on solid wood, even when two game columns would straddle a scarf joint.
 const rows=[-4.274,-3.648,-2.793,-2.243,-1.491,-.751,-.263,.623,1.455,2.293,2.794,3.533,4.083,4.748,5.392,6.232];
 for(let j=1;j<rows.length;j++){
  const front=rows[j]-.007,back=rows[j-1]+.007,width=front-back;
  const joints=[-5.93,[-3.64,-2.49,-1.69,-3.37,-.46][j%5], [2.37,3.39,1.41,.45,3.65][j%5],5.93];
  for(let i=1;i<joints.length;i++){
   const a=joints[i-1]+.008,b=joints[i]-.008;
   const wood0=mix(0xaf7756,0xe8bb83,r()*.53+.29),c=tint(wood0,j<2||j>12 ? .899:.993);
   const span=b-a;
   const paint=(x,z)=>{
    const cool=clip((abs(x)-2.251)*.127+max(0,-3.07-z)*.21+max(0,z-3.18)*.152);
    const warm=.965+.031*sin(1.4*x-.77*z)+.043*cos(.71*z+1.33);
    return mix(tint(c,warm),0x664946,cool)
   };
   g.patch(8,4,(u,v,k,m)=>{
    const x=a+u*span,z=back+width*v;
    return [x,0,z,tint(paint(x,z),[1.044,.979,1.018,.983,.972][m])]
   });
   quad(g,[a,0,front],[b,0,front],[b,-.165,front],[a,-.165,front],tint(c,.72),tint(c,.67),bark,bark);
   for(let x of [a,b])g.panel([x,0,back],[x,0,front],[x,-.16,front],[x,-.16,back],wood,bark);
   for(let k=0;k<6;k++){
    const z=back+(.108+.784*r())*width,x=a+.034+span*.864*r(),l=min(b-.038-x,.32+1.58*r());
    if(l<=.12)continue;
    const C=paint(x,z),b0=tint(C,k%2 ? .883:1.093),d=.022*r()+.004;
    tri(g,[x,.0015,z],[x+l*.56,.0015,z-d],[x+l,.0015,z-.008],C,b0,C);
   }
   if(j%2===i%2){
    const x=a+.458+max(.12,span-1.22)*r(),z=back+width*(.324+r()*.366);
    for(let k=0;k<3;k++)g.ring(x+k*.012,.002,z,.065+k*.069,.012,tint(paint(x,z),.82+k*.048),13,.283)
   }
  }
  for(let x of [-5.25,-3.696,3.696,5.25]){
   const z=.5*(front+back);
   g.ball(x,.002,z,.043,.014,.043,0x805036,7,3);
   rail(g,[x-.026,.015,z],[x+.017,.015,z+.011],.005,0xd8ac6f,4)
  }
 }
 // Dark green leather writing mats, pigeonholes and neatly tied mail,
 // outside the last column. The far end is open for the trolley.
 for(let q of [-1,1]){
  const x=q*4.61;
  for(let j=0;j<3;j++){
   const z=-2.64+2.45*j;
   g.box(x,.034,z,1.16,.062,2.22,seam);
   g.box(x,.075,z,1.073,.024,2.127,0x427667);
   for(let w of [-1,1])g.box(x+w*.508,.09,z,.018,.01,2.09,brass);
   for(let k=0;k<3;k++){
    const X=x+.139*(r()-.5),Z=z-.69+k*.665;
    shadow(ao,X+.07,.097,Z+.046,.601,.435);
    if(j===1||k===1){
     for(let l=0;l<1+((k+j+s)%3);l++)letter(g,X+.092*(r()-.5),.101+l*.072,Z+.09*(r()-.5),.655,l%2?0xe3e1ac:paper,.664*(r()-.5))
    }else parcel(g,X,.101,Z,.683,.25*(r()-.5),k%2?0xd7974a:0xb6743d)
   }
  }
  for(let j=0;j<11;j++){
   const z=-3.54+j*.827,x=q*5.61;
   g.box(x,.353,z,.594,.738,.088,wood);
   if(j%3===1)bunch(g,x,.58,z,.41,r,s);
  }
  g.box(q*5.88,.311,.611,.136,.794,8.554,bark);
  g.box(q*5.854,.741,.611,.209,.113,8.626,sill);
  const X=q*3.799,Z=5.411;
  shadow(ao,X+.137,.006,Z+.168,1.06,.785,.51);
  g.turned(X,0,Z,[[.289,0,bark],[.371,.056,0x954832],[.451,.512,0xce6341],[.503,.52,clay],[.506,.642,0xe88049],[.441,.651,0xf3a760],[.379,.561,bark],[.003,.56,wood]],11);
  bunch(g,X,.524,Z,.513,r,s);
  for(let j=0;j<3;j++)letter(g,q*(2.635+.036*j),.008+.083*j,5.63+.078*j,.86,cream,q*(-.42+.079*j))
 }
 // The irregular end of the dock dissolves into a low flowering hedge.
 for(let i=-7;i<=7;i++){
  const x=i*.637,z=6.602+.179*cos(i*1.42);
  crown(g,x,.203,z,.741,.57,.613,0x154846,0x6da04e,i*.767,6);
  if(!(i%2))bunch(g,x,.588,z-.073,.265+r()*.154,r,s)
 }
 return ao
}

function sign(g,x,y,z,k=1,hanging=false){
 // Winged envelope, cut in relief. The small wings echo the flying seal.
 g.box(x,y,z,k*1.011,k*.635,k*.109,0xa25a23);
 if(!hanging)g.box(x,y,z+.059*k,.947*k,.554*k,.083*k,cream);
 for(let q of [-1,1]){
  if(!hanging)rail(g,[x+q*.447*k,y+.228*k,z+.128*k],[x,y-.084*k,z+.128*k],.033*k,0xbc6036);
  for(let j=0;j<3;j++){
   const X=x+q*.488*k,Y=y+(.073-.122*j)*k,d=k*(.439-.086*j);
   quad(g,[X,Y,z],[X+q*d,Y+.121*k,z],[X+q*(d+.09*k),Y+.275*k,z],[X,Y+.116*k,z],
    0xe69626,brass,0xffec9e,0xffcc49)
  }
 }
 if(!hanging)g.ball(x,y-.026*k,z+.129*k,.093*k,.092*k,.035*k,red,11,6)
}
function lamp(g,L,a,x,y,z,r,on){
 const dark=0x375052;
 g.turned(x,y,z,[[r*.71,-r*1.12,dark],[r*.94,-r*.843,bronze],[r*.784,r*.84,teal],[r*1.24,r*.849,coal],[r*.68,r*1.239,teal],[r*.057,r*1.433,seam]],8);
 L.turned(x,y,z,[[r*.832,-r*.864,brass],[r*.972,-r*.419,on?light:0xceaa56],[r*.918,r*.77,on?glow:0xe8dd95]],8);
 for(let i=0;i<4;i++){
  const u=.684*r*cos(i*PI/2+PI*.25),v=.684*r*sin(i*PI/2+PI*.25);
  rail(g,[x+u,y-.949*r,z+v],[x+u,y+.84*r,z+v],r*.069,seam)
 }
 if(on)a.fade(x+.137,y*.005+.004,z,3.78*r,2.71*r,0xffb631,.51,12)
}
function postHouse(o,ao){
 const {part,s}=o,r=random(29);
 const g=part('翠檐邮局和阁楼收件窗'),L=part('老邮局的橙黄窗灯',null,false,true);
 const H=s>=3?glow:0xffde94,M=s>=3?0xff9a35:0x819180,B=s>=3?0xf67328:0x407482;
 const X=-.675,Z=-7.14,R=2.674;
 // Stone footings above the cut, deep projecting sill and stair.
 g.box(X,-.274,-9.034,6.25,.956,4.95,0x755345);
 g.box(X,1.744,-9.094,5.4,3.128,3.894,0xffe5ac);
 g.box(X,.181,-6.653,6.02,.247,1.227,oak);
 for(let i=0;i<23;i++)g.box(X+(i-11)*.257,.316,-6.704,.241,.072,1.159,tint(sill,.793+.207*r()));
 g.box(X,.223,-6.084,6.16,.104,.086,wood);
 for(let i=0;i<7;i++){
  const x=X+(i-3)*.865;
  g.box(x,.78,Z,.827,.817,.081,0xb75b36);
  g.box(x,.728,Z+.068,.849,.092,.074,0x7d3429);
  for(let j=0;j<5;j++)g.box(x-.344+.172*j,.918,Z+.058,.148,.291,.043,tint(sill,.75+.17*r()))
 }
 for(let q of [-1,1])for(let j=0;j<3;j++){
  g.box(X+q*R,1.822,-7.28-j*1.812,.17,3.21,.169,wood);
  g.box(X+q*(R+.02),2.909,-9.141,.122,.235,4.136,bark);
  g.box(X+q*(R+.017),.915,-9.142,.143,.091,4.259,oak);
  if(j>1)continue;
  const vz=Z-.958-j*1.837;
  for(let i=0;i<3;i++){
   L.box(X+q*(R+.05),1.916,vz-.465+i*.459,.023,1.202,.415,i%2?M:H);
   g.box(X+q*(R+.067),1.907,vz-.711+i*.464,.092,1.312,.046,wood)
  }
  g.box(X+q*(R+.117),1.96,vz,.061,.051,1.43,wood)
 }
 for(let i=-1;i<=1;i++){
  const u=X+i*1.702;
  g.box(u,1.772,Z+.076,1.589,1.662,.139,bark);
  const lower=i>0 ? .501:1.102;
  for(let j=0;j<4;j++){
   const d=u+(j-1.5)*.341;
   L.panel([d-.153,2.457,Z+.157],[d+.153,2.457,Z+.157],[d+.153,lower,Z+.157],[d-.153,lower,Z+.157],
    j%2===0?M:B,H);
   g.box(d+.174,(2.44+lower)/2,Z+.184,.041,2.47-lower,.072,0x7b4936);
   g.box(d-.129,(2.43+lower)*.5,Z+.189,.029,2.44-lower,.057,sill)
  }
  g.box(u,2.072,Z+.196,1.418,.061,.113,bark);
  g.box(u,2.119,Z+.203,1.418,.022,.134,0xf1b35d);
  if(i!==1){
   g.box(u,1.098,Z+.325,1.751,.122,.694,bark);
   g.box(u,1.183,Z+.332,1.812,.067,.736,sill);
   for(let j=0;j<=(i<0?1:s);j++){
    const a=i<0?-.39:.283;
    letter(g,u+a+.142*r(),1.243+.052*j,Z+.379,.476,j%2?cream:paper,.2-r()*.48)
   }
   if(i<0)bunch(g,u+.382,1.233,Z+.389,.292,r,s);
   else {
    g.turned(u-.46,1.219,Z+.46,[[.182,0,teal],[.18,.155,red],[.131,.179,clay],[.005,.181,bark]],9);
    for(let j=0;j<7;j++){
     const a=T*j/7;
     rail(g,[u-.46,1.369,Z+.46],[u-.46+.105*cos(a),1.637+.113*r(),Z+.46+.109*sin(a)],.019,j%2?cream:brass,4)
    }
   }
  }else{
   g.box(u,1.265,Z+.212,1.369,.126,.074,wood);
   g.box(u,.804,Z+.19,1.384,.736,.136,teal);
   g.box(u,.774,Z+.261,1.086,.421,.059,seam);
   g.box(u,.785,Z+.298,.986,.349,.062,0x418679);
   g.ball(u+.502,1.338,Z+.299,.073,.073,.08,brass,8,5);
   g.box(u,.325,Z+.76,1.43,.024,.574,teal)
  }
 }
 // Warm timber truss. Scalloped fabric awning stays well behind the train.
 for(let j=0;j<4;j++){
  const x=X+(j-1.5)*1.709;
  g.box(x,1.676,Z+.28,.124,2.776,.146,wood);
  g.box(x-.034,1.694,Z+.358,.038,2.745,.039,sill);
  g.box(x,.524,Z+.293,.225,.399,.236,bark)
 }
 for(let j=0;j<19;j++){
  const a=X-2.76+.29*j,b=a+.295,c=j%2?0xf5e4b2:0x32917e;
  g.panel([a,2.993,Z+.024],[b,2.993,Z+.024],[b,2.636,Z+.924],[a,2.636,Z+.924],tint(c,.807),c);
  const v=Z+.928;
  g.panel([a,2.636,v],[b,2.636,v],[b,2.489,v],[a,2.489,v],c,tint(c,.892));
  tri(g,[a,2.491,v],[b,2.491,v],[(a+b)*.5,2.412,v],tint(c,.94),c,tint(c,.71))
 }
 for(let i of [-1,1]){
  const u=X+i*2.68,v=Z+.668;
  rail(g,[u,2.811,v-.51],[u,2.727,v],.043,coal);
  rail(g,[u,2.718,v],[u,2.227,v],.024,coal);
  lamp(g,L,ao,u,2.031,v,.172,s>=3)
 }
 for(let z of [Z,-11.08]){
  tri(g,[X-R,3.162,z],[X,5.717,z],[X+R,3.162,z],0xd39558,cream,0xffdf98);
  g.box(X,3.177,z,5.714,.236,.251,bark);
  g.box(X,3.27,z+.096,5.754,.056,.125,sill)
 }
 // Pitched copper roof, cinched by individually standing seams.
 for(let signum of [-1,1]){
  const end=X+signum*3.152,cap=5.991;
  for(let j=0;j<18;j++){
   const a=-11.636+j*.284,b=a+.288;
   const col=mix(0x195766,0x418c7c,.18+.57*r());
   quad(g,[X,cap,a],[X,cap,b],[end,3.053,b],[end,3.053,a],tint(col,1.21),tint(col,1.06),tint(col,.85),col);
   rail(g,[X,cap+.014,b],[end,3.077,b],.045,signum<0?0x508b7f:seam,5);
  }
  rail(g,[end,3.093,-11.71],[end,3.093,-6.434],.104,seam,8);
  for(let z of [-11.687,-6.476]){
   rail(g,[X,6.002,z],[end,3.058,z],.128,wood,5);
   rail(g,[X,6.011,z+.07],[end,3.076,z+.069],.058,sill,5)
  }
  rail(g,[X,5.511,Z+.156],[X+signum*2.417,3.217,Z+.156],.061,bark);
  rail(g,[X+signum*.894,4.659,Z+.11],[X+signum*.894,3.273,Z+.11],.091,wood);
  g.box(X+signum*1.457,3.454,Z+.121,.402,.421,.143,teal);
  g.box(X+signum*1.457,3.48,Z+.194,.284,.291,.086,M)
 }
 g.turned(X,0,-6.472,[[.087,5.917,clay],[.147,6.02,sill],[.041,6.16,brass]],8);
 rail(g,[X,5.992,-11.683],[X,5.992,-6.36],.122,seam,9);
 // Round arched aperture and the winged letter above the arcade.
 g.box(X,3.942,Z+.171,1.636,1.075,.201,teal);
 g.ball(X,4.473,Z+.167,.815,.715,.112,teal,18,7);
 g.ball(X,4.509,Z+.216,.56,.54,.095,s>2?0xe88624:0x255659,16,7);
 for(let i=0;i<13;i++){
  const point=t=>[X+cos(t*PI)*.733,4.483+.639*sin(t*PI),Z+.27];
  rail(g,point(i/13),point((i+1)/13),.055,sill,6)
 }
 g.box(X,3.435,Z+.373,1.829,.106,.627,oak);
 g.box(X,3.492,Z+.407,1.864,.064,.64,sill);
 // Project the hanging brass sign beyond the eaves. The seals are
 // still legible looking steeply down onto the roof from a phone.
 for(let side of [-1,1]){
  const x=X+.431*side;
  rail(g,[x,4.959,Z+.24],[x,4.959,-5.911],.047,bronze);
  rail(g,[x,4.594,Z+.299],[x,4.959,-6.18],.038,wood);
  rail(g,[x,4.959,-5.982],[x,4.459,-5.982],.024,bark)
 }
 sign(L,X,4.192,-6.021,1.228,true);
 // Hand-painted gold lip on top of the sign and two pieces of raised
 // enamel bend towards the viewer, carrying the letter into the dolly.
 L.box(X,4.595,-5.962,1.253,.058,.172,brass);
 quad(L,[X-.548,4.588,-5.923],[X+.548,4.588,-5.923],[X+.548,3.882,-5.623],[X-.548,3.882,-5.623],cream,paper,0xffdb8a,cream);
 for(let s of [-1,1])rail(L,[X+s*.517,4.558,-5.891],[X,4.177,-5.701],.038,bronze);
 L.ball(X,4.177,-5.676,.102,.094,.071,red,10,5);
 for(let q of [-1,1])bunch(g,X+q*.694,3.542,Z+.333,.139,r,s);
 // Stone flue with a windward ceramic cap.
 const ch=X-1.518;
 g.box(ch,4.946,-9.939,.613,2.65,.692,0xa54a37);
 for(let k=0;k<8;k++)g.box(ch,4.719+.2*k,-9.939,.638,.054,.716,0xe09760);
 g.box(ch,6.24,-9.939,.837,.179,.864,0xf0ab6f);
 g.box(ch,6.359,-9.939,.596,.097,.624,ink);
 for(let j=0;j<3;j++){
  const puff=part('壁炉的炊烟 '+j,(n,t)=>{
   const a=(t*.238+j/3)%1,h=.42+1.62*a;
   n.setPosition(ch+.125+.74*a+.17*sin(3*a),6.361+1.852*a,-9.939-.403*a);
   const k=h*min(1,a*8,3.34*(1-a));n.setScale(k,k,k)
  },true);
  puff.ball(0,0,0,.338,.356,.289,tint(0xfff4d9,1,.31),9,5)
 }
 // A side sorting bay with sloping zinc roof and a bank of mail slots.
 const Y=X+3.742;
 g.box(Y,1.182,-8.718,2.237,2.629,3.161,0x996742);
 g.panel([Y-1.249,3.002,-10.61],[Y+1.259,2.317,-10.61],[Y+1.259,2.317,-6.799],[Y-1.249,3.002,-6.799],0x4e7770,teal);
 rail(g,[Y-1.259,3.002,-6.791],[Y+1.259,2.317,-6.791],.087,bark);
 g.box(Y,1.488,Z+.022,1.774,1.527,.136,bark);
 for(let j=0;j<3;j++)for(let k=0;k<4;k++){
  const x=Y+.427*(k-1.5),y=1.079+.43*j;
  g.box(x,y,Z+.102,.361,.296,.142,0x4d3734);
  if((j+k+s)%3)letter(g,x,y-.149,Z+.18,.321,cream,.146*r());
  g.box(x,y-.179,Z+.127,.361,.077,.258,sill)
 }
 for(let k=0;k<4;k++)parcel(g,Y+.37*(k-1.7),.328+.261*(k%2),-6.664,.487,.237*k,k%2?sill:0xc06335);
}

const TRACK=-5.194;
function bridge(o,ao){
 const {s,part}=o,g=part('邮路窄轨与石砌隧口'),r=random(327164),L=part('夜班信号灯',null,false,true);
 for(const u of [-1,1]){
  g.box(0,-.393,TRACK+u*.561,26.2,.62,.228,0x704037);
  g.box(0,.033,TRACK+u*.413,26.2,.128,.085,0x4b4241);
  g.box(0,.118,TRACK+u*.413,26.21,.043,.104,0xb1a384);
 }
 for(let j=-29;j<=29;j++){
  const x=.45*j,c=mix(0x764335,0xb17242,r());
  g.box(x,-.069,TRACK,.257,.134,1.42,c);
  for(let sign of [-1,1])g.box(x,.012,TRACK+.528*sign,.11,.041,.089,0x504841)
 }
 for(let i=-5;i<=5;i++){
  const x=i*2.34;
  g.box(x,-1.492,TRACK,.451,2.641,1.652,bark);
  g.box(x,-.761,TRACK,.703,.237,1.814,oak);
  g.box(x,-1.996,TRACK,.844,.486,1.852,0x427369);
  if(i===5)continue;
  for(let sign of [-1,1])rail(g,[x,-1.89,TRACK+sign*.617],[x+2.34,-.589,TRACK+sign*.617],.099,wood)
 }
 // Both tunnel mouths are open portals, with deep set masonry and moss.
 for(let side of [-1,1]){
  const X=side*9.31;
  for(let u of [-1,1]){
   g.box(X+side*1.46,.778,TRACK+u*1.43,3.21,2.492,.729,0x555e59);
   for(let j=0;j<5;j++)g.box(X-side*.279,.194+.358*j,TRACK+u*1.388,.404,.331,.61,j%2?0xa89978:0x878369)
  }
  g.box(X+side*1.42,3.419,TRACK,3.298,1.168,4.818,0x45635c);
  g.box(X+side*3.012,1.447,TRACK,.078,3.953,3.96,0x192e32);
  const P=(a,z,x)=>[X+side*x,1.654+sin(a)*z,TRACK+cos(a)*z];
  for(let i=0;i<15;i++){
   const a=i*PI/15,b=a+.196;
   const c=i%3===1?0x739179:0xa7a784;
   g.panel(P(a,1.084,-.412),P(a,1.624,-.443),P(b,1.624,-.443),P(b,1.084,-.412),0x656859,c);
   g.panel(P(a,1.084,-.412),P(a,1.084,2.91),P(b,1.084,2.91),P(b,1.084,-.412),0x4d544b,0x1a3234)
  }
  for(let i=0;i<11;i++){
   const x=X+side*r()*1.74,z=TRACK+3*r()-1.5;
   crown(g,x,3.9+r()*1.21,z,1.11,.89,1.21,0x20524c,i%2?0x98c759:0x528f43,i,6);
   if(i%3===1)fir(g,x,3.73,z,1.912+3*r(),0x39815c,i)
  }
  for(let k=0;k<4;k++){
   const x=side*(6.18+.744*k),z=-3.434+.55*r();
   crown(g,x,.348,z,.882,1.146,.89,0x29574c,0x7bad56,k,7);
   bunch(g,x,.874,z,.573,r,s)
  }
  const u=side*3.48,z=-4.192;
  g.box(u,1.095,z,.147,2.254,.152,0x4e4337);
  g.box(u,.217,z,.244,.448,.253,seam);
  g.box(u,1.731,z,.349,.712,.234,ink);
  g.box(u,2.16,z,.458,.118,.41,seam);
  shadow(ao,u+.101,.008,z,.408,.327);
  for(let j=0;j<2;j++){
   const y=1.603+.286*j;
   L.ball(u,y,z+.119,.114,.116,.059,(j===0)===(side===(s<3?-1:1))?j===0?0x66ffe0:0xff522c:0x33434e,8,5)
  }
  if(side===1){
   const flag=part('发车的红信旗',(n,t,state)=>{
    const hi=state.status==='won'?1:state.pulse||0;
    n.setPosition(u,2.289,z);n.setRotationFromEuler(0,9*cos(t*1.96),5+5*sin(t*3.061)+31*hi)
   });
   rail(flag,[0,-.104,0],[0,.914,0],.039,oak);
   flag.ball(0,.94,0,.089,.093,.084,brass,8,4);
   for(let i=0;i<7;i++){
    const p=(j,k)=>[-j*.131,.79-.118*sin(.54*j)-k*(.514-(j>4 ? .075*(j-4):0)),.16*sin(.743*j+.17*k)];
    flag.panel(p(i,0),p(i+1,0),p(i+1,1),p(i,1),i%3===0?0xde2724:0xff5440,clay);
    flag.panel(p(i,.112),p(i+1,.112),p(i+1,.183),p(i,.183),brass,cream)
   }
  }
 }
 // Brass pendants over the track in the last two chapters.
 if(s>=3){
  const p=cable(g,[-5.94,4.23,-6.082],[5.92,4.05,-6.181],.972,coal,.022,24);
  for(let x of [-5.94,5.92]){
   rail(g,[x,-1,-6.14],[x,4.458,-6.14],.103,wood);
   g.box(x,4.268,-6.14,.393,.123,.295,teal)
  }
  for(let j=1;j<12;j++){
   const [x,y,z]=p(j/12);
   rail(g,[x,y,z],[x,y-.148,z],.014,coal);
   g.box(x,y-.159,z,.087,.064,.082,bronze);
   L.ball(x,y-.269,z,.093,.099,.094,j%3?light:glow,8,5)
  }
 }
}
function trolley(o){
 const {part,s}=o;
 const cabin=0xc82c25,dash=0xf85029,K=0x29434a;
 let finishing=-1;
 const stop=[.247,-.717,.793,.003][s-1],from=[2.31,1.934,-2.11,-1.604][s-1];
 function position(t,state){
  if(state.status==='won'&&finishing<0)finishing=t;
  if(state.status!=='won')finishing=-1;
  const v=clip(t/2.37),pull=finishing<0?0:smooth((t-finishing)/1.89);
  return stop+(from-stop)*(1-v)**2+(s<3?-1:1)*11*pull
 }
 const wake=(n,t,state)=>n.setPosition(position(t,state),.352+.006*sin(15*t),TRACK);
 const g=part('山邮电车的车厢和行李架',wake),L=part('车厢玻璃与前照灯',wake,false,true);
 const ao=part('邮车投在枕木上的影子',(n,t,state)=>n.setPosition(position(t,state),.149,TRACK),true);
 ao.fade(.061,0,.045,1.89,.671,0x332523,.65,16);
 const length=s===2?3.38:2.844;
 g.box(0,.098,0,length,.183,1.044,K);
 g.box(0,.203,0,length+.089,.091,1.087,brass);
 g.box(0,.268,0,length-.091,.111,1.07,cabin);
 // Round red bonnet, twin brass headlamps and enamel cabin.
 const cab=-.485;
 g.box(cab,.545,0,1.748,.681,1.144,cabin);
 g.box(cab,.836,0,1.806,.104,1.173,dash);
 g.box(cab,.932,0,1.737,.091,1.13,cream);
 g.box(cab,1.16,0,1.676,.465,1.044,ink);
 for(let side of [-1,1]){
  g.box(cab,1.353,side*.562,1.746,.102,.097,red);
  for(let j=0;j<3;j++){
   const x=cab+.538*(j-1),z=side*.546;
   L.panel([x-.217,1.318,z],[x+.217,1.318,z],[x+.217,.972,z],[x-.217,.972,z],
    s<3?0xbfe7d7:0xffe581,s<3?0x41848b:0xff7142);
   g.box(x-.249,1.138,z,.063,.463,.083,red)
  }
  sign(g,cab,.561,side*.58,.481);
  g.box(cab+side*.864,1.162,0,.061,.423,1.123,red);
  for(let q of [-1,1])L.box(cab+side*.906,1.142,.244*q,.031,.319,.359,s>=3?0xffcb57:0x78bab5);
  const x=-1.37,z=.368*side;
  g.ball(x,.543,z,.092,.135,.136,brass,9,6);
  L.ball(x-.04,.559,z,.081,.108,.099,s===4?glow:cream,9,5)
 }
 g.box(cab,1.452,0,1.983,.156,1.337,K);
 g.box(cab,1.571,0,1.786,.107,1.146,teal);
 for(let k=-2;k<=2;k++)g.box(cab,1.636,k*.18,1.69,.046,.063,0x4d9485);
 sign(g,cab,1.661,.439,.4);
 g.box(cab,1.72,-.022,.661,.129,.347,0x244749);
 g.box(cab,1.803,-.022,.478,.063,.274,brass);
 letter(g,cab,1.834,-.022,.641,paper,-.043);
 // Canvas mailbags, rails and tied parcels on the flatbed.
 for(let side of [-1,1]){
  for(let x of [.438,length*.5-.042])g.box(x,.48,side*.488,.066,.501,.066,wood);
  g.box(.222+length*.25,.628,side*.489,length*.5-.365,.078,.087,sill)
 }
 if(s===1||s===4){
  for(let j=0;j<2;j++){
   const z=j*.41-.207;
   g.ball(.894,.609,z,.335,.372,.231,j?0xd6914a:0xffcf84,9,6);
   g.turned(.894,.874,z,[[.114,0,0xb07344],[.072,.149,wood],[.133,.194,sill],[.018,.226,cream]],8)
  }
 }else{
  for(let j=0;j<(s===2?3:2);j++)parcel(g,.887+(j%2)*.196,.312+.332*j,-.042,.589,-.23+.14*j,j%2?oak:sill)
 }
 // Each axle turns through the true travel distance, including the
 // departure movement. Its centre is above both flat rail heads.
 for(let x of [-.931,.91]){
  const wheel=part('滚动的两侧轮缘 '+x,(n,t,state)=>{
   const u=position(t,state);n.setPosition(u+x,.351,TRACK);
   n.setRotationFromEuler(0,0,-u/.212*180/PI)
  });
  for(let q of [-1,1]){
   const z=q*.447;
   wheel.ball(0,0,z,.218,.218,.11,coal,12,7);
   wheel.ball(0,0,z+q*.085,.159,.159,.065,clay,11,6);
   for(let j=0;j<5;j++){
    const a=T*j/5;
    rail(wheel,[0,0,z+q*.154],[.129*cos(a),.129*sin(a),z+q*.104],.017,brass)
   }
   wheel.ball(0,0,z+q*.142,.066,.066,.038,sill,7,4)
  }
 }
}

function wind(o){
 const {s,part}=o,r=random(473751);
 if(s===1){
  const mist=part('清晨溪水上的薄雾',(n,t)=>n.setPosition(1.8*sin(.072*t),.11*sin(.42*t),0),true);
  for(let i=0;i<16;i++){
   const z=-10-r()*6.82,x=(r()-.5)*32;
   mist.ball(x,1.92+r()*3.01,z,2.67+2.832*r(),.36+.53*r(),.921+1.472*r(),tint(0xf5eee5,1,.119),10,5)
  }
 }
 if(s===2||s===3){
  // The pair circles above the track, never across the active surface.
  const angle=(t,i)=>i*.44+t*.612;
  for(let j=0;j<(s===2?2:1);j++){
   const place=(n,t,flap=0)=>{
    const a=angle(t,j);
    n.setPosition(5.057*sin(a),3.713+.36*sin(2*a)+.419*j,-5.284-.459*cos(a));
    n.setRotationFromEuler(flap,cos(a)<0?180:0,9*cos(2*a))
   };
   const bird=part('送达信件的白鸽 '+j,(n,t)=>place(n,t));
   bird.ball(0,.034,0,.219,.094,.106,paper,10,6);
   bird.ball(.145,.123,0,.094,.096,.087,paper,9,5);
   bird.ball(.189,.143,.069,.021,.023,.018,ink,7,4);
   bird.tube([.202,.115,0],[.304,.094,0],.041,.005,brass,6);
   tri(bird,[-.055,0,0],[-.356,.103,.111],[-.338,.092,-.107],cream,paper,0xb6cce4);
   for(let q of [-1,1]){
    const wing=part('扑动的白羽 '+j+' '+q,(n,t)=>place(n,t,q*(23+42*sin(t*12.671+3*j))));
    quad(wing,[.146,.067,0],[-.123,.039,0],[-.201,.119,q*.253],[.048,.164,q*.251],0xcad4ec,0x94b5c5,cream,paper);
    for(let i=0;i<4;i++)tri(wing,[.079-.065*i,.151,q*.227],[.014-.065*i,.151,q*.214],[-.094-i*.064,.142,q*(.33+.116*cos(.52*i))],paper,paper,0xd3def5)
   }
  }
 }
 if(s===4){
  for(let k=0;k<3;k++){
   const m=part('晚班车后的流萤 '+k,(n,t)=>{
    n.setPosition(.177*cos(.53*t+k),.251*sin(.82*t+2.15*k),.266*cos(.67*t+k));
   },false,true);
   for(let i=0;i<18;i++){
    const x=(r()-.5)*14,z=abs(x)>4.78?-6+9.021*r():-5.06-r()*2.71,w=.018+.024*r();
    m.ball(x,.591+3.128*r(),z,w,w*1.12,w,i%2?0xffde7d:0xfafcad,5,3)
   }
  }
 }
 // The old courier's narrow windows and the cart are deliberately the
 // only moving focus near the upper edge. Breezes stay beyond the deck.
 const stream=part('山口的风里飘下的叶片',(n,t,state)=>{
  const dt=(.119*t)%1,k=clip(min(dt,1-dt)*8);
  n.setPosition(.37*sin(1.16*t),3-3.26*dt,.157*cos(1.77*t));n.setScale(1,k,1);n.active=k>.083;
 });
 for(let i=0;i<27;i++){
  const x=(r()-.5)*15,z=abs(x)>4.643?1.435-r()*8.42:-4.677-r()*4.059,y=r()*2.23;
  tri(stream,[x-.061,y,z],[x+.122,y+.043,z+.049],[x+.026,y+.048,z+.08],
   0x86a535,s<3?0xffe474:0xff9444,leaf)
 }
}
W.locations.postwood=function(stage){
 const o=context(stage);
 hills(o);undercroft(o);
 const ao=sortingDock(o);
 postHouse(o,ao);bridge(o,ao);trolley(o);wind(o);
 return o.finish()
};
})(window.WindSpace);
