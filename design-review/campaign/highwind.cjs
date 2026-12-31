'use strict';
// §4.6. Both panoramas respond to the persisted goals and remaining knots.
// A gust, reflection or travelling light has no independent gameplay state.
const bank=Object.fromEntries(require('./highwind-paths.json').map(s=>[s.id,s.witness.map(w=>w.seed)]));
function chapter(n,region,levels){
 return levels.map(([name,moves,goals,field,note,failHint],i)=>{
  const id='r'+n+'-'+region+'-0'+(i+1);
  const start=1701+250*(n-30)+50*i;
  const {dew=[],knots=[],bells=[],signals=[],magic=[]}=field;
  const chimes=bells.flatMap(([index,mate,hits])=>[{index,mate,hits},{index:mate,mate:index,hits}]);
  const roots=knots.map(v=>Array.isArray(v)?{index:v[0],layers:v[1]}:{index:v,layers:1});
  return {id,region,ordinal:i+1,name,contentRevision:'wind-highwind-1',
   intendedBand:['introduce','discover','combine','combine','story'][i],
   seedBank:(bank[id]||[start,start+1,start+2]).slice(),
   config:{moves,goals,roots,moss:dew,beacons:signals,starters:magic.map(([index,special])=>({index,special}))},
   rules:{chimes},tool:null,note,failHint};
 })
}
module.exports=[
 ...chapter(30,'dawnvale',[
  ['山醒啦',18,{type2:10,type0:8},{},
   '小狐狸打了一个哈欠。太阳还没起床，气球先飞起来啦。','找金色气球和小狐狸。'],
  ['松开小辫子',19,{roots:6,type1:11},{knots:[8,10,12,36,38,40]},
   '小刺球说，它的辫子太紧。我们替它松开了六个结。','在绳结边消除，再找仙人掌。'],
  ['一壶云',19,{chimes:2,type3:12},{bells:[[15,29,3]],magic:[[9,'column']]},
   '壶嘴吐出一小团白云。叮，山的背面也响了一声。','碰响两端的铃，找到蓝茶壶。'],
  ['送信的翅膀',21,{roots:8,type4:13},{knots:[[8,2],12,16,[18,2],[30,2],32,36,[40,2]],magic:[[15,'row']]},
   '白鸽衔着一支嫩枝落在篮筐上，脚边拴着一封从盐湖来的信。','绳绕了两圈的地方要松两次。找叼着绿叶的白鸽。'],
  ['比风再高一点',22,{roots:6,chimes:4,type5:13},{knots:[[9,2],[11,2],22,26,[37,2],[39,2]],bells:[[15,19,3],[29,33,3]],magic:[[17,'column']]},
   '最后一根缆绳松开了。把葡萄抱紧，我们要飞过山尖了。','解开绳结，摇响双铃，装好紫葡萄。']
 ]),
 ...chapter(31,'saltmirror',[
  ['两片天空',18,{type0:10,type4:9},{},
   '湖上站着一只火烈鸟，湖下也站着一只。风一吹，它们都笑了。','找火烈鸟和羊驼。'],
  ['擦亮小水洼',19,{moss:11,type3:10},{dew:[8,9,11,12,15,19,22,23,25,26,29,33,36,37,39,40]},
   '我骑车跑过水洼，身后留下一长串摇摇晃晃的云。','在浅水上消除，找蓝单车。'],
  ['借一顶帽子',20,{beacons:3,type2:12},{signals:[29,17,33],magic:[[22,'column']]},
   '三座小灯塔都想戴草帽。我们说好，轮流来。','跟着亮光点灯，找黄草帽。'],
  ['云走过的脚印',21,{beacons:3,moss:11,type1:11},{signals:[36,24,12],dew:[8,10,16,18,20,22,26,28,30,32,38,40],magic:[[15,'row'],[33,'row']]},
   '盐花缝里冒出了一小团绿。明天，它会不会是一座岛？','擦清水面，依次点灯，再找绿垫草。'],
  ['口袋里的星空',23,{beacons:4,chimes:4,type5:13},{signals:[30,16,32,18],bells:[[8,36,3],[12,40,3]],magic:[[24,'row']]},
   '把一粒亮晶晶的星星装进口袋。到家时，它还映着你的脸。','听双铃的回声，点亮四盏灯，找紫水晶。']
 ])
];

