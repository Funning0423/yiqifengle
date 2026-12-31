'use strict';
// A new invitation after the snow garden. The chapter number here is the
// asset id (not the count of completed routes). Stable legacy ids stay put.
const approved={"r24-canal-01":[106,7,53],"r24-canal-02":[19,13,7],"r24-canal-03":[13,2,11],"r24-canal-04":[19,7,11],"r24-canal-05":[13,2,11],"r25-bistro-01":[47,37,7],"r25-bistro-02":[41,23,2],"r25-bistro-03":[19,7,11],"r25-bistro-04":[267,264,271],"r25-bistro-05":[53,11,19]};
function invitation(code,region,rows){
 return rows.map(([name,moves,goals,props,note,failHint],i)=>{
  const {boxes=[],lanes=[],bells=[],veil=[],magic=[]}=props;
  const config={moves,goals,moss:veil,beacons:[],roots:[],
    starters:magic.map(([index,special])=>({index,special}))};
  if(boxes.length||lanes.length)config.post={
    boxes:boxes.map(([index,layers])=>({index,layers})),route:lanes[0]||[],routes:lanes};
  const id='r'+code+'-'+region+'-0'+(i+1);
  return {id,region,ordinal:i+1,name,
   contentRevision:'wind-invitation-1',intendedBand:['introduce','discover','combine','combine','story'][i],
   seedBank:approved[id].slice(),config,
   rules:{chimes:bells.map(([index,hits])=>({index,hits}))},tool:null,note,failHint};
 });
}
module.exports=[
 ...invitation(24,'canal',[
  ['玻璃鱼醒了',18,{type1:14},{},
    '水城的清晨，一条玻璃小鱼把太阳驮出了水面。','收集绿玻璃鱼。'],
  ['窗上的花',20,{moss:8,type5:9},{veil:[8,9,11,12,15,19,29,33,36,37,39,40]},
    '推开蒙雾的窗子，一朵紫花正等着你。','擦去水雾，找出紫鸢尾。'],
  ['让一条船过桥',21,{deliveries:1},{lanes:[[22,23,24,25,26]],magic:[[15,'row'],[33,'row']]},
    '桥拱映进水里。小船从金黄的圆月中划过去。','在船旁消除，让它沿水纹前进。'],
  ['拱门传声',23,{deliveries:1,chimes:2,type4:8},{lanes:[[36,29,30,23,24,25]],bells:[[18,2],[32,2]],magic:[[16,'column'],[33,'column']]},
    '叮当，叮当。船铃一响，市集的彩篷就一把把地撑开了。','敲铃，送船，再捎上扇贝扇。'],
  ['两岸的灯',27,{deliveries:2,type2:10},{lanes:[[15,16,17,18,19],[33,32,31,30,23,22]],magic:[[10,'column'],[38,'column']]},
    '两盏船灯相遇在桥下。明天，带上这颗玻璃星去山顶吧。','在两条水路之间消除，两艘船都能前进。']
 ]),
 ...invitation(25,'bistro',[
  ['窗边的风',18,{type0:10,type1:9},{},
    '热风从炉边送来番茄和罗勒的香气。','找红番茄和绿叶子。'],
  ['打开餐盒',20,{parcels:3,type2:9},{boxes:[[16,1],[25,1],[37,1]]},
    '盖子一掀，奶酪的香气飘得比雪峰还高。','在餐罩边消除，揭开盖子。'],
  ['两份早餐',21,{parcels:2,type4:10,type5:9},{boxes:[[22,2],[26,2]],magic:[[8,'column'],[40,'column']]},
    '窗边摆了两杯牛奶，一杯给你，另一杯等晚来的朋友。','揭开两层餐罩，找齐牛奶和莓果挞。'],
  ['山谷的铃声',23,{parcels:3,chimes:2,type3:9},{boxes:[[16,1],[24,2],[32,1]],bells:[[23,3],[25,3]],magic:[[9,'column'],[39,'column']]},
    '山谷那一头响了两声铃。最后一班缆车到了。','敲响餐铃，揭开餐罩，再找到蓝壶。'],
  ['留一盏小灯',25,{parcels:4,chimes:3,type5:12},{boxes:[[15,2],[19,2],[29,2],[33,2]],bells:[[10,2],[24,3],[38,2]],magic:[[17,'row'],[31,'row']]},
    '山顶的灯和家里的灯连成了一条线。等风又吹起，一起去看看吧。','在餐铃和餐罩之间消除，把莓果挞带回家。']
 ])
];

