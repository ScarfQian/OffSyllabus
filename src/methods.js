"use strict";
// 每条打法一张起始牌。用过两次独特配合后，在同一条线里选一个长期分支。
const lines5=[
 ['错题回放','专注或挑战 → 同科复盘','重打上一张牌不花时段。也能把机会留到下次现场，让同科的一张牌免费又万能。',5,0,1,'错题本','安静自习','订正错题'],
 ['同桌接力','结伴 → 打出同伴牌','现场先挑搭档，再出结伴牌。接棒才算配合，熟人的牌不占时段，新朋友接棒后会更熟。',7,2,0,'同桌','同桌互讲','安静自习'],
 ['后程发力','休息 → 挑战','休息后，下一张挑战牌不占时段。现场也能付时段冲刺，多推一步，赶车时多用一分钟。',21,4,3,'跑道','闭眼十分钟','限时一套'],
 ['页边漫游','灵感 → 另两种牌','灵感能替任意步骤。集齐三种牌，补两张并返还一个时段。现场也能改拿一张指定的免费万能牌。',0,5,1,'速写','涂鸦页边','订正错题']
];
const evolutions=[
 [['一错两改','打成配合，再拿回那张复盘牌，免费打一次。'],['举一反三','重打或下次兑现时，可替任意步骤并多推进一格。']],
 [['双人自习','接来的同伴牌能替任意步骤，还能多推进一格。'],['六班轮值','打出接棒牌后，再请另一位同学帮忙。第二张免费。']],
 [['匀速长跑','蓄力打出挑战后，拿回一张免费的休息牌。'],['最后一棒','冲刺时再多推一格。赶车时改为冲刺只花 1～2 分钟。']],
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
 g.method={id:index,level:0,path:-1,pin:-1,results:[],recall:{},until:0,drills:0,manual:false,alt:false,nextCard:-1,links:[],clash:0,history:[],plays:0};
 g.deck.push(lineBase+index);
 g.plan.days=[];
 log('我习惯这样做',lines5[index][0]+' · '+lines5[index][2]);
}
function beginTurn(){
 g.flow={free:[],echo:-1,team:false,relay:-1,tag:[],burst:false,charge:false,done:false,assist:false,home:false,colors:[],any:-1};
 if(g.stage==='table'&&g.method.bookmark!=null){
  g.flow.bookmark=g.method.bookmark;
  delete g.method.bookmark;
 }
}
// 旧档将童年的起始牌经验也计入 xp。只在旧格式里扣掉这部分，空交的现场不算练习。
function schoolTraining(){
 const m=g.method;
 const carried=g.life?(g.life.uses?.[m.id]>=2?4:1):0;
 const plays=m.plays??Math.max(sum(m.results.map(r=>r.cards.length)),sum(g.xp)-carried);
 return {id:m.id,path:m.path,plays,links:m.links.length,wins:m.results.filter(r=>r.win&&r.linked).length,choices:m.results.filter(r=>r.move).length};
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
const knowsPartner=p=>g.friend[p]>=4||!!g.bonds[p]?.together;
// 现场先选做法，出到对应牌才兑现。候选由当前可见状态决定，不用随机数。
function fieldMoves(){
 const m=g.method,f=g.flow,o=g.table;
 if(g.stage!=='table'||!o||o.bust||f.done||f.team)return [];
 if(m.id===0)return g.week<14?[[0,'当场重打'],[1,'留给下次']]:[];
 if(m.id===1){
  const list=partnerList();
  if(!list.length)list.push(4);
  return list.slice(0,3).map((p,i)=>[i?p+1:0,names[p]+' · '+(knowsPartner(p)?'免费':'1 时段'),p]);
 }
 if(m.id===2)return [[0,'省时 · 免费'],[1,'冲刺 · 至少 1 时段']];
 // 不预览牌堆的随机顺序。提供一次定向取牌，换走两张随机牌和返还的时段。
 const pool=g.deck.filter(id=>!g.hand.includes(id)&&!g.spent.includes(id));
 const a=pool.find(id=>typeOf(id)===3)??pool[0];
 const b=pool.find(id=>typeOf(id)!==typeOf(a)&&(parseFx(cards[id].fx).e||0)>=0)??pool.find(id=>id!==a);
 return [[0,'抽两张 · 返 1 时段'],...[a,b].filter(id=>id!=null).map(id=>[id+1,cards[id].name,id])];
}
function selectedMove(options=fieldMoves()){
 return options.find(row=>row[0]===g.flow.move)??options[0];
}
function chooseFieldMove(i){
 if(!fieldMoves().some(row=>row[0]===i))return false;
 g.flow.move=i;
 return true;
}
function linkReady(id,target){
 const m=g.method,f=g.flow,t=typeOf(id),prev=g.spent.at(-1);
 if(!f)return false;
 if(m.id===0)return t===1&&[0,3].includes(typeOf(prev))&&g.priorSubject===target&&!f.burst;
 if(m.id===1)return f.relay===id&&!f.done;
 if(m.id===2)return t===3&&f.charge&&!f.burst;
 return f.colors.length===2&&!f.colors.includes(t)&&!f.burst;
}
function planMethod(id,target){
 const f=g.flow,m=g.method,t=typeOf(id),ready=linkReady(id,target);
 if(!f)return {};
 const echo=f.echo===id,ally=f.relay===id,call=m.id===1&&t===2&&!f.team;
 const choice=(ready||call)&&g.table?selectedMove():null;
 const move=choice?.[0]||0,rush=m.id===2&&ready&&move===1;
 const relay=call?(choice?.[2]??tableFriend()):-1;
 const saved=f.bookmark===target&&t!==4&&!f.free.includes(id);
 const free=!rush&&(f.free.includes(id)||saved||m.id===2&&ready);
 const favorite=g.table&&id===f.pin&&lv(id)>=2&&!g.spent.includes(id);
 const wild=saved||f.sketch===id||favorite||f.nextWild===true||f.any===id||(m.id===3&&(t===5||m.path===1&&f.colors.length===1&&t!==5))||
   (m.id===1&&ally&&m.path===0)||(m.id===0&&echo&&m.path===1);
 const force=rush?1+Number(m.path===1&&g.table.kind!==2):Number((echo||saved)&&m.id===0&&m.path===1||ally&&m.id===1&&m.path===0);
 return {ready,free,wild,force,echo,ally,move,saved,rush,call,relay,familiar:call&&knowsPartner(relay)};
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
 if(m.plays!=null)m.plays++;
 const mod=plan.method;
 if(mod.saved){
  f.redeemed=f.bookmark;delete f.bookmark;
  g.last+=' · 兑现上次的'+g.sub[f.redeemed]+'回放';
 }
 if(f.sketch===id)delete f.sketch;
 f.free=f.free.filter(k=>k!==id);
 if(plan.method.echo)f.echo=-1;
 if(f.any===id)f.any=-1;
 f.nextWild=false;
 if(plan.method.ally)f.relay=-1;
 if(m.id===0&&mod.ready){
  f.burst=true;
  if(mod.move===1){
   m.bookmark=plan.target;
   f.variation='给下次现场留了'+g.sub[plan.target]+'回放';
  }else{f.echo=prev;insertCard(prev,true);}
  if(m.path===0)insertCard(id,true);
  learnedPlay(f.variation||'取回了「'+cards[prev].name+'」');
 }else if(mod.call){
  f.team=true;f.relay=friendBase+mod.relay;f.invited=mod.move;
  insertCard(f.relay,mod.familiar);
  g.last+=' · '+names[mod.relay]+'递来「'+cards[f.relay].name+'」，打出才算接棒';
 }else if(m.id===1&&mod.ally&&!f.done){
  const p=id-friendBase;
  if(f.invited)f.variation='请'+names[p]+'接棒';
  const change=apply({['p'+p]:1});
  if(m.path===1){const q=partnerList().find(q=>q!==p);if(q!=null)insertCard(friendBase+q,true);}
  learnedPlay(names[p]+'接完这一棒'+(change?'，信任 +1':''));
 }else if(m.id===2){
  if(t===4&&!f.burst)f.charge=true;
  if(plan.method.ready){
   f.burst=true;f.charge=false;
   if(m.path===0)insertCard(g.spent.slice(0,-1).reverse().find(k=>typeOf(k)===4),true);
   if(mod.rush)f.variation='冲刺，用了 '+plan.ap+' 时段';
   learnedPlay(f.variation||'蓄力完成，挑战不占时段');
  }
 }else if(m.id===3&&!f.burst){
  if(t===5||f.colors.length)if(!f.colors.includes(t))f.colors.push(t);
  if(plan.method.ready){
   f.burst=true;
   let message;
   if(mod.move){
    f.sketch=mod.move-1;insertCard(f.sketch,true);
    f.variation=message='把「'+cards[f.sketch].name+'」画成免费万能牌';
   }else{
    g.t++;
    const pickTwo=shuffle(g.deck.filter(k=>!g.hand.includes(k)&&!g.spent.includes(k))).slice(0,2);
    for(const k of pickTwo)insertCard(k);
    message='三色成画，多一个时段，补入'+pickTwo.length+'张牌';
   }
   if(m.path===0)insertCard(g.spent.find(k=>typeOf(k)===5),true);
   learnedPlay(message);
  }
 }
 if(g.table)putOnTable(id,plan);
}
function partnerList(){
 const p=invitation()?.p;
 return [0,1,2,3,9].filter(x=>g.bonds[x].miss<=g.bonds[x].repaired).sort((a,b)=>(g.friend[b]+(b===p?6:0))-(g.friend[a]+(a===p?6:0)));
}
function assistFriend(){
 const list=partnerList().filter(knowsPartner);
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
 const {plays,wins,choices}=schoolTraining();
 return {打法:lines5[m.id][0],分支:evolutions[m.id][m.path]?.[0]||'未分支',留牌:cards[m.pin]?.name,实际出牌:plays,现场配合成功:wins,变招:choices,配合:m.links,现场:m.results,手动排课:m.history,考试:g.tests.map(t=>t.rows.map(r=>[r.sub,r.tactic]))};
}
