"use strict";
const ixDay=()=> (g.d-1)%7;
// 一周可支配的十二个时段随玩家选的日期摊开，长自习和短碰面的成本不同。
const crossOffset=()=>g.week<=14?g.run.off:-1;
const caseDay=()=>ixDay()===crossOffset();
const caseDate=()=>calendar((g.week-1)*7+1+crossOffset()).date;
const openDays=()=>[0,1,2,3,4,5,6].filter(n=>n!==crossOffset());
function daySlots(n){
 const index=g.plan.days.indexOf(n),len=g.plan.days.length;
 if(g.week===15)return 3;
 if(index<0)return 1;
 const available=Math.floor(12/len)+Number(index<12%len);
 return Math.min(calendar(7*(g.week-1)+1+n).rest?5:4,available);
}
const bookend=()=>g.week<=14&&ixDay()===0;
const dateOpen=()=> !caseDay()&&(g.d>=99||g.plan.days.includes(ixDay()));
// schedule 按截止日排序，固定日事件可能让过期约定多留一天。
const nextPromise=()=>g.pending.find(p=>p.places&&!p.met&&g.d<p.due);
const urgent=()=>nextPromise()?.due===g.d+1;
const hasReview=()=>g.hurdles.some(n=>n>=0);
const hurdles=[
 ['跳过了条件',0,1,'先专注，再复盘'],
 ['压轴卡住',3,1,'先挑战，再复盘'],
 ['能做不会讲',1,2,'先复盘，再结伴'],
 ['没找对思路',5,3,'先灵感，再挑战'],
 ['前半场太急',4,0,'先休息，再专注'],
 ['临场想不出',2,0,'先结伴，再专注']
];
function beginPlan(){
 const days=g.plan.days;
 if(days.includes(crossOffset())){
  days[days.indexOf(crossOffset())]=openDays().find(n=>!days.includes(n));days.sort((a,b)=>a-b);
 }
 g.stage='plan';g.crossPromise=g.method.promise;
 if(!g.method.manual)confirmPlan();else g.method.history.push(g.week);
}
function confirmPlan(){
 if(g.stage!=='plan')return;
 if(g.run.booking)g.run.booking.day=g.d+Math.max(0,...g.plan.days);
 const {p,title}=invitation();g.planChosen=true;
 g.last=plans[g.plan.style][0]+' · '+(g.crossPromise?'约了'+names[p]:'还没答应谁');
 log('第'+g.week+'周课表',g.last+'。亲自安排'+g.plan.days.length+'天。');
 if(g.crossPromise){feed(p,'那就说好啦。'+caseDate()+'那天见！',true);log('先约好了 · '+title,'那天没去，要记得解释。');}
 afterEvent();
}
// 日常只按玩家选定的课表和作息执行。剧情、关系、牌组、专题与承诺全部留给玩家。
function openDate(){
 if(bookend()||g.d===99){g.foundTime=false;g.extraQuestion=false;}
 if(bookend()){
  g.method.drills=0;forecast();
  g.usedTalk=false;g.usedReview=false;g.planChosen=false;g.crossPromise=false;
  if(g.home.worry>=65){apply('s6');log('来自家里的压力','有人又在问分数，压力 +6。');}
  if(g.home.trust>=65&&g.home.worry<=45){apply('m5');log('只是问早饭','有人先问了你想吃什么，心情 +5。');}
 }
 const ev=events[g.event],tag=ev.when;
 if(g.run.way===1&&!bookend()&&!dateOpen()&&!urgent()&&!tag.startsWith('@')&&g.d<99&&!['18','23','35','64','95','98'].includes(tag)){log('路过 · '+ev.title,'按周计划度过。');afterEvent();return;}
 if(!bookend()&&!dateOpen()&&!urgent()&&['*','-'].includes(tag)){
  log('路过 · '+ev.title,'今天照计划上课，没有参与这件小事。');
  afterEvent();
 }else if(!bookend()&&!dateOpen()&&!urgent()&&tag.startsWith('!')&&!['!pressure','!late','!low','!down','!poor','!trust','!coach','!rain','!art','!map','!book','!mail'].includes(tag)){
  log('课间 · '+ev.title,'今天没有停下来，按原定课表过。');afterEvent();
 }
}
function afterEvent(){
 if(caseDay()&&!g.cases.some(x=>x.week===g.week)){startStory();return;}
 if(g.run.booking?.day===g.d){openOuting(g.run.booking.id,true);return;}
 if(dateOpen()||urgent()){g.t=Math.max(0,daySlots(ixDay())+g.t-(g.rest?5:4));branches();return;}
 runPlan();
}
function planEffect(offset){
 const main=g.plan.main,style=g.plan.style;
 const first=style===1?main:(main+offset)%6;
 const second=style===1?(offset%5+1+main)%6:(first+3)%6;
 return {first,second};
}
function runPlan(){
 if(!['place','event','plan','afterCross'].includes(g.stage))return;
 const {first,second}=planEffect(ixDay()),style=g.plan.style,short=caseDay(),cut=(short?0.65:1)*(g.stage==='event'&&g.t<(g.rest?5:4)?0.6:1);
 const tired=g.e<25||g.s>=72||g.h<50||g.m<30;
 const study=(i,k,r)=>{
  let amount=k*cut*(tired?0.65:1)*(g.k[i]>=80?0.32:g.k[i]>=65?0.6:1);
  apply({k:Math.max(0.1,round(amount)),r:r*cut},i);
 };
 const carry=carryDays()>0&&!short&&style!==2;
 study(first,[0.35,0.65,0.2][style]+(carry?.85:0),[0.5,0.7,0.2][style]+(carry?.6:0));
 if(style!==2)study(second,(style===0?.3:.2)+(carry?.75:0),.4+(carry?.5:0));
 const gentle=g.plan.bed===0;
 const fx={e:[2,-5,12][style]+(gentle?6:0),s:[1,4,-6][style]-(gentle?3:0),m:[-1,-2,4][style]+(gentle?1:0),h:[0,-1,2][style]+(gentle?1:0)};
 if(!gentle&&style!==2)study(first,0.15,0.2);
 if(g.rest){fx.m+=3;fx.s-=2;}
 const note=apply(fx);
 g.sleep=beds[g.plan.bed][1];g.late=0;
 const text=(carry?lines5[g.method.id][0]+' · ':'')+plans[style][0]+' · '+g.sub[first]+(style!==2?'、'+g.sub[second]:'')+' · 睡'+g.sleep+'小时';
 log(text,note);
 g.clocked.push(g.d);g.schoolDaily.push([g.d,text]);g.last=text;
 if(exams[g.d])enterExam();else closeDay();
}
function handDay(){
 g.activeDays.push(g.d);if(rising(5))g.refresh++;
 if(g.extra.ap>0){g.extra.ap--;g.t++;log('多一个课余时段','之前留出来的时间用在今天。');}
 if(g.extra.draw>0){g.extra.draw--;g.refresh++;}
 if(g.home.accord===1&&g.method.bonusWeek!==g.week){g.t++;g.method.bonusWeek=g.week;log('自己定作息','多一个时段。');}
 const sid=g.hurdles.findIndex(n=>n>=0);
 if(sid>=0){
  const [,x,y]=hurdles[g.hurdles[sid]];
  // 保证有实际可凑出的牌。暂存的牌不会被擅自拿回。
  const pair=[x,y].map(t=>g.deck.find(id=>cards[id].type===t&&!cards[id].sub));
  g.hand=[...new Set([...pair.filter(n=>n!=null),...g.hand])].slice(0,5);
 }
}
function stayFive(){
 if(g.stage!=='hand'||!g.spare||g.extraQuestion||!g.hand.length)return;
 g.extraQuestion=true;spare(-1);g.t++;
 g.last='放学后多问了一题 · 多一个时段，今天没法把这五分钟留给别人了。';
 log('留给自己的五分钟','加了一个时段。');
}
function personalFx(p,c){
 if(p.combo&&!g.foundTime){
  g.foundTime=true;
  if(g.spare<3){spare(1);g.last+='　·　留出五分钟';}
 }
 if(c.type===1&&!g.usedReview&&g.home.accord===0){
  apply({r:2},p.target);g.usedReview=true;g.last+='　·　约定复盘，稳定+2';
 }
 const i=p.target,j=g.hurdles[i];
 if(j>=0&&g.spent.length>=2){
  const [,x,y]=hurdles[j],prev=cards[g.spent.at(-2)];
  if(prev.type===x&&c.type===y&&g.priorSubject===i){
   g.hurdles[i]=-1;g.breakthroughs.push([g.d,i,j]);
   apply({k:2.5,r:5,m:4},i);
   g.last+='　·　补上'+g.sub[i]+'错因！';log('独立订正 · '+g.sub[i],hurdles[j][0]+'。掌握 +2.5，稳定 +5。');
  }
 }
 g.priorSubject=i;
}
function afterSleep(i){
 if(g.home.accord===1&&i===2)familyChange(-4,6,'自己安排的这晚没能按时睡。');
 if(g.home.accord===1&&i<2&&g.d%7===6)familyChange(3,-3,'最近在按约定睡觉。');
}
function examStream(){
 // 将考场波动同抽牌、课表和事件分开，同一种子在同一场考试面对相同题况。
 let z=(g.origin+Math.imul(7907,g.d))>>>0;
 const u=()=>{z=(Math.imul(z,1664525)+1013904223)>>>0;return z/4294967296;};
 return {rolls:counts(6).map(()=>u()*2-1),scene:counts(6).map(()=>Math.floor(u()*4))};
}
function seeResults(){
 if(g.stage!=='result')return;
 if(g.d===100){closeDay();return;}
 const test=g.tests.at(-1),prev=g.tests.at(-2),h=g.home;
 const lost=test.total<h.expect,decline=prev&&test.total<prev.total;
 const dw=lost?(h.style===1?16:9):-7;
 familyChange(decline?-2:1,dw+(decline?5:0),'看完'+test.title+'，家里'+(lost?'又有点担心。':'松了一口气。'));
 const i=minIx(test.rows.map(x=>x.score/x.max));
 const j=(g.tests.length*2+i)%hurdles.length;
 if(g.hurdles[i]===-1)g.hurdles[i]=j;
 g.problem=i;
 // 上次没改掉的错因仍然保留。下次主动出牌可以继续补。
 g.last='卷上记号 · '+g.sub[i]+'「'+hurdles[g.hurdles[i]][0]+'」';
 g.stage='familyMeeting';
}
function meetFamily(i){
 if(g.stage!=='familyMeeting'||!agreements[i])return;
 const h=g.home;
 h.talks++;h.accord=i;h.agreed.push(i);
 familyChange(i===1&&h.style===3?-3:5,(i===0||i===2)&&h.style===2?-14:-6,'饭桌上商量好，'+agreements[i][0]+'。');
 if(i===1&&h.style===3){apply('s4');h.refused++;}
 if(i===2)apply('s-6');
 feed(house()[6],agreements[i][1],true);log('新约定 · '+agreements[i][0],agreements[i][2]);
 g.last='家里答应了 · '+agreements[i][0]+'。'+g.sub[g.problem]+'的错因还可以改。';
 closeDay();
}
function collectMessages(){
 const h=g.home,t=g.tests.at(-1).total;
 const family=h.changed?[
 '「那把空椅子给你留着。你说，我听。」','「我本来又想问排名。想了想，先听听你喜欢哪一门课吧。」',
 '「家里这些年也有过难处。等你回来，我们把各自没说过的事情讲一讲。」','「这回你的行李你自己装。我只放了一把伞。」','「你以前留的小纸条都在冰箱上。我又贴了一张，回家时看。」'
 ][h.style]:
 h.trust>=55?'「最近听你说了不少。我们先看看你想学什么，再算去一趟要花多少钱。」':
 h.worry>=56?'「我还是有点担心。我们能把第一学期的开销再算一次吗？」':
 '「那张小学的卷子我没扔，给你放进了行李的侧袋。」';
 const p=[0,1,2,3,9].sort((a,b)=>{
  const score=x=>g.bonds[x].together*8+g.bonds[x].reply*2+g.friend[x]-4*(g.bonds[x].miss-g.bonds[x].repaired);
  return score(b)-score(a);
 })[0];
 const x=g.bonds[p],friend=x.miss>x.repaired?'「那次我还是等到了天黑。下回要是来不了，记得先说。」':
 x.repaired?'「想过不理你。幸好那次你来找我说清楚了。」':
 x.together?[ '「以后有空，坐到终点给我发张照片吧。」','「换了学校，我也想跟你开一次深夜电台。」','「这次我把没写完的那页也寄给你了。」','「你的名字还在下一场球赛的名单上。」','','','','','','「等我排班那天，你当第一位乘客。」'][p]:
 '「我们还会有时间一起走回去吗？」';
 const group=g.room.relay?'你们把接力的习惯留给了下一届。有谁临时来不了，群里总有人答一声「我在」。':
 g.room.mutual>=44?'班群里多出一本共享笔记。署名那一栏，大家商量好写「高三六班」。':'毕业以后，六班的群名一直没改。偶尔有人在里面发一张晚霞。';
 return {family,friend,p,group,goal:t>=g.goal?'达到了自己的目标':'离自己的目标还差'+(g.goal-t)+'分'};
}
function familyRecord(){
 return {家庭:[house()[0],atmos()[0],account()[0]],家庭变化:g.home,同伴经历:g.bonds,班级:g.room,相约:g.cases,来信:g.notes,黑板报:g.pages,临别留言:collectMessages(),课表日:g.clocked,亲自安排日:g.activeDays,订正:g.breakthroughs};
}
