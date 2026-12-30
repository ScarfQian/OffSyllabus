"use strict";
// 专业决定实践题，不要求所有人都去调查公交。最后一列是相应的博士选题。
const practiceCases=[
 ['候诊区的二维码','随访说明短了五分钟，药房外却没人扫码。','跟带教老师去长椅边听','老人们等孩子下班一起核对单子，怕自己填错。','随访表缩短后，门诊等候有没有改变'],
 ['合并掉的按钮','挂号页少了三步。第一天，导诊台前排起了长队。','让第一次来的人点给你看','「复诊确认」被你合进了下一页。老先生一直在上一页找。','操作步骤与首次使用者的等候'],
 ['故事里少的一段','校刊删去了读起来不顺的停顿。受访者却打电话要求撤稿。','带着校样回去问一遍','那几秒，是两位老人相互等对方先开口说再见。','口述整理中的停顿与听者理解'],
 ['一张过于整齐的问卷','你算出少走五分钟值多少钱。摊主一个也没选最短的路。','跟着摊主走过一轮早市','他在远路上捎两个熟客的菜。想要的选项没印在纸上。','出行选择中的同行和等候'],
 ['两种打烊时间','老街特写要截稿，老人递来的电费存根比文中的打烊时间晚了五分钟。','带着第一稿重访双方','小卖部落闸之后，还有一扇给夜班工人留的小窗。','新闻时序与不同来源的误差'],
 ['五分钟的安静','新路线车流少了，窗边居民却说睡不着。','换个时段，去卧室窗外再看','早班大车把等灯的位置移到了居民楼下。','短时观测遗漏的夜间暴露'],
 ['每五分钟翻一页','公开课卡着铃讲完了。后排一半孩子，最后两步一个字也没写。','把中间一步擦掉，等他们写','后排那个孩子终于举手。「您刚才乘的那个数，是哪来的？」','提示顺序与学生独立完成的时间'],
 ['早市没画进图纸','最短的进场路线，一到七点半就堵成一团。','带着图纸去过一次早市','菜摊收伞的时候，巷口刚好来了一批送孩子的车。','路网调整与通行时间的差别'],
 ['没人用的快办窗口','平均办理时间少了五分钟。第二天，门口排着昨天来过的人。','问问要换两趟车的人','复印件在另一栋楼。取完回来得重新取号。','窗口时长与办完一次事的总时间'],
 ['一张漂亮的最短路图','图上的新巷比老桥近。放学到进家门的时间却没变。','在和平路站等到最后一个孩子走','几个孩子蹲在地上画画。他们等的是大人下班。','上学路线与接驳等候'],
 ['钟楼校过几次表','两份旧报纸记录的首班车时间相差五分钟。','给档案室写信，核对原始记事簿','墙上的钟慢了五分钟。记事员把校表的日子写在夹页。','同一事件的钟点为何不同'],
 ['换乘只剩三分钟','新班表让两趟车刚好接上。抱着孩子的人没赶上第二趟。','陪一位带推车的家长走一遍','她得从站台另一头出电梯。表上写的是走楼梯的时间。','线路接驳与不同人群的等候'],
 ['一条十七秒的片子','画面和音乐剪得严丝合缝。试看的爷爷一直在按暂停。','去小放映室看他怎么操作','他只想读完最后那句字幕。你给整部片子多留了三秒。','字幕时长与第一次观看的理解'],
 ['最后一项签字','实习工位的电子单五分钟就能填完，交班的人却在门口等了半小时。','拿着空白单，和夜班同事对一遍','日班表里没给夜班留签字的地方。','交接记录与一线等候']
];
const assignment=x=>practiceCases[x.major<0?13:x.major];
const titleOf=x=>x.flags.direct?x.specialty+' · 班组实习':majors[x.major]?.slice(0,2).join(' · ');
const quietFriend=x=>x.flags.quiet||(x.flags.tape==='错过'&&!x.flags.apology&&!x.flags.release);
station('sendoff',5,'那个九月 · 北方来信',41,'发车之前',x=>{
 const next=x.flags.direct?'field':x.major<0?'missed':'campus';
 const letter=quietFriend(x)?'隔着一张同学群合照，你才知道小满去了北方学录音。她抱着一支比人还高的长杆麦。':'「领完军训胶鞋啦。没报播音，报了没人抢的外采组。这里公交车没有16路那声气响。等周末，我去老菜场录个早市！」';
 return dialogueBeat(letter,[
 answer(quietFriend(x)?'看看照片里的远处':'回她一段家里的声音','收拾行李 · '+(titleOf(x)||'再等一轮'),next,backHome(x)[0].includes('车')?'行李箱装到最后，家里人又塞了一把折叠伞。':'临出门时，你才发现书包的侧袋被人拉好了。',quietFriend(x)?{}:{man:1}),
 answer('拉开行李箱，选一样东西放在手边','实践时能多翻一份材料',next,'拉链合拢的时候，布面底下鼓起了小小一块。',{flag:{pack:true}})
 ],{speaker:quietFriend(x)?'毕业群':'小满 · 语音转写 / 19 秒',quote:quietFriend(x)?'她把群名改成了「放学别走」。':'走廊里有人拖着水盆过去。',face:0});
});
station('missed',5,'征集志愿 · 另一条路',26,'这张表还可以再填',x=>dialogueBeat('志愿表上的三行都过了。唐老师把新的招生计划带到门口。家里已经把车票钱和第一个月的生活费分成两摞。',[
 answer('参加征集，去读交通运营','从实践继续 · 能申请升本','campus','你从班表的最后一行读起。',{set:{major:11}}),
 answer('去读数字媒体','从专业实践重新试起','campus','报到那天，你第一次摸到带监听的相机。',{set:{major:12}}),
 answer('先跟师傅见习','开始挣工资 · 有独立的职场线','field','师傅把椅子往旁边挪了挪。',{set:{specialty:'项目支持'},flag:{direct:true},work:1,cash:30})
],{face:4,speaker:'唐老师',quote:'「想过了再签。饭可以先热一热。」'}));
station('campus',5,'大一 · 九月',38,'人生第一张自己排的课表',x=>{
 const swap=x.major<11&&x.major!==8;
 const income=familyPocket(x)[1];
 return timePlan(titleOf(x)+'。必修和吃住已经排好。这个月还能花 '+(x.cash+income)+' 元，选修、勤工岗和朋友的时间得自己腾。',4,[
 planItem('图书馆整理岗','每周两个傍晚 · 工钱 48 元，心气 −1',2,'夜'),
 planItem('跟老师做一次小样','实践和研究各 +1 · 需要 12 元车费',2,'夜'),
 planItem('早八补先修课',swap?'补完可申请转入公共事业管理 · 功课 +2':'补一门统计，功课 +2'),
 planItem('和室友梁敏去看露天电影','请她喝汽水，花 6 元 · 心气 +2'),
 planItem('周六的专业工作坊','实作 +1 · 得到一份作品',1,'六'),
 planItem('接一次校刊排版','工钱 18 元 · 履历 +1',1,'六')
 ],p=>{
  const f=p.includes(2),job=p.includes(0);
  return answer('确定课表','',f&&swap?'swap':'store',(job?'下班锁门时，梁敏给你留了半袋热栗子。':'选课成功。梁敏举着手机跑来，「我俩第一节都在东区！」'),
   [{cash:income,flag:{credit:f,workStudy:job}},...p.map(i=>[{cash:48,work:1,heart:-1},{cash:-12,craft:1,paper:1},{study:2,xp:0},{min:2,heart:2,cash:-6},{craft:1,item:'第一份作品'},{cash:18,work:1}][i])]);
 },{unit:'格',button:'锁定本学期',check:p=>campusCost(x,p)<0?'钱不够，先找份校内工作或改选':'',tip:p=>'期末可支配 ¥ '+campusCost(x,p)+' · 基本生活另计。没补先修课，毕业时要腾时间。'});
});
function campusCost(x,p){return x.cash+budgets[x.family[2]][1]+sum(p.map(i=>[48,-12,0,-6,0,18][i]));}
station('swap',5,'大一 · 春季窗口',38,'换一次专业吗',x=>dialogueBeat('上学期补完了先修课。河岸城的校际项目有一个转入公共事业管理的名额。你把原来那本书拿出来，正好翻到曾经折角的地方。',[
 answer('继续读'+majorName(x),'保留原来的实践题','store','把自己的名字重新写在书脊上。',{craft:1}),
 answer('转到公共事业管理','下一次实践将去窗口观察 · 心气 −1','store','转入公管要跟新班级一起重排实习。原专业的书没退，送给了下一届。',{set:{major:8},heart:-1,flag:{switched:true}})
]));
station('store',5,'寒假 · 校门外',27,'买一件想要很久的东西',x=>dialogueBeat(
 (x.flags.workStudy?'图书馆的工钱到账了。':'今年第一笔生活结余还在卡里。')+'回家车票单独装好了。口袋里还有 '+x.cash+' 元。',[
 ...[['旧录音笔',38,'可多走访一处 · 变通熟练',3],['二手小相机',52,'可多走访一处 · 复盘熟练',0],['一张晚场电影票',16,'今晚放松，心气 +3',2]].map(([n,c,t,k])=>answer(n,'¥ '+c+' · '+t,'field',n==='一张晚场电影票'?'散场出来，最后一班车还没走。':'你把发票叠成一个小方块，藏在说明书里。',{cash:-c,item:n,xp:k,heart:k===2?3:0,flag:{treat:k}},x.cash<c?'还差 '+(c-x.cash)+' 元':'')),
 answer('不买了，留着找工作','保留余额','field','家里抽油烟机轰地响了。你剥完一头蒜，才听见一句，「想去哪儿就查清车次。家里买过卧铺票。」',{home:1})
]));
station('fix',5,'交差之后 · 第一个反馈',43,'还有没有人没算进去',x=>{
 const [name,why,action,note]=assignment(x);
 return pause(x.flags.trace?'你找到了遗漏的那一步。对方回信说，「愿意来看看吗？我周二在。」':'问号旁又多了一行小字。「还有谁没被这两张纸记下来？」',[
  answer(action,x.flags.trace?'带底稿完成补访 · 不占备考时间':x.flags.direct||x.major>=11?'心气 −1 · 补做现场观察':'心气 −1 · 占一格备考时间',x.flags.direct?'applyJob':'degree',(x.flags.trace?'当事人在两张底稿的空白处补了一行自己的字。':note)+' 带你的人看了看附录，把笔帽扣上。「这页留下。」',{item:'返工附录',flag:{field:true},paper:1,craft:2,xp:0,heart:x.flags.trace?0:-1}),
  answer(x.flags.trace?'把线索留作待核实的猜想':'按现有范围交，写明还没查到的事','腾时间准备招聘和笔试 · 履历、功课 +2',x.flags.direct?'applyJob':'degree','文件夹里多了一个叫「等有空」的空目录。你把投递日历贴在了它上面。',{work:2,study:2,flag:{field:false},xp:2})
 ],{speaker:name,quote:x.flags.trace?'带上你圈出的底稿，少跑一趟。':'回去一趟，要给自己多留点力气。',image:x.flags.direct?49:43});
});

station('degree',5,'毕业前一年 · 十月',38,'日历上重叠的两种颜色',x=>{
 const diploma=x.major>=11&&!x.flags.topup;
 if(diploma)return dialogueBeat('学校的转段说明会和现场招聘会在同一栋楼。再读两年可以换一份课表，也要晚两年拿全职工资。',[
  answer('准备升本，完成课程衔接','多读两年 · 取得本科后可申请读研','transfer','你先上了半学期的衔接课，周五晚上多了一门考试。',{flag:{topup:true},heart:-1}),
  answer('去招聘会','现在投递 · 工作以后也能带新人','applyJob','你把实习材料重新排了顺序，第一页放上最熟的工位。',{work:1})
 ]);
 const redo=x.major<11&&x.flags.field&&!x.flags.trace;
 const time=5-Number(!x.flags.credit)-Number(!!redo);
 return timePlan('该交毕业作品了。'+(x.flags.credit?'先修课已修完。':'补修占去一格。')+(redo?'实践返工又占一格。':'')+'推免要有作品和导师推荐。校招与统考可以先一起准备。',time,[
  planItem('准备统一考试','占两格 · 取得硕士复试机会',2),
  planItem('争取导师推荐','作品和先修课齐了可走推免',1,'二',x.paper>=2&&x.flags.credit?'':'需先修课及 2 点研究'),
  planItem('秋招线上面谈','履历 +2 · 推荐和面谈都在周二',1,'二'),
  planItem('做出毕业作品','实作 +1 · 能接住推荐名额'),
  planItem('接一班校内工作','收入 36 元 · 履历 +1'),
  planItem('空出半天收拾行李','心气 +2 · 出发前看看家里')
 ],p=>{
  const recommend=p.includes(1)&&p.includes(3);
  return answer('把四月圈了起来','','direction',p.includes(1)&&!recommend?'推荐信到了，作品没赶上截止。':p.includes(4)?'工资进账，终于敢把卧铺那一栏点亮了。':'春天有了去处，哪怕还不止一处。',[
   {flag:{recommend,test:p.includes(0),autumn:p.includes(2)}},...p.map(i=>[{study:1},{paper:1},{work:2},{craft:1,item:'毕业作品'},{cash:36,work:1},{heart:2}][i])
  ]);
 },{unit:'格',button:'看看有哪些回信',tip:p=>p.includes(1)&&!p.includes(3)?'推免还需选毕业作品。':'直接求职不需要报名。'});
});
station('transfer',5,'升本 · 夏季衔接',1,'重新翻开那本书',x=>dialogueBeat('录取以后，你回去领了两份盖好章的课程认定表。能抵一门实践，还得补一门方法课。',[
 answer('补统计与研究设计','研究 +2 · 返校两年','degree','两年后，第一份实习报告成了你毕业设计的起点。',{paper:2,study:2,flag:{credit:true}}),
 answer('跟一个校企项目','实作 +2 · 履历 +1','degree','两年后，校外的工牌还挂在寝室门把手上。',{craft:2,work:1})
]));
station('direction',5,'毕业季 · 四月',38,'同时响起的两部手机',x=>dialogueBeat((x.flags.recommend?'推荐名单上有你的名字。':x.flags.test?'手机收到一条复试通知。':'考研报名已经截止。')+(x.flags.autumn?'秋招的面试官也在等回信。':'春季招聘会就开在校门口。')+'晚上家里只问了一句，「明天的车，几点到？」',[
 answer(x.flags.recommend?'接受推免，去读研':'参加复试，继续读研',x.flags.recommend?'带作品入组 · 有一名推荐人':'统考复试 · 从方法练习开始','mentor','研究生公寓的钥匙打开了两次才转动。梁敏在隔壁敲了敲墙。',{paper:x.flags.recommend?2:1,flag:{master:true,autumn:false}},x.flags.recommend||x.flags.test?'':'这次没赶上报考或推免'),
 answer('接受招聘面谈','带上作品 · 可以边工作边学','applyJob','论文归档的第二天，手机里多了几个陌生号码。',{work:x.flags.autumn?1:0}),
 ...(!x.flags.recommend&&!x.flags.test?[answer('白天做助研，下一年再考','多花一年 · 心气 −2','mentor','第一笔助研报酬用来买了一盏灯。第二年，你把准考证夹进透明书皮。',{heart:-2,paper:1,work:1,flag:{master:true,retry:true,autumn:false}})]:[])
]));
const employers=['医院服务中心','软件公司用户体验组','地方出版社','街道调研所','社区报社','环境服务站','小学教研组','工程服务中心','便民大厅','地理信息中心','地方档案馆','车队服务站','视听工作室','运营公司'];
const roleOf=x=>employers[x.major<0?13:x.major];
const roleLabel=x=>x.position==='teach'?'河岸学院 · 青年教师':x.position==='tech'?'市交通维保 · 三班带教师傅':roleOf(x)+' · 社区服务项目';
function applyOffers(x){
 const s=x.flags,valid=s.second||s.project;
 const req=s.lateStudy?5:4;
 const floor=s.degree==='博士'&&s.postdoc?2:3;
 const uni=s.degree==='博士'&&(s.postdoc||s.talkTest&&x.paper>=req);
 const skilled=!!(s.direct||x.major===11||x.major===7||x.craft>=2||s.project);
 const canTech=skilled&&(s.trial||s.stopped||s.recheck||s.team||valid);
 const community=!!(s.form&&x.work>=floor||s.project||s.autumn);
 return {uni,skilled,canTech,community,req,floor};
}
station('applyJob',8,'招聘季 · 投递前夜',42,'刚才那封不算，看这个',x=>{
 const phd=x.flags.degree==='博士';
 const shift=phd&&x.flags.lateStudy?1:0;
 return timePlan('点完发送才发现，简历还在桌面上。你慌忙补了一封，标题写成了「刚才那封不算，看这个」。第二天只收到三个字，「收到了。」'+(shift?'延期错过第一批岗位，少一格时间。':''),4-shift,[
  planItem('准备服务岗作品集','履历 +2 · 满 3 点有面谈'),
  planItem('去现场试岗','技术岗需要实作 2 或相关背景 · 实作 +1',1,'面'),
  ...(phd?[planItem('准备高校试讲','研究 +1 · 需达到 '+(shift?5:4)+' 点，与现场试岗撞期',2,'面')]:[planItem('替主管跑一次现场','履历 +1 · 实作 +1',2)]),
  planItem('搭夜车去异地','多见一个单位 · 履历 +1 · 车费 20 元',1,'',x.cash>=20?'':'还差 '+(20-x.cash)+' 元'),
  planItem('对照招聘表再看一次附件','补好材料 · 心气 +1')
 ],p=>answer('把回信都拆开','',p.includes(3)?'train':'offers','手机震了。家里把「录上了吗」撤了回去，改成「明天想吃什么」。',
 [{item:'漏过附件的邮件',flag:{form:p.includes(0),trial:p.includes(1),talkTest:phd&&p.includes(2),out:p.includes(3),attachment:p.includes(4)}},...p.map(i=>[{work:2},{craft:1},phd?{paper:1}:{work:1,craft:1},{cash:-20,work:1},{heart:1,xp:0}][i])]),
 {button:'投出申请',tip:p=>'履历 '+(x.work+Number(p.includes(0))*2+Number(p.includes(3))+Number(!phd&&p.includes(2)))+' · 实作 '+(x.craft+Number(p.includes(1))+Number(!phd&&p.includes(2)))+' · 研究 '+(x.paper+Number(phd&&p.includes(2)))});
});
station('train',8,'硬座 · 02:30',47,'桌上一颗沙糖橘',x=>pause('脖子靠着背包带睡得发木。对面的大叔剥了个橘子自己吃，把另一个完整的放在你面前，底下垫了一张干净餐巾纸。一直到天亮，你们一句完整的话也没说。',[
 answer('把橘子皮装进自己的垃圾袋','整理好行李 · 恢复心气','offers','果肉甜得有点发凉。下车时，你回头看了一眼，他正歪着头睡觉。',{heart:2,item:'硬座上的橘子',xp:2}),
 answer('留到面试以后吃','把餐巾纸折好','offers','你在站台上举起那颗橘子。隔着玻璃，他也举了举手里的水壶。',{heart:1,item:'硬座上的橘子',xp:1})
]));
station('offers',8,'招聘季 · 回音',35,'几封回信，三天期限',x=>{
 const s=x.flags,a=applyOffers(x),phd=s.degree==='博士';
 const list=[];
 const apply=(pos,name,hint,lock='')=>answer(name,hint,'contract','你带上一支笔，提前十分钟到了。',{set:{position:pos}},lock);
 if(phd)list.push(apply('teach','河岸学院 · 讲师','要备课、做课题、带第一批学生',a.uni?'':!s.talkTest?'这一轮没参加试讲':'研究 '+x.paper+' / '+a.req));
 list.push(apply('office',roleOf(x)+' · 社区服务岗','合同三年 · 兼一班街道窗口',a.community?'':s.form?'履历不足 3 点':'没有投递这份材料'));
 if(a.skilled||s.trial)list.push(apply('tech','市交通维保 · 学员岗','跟班、考核，日后独立带徒',a.canTech?'':!a.skilled?'缺现场经历':'尚未试岗或取得推荐'));
 if(phd&&!s.postdoc)list.push(answer('申请两年博士后','独立项目和出站报告 · 再争取教职','postdoc','工牌多印了一行到期日期。',{flag:{postdoc:true}}));
 if(!s.project)list.push(answer('六月补录 · 半年项目岗','暂缓签约 · 完成后再投','projectJob','合租屋离工作地多了二十分钟。你在车上学会了站着睡觉。',{flag:{project:true}}));
 return dialogueBeat((list.some(i=>i.next==='contract'&&!i.lock)?'有单位约你谈合同。':'第一轮没有合适的岗位。还有别的去处。')+(s.project?' 交付证明让你免去了简历初筛。':''),list);
});
station('projectJob',8,'六月补录 · 半年后',28,'临时工牌最后一天',x=>dialogueBeat('主管拍了一张空地的照片，让你把位置、来往的人和还得做的事写给下一班。打印机只剩两张纸。',[
 answer('一张给下一班，一张印给自己','拿到交付证明 · 可以重新投递','offers','第二年春天，你用这张纸换来两次面试。',{work:2,craft:1,item:'现场交付证明'}),
 answer('和接班的人当面走一趟','带走一张移交清单 · 晚一班车','offers','你们按图走了一遍，补了一处根本没有门的入口。',{work:1,craft:2,item:['现场交付证明','移交清单'],flag:{list:true}})
]));
station('contract',8,'签约 · 面谈室',4,'意向书的最后一页',x=>dialogueBeat('负责人把笔推到面前。「先占个名额，具体任务量进来再商量。」桌边压着一页比正文薄得多的附表。',[
 answer('翻开附表，问清第一年的安排','签之前，先看隐含的时间成本','terms','负责人收回了笔。原来附页也得签字。',x=>x.flags.asked?{}:{flag:{asked:true},xp:0}),
 answer('今天就签，赶最后一班车','先锁定岗位 · 第一周再领任务',x=>onBoard(x),'任务单下来，你才发现表上还另有三个格子已经填好了。',{heart:-2,flag:{asked:false}})
]));
const onBoard=x=>x.position==='teach'?'faculty':x.position==='tech'?'teamJob':'service';
station('terms',8,'签约 · 附表',4,'三格时间已经有了去处',x=>dialogueBeat(
 x.position==='teach'?'每周三格学院事务，启动经费分两年到账。谈过以后，可以把三格杂务并到同一天。':'每周三格轮值。问过才知道，能把轮值集中，给新人留出一段连续的带教时间。',[
 answer('按这个安排签约','入职前排好轮值 · 多一段完整时间',x=>onBoard(x),'附表拍了照。车窗外的路灯一盏盏亮起来。',{heart:1,flag:{fixed:true}}),
 answer('礼貌谢绝，回去看其他回信','保留其他选择','offers','走出门的时候，你没有急着把另一封信撕开。',{},x.flags.project&&!(applyOffers(x).canTech&&applyOffers(x).community)?'最后一轮，先看清条款':'')
]));
