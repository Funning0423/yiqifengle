import type {NativeFeed} from './NativeFeed';
import {Color,EffectAsset,Material,MeshRenderer,Node,Texture2D} from 'cc';
import {GardenMesh,bud,glow,loft,mesh,ramp,roll,sparkle,tau,vertex,type Geo} from './GardenMesh';
import {anchors} from './SkyCourtData';
import {reducedMotion} from '../ui/UiPrefs';
import {courtLandmark,motionOnCourt} from './SkyCourtLandmarks';
import {canopy,courtSky,courtVapour,grove,observatories} from './SkyCourtCloudscape';

const X=anchors[24][0], Z=anchors[24][2], Y=anchors[24][1], step=anchors[1][0]-anchors[0][0];
const {cos,sin,pow}=Math;

/** Directional key and soft sky reflection baked onto the authored relief normals.
 * Never overwrite the source arrays. Special seals stay multiplied into the stone. */
export function courtRelief(g:{positions:number[];indices:number[];normals:number[];uvs:number[];colors?:number[]}){
 const colors:number[]=[];
 for(let i=0;i<g.normals.length;i+=3){
  const n=g.normals,x=n[i],y=n[i+1],z=n[i+2],q=i/3*4;
  const sun=Math.max(0,-.46*x+.83*y-.31*z);
  const moon=Math.max(0,.89*x+.34*y+.27*z);
  const rim=.125*pow(moon,3),lift=.65+.38*sun+.091*y;
  colors.push((g.colors?.[q]??1)*(lift+.55*rim),(g.colors?.[q+1]??1)*(lift+.79*rim),
   (g.colors?.[q+2]??1)*(lift+rim+.046*(1-y)),1);
 }
 return {...g,colors};
}

/** Build the plaza as one weathered surface. Flagstones are different sizes,
 * never keyed to the snap cells. The eight directions of the observatory
 * reappear faintly in the pavers. Work in court-local metres. */
const sat=(v:number)=>Math.max(0,Math.min(1,v));
const blend=(a:number,b:number,u:number)=>{
 const t=sat(u),l=1-t;
 return ((Math.round((a>>16)*l+(b>>16)*t)<<16)|(Math.round(((a>>8)&255)*l+((b>>8)&255)*t)<<8)|Math.round((a&255)*l+(b&255)*t));
};
function stone(x:number,z:number){
 const r=Math.hypot(x,z),a=Math.atan2(z,x),w=.41*sin(6*x+z)+.28*cos(8*z+x*2)+.21*cos(12*x-8*z);
 const edge=Math.max(Math.abs(x)+.058*sin(8*z-x),Math.abs(z)+.077*sin(5*x+z));
 const green=ramp((edge-1.59+.158*w)/.59);
 const rays=pow(Math.max(0,cos(a*8)),3)*ramp((1.735-r)/1.61);
 const sun=.5+.31*sin(x*2+z*1.3)+.18*sin(z*4.2-x*.62)+.115*w;
 const c=blend(0xb9cec1,0xf3e4c7,sun);
 return blend(blend(c,0xd2b479,rays*.337),blend(0x3e9386,0xa5ca6c,w*.52+.54),green);
}
function windward(){
 const g=mesh(),nx=78,nz=87;
 g.normals=[];g.uvs=[];
 // An irregular apron of flagstones over the imported carriage.
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
  const u=i/nx,v=j/nz;
  const x=(2*u-1)*(2.27+.081*sin(v*24)+.072*cos(v*32));
  const z=(2*v-1)*(2.214+.091*sin(u*18+v*3.3)+.057*cos(u*42+v));
  const l=sin(19*x+z*4)+cos(15*z-x*7),vein=sin(38*z+sin(6*x)+.31*sin(22*x));
  const m=vertex(g,X+x,Y+.0023+.00054*l,Z+z,stone(x,z),.984+.009*l+.01*vein);
  g.normals.push(.019*cos(x*11),1,.024*sin(12*z));g.uvs.push((x+1.925)/step,(z+1.925)/step);
  if(i&&j)g.indices.push(m,m-nx-1,m-1,m-1,m-nx-1,m-nx-2);
 }
 return g;
}
function parapet(g:Geo,shadow:Geo){
 const rand=roll(2401),p=mesh();
 // Pale, broken paving with a few very shallow engraved bands.
 const circle=(r:number,w:number,start:number,length:number,c:number,alpha:number)=>{
  let n=Math.ceil(r*length/.052);
  for(let j=0;j<=n;j++){
   const a=start+length*j/n,m=vertex(p,X+cos(a)*r,Y+.0046,Z+sin(a)*r,c,1,alpha);
   vertex(p,X+cos(a)*(r+w),Y+.0046,Z+sin(a)*(r+w),c,1,alpha);
   if(j)p.indices.push(m-2,m,m-1,m,m+1,m-1);
  }
 };
 for(let i=0;i<8;i++){
  const a=tau*i/8;
  circle(1.461,.026,a+.018,.754,0xd4af70,.51);circle(1.436,.009,a+.031,.725,0x688b83,.319);
  circle(.29,.057,a,.786,0xfce9be,.44);circle(.268,.017,a,.786,0xc29952,.52);
  const ray=(l:number,v:number,h:number,t:number)=>vertex(p,X+cos(a)*l-sin(a)*v,Y+.0045,Z+sin(a)*l+cos(a)*v,h,1,t);
  const tip=i%2?1.137:1.397;
  const m=ray(.343,0,0xe2ba77,.51);
  ray(.55,-.207,0xdeab6b,.55);ray(tip,0,0xd5b075,.57);
  ray(.34,0,0xf6e0a5,.57);ray(tip,0,0xf4d693,.57);ray(.55,.207,0xffe6a9,.69);
  p.indices.push(m,m+1,m+2,m+3,m+4,m+5);
  // Gentle joints within the original paving, unrelated to cell edges.
  for(let sign of [-1,1]){
   const u=ray(.55,sign*.207,0x976f56,.225),edge=tau/8*.25*sign;
   ray(.55,sign*.214,0x976f56,.225);
   ray(1.423*cos(edge),1.423*sin(edge),0xaea274,.31);
   ray(1.423*cos(edge),1.423*sin(edge)+.008*sign,0x999676,.31);
   p.indices.push(u,u+1,u+2,u+2,u+1,u+3);
  }
 }
 // A continuous moss skirt covers the rock shoulder. Breaks occur at the
 // two landings. The inner lip falls beneath the original paving surface.
 for(let side=0;side<4;side++){
  const n=54,axis=(s:number,d:number)=>[X+(side<2?s:side===2?d:-d),Z+(side>=2?s:side===1?d:-d)];
  const landing=(s:number)=>side===0?ramp((Math.abs(s+.627)-.159)/.194):
   side===1?ramp((Math.abs(s-.221)-.165)/.259):1;
  for(let j=0;j<7;j++)for(let i=0;i<=n;i++){
   const s=-2.285+4.57*i/n,w=.51*sin(5.1*s+side)+.24*cos(10.31*s-3.37*side)+.178*sin(17.3*s);
   const open=landing(s),fade=ramp((2.306-Math.abs(s))/.356);
   const taper=1-open*fade,bank=.066+.039*w+.016*sin(4.91*s+side);
   const base=[1.986,2.036,2.145,2.263,2.339,2.263,2.139][j];
   const d=base+.058*w+.079*taper+.039*cos(3.38*s+side);
   const height=[-.044,.013,.053,bank,bank*.757,-.082,-.336][j]-.086*taper;
   const [x,z]=axis(s,d),green=blend(0x509378,0xa7c86c,.53+.36*w+.175*cos(11*s));
   const c=[0x659881,0x84b170,green,blend(green,0xffe189,.136),0x62976b,0x99826e,0x5c6c89][j];
   const m=vertex(g,x,Y+height,z,c,.961+.067*cos(4*s+side)+.037*w);
   if(i&&j)g.indices.push(m,m-1,m-n-1,m-1,m-n-2,m-n-1);
  }
  const sites=[
   [-1.962,-1.46,.068,.724,1.13,1.94],[-1.968,-1.212,-.838,-.364,.773,1.633,2.01],
   [-1.61,-1.334,-.679,.17,.577,1.26,1.726],[-1.788,-1.194,-.933,-.237,.341,.838,1.604]
  ][side];
  for(let j=0;j<sites.length;j++){
   const s=sites[j],d=2.117+.08*rand(),[x,z]=axis(s,d);
   if(side===0&&(j===0||j===3||j===4)){
    grove(g,x,Y+.038,z,.279+.187*rand(),s*7);
    glow(shadow,x+.061,Y+.017,z+.128,.168,.118,0x30735f,.337);
   }
   if((j+side)%3===2){
    // Occasional exposed stone among the grasses, never a row of posts.
    const w=.124+.087*rand(),r=.086+.083*rand();
    loft(g,x,Y+.007,z,[[-.064,w,r,0x7b776c],[.029,w,r,0xaf996f],[.083,w*.76,r*.84,0xd7bd8f],
     [.107,w*.48,r*.487,0x9cb06d],[.108,0,0,0xbecd84]],9,s);
   }
   const bloom=rand()<.45?0xffddb0:rand()<.5?0xfff6e0:0xffae8e;
   for(let k=0;k<3;k++){
    const [xx,zz]=axis(s+(k-1)*(.052+.057*rand()),d+.076*rand()-.021);
    const h=.059+.049*rand(),r=.06+.053*rand();
    canopy(g,xx,Y+h,zz,side<2?r*1.27:r*.827,.046+r*.21,side<2?r*.89:r*1.235,
     k===1?0x257369:0x368267,k===1?0x8ac85b:0xabc964,j+.92*k);
    if(k===0||(k===1&&j%2===1)){
     // One folded, scalloped corolla reads as a flower at six pixels.
     const m=vertex(g,xx,Y+h+.087,zz,0xffc548);
     for(let l=0;l<8;l++){
      const a=l*tau/8+j,c=cos(a),s=sin(a),r=l%2?.022:.045;
      const v=vertex(g,xx+.014*c,Y+h+.074,zz+.014*s,bloom);
      vertex(g,xx+r*c,Y+h+(l%2?.078:.086),zz+r*s,bloom,l%2?.93:1.055);
      const next=l<7?v+2:m+1;
      g.indices.push(m,v,next,v,v+1,next,next,v+1,next+1);
     }
    }
   }
   glow(shadow,x+.019,Y+.009,z+.027,.18,.113,0x256a68,.23);
  }
 }
 return p;
}
/** The wind bridge meets the real pavers at the northern landing. A separate
 * set of piers leaves the near side of the terrace and vanishes in cloud. */
function crossings(g:Geo,shadow:Geo,water:Geo){
 const rand=roll(91);
 function plank(x:number,y:number,z:number,w:number,h:number,d:number,a:number,c:number){
  const first=g.positions.length,cs=cos(a),sn=sin(a);
  for(let j=0;j<8;j++){
   const u=((j&1)?1:-1)*w*.5,v=((j&2)?1:-1)*d*.5;
   vertex(g,x+cs*u-sn*v,y+((j&4)?0:-h),z+sn*u+cs*v,c,(j&4)?((j&1)?.97:1.026):.61);
  }
  for(const i of [4,6,5,5,6,7,0,1,4,1,5,4,2,3,6,3,7,6,0,2,4,2,6,4,1,3,5,3,7,5])g.indices.push(i+first/3);
 }
 function way(t:number,near:boolean){
  return near?[X+.245-.38*t+.103*sin(4.1*t),Y+.136-.28*t,Z+1.99+t*1.3]:
   [X-.59-.677*t+.109*sin(3.5*t),Y+.135+.637*t,27.57-.528*t];
 }
 for(const near of [false,true]){
  const count=near?15:13;
  for(let j=0;j<count;j++){
   const t=j/(count-1),[x,y,z]=way(t,near),[x1,_,z1]=way(t+1/count,near);
   const a=Math.atan2(-(x1-x),z1-z)+(near?0:Math.PI);
   plank(x,y,z,.312+rand()*.025,.062,near?.107:.084,a,j%3?0xd39a58:0xf3ce85);
   for(let side of [-1,1]){
    const px=x+.151*side*cos(a),pz=z+.151*side*sin(a);
    if(j%4===0||j===count-1){
     loft(g,px,y-.091,pz,[[0,.016,.016,0x854f33],[.205,.015,.015,0xb1683f],[.224,.022,.022,0xf3df9b],[.24,0,0,0xffeb94]],7);
    }
    plank(px,y+.104,pz,.022,.035,.136,a,0xae6836);
   }
  }
 }
 // Pairs of short marble columns mark the far stairs. Their green caps echo
 // the roof of the lookout. The rotating vane is parented to its own pivot.
 for(const [x,z,size] of [[-.24,-2.12,.75],[-1.08,-2.091,1],[1.616,-2.12,1.27],[-1.76,2.172,.68],[1.33,2.18,.66]]){
  const post=(v:number,w:number)=>[v*size,w,w];
  const p=X+x,q=Z+z;
  loft(g,p,Y,q,[[...post(0,.113),0xae8863],[...post(.143,.109),0xe9ce96],[...post(.19,.071),0xffefc7],
   [...post(.356,.06),0xf4ddbc],[...post(.391,.092),0xb88747],[...post(.427,.078),0xffe496],
   [...post(.537,.064),0xffef99],[...post(.548,.112),0xcc894d],[...post(.579,.096),0x286c72],
   [...post(.621,.051),0x5aa69a],[...post(.649,.029),0xe5a350],[...post(.682,0),0xffdf8a]],12);
  glow(shadow,p+.03,Y+.006,q+.029,.185,.127,0x40716b,.19);
 }
 for(let i=0;i<23;i++){
  const t=i/22,q=Z+2.167+t*.232,w=.091+.06*t;
  const m=vertex(water,X+.917-w+.006*sin(22*t),Y+.106-.612*t,q,0x77cbda,.98,.82*(1-t));
  vertex(water,X+.917+w+.006*cos(26*t),Y+.106-.612*t,q,0xe1faff,1,.73*(1-t));
  if(i)water.indices.push(m,m-1,m-2,m,m+1,m-1);
 }
}
/** The cool valley below the terrace. These surfaces stay under both the
 * drift and the paving and meet edge to edge, including the two corners. */
function border(){
 const g=mesh();
 for(const [x0,x1,z0,z1] of [[-3.3,3.3,31.594,35.4],[-3.3,-1.981,27.584,31.594],
  [1.981,3.3,27.584,31.594],[-3.3,3.3,26.72,27.584]]){
  const n=10,m=7;
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const x=x0+i*(x1-x0)/n,z=z0+j*(z1-z0)/m;
   const wave=.47+.207*cos(x*1.46+z*.91)+.173*sin(2.321*x+z*3.05)+.081*cos(6.33*z-.73*x);
   const c=blend(0x819bc5,0xc0d4e7,wave);
   const k=vertex(g,X+x,.071,z,c);
   if(i&&j)g.indices.push(k,k-1,k-n-1,k-1,k-n-2,k-n-1);
  }
 }
 return g;
}
export class SkyCourtGarden extends GardenMesh {
 private cloud:Node;
 private carriers:Node[]=[];
 carry(col:number,x:number,y:number,z:number,size:number){
  const n=this.carriers[col];if(!n)return;
  n.active=size>.01;
  if(!n.active)return;
  n.setPosition(x,Y+.62*y,z-.035);
  n.setScale(size,size,size);
 }
 releaseClouds(){for(const n of this.carriers)n.active=false;}
 private glimmer:Node;
 private marker:Node;
 private turn=-1;
 private oldTurn=0;
 private changeAt=-10;
 private still=reducedMotion();
 private get markerIndex(){return this.index>=9&&this.index<=12?this.index:9;}
 private progress(t:number){return this.oldTurn+(Math.max(0,this.turn)-this.oldTurn)*ramp((t-this.changeAt)/1.22);}
 steps(actions:number){
  if(!Number.isInteger(actions)||actions<0||this.turn===actions)return;
  this.still=reducedMotion();
  this.oldTurn=this.turn<0||actions<this.turn?actions:this.progress(this.t);
  this.turn=actions;this.changeAt=this.t;
 }
 constructor(deck:Node,fx:EffectAsset,mask:Texture2D,textures:readonly Texture2D[],fruits:Material[],rise=0,private index=9,private feed?:NativeFeed){
  super(deck,'云庭·望风台');this.group.setPosition(0,rise,0);
  try{
   for(const m of fruits)this.tone(m,[1.25,1.2,1.16],[1.09,1.09,1.21]);
   const tile=new Material();this.assets.push(tile);
   tile.initialize({effectAsset:fx,defines:{USE_VERTEX_COLOR:true}});
   tile.setProperty('skyPulseMask',mask);tile.setProperty('skyMoss',textures[6]);tile.setProperty('skyRoots',textures[7]);
   tile.setProperty('roughness',.69);
   tile.setProperty('emissive',new Color(50,82,103,255));
   this.tone(tile,[.96,.94,.96],[2.6,2.47,2.12],'albedoScale');
   this.tone(tile,[.41,.37,.29],[.8,.89,.98],'emissiveScale');
   this.attach('观星台·彩石',windward(),tile);
   const banks=mesh(),ambient=mesh(),veil=mesh(),marks=parapet(banks,ambient);
   crossings(banks,ambient,veil);
   const cast=border(),cloud=mesh(),stone=mesh(),a=mesh(),motes=mesh(),rand=roll();
   courtVapour(cast,cloud);observatories(stone,a,ambient);
   const site=this.markerIndex;
   const locals=courtLandmark(site,stone,a,ambient);
   this.marker=this.paint(['云阶·折翼','星门·星盘','云庭·飞花','启程·小气球'][site-9],locals,[1.05,1.01,.98],[.85,.925,1.14]).node;
   this.paint('石阶和灯桥',banks,[1.035,1.03,.973],[.48,.64,.84]);
   this.paint('旧观测刻纹',marks,[1.015,1.012,.972],[.471,.594,.825],1,2);
   this.paint('花荫',ambient,[.94,.87,1],[.36,.49,.74],1,3);
   this.paint('瀑沫',veil,[1,1,1],[.49,.83,1.03],2,5);
   this.paint('天边余光',courtSky(),[1,1,1],[.084,.147,.318]);
   for(let j=0;j<37;j++){
    const z=j<22?25.71+rand()*1.56:31.91+rand()*1.29,x=X+4.9*(rand()-.5),r=.012+.028*rand();
    const y=j<22?1.08+.56*rand():1.06;
    sparkle(motes,x,y,z,r,1.56*r,j%2?0xffedb6:0xebfff5,.87,-.41);
    if(j%4===0)glow(motes,x,y,z,r*3.21,r*3.21,0xffefc7,.19);
   }
   this.paint('云壑',cast,[1,.99,1],[.23,.33,.53]);
   this.cloud=this.paint('漫过台阶的云',cloud,[1.01,1,1],[.239,.381,.59]).node;
   this.paint('远方的观风塔',stone,[1.05,1.01,.98],[.74,.79,.99]);
   this.paint('塔灯',a,[.42,.42,.39],[1.49,1.18,.99],2,10);
   this.glimmer=this.paint('星砂',motes,[.57,.54,.5],[1.2,1.2,1.16],2,13).node;
   if(this.feed){
    // One small shared mesh and material. Never part of the board hit map.
    const puff=mesh();
    bud(puff,-.13,-.012,.024,.132,.047,.119,0xdbebff);
    bud(puff,.139,-.009,.011,.115,.041,.126,0xfff6ea);
    bud(puff,0,0,-.038,.162,.064,.151,0xfffdf7);
    const first=this.paint('CloudLift-0',puff,[1,.99,.98],[.41,.57,.81],1,4).node;
    first.active=false;this.carriers.push(first);
    const r=first.getComponent(MeshRenderer)!;
    for(let i=1;i<7;i++){
     const n=new Node('CloudLift-'+i);n.active=false;n.layer=first.layer;this.group.addChild(n);
     const a=n.addComponent(MeshRenderer);a.mesh=r.mesh;a.setSharedMaterial(r.getSharedMaterial(0)!,0);a.priority=4;
     a.shadowCastingMode=MeshRenderer.ShadowCastingMode.OFF;
     a.receiveShadow=MeshRenderer.ShadowReceivingMode.OFF;this.carriers.push(n);
    }
   }
   this.load();
  }catch(e){this.dispose();throw e;}
 }
 protected drift(t:number){
  if(this.still)t=0;
  motionOnCourt(this.markerIndex,t,this.still?0:this.progress(t),this.marker);
  const gust=this.feed?.gust??0;
  this.cloud.setPosition(.098*sin(.342*t),.022*sin(.7*t)+.027*gust,.085*gust);
  this.glimmer.setPosition(.047*cos(.48*t),.033*sin(1.23*t),.032*cos(.625*t));
 }
}
