'use strict';
// 只读取模块清单，沿正式版的日期、邀约和出牌入口推进。页面片段同样可在 Node 中预览。
const fs=require('node:fs');
const {core}=require('../src/build.cjs');
const source=[...core,'views','table-ui','street-ui'].map(n=>fs.readFileSync(__dirname+'/../src/'+n+'.js','utf8')).join('\n');
function test(){
 const check=(ok,why)=>{if(!ok)throw Error([why,g.origin,g.d,g.stage].join(' · '));};
 const snap=()=>JSON.stringify(g);
 const load=s=>{g=JSON.parse(s);};
 const open=(method,n=0)=>start({name:'江禾',seed:770371+7919*n,method,mem:method===1?3:0,
  combo:0,dorm:false,trait:0,family:[0,1,1],temper:1,wish:0,way:0});
 // 不在课表里替玩家加练、取牌或答题。遇到现场和考试就停下。
 const forward=()=>{
  for(let j=0;j<500;j++){
   switch(g.stage){
    case 'table':case 'exam':case 'end':return;
    case 'event':chooseOpt(events[g.event].opts.findIndex(a=>g.c+(parseFx(a[1]).c||0)>=0));break;
    case 'route':fixWeek(0);break;
    case 'plan':confirmPlan();break;
    case 'fork':fork(0);break;
    case 'place':autoTurn();break;
    case 'cross':respond(meetingActions()[0][2]?1:0);break;
    case 'evolve':evolve(1);break;
    case 'afterCross':afterCollision();break;
    case 'chalk':setIssue(true);break;
    case 'result':seeResults();break;
    case 'familyMeeting':meetFamily(0);break;
    case 'week':draft(-1);break;
    case 'trait':learn(g.offer[0]);break;
    case 'apply':selectMajor(11);enroll();break;
    default:check(false,'意外日期');
   }
  }
  check(false,'未到下一站');
 };
 const read=()=>{
  const before=snap(),text=fieldMoveStrip(),opts=fieldMoves();
  for(const id of g.hand)tablePreview(id,planCard(id));
  check(!schoolMove(-1)&&text===fieldMoveStrip()&&before===snap(),'预览、无效选择改变了现场');
  check(!text.includes('undefined')&&opts.every(([i])=>text.includes('data-a="schoolMove" data-i="'+i+'"')),'可选操作在牌桌上缺失');
  return opts;
 };
 const select=i=>{
  const before=[g.seed,g.t,g.e,g.c,g.spare,g.method.level].join();
  check(schoolMove(i)&&selectedMove()[0]===i,'预选失败');
  check(before===[g.seed,g.t,g.e,g.c,g.spare,g.method.level].join(),'预选提前收费');
 };
 const put=id=>{
  check(g.hand.includes(id),'缺牌 '+id);
  const p=planCard(id),before=g.t,n=g.spent.length;
  check(!p.block,cards[id].name+'被锁定');
  play(id);
  check(g.t===before-p.ap+Number(g.method.id===3&&p.method.ready&&!p.method.move)&&g.spent.length===n+1,'时段结算与预览不符');
 };
 const take=t=>put(g.hand.find(i=>typeOf(i)===t&&!planCard(i).block));
 const reload=()=>{const before=snap();load(before);check(snap()===before,'读档改变状态');};
 // 同一封邀约的两种回应应有各自的现场顺序，冲刺期再多一手。预览从不改写牌库。
 open(0);check(Object.keys(storySteps).length===20,'缺现场脚本');
 for(const key of Object.keys(storySteps)){
  check(dispatches.some(q=>q.key===key),'找不到邀约 '+key);
  const seen=new Set();
  for(const i of [0,1])for(const sprint of [false,true]){
   const seq=[],before=snap(),text=sequenceJob({key},i,seq,-1,false,sprint);
   check(seq.length===3+Number(sprint)&&seq.length===text.length&&text.every(Boolean),'缺步骤 '+key);
   check(seq.every(t=>Number.isInteger(t)&&t>=0&&t<types.length),'无效牌型 '+key);
   check(snap()===before,'预览改变状态');seen.add(text.join());
   const second=[];g.method.results.push({kind:0,seq});
   sequenceJob({key},i,second,-1,false,sprint);g.method.results.pop();
   check(seq.join()!==second.join(),'重复动作未换收尾 '+key);
  }
  check(seen.size===4,'两封回信缺少区别 '+key);
 }
 for(let m=0;m<4;m++){
  open(m);const before=snap();
  for(const id of g.deck)check(draftNote(id)&&!draftNote(id).includes('undefined'),'挑牌提示 '+id);
  check(snap()===before,'挑牌提示改变手牌');
 }
 for(let n=0;n<12;n++){
  open(0,n);forward();g.sel=0;
  const start=snap(),id=giftId();
  read();select(1);select(0);put(id);put(1);
  check(g.flow.echo===id&&planCard(id).ap===0&&g.method.bookmark==null,'当场重打');
  load(start);put(id);select(1);reload();put(1);
  check(!g.hand.includes(id)&&g.method.bookmark===0&&g.flow.done&&!schoolMove(0),'留到下次仍能重复取回');
  settleTable();reload();forward();
  check(g.stage==='table'&&g.flow.bookmark===0&&g.method.bookmark==null,'下次现场回放丢失');
  g.sel=1;check(!planCard(id).method.saved,'跨科兑现回放');
  g.sel=0;
  const p=planCard(id);
  check(p.method.saved&&p.method.wild&&p.ap===0,'保存的同科回放无效');
  put(id);check(g.flow.bookmark==null&&g.flow.redeemed===0,'回放重复兑现');
  settleTable();check(g.method.results.at(-1).redeemed===g.sub[0]&&schoolTraining().choices===1,'回放未写入手账');

  open(1,n);forward();
  const [option,,who]=read()[1],mate=friendBase+who;
  select(option);put(giftId());
  check(!g.flow.done&&g.flow.relay===mate&&g.method.level===0&&!schoolMove(0),'递牌即算接棒或还能换人');
  read();reload();
  const before=snap(),trust=g.friend[who];
  check(trust<4&&!g.bonds[who].together&&planCard(mate).ap===1,'新伙伴接棒费用');
  settleTable();check(!g.method.results.at(-1).linked&&schoolTraining().choices===0,'空等也算配合');
  load(before);put(mate);
  check(g.friend[who]===trust+1&&g.method.level===1&&g.flow.done,'接棒后信任与经验');
  settleTable();check(schoolTraining().choices===1,'指定搭档未记录');

  open(3,n);forward();
  const [pick,,chosen]=read()[1];
  put(giftId());take(1);select(pick);reload();
  const two=snap(),size=g.hand.length;
  select(0);take(2);
  check(g.hand.length===size+1&&!g.flow.sketch&&g.flow.done,'三色应补两张');
  load(two);take(2);
  check(g.hand.length===size&&g.flow.sketch===chosen&&g.hand.includes(chosen)&&g.flow.done,'三色定向取牌');
  check(planCard(chosen).ap===0&&planCard(chosen).method.wild,'指定牌失去免时或万能');
  put(chosen);check(g.flow.sketch==null&&!g.flow.free.includes(chosen),'指定牌被重复使用');
 }
 // 同一手在相同随机状态下分别走省时、冲刺。旧版的免费两张牌可以零风险直接完成赶车。
 let bus=0,examsTested=0,links=0;
 for(let n=0;n<48;n++){
  open(2,n);
  for(let step=0;step<32;step++){
   forward();
   if(g.stage==='end')break;
   if(g.stage==='exam'){
    const k=examOrder.findIndex((_,i)=>!examCards(i)[3][5]);
    if(k<0||focusBudget()<2){handIn();continue;}
    check(!schoolMove(k),'没偏重就能换考试做法');
    prioritize(k);
    check(examTactic(k)===3&&examPlayRow(k,focusBudget()).includes('冲刺'),'缺少冲刺选择');
    const before=snap();
    check(schoolMove(k)&&examTactic(k)===2&&schoolMove(k)&&examTactic(k)===3,'变更考试策略失败');
    if(n%2)schoolMove(k);else load(before);
    reload();const expected=examCards(k)[n%2?2:3][0];
    handIn();
    check(g.tests.at(-1).rows[examOrder[k]].tactic===expected,'交卷与偏重选项不符');
    examsTested++;continue;
   }
   const o=g.table;
   take(4);
   if(g.method.path===1&&o.kind===2){
    read();const before=snap();
    for(const i of [0,1]){
     load(before);select(i);reload();
     const attack=g.hand.find(k=>typeOf(k)===3),p=planCard(attack),v=impact(attack,p);
     check(i?p.ap>0:p.ap===0,'冲刺与免时叠加');
     check(v.add===2+i&&v.lo===2-i&&v.hi===3-i,'赶车风险或进度区间');
     put(attack);
     check(!completeNow()&&g.table.points===v.add&&g.table.risk>=v.lo&&g.table.risk<=v.hi,'两张牌提前赶上车或实际风险异常');
     check(!schoolMove(0)&&g.flow.done,'已冲刺还能改选');
    }
    bus++;
   }else take(3);
   settleTable();links+=Number(g.method.results.at(-1).linked);
  }
  const r=schoolTraining();
  check(g.stage==='end'&&g.tests.length===4&&r.id===2&&r.path===1,'百日或进阶未完成');
  check(r.plays===sum(g.xp)&&r.links===g.method.results.length&&r.wins===g.method.results.filter(v=>v.win).length,'传给长篇的练习记录错误');
 }
 check(bus>48&&examsTested>0,'未充分走到赶车和考场');
 // 旧档只有逐牌经验。模拟旧长篇带入的 4 次童年经验，不能把它算作高三练习。
 open(0);delete g.method.plays;g.life={uses:[2,0,0,0]};g.xp[giftId()]=4;
 forward();settleTable();
 check(schoolTraining().plays===0&&!schoolTraining().links,'空收工冒领专精');
 forward();put(giftId());check(schoolTraining().plays===1,'旧档新出牌没有记入');
 // 已相识的搭档在信任 4 时免时段。旧版已在递牌时记过配合，读回后不能再记一次。
 open(1);forward();
 const who=tableFriend();g.friend[who]=4;
 put(giftId());check(planCard(friendBase+who).ap===0,'熟人接棒仍收费');
 g.flow.done=true;g.method.level=1;g.method.links.push([g.d,'旧版已接棒',g.sub[g.sel]]);
 reload();put(friendBase+who);check(g.method.level===1&&schoolTraining().links===1,'旧档重复发配合经验');
 check(pals.every(([p,name])=>names[p]===name&&cards[friendBase+p].from===name),'同学与同伴牌姓名不符');
 check(sharedPlans.every(([p],i)=>dispatches.find(q=>q.gate==='invite'+i)?.p===p),'邀约给错了同学');
 // 把二诊当天的精力设在加单门槛附近。直接检查入考状态，避免把第二天事件的变化当成夜间恢复。
 let shiftsTested=0;
 for(let id=0;id<3;id++)for(let n=0;n<4;n++)for(const left of [0,5,6,36])for(let bed=0;bed<3;bed++){
  open(0,n);g.d=22;g.week=4;g.stage='place';g.plan.bed=bed;g.run.job[id]=n;
  g.e=jobs[id][2]+left;g.s=69;if(left===36)g.c=997;
  check(reserveOuting(id,0)&&g.stage==='outing','没有进入兼职');
  const before=snap(),choices=shiftChoices(g.run.session),extra=shiftPreview(g.run.session,0);
  check(before===snap()&&choices[0][2]===(left<6)&&!choices[1][2],'兼职预览错误地锁定或扣费');
  if(left<6){chooseOuting(0);check(snap()===before,'精力透支仍发加单工资');}
  for(const i of left<6?[1]:[0,1]){
   load(before);
   const {session:o}=g.run,plan=i?shiftPreview(o,i):extra,cash=g.c;
   check(choices[i][0].includes('实收 '+plan.income+' 元')&&choices[i][1].includes('睡后精力 '+plan.rested+'，压力 '+plan.pressure),'漏显实收或作息影响');
   chooseOuting(i);chooseOuting(i);
   check(o.done&&g.run.job[id]===n+1&&g.run.outings.length===1&&g.t===0,'重复结算或时段未用完');
   check(g.c===Math.min(999,cash+o.base+(i?0:6))&&g.c-cash===plan.income&&g.run.profits===plan.income&&g.run.fromWork===plan.income,'工钱入账有误');
   check(g.e===plan.energy&&g.s===plan.stress&&(i||g.e===left-6&&g.s===73),'兼职扣精力或压力有误');
   finishOuting();
   check(g.stage==='exam'&&g.e===plan.rested&&g.s===plan.pressure&&g.sleep===beds[bed][1],'考前作息预览与结算不符');
   shiftsTested++;
  }
 }
 console.log('百日变招通过 · 三种打法各 12 个首周，后程发力 48 局完整百日',{bus,examsTested,links,shiftsTested});
}
new Function(source+'\n('+test.toString()+')()')();
