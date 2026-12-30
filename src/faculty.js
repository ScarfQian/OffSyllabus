"use strict";
// 河岸学院的两轮职称评价与课题组岗位分开记录。职业项目经费只用校内额度，与个人零钱分账。
const ranks=['讲师','副教授','教授'];
const tracks=['教学为主','教学科研'];
const groupMembers=[
 {key:'tang',name:'唐穗',post:'硕士生',request:'我能跑现场，想试着给别人上一次课。',skill:[2,0,1],wish:2},
 {key:'chuan',name:'赵川',post:'硕士生',request:'我会核表，想亲自走一趟夜班路线。',skill:[1,2,0],wish:0},
 {key:'ren',name:'任青',post:'青年同事',request:'课我来上过了。能把核验方法教给我吗？',skill:[0,1,2],wish:1}
];
const groupTasks=['跑现场','独立核验','试讲新课'];
const dutyOf=(x,key)=>x.career?.[key];
const postName=(rank,role)=>'河岸学院 · '+ranks[rank]+(role==='lead'?' · 课题组负责人':role==='share'?' · 共同指导':role==='handover'?' · 课程教师':'');
const carryPost=(x,add,set={})=>({set:{career:{...x.career,...add},...set}});
const inOffice=(id,chapter,time,image,title,read)=>station(id,9,time,image,title,x=>({chapter,...read(x)}));
const rankAim=x=>dutyOf(x,'track')===0?2:1;
const hired=x=>['teach','lab'].includes(x.flags.termChoice);
// 直达只注明开场条件，不给玩家补写并未做过的选择。
const secondTermStarts=[
 ['共同指导的讲师','教案已改过两轮。先和同事带学生，也能再申请主持项目。'],
 ['刚接手小组的讲师','研究已由同事复做。你是负责人，职称还要另行申请。']
];
function beginSecondTerm(i,seed){
 beginTerm(i===1?1:0,seed);
 const x=g.life,alone=i===1,s=x.flags;
 const termChoice=alone?'lab':'teach';
 Object.assign(s,{termChoice,renew:true,firstPass:true,teach:true,secondStart:true,
  termClass:!alone,termService:!alone,termStudy:alone,linOwn:true,linSpoke:true,legend:'停留',zhouPath:alone?'job':'trial',
  zhouOwn:alone,group:alone?'solo':'team',termTable:true,lead:alone?1:0});
 s.fileSet=[0,alone?1:2].map(k=>termPapers(x).find(d=>d.kind===k).title);
 x.job=termJobs[termChoice][0];x.tang=x.chuan=x.ren=0;x.lin=3;x.zhou=alone?3:1;
 x.items.push('第一届的合照','三个人的卤味小票');
 x.story=[{id:'secondStart',time:'第二聘期 · 九月',part:9,image:56,title:'章节直达 · 职称与带组',label:secondTermStarts[i][0],note:'前情设定，首聘已通过。林禾和小周已经毕业，你回到河岸学院。',changes:[]}];
 arrive(x,'rankDoor');
}
inOffice('rankDoor','评职称','第二聘期 · 九月',56,'在名字前面，还是后面',x=>{
 const s=x.flags;
 const call=s.termTable?'翻开工牌套，第一届学生那晚的卤味小票还在。':s.termCall?'上学期回家以后，冰箱里总放着你爱吃的那碗菜。':'下一届把你留的那页纸贴到了办公室墙上。';
 const enter=track=>answer(tracks[track]+'型',track?'改一门课，再让外组把方法做一遍':'改一门课，再请隔壁班试一学期','rankPlan',
  track?'你把旧电脑里叫「最终版」的文件夹打开。里面还有三个最终版。':'你翻到后排同学交的匿名纸条。上面只有一句，「老师，这次我看清了。」',
  carryPost(x,{track,project:projectKey(x),rank:0,hadGroup:s.termChoice==='lab'}));
 return dialogueBeat(call+' 这一年要带一个新生班。到学年末，学院评副教授，你可以拿一件亲手做过的事跟同行谈。'+(s.termChoice==='lab'?'你已经接下了小组，评审结果不会撤走你的钥匙。':'你和导师组一起带人，之后还能申请自己主持。'),[enter(0),enter(1)],
  {speaker:'人事处 · 河岸学院',quote:'「现在填的是岗位类型。项目负责人那一栏在另一张表上。」'});
});
function rankNeeds(x,p){
 const aim=x.career.track?2:1;
 return [0,aim].filter(i=>!p.includes(i)).map(i=>['课程改版','跨班试用','外组复做'][i]);
}
inOffice('rankPlan','评职称','班主任这一年',56,'倒数第二排的空座位',x=>{
 const f=x.flags,t=x.career.track;
 const lesson=f.termClass||f.lessonVisit||f.classCase||f.supplement?.includes('新旧教案对照');
 const outside=f.termStudy||f.replica||f.supplement?.includes('新组的复做记录');
 return timePlan('班里有个学生总把过道边的椅子挪开。聊过才知道，同桌的轮椅拐弯时，刚好差这半个身位。带班和家访的时间已经留好。四个下午，准备'+tracks[t]+'型的代表作。',4,[
  planItem('把这门课重新上一遍',(f.lineWork===1?'游然的空白席签 · 少一格':lesson?'旧教案省一格':'要两格')+' · 留下改版前后的作业',(lesson?1:2)-Number(f.lineWork===1)),
  planItem('请隔壁班试用一学期','教学为主 · 让另一位老师照教案上课',f.termService||f.cohost?1:2),
  planItem('请外组复做一次','教学科研 · '+(outside?'有旧说明，少用一格':'整理说明和例子'),outside?1:2),
  planItem('带任青独自开一次组会','留下带组经历，能直接申请主持'),
  planItem('写一份启动经费申请','下一次分工多一份额度，可和上期结余合用'),
  planItem('陪家里人去配眼镜','心气 +2 · 记住家人的新度数')
 ],p=>{
  const missing=rankNeeds(x,p);
  return answer('整理这一学年的材料','','rankPanel',
   (p.includes(5)?'家里人戴上新眼镜，第一句话是「你白头发这么多啦？」':'开学时挪开的那把椅子，期末已经不用搬了。你和班委一起调了座次，留了条宽过道。')+
   (missing.length?' 还缺'+missing.join('和')+'。':' 带班考核合格，代表作有了可核对的底稿。'),
   [carryPost(x,{missing,prepared:p.includes(3),grant:p.includes(4),glasses:p.includes(5),rankWork:p}),{item:'一学年的班主任记录',heart:p.includes(5)?2:0,home:p.includes(5)?1:0}]);
 },{button:'走进同行评议',linger:true,tip:p=>rankNeeds(x,p).length?'本轮还缺'+rankNeeds(x,p).join('和')+'，可先听反馈。':'准备齐了。剩下的时间自己选。'});
});
inOffice('rankPanel','评职称','学年末 · 同行评议',56,'这句话是谁说的',x=>{
 const a=x.career,t=a.track,missing=a.missing.length;
 const name=t?'第三方复做报告':'隔壁班的试用记录';
 const response=missing?'说明进度，带着反馈再来一次':t?'打开复做记录，讲清你改过的那一步':'对照两个班的作业，说明哪些改变有效';
 const success=t?'你把自己写的步骤和外组发现的例外分别圈出来。「这份结果只到这三个站。」评委请你把那一页留下。':'你把那句「全班都听懂了」删了。后排这次多交了四份独立作业，其中一份，还是画错了方向。';
 return pause((missing?'还差'+a.missing.join('和')+'。这次可以预审，等下一轮再申报。':'桌上是课程改版和'+name+'。评委合上获奖证书，指着代表作问你。'),[
  answer(response,missing?'留到下一年补做':'说明自己的贡献和证据范围 · 本轮可通过',missing?'rankAgain':'groupOffer',
   missing?'同行给你夹了张小纸条，写着下个学期可以借到的教室和时间。':success+' 学期末，学院聘你为副教授。人事系统里那张一寸照，还是讲师第一年拍的。',
   missing?carryPost(x,{review:'预审缺项'}):[carryPost(x,{rank:1,review:'本轮晋升副教授'},{job:postName(1,a.hadGroup?'lead':'share')}),{item:'副教授聘书'}]),
  answer('先讲整个团队做了什么','个人贡献还要补充 · 延后一轮','rankAgain','投影上是组里十二个人的名字。「大家都做得好。你做的那部分，能带我们再走一遍吗？」',carryPost(x,{review:'待说明个人贡献'})),
  answer('先留在讲师岗','腾出这一年 · 带完下一组再申报副教授','groupOffer','你把教室借给了同事。开学时，一个学生给你留了倒数第二排靠过道的座位。',[carryPost(x,{review:'本轮暂缓申报'}),{heart:2}]),
  ...(lifeGift(x,1,8)?[answer('表达 · 回到黑板前，请同行再问一题',missing?'约到场地 · 次年复评多一个下午':'加开一轮示范，获得独立带教记录 · 心气 −1',missing?'rankAgain':'groupOffer',
   missing?'你演示了卡住的那一步。一位老师留下教室号。「周三有空，你来，咱们一起试。」':'同行扮成旁听生，让你从头讲第二遍。你把讲台让给一位刚入职的老师，听她说完自己的办法。学期末，你收到副教授聘书。',
   missing?carryPost(x,{review:'预审缺项',liveReply:true}):[carryPost(x,{review:'现场示范晋升副教授',rank:1,liveReply:true,prepared:true},{job:postName(1,a.hadGroup?'lead':'share')}),{heart:-1,item:'副教授聘书'}])]:[])
 ],{speaker:'外校同行',quote:t?'「别人照着做，在哪一步得到了不一样的结果？」':'「改了这门课以后，怎么知道后排的学生也学会了？」'});
});
const rankFixes=[
 ['课程改版','重上一节卡住的课','保留两版作业，标出改动'],
 ['跨班试用','请隔壁班照教案上课','到别的教室听一学期，收回匿名作业'],
 ['外组复做','带底稿去隔壁学院','请对方独立核算，把差异记下来'],
 ['个人贡献','和合作者当面对过分工','只签自己做过的那部分']
];
function firstDefects(a){
 return [...a.missing,...(a.review==='待说明个人贡献'?['个人贡献']:[])];
}
inOffice('rankAgain','评职称','次年 · 开学排课',54,'那张纸条没有扔',x=>{
 const a=x.career,needs=firstDefects(a),more=a.liveReply;
 const left=p=>needs.filter(title=>!p.some(i=>rankFixes[i]?.[0]===title));
 return timePlan('上次预审还缺'+needs.join('、')+'。'+(more?'上回追问时约到了试听教室，多腾出一个下午。':'今年留给改课的时间只够把缺项补齐。')+'任青要试讲，家里也想等你吃顿早饭。',needs.length+Number(!!more),[
  ...rankFixes.map(([n,label,why])=>planItem(label,n+' · '+why,1,'',needs.includes(n)?'':'这一项已有记录')),
  planItem('去听任青第一次试讲','获得共同带课的经历，之后可直接独立主持'),
  planItem('陪家里人去吃一顿早饭','心气 +2 · 带一份热豆浆回来')
 ],p=>{
  const gap=left(p),pass=!gap.length;
  const reply=pass?'评委问起去年没做成的那一件。你把两年的记录同时打开。公示结束后，院办通知你去领副教授聘书。':'你合上材料袋。还差'+gap.join('和')+'，先留在讲师岗。下一轮照样能带学生。';
  return answer(pass?'用新记录重新答辩':'这一次先留在讲师岗','','groupOffer',
   (p.includes(4)?'任青在讲台上站稳了。':p.includes(5)?'你们坐在老街口吃了两根油条。':'')+reply,[
    carryPost(x,{rank:Number(pass),prepared:a.prepared||p.includes(4),review:pass?'次年复评晋升副教授':'复评暂缓',reapplied:pass,
     rankRepair:p.filter(i=>i<4).map(i=>rankFixes[i][0]),stillMissing:gap},{job:postName(Number(pass),a.hadGroup?'lead':'share')}),
    {heart:(p.includes(5)?2:0)-Number(pass),home:Number(p.includes(5)),item:pass?'副教授聘书':p.includes(5)?'一杯热豆浆':null}
   ]);
 },{unit:'个下午',button:'确认今年的安排',linger:true,tip:p=>left(p).length?'还差'+left(p).join('、')+'，确认后继续任讲师。':'反馈已逐项回应。答辩用 1 点心气，复评可通过。'});
});
// 组长岗位的交接与职称没有自动对应关系。
function teamAppointment(x,lead){
 const a=x.career;
 return carryPost(x,{role:lead?'lead':'share',wasLead:a.hadGroup||lead,budget:4+Number(!!a.hadGroup)+Number(!!a.grant)},
  {job:postName(a.rank,lead?'lead':'share'),tang:1,chuan:1,ren:a.prepared?2:1});
}
inOffice('groupOffer','组队','新学年 · 九月',57,'钥匙一直在你手里吗',x=>{
 const a=x.career,ready=a.hadGroup||a.prepared||canLead(x);
 const options=[];
 if(ready)options.push(answer(a.hadGroup?'继续独立带组':'申请主持，自己带组','独立负责项目、分工和指导','staffMeet','院办把项目章交给你。经办人指了指背面的小字，「用一次，登记一次。」',teamAppointment(x,true)));
 else options.push(answer('和任青试带一学期','练习独立分工，期末可接手','pilotGroup','你们先把会上谁负责回答哪一个问题写清楚。'));
 options.push(answer(a.hadGroup?'把主持工作交给任青，自己带课':'留在课程组，共同指导','任青主持项目，你负责带学生和课程','staffMeet','任青把两个工位挪到窗边。「你带他们上课，我负责对接'+projectOf(a).site+'。周四各自带回一件没办好的事。」',teamAppointment(x,false)));
 return dialogueBeat('你的职称是'+ranks[a.rank]+'。社区请大家'+projectOf(a).aim+'。'+(a.hadGroup?'你是上一轮的负责人，可以继续，也可以交接。':ready?'上一次带人的记录让学院愿意交给你一个项目。':'想独立主持，还缺一次把分工交出去的经历。'),options,
  {speaker:'任青 · 隔壁办公室',quote:'「'+projectOf(a).name+'，我也想学着自己核一次。」'});
});
inOffice('pilotGroup','组队','试带 · 期末',57,'谁把门打开了',x=>pause('前两次你忙着回答每一个问题。第三次，你把议程交给任青，她记下结论和还没把握的地方。最后一周，你晚到了十分钟，讨论已经开始了。',[
 answer('把轮值表交回学院，申请独立主持','试带完成 · 独立带组','staffMeet','审批表上，第一责任人一栏换成了你的名字。',teamAppointment(x,true)),
 answer('请任青主持，我继续带课程','试带完成 · 共同指导','staffMeet','你们换了两支颜色不同的笔，在日历上标出各自的空课。',teamAppointment(x,false))
]));
inOffice('staffMeet','组队','第一次碰头',57,'今晚，谁来召集大家',x=>dialogueBeat('「'+projectOf(x.career).name+'」要'+projectOf(x.career).reason+'。经费由学院另列。先选一人召集大家，谁来召集，谁就多一次准备机会。三个人都能参加。',groupMembers.map((m,i)=>
 answer(m.name+' · '+m.post,x.career.project&&i===1?'我会核表，想跟社区居民一起跑现场。':m.request,'groupTerms',m.name+'先拿到了'+projectOf(x.career).first+'。',carryPost(x,{convener:i}))),
 {speaker:x.career.role==='lead'?'你主持项目':'任青主持项目，你带课程',quote:'轮值召集人负责提前准备，在分到的工作上多走 1 格。'}));
inOffice('groupTerms','项目经费','排班以前',54,'最后一个签字的人',x=>{
 const a=x.career;
 const base={ceiling:a.budget,threshold:3,earmark:-1};
 if(a.role==='lead')return dialogueBeat('街道又来了一封信，想让另一所学校也试一遍这门课。追加经费和第二个班绑在一起。你现在是项目负责人，承诺的交付要由你签字验收。',[
  answer('先做好原来这一班','可调配 '+a.budget+' 份 · 每项准备 3 格','teamWall','你把第二所学校的来信夹进下学期的文件袋。',carryPost(x,{...base,scope:'一班试点'})),
  answer('接下第二班，再争取一份经费','可调配 '+(a.budget+1)+' 份 · 试讲要 4 格','teamWall','你在两份不同的课表上圈出了同一天。',carryPost(x,{...base,scope:'跨校试讲',ceiling:a.budget+1,budget:a.budget+1,threshold:4}))
 ],{speaker:'学院财务室',quote:'「交通、核验、试讲，都走项目账。自己的零花钱请收好。」'});
 const fix=j=>answer(j===1?'请她先订核验场地':'商量改成先借试讲设备',groupTasks[j]+'先得 1 格 · 其余 '+(a.budget-1)+' 份一起排','teamWall',
  '任青签了预订单。「这笔不用再排了。剩下几份，咱俩一起看。」',carryPost(x,{...base,scope:'任青预付 · '+groupTasks[j],earmark:j,budget:a.budget-1}));
 return dialogueBeat('这次项目由任青主持。她准备先付一份场地费，你可以和她商量把这一份放到哪儿。预订后不能退，余下经费由你拟一份分工建议，最终由她核对签字。',[fix(1),fix(2)],
  {speaker:'任青',quote:'「楼上机房和楼下阶梯教室，只能先订一间。」'});
});
// 排班墙。0～8 是三项工作与三个人的配对，9～11 为经费份数，15～17 为一次陪练。
function teamSheet(x,p=x.picks){
 const a=x.career;
 const jobs=groupTasks.map((title,j)=>{
  const pick=p.find(i=>i>=j*3&&i<j*3+3);
  const id=pick==null?-1:pick%3,who=groupMembers[id];
  const grant=p.filter(i=>i===j+9).length,coach=p.includes(j+15);
  const skill=who?who.skill[j]+Number(a.convener===id):0;
  const prepaid=Number(j===a.earmark),need=j===2?a.threshold:3;
  const prop=Number(j===2&&lifeGift(x,3,8));
  const work=skill+grant+Number(coach)+prepaid+prop;
  return {j,title,id,who,grant,coach,skill,need,prepaid,prop,work,ready:!!who&&work>=need,wish:who?.wish===j};
 });
 const left=a.budget-sum(jobs.map(t=>t.grant)),staffed=jobs.every(t=>t.id>=0);
 const short=jobs.findIndex(t=>!t.ready);
 const risk=!staffed?-1:short>=0?short:(x.origin+a.convener+jobs[0].id)%3;
 return {jobs,left,staffed,risk,coaching:jobs.findIndex(t=>t.coach),count:jobs.filter(t=>t.ready).length};
}
function planTeam(i,x,z){
 const p=x.picks,d=z.sheet;
 if(!Number.isInteger(i)||i<0||i>18)return false;
 if(i<9){
  const j=Math.floor(i/3),member=i%3;
  const old=d.jobs[j].id,from=d.jobs.findIndex(t=>t.id===member);
  x.picks=p.filter(k=>k>=9||(Math.floor(k/3)!==j&&k%3!==member));
  if(old!==member){
   x.picks.push(i);
   if(old>=0&&from>=0)x.picks.push(3*from+old);
  }
  return true;
 }
 if(i<12){
  if(!d.left||d.jobs[i-9].grant>=3)return false;
  p.push(i);return true;
 }
 if(i<15){
  const at=p.indexOf(i-3);
  if(at<0)return false;
  p.splice(at,1);return true;
 }
 if(i<18){
  if(!x.five&&x.flags.lineWork!==3)return false;
  x.picks=p.filter(k=>k<15);
  if(!p.includes(i))x.picks.push(i);
  return true;
 }
 if(!d.staffed||d.left<0||d.coaching>=0&&x.five<1&&x.flags.lineWork!==3)return false;
 const crew=d.jobs.map(t=>t.id),funds=d.jobs.map(t=>t.grant),done=d.jobs.map(t=>t.ready);
 const loose=d.jobs.filter(t=>!t.ready).map(t=>t.title);
 const picked=d.jobs.filter(t=>t.wish).map(t=>t.who.name);
 // 突发事件优先找尚未准备好的环节，同样的开局和排班能重现同一晚。
 const risk=d.risk;
 const fx=[carryPost(x,{crew,funds,done,risk,reserve:d.left,coach:d.coaching}),{item:'签过字的排班表'}];
 if(d.coaching>=0&&x.flags.lineWork===3)fx.push({item:'高远帮你腾出的陪练时段'});
 else if(d.coaching>=0)fx.push({five:-1,spend:'陪'+d.jobs[d.coaching].who.name+'练习'+groupTasks[d.coaching]});
 for(const t of d.jobs)if(t.wish||t.coach)fx.push({[t.who.key]:1});
 return chooseLife(z,answer(d.jobs.map(t=>t.who.name+' · '+t.title+' '+t.grant+' 份').join('，'),'','rainCall',
  (picked.length?picked.join('、')+'领到了自己一直想试的工作。':'三个人对着分工表，各自领了一把钥匙。')+
  (loose.length?' 还没准备好的是'+loose.join('、')+'。':' 三处都准备好了。')+' 留下 '+d.left+' 份机动经费。',fx));
}
inOffice('teamWall','独立带组','项目第一周',57,'让谁先试一次',x=>({
 kind:'roster',chapter:x.career.role==='lead'?'独立带组':'共同指导',sheet:teamSheet(x),linger:true,on:planTeam,
 body:'每件事派一人。每花一份经费多 1 格。'+(x.career.earmark>=0?'任青已给「'+groupTasks[x.career.earmark]+'」预付 1 格。':x.career.threshold===4?'你接了第二班，试讲需要 4 格。':'每项准备好 3 格就能出发。')+' 选已上岗的人会换岗，经费和陪练留在原任务。'
}));
const rainProblems=[
 ['末班车改站了','小满桥的电梯停了，末班车在桥那头。有人推着婴儿车往回走。原来的图，把上楼梯当成了唯一一条路。','坐下一班车把坡道走完','无障碍绕行图'],
 ['对不上的是星期天','两张表差了七分钟。周日的夜班车少开了一趟，核验稿还在用工作日的间隔。','把两个日期的车次重新对一遍','分开标注的周末班表'],
 ['最后一排说看不清','雨声把教室里的话盖住了。后排举起一张白纸，在上面画了个大大的问号。投影上两条线的颜色几乎一样。','给两条路补上不同的线形，回到后排试读','给后排的双色线稿']
];
inOffice('rainCall','项目现场','第一场秋雨 · 20:45',58,'电话响在汤刚盛好的时候',x=>{
 const a=x.career,j=a.risk,m=groupMembers[a.crew[j]],[title,text,fix,item]=(projectOf(a).rain||rainProblems)[j];
 const next=a.role==='lead'?'projectSign':'creditPage';
 const resolve=(how,alone,cost=0,waive=false)=>{
  const done=a.done.slice();done[j]=true;
  return [carryPost(x,{done,reserve:a.reserve-cost,storm:how,rescue:alone?j:-1}),{item,heart:alone?-2:cost||waive?0:-1,[m.key]:alone?0:1}];
 };
 const favor=projectReady(x);
 const options=[];
 if(lifeGift(x,2,8))options.push(answer('执行 · 对调上岗和复核的时段','不花机动经费 · 当班人独立处理',next,
  '你把空出的半小时写进轮值表。'+m.name+'带大家'+fix+'。你回到桌边，汤还热着。',resolve('调班复核',false,0,true)));
 if(x.flags.lineWork===2)options.push(answer('翻沈茵的现场图，照分工找人','有当晚的署名记录 · 不用改期或追加钱',next,
  m.name+'联系到图上的两位值班员，一起'+fix+'。沈茵回了一张照片，纸的边缘多了两人的名字。',resolve('署名复查',false,0,true)));
 if(favor)options.push(answer(favor[0],favor[1]+' · 保留经费与心气',next,
  favor[1]+'。'+m.name+'自己'+fix+'。收工前，你们把每个人做过的事写在同一张纸上。',resolve('旧识协助',false,0,true)));
 return pause(text+' '+m.name+'在群里问，谁能一起去？手里还剩 '+a.reserve+' 份机动经费。',[
  answer('给'+m.name+'拨一份机动经费','支出 1 份 · 由当班人负责复核',next,m.name+'约来同行，'+fix+'。回信很短，「我知道哪里出错了。」',resolve('当班人复核',false,1),a.reserve?'':'事先没有留机动经费'),
  answer('改期，让当班的人带着大家再来一次','延后一周 · 心气 −1 · 留下一次独立练习',next,'下周，'+m.name+'带大家'+fix+'。等所有人都试过一遍，才把文件名里的「草稿」两个字删了。',resolve('延后一周',false)),
  answer('我现在去，你们都回家','如期完成 · 心气 −2 · 这次由你收尾',next,'你赶到现场，'+fix+'。回去时桌上留了一碗汤，碗底压着张纸，「别连勺一起放进微波炉。」',resolve('本人补位',true)),...options
 ],{title,speaker:m.name+' · '+groupTasks[j],quote:a.done[j]?'「准备时没遇到这个，原先的办法还行吗？」':'「上周没排够的那一格，现在缺上了。」'});
});
inOffice('projectSign','负责人签字','公开汇报前',54,'这份报告，你签不签',x=>{
 const a=x.career,left=groupTasks.filter((_,j)=>!a.done[j]);
 const first=left.length?'只签确认过的部分':'签下全部三项';
 return dialogueBeat('验收表抬头写着你的名字。'+(left.length?'还没完成「'+left.join('、')+'」。未完成的工作只能列入待办。':'三项都已核过，合作学校想让你再带他们独立试一次。'),[
  answer(first,'本周归档 · 保留一个晚上','creditPage','你用尺子划线，把已交付和还在做的事分开。签字上面，三个人的分工各占一行。',[carryPost(x,{signer:'本人',signature:first}),{heart:1}]),
  answer(left.length?'把验收延后一周，组织补做':'多留一周，请伙伴轮流复核','心气 −2 · 全部完成再签 · 带教多一次行动','creditPage',
   '你约了两次小会。整份表由下一位同事试过再签。最后一页多了三种颜色的校对笔迹。',[carryPost(x,{signer:'本人',signature:'延期复核后签字',done:[true,true,true],extraClass:true}),{heart:-2}])
 ],{speaker:'任青',quote:'「这回得你自己决定。我可以陪你一起对。」'});
});
inOffice('creditPage','团队分工','开学后的第三个月',57,'签字前再看一遍',x=>{
 const a=x.career,person=groupMembers[a.crew[a.risk]];
 const report=(speaker,story,fx)=>{
  const j=groupMembers[speaker].wish,late=!a.done[j],done=a.done.slice();
  done[j]=true;
  return answer(['让唐穗先讲，她一直在等这个机会','把现场报告交给赵川','请任青带一场公开复核'][speaker],
   (late?'先补完草稿 · 心气 −1 · ':'')+groupTasks[j]+'少一步','handoffTable',
   (late?groupMembers[speaker].name+'和你用周末补齐了「'+groupTasks[j]+'」的底稿。':'')+story,
   [carryPost(x,{speaker,done,signer:a.role==='lead'?'本人':'任青',lateReport:late}),fx,late?{heart:-1}:{}]);
 };
 return dialogueBeat((a.role==='share'?'任青验收了完成的部分。':'')+'活动册样稿只排得下一个人的名字。'+person.name+'把那天的记录摊在桌上。'+(a.rescue>=0?'收尾的确是你做的，前面那几页却有三种笔迹。':'雨夜最后那次核验，是团队成员自己完成的。')+' 你们和编辑商定另附一页分工，并请每个人看过再印。还有一场公开汇报，交给谁？',[
  report(0,'她把开场的「各位专家」划掉，写下「'+['坐末班车的人','来夜间挂号的人','下班后来看字幕的人','四点五十刚睡着的人'][a.project||0]+'」。',{tang:1,item:'写清分工的活动册'}),
  report(1,'你们把汇报排在面试前一天。他把现场画过的那张纸折了三折，塞进了简历袋。',{chuan:1,item:'署过名的现场报告'}),
  report(2,'她在台上算错了一行，擦掉重来。下课之后，来问这一行的人最多。',{ren:1,item:'共同核对的勘误页'})
 ],{speaker:'编辑的回信',quote:'「每个人都确认过了。那天晚上，替大家把灯留到最后的师傅叫什么？」'});
});
const dutyGifts=['唐穗的试讲稿','赵川的现场笔记','任青的勘误表'];
function independentWork(a){
 return groupMembers.map((m,i)=>a.crew[m.wish]===i&&a.done[m.wish]&&a.rescue!==m.wish);
}
inOffice('handoffTable','指导学生','第三年 · 学期末',57,'这次你坐在最后一排',x=>{
 const a=x.career,practice=independentWork(a);
 const goal=i=>4-Number(i===a.speaker)-Number(practice[i]);
 return suitBoard('新同学要接班了。每完成一件，就多一个能自己带人的伙伴。做过想学的事和主讲过报告都能少走一步。至少两人能接手，你才好放心离开一晚。'+(a.extraClass?'延期复核，多一次行动。':''),3+Number(!!a.extraClass),[
  errand('唐穗带一次课',goal(0),'能自己答复后排的提问',{tang:1},{},'tang'),
  errand('赵川带一次走访',goal(1),'能带新人独自跑现场',{chuan:1},{},'chuan'),
  errand('任青教一次核验',goal(2),'能带下一位同事复查',{ren:1},{},'ren')
 ],d=>answer('把轮值表贴在门后','','awayNight',
  d.some(Boolean)?d.flatMap((ok,i)=>ok?[groupMembers[i].name]:[]).join('、')+'开始带下一批新人。':'大家还有些事想再跟你练一次。',
  carryPost(x,{mentors:d.slice()})),{gift:{k:[3,1,0][a.speaker],gift:dutyGifts[a.speaker]}});
});
function readyNames(a){return a.mentors.flatMap((ok,i)=>ok?[groupMembers[i].name]:[]);}
inOffice('awayNight','交接','第三年 · 又一个周五',58,'不在群里的四十分钟',x=>{
 const a=x.career,ready=readyNames(a),enough=ready.length>=2;
 const msg=ready.length?ready.join('、')+'能带人。':'组里还没有人完整带过下一批。';
 const home=a.glasses?'家里人来取第二副眼镜，约好在桥头等。':'家里人发来一张站牌照片。「是这一边吗？」';
 return pause(home+' 社区那边临时来了二十名夜班工人，要'+projectOf(a).trial+'。'+msg+' 你刚下楼，消息响了三次。',[
  answer('把值班电话交出去，去桥头接人',enough?'团队独立完成 · 家里信任 +2':'先小组试用 · 大场留到下周','inbox',
   enough?'再看手机，是七张照片。有人示范，有人在最后面数人。最后一张拍倒了，三双湿透的鞋。':'队友带着五个人先试了一次，把没把握的地方留白。下周你们再一起来。',
   [carryPost(x,{absence:enough?'独立带完':'分批试走',autonomous:enough}),{home:2,heart:2,item:enough?'一张拍倒的合影':['一张留白的路线图','分批试用的签到页','试放时圈过的台词','没有填完的听音卡'][a.project||0]}]),
  answer('告诉他们先走一段，约好中途碰面','同行半程 · 还能带一位新人','inbox',
   projectOf(a).split,
   [carryPost(x,{absence:'同行半程',autonomous:false,joint:true}),{item:['画着医院后门的路线图','演示断网步骤的纸板','放慢的一段字幕','路口听音记录夹'][a.project||0]}]),
  answer('回现场，由我从头带到尾','当天走完 · 心气 −2','inbox','回去时，家里人发来一段语音，背景是报站声。「我们早就找到路啦。你这一路还顺利吗？」',
   [carryPost(x,{absence:'亲自带完',autonomous:false}),{heart:-2}])
 ],{speaker:'工作群',quote:'「第一批人到了。'+projectOf(a).offer+'」'});
});
// 第四年，项目招新。长期指导占固定时段，讲过、做过的事可以交给已经会带新人的伙伴示范。
const invitations=[
 {name:'季遥',topic:'试讲',line:'我给爷爷讲怎么换车。他关了我的幻灯片，递给我一根粉笔。我还没上过讲台，也能来吗？',
  item:'一小截粉笔',echo:'季遥在门边塞给你一小截粉笔。',
  after:['第三个周三，季遥讲到一半，终于把教案放下了。','唐穗把自己的试讲稿翻过来给季遥看。背面第一行是「先问他们坐哪趟车」。','季遥拿着你写的教室号听了第一堂公开课，下课后借走了一根粉笔。']},
 {name:'陶然',topic:'走访',line:'妈妈下夜班得多绕两条街。图上的近路，晚上十点以后门就锁了。我想跟她一起走一趟。这个也算题目吗？',
  item:'一张写着关门时间的地图',echo:'陶然的地图贴在墙上，小路口多了一行「十点关门」。',
  after:['周三晚上，你和陶然等在那扇门外。十点零三分，妈妈下班了。','赵川带陶然走了两趟。一张图给白班，一张给夜班。','你把社区走访日发给陶然。那天，母女俩一起拿着手电来带路。']},
 {name:'白露',topic:'核验',line:'时间表上说来得及。我记了十二天，16 路有八天都差两分钟。老师，跟书上不一样的数，我也能交吗？',
  item:'十二行没有擦掉的数字',echo:'白露坐在窗边。那十二行数字一行都没擦。',
  after:['白露每周三来跟你对表。最后一天，十二行数字全留了下来，旁边多了一列天气。','任青陪白露在站台记了一天。雨停后，两个人第一次等到了准点的车。','你寄出公开课的地址。白露在第一排举起手，念完了那十二行数字。']}
];
const peerAvailable=(a,id)=>a.mentors[id]||id===1&&!!a.joint;
const hasExample=a=>a.practice||a.mentors.some(Boolean)||a.joint||a.mail?.some(r=>r.way===0);
function inboxPlan(x,p=x.picks){
 const a=x.career,ids=[(a.risk+1)%3,(a.risk+2+a.track)%3];
 const rows=ids.map((id,j)=>{
  const selected=p.find(i=>Math.floor(i/3)===j);
  return {id,way:selected==null?-1:selected%3,peer:peerAvailable(a,id)};
 });
 const mine=rows.filter(r=>r.way===0).length;
 const issue=mine>1?'两个约定撞在了周三。换掉其中一个。':rows.some(r=>r.way<0)?'给两个人各回一封信。':'';
 return {rows,mine,issue};
}
function mailDecision(a,r){
 return [a.role==='lead'?'留在组里，每周三见':'加入导师组，每周三见','请'+groupMembers[r.id].name+'示范一次',r.id===1?'推荐社区走访日':'推荐公开课'][r.way];
}
function sendLetters(i,x,z){
 const a=x.career,d=z.inbox;
 if(!Number.isInteger(i)||i<0||i>6)return false;
 if(i<6){
  const j=Math.floor(i/3);
  if(i%3===1&&!d.rows[j].peer)return false;
  const picked=x.picks.includes(i);
  x.picks=x.picks.filter(k=>Math.floor(k/3)!==j);
  if(!picked)x.picks.push(i);
  return true;
 }
 if(d.issue)return false;
 const mail=d.rows.map(({id,way})=>({id,way})),newcomer=mail.find(r=>!r.way);
 const later=mail.map(r=>projectInvites(a)[r.id].after[r.way]).join(' ');
 const routes=mail.map(r=>projectInvites(a)[r.id].name+' · '+mailDecision(a,r)).join('，');
 const own=newcomer?{item:projectInvites(a)[newcomer.id].item}:{heart:1,item:'两封发出的回信'};
 return chooseLife(z,answer(routes,'','bracket',later,[carryPost(x,{mail}),own]));
}
inOffice('inbox','项目招新','第四年 · 开学前一晚',52,'老师，您这学期还收人吗',x=>({
 kind:'intake',linger:true,inbox:inboxPlan(x),on:sendLetters,
 body:(x.career.role==='lead'?'你的项目组':'你和任青的课程组')+'只剩一个每周三的固定名额。能带新人的伙伴愿意回来示范一次。没法长期带，也给对方指一条路。'
}));
const caseNames=['夜班路线的试走','换乘间隔的独立核验','让后排也听得懂的一堂课'];
const caseNotes=['现场走访记录','核验底稿','后排的试讲反馈'];
const nextRank=a=>ranks[a.rank+1];
// 申报方向决定代表作。能独立运作的团队另可提交公共实践成果；证明人须来自原始分工。
function hearing(x,p=x.picks){
 const a=x.career,aim=rankAim(x);
 const task=p.find(i=>i<3)??-1,id=(p.find(i=>i>=3)??2)-3;
 const eligible=j=>j===aim||j===0&&a.autonomous;
 const open=[0,1,2].map(j=>eligible(j)&&a.done[j]);
 const match=task>=0&&id>=0&&a.crew[task]===id;
 const needs=[];
 if(task<0||!open[task])needs.push('本方向有记录的代表作');
 if(!match||!open[task])needs.push('相应的分工页');
 if(!hasExample(a))needs.push('带新人的实例');
 if(task>=0&&open[task]&&recordGap(x,task))needs.push(creditGap);
 return {task,id,open,eligible,match,needs,complete:task>=0&&id>=0,pass:!needs.length};
}
function submitHearing(i,x,z){
 const a=x.career,d=z.file;
 if(!Number.isInteger(i)||i<0||i>7)return false;
 if(i<6){
  const picked=x.picks.includes(i);
  x.picks=x.picks.filter(k=>Math.floor(k/3)!==Math.floor(i/3));
  if(!picked)x.picks.push(i);
  return true;
 }
 if(i===6&&!d.complete)return false;
 const rank=nextRank(a);
 if(i===7)return chooseLife(z,answer('这次先不申报','','newBadge','你把空下来的星期三下午交给了自己。下周还有课要上。',carryPost(x,{request:'主动暂缓',promoted:false})));
 const reviewPage={claim:d.task,witness:d.id};
 return chooseLife(z,answer('申报'+rank+' · '+claimLabels(a)[d.task]+' / '+groupMembers[d.id].name,'',d.pass?'newBadge':'oneMoreYear',
  d.pass?'你把自己做的事和同伴做的事分开讲。同行翻到那一页，在日期下面画了条线。「这一段，我也想拿回去试一遍。」':'反馈单上还缺'+d.needs.join('、')+'。这次未通过，可以在下一学年补上。',
  carryPost(x,{...reviewPage,promoted:d.pass,reviewNeeds:d.needs,request:d.pass?'同行评议通过':'首轮未通过'})));
}
inOffice('lastPanel','职称晋升','上次评议又过五学年',56,'我做的，和我们做的',x=>{
 const a=x.career,rank=nextRank(a);
 const trained=hasExample(a);
 return {kind:'hearing',file:hearing(x),on:submitHearing,linger:true,
  body:'现在是'+ranks[a.rank]+'，申报'+tracks[a.track]+'型'+rank+'。从当年的排班里选一件代表作，配上同一项工作的分工页。'+(a.track?'同行想知道别人能否独立重做。':'同行要看另一班学生听过这堂课以后的反馈。')+(a.autonomous?'团队能独立运作，'+projectOf(a).label+'成果也可用。':''),
  note:trained?'带教实例已归档。':'还缺一次带教实例，可以来年补做。'};
});
inOffice('oneMoreYear','职称晋升','次年 · 三个下午',54,'先把那一栏补好',x=>{
 const a=x.career;
 const todo=['本方向有记录的代表作','相应的分工页','带新人的实例',null,creditGap];
 const missing=p=>a.reviewNeeds.filter(name=>!p.includes(todo.indexOf(name)));
 return timePlan('还缺'+a.reviewNeeds.join('、')+'。这一次学年末只收补充材料。可以把时间留给家里，下一次评审就在这本日记之外了。',3,[
  planItem(a.track?'完成一次外组核验':'再开一轮公开试讲','补本方向代表作'),
  planItem('按历次分工核对并签字','补同一件事的分工页'),
  planItem('陪下一届带一次新人','补带教经历'),
  planItem('陪家里人回一趟老街','占两格 · 心气 +2',2),
  ...(a.reviewNeeds.includes(creditGap)?[planItem('把代班记录与各自底稿逐项对齐','各自签字，写清哪一段由谁负责')]:[])
 ],p=>{
  const left=missing(p),promoted=!left.length;
  return answer('递交次年的材料','','newBadge',promoted?'这一次，评委把你的材料传到了桌子另一头。':'还缺'+left.join('、')+'。学院按现职续排课程。',[
   carryPost(x,{promoted,request:promoted?'次年通过':'次年仍留任现职',secondFile:p.filter(i=>i!==3).map(i=>todo[i]),
    revised:promoted?{claim:a.reviewNeeds.includes(todo[0])?rankAim(x):a.claim,witness:a.crew[a.reviewNeeds.includes(todo[0])?rankAim(x):a.claim]}:null}),
   {heart:p.includes(3)?2:0,home:p.includes(3)?1:0}
  ]);
 },{button:'交补充材料',linger:true,tip:p=>missing(p).length?'仍缺'+missing(p).join('、')+'，提交后保留现职。':'补齐了，可以申报'+nextRank(a)+'。'});
});
function badgeTitle(x){
 const a=x.career;
 if(a.finalRank===2){
  if(x.flags.liang==='no'&&(a.coSigned||a.secondFile?.includes(creditGap)||x.flags.proof?.boundary))return '每个人自己落笔';
  if(a.finalRole==='handover'&&a.autonomous&&a.coSigned)return '倒数第二排的听课人';
  if(a.finalRole==='lead'&&(a.absence==='亲自带完'||a.rescue>=0&&!a.autonomous))return '灯亮到十一点';
 }
 if(a.finalRole==='handover')return '把门留给下一个人';
 if(a.finalRole==='share')return a.finalRank===2?'教授坐在最后一排':'窗边的两张课表';
 return a.autonomous?'不在群里的四十分钟':a.finalRank===2?'讲台和第三把钥匙':'第三把钥匙';
}
function lastPostText(x){
 const a=x.career;
 return (a.promoted?'获聘':'留任')+ranks[a.finalRank]+'。'+(a.finalRole==='handover'?'任青接过下一期，你还是每周三去给同学们上课。':a.finalRole==='share'?'你和同事合带课程。你最喜欢的座位，慢慢移到了最后一排。':a.autonomous?'你独立负责的小组已经能自己开门和交班。':'你还在独立带组，下一轮计划先教会大家怎么交班。')+
  (a.lastLine==='wait'?'那天你在门口多等了五分钟，听她把这一堂课讲完。':a.lastLine==='chair'?'那把椅子空着，谁需要都能拉过去。':'新工牌后面，夹了一张全家人的合影。')+' '+chairStory(x);
}
inOffice('newBadge','聘任与交接','公示结束的傍晚',56,'这一次，门牌上写什么',x=>{
 const a=x.career,rank=a.rank+Number(a.promoted),title=ranks[rank];
 const appoint=(role,label,hint,reply)=>answer(label,hint,'lateClass',reply,[
  carryPost(x,{finalRank:rank,finalRole:role},{job:postName(rank,role)}),
  a.promoted?{item:title+'聘书'}:{item:'下一学年的课表'}
 ]);
 const done=a.promoted?'聘任结果出来了。你从'+ranks[a.rank]+'晋升为'+title+'。':'这一次'+(a.request==='主动暂缓'?'没有申报':'没有晋升')+'，继续担任'+title+'。';
 const choices=a.role==='lead'?[
  appoint('lead','继续独立主持下一期','自己带组 · 留一个固定的答疑下午','新生问多久能来敲一次门。你把日历上周三那一格留白，给了他们一支笔。'),
  appoint('handover','把主持工作交给任青','完成交接 · 回到自己的课程',a.mentors[2]?'任青接过钥匙，先去给大家配了三把。':'下学期你们一起带了一轮，任青独立做完交接，才接走那把钥匙。')
 ]:[appoint('share','继续和同事共同指导','教学和带人 · 项目由伙伴主持','下一轮课程上，你又在后排给自己留了个座。')];
 return pause(done+' '+(a.autonomous?'那晚你不在时，大家已经能独立完成一次'+projectOf(a).label+'。':a.joint?'那晚你只带了前半程，赵川带着新人走完了后半程。':a.absence==='亲自带完'?'上次是你全程带队。下一轮，试试把领队的旗子交出去。':'那一晚，大家从五个人的小队开始，分两次走完了全程。')+' 职称和项目分工要分开填。',choices,
  {speaker:'人事处的电话',quote:'「工牌上的照片，您今年想换一张吗？」'});
});
inOffice('lateClass','再上一堂课','很多年后 · 16:25',59,'老师，您今天坐哪儿',x=>{
 const a=x.career;
 const speech=a.mentors[0]?'唐穗又回来给下一班上课了。':'唐穗回校做分享，第一次独自拿起这支粉笔。';
 const family=a.glasses?'家里人戴着那副早换过镜片的眼镜，举起了相机。':'有人在窗外悄悄举起了相机。';
 const student=a.mail?.find(r=>r.way===0);
 const echo=student?projectInvites(a)[student.id].echo:'';
 return pause(speech+echo+' 唐穗在黑板上画了'+projectOf(a).picture+'。后排有人问，「'+projectOf(a).question+'」唐穗看见你了。你没进去替她回答。',[
  answer('在门外多等五分钟','听她把这堂课讲完','homecoming','她连着点了三个举手的人。'+projectOf(a).echo,[carryPost(x,{lastLine:'wait'}),{item:'五分钟后的合照'}]),
  answer('把过道的椅子往旁边挪一点','留一条能走进来的路','homecoming','一个迟到的孩子轻手轻脚坐进来。她把作业纸推过去，又把同一句话讲了一遍。',[carryPost(x,{lastLine:'chair'}),{item:'新一届的空白作业纸'}]),
  answer('朝窗外招招手，请家里人也来听','这张工牌，背面也能放照片','homecoming',family+' 快门响时，唐穗把讲台边上的人一个不落地叫进了镜头。',[carryPost(x,{lastLine:'photo'}),{home:2,item:'工牌里的全家福'}])
 ],{speaker:'唐穗',quote:'「您先坐下。这道题，轮到我来讲了。」'});
});
function teamAfter(x){
 const a=x.career;
 return [a.mentors[0]?'唐穗把第一次试讲的稿子改了又改，现在也能接住后排的提问了。':'唐穗把那次回校分享写进了下一次试讲的开头。',a.project?(a.mentors[1]||a.joint?'赵川带新人跑现场时，先问对方平常在哪儿停一下。':'赵川给你寄来一幅手绘的社区地图。'):a.mentors[1]||a.joint?'赵川入职后带新人走夜班路线，总先走一遍没有台阶的路。':'赵川去了运营窗口，偶尔寄来一张手绘的站台图。',a.finalRole==='handover'?'任青在新项目里也留了一份机动经费。':a.mentors[2]?'任青开始教同事复查那两张表。':'任青还保留着那份三人签过字的活动册。'];
}
function careerCopy(x){
 const a=x.career,final=a.revised||a;
 return {课题:projectOf(a).name,后来:projectOf(a).detail,首评补做:a.rankRepair,分工说明:a.authorship,申报方向:tracks[a.track],首轮职称:a.review,申报前职称:ranks[a.rank],本轮申报:a.request,原送审:[claimLabels(a)[a.claim]||'未送审',groupMembers[a.witness]?.name||'未送审'],代表作:claimLabels(a)[final.claim]||'未送审',
  证明人:groupMembers[final.witness]?.name||'未送审',次年补件:a.secondFile||[],最终职称:ranks[a.finalRank],曾独立带组:a.wasLead,
  项目角色:a.role==='lead'?'独立主持':'共同指导',下一期:{lead:'继续独立主持',handover:'交接给任青',share:'共同指导'}[a.finalRole],
  召集人:groupMembers[a.convener].name,项目总额:a.ceiling,安排:a.scope,共同预付:a.earmark>=0?1:0,验收人:a.signer,签字范围:a.signature||'任青核对已完成部分',项目额度:a.budget,分工:a.crew.map((id,j)=>({工作:groupTasks[j],负责:groupMembers[id].name,额度:a.funds[j],陪练:a.coach===j,完成:a.done[j]})),
  雨夜:a.storm,剩余额度:a.reserve,公开汇报人:groupMembers[a.speaker].name,能带新人:readyNames(a.joint?{...a,mentors:[a.mentors[0],true,a.mentors[2]]}:a),现场交接:a.absence,团队独立完成:a.autonomous,团队去向:teamAfter(x),
  项目招新:a.mail.map(r=>({姓名:projectInvites(a)[r.id].name,兴趣:projectInvites(a)[r.id].topic,回信:mailDecision(a,r),后来:projectInvites(a)[r.id].after[r.way]}))};
}
