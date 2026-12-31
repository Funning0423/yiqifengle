'use strict';
// The cable baskets and the grotto lanterns have no off-board counter.
// Each counter, route and arrival is reconstructed from the same replay.
const seeds=Object.fromEntries(require('./tideway-paths.json').map(s=>[s.id,s.witness.map(w=>w.seed)]));
function place(n,region,levels){
 return levels.map(([name,moves,goals,setup,note,failHint],i)=>{
  const id='r'+n+'-'+region+'-0'+(i+1);
  const start=2301+250*(n-32)+50*i;
  const {boxes=[],lanes=[],tide=[],lights=[],links=[],magic=[]}=setup;
  const chimes=links.flatMap(([index,mate,hits])=>[{index,mate,hits},{index:mate,mate:index,hits}]);
  const config={moves,goals,roots:[],moss:tide,beacons:lights,starters:magic.map(([index,special])=>({index,special}))};
  if(boxes.length||lanes.length)config.post={boxes:boxes.map(([index,layers])=>({index,layers})),routes:lanes,route:lanes[0]||[]};
  return {id,region,ordinal:i+1,name,contentRevision:'wind-tideway-1',
   intendedBand:['introduce','discover','combine','combine','story'][i],
   seedBank:(seeds[id]||[start,start+1,start+2]).slice(),config,rules:{chimes},tool:null,note,failHint};
 })
}
module.exports=[
 ...place(32,'cliffmarket',[
  ['梨子醒了',18,{type1:11,type0:8},{},
   '天刚亮，一颗梨就从树上跳进了我的篮子。旁边的石榴笑得裂开了嘴。','找绿梨和红石榴。'],
  ['秤一秤',19,{parcels:3,type3:11},{boxes:[[10,1],[22,1],[32,1]]},
   '三只小筐排排坐。最重的那只，原来藏了一整筐的早晨。','在筐边消除，松开筐盖。再找蓝秤。'],
  ['飞过峡湾',19,{deliveries:1,type2:10},{lanes:[[22,23,24,25,26]],magic:[[9,'column']]},
   '两座小屋牵着一根绳，香蕉搭上第一班小缆车，飞到了对岸。','在吊篮旁消除。沿着绳子把它送到另一边，再找香蕉。'],
  ['小小装货员',20,{parcels:3,chimes:2,type4:10},{boxes:[[16,1],[24,2],[32,1]],links:[[36,40,3]]},
   '铃响了。把白布袋的口扎好，连同甜甜的气味也一起装走。','开果筐，摇响双铃，再找白布袋。两条带子的筐要打开两次。'],
  ['对岸的礼物',23,{deliveries:2,parcels:2,type5:10},{lanes:[[8,9,10,11,12],[40,39,38,37,36]],boxes:[[17,2],[31,2]],magic:[[24,'row']]},
   '两只吊篮擦肩而过。一只送去了无花果，另一只送来一盏会发光的小灯。','让两只吊篮各到对岸，开果筐，找紫色无花果。']
 ]),
 ...place(33,'bluegrotto',[
  ['退潮了',18,{type0:10,type4:9},{},
   '潮水退下去，两只红虾从礁石后探出头。小海豹一拍水，门就开了。','找红虾和小海豹。'],
  ['藏在水下的光',19,{moss:10,type1:10},{tide:[8,9,10,15,17,19,22,24,26,29,31,33,38,39,40]},
   '捡起一枚海螺，石缝里的点点蓝光全亮了。','在蓝色水洼上消除，捡绿海螺。'],
  ['给星星点灯',21,{beacons:3,type2:11},{lights:[36,24,12]},
   '小灯往上照，洞顶亮了，一颗、两颗、三颗。我们把星空带进了山里。','跟着亮光依次点灯，再找萤灯。'],
  ['鳐鱼带路',23,{deliveries:1,moss:10,type3:9},{lanes:[[36,29,30,23,24,25,18,19]],tide:[8,10,11,12,15,16,22,26,31,32,33,38,39,40],magic:[[9,'row'],[37,'row']]},
   '鳐鱼慢慢拍着翅膀。小船跟着它，一转弯就看见了月亮。','在船边消除，送船靠岸。擦亮水面，找蓝鳐。'],
  ['落在船里的天',26,{beacons:4,deliveries:1,type5:11},{lanes:[[38,31,24,17,10]],lights:[29,15,19,33]},
   '海葵合上了花瓣。我吹熄小灯，满天星光就落进了船里。回家吧。','点亮四盏星灯，把船送到发光的岸边，找紫海葵。']
 ])
];
