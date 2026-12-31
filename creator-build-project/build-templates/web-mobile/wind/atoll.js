/* Sand from the same rising bank runs through the clear water, around the
 * root of the palms and under all 49 feet. No image, platform or tile rim. */
(function(W){
'use strict';
const {clip,smooth,tint,mix,random,Shape}=W;
const {sin,cos,abs,PI,hypot,exp,floor,max,min,sqrt,pow}=Math,T=2*PI;
const {line,arc,tri,drop,halo,space}=W.riverside,{shortLens,cumulus}=W.upcountry;
const sun=0xffefbe,chalk=0xfff6d9,twine=0xd8a052,cedar=0xa55731,rust=0xdd6639,teal=0x167073,leaf=0x309e65,green=0x90c75c;
const wet=-.063;
const lightSky=[0x0072be,0x0466c1,0x1162b3,0x0983be,0x508dca];
const mist=[0xa9e9f6,0xbaedfb,0xbbecf2,0xffefcd,0xffd1aa];
const ease=(a,b,t)=>smooth((t-a)/(b-a));
function unite(a,b,k){
 const h=max(k-abs(a-b),0);
 return min(a,b)-h*h*(.25/k)
}
// A bent spit at the north end shelters a shallow pool along the reef.
// No reference to the columns, rows or level index enters this function.
function shore(x,z){
 const peak=exp(-.341*(z+4.95)**2);
 const bend=x+.198*sin(.848*z)+.666*peak-.203*exp(-.522*(z-3.82)**2);
 const u=hypot(bend*1.032,(z+.267)*.969)-4.619;
 const v=hypot(.891*(x+1.121),.78*(z+5.923))-1.894;
 const tip=hypot(x-.469,.708*(z-3.256))-1.034;
 const d=unite(unite(u,v,1.27),tip,.89);
 const drag=.086*sin(x*2.515+z*1.59)+.047*cos(z*4.726-x*3.231)+.026*sin(x*6.344+z*7.758);
 return d+drag
}
function bed(x,z){
 const d=shore(x,z);
 const relief=.056*sin(.941*x+z*.821)+.036*cos(x*.761-2.17*z)+.027*sin(x*5.21+z*1.079);
 const coast=ease(-.094,.224,d);
 const deep=clip((d-.179)/3.315);
 const step=.082*coast+max(0,d-.131)*.321+.476*deep+.841*deep*deep;
 const dunes=ease(-4.078,-5.612,z)*ease(.01,-.88,d);
 const peak=.34*exp(-.383*(x+1.768)**2-.792*(z+6.019)**2);
 // Receding ripples leave a small outlet through the low end of the
 // tongue of sand. The turtle can wade out inside the short-phone crop.
 const creek=.433*exp(-3.102*(x-1.639)**2-1.47*(z-5.083)**2)*ease(3.994,4.913,z);
 const bar=.098*exp(-4.81*(x+2.114)**2-10.66*(z-3.87)**2);
 return min(0,bar-step)-creek+relief*ease(-.062,1.482,d)+dunes*(.18+peak+relief)
}
function shoal(o){
 const g=o.hand,r=random(31681);
 g.name='浅潮 · 细沙与水下的起伏';g.cove='bed';
 const stretch=(a,b,h)=>{let k=2*a-1;return k*b+(h-b)*k**9};
 g.patch(182,216,(u,v)=>{
  const x=stretch(u,7.239,72),z=stretch(v,9.81,72)-1.427,y=bed(x,z);
  const q=.5+.24*sin(.92*x+2.012*z)+.17*cos(2.725*x-.216*z)+.116*sin(z*5.45+.898*x);
  const bay=clip((wet-y)*1.877);
  const lee=ease(-3.937,-6.471,z)*ease(.05,.38,y);
  const shallow=mix(0xf6cf91,0xfff1cb,clip(.45+.529*q-.136*bay));
  const mid=mix(0xb99463,0xf9c791,q);
  let col=mix(shallow,mid,lee*.673);
  const salt=ease(.081,.631,bay)*(.53+.24*sin(z*2.18+x*2.41)+.197*cos(x*2.338-z*3.41));
  col=mix(col,0x948e63,salt*.66);
  const h=.992+.032*(r()-.5)-.274*lee+.159*(bed(x+.076,z)-bed(x-.076,z));
  return [x,y,z,tint(col,h)]
 });
 const water=o.sea;water.name='两道涌浪与照见云的浅湾';water.cove='water';
 water.patch(172,196,(u,v)=>{
  const x=stretch(u,7.316,71.9),z=stretch(v,9.91,71.9)-1.427;
  return [x,wet,z,mix(0x43d8d0,0x0873ba,ease(.027,2.09,-bed(x,z)))]
 });
 // Pale shell grit gathers around the waterline. Sand under the pieces
 // stays quiet and clean at all five times of day.
 const sp=o.part('水洗过的碎贝和足迹');sp.cove='bed';
 for(let i=0;i<612;i++){
  let x=r()*11-5.5,z=r()*13.74-8.41,d=shore(x,z);
  if(d<-.648||d>.871)continue;
  const w=.016+.038*r()**2;
  sp.ball(x,bed(x,z),z,w,w*.601,w*.647,i%4===0?0xde9263:i%3?0xfff7dc:0xd9b580,5,3)
 }
}
function horizon(o){
 const sky=o.air,r=random(96218),shade=mist[o.k];
 sky.name='远方海峡'; 
 const cloud=o.part('早晨的积云',false,(n,t)=>n.setPosition(.41*sin(.073*t),0,0));
 const shine=mix(0xfffefa,0xffdeaf,o.k*.161);
 const cold=mix(0x6fa3cb,0xc68585,o.k*.124);
 // Banks rise independently. Several small flattened tails adjacent
 // to a high, sunlit cell leave windows of saturated blue between them.
 function puff(x,y,z,w,h,d,sun,deep,b){
   cloud.patch(w>1.96?25:17,h>1.04?13:9,(u,v)=>{
     const a=T*u,t=PI*(v-.5),up=sin(t),k=cos(t);
     const l=k*(1+.068*sin(6*a+1.524*b)*k+.063*cos(9*a+3*t+b)*k+.063*sin(6*t-3*a)*k);
     const xx=l*cos(a),zz=l*sin(a);
     const yy=up*(up<0?.48:1)+.079*k*sin(4*a+t);
     const n=clip(.47+.491*up-.279*xx+.117*zz+.093*sin(9*xx+5.01*up)*sin(5*zz+7.03*up));
     const c=mix(deep,sun,smooth(n*1.158));
     return [x+w*xx,y+h*yy,z+d*zz,mix(c,shade,.074+.482*clip(-up))]
   })
 }
 const bank=(x,y,z,w,h,i)=>{
  const across=[-.89,-.602,-.227,.192,.447,.645,.873];
  const ht=[.17,.36,.69,1,.72,.354,.187];
  const cs=cos(i),sn=sin(i);
  function l(dx,dy,dz,a,b,c,q,r){
   puff(x+dx*cs-dz*sn,y+dy,z+dx*sn+dz*cs,a,b,c,q,r,i)
  }
  l(0,.015,0,w*1.096,h*.157,w*.335,mix(cold,shine,.787),mix(cold,shade,.278));
  for(let j=0;j<7;j++){
    const f=ht[j]*(.797+r()*.311),a=w*(.119+.242*f);
    l(w*across[j],h*f*.285,-.32+1.052*r(),a,h*f*.771,a*.862,shine,mix(cold,shade,.221));
  }
  for(let j=0;j<9;j++){
    const f=.137+r()*.108;
    l(w*(r()*1.75-.86),.313*r()*h,w*.294+.027*j,.145*w,h*f,.147*w,mix(shine,shade,.114),mix(cold,shade,.61))
  }
 };
 for(const [a,y,d,w,h] of [[-.218,3.154,33.2,5.921,4.05],[.303,2.217,42.4,7.081,3.714],[-.826,.631,38,8.571,3.079],[.96,1.21,38,8.26,4.338],[-1.45,1.684,33,7.32,5.49],[1.47,.718,41,7.314,2.32]]){
  bank(d*sin(a),y,-d*cos(a),w,h,a)
 }
 for(let j=0;j<8;j++){
  const a=(j-4)*.391+.04*r(),x=sin(a)*34,z=-cos(a)*34;
  puff(x,3.71+r()*3.724,z,.414+1.298*r(),.251+.217*r(),1.14,mix(shine,shade,.411),mix(cold,shade,.842),j)
 }
 // Layered basalt rather than rotated copies of a hill. The terraces
 // become narrower toward the top and broken shore ledges reach the tide.
 const coast=o.part('岛外 · 岩冠与杉树'),dwelling=o.part('对岸的白色小屋');
 const strata=[[-.21,1.09,0x226587],[.076,1.043,0xc0c48e],[.14,.992,0x996a43],[.319,.839,0x766246],
  [.431,.816,0x505c50],[.485,.812,0x457851],[.579,.793,0x859d4b],[.632,.653,0x94b259],[.858,.456,0x408157],[1,.221,0x4d8067],[1.02,0,0x88ac61]];
 function cap(x,z,w,h,d,key,houses){
  let haze=clip(.016+.0071*abs(z));
  function side(u){
   let a=T*u;
   return 1+.123*sin(4*a-key)+.07*cos(7*a+.44*key)+.052*sin(15*a+1.371*key)
  }
  const point=(u,v,i,j)=>{
    let [y,r0,c]=strata[j],a=u*T,drift=.174*sin(3*a+.17*key)*r0+.157*cos(a);
    const radial=r0*side(u);
    const t=y>.481?1.+r0*(.157*sin(5*a+.78*key)+.109*cos(a-key*.17)):1;
    const v0=y<0?y:y*t+.051*sin(a*10+key)*r0;
    const s=clip(.722-.231*cos(a)-.131*sin(a)+.146*sin(a*19)+.094*sin(a*12.78+key)+.117*drift);
    return [x+w*(radial*cos(a)-.146*v0),-.077+h*v0,z+d*radial*sin(a),mix(tint(c,.381+s*.767),shade,haze)]
  };
  coast.patch(58,strata.length-1,point);
  for(let i=0;i<39;i++){
   let a=r(),l=r();
   const [X,Y,Z]=point(a,0,0,l<.342?7:8);
   let rad=(.054+.071*r())*w;
   let col=mix(0x2c6757,0x8ca654,.648*r());
   coast.ball(X,Y,Z,rad,rad*(.61+.615*r()),rad,(a,b,c,d)=>mix(tint(col,.747+.35*d),shade,haze),7,5)
  }
  if(houses)for(let i=0;i<houses;i++){
   const p=(i-(houses-1)*.5)*.595,x0=x+p,Y=h*(.513+.091*sin(i*2.435)),Z=z+.796*d-.026*p;
   const w=.42+.23*r(),h1=.261+.266*r();
   const c=mix(0xffffea,shade,.26),red=mix(0xac4430,shade,.213);
   dwelling.box(x0,Y,Z,w,h1+.259,.415,c);
   for(let s of [-1,1])dwelling.panel([x0-w*.61,Y+.133+h1*.5,Z+s*.258],[x0+w*.61,Y+.133+h1*.5,Z+s*.258],
    [x0+w*.61,Y+.336+h1*.5,Z],[x0-w*.61,Y+.336+h1*.5,Z],red,0xda8351);
   dwelling.box(x0-.073,Y,Z+.21,.099,.174,.016,0x3a656a)
  }
 }
 cap(-8.97,-24.1,4.161,2.674,2.84,68,3);
 cap(-6.071,-22.76,1.258,1.321,1.367,8,0);
 cap(-15.39,-22.3,5.243,3.987,3.2,486,0);
 cap(11.36,-31.7,4.591,3.437,3.169,721,2);
 cap(7.77,-28.92,2.437,1.007,2.04,824,0);
 cap(17.9,-11.84,5.637,3.68,4.74,376,1);
 cap(-18.82,-9.94,3.225,4.146,3.89,941,0);
 const far=o.part('海峡里的远帆',false,(n,t)=>n.setPosition(2.82+2.871*sin(.0571*t+.57*o.k),.019+.016*sin(1.529*t),-24.17));
 far.turned(0,0,0,[[0,-.121,cedar],[.785,.07,cedar,.146],[.853,.164,0xfff5cc,.18],[.826,.201,0xda6242,.139],[0,.163,sun]],18);
 line(far,[.045,.14,0],[.045,1.729,0],.022,cedar);
 for(const s of [-1,1])far.patch(11,15,(u,v)=>{
  const b=v*(s>0?1:.86);
  return [.051+s*(.032+.692*pow(1-v,1.272)*u),.26+1.42*b+.074*u*(1-v),sin(PI*u)*.193*(1-v),
   mix(s<0?0xf1dec3:0xffffff,s<0?0xff9662:0xd4e8e4,.55*sin(u*PI)+.17*v)]
 })
}
// Progress is read from the actual counters, including restored boards.
// It does not depend on the number of times the camera visited the island.
function task(s,key,base=0){
 const all=s.initialGoals?.[key];
 return all?clip(1-(s.goals?.[key]??all)/all):base
}
function shadow(g,x,z,w,d,a,c=0x4b5667){
 g.patch(25,4,(u,v,i,j)=>{
  const p=x+w*v*cos(u*T),q=z+d*v*sin(u*T);
  return [p,bed(p,q)+.011,q,tint(c,1,a*[1,.924,.672,.287,0][j])]
 })
}
function fan(o,x,z,h,lean,seed){
 const g=o.embers,r=random(seed),y=bed(x,z)-.037;
 const trunk=v=>[x+lean*(v+.26*sin(v*PI)),y+h*v,z+.274*sin(v*PI-.211)];
 const w=v=>h*(.0328-.015*v+.0174*exp(-14*v));
 const tint1=0x9a6039;
 for(let j=0;j<19;j++){
  const a=j/19,b=(j+1)/19;
  const [xx,yy,zz]=trunk(a),[X,Y,Z]=trunk(b);
  g.tube([xx,yy-.006,zz],[X,Y+.003,Z],w(a),w(b)*1.054,mix(tint1,0xf0c27a,.27+.53*a+.19*r()),10,1.159);
  g.tube([X,Y-.011,Z],[X,Y+.018,Z],w(b)*1.063,w(b)*1.037,mix(tint1,0xc28c4b,a),10,1.18)
 }
 const [a,b,c]=trunk(1);
 const crown=o.move('椰树 · 叶肋与海风 '+seed,(n,t)=>{
  n.setPosition(a,b,c);n.setRotationFromEuler(1.52*sin(.913*t+seed),3.11*cos(.843*t+seed),1.76*sin(.94*t+.93*seed))
 });
 const scale=h/3.81;
 for(let j=0;j<13;j++){
  const az=T*j*.382+.23*r(),cs=cos(az),sn=sin(az);
  const top=j>8,length=(top?1.05+1.011*r():1.72+.77*r())*scale;
  const rise=top?.953+.631*r():.48+.25*r();
  const end=top?.441+.511*r():.4*r()-.625;
  const wide=scale*(top?.223:.352)*(.842+.298*r());
  const ink=mix(0x16614c,0x42a85a,.34+.63*r());
  const yellow=mix(0x6aae44,0xe1e96e,top?.665:.38*r());
  const axis=(u,v)=>{
   const l=length*u;
   const s=.12*sin(u*PI)*scale+v*wide*pow(max(.0,sin(PI*u)),.672);
   const y=scale*(rise*(.97*u+.51*sin(PI*u))+u*u*(end-rise))-.378*abs(s);
   return [l*cs-s*sn,y,l*sn+s*cs]
  };
  // Continuous central blade with short clefts in each rim.
  crown.patch(32,6,(u,t,i,k)=>{
    let v=t*2-1;
    let cut=(i%4===3&&i>5&&i<31)?.421+.22*r():1;
    v*=1-(1-cut)*v*v*v*v;
    const [x,y,z]=axis(u,v);
    const col=mix(ink,yellow,clip(.107+.73*u+.33*top+.21*v-.108*abs(v)));
    return [x,y,z,tint(col,(.89+.17*(i%4)/3)*(v<0?.931:1.067))]
  });
  arc(crown,u=>{let [x,y,z]=axis(u,0);return [x,y+.009,z]},8,.011*scale,mix(yellow,0xe0dd7d,.44),4);
  if(j<8){
   const X=a+b*.547,Z=c+b*.334;
   o.ao.patch(14,4,(u,t)=>{
    let [x,y,z]=axis(u,t*2-1);
    x+=X+.547*y;z+=Z+.334*y;
    return [x,bed(x,z)+.018,z,tint(0x465066,1,.139*sin(PI*t)*sin(PI*u))]
   })
  }
 }
 for(let i=0;i<5;i++){
   let e=i*2.3;
   crown.ball(.15*scale*cos(e),-.076-.082*(i%2),.147*scale*sin(e),.118*scale,.161*scale,.123*scale,i%2?0xbd8638:0x86ab37)
 }
 arc(o.ao,u=>{
   let [X,Y,Z]=trunk(u);X+=.547*Y;Z+=.334*Y;
   return [X,bed(X,Z)+.011,Z]
 },8,.034,tint(0x505669,1,.17),5);
 shadow(o.ao,x,z,.587,.416,.38)
}
function pasture(o){
 const r=random(651),g=o.embers;
 fan(o,-1.31,-6.08,3.454,-.742,42);
 fan(o,-1.81,-6.48,2.439,-1.205,307);
 for(let j=0;j<16;j++){
  const a=T*r(),d=.471+r()*1.31;
  const x=-1.53+d*cos(a),z=-6.26+.696*d*sin(a),y=bed(x,z);
  if(y<.063)continue;
  const w=.223+.274*r();
  g.ball(x,y,z,w,.41*w,w*.729,mix(0x80745d,0xffedc2,r()),9,5);
  shadow(o.ao,x,z,w*1.54,w,.3);
  for(let k=0;k<7;k++){
    let angle=r()*T,l=.348+.498*r(),s=sin(angle),c=cos(angle);
    const col=mix(0x2b8051,0xdadd62,.421*r());
    g.patch(8,4,(u,v)=>{
     let b=(v-.5)*.35*sin(u*PI),d=l*u;
     return [x+c*d-s*b,y+l*(.67*sin(2.383*u)+.151*u-.122*abs(v-.5)),z+s*d+c*b,
       mix(col,0xc7e56d,.772*u+.138*v)]
    });
    if(j%3===1&&k%3===0)g.ball(x+.32*c,y+.274,z+.32*s,.073,.068,.076,k%2?0xffeedc:0xf38455,7,5)
  }
 }
}
function clothesline(o){
 const g=o.embers,z=-5.758;
 const point=(x,y)=>[x,y,z+.14*x];
 const post0=-.236,post1=1.21;
 for(const x of [post0,post1]){
   const h=x<0?2.471:.882,u=bed(x,z+.14*x);
   g.tube(point(x,min(u,.092)-.172),point(x,h),.068,.047,cedar,10);
   g.ball(...point(x,h),.053,.024,.052,twine);
   shadow(o.ao,x,z+.14*x,.166,.129,.384);
   for(let j=0;j<4;j++)line(g,point(x,h-.171+.032*j),point(x,h-.146+.032*j),.058,sun)
 }
 line(g,point(post0,2.293),point(post1,.631),.021,twine);
 line(g,point(-.349,.483),point(1.41,.468),.046,cedar);
 line(g,point(post0,2.364),[-1.292,.161,z-1.08],.014,twine);
 // The bolt remains tied at the mast. Catch air as the bells ring.
 const sail=o.part('晾起的帆布',false,(n,t,s)=>{
  let air=task(s,'chimes',o.k>1?1:.386);
  const wind=.381+1.11*air;
  n.setPosition(post0,.485,z+.14*post0);
  n.setScale(1,1,wind*(1+.062*sin(2.517*t)));
  n.setRotationFromEuler(0,-7.97,.476*sin(t*1.62))
 });
 sail.patch(27,28,(u,v,i,j)=>{
   const k=1.533-.031*sin(PI*u);
   const sway=.045*sin(5*PI*u-.85)+.023*sin(11*PI*u);
   const wave=.232*sin(PI*u)*sin(PI*(.185+.777*v));
   const h=1.71-1.513*pow(u,.927);
   const rib=(i%9===0)?.952:1,bias=.82+.123*sin(PI*u)+.124*v+.061*cos(T*u*3.031);
   const col=(v<.066||u<.034||v>.976||u>.971)?0xe7794f:j===4||j===5?0x318992:j===7?0x70bec3:0xfff6df;
   return [.049+k*u-.067,h*v+.082*u+.068*sin(PI*u)*(v-1),.02+wave+sway,tint(col,bias*rib)]
 });
 let flag=o.part('系在帆杆上的风向布',false,(n,t)=>{n.setPosition(...point(post0,2.296));n.setRotationFromEuler(0,16.17+7.124*sin(1.836*t),3.42*cos(2.768*t))});
 flag.patch(18,3,(u,v)=>[.677*u,.167*v*(1-u)-.058*u,.081*sin(6.833*u)*u,mix(rust,0xffcb73,.53*v)]);
 // Canoe with a hollow stem, rails, thwarts and a narrow outrigger.
 const hull=o.embers;
 const rail=(u,k,scale=1)=>{
  const x=.376+1.219*u;
  const p=[0,.082,.133,.304,.323,.317,.284,.236,.145,.119];
  const w=[0,.167,.226,.281,.288,.274,.246,.214,.138,0];
  const tint0=[0x542c23,0x76352a,0xb65133,0xe87542,0xffdd9f,0xfff4c2,0x824122,0x925328,0x673720,0x794126];
  return [x,.071+p[k]+.176*u*u+.044*u,z+.14*x+.077+scale*w[k]*max(0,1-u*u)**.854,tint(tint0[k],.943+.091*cos(5*u))]
 };
 for(let k of [-1,1]){
  hull.patch(46,9,(u,v,i,j)=>rail(u*2-1,j,k));
  arc(hull,u=>rail(u*2-1,4,k).slice(0,3),23,.018,sun)
 }
 for(let u of [-.54,.016,.545]){
  const a=rail(u,4,-1),b=rail(u,4,1);a[1]-=.045;b[1]-=.045;
  hull.tube(a,b,.05,.05,0xd09050);
  if(u!==.016)line(hull,a,[a[0],.217,b[2]+.529],.023,twine)
 }
 hull.tube([-.673,.182,z+.622],[1.584,.191,z+.901],.045,.071,0xc57a37,9);
 shadow(o.ao,.47,z+.152,1.46,.478,.517)
}
function hatchling(o){
 // Flippers have their own root pivots. Each stroke bends at the
 // shoulder, with the weight of the shell shifting on the opposite foot.
 const moving=o.part('沙滩上的小海龟',false),anim=o.sand.swimmer;
 const blade=[],g=moving;
 g.cove='bed';
 const q=o.sand;
 let when=0,last=-1,v=0,switchAt=-1,prev,originX=0,originZ=0;
 const scale=o.k===0?1:.923;
 const eyes=0x151c35;
 g.turned(0,0,0,[[0,.018,sun],[.2,.026,0xbd8941,.258],[.219,.078,0xf0cc73,.286],
   [.209,.117,0x7f913a,.284],[.169,.167,0x426543,.234],[.063,.205,0x335740,.091],[0,.205,0x345840]],27);
 // Broad scutes, placed slightly below the dome at their edges.
 for(let i=0;i<7;i++){
   const a=T*i/6,x=i===6?0:.128*cos(a),z=i===6?0:.173*sin(a);
   const b=i===6?.091:.073;
   g.patch(13,6,(u,f)=>{
    const xx=x+f*b*cos(u*T),zz=z+f*b*1.38*sin(u*T),d=hypot(xx/.219,zz/.286);
    const h=.212-.074*d*d-.055*d**5+.013*(1-f*f);
    return [xx,h,zz,mix(i===6?0x83a648:0x608243,0x234e3c,f*.764)]
   })
 }
 g.ball(0,.101,.283,.074,.067,.113,0x69aa57,12,7);
 g.ball(0,.113,.362,.098,.084,.108,0x8cc361,16,9);
 g.ball(0,.082,.392,.082,.055,.085,0xf2cc86,12,6);
 for(let i of [-1,1]){
  g.ball(.068*i,.134,.421,.023,.023,.023,eyes,9,6);
  g.ball(.071*i-.005,.153,.426,.008,.008,.008,0xfff9d9,6,4);
  for(let side of [1,-1]){
   const fl=o.part((side>0?'前':'后')+'鳍 '+i,false);
   fl.cove='bed';
   fl.patch(15,14,(u,f)=>{
    const len=side>0?.249:.149,x=i*f*len,w=.077*sin(PI*f)**.71;
    return [x,.039*(1-cos(PI*f))-.048*f+w*sin(T*u)*.362,
    cos(T*u)*w+.028*sin(f*4)-f*f*(side>0?.096:.033),mix(0x2d674e,0xa4c75e,clip(.218+.361*f+.36*sin(T*u)))]
   });
   blade.push([i,side,fl])
  }
 }
 const sh=o.part('小龟脚下',true);sh.noReflection=true;
 sh.fade(0,0,0,.31,.37,0x604331,.55,23);sh.fade(0,.003,.238,.13,.249,0x51402f,.466,16);
 const path=f=>[1.138*sin(2.391*f-1.198)+.559+.087*sin(f*7.56),.183+4.292*f];
 if(!o.k)for(let i=0;i<16;i++){
  const u=.011+.056*i,[x,z]=path(u);
  const h=o.part('沙里的浅小脚印 '+i,true);
  h.fade(0,.012,0,.125,.116,0x824f2b,.893,11);h.fade(.006,.015,.029,.091,.039,sun,.723,8);
  const k=i%2?-1:1;
  const angle=Math.atan2(2.71*cos(2.391*u-1.198)+.652*cos(7.56*u),4.292);
  h.animate=(n,t,state)=>{
   n.setPosition(x+.192*k*cos(angle),.003,z-.192*k*sin(angle));
   n.setRotationFromEuler(0,angle*180/PI-k*20,0);
   n.active=!state.initialGoals&&q.track>=u
  };
 }
 // The sky view is a self-contained encounter. On the first board
 // the same animal stays below row seven and heads for the surf with
 // the real turtle counter. No hidden timer advances a saved goal.
 function pose(t,s){
  const live=!!s.initialGoals,reduced=!!s.reduced;
  const phase=task(s,'type1',o.k?.92:.0);
  if(last<0||t<last){v=phase;last=t}
  v=reduced?phase:v+(phase-v)*(1-exp(-5*min(.116,t-last)));last=t;
  let x,z,d,flow;
  if(!live&&o.k===0){
    const f=reduced?.621:clip(.364+.092*t);
    [x,z]=path(f);
    let [X,Z]=path(f+.001);
    d=Math.atan2(X-x,Z-z);
    q.track=f-.043;flow=0;
    if(f===1){
     const u=max(0,t-6.913);
     const t1=1-exp(-.498*u);
     x+=.276*t1+.243*t1*t1+.217*sin(t1*PI)+.141*sin(u*.738)*t1;
     z+=.211*t1+.171*sin(u*.46)*t1;
     d+=sin(u*.591)*.455+1.14*t1;flow=t1
    }
    originX=x;originZ=z;
  }else{
    if(switchAt<0)switchAt=t;
    const k=live&&!o.k?clip(v):.843+.135*sin(.443*t);
    flow=ease(.192,.79,k);q.track=0;
    const m=sin(t*.934),u=sin(t*.427+o.k);
    x=1.483+.169*k+.057*u*flow;
    z=4.006+.665*k+.073*m*flow;
    d=.628+.114*m+.784*u*flow;
    if(live&&o.k===0&&prev===false){switchAt=t;v=phase}
    if(live&&o.k===0&&!reduced&&t-switchAt<.582){
     const a=smooth((t-switchAt)/.582);
     x=originX+(x-originX)*a;z=originZ+(z-originZ)*a
    }
  }
  const h=bed(x,z);
  const water=ease(.0,.224,wet-h);
  const step=t*(4.132+.71*flow);
  const r=scale*(live?.912:1.294);
  const h0=max(h-.018,wet-.114+.015*sin(t*2.1));
  const y=h0+.008*(1-water)*abs(sin(step));
  const swing=(.032+.058*water)*sin(step);
  Object.assign(anim,{x,z,a:water,d:d+swing,y,r,step,water,h});prev=live
 }
 moving.animate=(n,t,s)=>{
  pose(t,s);
  const {x,y,z,r,d,step}=anim;
  n.setPosition(x,y,z);n.setScale(r,r,r);n.setRotationFromEuler(-1.2*sin(step*.5),d*180/PI,2.44*cos(step))
 };
 sh.animate=(n,t,s)=>{
   const {x,z,h,r,d,water}=anim;
   n.setPosition(x,h+.014,z);n.setScale(r,r,r);n.setRotationFromEuler(0,d*180/PI,0);
   n.active=water<.271
 };
 for(let [i,k,fl] of blade)fl.animate=n=>{
   const {x,y,z,d,r,step,water}=anim;
   const u=r*.131*i,v=r*.155*k;
   n.setPosition(x+u*cos(d)+v*sin(d),y+.053*r,z+v*cos(d)-u*sin(d));
   const slip=(1-water)*k*i+water;
   n.setScale(r,r,r);
   n.setRotationFromEuler(2.15*i,d*180/PI+i*(-.14+(k>0?31:16)*sin(step+.46*k)*slip),
    i*((k>0?15:7)*cos(step+.327*k)*slip+.362))
 };
}
function reef(o){
 const rock=o.part('珊瑚边缘 · 礁台和小岩池'),r=random(5121);
 rock.cove='bed';
 const blocks=[[-3.284,.126,4.197,.258],[-3.645,.236,4.366,.44],[-2.974,.157,4.491,.261],[-3.54,.059,4.93,.37],
  [3.23,.148,-4.934,.382],[2.83,.101,-5.528,.216],[2.37,.059,-5.922,.125],[3.916,.049,-4.813,.227],
  [4.039,.087,2.78,.316],[-4.19,.016,-3.738,.257],[2.713,-.123,6.119,.168]];
 for(const [x,y,z,radius]of blocks){
   const base=bed(x,z);
   for(let j=0;j<11;j++){
    let a=T*r(),d=j===0?0:radius*(.512+r()*1.567);
    const xx=x+cos(a)*d,zz=z+sin(a)*d;
    const h=bed(xx,zz),w=j===0?radius:radius*(.136+.613*r());
    if(h>-.123)continue;
    const top=j===0?y:h+(y-h)*(.072+.739*r());
    const c=mix(0x4a5b60,0xba926c,.334+.381*r()),s=clip(.371+r()*.6);
    const K=T*r();
    rock.patch(13,7,(u,v)=>{
     const a=T*u,b=1+.074*cos(4*a+K)+.056*sin(7*a-K);
     const l=w*b*min(1.,1.67*sqrt(1-v));
     const tint0=.613+.267*sin(a+K)+.294*v;
     return [xx+l*cos(a)-.17*w*v,h-.111+(top-h+.111)*v+.082*l*cos(3*a),zz+l*.821*sin(a),
       tint(mix(c,0xeacfa0,.733*ease(.652,.961,v)),tint0)]
    });
    if(j>0&&j%3===0&&top<-.068){
      const x1=xx+.61*w,z1=zz+.33*w,c=j%2?0xee905e:0xdfbb76;
      for(let i=0;i<5;i++){
       let a=i*2.384,t=top+(.046+.074*r());
       rock.tube([x1,top-.072,z1],[x1+.13*cos(a),t,z1+.132*sin(a)],.045,.027,c,6);
       rock.ball(x1+.13*cos(a),t,z1+.132*sin(a),.031,.031,.03,sun,6,4)
      }
    }
   }
   // Split a little runner into three branches below the tideline.
   const bx=x+.514,bz=z+.328,by=bed(bx,bz);
   if(by<-.444)for(let i=0;i<13;i++){
    const a=i*2.414,L=.144+r()*.21;
    const p1=[bx+.117*cos(a),by+.62*L,bz+.137*sin(a)];
    const c=mix(0xdc7350,0xf4ad64,r()*.57);
    line(rock,[bx,by-.047,bz],p1,.031,c);
    for(let s of [-1,1]){
     let b=a+.791*s;
     const p2=[p1[0]+.071*cos(b),p1[1]+.34*L,p1[2]+.075*sin(b)];
     rock.tube(p1,p2,.022,.019,c,6);
     rock.ball(...p2,.021,.028,.021,sun,6,4)
    }
   }
 }
}
function minnows(o){
 // The bottom and these little bodies use the same sightline. Their
 // distance above the sand remains visible as the camera pitches.
 for(let k=0;k<8;k++){
   const cold=k>=4,i=k%4,seed=k*4.27;
   let size=[1.14,.906,.722,.78][i];
   let body=o.part('浅滩里的小鱼 '+k,false,(n,t,s)=>{
    const old=task(s,'moss',0),theta=t*(.486+.014*i)+seed*.214+(cold?2.431:.418);
    let u=(cold?-.043:.135)*i,a=theta+.067*sin(1.35*theta+seed);
    const x=cold?2.119+(.688-.059*i)*sin(a): -1.774+(1.311+.063*i)*sin(a);
  let z=cold?-6.788-.573*i+.623*cos(a):5.493+.294*i+.45*cos(a);
  // Follow the arriving packet beneath the wake and surface astern.
  // Outside that narrow strip, keep the ordinary swim and depth.
  const keel=!cold&&!s.reduced&&o.sand.packet;
  const aft=keel?keel.x-x:0,range=keel?hypot((aft+.175*keel.speed)/1.73,(z-keel.z)*1.073):4;
  const dive=ease(1.577,.451,range),trail=keel?ease(.822,1.783,aft)*ease(3.481,1.89,aft)*ease(.26,1.841,keel.speed):0;
  z+=dive*(.21+.029*i)+.089*trail*sin(7.456*t+seed);
  const h=bed(x,z),level=min(-.163,max(h+.084+.062*dive,-.314+.077*sin(1.283*t+seed)+.092*old-.367*dive+.086*trail));
    const heading=Math.atan2((cold?.623:.45)*sin(a),(cold?.716:1.367)*cos(a))+.124*sin(6.281*t+seed);
    n.setPosition(x,level,z);
    n.setScale(size,size,size);n.setRotationFromEuler(4.231*sin(6.791*t+seed),heading*180/PI,3.457*cos(1.618*t+seed))
   });
   body.cove='bed';
   const ink=0x163e54,dye=k%3?0xf29d32:0x0e82ae;
   body.patch(14,17,(u,v)=>{
    const a=T*u,r=pow(sin(PI*v),.611)*(.73+.26*v);
    let band=k%3?(v<.234||v>.705&&v<.8):v<.136||v>.57&&v<.64;
    return [(v-.5)*.428,sin(a)*.121*r,cos(a)*.093*r,tint(band?0xfff6d8:dye,.852+.22*sin(a)-.092*cos(a))]
   });
   for(let j of [-1,1]){
    tri(body,[-.173,0,0],[-.318,.004,.102*j],[-.286,.025,0],ink,dye,dye);
    body.ball(.101,.056,.052*j,.021,.021,.02,ink,7,4);
    tri(body,[.071,0,.037*j],[-.021,-.015,.156*j],[-.067,0,.032*j],dye,ink,dye)
   }
 }
}
// A sea-worn float and a loop of twine. The clay numerals on the
// right need dark teal behind them, even under the high noon sky.
W.atollTray=()=>{
 const g=new Shape(),sn=x=>Math.sign(x)*abs(x)**.779;
 const levels=[[.942,.363,.033,0x7d4d32],[1.018,.425,.091,0x9a6745],[1.046,.444,.131,0xbd8656],
  [1.062,.436,.144,0x246761],[.985,.41,.163,0x1b5c60],[.816,.354,.168,0x1d6368],[0,0,.17,0x124a54]];
 g.patch(39,levels.length-1,(u,v,i,j)=>{
   let [w,d,y,c]=levels[j],a=u*T,b=sn(cos(a)),e=sn(sin(a));
   return [b*w,y,d*e,tint(c,.923-.083*b+.057*sin(3*a))]
 });
 for(let i=-1;i<=1;i++)arc(g,u=>[-.846+i*.044,.061+.141*sin(u*PI),.362-.724*u],6,.024,i?sun:twine);
 g.ball(.918,.168,.131,.043,.021,.042,0xedcf94,8,5);
 return g
};
W.foreshorePool=goal=>{
 const g=new Shape();
 if(goal){
   for(let i of [-1,1]){
    let x=i*.18,z=i*.137,r=i<0?.176:.276;
    g.ball(x,.211,z,r,r*.693,r,(u,v,w)=>mix(0x0d5c9f,0x33ebec,clip(.62+.47*v-.196*u-.415*w)),16,10);
    g.ball(x-r*.279,.21+r*.626,z-r*.218,r*.28,.028,r*.162,0xf2fffd,9,5)
   }
   g.ring(0,.054,.087,.439,.044,0xefc27b,24,.688)
 }else{
  const point=(a,f,y)=>{
   const r=f*(.481+.037*cos(3*a+.512)+.019*sin(6*a));
   return [cos(a)*r,y,sin(a)*r]
  };
  g.patch(37,6,(u,v)=>{
   const h=.011+.012*v+aqua(u);
   function aqua(t){return .0023*sin(7*T*t+2*v)}
   return [...point(u*T,v,h),mix(0x158f9e,0x76ccc4,clip(.179+.32*cos(T*u)+.64*v*v))]
  });
  for(let i of [0,1.94,4.24])arc(g,u=>point(i+u*.887,.957,.026),9,.016,0xf4fff5,5);
  g.ball(-.332,.055,-.167,.073,.037,.071,0x74eeff,8,5);
  g.ball(-.35,.08,-.193,.032,.019,.029,0xffffff,6,4)
 }
 return g
};
function redSail(){
 const g=new Shape();
 // A red square-rigged mail boat, distinct from the white triangular
 // sailboats. Her rolled prow, dark keel and one light star stay visible
 // when reduced to the counter scale.
 g.turned(0,0,.091,[[0,.009,0x143452],[.336,.044,0x0c4871,.202],[.438,.191,0x0d507c,.274],
  [.45,.239,0x1c7396,.299],[.417,.269,0xffdb82,.279],[.345,.278,0x0a4274,.222],[0,.237,0x0b3c65]],24);
 const mast=[0,.746,-.397];
 g.tube([0,.178,.108],mast,.04,.023,0x753b22,8);
 g.ball(...mast,.044,.046,.041,0xffbd2f,9,6);
 tri(g,[.036,.737,-.384],[.252,.729,-.352],[.034,.664,-.302],sun,0xffbf27,0xff8a1e);
 for(const v of [0,1]){
   const w=v?.265:.377;
   line(g,[-w,.298+.354*v,.088-.382*v],[w,.298+.354*v,.088-.382*v],.032,0x7c3924,8)
 }
 function flag(s,v,f=0){
   const r=1-s*s,d=.153*r*sin(PI*v);
   return [s*(.339-.112*v),.294+.352*v+d+f,.069-.384*v+.021*r*pow(1-v,2)-f]
 }
 g.patch(21,14,(u,v)=>{
    const s=2*u-1;
    return [...flag(s,v),mix(0xbb2e23,0xff6741,clip(.517+.43*(1-s*s)-.246*s-.345*abs(v-.49)))]
 });
 // A letter in the middle of the canvas is repeated on the kite.
 g.patch(6,5,(u,v)=>[...flag(.922*(u-.5),.268+.441*v,.014),chalk]);
 for(let i of [-1,1])arc(g,v=>flag(i*.454*v,.453+.225*v,.031),4,.014,0xb66837,6);
 // The bright gunwale belongs to the hull, no outer UI stroke.
 g.patch(30,6,(u,v)=>{
   const s=2*u-1;
   return [s*(.316+.151*v),.218+.122*v,.288+.168*(1.-v)-.097*s*s,mix(0x073356,0x2674a2,v)]
 });
 line(g,[-.445,.341,.199],[0,.339,.287],.026,sun,8);
 line(g,[0,.339,.287],[.445,.341,.199],.026,sun,8);
 return g
}
// Narrow channel cut in the sand. Only the run of little foam tips
// and the single coral mooring mark the direction of travel.
function canal(cells,list){
 const g=new Shape();
 for(let i=0;i<list.length;i++){
  const [x,y,z]=cells[list[i]],end=i===list.length-1;
  const [X,Y,Z]=cells[list[end?i-1:i+1]];
  const a=X-x,b=Z-z;
  g.patch(21,5,(u,t)=>[x+.184*t*cos(T*u),y+.011+.003*t,z+.184*t*sin(T*u),mix(0x228c98,0x7accbd,t)]);
  if(end){
    g.ring(x,y+.071,z,.446,.038,0xcf5633,28);
    g.ring(x,y+.082,z,.392,.024,0xfff6d7,28);
    const u=x-.33,v=z-.31;
    line(g,[u,y+.035,v],[u,y+.518,v],.025,0x794424);
    tri(g,[u,y+.521,v],[u+.249,y+.468,v-.072],[u,y+.371,v+.136],0xff5e34,0xff9f34,0xe44b26);
    continue
  }
  const pos=(u,v,h)=>[x+a*u+b*v,y+h,z+b*u-a*v];
  g.patch(17,8,(u,t)=>{
    const v=(t-.5)*(.307+.051*sin(T*u*2));
    return [...pos(u,v,.017+.004*t),mix(0x108393,0x94e8db,clip(t+.08*sin(u*T)))]
  });
  for(let h of [-1,1]){
   line(g,pos(.601,0,.061),pos(.433,.119*h,.061),.039,teal,6);
   line(g,pos(.601,0,.089),pos(.433,.119*h,.089),.029,chalk,6)
  }
 }
 return g
}
W.redSail=redSail;W.shallowLane=canal;
// The route on sand and the scene beyond it are two views of one
// delivery. In the next chapter the letter rides a wind-tossed kite.
// The little counter is a seal. In the bay there is a planked boat, with a
// submerged keel, an open cockpit, a square-rigged sail and a folded letter.
function packetBoat(g){
 const rail=(t,k,s)=>{
   const h=[-.126,-.059,.071,.127,.152,.137,.067,.054,.038];
   const w=[0,.168,.253,.258,.251,.214,.192,.163,0];
   const colors=[0x0b343b,0x084258,0x13607b,0x156792,0xffdb8e,0xffefba,0x633126,0xa96132,0x6c3827];
   const u=2*t-1,a=1-u*u,b=.113*u*u-.044*u;
   return [u*.652,b+h[k],s*w[k]*a**.719*(1+.152*u),tint(colors[k],.862+.131*a+.089*s)]
 };
 for(const s of [-1,1]){
  g.patch(36,8,(t,v,i,j)=>rail(t,j,s));
  arc(g,t=>rail(t,4,s).slice(0,3),27,.017,sun,7);
  arc(g,t=>rail(t,3,s).slice(0,3),27,.009,twine,6);
  for(const t of [.255,.665,.81]){
   const p=rail(t,6,s);p[1]+=.012;
   line(g,[p[0],p[1],0],p.slice(0,3),.034,0xd49855,7)
  }
 }
 const a=[-.029,.06,.003],b=[-.016,1.033,-.131];
 g.tube(a,b,.023,.014,0x794024,9);g.ball(...b,.029,.034,.031,twine,8,5);
 // The cloth is stitched around two spars. It bellies towards the bow.
 function cloth(u,v,lift=0){
   const q=(u-.5)*2,bulge=(1-q*q)*(.046+.127*sin(PI*v));
   return [q*(.407-.129*v)-.046-.061*bulge,
     .276+.619*v+.044*q*q+bulge*.476,
     .114-.344*v+bulge+.041*q+lift]
 }
 for(const h of [0,1])arc(g,u=>cloth(u,h),22,.019,0x9a4e26,7);
 for(let s of [0,1]){
   line(g,cloth(s,1),b,.007,twine,6);
   line(g,cloth(s,0),rail(.203+.594*s,4,1).slice(0,3),.006,cedar,6)
 }
 g.patch(21,16,(u,v)=>{
   const sunlit=.47+.473*sin(.41+u*PI)-.128*cos(v*T)+.11*u;
   const c=mix(0x992924,0xf45c3d,clip(sunlit));
   return [...cloth(u,v),tint(c,.986+.039*cos(PI*14*u))]
 });
 for(const v of [.023,.96])g.patch(21,1,(u,h)=>[...cloth(u,v+h*.012,.003),0xffc577]);
 g.patch(9,7,(u,v)=>[...cloth(.275+.45*u,.299+.319*v,.012),mix(0xffda8d,chalk,v)]);
 for(const s of [-1,1])arc(g,u=>cloth(.5+.225*s*u,.405+.185*u,.022),8,.012,0xad5124,6);
 g.ball(...cloth(.5,.397,.029),.026,.026,.023,0xe3442c,8,5);
 tri(g,b,[.221,.974,-.15],[-.013,.936,-.129],sun,0xffb728,twine);
}
function liftWave(x,z,t){
 // Same phases and wavelengths as BlueCavern.effect LAGOON.
 const d=hypot(x,z*.864);
 const wind=.82*x+2.31*z-1.67*t,chop=-1.87*x+3.42*z+1.06*t;
 const ripple=.016*sin(4.1*d+.56*sin(wind*.48)+1.91*t)+.0055*sin(1.941*wind+.35*t)+.004*sin(chop);
 const swell=.019*sin(wind)+.011*sin(chop)+.006*sin(chop*1.97-.67*wind);
 return ripple+ease(4,7.7,d)*(swell-ripple)
}
function voyage(o){
 if(o.k===3){
  const craft=o.sand.craft={};
  let previous=-1,travel=-1,speed=0;
  const sk=o.part('归航的红帆',false,(n,t,s)=>{
    const p=s.travel?.[0]??0;
    const x=2.755-.769*p-.106*sin(p*PI),z=-7.276+.461*p;
    const angle=.296+.306*p;
    const c=cos(angle),b=sin(angle);
    const up=(a,d)=>liftWave(x+a*c+d*b,z-a*b+d*c,t);
    const port=up(0,.22),starboard=up(0,-.22),bow=up(-.481,0),stern=up(.481,0);
    const roll=Math.atan2(starboard-port,.44),pitch=Math.atan2(stern-bow,.962);
    const dt=t-previous;
    if(previous<0||s.reduced||dt<0)speed=0;
    else if(dt>0)speed=max(speed*exp(-2.423*dt),min(.918,.636*abs(p-travel)/max(.014,dt)));
    previous=t;travel=p;
    const y=wet+(port+starboard+bow+stern+up(0,0)*2)/6;
    Object.assign(craft,{x,y,z,c,b,speed});
    n.setPosition(x,y,z);
    n.setRotationFromEuler(roll*57.296,angle*57.296,pitch*57.296)
  });
  packetBoat(sk);return
 }
 if(o.k!==4)return;
 const a=[-.236,2.313,-5.791];
 let x,y,z,amp,tilt;
 const k=o.part('白沙风筝 · 带走一封信',false,(node,t,state)=>{
  const p=state.travel?.[0]??.041;
  const bell=task(state,'chimes');
  const grab=task(state,'type5');
  const u=p*.656+grab*.151+bell*.193;
  const narrow=clip((state.trim||0)/76);
  x=1.674+.118*sin(.774*t+.712)+.053*u;
  z=-6.624-.073*u+.116*cos(.858*t)+narrow*1.287;
  y=3.691+.482*u+.154*sin(1.48*t);
  amp=.763+.036*u-.051*narrow;tilt=-12.3+5.714*sin(1.099*t);
  node.setScale(amp,amp,amp);node.setPosition(x,y,z);
  node.setRotationFromEuler(-27+4.328*cos(1.17*t),-16+6.132*sin(t*.876),tilt)
 });
 const corners=[[0,.767],[.682,.132],[0,-.873],[-.682,.132]],ink=[0xb391e8,0x7951bc,0x925bc8,0xd8baf1];
 for(let j=0;j<4;j++){
  const [x1,y1]=corners[j],[x2,y2]=corners[(j+1)%4];
  k.patch(10,10,(u,v)=>{
   const hump=sin(PI*u)*sin(PI*v);
   const X=v*(x1+(x2-x1)*u),Y=v*(y1+(y2-y1)*u);
   return [X,Y,-.12*hump+.116*v*v*X*X,mix(ink[j],0xffe8f5,.234*hump+.13*(1-v))]
  });
  line(k,[0,0,.009],[x1,y1,.038],.014,sun,6)
 }
 // Tied to the spar. The folded letter has its own thickness.
 k.box(0,-.414,.031,.471,.266,.061,chalk);
 for(let i of [-1,1])line(k,[i*.236,-.295,.069],[0,-.438,.069],.015,twine,6);
 k.ball(0,-.436,.089,.046,.044,.027,rust);
 for(let side of [-1,1]){
  const end=(u,v)=>[.165*sin(6.714*u)+side*(.049+.28*u)+.027*v,-.816-.618*u,.096*cos(7.14*u)];
  k.patch(21,3,(u,v)=>[...end(u,v),mix(0xed873a,0xffdb65,.29+.49*sin(PI*u))])
 }
 const l=o.part('系在桅杆上的风筝线',false,n=>{
  const dx=x-a[0],dy=y-a[1],dz=z-a[2],d=hypot(dx,dy,dz);
  n.setPosition(...a);n.setScale(1.,1.,d);
  n.setRotationFromEuler(-Math.asin(dy/d)*180/PI,Math.atan2(dx,dz)*180/PI,0)
 });
 arc(l,v=>[.042*sin(PI*v),-.213*sin(PI*v),v],18,.009,0xc9994d,4)
}
// The same little shore crab as the first lighthouse beach. Only the
// gait groups and one waving pincer need separate pivots. No rewards,
// score or extra hit surface above the last row.
function welcome(o){
 const crab=o.part('浅潮 · 潮边小蟹');
 const claw=o.part('浅潮 · 招手的蟹钳');
 const legs=[0,1].map(k=>o.part('浅潮 · 蟹足 '+k));
 const shadow=o.part('浅潮 · 蟹足投影',true);shadow.noReflection=true;
 W.shoreCrab(crab,{legs,claw});
 shadow.fade(.023,0,.033,.387,.246,0x753d26,.45,17);
 // Wrist anchor at the first joint of the right claw.
 const p=claw.positions;
 for(let i=0;i<p.length;i+=3){p[i]-=.142;p[i+1]-=.115;p[i+2]-=.12}
 const q=o.sand.greeter={x:-1.216,y:0,z:3.996,at:-20};
 let scale=.746;
 let stride=0,beat=0,turn=0,arm=0,bob=0,rx=0,rz=0;
 q.touch=(x,z,t)=>{
  if(hypot(x-q.x,z-q.z)>.504)return false;
  if(t-q.at>1.439)q.at=t;
  return true
 };
 crab.animate=(n,t,s)=>{
  const quiet=!!s.reduced;
  const u=t-q.at;
  const k=quiet?0:ease(.026,.419,u)*(1-ease(.891,1.439,u));
  const tip=quiet?(u<.61?1:0):ease(0,.151,u)*(1-ease(.674,.94,u));
  const march=quiet?0:sin(k*PI);
  const ripple=quiet?0:sin(t*.785+o.k)*.051;
  const lift=quiet?0:sin(1.614*t+o.k)*.006;
  const v=quiet?0:sin(9.57*k+.756);
  stride=v*march;
  beat=sin(PI*k)*abs(v);
  const edge=s.tool&&s.trim>43;
  scale=edge?.61:.746;
  q.x=edge?-2.045+ripple*.31-.166*k:-1.536+ripple-.405*k;
  q.z=edge?3.811-.044*k:3.927+.009*o.k-.082*k;
  q.y=bed(q.x,q.z);
  arm=tip*(quiet?42:47+14*sin(16.24*u));
  turn=quiet?0:8.71*sin(.719*t)-14.064*beat;
  const d=turn*PI/180;
  bob=q.y+.032+lift+.011*beat;
  rx=cos(d);rz=sin(d);
  n.setPosition(q.x,bob,q.z);n.setScale(scale,scale,scale);
  n.setRotationFromEuler(-24,turn,0)
 };
 shadow.animate=n=>{
  n.setPosition(q.x,q.y+.014,q.z);n.setScale(scale,scale,scale);n.setRotationFromEuler(-24,turn,0)
 };
 claw.animate=n=>{
  n.setPosition(q.x+(.142*rx+.063*rz)*scale,bob+.154*scale,q.z+(.063*rx-.142*rz)*scale);
  n.setScale(scale,scale,scale);n.setRotationFromEuler(-24+arm*.21,turn,arm)
 };
 legs.forEach((foot,i)=>foot.animate=n=>{
  const step=(i?1:-1)*stride;
  n.setPosition(q.x+.034*step,q.y+.008+.023*max(0,step),q.z);
  n.setScale(scale,scale,scale);n.setRotationFromEuler(0,turn,0)
 })
}
W.locations.atoll=stage=>{
 const o=space(stage);o.sand={k:o.k,bed,swimmer:{x:0,z:5,a:0}};
 horizon(o);shoal(o);pasture(o);clothesline(o);reef(o);minnows(o);hatchling(o);voyage(o);welcome(o);
 return o.finish({sand:o.sand,sky:lightSky[o.k],fog:mist[o.k],sunTint:0xffefbf,skySlope:2.941,scenicFov:q=>53.92+.057*q,
   pitch:[17.94,19.48,16.43,17.37,17.82][o.k],distance:21.641,
   aim:-1.386,yaw:[1.23,-5.982,3.15,-2.53,5.771][o.k],playPitch:76.781})
};
})(window.WindSpace);
