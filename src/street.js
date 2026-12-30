"use strict";
// 前四件是长期心愿。劳动收入与钱包分别记录，花掉的工钱不会再次计入愿望。
const goods=[
 ['二手随身听',76,2,'每周减4压力。阿澈有盘带子想带给你。'],
 ['想了很久的球鞋',92,21,'每周恢复3健康和4精力，休息牌再减2压力。'],
 ['旧款数码相机',128,22,'灵感牌加1观察。小满可能找你约拍。'],
 ['布面速写本',48,0,'每周加5心情，灵感牌多0.2掌握，能画毕业卡。'],
 ['豆浆和面包',4,13,'今天恢复10精力。'],
 ['复印一套卷子',8,6,'今天多换一次手牌。'],
 ['分色错题贴',12,5,'当前选中科目稳定 +2。']
];
// 一次花费买到的是下周起可以选择的共同经历。仍然需要本人赴约，先前的失约另行解释。
const sharedPlans=[
 [0,'两张公交全日票',12,'平常都在桥头下车。坐到最后一站，会见到谁？','原来你也好奇终点站。等我问问我妈哪天跑这班。'],
 [1,'一根耳机分线器',16,'跟阿澈一起听一盒左右声道不一样的磁带。','正好，广播室那台老机器只剩一个能用的插孔。'],
 [2,'两本交换日记',14,'和知遥约好，第一页谁写学习谁就输。','我想好了！明天第一节课别偷看我的本子啊。'],
 [3,'合租一晚的半场',28,'把有灯的球场留给陈放和他的队友。','发球我来。能不能再带两个人？你应该没见过他们。'],
 [9,'去邻县的两张车票',36,'跟小齐去看看他报的那所学校。','我带地图。到时候给你指指我想念的那个系。']
];
function sharedStatus(i){
 const s=g.run,[p,,cost]=sharedPlans[i];
 const bought=s.shared.find(t=>t.i===i);
 if(bought)return g.cases.some(x=>x.id===bought.id)?'已回应':'已约好';
 if(g.week>=14)return '学期将尽';
 if(!onStreet())return '稍后再约';
 if(s.shared.some(t=>t.week===g.week))return '下周再约';
 if(g.friend[p]<2&&!g.bonds[p].together)return '先聊一聊';
 return cost>g.c?'差 '+(cost-g.c)+' 元':'';
}
function sharePlan(i){
 if(!sharedPlans[i]||sharedStatus(i))return false;
 const [p,title,cost,,reply]=sharedPlans[i],node=dispatches.find(x=>x.gate==='invite'+i);
 if(!pay(-cost,'约'+names[p]+' · '+title))return false;
 g.run.shared.push({i,week:g.week,id:node.id,title});
 feed(p,reply,true);g.unread=names[p];g.last=names[p]+'说「'+reply+'」 下周选路时留意「'+node.title+'」。';
 return true;
}
const jobs=[
 ['旧书店理书',18,12,27,'观察','给成捆的旧书重新上架。'],
 ['文印店装订',26,22,28,'自律','核对页码和份数，装订再交件。'],
 ['面馆收银',22,16,29,'表达','收单、对账、招呼晚来的客人。']
];
const lessons=[
 ['校内免费答疑',0,30,'补0.7掌握，答对再加1点。'],
 ['专题小班',32,31,'补1.5掌握和2稳定，答对再加1.5掌握。'],
 ['单独讲评错卷',54,31,'补1.7掌握和4稳定，答对再加2掌握，优先清掉这一科的模考错因。']
];
const shifts=[
 [
 ['五分钟就打烊了，有个初一的小孩翻遍了书架，说想找一本没有答案的练习册。','帮他找全套练习册','多做一笔生意','你在书架下层翻到了一摞新书。','问一问他要拿来做什么','观察 +3，心情 +5','他想自己写解法，送给即将入学的妹妹。','a0+3 m5'],
 ['一本旧字典里夹着两封没寄出的信。老板说，可能是毕业那年的学生留下的。','先把今天的上架单理完','加做一捆','书上贴好了标签，信收进失物盒。','把书的来路登记给门卫','六班互助、发言各 +5','周一有人打来电话。那两封信找到了收信的人。','group'],
 ['旧书摊只剩一个纸箱，图书角还缺一批课外书。','把几本稀有旧书逐一标价','多理一个箱子','有个读者发现了一套绝版连环画。','替班里选一箱书','稳定 +3，表达 +2','你们第一次凑齐了阅读课提到的全部书目。','r6 a2+2']
 ],
 [
 ['交稿前发现双面卷第七页印反了。你和店员重新排好，刚好还有十分钟。','再接一叠讲义','加做一单','交卷铃响前最后一份也装订好了。','留一份错页给自己验算','稳定 +4','你找到了自己平常会漏掉的那一句。','r8'],
 ['隔壁班来印毕业通讯录，有两位同学想把住址栏留空。你先按要求删掉了。','接着装订封皮','多做一道工序','订书钉压得很齐，最后一册刚好赶上。','帮大家核对是否还有遗漏','发言分量和互助 +5','班长在群里发了一张不含地址的新模板。','group'],
 ['有人给教师节纪念卡选错了纸。返工完成后，还剩几张没有字的彩纸。','裁成书签给柜台','多做一小批','老板说开学时想再订一批。','把边角料折成小纸船','心情 +7，创造 +3','书包底下，纸船载着一小块夕阳。','m7 a5+3']
 ],
 [
 ['放学铃响，六个同学一起进来点了六碗不同的面。你写下了每个人的忌口。','把堂食和打包单分开排','多接两个单','最后一个人也在车来前吃完了。','帮赶车的同学问能否先打包','互助和发言分量 +5','他们在车站回了一张照片，面汤一点也没洒。','group'],
 ['一位熟客问能不能再来一碗小时候的口味。老板把两张旧菜单摆在柜台上。','核清两张菜单的差价','帮老板理账','旧菜单后面原来是十几年的进货本。','听他讲旧校门的故事','压力 −7，表达 +2','校门换过三次，卖面的门还在原来的地方。','s-7 a2+2'],
 ['收摊的时候下雨了。最后一份外卖在门边，骑手还有好几分钟才到。','顺手理好明早的订单','加做一页清单','早市的纸条已经贴好。','坐下吃一碗刚出的面','精力 +14，心情 +5','一碗热面见底，雨也停了。','e14 m5']
 ]
];
// 三段初来乍到的经历按开局轮换。熟悉店里以后改为按今天的状态取舍。
function shiftTask(id){
 const s=g.run,n=s.job[id],sequence=shifts[id];
 if(n<sequence.length)return sequence[(n+Math.floor(g.origin/(id+1)))%sequence.length];
 const [extra,rest]=[['再理一箱教辅','在窗边读几页闲书'],['多装订几本讲义','用边角纸理一张复习卡'],['再接一桌外卖','和后厨一起吃顿饭']][id];
 const intro='第'+(n+1)+'次来帮忙，已经能自己收尾了。'+(g.s>=65?'你看了三遍钟，好像比平时慢。':g.e<45?'书包放下那一刻，才觉得肩膀有点酸。':'还剩一刻钟，店里的人问你打算怎么用。');
 return [intro,extra,'最后一单','把多挣的钱单独夹在了学生证里。',rest,['压力 −10，心情 +5','稳定 +3，观察 +2','精力 +15，健康 +3'][id],
 ['上次折过的那一页，正好有一行自己喜欢的诗。','把常漏的那一步塞到了笔袋的透明夹层。','最后一个荷包蛋留在你的碗里。'][id],['s-10 m5','r6 a0+2','e15 h3'][id]];
}
const price=i=>i<4&&rising(0)?Math.ceil(goods[i][1]*.8):goods[i][1];
const lessonCost=i=>i===0?0:lessons[i][1]-(rising(2)?10:0)-(has(25)?9:0);
const wages=i=>jobs[i][1]+Math.min(3,g.run.job[i])*3+(rising(1)?8:0)+(has(24)&&!g.run.outings.some(x=>x.week===g.week&&x.id<3)?8:0);
const onStreet=()=>['plan','place','hand','event','route','week','fork','night','afterCross'].includes(g.stage);
function recordCash(n,why){
 g.run.transactions.unshift([g.d,why,n,g.c]);log('零钱 · '+why,(n>0?'+':'')+n+' 元，余 '+g.c+' 元');
}
function pay(n,why){
 if(g.c+n<0)return false;
 const old=g.c;g.c=Math.min(999,g.c+n);const actual=g.c-old;
 if(n<0)g.run.fromWork=Math.min(g.run.fromWork,g.c);
 recordCash(actual,why);return true;
}
function buyGood(i){
 const s=g.run,x=goods[i];
 if(!x||!onStreet()||price(i)>g.c)return false;
 if(i>=4){
  if(!buyItem(i-4))return false;
  s.fromWork=Math.min(s.fromWork,g.c);return true;
 }
 if(hasThing(i))return false;
 const before=s.fromWork,worked=before>=price(i);
 if(s.way===2&&i===s.wish&&!worked)return false;
 if(!pay(-price(i),x[0]))return false;
 s.bought.push(i);
 if(i===s.wish){s.paidByWork=worked;if(worked)s.fromWork=before-price(i);}
 apply({m:i===s.wish?15:7,s:-5});
 if(rising(7))groupChange(0,8);
 if(i===s.wish&&s.way===2&&worked)spare(1);
 g.last='你把'+x[0]+'放进了书包。'+x[3];log(i===s.wish?'愿望实现':'收入书包',g.last);
 return true;
}
function streetCount(){return g.run.outings.filter(x=>x.week===g.week).length;}
function outName(i){return i<3?jobs[i][0]:lessons[i-3][0];}
const bookingTime=()=>g.stage==='plan'||g.stage==='event'&&bookend();
function canGo(id){
 if(g.run.booking&&g.stage!=='place')return '本周有预约';
 if(!bookingTime()&&g.stage!=='place'||g.week>14)return '周初或选地点时安排';
 if(streetCount()+Number(!!g.run.booking)>=2)return '这周已排满';
 if(id<3&&g.e<jobs[id][2])return '精力不足，先休息';
 if(id>=3&&g.c<lessonCost(id-3))return '零钱不足，可以去免费答疑';
 return '';
}
function reserveOuting(id,topic){
 if(canGo(id)||!Number.isInteger(topic)||topic<0||topic>5)return false;
 const s=g.run;
 const later=s.booking;
 const day=bookingTime()?g.d+Math.max(0,...g.plan.days):g.d;
 s.booking={id,topic,day};
 if(g.stage==='place'){openOuting(id,false);s.booking=later;}
 return true;
}
function openOuting(id,scheduled){
 const s=g.run,topic=s.booking.topic;
 s.booking=null;
 const cost=id<3?0:lessonCost(id-3);
 if(g.c<cost||id<3&&g.e<jobs[id][2]){
  g.last=outName(id)+'没去成，零钱或精力不够。你可以重新选。';log('临时改期',g.last);g.t=daySlots(ixDay());branches();return;
 }
 let q=null;
 if(id>2){
  const bag=quickBank.map((a,i)=>i).filter(i=>quickBank[i][0]===g.sub[topic]);
  const fresh=bag.filter(i=>!s.courseIds.includes(i)&&!g.questions.some(x=>x.id===i));
  const index=pick(fresh.length?fresh:bag.filter(i=>i!==s.courseIds.at(-1)));
  q={index,order:shuffle([0,1,2])};s.courseIds.push(index);
 }
 s.session={id,topic,cost,q,scheduled,done:false,base:id<3?wages(id):0,task:id<3?shiftTask(id):null};
 g.stage='outing';
}
// 加单需要预付整班的精力。普通班收尾的吃饭、休息在下班时生效，之后才按课表睡觉。
function shiftPreview(o,i){
 const extra=i===0,group=!extra&&o.task[7]==='group',side=extra||group?{}:parseFx(o.task[7]);
 const cost=jobs[o.id][2]+(extra?6:0),strain=extra?4:0,earn=o.base+(extra?6:0);
 const energy=round(clamp(g.e-cost+(side.e||0))),stress=round(clamp(clamp(g.s+strain)+(side.s||0)));
 const night=nightFx(g.plan.bed,0,stress);
 return {cost,strain,earn,group,side,blocked:g.e<cost,income:Math.min(999-g.c,earn),energy,stress,
  rested:round(clamp(energy+night.e)),pressure:round(clamp(stress+night.s))};
}
function chooseOuting(i){
 const s=g.run,o=s.session;
 if(g.stage!=='outing'||!o||o.done)return;
 const {id,topic,task}=o;
 if(id<3){
  if(![0,1].includes(i))return;
  const plan=shiftPreview(o,i);
  if(plan.blocked)return;
  const old=g.c;pay(plan.earn,jobs[id][0]);s.fromWork+=g.c-old;s.profits+=g.c-old;
  s.job[id]++;
  const changes=apply({e:-plan.cost,s:plan.strain,['a'+[0,4,2][id]]:2});
  let more;
  if(plan.group){
   const {voice,mutual}=g.room;groupChange(5,5);
   more='发言 +'+(g.room.voice-voice)+'，互助 +'+(g.room.mutual-mutual);
  }else more=apply(plan.side,topic);
  o.result=task[i?6:3];o.effect=['实收 '+(g.c-old)+' 元',changes,more,'第 '+s.job[id]+' 班'].filter(Boolean).join(' · ');
  if(g.home.account===0)familyChange(2,-2,'工资进了自己的零钱包。');
 }else{
  if(![0,1,2].includes(i))return;
  const level=id-3,success=i===0;
  const amount=[.7,1.5,1.7][level]+(success?[1,1.5,2][level]:0)+(rising(2)&&!level?1:0)+(has(25)&&!level?.8:0);
  if(o.cost)pay(-o.cost,outName(id));
  const effect=apply({e:-10,s:success?-2:3,k:round(amount*(g.k[topic]>=80?.4:g.k[topic]>=65?.75:1)),r:[1,2,4][level]},topic);
  if(success&&level===2&&g.hurdles[topic]>=0){
   g.breakthroughs.push([g.d,topic,g.hurdles[topic]]);g.hurdles[topic]=-1;
  }else if(!success&&g.hurdles[topic]<0)g.hurdles[topic]=0;
  if(s.temper===2||!success)g.extra.review=true;
  s.classes++;o.result=(success?'讲明白了。':'这一步再看一遍。')+quickBank[o.q.index][5]+(!success?' 下次出牌会尽量带入复盘牌。':'');
  o.effect=g.sub[topic]+' · '+effect;
 }
 // 兼职或补课的经历可以带进下一次实际出牌。
 const idNext=id>=3?g.deck.find(x=>cards[x].sub===g.sub[topic]):g.deck.find(x=>typeOf(x)===[1,5,2][id]);
 if(idNext!=null){g.method.nextCard=idNext;o.effect+=' · 下次带上「'+cards[idNext].name+'」';}
 o.done=true;o.answer=i;
 const result={week:g.week,d:g.d,id,title:outName(id),topic:g.sub[topic],answer:i,effect:o.effect};
 s.outings.push(result);log(result.title,o.result+' '+o.effect);g.last=o.effect;
 g.activeDays.push(g.d);g.t=0;
}
function finishOuting(){
 if(g.stage!=='outing'||!g.run.session?.done)return;
 g.sel=g.run.session.topic;g.run.session=null;g.stage='night';sleep(g.plan.bed);
}
