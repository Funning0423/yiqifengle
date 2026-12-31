import {NativeFeed} from './NativeFeed';
import {reducedMotion} from '../ui/UiPrefs';
import {GatherPieces} from './GatherPieces';
import {GardenMesh,mesh,bud,roll,glow,loft,ramp} from './GardenMesh';
import {keepsakeMesh,keepsakeInk,hasStock} from './StageKeepsakes';
import {installLakeWakes} from './LakeFootprints';
import {TouchLift} from './TouchLift';
import {LakeSpray} from './LakeSpray';
import {director,Director,Material,MeshRenderer,Node,Texture2D,isValid} from 'cc';
import {LAKESIDE_PIECE_GLBS} from './LakesideSceneData';
import {MainlandBeds} from './MeadowSkyBeds';
import {authoredCell,LakesidePieceMotion,LAKE_PIECE_REST_Y,LAKE_PIECE_SCALE,sourceCell,writeLakePulse} from './LakesidePieceMotion';
import type {NativeBoardPresentation} from '../world-r2/LevelBackground';
/** A bell rides at the edge of the occupied lily pad. Each struck note
 * lights a real bead, whether the cause was a match, a line or a cascade. */
class LakeChimes extends GardenMesh {
 private rows=new Map<number,{brass:Node,beads:Node[],done:boolean,progress:number,pulse:number,root:Node}>();
 private key='';
 private quiet=true;
 get ringing(){return !this.quiet;}
 constructor(root:Node,layer:number){
  super(root,'塘中风铃');
  this.group.layer=layer;
  const glints=mesh(),floating=mesh(),rand=roll(372);
  for(let i=0;i<124;i++){
   const side=rand()<.5?1:-1;
   const x=(rand()-.5)*8.8,z=side>0?16.19+rand()*1.38:7.76-rand()*2.9;
   const r=.044+.2*rand();
   if(i%6===0){
    bud(floating,x,.028,z,r*.26,.018,r*.11,rand()<.5?0xffefa8:0xffcbc6,6);
   }else{
    glow(glints,x,.014,z,r,.013+.014*rand(),0xb6ffe4,.21+.29*rand());
   }
  }
  this.paint('花筏',floating,[1,.98,.95],[.67,.84,1.24]);
  this.paint('湖光',glints,[.96,1,.99],[.45,.69,1.05],2,2);
  this.load();
 }
 private add(i:number,hits:number){
  const p=sourceCell(i),g=mesh(),h=mesh(),pearl=mesh(),x=p.x+.267,z=p.z+.274;
  const stand=new Node('铃座-'+i);stand.layer=this.group.layer;this.group.addChild(stand);stand.setPosition(x,.23,z);
  const bind=({node}: {node:Node})=>{node.setParent(stand);return node;};
  // Small green enamel saddle beneath the gold body.
  loft(h,0,0,0,[[-.105,0,0,0x133638],[-.067,.216,.179,0x286461],[.006,.201,.174,0x18756e],[.05,0,0,0x62c294]],12);
  bind(this.paint('青瓷托',h,[.93,1,1],[.65,.86,1]));
  loft(g,0,0,0,[[.012,0,0,0x762b19],[.035,.143,.146,0xb44f16],[.069,.161,.162,0xffb425],[.097,.158,.156,0xffec8a],
   [.104,.123,.129,0xf1931c],[.214,.116,.106,0xfdb82e],[.266,.074,.077,0xffda51],[.277,0,0,0xfffaad]],14);
  // Rotate into the near-overhead lens so the crown and lip are both visible.
  bud(g,0,.318,0,.038,.042,.032,0xfff6b5);
  bud(g,0,.035,.141,.045,.041,.047,0xb84315,7);
  bud(g,-.048,.203,.101,.025,.04,.017,0xffffdb,6);
  const brass=bind(this.paint('风铃',g,[1.1,1.03,.99],[1.19,1.07,.97]));
  brass.setRotationFromEuler(-63,0,0);
  brass.setPosition(0,.23,.113);
  const beads:Node[]=[];
  const n=Math.min(8,Math.max(1,hits));
  for(let k=0;k<n;k++){
   const a=(k-(n-1)*.5)*.49+Math.PI*.5,xx=.256*Math.cos(a),zz=.25*Math.sin(a);
   bud(pearl,xx,.035,zz,.061,.055,.06,0x9d5b32,7);
   const one=mesh();
   bud(one,xx,.087,zz,.052,.041,.052,0xffe971,7);
   bud(one,xx-.009,.117,zz+.005,.021,.015,.018,0xfffed3,6);
   const b=bind(this.paint('铃珠',one,[1.05,1,.97],[1.15,1.09,1.05]));b.active=false;beads.push(b);
  }
  bind(this.paint('珠孔',pearl,[.96,.97,1],[.87,.87,1]));
  const item={brass,beads,done:false,progress:0,pulse:0,root:stand};this.rows.set(i,item);
  return item;
 }
 read(a:any){
  if(!a)return;
  if(this.key!==a.attemptId){this.key=a.attemptId;for(const item of this.rows.values()){item.root.active=false;item.progress=0;item.pulse=0;}}
  for(const p of a.regionPieces||[]){
   const o=this.rows.get(p.index)||this.add(p.index,p.hits);
   if(p.progress>o.progress){o.pulse=1;this.quiet=false;}
   o.progress=p.progress;o.done=p.done;o.root.active=!p.done||o.pulse>0;
   o.beads.forEach((b,i)=>b.active=i<o.progress);
   if(!o.pulse)o.root.setScale(1,1,1);
  }
  this.tick(0);
 }
 surface(scaleAt:(i:number)=>number){
  for(const [i,item] of this.rows)if(!item.done&&!item.pulse){
   const s=scaleAt(i);item.root.setScale(s,s,s);
  }
 }
 private lastT=0;
 protected drift(t:number){
  const dt=t-this.lastT;this.lastT=t;this.quiet=true;
  for(const o of this.rows.values()){
   if(o.pulse<=0)continue;
   o.pulse=Math.max(0,o.pulse-dt*1.25);
   const w=o.pulse,beat=w*Math.sin(18*(1-w));
   const r=(o.done?ramp(w*2.2):1)*(1+.21*w*Math.sin((1-w)*Math.PI));
   o.brass.setRotationFromEuler(-63,0,beat*33);
   o.root.setScale(Math.max(.001,r),Math.max(.001,r),Math.max(.001,r));
   if(w>0)this.quiet=false;else if(o.done)o.root.active=false;
  }
 }
}
const near=(a:number,b:number)=>Number.isFinite(a)&&Math.abs(a-b)<1e-4;
const localPose=(n:Node)=>[n.position.x,n.position.y,n.position.z,n.rotation.x,n.rotation.y,n.rotation.z,n.rotation.w,n.scale.x,n.scale.y,n.scale.z];
export function isLakesideBoardActor(n:Node):boolean{return /^(PC_|RING_|SHD_)/.test(n.name);}
/** Bind the already-loaded authored meshes, not duplicate prefabs or generated sprites.
 * All 49 slots, receivers, contact discs and the three storyboard-only airborne pieces
 * are excluded from the board static merge. Journey does not use this binder. */
export function mountLakesideNativeBoard(root:Node,glb:(n:Node)=>string|undefined,water:Material,mirror?:(state:any)=>void){
  const slots:Node[]=[],rs:MeshRenderer[]=[],rings:Node[]=[],shadows:Node[]=[],props:Node[]=[];
  const descriptors=new Map<number,{mesh:NonNullable<MeshRenderer['mesh']>;mat:NonNullable<MeshRenderer['sharedMaterials'][number]>}>();
  for(const n of root.children){
    const pc=authoredCell(n.name,'PC'),ri=authoredCell(n.name,'RING'),sh=authoredCell(n.name,'SHD');
    const i=Math.max(pc,ri,sh);if(i<0){if(/^PC_new_/.test(n.name))props.push(n);continue;}
    const p=sourceCell(i);if(Math.abs(n.position.x-p.x)>1e-4||Math.abs(n.position.z-p.z)>1e-4)throw Error('lake anchor drift '+n.name);
    const target=pc>=0?slots:ri>=0?rings:shadows;if(target[i])throw Error('duplicate lake anchor '+n.name);target[i]=n;
    const renderers=n.getComponentsInChildren(MeshRenderer);
    if(renderers.length!==1||!renderers[0].mesh||!renderers[0].enabled)throw Error('lake authored renderer missing/merged '+n.name);
    if(pc>=0){const r=rs[i]=renderers[0],type=LAKESIDE_PIECE_GLBS.indexOf(glb(n)||'');
      if(type<0||r.sharedMaterials.length!==1||!r.sharedMaterials[0])throw Error('lake native piece descriptor '+n.name);
      descriptors.set(type,{mesh:r.mesh!,mat:r.sharedMaterials[0]});}
    else if(glb(n)!==(ri>=0?'LK_ripple_ring.glb':'LK_contact_shadow.glb'))throw Error('lake receiver asset '+n.name);
  }
  for(let i=0;i<49;i++)if(!slots[i]||!rings[i]||!shadows[i])throw Error('lake native owner incomplete '+i);
  // Freeze the local path from each renderer to its authored slot. An enabled shell
  // is no substitute for a disabled, detached, collapsed or displaced GLB child.
  const childPaths=slots.map((slot,k)=>{
    const path:Array<{node:Node;parent:Node;pose:number[]}>=[];let n:Node|null=rs[k].node;
    while(n&&n!==slot){if(!n.parent)throw Error('lake renderer not owned by its slot');path.push({node:n,parent:n.parent,pose:localPose(n)});n=n.parent;}
    if(n!==slot)throw Error('lake renderer not within its slot');return path;
  });
  if(descriptors.size!==6)throw Error('lake six native mesh kinds required');
  // LK_lake is the sole shading recipient. Its authored mesh has an identity transform
  // inside the prefab and the parent placement is (0,0,-8). Shader coordinates are lake-
  // local, not screen / cc_time / presentation-camera dependent.
  const lake=root.children.find(n=>glb(n)==='LK_lake.glb');
  if(!lake||lake.position.x!==0||lake.position.y!==0||lake.position.z!==-8||
    lake.rotation.x!==0||lake.rotation.y!==0||lake.rotation.z!==0||lake.rotation.w!==1||
    lake.scale.x!==1||lake.scale.y!==1||lake.scale.z!==1||
    !lake.getComponentsInChildren(MeshRenderer).some(r=>r.sharedMaterials.includes(water)))throw Error('lake authored water receiver not installed');
  const bytes=new Uint8Array(8*8*4),mask=new Texture2D();let dirty=false,uploads=0;
  const flush=()=>{if(dirty){mask.uploadData(bytes);dirty=false;uploads++;}};
  try{mask.reset({width:8,height:8,format:Texture2D.PixelFormat.RGBA8888});
    mask.setFilters(Texture2D.Filter.NEAREST,Texture2D.Filter.NEAREST);mask.setMipFilter(Texture2D.Filter.NONE);
    mask.setWrapMode(Texture2D.WrapMode.CLAMP_TO_EDGE,Texture2D.WrapMode.CLAMP_TO_EDGE);
    dirty=true;flush();water.setProperty('boardPulseMask',mask);
  }catch(e){mask.destroy();throw e;}
  const themed=hasStock('lakeside'),release:(()=>void)[]=[];
  if(themed){
    release.push(installLakeWakes(shadows));
    const dye=keepsakeInk();release.push(()=>dye.destroy());
    for(let i=0;i<6;i++){
      const mesh=keepsakeMesh('lakeside',i,.803,.035);
      descriptors.set(i,{mesh,mat:dye});release.push(()=>mesh.destroy());
    }
  }
  for(const n of props.concat(slots,rings,shadows))n.active=false;
  const lastType=Array(49).fill(-1),cellOf=Array(49).fill(-1),identity=Array(49).fill(-1);
  let dead=false,visible=false,paused=true,listening=false,stable:any=null;
  const lift=new TouchLift(),spray=new LakeSpray(root,rings[0].layer),bells=new LakeChimes(root,rings[0].layer);let brushed=-1;
  // The UI canvas draws after the lake scene, so its old opaque moss hid the
  // entire fruit. Plant it beside the stone instead. Each layer belongs to the
  // current rendered state, just as the meadow and sky garden do.
  const beds=new MainlandBeds(root,Array.from({length:49},(_,i)=>{
    const p=sourceCell(i);return {centre:[p.x,.013,p.z],rotation:[0,0,0,1],width:1.087};
  }));
  beds.contact.active=false; // lake tiles already have water contact shadows
  const endTouch=()=>{brushed=-1;lift.release();};
  const gather=new GatherPieces(slots,size=>beds.settle(size,k=>cellOf[k]),shadows);
  const motion=new LakesidePieceMotion({
    piece(k,id,type,cell,x,y,z,scale){const n=slots[k],r=rs[k],d=descriptors.get(type)!;
      if(lastType[k]!==type){
        if(!n.active)n.active=true;
        r.mesh=d.mesh;r.setSharedMaterial(d.mat,0,true);lastType[k]=type;
      }
      if(identity[k]!==id){identity[k]=id;n.name='LakeTile-'+id;n.setRotationFromEuler(0,(id%11-5)*4,0);}
      const sh=shadows[k],ss=Math.max(0,scale);
      if(n.position.x!==x||n.position.y!==y||n.position.z!==z)n.setPosition(x,y,z);
      if(n.scale.x!==ss)n.setScale(ss,ss,ss);n.active=ss>0;
      if(sh.position.x!==x||Math.abs(sh.position.y-.008)>.0001||sh.position.z!==z)sh.setPosition(x,.008,z);
      const contact=.74*ss*Math.max(0,Math.min(1,(y+.16)/(LAKE_PIECE_REST_Y+.16)));
      if(sh.scale.x!==contact)sh.setScale(contact,contact,contact);
      sh.active=n.active&&contact>0;cellOf[k]=cell;
    },
    off(k){slots[k].active=false;shadows[k].active=false;cellOf[k]=-1;identity[k]=-1;},
    spring:(x,z,flow)=>spray.spill(x,z,flow*.39,.24),
    ring(i,scale,energy){if(writeLakePulse(bytes,i,scale,energy))dirty=true;const n=rings[i];n.active=scale>0;if(scale>0)n.setScale(scale,scale,scale);}
  },new NativeFeed(reducedMotion));
  const tick=()=>{if(dead||!visible||paused)return;const dt=director.getDeltaTime();motion.tick(dt);spray.tick(dt);bells.tick(dt);arm();};
  const arm=()=>{if(!dead)flush();const want=!dead&&visible&&!paused&&(motion.busy||spray.active||bells.ringing);
    if(want===listening)return;listening=want;if(want)director.on(Director.EVENT_BEFORE_DRAW,tick);else director.off(Director.EVENT_BEFORE_DRAW,tick);};
  const presentation:NativeBoardPresentation={
    // The existing UI timer is a minimum dwell, not authority to skip the last
    // physical frame on a slow draw. The adapter also checks the active lens.
    atMotionEnd:()=>!dead&&visible&&!paused&&motion.reachedTarget,
    gesture(g){
      if(!g){endTouch();return;}
      if(dead||paused||!visible||!stable||g.attempt!==stable.attemptId||motion.currentToken)return;
      const n=slots[cellOf.indexOf(g.index)];if(!lift.move(n,g,1.1))return;
      const next=g.target>=0?g.target:g.index;
      if(brushed!==next){
        const p=sourceCell(g.index);brushed=next;
        motion.touchCell(next);
        spray.spill(p.x+g.dx*.72,p.z+g.dy*.72,g.dx,g.dy);arm();
      }
    },
    canInput(stageId){
      if(dead||!visible||paused||motion.currentToken||!root.activeInHierarchy||stable?.stageId!==stageId||!stable?.attemptId)return false;
      // Check actual enabled scene nodes, type-specific source meshes and anchored coordinates
      // immediately before a durable R5 intent; a stale UI snapshot alone is not readiness.
      if(!Array.isArray(stable.board)||stable.board.length!==49)return false;
      const seenCells=new Set<number>(),seenIds=new Set<number>(),seenRenderers=new Set<MeshRenderer>();
      for(let k=0;k<49;k++){
        const n=slots[k],r=rs[k],i=cellOf[k],t=stable.board[i],p=sourceCell(i);
        if(!t||seenCells.has(i)||seenIds.has(t.id)||seenRenderers.has(r)||t.id!==identity[k]||t.type!==lastType[k])return false;
        const d=descriptors.get(t.type);
        if(!d||!isValid(d.mesh,true)||!isValid(d.mat,true)||!isValid(n,true)||n.parent!==root||!n.activeInHierarchy||!isValid(r,true)||!r.enabled||
          r.enabledInHierarchy===false||!isValid(r.node,true)||!r.node.activeInHierarchy||r.mesh!==d.mesh||
          r.sharedMaterials.length!==1||r.sharedMaterials[0]!==d.mat)return false;
        const v=lift.pose(n);if(!near(v.x,p.x)||!near(v.y,LAKE_PIECE_REST_Y)||!near(v.z,p.z)||
          !near(n.scale.x,LAKE_PIECE_SCALE)||!near(n.scale.y,LAKE_PIECE_SCALE)||!near(n.scale.z,LAKE_PIECE_SCALE))return false;
        const ws=r.node.worldScale;if(!ws||![ws.x,ws.y,ws.z].every(v=>Number.isFinite(v)&&Math.abs(v)>1e-5))return false;
        for(const child of childPaths[k]){
          if(!isValid(child.node,true)||!child.node.activeInHierarchy||child.node.parent!==child.parent||
            !localPose(child.node).every((v,j)=>near(v,child.pose[j])))return false;
        }
        seenCells.add(i);seenIds.add(t.id);seenRenderers.add(r);
      }
      return seenCells.size===49&&seenIds.size===49&&seenRenderers.size===49;
    },
    render(s){if(dead)return;gather.begin(s);endTouch();stable=null;motion.render(s);gather.finish(s);bells.read(s?.active);if(s?.active?.region==='lake'){beds.sync(s.active);mirror?.(s.active);}if(s?.state==='run.ready'&&!s.hidden&&!s.readOnly&&s?.active?.region==='lake')stable=s.active;arm();},
    start(v,s){if(dead||!visible||paused||s?.active?.region!=='lake')return;motion.begin(v,s.active.board,/^r0[45]-lake-0[1-6]$/.test(s.active.stageId));arm();},
    finish(t){if(dead)return;motion.finish(t);arm();},
    cancel(){if(dead)return;endTouch();spray.clear();motion.cancel();arm();}
  };
  // Temporary covers suspend the clock in place. Provider cancel or a new
  // snapshot still retires the token and supplies the authoritative board.
  return {presentation,setVisible(v:boolean){visible=v;if(!v){endTouch();spray.clear();}arm();},setPaused(v:boolean){paused=v;if(v){endTouch();spray.clear();}arm();},
    // Before input opens the lens supplies the same time to every slot.
    // A small wave reaches the near bank last. Restore exact rest values,
    // including the contact shadow, before the camera can authorize taps.
    emerge(u:number){
      if(dead||!stable||motion.currentToken||stable?.region!=='lake')return;
      const wave=(i:number)=>{
       if(u>=1)return 1;
       const delay=.034*Math.floor(i/7)+.017*Math.abs(i%7-3);
       return .01+.99*ramp((u-delay)/.746);
      };
      for(let k=0;k<49;k++){
       const i=cellOf[k];if(i<0)continue;
       const s=wave(i),size=LAKE_PIECE_SCALE*s,contact=.74*size;
       const a=slots[k],b=shadows[k];
       a.setPosition(a.position.x,u>=1?LAKE_PIECE_REST_Y:LAKE_PIECE_REST_Y*s-.186*(1-s)+.062*Math.sin(s*Math.PI),a.position.z);
       a.setScale(size,size,size);b.setScale(contact,contact,contact);
      }
      bells.surface(wave);
    },
    rest(){if(dead)return;paused=true;visible=false;endTouch();spray.clear();
      for(const n of [...slots,...rings,...shadows])n.active=false;
      bytes.fill(0);dirty=true;arm();},
    diagnostics:()=>({pieces:identity.filter(id=>id>=0).length,receivers:rings.length,meshKinds:descriptors.size,waterMaskUploads:uploads,clock:listening}),
    dispose(){if(dead)return;dead=true;gather.reset();endTouch();beds.dispose();bells.dispose();spray.dispose();motion.dispose();arm();mask.destroy();for(const free of release)free();}};
}
