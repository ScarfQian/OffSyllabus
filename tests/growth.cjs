'use strict';
// 只用内存承接窗口和日记。登记、出牌、结算与收票沿用正式模块。
const fs=require('node:fs');
const assert=require('node:assert/strict');
const {modules}=require('../src/build.cjs');
const source=modules.map(id=>fs.readFileSync(__dirname+'/../src/'+id+'.js','utf8')).join('\n');
const fields=new Map(),storage=new Map();
function element(){
 return {dataset:{},className:'',addEventListener(){},querySelector:()=>null,insertBefore(){},setAttribute(){},
  showModal(){this.open=true;},close(){this.open=false;},
  get classList(){return {remove(){},add(){},contains:id=>this.className.split(' ').includes(id)};}};
}
const page={body:element(),addEventListener(){},createElement:element,getElementById(id){
 if(!fields.has(id))fields.set(id,element());return fields.get(id);
}};
const memory={getItem:id=>storage.get(id)??null,setItem:(id,text)=>storage.set(id,text)};
function test(check){
 const eq=check.equal,same=check.deepEqual,match=check.match;
 const scene=()=>sceneFor(g.life);
 const go=(a,i=0)=>check(travel(a,i),[g.life.at,a,i].join(' · '));
 const snap=()=>JSON.stringify(g);

 // 登记表只在确认时开局。换性别、重抽天赋、换家庭分别核对，重开时从原始点数出发。
 eq(roleName(' \n\t '),'江禾');eq(roleName(null,'旧名'),'旧名');
 eq(roleName('  林\u0000禾\u007f  '),'林禾');eq(roleName('一二三四五六七𠮷九'),'一二三四五六七𠮷');
 beginJourney(73);const former=snap();registerChild(0,true);
 $('childName').value='  林禾同学一二三四五  ';$('nature').value='4';
 const first=pupilDraft.profile,home=pupilDraft.family;
 act('roleGender',1);same(pupilDraft.profile.base,drawProfile(73).base);
 act('roleReroll',0);const rerolled=pupilDraft.profile;
 check(maxIx(first.base)!==maxIx(rerolled.base));eq(rerolled.gender,1);same(pupilDraft.family,home);
 act('ride-refresh',0);check(pupilDraft.family.join()!==home.join());same(pupilDraft.profile,rerolled);
 eq(snap(),former);eq(slots[0],null);act('ride-accept',0);
 eq(g.name,'林禾同学一二三四');eq(g.life.temper,4);same(g.life.profile,rerolled);
 const fresh=startProfile(rerolled),family=g.life.family,origin=g.life.origin;
 go('custom',0);go('custom',1);go('pick',0);go('next');
 check(g.life.profile.stats[1]>fresh.stats[1]);
 arrive(g.life,'writeBack');go('pick',1);save();
 const previous=snap();act('sameChild',0);
 eq(slot,1);eq(g.life.origin,origin);same(g.life.family,family);same(g.life.profile,fresh);
 eq(g.life.story.length,0);eq(g.life.items.length,0);eq(JSON.stringify(slots[0]),previous);

 // 固定四个可复现的开局，各有一项起步为 5。主项每练一次升级，其他项从 5 起隔次升级。
 for(const [k,seed] of [4,1,3,16].entries()){
  const base=drawProfile(seed).base;
  eq(sum(base),12);eq(base[k],5);eq(base.filter(v=>v===5).length,1);
  check(base.every(n=>Number.isInteger(n)&&n>=1&&n<=5));
  for(const gender of [0,1,2]){
   const p=drawProfile(seed,gender),again=redrawProfile(p);
   same(p.base,base);same(p.stats,base);same(again.base,redrawProfile(drawProfile(seed)).base);
   eq(again.gender,gender);eq(sum(again.base),12);check(maxIx(again.base)!==k);
  }
  const x=newChild(seed),p=x.profile;
  for(let i=0;i<4;i++){
   for(let n=base[i];n<9;n++){
    if(i!==k&&n>=5){
     trainGift(x,i);eq(p.stats[i],n);eq(p.marks[i],1);
     same(profileCopy(x).再练一次升级,[knackNames[i]]);
    }
    trainGift(x,i);eq(p.stats[i],n+1);eq(p.marks[i],0);
    eq(lifeGift(x,i),n+1>=5);eq(lifeGift(x,i,8),n+1>=8);
   }
   trainGift(x,i);eq(p.stats[i],9);eq(p.marks[i],0);
  }
  same(p.base,base);same(startProfile(p),drawProfile(seed));

  // 固定同一张课表和家庭，只换初始特长，对照开学时实际拿到的资源。
  start({name:'林禾',combo:0,mem:0,dorm:false,trait:0,seed:770371,method:2,family:[0,1,1],temper:1,wish:0,way:0,profile:p});
  same(g.profile,drawProfile(seed));
  same([g.extra.review,g.spare,g.extra.ap,g.run.rolls],[k===0,k===1?2:1,k===2?1:0,k===3?2:1]);
  if(k%2)beginSecondTerm(1,seed);else beginTerm(0,seed);
  const y=g.life,temper=[0,3,1,4][k];
  teacherProfile(y,{temper,profile:drawProfile(seed,1)});
  same(y.profile.base,base);same(y.profile.stats,base.map((v,i)=>i===k?8:v));
  eq(y.style,k);eq(y.uses[k],5);eq(y.honed[k],2);eq(cardStamp(y).signature,0);
  eq(y.profile.trained.length,1);same(startProfile(y.profile),drawProfile(seed,1));
 }

 // 各取同一开局的一对选择，保留初二的约定到实习，再比较值班后的第一手牌。
 for(const [gender,pal] of ['游然','沈茵','高远'].entries())for(const help of [true,false]){
  beginJourney(3);resetChild('林禾',1,false);
  const x=g.life,pick=help?0:1;
  x.profile=drawProfile(x.origin,gender);
  go('custom',0);go('custom',1);go('pick',2);go('next');
  arrive(x,'club');go('pick',0);go('next');eq(x.at,'seatmate');eq(scene().speaker,pal);
  go('pick',pick);go('next');eq(x.flags.lineMeet,help);
  arrive(x,'store');go('pick',3);eq(x.at,'oldSeat');eq(scene().speaker,pal);
  eq(scene().body.includes(partnerTags[gender]),help);
  const heart=x.heart;
  go('pick',pick);go('next');eq(x.at,'field');eq(x.flags.lineHelp,help);eq(x.heart,heart);
  const z=scene();
  eq(z.budget,gender===0&&help?3:2);
  eq(z.records[0][1].includes('沈茵的速写'),gender===1&&help);
  eq(z.due,gender===2&&help?3:2);
  for(const id of [0,2])go('custom',z.order.indexOf(id));
  if(gender===0)eq(travel('custom',z.order.indexOf(1)),help);
  if(gender===2){go('custom',4);go('custom',z.order.indexOf(1));}
  go('custom',5);go('next');eq(x.at,'fix');
  if(gender===1){
   eq(x.flags.fieldDesk,help);
   if(help){go('pick',2);check(x.flags.remoteCheck);go('next');}
  }
  if(gender===2)eq(x.flags.ontime,help);
  x.position='tech';advanceJourney('teamJob');eq(x.at,'lateSeat');eq(scene().speaker,pal);
  go('pick',pick);go('next');eq(x.at,'teamJob');eq(x.flags.lineWork,help?gender+1:-1);
  const note=x.hand.findIndex(c=>c.gift===pal+'的便签');
  eq(note>=0,help);check(routeMessages(x)[0].includes(pal));
  if(help){
   eq(x.hand[note].k,[3,0,1][gender]);go('deal',note);
   check(boardScore(x,scene()).lines[0].added.includes(pal+'的便签'));
  }
 }

 // 临时站的四张题，所有按钮均可由原题推出一条解。包含两种镜像、截止排列及题面变体。
 for(let n=0;n<96;n++)for(let k=0;k<4;k++){
  beginJourney(7399+n*130363);
  let x=g.life;x.route=n%2?'trade':'high';x.style=k;x.combo=0;
  arrive(x,'moveStop');const before=snap(),fee=Number(!stopSkill(x,k)),heart=x.heart;
  go('custom',k);eq(travel('custom',60),false);
  const search=p=>{
   const z=stopTurn({...x,picks:[k,...p]});
   if(z.d.ready)return z.d.ok?p:null;
   const moves=Array.from({length:9},(_,i)=>i).filter(z.active);check(moves.length);
   // 地图有多解，在可走的格子中找一条经过报刊亭的路。
   for(const i of moves){const result=search([...p,i]);if(result)return result;}
   return null;
  };
  const route=search([]);check(route,'临时站无解 '+n+' '+k);
  go('custom',10+route[0]);go('custom',63);go('custom',62);eq(snap(),before);
  go('custom',k);go('custom',10+route[0]);
  const resumed=stopBoard(x,scene());g=JSON.parse(snap());x=g.life;eq(stopBoard(x,scene()),resumed);
  for(const i of route.slice(1))go('custom',10+i);
  check(scene().d.ok);go('custom',60);eq(x.flags.stopDuty,k);check(x.flags.stopWorked);
  eq(x.heart,heart-fee);check(knows(x,stopCrews[k][2]));
  go('next');eq(x.at,n%2?'workshop':'subjects');
  arrive(x,n%2?'tradeTest':'hallway');eq(x.hand[5].gift,stopCrews[k][2]);eq(x.hand[5].k,k);
 }
 beginJourney(19);arrive(g.life,'moveStop');go('custom',1);go('custom',61);
 eq(g.life.flags.stopDuty,-1);check(!g.life.flags.stopWorked);
 // 关键日子的 12 种组合。先圈科目，翻到原卷，不同选择下追踪净分和解析。
 let lost=0,won=0;
 for(let combo=0;combo<combinations.length;combo++)for(const mode of ['correct','original','wrong','finish']){
  beginJourney(73+combo*923);let x=g.life;
  Object.assign(x,{combo,study:14,heart:8});Object.assign(x.flags,{stopWorked:true,stopDuty:1});
  arrive(x,'examDay');const p=[2,5,3,4];for(const i of p)go('mark',i);
  go('submit');eq(x.at,'lastLook');const orig=rapidExam(x,p);
  const first=scene(),page=examSheetView(x,first);eq(routeHint().aim,pointTo('ride-custom'));match(page,/已排除/);check(first.discard>0&&first.discard!==first.r.original);
  const before=snap();eq(travel('custom',first.discard),false);eq(snap(),before);
  go('custom',0);go('undo');eq(snap(),before);
  const edits=[];
  for(let j=0;j<4;j++){
   const z=scene();eq(z.at,j);eq(z.visit,!j);eq(z.r.name,orig.rows[p[j]].name);
   if(j===1){const view=examSheetView(x,z);g=JSON.parse(snap());x=g.life;eq(examSheetView(x,scene()),view);}
   if(mode==='finish'&&j===1){go('custom',4);break;}
   const i=mode==='wrong'?(z.visit&&z.discard===1?2:1):mode==='original'?3:0;
   edits.push(i===3?z.r.original:i);go('custom',i);
  }
  eq(x.pause,'priority');same(x.quickRows,rapidExam(x,p,edits).rows);eq(x.quickRows.length,6);
  eq(x.quickRows.filter(r=>r.selected).length,4);eq(x.score,sum(x.quickRows.map(r=>r.marks)));
  match(checkedPaper(x),/复查的 4 道题/);
  if(mode==='original')eq(x.score,orig.total);
  if(mode==='correct'){check(x.score>=orig.total);if(x.score>orig.total)won++;}
  if(mode==='wrong'){check(x.score<=orig.total);if(x.score<orig.total)lost++;}
  go('next');eq(x.at,'priority');
 }
 check(lost&&won);
 // 旧信与同学录可在入职时兑一次。预览和读档都不能多减一格。
 for(const dest of ['teamJob','firstTeam','service'])for(const [key,[,title,,item,j]] of Object.entries(dayActions)){
  beginJourney(117);const x=g.life;x.major=1;x.position=dest==='firstTeam'?'teach':dest==='teamJob'?'tech':'community';
  x.flags.futureDay=key;advanceJourney(dest);eq(x.at,'lateSeat');
  const slot=scene().answers.findIndex(a=>a.label===title);
  check(slot>=0);go('pick',slot);go('next');eq(x.at,dest);check(knows(x,item));
  eq(x.flags.lineWork,-3);eq(x.flags.keptDay,key);
  const prev=snap(),base=JSON.parse(prev).life;delete base.flags.keptDay;
  const work=z=>z.items?z.items.map(a=>a.cost):z.targets.map(a=>a.need);
  const want=work(sceneFor(base));want[dest==='service'?[0,2,3][j]:j]--;
  same(work(scene()),want);same(work(sceneFor(JSON.parse(prev).life)),want);eq(snap(),prev);
 }
 // 第一次被叫到名字，最后一次看见当年出过的那张牌。章首直达的日记不补写童年。
 for(const [i,echo] of ['铁牌','书包带','队尾'].entries()){
  beginJourney(910+i,'夏青');match(journeyScreen(),/夏青，咱俩是不是站错队了/);
  go('custom',i);go('custom',(i+1)%3);arrive(g.life,'writeBack');
  check(scene().body.includes(echo));
 }
 beginTerm(0,812);arrive(g.life,'writeBack');match(scene().body,/谁也没急着走/);

 // 提示跟随实际线索。无答案的决定只框一整组，换过主修后能直接定位到收工。
 {
  beginJourney(209);const x=g.life;g.name='<青&禾>';
  Object.assign(x,{major:11,position:'tech',shift:{depart:46,here:true,there:true}});
  arrive(x,'transitCoach');x.chapterSeed=32;
  const page=journeyScreen();match(page,/师傅，哪一行/);match(page,/&lt;青&amp;禾&gt;/);check(!page.includes(g.name));
  eq(routeHint().aim,pointTo('ride-custom'));go('custom',2);eq(routeHint().aim,pointTo('ride-custom',5));
  go('custom',5);match(journeyScreen(),/把红笔还给小陈/);
  arrive(x,'duty');x.chapterSeed=3;x.profile.stats[0]=2;
  eq(routeHint().aim,pointTo('ride-custom'));go('custom',2);eq(routeHint().aim,pointTo('ride-custom',3));
  go('custom',3);match(journeyScreen(),/去换画片/);match(routeHint().hint,/换一张画片/);
  arrive(x,'duty');x.chapterSeed=3;go('custom',0);go('custom',1);eq(routeHint().aim,'.dutyFoot');
  arrive(x,'duty');x.chapterSeed=3;x.profile.stats[0]=5;eq(routeHint().aim,pointTo('ride-custom',3));
  Object.assign(x,{style:2,uses:[4,4,4,4],home:4,temper:1});
  x.profile.stats[3]=2;arrive(x,'postdoc');x.hand=[2,0,1].map(k=>({k}));
  go('deal',0);go('deal',1);go('focus',1);go('deal',2);
  eq(routeHint().aim,pointTo('ride-studySuit'));go('studySuit');eq(routeHint().aim,pointTo('ride-bank'));
 }
 // 车票夹只留已走到的结局名。空档、未到站及临时试演不会收票，换日记后仍能看见旧票。
 const finish=i=>{
  beginTerm(0,812);g.name='小溪私名';const x=g.life;
  arrive(x,'termChoice');go('pick',i);go('next');go('pick',0);go('next');
  eq(x.at,'homecoming');go('pick',0);go('pick',0);eq(x.at,'writeBack');
  x.words='只给自己的话';go('pick',0);eq(x.at,'last');
 };
 slots.fill(null);mode='play';slot=0;
 eq(ticketKeys.length,18);eq(new Set(ticketKeys).size,18);
 const town='下车就是教室',city='第十七站';
 localStorage.setItem(shelfKey,'{');act('tickets',0);
 eq(collectedTickets().size,0);check(!modal.innerHTML.includes(town));
 eq(modal.innerHTML.match(/未到站/g).length,18);
 beginJourney(4);save();eq(localStorage.getItem(shelfKey),'{');
 finish(0);eq(endTitle(g.life),town);save();save();
 const saved=localStorage.getItem(shelfKey);
 same(JSON.parse(saved),[town]);act('tickets',0);
 check(modal.innerHTML.includes(town));check(!modal.innerHTML.includes(city));
 check(!modal.innerHTML.includes(g.name)&&!modal.innerHTML.includes(g.life.words));
 eq(modal.innerHTML.match(/未到站/g).length,17);
 beginJourney(4);save();same([...collectedTickets()],[town]);
 // 借重名旧票检查是否写回。临时档即使只改去重结果，也算改动了本机车票夹。
 const old=JSON.stringify([town,town,'陌生值']);localStorage.setItem(shelfKey,old);
 slot=-1;finish(1);eq(endTitle(g.life),city);save();keepTicket();act('tickets',0);
 eq(localStorage.getItem(shelfKey),old);check(!modal.innerHTML.includes(city));
 slot=1;persist=false;save();eq(localStorage.getItem(shelfKey),old);
 same([...collectedTickets()],[town,city]);
 persist=true;save();same(JSON.parse(localStorage.getItem(shelfKey)),[town,city]);

 // 教学和自由练牌沿正式按钮提交。按可用行动搜索一条解，再逐手执行，检查收工时的三个目标及印章。
 const diary=snap(),shelf=localStorage.getItem(shelfKey);
 act('practice',0);
 for(let n=0;n<trialSteps.length;n++)act('practiceStep',n);
 eq(lessonPage,trialSteps.length);eq(snap(),diary);
 function solve(x,z){
  const p=x.picks,stamp=x.hand[4].title;
  // 每次只打尚未用过且付得起的牌，这棵树最深五层。
  function search(){
   if(p.some(([i])=>i===4)){
    const d=boardScore(x,z);
    if(d.done.every(Boolean)&&d.lines.some(r=>r.added.some(s=>s.startsWith(stamp))))return p.slice();
   }
   if(p.length>=x.hand.length)return;
   for(let i=0;i<x.hand.length;i++)if(canDeal(x,z,i)){
    for(let j=0;j<z.targets.length;j++){
     p.push([i,j]);const found=search();p.pop();
     if(found)return found;
    }
   }
  }
  for(const extra of [false,true]){
   x.extra=extra;const pairs=search();
   if(pairs)return {extra,pairs};
  }
  check.fail('找不到能同时触发印章并办完三件事的牌序 · '+stamp+' · '+z.targets[0].label);
 }
 act('inkTry',0);
 for(const z of [delivery,lastShift]){
  if(z===lastShift)act('inkBoard',0);
  for(let k=0;k<4;k++)for(let j=0;j<2;j++){
   act('inkKind',k);act('inkPath',j);
   const night=z===lastShift,title=evolutions[k][j][0],{extra,pairs}=solve(draftTrial(k,j,night),z);
   eq(rehearsal.night,night);eq(rehearsal.hand[4].title,title);
   if(extra)act('inkSpend',0);
   for(const [id,to] of pairs){act('inkFocus',to);act('inkDeal',id);}
   same(rehearsal.picks,pairs);eq(new Set(pairs.map(([i])=>i)).size,pairs.length);
   eq(z.turns,3);check(turnCost(rehearsal,pairs)<=z.turns+Number(extra),title);
   act('inkDone',0);check(rehearsal.settled);
   same(boardScore(rehearsal,z).done,[true,true,true]);
   check(modal.innerHTML.includes('触发了「'+title+'」'),title);
   eq(snap(),diary);eq(localStorage.getItem(shelfKey),shelf);
  }
 }

 // 同一百日开局，分别空收工、用休息接挑战、读取没有逐手计数的旧档。旧档另在课余打 1 张。
 for(const kind of ['empty','active','legacy']){
  const legacy=kind==='legacy',active=kind!=='empty';
  beginJourney(3);resetChild('林禾',1,false);
  if(kind==='active')g.life.profile=drawProfile(60,1); // 用另一天赋种子检查同开局重玩。
  advanceJourney('hundred');
  eq(g.extra.ap,1);eq(g.xp[giftId()],1);
  if(legacy){
   delete g.method.plays;delete g.life.profile;delete g.life.honed;
   g=JSON.parse(snap());g.method.manual=true;
  }
  let played=0,meetings=0;
  for(let step=0;step<900&&g.stage!=='end';step++){
   switch(g.stage){
    case 'event':chooseOpt(events[g.event].opts.findIndex(a=>g.c+(parseFx(a[1]).c||0)>=0));break;
    case 'route':fixWeek(0);break;
    case 'plan':g.plan.days=g.week===1?[openDays()[0]]:[];confirmPlan();break;
    case 'fork':fork(0);break;
    case 'place':
     if(!legacy||g.week!==1){autoTurn();break;}
     visit(g.locations.find(i=>g.c+(placeFx(i).c||0)>=0));
     play(giftId());eq(g.spent.length,1);played++;act('quickSleep',0);break;
    case 'cross':respond(meetingActions()[0][2]?1:0);break;
    case 'table':
     if(active){
      play(giftId());check(chooseFieldMove(1));
      play(g.hand.find(i=>typeOf(i)===3&&!planCard(i).block));
      eq(g.spent.length,2);played+=2;
     }
     meetings++;settleTable();break;
    case 'evolve':evolve(1);break;
    case 'afterCross':afterCollision();break;
    case 'chalk':setIssue(true);break;
    case 'exam':handIn();break;
    case 'result':seeResults();break;
    case 'familyMeeting':meetFamily(0);break;
    case 'week':draft(-1);break;
    case 'trait':learn(g.offer[0]);break;
    case 'apply':selectMajor(11);enroll();break;
    default:check.fail(g.stage);
   }
  }
  eq(g.stage,'end');eq(g.tests.length,4);check(meetings>=4);
  eq(played,(active?meetings*2:0)+Number(legacy));
  const report=schoolTraining(),wins=g.method.results.filter(r=>r.win&&r.linked).length;
  same(report,{id:2,path:active?1:-1,plays:played,links:active?meetings:0,wins,choices:active?meetings:0});
  if(kind==='active')check(wins>=2);
  const gained=active?3+Math.min(wins,2):0;
  if(kind==='active'){
   const saved=snap(),p=startProfile(g.life.profile);
   act('again',0);same(setupData.profile,p);same(setupData.family,g.life.family);eq(setupData.seed,g.origin);
   act('schoolQuick',0);same(g.profile,p);g=JSON.parse(saved);
  }
  check(fromHundred());const x=g.life;
  same(x.schoolPractice,{...report,gained});
  eq(x.uses[2],1+gained);eq(x.profile.stats[2],active?6:5);
  eq(x.specialtyPath?.[2],active?1:undefined);
  if(!legacy)eq(x.honed[2],active?2:0);
  const before=snap();eq(fromHundred(),false);eq(snap(),before);
  eq(x.school.我的打法.实际出牌,played,kind+' · 毕业纪念册应保留课余和现场的全部出牌');
 }

 console.log('成长专项通过。登记与重开、四项特长、教师前情、百日实战和空交、旧档、三条同行故事、四类临时站、复查改题、旧信兑约、车票夹及两题各八条进阶。');
}
new Function('check','document','window','location','localStorage',source+'\n('+test.toString()+')(check)')(
 assert,page,{addEventListener(){},scrollTo(){}},{hash:''},memory);
