"use strict";
// 学位、作品和同伴许可分别记录。不把旧磁带或撤回材料计入证据。
station('mentor',6,'硕一 · 双选周',50,'导师说「随时来」',x=>dialogueBeat('学生手册写着每两周一次讨论。师兄告诉你，最近老师在外地，纸条也可以夹在门缝里。资助只够支撑一条线，怎么安排？',[
 answer('进小组，固定周三交样稿','研究 +1 · 有反馈，时间更紧','fieldPlan','第一张批注只有一行。「你量的是哪一段？」',{paper:1,flag:{teamLab:true},min:1,heart:-1}),
 answer('跟实践导师去社区','实作 +1 · 有新的走访渠道','fieldPlan','她让你把「不方便回答」也印在第一张表上。',{craft:1,flag:{access:true},cash:20}),
 answer('申请助教，自己约反馈','挣 48 元 · 每周多两节课','fieldPlan','第一次站在讲台前，你才发现站在正中间会挡住题干。',{work:1,cash:48,flag:{assistant:true},xp:1})
],{speaker:'开题方向',quote:assignment(x)[4]}));
station('fieldPlan',6,'硕一 · 开题之前',43,'哪些材料能带进论文',x=>{
 const extra=!!(x.flags.field||x.flags.access);
 const voice=knows(x,'蝉鸣旧磁带')?'小时候的磁带':knows(x,'16路旧站名卡套')?'卡套里的旧录音':'四年级那页站牌草图';
 return timePlan('导师要看一份小样。用手边的时间搭一条能回答问题的证据链。先核清权限，再决定记录什么。你可以只研究流程本身。',extra?5:4,[
  planItem('核对'+lens(x)[0],'使用公开材料 · 研究 +1'),
  planItem('约新的参与者，重取同意',x.flags.access?'实践导师牵线，省一格':'说明用途，允许拒绝和撤回',x.flags.access?1:2),
  planItem('记录'+lens(x)[1],'必须征得当次同意 · 不记身份信息'),
  planItem('把量表给同门试填','找歧义，省一次返工'),
  planItem(voice,'只用来想问题，不计入本次数据',0,'','仅作线索')
 ],p=>{
  const consent=p.includes(1),water=consent&&p.includes(2),base=p.includes(0);
  return answer('锁定小样','','meeting',water?'第一位受访者说不想录音。你合上录音笔，征得同意才记了这句话。'+lens(x)[2]:'题目缩小了。你在方法页的末尾补了一行，说明没能看到的那一段。',{
   paper:Number(base)+Number(water),item:water?'新一轮记录 · '+lens(x)[1]:'资料对照表',flag:{base,consent,water,pilot:p.includes(3)}});
 },{button:'送去开题',check:p=>p.includes(2)&&!p.includes(1)?'记录之前，要有这一次的同意。':!p.includes(0)&&!p.includes(2)?'至少需要一种可用的记录。':'',tip:p=>p.includes(1)&&p.includes(2)?'只描述本轮参与者，不能外推所有人。':extra?'实践经验让你多腾出一格。':'没有新访谈，也能做范围更小的研究。'});
});
station('meeting',6,'硕二 · 组会前夜',42,'梁敏把屏幕转了回去',x=>pause('梁敏连续三周没跑出想要的结果。有了她那张表，你的改进一眼就能看懂。她评奖的材料明早才交。',[
 answer('撤下整页，明天自己讲','少一页对照 · 留下合作的可能','defence','散会后，梁敏把一杯豆浆放到你键盘旁。「过阵子，我跟你重做一组公开对照。要甜的还是不甜的？」',{heart:-1,min:3,flag:{liang:'yes'},item:'热豆浆'}),
 answer('用自己的小样重画','花 5 分钟 · 同门只帮你检查','defence','她拿红笔在你写的「全部」下面划了两道线。你把那两个字擦掉了。',{five:-1,spend:'用自己的小样重画',min:2,paper:1,flag:{liang:'yes'},xp:0},x.five?'':'没有存下的五分钟'),
 answer('坚持展示那一页','她已经拒绝 · 会失去合作','defence','梁敏在第三排合上电脑。会后你撤下文件，补做了说明。那页没有进入研究，后来她只回公事邮件。',{heart:-2,min:-10,flag:{liang:'no'}})
],{speaker:'梁敏',quote:'「组里就三个人做这个。你把名字遮住，大家也知道是我。」'}));
station('defence',6,'硕三 · 离组前',50,'只带走自己能带走的',x=>suitBoard(
 (x.flags.liang==='yes'?'梁敏说到做到。她发来一套另外做的、可以共享的基准。':'你独自重做了对照。')+' 组里的原始记录留在原组。毕业前，想把哪些东西做扎实？',x.flags.pilot?4:3,[
  errand('方法说明',3,'研究 +2 · 博士申请材料',{paper:2,flag:{manual:true},item:'可复用的方法卡'}),
  errand('和下一届交接',2,'实作 +1 · 带人经验',{craft:1,flag:{transfer:true},xp:1},{},x.flags.liang==='yes'?'min':''),
  errand('同步投简历',2,'履历 +2 · 留住春招',{work:2,flag:{resume:true}})
 ],d=>answer('交完离组清单','','phdFork',d[0]?'新同学第一次按说明跑通了。群里发来一张比了个耶的照片。':'老师把论文归档。「下个问题，等你想好了再来。」',{flag:{degree:'硕士'}}),
 {gift:x.flags.liang==='yes'?{k:1,gift:'梁敏的新对照'}:x.flags.list?{k:0,gift:'移交清单'}:moodGift(x)}));
station('phdFork',6,'硕士毕业 · 夏天',38,'又一张到期的学生证',x=>{
 const s=x.flags;
 const training=s.manual&&s.transfer;
 const body=(training?'临走只能再借半天教室。新同学拿着你写的说明，问能不能把从头做一遍的过程录给下一届。你们把带姓名的页全抽走了。':'组里的原始记录和许可都留在组里。')+' 博士要花几年时间。你也可以去招聘会。';
 const list=[
  answer('申请博士，接着追问',training?'写公开样例 · 同题返修可接两次，来电与带教撞期':'带上方法说明 · 同题可接两次，来电与带教撞期','question',
   '你把例子从头重做，留在最后一行的，只有说明书页码。开学第一天，老师给了一把钥匙，一本空白记录簿。',
   {flag:{doctoral:true,folio:'steps'},item:'只用公开材料的样例',grow:0},s.manual?'':'还没整理完方法，能走下方补修')
 ];
 if(training)list.push(answer('申请博士，留半天给下一届','试录一节课 · 返修时教过撤回，初任备课更省时','question',
  '第一遍全是风扇声。第二遍，你故意填错一格，新同学伸手按停。「就从这儿重讲一遍。」你们把两遍都留了下来。',
  {flag:{doctoral:true,folio:'lesson'},item:'按停过的示范课',grow:1}));
 if(!s.manual)list.push(answer('先做半年科研助理再申请','补方法 · 半年后入学','question','整理旧方法时，你第一次知道自己的笔记有多难懂。',{work:1,paper:1,heart:-1,flag:{manual:true,doctoral:true,bridgeRA:true},item:'补写的方法卡'}));
 list.push(answer('硕士毕业，去招聘会',s.resume?'赶上社区研究站春招 · 面谈时要演示交接':'走向行业或一线服务','applyJob','工位收拾干净了。抽屉里还剩一把舍不得扔的订书机。',{work:1}));
 return dialogueBeat(body,list);
});
station('question',7,'博士 · 第一学年',42,'摘要里那句漂亮话',x=>dialogueBeat('你研究的是「'+assignment(x)[4]+'」。'+lens(x)[3]+' 你想起四年级那张卷子。',[
 answer('继续做本专业的追踪','使用既有方法 · 少一次磨合','seasons','你在研究日志上开了两栏，左边记'+lens(x)[0]+'，右边记'+lens(x)[1]+'。',{paper:1,flag:{topic:assignment(x)[4]}}),
 answer('换题，回河岸重看上学路','换对象 · 从新的权限和样本开始','seasons','旧图上那家报刊亭已经不在了。你给学校写了一封新的申请。',{heart:x.flags.list?0:-2,flag:{water:false,consent:false,base:false,changed:true,topic:'放学路程与回家时间'}})
]));
station('seasons',7,'博士 · 等回信的一季',42,'有一封邮件没来',x=>timePlan(
 (x.flags.liang==='yes'?'梁敏在另一所学校查到了份公开说明。':'你在馆里找到了份公开说明。')+' 等授权、校对时间和写方法要分开排。这一季怎么过？',x.flags.teamLab?5:4,[
 planItem('核对'+lens(x)[0],'补齐对照 · 研究 +1'),
 planItem('申请新一轮调查','重新取得同意 · 包括说明和撤回',2),
 planItem('记录'+lens(x)[1],'只保留愿意留下的记录'),
 planItem('与同门交换可读的初稿','补齐方法 · 研究 +1'),
 planItem('先接一期项目','挣 40 元 · 履历 +1'),
 planItem('回家待一个周末','心气 +2 · 看看旧物')
 ],p=>{
  const water=p.includes(2);
  return answer('把初稿送出去','','proofDesk',p.includes(5)?backHome(x)[2]:'邮箱里终于有一封新邮件。打开一看，是图书馆催你还书。',
   [{flag:{base:true,coEdited:p.includes(3),consent:x.flags.consent||p.includes(1),water:x.flags.water||water,homeSeen:p.includes(5)}},
    ...p.map(i=>[{paper:1},{xp:1},{paper:1,item:'当季补访笔记'},{paper:1},{cash:40,work:1},{heart:2,home:1}][i])]);
 },{button:'投稿，等待回信',check:p=>!x.flags.base&&!p.includes(0)?'先用公开材料建立对照。':p.includes(2)&&!p.includes(1)?'新一轮记录必须单独征得同意。':'',tip:()=>x.flags.water?'上一轮已有同题、可用的样本。':'只看公开材料，很难解释当事人的想法。'}));
station('review',7,'博士 · 大修倒计时',42,'审稿人二号',x=>pause('「'+lens(x)[3]+'」离交稿还有两周。审稿人把你写的「所有人」圈了出来。',[
 answer('把结论缩到能看见的范围','按时答辩 · 不替别人解释','oral','你删掉了摘要里最顺口的一句。删完以后，文档少了一页。',{flag:{scope:'公开材料'},item:'删过的摘要',xp:0}),
 answer('用本轮记录，写清个体差异','限于已同意的样本 · 研究 +1','oral',lens(x)[5]+' 你在正文也写下了与它不同的回答。',{paper:1,flag:{scope:'样本内描述'},item:'分组记录'},!x.flags.water?'缺同题、已获同意的记录':x.flags.proof&&!x.flags.proof.boundary?'返修时没有核对使用范围，可改期重访':''),
 answer('延期一季，重新征求同意补访','错过首轮招聘 · 能传授方法','oral','冬天的站台很冷。有人听完就摆了摆手。你把笔放回口袋，给他们让出了靠里面的位置。',{heart:-1,cash:-Math.min(x.cash,30),paper:2,item:'重访方法卡',flag:{water:true,consent:true,scope:'新一轮访谈',lateStudy:true}})
],{speaker:'当前课题',quote:x.flags.topic}));
station('oral',7,'博士 · 答辩室',50,'最后一张幻灯片',x=>{
 const flow=x.flags.scope==='公开材料';
 const message=flow?'这次只谈公开材料，不代替当事人回答。':'这次要讲本轮样本的情况，保留一处已获同意的记录。';
 const lines=[
  ['我列出了可以复用的核对步骤，标明本人完成的部分。','评委想知道，你在这里面亲自做了哪一件事？'],
  [lens(x)[4],flow?'需要一条能由公开材料核实的发现。':'这是公开材料里的发现。还有更贴近你所选范围的记录吗？'],
  [lens(x)[5],flow?'访谈记录不在今天的范围里。':'关于当事人的那句呢？只谈同意参与的这一组就可以。'],
  ['由此可见，所有人都得到了完全相同的好处。','你真的调查了每个人吗？把结论收小一点。'],
  [x.flags.changed?'小时候那张车票，足以代表所有河岸小学的孩子。':'梁敏没发表的那张表，也证明了我的推断。',x.flags.changed?'那张车票属于你。它替别的孩子回答不了。':'她已经明确拒绝过。即便她后来同意合作，这一张表仍归她。']
 ];
 const keep=[0,flow?1:2],offset=x.chapterSeed%5;
 const rows=lines.map((_,i)=>(i+offset)%5);
 return {kind:'defend',body:'评委让你最后只讲两句。留下自己的贡献和一条有依据的发现。'+message,rows,lines,linger:true,
  on(i,s,z){
   if(i>=0&&i<lines.length){
    if(s.picks.includes(i))s.picks=s.picks.filter(a=>a!==i);
    else s.picks.push(i);
    return true;
   }
   if(i!==lines.length||s.picks.length!==3)return false;
   const left=rows.filter(j=>!s.picks.includes(j));
   const wrong=left.find(n=>!keep.includes(n));
   if(wrong!=null){
    s.objection=lines[wrong][1];s.amended=true;return true;
   }
   s.objection='';
   return chooseLife(z,answer('博士答辩通过','','applyJob','你鞠了一躬，回到座位。老师轻轻拉住你，「把自己的水杯拿走。还有，恭喜。」',
    {flag:{degree:'博士',oral:!flow},item:'博士答辩记录',work:1,xp:s.amended?0:3}));
  }
 };
});
station('postdoc',8,'博士后 · 两年项目',42,'出站时交给谁',x=>suitBoard('经费够两年，住在学校外面。一份出站报告已经排进日程。能独立带到下一个岗位的成果，还差最后一段。',3,[
 errand('独立方法',3,'让方法离开原课题也能用',{paper:2,item:'独立方法演示',flag:{independent:true}}),
 errand('试讲一节课',2,'实作 +1 · 带教经验',{craft:1,flag:{assistant:true}}),
 errand('交接给下一位',2,'履历 +1 · 交接表',{work:1,flag:{transfer:true}},{},x.flags.liang==='yes'?'min':'')
],d=>answer('完成出站报告','','offers',d[0]&&d[1]?'独立的方法和试讲都备好了，可以再争取讲师岗位。':'还缺'+[!d[0]&&'独立方法',!d[1]&&'试讲'].filter(Boolean).join('和')+'。想再争取讲师，可以用'+(d[2]?'半个学期':'一个学期')+'补齐。',{flag:{second:true,postdocTalk:!!d[1],postdocHandoff:!!d[2]}}),{gift:x.flags.lateStudy?{k:0,gift:'重访方法'}:moodGift(x)}));

station('faculty',9,'入职第一周 · 学院',50,'这十格先留给谁',x=>{
 const time=x.flags.fixed?8:7;
 const demo=x.flags.folio==='lesson'&&x.flags.proof?.taught;
 return timePlan('首聘三年。每周 10 格，学院事务占 3 格。'+(x.flags.fixed?'签约时合并了轮值，腾回 1 格。':'')+'新老师在导师组协助指导。林禾来做本科毕设，小周的初稿也要有人看。经费要分两年到账。',time,[
  planItem('备第一门课',(demo?'复用带教录像 · 2 格':x.flags.assistant?'助教经验 · 2 格':'3 格')+' · 课堂稳，学生会给你反馈',demo||x.flags.assistant?2:3),
  planItem('跟现有课题组','有人帮你排入组手续 · 共享场地',2,'组'),
  planItem('独立起步，找校外伙伴','自己定方向 · 需要伙伴回应',3,'组'),
  planItem('留一次开放答疑','林禾 +2 · 可以教她一次访谈',1),
  planItem('写第一份申请书','项目进度 +1 · 有机会续聘',2),
  planItem('留个晚上回家','心气 +2 · 见到家里人',1)
 ],p=>answer('贴出办公室时间','','firstTeam',
  p.includes(0)?'下课，教案里掉出一张黄便签。「老师，阈值的阈不是阀门的阀。后排没看清。您讲得很好！」你把「阈」写满了第一页。':p.includes(5)?(x.flags.homeSeen?'家里把你常坐的椅子从阳台搬了回来。':backHome(x)[2]):'你掐着铃声把最后一道题讲完。后排有个同学，笔还悬在纸上。',
 {set:{job:roleLabel(x)},item:p.includes(0)?'写着「阈」的黄便签':'第一本讲义',lin:p.includes(3)?2:0,heart:p.includes(5)?2:-1,
  flag:{homeSeen:x.flags.homeSeen||(!p.includes(0)&&p.includes(5)),teach:p.includes(0),group:p.includes(1)?'team':p.includes(2)?'solo':'course',door:p.includes(3),grant:p.includes(4)}}),
 {button:'开始第一学期',linger:true,tip:p=>!p.includes(1)&&!p.includes(2)?'只开课，学生由导师组共同指导。':demo?'示范课和撤回练习变成了新教案。':x.flags.assistant?'当过助教，备课少用 1 格。':'组队方式影响下一轮可以借到的牌。'});
});
station('firstTeam',9,'第一学期 · 组会',50,'要把谁请到桌边',x=>{
 const s=x.flags;
 const solo=s.group==='solo',circle=s.group==='team';
 const help=solo&&s.liang==='yes';
 const text=s.liang==='no'?'梁敏的回信是盖章公函。「暂不开展额外合作。祝顺利。」你想起第三排合上的电脑。':help?'梁敏在空白表上先添了一栏，「哪些事是我们不接的？」':circle?'组里腾出半天，可以请高年级同学来一次。':'新团队从一节课和两张办公椅开始。';
 return suitBoard(text+' 小周等着分工。林禾带来一份访谈提纲。',help||circle?4:3,[
  errand('让林禾练习撤回',s.proof?.taught?2:3,(s.proof?.taught?'教过一遍 · 少一步 · ':'')+'林禾 +2 · 她敢自己喊停',{lin:2,flag:{safe:true}},{},'lin'),
  errand('小周主持组会',2,'小周 +2 · 让他先发言',{zhou:2,flag:{host:true}},{},'zhou'),
  errand('自己写项目报告',3,'稳住中期进度',{flag:{grant:true}},{heart:-1})
 ],d=>answer('开完第一次组会','','checklist',d[0]?'林禾在自己提纲的第一行加了一句，「您随时可以说停。」':'拿到提纲时，林禾先找了找联系人那一栏。'),
 {gift:s.lateStudy?{k:0,gift:'重访方法'}:s.transfer?{k:1,gift:'交接经验'}:s.assistant?{k:2,gift:'助教手册'}:rideGift(x),title:circle?'现有团队的第一场组会':solo?'两把椅子，一个新组':'课后留下的两个人'});
});
station('checklist',9,'期中 · 晚上八点',39,'你拿起了红笔',x=>timePlan(
 '小周把两批不同口径的问卷混在一起算了均值。「老师，您直接标红吧，我今晚照着敲。」门外的灯还亮两格。',2,[
 planItem('一起列张五问表','他自己改，初稿晚交三天',2,'稿'),
 planItem('直接替他改顺','省出一格，下一稿仍等你',1,'稿'),
 planItem('请他讲讲分母','你只问问题，让他自己找出错行',1,'稿'),
 planItem('拿一格备课','保住明早的课堂',1),
 planItem('留一格早点回家','心气 +2',1)
 ],p=>answer('把笔放回去','','gradCrisis',
 p.includes(0)?'「两组人一样吗？口径呢？有许可吗？删掉形容词呢？最后，谁来对这句话负责？」小周把五行字拍了下来。':p.includes(1)?'「老师您改得真快！」第二天，收件箱里多了一篇没写完的摘要。':'他盯着同一列看了一分钟。「好像有人被算了两回。」',
 {flag:{listMade:p.includes(0),helped:p.includes(1),prompt:p.includes(2),teach:x.flags.teach||p.includes(3)},zhou:p.includes(0)?3:p.includes(2)?1:0,heart:p.includes(4)?2:p.includes(0)?-1:0,item:p.includes(0)?'五问自查表':'初稿边的一行批注'}),
 {check:p=>!p.some(i=>i<3)?'小周还在等着，请选一种回应。':'',button:'今晚到这里',linger:true,tip:()=>x.flags.host?'他开过一次组会，愿意自己讲。':'初稿时间和备课共用这两格。'}));
function finalCard(x,front,back,cost){
 const k=cardStamp(x)?.k??familiar(x);
 return {kind:'flip',front:front||skillEnds[k],back,cost,skill:k};
}
station('gradCrisis',9,'周三 · 16:30',39,'一张几乎空白的访谈表',x=>{
 const s=x.flags,flip=x.flipped;
 return pause('夜班护工撤回了排班访谈。林禾照约停了录音。小周在门外等着改摘要，学院明早九点收材料。你只有最后两格。'+(s.liang==='no'?'你忽然想起梁敏合上电脑的那一声。':''),
 flip?[
  answer(s.listMade?'递出五问表，陪林禾重新约访':'两人各留一格，等他们自己说','各 1 格 · '+(s.listMade?'小周能独立复核':'摘要缩小范围，错过优先资助'),'teacherAfter',
   (s.listMade?'小周抱着表回去了。他今晚第一次没有再来敲门。':'小周交了更短的摘要。课题组没排进优先资助。')+' 你把空白表推回林禾面前。「今晚不用在大家面前讲。你想什么时候重来？」',
   {flag:{flip:true},lin:2,zhou:s.listMade?2:1,spend:'给学生留下五分钟'}),
  answer('把两格都交给林禾练一遍','小周暂缓提交 · 自己再约时间','teacherAfter','你扮演拒绝访谈的人。第三次听到「没关系，随时可以停」，林禾终于不再盯着提纲。',{flag:{flip:true,lateZhou:true},lin:3,spend:'和林禾练习说停'})
 ]:[
  answer('自己改完摘要，替林禾写缺访说明','2 格 · 进度保住，两个人在旁边等','teacherAfter','你把撤回的资料移出项目，写了情况说明。两份材料准点交上去。小周问，能不能把下一稿也发来。',{flag:{took:true,grant:true},lin:-1}),
  answer('只交已有的部分，约周五再谈','1 格 · 材料不齐，先让大家回去','teacherAfter','你关掉投影仪。走廊里，三个人一起等电梯，小周悄悄按了两次下行。',{flag:{sharedEnd:true},heart:2})
 ],{...finalCard(x,'','留出五分钟',s.listMade?'五问表能替你省一次改稿。':'没有五问表，得接受少交一份材料。'),speaker:'林禾',quote:'「老师，这页一定得在组会上讲吗？」'});
});
station('teacherAfter',9,'两周以后 · 周五傍晚',50,'没有你帮忙的那一次',x=>{
 const s=x.flags;
 const brief=s.flip?'桌上有一张新记录。「老师，这一位同意公开等候时长。我多等了五分钟，没催他。排班那栏我干脆没印。」':s.took?'桌上有一张新的空白表。林禾夹了张便签，「老师，这一份也麻烦您帮我写一下说明。」':s.safe?'林禾自己约到了新受访者。旧表已经收好，她在信封外写了「只作撤回登记」。':'林禾换成整理公开资料。她没有再问，那张白纸该怎么办。';
 return dialogueBeat(brief,[
 answer('翻到五月的指导日历','毕业之前，还有一次一起试讲的机会','termDesk',s.teach?'课上有人开始举手了。最后一排也有。':'新学期的课表里，你第一次给自己留了一次听课。',{item:s.flip?'林禾的新记录':s.took?'又一张空白表':'一张听课证'})
 ],{speaker:'门外的小周',quote:s.lateZhou?'「晚了两天，我改投了另一场会议。」':s.listMade&&s.flip?'「师弟也要那张表，我给他复印了十份。」':s.helped||s.took?'「老师，下一篇您什么时候有空？」':'「这次我先自己查一下。」'});
});
station('teamJob',10,'入职 · 跟班',49,'师傅给你留了个空位',x=>worksTransit(x)?transitStart(x):suitBoard(
 (x.flags.stopped?'那张当年的停表复查单，还在钟师傅的抽屉里。':x.flags.fast?'电子工时卡上还有你那次优等。讲到异常记录时，师傅停了两秒。':'师傅给你念了一遍交接班名单。')+' 做完跟班期的几件事，你也要开始带人了。',x.flags.fixed?4:3,[
 errand('整理异常本',x.flags.stopped||x.flags.recheck?2:4,'小陈也能看懂',{flag:{safe:true},item:'异常登记本'}),
 errand('申请轮岗',x.flags.brochure?2:3,x.flags.brochure?'翻过简章 · 少 1 步，能找替班':'通过复核，下次有替班',{flag:{cover:true},work:1},{},x.flags.gap?'':'qi'),
 errand('准备等级考',2,'下一轮考核更稳',{flag:{cert:true},craft:1})
 ],d=>answer('把工牌翻到带教那面','','factoryLast',d[0]?'小陈用铅笔给记录本添了个目录，第一行是「觉得不对时找谁」。':'小陈把你的名字用胶带贴在工位旁。',{set:{job:roleLabel(x)}}),
 {gift:x.flags.stopped?{k:0,gift:'停表复查'}:rideGift(x)}));
station('factoryLast',10,'第三年 · 16:35',49,'少一颗星的晚班',x=>worksTransit(x)?transitCall(x):pause(
 '催单电话响了。小陈盯着全绿的模拟屏，手迟迟没有落下。「就是觉得那一下听着跟昨天不一样。要不，您来签？」',
 x.flipped?[
 answer('替他挡住催单，让他自己登记复核','多用 5 分钟 · '+(x.flags.cover?'有轮岗同事替班':'这班绩效少一星'),'motorCoach',
 '16:40，小陈自己报出了那一条异常。'+(x.flags.safe?'他翻到你们一起写的那页，给同组人讲了第二遍。':'他问你能不能把这条写进交接本。')+' 收工后，他把一瓶冰汽水推到你面前。你的面里多了个煎蛋。',{flag:{flip:true},item:'冰汽水的瓶盖',spend:'替小陈挡一次催单'})
 ]:[
 answer('接过平板，自己完成复核','照样登记 · 这一班你来扛','motorCoach','异常记在你名下。第二周，小陈抱着平板又站到了你旁边，手指搁在同一处。',{flag:{took:true},item:'工位卡'}),
 answer('请质检员接手，跟着听一次','交接晚一点 · 两个人一起学','motorCoach','小陈记下质检员的名字。下次他会知道，除了你还可以找谁。',{flag:{sharedEnd:true},item:'新的联络表'})
 ],{...finalCard(x,'一把代劳','停表五分钟',x.flags.cover?'你争取过的轮岗现在派得上用场。':'本月奖金会少一档。'),speaker:'小陈',quote:'「要是因为我晚了，全班的星都得扣吗？」'}));

station('service',10,'入职第一年 · 社区共建',48,'三号窗口的轮班表',x=>{
 const stamp=windowStamp(x,[]);
 return timePlan(
 roleOf(x)+'与街道开了一处便民服务点。你负责把「'+assignment(x)[0]+'」的实践经验带进来，每周轮值半天。见习生方宁搬来一把小凳，想跟你学交班。第一轮试点，先改哪件事？'+(x.flags.lineWork>0?lineOf(x)[1]+'帮你把轮值表空出一格。':'')+(stamp?' '+stamp.hint:''),(x.flags.fixed?4:3)+Number(x.flags.lineWork>0),[
 planItem('给取件人画一条快线','取件不用重新排人工窗口',2),
 planItem('试印一张大字版表格','填表人可以自己核对',1),
 planItem('把退件单改成两联','保留原号，当日可回来续办',2),
 planItem('早点回去，赶一顿晚饭','心气 +2',1)

 ],p=>{
  const ink=windowStamp(x,p),bonus=ink?.earned;
  const used=bonus?p.concat(ink.c):p;
  return answer('轮到我值班了','','windowLast',(p.includes(3)?'那天你进门时，锅里的汤还在冒泡。':'轮值表贴起来了。你的名字写在第三格。')+(bonus?' 「'+ink.name+'」'+ink.story+'。':''),
   {set:{job:roleLabel(x)},heart:(p.includes(3)?2:-1)-Number(!!ink?.rush),
    item:bonus?'盖过印章的值班表':null,
    flag:{dinnerKept:p.includes(3),fastLine:used.includes(0),large:used.includes(1),return:used.includes(2),windowBonus:bonus?ink.name:''}});
 },{button:'把新办法贴出来',tip:p=>windowStamp(x,p)?.message||'改过的流程会留到下一次交班。'});
});
station('windowLast',10,'工作第三年 · 17:30',48,'A089 号，请到三号窗口',x=>{
 const s=x.flags;
 return pause('方宁刚翻到交班本的空白页。郑阿姨的眼镜腿缠着白胶布，儿子还没把最后一张证明发来。外卖小哥只想取件，低头看了三次表。八分钟亮红灯，月奖会少 200 元。还剩十秒。',
 x.flipped?[
 answer(s.fastLine?'请小哥走取件快线，给她留五分钟':'问小哥能否等一等，留住她的号码','这一单用 13 分钟 · 月奖少 200 元','counterCoach',
 (s.fastLine?'小哥挥挥取件码，先走了。':'小哥打了个电话，靠墙坐下。')+(s.large?'郑阿姨戴好眼镜，自己勾完了大字表上的三项。':'你用粗笔写了三行大字。')+' 证明发来，她今天不用再倒两趟车。交回执时，玻璃槽里多了一颗捂软的陈皮糖。',{flag:{flip:true},spend:'郑阿姨的窗口',item:'陈皮糖纸'}),
 ...(s.return?[answer('留住号码，先给小哥取件','两联单 · 不重新排号，自己晚下班','counterCoach','你撕下副联。小哥走后，郑阿姨拿着另一半绕回来，像小学生一样郑重地把两个锯齿拼齐。',{flag:{flip:true,receipt:true},item:'盖了章的副联',spend:'自己晚走五分钟'})]:[])
 ]:[
 answer(s.return?'开副联，请她等消息再回来':'写清缺件，请她改天再来','先叫下一号 · 保住月奖','counterCoach',s.return?'她揣着副联回来时，你已经交了班。方宁对过两联单上的号码，帮她接着办了下去。':'她把缺件单折进布兜，问你明天几点开门。你替她写下最早一班车。',{flag:{took:true},item:'一张缺件单'}),
 answer('请同事帮忙，自己处理取件','同事替你接过这单 · 周六得替班','counterCoach','同事递来轮班表，周六那一栏正好空着。你写下自己的名字，回家改了车票。',{flag:{sharedEnd:true},item:'改签的车票'})
 ],{...finalCard(x,'照章退件','再留五分钟',s.return?'你改过的两联单也可以派上用场。':'多留五分钟，这个月会少两百元奖金。'),speaker:'叫号屏',quote:'07:50 ／ 08:00　·　还有 1 人等候'});
});
// 长大后，同一件家常事换你来做。旧物来自一年级和初三，无需筹码或好感门槛。
const tableAtHome=[
 ['把最后一桌的点菜单翻过来','妈妈拿笔要记账。你画了个鸡蛋，旁边写「小碗，少盐，坐着吃」。她真的解下围裙，坐到你对面。那碗面端上来，底下藏着两个蛋。','一张请妈妈吃面的单子','收摊前，桌上多留了一把椅子。'],
 ['在月历上也画一颗星','你找出小时候那盒彩笔，红蓝两颗星中间添了一颗绿的。三个人对了好久的班，终于找到一个谁都不用赶路的上午。','三颗星的那一页','那天的闹钟，一个也没响。'],
 ['把视频电话多开一会儿','外婆说没话讲了。你说好，不用讲。你洗菜，她在屏幕那头剥毛豆。剥了半碗，她忽然把一颗举到镜头前，「你看，这个有四粒。」','一荚四粒的毛豆','后来打电话，有时候只听得见两边的锅铲声。'],
 ['请爸爸把那一摞画册翻完','你在格子布底下找到了他当年画的窗户尺寸。翻到最后一页，他用铅笔补了一直没画完的窗外。画的是你趴在桌上。','爸爸补完的那扇窗','书桌腾出半边，变成了爸爸的画桌。'],
 ['给折叠椅重新包上绒布','一层层揭开，最里面是你小学穿过的校服袖口。你从外套上拆下一小截布包回去。妈妈把椅子来回推了两次，「行，今晚没人听见我追剧。」','一截蓝白的旧袖口','你们把两张椅子搬到窗边，坐到字幕放完。'],
 ['先把第三双筷子摆出来','手机震了，车晚点。你把虾剥好，用盘子扣上。门一响你就去拉箱子。爸爸低头换鞋，说，「这趟晚了多久？」你说，「刚好够我剥完。」','三双筷子的合影','后来谁先到家，谁就先把虾剥好。']
];
station('homecoming',10,'搬家的那个周末',46,'一只不舍得扔的纸箱',x=>{
 const friend=x.bei>0;
 const [action,reply,thing]=tableAtHome[x.family[0]];
 const late=x.flags.liang==='no'&&x.position!=='teach';
 const line=quietFriend(x)?'同学群里有人转发了小满给有声书配的一段早市声。':'小满在便利店发来语音。「甲方想给老木匠那段话垫弦乐，我给退了回去。扣了绩效。对了，城西有间小屋，朝南，能不能做拟音室？」';
 return dialogueBeat((x.flags.homeSeen?'家里把旧物分装好，特意给你留了一整箱。':backHome(x)[2])+' '+line,[
  answer(friend?'点开陆小北发的拼团链接':'去老街借个打气筒','有个人想起你了','studio',
   friend?'十分钟后，小北发来修车铺的照片。「今天给16路换雨刮。突然想起你在和平路站晃来晃去。以后来我这儿打气，免费。」':'修车铺老板正跟人讲一年级站错队的事。你还回打气筒时，两人一起瞧见了对方钥匙扣上的校庆铜牌。「陆小北？」',
   {flag:{relinked:true},item:'河岸小学校庆铜牌'}),
  answer(action,'慢慢收拾，今晚就住这里','studio',reply,{home:1,heart:2,item:thing,flag:{tableAtHome:true}}),
  ...(quietFriend(x)?[]:[answer('回小满一段纸箱拆开的声音','只留给她听','studio','她也回过来一段。拉链合上的声音，听起来像一辆很小的车。',{man:1,item:'夹在箱缝的纸条'})]),
  ...([-1,-2].includes(x.flags.lineWork)?[answer('翻出值班时的号码，约'+lineOf(x)[1]+'来坐坐','那天没来得及做完的事','studio',[
   '游然从纸箱里拿出一把折凳，问能不能借两天。你拿出第二把，说一起去。','沈茵坐在纸箱上，把手电顶在肩上。你俩没找齐当年的签名，倒找到了那两位一直联系不上的大姐。','你和高远在阳台上把行军床抖开。电话又响了一次，接班的人只问了句，钥匙挂哪儿。'
  ][lineID(x)],{flag:{calledBack:true},item:['第二把折凳','那两位大姐的电话','阳台上的行军床'][lineID(x)]})]:[])
 ],{image:homePic(x),speaker:late?'梁敏的公函':'家里',quote:late?'「感谢来信。团队暂时不开放额外合作。祝顺利。」':familyLook(x)[0]+' · '+(x.home>=7?'进来吧，给你留了位置。':'你那把钥匙还能开门。')});
});
station('studio',11,'又过了一个春天',51,'朝南的那间屋子',x=>{
 const quiet=quietFriend(x);
 return dialogueBeat(quiet?'同学群里多了一张照片。小满的拟音室开张了。相片角落的小木架上，有一盘你没听过的磁带。':'「咔哒。听见没？新工作室的门锁声。交了半年房租！我妈退休前最后一趟 16 路，我从头坐到尾。那盘带子就在我自己钉的木架上。第一格。」',[
 answer('把车票翻过来','给自己留一行字','writeBack',quiet?'照片里的那棵树长歪了，像小满当年画的。':'录音到最后，窗台上两只麻雀正吵得不可开交。')
 ],{speaker:quiet?'毕业群更新了照片':'小满 · 语音转写 / 27 秒',quote:quiet?'「今天正式开张。欢迎来录下雨。」':'她没有剪掉最后几秒。'});
});
station('writeBack',11,'16:40 · 小满桥',41,'这题不考',x=>({
 kind:'write',body:'又有两个背书包的小孩蹲在站牌底下，用冰棍棍在地上画两条路。'+([
  '一个站起来，踮起脚读站牌。你蹲下来一看，才知道那块铁牌挂得有多高。',
  '小的那个刚要往前跑，书包带就被轻轻拉了一下。「等会儿，咱俩一块儿。」',
  '一个仰起脸问你，去小学该站哪一队。你领他们走到队尾，又陪他们站了一会儿。'
 ][x.flags.firstMove]||'谁也没急着走。')+'那张卷子翻到背面，还有一行空白。',
 answers:[
 answer('把这句话夹进日记','','last','你把这行字折在两张车票中间。',{flag:{written:true}}),
 answer('这题先空着，今晚早点睡','','last','光标闪了两下。你把本子合上，留给下次。',{set:{words:''},flag:{written:false}})
 ]
}));
function endingNote(x){
 const s=x.flags;
 if(s.apprentice?.ending)return s.apprentice.ending;
 if(x.career?.finalRole)return termResult(x).首聘+'。'+lastPostText(x);
 if(x.position==='teach'&&s.termChoice)return termResult(x).首聘+'。'+termJobs[s.termChoice][2]+(s.termTable?'那张小票还夹在日历里，三个人，三双筷子。':s.termGift?'下一届翻开交接簿，看见你留的那一页。':'星期五回家，果然有人在站台等你。');
 if(x.position==='teach')return (s.renew?'第二聘期的课表已经发来了。':'课程暂时续开一年，聘期还要再评。')+
  (s.flip?'林禾后来去了社区调研站。她会自己决定，什么时候把笔放下。':s.took?'林禾后来转去整理公开材料。第二次访谈，她没有再请你旁听。':'小周决定把那篇摘要再放一周。')+
  (s.independent?'博士后时留下的那份说明，成了课上第一份讲义。':'');
 if(x.position==='tech')return (s.cert?'下个月轮到你报考更高一级的证。':'柜子里还有一本没看完的考核手册。')+(s.flip?'小陈开始教后来的人怎么提问题。'+(s.cover?'那次轮岗保住了全班的星。':'那个月，班组少了一颗星。'):s.took?'工牌上多了道划痕。小陈还在等你签下一张。':'小陈自己去找过那位质检员了。');
 return '合同再续三年。'+(s.receipt?'那张副联贴在新人培训册里。':s.flip?'当月少了 200 元奖金。你把那张橘色糖纸夹在了工作证里。':s.sharedEnd?'那年你替了一回周六班。后来你们互相留着一份轮班表。':s.return?'新来的同事也会开两联单了。':'第二天，A001 又是郑阿姨。');
}
station('last',11,'终点站 · 离车之前',-2,'五分钟的去向',x=>({kind:'end',body:endingNote(x)}));
