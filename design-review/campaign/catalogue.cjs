'use strict';
const chapters=require('./chapters.cjs');
const key={parcels:'拆包裹',deliveries:'送邮车',beacons:'依次点灯',chimes:'敲满风铃',roots:'解根须',moss:'清苔',specials:'合成魔法棋子',lines:'合成直线魔法棋子'};
const kind={column:'纵',row:'横',bomb:'爆',color:'同色'};
const draft=[26,36,29,33,42,46,28,32,30];
module.exports=function(rows,witnesses,names){
  const out=['# 海岸至山湖轮渡关卡表','',
    '原 18 关之后共 265 关。前 69 关保留分支的编号、顺序、布局、步数及种子。云瀑与峰顶各 4 关，梯田至竹海六地各 5 关。森林邮局与四季风庭各 4 关。水城、云顶餐厅、柑橘园、灯塔书室、风铃铺、萤川灯会、晨风岩谷、天镜盐湖、悬崖果市、潮汐蓝洞、浅潮白沙岛、风筝纸坊、晴风飞行场、清溪水磨坊、拱顶温室、雨后白帆湾、芦苇浅滩、萤灯树谷、陶窑小镇、海上观星台、晨雾面包房、悬崖花车、云桥小站、山湖轮渡、山影照相馆、木偶剧场、云舟水梯、白玉泉阶、湖岸花钟和枞林报时屋各 5 关。总旅程编号只供界面展示，存档以原关卡 ID 为准。','',
    '棋盘从左上向右逐行编号 0–48。目标名称由对应场景的实物模型提供。风铃与根须的括号内为所在格和需要命中的次数。灯标按箭头顺序点亮。开局魔法棋子按类别和格号记录。末列每组数字为种子及该种子的一条见证用步数。','',
    '海岸 02 和 03 在最终规则中交换了教学顺序。草稿步数依原设计包的关名对应。每关的实际布局、任务和起始棋子见[关卡数据](catalog.json)。',''];
  for(const c of chapters){
    const gates=c.requires.map(id=>id==='main:12'?'主线第 12 关':id==='lake'?'风铃湖畔':chapters.find(x=>x.id===id).short).join('和');
    out.push('## '+c.name,'','通过'+gates+'后开启。全区通关可领「'+c.memento+'」。','',
      '| 序 | 关卡 | 名称 | '+(c.id==='coast'?'草稿 → 实装步数':'步数')+' | 目标 | 场地和开局 | 种子 / 用步 |',
      '|---|---|---|---|---|---|---|');
    rows.forEach((s,i)=>{
      if(s.region!==c.id)return;
      const g=s.config;
      const goals=Object.entries(g.goals).filter(([,n])=>n>0).map(([k,n])=>
        (/^type[0-5]$/.test(k)?names[c.id][+k[4]]:c.id==='dawnvale'&&k==='roots'?'松绳结':c.id==='cliffmarket'&&k==='parcels'?'开果筐':c.id==='cliffmarket'&&k==='deliveries'?'送吊篮':c.id==='glasshouse'&&k==='deliveries'?'送水滴':c.id==='glasshouse'&&k==='moss'?'擦水雾':c.id==='bakehouse'&&k==='moss'?'扫面粉':c.id==='bakehouse'&&k==='beacons'?'点炉火':c.id==='bakehouse'&&k==='deliveries'?(g.goals.deliveries===1?'推面包上架':'送早餐'):(c.id==='cloudrail'||c.id==='steamer')&&k==='deliveries'?(g.goals.deliveries===1?'送雏菊':'送旅行箱'):c.id==='darkroom'&&k==='deliveries'?'晾相片':c.id==='flowerclock'&&k==='deliveries'?'送叶信':c.id==='firclock'&&k==='deliveries'?'送配重':c.id==='flowerclock'&&k==='moss'?'拨晨雾':c.id==='firclock'&&k==='moss'?'拂木屑':c.id==='flowerclock'&&k==='beacons'?'唤醒花团':c.id==='firclock'&&k==='beacons'?'推开小窗':['boatlift','springsteps'].includes(c.id)&&k==='deliveries'?(g.goals.deliveries===1?'送花种':'送陶盆'):c.id==='boatlift'&&k==='beacons'?'放闸闩':c.id==='springsteps'&&k==='beacons'?'接泉水':c.id==='boatlift'&&k==='moss'?'擦水痕':c.id==='springsteps'&&k==='moss'?'拨水珠':c.id==='playhouse'&&k==='deliveries'?(g.goals.deliveries===1?'送相片':'升纸帆'):c.id==='darkroom'&&k==='beacons'?'点亮相片':c.id==='playhouse'&&k==='beacons'?'点侧灯':c.id==='darkroom'&&k==='moss'?'拨水珠':c.id==='playhouse'&&k==='moss'?'扫刨花':c.id==='steamer'&&k==='moss'?'拭水滴':c.id==='cloudrail'&&k==='moss'?'扫落叶':c.id==='steamer'&&k==='beacons'?'点岸灯':c.id==='cloudrail'&&k==='beacons'?'抬信号臂':c.id==='flowercart'&&k==='moss'?'拂花粉':c.id==='flowercart'&&k==='beacons'?'让花苞开放':c.id==='flowercart'&&k==='deliveries'?'送花束':c.id==='kilnyard'&&k==='moss'?'拭泥浆':c.id==='kilnyard'&&k==='beacons'?'点窑火':c.id==='kilnyard'&&k==='deliveries'?'送青花碗':c.id==='starcape'&&k==='moss'?'拭露珠':c.id==='starcape'&&k==='beacons'?'点星星':c.id==='starcape'&&k==='deliveries'?(s.ordinal===4?'送镜筒':'送星笺'):c.id==='glowwood'&&k==='deliveries'?'送月光信':c.id==='glowwood'&&k==='moss'?'拭露水':c.id==='glowwood'&&k==='beacons'?'点树灯':c.id==='reedbank'&&k==='deliveries'?'送白羽信':c.id==='reedbank'&&k==='moss'?'擦水珠':c.id==='whitesail'&&k==='deliveries'?'升帆':c.id==='whitesail'&&k==='beacons'?'点浮灯':c.id==='whitesail'&&k==='moss'?'擦积水':c.id==='airfield'&&k==='deliveries'?'送邮袋':c.id==='airfield'&&k==='parcels'?'拆航空邮包':c.id==='airfield'&&k==='moss'?'拨薄雾':c.id==='millrace'&&k==='moss'?'清水草':c.id==='millrace'&&k==='deliveries'?'送叶舟':c.id==='atoll'&&k==='deliveries'?'送小帆船':c.id==='kitehouse'&&k==='deliveries'?'放纸飞机':c.id==='kitehouse'&&k==='parcels'?'拆纸包':c.id==='bluegrotto'&&k==='beacons'?'点星灯':c.id==='bluegrotto'&&k==='deliveries'?'护送灯船':['saltmirror','bluegrotto','atoll'].includes(c.id)&&k==='moss'?'清水洼':s.region==='riverlight'&&k==='deliveries'?'护送灯船':s.region==='riverlight'&&k==='beacons'?'点河灯':s.region==='glassbay'&&k==='moss'?'清露珠':s.region==='library'&&k==='parcels'?'拆画册':s.region==='citrus'&&k==='parcels'?'打开果箱':s.region==='citrus'&&k==='moss'?'清露珠':s.region==='canal'&&k==='deliveries'?'渡船到岸':s.region==='bistro'&&k==='parcels'?'揭餐罩':s.region==='windcourt'&&k==='roots'?'解风印':k==='moss'&&['windcourt','falls'].includes(s.region)?'清水雾':key[k]||k.replace('type','T'))+' × '+n).join('、');
      const setup=[];
      if(g.post?.boxes.length)setup.push((c.id==='cliffmarket'?'果筐 ':c.id==='library'?'画册 ':c.id==='citrus'?'果箱 ':c.id==='bistro'?'餐罩 ':'箱 ')+ g.post.boxes.map(r=>'('+r.index+'×'+r.layers+')').join(''));
      for(const path of g.post?.routes||[g.post?.route])if(path?.length)setup.push((c.id==='cliffmarket'?'缆绳 ':c.id==='glasshouse'?'水槽 ':c.id==='cloudrail'?'装车路线 ':c.id==='steamer'?'登船路线 ':c.id==='darkroom'?'晾片线 ':c.id==='flowerclock'?'投信路线 ':c.id==='firclock'?'链条 ':c.id==='boatlift'?'登船路线 ':c.id==='springsteps'?'小洲水路 ':c.id==='playhouse'?'提线轨 ':c.id==='flowercart'?'缎带 ':c.id==='bakehouse'?'送餐路线 ':c.id==='starcape'?'星轨 ':c.id==='kilnyard'?'装匣路线 ':c.id==='glowwood'?'树根 ':c.id==='reedbank'?'苇绳 ':c.id==='whitesail'?'帆索 ':c.id==='airfield'?'投递路线 ':c.id==='millrace'?'溪流 ':c.id==='atoll'?'浅湾航线 ':c.id==='kitehouse'?'试飞路线 ':c.id==='bluegrotto'?'灯船水路 ':c.id==='riverlight'?'河灯水路 ':c.id==='canal'?'航道 ':'铁轨 ')+path.join('→'));
      if(g.beacons?.length)setup.push((c.id==='bakehouse'?'炉火 ':c.id==='cloudrail'?'信号臂 ':c.id==='steamer'?'岸灯 ':c.id==='darkroom'?'相框 ':c.id==='flowerclock'?'花团 ':c.id==='firclock'?'报时窗 ':c.id==='boatlift'?'门闩 ':c.id==='springsteps'?'泉眼 ':c.id==='playhouse'?'侧灯 ':c.id==='flowercart'?'花苞 ':c.id==='kilnyard'?'窑火 ':c.id==='starcape'?'星 ': '灯 ')+g.beacons.join('→'));
      if(g.moss?.length)setup.push((c.id==='cloudrail'?'落叶 ':c.id==='steamer'?'水珠 ':c.id==='darkroom'?'水珠 ':c.id==='flowerclock'?'晨雾 ':c.id==='firclock'?'木屑 ':c.id==='boatlift'?'水痕 ':c.id==='springsteps'?'水珠 ':c.id==='playhouse'?'刨花 ':c.id==='flowercart'?'花粉 ':c.id==='bakehouse'?'面粉 ':c.id==='kilnyard'?'泥浆 ':c.id==='starcape'?'露珠 ':c.id==='glowwood'?'露水 ':c.id==='reedbank'?'水珠 ':['saltmirror','bluegrotto','atoll'].includes(c.id)?'水洼 ':['citrus','glassbay'].includes(c.id)?'露 ':['falls','paddy','lagoon','windcourt','canal'].includes(c.id)?'雾 ':c.id==='mirrorice'?'霜 ':'苔 ')+g.moss.join(','));
      if(g.roots?.length)setup.push((c.id==='dawnvale'?'绳结 ':g.springWind?'风印 ':'根 ')+g.roots.map(r=>'('+r.index+'×'+r.layers+')').join(''));
      if(s.rules.chimes?.length)setup.push('铃 '+s.rules.chimes.map(r=>'('+r.index+'×'+r.hits+')').join(''));
      if(g.starters?.length)setup.push(g.starters.map(t=>kind[t.special]+t.index).join('、'));
      const w=witnesses[i].witness.map(w=>w.seed+'/'+w.used).join('、');
      out.push('| '+[i+19,s.id,s.name,(c.id==='coast'?draft[s.ordinal-1]+' → ':'')+g.moves,goals,setup.join(' · ')||'空场',w].join(' | ')+' |');
    });
    out.push('');
  }
  return out.join('\n');
};
