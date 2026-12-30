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
 // 模考以后，有错因时用同一科的两步来开头。越往后，收尾也要亲自完成。
 const gap=g.hurdles.findIndex(x=>x>=0);
 if(kind===0&&gap!==-1){
  const [,x,y]=hurdles[g.hurdles[gap]];
  seq[0]=x;seq[1]=y;seq[2]=topic===y?main[4]:topic;
 }
 if(kind===0&&g.week>=6&&sprintWeek())seq.push((n.id+i+g.week)%6);
 // 有压力时会有一方需要多照顾一格，朋友有失约时也需要花时间修复。
 const heavy=!first&&g.week>=3;
 const goals=[3+Number(heavy&&(g.bonds[n.p].miss>g.bonds[n.p].repaired||i!==0||sprintWeek())),3+Number(heavy&&(g.home.worry>=45||i===0||sprintWeek()))];
 g.table={goals,kind,choice:i,seq,step:0,side:0,scores:[0,0],risk:0,bust:false,points:0,cost:Math.max(0,-(parseFx(reply[1]).c||0)),assist:'',note:'',limit:first?6:g.weather==='阵雨'?4:sprintWeek()?5:6};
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
 const delta=t===4?-Math.min(1,o.risk):t===3?2:1;
 const safe=t===4||g.method.id===2&&g.method.path===1&&m.ready;
 return {add:Number(t!==4)+Number(t===3||partner||m.wild||m.echo||m.ally)+m.force,lo:safe?Math.min(0,delta):delta,hi:safe?Math.min(0,delta):delta+1};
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
 const topic=g.flow.mark??g.priorSubject??g.sel;
 const intro=win&&linked&&!m.results.some(x=>x.win&&x.linked)&&g.week<14;
 m.results.push(r);g.table=null;g.stage='cross';resolveStory(o.choice);
 const result=g.cases.at(-1),suffix=[];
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
 if(g.stage!=='exam'||k<0||k>5)return;
 const x=g.exam.picks,row=Math.floor(k/2);
 x[row]=x[row]===k?-1:k;
}
function examTactic(k){
 const chosen=g.exam.picks[Math.floor(k/2)],n=focusBudget();
 if(chosen===-1)return n>=2?1:0;
 if(k!==chosen)return n>=3?1:0;
 return n<2?1:examCards(k)[3][5]?2:3;
}
function handIn(){
 if(g.stage!=='exam'||g.exam.i!==0)return;
 const tactics=examOrder.map((_,i)=>examTactic(i));
 for(const z of tactics)sit(z);
}
