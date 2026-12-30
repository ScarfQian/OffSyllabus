'use strict';
// 以玩家实际可用的按钮过关，连同交班时重读存档、撤销顺序和旧尾声一起验证。
const fs=require('node:fs');
const assert=require('node:assert/strict');
const {modules}=require('../src/build.cjs');
const source=modules.slice(0,modules.indexOf('views')).map(n=>fs.readFileSync(__dirname+'/../src/'+n+'.js','utf8')).join('\n');
function test(check){
 function start(at,flags={},fields={}){
  beginJourney(209);
  const x=g.life;
  Object.assign(x,{major:7,position:'tech',style:1,uses:[0,2,0,0]},fields);
  Object.assign(x.flags,flags);arrive(x,at);return x;
 }
 const office={position:'office',major:8};
 const scene=()=>sceneFor(g.life);
 const go=(a,i=0)=>check(travel(a,i),[g.life.at,a,i].join(' · '));
 const reject=(a,i)=>{
  const before=JSON.stringify(g);
  check.equal(travel(a,i),false);check.equal(JSON.stringify(g),before);
 };
 const reload=()=>{
  const before=JSON.stringify(g),z=JSON.stringify(scene());
  check.equal(JSON.stringify(g),before);g=JSON.parse(before);
  check.equal(JSON.stringify(scene()),z);return g.life;
 };
 const plan=(...ids)=>{for(const i of ids)go('mark',i);go('submit');};
 const board=()=>{
  go('deal',2);go('deal',0);go('focus',1);go('deal',1);
 };
 const end=(action,job)=>{
  let x=reload();
  check.equal(x.pause,'coachEcho');reject('submit');go('next');
  check.equal(x.at,'coachEcho');check.match(scene().quote,/手快一点/);
  check.deepEqual(jobAfter(x),[]);
  go('pick',['story','space','home'].indexOf(action));reject('pick',0);
  x=reload();check.equal(x.pause,'homecoming');check.equal(x.flags.apprentice.action,action);
  const result=jobAfter(x);
  check.equal(result.length,2);check.match(result[1],/小安/);check.match(x.job,job);
  go('next');go('pick',0);go('pick',0);go('pick',1);
  check.equal(x.at,'last');check.equal(endingNote(x),x.flags.apprentice.ending);
  check.deepEqual(chapterResult(x).who.slice(0,2),result);
  check.equal(chapterResult(x).stay,x.flags.apprentice.lastChoice);
  check.deepEqual(tripCopy(x).同行.slice(0,2),result);
  return x;
 };
 // 同一个转段专业也保留机电和交通两个方向。旧档可能只有专业或贯通标记，缺少实训记录。
 for(const [major,specialty,joint,bus] of [[11,'机电实训',false,false],[11,'交通运营',true,true],[11,'',false,true],[-1,'',true,true],[-1,'机电实训',false,false],[-1,'交通运营',false,true]]){
  let x=start('offers',{trial:true,direct:true,ontime:true,joint,stopped:true,brochure:true},{major,specialty});
  delete x.profile;
  const index=scene().answers.findIndex(a=>a.label.includes('学员岗'));
  check.match(scene().answers[index].label,bus?/公交运营/:/交通维保/);
  check.match(scene().answers.find(a=>a.label.includes('内推')).label,bus?/运营班组/:/维保班组/);
  go('pick',index);go('pick',1);check.equal(x.at,'lateSeat');check.equal(x.flags.lineDest,'teamJob');
  go('pick',0);check.equal(x.pause,'teamJob');reject('pick',0);x=reload();go('next');
  check.equal(x.at,'teamJob');check.equal(x.flags.lineWork,1);
  check.equal(x.hand.filter(c=>c.gift==='游然的便签').length,1);
  check.match(scene().targets[0].label,bus?/电梯/:/异常/);
  board();x=reload();go('bank');check(x.flags.safe&&x.flags.cover);
  check.equal(x.at,'factoryLast');check.match(scene().body,bus?/站台/:/模拟屏/);
  go('flip');x=reload();go('pick',0);check.equal(x.pause,bus?'transitCoach':'motorCoach');go('next');
  if(bus)plan(0,2,5);
  else{board();go('focus',2);go('deal',3);go('bank');}
  check(x.flags.apprentice.ready);check.equal(x.flags.apprentice.exam,bus);
  const five=x.five;
  x=end('space',bus?/站务带教师傅.*行车组织考核通过/:/三班带教师傅/);
  check.equal(x.five,five);check.match(endingNote(x),/保住.*星/);
 }
 let x=start('factoryLast',{cert:true,safe:true});go('pick',1);go('next');
 check.equal(scene().targets[1].need,2);check.equal(scene().targets[2].need,1);
 go('focus',2);go('deal',2);go('bank');
 check(!x.flags.apprentice.ready&&x.flags.apprentice.exam);
 x=end('home',/技能考核通过/);check.match(jobAfter(x)[1],/带班人/);
 x=start('factoryLast');go('pick',0);go('next');board();go('bank');
 check(x.flags.apprentice.checked&&!x.flags.apprentice.spoke);
 x=end('story',/三班带教师傅/);check(!x.flags.apprentice.trained);
 x=start('factoryLast');go('pick',0);go('next');board();go('bank');
 x=end('space',/三班带教师傅/);check(x.flags.apprentice.trained);check.match(jobAfter(x)[0],/提问/);
 // 两种可行接驳、两种漏接。试图同时请两个同事、取消发车及越过时间上限都不得提交。
 for(const [depart,aid,here,there] of [[0,2,true,true],[1,3,true,true],[0,3,false,true],[1,2,true,false]]){
  x=start('transitCoach',{flip:true},{major:11});go('mark',aid);reject('mark',5-aid);
  reject('mark',4);reject('submit');go('mark',depart);reject('mark',1-depart);reject('mark',5);
  x=reload();go('submit');
  const a=x.flags.apprentice;check.equal(a.here,here);check.equal(a.there,there);check.equal(a.ready,here&&there);
  x=end('home',/站务带教师傅/);check.equal(x.flags.apprentice.trained,here&&there);
 }
 x=start('factoryLast',{},{major:11});go('pick',1);go('next');
 check.equal(scene().items[3].cost,1);plan(1,3,4);check(x.flags.apprentice.ready);
 // 学生时代漏过的衔接会回到小陈的稿纸上。四版草稿交叉四种批注，读档能回到圈过的那一行。
 for(let issue=0;issue<4;issue++)for(let marked=0;marked<4;marked++){
  x=start('transitCoach',{}, {major:11,shift:{depart:46,here:true,there:true}});
  x.chapterSeed=16*issue+(marked%2);
  check.equal(scene().kind,'shiftReview');check.equal(scene().draft.fault,issue);
  reject('submit');reject('custom',5);reject('custom',6);
  const before=JSON.stringify(g);
  go('custom',marked);go('custom',marked);check.equal(JSON.stringify(g),before);
  go('custom',marked);x=reload();check.deepEqual(x.picks,[marked]);go('custom',5);
  x=reload();check.equal(scene().kind,'plan');check.equal(scene().items[0].cost,marked===issue?1:2);
  plan(0,1);check.equal(x.flags.apprentice.ready,true);check.equal(x.flags.apprentice.right,marked===issue);
  check.equal(x.flags.apprentice.exam,false);x=end('space',/站务带教师傅/);
  check.equal(endTitle(x),'等下一班车的人');
 }
 for(const missed of [0,1]){
  x=start('transitCoach',{cover:true,cert:true},{major:11,shift:{depart:44,here:missed!==0,there:missed!==1}});
  check.equal(scene().draft.fault,missed);go('custom',missed);go('custom',5);plan(0,1,2,3);
  check(x.flags.apprentice.ready&&x.flags.apprentice.exam);
  x=end('home',/行车组织考核通过/);check.equal(endTitle(x),'夜班调度室');
 }
 x=start('transitCoach',{flip:true},{major:11,shift:{depart:44,here:true,there:true}});
 go('custom',0);go('custom',4);check.equal(scene().items.length,6);plan(0,2);
 check.equal(x.flags.apprentice.ready,true);
 x=start('transitCoach',{},{major:11,shift:{depart:46,here:true,there:true}});
 x.chapterSeed=48;go('custom',3);go('custom',5);plan(1,2);
 check(!x.flags.apprentice.ready&&x.flags.apprentice.exam);
 x=end('space',/行车组织考核通过/);check(!x.flags.apprentice.trained);
 // 同样的四项办事顺序不同，跑腿员按约取件与否不同。补件必须等到 17:34。
 for(const [first,last,job] of [[1,0,/窗口带教负责人/],[0,1,/早晚班共同带教/]]){
  x=start('counterCoach',{},office);reject('mark',2);reject('mark',3);plan(first,last,2,4);
  check.equal(x.flags.apprentice.at,first?32:35);check.equal(x.flags.apprentice.ready,!!first);
  x=end('story',job);check.match(jobAfter(x)[0],/方宁/);
 }
 x=start('counterCoach',{large:true,fastLine:true,return:true},office);
 go('mark',1);go('mark',0);reject('mark',2);go('mark',4);go('mark',2);reject('mark',3);
 go('mark',4);reject('submit');go('undo');go('mark',3);go('mark',0);reject('submit');
 go('clear');plan(1,0,3,4,5);check(x.flags.apprentice.ready&&x.flags.apprentice.called);
 x=end('space',/窗口带教负责人/);check.equal(x.heart,7);
 x=start('service',{},office);plan(3);check(x.flags.dinnerKept);go('pick',0);go('next');
 check.equal(scene().items[5].cost,1);plan(5);
 x=end('home',/社区流动服务岗/);check.match(endingNote(x),/试点到期/);
 x=start('service',{},office);plan(1,2);go('flip');go('pick',1);go('next');
 reject('mark',4);plan(1,0,3);check(x.flags.apprentice.ready);
 x=end('story',/窗口带教负责人/);check.match(endingNote(x),/副联/);
 x=start('windowLast',{},office);go('pick',1);go('next');plan(1,0,3,4);
 check(x.flags.apprentice.ready);
 for(const five of [0,1]){
  x=start('windowLast',{},{...office,five});go('flip');go('pick',0);go('next');
  check.equal(scene().items[2].cost,1);plan(1,0,2,4);
  x=end('space',/窗口带教负责人/);check.equal(x.five,0);check.equal(x.heart,five?7:6);
  check.match(endingNote(x),/两百元/);
 }
 // 已结算的旧站不强制重走。教师尾声不会读到带徒段落。
 for(const [at,position] of [['factoryLast','tech'],['windowLast','office']]){
  x=start(at,{flip:true},{position,pause:'homecoming'});x=reload();go('next');
  check.equal(x.at,'homecoming');check.deepEqual(jobAfter(x),[]);check(endingNote(x));
 }
 x=start('last',{},{position:'teach'});check.deepEqual(jobAfter(x),[]);check.match(endingNote(x),/课/);
 console.log('带教通过。机电、公交、窗口各自的排班和职业结果，16 组试排批注、三年后带新人、回家、旧档与教师尾声均已核对。');
}
new Function('check',source+'\n('+test.toString()+')(check)')(assert);
