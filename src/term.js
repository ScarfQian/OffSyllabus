"use strict";
// 河岸学院的聘约和评价方式都是本作故事设定。首届学生由导师组共同指导。
// 章节直达只提供标明出处的三种前情，长篇路线始终沿用原本的人与物。
const termStarts=[
 ['助教出身','第一门课少用 1 格，带着助教手册。',2,'助教手册',{assistant:true}],
 ['和同门约好分工','独立起步时梁敏能来帮忙，轮值合并能多排 1 格。',1,'空白分工表',{liang:'yes',fixed:true}],
 ['带着博后课题回来','独立交接过课题，保留一份可供复做的说明。',0,'博士后交接说明',{independent:true,postdocHandoff:true}]
];
function beginTerm(i,seed){
 const [name,,style,item,flags]=termStarts[i];
 beginJourney(seed);
 const x=g.life;
 Object.assign(x,{position:'teach',style,major:8,specialty:'公共事业管理',paper:5,work:2,craft:2,five:1,man:2,study:10,uses:[2,2,2,2]});
 x.specialtyPath={[style]:i===2?1:0};x.uses[style]=5;x.honed[style]=2;x.job=roleLabel(x);
 Object.assign(x.flags,flags,{degree:'博士',doctoral:true,termStart:true});
 x.items.push('站牌草图',item);
 x.story.push({id:'termStart',time:'九月 · 河岸学院',part:9,image:50,title:'章节直达 · 青椒篇',label:name,note:'你刚拿到办公室的钥匙。首聘三年，先跟导师组一起带两位学生。',changes:[item]});
 arrive(x,'faculty');
}
// 1.0.1 的尾声已结算。把尾声暂存于另一本日记，续篇结束按原顺序放回，避免重复送礼、扣时或改写留言。
function canResumeTerm(save){
 const x=save?.life;
 return save?.stage==='journey'&&x?.position==='teach'&&!x.flags.termChoice&&!x.returnTerm&&
 ['homecoming','studio','writeBack','last'].includes(x.at)&&x.story.some(r=>r.id==='teacherAfter');
}
function resumeTerm(save){
 if(!canResumeTerm(save))return false;
 g=JSON.parse(JSON.stringify(save));
 const x=g.life,n=x.story.findIndex(r=>r.id==='teacherAfter');
 const pending={at:x.at,pause:x.pause,echo:x.echo,tail:x.story.splice(n+1),restore:{},flags:{},words:x.words};
 x.returnTerm=pending;
 x.story[n].label='翻开学院的阶段反馈';
 // 旧格式只在尾声的 changes 中存了实际增量（可能碰到上限）。先退回搬家当天的变化。
 const family=pending.tail.find(row=>row.id==='homecoming');
 if(family){
  for(const change of family.changes){
   for(const k of ['man','heart','home']){
    const key=(statName[k]||bondName[k])+' ';
    if(!change.startsWith(key))continue;
    const d=Number(change.slice(key.length));
    if(Number.isFinite(d)){x[k]-=d;pending.restore[k]=d;}
   }
   if(change.startsWith('收好「')&&change.endsWith('」')){
    pending.restore.item=change.slice(3,-1);
    x.items=x.items.filter(it=>it!==pending.restore.item);
   }
  }
 }
 for(const k of ['relinked','tableAtHome','written'])if(k in x.flags){pending.flags[k]=x.flags[k];delete x.flags[k];}
 x.words='';
 x.echo=null;x.pause=null;delete x.flags.renew;
 arrive(x,'termDesk');return true;
}
function backToEpilogue(x){
 const t=x.returnTerm;
 delete x.returnTerm;
 const homeRow=t.tail.find(row=>row.id==='homecoming');
 if(homeRow){
  homeRow.changes=applyLife(x,t.restore);
  if(t.echo?.id==='homecoming')t.echo=homeRow;
 }
 Object.assign(x.flags,t.flags);x.words=t.words;
 x.story.push(...t.tail);arrive(x,t.at);x.pause=t.pause||null;
 x.echo=t.at==='homecoming'&&!t.pause?null:t.echo;
}
// 门诊日的三行可以自由替换。只在交出时间表时消耗「五分钟」，预览不会改变人物能力。
function studioPlan(x,p=x.picks){
 const f=x.flags;
 const lin=!!(f.flip||f.safe||x.lin>=3);
 const zhou=!!(f.listMade||f.prompt&&f.host||x.zhou>=3);
 const readyL=lin?'她能解释为什么有一页空白。':f.took?'上次是你替她写了说明。':'她还没有独自讲过这页。',
 readyZ=zhou?'他能拆开两组不同的分母。':f.helped||f.took?'他带来的新稿还在等你的红笔。':'他还缺一次把话讲完的机会。';
 const rows=[
  ['林禾','本科毕设答辩',readyL,[
   ['让她自己试讲',0,lin?'能独立说明撤回':'先换成公开时刻表'],
   ['你来扮演评委',f.door||lin?1:2,'陪练到能自己回答'],
   ['你整理一份模板',1,'按模板通过，保留教案']]],
  ['小周','应聘实务岗',readyZ,[
   ['让他自己演示',0,zhou?'能当场拆分两列':'先投一份基础简历'],
   ['陪他演一次面试',f.host||zhou?1:2,'亲口讲清两个分母'],
   ['你出具实习评语',1,'按推荐材料投递，留下合作记录']]],
  ['你','晚上六点以前','剩下的时间留给自己。',[
   ['回家吃顿饭',0,'心气 +2，留着家里的约定'],
   ['请同事来听课',1,'课堂记录，备好教学材料'],
   ['把方案交给同事复做',f.group==='team'||f.independent?1:2,'留下一份项目复做报告']]]
 ];
 const choices=rows.map((_,j)=>p.find(i=>Math.floor(i/3)===j));
 const cost=sum(choices.map((i,j)=>i==null?0:rows[j][3][i%3][1]));
 const limit=3+Number(x.extra);
 const issue=cost>limit?'超出 '+(cost-limit)+' 格，换个安排'+(x.five&&!x.extra?'或用五分钟':''):choices.some(i=>i==null)?'每一行选一种安排':'';
 return {lin,zhou,rows,choices,cost,limit,issue};
}
function assignStudio(i,x,z){
 if(i===9&&x.five>0){x.extra=!x.extra;return true;}
 if(Number.isInteger(i)&&i>=0&&i<9){
  const p=x.picks,clear=p.includes(i);
  x.picks=p.filter(n=>Math.floor(n/3)!==Math.floor(i/3));
  if(!clear)x.picks.push(i);
  return true;
 }
 const {lin,zhou,choices,cost,issue}=studioPlan(x);
 if(i!==10||issue)return false;
 const [a,b,c]=choices,L=a===1||a===0&&lin,Z=b===4||b===3&&zhou;
 const note=(L?'林禾说，「我想自己讲那张白纸。」':a===2?'林禾把你的模板夹在讲稿后面。':'林禾找来一摞公开时刻表。')+
  (Z?'小周把两列数分开，收起了你递过去的笔。':b===5?'小周把推荐评语单独装了一个文件袋。':'小周先删掉了那张讲不清的图。')+
  (c===6?' 你赶上了晚饭。家里人还保留着那个习惯，盛汤时给你避开葱花。':'')+(cost<=1?' 空出两个时段，你在操场上慢慢走了两圈。':'');
 const names=choices.map((n,j)=>z.desk.rows[j][3][n%3][0]);
 return chooseLife(z,answer(names.join('、'),'','linTalk',note,[
  {flag:{linOwn:L,zhouOwn:Z,template:a===2,reference:b===5,termHome:c===6,lessonVisit:c===7,replica:c===8},
   lin:L?2:0,zhou:Z?2:0,heart:(c===6?2:-1)+Number(cost<=1),item:[c===6?'一张沾了汤的车票':c===7?'课堂听评记录':'复做报告']},
  cost>3?{five:-1,spend:'多陪一轮试讲'}:{}
 ]));
}
station('termDesk',9,'第一年 · 五月',52,'两把椅子，一张时间表',x=>({
 kind:'clinic',body:'答辩和面试排在同一个周五。你只剩三格答疑时间。你教过的办法，会让他们少占用一格，甚至自己上场。',desk:studioPlan(x),linger:true,on:assignStudio
}));
station('linTalk',9,'第一年 · 答辩日',52,'她把那一页留白了',x=>{
 const f=x.flags;
 const intro=f.linOwn?'林禾主动翻到那一页。「撤回的采访没有进入分析。后来能用的材料，我另写了范围。」':f.template?'她照着模板念完了缺访说明。评委追问时，她看了你一眼。':'她用两张公开时刻表完成了毕设。有人问，等车的几分钟有没有被浪费？';
 return pause(intro+' 屏幕上的图只画了两条路。她把话筒递向台下。',[
  answer('把话筒轻轻推回去',f.linOwn?'给她留一段完整的回答':'她会先说出自己还不知道什么','zhouOffer',
   f.linOwn?'「我总在这里等我姐姐。那几分钟谁都别替我省掉。」她把图例里的「损失」改成了「停留」。':'「我没有问过每个等车的人。」她把「浪费」擦掉，改成了「还不知道」。台下有人跟着低头改了笔记。',
   {lin:1,flag:{linSpoke:true,legend:f.linOwn?'停留':'还不知道'},item:'改过图例的路线图'}),
  answer('请评委换个问法','一起守住边界 · 留下课堂案例','zhouOffer',
   '「只看这张图，我们能说到哪儿？」她说，只能算出到站的时间。下一届的课堂上，你把这句话写在题目最上面。',
   {flag:{classCase:true},item:'一道换了问法的题'}),
  answer('把地图投出来，让大家各画一条路','多留十分钟 · 心气 −1，走进社区的契机','zhouOffer',
   '光是前两排，就有七种回家路线。林禾把地图卷起来。「社区图书馆能借去展一周吗？我只带空白底图。」',
   {heart:-1,lin:1,flag:{blankMap:true},item:'七条回家路的空白底图'})
 ],{speaker:'评委席',quote:'「你怎么知道，站台上的人都想早一点走？」'});
});
station('zhouOffer',9,'第一年 · 招聘会最后一天',50,'简历上有两行空着',x=>{
 const f=x.flags,prepared=f.zhouOwn;
 const from=f.lateZhou?'改投的会议回了信。':f.listMade?'他把那张五问表贴在电脑背面。':f.prompt?'他把分母那一列涂成了蓝色。':'他把电脑转向你。';
 return dialogueBeat(from+(prepared?'小周演示完怎么分开两批问卷，拿到了实践岗的复试机会。':f.reference?'推荐材料递了进去。对方想多看一个他自己做的例子。':'简历过了第一轮，但对方想听他当场拆一张表。')+' 组里的项目也缺人，周五就要报名单。',[
  answer('先把他的周五空出来','他可以赶上复试 · 项目另找人手','termPhoto',
   prepared?'小周讲到第二页时，面试官把笔放下了。「这张表，可以教教我吗？」':'小周没能当场答完。两天后，他把重做的表寄回去，接到了一份试岗邀请。',
   {zhou:2,flag:{zhouPath:prepared?'job':'trial'},item:'一张划掉了名字的值班表'}),
  answer('问他愿不愿意做有报酬的交接','由他自己决定 · 交接后再离组','termPhoto',
   prepared?'他说想去上班，只能讲周四那一场。周五，接手的人拿着他录的演示独立跑通了。':'他说想先跟一轮项目。你们写下了结束的日期和工钱。半个月后，最后一行按时打了勾。',
   {zhou:1,flag:{zhouPath:prepared?'job':'project',passedOn:true},item:'一页写了截止日的分工表'}),
  answer('陪他找一张能公开演示的新表','心气 −1 · 他能带走自己的作品','termPhoto',
   '小周把演示里的名字全换成公交站。两周后，他发来一张工牌照片。背面有五行小字，是自己列的检查清单。',
   {heart:-1,zhou:2,flag:{zhouPath:'job',zhouSample:true},item:'小周的公交演示表'})
 ],{speaker:'小周',quote:'「老师，我想早点工作。我妈一直以为，读到这儿就得接着读下去。」'});
});
station('termPhoto',9,'第一年 · 六月二十日',53,'第一张合照',x=>{
 const f=x.flags;
 const photo=knows(x,'半包山楂片')?'小周把半包山楂塞进你手心。你忽然想起一年级的陆小北。今天这半包，倒是凉的。':'小周把半包山楂塞给你。「拿着吧，照相就知道手往哪儿放了。」';
 return pause('林禾和小周都毕业了。你帮他们把帽穗理好，习惯性地退到镜头外。林禾又跑回来，一把拉住你的袖口。'+(f.zhouPath==='project'?'「交接完了，再站过来一点！」':''),[
  answer('挤到他们中间','把照片放进旧书包','termDirection',photo+' 照片背后，两个人写着「老师的第一届」。',
   {heart:2,item:['第一届的合照','另一半山楂片'],flag:{classPhoto:true}}),
  answer('请路过的保安师傅也一起拍','总替大家拍照的人，这次也在里面','termDirection','师傅匆匆摘了帽子。快门响时，他的帽檐还在往上翘。晚上他把洗好的照片塞到门房玻璃下面。',{item:'门房玻璃下的合影',home:1,flag:{guardPhoto:true}}),
  answer('多拍一张，寄回家','家里人的回音 · 心气 +1','termDirection',
   ['面馆的收银台边多了一张照片。饭点忙，有人把菜单价格压在了你脸上。','家里在倒班表旁钉了张照片。难得两个人同时回了句「看到了」。','外婆问了三次，你旁边的两个孩子都找到地方住没。','爸爸把最厚的一本辞典挪开，空出相框的位置。','搬了几次家一直没挂的钉子，今天有用了。','家里的行李箱打开，照片就露出一角。原来他们也带着你去出差。'][x.family[0]],{item:'寄回家的毕业照',heart:1,home:2,flag:{sentPhoto:true}})
 ],{speaker:'林禾',quote:'「老师，我们是您带的第一届呀。您站中间。」'});
});
const leadChoices=['课程','研究','共建'];
station('termDirection',9,'第二年 · 九月',50,'那门课谁来接',x=>{
 const f=x.flags;
 return dialogueBeat('河岸学院的首聘期还剩两年。期末档案限两份，一份要能看出你教过什么，另一份可以是研究或共同完成的事。这学年只有一间活动室。',[
  answer('试开一门能走出教室的课','把学生的提问做成新课 · 课堂少做一步','termVisitor',
   f.classCase?'你把当年换过问法的那道题搬上黑板。前排问，为什么要替别人决定终点？':'你用粉笔画了两条路。后排有个同学举手，「老师，车几点来？」',{flag:{lead:0}}),
  answer('组一个小组，重做自己最得意的结果','试独立带组 · 项目少做一步','termVisitor',
   f.postdocHandoff?'你和接手的人交换了当年的交接表。两人都在第三步画了个大问号。':f.independent?'你把出站时的独立方法又演示了一次。这回换了台电脑，第三步就卡住了。':'学生说，从第一张表开始，就无法把你的结果重新做出来。你拉来另一把椅子。',{flag:{lead:1}}),
  answer('把教室借给附近的晚班居民','一起画末班车地图 · 共建少做一步','termVisitor',
   f.blankMap?'林禾寄来一卷空白底图。原来的访谈一份也没带过来。':'第一位来的人把椅子翻过来。「帮忙看看，上次是谁往这儿粘了块糖？」',{flag:{lead:2}})
 ],{speaker:'办公室门口',quote:f.termHome?'「周三留着，家里还等你回来吃饭。」':'「冷水壶谁的？如果没人认领，就拿它来浇花。」'});
});
// 旧人来信根据此前的组队、求职、交接和家庭选择变化。各条来信有不同的代价和可借的牌。
function visitLetter(x){
 const f=x.flags;
 if(f.lead===0&&f.linSpoke)return ['林禾','她把写着「'+f.legend+'」的图寄回来了。「这次可以只给这个班看。讲完能把复印件收回来吗？」','投影空白图，请她亲自讲一次','她把地图背面的名字折进去。下课后，教室里少了半盒彩笔。','一页空白图',3];
 if(f.lead===1&&f.liang==='yes')return ['梁敏','「你的第三步我试了两遍，还是不对。周四有空吗？只看公开例子。」','先交换一份可重做的例子','她关了共享屏幕。「我一直记得，你等我自己把那张表打开。」','同门的校对单',0];
 if(f.lead===1&&f.liang==='no')return ['学院平台','梁敏的公函仍旧写着「不开放合作」。校内还有一场匿名复做会，今晚收件。','把材料缩到可以公开的一页','有人在第三行发现单位漏换了。回函没有署名，你把正确的单位补了上去。','匿名校样',0];
 if(f.lead===2&&f.zhouPath==='job')return ['小周','「周四我轮晚班。末班车那张图，能不能也画上临时停靠点？我下班就来。」','下班去和他一起坐一趟','司机指了条冬天才绕行的路。你们把月份写在铅笔线旁边。','冬天的班次表',1];
 if(f.lead===2&&x.bei>0)return ['陆小北','「图上那个站，修路以后挪了。来不来？铺子里还有打气的。」','到旧站看看','你们找到了压在广告纸下的停靠通知。小北背面画了个歪歪扭扭的绿书包。','修车铺的路线图',1];
 if(f.passedOn||f.zhouSample)return ['小周',(f.zhouPath==='project'?'他整理交接旧稿，寄来一份新做的演示。':'他从新单位寄回一份演示稿。')+'开头列着什么可以用、什么不能用。只给这一期的同学演示。','跟他一起把示范重新讲一遍','讲到两个分母时，他停了一下，让最后一排的人先说。','一份有期限的演示',2];
 return ['教务员','「今晚开放最后一间教室。要是还想听听同学怎么说，我把钥匙搁在值班室。」','再听一次学生的意见','一个同学交来一张白纸。背面有字，「能不能下课前五分钟再说一次作业？」','反面的留言',2];
}
station('termVisitor',9,'第二年 · 周四晚上',55,'没来得及关的灯',x=>{
 const [who,q,label,reply,gift,k]=visitLetter(x);
 return pause(q+' 但今天也答应了家里，饭前到。',[
  answer(label,'带回一张「'+skillNames[k]+'」牌 · 心气 −1','termBoard',reply,{heart:-1,item:gift,flag:{guest:{k,gift},zhouPresented:gift==='一份有期限的演示'}}),
  answer('说一声改天，按时回家','心气 +2 · 晚饭后能多出一张牌','termBoard',
   x.flags.termHome?'你刚落座，筷子已经递到了手里。家里人连「今天怎么这么早」都懒得问了。':'你在玄关蹲了很久才脱下鞋。有人拿来一双洗得发白的拖鞋。「回来就快吃，别忙着解释。」',
   {heart:2,home:1,flag:{rested:true}}),
  answer('写好分工，请轮值同事接力','递出工作交接单 · 留下共建记录','termBoard','群里过了很久才回了一个「好」。隔天你照约替对方上了一节早八。',{heart:-1,flag:{cohost:true},item:'签过字的轮值单'},x.flags.group==='team'||x.flags.passedOn?'':'需要入组协作或做过交接')
 ],{speaker:who,quote:'还有一盏灯亮着。'});
});
station('termBoard',9,'第二年 · 学期末',52,'把钥匙交给下一组',x=>{
 const f=x.flags;
 const hand=f.guest||(f.listMade?{k:0,gift:'小周的五问表'}:f.linSpoke?{k:3,gift:'林禾的图例'}:rideGift(x));
 return suitBoard('你把最多的时间留给了「'+leadChoices[f.lead]+'」。这项少走一步。每件办成的事都能装进聘期档案。'+(f.rested?'昨晚休息过，今天多一张牌。':''),
  3+Number(!!f.rested),[
   errand('让后排试讲',4-Number(f.lead===0),'教学 · 获得学生回评',{flag:{termClass:true},item:'试讲前后的两张教案'},{heart:-1},'lin'),
   errand('让新同事复做',4-Number(f.lead===1),'研究 · 项目得到复核',{flag:{termStudy:true},paper:2,item:'第二个人的复做记录'},{}),
   errand('把车站图交班',3-Number(f.lead===2),'共建 · 留下轮值名单',{flag:{termService:true},work:1,item:'交给下一组的钥匙'},{} ,'zhou')
  ],d=>answer('关灯之前','','termFile',
   d[0]?'最后一排的同学站到台前，第一件事是转身把字写大了一倍。':d[1]?'这回别人用自己的电脑也得到了相同结果。':d[2]?'临走有人提醒你，明天换他来开门。':'桌上的东西没有做完。你在日历上圈出下次可以接着干的半天。'),
  {gift:hand});
});
// 用过程里实际获得的材料组成候选集。学生的毕业作品、访谈原件都不进入教师自己的成果栏。
function termPapers(x){
 const s=x.flags,docs=[];
 const add=(kind,title,detail)=>docs.push({kind,title,detail});
 if(s.termClass)add(0,'试讲前后的教案','同学试讲，教案第二版把最后一道例题拆开了。');
 if(s.lessonVisit||s.teach||s.template||s.classCase)add(0,s.lessonVisit?'课堂听评记录':s.classCase?'换过问法的课堂案例':s.template?'空白说明模板':'第一门课的备课本',s.lessonVisit?'同事听了整堂课，附有签过名的建议。':knows(x,'写着「阈」的黄便签')?'黄便签还在，后排说字太小的那一页已改过。':'自己留下的讲义，附有一次修改说明。');
 if(s.termStudy||s.replica)add(1,s.termStudy?'第二个人的复做记录':'院内复做报告','把重做的条件和新发现的差异一起交代清楚。');
 if(s.grant)add(1,'项目进度与申请记录','按里程碑说明本期做过的工作，不作获批证明。');
 if(s.termService||s.cohost)add(2,s.termService?'站点图交接簿':'签过字的轮值单','看得出这一班由谁接手，下一班从哪里继续。');
 if(s.passedOn||s.listMade||s.reference||s.group==='team')add(2,s.passedOn?'有起止日的交接表':s.listMade?'导师组五问自查表':s.reference?'岗位实习指导记录':'导师组协作记录','只提交自己的指导与分工，学生原稿留在他们手里。');
 return docs;
}
function readFileSet(x,p=x.picks){
 const docs=termPapers(x),items=p.map(i=>docs[i]);
 const has=k=>items.some(d=>d.kind===k);
 const need=[...(!has(0)?['一份教学记录']:[]),...(!has(1)&&!has(2)?['一份研究或共建记录']:[])];
 const pass=!need.length,aim=has(1)?'研究':has(2)?'共建':'教学';
 return {docs,items,need,pass,aim};
}
station('termFile',9,'第三年 · 首聘考核',54,'档案袋只能装两份',x=>({
 kind:'folio',body:'河岸学院的约定是一份教学记录，另加一份研究或共建记录。最多交两份。档案不齐也能交，可以申请补评或另选去处。',folder:readFileSet(x),
 on(i,state,z){
  const a=state.picks,files=z.folder;
  if(i===9){
   const selected=files.items.map(d=>d.title);
   if(!a.length&&files.docs.length)return false;
   return chooseLife(z,answer(selected.join('、')||'递交空档说明','','termReply',
    files.pass?'两份都收下了。人事老师把回执翻过来，让你在背面写一句，下一学期想做什么。':'缺的那一栏用铅笔画了个圈。你收到了补评邀请。',
    {flag:{fileSet:selected,firstPass:files.pass,missing:files.need,fileAim:files.aim,renew:files.pass}}));
  }
  if(!files.docs[i])return false;
  if(a.includes(i))state.picks=a.filter(n=>n!==i);
  else if(a.length<2)a.push(i);
  else return false;
  return true;
 }
}));
station('termReply',9,'第三年 · 四月',54,'回执背面的两行字',x=>{
 const s=x.flags;
 if(s.firstPass)return dialogueBeat('首聘考核通过了。你用教学和'+s.fileAim+'两份记录，换来一份续聘邀请。这周五以前要回信。学院说，愿意自己把小组带下去的老师，要有同事复做过的记录，还要有学生能独立试讲或演示。',[
  answer('把信带回去，想好再签','去留由你决定','termChoice','新课表上，还没有人替你写下名字。')
 ],{speaker:'办公室电话',quote:'「先别急着签。你自己想留下来做什么？」'});
 return dialogueBeat('首轮待补。缺'+s.missing.join('和')+'。河岸学院愿意续开一学年，给你一次补评机会。河岸社区也在招实践课负责人。',[
  answer('接受一年的补评期','再排三格 · 把缺的那件事做完','termReturn','你把需要补的那一栏摊在桌上。',{flag:{extension:true}}),
  answer('不再等下一轮','放弃补评 · 认真安排交接和新工作','termChoice','回信发完，早晨七点的闹钟还在重复。你把它往后拨了半小时。',{flag:{declineReview:true}})
 ],{speaker:'同事给你留了张纸条',quote:'「那门早八，我可以跟你对调一次。」'});
});
// 补评页面、提示条和送审共用一份缺项判定，休息也可以提交，但会显示后果。
function reviewGaps(x,p=x.picks){
 return x.flags.missing.filter(need=>need==='一份教学记录'?!p.includes(0):!p.includes(1)&&!p.includes(2));
}
station('termReturn',9,'补评年 · 三个下午',50,'缺的那一栏',x=>{
 const s=x.flags;
 return timePlan('还缺'+s.missing.join('和')+'。去年通过的部分可以保留。只剩这三个下午，仔细看每件事会留下什么。',3,[
  planItem('和同事互听两次课','补教学 · 形成新旧教案对照',2),
  planItem('请新组独立复做一次','补研究 · 留下一份复做记录',s.independent?1:2),
  planItem('把实践课交给社区试讲','补共建 · 新老师签收了活动册',1),
  planItem('给自己留一个周五','心气 +2 · 不产生评审材料',1)
 ],p=>{
  const pass=reviewGaps(x,p).length===0,added=p.filter(i=>i<3).map(i=>['新旧教案对照','新组的复做记录','社区活动册签收单'][i]);
  return answer('补评 · '+(added.join('、')||'留了一个周五'),'','termChoice',
   pass?'这次通过了。四年前拿到钥匙时，你都没发现楼下那棵树也开花。':'补评仍未通过。学院把交接排到了七月，社区那边也发来了两个岗位的说明。',
   {flag:{renew:pass,supplement:added},item:added,heart:p.includes(3)?2:0});
 },{button:'递交补评',linger:true,tip:p=>{
  const left=reviewGaps(x,p);
  return !p.length?'按缺项补做，已经通过的记录会保留。':left.length?'还缺'+left.join('和')+'。现在交将不续聘。':'已补齐，提交后会收到续聘邀请。';
 }});
});
function canLead(x){
 const s=x.flags;
 return !!(s.renew&&(s.termStudy||s.replica||s.supplement?.includes('新组的复做记录'))&&(s.linOwn||s.zhouOwn||s.zhouSample||s.zhouPresented));
}
const termJobs={
 teach:['河岸学院 · 青年教师','下课铃响以后','第二聘期的第一堂课，你把讲台上的粉笔盒放到了最后一排。'],
 lab:['河岸学院 · 青年教师与课题组负责人','第三把钥匙','组里的第三把钥匙挂在门口。谁先到，谁来写第一个问题。'],
 town:['河岸社区 · 实践课负责人','下车就是教室','新教室设在社区图书馆。半面窗都是公交站，讲到一半还能听见人报站。'],
 city:['城市交通站 · 公众教育专员','第十七站','第一次跟完末班车，你把一块能擦写的路线板挂在了候车室。']
};
station('termChoice',9,'回信截止日 · 16:25',55,'这次，要不要留下来',x=>{
 const s=x.flags;
 const offer=(id,label,hint,note)=>answer(label,hint,'termKeys',note,{set:{job:termJobs[id][0]},flag:{termChoice:id}});
 const list=s.renew?[
  offer('teach','续聘，把那门课教下去','留在学院 · 和导师组继续带学生','你删掉了教学日历里一条老规矩。「迟到的人先说原因」改成了「进来有位置」。'),
  {...offer('lab','留下独立带组','自定小组节奏 · 接下带人的责任','第一份组内约定只有一页。第一行是「怎样拒绝一件做不完的事」。'),lock:canLead(x)?'':'需要复做记录，还要有人能独立试讲或演示'}
 ]:[];
 list.push(offer('town','去社区办一门长期实践课',s.renew?'谢绝续聘 · 交回钥匙':'带着课程经验去新教室','图书馆的人问黑板要多大。你说，能让最后一排看清就行。'));
 if(!s.renew||s.lead===2)list.push(offer('city','去公交站做公众教育','离开学院 · 重新走一遍老路线','你在新工牌背面画了两条线，一条过桥，一条穿巷。'));
 return pause((s.renew?'续聘书已经摆到你面前。':'这次不续聘，学院会安排共同导师接手。')+'窗外正好有一辆 16 路靠站。下一学年，你希望别人在哪儿找到你？',list,
  {speaker:'小周发来一张照片',quote:'「老师，那天你给我空出来的椅子，还在吗？」'});
});
station('termKeys',9,'交接那天 · 傍晚',55,'多留一双筷子',x=>{
 const s=x.flags,stay=['teach','lab'].includes(s.termChoice);
 const hand=stay?'你把备用钥匙交给轮值同事。':'核对完最后一项，你把名册交还共同导师，钥匙落进铁盒里，响了两声。';
 const paper=s.listMade?'那张五问表':s.linSpoke?'你写的提问示例':'一沓空白便签';
 const bridge=stay?'第二聘期 · 职称与团队':x.returnTerm?.at==='last'?'翻回原来的结尾':'回到自己的日子';
 const next=stay?'rankDoor':'homecoming';
 return pause(hand+' 已经毕业的两个人约你去校门口吃卤味。小周把青椒全拨到自己碗里。林禾从筷筒里多抽了一双，放到你平时坐的位置。',[
  answer('把凳子拉过来，跟他们吃完','留到末班车 · '+bridge,next,
   '你刚说「下次交稿」，两个人就笑了。「老师，我们已经毕业了。」这一顿饭，谁也没打开电脑。',{flag:{termTable:true},item:'三个人的卤味小票',heart:2}),
  answer('把'+paper+'留给下一届','交给共同导师 · '+bridge,next,
   '等车的时候，有人从楼上喊你。「老师，您忘了拿包！」你往回跑。第一次有人替你按住电梯。',{flag:{termGift:true},item:'交接簿的最后一页'}),
  answer('接起家里的电话，先往车站走','回家过周末 · '+bridge,next,
   knows(x,'另一半山楂片')?'你从口袋里摸到另一半山楂片。电话那头没有催，只问了一句，「这次换我来接你，好不好？」':'电话里有筷子碰到碗沿的声音。对方没挂，你也没挂。你们听着彼此走了五分钟。',{flag:{termCall:true},home:2})
 ],{speaker:'林禾',quote:'「等您一会儿怎么了？我们又不赶这班。」'});
});
function termPeople(x){
 const s=x.flags;
 const a=s.linSpoke?'林禾在社区调研站带实习生。遇到不愿回答的问题，她会自己把笔放下。':s.blankMap?'林禾把空白地图铺在图书馆，每周有人来加一条线。':'林禾去了公共资料室。她把每张图的适用范围写在最上面。';
 const b={job:'小周上班了。临近下班收到的那份表，他决定明早再看。',trial:'试岗期结束，小周留在了实践岗。他说，面试时那张没答完的表现在会讲了。',project:'小周按约定结束了项目。接手的人第一次自己跑通时，他已经坐上回家的车。'}[s.zhouPath];
 return [a,b];
}
function termResult(x){
 const s=x.flags;
 const review=s.firstPass?'首聘通过':s.declineReview?'选择不参加补评':s.renew?'补评通过':'补评后未续聘';
 return {首聘:review,送审:s.fileSet,补评材料:s.supplement||[],续聘邀请:s.renew,接受续聘:['teach','lab'].includes(s.termChoice),首聘去向:termJobs[s.termChoice][0],去向:x.job,学生去向:termPeople(x),...(x.career?.finalRole?{职称与团队:careerCopy(x)}:{})};
}
