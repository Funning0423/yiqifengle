import {Color,Director,Material,Mesh,MeshRenderer,Node,director,gfx,isValid,utils} from 'cc';
import {onDayNightChange} from '../world-r1/DayNightContract';
import {easeRegionBoardLight,regionNightNow} from './RegionBoardNight';
import {REGION_NODES,type Vec} from './RegionNodes';
import {SKY_PASSAGE} from './SkyPassage';
import {SKY_APPROACH,SKY_LANDING_TURN} from './SkyApproach';
import {skyWorldToLocal} from './SkyResumeLens';
import {TRANSITION_STAGING} from './TransitionStaging';
import {skyCrown} from './SkyCrown';
import {rootTerrace} from './SkyRootTerrace';
import {promenade} from './SkyPromenade';
import {orchard} from './SkyOrchard';
import {limestone,preparePaving} from './SkyPaving';
import {sunCourt,courtShadows} from './SkySunCourt';
import {finishDialRim} from './SkyDialRim';
import {bindSkyGround} from './SkyFooting';
import {SkyBlooms} from './SkyBlooms';
import {finishSkyStep} from './SkyStep';
import {gardenGallery,insetCity} from './SkyGallery';
import {mooringVerge} from './MooringView';
import {landingPlanks,bollards} from './SkyPier';
import {dressTreeWalk,fringeIslet} from './SkyTreeWalk';
import {juneRuins,tuckFlag,juneGate,juneTree,juneIslet} from './JuneGate';

const tau=Math.PI*2,clamp=(x:number)=>Math.max(0,Math.min(1,x));
const fade=(x:number)=>{const t=clamp(x);return t*t*(3-2*t);};
const lerp=(x:number,y:number,a:number)=>x+(y-x)*a;
function mix(a:number,b:number,t:number){
 return (Math.round(lerp(a>>16,b>>16,t))<<16)|(Math.round(lerp(a>>8&255,b>>8&255,t))<<8)|Math.round(lerp(a&255,b&255,t));
}
function hash(x:number,z:number){
 let b=Math.imul(x,0x1f123bb5)^Math.imul(z,0x5f356495);
 b=Math.imul(b^(b>>>15),0x7feb352d);return ((b^(b>>>16))>>>0)/4294967296;
}
function wash(x:number,z:number){
 const i=Math.floor(x),j=Math.floor(z),u=fade(x-i),v=fade(z-j);
 return lerp(lerp(hash(i,j),hash(i+1,j),u),lerp(hash(i,j+1),hash(i+1,j+1),u),v);
}

type Leg={x:number;z:number;dx:number;dz:number;length:number};
/** Read-only. Plot in the floating island's own frame, even when it has
 * acquired a different world transform on a resumed journey. */
function footpaths(){
 const rows=new Map<number,Leg[]>(),legs:Leg[]=[];
 function add(points:readonly Vec[]){
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],x=a[0],z=a[2],length=Math.hypot(b[0]-x,b[2]-z);
   if(length<.01||Math.min(a[1],b[1])>.2)continue;
   const l={x,z,dx:(b[0]-x)/length,dz:(b[2]-z)/length,length};legs.push(l);
   for(let k=Math.floor(Math.min(z,b[2])-6);k<=Math.floor(Math.max(z,b[2])+6);k++){
    let row=rows.get(k);if(!row)rows.set(k,row=[]);row.push(l);
   }
  }
 }
 const {skycity:k,skyMooring5a:m}=TRANSITION_STAGING;
 add([k.deckEdge,...k.approach,k.s1,k.s0New]);
 add([...SKY_LANDING_TURN,SKY_APPROACH['S1>S2'][0]]);
 for(const e of REGION_NODES.skycity.edges)if(e.a!=='S0'&&e.a!=='S4')add(SKY_APPROACH[e.a+'>'+e.b]??e.path);
 for(const part of SKY_PASSAGE.segments)add(part.path);
 add(m.walkWorld.map(p=>skyWorldToLocal(m,p)));
 function distance(x:number,z:number){
  let d=36;
  const row=rows.get(Math.floor(z));
  if(row)for(let i=0;i<row.length;i++){
   const e=row[i],u=x-e.x,v=z-e.z,t=Math.min(e.length,Math.max(0,u*e.dx+v*e.dz));
   const dx=u-e.dx*t,dz=v-e.dz*t;d=Math.min(d,dx*dx+dz*dz);
  }
  return Math.sqrt(d);
 }
 return {legs,distance};
}

/** UV selects the grass swatch of env_sky_static_palette, which also
 * carries the paving, stair faces, ruins and several smaller, lower isles.
 * Keep the GLB, its render state and its queryable surface intact. */
function surface(source:Mesh,mooring=false){
 const p=source.readAttribute(0,gfx.AttributeName.ATTR_POSITION);
 const uv=source.readAttribute(0,gfx.AttributeName.ATTR_TEX_COORD),ix=source.readIndices(0);
 if(!(p instanceof Float32Array)||!(uv instanceof Float32Array)||!ix||p.length*2!==uv.length*3)return null;
 const bins=new Map<number,number[]>(),faces:number[]=[],cover=new Set<number>();
 const cell=(x:number,z:number)=>Math.floor(z)*256+Math.floor(x);
 const lawn=(i:number)=>Math.abs(uv[2*i]-.0625)<.001&&Math.abs(uv[2*i+1]-.7975)<.002;
 for(let i=0;i<ix.length;i+=3){
  const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3;
  const y0=Math.min(p[a+1],p[b+1],p[c+1]),y1=Math.max(p[a+1],p[b+1],p[c+1]);
  if(mooring){
   // The seal also contains the far court floor. Only this notch belongs to C1.
   const x=(p[a]+p[b]+p[c])/3,z=(p[a+2]+p[b+2]+p[c+2])/3;
   if(x< -14.1||x> -8.7||z< -41.2||z> -34.95)continue;
  }
  if(y1<(mooring?-1.2:-.48)||y0>1.9)continue;
  if(!lawn(ix[i])||!lawn(ix[i+1])||!lawn(ix[i+2])){
   if(y1>.12&&y0<1.25)cover.add(cell((p[a]+p[b]+p[c])/3,(p[a+2]+p[b+2]+p[c+2])/3));
   continue;
  }
  if(y0<(mooring?-1.2:-.48)||y1>.58)continue;
  const x0=Math.floor(Math.min(p[a],p[b],p[c])),x1=Math.floor(Math.max(p[a],p[b],p[c]));
  const z0=Math.floor(Math.min(p[a+2],p[b+2],p[c+2])),z1=Math.floor(Math.max(p[a+2],p[b+2],p[c+2]));
  faces.push(i);
  for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
   const k=cell(x,z);let bin=bins.get(k);if(!bin)bins.set(k,bin=[]);bin.push(i);
  }
 }
 if(mooring?(!faces.length||faces.length>240):(faces.length<2000||faces.length>3000))return null;
 function height(x:number,z:number){
  const bin=bins.get(cell(x,z));if(!bin)return -Infinity;
  for(let j=0;j<bin.length;j++){
   const i=bin[j],a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3;
   const u=x-p[a],v=z-p[a+2],dx=p[b]-p[a],dz=p[b+2]-p[a+2],ex=p[c]-p[a],ez=p[c+2]-p[a+2];
   const det=dx*ez-ex*dz;if(Math.abs(det)<1e-9)continue;
   const s=(u*ez-v*ex)/det,t=(v*dx-u*dz)/det;
   if(s>=-.00001&&t>=-.00001&&s+t<=1.00001)return p[a+1]+s*(p[b+1]-p[a+1])+t*(p[c+1]-p[a+1]);
  }
  return -Infinity;
 }
 // A pooled blue-green shadow near architectural footings.
 function shadow(x:number,z:number){
  let a=0;const i=Math.floor(x),j=Math.floor(z);
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){
   if(!cover.has(cell(i+dx,j+dz)))continue;
   const u=x-i-dx-.54,v=z-j-dz-.58;
   a+=Math.max(0,1-.47*u*u-.63*v*v);
  }
  return fade(a*.63);
 }
 return {p,ix,faces,height,shadow};
}
type Land=NonNullable<ReturnType<typeof surface>>;
function paint(x:number,z:number,d:number,shade:number){
 const broad=wash(.37*x+.12*z, .32*z+10),edge=wash(1.61*x,1.67*z);
 const dust=wash(4*x,4.8*z),sun=wash(.18*x+.11*z+37,.33*z-.22*x);
 const light=clamp(.15+.56*sun+.62*(broad-.43)+.21*(edge-.5)+.1*(dust-.5));
 let green=mix(0x417f64,0x8cbc5a,fade(light*1.22));
 green=mix(green,0xc9d879,fade((light-.61)*2.6)*.88);
 // A broken, softly worn edge. Colour is interpolated on the actual
 // slope, without an opaque ribbon cutting across the court or the rim.
 if(d<1.63){
  const r=d+.25*(broad-.49)+.34*(edge-.5)+.17*(dust-.5);
  const earth=mix(0xbe955f,0xffe1a1,clamp(.32*sun+.44*broad+.31*dust));
  green=mix(green,0xc6cb72,.7*fade((1.38-r)/.86));
  green=mix(green,earth,fade((.95-r)/.63)*(.86+.14*edge));
 }
 return mix(green,0x286b60,.38*shade);
}

function makeVerge(soil:Land,seal?:Land|null,summer=false){
 const route=footpaths(),positions:number[]=[],colors:number[]=[],indices:number[]=[];
 function v(x:number,y:number,z:number,rgb:number){
  const i=positions.length/3;positions.push(x,y,z);colors.push((rgb>>16)/255,(rgb>>8&255)/255,(rgb&255)/255,1);return i;
 }
 // Share adaptive edge midpoints, leaving the silhouette and triangle
 // planes intact. Detail is concentrated within a metre of a walked path.
 const originals=new Map<number,number>(),mids=new Map<number,number>(),spacing:number[]=[];
 function site(x:number,y:number,z:number){
  const d=route.distance(x,z),h=(z< -26||z>35 ? .245 : .34)+.53*Math.max(0,d-.8);
  spacing.push(h);
  return v(x,y,z,paint(x,z,d,soil.shadow(x,z)));
 }
 function base(i:number,part=soil){
  let b=originals.get(i);if(b!==undefined)return b;
  const p=part.p;b=site(p[i*3],p[i*3+1]+.0012,p[i*3+2]);originals.set(i,b);return b;
 }
 function ratio(a:number,b:number){
  const u=positions[3*a]-positions[3*b],w=positions[3*a+2]-positions[3*b+2];
  const h=(spacing[a]+spacing[b])*.5;return (u*u+w*w)/(h*h);
 }
 function tri(a:number,b:number,c:number,depth=0){
  const u=ratio(a,b),w=ratio(b,c),t=ratio(c,a);
  if(depth>=18||Math.max(u,w,t)<=1){indices.push(a,b,c);return;}
  if(w>u&&w>=t){const k=a;a=b;b=c;c=k;}
  else if(t>u&&t>w){const k=a;a=c;c=b;b=k;}
  const code=Math.min(a,b)*65536+Math.max(a,b);
  let m=mids.get(code);
  if(m===undefined){
   const x=3*a,y=3*b;
   m=site((positions[x]+positions[y])*.5,(positions[x+1]+positions[y+1])*.5,(positions[x+2]+positions[y+2])*.5);
   mids.set(code,m);
  }
  tri(a,m,c,depth+1);tri(m,b,c,depth+1);
 }
 for(const i of soil.faces)tri(base(soil.ix[i]),base(soil.ix[i+1]),base(soil.ix[i+2]));

 let seed=34783;
 const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 function soilTint(x:number,z:number){return paint(x,z,route.distance(x,z),soil.shadow(x,z));}
 // Feather the contact shade into the local swatch, tilted with the
 // ground. Skip the rim if even one corner could hang over empty space.
 function pillow(x:number,y:number,z:number,r:number){
  const dx=.86*r,dz=.61*r;
  const yr=soil.height(x+dx,z),yl=soil.height(x-dx,z),yf=soil.height(x,z+dz),yb=soil.height(x,z-dz);
  if(!Number.isFinite(yr+yl+yf+yb))return;
  const c=soilTint(x,z),center=v(x,y+.008,z,mix(c,0x295442,.66));
  for(let i=0;i<7;i++){
   const a=tau*i/7,u=Math.cos(a),w=Math.sin(a);
   v(x+u*dx,y+.007+(yr-yl)*.5*u+(yf-yb)*.5*w,z+w*dz,c);
   indices.push(center,center+i+1,center+(i+1)%7+1);
  }
 }
 function stone(x:number,z:number,r:number){
  const y=soil.height(x,z);if(!Number.isFinite(y)||Math.hypot(x,z-30)<7.15)return;
  pillow(x+r*.13,y,z+r*.13,r*1.68);
  const q=rnd()*tau,h=.20+.26*rnd(),start=positions.length/3;
  const sand=mix(0xa49980,0xffe1b3,rnd()),cool=mix(0x829585,0xe7e6ca,rnd());
  const cap=rnd()<.4?cool:sand;
  for(let i=0;i<5;i++){
   const a=q+tau*i/5,u=Math.cos(a),w=Math.sin(a),rr=r*(.77+.32*rnd());
   const wall=mix(0x667660,cap,.43-.17*u-.21*w);
   v(x+u*rr,y+.002,z+w*rr*.78,wall);
   v(x+(u-.17)*rr*.72,y+.006+(1-.17*w)*h*r,z+(w-.13)*rr*.54,mix(cap,0xfff0c9,.21-.13*u));
   const n=start+i*2,j=start+(i+1)%5*2;
   indices.push(n,n+1,j,j,n+1,j+1);
  }
  indices.push(start+1,start+3,start+5,start+1,start+5,start+7,start+1,start+7,start+9);
 }
 // Three stations form a broad curved leaf with a folded, warm lip.
 function leaf(x:number,y:number,z:number,a:number,h:number,sun:number){
  const u=Math.cos(a),w=Math.sin(a),width=h*(.095+.085*rnd()),lean=.48+.74*rnd();
  const p=(t:number,b:number,rise:number,c:number)=>v(x+t*u*h*lean-b*w*width,y+h*rise,z+t*w*h*lean+b*u*width,c);
  const mid=mix(0x42875a,0xacce59,sun),tip=mix(0x89bc61,0xf3e983,sun);
  const b=p(.02,-.56,.01,0x3b7757);
  p(.02,.54,.01,0x538652);p(.34,-.92,.7,mid);p(.30,.92,.65,mix(mid,tip,.31));
  p(.82,-.42,.92,mix(mid,tip,.6));p(.87,.23,.94,tip);p(.99,-.09,.91,tip);
  indices.push(b,b+1,b+2,b+1,b+2,b+3,b+2,b+3,b+4,b+3,b+4,b+5,b+4,b+5,b+6);
 }
 function daisy(x:number,y:number,z:number,h:number){
  const nx=x+h*(.1+.19*rnd()),nz=z+h*(rnd()-.5)*.32,r=h*(.15+.067*rnd());
  const b=v(x-.005,y,z,0x65894a);
  v(x+.005,y,z,0x65894a);v(nx+.004,y+h,nz,0xcdd96d);v(nx-.004,y+h,nz,0xcdd96d);
  indices.push(b,b+1,b+2,b,b+2,b+3);
  const theta=rnd()*tau,pitch=.29+.64*rnd(),yaw=theta*.76,ca=Math.cos(yaw),sa=Math.sin(yaw);
  const place=(a:number,d:number,off:number,lift:number,c:number)=>{
   const u=r*(Math.cos(a)*d-Math.sin(a)*off),w=r*(Math.sin(a)*d+Math.cos(a)*off);
   return v(nx+ca*u-sa*w*Math.cos(pitch),y+h+w*Math.sin(pitch)+r*lift,nz+sa*u+ca*w*Math.cos(pitch),c);
  };
  const core=v(nx,y+h+.18*r,nz,0xffe572);
  for(let i=0;i<5;i++){
   const a=theta+tau*i/5,j=place(a,.31,0,.07,0xffb340);
   place(a,.78,-.35,.16,0xffefd3);place(a,1.07,0,.28,0xfffef0);place(a,.77,.35,.18,0xfffee6);
   indices.push(core,j,core+1+4*((i+1)%5),j,j+1,j+2,j,j+2,j+3);
  }
 }
 function tuft(x:number,z:number,size:number,bloom:boolean){
  const y=soil.height(x,z),d=route.distance(x,z);
  if(!Number.isFinite(y)||d<.62||Math.hypot(x,z-30)<7.22||soil.shadow(x,z)>.92)return;
  const a=rnd()*tau,n=3+Math.floor(rnd()*3),sun=.15+rnd()*.7;
  const h=size*(.6+.4*fade((d-.6)*1.5));
  pillow(x+.03,y,z+.018,h*1.8);
  for(let i=0;i<n;i++)leaf(x,y,z,a+tau*(i+.4*rnd())/n,h*(.62+.53*rnd()),clamp(sun+.33*rnd()-.18));
  if(bloom)daisy(x,y,z,h*1.32+.034);
 }
 for(const e of route.legs){
  const close=e.z>35||e.z< -25;
  // Distinct drifts on each verge. Reserve a broad footfall strip for
  // the traveller and leave the old star inlay and masonry exposed.
  for(let side=-1;side<=1;side+=2){
   for(let t=rnd()*.87;t<e.length;t+=(.41+1.43*rnd())*(close ? .78 : 1.33)){
    const w=side*(.74+1.85*rnd()*rnd()),x=e.x+t*e.dx-w*e.dz,z=e.z+t*e.dz+w*e.dx;
    const bloom=rnd()<.23,h=.087+.12*rnd();
    tuft(x,z,h,bloom);
    if(rnd()<(close ? .76 : .46))tuft(x-.23+rnd()*.46,z-.21+rnd()*.42,h*.73,bloom&&rnd()<.49);
   }
   for(let t=rnd()*.68;t<e.length;t+=(.36+1.6*rnd())*(close ? .72 : 1.46)){
    const w=side*(.23+.54*rnd()),x=e.x+t*e.dx-w*e.dz,z=e.z+t*e.dz+w*e.dx;
    const r=.024+.068*rnd()*rnd();
    stone(x,z,r);if(rnd()<.4)stone(x+r*2,z+.04,r*.52);
   }
  }
 }
 // Reuse the verge material, layer, lifetime and draw call.
 const data={positions,colors,indices};
 rootTerrace(data);
 promenade(data,soil.height,summer);
 // The final path against the mooring spans two sibling meshes. Paint the
 // seal with the same field, at the same 1.2 mm offset. Keep the original
 // samples, random seed, steps, walkable surface and query mesh unchanged.
 if(seal){
  const count=positions.length/3,faces=indices.length;
  originals.clear();mids.clear();spacing.length=count;
  for(const i of seal.faces){
   tri(base(seal.ix[i],seal),base(seal.ix[i+1],seal),base(seal.ix[i+2],seal));
   if(positions.length>65535*3){
    positions.length=3*count;colors.length=4*count;indices.length=faces;break;
   }
  }
 }
 return data;
}

// The front lip of the tilted lower ring used to cross her face at the
// stair landing (foot y=2.98, brim y=4.8, float excursion +/-0.45 m).
// Its star accents are siblings. Leave the high, interactive spinning
// env_sky_starring and all its anchors alone. Only lift the original pose.
function liftLowerRing(renderers:MeshRenderer[]){
 const homes=new Map<Node,number>();
 const release=()=>{
  for(const [n,y] of homes){
   if(!isValid(n,true))continue;
   const p=n.position;
   if(Math.abs(p.y-(y+1.65))<.001)n.setPosition(p.x,y,p.z);
  }
  homes.clear();
 };
 try{
  for(const {node:n} of renderers){
   if(n.name!=='state_ring_before'&&n.name!=='state_ring_before_stars')continue;
   const p=n.position;
   if(homes.has(n)||Math.abs(p.y-16.5)>.001)continue;
   homes.set(n,p.y);
   n.setPosition(p.x,p.y+1.65,p.z);
  }
 }catch(error){release();throw error;}
 return release;
}

// The imported flowers are also independent four-corner cards, up to a
// metre high. Clearing the new grass pass alone leaves those in the lane.
// Keep the imported UVs, packed colours and vertex data untouched. The
// private mesh uses a shorter index list and is released with this visit.
function leavePassageClear(renderers:MeshRenderer[],height:(x:number,z:number)=>number,
 shade:ReturnType<typeof courtShadows>,show:(g:ReturnType<typeof sunCourt>)=>void){
 const nothing=()=>{};
 const r=renderers.find(r=>r.node.name==='env_sky_static_foliage_cards'),asset=r?.mesh;
 if(!r||!asset||asset.struct.primitives.length!==1)return nothing;
 const source=asset.struct.primitives[0],iv=source.indexView;
 const pos=asset.readAttribute(0,gfx.AttributeName.ATTR_POSITION),ix=asset.readIndices(0);
 if(!(pos instanceof Float32Array)||!(ix instanceof Uint16Array)||ix.length%6||!iv||iv.stride!==2)return nothing;
 const path=SKY_PASSAGE.segments[0].path,out=new Uint16Array(ix.length);
 const tex=asset.readAttribute(0,gfx.AttributeName.ATTR_TEX_COORD);
 const flowers=tex instanceof Float32Array&&tex.length*3===pos.length*2
  ?new SkyBlooms(tex,height,footpaths().distance):null;
 const corridors=[...Object.values(SKY_APPROACH),SKY_LANDING_TURN];
 const nearWalk=(x:number,z:number)=>{
  if(z>-2.8)for(const p of corridors)for(let i=1;i<p.length;i++){
   const a=p[i-1],b=p[i];if(z<Math.min(a[2],b[2])-.72||z>Math.max(a[2],b[2])+.72)continue;
   const dx=b[0]-a[0],dz=b[2]-a[2],u=clamp(((x-a[0])*dx+(z-a[2])*dz)/(dx*dx+dz*dz));
   if((x-a[0]-dx*u)**2+(z-a[2]-dz*u)**2<.72*.72)return true;
  }
  for(let k=8;k<path.length-1;k++){
   const a=path[k],b=path[k+1],dx=b[0]-a[0],dz=b[2]-a[2];
   const u=clamp(((x-a[0])*dx+(z-a[2])*dz)/(dx*dx+dz*dz));
   const width=k<18?.93:.78;
   if((x-a[0]-dx*u)**2+(z-a[2]-dz*u)**2<width*width)return true;
  }
  return false;
 };
 let n=0;
 for(let i=0;i<ix.length;i+=6){
  let x0=99,x1=-99,z0=99,z1=-99,y0=99,y1=-99;
  // Insist on intact pairs. A future exporter may order faces differently.
  const four=new Set<number>();
  for(let t=0;t<6;t++){
   const j=ix[i+t]*3;four.add(j);
   x0=Math.min(x0,pos[j]);x1=Math.max(x1,pos[j]);
   y0=Math.min(y0,pos[j+1]);y1=Math.max(y1,pos[j+1]);
   z0=Math.min(z0,pos[j+2]);z1=Math.max(z1,pos[j+2]);
  }
  if(four.size!==4)return nothing;
  if(x0<8.1&&x1>-8&&z0<31&&z1>-28.3&&y0<.45&&y1>-.06&&y1<1.85&&
     (nearWalk(x0,z0)||nearWalk(x1,z1)||nearWalk(x1,z0)||nearWalk(x0,z1)||nearWalk((x0+x1)/2,(z0+z1)/2)))continue;
  if(flowers?.replace(four,x0,x1,y0,y1,z0,z1))continue;
  for(let t=0;t<6;t++)out[n++]=ix[i+t];
 }
 if(n===ix.length||n<ix.length*.87)return nothing;
 const data=asset.data.slice();
 data.set(new Uint8Array(out.buffer,0,n*2),iv.offset);
 const mesh=new Mesh();
 try{
  mesh.reset({struct:{...asset.struct,primitives:[{...source,indexView:{...iv,count:n,length:n*2}}]},data});
  mesh.name='SkyPassageWildflowers';r.mesh=mesh;
  if(flowers?.group.indices.length){show(flowers.group);flowers.addShadows(shade);}
 }catch(error){
  if(r.mesh===mesh)r.mesh=asset;
  mesh.destroy();console.warn('[SkyVerge] original flower bed retained',String(error));return nothing;
 }
 return ()=>{if(isValid(r,true)&&r.mesh===mesh)r.mesh=asset;mesh.destroy();};
}

// A single render-only child follows the authored float animation. Its
// own palette stays independent of the balloon's dark silhouette pass.
// The imported ninth step has five distinct corners, shared across its
// bevels. Its high corner would emerge through the worn section at S4.
// Work on a per-instance copy so the archived asset and other users of
// the shared two-material mesh keep their original vertex/index buffers.
function easeLanding(renderers:MeshRenderer[],onWalls:(flag:boolean)=>void){
 let showCity=false,flag=false;
 const nothing=()=>{};
 const r=renderers.find(r=>r.node.name==='env_sky_ruins'),asset=r?.mesh;
 if(!r||!asset||!asset.data?.length||!juneRuins(asset))return nothing;
 const changes:number[]=[],corners=new Set<string>(),flank:number[]=[];
 const src=new DataView(asset.data.buffer,asset.data.byteOffset,asset.data.byteLength);
 // Only the first native bundle holds the 11,586 staircase and city vertices.
 for(const bundle of asset.struct.vertexBundles.slice(0,1)){
  const attr=bundle.attributes[0],{count,offset,stride}=bundle.view;
  if(attr?.name!==gfx.AttributeName.ATTR_POSITION||attr.format!==gfx.Format.RGB32F||stride<12)continue;
  if(offset+stride*count>src.byteLength)return nothing;
  for(let i=0;i<count;i++){
   const k=offset+stride*i,y=src.getFloat32(k+4,true);
   const x=src.getFloat32(k,true),z=src.getFloat32(k+8,true);
   // Recess the old stone ends that poked through the new east wall.
   if(x>2.35&&x<2.65&&y>-.16&&y<4.05&&z< -1.9&&z> -7.36)flank.push(k);
   if(y<=2.95||y>=3.05)continue;
   if(Math.abs(x)<2.5&&Math.abs(x)>2.43&&z< -5.49&&z> -5.98){
    corners.add(x+','+y+','+z);changes.push(k+4);
   }
  }
 }
 if(corners.size!==5)return nothing;
 const data=asset.data.slice(),copy=new DataView(data.buffer,data.byteOffset,data.byteLength);
 for(const at of changes)copy.setFloat32(at,2.947,true);
 if(flank.length===267)for(const at of flank)copy.setFloat32(at,2.269+(src.getFloat32(at,true)-2.35)*.36,true);
 // Pull the broken ends of the old capitals under the new stonework.
 const bundles=asset.struct.vertexBundles,b=bundles[0];
 if(b.attributes[0]?.name===gfx.AttributeName.ATTR_POSITION&&b.attributes[0].format===gfx.Format.RGB32F){
  showCity=insetCity(src,copy,b.view.offset,b.view.stride);
  if(showCity)flag=tuckFlag(src,copy);
  for(const [lo,hi,cx,cz,top] of [[548,591,5.6,1,1.45],[8493,8594,5.6,1,1.45],[9005,9094,-5.6,7,2.44],[9095,9186,5.6,13,2.26]]){
   const shift:number[]=[];
   for(let j=lo;j<=hi;j++){
    const at=b.view.offset+b.view.stride*j,y=src.getFloat32(at+4,true);
    if(y>=-.01&&y<top&&Math.hypot(src.getFloat32(at,true)-cx,src.getFloat32(at+8,true)-cz)<.83)shift.push(at);
   }
   if(shift.length!==hi+1-lo)continue;
   for(const at of shift){
    copy.setFloat32(at,cx+(src.getFloat32(at,true)-cx)*.515,true);
    copy.setFloat32(at+8,cz+(src.getFloat32(at+8,true)-cz)*.515,true);
   }
  }
 }
 const mesh=new Mesh();
 try{
  mesh.name='SkyLandingSeat';
  mesh.reset({struct:asset.struct,data});r.mesh=mesh;
 }catch(error){
  mesh.destroy();console.warn('[SkyVerge] original stone retained',String(error));return nothing;
 }
 const restore=()=>{if(isValid(r,true)&&r.mesh===mesh)r.mesh=asset;mesh.destroy();};
 try{if(showCity)onWalls(flag);}catch(error){restore();throw error;}
 return restore;
}

const NAME='SkyVergeLight';
export function mountSkyVerge(model:Node):void{
 let node:Node|null=null,mesh:Mesh|null=null,mat:Material|null=null;
 const extras:Mesh[]=[];let shadow:Material|null=null,forgetGround=()=>{},restoreStep=()=>{};
 const moored:Node[]=[],trimmed:MeshRenderer[]=[];
 let forget=()=>{},restoreRing=()=>{},restoreFlowers=()=>{},restoreLanding=()=>{},restorePaving=()=>{},ticking=false,dead=false,weight=0,target=0;
 const color=new Color(255,255,255,255);
 function tint(){
  color.set(Math.round(255-146*weight),Math.round(255-113*weight),Math.round(255-69*weight),255);
  mat?.setProperty('mainColor',color);
  shadow?.setProperty('mainColor',color);
 }
 function animate(on:boolean){
  if(ticking===on)return;ticking=on;
  if(on)director.on(Director.EVENT_BEFORE_DRAW,frame);
  else director.off(Director.EVENT_BEFORE_DRAW,frame);
 }
 function frame(){
  if(dead||!node||!isValid(node,true)){dispose();return;}
  weight=node.activeInHierarchy?easeRegionBoardLight(weight,target,director.getDeltaTime()):target;
  tint();if(weight===target)animate(false);
 }
 function dispose(){
  if(dead)return;dead=true;forget();animate(false);restoreRing();restoreFlowers();restoreLanding();restorePaving();
  for(const v of moored)if(isValid(v,true)){v.active=false;v.destroy();}
  for(const v of trimmed)if(isValid(v,true))v.enabled=true;
  restoreStep();forgetGround();for(const m of extras)m.destroy();shadow?.destroy();
  mesh?.destroy();mat?.destroy();mesh=null;mat=null;node=null;
 }
 try{
  const renderers=model.getComponentsInChildren(MeshRenderer);
  const host=renderers.find(r=>r.node.name==='env_sky_static_palette');
  if(!host?.mesh||host.node.getChildByName(NAME))return;
  const soil=surface(host.mesh);if(!soil)return;
  const edge=renderers.find(r=>r.node.name==='env_sky_floor_seal'&&r.node.parent===host.node.parent);
  // The height query must use the original soil before the private copy is attached.
  const paving=preparePaving(host);restorePaving=paving.restore;
  const data=makeVerge(soil,edge?.mesh?surface(edge.mesh,true):null,paving.summer);
  if(!data.indices.length||data.positions.length>65535*3){dispose();return;}
  mesh=utils.createMesh(data,undefined,{calculateBounds:true});
  mat=new Material();
  mat.initialize({effectName:'builtin-unlit',defines:{USE_VERTEX_COLOR:true},
   states:{rasterizerState:{cullMode:gfx.CullMode.NONE},depthStencilState:{depthFunc:gfx.ComparisonFunc.LESS_EQUAL}}});
  weight=target=regionNightNow()?1:0;tint();
  node=new Node(NAME);node.layer=host.node.layer;node.active=false;host.node.addChild(node);
  const r=node.addComponent(MeshRenderer);r.mesh=mesh;r.setSharedMaterial(mat,0);
  r.shadowCastingMode=MeshRenderer.ShadowCastingMode.OFF;r.receiveShadow=MeshRenderer.ShadowReceivingMode.OFF;
  // Includes cancellation of a never-activated preload. Register a clock
  // only for the day/night blend, with no ongoing animation or mesh writes.
  node.once(Node.EventType.NODE_DESTROYED,dispose);
  function detail(name:string,shape:ReturnType<typeof sunCourt>,material:Material,anchor?:Node){
   if(shape.positions.length>65535*3)throw Error(name+': vertex limit');
   if(!shape.indices.length)return;
   const elem=new Node(name);elem.layer=host!.node.layer;
   if(anchor){moored.push(elem);anchor.addChild(elem);}else node!.addChild(elem);
   const m=utils.createMesh(shape,undefined,{calculateBounds:true});extras.push(m);
   const renderer=elem.addComponent(MeshRenderer);renderer.mesh=m;renderer.setSharedMaterial(material,0);
   renderer.shadowCastingMode=MeshRenderer.ShadowCastingMode.OFF;renderer.receiveShadow=MeshRenderer.ShadowReceivingMode.OFF;
  }
  shadow=new Material();shadow.initialize({effectName:'builtin-unlit',technique:3,defines:{USE_VERTEX_COLOR:true},
   states:{rasterizerState:{cullMode:gfx.CullMode.NONE},depthStencilState:{depthTest:true,depthWrite:false}}});
  tint();
  detail('GreatTreeBoughs',skyCrown(),mat);
  if(paving.summer)detail('SummerOrchard',orchard(soil.height),mat);
  const court=sunCourt(),shade=courtShadows(soil.height),route=footpaths();
  if(paving.stone)limestone(court,soil.height,route.distance);
  if(paving.rim)finishDialRim(court,shade,soil.height,(x,z)=>paint(x,z,route.distance(x,z),soil.shadow(x,z)));
  mooringVerge(court,shade,soil.height,(x,z)=>paint(x,z,route.distance(x,z),soil.shadow(x,z)));
  restoreLanding=easeLanding(renderers,flag=>{
   gardenGallery(court);
   juneGate(court,shade,soil.height,flag);
  });
  if(paving.sapling)juneTree(court,shade,soil.height);
  const far=renderers.find(v=>v.node.name==='env_sky_floatingrocks_3');
  if(far?.mesh){
   const summit=juneIslet(far.mesh);
   if(summit)detail('JuneIslet',fringeIslet(summit),mat,far.node);
  }
  for(const [name,finish] of [['deck',landingPlanks],['posts',bollards]] as const){
   const old=renderers.find(r=>r.node.name==='sky_mooring_'+name);
   const surface=old?.mesh,pts=surface?.readAttribute(0,gfx.AttributeName.ATTR_POSITION);
   if(!old?.enabled||!surface||!pts)continue;
   const restored=finish(surface,pts);
   if(!restored?.indices.length)continue;
   detail('SunPier-'+name,restored,mat,old.node);
   trimmed.push(old);old.enabled=false;
  }
  detail('GardenSundial',court,mat);
  restoreStep=finishSkyStep(renderers,mat,shade,soil.height);
  forgetGround=bindSkyGround(host.node,soil.height);
  restoreRing=liftLowerRing(renderers);
  dressTreeWalk(renderers,trimmed,(id,g,parent)=>detail(id,g,mat!,parent));
  restoreFlowers=leavePassageClear(renderers,soil.height,shade,g=>detail('SkyPathBlooms',g,mat!));
  detail('GalleryPenumbra',shade,shadow);
  forget=onDayNightChange(mode=>{
   if(dead)return;target=mode==='night'?1:0;
   if(target!==weight)animate(true);
  });
  node.active=true;
 }catch(error){
  if(node&&isValid(node,true))node.destroy();
  dispose();console.warn('[SkyVerge] original terrain retained',String(error));
 }
}
