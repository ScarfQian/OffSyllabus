"use strict";
// 三种工位沿用入职时的约定。运营看两站能否衔接，机电核对记录，窗口按先后顺序计时。
function transitStart(x){
 const s=x.flags,d=x.shift;
 const opening=d?.here&&d.there?'带教师傅翻开你在职校排过的两站换乘表。「两头都接上了。这回带小陈走一遍。」':
  d?.depart?s.recheck?'你补过的换乘图贴在交班室门后。':d.here?'实训时，那辆夜班车先开走了。这次得先联系下站。':'你记得实训时没赶上车的那位推车人。':
  '第一天你按楼梯算了换乘时间。推着车绕到电梯口，一看表，整整多走了两分钟。';
 return suitBoard(opening+' 你和小陈要给夜班接驳排一张新表。',s.fixed?4:3,[
  errand('走一遍电梯换乘线',s.recheck||s.stopped?2:4,'小陈拿到实测时间',{flag:{safe:true},item:'站台步行实测单'}),
  errand('申请站间轮岗',s.brochure?2:3,s.brochure?'看过轮岗条件 · 少 1 步':'接驳冲突时有人替班',{flag:{cover:true},work:1},{},s.gap?'':'qi'),
  errand('备考行车组织',2,'以后考核少用一格',{flag:{cert:true},craft:1})
 ],d=>answer('接过带教胸牌','','factoryLast',d[0]?'小陈把走楼梯和乘电梯的时间分开，写在站台图上。':'小陈把图折好，在电梯口添了个问号。',{set:{job:roleLabel(x)}}),
 {title:'先从最后一班车排起',image:41,gift:s.recheck?{k:3,gift:'换乘图'}:rideGift(x)});
}
function transitCall(x){
 const s=x.flags;
 return pause('16:35，站台催着印末班车的换乘单。小陈按住打印键。「表上只写了走楼梯的时间，推车的人呢？」',x.flipped?[
  answer('替他接催印电话，让他自己核表','多用 5 分钟 · '+(s.cover?'轮岗同事来接班':'这班考核少一星'),'transitCoach',
   '16:40，小陈在图上添了一条蓝线。'+(s.safe?'他把实测单上两个不同的数字逐个念给同事听。':'他请站务员帮忙走了一遍电梯通道。')+'下班后，两瓶冰汽水在塑料袋里碰得叮当响。',
   {flag:{flip:true},spend:'给小陈留一次核表的时间',item:'冰汽水的瓶盖'})
 ]:[
  answer('接过图纸，亲自改表','你负责复核 · 小陈继续跟班','transitCoach','两条路都印上去了。下一张图送来，小陈把红笔递给了你。',{flag:{took:true},item:'带红圈的时刻表'}),
  answer('一起去问下站调度','晚一点交班 · 留下调度联络单','transitCoach','小陈问了两遍下站发车时刻，最后把电话抄在胸牌背面。',{flag:{sharedEnd:true},item:'调度联络单'})
 ],{...finalCard(x,'接过红笔','等他画完',s.cover?'轮岗同事能替班。':'考核少一星。'),title:'两条路只印了一条',image:41,speaker:'小陈',quote:'「从电梯出来，还剩几分钟？」'});
}
function coachResult(track,data,report){
 return answer('把交班记录交给下一班','','coachEcho',report,{flag:{apprentice:{track,...data}}});
}
station('motorCoach',10,'第三年 · 带教考核',49,'交班本上第二种笔迹',x=>{
 const s=x.flags;
 return suitBoard('模拟台有两张同一天的读数，一张写着 B5，一张写着 B6。小陈想独立带下一轮练习。先让他找对记录，再看他敢不敢开口复核。你自己的等级考也在今天。'+(s.cover?'同事替一班，能多出一张牌。':''),s.cover?4:3,[
  errand('小陈核对台号',s.safe?2:3,s.safe?'有异常本，少查一步':'分清是哪台设备',{}),
  errand('小陈发起复核',s.flip||s.sharedEnd?2:3,s.flip?'他亲自报过一次':s.sharedEnd?'他有质检员的电话':'让他把疑问说完整',{}),
  errand('参加自己的等级考',s.cert?1:3,s.cert?'跟班时准备过 · 只需 1 步':'留足时间独立完成考核',{})
 ],([checked,spoke,exam])=>coachResult('motor',{checked,spoke,exam,ready:checked&&spoke},
  (checked&&spoke?'小陈没有把两张表相减。他自己拨通了复核电话，要来昨天那张 B5 的记录。':checked?'小陈分开两张表，等你帮他叫来复核员。':'复核员把两张表并排推回来。小陈重新从台号开始练。')+
  (exam?'你通过了这次等级考。':'你把报考表收好，留到下一期。')),
 {linger:true,gift:s.safe?{k:0,gift:'异常登记本'}:s.sharedEnd?{k:1,gift:'联络表'}:rideGift(x)});
});
// 走过职校两站实训的人，这次由小陈先排。三行里至多有一处错误，也可能不需要红笔。
function learnerDraft(x){
 const seed=x.chapterSeed,early=!(seed&1),old=x.shift;
 const fault=!old.here?0:!old.there?1:(seed>>>4)%4;
 // 两处接应都写上，车和人各自都能赶上，只有同一个人没法同时在两站。
 const dep=fault===0?15:fault===1?17:early?15:17;
 const lift=fault===2||fault===3&&early,call=fault===2||fault===3&&!early;
 const board=lift?15:17,last=call?22:20;
 const lines=[
  ['上车','推车人 19:'+board+' 到，本站 19:'+dep+' 发。'],
  ['换乘','开 4 分钟，到下一站换 19:'+last+' 的末班。'],
  ['接应',lift&&call?'小刘 19:14 在本站接人，19:14 还要在下站签到开短驳。':lift?'小刘在本站引路，推车人提前 2 分钟到。':call?'小刘去下站开短驳，末班晚走 2 分钟。':'这趟不派人，两站都按原来的时间。']
 ];
 const why=['车开时，推车的人还差两分钟才到。','到下站已经 19:21，末班早走了一分钟。','小刘同一分钟要在两站。','两站都接上了，一个人也够用。'][fault];
 const fix=dep===15?'请小刘带人走电梯，19:15 上车，19:19 到站。':'把小刘派去开短驳。19:17 发车，19:21 到站。';
 const clean=fault===3;
 return {fault,lines,why,fix:clean?'保留原表，没动那行铅笔字。':fix,dep,clean};
}
function checkDraft(x){
 const d=learnerDraft(x);
 return {kind:'shiftReview',draft:d,body:'小陈先排了一张表。平常推车人 19:17 才能到，下一站 19:20 发末班。小刘只能帮一头。车程 4 分钟，掐点赶上也算。',
  on(i,state){
   if(!Number.isInteger(i)||i<0||i>5)return false;
   if(i<4){
    state.picks=state.picks[0]===i?[]:[i];
    if(state.picks.length)state.readingShift=true;else delete state.readingShift;
    return true;
   }
   if(i===5&&!state.picks.length)return false;
   state.flags.shiftMark=i===4?-1:state.picks[0];delete state.readingShift;state.picks=[];return true;
  }
 };
}
function reviewShift(x){
 const s=x.flags,d=learnerDraft(x),right=s.shiftMark===d.fault;
 const saved=s.safe||s.sharedEnd,expense=right||saved?1:2;
 const note=right?(d.clean?'你把红笔扣上了。「没问题，小陈。」':'你指着「'+d.lines[d.fault][0]+'」那一行。'):
  (d.clean?'小陈推着车又走了一遍，原来没错。':'值班长拿来两支不同颜色的笔。');
 const body=note+d.why+' '+(d.clean?'':'小陈想再排一遍。')+'你的考试也在今天。';
 return timePlan(body,s.cover?4:3,[
  planItem(d.clean?'带小陈做一次实地试走':'让小陈自己改表试走',d.fix+(right?' · 批注准确':saved?' · 沿用实测或联络记录':''),expense),
  planItem('听小陈给下一班讲一遍',s.flip?'他已经能独自讲表':'他来接电话，你在旁边听',1,'',s.flip?'他已经能自己讲表':''),
  planItem('参加行车组织考核',s.cert?'跟班时已经备考':'给自己的考试留足时间',s.cert?1:2),
  planItem('按约下班，赶上晚饭','心气 +1 · 家人信任 +1',1)
 ],p=>{
  const practiced=p.includes(0),spoke=s.flip||p.includes(1),exam=p.includes(2);
  const ready=practiced&&spoke,corrected=d.clean||practiced;
  const here=corrected||d.fault===1,there=corrected||d.fault===0;
  const report=note+d.why+(practiced?d.fix:'值班长带走了表，小陈没赶上试走。')+
   (ready?'小陈打给下一班，一句一句把时间说清。':spoke?'电话打过了，还得陪他实地走一次。':'下一班问了一句，接电话的人又成了你。')+
   (exam?'你通过了行车组织考核。':'你的考核留到了下期。')+(p.includes(3)?'进门时，电饭锅刚跳到保温。':'');
  const out=coachResult('transit',{here,there,spoke,exam,ready,practiced,marked:s.shiftMark,issue:d.fault,right},report);
  out.label=(s.shiftMark===3?'保留原表':'圈出「'+d.lines[s.shiftMark][0]+'」')+' · '+(practiced?'让小陈试走':'交给值班长');
  out.fx=[out.fx,{grow:right?0:null,home:Number(p.includes(3)),heart:Number(p.includes(3))}];
  return out;
 },{title:'把红笔还给小陈',tip:p=>[p.includes(0)?'小陈试走':'值班长接手',s.flip||p.includes(1)?'小陈讲表':'你代讲',p.includes(2)?'本期考核':'考核改期'].join(' · '),button:'把分工写进交班本',linger:true});
}
station('transitCoach',10,'第三年 · 夜班演练',41,'推车的人到哪儿了',x=>{
 const s=x.flags;
 // 已经在排班中途的旧日记按原流程继续。
 if(x.shift?.depart&&s.shiftMark==null&&(x.picks.length===0||x.readingShift))return checkDraft(x);
 if(s.shiftMark>=0&&s.shiftMark!=null)return reviewShift(x);
 const timing=p=>{
  const depart=p.includes(0)?15:p.includes(1)?17:0;
  const board=p.includes(2)?15:17,last=p.includes(3)?22:20;
  return {depart,board,last,here:depart>=board,there:!!depart&&depart+4<=last};
 };
 const tip=p=>{
  const d=timing(p);
  return d.depart?'推车 19:'+d.board+(d.here?' 上车':' 未赶上')+' · 到站 19:'+(d.depart+4)+'，末班 19:'+d.last+(d.there?' 能接上':' 已开走'):'选一班发车时间，再看谁还赶不上。';
 };
 return timePlan('小陈想接手晚班。推车人 19:17 到站，车开 4 分钟。下站末班车 19:20 发。只有一个人能去接应，掐点赶上也算。'+(s.flip?'上次他独立核过表，这次能自己讲。':''),s.cover?4:3,[
  planItem('19:15 发车','到下站有 1 分钟余量',1,'班'),
  planItem('19:17 发车','推车能上车',1,'班'),
  planItem('带推车人走直达电梯','提前 2 分钟到站'+(s.safe?' · 有实测单':''),
   s.safe?1:2,'人'),
  planItem('请下站加一趟短驳','末班改为 19:22'+(s.sharedEnd?' · 有调度联络单':''),s.sharedEnd?1:2,'人'),
  planItem('请小陈给下一班讲一遍',s.flip?'他已经能独立核表':'两头接上，他才敢自己交班',1,'',s.flip?'上次已独立核表':''),
  planItem('参加行车组织考核',s.cert?'跟班时已经备考':'给自己的考试留足时间',s.cert?1:2)
 ],p=>{
  const d=timing(p),spoke=s.flip||p.includes(4),exam=p.includes(5);
  const ready=d.here&&d.there&&spoke;
  return coachResult('transit',{...d,ready,spoke,exam},tip(p)+'。'+
   (ready?'小陈把两班车接上了，自己去给下一班讲这张表。':!d.here?'小陈在电梯口画了个圈。「这张先别印。人还没上来。」':!d.there?'小陈指给你看下站的空站台。「还差一分钟。」':'两趟都接上了。小陈想再跟你练一次交班。')+
   (exam?'你通过了行车组织考核。':'你的考核排到了下一期。'));
 },{tip,check:p=>p.includes(0)||p.includes(1)?'':'先选一班发车时间',button:'按时刻表演一遍',linger:true});
});
// 时间从 17:30 算起。严格按玩家的点选顺序办，短信未到时可先办别的事。
function counterPlan(x){
 const s=x.flags;
 const items=[
  planItem('核对老人的表',s.large?'大字版能自己看，2 分钟':'逐项念给他听，3 分钟',s.large?2:3),
  planItem('给跑腿员取件',s.fastLine?'快线 1 分钟 · 17:33 前':'普通队列 2 分钟 · 17:33 前',s.fastLine?1:2),
  planItem('收到证明，当场办完',s.flip&&!s.receipt?'陪郑阿姨办过一次 · 17:34 起':'核表之后，17:34 起可办',s.flip&&!s.receipt?1:2,'件'),
  planItem(s.sharedEnd&&!s.return?'请周六换过班的同事接办':'开副联交给晚班',s.sharedEnd&&!s.return?'先核表 · 同事记得你替过班':'先核表 · 凭原号续办',1,'件',s.return||s.sharedEnd?'':'没有试行两联单'),
  planItem('让方宁自己交班','讲明白哪一项还在等',1,'',s.receipt?'她已经会用副联交班':''),
  planItem('给家里回个电话',s.dinnerKept?'还是上次吃晚饭的老地方':'提前约好在哪儿碰头',s.dinnerKept?1:2)
 ];
 const minutes=p=>sum(p.map(i=>items[i].cost));
 const conflict=(p,i)=>{
  if((i===2||i===3)&&!p.includes(0))return '先核对老人的表';
  if(i===2&&minutes(p)<4)return '证明 17:34 才到，先办另一件';
  return '';
 };
 const outcome=p=>{
  const j=p.indexOf(1),at=j<0?null:30+minutes(p.slice(0,j+1)),quick=at!==null&&at<=33;
  const closed=p.includes(2),passed=p.includes(3),spoke=!!s.receipt||p.includes(4);
  return {at,quick,closed,passed,spoke,called:p.includes(5),ready:quick&&(closed||passed)&&spoke};
 };
 const tip=p=>{
  const d=outcome(p);
  return '17:'+(30+minutes(p))+' · '+(d.at===null?'尚未取件':'17:'+d.at+' 取件'+(d.quick?'准时':'迟了'))+' · '+(d.closed?'已办完':d.passed?'晚班续办':p.includes(0)?'还要交件':'尚未核表');
 };
 return timePlan('方宁第一次坐主位。17:30 开始，17:38 换班。跑腿员最晚 17:33 取件。老人的证明 17:34 才到。按点选顺序办理，做不完的交给晚班。',8,items,p=>{
  const d=outcome(p);
  return coachResult('counter',d,tip(p)+'。'+(d.ready?'方宁自己交了班。复印纸背面是她画的两条队伍。':!d.quick?'方宁把取件人的约定时间写到桌角，下次先问这一句。':!d.closed&&!d.passed?'方宁领老人去晚班窗口，跟同事从头讲了一遍。':'手续交清了。方宁把交班本递给你，请你再示范一次。')+(d.called?'家里回了一个站名，后面画了颗星。':''));
 },{tip,unit:'分钟',button:'交给晚班',linger:true,block:conflict,check:p=>{
  for(let i=0;i<p.length;i++){
   const issue=conflict(p.slice(0,i),p[i]);
   if(issue)return issue+'。请重新安排顺序。';
  }
  return '';
 }});
}
station('counterCoach',10,'第三年 · 一周后',48,'还剩八分钟交班',counterPlan);

// 原来那次考核、徒弟是否会接班、今天怎么回应，分别记入职业和人物结局。
const coachStories={
 motor:['你第一周抄错台号时，夜班师傅也说过这句话。','我头一回把 B6 抄成了 B5。幸好有人肯停下来，听我把那一位数说完。','两张表上的台号不一样','把两页记录分开，圈出各自的台号'],
 transit:['头一次跟班，你把走楼梯的时间填进了电梯那一栏。那天带班的人也是这个口气。','我也漏过一段路。后来推着空车走了一遍，到站时，下一班已经开走了。','这条路有两级台阶','推着空车沿新画的蓝线走了一遍'],
 counter:['刚轮到你坐窗口那天，一张没圈缺项的单子递了出去。带班的人也是这个口气。','我第一次只写了「材料不齐」。人家坐两站车回来问，到底少了哪张。','单子上只写了缺件，没写缺哪张','在空白处写明还差哪一张']
};
function postReview(x,a){
 const s=x.flags,desk=a.track==='counter',bus=a.track==='transit';
 if(desk){
  const old=s.receipt?'郑阿姨的副联成了新人练习的样本。':s.flip?'你记得那块陈皮糖，也记得那个月少发的两百元。':s.sharedEnd?'后来你替同事值了那个周六。':s.return?'那天晚班接住了郑阿姨的副联。':'第二天，A001 又是郑阿姨。';
  const handled=a.closed||a.passed;
  const post=a.ready?'窗口带教负责人':handled||a.quick?'早晚班共同带教':'社区流动服务岗';
  const note=a.ready?'街道续签了共建合同，三号窗口请你带下一批新人。':handled||a.quick?'下一期改成早晚班一起带人，交接留了两个人签字的位置。':'三号窗口的试点到期了。你和方宁去了社区流动服务队。';
  return {job:roleOf(x)+' · '+post,ending:old+note};
 }
 const old=s.flip?s.cover?'那次轮岗保住了班组的星。':'那个月，班组少了一颗星。':s.sharedEnd?bus?'下站调度的电话一直留在胸牌背面。':'小陈后来自己找过那位质检员。':bus?'后来你把那支红笔还给了小陈。':'后来你把平板还给了小陈。';
 const credential=a.exam?(bus?'你通过了行车组织考核，开始带人排整条线。':'你通过了等级考，开始负责新一轮带教。'):'你继续带班，把自己的考核留到了下一期。';
 return {job:roleLabel(x)+(a.exam?' · '+(bus?'行车组织考核通过':'技能考核通过'):''),ending:old+credential};
}
station('coachEcho',10,'又过三年 · 下班前',49,'这句话，在哪里听过',x=>{
 const s=x.flags,a=s.apprentice,desk=a.track==='counter',mentor=desk?'方宁':'小陈';
 const [memory,lesson,doubt]=coachStories[a.track];
 const back=desk&&!a.quick&&!a.closed&&!a.passed?'窗口试点到期了。你和方宁都调到了社区流动服务队。':'';
 const where=a.ready?'已经能独自带班了':'和值班长搭班';
 const covered=desk?s.fastLine&&s.return:!!s.cover;
 const saved=!covered&&x.five>0;
 const extra=covered?(desk?'快线和两联单腾出时间':'轮岗同事替班'):saved?'用掉存下的 5 分钟':'自己晚走 5 分钟 · 心气 −1';
 // 会做但还没独立交过班，需要一段时间自己试。敢说却曾漏过一项，听到前辈认错后愿意再查。
 const handled=desk?a.quick&&(a.closed||a.passed):a.track==='transit'?a.here&&a.there&&a.practiced!==false:a.checked;
 const finish=(action,label,hint,note,fx)=>{
  const trained=!!(a.ready||action==='story'&&a.spoke||action==='space'&&handled);
  const answerBack=action==='story'?'小安抬起头。「'+doubt+'。」':action==='space'?'小安拿到多出来的时间，终于说完那句「'+doubt+'」。':
   a.ready?mentor+'把人叫了回来。「刚才你想说什么？」':'值班长把小安留下的问号记在了次日的第一行。';
  const review=postReview(x,a);
  const ending=review.ending+(action==='home'?'那天你按约赶上了回家的车。':action==='space'?'下一张练习表里，交班多留了五分钟。':'那次失误，后来成了第一堂带教课的开头。');
  return answer(label,hint,'homecoming',note+answerBack,[
   {set:{job:review.job},flag:{apprentice:{...a,action,lastChoice:label,trained,ending}}},fx
  ]);
 };
 const together=desk&&a.called?'你还记得和家里约过的那个站名。':'家里已经问过一遍几点到站。';
 const hint=a.ready?'':handled?'上回活儿做对了，交班时却一直等着你开口。':a.spoke?'上回敢开口，却漏了一项。':'上回交班，还得两个人帮忙。';
 return pause(back+mentor+where+'，今天轮到教新来的小安。'+hint+'小安指了指纸上的一行，刚说了半句话，就被打断了。'+memory+together,[
  finish('story','走过去，讲讲自己第一次出错','留在现场 · 心气 −1，让小安说完','「'+lesson+'」',{heart:-1,item:'写着第一回失误的便签'}),
  finish('space','在下一班的练习表里多留五分钟',extra,'你在两班之间空出了一行。下次交班，',
   {five:saved?-1:0,spend:'在带教表上留出五分钟',heart:covered||saved?0:-1,item:'多出一行的带教表'}),
  finish('home','交给值班长照看，按约回家',a.ready?mentor+'可以独自带班 · 心气 +1':'明早由值班长和新人一起核对','站台上，你收到一段语音。',{home:1,heart:1,item:'下班时的语音'})
 ],{image:desk?48:a.track==='transit'?41:49,speaker:mentor,quote:'「手快一点，后面还有人等着呢。」'});
});
function jobAfter(x){
 const a=x.flags.apprentice;
 if(!a?.ending||!['tech','office'].includes(x.position))return [];
 const name=a.track==='counter'?'方宁':'小陈',task=coachStories[a.track][3];
 return [
  a.trained?name+(a.action==='space'?'自己划掉了练习表上的催办铃，空出一栏给小安提问。':'把「手快一点」改成了「你再说一遍，我听着」。'):name+'请值班长再陪一轮，两人轮流扮演第一次来的新人。',
  (a.action==='home'&&!a.ready?'第二天，小安和带班人一起':'小安自己动手')+task+'。'
 ];
}
