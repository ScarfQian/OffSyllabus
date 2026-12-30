'use strict';
// 只运行长篇规则与无界面的练习发牌。所有节点用正式按钮协议提交，读档不得改写手牌或额外结算。
const fs=require('node:fs');
const assert=require('node:assert/strict');
const {modules}=require('../src/build.cjs');
const rules=[...modules.slice(0,modules.indexOf('views')),'try-ui'];
const source=rules.map(id=>fs.readFileSync(__dirname+'/../src/'+id+'.js','utf8')).join('\n');
function test(check){
 const eq=check.equal,match=check.match,same=check.deepEqual;
 const open=(at,fields={},flags={})=>{
  beginJourney(209);const x=g.life;
  Object.assign(x,{major:8,style:0,home:4,uses:[1,1,1,1]},fields);Object.assign(x.flags,flags);
  arrive(x,at);return x;
 };
 const snap=()=>JSON.stringify(g),scene=()=>sceneFor(g.life);
 const reload=()=>{
  const before=snap(),view=JSON.stringify(scene());eq(snap(),before);
  g=JSON.parse(before);eq(JSON.stringify(scene()),view);eq(snap(),before);
  return g.life;
 };
 const go=(a,i=0)=>check(travel(a,i),[g.life.at,a,i].join(' · '));
 const reject=(a,i=0)=>{const before=snap();eq(travel(a,i),false,[g.life.at,a,i].join(' · '));eq(snap(),before);};
 const cards=(...pairs)=>{for(const [id,to] of pairs){go('focus',to);go('deal',id);}};
 const plan=(...ids)=>{for(const i of ids)go('mark',i);go('submit');};
 const sequence=(...ids)=>{for(const i of ids)go('custom',i);};
 const score=()=>boardScore(g.life,scene());
 // 每行给出能三件全成的练习牌序、少一个条件的反例、印章本身增加的三项进度。
 // 每对数字分别是牌号与目标号。用相同打法的普通牌作对照，排除拿手和基础连携的贡献。
 const trials=[
  [[[0,0],[4,0],[1,2]],      [[0,1],[4,0]],             [0,2,0]],
  [[[2,1],[3,2],[4,0]],      [[2,1],[4,0]],             [2,0,0]],
  [[[1,0],[4,1]],            [[1,1],[2,2],[0,2],[4,0]], [0,0,2]],
  [[[0,1],[1,0],[4,2]],      [[0,1],[4,1]],             [0,1,1]],
  [[[1,1],[4,0],[3,2]],      [[4,0],[1,1]],             [0,0,0]],
  [[[1,1],[2,2],[4,0]],      [[1,1],[2,2],[4,0]],      [3,0,0]],
  [[[0,1],[3,0],[4,2]],      [[0,1],[4,1]],             [1,0,1]],
  [[[0,1],[1,0],[4,2]],      [[0,1],[1,0],[4,1]],      [1,1,1]]
 ];
 beginJourney(791);const diary=snap();
 for(const [index,[hit,miss,delta]] of trials.entries())for(const ok of [true,false]){
  const k=index>>1,j=index%2,t=draftTrial(k,j),stamp=t.hand[4];
  same(t.hand.map(c=>c.k),[0,1,2,3,k]);eq(stamp.signature,j);eq(stamp.title,evolutions[k][j][0]);
  t.extra=!ok&&(index===2||index===5);
  for(const [id,to] of ok?hit:miss){
   check(canDeal(t,delivery,id),stamp.title);t.picks.push([id,to]);check(!canDeal(t,delivery,id));
  }
  const d=boardScore(t,delivery),plain={...t,hand:[...t.hand.slice(0,4),{k}]};
  const baseline=boardScore(plain,delivery);
  eq(d.lines.some(l=>l.added.some(v=>v.startsWith(stamp.title))),ok,stamp.title);
  same(d.progress.map((v,i)=>v-baseline.progress[i]),ok?delta:[0,0,0],stamp.title);
  eq(turnCost(plain,t.picks)-turnCost(t,t.picks),Number(ok&&index===4));
  if(ok)check(d.done.every(Boolean),stamp.title);
  eq(snap(),diary);
 }
 // 二级后单打不涨经验。同一学段反复练习，配合仍计数，特长只练一次。
 for(const [k,pairs] of [[[1,0],[0,0]],[[1,2]],[[2,0],[0,1]],[[1,0],[3,1]]].entries()){
  const x=open('postdoc',{style:k,uses:[4,4,4,4],min:3},{liang:'yes'});
  cards([k,0]);go('bank');eq(x.uses[k],4);eq(x.honed[k],0);
  for(let n=1;n<=3;n++){
   arrive(x,'postdoc');cards(...pairs);go('bank');
   eq(x.uses[k],4+n);eq(x.honed[k],Math.min(2,n));eq(grown(x,k),n===1?2:3);
   eq(x.profile.trained.length,1);
  }
 }
 // 一张纸只能留一门手艺。主修优先，允许手动改练，撤销和读档不偷记次数。
 let lesson=open('postdoc',{style:2,uses:[4,4,4,4]});
 cards([2,0]);reject('studySuit');
 cards([0,0]);same(practiseOptions(lesson,score().used),{kinds:[2,0],chosen:2});
 go('studySuit');lesson=reload();eq(lesson.inkChoice,0);
 go('undo');eq(lesson.inkChoice,null);reject('studySuit');same(lesson.honed,[0,0,0,0]);
 cards([0,0]);go('studySuit');lesson=reload();go('bank');
 same(lesson.honed,[1,0,0,0]);same(lesson.uses,[5,4,4,4]);
 eq(lesson.profile.trained.length,1);match(lesson.profile.trained[0],/观察$/);
 let held=open('postdoc',{style:2,uses:[3,3,3,3]});
 cards([1,0],[2,0]);same(score().combos,[]);go('bank');
 eq(held.uses[2],3);eq(held.honed[2],0);eq(held.five,0);
 let x=open('postdoc',{uses:[5,1,1,1]});
 delete x.profile;delete x.honed;x=reload();
 eq(grown(x,0),3);eq(cardStamp(x),null);check(!windowStamp(x,[0,1]));
 cards([1,0],[0,0],[4,0]);eq(score().used.filter(v=>v.expert).length,1);
 go('bank');eq(x.uses[0],6);eq(grown(x,0),3);check(!x.honed);
 // 同一张高三进阶仅沿用时赠一次换手。第六张可以轮换副手，原牌、随机种子都可复原。
 for(const choice of [0,1]){
  x=open('inscribe',{specialtyPath:{0:1},uses:[5,5,3,1],honed:[2,2,0,0]});
  go('pick',choice);eq(x.flags.inherited,choice===1);arrive(x,'postdoc');
  eq(x.hand.filter(c=>c.signature!=null).length,1);eq(x.hand[4].signature,choice);
  const before=snap(),origin=x.hand[5].k;
  go('backup');eq(x.hand[5].k,1);check(x.hand[5].backup);reject('refile');
  go('backup');eq(x.hand[5].k,2);go('backup');eq(snap(),before);
  cards([0,0]);reject('backup');reject('refile');go('undo');reject('undo');
  if(!choice){reject('refile');continue;}
  go('refile');x=reload();check(x.hand[5].k!==origin);eq(x.hand[5].gift,'百日旧题');
  reject('refile');reject('backup');cards([5,0]);check(score().lines[0].added.includes('百日旧题'));
  go('bank');arrive(x,'postdoc');reject('refile');
 }
 // 借步固定在出牌次序上。撤掉后续牌仍保留，撤掉借步所在的一手才归还。
 x=open('postdoc',{specialtyPath:{0:1}});
 x.profile.stats[3]=4;cards([2,0],[4,0]);go('focus',1);reject('shift');
 x.profile.stats[3]=5;const base=score().progress;
 go('shift');same(score().progress,[base[0]-1,1,0]);go('shift');same(score().progress,base);
 go('shift');cards([1,1]);x=reload();check(score().done[1]);go('undo');same(x.transferStep,[0,1,2]);
 go('undo');eq(x.transferStep,null);go('clear');same(score().progress,[0,0,0]);reject('shift');
 cards([2,0],[4,0]);go('focus',1);go('shift');go('clear');eq(x.transferStep,null);
 cards([2,0],[4,0]);go('focus',1);go('shift');cards([1,1]);go('bank');
 check(x.flags.independent&&x.flags.postdocTalk);
 // 加时要先决定。「最后一棒」钉住用牌时段，撤牌后可退回。提前打出、免费牌和已付费加时分别结算。
 for(const [extra,early] of [[false,false],[true,false],[true,true]]){
  x=open('postdoc',{style:2,specialtyPath:{2:1},five:1});
  if(extra)go('extra');
  cards([0,0],[1,1],[4,2]);reject('extra');go('undo');
  go('extra');go('extra');
  if(extra&&!early)cards([3,1]);
  cards([4,2]);reject('extra');x=reload();
  eq(score().lines.at(-1).added.some(s=>s.includes('冲刺')),!early);
  eq(x.five,1);eq(x.heart,7);go('bank');eq(x.heart,early?7:6);
  eq(x.five,early?1:extra?0:2);eq(x.spent.length,Number(extra&&!early));
 }
 x=open('postdoc',{style:2,specialtyPath:{2:0}});
 cards([0,0],[1,1],[3,2]);eq(turnsLeft(x,scene(),x.picks),0);reject('deal',2);
 cards([4,0]);eq(turnCost(x,x.picks),3);go('bank');eq(x.spent.length,0);
 // 值班表只认最先安排的两件。顺序对、顺序反、第三件已经排过，各进一次实际窗口。
 const combinationsAtWork=[[2,3,1],[1,0,2],[0,3,1],[3,1,0],[1,3,2],[0,1,2],[2,1,0],[3,0,2]];
 for(const [index,[a,b,c]] of combinationsAtWork.entries())for(const p of [[a,b],[b,a],[a,b,c]]){
  const k=index>>1,j=index%2,bonus=p[0]===a&&p.length===2;
  x=open('service',{position:'office',style:k,specialtyPath:{[k]:j}},p.length===3?{fixed:true,lineWork:1}:{});
  match(scene().body,new RegExp(imprintName(k,j)));
  for(const id of p)go('mark',id);
  x=reload();eq(scene().tip(x.picks).includes('印章接上了'),bonus);go('submit');
  eq(x.at,'windowLast');eq(x.flags.windowBonus,bonus?imprintName(k,j):'');
  eq(knows(x,'盖过印章的值班表'),bonus);
  const has=i=>p.includes(i)||bonus&&i===c;
  same([x.flags.fastLine,x.flags.large,x.flags.return,x.flags.dinnerKept],[0,1,2,3].map(has));
  eq(x.heart,(has(3)?9:6)-Number(index===5&&bonus));
  go('flip');eq(scene().answers.length,has(2)?2:1);go('pick',0);go('next');
  eq(x.at,'counterCoach');same([0,1,5].map(i=>scene().items[i].cost),[has(1)?2:3,has(0)?1:2,has(3)?1:2]);
  eq(!scene().items[3].lock,has(2));
 }
 // 从硕士新小样开始，拿到方法与交接两项成果，分别选择公开样例或录课。换题要重新核准材料。
 function toProof(lesson,changed,renew){
  const s=open('fieldPlan',{major:5,five:1},{field:true,trace:true,fieldCall:true,fieldRecords:['路口配时表'],promise:true,open:true});
  reject('mark',4);go('mark',2);reject('submit');go('clear');plan(0,1,2,3);
  go('pick',0);go('next');
  if(s.at==='detour'){eq(s.cross.dest,'defence');go('pick',1);}
  eq(s.at,'defence');cards([2,0],[0,0],[1,1]);go('bank');
  check(s.flags.manual&&s.flags.transfer);go('pick',Number(lesson));go('pick',Number(changed));
  eq(s.at,'seasons');eq(s.flags.folio,lesson?'lesson':'steps');
  same([s.flags.base,s.flags.water,s.flags.consent],[!changed,!changed,!changed]);
  eq(lens(s),topics[changed?14:5]);
  go('mark',0);go('mark',2);reject('submit');go('clear');
  if(changed){go('mark',1);reject('submit');go('clear');}
  if(renew)plan(0,1,2);else plan(0);
  eq(s.at,'proofDesk');eq(s.flags.water,!changed||renew);
  const d=scene().desk;
  eq(d.limit,!lesson&&!changed?2:1);
  eq(d.choices[2].n[0],changed?'档案':'电话');eq(d.choices[0].n[3].includes('路口配时表'),!changed);
  return s;
 }
 const studies=[
  // 录课、换题、重取同意、返修次序、评审中允许的去向。
  [false,false,false,[0,1,2,4],1],
  [true,false,false,[2,4,3],1],
  [false,true,false,[0,1,2],0],
  [true,true,true,[0,1,4],2],
  [true,true,true,[0,1,2],1]
 ];
 for(const [lesson,changed,renew,order,review] of studies){
  toProof(lesson,changed,renew);const expected=snap();
  x=toProof(lesson,changed,renew);eq(snap(),expected);
  reject('custom',7);reject('custom',1);reject('custom',5);reject('custom',8);
  for(const [a,b] of [[3,4],[4,3]]){
   sequence(a);reject('custom',a);
   if(lesson)sequence(b,5);
   else{match(scene().desk.choices[b].lock,/16:40/);reject('custom',b);}
   sequence(5);
  }
  const cash=x.cash,five=x.five;
  sequence(order[0]);x=reload();sequence(...order.slice(1));eq(scene().desk.left,0);
  sequence(7);reject('custom',7);x=reload();
  const proof=x.flags.proof;
  same(proof.order,order);eq(proof.free,order.length-2);eq(proof.nights,2);
  same([proof.replayed,proof.boundary,proof.called,proof.taught],[1,2,3,4].map(i=>order.includes(i)));
  eq(x.five,Math.min(cap5,five+Number(proof.called)));eq(x.cash,cash);
  go('next');eq(x.at,'review');eq(!scene().answers[1].lock,review===1);
  if(review!==1){match(scene().answers[1].lock,renew?/没有核对/:/缺同题/);reject('pick',1);}
  go('pick',review);go('next');eq(x.at,'oral');eq(x.cash,review===2?Math.max(0,cash-30):cash);
  sequence(1,2,3,5);check(x.objection&&!x.pause);
  sequence(review===0?1:2,4,5);eq(x.pause,'applyJob');eq(x.flags.degree,'博士');
  // 复做、录课、亲自带教分别决定试讲时间、初课准备和林禾的撤回练习。
  go('next');if(x.at==='detour'){eq(x.cross.dest,'applyJob');go('pick',1);}
  eq(x.at,'applyJob');if(proof.replayed)eq(scene().items[2].cost,1);
  plan(2);go('pick',0);go('pick',0);go('pick',0);eq(x.at,'faculty');
  eq(scene().items[0].cost,lesson&&proof.taught?2:3);plan(0);go('next');
  eq(x.at,'lateSeat');go('pick',2);go('next');eq(x.at,'firstTeam');
  eq(scene().targets[0].need,proof.taught?2:3);
 }
 x=open('proofDesk',{five:1},{folio:'steps',changed:true});
 sequence(0,1,2);reject('custom',4);sequence(6,4);reject('custom',6);
 sequence(5,6);eq(x.extra,false);eq(x.five,1);
 sequence(6,4);x=reload();sequence(7);reject('custom',7);
 eq(x.flags.proof.nights,3);eq(x.five,0);eq(x.spent.length,1);
 x=open('proofDesk');reject('custom',6);
 // 四类项目沿博士方向继承。专业相同却未读博，或读博时换题，均回到接驳图。
 const projects=[
  [8,'夜班无台阶接驳图',{model:true},'请小齐',0],
  [1,'社区夜间自助终端',{proof:{replayed:true}},'校对过的底稿',1],
  [2,'夜班家庭口述夜校',{release:'public'},'借一次剪辑室',1],
  [5,'凌晨四点五十的声音地图',{trace:true,field:true},'路口底稿',2]
 ];
 const rainSeen=new Set(),letters=new Set();
 for(const [id,[major,name,history,favor,risk]] of projects.entries()){
  beginSecondTerm(1,812);x=g.life;x.major=major;
  if(id===3){x.profile.gender=2;x.five=0;}
  eq(projectKey({major,flags:{}}),0);eq(projectKey({major,flags:{doctoral:true,changed:true}}),0);
  Object.assign(x.flags,history);
  go('pick',1);eq(x.career.project,id);eq(projectOf(x.career).name,name);
  check(!projectReady({...x,flags:{}}));check(projectReady(x)[0].includes(favor));
  go('pick',id===3?0:2);go('next');plan(0,2);go('next');go('pick',0);go('next');
  eq(x.at,'groupOffer');check(scene().quote.includes(name));
  const shared=id===2;
  go('pick',Number(shared));go('pick',0);go('pick',0);
  eq(x.at,'teamWall');eq(x.career.budget,shared?4:5);eq(x.career.earmark,shared?1:-1);
  const cash=x.cash,five=x.five;
  reject('custom',18);sequence(0,4,8,1,5);check(scene().sheet.jobs.every(j=>j.wish));
  sequence(15,16);eq(scene().sheet.coaching,1);sequence(16);eq(scene().sheet.coaching,-1);
  const grants=[2,shared?1:2,1];grants[risk]--;
  if(id===3){sequence(15);grants[0]--;} // 高远替过班，没有五分钟仍能陪练。
  grants.forEach((n,j)=>{for(let i=0;i<n;i++)sequence(j+9);});
  x=reload();const sheet=scene().sheet;
  eq(sheet.risk,risk);eq(sheet.count,2);eq(x.five,five);eq(x.cash,cash);
  sequence(18);reject('custom',18);same(x.career.crew,[1,2,0]);same(x.career.funds,grants);
  const reserve=x.career.reserve,heart=x.heart;
  eq(reserve,sheet.left);eq(x.five,five);go('next');eq(x.at,'rainCall');
  rainSeen.add(scene().title);
  // 从同一份排班分开验证亲自收尾与旧识协助。补位会留下需解释的记录，原责任人完成则不留。
  const before=snap();
  go('pick',2);check(recordGap(x,risk));check(!independentWork(x.career)[x.career.crew[risk]]);
  g=JSON.parse(before);x=g.life;
  go('pick',scene().answers.findIndex(a=>a.label.includes(favor)));go('next');
  check(x.career.done.every(Boolean)&&independentWork(x.career).every(Boolean));eq(x.career.rescue,-1);
  eq(x.career.reserve,reserve);eq(x.cash,cash);eq(x.heart,heart);
  if(!shared){eq(x.at,'projectSign');go('pick',0);}
  eq(x.at,'creditPage');go('pick',0);eq(x.career.signer,shared?'任青':'本人');
  same(scene().targets.map(t=>t.need),[2,3,3]);cards([2,1],[0,1],[4,0]);go('bank');
  eq(x.at,'awayNight');check(scene().body.includes(projectOf(x.career).trial));
  go('pick',0);go('next');check(x.career.autonomous);eq(x.at,'inbox');
  const visitor=projectInvites(x.career)[scene().inbox.rows[0].id];
  letters.add(visitor.item);sequence(0,5,6);check(knows(x,visitor.item));go('next');
  eq(x.at,'bracket');check(scene().body.includes(name));go('flip');go('pick',0);
  check(x.career.coSigned&&!recordGap(x,risk));eq(x.pause,'lastPanel');
 }
 eq(rainSeen.size,4);eq(letters.size,4);
 console.log('印章专项通过。8 种练牌与反例、经验与旧档、换手借步及加时、24 组窗口排班、硕博返修和授权、4 类项目到团队署名。');
}
new Function('check',source+'\n('+test.toString()+')(check)')(assert);
