"use strict";
// 三次抽取互相独立。没有把家里的职业、收入与对孩子说话的方式绑定。
const households=[
 ['巷口的面馆','天还没亮，妈妈就起锅烧水了。家里把最多的话，留在了早饭那十分钟。','写在点菜单背面的字','晚市临时缺个人。能回来帮我核一下外卖单吗？','门口放了碗面，筷子在碗下。','帮家里后能留一份加餐，精力 +10',5],
 ['轮班的两把钥匙','爸妈的班常常错开。两串钥匙很少同时挂在玄关，冰箱上贴着下周的轮班表。','冰箱上的倒班表','我俩换班赶到一起了。你能来一趟，帮我们取落下的钥匙吗？','下个白班我来接。今天别在门口等。','帮家里后换班接送，留出一次五分钟',6],
 ['外婆家的小院','父母在外地工作，你和外婆住在一起。每天晚上八点，一家人在视频里开饭。','饭桌上的视频电话','外婆说手机没声音，今晚的视频你能早点回来帮她调吗？','外婆给你留了个橘子。等考完，一起去接你。','帮家里时多减8压力',5],
 ['老院子里的书房','楼上楼下都认识你。家里那张大书桌，从小学起就有你的一半。','写满字的旧台历','老房子周末换窗户。书桌上的旧卷子你能先回来分一分吗？','给你分了一层新书架。放不放试卷，你自己定。','帮家里后拿到一套旧讲义，下次亲自安排多换一次牌',6],
 ['离校八分钟的租屋','为了这学期，家里把几只箱子搬到学校旁边。两张折叠椅，一张当饭桌，一张放书。','窗台上的钥匙','房东要来看漏水的窗，能和我一起把箱子挪开吗？','窗户修好了。回来的路灯也亮了。','帮家里后窗边的书桌空出来，下次亲自安排多一个时段',5],
 ['出差箱和餐桌','玄关总有一只没收完的箱子。谁回来得早，谁就在餐桌上摆好三双筷子。','一条到站信息','今晚从外地回来。想趁明早出发前和你见一面，能一起吃晚饭吗？','箱子先不收了。我们聊聊你想去的地方。','帮家里后一起看城市地图，创造 +2、观察 +1',6]
];
const atmospheres=[
 ['先听你说','「先不急着对答案。你今天最想说哪件事？」',56,24,'说出困难时更容易得到信任。','留一把椅子'],
 ['分数上了饭桌','「这次年级排多少？你说个数，我心里有个底。」',39,52,'模考没到家里的预期，担心会加重。','先问错在哪儿'],
 ['报喜不报忧','「家里的事都挺好，你只管念书。」',43,38,'主动分享坏消息时，能额外减轻担心。','一起摊开来说'],
 ['事事替你想好','「明天的书我都理好了，照表做就行。」',48,45,'关心多，商量边界更费力。','把时间表还给你'],
 ['不太会说出口','「饭在锅里，吃完记得盖上盖子。」',32,27,'家人更容易通过一起做事建立信任。','开始留小纸条']
];
const budgets=[
 ['这学期得仔细算',22,8,'印卷和加餐要攒钱。一起做家事，额外给你6元。'],
 ['按周领零花钱',32,12,'周初到账，过了这周可以接着用。'],
 ['共用一本账',27,10,'一周结余达到10元，下周额外给5元。'],
 ['手头比较宽裕',48,17,'买资料有余地，时间仍然要自己分。']
];
const plans=[
 ['轮着温习','每天照固定顺序回看两科，兼顾稳定。'],
 ['集中攻一门','主攻每天练，其他科目轮换。没排到的科目要留心。'],
 ['给自己缓一缓','少做一组练习，把时间还给睡眠和散步。']
];
const agreements=[
 ['只谈一道错题','那就从你愿意讲的那一题开始。','家里不追排名。每周第一张复盘牌额外加2稳定。'],
 ['自己定作息','不查你的台灯了。你也答应我，困了就停。','每周首次亲自安排多1时段。熬夜会损失4信任。'],
 ['每周一次家常饭','不夹卷子来。我们就聊聊今天的菜。','给家人留五分钟时额外恢复8心情，一起做事再加3信任。']
];
const pals=[
 [0,'小满','想录到桥头最后一班车，不喜欢别人替她决定。','她把沿河的空座留给你。','同行能省一次五分钟'],
 [2,'许知遥','会组织同学一起讲题，也会把考砸的卷子压在最底下。','她圈出你老是看漏的条件。','下次亲自练习时抽到一张复盘牌'],
 [3,'陈放','想让替补也真正上一次场，不想总被劝着回去刷题。','他拉你到操场走了一圈。','减10压力、加4健康'],
 [1,'阿澈','习惯戴着耳机处理所有事，最怕把朋友的秘密播出去。','他把整理的音频打了标记。','下次亲自安排多换一次牌'],
 [9,'小齐','准备走高职单招。希望你能先问问他想读什么。','他重算了你每天的换乘路线。','下次亲自安排多出一个时段']
];
const familyReplies=[
 '','信封上写的是你的名字。等你愿意了，自己寄出去。','饭桌上换了个话题。大家听你说了最近那场球。','讲完那道错题，饭已经凉了。有人去给你热了一遍。',
 '我们把同一本讲义的两个版本比了比，先借来看完再买。','挂掉电话才发现，全家都在模仿老家的口音。',
 '群里的转发停了。先把要求弄明白，再决定走哪条路。','这次只拿走了两张，剩下的留给想要的人。',
 '你的那张放假计划，被贴在了另外两张旁边。','你选了那条有树荫的路。回来时，碗里还冒着热气。',
 '学费和来回车票分别写了一行。旁边还有一栏你最想学的课。','家里说，没熟人也能试试。先一起看看那趟火车吧。',
 '联系册上写着「经常走神」。你第一次说起那天窗外的白鹭。','送考那张纸终于写完了。等在哪里，由你定。'
];
function familyDraw(seed){
 let z=seed>>>0;
 const next=n=>{z=(Math.imul(z,1664525)+1013904223)>>>0;return Math.floor(z/4294967296*n);};
 return [next(6),next(5),next(4)];
}
function homeInit(draw){
 const [house,style,account]=draw;
 const [, ,trust,worry]=atmospheres[style],budget=budgets[account];
 g.home={house,style,account,trust,worry,accord:-1,agreed:[],talks:0,help:0,changed:false,advance:0,refused:0,expect:500,notes:[]};
 g.c=budget[1]+(g.dorm?6:0);
 g.bonds=Object.fromEntries(pals.map(([p])=>[p,{together:0,miss:0,reply:0,rescue:0,repaired:0,credit:0}]));
 g.room={voice:30,mutual:28,history:[],relay:0,group:0};
 g.pages=[];g.issue=null;g.unread='';g.notes=[];g.spare=1;g.extra={review:false,draw:0,ap:0};g.tabDays=[];g.activeDays=[];g.clocked=[];
 g.daysOff=[];g.cases=[];g.breakthroughs=[];g.hurdles=counts(6,-1);g.focusLog=[];g.schoolDaily=[];
 g.plan={style:0,main:0,bed:1,days:[0,2,5]};g.planChosen=false;
 g.usedTalk=false;g.usedReview=false;g.foundTime=false;g.planTouched=false;g.lastRoute=0;
 g.home.expect=householdGoal();
 log('开学的家书',[households[house][0],atmospheres[style][0],budget[0]].join(' · '));
}
const house=()=>households[g.home.house],atmos=()=>atmospheres[g.home.style],account=()=>budgets[g.home.account];
const palInfo=p=>pals.find(x=>x[0]===p);
function householdGoal(){
 const h=g.home,target=[510,575,540,560,500][h.style];
 return target;
}
function familyChange(trust,worry,reason){
 const h=g.home;
 h.trust=clamp(h.trust+trust);h.worry=clamp(h.worry+worry);
 h.notes.unshift([g.d,reason,h.trust,h.worry]);
 if(!h.changed&&h.trust>=60&&h.talks+h.help>=2){
  h.changed=true;h.worry=clamp(h.worry-12);feed(5,'我们也试着改一件事。以后，'+atmos()[5]+'。',true);
  h.notes.unshift([g.d,'我们也试着改一件事。'+atmos()[5]+'。',h.trust,h.worry]);
  log('家里有了变化',atmos()[5]+'。以后见朋友晚回家，家里会少担心一些。');
 }
}
function feed(p,msg,privateMsg=false){
 const row=[g.d,p,msg,privateMsg];g.notes.unshift(row);log((privateMsg?'私信 · ':'六班 · ')+names[p],msg);
}
function spare(n){g.spare=clamp(g.spare+n,3);}
function groupChange(voice,mutual){g.room.voice=clamp(g.room.voice+voice);g.room.mutual=clamp(g.room.mutual+mutual);}
function friendHelp(p){
 const x=g.bonds[p];if(!x||x.credit<=0||g.friend[p]<4)return false;
 x.credit--;x.rescue++;
 if(p===0)spare(1);
 if(p===1)g.extra.draw++;
 if(p===2)g.extra.review=true;
 if(p===3)apply('s-10 h4');
 if(p===9)g.extra.ap++;
 feed(p,palInfo(p)[3]+' '+palInfo(p)[4]+'。',true);
 return true;
}
function saveTogether(p){
 const x=g.bonds[p];
 x.together++;x.credit=Math.min(2,x.credit+1);apply({['p'+p]:3,a3:1});
}
function moneyPerWeek(){return Math.max(0,(g.run.way===2?Math.floor(account()[2]/2):account()[2])-g.home.advance+(g.dorm?2:0)+(has(2)?12:0)+(g.home.account===2&&g.c>=10?5:0));}
function familyFavor(){
 const h=g.home;h.help++;
 familyChange((h.style===4?11:7)+(h.accord===2?3:0),-9,'这次我们一起做完了。');
 if(h.account===0)apply('c6');
 if(h.house===0)apply('e10');
 if(h.house===1)spare(1);
 if(h.house===2)apply('s-8');
 if(h.house===3)g.extra.draw++;
 if(h.house===4)g.extra.ap++;
 if(h.house===5){apply('a5+2 a0+1');}
 apply({['p'+house()[6]]:2,m:3});
}
function invitation(){return presentNode();}
function liveTalks(){return ['event','route','fork','plan','place','hand','night','cross'].includes(g.stage)&&g.week<=14;}
function offerTalk(who){
 const b=g.bonds[who];
 if(who===-1)return ['把今天的事说给家里听','信任增加，家里的担心减轻。'];
 if(who===-3)return ['跟家里谈谈目标分',g.goal===g.home.expect?'你们的目标已经一样了。':'把家里的预期往你的目标靠近，最多20分。'+(g.home.style===1&&g.home.trust<50?'这次会有争执。':'')];
 if(who===-4)return ['预支下周的8元',g.home.advance?'下周的零钱已经预支过了。':moneyPerWeek()<8?'预计下周不足8元，暂时不能预支。':'现在拿到8元，下周少领8元。'+(g.home.account===0?'家里会多一点担心。':'')];
 if(who===-2)return ['在班群帮人理资料','所有人都能用到。发言分量 +6，互助 +5。'];
 if(!b)return ['',''];
 if(b.miss>b.repaired)return ['把那天没去的原因说清','弥补一次失约。关系慢慢回来。'];
 if(b.credit>0&&g.friend[who]>=4)return ['这回，请'+names[who]+'帮我',palInfo(who)[4]+'，用掉一次人情。'];
 return ['听听'+names[who]+'在忙什么','信任 +2。先陪对方办成一件事，之后才好求助。'];
}
function talk(who){
 if(!liveTalks()||g.usedTalk||!g.spare||who===-3&&g.home.expect===g.goal||who===-4&&(g.home.advance||moneyPerWeek()<8))return;
 const title=offerTalk(who)[0];if(!title)return;
 g.usedTalk=true;spare(-1);const h=g.home;
 if(who===-1){h.talks++;familyChange(h.style===0?10:6,(h.style===2?-14:-8)-(rising(11)?8:0),'一起聊了五分钟。');apply(h.accord===2?'m8 s-4':'m3 s-4');const reply=h.changed?[
 '听你说完，好像也没那么担心了。','我把家长群静音了。你慢慢说。','今天换我先说，家里也遇到一件麻烦事。',
 '桌上的表是空的，我没替你排。','冰箱上那张便签是写给你的。'
 ][h.style]:atmos()[1];feed(house()[6],reply,true);}
 else if(who===-3){
  const tense=h.style===1&&h.trust<50;
  h.expect+=Math.sign(g.goal-h.expect)*Math.min(20,Math.abs(g.goal-h.expect));h.talks++;
  familyChange(tense?-2:3,tense?6:-5,'家里先把预期改成了'+h.expect+'分。');
  feed(house()[6],(tense?'先按你说的，咱们考完再看。':'好的。咱们先商量一个中间数。')+'这回先看'+h.expect+'分。',true);
 }else if(who===-4){
  h.advance=8;apply('c8');
  familyChange(0,h.account===0?5:1,'下周提前领了8元钱。');
  feed(house()[6],h.account===0?'钱给你转过来了。到下个星期记得算着花。':'收到了吗？下星期会少8块，别忘了。',true);
 }
 else if(who===-2){groupChange(6,5);feed(2,'有目录了，缺课的同学不用翻几百条消息。谢谢。');}
 else{
  const x=g.bonds[who];x.reply++;
  if(x.miss>x.repaired){x.repaired++;apply({['p'+who]:2});feed(who,'那天确实有点失望。谢谢你来讲清楚，下次早点说。',true);}
  else if(!friendHelp(who)){
   apply({['p'+who]:2});feed(who,friendLines[who][(x.reply-1)%3],true);
  }
 }
 log('留给别人的五分钟',title);g.last=title+' · 回信在「来信」里。';
}
const friendLines={
 0:['我妈开车经过时不能和我说话。打一下转向灯，我就知道她看见我了。','我不想把什么事都写成作文素材。','小时候你说想当司机，现在呢？'],
 1:['我每次播完都要回听一遍。以后真想学这个。','老师问我为什么总坐在最后。那里听得出喇叭是不是有回声。','你要是不想说话，就听我念完这张失物招领吧。'],
 2:['我也有没动笔的题。只是把那页留在了家里。','下次我们别互相问分数，问哪一题最舍不得丢。','今天有人问我借讲义，指名要有你写的那部分。'],
 3:['那个球我明明能进的。下回我想先传一次试试。','你知道替补席上谁的记性最好吗？','跑不动也来。看台那棵树又开花了。'],
 9:['没人问过我，为什么一直喜欢看车站的时刻表。','从我家去实训楼要换三趟车。又能画一张图了。','等你考完，我们把16路坐到头吧。']
};
