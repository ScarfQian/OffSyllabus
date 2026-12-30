"use strict";
let shopSubject=0;
const streetTabs={shop:'小店',jobs:'打工',course:'补课',share:'约朋友',ledger:'书包和账本'};
function itemArt(i){
 if(i!==1)return art(goods[i][2]);
 return '<svg class="object" viewBox="0 0 32 32" aria-hidden="true" shape-rendering="crispEdges"><path fill="#563b32" d="M3 11h6v3h4v-3h5v3h3v2h4v2h4v2h2v5h-2v1H2V15h1z"/><path fill="#ba5135" d="M4 12h4v3h5v2h4v-4h1v3h2v1h3v2h4v1h2v2H3v-6h1z"/><path fill="#f6c363" d="M4 16h3v2h4v1h3v-1h3v2h-3v1h-4v-1H6v-1H4z"/><path fill="#fffae7" d="M3 23h26v1h-3v1H4zM13 15h4v1h-4zM16 17h4v1h-4zM19 19h4v1h-4zM23 21h5v1h-5z"/><path fill="#976246" d="M5 26h7v1H5zm12 0h11v1H17z"/></svg>';
}
function needWages(i){return g.run.way===2&&i===g.run.wish?Math.max(0,price(i)-g.run.fromWork):0;}
function wishLine(){
 const s=g.run,n=goods[s.wish][0],left=price(s.wish)-g.c;
 if(hasThing(s.wish))return n+' 已收入书包';
 const cost=s.way===2?'兼职存款 '+s.fromWork+' / '+price(s.wish)+' 元':left>0?'还差 '+left+' 元':'已经攒够啦';
 return '心愿 · '+n+'　'+cost;
}
function street(tab='shop',info=''){
 const s=g.run,book=s.booking,booking=bookingTime(),can=booking||g.stage==='place';
 const msg=can?(booking?'选一项替换本周最后一个自选日。没选日期就安排在今天。':'今天出门做一件事，会用掉整个放学时段。'):'周初可以提前安排，也可等选地点时出发。';
 const mast=`<div class="shopmast">${view({shop:33,jobs:34,course:30,share:16,ledger:32}[tab])}<div><small>${ways[s.way][0]}　/　这周已安排 ${streetCount()+Number(!!book)+Number(g.stage==='outing'&&!s.session.done)} / 2 次</small><b>零钱　¥ ${g.c}</b><span>${wishLine()}</span></div></div>`;
 let html=`<div class="tabs">${Object.entries(streetTabs).map(([key,label])=>b(key,label,tab===key?'gold':'quiet')).join('')}</div>${mast}
 ${info?'<p class="receipt">'+info+'</p>':''}
 ${book?'<div class="booking">已约 '+calendar(booking?g.d+Math.max(0,...g.plan.days):book.day).short+' '+outName(book.id)+'　'+(booking?b('cancelBooking','取消预约','quiet'):'到那天再结算')+'</div>':''}`;
 if(tab==='shop'){
  html+=`<div class="shelf">${goods.map(([name,normal,icon,note],i)=>{
   const owned=hasThing(i),f=price(i),status=owned?'已拥有':!onStreet()?'只看看':needWages(i)?'还需工钱 '+needWages(i)+' 元':i>=4&&(g.bought||!['place','hand'].includes(g.stage))?g.bought?'今天已买':'出牌日购买':f>g.c?'差 '+(f-g.c)+' 元':'';
   return `<article>${itemArt(i)}<div><small>${s.wish===i?'我的心愿':i>=4?'今日用品':normal!==f?'市集特价':'可收藏'}</small><b>${name}　¥${f}</b><p>${note}</p></div>${button('purchase',i,status||'买下',status?'quiet':'gold',!!status)}</article>`;
  }).join('')}</div><small>长期物品各买一次。当天用品每天限买一件，在选地点或出牌时购买。日常消费先花普通零钱。${s.way===2?'「靠自己」模式中，心愿只能用还没花掉的兼职工资购买。':''}</small>`;
 }else if(tab==='share'){
  html+=`<p>每周能约一人。信任达到2或一起做过事，就能发出邀请。下周挑岔路时记得赴约。花钱不会替你解释先前的失约。</p>
   <div class="shelf invitations">${sharedPlans.map(([p,title,cost,what],i)=>{
    const off=sharedStatus(i);
    return `<article>${portrait(p)}<div><small>${names[p]} · 信任 ${g.friend[p]}</small><b>${title}　¥${cost}</b><p>${what}</p></div>${button('askFriend',i,off||'约一次',off?'quiet':'gold',!!off)}</article>`;
   }).join('')}</div><div class="pair">${b('peers','去找朋友聊聊','quiet')}${b('threads','看看还有哪些后续','quiet')}</div>`;
 }else if(tab==='ledger'){
  html+=`<p>累计工资 ¥ ${s.profits}　·　还存着 ¥ ${s.fromWork} 工钱　${g.week<=14?'·　下周零花约 ¥ '+moneyPerWeek():''}</p>
  <div class="bagline">${s.bought.map(i=>'<div>'+itemArt(i)+goods[i][0]+'</div>').join('')||'书包里还有位置。'}</div>
  <div class="receipts">${[...s.transactions,[1,'出门时',s.beginMoney,s.beginMoney]].map(([d,label,v,bal])=>`<div><span>${calendar(d).short}</span><b>${label}</b><em>${v>=0?'+':''}${v}</em><span>余额 ${bal}</span></div>`).join('')}</div>`;
 }else{
  const work=tab==='jobs';
  html+=`<p>${msg} 每周至多两次。${work?'同一家每多做一次，下次多3元，最多加9元。加单多挣6元，另耗6精力，压力 +4。':'到场亲自答题。没答对，可以在之后的手牌里用复盘补回来。掌握达到65和80后，增益会递减。'}</p>
  ${work?'<small>精力低于25或压力达到72，出牌时掌握和稳定的收益会减少。考试看休息后的状态，精力低于48或压力超过45会影响发挥。</small>':''}
  ${work?'':'<div class="pair topics">'+g.sub.map((n,i)=>button('courseSubject',i,n+' '+g.k[i],'chip '+(shopSubject===i?'picked':''))).join('')+'</div>'}
  <div class="shoplist">${(work?jobs:lessons).map((x,i)=>{
   const id=i+(work?0:3),off=canGo(id),cost=work?wages(i):lessonCost(i);
   return `<article><div class="storepic">${view(work?x[3]:x[2])}</div><div>
    <small>${work?'已经做过 '+s.job[i]+' 班　/　'+x[4]+' +2　精力 −'+x[2]:g.sub[shopSubject]+'　/　精力 −10'}</small><b>${x[0]}　${work?'挣 '+cost+' 元':cost?'¥ '+cost:'免费'}</b>
    <p>${work?x[5]:x[3]}${work?'':i===0?(rising(2)?' 本周多1掌握。':'')+(has(25)?' 带着题去，另加0.8掌握。':''):''}</p></div>
    ${button('reserve',id,off||(booking?'约这次':'现在去'),off?'quiet':'gold',!!off)}</article>`;
  }).join('')}</div>`;
 }
 popup('放学街　/　'+currentNews()[0],html,'streetbook');
}
function shiftChoices(o){
 return [0,1].map(i=>{
  const p=shiftPreview(o,i),title=o.task[i?4:1];
  if(p.blocked)return [title,'精力不够，还差 '+round(p.cost-g.e)+' 点。可以按时收工。',true];
  const what=i?o.task[5]:'加单，精力另减6，压力 +4';
  const next='睡后精力 '+p.rested+'，压力 '+p.pressure;
  return [title+' · 实收 '+p.income+' 元',what+' · '+next,false];
 });
}
function outingScreen(){
 const s=g.run,o=s.session,{id,task,topic,q}=o,work=id<3,school=work?jobs[id]:lessons[id-3];
 backdrop(work?school[3]:school[2]);
 const title=outName(id),intro=work?'放学打工　·　'+jobs[id][4]+' +2　·　基础工钱 '+o.base+' 元':'放学补课　·　'+g.sub[topic]+'　/　'+(o.cost?'费用 '+o.cost+' 元':'校内免费');
 const opts=o.done?[]:work?shiftChoices(o):q.order.map(i=>[quickBank[q.index][2+i],'选这个答案',false,i]);
 return `<section class="eventstage outstage"><div class="sheet outingpaper">
 ${head(intro,title,art(work?[3,6,13][id]:[9,7,5][id-3]))}
 <p>${o.done?o.result:work?task[0]:quickBank[q.index][1]}</p>
 <small>${o.done?o.effect:work?'这班用 '+jobs[id][2]+' 精力。今晚「'+beds[g.plan.bed][0]+'」，睡 '+beds[g.plan.bed][1]+' 小时。':'回答后会讲解思路。不会用掉课间小题的机会。'}</small></div>
 ${o.done?'<div class="foot">'+b('ledger','查看账本','glass')+go('按计划休息','outNext')+'</div>':options('doOuting',opts,'evopts')}</section>`;
}
screens.outing=outingScreen;
function appointment(){
 const s=g.run,o=s.booking,d=g.d+Math.max(0,...g.plan.days);
 return `<div class="afterclass"><div><b>${o?calendar(d).date+' · '+outName(o.id)+(o.id>=3?'　'+g.sub[o.topic]:''):'放学街　·　想换个下午？'}</b><small>${o?'替换这天的自习。到场时结算，计划变更会随最后一个自选日移动。':'可以约一班兼职或补课。用掉一个出牌日，每周最多两次。'}</small></div>
 <div class="pair">${o?b('cancelBooking','取消预约','quiet'):b('jobs','打工','quiet')+b('course','补课','quiet')}${b('shop','逛小店','quiet')}</div></div>`;
}
function errands(){
 return g.week<=14?`<div class="alternatives"><b>也可以把今天留给自己</b><span>${g.run.booking?'已约 '+calendar(g.run.booking.day).short+' '+outName(g.run.booking.id)+'，另算一次放学安排。':'打工或补课会占用今天的放学时间。'}</span><div class="pair">${b('jobs','打工','glass',streetCount()+Number(!!g.run.booking)>=2)}${b('course','补课','glass',streetCount()+Number(!!g.run.booking)>=2)}${b('shop','去逛街','glass')}</div></div>`:'';
}
