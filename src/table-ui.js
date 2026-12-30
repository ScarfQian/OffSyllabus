"use strict";
function methodPicker(){
 backdrop(1);
 const d=setupData,match=matchOf[d.temper],last=d.method;
 return `<main class="center"><section class="sheet pickline">
 ${head('开学手记　/　'+natures[d.temper][0]+'的你','碰上难题，习惯从哪儿下手？',b('profile','再想想性格','quiet'))}
 <p>先选一套。每次现场出牌前都能改做法，出到关键牌才确定。打成两次配合，周末再选一个进阶方向。</p>
 <div class="linegrid">${lines5.map(([name,rule,body,icon],i)=>button('chooseMethod',i,`<div class="illus">${art(icon)}<span>${i===last?'上次的选择':i===match?'合你的性格':'0'+(i+1)}</span></div>
 <div class="linedetail"><h2>${name}</h2><b>${rule}</b><p>${body}</p><small>带上「${cards[lineBase+i].name}」</small></div><div class="linepick">就用这一套　→</div>`,'methodopt tone'+i+(i===match?' preferred':''))).join('')}</div>
 <div class="foot"><small>以后翻开顶栏的打法名，就能看到进阶和打过的配合。</small><b>${households[d.family[0]][0]}　·　${ways[d.way][0]}</b></div>
 </section></main>`;
}
function styleBook(){
 const m=g.method,line=lines5[m.id],e=evolutions[m.id],records=m.results;
 const practice=schoolTraining();
 popup('我的打法　/　'+line[0],`<div class="lineintro">${art(line[3])}<div><h3>${line[1]}</h3><p>${line[2]}</p><small>${natures[g.run.temper][0]} · ${natures[g.run.temper][1]}</small></div></div>
 <h3>打成 ${m.level} 次　·　${m.path<0?m.level>=2?'周末可进阶':'再来 '+(2-m.level)+' 次进阶':e[m.path][0]}</h3>
 <div class="two">${e.map(([t,d],i)=>'<div class="habit '+(m.path===i?'on':'')+'"><b>'+t+'</b><p>'+d+'</p></div>').join('')}</div>
 <h3>现场怎么变招</h3><p>${moveRules[m.id]}</p>
 <small>实际出牌 ${practice.plays} 张 · 现场变招 ${practice.choices} 次 · 做成并配合 ${practice.wins} 次${m.bookmark!=null?' · 下次现场留给'+g.sub[m.bookmark]+'一次回放':''}</small>
 <p>起手优先带上「${cards[giftId()].name}」。进阶后，从牌组里随机带来一张${types[line[5]]}牌，也可能是固定学科的专题。暂存的牌不会自动取回。现场做成一件事，同时打出招式，就有机会收到「${lineScene().title}」的来信。</p>
 <label class="setpin"><b>下次起手总想留一张……</b><select id="pinCard">${[-1,...g.deck].map(i=>'<option value="'+i+'" '+(i===m.pin?'selected':'')+'>'+(i<0?'随手抽一张':types[typeOf(i)]+' · '+cards[i].name+' · 已用 '+g.xp[i]+' 次')+'</option>').join('')}</select></label>
 <small>留牌占一个手牌位置。练到二级后，每场第一次打出这张牌能代替任意步骤。更换在下一手生效。</small>
 <h3>${house()[0]}　·　${helpHome[g.home.house]}</h3><p>家里信任达到45，或一起做过家事，就能请他们帮忙。朋友信任达到4或有共同经历，可以花5分钟请对方递一张不占时段的万能牌。一场只请一方。失约要先解释。</p>
 <p>配合和目标都完成后，接下来7天的普通课表会沿用这套办法。打成配合的科目可以在考试时回想这件事。${carryDays()?'这次到 '+calendar(g.method.until).date+'。上课时会多练两科。':''} </p>
 <h3>一起做成 ${records.filter(x=>x.win).length} / ${records.length} 件事</h3>
 ${records.slice().reverse().map(x=>'<p><b>'+calendar(x.day).date+'　'+nodeByKey(x.key).title+'</b>　'+(x.bust?'没赶上':x.extra?'多做了一段':x.win?'完成':'提前收工')+'<small>'+challenges[x.kind]+' · '+(x.cards.map(t=>cards[t].name).join(' → ')||'没出牌')+(x.help?'　·　'+x.help:'')+(x.move?'　·　'+x.move:'')+(x.redeemed?'　·　兑现'+x.redeemed+'回放':'')+'</small></p>').join('')}
 <div class="foot">${b('deck','调整牌组','quiet')}${b('close','回到今天','gold')}</div>`);
}
function evolveScreen(){
 const m=g.method,l=lines5[m.id];backdrop(7);
 return `<section class="sheet pickline evolve">${line('第 '+g.week+' 周　/　'+l[0]+' · 已配合 '+m.level+' 次','后来，我有了自己的诀窍')}
 <div class="lineintro">${art(l[3])}<div><b>${l[1]}</b><p>${l[2]}</p></div></div>
 <div class="linegrid">${evolutions[m.id].map(([n,d],i)=>button('evolve',i,`<div class="linedetail"><small>分支 0${i+1}</small><h2>${n}</h2><p>${d}</p></div><div class="linepick">选这个诀窍　→</div>`,'methodopt tone'+(i+1))).join('')}</div><p>这个选择会跟你到毕业，原来的配合依然有效。</p></section>`;
}
function forecastStrip(){
 const s=g.run,m=g.method,first=s.options[0],q=dispatches[first.id],news=currentNews(),book=s.booking;
 const choice=m.alt?'回到原来的路':m.collision?'多看一条路':'换条路';
 const btn=(a,t,on)=>b(a,t,on?'gold':'glass');
 return `<div class="forecast"><div class="fperson">${portrait(q.p)}<div><b>${caseDate()}　${m.alt?'回应后选想做的事':m.collision?'两件事撞期 · 回应后选一件':names[q.p]+' · '+q.title}</b><small>${first.reason}　/　${news[0]} · ${news[1]}</small></div></div>
 <div class="ftools">${btn('alter',choice,m.alt)}${btn('manual',m.manual?'已选排课':g.plan.days.length?'排课 '+g.plan.days.length+' 天':'排课',m.manual)}${book?b('cancelBooking','取消 · '+outName(book.id),'gold'):btn('jobs','打工')+btn('course','补课')}${!m.alt&&!m.collision?btn('early',m.promise?'已答应':'先答应',m.promise):''}</div></div>`;
}
function quickScene(){
 const m=g.method,k=g.run.kind;
 return `<div class="whisper"><b>${m.direct?'这次只聊天':challenges[k]+'　·　'+['按提示依次出牌','你来分配，家里和同学都需要你','留意时间，赶在末班车前做完'][k]}</b>${b('direct',m.direct?'一起出牌':'只聊天','glass')}</div>`;
}
// 由 main 的统一按钮分派调用。变招只修改预选项，结算仍在出牌或交卷时进行。
function schoolMove(i){
 if(g.stage==='table')return chooseFieldMove(i);
 if(g.stage==='exam')return chooseExamPlay(i);
 return false;
}
const moveRules=[
 '同一科先专注或挑战，紧接着复盘。可立即免费重打上一张，或只在下次现场，让同科的非休息牌免费又万能一次。若没再出牌，机会作废。',
 '先挑人，再出结伴牌。打出递来的同伴牌才算配合，信任加 1。信任达到 4 或有过共同经历，接棒免时段。失约要先解释。',
 '先休息再挑战。选省时，挑战不花时段。选冲刺，至少花 1 时段，多推 1 格。赶车时省时用 2～3 分钟，冲刺用 3～4 分钟。进阶「最后一棒」能缩短冲刺时间。',
 '先打灵感，再出两种不同于灵感、彼此也不同的牌。可以从余牌补两张并返还 1 时段，或指定一张免费万能牌，放弃补牌和返时。换手后可选牌也会变。'
];
function fieldMoveStrip(){
 const f=g.flow,m=g.method,o=g.table,options=fieldMoves(),choice=selectedMove(options);
 if(o.bust)return '';
 const saved=f.bookmark!=null?'上次留下 · '+g.sub[f.bookmark]+'非休息牌可免费万能一次。':'';
 let hint='';
 if(f.done)hint=f.variation||'已配合 · '+g.sub[f.mark]+'，完成目标能带回课堂。';
 else if(m.id===0){
  const next=[0,3].includes(typeOf(g.spent.at(-1)))?'接「'+g.sub[g.priorSubject]+'」复盘。':'先专注或挑战，紧接同科复盘。';
  hint=next+(choice?.[0]?'放弃重打，下次现场同科免费万能一次。':'上一张免费重打。');
 }else if(m.id===1){
  if(f.team)hint=g.hand.includes(f.relay)?'接着打「'+cards[f.relay].name+'」完成配合，信任 +1。':'同伴牌已换走，下次再接棒。';
  else{
   const card=cards[friendBase+choice[2]];
   hint='出结伴牌后打「'+card.name+'」· '+types[card.type]+'。熟人接棒免时段。';
  }
 }else if(m.id===2){
  const rush=choice?.[0],bus=o.kind===2,fast=m.path===1;
  hint=(f.charge?'下一张挑战':'先休息，再挑战')+(rush?'多推 '+(fast&&!bus?2:1)+' 格':'免时段')+
   (bus?'，用 '+(rush?fast?'1～2':'3～4':'2～3')+' 分钟。':'。');
 }else{
  const next=f.colors.length?'已出'+f.colors.map(t=>types[t]).join('、')+'，再凑 '+(3-f.colors.length)+' 种新牌。':'灵感开头，再出两种不同牌。';
  hint=next+(choice?.[0]?'指定牌免费万能，不返时段。':'可放弃补牌返时，改拿一张免费万能牌。');
 }
 return `<div class="fieldMoves${options.length?'':' resolved'}">
  <div><b>${options.length?'可选 · 出牌前能改':lines5[m.id][0]}</b> ${saved}${hint}</div>
  ${options.length?'<div class="moveOptions">'+options.map(([i,t])=>button('schoolMove',i,(i===choice[0]?'✓ ':'')+t,i===choice[0]?'picked':'')).join('')+'</div>':''}
 </div>`;
}
function tablePreview(id,plan){
 const v=impact(id,plan),o=g.table;
 if(o.kind===0)return o.step===o.seq.length?'已完成 · 可练牌':v.add?'往前 '+v.add+' 步':'只练牌';
 if(o.kind===1)return (o.side?'家里':names[invitation().p])+' +'+Math.min(o.goals[o.side]-o.scores[o.side],v.add)+' 格';
 const late=o.risk+v.lo>o.limit?'会晚点':o.risk+v.hi>o.limit?'可能晚点':'';
 const time=v.lo===v.hi?(v.lo<0?'省 1':'0'):v.lo+'～'+v.hi;
 return '+'+v.add+' 格 · '+time+' 分'+(late?'<strong class="tooLate">'+late+'</strong>':'钟');
}
function stepNames(n){
 return ({patient:['对页码','找分歧','重算'],reread:['读条件','换个画法','比答案'],othermic:['试音','开口','递话筒'],proof:['找错因','试讲','改板书'],margin:['定起点','画走向','补站名'],invent:['听底噪','剪片头','再放一遍']})[n.key]||['理思路','试一遍','收尾'];
}
function targetBoard(o,n){
 if(o.kind===0){
  const tip=o.step>=o.seq.length?'串起来了！':types[o.seq[o.step]]+'牌，或万能牌';
  return `<div class="targets sequence ${o.seq.length>3?'longseq':''}">${o.seq.map((t,i)=>`<div class="step ${o.step>i?'won':o.step===i?'aimed':''}"><small>${o.step>i?'✓ ':o.step===i?'现在 · ':''}${o.labels?.[i]||stepNames(n)[i]||'再检查'}</small><b>${types[t]}</b></div>`).join('<em>→</em>')}<div class="targettext"><b>${tip}</b><small>打别的牌也能练习，不会退步。</small></div></div>`;
 }
 if(o.kind===1){
  const home=g.week===1?house()[3]:homeCalls4[g.run.homeTopics.at(-1)];
  return `<div class="targets split">${[names[n.p], '家里'].map((who,i)=>button('side',i,`<div><b>${o.side===i?'▶ ':''}${who}　${o.scores[i]} / ${o.goals[i]}</b>　${o.seq[i]===2?'结伴':types[o.seq[i]]+'或结伴'}多一格</div><small>${i?home:n.acts[Number(o.choice>0)][0]}</small>`,'splitbtn '+(o.side===i?'aimed':''))).join('')}<div class="targettext"><b>点一边，再出牌</b><small>每满一边，都有回报。</small></div></div>`;
 }
 return `<div class="targets bus ${o.limit-o.risk<=1?'danger':''}"><div><b>离发车还有 ${Math.max(0,o.limit-o.risk)} 分钟</b><div class="minutes">${counts(o.limit).map((_,i)=>'<i class="'+(i>=o.risk?'left':'')+'"></i>').join('')}</div></div>
 <div><b>${o.bust?'错过了车':o.points+' 格 · '+(o.points>=6?'额外回报':o.points>=4?'能收工了':'还差 '+(4-o.points)+' 格')}</b><small>满 4 格完成，满 6 格再加一份。</small></div>
 <div class="targettext"><b>${o.note||(o.limit===4?'下雨绕路，只剩 4 分钟。':o.limit===5?'放学晚了，只剩 5 分钟。':'用时超过 6 分钟会错过车。')}</b><small>免时段也算路上的时间。休息省 1 分钟。晚点失去现场奖励，压力 +5。</small></div></div>`;
}
function tableScreen(){
 const n=invitation(),o=g.table,m=g.method,l=lines5[m.id],f=g.flow,p=assistFriend(),won=completeNow(),bust=o.bust;
 const h=assistOpen(true),a=assistOpen(false),last=g.spent.at(-1);
 backdrop(n.scene);
 const ctrl=o.assist?'<span>帮手　'+o.assist+'</span>':button('assist',1,h?helpHome[g.home.house]:'家里 · 需信任45或帮过忙','glass',!h)+button('assist',0,names[p]+(a?' · 5分钟换万能牌':!g.spare?' · 需要5分钟':' · 需信任4或一起做过事'),'glass',!a);
 const spare=!!g.t&&!!g.refresh&&!bust;
 const label=bust?'接受晚点':won?o.kind===2&&o.points<6?'现在收手':'完成这件事':'先做到这里';
 const note=f.done?'✓ '+l[0]+' · '+g.sub[f.mark]:l[1]+(m.id===3&&f.colors.length?' · '+f.colors.length+'/3':'');
 const j=g.hurdles[g.sel],status=j>=0?g.sub[g.sel]+' · '+hurdles[j][3]:g.spent.length?'上一张 · '+cards[last].name:'通用牌练哪科？';
 return `<section class="surface tabledesk">
 <div class="taskname">${portrait(n.p)}${line(challenges[o.kind]+'　/　'+n.title,n.acts[Number(o.choice>0)][0])}<div class="timechips"><b>${g.t}</b> 时段 <span>${l[0]}　·　${m.path>=0?evolutions[m.id][m.path][0]:'配合 '+Math.min(2,m.level)+'/2'}</span></div></div>
 ${targetBoard(o,n)}
 <div class="deskrow"><div class="minis">${g.sub.map((s,i)=>button('subject',i,s+(g.hurdles[i]>=0?' ●':''),'minisub '+(i===g.sel?'aimed':''),false,s+'　掌握 '+g.k[i]+'，稳定 '+g.r[i])).join('')}</div><span>${status}</span>
 ${b('redraw','换手牌 × '+g.refresh,'glass',!spare)}</div>
 <div class="deskrow helpers"><b>${note}</b><div class="ftools">${bust?'已经晚点，先回去吧。':ctrl}</div></div>
 ${fieldMoveStrip()}
 <div class="hand tabletop">${g.hand.map(id=>cardFace(id)).join('')||'<div class="emptyhand">手里没有牌了，可以换牌或收工。</div>'}</div>
 <div class="foot"><div class="deskfeedback">${g.spent.length||o.assist?g.last:'左上角是时段消耗。完成目标并打成配合，能带回课堂用 7 天。'}</div>${b('bank',label+'　→','gold main')}</div></section>`;
}
function examPlayRow(k,focus){
 if(k<0||focus<2)return '';
 const opts=examCards(k),s=g.sub[examOrder[k]];
 if(opts[3][5])return '<div class="examPlan"><span>'+s+'还没练过专题，偏重时会冲刺。</span></div>';
 const current=examTactic(k),other=current===2?3:2;
 const describePlay=i=>(i===2?'冲刺':'回想')+' +'+opts[i][3]+' · 波动 ×'+opts[i][4];
 return '<div class="examPlan"><span>'+s+'用 2 专注 · '+describePlay(current)+'</span>'+
  button('schoolMove',k,'改用'+describePlay(other),'examSwap')+'</div>';
}
function pairedExam(){
 backdrop(13);
 const x=g.exam,focus=focusBudget();
 return `<section class="sheet testdesk">${head('河岸中学　/　'+(g.d===100?'最后一场':'校内练习'),exams[g.d]+'，把时间留在哪一科？',pill('每天 '+focus+' 点专注'))}
 <p>每行两科共享专注。点一科偏重，再点取消。${focus===1?'每行只够核对一科。':(focus===2?'另一科只保基础。':'另一科仍能核对。')+'留空就两科都核对。有现场回忆或专题时，可在回想和冲刺之间切换。加成按百分制，波动越小越稳。'}</p>
 ${[0,1,2].map(row=>`<div class="examrow"><div><b>第 ${row+1} 天</b><small>${x.picks[row]===-1?(focus===1?'保基础':'平分'):'偏重'+g.sub[examOrder[x.picks[row]]]}</small></div>${[row*2,row*2+1].map(k=>{
   const s=examOrder[k],opts=examCards(k),t=examTactic(k),better=opts[3][5]?opts[2]:opts[3];
   return button('prioritize',k,`<strong>${g.sub[s]}</strong>　${opts[t][0]}<small>掌握 ${g.k[s]}　稳定 ${g.r[s]}　·　${focus===1?'保基础或核对':t===1?'可选 · '+better[1].replace('用练过的专题找突破口','已有专题'):opts[t][1]}</small>`,'examfocus '+(x.picks[row]===k?'aimed':''));
 }).join('')}</div>${examPlayRow(x.picks[row],focus)}`).join('')}
 <div class="foot"><small>${focus===1?'精力或健康不足会降低专注。':'集中突破用 2 点，剩余专注优先给另一科核对。'}　分数与录取仅供游戏。</small>${go('按这个安排交卷','handIn')}</div></section>`;
}
Object.assign(screens,{table:tableScreen,evolve:evolveScreen,exam:pairedExam});
