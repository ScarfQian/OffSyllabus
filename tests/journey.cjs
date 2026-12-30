'use strict';
// 不使用 DOM 的长篇规则测试。用独立序列挑选有效的玩家输入，不改变游戏里的抽签序列。
const fs=require('node:fs');
const {modules}=require('../src/build.cjs');
const source=modules.slice(0,modules.indexOf('views')).map(n=>fs.readFileSync(__dirname+'/../src/'+n+'.js','utf8')).join('\n');
function test(){
 let seed=51,step=0;
 const pick=a=>{seed=(Math.imul(22695477,seed)+1)>>>0;return a[Math.floor(seed/4294967296*a.length)];};
 const check=(v,m)=>{if(!v)throw Error([m,g.stage,g.life?.at,g.life?.origin,step].join(' · '));};
 const go=(a,i=0)=>check(travel(a,i),a+' '+i);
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
  const take=pick(options);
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
  for(step=0;step<135;step++){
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
   if(x.pause){go('next');continue;}
   if(z.id==='detour')side.add(x.cross.id);
   if(z.id==='missed')tally.missed++;
   if(z.kind==='end'){
    const book=tripCopy(x);
    check(book.去向&&book.走过的路.length===x.story.length&&x.story.at(-1).id==='writeBack','终点');
    check(!JSON.stringify(book).includes('undefined'),'纪念册空值');
    check(x.position!=='teach'||x.flags.degree==='博士','教职');
    ends.add(x.position+(x.flags.flip?'+':x.flags.sharedEnd?'=':'-'));
    tally.completed++;return;
   }
   switch(z.kind){
    case 'gate':go('custom',0);go('custom',pick([1,2]));break;
    case 'paper':go('custom');go('custom');break;
    case 'clock':go('custom',1);go('custom',0);go('custom',2);break;
    case 'subjects':for(const s of combinations[n%12])go('custom',[...first,...extras].indexOf(s));go('custom',6);break;
    case 'plan':plan(z,x);break;
    case 'table':playBoard(z,x);break;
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
    const forced=z.id==='depth'?(deep?1+n%2:0):deep&&z.id==='split'?1:null;
    go('pick',forced??pick(list));
   }
  }
  check(false,'路径超长');
 }
 for(let n=0;n<540;n++)run(n);
 check(Object.keys(stations).every(s=>coverage.has(s)),'未走过 '+Object.keys(stations).filter(s=>!coverage.has(s)));
 check(side.size===Object.keys(corners).length,'缺插曲 '+Object.keys(corners).filter(s=>!side.has(s)));
 check(ends.size===9&&tally.completed===540&&tally.long===12&&tally.missed&&tally.redo&&tally.revised&&tally.pocketPlan&&tally.pocketHand,'分支覆盖 '+[...ends]);
 console.log('长篇通过',tally,'站点',coverage.size,'插曲',side.size,'家庭',families.size,'职业选择',ends.size,'走访题组',fieldNotes.length);
}
new Function(source+'\n('+test.toString()+')()')();
