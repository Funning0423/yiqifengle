'use strict';
// Two final stops of QIFENGLE-场景关卡路线图-v2 §2.6. Rain veil only
// previews a committed plan and lives in the adapter, outside the random stream.
function chapter(region, rows) {
  return rows.map(([name, moves, seed, goals, moss, beacons, starters, note, failHint], i) => ({
    id: (region === 'falls' ? 'r14-falls-0' : 'r15-summit-0')+(i+1), region,
    ordinal:i+1, name, contentRevision: 'wind-finale-1',
    intendedBand:['introduce','combine','relief','story'][i],
    seedBank:[seed], rules:{chimes:[]},
    config:{moves, goals, moss, roots:[], beacons, starters:starters.map(([index,special])=>({index,special}))},
    tool:region==='summit'?{kind:'sunSeed',charges:1}:null,
    note, failHint
  }));
}
module.exports=chapter('falls', [
  ['雾落石阶',12,7,{moss:5,beacons:1,type2:7},[5,12,19,26,18,25,32],[19],[[33,'column']],
    '沿着湿石阶走，先听见水声，才看见瀑布。',
    '点一下右边的纵线，点亮石阶上的灯，再清掉旁边的水雾。'],
  ['隔水相望',18,4,{beacons:2,moss:4},[11,12,25,32,33],[11,32],[[10,'row'],[39,'column']],
    '对岸亮了一盏灯，我们也把这边的灯点上。',
    '先照到上方的灯，再看右下角。每波消除只点亮一盏。'],
  ['彩虹一角',13,8,{moss:3,type3:10},[6,12,18,25,32],[ ],[[26,'bomb']],
    '阳光从云缝里落下来，水雾有了颜色。',
    '让炸弹照到水雾。剩下的图案可以从下方找机会。'],
  ['云开见山',18,13,{beacons:3,moss:5,type0:12},[4,5,11,17,24,31,32],[11,24,32],[[18,'column'],[30,'row']],
    '最后一盏灯亮起，山顶的窗子也亮了。',
    '先从右上的灯出发，沿湿石点到中间，再去右下角。']
]).concat(chapter('summit', [
  ['推窗迎风',16,5,{type1:12},[],[],[[16,'row']],
    '窗闩一松，山风就把你的刘海吹乱了。',
    '要是目标挤在同一列，温杯能把一枚普通棋子变成纵线。'],
  ['两只茶盏',17,9,{type2:8,type4:8},[],[],[[16,'bomb'],[32,'bomb']],
    '你的茶放在左手边，留一点位置给远山。',
    '先收集较少见的那一种，再从下面消除，让新棋子落下来。'],
  ['窗边留灯',13,12,{beacons:1,type3:10},[],[38],[[10,'column']],
    '还记得海边的灯塔吗？今晚我们也留一盏。',
    '点亮窗边的灯，再凑齐图案。温杯本身用一步，启动纵线另用一步。'],
  ['咦，起风了',18,22,{beacons:2,type5:12,type1:8},[],[16,31],[[9,'column'],[29,'row']],
    '你伸手挡住茶杯上方的风。我们从海边捡来的那枚贝壳，还在口袋里。',
    '顺序点亮两盏灯。两种图案都要收齐，留一点步数给茶桌另一边。']
]));
