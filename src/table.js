"use strict";
// 校历只负责约哪天碰面。挑哪封来信、何时停下来、要不要排课，由玩家与之前的行动决定。
const challenges=['理清顺序','两头跑','赶末班车','说一会儿话'];
const lineScene=()=>dispatches.find(q=>q.gate==='build'+g.method.id);
const afterClues=['上次错过末班车','只顾上同学，家事留了一半','和知遥理清过步骤'];
function followTable(n){
 const x=g.method.results.findLast(r=>n===0?r.bust:n===1?r.partial:r.kind===0&&r.win&&nodeByKey(r.key).p===2);
 return x&&g.week>x.week&&g.week<=x.week+3;
}
function forecast(){
 weekCopy();
 const m=g.method,s=g.run;
 m.manual=false;m.alt=false;m.promise=false;m.direct=false;
 const rank=o=>{
  if(s.shared.some(y=>y.id===o.id&&y.week+1===g.week))return 8;
  if(dispatches[o.id].gate.startsWith('after'))return 7;
  if(dispatches[o.id].gate==='build'+m.id)return 6;
  if(g.week===1&&o.kind===(g.origin%3===0?'home':'self'))return 6;
  if(o.kind==='next')return 5;
  if(o.kind==='new'||o.kind==='shared')return 4;
  if(o.kind==='home'&&g.home.worry>=50)return 3;
  return 1;
 };
 s.options.sort((a,b)=>rank(b)-rank(a));
 m.collision=g.week-m.clash>=3&&s.options.length>=2&&rank(s.options[1])>=4;
}
function launchWeek(){
 const m=g.method;g.stage='route';
 if(m.alt)return;
 if(m.collision){m.clash=g.week;g.run.options.length=2;return;}
 fixWeek(0);
}
function sceneKind(q){
 const s=g.run,m=g.method,last=g.cases.at(-1)?.sceneKind;
 const off=s.way===1&&g.week>1&&(g.week+g.origin)%2===0;
 if(off||g.week>1&&last!==3&&(q.gate==='miss'||g.week%5===0&&q.gate!=='then'||m.results.slice(-3).filter(r=>r.week>g.week-4).length===3))return 3;
 let k=(q.p===2||q.p===1)?0:q.p===3||q.p===9?2:1;
 if(/^house|^style/.test(q.gate)||g.home.worry>=62)k=1;
 if(g.week===1)return [0,1,2,0][m.id];
 // 纯对话与中途离开不占一次出牌，轻故事也不会隔周反复遇到相同的挑战。
 const recent=m.results.slice(-3).map(r=>r.kind),prior=recent.at(-1);
 if(k===prior||recent.filter(x=>x===k).length>=2){
  const others=[0,1,2].filter(x=>x!==prior);
  const rare=others.find(x=>!recent.includes(x));
  k=rare??others[(q.id+g.week+g.origin)%2];
 }
 return k;
}
function sprintWeek(){return g.week>=6&&(nextExam()-g.d<=9||g.home.worry>60||g.week>=11);}
// 两种回应有不同的过程。每段开头的数字是牌型，后面是做这一步时玩家眼前的事。
const storySteps={
 tutor:['1翻错页 3合书试讲 2请她追问','2结伴去听 0记下卡点 1下课重算'],
 print:['1核草稿 2逐人确认 0重排名单','2问过大家 5留出空行 1对原稿'],
 proof:['1圈出错处 3上台讲 0改板书','2请她提问 3试着答 1回查原题'],
 wrongink:['1看红笔 2请他解释 0补第二步','2借来试读 4安静等 1勘误'],
 club:['1对登记簿 5画新封面 2问过本人','2分头问 1核对意愿 0排印'],
 reread:['5倒过来画 1比答案 2一起去问','1翻草稿 0圈出卡点 2递本子'],
 patient:['1找分歧 0重算 2两人联署','0写明页码 2联络编辑 1对来信'],
 mock:['2换本子 1对批注 0重读条件','4先歇一下 2说好换回 0各做一题'],
 s2:['0闭眼听 1对原稿 2递漏字表','2借音箱 3试播 1后排再听'],
 s3:['2约好时间 0听解法 3当场试','1看课表 2问她意见 4留个晚上'],
 s4:['1看旧名单 2轮流挑人 0重排顺序','2喊大家 5挑角度 0等快门'],
 job1:['1对过页码 0装回原件 2当面归还','2分两摞 0清点 1对总数'],
 job2:['1翻进货单 0算单价 5画价目表','2逐个去问 1核一遍 0记份数'],
 buy2:['2听要求 5找机位 0等光线','2一起出发 4等末班车 5拍空车厢'],
 buy3:['2问过大家 5起稿 0描线','1翻到封底 4留白 2把本子递过'],
 sound:['1回放 0卡秒剪开 5重接片头','4静十二秒 2找人试听 0留底噪'],
 oral:['2问本人 1核母带 0只留一份','2商量用法 0写下约定 1逐条回读'],
 match:['2招呼替补 0看空位 3传球','2喊齐队员 5找角度 4等快门'],
 margin:['0沿图走 2问司机 5补站名','5画空格 2请大家填 1看回音'],
 nightbus:['2问交班点 0记换班时间 5画路线','0看站牌 2问过司机 1再对一遍']
};
function sequenceJob(n,i,seq,gap,first,sprint){
 const job=!first&&storySteps[n.key]?.[Number(i>0)];
 const labels=job?job.split(' ').map((s,j)=>{seq[j]=Number(s[0]);return s.slice(1);}):[];
 const previous=g.method.results.findLast(r=>r.kind===0)?.seq;
 if(gap!==-1){
  const [,a,b]=hurdles[g.hurdles[gap]];
  seq[0]=a;seq[1]=b;
  labels[0]='找错因';labels[1]='再试一次';
 }
 if(!first){
  // 同一错因仍可照旧练。收尾要顾到眼前的故事，不能一直靠同一对牌循环。
  const repeats=previous&&seq.every((t,j)=>t===previous[j]);
  if(repeats||seq[2]===seq[1]){
   const end=[2,1,5,0,4,3].find(t=>!seq.includes(t)&&g.deck.some(id=>typeOf(id)===t));
   if(end!=null){seq[2]=end;labels[2]=['写清楚','再核对','问对方','试着做','缓一缓','换种办法'][end];}
  }
  if(sprint){
   const t=[1,2,0,4,5,3].find(t=>!seq.includes(t)&&g.deck.some(id=>typeOf(id)===t))??(seq[2]+1)%6;
   seq.push(t);labels[3]=['誊清','核细节','交给伙伴','自己再试','歇口气','另留一版'][t];
  }
 }
 return labels;
}
function respond(i){
 if(g.stage!=='cross')return;
 const act=meetingActions().find((x,j)=>(x[3]??j)===i);
 if(!act||act[2])return;
 if(i>=3||g.run.kind===3||g.method.direct){resolveStory(i);return;}
 const n=invitation(),m=g.method,kind=g.run.kind,main=lines5[m.id],first=g.week===1;
 const reply=n.acts[i?1:0],a=first?main[4]:natures[g.run.temper][2];
 const b=first?main[5]:[1,5,0,4,3,2][a];
 const topic=({0:5,1:2,2:1,3:4,9:3})[n.p];
 const last=first?[0,2,0,2][m.id]:i===1?0:topic;
 const seq=first?[a,b,last]:[a,i===1?b:topic,last===topic&&i!==1?main[4]:last];
 if(seq[1]===seq[0])seq[1]=b;
 if(seq[2]===seq[1])seq[2]=(seq[2]+1)%6;
 const gap=g.hurdles.findIndex(x=>x>=0);
 const labels=kind===0?sequenceJob(n,i,seq,gap,first,sprintWeek()):[];
 // 有压力时会有一方需要多照顾一格，朋友有失约时也需要花时间修复。
 const heavy=!first&&g.week>=3;
 const goals=[3+Number(heavy&&(g.bonds[n.p].miss>g.bonds[n.p].repaired||i!==0||sprintWeek())),3+Number(heavy&&(g.home.worry>=45||i===0||sprintWeek()))];
 g.table={goals,kind,choice:i,seq,labels,step:0,side:0,scores:[0,0],risk:0,bust:false,points:0,cost:Math.max(0,-(parseFx(reply[1]).c||0)),assist:'',note:'',limit:first?6:g.weather==='阵雨'?4:sprintWeek()?5:6};
 g.sel=gap;if(g.sel===-1)g.sel=minIx(g.k);
 g.stage='table';g.hand=shuffle(g.deck);g.spent=[];g.studied=[];g.t=4;g.refresh=1+Number(has(14))+Number(rising(5));g.todayCombo='';
 beginTurn();
 if(g.extra.ap){g.t++;g.extra.ap--;}
 if(g.extra.draw){g.refresh++;g.extra.draw--;}
 if(g.home.accord===1&&g.method.bonusWeek!==g.week){g.t++;g.method.bonusWeek=g.week;}
 const need=kind===0?seq:kind===1?[a,b,2]:[4,3,0];
 const used=guaranteed().slice(),core=[];
 for(const t of need){
  const id=used.find(x=>typeOf(x)===t);
  if(id!=null){used.splice(used.indexOf(id),1);continue;}
  const extra=g.deck.find(x=>typeOf(x)===t&&!guaranteed().includes(x)&&!core.includes(x));
  if(extra!=null)core.push(extra);
 }
 shapeHand(core);
 g.last=reply[0]+' · '+challenges[kind];
}
function impact(id,plan){
 const o=g.table,t=typeOf(id),m=plan.method;
 // 牌面预览只算区间，真正落牌时才碰随机数。
 const hit=m.wild||t===o.seq[o.kind===0?o.step:o.side];
 const partner=id===friendBase+invitation().p;
 if(o.kind===0)return {add:Math.min(o.seq.length-o.step,Number(hit||partner)+m.force)};
 if(o.kind===1)return {add:1+Number(hit||partner||t===2)+m.force};
 // 普通休息只省赶路时间，保留同伴带来的助力。冲刺最多前进三格。
 if(t===4){
  const back=-Math.min(1,o.risk);
  return {add:Number(m.ally)+m.force,lo:back,hi:back};
 }
 const delta=m.rush?(g.method.path===1?1:3):t===3?2:1;
 return {add:1+Number(t===3||partner||m.wild||m.echo||m.ally)+m.force,lo:delta,hi:delta+1};
}
function putOnTable(id,plan){
 const o=g.table,k=o.kind,v=impact(id,plan);
 if(k===0)o.step+=v.add;
 if(k===1)o.scores[o.side]=Math.min(o.goals[o.side],o.scores[o.side]+v.add);
 if(k===2){
  o.points+=v.add;
  const use=v.lo===v.hi?v.lo:(rand()<.5?v.lo:v.hi);
  o.risk=Math.max(0,o.risk+use);o.bust=o.risk>o.limit;
  o.note=use===0?'还来得及，先稳下来。':use===v.hi&&v.lo!==v.hi?'红灯多等了一分钟。':use<0?'停下看了眼地图，省了一分钟。':'一路都很顺。';
 }
}
function progressNow(){
 const o=g.table;
 return o.kind===0?o.step:o.kind===1?sum(o.scores):o.bust?0:o.points;
}
function completeNow(){
 return progressNow()>=[g.table.seq.length,sum(g.table.goals),4][g.table.kind];
}
const helpHome=['热汤 · 精力+20，补一张休息','换班接送 · 多一个时段','外婆来电 · 压力−12，下张万能','旧讲义 · 免费复盘一张','窗边自习 · 多一个时段','车票背面 · 免费万能灵感'];
function assistOpen(home){
 if(!g.table||g.table.assist||g.table.bust)return false;
 const p=assistFriend();
 return home?g.home.trust>=45||g.home.help>0||g.home.changed:p!==4&&g.spare>0&&(g.friend[p]>=4||g.bonds[p].together);
}
function assist(home){
 if(g.stage!=='table'||!assistOpen(home))return;
 const h=g.home,p=assistFriend(),f=g.flow;
 if(home){
  g.table.assist=helpHome[h.house];
  if(h.house===0){apply('e20');insertCard(4,true);}
  if(h.house===1||h.house===4)g.t++;
  if(h.house===2){apply('s-12');f.nextWild=true;}
  if(h.house===3)insertCard(1,true);
  if(h.house===5){insertCard(5,true);f.any=5;}
 }else{
  spare(-1);
  g.table.assist=names[p]+' · '+cards[friendBase+p].name;
  insertCard(friendBase+p,true);f.any=friendBase+p;
 }
 g.last='搭把手 · '+g.table.assist;
}
function settleTable(){
 if(g.stage!=='table')return;
 const o=g.table,m=g.method,p=invitation().p,linked=g.flow.done,win=completeNow(),extra=o.kind===2&&!o.bust&&o.points>=6;
 const points=progressNow(),favors=o.kind===1&&o.scores[1]===o.goals[1];
 const r={week:g.week,day:g.d,partial:o.kind===1&&o.scores[0]===o.goals[0]&&!favors,key:invitation().key,kind:o.kind,points,win,linked,extra,bust:o.bust,help:o.assist,cards:g.spent.slice()};
 if(o.kind===0)r.seq=o.seq.slice();
 if(g.flow.variation)r.move=g.flow.variation;
 if(g.flow.redeemed!=null)r.redeemed=g.sub[g.flow.redeemed];
 const topic=g.flow.mark??g.priorSubject??g.sel;
 const intro=win&&linked&&!m.results.some(x=>x.win&&x.linked)&&g.week<14;
 m.results.push(r);g.table=null;g.stage='cross';resolveStory(o.choice);
 const result=g.cases.at(-1),suffix=[];
 if(r.move)suffix.push(r.move+'。');
 if(r.redeemed)suffix.push('用上了上次留给'+r.redeemed+'的回放。');
 if(g.flow.bookmark!=null)suffix.push('这次没有用上次留给'+g.sub[g.flow.bookmark]+'的回放。');
 if(g.flow.team&&!linked)suffix.push('同伴牌没有打出，这次没算接棒。');
 if(win){
  const gain=apply({k:extra?2:1.2,r:extra?4:2,['p'+p]:extra?3:1},topic);
  suffix.push((extra?'赶上车，还多做了一段！':'做成了。')+g.sub[topic]+' '+gain+'。');
 }else if(o.bust){
  apply('s5');suffix.push('错过了车，压力 +5。原先答应的事做了，没来得及多做那一段。');
 }else if(o.kind===1&&o.scores[0]===o.goals[0]){
  apply({['p'+p]:2});suffix.push('先把'+names[p]+'的事做完了，信任 +2。');
 }else if(points&&!favors){apply({r:1},g.sel);suffix.push('先做到这里，'+g.sub[g.sel]+'稳定 +1。');}
 if(favors){familyFavor();suffix.push('家里那件事也办好了。'+house()[5]+'。');}
 if(win&&linked){
  m.until=Math.min(100,g.d+7);m.recall[topic]=result.title;r.topic=topic;
  suffix.push('接下来的课表日能用上「'+lines5[m.id][0]+'」，'+g.sub[topic]+'考试还能想起今天。');
 }
 if(intro)suffix.push('留意「'+lineScene().title+'」。');
 if(o.bust&&g.week<14&&!seenNode(nodeByKey('emptybus').id))suffix.push('小满在问，是哪一班车？');
 if(r.partial&&g.week<14&&!seenNode(nodeByKey('leftcold').id))suffix.push('小齐看了一眼你手机上的未接来电。');
 if(suffix.length)result.lines.push(suffix.join(' '));
 log(challenges[o.kind],suffix.join(' ')||'提前收工。');
}
function prioritize(k){
 if(g.stage!=='exam'||!Number.isInteger(k)||k<0||k>5)return;
 const x=g.exam.picks,row=Math.floor(k/2);
 x[row]=x[row]===k?-1:k;
}
// 与既有「偏重」分开。既没练过专题也没有回忆时，按原规则冲刺。
function chooseExamPlay(k){
 if(g.stage!=='exam'||g.exam.i!==0||!Number.isInteger(k)||k<0||k>5)return false;
 if(focusBudget()<2||g.exam.picks[Math.floor(k/2)]!==k||examCards(k)[3][5])return false;
 const push=g.exam.push??=counts(6);
 push[k]=1-push[k];
 return true;
}
function examTactic(k){
 const chosen=g.exam.picks[Math.floor(k/2)],n=focusBudget();
 if(chosen===-1)return n>=2?1:0;
 if(k!==chosen)return n>=3?1:0;
 return n<2?1:examCards(k)[3][5]||g.exam.push?.[k]?2:3;
}
function handIn(){
 if(g.stage!=='exam'||g.exam.i!==0)return;
 const tactics=examOrder.map((_,i)=>examTactic(i));
 for(const z of tactics)sit(z);
}
