"use strict";
// 两班车的时刻用 16 时后的分钟数表示。预排不动存档，交班时才把两个站的结果带到技能展。
const transitClass=x=>x.specialty==='交通运营'||!!x.flags.joint;
function transitPlan(x){
 const near=lifeGift(x,0),call=lifeGift(x,2);
 const timetable=p=>{
  const depart=p.includes(0)?44:p.includes(1)?46:0;
  const push=p.includes(2)?44:46,last=p.includes(3)?49:48;
  const here=depart>=push,there=depart+3<=last;
  return {depart,push,last,here,there,bonus:p.includes(4)};
 };
 const tip=p=>{
  const {depart,push,last,here,there}=timetable(p);
  if(!depart)return '先点一个发车时间。再点同一项可以撤销。';
  return '推车 16:'+push+(here?' 能上车':'，差 '+(push-depart)+' 分钟')+'。下站 16:'+(depart+3)+(there?' 能换乘':'，迟 '+(depart+3-last)+' 分钟')+'。';
 };
 const items=[
  planItem('16:44 发车','准点，夜班车还没走',1,'时刻'),
  planItem('16:46 发车','等推车过来再开',1,'时刻'),
  planItem('去站台接人','推车少走 2 分钟'+(near?' · 观察 5，认出近路，省 1 格':''),near?1:2,'值班'),
  planItem('联系夜班调度','让夜班车等 1 分钟'+(call?' · 执行 5，联络省 1 格':''),call?1:2,'值班'),
  planItem('兼做客流统计','补贴 20 元 · 不改变时刻')
 ];
 const block=(p,i)=>i>=2&&!p.some(j=>j<2)&&sum([...p,i].map(j=>items[j].cost))===3?'留 1 格给发车时间':'';
 return timePlan('推车的阿姨 16:40 下车，走到你这班得用 6 分钟。车开 3 分钟才到下一站，夜班车 16:48 开。正好赶上也算。选一个发车时间，再派人去帮忙。',3,items,p=>{
  const shift=timetable(p),ok=shift.here&&shift.there;
  const story=ok?'阿姨推着车下去时，夜班车的灯正好亮起来。站台上的人挥了两下手。':
   shift.here?'推车上来了。夜班车的尾灯从桥底下消失了。技能展得补一张下站时刻表。':
   '车准点走了。后视镜里，推车刚从长廊拐出来。技能展得补画这段路。';
  return answer('16:'+shift.depart+' 发车 · '+(ok?'两站都接上':'留了一段要补的路'),'','tradeTest',tip(p)+story,
   {set:{shift},flag:{recheck:ok},item:ok?'两站换乘表':'待改的换乘表',craft:ok?2:1,cash:shift.bonus?20:0,
    grow:ok?(p.includes(2)?0:2):null,xp:p.includes(3)?1:3});
 },{image:41,title:'推车能不能赶上末班车',block,check:p=>p.some(i=>i<2)?'':'还要选一个发车时间',unit:'格',button:'按这张表发车',tip,linger:true});
}
function motorPractice(x){
 const look=lifeGift(x,0),quick=lifeGift(x,2);
 const talent=lifeGift(x,1)?{k:1,gift:'口述交班'}:lifeGift(x,3)?{k:3,gift:'台号图解'}:null;
 return suitBoard('模拟台 B5 亮着绿灯，余温栏写了 8 格。旁边一张旧表却是 6 格。先查表头，再调出同一台的记录，或留时间争取竞速奖。收工后决定怎么报告。',3,[
  errand('查旧表的台号',look?1:2,look?'观察 5 · 认出褪色的字':'先确认是否同一台',{}),
  errand('调出 B5 的旧记录',3,'查到昨天的读数',{},{},x.flags.gap?'':'qi'),
  errand('登记竞速成绩',quick?1:2,quick?'执行 5 · 整理只需 1 步':'登记后按时交卡才有 20 元',{})
 ],([header,record,race])=>answer('核对台架记录','','check','',
  {set:{shift:{header,record,race}},grow:header&&record?0:race?2:null}),
 {title:'同一台机器吗',gift:talent||rideGift(x)||moodGift(x)});
}
function motorReport(x){
 // 旧版已到考核的存档没有抽过核对用的牌，沿用当时的两项承诺和费用。
 const a=x.shift,complete=!a||a.header&&a.record,prize=!a||a.race;
 const known=a?(a.header?'6 格那页写着 A3。':'旧表的台号还没看清。')+(a.record?'B5 昨天是 7 格，今天是 8 格。':'还没调到 B5 昨天的读数。'):
  '模拟屏全绿，余温记录却和昨天差了一格。';
 return pause(known+'离交卡还有 18 秒。'+(a?.race?'竞速成绩登记好了，按时交卡能领 20 元。':''),[
  answer('停表，申请复核','超时 · 实作 +2 · 技能展复核需 '+(complete?2:3)+' 步','tradeTest',
   complete?'钟师傅核实异常，在纸质单背面签了个「准」。「下回也得这么问。」':'钟师傅补齐了台号和读数。你把没查到的那一栏圈起来，留到技能展再练。',{craft:2,item:'停表复查记录单',flag:{stopped:true},xp:0}),
  answer('先交卡，课后去报告','功课 +2'+(prize?' · 竞速奖 20 元':'')+' · 技能展复核需 4 步','tradeTest',
   '屏幕保留了 07:42。放学后，师傅在核对那行记录。「怎么没在台上喊我？」',{study:2,cash:prize?20:0,flag:{fast:true},xp:2}),
  ...(a?[answer('附两张表，请值班员复核','按时交接 · 履历 +1 · 放弃竞速奖 · 技能展复核需 2 步','tradeTest',
   '值班员把两张表并排钉在一起，先登记了台号。你第一次在交班本里看见自己的名字。',{work:1,item:'两张带台号的记录',flag:{recheck:true},xp:1},complete?'':'需要查清台号和 B5 的旧记录')]:[])
 ],{title:'计时停在 07:42',speaker:'钟师傅',quote:'「先说看到了什么，再说还没查到什么。」'});
}
function shiftChallenge(x){
 if(transitClass(x))return transitPlan(x);
 return x.shift?.enter?motorPractice(x):motorReport(x);
}
function tradeBoard(x){
 const bus=transitClass(x),s=x.flags,a=x.shift;
 const caught=a?.here&&a.there;
 const busTask=caught?'复核两站的时刻':!a?'试排末班车':a.here?'补夜班时刻表':'补推车换乘图';
 // 旧运营班也做过停表考核。保留已经挣到的两步复核和手牌。
 const missing=s.stopped&&a&&!(a.header&&a.record);
 const cost=missing?3:s.stopped||s.recheck||caught?2:4;
 const gift=caught?{k:3,gift:'两站换乘表'}:s.stopped?{k:0,gift:'停表复查'}:s.recheck?{k:1,gift:'交班记录'}:null;
 const prompt=bus?(caught?'两站都赶上了，老师想把换乘表贴到站台。':a?'带上上次的表，补上没赶上的那一段。':'用排班表演示一趟末班车。'):
  (s.stopped?'上回停了表，拿出记录接着查。':s.recheck?'两张表交给了值班员，现在轮到你复核。':'上回先交了卡，这次得从核对台号做起。');
 return suitBoard(prompt+' 还可以选转段课，或和搭档做一份申请数字媒体的作品。',3,[
  errand(bus?busTask:'异常复核',cost,'实作 +2 · 履历 +1',{craft:2,work:1,flag:{recheck:true},item:bus?'站台交接图':'复核登记册'}),
  errand('转段课',3,'功课 +3 · 升高职免补考',{study:3,flag:{passed:true}}),
  errand('搭档展示',2,'履历 +1 · 可申请数字媒体',{work:1,qi:2,flag:{team:true}},{},s.gap?'':'qi')
 ],d=>answer('收好工位卡','','tradePass',d[0]?(bus?'新表贴上站牌。第一张拍下它的照片里，还留着推车的一角。':'钟师傅在推荐信上写了一行字，又嫌太短，重新拿了张纸。'):
  (bus?'换乘表卷起来，留待下一班接手。':'师傅把那份记录放进文件夹。「先收好，日后回来补。」')),
 {image:bus?41:49,title:bus?'把换乘表贴到站台':'师傅把杯子放在了计时器上',gift:gift||rideGift(x)||moodGift(x)});
}
