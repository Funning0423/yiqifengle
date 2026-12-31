'use strict';
// A strand carries motion in either direction. Bell hits are tested against
// the initial cleared cells of one wave. A partner cannot itself echo again.
const selected=Object.fromEntries(require('./breezes-paths.json').map(x=>[x.id,x.witness.map(y=>y.seed)]));
function chapter(code,region,levels){
 return levels.map(([name,moves,goals,scene,note,failHint],k)=>{
  const id='r'+code+'-'+region+'-0'+(k+1);
  const {links=[],lights=[],magic=[],dew=[],lanes=[]}=scene;
  const chimes=links.flatMap(([a,b,hits])=>[{index:a,mate:b,hits},{index:b,mate:a,hits}]);
  const config={moves,goals,roots:[],moss:dew,beacons:lights,starters:magic.map(([index,special])=>({index,special}))};
  if(lanes.length)config.post={boxes:[],route:lanes[0],routes:lanes};
  const first=1001+(code===29?250:0)+50*k;
  return {id,region,ordinal:k+1,name,contentRevision:'wind-breezes-1',
   intendedBand:['introduce','discover','combine','combine','story'][k],
   seedBank:(selected[id]||[first,first+1,first+2]).slice(),config,
   rules:{chimes},tool:null,note,failHint};
 });
}
module.exports=[
 ...chapter(28,'glassbay',[
  ['水里捞起的天',18,{type3:10,type0:8},{},
    '老师傅吹了一口气，海和天都跑进圆圆的玻璃里了。','找小章鱼和蓝风铃。'],
  ['雾蒙蒙的贝壳',20,{moss:10,type4:10},{dew:[9,10,11,15,19,21,25,27,29,30,31,32,33,38,39]},
    '贝壳还盖着雾做的被子。擦一擦，里面藏着一颗小月亮。','擦掉露水，找白色珍珠贝。'],
  ['两扇窗，一阵风',20,{chimes:2,type1:10},{links:[[22,26,3]]},
    '我在窗边摇了一下风铃。咦，对面的窗户也响了。','细绳把两只铃连在一起。在一端旁边消除，两端都会响。'],
  ['水母的秋千',22,{chimes:4,type5:11},{links:[[9,12,2],[36,39,3]],magic:[[15,'column'],[33,'column']]},
    '一上一下，海里的水母荡起了秋千。纸签也跟着跳了起来。','分别摇响上下两根绳上的铃，找紫水母。'],
  ['给河对岸的你',24,{chimes:4,moss:9,type2:11},{links:[[8,36,3],[12,40,3]],dew:[9,11,15,17,19,22,24,26,29,31,33,37,39],magic:[[10,'row'],[38,'row']]},
    '小海马替我系好两只铃。一只带回家，一只给河对岸的朋友。','在两边的铃旁消除，擦亮水珠，带上小海马。']
 ]),
 ...chapter(29,'riverlight',[
  ['桥下的小尾巴',18,{type0:11,type3:8},{},
    '团扇扇过水面，红尾巴一摆，小鱼游进了灯影里。','找红金鱼和蓝团扇。'],
  ['一盏接一盏',21,{beacons:3,type2:10},{lights:[30,24,18],magic:[[16,'row'],[32,'column']]},
    '桥那头有一盏灯亮了。水面也跟着亮了一盏。','在亮光里消除，依次点亮河灯。'],
  ['小船过桥',21,{deliveries:1,type1:9},{lanes:[[38,31,24,17,10]],magic:[[29,'row']]},
    '竹蜻蜓飞过桥头，追着一只灯船往前跑。','在灯船旁消除，把它送到发光的岸边。'],
  ['面具后面的笑',23,{deliveries:1,beacons:2,type4:9},{lanes:[[19,18,17,24,31,30,29]],lights:[12,36],magic:[[9,'column'],[39,'row']]},
    '我们戴着一模一样的兔子面具。只听笑声，我就认出了你。','点亮两盏灯，把灯船送过弯道，再找小兔。'],
  ['听见你了',26,{deliveries:1,chimes:2,type5:11},{lanes:[[36,37,30,31,24,25,18,19]],links:[[9,12,3]],magic:[[15,'row'],[33,'column']]},
    '回到家，我轻轻碰了一下风铃。窗外很远很远的地方，叮，也回了一声。','摇响成对的风铃，送灯船靠岸，带回紫牵牛。']
 ])
];
