'use strict';
// 只载入规则。用同一套按钮和存档协议核对专业实践、面谈及博后补演示。
const fs=require('node:fs');
const assert=require('node:assert/strict');
const {modules}=require('../src/build.cjs');
const source=modules.slice(0,modules.indexOf('views')).map(n=>fs.readFileSync(__dirname+'/../src/'+n+'.js','utf8')).join('\n');
function test(check){
 function start(at,flags={},fields={}){
  beginJourney(209);
  const x=g.life;
  Object.assign(x,{major:8},fields);Object.assign(x.flags,flags);
  arrive(x,at);return x;
 }
 const scene=()=>sceneFor(g.life);
 const go=(a,i=0)=>check(travel(a,i),[g.life.at,a,i].join(' · '));
 const reject=(a,i)=>{
  const before=JSON.stringify(g);
  check.equal(travel(a,i),false);check.equal(JSON.stringify(g),before);
 };
 const reload=()=>{
  const snap=JSON.stringify(g),z=JSON.stringify(scene());
  check.equal(JSON.stringify(g),snap);
  g=JSON.parse(snap);
  check.equal(JSON.stringify(scene()),z);
  return g.life;
 };
 const find=part=>scene().answers.findIndex(a=>a.label.includes(part));
 const choose=part=>go('pick',find(part));
 const plan=(...ids)=>{for(const i of ids)go('mark',i);go('submit');};
 // 在同车人重逢时接补贴，联合值班时按时回家，分别隔离工具和签约本身的时间收益。
 const visit=(at,dest,i)=>{
  const x=g.life;
  check.equal(x.at,at);go('pick',i);check.equal(x.pause,dest);
  reject('pick',i);go('next');check.equal(x.at,dest);
 };
 const firstVisit=()=>{
  const x=g.life,cash=x.cash;
  visit('oldSeat','field',1);
  check.equal(x.flags.lineHelp,false);check.equal(x.cash,cash+32);
 };
 const firstShift=dest=>{
  check.equal(g.life.flags.lineDest,dest);visit('lateSeat',dest,2);
  check.equal(g.life.flags.lineWork,-2);
 };
 const resources=x=>[x.cash,x.heart,x.five,x.home,x.work,x.craft,x.paper,...x.uses,x.spent.length,x.items.length];
 const shops=new Set();
 for(let major=0;major<13;major++){
  let x=start('campus',{},{major});
  const title=scene().items[4].label,old=[...x.profile.stats];shops.add(title);
  go('mark',4);reject('mark',5);x=reload();go('submit');
  const skill=[1,2,3,0,3,0,1,2,1,0,0,2,3][major];
  old[skill]++;check.deepEqual(x.profile.stats,old);
  check.equal(x.flags.shopSkill,skill);check(knows(x,'第一份作品'));
  x.flags.credit=true;x.flags.topup=major>=11;x.paper=1;
  arrive(x,'degree');check.equal(!planInfo(x,scene()).locks[1],skill===0);
  x.paper=2;plan(1);check.equal(x.flags.recommend,skill===3);
  x.flags.form=true;x.work=2;check.equal(applyOffers(x).community,skill===1);
  x.work=3;x.flags.form=false;check.equal(applyOffers(x).community,skill===3);
  check(!applyOffers(x).canTech);x.flags.field=true;check.equal(applyOffers(x).canTech,skill===2);
 }
 check.equal(shops.size,13);
 // 宽裕家庭给的 48 元和勤工岗的 48 元各计一次，只显示一条净额。
 for(const items of [[0],[0,3],[0,5],[1,3,4]]){
  const rich=start('campus',{},{family:[0,0,3],major:11,cash:17});
  plan(...items);
  const delta=48+items.reduce((total,i)=>total+[48,-12,0,-6,0,18][i],0);
  check.equal(rich.cash,17+delta);
  check.deepEqual(rich.story.at(-1).changes.filter(t=>t.includes('还剩 ¥')),['收到 ¥'+delta+' · 还剩 ¥'+(17+delta)]);
 }
 let x=start('campus',{},{major:5});plan(2,4);go('pick',1);
 check.equal(x.major,8);check.equal(x.flags.shopSkill,0);
 // 调查取证只看已到过的地点。两件工具的补访方式不同，原始初稿的判断保留。
 for(const [kit,sourceId,action,stat] of [[0,0,'放大示意图','paper'],[3,1,'回听自己的复述','work']]){
  x=start('store',{credit:true},{cash:60});go('pick',kit===0?1:0);
  check.equal(x.cash,kit===0?8:22);firstVisit();check.equal(scene().budget,3);
  const order=scene().order;
  go('custom',order.indexOf(sourceId));x=reload();go('custom',order.indexOf(2));go('custom',5);
  check(x.flags.ontime&&!x.flags.trace&&applyOffers(x).intern);reject('custom',5);go('next');
  const before=x[stat];choose(action);check.equal(x[stat],before+1);
  check(x.flags.field&&x.flags.remoteCheck&&!x.flags.trace);go('next');check.equal(scene().limit,5);
  x=start('field',{treat:kit});for(const id of [2,3])go('custom',scene().order.indexOf(id));
  go('custom',5);go('next');check.equal(find(action),-1);
 }
 x=start('field',{pack:true});for(const id of [2,0,1])go('custom',scene().order.indexOf(id));
 go('custom',5);check(!x.flags.ontime&&!applyOffers(x).intern);
 x=start('store',{},{cash:0,items:['旧款数码相机']});x=reload();
 check.match(scene().answers[1].hint,/不用再买/);go('pick',1);
 check.equal(x.cash,0);check.equal(x.flags.treat,0);
 check.deepEqual(x.items,['旧款数码相机']);firstVisit();check.equal(scene().budget,3);
 check.equal(scene().tool,'相机');check.match(scene().records[0][1],/拍图/);
 // 从高三商店买入并经过正式的毕业交接。仅用录取线作测试分数，独立核对购买和复用两次结账。
 beginJourney(209);g.life.cash=128;intoHundred(g.life);
 const pocket=g.c,cost=price(2);
 check(buyGood(2));check(!buyGood(2));check.equal(g.c,pocket-cost);
 g.tests.push({total:majors[8][2],rows:[]});g.stage='apply';selectMajor(8);enroll();
 check(fromHundred());x=reload();check.equal(x.cash,pocket-cost);check(knows(x,'旧款数码相机'));
 go('custom',cuts.length);go('next');check.equal(x.at,'inscribe');
 go('pick',0);go('pick',0);check.equal(x.at,'campus');plan(2);
 if(x.at==='detour'){check.equal(x.cross.dest,'store');go('pick',1);}
 check.equal(x.at,'store');x=reload();
 const balance=x.cash,bag=[...x.items];
 choose('带上高三买的数码相机');check.equal(x.cash,balance);check.deepEqual(x.items,bag);
 check(!x.story.at(-1).changes.some(t=>t.includes('还剩 ¥')));
 visit('oldSeat','field',0);check.equal(x.cash,balance);check.equal(scene().budget,4);
 check.match(scene().tool,/相机/);check.match(scene().tool,/匿名回执/);
 check.equal(x.items.filter(item=>item==='旧款数码相机').length,1);
 for(const i of [0,2])go('custom',scene().order.indexOf(i));
 go('custom',5);go('next');choose('放大示意图');check(x.flags.remoteCheck);
 for(const i of [0,1]){
  x=start('field');x.profile.stats=[4,4,4,4];x.profile.stats[i]=5;
  check.equal(scene().budget,2);go('custom',scene().order.indexOf(i));go('custom',scene().order.indexOf(2));go('custom',5);go('next');
  choose(i?'用自己的话':'凭观察');check(x.flags.remoteCheck&&!x.flags.trace);
 }
 for(const n of [4,5,8]){
  x=start('fix',{draft:true});x.profile.stats=[4,4,4,n];
  if(n===4){check.equal(find('纸模型'),-1);continue;}
  choose('纸模型');check(!x.flags.field&&x.flags.processSketch);
  check.equal(applyOffers(x).canTech,n===8);x.craft++;check(applyOffers(x).canTech);
 }
 for(const n of [4,5,8])for(const had of [false,true])for(const phd of [false,true]){
  x=start('applyJob',{degree:phd?'博士':'硕士',field:had});
  x.profile.stats=[4,4,n,4];
  check.equal(scene().items[2].cost,n===8||n===5&&had?1:2);
  if(phd){go('mark',1);reject('mark',2);}
 }
 x=start('field',{},{profile:undefined});x=reload();check.equal(scene().budget,2);
 check(!scene().records.some(row=>row[1].includes(' · ')));
 x=start('campus',{},{profile:undefined});plan(4);check(x.profile&&x.flags.shopSkill===1);
 // 当届机会有期限，服务岗、技术岗、项目岗仍按原来的顺序排在前面。
 x=start('offers',{ontime:true,out:true},{craft:2});
 check.deepEqual(scene().answers.map(a=>a.next),['contract','contract','projectJob','contract','contract']);
 check.equal(find('实习内推'),3);check.equal(find('异地面谈'),4);
 const base=resources(x);
 for(const key of ['实习内推','异地面谈','实习内推']){
  choose(key);x=reload();choose('先不签');check.deepEqual(resources(x),base);check(!x.flags.channel);
 }
 choose('六月补录');go('pick',0);check.equal(find('实习内推'),-1);check.equal(find('异地面谈'),-1);
 check.equal(find('六月补录'),-1);check(applyOffers(x).community&&applyOffers(x).canTech);
 for(const flags of [{topup:true},{master:true},{degree:'硕士'},{degree:'博士'}]){
  x=start('offers',{ontime:true,...flags});check.equal(find('实习内推'),-1);
 }
 for(const field of [false,true]){
  x=start('offers',{ontime:true,direct:true,field},{major:-1});choose('实习内推');
  const heart=x.heart;go('pick',0);check.equal(x.heart,heart-(field?0:2));
  firstShift('teamJob');check.equal(x.at,'teamJob');check.equal(scene().turns,4);
 }
 x=start('offers',{ontime:true});choose('实习内推');go('pick',1);
 firstShift('service');check.equal(x.at,'service');check.equal(scene().limit,3);
 x=start('applyJob',{},{cash:19});reject('mark',3);
 x=start('applyJob',{},{cash:20});
 check.equal(scene().tip([1,2,3]),'履历 2 · 实作 2 · 研究 0');
 plan(1,2,3);check.equal(x.work,2);check.equal(x.craft,2);
 check.equal(x.story.at(-1).changes.filter(t=>t.includes('履历')).length,1);
 check.equal(x.story.at(-1).changes.filter(t=>t.includes('实作')).length,1);
 for(const option of [0,1]){
  x=start('applyJob',{},{cash:20});plan(3);check.equal(x.cash,0);
  check(x.story.at(-1).changes.includes('花去 ¥20 · 还剩 ¥0'));
  go('pick',0);go('next');choose('异地面谈');x=reload();go('pick',option);
  check.equal(x.cash,option?20:0);firstShift('service');check.equal(scene().limit,option?3:4);
  plan(1);check(x.job.includes('临川'));
 }
 const master={degree:'硕士',resume:true};
 x=start('offers',master);choose('硕士春招');reject('pick',0);go('pick',1);
 check.equal(x.five,1);firstShift('service');check.equal(scene().limit,3);
 for(const flags of [{},{transfer:true},{attachment:true}]){
  x=start('offers',{...master,...flags},{five:1});choose('硕士春招');go('pick',0);
  check.equal(x.five,flags.transfer||flags.attachment?1:0);firstShift('service');check.equal(scene().limit,4);
  check.equal(roleOf(x),'河岸社区研究站');
 }
 x=start('offers',{...master,degree:'博士'});check.equal(find('硕士春招'),-1);
 // 新博后须同时完成两件事。旧档、直接试讲、半年项目补录均有各自的资格。
 const doctor={degree:'博士',doctoral:true};
 x=start('offers',{...doctor,postdoc:true,second:true});check(!scene().answers[0].lock);
 x=start('offers',{...doctor,talkTest:true},{paper:4});go('pick',0);go('pick',0);go('pick',0);
 check.equal(x.at,'faculty');check.equal(scene().limit,8);
 x=start('offers',{...doctor,assistant:true,transfer:true,out:true});
 choose('申请两年博士后');go('deal',0);go('bank');
 check(x.flags.postdocReview&&scene().answers[0].lock);check.equal(find('异地面谈'),-1);
 check.equal(applyOffers(x).missing.length,2);reject('pick',0);
 const beforeDemo=resources(x);choose('补演示');go('mark',0);reject('submit',0);go('clear');go('submit');
 check.deepEqual(resources(x),beforeDemo);check(!applyOffers(x).uni);
 choose('补演示');go('mark',1);x=reload();go('mark',0);go('submit');check(applyOffers(x).uni);
 x=start('offers',doctor,{style:1,uses:[0,2,0,0]});
 choose('申请两年博士后');go('deal',2);go('deal',0);go('focus',1);go('deal',1);go('bank');
 check(x.flags.independent&&x.flags.postdocTalk&&applyOffers(x).uni);
 x=start('offers',doctor);choose('申请两年博士后');go('focus',2);go('deal',2);go('deal',0);go('bank');
 check(x.flags.postdocHandoff&&!applyOffers(x).uni);
 for(const independent of [false,true])for(const postdocTalk of [false,true])for(const postdocHandoff of [false,true]){
  x=start('offers',{...doctor,postdoc:true,postdocReview:true,second:true,independent,postdocTalk,postdocHandoff,transfer:postdocHandoff});
  check.equal(!scene().answers[0].lock,independent&&postdocTalk);
  if(!applyOffers(x).uni){
   const heart=x.heart;x=reload();choose('补演示');
   if(independent)reject('mark',0);else go('mark',0);
   if(postdocTalk)reject('mark',1);else go('mark',1);
   const rest=independent||postdocTalk&&postdocHandoff;
   if(independent||postdocTalk)go('mark',rest?3:2);
   go('submit');check.equal(x.heart,heart-(postdocHandoff?1:2)+Number(rest));
   check.equal(x.flags.transfer,postdocTalk||postdocHandoff);
  }
  check.equal(find('补演示'),-1);check.equal(find('申请两年博士后'),-1);
  go('pick',0);go('pick',0);go('pick',0);check.equal(x.at,'faculty');
 }
 console.log('专业工作坊 13 项、高三旧相机免费复用、调查工具、实习重逢、联合值班、面谈期限与退出、异地车费、春招交接、博后录用及旧档续读通过');
}
new Function('check',source+'\n('+test.toString()+')(check)')(assert);
