"use strict";
const natures=[
 ['慢热','每天首张专注牌多0.4掌握。现场多一张起手牌，熟人有事更容易找到你。',0],
 ['好胜','每张挑战牌多0.6掌握，同时多2压力。',3],
 ['细致','复盘牌多1稳定，补课后下个出牌日优先抽复盘牌。',1],
 ['热心','结伴牌额外减3压力。班级更愿意帮忙。',2],
 ['好奇','灵感牌加4心情，开局多一次换路机会。',5]
];
const ways=[
 ['百日生活','遇事就出牌。想加练、打工或换条路，周初自己定。'],
 ['轻故事','更多时候聊完就走，略过琐事。每周多五分钟。'],
 ['靠自己','开局带一半零钱，每周基础零花减半。心愿只能用兼职工资买，还要冲目标分。']
];
const weatherDeck=[
 ['旧物市集','心愿物品八折。',34],
 ['街坊缺人','这周每次打工多赚8元。',29],
 ['办公室开放','校内答疑多补1掌握，复盘课便宜10元。',30],
 ['联考倒计时','本周压力 +6，挑战牌多0.5掌握。',13],
 ['社团互助','本周初多五分钟，结伴牌多1稳定。',24],
 ['图书馆延时','每次亲自出牌可以多换一次牌。',1],
 ['春雨连绵','每天第一张休息牌额外恢复6精力。',25],
 ['六班义卖','购入心愿物品后，六班互助 +8。',34],
 ['教室换座','每次出门拜访同学时，个人信任多1。',0],
 ['睡个好觉','早点睡额外减5压力，回5心情。',7],
 ['试卷讲评','每个打牌日第一张复盘额外增加2稳定。',4],
 ['家常便饭','和家里聊一次，额外减8担心。',26]
];
// 每三周一次的成长选择，给本局经历保留一个位置。其余两项来自通用习惯。
const ordinaryTalents=talents.length;
const milestones=[
 ['熟练工','每周第一班多挣8元','打过两班工',()=>sum(g.run.job)>=2],
 ['带着题去','收费课少9元，免费答疑多0.8掌握','上过答疑或补习课',()=>g.run.classes>0],
 ['总有个空位','跟熟人一起拿主意时不再消耗人情','赴过放学街的约',()=>g.run.shared.some(t=>g.cases.some(x=>x.id===t.id&&x.i<3))],
 ['提前打招呼','有约在先时，提前说一声不再花五分钟','家里改变过习惯或一起做过家事',()=>g.home.changed||g.home.help>0],
 ['爱好留一格','每天首张灵感牌少花1时段','买到了自己的心愿物品',()=>hasThing(g.run.wish)],
 ['还想追下去','跟完一段后续，再获一次换路机会','亲自完成过两次后续',()=>followed().length>=2]
];
talents.push(...milestones.map(([name,text])=>[name,text]));
const followed=()=>g.cases.filter(x=>x.i<3&&x.reason.startsWith('接续'));
function talentDraft(){
 const base=shuffle(counts(ordinaryTalents).map((_,i)=>i).filter(i=>!has(i))).slice(0,3);
 const earned=milestones.map((x,i)=>[ordinaryTalents+i,x[3]()]).filter(([i,ok])=>ok&&!has(i));
 if(earned.length)base[0]=earned[(g.origin+g.week)%earned.length][0];
 return base;
}
function talentDetail(i){
 const extra=milestones[i-ordinaryTalents];
 return (extra?extra[2]+'　·　':'')+talents[i][1];
}
function initSpring({temper=0,way=0,wish=0,keeps=-1,draws=1,known={}}){
 const s=g.run={temper,way,wish,keeps,draws,known,shared:[],homeTopics:[],options:[],selected:-1,rolls:1+Number(temper===4),threads:[],shown:[],news:[],days:[],off:3,weekInk:0,usedInk:[],reply:false,job:[0,0,0],classes:0,bought:[],profits:0,fromWork:0,transactions:[],outings:[],courseIds:[]};
 if(way===2)g.c=Math.floor(g.c/2);
 if(temper===3)groupChange(6,6);
 if(keeps===0)s.rolls++;
 if(keeps===1)spare(1);
 if(keeps===2)g.c+=8;
 s.beginMoney=g.c;
 log('新学期',ways[way][0]+' · '+natures[temper][0]+' · 想要'+goods[wish][0]);
}
const currentNews=()=>g.stage==='end'?['毕业以后','把想带走的几件事写进纪念册。',17]:g.week<=14&&weatherDeck[g.run?.news.at(-1)]||['考前两天','按自己的节奏走完。',11];
const rising=i=>g.week<=14&&g.run.news.at(-1)===i;
const hasThing=i=>g.run.bought.includes(i);
const seenNode=id=>g.cases.some(x=>x.id===id);
const laneOf=p=>({0:0,1:0,2:1,3:2,9:3})[p];
function startMonday(){
 if(!bookend())return;
 const s=g.run;
 const bag=counts(weatherDeck.length).map((_,i)=>i).filter(i=>!s.news.slice(-5).includes(i));
 s.news.push(pick(bag));
 // 家庭话题在各个备考阶段内错开，相同开局会留下同一份可重演的日历。
 const pool=g.week===1?[0]:g.week<=4?[1,2,3]:g.week<=7?[4,5,6]:g.week<=11?[7,8,9,10]:[11,12,13];
 s.homeTopics.push(pick(pool.filter(i=>!s.homeTopics.includes(i))));
 if(rising(3))apply('s6');
 if(rising(4))spare(1);
 if(s.way===1)spare(1);
 if(hasThing(1))apply('h3 e4');
 if(hasThing(3))apply('m5');
 if(hasThing(0))apply('s-4');
 if(g.week>1&&g.week%4===1)s.rolls++;
 s.off=pick([1,2,3,4,5,6].filter(i=>!exams[g.d+i]&&!g.pending.some(p=>p.places&&p.due===g.d+i+1)));
 s.days.push(s.off);s.selected=-1;s.options=[];s.reply=false;s.weekInk=0;
 log('校内通知 · '+currentNews()[0],currentNews()[1]);
}
// 每个候选独立检查资格，给可追溯的前事、刚发生的行为较高权重。抽取结果写入存档，不因打开菜单而变。
function whyHere(node){
 const s=g.run,h=g.home,k=node.gate,n=+k.slice(-1),stem=k.slice(0,-1);
 const next=s.threads.find(t=>t.key===node.key&&t.at<=g.week&&t.until>=g.week);
 if(next)return [400,'接续「'+next.title+'」','next'];
 if(stem==='after'&&followTable(n))return [195,afterClues[n],'after'];
 if(stem==='build'&&g.method.id===n&&g.method.results.some(x=>x.win&&x.linked))return [210,lines5[n][0]+'帮过同学','new'];
 if(stem==='invite'&&s.shared.some(x=>x.i===n&&x.week<g.week))return [180,sharedPlans[n][1],'shared'];
 if(stem==='house'&&n===h.house)return [52,house()[0],'home'];
 if(stem==='style'&&n===h.style)return [38,atmos()[0],'home'];
 if(stem==='temper'&&n===s.temper)return [65,natures[n][0]+'的你','self'];
 if(stem==='friend'&&g.friend[n]>=4)return [18+g.friend[n]+(s.temper===0?12:0),names[n]+'信任 '+g.friend[n],'pal'];
 if(stem==='work'&&s.job[n])return [120,jobs[n][0]+'的经历','new'];
 if(stem==='own'&&hasThing(n))return [130,'带上了'+goods[n][0],'new'];
 if(k==='lesson'&&s.classes)return [90,'上过补习课','new'];
 if(k==='poor'&&g.c<24)return [25,'零钱不到24元','life'];
 if(k==='room'&&g.room.mutual>=44)return [45,'六班互助达到44','pal'];
 if(k==='miss'&&pals.some(([p])=>g.bonds[p].miss>g.bonds[p].repaired))return [80,'还有未解释的失约','pal'];
 if(k==='tired'&&(g.s>=60||g.e<=35))return [65,'最近有点透支','life'];
 if(k==='mock'&&g.tests.length)return [35,'上次模考以后','life'];
 if(k==='any')return [9,'校园偶遇','ordinary'];
 return null;
}
function drawOptions(exclude=[]){
 const s=g.run;
 let candidates=[];
 for(const node of dispatches){
  if(seenNode(node.id)||exclude.includes(node.id))continue;
  const why=whyHere(node);if(!why)continue;
  const [weight,reason,kind]=why;
  const recent=s.shown.slice(-2).flat().includes(node.id);
  const again=g.cases.at(-1)?.p===node.p;
  // 毕业后新开的人生优先抽没尝试过的回应。同样开局沿用旧权重，私人邀约与因果后续优先。
  const read=s.known[node.key];
  const fresh=kind==='next'||kind==='shared'||!read?1:read===3?.16:.42;
  candidates.push({id:node.id,reason,kind,priority:Math.pow(Math.max(0.00001,rand()),1/(weight*fresh*(recent?.2:1)*(again?.52:1)))});
 }
 candidates.sort((a,b)=>b.priority-a.priority);
 const offers=[];
 function take(filter){
  const x=candidates.find(t=>!offers.includes(t)&&filter(t));if(x)offers.push(x);
 }
 if(g.week===1&&!exclude.length){take(x=>x.kind==='home');take(x=>x.kind==='self');}
 else{
  take(x=>x.kind==='next');
  take(x=>x.kind==='shared'&&s.shared.some(y=>y.id===x.id&&y.week+1===g.week));
  if(!offers.some(x=>x.kind==='shared'))take(x=>x.kind==='shared');
  take(x=>x.kind==='new'&&dispatches[x.id].gate.startsWith('build'));
  if(offers.length<3)take(x=>x.kind==='after');
  if(offers.length<3&&!offers.some(x=>x.kind==='new'))take(x=>x.kind==='new');
  if(offers.length<2)take(x=>['home','pal','life','self'].includes(x.kind));
 }
 while(offers.length<3&&offers.length<candidates.length){
  const count=offers.length;
  take(x=>!offers.some(t=>dispatches[t.id].p===dispatches[x.id].p));
  if(offers.length===count)take(()=>true);
 }
 if(!offers.length)return false;
 s.options=offers;s.shown.push(offers.map(x=>x.id));return true;
}
function reroute(){
 const s=g.run;if(g.stage!=='route'||!s.rolls)return;
 if(drawOptions(s.options.map(x=>x.id))){s.rolls--;g.method.collision=false;}
}
function fixWeek(i){
 if(g.stage!=='route'||!g.run.options[i])return;
 const s=g.run;s.selected=i;
 const q=invitation(),r=laneOf(q.p);
 const ink=q.p===2?2:q.p===1?10:q.p===0&&g.week>=7?14:(q.gate.startsWith('house')||q.gate.startsWith('style')||g.home.help>0)?6:0;
 if(ink&&!s.usedInk.includes(ink)&&(!s.inkAt||g.week>s.inkAt+1)){
  s.weekInk=ink;s.inkAt=g.week;s.usedInk.push(ink);
 }
 const ready=g.stories[r]<4;
 s.kind=sceneKind(q);
 setRoute(ready?r:-1);
}
// 同一封后续来信可能从好几件事接过来。保留实际来处，画面和收到的消息用同一个版本。
const linksByOrigin={
 margin_lost:'地图上第四十个站名，是小满从一本旧书的扉页上抄来的。知遥认出那个署名。那个人没读完高中，后来却常来给图书馆送书。',
 lap_neighbour:'还记得那个跑完最后一圈的学弟吗？他就住在陈放家隔壁。共用的那堵墙很薄，两边拖一下椅子都听得清。',
 case_bowl:'爸爸在车票背面画的那家小馆就在车站旁。陈放带你去认门。桌上放了三双筷子，你们明明只有两个人。',
 leftcold_bowl:'你去还饭盒，碰见小齐家里人在面馆换班。陈放说，留给晚班的那张桌子上，一直多摆了一双筷子。',
 lost_ticket:'夜校毕业照的背面写着校址。小齐查到一班绿皮车能到那里。他把硬座、过路和住宿分别写在草稿本的三行上。',
 reread_reply:'知遥托小满把错题本带回来。翻到河流那一页，夹着一封回信。「我换了个画法，你再看看？」',
 othermic_sound:'那次替人道歉的录音还差十二秒，阿澈不想把那阵沉默剪掉。他把红色按键让给你。',
 guard_lost:'校徽背面刻着一个名字。知遥在赠书簿上也找到了它。那个人没读完高中，后来却常来给图书馆送书。',
 emptybus_neighbour:'一起去看路灯的学生里，有个就住在陈放隔壁。他问能不能商量一下两家晚上挪桌子的时间。',
 nightbus_oral:'交班车上有人哼了一段儿时的报站调子。阿澈想录下来，那位司机先问了一句，「这些话，以后谁能听见？」',
 paper_sound:'便签念完了，你没让阿澈按下录音键。今天他留了十二秒空白，问你想重新念一次，还是一直留着。',
 job0_lost:'小齐在免费书架上翻到一本签了名的旧书。知遥查到，送书的人没能读完高中，后来却常给图书馆送书。'
};
function letterNode(option){
 if(!option)return null;
 const node=dispatches[option.id],t=g.run.threads.find(x=>x.key===node.key);
 const dm=t&&linksByOrigin[t.from+'_'+node.key];
 return dm?{...node,dm}:node;
}
function presentNode(){
 const s=g.run;return g.week<=14?letterNode(s.options[s.selected]):null;
}
function startStory(){
 const n=invitation();g.stage='cross';feed(n.p,n.dm,true);
}
function meetingActions(){
 const n=invitation(),s=g.run,b=g.bonds[n.p];
 const list=n.acts.map(([name,fx,,to],i)=>[name,effectsPlain(fx)+(to&&g.week<14&&!seenNode(nodeByKey(to).id)?'　·　后续':'' )+(i?'　·　换个方向':'　·　陪伴'),g.c+(parseFx(fx).c||0)<0]);
 if(b.together>0&&(b.credit||has(26))&&b.miss===b.repaired&&g.friend[n.p]>=4){
  list.push(['请'+names[n.p]+'一起拿主意',(has(26)?'不用人情':'用一份人情')+'，完成第二条路并留下同行记忆',list[1][2],2]);
 }else list.push(['让六班的同学接力',g.room.mutual>=44&&g.room.voice>=44&&g.spare?'花五分钟兼顾这件事和家里':'需要互助和发言分量各44，以及五分钟',!(g.room.mutual>=44&&g.room.voice>=44&&g.spare),3]);
 list.push(['先去帮家里',house()[5]+(g.crossPromise&&!s.reply?' · 会失约':''),false,4]);
 list.push(['今晚留给自己','精力 +12，压力 −9'+(g.crossPromise&&!s.reply?' · 会失约':''),false,5]);
 return list;
}
function effectsPlain(fx){return describe(fx).replaceAll('　',' · ');}
function sendNotice(){
 if(g.stage!=='cross'||!g.crossPromise||!g.spare&&!has(27)||g.run.reply)return;
 g.run.reply=true;if(!has(27))spare(-1);feed(invitation().p,'知道了。赶不及也没关系，别一路跑。',true);
}
function resolveStory(i){
 if(g.stage!=='cross')return;
 const n=invitation(),s=g.run,p=n.p,b=g.bonds[p],h=g.home;
 const opt=meetingActions().find((x,j)=>(x[3]??j)===i);
 if(!opt||opt[2])return;
 let lines=[],to='',kind=i===4?'home':i===5?'self':i===3?'relay':i===2?'joint':i===0?'friend':'public';
 if(i<4){
  const [,fx,reply,follow]=n.acts[i===0||i===3?0:1];
  if(i!==3)apply(fx);
  lines.push(reply);feed(p,reply,true);to=follow;
  if(i===2){if(!has(26))b.credit--;b.together++;groupChange(5,4);apply({['p'+p]:3});}
  if(i===3){spare(-1);groupChange(-5,-6);g.room.relay++;familyFavor();lines.push('同学接了手，你也赶上家里的事。');}
  if(i===0){saveTogether(p);familyChange(-1,h.changed?1:4,'今天有同学在等。');}
  if(i===1){groupChange(6,7);g.room.group++;b.together++;}
  if(i<3){
   if(taskType()>=0&&g.spent.some(id=>typeOf(id)===taskType()))apply({r:1},g.sel);
   if(g.crossPromise)apply({['p'+p]:2});
   if(g.route===laneOf(p))g.progress=1;
   const item=g.pending.find(t=>t.places&&!t.met&&t.due>g.d&&(t.tag==='tape'?p===0&&[5,6,16].includes(n.scene):p===3&&n.scene===2));
   if(item)item.met=true;
  }
 }else{
  if(i===4){familyFavor();lines.push(g.week===1?house()[4]:familyReplies[s.homeTopics.at(-1)]);feed(house()[6],lines[0],true);}
  else{apply('e12 s-9');lines.push('你关了手机，独自把这段路走完。街边刚好亮灯。');}
  if(g.crossPromise&&!s.reply){b.miss++;apply({['p'+p]:-3});groupChange(-3,0);lines.push(names[p]+'等了一阵才走。下次见面，可以解释。');feed(p,'下次临时有事，先跟我说吧。',true);}
  else if(s.reply)lines.push('你提前打了招呼，没有人白等。');
 }
 if(to&&g.week<14&&!seenNode(nodeByKey(to).id)){
  s.threads=s.threads.filter(t=>t.key!==to);
  const at=Math.min(14,g.week+1+Number(rand()>.74));s.threads.push({key:to,from:n.key,title:n.title,at,until:Math.min(14,at+2)});
  lines.push('第'+at+'周起，留意「'+nodeByKey(to).title+'」。');
 }else to='';
 const entry={sceneKind:s.kind,id:n.id,key:n.key,p,title:n.title,week:g.week,reason:s.options[s.selected].reason,choice:opt[0],said:g.crossPromise,i,kind,lines,to};
 if(has(29)&&i<3&&entry.reason.startsWith('接续')){s.rolls++;lines.push('顺着这条线索，多了一次换路机会。');}
 if(i<3&&g.method.nextCard<0&&g.deck.includes(friendBase+p))g.method.nextCard=friendBase+p;
 g.cases.push(entry);g.room.history.push([g.d,opt[0]]);log(n.title+' · '+opt[0],lines.join(' '));g.stage='afterCross';
}

function weekCopy(){
 const s=g.run;
 if(s.options.length)return;
 if(!drawOptions())throw Error('没有可用的故事');
}
const fixedCalendar=[2,6,18,21,23,35,48,64,85,95,98,99,100];
function eventRule(){
 const s=g.run;
 if(g.d===1)return s.temper===0||g.mem===0?'1':['!art','!map','!book','!mail'][g.mem];
 if(fixedCalendar.includes(g.d))return String(g.d);
 if(g.d===10&&g.friend[9]>0)return '10';
 return (g.d+g.origin)%4===0||rand()<.24?String(g.d):'';
}
function moreRelevant(available){
 const s=g.run;
 const special=available.filter(x=>x.pic===g.cases.at(-1)?.p||g.friend[x.pic]>=6||x.pic===house()[6]&&g.home.worry>45||x.pic===[0,3,2,9,1][s.temper]);
 return special.length&&rand()<.66?pick(special):pick(available);
}
function perkEffects(c,f,add){
 const t=c.type;
 if(g.run.temper===0&&t===0&&!g.spent.some(x=>cards[x].type===0))add('k',.4);
 if(g.run.temper===1&&t===3){add('k',.6);add('s',2);}
 if(g.run.temper===2&&t===1)add('r',1);
 if(g.run.temper===3&&t===2)add('s',-3);
 if(g.run.temper===4&&t===5)add('m',4);
 if(rising(3)&&t===3)add('k',.5);
 if(rising(4)&&t===2)add('r',1);
 if(rising(6)&&t===4&&!g.spent.some(x=>cards[x].type===4))add('e',6);
 if(rising(10)&&t===1&&!g.spent.some(x=>cards[x].type===1))add('r',2);
 if(hasThing(2)&&t===5)add('a0',1);
 if(hasThing(1)&&t===4)add('s',-2);
 if(hasThing(3)&&t===5)add('k',.2);
}
function runNotes(){
 const s=g.run;
 return {局号:g.origin,模式:ways[s.way][0],性格:natures[s.temper][0],愿望:goods[s.wish][0],实现:hasThing(s.wish),物品:s.bought.map(i=>goods[i][0]),打工:s.job,劳动收入:s.profits,补课:s.classes,一起去做的事:s.shared,放学安排:s.outings,账本:s.transactions,际遇:g.cases,后续:s.threads,每周:s.news.map(n=>weatherDeck[n][0]),纪念:earnedMementos()};
}
const tokens=[['一张空车票','开局多一次重抽岔路','完成两次有前因的故事'],['六班合影','开局多五分钟','和同伴一起拿主意，或请人接力'],['第一份工钱','开局多8元','用劳动收入攒够心愿并买下它']];
function earnedMementos(){
 return [followed().length>=2,g.cases.some(x=>[2,3].includes(x.i)),hasThing(g.run.wish)&&g.run.paidByWork].map((v,i)=>v?i:-1).filter(i=>i>=0);
}
