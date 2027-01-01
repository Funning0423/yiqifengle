// Public adapter for the post-island stages. This source is appended to the
// original rules by build.cjs. Every durable transition is a single-key write.
var keys = freeze({
  mainline:'dot-mainline-r1-isolated-20261009:forest-v33-journey',
  regional:'dot-r5-v12-isolated-20261009:forest-regional-r05-progress',
  campaign:'dot-wind-campaign-v1:journey'
});
var regionMap=Object.create(null), pools=Object.create(null);
chapters.forEach(function(c){
  regionMap[c.id]=c;
  pools[c.id]=catalog.filter(function(s){return s.region===c.id;});
});
function memoryStorage(seed) {
  var data=Object.create(null);
  Object.keys(seed||{}).forEach(function(k){data[k]=typeof seed[k]==='string'?seed[k]:JSON.stringify(seed[k]);});
  return {
    getItem:function(k){return k in data?data[k]:null;},
    setItem:function(k,v){data[k]=String(v);},
    removeItem:function(k){delete data[k];},
    clear:function(){data=Object.create(null);}
  };
}
function emptySave() {
  return {format:'wind-campaign-1',version:1,packId:'regional-r05',revision:0,sequence:0,records:{},openedChests:[],claimedRegions:[],active:null};
}
function stars(moves,total){return 1+(moves/total>=.25?1:0)+(moves/total>=.5?1:0);}
function integer(n){return Number.isSafeInteger(n)&&n>=0;}
function index(n){return integer(n)&&n<49;}
function validAction(a){
  return Array.isArray(a)&&((a.length===3&&a[0]==='swap'&&index(a[1])&&index(a[2]))||
    (a.length===2&&a[0]==='activate'&&index(a[1]))||
    (a.length===3&&a[0]==='tool'&&a[1]==='sunSeed'&&index(a[2])));
}
function proven(r){return !!(r&&Number.isInteger(r.bestStars)&&r.bestStars>=1&&r.bestStars<=3);}
function check(valid){if(!valid)throw new Error('invalid-save');}
function checkpointStatus(cp){
  check(typeof cp.expectedState==='string'&&cp.expectedState.length<=30000);
  var status=JSON.parse(cp.expectedState).status;
  check(status==='playing'||status==='won'||status==='lost');
  return status;
}
function validate(d){
  check(d&&d.format==='wind-campaign-1'&&d.version===1&&d.packId==='regional-r05'&&integer(d.revision)&&integer(d.sequence));
  check(d.records&&typeof d.records==='object'&&!Array.isArray(d.records));
  Object.keys(d.records).forEach(function(id){
    var s=getStage(id),r=d.records[id];
    check(s&&proven(r)&&r.contentRevision===s.contentRevision&&integer(r.bestScore)&&integer(r.bestMoves)&&r.bestMoves<=s.config.moves);
    check(r.bestStars===stars(r.bestMoves,s.config.moves)&&integer(r.clears)&&r.clears>0);
    var p=r.proof;
    check(p&&s.seedBank.includes(p.seed)&&Array.isArray(p.actions)&&p.actions.length>0&&p.actions.length===s.config.moves-r.bestMoves&&p.actions.every(validAction));
  });
  // Legacy wins have no action proof in this campaign. Keep the original
  // result with the postcard, never manufacture a native win or edit R5.
  var imported=d.legacyPostcards===undefined?{}:d.legacyPostcards;
  check(imported&&typeof imported==='object'&&!Array.isArray(imported));
  check(Array.isArray(d.openedChests)&&d.openedChests.every(function(id){return !!getStage(id)&&!!(d.records[id]||imported[id]);}));
  Object.keys(imported).forEach(function(id){
    var r=imported[id];
    check(!!getStage(id)&&d.openedChests.includes(id)&&proven(r)&&integer(r.bestMoves)&&integer(r.bestScore)&&integer(r.clears)&&r.clears>0);
  });
  check(Array.isArray(d.claimedRegions)&&d.claimedRegions.every(function(r){return !!regionMap[r];}));
  check(new Set(d.openedChests).size===d.openedChests.length&&new Set(d.claimedRegions).size===d.claimedRegions.length);
  if(d.active!==null){
    var a=d.active,cp=a&&a.checkpoint,s=cp&&getStage(cp.stageId);
    check(s&&a.attemptId==='wind-'+d.sequence&&typeof a.rainSpent==='boolean'&&(!a.rainSpent||s.region==='falls'));
    checkpointStatus(cp);
    check(typeof a.firstClear==='boolean'&&Array.isArray(cp.actions)&&cp.actions.length<=s.config.moves&&cp.actions.every(validAction));
  }
  return d;
}
function parse(v){return typeof v==='string'?JSON.parse(v):v;}
function goals(s,remaining){
  var g={};
  Object.keys(s.config.goals).forEach(function(k){if(s.config.goals[k]>0)g[k]=remaining?remaining[k]:s.config.goals[k];});
  return g;
}
function playerText(value){return (value||'').replace(/奇果/g,'魔法棋子');}
function labelFor(key,region,names,ordinal){
  if(/^type[0-5]$/.test(key))return names[+key.slice(4)];
  if(key==='moss'&&['paddy','lagoon','mirrorice'].includes(region))return region==='mirrorice'?'薄霜':'水雾';
  if(region==='cliffmarket'&&key==='parcels')return '果筐';
  if(region==='cliffmarket'&&key==='deliveries')return '吊篮';
  if(region==='airfield'&&key==='deliveries')return '邮袋';
  if(region==='airfield'&&key==='parcels')return '航空邮包';
  if(region==='airfield'&&key==='moss')return '薄雾';
  if(region==='millrace'&&key==='deliveries')return '叶舟';
  if(region==='glasshouse'&&key==='deliveries')return '水珠';
 if(region==='glasshouse'&&key==='moss')return '水雾';
 if(region==='whitesail'&&key==='deliveries')return '主帆';
 if(region==='whitesail'&&key==='moss')return '水迹';
  if(region==='bakehouse'&&key==='moss')return '面粉';
  if(region==='bakehouse'&&key==='deliveries')return ordinal===4?'面包':'面包篮';
  if(region==='bakehouse'&&key==='beacons')return '炉火';
  if(region==='flowercart'&&key==='moss')return '花粉';
  if(region==='flowercart'&&key==='deliveries')return '花束';
  if(region==='flowercart'&&key==='beacons')return '花苞';
  if(region==='darkroom'||region==='playhouse'){
    if(key==='moss')return region==='darkroom'?'水珠':'刨花';
    if(key==='deliveries')return region==='playhouse'&&ordinal===5?'纸帆':'相片';
    if(key==='beacons')return region==='darkroom'?'相框':'侧灯';
  }
  if(region==='cloudrail'||region==='steamer'){
    if(key==='moss')return region==='cloudrail'?'落叶':'水滴';
    if(key==='deliveries')return ordinal===4?'雏菊':'旅行箱';
    if(key==='beacons')return region==='cloudrail'?'信号臂':'岸灯';
  }
  if(region==='kilnyard'&&key==='moss')return '泥浆';
  if(region==='kilnyard'&&key==='deliveries')return '青花碗';
  if(region==='kilnyard'&&key==='beacons')return '窑火';
  if(region==='starcape'&&key==='moss')return '露珠';
  if(region==='starcape'&&key==='deliveries')return ordinal===4?'小镜筒':'星笺';
  if(region==='starcape'&&key==='beacons')return '星星';
  if(region==='glowwood'&&key==='beacons')return '树灯';
  if(region==='glowwood'&&key==='moss')return '露水';
  if(region==='glowwood'&&key==='deliveries')return '月光信';
  if(region==='reedbank'&&key==='deliveries')return '白羽信';
  if(region==='reedbank'&&key==='moss')return '水珠';
 if(region==='millrace'&&key==='moss')return '水草';
  if(region==='atoll'&&key==='deliveries')return '小帆船';
  if(region==='kitehouse'&&key==='deliveries')return '纸飞机';
  if(region==='kitehouse'&&key==='parcels')return '纸包';
  if(region==='bluegrotto'&&key==='beacons')return '星灯';
  if(region==='bluegrotto'&&key==='deliveries')return '灯船';
  if(key==='moss'&&['bluegrotto','saltmirror','atoll'].includes(region))return '水洼';
  if(key==='roots'&&region==='dawnvale')return '绳结';
  if(key==='beacons'&&region==='saltmirror')return '小灯塔';
  if(key==='beacons'&&region==='riverlight')return '河灯';
  if(key==='deliveries'&&region==='riverlight')return '灯船';
  if(key==='chimes'&&['glassbay','riverlight','dawnvale','saltmirror','cliffmarket'].includes(region))return '双铃';
  if(key==='beacons'&&region==='library')return '窗灯';
  if(key==='moss'&&(region==='citrus'||region==='glassbay'))return '露珠';
  if(key==='beacons'&&region==='paddy')return '水闸';
  if(key==='parcels')return region==='library'?'画册':region==='citrus'?'果箱':region==='bistro'?'餐罩':'包裹';
  if(key==='deliveries')return region==='canal'?'小船':'邮车';
  if(region==='windcourt'&&key==='roots')return '四季风印';
  if((region==='windcourt'||region==='canal')&&key==='moss')return '水雾';
  if(key==='chimes'&&region==='clocktown')return '铜铃';
  return {beacons:region==='falls'?'观景灯':region==='summit'?'窗灯':'灯标',
    moss:region==='falls'?'水雾':'苔藓',chimes:'风铃',roots:'根须',specials:'魔法棋子',lines:'直线魔法棋子'}[key]||key;
}
// Presentation only. Keep historical rows, signatures and checkpoints intact.
function retryAdvice(s,v,remaining,guide) {
  var need=function(k){return remaining.find(function(t){return t.key===k;});};
  var line=need('lines'),magic=need('specials'),parcel=need('parcels');
  if(line&&magic)return '四枚同色排成一线，能同时推进两个目标。';
  if(line)return '四枚同色排成一线。新合成的直线才计数。';
  if(magic)return '把四枚同色连成一线，或转角连成五枚。新合成的魔法棋子才计数。';
  if(parcel&&v.board.some(function(t){return t&&t.post==='box'&&t.layers>1;}))
    return '先找双层'+parcel.name+'，在旁边消除两次。';
  if(need('deliveries')&&s.region==='cliffmarket'&&need('deliveries').remaining>1)
    return '上面的吊篮往右，下面的吊篮往左。在篮子旁边消除。';
  if(need('deliveries')&&s.region==='canal'&&need('deliveries').remaining>1)
    return '看两艘船现在停在哪儿。一次消除挨着两艘船时，两艘船各走一格。';
  if(s.region==='windcourt'&&need('roots'))
    return '在风印上或紧挨着它消除，每波松开一层。全解开，风就来了。';
  if(need('chimes')&&v.pieces.some(function(p){return !p.done&&p.progress>0;}))
    return '找快响满的铃，在它上面或旁边消除。每波只敲一次。';
  if(s.config.goals.lines||s.config.goals.specials||s.config.post||s.region==='windcourt')
    return remaining.length?remaining[0].instruction+'。':guide.rule;
  return playerText(s.failHint)||guide.rule;
}
function targetList(stage, remaining, names, beacon, pieces) {
  var g=goals(stage,remaining);
  return Object.keys(g).map(function(k){
    var type=/^type[0-5]$/.test(k)?+k.slice(4):null;
    var name=labelFor(k,stage.region,names,stage.ordinal), n=g[k], total=stage.config.goals[k];
    var help={
      roots:'在根须上或上下左右消除，每波削一层，清空才计数',
      moss:'在覆盖'+name+'的格子上消除',
      beacons:'在发亮的格子上消除，每波依次点一盏',
      lines:'四枚同色连成直线，合成横向或纵向魔法棋子',
      specials:'四连、五连或拐角连成同色，合成魔法棋子',
      parcels:'在包裹旁消除，拆开绳结',deliveries:'在邮车旁消除，送它到红旗下',
      chimes:'在风铃格或上下左右消除，每波敲一次，响满才计数'
    }[k]||('消除'+name+'，也可以借助魔法棋子');
    if(k==='chimes'&&pieces.some(function(p){return p.mate!==undefined;}))help='在细绳一端旁边消除，两端的铃都会响';
    if(k==='roots'&&stage.region==='dawnvale')help='在绳结上或旁边消除，一次松开一层';
    if(k==='parcels'&&stage.region==='cliffmarket')help='在果筐旁边消除，一次解开一条带子';
    if(k==='deliveries'&&stage.region==='cliffmarket')help='在吊篮旁边消除，沿绳子送到对岸';
    if(k==='beacons'&&stage.region==='bluegrotto')help='跟着光点消除，依次点亮星灯';
    if(k==='moss'&&['saltmirror','bluegrotto','atoll'].includes(stage.region))help='在浅蓝色水洼上消除';
    if(k==='deliveries'&&['bluegrotto','riverlight'].includes(stage.region))help='在小船旁消除，送灯船到发亮的岸边';
    if(k==='deliveries'&&stage.region==='airfield')help='在邮袋旁消除，送到机库的小旗前';
    if(k==='deliveries'&&stage.region==='millrace')help='在叶舟旁消除，送到水轮旁';
    if(k==='parcels'&&stage.region==='airfield')help='在航空邮包旁消除，解开绑带';
    if(k==='moss'&&stage.region==='airfield')help='在草地的雾上消除';
    if(k==='deliveries'&&stage.region==='glasshouse')help='在水珠旁消除，沿木槽送到花盆';
    if(k==='moss'&&stage.region==='glasshouse')help='在水雾上消除，擦干玻璃';
    if(k==='moss'&&stage.region==='bakehouse')help='在白面粉上消除，露出木纹';
    if(k==='beacons'&&stage.region==='bakehouse')help='靠着亮的火苗消除，点起下一处炉火';
    if(k==='deliveries'&&stage.region==='bakehouse')help=stage.ordinal===4?'在面包旁消除，送上架子':'在篮子旁消除，送出早餐';
    if(k==='moss'&&stage.region==='flowercart')help='在花粉上消除，露出柳编席';
    if(k==='beacons'&&stage.region==='flowercart')help='在鼓起的花苞旁消除，让它开花';
    if(stage.region==='darkroom'){
      if(k==='moss')help='在水珠上消除，露出纸上的图画';
      if(k==='beacons')help='在相框旁消除，点亮相片';
      if(k==='deliveries')help='在相片旁消除，挂到晾片线上';
    }
    if(stage.region==='playhouse'){
      if(k==='moss')help='在刨花上消除，露出舞台木纹';
      if(k==='beacons')help='在侧灯旁消除，点亮舞台';
      if(k==='deliveries')help=stage.ordinal===5?'在纸帆旁消除，升起两片帆':'在相片旁消除，送到台前';
    }
    if(k==='moss'&&stage.region==='cloudrail')help='在落叶上消除，露出蓝白花砖';
    if(k==='moss'&&stage.region==='steamer')help='在水滴上消除，擦干木板';
    if(k==='beacons'&&stage.region==='cloudrail')help='在小旗旁消除，抬起信号臂';
    if(k==='beacons'&&stage.region==='steamer')help='在小灯旁消除，点亮相同的岸灯';
    if(k==='deliveries'&&(stage.region==='cloudrail'||stage.region==='steamer')){
      help='在'+name+'旁消除，'+(stage.region==='steamer'?'送上轮船':'送上火车');
    }
    if(k==='deliveries'&&stage.region==='flowercart')help='在花束旁消除，沿缎带送出花束';
    if(k==='moss'&&stage.region==='kilnyard')help='在泥浆上消除，洗出光亮的陶面';
    if(k==='beacons'&&stage.region==='kilnyard')help='在火苗旁消除，点燃下一间窑';
    if(k==='deliveries'&&stage.region==='kilnyard')help='在青花碗旁消除，把它送入木匣';
    if(k==='moss'&&stage.region==='starcape')help='在露珠上消除，擦亮星图';
    if(k==='beacons'&&stage.region==='starcape')help='在星光旁消除，连起下一颗星';
    if(k==='deliveries'&&stage.region==='starcape')help=stage.ordinal===4?'在镜筒旁消除，送回支架':'在信旁消除，沿星轨寄出去';
    if(k==='moss'&&stage.region==='glowwood')help='在露水上消除，让它滴进小溪';
    if(k==='beacons'&&stage.region==='glowwood')help='在亮起的萤火旁消除，点亮下一盏灯';
    if(k==='deliveries'&&stage.region==='glowwood')help='在信旁消除，沿树根送进树洞';
    if(k==='moss'&&stage.region==='reedbank')help='在水珠上消除，晒干苇席';
    if(k==='deliveries'&&stage.region==='reedbank')help='在白羽信旁消除，沿苇绳送到小船';
    if(k==='moss'&&stage.region==='whitesail')help='在帆布上消除，擦干水迹';
    if(k==='deliveries'&&stage.region==='whitesail')help='在主帆旁消除，沿绳索升起白帆';
    if(k==='moss'&&stage.region==='millrace')help='在溪里的水草上消除';
    if(k==='deliveries'&&stage.region==='atoll')help='在帆船旁消除，送它回到浅湾';
    if(k==='deliveries'&&stage.region==='kitehouse')help='在纸飞机旁消除，送它飞出窗外';
    if(k==='parcels'&&stage.region==='kitehouse')help='在纸包旁消除，解开棉线';
    if(k==='deliveries'&&stage.region==='canal')help='在小船旁消除，沿水路到小旗';
    if(k==='parcels'&&stage.region==='library')help='在画册旁边消除，解开束带';
    if(k==='parcels'&&stage.region==='citrus')help='在木箱旁边消除，取出水果';
    if(k==='parcels'&&stage.region==='bistro')help='在银色餐罩旁消除，揭开盖子';
    if(k==='roots'&&stage.region==='windcourt')help='解开三层风印，唤醒整座庭院';
    var verb=k==='parcels'?'拆开':k==='deliveries'?'送达':k==='chimes'?'敲响':k==='beacons'?(stage.region==='flowercart'?'盛开':stage.region==='cloudrail'?'抬起':'点亮'):k==='roots'?'解开':k==='moss'?'清除':type!==null?'收集':'合成';
    return {key:k,name:name,type:type,required:total,remaining:n,progress:total-n,done:n<=0,
      index:k==='beacons'&&beacon?beacon.index:null, instruction:help,
      toast:n>0?verb+n+(k==='beacons'?(stage.region==='flowercart'?'朵':stage.region==='cloudrail'?'支':stage.region==='darkroom'?'幅':stage.region==='kilnyard'||stage.region==='bakehouse'?'处':stage.region==='starcape'?'颗':'盏'):k==='roots'?'处':k==='moss'?'格':k==='chimes'?'只':k==='parcels'?'个':k==='deliveries'?(stage.region==='darkroom'?'张':stage.region==='playhouse'?(stage.ordinal===5?'片':'张'):['cloudrail','steamer'].includes(stage.region)?(stage.ordinal===4?'束':'只'):stage.region==='flowercart'?'束':stage.region==='starcape'?(stage.ordinal===4?'支':'封'):['kilnyard','airfield','cliffmarket'].includes(stage.region)?'只':stage.region==='glasshouse'?'滴':stage.region==='whitesail'?'面':['glowwood','reedbank'].includes(stage.region)?'封':stage.region==='millrace'?'艘':stage.region==='kitehouse'?'架':['canal','riverlight','bluegrotto','atoll'].includes(stage.region)?'艘':'辆'):'枚')+name:name+'已完成',
      cells:k==='chimes'?pieces.filter(function(p){return !p.done;}).map(function(p){return p.index;}):[]};
  });
}
function toolOf(s,session,rainSpent) {
  var playing=!session||session.engine.status==='playing', kind=null,name='',charges=0,cost=0,description='',precondition='';
  if(s.region==='falls'){
    kind='rainVeil';name='雨纱';charges=rainSpent?0:1;
    description='预览一次行动首波的消除范围，不花步数。';
    precondition='先选一组能消除的相邻棋子，或选一枚魔法棋子。';
  }else if(s.tool&&s.tool.kind==='sunSeed'){
    kind='sunSeed';name='温杯';charges=session?session.toolCharges:s.tool.charges;cost=1;
    description='花一步把一枚普通棋子变成纵线魔法棋子。启动它还要一步。';
    precondition='选择一枚普通棋子。';
  }
  return {kind:kind,name:name,charges:charges,moveCost:cost,description:description,
    enabled:!!kind&&playing&&charges>0,precondition:!kind?'':!playing?'本局已结束。':!charges?name+'本局已用完。':precondition,
    target:!kind?null:kind==='sunSeed'?'ordinary-tile':'action'};
}
var messages={
  'invalid-save':'进度数据无法读取，原存档已保留。','storage-unavailable':'暂时无法读取本机存档。',
  'save-failed':'这一步没有保存，请检查存储空间后再试。','stale-save':'另一个页面已更新进度，请重新载入。',
  'unknown-stage':'找不到这一关。','invalid-seed':'这个开局未收录。','no-active':'还没有正在进行的关卡。',
  'ended':'本局已结束。','not-won':'先完成这一关。','no-next':'这一段旅程已经走完了。',
  'illegal-action':'交换相邻棋子，连成三枚同色。','invalid-special':'点一下魔法棋子才能启动。',
  'invalid-tool':'这里没有这种道具。','region-incomplete':'通关本区全部关卡后可以领取纪念品。',
  'resolution-error':'未能完成这一步，棋盘已保留。'
};
function failure(reason,after,toast){return freeze({ok:false,reason:reason,toast:toast||messages[reason]||'暂时无法进行。',after:after||null,frames:[]});}
function memento(c){return {kind:'challenge-memento',id:c.id+'-regional-r05-complete',region:c.id,name:c.memento,count:1};}
function chest(s){return {kind:'stage-postcard',id:s.id+'-postcard',region:s.region,name:s.name,note:playerText(s.note),count:1};}

// Complete board pairs, stable tile IDs, obstacle and objective snapshots allow
// animation to advance without looking ahead to the final saved checkpoint.
function normalizeFrames(raw,before,after) {
  var board=before.board, currentGoals=before.goals, pieces=before.regionPieces,
      roots=new Map(before.roots), moss=new Set(before.moss), score=before.score,
      beacon=before.beaconTarget;
  return raw.map(function(src){
    var f=Object.assign({},src),kind=f.kind;
    if(kind==='scene'){f.phaseBefore=src.before;f.phaseAfter=src.after;}
    f.before=Array.isArray(src.before)?src.before:board;
    board=Array.isArray(src.after)?src.after:src.board||((kind==='tool'||kind==='scene')?after.board:board);
    f.after=board;
    f.goalsBefore=currentGoals;
    if(kind==='clear'){
      f.tiles=f.wave.removed;
      f.wave.obstacleHits.forEach(function(h){
        if(h.kind==='moss')moss.delete(h.index);
        else if(h.kind==='roots'){if(h.removed)roots.delete(h.index);else roots.set(h.index,h.after);}
      });
      if(f.wave.beaconHit!=null&&beacon){
        var next=beacon.cursor+1;
        beacon=next<beacon.total?Object.assign({},beacon,{cursor:next,index:after.beaconRoute[next]}):null;
        f.events=(f.events||[]).concat({kind:'beacon-lit',index:f.wave.beaconHit});
      }
      pieces=src.piecesAfter;
      score+=f.wave.scoreDelta;
      currentGoals=goals(getStage(after.stageId),src.goalsAfter);
    }
    if(kind==='post'){
      score=src.scoreAfter;
      currentGoals=goals(getStage(after.stageId),src.goalsAfter);
    }
    f.piecesAfter=pieces;
    f.goalsAfter=currentGoals;
    f.scoreAfter=score;
    f.mossAfter=Array.from(moss);
    f.rootsAfter=Array.from(roots);
    f.beaconTargetAfter=beacon;
    return f;
  });
}

function create(options) {
  options=options||{};
  var trial=options.trial===true,store=null,raw=null,data=emptySave(),live=null,
    mainDone=false,lakeDone=false,legacy={},legacyClaims=[],error=null;
  try {store=trial?memoryStorage():options.storage||(typeof localStorage==='object'?localStorage:null);}
  catch(_){error='storage-unavailable';}
  if(!store||typeof store.getItem!=='function'||typeof store.setItem!=='function')error='storage-unavailable';

  function namesFor(s) {
    var names=options.typeNames;
    if(names&&!Array.isArray(names))names=names[s.region]||names.default;
    return Array.isArray(names)&&names.length===6?names:localNames[s.region];
  }
  function refreshLegacy(){
    if(trial||!store)return;
    var main=null,r5=null;
    try{main=parse(store.getItem(keys.mainline));}catch(_){}
    try{r5=parse(store.getItem(keys.regional));}catch(_){}
    mainDone=!!(main&&Array.isArray(main.records)&&proven(main.records[11]));
    legacy=r5&&r5.records&&typeof r5.records==='object'?r5.records:{};
    legacyClaims=r5&&Array.isArray(r5.claimedRegions)?r5.claimedRegions:[];
    lakeDone=true;
    for(var i=1;i<=6;i++)if(!proven(legacy['r04-lake-0'+i]))lakeDone=false;
  }
  function load(resuming){
    if(!store)return;
    var v;
    try {v=store.getItem(keys.campaign);}
    catch(_){error='storage-unavailable';return;}
    // A tab must never resume a replacement attempt selected in another
    // tab, even if both attempts use the same stage and seed. reload() is
    // the explicit path for adopting another writer's checkpoint.
    if(resuming&&!error&&(v==null?null:v)!==raw)return 'stale-save';
    try{
      var d=v==null?emptySave():validate(parse(v));
      data=d;raw=v==null?null:v;live=null;error=null;
    }catch(_){error='invalid-save';}
    refreshLegacy();
  }
  load();

  function persist(next,nextLive){
    if(error)return error;
    next.revision=data.revision+1;
    var str=JSON.stringify(next);
    try{
      var now=store.getItem(keys.campaign);
      if((now==null?null:now)!==raw)return 'stale-save';
      try{store.setItem(keys.campaign,str);}catch(_){}
      if(store.getItem(keys.campaign)!==str)return 'save-failed';
    }catch(_){return 'save-failed';}
    raw=str;data=next;live=nextLive;
    return null;
  }
  function record(s){
    var r=data.records[s.id],old=legacy[s.id];
    if(!proven(old)&&data.legacyPostcards)old=data.legacyPostcards[s.id];
    if(!r&&!proven(old))return null;
    return {contentRevision:s.contentRevision,bestStars:Math.max(r?r.bestStars:0,proven(old)?old.bestStars:0),
      bestScore:Math.max(r?r.bestScore:0,proven(old)&&integer(old.bestScore)?old.bestScore:0),
      bestMoves:Math.max(r?r.bestMoves:0,proven(old)&&integer(old.bestMoves)?old.bestMoves:0),
      clears:(r?r.clears:0)+(proven(old)?integer(old.clears)&&old.clears>0?old.clears:1:0)};
  }
  function completed(id) {
    if(id==='main:12')return mainDone;
    if(id==='lake')return lakeDone;
    return !!pools[id]&&pools[id].every(function(s){return !!record(s);});
  }
  function claimed(id){return data.claimedRegions.includes(id)||legacyClaims.includes(id);}
  function missingLabel(ids) {
    return '先通关'+ids.map(function(k){return k==='main:12'?'主线第12关':k==='lake'?'风铃湖畔':regionMap[k].short;}).join('和')+'。';
  }
  function gate(s) {
    var c=regionMap[s.region],prev=pools[s.region][s.ordinal-2];
    var requires=prev?[prev.id]:c.requires,unlocked=trial||!!record(s)||!!(prev&&record(prev));
    var missing=unlocked?[]:prev?[prev.id]:c.requires.filter(function(k){return !completed(k);});
    return {unlocked:missing.length===0,requires:requires,missing:missing,
      precondition:!missing.length?'':prev?'先通关「'+prev.name+'」。':missingLabel(missing)};
  }
  function targets(s,remaining,beacon,pieces){return targetList(s,remaining,namesFor(s),beacon,pieces||s.rules.chimes||[]);}
  function describe(s) {
    var c=regionMap[s.region],r=record(s),g=gate(s);
    return Object.assign(g,{id:s.id,stageId:s.id,region:s.region,regionName:c.name,name:s.name,
      ordinal:s.ordinal,number:catalog.findIndex(function(t){return t.id===s.id;})+19,moves:s.config.moves,goals:goals(s),
      seed:s.seedBank[0],seedBank:s.seedBank,targets:targets(s),tool:toolOf(s),
      cleared:!!r,record:r,stars:r?r.bestStars:0,note:playerText(s.note),
      chestOpened:data.openedChests.includes(s.id),canResume:!!(!error&&data.active&&data.active.checkpoint.stageId===s.id&&checkpointStatus(data.active.checkpoint)==='playing')});
  }
  function list(region){
    refreshLegacy();
    return freeze((region?pools[region]||[]:catalog).map(describe));
  }
  function regions(){
    refreshLegacy();
    return freeze(chapters.map(function(c){
      var rows=pools[c.id],n=rows.filter(function(s){return record(s);}).length;
      return Object.assign({},c,gate(rows[0]),{cleared:n,complete:n===c.count,claimed:claimed(c.id),reward:memento(c)});
    }));
  }
  function progress(){
    refreshLegacy();
    var records={};
    catalog.forEach(function(s){var r=record(s);if(r)records[s.id]=r;});
    return freeze({trial:trial,error:error,records:records,openedChests:data.openedChests.slice(),
      claimedRegions:chapters.filter(function(c){return claimed(c.id);}).map(function(c){return c.id;}),
      mainlineComplete:mainDone,lakeComplete:lakeDone,
      activeStageId:data.active?data.active.checkpoint.stageId:null,revision:data.revision});
  }
  function nextStage(s){
    var i=catalog.findIndex(function(t){return t.id===s.id;});
    // Keep the original chapter order, but follow the other unlocked path when
    // its prerequisite was reached first. Both routes meet at the hot spring.
    // A trial may start in the middle of the route. Let the player keep
    // the final postcard and choose a destination instead of auto-boarding
    // the very first train again.
    if(trial&&i===catalog.length-1)return null;
    var pool=catalog.slice(i+1).concat(catalog.slice(0,i));
    return pool.find(function(t){return !record(t)&&gate(t).unlocked;})||null;
  }
  function snapshot(){
    if(!live)return null;
    var v=live.snapshot(),s=live.stage,c=regionMap[s.region],t=toolOf(s,live,data.active.rainSpent),r=record(s),
        won=v.status==='won',done=completed(s.region),next=won?nextStage(s):null,
        obj=targets(s,v.goals,v.beaconTarget,v.pieces),remaining=obj.filter(function(o){return !o.done;});
    var guide=Object.assign({},v.guide,{title:s.name,targets:v.guide.targets,
      goalName:(remaining[0]||obj[0]).name,rule:obj.map(function(o){return o.instruction+'。';}).join(''),
      turnRule:'交换和启动魔法棋子各用一步。连锁消除不额外花步数。',
      tool:t,objectives:obj,toast:remaining.map(function(o){return o.toast;}).join('，')});
    var view=Object.assign({},v,{postRoute:s.config.post?.route||[],postRoutes:s.config.post?.routes,goals:goals(s,v.goals),initialGoals:goals(s),name:s.name,regionName:c.name,
      number:catalog.findIndex(function(t){return t.id===s.id;})+19,ordinal:s.ordinal,totalMoves:s.config.moves,note:playerText(s.note),
      failHint:retryAdvice(s,v,remaining,guide),
      regionPieces:v.pieces,guide:guide,targets:obj,tool:t,bombs:0,attemptId:data.active.attemptId,trial:trial,
      stars:won?stars(v.moves,s.config.moves):0,bestStars:r?r.bestStars:0,firstClear:won&&data.active.firstClear,
      regionComplete:done,claimed:claimed(s.region),chestOpened:data.openedChests.includes(s.id),
      canClaim:(won&&!!data.records[s.id]&&!data.openedChests.includes(s.id))||(done&&!claimed(s.region)),
      nextStageId:next&&next.id,precondition:gate(s).precondition});
    if(s.region==='flowerclock'||s.region==='firclock')view.petals=live.engine.petals||0;
    delete view.frames;
    return freeze(view);
  }
  function fail(reason,toast){return failure(reason,snapshot(),toast);}
  function result(before,frames,other){
    var after=snapshot();
    return freeze(Object.assign({ok:true,before:before,after:after,frames:frames&&frames.length?normalizeFrames(frames,before,after):[],
      toast:'',trial:trial},other||{}));
  }
  function resume(){
    if(error&&error!=='invalid-save')return fail(error);
    var before=snapshot(),conflict=load(true);
    if(conflict)return fail(conflict);
    if(error)return fail(error);
    if(!data.active)return fail('no-active');
    try{
      var run=restore(data.active.checkpoint);
      if(run.engine.status==='won')check(!!data.records[run.stage.id]);
      else check(!data.active.firstClear);
      live=run;
    }catch(_){error='invalid-save';return fail(error);}
    return result(before,[],{resumed:true});
  }
  function enter(id,settings){
    if(error)return fail(error);
    var s=getStage(id);
    if(!s)return fail('unknown-stage');
    refreshLegacy();
    var gateInfo=gate(s);
    if(!gateInfo.unlocked)return fail('locked',gateInfo.precondition);
    settings=typeof settings==='number'?{seed:settings}:settings||{};
    if(!settings.fresh&&settings.seed===undefined&&data.active&&data.active.checkpoint.stageId===id){
      var cp=data.active.checkpoint;
      if(checkpointStatus(cp)==='playing')return resume();
    }
    var seed=settings.seed===undefined?s.seedBank[0]:settings.seed;
    if(!s.seedBank.includes(seed))return fail('invalid-seed');
    var before=snapshot(),run=createSession(id,seed),seq=data.sequence+1;
    var d=Object.assign({},data,{sequence:seq,active:{attemptId:'wind-'+seq,checkpoint:run.checkpoint(),rainSpent:false,firstClear:false}});
    var reason=persist(d,run);
    return reason?fail(reason):result(before,[],{resumed:false});
  }
  function restart(){
    return live?enter(live.stage.id,{fresh:true,seed:live.seed}):fail('no-active');
  }
  function next(){
    if(!live)return fail('no-active');
    if(live.engine.status!=='won')return fail('not-won');
    refreshLegacy();
    var s=nextStage(live.stage);
    if(!s){
      if(!trial&&!lakeDone&&!completed('snow'))return fail('locked',missingLabel(['lake']));
      if(!trial&&!mainDone&&!completed('coast'))return fail('locked',missingLabel(['main:12']));
      return fail('no-next');
    }
    return enter(s.id,{fresh:true});
  }
  function finish(next,run){
    var s=run.stage,e=run.engine,id=s.id,old=data.records[id];
    var first=!record(s),n=stars(e.moves,s.config.moves);
    var rec={contentRevision:s.contentRevision,bestStars:Math.max(n,old?old.bestStars:0),
      bestMoves:Math.max(e.moves,old?old.bestMoves:0),bestScore:Math.max(e.score,old?old.bestScore:0),
      clears:(old?old.clears:0)+1,
      proof:old&&old.bestMoves>=e.moves?old.proof:{seed:run.seed,actions:run.actions.map(function(a){return a.slice();})}};
    next.records=Object.assign({},data.records);
    next.records[id]=rec;
    next.active.firstClear=first;
    return {firstClear:first,stars:n,bestStars:rec.bestStars,score:e.score,movesRemaining:e.moves,stageId:id,attemptId:next.active.attemptId};
  }
  function basePlan(a){
    if(!validAction(a)||a[0]==='tool')return null;
    var e=live.engine,p=a[0]==='activate'?e.planActivation(a[1]):e.planSwap(a[1],a[2]);
    return p.valid?p.wave:null;
  }
  function act(action){
    if(error)return fail(error);
    if(!live)return fail('no-active');
    if(live.engine.status!=='playing')return fail('ended');
    var before=snapshot(),active=Object.assign({},data.active),d=Object.assign({},data,{active:active}),reason;
    if(Array.isArray(action)&&action[0]==='tool'){
      if(!before.tool.kind||action[1]!==before.tool.kind)return fail('invalid-tool');
      if(!before.tool.enabled)return fail('tool-empty',before.tool.precondition);
      if(action[1]==='rainVeil'){
        var chosen=action.length===3?action[2]:action.length===2?hint():null;
        var w=basePlan(chosen);
        if(!w)return fail('illegal-action',before.tool.precondition);
        // First wave only. No fork, drop, random draw or turn spent.
        var preview={action:chosen.slice(),cells:w.removed.map(function(tile){return tile.index;}),
          removed:copy(w.removed),created:copy(w.created),obstacleHits:copy(w.obstacleHits),beaconHit:w.beaconHit};
        active.rainSpent=true;
        reason=persist(d,live);
        return reason?fail(reason):result(before,[{kind:'tool',tool:'rainVeil',preview:preview,cells:preview.cells}],
          {preview:preview,toast:'发亮的是第一波会消除的格子。'});
      }
      if(!validAction(action)||before.board[action[2]].special)return fail('tool-target',before.tool.precondition);
    }
    if(!validAction(action))return fail('illegal-action');
    // Keep the live attempt untouched until the new board and any completion
    // receipt have been read back from the same storage key.
    var run=live.fork(),accepted=false;
    try{accepted=run._act(action);}catch(_){return fail('resolution-error');}
    if(!accepted)return fail(action[0]==='activate'?'invalid-special':'illegal-action');
    d.active.checkpoint=run.checkpoint();
    var receipt=run.engine.status==='won'?finish(d,run):null;
    reason=persist(d,run);
    if(reason)return fail(reason);
    var frames=run.frames;
    run.frames=[];
    return result(before,frames,{receipt:receipt});
  }
  function legalActions(opts){
    if(!live||live.engine.status!=='playing')return [];
    var actions=live.legalActions(opts);
    if((!opts||opts.tools!==false)&&live.stage.region==='falls'&&!data.active.rainSpent){
      actions=actions.concat(actions.map(function(a){return ['tool','rainVeil',a.slice()];}));
    }
    return actions;
  }
  function hint(){
    if(!live||live.engine.status!=='playing')return null;
    var chimes=live.pieces.filter(function(p){return !p.done;});
    if(!chimes.length&&!live.engine.roots.size&&!live.stage.config.post){
      var tip=live.engine.hintMove();
      return tip?(tip.cells.length===1?['activate',tip.cells[0]]:['swap',tip.cells[0],tip.cells[1]]):null;
    }
    var top=null,max=-1;
    legalActions({tools:false}).forEach(function(a){
      var wave=basePlan(a);
      if(!wave)return;
      var score=(wave.beaconHit!=null?10000:0)+wave.removed.length*.01;
      Object.keys(wave.goalsDelta).forEach(function(k){
        score+=wave.goalsDelta[k]*({roots:8,moss:5,lines:10,specials:10}[k]||1);
      });
      (wave.postHits||[]).forEach(function(h){
        score+=h.kind==='cart'?(h.final?54:32):h.after?15:24;
      });
      score+=wave.obstacleHits.filter(function(h){return h.kind==='roots';}).length*10;
      chimes.forEach(function(p){
        if(wave.removed.some(function(t){
          return Math.abs(t.index%7-p.index%7)+Math.abs(Math.floor(t.index/7)-Math.floor(p.index/7))<=1;
        }))score+=p.progress+1===p.hits?24:12;
      });
      if(score>max){max=score;top=a;}
    });
    return top;
  }
  // No argument: open the current winning stage's postcard and also grant
  // its region memento if complete. Explicit region grants that memento only.
  // A cleared stage ID can retrieve a skipped postcard from the journey book.
  function claim(region){
    if(error)return fail(error);
    var before=snapshot(),explicit=region!==undefined;
    if(!explicit&&!live)return fail('no-active');
    if(!explicit&&live.engine.status!=='won')return fail('not-won');
    var stop=explicit?getStage(region):null;
    if(stop){
      var duplicate=data.openedChests.includes(stop.id);
      if(!duplicate){
        var next=Object.assign({},data,{openedChests:data.openedChests.concat(stop.id)});
        if(!data.records[stop.id]){
          refreshLegacy();
          var prior=record(stop);
          if(!prior)return fail('not-won');
          next.legacyPostcards=Object.assign({},data.legacyPostcards);
          next.legacyPostcards[stop.id]={bestStars:prior.bestStars,bestMoves:prior.bestMoves,bestScore:prior.bestScore,clears:prior.clears};
        }
        var err=persist(next,live);
        if(err)return fail(err);
      }
      return result(before,[],{claimed:true,duplicate:duplicate,newlyGranted:duplicate?[]:[chest(stop)],
        toast:duplicate?'':'收到了「'+stop.name+'」明信片。'});
    }
    var id=explicit?region:live.stage.region,c=regionMap[id];
    if(!c)return fail('unknown-stage');
    if(explicit&&!completed(id)&&!claimed(id))return fail('region-incomplete');
    var d=Object.assign({},data),grants=[];
    if(!explicit&&!data.openedChests.includes(live.stage.id)){
      d.openedChests=data.openedChests.concat(live.stage.id);
      grants.push(chest(live.stage));
    }
    if(completed(id)&&!claimed(id)){
      d.claimedRegions=data.claimedRegions.concat(id);
      grants.push(memento(c));
    }
    if(grants.length){
      var reason=persist(d,live);
      if(reason)return fail(reason);
    }
    return result(before,[],{claimed:true,duplicate:!grants.length,newlyGranted:grants,toast:grants.map(function(x){
      return x.kind==='stage-postcard'?'收到了「'+x.name+'」明信片。':'收到了「'+x.name+'」纪念品。';
    }).join('')});
  }
  function reload(){load();return progress();}
  return Object.freeze({trial:trial,list:list,regions:regions,progress:progress,enter:enter,resume:resume,snapshot:snapshot,
    act:act,legalActions:legalActions,hint:hint,restart:restart,next:next,claim:claim,reload:reload});
}
return Object.freeze({version:1,keys:keys,chapters:chapters,catalog:catalog,getStage:getStage,create:create,memoryStorage:memoryStorage});
