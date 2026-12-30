"use strict";
const familyLabel=()=>setupData.family.map((k,i)=>[households,atmospheres,budgets][i][k][0]).join('　·　');
function familyDrawScreen(){
 const [h,i,j]=setupData.family,x=households[h],a=atmospheres[i],q=budgets[j];
 backdrop(18+h);
 return `<main class="center"><section class="sheet origin">
 ${head('河岸中学　/　开学前一晚','你从怎样的家出发？',b('front','回首页','quiet'))}
 <div class="album"><div class="photo">${view(18+h)}<span>二月二十六日　·　家</span></div>
 <div class="letter"><small>生活　/　${x[2]}</small><h2>${x[0]}</h2><p>${x[1]}</p><div class="ink">${a[1]}</div><small>${x[5]}。</small></div></div>
 <div class="homedetails"><div><small>相处方式　·　信任 ${a[2]}　担心 ${a[3]}</small><b>${a[0]}</b><p>${a[4]}</p></div>
 <div><small>零钱　·　起初 ${q[1]} 元　每周 ${q[2]} 元</small><b>${q[0]}</b><p>${q[3]}</p></div></div>
 <div class="foot"><small>第 ${setupData.draws} 次抽取　·　生活、相处和零钱分别抽取。<br>直接入学，普通日子会按课表快进，遇到选择会停下。<br>${esc(setupData.name)} · ${combinations[setupData.combo].join('、')} · 轻故事。</small>
 <div class="pair">${b('roleSchool','姓名与天赋','quiet')}${b('reroll','再抽一次','quiet')}${b('acceptHome','自己选性格和课表','quiet')}${go('直接入学','schoolQuick')}</div></div></section></main>`;
}
function whyReview(i){
 const [name,,,tip]=hurdles[g.hurdles[i]];
 return g.sub[i]+' · '+name+'　选中'+g.sub[i]+'，'+tip+'。';
}
function advice(){
 const i=g.hurdles.findIndex(n=>n>=0);
 if(i===-1)return '';
 return `<div class="correction"><b>卷面订正</b>　${whyReview(i)}　掌握 +2.5，稳定 +5</div>`;
}
function planScreen(){
 backdrop(24);
 const {title,p,dm}=invitation(),plan=g.plan,days=plan.days,r=routes[g.route];
 const toggle=(a,x,i)=>button(a,i,x,'chip '+(plan[a==='pickSubject'?'main':'bed']===i?'picked':''));
 const whole=sum(days.map(daySlots))-(g.run.booking&&days.length?daySlots(Math.max(...days)):0);
 return `<section class="sheet planner">
 ${head('第 '+g.week+' 周　·　'+calendar(g.d).date+' 至 '+calendar(g.d+6).date,'这周，哪几天留给自己？',b('journal','看六科进度','quiet'))}
 <div class="tailchores"><b>出牌可用 ${whole} / 12 时段　·　亲自安排 ${days.length||Number(!!g.run.booking)} 天</b><div class="pair">${['全按课表','选三天','选六天'].map((x,i)=>button('planAll',i,x,'chip')).join('')}</div></div>
 <div class="schoolweek">${counts(7).map((_,i)=>{
  const d=g.d+i,c=calendar(d),here=days.includes(i),meet=i===crossOffset();
  const work=g.run.booking&&i===Math.max(0,...days);
  const why=work?(g.run.booking.id<3?'打工':'补课'):meet?names[p]+'来约':here?daySlots(i)+' 时段':'按课表';
  return button('dayPick',i,`<span>${c.week}　${c.short}</span><strong>${why}</strong><small>${meet?'放学后':exams[d]||c.holiday||(!here?g.sub[planEffect(i).first]:c.rest?'休息日':'上课日')}</small>`,'dcell '+(work?'taken':meet?'reserved':here?'picked':''),meet);
 }).join('')}</div>
 <div class="inknote">${r?r[0]+'　·　一起处理这件事，推进一章。':'这周没接长约。'}${g.stories[laneOf(p)]<4?b('longToggle',r?'不接长约':'接长期任务','chip'):''}</div>
 <div class="three">${plans.map(([n,t],i)=>button('pickStyle',i,'<strong>'+n+'</strong><small>'+t+'</small>','habit '+(i===plan.style?'on':''))).join('')}</div>
 <div class="tailchores"><div class="pair">${plan.style===1?'主攻':'先练'}　${g.sub.map((x,i)=>toggle('pickSubject',x,i)).join('')}</div>
 <div class="pair">${beds.slice(0,2).map(([n,h],i)=>toggle('pickBed',n+' '+h+'h',i)).join('')}</div></div>
 ${appointment()}<div class="pledge">${portrait(p)}<div><small>${caseDate()}　·　${title}　/　${names[p]}</small><b>${dm}</b></div>${b('pledge',g.crossPromise?'✓ 答应了 · 可改':'先答应下来',g.crossPromise?'gold':'quiet')}</div>
 <div class="foot"><small>课表日不出牌、不代赴约。关键事件会停下来。<br>${g.crossPromise?'守约会增进信任。临时有事，记得提前告诉对方。':'这次先不承诺也能去。记得想想要把五分钟留给谁。'}</small>${go('照这样过一周','confirmPlan')}</div>
 </section>`;
}
function sceneMessage(p,who,txt){
 return `<div class="incoming">${portrait(p)}<div><small>${who}</small><p>${txt}</p></div></div>`;
}
function meetingScreen(){
 const h=g.home,t=g.tests.at(-1),i=g.problem;
 backdrop(26);
 const intro=h.changed?'今天先听你说。下次考完，我们怎么聊会好一点？':h.worry>=53?'群里又有人晒分了。我知道不该比，可是……你自己心里有底吗？':atmos()[1].replace(/[「」]/g,'');
 return `<section class="eventstage"><div class="paper dialogue">
 <div class="speaker">${portrait(house()[6])}<b>${names[house()[6]]}</b></div><div class="words">
 ${line(t.title+'　·　'+t.total+' 分　/　自己想考 '+g.goal+'　家里想考 '+h.expect,'饭桌上，先说哪一件事？')}<p>「${intro}」</p>
 <small>卷面标记　·　${whyReview(i)}下次亲自打牌时可以订正。</small></div></div>
 ${options('familyAnswer',agreements.map(([n,,desc],j)=>[n,desc+(j===1&&h.style===3?' 这次要多费一番口舌。':'')]),'evopts')}
 <div class="hint">你们的约定会一直保留，直到下一次谈话。　·　家里信任 ${h.trust}　担心 ${h.worry}</div></section>`;
}
Object.assign(screens,{plan:planScreen,familyMeeting:meetingScreen});

function fiveMin(who){
 const [label,detail]=offerTalk(who),ok=liveTalks()&&g.spare&&!g.usedTalk&&(who!==-3||g.home.expect!==g.goal)&&(who!==-4||!g.home.advance&&moneyPerWeek()>=8);
 return `<div class="five">${button('speak',who,label,ok?'gold':'quiet',!ok)}<small>${detail}</small></div>`;
}
function socialBook(tab){
 const h=g.home,r=g.room,x=house(),a=atmos(),q=account();
 const ready=g.spare&&!g.usedTalk&&liveTalks();
 let html=`<div class="tabs">${Object.entries({home:'家里',peers:'朋友',room:'六班群',messages:'来信'}).map(([id,t])=>b(id,t,tab===id?'gold':'quiet')).join('')}</div>
 <div class="balance"><b>放学后　·　${g.spare*5} 分钟</b><span>${!liveTalks()?'这时先读读消息。':g.usedTalk?'本周已经聊过。冲突时还能用余下时间。':!ready?'每周首次连携能多省五分钟。':'本周可以留五分钟给一个人，也可以留着改约。'}</span></div>`;
 if(tab==='home'){
  html+=`<div class="atHome"><div class="pane">${view(18+h.house)}</div><div><small>${a[0]}　·　${h.changed?'一起有了新习惯':'家里的习惯'}</small><h3>${x[0]}</h3><p>${h.changed?'「以后，'+a[5]+'。」':a[1]}</p><small>${x[5]}。</small></div></div>
  <div class="two"><div class="habit"><b>信任 ${h.trust}　·　担心 ${h.worry}</b><small>${a[4]}周初担心达到65，压力 +6。信任至少65、担心不超过45，心情 +5。</small></div>
  <div class="habit"><b>${q[0]}　·　每周约 ${moneyPerWeek()} 元</b><small>${q[3]}家里想考 ${h.expect}，你想考 ${g.goal}。</small></div></div>
  <p>${h.accord<0?'模考后，你们有一次重新商量的机会。':'目前约好「'+agreements[h.accord][0]+'」。'+agreements[h.accord][2]}</p>
  <div class="three hometalk">${fiveMin(-1)}${fiveMin(-3)}${fiveMin(-4)}</div>
  <h3>家里的变化</h3>${h.notes.slice(0,8).map(([d,t,u,v])=>'<p>'+calendar(d).date+'　'+t+' <small>信任 '+u+'　担心 '+v+'</small></p>').join('')||'<p>'+x[1]+'</p>'}`;
 }else if(tab==='peers'){
  html+='<p>一起完成一章故事或应邀去帮忙，就有一份人情。信任到4可求助。留着人情，几周后也许能一起做件新鲜事。</p>'+b('share','到放学街约朋友','quiet');
  html+=pals.map(([p,n,w,,help])=>{
   const y=g.bonds[p],missing=y.miss-y.repaired;
   return `<div class="friendrow">${portrait(p)}<div><b>${n}　·　信任 ${g.friend[p]}　人情 ${y.credit}</b><p>${w}</p><small>一起做过 ${y.together} 件事　·　${missing?'未说开的失约 '+missing+' 次':y.repaired?'已和好 '+y.repaired+' 次':'可求助　'+help}</small></div>${fiveMin(p)}</div>`;
  }).join('');
 }else if(tab==='room'){
  html+=`<div class="atHome"><div class="pane">${view(24)}</div><div><small>高三六班　·　${r.relay} 次接力</small><h3>发言分量 ${r.voice}　互助 ${r.mutual}</h3><p>${r.voice>=44&&r.mutual>=44?'有人愿意接你的班。留五分钟就能协调一次接力。':'两项都到44，可以请同学代你赴约，自己赶回家。'}</p></div></div>
  ${fiveMin(-2)}
  ${b('album','翻开六班黑板报','quiet')}<h3>我们一起做过的决定</h3>${[...g.cases].reverse().map(y=>'<p><b>'+y.title+'</b>　'+y.choice+'<small>'+y.lines.join(' ')+'</small></p>').join('')||'<p>还没有人发起讨论。放学时留意群里的消息。</p>'}`;
 }else{
  html+=`<div class="inbox">${g.notes.map(([d,p,t,privateMsg])=>sceneMessage(p,calendar(d).date+'　·　'+(privateMsg?'私信':'六班群')+'　'+names[p],t)).join('')||'<p>还没收到消息。去「朋友」找人聊聊，或把五分钟留到有需要的时候。</p>'}</div>`;
 }
 popup('这五分钟，留给谁？',html,'lettersbook');
}
function graduationNotes(){
 const x=collectMessages();
 return `<div class="messagesEnd"><small>${x.goal}　·　自选日 ${g.activeDays.length} 天　·　现场出牌 ${g.method.results.length} 次　·　照课表 ${g.clocked.length} 天　·　订正 ${g.breakthroughs.length} 次</small>
 <p><b>家里</b>　${x.family}</p><p><b>${names[x.p]}</b>　${x.friend}</p><p><b>六班群</b>　${x.group}</p></div>`;
}
