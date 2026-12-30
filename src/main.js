"use strict";
let startingJourney=false;
const key='offsyllabus-v1-',modal=$('modal');
let mode='front',slot=0,setupData={},music=false,persist=true,toastTimer;
const slots=[0,1,2].map(i=>{
 try{const file=JSON.parse(localStorage.getItem(key+i));return file?.v===10?file:null;}
 catch{persist=false;return null;}
});
function toast(t){
 $('toast').textContent=t;$('toast').classList.add('show');clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2700);
}
function save(){
 if(!g||mode!=='play'||slot<0)return;
 g.saved=Date.now();slots[slot]=g;
 try{localStorage.setItem(key+slot,JSON.stringify(g));keepTicket();}
 catch{if(persist)toast('浏览器不允许写入。进度仅在此窗口有效。');persist=false;}
}
function newest(){return slots.map(x=>x?.saved||0).reduce((a,t,i)=>t>(slots[a]?.saved||0)?i:a,0);}
function slotLabel(s){return s.stage==='journey'?sceneFor(s.life).chapter:s.stage==='end'?'高三 · 离校':'高考百日 · 第 '+s.d+' 天';}
function openSlot(i){
 startingJourney=false;
 g=slots[i];ensureProfile(g.life||g);slot=i;mode='play';modal.close();save();render();
}
function newGame(i){
 if(startingJourney===true)return registerChild(i);
 if(startingJourney){
  slot=i;rideAgain(startingJourney);
  startingJourney=false;modal.close();mode='play';save();render();return;
 }
 const seed=replayPending?.seed??((Date.now()^Math.floor(Math.random()*1e9))>>>0);
 const offer=[seed%8,8+Math.floor(seed/100)%8,16+Math.floor(seed/10000)%8];
 setupData={known:pastChoices(),temper:seed%5,way:0,wish:Math.floor(seed/10)%4,keeps:-1,family:familyDraw(seed),draws:1,combo:0,dorm:false,name:'江禾',goal:550,seed,mem:0,offer,trait:offer[0]};
 if(replayPending)Object.assign(setupData,replayPending);
 const same=!!replayPending;
 replayPending=null;
 if(!same)return registerSchool(i);
 slot=i;mode='family';modal.close();render();
}
function setupValues(){
 if(mode!=='setup'||!$('player'))return;
 Object.assign(setupData,{combo:+$('combo').value,dorm:!!+$('dorm').value,name:roleName($('player').value),goal:Math.round(clamp(+$('goal').value||550,640,200))});
}
function popup(title,html,cls='',keep=false){
 const top=keep?modal.scrollTop:0;
 modal.className=cls;
 modal.innerHTML=`<div class="pophead"><h2>${title}</h2>${b('close','关闭　×','quiet')}</div><div class="popbody">${html}</div>`;
 if(!modal.open)modal.showModal();modal.scrollTop=top;
}
function saves(choose=false){
 if(!choose){startingJourney=true;replayPending=null;}
 popup(typeof startingJourney==='object'?'同一个开局 · 另选一本日记':'三本日记',`<p>${persist?'每次决定后自动保存。请用同一浏览器、同一路径打开。':'当前浏览器没有持久存档权限，关闭窗口可能丢失进度。'}</p>`+
 slots.map((s,i)=>`<div class="slot"><b>${idx(i)}</b><div>${s?esc(s.name)+'　·　'+slotLabel(s)+'<small>'+(s.stage==='journey'?esc(households[s.life.family[0]][0]):s.sub.slice(3).join(' / '))+'　'+new Date(s.saved).toLocaleString('zh-CN')+'</small>':'空白日记'}</div>
 ${s&&!choose?button('load',i,'继续','quiet'):''}${button(s?'overwrite':'create',i,s?'另开一局':choose&&!startingJourney?'高三开局':'从一年级开始',s?'quiet':'gold')}</div>`).join(''),'compact');
}
function help(){
 if(mode==='front'||(mode==='play'&&g.stage==='journey'))return travelGuide();
 popup('怎样走过这100天',`<div class="manual">${b('practice','跟小满练一手','quiet')}
 ${facultyRoad()}
 <h3>什么时候要我做决定？</h3><p>周初看看谁会来找你。回应眼前的人，余下的日子沿用你的课表。想自己挑故事、出门练牌或排班，可以先点「换条路」「排课」「打工」「补课」。之前答应的事撞在同一天，才会停下来二选一。加练日期会沿用，排课里可清空。</p>
 <h3>把一手牌用在眼前的事上</h3><p>理清顺序时按提示依次打牌。两头跑时先选帮谁，两边各有目标，做满哪边就拿到哪边的回报。赶车时每张牌会花掉不同的时间，超过倒计时就晚点。满4格可收手，满6格有额外回报。现场可以直接收工，也能在回应前选「只聊天」。故事照常继续。</p>
 <p>点顶栏的打法名看招式，可以指定一张常带的牌。练到二级后，每个现场首次打出留牌都能代替任意步骤。在两个不同的下午打成配合，周末选一次进阶。现场做成事情且打出配合，打成时练的那科可以在考试时回想起来。随后7天的普通课表会沿用你的打法，主攻与轮换复习都能多练。有人会因此来找你。家里信任达到45或做过家事，可以请家人帮忙。朋友信任达到4或一起做过事时，可以花5分钟请对方递给你一张不占时段的万能牌，失约要先解释。每场只能请一方帮忙。</p>
  <h3>放学街</h3><p>点顶栏的钱包。周计划里可把最后一个自选日换成打工或补课。周初或选地点时也能安排，之后的预约会保留。每周最多两次，到场再结算。工作时加做一单多赚6元，精力和压力也要算进去。补课可自选科目，答对进步更多，没答对会留下复盘机会。没钱时学校也有免费答疑。</p>
 <p>心愿物品能用到毕业。生活费和兼职工资都在钱包里，日常开销先用普通零钱。约朋友需要信任达到2或有共同经历，一周一次，下一周会优先收到来信。每人有各自想做的事，记得在学期结束前留出时间。</p>
 <h3>想自己安排放学时间</h3><p>先点周初的「排课」，答完眼前的事再选日期。12个时段尽量平分，上课日最多4个，休息日最多5个。加练每周前4张收益较高，4张和8张后递减，现场和最后两天不受影响。课表日只按你定的顺序练习、休息，不选地点、不出牌、不处理约定。碰到重要剧情、考试、相约会停下。临时赴约最多挤出1时段，最后两天各有3个。普通小事会在日记里留下「路过」。</p>
 <h3>你想把五分钟留给谁？</h3><p>开学时有五分钟。每周第一组连携省五分钟，最多存十五分钟。出牌时可以用五分钟多问一题，换一个时段，每周一次。点顶栏「家里」「朋友」「来信」就能开口，每周聊一次。家里也能商量目标和预支下周的零钱。还可以用五分钟提前说清楚，或在六班群里找人接力。帮人做事攒下来的人情，是向朋友求助和后面一起做新事情的机会。</p><p>家里有自己的信任和担心。交谈与共同做事累计两次、信任到60，家里也会改一个习惯。每次模考后，家里都会和你重新商量。卷面错因会标在手牌上方，连续把两张牌用在同一科就能订正。</p>
 <h3>校园里的事</h3><p>早上的事件会看日历、住校情况、天气、熟人和近期行动。带「后续」的回答会在几天后回来。上课、正餐已经安排好，零钱只付额外开销。遇到掌握或稳定奖励时，早晨默认补最弱一科。</p>
 <h3>一起做过的事</h3><p>四条长期故事各有四章。跟着这周的人做一件事就能前进。第二章选择方向，第四章后对应牌型每天首次使用少花一个时段。临时约定另算，注意日历的期限。信任达到8时，对方会送一张牌。</p>
  <h3>把手上的牌打出配合</h3><p>圆点数字为消耗时段。选好日期后，先看今天有几个时段。点科目改变通用牌的练习方向，专题牌固定科目。可以自由决定出牌顺序。连携亮金边时，奖励已经算在牌面里。每天可免费换牌。用过4次和10次时升级。第3、6、9、12周有机会养成新习惯。做过两班工、补过课、买到心愿，或和人一起出去过，都可能给你新的选项。每周可以选答一道课间小题，答错后在本周打复盘牌能订正。点零钱能去小店，豆浆面包、复印卷和错题贴每天只能选一个。</p>
 <div class="latest">${Object.entries(combos).map(([k,[t]])=>pill(types[k[0]]+' → '+types[k[1]]+'　'+t)).join('')}</div>
 <p>重复练同一科有折扣。掌握到65和80后进步更慢。六天不碰开始丢稳定，十天后掌握也会下降。精力低于25、心情低于30、健康低于50或压力达到72，学习效率下降。今晚没用完的时段可恢复精力。</p>
 <h3>模考给下一轮留出时间</h3><p>三次校内练习各压缩为一轮。高考在6月7日至9日，按科目顺序处理，每两科共享当天专注。掌握影响基础得分，稳定影响波动，睡眠与压力影响临场发挥。练过的专题在考场可以调用。分数、学校与录取均为虚构。</p>
 <h3>毕业后再来一次</h3><p>走完两条后续、与同伴共同决定或请同学接力、用工钱攒出心愿，都能留下纪念。开新局至多带走一件。「同样开局」会保留原来的家庭、性格、种子和初始选择，你仍可以改掉它们。</p>
 <h3>想省一点操作</h3><p>选地点时能改为「今天按课表过」。亲自出完牌后直接按周计划入睡，也可以改作息。每两周挑一次新牌，考场可让两科都求稳，也可以偏重一科。按数字键选牌或回应。J 看手账，B 管理牌组，Esc 关窗或打开菜单。音乐默认关闭。</p></div>`);
}
function life(index=0){
 const groups=[...new Set(chapters.map(r=>r[0]))];
 const name=groups[index];
 popup('人生地图　·　沿途故事',`<p>从小学开始，初三可走普高或职教。大学、工作和科研会引向不同的站台。高三还可以展开成完整的100天。下方为创作资料，包含剧透，部分情境只供阅读。</p>
 <div class="road">${itinerary.map(([a,t,r,z],i)=>`<div class="${mode==='play'&&i===(g.stage==='journey'?sceneFor(g.life).part:4)?'here':''}"><b>${idx(i)}　${a}</b><small>${t}</small><p>${r}</p><u>带走　${z}</u></div>`).join('')}</div>
 <h3>${chapters.length} 则成长素材</h3>
 <select id="lifePick">${groups.map((n,i)=>`<option value="${i}" ${index===i?'selected':''}>${esc(n)}</option>`).join('')}</select>
 <div id="stories">${chapters.filter(c=>c[0]===name).map(([,title,...detail])=>`<details><summary>${esc(title)}</summary>${detail.map(x=>'<p>'+esc(x)+'</p>').join('')}</details>`).join('')}</div>`,'',modal.open&&!!$('lifePick'));
}
const tabs={journal:'成长',dates:'日历',friends:'来往',deck:'牌组',scores:'成绩',notes:'日记'};
function book(tab,keep=false){
 let html=`<div class="tabs">${Object.entries(tabs).map(([a,t])=>b(a,t,a===tab?'gold':'quiet')).join('')}</div>`;
 if(tab==='journal'){
  html+=`<h3>${esc(g.name)}　·　${g.dorm?'住校':'走读'}　·　目标 ${g.goal}</h3>
  <p>一直带着「${memories[g.mem][0]}」。累计触发 ${g.combos} 次连携，有 ${g.short} 晚少睡了两小时。</p>
  <div class="six">${skills.map((s,i)=>`<div><b>${s}　${g.skill[i]} <small>开学 ${g.schoolStart.skill[i]} · +${g.skill[i]-g.schoolStart.skill[i]}</small></b>${bar(g.skill[i])}</div>`).join('')}</div>
  <p>能力每提升到25的倍数，对应的学习牌掌握收益增加。去「来往」看本周约定，点顶栏的「朋友」可以聊一会儿。</p>
  ${subjectPanel()}<small>掌握 / 稳定　·　红点为六天没有回看的科目。考试看稳定，进步看掌握。</small>
  <div class="latest">${g.sub.map((s,i)=>{const v=round(g.k[i]-g.schoolStart.k[i]);return pill(s+' '+(v>=0?'+':'')+v);}).join('')} 对比开学</div>
  ${advice()}<h3>已经养成的习惯</h3>${g.traits.map(i=>`<p><b>${talents[i][0]}</b>　${talents[i][1]}</p>`).join('')}
  <h3>还惦记着的事</h3>${pendingList()}`;
 }else if(tab==='dates'){
  html+=pendingList()+`<p>浅色为休息日，深绿为考试结算，金色为今天。点日期查看已经发生的决定或未来的校历。</p>
  <div id="dayNote">${dayBrief(g.d)}</div><div class="cal">${counts(100).map((_,i)=>{
   const d=i+1,c=calendar(d);
   return button('day',d,`<b>${c.short}</b><small>${d===100?'考前夜':exams[d]||c.holiday||c.week}</small>`,(d<g.d?'past ':'')+(c.rest?'rest ':'')+(exams[d]?'test ':'')+(d===g.d?'todayMark':''));
  }).join('')}</div>`;
 }else if(tab==='friends'){
  html+=pendingList()+`<div class="two">${routes.map(([n,,w,,p,k],i)=>`<div class="habit ${i===g.route?'on':''}"><b>${n}　·　${g.stories[i]} / 4 章</b><small>${w}　${i===g.route?(g.stage==='week'?g.weekTask:taskLine()):''}</small><small>${g.stories[i]===4?rewardText(i):g.stories[i]?arcEntry(i,g.stories[i]-1)[0]:'还没有共同纪念'}</small></div>`).join('')}</div>
  <h3>往来的十二个人</h3><div class="two">${people.map(([r,t,n],i)=>`<div class="person">${portrait(i)}<div><b>${names[i]}　·　${g.friend[i]}</b><small>${t}</small><u>${g.deck.includes(friendBase+i)||g.archive.includes(friendBase+i)?'已送':'信任8'} · ${n}</u></div></div>`).join('')}</div>`;
 }else if(tab==='deck'){
  const fresh=g.newCards.map(i=>cards[i].name).join('、');
  html+=`<p>${b('stylebook','指定起手留牌 · '+(cards[g.method.pin]?.name||'暂不指定'),'quiet')}　在用 ${g.deck.length} 张　·　暂存 ${g.archive.length} 张　·　点牌切换，至少保留10张。当日手牌暂时锁定。这里显示一级基础效果，出牌时按状态和连携重算。</p>
  ${fresh?'<p>刚收到　'+fresh+'</p>':''}
  ${[g.deck,g.archive].map((group,j)=>group.length?`<h3>${j?'暂存':'在用'}</h3><div class="collection">${group.map(i=>cardFace(i,'store')).join('')}</div>`:'').join('')}`;
  g.newCards=[];save();
 }else if(tab==='scores'){
  html+=g.tests.length?g.tests.map((t,i)=>`<h3>${t.title}　${t.total} / 750</h3>${testTable(t,g.tests[i-1])}`).join(''):'<p>二诊还没到，先挑一科试试。</p>';
 }else{
  html+=`<p>从今天往前翻。点开某一天，回看你做过的决定。</p>`+counts(g.d).map((_,i)=>g.d-i).map(d=>`<details ${d===g.d?'open':''}><summary>${calendar(d).date}　${events[g.seen[d-1]]?.title||''}</summary>${dayBrief(d)}</details>`).join('');
 }
 popup('随身手账',html,tab==='deck'?'large':'',keep);
}
function pendingList(){
 return g.pending.length?g.pending.map(p=>`<p>${p.what?(p.met?'已经赴约 · ':'请在 '+calendar(p.due-1).date+' 结束前 · ')+p.what:'预计 '+calendar(p.due).date+' 起，'+events.find(e=>e.when==='@'+p.tag).title}　<small>遇校历顺延</small></p>`).join(''):'<p>暂无待办的回信。</p>';
}
function dayBrief(d){
 const c=calendar(d),fixed=fixedCalendar.includes(d)&&events.find(x=>x.when===String(d));
 if(d>g.d)return `<p>${c.date}　${c.week}　${fixed?.title||'等这一天到来'}　${exams[d]||''}</p>`;
 return g.log.filter(x=>x[0]===d).map(([,n,t])=>`<p><b>${esc(n)}</b>　${esc(t)}</p>`).join('')||'<p>今天还没做决定。</p>';
}
function menu(){
 popup('放下书包',`<p>${slot<0?'正在临时试演，回首页后不保留进度。':persist?'已存到本机第 '+(slot+1)+' 本日记。':'仅当前窗口保留进度。'}　${esc(g.name)} · ${slotLabel(g)}</p>
 <div class="menurows">${b('close','接着玩','gold')}${b('roleDetails','人物成长 · 改名','quiet')}${b('practice','新手教学 · 练一手','quiet')}${b('inkTry','自由练牌 · 四种打法','quiet')}${b(isCoached()?'coachOff':'coachOn',isCoached()?'收起沿途引导':'打开沿途引导','quiet')}${b('help','玩法与按键','quiet')}${b('life','人生地图','quiet')}${b('screen','切换全屏','quiet')}${b('saves','其他存档','quiet')}${b('front','返回首页','quiet')}</div>`,'compact');
}
function download(record=keepsake(),filename='这题不考-毕业纪念册.json'){
 const url=URL.createObjectURL(new Blob([JSON.stringify(record,null,2)],{type:'application/json'}));
 const a=document.createElement('a');a.download=filename;a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
}
function act(a,i){
 if(a==='tickets')return showTickets();
 if(a==='roleSchool')return registerSchool();
 if(a.startsWith('ink'))return inkTrialAction(a,i);
 if(a.startsWith('role')||a==='ride-accept'||a==='ride-refresh')return pupilAction(a.replace('ride-',''),i);
 if(a==='practice'||a==='practiceBack'||a==='practiceStep')return handlePractice(a,i);
 if(a==='coachOff'||a==='coachOn')return toggleCoach(a==='coachOn');
 if(a==='coachAim')return pointAtCoach();
 if(a==='termIntro'||a==='termStart'||a==='oldTerm'||a==='careerIntro')return openTerm(a,i);
 if(a.startsWith('ride-'))return rideAction(a.slice(5),i);
 if(a in tabs){book(a);return;}
 switch(a){
  case 'sameChild':{
   if(g?.stage!=='journey'||g.life.at!=='last'||g.life.story[0]?.id!=='gate')return;
   startingJourney=secondTicket(g.life);replayPending=null;
   const free=slots.indexOf(null);
   return free<0?saves(true):newGame(free);
  }
  case 'journey':case 'again':case 'new':{startingJourney=a==='journey';replayPending=a==='again'?{profile:startProfile(ensureProfile(g.life||g)),method:g.method.id,known:g.run.known,seed:g.origin,family:[g.home.house,g.home.style,g.home.account],draws:g.run.draws,name:g.name,combo:g.combo,dorm:g.dorm,trait:g.traits[0],mem:g.mem,goal:g.goal,wish:g.run.wish,temper:g.run.temper,way:g.run.way,keeps:g.run.keeps}:null;const free=slots.indexOf(null);if(free<0)return saves(true);return newGame(free);}
  case 'graduate':fromHundred();break;
  case 'front':startingJourney=false;replayPending=null;modal.close();mode='front';return render();
  case 'reroll':{
    const before=setupData.family.join();
    do{setupData.family=familyDraw((setupData.seed+Math.imul(++setupData.draws,74773))>>>0);}while(setupData.family.join()===before);
    return render();}
  case 'schoolQuick':
   mode='play';start({...setupData,method:matchOf[setupData.temper],way:1});break;
  case 'allTools':g.fullTools=true;break;
  case 'acceptHome':case 'profile':setupValues();mode='profile';return render();
  case 'prep':setupValues();mode='method';return render();
  case 'chooseMethod':setupData.method=i;mode='setup';return render();
  case 'alter':g.method.alt=!g.method.alt;g.method.promise=false;break;
  case 'manual':g.method.manual=!g.method.manual;break;
  case 'early':g.method.promise=!g.method.promise;break;
  case 'direct':g.method.direct=!g.method.direct;break;
  case 'side':g.table.side=i;break;
  case 'assist':assist(i===1);break;
  case 'evolve':evolve(i);break;
  case 'bank':settleTable();break;
  case 'stylebook':return styleBook();
  case 'prioritize':prioritize(i);break;
  case 'handIn':handIn();break;
  case 'way':case 'temper':case 'wish':case 'keeps':setupData[a]=i;return render();
  case 'homeAgain':setupValues();mode='family';return render();
  case 'memory':case 'talent':setupValues();setupData[a==='memory'?'mem':'trait']=i;return render();
  case 'start':setupValues();mode='play';start(setupData);break;
  case 'saves':return saves();
  case 'continue':case 'load':return openSlot(a==='load'?i:newest());
  case 'overwrite':return popup('替换第 '+(i+1)+' 本日记？','<p>'+(typeof startingJourney==='object'?'沿用同一家人和性格，重新从一年级开始':startingJourney?'从一年级开始':'从高三开始')+'后，这本旧日记无法找回。其他两本不变。</p>'+button('create',i,'确定另开一局','gold'),'compact');
  case 'create':return newGame(i);
  case 'screen':{
   const el=document.documentElement;
   if(document.fullscreenElement)document.exitFullscreen();
   else if(el.requestFullscreen)el.requestFullscreen().catch(()=>toast('可用浏览器菜单进入全屏'));
   else toast('请用浏览器菜单进入全屏');return;}
  case 'shop':case 'jobs':case 'course':case 'share':case 'ledger':
   if(!modal.open)shopSubject=g.sel;return street(a);
  case 'purchase':{
    if(i<4)return popup('确定买下'+goods[i][0]+'？','<p>'+goods[i][3]+'</p><p>支付 '+price(i)+' 元，剩下 '+(g.c-price(i))+' 元。'+(i===g.run.wish&&g.run.fromWork>=price(i)?'这笔从兼职工资里出。':'')+'</p><div class="foot">'+b('shop','再想想','quiet')+button('buyGood',i,'确认买下','gold')+'</div>','compact');
    return act('buyGood',i);}
  case 'buyGood':{
   const ok=buyGood(i);save();render();return street('shop',ok?g.last:'现在无法购买。');}
  case 'askFriend':{
   if(sharedStatus(i))return;
   const [p,title,cost]=sharedPlans[i];
   return popup('约'+names[p]+'一起去？','<p>'+title+'会用掉 '+cost+' 元，剩下 '+(g.c-cost)+' 元。下周会优先收到来信。没有赴约，这笔钱也会花掉。</p><div class="foot">'+b('share','再想想','quiet')+button('confirmFriend',i,'付钱并发出邀请','gold')+'</div>','compact');}
  case 'confirmFriend':{
   const ok=sharePlan(i);save();render();return street('share',ok?g.last:'现在无法邀请。');}
  case 'courseSubject':shopSubject=i;return street('course');
  case 'reserve':if(!reserveOuting(i,shopSubject))return;modal.close();break;
  case 'cancelBooking':if(bookingTime())g.run.booking=null;modal.close();break;
  case 'doOuting':chooseOuting(i);break;
  case 'outNext':finishOuting();break;
  case 'music':{
   const sound=$('bgm');music=!music;sound.volume=0.32;
   if(music)sound.play().catch(()=>{music=false;render();toast('浏览器未能播放音乐');});else sound.pause();
   render();return;}
  case 'help':return help();
  case 'life':return life();
  case 'menu':return menu();
  case 'close':pupilDraft=null;startingJourney=false;replayPending=null;modal.close();if(mode==='play')render();return;
  case 'store':toggleCard(i);save();return book('deck',true);
  case 'day':$('dayNote').innerHTML=dayBrief(i);return;
  case 'quiz':return practicePopup();
  case 'solve':solvePractice(i);save();render();return practicePopup();
  case 'home':return socialBook('home');
  case 'peers':return socialBook('peers');
  case 'room':return socialBook('room');
  case 'messages':g.unread='';save();return socialBook('messages');
  case 'speak':talk(i);save();render();return socialBook('messages');
  case 'dayPick':if(i!==crossOffset()){const days=g.plan.days;g.plan.days=days.includes(i)?days.filter(x=>x!==i):[...days,i].sort((a,b)=>a-b);}break;
  case 'pickStyle':g.plan.style=i;break;
  case 'pickSubject':g.plan.main=i;break;
  case 'pickBed':g.plan.bed=i;break;
  case 'pledge':g.crossPromise=!g.crossPromise;break;
  case 'planAll':g.plan.days=i===0?[]:i===1?[0,2,5].filter(n=>n!==crossOffset()):openDays();
   if(i===1&&g.plan.days.length===2)g.plan.days.push(openDays().find(n=>!g.plan.days.includes(n)));break;
  case 'longToggle':g.route=g.route<0?laneOf(invitation().p):-1;break;
  case 'confirmPlan':confirmPlan();break;
  case 'cross':respond(i);break;
  case 'afterCross':afterCollision();break;
  case 'post':mountSlip(i,0);break;
  case 'privateLetter':mountSlip(i,1);break;
  case 'publishPage':setIssue();break;
  case 'noPage':setIssue(true);break;
  case 'album':return replayPages();
  case 'familyAnswer':meetFamily(i);break;
  case 'stayFive':stayFive();break;
  case 'quickSleep':g.stage='night';sleep(g.plan.bed);break;
  case 'answer':chooseOpt(i);break;
  case 'route':fixWeek(i);break;
  case 'atlas':return atlas(i);
  case 'threads':return bulletinPopup();
  case 'reroute':reroute();break;
  case 'notify':sendNotice();break;
  case 'fork':fork(i);break;
  case 'meetOnly':visit(i);if(g.stage==='hand'){g.stage='night';sleep(g.plan.bed);}break;
  case 'visit':visit(i);break;
  case 'schoolMove':schoolMove(i);break;
  case 'play':play(i);break;
  case 'redraw':redraw();break;
  case 'subject':g.sel=i;save();if(modal.open)return book('journal',true);break;
  case 'auto':if(g.stage==='place'&&urgent())return popup('今天是赴约的最后一天','<p>照课表过会错过约定。要先去看看能赴约的地点吗？</p><div class="foot">'+b('skipDate','今天先不过去','quiet')+b('close','回去看看','gold')+'</div>','compact');autoTurn();break;
  case 'skipDate':modal.close();if(g.stage==='place'&&urgent())autoTurn();break;
  case 'toNight':g.stage='night';break;
  case 'sleep':sleep(i);break;
  case 'draft':draft(i);break;
  case 'learn':learn(i);break;
  case 'result':seeResults();break;
  case 'major':selectMajor(i);break;
  case 'confirm':return popup('最后看一次顺序',g.priority.map((n,k)=>'<p>'+(k+1)+'　'+majors[n][0]+' · '+majors[n][1]+'</p>').join('')+'<p>提交后会按以上顺序检索。'+(g.priority.some(n=>majors[n][2]<=g.tests.at(-1).total)?'':'目前所选门槛都高于本次成绩。')+'</p>'+go('确认提交','enroll'),'compact');
  case 'enroll':modal.close();enroll();storeMemories();break;
  case 'export':return download();
  default:return;
 }
 save();render();
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button[data-a]');
 if(el&&!el.disabled)act(el.dataset.a,+el.dataset.i);
});
document.addEventListener('change',e=>{
 if(e.target.id==='pinCard'&&mode==='play'){
  const id=Number(e.target.value);
  if(id===-1||g.deck.includes(id)){g.method.pin=id;save();toast(id<0?'下次随手抽牌':'从下一手开始留「'+cards[id].name+'」');}
 }
 if(e.target.id==='lifePick')life(+e.target.value);
 if(mode==='setup'&&['combo','dorm'].includes(e.target.id)){setupValues();$('comboNote').textContent=comboHint();}
});
document.addEventListener('input',e=>{if(e.target.id==='words'){g.ending.words=e.target.value;save();}});
document.addEventListener('keydown',e=>{
 if(e.repeat||e.metaKey||e.ctrlKey||e.altKey||modal.open||['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName))return;
 if(mode!=='play')return;
 const key=e.key.toLowerCase();
 if(key==='escape'){e.preventDefault();menu();return;}
 if(g.stage==='journey'){
  if(key==='j'||key==='b')return journeyBook(key==='j'?0:1);
  if(/^[1-9]$/.test(key))document.querySelectorAll('.routeBoard [data-key]')[+key-1]?.click();
  return;
 }
 if(key==='j'||key==='b')return book(key==='j'?'journal':'deck');
 if(/^[1-9]$/.test(key))document.querySelectorAll('.play .choice,.play .path,.play .card')[+key-1]?.click();
});
modal.addEventListener('cancel',e=>{e.preventDefault();act('close',0);});
$('wind').innerHTML=Array.from({length:15},(_,i)=>`<i style="left:${i*7}%;animation-delay:-${i*1.9}s;animation-duration:${10+i%6*3}s"></i>`).join('');
// 仓库里的直达链接只打开入口，选定前情前不建档。刷新仍回普通首页。
function landOnChapter(){
 const hash=location.hash;
 if(mode!=='front'||!['#lesson','#teacher','#career','#cards'].includes(hash))return;
 try{history.replaceState(history.state,'',location.href.split('#')[0]);}catch{/* 部分本机文件窗口不允许改地址。 */}
 if(hash==='#lesson')practice();
 else if(hash==='#cards')inkTrialAction('inkTry',0);
 else openTerm(hash==='#career'?'careerIntro':'termIntro');
}
window.addEventListener('hashchange',landOnChapter);
render();
landOnChapter();
if(!persist)toast('此窗口无法持久保存。');
