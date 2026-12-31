import {Material,Mesh,MeshRenderer,Node,utils,Vec3} from 'cc';
import {propNightWeight} from '../world-r2/IslandPropsLayout';
import {uiNightWeight} from '../ui/NightTint';

const sat=(v:number)=>v<0?0:v>1?1:v;
const smooth=(v:number)=>{v=sat(v);return v*v*(3-2*v);};
const mix=(a:number,b:number,u:number)=>a+(b-a)*u;
const {sin,cos,abs}=Math;
const start=12.05,end=14.5,width=2.8,columns=128;

// The crab and its contact shadow sample the same sandbar as the visible shore.
// The first few centimetres join the bottom of the imported board, below the fruit.
export function surfGround(x:number,z:number) {
 return -.694-.049*(z-start)+.003*cos(6*x-4.1)+.002*sin(9*x+4*z)
   -.109*(1-smooth((z-start)/.126));
}

// Extra rings on both sides of the moving wet edge keep the foam crisp even
// on a high-DPI phone. The last ring is anchored in open water.
const beachRows=6;
const offsets=[-.043,-.024,-.012,-.006,0,.007,.014,.022,.032,.045,.062,.083,.11,.143,.181,
 .224,.273,.326,.384,.446,.512,.584,.662,.746,.836,.936,1.05,1.2,1.4,1.64];
const stride=beachRows+offsets.length+1;
const foam=124,drops=36,facets=67,stars=7,grains=115;
const glints=foam+drops+facets+stars+grains;
type Geo={positions:Float32Array;colors:Float32Array;indices16:Uint16Array;minPos:Vec3;maxPos:Vec3};
type Part={node:Node;mesh:Mesh;mat:Material;r:MeshRenderer};
function geo(v:number,i:number):Geo {
 return {positions:new Float32Array(v*3),colors:new Float32Array(v*4),indices16:new Uint16Array(i),
  minPos:new Vec3(-.08,-.9,start),maxPos:new Vec3(width+.08,-.48,end+.02)};
}
function waterGrid(){
 const g=geo((columns+1)*stride,6*columns*(stride-1));
 let n=0;
 for(let x=0;x<columns;x++)for(let j=0;j<stride-1;j++){
  const a=x*stride+j,b=a+stride;
  for(const v of [a,a+1,b,a+1,b+1,b])g.indices16[n++]=v;
 }
 return g;
}
const vertices=9;
function glintGrid(){
 const g=geo(vertices*glints,24*glints);
 let n=0;
 for(let k=0;k<glints*vertices;k+=vertices)for(let j=0;j<8;j++){
  g.indices16[n++]=k;g.indices16[n++]=k+1+((j+1)%8);g.indices16[n++]=k+1+j;
 }
 return g;
}
function attach(parent:Node,name:string,g:Geo,transparent:boolean):Part {
 const node=new Node(name);node.active=false;node.layer=parent.layer;parent.addChild(node);
 const mat=new Material();let mesh:Mesh|null=null;
 try{
  mat.initialize({effectName:'builtin-unlit',technique:transparent?1:0,defines:{USE_VERTEX_COLOR:true}});
  mesh=utils.MeshUtils.createDynamicMesh(0,g,undefined,{
   maxSubMeshes:1,maxSubMeshVertices:g.positions.length/3,maxSubMeshIndices:g.indices16.length
  });
  const r=node.addComponent(MeshRenderer);r.mesh=mesh;r.setSharedMaterial(mat,0);
  r.shadowCastingMode=MeshRenderer.ShadowCastingMode.OFF;r.receiveShadow=MeshRenderer.ShadowReceivingMode.OFF;
  node.active=true;return {node,mesh,mat,r};
 }catch(e){node.destroy();mesh?.destroy();mat.destroy();throw e;}
}
function release(p:Part|null){
 if(!p)return;
 p.node.active=false;p.node.destroy();p.mat.destroy();p.mesh.destroy();
}
function upload(part:Part,g:Geo){
 part.mesh.updateSubMesh(0,g);part.r.onGeometryChanged();
}
const dx=[0,1,.707,0,-.707,-1,-.707,0,.707],dz=[0,0,.707,1,.707,0,-.707,-1,-.707];
const hash=(n:number)=>{const s=sin(n*13.185+7.2)*9167.183;return s-Math.floor(s);};
// The displacement of the surface is shared by the whitecap and the glints.
function height(x:number,z:number,d:number,t:number,hit:number){
 const u=smooth(d/.105),swash=surfGround(x,z)+.013*smooth((d+.006)/.021)*(1-smooth((d-.015)/.056));
 const swell=.009*sin(z*14+t*2.4+1.3*sin(4*x+.6*t))+.004*cos(24*z-6*x+3*t);
 return mix(swash,-.711+swell,u)+hit*.024*smooth((d+.05)/.095)*(1-smooth((d-.14)/.39));
}

/** Two batched, depth-tested surfaces in the native playfield, with no camera,
 * collider, timers or gameplay state. The undisturbed sea stays underneath. */
export class Surf {
 private readonly water=waterGrid();
 private readonly sparkle=glintGrid();
 private readonly lanes=new Float32Array(7);
 private readonly front=new Float32Array(columns+1);
 private readonly impacts=new Float32Array(columns+1);
 private readonly flecks=Array.from({length:glints},(_,i)=>({
  x:.075+2.65*hash(i+9),u:hash(i+487),v:hash(i+951),w:hash(i+1301)
 }));
 private surface:Part|null=null;
 private highlights:Part|null=null;
 private time=0;
 private wait=0;
 private dead=false;
 constructor(hold:Node,private mainline=false){
  try{
   this.paint();
   this.surface=attach(hold,'TideShallows',this.water,false);
   this.highlights=attach(hold,'TideSpindrift',this.sparkle,true);
  }catch(e){this.dispose();console.warn('Surf unavailable',e);}
 }
 owns(n:Node){return this.surface?.node===n||this.highlights?.node===n;}
 wave(i:number,amp:number){
  if(!this.dead&&Number.isInteger(i)&&i>=0&&i<7&&Number.isFinite(amp))this.lanes[i]=sat(amp);
 }
 private paint(){
  const t=this.time,night=sat(this.mainline?uiNightWeight():propNightWeight()),p=this.water.positions,c=this.water.colors;
  for(let i=0;i<=columns;i++){
   const x=width*i/columns;
   let hit=0;
   for(let k=0;k<7;k++)hit+=this.lanes[k]*smooth(1-abs(x-.48-k*.29)/.34);
   hit=this.impacts[i]=sat(hit);
   // The left headland shelters the crab even at the peak of a board wave.
   const shelter=1-smooth((abs(x-.69)-.333)/.39);
   const swell=sin(1.52*t+.97*x+.57*sin(4.7*x-.63*t));
   const curl=.018*sin(13*x+.85*t)+.008*sin(31*x-1.61*t)+.004*cos(63*x+2*t);
   const lip=this.front[i]=mix(12.287+.061*swell+.041*cos(5*x+.7)-.044*hit,
    12.476+.04*swell-.018*hit,shelter)+curl;
   const froth=.62+.18*sin(19*x-t*1.8)+.13*sin(48*x+t*1.55)+.07*cos(83*x-1.9*t);
   const shelf=.05*sin(4.9*x)+.016*cos(11*x);
   const ridges=.025*cos(x*8)+.011*cos(x*26);
   const phase=1.7*sin(4.6*x+.56*t)+.63*cos(12*x-t*.82);
   for(let j=0;j<stride;j++){
    const k=i*stride+j,a=k*3,b=k*4;
    const z=j<beachRows?mix(start,lip-.043,j/beachRows):
      j===stride-1?end:lip+offsets[j-beachRows];
    const d=z-lip;
    p[a]=x;p[a+1]=height(x,z,d,t,hit);p[a+2]=z;
    let red:number,green:number,blue:number;
    if(d<-.0001){
     // Match the imported bed's world-space sand palette. A narrow dark
     // meniscus sits between the wet sand and the rolling crest.
     const wet=sat((z-11.62+shelf)*1.4);
     const gleam=smooth((d+.105)/.083)*(.56-.32*swell);
     const u=1.7*cos(48*(z+ridges))+1.1*cos(37*z+11*x)+2*sin(27.1*k)-22*smooth((d+.024)/.021);
     // The first row shares the bed finish at the same world coordinates.
     const sheen=smooth((z-start)*6.2);
     red=207+u-54*wet+(18-16*gleam)*sheen;
     green=162+u-39*wet+(22+7*gleam)*sheen;
     blue=108+u*.86-21*wet+(29+28*gleam)*sheen;
     if(this.mainline){
      red=(red+8)*(1-.23*night)-16*gleam;
      green=(green+10)*(1-.14*night)+9*gleam;
      blue=(blue+11)*(1-.02*night)+18*gleam;
     }
    }else{
     // Sunlit sand visible through shallow water, then a deeper blue channel.
     const f=sin(21*z+phase+2.36*t),h=cos(12*x+8*z-.97*t+f);
     const depth=d+.047*f+.034*h;
     const inner=smooth((depth+.05)/.43),outer=smooth((depth-.19)/1.03);
     const ripple=sin(36*z+phase+2.97*t+1.28*h);
     const ray=cos(25*x-13*z+1.1*t+1.53*f);
     const caustic=1-smooth(abs(ripple+.69*ray+.28*h)/.32);
     const light=(7*f+4*h+3*ripple+caustic*(12+6*h))*(1-.45*outer);
     const second=smooth((f-.65)/.35)*smooth((h+.13)/.91)*smooth((d-.05)/.12);
     red=172-144*inner-19*outer+light;
     green=227-36*inner-83*outer+light;
     blue=193+4*inner-37*outer+light*.8;
     const crest=smooth((d+.006)/.011)*(1-smooth((d-.004)/(.021+.044*froth)));
     const lace=smooth((ray+.28*ripple-.10)/.98)*(1-smooth((d-.017)/.11));
     const whitening=sat((.78+.27*froth)*crest+.49*lace+.29*second+hit*.22*(1-smooth(d/.27)));
     red=mix(red,253,whitening);green=mix(green,255,whitening);blue=mix(blue,244,whitening);
     const dusk=night*(.53+.47*smooth(d/.26));
     red*=1-.57*dusk;green*=1-.41*dusk;blue*=1-.23*dusk;
     if(this.mainline){
      // Oblique sky reflection, stronger in troughs between the outer foam
      // and the swell. Keep the strongest strip right of the tool tray.
      const clean=1-whitening;
      const beam=smooth(1-abs(x-2.065+.19*(z-12.56)+.053*f)/.53);
      const lobe=beam*beam*smooth((d-.013)/.21);
      const grain=smooth((ray*.72+ripple*.68+.46*h-.32)/.92);
      const sun=lobe*(.21+.42*grain+.32*caustic);
      red=mix(red,255-51*night,sun*.80);
      green=mix(green,250,sun*.91);
      blue=mix(blue,255,sun*.92);
      red+=clean*(caustic*17+7*outer);
      green+=clean*(caustic*23+11*(1-night)-outer*night*14);
      blue+=clean*(caustic*23+10+6*night);
      // Foam rims retain the cool light of the sky at night.
      red+=whitening*night*31;green+=whitening*night*19;blue+=whitening*night*13;
     }
    }
    c[b]=sat(red/255);c[b+1]=sat(green/255);c[b+2]=sat(blue/255);c[b+3]=1;
   }
  }
  this.details(t,night);
 }
 private details(t:number,night:number){
  const p=this.sparkle.positions,c=this.sparkle.colors;
  for(let i=0;i<glints;i++){
   const q=this.flecks[i],u=q.u,v=q.v,w=q.w;
   const sand=i>=foam+drops+facets+stars,flare=!sand&&i>=foam+drops+facets;
   const drift=sin(1.5*t+23*w+5*q.x);
   const reflected=this.mainline&&i>=foam+drops&&!sand&&i%2===1;
   const x=(reflected?2.045+.43*(v+w-1)-.14*(u-.44):q.x)+(sand?0:.019*drift),col=x*columns/width,k=Math.floor(col);
   const lip=mix(this.front[k],this.front[k+1],col-k),hit=mix(this.impacts[k],this.impacts[k+1],col-k);
   let d:number,y=0,rx:number,rz:number,alpha:number,edge=.12;
   let red=1-.2*night,green=1-.08*night,blue=.95;
   if(i<foam){
    // Bubbles stretch along the lip and split into a trail of small pearls.
    d=.005+.106*u*u+.018*drift;
    rx=(.004+.014*v)*(.87+.23*drift);rz=rx*(.47+.48*w);
    alpha=(.51+.46*sin(t*(1.5+w)+33*v))*(1-.47*u)+.15*hit;edge=.45;
   }else if(i<foam+drops){
    const phase=(w+t*(.38+.36*v))%1,air=4*phase*(1-phase);
    d=.017-phase*(.025+.032*u);
    y=air*(.019+.026*v+.026*hit);
    rx=rz=.002+.006*w;
    alpha=air*(.44+.37*u+.18*hit);edge=.4;
   }else if(!sand){
    d=.093+1.03*u+.028*drift;
    const glimmer=.5+.5*cos((1.65+w)*t+v*27);
    if(flare){
     alpha=glimmer**6;rx=(.018+.024*v)*(.36+.64*alpha);rz=rx*1.18;edge=.04;
    }else{
     rx=(.016+.072*w)*(.65+.35*drift);rz=.003+.006*v;
     alpha=(.11+.55*glimmer**2)*(1-.43*u);edge=.03;
     if(reflected){
      rx*=1.46;rz*=1.39;alpha=(.27+.72*glimmer*glimmer)*(.96-.33*u);
      red=1;green=.96;blue=.80+.20*night;
     }
    }
   }else{
    // These grains never slide when the water retreats.
    d=start+.024+u*.35-lip;
    rx=.0016+.0031*v;rz=rx*(.66+.37*w);
    alpha=(.33+.41*v)*(1-smooth((d+.031)/.024));edge=.72;
    if(w<.58){red=.53;green=.32;blue=.17;}else{red=1;green=.95;blue=.77;}
   }
   const z=lip+d;
   y+=height(x,z,d,t,hit)+(sand ? .0028 : .006);
   for(let j=0;j<vertices;j++){
    const k=i*vertices+j,a=3*k,b=4*k,scale=flare&&j%2===0 ? .19 : 1;
    p[a]=x+rx*dx[j]*scale;p[a+1]=y;p[a+2]=z+rz*dz[j]*scale;
    c[b]=red;c[b+1]=green;c[b+2]=blue;c[b+3]=sat(alpha)*(j===0?1:edge);
   }
  }
 }
 tick(dt:number){
  if(this.dead||!Number.isFinite(dt)||dt<=0||!this.surface||!this.highlights)return;
  this.time+=Math.min(.085,dt);this.wait+=dt;
  if(this.wait<1/30-.0001)return;
  this.wait=Math.max(0,this.wait-1/30)%(1/30);
  try{this.paint();upload(this.surface,this.water);upload(this.highlights,this.sparkle);}
  catch(e){this.dispose();console.warn('Surf stopped',e);}
 }
 dispose(){
  if(this.dead)return;
  this.dead=true;release(this.highlights);release(this.surface);this.surface=this.highlights=null;
 }
}
