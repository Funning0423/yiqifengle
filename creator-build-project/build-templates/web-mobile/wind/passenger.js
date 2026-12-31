/* The only pose source is the loaded room character, at the first
 * fully drawn sit_hold. No prefab load, animation sampling, scene search,
 * silhouette fallback, mutation or ownership of the original resources.
 *
 * The small snapshot contains settled joint matrices, morph weights,
 * transforms, and the three mutable vertex streams (hands and sleeves).
 * Rigid meshes remain shared. The moving vehicle owns a single draw lease.
 */
(function(W){
'use strict';
const V12='21180072b0ad2bef4b6dfcac2016e7f0560b989a2a640f464a34112bd719322f';
const scenePoses=new WeakMap(),leases=new WeakMap();
const names=Array.from({length:16},(_,k)=>'m'+String(k).padStart(2,'0'));
const dynamic=/^(TravelerHand\.[LR]|向日葵色 · 连肩衣袖)$/;
const omit=/^(足下柔影\.|TravelerLinenShade|随风纪念 · )/;
const valid=o=>!!o&&o.isValid!==false;
const fail=reason=>{throw Error(reason)};
const issue=e=>String(e?.message||e).slice(0,180);
const triple=v=>[v.x,v.y,v.z];
const norm=(x,y,z)=>Math.sqrt(x*x+y*y+z*z);
const read=m=>{
 const a=new Float64Array(16);
 for(let j=0;j<16;j++)a[j]=m?.[names[j]]??m?.[j];
 if(!a.every(Number.isFinite))fail('invalid-character-matrix');
 return a
};
function times(a,b){
 const r=new Float64Array(16);
 for(let j=0;j<16;j+=4)for(let i=0;i<4;i++){
  r[j+i]=a[i]*b[j]+a[4+i]*b[j+1]+a[8+i]*b[j+2]+a[12+i]*b[j+3]
 }
 return r
}
function inverse(a){
 const x=a[5]*a[10]-a[9]*a[6],y=a[9]*a[2]-a[1]*a[10],z=a[1]*a[6]-a[5]*a[2];
 const det=a[0]*x+a[4]*y+a[8]*z;
 if(!(Math.abs(det)>1e-11))fail('singular-character-frame');
 const r=new Float64Array([x,y,z,0,
  a[8]*a[6]-a[4]*a[10],a[0]*a[10]-a[8]*a[2],a[4]*a[2]-a[0]*a[6],0,
  a[4]*a[9]-a[8]*a[5],a[8]*a[1]-a[0]*a[9],a[0]*a[5]-a[4]*a[1],0,0,0,0,1]);
 for(let j=0;j<12;j++)r[j]/=det;
 for(let j=0;j<3;j++)r[12+j]=-(r[j]*a[12]+r[4+j]*a[13]+r[8+j]*a[14]);
 return r
}
function point(m,x,y,z){
 return [x*m[0]+y*m[4]+z*m[8]+m[12],x*m[1]+y*m[5]+z*m[9]+m[13],x*m[2]+y*m[6]+z*m[10]+m[14]]
}
function identity(){
 if(window.__windApricot===true)fail('fitting-room-excluded');
 if(window.__characterCandidateIdentity?.glbSHA256!==V12)fail('v12-not-loaded')
}
function stool(chair,R,inv){
 let top=-Infinity,all=[];
 for(const r of chair.getComponentsInChildren(R)){
  const m=times(inv,read(r.node.worldMatrix));
  for(let i=0;i<(r.mesh?.struct?.primitives.length||0);i++){
   const p=r.mesh.readAttribute(i,'a_position');if(!p)continue;
   for(let j=0;j<p.length;j+=3){
    const v=point(m,p[j],p[j+1],p[j+2]);
    all.push(v);top=Math.max(top,v[1])
   }
  }
 }
 if(!(top>.29&&top<.565))fail('stool-top-unavailable');
 let minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity;
 for(const [x,y,z] of all)if(y>=top-.012){
  minX=Math.min(minX,x);maxX=Math.max(maxX,x);minZ=Math.min(minZ,z);maxZ=Math.max(maxZ,z)
 }
 if(!(minX<maxX&&minZ<maxZ))fail('stool-has-no-seat');
 return [(minX+maxX)*.5,top,(minZ+maxZ)*.5]
}
function rgba(v,n){
 if(!v)return;
 const k=v.length/n,normal=v instanceof Uint8Array||v instanceof Uint8ClampedArray?1/255:1;
 if(k!==3&&k!==4)fail('unsupported-vertex-colour');
 const out=new Float32Array(n*4);
 for(let i=0;i<n;i++){
  out[i*4]=v[i*k]*normal;out[i*4+1]=v[i*k+1]*normal;out[i*4+2]=v[i*k+2]*normal;
  out[i*4+3]=k===4?v[i*k+3]*normal:1
 }
 return out
}
function mutable(r){
 // Dynamic hands are in their own joint frames. Sleeves are already
 // measured in actor space. Never query their changing vertices en route.
 const m=r.mesh,p=m.readAttribute(0,'a_position'),ix=m.readIndices(0);
 if(!p?.length||!ix?.length||!p.every(Number.isFinite)||!ix.some(v=>v>0))
  fail('empty-dynamic-stream '+r.node.name);
 const g={positions:new Float32Array(p),indices:Array.from(ix)};
 g.colors=rgba(m.readAttribute(0,'a_color'),p.length/3);
 if(!g.colors)fail('missing-dynamic-colour '+r.node.name);
 return g
}
function palette(r,inv){
 const root=r.skinningRoot,sk=r.skeleton;
 if(!valid(root)||!sk?.joints?.length)fail('missing-skeleton '+r.node.name);
 return sk.joints.map((path,i)=>{
  const joint=path?root.getChildByPath(path):root,bind=sk.bindposes[i];
  if(!valid(joint)||!bind)return null;
  const m=times(times(inv,read(joint.worldMatrix)),read(bind));
  return {m,normal:inverse(m)}
 })
}
function remember(actor,chair,R){
 identity();
 if(!valid(actor)||actor.name!=='B_PASS2G_CURSOR'||!valid(chair))fail('missing-room-character');
 const motion=window.__worldLoading?.motion?.();
 if(motion?.clip!=='sit_hold')fail('sit-hold-required');
 const inv=inverse(read(actor.worldMatrix)),seat=stool(chair,R,inv);
 const all=[actor],paths=new Map([[actor,-1]]),frames=[],renderers=[],active=new Set();
 const local={};
 for(let i=0;i<all.length;i++){
  const n=all[i];
  for(const c of n.children){
   if(!c.active||omit.test(c.name))continue;
   const p=triple(c.position),s=triple(c.scale),q=[...triple(c.rotation),c.rotation.w];
   paths.set(c,frames.length);
   frames.push({parent:paths.get(n),name:c.name,p,q,s});all.push(c);
   if(c.name==='hips'||c.name==='foot.L'||c.name==='foot.R'){
    const m=times(inv,read(c.worldMatrix));local[c.name]=[m[12],m[13],m[14]]
   }
  }
 }
 for(const r of actor.getComponentsInChildren(R)){
  if(!r.enabled||!paths.has(r.node)||!valid(r.mesh))continue;
  const name=r.node.name,mesh=r.mesh,frame=paths.get(r.node),count=mesh.struct.primitives.length;
  if(dynamic.test(name)&&name.startsWith('TravelerHand.')){
   const channel=name.endsWith('.L')?'hand.R':'hand.L';
   if(r.node.parent?.name!==channel)fail('legacy-side-mismatch '+name)
  }
  const rec={name,frame,mesh,r,count};
  if(r.skeleton){
   rec.bones=palette(r,inv);
   rec.morph=Array.from({length:count},(_,i)=>{
    const targets=mesh.struct.morph?.subMeshMorphs[i]?.targets;
    if(!targets?.length||r.enableMorph===false)return [];
    return targets.map((t,j)=>{
     const weight=r.getWeight(i,j);
     if(!Number.isFinite(weight))fail('invalid-morph '+name);
     return weight
    })
   })
  }else if(dynamic.test(name))rec.frozen=mutable(r);
  renderers.push(rec);active.add(name)
 }
 for(const key of ['LOD0_G2_BODY','LOD0_G2_APRON','LOD0_G2_DRESS','脸颊与草帽','短发','眼神','眉梢与微笑',
                   'TravelerHand.L','TravelerHand.R','向日葵色 · 连肩衣袖','皮靴沿条.L','皮靴沿条.R']){
  if(!active.has(key))fail('missing-drawn-part '+key)
 }
 if(!local.hips||!local['foot.L']||!local['foot.R'])fail('missing-seated-joints');
 const drop=local.hips[1]-Math.min(local['foot.L'][1],local['foot.R'][1]);
 if(!(drop>.17&&drop<.591))fail('pose-is-not-seated');
 return {actor,frames,renderers,seat,local,time:motion.time}
}
// Called just once per room boot. Wait for the already scheduled hand
// and sleeve updates to finish. No animation state is created or replayed.
W.rememberTraveller=function(actor,chair,R,director){
 const scene=director?.getScene?.()||actor?.scene;
 if(!scene)return {ok:false,reason:'missing-room-scene'};
 const status={ok:false,reason:'first-home-frame-pending'};
 scenePoses.set(scene,status);
 let finish;
 const ready=new Promise(resolve=>{finish=resolve});
 const take=()=>{
  if(scenePoses.get(scene)!==status){finish(false);return}
  try{status.data=remember(actor,chair,R);status.ok=true;status.reason=''}
  catch(e){status.reason=issue(e)}
  finish(status.ok)
 };
 const event=director?.constructor?.EVENT_BEFORE_DRAW||director?.constructor?.EVENT_AFTER_UPDATE;
 if(event&&director.once)director.once(event,take);
 else take();
 return {ready,get ok(){return status.ok},get reason(){return status.reason}}
};

function deformations(rec,part,n){
 const {mesh}=rec,m=mesh.struct.morph?.subMeshMorphs?.[part],out=[];
 if(!m)return out;
 for(let j=0;j<rec.morph[part].length;j++){
  const weight=rec.morph[part][j];
  if(!weight)continue;
  const stream=name=>{
   const index=m.attributes.indexOf(name);
   if(index<0)return null;
   const v=m.targets[j].displacements[index],data=mesh.data;
   if(!v||v.offset+n*12>data.byteLength)fail('invalid-morph-stream '+rec.name);
   return new Float32Array(data.buffer,data.byteOffset+v.offset,n*3)
  };
  out.push({weight,p:stream('a_position'),n:stream('a_normal')})
 }
 return out
}
// Only referenced vertices are posed. In V12 degenerate triangles hide
// the superseded face, hair and limbs. Do not draw the old geometry.
function settle(rec,part){
 const {name,mesh, bones}=rec,ix=mesh.readIndices(part);
 if(!ix?.length)return null;
 const attr=k=>mesh.readAttribute(part,k),p=attr('a_position'),count=p?.length/3;
 if(!(count>0&&count<=65535))fail('invalid-vertex-count '+name);
 const map=new Int32Array(count).fill(-1),used=[],indices=[];
 for(let j=0;j<ix.length;j+=3){
  const a=ix[j],b=ix[j+1],c=ix[j+2];
  if(a===b||b===c||a===c)continue;
  for(let k=j;k<j+3;k++){
   const old=ix[k];if(!(old<count))fail('invalid-index '+name);
   if(map[old]===-1){map[old]=used.length;used.push(old)}
   indices.push(map[old])
  }
 }
 const n=used.length;
 if(!n)return null;
 const J=attr('a_joints'),A=attr('a_weights'),N=attr('a_normal'),uv=attr('a_texCoord');
 const C=rgba(attr('a_color'),count),stride=J?.length/count;
 if(!(stride>=1&&stride<=4&&A?.length===count*stride))fail('unsupported-skin-layout '+name);
 // Mesh.readAttribute returns the source skeleton indices. Cocos
 // maps them to palette slots only when creating its GPU buffers
 // (jointMap.indexOf(sourceIndex)). A second mapping would fold an
 // apron onto unrelated joints and skip the fingers entirely.
 const moves=deformations(rec,part,count),positions=new Float32Array(3*n),geo={positions,indices};
 if(C)geo.colors=new Float32Array(4*n);
 if(uv)geo.uvs=new Float32Array(2*n);
 if(N)geo.normals=new Float32Array(3*n);
 for(let i=0;i<n;i++){
  const j=used[i],k=3*j;
  let x=p[k],y=p[k+1],z=p[k+2],dx=N?.[k]??0,dy=N?.[k+1]??1,dz=N?.[k+2]??0;
  for(let u=0;u<moves.length;u++){
   const {p:P,n:H,weight:w}=moves[u];
   if(P){x+=P[k]*w;y+=P[k+1]*w;z+=P[k+2]*w}
   if(H){dx+=H[k]*w;dy+=H[k+1]*w;dz+=H[k+2]*w}
  }
  let X=0,Y=0,Z=0,nx=0,ny=0,nz=0,total=0;
  for(let h=0;h<stride;h++){
   const at=j*stride+h,w=A[at];if(!w)continue;
   const jointIndex=J[at],b=bones[jointIndex];
   if(!b)fail('missing-bone '+name+' '+jointIndex);
   const {m,normal:q}=b;
   X+=w*(x*m[0]+y*m[4]+z*m[8]+m[12]);
   Y+=w*(x*m[1]+y*m[5]+z*m[9]+m[13]);
   Z+=w*(x*m[2]+y*m[6]+z*m[10]+m[14]);
   nx+=w*(dx*q[0]+dy*q[1]+dz*q[2]);
   ny+=w*(dx*q[4]+dy*q[5]+dz*q[6]);
   nz+=w*(dx*q[8]+dy*q[9]+dz*q[10]);
   total+=w
  }
  if(!total||!Number.isFinite(X+Y+Z+total))fail('unbound-vertex '+name);
  positions[3*i]=X/total;positions[3*i+1]=Y/total;positions[3*i+2]=Z/total;
  if(N){
   const l=norm(nx,ny,nz)||1;
   geo.normals[3*i]=nx/l;geo.normals[3*i+1]=ny/l;geo.normals[3*i+2]=nz/l
  }
  if(uv){geo.uvs[2*i]=uv[2*j];geo.uvs[2*i+1]=uv[2*j+1]}
  if(C)for(let b=0;b<4;b++)geo.colors[i*4+b]=C[j*4+b]
 }
 return geo
}
function measurements(pose,ride,geos){
 // Match the measured load-bearing cloth and lower sole with one
 // uniform scale. Never shear a foot, rotate the skeleton or edit a bone.
 const [x,y,z]=pose.seat;
 let cloth=Infinity,shoe=Infinity,fore=-Infinity,rear=Infinity;
 for(const {name,part,geo} of geos){
  const dress=name==='LOD0_G2_DRESS',sole=name==='LOD0_G2_BODY'&&(part===1||part===2);
  if(!dress&&!sole)continue;
  const p=geo.positions;
  for(let k=0;k<p.length;k+=3){
   const h=p[k+1],a=p[k]-x,b=p[k+2]-z;
   if(dress&&a*a+b*b<=.138**2&&h>y-.062&&h<y+.071)cloth=Math.min(cloth,h);
   if(sole){
    shoe=Math.min(shoe,h);
    fore=Math.max(fore,b);rear=Math.min(rear,b)
   }
  }
 }
 if(!Number.isFinite(shoe)||shoe<-.087||shoe>.141||fore<.111||fore>.922)fail('invalid-seated-sole');
 const top=Number.isFinite(cloth)?cloth:y;
 const [sx,sy,sz]=ride.seat,height=sy-ride.floorY;
 const scale=(height-.001)/(top-shoe);
 if(!(scale>.72&&scale<1.325))fail('seat-scale-out-of-range '+scale.toFixed(3));
 const root=[sx-scale*z,sy-scale*top,sz+scale*x];
 return {root,scale,shoe,cloth:Number.isFinite(cloth)?cloth:null,stool:y,shoeY:root[1]+shoe*scale,
  floorY:ride.floorY,shoeX:[sx+scale*rear,sx+scale*fore],seat:ride.seat.slice()}
}

const nothing=()=>{};
function vacancy(reason){return {ok:false,reason,root:null,frame:nothing,dispose:nothing,stats:null}}
W.attachTraveller=function(view,parent,ride){
 const cc=view?.cc,scene=cc?.director?.getScene?.(),status=scenePoses.get(scene);
 if(!status?.ok)return vacancy(status?.reason||'room-capture-unavailable');
 if(!valid(parent)||!Array.isArray(ride?.seat)||ride.seat.length!==3||!Number.isFinite(ride.floorY))
  return vacancy('missing-ride-seat');
 if(leases.has(scene))return vacancy('passenger-already-mounted');
 const {data:pose}=status;
 const own=[],copies=new Map();
 let root=null,closed=false,crown=null;
 const stats={clip:'sit_hold',time:pose.time,forward:'+X',kind:ride.kind,meshes:0,vertices:0,
  sharedMeshes:0,streams:0,morphs:0,materialCopies:0};
 function dispose(){
  if(closed)return;
  closed=true;leases.delete(scene);crown=null;
  if(valid(root)){root.active=false;root.destroy()}
  copies.clear();
  const rows=own.splice(0).reverse();
  if(!rows.length)return;
  const release=()=>{for(const r of rows)if(valid(r))r.destroy()};
  const event=cc.Director?.EVENT_AFTER_DRAW;
  if(event&&cc.director.getScene()===scene)cc.director.once(event,release);
  else release()
 }
 function node(name,target){
  const n=new cc.Node(name);
  n.layer=parent.layer;
  if(target)target.addChild(n);
  return n
 }
 function material(r,index){
  const original=r.getSharedMaterial?.(index)||r.sharedMaterials?.[index]||r.sharedMaterials?.[0];
  if(!valid(original))fail('missing-seated-material '+r.node.name);
  const live=r.getRenderMaterial?.(index);
  if(!valid(live)||live===original||original.effectName==='builtin-unlit')return original;
  // An instance belongs to its original renderer. Never hand it to a
  // second renderer, which would otherwise take over its lifetime.
  if(!copies.has(live)){
   const m=new cc.Material();own.push(m);m.copy(live);copies.set(live,m);stats.materialCopies++
  }
  return copies.get(live)
 }
 function draw(n,rec,geo,part){
  const r=n.addComponent(cc.MeshRenderer);
  if(geo){
   const mesh=cc.utils.createMesh(geo,undefined,{calculateBounds:true});
   own.push(mesh);r.mesh=mesh;r.setSharedMaterial(material(rec.r,part),0);
   stats.meshes++;stats.vertices+=geo.positions.length/3
  }else{
   r.mesh=rec.mesh;
   for(let i=0;i<rec.count;i++)r.setSharedMaterial(material(rec.r,i),i);
   stats.sharedMeshes++
  }
 }
 try{
  identity();
  if(!valid(pose.actor)||pose.actor.scene!==scene)fail('room-character-released');
  root=node('Wind·沿途乘客');
  root.active=false;
  const cache=[],geos=[],order=[];
  const branch=k=>{
   if(k<0)return root;
   if(cache[k])return cache[k];
   const f=pose.frames[k];
   let base=branch(f.parent);
   if(f.name==='风过发梢'){
    crown=node('Wind·看向前方',base);base=crown
   }
   const n=node(f.name,base);cache[k]=n;
   n.setPosition(...f.p);n.setRotation(...f.q);n.setScale(...f.s);
   return n
  };
  for(const rec of pose.renderers){
   if(!valid(rec.mesh)||!valid(rec.r))fail('retired-resource '+rec.name);
   if(rec.bones){
    for(let i=0;i<rec.count;i++){
     const geo=settle(rec,i);
     if(!geo)continue;
     stats.morphs+=rec.morph[i].filter(v=>v!==0).length;
     geos.push({name:rec.name,part:i,geo});
     order.push({rec,geo,i})
    }
   }else{
    if(rec.frozen)stats.streams++;
    order.push({rec})
   }
  }
  const fit=measurements(pose,ride,geos);Object.assign(stats,fit);
  // A second renderer of the seated pose would remain in the car when
 // the traveller stands. Choose the single original skeleton *before*
 // allocating any static meshes. Its clock is supplied by the ride.
 if(ride.kind==='lift'&&ride.doors&&!view.reduced){
  const actor=window.__windHost?.createPassenger?.(parent,stats);
  if(actor){
   root.destroy();root=null;leases.set(scene,actor.root);
   let last=NaN;
   const frame=t=>{
    if(!closed&&Number.isFinite(t)){
     let left=Number.isFinite(last)?Math.max(0,t-last):0;last=t;
     // A tap fast-forwards through a bounded piece of a performance.
     // Normal deltas follow the foreground journey clock.
     while(left>1e-7){
      const dt=Math.min(.12,left);
      if(!actor.advance(dt))break;
      left-=dt
     }
    }
   };
   return {...actor,ok:true,reason:'',stats,frame,
    dispose(){try{actor.dispose()}finally{dispose()}}}
  }
 }
 // Only the mail van needs another pose. Its hands follow the wheel,
  // never the current screen side. Leave the snapshot and cabin intact.
  const grip=ride.kind==='cart'&&W.seatGrip?.(pose,ride,geos,fit);
  if(grip)stats.grip=grip.stats;
  for(const {rec,geo,i}of order){
   if(geo)draw(node(rec.name+'·'+i,root),rec,geo,i);
   else draw(branch(rec.frame),rec,grip?.get?.(rec)||rec.frozen,0)
  }
  root.setScale(fit.scale,fit.scale,fit.scale);
  root.setRotationFromEuler(0,90,0);root.setPosition(...fit.root);
  // Keep the pose stable below the collar. A slight movement of the
  // whole headpiece follows the route, without moving the hands or feet.
  const still=view.reduced;
  const frame=(t=0,speed=0,distance=0)=>{
   if(closed||still||!valid(crown))return;
   const drive=Math.min(1,Math.abs(speed)*.27);
   const pitch=.69*Math.sin(1.71*t)+.36*drive*Math.sin(.827*distance);
   const yaw=-4.4-2.65*Math.sin(.93*t+.318)-1.73*drive;
   crown.setRotationFromEuler(pitch,yaw,.32*Math.sin(1.49*t))
  };
  parent.addChild(root);root.active=true;leases.set(scene,root);frame(0,0,0);
  return {ok:true,root,frame,dispose,stats,reason:''}
 }catch(e){
  dispose();
  return vacancy(issue(e))
 }
};
})(window.WindSpace);
