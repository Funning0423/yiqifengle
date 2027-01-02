/**
 * 杏色晨光 · optional fitting on the existing B skeleton. Millimetres in
 * the head's own axes. No portrait plane, UV atlas or screen-space normals.
 * Loaded once. No mesh allocation on blinks, glances or changes of light.
 */
import {Mesh,Node,utils,Vec3,Vec4,director,Material,MeshRenderer,EffectAsset} from 'cc';
import {springSkin} from './ApricotSkin';
import type {Surface} from './TravelerPortrait';
type P=[number,number,number];
const {abs,sin,cos,sqrt,exp,min,max,PI,pow}=Math,tau=2*PI;
const rgb=(x:number):P=>[x>>16&255,x>>8&255,x&255];
const mix=(a:P,b:P,t:number):P=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const sat=(x:number)=>min(1,max(0,x));
const smooth=(t:number)=>{t=sat(t);return t*t*(3-2*t)};
const spot=(x:number,y:number)=>exp(-x*x-y*y);
const wash=(base:P,k:number,t:number)=>mix(base,rgb(k),sat(t));
const mul=(a:P,k:number):P=>[a[0]*k,a[1]*k,a[2]*k];

// Silhouette of the bridge, cheeks, upper lip, labiomental fold and chin.
// The side planes recede under the cheekbone without narrowing the temples.
const contour=[
 [15.1,1,35,1],[17.4,11,43,18],[22,20.7,40.5,32.7],[30.5,33.7,29.1,47.56],
 [42,48.9,19.24,58.8],[56,60.43,11.4,68.71],[70,69.75,5.67,75.61],[90,75.2,.3,78.89],
 [110,78.2,-1,81],[137,79,-4,85],[160,72,-7,77],
 [181,55,-9,60],[195,33,-11,38],[201,1,-11,1]
];
function relief(x:number,y:number){
 const u=abs(x);
 const bridge=4.86*spot(x/8.34,(y-75.3)/18.2)+1.88*spot(x/11.47,(y-91.3)/19.6);
 const nose=6.08*spot(x/8.55,(y-64.1)/7.24)+2.48*spot((u-6.38)/3.47,(y-61.8)/3.68)
             -.79*spot((u-5.9)/2.9,(y-59.85)/1.63)-.49*spot(x/8,(y-56.3)/2.68);
 const eyes=-6.2*spot((u-32)/22,(y-90.4)/15.2)+3.23*spot((u-31)/22,(y-108.5)/9.85)
             +.568*spot((u-35)/20,(y-77.5)/6.24)-.58*spot((u-33)/19,(y-105)/3.45);
 // The cheek rises from the nose toward the temple. Sweep a longer
 // oval over the maxilla so the lamp does not catch a level ridge.
 const ridge=64.623+.312*(u-32);
 const cheek=3.767*spot((u-38)/20.58,(y-ridge)/21.4)+1.763*spot((u-52)/13.5,(y-74)/17.2)
             -1.36*spot((u-41.4)/18.73,(y-45)/14.5)-.86*spot((u-16)/6.5,(y-46.5)/5);
 const lips=3.24*spot(x/20,(y-45)/10.8)+2.19*spot((u-3.63)/8.39,(y-46.73)/3.37)
             +2.65*spot(x/11.7,(y-41.1)/3.66)-1.01*spot(x/10.4,(y-44.32)/1.58);
 const chin=-.42*spot(x/14,(y-35.7)/4.62)+1.59*spot(x/17,(y-28.3)/6.23);
 return bridge+nose+eyes+cheek+lips+chin;
}
type Curve=(y:number,k:number,profile:number[][])=>number;
export function makeApricot(S:new()=>Surface,curve:Curve,head:Node){
 // Give the underside of the chin a rounded pole. Width and depth
 // leave the pole in the square root of height and join the original
 // contour with the same derivative, before reaching the lips.
 const pole=15.389,cut=22.78,span=cut-pole;
 const edge=[0,1,2,3].map(k=>curve(cut,k,contour));
 const slope=[0,1,2,3].map(k=>(curve(cut+.011,k,contour)-curve(cut-.011,k,contour))/.022);
 const chin=(y:number,k:number)=>{
  const z=sat((y-pole)/span),t=k===2?z:sqrt(z),f=1-t;
  const a=k===2?37.06:0,d=k===2?4.48:k===1?20.209:41.6;
  const tangent=span*(k===2?1:2)*slope[k];
  return a+(edge[k]-a)*t*t*(3-2*t)+t*f*(f*d-t*tangent)
 };
 // Blend only the malar rings. The eyelids, tear line, lip seam and
 // nose are placed on this very same surface, including during blinks.
 const part=(y:number,k:number)=>{
  if(y<cut)return chin(y,k);
  const c=curve(y,k,contour);
  const a=smooth((y-42)/14)*smooth((90-y)/16);
  if(a<=0)return c;
  return c+a*(.244*(curve(y-4,k,contour)+curve(y+4,k,contour)-2*c)
             +.084*(curve(y-8,k,contour)+curve(y+8,k,contour)-2*c))
 };
 const elevation=(x:number,y:number)=>{
  const w=part(y,1);
  return part(y,2)+part(y,3)*sqrt(max(0,1-x*x/(w*w)))+relief(x,y);
 };
 // The same parametric surface is used for the cheeks and for all the
 // moving features; they keep their depths when the camera goes around.
 const g=new S(),nx=132,ny=90;
 const foundation=rgb(0xffdabf);
 function skin(x:number,y:number,c:number):P{
  const u=abs(x);
  const fringe=119.4-6.9*sin(.062*x-.55)-6.45*smooth((abs(x)-47)/16)-2.1*cos(.16*x);
  const brow=smooth((y-fringe+14)/19)+.11*smooth((y-fringe+6.2)/4.1);
  const temple=smooth((u-53)/25)*smooth((y-32)/38);
  const jaw=smooth((45-y)/29),ear=smooth((.54-c)*2.2);
  let k=wash(foundation,0xbb6961, .45*brow+.196*ear+.245*temple+.243*jaw);
  if(c<=.01)return k;
  const cheek=spot((u-41.3)/26.41,(y-68.41)/20.3);
  k=wash(k,0xf58375,.281*cheek+.063*spot((u-53)/22,(y-61)/23)+.222*spot(x/11.45,(y-64)/7.79));
  k=wash(k,0xffe9cc,.163*spot((u-23)/12,(y-67)/12)+.176*spot(x/21,(y-48)/13)+.23*spot(x/17,(y-26)/8));
  k=wash(k,0xb46360,.244*spot((u-31)/23,(y-102)/12.37)+.116*spot((u-32)/19,(y-79)/3.69)
      +.132*spot((u-9.7)/5.7,(y-69)/13)+.162*spot(x/7.91,(y-59.8)/3.382)+.127*spot(x/12,(y-36.6)/3.5));
  if(u>14&&u<50){
   const a=(u-32)/17,e=1-a*a,h=94.1+a+1.94*a*a+11.37*max(0,e)**.67;
   k=wash(k,0xc97769,.145*sat(e)*spot(0,(y-h)/2.38));
  }
  k=wash(k,0xf58479,.26*spot(x/14,(y-44.25)/5.6));
  k=wash(k,0xffe6c6,.365*spot((x+1.8)/4.5,(y-66.6)/3.27)+.13*spot((x+2)/5,(y-78.8)/12)
     +.26*spot((x+1)/8.9,(y-40.54)/2.16)+.11*spot((u-40)/12,(y-72.5)/3.8));
  return k;
 }
 // Concentrate topology in the visible face, particularly the nose and
 // lips. Keep the crown and back coarse enough for the mobile renderer.
 // Sample by arc length around the turn under the chin. Reallocate
 // the rows beneath the hat, keeping the eyes and lips on their old grid.
 const jawline=[15.42,15.562,15.844,16.273,16.822,17.545,18.401,19.402,20.485,21.547,22.446,23.219,23.956,24.641,25.28,25.914,26.604,27.397,28.314,29.38,30.483];
 let width=0,axisZ=0,depth=0;
 g.patch(nx,ny,(u,v,i)=>{
  const az=(u-.5)*tau,theta=az-.48*sin(az),c=cos(theta);
  const row=Math.round(v*ny),borrowed=jawline.length-14;
  const u1=(row-borrowed+borrowed*smooth((row-68)/22))/ny;
  const y=row<jawline.length?jawline[row]:15.42+185.58*(u1*.56+.44*u1**3.45);
  if(!i){width=part(y,1);axisZ=part(y,2);depth=part(y,3)}
  const x=width*sin(theta);
  return [x,y,axisZ+depth*c+smooth(c*2.3)*relief(x,y),skin(x,y,c)];
 });
 // The first ring sits in front of the neck. Cap its underside for a
 // view from knee height. Reuse its rim including the endpoint seam.
 for(let i=1;i<nx-1;i++)g.indices.push(0,i+1,i);
 const count=(nx+1)*(ny+1);
 for(const side of [-1,1]){
  // Sweep the helix from the rear attachment into a shallow concha.
  // Both ears lean back with the jaw. The lower lobe folds down into the
  // cheek; the upper arc can just be seen through the side locks.
  const radial=[.019,.476,.812,.968,1,.969,.894,.821,.719,.616,.528,.414,.288,.141,.014];
  const depth=[-5,-4.76,-3.47,-1.7,.05,2.749,4.636,5.11,4.29,2.98,3.47,3.16,1.58,1.421,1.5];
  g.patch(28,radial.length-1,(u,v,i,j)=>{
   const a=tau*side*(u-.5),r=radial[j],dy=r*sin(a);
   const dx=r*cos(a)*(1+.193*dy);
   const earNeck=smooth((-dy-.033)/.873),fold=smooth((dy+.6)/.81);
   const antihelix=spot((dx-.039)/.275,(dy+.37)/.266)+.67*spot((dx+.357)/.168,(dy+.123)/.311);
   const height=depth[j]+smooth((j-4)/4)*(1.87*antihelix+.876*earNeck);
   const x=72.473+8.78*dx+.586*height+3.71*dy-3.497*earNeck;
   const y=70.129+15.82*dy+.52*dx;
   const z=3.233-7.904*dx+.774*height-.637*dy;
   const cup=smooth((.846-r)*3.3)*smooth((j-5)/4.3);
   let tint=wash(rgb(0xffc7a4),0xe18b78,.26+.29*fold+.37*cup);
   tint=wash(tint,0xb76358,.451*cup*spot((dy-.163)/.521,(dx+.083)/.418));
   tint=wash(tint,0xffdfb4,.213*spot((r-.839)*9.64,(dy-.236)/.91)+.24*antihelix);
   return [side*x,y,z,tint];
  });
  // A recessed crescent under each wing, with no raised dots on the tip.
  g.patch(11,2,(t,v)=>{
   const x=side*(3.2+4.37*t),y=59.85+.51*sin(t*PI)+(v-.5)*(.06+.82*sin(t*PI));
   return [x,y,elevation(x,y)+.23,wash(rgb(0xe6a08a),0xab6154,.73*sin(t*PI))];
  });
 }
 const verts=g.positions,normals=new Float32Array(verts.length);
 for(let row=0;row<=ny;row++)for(let col=0;col<=nx;col++){
  const k=3*(row*(nx+1)+col),l=k-(col?3:0),r=k+(col<nx?3:0);
  const b=k-(row?3*(nx+1):0),t=k+(row<ny?3*(nx+1):0);
  const x=verts[r]-verts[l],y=verts[r+1]-verts[l+1],z=verts[r+2]-verts[l+2];
  const dx=verts[t]-verts[b],dy=verts[t+1]-verts[b+1],dz=verts[t+2]-verts[b+2];
  const A=y*dz-z*dy,B=z*dx-x*dz,C=x*dy-y*dx;
  const m=1/sqrt(max(1e-24,A*A+B*B+C*C));
  normals[k]=A*m;normals[k+1]=B*m;normals[k+2]=C*m;
 }
 // Ear folds and nostril recesses share the face's material, with
 // the outward normals of their own surfaces. Normals are in head space.
 for(let i=0;i<g.indices.length;i+=3){
  const a=g.indices[i]*3,b=g.indices[i+1]*3,c=g.indices[i+2]*3;
  if(a<3*count)continue;
  const u=verts[b]-verts[a],v=verts[b+1]-verts[a+1],w=verts[b+2]-verts[a+2];
  const x=verts[c]-verts[a],y=verts[c+1]-verts[a+1],z=verts[c+2]-verts[a+2];
  for(const k of [a,b,c]){
   normals[k]+=v*z-w*y;normals[k+1]+=w*x-u*z;normals[k+2]+=u*y-v*x;
  }
 }
 for(let k=3*count;k<normals.length;k+=3){
  const d=Math.hypot(normals[k],normals[k+1],normals[k+2]);
  if(d<1e-10){normals[k+2]=1;continue;}
  normals[k]/=d;normals[k+1]/=d;normals[k+2]/=d;
 }
 let fx=EffectAsset.get('qf-window-apricot');
 if(!fx){
  // One shared program per engine, like the built-ins. Only the fitting
  // route loads it. Each portrait owns and releases its own material.
  const def=springSkin();
  fx=new EffectAsset(def.name);
  Object.assign(fx,{techniques:def.techniques,shaders:def.shaders});
  fx.onLoaded();
 }
 const skinMaterial=new Material();
 skinMaterial.initialize({effectAsset:fx});
 const hairMaterial=new Material();
 hairMaterial.initialize({effectAsset:fx,defines:{QF_INDIGO:true}});
 const mesh:Mesh=utils.createMesh({positions:verts,normals:Array.from(normals),colors:g.colors,indices:g.indices},undefined,{calculateBounds:true});
 const light=new Vec4(),lamp=new Vec4(),toward=new Vec3(),fill=new Vec3();
 const center=new Vec3(),point=new Vec3();
 let glass:Node|null=null,warm:Node|null=null;
 function anchors(){
  director.getScene()?.walk(n=>{
   if(n.name==='env_rear_window_glass'){
    glass=n;
    const shape=n.getComponent(MeshRenderer)?.mesh?.struct;
    if(shape?.minPosition&&shape?.maxPosition)
     Vec3.lerp(center,shape.minPosition,shape.maxPosition,.5);
   }
   if(n.name==='RoomWarmLamp')warm=n;
  });
 }
 let tries=0,prev=-1;
 const pigment=new Vec4();
 // The centre of the woven brim follows the very node that carries
 // the boater. Its ellipse is approximated by a disk of equal area.
 const axis=new Vec3(),hatMid=new Vec3(),offset=new Vec3(0,.164,-.008);
 const brimCenter=new Vec4(),brimPlane=new Vec4(),up=new Vec3(.068,1,-.064).normalize();
 function shadow(){
  Vec3.transformMat4(hatMid,offset,head.worldMatrix);
  Vec3.transformQuat(axis,up,head.worldRotation);
  const size=head.worldScale;
  const r=.192*sqrt(abs(size.x*size.z)*.956);
  const distance=warm?.activeInHierarchy?Vec3.distance(hatMid,warm.worldPosition):0;
  if(abs(brimCenter.x-hatMid.x)+abs(brimCenter.y-hatMid.y)+abs(brimCenter.z-hatMid.z)+abs(brimCenter.w-r)>.00018){
   brimCenter.set(hatMid.x,hatMid.y,hatMid.z,r);
   skinMaterial.setProperty('brimCenter',brimCenter);
   hairMaterial.setProperty('brimCenter',brimCenter);
  }
  if(abs(brimPlane.x-axis.x)+abs(brimPlane.y-axis.y)+abs(brimPlane.z-axis.z)+abs(brimPlane.w-distance)>.0007){
   brimPlane.set(axis.x,axis.y,axis.z,distance);
   skinMaterial.setProperty('brimPlane',brimPlane);
   hairMaterial.setProperty('brimPlane',brimPlane);
  }
 }
 function update(night:number,exterior=0){
  const shade=Math.round(64*exterior*night);
  if(shade!==prev){
   prev=shade;const out=shade/64;
   pigment.set(1-.225*out,1-.145*out,1-.035*out,1.);
   skinMaterial.setProperty('pigment',pigment);
   hairMaterial.setProperty('pigment',pigment);
  }
  if((!glass?.isValid||!warm?.isValid)&&tries++<3)anchors();
  shadow();
  const at=head.worldPosition;
  if(glass?.activeInHierarchy&&exterior<1){
   Vec3.transformMat4(point,center,glass.worldMatrix);
   Vec3.subtract(toward,point,at);
   toward.y=max(.45,toward.y+.18);
   toward.normalize();
   if(exterior>0)Vec3.lerp(toward,toward,point.set(-.42,.61,-.63),exterior).normalize();
  }else toward.set(-.42,.61,-.63);
  const fire=warm?.activeInHierarchy&&night?1-Math.round(exterior*48)/48:0;
  if(fire&&warm)Vec3.subtract(fill,warm.worldPosition,hatMid).normalize();
  else fill.set(0,.66,-.75);
  if(night!==light.w||abs(light.x-toward.x)+abs(light.y-toward.y)+abs(light.z-toward.z)>.006){
   light.set(toward.x,toward.y,toward.z,night);
   skinMaterial.setProperty('windowRay',light);
   hairMaterial.setProperty('windowRay',light);
  }
  if(fire!==lamp.w||abs(lamp.x-fill.x)+abs(lamp.y-fill.y)+abs(lamp.z-fill.z)>.0016){
   lamp.set(fill.x,fill.y,fill.z,fire);
   skinMaterial.setProperty('hearth',lamp);
   hairMaterial.setProperty('hearth',lamp);
  }
 }
 update((globalThis as any).__windHost?.night?.()?1:0);
 function expression(joy:number){
  const s=new S();
  for(const side of [-1,1]){
   s.patch(25,3,(t,v)=>{
    const x=side*(14.3+35.5*t);
    const y=115.8-3.9*t+4.51*sin(t*PI)+(v-.5)*(.32+3.65*pow(sin(PI*t),.72))
         +joy*(1.36+1.82*sin(t*PI)-.29*side);
    return [x,y,elevation(x,y)+.56,wash(rgb(0x4a292e),0x99584e,.37*v+.32*t**4)];
   });
  }
  const curveAt=(t:number)=>44.4+(1.13+2.27*joy)*t*t+.36*t-.13*cos(2*PI*t)+.22*spot((abs(t)-.24)/.19,0);
  // Rounded lower lip, a soft seam and tapered corners. The little
  // highlight is on the moving lower lip rather than a second white line.
  s.patch(40,8,(u,v)=>{
   const t=2*u-1,x=t*(13.45+3.54*joy),bell=1-t*t;
   const y=curveAt(t)+(v-.61)*(.43+(3.71+.77*joy)*bell);
   const pigment=wash(rgb(0xd97864),0xffaf93,.78*smooth((.561-v)*2.3));
   const inner=wash(pigment,0x914748,(.786+.162*joy)*(.44+.56*pow(bell,.45))*spot((v-.63)/(.14+.115*t*t),0));
   const lip=wash(wash(inner,0xffd8b2,.46*spot((x+1.6)/4.74,(v-.26)/.16)),0xe7a18b,.48*t**8);
   return [x,y,elevation(x,y)+.36+.37*sin(PI*v)*bell,lip];
  });
  return s;
 }
 function gaze(open:number,focus=0){
  const s=new S();
  const slide=-1.84*focus,rise=.82*focus;
  for(const side of [-1,1]){
   const lid=(x:number)=>{
    const a=(x-32)/15.91,r=max(0,1-a*a)**.621,b=84.1+.98*a+1.93*a*a;
    return [b+open*(4.31+12.93*r),b+open*(4.31-9.88*r),a,r];
   };
   const z=(x:number,y:number)=>{
    const u=(x-32)/15.91,v=(y-89.3)/13.6;
    // Rounded corneal cap. The join at the sides is tangent to the skin,
    // including on a quarter-open blink in true profile.
    const edge=1-u*u-.969*v*v;
    const blend=.5*(edge+sqrt(edge*edge+.0075));
    return elevation(x,y)+.388+4.386*pow(blend,1.323)*open;
   };
   if(open>.035){
    s.patch(40,15,(u,v)=>{
     const x=16.09+31.82*u,[t,b,a]=lid(x),y=b+(t-b)*v;
     const sclera=wash(rgb(0xfff6eb),0x9a6b6e,.411*abs(a)**4+.48*smooth((v-.517)/.479)+.122*(1-v)**4);
     return [side*x,y,z(x,y),sclera];
    });
    const bands=[0,.294,.451,.5,.538,.6,.688,.784,.849,.914,.967,1];
    s.patch(52,bands.length-1,(u,v,i,j)=>{
     const r=bands[j],a=u*tau,x=31.4+side*slide+10.23*r*cos(a),[t,b]=lid(x);
     const y=min(t,max(b,89.54+rise+12.26*r*sin(a)));
     const amber=(.619+.163*smooth((95-y)/11.9))*(1+.061*sin(a*14)+.032*cos(a*21));
     let iris=wash(rgb(0x482527),0x986044,amber*smooth((95-y)/15.8)*smooth((r-.42)*4.4));
     iris=wash(iris,0x341f29,.767*smooth((r-.794)*5.4)+.863*smooth((.563-r)*11));
     iris=wash(iris,0x514256,.47*smooth((y-90)/10));
     iris=wash(iris,0xe99d60,.214*spot((r-.768)/.175,(sin(a)+1)/.362));
     return [side*x,y,z(x,y)+.35,iris];
    });
    const spark=(dx:number,dy:number,w:number,h:number,tint:number)=>{
     const ax=31.4+side*(dx+slide),ay=89.54+dy+rise;
     s.patch(16,3,(u,v)=>{
      const x=ax+w*v*cos(u*tau),[t,b]=lid(x),y=min(t,max(b,ay+h*v*sin(u*tau)));
      return [side*x,y,z(x,y)+.77,rgb(tint)];
     });
    };
    spark(-4.41,5.39,1.812,1.943,0xfffbea);spark(3.64,-6.114,.73,.61,0xf7c883);
   }
   // A light waterline with only the outer section outlined.
   if(open>.08)s.patch(30,2,(u,v)=>{
    const x=16.13+31.74*u,[,b]=lid(x),y=b+(v-.53)*(.34+.73*u*u);
    return [side*x,y,z(x,y)+.91,wash(rgb(0xffc4a4),0x855341,smooth((u-.46)*1.77)*open)];
   });
   // A softly lit fold tucked into the socket above each mobile lid.
   // The soft crease is part of the skin shading (no detached layer).
   s.patch(44,4,(u,v)=>{
    const x=15.97+33.72*u,a=min(47.91,max(16.09,x)),[t]=lid(a),wing=max(0,(x-47.91)/1.78);
    const width=(1-wing)*(.41+2.726*pow(sin(PI*u*.78),.76)*(.68+u*.68));
    const y=t+1.94*wing+(v-.48)*width;
    return [side*x,y,z(x,y)+.711-.221*(v-.49),wash(rgb(0x45262a),0x9a5849,.55*(v**3)+.14*(1-u))];
   });
   const x0=45.24;
   s.patch(6,2,(u,v)=>{
    const x=x0+2.74*u,y=lid(x0)[0]+.46+2.79*u+1.42*v*(1-u);
    return [side*x,y,z(x,y)+.856,rgb(0x493032)];
   });
  }
  return s;
 }
 return {mesh,skinMaterial,hairMaterial,update,gaze,expression};
}
