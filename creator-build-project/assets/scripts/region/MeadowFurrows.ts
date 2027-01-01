import {meadowTurf} from './MeadowTurf';
import {reducedMotion} from '../ui/UiPrefs';
import {Color,gfx,isValid,Material,MeshRenderer,Node,utils,Vec3} from 'cc';
import {Batch,random,clamp,type P} from './SailHarbourCraft';
import {clearLandingGrass} from './SailArt';
import {onPloughedLand,crown,soilPoint,plotX,plotY,step,type MeadowHeight} from './SummerField';
import {uiNightWeight} from '../ui/NightTint';

export function trimPlot(land:Node,disposers:Array<()=>void>){
 for(const r of land.getComponentsInChildren(MeshRenderer)){
  if(!/^meadow_(grass|flower)_instances/.test(r.node.name))continue;
  const shared=r.mesh;
  if(!shared||!clearLandingGrass(r,land,onPloughedLand))continue;
  const local=r.mesh;
  if(local&&local!==shared)disposers.push(()=>{if(isValid(r,true)&&r.mesh===local)r.mesh=shared;local.destroy()});
 }
}

// Seven shallow seed drills follow the imported slope. There is deliberately
// no base plate. Outside the loosened soil the visible surface is env_meadow.
export function plantFurrows(parent:Node,terrain:MeadowHeight,journey=false){
 const g=new Batch(),rnd=random(37201),half=step*3,rows=7;
 const at=(x:number,y:number,h:number)=>soilPoint(plotX+x,plotY+y,h,terrain);
 const {sin,cos,abs,exp,min,max,PI}=Math;
 const smooth=(v:number)=>{const u=clamp(v);return u*u*(3-2*u)};
 const randomAt=(i:number,j:number)=>{
  const k=sin(i*114.183+j*52.33)*43758.523;return k-Math.floor(k);
 };
 function noise(x:number,y:number){
  const a=Math.floor(x),b=Math.floor(y),u=smooth(x-a),v=smooth(y-b);
  return (1-v)*((1-u)*randomAt(a,b)+u*randomAt(a+1,b))+
         v*((1-u)*randomAt(a,b+1)+u*randomAt(a+1,b+1));
 }
 // Discontinuous ends, mixed bands of dry gold, exposed loam and translucent
 // yellow grass. A patch is free to end well before the last planting place.
 const c0=0xb19248,c1=0xa3c95a;
 function paint(x:number,y:number,j:number){
  const f=x/step,seed=Math.round(f);
  const core=x-seed*step;
  const bend=(2.15*sin(x*.067+j*2)+1.7*cos(x*.097+j*.85)+1.1*sin(x*.26+j*1.3));
  const across=y-bend;
  const patch=noise(x*.034+17*j,j*2+y*.043),detail=noise(x*.121+j*3,y*.177);
  const rough=.37*noise(x*.32,y*.567+11*j)+.63*detail;
  const end=smooth((half+14+11*sin(j*7+Math.sign(x)*1.3)+5*sin(.28*y+j)-abs(x))/22);
  const pocket=exp(-core*core/207-y*y/128);
  const furrow=smooth((6+9*patch+5*(rough-.36)-abs(across))/8);
  const dry=clamp((.85*furrow+.47*pocket)*end);
  const top=clamp(.6*pocket+furrow*.58);
  const grit=.87+.20*detail+.10*rough-.065*pocket-.07*sin(y*.34);
  const k=smooth((.77-patch)*1.45+.32*rough+.36*(1-furrow));
  const mix=(n:number)=>Math.round(((c0>>n)&255)*(1-k)+((c1>>n)&255)*k);
  const color=(mix(16)<<16)|(mix(8)<<8)|mix(0);
  // A dry drill breaks into smaller green islands near each end.
  // Keep the raw grass coming through both the headland and the rows.
  const fray=journey?0:smooth((abs(x)-half+14)/25)*smooth((half+23-abs(x)+rough*6)/17);
  const island=noise(x*.048+j*2.781,(y+j*step)*.052);
  const tuft=smooth((island+.312*detail-.464)*2.41);
  const softness=clamp(.247*furrow+.648*pocket+.218*tuft);
  const opacity=clamp(dry*(.29+.246*patch+.115*rough)*softness+
   .18*tuft*fray*furrow*(1-dry));
  const height=.038+(crown-.038)*top;
  return {color,grit,opacity,height};
 }
 const cols=112;
 for(let j=0;j<rows;j++){
  const center=(j-3)*step;
  for(let n=0;n<=16;n++){
   const y=(n-8)*(step/16);
   for(let i=0;i<=cols;i++){
    const x=(i/cols*2-1)*(half+28);
    const {height,color,grit,opacity}=paint(x,y,j);
    const v=at(x,y+center,height);
    // The journey shows fresh growth between the original meadow blades.
    // The tilled marks break apart between pieces even within one row.
    const wash=journey?opacity*.123:opacity;
    const idx=g.v(...v.point,color,grit,(n===0||n===16||i===0||i===cols)?0:wash);
    if(i&&n)g.quad(idx-cols-2,idx-1,idx,idx-cols-1);
   }
  }
 }
 // A scatter of small pockets, some inside the former edge and some
 // outside. Follow the same low patch of sod as the nearest blade; do
 // not enumerate all four edges as though a fence were being planted.
 if(!journey){
  const seed=random(27457);
  for(let i=0;i<94;i++){
   const x=(seed()*2-1)*(half+32),y=(seed()*2-1)*(half+37);
   const j=max(-3,min(3,Math.round(y/step)));
   const col=max(-3,min(3,Math.round(x/step)));
   const dist=Math.hypot(x-col*step,y-j*step);
   if(dist<14.8||x< -half-23||abs(y)>half+30)continue;
   const reach=3.43+seed()*10.21;
   const size=1+seed()*2.853,angle=.39*sin(x*.126)+.48*(seed()-.5);
   const a=cos(angle),b=sin(angle);
   const strength=.077+.144*seed(),tone=seed()<.38?0xa38937:0x7fa83d;
   for(let u=0;u<10;u++){
    const t=u/9,w=sin(PI*t)**.69,d=reach*(2*t-1);
    for(let n=0;n<5;n++){
     const v=n/4,r=(2*v-1)*size*w+.74*cos(t*4.1+i);
     const X=x+d*a-b*r,Y=y+d*b+a*r;
     const point=at(X,Y,.058+.026*w).point;
     const ink=[0x739641,tone,0x769742,0xc7d759,0xbada51][n];
     const e=g.v(...point,ink,.796+.167*seed(),strength*w*sin(v*PI));
     if(u&&n)g.quad(e-6,e-1,e,e-5)
    }
   }
  }
 }
 
 // Fine blades grow in loose pockets between drill lines. The blades bend
 // toward the same breeze as the long native grass. No blades in the hit area.
 // Keep the broad wash static. Only the stems need uploads while a finger
 // brushes past, and the roots stay planted through the spring return.
 const grass=new Batch(),leaves=Array.from({length:49},()=>[] as Array<{off:number,l:number,gain:number}>);
 const seedling=(g:Batch,owner:number,gain:number,p:P,w:number,height:number,b:number,tip:number,lush:number)=>{
  leaves[owner].push({off:g.positions.length+6,l:height,gain});
  const [x,y,z]=p;
  const hue=lush>.65?0x7ab142:0x599238;
  const a=g.v(x-w*.5,y,z,hue,.86,.54),a1=g.v(x+w*.5,y,z,hue,.95,.56);
  const b1=g.v(x+b*.29-w*.37,y+height*.55,z+.09*b,tip,.91,.85);
  const b2=g.v(x+b*.29+w*.37,y+height*.55,z+.09*b,tip,.97,.85);
  const c=g.v(x+b,y+height,z+.22*b,tip,.971,.66);
  g.quad(a,a1,b2,b1);g.indices.push(b1,b2,c);
 };
 for(let n=0;n<488;n++){
  const x=(rnd()*2-1)*(half+32),y=(rnd()*2-1)*(half+33);
  const r=Math.round(y/step);
  const d=Math.hypot(x-Math.round(x/step)*step,y-r*step);
  if(d<19||rnd()>.88)continue;
  const j=r+3,center=r*step,sz=.55+rnd()*.76;
  const count=2+Math.floor(rnd()*5),c=rnd()<.7?0xbbd94b:0xf1de69;
  for(let k=0;k<count;k++){
   const u=x+(rnd()-.5)*9,v=y+(rnd()-.5)*3.5;
   const lift=j>=0&&j<7&&abs(v-center)<step*.5?paint(u,v-center,j).height:.024;
   const {point:p,pitch:w}=at(u,v,lift+.013);
   const l=w*(2.1+rnd()*3.7)*sz;
   const col=max(-3,min(3,Math.round(u/step))),row=max(-3,min(3,Math.round(v/step)));
   const gain=clamp((42-Math.hypot(u-col*step,v-row*step))/19);
   seedling(grass,7*(row+3)+col+3,gain,p,w*(.58+rnd()*.63),l,l*(.14+rnd()*.41),c,rnd());
  }
 }
 if(!journey){
  const sprig=random(176);
  for(let i=0;i<136;i++){
   // Break the seam with drifts of short green stems. Clip against
   // individual landings and the road, not the outside of a rectangle.
   const u=(sprig()*2-1)*(half+39),v=(sprig()*2-1)*(half+41);
   const z=max(abs(u),abs(v));
   if(z<half-12||u< -half-25||noise(u*.07,v*.047)<.283)continue;
   const count=3+Math.floor(sprig()*6),lean=sprig()*.335;
   for(let k=0;k<count;k++){
    const x=u+(sprig()-.5)*17,y=v+(sprig()-.5)*11;
    const col=max(-3,min(3,Math.round(x/step))),row=max(-3,min(3,Math.round(y/step)));
    const d=Math.hypot(x-col*step,y-row*step);
    if(x< -half-25||d<19.6||d>41.7)continue;
    const t=at(x,y,.078),l=t.pitch*(1.9+sprig()**1.29*5.3);
    seedling(grass,7*(row+3)+col+3,clamp((46-d)/22),t.point,t.pitch*(.51+.56*sprig()),
     l,l*(lean-.065+.27*sprig()),sprig()>.291?0xa7cb4e:0xcede6a,sprig());
   }
  }
 }
 // The hill comes close to the lens below the last drill. Sparse
 // curved tips give this nearer slope its own scale without a hedge.
 // Place the roots once on the imported terrain. They share the fixed
 // soil batch, so dragging a seedling never resends the foreground.
 if(!journey){
  const drop=random(751174);
  for(let group=0;group<63;group++){
   const u=6+drop()*378,v=716+drop()*135;
   if(Math.hypot((u-195)*.87,v-746)<42||noise(u*.014,v*.029)<.358)continue;
   const blades=6+Math.floor(9*drop());
   const hue=drop()>.46?0x9bc854:0x81bc5a;
   const h=(.67+.64*drop())*(.84+.0018*(v-716));
   const leaning=.331+.225*drop();
   for(let j=0;j<blades;j++){
    const a=drop(),t=at(u-14+28*a-plotX,v-5*a+6*drop()-plotY,.006);
    const [x,y,z]=t.point,p=t.pitch;
    const l=h*(2.4+5.14*drop())*p*(.37+.63*sin(PI*a));
    const w=p*(.274+.331*drop()),b=l*(leaning+.161*drop());
    const tone=drop()>.893?0xcece59:hue;
    for(let i=0;i<=3;i++){
     const f=i/3,seam=w*(1-.817*f*f);
     const r=x+b*f*(.21+.79*f),c=z+.073*b*f;
     const alpha=[.186,.55,.63,.191][i];
     const off=g.v(r-seam,y+l*f,c,i?tone:0x438735,.89+.059*f,alpha);
     g.v(r+seam,y+l*f,c,i?tone:0x52883d,.958+.091*f,alpha);
     if(i)g.quad(off-2,off-1,off+1,off)
    }
   }
  }
 }
 // A few daisies settle into the unploughed areas. No outline or fences.
 for(let j=0;j<65;j++){
  const x=(2*rnd()-1)*(half+30),y=(2*rnd()-1)*(half+42);
  if(Math.hypot(x-step*Math.round(x/step),y-step*Math.round(y/step))<20.8&&abs(y)<half+20)continue;
  const r=Math.round(y/step),v=y-step*r;
  const lift=abs(r)<=3?paint(x,v,r+3).height:.03;
  const {point:p,pitch:w}=at(x,y,lift+.012);
  const h=w*(.85+rnd()*.81);
  const [a,b,c]=p;
  const color=j%4?0xfff7d0:0xffdc39;
  for(let k=0;k<5;k++){
   const t=k*PI*.4+j;
   g.pebble(a+.51*h*cos(t),b+1.3*h+.32*h*sin(t),c+h*.48*sin(t),.42*h,.36*h,.36*h,color,4);
  }
  g.pebble(a,b+1.41*h,c+.16*h,.32*h,.32*h,.32*h,0xfdb826,4);
 }
 const n=new Node('MeadowGardenRows');parent.addChild(n);n.layer=parent.layer;
 const mat=new Material();mat.initialize({effectName:'builtin-unlit',technique:1,defines:{USE_VERTEX_COLOR:true},states:{rasterizerState:{cullMode:gfx.CullMode.NONE}}});
 const r=n.addComponent(MeshRenderer),mesh=utils.createMesh({positions:g.positions,indices:g.indices,colors:g.colors},undefined,{calculateBounds:true});
 r.mesh=mesh;r.setSharedMaterial(mat,0);
 r.shadowCastingMode=MeshRenderer.ShadowCastingMode.OFF;
 const vn=new Node('MeadowGardenRows_Sprouts');vn.layer=parent.layer;n.addChild(vn);
 const blades=vn.addComponent(MeshRenderer),rest=grass.positions,pos=Float32Array.from(rest);
 const geo={positions:pos,colors:Float32Array.from(grass.colors),indices16:Uint16Array.from(grass.indices),
  minPos:new Vec3(1e4,1e4,1e4),maxPos:new Vec3(-1e4,-1e4,-1e4)};
 for(let k=0;k<pos.length;k+=3){
  const {minPos:a,maxPos:b}=geo;
  a.x=min(a.x,pos[k]-1);a.y=min(a.y,pos[k+1]-1);a.z=min(a.z,pos[k+2]-1);
  b.x=max(b.x,pos[k]+1);b.y=max(b.y,pos[k+1]+1);b.z=max(b.z,pos[k+2]+1);
 }
 const tufts=utils.MeshUtils.createDynamicMesh(0,geo,undefined,{maxSubMeshes:1,maxSubMeshVertices:pos.length/3,maxSubMeshIndices:grass.indices.length});
 blades.mesh=tufts;blades.setSharedMaterial(mat,0);blades.shadowCastingMode=MeshRenderer.ShadowCastingMode.OFF;
 const turf=journey?null:meadowTurf(n,terrain,mat);
 let dirty=false,nudges=0,last=-1,prior=255;
 const press=(i:number,h:number,v:number)=>{
  if(reducedMotion()){h=0;v=0;}
  for(const {off,l,gain} of leaves[i]){
   for(let j=0;j<3;j++){
    const k=off+j*3,a=l*gain*(j===2?1:.34);
    pos[k]=rest[k]+a*(.54*h-.13*v);
    pos[k+1]=rest[k+1]-a*(.42*h+.58*v);
    pos[k+2]=rest[k+2]+a*(.16*h+.46*v);
   }
  }
  dirty=true;
 };
 const tick=(entry=1)=>{
  if(dirty){tufts.updateSubMesh(0,geo);blades.onGeometryChanged();dirty=false;nudges++;}
  const w=uiNightWeight(),alpha=Math.round(255*smooth(entry*1.45));
  if(last===w&&prior===alpha)return;last=w;prior=alpha;
  mat.setProperty('mainColor',new Color(Math.round(255-112*w),Math.round(255-87*w),Math.round(255-54*w),alpha));
 };tick();
 return {node:n,tick,press,turf,get nudges(){return nudges;},drawn:(check:(r:MeshRenderer)=>boolean)=>check(r)&&check(blades),dispose(){turf?.dispose();if(isValid(n,true)){n.active=false;n.destroy()}mat.destroy();tufts.destroy();mesh.destroy()}};
}
