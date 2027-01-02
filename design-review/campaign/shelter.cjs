'use strict';
// The angle of the cloth is carried into the first courtyard, then the
// new shade is left by the bamboo channel. Three actual catches release
// a single rush into the board, even on the last turn.
const place=require('./stops.cjs')('wind-shelter-1',require('./shelter-paths.json'));
const levels=place(56,'bambooyard',[
 ['藏起来的一瓣',19,{type0:10,type1:10},{},
  '一瓣花藏在蓝布里。剪开一个小口，它就露头了。','找剪刀和蓝布。'],
 ['谁踩过纸样',21,{moss:13,type3:9},
  {tide:[10,16,17,18,22,23,24,25,26,30,31,32,38]},
  '纸样上有一行小白脚印。往上看，是谁蹲在竹梁上？','抹开浮粉，找竹芽。'],
 ['一根伞骨的雨',22,{beacons:3,type2:11,type4:9},
  {lights:[15,17,18],magic:[[16,'row']]},
  '花瓣一片一片接住了雨。第三滴顺着竹骨往下溜。','接三滴雨，找紫扣和黄线。'],
 ['托得住吗',24,{deliveries:1,parcels:3,type5:11},
  {lanes:[[37,30,23,24,17,18,11,4]],boxes:[[12,1],[21,2],[36,1]]},
  '细细的竹子，竟能托住一片天。','送一根伞骨，开木匣，找红穗。'],
 ['一弯屋檐',27,{deliveries:2,beacons:3,chimes:2},
  {lanes:[[36,29,30,23,16,9,2],[40,33,32,25,18,11,4]],lights:[22,24,26],links:[[38,10,2]]},
  '竹伞一撑开，雨声都变圆了。伞檐下有一条小河。','合上两根伞骨，接雨，摇铃。']
]).concat(place(57,'elephantbend',[
 ['叶子底下的河',18,{type0:11,type2:9},{},
  '咕嘟，咕嘟。是小河在喝水，还是象鼻在喝水？','找芭蕉和芋叶。'],
 ['泥巴袜子',21,{moss:12,type3:11},
  {tide:[8,9,10,16,17,18,24,25,26,32,33,40]},
  '一只脚踩进去，拔出来，泥巴袜子留在了河边。','洗掉泥巴，找小橙。'],
 ['一脚踩进云里',23,{beacons:3,type4:9,type5:11},
  {lights:[30,24,17],magic:[[23,'row']]},
  '小象低头看，自己的脚印里有半朵云。','接三滴雨，找蓝蝶和白莲。'],
 ['芭蕉叶小船',24,{deliveries:1,parcels:3,type1:10},
  {lanes:[[39,32,31,24,23,16,15,8,1]],boxes:[[22,2],[26,1],[37,1]]},
  '我把一片叶子卷起来。小水沟里有了第一只船。','送一片芭蕉叶，开木匣，找竹节。'],
 ['搭一程',27,{deliveries:2,beacons:3,chimes:2},
  {lanes:[[37,30,29,22,15,16,9,2],[39,32,33,26,19,18,11,4]],lights:[17,24,31],links:[[8,12,2]]},
  '阿嚏。蓝蝴蝶飞起来，轻轻落在小船上。顺着溪水走，会不会到海边？','送两片芭蕉叶，接雨，摇铃。']
]));
// Every runnel starts at the third cup. Down the rib, along the
// gutter, around a footprint or between the two leaves of the boat.
for(const [i,cells]of [[2,[18,25,32,39,46]],[4,[26,25,24,23,22]],[7,[17,18,25,32,31,30,23,16]],[9,[31,24,17,10,3]]]){
 const stage=levels[i],catchers=stage.config.beacons;
 if(catchers.length!==3||catchers[2]!==cells[0])throw Error('Missing rain cup');
 stage.config.runnel=cells
}
module.exports=levels;
