import {Mat4,MeshRenderer,Node,SkinnedMeshRenderer,Vec3,isValid} from 'cc';

// A private sixteenth shape, only installed on the fitted yellow skirt.
// Vertex, dx, dy, dz in micrometres. Rebuild via playcheck/seat-field.py.
// The field is smooth in the seated frame and is zero before the bevel.
const field=new Int16Array([
 145,-1,-38,-15,146,-1,-38,-15,172,-10,-341,-92,173,-4,-691,-341,174,-4,-691,-341,175,0,-5,-3,
 201,7,-1014,-612,224,24,-1412,-976,225,46,-5630,-3437,226,-1,-20,-4,227,-91,-4267,-1437,228,-1,-5784,-3066,
 243,34,-2343,-1554,244,-2,-5778,-3044,245,-101,-5434,-1970,246,-64,-1797,-374,247,-95,-2235,-318,248,-105,-4814,-1589,
 267,-111,-5902,-2112,268,-142,-4049,-847,269,-209,-4962,-716,270,-115,-4977,-1588,290,-118,-5905,-2050,291,-212,-5970,-1223,
 292,-121,-5232,-1648,317,-117,-5708,-1951,318,-159,-5785,-1541,319,-244,-5854,-852,320,-153,-5761,-1427,321,-107,-5765,-1881,
 358,-170,-5754,-1263,359,-178,-5881,-1045,360,-119,-5919,-1269,361,-1,-135,-49,398,-98,-5907,-1512,399,-125,-5908,-1204,
 400,-7,-5603,-1588,423,-18,-5850,-1500,853,-41,-1735,-577,872,-1,-144,-67,873,-26,-3162,-1491,875,19,-4782,-2741,
 893,11,-1621,-982,894,-28,-5928,-2948,912,-55,-5936,-2656,913,-121,-3907,-961,929,-118,-4352,-1227,930,-122,-2976,-467,
 931,-74,-5655,-2324,944,-242,-5950,-936,980,-11,-1426,-618,981,-78,-5709,-1648,1001,-89,-5606,-1696,1002,-57,-5902,-1531,
 1022,-47,-5874,-1643,1368,-16,-1243,-538,1382,0,-70,-39,1383,-35,-1888,-725,1384,-30,-5905,-2895,1385,1,-66,-43,
 1396,1,-37,-28,1397,-64,-3511,-1321,1399,-53,-1641,-390,1417,6,-243,-182,1418,-19,-5857,-2958,1419,-91,-3293,-924,
 1420,-158,-4185,-776,1421,-65,-5947,-2559,1436,-204,-5024,-792,1477,-66,-5657,-2395,1493,-208,-5781,-975,1494,-152,-5884,-1264,
 1515,-20,-1949,-727,1516,-149,-5908,-1185,1889,-2,-84,-31,1892,-33,-1542,-550,1893,-1,-150,-72,1910,0,-54,-34,
 1911,-15,-811,-313,1912,0,-2,0,1914,3,-574,-339,1915,3,-574,-339,1933,-60,-5415,-2384,1935,-23,-599,-109,
 1936,-61,-5946,-2604,1951,7,-347,-248,1952,-93,-4516,-1569,1953,-64,-1559,-242,1965,13,-1849,-1098,1966,-1,-597,-310,
 1982,-63,-5743,-2469,1983,-175,-5675,-1359,1998,-3,-1027,-521,1999,-168,-5893,-1586,2000,-234,-5919,-970,2001,-6,-639,-263,
 2021,-94,-5603,-1974,2022,-205,-5776,-991,2023,-76,-5737,-1958,2047,-133,-5692,-1571,2066,-72,-5884,-1349,2430,0,-105,-60,
 2431,-5,-1120,-571,2432,-19,-838,-291,2436,-80,-6013,-2490,2450,41,-4344,-2708,2451,-27,-1039,-315,2453,-100,-4329,-1400,
 2454,20,-1973,-1232,2470,27,-5696,-3283,2471,-1,-5461,-2886,2487,-52,-5918,-2664,2488,-170,-5349,-1277,2503,-5,-5085,-2649,
 2504,-147,-5281,-1452,2505,-242,-5909,-921,2506,-225,-5919,-1077,2507,-76,-5493,-2214,2527,-237,-5838,-919,2566,1,-550,-184,
 2588,-15,-5853,-1544,2889,-59,-5925,-2608,2890,-185,-4525,-709,2902,-120,-5826,-1558,2912,-165,-5897,-1123,2913,-27,-4676,-1462,
 2921,0,-92,-32,2922,-68,-5893,-1417,2923,-69,-5890,-1397,2928,0,-45,-13,5376,-67,-5928,-1624,5377,-76,-5909,-1451,
 5378,-50,-5109,-1535,5379,-30,-3488,-1122,5380,0,-36,-13,5403,-13,-1959,-650,5404,-59,-5927,-1690,5405,-62,-5920,-1615,
 5406,-56,-5904,-1554,5407,-28,-5859,-1484,5408,-32,-5859,-1462,5409,-46,-5871,-1441,5410,-63,-5886,-1414,5411,-65,-5889,-1415,
 5412,-67,-5892,-1415,5683,-55,-5917,-1648,5684,-67,-5906,-1491,5685,-46,-5911,-1688,5686,-53,-5917,-1671,5687,-60,-5924,-1652,
 5688,-54,-5914,-1633,5689,-65,-5908,-1515,5690,-59,-5912,-1585,5691,-62,-5899,-1485,5692,-51,-5906,-1603,5693,-48,-5876,-1451,
 5694,-42,-5881,-1519,5695,-66,-5888,-1405,5696,-39,-5871,-1479,5697,-67,-5889,-1406,5698,-64,-5887,-1414,5699,-36,-5877,-1538,
 5700,-35,-5876,-1537,5701,-11,-5858,-1602,5702,-66,-5890,-1415,5703,-68,-5891,-1406,5704,-61,-5896,-1472,5705,-62,-5897,-1473,
 5706,-72,-5901,-1433,
]);
export const supportName='seat_contact';
export function fillSupport(view:Float32Array){
 if(view.length!==5707*3)throw Error('Seat field topology changed');
 for(let j=0;j<field.length;j+=4){
  const a=field[j]*3;
  for(let k=0;k<3;k++)view[a+k]=field[j+k+1]*.000001;
 }
}
function release(a:number,b:number,v:number){
 const t=Math.max(0,Math.min(1,(v-a)/(b-a)));
 return 1-t*t*(3-2*t);
}
type Skin={node:Node,bind:Mat4,posed:Mat4};
const contactPoint=new Vec3(0,.36625,-.087);
const slot=15;

// Reconstruct only the small patch nearest the seat. Test in world space
// after the current FK and cloth writes, before Creator queues the draw.
// Biased by 0.17 mm above the wood. The original drape takes over again
// as the hips rise. No timer latches, velocity history or cross-run state.
export function bindSeatContact(renderer:MeshRenderer){
 const r=renderer as SkinnedMeshRenderer;
 const mesh=r?.mesh,desc=mesh?.struct.morph;
 if(!mesh||desc?.targetNames?.[slot]!==supportName)return null;
 const page=mesh.struct.vertexBundles[0].view,targets=desc.subMeshMorphs[0]?.targets;
 const sk=r.skeleton,root=r.skinningRoot;
 if(!sk||!root||page.stride!==68||page.count!==5707||targets?.length!==16)
  throw Error('Seated skin layout changed');
 const hipsPath=sk.joints.find(path=>path.split('/').pop()==='hips');
 const hip=hipsPath?root.getChildByPath(hipsPath):null;
 if(!hip)throw Error('Missing hip for seat contact');
 const raw=mesh.data,off=raw.byteOffset+page.offset;
 const F=new Float32Array(raw.buffer,off,page.length/4);
 const J=new Uint16Array(raw.buffer,off,page.length/2);
 const layers=targets.map(t=>new Float32Array(raw.buffer,raw.byteOffset+t.displacements[0].offset,page.count*3));
 const weights=new Float64Array(slot),links:Skin[]=[],records:Skin[]=[];
 for(let j=0;j<field.length;j+=4){
  const a=field[j]*17;
  for(let i=0;i<4;i++){
   if(F[a+10+i]<=0)continue;
   const b=J[a*2+16+i];
   if(!records[b]){
    const node=root.getChildByPath(sk.joints[b]);
    if(!node)throw Error('Missing seat influence '+b);
    records[b]={node,bind:sk.bindposes[b],posed:new Mat4()};links.push(records[b]);
   }
  }
 }
 const chairTop=new Vec3();
 let chair:Node|null=null;
 function pressure(down:boolean){
  if(!chair||!isValid(chair,true))chair=r.node.scene?.getChildByPath('IsolatedWorldComposition/StationaryReferenceRoundStool')??null;
  if(!chair?.activeInHierarchy||!hip?.activeInHierarchy)return 0;
  Vec3.transformMat4(chairTop,contactPoint,chair.worldMatrix);
  const h=hip.worldPosition.y-chairTop.y;
  // Don't pull fabric toward an empty stool. Hips must be taking the
  // weight, with extra release travel for the lean forward on standing.
  const load=down?release(.079,.081,h):release(.084,.089,h);
  if(load<=0||h<.055)return 0;
  for(let i=0;i<slot;i++)weights[i]=r.getWeight(0,i);
  for(const b of links)Mat4.multiply(b.posed,b.node.worldMatrix,b.bind);
  let amount=1,points=0;
  for(let j=0;j<field.length;j+=4){
   const a=field[j]*17,t=field[j]*3;
   let x=F[a],y=F[a+1],z=F[a+2];
   for(let k=0;k<slot;k++){
    const w=weights[k];if(w===0)continue;
    const l=layers[k];x+=w*l[t];y+=w*l[t+1];z+=w*l[t+2];
   }
   let X=0,Y=0,Z=0,G=0;
   const layer=layers[slot];
   for(let k=0;k<4;k++){
    const w=F[a+10+k];if(w<=0)continue;
    const m=records[J[a*2+16+k]].posed;
    X+=w*(m.m00*x+m.m04*y+m.m08*z+m.m12);
    Y+=w*(m.m01*x+m.m05*y+m.m09*z+m.m13);
    Z+=w*(m.m02*x+m.m06*y+m.m10*z+m.m14);
    G+=w*(m.m01*layer[t]+m.m05*layer[t+1]+m.m09*layer[t+2]);
   }
   X-=chairTop.x;Z-=chairTop.z;
   if(X*X+Z*Z>.157*.157||G>=-.00001)continue;
   const gap=Y-chairTop.y-.00017;
   if(gap<=0)return 0;
   amount=Math.min(amount,gap/(-G));points++;
  }
  // As the knees straighten the middle drape overtakes the seated
  // shape. With the load shifting to the feet, drawing both folds down
  // by the same amount would turn the inner pleat back through itself.
  // Read the rendered blend, including interrupted and reversed rises.
  const carried=down?1:release(.59,.98,weights[1]);
  return points>0&&Number.isFinite(amount)?amount*load*carried:0;
 }
 return (clip?:string,t=0)=>{
  const down=clip==='sit_down';
  const engaged=down?t>.835:clip==='stand_up'&&t<.28;
  const v=engaged&&r.enableMorph?pressure(down):0;
  if(Math.abs(v-r.getWeight(0,slot))>1e-6)r.setWeight(v,0,slot);
 };
}
