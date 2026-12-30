"use strict";
let replayPending=null;
function remembered(){
 try{return JSON.parse(localStorage.getItem('offsyllabus-v1-bookmarks'))||[];}catch{return [];}
}
function pastChoices(){
 try{return JSON.parse(localStorage.getItem('offsyllabus-v1-atlas'))||{};}catch{return {};}
}
function collectChoices(){
 const map=pastChoices();
 for(const x of g.cases){
  if(x.i<4)map[x.key]=(map[x.key]||0)|([0,3].includes(x.i)?1:2);
 }
 return map;
}
function atlasLabel(){
 const used=Object.keys(pastChoices()).length;
 return '故事图鉴　'+used+' / '+dispatches.length;
}
function atlasGroup(node){
 const k=node.gate;
 return /^(house|style)/.test(k)?0:/^(temper|build)/.test(k)?1:/^(friend|invite|miss|room)/.test(k)?2:/^(work|lesson|own|poor)/.test(k)?3:k==='then'||k.startsWith('after')?4:5;
}
function atlasHint(node){
 const k=node.gate,n=+k.slice(-1);
 if(k.startsWith('house'))return households[n][0];
 if(k.startsWith('style'))return atmospheres[n][0];
 if(k.startsWith('temper'))return '性格 · '+natures[n][0];
 if(k.startsWith('after'))return afterClues[n]+' · 随后三周';
 if(k.startsWith('build'))return lines5[n][0]+' · 配合和现场目标同时完成';
 if(k.startsWith('friend'))return names[n]+'信任达到4';
 if(k.startsWith('invite'))return '和'+names[node.p]+'约好 · '+sharedPlans[n][1];
 if(k.startsWith('own'))return '买下'+goods[n][0];
 if(k.startsWith('work'))return '试一班'+jobs[n][0];
 if(k==='then'){
  const known=pastChoices(),lead=dispatches.find(x=>known[x.key]&&x.acts.some(a=>a[3]===node.key));
  return lead?'从「'+lead.title+'」继续':'顺着早先的决定追下去';
 }
 return ({poor:'零钱不到24元',room:'六班互助达到44',miss:'有未解释的失约',lesson:'上过补习或校内答疑',mock:'模考之后',tired:'状态不佳'})[k]||'校园偶遇';
}
function atlas(i=0){
 const old=pastChoices(),groups=['家里的事','性格','同伴','放学街','后续','路上偶遇'];
 const cards=dispatches.filter(x=>atlasGroup(x)===i);
 const leads=cards.map(n=>{
  const mask=old[n.key]||0;
  return `<div class="atlasrow">${portrait(n.p)}<div><small>${names[n.p]}　·　${atlasHint(n)}</small><b>${mask?n.title:'还没走过的路'}</b>
   ${mask?'<small>'+n.acts.map((a,j)=>mask&(1<<j)?'✓ '+a[0]:'还有另一种回应').join('　')+'</small>':''}</div></div>`;
 }).join('');
 popup(atlasLabel(),`<p>毕业时收进你实际回应过的故事。选「新的人生」，没看过的故事更常出现。选「同样开局」，保留当时的抽取规则。</p>
 <div class="tabs">${groups.map((t,j)=>button('atlas',j,t,j===i?'gold':'quiet')).join('')}</div>
 <div class="pair"><b>${groups[i]}　·　${cards.filter(n=>old[n.key]).length} / ${cards.length}</b></div><div class="atlaslist">${leads}</div>`);
}
function storeMemories(){
 const ids=[...new Set([...remembered(),...earnedMementos()])];
 try{localStorage.setItem('offsyllabus-v1-bookmarks',JSON.stringify(ids));localStorage.setItem('offsyllabus-v1-atlas',JSON.stringify(collectChoices()));}catch{toast('浏览器无法保存这次的毕业纪念。');}
}
function profileScreen(){
 backdrop(32);
 const z=setupData,open=remembered(),nature=natures[z.temper];
 return `<main class="center"><section class="sheet intentions">
 ${head('河岸中学　·　入学手记　/　'+z.seed,'这一次，想怎么过？',b('homeAgain','再看家里','quiet'))}
 <div class="wayrow">${ways.map(([t,n],i)=>button('way',i,'<small>0'+(i+1)+'</small><b>'+t+'</b><p>'+n+'</p>','waypick '+(z.way===i?'on':''))).join('')}</div>
 <div class="minor">我有点……　<small>不同的性格会碰上不同的人和事。</small></div>
 <div class="natures">${natures.map(([t],i)=>button('temper',i,t,'chip '+(z.temper===i?'picked':''))).join('')}</div>
 <p class="pennote">${nature[1]}</p>
 <div class="minor">存够钱，想买一件 <small>自己会用的东西，也是通向新故事的钥匙。</small></div>
 <div class="wishes">${goods.slice(0,4).map(([n,c,i],j)=>button('wish',j,itemArt(j)+'<div><b>'+n+'</b><small>¥ '+c+'</small></div>','pickwish '+(z.wish===j?'on':''))).join('')}</div>
 <p class="pennote">${goods[z.wish][3]}</p>
 ${open.length?'<div class="pair"><b>上次留下的纪念</b>'+[-1,...open].map(i=>button('keeps',i,i<0?'不带':tokens[i][0],'chip '+(z.keeps===i?'picked':''))).join('')+'</div><small>'+(tokens[z.keeps]?.[1]||'这次从零开始。')+'</small>':''}
 <div class="foot"><small>${households[z.family[0]][0]} · ${atmospheres[z.family[1]][0]}　/　${ways[z.way][0]}</small>${go('选我的打法','prep')}</div></section></main>`;
}
function roadsScreen(){
 backdrop(33);
 const s=g.run,news=currentNews(),past=pastChoices(),returning=Object.keys(past).length>0;
 return `<section class="surface roads">
 ${head('第 '+g.week+' 周　/　'+natures[s.temper][0]+'　·　'+ways[s.way][0],g.method.collision&&!g.method.alt?'两件事赶在了同一天':'这一周，往哪条路走？',button('reroute',0,'换一批　× '+s.rolls,'glass',!s.rolls))}
 <div class="bulletin"><b>${news[0]}</b> ${news[1]}<button data-a="threads">查看往事　↗</button></div>
 <div class="opportunities">${s.options.map(({id,kind,reason},i)=>{
  const n=letterNode({id}),r=laneOf(n.p),track=routes[r];
  return button('route',i,`<div class="cityphoto">${view(n.scene)}<span>${returning&&!past[n.key]?'初遇 · ':''}${reason}</span></div>
   <div class="pathtext">${portrait(n.p)}<small>${names[n.p]}　·　${caseDate()}</small><h3>${n.title}</h3><p>${n.dm}</p>
   <div class="trail">${g.stories[r]>=4?'这条支线已完成':track[0]+'　'+g.stories[r]+'/4'} <b>→</b></div></div>`,'path door '+kind);
 }).join('')}</div>
 <div class="roadfoot">${historyLine()}<span>选一个想跟进的故事，见面时再决定。每四周补一次换路。</span></div></section>`;
}
function bulletinPopup(){
 const s=g.run,x=presentNode();
 const near=s.threads.filter(t=>!seenNode(nodeByKey(t.key).id)&&g.week<=t.until);
 popup('走过的路',`<div class="bulletin"><b>${ways[s.way][0]} · ${natures[s.temper][0]}</b> 开局编号 ${g.origin}</div>
 <p>${currentNews().slice(0,2).join('　·　')}　${b('atlas',atlasLabel(),'quiet')}</p>
 ${x?'<h3>这一周 · '+x.title+'</h3><p>'+x.dm+'</p>':''}
 <h3>还有下文</h3>${near.map(t=>'<p>「'+t.title+'」 → <b>'+nodeByKey(t.key).title+'</b><small>第 '+t.at+' 至 '+t.until+' 周可以遇到。选择其他路可能错过。</small></p>').join('')||'<p>你做过的决定会留下线索。有些路只会出现一段时间。</p>'}
 <h3>我的春天</h3><div class="noteboard">${[...g.cases].reverse().map(x=>'<div><small>第 '+x.week+' 周 · '+x.reason+'</small><b>'+x.title+'　/　'+x.choice+'</b><p>'+x.lines[0]+'</p></div>').join('')||'<p>故事从这周开始。</p>'}</div>
 <div class="pair">${b('album','翻黑板报','quiet')}${b('friends','长期故事','quiet')}${b('ledger','收支明细','quiet')}</div>`);
}
function rendezvous(){
 const n=invitation(),s=g.run;
 backdrop(n.scene);
 const warning=g.crossPromise?(s.reply?'已提前说明，今天不去也不会失约。':'你答应过'+names[n.p]+'。要离开，可以先捎个信。'):'还没承诺，可以自由决定。';
 return `<section class="eventstage meet">
 <div class="dialogue paper"><div class="speaker">${portrait(n.p)}<b>${names[n.p]}</b></div><div class="words">${head('第 '+g.week+' 周　·　'+s.options[s.selected].reason,n.title,b('threads','前因','quiet'))}<p>${n.dm}</p><small>${warning}</small></div></div>
 <div class="subactions">${g.crossPromise&&!s.reply?b('notify',has(27)?'先说一声 · 免费':'先说一声 · 5分钟','glass',!g.spare&&!has(27)):b('room','班级互助 '+g.room.mutual,'glass')}<span>${g.week===1?house()[3]:homeCalls4[s.homeTopics.at(-1)]}</span></div>
 ${s.kind===3?'':quickScene()}
 ${options('cross',meetingActions(),'meetchoices')}
 </section>`;
}
const homeCalls4=['','家里想一起寄出一张成人礼照片。','家里在等亲戚来吃饭。','家里想知道这几天复习怎么样。','家里要一起算这个月的开销。','老家来了电话。','家长群里都在聊报考要求。','家里想和你一起理一摞旧试卷。','家里想听听你的假期计划。','家里有人要去探路。','有人想和你算一遍大学开销。','家里想一起查车票。','家里翻到了小学联系册。','家里想商量送考。'];
function metScreen(){
 const x=g.cases.at(-1),n=invitation(),p=x.i===4?house()[6]:n.p;
 backdrop(x.i===4?18+g.home.house:n.scene);
 return `<section class="eventstage"><div class="paper dialogue"><div class="speaker">${portrait(p)}<b>${names[p]}</b></div>
 <div class="words">${line(x.title+'　/　'+calendar(g.d).date,x.choice)}<p>${x.lines[0]}</p><small>${x.lines.slice(1).join(' ')||'这件事已记在「走过的路」里。'}</small>${g.route>=0&&g.progress&&g.week%2?'<details class="afternote"><summary>一起走过 · '+arcEntry()[0]+'</summary>'+arcEntry()[1]+'</details>':''}</div></div>
 <div class="foot">${b('threads','翻翻往事','glass')}${go(issueForWeek()?'一起出板报':'继续这周','afterCross')}</div></section>`;
}
function journeyEnd(){
 const s=g.run,owned=hasThing(s.wish),t=earnedMementos(),items=s.bought.map(i=>goods[i][0]);
 const story=followed();
 const badge=s.way===2?(s.paidByWork&&g.tests.at(-1).total>=g.goal?'靠自己 · 达成':'靠自己 · '+(s.paidByWork?'已靠工资圆梦':'尚未用工资圆梦')+'，'+(g.tests.at(-1).total>=g.goal?'成绩达标':'离目标还差一点')):ways[s.way][0];
 return `<div class="winter"><small>${badge} · 这一局的编号 ${g.origin}　/　${natures[s.temper][0]} · ${house()[0]}</small><b>${owned?'把'+goods[s.wish][0]+'也装进行李':'还没买到的'+goods[s.wish][0]}</b>
 <p>这一套叫「${lines5[g.method.id][0]}」。${evolutions[g.method.id][g.method.path]?.[0]||'还在摸索'}，打成过 ${g.method.level} 次配合。${g.method.results.filter(r=>r.win).length} 次把眼前的事做完了。</p>
 <p>做过 ${sum(s.job)} 班兼职，赚了 ${s.profits} 元。参加 ${s.classes} 次补习，走进 ${story.length} 个有前因的故事。</p>
 <p>${t.length?'可以带到下一局　·　'+t.map(i=>tokens[i][0]).join('、'):'下次试试亲自追完两条后续，或和朋友接力。'}</p>
 <div class="pair">${b('threads','这局的足迹','quiet')}${b('atlas',atlasLabel(),'quiet')}${b('ledger','钱花在哪','quiet')}${b('again','同样开局，换一条路','gold')}${b('new','新的人生','quiet')}</div></div>`;
}
function coming(){
 const s=g.run;
 if(g.stage==='end')return '毕业纪念 · 一起走过的路';
 if(g.d===100&&g.stage==='exam')return '最后三天 · 考场安排';
 if(g.d===100&&['result','apply'].includes(g.stage))return '查分以后 · 选想去的地方';
 if(g.week>14)return '考前两天 · 给自己留点余地';
 if(g.route<0)return '本周的脚印';
 return routes[g.route][0]+' · '+(g.stage==='week'||g.stage==='trait'?g.weekTask:taskLine());
}
const guidedSchool=()=>g.week===1&&!g.fullTools&&g.life?.guide!==false;
function schoolHint(){
 if(g.stage==='place'&&!g.t&&urgent())return '今天有个约定要到期了。赴约之后可以直接休息。';
 if(g.stage==='hand'&&!g.t)return '今晚没有多余的时间了。早点休息也很好。';
 const hints={
  event:'先选一句想说的话。带「后续」的约定，以后得腾时间去做。',
  route:'有两件事想去。选今天更想亲自去的那件。',
  fork:'把这条线往哪个方向走，由你决定。',
  plan:'选两三个想亲自安排的下午，留出赴约的时间。',
  place:'地点决定今天能遇见谁。没空就照课表过。',
  hand:'先点一科，再点手牌。专属牌会自己找到科目。',
  night:'早点睡，第二天就多一点精力。',
  cross:'先答复眼前的人。想轻松一点，也可以只聊天。',
  table:'看牌底的预览。先试能推进目标的那张，再看下一步。',
  afterCross:'把这件事记下来。周末看看它影响了谁。',
  chalk:'选两张素材，试着把它们放进不同的栏目。',
  week:'挑一张想再用的牌。第二周开始，放学街和完整课表都会展开。'
 };
 return hints[g.stage]||'想看心愿单、课表、补课或打工，随时可以展开工具。';
}
function topbar(){
 const day=timeName(),s=g.run,after=g.d===100&&['exam','result','apply','end'].includes(g.stage);
 const next=nextExam(),due=g.pending.find(x=>x.places&&!x.met),q=presentNode();
 const wish=hasThing(s.wish)?'心愿已达成':s.way===2?'工钱 '+s.fromWork+' / '+price(s.wish)+' 元':goods[s.wish][0]+' · '+price(s.wish)+'元';
 if(guidedSchool())return `<header class="schoolStart"><div><strong>第 ${g.d} 天 · ${day.date}</strong><span>精力 ${g.e}　压力 ${g.s}　心情 ${g.m}　¥ ${g.c}</span></div>
 <p>${schoolHint()}</p><nav>${b('allTools','展开全部工具','glass')}${b('menu','菜单','glass')}</nav></header>`;
 return `<header class="hud newhud">
 <button class="today" data-a="dates"><div class="count"><small>${after?'六月':'还剩'}</small><b>${after?'夏':101-g.d}</b></div><div><strong>${day.date}　${day.week}</strong><small>${after?'河岸中学':'第 '+g.week+' 周 · '+g.weather+' · 睡'+g.sleep+'h'}</small></div></button>
 <div class="meters">${['e','s','m','h'].map(k=>`<div class="meter"><span>${stats[k]}<b>${g[k]}</b></span>${bar(g[k],k)}</div>`).join('')}</div>
 <button class="cash" data-a="shop"><span>¥ ${g.c}　放学街</span><small>${wish}</small></button>
 <nav>${b('home','家里','glass')}${b('peers','朋友 '+g.spare*5+'分钟','glass warm')}${b('messages',g.unread?'来信 ●':'来信',g.unread?'gold':'glass')}${b('journal','手账','glass')}${b('deck','牌组'+(g.newCards.length?' +'+g.newCards.length:''),'glass')}${b('menu','菜单','glass')}</nav></header>
 <div class="timeline quickbar"><div>${b('threads','▤　'+(q?.title||'走过的路'),'tracker warm')}${b('friends',coming(),'tracker task')}${due?b('journal','待赴约 · '+due.what,'tracker warn'):''}</div>
 <div>${b('stylebook','◆ '+lines5[g.method.id][0]+(!after&&carryDays()?' · 课堂 '+carryDays()+'天':''),'tracker warm')}${['event','place','hand'].includes(g.stage)?classButton():''}${!after?b('dates',exams[next]+(next===g.d?' 今天':' · '+(next-g.d)+'天后'),'tracker'):''}${b('music',music?'♫ 开':'♫ 关','tracker')}</div></div>`;
}
Object.assign(screens,{route:roadsScreen,cross:rendezvous,afterCross:metScreen});
