import { Camera, Color, Director, Material, Mesh, MeshRenderer, Node, Vec3, director, gfx, isValid, utils } from 'cc';
import { uiNightWeight } from '../ui/NightTint';
import { SAIL_SEA_Y } from './TransportLeg';
import { Batch, clamp, mix, type P } from './SailHarbourCraft';
import { dressBoat,dressWater,pierEddies } from './SailHarbourBoat';
import { carveHeadland,carveBuoy } from './SailHeadlands';
import { dressJetty,quayGeometry,shoreHeight,type Height } from './SailHarbourShore';
import { bindQuay,reserveFootprint } from './SkyFooting';
type Find=(n:Node|null,name:string)=>Node|null;
type Grade={m:Material;day:P;night:P};
const white:P=[255,255,255],deg=180/Math.PI;
const alive=(n:Node|null):n is Node=>!!n&&isValid(n,true);

// The path by the windmill and the quay have different camber to the grass.
// Use each triangle's own plane to place the contact shadow.
function yardSurface(n:Node|null){
 const mesh=n?.getComponent(MeshRenderer)?.mesh;
 if(!mesh)return null;
 mesh.initialize();
 const pos=mesh.readAttribute(0,gfx.AttributeName.ATTR_POSITION),ids=mesh.readIndices(0);
 if(!pos||!ids)return null;
 const faces:number[][]=[];
 for(let i=0;i+2<ids.length;i+=3){
  const a=3*ids[i],b=3*ids[i+1],c=3*ids[i+2];
  const x=pos[a],y=pos[a+1],z=pos[a+2];
  const z0=Math.min(z,pos[b+2],pos[c+2]),z1=Math.max(z,pos[b+2],pos[c+2]);
  if((z0> -17||z1< -22.8)&&(z0>23.26||z1<16.75))continue;
  const dx=pos[b]-x,dz=pos[b+2]-z,ex=pos[c]-x,ez=pos[c+2]-z,det=dx*ez-dz*ex;
  if(Math.abs(det)<1e-7)continue;
  faces.push([x,y,z,ez/det,-ex/det,-dz/det,dx/det,pos[b+1]-y,pos[c+1]-y]);
 }
 return (x:number,z:number)=>{
  for(const f of faces){
   const dx=x-f[0],dz=z-f[2],u=f[3]*dx+f[4]*dz,v=f[5]*dx+f[6]*dz;
   if(u<-.0001||v<-.0001||u+v>1.0001)continue;
   return {y:f[1]+f[7]*u+f[8]*v,dx:f[3]*f[7]+f[5]*f[8],dz:f[4]*f[7]+f[6]*f[8]};
  }
  return null;
 };
}

export function mountHarbour(boat:Node,meadow:Node,landing:Node,root:Node,plane:Node|null,find:Find,joinQuay=false,reefs:readonly Node[]=[]){
 const nodes:Node[]=[],meshes:Mesh[]=[],mats:Material[]=[],grades:Grade[]=[];
 const halos:Node[]=[];
 const hidden:{n:Node;active:boolean}[]=[],markers:Node[]=[];
 const hide=(n:Node)=>{hidden.push({n,active:n.active});n.active=false};
 const shores:{original:Node;wasActive:boolean;mass:Node;surf:Node}[]=[];
 let camera:Camera|null=null,rider:Node|null=null,advance:(()=>void)|null=null;
 let releaseRoad:(()=>void)|null=null;
 let releaseFootprint:(()=>void)|null=null;
 const dispose=()=>{
  releaseRoad?.();releaseRoad=null;
  releaseFootprint?.();releaseFootprint=null;
  if(advance)director.off(Director.EVENT_BEFORE_DRAW,advance);advance=null;
  for(const q of hidden)if(alive(q.n))q.n.active=q.active;
  for(const q of shores)if(alive(q.original))q.original.active=q.wasActive;
  for(const n of nodes)if(alive(n)){n.active=false;n.destroy();}
  for(const m of mats)m.destroy();
  for(const m of meshes)m.destroy();
  rider=null;camera=null;
 };
 try{
  function mat(technique:number,night:P=white,day:P=white){
   const m=new Material();mats.push(m);
   m.initialize({effectName:'builtin-unlit',technique,defines:{USE_VERTEX_COLOR:true},states:{rasterizerState:{cullMode:gfx.CullMode.NONE}}});
   grades.push({m,day,night});
   return m;
  }
  function make(g:Batch){
   if(!g.indices.length||g.positions.length/3>=65535)throw Error('harbour batch out of range');
   const m=utils.createMesh({positions:g.positions,colors:g.colors,indices:g.indices},undefined,{calculateBounds:true});meshes.push(m);return m;
  }
  function put(p:Node,name:string,data:Batch|Mesh,m:Material){
   const n=new Node(name);nodes.push(n);n.active=false;p.addChild(n);n.layer=p.layer;
   const r=n.addComponent(MeshRenderer);r.mesh=data instanceof Batch?make(data):data;r.setSharedMaterial(m,0);
   r.shadowCastingMode=MeshRenderer.ShadowCastingMode.OFF;r.receiveShadow=MeshRenderer.ShadowReceivingMode.OFF;
   n.active=true;return n;
  }
  const timber=mat(0,[183,178,193]),glass=mat(0,white,[148,157,175]);
  const contact=mat(1),lake=mat(1,[172,208,237]),ripple=mat(1,[198,226,245]),shine=mat(2),haze=mat(2);
  if(reefs.length){
   const limestone=mat(0,[83,115,163]);
   for(const [i,node] of reefs.entries()){
    if(!alive(node))continue;
    const {x,y,z}=node.worldPosition,yaw=deg*Math.atan2(-3-x,27-z);
    const stack=new Batch(),foam=new Batch();
    carveHeadland(stack,foam,i);
    const mass=put(root,'潮岬-'+i,stack,limestone),surf=put(root,'潮岬小浪-'+i,foam,lake);
    for(const n of [mass,surf]){
     n.setWorldPosition(x,y,z);n.setWorldRotationFromEuler(0,yaw,0);
    }
    shores.push({original:node,wasActive:node.active,mass,surf});node.active=false;
   }
  }
  // Six stationary shoals share one colour batch and one translucent
  // shallows batch. Original imported nodes are restored with the lease.
  const coast=new Batch(),shoal=new Batch();
  const originals=['sea_rock_a','sea_rock_b','sea_rock_c','far_islet_a','far_islet_b','far_islet_c'];
  for(const [i,name] of originals.entries()){
   const original=find(root,name);
   if(!alive(original)||!original.active)continue;
   const {x,y,z}=original.worldPosition,yaw=Math.atan2(-3-x,27-z),c=Math.cos(yaw),s=Math.sin(yaw);
   const lower=coast.positions.length,foam=shoal.positions.length;
   carveHeadland(coast,shoal,3+i);
   for(const b of [coast,shoal]){
    const p=b.positions;
    for(let k=b===coast?lower:foam;k<p.length;k+=3){
     const u=p[k],v=p[k+2];p[k]=x+c*u+s*v;p[k+1]+=y;p[k+2]=z+c*v-s*u;
    }
   }
   hide(original);
  }
  if(coast.indices.length){
   const oldWater=find(root,'foam_strip_a');
   if(alive(oldWater)){pierEddies(shoal,SAIL_SEA_Y);hide(oldWater)}
   for(const extra of root.getComponentsInChildren(MeshRenderer)){
    if(extra.node.name==='foam_ring')hide(extra.node);
   }
   for(const n of [put(root,'航道·浅礁',coast,mat(0,[88,117,166])),put(root,'航道·碎浪',shoal,lake)]){
    n.setWorldPosition(0,0,0);n.setWorldRotationFromEuler(0,0,0);n.setWorldScale(1,1,1);
    markers.push(n);
   }
  }
  for(const red of [true,false]){
   const mark=find(root,red?'buoy_red':'buoy_green');if(!alive(mark))continue;
   const g=new Batch();carveBuoy(g,red);
   const n=put(root,red?'归航·罐形红标':'归航·锥形青标',g,timber);
   n.setWorldPosition(mark.worldPosition);markers.push(n);hide(mark);
  }
  const haloGeom=new Batch();
  haloGeom.disc(0,0,0,1,1,0xff8035,.29,true);haloGeom.disc(0,0,0,.48,.54,0xffc254,.39,true);
  const haloMesh=make(haloGeom);
  const halo=(p:Node,at:P,radius:number)=>{
   const n=put(p,'HarbourWarmGlass',haloMesh,haze);n.setPosition(...at);n.setScale(radius,radius,radius);halos.push(n);
  };
  const pathGlow=new Batch(),planks=new Batch(),harbourGlass=new Batch();
  const water=new Batch(),ripples=new Batch(),glints=new Batch(),keel=new Batch();
  const ground=shoreHeight(find(meadow,'meadow_terrain')?.getComponent(MeshRenderer)||null);
  // One private mesh on the journey renderer. The original material and day /
  // night animator remain on that renderer. The independent morning scene
  // has no arrival walk and keeps the reference path.
  if(ground&&joinQuay){
   const path=find(meadow,'meadow_path')?.getComponent(MeshRenderer),old=path?.mesh;
   const spur=find(landing,'landing_path');
   if(old&&path&&spur&&spur.active)try{
    old.initialize();
    const attr=(n:gfx.AttributeName)=>old.readAttribute(0,n);
    const p=attr(gfx.AttributeName.ATTR_POSITION),n=attr(gfx.AttributeName.ATTR_NORMAL);
    const uv=attr(gfx.AttributeName.ATTR_TEX_COORD),idx=old.readIndices(0);
    if(p instanceof Float32Array&&n instanceof Float32Array&&uv instanceof Float32Array&&idx){
     const joined=quayGeometry(p,n,uv,idx,ground);
     if(joined){
      const privateRoad=utils.createMesh(joined,undefined,{calculateBounds:true});
      releaseRoad=()=>{
       if(isValid(path,true)&&path.mesh===privateRoad)path.mesh=old;
       if(alive(spur))spur.active=true;
       privateRoad.destroy();
      };
      path.mesh=privateRoad;spur.active=false;
     }
    }
   }catch(error){releaseRoad?.();releaseRoad=null;console.warn('[QF_SAIL] keeping original shore',String(error));}
  }
  let yard:ReturnType<typeof yardSurface>=null;
  try{yard=yardSurface(find(meadow,'meadow_path'));}catch{/* retain the original terrain proxy */}
  const lamps=dressJetty(planks,harbourGlass,pathGlow,water,ground);
  for(const p of lamps)halo(landing,p,.54);
  // The authored meadow path, grass, windmill and sails remain untouched.
  put(landing,'HarbourMoorings',planks,timber);put(landing,'HarbourGlass',harbourGlass,glass);
  put(landing,'HarbourGroundLight',pathGlow,shine);
  dressWater(water,ripples,glints,keel,lamps);
  const bank=put(landing,'HarbourShallows',water,lake),waves=put(landing,'HarbourRipples',ripples,ripple);
  const spark=put(landing,'HarbourReflections',glints,shine),wake=put(root,'HarbourKeel',keel,lake);
  const cabin=new Batch(),cabinGlow=new Batch(),stern=new Batch(),occlusion=new Batch();
  dressBoat(cabin,cabinGlow,stern,occlusion);
  put(boat,'HarbourRails',cabin,timber);put(boat,'HarbourSternLamp',stern,glass);
  put(boat,'HarbourSternSpill',cabinGlow,shine);put(boat,'HarbourBenchShade',occlusion,contact);
  halo(boat,[.36,1.308,-1.92],.445);
  // A tight core over the heels, with a longer diffuse lobe away from the key.
  const print=new Batch();
  print.disc(.095,0,.14,.31,.425,0x181120,.43);
  print.disc(0,.001,.035,.264,.186,0x100f20,.70);
  const shadow=put(boat,'HarbourFootShadow',print,contact);shadow.active=false;
  // Reuse the existing shadow reservation so Tailor cannot project a
  // second pair at controller height while the vessel rolls. Only the
  // solid, flat planks in the well receive these two small contact lobes.
  const wide=shadow.getComponent(MeshRenderer)!;
  const stamp=new Batch();
  stamp.disc(0,0,0,.093,.153,0x29162a,.31);
  stamp.disc(0,.0002,0,.056,.106,0x1a1023,.61);
  const pair=make(stamp);
  const prints=['L','R'].map(side=>{
   const node=put(shadow,'Boot contact '+side,pair,contact);node.active=false;
   return {node,side,foot:null as Node|null};
  });
  const heel=new Vec3(0,.00060,.09065),toe=new Vec3(0,.14280,.01954);
  const back=new Vec3(),front=new Vec3(),temp=new Vec3();
  function placeBoot(n:Node,bone:Node|null){
   if(!alive(bone)||!bone.activeInHierarchy){n.active=false;return;}
   Vec3.transformMat4(temp,heel,bone.worldMatrix);boat.inverseTransformPoint(back,temp);
   Vec3.transformMat4(temp,toe,bone.worldMatrix);boat.inverseTransformPoint(front,temp);
   const h=Math.min(back.y,front.y)-.0615,tilt=clamp(.5+(back.y-front.y)/.13);
   const x=mix(back.x,front.x,tilt),z=mix(back.z,front.z,tilt);
   const k=clamp(1-(h-.003)/.105)*clamp((.42-Math.abs(x))/.105)*
    clamp((.504-z)/.14)*clamp((z+.588)/.14);
   n.active=h>=-.026&&k>.025;
   if(!n.active)return;
   n.setPosition(x,.0636,z);
   n.setScale(k,1,k*(1-.83*Math.abs(tilt-.5)));
   n.setRotationFromEuler(0,Math.atan2(front.x-back.x,front.z-back.z)*deg,0);
  }
  const bench=new Batch();bench.disc(.012,0,-.55,.386,.145,0x26131a,.82);
  const seated=put(boat,'HarbourSeatShadow',bench,contact);seated.setPosition(0,.453,0);seated.active=false;
  const local=new Vec3(),b=new Vec3(),a=new Vec3();
  const moveShadow=(p:Node,x:number,y:number,z:number,scale:number,dx=0,dz=0)=>{
   if(shadow.parent!==p){shadow.setParent(p);shadow.layer=p.layer;}
   shadow.setPosition(x,y,z);shadow.setScale(scale,1,scale);shadow.setRotationFromEuler(-Math.atan(dz)*deg,0,Math.atan(dx)*deg);
   if(!shadow.active)shadow.active=true;
  };
  function contactFrame(elevation:Height|null){
   if(!alive(rider)||!rider.activeInHierarchy){seated.active=shadow.active=false;return;}
   boat.inverseTransformPoint(b,rider.worldPosition);
   const aboard=Math.abs(b.x)<.785&&b.y>-.23&&b.y<.93&&b.z>-1.5&&b.z<1;
   const sits=aboard&&Math.abs(b.x)<.38&&b.z<-.374&&b.z>-.76;
   seated.active=sits;
   if(aboard){
    moveShadow(boat,0,0,0,1);
    if(wide.enabled)wide.enabled=false;
    for(const boot of prints)placeBoot(boot.node,boot.foot);
    return;
   }
   if(!wide.enabled){for(const boot of prints)boot.node.active=false;wide.enabled=true;}
   meadow.inverseTransformPoint(a,rider.worldPosition);
   if(a.z>=23.16&&a.z<31.23&&Math.abs(a.x-1)<.795&&Math.abs(a.y-.75)<.54){
    moveShadow(meadow,a.x,.778,a.z,.95);return;
   }
   if(elevation&&a.z<23.21&&a.z>-26.06&&Math.abs(a.x)<8.5){
    const x=a.x,z=a.z,y=elevation(x,z);
    if(Math.abs(y-a.y)<.3){
     if(yard&&releaseRoad&&z>16.75&&z<23.16&&x>-.8&&x<2.76){
      const lane=yard(x,z);
      if(lane){
       const ease=clamp((z-22.83)/.33);
       moveShadow(meadow,x,Math.max(lane.y+.012,mix(lane.y+.012,.778,ease)),z,.91+.04*ease,lane.dx*(1-ease),lane.dz*(1-ease));return;
      }
     }
     if(yard&&x>1.95&&x<4.35&&z< -17&&z> -22.8){
      const road=yard(x,z);
      if(road){
       const t=clamp((-z-17)/1.2);
       moveShadow(meadow,x,mix(y+.055,road.y+.009,t),z,1-.24*t,road.dx,road.dz);return;
      }
     }
     const dx=(elevation(x+.22,z)-elevation(x-.22,z))/.44;
     const dz=(elevation(x,z+.22)-elevation(x,z-.22))/.44;
     moveShadow(meadow,x,y+.055,z,1,dx,dz);return;
    }
   }
   shadow.active=false;
  }
  let age=0,angle=0,prev=-10;
  function grade(w:number){
   if(Math.abs(w-prev)<.002)return;
   prev=w;
   for(const {m,day,night} of grades){
    const f=(k:number)=>Math.round(mix(day[k],night[k],w));
    m.setProperty('mainColor',new Color(f(0),f(1),f(2),m===shine||m===haze?Math.round(255*w):255));
   }
  }
  grade(uiNightWeight());
  advance=()=>{
   if(!alive(root)||!root.activeInHierarchy||!alive(meadow)||!alive(boat))return;
   const dt=Math.min(.05,Math.max(0,director.getDeltaTime()));age=(age+dt)%62.831853;
   const w=uiNightWeight();grade(w);
   contactFrame(ground);
   const eye=camera&&isValid(camera,true)&&alive(camera.node)?camera.node:null;
   const onSea=!plane||plane.activeInHierarchy&&!!plane.getComponent(MeshRenderer)?.enabled;
   const p=boat.worldPosition;
   for(let i=0;i<markers.length;i++){
    const m=markers[i];if(m.active!==onSea)m.active=onSea;
    if(onSea&&i>=2)m.setRotationFromEuler(.89*Math.sin(1.48*age+i),0,1.67*Math.sin(age*2.19+2*i));
   }
   for(const k of shores){
    k.mass.active=k.surf.active=onSea;
    if(onSea){
     const u=Math.sin(age*1.9+k.mass.position.x);
     k.surf.setScale(1+.028*u,1,1+.042*u);
    }
   }
   wake.active=onSea&&(!eye||Vec3.distance(eye.worldPosition,p)<57);
   if(wake.active){
    wake.setWorldPosition(p.x,SAIL_SEA_Y,p.z);
    wake.setWorldRotationFromEuler(0,angle*deg,0);
   }
   if(eye)meadow.inverseTransformPoint(local,eye.worldPosition);
   const near=!eye||Math.hypot(local.x-1,local.y-.5,local.z-27)<48;
   bank.active=waves.active=near&&onSea;spark.active=bank.active&&w>.01;
   if(waves.active)waves.setPosition(.082*Math.sin(age*1.2),0,.102*Math.cos(age*.8));
   if(spark.active)spark.setPosition(.045*Math.sin(age*2.6),0,.073*Math.cos(age*1.5));
   for(const n of halos){
    n.active=!!eye&&w>.01&&Vec3.distance(n.worldPosition,eye.worldPosition)<60;
    if(n.active&&eye)n.setWorldRotation(eye.worldRotation);
   }
  };
  director.on(Director.EVENT_BEFORE_DRAW,advance);
  return {dispose,bindRider(n:Node){releaseFootprint?.();rider=n;
   for(const boot of prints)boot.foot=find(n,'foot.'+boot.side);
   const shade=reserveFootprint(n,shadow);
   const road=yard;
   const unbind=road&&releaseRoad&&ground
    ? bindQuay(n,meadow,(x,z)=>{
      const lane=road(x,z);
      if(lane)return lane.y;
      // The meadow grid is split from (i,j) to (i+2,j-2).
      // Walking out through the side of the trail can put one
      // sole on either side. Use the triangle under each sole.
      const i=2*Math.floor(x/2),j=2*Math.ceil(z/2);
      const u=(x-i)*.5,v=(j-z)*.5;
      return (1-Math.max(u,v))*ground(i,j)+Math.min(u,v)*ground(i+2,j-2)+
       Math.abs(u-v)*(u>v?ground(i+2,j):ground(i,j-2))+.0007;
     })
    : null;
   releaseFootprint=()=>{unbind?.();shade();};},sync(cam:Camera|null,yaw:number){camera=cam;angle=yaw;}};
 }catch(e){dispose();throw e;}
}
