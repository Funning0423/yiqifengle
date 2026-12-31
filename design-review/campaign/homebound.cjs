'use strict';
// The last ticket points home. The numbered extension here is new. Mechanics
// come from the forest post and season-garden sketches. IDs never replace an
// existing stage, so replay fingerprints from the previous journey still match.
function batch(code,region,rows){
 return rows.map(([name,moves,seedBank,goals,deck,note,failHint],i)=>{
  const {boxes=[],route=[],roots=[],bells=[],mist=[],magic=[]}=deck;
  const config={moves,goals,moss:mist,beacons:[],
    roots:roots.map(index=>({index,layers:3})),
    starters:magic.map(([index,special])=>({index,special}))};
  if(region==='postwood'){
    config.post={boxes:boxes.map(t=>({index:t[0],layers:t[1]})),route};
  }else config.springWind=roots;
  return {id:'r'+code+'-'+region+'-0'+(i+1),region,ordinal:i+1,name,
   contentRevision:'wind-homebound-1',intendedBand:['introduce','discover','combine','story'][i],seedBank,
   config,rules:{chimes:bells.map(([index,hits])=>({index,hits}))},tool:null,note,failHint};
 });
}
module.exports=[
 ...batch(22,'postwood',[
 ['门前的包裹',18,[121,102,112],{parcels:3},{boxes:[[15,1],[25,1],[37,1]]},
     '小小的包裹里，装着一把海边的沙。','在小包裹旁消除，拆开绳结。'],
 ['一对小翅膀',20,[147,7,19],{parcels:4,type3:8},{boxes:[[15,1],[19,1],[23,2],[25,2]],magic:[[8,'column'],[40,'column']]},
     '邮鸽咕咕地唱，丝带在翅膀边飞。','有两条缎带的包裹要拆两次。'],
 ['坐上小邮车',21,[216,212,215],{deliveries:1},{route:[22,23,24,25,26],magic:[[15,'row'],[33,'row']]},
     '车轮压过木桥，叮咚，信到啦。','在小车旁消除，送它到红旗下。'],
 ['最后一封信',25,[230,112,14],{deliveries:1,parcels:3,type2:9},{route:[15,16,23,24,25,32,33],boxes:[[18,2],[30,1],[37,1]],magic:[[8,'column'],[31,'row']]},
     '最轻的那封信，写给吹过四季的风。','转过两个弯，让小车驶到红旗旁。']
 ]),
 ...batch(23,'windcourt',[
 ['春风来敲门',18,[113,17,2],{roots:1},{roots:[24],magic:[[22,'row']]},
     '第一阵风吹醒了石头下的种子。','在风印旁消除三次，春风就会吹过整个池塘。'],
 ['荷叶下的雨',20,[171,41,151],{roots:2,moss:7},{roots:[23,25],mist:[9,10,11,16,17,18,30,31,32,37,38,39],magic:[[8,'row'],[40,'column']]},
     '雨停了，金鱼把水上的云朵碰成了两半。','解开两枚风印，吹走水雾。'],
 ['金色铃音',21,[209,78,195],{roots:2,chimes:2},{roots:[17,31],bells:[[22,3],[26,3]],magic:[[10,'column'],[36,'row']]},
     '秋天藏在一枚银杏果里，摇一摇就会响。','让风铃响起，解开泉眼两旁的风印。'],
 ['风把家带回来',27,[232,230,15],{roots:3,chimes:2,type3:12},{roots:[16,24,32],bells:[[19,3],[29,3]],magic:[[10,'column'],[33,'row']]},
     '雪兔的耳朵轻轻一动，远方的灯塔亮了。','解开最后三枚风印，跟着光回家。']
 ])
];
