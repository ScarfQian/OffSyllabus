"use strict";
let g;
const clamp=(v,max=100,min=0)=>Math.max(min,Math.min(v,max));
const round=x=>Math.round(x*10)/10;
const counts=(n,v=0)=>Array(n).fill(v);
const sum=a=>a.reduce((s,v)=>s+v,0);
const minIx=a=>a.indexOf(Math.min(...a));
const maxIx=a=>a.indexOf(Math.max(...a));
const has=n=>g.traits.includes(n);
const weekdays='日一二三四五六';
function calendar(d){
 const date=new Date(2026,1,26+d,12),m=date.getMonth()+1,t=date.getDate(),w=date.getDay();
 const holiday=d>=37&&d<=39?'清明':d>=64&&d<=68?'劳动节':'';
 const rest=!!holiday||((w===0||w===6)&&![2,72,100].includes(d));
 return {rest,holiday,week:'周'+weekdays[w],date:m+'月'+t+'日',short:m+'.'+String(t).padStart(2,'0')};
}
const exams={22:'二诊',61:'三诊',85:'适应考',100:'高考'};
const nextExam=()=>Object.keys(exams).map(Number).find(n=>n>=g.d)||100;
const nextStorySeed=from=>(Math.imul(1664525,from)+1013904223)>>>0;
function rand(){
 // 存储随机状态。查看笔记、刷新页面和展开详情都不会改变第二天。
 g.seed=nextStorySeed(g.seed);
 return g.seed/4294967296;
}
const pick=a=>a[Math.floor(rand()*a.length)];
function shuffle(a){
 const b=[...a];
 for(let i=b.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[b[i],b[j]]=[b[j],b[i]];}
 return b;
}
function log(title,note){g.log.push([g.d,title,note]);}
const lv=id=>1+Number(g.xp[id]>=4)+Number(g.xp[id]>=10);
function acquire(id){
 if(!g.deck.includes(id)&&!g.archive.includes(id)){
  g.deck.push(id);g.newCards.push(id);log('新牌 · '+cards[id].name,cards[id].from+'，已收入牌组');
 }
}
function start({name,combo,mem,dorm,trait,seed,goal=550,family=familyDraw(seed),...settings}){
 const sub=['语文','数学','英语',...combinations[combo]];
 g={v:10,name,combo,mem,dorm,sub,seed,origin:seed,traits:[trait],d:1,stage:'event',s:32,h:83,m:68,e:86,c:dorm?42:32,
  sleep:8,late:0,short:0,skill:[9,9,9,9,9,9],friend:counts(12),visits:counts(9),trail:[],route:-1,progress:0,stories:counts(4),forks:counts(4,-1),
  seen:[],pending:[],flags:{},log:[],newCards:[],deck:[0,1,2,3,4,5,6,7,memoryBase+mem],archive:[],xp:counts(cards.length),
  k:[],r:[],neglect:counts(6),sel:0,tests:[],week:1,weekStart:[],priority:[],ending:null,goal,last:'',combos:0};
 sub.forEach((n,i)=>{
  g.k.push(45+Math.floor(rand()*19)+(i>2?3:0));g.r.push(37+Math.floor(rand()*19));
  g.deck.push(cards.find(c=>c.sub===n&&c.name===subjects[n][0]).id+Math.floor(rand()*6));
  g.skill[apt[n]]+=2;
 });
 if(dorm){g.skill[3]+=3;g.friend[2]+=2;}else{g.skill[0]+=2;g.friend[5]+=2;}
 apply(memories[mem][2]);g.sel=minIx(g.k);g.weekStart=[...g.k];
 g.last='选一个你想做的回应。每天都能在日记里回看。';
 homeInit(family);initSpring(settings);startMethod(settings.method);
 if(settings.journey)schoolInheritance(settings.journey);
 else g.profile=settings.profile?startProfile(settings.profile):drawProfile(seed);
 schoolGift();
 g.schoolStart={k:[...g.k],skill:[...g.skill]};
 preparePractice();
 log('开学前的书桌',memories[mem][0]+' · '+talents[trait][0]+' · '+sub.slice(3).join('、'));
 dawn();
}
function parseFx(str){
 const fx={};
 for(const word of str.split(' ').filter(Boolean)){
  const m=word.match(/^([ap]\d+|[esmhckrt])([+-]?\d+(?:\.\d+)?)$/);
  if(!m)throw Error('未知效果 '+word);
  fx[m[1]]=(fx[m[1]]||0)+Number(m[2]);
 }
 if(fx.k)fx.k=round(fx.k*0.28);
 if(fx.r)fx.r=round(fx.r*0.5);
 return fx;
}
const fxName=k=>k[0]==='a'?skills[+k.slice(1)]:k[0]==='p'?names[+k.slice(1)]:stats[k];
function describe(fx){return Object.entries(typeof fx==='string'?parseFx(fx):fx).filter(([,v])=>round(v)!==0).map(([k,v])=>fxName(k)+(v>=0?'+':'')+round(v)).join('　');}
function apply(obj,target=minIx(g.k)){
 const changes={};
 for(const [key,val] of Object.entries(typeof obj==='string'?parseFx(obj):obj)){
  let dest=g,i=key,top=key==='c'?999:100;
  if(key[0]==='p'){dest=g.friend;i=+key.slice(1);top=30;}
  if(key[0]==='a'){dest=g.skill;i=+key.slice(1);}
  if(key==='k'||key==='r'){dest=g[key];i=target;g.neglect[i]=0;}
  const old=dest[i];dest[i]=round(clamp(old+val,top));changes[key]=dest[i]-old;
  if(dest===g.friend&&dest[i]>=8&&old<8)acquire(friendBase+i);
  if(key==='c'&&g.run&&changes[key]){
   g.run.fromWork=Math.min(g.run.fromWork,g.c);
   recordCash(changes[key],g.run.cashNote||'校园收支');
  }
 }
 return describe(changes);
}
function conditions(){
 const tt=g.tests, prev=tt.length>1?tt.at(-1).total-tt.at(-2).total:null;
 return {late:g.late>=2,pressure:g.s>=68,poor:g.c<8,weak:Math.max(...g.k)-Math.min(...g.k)>18,down:g.m<38,low:g.h<56||g.e<28,
 bridge:g.visits[6]>=3,speaker:g.friend[1]>=6,coach:g.visits[2]>=2&&g.d<88,trust:g.friend[2]>=6&&g.d<85,self:g.visits[1]>=3,rain:g.weather==='阵雨'&&g.d<90,
 good:g.m>=80,win:prev>0,lose:prev!==null&&prev<=0,study:g.xp.some(x=>x>=8),history:g.sub.includes('历史'),physics:g.sub.includes('物理'),
 geo:g.sub.includes('地理'),chem:g.sub.includes('化学'),bio:g.sub.includes('生物'),politics:g.sub.includes('政治'),board:g.dorm,walk:!g.dorm,
 [['art','map','book','mail'][g.mem]]:true};
}
function schedule(tag){
 if(!tag||g.flags[tag])return;
 const [delay,places,what]=follows[tag];if(g.d+delay>99)return;
 g.flags[tag]='待办';g.pending.push({tag,due:g.d+delay,places,what,met:!places});
 g.pending.sort((a,b)=>a.due-b.due);
}
function chooseEvent(){
 const fixed=eventRule();let ev=events.find(x=>x.when===fixed&&!g.seen.includes(x.id));
 const pool=events.filter(x=>!g.seen.includes(x.id));
 if(!ev&&g.pending[0]?.due<=g.d){
  const p=g.pending.shift();g.flags[p.tag]=p.met?'兑现':'错过';
  if(!p.met){
   const loss=p.tag==='tape'?'p0-2 s4':'p3-2 s3';apply(loss);
   g.bonds[p.tag==='tape'?0:3].miss++;log('错过 · '+p.what,describe(loss));g.last='没能赴约 · '+describe(loss);
  }
  const tag=p.met?p.tag:p.tag==='tape'?'repair':'miss';
  ev=pool.find(x=>x.when==='@'+tag);
 }
 const cond=conditions();
 if(!ev){
  const available=pool.filter(x=>x.when[0]==='!'&&cond[x.when.slice(1)]);
  const urgency=available.filter(x=>['!late','!pressure','!low','!down','!poor'].includes(x.when));
  ev=pick(urgency)||(rand()<0.55&&moreRelevant(available));
 }
 const usual=pool.filter(x=>x.when==='*'&&(!x.opts.some(o=>o[2])||g.d<87));
 if(!ev&&g.rest)ev=pick(pool.filter(x=>x.when==='-'));
 if(!ev)ev=moreRelevant(usual);
 g.event=ev.id;g.seen.push(ev.id);
}
function allowance(){return moneyPerWeek();}
function buyItem(i){
 const cost=4*(1+i);
 if(!['hand','place'].includes(g.stage)||g.bought||g.c<cost||i<0||i>2)return false;
 g.bought=true;
 g.run.cashNote=goods[i+4][0];const change=apply([{e:10,c:-cost},{c:-cost},{r:2,c:-cost}][i],g.sel);
 g.run.cashNote='';if(i===1)g.refresh++;
 g.last=['豆浆和面包','复印卷 · 换牌次数 +1',g.sub[g.sel]+'错题贴'][i]+'　'+change;
 log('校门小店',g.last);return true;
}
function placeName(n){
 return (g.rest||g.d===100)?['同桌视频自习','社区图书馆','河边操场','街角小面馆','线上答疑','远程剪辑','小满桥','家里书桌','寝室'][n]:locs[n][0];
}
function dawn(){
 g.bought=false;
 g.rest=calendar(g.d).rest;g.weather=pick(['晴','晴','薄云','阵雨','多云','阴']);g.t=g.rest?5:4;g.spent=[];g.studied=[];g.loc=-1;
 g.hand=[];g.stage='event';g.refresh=1+Number(has(14));g.todayCombo='';g.night=null;
 if(g.d>1){
  if(g.d%7===1){pay(allowance(),'每周零钱');g.home.advance=0;g.weekStart=[...g.k];g.week++;}
  if(has(21)&&g.s>60)apply('s-8');
  g.neglect.forEach((n,i)=>{g.neglect[i]++;if(n>=6)g.r[i]=round(clamp(g.r[i]-1.6));if(n>=10)g.k[i]=round(clamp(g.k[i]-0.4));});
 }
 startMonday();mailToday();chooseEvent();openDate();
}
function chooseOpt(i){
 const ev=events[g.event],o=ev.opts[i];if(!o||g.stage!=='event'||g.c+(parseFx(o[1]).c||0)<0)return;
 const change=apply(o[1]);schedule(o[2]);log(ev.title,o[0]+'　'+change);
 g.last=[o[0],change].filter(Boolean).join(' · ');
 const p=ev.pic;
 if((p===5||p===6)&&(parseFx(o[1])['p'+p]>0))familyChange(2,-1,'听家里讲完了这件事。');
 // 同学录会跟着报到证一起进档案袋。若写过两封信，具体画下的那一天优先。
 if(ev.title==='传到一半的同学录')g.flags.futureDay=i?'window':'breakfast';
 if(ev.when==='@letter'&&i===1)g.flags.anotherLetter=true;
 if(ev.when==='@tape'&&i===1)g.flags.tapeClub=true;
 if(ev.when==='@cut')g.flags.cutText=i===1;
 if(ev.when==='@repair'&&i===0&&g.bonds[0].miss>g.bonds[0].repaired)g.bonds[0].repaired++;
 if(!bookend()){afterEvent();return;}
 launchWeek();
}
function setRoute(i){
 if(g.stage!=='route'||g.stories[i]>=4||i< -1||i>=routes.length)return;
 g.route=i;g.progress=0;
 if(g.stories[i]===1&&g.forks[i]<0)g.stage='fork';else beginPlan();
}
function locationPeople(n){
 if(n===4)return g.d%2===0?4:11;
 if(n===3&&g.rest)return 3;
 if(n===6)return g.d%3===0?10:0;
 if(n===7)return g.d%2===0?5:6;
 if(n===8)return 2;
 return locs[n][3];
}
function placeFx(n){
 const fx=parseFx(locs[n][2]);fx['p'+locationPeople(n)]=has(8)?3:2;
 if(n===2&&has(7))fx.e=10;
 if(n===1&&has(9))fx.r=1;
 if(n===3&&has(13))delete fx.c;
 if(n===2&&g.weather==='阵雨'){fx.s=-4;fx.e=(fx.e||0)-4;}
 return fx;
}
function branches(){
 const home=g.dorm&&!g.rest&&g.d!==100?8:7;
 const valid=[0,1,2,3,4,5,6,home];
 const wanted=g.pending.filter(x=>x.places&&!x.met&&x.due>g.d).map(p=>pick(p.places));
 const lane=(g.route<0?[1,2,6]:routes[g.route][3]).filter(x=>valid.includes(x));
 const options=new Set([...wanted,pick(lane),home,...shuffle(valid)]);
 g.locations=[...options].slice(0,4);g.stage='place';
}
function visit(n){
 if(g.stage!=='place'||!g.locations.includes(n)||g.c+(placeFx(n).c||0)<0)return;
 g.loc=n;g.visits[n]++;g.trail.push(n);
 // 临期赴约可能紧接现场。地点练习另起一手，不重复使用现场连携。
 g.spent=[];g.studied=[];g.todayCombo='';
 const change=apply(placeFx(n),g.sel);
 for(const item of g.pending)if(item.places?.includes(n)&&g.d<item.due)item.met=true;
 if(rising(8)&&g.bonds[locationPeople(n)])apply({['p'+locationPeople(n)]:1});
 g.last=[placeName(n),change].filter(Boolean).join(' · ');log('课余安排',g.last);
 const deck=shuffle(g.deck);
 const base=g.d===1?[0,1,memoryBase+g.mem,4,deck.find(i=>cards[i].sub)]:
  [deck.find(i=>cards[i].ap===1&&cards[i].type<=2),deck.find(i=>cards[i].type===4),deck.find(i=>cards[i].sub)];
 g.hand=[...new Set([...base.filter(i=>i!=null),...deck])];g.stage='hand';beginTurn();handDay();shapeHand([]);
}
function redraw(){
 if(g.refresh<=0||!['hand','table'].includes(g.stage)||!g.t||g.table?.bust)return;
 g.refresh--;const rest=g.deck.filter(id=>!g.spent.includes(id)&&!g.hand.includes(id));
 g.hand=[...g.hand.filter(i=>g.flow.free.includes(i)),...shuffle(rest)].slice(0,5);
}
const combos={'01':['先做后查','r2 k0.8'],'31':['错题回收','s-5 k1.2 r1'],'12':['教会别人','k1 r1 m4'],'20':['想通了','k1.1 e5'],'43':['恢复手感','e10 s-5 k1'],'40':['静下心来','k1 e4'],'53':['换个角度','k1.4 r1'],'15':['另找办法','m6 r1'],'02':['当场讲清','k0.8 m4']};
function planCard(id){
 const c=cards[id],f=parseFx(c.fx),prev=cards[g.spent.at(-1)],l=lv(id)-1;
 const target=c.sub?g.sub.indexOf(c.sub):g.sel;
 const add=(k,v)=>f[k]=round((f[k]||0)+v);
 add('a'+c.skill,1);
 const combo=prev&&combos[''+prev.type+c.type];
 if(combo)for(const [k,v]of Object.entries(parseFx(combo[1])))add(k,v);
 if(c.type===4){add('e',l*3+(has(16)?6:0));add('s',-l);}
 else{
  if(f.k)add('k',l*0.1+Math.floor(g.skill[c.skill]/25)*0.06);
  if(f.r)add('r',l*0.5);
  if(!f.k&&!f.r)add('m',l*2);
  if(!g.studied.length&&has(0)&&f.e<0)f.e=Math.min(0,f.e+4);
 }
 if(has(4)&&c.type===2)add('r',1);
 if(has(5)&&(c.icon===8||c.name.includes('录')||c.name.includes('磁带')))add('k',0.3);
 if(has(6)&&c.type===1)add('k',0.3);
 if(has(10)&&c.type===3)add('k',0.3);
 if(has(11)&&g.spent.length===2)add('s',-5);
 if(has(15)&&c.type===2&&f.e<0)f.e=Math.min(0,f.e+5);
 if(has(17)&&g.e>=70&&f.k)add('k',0.2);
 if(has(18)&&c.type===1)add('r',1);
 if(has(19)&&g.studied.length&&g.studied.at(-1)!==target&&f.k)add('k',0.3);
 if(has(20)&&target===minIx(g.k)&&f.k)add('k',0.2);
 perkEffects(c,f,add);
 const method=planMethod(id,target);
 if(method.ready)add("k",.6);
 const issues=[];
 if(f.k)f.k*=1.42;
 if(combo&&f.k)f.k+=0.45;
 if(g.studied.includes(target)&&f.k){f.k*=0.72;issues.push('重复');}
 if(g.s>=72||g.e<25||g.h<50||g.m<30){
  if(f.k||f.r)issues.push('疲惫');if(f.k)f.k*=0.58;if(f.r)f.r*=0.7;
 }
 if(f.k&&g.k[target]>=65){f.k*=g.k[target]>=80?0.32:0.6;issues.push('进阶');}
 if(studyRate()<1&&(f.k||f.r)){
  if(f.k)f.k*=studyRate();if(f.r)f.r*=studyRate();
  if(studyRate()<.8)issues.push('本周已加练');
 }
 for(const k in f)f[k]=round(f[k]);
 const free=(has(28)&&c.type===5||g.stories.some((n,i)=>n===4&&arcs[i].choices[g.forks[i]]?.[2]===c.type))&&!g.spent.some(x=>cards[x].type===c.type);
 const ap=method.rush?Math.max(1,c.ap-Number(free)):method.free?0:c.ap-Number(free);
 const block=g.table?.bust?'已经超时':g.t<ap?'时段不足':g.e+(f.e||0)<0?'精力不足':g.c+(f.c||0)<(g.table?.cost||0)?'零钱不足':'';
 return {f,target,method,combo:combo?.[0],block,issues,ap,free};
}
function play(id){
 if(!['hand','table'].includes(g.stage)||!g.hand.includes(id))return;
 const p=planCard(id),c=cards[id];if(p.block)return;
 if(g.stage==='hand'&&g.d<99)g.method.drills++;
 const old=lv(id),change=apply(p.f,p.target);g.t-=p.ap;g.spent.push(id);g.hand.splice(g.hand.indexOf(id),1);
 if(p.f.k||p.f.r)g.studied.push(p.target);g.xp[id]++;
 if(p.combo){g.combos++;g.todayCombo=p.combo;}
 const message=(p.combo?p.combo+' · ':'')+(p.f.r||p.f.k?g.sub[p.target]+' ':'')+c.name+(lv(id)>old?' ↑ 升至'+lv(id)+'级':'');
 g.last=message+'　'+change;log(message,change);correctPractice(c);personalFx(p,c);linePlay(id,p);
}
function autoTurn(){
 if(g.stage==='place')runPlan();
}
const beds=[['早点关灯',9,'e40 s-10 h3 m4'],['按时睡觉',8,'e32 s-6 h1 m2'],['再做一组',6,'e15 s6 h-5 m-4 k1.35 r1']];
function nightFx(i,t=g.t,s=g.s){
 const f=parseFx(beds[i][2]);f.e+=5*t-(g.dorm?1:4)+(has(23)&&i!==2?6:0);
 f.s-=(has(3)&&t?4:0)+(has(12)&&i===1?4:0);
 if(i===0&&rising(9)){f.m+=5;f.s-=5;}
 if(i===1){f.r=0.5;f.k=0.1;}
 if(i===2&&g.late>=1){f.h-=3;f.k=0.2;f.s+=3;}
 // 先扣白天的固定消耗，再加夜间恢复，使预览和结算一致。
 f.e-=13;f.s+=(g.rest?4:9)+Number(g.d>35)+Number(g.d>80);f.m-=s>=66?9:6;
 return f;
}
function sleep(i){
 if(g.stage!=='night')return;
 const change=apply(nightFx(i),g.sel);
 g.sleep=beds[i][1];g.late=i===2?g.late+1:0;g.short+=Number(i===2);
 afterSleep(i);
 log(beds[i][0]+' · '+g.sleep+'小时',change);
 g.last=['昨晚'+beds[i][0],change].filter(Boolean).join(' · ');
 if(exams[g.d])enterExam();else closeDay();
}
function closeDay(){
 if(g.d===100){g.stage='apply';g.priority=[];return;}
 if(g.d%7!==0){g.d++;dawn();return;}
 const route=routes[g.route],done=!!route&&g.progress>0;
 g.weekTask=taskLine();g.weekDone=done;g.weekEntry=arcEntry();
 if(done){
  const pal=g.bonds[route[4]];if(pal){pal.credit=Math.min(2,pal.credit+1);pal.together++;}
  g.stories[g.route]++;apply('p'+route[4]+'+3 m6');log('赴约 · '+route[0],g.weekEntry.join('　'));
 }else if(!route){log('这周没接长约','留了时间给自己，没让谁白等。');}
 else{log('暂缓 · '+route[0],g.weekTask+'。下回还能约。');}
 if(g.week%2){growthChoice();return;}
 const pool=cards.filter(c=>c.id<friendBase&&(!c.sub||g.sub.includes(c.sub))&&!g.deck.includes(c.id)&&!g.archive.includes(c.id));
 const focus=pool.filter(c=>c.sub===g.sub[minIx(g.k)]);
 const special=pool.filter(c=>c.type===[5,1,4,2][g.route]);
 g.draft=[...new Set([pick(pool.filter(c=>lines5[g.method.id].slice(4,6).includes(c.type))),pick(focus),pick(special),...shuffle(pool)].filter(Boolean).map(c=>c.id))].slice(0,done?4:3);
 g.stage='week';
}
function draft(id){
 if(g.stage!=='week'||(!g.draft.includes(id)&&id!==-1))return;
 if(id!==-1){acquire(id);g.method.nextCard=id;}else apply('s-10 h4');
 growthChoice();
}
function learn(id){
 if(g.stage!=='trait'||!g.offer.includes(id))return;
 g.traits.push(id);log('养成 · '+talents[id][0],talents[id][1]);afterWeek();
}
function afterWeek(){g.d++;g.route=-1;g.progress=0;dawn();}
function toggleCard(id){
 if(g.hand.includes(id)&&['hand','table'].includes(g.stage))return;
 const toStore=g.deck.includes(id);if(toStore&&g.deck.length<=10)return;
 const [a,b]=toStore?[g.deck,g.archive]:[g.archive,g.deck];
 if(a.includes(id)){a.splice(a.indexOf(id),1);b.push(id);if(toStore&&g.method.pin===id)g.method.pin=-1;}
}
// 每场考试把六科分成三对，同一考日的两门共享专注。备考方式影响能打出的策略。
function focusBudget(){return 2+Number(has(22))+Number(g.sleep>=8&&g.s<60&&g.e>=45)-Number(g.h<40||g.e<20);}
function enterExam(){
 g.stage='exam';g.exam={i:0,picks:[-1,-1,-1],focus:focusBudget(),rows:[],...examStream(),last:''};
}
const examOrder=[0,1,3,2,4,5];
function examCards(at=g.exam.i){
 const i=examOrder[at],topic=g.sub[i];
 const related=cards.filter(c=>c.sub===topic&&g.xp[c.id]);
 const topicPower=Math.min(3,sum(related.map(c=>g.xp[c.id]))/3);
 const strong=g.k[i]>=65,stable=g.r[i]>=60,wide=g.skill[1]>=25||g.skill[2]>=25;
 const type=g.exam.scene[at],memory=g.method.recall[i];
 return [
 ['先拿稳基础分','保留专注给下一科',0,0,1,0],
 ['逐行核对','稳住波动'+(stable?' · 稳定达标':''),1,1+Number(stable)+Number(type===0),0.42,0],
 ['推到最后一步',strong?'掌握达标 · 收益更高':'掌握不足65 · 波动较大',2,(strong?5:2)+Number(wide)+Number(type===1),strong?1.1:1.6,0],
 memory?['回想 · '+lines5[g.method.id][0],'想起「'+memory+'」',2,round(4+topicPower*.5+Number(strong)),.55,0]:
 [related.length?related.sort((a,b)=>g.xp[b.id]-g.xp[a.id])[0].name:'回想平时的练习',related.length?'用练过的专题找突破口':'尚未练过这科专题',2,round(2+topicPower+Number(type>=2)),0.65,Number(!related.length)]
 ];
}
function sit(idx){
 if(g.stage!=='exam')return;
 const x=g.exam,i=examOrder[x.i],opt=examCards()[idx],sub=g.sub[i];
 if(!opt||opt[5]||opt[2]>x.focus)return;
 x.focus-=opt[2];
 const mood=Math.min(0,(g.m-42)/8),fatigue=Math.min(0,(g.e-48)/6)+Math.min(0,(g.h-65)/5)-(g.sleep<7?4:0);
 const stress=-Math.max(0,g.s-45)/6;
 const swing=x.rolls[x.i]*(12-g.r[i]*0.1)*opt[4]*(has(1)?0.7:1);
 const max=i<3?150:100;
 const per=13+g.k[i]*0.685+g.r[i]*0.09+opt[3]+swing+fatigue+stress+mood;
 const score=clamp(Math.round(per*max/100),max,i>=4?30:0);
 x.rows[i]={sub,score,max,tactic:opt[0],swing:round(swing),state:round(fatigue+stress+mood),master:g.k[i],steady:g.r[i]};
 x.last=sub+' · '+opt[0]+'，'+(x.i%2===0?'本考日还剩'+x.focus+'点专注。':'第二天会恢复专注。');
 x.i++;
 if(x.i%2===0)x.focus=focusBudget();
 if(x.i<6)return;
 const total=sum(x.rows.map(r=>r.score));
 g.tests.push({title:exams[g.d],day:g.d,total,rows:x.rows});log(exams[g.d]+' · '+total+'分',x.rows.map(r=>r.sub+r.score).join('　'));
 g.stage='result';
}
function eligible(i){
 const req=majors[i][3];
 return !req||(req==='物化'?g.sub.includes('物理')&&g.sub.includes('化学'):g.sub.includes(req));
}
function selectMajor(i){
 if(!eligible(i))return;
 if(g.priority.includes(i))g.priority=g.priority.filter(x=>x!==i);
 else if(g.priority.length<3)g.priority.push(i);
}
function enroll(){
 if(!g.priority.length||g.stage!=='apply')return;
 const score=g.tests.at(-1).total;
 const id=g.priority.find(x=>eligible(x)&&score>=majors[x][2])??-1;
 const method=[...g.deck,...g.archive].sort((a,b)=>g.xp[b]-g.xp[a]).filter(i=>g.xp[i]>=4).slice(0,2);
 g.ending={id,method,who:maxIx(g.friend),story:maxIx(g.stories),words:''};
 g.stage='end';log('志愿回音',id===-1?'这轮没有投出':majors[id][0]+' · '+majors[id][1]);
}
function keepsake(){
 return {人物:profileCopy(g.life||g),我的打法:trainingRecap(),春天:runNotes(),家庭与同伴:familyRecord(),章节:'高考前100天',姓名:g.name,选科:g.sub,高考:g.tests.at(-1),录取:g.ending.id===-1?'待定':majors[g.ending.id].slice(0,2),
  开学时:g.schoolStart,原有能力:Object.fromEntries(skills.map((k,i)=>[k,g.skill[i]])),下阶段起点:g.skill.map(x=>Math.min(60,10+Math.round(x*0.6))),
  习惯:g.traits.map(i=>talents[i][0]),带走的牌:g.ending.method.map(id=>[cards[id].name,lv(id)]),信任:Object.fromEntries(names.map((n,i)=>[n,g.friend[i]])),
  共同经历:routes.map((r,i)=>[r[0],g.stories[i],arcs[i].choices[g.forks[i]]?.[0]||'尚未分支',g.stories[i]?arcEntry(i,g.stories[i]-1)[0]:'']),回忆:memories[g.mem][0],约定:g.flags,课间练习:g.questions.map(q=>[quickBank[q.id][1],q.answer===-1?'未作答':!q.answer?'答对':q.fixed?'已订正':'待订正']),我还想问:g.ending.words,日记:g.log};
}
