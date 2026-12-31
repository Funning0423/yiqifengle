'use strict';
// Two small illustrated stories. No changes to the old campaign ids or clocks.
const openings={"r26-citrus-01":[455,451,453],"r26-citrus-02":[504,502,503],"r26-citrus-03":[552,554,555],"r26-citrus-04":[609,601,608],"r26-citrus-05":[661,652,654],"r27-library-01":[743,729,723],"r27-library-02":[751,754,753],"r27-library-03":[801,804,803],"r27-library-04":[876,858,852],"r27-library-05":[905,904,902]};
function volume(number,region,levels){
 return levels.map(([name,moves,goals,scene,note,failHint],k)=>{
  const id='r'+number+'-'+region+'-0'+(k+1);
  const {boxes=[],lights=[],magic=[],bells=[],dew=[]}=scene;
  const config={moves,goals,roots:[],moss:dew,beacons:lights,starters:magic.map(([index,special])=>({index,special}))};
  if(boxes.length)config.post={boxes:boxes.map(([index,layers])=>({index,layers})),route:[],routes:[]};
  const start=451+50*(k+(region==='library'?5:0));
  return {id,region,ordinal:k+1,name,contentRevision:'wind-album-1',intendedBand:['introduce','discover','combine','combine','story'][k],
   seedBank:(openings[id]||[start,start+1,start+2]).slice(),config,
   rules:{chimes:bells.map(([index,hits])=>({index,hits}))},tool:null,note,failHint};
 });
}
module.exports=[
 ...volume(26,'citrus',[
  ['满树的小太阳',18,{type0:12,type4:7},{},
    '我沿着石阶走，抬头一看，树上挂了好多颗小太阳。','摘下红橘和白橙花。'],
  ['露珠跑去哪了',20,{moss:9,type3:10},{dew:[8,9,10,12,15,18,19,23,25,29,30,33,36,38,39]},
    '昨晚的露珠滑进石槽。几滴跳到了我的鞋尖上。','在露珠上消除，找出蓝色浇水壶。'],
  ['开一箱晴天',21,{parcels:3,type2:10},{boxes:[[17,1],[29,1],[33,1]]},
    '海上的爷爷想喝一杯柠檬水。我把晴天也放进了箱子。','在果箱旁消除，收集黄柠檬。'],
  ['蝴蝶的风铃',23,{chimes:3,type5:12},{bells:[[16,2],[24,3],[32,2]],magic:[[18,'column'],[30,'row']]},
    '紫蝴蝶轻轻落下。树枝晃了一下，风铃就响了。','在风铃旁消除，找来紫蝴蝶。'],
  ['寄往灯塔',24,{parcels:4,chimes:2,type1:11},{boxes:[[9,2],[11,1],[37,1],[39,2]],bells:[[22,2],[26,2]],magic:[[16,'row'],[32,'row']]},
    '最后一筐青柠送到灯塔。守塔人把一张借书证塞进了空筐。','打开木箱，摇响铃铛，收集青柠。']
 ]),
 ...volume(27,'library',[
  ['海鸥图书员',18,{type0:12,type4:8},{},
    '一只小白鸥替我翻开书。第一页画着我的小屋。','找红书和小白鸥。'],
  ['窗灯亮了',21,{beacons:2,type2:10},{lights:[16,32],magic:[[17,'row'],[31,'row']]},
    '太阳快要下山了。我从靠窗的那一盏开始点灯。','在亮光里消除，再找下一盏灯。'],
  ['拆信的下午',22,{parcels:3,type1:11,type3:10},{boxes:[[22,1],[24,2],[26,1]],magic:[[10,'column']]},
    '原来每次出发，都有人在背后悄悄画我。我要给他们回信。','拆开画册的束带，收集羽毛笔和墨水瓶。'],
  ['旋梯上的灯',24,{beacons:3,chimes:2},{lights:[30,24,18],bells:[[16,3],[32,3]],magic:[[8,'column'],[40,'column']]},
    '顺着灯光往上走，铜铃声一层比一层近。','跟着亮光消除，在铃铛旁帮它发声。'],
  ['风又翻了一页',26,{parcels:3,beacons:3,type5:12},{boxes:[[10,1],[24,2],[38,1]],lights:[22,26,17],magic:[[15,'row'],[33,'column']]},
    '风吹来，把最后一页翻了过去。背面是一片空白，刚够我画下一次出发。','打开画册，点亮灯光，再把蝴蝶结系好。']
 ])
];
