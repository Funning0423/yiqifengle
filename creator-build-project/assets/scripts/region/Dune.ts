import {uiNightWeight} from '../ui/NightTint';
import {Color,gfx,Material,Mesh,MeshRenderer,Node,utils} from 'cc';
import {managedBoardViewport} from '../ui/ManagedBoardViewport';
import {propNightWeight} from '../world-r2/IslandPropsLayout';

const clamp=(x:number)=>Math.max(0,Math.min(1,x));
function ease(x:number){x=clamp(x);return x*x*(3-2*x);}
const tau=2*Math.PI, cos=Math.cos,sin=Math.sin;
type P=[number,number,number];
const rgb=(n:number):P=>[(n>>16)/255,((n>>8)&255)/255,(n&255)/255];
const mul=(p:P,l:number):P=>[p[0]*l,p[1]*l,p[2]*l];
const mix=(a:P,b:P,u:number):P=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u];

// A folded ridge, with the toe tucked into TideOuterShore. All coordinates
// are in the beach's actual Y-up space. No billboard or texture sampling.
function bank(tall:boolean,night:number,mainline=false,garden=false){
 let seed=79533;
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const geo={positions:[] as number[],colors:[] as number[],indices:[] as number[]};
 const pos=geo.positions,idx=geo.indices,colors=geo.colors;
 const vertex=(p:P,c:P)=>{
  const i=pos.length/3;
  pos.push(p[0],p[1],p[2]);
  const w=mainline?0:night*(1-.68*ease((p[2]-9.36)/.32));
  colors.push(clamp(c[0]*(1-w*.49)),clamp(c[1]*(1-w*.36)),clamp(c[2]*(1-w*.18)),1);
  return i;
 };
 // Every visible slope faces the sky. Correct winding for either side of a
 // bent frond without duplicating a second set of back-facing triangles.
 function tri(a:number,b:number,c:number){
  const x=pos[3*a],z=pos[3*a+2];
  if((pos[3*b+2]-z)*(pos[3*c]-x)>(pos[3*b]-x)*(pos[3*c+2]-z))idx.push(a,b,c);
  else idx.push(a,c,b);
 }
 const offset=tall?-.421:0;
 const ridge=(x:number)=>9.46+.093*cos(4.82*x-1.1)+.049*sin(8.3*x)+.022*sin(18.2*x);
 const level=(x:number,z:number)=>{
  const back=ease((ridge(x)+.3-z)*1.77);
  const tail=ease((z-9.70)/.186);
  return -.331+back*(.234+.056*cos(x*5+2*z)+.041*sin(12*z-x*2))+.016*sin(9*x-10*z)-.17*tail;
 };
 const rockGroups=[
  [.29,9.40,.205,.151,.155],[.54,9.45,.136,.125,.092],[.62,9.54,.063,.054,.042],
  [.90,9.20,.147,.124,.086],[1.08,9.24,.09,.066,.047],
  [1.85,9.30,.16,.095,.092],[2.15,9.45,.18,.115,.121],[2.34,9.57,.137,.132,.102],
  [2.44,9.39,.195,.142,.125],[2.02,9.57,.077,.054,.043],[.77,9.59,.043,.034,.029]
 ];
 const shrubs=[
  [.30,9.51,.28],[.39,9.60,.164],[.68,9.31,.20],[.97,9.19,.132],
  [1.54,9.27,.126],[1.94,9.41,.17],[2.24,9.56,.21],[2.41,9.35,.37],
  [2.37,9.67,.102],[.53,9.13,.29],[1.29,9.03,.24],[1.83,9.07,.28]
 ];
 const occlusion=rockGroups.concat(shrubs.map(([x,z,d])=>[x,z,d*.83,d*.65,d*.5]));
 const dark=rgb(0x246b59),green=rgb(0x72a353),grass=rgb(0xb7ba65),ochre=rgb(0xcdab72),sand=rgb(0xead0a2);
 const X=71,Z=37;
 if(!garden)for(let j=0;j<=Z;j++)for(let k=0;k<=X;k++){
  const x=-.72+4.18*(k+.46*(random()-.5))/X;
  // On the western end the island's wet bank falls away before the
  // first dry strip. Roll the toe down into the shallow notch. Keep the
  // first row and every playfield receiver clear.
  const reach=mainline&&!tall?ease((.79-x)/.316)*ease((j/Z-.874)*8.3):0;
  const z=8.22+(1.66+.022*sin(8*x)+.012*cos(19*x))*(j+(j===Z?0:.46*(random()-.5)))/Z+.133*reach;
  const d=ridge(x)-z+.028*sin(16*x+21*z);
  const m=.5+.22*cos(x*7.3+z*6)+.17*sin(z*21-8*x)+.11*cos(20*x-z*6);
  const a=mix(dark,green,clamp(.14+m*.78));
  const b=mix(grass,ochre,ease(.92-d*4.1));
  let c=mix(mix(a,b,ease((.22-d)*4.5)),sand,ease((-d-.04)*4.1));
  let shade=1;
  for(const [cx,cz,r,s,h] of occlusion){
   const dx=(x-cx-.34*h)/r,dz=(z-cz-.54*h)/s;
   shade=Math.min(shade,1-.41*ease(1.12-(dx*dx+dz*dz)*.42));
  }
  const flicker=cos(21*x-8*z+sin(x*8+23*z)*1.3);
  shade*=.975+.075*(random()-.5)+.08*m-.07*ease(d*3)*Math.max(0,flicker);
  c=mul(c,shade);
  if(mainline&&!tall){
   // Match the dry shore's linear albedo on the buried edge, allowing
   // the brighter upper sand to break into softly curved wind streaks.
   const tongue=.016*sin(19*x)+.022*cos(9*x+4*z)+.081*ease((.81-x)*3.9);
   const apron=ease((z-9.575-tongue)*5.92);
   const light=.965+.024*m+.018*flicker-.043*ease((.93-x)*1.8)-.033*ease((x-1.92)*2.1);
   c=mix(c,mul(rgb(0xd5ae7b),light),apron*.95);
  }
  const i=vertex([x,level(x,z)-.207*ease((z-9.912)*10.14)*reach,z],c);
  if(k&&j){tri(i-X-2,i-X-1,i);tri(i-X-2,i,i-1);}
 }
 function rock(x:number,z:number,w:number,d:number,h:number,pebble=false){
  const n=pebble?5:8,y=level(x,z)-h*.24,phase=random()*tau;
  const base=rgb(pebble?0x9d7857:0x5b6559),cap=rgb(pebble?0xe9c399:random()<.5?0xdabb90:0xb5ae89);
  const a=Array.from({length:n},()=>.79+.36*random());
  let old:number[]=[];
  for(let r=0;r<3;r++){
   const out:number[]=[];
   for(let j=0;j<n;j++){
    const angle=phase+j*tau/n+.12*r, radius=a[j]*[1,.94,.58][r];
    const light=.87-.19*cos(angle)-.14*sin(angle)+.085*random();
    const rim=mul(mix(base,cap,[.05,.49,.98][r]),light);
    out.push(vertex([x+w*(radius*cos(angle)-.07*r),y+h*([0,.8,1.15][r]+.23*random()),z+d*radius*sin(angle)],rim));
   }
   if(r)for(let j=0;j<n;j++){
    const k=(j+1)%n;tri(old[j],old[k],out[k]);tri(old[j],out[k],out[j]);
   }
   old=out;
  }
  const tip=vertex([x-w*.13,y+1.4*h,z-d*.08],mul(cap,1.07));
  for(let j=0;j<n;j++)tri(tip,old[j],old[(j+1)%n]);
 }
 if(!garden)for(const [x,z,w,d,h] of rockGroups)rock(x,z,w,d,h);
 // Naturally paired clusters of rounded grit along the receding grass line.
 if(!garden)for(let i=0;i<18;i++){
  const cx=.33+random()*2,cz=Math.min(9.75,ridge(cx)+.055+random()*.15);
  for(let j=0;j<3;j++){
   const r=.008+.022*random();
   rock(cx+.072*(random()-.5),cz+.056*(random()-.5),r,r*.74,.58*r,true);
  }
 }
 // A sculpted, folded leaf. Individual blade tips bend down; the midrib
 // catches one thin line of warm light. Every leaf belongs to the same mesh.
 function blade(x:number,y:number,z:number,angle:number,length:number,width:number,lift:number,bow:number,tone:number,n:number){
  const dx=cos(angle),dz=sin(angle),c=rgb(tone);
  let left=0,mid=0,right=0;
  for(let i=0;i<=n;i++){
   const t=i/n,v=t*length,b=sin(Math.PI*t),u=(.043+b**.67)*width;
   const a=x+v*dx-b*bow*dz,f=z+v*dz+b*bow*dx;
   const h=y+lift*(t*.62+b*.69),l=.60+.52*t+.09*b;
   const L=vertex([a-dz*u,h,f+dx*u],mul(c,l*.86));
   const M=vertex([a,h+u*.38,f],mul(c,l*1.15));
   const R=vertex([a+dz*u,h,f-dx*u],mul(c,l*.96));
   if(i){tri(left,mid,M);tri(left,M,L);tri(mid,right,R);tri(mid,R,M);}
   left=L;mid=M;right=R;
  }
 }
 const leaves=[0x227c61,0x4b9f56,0x8eb955,0x328e62,0x41904f,0x9fc44d];
 // Secondary growth on the planted terraces and shorter pale beach lilies
 // embedded in the folds. Both are mesh surfaces in the original landscape.
 function flower(x:number,y:number,z:number,r:number,tone:number,a:number){
  const apricot=rgb(0xfbb646),pollen=vertex([x,y+.61*r,z],rgb(0xffed90));
  for(let k=0;k<5;k++){
   const theta=a+k*tau/5,dx=cos(theta),dz=sin(theta);
   const cream=rgb(tone),b=vertex([x+.21*r*dx,y+.21*r,z+.21*r*dz],apricot);
   let l=0,m=0,h=0;
   for(let j=0;j<4;j++){
    const u=j/3,w=r*(.041+.37*sin(u*2.81)),v=r*(.106+.903*u);
    const X=x+v*dx,Z=z+v*dz,H=y+r*(.194+.111*u+.206*sin(Math.PI*u));
    const c=mix(apricot,cream,.18+.82*u);
    const low=vertex([X-dz*w,H,Z+dx*w],mul(c,.86));
    const mid=vertex([X,H+r*.091,Z],c);
    const high=vertex([X+dz*w,H,Z-dx*w],mul(c,.938));
    if(j){tri(l,m,mid);tri(l,mid,low);tri(m,h,high);tri(m,high,mid);}
    else{tri(pollen,b,low);tri(pollen,high,b);}
    l=low;m=mid;h=high;
   }
  }
 }
 function canopy(x:number,y:number,z:number,r:number,key:number){
  const scale=[.96,.71,.28,0],dark=rgb(0x14595b),high=rgb(0x9cbe58);
  const count=15;
  const first=pos.length/3;
  for(let j=0;j<4;j++)for(let k=0;k<count;k++){
   const a=tau*k/count,arc=cos(5*a+key)*.15+sin(3*a-key)*.11;
   const d=r*scale[j]*(1+arc),light=clamp(.134+.171*j-.179*cos(a)-.108*sin(a)+arc);
   const Y=y+r*(.385+.197*j+.241*arc);
   const t=vertex([x+cos(a)*d,Y,z+.82*sin(a)*d],mix(dark,high,light));
   if(j){
    const h=first+j*count+(k+1)%count;
    idx.push(t-count,t,h-count,t,h,h-count);
   }
  }
  for(let j=0;j<13;j++){
   const a=j*2.39996+key,s=.25+.47*random(),b=r*s;
   blade(x+b*cos(a),y+r*(.87-.38*s),z+.76*b*sin(a),a+.22,r*(.41+.3*random()),.144*r,.202*r,.051*r,leaves[j%6],4);
  }
 }
 if(garden){
  // Coordinates above are now in the garden's 12-degree planting frame.
  // Leave the original path and all of the seven root/flower pairs open.
  for(let k=0;k<11;k++){
   const x=-1.231+k*.248,z=-1.898+.16*cos(k*1.44);
   canopy(x,.131,z,.394+random()*.19,k);
   const a=x+.163,h=.215+.135*random(),b=z+.193;
   for(let j=0;j<4;j++)flower(a+.071*cos(j*2.4),h+.073*random(),b+.063*sin(j*2.4),.038+.038*random(),j%2?0xfff6dc:0xffc257,k+j*.38);
  }
  for(const side of [-1,1]){
   for(let i=0;i<5;i++){
    const x=side*(.726+.176*i),z=1.741+.14*cos(i*1.13);
    canopy(x,.017,z,.31+.09*random(),side*i+.91);
    for(let j=0;j<3;j++)flower(x+.101*cos(j*2.3),.311+.018*j,z-.17+.062*sin(j*2.3),.058,j===2?0xffae71:0xfff1ba,i+j);
   }
   for(let i=0;i<7;i++){
    const x=side*(.815+.142*i),z=-1.281+.061*i;
    blade(x,.19,z,side<0?-.842:-2.62,.23,.051,.197,.041,leaves[i%6],5);
   }
  }
  const c=.9781476007338057,s=.20791169081775934;
  for(let i=0;i<pos.length;i+=3){
   const x=pos[i],z=pos[i+2];
   pos[i]=6.35+c*x-s*z;pos[i+2]=3.35+s*x+c*z;
  }
  return geo;
 }
 if(mainline){
  for(let j=0;j<10;j++){
   const x=.216+j*.261,z=8.807+.111*cos(j);
   canopy(x,.028,z,.307+.103*random(),j*.402);
  }
  for(const [x,z,t] of [[.53,9.351,.179],[.86,9.207,.138],[1.25,9.142,.14],[1.988,9.237,.15],[2.351,9.52,.131]]){
   const y=level(x,z)+t;
   for(let j=0;j<5;j++){
    const a=j*2.39996;
    flower(x+.098*cos(a),y+.047*sin(j),z+.079*sin(a),.031+.023*random(),j%2?0xffefc4:0xffb366,a);
   }
  }
 }
 for(const [x,z,s] of shrubs){
  const a=random()*tau;
  for(let j=0;j<10;j++){
   const len=s*(.51+.53*random());
   blade(x,level(x,z)-.004,z,a+j*2.39996,len,len*(.154+.052*random()),s*(.37+random()*.46),len*(random()-.5)*.35,leaves[j%6],5);
  }
 }
 for(let i=0;i<78;i++){
  const x=.21+random()*2.38,z=ridge(x)-.056+random()*.22;
  for(let j=0;j<5;j++){
   const l=.028+.053*random(),angle=(j+random())*1.256;
   blade(x,level(x,z)-.005,z,angle,l,l*.16,l*.93,0,j%3?0xbac969:0x71974a,2);
  }
 }
 // Arching palm fronds with separated leaflets at the two upper corners.
 function palm(x:number,z:number,angle:number,s:number){
  const dx=cos(angle),dz=sin(angle),height=level(x,z)+.38;
  blade(x,height,z,angle,s,.014,.17,0,0xb1b765,10);
  for(let j=0;j<13;j++){
   const t=.061+j*.069,arch=sin(t*Math.PI);
   const h=height+.17*(.62*t+.69*arch);
   for(const side of [-1,1]){
    const l=s*(.39-.19*t)*(.74+.31*arch);
    const tone=[0x208264,0x327e54,0x499858,0x77ae57][(j+(side+1))%4];
    blade(x+dx*t*s,h,z+dz*t*s,angle+side*(1.09-.51*t),l,.033*s,-.09,l*side*.13,tone,4);
   }
  }
 }
 palm(.19,8.98,.73,.76);palm(.29,8.80,.21,.72);
 palm(2.65,8.99,2.58,.82);palm(2.48,9.01,1.77,.57);
 // Small ridged scallop fans sit in the exposed sandy gaps.
 function shell(x:number,z:number,r:number,angle:number,pink:boolean){
  const y=level(x,z)+.003,cream=rgb(0xffedc4),low=rgb(pink?0xe28765:0xd6a26b);
  const o=vertex([x,y,z],low);
  let prev=0,rim=0;
  for(let j=0;j<=14;j++){
   const a=angle+1.8*(j/14-.5),k=j%2?1:.91;
   const inner=vertex([x+.62*r*cos(a),y+r*(k-.73),z+.62*r*sin(a)],mix(low,cream,j%2 ? .84 : .22));
   const tip=vertex([x+r*k*cos(a),y+r*.054,z+r*k*sin(a)],mul(cream,k));
   if(j){tri(o,prev,inner);tri(prev,rim,tip);tri(prev,tip,inner);}prev=inner;rim=tip;
  }
 }
 shell(.67,9.68,.077,2.34,true);shell(.79,9.635,.044,.60,false);
 shell(2.04,9.723,.062,-.26,true);shell(1.49,9.501,.05,1.38,false);
 if(offset)for(let i=2;i<pos.length;i+=3)pos[i]+=offset;
 return geo;
}
export class Dune{
 private node:Node;private mesh:Mesh;private material:Material;
 private dark=-1;
 constructor(hold:Node,private mainline=false,owned?:Node){
  const {width,height}=managedBoardViewport();
  const g=bank(width===402&&height===874,propNightWeight(),mainline,!!owned);
  const n=this.node=owned||new Node('TideDune');n.layer=hold.layer;if(!owned)hold.addChild(n);
  this.mesh=utils.createMesh(g,undefined,{calculateBounds:true});
  const mat=this.material=new Material();mat.initialize({effectName:'builtin-unlit',defines:{USE_VERTEX_COLOR:true},
   ...(mainline?{states:{rasterizerState:{cullMode:gfx.CullMode.NONE}}}:{})});
  if(mainline)this.grade(uiNightWeight());
  const r=n.addComponent(MeshRenderer);r.mesh=this.mesh;r.setSharedMaterial(mat,0);
  r.shadowCastingMode=MeshRenderer.ShadowCastingMode.OFF;r.receiveShadow=MeshRenderer.ShadowReceivingMode.OFF;
 }
 grade(w:number){
  if(!this.mainline||Math.abs(this.dark-w)<.004)return;
  this.dark=w;
  this.material.setProperty('mainColor',new Color(Math.round(255-99*w),Math.round(255-68*w),Math.round(255-16*w),255));
 }
 owns(n:Node){return this.node===n;}
 dispose(keepNode=false){this.node.active=false;if(!keepNode)this.node.destroy();this.mesh.destroy();this.material.destroy();}
}
