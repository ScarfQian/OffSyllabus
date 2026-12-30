'use strict';
// 不使用 DOM 的长篇规则测试。用独立序列挑选有效的玩家输入，不改变游戏里的抽签序列。
const fs=require('node:fs');
const {modules}=require('../src/build.cjs');
const source=[...modules.slice(0,modules.indexOf('views')),'album-ui'].map(n=>fs.readFileSync(__dirname+'/../src/'+n+'.js','utf8')).join('\n');
function test(){
 let seed=51,step=0;
 const pick=a=>{seed=(Math.imul(22695477,seed)+1)>>>0;return a[Math.floor(seed/4294967296*a.length)];};
 const check=(v,m)=>{if(!v)throw Error([m,g.stage,g.life?.at,g.life?.origin,step].join(' · '));};
 const go=(a,i=0)=>check(travel(a,i),a+' '+i);
 const termEnds=new Set(),decisions=new Set(),helpers=new Set(),tickets=new Set();
 let brokenTrust;
 const careers=new Set(),rulings=new Set();
 const reject=(action,i,why)=>{
  const before=JSON.stringify(g);
  check(!travel(action,i)&&JSON.stringify(g)===before,why);
 };
 // 预览和读档均不能收费、消耗随机数或改写选择。
 const preview=()=>{
  const before=JSON.stringify(g),copy=JSON.parse(before),scene=sceneFor(g.life);
  check(JSON.stringify(scene)===JSON.stringify(sceneFor(copy.life))&&JSON.stringify(g)===before&&JSON.stringify(copy)===before,'预览或续读改变了状态');
  return scene;
 };
 const custom=i=>go('custom',i);
 const roster=(x,crew,funds,coach)=>{
  const a=x.career,cash=x.cash,five=x.five;
  check(a.role==='lead'||a.role==='share','未知团队角色');
  check(preview().chapter===(a.role==='lead'?'独立带组':'共同指导'),'分工页的项目角色');
  const expanded=a.threshold===4,prepaid=Number(a.role==='share');
  check(a.ceiling===4+Number(!!a.hadGroup)+Number(!!a.grant)+Number(expanded)&&a.budget===a.ceiling-prepaid,'项目总额和可支配额度');
  check(prepaid?[1,2].includes(a.earmark)&&!expanded:a.earmark===-1,'共同指导预付项目');
  reject('custom',18,'空排班不能交');
  // 先按擅长分工，再把两个人互换，最后让三人都接到自己想试的任务。
  [0,4,8,1].forEach(custom);
  const ids=()=>preview().sheet.jobs.map(t=>t.id).join();
  check(ids()==='1,0,2','换人未交换原任务');
  custom(5);check(ids()==='1,2,0'&&teamSheet(x).jobs.every(t=>t.wish),'三人换岗');
  custom(1);reject('custom',18,'缺一人不能交');
  crew.forEach((id,j)=>{if(teamSheet(x).jobs[j].id!==id)custom(3*j+id);});
  check(ids()===crew.join(),'同一人兼任或交换后丢人');
  reject('custom',12,'未分配时不能退还额度');
  [9,9,9].forEach(custom);reject('custom',9,'单项超过三份');
  for(let i=3;i<a.budget;i++)custom(i<6?10:11);
  reject('custom',11,'项目经费透支');
  [12,12,12].forEach(custom);
  for(let i=3;i<a.budget;i++)custom(i<6?13:14);
  funds.forEach((n,j)=>{for(let i=0;i<n;i++)custom(9+j);});
  if(five||x.flags.lineWork===3){
   custom(15);custom(16);
   check(preview().sheet.jobs.map(t=>t.coach).join()==='false,true,false','陪练没有转移');
   custom(16);
  }else reject('custom',15,'没有五分钟仍能陪练');
  if(coach>=0)custom(coach+15);
  const work=crew.map((id,j)=>groupMembers[id].skill[j]+Number(id===a.convener)+funds[j]+Number(j===coach)+Number(j===a.earmark)+Number(j===2&&x.profile?.stats[3]>=8));
  const need=[3,3,expanded?4:3],expect=work.map((n,j)=>n>=need[j]);
  const d=preview().sheet;
  check(d.staffed&&d.left===a.budget-sum(funds)&&d.coaching===coach&&d.jobs.every((t,j)=>t.ready===expect[j]&&t.need===need[j]&&t.work===work[j]),'分工预览失真');
  check(x.five===five&&x.cash===cash,'排班提前收费');
  custom(18);reject('custom',18,'排班重复结算');
  const b=x.career;
  check(x.pause==='rainCall'&&b.crew.join()===crew.join()&&b.funds.join()===funds.join()&&b.done.join()===expect.join(),'排班提交不符');
  check(b.reserve===d.left&&b.coach===coach&&x.cash===cash&&x.five===five-Number(coach>=0&&x.flags.lineWork!==3),'经费与五分钟没有分账');
  if(expect.includes(false))check(b.risk===expect.indexOf(false),'没准备好的工作应先遇到问题');
 };
 const mailPairs=new Set(),mailActions=new Set();
 const reply=(x,personal)=>{
  const a=x.career,d=preview().inbox,heart=x.heart,five=x.five;
  const rows=d.rows,ids=rows.map(r=>r.id);
  check(rows.length===2&&new Set(ids).size===2&&ids[0]===(a.risk+1)%3,'招新来信和上一年的现场脱节');
  mailPairs.add(ids.slice().sort().join());
  reject('custom',6,'两封都空不能发');reject('custom',7,'无效回信');
  for(const [j,r] of rows.entries()){
   const allowed=!!(a.mentors[r.id]||a.joint&&r.id===1);
   check(r.peer===allowed,'邀请了不能带人的校友');
   if(!allowed)reject('custom',3*j+1,'未获得带教经验也能示范');
  }
  custom(0);reject('custom',6,'漏回第二封信');custom(3);
  check(preview().inbox.issue.includes('周三'),'预约冲突没说明');reject('custom',6,'同一周三承诺两人');
  custom(3);check(preview().inbox.rows[1].way===-1,'不能撤掉第二个预约');
  const ways=rows.map((r,j)=>personal===j?0:r.peer?1:2);
  if(ways[0])custom(ways[0]);
  custom(3+ways[1]);check(!preview().inbox.issue,'完成分工还不能寄信');
  custom(6);reject('custom',6,'重复寄信');
  check(x.pause==='bracket'&&x.career.mail.every((r,j)=>r.id===ids[j]&&r.way===ways[j]),'回信写错了人或工作');
  check(x.five===five&&x.heart===Math.min(10,heart+Number(personal===-1)),'招新费用');
  if(personal>=0)check(knows(x,projectInvites(a)[ids[personal]].item),'没留下学生的东西');
  for(const v of ways)mailActions.add(v);
 };
 const panel=(x,task,witness)=>{
  const a=x.career,aim=a.track===0?2:1,open=a.done.map((ok,j)=>ok&&(j===aim||j===0&&a.autonomous));
  check(preview().file.open.join()===open.join()&&nextRank(a)===(a.rank===0?'副教授':'教授'),'申报方向或下一职称');
  reject('custom',6,'不能空交评审');
  if(task<0){
   custom(7);
   check(x.pause==='newBadge'&&!x.career.promoted&&x.career.request==='主动暂缓','未申报不该升职');
   return;
  }
  custom((task+1)%3);custom(task);
  reject('custom',6,'缺分工页不能提交');
  custom(3+(witness+1)%3);custom(witness+3);
  const file=preview().file,match=a.crew[task]===witness;
  const needs=[];
  if(!open[task])needs.push('本方向有记录的代表作');
  if(!open[task]||!match)needs.push('相应的分工页');
  if(!a.practice&&!a.mentors.some(Boolean)&&!a.joint&&!a.mail.some(r=>r.way===0))needs.push('带新人的实例');
  if(open[task]&&!a.coSigned&&(a.rescue===task&&!a.extraClass||x.flags.liang==='no'&&!x.flags.proof?.boundary&&task===1))needs.push('补位与原始记录的说明');
  const pass=needs.length===0;
  check(file.needs.join()===needs.join(),'反馈单遗漏缺项');
  check(file.task===task&&file.id===witness&&file.match===match&&file.complete&&file.pass===pass,'代表作与分工页核对');
  custom(6);reject('custom',6,'重复送审');
  check(x.career.promoted===pass&&x.pause===(pass?'newBadge':'oneMoreYear')&&x.career.reviewNeeds.join()===file.needs.join(),'评审结算与预览不符');
 };
 const checkCareer=(x,book)=>{
  const a=x.career,s=x.flags,job=book.青年教师,row=job.职称与团队;
  if(!['teach','lab'].includes(s.termChoice)){
   check(!a&&!row&&!x.story.some(r=>r.id==='rankDoor'),'离校后进入职称评审');return;
  }
  check(a&&row&&job.首聘去向===termJobs[s.termChoice][0]&&job.去向===book.去向,'纪念册首聘与最终去向');
  check(a.hadGroup===(s.termChoice==='lab')&&a.wasLead===(a.hadGroup||a.role==='lead'),'丢失原主持经历');
  check((a.rank===0||a.rank===1)&&a.finalRank===a.rank+Number(a.promoted)&&a.finalRank<=2,'职称跨级');
  check(a.role==='lead'?['lead','handover'].includes(a.finalRole):a.finalRole==='share','共同指导和项目交接混淆');
  check(x.job===postName(a.finalRank,a.finalRole)&&endingNote(x).includes(ranks[a.finalRank]),'结尾工牌和职称不一致');
  check(row.最终职称===ranks[a.finalRank]&&row.申报前职称===ranks[a.rank]&&row.申报方向===tracks[a.track]&&row.本轮申报===a.request,'纪念册职称与申报');
  const original=[claimLabels(a)[a.claim]||'未送审',groupMembers[a.witness]?.name||'未送审'];
  check(row.原送审.join()===original.join()&&row.次年补件.join()===(a.secondFile||[]).join(),'纪念册改写了首次送审材料');
  if(a.request==='次年通过'){
   const task=a.reviewNeeds.includes('本方向有记录的代表作')?(a.track?1:2):a.claim;
   check(a.revised?.claim===task&&a.revised.witness===a.crew[task]&&row.代表作===claimLabels(a)[task]&&row.证明人===groupMembers[a.crew[task]].name,'补交后应使用新代表作和相应证明人');
  }else check(!a.revised&&row.代表作===original[0]&&row.证明人===original[1],'未补交成功却改写了材料');
  check(row.曾独立带组===a.wasLead&&row.下一期===({share:'共同指导',lead:'继续独立主持',handover:'交接给任青'})[a.finalRole],'纪念册项目角色');
  check(a.reserve>=0&&a.reserve+sum(a.funds)+Number(a.storm==='当班人复核')===a.budget,'雨夜经费不守恒');
  check(row.项目总额===a.ceiling&&row.项目额度===a.budget&&row.共同预付===a.ceiling-a.budget&&row.剩余额度===a.reserve&&row.安排===a.scope,'纪念册项目经费');
  check(row.验收人===(a.role==='lead'?'本人':'任青')&&row.签字范围===(a.role==='lead'?a.signature:'任青核对已完成部分'),'纪念册验收人');
  check(row.分工.length===3&&row.分工.every((r,j)=>r.负责===groupMembers[a.crew[j]].name&&r.额度===a.funds[j]&&r.完成===a.done[j]&&r.陪练===(j===a.coach)),'纪念册分工');
  const trained=groupMembers.filter((m,i)=>a.mentors[i]||a.joint&&i===1).map(m=>m.name);
  check(row.能带新人.join()===trained.join(),'带教记录遗漏同行半程的赵川或重复计数');
  check(row.团队去向.length===3&&row.团队去向.every(line=>book.同行.includes(line))&&row.团队独立完成===a.autonomous,'纪念册团队去向');
  check(x.story.filter(r=>r.id==='projectSign').length===Number(a.role==='lead'),'独立负责人验收次数');
  check(row.项目招新.length===2&&row.项目招新.every((letter,i)=>letter.姓名===projectInvites(a)[a.mail[i].id].name&&letter.后来===projectInvites(a)[a.mail[i].id].after[a.mail[i].way]),'纪念册和招新回复不一致');
  check(['groupTerms','teamWall','inbox','bracket','lastPanel','newBadge','lateClass','writeBack'].every(id=>x.story.filter(r=>r.id===id).length===1),'职业章节重复或未完成');
  careers.add(a.finalRole);rulings.add(a.request);
 };
 const coverage=new Set(),side=new Set(),ends=new Set(),cases=new Set(),families=new Set();
 const tally={completed:0,long:0,missed:0,redo:0,revised:0,pocketPlan:0,pocketHand:0};
 const playHundred=()=>{
  const family=g.life.family.join(),carry=g.life.items.join(),identity=g.life.origin;
  for(let k=0;k<1100&&g.stage!=='end';k++){
   switch(g.stage){
    case 'event':{
     const valid=events[g.event].opts.map((a,i)=>g.c+(parseFx(a[1]).c||0)<0?-1:i).filter(i=>i>=0);
     chooseOpt(pick(valid));break;
    }
    case 'route':fixWeek(0);break;
    case 'fork':fork(k%2);break;
    case 'plan':confirmPlan();break;
    case 'outing':if(g.run.session.done)finishOuting();else chooseOuting(0);break;
    case 'place':autoTurn();break;
    case 'cross':{
     const ok=meetingActions().flatMap((a,i)=>a[2]?[]:[a[3]??i]);respond(ok[0]);break;
    }
    case 'table':settleTable();break;
    case 'evolve':evolve(k%2);break;
    case 'afterCross':afterCollision();break;
    case 'chalk':setIssue(true);break;
    case 'exam':handIn();break;
    case 'result':seeResults();break;
    case 'familyMeeting':meetFamily(g.week%3);break;
    case 'week':draft(g.draft[0]);break;
    case 'trait':learn(g.offer[0]);break;
    case 'apply':selectMajor(11);enroll();break;
    default:check(false,'未处理的日期');
   }
  }
  check(g.stage==='end'&&g.tests.length===4&&g.seen.length===100&&new Set(g.seen).size===100,'百日篇');
  check(g.c===g.run.beginMoney+sum(g.run.transactions.map(a=>a[2])),'百日余额');
  g.ending.words='还记得那次约定吗？';
  const points=g.tests.at(-1).total;
  check(fromHundred(),'毕业');
  check(g.life.family.join()===family&&g.life.origin===identity&&g.life.score===points&&g.life.items.join().startsWith(carry),'带回人生');
  check(g.life.schoolWords===g.ending.words&&g.life.at==='recording'&&g.life.school.共同经历.length===4,'百日纪念册');
  tally.long++;
 };
 // 同开局只继承身份、已选过的分岔和去向。前一本的存档不能被下一局写入。
 beginJourney(1337,'江禾');resetChild('小禾',4,false);
 go('custom',0);go('custom',1);go('pick',0);
 const former=g,saved=JSON.stringify(g);
 rideAgain(secondTicket(g.life));
 check(g.life.previous.paths.waiting==='和绿书包站一会儿'&&g.name==='小禾'&&g.life.temper===4&&g.life.family.join()===former.life.family.join(),'旧日记');
 check(!g.life.items.length&&!g.life.story.length&&!g.life.five&&sum(g.life.uses)===1,'新日记没有旧资源');
 go('custom',0);go('custom',2);go('pick',1);
 check(JSON.stringify(former)===saved,'新选择改变了旧日记');
 // 已约定不公开的试音、改用口述、母女私留、另录的新节目要分别处理。
 for(const [flags,n,branch,release] of [[{tapeClub:true},0,-1,'club'],[{tape:'口述'},0,-1,undefined],[{},2,1,'private'],[{},4,1,'private'],[{tapeClub:true},4,0,'public']]){
  beginJourney(61);
  const x=g.life;x.flags=flags;
  x.school={共同经历:[['录音',n,arcs[0].choices[branch]?.[0]||'尚未分支']]};
  arrive(x,'recording');
  const z=sceneFor(x);
  check(z.kind==='scene'&&(n!==4||!flags.tapeClub||z.body.includes('另录')),'保留之前的约定');
  go('pick');check(x.flags.release===release,'公开范围');
 }
 // 给每个新专业真实走访四处，核验改圈、上限与最后一次结算。
 for(let id=0;id<14;id++){
  beginJourney(550+id);
  const x=g.life;x.major=id===13?-1:id;x.five=1;x.flags.pack=true;
  arrive(x,'field');
  const z=sceneFor(x);
  check(z.records.length===4&&new Set(z.order).size===4,'走访数量');
  go('custom',0);go('custom',1);go('custom',2);
  check(!travel('custom',3),'不能透支走访');
  go('custom',4);go('custom',3);
  for(const i of [...x.circled])go('custom',i);
  for(const id of [0,1])go('custom',z.order.indexOf(id));
  go('custom',5);
  check(x.flags.trace&&!x.flags.ontime&&x.five===0&&x.paper===1&&x.pause==='fix','走访');
  go('next');go('pick',0);check(x.flags.field&&knows(x,'返工附录'),'返工');
 }
 const plan=(z,x)=>{
  if(canClip(x,z)&&pick([0,1])){
   go('clip');z=sceneFor(x);tally.pocketPlan++;
  }
  const order=z.items.map((v,i)=>i),options=[];
  // 从空选择探索，不强制把空闲填满。跳过冲突、没有许可或超预算的组合。
  function collect(p,first){
   const {locks,issue}=planInfo(x,z,p);
   if(!issue)options.push(p);
   for(let i=first;i<order.length;i++)if(!locks[i])collect([...p,i],i+1);
  }
  collect([],0);check(options.length,'没有可提交方案');
  let take=pick(options);
  // 有资格走试带时，先保留该支线。两轮计划均用正常可选项，不能凭空授予带组记录。
  if(['rankPlan','rankAgain'].includes(z.id)&&!coverage.has('pilotGroup')&&!x.career.hadGroup&&!canLead(x)){
   const prep=z.id==='rankPlan'?3:4;
   take=options.find(a=>a.length&&!a.includes(prep))??take;
  }
  if(z.id==='priority'&&take.length>1&&pick([0,1]))take.reverse();
  take.forEach(i=>go('mark',i));
  const cash=x.cash,expected=z.id==='campus'?campusCost(x,take):null;
  go('submit');
  if(expected!==null)check(x.cash===expected,'勤工岗 '+cash);
  if(z.id==='fieldPlan'||z.id==='seasons')check(!x.flags.water||x.flags.consent,'先同意再使用');
 };
 const playBoard=(z,x)=>{
  const before=JSON.stringify(g);
  go('deal',0);go('undo');check(JSON.stringify(g)===before,'撤回');
  if(x.five&&pick([0,1]))go('extra');
  const pocket=x.hand.findIndex(c=>c.once);
  if(pocket>=0&&pick([0,1]))go('deal',pocket);
  while(turnsLeft(x,z,x.picks)>0){
   const valid=x.hand.map((_,i)=>i).filter(i=>!x.picks.some(a=>a[0]===i));
   if(!valid.length)break;
   const todo=boardScore(x,z).done.flatMap((ok,i)=>ok?[]:[i]);
   if(!todo.length)break;
   go('focus',pick(todo));go('deal',pick(valid));
  }
  const used=x.picks.some(t=>t[0]===pocket);
  go('bank');if(used){check(!x.ticket,'夹页重复使用');tally.pocketHand++;}
 };
 function run(n){
  beginJourney(87+n*129883);
  families.add(g.life.family.join());
  const deep=n<12;
  // 第二聘期的操作不改变旧版测试为其余 540 局抽取的选择序列。
  let previousSeed;
  for(step=0;step<165;step++){
   if(g.stage!=='journey'){playHundred();continue;}
   const x=g.life,z=sceneFor(x);
   if(n<12||step%9===0){
    const saved=JSON.stringify(g);
    check(JSON.stringify(sceneFor(x))===JSON.stringify(z)&&JSON.stringify(g)===saved,'只读预览改变了状态');
    check(sceneFor(JSON.parse(saved).life).title===z.title,'续读');
   }
   check([x.cash,x.five,x.home,x.heart,x.study,x.paper,x.craft,x.work,...x.uses].every(v=>Number.isFinite(v)&&v>=0),'资源越界');
   check(x.five<=cap5&&x.heart<=10&&x.home<=10&&x.study<=20,'超过上限');
   coverage.add(z.id);
   if(z.id==='rankDoor'){
    previousSeed=seed;
    if(!brokenTrust&&!x.pause&&x.flags.liang==='no')brokenTrust=JSON.stringify(g);
   }
   if(z.id==='lateClass'&&x.pause)seed=previousSeed;
   if(x.pause){go('next');continue;}
   if(z.id==='detour')side.add(x.cross.id);
   if(z.id==='missed')tally.missed++;
   if(z.kind==='end'){
    const book=tripCopy(x);tickets.add(book.结局);
    check(book.去向&&book.走过的路.length===x.story.length&&x.story.at(-1).id==='writeBack','终点');
    check(!JSON.stringify(book).includes('undefined'),'纪念册空值');
    check(x.position!=='teach'||x.flags.degree==='博士','教职');
    if(x.position==='teach'){
     const s=x.flags,job=book.青年教师;
     check(job.去向===book.去向&&job.学生去向.length===2,'青椒去向');
     check(job.接受续聘===['lab','teach'].includes(s.termChoice),'聘约');
     check(!job.接受续聘||job.续聘邀请,'续聘资格');
     check(s.termChoice!=='lab'||canLead(x),'独立带组资格');
     check(s.fileSet.every(t=>termPapers(x).some(d=>d.title===t)),'提交了没有做过的工作');
     check(!canResumeTerm(g)&&x.story.filter(r=>r.id==='termPhoto').length===1,'重复毕业');
     checkCareer(x,book);
     termEnds.add(s.termChoice);decisions.add(job.首聘);helpers.add(visitLetter(x)[0]);
    }
    ends.add(x.position+(x.flags.flip?'+':x.flags.sharedEnd?'=':'-'));
    tally.completed++;return;
   }
   switch(z.kind){
    case 'gate':go('custom',0);go('custom',pick([1,2]));break;
    case 'examSheet':{
     const original=z.r.original;
     if(z.visit)reject('custom',z.discard,'临时站排除的干扰项仍可点');
     if(z.at===0&&z.order.length>1){
      custom(original);go('undo');check(preview().r.original===original,'重看改变了原卷');
     }
     custom([4,original,0][n%3]);break;
    }
    case 'stop':{
     if(n%13===0){custom(61);break;}
     custom(n%4);reject('custom',60,'临时站空交');
     for(let j=0;j<4&&!preview().d.ready;j++){
      const state=preview(),legal=counts(9).flatMap((_,i)=>state.active(i)?[i]:[]);
      check(legal.length,'临时站卡住');custom(10+pick(legal));
     }
     check(preview().d.ready,'临时站未完成');custom(60);break;
    }
    case 'windows':{
     reject('custom',5,'未查窗便离开');
     const i=pick(z.canAsk?[0,1,2,3,4]:[0,1,2,3]);custom(i);
     reject('custom',i,'重复开同一扇窗');
     if(!preview().fixed&&pick([0,1]))custom((i+1)%4);
     custom(preview().fixed?5:pick([5,6]));break;
    }
    case 'proof':{
     const five=x.five;
     reject('custom',7,'空交返修信');
     if(five&&pick([0,1]))custom(6);
     for(let c=0;c<5;c++){
      const d=preview().desk,free=d.choices.flatMap(t=>t.lock?[]:[t.i]);
      if(!free.length)break;
      const i=pick(free);custom(i);reject('custom',i,'重复提交便签');
     }
     const before=preview().desk;
     check(before.left>=0&&before.free<=before.limit&&x.five===five,'接力或预扣错误');
     custom(7);
     check(x.five===Math.min(cap5,five-Number(before.proof.nights>2)+Number(before.proof.support)),'接力收费错误');
     break;
    }
    case 'paper':go('custom');go('custom');break;
    case 'clock':go('custom',1);go('custom',0);go('custom',2);break;
    case 'shiftReview':{
     reject('custom',5,'没批注就把表交回');
     if(n%5===4)go('custom',4);
     else{go('custom',n%4);preview();go('custom',5);}
     break;
    }
    case 'subjects':for(const s of combinations[n%12])go('custom',[...first,...extras].indexOf(s));go('custom',6);break;
    case 'plan':plan(z,x);break;
    case 'table':playBoard(z,x);break;
    case 'roster':{
     const funds=[0,0,0];
     for(let i=0;i<x.career.budget&&pick([0,1,1]);i++)funds[pick([0,1,2].filter(j=>funds[j]<3))]++;
     roster(x,pick([[0,1,2],[1,2,0],[2,0,1]]),funds,x.five?pick([-1,0,1,2]):-1);
     break;
    }
    case 'intake':reply(x,pick([-1,0,1]));break;
    case 'hearing':{
     const claim=pick([-1,0,1,2]);
     panel(x,claim,pick([x.career.crew[claim],0,1,2]));
     break;
    }
    case 'clinic':{
     const five=x.five,has=knows(x,'第一届的合照');
     check(!has&&!travel('custom',10),'答疑不准空交');
     for(const j of [0,3,6])go('custom',j+pick([0,1,2]));
     if(five&&pick([0,1]))go('custom',9);
     if(studioPlan(x).issue){go('custom',6);if(studioPlan(x).issue)go('custom',0);}
     const used=studioPlan(x).cost>3;
     check(!studioPlan(x).issue&&x.five===five,'超预算或预先收费');
     go('custom',10);check(x.five===five-Number(used),'留给试讲的五分钟');break;
    }
    case 'folio':{
     const files=termPapers(x),m=files.findIndex(d=>d.kind===0),n=files.findIndex(d=>d.kind!==0);
     if(files.length)check(!travel('custom',9),'有材料不能空交');
     if(m>=0&&n>=0&&pick([0,1])){go('custom',m);go('custom',n);}
     else if(files.length)go('custom',pick(files.map((_,i)=>i)));
     const pass=readFileSet(x).pass;
     go('custom',9);
     check(x.flags.firstPass===pass,'送审和预览不符');break;
    }
    case 'field':{
     cases.add(x.major);go('custom',0);go('custom',1);
     if(z.budget>2&&pick([0,1])){go('custom',2);go('custom',2);}
     go('custom',5);if(!x.flags.trace)tally.redo++;break;
    }
    case 'tape':
     check(!travel('custom',1),'撤回片段');
     if(pick([0,1])){go('custom',3);go('custom',0);}
     go('custom',4);check(!x.flags.mix.includes('母女闲聊'),'不能公开');break;
    case 'defend':{
     for(const i of [0,1,2])go('custom',i);go('custom',5);
     check(x.objection&&x.at==='oral','答辩反馈');tally.revised++;
     for(const i of [...x.picks])go('custom',i);
     for(const i of [3,4,x.flags.scope==='公开材料'?2:1])go('custom',i);go('custom',5);break;
    }
    case 'flip':if(pick([0,1]))go('flip');break;
    case 'scene':case 'write':break;
    default:check(false,z.kind);
   }
   if(['flip','scene','write'].includes(z.kind)){
    const list=sceneFor(x).answers.flatMap((a,i)=>a.lock?[]:[i]);
    check(list.length,'没有出口');
    const pilot=z.id==='groupOffer'&&!coverage.has('pilotGroup')&&z.answers[0].next==='pilotGroup';
    const applyLab=z.id==='termChoice'&&!termEnds.has('lab')&&canLead(x)&&z.answers[1].label==='留下独立带组';
    const forced=applyLab?1:z.id==='depth'?(deep?1+n%2:0):deep&&z.id==='split'?1:pilot?0:null;
    let chosen=forced??pick(list);
    // 余下博士局按普通选项抽取。先让有资格的几届走完评审和试带。
    if(z.id==='offers'&&x.flags.degree==='博士'&&list.includes(0)&&(!coverage.has('pilotGroup')||termEnds.size<4||n%3!==0))chosen=0;
    if(z.id==='groupOffer'&&!coverage.has('projectSign'))chosen=0;
    if(z.id==='pilotGroup'&&!coverage.has('projectSign'))chosen=0;
    if(z.id==='rankPanel'&&!coverage.has('rankAgain'))chosen=1;
    if(z.id==='termChoice'&&!coverage.has('pilotGroup')&&!canLead(x)&&x.flags.renew)chosen=0;
    check(list.includes(chosen),'覆盖分支时选了锁定项');
    go('pick',chosen);
   }
  }
  check(false,'路径超长');
 }
 // 旧版的搬家奖励可能已到上限，或在旧书包已有同一件物品。补玩只应还原确实获得的部分。
 for(const preowned of [false,true]){
  beginTerm(0,7124);
  const x=g.life,item=tableAtHome[x.family[0]][2];
  x.home=preowned?10:6;x.heart=9;x.flags.renew=true;
  if(preowned)x.items.push(item);
  x.story.push({id:'teacherAfter',label:'两周以后'});
  arrive(x,'homecoming');go('pick',1);go('pick',0);x.words='寄回家';go('pick',0);
  const saved=g,before=JSON.stringify(saved);
  check(canResumeTerm(saved)&&x.at==='last'&&x.heart===10&&x.flags.written,'旧版结尾');
  check(resumeTerm(saved),'补玩入口');
  const y=g.life;
  check(y.at==='termDesk'&&y.home===(preowned?10:6)&&y.heart===9&&knows(y,item)===preowned,'还原搬家前的信任和物品');
  check(!y.flags.tableAtHome&&!y.flags.renew&&!y.flags.written&&y.words===''&&!canResumeTerm(g),'提前读到尾声');
  g=JSON.parse(JSON.stringify(g));backToEpilogue(g.life);
  const z=g.life;
  check(z.at==='last'&&z.home===(preowned?10:7)&&z.heart===10&&z.items.filter(v=>v===item).length===1,'搬家奖励重复');
  check(z.flags.tableAtHome&&z.flags.written&&z.words==='寄回家'&&z.story.filter(v=>v.id==='writeBack').length===1,'日记留言丢失');
  check(JSON.stringify(saved)===before,'更改了原日记');
 }
 beginTerm(0,379);arrive(g.life,'termDesk');
 for(const i of [0,1,4,6])go('custom',i);
 check(g.life.picks.join()==='1,4,6'&&studioPlan(g.life).cost===4&&!travel('custom',10),'时间冲突未挡住');
 for(const i of [9,9,9])go('custom',i);
 g=JSON.parse(JSON.stringify(g));
 check(!studioPlan(g.life).issue&&g.life.five===1,'预排时扣除了五分钟');
 go('custom',10);
 check(g.life.five===0&&g.life.pause==='linTalk'&&!travel('custom',10),'发出时间表重复计费');
 console.log('补玩前后信任、心气上限、旧物、留言和答疑时间通过');
 for(let n=0;n<540;n++)run(n);
 check(Object.keys(stations).every(s=>coverage.has(s)),'未走过 '+Object.keys(stations).filter(s=>!coverage.has(s)));
 // 追加定向局，不把直达入口的站点计入前面从入学开始的 540 局覆盖。
 let careerCases=0;
 const careerRun=({start,track,prep,first=0,again,rank,group=0,pilot,terms=0,rain=0,sign=0,
  crew=[0,1,2],funds=[0,1,1],coach=-1,independent=false,overtime=false,claim,wrong=false,redo,badge=0,role,finalRank,signed=false,fromLife=false,expect})=>{
  if(fromLife){g=JSON.parse(brokenTrust);start=Number(g.life.flags.termChoice==='lab');careerCases++;}
  else beginSecondTerm(start,732+careerCases++);
  const x=g.life;
  const at=id=>check(!x.pause&&x.at===id,'预期到达 '+id);
  const advance=()=>{if(x.pause)go('next');};
  const choose=(id,i)=>{at(id);go('pick',i);advance();};
  const submit=(id,list)=>{
   at(id);reject('submit',0,'未排课直接交');
   for(const i of list)go('mark',i);
   check(!planInfo(x,preview()).issue,'准备工作时间冲突');
   go('submit');advance();
  };
  choose('rankDoor',track);if(x.at==='lateSeat')choose('lateSeat',1);submit('rankPlan',prep);
  check(x.career.rank===0&&x.career.hadGroup===!!start,'直达入口错误授职');
  choose('rankPanel',first);
  if(again!=null){
   check(x.career.rank===0,'等一学年前已晋升');
   const heart=x.heart;
   const fix=firstDefects(x.career).map(t=>rankFixes.findIndex(([n])=>n===t));
   submit('rankAgain',again?[4]:fix);
   if(!again)check(x.career.rankRepair.length===fix.length,'补件记录遗漏');
   check(x.heart===heart-Number(again===0),'复评时间成本');
  }
  check(x.career.rank===rank&&knows(x,'副教授聘书')===(rank===1)&&!!x.career.reapplied===(again===0),'首轮职称或复评聘书');
  choose('groupOffer',group);
  if(pilot!=null)choose('pilotGroup',pilot);
  check(x.career.role===(role==='share'?'share':'lead'),'试带和主持混淆');
  choose('staffMeet',0);
  const lead=role!=='share',base=4+Number(!!start)+Number(prep.includes(4));
  check(x.career.budget===base,'主持经历或经费申请未计入');
  choose('groupTerms',terms);
  check(x.career.earmark===(lead?-1:terms+1)&&x.career.threshold===(lead?3+terms:3)&&x.career.budget===base+(lead?terms:-1),'扩班或预付与选择不符');
  at('teamWall');roster(x,crew,funds,coach);advance();
  const reserve=x.career.reserve,cash=x.cash;
  if(!reserve)reject('pick',0,'机动经费不能透支');
  choose('rainCall',rain);
  check(x.career.reserve===reserve-Number(rain===0)&&x.cash===cash,'雨夜重复收费或挪用生活费');
  if(lead){
   const done=x.career.done.slice(),heart=x.heart;
   choose('projectSign',sign);
   check(x.career.signature===(sign?'延期复核后签字':done.every(Boolean)?'签下全部三项':'只签确认过的部分'),'签字范围与现有进度不符');
   check(x.career.done.every((v,j)=>v===(!!sign||done[j]))&&x.heart===Math.max(0,Math.min(10,heart+(sign?-2:1))),'延期验收进度或心气');
  }
  const late=!x.career.done[2],heart=x.heart;
  choose('creditPage',0);at('handoffTable');
  check(x.career.lateReport===late&&x.career.done[2]&&x.heart===Math.max(0,heart-Number(late)),'未完成的试讲必须补好再公开');
  check(preview().turns===3+Number(lead&&sign===1),'延期复核没有增加带教行动');
  if(!x.five)reject('extra',0,'没有五分钟不能加时');
  reject('bank',0,'带教不准空交');
  if(independent){go('deal',2);go('focus',1);go('deal',1);}
  else if(overtime){
   const n=preview().turns;
   for(let i=0;i<n;i++)go('deal',i);
   reject('deal',n,'没用五分钟却额外出牌');
   go('extra');go('deal',n);
   reject('extra',0,'用完加时后仍可取消');
   reject('deal',n+1,'一枚五分钟多用两次');
   check(x.five===1,'加时预览提前扣除五分钟');
  }else go('deal',0);
  go('bank');advance();
  if(overtime)check(x.five===0&&x.career.mentors.filter(Boolean).length===1,'加时收费或带教人数');
  choose('awayNight',independent||overtime?0:wrong?2:1);
  check(x.career.autonomous===independent,'独立交接条件错误');
  at('inbox');reply(x,wrong?-1:track);advance();
  if(signed)go('flip');
  choose('bracket',0);at('lastPanel');
  check(!!x.career.coSigned===signed,'核对署名没有记入分工页');
  const witness=claim<0?-1:(crew[claim]+Number(wrong))%3;
  panel(x,claim,witness);advance();
  if(claim>=0)check(x.career.claim===claim&&x.career.witness===witness,'首份送审材料登记错误');
  if(redo){
   const todo=['本方向有记录的代表作','相应的分工页','带新人的实例'];
   check(!x.career.promoted&&x.career.request==='首轮未通过','缺项仍能提前晋升');
   submit('oneMoreYear',redo);
   check(x.career.secondFile.join()===redo.filter(i=>i!==3).map(i=>todo[i]).join(),'补做项目和提交内容不符');
  }
  check(x.career.promoted===(finalRank>rank),'评议结果与职称不符');
  choose('newBadge',badge);choose('lateClass',track);
  choose('homecoming',1);choose('studio',0);choose('writeBack',1);at('last');
  const book=tripCopy(x),row=book.青年教师.职称与团队;tickets.add(book.结局);
  checkCareer(x,book);
  if(expect)check(book.结局===expect,'预期 '+expect+'，实际 '+book.结局);
  check(x.career.finalRole===role&&x.career.finalRank===finalRank&&knows(x,'教授聘书')===(finalRank===2),'聘任和岗位没有分别结算');
  check((claim<0)===(row.代表作==='未送审'&&row.证明人==='未送审'),'暂缓时仍伪造送审材料');
  check(!JSON.stringify(book).includes('undefined')&&book.走过的路.length===x.story.length,'职业纪念册遗漏');
 };
 careerRun({start:0,track:0,prep:[0,1,3,4],rank:1,crew:[1,2,0],funds:[2,1,1],coach:1,independent:true,claim:0,role:'lead',finalRank:2});
 careerRun({start:1,track:1,prep:[0,2],rank:1,terms:1,funds:[0,1,2],rain:1,claim:1,badge:1,role:'handover',finalRank:2});
 careerRun({start:0,track:0,prep:[5],first:2,rank:0,pilot:0,funds:[3,1,0],rain:1,claim:2,role:'lead',finalRank:1});
 careerRun({start:0,track:1,prep:[0],again:0,rank:1,group:1,crew:[2,0,1],funds:[0,0,0],rain:2,claim:2,wrong:true,redo:[0,1,2],role:'share',finalRank:2});
 careerRun({start:1,track:0,prep:[0,1],first:1,again:1,rank:0,group:1,terms:1,claim:-1,role:'share',finalRank:0});
 careerRun({start:1,track:1,prep:[0,2],rank:1,claim:1,wrong:true,redo:[3],role:'lead',finalRank:1});
 careerRun({start:0,track:0,prep:[0,1,3,4],rank:1,crew:[1,2,0],funds:[2,1,1],coach:1,independent:true,claim:0,signed:true,badge:1,role:'handover',finalRank:2,expect:'倒数第二排的听课人'});
 careerRun({start:1,track:1,prep:[0,2],rank:1,terms:1,funds:[0,1,2],rain:1,claim:1,role:'lead',finalRank:2,expect:'讲台和第三把钥匙'});
 check(brokenTrust,'未走到带着梁敏的遗憾入职的学年');
 careerRun({fromLife:true,track:0,prep:[0,1],rank:1,group:1,terms:1,rain:1,claim:2,signed:true,role:'share',finalRank:2,expect:'每个人自己落笔'});
 // 相同分工和雨夜选择，延期验收后可直接送审，只签已完成部分则缺核验记录。
 for(const sign of [0,1]){
  careerRun({start:1,track:1,prep:[0,2],rank:1,crew:[2,0,1],funds:[0,0,0],rain:2,sign,overtime:true,
   claim:1,redo:sign?null:[0,1],role:'lead',finalRank:2});
 }
 check(careers.size===3&&rulings.has('次年通过')&&rulings.has('次年仍留任现职')&&rulings.has('主动暂缓')&&rulings.has('同行评议通过'),'缺少职业结果');
 check(mailPairs.size===3&&mailActions.size===3,'没覆盖所有来信组合和回信方式');
 check(ticketKeys.length===18&&tickets.size===ticketKeys.length&&ticketKeys.every(t=>tickets.has(t)),'车票夹与实得结局不同 '+ticketKeys.filter(t=>!tickets.has(t)));
 console.log('结局',tickets.size,...tickets);
 console.log('项目招新 · 三对来信、三种安排、读档与冲突检查通过');
 console.log('职称与带组 ·',careerCases,'局定向复核',...careers,...rulings);
 check(side.size===Object.keys(corners).length,'缺插曲 '+Object.keys(corners).filter(s=>!side.has(s)));
 check(ends.size===9&&tally.completed===540&&tally.long===12&&tally.missed&&tally.redo&&tally.revised&&tally.pocketPlan&&tally.pocketHand,'分支覆盖 '+[...ends]);
 check(termEnds.size===4&&decisions.size===4,'缺少首聘结局 '+[...termEnds]+' '+[...decisions]);
 console.log('首聘',...termEnds,'评审',...decisions,'晚间来信',...helpers);
 console.log('长篇通过',tally,'站点',coverage.size,'插曲',side.size,'家庭',families.size,'职业选择',ends.size,'走访题组',fieldNotes.length);
}
new Function(source+'\n('+test.toString()+')()')();
