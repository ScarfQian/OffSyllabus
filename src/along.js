"use strict";
// 两张值日牌。窗扇的位置、漏风方向跟随日记，读档时不重新抽签。
const windowNames=['讲台边','黑板报旁','水桶上方','最后一排'];
function dutyCheck(x,p=x.picks){
 const loose=x.chapterSeed%4,near=loose^1;
 const look=lifeGift(x,0),friend=x.flags.tug||x.bei>=2;
 const checked=p.filter(i=>i<4);
 if(p.includes(4))checked.push(loose);
 const fixed=checked.includes(loose);
 const hint=look?windowNames[loose]+'的窗帘在动':p.includes(near)?'风是从隔壁那扇灌进来的':loose<2?'前半间的纸动了':'后半间的纸动了';
 return {loose,look,friend,fixed,checked,hint,canAsk:friend||lifeGift(x,1)};
}
station('duty',0,'五年级 · 周五放学',36,'值日生的小红旗',x=>{
 const d=dutyCheck(x);
 return {kind:'windows',body:(x.flags.tug?'小北揪住你的书包带，像一年级那天你揪住他一样。':'小北抱着一摞刚收的作业跑过来。')+'「操场还剩最后一局画片！」红旗底下的作业纸哗啦响。四扇窗，有一扇没扣紧。',
  linger:true,...d,
  on(i,s,z){
   const p=s.picks;
   if(!Number.isInteger(i)||i<0||i>6)return false;
   if(i<5){
    if(p.includes(i)||p.length>=2||d.fixed||i===4&&!d.canAsk)return false;
    p.push(i);return true;
   }
   if(i===6){
    if(d.fixed||p.length<1)return false;
    return chooseLife(z,answer('再跑一趟，检查到底','','farewell','最后一扇窗「咔哒」合上了。操场散了。小满坐在双杠底下，手里的双棒冰早化了一半。「这一半我没动。」',{item:'半根双棒冰',grow:2,study:1,xp:2,flag:{dry:true,ice:true}}));
   }
   if(!p.length)return false;
   const both=p.includes(4),quick=p.length===1;
   if(d.fixed)return chooseLife(z,answer(both?'小北扶着，我来扣':'扣紧插销，冲下楼','','farewell',
    (both?'你俩一人扳一边。前排有人起哄，「还挺有默契！」':'风停了，纸面慢慢落了下来。')+(quick?'还赶得上开局。今天头一张赢来的画片，背面印着16路。':'操场只剩交换画片的小摊。你换到一张16路。'),
    {bei:both?2:1,heart:quick?2:1,craft:1,item:'16路画片',grow:both?1:0,xp:both?1:0,flag:{dry:true,dutyPair:both,swift:quick}}));
   return chooseLife(z,answer('先去拍画片','','farewell','你赢了三张画片。周一，风把雨吹进了没扣紧的窗。小北刚要举手，你先站了起来。整个早读，你俩一页一页把本子摊在窗台上。',{bei:2,heart:-1,grow:3,xp:3,item:'三张卷边的画片',flag:{dry:false,dutyPair:true}}));
  }
 };
});
const lineOf=x=>identityLines[x.profile?.gender||0];
const lineID=x=>x.profile?.gender||0;
const partnerTags=['手写席签','夜归亮灯图','两人轮班表'];
const partnerSkills=[3,0,1];
const ageMeet=[
 ['那一个高出来的座位','科技节登记表上只印了「男主持」「女主持」。你拿着录好的车门声，在两行字外找不着位置。16 路的轮拱上有张高凳，游然往里让了让。','你剪声音，我盯着灯。咱们能不能给这张桌子也起个名？','去要一个独立导播席','你在表格下面添了一行。开幕那天，老师念到「导播」，台下一只手晃个不停。游然要你赶快把他的话筒关掉。','先借班里的音箱，放一回给同桌听','午休只坐了六个人。录音里每响一次门铃，就有人伸手去按课桌那颗钉子。'],
 ['最后亮着灯的那一家','晚间实验开放日的报名单，家里还没签。「你一个女孩子，回家那段路太黑了。」沈茵从书包上解下一只反光鸭，挂在你袖口。','九点四十有延时车。哪几家店还能借电话，咱们明天跟家里人一起去看一趟？','跟沈茵和家人画一张亮灯图','图上有三家店。第三家画歪了，老板娘追到门口补了一笔。「改天再晚也能敲门。」','换到午间组，把晚上留给自己','你慢慢吃完一碗饭。第二天的实验课，沈茵把自己那只小黄鸭也挂到书包上。'],
 ['那根最高的扶杆','早班车一晃，高远疼得额角冒汗。昨天打球扭了脚，今天还要去搬新书。「男生多扛两趟」，黑板上没写能跟谁换。','别说我伤了啊。他们那一排都看着呢。','陪他开口，和别班换一轮值日','高远被换去了广播台。头一回念失物招领，他把自己的护腕认了回来。你也在轮班表上写了一次「今天不行」。','接过他的书，陪他去校医室','上午你跑了两趟楼梯。下午，他捧着两碗冰粉坐在楼梯口，翘着脚等你。']
];
station('seatmate',2,'初二 · 冬天的 16 路',40,'坐同一班车的人',x=>{
 const k=lineID(x),[title,body,quote,yes,note,no,later]=ageMeet[k],pal=lineOf(x)[1],skill=partnerSkills[k];
 const easy=lifeGift(x,skill)||x.flags.dutyPair&&k===2;
 const detail=easy?(lifeGift(x,skill)?knackNames[skill]:'一起担过责任')+' · 不耗心气':'心气 −1';
 return pause(body,[
  answer(yes,detail+' · 留下「'+partnerTags[k]+'」','dinner',note,
   {item:partnerTags[k],grow:skill,xp:skill,heart:easy?0:-1,flag:{lineMeet:true,lineNote:pal+'和你一起留下了「'+partnerTags[k]+'」。'}}),
  answer(no,(k===2?'心气 −1 · 换一段空闲':'心气 +2 · 回家说一声')+' · 练执行','dinner',later,
   {heart:k===2?-1:2,home:k===2?0:1,five:k===2?1:0,grow:2,xp:2,flag:{lineMeet:false,lineNote:'那年冬天，和'+pal+'坐过同一班车。'}})
 ],{title,image:k===1?27:40,speaker:pal,quote});
});
// 一次走访前的机动时间。三条线所得材料不同，也能在第一次相遇时单独成立。
const revisit=[
 ['表上不必填的两栏','游然在给车站做问卷，回收箱里有十几张开头就空着的纸。','把你不需要知道的事划掉。要留一栏「我不想回答」吗？','印一张只问等了多久的表','印了两沓，第二沓删了姓名栏。第一张回信只有三个字，「等我孙」。','匿名回执'],
 ['白天测不出的路','负责人把会议记录推给你。「女同学别跑夜班了。」一个穿反光背心的女孩从窗外指了指你面前的图。','我是沈茵。那扇门九点就关了。你想不想跟我们一起核一遍？','跟沈茵换班，实地走夜路','她把对讲机塞给你，自己举起手电。交件时你把两个人的名字都写在了图角。','夜班实测图'],
 ['临时换班的人','高远把周末值班表发到群里。「他是男生，多排两晚吧。」你的名字又被填进空白的两格。','能不能给我回个电话？这次我也不想一个人顶。','把班拆开，约好谁来替谁','高远把原来的表翻过来，在背面画了十二个小格。你说周三想回家。他在那一格画了个圈。','换班存根']
];
station('oldSeat',5,'第一次实习 · 周末',48,'认出同车的人',x=>{
 const k=lineID(x),[title,body,quote,yes,note,object]=revisit[k],pal=lineOf(x)[1],skill=partnerSkills[k];
 const knew=x.flags.lineMeet!=null,early=x.flags.lineMeet;
 const fee=early||lifeGift(x,skill)?0:1;
 const say=early?'你从书里抽出「'+partnerTags[k]+'」。':knew?'你先喊出了那个名字。':'第一次见面，你在胸牌上读到「'+pal+'」。';
 return pause(body+say,[
  answer(yes,(fee?'心气 −1':early?'沿用旧约':knackNames[skill]+'拿手')+' · '+['可多走访一处','保留一张现场速写','返工还能赶上推荐'][k],'field',note,
   {grow:skill,heart:-fee,craft:k===1?1:0,xp:skill,item:object,flag:{lineHelp:true,lineNote:pal+'留了「'+object+'」。'}}),
  answer(['去做版面校对','留下做纪要，核对每个名字','接下有补贴的两个班'][k],'补贴 ¥32 · 履历 +1 · 练执行','field',
   ['校完最后一个字，游然发来一张空白问卷。顶上多了一行「以下各栏自愿填写」。','你把一份漏掉实习生名字的名单退回去重打了。沈茵拍了张照片给你。「这次对了。」','第二个夜班结束，你和高远在车库旁吃了热乎乎的馄饨。这一班两个人都签了字。'][k],
   {cash:32,grow:2,work:1,flag:{lineHelp:false,lineNote:pal+'记得你们一起下过班。'}})
 ],{title,image:[48,27,49][k],speaker:pal,quote:k===1&&knew?quote.replace('我是沈茵。',early?'上次图里的那家店搬走了。':'你还留着那只反光鸭吗？'):quote});
});
function routeVisit(x,dest){
 if(!x.flags.lineWork&&(dest==='firstTeam'||dest==='teamJob'||dest==='service'||dest==='rankPlan'&&x.flags.secondStart)){
  return 'lateSeat';
 }
 if(dest==='sendoff'&&x.at==='recording')return 'inscribe';
 if(dest==='dinner'&&x.at==='club')return 'seatmate';
 if(dest==='field'&&x.flags.lineHelp==null&&x.at!=='detour')return 'oldSeat';
 return dest;
}

// 幼年结识、大学重逢、岗位选择各走一步。章节直达只写这次相遇，不倒填往事。
const lateLine=[
 ['一把没有号的椅子','游然把站亭草图压在保温杯底。两排连椅面对面，领了号才能坐。有人在外头站了好久，扭头走了。','我留一把单椅，能不能也留一张不用填姓名的意见纸？','试行空白席签','你把一把椅子搬到窗边。第一张纸上写着「想坐五分钟等车，没打算办什么事」。','单人席签'],
 ['那块反光布','沈茵的夜间核验报告又寄回来了。出勤人一栏写着「协助」，现场图下面只印了一个主管的名字。','今晚可以陪我核一次原稿吗？我不想把名字填到没去过的地方，也不想在去过的地方消失。','把每次出勤和署名对上','最后一页，沈茵的名字放在路灯图下面。她走前把蓝黑笔还你，袖口的反光条在门上一闪。','核过的分工页'],
 ['工位底下的行军床','这周两份临时排班都把你填在周末。「男同志多盯几个晚上。」高远在电话里笑了一声，接着好久没说话。','我妈问我在这儿睡得好不好。我说床挺好，没说床在办公室。','在排班表写上两次交接','你俩把换班的要求也写进表格。晚上七点，高远发来的照片里是一盘快凉掉的土豆丝。「回家炒的。」','周三轮换单']
];
// 一张旧纸能换来一次主动安排的机会。它要占掉这次联合值班，不能同时领加班费。
const dayActions={
 breakfast:['同学录里的慢早餐','把明早的第一小时空出来','你等油条真的泡软了，才跟家里说了件已经想好久的事。出门的时候，明天最难的那一行已经在餐巾纸上列清了。','写满字的餐巾纸',2,'后来每个月总有一个早晨，家里把豆浆分成两杯，慢慢喝。'],
 window:['同学录上那间带窗的办公室','在窗边腾出一张桌子','你拿个饼干盒把桌腿垫平。有人敲门，你第一次敢说，进来吧，这张桌子今天归我们用。','窗边的桌签',0,'当年画的小办公室大了许多。窗台上那只饼干盒，里面又有饼干了。'],
 promise:['小学写给未来的信','照信上的画，借一张靠窗的桌子','窗外没有信里那棵树，有只小麻雀。你把那扇窗重新画了一遍。这一次，窗边添了能坐两个人的长凳。','两人长凳的草图',0,'过了好几年，窗边那条长凳漆都磨掉了。坐过的人里，有几个又回来坐了一回。'],
 reply:['高三寄给自己的第二封信','按信里的想法，找个搭档读给他听','你读到「我还没想好」就停了。对方用笔敲了敲桌子，「我到现在也没想好。有一件小事我能跟你一起做。」','信纸上的两个杯印',1,'第二封信寄回来的时候，末尾画了两个歪歪扭扭、套在一起的圆。']
};
function dayRequest(x,dest){
 const s=x.flags;
 const key=s.futureDay||(s.anotherLetter?'reply':knows(x,'给未来的信')?'promise':'');
 if(!key||!dayActions[key]||!['teamJob','firstTeam','service'].includes(dest))return [];
 const [from,title,note,item,target]=dayActions[key];
 const reduction={firstTeam:['撤回练习','主持组会','项目报告'],teamJob:worksTransit(x)?['实测电梯换乘线','站间轮岗','行车组织']:['整理异常本','申请轮岗','等级考'],service:['取件快线','改两联单','赶晚饭']}[dest][target];
 return [answer(title,from+' · '+reduction+(dest==='service'?'少 1 格':'少 1 步'),dest,'你跟'+lineOf(x)[1]+'说今晚不留了，商量好明早再见。'+note,
  {item,grow:target,flag:{lineWork:-3,keptDay:key,lineNote:'你翻到了'+from+'。'}})];
}
// 先修、前任经验与这张旧纸分开记。只改变入职第一张任务单，不改变完成条件。
function useDay(x,z){
 const key=x.flags.keptDay;
 if(!dayActions[key]||!['teamJob','firstTeam','service'].includes(z.id))return;
 const [,,,thing,j]=dayActions[key],prefix='「'+thing+'」';
 if(z.id==='service'){
  const row=z.items[[0,2,3][j]];
  row.cost--;row.detail=prefix+'省一格 · '+row.detail;
 }else{
  const row=z.targets[j];
  row.need--;row.hint=prefix+'省一步 · '+row.hint;
 }
}
function adultLine(x){
 const k=lineID(x),[title,body,quote,action,note,thing]=lateLine[k],pal=lineOf(x)[1],s=x.flags;
 const linked=s.lineHelp||s.lineMeet,old=s.lineHelp===false||s.lineHelp===true;
 const stationSkill=s.stopWorked&&s.stopDuty===partnerSkills[k];
 const extra=linked||stationSkill||lifeGift(x,partnerSkills[k]);
 const label=k===0?'申报职称时改教案少一格':k===1?'带组雨夜能翻现场图':'带组排班能免费陪练一次';
 const dest=s.lineDest;
 return pause((old?'你在群里看见了实习那周的合照。':'第一次认识'+pal+'，是在单位安排的联合值班。')+body,[
  answer(action,(extra?(stationSkill?stopCrews[s.stopDuty][2]:'旧经验')+' · 不耗心气':'心气 −1')+' · '+(x.position==='teach'?label:dest==='service'?'轮值多一格':'获得搭档的便签'),dest,note,
   {heart:extra?0:-1,grow:partnerSkills[k],xp:partnerSkills[k],item:thing,flag:{lineWork:k+1,lineNote:pal+'和你收好一份「'+thing+'」。'}}),
  answer(['留班清点设备，拿加班费','先寄出单据，约好见面再核','这次接下夜班，申请补贴'][k],'补贴 ¥42 · 心气 −1 · 留下另一次邀约',dest,
   ['游然抬手给你看带回来的折凳。那天没有意见纸，他跟那个人在雨棚下坐了一会儿。','周末，沈茵自己发了勘误信。你收到一张改过的分工表，翻到末尾，两处空格还在。','高远发来一张给你留了字的便签。「明早我来换你。你可别忘了跟家里实话实说。」'][k],
   {cash:42,heart:-1,work:1,grow:2,flag:{lineWork:-1,lineNote:pal+'在换班簿上给你留过话。'}}),
  answer('今天按时走，约好明早再碰头','心气 +2 · 给家里回电话',dest,
   ['游然在电话里问你，「一个人坐，能不能也有靠背？」','沈茵按自己的办法找了原稿。天亮以前，收件箱里有一张标着日期的现场图。','高远下班后站在小区门口给你打电话。你听见锅盖噗的一声被顶开。'][k],
   {home:1,heart:2,grow:1,flag:{lineWork:-2,lineNote:'你和'+pal+'约好，明天再想办法。'}}),
  ...dayRequest(x,dest)
 ],{title,part:x.position==='teach'?9:10,chapter:x.position==='teach'?'学院值班':'联合值班',speaker:pal,quote:'「'+(g?.name||'同学')+'，'+quote+'」'});
}
station('lateSeat',9,'联合值班 · 周三',55,'这一班留给谁',adultLine);
function routeMessages(x){
 const k=lineID(x),s=x.flags,pal=lineOf(x)[1],who=[];
 if(s.lineWork>0)who.push([
  '游然寄来一张没有编号的椅子照片，背后写着「第一位坐了十二分钟，第二位睡了一个钟头」。',
  '沈茵寄来的年历里，九点四十的灯一盏盏亮着。每一页都印着当晚出勤人的名字。',
  '高远家里添了张饭桌。你打来电话，听到有人在旁边说「酱油瓶别摆棋盘上」。'
 ][k]);
 else if(s.keptDay)who.push(dayActions[s.keptDay][5]);
 else if(s.calledBack)who.push(['游然的单椅旁边多了一把椅子。两人可以并排坐着，各等各的车。','后来，沈茵把现场图印成了明信片，背面一栏一栏，写着参与核验的人。','高远把行军床收回了家。夏天搬到阳台上，谁有空谁就去躺躺。'][k]);
 else if(s.lineWork)who.push(s.lineWork===-1?['你还留着游然给你的折凳照片。车站那排椅子依然得领号才能坐。','你和沈茵把那页改过的表留了下来。最后两栏没有再补。','高远换过那一班。你回家睡了一觉，他的行军床还在办公室。'][k]:pal+'家离车站只有两站。偶尔你们约在正中间吃早饭。');
 else if(s.lineNote)who.push(s.lineNote);
 if(s.dry===false)who.push('小北还记得你俩一起晒作业本的早读。他说最难晾干的是那本田字格。');
 else if(s.ice)who.push('小满传来一张双棒冰的照片。你把手机倒过来，看见小时候分给你的那一半。');
 return who;
}
