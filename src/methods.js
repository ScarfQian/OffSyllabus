"use strict";
// 每条打法一张起始牌。用过两次独特配合后，在同一条线里选一个长期分支。
const lines5=[
 ['错题回放','专注或挑战 → 复盘','在同一科先做后查。拿回刚才做过的那张牌，重打一次不花时段。',5,0,1,'错题本','安静自习','订正错题'],
 ['同桌接力','结伴 → 同伴牌','打出结伴牌，请一位同学接棒。他的专属牌直接入手，这次免费。',7,2,0,'同桌','同桌互讲','安静自习'],
 ['后程发力','休息 → 挑战','先休息，再打挑战。省下整张挑战牌的时间，还能多推一步。',21,4,3,'跑道','闭眼十分钟','限时一套'],
 ['页边漫游','灵感 → 两种不同牌','灵感可代替任意步骤。接着凑齐三种不同牌，重新抽牌并返还一个时段。',0,5,1,'速写','涂鸦页边','订正错题']
];
const evolutions=[
 [['一错两改','回放时再捞一张复盘，这张也免费。'],['举一反三','回放的那张牌可替任意步骤，做事多推进一格。']],
 [['双人自习','接来的同伴牌能替任意步骤，还能多推进一格。'],['六班轮值','第一次接棒后再来一名同学。第二张也免费。']],
 [['匀速长跑','蓄力打出挑战后，拿回一张免费的休息牌。'],['最后一棒','蓄力挑战再多一格，赶车时这张牌也不费分钟。']],
 [['留一页白','收齐三色后取回一张免费灵感牌。'],['换个角度','灵感之后的下一张不同牌也能代替任意步骤。']]
];
const lineBase=cards.length;
[
 ['重做第一步',0,'k1.5 e-7',5,1],['传过来的纸条',2,'r2 m4 k1 e-6',7,2],
 ['压住呼吸',4,'e15 s-7 h1',21,4],['校服口袋的笔',5,'k1.1 m6 a5+1',0,5]
].forEach(([n,t,f,i,a],j)=>add(n,t,1,f,i,a,'',lines5[j][0]));
const matchOf=[0,2,0,1,3];
function startMethod(id){
 const index=id??matchOf[g.run.temper];
 g.method={id:index,level:0,path:-1,pin:-1,results:[],recall:{},until:0,drills:0,manual:false,alt:false,nextCard:-1,links:[],clash:0,history:[]};
 g.deck.push(lineBase+index);
 g.plan.days=[];
 log('我习惯这样做',lines5[index][0]+' · '+lines5[index][2]);
}
function beginTurn(){
 g.flow={free:[],echo:-1,team:false,relay:-1,tag:[],burst:false,charge:false,done:false,assist:false,home:false,colors:[],any:-1};
}
const typeOf=id=>cards[id]?.type;
const giftId=()=>lineBase+g.method.id;
function insertCard(id,free=false){
 if(!cards[id])return;
 if(!g.hand.includes(id))g.hand.push(id);
 if(free&&!g.flow.free.includes(id))g.flow.free.push(id);
}
function guaranteed(){
 const d=g.deck,id=g.method.id,guide=lines5[id];
 const first=d.includes(giftId())?giftId():d.find(i=>typeOf(i)===guide[4]);
 const second=g.method.path>=0?g.hand.find(i=>typeOf(i)===guide[5]):
  d.find(i=>typeOf(i)===guide[5]&&!cards[i].sub)??d.find(i=>typeOf(i)===guide[5]);
 return [first,second].filter(x=>x!=null);
}
function shapeHand(core){
 const active=guaranteed(),extras=[];
 const next=g.method.nextCard;
 if(next>=0&&g.deck.includes(next)){extras.push(next);g.method.nextCard=-1;}
 if(g.extra.review){
  const review=g.deck.find(i=>typeOf(i)===1);
  if(review!=null){extras.push(review);g.extra.review=false;}
 }
 if(g.deck.includes(g.method.pin))extras.push(g.method.pin);
 const mark=g.hurdles.find(x=>x>=0);
 const pair=mark===undefined?[]:hurdles[mark].slice(1,3).map(t=>g.deck.find(id=>typeOf(id)===t&&!cards[id].sub));
 const size=5+Number(g.stage==='table'&&g.run.temper===0);
 const pool=[...new Set([...active,...extras,...core,...pair,...g.hand].filter(i=>i!=null))];
 const keep=Math.max(size,Math.min(6,new Set([...active,...extras,...core,...pair].filter(x=>x!=null)).size));
 g.hand=pool.slice(0,keep);
 g.flow.pin=g.method.pin;
 if(g.stage==='table'&&g.week>1)g.hand=shuffle(g.hand);
}
function linkReady(id,target){
 const m=g.method,f=g.flow,t=typeOf(id),prev=g.spent.at(-1);
 if(!f)return false;
 if(m.id===0)return t===1&&[0,3].includes(typeOf(prev))&&g.priorSubject===target&&!f.burst;
 if(m.id===1)return t===2&&!f.team;
 if(m.id===2)return t===3&&f.charge&&!f.burst;
 return f.colors.length===2&&!f.colors.includes(t)&&!f.burst;
}
function planMethod(id,target){
 const f=g.flow,m=g.method,t=typeOf(id),ready=linkReady(id,target);
 if(!f)return {};
 const echo=f.echo===id,ally=f.relay===id;
 const free=f.free.includes(id)||m.id===2&&ready;
 const favorite=g.table&&id===f.pin&&lv(id)>=2&&!g.spent.includes(id);
 const wild=favorite||f.nextWild===true||f.any===id||(m.id===3&&(t===5||m.path===1&&f.colors.length===1&&t!==5))||
   (m.id===1&&ally&&m.path===0)||(m.id===0&&echo&&m.path===1);
 const force=m.id===2&&ready?1+Number(m.path===1):Number(echo&&m.id===0&&m.path===1||ally&&m.id===1&&m.path===0);
 return {ready,free,wild,force,echo,ally};
}
function learnedPlay(label){
 if(g.flow.done)return;
 g.flow.done=true;g.flow.mark=g.priorSubject;g.method.level++;
 g.method.links.push([g.d,label,g.sub[g.flow.mark]]);
 log(lines5[g.method.id][0],label);
 g.last+=' · '+label;
}
function linePlay(id,plan){
 const f=g.flow,m=g.method,c=cards[id],t=c.type,prev=g.spent.at(-2);
 f.free=f.free.filter(k=>k!==id);
 if(plan.method.echo)f.echo=-1;
 if(f.any===id)f.any=-1;
 f.nextWild=false;
 if(plan.method.ally)f.relay=-1;
 if(m.id===0&&plan.method.ready){
  f.echo=prev;f.burst=true;insertCard(prev,true);
  if(m.path===0)insertCard(id,true);
  learnedPlay('取回了「'+cards[prev].name+'」');
 }else if(m.id===1&&plan.method.ready){
  const p=tableFriend();
  f.team=true;f.relay=friendBase+p;insertCard(f.relay,true);
  if(m.path===1){const q=partnerList().find(q=>q!==p);if(q!=null)insertCard(friendBase+q,true);}
  learnedPlay(names[p]+'把「'+cards[friendBase+p].name+'」递给你');
 }else if(m.id===2){
  if(t===4&&!f.burst)f.charge=true;
  if(plan.method.ready){
   f.burst=true;f.charge=false;
   if(m.path===0)insertCard(g.spent.slice(0,-1).reverse().find(k=>typeOf(k)===4),true);
   learnedPlay('蓄力完成，挑战不占时间');
  }
 }else if(m.id===3&&!f.burst){
  if(t===5||f.colors.length)if(!f.colors.includes(t))f.colors.push(t);
  if(plan.method.ready){
   g.t++;f.burst=true;
   const pickTwo=shuffle(g.deck.filter(k=>!g.hand.includes(k)&&!g.spent.includes(k))).slice(0,2);
   for(const k of pickTwo)insertCard(k);
   if(m.path===0)insertCard(g.spent.find(k=>typeOf(k)===5),true);
   learnedPlay('三色成画，多一个时段，补入'+pickTwo.length+'张牌');
  }
 }
 if(g.table)putOnTable(id,plan);
}
function partnerList(){
 const p=invitation()?.p;
 return [0,1,2,3,9].filter(x=>g.bonds[x].miss<=g.bonds[x].repaired).sort((a,b)=>(g.friend[b]+(b===p?6:0))-(g.friend[a]+(a===p?6:0)));
}
function assistFriend(){
 const list=partnerList().filter(x=>g.friend[x]>=4||g.bonds[x].together);
 return list.find(x=>!g.flow.free.includes(friendBase+x))??list[0]??tableFriend();
}
function tableFriend(){
 const list=partnerList();
 return list[0]??4;
}
function evolve(i){
 if(g.stage!=='evolve'||![0,1].includes(i)||g.method.path!==-1)return;
 g.method.path=i;const [n,t]=evolutions[g.method.id][i];
 log('我学会了 · '+n,t);growthChoice();
}
function growthChoice(){
 if(g.method.path<0&&g.method.level>=2){g.stage='evolve';return;}
 if(g.week%3===0){g.offer=talentDraft();g.stage='trait';return;}
 afterWeek();
}
// 练成的办法能沿用到课堂，同一周反复加练的收益递减。
function carryDays(){return clamp(g.method.until-g.d+1,7);}
function studyRate(){
 if(g.stage!=='hand'||g.d>=99)return 1;
 return g.method.drills>=8?.18:g.method.drills>=4?.36:.85;
}
function trainingRecap(){
 const m=g.method;
 return {打法:lines5[m.id][0],分支:evolutions[m.id][m.path]?.[0]||'未分支',留牌:cards[m.pin]?.name,配合:m.links,现场:m.results,手动排课:m.history,考试:g.tests.map(t=>t.rows.map(r=>[r.sub,r.tactic]))};
}
