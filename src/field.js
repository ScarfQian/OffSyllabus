"use strict";
// 每组前两个来源合在一起，才能解释专业实践里遗漏的环节。后二者只能复述单侧信息。
const fieldNotes=[
 [
  ['门诊系统','表单测试','从点开到填完，平均用时从 9 分钟降到了 4 分钟。没有记录扫码前的时长。'],
  ['长椅旁','药房志愿者','六点一到，有人朝下班的女儿招手。「囡囡，你来替我看一眼，字太小了。」'],
  ['大厅出口','网络值班单','上午网络中断 20 秒，下午全程正常。'],
  ['三楼药库','盘点记录','今天的药按时送进药房，没少一箱。']
 ],[
  ['后台','翻页日志','在第一页连点四次「上次就诊」。没人点进新增的第二页。'],
  ['导诊台','试用记录','一位来过三次的爷爷指着纸条。「这儿原来有个复诊确认，我记得在这儿。」'],
  ['机房','负载报告','服务器响应快了半秒。'],
  ['一楼','导诊台排班','前后两天都来了四个人，一人负责两台机器。']
 ],[
  ['音轨','剪辑点','两句「再见」之间，删了 5 秒，波形上有两次很轻的吸气。'],
  ['采访手记','结束前','两个人伸手想握。一个刚要开口，看见对方想说话，又把话咽了回去。'],
  ['校对室','标点校样','两版的引号和人名都没有改过。'],
  ['印务科','清样规格','新版压缩了两毫米页边距，纸张没换。']
 ],[
  ['问卷底稿','通勤目的','只有「进货」和「回家」两个勾选框，单选。'],
  ['路边小车','车把上的纸条','「过老桥带菜给 302，拐进巷子再送一把葱。」'],
  ['城建处','测距复核','抄近路可省五分钟，巷口平坦。'],
  ['气象站','早市天气','连续两天晴，摊位没有避雨。']
 ],[
  ['街口摄像头','正门','21:00 卷帘门落地，门口的人都走光了。镜头拍不到侧墙。'],
  ['夜班车站','下班的焊工','「我坐九点零三那班车。下车敲后头小窗，还能买到热的。」'],
  ['日报社','印前记录','上周六加印，纸张和页码没有动。'],
  ['街道群','路灯维修','路灯九点亮，第二天清晨五点才灭。']
 ],[
  ['路口','信号灯记录','凌晨 4:50 开始，重型车在新停车线前等放行。'],
  ['二楼窗台','定时录音','每天 4:50 到 4:55，玻璃上搁的小勺被震得跳动。'],
  ['小区门口','午间车流','12 点到 13 点，小客车比上月少了一半。'],
  ['物业','检修记录','两部电梯白天轮流检修。']
 ],[
  ['板书照片','第二步','第一行直接变成第三行，中间乘了一个数，黑板上没有来由。'],
  ['后排桌角','一张便签','「大家都点头了。我还在找那个数是怎么算出来的。」'],
  ['前排','听课记录','教师准点下课，投影一直清楚。'],
  ['值日栏','板擦','下课后板擦不见了，午后在窗台找到。']
 ],[
  ['摊位线','收摊轨迹','7:28 起，伞和小推车陆续横过巷口，约六分钟。'],
  ['路口东侧','学校接送表','7:30 校门开放，一批车从同一个巷口转弯。'],
  ['测绘处','静态路网','路面宽度和图纸误差不足两厘米。'],
  ['车棚','月度台账','新增六个自行车位，一直有人使用。']
 ],[
  ['窗口后侧','取号机','原号办到补件时就作废，回来需重新取号。'],
  ['另一栋楼','复印店小票','09:10 和 09:42 两张小票背后抄着同一个申请号。'],
  ['咨询台','流程海报','柜员操作从 12 分钟降至 7 分钟。'],
  ['门卫室','开门时间','一直是八点开门。']
 ],[
  ['和平路站','放学路线图','两条线止于站牌。没有画最后那一段回家的路。'],
  ['站牌背后','粉笔格','三个孩子玩了两盘跳房子，大人下班到了，才骑车带他们走。'],
  ['公交处','车辆保养','16 路上周换了前灯，准点开走。'],
  ['气象站','日落时间','今天的日落比昨天晚了一分钟。']
 ],[
  ['夹页','修表回执','周五晚，把总站钟楼往前拨了 5 分钟。落款是钟表铺的张师傅。'],
  ['司机班','发车记事','周五以前按钟楼抄，后来改按校准过的手表抄。'],
  ['报社','再版说明','两篇报道都在头版，再版时只改了字号。'],
  ['站台','乘车规定','首班车不再凭月票优先上车。']
 ],[
  ['站务室','排班底稿','按走楼梯穿过通道实测，2 分 40 秒。'],
  ['站台尽头','电梯口','推车要绕过两道栏杆去乘电梯。到达对面已经过了 4 分钟。'],
  ['车内','检票记录','当天两班车均按时发车。'],
  ['月台','广播测试','喇叭音量和上周一样。']
 ],[
  ['剪辑台','最后一帧','最后 18 个字只停留了 1.2 秒。'],
  ['放映室','遥控器','爷爷按暂停，把最后一句轻声念完，没调过音量。'],
  ['导出页','清晰度','拷贝没有降分辨率。'],
  ['制片组','片长','两版总长都是十七秒。']
 ],[
  ['交班本','纸质存根','上一版「交出」和「接收」各有一格，新电子单只保留了「交出」。'],
  ['更衣室','夜班同事','「我人都来了，等了半小时，没人知道我该在哪儿签。」'],
  ['工位旁','无线网络','电子单上传只用了半秒。'],
  ['门卫处','打卡记录','今天无人迟到。']
 ]
];
function fieldScene(x){
 const id=x.major<0?13:x.major;
 const [title,body]=assignment(x),kit=x.flags.treat;
 const equipment=[kit===0?'相机':kit===3?'录音笔':'',x.flags.pack?'旧书包':''].filter(Boolean);
 const offer=x.flags.lineHelp?lineID(x):-1;
 if(offer===0&&equipment.length<2)equipment.push('游然的匿名回执');
 const tool=equipment.join('、'),due=offer===2?3:2;
 // 提示只指向能带回去复核的材料。保留翻过的页，即使它最后没被圈入初稿。
 const methods=[kit===0?'拍图':offer===1?'沈茵的速写':lifeGift(x,0)?'手绘':'',kit===3?'录制复述':lifeGift(x,1)?'口述':''];
 const records=fieldNotes[id].map(([place,label,note],i)=>[place,label+(methods[i]?' · '+methods[i]:''),note]);
 // 只用入场时的种子排列，刷新、重读和查看旧书包不会重抽。
 const order=[0,1,2,3];let seed=x.chapterSeed;
 for(let i=3;i>0;i--){
  seed=(Math.imul(1664525,seed)+1013904223)>>>0;
  const j=seed%(i+1);[order[j],order[i]]=[order[i],order[j]];
 }
 const bonus=equipment.length,budget=2+bonus+Number(x.extra);
 return {kind:'field',title,body:body+(methods.some(Boolean)?' 标了「'+methods.filter(Boolean).join('」「')+'」的地点，走过就能在交稿后远程复核。':''),tool,bonus,budget,due,order,linger:true,records,
  image:x.flags.direct?49:[4,42,45,27,28,25,36,27,48,6,1,41,51,49][id],
  on(i,s,z){
   const seen=s.picks,pair=s.circled;
   if(i===4){
    if(!s.five||s.extra||budget>=4||seen.length!==budget)return false;
    s.extra=true;return true;
   }
   if(i===5){
    if(pair.length!==2||pair[0]===pair[1]||!pair.every(n=>seen.includes(n)))return false;
    const found=pair.every(n=>order[n]<2);
    const named=pair.map(n=>fieldNotes[id][order[n]][1]).join(' × ');
    const early=seen.length<=due;
    return chooseLife(z,answer(named,'','fix',
     (found?'两张纸叠在一起，一件原先被省略的事露了出来。'+assignment(s)[3]:'两份记录都是真的，可中间还是断了一截。交稿后，带你的人在空白处画了一个问号。')+
     (early?' 赶在收件前交了初稿。实习点留了一个内推面谈名额，限这届毕业用。':' 为了查清这件事，你错过了第一轮内推。'),
     [{flag:{draft:true,trace:found,ontime:early,
       fieldRecords:pair.map(n=>fieldNotes[id][order[n]][1]),fieldDesk:!!methods[0]&&seen.includes(order.indexOf(0)),fieldCall:!!methods[1]&&seen.includes(order.indexOf(1))},
       work:early?1:0,paper:found?1:0,craft:early?0:1,
       grow:found?0:3,xp:found?0:3,item:found?'夹在一起的两张底稿':'画着问号的初稿'},
      seen.length>2+bonus?{five:-1,spend:'多走访一处'}:{}]));
   }
   if(!order.includes(i))return false;
   if(!seen.includes(i)){
    if(seen.length>=budget)return false;
    seen.push(i);
    if(pair.length<2)pair.push(i);
   }else if(pair.includes(i))pair.splice(pair.indexOf(i),1);
   else if(pair.length<2)pair.push(i);
   else {pair.shift();pair.push(i);}
   return true;
  }};
}
station('field',5,'第一次独立交差',43,'交上去的那一版',fieldScene);
