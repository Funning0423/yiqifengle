// I4-only mainline scene receiver. Does not submit moves/advance/save.
// Caller must also own a verified draw/project/pick lease for the whole native board.
import { Mat4, MeshRenderer, Node, Quat, Vec3, isValid } from 'cc';
const ROOTS = [8, 12, 16, 24, 32, 36, 40];
type Packet = {stage:string; attempt:string; token:string; ops:readonly {kind:string; index?:number; before?:number; after?:number}[]};
export type GardenOwnership = { current:()=>boolean; phase:()=>string|null; subscribeLoss:(cancel:()=>void)=>()=>void };
// Spatial source of truth: translations from the original I4 garden.glb (SHA256
// 2e13c9d4ea5e9e662b4c3ac756de1c049cbcc0a424fc1c44759593e86a208e6e).
// All 14 meshes are authored without rotations; roots have unit scale and the
// flower's runtime uniform scale comes exclusively from validated root packets.
const authored:Readonly<Record<string,readonly number[]>>={"I4_Root_8":[5.918668,0.006698876153677702,2.685807],"I4_Root_12":[7.014193,-0.00035834312438964844,2.918668],"I4_Root_16":[6.134334,-0.00035834312438964844,3.017903],"I4_Root_24":[6.287399,-0.00035834312438964844,3.336694],"I4_Root_32":[6.596967,-0.00035834312438964844,3.68875],"I4_Root_36":[5.748408,0.002232208615168929,3.794638],"I4_Root_40":[6.781332,0.0034339784178882837,4.014193],"I4_Sprout_8":[5.99184261653516,0.0036213408932089805,2.651072643881995],"I4_Sprout_12":[6.950282805474408,-0.0013583431243896485,2.9684323148822624],"I4_Sprout_16":[6.185744122951354,-0.0013583431243896485,2.955309076507965],"I4_Sprout_24":[6.307251171958,-0.0013583431243896485,3.2581644433442416],"I4_Sprout_32":[6.581479448243706,-0.0013583431243896485,3.6092444294995873],"I4_Sprout_36":[5.780754501881908,-0.0013583431243896485,3.868899051810513],"I4_Sprout_40":[6.733455051620575,-0.0002924674297682941,3.9488569623647574]};
const axis=['m00','m01','m02','m03','m04','m05','m06','m07','m08','m09','m10','m11','m12','m13','m14','m15'] as const;
const near=(a:number,b:number)=>Number.isFinite(a)&&Math.abs(a-b)<.00002;
const sameMat=(a:Mat4,b:Mat4)=>axis.every(k=>near(a[k],b[k]));
// Compose the entire ancestor chain in board coordinates, independently of
// mutable world positions or camera projection. Drop ONLY the leaf's own
// commanded scale when testing its basis, including when a flower is dormant.
const one=new Vec3(1,1,1);
function basis(n:Node,board:Node|null,out:Mat4,local:Mat4):boolean{
  let cur:Node|null=n;let first=true;
  while(cur!==board){if(!cur||!isValid(cur,true))return false;
    Mat4.fromRTS(local,cur.rotation,cur.position,first?one:cur.scale);
    if(first){for(const k of axis)out[k]=local[k];first=false;}
    else Mat4.multiply(out,local,out);
    cur=cur.parent;
  }
  return !first;
}
type Pin={r:MeshRenderer;n:Node;layer:number;mesh:MeshRenderer['mesh'];mats:MeshRenderer['sharedMaterials'];expected:Mat4};
type PairPins={root:Pin;flower:Pin};
/** Call once on the fresh, still-detached prefab, before any live scene hook or
 * observer can alter it. Positions/bases are independently pinned by authored
 * geometry. Resource/owner references are immutable for this mount, including
 * all subsequent same-attempt hides, resumes and rebinds. */
export function pinI4AuthoredGarden(detached:Node,layer:number):ReadonlyMap<number,PairPins>{
 if(detached.parent)throw Error('I4 authored slots must be detached');
 const named=new Map<string,Node>();const walk=(n:Node)=>{if(/^I4_(Root|Sprout)_/.test(n.name)){
  if(named.has(n.name))throw Error('duplicate I4 authored receiver');named.set(n.name,n);}
  for(const c of n.children)walk(c);};walk(detached);
 if(named.size!==2*ROOTS.length)throw Error('invalid I4 authored receiver set');
 const out=new Mat4(),loc=new Mat4();
 const make=(name:string):Pin=>{const n=named.get(name),r=n?.getComponent(MeshRenderer),p=authored[name];
  if(!n||!r?.mesh||!p||!r.sharedMaterials.length||r.sharedMaterials.some(x=>!x))throw Error('missing authored I4 receiver '+name);
  const expected=Mat4.fromRTS(new Mat4(),new Quat(),new Vec3(p[0],p[1],p[2]),one);
  if(!basis(n,null,out,loc)||!sameMat(expected,out))throw Error('I4 authored geometry changed: '+name);
  if(name.startsWith('I4_Root_')&&r.mesh.struct.morph?.subMeshMorphs?.[0]?.targets?.length!==1)throw Error('I4 authored root morph changed');
  return {n,r,layer,mesh:r.mesh,mats:r.sharedMaterials.slice(),expected};};
 return new Map(ROOTS.map(i=>[i,{root:make('I4_Root_'+i),flower:make('I4_Sprout_'+i)}]));
}
export function observeI4Garden(parent:Node, authoredPins:ReadonlyMap<number,PairPins>, attempt:string, openRoots:ReadonlyArray<readonly[number,number]>, lease:GardenOwnership) {
  if (!attempt || !isValid(parent,true) || !lease.current()) throw Error('live I4 scene ownership required');
  const roots=new Map<number,{r:MeshRenderer;s:Node;root:Pin;flower:Pin;weight:number;scale:number}>(), times=new Map<number,number>(), seen=new Set<string>(), resolved=new Set<number>();
  const rel=new Mat4(),local=new Mat4(),actualWorld=new Mat4(),scaled=new Mat4(),invBoard=new Mat4(),gscale=new Vec3();
  for(const [i,l] of openRoots){if(!ROOTS.includes(i)||l!==1)throw Error('invalid original root state');}
  // An off-stage host has not run MeshRenderer.onLoad yet. Cocos 3.8.8
  // ignores a weight write until that hook creates the morph target arrays.
  // Keep the authoritative command, never the stale state from the renderer.
  const pending=new Set<number>();
  const writeWeight=(i:number)=>{
    const {r,weight}=roots.get(i)!;
    if(!isValid(r,true)||!r.enabledInHierarchy||!r.node.activeInHierarchy||!r.enableMorph||
       !Number.isFinite(r.getWeight(0,0)))throw Error('inactive I4 morph receiver '+i);
    r.setWeights([weight],0);
    if(r.getWeight(0,0)!==weight)throw Error('unaccepted I4 root weight '+i);
    pending.delete(i);
  };
  const set=(i:number,t:number)=>{const pair=roots.get(i)!;const z=Math.min(1,Math.max(0,t)),v=Math.fround(z*z*(3-2*z));
    const u=Math.max(0,(z-.28)/.72),g=.046*u*u*(3-2*u);pair.weight=v;pair.scale=g;
    if(isValid(pair.r,true)){
      pending.add(i);
      if(parent.activeInHierarchy)writeWeight(i);
    }
    if(isValid(pair.s,true)){pair.s.setScale(g,g,g);pair.s.active=g>0;}};
  for(const i of ROOTS){const pins=authoredPins.get(i);if(!pins)throw Error('missing I4 authored pin');
    roots.set(i,{r:pins.root.r,s:pins.flower.n,...pins,weight:0,scale:0});
    if(!openRoots.some(q=>q[0]===i)){resolved.add(i);set(i,1);}else set(i,0);}
  let dead=false;const onLoss=()=>{dead=true;times.clear();};const unsub=lease.subscribeLoss(onLoss);
  return {
    onVisible():void{
      if(dead||!lease.current())return;
      for(const i of pending)writeWeight(i);
    },
    // A dormant flower is valid before clear, an invisible open root is not. A completely
    // retracted root may be culled/hidden; its flower, once grown, must really be drawable.
    // Do not derive expected active flags from the scene being verified.
    drawMatches(drawable:(r:MeshRenderer)=>boolean,activeRoots?:ReadonlyArray<readonly[number,number]>):boolean{
      if(dead||!lease.current()||pending.size!==0)return false;
      if(activeRoots){if(activeRoots.length!==ROOTS.length-resolved.size)return false;
        for(const i of ROOTS){if(activeRoots.some(a=>a[0]===i&&a[1]===1)===resolved.has(i))return false;}}
      const eq=near; Mat4.invert(invBoard,parent.worldMatrix);
      // Duplicating one of our semantic receivers is not a legitimate rebind.
      // The identity of every surviving receiver remains the original mounted node.
      const ownedNames=new Map<string,Node>();for(const pin of authoredPins.values()){if(isValid(pin.root.n,true))ownedNames.set(pin.root.n.name,pin.root.n);ownedNames.set(pin.flower.n.name,pin.flower.n);}
      const unique=(n:Node):boolean=>{if(/^I4_(Root|Sprout)_/.test(n.name)&&isValid(n,true)&&ownedNames.get(n.name)!==n)return false;
        return n.children.every(unique);};
      if(!unique(parent))return false;
      for(const [id,pair] of roots){if(!Number.isFinite(pair.weight)||!Number.isFinite(pair.scale))return false;
        for(const pin of [pair.root,pair.flower]){
          const n=pin.n,r=pin.r;
          // Physically retiring a *fully* resolved underground root is permitted too. Its animated
          // successor flower stays mandatory, and resuming this attempt must not resurrect the root.
          if(pin===pair.root&&resolved.has(id)&&pair.weight===1&&!isValid(n,true))continue;
          if(!isValid(n,true)||!isValid(r,true)||r.node!==n||n.layer!==pin.layer||r.mesh!==pin.mesh||!r.mesh||
           !pin.mats.length||r.sharedMaterials.length!==pin.mats.length||r.sharedMaterials.some((m,j)=>!m||m!==pin.mats[j]))return false;
          const s=n.scale,isRoot=pin===pair.root,g=isRoot?1:pair.scale;
          if(!eq(s.x,g)||!eq(s.y,g)||!eq(s.z,g)||!basis(n,parent,rel,local)||!sameMat(rel,pin.expected))return false;
          // Also compare the actual engine-provided render-node world transform
          // in board space, not just the individual child's local properties.
          Mat4.scale(scaled,pin.expected,gscale.set(g,g,g));
          Mat4.multiply(actualWorld,invBoard,n.worldMatrix);
          if(!sameMat(actualWorld,scaled))return false;
          if(isRoot){if(!eq(r.getWeight(0,0),pair.weight)||pair.weight<1&&(!n.activeInHierarchy||!drawable(r)))return false;}
          else if(n.active!==(g>0)||g>0&&(!n.activeInHierarchy||!drawable(r)))return false;
        }
      }return true;
    },
    take(p:Packet):boolean{if(dead||!lease.current()||lease.phase()!==p.token||p.stage!=='mainline-04'||p.attempt!==attempt||!p.token||seen.has(p.token))return false;
      const list=p.ops.filter(o=>o.kind==='roots');const ids=list.map(o=>o.index!);
      if(ids.length!==new Set(ids).size||list.some(o=>!ROOTS.includes(o.index!)||o.before!==1||o.after!==0||resolved.has(o.index!)))return false;
      seen.add(p.token);for(const i of ids){resolved.add(i);times.set(i,0);}return true;},
    tick(dt:number):void{if(dead||!lease.current()||!Number.isFinite(dt)||dt<0)return;for(const [i,n]of times){const v=Math.min(1,n+dt/.52);set(i,v);if(v===1)times.delete(i);else times.set(i,v);}},
    dispose():void{onLoss();unsub();seen.clear();resolved.clear();}
  };
}
