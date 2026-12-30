'use strict';
const fs=require('node:fs');
const run=()=>{
 const check=(v,m)=>{if(!v)throw Error(m+' · '+g?.d+' '+g?.stage);};
 const seen=new Set(),daily=new Set(),lines=new Set(),families=new Set(),weekly=new Set(),scores=[[],[],[],[],[],[]];
 const tables=[0,0,0],wins=[0,0,0],styles=[0,0,0,0],evolves=new Set();
 const census={shifts:0,lessons:0,owned:0,follow:0,miss:0,fix:0,press:0,rerolled:0,shared:0};
 const perks=new Set(),storySets=new Set(),firstPass=[];
 const keys=dispatches.map(x=>x.key);
 check(new Set(keys).size===keys.length,'故事编号重复');
 for(const node of dispatches)for(const [,fx,,to] of node.acts){parseFx(fx);if(to)check(keys.includes(to),to);}
 for(const ev of events)for(const [,fx] of ev.opts)parseFx(fx);
 const launch=(n,mode)=>{
  const config={method:n%4,family:[n%6,Math.floor(n/6)%5,Math.floor(n/30)%4],name:'河岸',seed:770371+7919*n,mem:n%4,dorm:!!(n%2),combo:n%12,trait:n%24,goal:555,temper:Math.floor(n/3)%5,wish:n%4,way:mode===4?n%3:0};
  start(config);families.add(config.family.join());
  for(let j=0;j<1500&&g.stage!=='end';j++){
   const s=g.run;
   switch(g.stage){
    case 'event':{
     if(bookend())for(const x of s.options)check(!seenNode(x.id)&&whyHere(dispatches[x.id]),"周初来信条件");
     if(bookend()&&mode===4)g.method.pin=g.deck.at(-1);
     if(bookend()&&mode>1){g.method.manual=mode!==5;g.method.alt=true;}
     const opts=events[g.event].opts.map(([a,f],k)=>({k,c:g.c+(parseFx(f).c||0)})).filter(x=>x.c>=0);
     chooseOpt(opts[(g.d+n)%opts.length].k);break;}
    case 'route':{
     const pending=s.shared.find(x=>x.week+1===g.week);
     if(pending)check(s.options.some(x=>x.id===pending.id),'共同邀约没收到');
     if(mode===4&&!pending&&s.rolls&&g.week%3===0){reroute();census.rerolled++;for(const x of s.options)check(whyHere(dispatches[x.id]),'换路条件');}
     check(s.options.length>=1&&new Set(s.options.map(x=>x.id)).size===s.options.length,'岔路重复');
     for(const x of s.options)check(!seenNode(x.id),'事件重复');
     const idx=pending?s.options.findIndex(x=>x.id===pending.id):mode===4?(g.week+n)%s.options.length:0;
     fixWeek(idx);break;}
    case 'fork':fork(n%2);break;
    case 'plan':{
     g.crossPromise=mode===4||g.week%2===0;
     g.plan.days=mode===0?[]:mode===3?openDays():s.way===1?[0]:[0,2,5].filter(i=>i!==crossOffset());
     if(g.plan.days.length===2)g.plan.days.push(openDays().find(i=>!g.plan.days.includes(i)));
     if(mode===4){
      if(!hasThing(s.wish)&&price(s.wish)<=g.c)buyGood(s.wish);
      const shared=sharedPlans.findIndex((_,i)=>!sharedStatus(i));
      if(n%2===0&&shared>=0){
       const money=g.c,first=sharedPlans[shared];check(sharePlan(shared)&&!sharePlan(shared)&&g.c===money-first[2],'重复邀请');
       census.shared++;
      }
      const id=(n+g.week)%6;reserveOuting(canGo(id)?3:id,g.week%6);
     }
     confirmPlan();break;}
    case 'outing':{
     const o=s.session;
     if(o.done)finishOuting();
     else if(o.id>=3)chooseOuting((n+g.week)%3);
     else{
      const pick=n%2||shiftPreview(o,0).blocked?1:0,plan=shiftPreview(o,pick),cash=g.c;
      chooseOuting(pick);
      check(o.done&&g.c-cash===plan.income&&g.e===plan.energy&&g.s===plan.stress,'兼职预览与实收不符');
     }
     break;}
    case 'place':{
     if(mode===0){autoTurn();break;}
     if(mode===4&&g.week<15&&g.week%2===0&&!canGo(0)&&reserveOuting(0,0))break;
     const can=x=>g.c+(placeFx(x).c||0)>=0;
     visit(g.locations.find(x=>routes[g.route]?.[3].includes(x)&&can(x))??g.locations.find(can));
     if(mode===4&&g.c>=4)buyGood(4);
     if(mode>1&&mode!==4){
      const gap=g.hurdles.findIndex(a=>a>=0);
      if(gap>=0){
       g.sel=gap;
       for(const t of hurdles[g.hurdles[gap]].slice(1,3)){
        const id=g.hand.find(x=>cards[x].type===t&&!cards[x].sub);if(id!=null)play(id);
       }
      }
      for(let k=0;k<5;k++){
       g.sel=minIx(g.k);
       const value=i=>{const q=planCard(i),t=cards[i].type;
        return ((q.f.k||0)*(q.target===g.sel?2:1)+(q.combo?1:0)+(t===4&&(g.s>55||g.e<35)?12:0))/Math.max(.5,q.ap);};
       const id=g.hand.filter(x=>!planCard(x).block).sort((a,b)=>value(b)-value(a))[0];
       if(id==null)break;play(id);
      }
     }else for(const id of [...g.hand])play(id);
     g.stage='night';sleep(mode===4?0:mode===3&&n%5===0&&g.week===1?2:1);break;}
    case 'cross':{
     if(mode===4&&g.spare)talk([0,1,2,3,9,-1,-2,-3,-4][(n+g.week)%9]);
     if(mode===4&&n%4===0)sendNotice();
     const opts=meetingActions().map((x,j)=>x[2]?-1:(x[3]??j)).filter(x=>x>=0);
     g.method.direct=mode===0;
     respond(mode===4?opts[(g.week+n)%opts.length]:opts[(n+g.week)%2]);break;}
    case 'table':{
     const o=g.table;
     check(g.method.results.at(-1)?.kind!==o.kind,'连续两次相同的现场');
     if(mode>=2&&assistOpen(g.week%2===0))assist(g.week%2===0);
     for(let j=0;j<10&&!o.bust;j++){
      if(o.kind===1&&o.scores[0]>=o.goals[0]){if(mode===4&&n%5===1)break;o.side=1;}
      const playable=g.hand.filter(id=>!planCard(id).block);
      if(!playable.length||completeNow()&&!(mode===4&&o.kind===2&&o.points<6))break;
      const merit=k=>{
       const p=planCard(k),v=impact(k,p);
       return v.add+Number(p.method.ready)+Number(!p.ap)*.5+Number(k===giftId())*.6-(o.kind===2&&o.risk+v.hi>o.limit?1.1:0);
      };
      play(mode===1?playable[0]:playable.sort((a,b)=>merit(b)-merit(a))[0]);
     }
     const count=g.cases.length;
     settleTable();check(g.cases.length===count+1&&!g.table,'现场没有完成');
     const r=g.method.results.at(-1);tables[r.kind]++;wins[r.kind]+=Number(r.win);
     break;}
    case 'evolve':evolve((g.week+Math.floor(n/4))%2);break;
    case 'afterCross':afterCollision();break;
    case 'chalk':{
     if(mode===4&&n%3===0)setIssue(true);
     else{mountSlip(0,0);mountSlip(1,1);setIssue();}
     break;}
    case 'exam':
     if(mode)for(let q=0;q<6;q+=2)prioritize(q+((n+g.week+q)%2));
     handIn();check(g.stage==='result'&&g.tests.at(-1).rows.length===6,'交卷');break;
    case 'result':seeResults();break;
    case 'familyMeeting':meetFamily(g.week%3);break;
    case 'week':draft(g.draft[0]);break;
    case 'trait':{
     const id=g.offer[0];
     if(id>=ordinaryTalents){check(milestones[id-ordinaryTalents][3](),'经历不满足条件');perks.add(id);}
     learn(id);break;}
    case 'apply':selectMajor(3);selectMajor(6);selectMajor(11);enroll();break;
    default:throw Error(g.stage);
   }
   check([g.e,g.m,g.h,g.s,g.c,g.spare,g.home.trust,g.home.worry,g.room.mutual,g.room.voice,...g.k,...g.r,...g.skill,...g.friend].every(v=>Number.isFinite(v)&&v>=0),'状态');
   check(s.fromWork>=0&&s.fromWork<=g.c,'工资');
   check(streetCount()+Number(!!s.booking)<=2,'同周过多放学安排');
  }
  check(g.stage==='end'&&g.seen.length===100&&new Set(g.seen).size===100&&g.tests.length===4,'考试或日期重复');
  check(new Set([...g.clocked,...g.activeDays]).size===100&&g.activeDays.length+g.clocked.length===100,'日期结算重复');
  check(new Set(g.run.homeTopics).size===14,'同一局家庭对话重复');
  check(g.run.news.length===14&&new Set(g.cases.map(x=>x.id)).size===14&&g.home.agreed.length===3&&!g.run.booking,'周结算');
  check(g.pages.every(p=>p.passed||p.delivered)&&new Set(g.pages.map(x=>x.title)).size===g.pages.length,'板报');
  check(g.c===g.run.beginMoney+sum(g.run.transactions.map(x=>x[2])),'账本');
  if(mode===0)check(!g.activeDays.length&&!g.combos&&!sum(g.xp),'自动出牌');
  check(keepsake().春天.际遇.length===14,'导出');
  const s=g.run;
  if(g.method.path>=0)evolves.add([g.method.id,g.method.path].join());
  if(g.method.level)styles[g.method.id]++;
  scores[mode].push(g.tests.at(-1).total);
  g.cases.forEach(x=>{seen.add(x.key);if(x.reason.startsWith('接续'))census.follow++;});
  g.seen.forEach(x=>daily.add(x));census.shifts+=sum(s.job);census.lessons+=s.classes;census.owned+=s.bought.length;
  census.miss+=sum(Object.values(g.bonds).map(x=>x.miss));census.fix+=sum(Object.values(g.bonds).map(x=>x.repaired));census.press+=g.pages.length;
  if(mode===2){
   const ids=g.cases.map(x=>x.id);
   weekly.add(ids.join());
   storySets.add([...ids].sort((a,b)=>a-b).join());firstPass.push(ids);
  }
  const summary=JSON.stringify([g.cases,s.news,g.tests,s.transactions,g.method]);
  lines.add(g.cases.map(x=>x.id).join());return summary;
 };
 for(let i=0;i<120;i++)for(let n=0;n<6;n++)launch(i,n);
 console.log('现场次数',tables,'做成次数',wins,'四种打法有配合的局数',styles,'分支数',evolves.size);
 check(tables.every(n=>n>0)&&wins.every(n=>n>0)&&evolves.size===8&&styles.every(x=>x>0),'打法或分支');
 console.log('720局，家庭组合',families.size,'，实际周剧情',seen.size,'/',dispatches.length,'，日历池',daily.size,'，不同周序列',lines.size,'，同策略120局序列',weekly.size,census);
 const same=firstPass.flatMap((a,i)=>firstPass.slice(i+1).map(b=>a.filter(x=>b.includes(x)).length));
 console.log('忽略出现顺序的周故事组合',storySets.size,'两两比较',same.length,'共同故事数均值',Number((sum(same)/same.length).toFixed(2)),'范围',Math.min(...same),Math.max(...same));
 console.log('课表不出牌 / 只在现场顺序出牌 / 加练三天 / 加练六天 / 经济压力测试 / 同三天策略不加练',scores.map(r=>[Number((sum(r)/r.length).toFixed(2)),Math.min(...r),Math.max(...r),r.filter(x=>x>=600).length]));
 console.log('配对分差（三天减去不加练）',round(sum(scores[2].map((x,i)=>x-scores[5][i]))/120));
 console.log('本局经历解锁的习惯',Array.from(perks).map(id=>talents[id][0]));
 console.log('未触发',keys.filter(x=>!seen.has(x)),events.filter(x=>!daily.has(x.id)).map(x=>[x.when,x.title]));
 check(launch(7,4)===launch(7,4),'同种子与行动无法重演');
 console.log('同种子同选择复现通过');
 // 保存同一场见面前的完整状态。只换一个选项，沿课表走到后继故事开放的那一周。
 start({name:'江禾',seed:773405,combo:0,mem:0,dorm:false,trait:0,family:[0,1,1],temper:2});
 g.method.alt=true;g.method.manual=true;chooseOpt(0);
 fixWeek(g.run.options.findIndex(x=>dispatches[x.id].key==='patient'));
 g.plan.days=[];confirmPlan();
 const forward=()=>{
  if(g.stage==='event'){g.method.alt=true;chooseOpt(events[g.event].opts.findIndex(o=>g.c+(parseFx(o[1]).c||0)>=0));}
  else if(g.stage==='place')autoTurn();
  else if(g.stage==='afterCross')afterCollision();
  else if(g.stage==='chalk')setIssue(true);
  else if(g.stage==='week')draft(g.draft[0]);
  else if(g.stage==='route')fixWeek(0);
  else if(g.stage==='fork')fork(0);
  else if(g.stage==='plan')confirmPlan();
  else if(g.stage==='cross')resolveStory(5);
  else throw Error(g.stage);
 };
 for(let i=0;i<30&&g.stage!=='cross';i++)forward();
 check(g.stage==='cross'&&invitation().key==='patient','性格邀约');
 const snapshot=JSON.stringify(g),branches=[];
 for(let i=0;i<2;i++){
  g=JSON.parse(snapshot);resolveStory(i);
  const {at,key}=g.run.threads[0];check(key===['proof','print'][i],'回复对应错误');
  for(let j=0;j<60&&!(g.stage==='route'&&g.week===at);j++)forward();
  const shown=g.run.options.map(t=>dispatches[t.id].key);
  check(g.week===at&&shown.includes(key)&&!shown.includes(['print','proof'][i]),'对应后续');
  branches.push([g.cases[0].choice,at,nodeByKey(key).title]);
 }
 console.log('同场景两种回答',branches);
 check(weekly.size===120&&seen.size===dispatches.length&&perks.size===milestones.length,'周故事多样性');
 // 留足总额但工资不够时，挑战模式不允许提前锁掉愿望。付款只发生一次。
 start({name:'江禾',seed:9875,combo:0,mem:0,dorm:false,trait:0,family:[0,1,1],way:2,wish:2});
 pay(150,'测试普通零钱');const total=g.c,amount=price(2);
 check(!buyGood(2)&&g.c===total,'把零钱算成工资');
 g.run.fromWork=amount+2;
 check(buyGood(2)&&!buyGood(2)&&g.run.fromWork===2&&g.c===total-amount&&g.run.paidByWork,'心愿实际付款');
 console.log('工钱与普通零钱结算通过');
};
const code=require('./build.cjs').core.map(n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8')).join('\n');
new Function(code+'\n('+run.toString()+')()')();
