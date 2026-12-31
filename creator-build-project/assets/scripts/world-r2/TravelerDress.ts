import {Material,Mesh,MeshRenderer,Node} from 'cc';
import {tieLinen} from './TravelerKnot';
import {warmLinen,sewCotton} from './TravelerCotton';

/** Local repairs for the 21180072 B outfit. Both pieces still go through
 * the original Cocos skin/morph shader. No second clock or pose override. */
const {abs,min,max}=Math;
type Patch=(source:Mesh,privateData:Uint8Array)=>void;
const smooth=(v:number)=>{v=max(0,min(1,v));return v*v*(3-2*v);};

/** Twill cuts away 1,118 old sleeve vertices, leaving the two armscyes
 * open. Close them once on the private body. Use the original border
 * vertices themselves, so every shared edge sees exactly the same skin
 * matrices and shoulder correctives on both sides. */
function closeArmholes(m:Mesh,data:Uint8Array){
 const b=m.struct.vertexBundles[0].view,t=m.struct.primitives[0].indexView;
 if(data===m.data||data.buffer===m.data.buffer||b.count!==4779||b.stride!==68||!t||t.count!==21144||t.stride!==2)return;
 const v=new Float32Array(data.buffer,data.byteOffset+b.offset,b.length/4);
 const joints=new Uint16Array(data.buffer,data.byteOffset+b.offset,b.length/2);
 const faces=new Uint16Array(data.buffer,data.byteOffset+t.offset,t.count);
 const rim=new Map<number,[number,number]>(),slots:number[]=[];
 const key=(a:number,c:number)=>min(a,c)*8192+max(a,c);
 const old=(i:number)=>abs(v[17*i+7]-.495)<.002;
 const bodice=(i:number)=>abs(v[17*i+7]-.11)<.002;
 for(let i=0;i<faces.length;i+=3){
  const x=faces[i];
  if(old(x)){
   if(x!==faces[i+1]||x!==faces[i+2])return; // no live sleeves get edited
   if(slots.length<120)slots.push(i);continue;
  }
  if(!bodice(x))continue;
  for(let j=0;j<3;j++){
   const a=faces[i+j],c=faces[i+(j+1)%3];
   if(min(v[a*17+1],v[c*17+1])<1.21||min(abs(v[a*17]),abs(v[c*17]))<.094)continue;
   const k=key(a,c);if(!rim.delete(k))rim.set(k,[a,c]);
  }
 }
 if(rim.size!==114||slots.length<114||!old(1544)||!old(2064))return;
 // Three tiny extra holes share a single vertex with an arm opening.
 // Cap each separately to avoid a non-manifold spoke through a junction.
 const insert:number[]=[];
 for(const [a,b,c,d] of [[4183,4402,4203,4403],[4203,4355,4204,4399],[4419,4265,4340,4263]]){
  for(const [i,j] of [[a,b],[b,c],[c,d],[d,a]]){
   const e=rim.get(key(i,j));if(!e||e[0]!==i||e[1]!==j)return;
   rim.delete(key(i,j));
  }
  insert.push(b,a,c,c,a,d);
 }
 const border=new Set<number>();
 rim.forEach(([a,b])=>{insert.push(b,a,v[17*a]<0?1544:2064);border.add(a);border.add(b);});
 if(insert.length!==108*3)return;
 for(let i=0;i<insert.length;i+=3){
  const at=slots[i/3];faces[at]=insert[i];faces[at+1]=insert[i+1];faces[at+2]=insert[i+2];
 }
 function shade(i:number,k:number,blend:number){
  const a=17*i;
  v[a+14]+=(.993*(.28+.74*k)-v[a+14])*blend;
  v[a+15]+=(.731*(1.1*k-.102)-v[a+15])*blend;
  v[a+16]+=(.319*(.41+.62*k)-v[a+16])*blend;
 }
 // The two old cap centres already follow the matching shoulder. Ease
 // the loose tips at the underside inwards, without editing joints or
 // weights. Their prior zigzag came from alternate high arm influences.
 for(const i of [1544,2064]){
  const a=17*i;v[a]=i===1544?-.157:.157;v[a+1]=1.301;v[a+2]=.009;
  shade(i,.81,1);
 }
 for(const i of [4203,4355,4204,4399,4402,4403,4265,4340,4263])border.add(i);
 border.forEach(i=>{
  const a=17*i,under=smooth((1.309-v[a+1])/.049);
  let pull=0;
  for(let j=0;j<4;j++){
   const bone=joints[34*i+16+j];if(bone===6||bone===9)pull+=v[a+10+j];
  }
  v[a]-=Math.sign(v[a])*under*max(0,pull-.105)*.034;
  shade(i,.815+.024*v[a+5],under*.79);
 });
}

// Local vector displacements in tenths of a millimetre. Reproducible
// from design-review/hero/dress/fit.py on the paired outfit. The hands'
// 115 support points remain fixed at the seated pose. One vertex (609)
// has a transient correction where the knee moves under the hand.
const linen=[
 34,5,12,26,50,10,16,10,51,9,6,-2,67,-21,10,-16,68,-10,7,39,84,2,7,24,
 101,0,-8,-32,102,-2,-17,-33,118,1,0,31,119,15,-12,10,130,269,-65,-1,133,64,85,35,
 134,205,-89,-178,135,-8,-17,-8,136,-10,20,-17,147,273,-44,-181,148,162,-341,-1029,149,-1149,61,-68,
 150,-412,257,13,151,162,128,51,152,22,23,-48,164,102,8,-45,165,498,63,-730,166,-1429,-468,-405,
 167,-691,-142,77,168,-99,9,46,169,-5,0,2,226,0,272,14,227,19,278,13,228,-18,257,18,
 229,-35,228,14,230,-49,199,14,231,-60,173,15,232,-58,139,13,233,-40,104,9,234,-17,73,4,
 235,-1,49,1,236,3,41,0,237,3,40,0,238,3,40,-1,239,3,40,-1,240,3,40,-1,
 241,3,40,-1,242,3,40,-1,243,3,40,0,244,3,40,0,245,8,48,0,246,27,70,3,
 247,54,98,5,248,76,130,7,249,83,163,9,250,76,191,10,251,65,221,9,252,52,249,11,
 253,35,275,21,254,-50,294,-137,255,15,297,-143,256,-112,278,-124,257,-168,257,-102,258,-215,230,-76,
 259,-249,205,-46,260,-234,168,-16,261,-163,124,12,262,-75,82,6,263,-14,51,1,264,3,40,0,
 265,3,40,0,266,3,40,-1,267,3,40,-1,268,3,40,-1,269,3,40,-1,270,3,40,-1,
 271,3,40,0,272,3,40,0,273,20,49,-1,274,86,71,-1,275,179,101,-1,276,253,135,-35,
 277,270,171,-66,278,238,198,-95,279,193,231,-117,280,139,263,-132,281,79,291,-139,283,-8,28,190,
 290,2,-64,47,292,2,-83,60,293,2,-65,46,330,-4,40,171,332,27,18,-44,379,-25,18,-49,
 381,8,11,15,428,10,7,1,477,2,23,75,526,15,-3,1,528,19,-12,-22,575,-23,-11,-19,
 577,-7,-2,10,606,84,6,13,608,101,24,-19,610,279,-94,-112,611,476,-183,-343,613,135,-193,-640,
 614,-579,-109,-748,615,26,120,99,616,-871,114,-64,617,-504,192,87,618,186,-45,-153,619,-177,158,-7,
 620,135,-122,-81,621,133,19,6,622,335,-184,4,623,228,-229,-210,624,18,-61,-113,626,4,-9,-78,
 655,76,26,-23,657,46,16,-17,658,492,-198,-526,659,222,32,-169,660,488,36,-472,661,-861,-288,-883,
 662,389,-139,-1070,663,-937,-441,-1066,664,-764,272,75,665,-1329,-323,-41,666,-907,-61,107,667,-78,180,-20,
 668,-512,106,-16,669,-204,88,26,670,120,35,-4,671,-38,52,75,672,4,-13,18,673,7,19,-68,
 684,29,5,4,685,316,23,-239,686,-647,-125,-1146,687,-1153,-357,172,688,-279,-7,-5,689,-24,7,27,
];
const seams=[0,1,8,9,10,11,12];
const sash=[.710,.210,.29,.1843,0,0,.13],hem=[0,0,.11567,3.37475,.86077,.35035,0];
// Ease the lower edge of the sash before the skirt is folded back.
// The first two coefficients differ only during rising.
const band=[.710,-.270,.29,.1843,0,0,0];
// Tuck the top into the existing curved sash and round the loose fold
// outside the left palm. Tenths of a millimetre, in local rest space.
// Pose landmarks and projections: design-review/hero/dress/hemline.py.
const tuck=[
 0,-2,-202,-196,3,61,-172,-472,5,-1,-98,-444,7,-67,-90,-235,9,-104,-71,-144,
 11,-130,-53,-99,13,-125,-23,-47,15,-82,-18,-53,17,-40,-58,-93,19,-11,-57,-100,
 21,-5,-72,-138,23,3,-103,-164,25,-30,-112,-226,27,-114,-163,-308,29,-28,-267,-109,
 31,39,-313,-71,33,15,-365,-106,116,-5,-13,-20,133,-30,-1,0,521,44,2,-2,
 568,-71,14,-5,570,-19,28,12,615,-40,8,-23,618,40,-5,-9,619,81,-17,-11,
 620,70,-9,6,622,20,1,0,623,45,3,0,
];
function waistPleat(k:number,row:Float32Array){
 // The front return of the belt flattens against its lower lip during
 // the first hip roll. Restore the piping on the rise-only mid basis.
 if(k===1){
  const front=[217,219,221,223,225,173,172,175];
  const ease=[.27,.69,.96,1,1,.94,.72,.34];
  for(let i=0;i<front.length;i++){
   const a=front[i]*3;row[a+1]+=.003*ease[i];row[a+2]+=.0038*ease[i];
  }
  return;
 }
 if(k!==8&&k!==9)return;
 // The first basis is zero when fully seated. The second becomes one.
 // Both are entirely absent during walking, turning, or a straight stand.
 const slip=(k===8?1:-.796358/.31969)/1.8;
 const wrap=(k===9?1/.31969:0)+.56*slip;
 const add=(id:number,x:number,y:number,z:number)=>{
  const i=3*id;row[i]+=x*.001;row[i+1]+=y*.001;row[i+2]+=z*.001;
 };
 for(let j=0;j<=16;j++){
  add(j?2*j+1:0,0,19*wrap+(j>=8?3*slip:0),7*slip);
  add(j?2*j:1,0,-5*wrap,16*(slip+wrap));
 }
 for(let id=282;id<=330;id++){
  const ease=(id===288||id===289||id===290||id===292)?3.5:0;
  if(id!==330&&(id-282)%3===0)add(id,0,-(5+ease)*wrap,16*slip+(16+ease)*wrap);
  else add(id,0,-(3+ease)*wrap,(7+ease)*wrap);
 }
 // Keep both side seams out of the skirt as the waist turns, with no
 // change to the band width at rest or in the seated pose.
 const relieve=[.46,.88,1,.6,.13];
 for(const base of [0,28])for(let i=0;i<relieve.length;i++){
  const side=relieve[i]*slip;
  add(base+245+i,-9*side,0,0);
  add(base+231+i,6*side,0,0);
 }
 const fold=(wrap-.30*slip)*.1;
 for(let i=0;i<tuck.length;i+=4)add(tuck[i],tuck[i+1]*fold,tuck[i+2]*fold,tuck[i+3]*fold);
 add(609,0,7*slip,10*slip);
 add(561,2*wrap,0,0);add(559,-wrap,0,0);
}
// Minimum forward clearance across five strips of the half-apron in
// 0.1 mm. Fit to the walk, first step and both stops by dress/breeze.py.
// Lines ordered vertically at each half row of the subdivided apron.
// The extra clearance at the outer sides is gradual to remove the
// original ridge, yet the authored layer gap is a hard lower bound.
const strideHem=[
 0,0,0,0,0,
 0,0,0,0,0,
 0,0,0,0,0,
 0,14,21,22,33,
 18,38,58,67,68,
 44,38,45,49,48,
 47,43,61,82,89,
 69,97,123,144,154,
 89,146,172,186,194,
 138,174,197,212,220,
 184,196,205,208,212,
 185,198,198,198,198,
 183,204,213,209,215,
 198,231,243,234,236,
 207,268,270,270,260,
 221,242,258,251,270,
 210,199,198,198,198
];
function softenFold(buf:Float32Array){
 const set=(i:number,r:number,c:number)=>{
  const d=min(c,32-c)/4,k=d|0,f=d-k,j=r*5+k;
  const z=strideHem[j]+(k<4?f*(strideHem[j+1]-strideHem[j]):0);
  const b=3*i+2;
  buf[b]=max(buf[b],z*.0001);
 };
 // Existing half-edge order: horizontal, vertical, diagonal. Row 9 has
 // only its bottom horizontal segments. Never touch the 112 belt points.
 for(let row=2;row<=9;row++){
  const y=2*(row-1);
  for(let x=0;x<=16;x++)set(17*row+x,y,2*x);
  const a=282+49*(row-1);
  for(let x=0;x<16;x++)set(row===9?674+x:a+3*x,y,2*x+1);
  const b=a-49;
  for(let x=0;x<=16;x++){
   set(b+(x===16?48:3*x+1),y-1,2*x);
   if(x<16)set(b+3*x+2,y-1,2*x+1);
  }
 }
}

function recut(source:Mesh,coloured=false){
 const b=source.struct.vertexBundles[0].view;
 if(b.count!==690||b.stride!==68||source.data.length!==186840||source.struct.primitives.length!==1)return null;
 const morph=source.struct.morph?.subMeshMorphs[0];
 if(!morph||morph.attributes.length!==1||morph.targets.length!==16)return null;
 const data=new Uint8Array(source.data);
 const p=new Float32Array(data.buffer,b.offset,b.length/4);
 if(abs(p[170*17+1]-1.0982)>.001||abs(p[686*17]-.0963)>.001)return null;
 // The signed drape bases are blended by the ordinary motion driver. The
 // front edge follows only the sitting basis (zero on walking and idle).
 for(let j=0;j<seams.length;j++){
  const k=seams[j],view=morph.targets[k].displacements[0];
  if(view.stride!==4||view.count!==2070||view.length!==8280||view.offset!==54360+k*8280)return null;
  const row=new Float32Array(data.buffer,view.offset,view.count);
  for(let i=0;i<linen.length;i+=4){
   const id=linen[i],factor=(id>=170&&id<=281?band[j]:p[id*17+1]>.99?sash[j]:hem[j])*.0001;
   if(!factor)continue;
   const a=id*3;
   row[a]+=linen[i+1]*factor;row[a+1]+=linen[i+2]*factor;row[a+2]+=linen[i+3]*factor;
  }
  waistPleat(k,row);
 }
 // Channel 7 is already blended by the native driver during walking.
 // A zero weight leaves contact poses (lap, idle, turns) byte-identical.
 const stride=morph.targets[7].displacements[0];
 if(stride.stride!==4||stride.count!==2070||stride.length!==8280||stride.offset!==112320)return null;
 softenFold(new Float32Array(data.buffer,stride.offset,stride.count));
 if(coloured)warmLinen(p);
 const mesh=new Mesh();mesh.name=source.name;
 try{mesh.reset({struct:{...source.struct,compressed:false},data});mesh.initialize();return mesh;}
 catch(error){mesh.destroy();throw error;}
}

// In Creator 3.8.8 the mesh setter binds the new morph instance *before*
// reinitializing an existing model. MorphModel.destroy then drops that
// binding. getWeight() still returns the right values, but the first
// seated pose renders as a plain skin until the next GPU gate cycle.
// Never mutate a live renderer on builds without a way to relink it.
function canRelink(r:MeshRenderer){
 const renderer=r as any,model=renderer.model;
 if(!model||r.enableMorph===false)return true; // onLoad / the motion gate owns the first binding
 return !!renderer._morphInstance&&typeof model.setMorphRendering==='function'&&
  (typeof renderer._onMaterialModified==='function'||
   typeof model.setSubModelMaterial==='function'&&typeof model.onMacroPatchesStateChanged==='function');
}
function bindCloth(r:MeshRenderer,mesh:Mesh,weights:number[]|null){
 r.mesh=mesh;
 const renderer=r as any,model=renderer.model,instance=renderer._morphInstance;
 if(model&&r.enableMorph!==false){
  if(!instance)throw Error('Missing apron morph instance');
  if(model._morphRenderingInstance!==instance){
   model.setMorphRendering(instance);
   if('_morphRenderingInstance' in model&&model._morphRenderingInstance!==instance)
    throw Error('Apron morph was not attached');
   // Rebuild the descriptor set as well as its shader macros. Rewriting
   // weights or assigning the mesh a second time cannot repair this.
   const mat=r.getRenderMaterial(0);
   if(!mat)throw Error('Missing apron render material');
   if(typeof renderer._onMaterialModified==='function')renderer._onMaterialModified(0,mat);
   else{
    model.setSubModelMaterial(0,mat);
    model.onMacroPatchesStateChanged();
   }
  }
 }
 if(weights){
  const hasContact=weights.length===15&&mesh.struct.morph?.targetNames?.[15]==='seat_contact';
  r.setWeights(hasContact?[...weights,0]:weights,0);
 }
}

function fitKnot(visual:Node,tree:Node[],ink:Material){
 const bow=tree.find(n=>n.name==='LOD0_G2_BOW')?.getComponent(MeshRenderer);
 if(!bow?.mesh||!canRelink(bow))return;
 const source=bow.mesh;
 let knot:Mesh|null=null,weights:number[]|null=null;
 try{
  if(bow.model){
   weights=Array.from({length:3},(_,i)=>bow.getWeight(0,i));
   if(!weights.every(Number.isFinite)||!bow.getRenderMaterial(0))return;
  }
  knot=tieLinen(source)??null;if(!knot)return;
  bindCloth(bow,knot,weights);
  bow.setSharedMaterial(ink,0);
  const owned=knot;
  visual.once(Node.EventType.NODE_DESTROYED,()=>owned.destroy());
 }catch(error){
  if(knot){
   try{if(bow.mesh===knot)bindCloth(bow,source,weights);}
   catch(restore){console.warn('[TravelerDress] ribbon restore failed',String(restore));}
   if(bow.mesh!==knot)knot.destroy();
   else{const held=knot;visual.once(Node.EventType.NODE_DESTROYED,()=>held.destroy());}
  }
  console.warn('[TravelerDress] original ribbon retained',String(error));
 }
}

function fitCotton(visual:Node,tree:Node[],ink:Material){
 const dress=tree.find(n=>n.name==='LOD0_G2_DRESS')?.getComponent(MeshRenderer);
 if(!dress?.mesh||!canRelink(dress))return;
 const source=dress.mesh;
 let cloth:Mesh|null=null,weights:number[]|null=null;
 try{
  if(dress.model){
   weights=Array.from({length:15},(_,i)=>dress.getWeight(0,i));
   if(!weights.every(Number.isFinite)||!dress.getRenderMaterial(0))return;
  }
  cloth=sewCotton(source);if(!cloth)return;
  bindCloth(dress,cloth,weights);
  dress.setSharedMaterial(ink,0);
  const owned=cloth;
  visual.once(Node.EventType.NODE_DESTROYED,()=>owned.destroy());
 }catch(error){
  if(cloth){
   try{if(dress.mesh===cloth)bindCloth(dress,source,weights);}
   catch(restore){console.warn('[TravelerDress] restore failed',String(restore));}
   if(dress.mesh!==cloth)cloth.destroy();
   else{const held=cloth;visual.once(Node.EventType.NODE_DESTROYED,()=>held.destroy());}
  }
  console.warn('[TravelerDress] original dress retained',String(error));
 }
}

/** Called once by fitTraveler, after cutSleeves and before the motion rig
 * binds any morph renderer. Only the visual owns the private apron mesh. */
export function prepareDress(visual:Node,body:MeshRenderer,tree:Node[],ink?:Material):Patch{
 const apron=tree.find(n=>n.name==='LOD0_G2_APRON')?.getComponent(MeshRenderer);
 return (source,data)=>{
  if(body.mesh!==source)return;
  closeArmholes(source,data);
  if(ink)fitCotton(visual,tree,ink);
  if(ink&&(globalThis as any).__windApricot===true)fitKnot(visual,tree,ink);
  if(!apron?.mesh)return;
  const original=apron.mesh;
  let linenMesh:Mesh|null=null,weights:number[]|null=null;
  try{
   if(!canRelink(apron))return;
   if(apron.model){
    weights=Array.from({length:16},(_,k)=>apron.getWeight(0,k));
    if(!weights.every(Number.isFinite)||!apron.getRenderMaterial(0))return;
   }
   linenMesh=recut(original,!!ink);if(!linenMesh)return;
   bindCloth(apron,linenMesh,weights);
   if(ink)apron.setSharedMaterial(ink,0);
   const owned=linenMesh;
   visual.once(Node.EventType.NODE_DESTROYED,()=>{owned.destroy();});
  }catch(error){
   if(linenMesh){
    try{if(apron.mesh===linenMesh)bindCloth(apron,original,weights);}
    catch(restore){console.warn('[TravelerDress] apron restore failed',String(restore));}
    if(apron.mesh!==linenMesh)linenMesh.destroy();
    else{const held=linenMesh;visual.once(Node.EventType.NODE_DESTROYED,()=>held.destroy());}
   }
   console.warn('[TravelerDress] original apron retained',String(error));
  }
 };
}
