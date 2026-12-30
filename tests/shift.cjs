'use strict';
// 职校两学年从工位卡开始，走过课间插曲和技能展，再用真实志愿按钮验证三条去向。
const fs=require('node:fs');
const vm=require('node:vm');
const {core}=require('../src/build.cjs');
// 与页面一样分段执行，避免合并后函数提升掩盖加载顺序错误。
const game=vm.createContext({console});
for(const n of [...core,'journey','scenes','little','along','handcraft','shift','turns']){
 vm.runInContext(fs.readFileSync(__dirname+'/../src/'+n+'.js','utf8'),game,{filename:n+'.js'});
}
function test(){
 const snap=()=>JSON.stringify(g),load=data=>{g=JSON.parse(data);};
 const check=(ok,why)=>{if(!ok)throw Error([why,g.life.origin,g.life.at,g.life.pause].join(' · '));};
 const go=(a,i=0)=>check(travel(a,i),a+' '+i);
 const no=(a,i=0)=>{const before=snap();check(!travel(a,i)&&before===snap(),'不该通过 '+a+' '+i);};
 const preview=()=>{
  const old=snap(),z=sceneFor(g.life),saved=JSON.parse(old);
  if(z.kind==='plan'){planInfo(g.life,z);z.tip(g.life.picks);}
  if(z.kind==='table')boardScore(g.life,z);
  check(JSON.stringify(z)===JSON.stringify(sceneFor(saved.life))&&snap()===old&&JSON.stringify(saved)===old,'预览或续读改变了状态');
  return z;
 };
 const open=(n,bus)=>{
  beginJourney(770371+7919*n);
  g.life.route='trade';arrive(g.life,'workshop');
  go('pick',Number(bus));
  check(g.life.at==='check'&&transitClass(g.life)===bus&&preview().kind===(bus?'plan':'table'),'工位卡没有分专业');
 };
 const show=(need,which='')=>{
  check(g.life.pause==='tradeTest','没有进入技能展');no('submit');no('pick');
  load(snap());go('next');
  if(g.life.at==='detour')go('pick',1);
  const z=preview();
  check(z.id==='tradeTest'&&z.kind==='table'&&z.targets[0].need===need&&z.targets[0].label.includes(which),'技能展没有承接实训');
 };
 const finish=(goal,route)=>{
  const heart=g.life.heart;
  go('focus',goal);go('deal',2);go('deal',0);
  check(boardScore(g.life,preview()).done[goal],'技能展目标不可完成');
  go('bank');
  const x=g.life;
  check(x.at==='tradePass'&&!!x.flags.passed===(goal===1)&&!!x.flags.team===(goal===2),'转段或展示资格错误');
  if(goal!==2)no('pick',2);
  go('pick',route);
  check(x.at==='recording'&&x.major===[-1,11,12][route]&&!!x.flags.direct===(route===0),'毕业去向不符');
  check(preview().chapter==='职校毕业季','职教路线误用高考日历');
  check(x.heart===(route===1&&goal!==1?Math.max(0,heart-2):heart),'升学补考费用错误');
 };
 const talents=new Set();let timetables=0,reports=0;
 for(let n=0;n<12;n++){
  open(n,true);
  const initial=snap(),plan=preview(),cash=g.life.cash,skill=maxIx(g.life.profile.stats);
  talents.add(skill);
  check(plan.items[2].cost===2-Number(skill===0)&&plan.items[3].cost===2-Number(skill===2),'观察或执行没有节省站务时间');
  no('submit');go('mark',2);no('submit');no('mark',3);go('mark',2);check(snap()===initial,'撤销预排改变存档');
  for(const depart of [0,1])for(const duty of [-1,2,3])for(const bonus of [false,true]){
   load(initial);go('mark',depart);no('mark',1-depart);
   if(duty>=0)go('mark',duty);
   if(bonus){
    if(duty>=0&&plan.items[duty].cost===2){no('mark',4);continue;}
    go('mark',4);
   }
   const x=g.life,here=depart===1||duty===2,there=depart===0||duty===3;
   const note=preview().tip(x.picks);
   check(note.includes(here?'能上车':'差 2 分钟')&&note.includes(there?'能换乘':'迟 1 分钟')&&x.cash===cash,'换乘余量或预收费');
   load(snap());go('submit');
   const a=g.life.shift;
   check(a.here===here&&a.there===there&&a.depart===(depart?46:44)&&g.life.cash===cash+20*Number(bonus),'发车或发补贴不符');
   check(g.life.flags.recheck===(here&&there)&&g.life.story.at(-1).note.includes(note),'排班预览与交班记录不一致');
   show(here&&there?2:4,!here?'推车':!there?'夜班':'两站');
   const atShow=snap();
   for(const [goal,route] of [[0,0],[0,1],[1,1],[2,2]]){load(atShow);finish(goal,route);}
   timetables++;
  }
  open(n,false);
  const motor=snap(),z=preview();
  check(z.targets[0].need===2-Number(skill===0)&&z.targets[2].need===2-Number(skill===2),'机电天赋未启用');
  no('bank');go('deal',2);go('undo');check(snap()===motor,'撤回机电核验改变状态');
  for(const goal of [0,2,3]){
   load(motor);
   // 用一张经历牌查表头，再用蓄力和复盘查原始记录。
   if(goal===3){go('deal',g.life.hand.findIndex(c=>c.gift));go('focus',1);}
   else go('focus',goal);
   go('deal',2);go('deal',0);
   load(snap());go('bank');no('bank');
   const report=preview(),a=g.life.shift,before=snap(),money=g.life.cash;
   check(report.kind==='scene'&&report.id==='check'&&a.header===(goal!==2)&&a.record===(goal===3)&&a.race===(goal===2),'台号、旧记录或竞速登记不符');
   if(goal!==3)no('pick',2);
   for(const choice of goal===3?[0,1,2]:[0,1]){
    load(before);go('pick',choice);
    check(g.life.cash===money+20*Number(goal===2&&choice===1),'竞速奖漏发或冒领');
    check(!!g.life.flags.stopped===(choice===0)&&!!g.life.flags.fast===(choice===1)&&!!g.life.flags.recheck===(choice===2),'报告方式错误');
    show(choice===1?4:goal===3?2:3,'异常复核');
    const atShow=snap();
    for(const [task,route] of [[0,0],[0,1],[1,1],[2,2]]){load(atShow);finish(task,route);}
    reports++;
   }
  }
 }
 check(talents.size===4,'未覆盖四项天赋');
 // 旧版考核页没有手牌，旧运营班也可能带着停表记录进入技能展。
 open(0,false);delete g.life.shift;g.life.hand=[];delete g.life.profile;
 const old=snap();
 for(const i of [0,1]){
  load(old);check(preview().answers.length===2,'旧档无牌仍需出牌');
  const cash=g.life.cash;go('pick',i);check(g.life.cash===cash+20*i,'旧版竞速奖');
  g.life.flags.joint=true;g.life.specialty='交通运营';show(i?4:2,'末班车');
 }
 console.log('职校实训通过',{timetables,reports,talents:talents.size,graduations:(timetables+reports)*4});
}
vm.runInContext('('+test.toString()+')()',game);
